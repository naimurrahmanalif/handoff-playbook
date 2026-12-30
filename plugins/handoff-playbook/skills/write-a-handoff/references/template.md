# Hand-off skeletons

Copy these into `docs/handoffs/<issue number>-<name>/` and fill them in. Text in `<angle brackets>` is to be replaced. [The skill](../SKILL.md) says what belongs under each heading.

Leave out a heading that has nothing under it. The headings marked *(screens)* are for work that changes what a user sees. The headings marked *(no screens)* are for work that is only architecture, server, data or infrastructure. Take the marks out.

**A hand-off with one slice** is one file, `README.md`: the brief's headings first, then the slice's headings from "Files to touch" on, under one heading "The slice". Its "Slices" part is one line that says so, and the issue's list names `README.md`.

## `README.md`, the brief

```markdown
# Hand-off <number>: <name>

Issue <number> holds the state, who is building it, and the slices that are done.

**What this is.** <Two or three sentences: what changes, and for whom.>

## How to build this

Follow "Building from a hand-off" in [`docs/handoffs/README.md`](../README.md#building-from-a-hand-off). Given this page or this folder, build the first slice below that the issue does not show as done.

<Only what differs for this hand-off, if anything.>

## Slices

| Slice | What it does | After | File |
|---|---|---|---|
| 1 | <one line> | | [`slice-1-<name>.md`](slice-1-<name>.md) |
| 2 | <one line> | 1 | [`slice-2-<name>.md`](slice-2-<name>.md) |

## Written against

`<commit>` on `<default branch>`, <date>. The code paths below were checked at that commit.

Source: <the approved design in `design/prototype/<area>/`, opened with `<command>`; or the decision in `<path>`; or the owner's words below, for work with no design in the repository>.

## What the owner settled

1. **<The question.>** "<The answer, in their words.>" (<who>, <date>)

Everything else is a pick, marked *(pick P<n>)* where the text rests on it, and listed under "Picks". <Picks P<n> to P<n> still wait for <who>: do not build before they are answered.>

## Today, and what is missing

- **<What the product does today.>** `<path>`: <what is there>.

**Missing:** <what this hand-off adds>.

## The rules

- **R1.** <The rule, with its edges: at the limit, empty, zero, twice, too late, by the wrong person.>
- **R2.** <...>

## Life of a record

| From | Action | Who | To | What the server does |
|---|---|---|---|---|

## Access

| Role | Sees | May do | When it may not |
|---|---|---|---|

## Data and contracts

<New and changed fields, calls and messages, and what happens to data that exists.>

## What must not change *(no screens)*

<Behaviour, contracts and data that callers rely on and that must be the same afterwards, each with how that is checked.>

## Moving over, and going back *(no screens)*

<The order in which the change goes live, what happens to data and callers in between, and how it is undone.>

## Limits *(no screens)*

<Load, size, time or cost that the change has to hold, with the number and how it is measured. Leave out where none was decided.>

## Words *(screens)*

| Where | Text |
|---|---|

## Do not copy *(screens)*

<What in the prototype is scaffolding: storage in the browser, sample data, anything the server has to own.>

## Picks

| Pick | The choice | Picked | Why | If chosen otherwise | Waits for |
|---|---|---|---|---|---|
| P1 | | | | | <the owner's name, or nobody> |
```

## `slice-<n>-<name>.md`, one slice

```markdown
# Slice <n>: <name>

Read [`README.md`](README.md) beside this file first. It holds the rules this slice builds and how to build from a hand-off.

**What this slice does.** <Two sentences.> **Left for later slices:** <what, and which slice>.

## Files to touch

| Kind | File | New or changed |
|---|---|---|
| Server | `<path>` | |
| Database | `<path>` | |
| Contracts | `<path>` | |
| Web or app | `<path>` | |
| Tests | `<path>`, following `<an existing test to copy the form of>` | |
| Demo data | `<path>` | |

Nothing else changes. <Names that the hand-off fixes, such as a constant or a function, where two slices or a later hand-off rely on them.>

## Read

- `<path>`: <what to take from it>.
- `<architecture page>`, sections "<name>" and "<name>" only.

## Screens *(screens)*

Each screen, and each state of it: empty, filled, refused, loading.

| Screen and state | Prototype page | Picture |
|---|---|---|
| | `design/prototype/<area>/<page>` | `screenshots/<file>.webp` |

## Acceptance

| Point | Rule | What must hold | How it is checked |
|---|---|---|---|
| A1 | R1 | | <a test to write, a command to run and what it prints, or what to do on the screen and what is then seen> |
| A2 | R1 | <the refusal, or the role that may not> | |

## Proof

The pull request lists each acceptance point with its result. <Anything more for this slice, such as a picture of a screen in each theme, or a measurement.>
```
