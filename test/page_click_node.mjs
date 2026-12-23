// da2-nx-installer (2026-12-23): the page itself, driven as a player uses it: files set on its own inputs, its own
// "Create the zip" button pressed, the download saved by the browser through sw.js. Needs a Chrome started with
//   chrome --headless=new --remote-debugging-port=9333 --user-data-dir=<scratch folder> --no-first-run --disable-extensions about:blank
// and the page served (python serve.py 8193 .). Then:
//   node test/page_click_node.mjs <game .iso> <update package> <download folder>
// The zip is then checked by test/check_zip.py. Game data: never commit or share it.
import path from 'node:path';

const [iso, update, folder] = process.argv.slice(2).map((p) => path.resolve(p));
const PAGE = process.env.PAGE || 'http://127.0.0.1:8193/', DEBUG = process.env.DEBUG_PORT || 'http://127.0.0.1:9333';
const target = (await (await fetch(`${DEBUG}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let next = 0;
const waiting = new Map(), download = {};
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) {
    const { resolve, reject } = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.error) reject(new Error(m.error.message)); else resolve(m.result);
  } else if (m.method === 'Browser.downloadWillBegin') console.log(`download: ${m.params.suggestedFilename}`);
  else if (m.method === 'Browser.downloadProgress') Object.assign(download, m.params);
  else if (m.method === 'Runtime.exceptionThrown') console.log(`EXCEPTION ${m.params.exceptionDetails.text}`);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  waiting.set(++next, { resolve, reject });
  ws.send(JSON.stringify({ id: next, method, params }));
});
const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(what, expression, seconds) {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await sleep(500)) if (await run(expression)) return;
  throw new Error(`waited ${seconds} s for ${what}`);
}
async function setFile(id, file) {
  const { root } = await send('DOM.getDocument');
  const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: `#${id}` });
  await send('DOM.setFileInputFiles', { nodeId, files: [file] });
}
const text = (id) => run(`document.getElementById('${id}').textContent`);

await send('Page.enable'); await send('Runtime.enable'); await send('DOM.enable');
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: folder, eventsEnabled: true });
await send('Page.navigate', { url: PAGE });
await until('the page', `document.getElementById('version')?.textContent && !document.getElementById('update-step').hidden`, 60);
console.log(await text('version'), '| the button is off before a choice:', await run(`document.getElementById('create').disabled`));
for (const [id, box, chosen, file] of [['iso', 'detected', 'chosen', iso], ['update', 'update-detected', 'update-chosen', update]]) {
  await setFile(id, file);
  await until(id, `/ (good|bad)$/.test(document.getElementById('${box}').className)`, 300);
  console.log(`${await text(chosen)}\n  ${await run(`document.getElementById('${box}').className`)}: ${await text(box)}`);
}
console.log('options:', await run(`[...document.querySelectorAll('.option:not([hidden]) > input')].map((i) => i.id + '=' + i.checked).join(' ')`));
if (await run(`document.getElementById('create').disabled`)) throw new Error('the button stays off');
await run(`document.getElementById('create').click()`);
await until('the end', `/Finished in|Error:/.test(document.getElementById('log').textContent)`, 1500);
console.log(await run(`[...document.getElementById('log').children].map((d) => d.textContent).slice(-12).join('\\n')`));
for (let i = 0; i < 240 && download.state !== 'completed'; ++i) await sleep(500);
console.log(`browser: ${download.state}, ${download.receivedBytes} bytes`);
ws.close();
process.exit(download.state === 'completed' ? 0 : 1);
