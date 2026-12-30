# The project page

`docs/playbook.md` is the one page that every assistant and every teammate read first. Keep it to one screen. It holds who decides, where things are, and what differs here. It does not repeat the playbook.

Leave out a row or a section that has nothing in it yet. Name a role, a team or a person's public handle on the host. Never put a person's computer, path, sign-in or private address in it.

```markdown
# How <project> works

This project works by the hand-off playbook, https://github.com/mainuli/handoff-playbook. This page says who decides here and what differs. Where it differs from the playbook, this page wins.

## Who decides

| What | Who |
|---|---|
| Approves a design, by merging its pull request | |
| Decides on architecture | |
| Approves a hand-off, and answers its open choices | |
| Approves a build plan | |
| Checks a build against its hand-off | |
| Merges a build | |
| Releases, and anything on production | |
| Approves a change to this page | |

## Where things are

| What | Where |
|---|---|
| Design, and its rules | `design/README.md` |
| Hand-offs, and the rules for building from one | `docs/handoffs/README.md` |
| Rules and checks for coding agents | `AGENTS.md` |
| Architecture | |
| Decisions with no other home | `docs/decisions/` |

## How builds run here

- Coding agent: <the one the team uses>, driven by each person's assistant and started with the hand-off's path.
- Runs are unattended. The word "interactive", at any point, makes the agent ask and wait, and "unattended" switches back. What always waits for a person is listed in `docs/handoffs/README.md`.
- Plan first: <never, always, or for which kind of work>.
- Builds at once: <one, or how many, each in its own worktree>.
- Branches: <how they are named>.
- Worktrees: `<folder>/<issue number>-<name>/`. <Ignored by git, and by which tools through which setting.> A new worktree is made ready with <commands>.
- Tools that not everyone has: <such as a code index. What a person with it runs, and that the work goes on without it.>
- Checks before a merge: <the commands, or the page that lists them>.
- Pull requests merge by: <merge commit, squash or rebase>.

## Models and effort

<Only if the team wants the same for everyone: which model and effort for design, hand-offs, planning, building and checking.>

## What differs from the playbook

<One line each, with the reason.>
```

## Filling it in

- **"Approves a build plan."** The playbook's default: a run is unattended, and the assistant that drives approves the plan after checking it against the hand-off. The person who started the run approves it only when they say "interactive" or ask to approve that plan. Leave the row out to keep that. Name a person only if every plan is to wait for them.
- **"Merges a build"** may be a person, or a standing yes for an agent, written out: for example "the assistant of whoever started the build, once every check is green and the check against the hand-off has no Blocker or Fix open".
- **A project that keeps no design in the repository** leaves out the first row of "Who decides", and says under "Where things are" where design comes from, such as "Described in words by <who>, quoted in each hand-off".
- **Second-hand rows.** Where a row rests on one person's account of what another decided, say so in one line under the table until that person has confirmed it.

## When it changes

By pull request, approved by whoever the page names for that. A change to who decides needs that person's own words.
