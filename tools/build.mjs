import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DATA_PATH = join(ROOT, "data", "shops.json");
export const INDEX_PATH = join(ROOT, "index.html");

const REQUIRED_SHOP_FIELDS = [
  "id",
  "name",
  "region",
  "city",
  "country",
  "website",
  "services",
  "fees",
  "volunteer",
  "bring",
  "notes",
  "source"
];

export function loadData(path = DATA_PATH) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function validateData(data) {
  const errors = [];
  if (!data || typeof data !== "object") {
    return ["data must be an object"];
  }
  if (!data.meta || typeof data.meta.title !== "string") {
    errors.push("meta.title is required");
  }
  if (!Array.isArray(data.regions) || data.regions.length === 0) {
    errors.push("regions must be a non-empty array");
  }
  if (!Array.isArray(data.shops) || data.shops.length === 0) {
    errors.push("shops must be a non-empty array");
  }
  const regionIds = new Set((data.regions || []).map((r) => r.id));
  const shopIds = new Set();
  for (const [i, shop] of (data.shops || []).entries()) {
    for (const field of REQUIRED_SHOP_FIELDS) {
      if (shop[field] === undefined || shop[field] === null) {
        errors.push(`shops[${i}] (${shop.id || "?"}) missing ${field}`);
      }
    }
    if (shop.id) {
      if (shopIds.has(shop.id)) errors.push(`duplicate shop id: ${shop.id}`);
      shopIds.add(shop.id);
    }
    if (shop.region && !regionIds.has(shop.region)) {
      errors.push(`shops[${i}] unknown region: ${shop.region}`);
    }
    if (!Array.isArray(shop.services) || shop.services.length === 0) {
      errors.push(`shops[${i}] services must be a non-empty array`);
    }
    if (!Array.isArray(shop.bring) || shop.bring.length === 0) {
      errors.push(`shops[${i}] bring must be a non-empty array`);
    }
    if (shop.website && !/^https?:\/\//.test(shop.website)) {
      errors.push(`shops[${i}] website must start with http(s)://`);
    }
  }
  return errors;
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderShop(shop) {
  const services = shop.services.map((s) => `<li>${esc(s)}</li>`).join("");
  const bring = shop.bring.map((b) => `<li>${esc(b)}</li>`).join("");
  return `        <article class="shop" id="${esc(shop.id)}">
          <header class="shop-head">
            <h3>${esc(shop.name)}</h3>
            <p class="where">${esc(shop.city)}, ${esc(shop.country)}</p>
          </header>
          <ul class="tags" aria-label="Services">${services}</ul>
          <dl>
            <dt>Fees</dt>
            <dd>${esc(shop.fees)}</dd>
            <dt>Volunteer requirement</dt>
            <dd>${esc(shop.volunteer)}</dd>
            <dt>What to bring</dt>
            <dd><ul class="bring">${bring}</ul></dd>
          </dl>
          <p class="notes">${esc(shop.notes)}</p>
          <p class="links">
            <a href="${esc(shop.website)}">Official website</a>
            <span aria-hidden="true"> &middot; </span>
            <a href="${esc(shop.source)}">Source / more info</a>
          </p>
        </article>`;
}

export function renderIndex(data) {
  const errors = validateData(data);
  if (errors.length) {
    throw new Error("Invalid directory data:\n" + errors.join("\n"));
  }
  const regions = data.regions
    .map((region) => {
      const shops = data.shops.filter((s) => s.region === region.id);
      if (shops.length === 0) return "";
      const cards = shops.map(renderShop).join("\n");
      return `      <section class="region" id="${esc(region.id)}" aria-labelledby="h-${esc(region.id)}">
        <h2 id="h-${esc(region.id)}">${esc(region.label)}</h2>
${cards}
      </section>`;
    })
    .filter(Boolean)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(data.meta.title)}</title>
  <meta name="description" content="${esc(data.meta.subtitle)}">
  <link rel="stylesheet" href="assets/styles.css">
</head>
<body>
  <a class="skip" href="#directory">Skip to the directory</a>
  <header class="site-head">
    <p class="kicker">Asdale Dynamics, LLC free resource</p>
    <h1>${esc(data.meta.title)}</h1>
    <p class="lede">${esc(data.meta.subtitle)}</p>
    <p class="updated">Last reviewed: ${esc(data.meta.updated)}</p>
    <nav class="quick" aria-label="Printable tools and guides">
      <a href="docs/how-to-use-this-directory.md">How to use this list</a>
      <a href="print/repair-day-checklist.html">Printable repair-day checklist</a>
      <a href="docs/basic-maintenance.md">Basic maintenance sheet</a>
      <a href="docs/link-verification.md">How we verify links</a>
    </nav>
  </header>

  <main id="directory">
    <aside class="callout" role="note">
      <strong>Read this first.</strong> ${esc(data.meta.disclaimer)}
    </aside>

    <section class="jump" aria-label="Jump by region">
      <h2>Jump to a region</h2>
      <ul>
${data.regions
  .filter((r) => data.shops.some((s) => s.region === r.id))
  .map((r) => `        <li><a href="#${esc(r.id)}">${esc(r.label)}</a></li>`)
  .join("\n")}
      </ul>
    </section>

${regions}
  </main>

  <footer class="site-foot">
    <p>Built and maintained by <strong>Asdale Dynamics, LLC</strong>. Free to use under the <a href="LICENSE">MIT License</a>.</p>
    <p>No safety guarantees. Confirm every detail with the organization before you travel or rely on it.</p>
    <p><a href="README.md">README</a> &middot; <a href="docs/how-to-use-this-directory.md">How to use</a> &middot; <a href="docs/link-verification.md">Verify links</a></p>
  </footer>
</body>
</html>
`;
}

function main() {
  const data = loadData();
  const html = renderIndex(data);
  writeFileSync(INDEX_PATH, html, "utf8");
  console.log(`Wrote index.html with ${data.shops.length} organizations across ${data.regions.length} regions.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
