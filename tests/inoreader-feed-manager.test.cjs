const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.join(__dirname, '..', 'inoreader-feed-manager.user.js');
const source = fs.readFileSync(file, 'utf8').replace('    function init() {',
    '    globalThis.api = { settings, commit, enqueue, results, samples, notices, tryPattern, examples, patternWorker }; function init() {');

function start(storage = {}, fail = () => false) {
    const tasks = [];
    const context = {
        document: { body: {}, querySelectorAll: () => [] },
        MutationObserver: class { observe() {} },
        GM_getValue: (k, def) => k in storage ? storage[k] : def,
        GM_setValue(k, value) {
            if (fail(k)) throw Error('Unavailable');
            storage[k] = value;
        },
        GM_deleteValue(k) { delete storage[k]; },
        GM_addStyle() {}, GM_registerMenuCommand() {}, GM_unregisterMenuCommand() {},
        setTimeout(fn) { tasks.push(fn); }, clearTimeout() {},
        console: { warn() {} }
    };
    vm.runInNewContext(source, context);
    return Object.assign(context.api, {
        process(...items) {
            items.forEach(context.api.enqueue);
            while (tasks.length) tasks.shift()();
        }
    });
}
function card(id, title, feed = '', url = '') {
    return {
        dataset: { aid: id }, title, feed, url, desc: '',
        querySelector(selector) {
            if (selector.includes('article_title')) return this.title ? { textContent: this.title, href: this.url } : null;
            if (selector.includes('article_feed')) return { textContent: this.feed };
            return { textContent: this.desc };
        }
    };
}
const hidden = item => item.dataset.ifmHidden === '1';

test('upgrade and regex-only save preserve exact legacy values and capture a backup', () => {
    const original = { blocklist: '[ "a.b", "x+y", "ไทย", "Café", "a.b" ]', whitelist: '["MMA","UFC"]' };
    const data = { ...original };
    const api = start(data);
    assert.deepEqual(data, original);
    assert.equal(api.commit(api.settings), false);
    assert.deepEqual(data, original);
    api.commit({ ...api.settings, regexRules: [{ enabled: false, name: 'Test', field: 'Title', pattern: 'x+' }] });
    assert.equal(JSON.parse(data.inoreaderBackup211).version, source.match(/^\/\/\s+@version\s+(\S+)/m)[1]);
    for (const k of Object.keys(original)) {
        assert.equal(data[k], original[k]);
        assert.equal(JSON.parse(data.inoreaderBackup211)[k], original[k]);
    }
});

test('a later save keeps the original 2.11 backup and current lists intact', () => {
    const original = {
        inoreaderBackup211: JSON.stringify({ version: '2.11', whitelist: '["Before"]' }),
        whitelist: '["Keep"]', blocklist: '["Block"]', exemptFeeds: '["News"]',
        regexRules: '[{"name":"Sport","field":"URL","pattern":"sport","enabled":true}]'
    };
    const data = { ...original };
    const api = start(data);
    api.commit({ ...api.settings, sensitivity: 'High' });
    assert.deepEqual(data, { ...original, sensitivity: 'High' });
});

test('stale or damaged settings cannot overwrite either list', () => {
    const storage = { blocklist: '[', whitelist: '["Keep"]' };
    const broken = start(storage);
    assert.throws(() => broken.commit({ ...broken.settings, whitelist: [] }), /unreadable/);
    assert.deepEqual(storage, { blocklist: '[', whitelist: '["Keep"]' });
    storage.blocklist = '["Valid"]';
    const active = start(storage);
    storage.whitelist = '["Other tab"]';
    assert.throws(() => active.commit({ ...active.settings, blocklist: ['local'] }), /another tab/);
    assert.equal(storage.whitelist, '["Other tab"]');
    assert.equal(storage.blocklist, '["Valid"]');
});

test('failed second write restores first write and retains runtime settings', () => {
    for (const original of ['["First"]', ['First'], undefined]) {
        const data = { whitelist: '["Keep"]' };
        if (original !== undefined) data.blocklist = original;
        const api = start(data, k => k === 'whitelist');
        assert.throws(() => api.commit({ ...api.settings, blocklist: ['Edited'], whitelist: ['New'] }), /restored/);
        assert.deepEqual(data.blocklist, original);
        assert.equal(data.whitelist, '["Keep"]');
        assert.equal(api.settings.whitelist[0], 'Keep');
    }
});

test('distinct stories survive, true duplicate is explained across reloads and cannot hide itself', () => {
    const data = { seenArticles: '[{"keywords":{}}]' };
    const api = start(data);
    const titles = [
        'The Best Styles Photos of 2026',
        'The best TV shows of 2026 and where to stream them',
        'Daughter of Clint Eastwood pays tribute to best dad in the world',
        'Year in review The best thing I saw in Geneva',
        'Boxing Day shopper numbers down almost 10% in UK compared with 2025',
        'Why several Boxing Day swims across the UK were cancelled',
        'VietJet puts Qantas and Virgin on notice as it seeks to shake up domestic flights in Australia'
    ];
    const original = titles.map((t, i) => card(String(i), t));
    api.process(...original);
    assert.equal(original.some(hidden), false);
    assert.ok(JSON.parse(data.seenArticles).every(r => Array.isArray(r.keywords)));
    const reloaded = start(data);
    const copy = card('another', titles[6].replace('shake up', 'shake-up'));
    reloaded.process(original[6], copy);
    assert.equal(hidden(original[6]), false);
    assert.equal(hidden(copy), true);
    assert.equal(reloaded.results[0].earlier, titles[6]);
});

test('delayed metadata, late IDs, reused cards and exact MMA feed exemptions', () => {
    const api = start({ blocklist: '["vance"]' });
    const row = card('', '', '', 'https://example.org/item');
    api.process(row);
    row.title = 'Riverside balloon rescue throughout Lincoln';
    api.process(row);
    row.dataset.aid = 'real';
    api.process(row);
    assert.equal(hidden(row), false);
    assert.equal(api.samples.size, 1);
    row.desc = 'Vance arrived';
    api.process(row);
    assert.equal(hidden(row), true);
    assert.equal(api.results[0].reasons[0].field, 'Description');
    row.feed = 'MMA News';
    api.process(row);
    assert.equal(hidden(row), false);
    assert.equal(api.results.length, 0);
    row.feed = 'MMA News Extra';
    api.process(row);
    assert.equal(hidden(row), true);
    row.dataset.aid = 'new';
    row.title = 'Tropical forest restoration';
    row.desc = '';
    api.process(row);
    assert.equal(hidden(row), false);
});

test('an allowed title overrides a blocked URL while literal boundaries still apply', () => {
    const api = start({ blocklist: '["bang","a.b"]', whitelist: '["Bangkok"]' });
    const items = [card('A', 'Bangkok bang', '', 'https://example.org/bang'), card('B', 'axb'), card('C', 'Angkor temple bang')];
    api.process(...items);
    assert.deepEqual(items.map(hidden), [false, false, true]);
    assert.equal(api.results.length, 1);
    assert.equal(api.results[0].reasons[0].ranges[0][0], 14);
});

test('an allowed URL or late description protects the entire article until the match disappears', () => {
    const api = start({ blocklist: '["sports"]', whitelist: '["ufc","mixed martial arts"]' });
    const row = card('a', 'Sports report', '', 'https://example.org/sports/ufc-news');
    row.desc = 'Sports coverage';
    api.process(row);
    assert.equal(hidden(row), false);
    row.url = 'https://example.org/sports/ufcnews';
    api.process(row);
    assert.equal(hidden(row), true);
    row.desc = 'Sports coverage of Mixed Martial Arts';
    api.process(row);
    assert.equal(hidden(row), false);
    assert.equal(api.results.length, 0);
    row.desc = '';
    api.process(row);
    assert.equal(hidden(row), true);
});

test('whitelisted articles still participate in duplicate detection', () => {
    const api = start({ blocklist: '["sports"]', whitelist: '["ufc"]' });
    const title = 'UFC announces international championship tournament in London';
    const rows = ['a', 'b'].map(id => card(id, title, '', 'https://example.org/sports/' + id));
    api.process(...rows);
    assert.deepEqual(rows.map(hidden), [false, true]);
    assert.equal(api.results[0].earlier, title);
});

test('broken history and failed history writes never disable filtering or touch old blocked records', () => {
    const data = { blocklist: '["topic"]', seenArticles: '[', blockedArticles: 'legacy' };
    const api = start(data, k => k === 'seenArticles');
    const items = [card('a', 'River boat voyage'), card('b', 'Topic')];
    api.process(...items);
    assert.deepEqual(items.map(hidden), [false, true]);
    assert.equal(data.blockedArticles, 'legacy');
    assert.ok(api.notices.size);
});

test('session results and recent samples stay bounded', () => {
    const api = start({ blocklist: '["topic"]' });
    api.process(...Array.from({length: 1001}, (_, i) => card(String(i), 'Topic ' + i)));
    assert.equal(api.samples.size, 1000);
    assert.equal(api.results.length, 500);
});

test('worker rejects broken or empty patterns and matches soccer context in either order', () => {
    const api = start();
    const self = { postMessage(data) { self.result = JSON.parse(JSON.stringify(data)); } };
    vm.runInNewContext('(' + api.patternWorker.toString() + ')()', { self });
    function run(pattern) {
        self.onmessage({data: {pattern, values: [
            'Arsenal held to a draw', 'Heavy defeat for Liverpool', 'Made In Chelsea', 'Liverpool council votes'
        ]}});
        return self.result;
    }
    assert.ok(run('[').error);
    assert.ok(run('.*').error);
    assert.ok(run('(?=Arsenal)').error);
    const matches = run(api.examples['Soccer headlines'].pattern);
    assert.deepEqual(matches.hits.map(hit => hit[0]), [0, 1]);
});

test('a missing worker fails safely without compiling the rule in the page', async () => {
    const api = start();
    const result = await api.tryPattern({pattern: 'foo'}, ['foo']);
    assert.match(result.error, /unavailable/);
});
