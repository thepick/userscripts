import { findPost, isPostDetailPage, postSelector } from './reddit.mjs';
import { dialogElement } from './ui.mjs';

let pausedLoader = null, resumeTimer = 0, nextPause = 0, guardFrame = 0;
function releaseLoader() {
    if (pausedLoader) pausedLoader.classList.remove('raf-load-paused');
    pausedLoader = null;
    clearTimeout(resumeTimer);
}
function checkLoader() {
    guardFrame = 0;
    if (pausedLoader || Date.now() < nextPause || isPostDetailPage()) return;
    for (const feed of document.querySelectorAll('shreddit-feed')) {
        const marker = Array.from(feed.children).reverse().find(n => n.hasAttribute('method') || n.getAttribute('slot') === 'loader');
        if (!marker || marker.getBoundingClientRect().top > innerHeight + 48) continue;
        const cards = feed.querySelectorAll(postSelector);
        if (!cards.length || Array.from(cards).some(node => !findPost(node) || !findPost(node).classList.contains('raf-filtered'))) continue;
        pausedLoader = marker;
        marker.classList.add('raf-load-paused');
        const resume = () => {
            if (document.hidden || (dialogElement && dialogElement.open)) { resumeTimer = setTimeout(resume, 2000); return; }
            releaseLoader();
            nextPause = Date.now() + 2000;
        };
        resumeTimer = setTimeout(resume, 2000);
        break;
    }
}
function scheduleGuard() {
    if (!guardFrame) guardFrame = requestAnimationFrame(checkLoader);
}

export { releaseLoader, scheduleGuard };
