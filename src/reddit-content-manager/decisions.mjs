import { checkFields, localRules } from './rules.mjs';
import { normalizeList, splitLegacyFilters } from './backups.mjs';
import { redditFilterKeys } from './lists.mjs';
import { compileRules, matchBlock } from './matcher.mjs';
import { canRemember, fingerprint } from './runtime.mjs';

let blocklistArr = [], whitelistArr = [], blockRules = [], whiteRules = [];

let keywordBlocks = new Set(), keywordAllows = new Set();

let redditSets = {}, hasBlockRules = false, local;
let ruleEpoch = 0, ruleContext = '', contextReady = Promise.resolve();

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
    hasBlockRules = Boolean(options.fields.length || blockRules.length || redditSets.subreddits.size || redditSets.users.size || redditSets.legacySubreddits.size);
    const epoch = ++ruleEpoch;
    local = nextLocal;
    contextReady = (canRemember ? fingerprint(JSON.stringify([6, blocklistArr, whitelistArr, redditFilters, options])) : Promise.resolve('')).then(context => {
        if (epoch === ruleEpoch) ruleContext = context;
    });
    return contextReady;
}

function allowPost(title, content, subreddit, author) {
    return Boolean((subreddit && redditSets.allowSubreddits && redditSets.allowSubreddits.has(subreddit)) ||
        (author && redditSets.allowUsers && redditSets.allowUsers.has(author)) ||
        matchBlock(title.toLowerCase() + ' ' + content + (subreddit ? ' r/' + subreddit : ''), whiteRules) !== null);
}

function filterDecision(data) {
    const { title, content, subreddit, author } = data;
    if (allowPost(title, content, subreddit, author) || (whiteRules.length && data.extras.some(text => matchBlock(text, whiteRules)))) return null;
    if (subreddit && (redditSets.subreddits.has(subreddit) || redditSets.legacySubreddits.has(subreddit))) return { source: 'subreddit', trigger: subreddit };
    if (author && redditSets.users.has(author)) return { source: 'user', trigger: author };
    const titleMatch = matchBlock(title, blockRules, local.exceptions);
    if (titleMatch) return Object.assign({source:'title'}, titleMatch);
    const contentMatch = matchBlock(content, blockRules, local.exceptions);
    if (contentMatch) return Object.assign({source:'content'}, contentMatch);
    if (blockRules.length) {
        for (const [extra, text] of data.extras.entries()) {
            const hit = matchBlock(text, blockRules, local.exceptions);
            if (hit) return Object.assign({source:'content', extra}, hit);
        }
    }
    return checkFields(data, local);
}

function needsBody() {
    return Boolean(local && local.fields.body.length);
}

function hasFilter(list, term) {
    if (list === 'blocklist') return keywordBlocks.has(term);
    if (list === 'whitelist') return keywordAllows.has(term);
    return Boolean((redditSets[list] && redditSets[list].has(term)) ||
        (list === 'subreddits' && redditSets.legacySubreddits && redditSets.legacySubreddits.has(term)));
}

export { allowPost, blocklistArr, contextReady, filterDecision, hasBlockRules, hasFilter, needsBody, ruleContext, ruleEpoch, setRules, whitelistArr };
