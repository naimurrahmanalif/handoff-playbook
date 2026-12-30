# The hand-offs page

`docs/handoffs/README.md` is the page a coding agent reaches from any hand-off, whichever tool it is. It holds what is the same for every hand-off of the project, so that each hand-off stays short and none of them drifts. It is on the default branch before the first hand-off is written, because every hand-off links it.

A builder has this repository and nothing else. So the page has to stand alone: it never sends a builder to the playbook or to anything outside the repository.

Fill in what is in `<angle brackets>`. Keep the heading "Building from a hand-off" as it is, because every hand-off links it. Keep all nine rules under it, and the paragraph on who drives. Change their wording to fit the project, and take out the parts marked for projects with design in the repository where this one has none.

```markdown
# Hand-offs

A hand-off is what a coding agent builds from, with this repository and nothing else. Each is a folder here, `<issue number>-<name>/`, and its issue holds its state: open, who is building it, and which slices are done.

- Open hand-offs: the open issues labelled `handoff`. One without an assignee is free to take.
- A hand-off holds text and pictures: `README.md` as the brief, one `slice-<n>-<name>.md` for each slice, and `screenshots/` where there are screens. It holds no copy of a prototype, no zip and no status.
- It rests only on what is approved: <approved design, which is what `design/prototype/` holds on `<default branch>`, or> a decision that its owner made and that is written in this repository.
- People who write hand-offs use the `write-a-handoff` skill of the hand-off playbook, https://github.com/mainuli/handoff-playbook. A builder does not need it.

## Building from a hand-off

For a coding agent that was given a path in this folder, and for whoever drives it.

**Who drives decides whose rules on mode win.** When your first message names an assistant as driving, as in "Claude is driving" or "Codex is driving", that assistant started you and follows you. Rules 4 and 5 then win over your own standing instructions on asking, on plans and on what you report. When a person started you directly, their own instructions for agents win on those three, and rules 4 and 5 apply only where those say nothing. Every other rule here is the project's and holds in every run. No mode and no instruction widens what you may do.

1. **What to build.** Given a slice's file, build that slice. Given a hand-off's folder or its `README.md`, build the first slice that its issue does not show as done. One slice is one pull request.
2. **Whose it is.** The issue is assigned to the person who started you. If it is assigned to somebody else, stop and say so. If the hand-off says that picks still wait for their owner, stop and say so: it is not ready to build.
3. **Read** the hand-off's `README.md`, the slice's file, and the files and sections under the slice's "Read". That list is your reading list. Where it names sections of a page, read those and not the whole page. Do not survey the rest of the code unless something does not match what the slice says, and do not read again what a helper has already mapped for you. A code index, where you have one, is a help and never needed: the slice names its files by path.
4. **Plan first** when your first message says so, or when <the project page> says so for this kind of work. Write the plan section by section from the start, not after all the reading. It holds the files to change, how each acceptance point will be checked, and every place where you would depart from the hand-off, with the reason. Write no code until the plan is approved. Unattended, the assistant that drives you approves it once it covers every acceptance point and nothing in it goes against the hand-off. Interactive, the person does<; or: <who> approves every plan>. Put the plan in the pull request. Without a plan, go straight to building.
5. **Two modes, one word each.** Unattended is the default: the person starts the work, leaves, and expects it to run until it is finished. The word "interactive", at any point, switches you to presenting the plan, asking, and waiting for answers. The word "unattended" switches back. The words switch the mode only when they are about how to work, not when they describe the thing being built.
   - **Unattended:** do not stop to ask. Answer a question from the code, the hand-off, the approved plan and the project's conventions. If it stays open, think it through at the highest effort you have, take the option you would recommend, and between close options the one that is easiest to change later. Then go on. If you ask through a form, preselect your recommended answer in every field, and ask no free-text questions. End your report and the pull request with "Decisions made without you": a short summary of the plan, then each decision with the options, your choice and why, and how to change it, with the ones that change what a user sees first.
   - **In both modes:** where the hand-off is wrong, or your choice would go against it<, or against the design>, do not build that part. Ask on the issue with a proposed answer, and go on with the rest. Do not change the hand-off<, and do not change `design/`>.
6. **Work in** <a worktree of your own, `<folder>/<issue number>-<name>/`, on> a branch named `<pattern>`. Commit messages follow <the repository's form>.
7. **Prove it before you open the pull request.** Run <the project's checks, or the page that lists them>. Go through the slice's acceptance points one by one<, and compare each screen with its prototype page, opened with `<command>`>. A point you could not check, such as one on a screen when you have no browser, is listed as not checked with the reason, never as passed.
8. **These always wait for a person,** in both modes and whoever drives: <changing the design, >touching production or shared systems, deleting data, rewriting pushed history, merging, releasing, sending anything outside this repository, adding spending, an outside service or new access, and departing from an approved plan in a way its approver would want to know first. Name what you left, and go on with other work.
9. **The pull request** names the issue and the slice, and the one for the last slice says `Closes #<number>`. Its description has: what changed, each acceptance point with its result and how it was checked, the decisions made without you, anything built that the hand-off did not ask for, and what is left for a person. If you cannot reach the host, give that text to the person who started you.

## When texts disagree

<A plan that the hand-off's owner approved wins over the hand-off. A plan that an assistant approved settles only what the hand-off leaves open, because an assistant does not approve a plan that goes against it. The hand-off's text wins over a prototype. Or this project's own order.>

<With design in the repository:> A prototype is authority on what a screen shows, its order, its rules and its words. It is not authority on how it is built: not its storage, its sample data or its file layout.

## What builds have taught

Added by whoever checks a build, after it merges, in a small pull request of its own: what an agent had to search for or ask, and what the check found that a hand-off could have prevented. Every later hand-off starts from this list.

<One line each.>
```

## What to settle when adding it

- The checks an agent runs, and where they are listed.
- The branch pattern, the worktree folder and the form of commit messages. The project page has them, and rule 6 repeats them for the builder.
- Which text wins when a plan, a hand-off and a prototype disagree. Ask whoever approves plans, and write their answer in.
- Whether older hand-offs exist in another form. Leave them as they are and say so on the page.
