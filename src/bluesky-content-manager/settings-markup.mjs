const blueskyFilterEditors = [
    ['blocklist', 'block', 'Keywords', 'Block one word or phrase per line. Single words also match regular plurals.'],
    ['accounts', 'accounts', 'Accounts', 'Block one account per line. Enter a handle or a DID.'],
    ['allowlist', 'allow', 'Allowlist', 'Allow posts with matching words or phrases. Use @handle or a DID to allow an account. Add a backslash before a literal @ or did: prefix.'],
    ['exceptions', 'exceptions', 'Exceptions', 'Ignore a blocked word inside one phrase. Enter <code>crane | paper crane</code> to allow that phrase. Other matches still block the post.'],
    ['fields', 'fields', 'Specific fields', 'Block a phrase in one field. Use one rule per line. Try <code>body | spoilers</code> for post text, <code>title | race results</code> for a link preview, <code>url | example.com</code> for a link or <code>alt | orchid</code> for an image description.']
];

function blueskySettingsMarkup() {
    // Static markup only; all saved values and post text use value/textContent.
    return `
        <div class="bcm-shell">
            <div class="bcm-rail">
                <h2 id="bcm-title" tabindex="-1">
                    <svg aria-hidden="true" viewBox="0 0 40 40" width="40" height="40">
                        <rect width="40" height="40" rx="11" fill="#155c99"/>
                        <path fill="#fff" d="M8 10h24v13a6 6 0 0 1-6 6h-9l-6 4v-5a6 6 0 0 1-3-5Z"/>
                        <path d="M13 16h14m-11 4h8m-5 4h2" fill="none" stroke="#155c99" stroke-width="2.5" stroke-linecap="round"/>
                    </svg>
                    <span>Bluesky Content Manager</span>
                </h2>
                <div class="bcm-nav" id="bcm-settings-tabs" role="tablist" aria-label="Settings sections">
                    <button id="bcm-tab-filters" data-bcm-tab="filters" type="button" role="tab" aria-selected="true" aria-controls="bcm-panel-filters"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>Filters</button>
                    <button id="bcm-tab-ai" data-bcm-tab="ai" type="button" role="tab" aria-selected="false" aria-controls="bcm-panel-ai" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9Z"/></svg>AI filtering</button>
                    <button id="bcm-tab-history" data-bcm-tab="history" type="button" role="tab" aria-selected="false" aria-controls="bcm-panel-history" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5v5h5M3.4 10a9 9 0 1 1 1.2 7M12 7v5l3 2"/></svg>History</button>
                    <button id="bcm-tab-backup" data-bcm-tab="backup" type="button" role="tab" aria-selected="false" aria-controls="bcm-panel-backup" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Backups &amp; reset</button>
                </div>
                <svg class="bcm-peaks" aria-hidden="true" viewBox="0 0 240 216">
                    <circle cx="165" cy="68" r="36" fill="var(--bcm-sun)"/>
                    <path fill="var(--bcm-cloud)" d="M24 59a16 16 0 0 1 17-13 25 25 0 0 1 46 4 13 13 0 0 1 14 9Zm111 21a13 13 0 0 1 16-10 20 20 0 0 1 37 3 12 12 0 0 1 15 7Z"/>
                    <path fill="var(--bcm-far)" d="M0 133 60 77l47 46 26-24 19 13 41-27 47 33v98H0Z"/>
                    <path fill="var(--bcm-mid)" d="m0 100 51 36 31-18 14 6 21-24 64 58 59-36v94H0Z"/>
                    <path fill="var(--bcm-near)" d="m0 132 53 28 30-10 22 8 36-23 47-13 52-29v123H0Z"/>
                    <path fill="var(--bcm-ridge)" d="M0 156q42 3 89 30 36 21 80-1l21-9 15-5 35-22v67H0Z"/>
                </svg>
            </div>
            <div class="bcm-workspace">
            <div class="bcm-body">
                <p id="bcm-errors" class="bcm-status bcm-info" role="alert" data-error="true" hidden></p>
                <section id="bcm-panel-filters" role="tabpanel" aria-labelledby="bcm-tab-filters">
                    <h3 class="bcm-title">Filters</h3>
                    <div class="bcm-row bcm-list-tabs" role="tablist" id="bcm-filter-tabs" aria-label="Filter lists">
                        ${blueskyFilterEditors.map(([key, prefix, label], index) => `<button type="button" role="tab" id="bcm-filter-tab-${prefix}" aria-controls="bcm-filter-panel-${prefix}" aria-selected="${index === 0}" tabindex="${index ? -1 : 0}">${label}</button>`).join('')}
                        <button type="button" role="tab" id="bcm-filter-tab-regex" aria-controls="bcm-filter-panel-regex" aria-selected="false" tabindex="-1">Regex</button>
                    </div>
                    ${blueskyFilterEditors.map(([key, prefix, label, help], index) => `
                        <div class="bcm-editor" role="tabpanel" id="bcm-filter-panel-${prefix}" aria-labelledby="bcm-filter-tab-${prefix}" ${index ? 'hidden' : ''}>
                            <div class="bcm-field-title"><label for="bcm-${key}">${label}</label><span class="bcm-help" id="bcm-${prefix}-count" aria-live="polite"></span></div>
                            <p class="bcm-help" id="bcm-${prefix}-help">${help}</p>
                            <textarea id="bcm-${key}" data-bcm-draft spellcheck="false" aria-describedby="bcm-${prefix}-help bcm-${prefix}-count bcm-${key}-page"></textarea>
                            <div id="bcm-${key}-pages" class="bcm-pager bcm-editor-pages" hidden><button id="bcm-${key}-previous-page" type="button">Previous page</button><span id="bcm-${key}-page" class="bcm-help" role="status"></span><button id="bcm-${key}-next-page" type="button">Next page</button></div>
                            <div class="bcm-find"><input type="search" id="bcm-${prefix}-find" aria-label="Find in ${label.toLowerCase()}" placeholder="Find in ${label.toLowerCase()}"><button type="button" id="bcm-${prefix}-next">Next match</button></div>
                        </div>`).join('')}
                    <div class="bcm-editor" role="tabpanel" id="bcm-filter-panel-regex" aria-labelledby="bcm-filter-tab-regex" hidden>
                        <div class="bcm-field-title"><h3>Regular expressions</h3><span class="bcm-help" id="bcm-regex-count" aria-live="polite"></span></div>
                        <p class="bcm-help" id="bcm-regex-help">Enter a pattern without slashes. New patterns start disabled. Every pattern must match at least one character. Allow patterns take priority over block patterns. Use <strong>Test a rule</strong> below to try enabled patterns.</p>
                        <div class="bcm-row bcm-regex-toolbar"><button type="button" id="bcm-regex-add">Add pattern</button></div>
                        <div id="bcm-regex-rules" class="bcm-regex-rules" aria-describedby="bcm-regex-help"></div>
                    </div>
                    <div class="bcm-group">
                        <div class="bcm-field-title"><h3><label for="bcm-preview">Test a rule</label></h3><select id="bcm-preview-field" aria-label="Sample field"><option value="body">Post text</option><option value="title">Link preview title</option><option value="url">Link</option><option value="alt">Image description</option><option value="author">Author</option></select></div>
                        <p class="bcm-help" id="bcm-preview-help">Test one field against your draft rules. AI and missing alt text are skipped.</p>
                        <input type="text" id="bcm-preview" aria-describedby="bcm-preview-help" placeholder="Enter sample text">
                        <p id="bcm-preview-result" class="bcm-status bcm-result" role="status" hidden></p>
                    </div>
                    <div class="bcm-group">
                        <h3>Bluesky filtering options</h3>
                        <label class="bcm-check"><input type="checkbox" id="bcm-alt" data-bcm-draft> Hide posts with images missing alt text</label>
                        <label class="bcm-check"><input type="checkbox" id="bcm-follows" data-bcm-draft> Allow posts from followed accounts</label>
                        <div class="bcm-row"><p id="bcm-follow-status" class="bcm-status" role="status"></p><button type="button" id="bcm-follow-retry">Refresh followed accounts</button></div>
                    </div>
                </section>
                <section id="bcm-panel-ai" role="tabpanel" aria-labelledby="bcm-tab-ai" hidden></section>
                <section id="bcm-panel-history" role="tabpanel" aria-labelledby="bcm-tab-history" hidden>
                    <div class="bcm-field-title"><h3 class="bcm-title">History</h3><span class="bcm-help">This page session</span></div>
                    <div class="bcm-row bcm-history-tabs" id="bcm-history-tabs" role="tablist" aria-label="History views">
                        <button id="bcm-history-blocked-tab" type="button" role="tab" aria-selected="true" aria-controls="bcm-history-blocked-panel">Blocked posts</button>
                        <button id="bcm-history-ai-tab" type="button" role="tab" aria-selected="false" aria-controls="bcm-history-ai-panel" tabindex="-1">AI matches</button>
                    </div>
                    <div id="bcm-history-blocked-panel" role="tabpanel" aria-labelledby="bcm-history-blocked-tab">
                        <label for="bcm-history-search" id="bcm-history-title">Search blocked posts</label>
                        <input type="search" id="bcm-history-search" placeholder="Post excerpt, author, or reason">
                        <ul id="bcm-history" class="bcm-history"></ul>
                        <div class="bcm-pager"><button type="button" id="bcm-history-prev">Previous</button><span id="bcm-history-page" class="bcm-help" role="status"></span><button type="button" id="bcm-history-next">Next</button></div>
                    </div>
                    <div id="bcm-history-ai-panel" role="tabpanel" aria-labelledby="bcm-history-ai-tab" tabindex="0" hidden>
                        <p class="bcm-help">Preview labels the post. Hide removes it from the feed.</p>
                        <ul class="bcm-history" id="bcm-ai-history"></ul>
                    </div>
                    <p class="bcm-help">History clears when the page reloads.</p>
                </section>
                <section id="bcm-panel-backup" role="tabpanel" aria-labelledby="bcm-tab-backup" hidden>
                    <h3 class="bcm-title">Backups &amp; reset</h3>
                    <p class="bcm-help">Exports include draft lists and AI preferences and exclude your API key. Review imports before saving.</p>
                    <div class="bcm-row"><button type="button" id="bcm-export">Export settings</button><button type="button" id="bcm-import">Import settings</button><input type="file" id="bcm-import-file" accept="application/json,.json" hidden></div>
                    <div class="bcm-group">
                        <h3>Reset remembered decisions</h3>
                        <p id="bcm-cache-status" class="bcm-help"></p>
                        <div class="bcm-row"><button type="button" id="bcm-clear-cache">Clear remembered blocks</button><button type="button" id="bcm-ai-clear">Clear AI memory and Keep overrides</button></div>
                    </div>
                </section>
            </div>
            <footer class="bcm-actions">
                <p id="bcm-save-status" class="bcm-status" role="status" aria-live="polite"></p>
                <div class="bcm-row"><button type="button" id="bcm-cancel">Close</button><button type="button" id="bcm-save" class="bcm-primary">Save changes</button></div>
            </footer>
            </div>
        </div>`;
}
