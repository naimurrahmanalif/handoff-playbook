# Suggested omp settings

For a person who asks. You suggest these, and the person puts them in their own settings.

**How far this has been tried.** The settings were checked against the documentation of omp 19.8.16, and one person has taken them into their own settings. None of them has been seen at work in a real run. The levels follow the model makers' guidance, not a comparison on the same work. Read each setting in the documentation of the installed version first.

## Thinking level for each role

| Role in omp | Level | Why |
|---|---|---|
| `default`, `task`, and roles for building | `high` | Lower levels check their own work less |
| `plan`, `slow` | `xhigh` | Planning is a small share of a build, so it is the cheapest place for a little more quality. `max` often adds only a small gain |
| `advisor` | `high` | Go down to `medium`, omp's own default for advisors, if omp still often waits for it |
| `smol` | `medium` | Search helpers, which start often and in numbers. `max` can cost many more tokens for no gain |
| `tiny` | `low` | Titles |
| `commit` | The level its model's maker says to start at | It differs by model |

Which model fills a role depends on the person's subscriptions and on what the project's instructions say, so this page names none. A role is written as `<provider>/<model>:<level>`. A model that does not have a level needs the nearest one that it has.

Agent files of the person's own: `thinkingLevel: high`. omp caps a helper at the level of the session that started it, so `max` there has no effect in a normal run.

## The rest

```yaml
defaultThinkingLevel: high

advisor:
  enabled: true
  syncBacklog: "3"

retry:
  fallbackOn: usage-limit
  maxRetries: 240         # about half an hour on the same model
  fallbackChains:         # by role, not by model
    default: [<other provider>/<model>]
    plan: [<same provider>/<model>, "<other provider>/<model>:high"]
    slow: [<same provider>/<model>, "<other provider>/<model>:high"]
    task: [<other provider>/<model>]
    smol: ["<other provider>/<small model>:<level>"]
    tiny: ["<other provider>/<small model>:low"]
    commit: ["<other provider>/<small model>:<level>"]
    advisor: []           # no fallback

error:
  notify: "on"
```

- **Advisor backlog.** The advisor reviews every round of tool use. With a backlog of 1, omp pauses up to 30 seconds each time for it to catch up. In one planning run that was probably most of the time, by estimate. The backlog matters more here than the level does.
- **Fallbacks by role.** A chain keyed by model applies wherever that model is used, so it can move the advisor onto the model it is meant to review. `advisor: []` makes the advisor pause at a limit instead.
- **Every role that should not land on a main model has a chain of its own.** A role without a chain takes the `default` chain. So without their own chains the small helpers move to the other provider's main model at a limit, which costs more and helps nothing. Give them the other provider's small model. A role that builds on another provider than `default`, such as one for server work, needs its own chain too.
- **Fallbacks only on a real usage limit.** omp's default, `any`, switches models on every provider error, a short hiccup too. With `usage-limit`, a hiccup is tried again on the same model: for about four minutes at 30 retries, and about half an hour at 240. The price is that a longer outage or a refusal stops the run, with a notification. Choose the number by how long an outage may last before the run should stop and tell the person. omp has no setting that tries for a while and then switches. A person who would rather have it always go on chooses `any`.
- **`retry.waitForUsageReset`: leave it off** for runs that nobody watches. Use the fallbacks.
- **`tools.approvalMode`:** a run that nobody watches needs `yolo`, which edits files and runs commands without asking. That is the person's choice to make, knowing it.

After changing settings, start omp once and look for a warning about them.

## Unattended runs

A run is unattended by default. The word "interactive", at any point, switches to asking and waiting, and "unattended" switches back. Two things make unattended work, and neither depends on the other.

**A time limit for questions,** in the person's own settings:

```yaml
ask:
  timeout: 300            # seconds, then omp submits the form as it stands
```

What the limit does:

- It submits whatever omp had preselected, which can be nothing, and it leaves no report of its own.
- It does not apply to a question answered in free text, and it is off in plan mode. omp waits there.
- It answers every other question. The five minutes give the assistant that follows the run time to answer first.

**A standing rule for the agent,** so that it decides alone, preselects well and reports what it decided.

- When an assistant drives a build, the rule is the project's: it stands in `docs/handoffs/README.md`, under "Building from a hand-off", and wins over the person's own instructions in that run. So a teammate needs no setup of their own for it.
- When a person starts the agent themselves, their own instructions for agents win, whatever they say. A person who wants the same two modes there can put this in them:

```
Work unattended by default. I switch with one word at any point: "interactive" until I say "unattended". The words switch the mode only when they are about how to work with me, not when they describe the thing being built.
Unattended: do not stop to ask. Resolve a question from the code, the documents and the approved plan or hand-off. If it stays open, think it through at your highest effort, take the option you would recommend, and between close options the one that is easiest to change later. Approve your own plan after checking it once for contradictions, and wait for my approval only when I ask to approve that plan. In a question form, preselect your recommended answer in every field, and ask no free-text questions. End your report with "Decisions made without you": the plan in short, then each decision with the options, your choice and why, and how to change it. Leave the heading out when there is nothing to list.
Interactive: present the plan and wait for my approval, ask your questions, and wait for my answers.
In both modes, wait for me before a step that cannot be undone or that reaches outside the working tree: deleting data, force-pushing, releasing, changing production or a shared service, spending money, or sending a message. Neither mode widens what you may do.
```

Without the time limit, the assistant that drives answers the questions, which works as long as it is following the run.

**A plan is the one thing an instruction cannot approve.** omp holds a plan that was started with `/plan` in its review, with no time limit, whatever the agent's instructions say. So a person who starts omp themselves and wants it to plan and then build with nobody there starts it with `--plan-yolo --plan-yolo-into default`. Without `--plan-yolo-into default` the build runs on the `smol` role. An assistant that drives does not use this: it approves the plan in the review, as the `build-with-omp` skill says.

## Not tried yet

- A real fallback. Another model may hold less context, so a long session may have to be summarized before it can switch.
- Whether the `plan` chain is the one used in plan mode, and how soon omp goes back to the first model.
- An unattended run, and whether omp does preselect its recommendation when asked to.

## Keep these on each Mac

Do not share them between Macs: theme and symbols, sleep prevention, automatic updates, the setup version, and every sign-in and token.

## Sources

omp's documentation, https://github.com/can1357/oh-my-pi: `docs/settings.md`, `docs/advisor-watchdog.md`, `docs/non-compaction-retry-policy.md`, `docs/tools/ask.md`. On levels, the effort and reasoning guides of the models' makers.
