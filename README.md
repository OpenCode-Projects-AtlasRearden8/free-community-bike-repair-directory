# The Free Bike Repair Directory

A warm, plain-English guide to community bike shops, bike co-ops, earn-a-bike programs, and free or low-cost repair clinics for commuters and students who cannot afford shop repairs. Built and maintained by Asdale Dynamics, LLC as a free public resource.

Most directories assume you can pay $100 for a tune-up. This one assumes you cannot. Each entry lists the region, the services, the real fee or volunteer model, and what to bring. It also ships with a printable repair-day checklist, a beginner maintenance sheet, and a repeatable link-verification routine so the list stays honest.

## What is inside

- `index.html` — the static directory, generated from `data/shops.json`
- `data/shops.json` — the editable source of truth for every listing
- `docs/how-to-use-this-directory.md` — where to start and what the words mean
- `docs/choosing-a-shop.md` — a short decision path for your problem and budget
- `docs/repair-day-checklist.md` — the long-form trip checklist
- `print/repair-day-checklist.html` — a print-ready one-page checklist
- `docs/basic-maintenance.md` — the no-jargon maintenance sheet
- `docs/link-verification.md` — how listings are checked and kept current
- `tools/build.mjs` — regenerates `index.html` from the JSON data
- `tools/verify-links.mjs` — checks local links offline, and external links on request
- `test/directory.test.mjs` — offline automated tests

## Usage

Open `index.html` in any browser. No build step is required to read the directory, because the generated page is committed. If you edit the data, rebuild the page first.

```bash
# Regenerate index.html from data/shops.json
npm run build

# Run the offline test suite
npm test

# Check local links only (works offline)
npm run verify-links

# Check local links and every official website (network required)
npm run verify-links:external
```

The direct Node commands work without npm too:

```bash
node tools/build.mjs
node --test
node tools/verify-links.mjs
```

To view the printed checklist, open `print/repair-day-checklist.html` and use your browser's Print command. It is styled for a single page with clean checkboxes.

## Updating a listing

1. Edit `data/shops.json`. Keep the required fields: `id`, `name`, `region`, `city`, `country`, `website`, `services`, `fees`, `volunteer`, `bring`, `notes`, and `source`.
2. Keep the language plain and specific. Prefer "suggested donation of $8 per hour" over "cheap."
3. Update `meta.updated` when you review the list.
4. Run `npm run build` and `npm test`.
5. If you changed any links, run `npm run verify-links` and, when you have network, `npm run verify-links:external`.

The build refuses to run when a required field is missing or a region id is unknown. The tests confirm that `index.html` matches the data exactly, that the guides are substantial, and that every local link resolves.

## Scope and honesty

This is an informational directory, not a safety certification, a warranty, or a medical resource. Hours, fees, and programs change constantly, especially at volunteer-run shops. Confirm every detail with the organization before you travel. A free repair does not guarantee that a bicycle is safe; if a frame, fork, wheel, or brake concerns you, get an experienced opinion and do not ride until you understand the risk.

The directory intentionally stays small and regional rather than trying to mirror a worldwide wiki. The goal is a short, trustworthy shortlist a person can act on today.

## Contributing

Corrections are welcome. Update the JSON, rebuild, and run the tests. Do not add personal data, private phone numbers, secrets, or API keys. Do not add safety guarantees. If a listing cannot be verified, say so in the notes and link the source you used.

## License

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

## Credits

Created and maintained by Asdale Dynamics, LLC. The organization data is sourced from the official websites linked in each entry and from the [Bike Collective Network](https://bikecollectives.org/wiki/Community_Bicycle_Organizations), a long-running community directory. Thank you to the volunteers who keep these shops open.
