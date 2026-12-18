# One contribution workflow / 统一开发流程

For ChatGPT Mac (Codex), Claude Code, GitHub Copilot and other Git clients. Read [AGENTS.md](AGENTS.md) first. Use only the public frontend repository. A desktop chat with read access may lack a writable checkout. Local Git, a hosted agent and a GitHub connector can each have different credentials.

## 1. Select the repository and capture the baseline

Choose timkok/tianliao-me. On a Mac, open the cloned project folder in Codex or Claude Code. A cloud agent can select the same repository and main branch. On GitHub, assign a scoped issue to Copilot. Check the actual agent's PR and files before relying on its report.

In a clean clone, use a fresh descriptive branch for each task.

    git fetch origin main
    git rev-parse origin/main
    git switch -c topic/short-description origin/main

For hosted sessions that already have a task branch, verify its base instead of switching. Connectors can read main by SHA, create a branch at that SHA, and commit only reviewed paths on top of its tree. Avoid overwriting concurrent edits. Never paste credentials into a task.

## 2. Install and verify

Use Node 22.12+, Python 3.11+ and the CJK font instructions in README.md. Use a case-sensitive volume on Mac if checkout reports collisions. Work from repository root.

    python3 -m venv .venv
    . .venv/bin/activate
    python3 -m pip install -r requirements.txt
    npm install --no-save --no-package-lock --ignore-scripts jsdom@27.4.0 playwright@1.60.0
    npx --no-install playwright install chromium
    npm run doctor
    npm run verify:all

Linux runners may need Playwright's --with-deps option. The doctor checks local dependencies and browser launch. GitHub CLI permission is advisory. A missing CLI session does not describe an app's connector.

The full command runs the existing build, tests, QR, HTTP, DOM and interaction checks, followed by eight-width browser QA and the homicide study suite on an isolated loopback port. Inspect the affected views in both languages, light and dark, including 320, 375 and desktop sizes. Check input, keyboard and downloads. Review qa-preview/ locally. Keep private logs out of commits. If an environment cannot run a step, record the gap and wait for equivalent CI evidence before release.

## 3. Submit and verify the draft

Review git status, untracked files, git diff and git diff --cached. Stage only the intended files. Run git diff --cached --check. Commit and push the topic branch with git push -u origin HEAD. Use the GitHub UI or gh pr create --draft --base main and follow the PR template. For a connector, use the corresponding create-PR operation. Verify the remote head SHA, changed files and draft status. If write access is missing, provide a reviewed patch against the recorded SHA. Never mark patch delivery as a successful push.

## Compatibility probe / 跨客户端实测

Paste the following in the client being tested, once per client.

> 在 timkok/tianliao-me 最新 main 的独立分支上，先阅读 AGENTS.md 和 CONTRIBUTING.md。仅在 design/homicide.html 顶部加一行含客户端名称的 HTML 注释。运行完整检查，提交并推送，创建标题以 [TEST ONLY] 开头的草稿 PR。返回客户端、基线 SHA、提交 SHA、PR 地址、变更文件和未完成检查。不要合并或部署。

Record each stage separately. A blank planning commit proves no file edit. Confirm a one-file diff and a remote commit made by the requested client. Close test PRs without merging. For real changes follow [RELEASE.md](RELEASE.md).
