import { decideFilters, regexFields, webAddress } from '../content-manager-shared/engine.mjs';
import { createPatternPreview } from '../content-manager-shared/preview.mjs';
import { localRules } from '../content-manager-shared/rules.mjs';

function createBlueskyPreview(find, readDraft, onResult) {
    const preview = createPatternPreview(onResult);
    function renderPreview() {
        preview.cancel();
        const field = find('bcm-preview-field').value;
        const value = find('bcm-preview').value.trim(), result = find('bcm-preview-result');
        result.hidden = !value;
        result.dataset.blocked = result.dataset.error = 'false';
        if (!value) return;
        try {
            const draft = readDraft(), options = draft.blueskyFilters;
            const fields = { title: [], body: [], url: [], author: [], alt: [] };
            let general = value;
            if (field === 'author') {
                fields.author.push(normalizeUsername('@' + value.replace(/^@/, '')));
                general = fields.author[0];
            } else if (field === 'url' && /^[a-z][a-z0-9+.-]*:/i.test(value)) {
                const link = webAddress(value, 'bsky.app');
                if (!link) {
                    result.textContent = 'Only external web links are checked.';
                    return;
                }
                fields.url.push(link.address);
                general = link.slug;
            } else fields[field].push(value);
            const name = fields.author[0];
            const allowed = name && (options.allowedAccounts.includes(name) ||
                (draft.autoWhitelistEnabled && whitelistedUsers.has(name))) ? name : regexMatchAny(general, draft.manualWhitelistTerms);
            const account = name && options.blockedAccounts.includes(name) ? { rule: name } : null;
            const hit = decideFilters({fields}, allowed, account, [{text:general}], compileTerms(draft.filteredTerms),
                localRules(draft.local), null);
            if (hit) {
                result.dataset.blocked = String(!allowed);
                result.textContent = allowed ? 'Allowed by “' + allowed + '”.' :
                    'Blocked by “' + hit.rule + '”' + (hit.scoped ? ' in this field.' : '.');
                return;
            }
            preview.run(draft.local.regexRules, regexFields({fields}), result);
        } catch (error) {
            result.dataset.error = 'true';
            result.textContent = 'Could not test this rule. ' + error.message;
        }
    }
    renderPreview.cancel = preview.cancel;
    return renderPreview;
}
