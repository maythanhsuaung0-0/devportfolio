import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function openChromium(t) {
  const profile = await mkdtemp(join(tmpdir(), 'portfolio-browser-'));
  const args = ['--headless', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'];
  if (process.env.CHROMIUM_NO_SANDBOX === '1') args.unshift('--no-sandbox');
  const browser = spawn(process.env.CHROMIUM_PATH || 'chromium', args, {
    stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'],
  });
  const send = connect(browser);
  t.after(async () => {
    if (browser.exitCode === null && browser.signalCode === null && browser.pid) {
      const exited = once(browser, 'exit');
      await send('Browser.close').catch(() => browser.kill());
      await exited;
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 3 });
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

  return (method, params) => send(method, params, sessionId);
}

function connect(browser) {
  const pending = new Map();
  let nextId = 0;
  let buffer = '';
  const fail = error => {
    for (const { reject } of pending.values()) reject(error);
    pending.clear();
  };
  browser.on('error', fail);
  browser.on('exit', () => fail(new Error('Chromium closed')));
  browser.stdio[3].on('error', fail);
  browser.stdio[4].setEncoding('utf8').on('data', chunk => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\0')) >= 0) {
      const { id, result, error } = JSON.parse(buffer.slice(0, end));
      buffer = buffer.slice(end + 1);
      const request = pending.get(id);
      if (!request) continue;
      pending.delete(id);
      if (error) request.reject(new Error(error.message));
      else request.resolve(result);
    }
  });

  return (method, params, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}

