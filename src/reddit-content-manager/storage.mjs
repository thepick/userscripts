import { canRemember, fingerprint, runAsync } from './runtime.mjs';
import { configList, mergePlatformSettings, normalizeList, preservePlatformSettings, splitLegacyFilters } from './backups.mjs';
import { FILTER_TEXT_BYTES, extraLists, redditFilterKeys, validateSharedFilters } from '../content-manager-shared/lists.mjs';
import { blocklistArr, whitelistArr } from './decisions.mjs';
import { validateRegexRules } from '../content-manager-shared/patterns.mjs';
import { reportIssue } from './status.mjs';

// Keep existing keys and edit ordering across upgrades and Reddit origins.
const settingsKey = 'rafaiSettingsV1';
let afterWrite = () => {};

function onSettingsSaved(listener) {
    afterWrite = listener;
}

const readBaseConfiguration = runAsync(function* () {
    let snapshot = yield GM.getValue(settingsKey, null);
    const originalSettings = snapshot === null;
    if (originalSettings) snapshot = yield GM.getValue('rafSettingsV1', null);
    const config = { blocklist: [], whitelist: [], backupPlatforms: {} }, warnings = [];
    if (snapshot !== null) {
        if (!snapshot || snapshot.version !== 1) {
            warnings.push('Saved settings are invalid. Their original data has not been overwritten. Restore a backup or correct the lists before saving.');
            return Object.assign(splitLegacyFilters(config), { revision: 'invalid:' + JSON.stringify(snapshot), warnings });
        }
        try { config.backupPlatforms = preservePlatformSettings(snapshot.backupPlatforms); }
        catch (error) { warnings.push('Retained platform settings are invalid. Your active filters were recovered; export a backup before saving to repair this record.'); }
        const revision = (originalSettings ? 'original:' : '') +
            (typeof snapshot.revision === 'string' ? snapshot.revision : 'invalid:' + JSON.stringify(snapshot));
        if (typeof snapshot.revision !== 'string') warnings.push('The saved settings record needs repair. Available lists were recovered; export a backup, then save to repair the record.');
        for (const key of ['blocklist', 'whitelist']) {
            try { config[key] = normalizeList(snapshot[key]); }
            catch (e) { warnings.push('The saved ' + key + ' is invalid. Other settings were recovered; correct this list before saving.'); }
        }
        try { validateSharedFilters(config.blocklist, config.whitelist); }
        catch (error) { config.blocklist = blocklistArr; config.whitelist = whitelistArr; warnings.push(error.message + ' Saved data was not overwritten; the last valid filters were kept.'); }
        try { splitLegacyFilters(config, snapshot.redditFilters); }
        catch (error) { warnings.push(error.message); splitLegacyFilters(config); }
        return Object.assign(config, { revision, warnings });
    }
    const legacy = yield Promise.all([GM.getValue('blocklist', []), GM.getValue('whitelist', [])]);
    for (const [index, key] of ['blocklist', 'whitelist'].entries()) {
        try { config[key] = normalizeList(legacy[index]); }
        catch (e) { warnings.push('The saved ' + key + ' is invalid. Its original data has not been overwritten. Restore a backup or correct this list before saving.'); }
    }
    try { validateSharedFilters(config.blocklist, config.whitelist); }
        catch (error) { config.blocklist = blocklistArr; config.whitelist = whitelistArr; warnings.push(error.message + ' Saved data was not overwritten; the last valid filters were kept.'); }
    const revision = 'legacy:' + (canRemember ? (yield fingerprint(JSON.stringify(legacy))) : JSON.stringify(legacy));
    return Object.assign(splitLegacyFilters(config), { revision, warnings });
});

const editPrefix = 'rafaiFilterEdit:', editSignal = 'rafaiFilterEditSignal';
const editableLists = ['blocklist', 'whitelist'].concat(redditFilterKeys, extraLists);
// shortcut: edits accumulate; add compaction only with a checkpoint that accounts for concurrent cross-origin writers.
const knownEdits = new Map();
let writes = Promise.resolve(), lastRead;

function listStorageKeys() {
    if (typeof GM.listValues === 'function') return GM.listValues();
    if (typeof GM_listValues === 'function') return GM_listValues();
    return null;
}

const readConfiguration = runAsync(function* () {
    const config = yield readBaseConfiguration(), keys = yield listStorageKeys();
    config.clock = 0;
    config.ruleEdits = {};
    config.rejectedEdits = new Set();
    config.skippedEdits = new Set();
    if (!keys) return config;
    const editKeys = keys.filter(key => key.startsWith(editPrefix)).sort(), baseRevision = config.baseRevision = config.revision;
    config.revision += ':' + editKeys.join(',');
    if (lastRead && lastRead.revision === config.revision && !config.warnings.length) return lastRead;
    const maps = new Map(editableLists.map(key => [key, new Map(configList(config, key).map(term => [term, '']))]));
    const counts = new Map(editableLists.map(key => [key, configList(config, key).length]));
    let regexMap = new Map(config.local.regexRules.map(rule => [rule.id, rule]));
    const encoder = new TextEncoder();
    let sharedBytes = encoder.encode(config.blocklist.join('\n')).length + encoder.encode(config.whitelist.join('\n')).length;
    const edits = yield Promise.all(editKeys.map(key => {
        if (knownEdits.has(key)) return knownEdits.get(key);
        return Promise.resolve(GM.getValue(key, null)).then(value => {
            if (!value || !Number.isSafeInteger(value.clock) || value.clock < 1 || !Array.isArray(value.rules) ||
                (value.regexChanges !== undefined && (!Array.isArray(value.regexChanges) || value.regexChanges.length > 1000)))
                throw new Error('Invalid saved Reddit filter edit.');
            const entry = { key, value };
            knownEdits.set(key, entry);
            return entry;
        });
    }));
    edits.sort((a, b) => a.value.clock - b.value.clock || (a.key < b.key ? -1 : 1));
    for (const { key, value } of edits) {
        config.clock = value.clock;
        const staged = [], nextCounts = new Map(counts);
        let bytes = sharedBytes;
        for (const [list, term, present, onlyIf] of value.rules.concat(value.localChanges || [])) {
            const map = maps.get(list);
            if (!map) throw new Error('Invalid saved Reddit filter list.');
            const previous = map.get(term), wasPresent = typeof previous === 'string';
            if (onlyIf && onlyIf !== (wasPresent ? previous : previous && previous.removed)) continue;
            staged.push([map, term, present, wasPresent]);
            if (present === wasPresent) continue;
            const count = nextCounts.get(list), change = present ? 1 : -1;
            nextCounts.set(list, count + change);
            if (list === 'blocklist' || list === 'whitelist') {
                bytes += change * (encoder.encode(term).length + (Math.max(count, count + change) > 1 ? 1 : 0));
            }
        }
        if (value.rules.length + (value.localChanges || []).length !== staged.length) {
            config.skippedEdits.add(key);
            continue;
        }
        const nextRegex = new Map(regexMap);
        for (const change of value.regexChanges || []) {
            if (!Array.isArray(change) || change.length !== 2 || typeof change[0] !== 'string')
                throw new Error('Invalid saved regex rule edit.');
            const id = change[0], rule = change[1];
            if (rule === null) nextRegex.delete(id);
            else {
                if (!rule || rule.id !== id) throw new Error('Invalid saved regex rule edit.');
                nextRegex.set(id, validateRegexRules([rule])[0]);
            }
        }
        if (extraLists.some(list => nextCounts.get(list) > 1000) || nextRegex.size > 500 || bytes > FILTER_TEXT_BYTES || Array.from(nextCounts.values()).some(count => count > 100000)) {
            config.rejectedEdits.add(key);
            continue;
        }
        regexMap = nextRegex;
        for (const [list, count] of nextCounts) counts.set(list, count);
        sharedBytes = bytes;
        for (const [map, term, present, wasPresent] of staged) {
            if (present && !wasPresent) map.delete(term);
            map.set(term, present ? key : { removed: key });
        }
        const order = Object.assign({}, value.order, value.localOrder);
        for (const list of Object.keys(order)) {
            const map = maps.get(list), ordered = new Map();
            for (const term of order[list]) if (map.has(term)) ordered.set(term, map.get(term));
            for (const [term, marker] of map) if (!ordered.has(term)) ordered.set(term, marker);
            maps.set(list, ordered);
        }
        if (value.platforms) config.backupPlatforms = mergePlatformSettings(config.backupPlatforms, value.platforms);
        if (value.blueskyRules) {
            try { config.backupPlatforms = mergePlatformSettings(config.backupPlatforms, { bluesky: { rules: value.blueskyRules } }); }
            catch (error) { config.warnings.push('Retained Bluesky rules are invalid. Review the backup before saving.'); }
        }
        if (value.repaired === baseRevision) config.warnings = [];
    }
    for (const [list, map] of maps) {
        const terms = Array.from(map).filter(pair => typeof pair[1] === 'string').map(pair => pair[0]);
        if (list === 'blocklist' || list === 'whitelist') config[list] = terms;
        else if (extraLists.indexOf(list) !== -1) config.local[list] = terms;
        else config.redditFilters[list] = terms;
        config.ruleEdits[list] = map;
    }
    config.local.regexRules = Array.from(regexMap.values());
    lastRead = config;
    return config;
});

function queueConfigurationWrite(work) {
    const operation = writes.then(work);
    writes = operation.catch(() => {});
    return operation;
}

const writeConfigurationEdit = runAsync(function* (current, edit) {
    if ((yield listStorageKeys()) === null) throw new Error('Updating filters requires a userscript manager with GM.listValues support.');
    const key = editPrefix + Array.from(crypto.getRandomValues(new Uint32Array(4)), number => number.toString(16).padStart(8, '0')).join('');
    const value = Object.assign({ clock: current.clock + 1 }, edit);
    // Each write owns a key across both Reddit origins. The signal only wakes listeners.
    yield GM.setValue(key, value);
    if (JSON.stringify(yield GM.getValue(key, null)) !== JSON.stringify(value)) {
        if (typeof GM.deleteValue === 'function') yield GM.deleteValue(key);
        else if (typeof GM_deleteValue === 'function') yield GM_deleteValue(key);
        throw new Error('Storage verification failed. The filter edit could not be verified.');
    }
    try { yield GM.setValue(editSignal, key); }
    catch (e) { reportIssue('filter-sync', 'Other tabs will refresh their filters when they regain focus.'); }
    yield afterWrite();
    const applied = yield readConfiguration();
    if (!knownEdits.has(key)) throw new Error('The stored edit has not appeared in the filter list. Reload before retrying.');
    if (applied.rejectedEdits.has(key)) throw new Error('Concurrent changes reached the filter limit. Your edit was skipped.');
    return applied.skippedEdits.has(key) ? null : key;
});

function editFilter(list, term, present) {
    return queueConfigurationWrite(runAsync(function* () {
        const current = yield readConfiguration(), map = current.ruleEdits[list];
        if (!map) throw new Error('Updating filters requires a userscript manager with GM.listValues support.');
        if (current.warnings.length) throw new Error('Review and repair saved filters in settings before using quick actions.');
        const isPresent = typeof map.get(term) === 'string';
        const alias = !present && (list === 'subreddits' || list === 'blocklist') &&
            typeof current.ruleEdits.legacySubreddits.get(term) === 'string' && typeof current.ruleEdits.blocklist.get(term) === 'string';
        if (!alias && isPresent === present) return null;
        if (present) {
            if (list === 'blocklist' || list === 'whitelist') {
                const values = configList(current, list).concat(term);
                validateSharedFilters(list === 'blocklist' ? values : current.blocklist, list === 'whitelist' ? values : current.whitelist);
            } else if (configList(current, list).length >= 100000) throw new Error('This list already has 100,000 entries.');
        }
        const rules = isPresent === present ? [] : [[list, term, present]];
        if (alias) rules.push(['legacySubreddits', term, false]);
        return yield writeConfigurationEdit(current, { rules });
    }));
}

function undoFilter(editID) {
    return queueConfigurationWrite(runAsync(function* () {
        const current = yield readConfiguration(), edit = knownEdits.get(editID);
        if (!edit || current.rejectedEdits.has(editID) || current.skippedEdits.has(editID)) return null;
        const rules = edit.value.rules.map(([list, term, present]) => [list, term, !present, editID]);
        return yield writeConfigurationEdit(current, { rules });
    }));
}

function saveConfigurationDraft(base, draft) {
    return queueConfigurationWrite(runAsync(function* () {
        const current = yield readConfiguration(), rules = [], regexChanges = [], order = {}, platforms = {}, blueskyRules = {};
        for (const list of editableLists) {
            const before = new Set(configList(base, list)), after = new Set(configList(draft, list));
            for (const term of before) if (!after.has(term)) rules.push([list, term, false]);
            for (const term of after) if (!before.has(term)) rules.push([list, term, true]);
            const desired = Array.from(after);
            const defaultOrder = Array.from(before).filter(term => after.has(term)).concat(desired.filter(term => !before.has(term)));
            if (desired.some((term, index) => term !== defaultOrder[index])) order[list] = desired;
        }
        const beforeRegex = new Map((base.local.regexRules || []).map(rule => [rule.id, rule]));
        const afterRegex = new Map((draft.local.regexRules || []).map(rule => [rule.id, rule]));
        for (const [id, rule] of afterRegex) {
            const previous = beforeRegex.get(id);
            if (!previous || JSON.stringify(previous) !== JSON.stringify(rule)) regexChanges.push([id, rule]);
        }
        for (const id of beforeRegex.keys()) if (!afterRegex.has(id)) regexChanges.push([id, null]);
        for (const name of Object.keys(draft.backupPlatforms)) {
            const previous = base.backupPlatforms[name] || {}, next = draft.backupPlatforms[name];
            for (const key of Object.keys(next)) if (JSON.stringify(previous[key]) !== JSON.stringify(next[key])) {
                // Keep new data outside platforms in the edit log so older Reddit tabs can still replay it.
                if (name === 'bluesky' && key === 'rules') {
                    const prior = previous.rules || {};
                    for (const section of Object.keys(next.rules)) {
                        if (JSON.stringify(prior[section]) !== JSON.stringify(next.rules[section])) blueskyRules[section] = next.rules[section];
                    }
                    continue;
                }
                if (!platforms[name]) platforms[name] = {};
                platforms[name][key] = next[key];
            }
        }
        if (!rules.length && !regexChanges.length && !Object.keys(order).length && !Object.keys(platforms).length && !Object.keys(blueskyRules).length && !current.warnings.length) return null;
        const combined = { blocklist: new Set(current.blocklist), whitelist: new Set(current.whitelist) };
        for (const [list, term, present] of rules) {
            if (combined[list]) present ? combined[list].add(term) : combined[list].delete(term);
        }
        validateSharedFilters(Array.from(combined.blocklist), Array.from(combined.whitelist));
        // Older tabs can still replay shared edits without interpreting the new rule types.
        const localChanges = rules.filter(change => extraLists.indexOf(change[0]) !== -1);
        const localOrder = {};
        for (const name of extraLists) if (order[name]) { localOrder[name] = order[name]; delete order[name]; }
        const edit = {
            rules: rules.filter(change => extraLists.indexOf(change[0]) === -1), regexChanges, order, localChanges, localOrder, platforms,
            repaired: current.warnings.length ? current.baseRevision : ''
        };
        if (Object.keys(blueskyRules).length) edit.blueskyRules = blueskyRules;
        return yield writeConfigurationEdit(current, edit);
    }));
}

const listenForEdits = runAsync(function* (refresh) {
    const listen = typeof GM.addValueChangeListener === 'function' ? GM.addValueChangeListener.bind(GM) :
        (typeof GM_addValueChangeListener === 'function' ? GM_addValueChangeListener : null);
    if (listen) {
        try {
            for (const key of [settingsKey, editSignal]) yield listen(key, (_key, _old, _new, remote) => { if (remote) void refresh(); });
            yield refresh();
        }
        catch (e) { console.warn('[Reddit Filter] Live settings sync is unavailable; settings refresh when the page regains focus.'); }
    }
});

export { editFilter, listenForEdits, onSettingsSaved, readConfiguration, saveConfigurationDraft, undoFilter };
