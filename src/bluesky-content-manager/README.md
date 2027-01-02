# Bluesky Content Manager

Edit these modules and `../content-manager-shared/`. The root userscript is the standalone build. No modules are fetched on the page.

- `entry.mjs` loads the site adapters in order. Legacy state and callbacks share the generated userscript scope. The builder checks named imports and rejects duplicate bindings, cycles and unsupported syntax.
- `bluesky.mjs` extracts local evidence separately from AI snapshots. `decisions.mjs` supplies platform rules to the shared engine. `feed.mjs` checks that the post and active settings still match before hiding a card or scheduling AI.
- `settings.mjs`, `settings-markup.mjs`, `styles.mjs`, `editor.mjs`, `preview.mjs` and `history.mjs` implement the dialog. AI controls live in `ai/settings.mjs`.
- `backups.mjs` and `storage.mjs` retain the other platform’s rules without activating them. See the [backup format](../../docs/unified-filter-backup.md).

Run `npm run check:bluesky` before editing. After reviewing any independent edits to the generated file, run `npm run build:bluesky`. A change in shared code also needs `npm run build:reddit`. Run both build checks, `npm run check:syntax` and `npm test`. Use a disposable profile for browser tests. To run the browser suite, generate the local fixture with `node tests/build-bluesky-browser-fixture.cjs ../bluesky-browser-fixture.html`, run `npm run test:browser`, then open `/`, `/bluesky-regressions` and `/reddit-context` on the printed origin.
