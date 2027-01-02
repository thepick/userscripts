import { orderedRegexRules, patternQueue } from '../content-manager-shared/patterns.mjs';
import { localRules, validateLocalRules } from '../content-manager-shared/rules.mjs';

let currentLocal = localRules(validateLocalRules()), activePatterns = null;
function installSettings(value) {
    const next = validateSettings(value);
    if (JSON.stringify(next) !== JSON.stringify(settings)) {
        contextEpoch++;
        contextInput = "";
    }
    settings = next;
    resetAI();
    ({ filteredTerms, manualWhitelistTerms, autoWhitelistEnabled, altTextEnforcementEnabled } = settings);
    if (activePatterns) activePatterns.close();
    const enabled = orderedRegexRules(settings.local.regexRules);
    activePatterns = enabled.length ? patternQueue(enabled, 750) : null;
    clearIssue('regex');
    currentLocal = localRules(settings.local);
    blockedAccountSet = new Set(settings.blueskyFilters.blockedAccounts);
    allowedAccountSet = new Set(settings.blueskyFilters.allowedAccounts);
    compileTerms(filteredTerms); compileTerms(manualWhitelistTerms);
}
