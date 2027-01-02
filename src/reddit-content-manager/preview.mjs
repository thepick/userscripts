import { compileRules, matchBlock } from '../content-manager-shared/matcher.mjs';
import { normalizeList, readAllowlist, readNames } from './backups.mjs';
import { checkFields, localRules } from '../content-manager-shared/rules.mjs';
import { externalAddress } from './reddit.mjs';
import { createPatternPreview } from '../content-manager-shared/preview.mjs';

function previewFields(value, field) {
    value = value.trim();
    if (field === 'subreddit') value = value.replace(/^r\//i, '').trim();
    if (field === 'author') value = value.replace(/^(?:u|user)\//i, '').trim();
    const text = value.toLowerCase();
    const fields = { title: [], body: [], url: [], alt: [], subreddit: [], author: [], any: [] };
    let general = field === 'subreddit' || field === 'author' ? '' : text;
    if (field === 'url' && /^[a-z][a-z0-9+.-]*:/i.test(value)) {
        const link = externalAddress(value);
        if (!link) return { fields, general: '', message: 'Only external web links are checked.' };
        fields.url = [link.address];
        fields.any = [link.address];
        general = link.slug;
    } else if (field === 'any') {
        fields.any = [value];
    } else {
        fields[field] = [value];
        fields.any = [value];
    }
    return { fields, general, message: null };
}

function createRulePreview(find, models, readLocalDraft, readRegexRules, readLegacy, onResult) {
    let previewSignature = '', previewBlock = [], previewWhite = [], previewLocal = {};
    let names;
    const { run, cancel } = createPatternPreview(onResult);
    function renderPreview() {
        cancel();
        const rawText = find('raf-preview').value, text = rawText.toLowerCase();
        const result = find('raf-preview-result');
        result.hidden = !text.trim();
        if (result.hidden) return;
        const signature = JSON.stringify([models.blocklist.getText(), models.whitelist.getText(), models.exceptions.getText(), models.fields.getText(),
            models.users.getText(), models.subreddits.getText(), readLegacy ? readLegacy() : []]);
        try {
            if (signature !== previewSignature) {
                previewSignature = null;
                const keywords = normalizeList(models.blocklist.getText().split('\n'));
                previewBlock = compileRules(keywords);
                const allowed = readAllowlist(models.whitelist.getText());
                previewWhite = compileRules(normalizeList(allowed.whitelist));
                const legacy = new Set(readLegacy ? readLegacy() : []);
                names = {
                    author: { allow: new Set(allowed.allowUsers), block: new Set(readNames(models.users.getText(), true)) },
                    subreddit: { allow: new Set(allowed.allowSubreddits), block: new Set(readNames(models.subreddits.getText(), false)
                        .concat(keywords.filter(term => legacy.has(term)))) }
                };
                previewLocal = localRules(readLocalDraft(['fields', 'exceptions']));
                previewSignature = signature;
            }
            const field = find('raf-preview-field').value;
            const preview = previewFields(rawText, field), fields = preview.fields, general = preview.general;
            if (preview.message) {
                result.dataset.blocked = result.dataset.error = 'false';
                result.textContent = preview.message;
                return;
            }
            const name = names[field] && fields[field][0].toLowerCase();
            const nameHit = { rule: (field === 'author' ? 'u/' : 'r/') + name };
            const white = name && names[field].allow.has(name) ? nameHit :
                matchBlock(field === 'subreddit' ? 'r/' + name : general, previewWhite);
            const block = white ? null : name && names[field].block.has(name) ? nameHit :
                matchBlock(general, previewBlock, previewLocal.exceptions) || checkFields({fields}, previewLocal);
            if (white || block) {
                result.dataset.blocked = String(!white && Boolean(block));
                result.dataset.error = 'false';
                result.textContent = white ? 'Allowed by “' + white.rule + '”.' : block ?
                    'Blocked by “' + block.rule + '”' + (block.scoped ? ' in this field.' : '.') : 'No rule matches this sample.';
                return;
            }
            run(readRegexRules ? readRegexRules() : [], fields, result);
        } catch (e) {
            result.dataset.blocked = 'false';
            result.dataset.error = 'true';
            result.textContent = 'Could not test this rule. ' + e.message;
        }
    }
    renderPreview.cancel = cancel;
    return renderPreview;
}

export { createRulePreview, previewFields };
