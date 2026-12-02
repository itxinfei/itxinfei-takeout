/**
 * 心飞外卖演示站 · 骑手端假数据
 * 覆盖工作台任务流、抢单大厅、收入结算、评价、异常与消息中心。
 * 数据全部虚构，仅用于静态演示。
 */
(function (win) {
  'use strict';
  var M = win.DemoMock;
  if (!M) { return; }

  var ok = M.ok;
  var page = M.page;
  var reg = M.register;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ts(minAgo) {
    var d = new Date(Date.now() - (minAgo || 0) * 60000);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function money(n) { return Number(n).toFixed(2); }
  function pick(arr, i) { return arr[i % arr.length]; }

  var STORES = ['黄焖鸡米饭（光谷店）', '川味小馆（珞喻路店）', '心飞食堂（街道口店）', '老碗面馆（广埠屯店）'];
  var STORE_ADDR = ['洪山区珞喻路 726 号 1 层', '洪山区光谷步行街 A 区 2 层', '洪山区街道口珞珈山路 9 号'];
  var ADDRS = ['洪山区关山大道 355 号 8 栋 2 单元 602', '洪山区民族大道 118 号 3 栋 1 单元 1801', '洪山区雄楚大道 998 号 5 栋 1102', '武昌区中南路 12 号 1 栋 703'];
  var NAMES = ['王先生', '李女士', '张同学', '陈先生', '刘女士', '周先生'];

  function makeTask(i, status) {
    return {
      id: 5100 + i,
      number: 'WM' + (20261202001 + i),
      storeId: 101 + (i % 4),
      storeName: pick(STORES, i),
      storeAddress: pick(STORE_ADDR, i),
      storePhone: '027-8765' + String(1000 + i).slice(-4),
      address: pick(ADDRS, i),
      consignee: pick(NAMES, i),
      phone: '138' + String(10000000 + i * 137).slice(0, 8),
      amount: money(28 + i * 7.5),
      deliveryFee: money(4 + (i % 3) * 1.5),
      income: money(5.2 + (i % 4) * 0.8),
      distance: (1.2 + i * 0.4).toFixed(1),
      durationMin: 12 + i,
      status: status,
      pickedUp: status === 3 ? (i % 2 === 0) : (status === 4),
      orderTime: ts(25 + i * 6),
      expectDeliveryTime: ts(-(12 + i * 2)),
      pickupTime: status >= 3 ? ts(12 + i * 3) : '',
      deliverTime: status === 4 ? ts(6 + i * 2) : '',
      remark: i % 3 === 0 ? '不要香菜，多给一双筷子' : '',
      urgent: i === 1 ? 1 : 0
    };
  }

  var todoTasks = [0, 1, 2, 3].map(function (i) { return makeTask(i, 2); });
  var doingTasks = [4, 5, 6, 7].map(function (i) { return makeTask(i, 3); });
  var historyTasks = [8, 9, 10, 11, 12, 13].map(function (i) { return makeTask(i, i % 3 === 0 ? 5 : 4); });
  var allTasks = todoTasks.concat(doingTasks, historyTasks);

  /* ---- 鉴权与会话 ---- */
  var me = {
    id: 3021,
    name: '骑手小飞',
    phone: '13800000000',
    avatar: '',
    cityName: '武汉市',
    stationName: '光谷配送站',
    status: 1,
    level: '金牌骑手',
    joinDays: 286,
    todayOrderCount: 18,
    todayIncome: money(96.4),
    rating: 4.9
  };
  reg('post', /^\/api\/rider\/login$/, function () { return ok(me); });
  reg('post', /^\/api\/rider\/logout$/, function () { return ok(null); });
  reg('post', /^\/user\/sendMsg$/, function () { return ok(null); });
  reg('post', /^\/api\/rider\/forgot-password$/, function () { return ok(null); });
  reg('get', /^\/api\/rider\/me$/, function () { return ok(me); });
  reg('post', /^\/api\/rider\/(online|offline)$/, function () { return ok(null); });
  reg('post', /^\/api\/rider\/location$/, function () { return ok(null); });

  /* ---- 任务 ---- */
  reg('get', /^\/api\/rider\/tasks\/mine$/, function (ctx) {
    var scope = String((ctx.query && ctx.query.scope) || 'todo');
    if (scope === 'delivering') { return ok(doingTasks); }
    if (scope === 'history') { return ok(historyTasks); }
    return ok(todoTasks);
  });
  reg('get', /^\/api\/rider\/tasks\/hall$/, function () {
    return ok(todoTasks.concat([makeTask(14, 2), makeTask(15, 2)]));
  });
  reg('get', /^\/api\/rider\/tasks\/(\d+)$/, function (ctx) {
    var id = Number((ctx.path.match(/tasks\/(\d+)$/) || [])[1]);
    var t = allTasks.filter(function (x) { return x.id === id; })[0];
    if (t) { return ok(t); }
    var n = id ? id - 5100 : 0;
    return ok(makeTask(n >= 0 ? n : 0, n % 3 === 0 ? 4 : 3));
  });
  reg('post', /^\/api\/rider\/tasks\/(\d+)\/(grab|accept|pickup|deliver|transfer)$/, function () {
    return ok(true);
  });

  /* ---- 收入与结算 ---- */
  var summaryByRange = {
    today: { income: '96.40', orderCount: 18, mileage: '32.60', onTimeRate: '98.20', avgMinutes: '21.4' },
    week: { income: '682.50', orderCount: 126, mileage: '228.40', onTimeRate: '97.60', avgMinutes: '22.1' },
    month: { income: '2864.80', orderCount: 512, mileage: '962.30', onTimeRate: '96.80', avgMinutes: '22.8' }
  };
  reg('get', /^\/api\/rider\/income\/summary$/, function () { return ok(summaryByRange); });
  reg('get', /^\/api\/rider\/income\/records$/, function (ctx) {
    var rows = [];
    for (var i = 0; i < 24; i++) {
      rows.push({
        id: 7100 + i,
        orderNumber: 'WM' + (20261201001 + i),
        orderTime: ts(30 + i * 35),
        distance: (1.4 + (i % 6) * 0.6).toFixed(1),
        durationMin: 14 + (i % 9),
        income: money(5.2 + (i % 5) * 0.9),
        onTime: i % 7 === 0 ? 0 : 1,
        storeName: pick(STORES, i)
      });
    }
    return ok(page(rows, ctx.query));
  });
  reg('get', /^\/api\/rider\/settlement\/balance$/, function () {
    return ok({
      withdrawableBalance: '1286.40', frozenBalance: '96.50',
      totalIncome: '8642.30', totalWithdrawn: '7260.00', minWithdrawAmount: '1.00'
    });
  });
  reg('get', /^\/api\/rider\/settlement\/withdrawals$/, function () {
    return ok([
      { id: 8101, amount: money(1200), applyTime: ts(60 * 24 * 3), status: 2, reviewTime: ts(60 * 24 * 2), remark: '已转入银行卡' },
      { id: 8102, amount: money(860), applyTime: ts(60 * 24 * 10), status: 2, reviewTime: ts(60 * 24 * 9), remark: '已转入银行卡' },
      { id: 8103, amount: money(500), applyTime: ts(30), status: 1, reviewTime: '', remark: '等待财务打款' }
    ]);
  });
  reg('post', /^\/api\/rider\/settlement\/withdraw$/, function () { return ok(true); });

  /* ---- 评价 ---- */
  reg('get', /^\/api\/rider-evaluation\/received$/, function (ctx) {
    var comments = ['送餐很快，态度也好，辛苦啦', '提前 10 分钟到，包装完好', '雨天还准时送到，谢谢小哥', '电话打不通时很有耐心'];
    var tagSets = ['["送餐快","态度好"]', '["准时","包装完好"]', '["雨天送达"]', '["有耐心"]'];
    var rows = [];
    for (var i = 0; i < 12; i++) {
      rows.push({
        id: 6100 + i,
        userName: pick(['王**', '李**', '张**', '陈**'], i),
        anonymous: i % 4 === 0 ? 1 : 0,
        score: i % 9 === 0 ? 4 : 5,
        content: pick(comments, i),
        tags: pick(tagSets, i),
        createTime: ts(120 + i * 300),
        replyContent: i === 0 ? '感谢支持，祝您用餐愉快！' : ''
      });
    }
    return ok(page(rows, ctx.query));
  });
  reg('get', /^\/api\/rider-evaluation\/rider\/(\d+)\/stats$/, function () {
    return ok({ avg: 4.9, cnt: 126, goodRate: 98.4, badCount: 2 });
  });

  /* ---- 异常工单 ---- */
  reg('post', /^\/api\/rider-exception$/, function () { return ok(true); });
  reg('get', /^\/api\/rider-exception\/mine$/, function (ctx) {
    var types = [1, 2, 4, 3, 6];
    var rows = [];
    for (var i = 0; i < 8; i++) {
      rows.push({
        id: 9100 + i,
        orderNumber: 'WM' + (20261201021 + i),
        exceptionType: pick(types, i),
        status: i < 5 ? 2 : 1,
        description: pick(['顾客电话多次无人接听', '雨天路滑餐盒倾倒', '顾客临时取消订单', '小区门禁无法进入'], i),
        createTime: ts(180 + i * 420),
        handleNote: i < 5 ? '已改派其他骑手，订单正常完成' : ''
      });
    }
    return ok(page(rows, ctx.query));
  });
  reg('get', /^\/api\/rider-exception\/available-riders$/, function () {
    return ok([
      { id: 3022, name: '骑手阿凯', currentOrderCount: 1, distance: '0.8km' },
      { id: 3023, name: '骑手小周', currentOrderCount: 2, distance: '1.3km' },
      { id: 3024, name: '骑手老陈', currentOrderCount: 1, distance: '1.9km' }
    ]);
  });

  /* ---- 消息中心 ---- */
  reg('get', /^\/api\/rider-message\/mine$/, function (ctx) {
    var rows = [
      { id: 4101, type: 1, title: '新订单提醒', content: '您有 1 笔新订单待接单，请尽快处理。', isRead: 0, createTime: ts(3) },
      { id: 4102, type: 2, title: '结算到账通知', content: '本月第 2 期结算 ¥1200.00 已转入银行卡。', isRead: 0, createTime: ts(90) },
      { id: 4103, type: 3, title: '异常工单已处理', content: '订单 WM20261201021 的配送异常已处理完成。', isRead: 0, createTime: ts(200) },
      { id: 4104, type: 1, title: '高峰时段补贴', content: '午高峰（11:00-13:00）每单额外补贴 ¥1.5。', isRead: 1, createTime: ts(600) },
      { id: 4105, type: 4, title: '安全提醒', content: '雨天路滑，请控制车速并佩戴头盔。', isRead: 1, createTime: ts(1500) },
      { id: 4106, type: 2, title: '提现申请已提交', content: '提现 ¥500.00 已提交，预计 1 个工作日到账。', isRead: 1, createTime: ts(2400) }
    ];
    return ok(page(rows, ctx.query));
  });
  reg('get', /^\/api\/rider-message\/unread-count$/, function () { return ok({ count: 3 }); });
  reg('put', /^\/api\/rider-message\/(\d+)\/read$/, function () { return ok(true); });
  reg('put', /^\/api\/rider-message\/read-all$/, function () { return ok(true); });
})(window);
