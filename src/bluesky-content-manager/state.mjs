/*** AI TOPIC FILTER — no page code or post instructions are executed ***/
const AI_KEY = 'bcmaiOpenRouterKeyV1', AI_CACHE = 'bcmaiAIResultsV1', AI_USAGE = 'bcmaiUsageV1', AI_KEEPS = 'bcmaiKeepsV1', AI_PACING = 'bcmaiDecisionPacingV1';
const AI_MIN_GAP = 250;
const AI_POLICY = 6;
const AI_MODEL = '~liquid/d1-ultra-latest', AI_MAMMOTH = 'baseten/mammoth-1', AI_RETRY_AGE = 300000, AI_RESERVE = .005, AI_AGE = 7 * 86400000;
function validAIModel(model) { return model === AI_MODEL || model === AI_MAMMOTH; }
const NEWS_FEED = 'at://did:plc:kkf4naxqmweop7dv4l2iqqf5/app.bsky.feed.generator/verified-news';
const MAX_AI_TOPIC_LENGTH = 1000;
const aiDefaults = { enabled: false, mode: 'preview', scope: 'news', model: AI_MODEL, analyzeImages: false, topics: [], budget: .10, requestLimit: 200 };
/*** CONFIG & GLOBALS ***/
const SETTINGS_KEY = 'bcmSettingsV1', CACHE_KEY = 'bcmBlockedCacheV1';
const SETTING_LABELS = { filteredTerms: 'blocklist', manualWhitelistTerms: 'allowlist', autoWhitelistEnabled: 'followed-account', altTextEnforcementEnabled: 'alt-text' };
const CACHE_LIMIT = 5000, CACHE_AGE = 30 * 86400000, FOLLOW_AGE = 5 * 60000, PAGE_SIZE = 50;
const THREAD_POST_SELECTOR = '[data-testid^="postThreadItem-by-"]';
const KNOWN_POST_SELECTOR = '[data-testid="post"], [data-testid^="feedItem-by-"], [data-testid="postThreadItem"], ' + THREAD_POST_SELECTOR;
const POST_SELECTOR = KNOWN_POST_SELECTOR + ', article';
const QUOTE_SELECTOR = '[data-testid="quotePost"], [data-testid="quotePostEmbed"], [data-testid="quotedPost"], a[href*="/post/"][title^="Post by "], a[href*="/post/"][aria-label^="Post by "], [role="link"][aria-label^="Post by "]';
const POST_CANDIDATES = `${POST_SELECTOR}, div[role="link"]`;
let settings = { filteredTerms: [], manualWhitelistTerms: [], autoWhitelistEnabled: false, altTextEnforcementEnabled: false, ai: Object.assign(Object.assign({}, aiDefaults), { topics: [] }) };
let filteredTerms = [], manualWhitelistTerms = [], autoWhitelistEnabled = false, altTextEnforcementEnabled = false;
let whitelistedUsers = new Set(), blockedAccountSet = new Set(), allowedAccountSet = new Set();
const blockedPosts = new Map(), blockedCache = new Map(), pendingCache = new Map(), pendingPosts = new Set(), issues = new Map();
const nodeIds = new WeakMap();
let processedPosts = new WeakMap(), postRuns = new WeakMap(), nodeSequence = 0;
let menuCommandId = null, menuTimer = null, queueTimer = null, cacheTimer = null, flushing = false;
let decisionContext = '', contextInput = '', contextEpoch = 0, contextReady = Promise.resolve();
let currentUserDid = '', followAccount = null, followEnabled = null, followReady = true;
let followState = 'disabled', followEpoch = 0, followsUpdatedAt = 0, followsStartedAt = 0;
let siteState = {}, lastSiteStorage = null, lastPath = '', settingsRaw = null, settingsLoaded = false;
let settingsReloadEpoch = 0;
let configDialog = null, updateDialogStatus = () => { }, updateHistory = () => { };
