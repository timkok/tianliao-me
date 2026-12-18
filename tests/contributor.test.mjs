import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(path,'utf8');

test('All agent entry points lead to the same review policy', () => {
  for (const path of ['CLAUDE.md','GEMINI.md','.github/copilot-instructions.md']) {
    assert.match(read(path), /AGENTS\.md/);
    assert.match(read(path), /CONTRIBUTING\.md/);
  }
  assert.match(read('.github/pull_request_template.md'), /RELEASE\.md/);
});

test('Full verification keeps public checks and both browser suites', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  assert.equal(scripts['verify:all'], 'npm run verify && npm run verify:browser');
  for (const step of ['npm run build','npm test','http-audit.mjs','dom-qa.cjs','interaction-qa.cjs','roadbook-dom.cjs']) {
    assert.ok(scripts.verify.includes(step), step);
  }
  const runner = read('scripts/verify-browser.mjs');
  for (const suite of ['scripts/browser-qa.mjs','scripts/homicide-qa.mjs']) assert.ok(runner.includes(suite));
});
