/*** MENU UI ***/
function scheduleMenu() { if (!menuTimer)
    menuTimer = setTimeout(updateMenuCommand, 100); }
function updateMenuCommand() {
    var _a;
    clearTimeout(menuTimer);
    menuTimer = null;
    if (menuCommandId !== null)
        GM_unregisterMenuCommand(menuCommandId);
    menuCommandId = GM_registerMenuCommand(`Configure Filters (${blockedPosts.size} blocked/hidden; ${aiMatches.size} AI matches; ${aiChecked.size} AI checked${((_a = settings.ai) === null || _a === void 0 ? void 0 : _a.enabled) && Date.now() < aiCooldown ? "; AI waiting" : ""}${issues.size ? '; needs attention' : ''})`, showConfigUI);
    if (configDialog === null || configDialog === void 0 ? void 0 : configDialog.open) {
        updateHistory();
        updateDialogStatus();
    }
    let notice = document.querySelector('.bcm-notice');
    if (issues.size && document.body) {
        if (!notice) {
            notice = document.createElement('button');
            notice.className = 'bcm-notice';
            notice.dataset.bcmUi = '';
            notice.addEventListener('click', showConfigUI);
            document.body.append(notice);
        }
        notice.textContent = 'Content Manager needs attention. Open settings for details.';
    }
    else
        notice === null || notice === void 0 ? void 0 : notice.remove();
}
function element(tag, className, text) { const node = document.createElement(tag); if (className)
    node.className = className; if (text !== undefined)
    node.textContent = text; return node; }
