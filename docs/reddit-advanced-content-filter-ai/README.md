# Reddit Content Manager

Hide Reddit posts by keyword, phrase, author or subreddit on both www.reddit.com and old.reddit.com. Reddit Content Manager checks posts locally in your browser.

## New in 6.1

- Find **Filters**, **History** and **Backups & reset** in the sidebar. In narrow windows, the same controls move to the top.
- Switch between light and dark mode without reopening settings. The post menu and Undo message follow the theme too.
- Type in **Test a rule** to see the result above the Save button. An amber dot marks unsaved changes, including imported lists.

Your saved filters carry over automatically. This update adds no permissions.

![Reddit Content Manager settings with example keywords and a rule preview](https://raw.githubusercontent.com/thepick/userscripts/main/docs/reddit-advanced-content-filter-ai/reddit-filter-ai-settings-preview.png)

## Try a rule

1. Open **Configure Reddit Filter** from your userscript manager while you’re on Reddit.
2. Under **Filters**, choose **Keywords**. Enter one word or phrase per line. For example, `red car` matches the whole phrase and leaves `red carpet` visible.
3. Use **Test a rule** to try sample text against your draft. Choose **Save changes** to apply it to your feed.

## Fine-tune the results

- **Exceptions** let you keep a specific phrase. If you block `crane`, add `crane | paper crane` to keep that phrase. A separate mention of a crane in the same post can still match.
- **Specific fields** limits a rule to part of a post. Try `title | race results`, `body | forecast`, `url | example.com` or `alt | jasmine`.
- **Subreddits** and **Users** match names. A mention in the body of another post won’t trigger a name rule.
- **Allowlist** takes priority over blocks. Use it for words, phrases, `r/community` or `u/username`.

## Review or move your filters

Use **History** to see which rule matched. You can also right-click a post to block its author or subreddit, or select text to block a phrase. Use **Undo** if you change your mind.

Under **Backups & reset**, export your draft before replacing it. Importing a file lets you review the lists before saving. Keep your original Reddit export to preserve exceptions and field rules when moving between browsers.
