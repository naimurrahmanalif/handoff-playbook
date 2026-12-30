# Templates

`design/README.md`. It is the fallback for anyone without this skill, so keep every section:

```markdown
# <Project> design

## Open it

`<command>` opens the page list, on port `<port>`. Name a page or a folder after it to open one area alone. `node design/serve.mjs --no-open` prints the address without a browser. People and coding agents may both run it.

## The rules

1. `design/prototype` on `<default branch>` is the approved design. Nothing else is.
2. A design change is a pull request that edits those files in place. It is a preview while it is open.
3. <Owner> approves by merging. Nobody else merges a pull request that changes `design/`. `docs/playbook.md` names who decides what in this project.
4. A hand-off lives in `docs/handoffs/<issue number>-<name>/`, points only at approved design, and is tracked by that issue.
5. `<command>` shows what is checked out.

| Setting | Here |
|---|---|
| Owner and approver | |
| CI | a change only under `design/` or `docs/handoffs/` starts none |
| Libraries | `design/vendor/`: names and versions |
| Tokens | which file leads |
| Rules for sample data | |

The state of a design is read off <host>, not off a folder name:

| State | How you can tell |
|---|---|
| In review | Its pull request is open. |
| Approved, not built | The pull request is merged and its hand-off issue is open. |
| Being built | The issue has an assignee and a linked pull request. |
| Built | The issue was closed by the pull request that built it. |

## Changing the design

1. Branch off `<default branch>` and edit the files in `design/prototype/<area>/` in place. Make no copy and no preview folder: the pull request is the preview.
2. Open every changed page with `<command>` and take a picture of each new or changed screen.
3. Open a pull request labelled `design`. It holds one design, and it changes only `design/` and `docs/handoffs/`. Say what changed and what stays, how to review it (the pages to open, who to view as, where to click, with the pictures), and each open question with a proposed answer.
4. <Owner> merges it, and only then is the design approved. Nothing is built from an open design pull request.
5. When another design merges first, merge `<default branch>` into your branch, open your pages again and compare them with how they were. Two designs can break each other without a conflict in git.

Sample data is invented. No real name, account number or figure from a customer goes into a page, a picture or a hand-off.

## Reviewing a design change

A change is reviewed on its own: one pull request, one design. Check out its branch and run `<command>`. The page list opens on **In review**, the pages the pull request touches, each with what differs and a link to the same page as on `<default branch>`. Below that is the whole design with the change in it, which is what `<default branch>` becomes on merge. "How to review" in the pull request says which pages to open and where to click. For a change stacked on another open pull request, add `--against origin/<the other branch>`.

## Hand-offs and building

A hand-off is what a coding agent builds from, with the repo and nothing else. It lives in `docs/handoffs/<issue number>-<name>/`, holds text and pictures, points only at approved design, and keeps no copy of the prototype. Its issue, titled `Hand-off: <name>` and labelled `handoff`, holds its state.

[`docs/handoffs/README.md`](../docs/handoffs/README.md) has the rules for writing one and for building from one. In short, for a builder: assign the issue to yourself first, start from the path of the hand-off's slice, open the screens with `<command>`, and do not change `design/`. A prototype is intent, not production code: what a screen shows, its rules and its words carry over, and its storage, sample data and file layout do not. Where the design is wrong or silent, ask on the issue with a proposed answer, and the answer arrives as a design change.

## The areas

One row for each folder: where to start, and what it is.

## Editing a page

What an editor has to know: how the pages are built, which files many pages share.

## Known gaps

## History

`design/notes/` holds the notes from before <date>, as written, with a table from old paths to new.
```

The description of a design pull request, labelled `design`:

```markdown
What changed, one line each:
What stays:
How to review: the pages to open and, for each new or changed screen, who to view as and where to click (pictures below)
Alternatives on this branch, if any, and what each proposes:
Open questions, each with a proposed answer:
Hand-off: none yet, or `docs/handoffs/<number>-<name>/` and its issue
```
