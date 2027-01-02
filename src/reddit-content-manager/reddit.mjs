import { redditName } from './backups.mjs';

const redditPostCard = 'div[data-testid="post-container"], shreddit-post, .thing.link';
const postSelector = 'article, ' + redditPostCard;
const textAreas = '[slot="text-body"], [data-testid="post-text-container"], .usertext-body, .md';
const interfaceText = '[data-reddit-filter-ui], button, [role="button"], time, .score, .midcol, .rank, .buttons, .live-timestamp, a[data-click-id="comments"], a.bylink, a.comments, [data-testid="post-vote-container"], [data-testid="comment-count"], [slot="comment-count"]';

function safePostURL(value) {
    if (!value) return '';
    try {
        const url = new URL(value, location.href);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
        if (url.hostname !== 'reddit.com' && !url.hostname.endsWith('.reddit.com')) return '';
        if (!/\/comments\/[a-z0-9]+(?:\/|$)/i.test(url.pathname)) return '';
        url.search = ''; url.hash = '';
        return url.href;
    } catch (e) { return ''; }
}

function platformPostID(node) {
    for (const value of [node.getAttribute('data-fullname'), node.id, node.getAttribute('name')]) {
        const match = (value || '').match(/^t3_([a-z0-9]+)$/i);
        if (match) return match[1].toLowerCase();
    }
    return '';
}

function postMetadata(post) {
    if (post.matches('shreddit-post, .thing.link, [data-testid="post-container"]')) return post;
    const ownID = platformPostID(post);
    const candidates = [...post.querySelectorAll('shreddit-post')].filter(node => !node.closest(textAreas));
    return (ownID ? candidates.find(node => platformPostID(node) === ownID) : candidates[0]) || post;
}

function getPostIdentity(post, metadata = postMetadata(post)) {
    for (const node of [post, metadata]) {
        const id = platformPostID(node);
        if (id) return { id };
    }
    for (const value of [metadata.getAttribute('permalink'), metadata.getAttribute('content-href')]) {
        const url = safePostURL(value), match = url && new URL(url).pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i);
        if (match) return { id: match[1].toLowerCase() };
    }
    for (const link of post.querySelectorAll('a[data-click-id="comments"], a.bylink, a.comments')) {
        if (link.closest(textAreas)) continue;
        const url = safePostURL(link.getAttribute('href')), match = url && new URL(url).pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i);
        if (match) return { id: match[1].toLowerCase() };
    }
    return null;
}

function getPostLink(post, identity = getPostIdentity(post), metadata = postMetadata(post)) {
    const candidates = [metadata.getAttribute('permalink'), metadata.getAttribute('content-href')];
    for (const link of post.querySelectorAll('a[data-click-id="comments"], a.bylink, a.comments')) if (!link.closest(textAreas)) candidates.push(link.getAttribute('href'));
    for (const value of candidates) {
        const url = safePostURL(value);
        const match = url && new URL(url).pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i);
        if (url && (!identity || (match && match[1].toLowerCase() === identity.id))) return url;
    }
    return identity ? 'https://' + (location.hostname === 'old.reddit.com' ? 'old.reddit.com' : 'www.reddit.com') + '/comments/' + identity.id + '/' : '';
}

function getSubreddit(post, metadata = postMetadata(post)) {
    const prefixed = (metadata.getAttribute('subreddit-prefixed-name') || metadata.getAttribute('data-subreddit-prefixed') || '').trim().toLowerCase();
    if (prefixed.startsWith('u/') || /^(user|profile)$/i.test(metadata.getAttribute('subreddit-type') || metadata.getAttribute('data-subreddit-type') || '')) return '';
    const name = redditName(prefixed.replace(/^r\//, ''), false) || redditName(metadata.getAttribute('subreddit-name') || metadata.getAttribute('data-subreddit'), false);
    if (name) return name;
    for (const link of post.querySelectorAll('a[data-click-id="subreddit"], .tagline a.subreddit, [slot="credit-bar"] a[href]')) {
        if (!postCreditLink(link, metadata)) continue;
        const match = redditPath(link.getAttribute('href')).match(/^\/r\/([^/]+)\/?$/i);
        if (match && redditName(match[1], false)) return redditName(match[1], false);
    }
    const permalink = redditPath(metadata.getAttribute('permalink')).match(/^\/r\/([^/]+)\/comments\//i);
    return permalink ? redditName(permalink[1], false) : '';
}

function redditPath(value) {
    if (!value) return '';
    try {
        const url = new URL(value, location.href);
        if (!/^https?:$/.test(url.protocol) || url.username || url.password || !/^(?:(?:www|old|new)\.)?reddit\.com$/.test(url.hostname)) return '';
        return decodeURIComponent(url.pathname);
    } catch (e) { return ''; }
}

function postCreditLink(link, metadata) {
    if (link.closest(textAreas + ', shreddit-comment, .thing.comment, shreddit-crosspost, [slot="crosspost"]')) return false;
    const card = link.closest('shreddit-post, .thing.link, [data-testid="post-container"]');
    return !card || card === metadata;
}

function getAuthor(post, metadata = postMetadata(post)) {
    for (const value of [metadata.getAttribute('author'), metadata.getAttribute('data-author')]) {
        const name = redditName((value || '').trim().replace(/^(?:u|user)\//i, ''), true);
        if (name) return name;
    }
    for (const link of post.querySelectorAll('.tagline a.author, a[data-testid="post_author_link"], a[data-click-id="user"], a[slot="authorName"], [slot="credit-bar"] a[href]')) {
        if (!postCreditLink(link, metadata)) continue;
        const match = redditPath(link.getAttribute('href')).match(/^\/(?:u|user)\/([^/]+)\/?$/i);
        if (match && redditName(match[1], true)) return redditName(match[1], true);
    }
    return '';
}

function isPostImage(img){
  if(img.closest('[data-reddit-filter-ui],header,[slot="credit-bar"],.tagline,[data-testid="post_author_link"],a[href*="/user/"],a[href*="/avatar/"],shreddit-player,video')||/avatar|icon|snoo/i.test(img.className||'')||img.getAttribute('aria-hidden')==='true'||img.getAttribute('role')==='presentation')return false;
  // Unloaded and broken placeholders can render as a tiny alt-text line.
  const w=img.naturalWidth||0,h=img.naturalHeight||0;
  return !(w>0&&h>0&&(w<60||h<40));
}
function externalAddress(value) {
    try {
        const url = new URL(value, location.href);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.hostname === 'reddit.com' || url.hostname.endsWith('.reddit.com')) return null;
        let path = url.pathname;
        try { path = decodeURIComponent(path); } catch (error) { /* Keep a malformed path as written. */ }
        // Omit the query string and fragment, which may contain private tokens.
        return {address: url.host + path, slug: path.replace(/[-_/]+/g, ' ')};
    } catch (error) { return null; }
}
function getPostEvidence(post, metadata) {
    const descriptions = [], addresses = [], extras = [];
    const articleLinks = 'a[data-click-id="body"], a[slot="full-post-link"], a.title, a.thumbnail, a[slot="post-media-container"], [slot="post-media-container"] a[href]';
    const excluded = interfaceText + ', header, [slot="credit-bar"], .tagline, [data-testid="post_author_link"], a[href*="/user/"], a[href*="/avatar/"]';
    for (const node of post.querySelectorAll('img[alt], a[title], video[title]')) {
        if (node.closest(excluded) || (node.tagName === 'IMG' && !isPostImage(node))) continue;
        if (node.tagName === 'A' && !node.matches(articleLinks) && !node.closest(textAreas)) continue;
        const text = (node.getAttribute(node.tagName === 'IMG' ? 'alt' : 'title') || '').trim();
        if (text) (node.tagName === 'IMG' ? descriptions : extras).push(text);
    }
    const urls = [metadata.getAttribute('content-href')];
    for (const link of post.querySelectorAll(articleLinks + ', ' + textAreas.split(', ').map(s => s + ' a[href]').join(', ')))
        if (!link.closest(excluded)) urls.push(link.getAttribute('href'));
    const slugs = [];
    for (const value of new Set(urls)) {
        if (!value) continue;
        const link = externalAddress(value);
        if (link) { addresses.push(link.address); slugs.push(link.slug); }
    }
    return { descriptions, addresses, extras: extras.concat(descriptions, slugs) };
}
function getPostData(post, includeBody = true) {
    const metadata = postMetadata(post), identity = getPostIdentity(post, metadata);
    const title = getPostTitle(post, metadata), evidence = getPostEvidence(post, metadata);
    const bodies = [];
    if (includeBody) {
        for (const node of post.querySelectorAll(textAreas)) {
            if (node.parentElement && node.parentElement.closest(textAreas)) continue;
            if (!node.closest(interfaceText)) {
                const body = getPostText(node).trim();
                if (body) bodies.push(body);
            }
        }
    }
    const content = getPostText(post), subreddit = getSubreddit(post, metadata), author = getAuthor(post, metadata);
    return {title, content, extras: evidence.extras, identity, subreddit, author,
        url: getPostLink(post, identity, metadata),
        fields: { title: [title], body: bodies, url: evidence.addresses, alt: evidence.descriptions,
            subreddit: subreddit ? [subreddit] : [], author: author ? [author] : [] }};
}
function getPostText(post) {
    const parts = [];
    function visit(node) {
        if (node.nodeType === 3) { parts.push(node.data); return; }
        if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE)$/.test(node.tagName) || node.matches(interfaceText)) return;
        // Separate block text without breaking words split by inline formatting.
        const boundary = /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|DD|DIV|DL|DT|FIGCAPTION|FIGURE|FOOTER|H[1-6]|HEADER|HR|LI|MAIN|NAV|OL|P|PRE|SECTION|TABLE|TD|TH|TR|UL)$/.test(node.tagName);
        if (boundary) parts.push(' ');
        for (const child of node.childNodes) visit(child);
        if (boundary) parts.push(' ');
    }
    visit(post);
    return parts.join('');
}

function getPostTitle(post, metadata = postMetadata(post)) {
    const attribute = metadata.getAttribute('post-title');
    if (attribute && attribute.trim()) return attribute.trim();
    for (const selector of ['[slot="title"]', 'span[data-testid="post-title"]', 'a.title',
        'h1, h2, h3, h4, h5, h6', 'a[data-click-id="body"]', 'div[data-adclicklocation="title"]']) {
        const element = Array.from(post.querySelectorAll(selector)).find(node => !node.closest(textAreas + ', ' + interfaceText));
        if (element && element.textContent.trim()) {
            const text = element.textContent.trim();
            return selector === 'a[data-click-id="body"]' ? text.split('\n')[0].trim() : text;
        }
    }
    return '';
}

function findPost(node) {
    const element = node.nodeType === 1 ? node : node.parentElement;
    if (!element || element.closest('[data-reddit-filter-ui]')) return null;
    let post = element.closest(postSelector);
    // Reddit can wrap one shreddit-post in an article: process the outer card once.
    for (let parent = post && post.parentElement && post.parentElement.closest(postSelector);
        parent; parent = post.parentElement && post.parentElement.closest(postSelector)) post = parent;
    return post;
}

function isPostDetailPage() {
    return /^\/(?:(?:r|user|u)\/[^/]+\/)?comments\/[a-z0-9]+(?:\/|$)/i.test(location.pathname);
}

export { externalAddress, findPost, getAuthor, getPostData, getPostIdentity, getSubreddit, interfaceText, isPostDetailPage, postMetadata, postSelector, redditPostCard, safePostURL, textAreas };
