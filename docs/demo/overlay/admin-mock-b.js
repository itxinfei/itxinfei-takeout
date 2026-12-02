/**
 * 心飞外卖演示站 · 后台假数据 B（库存采购 / 成本 / 评价 / 发票 / 提现 / 提成 / 员工）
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

  var materials = [
    { id: 300, name: '鸡腿肉', unit: 'kg', price: 16.5 },
    { id: 301, name: '大米', unit: '袋', price: 58 },
    { id: 302, name: '食用油', unit: '桶', price: 42 },
    { id: 303, name: '青椒', unit: 'kg', price: 6.8 },
    { id: 304, name: '土豆', unit: 'kg', price: 4.2 },
    { id: 305, name: '鸡蛋', unit: '箱', price: 62 },
    { id: 306, name: '面粉', unit: '袋', price: 88 },
    { id: 307, name: '酸菜', unit: 'kg', price: 9.5 },
    { id: 308, name: '牛肉', unit: 'kg', price: 52 },
    { id: 309, name: '可乐糖浆', unit: '箱', price: 96 }
  ];
  var suppliers = ['演示供应商 A', '演示供应商 B', '演示供应商 C', '演示供应商 D'];

  /* ================= 采购单 ================= */

  var purchaseRows = [];
  for (var pu = 0; pu < 18; pu++) {
    var sup = suppliers[pu % suppliers.length];
    var items = [];
    var itemCount = 2 + (pu % 3);
    var total = 0;
    for (var k = 0; k < itemCount; k++) {
      var m = materials[(pu + k) % materials.length];
      var qty = 5 + k * 3;
      var price = m.price;
      total += qty * price;
      items.push({
        id: pu * 10 + k + 1,
        materialId: m.id,
        name: m.name,
        materialName: m.name,
        qty: qty,
        receivedQty: pu < 12 ? qty : qty - 1,
        remainQty: pu < 12 ? 0 : 1,
        unit: m.unit,
        unitPrice: price
      });
    }
    total = money(total);
    purchaseRows.push({
      id: 1300 + pu,
      orderNo: 'PO' + day(-(pu % 20)).replace(/-/g, '') + String(1000 + pu),
      supplierId: 1 + (pu % 4),
      supplierName: sup,
      totalAmount: total,
      amount: total,
      operator: pick(['演示店长', '前台小王', '后厨老李'], pu),
      status: pu < 3 ? 1 : (pu < 12 ? 2 : 3),
      statusText: pu < 3 ? '待审核' : (pu < 12 ? '已入库' : '已关闭'),
      createdTime: dt(-(pu % 20), 9, (pu * 11) % 60),
      remark: pu % 5 === 0 ? '常规补货' : '',
      details: items,
      itemCount: items.length,
      voucherImages: ''
    });
  }
  reg('get', /^\/api\/inventory\/purchase-order\/page$/, function (ctx) { return ok(page(purchaseRows, ctx.query)); });
  reg('get', /^\/api\/inventory\/stats\/purchase-trend$/, function () {
    var dates = [], amounts = [];
    for (var i = 6; i >= 0; i--) {
      dates.push(day(-i).slice(5));
      amounts.push(money(860 + (6 - i) * 210 + (i % 2 ? 120 : 0)));
    }
    return ok({ dates: dates, amounts: amounts, labels: dates, values: amounts });
  });
  reg('get', /^\/api\/inventory\/material\/replenish-suggest$/, function () {
    return materials.map(function (m, i) {
      var stock = 6 + i * 2;
      var suggest = 20 + i * 3;
      return {
        materialId: m.id,
        materialName: m.name,
        name: m.name,
        unit: m.unit,
        stockQty: stock,
        minStock: 20,
        suggestQty: suggest,
        dailyUsage: money(2.4 + i * 0.6),
        estimatedCost: money(suggest * m.price),
        unitPrice: m.price,
        urgency: i < 3 ? 'HIGH' : (i < 6 ? 'MEDIUM' : 'LOW'),
        warningRatio: money(stock / 20)
      };
    });
  });

  /* ================= 盘点单 ================= */

  var checkRows = [];
  for (var ck = 0; ck < 14; ck++) {
    var lines = [];
    var diffTotal = 0;
    for (var c2 = 0; c2 < 3; c2++) {
      var mm = materials[(ck + c2) % materials.length];
      var book = 40 + c2 * 10;
      var actual = book - (ck % 3 === 0 ? 2 : 0) + (ck % 4 === 0 ? 1 : 0);
      var diff = actual - book;
      diffTotal += diff;
      lines.push({
        materialId: mm.id,
        materialName: mm.name,
        name: mm.name,
        unit: mm.unit,
        bookQty: book,
        bookStock: book,
        actualQty: actual,
        actualStock: actual,
        diffQty: diff
      });
    }
    checkRows.push({
      id: 1400 + ck,
      checkNo: 'CK' + day(-(ck % 14)).replace(/-/g, '') + String(1000 + ck),
      createdTime: dt(-(ck % 14), 14, (ck * 7) % 60),
      operator: pick(['后厨老李', '演示店长', '库管小赵'], ck),
      status: ck < 2 ? 1 : 2,
      statusText: ck < 2 ? '盘点中' : '已完成',
      itemCount: lines.length,
      diff: diffTotal,
      diffQty: diffTotal,
      profitLoss: money(diffTotal * 16.5),
      remark: ck % 4 === 0 ? '月度盘点' : '',
      details: lines,
      voucherImages: ''
    });
  }
  reg('get', /^\/api\/inventory\/stock-check\/page$/, function (ctx) { return ok(page(checkRows, ctx.query)); });
  reg('get', /^\/api\/inventory\/stock-check\/stats$/, function () {
    return ok({ total: checkRows.length, checking: 2, finished: 12, profitLossAmount: 1286.4 });
  });

  /* ================= 出入库流水 ================= */

  var recordRows = [];
  for (var rd = 0; rd < 20; rd++) {
    var rm = materials[rd % materials.length];
    var inOut = rd % 3 === 0 ? 'OUT' : 'IN';
    recordRows.push({
      id: 1500 + rd,
      bizId: 'BZ' + String(8000 + rd),
      type: inOut === 'IN' ? 1 : 2,
      typeText: inOut === 'IN' ? '入库' : '出库',
      name: rm.name,
      unit: rm.unit,
      qty: inOut === 'IN' ? 20 + rd : -(5 + rd),
      remark: inOut === 'IN' ? '采购入库' : '后厨领用',
      createTime: dt(-(rd % 12), 10 + (rd % 8), 25),
      createBy: pick(['库管小赵', '后厨老李'], rd),
      voucherImages: ''
    });
  }
  reg('get', /^\/api\/inventory\/stock-record\/page$/, function (ctx) { return ok(page(recordRows, ctx.query)); });

  /* 供应商分页 */
  var supplierRows = [];
  for (var sg = 0; sg < 10; sg++) {
    supplierRows.push({
      id: 1600 + sg,
      name: suppliers[sg % suppliers.length] + (sg >= 4 ? ' ' + (Math.floor(sg / 4) + 1) : ''),
      contact: pick(['张经理', '李经理', '王经理', '赵经理'], sg),
      phone: '1380000' + String(1111 + sg * 111),
      address: '湖北省黄冈市演示区供应路 ' + (sg + 1) + ' 号',
      arrears: money(sg % 3 === 0 ? 1200 + sg * 80 : 0),
      purchaseCount: 6 + sg,
      totalAmount: money(18600 + sg * 2400),
      totalPurchaseAmount: money(18600 + sg * 2400),
      status: sg < 8 ? 1 : 0,
      createTime: dt(-60 + sg * 4, 10),
      licenseImages: ''
    });
  }
  reg('get', /^\/api\/inventory\/supplier\/page$/, function (ctx) { return ok(page(supplierRows, ctx.query)); });

  /* ================= 成本分析 ================= */

  reg('get', /^\/cost\/summary$/, function () {
    return ok({
      totalCost: 26840.5,
      materialCost: 12680.2,
      laborCost: 9680,
      otherCost: 4480.3,
      totalRevenue: 48620,
      grossProfit: 21779.5,
      grossProfitRate: 44.79
    });
  });
  reg('get', /^\/cost\/trend$/, function () {
    var dates = [], materialCosts = [], laborCosts = [], otherCosts = [], totalCosts = [];
    for (var i = 6; i >= 0; i--) {
      dates.push(day(-i).slice(5));
      var mc = money(1680 + (6 - i) * 90), lc = money(1280 + (6 - i) * 40), oc = money(620 + (6 - i) * 25);
      materialCosts.push(mc); laborCosts.push(lc); otherCosts.push(oc);
      totalCosts.push(money(mc + lc + oc));
    }
    return ok({ dates: dates, materialCosts: materialCosts, laborCosts: laborCosts, otherCosts: otherCosts, totalCosts: totalCosts });
  });
  reg('get', /^\/cost\/structure$/, function () {
    return ok({
      structure: [
        { name: '食材成本', value: 12680.2, percentage: 47.2 },
        { name: '人工成本', value: 9680, percentage: 36.1 },
        { name: '能耗成本', value: 2680.3, percentage: 10 },
        { name: '其他成本', value: 1800, percentage: 6.7 }
      ]
    });
  });
  reg('get', /^\/cost\/ranking$/, function () {
    var dishes = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '香辣鸡腿堡', '麻辣香锅', '干锅花菜', '蛋炒饭', '手工水饺', '蒜蓉西兰花', '番茄炒蛋'];
    return ok(dishes.map(function (n, i) {
      return { id: 200 + i, name: n, dishName: n, totalCost: money(1860 - i * 120), cost: money(1860 - i * 120), count: 46 - i * 3 };
    }));
  });
  reg('get', /^\/cost\/alert$/, function () {
    return ok([
      { level: 'critical', levelText: '严重', message: '「酸菜鱼」食材成本率 58%，高于阈值 20 个百分点' },
      { level: 'warning', levelText: '警告', message: '「麻辣香锅」食材成本率 46%，建议核对配料用量' },
      { level: 'info', levelText: '提示', message: '近 7 天食材成本整体上涨 6.2%' },
      { level: 'normal', levelText: '正常', message: '「蛋炒饭」成本率 18%，处于合理区间' }
    ]);
  });
  reg('get', /^\/cost\/dish\/list$/, function () { return ok(costDishRows()); });
  reg('get', /^\/cost\/dish\/ranking$/, function () {
    return costDishRows().slice(0, 10).map(function (r) { return { id: r.id, dishName: r.dishName, name: r.dishName, profitRate: r.profitRate, totalCost: r.totalCost }; });
  });
  function costDishRows() {
    var dishes = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '番茄炒蛋', '香辣鸡腿堡', '麻辣香锅', '干锅花菜', '蒜蓉西兰花', '冰镇酸梅汤', '红糖糍粑', '蛋炒饭', '手工水饺'];
    return dishes.map(function (n, i) {
      var price = [28, 48, 32, 18, 26, 58, 28, 22, 8, 14, 16, 20][i];
      var cost = money(price * (0.28 + (i % 5) * 0.06));
      return {
        id: 200 + i,
        dishId: 200 + i,
        dishName: n,
        name: n,
        price: price,
        totalCost: cost,
        lineCost: cost,
        unitCost: cost,
        hasCost: 1,
        profit: money(price - cost),
        profitRate: money(((price - cost) / price) * 100),
        saleCount: 20 + i * 4
      };
    });
  }

  /* ================= 菜品评价 ================= */

  var evalRows = [];
  for (var ev = 0; ev < 20; ev++) {
    evalRows.push({
      id: 1700 + ev,
      userId: 400 + ev,
      userName: '会员' + (ev + 1),
      dishId: 200 + (ev % 12),
      dishName: pick(['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '麻辣香锅', '冰镇酸梅汤'], ev),
      dishImage: '',
      starRating: ev % 7 === 0 ? 3 : (ev % 3 === 0 ? 4 : 5),
      content: pick(['味道很好，分量足', '配送快，菜品热乎', '口味偏咸，希望改进', '包装整洁，好评', '性价比高，会再点'], ev),
      images: [],
      createTime: dt(-(ev % 15), 12 + (ev % 9), (ev * 7) % 60),
      replyContent: ev < 6 ? '感谢您的评价，欢迎再次光临' : '',
      replyTime: ev < 6 ? dt(-(ev % 15) + 1, 10) : '',
      status: ev < 6 ? 2 : 1,
      anonymous: ev % 5 === 0 ? 1 : 0
    });
  }
  reg('get', /^\/api\/dish-evaluation\/page$/, function (ctx) { return ok(page(evalRows, ctx.query)); });
  reg('get', /^\/api\/dish-evaluation\/stats$/, function () {
    return ok({ total: evalRows.length, replied: 6, pending: 14, avgStar: 4.6, goodRate: 92.5 });
  });

  /* ================= 发票 ================= */

  var invoiceRows = [];
  for (var iv = 0; iv < 16; iv++) {
    invoiceRows.push({
      id: 1800 + iv,
      invoiceNo: 'FP' + day(-(iv % 20)).replace(/-/g, '') + String(1000 + iv),
      orderNo: 'WM' + day(-(iv % 20)).replace(/-/g, '') + String(1000 + iv),
      amount: money(58 + iv * 12),
      type: iv % 3 === 0 ? 1 : 2,
      typeText: iv % 3 === 0 ? '电子普票' : '电子专票',
      applyTime: dt(-(iv % 20), 11, (iv * 9) % 60),
      issueTime: iv < 12 ? dt(-(iv % 20) + 1, 9) : '',
      status: iv < 12 ? 2 : 1,
      statusText: iv < 12 ? '已开具' : '待开具',
      invoiceUrl: iv < 12 ? '' : ''
    });
  }
  reg('get', /^\/invoice\/list$/, function () { return ok(invoiceRows); });
  reg('get', /^\/invoice\/stats$/, function () {
    return ok({ total: invoiceRows.length, issued: 12, pending: 4, totalAmount: money(invoiceRows.reduce(function (s, r) { return s + r.amount; }, 0)) });
  });

  /* ================= 提现 ================= */

  var withdrawRows = [];
  for (var wd = 0; wd < 16; wd++) {
    withdrawRows.push({
      id: 1900 + wd,
      applicationNo: 'TX' + day(-(wd % 20)).replace(/-/g, '') + String(1000 + wd),
      amount: money(200 + wd * 60),
      withdrawMethod: pick(['微信', '支付宝', '银行卡'], wd),
      status: wd < 4 ? 1 : (wd < 12 ? 2 : 3),
      statusText: wd < 4 ? '待审核' : (wd < 12 ? '已打款' : '已驳回'),
      applyTime: dt(-(wd % 20), 10, (wd * 7) % 60),
      createTime: dt(-(wd % 20), 10, (wd * 7) % 60),
      remark: wd % 5 === 0 ? '店主申请' : ''
    });
  }
  reg('get', /^\/finance\/withdrawal\/list$/, function () { return ok(withdrawRows); });
  reg('get', /^\/finance\/withdrawal\/statistics$/, function () {
    var paid = 0;
    withdrawRows.forEach(function (r) { if (r.status === 2) { paid += r.amount; } });
    return ok({ totalCount: withdrawRows.length, pendingCount: 4, paidCount: 8, rejectedCount: 4, paidAmount: money(paid) });
  });
  reg('get', /^\/api\/delivery\/rider-withdrawal\/page$/, function (ctx) {
    return ok(page(withdrawRows.filter(function (r) { return r.status === 1; }), ctx.query));
  });

  /* ================= 提成 ================= */

  var commissionRows = [];
  for (var cm = 0; cm < 18; cm++) {
    commissionRows.push({
      id: 2000 + cm,
      employeeId: 1 + cm,
      employeeName: pick(['演示店长', '前台小王', '后厨老李', '收银小张', '配送小刘'], cm),
      commissionType: cm % 3 === 0 ? 1 : 2,
      commissionAmount: money(120 + cm * 36),
      orderCount: 12 + cm * 3,
      amount: money(2360 + cm * 420),
      status: cm < 14 ? 1 : 0,
      statusText: cm < 14 ? '已结算' : '待结算',
      month: day(0).slice(0, 7),
      createTime: dt(-(cm % 10), 9)
    });
  }
  reg('get', /^\/commission\/page$/, function (ctx) { return ok(page(commissionRows, ctx.query)); });
  reg('get', /^\/commission\/summary$/, function () {
    /* 页面把 summary 当数组处理（el-table :data + reduce 统计），按员工给行数据 */
    var agg = {};
    commissionRows.forEach(function (r) {
      if (!agg[r.employeeName]) { agg[r.employeeName] = { employeeName: r.employeeName, baseAmount: 0, commissionAmount: 0, orderCount: 0 }; }
      agg[r.employeeName].baseAmount += r.amount;
      agg[r.employeeName].commissionAmount += r.commissionAmount;
      agg[r.employeeName].orderCount += r.orderCount;
    });
    return ok(Object.keys(agg).map(function (k, i) {
      var a = agg[k];
      return {
        employeeId: 1 + i,
        employeeName: a.employeeName,
        baseAmount: money(a.baseAmount),
        commissionAmount: money(a.commissionAmount),
        orderCount: a.orderCount,
        commissionRate: 6
      };
    }));
  });

  /* ================= 员工 ================= */

  var employees = [
    { name: '演示店长', position: '店长', dept: '管理部' },
    { name: '前台小王', position: '收银', dept: '前厅' },
    { name: '后厨老李', position: '厨师长', dept: '后厨' },
    { name: '后厨小赵', position: '配菜', dept: '后厨' },
    { name: '收银小张', position: '收银', dept: '前厅' },
    { name: '配送小刘', position: '配送员', dept: '配送部' },
    { name: '服务员小陈', position: '服务员', dept: '前厅' },
    { name: '服务员小周', position: '服务员', dept: '前厅' },
    { name: '洗碗刘姐', position: '杂工', dept: '后厨' },
    { name: '库管小吴', position: '库管', dept: '仓储部' },
    { name: '市场小孙', position: '运营', dept: '市场部' },
    { name: '客服小郑', position: '客服', dept: '客服部' }
  ];
  var employeeRows = employees.map(function (e, i) {
    return {
      id: 2100 + i,
      username: 'staff' + pad(i + 1),
      name: e.name,
      avatar: M.avatar(e.name, i),
      phone: '1350000' + String(1000 + i * 171).slice(-4),
      position: e.position,
      departmentId: 1 + (i % 5),
      departmentName: e.dept,
      jobNumber: 'XF' + pad(i + 1),
      status: i === 11 ? 0 : 1,
      statusText: i === 11 ? '离职' : '在职',
      createTime: dt(-180 + i * 9, 9)
    };
  });
  reg('get', /^\/employee\/page$/, function (ctx) { return ok(page(employeeRows, ctx.query)); });
  reg('get', /^\/employee\/list$/, function () { return ok(employeeRows); });
  reg('get', /^\/employee\/stats$/, function () {
    return ok({
      totalEmployees: employeeRows.length,
      activeEmployees: employeeRows.filter(function (r) { return r.status === 1; }).length,
      disabledEmployees: employeeRows.filter(function (r) { return r.status !== 1; }).length,
      newThisMonth: 2
    });
  });
  reg('get', /^\/employee\/stats$/, function () {
    return ok({ total: employeeRows.length, onJob: 11, leave: 1, newThisMonth: 2 });
  });

  /* ================= 部门 ================= */

  var deptRows = [
    { id: 1, name: '管理部', parentId: 0, code: 'D001', leaderName: '演示店长', sort: 1, status: 1, remark: '门店管理' },
    { id: 2, name: '前厅', parentId: 1, code: 'D002', leaderName: '前台小王', sort: 2, status: 1, remark: '收银与服务' },
    { id: 3, name: '后厨', parentId: 1, code: 'D003', leaderName: '后厨老李', sort: 3, status: 1, remark: '出品与备菜' },
    { id: 4, name: '配送部', parentId: 1, code: 'D004', leaderName: '配送小刘', sort: 4, status: 1, remark: '' },
    { id: 5, name: '客服部', parentId: 1, code: 'D005', leaderName: '客服小郑', sort: 5, status: 0, remark: '演示停用' }
  ];
  reg('get', /^\/sys\/department\/list$/, function () { return ok(deptRows); });
  reg('get', /^\/sys\/department\/page$/, function (ctx) { return ok(page(deptRows, ctx.query)); });
  reg('get', /^\/sys\/department\/stats$/, function () {
    return ok({ total: deptRows.length, enabled: 4, employees: employeeRows.length });
  });
  /* ================= 营业报表各 Tab ================= */

  reg('get', /^\/report\/enhanced\/sales\/weekly$/, function () {
    var weeklyData = [];
    for (var w = 5; w >= 0; w--) {
      var rev = 22600 - w * 1240;
      weeklyData.push({
        weekStart: day(-w * 7 - 6),
        date: day(-w * 7 - 6),
        revenue: money(rev),
        orderCount: 640 - w * 26,
        completedCount: 612 - w * 24,
        refundCount: 6 + w
      });
    }
    return ok({ weeklyData: weeklyData, dailyData: weeklyData, monthlyData: weeklyData });
  });

  reg('get', /^\/api\/report\/dish-ranking$/, function () {
    var dishes = ['招牌黄焖鸡', '酸菜鱼', '宫保鸡丁', '香辣鸡腿堡', '麻辣香锅', '干锅花菜', '蛋炒饭', '手工水饺', '蒜蓉西兰花', '番茄炒蛋'];
    return ok(dishes.map(function (n, i) {
      return {
        dishId: 200 + i,
        dishName: n,
        name: n,
        saleCount: 186 - i * 14,
        salesAmount: money(1860 - i * 150),
        avgPrice: pick([28, 48, 32, 26, 58], i),
        rank: i + 1
      };
    }));
  });
  reg('get', /^\/report\/enhanced\/sales\/dish-ranking$/, function () {
    return ok([]);
  });

  reg('get', /^\/api\/report\/time-slot$/, function () {
    var slots = ['早市(6-10)', '午市(10-14)', '下午茶(14-17)', '晚市(17-21)', '夜市(21-6)'];
    return ok(slots.map(function (s, i) {
      var cnt = [86, 168, 42, 152, 58][i];
      return {
        slotName: s,
        slot: s,
        orderCount: cnt,
        revenue: money(cnt * 36.5),
        avgAmount: 36.5,
        dishCount: 12 + i * 3,
        percent: money(cnt / 486 * 100)
      };
    }));
  });
  reg('get', /^\/api\/report\/time-slot\/heatmap$/, function () {
    var data = [];
    for (var d = 0; d < 7; d++) {
      for (var s = 0; s < 5; s++) {
        data.push({ dayIdx: d, slotIdx: s, value: 8 + ((d + 1) * (s + 2)) % 26 });
      }
    }
    return ok({ data: data, maxVal: 33, days: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] });
  });

  reg('get', /^\/api\/report\/payment$/, function () {
    return ok({
      wechat: { count: 186, amount: money(6820.5) },
      alipay: { count: 96, amount: money(3520) },
      balance: { count: 42, amount: money(1480.6) },
      other: { count: 18, amount: money(620) }
    });
  });
  reg('get', /^\/api\/report\/payment\/trend$/, function () {
    var dates = [], wechat = [], alipay = [], balance = [], other = [];
    for (var i = 6; i >= 0; i--) {
      dates.push(day(-i).slice(5));
      wechat.push(money(820 + (6 - i) * 42));
      alipay.push(money(420 + (6 - i) * 26));
      balance.push(money(180 + (6 - i) * 12));
      other.push(money(60 + (6 - i) * 6));
    }
    return ok({ dates: dates, wechat: wechat, alipay: alipay, balance: balance, other: other });
  });
  reg('get', /^\/api\/report\/dish-trend$/, function () {
    var dates = [];
    for (var i = 6; i >= 0; i--) dates.push(day(-i).slice(5));
    return ok({
      dates: dates,
      series: [
        { name: '招牌黄焖鸡', data: [42, 38, 46, 51, 44, 58, 62] },
        { name: '酸菜鱼', data: [30, 34, 28, 36, 41, 39, 44] },
        { name: '宫保鸡丁', data: [26, 22, 30, 28, 33, 31, 36] }
      ]
    });
  });

  reg('get', /^\/api\/payment\/refund\/stats$/, function () {
    return ok({
      refundAmount: 386.4, refundCount: 12, refundRate: 2.4,
      totalAmount: 15620.5, totalOrders: 486,
      reasons: [
        { reason: '菜品口味不符', count: 5, amount: money(168) },
        { reason: '配送超时', count: 4, amount: money(126) },
        { reason: '少送漏送', count: 3, amount: money(92.4) }
      ]
    });
  });
})(window);
