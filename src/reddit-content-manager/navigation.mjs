import { releaseLoader } from './loader-guard.mjs';
import { collectPosts, queuePost } from './feed.mjs';
import { findPost } from './reddit.mjs';

// Changes in the visible feed are handled by observePosts. Only revisit the whole feed
// when navigation changes filtering scope or a different configuration is applied.
let route;
function checkRoute() {
    const next = location.pathname + location.search;
    if (next === route) return;
    route = next;
    releaseLoader();
    if (document.body) collectPosts(document.body);
}

function watchNavigation() {
    route = location.pathname + location.search;
    for (const event of ['load', 'error']) document.addEventListener(event, e => {
        if (e.target && e.target.tagName === 'IMG') queuePost(findPost(e.target));
    }, true);
    window.addEventListener('popstate', checkRoute);
    window.addEventListener('pageshow', checkRoute);
    // Page-world pushState calls may not emit events into a userscript sandbox.
    setInterval(checkRoute, 500);
}

export { checkRoute, watchNavigation };
