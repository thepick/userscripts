import { filterEditors, settingsMarkup } from './settings-markup.mjs';
import { runAsync } from './runtime.mjs';
import { currentTheme, dialogElement, setDialog, uiNode } from './ui.mjs';
import { activeConfiguration, refreshConfiguration } from './configuration.mjs';
import { allowlistText, backupFilterDraft, backupLocalDraft, configList, exportBackup, mergePlatformSettings, normalizeList, parseBackup, preservePlatformSettings, readAllowlist, readNames, splitLegacyFilters, validateConfig } from './backups.mjs';
import { createPagedEditor, setupTabs } from './editor.mjs';
import { closeQuickMenu } from './quick-actions.mjs';
import { validateLocalRules } from '../content-manager-shared/rules.mjs';
import { createHistoryView } from './history.mjs';
import { createRulePreview } from './preview.mjs';
import { checkRegexRules, createRegexRule, regexFieldLabels, validateRegexRules } from '../content-manager-shared/patterns.mjs';
import { issues } from './status.mjs';
import { clearMemory, rememberedCount } from './cache.mjs';
import { BACKUP_FILE_BYTES, extraLists } from '../content-manager-shared/lists.mjs';
import { saveConfigurationDraft } from './storage.mjs';
import { updateCounterSoon } from './menu.mjs';

let refreshHistory = null, refreshStatus = null;

function refreshPanel() {
    if (refreshHistory) refreshHistory();
    refreshPanelStatus();
}

function refreshPanelStatus() {
    if (refreshStatus) refreshStatus();
}

const showConfig = runAsync(function* () {
    if (dialogElement) {
        if (dialogElement.open) dialogElement.focus();
        else dialogElement.addEventListener('close', showConfig, { once: true });
        return;
    }
    yield refreshConfiguration();
    createConfig();
});

function createConfig() {
    if (dialogElement) return;
    const previousFocus = document.activeElement, dialog = document.createElement('dialog');
    setDialog(dialog);
    dialog.dataset.redditFilterUi = 'true'; dialog.dataset.rafTheme = currentTheme(); dialog.className = 'raf-dialog';
    dialog.setAttribute('aria-labelledby', 'raf-heading');
    dialog.innerHTML = settingsMarkup();
    const find = id => dialog.querySelector('#' + id), models = {}, regexContainer = find('raf-regex-rules');
    let regexRules = [];
    let base = activeConfiguration || splitLegacyFilters({ blocklist: [], whitelist: [], backupPlatforms: {} });
    for (const [key] of filterEditors) {
        const id = 'raf-' + key;
        models[key] = createPagedEditor(find(id), find(id + '-previous-page'), find(id + '-next-page'), find(id + '-page'), find(id + '-pages'));
    }
    function loadFilterEditors(config) {
        for (const [key] of filterEditors) {
            const values = key === 'whitelist' ? allowlistText(config) : configList(config, key);
            models[key].setText(values.join('\n'));
        }
        loadRegexRules(config);
    }
    loadFilterEditors(base);
    let saving = false, dirty = false, previewTimer = null;
    let draftPlatforms = preservePlatformSettings(base.backupPlatforms);
    let draftLegacy = base.redditFilters.legacySubreddits;
    const body = dialog.querySelector('.raf-body');
    const tabs = find('raf-settings-tabs');
    function fitNavigation() {
        const compact = dialog.clientWidth < 850;
        dialog.classList.toggle('raf-compact', compact);
        tabs.setAttribute('aria-orientation', compact ? 'horizontal' : 'vertical');
    }
    const sizing = new ResizeObserver(fitNavigation);
    const busy = () => saving;
    const selectTab = setupTabs(tabs, find, busy, () => { body.scrollTop = 0; closeQuickMenu(false); });
    const selectEditor = setupTabs(find('raf-filter-tabs'), find, busy);
    function updateRegexCount() {
        const enabled = regexRules.filter(rule => rule.enabled).length;
        find('raf-regex-count').textContent = regexRules.length ? regexRules.length.toLocaleString() + ' rule' +
            (regexRules.length === 1 ? '' : 's') + ' · ' + enabled.toLocaleString() + ' enabled' : '';
    }
    function regexChanged() {
        dirty = true;
        status('Unsaved changes.');
        updateRegexCount();
        clearTimeout(previewTimer);
        renderPreview.cancel();
        previewTimer = setTimeout(renderPreview, 120);
    }
    function loadRegexRules(config) {
        regexRules = (config.local.regexRules || []).map(rule => Object.assign({}, rule));
        renderRegexRules();
    }
    function renderRegexRules(focusId) {
        regexContainer.replaceChildren();
        updateRegexCount();
        if (!regexRules.length) {
            regexContainer.append(uiNode('p', 'raf-help raf-regex-empty', 'No regular expressions yet. Choose Add pattern to create one.'));
            return;
        }
        regexRules.forEach((rule, index) => {
            const row = uiNode('div', 'raf-regex-rule');
            row.dataset.rafRegexRule = rule.id;
            const head = uiNode('div', 'raf-regex-rule-head');
            head.append(uiNode('strong', 'raf-regex-number', '#' + (index + 1)));
            const enabledLabel = uiNode('label', 'raf-regex-option');
            const enabled = uiNode('input');
            enabled.type = 'checkbox';
            enabled.checked = rule.enabled;
            enabled.setAttribute('aria-label', 'Enable pattern ' + (index + 1));
            enabled.addEventListener('change', () => { rule.enabled = enabled.checked; regexChanged(); });
            enabledLabel.append(enabled, uiNode('span', '', 'Enabled'));
            const remove = uiNode('button', 'raf-regex-remove', 'Remove');
            remove.type = 'button';
            remove.setAttribute('aria-label', 'Remove pattern ' + (index + 1));
            remove.addEventListener('click', () => {
                regexRules.splice(index, 1);
                regexChanged();
                const nextId = regexRules.length ? regexRules[Math.min(index, regexRules.length - 1)].id : '';
                renderRegexRules(nextId);
                if (!nextId) find('raf-regex-add').focus();
            });
            head.append(enabledLabel, remove);
            const controls = uiNode('div', 'raf-regex-controls');
            const actionWrap = uiNode('label', 'raf-regex-control');
            actionWrap.append(uiNode('span', '', 'Action'));
            const action = uiNode('select');
            action.setAttribute('aria-label', 'Pattern ' + (index + 1) + ' action');
            for (const choice of [['block', 'Block'], ['allow', 'Allow']]) {
                const option = uiNode('option', '', choice[1]);
                option.value = choice[0];
                action.append(option);
            }
            action.value = rule.action;
            action.addEventListener('change', () => { rule.action = action.value; regexChanged(); });
            actionWrap.append(action);
            const fieldWrap = uiNode('label', 'raf-regex-control');
            fieldWrap.append(uiNode('span', '', 'Field'));
            const field = uiNode('select');
            field.setAttribute('aria-label', 'Pattern ' + (index + 1) + ' field');
            for (const key of Object.keys(regexFieldLabels)) {
                const option = uiNode('option', '', regexFieldLabels[key]);
                option.value = key;
                field.append(option);
            }
            field.value = rule.field;
            field.addEventListener('change', () => { rule.field = field.value; regexChanged(); });
            fieldWrap.append(field);
            controls.append(actionWrap, fieldWrap);
            const patternWrap = uiNode('label', 'raf-regex-pattern');
            patternWrap.append(uiNode('span', '', 'Pattern'));
            const pattern = uiNode('textarea');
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
        if (focusId) {
            const row = regexContainer.querySelector('[data-raf-regex-rule="' + focusId + '"]');
            const pattern = row && row.querySelector('textarea');
            if (pattern) { pattern.focus({ preventScroll: true }); pattern.scrollIntoView({ block: 'nearest' }); }
        }
    }
    find('raf-regex-add').addEventListener('click', () => {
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
    function readLocalDraft(keys = extraLists.concat(['regexRules'])) {
        const draftLists = {};
        for (const key of keys) draftLists[key] = key === 'regexRules' ? regexRules : models[key].getText().split('\n');
        return validateLocalRules(draftLists);
    }
    const draft = () => {
        const allowed = readAllowlist(models.whitelist.getText());
        return validateConfig({
            blocklist: models.blocklist.getText().split('\n'), whitelist: allowed.whitelist, local: readLocalDraft(), backupPlatforms: draftPlatforms,
            redditFilters: {
                subreddits: readNames(models.subreddits.getText(), false),
                users: readNames(models.users.getText(), true),
                allowSubreddits: allowed.allowSubreddits, allowUsers: allowed.allowUsers, legacySubreddits: draftLegacy
            }
        });
    };
    function status(message, error = false) {
        const line = find('raf-save-status');
        line.textContent = message;
        line.dataset.error = String(error);
        line.classList.toggle('raf-dirty', dirty && !error);
    }
    refreshHistory = createHistoryView(dialog, find, busy);
    const renderPreview = createRulePreview(find, models, readLocalDraft, () => regexRules, () => draftLegacy, revealSample);

    refreshStatus = () => {
        if (dialogElement !== dialog) return;
        const message = [...issues.values()].join('\n'), errors = find('raf-errors');
        errors.hidden = !message;
        if (errors.textContent !== message) errors.textContent = message;
        const text = rememberedCount().toLocaleString() + ' remembered keyword, subreddit, author, and regex blocks.';
        if (find('raf-memory-status').textContent !== text) find('raf-memory-status').textContent = text;
    };

    function setupEditor(prefix, editor, model) {
        const search = find(prefix + '-search'), next = find(prefix + '-next');
        const update = () => {
            model.refresh();
            try {
                const entries = normalizeList(model.getText().split('\n')), query = search.value.toLowerCase(), count = query ? entries.filter(entry => entry.includes(query)).length : 0;
                find(prefix + '-count').textContent = 'Unique entries: ' + entries.length.toLocaleString() + (query ? ' · Matching entries: ' + count.toLocaleString() : '');
                next.disabled = saving || !query || !count;
            } catch (error) { status(error.message, true); }
        };
        editor.addEventListener('input', () => { update(); clearTimeout(previewTimer); renderPreview.cancel(); previewTimer = setTimeout(renderPreview, 100); });
        search.addEventListener('input', update);
        next.addEventListener('click', () => model.findNext(search.value));
        update(); return update;
    }
    const updateEditors = filterEditors.map(([key, prefix]) => setupEditor('raf-' + prefix, find('raf-' + key), models[key]));
    function beginOperation(message) {
        if (saving || dialogElement !== dialog) return null;
        saving = true;
        const states = new Map([...dialog.querySelectorAll('input, textarea, button, select')].map(control => [control, control.disabled]));
        for (const control of states.keys()) control.disabled = true;
        status(message);
        return states;
    }
    function endOperation(states) {
        saving = false;
        if (dialogElement !== dialog) return;
        for (const [control, disabled] of states) control.disabled = disabled;
        for (const update of updateEditors) update();
        refreshHistory();
    }
    function revealSample() {
        const active = document.activeElement;
        const result = find('raf-preview-result');
        if (result.hidden || (active !== find('raf-preview') && active !== find('raf-preview-field'))) return;
        // Reveal the result above the footer without moving focus or scrolling Reddit.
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
    find('raf-preview-field').addEventListener('change', testSample);
    find('raf-preview').addEventListener('input', testSample);
    dialog.addEventListener('input', event => {
        if (event.target.hasAttribute('data-raf-draft')) { dirty = true; status('Unsaved changes.'); }
    });
    function canClose() {
        return !saving && (!dirty || window.confirm('Discard your unsaved settings changes?'));
    }
    find('raf-cancel').addEventListener('click', () => { if (canClose()) dialog.close(); });
    dialog.addEventListener('cancel', event => { if (!canClose()) event.preventDefault(); });
    dialog.addEventListener('keydown', event => {
        if (event.key !== 'Tab') return;
        const controls = Array.from(dialog.querySelectorAll('input, textarea, select, button, a[href], summary, [tabindex="0"]')).filter(control =>
            !control.disabled && control.tabIndex >= 0 && control.getClientRects().length &&
            (control.type !== 'radio' || control.checked));
        const first = controls[0], last = controls[controls.length - 1], active = document.activeElement;
        if ((event.shiftKey && (active === first || !controls.includes(active))) || (!event.shiftKey && active === last)) {
            event.preventDefault();
            const target = event.shiftKey ? last : first;
            if (target) target.focus();
        }
    });
    dialog.addEventListener('close', () => {
        sizing.disconnect();
        clearTimeout(previewTimer); renderPreview.cancel(); closeQuickMenu(false); dialog.remove();
        if (dialogElement === dialog) { setDialog(null); refreshHistory = refreshStatus = null; }
        if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    });
    dialog.addEventListener('raf-remote-settings', () => {
        if (saving) return;
        if (dirty) {
            status('Saved filters changed. Saving applies only changes made in this draft.');
            return;
        }
        base = activeConfiguration;
        loadFilterEditors(base);
        draftLegacy = base.redditFilters.legacySubreddits;
        draftPlatforms = preservePlatformSettings(base.backupPlatforms);
        for (const update of updateEditors) update();
        renderPreview();
        status('Showing current saved filters.');
    });

    find('raf-clear-memory').addEventListener('click', runAsync(function* () {
        if (!window.confirm('Clear remembered keyword, subreddit, author, and regex blocks? Your lists and session history will be kept.')) return;
        const states = beginOperation('Clearing remembered blocks...'); if (!states) return;
        try { yield clearMemory(); refreshStatus(); status('Remembered decisions cleared. Your lists and session history were kept.'); }
        catch (e) { status('Could not clear remembered decisions. Check userscript storage and try again.', true); }
        finally { endOperation(states); }
    }));
    find('raf-export').addEventListener('click', () => {
        try {
            const value = exportBackup(draft());
            const url = URL.createObjectURL(new Blob([JSON.stringify(value)], { type: 'application/json' })), link = uiNode('a');
            link.href = url; link.download = 'content-filter-backup.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
            status('Settings exported with your current draft.');
        } catch (error) { status('Could not export. ' + error.message, true); }
    });
    find('raf-import').addEventListener('click', () => find('raf-import-file').click());
    find('raf-import-file').addEventListener('change', runAsync(function* (event) {
        const file = event.target.files[0]; if (!file) return;
        const states = beginOperation('Reading settings backup...'); if (!states) return;
        let loaded = false;
        try {
            if (file.size > BACKUP_FILE_BYTES) throw new Error('Settings files must be at most 10 MiB.');
            const backup = parseBackup(yield file.text());
            if (dialogElement !== dialog) return;
            const imported = backupFilterDraft(backup, base.redditFilters);
            const platforms = mergePlatformSettings(draftPlatforms, backup.platforms);
            if (platforms.reddit) delete platforms.reddit.filters;
            if (dirty && !window.confirm('Replace your unsaved draft with this backup?')) return;
            imported.local = backupLocalDraft(backup, readLocalDraft);
            loadFilterEditors(imported);
            draftLegacy = imported.redditFilters.legacySubreddits;
            draftPlatforms = platforms;
            loaded = dirty = true;
            renderPreview();
            const regexCount = imported.local.regexRules.length;
            status(backup.shared.blocklist.length.toLocaleString() + ' blocked and ' + backup.shared.allowlist.length.toLocaleString() + ' allowed entries loaded. ' +
                (regexCount ? regexCount.toLocaleString() + ' regex rule' + (regexCount === 1 ? '' : 's') +
                    (backup.regexRulesSupplied ? ' loaded. ' : ' kept. ') : '') +
                (backup.source && backup.source !== 'reddit' ? 'Shared lists apply here. Other platform settings stay in your backup. ' : '') + 'Review, then choose Save changes.');
        } catch (error) { status('Import failed. ' + error.message + ' Your lists were kept.', true); }
        finally { event.target.value = ''; endOperation(states); }
        if (loaded && dialogElement === dialog) selectTab(find('raf-tab-filters'), true);
    }));
    find('raf-save').addEventListener('click', runAsync(function* () {
        if (saving) return;
        let controlStates, focusRule = '';
        try {
            const value = draft();
            controlStates = beginOperation('Checking regular expressions and saved settings...'); if (!controlStates) return;
            yield checkRegexRules(value.local.regexRules);
            yield saveConfigurationDraft(base, value);
            dirty = false;
            updateCounterSoon();
            saving=false;dialog.close();
        } catch (error) {
            if (!controlStates) {
                focusRule = firstInvalidRegexId();
                if (!focusRule) {
                    for (const key of extraLists) {
                        try { validateLocalRules({[key]: models[key].getText().split('\n')}); }
                        catch (invalid) {
                            selectTab(find('raf-tab-filters'));
                            selectEditor(find('raf-filter-tab-' + key));
                            find('raf-' + key).focus();
                            break;
                        }
                    }
                }
            } else if (error.ruleId) {
                focusRule = error.ruleId;
            }
            const message = error.message.length > 160 ? error.message.slice(0, 159) + '…' : error.message;
            status('Could not save. ' + message + ' Your edits are still here.', true);
        }
        finally {
            if (controlStates) endOperation(controlStates);
            if (focusRule && dialogElement === dialog) {
                selectTab(find('raf-tab-filters'));
                selectEditor(find('raf-filter-tab-regex'));
                const row = regexContainer.querySelector('[data-raf-regex-rule="' + focusRule + '"]');
                const pattern = row && row.querySelector('textarea');
                if (pattern) { pattern.focus({ preventScroll: true }); pattern.scrollIntoView({ block: 'nearest' }); }
            }
        }
    }));
    document.body.append(dialog); dialog.showModal();
    fitNavigation(); sizing.observe(dialog);
    const heading = find('raf-heading');
    (heading.getClientRects().length ? heading : find('raf-tab-filters')).focus();
    refreshHistory(); refreshStatus();
}

export { createConfig, refreshPanel, refreshPanelStatus, showConfig };
