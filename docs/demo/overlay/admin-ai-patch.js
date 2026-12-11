/**
 * 心飞外卖演示站 · AI 供应商配置补丁
 * 后台 ai/provider-config.html 调用 window.aiBackendApi，但页面未引入 api/ai.js（源码缺依赖），
 * 演示站用本补丁接上接口，路径与 src/main/resources/itxinfei-takeout/demo/admin/api/ai.js 保持一致。
 */
(function (win) {
  'use strict';
  if (win.aiBackendApi) { return; }

  function call(method, url, data) {
    if (!win.axios) { return Promise.resolve({ code: 0, msg: 'axios 未就绪' }); }
    return win.axios({ url: url, method: method, data: data }).then(function (r) {
      return (r && r.data) || { code: 0, msg: '空响应' };
    });
  }

  win.aiBackendApi = {
    providerList: function () { return call('get', '/admin/ai/provider/list'); },
    providerActive: function () { return call('get', '/admin/ai/provider/active'); },
    providerGet: function (id) { return call('get', '/admin/ai/provider/get/' + id); },
    providerAdd: function (data) { return call('post', '/admin/ai/provider/add', data); },
    providerUpdate: function (data) { return call('put', '/admin/ai/provider/update/' + (data && data.id), data); },
    providerDelete: function (id) { return call('delete', '/admin/ai/provider/delete/' + id); },
    providerActivate: function (id) { return call('post', '/admin/ai/provider/activate/' + id); },
    providerTest: function (id) { return call('get', '/admin/ai/provider/test/' + id); },
    providerInitPresets: function () { return call('post', '/admin/ai/provider/init-presets'); },
    providerFetchModels: function () { return call('get', '/admin/ai/provider/models'); },
    getStatus: function () { return call('get', '/api/ai/status'); }
  };
})(window);
