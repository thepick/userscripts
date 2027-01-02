import { BACKUP_FILE_BYTES, backupFields, backupObject, extraLists, normalizeFilterList, redditFilterKeys, validateSharedFilters } from './lists.mjs';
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
function preservePlatformSettings(value) {
    if (value === undefined) return {};
    backupFields(value, ['bluesky', 'reddit'], 'Platforms');
    const result = {};
    for (const platform of Object.keys(value)) {
        const options = value[platform], copy = {};
        backupFields(options, platform === 'bluesky' ? ['autoWhitelistEnabled', 'altTextEnforcementEnabled', 'ai', 'filters'] : ['ai', 'filters'], platform + ' settings');
        if (Object.prototype.hasOwnProperty.call(options, 'filters')) copy.filters = platform === 'reddit' ? validateRedditFilters(options.filters) : validateBlueskyFilters(options.filters);
        for (const key of ['autoWhitelistEnabled', 'altTextEnforcementEnabled']) {
            if (Object.prototype.hasOwnProperty.call(options, key)) {
                if (typeof options[key] !== 'boolean') throw new Error(platform + ' ' + key + ' must be true or false.');
                copy[key] = options[key];
            }
        }
        result[platform] = copy;
    }
    return result;
}
function mergePlatformSettings(current, incoming) {
    const result = preservePlatformSettings(current), next = preservePlatformSettings(incoming);
    for (const platform of Object.keys(next)) result[platform] = Object.assign({}, result[platform] || {}, next[platform]);
    return result;
}
function parseBackup(text) {
    if (new TextEncoder().encode(text).length > BACKUP_FILE_BYTES) throw new Error('Settings files must be at most 10 MiB.');
    let value;
    try { value = JSON.parse(text); } catch (error) { throw new Error('The file is not valid JSON.'); }
    backupObject(value, 'Backup');
    if (value.version !== 1) throw new Error('Unsupported backup version. This script supports version 1.');
    let shared, platforms = {}, source = '';
    if (value.format === 'unified-content-filter-backup') {
        backupObject(value.shared, 'Shared filters');
        shared = validateSharedFilters(value.shared.blocklist, value.shared.allowlist);
        // Older version-1 readers ignore top-level additions. Keep the extension out of platforms on disk.
        if (value.platforms && value.platforms.reddit && Object.prototype.hasOwnProperty.call(value.platforms.reddit, 'filters'))
            throw new Error('Reddit filters must use the top-level redditFilters field.');
        if (value.platforms && value.platforms.bluesky && Object.prototype.hasOwnProperty.call(value.platforms.bluesky, 'filters'))
            throw new Error('Bluesky filters must use the top-level blueskyFilters field.');
        platforms = preservePlatformSettings(value.platforms);
        if (Object.prototype.hasOwnProperty.call(value, 'redditFilters'))
            platforms.reddit = Object.assign({}, platforms.reddit, { filters: validateRedditFilters(value.redditFilters) });
        if (Object.prototype.hasOwnProperty.call(value, 'blueskyFilters'))
            platforms.bluesky = Object.assign({}, platforms.bluesky, { filters: validateBlueskyFilters(value.blueskyFilters) });
    } else if (value.format === 'bluesky-content-manager-settings') {
        source = 'bluesky';
        backupObject(value.settings, 'Bluesky settings');
        shared = validateSharedFilters(value.settings.filteredTerms, value.settings.manualWhitelistTerms);
        platforms.bluesky = {};
        for (const key of ['autoWhitelistEnabled', 'altTextEnforcementEnabled']) {
            if (Object.prototype.hasOwnProperty.call(value.settings, key)) platforms.bluesky[key] = value.settings[key];
        }
    } else if (['reddit-advanced-content-filter-settings', 'reddit-advanced-content-filter-ai-settings'].indexOf(value.format) !== -1) {
        source = 'reddit';
        shared = validateSharedFilters(value.blocklist, value.whitelist);
        platforms.reddit = {};
    } else throw new Error('Unsupported backup format. Choose a unified, Bluesky, or Reddit settings backup.');
    platforms = preservePlatformSettings(platforms);
    const localInput = value.redditRules === undefined ? {} : value.redditRules;
    const regexRulesSupplied = value.redditRegexRules !== undefined ||
        (value.redditRules !== undefined && value.redditRules !== null &&
            Object.prototype.hasOwnProperty.call(value.redditRules, 'regexRules'));
    if (value.redditRegexRules !== undefined) {
        backupObject(localInput, 'Reddit rules');
        localInput.regexRules = value.redditRegexRules;
    }
    const hasLocal = value.redditRules !== undefined || value.redditRegexRules !== undefined;
    const local = hasLocal ? validateLocalRules(localInput) : null;
    return { shared, platforms, source, regexRulesSupplied, local, localKeys: Object.keys(localInput) };
}
function createUnifiedBackup(shared, platforms, localLists) {
    const value = { format: 'unified-content-filter-backup', version: 1, exportedAt: new Date().toISOString(), shared: validateSharedFilters(shared.blocklist, shared.allowlist), platforms: preservePlatformSettings(platforms) };
    const local = validateLocalRules(localLists);
    // Keep older Reddit readers working: they reject unknown fields inside redditRules.
    value.redditRules = { exceptions: local.exceptions, fields: local.fields };
    value.redditRegexRules = stripRegexIds(local.regexRules);
    if (value.platforms.reddit && value.platforms.reddit.filters) {
        value.redditFilters = value.platforms.reddit.filters;
        delete value.platforms.reddit.filters;
    }
    if (value.platforms.bluesky && value.platforms.bluesky.filters) {
        value.blueskyFilters = value.platforms.bluesky.filters;
        delete value.platforms.bluesky.filters;
    }
    if (new TextEncoder().encode(JSON.stringify(value)).length > BACKUP_FILE_BYTES) throw new Error('The JSON backup exceeds 10 MiB. Shorten the lists before exporting.');
    return value;
}

function normalizeList(values) { return normalizeFilterList(values, 'Filter list'); }
function exportBackup(value) {
    const platforms = preservePlatformSettings(value.backupPlatforms);
    // Keep unified backups readable by earlier versions of both scripts.
    platforms.reddit = {};
    if (value.redditFilters) platforms.reddit.filters = value.redditFilters;
    return createUnifiedBackup({ blocklist: value.blocklist, allowlist: value.whitelist }, platforms, value.local);
}
function validateConfig(value) {
    if (!value || typeof value !== 'object') throw new Error('The settings are not a valid object.');
    const shared = validateSharedFilters(value.blocklist, value.whitelist);
    const config = { blocklist: shared.blocklist, whitelist: shared.allowlist, local: validateLocalRules(value.local), backupPlatforms: preservePlatformSettings(value.backupPlatforms) };
    return splitLegacyFilters(config, value.redditFilters);
}

function splitLegacyFilters(config, existing) {
    const filters = validateRedditFilters(existing === undefined ? {} : existing);
    if (existing === undefined) {
        for (const key of ['blocklist', 'whitelist']) {
            const allow = key === 'whitelist';
            config[key] = config[key].filter(term => {
                const user = term.startsWith('u/'), subreddit = term.startsWith('r/');
                const name = (user || subreddit) && redditName(term.slice(2), user);
                if (!name) return true;
                filters[user ? (allow ? 'allowUsers' : 'users') : (allow ? 'allowSubreddits' : 'subreddits')].push(name);
                return false;
            });
        }
        filters.legacySubreddits = config.blocklist.filter(term => redditName(term, false));
    }
    const keywords = new Set(config.blocklist);
    filters.legacySubreddits = filters.legacySubreddits.filter(term => keywords.has(term));
    if (!config.local) config.local = validateLocalRules();
    return Object.assign(config, { redditFilters: filters });
}

function configList(config, key) {
    if (extraLists.indexOf(key) !== -1) return config.local[key];
    return key === 'blocklist' || key === 'whitelist' ? config[key] : config.redditFilters[key];
}

function allowlistText(config) {
    return config.whitelist.map(term => /^(?:[ru]\/|\\)/.test(term) ? '\\' + term : term)
        .concat(config.redditFilters.allowSubreddits.map(term => 'r/' + term), config.redditFilters.allowUsers.map(term => 'u/' + term));
}

function readNames(text, users) {
    const prefix = users ? /^u\//i : /^r\//i;
    return normalizeList(text.split('\n').map(term => term.trim().replace(prefix, '')));
}

function readAllowlist(text) {
    const result = { whitelist: [], allowSubreddits: [], allowUsers: [] };
    for (const line of text.split('\n')) {
        const term = line.trim().toLowerCase();
        if (term.startsWith('\\')) result.whitelist.push(term.slice(1));
        else if (term.startsWith('r/')) result.allowSubreddits.push(term.slice(2).trim());
        else if (term.startsWith('u/')) result.allowUsers.push(term.slice(2).trim());
        else result.whitelist.push(term);
    }
    return result;
}

function backupFilterDraft(backup, currentFilters) {
    const options = backup.platforms.reddit || {};
    const value = { blocklist: backup.shared.blocklist, whitelist: backup.shared.allowlist };
    if (options.filters) return splitLegacyFilters(value, options.filters);
    if (backup.source === 'bluesky' || (backup.platforms.bluesky && backup.platforms.bluesky.filters))
        return splitLegacyFilters(value, currentFilters);
    splitLegacyFilters(value);
    if (!backup.source) {
        for (const key of redditFilterKeys) value.redditFilters[key] = Array.from(new Set(currentFilters[key].concat(value.redditFilters[key])));
    }
    return splitLegacyFilters(value, value.redditFilters);
}

function backupLocalDraft(backup, currentLocal) {
    const retained = extraLists.concat(['regexRules']).filter(key => backup.localKeys.indexOf(key) === -1);
    if (!retained.length) return backup.local;
    const current = typeof currentLocal === 'function' ? currentLocal(retained) : currentLocal || validateLocalRules();
    const combined = Object.assign({}, backup.local);
    for (const key of retained) combined[key] = current[key];
    return validateLocalRules(combined);
}

export { allowlistText, backupFilterDraft, backupLocalDraft, configList, exportBackup, mergePlatformSettings, normalizeList, parseBackup, preservePlatformSettings, readAllowlist, readNames, redditName, splitLegacyFilters, validateConfig };
