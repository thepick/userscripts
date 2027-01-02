const BACKUP_FILE_BYTES = 10 * 1024 * 1024, FILTER_TEXT_BYTES = 8 * 1024 * 1024;
function normalizeFilterList(values, label) {
    if (!Array.isArray(values)) throw new Error(label + ' must be a list of text entries.');
    const result = [], seen = new Set();
    for (const value of values) {
        if (typeof value !== 'string') throw new Error(label + ' contains a non-text entry.');
        const term = value.trim().toLowerCase();
        if (/[\r\n]/.test(term)) throw new Error(label + ' entries must each fit on one line. Split multiline entries before importing.');
        if (term.length > 10000) throw new Error(label + ' entries must be at most 10,000 characters (UTF-16 units).');
        if (term && !seen.has(term)) {
            seen.add(term); result.push(term);
            if (result.length > 100000) throw new Error(label + ' must contain at most 100,000 unique entries.');
        }
    }
    return result;
}
function validateSharedFilters(blocklist, allowlist) {
    const shared = { blocklist: normalizeFilterList(blocklist, 'Blocklist'), allowlist: normalizeFilterList(allowlist, 'Allowlist') };
    const bytes = new TextEncoder().encode(shared.blocklist.join('\n')).length + new TextEncoder().encode(shared.allowlist.join('\n')).length;
    if (bytes > FILTER_TEXT_BYTES) throw new Error('Combined normalized filter text must be at most 8 MiB of UTF-8 text.');
    return shared;
}
function backupObject(value, label) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(label + ' must be an object.');
}
function backupFields(value, names, label) {
    backupObject(value, label);
    for (const key of Object.keys(value)) {
        if (names.indexOf(key) === -1) throw new Error(label + ' contains an unsupported field: ' + key + '. Remove unknown fields and credentials before importing.');
    }
}
const redditFilterKeys = ['subreddits', 'users', 'allowSubreddits', 'allowUsers', 'legacySubreddits'];
const extraLists = ['exceptions', 'fields'];

export { BACKUP_FILE_BYTES, FILTER_TEXT_BYTES, backupFields, backupObject, extraLists, normalizeFilterList, redditFilterKeys, validateSharedFilters };
