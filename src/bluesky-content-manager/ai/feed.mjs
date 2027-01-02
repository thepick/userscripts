function clearAIPanel(post) { const panel = aiPanels.get(post); panel === null || panel === void 0 ? void 0 : panel.remove(); aiPanels.delete(post); if (post.classList.contains('bcm-ai-hidden'))
    post.classList.remove('bcm-ai-hidden'); }
function resetAI() { var _a, _b; aiGeneration++; aiJobs.clear(); aiTemporary.clear(); aiViewportObserver === null || aiViewportObserver === void 0 ? void 0 : aiViewportObserver.disconnect(); aiViewportObserver = null; aiWatched.clear(); for (const post of aiPanels.keys())
    clearAIPanel(post); for (const state of aiLoadFeeds.values()) {
    clearTimeout(state.timer);
    (_a = state.marker) === null || _a === void 0 ? void 0 : _a.classList.remove('bcm-load-paused');
} aiLoadFeeds.clear(); if (aiLoadFrame !== null) {
    cancelAnimationFrame(aiLoadFrame);
    aiLoadFrame = null;
} if (!((_b = settings.ai) === null || _b === void 0 ? void 0 : _b.enabled))
    aiMessage = 'AI is off.';
else if (Date.now() >= aiCooldown)
    aiMessage = 'AI ready; checking visible and nearby posts in the selected scope.'; updateAIStatus(); }
function isAIVisible(post, lookahead = 0) { const panel = aiPanels.get(post), node = (panel === null || panel === void 0 ? void 0 : panel.isConnected) ? panel : post, r = node.getBoundingClientRect(); return !!node.getClientRects().length && r.bottom >= -innerHeight * Math.min(lookahead, 1) && r.top < innerHeight * (1 + lookahead) && r.right >= 0 && r.left < innerWidth && !post.closest('[aria-hidden="true"]'); }
function watchAIPost(post) {
    if (typeof IntersectionObserver !== 'function' || aiWatched.has(post))
        return;
    // Masonry layout can expose a card without a scroll or content mutation.
    if (!aiViewportObserver)
        aiViewportObserver = new IntersectionObserver(entries => { for (const entry of entries)
            if (entry.isIntersecting && entry.target.isConnected && aiWatched.has(entry.target))
                enqueuePost(entry.target); }, { rootMargin: `${innerHeight}px 0px ${innerHeight * 2}px 0px` });
    aiWatched.add(post);
    aiViewportObserver.observe(post);
}
function refreshAILoadGuards() {
    var _a, _b;
    for (const [feed, state] of aiLoadFeeds)
        if (!feed.isConnected) {
            clearTimeout(state.timer);
            (_a = state.marker) === null || _a === void 0 ? void 0 : _a.classList.remove('bcm-load-paused');
            aiLoadFeeds.delete(feed);
        }
    for (const post of aiPanels.keys()) {
        if (!post.isConnected || !post.classList.contains('bcm-ai-hidden'))
            continue;
        const feed = (_b = post.closest('[data-list-row]')) === null || _b === void 0 ? void 0 : _b.parentElement;
        if (!feed)
            continue;
        let state = aiLoadFeeds.get(feed);
        if (!state) {
            state = { timer: null, resumeUntil: 0, waitingCount: 0 };
            aiLoadFeeds.set(feed, state);
        }
        if (state.timer !== null)
            continue;
        const count = feed.querySelectorAll('[data-testid^="feedItem-by-"]').length;
        if (Date.now() < state.resumeUntil && count === state.waitingCount)
            continue;
        const marker = [...feed.children].reverse().find(node => { const css = getComputedStyle(node); return css.pointerEvents === 'none' && css.zIndex === '-1'; });
        if (!marker || marker.getBoundingClientRect().top > innerHeight + 48)
            continue;
        // Briefly hold the native detector offscreen so hidden batches cannot trigger a tight loading loop.
        marker.classList.add('bcm-load-paused');
        state.marker = marker;
        const resume = () => { if (aiLoadFeeds.get(feed) !== state)
            return; if (document.hidden || (configDialog === null || configDialog === void 0 ? void 0 : configDialog.open)) {
            state.timer = setTimeout(resume, 2000);
            return;
        } state.waitingCount = count; state.resumeUntil = Date.now() + 2000; marker.classList.remove('bcm-load-paused'); state.timer = null; };
        state.timer = setTimeout(resume, 2000);
    }
}
function scheduleAILoadGuard() { if (aiLoadFrame !== null)
    return; aiLoadFrame = requestAnimationFrame(() => { aiLoadFrame = null; requestAnimationFrame(refreshAILoadGuards); }); }
function normalizeAIText(text) { return text.split(/\r?\n/).map(line => line.replace(/[\t ]+/g, ' ').trim()).filter(Boolean).join('\n'); }
function aiValid(job) {
    if (job.model !== settings.ai.model || job.generation !== aiGeneration || job.context !== decisionContext ||
        !job.post.isConnected || !aiScope() || job.environment !== aiEnvironment() ||
        currentUserDid !== getActiveAccount(readSiteState())) return false;
    const current = getPostData(job.post);
    if (job.run) {
        const local = processedPosts.get(job.post);
        if (!local || !local.eligible || job.run !== postRuns.get(job.post) || !shouldProcessPage() ||
            postInput(current, blueskyFields(job.post, current)) !== local.input) return false;
    }
    return JSON.stringify(current) === job.snapshot && normalizeAIText(aiText(job.post)) === job.text &&
        JSON.stringify(aiImages(job.post, settings.ai.analyzeImages)) === JSON.stringify(job.images || []);
}
function keptAI(key) {
    return __awaiter(this, void 0, void 0, function* () { const keeps = aiJSON(AI_KEEPS, []); if (!Array.isArray(keeps))
        throw Error('Saved keep overrides are invalid. Clear AI memory to recover.'); return keeps.includes(key); });
}
const aiSessionHides = new Map();
function renderAI(job, result) {
    const checkedKey = job.url || job.key;
    if (aiChecked.get(checkedKey) !== result.decision) {
        aiChecked.set(checkedKey, result.decision);
        scheduleMenu();
    }
    const existing = aiPanels.get(job.post);
    if (existing && (existing.isConnected || job.post.classList.contains('bcm-ai-hidden')) && existing.dataset.bcmKey === job.key && existing.dataset.bcmMode === settings.ai.mode)
        return;
    clearAIPanel(job.post);
    if (result.decision !== 'hide')
        return;
    const topic = job.topics.length === 1 ? job.topics[0] : 'Your AI topic rules', panel = element('div', 'bcm-ai-panel');
    panel.dataset.bcmUi = '';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'AI topic filter');
    for (const type of ['click', 'keydown', 'keyup'])
        panel.addEventListener(type, event => event.stopPropagation());
    panel.dataset.bcmKey = job.key;
    panel.dataset.bcmMode = settings.ai.mode;
    const evidence = result.evidence + ' Rules checked: ' + job.topics.join(' | ');
    const hiding = settings.ai.mode === 'hide' || aiSessionHides.has(job.keepKey), description = element('span', '', `${hiding ? 'Hidden' : 'Would hide'}: ${topic}. ${result.evidence} `);
    const recordHide = () => recordBlockedPost(job.post, getPostData(job.post), { reason: 'AI topic', keyword: topic, evidence });
    const reveal = element('button', '', 'Hide this post'), keep = element('button', '', 'Keep this post');
    reveal.type = keep.type = 'button';
    let hidden = hiding;
    job.post.classList.toggle('bcm-ai-hidden', hidden);
    if (hidden)
        recordHide();
    reveal.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!aiValid(job)) {
        clearAIPanel(job.post);
        enqueuePost(job.post);
        return;
    } aiSessionHides.set(job.keepKey, true); while (aiSessionHides.size > 1000)
        aiSessionHides.delete(aiSessionHides.keys().next().value); hidden = true; job.post.classList.add('bcm-ai-hidden'); recordHide(); panel.remove(); const row = aiHistory.get(job.key); if (row)
        aiHistory.set(job.key, Object.assign({}, row, { mode: 'hide' })); scheduleAILoadGuard(); updateAIStatus(); });
    keep.addEventListener('click', (e) => __awaiter(this, void 0, void 0, function* () { e.preventDefault(); e.stopPropagation(); keep.disabled = true; try {
        yield aiLock(() => __awaiter(this, void 0, void 0, function* () { const values = aiJSON(AI_KEEPS, []); if (!Array.isArray(values))
            throw Error(); yield GM_setValue(AI_KEEPS, JSON.stringify([...new Set([...values, job.keepKey])].slice(-1000))); }));
        if (aiValid(job))
            clearAIPanel(job.post);
        aiMessage = 'Post kept. This override applies to its current content and account.';
    }
    catch (e) {
        keep.disabled = false;
        aiMessage = 'Could not save this keep override. Try again.';
    } updateAIStatus(); }));
    panel.append(description, reveal, keep);
    if (!hiding)
        job.post.prepend(panel);
    aiPanels.set(job.post, panel);
    if (hiding)
        scheduleAILoadGuard();
    aiHistory.delete(job.key);
    aiHistory.set(job.key, { url: job.url, topic, evidence, mode: hiding ? 'hide' : 'preview' });
    while (aiHistory.size > 100)
        aiHistory.delete(aiHistory.keys().next().value);
    aiMatches.add(job.url || job.key);
    scheduleMenu();
    updateAIStatus();
}
function scheduleAI(post, data, context) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!settings.ai.enabled || !aiKey || !settings.ai.topics.length || !aiScope() || aiAllowed(post, data) || !data.identity) {
            clearAIPanel(post);
            aiJobs.delete(post);
            return;
        }
        const rawText = aiText(post), text = normalizeAIText(rawText), keepText = aiText(post, true), images = aiImages(post, settings.ai.analyzeImages), legacyImages = aiImages(post, settings.ai.analyzeImages, true);
        if (!images.length && text.replace(/https?:\/\/\S+/g, '').trim().length < 20) {
            clearAIPanel(post);
            return;
        }
        const run = postRuns.get(post), generation = aiGeneration, environment = aiEnvironment(), snapshot = JSON.stringify(data), topics = [...settings.ai.topics], account = currentUserDid, model = settings.ai.model;
        const [key, oldKey, keepKey, legacyKeepKey] = yield Promise.all([
            digest(JSON.stringify([AI_POLICY, 'feed-evidence-v1', model, AI_VISION_MODEL, topics, account, data.identity.url, text, images, [data.general, data.text, data.names, data.labels].map(value => normalizeAIText(value || '')), (data.images || []).map(image => normalizeAIText(image.text || ''))])),
            model === AI_MODEL ? digest(JSON.stringify([AI_POLICY, AI_MODEL, AI_VISION_MODEL, topics, account, rawText, images, snapshot])) : '',
            digest(JSON.stringify([account, data.identity.url, rawText, images, snapshot])),
            digest(JSON.stringify([account, data.identity.url, keepText].concat(legacyImages.length ? [legacyImages] : [])))
        ]);
        const job = { post, run, text, topics, images, key, model, keepKey, context, generation, environment, snapshot, url: data.identity.url };
        if (!aiValid(job))
            return;
        watchAIPost(post);
        const previous = aiPanels.get(post);
        if (previous && previous.dataset.bcmKey !== key)
            clearAIPanel(post);
        try {
            const kept = (yield keptAI(keepKey)) || (keepKey !== legacyKeepKey && (yield keptAI(legacyKeepKey)));
            if (!aiValid(job))
                return;
            if (kept) {
                clearAIPanel(post);
                return;
            }
        }
        catch (error) {
            aiMessage = error.message;
            updateAIStatus();
            return;
        }
        const cached = readAIResult(key, model) || readAIResult(oldKey, model);
        if (cached) {
            renderAI(job, cached);
            return;
        }
        const until = aiTemporary.get(key);
        if (until && until > Date.now())
            return;
        if (!isAIVisible(post, 2))
            return;
        aiJobs.set(post, job);
        while (aiJobs.size > 64)
            aiJobs.delete(aiJobs.keys().next().value);
        void drainAI();
    });
}
function requestAI(job_1, key_1) {
    return __awaiter(this, arguments, void 0, function* (job, key, ready = () => true, prepared) {
        const payload = prepared || (yield aiRequestPayload(job, ready));
        if (!ready())
            throw Object.assign(Error('The post changed before classification.'), { unsent: true, stale: true });
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({ method: 'POST', url: 'https://openrouter.ai/api/alpha/decisions', anonymous: true, timeout: 20000, headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'X-Title': 'Bluesky Content Manager' }, data: JSON.stringify(payload), onload(response) { var _a; try {
                    if (response.status === 429)
                        throw Object.assign(Error('OpenRouter is temporarily rate limited.'), { status: 429, retryAfter: aiRetryAfter(response.responseHeaders) });
                    if (response.status !== 200)
                        throw Error(response.status === 401 ? 'OpenRouter rejected the key. Save a valid key.' : response.status === 402 ? 'OpenRouter credit limit reached. Check your account.' : response.status === 429 ? 'OpenRouter rate limit reached. Retry in a minute.' : `OpenRouter returned HTTP ${response.status}. Retry in a minute.`);
                    const body = JSON.parse(response.responseText);
                    if (((_a = body.error) === null || _a === void 0 ? void 0 : _a.code) === 429)
                        throw Object.assign(Error('OpenRouter is temporarily rate limited.'), { status: 429, retryAfter: aiRetryAfter(response.responseHeaders) });
                    resolve(body);
                }
                catch (error) {
                    reject(error);
                } }, onerror: () => reject(Error('OpenRouter could not be reached. Retry in a minute.')), ontimeout: () => reject(Error('OpenRouter timed out. Retry in a minute.')) });
        });
    });
}
function drainAI() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        if (aiBusy || Date.now() < aiCooldown || document.hidden || (configDialog === null || configDialog === void 0 ? void 0 : configDialog.open))
            return;
        aiBusy = true;
        try {
            while (aiJobs.size) {
                if (document.hidden || (configDialog === null || configDialog === void 0 ? void 0 : configDialog.open) || Date.now() < aiCooldown)
                    break;
                const batch = [];
                const queued = [...aiJobs].map(([post, job]) => ({ post, job, visible: isAIVisible(post) }));
                queued.sort((a, b) => Number(b.visible) - Number(a.visible));
                for (const { post, job } of queued) {
                    if (batch.length === (settings.ai.model === AI_MAMMOTH ? 1 : 3))
                        break;
                    if (batch.some(other => other.key === job.key))
                        continue;
                    aiJobs.delete(post);
                    if (!aiValid(job) || !isAIVisible(post, 2) || (aiTemporary.get(job.key) || 0) > Date.now())
                        continue;
                    const cached = readAIResult(job.key, job.model);
                    if (cached) {
                        renderAI(job, cached);
                        continue;
                    }
                    // shortcut: image posts stay separate after mixed-image batches failed the MMA exception; revisit after accuracy testing.
                    if (batch.length && (job.images.length || batch[0].images.length)) {
                        aiJobs.set(post, job);
                        break;
                    }
                    batch.push(job);
                }
                if (!batch.length)
                    break;
                const limits = Object.assign({}, settings.ai), key = aiKey;
                if (!key || !limits.enabled)
                    break;
                const requeue = () => { for (const job of batch)
                    if (aiValid(job))
                        aiJobs.set(job.post, job); };
                let day;
                try {
                    const slots = Math.max(1, Math.floor((limits.budget - readAIUsage().cost + 1e-10) / AI_RESERVE));
                    while (batch.length > slots) {
                        const job = batch.pop();
                        aiJobs.set(job.post, job);
                    }
                    // Gemini owns picture scanning and its reservation; the selected model receives only the resulting text.
                    const payload = yield aiRequestPayload(batch.length === 1 ? batch[0] : batch, () => batch.every(job => aiValid(job) && isAIVisible(job.post, 2)) && !document.hidden && !(configDialog === null || configDialog === void 0 ? void 0 : configDialog.open), limits, key);
                    if (batch.some(job => !aiValid(job) || !isAIVisible(job.post, 2)) || document.hidden || (configDialog === null || configDialog === void 0 ? void 0 : configDialog.open)) {
                        requeue();
                        break;
                    }
                    day = yield reserveAI(limits, batch.length);
                    if (batch.some(job => !aiValid(job) || !isAIVisible(job.post, 2)) || document.hidden || (configDialog === null || configDialog === void 0 ? void 0 : configDialog.open)) {
                        yield settleAI(day, 0, true, batch.length);
                        requeue();
                        break;
                    }
                    aiMessage = 'Checking visible and nearby posts…';
                    updateAIStatus();
                    const response = yield requestAI(batch.length === 1 ? batch[0] : batch, key, () => batch.every(job => aiValid(job) && isAIVisible(job.post, 2)) && !document.hidden && !(configDialog === null || configDialog === void 0 ? void 0 : configDialog.open), payload);
                    yield settleAI(day, (_a = response.usage) === null || _a === void 0 ? void 0 : _a.cost, false, batch.length);
                    yield settleAIPacing();
                    let results;
                    // Unverifiable model answers affect only their own posts, never settings or the remaining queue.
                    results = parseAIBatch(response, batch);
                    for (let i = 0; i < batch.length; i++) {
                        const job = batch[i], result = results[i];
                        if (!aiValid(job))
                            continue;
                        if (result.model)
                            yield cacheAI(job.key, result);
                        if (result.decision === 'uncertain')
                            aiTemporary.set(job.key, Date.now() + AI_RETRY_AGE);
                        if (aiValid(job))
                            renderAI(job, result);
                    }
                    aiMessage = results.some(r => r.decision === 'uncertain') ? 'Uncertain posts kept visible.' : 'AI ready; results remembered.';
                    clearIssue('ai-request');
                }
                catch (error) {
                    if (error.unsent) {
                        if (day !== undefined)
                            yield settleAI(day, 0, true, batch.length);
                        if (error.stale) {
                            requeue();
                            break;
                        }
                        for (const job of batch) {
                            aiTemporary.set(job.key, Date.now() + 300000);
                            if (aiValid(job))
                                clearAIPanel(job.post);
                        }
                        aiMessage = 'Picture unavailable; this post stays visible. Other posts can still be checked.';
                        continue;
                    }
                    if (error.paced) {
                        aiCooldown = error.retryAt;
                        requeue();
                        aiMessage = error.message;
                        scheduleMenu();
                        break;
                    }
                    if (error.status === 429) {
                        try {
                            aiCooldown = yield pauseAIRate(error.retryAfter);
                            requeue();
                            clearIssue('ai-request');
                            scheduleMenu();
                            aiMessage = 'Provider busy. AI checks resume automatically after ' + new Date(aiCooldown).toLocaleTimeString() + '. Unchecked posts remain visible.';
                        }
                        catch (e) {
                            aiCooldown = Date.now() + 60000;
                            aiMessage = 'Could not save AI retry timing. AI is paused; check userscript storage.';
                            reportIssue('ai-request', aiMessage);
                        }
                        break;
                    }
                    aiCooldown = Date.now() + 60000;
                    requeue();
                    aiMessage = error.message + ' Posts remain visible.';
                    reportIssue('ai-request', aiMessage);
                    break;
                }
                finally {
                    updateAIStatus();
                }
            }
        }
        finally {
            aiBusy = false;
            updateAIStatus();
        }
    });
}
function refreshAIEnvironment() { var _a; const current = aiEnvironment(); if (current !== lastAIEnvironment) {
    lastAIEnvironment = current;
    resetAI();
    processedPosts = new WeakMap();
    rescanPosts();
} for (const post of aiPanels.keys())
    if (!post.isConnected)
        clearAIPanel(post); for (const post of aiWatched)
    if (!post.isConnected) {
        aiViewportObserver === null || aiViewportObserver === void 0 ? void 0 : aiViewportObserver.unobserve(post);
        aiWatched.delete(post);
    } refreshAILoadGuards(); let retry = false; for (const [key, until] of aiTemporary)
    if (until <= Date.now()) {
        aiTemporary.delete(key);
        retry = true;
    } if (retry)
    for (const post of aiWatched)
        if (isAIVisible(post, 2))
            enqueuePost(post); while (aiTemporary.size > 1000)
    aiTemporary.delete(aiTemporary.keys().next().value); const waiting = !!((_a = settings.ai) === null || _a === void 0 ? void 0 : _a.enabled) && Date.now() < aiCooldown; if (waiting !== aiMenuWaiting) {
    aiMenuWaiting = waiting;
    scheduleMenu();
} void drainAI(); }
