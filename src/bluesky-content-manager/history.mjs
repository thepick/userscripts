function createBlueskyHistory(find, busy) {
    let page = 0;
    function evidenceText(row) {
        const evidence = row.evidence;
        if (typeof evidence === 'string') return evidence;
        return evidence ? [evidence.before, evidence.match, evidence.after].join('') : '';
    }
    function renderHistory() {
        const query = find('bcm-history-search').value.trim().toLowerCase(), rows = [...blockedPosts.values()].reverse().filter(row => !query || [row.excerpt, row.author, row.reason, row.keyword, row.rule, row.source, evidenceText(row)].join(' ').toLowerCase().includes(query)), pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        page = Math.min(page, pages - 1);
        const list = find('bcm-history');
        list.replaceChildren();
        find('bcm-history-title').textContent = `Blocked posts this session (${blockedPosts.size.toLocaleString()})`;
        if (!rows.length)
            list.append(element('li', 'bcm-help', query ? 'No blocked posts match this search.' : 'No posts have been blocked this session. New blocks will appear here.'));
        for (const row of rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)) {
            const item = element('li');
            if (row.url) {
                const link = element('a', '', row.author);
                link.href = row.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.setAttribute('aria-label', `Open blocked post by ${row.author}`);
                item.append(link);
            }
            else
                item.append(element('span', '', row.author));
            const source = row.source && regexFieldLabels[row.source] || row.source || '';
            const reason = row.regex ? 'Regex' + (source ? ' · ' + source : '') : row.reason;
            const evidence = row.evidence;
            const marked = evidence && typeof evidence === 'object' && evidence.match;
            if (!marked || evidenceText(row) !== row.excerpt) item.append(element('p', '', row.excerpt));
            if (marked) {
                const example = element('p', 'bcm-evidence');
                example.append(evidence.before || '', element('mark', '', evidence.match), evidence.after || '');
                item.append(example);
            }
            item.append(element('p', 'bcm-help', 'Blocked by “' + (row.rule || row.keyword) + '” · ' + reason + ' · ' + row.timestamp));
            if (typeof evidence === 'string' && evidence)
                item.append(element('p', 'bcm-help', 'AI decision: ' + evidence));
            const keyword = !row.regex && ['Alt-text keyword', 'Author name', 'Post text', 'ARIA/TITLE attribute', 'General content'].includes(row.reason) ? row.keyword : '';
            const targets = quickTargets(row.authorIds || [row.author], keyword);
            if (targets.length) {
                const actions = element('button', '', 'Post filters');
                actions.type = 'button';
                actions.addEventListener('click', () => {
                    const rect = actions.getBoundingClientRect();
                    openQuickMenu(targets, rect.left, rect.bottom, actions);
                });
                item.append(actions);
            }
            list.append(item);
        }
        find('bcm-history-page').textContent = `${rows.length.toLocaleString()} matching post${rows.length === 1 ? '' : 's'} · Page ${page + 1} of ${pages}`;
        find('bcm-history-prev').disabled = busy() || page === 0;
        find('bcm-history-next').disabled = busy() || page >= pages - 1;
    }
    find('bcm-history-search').addEventListener('input', () => { page = 0; renderHistory(); });
    find('bcm-history-prev').addEventListener('click', () => { page--; renderHistory(); });
    find('bcm-history-next').addEventListener('click', () => { page++; renderHistory(); });
    return renderHistory;
}
