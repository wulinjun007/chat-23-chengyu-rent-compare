// 成渝同类房源对照：基准、让价估算、同类分组、核验清单（无依赖，浏览器与 Node 通用）
(function (root) {
  var CHAT = "来源：用户 Grok 对话，未独立核验";
  // 基准：verified=true 的已对照公开原文（2026-12-17 检索）
  var BENCH = [
    { id: "cd-gx", city: "成都", area: "高新石羊/桂溪", kind: "住宅", lo: 44, hi: 46.6, unit: "元/㎡·月", src: CHAT, verified: false },
    { id: "cd-jj", city: "成都", area: "锦江春熙路/锦官驿", kind: "住宅", lo: 43.8, hi: 45.3, unit: "元/㎡·月", src: CHAT, verified: false },
    { id: "cd-apt", city: "成都", area: "全市集中式公寓", kind: "集中式", lo: 60.07, hi: 60.07, unit: "元/㎡·月", src: "已核对：克而瑞长租《2026年三季度成都租赁市场研判报告》季均租金 60.07 元/㎡·月", verified: true },
    { id: "cq-jb", city: "重庆", area: "江北/观音桥", kind: "住宅", lo: 30, hi: 38, unit: "元/㎡·月", src: CHAT, verified: false },
    { id: "cq-all", city: "重庆", area: "全市住宅", kind: "住宅", lo: 23, hi: 24, unit: "元/㎡·月", src: CHAT, verified: false }
  ];
  // 让价（挂牌→成交）默认值
  var DISCOUNT = {
    "个人": { def: 2.65, note: "已核对：克而瑞 2026Q3 成都个人房源挂牌套均 2398.01 元/月、成交 2334.58 元/月，复算让价 63.43 元 = 2.65%。对话写「2–6%」、模型默认 6%，6% 是区间上沿" },
    "集中式": { def: 7.5, note: "对话说季节性促销约 5–10%，取中值 7.5%，建议值，" + CHAT },
    "保租房": { def: 0, note: "保租房按官方定价，不按挂牌议价；成都规定租金不超过同地段同品质市场租金的 90%（已核对《成都市保障性租赁住房运营管理办法》，2026-01 印发）" }
  };
  var CHECKS = [
    ["房屋状态", "装修实际损耗（照片可能修过）"], ["房屋状态", "隔音、漏水、电路老化"], ["房屋状态", "家具家电是否真的能用"],
    ["成交条款", "实际成交价"], ["成交条款", "押金、中介费、服务费"], ["成交条款", "免租期"],
    ["房东与运营", "个人还是机构，信用如何"], ["房东与运营", "维修响应速度"], ["房东与运营", "产权与备案是否合规"],
    ["微观环境", "噪音源（施工、交通）"], ["微观环境", "物业实际服务与费用"], ["微观环境", "空置周期变化"],
    ["成都新规", "单间不超过 2 人、人均使用面积不低于 4.5㎡"]
  ];
  var RULE = { sameAreaPct: 20, devPct: 15, staleDays: 30 }; // 建议值
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : null; }
  function unitPrice(l) { var a = num(l.sqm), r = num(l.rent); return a && r && a > 0 ? Math.round(r / a * 100) / 100 : null; }
  function dealRent(l, disc) { var r = num(l.rent); if (r == null) return null; var d = disc && disc[l.type] != null ? disc[l.type] : (DISCOUNT[l.type] ? DISCOUNT[l.type].def : 0); return Math.round(r * (1 - d / 100)); }
  function median(a) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2 * 100) / 100; }
  function days(a, b) { var x = Date.parse(a), y = Date.parse(b); return isFinite(x) && isFinite(y) ? Math.floor((y - x) / 864e5) : null; }
  function peers(l, all, rule) {
    rule = rule || RULE; var a = num(l.sqm);
    return all.filter(function (o) { if (o === l || o.id === l.id) return false; var b = num(o.sqm); return o.city === l.city && o.area === l.area && String(o.rooms) === String(l.rooms) && a && b && Math.abs(b - a) / a * 100 <= rule.sameAreaPct; });
  }
  function bench(l) { for (var i = 0; i < BENCH.length; i++) { var b = BENCH[i]; if (b.city === l.city && l.area && b.area.indexOf(l.area) >= 0) return b; } return null; }
  function analyze(list, opt) {
    opt = opt || {}; var rule = Object.assign({}, RULE, opt.rule || {}), today = opt.today || new Date().toISOString().slice(0, 10);
    return list.map(function (l) {
      var up = unitPrice(l), ps = peers(l, list, rule), pu = ps.map(unitPrice).filter(function (x) { return x != null; });
      var med = median(pu), dev = up != null && med ? Math.round((up - med) / med * 1000) / 10 : null, flags = [];
      if (up == null) flags.push("缺面积或租金");
      if (pu.length < 2) flags.push("同类样本不足 2 套，偏离仅供参考");
      if (dev != null && dev > rule.devPct) flags.push("比同类中位单价高 " + dev + "%");
      if (dev != null && dev < -rule.devPct) flags.push("比同类中位单价低 " + Math.abs(dev) + "%，先核实房况");
      var age = days(l.date, today); if (age == null) flags.push("缺采集日期"); else if (age > rule.staleDays) flags.push("数据已 " + age + " 天，需更新");
      var rooms = num(l.rooms), ppl = num(l.people), a = num(l.sqm);
      if (l.city === "成都" && ppl) { if (rooms && ppl > rooms * 2) flags.push("住人数超过每间 2 人上限"); if (a && a / ppl < 4.5) flags.push("人均面积不足 4.5㎡（按总面积粗算，需按单间使用面积核验）"); }
      var b = bench(l), bdev = null;
      if (b && up != null) { var mid = (b.lo + b.hi) / 2; bdev = Math.round((up - mid) / mid * 1000) / 10; }
      var ck = l.checks || {}, done = CHECKS.filter(function (c, i) { return ck[i] === "ok"; }).length, bad = CHECKS.filter(function (c, i) { return ck[i] === "bad"; }).length;
      return { id: l.id, unit: up, deal: dealRent(l, opt.disc), peers: pu.length, median: med, dev: dev, bench: b, benchDev: bdev, flags: flags, checked: done, problems: bad, total: CHECKS.length };
    });
  }
  var COLS = ["city", "area", "estate", "rooms", "sqm", "rent", "type", "metro", "deco", "people", "source", "date"];
  var HEAD = ["城市", "区域", "小区", "室数", "面积㎡", "挂牌月租", "房源类型", "地铁步行分钟", "装修", "计划住人数", "来源", "采集日期"];
  function esc(v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(list, res) {
    var rows = [HEAD.concat(["单价元/㎡·月", "估算成交月租", "同类样本数", "同类中位单价", "偏离%", "提示"])];
    list.forEach(function (l, i) { var r = res[i]; rows.push(COLS.map(function (c) { return l[c]; }).concat([r.unit, r.deal, r.peers, r.median, r.dev, r.flags.join("；")])); });
    return "\ufeff" + rows.map(function (r) { return r.map(esc).join(","); }).join("\n") + "\n";
  }
  function parseCSV(text) {
    text = String(text || "").replace(/^\ufeff/, ""); var rows = [], row = [], f = "", q = false;
    for (var i = 0; i < text.length; i++) { var c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; } else f += c; }
    if (f || row.length) { row.push(f); rows.push(row); }
    if (!rows.length) return [];
    var h = rows[0].map(function (x) { return x.trim(); });
    return rows.slice(1).filter(function (r) { return r.some(function (x) { return x.trim(); }); }).map(function (r, k) {
      var o = { id: "imp" + k }; HEAD.forEach(function (name, j) { var at = h.indexOf(name); if (at >= 0) o[COLS[j]] = (r[at] || "").trim(); }); return o; });
  }
  var api = { BENCH: BENCH, DISCOUNT: DISCOUNT, CHECKS: CHECKS, RULE: RULE, unitPrice: unitPrice, dealRent: dealRent, median: median, peers: peers, analyze: analyze, toCSV: toCSV, parseCSV: parseCSV, COLS: COLS, HEAD: HEAD };
  if (typeof module !== "undefined") module.exports = api; else root.RentCore = api;
})(this);
