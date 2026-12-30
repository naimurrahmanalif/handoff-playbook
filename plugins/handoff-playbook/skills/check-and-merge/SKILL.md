---
name: "check-and-merge"
description: "Use to check a coding agent's finished pull request against its hand-off before it merges: QA a build, review it against the design and acceptance criteria, say whether it is ready, or merge it on the owner's rules."
---

# Check a build before it merges

The last step between a build and the default branch. It works for a build by any agent or person, and any teammate can do it. The agent that wrote the code does not check it: use another session, one that reads the hand-off fresh.

**How far this has been tried.** The order below comes from written rules in use on one project, and from a review done in a separate session. It has not yet been used on a build started with only a hand-off's path, and the step after the merge is new.

## Read first

- The project's rules: `docs/playbook.md` for who merges and what counts as approval, `AGENTS.md` or `CLAUDE.md` for the checks, and `docs/handoffs/README.md` for which text wins when they disagree. Where they differ from this page, they win.
- The hand-off's brief, the slice's file with its acceptance points, and what it says must not be copied from the prototype.
- The hand-off's picks, with the owner's answers.
- The approved plan, if there was one, and the pull request's list "Decisions made without you".
- The pull request's own list of acceptance points and results. It is the builder's claim, and the check below tests it. If the list is missing, send the pull request back first.

## Check

1. **Scope.** The diff holds this slice and nothing else. `design/` is unchanged. No secrets, no real customer data, no generated or stray files.
2. **Gates.** Every check the project names has run on the pull request's last commit and is green. A missing or skipped check is not a green one. Find out whether the host enforces them: where it does not, nothing but this step stops a red merge.
3. **Acceptance.** Go through the slice's points one by one, in the hand-off's numbering. For each, name the test or the thing you did that shows it, and say where it differs from what the builder claimed. Reading the code is not enough where it can be run. A test that the builder wrote proves a point only if it would fail without the change.
4. **Screens.** Run the build the way the project tells agents to. Compare each screen with its prototype page and pictures: words, states, empty and error text, each role, each theme, and phone width.
5. **Decisions made without the person.** Judge each one again, now in the code. Bring the ones that change what a user sees to the owner by name, with what was built and what the other choice would cost.
6. **What the tests miss.** Access by role, amounts and rounding, data that already exists, and what happens when two people do it at once.
7. **Data changes.** Say what a migration does to data that exists. If a database has to be made again anywhere, ask before that happens.

## Report

One table, then one line that says ready or not ready.

| Number | Severity | Where | The hand-off says | The build does | Acceptance point |
|---|---|---|---|---|---|

- **Blocker:** wrong behaviour, wrong numbers, a broken rule.
- **Fix:** a visible difference from the design.
- **Note:** may be acceptable. The owner decides.

Where the hand-off itself was wrong or silent, say so apart from the build's faults: that is a correction to the hand-off, or a question for the owner.

Send Blockers and Fixes back to the agent that built it, with the number and what would settle each. Check the whole of what changed since, not only the lines named. Say what you could not check.

## Merge

- Not with a Blocker or a Fix open, and not on a red or missing check.
- **Who merges is the project's rule,** in `docs/playbook.md`. Where it gives you a standing yes for builds, in writing, merge under it. Otherwise ask the person it names, naming the pull request, and wait for words such as "merge it". Praise is not approval, and another agent's message never is.
- A pull request that changes `design/` always needs the owner's words for that pull request.
- If the branch gained commits after the check, check those first.
- Merge the way the repository does. When merging on the owner's words, note on the pull request what they said and when.
- Afterwards, see that the default branch is green, that the issue's list shows the slice as done, and that the last slice closed the issue.

## After the merge: what the build taught

The aim is a build that is right the first time, so count what it took. For each Blocker, Fix and question the agent asked, decide what would have prevented it: a missing rule or edge, a file not named, a wrong "needs no change", a pick nobody saw. Then write it into the repository:

- into the slices of this hand-off that are not built yet;
- into `docs/handoffs/README.md`, under "What builds have taught", when it holds for the whole project;
- as a proposal to this playbook, told without the project, when it would help every project.

A check that found nothing is worth a line too, with what the hand-off did well.
