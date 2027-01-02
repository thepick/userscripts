# Reddit Content Manager

Edit the modules in this directory. Users install only `reddit-advanced-content-filter.user.js` from the repository root. The generated file runs locally, with no module downloads or build tools in the browser.

Version 6.2 keeps the script identity, storage format and permissions from 6.1. See the [user guide and release notes](../../docs/reddit-advanced-content-filter-ai/README.md) for the changes users see.

## Where to make changes

Both scripts use `../content-manager-shared/` for the builder, list validation, matcher, rule precedence, regex worker, preview and backup rule handling. Rebuild and test both scripts after changing shared code.

| Area | Files | Responsibility |
| --- | --- | --- |
| Startup | `entry.mjs`, `startup.mjs` | Connect callbacks, initialize rules and storage, attach listeners and start filtering. |
| Shared utilities | `runtime.mjs`, `status.mjs` | Run asynchronous workflows, compute fingerprints, track recoverable errors. |
| Matching | `matcher.mjs`, `rules.mjs`, `patterns.mjs`, `decisions.mjs` | Compile keywords, handle exceptions, field rules and isolated regular expressions, apply allowlists, return the matching span. The optional embedded WebAssembly accelerator has a JavaScript fallback. |
| Data formats | `lists.mjs`, `backups.mjs` | Normalize entries, enforce limits, read older lists, round-trip regex rules outside older readers’ local-rule objects, retain other platforms’ settings on export. |
| Saved settings | `storage.mjs`, `configuration.mjs` | Verify writes, replay concurrent edits, apply conditional Undo and refresh active rules. Preserve historical key names for upgrades. |
| Remembered decisions | `cache.mjs` | Check fingerprints, batch writes and clear remembered blocks. Session history stays separate. |
| Reddit | `reddit.mjs`, `feed.mjs` | Read modern and Old Reddit posts, queue changed cards, reject stale decisions and record session history. |
| Navigation | `navigation.mjs`, `loader-guard.mjs` | Recheck filtering on route changes and pause repeated loading when every post is hidden. |
| Controls | `menu.mjs`, `quick-actions.mjs` | Register the manager command, report status and handle post actions. |
| Settings | `settings.mjs`, `settings-markup.mjs`, `editor.mjs` | Manage the settings draft, dialog structure, keyboard navigation and paged editing. |
| Inspection | `preview.mjs`, `history.mjs` | Try unsaved rules, search blocked posts and display highlighted evidence. |
| Presentation | `ui.mjs`, `styles.mjs` | Share dialog and theme state, DOM helpers and CSS. |

When a setting changes, storage verifies the edit before configuration reloads the rules. Startup connects those changes to the feed and the open dialog. The feed checks the rule revision and post identity before applying an asynchronous result.

## Build and test

Use Git and Node.js. Verification used Node 26.15.1 with its bundled Acorn parser. No package installation is needed. Run these commands from the repository root.

1. Run `npm run check:reddit` before editing. If the generated script has changed independently, preserve its changes and reconcile them with the source.
2. Edit modules and run `npm run build:reddit`. Review the generated diff alongside the source. Before another changed build, stage the reviewed output and corresponding sources together. The builder refuses to overwrite a file that differs from the Git index.
3. Run `npm run check:reddit`, `npm run check:syntax` and `npm test`. For browser fixtures, run `npm run test:browser`, open [the backup test](http://127.0.0.1:8765/) and [the Reddit context test](http://127.0.0.1:8765/reddit-context), and check that both finish with PASS.
4. Test the exact generated file in SourceMonkey before any release. Check existing settings, modern and Old Reddit, history, backup restore, multiple tabs and upgrades. Keep live account checks separate from offline fixtures. Building never publishes.

## Release notes

For each release, set `@version` in `header.txt` to the current Bangkok time in `YY.M.D.HHmm` format. Leave the month and day unpadded. Use four digits for the 24-hour time. Rebuild and retest. Keep the release note short and accurate. Use a plain label such as “UI update” for a redesign or “Bug fix” for a correction. Put details in the user guide. Publish the generated script and matching source in one commit to `main`, using the short note as the commit message. The Greasy Fork push webhook displays it in [version history](https://greasyfork.org/en/scripts/516666-reddit-content-manager/versions). Verify the note, version, update metadata and downloaded script after publication.

## Module conventions

`build.mjs` walks the imports from `entry.mjs` and emits each module once into a strict function under `header.txt`. Use ES2015 syntax, named imports from sibling or shared files at the top, and one named export list at the end. Avoid aliases, cycles and duplicate top-level names. The generated script shares a scope, so exercise native imports as well as the assembled file. Keep startup effects in the entry point.

## Standalone archive

From the extracted directory, run `node src/reddit-content-manager/build.mjs` to verify the supplied build, then `node --test tests/reddit-modules.test.cjs` for the focused tests. To regenerate outside a Git checkout, move the supplied userscript to a safe location first, then run `node src/reddit-content-manager/build.mjs --write`. The full repository contains the remaining tests and npm commands.
