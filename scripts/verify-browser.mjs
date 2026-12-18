// Each run owns its loopback server. Never attach QA to a developer's open tab.
import { createServer } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { serve } from './preview.mjs';

const server = createServer(serve);
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  const response = await fetch(origin + '/');
  if (!response.ok) throw new Error('Preview HTTP ' + response.status);
  await response.body.cancel();
  for (const suite of ['scripts/browser-qa.mjs', 'scripts/homicide-qa.mjs', 'scripts/changelog-qa.mjs']) {
    const child = spawn(process.execPath, [suite], {
      stdio: 'inherit', env: { ...process.env, TL_BASE: origin }
    });
    const [code, signal] = await once(child, 'exit');
    if (code !== 0) throw new Error(suite + ' failed (' + (signal || code) + ')');
  }
} finally {
  server.close();
  server.closeAllConnections();
}
