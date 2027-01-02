import { runAsync } from './runtime.mjs';
import { readConfiguration } from './storage.mjs';
import { clearIssue, reportIssue } from './status.mjs';
import { setRules } from './decisions.mjs';

let activeConfiguration, storageRefresh = null, refreshAgain = false, settingsRevision = '';
let configurationChanged = () => {};

function onConfigurationChange(listener) {
    configurationChanged = listener;
}

const refreshConfiguration = runAsync(function* () {
    if (storageRefresh) { refreshAgain = true; return storageRefresh; }
    storageRefresh = (runAsync(function* () {
        do {
            refreshAgain = false;
            try {
                const value = yield readConfiguration();
                if (value.warnings.length) reportIssue('settings', value.warnings.join('\n'));
                else clearIssue('settings');
                if (value.rejectedEdits.size) reportIssue('filter-limit', 'One or more concurrent filter edits exceeded the list limit and were skipped.');
                else clearIssue('filter-limit');
                if (value.revision !== settingsRevision) {
                    yield setRules(value.blocklist, value.whitelist, value.redditFilters, value.local);
                    settingsRevision = value.revision;
                    activeConfiguration = value;
                    configurationChanged();
                }
                clearIssue('load');
            } catch (e) {
                reportIssue('load', 'Could not read saved filters. Your last valid filters are unchanged. Check userscript storage and retry.');
            }
        } while (refreshAgain);
    }))();
    try { yield storageRefresh; } finally { storageRefresh = null; if (refreshAgain) void refreshConfiguration(); }
});

export { activeConfiguration, onConfigurationChange, refreshConfiguration };
