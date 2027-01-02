import { webAddress } from '../content-manager-shared/engine.mjs';

/*** POST IDENTITY & CONTENT ***/
function parsePostURL(href) {
    try {
        const url = new URL(href, 'https://bsky.app'), match = url.pathname.match(/^\/profile\/([^/]+)\/post\/([^/]+)\/?$/);
        if (url.origin !== 'https://bsky.app' || !match)
            return null;
        const author = decodeURIComponent(match[1]), record = decodeURIComponent(match[2]);
        if (!/^[a-zA-Z0-9._:~-]+$/.test(author) || !/^[a-zA-Z0-9._:~-]+$/.test(record))
            return null;
        return { url: `https://bsky.app/profile/${encodeURIComponent(author)}/post/${encodeURIComponent(record)}`, author: normalizeUsername('@' + author) };
    }
    catch (e) {
        return null;
    }
}
function isPostContainer(node) {
    var _a;
    if (!(node === null || node === void 0 ? void 0 : node.matches) || node.closest('[data-bcm-ui]') || node.closest(QUOTE_SELECTOR))
        return false;
    if (node.matches(POST_SELECTOR))
        return true;
    return node.matches('div[role="link"]') && !((_a = node.parentElement) === null || _a === void 0 ? void 0 : _a.closest(POST_SELECTOR)) && !!node.querySelector('[data-testid="postText"],a[href*="/post/"]');
}
function getPostContainer(node) {
    let current = (node === null || node === void 0 ? void 0 : node.nodeType) === 1 ? node : node === null || node === void 0 ? void 0 : node.parentElement;
    const quote = current === null || current === void 0 ? void 0 : current.closest(QUOTE_SELECTOR);
    if (quote)
        current = quote.parentElement;
    const explicit = current === null || current === void 0 ? void 0 : current.closest(POST_SELECTOR);
    if (explicit && isPostContainer(explicit))
        return explicit;
    while (current && current !== document.body) {
        if (isPostContainer(current))
            return current;
        current = current.parentElement;
    }
    return null;
}
function postTextSurface(element, post) {
    if (!element || element.closest(QUOTE_SELECTOR)) return null;
    const named = element.closest('[data-testid="postText"]');
    if (named || !post.matches(THREAD_POST_SELECTOR)) return named;
    let surface = null;
    for (let node = element; node && node !== post; node = node.parentElement)
        if (node.hasAttribute('data-word-wrap')) surface = node;
    return surface;
}
function ownElement(element, post) {
    return !element.closest(QUOTE_SELECTOR) && !postTextSurface(element, post) && element.closest(POST_SELECTOR) === (post.matches(POST_SELECTOR) ? post : null);
}
function declaredPostAuthor(post) {
    const match = (post.getAttribute('data-testid') || '').match(/^(?:feedItem|postThreadItem)-by-(.+)$/);
    return match && match[1] !== 'handle.invalid' ? blueskyAccount(match[1]) : '';
}
function getPostIdentity(post) {
    const own = post.matches('a[href]') && parsePostURL(post.getAttribute('href'));
    if (own) return own;
    const declared = declaredPostAuthor(post);
    for (const link of post.querySelectorAll('a[href*="/post/"]')) {
        if (!ownElement(link, post))
            continue;
        const parsed = parsePostURL(link.getAttribute('href'));
        if (parsed && (!declared || parsed.author === declared))
            return parsed;
    }
    return null;
}
function extractAuthorHandle(post) {
    const identity = getPostIdentity(post);
    if (identity)
        return identity.author;
    const declared = declaredPostAuthor(post);
    if (declared) return declared;
    const authors = new Set();
    for (const link of post.querySelectorAll('a[href*="/profile/"]')) {
        if (!ownElement(link, post) || link.closest('[data-testid="postText"]'))
            continue;
        try {
            const url = new URL(link.getAttribute('href'), 'https://bsky.app'), match = url.origin === 'https://bsky.app' && url.pathname.match(/^\/profile\/([^/]+)\/?$/);
            if (match)
                authors.add(normalizeUsername('@' + decodeURIComponent(match[1])));
        }
        catch (e) { }
    }
    return authors.size === 1 ? [...authors][0] : '';
}
function getAuthorIdentities(post, identity) {
    const ids = new Set(identity ? [identity.author] : []);
    if (!identity) {
        const author = extractAuthorHandle(post);
        return author ? [author] : [];
    }
    const declared = declaredPostAuthor(post);
    if (declared) ids.add(declared);
    const permalink = Array.from(post.querySelectorAll('a[href*="/post/"]')).find(link => {
        const candidate = ownElement(link, post) && parsePostURL(link.getAttribute('href'));
        return candidate && candidate.url === identity.url;
    });
    let scope = (permalink === null || permalink === void 0 ? void 0 : permalink.parentElement) || post;
    while (scope) {
        const links = [...scope.querySelectorAll('a[href*="/profile/"]')].filter(link => ownElement(link, post) && !link.closest('[data-testid="postText"]') && !parsePostURL(link.getAttribute('href')));
        if (links.length) {
            // Use a single opposite-form alias in the permalink's own profile row.
            const profiles = new Set();
            for (const link of links) {
                try {
                    const url = new URL(link.getAttribute('href'), 'https://bsky.app'), match = url.origin === 'https://bsky.app' && url.pathname.match(/^\/profile\/([^/]+)\/?$/);
                    if (match)
                        profiles.add(normalizeUsername('@' + decodeURIComponent(match[1])));
                }
                catch (e) { }
            }
            const aliases = Array.from(profiles).filter(profile => profile !== identity.author);
            if (aliases.length === 1 && aliases[0].startsWith('@did:') !== identity.author.startsWith('@did:') &&
                (scope !== post || profiles.size === 1)) ids.add(aliases[0]);
            break;
        }
        if (scope === post)
            break;
        scope = scope.parentElement;
    }
    return [...ids];
}
function shouldRequireAltText(img) {
    const src = img.getAttribute('src') || '';
    if (src.includes('/avatar') || src.includes('/banner') || img.closest('[data-testid="avatar"]') || img.classList.contains('avatar'))
        return false;
    const width = img.naturalWidth || img.width || 0, height = img.naturalHeight || img.height || 0;
    return !(width > 0 && height > 0 && (width <= 48 || height <= 48)) && img.getAttribute('aria-hidden') !== 'true' && img.getAttribute('role') !== 'presentation';
}
function isControl(element) { return !!element.closest('button,[role="button"],time,[data-bcm-ui]'); }
function getPostEvidence(post) {
    const parts = [];
    for (const node of post.querySelectorAll('img[alt],img[aria-label],a[title],a[aria-label],video[title],[role="link"][aria-label]')) {
        if (node.tagName === 'IMG') {
            if (!aiImageElement(node))
                continue;
            parts.push(node.alt || node.getAttribute('aria-label') || '');
            continue;
        }
        if (isControl(node) || node.closest('[data-testid="avatar"],[data-bcm-ui]'))
            continue;
        const href = node.getAttribute('href');
        if (href) {
            try {
                const url = new URL(href, 'https://bsky.app');
                if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.origin === 'https://bsky.app')
                    continue;
            }
            catch (e) {
                continue;
            }
        }
        parts.push(node.getAttribute('title') || '', node.getAttribute('aria-label') || '');
    }
    for (const link of post.querySelectorAll('a[href]')) {
        if (isControl(link) || link.closest('[data-testid="avatar"],[data-bcm-ui]'))
            continue;
        try {
            const url = new URL(link.getAttribute('href'), 'https://bsky.app');
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.origin === 'https://bsky.app')
                continue;
            parts.push(decodeURIComponent(url.pathname).replace(/[-_/]+/g, ' '));
        }
        catch (e) { }
    }
    return parts.filter(text => text.trim());
}
function getPostData(post) {
    const identity = getPostIdentity(post), author = (identity === null || identity === void 0 ? void 0 : identity.author) || extractAuthorHandle(post), authorIds = getAuthorIdentities(post, identity);
    const texts = [...post.querySelectorAll('[data-testid="postText"]')].map(element => element.textContent || '');
    const images = [...post.querySelectorAll('img')].map(img => ({ text: aiImageElement(img) ? (img.alt || img.getAttribute('aria-label') || '') : '', alt: img.alt || '', src: img.getAttribute('src') || '', required: shouldRequireAltText(img) }));
    const names = [...post.querySelectorAll('a[href*="/profile/"]')].filter(element => !parsePostURL(element.getAttribute('href'))).map(element => element.textContent || '').join(' ');
    // Keep the production keyword checks for post labels separate from the narrower AI evidence.
    const labels = getPostEvidence(post).concat(Array.from(post.querySelectorAll('[aria-label],[title]'))
        .filter(node => node.tagName !== 'IMG' && !isControl(node) && !node.closest('[data-testid="avatar"]') && !(node.matches('a') && parsePostURL(node.getAttribute('href'))))
        .map(node => (node.getAttribute('aria-label') || '') + ' ' + (node.getAttribute('title') || ''))).join(' ');
    const parts = [], walker = document.createTreeWalker(post, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || isControl(parent))
            continue;
        const link = parent.closest('a');
        if (link && parsePostURL(link.getAttribute('href')) && !link.querySelector('[data-testid="postText"]'))
            continue;
        parts.push(node.nodeValue);
    }
    return { identity, author, authorIds, text: texts.join(' '), images, names, labels, general: parts.join(' ').replace(/\s+/g, ' ').trim() };
}

// Keep local pattern evidence separate from AI snapshots and Keep identifiers.
function blueskyFields(post, data) {
    const fields = { title: [], body: [], url: [], alt: [], author: (data.authorIds || [data.author]).filter(Boolean) };
    const bodies = new Set();
    for (const node of post.querySelectorAll('[data-testid="postText"], [data-word-wrap]')) {
        if (isControl(node)) continue;
        const body = node.matches('[data-testid="postText"]') ? node : postTextSurface(node, post);
        if (!body || bodies.has(body) || (!body.matches('[data-testid="postText"]') && body.querySelector('[data-testid="postText"]'))) continue;
        bodies.add(body);
        const value = (body.textContent || '').trim();
        if (value) fields.body.push(value);
    }
    for (const link of post.querySelectorAll('a[href]')) {
        if (isControl(link) || link.closest('[data-testid="avatar"]')) continue;
        const url = webAddress(link.getAttribute('href'), 'bsky.app');
        if (!url) continue;
        fields.url.push(url.address);
        if (postTextSurface(link, post)) continue;
        // The web client currently gives the preview card a label but its title has no test ID.
        // Restrict the fallback to the first line above a card description or source footer.
        let title = link.querySelector('[data-testid="externalLinkTitle"], [data-testid="externalEmbedTitle"], [data-testid="linkCardTitle"]');
        if (!title && link.hasAttribute('aria-label')) {
            const line = link.querySelector(':scope > div > div:last-child > div:first-child > div[dir]:first-child');
            if (line && (line.nextElementSibling || line.parentElement.nextElementSibling)) title = line;
        }
        const value = (title && !isControl(title) ? title.textContent : link.getAttribute('title') || '').trim();
        if (value && !/https?:\/\//i.test(value) && value !== url.address) fields.title.push(value);
    }
    for (const img of data.images) if (img.text.trim()) fields.alt.push(img.text.trim());
    return fields;
}
