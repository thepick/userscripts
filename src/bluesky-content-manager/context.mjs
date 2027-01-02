function digest(value) {
    return __awaiter(this, void 0, void 0, function* () { const bytes = yield crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)); return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join(''); });
}
function rebuildContext() {
    const value = JSON.stringify([3, settings, currentUserDid, autoWhitelistEnabled ? followReady : true, autoWhitelistEnabled ? [...whitelistedUsers].sort() : []]);
    if (value === contextInput)
        return contextReady;
    contextInput = value;
    const epoch = ++contextEpoch;
    contextReady = digest(value).then(context => { if (epoch !== contextEpoch)
        return; decisionContext = context; processedPosts = new WeakMap(); rescanPosts(); });
    return contextReady;
}
