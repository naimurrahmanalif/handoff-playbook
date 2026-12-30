---
name: "design-in-repo"
description: "Use for design work in a repository that keeps its design under design/, or that should: set up design in a repository, move a design into it, change, preview, review or approve a design, or report where each design stands."
---

# Design in the repo

One way of managing design for every project. The design lives in the project's git repository, beside the code. Git and the issue tracker carry every state, so no folder, field or sheet has to be kept in step by hand, and every teammate sees the same design whichever tool they work from.

## The five rules

1. `design/prototype` on the default branch is the approved design. It is the master, and there is no second copy.
2. A design change is a pull request that edits those files in place. While it is open, it is the preview.
3. The owner approves by merging. The master is up to date in the same step.
4. A hand-off is text and pictures in the repo. It points only at approved design and is tracked by one issue, whose number is the hand-off's number.
5. One command opens whatever is checked out. The default branch shows the approved design, and a pull request's branch shows that preview.

Each area has its own folder, `design/prototype/<area>/`, and that folder is the area's prototype. On the default branch it is the area's approved design, and the area's preview is the pull request that edits it. All the area folders together are the master. What does not exist is a second copy: no preview or approved folder inside an area, and no master beside the areas. To look at one area alone, name its folder: `node design/serve.mjs prototype/<area>/`.

The owner is whoever approves designs in this repository. The project page, `docs/playbook.md`, names them, and so does `design/README.md`. Where neither names anybody, ask who approves the design, and add it there by pull request. On a host other than GitHub, read "pull request" and "issue" as that host's own words for them.

## Start with the design page

Every project that keeps its design this way has `design/README.md` in its repo. It holds the five rules, the settings that differ between projects (owner, the command, the port, known gaps), and this skill in short: how to change the design, how to review a change, and where hand-offs and the rules for building are. Read it before any design work, and go by it where it differs from this skill.

That page is the fallback. Not every agent that works in a project has this skill, because a teammate may use another tool, and those agents have only that page. So it has to stand on its own: whatever a person or an agent must know to stay within the rules is on it. This skill adds the reasons, the finer practice (the ready list, QA, status) and what happens once for a project (setting it up, moving a design in).

- No `design/` folder and no design yet: see "Set up a new project" in [references/setup-and-move.md](references/setup-and-move.md).
- No `design/` folder and a design that lives somewhere else, such as a design kept in an assistant's chat or page: the project has not moved yet. Keep working where the design lives, and say once that the project's design is not in its repo yet. Start a move only when the owner asks for it, then see "Move a design into its repo" in the same page.
- A project with a loop skill of its own follows that skill until its design has moved. The move replaces where things live: a tracker sheet becomes pull requests and issues, and a zip package becomes a hand-off folder. That project's rules about content go into its `design/README.md`.

The steps after the design are skills of their own: `write-a-handoff`, then a build by any coding agent (`build-with-omp` when you are to run omp), and `check-and-merge`. `start-in-a-repo` says where everything a team shares is kept.

## Why it is shaped this way

These are lessons from the first design that moved into its repo, with the numbers measured there. Use them to judge a case this skill does not cover.

- Folders for states fork without anyone seeing it. One approved page had four different preview copies, and two previews had changed the same five files. As branches, git settles three of those files by itself and shows the three blocks that clash in the other two. As folders, nothing showed it.
- Features were built from previews that were never approved, so the approved design fell behind the product. That is why building starts at the merge.
- A separate master copy has to be rebuilt and checked for drift. One tree cannot fall behind itself.
- In a large design a change is hard to find among everything else. That is why the page list opens on what a branch changes, and the pull request says where to look.
- Hand-off folders were 229 MB of a 321 MB design, nearly all pictures and copies of the prototype. With the prototype in the repo, a hand-off needs neither a copy nor a zip.
- Moving everything would have added 254 MB to a 65 MB repository. What was live came to about 35 MB.
- A design-only pull request cost about 175 runner-minutes of CI. Design changes must not start it.
- Agent sandboxes block the CDN that the pages loaded their libraries from. Committed libraries open anywhere.
- GitHub could not enforce an approver on that project's plan. Do not build a process on enforcement the project does not have.

## Layout

```
design/
  README.md      the rules and this project's settings, on one page
  system/        the design system's guides: brand, tokens, layout rules
  prototype/     the approved design: all the area folders together are the master
    <area>/      one folder for each area, with one copy of each file
  vendor/        the libraries the pages load, each in <package>@<version>/ with its licence
  notes/         only after a move: the history from before it, as written
  serve.mjs      the viewer script behind the one command
docs/handoffs/<issue number>-<name>/     one folder for each hand-off
```

Hand-offs live in `docs/handoffs/` in every project, so that a hand-off's number leads to the same place everywhere. A repo that kept hand-offs in another folder moves them there when it takes up this way of working, the built ones included, so that there is one place and not two. Where that other folder is the repo's own documents folder under another name, rename the whole folder to `docs` (from `_docs`, for example) instead of splitting it.

Code that prototype pages load by relative path, such as a shared shell, stays where the pages expect it. Moving it for tidiness changes a path in every page.

## What holds for every agent

- Never merge a pull request that changes `design/` unless the owner said so in words for that pull request ("approve it", "merge it"). Praise is not approval. When merging on the owner's words, note in the pull request that the owner approved it and when.
- Never build from an open design pull request. A coding agent starts when the design has merged and its hand-off issue exists.
- A design pull request changes only `design/` and `docs/handoffs/`, so it starts no CI and the owner's merge approves design and nothing else.
- A build's pull request does not change `design/`. If building shows that the design is wrong or silent, raise it on the hand-off issue as a question with a proposed answer. The answer arrives as a design change.
- Keep no state in a folder name or a file: no `preview/`, no `approved/`, no status line in a hand-off. The pull request and the issue already say it.
- The repo is the source. An artifact, a hosted preview link or a screenshot is a view made from a branch. Change the files in the repo, never the view.
- One design is one pull request, and one pull request is one design. A change to Orders and a change to Billing are two pull requests, so that each is looked at, discussed and merged alone. One design that needs files in several areas stays one pull request, because half of it merged would leave the master inconsistent. Two designs that change the same file are two pull requests, and git shows where they clash. When the default branch has moved under an open design and the two clash, merge the default branch into the design's branch, and show the owner the pages the clash touched before the merge. Not every clash is one that git reports: see "When several designs are open".
- System first. A new or changed token or component goes into `design/system` and the shared parts in the same pull request as the first screen that uses it, not after.
- Change only what was asked. Say in the pull request what changed and what stays.
- Settle nothing undecided by a guess. Write it as an open question with a proposed answer, in the pull request or in the hand-off.
- Sample data is invented. No real name, account number or figure from a customer goes into a screen, a hand-off, a seed or a test.
- Before asking for a look, open every changed page from the branch with the command, in each theme and at phone width where the project has them, and attach the pictures to the pull request.
- Where the built product and the design disagree, find which decision is newer (commit dates against the design's own log). The newer one stands, and the other is brought in line by a pull request. Ask the owner when it is not clear.
- Keep replies short: what changed, what is open, what waits on the owner. Links, not recaps.

## The loop

Any wording that means the same counts.

| The owner says | What it means here |
|---|---|
| Status | Say what waits on the owner first: open design pull requests, then builds waiting to be accepted. Then the open hand-off issues, with or without an assignee. Read the host, not memory. |
| Design X, Iterate X | Restate the changes, one line each, and what stays. Branch off the default branch and edit the approved files in place. Open the pull request early and add to it. One round of changes is one push, and the pull request's description is brought up to date with what changed since the last look. |
| Review X | Check out the branch and open what the viewer lists under In review, each page beside its approved copy (see "Reviewing a design change"). Check the pull request against the ready list below and report line by line, naming each page. |
| Approve X | The owner merges, or says so and the agent merges on those words. The design is now approved, and the master holds it. |
| Hand off X | Use `write-a-handoff`. The issue comes first, because its number names the folder `docs/handoffs/<number>-<name>/`. It can ride in the design's pull request, which is the simple case, or follow in its own once the design has merged. |
| Build X | A coding agent, any one, is given the path of the hand-off's slice. Whoever takes it assigns the issue to themselves first, so that two people never build the same hand-off. The build's pull request names the issue, and the one for the last slice says `Closes #<number>`. |
| QA X | Use `check-and-merge`: the build against its hand-off, each screen against its prototype page and each acceptance point, reported as one table of Blockers, Fixes and Notes. |
| Accept X | Only with no Blocker or Fix open. The build's pull request merges under the repo's own review rules, and the merge closes the issue. |
| Change X | Answer with the impact first: which screens, and whether built work is affected. A change after approval is a new design pull request. If its hand-off is not built yet, update the hand-off in the same pull request. If it is built, write a new hand-off, with a new issue, that lists only what changed. |

How each state reads, with nothing to maintain:

| State | How it reads | Who acts next |
|---|---|---|
| In review | The design's pull request is open | The owner looks, then merges or asks for changes |
| Approved, not built | Merged, and the hand-off issue is open with no assignee | Anyone on the team may take it |
| Being built | The issue has an assignee, and a linked pull request once there is one | That person and their agent |
| Built | The issue was closed by the pull request that built it | Nobody |

A design pull request carries the label `design` and a hand-off issue the label `handoff`, so that Status is two list calls. The labels say what a thing is, never what state it is in.

An issue opened before its design has merged says so in its first line and names the pull request. The hand-off's files reach the default branch only with the merge, so until then there is nothing to build from.

### The ready list

A design is ready for approval when:

1. Every screen and state is drawn, or written out in words and listed as not drawn.
2. Each screen holds at phone width and in each theme the project has.
3. The copy is final: labels, messages, empty and error text.
4. Every field has a type, its validation and the place its value comes from.
5. Who can see and do what is stated for each role.
6. Every button and link does something specified, or is marked out of scope.
7. The sample data adds up and is invented.
8. Only design-system parts are used. Anything new went into the system first.
9. Every open question has a proposed answer in front of the owner.

## Reviewing a design change

A change is reviewed on its own. Nobody should have to find it inside the whole design, and the larger the design, the more that matters. Three things give a review its focus.

- **The pull request holds one design.** Its diff is that change and nothing else, which is why two changes in two areas are two pull requests.
- **The viewer opens on what changed.** On a branch, the page list has two parts. First **In review**: only the pages the branch touches, area by area, each marked new or changed, with the files that differ in it and a link to the same page as it is on the default branch, for before and after. A page is in review when it is new, when it differs itself, or when a file it loads differs. A link to a changed page does not put a page there. Then **The whole design, with this change in it**: every page, which is what the default branch becomes when the pull request merges. One checkout gives both views. The approved copy of a page is read from git, so no second copy of the design exists on disk.
- **The pull request says where to look.** A change inside a large page cannot be found from a list of pages. Under "How to review", the description names the pages to open and, for each new or changed screen, who to view as and where to click, with a picture of each.

What follows from that:

- To review one area, name its folder: `node design/serve.mjs prototype/<area>/`. The list then holds that area's pages in review, and the area as it would be after the merge.
- Alternatives and suggestions are pages on the branch, named under "How to review" with what each one proposes. Only what the owner chose merges. The others are taken out before the merge, unless the owner wants a comparison kept.
- When the default branch has moved, the list says so: the second part is then not yet what merging would leave. Merge the default branch into the branch and look again.
- A change stacked on another open pull request compares with that one: `node design/serve.mjs --against origin/<the other branch>`.
- An agent that reviews opens each page under In review beside its approved copy, follows "How to review", and reports page by page against the ready list.

To look without a checkout, the owner reads the pictures in the pull request. In a thread or chat of your own, render the changed pages from the branch and attach the pictures. When the owner wants to click through, publish the branch's pages as a private page named after the pull request, where your tools can make one, and say which commit it shows. If the project has a hosted preview for each pull request, link it.

## When several designs are open

Open designs reach the default branch one after another, and each merge changes what the others stand on.

- **After each merge, look again at every design still open.** Merge the default branch into its branch, open its pages and compare them with how they were before. Git reports a clash only where two designs changed the same lines. Two designs can also break each other through a file that one of them loads, and that shows only once both are on the default branch. For example, one design changed a shared data file to call a function that another design's own copy of a script lacked. Each opened without fault on its own branch, and three pages stopped with a script error when both had merged.
- **A design that builds on another open design** is a pull request on top of that one's branch, and the lower one merges first. A move makes several of these at once, because every waiting design sits on the move's branch.
- **Know how the repo merges before stacking.** After a merge commit, the stacked branch merges with the default branch cleanly. After a squash or a rebase, the default branch holds the lower design as new commits, and the stacked branch conflicts with it in every file that the stacked design changed. Those conflicts are the same change met twice, so the stacked branch's side is the right one. Where nothing else has merged since, `git merge -X ours <default branch>` on the stacked branch takes it. Then read `git diff <default branch>`, which must show the stacked design's own change and nothing else. Where another design has merged in between and changed one of the same files, do not use it, because it would drop that design's lines without a word. Merge plainly, settle each file by the side that changed it, and show the owner the pages a real clash touched.

## Hand-offs

The `write-a-handoff` skill says how to write one. What the design side has to know: a hand-off lives in `docs/handoffs/<issue number>-<name>/`, points only at approved design, holds no copy of the prototype, and its issue holds its state. It can ride in the design's pull request or follow in its own.

## The viewer

`assets/serve.mjs`, in this skill's folder, is the viewer for every project. Copy it to `design/serve.mjs` and set the three lines under "The project's settings" at its top: the project's name, its first port and its default branch. Change nothing else in it, so that a newer viewer can replace the file whole. It needs Node, with no packages and no build. With git it also shows what a branch changes.

Every project's viewer takes the same command line, so people and agents move between projects without relearning it:

```
node design/serve.mjs [page or folder] [--port N] [--no-open] [--against REF]
```

- It is a plain file server that answers only this machine. The pages name everything they load by relative path, so any other static file server shows the same pages, without the list.
- A folder always shows its list of pages, found on disk, so nobody keeps a page list by hand.
- On the default branch the list is the approved design. On another branch it opens on what the branch changes (see "Reviewing a design change"), and each file as it is on the default branch is served from git under `/@before/`.
- When its port is busy it takes the next free one, so two checkouts can be open at once. `DESIGN_PORT` and `DESIGN_AGAINST` set the port and the branch to compare with from the environment.
- It opens a browser unless `--no-open` is passed or `CI` is set. An agent passes `--no-open` and reads the address it prints.

When `assets/serve.mjs` is newer than a project's `design/serve.mjs`, the project gets the newer file in a pull request of its own, with its three settings carried over.

## Once for each project

[references/setup-and-move.md](references/setup-and-move.md) holds what happens once: setting up design in a new project, moving a design that lives somewhere else into its repo, and what to read in a repo before the first change. [references/templates.md](references/templates.md) holds the template for `design/README.md` and for a design pull request's description. Read them when one of those is the work, not before.

## Changing this skill

- The skill and the viewer have one source, the repository this plugin comes from. A copy saved elsewhere goes stale.
- A lesson from one project that would help others belongs there, told without the project's name. A setting, a rule or the history of one project belongs in that project's repo, starting at its `design/README.md`.
- The template for `design/README.md` repeats the core of this skill on purpose, because that page is the fallback. When that core changes here, each project's page gets the same change in a pull request of its own, as with the viewer.

## What has been tried

- **Tried:** the viewer, by the tests in this plugin's repository and in a browser on a real design of 51 pages. A move into a repo, with three waiting designs after it. The CI rule: design-only pull requests and their merges started no workflow. Lossless WebP. A stacked branch, after a squash and after a merge commit.
- **Not tried yet:** an archive attached to a release, an artifact published from a branch, and a second project's move.
