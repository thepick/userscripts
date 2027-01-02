/*** INIT ***/
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            initializeSettings();
            loadDecisionCache();
            loadAI();
            if (!document.body)
                yield new Promise(resolve => { const observer = new MutationObserver(() => { if (document.body) {
                    observer.disconnect();
                    resolve();
                } }); observer.observe(document.documentElement || document, { childList: true, subtree: true }); });
            observePosts();
            setupQuickFilters();
            yield refreshEnvironment(true);
            updateMenuCommand();
            rescanPosts();
            if (typeof GM_addValueChangeListener === 'function')
                GM_addValueChangeListener(SETTINGS_KEY, (_key, _old, _new, remote) => { if (remote) void reloadSavedFilters(); });
            window.addEventListener('focus', () => void reloadSavedFilters());
            if (typeof GM_addValueChangeListener === 'function') {
                GM_addValueChangeListener(AI_KEY, (_k, _o, v, remote) => { if (remote) {
                    aiKey = typeof v === 'string' ? v : '';
                    resetAI();
                    processedPosts = new WeakMap();
                    rescanPosts();
                } });
                for (const key of [AI_CACHE, AI_KEEPS])
                    GM_addValueChangeListener(key, (_k, _o, _v, remote) => { if (remote) {
                        aiResults.clear();
                        loadAI();
                        resetAI();
                        processedPosts = new WeakMap();
                        rescanPosts();
                    } });
            }
            for (const event of ['load', 'error'])
                document.addEventListener(event, e => { var _a; if (((_a = e.target) === null || _a === void 0 ? void 0 : _a.tagName) === 'IMG')
                    enqueuePost(getPostContainer(e.target)); }, true);
            window.addEventListener('scroll', () => { clearTimeout(aiScrollTimer); aiScrollTimer = setTimeout(rescanPosts, 200); }, true);
            window.addEventListener('resize', () => { aiViewportObserver === null || aiViewportObserver === void 0 ? void 0 : aiViewportObserver.disconnect(); aiViewportObserver = null; aiWatched.clear(); rescanPosts(); });
            setInterval(() => { void refreshEnvironment(); if (autoWhitelistEnabled && currentUserDid && followState !== 'loading' && Date.now() - Math.max(followsUpdatedAt, followsStartedAt) >= FOLLOW_AGE)
                void autoWhitelistFollowedAccounts(); }, 1000);
            window.addEventListener('pagehide', flushDecisionCache);
            document.addEventListener('visibilitychange', () => { if (document.hidden)
                flushDecisionCache();
            else {
                void refreshEnvironment();
                rescanPosts();
            } });
        }
        catch (e) {
            reportIssue('startup', 'Content Manager could not start. Open its settings or reload Bluesky to retry.');
            updateMenuCommand();
        }
    });
}
export { main };
