const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'inoreader-feed-manager.user.js'), 'utf8');
const url = 'https://news.google.com/rss/articles/example';
const title = 'Oversight - The New York Times';
const gap = '\u00a0\u00a0';
const snippet = 'Oversight' + gap + 'The New York TimesTrump speaks' +
    gap + 'NPRTrump responds' + gap + 'Raw StoryTrump visits';

function filter(text, address = url, allow = [], block = ['trump']) {
    const link = { textContent: title, href: address };
    const description = { textContent: text };
    const card = {
        style: {}, dataset: {},
        querySelector(selector) { return selector.includes('article_title') ? link : selector.includes('snippet') ? description : null; },
        remove() { this.removed = true; }
    };
    const storage = { blocklist: JSON.stringify(block), whitelist: JSON.stringify(allow) };
    const context = {
        setTimeout(fn) { fn(); },
        document: { body: {}, querySelectorAll: () => [card] },
        MutationObserver: class { observe() {} },
        GM_getValue: (key, fallback) => key in storage ? storage[key] : fallback,
        GM_setValue: (key, value) => { storage[key] = value; },
        GM_addStyle() {}, GM_registerMenuCommand() {}, GM_unregisterMenuCommand() {}
    };
    // History is now private to this session, so inspect it without saving it.
    vm.runInNewContext(source.replace('    function init() {', '    globalThis.capture = results; function init() {'), context);
    assert.equal(description.textContent, text);
    assert.equal(storage.blockedArticles, undefined);
    const results = JSON.parse(JSON.stringify(context.capture));
    assert.equal(card.dataset.ifmHidden === '1', results.length > 0);
    return results;
}

test('matches a whole word after the first and subsequent Google News publishers', () => {
    for (const publisher of ['The New York Times', 'NPR', 'Raw Story', 'AP News', 'NewsNation', 'Bloomberg.com']) {
        const first = 'Oversight' + gap + 'The New York Times';
        const text = (publisher === 'The New York Times' ? first : first + 'More news' + gap + publisher) + 'Trump speaks';
        const [result] = filter(text);
        assert.ok(result, publisher);
        assert.deepEqual(result.reasons, [{field:'Description', terms:['trump'], ranges:[]}]);
        assert.equal(result.title, title);
        assert.equal(result.url, url);
    }
});

test('recovers acronym starts but does not split a standalone publisher', () => {
    const first = 'Oversight' + gap + 'The New York TimesOther story' + gap;
    assert.equal(filter(first + 'BBC NewsNFL coverage', url, [], ['nfl']).length, 1);
    assert.equal(filter(first + 'ReutersTRUMP speaks').length, 1);
    assert.equal(filter(first + 'NewsNation', url, [], ['nation']).length, 0);
});

test('preserves whitelist, whole words, and phrase boundaries', () => {
    assert.equal(filter(snippet, url, ['trump'], ['responds']).length, 0);
    assert.equal(filter(snippet, url, ['raw story']).length, 0);
    assert.equal(filter(snippet.replace(/Trump/g, 'Trumpet')).length, 0);
    assert.equal(filter(snippet, url, [], ['times trump']).length, 0);
    assert.equal(filter(snippet, url, [], ['trump speaks']).length, 1);
    assert.equal(filter('Oversight' + gap + 'The New York Times“Trump speaks”').length, 1);
    assert.equal(filter('Oversight' + gap + 'The New York Times Trump speaks').length, 1);
    assert.equal(filter(snippet + gap + 'The Times of IsraelYemen reports', url, [], ['israel']).length, 0);
    assert.equal(filter(snippet + gap + 'NewsNationWoman speaks', url, [], ['nation']).length, 0);
});

test('does not split ordinary feeds, unmarked text, or unrelated mixed-case words', () => {
    assert.equal(filter(snippet, 'https://news.google.com.example.org/').length, 0);
    assert.equal(filter('TimesTrump NPRTrump').length, 0);
    assert.equal(filter('Oversight' + gap + 'The New York Times').length, 0);
    assert.equal(filter('Oversight' + gap + 'The New York TimesApple introduces iPhone', url, [], ['phone']).length, 0);
});
