import { findPost, getPostData, interfaceText, isPostDetailPage, postSelector } from './reddit.mjs';
import { canRemember, fingerprint, runAsync } from './runtime.mjs';
import { contextReady, filterDecision, hasBlockRules, needsBody, ruleContext, ruleEpoch } from './decisions.mjs';
import { resolveDecision } from './cache.mjs';
import { updateCounterSoon } from './menu.mjs';
import { scheduleGuard } from './loader-guard.mjs';
import { refreshTheme } from './ui.mjs';

const pendingPosts = new Set(), blockedPosts = new Map(), postChanges = new WeakMap();
let postStates = new WeakMap(), processing = false;

function rescanFeed() {
    postStates = new WeakMap();
    if (document.body) collectPosts(document.body);
}

// Keep only the local excerpt in session history. Persistent entries use offsets, never body text.
function historyEvidence(data, hit) {
    const raw = hit.scoped ? data.fields[hit.source][hit.index] :
        hit.extra !== undefined ? data.extras[hit.extra] : hit.source === 'user' ? data.author : data[hit.source];
    if (!raw) return null;
    const start = hit.start === undefined ? 0 : hit.start, end = hit.end === undefined ? raw.length : hit.end;
    if (!(Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < end && end <= raw.length)) return null;
    const matchedEnd = hit.regex ? Math.min(end, start + 500) : end;
    return {
        before: (start > 58 ? '…' : '') + raw.slice(Math.max(0, start - 58), start),
        match: raw.slice(start, matchedEnd),
        after: (matchedEnd < end ? '…' : '') + raw.slice(end, end + 58) + (end + 58 < raw.length ? '…' : '')
    };
}

function skipPostFiltering(post) {
    if (!isPostDetailPage()) return false;
    postStates.delete(post);
    if (post.classList.contains('raf-filtered')) post.classList.remove('raf-filtered');
    return true;
}

const processPost = runAsync(function* (post) {
    if (!post.isConnected) return;
    const epoch = ruleEpoch, changes = postChanges.get(post) || 0;
    yield contextReady;
    if (!post.isConnected || skipPostFiltering(post)) return;
    if (epoch !== ruleEpoch) { queuePost(post); return; }
    if (!hasBlockRules) { post.classList.remove('raf-filtered'); return; }
    const data = getPostData(post, needsBody()), { title, content, subreddit, author, identity, url } = data;
    const signature = JSON.stringify([title, content, subreddit, author, data.fields, data.extras]), old = postStates.get(post);
    const key = identity ? 'post:' + identity.id : (old && old.key) || Symbol('post');
    if (old && old.signature === signature && old.key === key && old.url === url && old.epoch === epoch) {
        post.classList.toggle('raf-filtered', old.filtered); return;
    }
    const context = ruleContext, hash = canRemember && identity ? (yield fingerprint(signature)) : '';
    if (!post.isConnected || skipPostFiltering(post) || epoch !== ruleEpoch || changes !== (postChanges.get(post) || 0)) return;
    const memoryKey = identity && canRemember ? context + ':' + identity.id : '';
    const decision = yield resolveDecision(memoryKey, hash, () => filterDecision(data), data);
    if (!post.isConnected || skipPostFiltering(post) || epoch !== ruleEpoch || changes !== (postChanges.get(post) || 0)) return;
    const provisional = !identity;
    if (old && old.provisional && old.key !== key && old.signature === signature) blockedPosts.delete(old.key);
    if (decision) {
        blockedPosts.set(key, Object.assign({ title: title || '(Untitled)', url, subreddit, author, evidence: historyEvidence(data, decision) }, decision));
    }
    postStates.set(post, { signature, key, url, epoch, provisional, filtered: !!decision });
    post.classList.toggle('raf-filtered', !!decision);
    updateCounterSoon();
});

function queuePost(post) {
    if (!post || !post.isConnected || skipPostFiltering(post)) return;
    if (!hasBlockRules && !post.classList.contains('raf-filtered')) return;
    postChanges.set(post, (postChanges.get(post) || 0) + 1); pendingPosts.add(post);
    if (!processing) { processing = true; setTimeout(() => void processPostsBatch(), 0); }
}

function collectPosts(node) {
    if (node.nodeType !== 1 || node.closest('[data-reddit-filter-ui]')) return;
    if (isPostDetailPage()) {
        const hidden = '.raf-filtered';
        if (node.matches(hidden)) skipPostFiltering(node);
        node.querySelectorAll(hidden).forEach(skipPostFiltering);
        return;
    }
    queuePost(findPost(node)); node.querySelectorAll(postSelector).forEach(post => queuePost(findPost(post)));
}

const processPostsBatch = runAsync(function* () {
    const started = performance.now(); let count = 0;
    try {
        for (const post of pendingPosts) {
            pendingPosts.delete(post);
            try { yield processPost(post); } catch (error) { console.error('[Reddit Filter] Could not process a post:', error); }
            if (++count >= 50 || performance.now() - started > 8) break;
        }
    } finally {
        if (pendingPosts.size) setTimeout(() => void processPostsBatch(), 0);
        else { processing = false; scheduleGuard(); }
    }
});

function observePosts() {
    const observer = new MutationObserver(mutations => {
        for (const mutation of mutations) {
            const target = mutation.target.nodeType === 1 ? mutation.target : mutation.target.parentElement;
            if (!target || target.closest('[data-reddit-filter-ui]')) continue;
            if (mutation.attributeName === 'data-theme') {
                if (target === document.documentElement || target === document.body) refreshTheme();
                continue;
            }
            if (mutation.attributeName === 'class') {
                if (target === document.documentElement || target === document.body) refreshTheme();
                const cached = postStates.get(target);
                if (cached && target.classList.contains('raf-filtered') !== cached.filtered) queuePost(target);
                else {
                    // Recheck only class changes that can alter evidence or card membership.
                    const relevant = value => (value || '').split(/\s+/).filter(name =>
                        /^(md|usertext-body|title|thumbnail|link|thing|tagline|author|subreddit|bylink|comments|score|midcol|rank|buttons|live-timestamp)$|avatar|icon|snoo/i.test(name)).sort().join(' ');
                    if (relevant(mutation.oldValue) !== relevant(target.getAttribute('class'))) {
                        if (cached && !target.matches(postSelector)) {
                            postStates.delete(target);
                            target.classList.remove('raf-filtered');
                        }
                        queuePost(findPost(target));
                    }
                }
                continue;
            }
            if (target.closest(interfaceText)) continue;
            queuePost(findPost(target));
            for (const node of mutation.addedNodes) collectPosts(node);
        }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true,
        attributeFilter: ['post-title', 'author', 'data-author', 'subreddit-prefixed-name', 'subreddit-name', 'data-subreddit-prefixed', 'data-subreddit', 'permalink', 'content-href', 'href', 'id', 'data-fullname', 'name', 'slot', 'data-testid', 'class', 'data-theme', 'role', 'aria-hidden', 'data-click-id', 'src', 'srcset', 'alt', 'title', 'poster', 'subreddit-type', 'data-subreddit-type'] });
    return observer;
}

export { blockedPosts, collectPosts, observePosts, queuePost, rescanFeed };
