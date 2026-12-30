# Commands for omp in Herdr

Replace everything in `<angle brackets>`. `<Name>` is your own name, `Claude` or `Codex`, and `<name in small letters>` is the same as `claude` or `codex`. Marks are as in [the skill](../SKILL.md): **[tested]** was run on a real Mac, and **[docs]** comes from the tool's own documentation and has not been run this way. The tools change, so read `--help` first and trust it over this page.

## Which Herdr

| Command | What it is |
|---|---|
| `herdr-app` | The Herdr window: spaces, tabs, names |
| `herdr-core`, also `hc` | The terminals behind it: read, send, keys, wait |
| `herdr` | An older terminal program with other commands. This page does not cover it. Run `herdr --help` |

They are usually in `~/.local/bin`, which may not be on the path of the shell you run in.

```bash
command -v herdr-app herdr-core hc omp; ls ~/.local/bin
```

`herdr-app --skill` and `hc --skill` print each tool's guide for agents. [docs]

Check that the person sees the same window you control: `herdr-app status` and `herdr-app ls` describe the open one. In the first test the person could not see the tab until it was opened in the app they had open.

## Worktree and space

```bash
git -C <checkout> fetch origin
```
```bash
git -C <checkout> worktree add <worktree folder> -b <branch> origin/<default branch>
```

The worktree and the space were made on a real run. [tested] The notes of that run do not hold its exact lines, so the forms here are from the documentation.

```bash
herdr-app do space.new --name "<Name>: <number> <name>" --folder <worktree folder> --tab "<Name>: <number> plan" --focus false --argv '["<path of omp>"]' --task "<first message>"
```

`--task` is for a build without a plan. Where a plan comes first, leave `--task` out and follow "Starting with a plan" below.

`--focus false` keeps the person where they are. The answer holds the ids. Use the terminal's id, such as `t5`, in every later command.

A tab in a space that is already open [tested]:

```bash
herdr-app do tab.new --name "<Name>: <name>" --space <space id> --folder <folder> --focus false --argv '["<path of omp>"]' --task "<first message>"
```

For a session that can only read, as in the first test, use this for `--argv` [tested]:

```
["<path of omp>","--tools=read,glob,ask","--approval-mode=always-ask"]
```

Rename one of your own. Renaming a running session did not disturb it [tested], and the forms are from the documentation:

```bash
herdr-app do space.rename --id <space id> --name "<Name>: <name>"
```
```bash
herdr-app do tab.rename --id <tab id> --name "<Name>: <name>"
```

A second mark that a program can read, beside the name. The name stays the mark that people see. [docs]

```bash
herdr-core label <terminal id> managed-by=<name in small letters>
```
```bash
herdr-core ls --label managed-by=<name in small letters>
```

## Follow and answer

| To | Command | Mark |
|---|---|---|
| List what is open | `herdr-app ls` | [tested] |
| Wait until omp stops | `herdr-core wait <terminal id>` | [tested], under a minute |
| Wait longer before it checks in | `herdr-core wait --timeout <seconds> <terminal id>` | [docs] |
| Read the end of the screen | `herdr-core read --lines 100 <terminal id>` | [tested] |
| Send a message and wait | `herdr-core send --wait <terminal id> "<text>"` | [tested] |
| Press a key | `herdr-core keys <terminal id> enter` | [tested] |

- A wait checks in after 180 seconds unless told otherwise, and omp keeps running. That is not the end of the work, so wait again. [docs]
- `send` is not for a dialog. When omp is showing one, read it, move with `keys`, read again to see what is selected, and only then press `enter`.
- `send` waits up to a minute for a draft that a person is typing. Do not use `--force`: it types even when the program is blocked by a dialog, and may answer that dialog. [docs]

## The first message

The path of the slice, the way to run, and three words with your own name: `Claude is driving.` or `Codex is driving.` Nothing else, because the hand-off and the page it links hold the rest. Those three words tell omp that the project's rules on mode win over the person's own instructions for agents in this run. When a person starts omp themselves, they are left out, and the person's own setup wins.

| Way to run | First message |
|---|---|
| Build at once, unattended. The default | `Build docs/handoffs/<number>-<name>/slice-<n>-<name>.md. <Name> is driving.` |
| Plan first, where the project page, the hand-off or the person says so. You approve the plan in the review | `/plan docs/handoffs/<number>-<name>/slice-<n>-<name>.md. <Name> is driving.` |
| Interactive, only when the person said so | One of the two above, then the word `interactive` |

To switch during a run, send omp the one word: `interactive`, or `unattended` to go back. [not tried. It rests on the rules in `docs/handoffs/README.md`, which name both words]

The person approves a plan only when they asked to. Otherwise you approve it in the review, after comparing it with the hand-off.

### Starting with a plan

`/plan` works only when it is sent to a session that is already running. Given to omp as it starts, as with `--task`, it is read as ordinary text: plan mode stays off, and the default model writes the plan. [tested with omp 19.9.0]

1. Start omp with no message: the command above without `--task`.
2. When omp is ready, send the plan line to the running session:

   ```bash
   herdr-core send <terminal id> "/plan docs/handoffs/<number>-<name>/slice-<n>-<name>.md. <Name> is driving."
   ```
3. Read the screen, and go on only when the line at the bottom shows `Plan`. If it does not, stop omp before it writes a plan, and send the line again.

[tested that this starts plan mode on a hand-off. Starting a build with only the path has not been tried]

For a hand-off with one slice, give its `README.md`.

A hand-off that does not link "Building from a hand-off" in `docs/handoffs/README.md` does not work this way. Add the page and the link first, with the `write-a-handoff` skill. That section is what tells omp to run unattended, how to decide alone and what always waits, so it holds whatever the person's own agent settings say.

## Plan review

omp opens the review by itself when the plan is ready. `/plan-review` opens it again. It lists the approval choices, and a save choice that does not approve. After a comment, the first and selected choice is to refine. [docs, approving by keypress not tried]

So never press `enter` on a review without reading which choice is selected. In an unattended run you approve here, after you have compared the plan with the hand-off.

## Options when starting omp

| Option | What it does | Mark |
|---|---|---|
| `--thinking <level>` | Thinking level for this run | [docs] |
| `--plan <model>:<level>` | Model and level for the plan | [docs] |
| `--config <file>` | Adds a settings file for this run only | [docs] |
| `--resume <id>` | Opens a saved session | [docs] |
| `--restore <id>` | Opens it and goes on with a turn that was cut off | [docs] |
| `--plan-yolo` | Starts in plan mode, approves its own plan, then builds, on the `smol` role unless `--plan-yolo-into default` is added. Do not use it: the assistant that drives approves the plan. It is for a person who starts omp themselves | [docs] |

## Clean up

Only for your own space, after the merge. [docs]

```bash
herdr-app do space.close --id <space id> --confirmed true
```
```bash
git -C <checkout> worktree remove <worktree folder>
```
```bash
git -C <checkout> branch -d <branch>
```

`space.close` ends every terminal in the space, so list the space first and see that nothing else is in it. After a squash merge, `branch -d` refuses because git cannot see that the work has merged. Check on the pull request that it has, and that its last commit is the branch's last commit, before deleting with `-D`.

## Sources

- Herdr window: https://github.com/herdrdev/herdr-app (`docs/commands.md`)
- Herdr terminals: https://github.com/herdrdev/herdr-core (`docs/commands.md`)
- omp: https://github.com/can1357/oh-my-pi (`docs/cli-reference.md`, `docs/settings.md`, `docs/tools/ask.md`)
