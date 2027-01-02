function reportIssue(key, message) { issues.set(key, message); scheduleMenu(); updateDialogStatus(); }
function clearIssue(key) { if (issues.delete(key))
    scheduleMenu(); updateDialogStatus(); }
function readStored(key, fallback) {
    try {
        return GM_getValue(key, fallback);
    }
    catch (e) {
        reportIssue(key, 'Some saved data could not be read. Existing settings were kept; open settings and try again.');
        return fallback;
    }
}
function readSettings(raw) {
    try {
        if (!arguments.length) raw = GM_getValue(SETTINGS_KEY, null);
    }
    catch (e) {
        reportIssue(SETTINGS_KEY, 'Saved settings could not be read. The last valid settings were kept. Check userscript storage and try again.');
        return { value: settings, raw: settingsRaw };
    }
    if (raw !== null) {
        try {
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (parsed.version !== 1 || !parsed.settings || typeof parsed.settings !== 'object')
                throw new Error();
            const value = Object.assign({}, settings);
            try { value.local = validateLocalRules(parsed.settings.local); }
            catch (error) {
                value.local = settings.local || validateLocalRules();
                reportIssue('local-rules', 'Saved Bluesky rules are invalid. Review the rules and export a backup before saving.');
            }
            try { value.backupPlatforms = preservePlatformSettings(parsed.settings.backupPlatforms); }
            catch (error) { value.backupPlatforms = settings.backupPlatforms || {}; reportIssue('backup-platforms', 'Retained platform settings are invalid. Your active filters were recovered; export a backup before saving to repair this record.'); }
            try {
                value.ai = validateAI(parsed.settings.ai);
            }
            catch (e) {
                value.ai = Object.assign(Object.assign({}, aiDefaults), { topics: [] });
                reportIssue('ai-settings', 'Saved AI settings are invalid. AI is off; review and save them again.');
            }
            for (const key of ['filteredTerms', 'manualWhitelistTerms', 'autoWhitelistEnabled', 'altTextEnforcementEnabled']) {
                try {
                    if (key.endsWith('Terms'))
                        value[key] = normalizeTerms(parsed.settings[key]);
                    else {
                        if (typeof parsed.settings[key] !== 'boolean')
                            throw new Error();
                        value[key] = parsed.settings[key];
                    }
                }
                catch (e) {
                    reportIssue(key, `The saved ${SETTING_LABELS[key]} field is invalid. Other settings were recovered; its last valid value was kept. Export a backup before correcting it.`);
                }
            }
            try { validateSharedFilters(value.filteredTerms, value.manualWhitelistTerms); }
            catch (error) { value.filteredTerms = settings.filteredTerms; value.manualWhitelistTerms = settings.manualWhitelistTerms; reportIssue('settings', error.message + ' Saved data was not overwritten; the last valid filters were kept.'); }
            try { splitLegacyBluesky(value, parsed.settings.blueskyFilters); }
            catch (error) {
                value.blueskyFilters = settings.blueskyFilters || validateBlueskyFilters({});
                reportIssue('account-filters', 'Saved account rules are invalid. Review and save a backup to repair them.');
            }
            return { value, raw, quickEdits: readQuickEdits(parsed.quickEdits) };
        }
        catch (e) {
            reportIssue('settings', 'Saved settings could not be read. Export a backup before saving.');
            if (settingsLoaded)
                return { value: settings, raw };
        }
    }
    const value = Object.assign({}, settings);
    for (const key of ['filteredTerms', 'manualWhitelistTerms']) {
        try {
            const stored = readStored(key, '[]');
            value[key] = normalizeTerms(typeof stored === 'string' ? JSON.parse(stored) : stored);
        }
        catch (e) {
            reportIssue(key, `The saved ${key === 'filteredTerms' ? 'blocklist' : 'allowlist'} is invalid. Its original data has not been overwritten. Restore a backup or correct this list before saving.`);
        }
    }
    for (const key of ['autoWhitelistEnabled', 'altTextEnforcementEnabled']) {
        const stored = readStored(key, false);
        if (typeof stored === 'boolean')
            value[key] = stored;
        else
            reportIssue(key, `The saved ${SETTING_LABELS[key]} option is invalid. Its previous value was kept.`);
    }
    try {
        const stored = readStored('whitelistedUsers', '[]');
        const legacy = normalizeTerms(typeof stored === 'string' ? JSON.parse(stored) : stored).map(user => user.startsWith('@') ? user : '@' + user);
        value.manualWhitelistTerms = normalizeTerms(value.manualWhitelistTerms.concat(legacy));
    }
    catch (e) {
        reportIssue('whitelistedUsers', 'Some legacy allowed accounts could not be read. Their original data has not been overwritten.');
    }
    try { validateSharedFilters(value.filteredTerms, value.manualWhitelistTerms); }
            catch (error) { value.filteredTerms = settings.filteredTerms; value.manualWhitelistTerms = settings.manualWhitelistTerms; reportIssue('settings', error.message + ' Saved data was not overwritten; the last valid filters were kept.'); }
    return { value: splitLegacyBluesky(value), raw, quickEdits: [] };
}
const quickLists = ['filteredTerms', 'manualWhitelistTerms'].concat(blueskyFilterKeys);
const filterStorageIssues = ['settings', SETTINGS_KEY, 'filteredTerms', 'manualWhitelistTerms', 'autoWhitelistEnabled',
    'altTextEnforcementEnabled', 'whitelistedUsers', 'ai-settings', 'backup-platforms', 'account-filters', 'local-rules'];

function getFilterList(value, list) {
    return blueskyFilterKeys.includes(list) ? value.blueskyFilters[list] : value[list];
}
function readQuickEdits(edits) {
    return Array.isArray(edits) ? edits.filter(edit =>
        edit && typeof edit.id === 'string' && quickLists.includes(edit.list) && edit.until > Date.now() &&
        Array.isArray(edit.changes) && edit.changes.length > 0 && edit.changes.length <= 8 &&
        edit.changes.every(change => Array.isArray(change) && typeof change[0] === 'string' &&
            typeof change[1] === 'boolean' && Number.isInteger(change[2]) && change[2] >= 0 &&
            (change[3] === undefined || typeof change[3] === 'string'))).slice(-64) : [];
}
function withFilterSettingsLock(work) {
    if (!navigator.locks || typeof navigator.locks.request !== 'function')
        return Promise.reject(new Error('Saving filters requires a browser with Web Locks support.'));
    return navigator.locks.request('bcm-filter-settings-v1', work);
}
function currentFilterSnapshot() {
    return typeof GM !== 'undefined' && GM && typeof GM.getValue === 'function' ?
        GM.getValue(SETTINGS_KEY, null) : GM_getValue(SETTINGS_KEY, null);
}
function writeFilterSettings(value, edits) {
    return __awaiter(this, void 0, void 0, function* () {
        const snapshot = { version: 1, settings: value };
        if (edits.length) snapshot.quickEdits = edits;
        const raw = JSON.stringify(snapshot);
        if (typeof GM !== 'undefined' && GM && typeof GM.setValue === 'function') yield GM.setValue(SETTINGS_KEY, raw);
        else yield GM_setValue(SETTINGS_KEY, raw);
        if ((yield currentFilterSnapshot()) !== raw)
            throw new Error('Storage verification failed. Export your draft and retry; saved data may be incomplete.');
    });
}
function persistFilterChange(list, targets, present, undoID) {
    return withFilterSettingsLock(() => __awaiter(this, void 0, void 0, function* () {
        const current = readSettings(yield currentFilterSnapshot());
        if (!current.quickEdits || filterStorageIssues.some(key => issues.has(key)))
            throw new Error('Review and repair saved filters in Settings before using quick actions.');
        const terms = getFilterList(current.value, list), lookup = new Set(terms);
        let changes;
        if (undoID) {
            const edit = current.quickEdits.find(record => record.id === undoID && record.list === list);
            if (!edit || edit.changes.some(([term, added]) => lookup.has(term) !== added)) return null;
            changes = edit.changes.map(([term, added, index, following]) => [term, !added, index, following]);
        } else if (present) {
            if (!targets.length || targets.some(term => lookup.has(term))) return null;
            changes = [[targets[0], true, terms.length]];
        } else {
            const removed = new Set(targets);
            changes = [];
            terms.forEach((term, index) => {
                if (removed.has(term)) changes.push([term, false, index, terms[index + 1] || '']);
            });
            if (!changes.length) return null;
        }
        const changed = new Set(changes.map(change => change[0]));
        const next = terms.filter(term => !changed.has(term));
        for (const [term, add, index, following] of changes.slice().reverse()) {
            if (!add) continue;
            const neighbor = following ? next.indexOf(following) : -1;
            next.splice(neighbor < 0 ? index : neighbor, 0, term);
        }
        const value = Object.assign({}, current.value);
        if (blueskyFilterKeys.includes(list)) value.blueskyFilters = Object.assign({}, value.blueskyFilters, { [list]: next });
        else value[list] = next;
        const edits = current.quickEdits.filter(edit => edit.list !== list || !edit.changes.some(change => changed.has(change[0])));
        const id = undoID || Array.from(crypto.getRandomValues(new Uint32Array(4)), part => part.toString(16).padStart(8, '0')).join('');
        if (!undoID) edits.push({ id, list, changes, until: Date.now() + 600000 });
        yield writeFilterSettings(validateSettings(value), readQuickEdits(edits));
        return undoID ? true : id;
    }));
}
function saveFilterDraft(baseRaw, value) {
    return withFilterSettingsLock(() => __awaiter(this, void 0, void 0, function* () {
        const raw = yield currentFilterSnapshot();
        if (JSON.stringify(raw) !== JSON.stringify(baseRaw))
            throw new Error('Settings changed in another tab. Export these edits, then close and reopen settings before saving.');
        const current = readSettings(raw);
        const edits = (current.quickEdits || []).filter(edit => edit.changes.every(([term, present]) => getFilterList(value, edit.list).includes(term) === present));
        yield writeFilterSettings(validateSettings(value), edits);
    }));
}
function reloadSavedFilters() {
    return __awaiter(this, void 0, void 0, function* () {
        const epoch = ++settingsReloadEpoch;
        try {
            const raw = yield currentFilterSnapshot();
            if (epoch !== settingsReloadEpoch) return;
            clearIssue(SETTINGS_KEY);
            if (raw === settingsRaw && settingsLoaded) return;
            const loaded = readSettings(raw);
            installSettings(loaded.value);
            settingsRaw = loaded.raw;
            settingsLoaded = true;
            if (configDialog) configDialog.dispatchEvent(new Event('bcm-settings-changed'));
            yield refreshEnvironment(true);
        } catch (error) {
            if (epoch === settingsReloadEpoch)
                reportIssue(SETTINGS_KEY, 'Could not reload the saved filters. Check userscript storage and refresh the page.');
        }
    });
}
function initializeSettings() { const loaded = readSettings(); settingsRaw = loaded.raw; installSettings(loaded.value); settingsLoaded = true; }
