// npm run paint: paints the drawings in src/world/drawings.ts into src/assets/painted, using the Edge or Chrome on
// this computer. The site shows those pictures, so nobody's phone has to do the painting.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { fingerprint } from './painted.mjs';

const root = process.cwd();
const OUT = join(root, 'src/assets/painted');
/** How many to paint at once. */
const HANDS = 4;

const browser = [
  process.env.BROWSER_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path));
if (!browser) throw new Error('No Chrome or Edge found. Set BROWSER_PATH to one.');

// A bare page on the site's own address, with its lettering
const fonts = readFileSync(join(root, 'index.html'), 'utf8').match(/<link href="https:\/\/fonts[^>]*>/)[0];
const page = { name: 'paint-page', configureServer: (server) => void server.middlewares.use('/paint', (_, res) => res.setHeader('content-type', 'text/html').end(`<!DOCTYPE html>${fonts}`)) };
const server = await createServer({ root, logLevel: 'error', plugins: [page], server: { port: 5199, hmr: false, watch: null } });
await server.listen();
const { port } = server.httpServer.address();

const profile = mkdtempSync(join(tmpdir(), 'paint-'));
const app = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const closed = new Promise((done) => app.once('exit', done));
try {
  const address = await new Promise((done, fail) => {
    let said = '';
    app.stderr.on('data', (chunk) => {
      const found = (said += chunk).match(/ws:\/\/\S+/);
      if (found) done(found[0]);
    });
    app.once('exit', () => fail(new Error(`The browser closed: ${said}`)));
  });
  const socket = new WebSocket(address);
  await new Promise((done) => (socket.onopen = done));
  const waiting = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message);
    waiting.delete(message.id);
  };
  const send = (method, params, sessionId) => new Promise((done) => (waiting.set(++id, done), socket.send(JSON.stringify({ id, method, params, sessionId }))));

  /** A tab that runs code on the page and hands back the result. */
  const tab = async () => {
    const { targetId } = (await send('Target.createTarget', { url: `http://localhost:${port}/paint` })).result;
    const { sessionId } = (await send('Target.attachToTarget', { targetId, flatten: true })).result;
    const run = async (expression) => {
      const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
      return result.result.value;
    };
    while (!(await run(`document.readyState === 'complete' && location.pathname === '/paint'`))) await new Promise((done) => setTimeout(done, 50));
    const lettering = await run(`Promise.all(['600', '700'].map((w) => document.fonts.load(w + ' 20px "Barlow Condensed"'))).then((sets) => sets.every((s) => s.length))`);
    if (!lettering) throw new Error('The lettering did not load. Is the computer online?');
    await run(`import('${server.config.base}src/world/drawings.ts').then((m) => void (window.drawings = m))`);
    return run;
  };

  const first = await tab();
  const names = await first('Object.keys(drawings.PAINTINGS)');
  const others = await Promise.all(Array.from({ length: HANDS - 1 }, tab));
  mkdirSync(OUT, { recursive: true });
  const pictures = {};
  const left = [...names];
  let changed = 0;
  let size = 0;
  await Promise.all(
    [first, ...others].map(async (run) => {
      for (let name = left.shift(); name; name = left.shift()) {
        const { at, file } = await run(`drawings.paintOne(${JSON.stringify(name)})`);
        const bytes = Buffer.from(file, 'base64');
        const path = join(OUT, `${name}.webp`);
        pictures[name] = at.map((n) => +n.toFixed(4));
        size += bytes.length;
        if (existsSync(path) && readFileSync(path).equals(bytes)) continue;
        writeFileSync(path, bytes);
        changed++;
      }
    }),
  );
  const gone = readdirSync(OUT).filter((file) => file.endsWith('.webp') && !names.includes(file.slice(0, -5)));
  for (const file of gone) rmSync(join(OUT, file));
  const lines = names.map((name) => `    ${JSON.stringify(name)}: [${pictures[name].join(', ')}]`);
  writeFileSync(join(OUT, 'pictures.json'), `{\n  "drawings": "${fingerprint(root)}",\n  "pictures": {\n${lines.join(',\n')}\n  }\n}\n`);
  console.log(`${names.length} drawings, ${Math.round(size / 1024)} KB. ${changed} changed, ${gone.length} removed.`);
  await send('Browser.close');
} finally {
  app.kill();
  await closed;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  await server.close();
}
