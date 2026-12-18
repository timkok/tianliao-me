// Read-only. Never print tokens, remotes, local paths or authentication logs.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
function probe(cmd, ...args) {
  const r = spawnSync(cmd, args, { encoding:'utf8', timeout:15000, stdio:['ignore','pipe','pipe'] });
  return r.status === 0 ? r.stdout.trim() : '';
}
function check(name, ok) {
  console.log(ok ? 'OK' : 'CHECK', name);
  if (!ok) process.exitCode = 1;
}
const [major,minor] = process.versions.node.split('.').map(Number);
check('Node 22.12+', major > 22 || (major === 22 && minor >= 12));
check('Full source checkout', ['scripts/centers.py','registry.json','public','design'].every(f=>existsSync(f)));
check('Python 3.11+ and build packages', probe('python3','-c',
  'import sys, bs4, PIL, qrcode, zxingcpp; print(sys.version_info >= (3,11))') === 'True');
for (const [name, expected] of [['jsdom','27.4.0'],['playwright','1.60.0']]) {
  let version;
  try { version = require(name+'/package.json').version; } catch {}
  check(name+' '+expected, version === expected);
}
try {
  const browser = await require('playwright').chromium.launch();
  await browser.close();
  check('Chromium launch', true);
} catch { check('Chromium launch', false); }
const sha = probe('git','rev-parse','--verify','HEAD');
console.log('Local HEAD', /^[0-9a-f]{40}$/.test(sha) ? sha : 'unavailable');
const role = probe('gh','api','repos/timkok/tianliao-me','--jq','.permissions.push');
console.log('GitHub CLI push permission (advisory):', role==='true'?'reported':role==='false'?'not granted':'unknown');
console.log('Connector and cloud agents have separate credentials. Only a remote commit and draft PR prove write access.');
