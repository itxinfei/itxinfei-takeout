/**
 * 心飞外卖演示站 · 点餐端假数据
 * 覆盖门店信息、菜品分类、订单、会员中心、地址等首屏接口。
 */
(function (win) {
  'use strict';
  var M = win.DemoMock;
  if (!M) { return; }

  var ok = M.ok;
  var page = M.page;
  var reg = M.register;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function today(offset) {
    var d = new Date();
    if (offset) { d.setDate(d.getDate() + offset); }
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* 菜单分段渲染依赖 IntersectionObserver（root 为菜单滚动面板）。
     演示站里该面板在无头/桌面浏览器下高度异常，区块永远不进视口 → 菜品列表空白。
     这里换成「观察即视为进入视口」的实现，强制全量渲染；数据量小，无性能负担。 */
  if (win.IntersectionObserver) {
    var DemoIO = function (cb) {
      var self = this;
      this._cb = cb;
      this.observe = function (el) {
        win.setTimeout(function () { cb([{ target: el, isIntersecting: true, intersectionRatio: 1 }], self); }, 0);
      };
      this.unobserve = function () {};
      this.disconnect = function () {};
      this.takeRecords = function () { return []; };
    };
    win.IntersectionObserver = DemoIO;
  }

  /* ================= 门店与菜品 ================= */

  reg('get', /^\/restaurant\/delivery-fee-preview$/, function () {
    return ok({ fee: 3, deliveryFee: 3, amount: 3, distance: 1.2, estimateMinutes: 35 });
  });
  reg('get', /^\/restaurant\/info$/, function () {
    return ok({
      id: 1,
      name: '心飞餐厅（演示店）',
      logo: '',
      businessHours: '09:00-22:00',
      address: '湖北省黄冈市黄州区演示路 1 号',
      phone: '0713-8888888',
      notice: '演示环境，菜品与订单均为虚构数据',
      deliveryFee: 3,
      minAmount: 20,
      deliveryTime: 35
    });
  });

  var categories = [
    { id: 1, name: '招牌热菜', sort: 1, type: 1, status: 1 },
    { id: 2, name: '凉菜', sort: 2, type: 1, status: 1 },
    { id: 3, name: '主食', sort: 3, type: 1, status: 1 },
    { id: 4, name: '饮品', sort: 4, type: 1, status: 1 }
  ];

  var dishNames = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '番茄炒蛋', '香辣鸡腿堡', '麻辣香锅', '干锅花菜', '冰镇酸梅汤', '蛋炒饭', '红糖糍粑', '蒜蓉西兰花', '手工水饺'];
  var dishRows = dishNames.map(function (n, idx) {
    return {
      id: 200 + idx,
      name: n,
      categoryId: categories[idx % categories.length].id,
      categoryName: categories[idx % categories.length].name,
      price: 12 + (idx % 6) * 6,
      image: '',
      status: 1,
      sales: 30 + idx * 5,
      description: n + '，演示菜品',
      specs: [{ name: '标准份', price: 12 + (idx % 6) * 6 }]
    };
  });

  reg('get', /^\/dish\/list$/, function (ctx) {
    var q = ctx.query || {};
    var list = dishRows.slice();
    if (q.categoryId !== undefined && q.categoryId !== '') {
      list = list.filter(function (d) { return String(d.categoryId) === String(q.categoryId); });
    }
    if (q.status !== undefined && q.status !== '') {
      list = list.filter(function (d) { return String(d.status) === String(q.status); });
    }
    return ok(list);
  });
  reg('get', /^\/dish\/page$/, function (ctx) { return ok(page(dishRows, ctx.query)); });
  reg('get', /^\/dish\/\d+$/, function (ctx) {
    var id = Number(ctx.path.split('/').pop());
    return ok(dishRows.filter(function (d) { return d.id === id; })[0] || dishRows[0]);
  });
  reg('get', /^\/category\/list$/, function () { return ok(categories); });

  /* ================= 当前用户 ================= */

  var me = {
    id: 1,
    name: '演示用户',
    nickname: '演示用户',
    phone: '13800008888',
    avatar: '',
    isMember: true,
    memberId: 1,
    levelId: 3,
    levelName: '金卡会员',
    points: 1280,
    balance: 66.5,
    couponCount: 4,
    growth: 1280
  };

  reg('get', /^\/api\/member\/member\/my-info$/, function () { return ok(me); });
  reg('get', /^\/api\/member\/member\/my-levels$/, function () {
    return ok([{ levelId: 3, levelName: '金卡会员', growth: 1280, nextGrowth: 2000, discount: 0.9 }]);
  });
  reg('get', /^\/api\/member\/member\/my-points$/, function (ctx) {
    var rows = [];
    for (var i = 0; i < 8; i++) {
      rows.push({ id: i + 1, change: i % 3 === 0 ? -50 : 30, reason: i % 3 === 0 ? '兑换优惠券' : '消费赠送', createTime: today(-i) });
    }
    return ok(page(rows, ctx.query));
  });
  reg('get', /^\/api\/member\/member\/my-recharges$/, function (ctx) {
    return ok(page([{ id: 1, amount: 100, giftAmount: 10, createTime: today(-5), status: 1 }], ctx.query));
  });
  reg('get', /^\/api\/member\/coupon-template\/page$/, function (ctx) {
    return ok(page([
      { id: 1, name: '满 30 减 5', amount: 5, minAmount: 30, endTime: today(10) },
      { id: 2, name: '满 60 减 12', amount: 12, minAmount: 60, endTime: today(15) },
      { id: 3, name: '新客立减 8', amount: 8, minAmount: 20, endTime: today(30) }
    ], ctx.query));
  });
  reg('get', /^\/user\/info$/, function () { return ok(me); });

  /* ================= 订单 ================= */

  var ORDER_STATUS = ['待支付', '待接单', '制作中', '配送中', '已完成', '已取消'];
  var orderRows = [];
  for (var o = 0; o < 8; o++) {
    var st = o < 1 ? 1 : (o < 2 ? 2 : (o < 4 ? 3 : (o < 7 ? 4 : 5)));
    var det = [
      { name: dishNames[o % dishNames.length], number: 1 + (o % 2), sumNum: 1 + (o % 2), price: 32, amount: 32 * (1 + (o % 2)), dishImage: '', image: '' },
      { name: dishNames[(o + 3) % dishNames.length], number: 1, sumNum: 1, price: 18, amount: 18, dishImage: '', image: '' }
    ];
    var total = det.reduce(function (s, d) { return s + d.amount; }, 0);
    orderRows.push({
      id: 900 + o,
      number: 'WM' + today(0).replace(/-/g, '') + String(900 + o),
      orderNo: 'WM' + today(0).replace(/-/g, '') + String(900 + o),
      status: st,
      statusText: ORDER_STATUS[st],
      totalAmount: total,
      amount: total,
      sumNum: det.reduce(function (s, d) { return s + d.number; }, 0),
      payStatus: st === 0 ? 0 : 1,
      source: o % 3 === 0 ? 'EAT_IN' : 'TAKEOUT',
      orderType: o % 3 === 0 ? 2 : 1,
      orderTypeText: o % 3 === 0 ? '堂食' : '外卖',
      pickupCode: 'A' + (100 + o),
      orderTime: today(-o) + ' 12:' + pad(o * 5) + ':00',
      createTime: today(-o) + ' 12:' + pad(o * 5) + ':00',
      tableId: o % 3 === 0 ? 3 : null,
      addressBookId: 1,
      orderDetails: det,
      items: det
    });
  }

  reg('get', /^\/order\/page$/, function (ctx) { return ok(page(orderRows, ctx.query)); });
  reg('get', /^\/order\/\d+$/, function (ctx) {
    var id = Number(ctx.path.split('/').pop());
    return ok(orderRows.filter(function (r) { return r.id === id; })[0] || orderRows[0]);
  });
  reg('get', /^\/order\/detail$/, function () { return ok(orderRows[0]); });

  /* ================= 地址 ================= */

  reg('get', /^\/address\/list$/, function () {
    return ok([
      { id: 1, name: '演示用户', phone: '138****8888', detail: '黄冈市黄州区演示路 1 号 2 栋 301', isDefault: 1 },
      { id: 2, name: '演示用户', phone: '138****8888', detail: '黄冈市黄州区示例大道 8 号', isDefault: 0 }
    ]);
  });
  reg('get', /^\/address-book\/default$/, function () {
    return ok({
      id: 1, contact: '演示用户', name: '演示用户', phone: '13800008888',
      label: '演示路 8 号 1 栋 101',
      provinceName: '演示省', cityName: '演示市', districtName: '演示区',
      detail: '演示市演示区演示路 8 号 1 栋 101',
      address: '演示市演示区演示路 8 号 1 栋 101',
      latitude: 30.45, longitude: 114.87,
      isDefault: 1
    });
  });

  /* ================= 首页周边轻接口（缺省会拖垮首屏渲染） ================= */

  reg('get', /^\/shopping-cart\/list$/, function () { return ok([]); });
  reg('post', /^\/shopping-cart\//, function () { return ok(true); });
  reg('get', /^\/setmeal\/list$/, function () { return ok([]); });
  reg('get', /^\/api\/favorite\/ids$/, function () { return ok([]); });
  reg('get', /^\/favorite\/(check|status)$/, function () { return ok({ favorited: false }); });
  reg('post', /^\/favorite\//, function () { return ok(true); });
  reg('get', /^\/recommend\/messages\/unread-count$/, function () { return ok(0); });
  reg('get', /^\/recommend\/messages\/page$/, function (ctx) { return ok(page([], ctx.query)); });
  reg('get', /^\/cs\/portal\/session\/list$/, function () { return ok([]); });
  reg('get', /^\/api\/dish-evaluation\/user\/my$/, function (ctx) { return ok(page([], ctx.query)); });
  reg('get', /^\/order\/userPage$/, function (ctx) { return ok(page(orderRows, ctx.query)); });
  reg('get', /^\/coupon\/(my|available)$/, function () { return ok([]); });
  reg('get', /^\/front\/coupon\/(my|available)$/, function () { return ok([]); });
  reg('get', /^\/coupon-template\/(page|list)$/, function (ctx) { return ok(page([], ctx.query)); });
  reg('get', /^\/api\/meta\/enums$/, function () {
    return ok({
      orderStatus: [
        { code: 1, label: '待付款' }, { code: 2, label: '待接单' }, { code: 3, label: '配送中' },
        { code: 4, label: '已完成' }, { code: 5, label: '已取消' }, { code: 6, label: '已退款' }
      ],
      payMethod: [{ code: 1, label: '现金' }, { code: 2, label: '微信支付' }, { code: 3, label: '支付宝' }],
      orderSource: [{ code: 'TAKEOUT', label: '外卖配送' }, { code: 'EAT_IN', label: '堂食扫码' }, { code: 'SELF_PICKUP', label: '到店自提' }]
    });
  });

  /* 演示端顾客侧：会话静默探测 /user/info 已在上面注册，phone 必须为完整 11 位 */

  if (win.axios) { M.installGlobal(win.axios, 'app'); }
  if (win.$axios) { M.install(win.$axios, 'app'); }
  if (M.installFetch) { M.installFetch('app'); }
  if (M.installXhr) { M.installXhr('app'); }
})(window);
