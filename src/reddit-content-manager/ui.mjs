let dialogElement = null;

function setDialog(element) {
    dialogElement = element;
}

function uiNode(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function currentTheme() {
    for (const node of [document.documentElement, document.body]) {
        if (!node) continue;
        if (node.matches('.theme-dark, .nightmode, [data-theme="dark"]')) return 'dark';
        if (node.matches('.theme-light, [data-theme="light"]')) return 'light';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

let lastTheme;
function refreshTheme() {
    const theme = currentTheme();
    if (theme === lastTheme) return;
    lastTheme = theme;
    for (const surface of document.querySelectorAll('[data-reddit-filter-ui][data-raf-theme]')) {
        surface.dataset.rafTheme = theme;
    }
}

export { currentTheme, dialogElement, refreshTheme, setDialog, uiNode };
