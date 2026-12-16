import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
const flow = read('.github/workflows/release-trigger.yml', 'utf8');
test('release trigger runs only after merges to main, with no repository permissions', () => {
 assert.match(flow, /on:\n  push:\n    branches: \[main\]\n/);
 assert.doesNotMatch(flow, /pull_request|workflow_run|issue_comment/);
 assert.match(flow, /^permissions: \{\}$/m);
 assert.match(flow, /environment: release/);
});
test('release trigger only starts the release workflow and names no private resource', () => {
 assert.equal((flow.match(/gh workflow run prepare\.yml/g) || []).length, 1);
 assert.doesNotMatch(flow, /checkout|tianliao-runtime|wrangler|cloudflare|curl /i);
 assert.match(flow, /secrets\.RELEASE_TRIGGER_TOKEN/);
 assert.match(flow, /vars\.RELEASE_REPO/);
});
