/**
 * 心飞外卖演示站 · 登录页预填
 * 演示账号 admin / 123456，打开即可直接点登录。
 */
(function () {
  'use strict';
  // Cloudflare Pages 会把 .../login.html 重定向成 .../login，两种路径都要认
  if (!/\/page\/login\/login(\.html)?$/.test(window.location.pathname)) { return; }

  function setValue(el, value) {
    if (!el || el.value === value) { return; }
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function fill() {
    var inputs = document.querySelectorAll('input');
    if (inputs.length < 2) { setTimeout(fill, 200); return; }
    var user = null;
    var pass = null;
    for (var i = 0; i < inputs.length; i++) {
      var t = (inputs[i].type || 'text').toLowerCase();
      if (!user && (t === 'text' || t === 'search')) { user = inputs[i]; }
      else if (!pass && t === 'password') { pass = inputs[i]; }
    }
    setValue(user, 'admin');
    setValue(pass, '123456');
    addTip();
  }

  /** 在线演示环境提示：说明账号已填、数据为本地假数据，只在演示产物里注入 */
  function addTip() {
    if (document.querySelector('.demo-credential-tip')) { return; }
    var btn = null;
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if ((btns[i].textContent || '').replace(/\s/g, '').indexOf('登录') !== -1) { btn = btns[i]; break; }
    }
    var tip = document.createElement('div');
    tip.className = 'demo-credential-tip';
    tip.style.cssText = 'margin:14px 0 0;padding:10px 12px;border-radius:8px;background:#fff8e6;color:#8a5a00;font-size:13px;line-height:1.6;text-align:left;';
    tip.textContent = '在线演示环境 · 账号已填入 admin / 123456，点「登录」即可进入；页面数据为本地假数据，不连后端。';
    if (btn && btn.parentNode) { btn.parentNode.insertBefore(tip, btn); }
    else if (document.body) { document.body.appendChild(tip); }
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fill); }
  else { fill(); }
})();
