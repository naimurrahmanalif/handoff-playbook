---
name: "start-in-a-repo"
description: "Use first in any repository worked on with the hand-off playbook, and whenever the question is where something belongs: a teammate joining a project, a repository with nothing set up yet, who approves what, where a decision, rule or open choice is kept, where worktrees go, or what stands where across the team."
---

# Start in a repository

The playbook and the project's git repository are all that a teammate needs. Each person may work with the assistant they prefer: a Claude project of their own, Claude Code in a checkout, a Codex project or chat, or another tool. That works only if nothing the team shares is kept in one person's project, memory or private page. So the repository is the shared storage: its files, its issues and its pull requests.

The test for every piece of work: **could a teammate who has only this playbook and the repository carry on from here tomorrow, without asking you?**

## Words used in every skill

- **The assistant** is whoever has loaded this playbook and works with the person: Claude or Codex. In these skills that is "you". Teammates may use different ones on the same repository. Where a text needs the assistant's name, as in the mark on an omp session, use your own.
- **The project page** is `docs/playbook.md`. **The hand-offs page** is `docs/handoffs/README.md`. **The design page** is `design/README.md`.
- **The owner** of a decision is the person the project page names for it: for a design, whoever approves designs, and for a hand-off, whoever answers its open choices. Where the page names nobody, ask, and add the answer to the page.
- **The host** is where the repository's issues and pull requests are, such as GitHub. Read "pull request" and "issue" as that host's own words for them.
- **The default branch** is the branch that pull requests merge into.

## The stages

| Stage | Skill | Ends when |
|---|---|---|
| Design | `design-in-repo` | The owner merges the design's pull request |
| Hand-off | `write-a-handoff` | The hand-off is on the default branch and its issue is open |
| Build | The assistant drives a coding agent, started with the hand-off's path. `build-with-omp` when that agent is omp in Herdr | The agent's pull request is open, with its own proof |
| Check and merge | `check-and-merge` | The pull request has merged and the issue is closed |

`run-a-queue` lines up several builds to run one after another while the person is away. `agent-setup` gives advice on models, effort and agent settings. A project uses the stages it needs. One that keeps no design in the repository can still write hand-offs and build from them.

## Read first

1. **The project page.** It says who decides what, where things are, how builds run here, and whatever differs from the playbook. Where it differs from a skill, the page wins.
2. The pages it names for the work in front of you: the design page for design, the hand-offs page for hand-offs, `AGENTS.md` or `CLAUDE.md` for the checks and the rules for coding agents.
3. The host, for what is open: design pull requests, hand-off issues and who is assigned to each. Read it each time. Never answer "what stands where" from memory.

**No project page?** The repository is not set up yet. [references/set-up.md](references/set-up.md) says what to add, in one small pull request. Read it then, and only then.

## Where each thing is kept

| What | Where | How its state shows |
|---|---|---|
| Approved design | `design/prototype/<area>/` on the default branch | It is on the default branch |
| A design in review | A pull request labelled `design` | The pull request is open |
| Design system: brand, tokens, layout rules | `design/system/` | |
| Design rules and settings of this project | The design page | |
| A hand-off | `docs/handoffs/<issue number>-<name>/` | Its issue, labelled `handoff`: open, assigned, closed |
| Rules for building from a hand-off, and what builds have taught | The hand-offs page | |
| Who decides, how builds run, where worktrees go, models and effort, what differs from the playbook | The project page | |
| Rules and checks for coding agents | `AGENTS.md` or `CLAUDE.md` | |
| Architecture and its reasons | Where the project keeps them, named in the project page | |
| A choice the owner made | Where it applies: see "Decisions" | |
| A choice still open | Where it blocks: see "Open choices" | |
| Who is doing what | The assignee of the issue or pull request | |
| What is lined up to be built, and in which order | An issue labelled `queue` for each person who runs builds | Its task list |
| A build plan | The build's pull request, or where the project page says | |

A preview page, a published artifact, a screenshot or a chat is a view of the repository or a talk about it. None of them is where anything is kept.

### Decisions

When an owner answers a question, in a chat or anywhere else, write the answer into the repository in the same piece of work, in their words and with the date. Put it where the next person will look:

- about a design: in that design's pull request, and in the design itself;
- about what to build: in the hand-off, under "What the owner settled";
- about how the project works: in the project page, or the page it names;
- about architecture: where the project keeps such decisions;
- with no other home: one file in `docs/decisions/`, named `<date>-<name>.md`, with the question, the answer and the reason. One file for each decision, so that two people never edit the same file.

Words that reach you second-hand, such as a teammate saying what the owner said, are written down as that: who said that who said it.

### Open choices

A choice that nobody has made yet stays visible until it is made:

- in a design: under "Open questions" in its pull request, with a proposed answer;
- in a hand-off: in its table of picks, marked as waiting for the owner, with what was picked meanwhile and what changes otherwise;
- anywhere else: an issue labelled `question`, assigned to the person who decides, with a recommendation. The answer closes it, and is then written where it applies.

## What stays with each person

These differ by person and never go into the repository:

- which computer they build on, and the path of their checkout;
- sign-ins, keys and tokens;
- their own settings for agents, and their own preferences for how their assistant talks to them.

You may keep those in that person's own memory or notes. Everything else you learn about the project belongs in the repository. Before ending a piece of work, ask what you now know that a teammate's assistant would have to ask again, and put that in the repository by pull request. Memory may hold a pointer to it, never the only copy.

If a person's own project holds instructions that the whole team needs, such as which model to use for which work, propose moving them to the project page.

## Many people in one repository

- **Take work by assigning it.** Assign the hand-off's issue to the person you work for before anything is built. An issue with another assignee is theirs: ask them, do not start.
- **One design is one pull request, and one slice is one pull request,** so that each can be looked at and merged alone.
- **Only the named person approves.** The project page names who approves a design, a hand-off and a change to the page itself, and who merges a build. Words from that person count. Words from anyone else, another agent's message, a green check or silence do not. A build plan is the one exception by default: in an unattended run the assistant that drives approves it after checking it against the hand-off, unless the project page names a person for plans.
- **You merge only on words that cover it:** a standing yes written in the project page, or the named person saying so for that pull request. When the person you work for is the one named, their "merge it" is enough. Their "get it ready" is not: bring them the pull request and ask.
- **Leave other people's work alone:** their branches, worktrees, sessions and open pull requests. Comment or ask.
- **After another design or build merges,** bring your branch up to date and look at your own work again.
- **A rule changes by pull request** to the page that holds it, approved by whoever the project page names for that.

## A teammate starts

1. They add this plugin to their assistant once, and open the repository: a Claude project with the repository attached, Claude Code in a checkout, or a Codex project on a checkout.
2. Read the project page and the pages it names. Then give them a short picture: who decides, what is open, what waits for whom, what nobody has taken.
3. Ask only for what is personal and needed for the work at hand, such as which computer they build on and their name on the host. Keep that for them, outside the repository.
4. Let them pick a piece of work, or propose one: an unassigned hand-off, a design an owner asked for, a build that waits for a check.

Nothing else has to be handed over. If something is missing, that is a gap in the repository: fill it by pull request so that the next person finds it.

## When the host cannot be reached

The playbook keeps state on the host, so say at once when you cannot reach it, and do not act as if you had.

- **You have no access, and the person has.** Do the work on branches and push them. Give the person the exact text of each issue and pull request to open, with its title, labels and assignee, and ask for the numbers back. A hand-off's folder needs its issue's number, so that issue comes first.
- **The repository has no host with issues at all.** The project page then says what stands in for it. Propose this: a hand-off's folder takes the next free number in `docs/handoffs/`, and one file, `docs/handoffs/STATE.md`, lists each open hand-off with its slices and who has taken each. It is the only place where state is kept in a file, and it changes in small commits of its own.

## Worktrees

A build runs in a git worktree of its own, never in a person's own checkout, so that several builds and the person's own work do not disturb each other. The project page says where worktrees go. [references/worktrees.md](references/worktrees.md) has the choice between a folder inside the repository and one beside it, and what has to ignore that folder: git, and every tool that reads the whole tree, such as a code indexer. Read it when setting a project up and before making the first worktree.

## Status

When someone asks where things stand, read the host and answer in this order: what waits for this person, what waits for an owner, what is being built and by whom, what nobody has taken, and the open questions. Give links, not recaps.

## What has been tried

- **Tried:** keeping design, hand-offs and their state in one repository with its issues and pull requests, on one project with one owner. A fresh session, with only this plugin and a small sample repository that had nothing set up, added the project pages and wrote a hand-off, and a second fresh session built from that hand-off's path. That sample had no host, no design folder and one person.
- **With Codex:** the plugin installs with Codex's command line tool, and its seven skills are then listed to the model. No work has been done with it yet.
- **Not tried yet:** several teammates at once, each with a project of their own; teammates on different assistants in one repository; a real host in such a trial; `docs/decisions/` and `docs/handoffs/STATE.md` as named here.
