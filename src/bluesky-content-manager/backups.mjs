import { backupLocalDraft, exportBackupRules, mergeRetainedRules, parseBackupRules, retainedRules, validateBlueskyFilters, validateRedditFilters } from '../content-manager-shared/backup-rules.mjs';
import { validateLocalRules } from '../content-manager-shared/rules.mjs';
import { backupFields, normalizeFilterList, validateSharedFilters } from '../content-manager-shared/lists.mjs';

/*** SETTINGS & MATCHING ***/
function normalizeUsername(value) { return value.toLowerCase().replace(/[\u200B-\u200F\u202A-\u202F]/g, '').trim(); }
function preservePlatformSettings(value) {
    if (value === undefined) return {};
    backupFields(value, ['bluesky', 'reddit'], 'Platforms');
    const result = {};
    for (const platform of Object.keys(value)) {
        const options = value[platform], copy = {};
        const names = platform === 'bluesky' ? ['autoWhitelistEnabled', 'altTextEnforcementEnabled', 'ai', 'filters'] : ['ai', 'filters'];
        if (platform !== 'bluesky') names.push('rules');
        backupFields(options, names, platform + ' settings');
        if (options.rules !== undefined) copy.rules = retainedRules(options.rules, platform);
        if (Object.prototype.hasOwnProperty.call(options, 'filters')) copy.filters = platform === 'reddit' ? validateRedditFilters(options.filters) : validateBlueskyFilters(options.filters);
        for (const key of ['autoWhitelistEnabled', 'altTextEnforcementEnabled']) {
            if (Object.prototype.hasOwnProperty.call(options, key)) {
                if (typeof options[key] !== 'boolean') throw new Error(platform + ' ' + key + ' must be true or false.');
                copy[key] = options[key];
            }
        }
        if (Object.prototype.hasOwnProperty.call(options, 'ai')) {
            const ai = options.ai;
            backupFields(ai, ['enabled', 'mode', 'scope', 'analyzeImages', 'topics', 'budget', 'requestLimit'], platform + ' AI settings');
            if ((platform === 'reddit' && ai.scope !== 'all') || (platform === 'bluesky' && ['news', 'all'].indexOf(ai.scope) === -1)) throw new Error(platform + ' AI scope is invalid.');
            // Validate with the local schema, then retain the other platform's scope.
            copy.ai = validateAI(Object.assign({ topics: [] }, ai, { scope: 'all' }));
            copy.ai.scope = ai.scope;
            delete copy.ai.model;
        }
        result[platform] = copy;
    }
    return result;
}
function mergePlatformSettings(current, incoming) {
    const result = preservePlatformSettings(current), next = preservePlatformSettings(incoming);
    return mergeRetainedRules(result, next);
}
function sharedAITopics(shared, platforms) {
    let topics;
    if (Object.prototype.hasOwnProperty.call(shared, 'aiTopics')) topics = shared.aiTopics;
    else {
        for (const platform of ['bluesky', 'reddit']) {
            if (platforms[platform] && platforms[platform].ai) {
                if (!topics) topics = [];
                topics = topics.concat(platforms[platform].ai.topics);
            }
        }
        if (topics) topics = [...new Set(topics)];
    }
    if (topics === undefined) return undefined;
    if (!Array.isArray(topics) || topics.some(topic => typeof topic !== 'string' || topic.length > MAX_AI_TOPIC_LENGTH))
        throw new Error('Shared AI prompts must be text entries of at most 1,000 characters each.');
    topics = [...new Set(topics.map(topic => topic.trim()).filter(Boolean))];
    if (topics.length > 20) throw new Error('Shared AI prompts must contain at most 20 topics. Combine the older platform-specific topics before importing.');
    return topics;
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
        for (const key of ['autoWhitelistEnabled', 'altTextEnforcementEnabled', 'ai']) {
            if (Object.prototype.hasOwnProperty.call(value.settings, key)) platforms.bluesky[key] = value.settings[key];
        }
    } else if (['reddit-advanced-content-filter-settings', 'reddit-advanced-content-filter-ai-settings'].indexOf(value.format) !== -1) {
        source = 'reddit';
        shared = validateSharedFilters(value.blocklist, value.whitelist);
        platforms.reddit = {};
        if (Object.prototype.hasOwnProperty.call(value, 'ai')) platforms.reddit.ai = value.ai;
    } else throw new Error('Unsupported backup format. Choose a unified, Bluesky, or Reddit settings backup.');
    platforms = preservePlatformSettings(platforms);
    const topics = sharedAITopics(value.format === 'unified-content-filter-backup' ? value.shared : {}, platforms);
    if (topics !== undefined) shared.aiTopics = topics;
    return Object.assign({ shared, platforms, source }, parseBackupRules(value, platforms, 'bluesky'));
}
function createUnifiedBackup(shared, platforms, localLists) {
    const value = { format: 'unified-content-filter-backup', version: 1, exportedAt: new Date().toISOString(), shared: validateSharedFilters(shared.blocklist, shared.allowlist), platforms: preservePlatformSettings(platforms) };
    exportBackupRules(value, localLists, 'bluesky');
    value.shared.aiTopics = sharedAITopics(shared, value.platforms) || [];
    for (const platform of Object.keys(value.platforms)) {
        if (value.platforms[platform].ai) delete value.platforms[platform].ai.topics;
    }
    if (new TextEncoder().encode(JSON.stringify(value)).length > BACKUP_FILE_BYTES) throw new Error('The JSON backup exceeds 10 MiB. Shorten the lists before exporting.');
    return value;
}
function normalizeTerms(values) { return normalizeFilterList(values, 'Filter list'); }
function exportBackup(value) {
    const platforms = preservePlatformSettings(value.backupPlatforms);
    const ai = Object.assign({}, value.ai);
    delete ai.model;
    platforms.bluesky = { ai, autoWhitelistEnabled: value.autoWhitelistEnabled, altTextEnforcementEnabled: value.altTextEnforcementEnabled };
    if (value.blueskyFilters) platforms.bluesky.filters = value.blueskyFilters;
    return createUnifiedBackup({ blocklist: value.filteredTerms, allowlist: value.manualWhitelistTerms, aiTopics: value.ai.topics }, platforms, value.local);
}
function validateSettings(value) {
    if (!value || typeof value !== 'object' || typeof value.autoWhitelistEnabled !== 'boolean' || typeof value.altTextEnforcementEnabled !== 'boolean')
        throw new Error('The settings file has invalid options.');
    const shared = validateSharedFilters(value.filteredTerms, value.manualWhitelistTerms);
    return splitLegacyBluesky({ filteredTerms: shared.blocklist, manualWhitelistTerms: shared.allowlist, autoWhitelistEnabled: value.autoWhitelistEnabled, altTextEnforcementEnabled: value.altTextEnforcementEnabled, ai: validateAI(value.ai), local: validateLocalRules(value.local), backupPlatforms: preservePlatformSettings(value.backupPlatforms) }, value.blueskyFilters);
}
function splitLegacyBluesky(value, existing) {
    const filters = validateBlueskyFilters(existing === undefined ? {} : existing);
    if (existing === undefined) {
        for (const [list, accounts] of [['filteredTerms', 'blockedAccounts'], ['manualWhitelistTerms', 'allowedAccounts']]) {
            value[list] = value[list].filter(term => {
                const account = term.startsWith('@') && blueskyAccount(
                    accounts === 'allowedAccounts' ? normalizeUsername(term) : term, accounts === 'allowedAccounts');
                if (!account) return true;
                filters[accounts].push(account);
                return false;
            });
            filters[accounts] = Array.from(new Set(filters[accounts]));
        }
    }
    if (!value.local) value.local = validateLocalRules();
    return Object.assign(value, { blueskyFilters: filters });
}
function blueskyBackupDraft(backup, current) {
    const value = { filteredTerms: backup.shared.blocklist, manualWhitelistTerms: backup.shared.allowlist };
    const options = backup.platforms.bluesky || {};
    if (options.filters) return splitLegacyBluesky(value, options.filters);
    if (backup.source === 'reddit' || (backup.platforms.reddit && backup.platforms.reddit.filters))
        return splitLegacyBluesky(value, current);
    splitLegacyBluesky(value);
    if (!backup.source) {
        for (const key of blueskyFilterKeys) value.blueskyFilters[key] = Array.from(new Set(current[key].concat(value.blueskyFilters[key])));
    }
    return splitLegacyBluesky(value, value.blueskyFilters);
}
