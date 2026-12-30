#!/usr/bin/env node
// Fails when something private is in the files git tracks here, or in the commits.
//
//   node scripts/check-private.mjs [--history] [--require-words]
//
//   --history         also reads every commit's message, author and committer
//   --require-words   fails when there is no list of private names
//
// The names are one on each line, and a line that starts with # is a comment. They come from the first
// of these that exists: the environment variable PRIVATE_WORDS (the lines themselves), the file named
// by PRIVATE_WORDS_FILE, the file .private-words here (git ignores it), or the file
// ~/.config/handoff-playbook/private-words. The list is never committed and never printed: a public
// list of private names would publish them. A finding gives the place and the line's number in the list.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
const top = git("rev-parse", "--show-toplevel").trim();
const options = new Set(process.argv.slice(2));

// The public accounts and addresses that the files may name.
const GITHUB_OWNERS = new Set(["mainuli", "can1357", "herdrdev", "colbymchenry"]);
// Not addresses of people: example domains, the hosts' no-reply addresses, and a package with its version.
const NOT_A_PERSON = /@(example\.(com|org|net|invalid)|users\.noreply\.github\.com|\d[\w.-]*)$|^noreply@/i;

const PATTERNS = [
  ["a home folder", /(?:\/(?:Users|home)\/|[A-Z]:\\Users\\)[\w.-]+/g],
  ["an e-mail address", /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (hit) => NOT_A_PERSON.test(hit)],
  ["a private Claude link", /claude\.ai\/(?:code|chat|project|artifact|share|public)\/[\w-]+/g],
  ["a Claude id", /\b(?:cmsg|chan|cse|session|env|user|org)_0\w{12,}/g],
  ["an id", /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi],
  ["a GitHub account that is not on the list", /github\.com\/([\w.<>-]+)/g, (hit) => GITHUB_OWNERS.has(hit.split("/")[1])],
  ["a network address", /\b(?:\d{1,3}\.){3}\d{1,3}\b/g, (hit) => hit === "127.0.0.1" || hit === "0.0.0.0"],
  ["a key", /\b(?:gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AKIA[0-9A-Z]{16}|xox[abprs]-[\w-]{10,})|-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
];

const listFiles = [process.env.PRIVATE_WORDS_FILE, join(top, ".private-words"), join(homedir(), ".config", "handoff-playbook", "private-words")];
const listFile = listFiles.find((file) => file && existsSync(file));
const listed = process.env.PRIVATE_WORDS || (listFile ? readFileSync(listFile, "utf8") : "");
const words = listed
  .split(/\r?\n/)
  .map((line, index) => ({ line: index + 1, word: line.trim() }))
  .filter(({ word }) => word && !word.startsWith("#"))
  .map(({ line, word }) => {
    // Letters and digits only at the edges matter, and a space also stands for "-", "_", "." or nothing.
    const body = word.split(/[\s._-]+/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s._-]*");
    return { line, find: new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, "iu") };
  });

const findings = [];
function look(place, text) {
  for (const [what, pattern, allowed] of PATTERNS) {
    for (const [hit] of text.matchAll(pattern)) if (!allowed?.(hit)) findings.push(`${place}: ${what}`);
  }
  for (const { line, find } of words) if (find.test(text)) findings.push(`${place}: the private name on line ${line} of the list`);
}

const files = git("-C", top, "ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0").filter(Boolean);
for (const file of files) {
  if (!existsSync(join(top, file))) continue; // deleted, not yet committed
  look(`the name of ${file}`, file);
  const bytes = readFileSync(join(top, file));
  if (bytes.includes(0)) {
    findings.push(`${file}: not text, so this check cannot read it`);
    continue;
  }
  bytes.toString("utf8").split("\n").forEach((text, index) => look(`${file}:${index + 1}`, text));
}

if (options.has("--history")) {
  for (const entry of git("-C", top, "log", "--all", "--format=%h%x01%an%x01%ae%x01%cn%x01%ce%x01%B%x00").split("\0")) {
    const [commit, ...parts] = entry.trim().split("\x01");
    // An author's own public name is theirs to use, so only the addresses and the message are read.
    if (commit) look(`commit ${commit}`, [parts[1], parts[3], parts[4]].join("\n"));
  }
}

if (!words.length) {
  const text = "No list of private names (PRIVATE_WORDS, PRIVATE_WORDS_FILE or .private-words), so only the general patterns were checked.";
  if (options.has("--require-words")) findings.push(text);
  else console.log(text);
}
if (findings.length) {
  console.error([...new Set(findings)].join("\n"));
  console.error("\nTake these out before anything is pushed.");
  process.exit(1);
}
console.log(`Nothing private found in ${files.length} files${options.has("--history") ? " and the commits" : ""}.`);
