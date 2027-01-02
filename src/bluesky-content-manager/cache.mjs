/*** PERSISTENT DECISIONS ***/
function cacheEntries(value) {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.entries))
        throw new Error();
    return parsed.entries.filter(entry => Array.isArray(entry) && typeof entry[0] === 'string' && entry[0].length < 1000 && entry[1] && /^[a-f0-9]{64}$/.test(entry[1].fingerprint) && typeof entry[1].reason === 'string' && typeof entry[1].keyword === 'string' && Number.isFinite(entry[1].at) && Date.now() - entry[1].at >= 0 && Date.now() - entry[1].at < CACHE_AGE).slice(-CACHE_LIMIT);
}
function loadDecisionCache() { try {
    for (const [key, value] of cacheEntries(readStored(CACHE_KEY, '{"version":1,"entries":[]}')))
        blockedCache.set(key, value);
}
catch (e) {
    reportIssue('cache', 'Remembered blocks could not be loaded. Normal filtering still works; clear remembered decisions in settings to rebuild them.');
} }
function rememberDecision(key, value) {
    blockedCache.delete(key);
    blockedCache.set(key, value);
    pendingCache.set(key, value);
    while (blockedCache.size > CACHE_LIMIT)
        blockedCache.delete(blockedCache.keys().next().value);
    if (!cacheTimer)
        cacheTimer = setTimeout(flushDecisionCache, 500);
}
function flushDecisionCache() {
    clearTimeout(cacheTimer);
    cacheTimer = null;
    if (!pendingCache.size)
        return;
    const additions = new Map(pendingCache);
    pendingCache.clear();
    let merged;
    try {
        merged = new Map(cacheEntries(GM_getValue(CACHE_KEY, '{"version":1,"entries":[]}')));
    }
    catch (e) {
        merged = new Map();
    }
    for (const [key, value] of additions) {
        merged.delete(key);
        merged.set(key, value);
    }
    const entries = [...merged].sort((a, b) => a[1].at - b[1].at).slice(-CACHE_LIMIT);
    const failed = () => { for (const [key, value] of additions)
        if (!pendingCache.has(key))
            pendingCache.set(key, value); reportIssue('cache-save', 'Remembered blocks could not be saved. Filtering still works; saving will be retried when more blocks are found or you leave the page.'); };
    try {
        Promise.resolve(GM_setValue(CACHE_KEY, JSON.stringify({ version: 1, entries }))).then(() => { clearIssue('cache-save'); clearIssue('cache'); }, failed);
    }
    catch (e) {
        failed();
    }
}
