/*** OBSERVE + ROUTE WATCH ***/
function enqueuePost(post) { if (!(post === null || post === void 0 ? void 0 : post.isConnected))
    return; pendingPosts.add(post); if (!queueTimer && !flushing)
    queueTimer = setTimeout(flushPosts, 0); }
function flushPosts() {
    return __awaiter(this, void 0, void 0, function* () {
        queueTimer = null;
        if (flushing)
            return;
        flushing = true;
        const start = performance.now();
        try {
            for (const post of pendingPosts) {
                pendingPosts.delete(post);
                try {
                    yield processPost(post);
                }
                catch (e) {
                    reportIssue('processing', 'A post could not be checked. Reload Bluesky if filtering does not resume.');
                }
                if (performance.now() - start > 8)
                    break;
            }
        }
        finally {
            flushing = false;
            if (pendingPosts.size && !queueTimer)
                queueTimer = setTimeout(flushPosts, 0);
        }
    });
}
function collectPosts(node) {
    if ((node === null || node === void 0 ? void 0 : node.nodeType) !== 1 || node.closest('[data-bcm-ui]'))
        return;
    const parent = getPostContainer(node);
    if (parent)
        enqueuePost(parent);
    for (const post of node.querySelectorAll(POST_CANDIDATES))
        if (isPostContainer(post))
            enqueuePost(post);
}
function rescanPosts() { if (document.body)
    collectPosts(document.body); }
function observePosts() {
    const observer = new MutationObserver(mutations => { for (const mutation of mutations) {
        const target = mutation.target.nodeType === 1 ? mutation.target : mutation.target.parentElement;
        if (!target || target.closest('[data-bcm-ui]'))
            continue;
        const post = getPostContainer(target);
        if (post)
            enqueuePost(post);
        for (const node of mutation.addedNodes)
            collectPosts(node);
    } });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['alt', 'aria-label', 'aria-hidden', 'title', 'src', 'srcset', 'poster', 'href', 'role', 'data-word-wrap', 'data-testid', 'width', 'height'] });
    document.addEventListener('load', event => { var _a; if (((_a = event.target) === null || _a === void 0 ? void 0 : _a.tagName) === 'IMG') {
        const post = getPostContainer(event.target);
        if (post)
            enqueuePost(post);
    } }, true);
    return observer;
}
