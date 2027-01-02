/*** ACTIVE ACCOUNT & PUBLIC FOLLOWS ***/
function getActiveAccount(value) { var _a; const account = (_a = value === null || value === void 0 ? void 0 : value.session) === null || _a === void 0 ? void 0 : _a.currentAccount, did = typeof account === 'string' ? account : account === null || account === void 0 ? void 0 : account.did; return typeof did === 'string' && /^did:[a-z]+:[^\s]+$/.test(did) ? did : ''; }
function readSiteState() { try {
    const raw = localStorage.getItem('BSKY_STORAGE');
    if (raw !== lastSiteStorage) {
        lastSiteStorage = raw;
        siteState = raw ? JSON.parse(raw) : {};
    }
}
catch (e) {
    siteState = {};
} return siteState; }
function followStorageKey() { return 'bcmFollowsV1.' + currentUserDid; }
function readFollowCache() {
    try {
        const raw = readStored(followStorageKey(), null), value = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!value || value.account !== currentUserDid || !Number.isFinite(value.at) || Date.now() - value.at < 0 || Date.now() - value.at > FOLLOW_AGE)
            return false;
        whitelistedUsers = new Set(normalizeTerms(value.users).map(normalizeUsername));
        followsUpdatedAt = value.at;
        return true;
    }
    catch (e) {
        return false;
    }
}
function requestFollows(account, cursor) {
    const url = new URL('https://public.api.bsky.app/xrpc/app.bsky.graph.getFollows');
    url.searchParams.set('actor', account);
    url.searchParams.set('limit', '100');
    if (cursor)
        url.searchParams.set('cursor', cursor);
    return new Promise((resolve, reject) => GM_xmlhttpRequest({ method: 'GET', url: url.href, anonymous: true, timeout: 15000, headers: { Accept: 'application/json' }, onload(response) { try {
            if (response.status !== 200)
                throw new Error(`Server returned ${response.status}.`);
            const data = JSON.parse(response.responseText);
            if (!Array.isArray(data.follows))
                throw new Error('The server returned an invalid follows list.');
            resolve(data);
        }
        catch (error) {
            reject(error);
        } }, onerror: () => reject(new Error('Network request failed.')), ontimeout: () => reject(new Error('The request timed out.')) }));
}
function autoWhitelistFollowedAccounts() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!autoWhitelistEnabled || !currentUserDid)
            return;
        const account = currentUserDid, epoch = ++followEpoch;
        followState = 'loading';
        followsStartedAt = Date.now();
        updateDialogStatus();
        try {
            const users = new Set(), cursors = new Set();
            let cursor = '';
            do {
                const data = yield requestFollows(account, cursor);
                if (epoch !== followEpoch || account !== currentUserDid || !autoWhitelistEnabled)
                    return;
                for (const user of data.follows)
                    for (const id of [user.handle, user.did])
                        if (typeof id === 'string' && id)
                            users.add(normalizeUsername('@' + id));
                cursor = data.cursor;
                if (cursor && (typeof cursor !== 'string' || cursors.has(cursor) || cursors.size >= 1000))
                    throw new Error('The server repeated or exceeded its follows pages.');
                if (cursor)
                    cursors.add(cursor);
            } while (cursor);
            whitelistedUsers = users;
            followReady = true;
            followState = 'ready';
            followsUpdatedAt = Date.now();
            clearIssue('follows');
            try {
                yield GM_setValue(followStorageKey(), JSON.stringify({ account, at: followsUpdatedAt, users: [...users] }));
            }
            catch (e) {
                reportIssue('follow-save', 'Followed accounts were loaded, but their local snapshot could not be saved.');
            }
            yield rebuildContext();
        }
        catch (error) {
            if (epoch !== followEpoch || account !== currentUserDid)
                return;
            followState = 'error';
            reportIssue('follows', `${followReady ? 'Using the last loaded followed accounts.' : 'Filtering is paused to protect followed accounts.'} Could not refresh follows. ${error.message} Use Retry in settings.`);
            if (!followReady)
                rescanPosts();
        }
        updateDialogStatus();
        scheduleMenu();
    });
}
function refreshEnvironment() {
    return __awaiter(this, arguments, void 0, function* (force = false) {
        const state = readSiteState(), account = getActiveAccount(state), changed = account !== currentUserDid || followEnabled !== autoWhitelistEnabled || followAccount !== account;
        if (changed) {
            currentUserDid = account;
            followAccount = account;
            followEnabled = autoWhitelistEnabled;
            followEpoch++;
            whitelistedUsers = new Set();
            followsUpdatedAt = 0;
            clearIssue('follows');
            followReady = !autoWhitelistEnabled;
            followState = autoWhitelistEnabled ? (account ? 'loading' : 'waiting') : 'disabled';
            if (autoWhitelistEnabled && account)
                followReady = readFollowCache();
        }
        if (changed || force)
            yield rebuildContext();
        if (changed && autoWhitelistEnabled && account)
            void autoWhitelistFollowedAccounts();
        refreshAIEnvironment();
        const path = location.pathname;
        if (path !== lastPath) {
            lastPath = path;
            processedPosts = new WeakMap();
            rescanPosts();
        }
        if (configDialog)
            configDialog.dataset.bcmTheme = theme();
        updateDialogStatus();
        updateAIStatus();
    });
}
function theme() { const mode = readSiteState().colorMode; return mode === 'dark' || (mode !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'; }
