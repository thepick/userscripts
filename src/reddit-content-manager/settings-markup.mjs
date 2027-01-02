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

export { filterEditors, settingsMarkup };
