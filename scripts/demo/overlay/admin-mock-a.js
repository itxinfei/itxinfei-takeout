/**
 * 心飞外卖演示站 · 后台假数据 A（门店 / 区域 / 补贴 / 桌台餐饮 / 营销 / 会员中心）
 * 与 admin-mock.js 同一引擎，拆分只为便于维护；本文件加载在 admin-mock.js 之后。
 * 所有数据为虚构演示数据。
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

  /* ================= 门店 ================= */

  var storeNames = ['心飞餐厅 · 黄州店', '心飞餐厅 · 团风店', '心飞餐厅 · 浠水店', '心飞餐厅 · 蕲春店', '心飞餐厅 · 武穴店', '心飞餐厅 · 红安店'];
  var storeRows = storeNames.map(function (n, i) {
    return {
      id: 500 + i,
      storeCode: 'ST' + pad(i + 1) + '01',
      storeName: n,
      tenantId: 1 + i,
      storeType: i === 0 ? 1 : 2,
      contactPerson: pick(['张店长', '李店长', '王店长', '刘店长', '陈店长', '周店长'], i),
      contactPhone: '1390000' + String(1000 + i * 137).slice(-4),
      address: '湖北省黄冈市演示区演示路 ' + (i + 1) + ' 号',
      businessHours: pick(['09:00-22:00', '10:00-21:30', '09:30-22:30'], i),
      deliveryFee: pick([3, 4, 5], i),
      deliveryRadius: pick([3, 4, 5], i),
      minDeliveryAmount: pick([20, 25, 30], i),
      isDeliveryEnabled: i % 3 === 0 ? 0 : 1,
      isDineInEnabled: 1,
      pauseOrder: i === 4 ? 1 : 0,
      status: i === 5 ? 0 : 1,
      createTime: day(-120 + i * 7),
      todayAmount: money(2860 + i * 430),
      todayOrders: 62 + i * 9
    };
  });
  reg('post', /^\/store\/page$/, function (ctx) { return ok(page(storeRows, ctx.body || ctx.query)); });
  reg('get', /^\/store\/page$/, function (ctx) { return ok(page(storeRows, ctx.query)); });

  /* 门店经营总览（单店） */
  reg('get', /^\/store\/dashboard\/overview$/, function () {
    return ok({
      totalOrders: 128,
      completedOrders: 112,
      cancelledOrders: 7,
      todayAmount: 4862.5,
      todayOrders: 128,
      newUsers: 23,
      storeName: storeNames[0],
      // 集团视图字段一并返回，避免模式切换时空白
      totalStores: storeRows.filter(function (r) { return r.status === 1; }).length,
      todayTotalOrders: 486,
      todayTotalAmount: 18620.4,
      avgOrderAmount: 38.31,
      todayNewUsers: 87
    });
  });

  /* 近 7 天门店排行（三维：营收 / 订单 / 客单价） */
  reg('get', /^\/store\/dashboard\/ranking-detail$/, function () {
    return storeRows.map(function (s, i) {
      var amount = money(26800 - i * 3120 + (i % 2 ? 640 : 0));
      var orders = 640 - i * 74;
      return {
        tenantId: s.tenantId,
        storeId: s.id,
        storeName: s.storeName,
        tenantName: s.storeName,
        totalAmount: amount,
        orderCount: orders,
        avgOrderAmount: money(amount / orders)
      };
    });
  });

  /* 多店营收趋势：dates + stores[name, amounts] */
  reg('get', /^\/store\/dashboard\/trend$/, function () {
    var dates = [];
    for (var i = 6; i >= 0; i--) { dates.push(day(-i).slice(5)); }
    var stores = storeRows.map(function (s, i) {
      var base = 3200 - i * 300;
      return {
        name: s.storeName,
        amounts: dates.map(function (d, j) { return money(base + j * 180 + (i % 3) * 120); })
      };
    });
    return ok({ dates: dates, stores: stores });
  });

  /* 品类销售对比：[{tenantId, tenantName, categories:[{categoryName, totalAmount}]}] */
  reg('get', /^\/store\/dashboard\/category-comparison$/, function () {
    var cats = ['招牌热菜', '凉菜', '主食', '饮品', '甜品'];
    return ok(storeRows.map(function (s, i) {
      return {
        tenantId: s.tenantId,
        tenantName: s.storeName,
        categories: cats.map(function (c, j) {
          return { categoryName: c, totalAmount: money(1800 + i * 120 + j * 460) };
        })
      };
    }));
  });

  /* ================= 配送区域 ================= */

  var areaRows = [
    { id: 1, name: '黄州城区', parentId: 0, level: 1, code: 'HZ', sort: 1 },
    { id: 2, name: '团风片区', parentId: 0, level: 1, code: 'TF', sort: 2 },
    { id: 3, name: '浠水片区', parentId: 0, level: 1, code: 'XS', sort: 3 },
    { id: 4, name: '黄州老城', parentId: 1, level: 2, code: 'HZ01', sort: 4 },
    { id: 5, name: '黄州新城', parentId: 1, level: 2, code: 'HZ02', sort: 5 },
    { id: 6, name: '团风镇区', parentId: 2, level: 2, code: 'TF01', sort: 6 },
    { id: 7, name: '浠水城区', parentId: 3, level: 2, code: 'XS01', sort: 7 },
    { id: 8, name: '演示工业园', parentId: 1, level: 2, code: 'HZ03', sort: 8 }
  ];
  reg('get', /^\/region\/page$/, function (ctx) { return ok(page(areaRows, ctx.query)); });
  reg('get', /^\/region\/options$/, function () {
    return ok(areaRows.map(function (r) { return { id: r.id, name: r.name, parentId: r.parentId }; }));
  });
  reg('get', /^\/region\/stats$/, function () {
    return ok({ total: areaRows.length, level1: 3, level2: 5, enabled: areaRows.length });
  });

  /* 配送范围规则 */
  reg('get', /^\/delivery\/enhanced\/range\/list$/, function () {
    return ok([
      { id: 1, ruleName: '黄州城区标准', rangeType: 1, radius: 5, baseFee: 3, feePerKm: 1.5, incrementDistance: 1, incrementFee: 1, freeThreshold: 88, status: 1 },
      { id: 2, ruleName: '黄州城区夜宵', rangeType: 2, radius: 6, baseFee: 4, feePerKm: 2, incrementDistance: 1, incrementFee: 1.5, freeThreshold: 108, status: 1 },
      { id: 3, ruleName: '团风片区', rangeType: 1, radius: 4, baseFee: 3, feePerKm: 1.2, incrementDistance: 1, incrementFee: 1, freeThreshold: 68, status: 1 },
      { id: 4, ruleName: '浠水片区', rangeType: 3, radius: 0, baseFee: 5, feePerKm: 0, incrementDistance: 2, incrementFee: 2, freeThreshold: 128, status: 1 },
      { id: 5, ruleName: '演示工业园', rangeType: 1, radius: 8, baseFee: 4, feePerKm: 2.2, incrementDistance: 1, incrementFee: 1.5, freeThreshold: 0, status: 0 }
    ]);
  });

  /* ================= 补贴账户 ================= */

  var subsidyRows = [];
  for (var sp = 0; sp < 20; sp++) {
    var amt = money(12 + (sp % 7) * 48);
    subsidyRows.push({
      id: 800 + sp,
      userId: 400 + sp,
      userName: '会员' + (sp + 1),
      departmentName: pick(['运营部', '市场部', '门店一店', '门店二店'], sp),
      orderId: 1000 + sp,
      recordType: sp % 4 === 0 ? 2 : 1,
      orderAmount: money(38 + sp * 9),
      amount: amt,
      subsidyGranted: money(amt * 1.2),
      subsidyUsed: money(amt * 0.86),
      selfPay: money(amt * 0.14),
      balance: money(520 + sp * 37),
      balanceAfter: money(520 + sp * 37 - amt),
      createTime: dt(-(sp % 12), 9 + (sp % 8), 15),
      remark: sp % 5 === 0 ? '企业补贴' : '',
      status: 1
    });
  }
  reg('get', /^\/subsidy\/account\/page$/, function (ctx) { return ok(page(subsidyRows, ctx.query)); });
  reg('get', /^\/subsidy\/account\/stats$/, function () {
    var sum = 0, used = 0;
    subsidyRows.forEach(function (r) { sum += r.subsidyGranted; used += r.subsidyUsed; });
    return ok({ totalAccounts: 46, totalGranted: money(sum), totalUsed: money(used), totalSelfPay: money(sum - used) });
  });

  /* ================= 桌台 / 排队 / 预订 / 团餐 ================= */

  var diningAreas = [
    { id: 1, name: '大堂 A 区', sort: 1, status: 1 },
    { id: 2, name: '大堂 B 区', sort: 2, status: 1 },
    { id: 3, name: '二楼包间', sort: 3, status: 1 },
    { id: 4, name: '户外露台', sort: 4, status: 0 }
  ];
  reg('get', /^\/api\/dining\/area\/list$/, function () { return ok(diningAreas); });

  var tableRows = [];
  for (var t = 0; t < 22; t++) {
    var area = diningAreas[t % diningAreas.length];
    tableRows.push({
      id: 600 + t,
      name: (t < 12 ? 'A' : (t < 18 ? 'B' : 'C')) + (t + 1) + ' 号桌',
      areaId: area.id,
      areaName: area.name,
      seatCount: pick([2, 4, 4, 6, 8], t),
      minAmount: pick([0, 88, 128, 168], t),
      sort: t + 1,
      status: t % 7 === 0 ? 2 : (t % 5 === 0 ? 3 : 1),
      statusText: t % 7 === 0 ? '占用中' : (t % 5 === 0 ? '待清理' : '空闲')
    });
  }
  reg('get', /^\/api\/dining\/table\/page$/, function (ctx) { return ok(page(tableRows, ctx.query)); });
  reg('get', /^\/api\/dining\/table\/list$/, function () { return ok(tableRows); });
  reg('get', /^\/api\/dining\/table\/stats$/, function () {
    return ok({ total: tableRows.length, idle: 15, occupied: 5, cleaning: 2, seatTotal: 78 });
  });

  var queueRows = [];
  for (var q = 0; q < 16; q++) {
    queueRows.push({
      id: 610 + q,
      queueId: 610 + q,
      queueNo: 'Q' + pad(16 - q),
      phone: '1370000' + String(1000 + q * 173).slice(-4),
      seatCount: pick([2, 2, 4, 4, 6], q),
      status: q < 3 ? 1 : (q < 9 ? 2 : 3),
      statusText: q < 3 ? '等候中' : (q < 9 ? '已叫号' : '已完成'),
      waitMinutes: 6 + q * 3,
      createdTime: dt(0, 11 + Math.floor(q / 4), (q * 13) % 60)
    });
  }
  reg('get', /^\/api\/dining\/queue\/page$/, function (ctx) { return ok(page(queueRows, ctx.query)); });
  reg('get', /^\/api\/dining\/queue\/stats$/, function () {
    return ok({ waiting: 3, called: 6, finished: 7, avgWaitMinutes: 18, totalToday: 46 });
  });

  var reservationRows = [];
  for (var rv = 0; rv < 18; rv++) {
    reservationRows.push({
      id: 620 + rv,
      customerName: pick(['王先生', '李女士', '张先生', '刘女士', '陈先生', '周女士'], rv),
      phone: '1360000' + String(1000 + rv * 197).slice(-4),
      seatCount: pick([2, 4, 4, 6, 8, 10], rv),
      tableId: tableRows[rv % tableRows.length].id,
      tableName: tableRows[rv % tableRows.length].name,
      reservedTime: dt(1 + Math.floor(rv / 9), 11 + (rv % 9), 30),
      status: rv < 4 ? 1 : (rv < 12 ? 2 : 3),
      statusText: rv < 4 ? '待到店' : (rv < 12 ? '已确认' : '已完成'),
      remark: rv % 6 === 0 ? '需要靠窗位置' : ''
    });
  }
  reg('get', /^\/api\/dining\/reservation\/page$/, function (ctx) { return ok(page(reservationRows, ctx.query)); });
  reg('get', /^\/api\/dining\/reservation\/stats$/, function () {
    return ok({ total: reservationRows.length, pending: 4, confirmed: 8, completed: 6 });
  });

  var groupBookingRows = [];
  for (var gb = 0; gb < 12; gb++) {
    groupBookingRows.push({
      id: 630 + gb,
      departmentName: pick(['行政部', '市场部', '技术部', '销售部', '客服部'], gb),
      itemType: pick(['套餐', '单点'], gb),
      itemName: pick(['商务套餐 A', '商务套餐 B', '招牌黄焖鸡', '酸菜鱼', '团队聚餐套餐'], gb),
      mealType: pick(['午餐', '晚餐'], gb),
      price: pick([28, 38, 48, 68], gb),
      quantity: 4 + (gb % 6),
      totalAmount: money(pick([28, 38, 48, 68], gb) * (4 + (gb % 6))),
      status: gb < 8 ? 1 : 0
    });
  }
  reg('get', /^\/dining\/group-booking\/page$/, function (ctx) { return ok(page(groupBookingRows, ctx.query)); });

  /* ================= 营销活动 ================= */

  var campaignNames = ['满 30 减 5', '满 50 减 10', '限时 8 折', '第二份半价', '新客立减 8 元', '会员日 9 折', '满 88 免配送费', '周末特惠套餐'];
  var campaignRows = [];
  for (var cp = 0; cp < 18; cp++) {
    var cname = campaignNames[cp % campaignNames.length];
    campaignRows.push({
      id: 700 + cp,
      name: cname + (cp >= campaignNames.length ? '（' + (Math.floor(cp / campaignNames.length) + 1) + '期）' : ''),
      ruleName: cname,
      discountType: cp % 4 === 0 ? 1 : (cp % 4 === 1 ? 2 : (cp % 4 === 2 ? 3 : 4)),
      discountValue: pick([5, 8, 10, 0.8], cp),
      discountRate: cp % 4 === 2 ? 0.8 : 0,
      flashPrice: cp % 4 === 2 ? pick([12, 16, 18], cp) : 0,
      originalPrice: pick([28, 38, 48], cp),
      minAmount: pick([30, 50, 68, 88], cp),
      minConsumption: pick([30, 50, 68, 88], cp),
      minOrderAmount: pick([30, 50, 68, 88], cp),
      maxDiscountAmount: pick([20, 30, 50], cp),
      maxPerUser: pick([1, 2, 3], cp),
      perUserLimit: pick([1, 2, 3], cp),
      dailyLimit: pick([50, 100, 200], cp),
      totalQuantity: 1000,
      soldQuantity: 120 + cp * 23,
      usageCount: 96 + cp * 19,
      buyQuantity: cp % 4 === 3 ? 1 : 0,
      getQuantity: cp % 4 === 3 ? 1 : 0,
      validDays: pick([7, 15, 30], cp),
      startTime: dt(-6 + cp % 3, 9),
      endTime: dt(8 + cp % 5, 22),
      scope: cp % 3 === 0 ? 1 : 2,
      dishId: 200 + (cp % 12),
      dishName: dishNameOf(cp),
      setmealId: 900 + (cp % 6),
      giftDishName: cp % 4 === 3 ? '冰镇酸梅汤' : '',
      status: cp < 14 ? 1 : 0
    });
  }
  function dishNameOf(i) {
    return ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '番茄炒蛋', '香辣鸡腿堡', '麻辣香锅'][i % 6];
  }
  reg('get', /^\/marketing\/campaigns\/page$/, function (ctx) { return ok(page(campaignRows, ctx.query)); });
  reg('get', /^\/marketing\/campaigns\/options$/, function () {
    return ok(campaignRows.slice(0, 10).map(function (r) { return { id: r.id, name: r.name }; }));
  });
  reg('get', /^\/marketing\/campaigns\/stats$/, function () {
    return ok({ total: campaignRows.length, running: 14, paused: 4, totalUsed: 1830, totalDiscount: 12860.5 });
  });
  /* 折扣规则（营销活动页「折扣活动」tab）：字段名对齐页面列定义 */
  reg('get', /^\/marketing\/discount\/list$/, function () {
    return ok(campaignRows.slice(0, 10).map(function (r, i) {
      return {
        id: r.id,
        campaignId: 600 + (i % 4),
        ruleName: '折扣规则 ' + (i + 1),
        name: '折扣规则 ' + (i + 1),
        discountType: (i % 3) + 1,
        discountRate: [0.9, 0.85, 0.8][i % 3],
        discountValue: r.discountValue,
        maxDiscountAmount: [10, 20, 30][i % 3],
        minConsumption: [0, 30, 50][i % 3],
        minAmount: [0, 30, 50][i % 3],
        perUserLimit: [1, 2, 3][i % 3],
        userLimit: [1, 2, 3][i % 3],
        dailyLimit: [50, 100, 200][i % 3],
        startTime: r.startTime,
        endTime: r.endTime,
        status: r.status,
        scope: r.scope
      };
    }));
  });

  /* 满减规则 */
  reg('get', /^\/marketing\/full-reduction\/list$/, function () {
    var arr = [];
    for (var fr = 0; fr < 10; fr++) {
      arr.push({
        id: 760 + fr,
        campaignId: 600 + (fr % 4),
        ruleName: pick(['满 30 减 5', '满 50 减 10', '满 68 减 15', '满 88 减 20'], fr),
        name: pick(['满 30 减 5', '满 50 减 10', '满 68 减 15', '满 88 减 20'], fr),
        discountType: 1,
        minAmount: pick([30, 50, 68, 88], fr),
        minConsumption: pick([30, 50, 68, 88], fr),
        discountValue: pick([5, 10, 15, 20], fr),
        maxDiscountAmount: pick([5, 10, 15, 20], fr),
        perUserLimit: 1 + (fr % 3),
        dailyLimit: 100,
        startTime: dt(-4, 9),
        endTime: dt(10, 22),
        status: fr < 8 ? 1 : 0
      });
    }
    return ok(arr);
  });

  /* 秒杀分页接口（活动页「秒杀活动」tab 走 page 版） */
  reg('get', /^\/marketing\/tool\/flash-sale\/page$/, function (ctx) {
    var arr = [];
    for (var fs = 0; fs < 18; fs++) {
      var fDish2 = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '香辣鸡腿堡', '蛋炒饭', '手工水饺'][fs % 6];
      arr.push({
        id: 780 + fs,
        campaignId: 600 + (fs % 4),
        name: '限时秒杀 ' + (fs + 1),
        dishId: 200 + (fs % 6),
        dishName: fDish2,
        dish: fDish2,
        originalPrice: pick([28, 38, 48, 58], fs),
        flashPrice: pick([12, 16, 18, 22], fs),
        totalQuantity: 100,
        soldQuantity: 30 + fs * 6,
        stock: (30 + fs * 6) + '/100',
        maxPerUser: 1,
        startTime: dt(0, 11),
        endTime: dt(0, 13),
        time: '11:00-13:00',
        status: fs < 12 ? 1 : 0
      });
    }
    return ok(page(arr, ctx.query));
  });

  /* 买赠活动：页面列为 buyGet / applicable / gift / time / usageCount，一并给齐 */
  reg('get', /^\/marketing\/tool\/buy-get-free\/list$/, function () {
    var arr = [];
    for (var bg = 0; bg < 10; bg++) {
      arr.push({
        id: 770 + bg,
        campaignId: 600 + (bg % 4),
        name: '买赠活动 ' + (bg + 1),
        ruleName: '买赠活动 ' + (bg + 1),
        dishId: 200 + (bg % 6),
        dishName: ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '香辣鸡腿堡', '蛋炒饭', '手工水饺'][bg % 6],
        buyQuantity: 1 + (bg % 2),
        getQuantity: 1,
        buyGet: '买' + (1 + (bg % 2)) + '赠1',
        applicable: bg % 2 === 0 ? '全店' : '指定菜品',
        gift: '冰镇酸梅汤',
        giftDishName: '冰镇酸梅汤',
        minOrderAmount: pick([0, 30, 50], bg),
        maxTimesPerOrder: pick([1, 2, 3], bg),
        perUserLimit: 1,
        dailyLimit: 50,
        soldQuantity: 40 + bg * 8,
        usageCount: 40 + bg * 8,
        time: '每日 11:00-15:00',
        startTime: dt(-3, 9),
        endTime: dt(12, 22),
        status: bg < 8 ? 1 : 0
      });
    }
    return ok(arr);
  });

  /* 秒杀活动：页面列为 dish / stock / time / maxPerUser，一并给齐 */
  reg('get', /^\/marketing\/tool\/flash-sale\/list$/, function () {
    var arr = [];
    for (var fs = 0; fs < 10; fs++) {
      var fDish = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '香辣鸡腿堡', '蛋炒饭', '手工水饺'][fs % 6];
      arr.push({
        id: 780 + fs,
        campaignId: 600 + (fs % 4),
        name: '限时秒杀 ' + (fs + 1),
        ruleName: '限时秒杀 ' + (fs + 1),
        dishId: 200 + (fs % 6),
        dishName: fDish,
        dish: fDish,
        originalPrice: pick([28, 38, 48, 58], fs),
        flashPrice: pick([12, 16, 18, 22], fs),
        totalQuantity: 100,
        soldQuantity: 30 + fs * 6,
        stock: (30 + fs * 6) + '/100',
        perUserLimit: 1,
        maxPerUser: 1,
        startTime: dt(0, 11),
        endTime: dt(0, 13),
        time: '11:00-13:00',
        status: fs < 6 ? 1 : 0
      });
    }
    return ok(arr);
  });

  /* 新客优惠 */
  reg('get', /^\/marketing\/tool\/new-customer\/list$/, function () {
    var arr = [];
    for (var nc = 0; nc < 8; nc++) {
      arr.push({
        id: 790 + nc,
        campaignId: 600 + (nc % 4),
        name: '新客立减 ' + (4 + nc) + ' 元',
        ruleName: '新客立减 ' + (4 + nc) + ' 元',
        discountType: 1,
        discountValue: 4 + nc,
        minAmount: 0,
        minOrderAmount: 0,
        maxDiscountAmount: 4 + nc,
        perUserLimit: 1,
        validDays: 30,
        status: 1,
        startTime: dt(-20, 9),
        endTime: dt(30, 22)
      });
    }
    return ok(arr);
  });

  /* 营销统计与趋势（部分页面共用） */
  reg('get', /^\/marketing\/statistics$/, function () {
    return ok({ totalCampaigns: campaignRows.length, running: 14, totalUsed: 1830, totalDiscount: 12860.5, newUserOrders: 186 });
  });
  reg('get', /^\/marketing\/trend$/, function () {
    var dates = [], values = [];
    for (var i = 6; i >= 0; i--) { dates.push(day(-i).slice(5)); values.push(120 + (6 - i) * 26); }
    return ok({ dates: dates, values: values, labels: dates, counts: values });
  });
  reg('get', /^\/marketing\/top$/, function () {
    return ok(campaignRows.slice(0, 6).map(function (r, i) {
      return { id: r.id, name: r.name, usedCount: 260 - i * 34, discountAmount: money(1280 - i * 180) };
    }));
  });
  /* 规则写操作：演示环境一律回成功，避免点保存报错 */
  reg('post', /^\/marketing\/(discount|full-reduction|tool\/buy-get-free|tool\/flash-sale|tool\/new-customer)$/, function () { return ok(true); });
  reg('put', /^\/marketing\/(discount|full-reduction|tool\/buy-get-free|tool\/flash-sale|tool\/new-customer)$/, function () { return ok(true); });
  reg('delete', /^\/marketing\/(discount|full-reduction|tool\/buy-get-free|tool\/flash-sale|tool\/new-customer)\/\d+$/, function () { return ok(true); });

  /* 券包 */
  var packageRows = [];
  for (var pk = 0; pk < 12; pk++) {
    var items = [
      { id: pk * 10 + 1, name: '满 30 减 5 券', price: 5, originalValue: 5 },
      { id: pk * 10 + 2, name: '满 50 减 10 券', price: 10, originalValue: 10 },
      { id: pk * 10 + 3, name: '饮品 8 折券', price: 6, originalValue: 8 }
    ];
    packageRows.push({
      id: 720 + pk,
      name: pick(['新人礼包', '周末特惠包', '会员专享包', '下午茶包', '家庭聚餐包'], pk) + ' ' + (pk + 1),
      description: '演示券包，数据为虚构',
      price: money(15 + pk % 4 * 5),
      originalValue: money(23 + pk % 4 * 8),
      items: items,
      sort: pk + 1,
      status: pk < 10 ? 1 : 0
    });
  }
  reg('get', /^\/coupon-package\/page$/, function (ctx) { return ok(page(packageRows, ctx.query)); });

  /* 会员券模板 */
  var couponRows = [];
  for (var cc = 0; cc < 20; cc++) {
    couponRows.push({
      id: 730 + cc,
      name: pick(['满减券', '折扣券', '单品券', '配送券'], cc) + ' ' + (cc % 5 + 1),
      couponType: cc % 4 === 0 ? 1 : (cc % 4 === 1 ? 2 : (cc % 4 === 2 ? 3 : 4)),
      type: cc % 4 === 0 ? 1 : 2,
      conditionAmount: pick([30, 50, 68, 88], cc),
      discountAmount: pick([5, 8, 10, 15], cc),
      discountRate: cc % 4 === 1 ? 0.85 : 0,
      totalCount: 500,
      claimedCount: 260 + (cc * 7) % 200,
      usedCount: 120 + (cc * 11) % 120,
      validDays: pick([7, 15, 30], cc),
      expireTime: dt(10 + cc % 8, 23, 59),
      usedTime: cc < 8 ? dt(-2, 12, 20) : '',
      couponStatus: cc < 8 ? 2 : 1,
      status: cc < 17 ? 1 : 0
    });
  }
  reg('get', /^\/api\/member\/coupon-template\/page$/, function (ctx) { return ok(page(couponRows, ctx.query)); });
  reg('get', /^\/api\/member\/coupon-template\/stats$/, function () {
    return ok({
      totalCoupons: couponRows.length, enabledCount: 17, disabledCount: 3,
      claimedCount: 8600, usageRate: 36.3, issued: 8600, used: 3120
    });
  });
  /* 即将到期 / 已过期：页面按分页对象 res.data.records 渲染 */
  var expiringRows = couponRows.slice(0, 12).map(function (r, i) {
    return {
      id: r.id, couponId: 9000 + i, templateId: r.id, name: r.name, phone: '138' + (1000 + i * 37),
      memberName: ['王磊', '李娜', '张强', '陈静', '刘洋'][i % 5],
      couponType: r.couponType, type: r.type, conditionAmount: r.conditionAmount,
      discountAmount: r.discountAmount, discountRate: r.discountRate,
      expireTime: dt(2 + i % 6, 23, 59), expireDays: 2 + i % 6, couponStatus: 1, status: 1
    };
  });
  var expiredRows = couponRows.slice(0, 8).map(function (r, i) {
    return {
      id: r.id, couponId: 9200 + i, templateId: r.id, name: r.name, phone: '139' + (2000 + i * 41),
      memberName: ['赵敏', '周涛', '吴迪', '郑爽'][i % 4],
      couponType: r.couponType, type: r.type, conditionAmount: r.conditionAmount,
      discountAmount: r.discountAmount, discountRate: r.discountRate,
      expireTime: dt(-3 - i, 23, 59), couponStatus: 3, status: 0
    };
  });
  reg('get', /^\/api\/member\/coupon-template\/expiring$/, function (ctx) { return ok(page(expiringRows, ctx.query)); });
  reg('get', /^\/api\/member\/coupon-template\/expired$/, function (ctx) { return ok(page(expiredRows, ctx.query)); });
  reg('get', /^\/api\/member\/coupon-template\/expiring-stats$/, function () {
    return ok({
      totalExpiringCount: expiringRows.length, totalExpiredCount: expiredRows.length,
      totalExpiringAmount: money(expiringRows.length * 8.5), totalExpiredAmount: money(expiredRows.length * 8.5),
      byTemplate: [{ name: '满减券 1', count: 4, amount: 34 }, { name: '折扣券 2', count: 3, amount: 25.5 }]
    });
  });

  /* 会员等级统计 */
  reg('get', /^\/api\/member\/level\/stats$/, function () {
    return ok({ totalLevels: 5, memberTotal: 356, normalCount: 168, silverCount: 112, goldCount: 76 });
  });

  /* 积分明细 */
  var pointsRows = [];
  for (var pt = 0; pt < 22; pt++) {
    pointsRows.push({
      id: 740 + pt,
      memberId: 400 + pt,
      memberName: '会员' + (pt + 1),
      type: pt % 3 === 0 ? 2 : 1,
      points: pt % 3 === 0 ? -(20 + pt) : (30 + pt * 4),
      balance: 600 + pt * 55,
      reason: pt % 3 === 0 ? '积分兑换' : '消费赠送',
      createTime: dt(-(pt % 15), 10 + (pt % 9), 20)
    });
  }
  reg('get', /^\/api\/member\/points\/page$/, function (ctx) { return ok(page(pointsRows, ctx.query)); });
  reg('get', /^\/api\/member\/points\/stats$/, function () {
    return ok({ totalPoints: 186400, totalIssued: 226000, totalUsed: 39600, memberCount: 356 });
  });

  /* 充值记录 */
  var rechargeRows = [];
  for (var rc = 0; rc < 20; rc++) {
    var rcAmt = pick([100, 200, 300, 500, 1000], rc);
    rechargeRows.push({
      id: 750 + rc,
      rechargeNo: 'RC' + day(-rc % 10).replace(/-/g, '') + String(1000 + rc),
      memberId: 400 + rc,
      memberName: '会员' + (rc + 1),
      amount: rcAmt,
      giftAmount: rcAmt >= 500 ? 60 : (rcAmt >= 300 ? 30 : 0),
      paymentMethod: pick(['微信支付', '支付宝', '现金'], rc),
      status: rc < 18 ? 1 : 0,
      createTime: dt(-(rc % 10), 11 + (rc % 8), 40)
    });
  }
  reg('get', /^\/api\/member\/recharge\/page$/, function (ctx) { return ok(page(rechargeRows, ctx.query)); });
  reg('get', /^\/api\/member\/recharge\/stats$/, function () {
    return ok({ totalAmount: 86400, totalCount: 286, totalGift: 6420, todayAmount: 3600 });
  });
  reg('get', /^\/store\/stats$/, function () {
    return ok({
      totalStores: storeRows.length,
      running: storeRows.filter(function (r) { return r.status === 1; }).length,
      paused: 1,
      disabled: 1,
      todayTotalOrders: 486,
      todayTotalAmount: money(18620.4)
    });
  });

  /* ================= 收银 ================= */

  reg('get', /^\/cashier\/statistics$/, function () {
    return ok({
      shiftAmount: money(1862.5),
      orderCount: 42,
      cashAmount: money(320.5),
      wechatAmount: money(1180),
      alipayAmount: money(362),
      totalAmount: money(1862.5),
      closeTime: '',
      payTypeStats: [
        { payType: '微信支付', amount: money(1180), count: 26 },
        { payType: '支付宝', amount: money(362), count: 9 },
        { payType: '现金', amount: money(320.5), count: 7 }
      ]
    });
  });
  reg('get', /^\/cashier\/settlement\/date\/\d{4}-\d{2}-\d{2}$/, function (ctx) {
    var d = ctx.path.split('/').pop();
    return ok({
      id: 700,
      settlementDate: d,
      totalRevenue: 1862.5,
      orderCount: 42,
      refundAmount: 36,
      netIncome: 1826.5,
      totalCost: 782.6,
      grossProfit: 1043.9,
      status: 1
    });
  });

  /* ================= 考勤 ================= */

  reg('get', /^\/api\/attendance\/week-summary$/, function () {
    return ok({ presentDays: 5, absentDays: 1, lateDays: 0, leaveDays: 0, totalHours: 42.5, weekRange: day(-6) + ' ~ ' + day(0) });
  });
  reg('get', /^\/api\/attendance\/today$/, function () {
    return ok({ status: '已签到', statusText: '已签到', clockIn: dt(0, 9, 2), clockOut: '', workHours: 3.5, shiftName: '早班' });
  });
  reg('get', /^\/api\/attendance\/abnormal$/, function (ctx) {
    var rows = [];
    for (var ab = 0; ab < 10; ab++) {
      rows.push({
        id: 3900 + ab,
        employeeId: 2100 + ab,
        employeeName: pick(['演示店长', '前台小王', '后厨老李', '收银小张', '配送小刘'], ab),
        date: day(-(ab % 10)),
        type: pick(['迟到', '早退', '缺卡', '请假'], ab),
        minutes: 5 + ab * 3,
        status: 1,
        remark: ''
      });
    }
    return ok(ctx.query && (ctx.query.current || ctx.query.size) ? page(rows, ctx.query) : rows);
  });
})(window);
