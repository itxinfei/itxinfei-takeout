/**
 * 心飞外卖演示站 · 后台假数据 C（系统 / 租户 / 用户 / 通知 / 打印 / AI / 配送骑手 / 排班 / 客服 / 催单 / 平台单 / 菜品字典）
 * 数据为虚构演示数据。
 */
(function (win) {
  'use strict';
  var M = win.DemoMock;
  if (!M) { return; }
  var ok = M.ok, page = M.page, reg = M.register;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function day(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function dt(offset, h, mi) {
    return day(offset) + ' ' + pad(h == null ? 10 : h) + ':' + pad(mi == null ? 0 : mi) + ':00';
  }
  function pick(arr, i) { return arr[i % arr.length]; }
  function money(n) { return Math.round(n * 100) / 100; }

  var names = ['演示店长', '前台小王', '后厨老李', '收银小张', '配送小刘', '服务员小陈', '服务员小周', '库管小吴'];

  /* ================= 系统：配置 / 日志 / 角色 / 模板 ================= */

  var configRows = [];
  var configNames = ['订单超时提醒分钟', '外卖起送金额', '默认配送费', '自动接单开关', '会员积分兑换比例', '发票开关', '催单阈值分钟', '库存预警比例'];
  for (var cf = 0; cf < configNames.length; cf++) {
    configRows.push({
      id: 2200 + cf,
      configKey: 'sys.demo.' + (cf + 1),
      configName: configNames[cf],
      configValue: pick(['20', '20', '3', '1', '100', '1', '15', '20'], cf),
      configType: cf % 4 === 1 ? 'number' : (cf % 4 === 2 ? 'boolean' : 'string'),
      remark: '演示配置项',
      status: 1,
      createTime: dt(-60 + cf, 9)
    });
  }
  reg('get', /^\/sys\/config\/page$/, function (ctx) { return ok(page(configRows, ctx.query)); });
  reg('get', /^\/sys\/config\/stats$/, function () { return ok({ total: configRows.length, enabled: configRows.length, modifiedToday: 2 }); });

  var logRows = [];
  for (var lg = 0; lg < 20; lg++) {
    logRows.push({
      id: 2300 + lg,
      operatorName: pick(names, lg),
      operationType: pick(['登录', '新增', '修改', '删除', '导出'], lg),
      requestMethod: pick(['GET', 'POST', 'PUT', 'DELETE'], lg),
      requestUrl: pick(['/employee/login', '/dish/save', '/order/page', '/member/update'], lg),
      requestIp: '192.168.20.' + (30 + lg),
      isSuccess: lg % 9 === 0 ? 0 : 1,
      costMs: 12 + lg * 3,
      createTime: dt(0, 9 + (lg % 10), (lg * 11) % 60)
    });
  }
  reg('get', /^\/sys\/log\/page$/, function (ctx) { return ok(page(logRows, ctx.query)); });
  reg('get', /^\/sys\/log\/stats$/, function () { return ok({ total: 1860, todayCount: 48, failCount: 3, activeUsers: 6 }); });

  var roleRows = [
    { id: 1, name: '超级管理员', roleKey: 'SUPER_ADMIN', status: 1, remark: '全部权限' },
    { id: 2, name: '店长', roleKey: 'STORE_MANAGER', status: 1, remark: '门店经营全权限' },
    { id: 3, name: '收银员', roleKey: 'CASHIER', status: 1, remark: '收银与订单' },
    { id: 4, name: '后厨', roleKey: 'KITCHEN', status: 1, remark: '出品与库存' },
    { id: 5, name: '配送员', roleKey: 'RIDER', status: 1, remark: '配送任务' },
    { id: 6, name: '演示停用角色', roleKey: 'DEMO_DISABLED', status: 0, remark: '演示停用' }
  ];
  reg('get', /^\/sys\/role\/page$/, function (ctx) { return ok(page(roleRows, ctx.query)); });
  reg('get', /^\/sys\/role\/options$/, function () {
    return ok(roleRows.map(function (r) { return { id: r.id, name: r.name, label: r.name, roleKey: r.roleKey, parentId: 0 }; }));
  });
  reg('get', /^\/sys\/role\/stats$/, function () { return ok({ total: roleRows.length, enabled: 5, disabled: 1 }); });

  var templateRows = [];
  for (var tp = 0; tp < 12; tp++) {
    templateRows.push({
      id: 2400 + tp,
      name: pick(['订单接单通知', '配送出发通知', '订单完成通知', '催单提醒', '退款通知'], tp) + ' ' + (tp + 1),
      bizType: pick(['ORDER_ACCEPT', 'DELIVERY_START', 'ORDER_COMPLETE', 'URGENCY', 'REFUND'], tp),
      channel: pick(['SMS', 'PUSH', 'WECHAT'], tp),
      content: '您的订单{dish}已{status}，请留意查看。',
      status: tp < 10 ? 1 : 0,
      createTime: dt(-40 + tp, 10)
    });
  }
  reg('get', /^\/sys\/template\/page$/, function (ctx) { return ok(page(templateRows, ctx.query)); });

  /* ================= 租户 ================= */

  var tenantRows = [];
  for (var tn = 0; tn < 10; tn++) {
    tenantRows.push({
      id: 2500 + tn,
      tenantName: pick(['心飞餐饮', '演示餐饮', '黄州美食', '团风小馆', '浠水食堂'], tn) + ' ' + (tn + 1) + ' 号',
      name: pick(['心飞餐饮', '演示餐饮', '黄州美食'], tn) + ' ' + (tn + 1) + ' 号',
      packageName: pick(['基础版', '标准版', '旗舰版'], tn),
      contact: pick(['张总', '李总', '王总'], tn),
      phone: '1380000' + String(2000 + tn * 211).slice(-4),
      address: '湖北省黄冈市演示区商户路 ' + (tn + 1) + ' 号',
      expireTime: day(120 + tn * 30),
      status: tn < 8 ? 1 : 0,
      logo: '',
      licenseImage: ''
    });
  }
  reg('get', /^\/tenant\/page$/, function (ctx) { return ok(page(tenantRows, ctx.query)); });

  /* ================= 用户 ================= */

  var userRows = [];
  for (var us = 0; us < 20; us++) {
    userRows.push({
      id: 400 + us,
      name: '会员' + (us + 1),
      nickname: '会员' + (us + 1),
      phone: '1390000' + String(1000 + us * 137).slice(-4),
      sex: us % 3 === 0 ? 0 : 1,
      sexText: us % 3 === 0 ? '女' : '男',
      idNumber: '4211021990' + String(1010 + us) + String(1000 + us * 7).slice(-4),
      status: us % 11 === 0 ? 0 : 1,
      statusText: us % 11 === 0 ? '禁用' : '正常',
      balance: money(50 + us * 22),
      points: 100 + us * 260,
      createTime: dt(-90 + us * 3, 10)
    });
  }
  reg('get', /^\/user\/page$/, function (ctx) { return ok(page(userRows, ctx.query)); });
  reg('get', /^\/user\/stats$/, function () { return ok({ total: 356, enabled: 348, disabled: 8, newToday: 23 }); });
  reg('get', /^\/user\/options$/, function () {
    return ok(userRows.slice(0, 10).map(function (r) { return { id: r.id, name: r.name, phone: r.phone }; }));
  });

  /* ================= 通知 ================= */

  reg('get', /^\/notification\/health$/, function () {
    return ok({ sms: '正常', push: '正常', wechat: '未配置', redis: '正常', serverTime: dt(0, 10) });
  });
  reg('get', /^\/notification\/record\/stats$/, function () {
    return ok({ total: 1860, success: 1795, fail: 65, todayCount: 128, successRate: 96.5 });
  });

  /* ================= 打印任务 ================= */

  var printRows = [];
  for (var pr = 0; pr < 18; pr++) {
    printRows.push({
      id: 2600 + pr,
      orderId: 1000 + pr,
      storeCode: 'ST0101',
      terminalCode: 'PT' + pad(1 + (pr % 3)),
      terminalName: pick(['前台打印机', '后厨打印机', '打包台打印机'], pr),
      taskType: pick(['ORDER', 'KITCHEN', 'LABEL'], pr),
      content: '订单 WM' + String(1000 + pr) + ' 共 2 件商品',
      status: pr < 14 ? 2 : 3,
      statusText: pr < 14 ? '已打印' : '打印失败',
      errorMsg: pr >= 14 ? '打印机离线' : '',
      createdTime: dt(0, 10 + (pr % 8), (pr * 7) % 60),
      pulledTime: dt(0, 10 + (pr % 8), (pr * 7) % 60),
      doneTime: pr < 14 ? dt(0, 10 + (pr % 8), (pr * 7) % 60) : ''
    });
  }
  reg('get', /^\/printer\/task\/page$/, function (ctx) { return ok(page(printRows, ctx.query)); });
  reg('get', /^\/printer\/task\/stats$/, function () {
    return ok({ total: printRows.length, success: 14, failed: 4, pending: 0, terminalCount: 3 });
  });

  /* ================= AI 助手 ================= */

  reg('get', /^\/api\/ai\/status$/, function () {
    return ok({ enabled: true, provider: '演示模型', model: 'demo-chat', latencyMs: 26, todayTokens: 18600 });
  });
  reg('get', /^\/api\/ai\/scene-config$/, function () {
    return ok([
      { scene: 'ORDER_ASSIST', sceneName: '点餐推荐', model: 'demo-chat', enabled: true, temperature: 0.7 },
      { scene: 'CUSTOMER_SERVICE', sceneName: '客服问答', model: 'demo-chat', enabled: true, temperature: 0.5 },
      { scene: 'MENU_OPTIMIZE', sceneName: '菜单优化', model: 'demo-chat', enabled: false, temperature: 0.8 }
    ]);
  });
  reg('get', /^\/api\/ai\/conversations$/, function () {
    var list = [];
    for (var ac = 0; ac < 8; ac++) {
      list.push({
        id: 2700 + ac,
        title: pick(['今天的营业额怎么样', '如何提升复购率', '帮我生成菜品描述', '会员流失怎么分析'], ac),
        scene: 'ORDER_ASSIST',
        messageCount: 4 + ac,
        createTime: dt(-(ac % 5), 11 + (ac % 8), 10)
      });
    }
    return ok(list);
  });

  var knowledgeRows = [];
  for (var kn = 0; kn < 14; kn++) {
    knowledgeRows.push({
      id: 2800 + kn,
      title: pick(['门店服务规范', '菜品制作标准', '配送流程说明', '退换货政策', '会员权益说明'], kn) + '（Demo）',
      docType: pick(['PDF', 'WORD', 'TEXT'], kn),
      audience: pick(['内部', '对外'], kn),
      status: kn < 11 ? 1 : 0,
      content: '演示知识库文档，内容为虚构。',
      errorMsg: '',
      charCount: 1200 + kn * 60,
      createTime: dt(-30 + kn, 10)
    });
  }
  reg('get', /^\/admin\/ai\/knowledge\/page$/, function (ctx) { return ok(page(knowledgeRows, ctx.query)); });
  reg('get', /^\/admin\/ai\/knowledge\/stats$/, function () {
    return ok({ total: knowledgeRows.length, enabled: 11, disabled: 3, totalChars: 22000 });
  });

  var promptRows = [];
  for (var pm = 0; pm < 12; pm++) {
    promptRows.push({
      id: 2900 + pm,
      title: pick(['点餐推荐助手', '客服语气优化', '菜品描述生成', '差评安抚话术'], pm) + ' ' + (pm + 1),
      scene: pick(['ORDER_ASSIST', 'CUSTOMER_SERVICE', 'MENU_OPTIMIZE'], pm),
      type: pm % 3 === 0 ? 'SYSTEM' : 'USER',
      version: 'v' + (1 + (pm % 3)) + '.0',
      enabled: pm < 10 ? 1 : 0,
      builtin: pm < 4 ? 1 : 0,
      sort: pm + 1,
      content: '你是心飞餐厅的智能助手，请用简洁、礼貌的中文回答问题。',
      quickQuestions: '今天有什么推荐？,多少钱起送？',
      createTime: dt(-40 + pm, 10)
    });
  }
  reg('get', /^\/admin\/ai\/prompt\/page$/, function (ctx) { return ok(page(promptRows, ctx.query)); });
  reg('get', /^\/admin\/ai\/prompt\/meta$/, function () {
    return ok({
      scenes: [
        { code: 'ORDER_ASSIST', label: '点餐推荐' },
        { code: 'CUSTOMER_SERVICE', label: '客服问答' },
        { code: 'MENU_OPTIMIZE', label: '菜单优化' }
      ],
      types: [{ code: 'SYSTEM', label: '系统提示' }, { code: 'USER', label: '用户提示' }]
    });
  });

  /* ================= 配送与骑手 ================= */

  var deliveryOrders = [];
  for (var doo = 0; doo < 20; doo++) {
    deliveryOrders.push({
      id: 3000 + doo,
      orderNo: 'WM' + String(1000 + doo),
      number: 'WM' + String(1000 + doo),
      platform: pick(['MEITUAN', 'ELEME', 'SELF'], doo),
      platformText: pick(['美团', '饿了么', '自营'], doo),
      platformOrderId: pick(['MT', 'EL', 'XF'], doo) + String(88000 + doo),
      amount: money(38 + doo * 8),
      status: doo < 5 ? 2 : (doo < 12 ? 3 : 4),
      statusText: doo < 5 ? '待接单' : (doo < 12 ? '配送中' : '已完成'),
      riderId: doo < 5 ? null : 201 + (doo % 6),
      riderName: doo < 5 ? '' : '配送小刘',
      address: '演示市演示区演示路 ' + (doo + 1) + ' 号',
      createTime: dt(0, 11 + (doo % 6), (doo * 7) % 60)
    });
  }
  reg('get', /^\/api\/delivery\/orders$/, function (ctx) { return ok(page(deliveryOrders, ctx.query)); });
  reg('get', /^\/api\/delivery\/stats$/, function () {
    return ok({ pending: 5, delivering: 7, completed: 8, todayOrders: 46, avgDurationMinutes: 28 });
  });
  reg('get', /^\/api\/delivery\/options$/, function () {
    return ok({
      riders: riderRows().map(function (r) { return { id: r.id, name: r.name, phone: r.phone }; }),
      stores: [{ id: 501, name: '心飞餐厅 · 黄州店' }, { id: 502, name: '心飞餐厅 · 团风店' }]
    });
  });

  function riderRows() {
    var out = [];
    for (var i = 0; i < 14; i++) {
      out.push({
        id: 201 + i,
        name: pick(['配送小刘', '骑手阿强', '骑手小何', '骑手小马', '骑手老孙'], i) + (i >= 5 ? String(i + 1) : ''),
        phone: '1370000' + String(1000 + i * 211).slice(-4),
        rating: money(4.2 + (i % 5) * 0.15),
        status: i % 6 === 0 ? 2 : (i % 4 === 0 ? 3 : 1),
        statusText: i % 6 === 0 ? '休息中' : (i % 4 === 0 ? '配送中' : '在线'),
        lastLocationTime: dt(0, 11 + (i % 6), (i * 9) % 60),
        todayOrderCount: 8 + i * 2,
        totalOrderCount: 320 + i * 46
      });
    }
    return out;
  }
  /* 页面请求路径被站点前缀污染时（…/itxinfei-takeout/demo/itxinfei-takeout/demo/rider/page），这里一并兜住 */
  reg('get', /rider\/page$/, function (ctx) { return ok(page(riderRows(), ctx.query)); });
  reg('get', /rider\/list$/, function () { return ok(riderRows()); });

  var riderEvalRows = [];
  for (var re = 0; re < 16; re++) {
    riderEvalRows.push({
      id: 3100 + re,
      riderId: 201 + (re % 8),
      riderName: '配送小刘',
      userName: '会员' + (re + 1),
      starRating: re % 8 === 0 ? 3 : (re % 3 === 0 ? 4 : 5),
      content: pick(['送餐很快，态度好', '包装完好，汤没洒', '电话联系不上', '送达及时'], re),
      tagsParsed: pick(['准时,态度好', '包装完好', '联系不畅'], re),
      replyContent: re < 5 ? '感谢反馈，我们会持续改进' : '',
      anonymous: re % 6 === 0 ? 1 : 0,
      status: re < 5 ? 2 : 1,
      createTime: dt(-(re % 12), 12, (re * 7) % 60)
    });
  }
  reg('get', /^\/api\/rider-evaluation\/admin\/page$/, function (ctx) { return ok(page(riderEvalRows, ctx.query)); });

  var riderExceptionRows = [];
  for (var rx = 0; rx < 12; rx++) {
    riderExceptionRows.push({
      id: 3200 + rx,
      riderId: 201 + (rx % 8),
      riderName: '配送小刘',
      orderNo: 'WM' + String(1000 + rx),
      exceptionType: pick(['超时', '破损', '客户拒收', '地址异常'], rx),
      status: rx < 5 ? 1 : 2,
      statusText: rx < 5 ? '处理中' : '已处理',
      remark: '演示异常记录',
      createTime: dt(-(rx % 10), 12, (rx * 11) % 60)
    });
  }
  reg('get', /^\/api\/rider-exception\/admin\/page$/, function (ctx) { return ok(page(riderExceptionRows, ctx.query)); });

  /* ================= 排班 ================= */

  reg('get', /^\/api\/schedule\/monthly$/, function (ctx) {
    var month = (ctx.query && ctx.query.month) || day(0).slice(0, 7);
    var parts = month.split('-');
    var year = Number(parts[0]), mon = Number(parts[1]);
    var daysInMonth = new Date(year, mon, 0).getDate();
    var shiftNames = ['早班', '中班', '晚班', '全天'];
    var out = [];
    for (var e = 0; e < 10; e++) {
      for (var d = 1; d <= daysInMonth; d++) {
        if ((e + d) % 7 === 1) { continue; }
        var shift = (e + d) % 4;
        out.push({
          id: e * 31 + d,
          employeeId: 2100 + e,
          employeeName: names[e % names.length],
          date: month + '-' + pad(d),
          shift: shift,
          shiftName: shiftNames[shift],
          remark: ''
        });
      }
    }
    return ok(out);
  });

  /* ================= 客服 ================= */

  var csSessions = [];
  for (var cs = 0; cs < 16; cs++) {
    csSessions.push({
      id: 3300 + cs,
      sessionNo: 'CS' + day(-(cs % 10)).replace(/-/g, '') + String(1000 + cs),
      sessionType: pick(['售前咨询', '订单问题', '投诉', '退款'], cs),
      agentId: 1 + (cs % 3),
      agentName: pick(['客服小郑', '客服小林', '演示店长'], cs),
      userId: 400 + cs,
      userName: '会员' + (cs + 1),
      status: cs < 6 ? 1 : 2,
      statusText: cs < 6 ? '进行中' : '已结束',
      messageCount: 3 + cs,
      duration: 6 + cs,
      createTime: dt(-(cs % 10), 10 + (cs % 8), (cs * 7) % 60)
    });
  }
  /* 会话列表页把 data 直接当数组用（前端自行分页），这里返回数组 */
  reg('get', /^\/cs\/session\/list$/, function () { return ok(csSessions); });

  var complaintRows = [];
  for (var ct = 0; ct < 14; ct++) {
    complaintRows.push({
      id: 3400 + ct,
      complaintType: pick(['出餐慢', '菜品口味', '配送超时', '包装破损', '服务态度'], ct),
      sessionNo: 'CS' + String(1000 + ct),
      userId: 400 + ct,
      userName: '会员' + (ct + 1),
      content: '演示投诉内容，用于界面展示。',
      status: ct < 4 ? 1 : 2,
      statusText: ct < 4 ? '待处理' : '已处理',
      compensation: money(ct < 4 ? 0 : 8 + ct),
      createTime: dt(-(ct % 10), 11, (ct * 9) % 60)
    });
  }
  reg('get', /^\/cs\/complaint\/list$/, function (ctx) {
    if (ctx.query && (ctx.query.current || ctx.query.size)) { return ok(page(complaintRows, ctx.query)); }
    return ok(complaintRows);
  });
  reg('get', /^\/cs\/statistics$/, function () {
    return ok({
      totalComplaints: 46, pendingComplaints: 4, resolvedComplaints: 42,
      totalCompensation: '386.00', totalSessions: 128, avgResponseSeconds: 18
    });
  });

  /* ================= 催单 / 超时监控 ================= */

  var urgencyList = [];
  for (var ug = 0; ug < 16; ug++) {
    var wait = 3 + ug * 2;
    urgencyList.push({
      id: 3500 + ug,
      orderId: 1000 + ug,
      orderNo: 'WM' + String(1000 + ug),
      tableNo: pick(['A1 号桌', 'A2 号桌', 'B1 号桌', '--'], ug),
      orderTime: dt(0, 11, (ug * 5) % 60),
      waitMinutes: wait,
      countdown: Math.max(0, 30 - wait) * 60,
      progress: Math.min(100, Math.round((wait / 30) * 100)),
      isOverdue: wait > 20 ? 1 : 0,
      level: wait > 20 ? 'MISSED' : (wait > 15 ? 'ALARM' : (wait > 8 ? 'WARNING' : 'NORMAL')),
      status: 1,
      displayDishes: pick(['招牌黄焖鸡 ×1、米饭 ×1', '酸菜鱼 ×1、凉菜拼盘 ×1'], ug),
      userName: '会员' + (ug + 1),
      amount: money(38 + ug * 6)
    });
  }
  reg('get', /^\/api\/urgency\/list$/, function (ctx) { return ok(page(urgencyList, ctx.query)); });
  reg('get', /^\/api\/urgency\/queue$/, function () { return ok(urgencyList.slice(0, 8)); });
  reg('get', /^\/api\/urgency\/overview$/, function () {
    return ok({ total: urgencyList.length, normal: 10, warning: 4, alarm: 1, missed: 1, avgWaitMinutes: 19 });
  });
  reg('get', /^\/api\/urgency\/summary$/, function () {
    return ok({ total: 46, handled: 38, timeout: 8, timeoutRate: 17.4, avgHandleMinutes: 6 });
  });

  /* ================= 平台订单 ================= */

  reg('get', /^\/order\/platform\/page$/, function (ctx) {
    var rows = [];
    for (var po = 0; po < 18; po++) {
      rows.push({
        id: 3600 + po,
        number: 'WM' + String(1000 + po),
        platformOrderId: pick(['MT', 'EL'], po) + String(77000 + po),
        platformType: po % 2 === 0 ? 'MEITUAN' : 'ELEME',
        platformText: po % 2 === 0 ? '美团' : '饿了么',
        amount: money(42 + po * 7),
        status: po < 4 ? 2 : (po < 12 ? 3 : 4),
        statusText: po < 4 ? '待接单' : (po < 12 ? '配送中' : '已完成'),
        createTime: dt(0, 10 + (po % 8), (po * 5) % 60)
      });
    }
    return ok(page(rows, ctx.query));
  });
  reg('get', /^\/order\/platform\/statistics$/, function () {
    return ok({ total: 86, pending: 4, delivering: 8, completed: 74, meituanCount: 52, elemeCount: 34 });
  });
  reg('get', /^\/order\/pendingCheckout$/, function () {
    var rows = [];
    for (var pc = 0; pc < 8; pc++) {
      rows.push({
        id: 3700 + pc,
        number: 'WM' + String(1000 + pc),
        tableName: 'A' + (pc + 1) + ' 号桌',
        amount: money(68 + pc * 18),
        orderTime: dt(0, 11 + (pc % 4), (pc * 7) % 60),
        status: 2
      });
    }
    return ok(rows);
  });

  /* ================= 菜品字典 / 规格 / 分类 / 套餐 ================= */

  var dishes = [
    { id: 200, name: '招牌黄焖鸡', price: 28, cat: 1 },
    { id: 201, name: '酸菜鱼', price: 48, cat: 1 },
    { id: 202, name: '宫保鸡丁', price: 32, cat: 1 },
    { id: 203, name: '番茄炒蛋', price: 18, cat: 1 },
    { id: 204, name: '香辣鸡腿堡', price: 26, cat: 3 },
    { id: 205, name: '麻辣香锅', price: 58, cat: 1 },
    { id: 206, name: '干锅花菜', price: 28, cat: 1 },
    { id: 207, name: '蒜蓉西兰花', price: 22, cat: 1 },
    { id: 208, name: '冰镇酸梅汤', price: 8, cat: 4 },
    { id: 209, name: '红糖糍粑', price: 14, cat: 5 },
    { id: 210, name: '蛋炒饭', price: 16, cat: 3 },
    { id: 211, name: '手工水饺', price: 20, cat: 3 }
  ];
  reg('get', /^\/dish\/list$/, function () {
    return ok(dishes.map(function (d) { return { id: d.id, name: d.name, price: d.price, categoryId: d.cat, status: 1 }; }));
  });
  reg('get', /^\/dish\/options$/, function () {
    return ok(dishes.map(function (d) { return { id: d.id, name: d.name, price: d.price }; }));
  });

  reg('get', /^\/dish\/spec\/group\/list$/, function () {
    return ok([
      { id: 1, name: '辣度', required: 1, multiple: 0, sortOrder: 1, items: [{ id: 11, name: '不辣', priceAdjust: 0 }, { id: 12, name: '微辣', priceAdjust: 0 }, { id: 13, name: '中辣', priceAdjust: 0 }, { id: 14, name: '特辣', priceAdjust: 0 }] },
      { id: 2, name: '份量', required: 1, multiple: 0, sortOrder: 2, items: [{ id: 21, name: '标准份', priceAdjust: 0 }, { id: 22, name: '大份', priceAdjust: 6 }] },
      { id: 3, name: '加料', required: 0, multiple: 1, sortOrder: 3, items: [{ id: 31, name: '加宽粉', priceAdjust: 3 }, { id: 32, name: '加金针菇', priceAdjust: 4 }, { id: 33, name: '加青菜', priceAdjust: 2 }] },
      { id: 4, name: '温度', required: 0, multiple: 0, sortOrder: 4, items: [{ id: 41, name: '常温', priceAdjust: 0 }, { id: 42, name: '冰镇', priceAdjust: 1 }] }
    ]);
  });
  reg('get', /^\/dish\/spec\/statistics$/, function () {
    return ok({ groupCount: 4, itemCount: 11, usedDishCount: 9 });
  });

  /* 规格选项明细（页面按分组取，data 直接当数组） */
  reg('get', /^\/dish\/spec\/option\/list$/, function (ctx) {
    var groups = {
      1: [{ n: '不辣' }, { n: '微辣' }, { n: '中辣' }, { n: '特辣' }],
      2: [{ n: '标准份', adj: 0 }, { n: '大份', adj: 6 }],
      3: [{ n: '加宽粉', adj: 3 }, { n: '加金针菇', adj: 4 }, { n: '加青菜', adj: 2 }],
      4: [{ n: '常温', adj: 0 }, { n: '冰镇', adj: 1 }]
    };
    var gid = Number((ctx.query && (ctx.query.groupId || ctx.query.specGroupId)) || 1);
    var list = groups[gid] || groups[1];
    return ok(list.map(function (it, i) {
      return {
        id: gid * 100 + i,
        groupId: gid,
        specGroupId: gid,
        name: it.n,
        priceAdjust: it.adj || 0,
        sortOrder: i + 1,
        status: 1,
        selected: 0,
        defaultFlag: i === 0 ? 1 : 0
      };
    }));
  });
  reg('put', /^\/dish\/spec\/group$/, function () { return ok(true); });
  reg('post', /^\/dish\/spec\/group$/, function () { return ok(true); });

  /* AI 模型供应商配置 */
  reg('get', /^\/admin\/ai\/provider\/list$/, function () {
    return ok({
      providerList: [
        { id: 1, name: '演示模型服务', baseUrl: 'https://example.com/v1', model: 'demo-chat', active: 1, status: 'AVAILABLE', enabled: true },
        { id: 2, name: '备用模型服务', baseUrl: 'https://example.com/v1', model: 'demo-chat-lite', active: 0, status: 'STANDBY', enabled: true },
        { id: 3, name: '本地调试模型', baseUrl: 'http://127.0.0.1:8080/v1', model: 'debug', active: 0, status: 'DISABLED', enabled: false }
      ],
      activeId: 1,
      providers: [
        { id: 1, name: '演示模型服务', baseUrl: 'https://example.com/v1', model: 'demo-chat', active: 1, status: 'AVAILABLE' },
        { id: 2, name: '备用模型服务', baseUrl: 'https://example.com/v1', model: 'demo-chat-lite', active: 0, status: 'STANDBY' }
      ]
    });
  });
  reg('get', /^\/admin\/ai\/provider\/active$/, function () {
    return ok({ id: 1, name: '演示模型服务', model: 'demo-chat', baseUrl: 'https://example.com/v1' });
  });
  reg('get', /^\/admin\/ai\/provider\/get\/\d+$/, function () {
    return ok({ id: 1, name: '演示模型服务', baseUrl: 'https://example.com/v1', apiKey: 'demo-key', model: 'demo-chat', capabilityList: ['chat', 'embedding'], enabled: true });
  });
  reg('get', /^\/admin\/ai\/provider\/test\/\d+$/, function () {
    return ok({ success: true, latencyMs: 26, model: 'demo-chat', message: '演示环境返回模拟探测结果' });
  });
  reg('post', /^\/admin\/ai\/provider\/add$/, function () { return ok({ id: 4 }); });
  reg('put', /^\/admin\/ai\/provider\/update\/\d+$/, function () { return ok(true); });
  reg('delete', /^\/admin\/ai\/provider\/delete\/\d+$/, function () { return ok(true); });
  reg('post', /^\/admin\/ai\/provider\/activate\/\d+$/, function () { return ok(true); });
  reg('post', /^\/admin\/ai\/provider\/init-presets$/, function () { return ok({ created: 0, message: '演示环境不写入预置供应商' }); });
  reg('get', /^\/admin\/ai\/provider\/models$/, function () {
    return ok([{ id: 'demo-chat', name: 'demo-chat' }, { id: 'demo-chat-lite', name: 'demo-chat-lite' }]);
  });

  /* 后厨 KDS 看板（页面调用 window.kdsApi，演示站用 overlay 补丁接这个接口） */
  function kdsAgo(min) {
    var t = new Date(Date.now() - min * 60000);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()) + ' ' +
      p(t.getHours()) + ':' + p(t.getMinutes()) + ':' + p(t.getSeconds());
  }
  reg('get', /^\/kds\/board$/, function () {
    var tickets = [];
    for (var kd = 0; kd < 12; kd++) {
      tickets.push({
        id: 3800 + kd,
        orderId: 1000 + kd,
        orderNo: 'WM' + String(1000 + kd),
        tableNo: kd < 8 ? 'A' + (kd + 1) + ' 号桌' : '',
        source: kd < 8 ? 'EAT_IN' : 'DELIVERY',
        status: kd < 4 ? 'PENDING' : (kd < 8 ? 'COOKING' : 'READY'),
        urgent: kd % 5 === 0 ? 1 : 0,
        createTime: kdsAgo(8 + kd * 2),
        receiveTime: kdsAgo(4 + kd * 2),
        waitSeconds: 210 + kd * 35,
        elapsedMinutes: 4 + kd * 2,
        dishes: [
          { name: '招牌黄焖鸡', quantity: 1, flavor: '微辣' },
          { name: '蛋炒饭', quantity: 2, flavor: '' }
        ]
      });
    }
    return ok({
      pending: tickets.slice(0, 4), cooking: tickets.slice(4, 8), ready: tickets.slice(8),
      pendingCount: 4, cookingCount: 4, readyCount: 4, finishedCount: 26, serverTime: dt(0, 12)
    });
  });
  reg('post', /^\/kds\/(start|ready|finish|cancel)$/, function () { return ok(true); });
  reg('post', /^\/kds\/urgent$/, function () { return ok(true); });

  reg('get', /^\/category\/options$/, function () {
    return ok([
      { id: 1, name: '招牌热菜' }, { id: 2, name: '凉菜' }, { id: 3, name: '主食' }, { id: 4, name: '饮品' }, { id: 5, name: '甜品' }
    ]);
  });
  reg('get', /^\/category\/stats$/, function () { return ok({ total: 5, enabled: 5, dishCount: 12 }); });

  var setmeals = [
    { id: 900, name: '单人商务套餐', price: 38, originalPrice: 46 },
    { id: 901, name: '双人分享套餐', price: 68, originalPrice: 82 },
    { id: 902, name: '家庭四人套餐', price: 128, originalPrice: 156 },
    { id: 903, name: '下午茶套餐', price: 32, originalPrice: 40 },
    { id: 904, name: '夜宵套餐', price: 48, originalPrice: 58 }
  ];
  reg('get', /^\/setmeal\/page$/, function (ctx) {
    var rows = [];
    for (var sm = 0; sm < 14; sm++) {
      var base = setmeals[sm % setmeals.length];
      rows.push({
        id: base.id * 10 + sm,
        name: base.name + (sm >= setmeals.length ? ' ' + (Math.floor(sm / setmeals.length) + 1) : ''),
        price: base.price,
        originalPrice: base.originalPrice,
        image: '',
        status: sm < 12 ? 1 : 0,
        dishCount: 2 + (sm % 3),
        saleCount: 40 + sm * 9,
        description: '演示套餐，数据为虚构',
        dishes: [
          { dishId: 200 + (sm % 6), dishName: dishes[sm % 6].name, quantity: 1 },
          { dishId: 208, dishName: '冰镇酸梅汤', quantity: 1 }
        ]
      });
    }
    return ok(page(rows, ctx.query));
  });
  reg('get', /^\/setmeal\/list$/, function () {
    return ok(setmeals.map(function (s) { return { id: s.id, name: s.name, price: s.price }; }));
  });
  reg('get', /^\/setmeal\/options$/, function () {
    return ok(setmeals.map(function (s) { return { id: s.id, name: s.name, price: s.price, label: s.name }; }));
  });
})(window);
