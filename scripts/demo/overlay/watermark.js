/**
 * 心飞外卖演示站 · 水印
 * 只在顶层窗口显示，iframe 子页不重复挂。
 */
(function () {
  'use strict';
  if (window.top !== window.self) { return; }
  if (document.getElementById('xf-demo-watermark')) { return; }

  function add() {
    var el = document.createElement('div');
    el.id = 'xf-demo-watermark';
    el.textContent = '演示环境 · 心飞软件';
    el.style.cssText = [
      'position:fixed',
      'right:12px',
      'bottom:12px',
      'z-index:2147483000',
      'padding:2px 8px',
      'font:12px/1.6 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif',
      'color:rgba(0,0,0,.45)',
      'background:rgba(255,255,255,.72)',
      'border:1px solid rgba(0,0,0,.08)',
      'border-radius:4px',
      'pointer-events:none',
      'user-select:none',
      'letter-spacing:.02em'
    ].join(';');
    document.body.appendChild(el);
  }

  if (document.body) { add(); }
  else { document.addEventListener('DOMContentLoaded', add); }
})();
