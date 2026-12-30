# Setting up design in a repo, and moving a design in

What happens once for a project. The rules that hold afterwards are in [the skill](../SKILL.md).

## Set up a new project

Design starts in the repo, so a new project never needs a move. If the project has no repo yet, create it first. If design has to start before a repo can exist, keep this same layout in the design artifact, so that the later move is a plain copy.

1. Read the repo (see "Read the repo first" below).
2. In one pull request add:
   - `design/README.md` from [templates.md](templates.md);
   - `design/system/` and `design/prototype/`, with one folder for each area;
   - `design/vendor/<package>@<version>/` with the library files the pages load and each package's own licence file, and the pages pointing at them by relative path. A line `design/vendor/** -text` in `.gitattributes` keeps git from changing their line ends, which matters when a page checks a file against an integrity hash;
   - the viewer as `design/serve.mjs` (see "The viewer" in [the skill](../SKILL.md)), and a `design` task in the repo's own task runner (`mise run design` where the repo uses mise, and plain `node design/serve.mjs` where there is none);
   - the CI rule from "Read the repo first" below;
   - one line in `CLAUDE.md` or `AGENTS.md` that points at `design/README.md` and says agents may run the design command.
3. The first design then arrives as its own pull request, under the five rules.

## Move a design into its repo

The move is a like-for-like copy. No design change rides in it, not even one already decided, such as a new font. Those come as pull requests afterwards, because the move is checked page by page against the pages as they were.

1. **Save a full copy first**, with a checksum for each file, in a place that does not depend on the old home. Then nothing is lost if the move stops halfway.
2. **Look for real data before anything is copied.** Uploads, screenshots and sample files can hold a customer's real papers. Such a file goes into neither the repo nor the archive. Tell the owner what it is and where the only copy is kept.
3. **Read the repo** (see below).
4. **Sort the files** by comparing checksums: approved; waiting for approval; hand-offs not built yet; everything else (built hand-offs, work in progress, old copies, uploads). List the files that several previews changed, because those will need merging.
5. **Take a baseline.** Open every page in a browser as it is today. For each page record the requests that fail, the script errors, and a count of what it draws: its elements, and the pictures that loaded. The moved pages are compared with this, not with perfection.
6. **Ask the owner only what is theirs**, on cards with a recommendation: how much moves (the default is what is live, with the rest archived); whether designs that were built but never approved go in as approved; anything that reverses an earlier yes of theirs. Everything else takes the defaults in the skill.
7. **Build `design/`** from the approved files. Change paths only: library addresses to `design/vendor/`, and relative paths where a folder moved. A path that a script builds resolves from the page that loads the script, not from the script's own folder. So read the scripts that pages at different depths share, because a check of `src` and `href` in the pages cannot see those paths.
8. **Turn each waiting design into its own open pull request**, laid over the approved files, with its hand-off in the same pull request.
9. **Write the hand-offs not built yet** as folders under `docs/handoffs/`, with the text in parts and the pictures as WebP, and open their issues. If the repo keeps older hand-offs in another folder, move them to `docs/handoffs/` in the same pull request and correct every file that cites them.
10. **Archive the rest** as one zip attached to a release, tagged `design-archive-<date>`. First make sure no workflow starts on a tag or a release. On GitHub each file of a release must be under 2 GiB. A cloud session may not be allowed to create a release. Then prepare the zip with its checksum and ask the owner to create the release and upload it.
11. **Copy the notes as written** into `design/notes/`, under one line that says they predate the move, with a table from old paths to new. Take out anything private first, such as a path on someone's own machine. Correcting every note is a large job with little return.
12. **Write `design/README.md`**, with a short list of known gaps (places where the product is ahead of the design, and designs that went in late) and a list of every edit the move made to a copied file.
13. **Check, then open the pull request.** Open every moved page in a browser again and compare it with the baseline: no new failed request, no new error, and the same counts. Compare the counts and not only the text. In one move a script built picture paths for its own page, two folders deep, and a page one folder deep that loads it lost those pictures. The text was the same, and only the count of elements showed it. The repo's own gates pass as well.
14. **Merge in order.** The move merges first, then each waiting design as the owner approves it. After each merge, look again at the designs still open (see "When several designs are open" in the skill).

## Read the repo first

Projects differ in these, so look before the first change and record the answers in `design/README.md`.

- **Folders that already exist** for documents and hand-offs, and every file that cites them. Hand-offs go to `docs/handoffs/` (see "Layout" in the skill), so list what a move or a rename of the old folder touches: tests, plans, CI rules and comments that name it. Search for the bare folder name too, because a path is not always written with a slash after it.
- **The task runner**, and the tool versions the repo pins. The viewer needs only Node.
- **CI.** What starts on a pull request and on a push to the default branch, and what it costs. Add a path rule so that a change only under `design/` or `docs/handoffs/` starts none of it. In GitHub Actions that is `paths-ignore` on both triggers. Make sure the rule matches those two folders at the top of the repo only, because code can have a folder named `docs` of its own. If a branch rule requires a check, skip inside the jobs with `if` instead: a workflow skipped by a path rule leaves a required check pending, which blocks the merge, while a job skipped by `if` reports success.
- **How the repo merges a pull request:** with a merge commit, a squash or a rebase. It decides what a stacked design costs (see "When several designs are open" in the skill).
- **Checks that scan every tracked file**, such as lint, licence or banned-word audits. Run them over the design before committing it. In one project such a check flagged four files of an old hand-off.
- **What the host can enforce.** If the plan has branch protection and code owners, name the owner for `design/` there. If not, the rule lives in `design/README.md` and in every agent's instructions.
- **What the repo tells agents:** the ports the project reserves, what `CLAUDE.md` or `AGENTS.md` lets agents run, how commits are signed off, and which branches agents use.
- **Token files in the product.** Compare them with the design's, and note in the README which one leads.
