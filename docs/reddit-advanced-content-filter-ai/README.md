# Reddit Content Manager

Hide Reddit posts by keyword, phrase, author or subreddit on both www.reddit.com and old.reddit.com. Reddit Content Manager checks posts locally in your browser.

## New in 6.2

- Add regular expressions under **Filters > Regex**. Choose **Block** or **Allow**, target **Any field**, **Title**, **Body**, **Link**, **Image description**, **Subreddit** or **Author**, and enable each pattern separately. New patterns start disabled.
- Regex rules run in an isolated worker. **Test a rule** checks your draft patterns against sample text. Invalid patterns are rejected when you save; timed-out rules leave posts visible and show a notice.
- Allow regex rules take priority over Block regex rules. Existing literal allowlists and blocks still run first.
- Regex rules are included in unified backups and restored with their action, field, pattern and enabled state. Omitted regex, exception and field lists stay unchanged. An explicit empty list clears that category.

## New in 6.1

- Find **Filters**, **History** and **Backups & reset** in the sidebar. In narrow windows, the same controls move to the top.
- Switch between light and dark mode without reopening settings. The post menu and Undo message follow the theme too.
- Type in **Test a rule** to see the result above the Save button. An amber dot marks unsaved changes, including imported lists.

Your saved filters carry over automatically. This update adds no permissions.

![Reddit Content Manager settings with example keywords and a rule preview](https://raw.githubusercontent.com/thepick/userscripts/main/docs/reddit-advanced-content-filter-ai/reddit-filter-ai-settings-preview.png)

## Try a rule

1. Open **Configure Reddit Filter** from your userscript manager while you’re on Reddit.
2. Under **Filters**, choose **Keywords**. Enter one word or phrase per line. For example, `red car` matches the whole phrase and leaves `red carpet` visible.
3. For patterns, choose **Regex**, select **Add pattern**, choose its action and field, enter the expression without slashes, then enable it. Try it with **Test a rule** before saving.
4. Use **Test a rule** to try sample text against your draft. Choose **Save changes** to apply it to your feed.

## Fine-tune the results

- **Exceptions** let you keep a specific phrase. If you block `crane`, add `crane | paper crane` to keep that phrase. A separate mention of a crane in the same post can still match.
- **Specific fields** limits a rule to part of a post. Try `title | race results`, `body | forecast`, `url | example.com` or `alt | jasmine`.
- **Regex** rules match an expression such as `\bcit(?:y|ies)\b` in the selected field. New patterns start disabled. Saving checks every pattern, including disabled ones, for syntax and common empty matches. A pattern must consume at least one character. If a zero-length match occurs on a post, the filter reports it and skips that Block match or keeps the post visible for an Allow rule. Other posts still get checked.
- **Subreddits** and **Users** match names. A mention in the body of another post won’t trigger a name rule.
- **Allowlist** takes priority over blocks. Use it for words, phrases, `r/community` or `u/username`.

## Review or move your filters

Use **History** to see which rule matched. Remembered regex decisions store a rule ID, field and offsets alongside the post ID, timestamps and fingerprints. The matched text is reconstructed from the post. You can also right-click a post to block its author or subreddit, or select text to block a phrase. Use **Undo** if you change your mind.

Under **Backups & reset**, export your draft before replacing it. Importing a file lets you review the lists before saving. Both updated scripts preserve regex rules, exceptions and specific-field lists for both platforms. Keep the original export when using an older version.
