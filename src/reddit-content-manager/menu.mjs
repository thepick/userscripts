import { issues } from './status.mjs';
import { currentTheme } from './ui.mjs';

let menuCommand = null, counterTimer = null;
let showSettings, countBlocked, refreshOpenPanel;

function bindMenu(open, count, refresh) {
    showSettings = open;
    countBlocked = count;
    refreshOpenPanel = refresh;
}

function updateMenuEntry() {
    if (!showSettings || typeof GM_registerMenuCommand !== 'function') return;
    try {
        if (menuCommand !== null) {
            if (typeof GM_unregisterMenuCommand !== 'function') return;
            GM_unregisterMenuCommand(menuCommand);
        }
        menuCommand = GM_registerMenuCommand('Configure Reddit Filter (' + countBlocked() + ' blocked)', showSettings);
    } catch (error) { console.warn('[Reddit Filter] Could not update menu:', error); }
}

function updateCounterSoon() {
    if (counterTimer !== null) return;
    counterTimer = setTimeout(() => {
        counterTimer = null;
        updateMenuEntry();
        if (refreshOpenPanel) refreshOpenPanel();
        let notice = document.querySelector('.raf-notice');
        if (issues.size && document.body) {
            if (!notice) {
                notice = document.createElement('button'); notice.className = 'raf-notice'; notice.dataset.redditFilterUi = 'true';
                notice.addEventListener('click', showSettings); document.body.append(notice);
            }
            notice.dataset.rafTheme = currentTheme();
            notice.textContent = 'Reddit Filter needs attention. Open settings for details.';
        } else if (notice) notice.remove();
    }, 100);
}

export { bindMenu, updateCounterSoon, updateMenuEntry };
