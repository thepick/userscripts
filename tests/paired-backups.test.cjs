const {test} = require('node:test');
const assert = require('node:assert/strict');
const {load} = require('./filter-backup-harness.cjs');
const plain = value => JSON.parse(JSON.stringify(value));
const backup = sections => ({
    format: 'unified-content-filter-backup', version: 1,
    shared: {blocklist: ['crane','orchid'], allowlist: ['science']}, ...sections
});
const rules = {
    redditRules: {exceptions: ['crane | paper crane'], fields: ['body | tournament','title | sale']},
    redditRegexRules: [
        {action: 'allow', field: 'subreddit', pattern: '^My_News$', enabled: false},
        {action: 'block', field: 'author', pattern: 'Writer[0-9]+', enabled: true}
    ],
    blueskyRules: {exceptions: ['orchid | purple orchid'], fields: ['url | example.org','alt | race']},
    blueskyRegexRules: [
        {action: 'block', field: 'body', pattern: '\\bRacing\\b', enabled: true},
        {action: 'allow', field: 'any', pattern: 'Magazine', enabled: false}
    ]
};

async function open(platform, storage) {
    const api = load(platform, storage);
    const base = await api.read();
    const current = platform === 'reddit' ? base : base.value;
    function draft(input) {
        const parsed = api.parse(JSON.stringify(input));
        const filters = api.backupFilterDraft(parsed, current[platform + 'Filters']);
        return api.validateDraft({...current, ...filters,
            local: api.backupLocalDraft(parsed, current.local),
            backupPlatforms: api.merge(current.backupPlatforms, parsed.platforms)
        });
    }
    return {api, current, draft, save: input => api.save(platform === 'reddit' ? base : base.raw, draft(input))};
}

async function roundTrip(platform, storage, input) {
    const editor = await open(platform, storage);
    const before = plain([...storage]);
    const outgoing = plain(editor.api.exportCurrent(editor.draft(input)));
    assert.deepEqual(plain([...storage]), before, 'draft and export leave storage untouched');
    await editor.save(input);
    const fresh = await open(platform, storage);
    const restored = plain(fresh.api.exportCurrent(fresh.current));
    delete outgoing.exportedAt;
    delete restored.exportedAt;
    assert.deepEqual(restored, outgoing, 'a fresh installation reads the saved draft');
    return restored;
}

for (const platform of ['reddit', 'bluesky']) {
    const other = platform === 'reddit' ? 'bluesky' : 'reddit';
    test(platform + ' → ' + other + ' → ' + platform + ' carries both rule sets across reloads and quick edits', async () => {
        const storage = new Map();
        const input = backup({...rules, redditFilters: {subreddits: ['news']}, blueskyFilters: {blockedAccounts: ['@test.example']}});
        const first = await roundTrip(platform, storage, input);
        const second = await roundTrip(other, new Map(), first);
        await roundTrip(platform, storage, second);
        const {api} = await open(platform, storage);
        if (platform === 'reddit') await api.edit('blocklist', 'quick edit', true);
        else await api.edit('filteredTerms', ['quick edit'], true);
        const fresh = await open(platform, storage);
        const result = plain(fresh.api.exportCurrent(fresh.current));
        assert.deepEqual(result.shared.blocklist, ['crane','orchid','quick edit']);
        assert.deepEqual(result.redditFilters.subreddits, ['news']);
        assert.deepEqual(result.blueskyFilters.blockedAccounts, ['@test.example']);
        for (const out of [first, second, result]) {
            for (const key of Object.keys(rules)) assert.deepEqual(out[key], rules[key]);
            for (const options of Object.values(out.platforms)) assert.equal(options.rules, undefined);
        }
    });

    test(platform + ' omits untouched foreign sections and retains missing sections on subsequent imports', async () => {
        const storage = new Map();
        let result = await roundTrip(platform, storage, backup({}));
        assert.equal(result[other + 'RegexRules'], undefined);
        assert.equal(result[other + 'Rules'], undefined);
        result = await roundTrip(platform, storage, backup({[other + 'Rules']: {fields: []}}));
        assert.deepEqual(result[other + 'Rules'], {fields: []});
        assert.equal(result[other + 'RegexRules'], undefined);
        await roundTrip(platform, storage, backup(rules));
        result = await roundTrip(platform, storage, backup({}));
        for (const key of Object.keys(rules)) assert.deepEqual(result[key], rules[key]);
        result = await roundTrip(platform, storage, backup({[other + 'Rules']: {fields: []}, [platform + 'RegexRules']: []}));
        assert.deepEqual(result[other + 'Rules'], {...rules[other + 'Rules'], fields: []});
        assert.deepEqual(result[other + 'RegexRules'], rules[other + 'RegexRules']);
        assert.deepEqual(result[platform + 'Rules'], rules[platform + 'Rules']);
        assert.deepEqual(result[platform + 'RegexRules'], []);
        result = await roundTrip(platform, storage, backup({[other + 'RegexRules']: []}));
        assert.deepEqual(result[other + 'RegexRules'], []);
        assert.deepEqual(result[other + 'Rules'].exceptions, rules[other + 'Rules'].exceptions);
    });

    test(platform + ' includes retained rules in the final JSON size limit', async () => {
        const {api} = await open(platform, new Map());
        const shared = {blocklist: Array.from({length:140}, (_, i) => i + '\0'.repeat(9990)), allowlist: []};
        const large = Array(500).fill({...rules.blueskyRegexRules[0], pattern: '\0'.repeat(1000)});
        const parsed = api.parse(JSON.stringify(backup({[other + 'RegexRules']: large})));
        assert.doesNotThrow(() => api.create(shared, {}));
        assert.throws(() => api.create(shared, parsed.platforms), /10 MiB/);
    });

    test(platform + ' rejects malformed or oversized local and retained rules before saving', async () => {
        const storage = new Map();
        await roundTrip(platform, storage, backup(rules));
        const {draft} = await open(platform, storage);
        const before = plain([...storage]);
        for (const site of ['bluesky', 'reddit']) {
            const regex = rules[site + 'RegexRules'][0];
            for (const bad of [null, [], {fields: ['bogus | text']}, {exceptions: ['bad']}, {apiKey:'secret'},
                {fields: ['body | ' + 'x'.repeat(200)]}, {fields: Array.from({length:1001}, (_, i) => 'body | text ' + i)}]) {
                assert.throws(() => draft(backup({[site + 'Rules']: bad})));
            }
            for (const bad of [false, null, Array(501).fill(regex), [{...regex, pattern: 'x'.repeat(1001)}],
                [{...regex, action: 'remove'}], [{...regex, enabled: 'true'}], [{...regex, id:'abcd'}]]) {
                assert.throws(() => draft(backup({[site + 'RegexRules']: bad})));
            }
            assert.throws(() => draft(backup({platforms: {[site]: {rules: {exceptions: []}}}})));
        }
        assert.throws(() => draft(backup({blueskyRegexRules: rules.redditRegexRules})));
        assert.deepEqual(plain([...storage]), before);
    });
}

test('Reddit replays foreign sections independently when two tabs import different changes', async () => {
    const storage = new Map();
    await roundTrip('reddit', storage, backup(rules));
    const a = await open('reddit', storage), b = await open('reddit', storage);
    await a.save(backup({blueskyRules: {fields: ['url | new.example']}}));
    await b.save(backup({blueskyRegexRules: []}));
    const fresh = await open('reddit', storage);
    const result = plain(fresh.api.exportCurrent(fresh.current));
    assert.deepEqual(result.blueskyRules, {...rules.blueskyRules, fields: ['url | new.example']});
    assert.deepEqual(result.blueskyRegexRules, []);
});

test('Bluesky recovers valid filters and protects damaged local rules from quick writes', async () => {
    const storage = new Map();
    await roundTrip('bluesky', storage, backup(rules));
    const saved = JSON.parse(storage.get('bcmSettingsV1'));
    saved.settings.local.regexRules[0].enabled = 'corrupt';
    const raw = JSON.stringify(saved);
    storage.set('bcmSettingsV1', raw);
    const {api, current} = await open('bluesky', storage);
    assert.deepEqual(plain(current.filteredTerms), ['crane','orchid']);
    assert.deepEqual(plain(api.exportCurrent(current).redditRegexRules), rules.redditRegexRules);
    await assert.rejects(api.edit('filteredTerms', ['quick'], true), /repair/);
    assert.equal(storage.get('bcmSettingsV1'), raw);
});
