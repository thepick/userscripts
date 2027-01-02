function shouldProcessPage() { return !location.pathname.startsWith('/notifications'); }
function recordBlockedPost(post, data, decision) {
    var _a, _b;
    if (!nodeIds.has(post))
        nodeIds.set(post, ++nodeSequence);
    const provisional = 'node:' + nodeIds.get(post), id = ((_a = data.identity) === null || _a === void 0 ? void 0 : _a.url) || provisional, excerpt = (data.text || data.general || '[No text content]').trim(), previous = blockedPosts.get(id) || blockedPosts.get(provisional);
    if (data.identity)
        blockedPosts.delete(provisional);
    blockedPosts.set(id, Object.assign(Object.assign({ id, url: ((_b = data.identity) === null || _b === void 0 ? void 0 : _b.url) || '', author: data.author || '[Unknown author]', excerpt: excerpt.length > 240 ? excerpt.slice(0, 240) + '…' : excerpt }, decision), { authorIds: data.authorIds, timestamp: (previous === null || previous === void 0 ? void 0 : previous.timestamp) || new Date().toLocaleTimeString() }));
    scheduleMenu();
}
function postInput(data, fields) {
    return JSON.stringify([data.author, data.authorIds, data.identity && data.identity.url,
        data.text, data.names, data.labels, data.general, data.images, fields]);
}
function cancelPostAI(post) {
    aiJobs.delete(post);
    clearAIPanel(post);
}
function processPost(post) {
    return __awaiter(this, void 0, void 0, function* () {
        const container = getPostContainer(post);
        if (!container || !container.isConnected) return;
        const epoch = contextEpoch;
        yield contextReady;
        if (epoch !== contextEpoch) {
            enqueuePost(container);
            return;
        }
        if (!shouldProcessPage() || (autoWhitelistEnabled && !followReady)) {
            container.classList.remove('bcm-filtered');
            processedPosts.delete(container);
            postRuns.delete(container);
            cancelPostAI(container);
            return;
        }
        const context = decisionContext, data = getPostData(container), fields = blueskyFields(container, data);
        const input = postInput(data, fields), previous = processedPosts.get(container);
        if (previous && previous.input === input && previous.context === context) {
            container.classList.toggle('bcm-filtered', !!previous.decision);
            if (previous.eligible) void scheduleAI(container, data, context);
            return;
        }
        // A recycled feed node must never inherit the previous post's block or AI job.
        processedPosts.delete(container);
        container.classList.remove('bcm-filtered');
        cancelPostAI(container);
        const run = {};
        postRuns.set(container, run);
        const stale = () => postRuns.get(container) !== run || epoch !== contextEpoch ||
            context !== decisionContext || !container.isConnected || !shouldProcessPage();
        const fingerprint = data.identity ? yield digest(input) : '';
        if (stale()) return;
        const key = data.identity ? context + '|' + data.identity.url : '', cached = key && blockedCache.get(key);
        const reused = cached && cached.fingerprint === fingerprint && Date.now() - cached.at < CACHE_AGE;
        const hit = reused ? { reason: cached.reason, keyword: cached.keyword } : yield blueskyDecision(container, data, fields);
        if (stale()) return;
        if (data.identity || activePatterns) {
            const fresh = getPostData(container);
            if (postInput(fresh, blueskyFields(container, fresh)) !== input) {
                enqueuePost(container);
                return;
            }
        }
        const decision = hit && !hit.allowed && !hit.failed ? hit : null;
        if (!hit || !hit.failed) processedPosts.set(container, { input, context, decision, eligible: !hit });
        container.classList.toggle('bcm-filtered', !!decision);
        if (decision) {
            recordBlockedPost(container, data, decision);
            // Evidence and regex patterns stay in session history only.
            if (key && !reused && !decision.evidence)
                rememberDecision(key, { fingerprint, reason: decision.reason, keyword: decision.keyword, at: Date.now() });
        } else if (cached) blockedCache.delete(key);
        if (!hit) void scheduleAI(container, data, context);
    });
}
