import { backupFields, backupObject } from '../content-manager-shared/lists.mjs';

// Standalone modules default to Reddit. The Bluesky bundle sets its platform before loading these rules.
const activePlatform = typeof contentManagerPlatform === 'undefined' ? 'reddit' : contentManagerPlatform;
const redditLabels = {
    title: 'Title',
    body: 'Body',
    url: 'Link',
    alt: 'Image description',
    subreddit: 'Subreddit',
    author: 'Author',
    any: 'Any field'
};

const blueskyLabels = {
    title: 'Link preview title', body: 'Post text', url: 'Link', alt: 'Image description',
    author: 'Author', any: 'Any field'
};
function labelsFor(platform) { return platform === 'bluesky' ? blueskyLabels : redditLabels; }
const regexFieldLabels = labelsFor(activePlatform);

function regexRuleId() {
    const bytes = new Uint8Array(8);
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function validateRegexRules(value, platform = activePlatform) {
    if (value === undefined) value = [];
    if (!Array.isArray(value) || value.length > 500) throw new Error('Use at most 500 regex rules.');
    const ids = new Set(), rules = [];
    for (const item of value) {
        backupObject(item, 'Regex rule');
        backupFields(item, ['id', 'action', 'field', 'pattern', 'enabled'], 'Regex rule');
        if (item.action !== 'block' && item.action !== 'allow') throw new Error('Regex action must be block or allow.');
        if (typeof item.field !== 'string' || !Object.prototype.hasOwnProperty.call(labelsFor(platform), item.field)) throw new Error('Choose a supported regex field.');
        if (typeof item.enabled !== 'boolean') throw new Error('Regex enabled must be true or false.');
        if (typeof item.pattern !== 'string' || !item.pattern.trim() || item.pattern.length > 1000)
            throw new Error('Regex patterns must have 1 to 1,000 characters.');
        let id = item.id;
        if (id === undefined) {
            do { id = regexRuleId(); } while (ids.has(id));
        } else if (typeof id !== 'string' || !/^[a-f0-9]{1,32}$/.test(id) || ids.has(id)) {
            throw new Error(ids.has(id) ? 'Duplicate regex rule ID.' : 'Invalid regex rule ID.');
        }
        ids.add(id);
        rules.push({ id, action: item.action, field: item.field, pattern: item.pattern, enabled: item.enabled });
    }
    return rules;
}

function createRegexRule() {
    return { id: regexRuleId(), action: 'block', field: 'any', pattern: '', enabled: false };
}

function stripRegexIds(rules, platform = activePlatform) {
    return validateRegexRules(rules, platform).map(rule => ({ action: rule.action, field: rule.field, pattern: rule.pattern, enabled: rule.enabled }));
}

// Only this worker compiles user-entered expressions. Never run them on the page thread.
function patternWorker() {
    let rules;
    self.onmessage = function (event) {
        const data = event.data;
        const validating = data.fields === null;
        let invalid = null;
        if (data.rules) {
            rules = data.rules.map(rule => {
                try {
                    const re = new RegExp(rule.pattern, 'iu');
                    if (re.test('')) return { rule, error: 'Pattern matches empty text' };
                    // Probes catch common assertions. Only the actual input can settle every case.
                    if (validating) for (const sample of ['a', rule.pattern.slice(0, 64)]) {
                        const hit = re.exec(sample);
                        if (hit && !hit[0]) return { rule, error: 'Pattern matches empty text' };
                    }
                    return { rule, re };
                } catch (e) {
                    return { rule, error: e.name === 'SyntaxError' ? 'Invalid regular expression: ' + e.message.replace(/^Invalid regular expression:\s*/i, '') : 'Pattern could not run' };
                }
            });
        }
        for (const entry of rules) {
            const rule = entry.rule;
            if (validating) {
                if (entry.error) { self.postMessage(entry); return; }
                continue;
            }
            const values = data.fields[rule.field] || [];
            for (let slot = 0; slot < values.length; slot++) {
                let hit, error = entry.error;
                if (!error) {
                    try { hit = entry.re.exec(values[slot]); }
                    catch (e) { error = 'Pattern could not run'; }
                    if (hit && !hit[0]) error = 'Pattern matches empty text';
                }
                if (error) {
                    invalid = { error, rule };
                    // Never hide a post when its Allow check failed.
                    if (rule.action === 'allow') { self.postMessage({ invalid }); return; }
                    continue;
                }
                if (!hit) continue;
                self.postMessage({ match: rule, slot, start: hit.index, end: hit.index + hit[0].length, invalid });
                return;
            }
        }
        self.postMessage({ invalid });
    };
    self.postMessage({ ready: true });
}

function patternQueue(rules, timeout) {
    let worker, objectUrl, pending, timer, failed, closed = false, lastTimeout = -Infinity, resumeAt = Infinity;
    const cooldown = 30000, queue = [];

    function retire(error) {
        clearTimeout(timer);
        const old = worker;
        worker = null;
        if (old) old.terminate();
        if (objectUrl) {
            try { URL.revokeObjectURL(objectUrl); } catch (e) { /* The worker is already gone. */ }
            objectUrl = '';
        }
        if (pending) pending.resolve(error);
        pending = null;
    }

    function stop(error, delay) {
        failed = error;
        resumeAt = delay === undefined ? Infinity : delay;
        retire(error);
        while (queue.length) queue.shift().resolve(error);
    }

    function expired(startup) {
        const error = { error: startup ? 'Pattern worker startup timeout' : 'Pattern timeout' };
        const now = performance.now(), repeated = now - lastTimeout < cooldown;
        lastTimeout = now;
        // Never replay the timed-out input. Bound restarts on repeated bad inputs.
        if (repeated) { stop(error, now + cooldown); return; }
        retire(error);
        pump();
    }

    function arm(startup) {
        const budget = startup ? 5000 : timeout || 750, deadline = performance.now() + budget;
        timer = setTimeout(() => {
            // A blocked page may dispatch an overdue timer before a finished reply.
            const late = Math.max(0, performance.now() - deadline);
            timer = setTimeout(() => expired(startup), Math.min(50, late));
        }, budget);
    }

    function send(first) {
        arm(false);
        try { worker.postMessage({ rules: first ? rules : undefined, fields: pending.fields }); }
        catch (e) { stop({ error: 'Pattern worker unavailable' }); }
    }

    function pump() {
        if (pending || !queue.length) return;
        pending = queue.shift();
        if (worker) { send(false); return; }
        connect();
    }

    function connect() {
        if (closed) return;
        if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
            stop({ error: 'Pattern worker unavailable' });
            return;
        }
        try {
            const source = '(' + patternWorker.toString() + ')();';
            objectUrl = URL.createObjectURL(new Blob([source], { type: 'application/javascript' }));
            const active = worker = new Worker(objectUrl);
            arm(true);
            active.onerror = active.onmessageerror = () => {
                if (worker === active) stop({ error: 'Pattern worker failed' });
            };
            active.onmessage = event => {
                if (active !== worker || !pending) return;
                clearTimeout(timer);
                if (event.data.ready) { send(true); return; }
                if (event.data.error) { stop(event.data); return; }
                pending.resolve(event.data);
                pending = null;
                pump();
            };
        } catch (e) {
            stop({ error: 'Pattern worker unavailable' });
        }
    }

    return {
        run(fields) {
            if (failed && resumeAt !== Infinity && performance.now() >= resumeAt) { failed = null; resumeAt = Infinity; }
            if (failed) return Promise.resolve(failed);
            if (queue.length >= 256) return Promise.resolve({ error: 'Pattern queue full' });
            return new Promise(resolve => {
                queue.push({ fields, resolve });
                if (!pending) pump();
            });
        },
        close() { closed = true; stop({ error: 'Retired revision' }); }
    };
}

function orderedRegexRules(rules) {
    const enabled = (rules || []).filter(rule => rule.enabled);
    return enabled.filter(rule => rule.action === 'allow').concat(enabled.filter(rule => rule.action === 'block'));
}

function checkRegexRules(rules) {
    if (!rules || !rules.length) return Promise.resolve();
    const queue = patternQueue(rules, 1000);
    return queue.run(null).then(answer => {
        queue.close();
        if (!answer.error) return;
        const error = new Error(answer.error + (answer.rule ? ' “' + answer.rule.pattern + '”' : ''));
        if (answer.rule) error.ruleId = answer.rule.id;
        throw error;
    });
}

export { activePlatform, checkRegexRules, createRegexRule, orderedRegexRules, patternQueue, regexFieldLabels, stripRegexIds, validateRegexRules };
