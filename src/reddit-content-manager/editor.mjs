// Keep native textarea layout bounded while retaining the complete unsaved draft.
function createPagedEditor(editor, previous, next, label, bar) {
    let pages = [''], page = 0;
    const offset = () => pages.slice(0, page).reduce((sum, text) => sum + text.length + 1, 0);
    const getText = () => { pages[page] = editor.value; return pages.join('\n'); };
    function refresh() {
        bar.hidden = pages.length === 1;
        label.textContent = 'Page ' + (page + 1) + ' of ' + pages.length + '. Edits affect this page; Find, Save and Export use all pages.';
        previous.disabled = editor.disabled || page === 0;
        next.disabled = editor.disabled || page === pages.length - 1;
    }
    function show(start = 0, end = start) {
        editor.value = pages[page];
        editor.setSelectionRange(start, end);
        editor.scrollTop = 0;
        refresh();
    }
    function setText(text, caret = 0) {
        pages = []; let lines = [], size = 0;
        for (const line of text.split('\n')) {
            if (lines.length && (lines.length >= 1000 || size + line.length + 1 > 65536)) {
                pages.push(lines.join('\n')); lines = []; size = 0;
            }
            lines.push(line); size += line.length + 1;
        }
        pages.push(lines.join('\n')); page = 0;
        while (page < pages.length - 1 && caret > pages[page].length) { caret -= pages[page].length + 1; page++; }
        show(caret);
    }
    function capture(event) {
        if (event && event.isComposing) return;
        if (editor.value.length > 65536 || editor.value.split('\n').length > 1000) {
            const caret = offset() + editor.selectionEnd;
            setText(getText(), caret);
        } else { pages[page] = editor.value; refresh(); }
    }
    editor.addEventListener('input', capture);
    editor.addEventListener('compositionend', capture);
    previous.addEventListener('click', () => { getText(); page = Math.max(0, page - 1); show(); editor.focus(); });
    next.addEventListener('click', () => { getText(); page = Math.min(pages.length - 1, page + 1); show(); editor.focus(); });
    function findNext(query) {
        const raw = getText(), text = raw.toLowerCase();
        const start = raw.slice(0, offset() + editor.selectionEnd).toLowerCase().length;
        query = query.toLowerCase();
        if (!query) return;
        let index = text.indexOf(query, start);
        if (index < 0) index = text.indexOf(query);
        if (index < 0) return;
        let end = index + query.length;
        if (raw.length !== text.length) {
            let original = 0, folded = 0, mappedStart = 0, mappedEnd = 0;
            for (const character of raw) {
                const nextFolded = folded + character.toLowerCase().length;
                if (folded <= index && index < nextFolded) mappedStart = original;
                original += character.length;
                if (folded < end && end <= nextFolded) { mappedEnd = original; break; }
                folded = nextFolded;
            }
            index = mappedStart; end = mappedEnd;
        }
        const length = end - index;
        page = 0;
        while (page < pages.length - 1 && index > pages[page].length) { index -= pages[page].length + 1; page++; }
        show(index, index + length); editor.focus();
        editor.scrollTop = editor.value.slice(0, index).split('\n').length * parseFloat(getComputedStyle(editor).lineHeight);
    }
    return { getText, setText, findNext, refresh };
}

function setupTabs(tabList, find, busy, onChange) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
        for (const item of tabs) {
            const selected = item === tab;
            item.setAttribute('aria-selected', String(selected));
            item.tabIndex = selected ? 0 : -1;
            find(item.getAttribute('aria-controls')).hidden = !selected;
        }
        if (onChange) onChange();
        if (focus) tab.focus();
    }
    for (const tab of tabs) tab.addEventListener('click', () => select(tab));
    tabList.addEventListener('keydown', event => {
        const index = tabs.indexOf(event.target);
        if (index < 0 || busy()) return;
        const last = tabs.length - 1;
        const next = { ArrowLeft: index === 0 ? last : index - 1,
            ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last };
        if (tabList.getAttribute('aria-orientation') === 'vertical') {
            next.ArrowUp = next.ArrowLeft;
            next.ArrowDown = next.ArrowRight;
        }
        if (!Object.prototype.hasOwnProperty.call(next, event.key)) return;
        event.preventDefault();
        select(tabs[next[event.key]], true);
    });
    return select;
}

export { createPagedEditor, setupTabs };
