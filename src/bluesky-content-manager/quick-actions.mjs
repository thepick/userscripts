let quickMenu = null, quickAnchor = null, quickFeedback = null;
function selectedPostKeyword(post, target, selection) {
    if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return '';
    const range = selection.getRangeAt(0);
    const surfaceAt = node => {
        const parent = node.nodeType === 1 ? node : node.parentElement;
        return postTextSurface(parent, post);
    };
    const surface = surfaceAt(range.startContainer);
    if (!surface || !post.contains(surface) || !surface.contains(target) || surface !== surfaceAt(range.endContainer)) return '';
    const keyword = selection.toString().trim().replace(/\s+/g, ' ').toLowerCase();
    return keyword.length <= 10000 ? keyword : '';
}
function quickTargets(authorIds, keyword) {
    const targets = [];
    if (keyword) targets.push({
        terms: [keyword], label: '“' + (keyword.length > 80 ? keyword.slice(0, 79) + '…' : keyword) + '”',
        block: 'filteredTerms', allow: 'manualWhitelistTerms'
    });
    const accounts = Array.from(new Set(authorIds.map(id => blueskyAccount(id)).filter(Boolean)));
    if (accounts.length) {
        const did = accounts.find(id => id.startsWith('@did:')), handle = accounts.find(id => !id.startsWith('@did:'));
        if (did) accounts.unshift(accounts.splice(accounts.indexOf(did), 1)[0]);
        targets.push({ terms: accounts, label: handle || did.slice(1), block: 'blockedAccounts', allow: 'allowedAccounts' });
    }
    return targets;
}
function closeQuickMenu(restoreFocus) {
    if (!quickMenu) return;
    quickMenu.remove();
    if (restoreFocus && quickAnchor && quickAnchor.isConnected) quickAnchor.focus({ preventScroll: true });
    quickMenu = quickAnchor = null;
}
function showQuickFeedback(message, undo) {
    const parent = configDialog && configDialog.open ? configDialog : document.body;
    if (!quickFeedback || quickFeedback.parentNode !== parent) {
        quickFeedback = element('div', 'bcm-quick-feedback');
        quickFeedback.dataset.bcmUi = '';
        parent.append(quickFeedback);
    }
    quickFeedback.dataset.bcmTheme = theme();
    const container = quickFeedback, entry = element('div'), status = element('span', '', message);
    status.setAttribute('role', 'status');
    entry.append(status);
    function expire() {
        entry.remove();
        if (!container.childElementCount) { container.remove(); if (quickFeedback === container) quickFeedback = null; }
    }
    let timer;
    const schedule = () => { clearTimeout(timer); timer = setTimeout(expire, 12000); };
    const pause = () => clearTimeout(timer);
    for (const event of ['mouseenter', 'focusin']) entry.addEventListener(event, pause);
    for (const event of ['mouseleave', 'focusout']) entry.addEventListener(event, schedule);
    if (undo) {
        const button = element('button', '', 'Undo');
        button.type = 'button';
        button.addEventListener('click', () => { button.disabled = true; undo(); expire(); });
        entry.append(button);
    }
    container.append(entry);
    schedule();
}
function openQuickMenu(targets, x, y, anchor) {
    closeQuickMenu(false);
    const menu = quickMenu = element('div', 'bcm-quick-menu');
    menu.dataset.bcmTheme = theme();
    quickAnchor = anchor;
    menu.dataset.bcmUi = '';
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Bluesky filters');
    function addAction(label, handle) {
        const button = element('button', '', label);
        button.type = 'button';
        button.addEventListener('click', () => { closeQuickMenu(false); handle(); });
        menu.append(button);
    }
    for (const item of targets) {
        for (const list of [item.block, item.allow]) {
            const allow = list === item.allow, values = getFilterList(settings, list);
            const present = item.terms.some(term => values.includes(term));
            const label = present ? (allow ? 'Remove from allowlist: ' : 'Unblock ') : (allow ? 'Allow ' : 'Block ');
            addAction(label + item.label, () => {
                persistFilterChange(list, item.terms, !present).then(id => {
                    if (!id) { showQuickFeedback('This filter already changed. Open the menu again.'); return; }
                    const message = present ? (allow ? 'Removed from allowlist: ' : 'Unblocked ') : (allow ? 'Allowed ' : 'Blocked ');
                    void reloadSavedFilters();
                    showQuickFeedback(message + item.label, () => {
                        persistFilterChange(list, [], false, id).then(result => {
                            if (result) void reloadSavedFilters();
                            showQuickFeedback(result ? 'Undid filter change.' : 'This filter changed again or the Undo expired.');
                        }).catch(error => showQuickFeedback(error.message));
                    });
                }).catch(error => showQuickFeedback(error.message));
            });
        }
    }
    if (!configDialog) addAction('Manage filters', showConfigUI);
    (configDialog && configDialog.open ? configDialog : document.body).append(menu);
    const rect = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(x, innerWidth - rect.width - 8)) + 'px';
    menu.style.top = Math.max(8, Math.min(y, innerHeight - rect.height - 8)) + 'px';
    menu.firstElementChild.focus({ preventScroll: true });
}
function postQuickTargets(target, link) {
    const post = getPostContainer(target);
    if (!post || !shouldProcessPage()) return [];
    const identity = getPostIdentity(post);
    if (!identity && !post.matches(KNOWN_POST_SELECTOR)) return [];
    const keyword = selectedPostKeyword(post, target, window.getSelection());
    if (link && !keyword) {
        const clicked = ownElement(link, post) && parsePostURL(link.getAttribute('href'));
        if (!clicked || !identity || clicked.url !== identity.url) return [];
    }
    return quickTargets(getAuthorIdentities(post, identity), keyword);
}
function setupQuickFilters() {
    const controls = 'button,input,textarea,select,video,audio,[role="textbox"],[data-bcm-ui]';
    document.addEventListener('contextmenu', event => {
        closeQuickMenu(false);
        const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
        const target = path.find(node => node.nodeType === 1 && node.isConnected);
        if (!target || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
        const image = target.matches('img') && !target.closest('[data-testid="avatar"]');
        if (path.some(node => node.nodeType === 1 && (node.isContentEditable || node.matches(controls + ',' + QUOTE_SELECTOR) ||
            (!image && node.matches('[role="button"]:not(a[href])'))))) return;
        const link = path.find(node => node.nodeType === 1 && node.matches('a[href]'));
        const targets = postQuickTargets(target, image ? null : link);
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
        if (event.key === 'Escape' && quickMenu) {
            event.preventDefault(); event.stopPropagation(); closeQuickMenu(true); return;
        }
        if (event.defaultPrevented || event.key !== 'F10' || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
        const target = event.target;
        if (!target || target.nodeType !== 1 || target.isContentEditable || target.closest(controls + ',' + QUOTE_SELECTOR)) return;
        const targets = postQuickTargets(target);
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
