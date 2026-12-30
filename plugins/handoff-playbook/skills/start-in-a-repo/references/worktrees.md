# Worktrees

A build runs in a git worktree of its own: a second folder with its own branch, sharing the repository's history. The project page, `docs/playbook.md`, says where worktrees go, so that every teammate and every agent puts them in the same place and every tool is set up for it once.

## Where

| Place | For | Against |
|---|---|---|
| Inside the repository, in one ignored folder, such as `.worktrees/<issue number>-<name>/` | One place to find and clean. Tools that open the repository can reach the worktree. Agents that may only write inside the repository can make it | Every tool that reads the whole tree from the top has to skip the folder, or it sees each file twice |
| Beside the checkout, such as `../<repository>-worktrees/<issue number>-<name>/` | Nothing in the repository has to ignore anything | A tool or agent that is limited to the repository's folder cannot reach it. Each person has to keep the place free |

Recommend inside the repository when the team's tools honour `.gitignore`, and beside it otherwise. Name the worktree after the hand-off, `<issue number>-<name>`, and its branch as the project names branches.

## When worktrees are inside the repository

1. **Git ignores the folder.** One line in the committed `.gitignore`, such as `.worktrees/`, so that every teammate has it. Without it, `git status` in the main checkout lists every worktree as untracked.
2. **Every tool that walks the tree from the top skips it.** A worktree is a second copy of the whole code, so a tool that reads it gives every result twice, or the wrong copy. Go through the tools the project uses:
   - code indexers and code graphs;
   - search, such as an editor's search and the agent's own;
   - linters, formatters and type checkers that take a folder;
   - test runners that find tests by walking the tree;
   - file watchers and build tools;
   - the editor's own index.

   A tool that honours `.gitignore` needs nothing more than step 1. A tool that does not needs the folder in its own exclude list, committed with the project's settings where the tool has such a file.
3. **Check it once,** with the first worktree in place: run each of those tools from the main checkout and see that nothing under the worktree folder shows up. Write the result into the project page, with the tools that needed an exclude of their own.

## Inside the worktree

A worktree is a checkout like any other, and what a tool keeps for each checkout is missing in a new one:

- installed packages and build output;
- local settings and environment files that git ignores. Never copy a file with keys in it without the person's word;
- a code index. Its data is usually kept in an ignored folder of the checkout, so a new worktree has none. Build it there before the agent starts, or tell the agent not to use the indexer: see "Code indexers" for what goes wrong otherwise.

The project page, or the page for coding agents, lists the commands that make a new worktree ready.

## Code indexers

A code index is a help that some teammates have and others do not. Nothing in the playbook needs one: a hand-off names its files by path, and an agent without an index searches. So set the project up for both: the committed settings keep the worktrees out for those who have the indexer, and do nothing for those who lack it.

An index of the main checkout has to leave the worktrees out. An index inside a worktree has to cover that worktree and nothing else.

**A worktree without an index of its own can be worse than no indexer.** When the worktree is inside the repository, an indexer that looks for its data in the folders above finds the main checkout's index, and answers with the code of another branch. The agent then trusts what is not in its worktree. So in a worktree, either build the index first or tell the agent to search the files.

For [CodeGraph](https://github.com/colbymchenry/codegraph), tried with version 1.6.7 on Linux, except where a line says otherwise:

- It skips whatever `.gitignore` excludes, so an ignored worktree folder stays out of the main checkout's index with no further setting.
- To be sure of it, or for a folder that git does not ignore, list the folder under `exclude` in `codegraph.json`, which takes patterns like those of `.gitignore`. An explicit `exclude` wins over its other settings. Do not turn on its setting that brings ignored embedded repositories back in for the worktree folder. [from its documentation]
- Its data is in `.codegraph/` in each checkout, local to that machine. A new worktree therefore has no index, and CodeGraph then uses the main checkout's: `codegraph status` warns about it, and `codegraph query` does not. A person who has CodeGraph runs `codegraph init` in the worktree before the agent starts, and the index then covers that worktree alone. On a repository of about 4,000 code files it took a minute and 600 MB. A person who does not have CodeGraph skips this, and the agent searches the files.
- It allows one writing server for each project folder, so each worktree's agent uses the index of its own worktree. [from its documentation]

For another indexer, find four things in its documentation, or try them: whether it honours `.gitignore`, where its exclude list is, where it keeps its data, and what it does in a worktree that has no index.

## Worktrees that an app makes by itself

Some apps make a worktree for each chat in a folder of their own, outside the repository. Codex does, under its own folder unless the person sets another root, and it starts the worktree with no branch checked out. Such a worktree counts as one beside the checkout: nothing in the repository has to ignore it. Before the first commit, make the branch as the project names branches. Where the project page names a folder for worktrees, a build that the assistant starts for a coding agent still goes there. This comes from Codex's documentation and has not been tried.

## Cleaning up

After the merge, first stop what still runs from the worktree and may keep its record there, such as local containers: once the folder is gone, the project's own command to stop them may no longer work. Then remove the worktree with `git worktree remove`, without force. If git refuses, there is work in it that nobody has saved, so look and ask. Git does not refuse for ignored files: it deletes them without asking. That is right for an index and installed packages, but look for a local settings file that somebody needs. `git worktree prune` clears the entries of folders that were deleted by hand.

## What has been tried

- **Tried:** worktrees inside the repository in one ignored folder, made with git, on one project. On a copy of a large repository, on Linux: the check in step 3 with git, ripgrep and CodeGraph, an index built inside a worktree, a worktree without one, and removing a worktree that held ignored files.
- **Not tried yet:** the check in step 3 with an editor's own index, and with another code indexer.
