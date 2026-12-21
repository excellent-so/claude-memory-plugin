# Excellent Memory

Give Claude Code the memory of every past agent session on your computer. Ask why something changed, what was tried
before or where work left off, and Claude answers from what your agents actually did and said, with a citation for
every match.

Memory is part of Excellent: shared memory for every agent your team runs. This plugin adds:

- **The Excellent Memory server.** Connects Claude Code to Excellent's memory engine on your computer. It searches
  your past Claude Code and Codex sessions by their words. The index stays on your computer. No account, and no AI
  model reads your sessions to build it.
- **The search-past-sessions skill.** Claude searches past sessions before it guesses or redoes work, reads around
  the best match, prefers the newest record for anything that changes, and cites the session it used.

## What you need

An Apple silicon Mac (macOS 14 or later) or Linux, with Excellent installed: the Excellent app, or Excellent's
standalone installer. Until Excellent is installed, the server offers one tool that explains how to set it up. The
documentation page linked from this plugin's listing has the steps.

## What Claude can search

By default, the project Claude Code has open. Searching all your projects, and your team's shared memory, are turned
on in Excellent itself, by you, never by an agent.

## Tools

| Tool | What it does |
| --- | --- |
| `recall_context` | Gathers dated, cited passages from past sessions for one question. |
| `recall_search` | Finds past session turns by words, with a citation for each. |
| `recall_read` | Opens a session around a citation, to read what came before and after. |
| `recall_grep` | Finds exact text in past sessions. |
| `recall_sessions` | Lists past sessions, by words or dates. |
| `recall_state` | Where a project left off: open to-dos, recent test runs, changed files, branch state. |
| `recall_team_status` | Whether team memory is on for this project. |

These read the index and change nothing. Newer versions of Excellent add tools that do write: indexing a project
document, sending messages between your agents, and setting up a team. Claude Code asks you before it uses any of
them.

## Privacy

Excellent removes recognized keys and tokens before text goes into the index. What Claude reads from these tools is
sent to Claude like anything else in your conversation.

## License

MIT
