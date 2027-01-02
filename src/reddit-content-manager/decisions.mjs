import { checkFields, localRules } from './rules.mjs';
import { normalizeList, splitLegacyFilters } from './backups.mjs';
import { redditFilterKeys } from './lists.mjs';
import { compileRules, matchBlock } from './matcher.mjs';
import { orderedRegexRules, patternQueue } from './patterns.mjs';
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

function regexFields(data) {
    const supplied = data.fields || {}, fields = {};
    for (const key of ['title', 'body', 'url', 'alt', 'subreddit', 'author'])
        fields[key] = (supplied[key] || []).filter(value => typeof value === 'string' && value);
    if (!fields.subreddit.length && data.subreddit) fields.subreddit = [data.subreddit];
    if (!fields.author.length && data.author) fields.author = [data.author];
    fields.any = [];
    const seen = new Set();
    for (const key of ['title', 'body', 'url', 'alt', 'subreddit', 'author']) for (const value of fields[key]) {
        if (seen.has(value)) continue;
        seen.add(value);
        fields.any.push(value);
    }
    return fields;
}

function regexDecision(data) {
    if (!regexQueue || !regexRules.length) return null;
    const fields = regexFields(data);
    return regexQueue.run(fields).then(answer => {
        if (answer.invalid) {
            const problem = answer.invalid;
            reportIssue('regex', problem.error + ' in “' + problem.rule.pattern.slice(0, 80) +
                '”. ' + (problem.rule.action === 'allow' ? 'The post was left visible.' : 'The invalid match was ignored.') +
                ' Edit or remove the pattern in Filters > Regex.');
        }
        if (answer.error) {
            if (answer.error === 'Retired revision') return null;
            const pattern = answer.rule && answer.rule.pattern;
            const shown = pattern && pattern.length > 80 ? pattern.slice(0, 79) + '…' : pattern;
            const timedOut = answer.error === 'Pattern timeout' || answer.error === 'Pattern worker startup timeout';
            reportIssue('regex', timedOut ?
                'A regular expression timed out. Matching posts were left visible. Check the rule in settings.' :
                'A regular expression could not run' + (shown ? ' (“' + shown + '”)' : '') + '. Matching posts were left visible. Check settings for details.');
            return null;
        }
        if (!answer.match || answer.match.action === 'allow') return null;
        const match = answer.match, values = fields[match.field] || [], text = values[answer.slot] || '';
        let source = match.field, index = answer.slot;
        if (source === 'any') {
            source = Object.keys(fields).find(key => key !== 'any' && fields[key].indexOf(text) !== -1) || 'any';
            index = fields[source].indexOf(text);
        }
        return { source, scoped: true, index, regex: true, ruleId: match.id, rule: match.pattern,
            trigger: text.slice(answer.start, answer.end), start: answer.start, end: answer.end };
    });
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
    const fieldMatch = checkFields(data, local);
    if (fieldMatch) return fieldMatch;
    if (regexQueue && regexRules.some(rule => rule.action === 'block')) return regexDecision(data);
    return null;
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
