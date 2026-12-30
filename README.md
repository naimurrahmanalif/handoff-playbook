# Hand-off playbook

A way of working with an AI assistant and a coding agent, from design to merged code, for one person or a team. The assistant is Claude or Codex, and teammates can use different ones on the same repository.

- The design lives in the project's repository.
- A hand-off in `docs/handoffs/` tells a coding agent what to build. It is complete enough that the agent is started with only its path, and the aim is a build that is right the first time.
- The agent builds it, and the build is checked against the hand-off before it merges.
- **The repository is the team's shared storage:** designs, hand-offs, decisions, rules and open choices are in its files, issues and pull requests. Each teammate can work from a project of their own, in Claude or in Codex. With this playbook and the repository, they have what they need.

It is one plugin with a skill for each stage, so the assistant loads only the stage it needs. The same folder is a plugin for Claude and for Codex.

| Stage | Skill | What it does |
|---|---|---|
| Start | `start-in-a-repo` | Where each shared thing is kept, who decides what, how a teammate starts, and what to do in a repository with nothing set up. |
| Design | `design-in-repo` | Keeps the approved design in the repository. A pull request is the preview, and merging it is the approval. Comes with a small viewer. |
| Hand-off | `write-a-handoff` | Turns an approved design into slices, files to touch, rules and acceptance points that an agent can build from without asking. |
| Build | `build-with-omp` | The assistant runs the [omp](https://github.com/can1357/oh-my-pi) coding agent in the [Herdr](https://github.com/herdrdev/herdr-app) app: worktree, plan and its approval, questions, long runs. |
| Check and merge | `check-and-merge` | Checks a finished build against its hand-off, merges on the project's rules, and writes down what the build taught. |
| Queue | `run-a-queue` | Builds several hand-offs one after another while the person is away, from an ordered list in an issue, and reports at the end. |
| Setup | `agent-setup` | Advice on models, effort and omp settings. |

**The assistant drives.** The playbook assumes that the assistant starts the coding agent, follows it, approves its plan, answers its questions and has the result checked. `build-with-omp` does that for omp in Herdr. It marks each session it starts with its own name, `Claude: ` or `Codex: `, and tells omp who drives. A hand-off is plain Markdown in the repository, and the rules for building from one stand in the project's `docs/handoffs/README.md`, so another coding agent can build from the same path. When the assistant drives, the playbook's rules on unattended and interactive work win. When a person starts the agent themselves, their own setup wins, and the project's checks and what always waits for a person still hold.

## Add it to Claude

In Claude Code, once for each person:

```
/plugin marketplace add mainuli/handoff-playbook
/plugin install handoff-playbook@handoff-playbook
```

The same from a shell: `claude plugin marketplace add mainuli/handoff-playbook`, then `claude plugin install handoff-playbook@handoff-playbook`.

In the Claude app, on the web or the desktop: **Customize > Plugins > Add > Add marketplace**, enter `mainuli/handoff-playbook`, then add the plugin **Hand-off playbook**.

To make it known to everyone who opens a project in Claude Code, commit this to the project's `.claude/settings.json`. It does not install the plugin: each person still runs `claude plugin install handoff-playbook@handoff-playbook --scope project` once, after trusting the folder. Claude's cloud sessions do not add a marketplace listed there, so for those each person adds the plugin to their own account, as above.

```json
{
  "extraKnownMarketplaces": {
    "handoff-playbook": { "source": { "source": "github", "repo": "mainuli/handoff-playbook" } }
  },
  "enabledPlugins": { "handoff-playbook@handoff-playbook": true }
}
```

To update: `/plugin marketplace update handoff-playbook`.

## Add it to Codex

From a shell, once for each person:

```
codex plugin marketplace add mainuli/handoff-playbook
codex plugin add handoff-playbook@handoff-playbook
```

Then start a new chat. The skills are listed as `handoff-playbook:<skill>`. Ask in your own words, or type `@` to pick the plugin or one of its skills. The Codex app shows what is installed under **Plugins**.

To offer it from a project's own repository, commit this as `.agents/plugins/marketplace.json` there. Each person then runs `codex plugin marketplace add .` in their checkout, and `codex plugin add handoff-playbook@team-tools`:

```json
{
  "name": "team-tools",
  "plugins": [
    {
      "name": "handoff-playbook",
      "source": { "source": "git-subdir", "url": "https://github.com/mainuli/handoff-playbook.git", "path": "plugins/handoff-playbook", "ref": "main" },
      "policy": { "installation": "AVAILABLE", "authentication": "ON_INSTALL" },
      "category": "Productivity"
    }
  ]
}
```

To update: `codex plugin marketplace upgrade`.

Updates follow the default branch in both. The plugin has no version number on purpose, and Codex shows it as 1.0.0.

## Use it

Ask in your own words. For example:

- "I am new on this project. Where do things stand?"
- "Set this repository up for the playbook."
- "Design the order limits screen."
- "Write the hand-off for the approved orders design."
- "Write a hand-off for moving sessions to the new store." (no screens, only a server decision)
- "Build `docs/handoffs/123-order-limits/slice-1-server.md` with omp."
- "Check pull request 130 against its hand-off."
- "Queue hand-offs 123 and 131 and work through them while I am away."

### In a project

A project that uses the playbook has a few pages of its own, added when the work first needs them. They win over the skills.

| Page | What it holds |
|---|---|
| `docs/playbook.md` | Who approves designs, plans and merges, how builds run here, and what differs from the playbook. The assistant reads it first. |
| `design/README.md` | The design's rules and settings. The approved design is `design/prototype/` on the default branch. |
| `docs/handoffs/README.md` | The rules for building from a hand-off, the same for every coding agent, and what builds have taught. |
| `AGENTS.md` or `CLAUDE.md` | The project's checks and rules for coding agents. |

Work is taken by assigning its issue. A build runs in a worktree of its own, in the folder the project page names, and runs unattended. The word "interactive", at any point, makes it ask and wait, and "unattended" switches back. What cannot be undone always waits for a person.

What is personal stays with each person and out of the repository: their computer, paths, sign-ins and agent settings. Nothing needs a tool that only some teammates have, such as a code index.

## How far it has been tried

Each skill says what has been tried and what has not. In short:

- **Tried on a real project:** design in the repository with its viewer, hand-offs in `docs/handoffs/`, and planning from one with a coding agent.
- **Tried once, on a small sample repository with nothing set up:** a fresh session with only this plugin added the project's pages and wrote a hand-off, and a second fresh session built from the hand-off's path alone.
- **Partly tried:** `build-with-omp`. Each of its steps carries a mark, and no full build has run this way yet.
- **Not tried at all:** `run-a-queue`.
- **With Codex:** the plugin installs with Codex's command line tool, 0.180.0, from this repository and from a project's own marketplace file. Its seven skills are then listed to the model, and an update reaches the installed copy. No work has been done with Codex yet: not a hand-off, not a build, not a session in omp.
- **Not tried yet:** several teammates at once, each with a project of their own, teammates on different assistants, a hand-off with no screens, and adding the plugin in the Claude app or the Codex app.

## Change it

- A change is a pull request. Run `node --test` and `claude plugin validate .` first. The tests also hold the Claude and the Codex plugin files to the same name and skills.
- Write the skills for either assistant: "the assistant" or "you", never one assistant's name, except where a step differs between them.
- Tell a lesson without the project it comes from. No company, client, person, private address or link to a private conversation, in files, pictures or commit messages.
- When a step of `build-with-omp` has been tried, change its mark in the same pull request that corrects it.
- The viewer is copied into projects, not linked. When it changes here, each project takes the new file in a pull request of its own.

### The check for private details

This repository is public and meant for any project, so `scripts/check-private.mjs` fails when a tracked file or a commit message holds something private. It always looks for home folders, e-mail addresses, private links, ids, network addresses and keys. `node --test` runs it, and so does the workflow on every pull request.

Turn on the hook that runs it before every push, once in each clone:

```
git config core.hooksPath hooks
```

It can also look for names of your own, such as companies, clients, projects and people. That list is **never committed**, because a public list of private names would publish them. Write one name on each line in `~/.config/handoff-playbook/private-words`, or name another file in `PRIVATE_WORDS_FILE`. On GitHub, the optional repository secret `PRIVATE_WORDS` holds the same lines. With `--require-words` the check fails when there is no list.

## Licence

[MIT](LICENSE).
