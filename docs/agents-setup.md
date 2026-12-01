# Setting up your AI coding agent

Pick **one** tool. All of them read [`AGENTS.md`](../AGENTS.md) in this repo, so they follow the same rules.
Check the current free plans yourself: offers change.

## GitHub Copilot (recommended start)

1. Apply for the **GitHub Student Developer Pack** (education.github.com) with your university email. Verification can take a few days.
2. With the pack, Copilot Pro is free. Enable it in GitHub → Settings → Copilot.
3. Use it in **VS Code** (Copilot Chat, agent mode) or **Cursor**.
4. **Copilot coding agent**: assign an issue to `Copilot` on GitHub, it works in the cloud and opens a PR. You still review it and you own it.
5. **Copilot code review**: request `Copilot` as a reviewer on your PR for a first pass.

Instructions file: `.github/copilot-instructions.md` (points to AGENTS.md).

## Cursor

1. Install Cursor. Check the student offer on cursor.com.
2. Open the repo folder. Use Agent mode, start with "plan only".

Rules file: `.cursor/rules/agents.mdc` (points to AGENTS.md).

## Gemini (Code Assist / Gemini CLI)

1. Gemini Code Assist for individuals: free VS Code / JetBrains extension, sign in with a Google account.
2. Gemini CLI: `npm install -g @google/gemini-cli`, run `gemini` in the repo.

Config: `.gemini/settings.json` makes Gemini read AGENTS.md.

## Claude Code, Codex and others

Also read AGENTS.md (Claude via `CLAUDE.md`, which imports it).

## The loop (any tool)

1. Paste the issue. Ask: *"Read AGENTS.md. Make a plan only: files, events, tests. Don't write code yet."*
2. Correct the plan.
3. *"Implement the plan. Write the test first. Run npm run check."*
4. Read the diff. Ask the agent to explain anything you don't understand.
5. Commit, push, open the PR.

## Rules

- You own every line. In review you must explain any line.
- Never paste secrets or real student data into a prompt.
- If the agent is stuck in a loop: stop, make the task smaller, start a new chat.
