import { validateLocalRules } from '../content-manager-shared/rules.mjs';
import { checkRegexRules, createRegexRule, regexFieldLabels, validateRegexRules } from '../content-manager-shared/patterns.mjs';

function showConfigUI() {
    return __awaiter(this, void 0, void 0, function* () { if (configDialog) {
        if (configDialog.open)
            configDialog.focus();
        else
            configDialog.addEventListener('close', showConfigUI, { once: true });
        return;
    } yield refreshEnvironment(); createConfigUI(); });
}
function allowlistText(value) {
    return value.manualWhitelistTerms.map(term => /^(?:[@\\]|did:)/.test(term) ? '\\' + term : term)
        .concat(value.blueskyFilters.allowedAccounts.map(term => term.startsWith('@did:') ? term.slice(1) : term));
}
function readAllowlist(text) {
    const result = { manualWhitelistTerms: [], allowedAccounts: [] };
    for (const line of text.split('\n')) {
        const term = line.trim().toLowerCase();
        if (term.startsWith('\\')) result.manualWhitelistTerms.push(term.slice(1));
        else if (term.startsWith('@') || term.startsWith('did:')) result.allowedAccounts.push(term);
        else result.manualWhitelistTerms.push(term);
    }
    return result;
}
function createConfigUI() {
    if (configDialog)
        return;
    const opener = document.activeElement, dialog = document.createElement('dialog');
    configDialog = dialog;
    dialog.className = 'bcm-dialog';
    dialog.dataset.bcmUi = '';
    dialog.dataset.bcmTheme = theme();
    dialog.setAttribute('aria-labelledby', 'bcm-title');
    dialog.innerHTML = blueskySettingsMarkup();
    const find = id => dialog.querySelector('#' + id);
    let dirty = false, saving = false, previewTimer = null, baseRaw = settingsRaw;
    let draftPlatforms = preservePlatformSettings(settings.backupPlatforms);
    const errorDetails = find('bcm-errors');
    const body = dialog.querySelector('.bcm-body');
    const tabs = find('bcm-settings-tabs');
    function fitNavigation() {
        const compact = dialog.clientWidth < 850;
        dialog.classList.toggle('bcm-compact', compact);
        tabs.setAttribute('aria-orientation', compact ? 'horizontal' : 'vertical');
    }
    const sizing = new ResizeObserver(fitNavigation);
    const selectTab = setupTabs(tabs, () => { body.scrollTop = 0; closeQuickMenu(false); });
    const selectEditor = setupTabs(find('bcm-filter-tabs'));
    setupTabs(find('bcm-history-tabs'));
    const draftAI = mountAISettings(dialog, beginOperation, endOperation, status);
    find('bcm-panel-ai').querySelector('h3').classList.add('bcm-title');
    function setupTabs(tabList, onChange) {
        const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
        function select(tab, focus) {
            for (const item of tabs) {
                const selected = item === tab;
                item.setAttribute('aria-selected', String(selected));
                item.tabIndex = selected ? 0 : -1;
                find(item.getAttribute('aria-controls')).hidden = !selected;
            }
            if (onChange)
                onChange();
            if (focus)
                tab.focus();
        }
        for (const tab of tabs)
            tab.addEventListener('click', () => select(tab));
        tabList.addEventListener('keydown', event => {
            const index = tabs.indexOf(event.target);
            if (index < 0 || saving)
                return;
            const last = tabs.length - 1;
            const next = { ArrowLeft: index === 0 ? last : index - 1,
                ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last };
            if (tabList.getAttribute('aria-orientation') === 'vertical') {
                next.ArrowDown = next.ArrowRight;
                next.ArrowUp = next.ArrowLeft;
            }
            if (!Object.prototype.hasOwnProperty.call(next, event.key))
                return;
            event.preventDefault();
            select(tabs[next[event.key]], true);
        });
        return select;
    }
    function invalidField() {
        const topics = find('bcm-ai-topics');
        const lines = topics.value.split('\n');
        topics.setCustomValidity(lines.length > 20 ? 'Use at most 20 lines for AI topics.' :
            lines.some(line => line.length > MAX_AI_TOPIC_LENGTH) ? `Limit each topic to ${MAX_AI_TOPIC_LENGTH.toLocaleString('en-US')} characters.` :
                '');
        return [topics, find('bcm-ai-budget'), find('bcm-ai-limit')].find(field => !field.validity.valid);
    }
    function revealAIField(field) {
        selectTab(find('bcm-tab-ai'));
        const details = field.closest('details');
        if (details)
            details.open = true;
        field.focus();
    }
    const models = {}, regexContainer = find('bcm-regex-rules');
    let regexRules = [], cachedDraft = null;
    for (const [key] of blueskyFilterEditors) {
        const id = 'bcm-' + key;
        models[key] = createPagedEditor(find(id), find(id + '-previous-page'), find(id + '-next-page'), find(id + '-page'), find(id + '-pages'));
    }
    function loadFilterEditors(value) {
        cachedDraft = null;
        models.blocklist.setText(value.filteredTerms.join('\n'));
        models.accounts.setText(value.blueskyFilters.blockedAccounts.join('\n'));
        models.allowlist.setText(allowlistText(value).join('\n'));
        models.exceptions.setText((value.local && value.local.exceptions || []).join('\n'));
        models.fields.setText((value.local && value.local.fields || []).join('\n'));
        loadRegexRules(value);
    }
    function updateRegexCount() {
        const enabled = regexRules.filter(rule => rule.enabled).length;
        find('bcm-regex-count').textContent = regexRules.length ? regexRules.length.toLocaleString() + ' rule' +
            (regexRules.length === 1 ? '' : 's') + ' · ' + enabled.toLocaleString() + ' enabled' : '';
    }
    function regexChanged() {
        dirty = true;
        status('Unsaved changes.');
        updateRegexCount();
        schedulePreview();
    }
    function loadRegexRules(config) {
        regexRules = ((config.local || {}).regexRules || []).map(rule => Object.assign({}, rule));
        renderRegexRules();
    }
    function renderRegexRules(focusId) {
        regexContainer.replaceChildren();
        updateRegexCount();
        if (!regexRules.length) {
            regexContainer.append(element('p', 'bcm-help bcm-regex-empty', 'No regular expressions yet. Choose Add pattern to create one.'));
            return;
        }
        regexRules.forEach((rule, index) => {
            const row = element('div', 'bcm-regex-rule');
            row.dataset.bcmRegexRule = rule.id;
            const head = element('div', 'bcm-regex-rule-head');
            head.append(element('strong', 'bcm-regex-number', '#' + (index + 1)));
            const enabledLabel = element('label', 'bcm-regex-option');
            const enabled = element('input');
            enabled.type = 'checkbox';
            enabled.checked = rule.enabled;
            enabled.setAttribute('aria-label', 'Enable pattern ' + (index + 1));
            enabled.addEventListener('change', () => { rule.enabled = enabled.checked; regexChanged(); });
            enabledLabel.append(enabled, element('span', '', 'Enabled'));
            const remove = element('button', 'bcm-regex-remove', 'Remove');
            remove.type = 'button';
            remove.setAttribute('aria-label', 'Remove pattern ' + (index + 1));
            remove.addEventListener('click', () => {
                regexRules.splice(index, 1);
                regexChanged();
                const nextId = regexRules.length ? regexRules[Math.min(index, regexRules.length - 1)].id : '';
                renderRegexRules(nextId);
                if (!nextId) find('bcm-regex-add').focus();
            });
            head.append(enabledLabel, remove);
            const controls = element('div', 'bcm-regex-controls');
            const actionWrap = element('label', 'bcm-regex-control');
            actionWrap.append(element('span', '', 'Action'));
            const action = element('select');
            action.setAttribute('aria-label', 'Pattern ' + (index + 1) + ' action');
            for (const choice of [['block', 'Block'], ['allow', 'Allow']]) {
                const option = element('option', '', choice[1]);
                option.value = choice[0];
                action.append(option);
            }
            action.value = rule.action;
            action.addEventListener('change', () => { rule.action = action.value; regexChanged(); });
            actionWrap.append(action);
            const fieldWrap = element('label', 'bcm-regex-control');
            fieldWrap.append(element('span', '', 'Field'));
            const field = element('select');
            field.setAttribute('aria-label', 'Pattern ' + (index + 1) + ' field');
            for (const key of Object.keys(regexFieldLabels)) {
                const option = element('option', '', regexFieldLabels[key]);
                option.value = key;
                field.append(option);
            }
            field.value = rule.field;
            field.addEventListener('change', () => { rule.field = field.value; regexChanged(); });
            fieldWrap.append(field);
            controls.append(actionWrap, fieldWrap);
            const patternWrap = element('label', 'bcm-regex-pattern');
            patternWrap.append(element('span', '', 'Pattern'));
            const pattern = element('textarea');
            pattern.rows = 1;
            pattern.spellcheck = false;
            pattern.value = rule.pattern;
            pattern.placeholder = 'e.g. \\bcit(?:y|ies)\\b';
            pattern.setAttribute('aria-label', 'Pattern ' + (index + 1));
            pattern.addEventListener('focus', () => pattern.classList.add('expanded'));
            pattern.addEventListener('blur', () => { if (!pattern.value) pattern.classList.remove('expanded'); });
            pattern.addEventListener('beforeinput', event => {
                if (event.inputType === 'insertLineBreak' && !event.isComposing) event.preventDefault();
            });
            pattern.addEventListener('input', () => {
                const value = pattern.value.replace(/[\r\n]/g, '');
                if (value !== pattern.value) pattern.value = value;
                rule.pattern = value;
                regexChanged();
            });
            patternWrap.append(pattern);
            row.append(head, controls, patternWrap);
            regexContainer.append(row);
        });
        if (focusId) focusPattern(focusId);
    }
    function focusPattern(focusId) {
        const row = regexContainer.querySelector('[data-bcm-regex-rule="' + focusId + '"]');
        const pattern = row && row.querySelector('textarea');
        if (pattern) { pattern.focus({ preventScroll: true }); pattern.scrollIntoView({ block: 'nearest' }); }
    }
    find('bcm-regex-add').addEventListener('click', () => {
        if (regexRules.length >= 500) { status('Use at most 500 regex rules.', true); return; }
        const rule = createRegexRule();
        regexRules.push(rule);
        regexChanged();
        renderRegexRules(rule.id);
    });
    function firstInvalidRegexId() {
        for (const rule of regexRules) {
            try { validateRegexRules([rule]); }
            catch (error) { return rule.id; }
        }
        return '';
    }
    function readLocalDraft(keys = ['exceptions', 'fields', 'regexRules']) {
        const draftLists = {};
        for (const key of keys) draftLists[key] = key === 'regexRules' ? regexRules : models[key].getText().split('\n');
        const validated = validateLocalRules(draftLists);
        for (const key of keys) draftLists[key] = validated[key];
        return draftLists;
    }
    loadFilterEditors(settings);
    find('bcm-alt').checked = altTextEnforcementEnabled;
    find('bcm-follows').checked = autoWhitelistEnabled;
    const draft = (preview = false) => {
        const allow = readAllowlist(models.allowlist.getText());
        const local = preview ? readLocalDraft(['exceptions', 'fields']) : readLocalDraft();
        if (preview) local.regexRules = regexRules.filter(rule => rule.enabled);
        return validateSettings({
            filteredTerms: models.blocklist.getText().split('\n'), manualWhitelistTerms: allow.manualWhitelistTerms,
            blueskyFilters: { blockedAccounts: models.accounts.getText().split('\n'), allowedAccounts: allow.allowedAccounts },
            altTextEnforcementEnabled: find('bcm-alt').checked, autoWhitelistEnabled: find('bcm-follows').checked,
            local, ai: preview ? settings.ai : draftAI(), backupPlatforms: draftPlatforms
        });
    };
    function status(message, error = false) {
        const line = find('bcm-save-status');
        line.textContent = message;
        line.dataset.error = String(error);
        line.classList.toggle('bcm-dirty', dirty && !error);
    }
    updateDialogStatus = () => {
        if (!configDialog)
            return;
        const descriptions = { disabled: 'Followed-account overrides are off.', waiting: 'Sign in to Bluesky to load followed accounts. Filtering is paused.', loading: followReady ? 'Refreshing followed accounts; using the last loaded list.' : 'Loading followed accounts. Filtering is paused until the list is ready.', ready: `Followed accounts loaded at ${followsUpdatedAt ? new Date(followsUpdatedAt).toLocaleTimeString() : 'startup'}.`, error: issues.get('follows') || 'Could not load followed accounts. Retry the request.' };
        find('bcm-follow-status').textContent = descriptions[followState];
        find('bcm-follow-retry').disabled = saving || !autoWhitelistEnabled || !currentUserDid || followState === 'loading';
        find('bcm-follow-retry').textContent = followState === 'error' ? 'Retry followed accounts' : 'Refresh followed accounts';
        find('bcm-cache-status').textContent = `${blockedCache.size.toLocaleString()} remembered blocks.`;
        const details = [...issues.values()].join('\n');
        errorDetails.hidden = !details;
        if (errorDetails.textContent !== details)
            errorDetails.textContent = details;
    };
    updateHistory = createBlueskyHistory(find, () => saving);
    function setupEditor(prefix, textareaId, model) {
        const editor = find(textareaId), search = find(prefix + '-find'), next = find(prefix + '-next');
        function update() { model.refresh(); try {
            const entries = Array.from(new Set(model.getText().split('\n').map(line => line.trim().toLowerCase()).filter(Boolean)));
            const query = search.value.toLowerCase(), matches = query ? entries.filter(entry => entry.includes(query)).length : 0;
            find(prefix + '-count').textContent = `${entries.length.toLocaleString()} unique entries${query ? ` · ${matches.toLocaleString()} matching entries` : ''}`;
            next.disabled = saving || !query || !matches;
        }
        catch (error) {
            status(error.message, true);
        } }
        editor.addEventListener('input', () => { update(); schedulePreview(); });
        search.addEventListener('input', update);
        next.addEventListener('click', () => model.findNext(search.value));
        update();
        return update;
    }
    const updates = blueskyFilterEditors.map(([key, prefix]) => setupEditor('bcm-' + prefix, 'bcm-' + key, models[key]));
    function updateEditors() {
        for (const update of updates) update();
    }
    function beginOperation(message) {
        if (saving || configDialog !== dialog)
            return null;
        saving = true;
        const active = document.activeElement;
        const controls = Array.from(dialog.querySelectorAll('button,input,textarea,select'));
        const disabled = controls.map(control => control.disabled);
        controls.forEach(control => { control.disabled = true; });
        status(message);
        return { controls, disabled, active };
    }
    function endOperation(state) {
        saving = false;
        if (configDialog !== dialog || !dialog.open)
            return;
        state.controls.forEach((control, index) => { control.disabled = state.disabled[index]; });
        updateEditors();
        updateHistory();
        updateDialogStatus();
        updateAIStatus();
        if (state.active && state.active.getClientRects().length && !state.active.disabled)
            state.active.focus();
    }
    function canClose() {
        return !saving && ((!dirty && !find('bcm-ai-key').value.trim()) || window.confirm('Discard your unsaved settings changes?'));
    }
    find('bcm-cancel').addEventListener('click', () => { if (canClose())
        dialog.close(); });
    dialog.addEventListener('keydown', event => {
        var _a;
        if (event.key !== 'Tab')
            return;
        const controls = [...dialog.querySelectorAll('button,input,textarea,select,a[href],summary,[tabindex="0"]')].filter(control => !control.disabled && control.tabIndex >= 0 && control.getClientRects().length && (control.type !== "radio" || control.checked));
        const first = controls[0], last = controls.at(-1), active = document.activeElement;
        if ((event.shiftKey && (active === first || !controls.includes(active))) || (!event.shiftKey && active === last)) {
            event.preventDefault();
            (_a = (event.shiftKey ? last : first)) === null || _a === void 0 ? void 0 : _a.focus();
        }
    });
    dialog.addEventListener('cancel', event => { if (!canClose())
        event.preventDefault(); });
    dialog.addEventListener('close', () => {
        sizing.disconnect();
        clearTimeout(previewTimer);
        renderPreview.cancel();
        closeQuickMenu(false);
        dialog.remove();
        configDialog = null;
        updateDialogStatus = () => { };
        updateHistory = () => { };
        if (opener && opener.isConnected && opener !== document.body) opener.focus();
    });
    dialog.addEventListener('input', event => { if (event.target.hasAttribute('data-bcm-draft')) {
        dirty = true;
        status('Unsaved changes.');
    } });
    find('bcm-follows').addEventListener('change', schedulePreview);
    const renderPreview = createBlueskyPreview(find, () => {
        if (!cachedDraft) cachedDraft = draft(true);
        return cachedDraft;
    }, revealSample);
    function schedulePreview() {
        cachedDraft = null;
        clearTimeout(previewTimer);
        renderPreview.cancel();
        const result = find('bcm-preview-result');
        result.hidden = true;
        if (find('bcm-preview').value.trim()) previewTimer = setTimeout(testSample, 120);
    }
    function revealSample() {
        const active = document.activeElement;
        const result = find('bcm-preview-result');
        if (result.hidden || (active !== find('bcm-preview') && active !== find('bcm-preview-field'))) return;
        // Reveal the result above the footer without moving focus or scrolling Bluesky.
        const viewport = body.getBoundingClientRect();
        const overflow = result.getBoundingClientRect().bottom - viewport.bottom + 10;
        if (overflow > 0) {
            const room = active.getBoundingClientRect().top - viewport.top - 6;
            body.scrollTop += Math.max(0, Math.min(overflow, room));
        }
    }
    function testSample() {
        clearTimeout(previewTimer);
        renderPreview();
        revealSample();
    }
    find('bcm-preview-field').addEventListener('change', testSample);
    find('bcm-preview').addEventListener('input', testSample);
    find('bcm-follow-retry').addEventListener('click', () => void autoWhitelistFollowedAccounts());
    find('bcm-clear-cache').addEventListener('click', () => __awaiter(this, void 0, void 0, function* () { if (!window.confirm('Clear remembered filter decisions? Your lists and session history will be kept.'))
        return; const operation = beginOperation('Clearing remembered blocks...'); if (!operation)
        return; try {
        clearTimeout(cacheTimer);
        cacheTimer = null;
        yield GM_setValue(CACHE_KEY, '{"version":1,"entries":[]}');
        blockedCache.clear();
        pendingCache.clear();
        clearIssue('cache');
        clearIssue('cache-save');
        updateDialogStatus();
        status('Remembered decisions cleared. Current filters and history were kept.');
    }
    catch (e) {
        status('Could not clear remembered decisions. Check userscript storage and try again.', true);
    }
    finally {
        endOperation(operation);
    } }));
    find('bcm-export').addEventListener('click', () => { try {
        const url = URL.createObjectURL(new Blob([JSON.stringify(exportBackup(draft()))], { type: 'application/json' })), link = element('a');
        link.href = url;
        link.download = 'content-filter-backup.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        status('Settings backup exported. Unsaved editor changes are included.');
    }
    catch (error) {
        status(`Could not export settings. ${error.message}`, true);
    } });
    find('bcm-import').addEventListener('click', () => find('bcm-import-file').click());
    find('bcm-import-file').addEventListener('change', (event) => __awaiter(this, void 0, void 0, function* () {
        const file = event.target.files[0];
        if (!file)
            return;
        const operation = beginOperation('Reading settings backup...');
        if (!operation)
            return;
        let loaded = false;
        try {
            if (file.size > BACKUP_FILE_BYTES) throw new Error('Settings files must be at most 10 MiB.');
            const backup = parseBackup(yield file.text());
            if (configDialog !== dialog || !dialog.open) return;
            const options = backup.platforms.bluesky || {};
            const imported = blueskyBackupDraft(backup, settings.blueskyFilters);
            const platforms = mergePlatformSettings(draftPlatforms, backup.platforms);
            if (platforms.bluesky) delete platforms.bluesky.filters;
            if (dirty && !window.confirm('Replace your unsaved draft with this backup?')) {
                status('Import canceled. Your edits are still here.');
                return;
            }
            imported.local = backupLocalDraft(backup, readLocalDraft);
            loadFilterEditors(imported);
            if (options.altTextEnforcementEnabled !== undefined) find('bcm-alt').checked = options.altTextEnforcementEnabled;
            if (options.autoWhitelistEnabled !== undefined) find('bcm-follows').checked = options.autoWhitelistEnabled;
            if (options.ai) applyAIDraft(dialog, Object.assign({}, options.ai, { model: find('bcm-ai-model').value }));
            if (backup.shared.aiTopics !== undefined) find('bcm-ai-topics').value = backup.shared.aiTopics.join('\n');
            draftPlatforms = platforms;
            loaded = dirty = true;
            testSample();
            const count = imported.local.regexRules.length;
            status(backup.shared.blocklist.length.toLocaleString() + ' blocked and ' + backup.shared.allowlist.length.toLocaleString() + ' allowed entries loaded. ' +
                (count ? count.toLocaleString() + ' regex rule' + (count === 1 ? '' : 's') + (backup.regexRulesSupplied ? ' loaded. ' : ' kept. ') : '') +
                (backup.source && backup.source !== 'bluesky' ? 'Other platforms’ settings stay in the backup. ' : '') + 'Review, then choose Save changes.');
        }
        catch (error) {
            status(`Import failed. ${error.message} Your lists were kept.`, true);
        }
        finally {
            event.target.value = '';
            endOperation(operation);
        }
        if (loaded && configDialog === dialog)
            selectTab(find('bcm-tab-filters'), true);
    }));
    find('bcm-save').addEventListener('click', () => __awaiter(this, void 0, void 0, function* () {
        if (saving)
            return;
        const keyField = find('bcm-ai-key');
        if (keyField.value.trim()) {
            revealAIField(keyField);
            status('Save the pasted API key separately, or clear the field before saving settings.', true);
            return;
        }
        const invalid = invalidField();
        if (invalid) {
            revealAIField(invalid);
            invalid.reportValidity();
            status(invalid.validationMessage, true);
            return;
        }
        let operation, focusRule = '';
        try {
            const value = draft();
            operation = beginOperation(value.local.regexRules.length ? 'Checking regular expressions…' : 'Saving changes…');
            if (!operation) return;
            if (value.local.regexRules.length) yield checkRegexRules(value.local.regexRules);
            if (configDialog !== dialog || !dialog.open) return;
            yield saveFilterDraft(baseRaw, value);
            for (const key of filterStorageIssues) issues.delete(key);
            yield reloadSavedFilters();
            baseRaw = settingsRaw;
            dirty = false;
            status('Saved. Filters updated without reloading the page.');
            scheduleMenu();
            dialog.close();
        }
        catch (error) {
            focusRule = error.ruleId || (!operation && firstInvalidRegexId());
            if (!operation && !focusRule) {
                for (const key of ['exceptions', 'fields']) {
                    try { readLocalDraft([key]); }
                    catch (invalidList) {
                        selectTab(find('bcm-tab-filters'));
                        selectEditor(find('bcm-filter-tab-' + key));
                        find('bcm-' + key).focus();
                        break;
                    }
                }
            }
            const message = error.message.length > 160 ? error.message.slice(0, 159) + '…' : error.message;
            status('Could not save. ' + message + ' Your edits are still here.', true);
        }
        finally {
            if (operation) endOperation(operation);
            if (focusRule && configDialog === dialog) {
                selectTab(find('bcm-tab-filters'));
                selectEditor(find('bcm-filter-tab-regex'));
                focusPattern(focusRule);
            }
        }
    }));
    dialog.addEventListener('bcm-settings-changed', () => {
        if (saving) return;
        if (dirty || find('bcm-ai-key').value.trim()) {
            status('Saved settings changed. Export your edits and reopen Settings before saving.', true);
            return;
        }
        baseRaw = settingsRaw;
        loadFilterEditors(settings);
        find('bcm-alt').checked = settings.altTextEnforcementEnabled;
        find('bcm-follows').checked = settings.autoWhitelistEnabled;
        applyAIDraft(dialog, settings.ai);
        draftPlatforms = preservePlatformSettings(settings.backupPlatforms);
        updateEditors(); testSample();
        status('Showing current saved filters.');
    });
    document.body.append(dialog);
    dialog.showModal();
    fitNavigation();
    sizing.observe(dialog);
    const heading = find('bcm-title');
    (heading.getClientRects().length ? heading : find('bcm-tab-filters')).focus();
    updateHistory();
    updateDialogStatus();
    updateAIStatus();
}
