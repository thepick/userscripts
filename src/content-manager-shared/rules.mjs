import { backupFields, extraLists, normalizeFilterList } from '../content-manager-shared/lists.mjs';
import { compileKeywordExceptions, compileRules, matchBlock } from '../content-manager-shared/matcher.mjs';
import { activePlatform, regexFieldLabels, validateRegexRules } from './patterns.mjs';

// Local literal rules. Keep the original site's general list separate from field-specific rules.
const fieldLabels = { title: regexFieldLabels.title, body: regexFieldLabels.body, url: 'Link', alt: 'Image description' };
function groupFields(entries) {
    const groups = { title: [], body: [], url: [], alt: [] };
    for (const line of entries) {
        const pair = /^(title|body|url|alt)\s*\|\s*(.+)$/.exec(line);
        if (!pair || !pair[2].trim()) throw new Error('Use title, body, url or alt before a vertical bar, as in “title | race results”.');
        groups[pair[1]].push(pair[2].trim());
    }
    return groups;
}
function validateLocalRules(value, platform = activePlatform) {
    if (value === undefined) value = {};
    backupFields(value, extraLists.concat(['regexRules']), platform === 'reddit' ? 'Reddit rules' : 'Bluesky rules');
    const result = {};
    for (const key of extraLists) {
        const list = normalizeFilterList(value[key] === undefined ? [] : value[key], key);
        if (list.length > 1000 || list.some(line => line.length > 200))
            throw new Error('Use at most 1,000 lines and 200 characters per line in ' + key + '.');
        result[key] = list;
    }
    compileKeywordExceptions(result.exceptions);
    groupFields(result.fields);
    result.regexRules = validateRegexRules(value.regexRules === undefined ? [] : value.regexRules, platform);
    return result;
}
function localRules(options) {
    const groups = groupFields(options.fields);
    for (const key of Object.keys(groups)) groups[key] = compileRules(groups[key]);
    return { fields: groups, exceptions: compileKeywordExceptions(options.exceptions) };
}
function checkFields(data, rules) {
    for (const key of Object.keys(fieldLabels)) {
        if (!rules.fields[key].length) continue;
        for (const [index, text] of data.fields[key].entries()) {
            const hit = matchBlock(text, rules.fields[key], rules.exceptions, key === 'url');
            if (hit) return Object.assign({ source: key, scoped: true, index }, hit);
        }
    }
    return null;
}

export { checkFields, fieldLabels, localRules, validateLocalRules };
