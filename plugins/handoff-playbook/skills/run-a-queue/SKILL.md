---
name: "run-a-queue"
description: "Use when several pieces of work are to be built one after another, often while the person is away: queue a hand-off, show or reorder the queue, work through it unattended, pick it up again in a new session, or report what the queue did."
---

# Run a queue

A person lines up several hand-offs and leaves. You, the assistant, build them one after another, check each, and have a report ready when they come back. Nothing in it needs the person to be there, and nothing in it depends on what one session remembers.

**How far this has been tried.** Not at all. Every step here is [untested]: it is put together from the other skills and from how unattended runs are meant to work. Tell the person so before the first queue, and propose corrections to this skill afterwards.

## The queue is an issue

The queue lives on the host, where every teammate and every new session can read it. A session can end and be replaced, so never keep the queue in memory or in a chat.

- One issue for each person who runs builds, titled `Build queue: <their name on the host>`, labelled `queue`, assigned to them.
- Its body is an ordered task list. The order of the lines is the order of the work.
- Each line is the path of one slice, and what is known about it:

```markdown
- [ ] `docs/handoffs/123-order-limits/slice-1-server.md`
- [ ] `docs/handoffs/123-order-limits/slice-2-screens.md`, after the line above has merged
- [ ] `docs/handoffs/131-session-store/README.md`, plan first. "Merge it if every check is green." (<who>, <date>)
```

- The assistant writes the state after the line as it changes, and ticks the box when the item needs nothing more from the queue:

```markdown
- [x] `docs/handoffs/123-order-limits/slice-1-server.md`: merged, pull request 140
- [ ] `docs/handoffs/123-order-limits/slice-2-screens.md`: pull request 141 is ready, waits for <who> to merge
- [ ] `docs/handoffs/131-session-store/README.md`: stopped, the plan can only work by going against rule R4 of the hand-off, waits for <who>
```

Where the host cannot be reached, see "When the host cannot be reached" in the `start-in-a-repo` skill. The list can then stand in `docs/handoffs/STATE.md`.

## What may be queued

A slice of a hand-off that is ready to build:

- it is on the default branch, and it links "Building from a hand-off" in `docs/handoffs/README.md`;
- none of its picks waits for an owner;
- its issue has no assignee, or the person the queue belongs to.

When the person says "queue this", check those three, add the line, and say at once what would stop it. If it is not ready, say what is missing and do not queue it.

**Plans do not stop the queue.** In an unattended run you approve a plan yourself, after checking it against the hand-off, as the `build-with-omp` skill says. You wait for a person only where they asked to approve that plan, or where the project page names a person for plans.

**Approvals given beforehand.** The merge needs words that cover it, and so does a plan where the project page names a person. Before they leave, ask the person which of these they give now, and write their words and the date on the line, or point to the standing yes in the project page, `docs/playbook.md`. Without that, the item stops at that step and the queue moves on. Words of anyone but the named person do not count.

## Work through it

**The queue starts only when its person says so,** in words such as "work through the queue". Adding a line does not start it, and neither does a hand-off that merges. Once started, it goes from item to item without them until it is empty or stops, and a line added meanwhile is taken in its turn. After it has stopped or emptied, it waits to be started again.

Read the issue again before each item. Then:

1. **Take the first line that is not done and can start.** A line that waits for another line's merge, for a person, or for an answer cannot start. Skip it, and come back to it when that has happened.
2. **Assign the hand-off's issue** to the person the queue belongs to, if it is not.
3. **Build it,** unattended, in a worktree of its own: with the `build-with-omp` skill, or with whatever coding agent the project page names, started with the slice's path.
4. **Check it** with the `check-and-merge` skill, in a session that did not build it where you can. Send Blockers and Fixes back to the builder. After two rounds that do not clear them, stop the item.
5. **Merge it** only on words that cover it: a standing yes in the project page, or the approval written on the line. Otherwise leave the pull request ready and say on the line who it waits for.
6. **Write the state on the line,** clean up what the item no longer needs, and go to step 1.

One item at a time. Run two at once only where the project page allows it, each in its own worktree, and only when their slices name no file in common.

## When an item stops

An item stops, and the queue goes on with the next line that can start, when:

- its plan can only work by going against the hand-off or the design, or waits for a person the project page names;
- something on the list of what always waits for a person has come up, and the rest of the item depends on it;
- the check still has a Blocker or a Fix after two rounds;
- the hand-off turns out to be wrong about the code.

Write on the line what it waits for and from whom. Leave its worktree and its pull request as they are.

## When the whole queue stops

Stop taking new items, and say why at the top of the issue, when:

- the agent or the model is out of usage, or fails the same way twice;
- the default branch is red, or the project's checks fail before any change;
- two items in a row stopped for the same cause, because the third would too;
- no line can start.

## Keeping it going with nobody there

- **The issue is the memory.** Any session that reads it can go on from the first line that can start. A session that takes over reads the issue, the open pull requests and the worktrees before it does anything, and never starts a second build of a line that has one.
- **Waiting is not polling.** While the agent works, wait in the way your environment gives you, such as a wake when the agent stops or a check-in after a time, and space the check-ins further apart each time.
- **In a Claude project,** each item can run in a thread of its own, and the project's main chat starts the next line when a thread reports. The main chat reads the issue each time, for the same reason.
- **In Codex,** one chat can work through the list in order, and a scheduled task can bring it back to look while the agent works. This comes from Codex's documentation and has not been tried.
- **Tell the person little.** One message when the queue starts, one when something waits for them, with everything that waits in it, and one report at the end. Not one for each item.

## The report

When the person comes back, or the queue is empty, shortest first:

1. What merged, each with its link.
2. What is ready and waits for them, each with its link and what to look at.
3. What stopped, each with why and what would start it again.
4. The decisions made without them that change what a user sees, by item. The rest are in each pull request.
5. What the builds taught, already written into the repository as `check-and-merge` says.

## What has been tried

- **Tried:** nothing of this skill. In one setup, a session was woken when the coding agent stopped to ask a question.
- **Not tried yet:** a queue of more than one item, picking a queue up in a new session, approvals given beforehand, two items at once, and long waits with nobody there.
