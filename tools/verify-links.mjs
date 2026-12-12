import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const DEFAULT_FILES = ["README.md", "index.html", "print/repair-day-checklist.html"];

export function listDocFiles(root = ROOT) {
  const docsDir = join(root, "docs");
  const files = DEFAULT_FILES.map((f) => join(root, f));
  try {
    for (const name of readdirSync(docsDir)) {
      if (name.endsWith(".md")) files.push(join(docsDir, name));
    }
  } catch {
    /* docs directory may not exist yet */
  }
  return files.filter((file) => {
    try {
      return statSync(file).isFile();
    } catch {
      return false;
    }
  });
}

export function extractMarkdownLinks(text) {
  const links = [];
  const re = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = re.exec(text)) !== null) links.push(match[1]);
  return links;
}

export function extractHtmlLinks(text) {
  const links = [];
  const re = /\b(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = re.exec(text)) !== null) links.push(match[1]);
  return links;
}

export function extractLinks(file) {
  const text = readFileSync(file, "utf8");
  const links = file.endsWith(".md") ? extractMarkdownLinks(text) : extractHtmlLinks(text);
  return { text, links };
}

export function isExternal(link) {
  return /^[a-z][a-z0-9+.-]*:/i.test(link) || link.startsWith("//");
}

export function localTarget(file, link) {
  const clean = link.split("#")[0].split("?")[0];
  if (!clean) return null;
  if (isExternal(link) || clean.startsWith("#")) return null;
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch {
    /* keep the raw value if it is not valid percent-encoding */
  }
  if (decoded.startsWith("/")) return resolve(ROOT, decoded.slice(1));
  return resolve(dirname(file), decoded);
}

export function externalLinks(files) {
  const urls = new Set();
  for (const file of files) {
    const { links } = extractLinks(file);
    for (const link of links) {
      if (/^https?:\/\//i.test(link)) urls.add(link);
    }
  }
  return [...urls];
}

export function checkLocalLinks(files = listDocFiles(), root = ROOT) {
  const broken = [];
  for (const file of files) {
    const { links } = extractLinks(file);
    for (const link of links) {
      const target = localTarget(file, link);
      if (!target) continue;
      let ok = false;
      try {
        ok = statSync(target).isFile() || statSync(target).isDirectory();
      } catch {
        ok = false;
      }
      if (!ok) broken.push({ file, link });
    }
  }
  return broken;
}

async function fetchStatus(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    let response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "free-bike-repair-directory link check" }
    });
    if (response.status === 405 || response.status === 403) {
      response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: { "user-agent": "free-bike-repair-directory link check" }
      });
    }
    return { url, status: response.status, ok: response.status >= 200 && response.status < 400 };
  } catch (error) {
    return { url, status: 0, ok: false, error: error.message };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkExternalLinks(urls, concurrency = 5) {
  const results = [];
  let index = 0;
  async function worker() {
    while (index < urls.length) {
      const url = urls[index++];
      results.push(await fetchStatus(url));
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  return results.sort((a, b) => a.url.localeCompare(b.url));
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const files = listDocFiles();
  const broken = checkLocalLinks(files);
  if (broken.length) {
    console.error(`Broken local links: ${broken.length}`);
    for (const item of broken) console.error(`  ${item.file} -> ${item.link}`);
  } else {
    console.log(`Local links OK across ${files.length} files.`);
  }

  let externalOk = true;
  if (args.has("--external")) {
    const urls = externalLinks(files);
    console.log(`Checking ${urls.length} external URLs (network required)...`);
    const results = await checkExternalLinks(urls);
    for (const result of results) {
      const label = result.ok ? "OK " : "BAD";
      console.log(`  ${label} ${result.status || "ERR"} ${result.url}${result.error ? " (" + result.error + ")" : ""}`);
    }
    externalOk = results.every((r) => r.ok);
  }

  process.exit(broken.length === 0 && externalOk ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
