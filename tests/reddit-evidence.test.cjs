const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto');
function load(){
 const source=fs.readFileSync(path.join(__dirname,'../reddit-advanced-content-filter.user.js'),'utf8');
 const expose=`Object.assign(globalThis,{compileRules,matchBlock:(...args)=>matchBlock(...args)?.trigger??null,getPostText:p=>getPostEvidence(p,p).extras.join(' ').toLowerCase(),safePostURL,setRules,ruleContextValue:()=>ruleContext,decide:p=>filterDecision(getPostData(p))});`;

 assert(source.includes('\n    main();'));
 const c={console,URL,TextEncoder,crypto:webcrypto,performance,Date,setTimeout:()=>1,clearTimeout(){},window:{},location:{href:'https://www.reddit.com/',hostname:'www.reddit.com',pathname:'/',protocol:'https:'},document:{querySelector:()=>null},GM_getValue:(_k,d)=>d,GM_setValue(){},navigator:{locks:{request:async(_n,fn)=>fn()}}};
 vm.createContext(c);vm.runInContext(source.replace('\n    main();',expose),c);return c;
}
function node(tagName,attributes={},extra={}){return {nodeType:1,tagName,className:'',childNodes:[],naturalWidth:640,naturalHeight:480,alt:attributes.alt||'',textContent:'',currentSrc:'',getAttribute:key=>attributes[key]??null,matches:()=>false,closest:()=>null,...extra};}
function post(nodes=[],text=''){return node('ARTICLE',{}, {matches:selector=>selector.startsWith('shreddit-post,'),querySelectorAll:selector=>selector==='img'?nodes.filter(n=>n.tagName==='IMG'):selector==='video[poster]'?nodes.filter(n=>n.tagName==='VIDEO'):nodes,querySelector:()=>null,childNodes:[{nodeType:3,data:text}]});}
test('compatibility folding catches fullwidth and invisible splits in both rules and text',()=>{
 const c=load(),match=(text,entry)=>c.matchBlock(text,c.compileRules([entry]));
 for(const text of ['ＴＲＵＭＰ','tr\u200bump','tr\u00adump'])assert.equal(match(text,'trump'),'trump');
 assert.equal(match('trump','Ｔｒｕｍｐ'),'trump');assert.equal(match('anything','\u200b'),null);assert.equal(match('any text','\u200b \u200b'),null);
 assert.equal(match('Тrump','trump'),null);
});
test('phrases accept whitespace and dash variants while rejecting partial words',()=>{
 const c=load();for(const text of ['school-shooting','school    shooting','school\nshooting','school–shooting','school_shooting'])assert.equal(c.matchBlock(text,c.compileRules(['school shooting'])),'school shooting');
 assert.equal(c.matchBlock('new yorkshire',c.compileRules(['new york'])),null);
 assert.equal(c.matchBlock('schoolshooting',c.compileRules(['school shooting'])),null);
});
test('word forms and punctuation retain existing boundaries without new suffix matches',()=>{
 const c=load(),match=(text,entry)=>c.matchBlock(text,c.compileRules([entry]));
 for(const [entry,text]of [['car','card'],['war','ward'],['cat','cation'],['cat','cater']])assert.equal(match(text,entry),null);
 assert.equal(match('cities','city'),'cities');assert.equal(match('C++','c++'),'c++');
});
test('literal evidence includes relevant image alt and article title/path but excludes URL secrets',()=>{
 const c=load(),image=node('IMG',{alt:'School shooting'}),article=node('A',{title:'Article preview',href:'https://example.com/politics/school-shooting?token=secret#private'},{matches:()=>true});
 const text=c.getPostText(post([image,article],'A headline'));
 assert.match(text,/school shooting/);assert.match(text,/article preview/);assert.match(text,/politics/);assert(!text.includes('secret'));assert(!text.includes('private'));
 assert.equal(c.safePostURL('https://example.com/comments/abc/'),'');
});
test('interface and avatar attributes cannot block or whitelist a post',()=>{
 const c=load(),excluded=node('IMG',{alt:'forbidden'},{closest:()=>({})});assert(!c.getPostText(post([excluded],'Allowed story')).includes('forbidden'));
});
test('navigation-only title attributes cannot become whitelist or block evidence',()=>{
 const c=load(),navigation=node('A',{title:'Sports','data-click-id':'subreddit',href:'/r/news/'});
 assert(!c.getPostText(post([navigation],'A forbidden story')).includes('sports'));
});
test('external metadata article slug is evidence while Reddit identity remains separate',()=>{
 const c=load(),p=post();p.getAttribute=name=>name==='content-href'?'https://example.com/school-shooting':null;
 assert.match(c.getPostText(p),/school shooting/);assert.equal(c.safePostURL('https://example.com/school-shooting'),'');
});
test('article slug decoding does not fetch links or accept credentials and unsafe schemes',()=>{
 const c=load();assert.match(c.getPostText(post([node('A',{href:'https://example.com/school%20shooting'})])),/school shooting/);
 for(const href of ['javascript:forbidden','https://user:password@example.com/forbidden'])assert(!c.getPostText(post([node('A',{href})])).includes('forbidden'));
});
test('matcher update invalidates old persistent literal decisions without altering lists',async()=>{
 const c=load(),old=createHash('sha256').update(JSON.stringify([1,['cat'],['dog']])).digest('hex');await c.setRules(['cat'],['dog'],undefined,{fields:[],exceptions:[]});assert.notEqual(c.ruleContextValue(),old);
});
test('separate image descriptions cannot combine into an exception',async()=>{
 const c=load();
 await c.setRules(['crane'],[],undefined,{fields:[],exceptions:['crane | paper crane']});
 const image=alt=>node('IMG',{alt});
 assert.equal(c.decide(post([image('paper crane')])),null);
 assert.equal(c.decide(post([image('paper'),image('crane')])).trigger,'crane');
});
