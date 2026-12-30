#!/usr/bin/env node
// Opens the design in a browser: `node design/serve.mjs`, or the project's own task for it.
//
//   node design/serve.mjs [page or folder] [--port N] [--no-open] [--against REF]
//
// It serves this folder as it is checked out. On the default branch that is the approved design. On another
// branch it is that branch's design, and the page list opens on what that branch changes: the
// pages it touches, what differs in each, and the same page as it is on the default branch to compare.
// It needs Node and nothing else: no packages, no build. The rules are in README.md beside it.
//
// It is a plain file server: the pages name everything they load by a relative path, the libraries
// in `vendor/` included, so any other static file server shows the same pages. What this one adds
// is the page list, the pages as they are on the default branch (under /@before/), and that it only
// answers this machine.
//
// The same file serves every project that uses the design-in-repo skill. A project
// sets the three lines under "The project's settings" and changes nothing else, so that an improved
// viewer can replace this file whole.

import { createServer } from "node:http";
import { closeSync, createReadStream, openSync, readdirSync, readFileSync, readSync, realpathSync, statSync } from "node:fs";
import { execFile, execFileSync, spawn } from "node:child_process";
import { dirname, extname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = realpathSync(dirname(fileURLToPath(import.meta.url))); // the real path, as git names it
// The project's settings.
const PROJECT = "Project"; // the project's name, shown in the headings
const FIRST_PORT = 4170; // the project's own port
const DEFAULT_BRANCH = "main"; // the branch that holds the approved design

const PORTS_TO_TRY = 10; // a second checkout takes the next free port after the first
const SKIP = new Set(["vendor", "node_modules"]);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const BEFORE = "/@before/"; // the design as it is on the default branch, read from git

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jsx": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: node design/serve.mjs [page or folder] [--port N] [--no-open] [--against REF]");
  console.log(`  --against REF  compare with another branch or commit than ${DEFAULT_BRANCH}, for a change that is stacked on another`);
  process.exit(0);
}
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const target = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--port" && args[i - 1] !== "--against");
const against = option("--against") ?? process.env.DESIGN_AGAINST; // default: the default branch
const wantedPort = Number(option("--port") ?? process.env.DESIGN_PORT ?? FIRST_PORT);
if (!Number.isInteger(wantedPort) || wantedPort < 1 || wantedPort > 65535) {
  console.error("The port must be a number from 1 to 65535.");
  process.exit(1);
}

const escapeHtml = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const unescapeHtml = (s) =>
  s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, dec, hex, name) =>
    dec ? String.fromCodePoint(+dec) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (NAMED[name] ?? all));
const urlPath = (rel) => "/" + rel.split(sep).map(encodeURIComponent).join("/");
const inside = (dir, file) => file === dir || file.startsWith(dir + sep);

/** The file a request path names, or null when it would leave this folder. */
function fileFor(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const file = resolve(ROOT, "." + decoded);
  return inside(ROOT, file) ? file : null;
}

/** Every page under `dir`, as paths relative to this folder, in name order. */
function pagesUnder(dir, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || SKIP.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) pagesUnder(full, found);
    else if (entry.name.toLowerCase().endsWith(".html")) found.push(relative(ROOT, full));
  }
  return found.sort((a, b) => a.localeCompare(b));
}

function titleOf(rel) {
  const start = Buffer.alloc(8192);
  const fd = openSync(join(ROOT, rel), "r");
  const head = start.toString("utf8", 0, readSync(fd, start, 0, start.length, 0));
  closeSync(fd);
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(head)?.[1].trim();
  return title ? unescapeHtml(title) : rel.split(sep).pop().replace(/\.html$/i, "");
}

const git = (...a) =>
  execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });

/**
 * The commit this checkout is compared with: where it left the default branch, or the branch named with
 * --against. Null when git cannot say (no git, no such branch). Asked again after two seconds, because
 * the branch can change while this runs.
 */
let asked = { at: 0, base: null };
function comparedWith() {
  if (Date.now() - asked.at < 2000) return asked.base;
  let base = null;
  try {
    const top = git("rev-parse", "--show-toplevel").trim();
    for (const name of against ? [against] : [`origin/${DEFAULT_BRANCH}`, DEFAULT_BRANCH]) {
      try {
        base = { top, ref: name, name: name.replace(/^origin\//, ""), commit: git("merge-base", name, "HEAD").trim() };
        break;
      } catch {
        // No such branch here, or a shallow clone: try the next name.
      }
    }
  } catch {
    // Not a git checkout.
  }
  asked = { at: Date.now(), base };
  return base;
}

/**
 * What is checked out, and what differs under this folder from the commit it is compared with:
 * committed on this branch, changed and not committed, or not in git yet. Null without git.
 */
function checkedOut() {
  try {
    const state = { branch: git("rev-parse", "--abbrev-ref", "HEAD").trim(), commit: git("rev-parse", "--short", "HEAD").trim(), base: comparedWith(), differs: null, removed: [], behind: 0 };
    const { base } = state;
    if (!base) return state;
    state.differs = new Map(); // file -> "new" or "changed"
    const diff = git("diff", "--name-status", "--no-renames", "-z", base.commit, "--", ROOT).split("\0");
    for (let i = 0; i + 1 < diff.length; i += 2) {
      const file = resolve(base.top, diff[i + 1]);
      if (diff[i] === "D") state.removed.push(file);
      else state.differs.set(file, diff[i] === "A" ? "new" : "changed");
    }
    for (const name of git("ls-files", "--others", "--exclude-standard", "--full-name", "-z", "--", ROOT).split("\0")) {
      if (name) state.differs.set(resolve(base.top, name), "new");
    }
    // Design changes that reached the default branch after this branch left it: the branch does not show them.
    state.behind = Number(git("rev-list", "--count", `${base.commit}..${base.ref}`, "--", ROOT)) || 0;
    return state;
  } catch {
    return null;
  }
}

/**
 * The files of this folder that a page loads by a `src` or `href` of its own: style sheets, scripts,
 * pictures, a page in a frame. A link to another page is not a load.
 */
function loadedBy(file) {
  if (statSync(file).size > 1024 * 1024) return []; // a single-file export: nothing to follow
  const found = new Set();
  for (const [, attribute, a, b] of readFileSync(file, "utf8").matchAll(/\b(src|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const ref = (a ?? b).split("#")[0].split("?")[0];
    if (!ref || /^[a-z][a-z0-9+.-]*:|^\/\//i.test(ref)) continue;
    if (attribute.toLowerCase() === "href" && /\.html?$/i.test(ref)) continue;
    try {
      found.add(resolve(dirname(file), decodeURIComponent(ref)));
    } catch {
      // Not a path this check can read; the page still opens.
    }
  }
  return [...found];
}

/**
 * What a reviewer of this checkout needs to open, among the pages listed under `dir`: each page it
 * touches, with whether the page is new and which of the files it loads differ; the pages it
 * removes; and what differs without being loaded by any of those pages.
 */
function inReview(pages, dir, state) {
  const touched = new Map();
  const claimed = new Set();
  const slashes = (path) => path.split(sep).join("/");
  for (const rel of pages) {
    const file = join(ROOT, rel);
    const own = state.differs.get(file);
    const files = loadedBy(file).filter((loaded) => state.differs.has(loaded));
    if (!own && !files.length) continue;
    for (const one of [file, ...files]) claimed.add(one);
    touched.set(rel, { fresh: own === "new", own: Boolean(own), files: files.map((loaded) => slashes(relative(dirname(file), loaded))) });
  }
  const loose = [...state.differs.keys()].filter((file) => inside(dir, file) && !claimed.has(file)).map((file) => slashes(relative(dir, file)));
  const removed = state.removed.filter((file) => inside(dir, file) && file.toLowerCase().endsWith(".html")).map((file) => relative(ROOT, file));
  return { touched, removed, loose, any: touched.size + removed.length + loose.length > 0 };
}

const few = (names, most) => (names.length > most ? `${names.slice(0, most).join(", ")} and ${names.length - most} more` : names.join(", "));
const counted = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

/**
 * The other name of this machine. A page as it is on the default branch opens under it, so that what it keeps in
 * the browser's storage stays apart from what the page in review keeps.
 */
function otherOrigin(host = "") {
  const port = /:(\d+)$/.exec(host)?.[1];
  return `http://${host.replace(/:\d+$/, "") === "127.0.0.1" ? "localhost" : "127.0.0.1"}${port ? ":" + port : ""}`;
}

function stateLine(state, review) {
  if (!state) return "";
  const where = `branch <b>${escapeHtml(state.branch)}</b> at ${escapeHtml(state.commit)}`;
  if (!state.differs) return `<p class="state">Checked out: ${where}.</p>`;
  const main = escapeHtml(state.base.name);
  const newer = counted(state.behind, "newer design change", "newer design changes");
  if (!state.differs.size && !state.removed.length) {
    const same = state.behind
      ? `The design here is <b>${main}</b> as it was before its ${newer}. Pull to see it as it is now.`
      : `The design here is the same as on <b>${main}</b>${state.base.name === DEFAULT_BRANCH ? ": the approved design" : ""}.`;
    return `<p class="state">Checked out: ${where}. ${same}</p>`;
  }
  const behind = state.behind
    ? ` <b>${main} has ${newer}</b> that this branch does not have. Merge ${main} into the branch to see the whole design as merging would leave it.`
    : "";
  if (!review.any) return `<p class="state">Checked out: ${where}. Nothing in this folder differs from <b>${main}</b>. Other folders of the design do.${behind}</p>`;
  const pages = review.touched.size + review.removed.length;
  const fresh = [...review.touched.values()].filter((page) => page.fresh).length;
  const said = pages ? `${counted(pages, "page differs", "pages differ")} from <b>${main}</b>${fresh ? `, ${fresh} of them new` : ""}` : `no page differs from <b>${main}</b>, and other files do`;
  return `<p class="state review">Checked out: ${where}. <b>In review:</b> ${said}. What differs is not approved until its pull request is merged.${behind}</p>`;
}

/** The list of pages under one folder: first what the checkout changes, then every page, grouped by folder. */
function listing(dir, host) {
  const here = relative(ROOT, dir);
  const state = checkedOut();
  const pages = pagesUnder(dir);
  const review = state?.differs && (state.differs.size || state.removed.length) ? inReview(pages, dir, state) : null;
  const main = escapeHtml(state?.base?.name ?? DEFAULT_BRANCH);
  const file = (rel) => escapeHtml(rel.split(sep).pop());
  const before = (rel) => `<a class="before" href="${otherOrigin(host)}${BEFORE}${urlPath(rel).slice(1)}" target="_blank" rel="noopener">as on ${main}</a>`;

  // One line of the whole list: the page, and a mark when the checkout touches it.
  const row = (rel) => {
    const page = review?.touched.get(rel);
    const mark = !page ? "" : page.fresh ? " <em>new</em>" : " <em>changed</em>";
    return `<li><a href="${urlPath(rel)}">${escapeHtml(titleOf(rel))}</a>${mark} <span>${file(rel)}</span></li>`;
  };
  // One line of what is in review: also what differs in the page, and the page as it is on the default branch.
  const reviewRow = (rel) => {
    const page = review.touched.get(rel);
    if (!page) return `<li><s>${file(rel)}</s> <em>removed</em> ${before(rel)}</li>`;
    if (page.fresh) return row(rel);
    const what = [...(page.own ? ["the page itself"] : []), ...page.files];
    return `<li><a href="${urlPath(rel)}">${escapeHtml(titleOf(rel))}</a> <em>changed</em> ${before(rel)} <span>${file(rel)}</span><small>What differs: ${escapeHtml(few(what, 8))}</small></li>`;
  };
  const byFolder = (rels) => {
    const groups = new Map();
    for (const rel of rels) {
      const folder = dirname(rel) === "." ? "" : dirname(rel);
      if (!groups.has(folder)) groups.set(folder, []);
      groups.get(folder).push(rel);
    }
    return [...groups];
  };
  const named = (folder) => (folder ? escapeHtml(folder.split(sep).join(" / ")) : "This folder");
  const section = (title, rels, line) => `<section data-group><h2>${title}</h2><ul>\n${rels.map(line).join("\n")}\n</ul></section>`;

  const changed = review ? [...review.touched.keys(), ...review.removed].sort((a, b) => a.localeCompare(b)) : [];
  const everyPage = changed.length > 0 && review.touched.size === pages.length;
  const inReviewHtml = byFolder(changed).map(([folder, rels]) => section(`In review · ${named(folder)}`, rels, reviewRow)).join("\n");
  const loose = review?.loose.length ? `<p class="loose">Also differs, loaded by no page listed here: ${escapeHtml(few(review.loose, 8))}.</p>` : "";
  const everything = everyPage
    ? ""
    : (changed.length ? `<h2 class="all">The whole design, with this change in it</h2>\n<p>Every page as it is in this checkout: ${main}, and what is in review on top of it.</p>\n` : "") +
      byFolder(pages).map(([folder, rels]) => section(named(folder), rels, row)).join("\n");

  const heading = escapeHtml(PROJECT) + " design" + (here ? ": " + escapeHtml(here.split(sep).join(" / ")) : "");
  const count = pages.length ? `${counted(pages.length, "page", "pages")}, as they are in this checkout.` : "No pages in this folder.";
  const guide = here
    ? `<p><a href="${dirname(here) === "." ? "/" : urlPath(dirname(here)) + "/"}">Up one folder</a></p>`
    : `<p><b>prototype</b> is the approved design, area by area. <b>system</b> holds the design system's guides. The rules are in <a href="/README.md">README.md</a>.</p>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading}</title>
<style>
  :root { color-scheme: light dark; --ink: #16181d; --quiet: #5b6472; --line: #dfe3ea; --paper: #fff; --link: #1f4fd8; --note: #f3f6fb; --review: #fff4e0; --mark: #8a4b00; }
  @media (prefers-color-scheme: dark) { :root { --ink: #eceff4; --quiet: #a3adbd; --line: #2c323c; --paper: #14171c; --link: #8fb0ff; --note: #1b2029; --review: #33290f; --mark: #f0b45c; } }
  body { margin: 0; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); background: var(--paper); }
  main { max-width: 60rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
  h1 { font-size: 1.5rem; margin: 0 0 .25rem; } h2 { font-size: 1rem; margin: 1.75rem 0 .25rem; }
  h2.all { margin-top: 2.75rem; padding-top: 1.25rem; border-top: 2px solid var(--line); font-size: 1.15rem; }
  p { margin: .25rem 0; color: var(--quiet); }
  p b { color: var(--ink); }
  .state { margin: 1rem 0; padding: .6rem .8rem; border-radius: .5rem; background: var(--note); color: var(--ink); }
  .state.review { background: var(--review); }
  .loose { margin-top: .75rem; font-size: .85rem; }
  label { display: block; margin: 1rem 0 0; color: var(--quiet); }
  input { display: block; width: 100%; box-sizing: border-box; margin-top: .25rem; padding: .5rem .7rem; font: inherit; color: inherit; background: transparent; border: 1px solid var(--line); border-radius: .5rem; }
  ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  li { padding: .4rem 0; border-bottom: 1px solid var(--line); display: flex; flex-wrap: wrap; gap: 0 .75rem; align-items: baseline; }
  a { color: var(--link); text-decoration: none; } a:hover, a:focus-visible { text-decoration: underline; }
  li em { font-style: normal; font-size: .8rem; color: var(--mark); white-space: nowrap; }
  li a.before { font-size: .8rem; white-space: nowrap; }
  li s { color: var(--quiet); }
  li span { margin-left: auto; color: var(--quiet); font-size: .85rem; text-align: right; }
  li small { flex-basis: 100%; color: var(--quiet); font-size: .8rem; overflow-wrap: anywhere; }
  [hidden] { display: none; }
</style></head><body><main>
<h1>${heading}</h1>
<p>${count}</p>
${guide}
${stateLine(state, review)}
<label for="find">Find a page</label><input id="find" type="search" autocomplete="off">
${inReviewHtml}
${loose}
${everything}
</main><script>
  const find = document.getElementById("find");
  find.addEventListener("input", () => {
    const words = find.value.toLowerCase().split(/\\s+/).filter(Boolean);
    for (const group of document.querySelectorAll("[data-group]")) {
      const head = group.querySelector("h2").textContent.toLowerCase();
      let shown = 0;
      for (const row of group.querySelectorAll("li")) {
        const text = head + " " + row.textContent.toLowerCase();
        row.hidden = !words.every((w) => text.includes(w));
        if (!row.hidden) shown++;
      }
      group.hidden = shown === 0;
    }
  });
</script></body></html>`;
}

/** A file of the design as it is in the commit this checkout is compared with, read from git. */
function sendBefore(pathname, res, head) {
  const text = "text/plain; charset=utf-8";
  const base = comparedWith();
  if (!base) return send(res, 404, text, "git cannot say what this checkout is compared with.", head);
  let rel;
  try {
    rel = posix.normalize(decodeURIComponent(pathname.slice(BEFORE.length)));
  } catch {
    return send(res, 400, text, "Bad request.", head);
  }
  if (!rel || rel === "." || rel === ".." || rel.startsWith("../") || rel.startsWith("/") || rel.includes("\0")) {
    return send(res, 403, text, "Outside the design folder.", head);
  }
  const path = posix.join(relative(base.top, ROOT).split(sep).join("/"), rel);
  execFile("git", ["-C", ROOT, "cat-file", "blob", `${base.commit}:${path}`], { encoding: "buffer", maxBuffer: 256 * 1024 * 1024 }, (error, body) => {
    if (error) return send(res, 404, text, `Not in the design on ${base.name}: /${rel}`, head);
    res.writeHead(200, { "content-type": TYPES[extname(rel).toLowerCase()] ?? "application/octet-stream", "cache-control": "no-store", "content-length": body.length });
    res.end(head ? undefined : body);
  });
}

function send(res, status, type, body, head = false) {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store", "content-length": Buffer.byteLength(body) });
  res.end(head ? undefined : body);
}

const server = createServer((req, res) => {
  const head = req.method === "HEAD";
  const text = "text/plain; charset=utf-8";
  if (req.method !== "GET" && !head) return send(res, 405, text, "Only GET and HEAD.");
  // Only a browser on this machine, asking for this machine by name, gets the design.
  let url;
  try {
    url = new URL(req.url, `http://${req.headers.host}`);
  } catch {
    return send(res, 400, text, "Bad request.", head);
  }
  if (!LOCAL_HOSTS.has(url.hostname)) return send(res, 403, text, "Open the design as http://localhost.", head);
  const { pathname } = url;
  if (pathname.startsWith(BEFORE)) return sendBefore(pathname, res, head);
  const file = fileFor(pathname);
  if (!file) return send(res, 403, text, "Outside the design folder.", head);
  const stat = statSync(file, { throwIfNoEntry: false });
  if (stat?.isDirectory()) {
    if (!pathname.endsWith("/")) {
      res.writeHead(302, { location: pathname + "/" });
      return res.end();
    }
    // A folder always shows its list of pages. An index.html in it is one of the pages.
    return send(res, 200, TYPES[".html"], listing(file, req.headers.host), head);
  }
  if (!stat?.isFile()) return send(res, 404, text, `No such file: ${pathname}`, head);
  const type = TYPES[extname(file).toLowerCase()] ?? "application/octet-stream";
  res.writeHead(200, { "content-type": type, "cache-control": "no-store", "content-length": stat.size });
  if (head) return res.end();
  createReadStream(file).pipe(res);
});

function openInBrowser(address) {
  const [command, commandArgs] =
    process.platform === "darwin" ? ["open", [address]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", address]] : ["xdg-open", [address]];
  spawn(command, commandArgs, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

/** The address path for the page or folder named on the command line, from this folder or from where the command ran. */
function startPath() {
  if (!target) return "/";
  for (const file of [resolve(ROOT, target), resolve(process.cwd(), target)]) {
    const stat = inside(ROOT, file) ? statSync(file, { throwIfNoEntry: false }) : undefined;
    if (stat) return file === ROOT ? "/" : urlPath(relative(ROOT, file)) + (stat.isDirectory() ? "/" : "");
  }
  console.error(`No such page or folder under design/: ${target}. Opening the page list instead.`);
  return "/";
}

let port = wantedPort;
server.on("error", (error) => {
  if (error.code === "EADDRINUSE" && port < wantedPort + PORTS_TO_TRY - 1 && port < 65535) return server.listen(++port, "127.0.0.1");
  console.error(error.code === "EADDRINUSE" ? `Ports ${wantedPort} to ${port} are all in use. Pass --port N.` : String(error));
  process.exit(1);
});
server.on("listening", () => {
  const address = `http://localhost:${server.address().port}${startPath()}`;
  console.log(`${PROJECT} design: ${address}`);
  const state = checkedOut();
  if (state?.differs?.size || state?.removed.length) {
    const pages = inReview(pagesUnder(ROOT), ROOT, state);
    const n = pages.touched.size + pages.removed.length;
    console.log(`In review here: ${counted(n, "page differs", "pages differ")} from ${state.base.name}, listed first in the page list.`);
  }
  console.log("Stop with Ctrl+C.");
  if (!args.includes("--no-open") && !process.env.CI) openInBrowser(address);
});
server.listen(port, "127.0.0.1");
