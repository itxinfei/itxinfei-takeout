/**
 * 心飞外卖演示站 · mock 引擎
 * 只存在于 docs/demo 产物里，用于拦截 axios 请求并返回本地假数据。
 * 注入位置在 axios 之后、request.js 之前，保证 request.js 里的登录守卫请求也能被接管。
 */
(function (win) {
  'use strict';

  var M = win.DemoMock = win.DemoMock || {};
  M.routes = M.routes || [];
  M.unmatched = M.unmatched || {};
  M.delay = 120;

  /** 后端统一成功响应：code=1 为成功 */
  M.ok = function (data) {
    return { code: 1, msg: 'success', data: data };
  };

  /** 后端统一失败响应：code=0 */
  M.fail = function (msg) {
    return { code: 0, msg: msg || '演示环境不支持该操作' };
  };

  /** 分页结构：records + list 双别名，兼容后台 48 处 res.data.list 读法 */
  M.page = function (rows, query) {
    var q = query || {};
    var current = Number(q.current || q.page || 1) || 1;
    var size = Number(q.size || q.pageSize || 10) || 10;
    var start = (current - 1) * size;
    var slice = rows.slice(start, start + size);
    return {
      records: slice,
      list: slice,
      total: rows.length,
      current: current,
      size: size,
      pages: Math.max(1, Math.ceil(rows.length / size) || 1)
    };
  };

  /**
   * 注册一条路由
   * @param {string} method get/post/put/delete
   * @param {RegExp|string} matcher 正则或完整路径（字符串按前缀匹配）
   * @param {Function} handler (ctx) => 响应体
   */
  M.register = function (method, matcher, handler) {
    M.routes.push({
      method: String(method || 'get').toLowerCase(),
      matcher: matcher,
      handler: handler
    });
  };

  function normalize(url) {
    var u = String(url == null ? '' : url).replace(/^https?:\/\/[^/]+/i, '');
    var q = u.indexOf('?');
    if (q >= 0) { u = u.slice(0, q); }
    if (!u) { u = '/'; }
    return u;
  }

  function bodyOf(config) {
    var d = config && config.data;
    if (!d) { return {}; }
    if (typeof d === 'string') {
      try { return JSON.parse(d); } catch (e) { return {}; }
    }
    return d;
  }

  function matches(matcher, path) {
    if (matcher instanceof RegExp) { return matcher.test(path); }
    return path === matcher || path.indexOf(matcher) === 0;
  }

  function find(method, path) {
    for (var i = 0; i < M.routes.length; i++) {
      var r = M.routes[i];
      if (r.method === method && matches(r.matcher, path)) { return r; }
    }
    return null;
  }

  /** 未命中时的兜底：分页给空页，列表给空数组，写操作回成功 */
  M.fallback = function (method, path, query) {
    if (method === 'get') {
      if (/\/page$|\/page\/|\/list$|\/records$/.test(path)) {
        return M.ok(M.page([], query));
      }
      return M.ok({});
    }
    return M.ok(null);
  };

  /** 生成 adapter 函数 */
  M.adapterFor = function (label) {
    return function (config) {
      var path = normalize(config.url);
      var method = String(config.method || 'get').toLowerCase();
      var query = config.params || {};
      var body = bodyOf(config);
      var route = find(method, path);

      return new Promise(function (resolve) {
        win.setTimeout(function () {
          var payload;
          if (route) {
            try {
              payload = route.handler({ path: path, method: method, query: query, body: body, config: config });
            } catch (e) {
              if (win.console) { win.console.error('[demo-mock] 处理器异常', path, e); }
              payload = M.fail('演示数据异常');
            }
          } else {
            var key = method.toUpperCase() + ' ' + path;
            M.unmatched[key] = (M.unmatched[key] || 0) + 1;
            if (win.console && win.console.warn) {
              win.console.warn('[demo-mock][' + (label || 'demo') + '] 未覆盖接口:', key);
            }
            payload = M.fallback(method, path, query);
          }
          resolve({
            data: payload,
            status: 200,
            statusText: 'OK',
            headers: { 'content-type': 'application/json;charset=utf-8' },
            config: config,
            request: {}
          });
        }, (M.delayFor && M.delayFor(path)) || M.delay);
      });
    };
  };

  /** 装到全局 axios defaults：request.js 里 create() 出来的实例自动继承 */
  M.installGlobal = function (axiosRef, label) {
    if (!axiosRef || !axiosRef.defaults) { return; }
    axiosRef.defaults.adapter = M.adapterFor(label);
    if (win.console) {
      win.console.info('[demo-mock][' + (label || 'demo') + '] 全局接管 ' + M.routes.length + ' 条接口');
    }
  };

  /** 装到已存在的实例上（兜底） */
  M.install = function (instance, label) {
    if (!instance || !instance.defaults) { return; }
    instance.defaults.adapter = M.adapterFor(label);
    if (win.console) {
      win.console.info('[demo-mock][' + (label || 'demo') + '] 实例接管 ' + M.routes.length + ' 条接口');
    }
  };

  /**
   * 接管 window.fetch：demo 页里仍有少量 fetch 直连（如 base.js 拉 /restaurant/info 换店名），
   * 不拦会打到真实后端 404。静态资源（含扩展名或 demo 前缀）一律放行，走真网络。
   */
  M.installFetch = function (label) {
    if (!win.fetch || win.fetch.__demoFetch) { return; }
    var orig = win.fetch;
    var staticRe = /\.(png|jpg|jpeg|gif|webp|svg|css|js|json|ico|woff2?|ttf|mp3|mp4)(\?|$)/i;

    var wrapped = function (input, init) {
      var url = typeof input === 'string' ? input : ((input && input.url) || '');
      var path = normalize(url);
      if (path.indexOf('/itxinfei-takeout/demo/') === 0 || staticRe.test(path) || path.indexOf('./') === 0 || path.indexOf('../') === 0) {
        return orig.apply(win, arguments);
      }
      var method = String((init && init.method) || (input && input.method) || 'get').toLowerCase();
      var route = find(method, path);
      var payload;
      if (route) {
        try {
          payload = route.handler({ path: path, method: method, query: {}, body: {}, config: {} });
        } catch (e) {
          if (win.console) { win.console.error('[demo-mock] fetch 处理器异常', path, e); }
          payload = M.fail('演示数据异常');
        }
      } else {
        var key = method.toUpperCase() + ' ' + path;
        M.unmatched[key] = (M.unmatched[key] || 0) + 1;
        if (win.console && win.console.warn) {
          win.console.warn('[demo-mock][' + (label || 'demo') + '] 未覆盖接口(fetch):', key);
        }
        payload = M.fallback(method, path, {});
      }
      var json = JSON.stringify(payload);
      return new Promise(function (resolve) {
        win.setTimeout(function () {
          if (win.Response) {
            resolve(new win.Response(json, { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } }));
          } else {
            resolve({ ok: true, status: 200, json: function () { return Promise.resolve(JSON.parse(json)); }, text: function () { return Promise.resolve(json); } });
          }
        }, 60);
      });
    };
    wrapped.__demoFetch = true;
    win.fetch = wrapped;
  };

  /**
   * 接管 XMLHttpRequest：C 端 common.js 的 loadEnums 用原生 XHR 拉 /api/meta/enums，
   * axios adapter 拦不到，不接管就会打到真实后端 404。未命中路由时转发给原生 XHR。
   */
  M.installXhr = function (label) {
    if (!win.XMLHttpRequest || win.XMLHttpRequest.__demoXhr) { return; }
    var Native = win.XMLHttpRequest;
    var staticRe = /\.(png|jpg|jpeg|gif|webp|svg|css|js|json|ico|woff2?|ttf|mp3|mp4)(\?|$)/i;

    function DemoXHR() {
      this.readyState = 0;
      this.status = 0;
      this.responseText = '';
      this.response = '';
      this.onreadystatechange = null;
      this.onload = null;
      this.onerror = null;
      this._native = null;
      this._method = 'get';
      this._url = '';
    }

    DemoXHR.prototype.open = function (m, u, async) {
      this._method = String(m || 'get').toLowerCase();
      this._url = u;
      this._async = async !== false;
      if (this._native) { this._native.open(m, u, async); }
    };
    DemoXHR.prototype.setRequestHeader = function (k, v) {
      if (this._native) { this._native.setRequestHeader(k, v); }
    };
    DemoXHR.prototype.getAllResponseHeaders = function () {
      return this._native ? this._native.getAllResponseHeaders() : 'content-type: application/json';
    };
    DemoXHR.prototype.getResponseHeader = function (k) {
      return this._native ? this._native.getResponseHeader(k) : 'application/json';
    };
    DemoXHR.prototype.abort = function () {
      if (this._native) { this._native.abort(); }
    };
    DemoXHR.prototype.send = function (body) {
      var self = this;
      var path = normalize(this._url);
      if (path.indexOf('/itxinfei-takeout/demo/') === 0 || staticRe.test(path)) {
        return this._passThrough(body);
      }
      var route = find(this._method, path);
      if (!route) {
        var key = this._method.toUpperCase() + ' ' + path;
        M.unmatched[key] = (M.unmatched[key] || 0) + 1;
        if (win.console && win.console.warn) {
          win.console.warn('[demo-mock][' + (label || 'demo') + '] 未覆盖接口(xhr):', key);
        }
      }
      var payload;
      if (route) {
        try {
          payload = route.handler({ path: path, method: this._method, query: {}, body: body || {}, config: {} });
        } catch (e) {
          payload = M.fail('演示数据异常');
        }
      } else {
        payload = M.fallback(this._method, path, {});
      }
      var json = JSON.stringify(payload);
      win.setTimeout(function () {
        self.readyState = 4;
        self.status = 200;
        self.responseText = json;
        self.response = json;
        if (self.onreadystatechange) { self.onreadystatechange(); }
        if (self.onload) { self.onload(); }
      }, 60);
    };
    DemoXHR.prototype._passThrough = function (body) {
      var self = this;
      var x = new Native();
      this._native = x;
      x.onreadystatechange = function () {
        self.readyState = x.readyState;
        self.status = x.status;
        self.responseText = x.responseText;
        self.response = x.response;
        if (self.onreadystatechange) { self.onreadystatechange(); }
      };
      x.onload = function () { if (self.onload) { self.onload(); } };
      x.onerror = function () { if (self.onerror) { self.onerror(); } };
      x.open(this._method.toUpperCase(), this._url, this._async !== false);
      try { x.send(body); } catch (e) { /* 忽略重复 send */ }
    };
    DemoXHR.__demoXhr = true;
    win.XMLHttpRequest = DemoXHR;
  };

  /* 演示站不连实时通道：把 EventSource 换成空实现，避免 SSE 404 与无限重连 */
  if (win.EventSource && !win.__demoEventSourceStub) {
    win.__demoEventSourceStub = function () {
      var noop = function () {};
      return {
        url: '',
        readyState: 2,
        withCredentials: false,
        onopen: null,
        onmessage: null,
        onerror: null,
        addEventListener: noop,
        removeEventListener: noop,
        dispatchEvent: function () { return false; },
        close: noop
      };
    };
    win.EventSource = win.__demoEventSourceStub;
  }

  /**
   * 头像地址：站内静态 SVG（姓氏首字），按访问路径推断 demo 前缀，本地 / CF / GH 通用
   * @param {string} name 姓名
   * @param {number} idx 序号，用于取图
   */
  M.avatar = function (name, idx) {
    var p = (win.location && win.location.pathname) || '';
    var i = p.indexOf('/demo/');
    var base = i >= 0 ? p.slice(0, i) : '/itxinfei-takeout';
    return base + '/demo/assets/img/avatars/av' + ((Number(idx) || 0) % 8 + 1) + '.svg';
  };
})(window);
