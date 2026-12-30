---
name: "write-a-handoff"
description: "Use to write, split, review or correct a hand-off: the text in docs/handoffs/ that a coding agent builds from, with its issue, slices, files to touch, acceptance points and picks. For work from an approved design, and for work with no screens, such as an architecture, server or data decision. Also for setting up docs/handoffs/ in a repository."
---

# Write a hand-off

A hand-off is what a coding agent builds from, with the repository and nothing else. The aim is a correct build in one go. So a hand-off is judged by one question: can an agent that never saw the conversation build the right thing from it, without asking and without reading the whole codebase first?

## The rule: the path is enough

A hand-off lives in the repository's `docs/handoffs/` folder, on the default branch. A coding agent is started with the path of a slice and the way to run, such as plan first, and with nothing else. Whatever the agent needs beyond that is in the folder or named by it: the slices and their order, the files to touch, the sections to read, the settled choices, and how the agent proves that it is done.

- If a launch message has to explain something, the hand-off is not finished. Put it in the hand-off.
- It works for any coding agent and for a person, so it is plain Markdown. It holds no command of one agent, and no link to a private conversation or page.
- It needs no tool that the builder may lack. Name files and symbols by path, so that a builder with no code index finds them, and one with an index needs no search.
- It is merged before anyone builds. An agent starts from a fresh branch off the default branch, and a hand-off that is only on another branch is not there.

The hand-offs page, `docs/handoffs/README.md`, wins where it differs from this skill. It holds the rules for building that are the same for every hand-off, so that each hand-off only links them. If the repository has none, add it first, in a small pull request of its own or with the project's set-up, from [references/handoffs-page.md](references/handoffs-page.md).

## Two kinds of hand-off

- **From a design.** The work changes what a user sees. The source is the approved design, which is what `design/prototype/` holds on the default branch. The hand-off may ride in the design's own pull request, so that one merge approves both.
- **With no screens.** The work is an architecture, server, data or infrastructure change. The source is a decision that its owner made, written in the repository: where the project keeps such decisions, or in the hand-off under "What the owner settled". There is no prototype to compare with, so the hand-off says what must not change, how the change goes live and how it is undone, and every acceptance point is a test or a command.

A project that keeps no design in the repository writes the first kind from the owner's words, quoted with their date, and says so under "Written against".

A hand-off rests only on what is approved. Whoever the project page, `docs/playbook.md`, names for it approves the hand-off by merging its pull request.

## Before writing

1. **The source is approved:** the design has merged, or the decision is made and written down.
2. **Settle the open choices first.** List every choice that the source leaves open. Sort them:
   - **The owner's:** a choice that changes what a user sees, who may do what, how money, records or stored data behave, or what other systems rely on. Ask the owner, each with a recommendation, before writing.
   - **Yours:** everything else. Decide, and write each down as a pick.

   If the owner cannot be reached now, write their choices as picks too, marked as waiting for them, and put them first. The hand-off is then not ready to build: its brief and its issue say which picks wait, and the builder's rules stop a build until they are answered. A choice left open stops the build later, or gets guessed.
3. **Read the code that the build will touch,** at the commit you name in the hand-off. Write what is there today and what is missing.
4. **Check every "this needs no change".** Read what calls that code before saying it. A wrong one costs more than a missing one, because the agent trusts it.
5. **Find what exists already.** Name the component, rule or service to extend, so that the agent does not build a second one.

## Cut it into slices

- **One slice is one plan and one pull request.** It leaves the default branch working, and somebody can check it alone.
- **Small enough for one session.** An agent that has to read for an hour fills its context before it writes. Measured once: a hand-off that asked for server and web in one go filled the context of a planning session with only early notes written, and the agent then read the same files again.
- Cut server and screens apart when each is a real piece of work. Put a move of existing code, with no change on screen, in a slice of its own and first.
- As a rule of thumb, not a measured one: when a slice's reading list passes about ten files, or the slice changes more than two layers of the system, cut it again.
- Say which slices depend on which, and which can run at the same time, so that two teammates can take two of them.

## What it holds

A folder `docs/handoffs/<issue number>-<name>/`:

- **`README.md`**, the brief: what every slice needs, and the slices in order with a link to each.
- **`slice-<n>-<name>.md`**, one for each slice, so that its path starts that slice. Its first line says to read the `README.md` beside it first. A hand-off with one slice needs only the `README.md`.
- A file for a topic that several slices share, such as the data model, when the brief would get too long. Each slice names the ones it needs.
- **`screenshots/`**, where there are screens to show, as lossless WebP. Whoever writes the hand-off can make them with Pillow: `Image.open(p).save(q, 'WEBP', lossless=True, quality=100, method=4)`. Work with no screens has no pictures.

[references/template.md](references/template.md) has both files as skeletons, with the parts for each kind of hand-off marked, and says how a hand-off with one slice is laid out. Copy them and fill them in. Leave out a heading that has nothing under it.

**The brief** answers, once for all slices:

| Part | What it says |
|---|---|
| What this is | Two or three sentences: what changes, and for whom |
| How to build this | The link to the rules for building, and anything that differs for this hand-off |
| Slices | In order, one line each, what each depends on, and the link |
| Written against | The commit of the default branch at which the code was read, and the source: the design's folder and command, or the decision |
| What the owner settled | Each answer in their words, with the date |
| Today and what is missing | From the code, with paths |
| The rules | Each rule once, numbered, with its edges: equal to the limit, empty, zero, twice, too late, by the wrong person |
| Life of a record | What moves a stored thing from one state to the next, and who may. The states of a screen go under the slice's "Screens" |
| Access | Each role: what it sees, what it may do, what it gets when it may not |
| Data and contracts | New and changed fields, and what happens to data that exists |
| What must not change | With no screens: the behaviour, contracts and data that callers rely on, each with how it is checked |
| Moving over, and going back | With no screens: the order in which the change goes live, and how it is undone |
| Limits | With no screens: load, size, time or cost to hold, with the number and how it is measured |
| Words | Labels, messages, empty text and refusals, exactly |
| Do not copy | What in the prototype is scaffolding |
| Picks | Every choice made without the owner, and which of them still wait for the owner |

**Each slice** answers:

| Part | What it says |
|---|---|
| What this slice does | And what it leaves for later slices |
| Files to touch | By kind, see below, and the names that later work relies on |
| Read | The files and the sections, by name, and nothing wider |
| Screens | Each screen of this slice and each state of it, with its prototype page and picture |
| Acceptance | One numbered point for each rule, with how it is checked |
| Proof | What the pull request has to show, beyond the project's usual checks |

### How to build this

The rules for building hold for every hand-off, so they stand once in the hand-offs page, under "Building from a hand-off": what to build when given a path, what to read, when to plan, how to work unattended and decide where the hand-off is silent, how to prove the work, what always waits for a person, and what the pull request says. The brief links that section. An agent that follows the path reaches them in two steps: the slice names the brief, and the brief names the rules.

Before the first hand-off of a project, check that the section is there and complete. Before every hand-off, check that the link opens.

The hand-off says only what differs for it: for example that a plan comes first for this one, or that a slice needs something installed.

Those rules also say whose rules on mode win. When an assistant, Claude or Codex, drives the run, the project's do. When a person starts the agent themselves, that person's own setup does. Either way the hand-off is the same, and so are the project's checks and what always waits for a person.

### Files to touch

For each slice, a short list by kind: server, database, contracts, web or app, tests, demo data. Name the file, or the folder and the file to follow as an example. Say when a file is new.

Then the reading list: **the sections** of the architecture page that matter, by name. Never "read the architecture page". In one measured run, reading such a page whole was the largest single item, about a fifth of everything the agent read.

### Acceptance

One point for each rule, numbered, and written so that two people would agree whether it holds. Beside each, how it is checked: a test to write, a command to run and what it prints, or what to do on the screen and what must then be seen. Prefer a check that the agent can run. A point that only a person at a screen can check is fine, and the agent then lists it as not checked.

- Weak: "Large orders need approval."
- Strong: "A3. An order at exactly the limit is placed at once. One unit above it waits for the approver, and stock does not change. Check: a service test for both amounts."

Cover the refusals and the roles that may not, and not only the way that works. The agent goes through these points one by one before it opens its pull request, and the person who checks the build goes through the same points again. So they are the hand-off's contract, at both ends.

### Picks

A table: number, the choice, what you picked, why, what changes if it is chosen otherwise, and whether it waits for the owner. In the text, mark each place that rests on one. The owner reads this table before anything else, so put first the picks that wait for them, then what they are most likely to change. A pick that the owner confirms or changes moves to "What the owner settled", in their words, and no longer waits.

### Do not copy

A prototype is authority on what a screen shows, its order, its rules and its words. It is not authority on how it is built. Name what is fake: storage in the browser, sample people and companies, invented runs, and anything worked out in the browser that the server has to own.

## What it never holds

- A copy of the prototype, or a zip. The design is in the repository at the same commit.
- A status. The issue holds it.
- Real names, account numbers or figures of customers, in text or in pictures.
- "As discussed", "see above in the chat", or a rule that is only in a picture.
- Anything about one person: their computer, their paths, their tools' settings.

## The issue

Open it first, because its number names the folder. Issues and pull requests share one sequence, so the numbers jump.

```markdown
Hand-off: `docs/handoffs/<number>-<name>/`, start at `README.md`
Written against: `<commit>` on `<default branch>`
Design: `design/prototype/<area>/`, open with `<command>`

- [ ] Slice 1: <one line>, `slice-1-<name>.md`
- [ ] Slice 2: <one line>, `slice-2-<name>.md`, after 1
```

Title `Hand-off: <name>`, label `handoff`. The issue is opened before the text exists, so go back to it: fill in the commit when the hand-off is written, say in the first line that it has not merged yet and name its pull request, say which picks wait for whom, and take those lines out as each is done.

Without a host that you can reach, see "When the host cannot be reached" in the `start-in-a-repo` skill.

The issue is how a team shares the work. It has no assignee until somebody takes it, and whoever builds assigns it to themselves first. A slice becomes an issue of its own when a second person takes it at the same time.

## Before asking for a look

1. **Read it cold.** Use a clean checkout and a session that has not seen the conversation. **Give it only the path of a slice,** as the coding agent will get it. Ask it to list what it would build, in which files, and every question it has. Each question is a gap in the text, and each wrong file is a gap in the file list. If you cannot start such a session, say in the pull request that the cold reading was not done, and ask the person to run one: a new session, the path, and that question.
2. Every rule has an acceptance point, and every acceptance point has a rule.
3. Every screen and state in the design is named, or listed as left out.
4. Every code path opens at the named commit, and every link between the hand-off's pages opens on its branch.
5. The parts agree with each other: the same word, limit and state everywhere.
6. Nothing is open that would stop the first slice, or the brief and the issue say which picks wait.

Then bring the owner the picks and the slices in short, not the whole text.

## After it is written

- **The design changes before the build:** the same pull request changes the design and the hand-off.
- **The design changes after the build:** a new hand-off with a new issue, holding only what changed.
- **The agent's plan departs from the hand-off:** whoever approves plans decides when approving it. Where that changes the design, a design pull request follows. The hand-offs page says which of the two texts wins meanwhile.
- **The hand-off was wrong about the code:** correct it for the slices still to come.
- **After each slice, write down what the build taught.** What did the agent have to search for or ask? What did the check find that a line in the hand-off would have prevented? Add it to the slices not yet built. Add what holds for the whole project to the hand-offs page, under "What builds have taught", in a small pull request after the check, so that every teammate's next hand-off starts from it. If it would help every project, propose it to this playbook, told without the project.

## What has been tried

- **Tried:** the folder, issue and WebP form, on several large hand-offs. Planning from one of them with a coding agent, which is where the lessons on slices, file lists and reading lists come from.
- **Tried once, small:** a fresh session with only this plugin wrote a hand-off for a small sample repository, and a second fresh session, given only the hand-off's path, built it. Its tests passed, it searched for nothing in the code, and its questions became rules on the hand-offs page. That hand-off had one slice, a server change and one page, and no host.
- **Not tried yet:** a full build of a large hand-off written with this skill, a hand-off with no screens, several slices taken by several people, and whether builds then come out right the first time.
