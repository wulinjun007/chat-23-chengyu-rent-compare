(function () {
  var C = window.RentCore, $ = function (s) { return document.querySelector(s); }, KEY = "chat23-listings";
  var SAMPLE = [
    { city: "成都", area: "高新石羊/桂溪", estate: "示例小区 A", rooms: 1, sqm: 42, rent: 2000, type: "个人", metro: 8, deco: "精装", people: 1, source: "示例", date: "2026-12-10" },
    { city: "成都", area: "高新石羊/桂溪", estate: "示例小区 B", rooms: 1, sqm: 45, rent: 2050, type: "个人", metro: 12, deco: "精装", people: 2, source: "示例", date: "2026-12-12" },
    { city: "成都", area: "高新石羊/桂溪", estate: "示例小区 C", rooms: 1, sqm: 40, rent: 2600, type: "个人", metro: 5, deco: "精装", people: 1, source: "示例", date: "2026-11-02" },
    { city: "成都", area: "高新石羊/桂溪", estate: "示例公寓 D", rooms: 1, sqm: 30, rent: 1850, type: "集中式", metro: 3, deco: "精装", people: 1, source: "示例", date: "2026-12-14" },
    { city: "重庆", area: "江北/观音桥", estate: "示例小区 E", rooms: 2, sqm: 70, rent: 2300, type: "个人", metro: 10, deco: "简装", people: 3, source: "示例", date: "2026-12-08" },
    { city: "重庆", area: "江北/观音桥", estate: "示例小区 F", rooms: 2, sqm: 76, rent: 2500, type: "个人", metro: 6, deco: "精装", people: 2, source: "示例", date: "2026-12-11" },
    { city: "重庆", area: "江北/观音桥", estate: "示例小区 G", rooms: 2, sqm: 68, rent: 1500, type: "个人", metro: 15, deco: "简装", people: 2, source: "示例", date: "2026-12-15" },
    { city: "成都", area: "锦江春熙路/锦官驿", estate: "示例小区 H", rooms: 1, sqm: 12, rent: 1100, type: "个人", metro: 4, deco: "简装", people: 3, source: "示例", date: "2026-12-01" }
  ];
  var list = []; try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { list = []; }
  var disc = { "个人": C.DISCOUNT["个人"].def, "集中式": C.DISCOUNT["集中式"].def, "保租房": 0 }, rule = Object.assign({}, C.RULE), sel = null;
  function uid() { return "L" + Date.now().toString(36) + Math.floor(Math.random() * 1e4); }
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  function save() { localStorage.setItem(KEY, JSON.stringify(list)); }
  function fmt(n, d) { return n == null ? "—" : Number(n).toFixed(d == null ? 0 : d); }
  function render() {
    var res = C.analyze(list, { disc: disc, rule: rule });
    $("#cnt").textContent = list.length + " 套";
    $("#rows").innerHTML = list.length ? list.map(function (l, i) { var r = res[i];
      var bar = r.dev == null ? '<span class="na">—</span>' : '<span class="dim ' + (r.dev > rule.devPct ? "hi" : r.dev < -rule.devPct ? "lo" : "") + '"><i style="--w:' + Math.min(50, Math.abs(r.dev)) + '%;--d:' + (r.dev < 0 ? -1 : 1) + '"></i><b>' + (r.dev > 0 ? "+" : "") + r.dev + "%</b></span>";
      return '<tr data-id="' + l.id + '"' + (sel === l.id ? ' class="sel"' : "") + '><td>' + esc(l.city) + "·" + esc(l.area) + "<small>" + esc(l.estate || "") + " · " + esc(l.type) + "</small></td><td>" + esc(l.rooms) + " 室 " + esc(l.sqm) + "㎡</td><td class=n>" + esc(l.rent) + '</td><td class=n>' + fmt(r.unit, 2) + "</td><td class=n>" + fmt(r.deal) + '</td><td>' + bar + '<small>同类 ' + r.peers + " 套 · 中位 " + fmt(r.median, 2) + "</small></td><td>" + (r.flags.length ? '<ul class="fl">' + r.flags.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : '<span class="ok">无</span>') + '</td><td class=n>' + r.checked + "/" + r.total + (r.problems ? ' <b class="bad">' + r.problems + " 问题</b>" : "") + '</td><td><button type="button" class="lnk" data-act="check">核验</button><button type="button" class="lnk" data-act="del" aria-label="删除这套">删除</button></td></tr>';
    }).join("") : "";
    $("#empty").hidden = list.length > 0;
    renderCheck(); save();
  }
  function renderCheck() {
    if (!list.some(function (x) { return x.id === sel; })) sel = list.length ? list[0].id : null;
    var l = list.find(function (x) { return x.id === sel; }), box = $("#chk");
    if (!l) { box.innerHTML = '<p class="none">在表里点「核验」，逐项记录公开资料确认不了的信息。</p>'; return; }
    l.checks = l.checks || {};
    box.innerHTML = "<h4>" + esc(l.city + "·" + l.area + " " + (l.estate || "") + " " + l.sqm + "㎡") + "</h4>" + C.CHECKS.map(function (c, i) { var v = l.checks[i] || "";
      return '<div class="ck"><span class="cg">' + c[0] + "</span><span class=ct>" + c[1] + '</span><span class="seg" role="group" aria-label="' + esc(c[1]) + '">' + [["", "待核验"], ["ok", "已确认"], ["bad", "有问题"]].map(function (o) { return '<button type="button" data-i="' + i + '" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + o[1] + "</button>"; }).join("") + "</span></div>"; }).join("") +
      '<p class="hint">这些只能靠实地看房（分时段）、合同核验、多中介询价或邻居反馈确认。来源：用户 Grok 对话，未独立核验；成都新规一项已核对原文（2026-08-15 起施行）。</p>';
  }
  $("#chk").addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (!b) return; var l = list.find(function (x) { return x.id === sel; }); l.checks[b.dataset.i] = b.dataset.v; render(); });
  $("#rows").addEventListener("click", function (e) { var b = e.target.closest("button[data-act]"); if (!b) return; var id = b.closest("tr").dataset.id;
    if (b.dataset.act === "del") { list = list.filter(function (x) { return x.id !== id; }); if (sel === id) sel = null; }
    else { sel = id; } render(); if (b.dataset.act === "check") $("#chk").scrollIntoView({ block: "nearest" }); });
  $("#form").addEventListener("submit", function (e) { e.preventDefault(); var f = new FormData(e.target), o = { id: uid() };
    C.COLS.forEach(function (c) { o[c] = (f.get(c) || "").toString().trim(); });
    if (!o.area || !(parseFloat(o.sqm) > 0) || !(parseFloat(o.rent) > 0)) { $("#formMsg").textContent = "区域、面积、挂牌月租必填，面积和租金要大于 0。"; return; }
    list.push(o); $("#formMsg").textContent = "已加入。"; e.target.reset(); $("#fdate").value = new Date().toISOString().slice(0, 10); render(); });
  $("#fdate").value = new Date().toISOString().slice(0, 10);
  $("#sample").addEventListener("click", function () { SAMPLE.forEach(function (s) { list.push(Object.assign({ id: uid() }, s)); }); render(); });
  $("#clear").addEventListener("click", function () { if (!list.length) return; list = []; sel = null; render(); });
  function dl(name, text) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 300); }
  $("#exp").addEventListener("click", function () { dl("同类房源对照.csv", C.toCSV(list, C.analyze(list, { disc: disc, rule: rule }))); });
  $("#impBtn").addEventListener("click", function () { var got = C.parseCSV($("#impText").value); got.forEach(function (o) { o.id = uid(); list.push(o); }); $("#impMsg").textContent = "导入 " + got.length + " 套。"; render(); });
  $("#impFile").addEventListener("change", function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { $("#impText").value = t; }); });
  [["d1", "个人"], ["d2", "集中式"], ["d3", "保租房"]].forEach(function (p) { var el = $("#" + p[0]); el.value = disc[p[1]]; el.addEventListener("input", function () { var v = parseFloat(el.value); disc[p[1]] = isFinite(v) && v >= 0 && v < 50 ? v : 0; render(); }); });
  [["r1", "sameAreaPct"], ["r2", "devPct"], ["r3", "staleDays"]].forEach(function (p) { var el = $("#" + p[0]); el.value = rule[p[1]]; el.addEventListener("input", function () { var v = parseFloat(el.value); if (isFinite(v) && v > 0) { rule[p[1]] = v; render(); } }); });
  $("#bench").innerHTML = C.BENCH.map(function (b) { return "<li><b>" + b.city + "·" + b.area + "</b> " + (b.lo === b.hi ? b.lo : b.lo + "–" + b.hi) + " " + b.unit + '<small class="' + (b.verified ? "v" : "") + '">' + esc(b.src) + "</small></li>"; }).join("") +
    Object.keys(C.DISCOUNT).map(function (k) { return "<li><b>让价·" + k + "</b> 默认 " + C.DISCOUNT[k].def + '%<small class="' + (/^已核对|已核对/.test(C.DISCOUNT[k].note) ? "v" : "") + '">' + esc(C.DISCOUNT[k].note) + "</small></li>"; }).join("");
  render();
})();
