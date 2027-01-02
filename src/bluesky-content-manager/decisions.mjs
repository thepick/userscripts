import { decideFilters } from '../content-manager-shared/engine.mjs';
import { regexFieldLabels } from '../content-manager-shared/patterns.mjs';
import { compileRules, matchBlock } from '../content-manager-shared/matcher.mjs';

// Compiled lists are immutable for a settings revision. Discarded drafts can be collected.
const compiledLists = new WeakMap();
function compileTerms(terms) {
    if (!compiledLists.has(terms)) compiledLists.set(terms, compileRules(terms));
    return compiledLists.get(terms);
}
function regexMatchAny(text, terms) {
    const hit = text && terms.length && matchBlock(text, compileTerms(terms));
    return hit ? hit.rule : null;
}
function isWhitelisted(post, data = getPostData(post)) {
    return (data.authorIds || [data.author]).some(author => whitelistedUsers.has(author) || allowedAccountSet.has(author));
}
function blueskyEntries(data) {
    return data.images.map(img => [img.text, 'Alt-text keyword']).concat([
        [data.names, 'Author name'], [data.text, 'Post text'],
        [data.labels, 'ARIA/TITLE attribute'], [data.general, 'General content']
    ]).map(pair => ({ text: pair[0] || '', info: { reason: pair[1] } }));
}
function blueskyDecision(post, data, fields) {
    const account = (data.authorIds || [data.author]).find(author => blockedAccountSet.has(author));
    const missing = altTextEnforcementEnabled && data.images.some(img => img.required && !img.alt.trim());
    const block = account ? { reason: 'Blocked account', keyword: account } :
        missing ? { reason: 'Alt-text enforcement', keyword: 'missing alt-text' } : null;
    const outcome = decideFilters({fields}, aiAllowed(post, data), block, blueskyEntries(data),
        compileTerms(filteredTerms), currentLocal, activePatterns, reportIssue);
    function explain(hit) {
        if (!hit || hit.allowed || hit.failed || hit.keyword) return hit;
        if (!hit.scoped) return { reason: hit.reason, keyword: hit.rule };
        const text = fields[hit.source][hit.index];
        const evidence = { before: text.slice(Math.max(0, hit.start - 55), hit.start),
            match: text.slice(hit.start, hit.end), after: text.slice(hit.end, hit.end + 55) };
        return { reason: regexFieldLabels[hit.source], keyword: hit.rule, source: hit.source,
            regex: !!hit.regex, rule: hit.rule, evidence };
    }
    return outcome && outcome.then ? outcome.then(explain) : explain(outcome);
}
