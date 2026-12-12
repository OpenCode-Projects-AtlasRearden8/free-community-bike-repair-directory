# STATUS

## What was built

A static, self-contained directory of free and low-cost community bike repair resources, plus the practical tools a rider needs before and after a visit.

- `index.html` — generated directory of **15 organizations across 6 regions** (US Northeast, US Midwest, US South, US West, Canada, UK & beyond). Each entry lists region, services, fees, volunteer requirement, what to bring, notes, and official/source links.
- `data/shops.json` — editable source of truth with a validation-friendly schema.
- `docs/how-to-use-this-directory.md` — starting point, vocabulary, fee/volunteer expectations.
- `docs/choosing-a-shop.md` — decision path by problem, budget, and rider type.
- `docs/repair-day-checklist.md` — long-form trip checklist.
- `docs/basic-maintenance.md` — beginner ABC checks, weekly/monthly/seasonal maintenance, flat-tire routine, when to stop.
- `docs/link-verification.md` — monthly and quarterly link-review routine.
- `print/repair-day-checklist.html` — print-ready single-page checklist with checkboxes and `@media print` styling.
- `tools/build.mjs` — validates data and regenerates `index.html` deterministically.
- `tools/verify-links.mjs` — offline local-link checker plus optional external URL check.
- `test/directory.test.mjs` — 12 offline automated tests.
- `LICENSE` — MIT, copyright line exactly `Copyright (c) 2026 Asdale Dynamics, LLC`.
- `README.md` — overview, Usage commands, editing workflow, credit to Asdale Dynamics, LLC.

Total guide content: **5,544 words across 5 documents**, all with working local links.

## How to run

No install is required; there are no third-party dependencies. Node 20+ is used only for the build and tests.

```bash
# Read the directory
# Open index.html in a browser (no server needed).

# Rebuild the static page from data
npm run build

# Run the offline test suite
npm test

# Check local links (offline)
npm run verify-links

# Check local links and official websites (network required)
npm run verify-links:external
```

Direct Node equivalents: `node tools/build.mjs`, `node --test`, `node tools/verify-links.mjs`.

## Verification results

- `npm run build` — success: wrote `index.html` with 15 organizations across 6 regions.
- `npm test` — **12 passed, 0 failed** (offline): data schema, unique ids, required fields, deterministic HTML, region/name coverage, 3+ docs and 3000+ words, local link resolution, print checklist, README Usage section, exact MIT copyright, no stub markers, npm scripts.
- `npm run verify-links` — success: **local links OK across 8 files**.
- `npm run verify-links:external` — success: all 20 external URLs reachable (2xx/3xx), including every official website and source page. The Asdale hub URL returned 404 during checking, so it was removed from the README rather than shipped broken.

## Known gaps

- **Small, curated scope by design:** 15 organizations, not a worldwide index. Regional gaps remain (e.g., no Southeast entry, limited rural coverage). Use the [Bike Collective Network](https://bikecollectives.org/wiki/Community_Bicycle_Organizations) for wider coverage.
- **Fees and hours change:** entries describe the model at review time and repeatedly tell readers to confirm. `meta.updated` is December 2026.
- **No live server or deployment:** the site is opened as a local file. Markdown docs are linked directly and may download rather than render in some browsers.
- **No safety certification:** the project is informational only and says so throughout. It does not guarantee repairs, parts, or rider safety.
- **External checks are smoke tests:** a 403/404 or a slow site needs human review; it does not automatically mean an organization is gone.
- **Print checklist is one page by design:** very small screens may paginate; browser print preview should be used before handing it out.
- **No CI workflows** were added, per project constraints. Tests are run locally.
- **No push, remote, or publication** was performed.

## Git

Repository initialized locally. Single commit made as the existing git identity. No remote configured, nothing pushed, no co-author trailers.
