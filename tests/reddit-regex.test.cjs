const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {load} = require('./filter-backup-harness.cjs');
const dir = '../src/reddit-content-manager/';
const plain = value => JSON.parse(JSON.stringify(value));
const rule = (action, field, pattern, enabled = true, id = '') => {
    const value = {action, field, pattern, enabled};
    if (id) value.id = id;
    return value;
};

function installWorker(api, silent = false) {
    const blobs = new Map();
    let next = 0;
    api.URL.createObjectURL = blob => {
        const url = 'blob:test-' + (++next);
        blobs.set(url, blob);
        return url;
    };
    api.URL.revokeObjectURL = url => blobs.delete(url);
    api.Worker = class {
        constructor(url) {
            this.dead = false;
            const self = {
                postMessage: data => queueMicrotask(() => {
                    if (!this.dead && this.onmessage) this.onmessage({data});
                })
            };
            this.self = self;
            if (silent) {
                queueMicrotask(() => {
                    if (!this.dead && this.onmessage) this.onmessage({data: {ready: true}});
                });
                return;
            }
            blobs.get(url).text().then(code => {
                if (!this.dead) new Function('self', code)(self);
            });
        }
        postMessage(data) {
            if (!this.dead && this.self.onmessage) this.self.onmessage({data: JSON.parse(JSON.stringify(data))});
        }
        terminate() { this.dead = true; }
    };
}

test('regex rules validate actions, fields, patterns, IDs and limits', async () => {
    const {validateRegexRules, regexFieldLabels} = await import(dir + 'patterns.mjs');
    assert.deepEqual(Object.keys(regexFieldLabels), ['title', 'body', 'url', 'alt', 'subreddit', 'author', 'any']);
    const [valid] = validateRegexRules([rule('block', 'title', '\\borchid\\b')]);
    assert.match(valid.id, /^[a-f0-9]{16}$/);
    assert.throws(() => validateRegexRules([rule('hide', 'title', 'x')]), /action/i);
    assert.throws(() => validateRegexRules([rule('block', 'unknown', 'x')]), /field/i);
    assert.throws(() => validateRegexRules([rule('block', 'title', '   ')]), /pattern/i);
    assert.throws(() => validateRegexRules([rule('block', 'title', 'x'.repeat(1001))]), /pattern/i);
    assert.throws(() => validateRegexRules([rule('block', 'title', 'x', 'yes')]), /enabled/i);
    assert.throws(() => validateRegexRules([rule('block', 'title', 'x', true, 'bad id')]), /ID/i);
    assert.throws(() => validateRegexRules([
        rule('block', 'title', 'x', true, 'a000000000000001'),
        rule('allow', 'body', 'y', true, 'a000000000000001')
    ]), /duplicate/i);
    assert.throws(() => validateRegexRules(Array.from({length: 501}, () => rule('block', 'any', 'x'))), /500/);
    assert.throws(() => validateRegexRules([{...rule('block', 'title', 'x'), extra: true}]), /unsupported field/i);
});

test('regex matching runs through the isolated worker with allow precedence', async () => {
    const api = load('reddit');
    installWorker(api);
    const options = value => api.validateLocalRules({regexRules: value});
    await api.setRules([], [], undefined, options([
        rule('block', 'title', '\\borchid\\b'),
        rule('allow', 'any', 'winter')
    ]));
    const hidden = await api.decide('Orchid care', 'Keep it warm', 'gardening', 'OrchidWriter');
    assert.equal(hidden.source, 'title');
    assert.equal(hidden.regex, true);
    assert.equal(hidden.rule, '\\borchid\\b');
    assert.equal(hidden.scoped, true);
    assert.equal(await api.decide('Orchid care in winter', 'Keep it warm', 'gardening', 'OrchidWriter'), null);
    assert.equal(await api.decide('City transit', 'New lines', 'news', 'CityDesk'), null);

    await api.setRules(['winter'], [], undefined, options([rule('allow', 'any', 'winter')]));
    assert.equal((await api.decide('A winter walk', '', 'books', 'QuietReader')).source, 'title');

    await api.setRules([], [], undefined, options([rule('block', 'body', '^water\\b')]));
    const body = await api.decide('Garden notes', 'Water sparingly', 'gardening', 'OrchidWriter');
    assert.deepEqual([body.source, body.scoped, body.index], ['body', true, 0]);

    await api.setRules([], [], undefined, options([rule('block', 'any', 'quiet')]));
    const any = await api.decide('A quiet book list', '', 'books', 'QuietReader');
    assert.equal(any.source, 'title');
    assert.equal(any.regex, true);
});

test('invalid and timed-out patterns fail closed without hiding posts', async () => {
    const api = load('reddit');
    installWorker(api, true);
    api.setTimeout = setTimeout;
    api.clearTimeout = clearTimeout;
    const queue = api.patternQueue([{...rule('block', 'title', 'x'), id: 'a000000000000001'}], 20);
    const expired = await queue.run({title: ['x']});
    assert.equal(expired.error, 'Pattern timeout');
    queue.close();
    const slow = load('reddit');
    installWorker(slow, true);
    slow.setTimeout = setTimeout;
    slow.clearTimeout = clearTimeout;
    const repeated = slow.patternQueue([{...rule('block', 'title', 'x'), id: 'a000000000000001'}], 20);
    const started = Date.now();
    const answers = await Promise.all([
        repeated.run({title: ['x']}), repeated.run({title: ['y']}), repeated.run({title: ['z']})
    ]);
    assert.ok(answers.every(answer => answer.error === 'Pattern timeout'));
    assert.ok(Date.now() - started < 1000, 'Repeated timeouts should trip the cooldown instead of retrying every post');
    repeated.close();

    const invalid = load('reddit');
    installWorker(invalid);
    await invalid.setRules([], [], undefined, invalid.validateLocalRules({regexRules: [
        rule('block', 'title', '('),
        rule('block', 'title', '.*')
    ]}));
    const answer = await invalid.decide('Orchid care', '', 'gardening', 'OrchidWriter');
    assert.equal(answer, null);
});

test('regex rules survive unified backup round trips without leaking internal IDs', async () => {
    const api = load('reddit');
    const local = api.validateLocalRules({
        exceptions: ['crane | paper crane'],
        fields: ['title | orchid'],
        regexRules: [rule('block', 'title', '\\borchid\\b'), rule('allow', 'any', 'winter', false)]
    });
    const saved = api.create({blocklist: ['sports'], allowlist: ['science']}, {}, local);
    assert.equal(saved.redditRegexRules.length, 2);
    assert.deepEqual(plain(saved.redditRules), {exceptions: plain(local.exceptions), fields: plain(local.fields)});
    assert.ok(saved.redditRegexRules.every(item => item.id === undefined));
    const imported = api.parse(JSON.stringify(saved));
    assert.equal(imported.local.regexRules.length, 2);
    assert.equal(imported.local.regexRules[1].enabled, false);
    assert.ok(imported.local.regexRules.every(item => /^[a-f0-9]{16}$/.test(item.id)));
    assert.deepEqual(plain(imported.local.exceptions), plain(local.exceptions));
    assert.deepEqual(plain(imported.local.fields), plain(local.fields));
    const current = await api.read();
    current.local = imported.local;
    assert.equal(api.exportCurrent(current).redditRegexRules.length, 2);
});

test('save validation accepts the maximum cheap regex rule set', async () => {
    const api = load('reddit');
    installWorker(api);
    const rules = Array.from({length: 500}, (_, index) => ({
        id: (index + 1).toString(16).padStart(16, '0'),
        action: 'block', field: 'any', pattern: '^x' + index + '$', enabled: true
    }));
    await api.checkRegexRules(rules);
});

test('pre-regex Reddit backups preserve current regex rules unless the backup supplies them', () => {
    const api = load('reddit');
    const current = plain(api.validateLocalRules({
        fields: ['title | current'],
        regexRules: [rule('block', 'title', '\\borchid\\b')]
    }));
    const old = {
        format: 'unified-content-filter-backup', version: 1,
        shared: {blocklist: [], allowlist: []},
        redditRules: {exceptions: [], fields: ['title | from backup']}
    };
    const parsed = api.parse(JSON.stringify(old));
    assert.equal(parsed.regexRulesSupplied, false);
    let reads = 0;
    const kept = api.backupLocalDraft(parsed, () => { reads++; return current; });
    assert.deepEqual(plain(kept.regexRules), current.regexRules);
    assert.deepEqual(plain(kept.fields), ['title | from backup']);
    assert.equal(reads, 1);

    const explicitClear = {format: 'unified-content-filter-backup', version: 1, shared: {blocklist: [], allowlist: []}, redditRegexRules: []};
    const cleared = api.backupLocalDraft(api.parse(JSON.stringify(explicitClear)), current);
    assert.equal(cleared.regexRules.length, 0);
    assert.deepEqual(plain(cleared.fields), current.fields);

    const supplied = api.create({blocklist: [], allowlist: []}, {}, api.validateLocalRules({
        regexRules: [rule('allow', 'author', 'writer', false)]
    }));
    const restored = api.backupLocalDraft(api.parse(JSON.stringify(supplied)), () => {
        throw new Error('A supplied backup must not validate the draft it replaces');
    });
    assert.equal(restored.regexRules.length, 1);
    assert.equal(restored.regexRules[0].action, 'allow');
    assert.equal(restored.regexRules[0].enabled, false);
});

test('regex preview populates only the selected field and normalizes external links', async () => {
    const previous = globalThis.location;
    globalThis.location = {href: 'https://www.reddit.com/'};
    try {
        const {previewFields} = await import(dir + 'preview.mjs');
        const title = previewFields('News', 'title');
        assert.deepEqual(plain(title.fields.title), ['News']);
        assert.deepEqual(plain(title.fields.subreddit), []);
        assert.deepEqual(plain(title.fields.any), ['News']);
        const subreddit = previewFields('news', 'subreddit');
        assert.deepEqual(plain(subreddit.fields.subreddit), ['news']);
        assert.equal(subreddit.general, '');
        const author = previewFields('Writer', 'author');
        assert.deepEqual(plain(author.fields.author), ['Writer']);
        assert.equal(author.general, '');
        const link = previewFields('https://example.com/path?secret=1', 'url');
        assert.deepEqual(plain(link.fields.url), ['example.com/path']);
        assert.deepEqual(plain(link.fields.any), ['example.com/path']);
        assert.equal(link.general, ' path');
        assert.equal(link.message, null);
        const blockedHost = previewFields('https://www.reddit.com/r/news', 'url');
        assert.equal(blockedHost.message, 'Only external web links are checked.');
    } finally {
        if (previous === undefined) delete globalThis.location;
        else globalThis.location = previous;
    }
});

test('regex edits merge across Reddit origins and preserve unrelated rules', async () => {
    const storage = new Map();
    const a = load('reddit', storage, 'www.reddit.com'), b = load('reddit', storage, 'old.reddit.com');
    const first = await a.read();
    const addA = plain(first);
    addA.local.regexRules.push({...rule('block', 'title', 'alpha', true), id: 'a000000000000001'});
    const second = await b.read();
    await a.save(first, addA);
    const addB = plain(second);
    addB.local.regexRules.push({...rule('allow', 'author', 'writer', true), id: 'b000000000000002'});
    await b.save(second, addB);
    const merged = await a.read();
    assert.deepEqual(plain(merged.local.regexRules).map(item => [item.id, item.action, item.pattern, item.enabled]), [
        ['a000000000000001', 'block', 'alpha', true],
        ['b000000000000002', 'allow', 'writer', true]
    ]);
    const edit = plain(merged);
    edit.local.regexRules[0].enabled = false;
    edit.local.regexRules[0].pattern = 'beta';
    await a.save(merged, edit);
    const updated = await b.read();
    assert.equal(updated.local.regexRules[0].pattern, 'beta');
    assert.equal(updated.local.regexRules[0].enabled, false);
    assert.equal(updated.local.regexRules[1].pattern, 'writer');
});

test('regex output validates the assembled userscript and parses as ES2015', async () => {
    const fs = require('node:fs'), path = require('node:path');
    const source = fs.readFileSync(path.join(__dirname, '../reddit-advanced-content-filter.user.js'), 'utf8');
    assert.match(source, /function validateRegexRules\(/);
    assert.match(source, /self\.postMessage\(\{ ready: true \}\);/);
    assert.doesNotMatch(source, /\?\.|\?\?|catch\s*\{/);
});


test('all drafts including disabled patterns validate before save', async () => {
    const api = load('reddit');
    installWorker(api);
    for (const [pattern, enabled] of [['(', false], ['.*', false], ['\\b', true], ['(?=winter)', true]]) {
        await assert.rejects(api.checkRegexRules([rule('block','title',pattern,enabled,'abc')]), e => e.ruleId === 'abc');
    }
});

test('context-only empty hits leave the worker usable, respecting Allow', async () => {
    const api = load('reddit');
    installWorker(api);
    for (const action of ['block','allow']) {
        const opts = api.validateLocalRules({regexRules:[
            rule(action,'title','(?=w[i]nter)'), rule('block','title','orchid')
        ]});
        await api.checkRegexRules(opts.regexRules);
        await api.setRules([],[],undefined,opts);
        const first = await api.decide('winter orchid','','','');
        assert.equal(Boolean(first),action==='block');
        assert.match(api.issues.get('regex'),/empty/i);
        assert.equal((await api.decide('orchid','','','')).rule,'orchid');
        assert.equal(await api.decide('summer','','',''),null);
    }
});

test('regex cache has no raw input or pattern, restores from current fields, rejects stale matches', async () => {
    const storage = new Map(), api = load('reddit',storage);
    installWorker(api);
    const opts = api.validateLocalRules({regexRules:[rule('block','body','[\\s\\S]+',true,'abc')]});
    await api.setRules([],[],undefined,opts);
    const key = api.context()+':sample', hash = 'b'.repeat(64), body = 'Private sample 🌿';
    const data = {fields:{body:[body]}};
    const hit = await api.resolveDecision(key,hash,()=>api.decide('Heading',body,'',''),data);
    assert.equal(hit.trigger,body);
    await api.flushMemory();
    const cache = storage.get('rafaiBlockedCacheV1'), stored = cache.entries[0][1];
    assert.equal(stored.ruleId,'abc');
    assert.equal(stored.end,body.length);
    for (const prop of ['trigger','rule','evidence']) assert.ok(!(prop in stored));
    const legacy = {...stored,trigger:body,rule:'legacy'};
    cache.entries.push(['e'.repeat(64)+':old',legacy]);
    const fresh = load('reddit',storage);
    await fresh.setRules([],[],undefined,opts);
    await fresh.loadMemory();
    await fresh.flushMemory();
    assert.ok(!JSON.stringify(storage.get('rafaiBlockedCacheV1')).includes('Private sample'));
    const restored = fresh.resolveDecision(key,hash,()=>assert.fail('cache miss'),data);
    assert.equal(restored.rule,hit.rule);
    assert.equal(restored.trigger,body);
    assert.equal(fresh.resolveDecision(key,'c'.repeat(64),()=>null,data),null);
    assert.equal(fresh.resolveDecision(key,hash,()=>null,{fields:{body:[]}}),null);
    assert.equal(fresh.resolveDecision(key,hash,()=>null,{fields:{body:['Short']}}),null);
    installWorker(fresh);
    await fresh.setRules([],[],undefined,fresh.validateLocalRules({regexRules:[
        ...opts.regexRules,rule('allow','body','sample',true,'def')
    ]}));
    assert.notEqual(fresh.context(),api.context());
    assert.equal(await fresh.resolveDecision(fresh.context()+':sample',hash,()=>fresh.decide('Heading',body,'',''),data),null);
});

test('partial restore reads only retained sections, even with bad outgoing fields', () => {
    const api = load('reddit');
    const parse = extra => api.parse(JSON.stringify({format:'unified-content-filter-backup',version:1,shared:{blocklist:[],allowlist:[]},...extra}));
    const current = api.validateLocalRules({exceptions:['crane | paper crane'],regexRules:[rule('block','any','keep')]});
    Object.defineProperty(current,'fields',{get(){throw Error('outgoing fields must not be read')}});
    const result = api.backupLocalDraft(parse({redditRules:{fields:['body | valid']}}),current);
    assert.deepEqual(plain(result.exceptions),['crane | paper crane']);
    assert.deepEqual(plain(result.fields),['body | valid']);
    assert.deepEqual(plain(result.regexRules),plain(current.regexRules));
});

function previewHarness(api, values, rules) {
    const controls = {'raf-preview-result':{isConnected:true,dataset:{}},'raf-preview':{},'raf-preview-field':{}};
    const models = Object.fromEntries(['whitelist','blocklist','exceptions','fields','users','subreddits'].map(key=>[key,{getText:()=>values[key]||''}]));
    const render = api.createRulePreview(key=>controls[key],models,()=>api.validateLocalRules(),()=>rules);
    return {render, sample(field,text) {
        controls['raf-preview'].value=text;
        controls['raf-preview-field'].value=field;
        render();
        return controls['raf-preview-result'];
    }};
}

test('preview honors draft name priority, prefixes and edits', () => {
    const api = load('reddit');
    installWorker(api,true);
    const values = {whitelist:'r/ News\nu/ Writer',users:'Writer',subreddits:'r/News'};
    const preview = previewHarness(api,values,[rule('block','any','news|writer')]);
    for (const [field,value] of [['author',' u/ Writer '],['subreddit','r/ News']])
        assert.match(preview.sample(field,value).textContent,/^Allowed/);
    values.whitelist='';
    for (const [field,value] of [['author','writer'],['subreddit','News']])
        assert.match(preview.sample(field,value).textContent,/^Blocked by [^r]/);
    values.users='';
    assert.match(preview.sample('author','writer').textContent,/Checking/);
    preview.render.cancel();
});

test('preview terminates obsolete workers on new input, empty input and close', () => {
    const api = load('reddit');
    installWorker(api,true);
    let live = 0, peak = 0;
    api.Worker = class extends api.Worker {
        constructor(url) {super(url); peak=Math.max(peak,++live);}
        terminate() {super.terminate(); live--;}
    };
    const preview = previewHarness(api,{},[rule('block','body','fruit')]);
    for (let n=1;n<=12;n++) preview.sample('body','a'.repeat(n));
    assert.equal(peak,1);
    preview.sample('body','');
    assert.equal(live,0);
    preview.sample('body','fruit');
    preview.render.cancel();
    assert.equal(live,0);
});

test('body boundaries are trimmed before anchored feed and preview matches', async () => {
    const api = load('reddit');
    const node = (tagName,childNodes=[])=>({nodeType:1,tagName,childNodes,matches:()=>false,closest:()=>null,getAttribute:()=>null});
    const body=node('DIV',[node('P',[{nodeType:3,data:'Water sparingly'}])]);
    const card=node('ARTICLE',[body]);
    card.querySelectorAll=s=>s.startsWith('[slot="text-body"]') && !s.includes('a[href]') ? [body] : [];
    const data=api.getPostData(card);
    const {previewFields}=await import(dir+'preview.mjs');
    assert.deepEqual(plain(data.fields.body),['Water sparingly']);
    assert.deepEqual(previewFields('  Water sparingly  ','body').fields.body,['Water sparingly']);
});

test('legacy regex cleanup retries after storage failure without needing new matches', async () => {
    const key='rafaiBlockedCacheV1';
    const storage=new Map([[key,{version:1,entries:[['a'.repeat(64)+':sample',{
        regex:true,rule:'old',trigger:'private body',source:'body',at:Date.now(),fingerprint:'b'.repeat(64)
    }]]}]]);
    const api=load('reddit',storage), save=api.GM.setValue;
    api.GM.setValue=()=>{throw Error('unavailable')};
    await api.loadMemory();
    assert.ok(api.issues.has('cache-save'));
    api.GM.setValue=save;
    await api.flushMemory();
    assert.equal(storage.get(key).entries.length,0);
    assert.ok(!api.issues.has('cache-save'));
});

test('clearing remembered blocks during an async decision does not repopulate storage', async () => {
    const storage=new Map(), api=load('reddit',storage);
    let complete;
    const job=api.resolveDecision('a'.repeat(64)+':one','b'.repeat(64),()=>new Promise(resolve=>{complete=resolve}));
    await api.clearMemory();
    complete({regex:true,ruleId:'aaa',trigger:'private',source:'title',index:0,start:0,end:7});
    await job;
    await api.flushMemory();
    assert.equal(storage.get('rafaiBlockedCacheV1').entries.length,0);
});
