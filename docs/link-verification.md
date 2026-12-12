# Link-verification routine

A directory of volunteer organizations goes stale fast. A shop changes its Tuesday hours, an earn-a-bike program pauses intake, a domain lapses, or a clinic moves across town. This routine keeps the list honest without pretending that a script can replace a phone call.

The routine has two layers: an automated check that catches broken local links and dead URLs, and a human review that confirms the details a script cannot see. Both are small enough to run on a slow afternoon.

## What the automated check does

The script at `tools/verify-links.mjs` reads every Markdown file in `docs/`, plus `README.md` and `index.html`. It:

1. extracts links from Markdown and HTML;
2. ignores `http(s)`, `mailto:`, and same-page anchors;
3. resolves every relative link against the file that contains it;
4. confirms the target file or directory exists; and
5. reports anything broken with the file and the original link.

By default it runs offline, so it works on a laptop with no network. That makes it safe to run in a test suite. Here are the copy-paste commands:

```bash
# Check local links only (offline, fast)
node tools/verify-links.mjs

# Check local links and every external URL (network required)
node tools/verify-links.mjs --external
```

The same commands are available through npm:

```bash
npm run verify-links
npm run verify-links:external
```

The external pass sends a request to each official website and source page. It accepts any 2xx or 3xx response and retries with a GET if a site rejects HEAD. A failure means "a human should look," not necessarily "the organization is gone." Some sites block automated requests, some require JavaScript, and some are simply slow. Treat the external pass as a smoke alarm, not a verdict.

## What the automated check cannot do

A live URL does not prove that the fee is still thirty dollars, that the Tuesday clinic still exists, or that an earn-a-bike program is accepting new people. Only a person can confirm those. The script also cannot judge whether an organization is a good fit for a particular rider, whether a repair was done well, or whether a bike is safe. Those are human questions.

This is why every entry has a **source** link and a **last reviewed** date at the top of the directory. The source link is the page the details came from. If the source and the official website disagree, trust the official website and update the entry.

## The monthly routine

Once a month, or before any season when people start commuting again:

1. **Run the local check.** Fix any broken relative links first. This is quick and unambiguous.
2. **Run the external check.** Write down failures. Do not panic-delete a listing because a site returned a 403.
3. **Spot-check the failures by hand.** Open the link in a browser. Search the organization's name plus "bike co-op" if the domain is dead. Check social pages and local bike coalitions. If you cannot find a working official page, mark the entry as "unverified" rather than deleting the history.
4. **Call or check one detail per entry.** Rotate through entries so the work stays small. Ask: "Are your hours and fees still the same, and is the program open?" Update the entry if the answer changed.
5. **Update the date.** Change `meta.updated` in `data/shops.json`, then rebuild the page.
6. **Rebuild and test.** Run `npm run build` and `npm test`. The tests confirm the data is valid and that the generated page matches the data.

## The quarterly deeper review

Every few months, do a slower pass:

- Read the official page for each region, not just the link status.
- Check whether the organization's program has changed from free to paid, or from drop-in to appointment-only.
- Add a new organization when a region has a gap. Prefer places that describe a free, donation-based, or earn-a-bike model.
- Remove or flag entries that have been unreachable for two reviews in a row.
- Confirm that the "what to bring" line is still accurate. A program that now requires an appointment or a waiver should say so.

## Updating an entry safely

The data lives in `data/shops.json`. Each shop has required fields: `id`, `name`, `region`, `city`, `country`, `website`, `services`, `fees`, `volunteer`, `bring`, `notes`, and `source`. Keep the wording plain and specific. Prefer "suggested donation of $8 per hour" over "cheap." Prefer "youth ages 10 to 18" over "young people." If you are not sure, say so in the notes and link the source.

Do not add personal data, private phone numbers, or anything that is not already published by the organization. Do not add a safety guarantee. The directory describes programs; it does not certify repairs.

After editing, run:

```bash
npm run build
npm test
```

The build refuses to generate the page if required fields are missing or a region id is wrong. The tests check structure, word counts, local links, and that `index.html` is exactly what the build would produce.

## Why this matters

The whole point of this directory is that someone with no money for a tune-up can find help quickly. A stale listing wastes their bus fare and their hope. A short, repeatable routine is more useful than a perfect audit that never happens. Run the script, make the calls, update the date, and let the list stay alive.

For the full picture of how the project fits together, see the [README](../README.md). For the practical trip, see the [repair-day checklist](repair-day-checklist.md).
