// ==UserScript==
// @name         Reddit Content Manager
// @namespace    https://greasyfork.org/en/users/567951-stuart-saddler
// @version      27.1.2.2328
// @description  Filter Reddit locally by keywords, phrases, regular expressions, authors, subreddits and specific fields. Includes exceptions, searchable history and backups.
// @author       Stuart Saddler
// @license      MIT
// @icon         data:image/png;base64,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
// @match        *://www.reddit.com/*
// @match        *://old.reddit.com/*
// @run-at       document-start
// @noframes
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.addValueChangeListener
// @grant        GM.listValues
// @grant        GM_listValues
// @grant        GM_addValueChangeListener
// @grant        GM.deleteValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @downloadURL https://update.greasyfork.org/scripts/516666/Reddit%20Advanced%20Content%20Filter.user.js
// @updateURL https://update.greasyfork.org/scripts/516666/Reddit%20Advanced%20Content%20Filter.meta.js
// ==/UserScript==

(function () {
    'use strict';

    // status.mjs
    const issues = new Map();
    let onIssueChange = () => {};

    function watchIssues(listener) {
        onIssueChange = listener;
    }

    function reportIssue(key, message) {
        if (issues.get(key) === message) return;
        issues.set(key, message);
        onIssueChange(true);
    }

    function clearIssue(key) {
        onIssueChange(issues.delete(key));
    }

    // ui.mjs
    let dialogElement = null;

    function setDialog(element) {
        dialogElement = element;
    }

    function uiNode(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function currentTheme() {
        for (const node of [document.documentElement, document.body]) {
            if (!node) continue;
            if (node.matches('.theme-dark, .nightmode, [data-theme="dark"]')) return 'dark';
            if (node.matches('.theme-light, [data-theme="light"]')) return 'light';
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    let lastTheme;
    function refreshTheme() {
        const theme = currentTheme();
        if (theme === lastTheme) return;
        lastTheme = theme;
        for (const surface of document.querySelectorAll('[data-reddit-filter-ui][data-raf-theme]')) {
            surface.dataset.rafTheme = theme;
        }
    }

    // menu.mjs
    let menuCommand = null, counterTimer = null;
    let showSettings, countBlocked, refreshOpenPanel;

    function bindMenu(open, count, refresh) {
        showSettings = open;
        countBlocked = count;
        refreshOpenPanel = refresh;
    }

    function updateMenuEntry() {
        if (!showSettings || typeof GM_registerMenuCommand !== 'function') return;
        try {
            if (menuCommand !== null) {
                if (typeof GM_unregisterMenuCommand !== 'function') return;
                GM_unregisterMenuCommand(menuCommand);
            }
            menuCommand = GM_registerMenuCommand('Configure Reddit Filter (' + countBlocked() + ' blocked)', showSettings);
        } catch (error) { console.warn('[Reddit Filter] Could not update menu:', error); }
    }

    function updateCounterSoon() {
        if (counterTimer !== null) return;
        counterTimer = setTimeout(() => {
            counterTimer = null;
            updateMenuEntry();
            if (refreshOpenPanel) refreshOpenPanel();
            let notice = document.querySelector('.raf-notice');
            if (issues.size && document.body) {
                if (!notice) {
                    notice = document.createElement('button'); notice.className = 'raf-notice'; notice.dataset.redditFilterUi = 'true';
                    notice.addEventListener('click', showSettings); document.body.append(notice);
                }
                notice.dataset.rafTheme = currentTheme();
                notice.textContent = 'Reddit Filter needs attention. Open settings for details.';
            } else if (notice) notice.remove();
        }, 100);
    }

    // settings-markup.mjs
    const filterEditors = [
        ['blocklist', 'block', 'Keywords', 'One word or phrase per line. Matches whole words and phrases, including regular plurals of single words.'],
        ['subreddits', 'subreddits', 'Subreddits', 'Block one subreddit per line. The r/ prefix is optional.'],
        ['users', 'users', 'Users', 'Block one Reddit username per line. The u/ prefix is optional.'],
        ['whitelist', 'white', 'Allowlist', 'Always show matching posts. Use r/ for subreddits and u/ for users. Add a backslash before a literal prefix.'],
        ['exceptions', 'exceptions', 'Exceptions', 'Ignore a blocked word inside one phrase. Enter <code>crane | paper crane</code> to allow that phrase. Other matches still block the post.'],
        ['fields', 'fields', 'Specific fields', 'Block a word or phrase only in a title, body, external link or image description. Use one rule per line, such as <code>title | race results</code>, <code>body | spoilers</code>, <code>url | example.com</code> or <code>alt | orchid</code>.']
    ];

    function settingsMarkup() {
        // Static markup only; all saved values and post text use value/textContent.
        return `
        <div class="raf-shell">
            <div class="raf-rail">
                <h2 id="raf-heading" tabindex="-1">
                    <svg aria-hidden="true" viewBox="0 0 40 40" width="40" height="40">
                        <rect width="40" height="40" rx="11" fill="#087565"/>
                        <path fill="#fff" d="M8 10h24v13a6 6 0 0 1-6 6h-9l-6 4v-5a6 6 0 0 1-3-5Z"/>
                        <path d="M13 16h14m-11 4h8m-5 4h2" fill="none" stroke="#087565" stroke-width="2.5" stroke-linecap="round"/>
                    </svg>
                    <span>Reddit Content Manager</span>
                </h2>
                <div class="raf-nav" id="raf-settings-tabs" role="tablist" aria-label="Settings sections">
                    <button id="raf-tab-filters" data-raf-tab="filters" type="button" role="tab" aria-selected="true" aria-controls="raf-panel-filters"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>Filters</button>
                    <button id="raf-tab-history" data-raf-tab="history" type="button" role="tab" aria-selected="false" aria-controls="raf-panel-history" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5v5h5M3.4 10a9 9 0 1 1 1.2 7M12 7v5l3 2"/></svg>History</button>
                    <button id="raf-tab-backup" data-raf-tab="backup" type="button" role="tab" aria-selected="false" aria-controls="raf-panel-backup" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Backups &amp; reset</button>
                </div>
                <svg class="raf-lake" aria-hidden="true" viewBox="0 0 240 216">
                    <circle cx="151" cy="73" r="47" fill="var(--raf-sun)"/>
                    <path fill="var(--raf-far)" d="M0 48q51 0 130 56Q192 58 240 52v164H0Z"/>
                    <path fill="var(--raf-mid)" d="M0 79q53 3 115 31 90-42 125-37v143H0Z"/>
                    <path fill="#409782" d="M0 95q49 1 115 28 61-25 125-33v126H0Z"/>
                    <path fill="#176b5e" d="M0 107q28 0 107 24 62-18 133-20v105H0Z"/>
                    <path fill="var(--raf-water)" d="M0 132h240v84H0Z"/>
                    <path fill="#419783" d="M0 132h240l-73 5H50l30 4H11Zm128 18h69l-31 4h-59Zm-95 21h92l-17 4H17Zm90 21h97l-55 4H99Z"/>
                    <path d="M49 61q10-7 19 2 7-12 20-10M80 38q6-4 12 2 4-7 11-7" fill="none" stroke="var(--raf-bird)" stroke-width="3" stroke-linecap="round"/>
                    <path fill="var(--raf-reeds)" d="M0 216v-90q19 21 22 63 1-24 24-36-8 33-20 45 14-12 43-15l-38 33Zm240 0h-60q12-13 33-15-14-14-17-35 19 8 26 30 2-36 18-50Z"/>
                </svg>
            </div>
            <div class="raf-workspace">
            <div class="raf-body">
                <p id="raf-errors" class="raf-status raf-info" role="alert" data-error="true" hidden></p>
                <section id="raf-panel-filters" role="tabpanel" aria-labelledby="raf-tab-filters">
                    <h3 class="raf-title">Filters</h3>
                    <div class="raf-row raf-history-tabs" role="tablist" id="raf-filter-tabs" aria-label="Filter lists">
                        ${filterEditors.map(([key, prefix, label], index) => `<button type="button" role="tab" id="raf-filter-tab-${prefix}" aria-controls="raf-filter-panel-${prefix}" aria-selected="${index === 0}" tabindex="${index ? -1 : 0}">${label}</button>`).join('')}
                        <button type="button" role="tab" id="raf-filter-tab-regex" aria-controls="raf-filter-panel-regex" aria-selected="false" tabindex="-1">Regex</button>
                    </div>
                    ${filterEditors.map(([key, prefix, label, help], index) => `
                        <div class="raf-editor" role="tabpanel" id="raf-filter-panel-${prefix}" aria-labelledby="raf-filter-tab-${prefix}" ${index ? 'hidden' : ''}>
                            <div class="raf-field-title"><label for="raf-${key}">${label}</label><span class="raf-help" id="raf-${prefix}-count" aria-live="polite"></span></div>
                            <p class="raf-help" id="raf-${prefix}-help">${help}</p>
                            <textarea id="raf-${key}" data-raf-draft spellcheck="false" aria-describedby="raf-${prefix}-help raf-${prefix}-count raf-${key}-page"></textarea>
                            <div id="raf-${key}-pages" class="raf-pager raf-editor-pages" hidden><button id="raf-${key}-previous-page" type="button">Previous page</button><span id="raf-${key}-page" class="raf-help" role="status"></span><button id="raf-${key}-next-page" type="button">Next page</button></div>
                            <div class="raf-find"><input type="search" id="raf-${prefix}-search" aria-label="Find in ${label.toLowerCase()}" placeholder="Find in ${label.toLowerCase()}"><button type="button" id="raf-${prefix}-next">Next match</button></div>
                        </div>`).join('')}
                    <div class="raf-editor" role="tabpanel" id="raf-filter-panel-regex" aria-labelledby="raf-filter-tab-regex" hidden>
                        <div class="raf-field-title"><h3>Regular expressions</h3><span class="raf-help" id="raf-regex-count" aria-live="polite"></span></div>
                        <p class="raf-help" id="raf-regex-help">Enter a pattern without slashes. New patterns start disabled. Every pattern must match at least one character. Regex Allow takes priority over Regex Block. Use <strong>Test a rule</strong> below to try enabled patterns.</p>
                        <div class="raf-row raf-regex-toolbar"><button type="button" id="raf-regex-add">Add pattern</button></div>
                        <div id="raf-regex-rules" class="raf-regex-rules" aria-describedby="raf-regex-help"></div>
                    </div>
                    <div class="raf-group">
                <div class="raf-field-title"><h3><label for="raf-preview">Test a rule</label></h3><select id="raf-preview-field" aria-label="Sample field"><option value="title">Title</option><option value="body">Body</option><option value="url">Link</option><option value="alt">Image description</option><option value="subreddit">Subreddit</option><option value="author">Author</option></select></div>
                <p class="raf-help" id="raf-preview-help">Try your draft rules before saving. This checks the sample text only.</p>
                        <input type="text" id="raf-preview" aria-describedby="raf-preview-help" placeholder="Enter sample text">
                        <p id="raf-preview-result" class="raf-status raf-result" role="status" hidden></p>
                    </div>
                </section>
                <section id="raf-panel-history" role="tabpanel" aria-labelledby="raf-tab-history" hidden>
                    <div class="raf-field-title"><h3 class="raf-title">History</h3><span class="raf-help">This page session</span></div>
                        <label for="raf-history-search" id="raf-history-heading">Search blocked posts</label>
                        <input type="search" id="raf-history-search" placeholder="Title, subreddit, author, or reason">
                        <ul id="raf-history" class="raf-history"></ul>
                        <div class="raf-pager"><button type="button" id="raf-previous">Previous</button><span id="raf-page" class="raf-help" role="status"></span><button type="button" id="raf-next">Next</button></div>
                    <p class="raf-help">History clears when the page reloads.</p>
                </section>
                <section id="raf-panel-backup" role="tabpanel" aria-labelledby="raf-tab-backup" hidden>
                    <h3 class="raf-title">Backups &amp; reset</h3>
            <p class="raf-help">Export your current draft or import a backup. Review imported lists before saving.</p>
                    <div class="raf-row"><button type="button" id="raf-export">Export settings</button><button type="button" id="raf-import">Import settings</button><input type="file" id="raf-import-file" accept="application/json,.json" hidden></div>
                    <div class="raf-group">
                        <h3>Reset remembered decisions</h3>
                        <p id="raf-memory-status" class="raf-help"></p>
                <div class="raf-row"><button type="button" id="raf-clear-memory">Clear remembered blocks</button></div>
                    </div>
                </section>
            </div>
            <footer class="raf-actions">
                <p id="raf-save-status" class="raf-status" role="status" aria-live="polite"></p>
                <div class="raf-row"><button type="button" id="raf-cancel">Close</button><button type="button" id="raf-save" class="raf-primary">Save changes</button></div>
            </footer>
            </div>
        </div>`;
    }

    // runtime.mjs
    // Run promise-based workflows with ES2015 generators, preserving try/finally and rejected awaits.
    function runAsync(work) {
        return function (...args) {
            return new Promise((resolve, reject) => {
                const iterator = work.apply(this, args);
                function step(method, value) {
                    let result;
                    try { result = iterator[method](value); }
                    catch (e) { reject(e); return; }
                    if (result.done) resolve(result.value);
                    else Promise.resolve(result.value).then(value => step('next', value), error => step('throw', error));
                }
                step('next');
            });
        };
    }

    const canRemember = typeof crypto !== 'undefined' && Boolean(crypto.subtle);

    const fingerprint = runAsync(function* (value) {
        const bytes = yield crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
        return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
    });

    // ../content-manager-shared/lists.mjs
    const BACKUP_FILE_BYTES = 10 * 1024 * 1024, FILTER_TEXT_BYTES = 8 * 1024 * 1024;
    function normalizeFilterList(values, label) {
        if (!Array.isArray(values)) throw new Error(label + ' must be a list of text entries.');
        const result = [], seen = new Set();
        for (const value of values) {
            if (typeof value !== 'string') throw new Error(label + ' contains a non-text entry.');
            const term = value.trim().toLowerCase();
            if (/[\r\n]/.test(term)) throw new Error(label + ' entries must each fit on one line. Split multiline entries before importing.');
            if (term.length > 10000) throw new Error(label + ' entries must be at most 10,000 characters (UTF-16 units).');
            if (term && !seen.has(term)) {
                seen.add(term); result.push(term);
                if (result.length > 100000) throw new Error(label + ' must contain at most 100,000 unique entries.');
            }
        }
        return result;
    }
    function validateSharedFilters(blocklist, allowlist) {
        const shared = { blocklist: normalizeFilterList(blocklist, 'Blocklist'), allowlist: normalizeFilterList(allowlist, 'Allowlist') };
        const bytes = new TextEncoder().encode(shared.blocklist.join('\n')).length + new TextEncoder().encode(shared.allowlist.join('\n')).length;
        if (bytes > FILTER_TEXT_BYTES) throw new Error('Combined normalized filter text must be at most 8 MiB of UTF-8 text.');
        return shared;
    }
    function backupObject(value, label) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(label + ' must be an object.');
    }
    function backupFields(value, names, label) {
        backupObject(value, label);
        for (const key of Object.keys(value)) {
            if (names.indexOf(key) === -1) throw new Error(label + ' contains an unsupported field: ' + key + '. Remove unknown fields and credentials before importing.');
        }
    }
    const redditFilterKeys = ['subreddits', 'users', 'allowSubreddits', 'allowUsers', 'legacySubreddits'];
    const extraLists = ['exceptions', 'fields'];

    // ../content-manager-shared/matcher.mjs
    function escapeRegex(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function foldText(value) {
        return value.normalize('NFKC').replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '').toLowerCase();
    }

    const phraseSeparators = new RegExp('[\\s\\p{Pd}_]+', 'gu');

    function phraseText(value) {
        return value.replace(phraseSeparators, ' ');
    }

    // A conservative candidate index; the existing matcher still decides every match.
    function indexText(text) { return text.toUpperCase().toLowerCase().replace(/\u03c2/g, '\u03c3'); }
    function buildMatchIndex(entries) {
        const index = new Map();
        index.needles = [];
        entries.forEach((term, position) => {
            let entry = foldText(term).trim();
            if (!entry) return;
            const variants = [phraseText(entry)];
            if (/^[a-z]+$/.test(entry)) {
                if (/[^aeiou]y$/.test(entry)) variants.push(entry.slice(0, -1) + 'ies');
                else if (/(s|x|z|ch|sh)$/.test(entry)) variants.push(entry + 'es');
                else variants.push(entry + 's');
            }
            index.needles[position] = variants.map(indexText);
            if (/^[a-z]+$/.test(entry) && /[^aeiou]y$/.test(entry)) entry = entry.slice(0, -1);
            const key = indexText(phraseText(entry)).slice(0, 3);
            if (!index.has(key)) index.set(key, []);
            index.get(key).push(position);
        });
        return index;
    }
    function matchCandidates(text, phrases, index) {
        const found = new Set(), visited = new Set();
        for (const value of [indexText(text), indexText(phrases)]) {
            for (let start = 0; start < value.length; start++) {
                for (let length = 1; length <= 3 && start + length <= value.length; length++) {
                    const key = value.slice(start, start + length);
                    if (visited.has(key)) continue;
                    visited.add(key);
                    const positions = index.get(key);
                    if (positions) for (const position of positions) found.add(position);
                }
            }
        }
        const searchable = indexText(text), searchablePhrases = indexText(phrases);
        return Array.from(found).filter(position => index.needles[position].some(needle => searchable.indexOf(needle) !== -1 || searchablePhrases.indexOf(needle) !== -1)).sort((a, b) => a - b);
    }
    // WebAssembly candidate lookup. JavaScript verifies the final match.
    let candidateWasmModule = null;
    const candidateWasmIndexes = new WeakMap();
    // Candidate matcher Rust source (MIT): https://github.com/thepick/userscripts/tree/main/docs/content-manager-wasm
    // Embedded release module, built with rustc 1.95.0 for wasm32-unknown-unknown.
    const candidateWasmPayload = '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kcCAADYCoJHAgABBAEGgkcCAADYCrJHAgABBAEGgkcCAADYCqJHAgABBAEGokcCAADYCtJHAgABBAEGokcCAADYCsJHAgABBAEGwkcCAADYCvJHAgABBAEGwkcCAADYCuJHAgABBAEG4kcCAADYCxJHAgABBAEHAkcCAADYCzJHAgABBAEG4kcCAADYCwJHAgABBAEHIkcCAADYC1JHAgABBAEHAkcCAADYCyJHAgABBAEHQkcCAADYC3JHAgABBAEHIkcCAADYC0JHAgABBAEHYkcCAADYC5JHAgABBAEHQkcCAADYC2JHAgABBAEHgkcCAADYC7JHAgABBAEHYkcCAADYC4JHAgABBAEHokcCAADYC9JHAgABBAEHgkcCAADYC6JHAgABBAEHwkcCAADYC/JHAgABBAEHokcCAADYC8JHAgABBAEH4kcCAADYChJLAgABBAEHwkcCAADYC+JHAgABBAEGAksCAADYCjJLAgABBAEH4kcCAADYCgJLAgABBAEGIksCAADYClJLAgABBAEGAksCAADYCiJLAgABBAEGQksCAADYCnJLAgABBAEGIksCAADYCkJLAgABBAEGYksCAADYCpJLAgABBAEGQksCAADYCmJLAgABBAEGgksCAADYCrJLAgABBAEGYksCAADYCoJLAgABBAEGoksCAADYCtJLAgABBAEGgksCAADYCqJLAgABBAEGwksCAADYCvJLAgABBAEGoksCAADYCsJLAgABBACAFNgLUksCAAEEAQbCSwIAANgK4ksCAAEEAIAhBWGoiADYCzJLAgAAgBSAAQQFyNgIEIAUgAGpBKDYCBEEAQYCAgAE2AuCSwIAADAgLIAEgBU8NACAHIAFLDQAgACgCDEUNAwtBAEEAKALkksCAACIAIAUgACAFSRs2AuSSwIAAIAUgCGohB0GokMCAACEAAkACQAJAA0AgACgCACIGIAdGDQEgACgCCCIADQAMAgsLIAAoAgxFDQELQaiQwIAAIQACQANAAkAgACgCACIHIAFLDQAgASAHIAAoAgRqIgdJDQILIAAoAgghAAwACwtBACAFNgLUksCAAEEAIAhBWGoiADYCzJLAgAAgBSAAQQFyNgIEIAUgAGpBKDYCBEEAQYCAgAE2AuCSwIAAIAEgB0FgakF4cUF4aiIAIAAgAUEQakkbIgZBGzYCBEEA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IAJBAnRqQQA2AgAgASACQQFqNgJoDAELIAFBCGogAUHUAGogAUHMAGogAhCMgICAACABKAIIQQFxRQ0IIAEoAgwhAAJAIAEoAmgiAiABKAJgRw0AIAUQioCAgAALIAEoAmQgAkECdGogADYCACABIAJBAWo2AmggASgCTCICIAEoAlBGDQggASACQQRqNgJMIAIoAgAiA0F/akEBSw0IA0AgASgCTCICIAEoAlBGDQkgASACQQRqNgJMIAEgAUHUAGogAUHMAGogAigCABCMgICAACABKAIAQQFHDQkCQCABKAIEIgIgASgCXCIATw0AAkAgASgCWCACQSRsaiICKAIIIgAgAigCAEcNACACEIqAgIAACyACKAIEIABBAnRqIAQ2AgAgAiAAQQFqNgIIIANBf2oiA0UNAgwBCwsgAiAAQfCGwIAAEIGAgIAAAAsgBEEBaiIEIAZGDQUMAAsLQQQgBBCEgICAAAALEIiAgIAAAAtBBEEkEJCAgIAAAAtBoIXAgAAQnoCAgAAACyABKAJQIQUgASgCTCEACyAAIAVHDQAgASgCWCABKAJcIgIQgICAgAAgAUHsAGogAhCagICAACABIAFB2ABqIgIpAgA3AxAgASACKQIINwMYIAEgAikCEDcDICABIAIpAhg3AyggASACKQIgNwMwIAEgAikCKDcDOCABIAIpAjA3A0AgASgCVCECDAELIAFB1ABqEJKAgIAAQYCAgIB4IQILAkBBACgC2I7AgABBgICAgHhGDQBB2I7AgAAQkoCAgAALQQAgAjYC2I7AgABBACABKQMQNwLcjsCAAEEAIAEpAxg3AuSOwIAAQQAgASkDIDcC7I7AgABBACABKQMoNwL0jsCAAEEAIAEpAzA3AvyOwIAAQQAgASkDODcChI/AgABBACABKQNANwKMj8CAAEEAQQAoAryOwIAAQQFqNgK8jsCAACABQZABaiSAgICAACACQYCAgIB4Rws8AQF/I4CAgIAAQRBrIgEkgICAgAAgAUGCgICAAK1CIIYgAUEPaq2ENwMAQeyAwIAAIAEgABCTgICAAAALswgBCn8CQEEALQCUj8CAAEEBRg0AEJGAgIAACwJAAkBBACgCvI7AgAANAEF/IQJBAEF/NgK8jsCAACABIABqIgMgAU8NAUEAQQA2AryOwIAAQX8PC0GQhcCAABCegICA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IAQhAgwBCyABQQBBGSACQQF2ayACQR9GG3QhAwNAIAQgA0EddkEEcWoiBSgCECICRQ0CIANBAXQhAyACIQQgAigCBEF4cSABRw0ACwsgAigCCCIDIAA2AgwgAiAANgIIIABBADYCGCAAIAI2AgwgACADNgIIDwsgBUEQaiAANgIAIAAgBDYCGCAAIAA2AgwgACAANgIICw0AIAAgARCvgICAAAALC8YOAQBBgIDAAAu8DiBpbmRleCBvdXQgb2YgYm91bmRzOiB0aGUgbGVuIGlzIMASIGJ1dCB0aGUgaW5kZXggaXMgwAAQcmFuZ2UgZW5kIGluZGV4IMAiIG91dCBvZiByYW5nZSBmb3Igc2xpY2Ugb2YgbGVuZ3RoIMAAL3J1c3RjLzU5ODA3NjE2ZTFmYTI1NDA3MjRiZmJhYzE0ZDc5NzZkN2U0YTM4NjAvbGlicmFyeS9jb3JlL3NyYy9zbGljZS9zb3J0L3NoYXJlZC9zbWFsbHNvcnQucnMAL3J1c3RjLzU5ODA3NjE2ZTFmYTI1NDA3MjRiZmJhYzE0ZDc5NzZkN2U0YTM4NjAvbGlicmFyeS9zdGQvc3JjL3N5cy90aHJlYWRfbG9jYWwvbm9fdGhyZWFkcy5ycwAvcnVzdGMvNTk4MDc2MTZlMWZhMjU0MDcyNGJmYmFjMTRkNzk3NmQ3ZTRhMzg2MC9saWJyYXJ5L2FsbG9jL3NyYy9jb2xsZWN0aW9ucy9idHJlZS9uYXZpZ2F0ZS5ycwAvcnVzdGMvNTk4MDc2MTZlMWZhMjU0MDcyNGJmYmFjMTRkNzk3NmQ3ZTRhMzg2MC9saWJyYXJ5L2FsbG9jL3NyYy9jb2xsZWN0aW9ucy9idHJlZS9ub2RlLnJzAC9ydXN0Yy81OTgwNzYxNmUxZmEyNTQwNzI0YmZiYWMxNGQ3OTc2ZDdlNGEzODYwL2xpYnJhcnkvYWxsb2Mvc3JjL3Jhd192ZWMvbW9kLnJzAC9ydXN0L2RlcHMvZGxtYWxsb2MtMC4yLjExL3NyYy9kbG1hbGxvYy5ycwBzcmNcbGliLnJzAGUCEAAKAAAA0AAAAB8AAABlAhAACgAAAKgAAAAfAAAAZQIQAAoAAAC8AAAAHwAAAGUCEAAKAAAAswAAAB8AAABlAhAACgAAAJQAAAAWAAAAZQIQAAoAAACPAAAANAAAAGUCEAAKAAAAjwAAACoAAABlAhAACgAAAGoAAAAsAAAAZQIQAAoAAABTAAAANAAAAGUCEAAKAAAAVgAAAC4AAABlAhAACgAAAF0AAAAbAAAAZQIQAAoAAABeAAAAOQAAAGUCEAAKAAAAeQAAACgAAABlAhAACgAAAH4AAAApAAAAZQIQAAoAAACCAAAAMwAAAGUCEAAKAAAAgwAAACEAAABlAhAACgAAADIAAAAeAAAAZQIQAAoAAABOAAAAEwAAAGUCEAAKAAAARAAAACUAAABBdHRlbXB0ZWQgdG8gaW5pdGlhbGl6ZSB0aHJlYWQtbG9jYWwgd2hpbGUgaXQgaXMgYmVpbmcgZHJvcHBlZAAAzgAQAF4AAABrAAAADQAAAGFzc2VydGlvbiBmYWlsZWQ6IGVkZ2UuaGVpZ2h0ID09IHNlbGYuaGVpZ2h0IC0gMY0BEABbAAAAtgIAAAkAAACNARAAWwAAAPAAAABNAAAAYXNzZXJ0aW9uIGZhaWxlZDogc3JjLmxlbigpID09IGRzdC5sZW4oKY0BEABbAAAAVAcAAAUAAACNARAAWwAAANAEAAAjAAAAjQEQAFsAAAATBQAAJAAAAGFzc2VydGlvbiBmYWlsZWQ6IGVkZ2UuaGVpZ2h0ID09IHNlbGYubm9kZS5oZWlnaHQgLSAxAAAAjQEQAFsAAAADBAAACQAAAC0BEABfAAAAWAIAADAAAAAtARAAXwAAABYCAAAvAAAALQEQAF8AAAChAAAAJAAAAGNhcGFjaXR5IG92ZXJmbG93AAAA6QEQAFAAAAAcAAAABQAAAGNhbGxlZCBgT3B0aW9uOjp1bndyYXAoKWAgb24gYSBgTm9uZWAgdmFsdWUwMDAxMDIwMzA0MDUwNjA3MDgwOTEwMTExMjEzMTQxNTE2MTcxODE5MjAyMTIyMjMyNDI1MjYyNzI4MjkzMDMxMzIzMzM0MzUzNjM3MzgzOTQwNDE0MjQzNDQ0NTQ2NDc0ODQ5NTA1MTUyNTM1NDU1NTY1NzU4NTk2MDYxNjI2MzY0NjU2NjY3Njg2OTcwNzE3MjczNzQ3NTc2Nzc3ODc5ODA4MTgyODM4NDg1ODY4Nzg4ODk5MDkxOTI5Mzk0OTU5Njk3OTg5OXVzZXItcHJvdmlkZWQgY29tcGFyaXNvbiBmdW5jdGlvbiBkb2VzIG5vdCBjb3JyZWN0bHkgaW1wbGVtZW50IGEgdG90YWwgb3JkZXIAbgAQAF8AAABcAwAABQAAAFJlZkNlbGwgYWxyZWFkeSBtdXRhYmx5IGJvcnJvd2VkUmVmQ2VsbCBhbHJlYWR5IGJvcnJvd2VkYXNzZXJ0aW9uIGZhaWxlZDogcHNpemUgPj0gc2l6ZSArIG1pbl9vdmVyaGVhZAAAOgIQACoAAACxBAAACQAAAGFzc2VydGlvbiBmYWlsZWQ6IHBzaXplIDw9IHNpemUgKyBtYXhfb3ZlcmhlYWQAADoCEAAqAAAAtwQAAA0AAAA=';
    // Very large imported lists remain supported by the original matcher.
    const candidateWasmMaxIndexWords = 500000;
    const candidateWasmMaxQueryWords = 1000000;

    function loadCandidateWasm() {
        if (typeof WebAssembly === 'undefined' || typeof WebAssembly.compile !== 'function' ||
            typeof atob !== 'function') return Promise.resolve();
        return Promise.resolve().then(() => {
            const bytes = Uint8Array.from(atob(candidateWasmPayload), char => char.charCodeAt(0));
            return WebAssembly.compile(bytes);
        }).then(module => { candidateWasmModule = module; }, () => {});
    }

    function writeCandidateUnits(buffer, offset, text) {
        for (let i = 0; i < text.length; i++) buffer[offset + i] = text.charCodeAt(i);
        return offset + text.length;
    }

    function buildCandidateWasm(module, index) {
        const keys = new Array(index.needles.length);
        for (const [key, positions] of index) {
            for (const position of positions) keys[position] = key;
        }
        let length = 1;
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            length++;
            if (key !== undefined) {
                length += 1 + key.length;
                for (const needle of index.needles[i]) length += 1 + needle.length;
            }
            if (length > candidateWasmMaxIndexWords) throw new Error('Candidate index exceeds the Wasm memory budget');
        }
        const api = new WebAssembly.Instance(module).exports;
        const pointer = api.reserve_input(length);
        const buffer = new Uint32Array(api.memory.buffer, pointer, length);
        buffer[0] = keys.length;
        let offset = 1;
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i], needles = index.needles[i];
            if (key === undefined) {
                buffer[offset++] = 0;
                continue;
            }
            buffer[offset++] = key.length;
            offset = writeCandidateUnits(buffer, offset, key);
            buffer[offset++] = needles.length;
            for (const needle of needles) {
                buffer[offset++] = needle.length;
                offset = writeCandidateUnits(buffer, offset, needle);
            }
        }
        if (api.build(length) !== 1) throw new Error('Wasm candidate index could not be built');
        return api;
    }

    function prepareCandidateQuery(api, text, phrases) {
        const length = text.length + phrases.length;
        const pointer = api.reserve_input(length);
        const buffer = new Uint32Array(api.memory.buffer, pointer, length);
        writeCandidateUnits(buffer, writeCandidateUnits(buffer, 0, text), phrases);
    }

    function readCandidateResult(api, count) {
        if (count < 0) throw new Error('Wasm candidate lookup failed');
        if (count === 0) return [];
        return new Uint32Array(api.memory.buffer, api.result_ptr(), count).slice();
    }

    function matchWasmCandidates(text, phrases, index) {
        if (!candidateWasmModule || !index || !index.needles) return null;
        if (!index.needles.length || (!text.length && !phrases.length)) return [];
        if (text.length + phrases.length > candidateWasmMaxQueryWords) return null;
        try {
            let api = candidateWasmIndexes.get(index);
            if (api === null) return null;
            if (!api) {
                api = buildCandidateWasm(candidateWasmModule, index);
                candidateWasmIndexes.set(index, api);
            }
            const raw = indexText(text), normalized = indexText(phrases);
            const second = normalized === raw ? '' : normalized;
            if (raw.length + second.length > candidateWasmMaxQueryWords) return null;
            prepareCandidateQuery(api, raw, second);
            return readCandidateResult(api, api.find(raw.length, second.length));
        } catch (e) {
            candidateWasmIndexes.set(index, null);
            return null;
        }
    }

    function compileRules(entries) {
        const normalized = [], rules = [];
        for (const original of entries) {
            const entry = foldText(original).trim();
            if (!entry) continue;
            normalized.push(entry);
            if (/\s/.test(entry)) {
                rules.push({ original, phrase: entry, normalizedPhrase: phraseText(entry) });
                continue;
            }
            const variants = [entry];
            // shortcut: regular English plurals only; enter irregular forms separately.
            if (/^[a-z]+$/.test(entry)) {
                if (/[^aeiou]y$/.test(entry)) variants.push(entry.slice(0, -1) + 'ies');
                else if (/(s|x|z|ch|sh)$/.test(entry)) variants.push(entry + 'es');
                else variants.push(entry + 's');
            }
            rules.push({ original, source: '(^|[^\\p{L}\\p{N}_])(' + variants.map(escapeRegex).join('|') + ')(?=$|[^\\p{L}\\p{N}_])' });
        }
        rules.index = buildMatchIndex(normalized);
        return rules;
    }

    // Convert a span in the normalized search key back to its source text.
    // Only winning entries need a mapping. Skip all work for ordinary ASCII.
    function matchSpan(raw, folded, phrase, start, end) {
        if (phrase && phraseText(folded)!==folded) {
            let offset=0, gap=false, left=-1, right=0;
            const sep=new RegExp('[\\s\\p{Pd}_]','u');
            for(let i=0;i<folded.length;i++){
                const space=sep.test(folded[i]);
                if(!(space && gap)){
                    if(offset===end)break;
                    if(offset===start)left=i;
                    offset++;
                }
                gap=space;right=i+1;
            }
            start=left;end=right;
        }
        if(raw.normalize('NFKC')!==raw || raw.length!==folded.length){
            // Prefix lengths handle compatibility forms and zero-width characters.
            function locate(target){
                let low=0,high=raw.length;
                while(low<high){
                    const mid=Math.floor((low+high)/2);
                    if(foldText(raw.slice(0,mid)).length<target)low=mid+1;
                    else high=mid;
                }
                return low;
            }
            start=locate(start+1)-1;end=locate(end);
            if(start>0 && /[\uDC00-\uDFFF]/.test(raw[start]))start--;
            if(end<raw.length && /[\uDC00-\uDFFF]/.test(raw[end]))end++;
            while(end<raw.length && new RegExp('\\p{M}','u').test(raw[end]))end++;
        }
        return {text:raw,start,end};
    }

    // Only literal single words can be excepted. Store each word's offset so
    // overlapping rules still see the original evidence, including its offsets.
    function compileKeywordExceptions(entries) {
        if(entries===undefined)return null;
        entries=normalizeFilterList(entries,'Keyword exceptions');
        if(!entries.length)return null;

        const map=new Map();
        for(const entry of entries){
            const parts=foldText(entry).split('|').map(s=>phraseText(s.trim()));
            const [word,phrase]=parts;
            const words=phrase ? phrase.split(' ') : [];
            if(parts.length!==2 || entry.length>200 || !new RegExp('^[\\p{L}\\p{N}]+$','u').test(word) ||
                words.length<2 || words.includes('') || words.filter(w=>w===word).length!==1){
                throw Error('Use one keyword exception per line, like “crane | paper crane”. Include the word once in a longer phrase.');
            }
            if(!map.has(word))map.set(word,[]);
            const offset=words.slice(0,words.indexOf(word)).reduce((n,w)=>n+w.length+1,0);
            map.get(word).push({phrase,offset});
        }
        return map;
    }

    function exceptedOccurrence(text,match,exceptions,url) {
        const choices=exceptions.get(match[2]);
        if(!choices)return false;
        let start=match.index+match[1].length;
        {
            // Normalize the local comparison window only. Highlight the original occurrence.
            const slug=s=>phraseText(url ? s.replace(/(?:%20|[+])+/gi,' ') : s);
            const left=slug(text.slice(Math.max(0,start-620),start));
            text=left+slug(text.slice(start,start+620));
            start=left.length;
        }
        return choices.some(({phrase,offset})=>{
            const left=start-offset, right=left+phrase.length;
            return left>=0 && text.startsWith(phrase,left) &&
                !new RegExp('[\\p{L}\\p{M}\\p{N}_]$','u').test(text.slice(Math.max(0,left-2),left)) &&
                !new RegExp('^[\\p{L}\\p{M}\\p{N}_]','u').test(text.slice(right,right+2));
        });
    }

    function matchBlock(raw, rules, exceptions, url=false) {
        if (!raw || !rules || !rules.length) return null;
        const text=foldText(raw), phrases=phraseText(text);
        const candidates=matchWasmCandidates(text,phrases,rules.index);
        for(const position of candidates===null ? matchCandidates(text,phrases,rules.index||new Map()) : candidates){
            const rule=rules[position], phrase=rule.phrase!==undefined;
            if(!rule.regex){
                const boundary='[^\\p{L}\\p{N}\\p{M}]';
                const source=phrase?'(^|'+boundary+')('+escapeRegex(rule.normalizedPhrase)+')(?=$|'+boundary+')':rule.source;
                rule.regex=new RegExp(source,'iu');
            }
            let match=rule.regex.exec(phrase?phrases:text);
            if(!match)continue;
            if(exceptions && !phrase && exceptions.has(foldText(rule.original))){
                const skip=()=>match[2]===foldText(rule.original) && exceptedOccurrence(text,match,exceptions,url);
                if(skip()){
                    const next=new RegExp(rule.regex.source,'giu');
                    next.lastIndex=match.index+match[0].length;
                    do { match=next.exec(text); } while(match && skip());
                    if(!match)continue;
                }
            }
            const start = match.index + match[1].length;
            const span = matchSpan(raw, text, phrase, start, start + match[2].length);
            return { rule: rule.original, trigger: match[2], start: span.start, end: span.end };
        }
        return null;
    }

    // ../content-manager-shared/patterns.mjs
    // Standalone modules default to Reddit. The Bluesky bundle sets its platform before loading these rules.
    const activePlatform = typeof contentManagerPlatform === 'undefined' ? 'reddit' : contentManagerPlatform;
    const redditLabels = {
        title: 'Title',
        body: 'Body',
        url: 'Link',
        alt: 'Image description',
        subreddit: 'Subreddit',
        author: 'Author',
        any: 'Any field'
    };

    const blueskyLabels = {
        title: 'Link preview title', body: 'Post text', url: 'Link', alt: 'Image description',
        author: 'Author', any: 'Any field'
    };
    function labelsFor(platform) { return platform === 'bluesky' ? blueskyLabels : redditLabels; }
    const regexFieldLabels = labelsFor(activePlatform);

    function regexRuleId() {
        const bytes = new Uint8Array(8);
        if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bytes);
        else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
        return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    function validateRegexRules(value, platform = activePlatform) {
        if (value === undefined) value = [];
        if (!Array.isArray(value) || value.length > 500) throw new Error('Use at most 500 regex rules.');
        const ids = new Set(), rules = [];
        for (const item of value) {
            backupObject(item, 'Regex rule');
            backupFields(item, ['id', 'action', 'field', 'pattern', 'enabled'], 'Regex rule');
            if (item.action !== 'block' && item.action !== 'allow') throw new Error('Regex action must be block or allow.');
            if (typeof item.field !== 'string' || !Object.prototype.hasOwnProperty.call(labelsFor(platform), item.field)) throw new Error('Choose a supported regex field.');
            if (typeof item.enabled !== 'boolean') throw new Error('Regex enabled must be true or false.');
            if (typeof item.pattern !== 'string' || !item.pattern.trim() || item.pattern.length > 1000)
                throw new Error('Regex patterns must have 1 to 1,000 characters.');
            let id = item.id;
            if (id === undefined) {
                do { id = regexRuleId(); } while (ids.has(id));
            } else if (typeof id !== 'string' || !/^[a-f0-9]{1,32}$/.test(id) || ids.has(id)) {
                throw new Error(ids.has(id) ? 'Duplicate regex rule ID.' : 'Invalid regex rule ID.');
            }
            ids.add(id);
            rules.push({ id, action: item.action, field: item.field, pattern: item.pattern, enabled: item.enabled });
        }
        return rules;
    }

    function createRegexRule() {
        return { id: regexRuleId(), action: 'block', field: 'any', pattern: '', enabled: false };
    }

    function stripRegexIds(rules, platform = activePlatform) {
        return validateRegexRules(rules, platform).map(rule => ({ action: rule.action, field: rule.field, pattern: rule.pattern, enabled: rule.enabled }));
    }

    // Only this worker compiles user-entered expressions. Never run them on the page thread.
    function patternWorker() {
        let rules;
        self.onmessage = function (event) {
            const data = event.data;
            const validating = data.fields === null;
            let invalid = null;
            if (data.rules) {
                rules = data.rules.map(rule => {
                    try {
                        const re = new RegExp(rule.pattern, 'iu');
                        if (re.test('')) return { rule, error: 'Pattern matches empty text' };
                        // Probes catch common assertions. Only the actual input can settle every case.
                        if (validating) for (const sample of ['a', rule.pattern.slice(0, 64)]) {
                            const hit = re.exec(sample);
                            if (hit && !hit[0]) return { rule, error: 'Pattern matches empty text' };
                        }
                        return { rule, re };
                    } catch (e) {
                        return { rule, error: e.name === 'SyntaxError' ? 'Invalid regular expression: ' + e.message.replace(/^Invalid regular expression:\s*/i, '') : 'Pattern could not run' };
                    }
                });
            }
            for (const entry of rules) {
                const rule = entry.rule;
                if (validating) {
                    if (entry.error) { self.postMessage(entry); return; }
                    continue;
                }
                const values = data.fields[rule.field] || [];
                for (let slot = 0; slot < values.length; slot++) {
                    let hit, error = entry.error;
                    if (!error) {
                        try { hit = entry.re.exec(values[slot]); }
                        catch (e) { error = 'Pattern could not run'; }
                        if (hit && !hit[0]) error = 'Pattern matches empty text';
                    }
                    if (error) {
                        invalid = { error, rule };
                        // Never hide a post when its Allow check failed.
                        if (rule.action === 'allow') { self.postMessage({ invalid }); return; }
                        continue;
                    }
                    if (!hit) continue;
                    self.postMessage({ match: rule, slot, start: hit.index, end: hit.index + hit[0].length, invalid });
                    return;
                }
            }
            self.postMessage({ invalid });
        };
        self.postMessage({ ready: true });
    }

    function patternQueue(rules, timeout) {
        let worker, objectUrl, pending, timer, failed, closed = false, lastTimeout = -Infinity, resumeAt = Infinity;
        const cooldown = 30000, queue = [];

        function retire(error) {
            clearTimeout(timer);
            const old = worker;
            worker = null;
            if (old) old.terminate();
            if (objectUrl) {
                try { URL.revokeObjectURL(objectUrl); } catch (e) { /* The worker is already gone. */ }
                objectUrl = '';
            }
            if (pending) pending.resolve(error);
            pending = null;
        }

        function stop(error, delay) {
            failed = error;
            resumeAt = delay === undefined ? Infinity : delay;
            retire(error);
            while (queue.length) queue.shift().resolve(error);
        }

        function expired(startup) {
            const error = { error: startup ? 'Pattern worker startup timeout' : 'Pattern timeout' };
            const now = performance.now(), repeated = now - lastTimeout < cooldown;
            lastTimeout = now;
            // Never replay the timed-out input. Bound restarts on repeated bad inputs.
            if (repeated) { stop(error, now + cooldown); return; }
            retire(error);
            pump();
        }

        function arm(startup) {
            const budget = startup ? 5000 : timeout || 750, deadline = performance.now() + budget;
            timer = setTimeout(() => {
                // A blocked page may dispatch an overdue timer before a finished reply.
                const late = Math.max(0, performance.now() - deadline);
                timer = setTimeout(() => expired(startup), Math.min(50, late));
            }, budget);
        }

        function send(first) {
            arm(false);
            try { worker.postMessage({ rules: first ? rules : undefined, fields: pending.fields }); }
            catch (e) { stop({ error: 'Pattern worker unavailable' }); }
        }

        function pump() {
            if (pending || !queue.length) return;
            pending = queue.shift();
            if (worker) { send(false); return; }
            connect();
        }

        function connect() {
            if (closed) return;
            if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
                stop({ error: 'Pattern worker unavailable' });
                return;
            }
            try {
                const source = '(' + patternWorker.toString() + ')();';
                objectUrl = URL.createObjectURL(new Blob([source], { type: 'application/javascript' }));
                const active = worker = new Worker(objectUrl);
                arm(true);
                active.onerror = active.onmessageerror = () => {
                    if (worker === active) stop({ error: 'Pattern worker failed' });
                };
                active.onmessage = event => {
                    if (active !== worker || !pending) return;
                    clearTimeout(timer);
                    if (event.data.ready) { send(true); return; }
                    if (event.data.error) { stop(event.data); return; }
                    pending.resolve(event.data);
                    pending = null;
                    pump();
                };
            } catch (e) {
                stop({ error: 'Pattern worker unavailable' });
            }
        }

        return {
            run(fields) {
                if (failed && resumeAt !== Infinity && performance.now() >= resumeAt) { failed = null; resumeAt = Infinity; }
                if (failed) return Promise.resolve(failed);
                if (queue.length >= 256) return Promise.resolve({ error: 'Pattern queue full' });
                return new Promise(resolve => {
                    queue.push({ fields, resolve });
                    if (!pending) pump();
                });
            },
            close() { closed = true; stop({ error: 'Retired revision' }); }
        };
    }

    function orderedRegexRules(rules) {
        const enabled = (rules || []).filter(rule => rule.enabled);
        return enabled.filter(rule => rule.action === 'allow').concat(enabled.filter(rule => rule.action === 'block'));
    }

    function checkRegexRules(rules) {
        if (!rules || !rules.length) return Promise.resolve();
        const queue = patternQueue(rules, 1000);
        return queue.run(null).then(answer => {
            queue.close();
            if (!answer.error) return;
            const error = new Error(answer.error + (answer.rule ? ' “' + answer.rule.pattern + '”' : ''));
            if (answer.rule) error.ruleId = answer.rule.id;
            throw error;
        });
    }

    // ../content-manager-shared/rules.mjs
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

    // ../content-manager-shared/backup-rules.mjs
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

    // backups.mjs
    function preservePlatformSettings(value) {
        if (value === undefined) return {};
        backupFields(value, ['bluesky', 'reddit'], 'Platforms');
        const result = {};
        for (const platform of Object.keys(value)) {
            const options = value[platform], copy = {};
            const names = platform === 'bluesky' ? ['autoWhitelistEnabled', 'altTextEnforcementEnabled', 'ai', 'filters'] : ['ai', 'filters'];
            if (platform !== 'reddit') names.push('rules');
            backupFields(options, names, platform + ' settings');
            if (options.rules !== undefined) copy.rules = retainedRules(options.rules, platform);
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
        return mergeRetainedRules(result, next);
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
        return Object.assign({ shared, platforms, source }, parseBackupRules(value, platforms, 'reddit'));
    }
    function createUnifiedBackup(shared, platforms, localLists) {
        const value = { format: 'unified-content-filter-backup', version: 1, exportedAt: new Date().toISOString(), shared: validateSharedFilters(shared.blocklist, shared.allowlist), platforms: preservePlatformSettings(platforms) };
        exportBackupRules(value, localLists, 'reddit');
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

    // ../content-manager-shared/engine.mjs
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

    // decisions.mjs
    let blocklistArr = [], whitelistArr = [], blockRules = [], whiteRules = [];

    let keywordBlocks = new Set(), keywordAllows = new Set();

    let redditSets = {}, hasBlockRules = false, local;
    let ruleEpoch = 0, ruleContext = '', contextReady = Promise.resolve();
    let regexRules = [], regexQueue = null, regexNeedsBody = false;

    function closeRegexQueue() {
        if (regexQueue) regexQueue.close();
        regexQueue = null;
    }

    function setRules(blocklist, whitelist, filters, options) {
        const nextLocal = localRules(options);
        const value = splitLegacyFilters({ blocklist: normalizeList(blocklist), whitelist: normalizeList(whitelist) }, filters);
        blocklistArr = value.blocklist;
        whitelistArr = value.whitelist;
        keywordBlocks = new Set(blocklistArr);
        keywordAllows = new Set(whitelistArr);
        const redditFilters = value.redditFilters;
        redditSets = {};
        for (const key of redditFilterKeys) redditSets[key] = new Set(redditFilters[key]);
        blockRules = compileRules(blocklistArr);
        whiteRules = compileRules(whitelistArr);
        closeRegexQueue();
        const configuredRegex = Array.isArray(options.regexRules) ? options.regexRules : [];
        regexRules = orderedRegexRules(configuredRegex);
        regexNeedsBody = configuredRegex.some(rule => rule.enabled && (rule.field === 'body' || rule.field === 'any'));
        if (regexRules.length) regexQueue = patternQueue(regexRules, 750);
        clearIssue('regex');
        hasBlockRules = Boolean(options.fields.length || blockRules.length || redditSets.subreddits.size || redditSets.users.size || redditSets.legacySubreddits.size ||
            regexRules.some(rule => rule.action === 'block'));
        const epoch = ++ruleEpoch;
        local = nextLocal;
        contextReady = (canRemember ? fingerprint(JSON.stringify([8, blocklistArr, whitelistArr, redditFilters, options])) : Promise.resolve('')).then(context => {
            if (epoch === ruleEpoch) ruleContext = context;
        });
        return contextReady;
    }

    function allowPost(title, content, subreddit, author) {
        return Boolean((subreddit && redditSets.allowSubreddits && redditSets.allowSubreddits.has(subreddit)) ||
            (author && redditSets.allowUsers && redditSets.allowUsers.has(author)) ||
            matchBlock(title.toLowerCase() + ' ' + content + (subreddit ? ' r/' + subreddit : ''), whiteRules) !== null);
    }

    // Cache hits already passed the rule-context and post fingerprint checks.
    function restoreRegexDecision(saved, data) {
        const rule = regexRules.find(item => item.id === saved.ruleId && item.action === 'block');
        const values = data && data.fields && data.fields[saved.source];
        const text = values && values[saved.index];
        if (!rule || (rule.field !== 'any' && rule.field !== saved.source) ||
            typeof text !== 'string' || saved.end > text.length) return null;
        return { source: saved.source, scoped: true, index: saved.index, regex: true,
            ruleId: rule.id, rule: rule.pattern, start: saved.start, end: saved.end,
            trigger: text.slice(saved.start, saved.end) };
    }

    function filterDecision(data) {
        const { title, content, subreddit, author } = data;
        const allowed = allowPost(title, content, subreddit, author) || (whiteRules.length && data.extras.some(text => matchBlock(text, whiteRules)));
        const account = subreddit && (redditSets.subreddits.has(subreddit) || redditSets.legacySubreddits.has(subreddit)) ?
            { source: 'subreddit', trigger: subreddit } :
            author && redditSets.users.has(author) ? { source: 'user', trigger: author } : null;
        const entries = [{text:title, info:{source:'title'}}, {text:content, info:{source:'content'}}];
        if (blockRules.length) data.extras.forEach((text, extra) => entries.push({text, info:{source:'content', extra}}));
        const result = decideFilters(data, allowed, account, entries, blockRules, local, regexQueue, reportIssue);
        const blocked = hit => hit && (hit.allowed || hit.failed) ? null : hit;
        return result && result.then ? result.then(blocked) : blocked(result);
    }

    function needsBody() {
        return Boolean(local && (local.fields.body.length || regexNeedsBody));
    }

    function hasFilter(list, term) {
        if (list === 'blocklist') return keywordBlocks.has(term);
        if (list === 'whitelist') return keywordAllows.has(term);
        return Boolean((redditSets[list] && redditSets[list].has(term)) ||
            (list === 'subreddits' && redditSets.legacySubreddits && redditSets.legacySubreddits.has(term)));
    }

    // storage.mjs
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

    // configuration.mjs
    let activeConfiguration, storageRefresh = null, refreshAgain = false, settingsRevision = '';
    let configurationChanged = () => {};

    function onConfigurationChange(listener) {
        configurationChanged = listener;
    }

    const refreshConfiguration = runAsync(function* () {
        if (storageRefresh) { refreshAgain = true; return storageRefresh; }
        storageRefresh = (runAsync(function* () {
            do {
                refreshAgain = false;
                try {
                    const value = yield readConfiguration();
                    if (value.warnings.length) reportIssue('settings', value.warnings.join('\n'));
                    else clearIssue('settings');
                    if (value.rejectedEdits.size) reportIssue('filter-limit', 'One or more concurrent filter edits exceeded the list limit and were skipped.');
                    else clearIssue('filter-limit');
                    if (value.revision !== settingsRevision) {
                        yield setRules(value.blocklist, value.whitelist, value.redditFilters, value.local);
                        settingsRevision = value.revision;
                        activeConfiguration = value;
                        configurationChanged();
                    }
                    clearIssue('load');
                } catch (e) {
                    reportIssue('load', 'Could not read saved filters. Your last valid filters are unchanged. Check userscript storage and retry.');
                }
            } while (refreshAgain);
        }))();
        try { yield storageRefresh; } finally { storageRefresh = null; if (refreshAgain) void refreshConfiguration(); }
    });

    // editor.mjs
    // Keep native textarea layout bounded while retaining the complete unsaved draft.
    function createPagedEditor(editor, previous, next, label, bar) {
        let pages = [''], page = 0;
        const offset = () => pages.slice(0, page).reduce((sum, text) => sum + text.length + 1, 0);
        const getText = () => { pages[page] = editor.value; return pages.join('\n'); };
        function refresh() {
            bar.hidden = pages.length === 1;
            label.textContent = 'Page ' + (page + 1) + ' of ' + pages.length + '. Edits affect this page; Find, Save and Export use all pages.';
            previous.disabled = editor.disabled || page === 0;
            next.disabled = editor.disabled || page === pages.length - 1;
        }
        function show(start = 0, end = start) {
            editor.value = pages[page];
            editor.setSelectionRange(start, end);
            editor.scrollTop = 0;
            refresh();
        }
        function setText(text, caret = 0) {
            pages = []; let lines = [], size = 0;
            for (const line of text.split('\n')) {
                if (lines.length && (lines.length >= 1000 || size + line.length + 1 > 65536)) {
                    pages.push(lines.join('\n')); lines = []; size = 0;
                }
                lines.push(line); size += line.length + 1;
            }
            pages.push(lines.join('\n')); page = 0;
            while (page < pages.length - 1 && caret > pages[page].length) { caret -= pages[page].length + 1; page++; }
            show(caret);
        }
        function capture(event) {
            if (event && event.isComposing) return;
            if (editor.value.length > 65536 || editor.value.split('\n').length > 1000) {
                const caret = offset() + editor.selectionEnd;
                setText(getText(), caret);
            } else { pages[page] = editor.value; refresh(); }
        }
        editor.addEventListener('input', capture);
        editor.addEventListener('compositionend', capture);
        previous.addEventListener('click', () => { getText(); page = Math.max(0, page - 1); show(); editor.focus(); });
        next.addEventListener('click', () => { getText(); page = Math.min(pages.length - 1, page + 1); show(); editor.focus(); });
        function findNext(query) {
            const raw = getText(), text = raw.toLowerCase();
            const start = raw.slice(0, offset() + editor.selectionEnd).toLowerCase().length;
            query = query.toLowerCase();
            if (!query) return;
            let index = text.indexOf(query, start);
            if (index < 0) index = text.indexOf(query);
            if (index < 0) return;
            let end = index + query.length;
            if (raw.length !== text.length) {
                let original = 0, folded = 0, mappedStart = 0, mappedEnd = 0;
                for (const character of raw) {
                    const nextFolded = folded + character.toLowerCase().length;
                    if (folded <= index && index < nextFolded) mappedStart = original;
                    original += character.length;
                    if (folded < end && end <= nextFolded) { mappedEnd = original; break; }
                    folded = nextFolded;
                }
                index = mappedStart; end = mappedEnd;
            }
            const length = end - index;
            page = 0;
            while (page < pages.length - 1 && index > pages[page].length) { index -= pages[page].length + 1; page++; }
            show(index, index + length); editor.focus();
            editor.scrollTop = editor.value.slice(0, index).split('\n').length * parseFloat(getComputedStyle(editor).lineHeight);
        }
        return { getText, setText, findNext, refresh };
    }

    function setupTabs(tabList, find, busy, onChange) {
        const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
        function select(tab, focus) {
            for (const item of tabs) {
                const selected = item === tab;
                item.setAttribute('aria-selected', String(selected));
                item.tabIndex = selected ? 0 : -1;
                find(item.getAttribute('aria-controls')).hidden = !selected;
            }
            if (onChange) onChange();
            if (focus) tab.focus();
        }
        for (const tab of tabs) tab.addEventListener('click', () => select(tab));
        tabList.addEventListener('keydown', event => {
            const index = tabs.indexOf(event.target);
            if (index < 0 || busy()) return;
            const last = tabs.length - 1;
            const next = { ArrowLeft: index === 0 ? last : index - 1,
                ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last };
            if (tabList.getAttribute('aria-orientation') === 'vertical') {
                next.ArrowUp = next.ArrowLeft;
                next.ArrowDown = next.ArrowRight;
            }
            if (!Object.prototype.hasOwnProperty.call(next, event.key)) return;
            event.preventDefault();
            select(tabs[next[event.key]], true);
        });
        return select;
    }

    // reddit.mjs
    const redditPostCard = 'div[data-testid="post-container"], shreddit-post, .thing.link';
    const postSelector = 'article, ' + redditPostCard;
    const textAreas = '[slot="text-body"], [data-testid="post-text-container"], .usertext-body, .md';
    const interfaceText = '[data-reddit-filter-ui], button, [role="button"], time, .score, .midcol, .rank, .buttons, .live-timestamp, a[data-click-id="comments"], a.bylink, a.comments, [data-testid="post-vote-container"], [data-testid="comment-count"], [slot="comment-count"]';

    function safePostURL(value) {
        if (!value) return '';
        try {
            const url = new URL(value, location.href);
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
            if (url.hostname !== 'reddit.com' && !url.hostname.endsWith('.reddit.com')) return '';
            if (!/\/comments\/[a-z0-9]+(?:\/|$)/i.test(url.pathname)) return '';
            url.search = ''; url.hash = '';
            return url.href;
        } catch (e) { return ''; }
    }

    function platformPostID(node) {
        for (const value of [node.getAttribute('data-fullname'), node.id, node.getAttribute('name')]) {
            const match = (value || '').match(/^t3_([a-z0-9]+)$/i);
            if (match) return match[1].toLowerCase();
        }
        return '';
    }

    function postMetadata(post) {
        if (post.matches('shreddit-post, .thing.link, [data-testid="post-container"]')) return post;
        const ownID = platformPostID(post);
        const candidates = [...post.querySelectorAll('shreddit-post')].filter(node => !node.closest(textAreas));
        return (ownID ? candidates.find(node => platformPostID(node) === ownID) : candidates[0]) || post;
    }

    function getPostIdentity(post, metadata = postMetadata(post)) {
        for (const node of [post, metadata]) {
            const id = platformPostID(node);
            if (id) return { id };
        }
        for (const value of [metadata.getAttribute('permalink'), metadata.getAttribute('content-href')]) {
            const url = safePostURL(value), match = url && new URL(url).pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i);
            if (match) return { id: match[1].toLowerCase() };
        }
        for (const link of post.querySelectorAll('a[data-click-id="comments"], a.bylink, a.comments')) {
            if (link.closest(textAreas)) continue;
            const url = safePostURL(link.getAttribute('href')), match = url && new URL(url).pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i);
            if (match) return { id: match[1].toLowerCase() };
        }
        return null;
    }

    function getPostLink(post, identity = getPostIdentity(post), metadata = postMetadata(post)) {
        const candidates = [metadata.getAttribute('permalink'), metadata.getAttribute('content-href')];
        for (const link of post.querySelectorAll('a[data-click-id="comments"], a.bylink, a.comments')) if (!link.closest(textAreas)) candidates.push(link.getAttribute('href'));
        for (const value of candidates) {
            const url = safePostURL(value);
            const match = url && new URL(url).pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i);
            if (url && (!identity || (match && match[1].toLowerCase() === identity.id))) return url;
        }
        return identity ? 'https://' + (location.hostname === 'old.reddit.com' ? 'old.reddit.com' : 'www.reddit.com') + '/comments/' + identity.id + '/' : '';
    }

    function getSubreddit(post, metadata = postMetadata(post)) {
        const prefixed = (metadata.getAttribute('subreddit-prefixed-name') || metadata.getAttribute('data-subreddit-prefixed') || '').trim().toLowerCase();
        if (prefixed.startsWith('u/') || /^(user|profile)$/i.test(metadata.getAttribute('subreddit-type') || metadata.getAttribute('data-subreddit-type') || '')) return '';
        const name = redditName(prefixed.replace(/^r\//, ''), false) || redditName(metadata.getAttribute('subreddit-name') || metadata.getAttribute('data-subreddit'), false);
        if (name) return name;
        for (const link of post.querySelectorAll('a[data-click-id="subreddit"], .tagline a.subreddit, [slot="credit-bar"] a[href]')) {
            if (!postCreditLink(link, metadata)) continue;
            const match = redditPath(link.getAttribute('href')).match(/^\/r\/([^/]+)\/?$/i);
            if (match && redditName(match[1], false)) return redditName(match[1], false);
        }
        const permalink = redditPath(metadata.getAttribute('permalink')).match(/^\/r\/([^/]+)\/comments\//i);
        return permalink ? redditName(permalink[1], false) : '';
    }

    function redditPath(value) {
        if (!value) return '';
        try {
            const url = new URL(value, location.href);
            if (!/^https?:$/.test(url.protocol) || url.username || url.password || !/^(?:(?:www|old|new)\.)?reddit\.com$/.test(url.hostname)) return '';
            return decodeURIComponent(url.pathname);
        } catch (e) { return ''; }
    }

    function postCreditLink(link, metadata) {
        if (link.closest(textAreas + ', shreddit-comment, .thing.comment, shreddit-crosspost, [slot="crosspost"]')) return false;
        const card = link.closest('shreddit-post, .thing.link, [data-testid="post-container"]');
        return !card || card === metadata;
    }

    function getAuthor(post, metadata = postMetadata(post)) {
        for (const value of [metadata.getAttribute('author'), metadata.getAttribute('data-author')]) {
            const name = redditName((value || '').trim().replace(/^(?:u|user)\//i, ''), true);
            if (name) return name;
        }
        for (const link of post.querySelectorAll('.tagline a.author, a[data-testid="post_author_link"], a[data-click-id="user"], a[slot="authorName"], [slot="credit-bar"] a[href]')) {
            if (!postCreditLink(link, metadata)) continue;
            const match = redditPath(link.getAttribute('href')).match(/^\/(?:u|user)\/([^/]+)\/?$/i);
            if (match && redditName(match[1], true)) return redditName(match[1], true);
        }
        return '';
    }

    function isPostImage(img){
      if(img.closest('[data-reddit-filter-ui],header,[slot="credit-bar"],.tagline,[data-testid="post_author_link"],a[href*="/user/"],a[href*="/avatar/"],shreddit-player,video')||/avatar|icon|snoo/i.test(img.className||'')||img.getAttribute('aria-hidden')==='true'||img.getAttribute('role')==='presentation')return false;
      // Unloaded and broken placeholders can render as a tiny alt-text line.
      const w=img.naturalWidth||0,h=img.naturalHeight||0;
      return !(w>0&&h>0&&(w<60||h<40));
    }
    function externalAddress(value) { return webAddress(value, 'reddit.com'); }
    function getPostEvidence(post, metadata) {
        const descriptions = [], addresses = [], extras = [];
        const articleLinks = 'a[data-click-id="body"], a[slot="full-post-link"], a.title, a.thumbnail, a[slot="post-media-container"], [slot="post-media-container"] a[href]';
        const excluded = interfaceText + ', header, [slot="credit-bar"], .tagline, [data-testid="post_author_link"], a[href*="/user/"], a[href*="/avatar/"]';
        for (const node of post.querySelectorAll('img[alt], a[title], video[title]')) {
            if (node.closest(excluded) || (node.tagName === 'IMG' && !isPostImage(node))) continue;
            if (node.tagName === 'A' && !node.matches(articleLinks) && !node.closest(textAreas)) continue;
            const text = (node.getAttribute(node.tagName === 'IMG' ? 'alt' : 'title') || '').trim();
            if (text) (node.tagName === 'IMG' ? descriptions : extras).push(text);
        }
        const urls = [metadata.getAttribute('content-href')];
        for (const link of post.querySelectorAll(articleLinks + ', ' + textAreas.split(', ').map(s => s + ' a[href]').join(', ')))
            if (!link.closest(excluded)) urls.push(link.getAttribute('href'));
        const slugs = [];
        for (const value of new Set(urls)) {
            if (!value) continue;
            const link = externalAddress(value);
            if (link) { addresses.push(link.address); slugs.push(link.slug); }
        }
        return { descriptions, addresses, extras: extras.concat(descriptions, slugs) };
    }
    function getPostData(post, includeBody = true) {
        const metadata = postMetadata(post), identity = getPostIdentity(post, metadata);
        const title = getPostTitle(post, metadata), evidence = getPostEvidence(post, metadata);
        const bodies = [];
        if (includeBody) {
            for (const node of post.querySelectorAll(textAreas)) {
                if (node.parentElement && node.parentElement.closest(textAreas)) continue;
                if (!node.closest(interfaceText)) {
                    const body = getPostText(node).trim();
                    if (body) bodies.push(body);
                }
            }
        }
        const content = getPostText(post), subreddit = getSubreddit(post, metadata), author = getAuthor(post, metadata);
        return {title, content, extras: evidence.extras, identity, subreddit, author,
            url: getPostLink(post, identity, metadata),
            fields: { title: [title], body: bodies, url: evidence.addresses, alt: evidence.descriptions,
                subreddit: subreddit ? [subreddit] : [], author: author ? [author] : [] }};
    }
    function getPostText(post) {
        const parts = [];
        function visit(node) {
            if (node.nodeType === 3) { parts.push(node.data); return; }
            if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE)$/.test(node.tagName) || node.matches(interfaceText)) return;
            // Separate block text without breaking words split by inline formatting.
            const boundary = /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|DD|DIV|DL|DT|FIGCAPTION|FIGURE|FOOTER|H[1-6]|HEADER|HR|LI|MAIN|NAV|OL|P|PRE|SECTION|TABLE|TD|TH|TR|UL)$/.test(node.tagName);
            if (boundary) parts.push(' ');
            for (const child of node.childNodes) visit(child);
            if (boundary) parts.push(' ');
        }
        visit(post);
        return parts.join('');
    }

    function getPostTitle(post, metadata = postMetadata(post)) {
        const attribute = metadata.getAttribute('post-title');
        if (attribute && attribute.trim()) return attribute.trim();
        for (const selector of ['[slot="title"]', 'span[data-testid="post-title"]', 'a.title',
            'h1, h2, h3, h4, h5, h6', 'a[data-click-id="body"]', 'div[data-adclicklocation="title"]']) {
            const element = Array.from(post.querySelectorAll(selector)).find(node => !node.closest(textAreas + ', ' + interfaceText));
            if (element && element.textContent.trim()) {
                const text = element.textContent.trim();
                return selector === 'a[data-click-id="body"]' ? text.split('\n')[0].trim() : text;
            }
        }
        return '';
    }

    function findPost(node) {
        const element = node.nodeType === 1 ? node : node.parentElement;
        if (!element || element.closest('[data-reddit-filter-ui]')) return null;
        let post = element.closest(postSelector);
        // Reddit can wrap one shreddit-post in an article: process the outer card once.
        for (let parent = post && post.parentElement && post.parentElement.closest(postSelector);
            parent; parent = post.parentElement && post.parentElement.closest(postSelector)) post = parent;
        return post;
    }

    function isPostDetailPage() {
        return /^\/(?:(?:r|user|u)\/[^/]+\/)?comments\/[a-z0-9]+(?:\/|$)/i.test(location.pathname);
    }

    // quick-actions.mjs
    let manageFilters;

    const postTextSurface = textAreas + ', [slot="title"], [data-testid="post-title"], a.title, h1, h2, h3, h4, h5, h6';
    const postSurfaceLink = 'a.title, a.thumbnail, a[data-click-id="body"], a[data-testid="post-title"], [data-testid="post-title"] a, a[slot="title"], [slot="title"] a, a[slot="full-post-link"], a[slot="post-media-container"], [slot="post-media-container"] a';
    const nativeContextControls = interfaceText + ', input, textarea, select, video, audio, [role="textbox"], shreddit-comment, .thing.comment';
    let quickMenu = null, quickAnchor = null, quickFeedback = null;

    function selectedKeyword(post, target, selection) {
        if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return '';
        const range = selection.getRangeAt(0);
        const surfaceAt = node => {
            const element = node.nodeType === 1 ? node : node.parentElement;
            if (!element) return null;
            const control = element.closest(interfaceText + ', .tagline, [slot="credit-bar"], shreddit-comment, .thing.comment');
            if (control && !control.matches(postSurfaceLink)) return null;
            return element.closest(postTextSurface);
        };
        const surface = surfaceAt(range.startContainer);
        if (!surface || !post.contains(surface) || !surface.contains(target) || surface !== surfaceAt(range.endContainer)) return '';
        const term = selection.toString().trim().replace(/\s+/g, ' ').toLowerCase();
        return term.length <= 10000 ? term : '';
    }

    function quickTargets(subreddit, author, keyword) {
        const targets = [];
        if (typeof keyword === 'string' && keyword) targets.push({ term: keyword, label: '“' + (keyword.length > 80 ? keyword.slice(0, 79) + '…' : keyword) + '”', block: 'blocklist', allow: 'whitelist' });
        if (subreddit) targets.push({ term: subreddit, label: 'r/' + subreddit, block: 'subreddits', allow: 'allowSubreddits' });
        if (author) targets.push({ term: author, label: 'u/' + author, block: 'users', allow: 'allowUsers' });
        return targets;
    }

    function quickPostTargets(post, keyword) {
        if (!post || (!postMetadata(post).matches(redditPostCard) && !getPostIdentity(post))) return [];
        return quickTargets(getSubreddit(post), getAuthor(post), keyword);
    }

    function closeQuickMenu(restoreFocus) {
        if (!quickMenu) return;
        quickMenu.remove();
        if (restoreFocus && quickAnchor && quickAnchor.isConnected) quickAnchor.focus({ preventScroll: true });
        quickMenu = quickAnchor = null;
    }

    function showQuickFeedback(message, undo) {
        const parent = dialogElement && dialogElement.open ? dialogElement : document.body;
        if (!quickFeedback || quickFeedback.parentNode !== parent) {
            quickFeedback = uiNode('div', 'raf-quick-feedback');
            quickFeedback.dataset.rafTheme = currentTheme();
            quickFeedback.dataset.redditFilterUi = 'true';
            parent.append(quickFeedback);
        }
        const container = quickFeedback, entry = uiNode('div'), status = uiNode('span', '', message);
        status.setAttribute('role', 'status');
        entry.append(status);
        if (undo) {
            const button = uiNode('button', '', 'Undo');
            button.type = 'button';
            button.addEventListener('click', () => { button.disabled = true; undo(); expire(); });
            entry.append(button);
        }
        function expire() {
            entry.remove();
            if (!container.childElementCount) { container.remove(); if (quickFeedback === container) quickFeedback = null; }
        }
        let timer;
        const schedule = () => { clearTimeout(timer); timer = setTimeout(expire, 12000); };
        const pause = () => clearTimeout(timer);
        for (const event of ['mouseenter', 'focusin']) entry.addEventListener(event, pause);
        for (const event of ['mouseleave', 'focusout']) entry.addEventListener(event, schedule);
        container.append(entry);
        schedule();
    }

    function openQuickMenu(targets, x, y, anchor) {
        closeQuickMenu(false);
        const menu = quickMenu = uiNode('div', 'raf-quick-menu');
        menu.dataset.rafTheme = currentTheme();
        quickAnchor = anchor;
        menu.dataset.redditFilterUi = 'true';
        menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', 'Reddit filters');
        function action(label, handler) {
            const button = uiNode('button', '', label);
            button.type = 'button';
            button.addEventListener('click', () => { closeQuickMenu(false); handler(); });
            menu.append(button);
        }
        for (const item of targets) {
            for (const list of [item.block, item.allow]) {
                const allow = list === item.allow;
                const term = item.term;
                const present = hasFilter(list, term);
                const label = present ? (allow ? 'Remove from allowlist: ' : 'Unblock ') : (allow ? 'Allow ' : 'Block ');
                action(label + item.label, () => {
                    editFilter(list, term, !present).then(id => {
                        if (!id) { showQuickFeedback('This filter already changed. Open the menu again.'); return; }
                        const message = present ? (allow ? 'Removed from allowlist: ' : 'Unblocked ') : (allow ? 'Allowed ' : 'Blocked ');
                        showQuickFeedback(message + item.label, () => {
                            undoFilter(id).then(undone => {
                                showQuickFeedback(undone ? 'Undid filter change.' : 'This filter changed again. Undo skipped.');
                            }).catch(error => showQuickFeedback(error.message));
                        });
                    }).catch(error => showQuickFeedback(error.message));
                });
            }
        }
        if (!dialogElement) action('Manage filters', manageFilters);
        (dialogElement && dialogElement.open ? dialogElement : document.body).append(menu);
        const rect = menu.getBoundingClientRect();
        menu.style.left = Math.max(8, Math.min(x, innerWidth - rect.width - 8)) + 'px';
        menu.style.top = Math.max(8, Math.min(y, innerHeight - rect.height - 8)) + 'px';
        menu.firstElementChild.focus({ preventScroll: true });
    }

    function setupQuickFilters(open) {
        manageFilters = open;
        document.addEventListener('contextmenu', event => {
            closeQuickMenu(false);
            const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
            const target = path.find(node => node.nodeType === 1 && node.isConnected);
            if (!target || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
            if (path.some(node => node.nodeType === 1 && (node.isContentEditable ||
                (node.matches(nativeContextControls) && !node.matches(postSurfaceLink))))) return;
            const post = path.reduce((found, node) => found || (node.nodeType === 1 && findPost(node)), null);
            if (!post) return;
            const keyword = selectedKeyword(post, target, window.getSelection());
            const link = path.find(node => node.nodeType === 1 && node.matches('a[href]'));
            if (!keyword && link && !link.matches(postSurfaceLink)) return;
            const targets = quickPostTargets(post, keyword);
            if (!targets.length) return;
            event.preventDefault();
            event.stopPropagation();
            const rect = target.getBoundingClientRect();
            openQuickMenu(targets, event.clientX || rect.left, event.clientY || rect.bottom, document.activeElement);
        }, true);
        document.addEventListener('pointerdown', event => {
            if (quickMenu && !quickMenu.contains(event.target)) closeQuickMenu(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && quickMenu) { event.preventDefault(); event.stopPropagation(); closeQuickMenu(true); }
            if (event.defaultPrevented || event.key !== 'F10' || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
            const target = event.target;
            if (!target || target.nodeType !== 1 || target.isContentEditable || target.closest('input, textarea, select, [role="textbox"], shreddit-comment, .thing.comment')) return;
            const post = findPost(target);
            const targets = quickPostTargets(post, post && selectedKeyword(post, target, window.getSelection()));
            if (!targets.length) return;
            event.preventDefault();
            const rect = target.getBoundingClientRect();
            openQuickMenu(targets, rect.left, rect.bottom, target);
        }, true);
        window.addEventListener('scroll', event => {
            if (quickMenu && event.target !== quickMenu) closeQuickMenu(false);
        }, { capture: true, passive: true });
        window.addEventListener('resize', () => closeQuickMenu(false));
    }

    // cache.mjs
    const cacheKey = 'rafaiBlockedCacheV1', cacheLimit = 5000, cacheAge = 30 * 86400000;
    const remembered = new Map(), pendingMemory = new Map();
    let prunePending = false, memoryTimer = null, memoryGeneration = 0, memoryWrites = Promise.resolve();

    function validMatch(hit) {
        if (!hit.regex) return typeof hit.trigger === 'string' && hit.trigger.length <= 5000;
        return hit.regex === true && !('trigger' in hit) && !('rule' in hit) &&
            typeof hit.ruleId === 'string' && /^[a-f0-9]{1,32}$/.test(hit.ruleId) &&
            Number.isSafeInteger(hit.index) && hit.index >= 0 && Number.isSafeInteger(hit.start) &&
            Number.isSafeInteger(hit.end) && hit.start >= 0 && hit.start < hit.end;
    }

    function validCacheEntries(value) {
        if (!value || value.version !== 1 || !Array.isArray(value.entries)) throw new Error('Invalid remembered decisions.');
        return value.entries.filter(entry => Array.isArray(entry) && typeof entry[0] === 'string' && /^[a-f0-9]{64}:[a-z0-9]+$/.test(entry[0]) && entry[1] && /^[a-f0-9]{64}$/.test(entry[1].fingerprint) && ['title', 'content', 'body', 'url', 'alt', 'subreddit', 'user', 'author'].includes(entry[1].source) && validMatch(entry[1]) && Number.isFinite(entry[1].at) && entry[1].at <= Date.now() && Date.now() - entry[1].at < cacheAge).sort((a, b) => a[1].at - b[1].at).slice(-cacheLimit);
    }

    const loadMemory = runAsync(function* () {
        if (!canRemember) { reportIssue('cache', 'Remembered blocks need a secure connection. Normal filtering still works; use HTTPS Reddit to enable memory.'); return; }
        try {
            const saved = yield GM.getValue(cacheKey, { version: 1, entries: [] });
            for (const [key, value] of validCacheEntries(saved)) remembered.set(key, value);
            // Purge legacy regex text even when this session has no new blocks.
            if (saved.entries.some(pair => pair && pair[1] && pair[1].regex && !validMatch(pair[1]))) {
                prunePending = true;
                yield flushMemory();
            }
        } catch (e) { reportIssue('cache', 'Remembered decisions could not be loaded. Normal filtering still works; clear remembered decisions in settings to rebuild them.'); }
    });

    function rememberBlock(key, value) {
        remembered.delete(key); remembered.set(key, value); pendingMemory.set(key, value);
        for (const map of [remembered, pendingMemory]) while (map.size > cacheLimit) map.delete(map.keys().next().value);
        if (memoryTimer === null) memoryTimer = setTimeout(() => void flushMemory(), 300);
    }

    function flushMemory() {
        clearTimeout(memoryTimer); memoryTimer = null;
        if (!pendingMemory.size && !prunePending) return memoryWrites;
        const additions = new Map(pendingMemory), generation = memoryGeneration; pendingMemory.clear();
        const operation = memoryWrites.then(runAsync(function* () {
            if (generation !== memoryGeneration) return;
            let merged;
            try { merged = new Map(validCacheEntries((yield GM.getValue(cacheKey, { version: 1, entries: [] })))); }
            catch (e) { if (prunePending) throw e; merged = new Map(); }
            for (const [key, value] of additions) merged.set(key, value);
            const entries = [...merged].sort((a, b) => a[1].at - b[1].at).slice(-cacheLimit);
            if (generation !== memoryGeneration) return;
            yield GM.setValue(cacheKey, { version: 1, entries });
            if (generation === memoryGeneration) prunePending = false;
            clearIssue('cache-save'); clearIssue('cache');
        }));
        memoryWrites = operation.catch(() => {
            if (generation !== memoryGeneration) return;
            for (const [key, value] of additions) if (!pendingMemory.has(key)) pendingMemory.set(key, value);
            while (pendingMemory.size > cacheLimit) pendingMemory.delete(pendingMemory.keys().next().value);
            reportIssue('cache-save', 'Remembered blocks could not be saved. Normal filtering still works; saving will be retried when more blocks are found or you leave the page.');
        });
        return memoryWrites;
    }

    const clearMemory = runAsync(function* () {
        memoryGeneration++; clearTimeout(memoryTimer); memoryTimer = null; pendingMemory.clear(); remembered.clear();
        const operation = memoryWrites.then(() => GM.setValue(cacheKey, { version: 1, entries: [] }));
        memoryWrites = operation.catch(() => {});
        yield operation;
        prunePending = false;
        clearIssue('cache'); clearIssue('cache-save');
    });

    function rememberedCount() {
        return remembered.size;
    }

    // Session history is separate. Persist only the decision and offsets, never post bodies.
    function resolveDecision(key, hash, evaluate, data) {
        if (!key) return evaluate();
        const cached = remembered.get(key);
        if (cached && cached.fingerprint === hash && Date.now() - cached.at < cacheAge) {
            if (!cached.regex) {
                const { source, trigger, rule, start, end, scoped, index, extra } = cached;
                return { source, trigger, rule, start, end, scoped, index, extra };
            }
            const restored = restoreRegexDecision(cached, data);
            if (restored) return restored;
        }
        const decision = evaluate();
        if (decision && typeof decision.then === 'function') {
            const generation = memoryGeneration;
            return decision.then(result => generation === memoryGeneration ? rememberResult(key, hash, result) : result);
        }
        return rememberResult(key, hash, decision);
    }

    function rememberResult(key, hash, decision) {
        if (!decision) return decision;
        const { source, index, start, end, ruleId } = decision;
        const stored = decision.regex ? { regex: true, ruleId, source, index, start, end } : decision;
        if (validMatch(stored)) rememberBlock(key, Object.assign({ fingerprint: hash }, stored, { at: Date.now() }));
        return decision;
    }

    // loader-guard.mjs
    let pausedLoader = null, resumeTimer = 0, nextPause = 0, guardFrame = 0;
    function releaseLoader() {
        if (pausedLoader) pausedLoader.classList.remove('raf-load-paused');
        pausedLoader = null;
        clearTimeout(resumeTimer);
    }
    function checkLoader() {
        guardFrame = 0;
        if (pausedLoader || Date.now() < nextPause || isPostDetailPage()) return;
        for (const feed of document.querySelectorAll('shreddit-feed')) {
            const marker = Array.from(feed.children).reverse().find(n => n.hasAttribute('method') || n.getAttribute('slot') === 'loader');
            if (!marker || marker.getBoundingClientRect().top > innerHeight + 48) continue;
            const cards = feed.querySelectorAll(postSelector);
            if (!cards.length || Array.from(cards).some(node => !findPost(node) || !findPost(node).classList.contains('raf-filtered'))) continue;
            pausedLoader = marker;
            marker.classList.add('raf-load-paused');
            const resume = () => {
                if (document.hidden || (dialogElement && dialogElement.open)) { resumeTimer = setTimeout(resume, 2000); return; }
                releaseLoader();
                nextPause = Date.now() + 2000;
            };
            resumeTimer = setTimeout(resume, 2000);
            break;
        }
    }
    function scheduleGuard() {
        if (!guardFrame) guardFrame = requestAnimationFrame(checkLoader);
    }

    // feed.mjs
    const pendingPosts = new Set(), blockedPosts = new Map(), postChanges = new WeakMap();
    let postStates = new WeakMap(), processing = false;

    function rescanFeed() {
        postStates = new WeakMap();
        if (document.body) collectPosts(document.body);
    }

    // Keep only the local excerpt in session history. Persistent entries use offsets, never body text.
    function historyEvidence(data, hit) {
        const raw = hit.scoped ? data.fields[hit.source][hit.index] :
            hit.extra !== undefined ? data.extras[hit.extra] : hit.source === 'user' ? data.author : data[hit.source];
        if (!raw) return null;
        const start = hit.start === undefined ? 0 : hit.start, end = hit.end === undefined ? raw.length : hit.end;
        if (!(Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < end && end <= raw.length)) return null;
        const matchedEnd = hit.regex ? Math.min(end, start + 500) : end;
        return {
            before: (start > 58 ? '…' : '') + raw.slice(Math.max(0, start - 58), start),
            match: raw.slice(start, matchedEnd),
            after: (matchedEnd < end ? '…' : '') + raw.slice(end, end + 58) + (end + 58 < raw.length ? '…' : '')
        };
    }

    function skipPostFiltering(post) {
        if (!isPostDetailPage()) return false;
        postStates.delete(post);
        if (post.classList.contains('raf-filtered')) post.classList.remove('raf-filtered');
        return true;
    }

    const processPost = runAsync(function* (post) {
        if (!post.isConnected) return;
        const epoch = ruleEpoch, changes = postChanges.get(post) || 0;
        yield contextReady;
        if (!post.isConnected || skipPostFiltering(post)) return;
        if (epoch !== ruleEpoch) { queuePost(post); return; }
        if (!hasBlockRules) { post.classList.remove('raf-filtered'); return; }
        const data = getPostData(post, needsBody()), { title, content, subreddit, author, identity, url } = data;
        const signature = JSON.stringify([title, content, subreddit, author, data.fields, data.extras]), old = postStates.get(post);
        const key = identity ? 'post:' + identity.id : (old && old.key) || Symbol('post');
        if (old && old.signature === signature && old.key === key && old.url === url && old.epoch === epoch) {
            post.classList.toggle('raf-filtered', old.filtered); return;
        }
        const context = ruleContext, hash = canRemember && identity ? (yield fingerprint(signature)) : '';
        if (!post.isConnected || skipPostFiltering(post) || epoch !== ruleEpoch || changes !== (postChanges.get(post) || 0)) return;
        const memoryKey = identity && canRemember ? context + ':' + identity.id : '';
        const decision = yield resolveDecision(memoryKey, hash, () => filterDecision(data), data);
        if (!post.isConnected || skipPostFiltering(post) || epoch !== ruleEpoch || changes !== (postChanges.get(post) || 0)) return;
        const provisional = !identity;
        if (old && old.provisional && old.key !== key && old.signature === signature) blockedPosts.delete(old.key);
        if (decision) {
            blockedPosts.set(key, Object.assign({ title: title || '(Untitled)', url, subreddit, author, evidence: historyEvidence(data, decision) }, decision));
        }
        postStates.set(post, { signature, key, url, epoch, provisional, filtered: !!decision });
        post.classList.toggle('raf-filtered', !!decision);
        updateCounterSoon();
    });

    function queuePost(post) {
        if (!post || !post.isConnected || skipPostFiltering(post)) return;
        if (!hasBlockRules && !post.classList.contains('raf-filtered')) return;
        postChanges.set(post, (postChanges.get(post) || 0) + 1); pendingPosts.add(post);
        if (!processing) { processing = true; setTimeout(() => void processPostsBatch(), 0); }
    }

    function collectPosts(node) {
        if (node.nodeType !== 1 || node.closest('[data-reddit-filter-ui]')) return;
        if (isPostDetailPage()) {
            const hidden = '.raf-filtered';
            if (node.matches(hidden)) skipPostFiltering(node);
            node.querySelectorAll(hidden).forEach(skipPostFiltering);
            return;
        }
        queuePost(findPost(node)); node.querySelectorAll(postSelector).forEach(post => queuePost(findPost(post)));
    }

    const processPostsBatch = runAsync(function* () {
        const started = performance.now(); let count = 0;
        try {
            for (const post of pendingPosts) {
                pendingPosts.delete(post);
                try { yield processPost(post); } catch (error) { console.error('[Reddit Filter] Could not process a post:', error); }
                if (++count >= 50 || performance.now() - started > 8) break;
            }
        } finally {
            if (pendingPosts.size) setTimeout(() => void processPostsBatch(), 0);
            else { processing = false; scheduleGuard(); }
        }
    });

    function observePosts() {
        const observer = new MutationObserver(mutations => {
            for (const mutation of mutations) {
                const target = mutation.target.nodeType === 1 ? mutation.target : mutation.target.parentElement;
                if (!target || target.closest('[data-reddit-filter-ui]')) continue;
                if (mutation.attributeName === 'data-theme') {
                    if (target === document.documentElement || target === document.body) refreshTheme();
                    continue;
                }
                if (mutation.attributeName === 'class') {
                    if (target === document.documentElement || target === document.body) refreshTheme();
                    const cached = postStates.get(target);
                    if (cached && target.classList.contains('raf-filtered') !== cached.filtered) queuePost(target);
                    else {
                        // Recheck only class changes that can alter evidence or card membership.
                        const relevant = value => (value || '').split(/\s+/).filter(name =>
                            /^(md|usertext-body|title|thumbnail|link|thing|tagline|author|subreddit|bylink|comments|score|midcol|rank|buttons|live-timestamp)$|avatar|icon|snoo/i.test(name)).sort().join(' ');
                        if (relevant(mutation.oldValue) !== relevant(target.getAttribute('class'))) {
                            if (cached && !target.matches(postSelector)) {
                                postStates.delete(target);
                                target.classList.remove('raf-filtered');
                            }
                            queuePost(findPost(target));
                        }
                    }
                    continue;
                }
                if (target.closest(interfaceText)) continue;
                queuePost(findPost(target));
                for (const node of mutation.addedNodes) collectPosts(node);
            }
        });
        observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true,
            attributeFilter: ['post-title', 'author', 'data-author', 'subreddit-prefixed-name', 'subreddit-name', 'data-subreddit-prefixed', 'data-subreddit', 'permalink', 'content-href', 'href', 'id', 'data-fullname', 'name', 'slot', 'data-testid', 'class', 'data-theme', 'role', 'aria-hidden', 'data-click-id', 'src', 'srcset', 'alt', 'title', 'poster', 'subreddit-type', 'data-subreddit-type'] });
        return observer;
    }

    // history.mjs
    const historyPageSize = 100;

    function createHistoryView(dialog, find, busy) {
        let page = 0;
        function render() {
            if (dialogElement !== dialog) return;
            const query = find('raf-history-search').value.trim().toLowerCase();
            const rows = [...blockedPosts.values()].reverse().filter(row => !query || [row.title, row.subreddit, row.author, row.source, row.trigger, row.rule, row.evidence && row.evidence.match].join(' ').toLowerCase().includes(query));
            const pages = Math.max(1, Math.ceil(rows.length / historyPageSize)); page = Math.min(page, pages - 1);
            const fragment = document.createDocumentFragment();
            for (const row of rows.slice(page * historyPageSize, (page + 1) * historyPageSize)) {
                const item = uiNode('li'), url = safePostURL(row.url), title = uiNode(url ? 'a' : 'span', '', row.title);
                if (url) { title.href = url; title.target = '_blank'; title.rel = 'noopener noreferrer'; }
                const label = fieldLabels[row.source] || (row.source === 'author' ? 'Author' : row.source);
                const reason = row.regex ? 'Regex · ' + row.rule : (row.rule || row.trigger);
                item.append(title, uiNode('p', 'raf-help', (row.subreddit ? 'r/' + row.subreddit + ' · ' : '') +
                    label + (row.scoped && !row.regex ? ' rule' : '') + ' · “' + reason + '”'));
                if (row.evidence) {
                    const snippet = uiNode('p', 'raf-evidence');
                    snippet.append(row.evidence.before, uiNode('mark', '', row.evidence.match), row.evidence.after);
                    item.append(snippet);
                }
                const targets = quickTargets(row.subreddit, row.author, row.scoped ? null : row.rule);
                if (targets.length) {
                    const button = uiNode('button', '', 'Post filters');
                    button.type = 'button';
                    button.addEventListener('click', () => {
                        const rect = button.getBoundingClientRect();
                        openQuickMenu(targets, rect.left, rect.bottom, button);
                    });
                    item.append(button);
                }
                fragment.append(item);
            }
            if (!rows.length) fragment.append(uiNode('li', 'raf-help', query ? 'No blocked posts match this search.' : 'No posts blocked yet. New blocks will appear here.'));
            find('raf-history').replaceChildren(fragment);
            find('raf-history-heading').textContent = 'Search blocked posts (' + blockedPosts.size.toLocaleString() + ')';
            find('raf-page').textContent = 'Matching posts: ' + rows.length.toLocaleString() + ' · Page ' + (page + 1) + ' of ' + pages;
            find('raf-previous').disabled = busy() || page === 0; find('raf-next').disabled = busy() || page + 1 >= pages;
        }
        find('raf-history-search').addEventListener('input', () => { page = 0; render(); });
        find('raf-previous').addEventListener('click', () => { page--; render(); });
        find('raf-next').addEventListener('click', () => { page++; render(); });
        return render;
    }

    // ../content-manager-shared/preview.mjs
    function createPatternPreview(onResult) {
        let previewToken = 0, pending = null;
        function cancel() {
            previewToken++;
            if (pending) pending.close();
            pending = null;
        }
        function run(rules, fields, result) {
            const token = previewToken;
            const regexRules = orderedRegexRules(rules);
            if (!regexRules.length) {
                result.dataset.blocked = 'false';
                result.dataset.error = 'false';
                result.textContent = 'No rule matches this sample.';
                return;
            }
            result.dataset.blocked = 'false';
            result.dataset.error = 'false';
            result.textContent = 'Checking regular expressions…';
            const queue = pending = patternQueue(regexRules, 750);
            queue.run(fields).then(answer => {
                if (token !== previewToken) return;
                queue.close();
                pending = null;
                if (!result.isConnected) return;
                if (answer.invalid && !answer.match) answer = answer.invalid;
                if (answer && answer.error) {
                    result.dataset.blocked = 'false';
                    result.dataset.error = 'true';
                    result.textContent = 'Could not test this rule. ' + answer.error +
                        (answer.rule ? ' “' + answer.rule.pattern + '”' : '');
                    if (onResult) onResult();
                    return;
                }
                const match = answer && answer.match;
                result.dataset.blocked = String(Boolean(match && match.action === 'block'));
                result.dataset.error = 'false';
                result.textContent = match ? (match.action === 'allow' ? 'Allowed by regex “' : 'Blocked by regex “') +
                    match.pattern + '”.' : 'No rule matches this sample.';
                if (onResult) onResult();
            }).catch(error => {
                if (token !== previewToken || !result.isConnected) return;
                result.dataset.blocked = 'false';
                result.dataset.error = 'true';
                result.textContent = 'Could not test this rule. ' + error.message;
            });
        }
        return { run, cancel };
    }

    // preview.mjs
    function previewFields(value, field) {
        value = value.trim();
        if (field === 'subreddit') value = value.replace(/^r\//i, '').trim();
        if (field === 'author') value = value.replace(/^(?:u|user)\//i, '').trim();
        const text = value.toLowerCase();
        const fields = { title: [], body: [], url: [], alt: [], subreddit: [], author: [], any: [] };
        let general = field === 'subreddit' || field === 'author' ? '' : text;
        if (field === 'url' && /^[a-z][a-z0-9+.-]*:/i.test(value)) {
            const link = externalAddress(value);
            if (!link) return { fields, general: '', message: 'Only external web links are checked.' };
            fields.url = [link.address];
            fields.any = [link.address];
            general = link.slug;
        } else if (field === 'any') {
            fields.any = [value];
        } else {
            fields[field] = [value];
            fields.any = [value];
        }
        return { fields, general, message: null };
    }

    function createRulePreview(find, models, readLocalDraft, readRegexRules, readLegacy, onResult) {
        let previewSignature = '', previewBlock = [], previewWhite = [], previewLocal = {};
        let names;
        const { run, cancel } = createPatternPreview(onResult);
        function renderPreview() {
            cancel();
            const rawText = find('raf-preview').value, text = rawText.toLowerCase();
            const result = find('raf-preview-result');
            result.hidden = !text.trim();
            if (result.hidden) return;
            const signature = JSON.stringify([models.blocklist.getText(), models.whitelist.getText(), models.exceptions.getText(), models.fields.getText(),
                models.users.getText(), models.subreddits.getText(), readLegacy ? readLegacy() : []]);
            try {
                if (signature !== previewSignature) {
                    previewSignature = null;
                    const keywords = normalizeList(models.blocklist.getText().split('\n'));
                    previewBlock = compileRules(keywords);
                    const allowed = readAllowlist(models.whitelist.getText());
                    previewWhite = compileRules(normalizeList(allowed.whitelist));
                    const legacy = new Set(readLegacy ? readLegacy() : []);
                    names = {
                        author: { allow: new Set(allowed.allowUsers), block: new Set(readNames(models.users.getText(), true)) },
                        subreddit: { allow: new Set(allowed.allowSubreddits), block: new Set(readNames(models.subreddits.getText(), false)
                            .concat(keywords.filter(term => legacy.has(term)))) }
                    };
                    previewLocal = localRules(readLocalDraft(['fields', 'exceptions']));
                    previewSignature = signature;
                }
                const field = find('raf-preview-field').value;
                const preview = previewFields(rawText, field), fields = preview.fields, general = preview.general;
                if (preview.message) {
                    result.dataset.blocked = result.dataset.error = 'false';
                    result.textContent = preview.message;
                    return;
                }
                const name = names[field] && fields[field][0].toLowerCase();
                const nameHit = { rule: (field === 'author' ? 'u/' : 'r/') + name };
                const white = name && names[field].allow.has(name) ? nameHit :
                    matchBlock(field === 'subreddit' ? 'r/' + name : general, previewWhite);
                const block = white ? null : name && names[field].block.has(name) ? nameHit :
                    matchBlock(general, previewBlock, previewLocal.exceptions) || checkFields({fields}, previewLocal);
                if (white || block) {
                    result.dataset.blocked = String(!white && Boolean(block));
                    result.dataset.error = 'false';
                    result.textContent = white ? 'Allowed by “' + white.rule + '”.' : block ?
                        'Blocked by “' + block.rule + '”' + (block.scoped ? ' in this field.' : '.') : 'No rule matches this sample.';
                    return;
                }
                run(readRegexRules ? readRegexRules() : [], fields, result);
            } catch (e) {
                result.dataset.blocked = 'false';
                result.dataset.error = 'true';
                result.textContent = 'Could not test this rule. ' + e.message;
            }
        }
        renderPreview.cancel = cancel;
        return renderPreview;
    }

    // settings.mjs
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

    // styles.mjs
    const CSS = `
.raf-filtered{display:none!important}
.raf-load-paused{position:fixed!important;top:calc(100vh + 96px)!important;left:0!important;transform:none!important}

/* Shared colors stay local to the userscript, including controls rendered outside the dialog. */
.raf-dialog,.raf-notice,.raf-quick-menu,.raf-quick-feedback{
    --raf-bg:#fff;--raf-fg:#152e2c;--raf-muted:#506864;--raf-line:#d6e0dc;--raf-border:#819c92;
    --raf-soft:#f3f8f5;--raf-accent:#076e5a;--raf-on-accent:#fff;--raf-wash:#cce9dc;--raf-rail:#eaf5ef;
    --raf-danger:#ae392c;--raf-match:#fff0cf;--raf-on-match:#734411;--raf-sun:#f7cf83;
    --raf-far:#b8dfcd;--raf-mid:#81bda8;--raf-water:#0b534b;--raf-reeds:#083e38;--raf-bird:#15584f;
    color-scheme:light;color:var(--raf-fg);background:var(--raf-bg);border:1px solid var(--raf-line);
    font:15px/1.45 "Segoe UI Variable","Segoe UI",system-ui,sans-serif;box-shadow:0 18px 70px #0b233947;
    box-sizing:border-box;border-radius:15px;text-align:left
}
:is(.raf-dialog,.raf-notice,.raf-quick-menu,.raf-quick-feedback)[data-raf-theme="dark"]{
    --raf-bg:#151f25;--raf-fg:#f1f7f5;--raf-muted:#b4c7c8;--raf-line:#33494b;--raf-border:#688587;
    --raf-soft:#1e2c33;--raf-accent:#88e7c2;--raf-on-accent:#0c3530;--raf-wash:#214942;--raf-rail:#102b2e;
    --raf-danger:#ffb7ac;--raf-match:#46341c;--raf-on-match:#ffdb9e;--raf-sun:#b4dad9;
    --raf-far:#274654;--raf-mid:#2b5967;--raf-water:#093735;--raf-reeds:#082623;--raf-bird:#a5dacf;color-scheme:dark
}
.raf-dialog{width:min(1032px,calc(100% - 28px));height:min(728px,calc(100vh - 28px));height:min(728px,calc(100dvh - 28px));max-width:none;max-height:none;padding:0;margin:auto;overflow:hidden}
.raf-dialog::backdrop{background:#071e2c80}
.raf-dialog *{box-sizing:border-box}
.raf-dialog,.raf-quick-menu,.raf-quick-feedback{scrollbar-color:var(--raf-border) var(--raf-bg)}
.raf-body,.raf-rail,.raf-dialog textarea,.raf-actions .raf-status{scrollbar-width:thin}
.raf-rail{scrollbar-color:var(--raf-border) var(--raf-rail)}
.raf-dialog [hidden]{display:none!important}
.raf-shell{display:flex;height:100%;--raf-pad:clamp(22px,3vw,36px)}
.raf-workspace{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}
.raf-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:28px var(--raf-pad) 22px;scrollbar-gutter:stable}
.raf-dialog h2,.raf-dialog h3,.raf-dialog label{margin:0;color:var(--raf-fg);font:600 17px/1.35 "Segoe UI Variable","Segoe UI",system-ui,sans-serif}
.raf-dialog .raf-title{font-size:32px;letter-spacing:-.8px;font-weight:700;line-height:1.2;margin-bottom:16px}
.raf-dialog button,.raf-dialog input,.raf-dialog textarea,.raf-dialog select{
    min-height:42px;min-width:0;padding:8px 12px;border:1px solid var(--raf-border);border-radius:9px;
    background:var(--raf-bg);color:var(--raf-fg);font:inherit;caret-color:var(--raf-accent)
}
.raf-dialog button{display:inline-flex;align-items:center;justify-content:center;gap:10px;font-weight:600;line-height:1.3;cursor:pointer}
.raf-dialog button:hover:enabled{border-color:var(--raf-accent);background:var(--raf-soft);color:var(--raf-accent)}
.raf-dialog button:disabled{cursor:default;color:var(--raf-muted);background:var(--raf-soft);border-color:var(--raf-line)}
.raf-dialog button.raf-primary:enabled{background:var(--raf-accent);color:var(--raf-on-accent);border-color:transparent}
.raf-dialog button.raf-primary:enabled:hover{filter:brightness(1.08)}
.raf-dialog input,.raf-dialog textarea{display:block;width:100%}
.raf-dialog textarea{height:clamp(132px,22vh,188px);min-height:94px;resize:vertical;font-size:16px;line-height:1.65;padding:11px 15px}
.raf-dialog input::placeholder,.raf-dialog textarea::placeholder{color:var(--raf-muted);opacity:1}
.raf-dialog select{max-width:100%;padding:6px 10px;min-height:38px}
.raf-dialog a{color:var(--raf-accent);text-underline-offset:3px}
.raf-dialog :focus-visible,.raf-notice:focus-visible,.raf-quick-menu button:focus-visible,.raf-quick-feedback button:focus-visible{outline:3px solid var(--raf-accent);outline-offset:2px}
.raf-dialog ::selection{background:var(--raf-accent);color:var(--raf-on-accent)}

/* Main sections and filter lists have separate tab stops. */
.raf-rail{background:var(--raf-rail);width:238px;flex:none;display:flex;flex-direction:column;padding:30px 15px 0;overflow:auto}
.raf-dialog #raf-heading{display:flex;align-items:center;gap:10px;padding:0 3px;font-size:17px;line-height:1.24;font-weight:700;letter-spacing:-.45px;outline:none}
.raf-dialog #raf-heading svg{flex:none}
.raf-nav{display:flex;flex-direction:column;gap:6px;margin:32px 0 12px}
.raf-dialog .raf-nav button{min-height:48px;justify-content:flex-start;gap:11px;padding:10px 12px;border:none;background:transparent;text-align:left}
.raf-dialog .raf-nav svg{flex:none;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.raf-dialog .raf-nav button[aria-selected="true"]{background:var(--raf-wash);color:var(--raf-accent)}
@media(forced-colors:active){.raf-dialog .raf-nav button[aria-selected="true"]{border:2px solid Highlight}}
.raf-lake{width:calc(100% + 30px);margin:auto -15px 0;display:block;flex:none}
.raf-row,.raf-find,.raf-pager,.raf-field-title,.raf-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
.raf-field-title,.raf-pager,.raf-actions{justify-content:space-between}
.raf-dialog #raf-filter-tabs{gap:2px;border-bottom:1px solid var(--raf-line);margin:0 0 20px}
.raf-dialog #raf-filter-tabs button{background:none;border:0;border-bottom:3px solid transparent;border-radius:0;color:var(--raf-muted);padding:8px 9px 11px;font-size:14px}
.raf-dialog #raf-filter-tabs button:hover:enabled,.raf-dialog #raf-filter-tabs button[aria-selected="true"]{color:var(--raf-accent)}
.raf-dialog #raf-filter-tabs button[aria-selected="true"]{border-color:var(--raf-accent)}
.raf-dialog #raf-filter-tabs button:focus-visible{outline-offset:-3px}
.raf-editor{min-width:0}
.raf-editor label{display:flex;align-items:center;gap:8px}
.raf-editor label::before{content:"−";display:grid;place-items:center;border:2px solid currentColor;box-sizing:border-box;border-radius:50%;width:19px;height:19px;font:700 15px/1 Arial,sans-serif;color:var(--raf-danger)}
.raf-editor :is(label[for="raf-whitelist"],label[for="raf-exceptions"])::before{content:"✓";color:var(--raf-accent);font-size:12px}
.raf-help,.raf-status{font-size:14px;color:var(--raf-muted);margin:5px 0 12px;overflow-wrap:anywhere}
.raf-field-title .raf-help{margin:0;font-variant-numeric:tabular-nums}
.raf-dialog .raf-help code{font:inherit;font-weight:600;color:var(--raf-fg);background:transparent}
.raf-group{margin-top:20px;padding-top:16px;border-top:1px solid var(--raf-line)}
.raf-find{flex-wrap:nowrap;margin-top:10px}
.raf-find button,.raf-actions button{flex:none}
.raf-actions{flex:none;border-top:1px solid var(--raf-line);padding:16px var(--raf-pad)}
.raf-actions .raf-row{margin-left:auto;gap:6px}
.raf-actions button{padding-inline:18px}
.raf-dialog #raf-cancel{background:none;border-color:transparent}
.raf-status{margin:0;white-space:pre-line}
.raf-actions .raf-status{flex:1 1 140px;max-height:4.5em;overflow:auto}
.raf-actions .raf-status:empty{display:none}
.raf-dirty::before{content:"";display:inline-block;width:9px;height:9px;background:#cf871d;border-radius:50%;margin-right:8px}
.raf-result,.raf-info{padding:10px 13px;border-radius:9px;background:var(--raf-soft);color:var(--raf-accent);margin-top:9px}
.raf-result[data-blocked="true"]{background:var(--raf-match);color:var(--raf-on-match)}
.raf-info{margin:0 0 14px}
.raf-status[data-error="true"]{color:var(--raf-danger)}
.raf-history{list-style:none;padding:0;margin:10px 0}
.raf-history li{border-bottom:1px solid var(--raf-line);padding:15px 0;overflow-wrap:anywhere}
.raf-history p{margin:5px 0}
.raf-dialog #raf-history-search{margin-top:8px}
.raf-dialog mark{border-radius:3px;padding:0 2px;background:var(--raf-match);color:var(--raf-on-match);font-weight:700}
.raf-dialog .raf-evidence{white-space:pre-wrap;overflow-wrap:anywhere}
.raf-editor-pages{margin-top:8px}
.raf-editor-pages span{flex-basis:100%;order:-1}
.raf-regex-toolbar{justify-content:flex-start;margin:8px 0 2px}
.raf-regex-rules{margin-top:4px}
.raf-regex-rule{border:1px solid var(--raf-line);border-radius:11px;padding:14px;margin:12px 0;background:var(--raf-soft);display:grid;gap:10px}
.raf-regex-rule-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.raf-regex-number{font-size:15px;font-weight:700}
.raf-regex-rule label{display:grid;align-items:normal;gap:5px;font-size:13px;font-weight:600;color:var(--raf-muted)}
.raf-regex-rule label::before{display:none;content:none}
.raf-regex-rule .raf-regex-option{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--raf-fg)}
.raf-regex-option input[type="checkbox"]{width:17px;height:17px;min-height:0;padding:0;margin:0;accent-color:var(--raf-accent);flex:none}
.raf-regex-controls{display:grid;grid-template-columns:minmax(120px,1fr) minmax(150px,1fr);gap:10px;align-items:end}
.raf-regex-control{min-width:0}
.raf-regex-control select{width:100%;color:var(--raf-fg)}
.raf-dialog .raf-regex-rule textarea:not(.expanded){height:42px}
.raf-regex-pattern textarea{scroll-margin-block:10px;width:100%;min-height:42px;height:42px;padding:9px 12px;font:14px/1.5 Consolas,ui-monospace,monospace;resize:vertical;white-space:pre;overflow-x:auto}
.raf-regex-pattern textarea.expanded{min-height:96px;height:auto}
.raf-regex-remove{min-height:38px;padding:6px 12px;flex:none}
.raf-regex-empty{border:1px dashed var(--raf-border);border-radius:10px;padding:18px;text-align:left}

/* Post actions can also open from inside the modal. */
.raf-notice,.raf-quick-menu,.raf-quick-feedback{position:fixed;z-index:2147483647;max-width:min(390px,calc(100vw - 24px));overflow-wrap:anywhere;padding:12px 16px}
.raf-notice{bottom:16px;right:16px;cursor:pointer}
.raf-quick-menu{display:grid;gap:2px;padding:6px;max-height:calc(100vh - 16px);overflow:auto;overscroll-behavior:contain}
.raf-quick-menu button,.raf-quick-feedback button{display:block;min-height:36px;color:inherit;background:transparent;border:1px solid transparent;border-radius:8px;padding:7px 11px;cursor:pointer;font:inherit;text-align:left;overflow-wrap:anywhere;white-space:normal}
.raf-quick-menu button:hover:enabled,.raf-quick-feedback button:hover:enabled{background:var(--raf-wash);color:var(--raf-accent)}
.raf-quick-menu button:focus-visible,.raf-quick-feedback button:focus-visible{outline-offset:-3px}
.raf-quick-feedback{bottom:12px;left:12px;max-height:50vh;overflow:auto}
.raf-quick-feedback div{padding:4px}
.raf-quick-feedback button{display:inline-flex;font-weight:600;color:var(--raf-accent);margin-inline-start:6px}

/* Adapt to the dialog's own width, including a narrow window on a wide page. */
.raf-dialog{container-type:inline-size}
.raf-compact .raf-shell{flex-direction:column;--raf-pad:18px}
.raf-compact .raf-rail{width:100%;padding:13px var(--raf-pad) 10px;gap:9px;max-height:36%;overflow:auto}
.raf-compact #raf-heading{padding:0}
.raf-compact #raf-heading svg{width:30px;height:30px}
.raf-compact .raf-lake{display:none}
.raf-compact .raf-nav{margin:0;flex-direction:row;gap:4px;flex-wrap:wrap}
.raf-compact .raf-nav button{min-height:40px;padding:8px 12px;gap:7px}
.raf-compact .raf-body{padding-block:18px}
.raf-compact .raf-title{font-size:25px;margin-bottom:12px}
.raf-compact .raf-actions{padding-block:11px}
@container(max-width:940px){
    .raf-shell{--raf-pad:20px}
    .raf-rail{width:216px;padding-inline:12px}
    .raf-lake{margin-inline:-12px;width:calc(100% + 24px)}
    .raf-dialog #raf-heading{font-size:16px;gap:8px}
    .raf-dialog .raf-nav button{font-size:14px;padding-inline:10px}
    .raf-dialog #raf-filter-tabs button{padding-inline:6px}
}
@container(max-width:660px){
    .raf-dialog #raf-filter-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:15px}
    .raf-dialog #raf-filter-tabs button{padding:6px 2px;font-size:13px}
    .raf-dialog .raf-nav svg{display:none}
    .raf-dialog .raf-rail{padding-inline:12px}
    .raf-dialog .raf-nav{display:grid;grid-template-columns:auto auto auto}
    .raf-dialog .raf-nav button{font-size:13px;padding:7px 4px;justify-content:center;text-align:center}
    .raf-dialog .raf-actions button{padding:7px 11px}
    .raf-dialog .raf-body{scrollbar-gutter:auto}
    .raf-dialog .raf-shell{--raf-pad:14px}
    .raf-dialog .raf-find button{font-size:14px;padding-inline:9px}
    .raf-dialog .raf-help,.raf-dialog .raf-status{font-size:13px}
    .raf-dialog .raf-field-title{gap:6px}
    .raf-regex-controls{grid-template-columns:1fr}
}
@container(max-width:380px){
    .raf-dialog #raf-heading{font-size:15px;padding:0}
    .raf-dialog .raf-nav button,.raf-dialog #raf-filter-tabs button{font-size:12px;overflow-wrap:anywhere}
    .raf-dialog .raf-actions{gap:6px}
    .raf-dialog .raf-actions button{font-size:14px}
    .raf-dialog .raf-pager span{flex-basis:100%;order:-1}
}
@media(max-height:760px){
    .raf-dialog .raf-body{padding-block:16px}
    .raf-dialog .raf-actions{padding-block:10px}
    .raf-dialog .raf-title{font-size:25px;margin-bottom:10px}
    .raf-dialog textarea{height:clamp(100px,18vh,146px)}
    .raf-dialog .raf-group{margin-top:14px;padding-top:12px}
    .raf-dialog #raf-filter-tabs{margin-bottom:12px}
}
@media(max-height:550px){
    .raf-dialog .raf-lake,.raf-compact #raf-heading{display:none}
    .raf-compact .raf-rail{padding-block:5px}
    .raf-dialog .raf-actions{padding-block:6px}
    .raf-dialog .raf-actions .raf-status{max-height:3em}
}
@media(pointer:coarse){
    .raf-dialog button,.raf-dialog input,.raf-dialog select,.raf-quick-menu button{min-height:44px}
    .raf-dialog input,.raf-dialog select{font-size:16px}
}
`;

    // navigation.mjs
    // Changes in the visible feed are handled by observePosts. Only revisit the whole feed
    // when navigation changes filtering scope or a different configuration is applied.
    let route;
    function checkRoute() {
        const next = location.pathname + location.search;
        if (next === route) return;
        route = next;
        releaseLoader();
        if (document.body) collectPosts(document.body);
    }

    function watchNavigation() {
        route = location.pathname + location.search;
        for (const event of ['load', 'error']) document.addEventListener(event, e => {
            if (e.target && e.target.tagName === 'IMG') queuePost(findPost(e.target));
        }, true);
        window.addEventListener('popstate', checkRoute);
        window.addEventListener('pageshow', checkRoute);
        // Page-world pushState calls may not emit events into a userscript sandbox.
        setInterval(checkRoute, 500);
    }

    // startup.mjs
    function connect() {
        bindMenu(showConfig, () => blockedPosts.size, refreshPanel);
        watchIssues(changed => {
            if (changed) updateCounterSoon();
            refreshPanelStatus();
        });
        onSettingsSaved(refreshConfiguration);
        onConfigurationChange(() => {
            rescanFeed();
            if (dialogElement) dialogElement.dispatchEvent(new Event('raf-remote-settings'));
        });
    }

    const main = runAsync(function* () {
        if (!document.documentElement) yield new Promise(resolve => { const observer = new MutationObserver(() => { if (document.documentElement) { observer.disconnect(); resolve(); } }); observer.observe(document, { childList: true }); });
        const style = document.createElement('style'); style.dataset.redditFilter = 'true'; style.textContent = CSS;
        (document.head || document.documentElement).appendChild(style);
        yield refreshConfiguration(); yield loadMemory();
        if (!document.body) yield new Promise(resolve => { const observer = new MutationObserver(() => { if (document.body) { observer.disconnect(); resolve(); } }); observer.observe(document.documentElement, { childList: true, subtree: true }); });
        watchNavigation(); updateMenuEntry(); observePosts(); collectPosts(document.body); setupQuickFilters(showConfig);
        yield listenForEdits(refreshConfiguration);
        window.addEventListener('focus', () => void refreshConfiguration());
        const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
        if (typeof colorScheme.addEventListener === 'function') {
            colorScheme.addEventListener('change', refreshTheme);
        }
        window.addEventListener('pagehide', () => void flushMemory());
        document.addEventListener('visibilitychange', () => { if (document.hidden) void flushMemory(); else { checkRoute(); void refreshConfiguration(); } });
    });

    // entry.mjs
    connect();
    void loadCandidateWasm();
    main();
})();
