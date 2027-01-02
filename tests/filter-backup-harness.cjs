const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {webcrypto} = require('node:crypto');
const files = {bluesky:'bluesky-content-manager.user.js',reddit:'reddit-advanced-content-filter.user.js'};
const lockQueues = new WeakMap();
function load(platform, values={}, hostname=platform==='bluesky'?'bsky.app':'www.reddit.com') {
  let source = fs.readFileSync(path.join(__dirname,'..',files[platform]),'utf8');
  source = source.replace(/^\s*main\(\);\s*$/m, `Object.assign(globalThis, {
    editor: typeof createPagedEditor === 'function' ? createPagedEditor : undefined,
    validateDraft: ${platform==='reddit'?'validateConfig':'validateSettings'},
    backupLocalDraft, validateLocalRules, validateRegexRules, patternQueue, checkRegexRules,
    exportCurrent: exportBackup,
    parse: typeof parseBackup === 'function' ? parseBackup : undefined,
    create: typeof createUnifiedBackup === 'function' ? createUnifiedBackup : undefined,
    shared: typeof validateSharedFilters === 'function' ? validateSharedFilters : undefined,
    merge: typeof mergePlatformSettings === 'function' ? mergePlatformSettings : undefined,
    normalize: ${platform === 'bluesky' ? 'normalizeTerms' : 'normalizeList'},
    read: ${platform === 'bluesky' ? 'readSettings' : 'readConfiguration'},
    compile: compileRules,
    match: ${platform === 'bluesky' ? '((text, rules) => { const m = matchBlock(text, rules); return m && m.rule; })' : 'matchBlock'},
    ${platform === 'reddit' ? `setRules: (blocks, allows, filters, options = validateLocalRules()) => setRules(blocks, allows, filters, options),
         decide: (title,content,subreddit,author) => filterDecision({title,content,subreddit,author,extras:[],fields:{title:[title],body:[content],url:[],alt:[]}}),
         allowed: data => allowPost(data.title,data.content,data.subreddit,data.author),
         edit: editFilter, undo: undoFilter, save: saveConfigurationDraft, backupFilterDraft,
         createRulePreview, resolveDecision, flushMemory, clearMemory, loadMemory, getPostData, issues,
         context: () => ruleContext,
         compileKeywordExceptions` :
        `install: installSettings, blueskyDecision, blueskyFields, issues, processPost,
         mockFeed: (read, onAI) => {
             getPostData = read;
             getPostContainer = post => post;
             blueskyFields = (post, data) => ({body:[data.text],title:[],url:[post.address || ""],alt:[],author:[data.author]});
             scheduleAI = onAI;
             scheduleMenu = () => {};
         },
         checkAI: post => {
             getActiveAccount = readSiteState = aiEnvironment = aiText = () => '';
             aiImages = () => [];
             aiScope = () => true;
             return aiValid({post,run:postRuns.get(post),generation:aiGeneration,model:settings.ai.model,context:decisionContext,
                 environment:'',snapshot:JSON.stringify(getPostData(post)),text:''});
         },
         decide: (post, data) => {
             const hit = blueskyDecision(post,data,{title:[],body:[data.text],url:[],alt:[]});
             return hit && hit.allowed ? null : hit;
         },
         allowed: aiAllowed, edit: persistFilterChange, save: saveFilterDraft, backupFilterDraft: blueskyBackupDraft`}
  });`);
  const storage = values instanceof Map ? values : new Map(Object.entries(values));
  const locks = {request(_name, fn) {
    const work = (lockQueues.get(storage) || Promise.resolve()).then(fn);
    lockQueues.set(storage, work.catch(() => {}));
    return work;
  }};
  const c = {console,URL,Blob,TextEncoder,crypto:webcrypto,performance,Date,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,
    getComputedStyle:()=>({lineHeight:"20px"}),window:{},document:{},location:{hostname},navigator:{locks},
    GM:{getValue:(k,d)=>Promise.resolve(storage.has(k)?storage.get(k):d), setValue:(k,v)=>storage.set(k,v), listValues:()=>Array.from(storage.keys())},
    GM_addStyle(){},GM_getValue:(k,d)=>storage.has(k)?storage.get(k):d,GM_setValue:(k,v)=>storage.set(k,v)};
  vm.createContext(c); vm.runInContext(source,c); return c;
}
module.exports = {load,files};
