/**
 * 演示站页面自检工具
 * 用法：node scripts/demo/tools/check-page.js <url> [截图路径] [宽] [高]
 * 作用：无头 Chrome 打开页面，收集 console 警告/错误与未捕获异常，输出未覆盖接口清单，可选截图。
 * 依赖：本机 Chrome；Node 22 内置 WebSocket。
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const targetUrl = process.argv[2];
const shotPath = process.argv[3] || '';
const W = Number(process.argv[4] || 1440);
const H = Number(process.argv[5] || 900);
const PORT = 9333 + (Date.now() % 500);

if (!targetUrl) {
  console.error('缺少 URL');
  process.exit(1);
}

const profile = path.join(process.env.TEMP, 'demo-cdp-' + Date.now());
const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--remote-debugging-port=' + PORT,
  '--user-data-dir=' + profile,
  '--window-size=' + W + ',' + H,
  'about:blank'
], { stdio: 'ignore' });

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function getJson(p) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: PORT, path: p, timeout: 2000 }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

(async () => {
  let list = null;
  for (let i = 0; i < 60; i++) {
    try {
      list = await getJson('/json/list');
      if (list && list.some(t => t.type === 'page')) break;
    } catch (e) { /* 等端口就绪 */ }
    await sleep(300);
  }
  if (!list) { console.error('Chrome 未就绪'); chrome.kill(); process.exit(2); }

  const page = list.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const logs = [];
  const reqUrls = {};

  function send(method, params) {
    return new Promise(resolve => {
      const mid = ++id;
      pending.set(mid, resolve);
      ws.send(JSON.stringify({ id: mid, method, params: params || {} }));
    });
  }

  ws.addEventListener('message', ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
      return;
    }
    if (msg.method === 'Runtime.consoleAPICalled') {
      const type = msg.params.type;
      const text = (msg.params.args || []).map(a => {
        if (a.value !== undefined) return String(a.value);
        if (a.description) return a.description;
        return a.type;
      }).join(' ');
      if (type === 'warning' || type === 'error') logs.push({ type, text });
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      logs.push({ type: 'exception', text: (d.exception && (d.exception.description || d.exception.value)) || d.text });
    }
    if (msg.method === 'Network.requestWillBeSent') {
      reqUrls[msg.params.requestId] = msg.params.request.url;
    }
    if (msg.method === 'Network.responseReceived') {
      var st = msg.params.response.status;
      if (st >= 400) {
        logs.push({ type: 'http-' + st, text: msg.params.response.url });
      }
    }
    if (msg.method === 'Network.loadingFailed') {
      logs.push({ type: 'net-fail', text: (reqUrls[msg.params.requestId] || msg.params.requestId) + ' <- ' + msg.params.errorText });
    }
  });

  await new Promise(r => ws.addEventListener('open', r));
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Page.navigate', { url: targetUrl });
  await sleep(4000);

  // DEMO_EVAL：在页面加载 4 秒后执行的脚本，可用于点按钮、走流程
  if (process.env.DEMO_EVAL) {
    var evalRes = await send('Runtime.evaluate', { expression: process.env.DEMO_EVAL, awaitPromise: true });
    if (evalRes && evalRes.result && evalRes.result.value !== undefined) {
      console.log('=== eval 结果 ===');
      console.log(String(evalRes.result.value));
    }
    if (evalRes && evalRes.exceptionDetails) {
      console.log('=== eval 异常 ===');
      console.log(evalRes.exceptionDetails.text);
    }
    await sleep(4000);
  }

  if (shotPath) {
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    if (shot && shot.data) {
      fs.mkdirSync(path.dirname(shotPath), { recursive: true });
      fs.writeFileSync(shotPath, Buffer.from(shot.data, 'base64'));
    }
  }

  const unmatched = logs.filter(l => l.text.indexOf('未覆盖接口') !== -1);
  const netFails = logs.filter(l => l.type === 'net-fail' || l.type.indexOf('http-') === 0);
  const others = logs.filter(l => l.text.indexOf('未覆盖接口') === -1 && l.type !== 'net-fail' && l.type.indexOf('http-') !== 0);

  console.log('=== 未覆盖接口 (' + unmatched.length + ') ===');
  unmatched.forEach(l => console.log(l.text));
  console.log('=== 加载失败 / HTTP 4xx-5xx (' + netFails.length + ') ===');
  netFails.slice(0, 30).forEach(l => console.log('[' + l.type + '] ' + l.text));
  console.log('=== 其他警告/异常 (' + others.length + ') ===');
  others.slice(0, 20).forEach(l => console.log('[' + l.type + '] ' + l.text.slice(0, 300)));

  ws.close();
  chrome.kill();
  process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(3); });
