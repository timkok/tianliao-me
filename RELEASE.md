# Release / 发布

A draft PR is the common handoff. Only the owner authorizes publication of a specific PR. Prior authorizations do not carry forward.

1. Verify the main base, exact draft head, changed files, privacy review, affected-route screenshots, regression evidence and passing GitHub Actions for that head. Resolve failures and repeat checks on any new head. Never merge a test probe.
2. Record explicit owner approval for this PR in the conversation. Mark ready only after approval. The owner account timkok must perform the merge. If an agent uses a bot identity, stop at the reviewed PR for owner merge. Match the reviewed head SHA when merging. Never push directly to main.
3. Record the resulting main SHA. Check the public preview and release trigger separately. The existing private pipeline validates the merged PR and owner, rebuilds, runs regression tests, stages, smoke-tests and promotes. Contributors need no production secrets. A green trigger alone does not establish deployment.
4. Wait for promotion and verify the actual affected routes at https://tianliao.me/ in both languages. Check status, content and relevant assets, downloads and interactive behavior. Confirm the new version, not a cached previous page. Report PR, commit, production URLs, checks and gaps.
5. On failure stop promotion where possible and report the failed stage. For rollback create a focused revert PR from current main, preserve unrelated changes, rerun the same checks and obtain separate release approval. Keep DNS, access, billing and production bindings unchanged.
