import { matchBlock } from './matcher.mjs';
import { checkFields } from './rules.mjs';

function webAddress(value, site) {
    try {
        const url = new URL(value, 'https://' + site + '/');
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.hostname === site || url.hostname.endsWith('.' + site)) return null;
        let path = url.pathname;
        try { path = decodeURIComponent(path); } catch (error) { /* Keep a malformed path as written. */ }
        // Omit the query string and fragment, which may contain private tokens.
        return {address: url.host + path, slug: path.replace(/[-_/]+/g, ' ')};
    } catch (error) { return null; }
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

// null means no decision. Explicit allows and errors must also suppress optional downstream checks.
function decideFilters(data, allowed, accountBlock, entries, blockRules, local, regexQueue, reportIssue) {
    if (allowed) return { allowed: true };
    if (accountBlock) return accountBlock;
    if (blockRules.length) for (const entry of entries) {
        const hit = matchBlock(entry.text, blockRules, local.exceptions);
        if (hit) return Object.assign({}, entry.info, hit);
    }
    const fieldMatch = checkFields(data, local);
    if (fieldMatch || !regexQueue) return fieldMatch;
    const fields = regexFields(data);
    return regexQueue.run(fields).then(answer => {
        if (answer.invalid) {
            const problem = answer.invalid;
            reportIssue('regex', problem.error + ' in “' + problem.rule.pattern.slice(0, 80) +
                '”. ' + (problem.rule.action === 'allow' ? 'The post was left visible.' : 'The invalid match was ignored.') +
                ' Edit or remove the pattern in Filters > Regex.');
        }
        if (answer.error) {
            if (answer.error === 'Retired revision') return { failed: true };
            const pattern = answer.rule && answer.rule.pattern;
            const shown = pattern && pattern.length > 80 ? pattern.slice(0, 79) + '…' : pattern;
            const timedOut = answer.error === 'Pattern timeout' || answer.error === 'Pattern worker startup timeout';
            reportIssue('regex', timedOut ?
                'A regular expression timed out. Matching posts were left visible. Check the rule in settings.' :
                'A regular expression could not run' + (shown ? ' (“' + shown + '”)' : '') + '. Matching posts were left visible. Check settings for details.');
            return { failed: true };
        }
        if (!answer.match) return answer.invalid ? { failed: true } : null;
        if (answer.match.action === 'allow') return { allowed: true };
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

export { decideFilters, regexFields, webAddress };
