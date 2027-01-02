import { backupFields, backupObject, extraLists, normalizeFilterList, redditFilterKeys } from './lists.mjs';
import { validateLocalRules } from './rules.mjs';
import { stripRegexIds } from './patterns.mjs';

function redditName(value, user) {
    const name = String(value || '').trim().toLowerCase();
    return (user ? /^[a-z0-9_-]{1,20}$/ : /^[a-z0-9_]{1,21}$/).test(name) ? name : '';
}
function validateRedditFilters(value) {
    backupFields(value, redditFilterKeys, 'Reddit filters');
    const result = {};
    for (const key of redditFilterKeys) {
        const user = key === 'users' || key === 'allowUsers';
        result[key] = normalizeFilterList(Object.prototype.hasOwnProperty.call(value, key) ? value[key] : [], key);
        if (result[key].some(name => !redditName(name, user))) throw new Error('Invalid Reddit name in ' + key + '.');
    }
    return result;
}
const blueskyFilterKeys = ['blockedAccounts', 'allowedAccounts'];
function blueskyAccount(value, legacy) {
    if (typeof value !== 'string') return '';
    const raw = value.trim().toLowerCase(), name = raw.replace(/^@/, '');
    const handle = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
    const valid = name.length <= 253 && (handle.test(name) || /^did:plc:[a-z2-7]{24}$/.test(name) ||
        (name.startsWith('did:web:') && handle.test(name.slice(8))));
    return valid || (legacy && /^@[a-z0-9._:-]+$/.test(raw)) ? '@' + name : '';
}
function validateBlueskyFilters(value) {
    backupFields(value, blueskyFilterKeys, 'Bluesky filters');
    const filters = {};
    for (const key of blueskyFilterKeys) {
        const entries = normalizeFilterList(Object.prototype.hasOwnProperty.call(value, key) ? value[key] : [], key);
        filters[key] = Array.from(new Set(entries.map(term => blueskyAccount(term, key === 'allowedAccounts'))));
        if (filters[key].includes('')) throw new Error('Use a Bluesky handle or DID in ' + key + '.');
    }
    return filters;
}

// Keep only supplied sections. Missing means preserve, while an empty list means clear.
function retainedRules(input, platform) {
    const validated = validateLocalRules(input, platform), result = {};
    for (const key of Object.keys(input)) {
        result[key] = key === 'regexRules' ? stripRegexIds(validated[key], platform) : validated[key];
    }
    return result;
}

function mergeRetainedRules(current, next) {
    for (const platform of Object.keys(next)) {
        const previous = current[platform] || {}, incoming = next[platform];
        current[platform] = Object.assign({}, previous, incoming);
        if (incoming.rules) current[platform].rules = Object.assign({}, previous.rules, incoming.rules);
    }
    return current;
}

function parseBackupRules(value, platforms, active) {
    let local = null, localKeys = [];
    for (const platform of ['reddit', 'bluesky']) {
        if (platforms[platform] && platforms[platform].rules)
            throw new Error('Use top-level ' + platform + 'Rules and ' + platform + 'RegexRules.');
        const input = value[platform + 'Rules'] === undefined ? {} : value[platform + 'Rules'];
        backupObject(input, platform + ' rules');
        const regex = value[platform + 'RegexRules'];
        if (regex !== undefined) {
            if (input.regexRules !== undefined) throw new Error('Duplicate ' + platform + ' regex rules.');
            input.regexRules = regex;
        }
        if (Array.isArray(input.regexRules)) {
            for (const rule of input.regexRules) backupFields(rule, ['action', 'field', 'pattern', 'enabled'], 'Regex rule');
        }
        if (platform === active) {
            localKeys = Object.keys(input);
            if (localKeys.length) local = validateLocalRules(input, platform);
        } else if (Object.keys(input).length) {
            platforms[platform] = Object.assign({}, platforms[platform], { rules: retainedRules(input, platform) });
        }
    }
    return { local, localKeys, regexRulesSupplied: localKeys.indexOf('regexRules') !== -1 };
}

function backupLocalDraft(backup, currentLocal) {
    const retained = extraLists.concat(['regexRules']).filter(key => backup.localKeys.indexOf(key) === -1);
    if (!retained.length) return backup.local;
    const current = typeof currentLocal === 'function' ? currentLocal(retained) : currentLocal || validateLocalRules();
    const combined = Object.assign({}, backup.local);
    for (const key of retained) combined[key] = current[key];
    return validateLocalRules(combined);
}

function exportBackupRules(value, local, active) {
    for (const platform of ['reddit', 'bluesky']) {
        const options = value.platforms[platform] || {};
        const rules = platform === active ? validateLocalRules(local, platform) : options.rules;
        if (options.filters) {
            value[platform + 'Filters'] = options.filters;
            delete options.filters;
        }
        delete options.rules;
        if (!rules) continue;
        const lists = {};
        for (const key of extraLists) if (rules[key] !== undefined) lists[key] = rules[key];
        if (Object.keys(lists).length) value[platform + 'Rules'] = lists;
        if (rules.regexRules !== undefined) value[platform + 'RegexRules'] = stripRegexIds(rules.regexRules, platform);
    }
}

export { backupLocalDraft, exportBackupRules, mergeRetainedRules, parseBackupRules, redditName, retainedRules, validateBlueskyFilters, validateRedditFilters };
