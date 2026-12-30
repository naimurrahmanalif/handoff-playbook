---
name: "agent-setup"
description: "Use for advice on which model and effort level to use for design, hand-offs, planning, building and checking, and on settings of the omp coding agent: thinking levels, advisor, fallbacks, unattended runs and long runs."
---

# Models, effort and settings

Advice for the person who sets up the agents. You suggest, and the person changes their own settings. Never edit a person's settings, dotfiles or sign-ins, and never open files that hold keys.

A team that wants the same models and effort for everyone writes them into the project page, `docs/playbook.md`, under "Models and effort". That page wins over this one. A person's own settings stay with that person and never go into the repository.

## Which model and how much effort

This page names no model, because the names change and people have different subscriptions. "Strongest" is the most capable model the person has, and "everyday" is the one below it. Look up the current ones before recommending any.

| Work | Model | Effort |
|---|---|---|
| New design: an area, a module, from nothing | Strongest | high |
| Changing or adding screens in a design that exists | Strongest | high |
| Small design fixes: words, spacing | Everyday | medium |
| Architecture decisions | Strongest | high |
| Running the work: status, passing on questions, following builds | Everyday | medium |
| Writing hand-offs | Everyday | high |
| Planning a build | Strongest | xhigh |
| Building | Everyday | high |
| Checking a build before it merges | Everyday, in a session that did not build it | high |
| Searching the code for another agent | Small | medium |
| Titles | Smallest | low |

- **`max` is rarely worth it.** The model makers describe the gain over the level below as small. In one planning run, three search helpers at `max` made up more than half of the estimated cost.
- Raise the level for one piece of work that is costly to get wrong, not for everything.
- When a run is slow, look first at what it waits for and how much it reads. The level is seldom the main cause.
- Where a tool shows a cost and the person is on a subscription, call it an estimate and not a bill.

These levels follow the makers' guidance and one person's practice. They have not been compared on the same work.

## Settings for omp

See [references/omp-settings.md](references/omp-settings.md): levels for each role, the advisor, fallbacks, and what makes an unattended run work.

## Before a run that nobody watches

Tell the person only about the ones that are a problem. They change them.

- **Sleep.** The computer must not sleep while it works.
- **Restarts.** An automatic system update can restart it. If it does not log in by itself, the work stops until somebody does.
- **Usage limits.** See how much is used. omp stops at a limit unless the settings give it another model to fall back to.
- **Approval mode.** An agent that asks before each command stops at the first one. One that never asks is held back only by its instructions, so those have to say what it must never do. The project's hand-offs page says it, for every teammate's agent.
- **Tools that not everyone has.** A code index, an editor plugin or a helper program may be on one teammate's computer and not on another's. A hand-off and the project's pages must work without them. Committed settings for such a tool are fine when they do nothing for a person who lacks it.
- **Whoever follows the run.** If the session of the assistant that drives closes, the agent carries on and its questions wait.

## What has been tried

- **Tried:** these levels for design, hand-offs and running the work, in one person's practice on one project.
- **Not tried yet:** a comparison of levels on the same work, and the omp settings in a real build. The settings page says which of its parts were only read in omp's documentation.
