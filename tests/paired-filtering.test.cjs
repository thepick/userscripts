const {test} = require('node:test');
const assert = require('node:assert/strict');
const {load} = require('./filter-backup-harness.cjs');
const {installWorker} = require('./pattern-worker.cjs');
const rule = (pattern, action='block', field='body', enabled=true) => ({action, field, pattern, enabled});
const draft = (local, filteredTerms=[], manualWhitelistTerms=[]) => ({
    autoWhitelistEnabled:false, altTextEnforcementEnabled:false, filteredTerms, manualWhitelistTerms, local
});
const postData = text => ({text, images:[], author:'@river.example', names:'', general:text, labels:''});
const fields = body => ({title:[],body:[body],author:['@river.example'],url:[],alt:[]});

test('generated modules reproduce both installed scripts', async () => {
    for (const [platform, name] of Object.entries(require('./filter-backup-harness.cjs').files)) {
        const {build} = await import('../src/' + platform + '-content-manager/build.mjs');
        assert.ok(build().equals(require('node:fs').readFileSync(require('node:path').join(__dirname,'..',name))),name);
    }
});

test('both builds decide the same literals, field rules, exceptions and patterns', async () => {
    const reddit=load('reddit'), blue=load('bluesky');
    installWorker(reddit); installWorker(blue);
    const block=['city','crane','new york'], allow=['garden'];
    const local={fields:['body | lighthouse'],exceptions:['crane | paper crane'],regexRules:[
        rule('episode\\s+\\d+'), rule('review','allow','any'), rule('river','block','title'),rule('bonus','block','body',false)
    ]};
    blue.install(draft(local,block,allow));
    await reddit.setRules(block,allow,undefined,reddit.validateLocalRules(local));
    for(const [text, expected] of [
        ['a new_yorker',false],['new—york',true],['Cities',true],['garden city',false],
        ['paper crane',false],['paper crane and crane',true],['Lighthouse review',true],
        ['Review episode 20',false],['episode 20',true],['bonus',false],['river',false],['City review',true]
    ]){
        const hit=await blue.blueskyDecision({},postData(text),fields(text));
        assert.equal(Boolean(hit && !hit.allowed && !hit.failed),expected,'Bluesky '+text);
        assert.equal(Boolean(await reddit.decide('',text,'books','river')),expected,'Reddit '+text);
    }
});
function feed(silent=false) {
    const api=load('bluesky');
    api.location.pathname='/';
    installWorker(api,silent);
    const sent=[];
    api.mockFeed(p=>postData(p.text),(_,data)=>sent.push(data.text));
    const post = {isConnected:true,text:'safe',classList:{
        contains:()=>false, remove:()=>{post.hidden=false;},toggle:(_,hidden)=>{post.hidden=hidden;}
    }};
    return {api,sent,post};
}

test('only no-decision is eligible for AI, including after a repeat scan or worker failure', async () => {
    const {api,sent,post}=feed();
    async function check(rules,text,blocked=false) {
        api.install(draft({regexRules:rules}));
        post.text=text;
        await api.processPost(post);
        await api.processPost(post);
        assert.equal(post.hidden,blocked);
    }
    await check([rule('safe','allow')],'safe');
    await check([rule('safe'),rule('safe','allow')],'safe and sound');
    await check([rule('unsafe')],'unsafe',true);
    await check([rule('(','allow'),rule('test')],'test');
    assert.equal(api.issues.has('regex'),true);
    await check([rule('('),rule('other')],'other',true);
    assert.deepEqual(sent,[]);
    await check([rule('safe','allow')],'ordinary');
    assert.deepEqual(sent,['ordinary','ordinary']);
});

test('timed out and retired worker results stay visible and never schedule AI', async () => {
    const {api,sent,post}=feed(true);
    api.setTimeout=(fn,ms)=>setTimeout(fn,Math.min(15,ms));
    api.clearTimeout=clearTimeout;
    api.install(draft({regexRules:[rule('safe')]}));
    await api.processPost(post);
    assert.equal(post.hidden,false);
    assert.match(api.issues.get('regex'),/timed out/);
    api.install(draft({regexRules:[rule('next')]}));
    const pending=api.processPost(post);
    await new Promise(resolve=>setImmediate(resolve));
    api.install(draft({regexRules:[]}));
    await pending;
    assert.deepEqual(sent,[]);
    assert.equal(post.hidden,false);
});

test('recycled card cannot receive an earlier regex result', async () => {
    const {api,sent,post}=feed();
    api.install(draft({regexRules:[rule('safe')]}));
    const pending=api.processPost(post);
    await Promise.resolve();
    post.text='unrelated';
    await pending;
    assert.equal(post.hidden,false);
    assert.deepEqual(sent,[]);
    await api.processPost(post);
    assert.deepEqual(sent,['unrelated']);
});

test('host-only link changes invalidate queued AI even without regex', async () => {
    const {api,post}=feed();
    api.install(draft({fields:['url | blocked.example']}));
    post.address='allowed.example/path';
    await api.processPost(post);
    assert.equal(api.checkAI(post),true);
    post.address='blocked.example/path';
    assert.equal(api.checkAI(post),false);
    await api.processPost(post);
    assert.equal(post.hidden,true);
});

test('expanded threads, external cards, author IDs and URLs supply separate evidence', () => {
    const api=load('bluesky');
    const thread={matches:()=>true};
    const span={matches:()=>false,closest:()=>null,hasAttribute:()=>true,querySelector:()=>null,
        textContent:'Thread telescope phrase',parentElement:thread};
    const title={textContent:'Sunrise report',nextElementSibling:{},closest:()=>null};
    const link={closest:()=>null,hasAttribute:key=>key==="aria-label",parentElement:thread,
        getAttribute:k=>k==='href'?'https://guide.example/page%202?private=yes#secret':'',
        querySelector:s=>s.includes('div[dir]')?title:null};
    thread.querySelectorAll=s=>s==='a[href]'?[link]:[span];
    const data={authorIds:['@sky.example','@did:plc:abc'],images:[{text:'Lake'}]};
    const result=api.blueskyFields(thread,data);
    assert.deepEqual(JSON.parse(JSON.stringify(result)),{
        title:['Sunrise report'],body:['Thread telescope phrase'],url:['guide.example/page 2'],
        alt:['Lake'],author:data.authorIds
    });
});
