import { decideFilters } from '../content-manager-shared/engine.mjs';
import { localRules } from '../content-manager-shared/rules.mjs';
import { normalizeList, splitLegacyFilters } from './backups.mjs';
import { redditFilterKeys } from '../content-manager-shared/lists.mjs';
import { compileRules, matchBlock } from '../content-manager-shared/matcher.mjs';
import { orderedRegexRules, patternQueue } from '../content-manager-shared/patterns.mjs';
import { canRemember, fingerprint } from './runtime.mjs';
import { clearIssue, reportIssue } from './status.mjs';

let blocklistArr = [], whitelistArr = [], blockRules = [], whiteRules = [];

let keywordBlocks = new Set(), keywordAllows = new Set();

let redditSets = {}, hasBlockRules = false, local;
let ruleEpoch = 0, ruleContext = '', contextReady = Promise.resolve();
let regexRules = [], regexQueue = null, regexNeedsBody = false;

function closeRegexQueue() {
    if (regexQueue) regexQueue.close();
    regexQueue = null;
}

function setRules(blocklist, whitelist, filters, options) {
    const nextLocal = localRules(options);
    const value = splitLegacyFilters({ blocklist: normalizeList(blocklist), whitelist: normalizeList(whitelist) }, filters);
    blocklistArr = value.blocklist;
    whitelistArr = value.whitelist;
    keywordBlocks = new Set(blocklistArr);
    keywordAllows = new Set(whitelistArr);
    const redditFilters = value.redditFilters;
    redditSets = {};
    for (const key of redditFilterKeys) redditSets[key] = new Set(redditFilters[key]);
    blockRules = compileRules(blocklistArr);
    whiteRules = compileRules(whitelistArr);
    closeRegexQueue();
    const configuredRegex = Array.isArray(options.regexRules) ? options.regexRules : [];
    regexRules = orderedRegexRules(configuredRegex);
    regexNeedsBody = configuredRegex.some(rule => rule.enabled && (rule.field === 'body' || rule.field === 'any'));
    if (regexRules.length) regexQueue = patternQueue(regexRules, 750);
    clearIssue('regex');
    hasBlockRules = Boolean(options.fields.length || blockRules.length || redditSets.subreddits.size || redditSets.users.size || redditSets.legacySubreddits.size ||
        regexRules.some(rule => rule.action === 'block'));
    const epoch = ++ruleEpoch;
    local = nextLocal;
    contextReady = (canRemember ? fingerprint(JSON.stringify([8, blocklistArr, whitelistArr, redditFilters, options])) : Promise.resolve('')).then(context => {
        if (epoch === ruleEpoch) ruleContext = context;
    });
    return contextReady;
}

function allowPost(title, content, subreddit, author) {
    return Boolean((subreddit && redditSets.allowSubreddits && redditSets.allowSubreddits.has(subreddit)) ||
        (author && redditSets.allowUsers && redditSets.allowUsers.has(author)) ||
        matchBlock(title.toLowerCase() + ' ' + content + (subreddit ? ' r/' + subreddit : ''), whiteRules) !== null);
}

// Cache hits already passed the rule-context and post fingerprint checks.
function restoreRegexDecision(saved, data) {
    const rule = regexRules.find(item => item.id === saved.ruleId && item.action === 'block');
    const values = data && data.fields && data.fields[saved.source];
    const text = values && values[saved.index];
    if (!rule || (rule.field !== 'any' && rule.field !== saved.source) ||
        typeof text !== 'string' || saved.end > text.length) return null;
    return { source: saved.source, scoped: true, index: saved.index, regex: true,
        ruleId: rule.id, rule: rule.pattern, start: saved.start, end: saved.end,
        trigger: text.slice(saved.start, saved.end) };
}

function filterDecision(data) {
    const { title, content, subreddit, author } = data;
    const allowed = allowPost(title, content, subreddit, author) || (whiteRules.length && data.extras.some(text => matchBlock(text, whiteRules)));
    const account = subreddit && (redditSets.subreddits.has(subreddit) || redditSets.legacySubreddits.has(subreddit)) ?
        { source: 'subreddit', trigger: subreddit } :
        author && redditSets.users.has(author) ? { source: 'user', trigger: author } : null;
    const entries = [{text:title, info:{source:'title'}}, {text:content, info:{source:'content'}}];
    if (blockRules.length) data.extras.forEach((text, extra) => entries.push({text, info:{source:'content', extra}}));
    const result = decideFilters(data, allowed, account, entries, blockRules, local, regexQueue, reportIssue);
    const blocked = hit => hit && (hit.allowed || hit.failed) ? null : hit;
    return result && result.then ? result.then(blocked) : blocked(result);
}

function needsBody() {
    return Boolean(local && (local.fields.body.length || regexNeedsBody));
}

function hasFilter(list, term) {
    if (list === 'blocklist') return keywordBlocks.has(term);
    if (list === 'whitelist') return keywordAllows.has(term);
    return Boolean((redditSets[list] && redditSets[list].has(term)) ||
        (list === 'subreddits' && redditSets.legacySubreddits && redditSets.legacySubreddits.has(term)));
}

export { allowPost, blocklistArr, contextReady, filterDecision, hasBlockRules, hasFilter, needsBody, restoreRegexDecision, ruleContext, ruleEpoch, setRules, whitelistArr };
