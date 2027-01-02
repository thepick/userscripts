import { compileRules, matchBlock } from './matcher.mjs';
import { normalizeList, readAllowlist, readNames } from './backups.mjs';
import { checkFields, localRules } from './rules.mjs';
import { externalAddress } from './reddit.mjs';
import { orderedRegexRules, patternQueue } from './patterns.mjs';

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
    let previewToken = 0, pending = null, names;
    function cancel() {
        previewToken++;
        if (pending) pending.close();
        pending = null;
    }
    function renderPreview() {
        cancel();
        const rawText = find('raf-preview').value, text = rawText.toLowerCase();
        const result = find('raf-preview-result');
        const token = previewToken;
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
            const regexRules = orderedRegexRules(readRegexRules ? readRegexRules() : []);
            if (!regexRules.length) {
                result.dataset.blocked = 'false';
                result.dataset.error = 'false';
                result.textContent = 'No rule matches this sample.';
                return;
            }
            result.dataset.blocked = 'false';
            result.dataset.error = 'false';
            result.textContent = 'Checking regular expressions…';
            const queue = pending = patternQueue(regexRules, 750);
            queue.run(fields).then(answer => {
                if (token !== previewToken) return;
                queue.close();
                pending = null;
                if (!result.isConnected) return;
                if (answer.invalid && !answer.match) answer = answer.invalid;
                if (answer && answer.error) {
                    result.dataset.blocked = 'false';
                    result.dataset.error = 'true';
                    result.textContent = 'Could not test this rule. ' + answer.error +
                        (answer.rule ? ' “' + answer.rule.pattern + '”' : '');
                    if (onResult) onResult();
                    return;
                }
                const match = answer && answer.match;
                result.dataset.blocked = String(Boolean(match && match.action === 'block'));
                result.dataset.error = 'false';
                result.textContent = match ? (match.action === 'allow' ? 'Allowed by regex “' : 'Blocked by regex “') +
                    match.pattern + '”.' : 'No rule matches this sample.';
                if (onResult) onResult();
            }).catch(error => {
                if (token !== previewToken || !result.isConnected) return;
                result.dataset.blocked = 'false';
                result.dataset.error = 'true';
                result.textContent = 'Could not test this rule. ' + error.message;
            });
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
