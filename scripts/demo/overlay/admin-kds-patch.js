/**
 * 心飞外卖演示站 · 后厨 KDS 补丁
 * 后台 kds/board.html 调用 window.kdsApi，但产品源码未引入对应 api 脚本（页面自身缺依赖），
 * 演示站用本补丁接上接口，数据全部来自 admin-mock-c.js 的 GET /kds/board。
 */
(function (win) {
  'use strict';
  if (win.kdsApi) { return; }

  function call(method, path) {
    if (!win.axios) { return Promise.resolve({ data: null }); }
    return win.axios({ url: path, method: method }).then(function (r) {
      var body = r && r.data;
      // 页面按 res.code === '1' + res.data 消费；这里把 axios 的 { code, msg, data } 原样透出
      return {
        code: body && body.code !== undefined ? body.code : 1,
        msg: body && body.msg ? body.msg : 'success',
        data: body && body.data !== undefined ? body.data : body
      };
    });
  }

  win.kdsApi = {
    board: function () { return call('get', '/kds/board'); },
    start: function (id) { return call('post', '/kds/start'); },
    ready: function (id) { return call('post', '/kds/ready'); },
    finish: function (id) { return call('post', '/kds/finish'); },
    cancel: function (id) { return call('post', '/kds/cancel'); },
    toggleUrgent: function (id) { return call('post', '/kds/urgent'); }
  };
})(window);
