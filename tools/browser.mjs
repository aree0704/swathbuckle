// A small driver for a headless browser over the DevTools protocol, with the game served beside it.
// The browser's path comes from the CHROME variable, or from the untracked file .work/chrome-path.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

function browserPath() {
  if (process.env.CHROME) return process.env.CHROME;
  const noted = join(root, '.work/chrome-path');
  if (existsSync(noted)) return readFileSync(noted, 'utf8').trim();
  throw new Error('Set CHROME to the path of a headless Chrome');
}

export async function openBrowser({ width = 1280, height = 800 } = {}) {
  const port = 20000 + Math.floor(Math.random() * 20000);
  const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(port)], { stdio: 'ignore' });
  const profile = join(root, `.work/profile-${port}`);
  mkdirSync(profile, { recursive: true });
  const chrome = spawn(browserPath(), [
    '--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    `--window-size=${width},${height}`, `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((done, fail) => {
    let text = '';
    const timer = setTimeout(() => fail(new Error('the browser did not start')), 20000);
    chrome.stderr.on('data', (chunk) => {
      text += chunk;
      const found = /DevTools listening on (ws:\S+)/.exec(text);
      if (found) { clearTimeout(timer); done(found[1]); }
    });
    chrome.on('exit', () => fail(new Error('the browser stopped')));
  });
  const link = await connect(address);
  const close = async () => {
    link.socket.close();
    chrome.kill();
    server.kill();
    await pause(300);
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* a slow exit leaves the folder for the next clean-up */ }
  };
  return { origin: `http://127.0.0.1:${port}`, newPage: (w, h) => newPage(link, w, h), close };
}

async function connect(address) {
  const socket = new WebSocket(address);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
  let id = 0;
  const waiting = new Map();
  const listeners = new Map();
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const { done, fail } = waiting.get(message.id) ?? {};
      waiting.delete(message.id);
      if (message.error) fail?.(new Error(message.error.message));
      else done?.(message.result);
    } else listeners.get(message.sessionId)?.(message);
  };
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => {
    id++;
    waiting.set(id, { done, fail });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });
  return { socket, send, listeners };
}

async function newPage(link, width, height) {
  const { targetId } = await link.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await link.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => link.send(method, params, sessionId);
  const problems = [];
  const requests = [];
  // Set by the first uncaught error, so that nobody waits for a page that has already stopped.
  const page = { failed: false };
  link.listeners.set(sessionId, ({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') {
      page.failed = true;
      problems.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    }
    if (method === 'Runtime.consoleAPICalled' && (params.type === 'error' || params.type === 'warning')) {
      const text = params.args.map((a) => a.value ?? a.description ?? '').join(' ');
      if (!/GPU stall|GL Driver Message/.test(text)) problems.push(text);
    }
    if (method === 'Log.entryAdded' && params.entry.level === 'error') problems.push(`${params.entry.text} ${params.entry.url ?? ''}`);
    if (method === 'Network.requestWillBeSent') requests.push(params.request.url);
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  return {
    problems,
    requests,
    send,
    evaluate,
    go: (url) => send('Page.navigate', { url }),
    async waitFor(expression, limit = 60000) {
      const until = Date.now() + limit;
      while (Date.now() < until) {
        await pause(250);
        if (page.failed) return false;
        try { if (await evaluate(expression)) return true; } catch { /* the page is still loading */ }
      }
      return false;
    },
    async capture({ quality = 90, scale = 1, clip }) {
      const area = clip ?? { x: 0, y: 0, width, height };
      const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { ...area, scale } });
      return Buffer.from(data, 'base64');
    },
    async press(code, name = code, down = true) {
      await send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', code, key: name });
    },
    close: () => link.send('Target.closeTarget', { targetId }),
  };
}
