import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { loadData, validateData, renderIndex, INDEX_PATH } from "../tools/build.mjs";
import { listDocFiles, checkLocalLinks, extractLinks } from "../tools/verify-links.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = loadData();

const read = (relative) => readFileSync(join(ROOT, relative), "utf8");

test("directory data is valid", () => {
  assert.deepEqual(validateData(data), []);
  assert.ok(data.shops.length >= 10, "expected at least 10 organizations");
  assert.ok(data.regions.length >= 5, "expected at least 5 regions");
});

test("every organization has the required plain-English fields", () => {
  const ids = new Set();
  for (const shop of data.shops) {
    assert.ok(!ids.has(shop.id), `duplicate id ${shop.id}`);
    ids.add(shop.id);
    for (const field of ["name", "city", "country", "fees", "volunteer", "notes"]) {
      assert.equal(typeof shop[field], "string", `${shop.id}.${field} must be a string`);
      const min = field === "country" ? 3 : 8;
      assert.ok(shop[field].trim().length > min, `${shop.id}.${field} must be specific, not a placeholder`);
    }
    assert.ok(Array.isArray(shop.services) && shop.services.length >= 2, `${shop.id} needs services`);
    assert.ok(Array.isArray(shop.bring) && shop.bring.length >= 2, `${shop.id} needs a what-to-bring list`);
    assert.match(shop.website, /^https:\/\//, `${shop.id} website must be https`);
    assert.match(shop.source, /^https:\/\//, `${shop.id} source must be https`);
  }
});

test("committed index.html matches the build output exactly", () => {
  assert.equal(readFileSync(INDEX_PATH, "utf8"), renderIndex(data));
});

test("index.html contains every organization and region", () => {
  const html = readFileSync(INDEX_PATH, "utf8")
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
  for (const shop of data.shops) assert.ok(html.includes(shop.name), `missing ${shop.name}`);
  for (const region of data.regions) assert.ok(html.includes(region.label), `missing ${region.label}`);
  assert.ok(html.includes("Asdale Dynamics, LLC"), "must credit Asdale Dynamics, LLC");
});

test("the guides are substantial (3+ docs, 3000+ words total)", () => {
  const docsDir = join(ROOT, "docs");
  const docs = readdirSync(docsDir).filter((name) => name.endsWith(".md"));
  assert.ok(docs.length >= 3, "expected at least 3 guide documents");
  let total = 0;
  for (const name of docs) {
    const text = readFileSync(join(docsDir, name), "utf8");
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 300, `${name} should be a real document (${words} words)`);
    total += words;
  }
  assert.ok(total >= 3000, `expected 3000+ words across guides, got ${total}`);
});

test("every local link in README, the directory, the print page, and docs resolves", () => {
  const broken = checkLocalLinks(listDocFiles());
  assert.deepEqual(broken, []);
});

test("each guide links to another local document", () => {
  const docsDir = join(ROOT, "docs");
  for (const name of readdirSync(docsDir).filter((n) => n.endsWith(".md"))) {
    const file = join(docsDir, name);
    const { links } = extractLinks(file);
    const local = links.filter((link) => !/^[a-z]+:/i.test(link) && !link.startsWith("#"));
    assert.ok(local.length >= 1, `${name} should link to at least one local document`);
  }
});

test("printable checklist exists and is print-ready", () => {
  const html = read("print/repair-day-checklist.html");
  assert.ok(html.includes("Repair-day checklist"));
  assert.ok(html.includes("@media print"));
  assert.ok(html.includes("window.print()"));
});

test("README has a Usage section with copy-paste commands and credit", () => {
  const readme = read("README.md");
  assert.match(readme, /^## Usage$/m);
  assert.ok(readme.includes("npm run build"));
  assert.ok(readme.includes("npm test"));
  assert.ok(readme.includes("npm run verify-links"));
  assert.ok(readme.includes("Asdale Dynamics, LLC"));
});

test("MIT license carries the exact copyright line", () => {
  const license = read("LICENSE");
  assert.ok(license.startsWith("MIT License"));
  assert.ok(license.includes("Copyright (c) 2026 Asdale Dynamics, LLC"));
});

test("no stub markers or placeholder content in the shipped files", () => {
  const docs = readdirSync(join(ROOT, "docs"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => join("docs", name));
  const files = [
    "README.md",
    "index.html",
    "data/shops.json",
    "print/repair-day-checklist.html",
    "assets/styles.css",
    ...docs
  ];
  for (const relative of files) {
    const text = read(relative);
    for (const marker of ["TODO", "FIXME", "lorem ipsum", "PLACEHOLDER"]) {
      assert.ok(!text.includes(marker), `${relative} contains ${marker}`);
    }
  }
});

test("package.json exposes build, test, and link checks", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.license, "MIT");
  assert.ok(pkg.scripts.build);
  assert.ok(pkg.scripts.test);
  assert.ok(pkg.scripts["verify-links"]);
});
