import { orderedRegexRules, patternQueue } from '../content-manager-shared/patterns.mjs';

function createPatternPreview(onResult) {
    let previewToken = 0, pending = null;
    function cancel() {
        previewToken++;
        if (pending) pending.close();
        pending = null;
    }
    function run(rules, fields, result) {
        const token = previewToken;
        const regexRules = orderedRegexRules(rules);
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
    }
    return { run, cancel };
}

export { createPatternPreview };
