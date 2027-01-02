import { bindMenu, updateCounterSoon, updateMenuEntry } from './menu.mjs';
import { refreshPanel, refreshPanelStatus, showConfig } from './settings.mjs';
import { blockedPosts, collectPosts, observePosts, rescanFeed } from './feed.mjs';
import { watchIssues } from './status.mjs';
import { listenForEdits, onSettingsSaved } from './storage.mjs';
import { onConfigurationChange, refreshConfiguration } from './configuration.mjs';
import { dialogElement, refreshTheme } from './ui.mjs';
import { runAsync } from './runtime.mjs';
import { CSS } from './styles.mjs';
import { flushMemory, loadMemory } from './cache.mjs';
import { checkRoute, watchNavigation } from './navigation.mjs';
import { setupQuickFilters } from './quick-actions.mjs';

function connect() {
    bindMenu(showConfig, () => blockedPosts.size, refreshPanel);
    watchIssues(changed => {
        if (changed) updateCounterSoon();
        refreshPanelStatus();
    });
    onSettingsSaved(refreshConfiguration);
    onConfigurationChange(() => {
        rescanFeed();
        if (dialogElement) dialogElement.dispatchEvent(new Event('raf-remote-settings'));
    });
}

const main = runAsync(function* () {
    if (!document.documentElement) yield new Promise(resolve => { const observer = new MutationObserver(() => { if (document.documentElement) { observer.disconnect(); resolve(); } }); observer.observe(document, { childList: true }); });
    const style = document.createElement('style'); style.dataset.redditFilter = 'true'; style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
    yield refreshConfiguration(); yield loadMemory();
    if (!document.body) yield new Promise(resolve => { const observer = new MutationObserver(() => { if (document.body) { observer.disconnect(); resolve(); } }); observer.observe(document.documentElement, { childList: true, subtree: true }); });
    watchNavigation(); updateMenuEntry(); observePosts(); collectPosts(document.body); setupQuickFilters(showConfig);
    yield listenForEdits(refreshConfiguration);
    window.addEventListener('focus', () => void refreshConfiguration());
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof colorScheme.addEventListener === 'function') {
        colorScheme.addEventListener('change', refreshTheme);
    }
    window.addEventListener('pagehide', () => void flushMemory());
    document.addEventListener('visibilitychange', () => { if (document.hidden) void flushMemory(); else { checkRoute(); void refreshConfiguration(); } });
});

export { connect, main };
