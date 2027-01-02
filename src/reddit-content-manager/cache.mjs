import { canRemember, runAsync } from './runtime.mjs';
import { clearIssue, reportIssue } from './status.mjs';
import { restoreRegexDecision } from './decisions.mjs';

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

export { clearMemory, flushMemory, loadMemory, rememberedCount, resolveDecision, validCacheEntries };
