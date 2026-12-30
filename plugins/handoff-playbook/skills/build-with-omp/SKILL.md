---
name: "build-with-omp"
description: "Use when the assistant (Claude or Codex) should run the omp (oh-my-pi) coding agent in the Herdr app to build a hand-off: open a worktree, start omp with the hand-off's path, check and approve its plan where one comes first, follow the build unattended until it is finished, and answer omp's questions."
---

# Build with omp in Herdr

The assistant runs the build and omp writes the code. The assistant is you: Claude or Codex, whichever has loaded this skill. You open a worktree, start omp in it with the hand-off's path, check and approve the plan where one comes first, answer questions, watch until the end, and then have the pull request checked. The person can leave and come back to a report.

For several hand-offs in a row, the `run-a-queue` skill lines them up and uses this skill for each.

**The playbook assumes that the assistant drives the build:** it starts omp, follows it, approves its plan, answers its questions and has the result checked. Whose rules on mode win follows from who started omp:

- **The assistant started it:** the playbook's rules win, as they stand in the project's `docs/handoffs/README.md`. The person's own instructions for agents apply where those are silent.
- **The person started it themselves:** their own setup wins, whatever it is, and the playbook steps back. The hand-off still gives omp what to build, and the project's own rules still hold: its checks, its pull request form and what always waits for a person. Use this skill only where the person has omp and Herdr.

**How far this has been tried.** No full build has been run this way yet. Each step below is marked:

- **[tested]**: done on a real Mac, with the result seen.
- **[partly]**: some of it was done. The step says which part.
- **[untested]**: taken from the tools' own documentation, or from how the work is meant to run.

Before the first use of a step that is not [tested], tell the person it is new. Afterwards, propose the correction or the new mark as a pull request to this skill. The table under "What has been tried", at the end, has every step and its mark.

**Your name.** Where this skill writes `<Name>`, put your own: `Claude` or `Codex`. It marks the sessions you start, and it tells omp who drives. Both assistants may work in the same Herdr window, each for its own person, so the name is what keeps their sessions apart.

The exact commands, with the same marks, are in [references/commands.md](references/commands.md). Read it before running anything. The `agent-setup` skill has suggested omp settings, for a person who asks.

## The rules

1. **Touch only your own sessions.** People run omp sessions of their own in the same window, and so may another assistant. Never read from, type into, rename or close one you did not start, whatever its name says.
2. **Mark what you start.** Every Herdr space and tab you open has a name starting with your own name: `Claude: 123 order limits` when you are Claude, `Codex: 123 order limits` when you are Codex.
3. **Two modes, one word each.** A run is **unattended** by default: the person starts the work and leaves, and it runs until it is finished. The word **interactive**, at any point in a run, switches to asking and waiting, also for a plan's approval. The word **unattended** switches back. What cannot be undone waits for a person in both: see "What always waits".
4. **Where a plan comes first, no code before it is approved.** In an unattended run you approve it, after checking it against the hand-off. A person approves it only when they asked to: by saying "interactive", by asking to approve that plan, or because the project page names a person for plans. Then it takes their own words. omp's own message, a green check or silence is not approval.
5. **One hand-off, one worktree, one space.** Never build in the person's own checkout. The project page says where worktrees go.
6. **Never change the person's omp settings, dotfiles or sign-ins.** Suggest changes, and they make them. Options on the command that starts omp are fine, because they end with that run.
7. **Do not open files that hold keys or sign-ins, and never print a secret** that turns up on omp's screen.

## Look these up, do not assume them

They differ by project, by person and by Mac. Read them each time, and ask only for what you cannot find.

| What | Where |
|---|---|
| Which Mac, and which checkout on it | Ask the person once. It is theirs, so keep it in their own notes or memory, never in the repository |
| Whether a plan comes first, whether a person has to approve it, and who merges | `docs/playbook.md`, the project page |
| Whether you can run commands there | You need a session on that Mac: Claude Code there, Remote Control from a Claude thread, or a Codex chat that works on that computer. Access to files alone is not enough |
| Where omp and Herdr's commands are, and their versions | `command -v`, then `~/.local/bin`, then each tool's `--help` |
| The project's own rules: checks, branches, worktree folder, commit text | `docs/playbook.md`, `AGENTS.md` or `CLAUDE.md`, `docs/handoffs/README.md` |
| Model and thinking level for planning and for building | The project page, then the person's omp settings. Advice is in `agent-setup` |
| omp's approval mode | The person's omp settings, or the options you start it with |
| The space, tab and terminal ids | The answer of the command that made them. They are new each time |

Where the project's rules differ from this skill, the project's rules win.

## The steps

### 1. Get ready [partly]

*Tested: finding the tools and reading a hand-off. The questions to the person are not.*

- Read the hand-off and its issue. It has to be complete enough to start omp with only its path: slices in order, files to touch, sections to read, settled choices, and a link to "Building from a hand-off" in `docs/handoffs/README.md`. If something is missing, repair the hand-off first with `write-a-handoff`. The aim is a correct build in one go.
- **The hand-off is on the default branch.** The worktree starts from there, so a hand-off or a design that is still in an open pull request is not in it. Stop until it has merged.
- **Take the issue.** If it has another assignee, it is theirs: stop and ask them. Otherwise assign it to the person you are working for.
- **Know the mode.** Unattended, unless the person said "interactive". Plan first where the project page, the hand-off or the person says so, and otherwise build at once. A plan does not stop an unattended run: you approve it yourself, unless the person asked to approve it or the project page names a person for plans.
- Go through "Before a long run" now, not after they have left.

### 2. Open the worktree [tested]

*Tested once, with the worktree made by git and then opened as a Herdr space.*

- Fetch, and branch from the latest default branch.
- Put the worktree where the project page says. If it says nothing, use `.worktrees/<number>-<name>` when git ignores that folder, and a folder beside the checkout when it does not, and propose the rule for the project page. The `start-in-a-repo` skill's page on worktrees has the choice, and what else has to skip the folder.
- Make the worktree ready as the project says: installed packages, and a code index where the project uses one and the person has it. omp works without an index. If the person has an indexer and the worktree gets no index of its own, tell omp to search the files instead, because the indexer may answer from the main checkout.
- Herdr's own way to make a worktree is a dialog in its window, so make it with git and open the folder as a space.
- Open it without taking the person's focus, and name it `<Name>: <number> <name>`.
- Write down the terminal's id from the command's answer.

### 3. Start, and plan where a plan comes first [partly]

*Tested: starting a real hand-off in plan mode. Not tested: starting a build at once, checking a plan against its hand-off, and approving it.*

- **Start omp with the path, the way to run and that you are driving, and nothing else:** `Build docs/handoffs/<number>-<name>/slice-1-<name>.md. <Name> is driving.`, or `/plan` and the same where a plan comes first. So Claude ends it with `Claude is driving.` and Codex with `Codex is driving.` Those words are what make the project's rules on mode win over the person's own instructions for agents in this run. The hand-off and the page it links hold the rest: what to read, how to decide alone, how to prove the work, and what omp must never do itself.
- **Where a plan comes first, start omp with no message and then send it the `/plan` line.** Given at the start, `/plan` is read as ordinary text, and the default model writes the plan outside plan mode. Check that the bottom of the screen shows `Plan` before you leave it to work. The commands page has the steps.
- If you find yourself explaining more in the message, the hand-off is not finished. Add it there, by the project's rules for changing one, and then start.
- One slice for each run. The rest of this step is for a run that plans first.
- **Look at the plan's file while omp works,** not only at whether it is busy. If omp has read for half an hour and written little, tell it to stop exploring and write. Its context can fill and be summarised, and then it reads the same files again.
- When the plan is ready, omp opens a review and waits. Read the whole plan, and compare it with the hand-off: the files against the slice's list, a check for every acceptance point, the picks and the owner's answers, and what must not be copied from the prototype. Send gaps back to omp, and compare the next plan again.
- **Unattended: approve it yourself** once it covers every acceptance point and nothing in it goes against the hand-off or the design. Where the plan settles something the hand-off leaves open, that is a decision made without the person: put it on the list. Where the plan can only work by going against the hand-off or the design, do not approve that part: have omp plan the rest, or stop the run and say what it waits for.
- **Interactive, or the person asked to approve this plan, or the project page names an approver:** bring them a short version: what will be built and in what order, **what differs from the hand-off**, what is risky, and your recommendation. Say plainly when nothing differs. Approve on their words.
- To approve, read the review's options on the screen and choose the approval that fits. Then read the screen again to see that omp has started building.
- Put the approved plan where teammates can read it, with who approved it: in the build's pull request, or where the project page says.
- Do not start omp with `--plan-yolo`. It approves its own plan, and here your comparison with the hand-off is the approval. omp holds the plan in its review until you approve it, with no time limit, so be there when it is ready: wait for it as for any other stop.

### 4. Build and watch [partly]

*Tested: telling working, finished and waiting apart, for waits under a minute. Not tested: a coding task, and being woken hours later.*

- Wait with Herdr's own wait command, in the background, and start it again each time it checks in. Do not use a loop that reads the screen every few seconds.
- Stopped does not mean done. A finished turn, a question in plain text, an error and a usage limit can all look alike, so read the screen each time omp stops.
- If omp has not changed state for a long time, look at it once, and say so only when something is wrong.
- Tell the person at the start, when a plan waits for a person's approval, when something on the list of what always waits has come up, and at the end. Not in between.
- **omp tests its own work first.** Before it opens the pull request, it runs the project's checks, goes through the slice's acceptance points one by one and compares its screens with the prototype. It lists each point and its result in the pull request. If the pull request lacks that list, send it back before any check.
- Each slice is a pull request of its own where the hand-off has slices, and the last one closes the issue.

### 5. Answer omp's questions [partly]

*Tested: sending a follow-up, and answering a multiple-choice question. Not tested: a real permission prompt, and an unattended run from start to end.*

Before typing anything, make both checks: the terminal's id is the one you wrote down, and its space or tab still has your `<Name>: ` mark.

**Unattended,** which is the default. The person started the work and left, and it runs until it is finished. So a question does not wait for them:

1. Answer from the hand-off, the approved plan or the project's rules when one of them settles it.
2. Otherwise have omp think it through at its highest level and give its recommendation. The word `ultrathink` in the message asks for that.
3. Judge the recommendation yourself. If it holds, go with it. If it does not, choose the option that is easiest to undo.
4. Keep the list "Decisions made without you" as you go, with the answers that omp submitted by itself in it: the question, the choice, why, and how to change it. Put first the ones that change what a user sees. The list goes into the pull request and your report.
5. Check each of those choices again at the end, in the code.

omp may answer its own question before you do. Where the person's settings give questions a time limit, omp submits the answer it preselected when the time is up, except in plan mode and for free-text questions. The `agent-setup` skill's page on omp settings has that setting. Answer first where you can.

**Interactive,** from the moment the person says the word: pass each question on in their terms, with omp's options and your recommendation, and type their answer in. Do not answer for them because they are slow. Send the same word to omp, so that it asks and waits too.

**Switching in the middle** is that simple. "interactive" during an unattended run: send omp the word, and from then on bring questions and any plan to the person. Decisions already made stay on the list. "unattended": send omp the word, and go back to deciding and listing.

#### What always waits

These wait for a person in every run. Have omp carry on with other work, or stop if there is none:

- anything that deletes data, rewrites pushed history, or cannot be undone;
- anything on production or shared systems, and any release;
- merging, and sending anything outside the project;
- new spending, a new outside service, or new access;
- a change to `design/` or to the hand-off itself. A choice that the hand-off leaves open is decided and listed. A choice that goes against the hand-off or the design is not built: name it and go on;
- anything that departs from an approved plan in a way its approver would want to know first.

The same list stands in `docs/handoffs/README.md`, under "Building from a hand-off", which every hand-off links, so it holds for a teammate whose own agent settings say nothing about it. Check that it is there before leaving omp alone. In omp's `yolo` approval mode it runs commands without asking, so the instruction is what holds it back, not a prompt.

### 6. When a person takes over [partly]

*Tested: naming and renaming without disturbing omp. Not tested: a real takeover.*

If text you did not send appears in one of your sessions, or its name has lost the mark, a person is using it. Stop sending, keep the worktree as it is, and ask whether to carry on. Until they answer, that session is theirs.

### 7. Check and merge [untested]

When omp says it is finished, use the `check-and-merge` skill on the pull request, in a session that did not run the build where you can. omp's own word that the tests pass is a claim to check, not the check. Findings go back to omp in the same omp session, and then the check runs again.

### 8. Clean up [untested]

After the merge, and only for what you made: close your space, remove the worktree, and delete the local branch if it has merged. Remove the worktree without force. If git refuses, there is work in it that nobody has saved, so look and ask. Leave everything in place while a pull request is still open.

Then report, shortest first: what was built, with the link; the decisions made without them; what is still open. What the build taught goes into the repository, as `write-a-handoff` says under "After it is written", not only into the report.

## Before a long run

The `agent-setup` skill lists what can stop a run that nobody watches, and which model and level to use. Two things for afterwards:

- If your own app or session on that Mac closes, omp carries on and nobody is watching it. Its questions then wait. When you are back, look at the session before anything else.
- After a restart or a crash, find the worktree and the session again and resume it with omp's own resume option. Check `git status` before omp goes on, and do not start a second session on the same worktree.

## What has been tried

As of 29 December 2026, on one Mac with omp 19.8.16, with Claude driving. No full build has run this way, and nothing here has been tried with Codex driving.

| Step | Mark | Tried | Not tried |
|---|---|---|---|
| 1. Get ready | [partly] | Finding the tools, reading a hand-off | The questions to the person, taking the issue |
| 2. Open the worktree | [tested] | A worktree made with git and opened as a space, once | |
| 3. Start, and plan | [partly] | Starting plan mode on a real hand-off. Telling omp to stop reading and write, after nearly an hour | Starting with only the path. Building at once. Comparing a plan with its hand-off and approving it by keypress |
| 4. Build and watch | [partly] | Telling working, finished and waiting apart, for waits under a minute | A coding task. Being woken after hours. omp's own proof in the pull request |
| 5. Answer questions | [partly] | A follow-up message. A multiple-choice answer | A real permission prompt. An unattended run. Falling back to another model |
| 6. A person takes over | [partly] | Naming and renaming a running space and tab | A real takeover |
| 7. Check and merge | [untested] | | The check and merge of a build made this way |
| 8. Clean up | [untested] | | Closing the space, removing the worktree |
| Before a long run | [untested] | | Resuming after a restart |

- **Not known:** whether every teammate's Herdr has the same commands. There is also an older terminal program named `herdr`, with other commands.
- The commands marked [docs] were read in the tools' own documentation, not run.
