# Bluesky Content Manager

Filter posts by keyword, account, image description, or regular expression. AI filtering is optional and starts off on a fresh install.

![Bluesky Content Manager regex editor](bluesky-content-manager-regex.png)

## Quick start

1. Open **Configure Filters** in your userscript manager while on Bluesky.
2. On **Filters**, enter one item per line under **Keywords**, **Accounts**, or **Allowlist**. Use `@handle` or a DID for an account exception. A plain word or phrase is a keyword exception. Prefix a literal `@` or `did:` with a backslash in the Allowlist editor.
3. Use **Test a rule** to try the draft lists, then choose **Save changes**.

Single words match whole words and common English plurals. For example, `city` matches `cities`. Add irregular forms and verb forms separately if you want them matched. Phrases match complete words. The phrase `new york` matches `new_york` and `new-york`. It skips `new_yorker`. Matching also normalizes fullwidth letters and invisible word-splitting characters.

Bluesky-specific options include hiding posts with missing image alt text and allowing posts from followed accounts. Followed-account overrides use Bluesky's public follows endpoint and the active account. Filtering pauses while the first follows list loads. Avatars, banners, small icons, and decorative images are excluded from missing-alt-text enforcement.

## Regex and field rules

In **Filters > Regex**, choose **Add pattern**, select **Block** or **Allow**, and pick a field. Enter a pattern without slashes, such as `\bepisode\s+\d+\b`. Turn on **Enabled**, then try `Episode 18` in **Test a rule**. Choose **Save changes** to apply your draft. Saving checks disabled patterns too. If a pattern is invalid, correct the highlighted field or remove the rule.

The same case-insensitive matcher runs in both scripts. **Any field** checks each value separately. Bluesky uses post text, available link preview titles, external links, image descriptions and author identifiers. Use `@handle` or `@did:…` in an anchored author pattern. Links include the host and decoded path. Query strings and fragments stay out of the Link field.

Use **Specific fields** for a literal rule such as `alt | sunset`. Use **Exceptions** to ignore a keyword inside a phrase, such as `crane | paper crane`. Other occurrences still count.

Allowlisted keywords and accounts, including followed accounts when enabled, take priority. Account blocks, missing-alt enforcement, keywords and specific-field blocks come next. A regex Allow overrides a regex Block. Only posts without a local decision can proceed to optional AI checks. A timed-out regex leaves the post visible. **Test a rule** skips AI and missing-alt enforcement.

## In-page actions

- Right-click a post body, image, or permalink for account actions. Highlight a word or phrase in the post first to include keyword actions. Use **Shift+right-click** for the browser menu, or focus a post link and press **Alt+Shift+F10** for keyboard access.
- **Block**, **Unblock**, **Allow**, and **Remove from allowlist** save immediately and offer **Undo**. Use **History > Blocked posts > Post filters** to change a rule after a post is hidden.
- Account rules match the original author's full handle or account ID. When Bluesky displays both forms, the script can match either. A handle-based rule follows the handle if it changes owners. Use a DID when a rule needs to stay with the same account across a handle change.
- Manual account, keyword, and followed-account exceptions take priority over blocking and AI. Explicit account entries in older local lists migrate to account rules. Bare terms in the keyword blocklist keep their text matching.

## Optional AI filtering

In **AI filtering**, enter one topic per line, save an OpenRouter key, choose a feed scope, and enable AI. Start with **Preview** to label matches while keeping posts visible. **Hide** removes matches. Use **Keep this post** on a preview to save an override for that post's current content and account. The default scope is the News feed by aendra.com. The wider scope covers supported home, profile, and custom feeds.

AI sends eligible public feed text, article previews, link paths, image descriptions, and your topics through OpenRouter for classification. Enable it only for feeds you are comfortable sharing. With **Scan attached pictures** enabled, eligible public Bluesky pictures and thumbnails are sent through OpenRouter to Gemini 2.5 Flash-Lite. Liquid d1-ultra Latest receives descriptions and text for the final decision. The API key goes to OpenRouter. Optional AI uses neither Bluesky login tokens nor full articles.

Visible posts take priority. Checks can include nearby loaded posts, so lookahead can use part of the daily allowance on posts you never view. Under **Advanced options**, set the daily budget and request limit, which reset at midnight UTC. Both model stages count toward the limits. For a firm spending cap, set a limit on the OpenRouter key. Uncertain results and unsuccessful scans leave posts visible.

## History and backups

- **History** separates posts blocked in the current session from AI matches. Reloading clears session history.
- **Backups & reset** lets you export settings or load a backup for review before saving. Backups from the original Bluesky Content Manager and the separate AI build use the same supported format. They exclude the OpenRouter key.
- Updating the existing Greasy Fork installation retains saved filters. To move preferences from the separate AI build, export there, import the backup here, and save. Enter the OpenRouter key in the new installation if needed.
- **Clear remembered blocks** resets the local keyword, account, and alt-text decisions. **Clear AI memory and Keep overrides** resets cached AI decisions and Keep overrides while retaining daily usage.

## Unified backups

Both filters now export the same shared-list format, retaining each platform's own settings. Legacy backups remain importable. See [Unified Filter Backup v1](../unified-filter-backup.md) for transfer steps, limits, compatibility, and the large-editor performance caveat.
