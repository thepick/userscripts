const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const dir = '../src/reddit-content-manager/';

test('build checks reject invalid syntax and never replace unreviewed output', t => {
    const fs = require('node:fs');
    const {execFileSync} = require('node:child_process');
    const root = fs.mkdtempSync(join(require('node:os').tmpdir(),'reddit-build-'));
    t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
    const run = (bin,...args)=>execFileSync(bin,args,{cwd:root,stdio:'pipe'});
    const output = 'reddit-advanced-content-filter.user.js';
    const file = join(root,output);
    const entry = 'src/reddit-content-manager/build.mjs';
    const template = join(root,'src/reddit-content-manager/entry.mjs');
    fs.cpSync(join(__dirname,dir),join(root,'src/reddit-content-manager'),{recursive:true});
    fs.cpSync(join(__dirname,dir,'../content-manager-shared'),join(root,'src/content-manager-shared'),{recursive:true});
    fs.mkdirSync(join(root,'tests'));
    fs.copyFileSync(join(__dirname,'check-es2015.cjs'),join(root,'tests/check-es2015.cjs'));
    run('git','init','--quiet');
    run(process.execPath,entry,'--write');
    assert.deepEqual(readFileSync(file),readFileSync(join(__dirname,'..',output)));
    run('git','-c','core.autocrlf=false','add','--',output);
    fs.appendFileSync(file,'// unsaved edit\n');
    const edited = readFileSync(file);
    assert.throws(()=>run(process.execPath,entry,'--write'),/local edits/);
    assert.deepEqual(readFileSync(file),edited);
    run('git','-c','core.autocrlf=false','add','--',output);
    fs.appendFileSync(template,'// reviewed change\n');
    run(process.execPath,entry,'--write');
    const built = readFileSync(file,'utf8');
    assert.match(built,/\/\/ reviewed change\n\}\)\(\);\n$/);
    fs.appendFileSync(template,'let invalid = a?.b;\n');
    assert.throws(()=>run(process.execPath,entry,'--write'),/Unexpected token/);
    assert.equal(readFileSync(file,'utf8'),built);
    fs.writeFileSync(template, "import { absent } from '../content-manager-shared/matcher.mjs';\n");
    assert.throws(()=>run(process.execPath,entry,'--write'),/Invalid import absent/);
    fs.writeFileSync(template, "import { main } from './entry.mjs';\n");
    assert.throws(()=>run(process.execPath,entry,'--write'),/Circular import/);
    fs.writeFileSync(template, "import { main } from '../other.mjs';\n");
    assert.throws(()=>run(process.execPath,entry,'--write'),/local imports/);
    assert.equal(readFileSync(file,'utf8'),built);
    fs.writeFileSync(template, 'const example = `first\n  second\n`;\n');
    run('git','-c','core.autocrlf=false','add','--',output);
    run(process.execPath,entry,'--write');
    assert.ok(readFileSync(file,'utf8').includes('const example = `first\n  second\n`;'));
    const modulePath = name => join(root, 'src/reddit-content-manager', name);
    fs.writeFileSync(modulePath('leaf.mjs'),'const answer = 42; export { answer };');
    fs.writeFileSync(modulePath('middle.mjs'),"import { answer } from './leaf.mjs'; export { answer };");
    fs.writeFileSync(template,"import { answer } from './middle.mjs'; if (answer !== 42) throw Error();");
    run('git','-c','core.autocrlf=false','add','--',output);
    run(process.execPath,entry,'--write');
    run(process.execPath,output);
    fs.writeFileSync(modulePath('leaf.mjs'),'export { answer };');
    assert.throws(()=>run(process.execPath,entry,'--write'),/not defined/);
});

test('native modules share live rule changes through verified writes and Undo', async t => {
    const {connect} = await import(dir + 'startup.mjs');
    const settings = await import(dir + 'configuration.mjs');
    const decisions = await import(dir + 'decisions.mjs');
    const storage = await import(dir + 'storage.mjs');
    const values = new Map([['blocklist',['crane']]]);
    globalThis.GM = {
        getValue: (key, fallback) => values.has(key) ? structuredClone(values.get(key)) : fallback,
        setValue: (key, value) => values.set(key, structuredClone(value)),
        listValues: () => [...values.keys()]
    };
    globalThis.document = {body:null};
    t.after(() => { delete globalThis.GM; delete globalThis.document; });
    connect();
    await settings.refreshConfiguration();
    const post = {title:'A crane',content:'',author:'writer',subreddit:'birds',extras:[],
        fields:{title:['A crane'],body:[],alt:[],url:[]}};
    assert.equal(decisions.filterDecision(post).source,'title');
    const base = settings.activeConfiguration;
    const draft = structuredClone(base);
    draft.local.fields.push('body | late news');
    await storage.saveConfigurationDraft(base,draft);
    assert.equal(decisions.needsBody(),true);
    const edit = await storage.editFilter('whitelist','crane',true);
    assert.ok(edit);
    assert.equal(decisions.filterDecision(post),null);
    assert.equal(decisions.filterDecision({...post,title:'Birds',content:'A CRANE'}),null);
    assert.equal(decisions.hasFilter('whitelist','crane'),true);
    await storage.undoFilter(edit);
    assert.equal(decisions.hasFilter('whitelist','crane'),false);
    assert.equal(decisions.filterDecision(post).source,'title');
    assert.equal(decisions.filterDecision({...post,title:'Birds',content:'A CRANE'}).source,'content');
    assert.deepEqual((await storage.readConfiguration()).local.fields,['body | late news']);
});

test('memory rechecks edited posts and clears pending writes', async t => {
    const cache = await import(dir + 'cache.mjs');
    const values = new Map();
    globalThis.GM = {
        getValue: (key, fallback) => values.get(key) || fallback,
        setValue: (key, value) => values.set(key, structuredClone(value))
    };
    t.after(() => { delete globalThis.GM; });
    const key = 'a'.repeat(64) + ':example', hash = 'b'.repeat(64);
    const hit = {source:'title',trigger:'crane',start:2,end:7};
    const fail = () => assert.fail('should reuse the saved decision');
    assert.equal(cache.resolveDecision(key,hash,()=>hit),hit);
    assert.equal(cache.resolveDecision(key,hash,fail).trigger,'crane');
    assert.equal(cache.resolveDecision(key,'c'.repeat(64),()=>null),null);
    await cache.flushMemory();
    const saved = values.get('rafaiBlockedCacheV1');
    assert.equal(cache.validCacheEntries(saved).length,1);
    assert.deepEqual(Object.keys(saved.entries[0][1]).sort(),['at','end','fingerprint','source','start','trigger']);
    cache.resolveDecision(key,'d'.repeat(64),()=>hit);
    await cache.clearMemory();
    await cache.flushMemory();
    assert.equal(cache.rememberedCount(),0);
    assert.deepEqual(values.get('rafaiBlockedCacheV1').entries,[]);

    // A slow storage manager may be partway through saving a decision when Clear is pressed.
    let releaseWrite, notify;
    const started = new Promise(resolve => { notify = resolve; });
    const gate = new Promise(resolve => { releaseWrite = resolve; });
    GM.setValue = async (key, value) => {
        if (value.entries.length) { notify(); await gate; }
        values.set(key, value);
    };
    cache.resolveDecision(key,hash,()=>hit);
    const saving = cache.flushMemory();
    await started;
    const clearing = cache.clearMemory();
    releaseWrite();
    await Promise.all([saving, clearing]);
    assert.deepEqual(values.get('rafaiBlockedCacheV1').entries,[]);
});

test('assembly is deterministic and reproduces the distribution exactly', async () => {
    const {build} = await import(dir + 'build.mjs');
    const first = build();
    assert.deepEqual(first, build());
    assert.deepEqual(first, readFileSync(join(__dirname, '../reddit-advanced-content-filter.user.js')));
    const expected = require('node:fs').readdirSync(join(__dirname, dir))
        .filter(file => file.endsWith('.mjs') && file !== 'build.mjs').sort();
    const emitted = Array.from(first.toString().matchAll(/^    \/\/ ([a-z-]+\.mjs)$/gm), match => match[1]);
    assert.deepEqual(emitted.sort(),expected,'each runtime module must be reachable exactly once');
});

test('JavaScript and WebAssembly preserve rule order, exceptions and original spans', async () => {
    const m = await import('../src/content-manager-shared/matcher.mjs');
    const list = m.compileRules(['crane', 'red car', 'city', 'train', 'car']);
    const exceptions = m.compileKeywordExceptions(['crane | paper crane']);
    const cases = [
        ['paper crane', null],
        ['paper crane and crane', 'crane', 'crane', 16],
        ['red carpet', null],
        ['red    car', 'red car', 'red    car', 0],
        ['ＣＩＴＩＥＳ', 'city', 'ＣＩＴＩＥＳ', 0],
        ['a tr\u200bain', 'train', 'tr\u200bain', 2],
        ['car and crane', 'crane', 'crane', 8]
    ];
    function run() {
        return cases.map(([text,rule,original,offset]) => {
            const hit = m.matchBlock(text, list, exceptions);
            if (!rule) assert.equal(hit,null);
            else {
                assert.equal(hit.rule,rule);
                assert.equal(hit.start,offset);
                assert.equal(text.slice(hit.start,hit.end),original);
            }
            return hit;
        });
    }
    assert.equal(m.matchWasmCandidates('train','train',list.index),null);
    const fallback = run();
    await m.loadCandidateWasm();
    assert.deepEqual(Array.from(m.matchWasmCandidates('train','train',list.index)),[3]);
    assert.deepEqual(run(), fallback);
});

test('field validation and matching work without the page or a userscript manager', async () => {
    const {validateLocalRules,localRules,checkFields} = await import('../src/content-manager-shared/rules.mjs');
    const options = validateLocalRules({fields:['TITLE | Forest', 'title | forest','alt | crane'],exceptions:['crane | paper crane']});
    assert.deepEqual(options.fields,['title | forest','alt | crane']);
    const rules = localRules(options);
    const fields = {title:['Sunrise'],body:['forest'],url:[],alt:['paper crane']};
    assert.equal(checkFields({fields},rules),null);
    fields.alt.push('a crane');
    const result = checkFields({fields},rules);
    assert.deepEqual([result.source,result.index,result.start,result.end],['alt',1,2,7]);
    assert.throws(()=>validateLocalRules({fields:['author | writer']}));
    assert.throws(()=>validateLocalRules({exceptions:['crane | paper boat']}));
    assert.throws(()=>validateLocalRules({fields:['url | '+'a'.repeat(195)]}));
    assert.throws(()=>validateLocalRules({unknown:true}));
});
