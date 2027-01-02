const issues = new Map();
let onIssueChange = () => {};

function watchIssues(listener) {
    onIssueChange = listener;
}

function reportIssue(key, message) {
    if (issues.get(key) === message) return;
    issues.set(key, message);
    onIssueChange(true);
}

function clearIssue(key) {
    onIssueChange(issues.delete(key));
}

export { clearIssue, issues, reportIssue, watchIssues };
