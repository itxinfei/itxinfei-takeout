/**
 * 心飞外卖演示站 · 骑手登录预填
 * 只在骑手登录页生效：把演示手机号/密码填进 Vant 输入框，并在按钮上方给出提示。
 * 仍然需要用户手动点「登录」，保留登录动作。
 */
(function () {
  'use strict';
  // Cloudflare Pages 会把 /itxinfei-takeout/demo/rider/login.html 重定向成 /itxinfei-takeout/demo/rider/login，两种路径都要认
  if (!/\/rider\/login(\.html)?$/.test(location.pathname)) { return; }

  var PHONE = 'admin';
  var PASSWORD = '123456';

  function setValue(input, value) {
    if (!input) { return; }
    var proto = Object.getPrototypeOf(input);
    var desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) { desc.set.call(input, value); } else { input.value = value; }
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function fill() {
    var inputs = document.querySelectorAll('.van-field__control');
    if (inputs.length < 2) { return; }
    setValue(inputs[0], PHONE);
    setValue(inputs[1], PASSWORD);

    var btn = document.querySelector('.rider-btn.primary');
    if (!btn || document.querySelector('.demo-credential-tip')) { return; }
    var tip = document.createElement('div');
    tip.className = 'demo-credential-tip';
    tip.style.cssText = 'margin:12px 16px 0;padding:10px 12px;border-radius:8px;background:#fff8e6;color:#8a5a00;font-size:13px;line-height:1.6;';
    tip.textContent = '演示账号已填入：admin / 123456，点「登录」即可进入。';
    btn.parentNode.insertBefore(tip, btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(fill, 120); });
  } else {
    setTimeout(fill, 120);
  }
})();

