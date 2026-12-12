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

  /* 演示菜品图放在 docs/demo/assets/img（由 scripts/demo/assets 同步）。
     运行时按当前站点前缀拼绝对路径：GitHub Pages 得 /itxinfei-takeout/demo，Cloudflare Pages 得 /demo，
     两种部署都不用跳转即可命中静态图。 */
  var ASSET_BASE = (function () {
    var p = (win.location && win.location.pathname) || '';
    var i = p.indexOf('/demo/');
    return i >= 0 ? p.slice(0, i + 5) : '/demo';
  })();
  function asset(name) { return ASSET_BASE + '/assets/img/' + name; }

  reg('get', /^\/restaurant\/delivery-fee-preview$/, function () {
    return ok({ fee: 3, deliveryFee: 3, amount: 3, distance: 1.2, estimateMinutes: 35 });
  });
  reg('get', /^\/restaurant\/info$/, function () {
    return ok({
      id: 1,
      name: '心飞餐厅（演示店）',
      logo: '',
      stars: 4.8,
      monthlySales: 1286,
      minOrder: 20,
      coupons: [
        { tag: '满减', text: '满30减5' },
        { tag: '满减', text: '满60减12' },
        { tag: '新客', text: '立减8元' }
      ],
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
    { id: 2, name: '小吃甜点', sort: 2, type: 1, status: 1 },
    { id: 3, name: '主食', sort: 3, type: 1, status: 1 },
    { id: 4, name: '饮品', sort: 4, type: 1, status: 1 }
  ];

  var dishNames = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '番茄炒蛋', '香辣鸡腿堡', '麻辣香锅', '干锅花菜', '冰镇酸梅汤', '蛋炒饭', '红糖糍粑', '蒜蓉西兰花', '手工水饺'];
  var dishImages = ['huangmenji.webp', 'suancaiyu.webp', 'gongbaojiding.webp', 'fanqiechaodan.webp', 'jituibao.webp', 'malaxiangguo.webp', 'guoguohuacai.webp', 'suanmeitang.webp', 'danchaofan.webp', 'ciba.webp', 'xilanhua.webp', 'shuijiao.webp'];
  var dishDescs = [
    '鸡腿肉块与香菇、青椒小火慢焖，汤汁浓稠下饭',
    '现杀黑鱼片配老坛酸菜，酸辣开胃，汤底奶白',
    '鸡丁滑嫩、花生米酥脆，糊辣荔枝口',
    '沙瓤番茄配土鸡蛋，家常口味，汤汁清甜',
    '现炸鸡腿排配生菜与沙拉酱，外皮酥脆',
    '虾、藕片、花菜现炒，麻辣干香',
    '五花肉片与花菜干锅爆炒，锅气十足',
    '乌梅与山楂慢熬，冰镇后酸甜解腻',
    '隔夜米配土鸡蛋猛火快炒，粒粒分明',
    '糯米糍粑现煎，淋红糖浆撒黄豆粉',
    '西兰花焯水后蒜蓉快炒，清爽少油',
    '手工擀皮现包，猪肉大葱馅，皮薄馅足'
  ];
  /* 菜品按真实品类归属，价格按门店常规定价，避免出现「凉菜里放酸菜鱼」「黄焖鸡 12 元」这类不可信组合 */
  var dishCats = [1, 1, 1, 1, 3, 1, 1, 4, 3, 2, 1, 3];
  var dishPrices = [28, 48, 32, 18, 26, 58, 28, 8, 16, 14, 22, 20];
  var dishRows = dishNames.map(function (n, idx) {
    var cat = categories.filter(function (c) { return c.id === dishCats[idx]; })[0] || categories[0];
    var price = dishPrices[idx];
    return {
      id: 200 + idx,
      name: n,
      categoryId: cat.id,
      categoryName: cat.name,
      price: price,
      image: asset(dishImages[idx]),
      status: 1,
      sales: 30 + idx * 5,
      saleNum: 30 + idx * 5,
      description: dishDescs[idx],
      evalStats: {
        avgRating: [4.8, 4.7, 4.9, 4.6, 4.8, 4.7, 4.5, 4.9, 4.8, 4.7, 4.6, 4.9][idx],
        totalCount: [126, 98, 87, 65, 143, 72, 54, 88, 110, 46, 39, 92][idx],
        evalList: [
          { id: idx * 10 + 1, userName: '周**', starRating: 5, content: '分量足，味道稳定，下次还点。', createTime: today(-1) },
          { id: idx * 10 + 2, userName: '李**', starRating: 4, content: '出餐快，包装干净，口味偏淡一点点。', createTime: today(-3) }
        ]
      },
      specs: [{ name: '标准份', price: price }]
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
    var i0 = o % dishNames.length, i1 = (o + 3) % dishNames.length;
    var n0 = 1 + (o % 2), p0 = dishPrices[i0], p1 = dishPrices[i1];
    var det = [
      { name: dishNames[i0], number: n0, sumNum: n0, price: p0, amount: p0 * n0, dishImage: asset(dishImages[i0]), image: asset(dishImages[i0]) },
      { name: dishNames[i1], number: 1, sumNum: 1, price: p1, amount: p1, dishImage: asset(dishImages[i1]), image: asset(dishImages[i1]) }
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
