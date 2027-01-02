// ==UserScript==
// @name         Inoreader Feed Manager with Whitelist and Enhanced URL Filtering (Debug Version)
// @namespace    https://greasyfork.org/en/users/567951-stuart-saddler
// @author       Stuart Saddler
// @version      27.1.2.1919
// @description  Filter Inoreader articles by words, phrases, optional regular expressions and duplicate headlines. Preview rules and review removals locally.
// @license      MIT
// @icon         https://i.ibb.co/s5Hc8Rj/iFM-Icon.jpg
// @match        https://*.inoreader.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_addStyle
// @downloadURL https://update.greasyfork.org/scripts/522378/Inoreader%20Feed%20Manager%20with%20Whitelist%20and%20Enhanced%20URL%20Filtering%20%28Debug%20Version%29.user.js
// @updateURL https://update.greasyfork.org/scripts/522378/Inoreader%20Feed%20Manager%20with%20Whitelist%20and%20Enhanced%20URL%20Filtering%20%28Debug%20Version%29.meta.js
// ==/UserScript==
// Source: https://github.com/thepick/userscripts

(function () {
    'use strict';

    GM_addStyle(`
        div.ar[data-ifm-hidden="1"] { display: none !important }
        dialog#ifm {
            width: min(700px, calc(100vw - 24px)); max-width: none;
            height: min(690px, calc(100vh - 24px)); max-height: calc(100dvh - 24px);
            position: fixed; inset: 0; margin: auto; padding: 0; border: 1px solid #bdcbd8;
            border-radius: 14px; box-shadow: 0 20px 80px #0b233947; background: #fff;
            color: #192f43; font: 15px/1.45 "Segoe UI", Arial, sans-serif;
            color-scheme: light; overflow: hidden; box-sizing: border-box; text-align: left;
        }
        #ifm[open] { display: flex; flex-direction: column }
        #ifm::backdrop { background: rgba(18,32,46,.48) }
        #ifm * { box-sizing: border-box; overflow-wrap: anywhere; text-transform: none; letter-spacing: normal }
        #ifm h2 { margin: 0; font: 650 22px/1.25 "Segoe UI",Arial,sans-serif; color: #142c40 }
        #ifm p { font: inherit; margin: 4px 0 12px; color: #40576b }
        #ifm .ifm-head { padding: 20px 24px 10px }
        #ifm .ifm-actions, #ifm .ifm-row, #ifm .ifm-tabs {
            display: flex; gap: 10px; align-items: center; flex-wrap: wrap
        }
        #ifm .ifm-tabs { padding: 0 20px; border-bottom: 1px solid #ccd7e0; gap: 3px; flex-wrap: nowrap }
        #ifm button, #ifm select, #ifm input, #ifm textarea {
            font: inherit; color: #172f42; background: white; border: 1px solid #92a7b9;
            border-radius: 6px; padding: 8px 12px; margin: 0; height: auto; min-width: 0;
        }
        #ifm button { cursor: pointer; font-weight: 600; min-height: 38px; line-height: 1.25 }
        #ifm button:hover { background: #edf5fc }
        #ifm button[role=tab] { border: none; border-radius: 4px 4px 0 0; border-bottom: 3px solid transparent; padding: 10px 12px }
        #ifm button[aria-selected=true] { color: #005da6; border-bottom-color: #066bbb }
        #ifm button.ifm-main { color: white; background: #0064aa; border-color: #0064aa }
        #ifm button.ifm-main:hover { background: #004e88 }
        #ifm button:disabled { background: #e4eaf0; border-color: #c9d4df; color: #566776; cursor: default }
        #ifm :focus-visible { outline: 3px solid #0c73bd; outline-offset: 2px }
        #ifm [hidden] { display: none !important }
        #ifm .ifm-body { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: 18px 24px }
        #ifm .ifm-actions { border-top: 1px solid #d2dee7; justify-content: flex-end; padding: 14px 24px }
        #ifm label { display: block; font-weight: 600; color: #18334a; margin: 0 }
        #ifm textarea, #ifm input[type=text] { display: block; width: 100%; margin: 6px 0 10px }
        #ifm textarea { font: 14px/1.5 Consolas,monospace; min-height: 78px; height: min(320px, 36vh); resize: vertical; white-space: pre-wrap }
        #ifm #ifm-whitelist { height: min(190px, 25vh) }
        #ifm textarea.ifm-short { height: 90px }
        #ifm input[type=checkbox] { width: 17px; height: 17px; vertical-align: -3px; accent-color: #0064aa; margin-right: 7px }
        #ifm .ifm-space { margin-left: auto }
        #ifm .ifm-rule, #ifm .ifm-result { border-top: 1px solid #d2dee7; margin-top: 14px; padding: 14px 0 0 }
        #ifm .ifm-rule label { margin-top: 10px }
        #ifm details { margin-top: 12px }
        #ifm summary { cursor: pointer; color: #005fa4; font-weight: 600 }
        #ifm .ifm-row label { margin: 0 }
        #ifm .ifm-help { color: #485f72; font-size: 14px; margin: 4px 0 10px }
        #ifm .ifm-status { color: #8b311a; background: #fff4e7; padding: 8px 24px; max-height: 20%; overflow: auto }
        #ifm .ifm-status:empty { display: none }
        #ifm a { color: #005fa4; text-decoration: underline; font-weight: 600 }
        #ifm mark { background: #ffeb9b; color: #172f42 }
        #ifm .ifm-result p { font-size: 14px; margin: 3px 0 }
        #ifm .ifm-preview { margin-top: 8px; max-height: 200px; overflow: auto }
        #ifm .ifm-preview p { font-size: 14px }
        #ifm .ifm-preview li { margin: 4px 0 }
        #ifm .ifm-preview ul { margin: 0; padding-left: 20px }
        @media(max-width: 500px), (max-height: 560px) {
            #ifm .ifm-head, #ifm .ifm-actions, #ifm .ifm-body { padding: 10px 12px }
            #ifm .ifm-tabs { padding: 0 5px; gap: 0 }
            #ifm button[role=tab] { flex: 1; font-size: 13px; padding: 7px 2px }
            #ifm h2 { font-size: 19px }
            #ifm .ifm-row { gap: 6px }
            #ifm button { padding: 7px 10px }
        }
    `);

    // Responsive column layout for magazine view articles
    GM_addStyle(`
        .view_style_4 .article-container,
        .view_style_4 #reader_pane:not(#reader_pane_articles_search_result) .ar.article_magazine {
            width: calc(25% - 20px) !important;
            max-width: none !important;
            margin: 10px;
            box-sizing: border-box;
        }

        @media only screen and (max-width: 1200px) {
            .view_style_4 .article-container,
            .view_style_4 #reader_pane:not(#reader_pane_articles_search_result) .ar.article_magazine {
                width: calc(33.33% - 20px) !important;
            }
        }

        @media only screen and (max-width: 900px) {
            .view_style_4 .article-container,
            .view_style_4 #reader_pane:not(#reader_pane_articles_search_result) .ar.article_magazine {
                width: calc(50% - 20px) !important;
            }
        }

        @media only screen and (max-width: 600px) {
            .view_style_4 .article-container,
            .view_style_4 #reader_pane:not(#reader_pane_articles_search_result) .ar.article_magazine {
                width: 100% !important;
                margin: 10px 0 !important;
            }
        }

        .view_style_4 #reader_pane:not(#reader_pane_articles_search_result) {
            display: flex !important;
            flex-wrap: wrap !important;
            justify-content: space-between;
        }

        .view_style_4 #reader_pane:not(#reader_pane_articles_search_result) .ar.article_magazine img,
        .view_style_4 #reader_pane:not(#reader_pane_articles_search_result) .ar.article_magazine .article_magazine_title_link {
            max-width: 100% !important;
            height: auto !important;
        }

        h5.articles_group_feed.articles_group_date {
            width: 100%;
            display: flex;
            justify-content: center;
            margin: 1em 0;
        }

        h5.articles_group_feed.articles_group_date > span {
            text-align: center;
            display: inline-block;
        }
    `);

    // Sensitivity levels control how duplicates are detected
    const sensitivityLevels = {
        Low:    { overlapThreshold: 0.80, minOverlapCount: 4 },
        Medium: { overlapThreshold: 0.60, minOverlapCount: 3 },
        High:   { overlapThreshold: 0.30, minOverlapCount: 2 },
    };

    // Common filler words to ignore when detecting duplicates
    const GENERIC_NOUNS = new Set([
        'report', 'story', 'investigation', 'evidence', 'review', 'update',
        'announcement', 'research', 'analysis', 'comments', 'authority',
        'information', 'details', 'charges', 'expert',
        'discover', 'release', 'findings',
        'coverage', 'remarks', 'significance', 'context',
        'issue', 'situation', 'matter', 'topic', 'concern',
        'consideration', 'aspect', 'focus', 'subject', 'theme',
        'incident', 'injuries', 'attack', 'scene', 'crash',
        'storm', 'parade', 'festival', 'event', 'flashback',
        'memories', 'history'
    ]);
    const GENERIC_VERBS = new Set([
        'is', 'are', 'was', 'were', 'be', 'been', 'being',
        'has', 'have', 'had', 'do', 'does', 'did',
        'know', 'report', 'found', 'say', 'claims', 'investigate',
        'release', 'reveal', 'announce', 'confirm', 'cover',
        'discover', 'comment', 'dies', 'marks',
        'announces', 'reports', 'finds', 'explores', 'addresses',
        'examines', 'reviews', 'mentions', 'states', 'asserts',
        'declares', 'proclaims', 'emphasizes', 'underscores',
        'live', 'said', 'says', 'like', 'will', 'can', 'could', 'may', 'would',
        'kills', 'crashes', 'celebrates', 'warns', 'declares',
        'drives', 'found', 'announces', 'reports', 'expels',
        'escalates', 'pounds', 'resumes', 'welcomes', 'bans'
    ]);
    const GENERIC_ADJECTIVES = new Set([
        'new', 'latest', 'big', 'significant', 'historical', 'similar',
        'recent', 'major', 'other', 'exclusive', 'breaking',
        'important', 'notable', 'remarkable', 'influential',
        'pivotal', 'groundbreaking', 'prominent', 'critical',
        'key', 'essential', 'integral', 'fundamental',
        'deadly', 'chaotic', 'widespread', 'live', 'top',
        'three-day', 'stormy', 'underrated'
    ]);
    const GENERIC_ADVERBS = new Set([
        'quickly', 'slowly', 'recently', 'already', 'immediately',
        'suddenly', 'abruptly', 'eventually', 'ultimately',
        'finally', 'gradually', 'smoothly', 'carefully',
        'eagerly', 'readily', 'swiftly', 'promptly', 'thoroughly',
        'very', 'just', 'only', 'reportedly', 'live', 'currently', 'now', 'still',
        'officially'
    ]);
    const EXTRA_COMMON = new Set([
        'face', 'faces', 'about', 'after', 'all', 'also', 'and',
        'any', 'as', 'at', 'but', 'by', "don't", 'even', 'every',
        'for', 'from', 'he', 'her', 'him', 'his', 'how', 'if', 'in',
        'into', 'it', 'its', 'more', 'no', 'not', 'now', 'on', 'one',
        'or', 'our', 'out', 'over', 'she', 'so', 'some', 'than',
        'their', 'them', 'then', 'there', 'they', 'through', 'to',
        'under', 'up', 'us', 'was', 'we', 'what', 'when', 'where',
        'which', 'while', 'who', 'why', 'with', 'within', 'you', 'your',
        'at least', 'across', 'after', 'among', 'before', 'during',
        'every', 'less', 'most', 'per', 'several', 'until',
        'near', 'latest'
    ]);
    const FILLER_WORDS = new Set([
        ...GENERIC_NOUNS,
        ...GENERIC_VERBS,
        ...GENERIC_ADJECTIVES,
        ...GENERIC_ADVERBS,
        ...EXTRA_COMMON,
        'the', 'of', 'best', 'year', 'video', 'photos', 'photo', 'watch', 'today', 'news',
    ]);

    // Simple Porter stemmer algorithm to normalize words for duplicate detection
    function porterStemmer(word) {
        if (word.length < 3) return word;
        let w = word;

        if (w.endsWith('sses')) {
            w = w.slice(0, -2);
        } else if (w.endsWith('ies')) {
            w = w.slice(0, -2);
        } else if (w.endsWith('ss')) {
        } else if (w.endsWith('s')) {
            w = w.slice(0, -1);
        }

        if (w.endsWith('ed')) {
            const base = w.slice(0, -2);
            if (base.match(/[aeiouy]/)) {
                w = base;
            }
        } else if (w.endsWith('ing')) {
            const base = w.slice(0, -3);
            if (base.match(/[aeiouy]/)) {
                w = base;
            }
        }

        if (w.endsWith('ational')) {
            w = w.replace('ational', 'ate');
        } else if (w.endsWith('tional')) {
            w = w.replace('tional', 'tion');
        } else if (w.endsWith('enci')) {
            w = w.replace('enci', 'ence');
        } else if (w.endsWith('anci')) {
            w = w.replace('anci', 'ance');
        } else if (w.endsWith('izer')) {
            w = w.replace('izer', 'ize');
        }

        if (w.endsWith('ment')) {
            w = w.slice(0, -4);
        } else if (w.endsWith('ness')) {
            w = w.slice(0, -4);
        }
        if (w.endsWith('ous')) {
            w = w.slice(0, -3);
        }
        if (w.endsWith('ative')) w = w.replace('ative', '');
        if (w.endsWith('ful'))   w = w.replace('ful', '');

        return w;
    }

    // Extract keyword stems from titles for duplicate checking, ignoring filler words
    function extractKeyPhrasesForDuplicates(str) {
        // A shared holiday is a single clue, not two independent topic words.
        let cleaned = str.toLowerCase().replace(/\b(boxing|christmas|new year['’]s) day\b/g,
            value => value.replace(/[ '’]/g, '')).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
        const words = cleaned.split(' ').filter(Boolean);

        const stems = new Set();
        for (let w of words) {
            if (/^\d+$/.test(w)) continue;
            if (FILLER_WORDS.has(w)) continue;

            const stem = porterStemmer(w);
            if (stem.length < 2) continue;
            stems.add(stem);
        }
        return stems;
    }

    const fields = ['Title', 'Description', 'URL'];
    const defaults = {
        blocklist: [], whitelist: [], regexRules: [],
        exemptFeeds: ['MMA News', 'MMAjunkie.com'], sensitivity: 'Medium'
    };
    const keys = Object.keys(defaults);
    const original = {};
    const damaged = [];
    const settings = {};
    const notices = new Set();
    const paused = new Set();
    const samples = new Map();
    const results = [];
    const menus = [];
    let dialog, refreshHistory, refreshStatus, blocked = 0, duplicates = 0, generation = 0;
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const lines = value => value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);

    function valid(key, data) {
        if (key === 'sensitivity') return typeof data === 'string' && Object.prototype.hasOwnProperty.call(sensitivityLevels, data);
        if (!Array.isArray(data)) return false;
        if (key !== 'regexRules') return data.every(t => typeof t === 'string');
        return data.every(r => r && typeof r.pattern === 'string' && typeof r.enabled === 'boolean' &&
            fields.indexOf(r.field) !== -1 && typeof r.name === 'string');
    }

    function readSettings() {
        keys.forEach(key => {
            settings[key] = defaults[key];
            try {
                const raw = GM_getValue(key, null);
                original[key] = raw;
                if (raw === null) return;
                const data = key === 'sensitivity' || Array.isArray(raw) ? raw : JSON.parse(raw);
                if (!valid(key, data)) throw Error(key);
                settings[key] = data;
            } catch (e) {
                damaged.push(key);
            }
        });
        if (damaged.length) warn('Could not read ' + damaged.join(', ') + '. Saving is locked to protect your settings.');
    }

    // Never migrate the lists on startup. Keep the exact original representation
    // for rollback and a one-time backup before an intentional edit.
    function commit(next) {
        if (damaged.length) throw Error('Repair unreadable settings before saving.');
        const changed = keys.filter(k => !same(settings[k], next[k]));
        if (!changed.length) return false;
        keys.forEach(k => {
            if (!valid(k, next[k])) throw Error('Invalid ' + k);
            if (!same(GM_getValue(k, null), original[k])) throw Error('Settings changed in another tab. Copy your edits and reload before saving.');
        });
        // Keep the original backup accessible across upgrades.
        const backupKey = 'inoreaderBackup211';
        const backup = JSON.stringify(Object.assign({ version: '27.1.2.1919', format: 'original storage values' }, original));
        if (GM_getValue(backupKey, null) === null) {
            GM_setValue(backupKey, backup);
            if (GM_getValue(backupKey, null) !== backup) throw Error('Backup failed. No settings changed.');
        }
        const writes = [];
        try {
            changed.forEach(k => {
                const value = k === 'sensitivity' || Array.isArray(original[k]) ? next[k] : JSON.stringify(next[k]);
                writes.push({ key: k, value: value });
                GM_setValue(k, value);
                if (!same(GM_getValue(k, null), value)) throw Error('Write failed');
            });
        } catch (e) {
            let restored = true;
            writes.reverse().forEach(w => {
                try {
                    const old = original[w.key];
                    const current = GM_getValue(w.key, null);
                    if (same(current, w.value)) {
                        if (old === null) GM_deleteValue(w.key);
                        else GM_setValue(w.key, old);
                    }
                    if (!same(GM_getValue(w.key, null), old)) restored = false;
                } catch (err) { restored = false; }
            });
            throw Error(restored ? 'Save failed. Previous settings restored. Your edits are still here.' :
                'Save incomplete. Keep this window open and check storage. Original settings are in inoreaderBackup211.');
        }
        writes.forEach(w => { original[w.key] = w.value; });
        Object.assign(settings, next);
        generation++;
        paused.clear();
        notices.clear();
        compileLists();
        updateMenus();
        return true;
    }

    function warn(message) {
        if (notices.has(message)) return;
        notices.add(message);
        console.warn('Inoreader Feed Manager', message);
        if (refreshStatus) refreshStatus();
    }

    // Literal rules keep their existing whole-word and phrase semantics.
    function escapePattern(term) {
        return term.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&');
    }

    function compile(list) {
        return list.filter(t => t.trim()).map(term => {
            const escaped = escapePattern(term);
            const source = /\s/.test(term) ? escaped : '\\b' + escaped + '\\b';
            return { term: term, lower: term.toLowerCase(), regex: new RegExp(source, 'i') };
        });
    }

    let deny, allow, protectedFeeds;
    function compileLists() {
        deny = compile(settings.blocklist);
        allow = compile(settings.whitelist);
        protectedFeeds = new Set(settings.exemptFeeds.map(t => t.trim().toLowerCase()));
    }

    // Only exempt feeds skip duplicate checks. Blank fields skip literal and regex matches.
    function eligible(card, whitelist, feeds) {
        if (feeds.has(card.feed.toLowerCase())) return null;
        const values = fields.map(field => card[field]);
        if (values.some(value => value && whitelist.some(rule => rule.regex.test(value)))) {
            values.fill('');
        }
        return values;
    }

    // This function is serialized into a dedicated worker. No user pattern
    // is compiled, tested or used for highlighting on the page thread.
    function patternWorker() {
        self.onmessage = function (event) {
            const data = event.data;
            try {
                const regex = new RegExp(data.pattern, 'i');
                if (regex.test('')) throw Error('The pattern matches empty text.');
                const hits = [];
                data.values.forEach((value, index) => {
                    if (!value) return;
                    const match = regex.exec(value);
                    if (match && !match[0]) throw Error('Include the word to match, not just a position.');
                    if (match) hits.push([index, match[0].slice(0, 150), match.index, match[0].length]);
                });
                self.postMessage({ hits: hits });
            } catch (e) { self.postMessage({ error: e.message }); }
        };
    }

    function tryPattern(rule, values) {
        return new Promise(resolve => {
            const pattern = rule.pattern;
            if (!pattern.trim() || pattern.length > 1000) {
                resolve({ error: 'Enter a pattern of 1 to 1,000 characters.' });
                return;
            }
            let url, worker, timer;
            function finish(result) {
                clearTimeout(timer);
                if (worker) worker.terminate();
                if (url) URL.revokeObjectURL(url);
                resolve(result);
            }
            try {
                url = URL.createObjectURL(new Blob(['(' + patternWorker.toString() + ')();'], { type: 'text/javascript' }));
                worker = new Worker(url);
                worker.onmessage = event => finish(event.data);
                worker.onerror = () => finish({ error: 'The browser blocked the regex worker.' });
                timer = setTimeout(() => finish({ error: 'Pattern timed out. Try a simpler expression.' }), 750);
                worker.postMessage({ pattern: pattern, values: values });
            } catch (e) { finish({ error: 'Regex worker unavailable. Literal filtering still works.' }); }
        });
    }

    // Never blindly insert a space in mixed-case brands. Recover known
    // publishers first, including joins such as "AP NewsNFL" and "TimesNASA".
    const publishers = new Set(['The New York Times', 'Raw Story', 'AP News', 'BBC News',
        'ABC News', 'NBC News', 'CBS News', 'Al Jazeera', 'The Guardian', 'The Times of Israel',
        'NewsNation', 'Bloomberg.com', 'Yahoo! News', 'Reuters', 'BBC', 'CNN', 'NPR', 'PBS', 'WSJ']);
    function googleNewsSearchText(text, title, url) {
        if (!/^https?:\/\/news\.google\.com\//i.test(url)) return text;
        const pos = title.lastIndexOf(' - ');
        if (pos < 0) return text;
        const source = title.slice(pos + 3).trim();
        const parts = text.split('\u00a0\u00a0');
        if (!source || !parts[1] || !parts[1].startsWith(source)) return text;
        const headlines = [text];
        parts.slice(1).forEach((part, i) => {
            let prefix = '';
            if (!i) prefix = source;
            else {
                publishers.forEach(p => {
                    if (p.length > prefix.length && part.startsWith(p)) prefix = p;
                });
                if (!prefix && part.startsWith(source)) prefix = source;
                if (!prefix) {
                    // Require following text for uncertain secondary names.
                    const guess = part.match(/^(?:(?:[A-Z][a-z]+|[A-Z]{2,6}|of|di) ){0,5}(?:[A-Z][A-Za-z0-9.]*[a-z0-9]|[A-Z]{2,6})(?=[A-Z][a-z]+\b\s+\S)/);
                    if (guess) prefix = guess[0];
                }
            }
            const rest = part.slice(prefix.length);
            if (prefix && /^[A-Z0-9]/.test(rest)) headlines.push(rest);
        });
        return headlines.join('\n');
    }

    // Only persist comparable articles with stable IDs. Old Set values were
    // stored as {}, so ignore those records rather than trusting empty keys.
    const seen = new Map();
    let historyChanged = false;
    function loadSeen() {
        try {
            const data = JSON.parse(GM_getValue('seenArticles', '[]'));
            data.slice(-1000).forEach(item => {
                if (!item || typeof item.id !== 'string' || !item.id ||
                    typeof item.title !== 'string' || !Array.isArray(item.keywords) ||
                    !item.keywords.every(t => typeof t === 'string')) return;
                seen.set(item.id, { title: item.title, keywords: new Set(item.keywords) });
            });
        } catch (e) { warn('Duplicate history could not be read. Using this session only.'); }
    }

    function saveSeen() {
        if (!historyChanged) return;
        historyChanged = false;
        const rows = [];
        seen.forEach((entry, id) => {
            if (typeof id === 'string') rows.push({ id: id, title: entry.title, keywords: Array.from(entry.keywords) });
        });
        try { GM_setValue('seenArticles', JSON.stringify(rows)); }
        catch (e) { warn('Could not save duplicate history. Filtering continues.'); }
    }

    function remember(card) {
        const tokens = extractKeyPhrasesForDuplicates(card.Title);
        const level = sensitivityLevels[settings.sensitivity];
        const prior = seen.get(card.id);
        if (prior && prior.title === card.Title) return '';
        if (seen.delete(card.id)) historyChanged = true;
        if (tokens.size < 2) return '';
        for (const entry of seen.values()) {
            const size = Math.min(tokens.size, entry.keywords.size);
            if (size < level.minOverlapCount) continue;
            let shared = 0;
            tokens.forEach(t => { if (entry.keywords.has(t)) shared++; });
            const larger = Math.max(tokens.size, entry.keywords.size);
            if (shared >= level.minOverlapCount && shared / size >= level.overlapThreshold &&
                shared / larger >= level.overlapThreshold * 0.75) return entry.title;
        }
        seen.set(card.id, { title: card.Title, keywords: tokens });
        if (seen.size > 1000) seen.delete(seen.keys().next().value);
        historyChanged = true;
        return '';
    }

    const titleSelector = 'a.article_title_link, a.article_magazine_title_link, a.article_title, h2.article_title a, h3.article_title a';
    function snapshot(node) {
        const link = node.querySelector(titleSelector);
        const heading = link || node.querySelector('h2.article_title, h3.article_title, [class*="article_title"]');
        const title = heading && heading.textContent.trim();
        if (!title) return null;
        const url = link && link.href || '';
        const desc = node.querySelector('.article_magazine_content, .article_tile_content, .article_content, .snippet') ||
            node.querySelector('[class*="content"]:not([class*="wrap"])');
        const feed = node.querySelector('a[title="Go to feed"], .article_feed_title, .article_feed_name, .article_subtitle a[href*="/feed/"]');
        const card = {
            Title: title, URL: url, Description: googleNewsSearchText(desc ? desc.textContent.trim() : '', title, url),
            feed: feed ? feed.textContent.trim() : '',
            aid: node.dataset.aid, id: node.dataset.aid || url || node
        };
        card.signature = JSON.stringify([node.dataset.aid, title, url, card.Description, card.feed]);
        return card;
    }

    const pending = new Set();
    const checked = new WeakMap();
    let running = false;
    let menuDirty = false;
    function enqueue(node) {
        pending.add(node);
        if (!running) {
            running = true;
            setTimeout(processBatch, 0);
        }
    }

    function prepare(node) {
        if (node.isConnected === false) return null;
        const card = snapshot(node);
        const prior = checked.get(node);
        if (!card) {
            delete node.dataset.ifmHidden;
            if (prior) prior.signature = null;
            return null;
        }
        if (prior && prior.signature === card.signature) return null;
        delete node.dataset.ifmHidden;
        const values = eligible(card, allow, protectedFeeds);
        const reasons = [];
        if (values) values.forEach((value, i) => {
            if (!value) return;
            const lower = value.toLowerCase();
            const terms = [], ranges = [];
            deny.forEach(rule => {
                if (lower.indexOf(rule.lower) === -1) return;
                const match = rule.regex.exec(value);
                if (!match) return;
                terms.push(rule.term);
                if (i === 0) ranges.push([match.index, match.index + match[0].length]);
            });
            if (terms.length) reasons.push({ field: fields[i], terms: terms, ranges: ranges });
        });
        return { node: node, card: card, values: values, reasons: reasons };
    }

    function finishCard(job, version) {
        const node = job.node, card = job.card, reasons = job.reasons;
        if (node.isConnected === false) return;
        if (version !== generation || pending.has(node)) {
            enqueue(node);
            return;
        }
        const id = card.id;
        const prior = checked.get(node);
        if (prior && (prior.id === id || (!prior.aid && (!prior.url || prior.url === card.URL || prior.title === card.Title)))) {
            if (prior.id !== id) {
                if (seen.delete(prior.id)) historyChanged = true;
                samples.delete(prior.id);
            }
            const stale = results.indexOf(prior.result);
            if (stale !== -1) {
                results.splice(stale, 1);
                if (prior.result.earlier) duplicates--;
                else blocked--;
                menuDirty = true;
            }
        }
        const state = { id: id, aid: card.aid, url: card.URL, title: card.Title, signature: card.signature };
        checked.set(node, state);
        samples.delete(id);
        samples.set(id, card);
        if (samples.size > 1000) samples.delete(samples.keys().next().value);
        if (!job.values) {
            if (seen.delete(id)) historyChanged = true;
            return;
        }
        const earlier = reasons.length ? '' : remember(card);
        if (!earlier && !reasons.length) return;
        if (earlier) duplicates++;
        else {
            blocked++;
            if (seen.delete(id)) historyChanged = true;
        }
        state.result = { title: card.Title, url: card.URL, reasons: reasons, earlier: earlier };
        results.unshift(state.result);
        if (results.length > 500) results.pop();
        menuDirty = true;
        // Keep the element observable so late feed exemptions and reused cards
        // can reverse the decision without touching Inoreader's own visibility.
        node.dataset.ifmHidden = '1';
    }

    function applyPatterns(batch, version) {
        let chain = Promise.resolve();
        settings.regexRules.forEach((rule, i) => {
            if (!rule.enabled) return;
            chain = chain.then(() => {
                if (version !== generation || paused.has(i)) return;
                const index = fields.indexOf(rule.field);
                const values = batch.map(job => job.values ? job.values[index] : '');
                if (!values.some(Boolean)) return;
                return tryPattern(rule, values).then(result => {
                    if (version !== generation) return;
                    if (result.error) {
                        paused.add(i);
                        warn('Paused ' + (rule.name || 'rule ' + (i + 1)) + '. ' + result.error);
                        menuDirty = true;
                    } else {
                        result.hits.forEach(hit => batch[hit[0]].reasons.push({
                            field: rule.field, terms: [hit[1]], rule: rule.name || rule.pattern,
                            ranges: [[hit[2], hit[2] + hit[3]]]
                        }));
                    }
                });
            });
        });
        return chain;
    }

    // Work in small slices. Slow or unavailable regex workers never hide a
    // pending card. An updated node is re-read before a decision takes effect.
    function processBatch() {
        const version = generation;
        const batch = [];
        const start = Date.now();
        for (const node of pending) {
            pending.delete(node);
            try {
                const job = prepare(node);
                if (job) batch.push(job);
            } catch (e) { warn('Could not read an article. It was left visible.'); }
            if (batch.length >= 64 || Date.now() - start >= 12) break;
        }
        function complete() {
            batch.forEach(job => {
                try { finishCard(job, version); }
                catch (e) { warn('Could not filter an article. It was left visible.'); }
            });
            if (pending.size) setTimeout(processBatch, 0);
            else {
                running = false;
                saveSeen();
                if (menuDirty) {
                    menuDirty = false;
                    updateMenus();
                    if (refreshHistory) refreshHistory();
                }
            }
        }
        if (batch.length && settings.regexRules.some(r => r.enabled)) {
            applyPatterns(batch, version).then(complete, () => {
                warn('Regex filtering failed. Literal filtering continues.');
                complete();
            });
        } else complete();
    }

    function observe() {
        const observer = new MutationObserver(changes => {
            changes.forEach(change => {
                const el = change.target.nodeType === 1 ? change.target : change.target.parentElement;
                const owner = el && el.closest('div.ar');
                if (owner) enqueue(owner);
                if (change.addedNodes) Array.prototype.forEach.call(change.addedNodes, node => {
                    if (node.nodeType !== 1 || node === dialog) return;
                    if (node.classList.contains('ar')) enqueue(node);
                    else node.querySelectorAll('div.ar').forEach(enqueue);
                });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true,
            attributes: true, attributeFilter: ['href', 'data-aid'] });
        if (typeof window !== 'undefined') window.addEventListener('pagehide', saveSeen);
        document.querySelectorAll('div.ar').forEach(enqueue);
    }

    function el(parent, tag, text, className) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        parent.appendChild(node);
        return node;
    }

    function button(parent, label, action, cls) {
        const b = el(parent, 'button', label, cls);
        b.type = 'button';
        b.onclick = action;
        return b;
    }

    function choose(parent, name, options, selected) {
        const select = el(parent, 'select');
        select.setAttribute('aria-label', name);
        options.forEach(option => { el(select, 'option', option).value = option; });
        select.value = selected;
        return select;
    }

    function linkTitle(parent, item) {
        const link = el(parent, /^https?:\/\//i.test(item.url) ? 'a' : 'strong');
        if (link.tagName === 'A') {
            link.href = item.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        }
        const ranges = [];
        item.reasons.forEach(reason => {
            if (reason.field !== 'Title') return;
            reason.ranges.forEach(range => ranges.push(range));
        });
        let pos = 0;
        ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]).forEach(range => {
            const start = Math.max(pos, range[0]);
            if (range[1] <= start) return;
            link.appendChild(document.createTextNode(item.title.slice(pos, start)));
            el(link, 'mark', item.title.slice(start, range[1]));
            pos = range[1];
        });
        link.appendChild(document.createTextNode(item.title.slice(pos)));
    }

    const examples = {
        'Soccer headlines': { field: 'Title', pattern: "^(?=.*\\b(?:Arsenal|Chelsea|Liverpool|Everton|Spurs|Fulham|Aston Villa)\\b)(?=.*\\b(?:draw|goals?|beats?|victory|defeat|hat[- ]trick|touchline|scoring streak|win (?:at|over|against))\\b).+" },
        'League variants': { field: 'Title', pattern: '\\b(?:premier|champions|europa|super)[\\s-]+league\\b' },
        'Guardian politics': { field: 'URL', pattern: '^https?://(?:www\\.)?theguardian\\.com/politics/' }
    };

    function openSettings(initial) {
        if (dialog) { dialog.focus(); return; }
        const opener = document.activeElement;
        const box = dialog = el(document.body, 'dialog');
        box.id = 'ifm';
        box.setAttribute('aria-labelledby', 'ifm-title');
        const head = el(box, 'div', '', 'ifm-head');
        el(head, 'h2', 'Inoreader Feed Manager').id = 'ifm-title';
        const nav = el(box, 'div', '', 'ifm-tabs');
        nav.setAttribute('role', 'tablist');
        nav.setAttribute('aria-label', 'Filter settings');
        const body = el(box, 'div', '', 'ifm-body');
        const status = el(box, 'div', '', 'ifm-status');
        status.setAttribute('role', 'status');
        const footer = el(box, 'div', '', 'ifm-actions');
        const tabs = [], panels = [], inputs = {}, ruleRows = [];
        let busy = false, saved = false, revision = 0;
        const names = ['Blocklist', 'Whitelist', 'Regex', 'History'];

        function select(index, focus) {
            tabs.forEach((tab, i) => {
                tab.setAttribute('aria-selected', String(i === index));
                tab.tabIndex = i === index ? 0 : -1;
                panels[i].hidden = i !== index;
            });
            body.scrollTop = 0;
            if (focus) tabs[index].focus();
        }
        names.forEach((name, i) => {
            const tab = button(nav, name, () => select(i, true));
            const panel = el(body, 'div');
            tab.id = 'ifm-tab-' + i;
            panel.id = 'ifm-panel-' + i;
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', panel.id);
            panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-labelledby', tab.id);
            tab.onkeydown = e => {
                const target = { ArrowLeft: (i + 3) % 4, ArrowRight: (i + 1) % 4, Home: 0, End: 3 }[e.key];
                if (typeof target === 'number') { e.preventDefault(); select(target, true); }
            };
            tabs.push(tab);
            panels.push(panel);
        });

        function list(panel, key, label, hint, short) {
            const title = el(panel, 'label');
            const help = el(panel, 'p', hint, 'ifm-help');
            const input = inputs[key] = el(panel, 'textarea', '', short ? 'ifm-short' : '');
            title.htmlFor = input.id = 'ifm-' + key;
            help.id = input.id + '-help';
            input.setAttribute('aria-describedby', help.id);
            input.spellcheck = false;
            input.value = settings[key].join('\n');
            input.readOnly = damaged.length > 0;
            input.oninput = () => { title.textContent = label + ' (' + lines(input.value).length + ')'; };
            input.oninput();
        }
        list(panels[0], 'blocklist', 'Blocked words and phrases',
            'One entry per line. Single words match whole words. Phrases match exact text in titles, descriptions and URLs. Capitalization does not matter.');
        const backup = el(panels[0], 'details');
        el(backup, 'summary', 'Original lists');
        backup.ontoggle = () => {
            if (!backup.open || backup.children.length > 1) return;
            try {
                const snapshot = GM_getValue('inoreaderBackup211', null);
                const data = snapshot === null ? original : JSON.parse(snapshot);
                el(backup, 'p', 'Read-only copy from before the first settings change. Copy any entries you want to restore.', 'ifm-help');
                ['blocklist', 'whitelist'].forEach(key => {
                    const raw = data[key];
                    let value = raw;
                    if (typeof raw === 'string') {
                        try { value = JSON.parse(raw); } catch (e) { value = raw; }
                    }
                    const field = el(el(backup, 'label', 'Original ' + key), 'textarea', '', 'ifm-short');
                    field.readOnly = true;
                    field.value = Array.isArray(value) ? value.join('\n') : String(raw == null ? '' : raw);
                });
            } catch (e) { el(backup, 'p', 'Could not read the backup. No changes were made.'); }
        };
        list(panels[1], 'whitelist', 'Allowed words and phrases',
            'A match in the title, description, or URL protects the whole article from blocklist and regex rules. Duplicate filtering still applies.');
        list(panels[1], 'exemptFeeds', 'Exempt feeds',
            'One exact feed name per line. These feeds bypass keyword, regex and duplicate filters. Remove a name to resume filtering.', true);

        const regexPanel = panels[2];
        el(regexPanel, 'p', 'Enter a pattern without enclosing slashes. Matching ignores case. Preview checks up to 1,000 recent articles, including hidden ones. New rules are off until you enable them.', 'ifm-help');
        const tools = el(regexPanel, 'div', '', 'ifm-row');
        const preset = choose(tools, 'Example pattern', ['Blank rule'].concat(Object.keys(examples)), 'Blank rule');
        button(tools, 'Add rule', () => {
            const name = preset.value;
            const example = examples[name];
            addRule({ name: example ? name : '', field: example ? example.field : 'Title',
                enabled: false, pattern: example ? example.pattern : '' }, true);
            changed();
        });
        const builder = el(regexPanel, 'details');
        el(builder, 'summary', 'Build a rule from two word groups');
        el(builder, 'p', 'Require one word or phrase from each group, in either order. Separate entries with commas.', 'ifm-help');
        const groups = ['Arsenal, Chelsea, Liverpool', 'hat trick, victory, touchline'].map((hint, i) => {
            const input = el(el(builder, 'label', 'Group ' + (i + 1)), 'input');
            input.type = 'text';
            input.placeholder = hint;
            return input;
        });
        button(builder, 'Create title rule', () => {
            const lists = groups.map(input => input.value.split(',').map(t => t.trim()).filter(Boolean));
            if (lists.some(list => !list.length)) {
                status.textContent = 'Enter at least one term in each group.';
                return;
            }
            const pattern = '^' + lists.map(list => '(?=.*\\b(?:' +
                list.map(term => escapePattern(term).replace(/\s+/g, '[\\s-]+')).join('|') +
                ')\\b)').join('') + '.+';
            if (pattern.length > 1000) { status.textContent = 'Use fewer terms in each group.'; return; }
            addRule({ name: lists[0][0] + ' + ' + lists[1][0], enabled: false, field: 'Title', pattern: pattern }, true);
            groups.forEach(input => { input.value = ''; });
            builder.open = false;
            changed();
        });
        const ruleList = el(regexPanel, 'div');
        const empty = el(regexPanel, 'p', 'No regex rules yet. Your regular blocklist still applies.');
        function ruleValues(rule, draft) {
            const whitelist = compile(draft.whitelist);
            const feeds = new Set(draft.exemptFeeds.map(t => t.toLowerCase()));
            const index = fields.indexOf(rule.field);
            const rows = Array.from(samples.values());
            const values = rows.map(card => {
                const parts = eligible(card, whitelist, feeds);
                return parts ? parts[index] : '';
            });
            return { rows: rows, values: values };
        }
        function addRule(rule, focus) {
            empty.hidden = true;
            const row = el(ruleList, 'div', '', 'ifm-rule');
            const toolbar = el(row, 'div', '', 'ifm-row');
            const toggle = el(toolbar, 'label');
            const enabled = el(toggle, 'input');
            enabled.type = 'checkbox';
            enabled.checked = rule.enabled;
            toggle.appendChild(document.createTextNode('Enabled'));
            const field = choose(toolbar, 'Match field', fields, rule.field);
            const nameLabel = el(row, 'label', 'Rule name');
            const name = el(nameLabel, 'input');
            name.type = 'text';
            name.value = rule.name;
            name.placeholder = 'Optional name';
            const patternLabel = el(row, 'label', 'Pattern');
            const pattern = el(patternLabel, 'textarea', '', 'ifm-short');
            pattern.spellcheck = false;
            pattern.value = rule.pattern;
            const entry = { read: () => ({ name: name.value.trim(), field: field.value, pattern: pattern.value, enabled: enabled.checked }) };
            ruleRows.push(entry);
            button(toolbar, 'Remove', () => {
                ruleRows.splice(ruleRows.indexOf(entry), 1);
                row.remove();
                empty.hidden = ruleRows.length > 0;
                changed();
                preset.focus();
            }, 'ifm-space');
            const preview = button(row, 'Preview matches', () => {
                const stamp = revision;
                const current = entry.read();
                const data = ruleValues(current, draftSettings());
                output.textContent = 'Checking…';
                preview.disabled = true;
                tryPattern(current, data.values).then(result => {
                    preview.disabled = false;
                    if (revision !== stamp || !row.isConnected) return;
                    output.textContent = '';
                    if (result.error) { output.textContent = result.error; return; }
                    el(output, 'strong', result.hits.length + (result.hits.length === 1 ? ' match' : ' matches') +
                        ' across ' + data.rows.length + (data.rows.length === 1 ? ' recent article' : ' recent articles'));
                    const list = el(output, 'ul');
                    result.hits.forEach(hit => {
                        const article = data.rows[hit[0]];
                        const detail = current.field === 'Title' && article.Title === hit[1] ? '' :
                            ' — ' + current.field + ' matched “' + hit[1] + '”';
                        el(list, 'li', article.Title + detail);
                    });
                });
            });
            const output = el(row, 'div', '', 'ifm-preview');
            output.setAttribute('aria-live', 'polite');
            if (focus) { pattern.focus(); row.scrollIntoView({ block: 'nearest' }); }
        }
        settings.regexRules.forEach(rule => addRule(rule, false));

        const history = panels[3];
        const controls = el(history, 'div', '', 'ifm-row');
        el(controls, 'label', 'Duplicate sensitivity').htmlFor = 'ifm-sensitivity';
        const level = choose(controls, 'Duplicate sensitivity', ['Low', 'Medium', 'High'], settings.sensitivity);
        level.id = 'ifm-sensitivity';
        button(controls, 'Clear history', () => {
            if (!window.confirm('Clear this session’s results, preview samples and saved duplicate history? Your lists will stay unchanged.')) return;
            try {
                GM_setValue('seenArticles', '[]');
                GM_setValue('blockedArticles', '[]');
            } catch (e) { status.textContent = 'History could not be fully cleared.'; return; }
            seen.clear();
            samples.clear();
            results.length = blocked = duplicates = 0;
            changed();
            updateMenus();
            refreshHistory();
        }, 'ifm-space');
        const summary = el(history, 'p', '', 'ifm-help');
        el(history, 'p', 'The latest 500 removals stay here until you reload. Duplicate checks remember up to 1,000 articles across reloads. Clear history also removes older versions’ blocked records.', 'ifm-help');
        const log = el(history, 'div');
        let shown = 30;
        refreshHistory = () => {
            summary.textContent = blocked + ' blocked and ' + duplicates + ' duplicates this session';
            log.textContent = '';
            if (!results.length) el(log, 'p', 'No articles removed this session.');
            results.slice(0, shown).forEach(item => {
                const row = el(log, 'div', '', 'ifm-result');
                linkTitle(row, item);
                if (item.earlier) el(row, 'p', 'Similar to “' + item.earlier + '”');
                item.reasons.forEach(reason => el(row, 'p',
                    (reason.rule ? 'Regex “' + reason.rule + '” · ' : '') + reason.field + ' matched ' + reason.terms.join(', ')));
            });
            if (shown < results.length) button(log, 'Show more', () => { shown += 30; refreshHistory(); });
        };
        refreshHistory();

        function draftSettings() {
            const next = { regexRules: ruleRows.map(row => row.read()), sensitivity: level.value };
            Object.keys(inputs).forEach(key => {
                const text = inputs[key].value;
                next[key] = text === settings[key].join('\n') ? settings[key] : lines(text);
            });
            return next;
        }
        function changed() {
            revision++;
            ruleList.querySelectorAll('.ifm-preview').forEach(output => { output.textContent = ''; });
            refreshStatus();
        }
        function dismiss() {
            if (busy) return;
            if (!saved && (!sameDraft() || groups.some(input => input.value.trim())) &&
                !window.confirm('Discard your unsaved changes?')) return;
            box.close();
            box.remove();
            dialog = refreshHistory = refreshStatus = null;
            if (opener && opener.isConnected) opener.focus();
        }
        function sameDraft() {
            const next = draftSettings();
            return keys.every(k => same(settings[k], next[k]));
        }
        function save() {
            if (busy || damaged.length) return;
            if (groups.some(input => input.value.trim())) {
                select(2, true);
                builder.open = true;
                status.textContent = 'Choose Create title rule or clear both groups before saving.';
                return;
            }
            if (sameDraft()) { dismiss(); return; }
            const next = draftSettings();
            const cleared = ['blocklist', 'whitelist'].filter(k => settings[k].length && !next[k].length);
            if (cleared.length && !window.confirm('Clear the entire ' + cleared.join(' and ') + '?')) return;
            busy = true;
            body.inert = true;
            saveButton.disabled = cancel.disabled = true;
            status.textContent = 'Checking settings…';
            let check = Promise.resolve();
            next.regexRules.forEach((rule, i) => {
                if (!rule.enabled) return;
                check = check.then(() => tryPattern(rule, ruleValues(rule, next).values)).then(result => {
                    if (result.error) {
                        select(2, true);
                        throw Error('Rule ' + (i + 1) + ' · ' + result.error);
                    }
                });
            });
            check.then(() => {
                commit(next);
                saved = true;
                busy = false;
                body.inert = false;
                nav.hidden = true;
                body.textContent = '';
                el(body, 'p', 'Settings saved. New articles use these settings. Reload to recheck the current feed.');
                status.textContent = '';
                footer.textContent = '';
                button(footer, 'Later', dismiss).focus();
                button(footer, 'Reload now', () => window.location.reload(), 'ifm-main');
            }).catch(e => {
                busy = false;
                body.inert = false;
                saveButton.disabled = cancel.disabled = false;
                status.textContent = e.message || 'Save failed. Your drafts are still available.';
            });
        }
        refreshStatus = () => { if (!busy && !saved) status.textContent = Array.from(notices).join(' '); };
        const cancel = button(footer, 'Cancel', dismiss);
        const saveButton = button(footer, 'Save', save, 'ifm-main');
        saveButton.disabled = damaged.length > 0;
        body.addEventListener('input', changed);
        box.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
        box.addEventListener('click', e => {
            if (e.target !== box) return;
            const bounds = box.getBoundingClientRect();
            if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) dismiss();
        });
        box.addEventListener('keydown', e => {
            e.stopPropagation();
            if (e.key !== 'Tab') return;
            const focusable = Array.from(box.querySelectorAll('button, input, textarea, select, summary, a[href]'))
                .filter(n => !n.disabled && n.tabIndex >= 0 && n.getClientRects().length);
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
        refreshStatus();
        select(initial, false);
        box.showModal();
        tabs[initial].focus();
    }

    function updateMenus() {
        menus.splice(0).forEach(id => {
            try { GM_unregisterMenuCommand(id); }
            catch (e) { warn('A menu label could not be refreshed.'); }
        });
        function menu(label, tab) {
            try { menus.push(GM_registerMenuCommand(label, () => openSettings(tab))); }
            catch (e) { warn('The userscript manager could not register a settings command.'); }
        }
        menu('Blocklist · ' + blocked + ' blocked' + (notices.size ? ' · Check settings' : ''), 0);
        menu('Whitelist', 1);
        menu('Regex' + (paused.size ? ' · ' + paused.size + ' paused' : ''), 2);
        menu('History · ' + duplicates + ' duplicates · ' + settings.sensitivity, 3);
    }

    function init() {
        readSettings();
        compileLists();
        loadSeen();
        updateMenus();
        observe();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
