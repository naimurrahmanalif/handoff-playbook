// Tests of the design viewer, plugins/handoff-playbook/skills/design-in-repo/assets/serve.mjs.
// Run with: node --test   (from the top of this repository)
// They build a small design in a temporary git repository and ask a running viewer for its pages.
// They need Node and git, and nothing else.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const VIEWER = join(dirname(fileURLToPath(import.meta.url)), "..", "plugins", "handoff-playbook", "skills", "design-in-repo", "assets", "serve.mjs");

const temp = mkdtempSync(join(tmpdir(), "design-viewer-"));
const repo = join(temp, "repo");
const running = [];

const git = (...args) =>
  execFileSync("git", ["-C", repo, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8" });

function write(path, text) {
  const file = join(repo, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

const page = (title, extra = "", body = "") => `<!doctype html>\n<html><head><meta charset="utf-8"><title>${title}</title>${extra}</head><body><h1>${title}</h1>${body}</body></html>\n`;

/** A port nothing listens on, with the nine after it most likely free as well. */
function freePort() {
  return new Promise((resolve) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

/** Starts a viewer and waits for the address it prints. */
function start(args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const cwd = options.cwd ?? repo;
    const child = spawn(process.execPath, [options.viewer ?? join(cwd, "design", "serve.mjs"), "--no-open", ...args], { cwd, env: { ...process.env, ...options.env } });
    running.push(child);
    let out = "";
    let err = "";
    child.stderr.on("data", (chunk) => (err += chunk));
    child.stdout.on("data", (chunk) => {
      out += chunk;
      const found = /design: (http:\/\/localhost:(\d+)(\S*))/.exec(out);
      if (found && out.includes("Stop with Ctrl+C.")) resolve({ child, address: found[1], port: Number(found[2]), path: found[3], out: () => out, err: () => err });
    });
    child.on("exit", (code) => reject(new Error(`the viewer stopped with ${code}: ${err || out}`)));
  });
}

/** Asks the viewer for a path exactly as written, which fetch would tidy up first. */
function get(port, path, host = `localhost:${port}`) {
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, path, method: "GET", headers: { host } }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({ status: res.statusCode, type: res.headers["content-type"], body: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", reject);
    req.end();
  });
}

const headings = (html) => [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => m[1]);
const state = (html) => (/<p class="state[^"]*">(.*?)<\/p>/s.exec(html)?.[1] ?? "").replace(/<[^>]+>/g, "");

before(() => {
  mkdirSync(join(repo, "design"), { recursive: true });
  cpSync(VIEWER, join(repo, "design", "serve.mjs"));
  write("design/README.md", "# Sample design\n");
  write("design/prototype/orders/Orders.html", page("Orders", '<script src="orders-data.js"></script><script src="../../vendor/lib@1.0.0/lib.js"></script>'));
  write("design/prototype/orders/orders-data.js", "window.items = ['bolt'];\n");
  write("design/prototype/orders/Stock.html", page("Stock", "", '<p><a href="../staff/Staff.html">Staff</a></p>'));
  write("design/prototype/staff/Staff.html", page("Staff &amp; teams"));
  write("design/prototype/staff/Old Page.html", page("Old page"));
  write("design/system/Guide.html", page("Guide"));
  write("design/vendor/lib@1.0.0/lib.js", "window.lib = true;\n");
  write("design/vendor/lib@1.0.0/demo.html", page("A library's own demo"));
  write("outside.txt", "not part of the design\n");
  execFileSync("git", ["init", "-q", "-b", "main", repo]);
  git("add", "-A");
  git("commit", "-q", "-m", "The approved design");

  // A design branch: a file that a page loads is changed, a page itself is changed, two pages are
  // new (one of them in an area of its own), and one page is removed.
  git("checkout", "-q", "-b", "design/order-limit");
  appendFileSync(join(repo, "design/prototype/orders/orders-data.js"), "window.items.push('nut');\n");
  appendFileSync(join(repo, "design/prototype/staff/Staff.html"), "<!-- a wider table -->\n");
  write("design/prototype/orders/Order Limit.html", page("Order limit"));
  write("design/prototype/approvals/Approvals.html", page("Approvals"));
  git("rm", "-q", "design/prototype/staff/Old Page.html");
  git("add", "-A");
  git("commit", "-q", "-m", "Approval on receiving");

  // A branch stacked on it.
  git("checkout", "-q", "-b", "design/staff-note");
  write("design/prototype/staff/Staff Note.html", page("Staff note"));
  git("add", "-A");
  git("commit", "-q", "-m", "A note page for Staff");
});

after(() => {
  for (const child of running) child.kill();
  rmSync(temp, { recursive: true, force: true });
});

test("on the default branch the list is the approved design", async () => {
  git("checkout", "-q", "main");
  const viewer = await start(["--port", String(await freePort())]);
  const list = await get(viewer.port, "/");
  assert.equal(list.status, 200);
  assert.match(list.body, /<h1>Project design<\/h1>/);
  assert.match(state(list.body), /The design here is the same as on main: the approved design\./);
  assert.deepEqual(headings(list.body), ["prototype / orders", "prototype / staff", "system"]);
  assert.match(list.body, /Staff &amp; teams/, "a page is listed by its title");
  assert.doesNotMatch(list.body, /library's own demo/, "pages under vendor/ are not listed");
  assert.doesNotMatch(viewer.out(), /In review here/);
});

test("on a branch the list opens on what the branch changes", async () => {
  git("checkout", "-q", "design/order-limit");
  const viewer = await start(["--port", String(await freePort())]);
  assert.match(viewer.out(), /In review here: 5 pages differ from main, listed first in the page list\./);
  const list = await get(viewer.port, "/");
  const found = headings(list.body);
  assert.deepEqual(found.slice(0, 4), ["In review · prototype / approvals", "In review · prototype / orders", "In review · prototype / staff", "The whole design, with this change in it"]);
  assert.match(state(list.body), /In review: 5 pages differ from main, 2 of them new\. What differs is not approved until its pull request is merged\./);

  const inReview = list.body.slice(0, list.body.indexOf("The whole design, with this change in it"));
  assert.match(inReview, /Orders<\/a> <em>changed<\/em>/);
  assert.match(inReview, /What differs: orders-data\.js</, "the changed page names the file that differs");
  assert.match(inReview, /Staff &amp; teams<\/a> <em>changed<\/em>.*?What differs: the page itself</);
  assert.ok(inReview.includes(`href="http://127.0.0.1:${viewer.port}/@before/prototype/orders/Orders.html"`), "the approved copy opens under the machine's other name");
  assert.match(inReview, /Order limit<\/a> <em>new<\/em>/);
  assert.match(inReview, /<s>Old Page\.html<\/s> <em>removed<\/em>/);
  assert.doesNotMatch(inReview, /Guide/, "a page the branch does not touch is not in review");
  assert.doesNotMatch(inReview, /Stock/, "a page that only links to a changed page is not in review");

  // Asked for under the other name, the approved copy opens under this one.
  const other = await get(viewer.port, "/", `127.0.0.1:${viewer.port}`);
  assert.ok(other.body.includes(`href="http://localhost:${viewer.port}/@before/prototype/orders/Orders.html"`));

  // One area alone.
  const area = await get(viewer.port, "/prototype/orders/");
  assert.match(area.body, /<h1>Project design: prototype \/ orders<\/h1>/);
  assert.deepEqual(headings(area.body), ["In review · prototype / orders", "The whole design, with this change in it", "prototype / orders"]);
  // An area whose every page is in review lists them once.
  assert.deepEqual(headings((await get(viewer.port, "/prototype/approvals/")).body), ["In review · prototype / approvals"]);
  const elsewhere = await get(viewer.port, "/system/");
  assert.match(state(elsewhere.body), /Nothing in this folder differs from main\. Other folders of the design do\./);
});

test("the approved copy of a file is read from git", async () => {
  git("checkout", "-q", "design/order-limit");
  const viewer = await start(["--port", String(await freePort())]);
  const now = await get(viewer.port, "/prototype/orders/orders-data.js");
  const approved = await get(viewer.port, "/@before/prototype/orders/orders-data.js");
  assert.equal(now.body, "window.items = ['bolt'];\nwindow.items.push('nut');\n");
  assert.equal(approved.body, "window.items = ['bolt'];\n");
  assert.equal(approved.type, "text/javascript; charset=utf-8");
  assert.equal((await get(viewer.port, "/@before/prototype/staff/Old%20Page.html")).status, 200, "a removed page is still there as approved");
  assert.equal((await get(viewer.port, "/@before/prototype/orders/Order%20Limit.html")).status, 404, "a new page has no approved copy");
  assert.equal((await get(viewer.port, "/@before/..%2foutside.txt")).status, 403, "nothing outside the design folder comes from git either");
});

test("it answers only this machine, and only inside the design folder", async () => {
  git("checkout", "-q", "main");
  const viewer = await start(["--port", String(await freePort())]);
  assert.equal((await get(viewer.port, "/", "example.com")).status, 403, "another host name is refused");
  assert.equal((await get(viewer.port, "/", `[::1]:${viewer.port}`)).status, 200);
  assert.equal((await get(viewer.port, "/..%2foutside.txt")).status, 403);
  assert.equal((await get(viewer.port, "/..%2f..%2f..%2fetc%2fpasswd")).status, 403);
  assert.equal((await get(viewer.port, "/%E0%A4%A")).status, 403, "a broken escape is refused");
  assert.equal((await get(viewer.port, "/prototype/nope.html")).status, 404);
  const jsx = await get(viewer.port, "/vendor/lib@1.0.0/lib.js");
  assert.equal(jsx.status, 200);
  assert.equal(jsx.body, readFileSync(join(repo, "design/vendor/lib@1.0.0/lib.js"), "utf8"));
});

test("it says when the default branch has moved", async () => {
  git("checkout", "-q", "main");
  appendFileSync(join(repo, "design/system/Guide.html"), "<!-- a later approved change -->\n");
  git("commit", "-q", "-am", "A later approved change");
  git("checkout", "-q", "design/order-limit");
  const viewer = await start(["--port", String(await freePort())]);
  const list = await get(viewer.port, "/");
  assert.match(state(list.body), /main has 1 newer design change that this branch does not have\. Merge main into the branch/);
});

test("a stacked change compares with the branch below it", async () => {
  git("checkout", "-q", "design/staff-note");
  const port = await freePort();
  const whole = await start(["--port", String(port)]);
  assert.match(state((await get(whole.port, "/")).body), /In review: 6 pages differ from main, 3 of them new\./);
  const stacked = await start(["--port", String(await freePort()), "--against", "design/order-limit"]);
  const list = await get(stacked.port, "/");
  assert.match(state(list.body), /In review: 1 page differs from design\/order-limit, 1 of them new\./);
  assert.deepEqual(headings(list.body).slice(0, 2), ["In review · prototype / staff", "The whole design, with this change in it"]);
  const named = await start(["--port", String(await freePort())], { env: { DESIGN_AGAINST: "design/order-limit" } });
  assert.match(state((await get(named.port, "/")).body), /1 page differs from design\/order-limit/);
});

test("a page or folder named on the command line opens first, and a busy port moves to the next", async () => {
  git("checkout", "-q", "main");
  const port = await freePort();
  const first = await start(["prototype/staff/Staff.html", "--port", String(port)]);
  assert.equal(first.port, port);
  assert.equal(first.path, "/prototype/staff/Staff.html");
  const second = await start(["--port", String(port), "prototype/orders"]);
  assert.equal(second.port, port + 1, "the second copy takes the next port");
  assert.equal(second.path, "/prototype/orders/");
  const third = await start(["nothing-here"], { env: { DESIGN_PORT: String(port) } });
  assert.equal(third.port, port + 2);
  assert.equal(third.path, "/");
  assert.match(third.err(), /No such page or folder under design\/: nothing-here\. Opening the page list instead\./);
});

test("without git it still lists the pages", async () => {
  git("checkout", "-q", "main");
  const plain = join(temp, "plain");
  cpSync(join(repo, "design"), join(plain, "design"), { recursive: true });
  const viewer = await start(["--port", String(await freePort())], { cwd: plain, env: { GIT_CEILING_DIRECTORIES: temp } });
  const list = await get(viewer.port, "/");
  assert.equal(list.status, 200);
  assert.equal(state(list.body), "");
  assert.deepEqual(headings(list.body), ["prototype / orders", "prototype / staff", "system"]);
  assert.equal((await get(viewer.port, "/@before/prototype/orders/orders-data.js")).status, 404);
});
