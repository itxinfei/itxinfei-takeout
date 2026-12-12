/**
 * 心飞外卖演示站 · 后台假数据
 * 覆盖登录、壳层、概览、订单、菜品、分类、物料、会员等首屏接口。
 * 未覆盖的接口由 mock-core 兜底并在控制台告警，便于按清单补齐。
 */
(function (win) {
  'use strict';
  var M = win.DemoMock;
  if (!M) { return; }

  var ok = M.ok;
  var page = M.page;
  var reg = M.register;

  /* 菜品图与点餐端共用 docs/demo/assets/img，按站点前缀拼绝对路径（GH → /itxinfei-takeout/demo，CF → /demo） */
  var ASSET_BASE = (function () {
    var p = (win.location && win.location.pathname) || '';
    var i = p.indexOf('/demo/');
    return i >= 0 ? p.slice(0, i + 5) : '/demo';
  })();
  function asset(name) { return ASSET_BASE + '/assets/img/' + name; }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function today(offset) {
    var d = new Date();
    if (offset) { d.setDate(d.getDate() + offset); }
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* ================= 身份与壳层 ================= */

  reg('post', /^\/employee\/login$/, function () {
    return ok({
      id: 1,
      username: 'admin',
      name: '演示店长',
      roleName: '店长',
      shopId: 1,
      token: 'demo-token'
    });
  });

  reg('post', /^\/employee\/logout$/, function () { return ok(null); });

  reg('get', /^\/employee\/me$/, function () {
    return ok({
      id: 1,
      username: 'admin',
      name: '演示店长',
      avatar: M.avatar('演示店长', 0),
      jobNumber: 'XF001',
      position: '店长',
      phone: '13800000000'
    });
  });

  reg('get', /^\/sys\/menu\/access$/, function () {
    return ok({ roleKey: 'SUPER_ADMIN', isSuperAdmin: true, permissions: ['*'] });
  });

  reg('get', /^\/restaurant\/info$/, function () {
    return ok({
      id: 1,
      name: '心飞餐厅（演示店）',
      logo: '',
      businessHours: '09:00-22:00',
      address: '湖北省黄冈市黄州区演示路 1 号',
      phone: '0713-8888888',
      notice: '演示数据，与真实经营无关'
    });
  });

  /* ================= 概览 ================= */

  var trendRows = [];
  for (var i = 6; i >= 0; i--) {
    trendRows.push({
      date: today(-i),
      orderCount: 60 + ((i * 17) % 45),
      revenue: 1800 + ((i * 233) % 900)
    });
  }

  var hourlyRows = [];
  for (var h = 0; h < 24; h++) {
    var peak = (h >= 11 && h <= 13) || (h >= 17 && h <= 19);
    hourlyRows.push({ hour: h, orderCount: peak ? 12 + (h % 5) : (h >= 8 && h <= 21 ? 3 + (h % 3) : 0) });
  }

  reg('get', /^\/api\/dashboard\/all$/, function () {
    return ok({
      overview: {
        totalOrders: 128,
        totalRevenue: 4862.5,
        pendingOrders: 9,
        completedOrders: 112,
        cancelledOrders: 7,
        totalUsers: 356,
        activeEmployees: 12,
        avgAmount: 37.99,
        completionRate: 88,
        pendingEvaluation: 14,
        pendingRefund: 2,
        cacheSource: 'MySQL'
      },
      trend: trendRows,
      orderStatus: { '待派送/处理': 9, '派送中': 6, '已完成': 112, '已取消': 7 },
      hotDishes: [
        { name: '招牌黄焖鸡', count: 46 },
        { name: '酸菜鱼', count: 38 },
        { name: '宫保鸡丁', count: 31 },
        { name: '番茄炒蛋', count: 27 },
        { name: '红糖糍粑', count: 21 },
        { name: '冰镇酸梅汤', count: 18 }
      ],
      health: {
        redisInfo: '已连接',
        dbAvailable: true,
        dbInfo: 'MySQL 8.4.13',
        javaVersion: '25',
        osName: 'Linux',
        availableProcessors: 4,
        freeMemoryMB: 512,
        totalMemoryMB: 1024
      },
      hourly: hourlyRows,
      serverTime: today(0) + ' 12:00:00'
    });
  });

  reg('get', /^\/api\/dashboard\/trend$/, function (ctx) {
    var days = Number(ctx.query.days || 7);
    return ok(trendRows.slice(-days));
  });

  reg('get', /^\/api\/dashboard\/hourly-distribution$/, function () {
    return ok(hourlyRows);
  });

  reg('get', /^\/api\/inventory\/stats\/overview$/, function () {
    return ok({
      lowStockCount: 5,
      totalMaterials: 46,
      totalValue: 18620.4,
      warningItems: [
        { name: '鸡腿肉', stockQty: 8, unit: 'kg', minStock: 20 },
        { name: '大米', stockQty: 12, unit: '袋', minStock: 30 },
        { name: '食用油', stockQty: 4, unit: '桶', minStock: 10 }
      ]
    });
  });

  /* ================= 订单 ================= */

  /* 状态口径与后端一致：1 待付款 / 2 待接单 / 3 配送中(堂食为后厨制作) / 4 已完成 / 5 已取消 / 6 已退款 */
  var ORDER_STATUS_TEXT = { 1: '待付款', 2: '待接单', 3: '配送中', 4: '已完成', 5: '已取消', 6: '已退款' };
  var SOURCES = ['DELIVERY', 'EAT_IN', 'SELF_PICKUP', 'DELIVERY', 'QUEUE', 'DELIVERY'];
  var PAY_METHODS = [2, 3, 2, 5, 1, 6];
  var orderRows = [];
  var dishes = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '番茄炒蛋', '红糖糍粑', '冰镇酸梅汤', '香辣鸡腿堡', '麻辣香锅'];
  for (var o = 0; o < 18; o++) {
    var st = o < 2 ? 1 : (o < 6 ? 2 : (o < 10 ? 3 : (o < 14 ? 4 : (o < 17 ? 5 : 6))));
    var amt = 38 + (o * 7) % 90;
    var src = SOURCES[o % SOURCES.length];
    orderRows.push({
      id: 1000 + o,
      number: 'WM' + today(0).replace(/-/g, '') + String(1000 + o),
      status: st,
      statusText: ORDER_STATUS_TEXT[st],
      userName: '顾客' + (o + 1),
      phone: '1380000100' + o,
      amount: amt,
      totalAmount: amt,
      payMethod: PAY_METHODS[o % PAY_METHODS.length],
      source: src,
      platformType: o % 7 === 0 ? 'MEITUAN' : (o % 11 === 0 ? 'ELEME' : ''),
      tableName: src === 'EAT_IN' ? 'A' + (o + 1) + ' 号桌' : '',
      orderTime: today(0) + ' ' + pad(10 + Math.floor(o / 2)) + ':' + pad((o * 7) % 60) + ':00',
      paidTime: st === 1 ? '' : today(0) + ' ' + pad(10 + Math.floor(o / 2)) + ':' + pad((o * 7 + 2) % 60) + ':00',
      riderId: src === 'DELIVERY' && st === 3 ? 201 : null,
      riderName: src === 'DELIVERY' && st === 3 ? '骑手' + (o + 1) : '',
      payStatus: st === 1 || st === 5 ? 0 : 1,
      pickupCode: 'A' + (100 + o),
      address: src === 'EAT_IN' ? '' : '演示市演示区演示路 ' + (o + 1) + ' 号',
      remark: o % 4 === 0 ? '不要香菜' : '',
      items: [
        { name: dishes[o % dishes.length], quantity: 1 + (o % 3), price: 32, amount: 32 * (1 + (o % 3)), dishFlavor: '' },
        { name: dishes[(o + 1) % dishes.length], quantity: 1, price: 18, amount: 18, dishFlavor: '' }
      ]
    });
  }

  reg('get', /^\/order\/page$/, function (ctx) { return ok(page(orderRows, ctx.query)); });
  reg('get', /^\/order\/\d+$/, function (ctx) {
    var id = Number(ctx.path.split('/').pop());
    return ok(orderRows.filter(function (r) { return r.id === id; })[0] || orderRows[0]);
  });
  reg('get', /^\/order\/pending\/page$/, function (ctx) {
    return ok(page(orderRows.filter(function (r) { return r.status === 2; }), ctx.query));
  });
  reg('get', /^\/order\/statistics$/, function () {
    var rev = 0;
    orderRows.forEach(function (r) { if (r.status >= 2 && r.status <= 4) { rev += r.amount; } });
    return ok({
      todayRevenue: Math.round(rev * 100) / 100,
      pendingOrders: orderRows.filter(function (r) { return r.status === 2; }).length,
      deliveringOrders: orderRows.filter(function (r) { return r.status === 3; }).length,
      completedOrders: orderRows.filter(function (r) { return r.status === 4; }).length,
      cancelledOrders: orderRows.filter(function (r) { return r.status === 5; }).length,
      totalOrders: orderRows.length
    });
  });

  /* ================= 枚举字典 ================= */

  reg('get', /^\/api\/meta\/enums$/, function () {
    return ok({
      orderStatus: [
        { code: 1, label: '待付款' }, { code: 2, label: '待接单' }, { code: 3, label: '配送中' },
        { code: 4, label: '已完成' }, { code: 5, label: '已取消' }, { code: 6, label: '已退款' }
      ],
      payMethod: [
        { code: 1, label: '现金' }, { code: 2, label: '微信支付' }, { code: 3, label: '支付宝' },
        { code: 4, label: '银行卡' }, { code: 5, label: '会员储值' }, { code: 6, label: '货到付款' }
      ],
      orderSource: [
        { code: 'DELIVERY', label: '外卖配送' }, { code: 'TAKEOUT', label: '外卖配送' },
        { code: 'EAT_IN', label: '堂食扫码' }, { code: 'SELF_PICKUP', label: '到店自提' },
        { code: 'QUEUE', label: '排队' }, { code: 'RESERVATION', label: '预订' }
      ]
    });
  });

  /* ================= 菜品与分类 ================= */

  var categories = [
    { id: 1, name: '招牌热菜', sort: 1, type: 1 },
    { id: 2, name: '凉菜', sort: 2, type: 1 },
    { id: 3, name: '主食', sort: 3, type: 1 },
    { id: 4, name: '饮品', sort: 4, type: 1 },
    { id: 5, name: '甜品', sort: 5, type: 1 }
  ];

  var dishNames = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '番茄炒蛋', '香辣鸡腿堡', '麻辣香锅', '干锅花菜', '蒜蓉西兰花', '冰镇酸梅汤', '红糖糍粑', '蛋炒饭', '手工水饺'];
  var dishImgs = ['huangmenji.webp', 'suancaiyu.webp', 'gongbaojiding.webp', 'fanqiechaodan.webp', 'jituibao.webp', 'malaxiangguo.webp', 'guoguohuacai.webp', 'xilanhua.webp', 'suanmeitang.webp', 'ciba.webp', 'danchaofan.webp', 'shuijiao.webp'];
  var dishPrices = [28, 48, 32, 18, 26, 58, 28, 22, 8, 14, 16, 20];
  var dishCats = [1, 1, 1, 1, 3, 1, 1, 1, 4, 5, 3, 3];
  var dishRows = dishNames.map(function (n, idx) {
    var cat = categories.filter(function (c) { return c.id === dishCats[idx]; })[0] || categories[0];
    return {
      id: 200 + idx,
      name: n,
      code: 'D' + pad(idx + 1),
      categoryId: cat.id,
      categoryName: cat.name,
      price: dishPrices[idx],
      image: asset(dishImgs[idx]),
      status: idx % 7 === 0 ? 0 : 1,
      sort: idx + 1,
      stockQty: 30 + idx * 3,
      minStock: 10,
      description: n + '，演示菜品，数据为虚构',
      sales: 20 + idx * 4
    };
  });

  reg('get', /^\/dish\/page$/, function (ctx) { return ok(page(dishRows, ctx.query)); });
  reg('get', /^\/dish\/stats$/, function () {
    var active = dishRows.filter(function (r) { return Number(r.status) === 1; }).length;
    return ok({ total: dishRows.length, activeDishes: active, inactiveDishes: dishRows.length - active, deleted: 3 });
  });
  reg('get', /^\/dish\/\d+$/, function (ctx) { return ok(dishRows[0]); });
  reg('get', /^\/category\/list$/, function () { return ok(categories); });
  reg('get', /^\/category\/page$/, function (ctx) { return ok(page(categories, ctx.query)); });

  /* ================= 物料库存 ================= */

  var materials = ['鸡腿肉', '大米', '食用油', '青椒', '土豆', '鸡蛋', '面粉', '酸菜', '牛肉', '可乐糖浆'];
  var materialRows = materials.map(function (n, idx) {
    return {
      id: 300 + idx,
      name: n,
      categoryId: 1 + (idx % 3),
      categoryName: ['主料', '辅料', '包材'][idx % 3],
      stockQty: idx % 4 === 0 ? 8 : 40 + idx * 5,
      minStock: 20,
      unit: idx % 3 === 0 ? 'kg' : (idx % 3 === 1 ? '袋' : '箱'),
      unitPrice: 8.5 + idx,
      materialCount: 1,
      sort: idx + 1
    };
  });

  reg('get', /^\/api\/inventory\/material\/page$/, function (ctx) { return ok(page(materialRows, ctx.query)); });
  reg('get', /^\/api\/inventory\/material\/list$/, function () { return ok(materialRows); });
  reg('get', /^\/api\/inventory\/material\/warning$/, function () {
    return ok(materialRows.filter(function (r) { return r.stockQty < r.minStock; }));
  });
  reg('get', /^\/api\/inventory\/material-category\/list$/, function () {
    return ok([
      { id: 1, name: '主料' }, { id: 2, name: '辅料' }, { id: 3, name: '包材' }
    ]);
  });
  reg('get', /^\/api\/inventory\/supplier\/list$/, function () {
    return ok([
      { id: 1, name: '演示供应商 A', contact: '张经理', phone: '13800001111' },
      { id: 2, name: '演示供应商 B', contact: '李经理', phone: '13800002222' },
      { id: 3, name: '演示供应商 C', contact: '王经理', phone: '13800003333' }
    ]);
  });
  reg('get', /^\/api\/inventory\/material\/warning\/page$/, function (ctx) {
    return ok(page(materialRows.filter(function (r) { return r.stockQty < r.minStock; }), ctx.query));
  });
  reg('get', /^\/api\/inventory\/material\/warning-stats$/, function () {
    return ok({ lowStockCount: 5, totalCount: materialRows.length });
  });

  /* ================= 会员 ================= */

  var memberLevels = [
    { id: 1, name: '普通会员', minPoints: 0, discount: 1 },
    { id: 2, name: '银卡会员', minPoints: 500, discount: 0.95 },
    { id: 3, name: '金卡会员', minPoints: 2000, discount: 0.9 }
  ];

  var memberRows = [];
  for (var m = 0; m < 15; m++) {
    var pts = 100 + m * 260;
    var lv = memberLevels.filter(function (l) { return pts >= l.minPoints; }).pop() || memberLevels[0];
    memberRows.push({
      id: 400 + m,
      name: '会员' + (m + 1),
      phone: '1390000' + String(1000 + m * 137).slice(-4),
      levelId: lv.id,
      levelName: lv.name,
      points: pts,
      balance: 50 + m * 20,
      totalConsumption: 200 + m * 66,
      status: 1,
      createTime: today(-30 + m),
      createdTime: today(-30 + m)
    });
  }

  reg('get', /^\/member\/page$/, function (ctx) { return ok(page(memberRows, ctx.query)); });
  reg('get', /^\/api\/member\/member\/page$/, function (ctx) { return ok(page(memberRows, ctx.query)); });
  reg('get', /^\/api\/member\/member\/stats$/, function () {
    var map = { 1: 0, 2: 0, 3: 0 };
    memberRows.forEach(function (r) { map[r.levelId] = (map[r.levelId] || 0) + 1; });
    return ok({ totalMembers: memberRows.length, levelCountMap: map, noLevelCount: 0 });
  });
  reg('get', /^\/api\/member\/level\/page$/, function (ctx) {
    return ok(page(memberLevels, ctx.query));
  });
  reg('get', /^\/api\/member\/level\/list$/, function () { return ok(memberLevels); });

  /* ================= 日结与报表 ================= */

  var settleRows = [];
  for (var s = 0; s < 7; s++) {
    var rev = 3200 + s * 210;
    var cost = Math.round(rev * 0.42 * 100) / 100;
    settleRows.push({
      id: 700 + s,
      settlementDate: today(-s),
      totalRevenue: rev,
      orderCount: 60 + s * 6,
      refundAmount: s % 3 === 0 ? 36 : 0,
      netIncome: rev - (s % 3 === 0 ? 36 : 0),
      totalCost: cost,
      grossProfit: Math.round((rev - cost) * 100) / 100,
      status: s === 0 ? 2 : 1
    });
  }

  reg('get', /^\/cashier\/settlement\/list$/, function () { return ok(settleRows); });
  reg('get', /^\/cashier\/settlement\/summary$/, function () {
    var sum = { totalRevenue: 0, totalNetIncome: 0, totalCost: 0, totalGrossProfit: 0 };
    settleRows.forEach(function (r) {
      sum.totalRevenue += r.totalRevenue;
      sum.totalNetIncome += r.netIncome;
      sum.totalCost += r.totalCost;
      sum.totalGrossProfit += r.grossProfit;
    });
    return ok(sum);
  });
  reg('get', /^\/cashier\/settlement\/\d+$/, function () { return ok(settleRows[0]); });

  /* 报表：日报卡片 / 趋势（labels+revenues+orders）/ 分类销售（[{name,count}]） */
  reg('get', /^\/api\/report\/daily$/, function () {
    var rev = 4680.5;
    return ok({
      totalOrders: 132,
      totalAmount: rev,
      avgAmount: 34.55,
      completedOrders: 121,
      cancelledOrders: 11
    });
  });
  reg('get', /^\/report\/enhanced\/sales\/trend$/, function () {
    var labels = [], revenues = [], orders = [];
    for (var i = 6; i >= 0; i--) {
      labels.push(today(-i));
      revenues.push(3800 + (6 - i) * 320);
      orders.push(98 + (6 - i) * 8);
    }
    return ok({ labels: labels, revenues: revenues, orders: orders });
  });
  reg('get', /^\/api\/report\/category-sales$/, function () {
    return ok([
      { name: '招牌热菜', count: 286 },
      { name: '凉菜', count: 142 },
      { name: '主食', count: 198 },
      { name: '饮品', count: 165 },
      { name: '甜品', count: 88 }
    ]);
  });

  /* 未接单监控：stats + thresholds + list（按等待分钟数分级 NORMAL/WARNING/ALARM/MISSED） */
  reg('get', /^\/api\/urgency\/unaccepted$/, function () {
    var waits = [3, 6, 8, 12, 15, 18, 22, 27];
    var levels = ['NORMAL', 'NORMAL', 'NORMAL', 'WARNING', 'WARNING', 'WARNING', 'ALARM', 'MISSED'];
    var names = ['顾客甲', '顾客乙', '顾客丙', '顾客丁', '顾客戊', '顾客己', '顾客庚', '顾客辛'];
    var list = waits.map(function (w, i) {
      return {
        id: 9000 + i,
        orderNo: 'WM' + today(0).replace(/-/g, '') + String(9000 + i),
        waitMinutes: w,
        level: levels[i],
        customerName: names[i],
        phone: '138000090' + i,
        amount: 38 + i * 9,
        source: i % 2 === 0 ? 'TAKEOUT' : 'EAT_IN',
        tableNo: i % 2 === 0 ? '--' : 'B' + (i + 1) + ' 号桌',
        dishNames: (i % 2 === 0 ? '招牌黄焖鸡、米饭' : '酸菜鱼、凉菜拼盘')
      };
    });
    return ok({
      stats: { total: list.length, warning: 3, alarm: 1, missed: 1 },
      thresholds: { goldenMinutes: 10, alarmMinutes: 20 },
      list: list
    });
  });
  reg('post', /^\/api\/urgency\/.*\/accept$/, function () { return ok(true); });
  reg('post', /^\/order\/confirm$/, function () { return ok(true); });
  reg('post', /^\/order\/reject$/, function () { return ok(true); });

  /* ================= 员工 ================= */

  reg('get', /^\/employee\/options$/, function () {
    return ok([
      { id: 1, name: '演示店长', position: '店长' },
      { id: 2, name: '前台小王', position: '收银' },
      { id: 3, name: '后厨老李', position: '厨师' }
    ]);
  });

  /* ================= 挂载 ================= */

  /* 演示站免登录：预置本地登录态，直接打开任意后台页也能渲染（登录页仍保留，走一遍更真实） */
  try {
    if (!win.localStorage.getItem('userInfo')) {
      win.localStorage.setItem('userInfo', JSON.stringify({
        id: 1, username: 'admin', name: '演示店长', roleName: '店长'
      }));
    }
  } catch (e) { /* 隐私模式忽略 */ }

  /* 时序：会员分页统计依赖等级列表，让字典先到、统计稍后，避免 KPI 分级计数为 0 */
  M.delayFor = function (path) {
    if (/^\/api\/member\/level/.test(path)) { return 20; }
    if (/^\/api\/member\/member\/stats$/.test(path)) { return 220; }
    return 0;
  };

  if (win.axios) { M.installGlobal(win.axios, 'admin'); }
  if (win.$axios) { M.install(win.$axios, 'admin'); }
  if (M.installFetch) { M.installFetch('admin'); }
})(window);
