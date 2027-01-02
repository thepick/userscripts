import { compileRules, matchBlock } from './matcher.mjs';
import { normalizeList, readAllowlist } from './backups.mjs';
import { checkFields, localRules } from './rules.mjs';
import { externalAddress } from './reddit.mjs';

function createRulePreview(find, models, readLocalDraft) {
    let previewSignature = '', previewBlock = [], previewWhite = [], previewLocal = {};
    return function renderPreview() {
        const text = find('raf-preview').value.toLowerCase();
        const result = find('raf-preview-result');
        result.hidden = !text.trim();
        if (result.hidden) return;
        const signature = JSON.stringify([models.blocklist.getText(), models.whitelist.getText(), models.exceptions.getText(), models.fields.getText()]);
        try {
            if (signature !== previewSignature) {
                previewSignature = null;
                previewBlock = compileRules(normalizeList(models.blocklist.getText().split('\n')));
                previewWhite = compileRules(normalizeList(readAllowlist(models.whitelist.getText()).whitelist));
                previewLocal = localRules(readLocalDraft());
                previewSignature = signature;
            }
            const field = find('raf-preview-field').value;
            const fields = { title: [], body: [], url: [], alt: [] };
            fields[field] = [text];
            let general = text;
            if (field === 'url') {
                try {
                    if (/^[a-z][a-z0-9+.-]*:/i.test(text)) {
                        const link = externalAddress(text);
                        if (!link) {
                            result.dataset.blocked = result.dataset.error = 'false';
                            result.textContent = 'Only external web links are checked.';
                            return;
                        }
                        fields.url = [link.address];
                        general = link.slug;
                    }
                } catch (error) { /* A partial hostname or path can also be tested. */ }
            }
            const white = matchBlock(general, previewWhite);
            const block = white ? null : matchBlock(general, previewBlock, previewLocal.exceptions) || checkFields({fields}, previewLocal);
            result.dataset.blocked = String(!white && Boolean(block));
            result.dataset.error = 'false';
            result.textContent = white ? 'Allowed by “' + white.rule + '”.' : block ?
                'Blocked by “' + block.rule + '”' + (block.scoped ? ' in this field.' : '.') : 'No rule matches this sample.';
        } catch (e) {
            result.dataset.blocked = 'false';
            result.dataset.error = 'true';
            result.textContent = 'Could not test this rule. ' + e.message;
        }
    };
}

export { createRulePreview };
