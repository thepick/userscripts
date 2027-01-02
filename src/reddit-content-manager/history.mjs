import { dialogElement, uiNode } from './ui.mjs';
import { blockedPosts } from './feed.mjs';
import { safePostURL } from './reddit.mjs';
import { fieldLabels } from '../content-manager-shared/rules.mjs';
import { openQuickMenu, quickTargets } from './quick-actions.mjs';

const historyPageSize = 100;

function createHistoryView(dialog, find, busy) {
    let page = 0;
    function render() {
        if (dialogElement !== dialog) return;
        const query = find('raf-history-search').value.trim().toLowerCase();
        const rows = [...blockedPosts.values()].reverse().filter(row => !query || [row.title, row.subreddit, row.author, row.source, row.trigger, row.rule, row.evidence && row.evidence.match].join(' ').toLowerCase().includes(query));
        const pages = Math.max(1, Math.ceil(rows.length / historyPageSize)); page = Math.min(page, pages - 1);
        const fragment = document.createDocumentFragment();
        for (const row of rows.slice(page * historyPageSize, (page + 1) * historyPageSize)) {
            const item = uiNode('li'), url = safePostURL(row.url), title = uiNode(url ? 'a' : 'span', '', row.title);
            if (url) { title.href = url; title.target = '_blank'; title.rel = 'noopener noreferrer'; }
            const label = fieldLabels[row.source] || (row.source === 'author' ? 'Author' : row.source);
            const reason = row.regex ? 'Regex · ' + row.rule : (row.rule || row.trigger);
            item.append(title, uiNode('p', 'raf-help', (row.subreddit ? 'r/' + row.subreddit + ' · ' : '') +
                label + (row.scoped && !row.regex ? ' rule' : '') + ' · “' + reason + '”'));
            if (row.evidence) {
                const snippet = uiNode('p', 'raf-evidence');
                snippet.append(row.evidence.before, uiNode('mark', '', row.evidence.match), row.evidence.after);
                item.append(snippet);
            }
            const targets = quickTargets(row.subreddit, row.author, row.scoped ? null : row.rule);
            if (targets.length) {
                const button = uiNode('button', '', 'Post filters');
                button.type = 'button';
                button.addEventListener('click', () => {
                    const rect = button.getBoundingClientRect();
                    openQuickMenu(targets, rect.left, rect.bottom, button);
                });
                item.append(button);
            }
            fragment.append(item);
        }
        if (!rows.length) fragment.append(uiNode('li', 'raf-help', query ? 'No blocked posts match this search.' : 'No posts blocked yet. New blocks will appear here.'));
        find('raf-history').replaceChildren(fragment);
        find('raf-history-heading').textContent = 'Search blocked posts (' + blockedPosts.size.toLocaleString() + ')';
        find('raf-page').textContent = 'Matching posts: ' + rows.length.toLocaleString() + ' · Page ' + (page + 1) + ' of ' + pages;
        find('raf-previous').disabled = busy() || page === 0; find('raf-next').disabled = busy() || page + 1 >= pages;
    }
    find('raf-history-search').addEventListener('input', () => { page = 0; render(); });
    find('raf-previous').addEventListener('click', () => { page--; render(); });
    find('raf-next').addEventListener('click', () => { page++; render(); });
    return render;
}

export { createHistoryView };
