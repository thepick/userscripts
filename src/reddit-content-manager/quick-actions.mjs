import { findPost, getAuthor, getPostIdentity, getSubreddit, interfaceText, postMetadata, redditPostCard, textAreas } from './reddit.mjs';
import { currentTheme, dialogElement, uiNode } from './ui.mjs';
import { hasFilter } from './decisions.mjs';
import { editFilter, undoFilter } from './storage.mjs';

let manageFilters;

const postTextSurface = textAreas + ', [slot="title"], [data-testid="post-title"], a.title, h1, h2, h3, h4, h5, h6';
const postSurfaceLink = 'a.title, a.thumbnail, a[data-click-id="body"], a[data-testid="post-title"], [data-testid="post-title"] a, a[slot="title"], [slot="title"] a, a[slot="full-post-link"], a[slot="post-media-container"], [slot="post-media-container"] a';
const nativeContextControls = interfaceText + ', input, textarea, select, video, audio, [role="textbox"], shreddit-comment, .thing.comment';
let quickMenu = null, quickAnchor = null, quickFeedback = null;

function selectedKeyword(post, target, selection) {
    if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return '';
    const range = selection.getRangeAt(0);
    const surfaceAt = node => {
        const element = node.nodeType === 1 ? node : node.parentElement;
        if (!element) return null;
        const control = element.closest(interfaceText + ', .tagline, [slot="credit-bar"], shreddit-comment, .thing.comment');
        if (control && !control.matches(postSurfaceLink)) return null;
        return element.closest(postTextSurface);
    };
    const surface = surfaceAt(range.startContainer);
    if (!surface || !post.contains(surface) || !surface.contains(target) || surface !== surfaceAt(range.endContainer)) return '';
    const term = selection.toString().trim().replace(/\s+/g, ' ').toLowerCase();
    return term.length <= 10000 ? term : '';
}

function quickTargets(subreddit, author, keyword) {
    const targets = [];
    if (typeof keyword === 'string' && keyword) targets.push({ term: keyword, label: '“' + (keyword.length > 80 ? keyword.slice(0, 79) + '…' : keyword) + '”', block: 'blocklist', allow: 'whitelist' });
    if (subreddit) targets.push({ term: subreddit, label: 'r/' + subreddit, block: 'subreddits', allow: 'allowSubreddits' });
    if (author) targets.push({ term: author, label: 'u/' + author, block: 'users', allow: 'allowUsers' });
    return targets;
}

function quickPostTargets(post, keyword) {
    if (!post || (!postMetadata(post).matches(redditPostCard) && !getPostIdentity(post))) return [];
    return quickTargets(getSubreddit(post), getAuthor(post), keyword);
}

function closeQuickMenu(restoreFocus) {
    if (!quickMenu) return;
    quickMenu.remove();
    if (restoreFocus && quickAnchor && quickAnchor.isConnected) quickAnchor.focus({ preventScroll: true });
    quickMenu = quickAnchor = null;
}

function showQuickFeedback(message, undo) {
    const parent = dialogElement && dialogElement.open ? dialogElement : document.body;
    if (!quickFeedback || quickFeedback.parentNode !== parent) {
        quickFeedback = uiNode('div', 'raf-quick-feedback');
        quickFeedback.dataset.rafTheme = currentTheme();
        quickFeedback.dataset.redditFilterUi = 'true';
        parent.append(quickFeedback);
    }
    const container = quickFeedback, entry = uiNode('div'), status = uiNode('span', '', message);
    status.setAttribute('role', 'status');
    entry.append(status);
    if (undo) {
        const button = uiNode('button', '', 'Undo');
        button.type = 'button';
        button.addEventListener('click', () => { button.disabled = true; undo(); expire(); });
        entry.append(button);
    }
    function expire() {
        entry.remove();
        if (!container.childElementCount) { container.remove(); if (quickFeedback === container) quickFeedback = null; }
    }
    let timer;
    const schedule = () => { clearTimeout(timer); timer = setTimeout(expire, 12000); };
    const pause = () => clearTimeout(timer);
    for (const event of ['mouseenter', 'focusin']) entry.addEventListener(event, pause);
    for (const event of ['mouseleave', 'focusout']) entry.addEventListener(event, schedule);
    container.append(entry);
    schedule();
}

function openQuickMenu(targets, x, y, anchor) {
    closeQuickMenu(false);
    const menu = quickMenu = uiNode('div', 'raf-quick-menu');
    menu.dataset.rafTheme = currentTheme();
    quickAnchor = anchor;
    menu.dataset.redditFilterUi = 'true';
    menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', 'Reddit filters');
    function action(label, handler) {
        const button = uiNode('button', '', label);
        button.type = 'button';
        button.addEventListener('click', () => { closeQuickMenu(false); handler(); });
        menu.append(button);
    }
    for (const item of targets) {
        for (const list of [item.block, item.allow]) {
            const allow = list === item.allow;
            const term = item.term;
            const present = hasFilter(list, term);
            const label = present ? (allow ? 'Remove from allowlist: ' : 'Unblock ') : (allow ? 'Allow ' : 'Block ');
            action(label + item.label, () => {
                editFilter(list, term, !present).then(id => {
                    if (!id) { showQuickFeedback('This filter already changed. Open the menu again.'); return; }
                    const message = present ? (allow ? 'Removed from allowlist: ' : 'Unblocked ') : (allow ? 'Allowed ' : 'Blocked ');
                    showQuickFeedback(message + item.label, () => {
                        undoFilter(id).then(undone => {
                            showQuickFeedback(undone ? 'Undid filter change.' : 'This filter changed again. Undo skipped.');
                        }).catch(error => showQuickFeedback(error.message));
                    });
                }).catch(error => showQuickFeedback(error.message));
            });
        }
    }
    if (!dialogElement) action('Manage filters', manageFilters);
    (dialogElement && dialogElement.open ? dialogElement : document.body).append(menu);
    const rect = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(x, innerWidth - rect.width - 8)) + 'px';
    menu.style.top = Math.max(8, Math.min(y, innerHeight - rect.height - 8)) + 'px';
    menu.firstElementChild.focus({ preventScroll: true });
}

function setupQuickFilters(open) {
    manageFilters = open;
    document.addEventListener('contextmenu', event => {
        closeQuickMenu(false);
        const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
        const target = path.find(node => node.nodeType === 1 && node.isConnected);
        if (!target || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
        if (path.some(node => node.nodeType === 1 && (node.isContentEditable ||
            (node.matches(nativeContextControls) && !node.matches(postSurfaceLink))))) return;
        const post = path.reduce((found, node) => found || (node.nodeType === 1 && findPost(node)), null);
        if (!post) return;
        const keyword = selectedKeyword(post, target, window.getSelection());
        const link = path.find(node => node.nodeType === 1 && node.matches('a[href]'));
        if (!keyword && link && !link.matches(postSurfaceLink)) return;
        const targets = quickPostTargets(post, keyword);
        if (!targets.length) return;
        event.preventDefault();
        event.stopPropagation();
        const rect = target.getBoundingClientRect();
        openQuickMenu(targets, event.clientX || rect.left, event.clientY || rect.bottom, document.activeElement);
    }, true);
    document.addEventListener('pointerdown', event => {
        if (quickMenu && !quickMenu.contains(event.target)) closeQuickMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && quickMenu) { event.preventDefault(); event.stopPropagation(); closeQuickMenu(true); }
        if (event.defaultPrevented || event.key !== 'F10' || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
        const target = event.target;
        if (!target || target.nodeType !== 1 || target.isContentEditable || target.closest('input, textarea, select, [role="textbox"], shreddit-comment, .thing.comment')) return;
        const post = findPost(target);
        const targets = quickPostTargets(post, post && selectedKeyword(post, target, window.getSelection()));
        if (!targets.length) return;
        event.preventDefault();
        const rect = target.getBoundingClientRect();
        openQuickMenu(targets, rect.left, rect.bottom, target);
    }, true);
    window.addEventListener('scroll', event => {
        if (quickMenu && event.target !== quickMenu) closeQuickMenu(false);
    }, { capture: true, passive: true });
    window.addEventListener('resize', () => closeQuickMenu(false));
}

export { closeQuickMenu, openQuickMenu, quickTargets, setupQuickFilters };
