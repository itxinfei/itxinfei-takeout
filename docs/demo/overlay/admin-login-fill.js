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
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fill); }
  else { fill(); }
})();
