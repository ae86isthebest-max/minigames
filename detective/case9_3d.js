/* =========================================================
   第 9 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case9_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 第 1 天是晚上（只有旅館），第 2 天整天大霧，第 3 天霧散了一點；窗外都是一片白（ART2D.view.fog）
   - 旅館一間房間一種樣子：大廳暖木色、走廊白牆竹簾、「松」檜木、「竹」黑石板、屋後泥巴地、倉庫鐵架、客房榻榻米、卡拉 OK 紫色
   - 監視器片段、真相重現也用同一批房間：k.o.clip＝場景名字，k.o.set＝當時的樣子
   - 浴池、布簾、熱水器、竹子、霧這些在 style3d/inn3.js
   ========================================================= */
(() => {
  const EP9 = typeof CASES !== "undefined" && CASES.find(c => c.id === "fog");
  if (!EP9 || !EP9.world || !EP9.world.inn || !EP9.world.inn.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, Y1 = 17.5;
  const room = (id, build, loc) => E3.room(`fog:${loc || "inn"}:${id}`, { key: o => (o.phase || 0) + (o.clip ? "c" : "") + (o.set || ""), build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o); return k.done(build(k, o.phase || 0) || {}); } });
  const FOGW = ph => ART2D.view[ph ? "fog" : "fognight"];      // 窗外：白天一片白、晚上灰藍色
  const ceil = (k, x, z, q, c) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0, c });      // 天花板上的燈：看不到燈具，只有光
  const C3 = (toy, paper, _) => ({ toy: "=" + toy, paper: "=" + paper, _ });      // 每種畫風自己的深色
  const memo = ART2D.memo;
  // 平放的一張紙；貼在牆上的一張紙；便條（t＝幾行字）
  const sheet = (k, x, y, z, ry, w, d, draw, c) => k.at(x, y, z, ry, () => { k.use("plain"); k.box(0, 0, 0, w, .24, d, c || "#fffdf6", { r: .05, seg: 1 }); if (draw) k.pic(0, .27, 0, w - .4, d - .4, draw, { lay: 1 }); });
  const pinned = (k, x, y, w, h, draw, rz, z) => k.tilt(x, y, z || .5, 0, 0, rz || 0, () => { k.use("plain"); k.box(0, 0, 0, w, h, .4, "#fffdf6", { r: .1, seg: 1 }); k.pic(0, .5, .26, w - 1, h - 1, draw); k.ball(0, h - 1, .5, .7, .7, .5, k.c("#e0503f"), { a: 9, b: 7 }); });
  const sticky = (k, x, y, z, w, h, t, c, rz, ry) => k.tilt(x, y, z, ry || 0, 0, rz || 0, () => { k.use("plain"); k.box(0, 0, 0, w, h, .3, k.c(c || "#ffe98a"), { r: .1, seg: 1 }); k.pic(0, .2, .18, w - .4, h - .4, memo(t, c || "#ffe98a"), { k: 18 }); });
  const rows = (g, L0, x, y, dy, u, c) => L0.forEach((t, i) => T(g, t, x, y + i * dy, u, Array.isArray(c) ? c[i] : c, { a: "left" }));      // 左邊對齊的幾行字
  const scrib = (g, x, y, w, n, dy, c) => { for (let i = 0; i < n; i++) R(g, x, y + i * dy, w * (1 - (i * 37 % 10) * .045), dy * .34, c || "#9aa4b8"); };      // 看不清楚的幾行小字
  const doormat = (k, x, z, w, d, c) => { k.use("rug"); k.box(x, 0, z, w, .7, d, k.c(c), { r: .3, seg: 1 }); k.box(x, .7, z, w - 3, .12, d - 3, k.c(c, .22), { r: .1, seg: 1 }); };
  // 木頭招牌：深色木板、淺色的字
  const woodsign = (k, x, y, z, w, h, t, o = {}) => k.at(x, y, z, 0, () => { k.use("wood"); k.box(0, 0, .9, w, h, 1.8, k.c(o.c || "#6d4128"), { r: k.v(1.2, .5) }); if (o.edge !== 0) k.box(0, .9, 1.2, w - 2.4, h - 1.8, 1.4, k.c(o.c || "#6d4128", .12), { r: k.v(.8, .3) }); k.pic(0, 1.2, 1.96, w - 3, h - 2.4, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, t, a / 2, b * .54, Math.min(b * .92, a * .96 / [...t].length), o.tc || "#f7e0a4", { b: 900 }); }, { cut: 1, k: 12 }); });
  // 沾泥巴的拖鞋腳印：pts＝[[x, z, 腳尖朝哪（度）, 多淡（0～1）]…]，floor＝地板的顏色（越淡越接近它）
  const slipPrints = (k, pts, c, floor, y) => { k.use("noline"); pts.forEach(([x, z, a, u]) => { const q = mix(k.c(c), k.c(floor), Math.min(.92, u || 0)); k.at(x, y || .08, z, a, () => { k.ball(0, 0, 1.7, 1.7, .1, 2.5, q, { a: 16, b: 5 }); k.ball(0, 0, -1.9, 1.45, .1, 1.8, q, { a: 14, b: 5 }); [-1, .4, 1.8].forEach(e => k.box(0, .06, e, 2, .06, .5, mix(q, k.c(floor), .45), { r: 0, seg: 1 })); }); }); };
  // 牆上的毛巾桿：y＝桿子多高，list＝每一條的顏色
  const towels = (k, x, y, w, list) => { k.use("wood"); [-1, 1].forEach(s => k.box(x + s * (w / 2 - .6), y - 1.4, 1.6, 1.8, 2.8, 3.2, "wood2", { r: .5 })); k.rod([x - w / 2, y, 2.8], [x + w / 2, y, 2.8], .6, "wood2"); const u = (w - 4) / list.length; list.forEach((c, i) => { const X = x - w / 2 + 2 + u * (i + .5); k.use("fabric"); k.pad(X, y - 13, 3.3, u - 2, 13.8, 1.5, k.c(c), { e1: .4, e2: .16 }); [3, 5.4].forEach(e => k.box(X, y - 13 + e, 4, u - 2.6, .8, .4, sh(k.c(c), -.12), { r: .1, seg: 1 })); }); };
  // 證物牌（勘察過的位置）
  const tag = (k, x, y, z, n, s) => k.at(x, y, z, 0, () => F.marker(k, { n }), s || .8);

  /* =========================================================
     雲靄山莊
     ========================================================= */
  const DK = "#5d3a26", OAK = "#9a6440", HINOKI = "#e0b678", CREAM = "#f0e0bc";

  /* ---------- 大廳・櫃台：暖暖的木頭，一整面大窗，窗外什麼都看不到 ---------- */
  // 走廊監視器現在的畫面：兩扇掛著布簾的門、盡頭的後門
  const CORRCAM = (g, w, h) => { R(g, 0, 0, w, h, "#7f8a86"); P(g, [[0, h * .1], [w * .78, h * .26], [w * .78, h * .62], [0, h * .86]], "#b9b49c"); P(g, [[0, h * .86], [w * .78, h * .62], [w, h * .7], [w, h], [0, h]], "#8a7352"); P(g, [[w * .78, h * .26], [w, h * .2], [w, h * .7], [w * .78, h * .62]], "#9b967f"); [[.16, "#3f7a52"], [.5, "#2f4a86"]].forEach(([x, c], i) => { const y = h * (.24 + i * .05), e = h * (.5 - i * .1); R(g, w * x, y, w * .13, e, "#8a5f3c"); R(g, w * x, y, w * .13, e * .36, c); }); R(g, w * .84, h * .3, w * .1, h * .36, "#566068"); T(g, "湯屋走廊", w * .04, h * .11, h * .12, "#f4f8fa", { a: "left", b: 800 }); O(g, w * .93, h * .11, h * .045, "#ff5a4a"); };
  room("ilobby", (k, ph) => {
    k.room({ h: 68, wall: { c: CREAM, base: DK, crown: DK, dado: { h: 14, c: OAK, kind: "board", rail: DK } }, floor: { kind: "plank", c: "#a8704a", c2: "#96603e" }, win: [{ x: 56, y: 19, w: 84, h: 35, nx: 3, frame: DK, view: FOGW(ph) }], holes: [[227, 255, 0, 58]], gap: [[254, 300]], lip: DK, doorH: 48,
      doors: { icorr: { kind: "none", frame: DK, beyond: "#efd9a8", H: 51 }, ikara: { kind: "panel", c: "#7a4a34", frame: DK, beyond: "#8d62c4", H: 47, pane: 1, lit: "#dcaeff" }, iroom: { kind: "skip" } } });
    k.use("wood"); [104, 191].forEach(x => k.box(x, 0, .8, 4, 65, 3, k.c(DK), { r: k.v(.9, .4) })); k.box(147, 60, .8, 90, 3, 2.6, k.c(DK), { r: .5 });
    k.zone("R", () => k.put("noren", 48, 5, { y: 55, w: 44, h: 20, c: "#b8432f", n: 4, t: "湯屋走廊" }));
    // 往二樓的樓梯（在牆後面往上走）
    k.stairsUp({ x0: 227, x1: 255, z1: -1, n: 7, h: 38, dz: 5, c: "#b57a4a", riser: "#8a5a38", rail: 0 }); k.use("wall"); [225, 257].forEach((x, i) => { k.box(x, 0, -5, 1.6, 59, 8, k.c(i ? "#e6d2a8" : "#d8c294"), { r: .1, seg: 1 }); k.box(x, 0, -14, 1.6, 52, 10, k.c(i ? "#e6d2a8" : "#d8c294"), { r: .1, seg: 1 }); k.box(x, 0, -28, 1.6, 38, 18, k.c(i ? "#e6d2a8" : "#d8c294"), { r: .1, seg: 1 }); }); k.use("wood"); [225.4, 256.6].forEach(x => k.box(x, 0, .6, 3, 61, 3.2, k.c(DK), { r: k.v(.9, .4) })); k.box(241, 58.4, .7, 34, 3.2, 3.4, k.c(DK), { r: k.v(.9, .4) }); woodsign(k, 241, 48.6, .8, 24, 7, "▲ 客房", { edge: 0 });
    k.use("plain"); k.pic(274, 50.6, 1.7, 25, 6.4, (g, a, b) => { RR(g, 0, 0, a, b, 1.6, "#5a2f86"); T(g, "卡拉 OK", a / 2, b * .55, b * .7, "#ffd9fb", { b: 900 }); }, { lit: 1 });
    // 「雲靄山莊」木匾、紙燈籠、鑰匙板、月曆
    woodsign(k, 147, 43, 0, 66, 14, "雲 靄 山 莊"); [111, 183].forEach(x => { k.use("wood"); k.rod([x, 41.6, 0], [x, 41.6, 4.4], .6, DK); k.put("paperLantern", x, 4.4, { y: 41.6, r: 3.4, t: "湯", tc: "#b8432f", wind: 0 }); });
    k.put("keytags", 208.6, 0, { y: 25, names: ["梅", "蘭", "楓", "菊", "松", "竹"], u: 9.6, v: 12.6, gone: [0, 2, 4] }); k.put("calendar", 126, .4, { y: 23, w: 14, h: 17, draw: ART2D.calendar({ m: "7 月", first: 3, days: 31, c: "#4f8a5a" }) }); k.put("tins", 163, 3.6, { y: 24.6, n: 4, u: 6.6, h: 7.4, t: ["高山", "凍頂", "東方", "包種"] }); k.use("wood"); k.box(163, 23, 3.4, 32, 1.6, 7, DK, { r: .4 });
    // 櫃台：木頭直條，一整塊的檯面；右邊下面一格開著的層板，塞著一疊信
    k.blob(172, 28, 104, 34); k.use("wood"); k.box(164.6, 0, 27, 77, 20.4, 17, k.c(OAK), { r: k.v(1.2, .4) }); k.box(216, 0, 27, 4, 20.4, 17, k.c(OAK), { r: k.v(1.2, .4) }); k.box(208, 0, 19.4, 14, 20.4, 2, k.c(OAK, -.3), { r: .1, seg: 1 }); [0, 8.6].forEach(y => k.box(208.6, y, 27, 13, 1.6, 16, k.c(OAK, .06), { r: .3, seg: 1 })); k.box(208.6, 17.2, 27, 13, 3.2, 17, k.c(OAK), { r: .4 }); for (let i = 0; i < 13; i++) k.box(129.6 + i * 5.84, 2, 35.8, 2.6, 16.6, 1.2, k.c(OAK, i % 2 ? .16 : .08), { r: k.v(.7, .3) }); k.box(172, 20, 27, 97, 2.4, 21.4, "#d9a468", { r: k.v(1.1, .5) });
    k.at(208.4, 1.6, 29, -4, () => { ["#f3ead2", "#ffffff", "#e6ecf4", "#fdf4dc", "#ffffff"].forEach((c, i) => k.at((i % 3 - 1) * .5, i * .62, (i % 2) * .5, (i * 37 % 9) - 4, () => { k.use("plain"); k.box(0, 0, 0, 10, .5, 8, c, { r: .1, seg: 1 }); })); sheet(k, 0, 3.2, .4, -3, 10.2, 8, (g, w, h) => { R(g, 0, 0, w, h, "#fff8f0"); R(g, 0, 0, w, h * .2, "#c8382e"); T(g, "農會", w * .5, h * .1, h * .15, "#ffffff", { b: 900 }); T(g, "貸款繳款通知", w / 2, h * .42, h * .19, "#2b2f45", { b: 900 }); T(g, "第三次", w / 2, h * .72, h * .28, "#d2301f", { b: 900 }); }); }); k.mark("d9_loan", 208.4, 11, 36.6);
    // 檯面上：招財貓、總機、湯屋預約表、交班本、走廊監視器
    k.put("luckycat", 136, 26, { y: 22.4, s: 1.08, stuck: 1 }); k.mark("d9_cat", 136, 41, 31); k.put("phone", 152, 25, { y: 22.4, c: "#e8dcc0", ry: 6 }); sheet(k, 161.4, 22.4, 31, 5, 8.6, 9, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "外線紀錄 7/11", w / 2, h * .12, h * .12, "#2f4a86", { b: 900 }); [["19:40", "梅"], ["21:18", "楓"], ["22:30", "楓"]].forEach(([a, b], i) => { T(g, a, w * .1, h * (.34 + i * .22), h * .14, "#3a3f5a", { a: "left" }); T(g, b, w * .52, h * (.34 + i * .22), h * .14, "#3a3f5a", { a: "left" }); R(g, w * .7, h * (.31 + i * .22), w * .2, h * .06, "#9aa4b8"); }); }); k.mark("doc_roomphone", 160, 27, 33);
    k.put("book", 175, 28, { y: 22.4, open: 1, c: "#3f7a52", w: 6.6, d: 8.6, ry: -4 }); k.mark("doc_bath", 175, 27, 31); k.at(189, 22.4, 29, 8, () => { F.book(k, { c: "#a8453f", w: 8.4, d: 10, h: 1.5 }); k.pic(0, 1.56, -1.4, 6.4, 3.2, LINES("#fff6dc", [["交班本", 1, "#3a3040"]]), { lay: 1, k: 18 }); }); k.mark("doc_stafflog", 189, 26, 31); k.put("monitor", 206.4, 25, { y: 22.4, w: 19, h: 12.4, ry: -7, draw: CORRCAM }); k.mark("cctv_corridor", 206.4, 37, 27); k.put("pens", 167, 21, { y: 22.4, c: "#5a8a6a" }); k.put("stool", 176, 9, { h: 11, wood: 1, c: "#c89a62" });
    // 等候區：台式木頭長椅、矮桌（留言本、茶具）、三張藤椅；沙發旁邊一支在充電的手機
    k.put("rug", 74, 51, { w: 106, d: 56, c: "#9a3f33", b: "#e2b45a", kind: "persian" }); k.put("settee", 33, 55, { ry: 90, w: 46, cu: ["#4f7f8c", "#4f7f8c"], c: "#8f5a38" }); k.put("table", 82, 49, { w: 38, d: 17, h: 13, c: "#a8683f", legs: "#7a4a2c" }); k.at(80, 13.2, 50, 8, () => F.book(k, { open: 1, c: "#c8843a", w: 6.4, d: 8.4 })); k.put("pen", 89.4, 52.6, { y: 13.2, c: "#3f6fc0" }); k.put("teaset", 71, 45.6, { y: 13.2, w: 11, s: .8 }); k.mark("o_guestbook", 80, 17.6, 53);
    k.put("table", 32, 17, { w: 15, d: 13, h: 13, round: 1, c: "#a8683f", legs: "#7a4a2c" }); k.at(33, 13.2, 18.4, 14, () => { k.use("plain"); k.box(0, 0, 0, 4.4, .8, 7.6, "#2c3142", { r: .4 }); k.pic(0, .84, 0, 3.7, 6.8, (g, w, h) => { grad(g, 0, 0, w, h, ["#dfe7ea", "#a9b4b8"]); RR(g, w * .22, h * .3, w * .56, h * .44, w * .05, "#c9d2d4"); O(g, w * .6, h * .42, w * .05, "#e8503a"); T(g, "19:52", w / 2, h * .14, h * .11, "#2b2f45", { b: 800 }); }, { lay: 1, lit: 1, k: 20 }); k.tube([[0, .3, -3.8], [-1, .3, -6], [-5, .2, -7]], .3, "#f4f6f8"); }); k.mark("o_kephoto", 33, 17, 20);
    k.put("rattan", 112, 58, { ry: -78, seat: "#4f7f8c" }); k.put("rattan", 149, 86, { ry: 64, seat: "#a8453f" }); k.put("rattan", 181, 86, { ry: -64, seat: "#a8453f" }); k.put("table", 165, 87, { w: 13, d: 12, h: 13, round: 1, c: "#c08a56", legs: "#8a5a38" }); k.put("cup", 165, 87, { y: 13.2, c: "#fffaf0", fill: "#a8742c" });
    // 門口：地墊、鞋櫃、雨傘；右前方一盆大植物
    doormat(k, 277, 89, 40, 13, "#4f7a52"); k.at(277, .9, 89, 0, () => k.pic(0, 0, 0, 30, 7, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, "歡迎光臨", a / 2, b * .54, b * .86, "#f7e9c0", { b: 900 }); }, { lay: 1, cut: 1 })); k.put("shoerack", 304, 9, { w: 26, d: 12, h: 15, c: "#a8683f" }); k.put("umbrellas", 304, 77, {}); k.put("plant", 303, 92, { size: .82, kind: "leaf", pot: "#6d8a94" });
    ceil(k, 70, 52, .85, "#ffe4b4"); ceil(k, 172, 48, .95, "#ffe4b4"); ceil(k, 270, 52, .8, "#ffe0ac");
    return { ...SKY3.lit(ph, "warm"), view: 256, tags: { iroom: [241, 50, 4] }, stand: { doc_bath: [172, 110], o_kephoto: [62, 100], d9_loan: [226, 114] }, poses: [{ at: [38, 112], x: 37, z: 60, up: k.v(3.4, 2), head: 56 }, { at: [112, 120], x: 111, z: 58, head: -58 }, { at: [172, 72], x: 176, z: 10, head: 10, as: "sitNote" }, { at: [150, 150], x: 150, z: 87, head: 48 }, { at: [178, 150], x: 180, z: 87, head: -48, as: "sitText" }] };
  });

  /* ---------- 湯屋走廊：白牆、兩道布簾，盡頭一扇鐵的後門；地上一串泥巴腳印 ---------- */
  const PLANK = "#c0915c", MUDC = C3("#7d5231", "#8a5c3a", "#6d4629");
  const MUDP = [[300, 21, -90], [289, 14, -92], [279, 21, -90], [268, 14, -91], [258, 21, -90], [247, 14, -92], [237, 20, -96], [227, 13, -112], [219, 14, -150]];
  room("icorr", (k, ph) => {
    k.room({ h: 66, wall: { c: "#f3ecd8", base: "#6a4a34", crown: "#6a4a34", dado: { h: 20, c: "#d2a468", kind: "board", rail: "#6a4a34" } }, floor: { kind: "plank", c: PLANK, c2: "#b28450" }, win: [{ x: 156, y: 26, w: 42, h: 27, nx: 2, frame: "#6a4a34", view: FOGW(ph) }], lip: "#6a4a34", doorH: 48,
      doors: { ilobby: { kind: "none", frame: "#6a4a34", beyond: "#e6b878" }, izhu: { kind: "slide", c: "#c08d58", frame: "#6a4a34", beyond: "#8fa08c" }, isong: { kind: "slide", c: "#c08d58", frame: "#6a4a34", beyond: "#dfc08a" }, iback: { kind: "metal", c: "#7f8d8a", frame: "#565f5e", beyond: ph ? "#e9eef0" : "#56657e" }, istore: {} } });
    k.use("wood"); [70, 122, 190, 242].forEach(x => k.box(x, 0, .8, 3.4, 63, 2.6, k.c("#6a4a34"), { r: k.v(.8, .4) }));
    // 兩道布簾：綠色的「竹」、深藍色的「松」
    k.put("noren", 95, 5, { y: 52, w: 33, h: 21, c: "#3f7f55", t: "竹" }); k.put("noren", 215, 5, { y: 52, w: 33, h: 21, c: "#2f4a86", t: "松" });
    // 窗：外面全是霧，窗台上積著水，一條剛擰過的抹布
    k.at(150, 26.2, 5.6, 0, () => F.puddle(k, { w: 20, d: 4.4, c: "#a9cbd8" })); k.at(161, 26.2, 5.8, 0, () => F.puddle(k, { w: 9, d: 3.4, c: "#a9cbd8" })); k.use("fabric"); k.pad(170, 25.8, 5.6, 8, 1.8, 4.4, k.c("#f0b9c4"), { e1: .7, e2: .5 }); k.use("plain"); [[143, 21], [151, 18.6], [158, 22]].forEach(([x, y]) => k.ball(x, y, 1.4, .5, .8, .4, "#bfe0ea", { a: 9, b: 7, mat: "water" })); k.mark("o_corrwin", 158, 32, 7);
    // 拖鞋架：第二層少了一雙
    k.put("sliprack", 34, 8.4, { w: 48, h: 35, d: 14, miss: "1,2", names: ["國榮", "志明", "陳芸", "阿蘭", "小林", "阿吉", "志明", "美雲", "客", "客", "客", "客"], c: "#a8683f" }); k.mark("d9_slip", 40, 25, 17);
    k.put("frame", 275, .4, { y: 27, w: 24, h: 18, c: "#8a5f3c", draw: ART2D.inkland }); k.use("wood"); woodsign(k, 156, 55.6, 0, 60, 7.4, "◀ 大廳　　後門 ▶", { edge: 0, c: "#7a5238" }); k.put("extinguisher", 252, 6, {}); [64, 128, 184, 262].forEach(x => k.put("wallLamp", x, .4, { y: 38, light: { k: 0, s: 34 } }));
    // 後門地墊、從後門走到「松」門口的泥巴拖鞋腳印（越來越淡）
    doormat(k, 306, 28, 12, 30, "#7a6a58"); slipPrints(k, MUDP.map(([x, z, a], i) => [x, z, a, i * .085]), MUDC, PLANK); k.mark("o_backmud", 262, 3, 24);
    k.use("metal"); k.rod([10, 52, 50], [10, 92, 50], .8, "#cfd6de"); k.at(10, 51, 50, 118, () => F.cam(k, { c: "#e4e8ee", turn: 0 }));
    ceil(k, 60, 34, .8, "#ffecc6"); ceil(k, 160, 34, .85, "#ffecc6"); ceil(k, 262, 34, .8, "#ffecc6");
    return { ...SKY3.lit(ph, "warm"), view: 252, stand: { d9_slip: [48, 92], o_corrwin: [158, 82], o_backmud: [250, 102] }, poses: [{ at: [180, 90], x: 196, z: 30, head: -36 }] };
  });

  /* ---------- 湯屋「松」：檜木浴池；木窗被撬開一條縫，霧一直飄進來 ---------- */
  // 泡在浴池裡：身體往後靠、頭歪向一邊（水面以下看不到）
  RIG.ACTS.soak = { t: 2, k: [{ hF: 80, kF: 76, hB: 84, kB: 80, seat: 1, lean: -17, sF: 20, eF: 22, oF: 16, sB: 12, eB: 26, oB: 14, hx: -4, hz: 21, es: 1 }] };
  // 被白漆封死、又被撬開的小木窗：左扇還黏著，右扇開著一條縫；漆裂得一段一段的。side：1＝從裡面看、-1＝從外面看
  const ajar = (k, x, y, z, w, h, o = {}) => { const c = k.c(o.c || "#a8845a"), W = "#ffffff", q = K.rng(8), L = w / 2 - 1.2, sash = (m, b) => { k.use(k.film ? "wood" : "plain"); k.box(m, 0, 0, L, 2, 1.6, b, { r: .3 }); k.box(m, h - 2, 0, L, 2, 1.6, b, { r: .3 }); [-1, 1].forEach(s => k.box(m + s * (L / 2 - 1), 0, 0, 2, h, 1.6, b, { r: .3 })); k.box(m, 2, 0, L - 4, h - 4, .4, "#cfe2ea", { r: .05, seg: 1, mat: "glass" }); };
    k.at(x, y, z, 0, () => { k.at(-w / 2, 0, 0, 0, () => sash(L / 2, c)); k.at(w / 2, 0, .4, o.a ?? 30, () => { sash(-L / 2, c); k.use("noline"); [[2, 3.4], [7.6, 2.2], [11.6, 4], [17.4, 2.4]].forEach(([b, e]) => b + e < h && k.box(-L + .3, b, .3, .9, e, 1.5, W, { r: .1, seg: 1 })); });
      k.use("noline"); const edge = (len, whole, f) => { let p = 0; while (p < len - .6){ const e = Math.min(len - p, whole ? 5 + q() * 6 : 1.2 + q() * 3.6); f(p, e, .8 + q() * 1.1); p += e + (whole ? .25 : .7 + q() * 2.2); } }, dab = (x, y, a, b) => k.box(x, y, 0, a, b, 3.2, W, { r: .1, seg: 1 });
      [[-w / 2, 1], [0, 0]].forEach(([x0, whole]) => { edge(w / 2, whole, (p, e, t) => dab(x0 + p + e / 2, h - .5, e, t)); edge(w / 2, whole, (p, e, t) => dab(x0 + p + e / 2, .4 - t, e, t)); }); edge(h, 1, (p, e, t) => dab(-w / 2 - .1, p, t, e)); edge(h, 0, (p, e, t) => dab(w / 2 + .1, p, t, e)); }); };
  const HINO = C3("#f0cb8e", "#ecd09c", "#dfb981"), HIN2 = C3("#e6bb78", "#e3c188", "#d3a96e"), BEAM = "#8a5f3c";
  room("isong", (k, ph) => {
    const CLIP = k.o.clip, CUT = k.o.set || "";
    k.room({ h: 66, wall: { c: HINO, pat: "board", pc: C3("#ebc382", "#e7c890", "#d8b076"), base: BEAM, crown: BEAM, dado: { h: 26, c: HIN2, kind: "board", rail: BEAM } }, floor: { kind: "stone", c: C3("#9ba8a6", "#a3afac", "#848f8d") }, win: [{ x: 47, y: 27, w: 32, h: 21, nx: 1, frame: BEAM, view: FOGW(ph), glass: 0 }], lip: BEAM, gap: [[96, 128]] });
    k.use("wood"); [82, 194].forEach(x => k.box(x, 0, .8, 4, 63, 3, k.c(BEAM), { r: k.v(.9, .4) }));
    ajar(k, 47, 27, 1.6, 31, 21); k.mark("ev_window", 47, 39, 6); k.put("fogbank", 0, 0, { a: .62, drift: 3, seed: 4, list: [[50, 22, 7, 24, 15], [60, 16, 13, 26, 13], [40, 12, 11, 20, 11]] });
    // 木匾、毛巾架、不會轉的排風扇（開關上貼著便條）
    k.use("wood"); k.tilt(125, 40, .6, 0, 0, 0, () => { k.box(0, 0, 0, 20, 20, 1.8, k.c("#7a5238"), { r: k.v(1.4, .6) }); k.pic(0, 1.4, 1.02, 17, 17, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, "松", a / 2, b * .54, b * .86, "#f7e0a4", { b: 900 }); }, { cut: 1 }); }); towels(k, 125, 36, 26, ["#ffffff", "#bfe0ea"]);
    k.put("exhaustfan", 164, .4, { y: 36, w: 23, sky: ph ? "#c9d2d6" : "#3d4a5e", on: () => 0 }); k.put("switch", 183, .5, { y: 27 }); sticky(k, 183, 32.6, 1.1, 14, 11, ["故障待修", "7/5　志明"], "#ffe98a", -4); k.mark("ev_fan", 180, 45, 4);
    // 檜木浴池；靠牆一條木頭台子，上面一個托盤（清酒、倒下的杯子）
    k.use("wood"); k.box(120, 0, 5, 124, 13.6, 9.6, k.c(HIN2), { r: k.v(.9, .4) }); k.box(120, 13, 5, 126, 2, 10.4, k.c(HINO), { r: k.v(.8, .4) }); k.put("hinokitub", 120, 36, { w: 124, d: 52, c: HINO, steam: CLIP || CUT ? o => o.steam ?? .8 : 0 });
    k.put("bamboospout", 74, 4, { h: 27, reach: 12, to: 12.6, run: CLIP || CUT ? o => o.run ?? 1 : () => 0 }); if (!CUT){ k.at(129, 15, 5.4, 0, () => F.saketray(k, { y: 1 }), .84); k.mark("o_sake", 129, 24, 8); }
    k.put("washstool", 20, 57, { ry: 12 }); k.put("woodpail", 200, 54, {}); k.at(206, 0, 41, -20, () => F.washstool(k, {}));
    // 門後的告示（貼在門邊的木板上，紙很新）
    k.near(() => k.put("standsign", 148, 82, { w: 30, h: 13, y: 3, t: ["泡湯請勿超過 40 分鐘", "飲酒後請勿泡湯"] })); k.mark("d9_sign", 148, 12, 86);
    if (ph && !CLIP && !CUT) tag(k, 166, 15, 60, 1); if (!ph && !CLIP && !CUT){ tag(k, 180, 15, 58, 1); } if (!CLIP && !CUT) tag(k, 62, 0, 70, 2, .9); if (!ph) k.mark("ev_body", 158, 24, 32);
    ceil(k, 70, 40, .85, "#ffe6ba"); ceil(k, 168, 40, .9, "#ffe6ba");
    const luo = { ...EP9.looks.luoB, blush: 1, bruise: "brow" };
    return { ...SKY3.lit(ph, "warm"), view: 238, stand: { ev_body: [192, 114], ev_fan: [168, 131], o_sake: [118, 131], d9_sign: [122, 136] }, poses: CLIP || CUT ? [] : [{ at: [40, 96], x: 38, z: 42, head: 44 }, { at: [196, 94], x: 200, z: 26, head: -62 }],
      people: () => ph || CLIP || CUT ? [] : [{ id: "luo9", L: luo, x: 158, y: 22 + k.wall, up: -3.6, act: "soak", dir: "down", face: 1 }] };
  });

  /* ---------- 湯屋「竹」：黑石板、綠竹牆、石頭砌的浴池 ---------- */
  const BAMB = C3("#9cc068", "#a4c47a", "#86a858"), SLATE = C3("#6f7f7e", "#7a8886", "#56625f");
  room("izhu", (k, ph) => {
    const CLIP = k.o.clip, CUT = k.o.set || "";
    k.room({ h: 66, wall: { c: BAMB, pat: "board", pc: C3("#8fb45c", "#98b96e", "#789a4c"), pw: 6, base: "#3f4a46", crown: "#4d6a3c", dado: { h: 27, c: SLATE, kind: "tile", rail: "#4d6a3c" } }, floor: { kind: "check", c: C3("#64726f", "#707d7a", "#4e5956"), c2: C3("#5b6966", "#677471", "#475250"), size: 19 }, lip: "#4d6a3c", gap: [[96, 128]] });
    // 封起來的竹格窗
    k.use("wood"); k.box(47, 28, .8, 36, 24, 1.6, k.c("#4d6a3c"), { r: k.v(.8, .4) }); k.pic(47, 30, 1.7, 31, 20, FOGW(ph)); k.use("plain"); for (let i = 0; i < 7; i++) k.rod([33.4 + i * 4.54, 29.6, 2.6], [33.4 + i * 4.54, 50.4, 2.6], .95, k.c("#c9c06a", (i % 3 - 1) * .08), { seg: 10 }); [35, 45].forEach(y => k.rod([31, y, 3.4], [63, y, 3.4], .8, k.c("#a9a04e"), { seg: 10 }));
    k.use("wood"); k.box(104, 42, .8, 22, 20, 2, k.c("#3f5a34"), { r: k.v(1.4, .6) }); k.pic(104, 43.4, 1.92, 18, 17, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, "竹", a / 2, b * .54, b * .88, "#eef4c8", { b: 900 }); }, { cut: 1 });
    // 掛鉤：一條忘了拿走的登山毛巾，繡著「柯」
    k.use("wood"); k.box(163, 47, .8, 44, 3.2, 1.6, k.c("#6a4a34"), { r: .6 }); [147, 158, 169, 180].forEach(x => { k.use("metal"); k.rod([x, 48.4, 1.6], [x, 47.6, 4.4], .5, "#d5dce4"); k.ball(x, 47.8, 4.6, .8, .8, .8, "#d5dce4", { a: 10, b: 7 }); }); k.use("fabric"); k.pad(169, 26, 4, 11, 21.6, 2, k.c("#f07a2e"), { e1: .4, e2: .18 }); [29, 43].forEach(y => k.box(169, y, 4.9, 10.6, 1.3, .5, "#fff3dc", { r: .1, seg: 1 })); k.pic(169, 32, 5.12, 8.4, 9, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, "柯", a / 2, b * .54, b * .9, "#fff6e4", { b: 900 }); }, { cut: 1, k: 14 }); k.mark("d9_towel", 169, 40, 7);
    // 石頭砌的浴池、竹管、木桶
    k.put("stonetub", 114, 35, { w: 118, d: 50, c: C3("#a7b0ac", "#aeb6b1", "#8b948f"), steam: CLIP || CUT ? o => o.steam ?? .8 : () => .45 }); k.put("bamboospout", 72, 3, { h: 28, reach: 13, to: 12.6, run: () => 1 }); k.put("washstool", 20, 57, { ry: 8, c: "#c9d28a" }); k.put("woodpail", 22, 24, { water: 1 });
    // 右後面那個牆角（後面就是熱水器）：磁磚縫裡一條細細的黑線
    k.use("noline"); for (let i = 0; i < 9; i++) k.box(212.4 + Math.sin(i * 2.1) * .22, 2.6 + i * 2.7, .95, .5 + (i * 5 % 3) * .16, 2.5, .5, "=#1d1c20", { r: .1, seg: 1 }); [[209.4, 9.2, 5.4], [214.8, 18, 4.2]].forEach(([x, y, w]) => k.box(x, y, .95, w, .5, .4, "=#2a2930", { r: .1, seg: 1 })); k.pic(212.4, 1, 1.2, 20, 28, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.scale(w / h, 1); const q = g.createRadialGradient(h / 2, h * .5, 1, h / 2, h * .5, h * .5); q.addColorStop(0, "rgba(30,28,32,.42)"); q.addColorStop(1, "rgba(30,28,32,0)"); g.fillStyle = q; g.fillRect(0, 0, h, h); g.restore(); }, { cut: 1 }); k.mark("o_wall2", 212, 22, 4);
    // 右前方的角落：剛刷過的一塊，泡沫、刷子、水桶
    if (!CUT){ k.at(192, 0, 57, 0, () => F.puddle(k, { w: 34, d: 24, c: "#c6dcd8" })); const q = K.rng(4); k.use("noline"); for (let i = 0; i < 16; i++){ const r = .7 + q() * 1.5; k.ball(180 + q() * 26, r * .5, 47 + q() * 18, r, r * .8, r, "#fbffff", { a: 10, b: 7 }); } k.at(186, 0, 62, 26, () => { k.use("wood"); k.box(0, 1.6, 0, 13, 2.2, 5, k.c("#d9a45e"), { r: .7 }); k.use("plain"); k.box(0, 0, 0, 12, 1.8, 4.2, "#ffe9b0", { r: .3, seg: 1 }); }); k.put("bucket", 208, 66, { c: "blue", fill: "#d9f0f2" }); k.at(212, 0, 44, 0, () => { k.use("plain"); k.box(0, 0, 0, 6, 10, 4, k.c("#4aa06a"), { r: .9 }); k.turn(0, 10, 0, [[1.4, 0], [1.4, 2.4], [0, 2.5]], "#f2f5f8", { seg: 14 }); k.pic(0, 2, 2.06, 4.8, 6, LINES("#ffffff", [["消毒水", 1, "#2f7a4a"]])); }); } k.mark("o_zhu", 194, 5, 58);
    ceil(k, 70, 40, .8, "#f4f3d8"); ceil(k, 170, 40, .85, "#f4f3d8");
    return { ...SKY3.lit(ph, "cool"), view: 238, stand: { o_wall2: [194, 74], d9_towel: [180, 80], o_zhu: [174, 128] }, poses: CLIP || CUT ? [] : [{ at: [150, 126], x: 150, z: 71 }] };
  });

  /* ---------- 屋後・熱水器：泥巴地、濃得看不見竹林的霧 ---------- */
  const MUDG = n => n ? C3("#8d6648", "#94704f", "#75543c") : C3("#b58356", "#b88b60", "#987048");
  room("iback", (k, ph) => {
    const CLIP = k.o.clip, CUT = k.o.set || "", n = SKY3.dark(ph), MUD = MUDG(n), HAZE = n ? "#8fa0bd" : "#f6f9fa", thin = ph === 2 ? .62 : 1, far = c => mix(k.c(c), HAZE, n ? .34 : .5 * thin);
    k.outdoor({ z0: 0, h: 78, out: 90, far: FOGW(ph), fz: -30, fh: 120 }); k.floor({ kind: "dirt", c: MUD, x0: -110, x1: 430, z0: 0, z1: 170, slab: 0 });
    k.wallRun({ a: -110, b: 430, h: 86, c: C3("#ecdfc2", "#eadfc8", "#d6c8aa"), base: "#5a4838", crown: 0, dado: { h: 26, c: "#94684a", kind: "board", rail: "#5f4330" }, open: [[30, 56, 0, 47], [107, 139, 27, 48]] });
    k.doorway(30, 56, 47, { kind: "metal", c: "#7f8d8a", frame: "#565f5e", hinge: "r", beyond: "#e6b878" }, "icorr"); k.at(152, 86, 0, 0, () => F.eaves(k, { w: 540 }));
    // 「松」的窗戶（從外面看）：窗下的泥巴地上一片白漆屑、一支沾白漆的螺絲起子
    k.pic(123, 20, -9, 46, 34, (g, w, h) => grad(g, 0, 0, w, h, ["#f7dca4", "#e6b878"]), { lit: 1 }); k.use("wood"); [[107, 1], [139, 1]].forEach(([x]) => k.box(x, 25, .6, 2.6, 25, 3.4, k.c("#8a5f3c"), { r: .6 })); [25, 48].forEach(y => k.box(123, y, .6, 35, 2.4, 3.6, k.c("#8a5f3c"), { r: .6 })); k.at(123, 27.4, .4, 180, () => ajar(k, 0, 0, 0, 29.6, 20.4, { a: k.o.pry !== undefined ? 0 : 30 }));
    if (!CUT){ k.put("flakes", 123, 9, { w: 38, d: 10, n: 34 }); k.put("flatdriver", 134, 14, { paint: 1, a: -14 }); k.mark("o_chips", 123, 4, 11); }
    // 熱水器：排氣口周圍燻黑一片；牆上一排新的螺絲孔、膠帶撕掉的痕跡
    if (!CUT){ k.put("sootmark", 209, 0, { y: 17, w: 54, h: 46, z: .5 }); k.put("tapemark", 212, 0, { y: 2, w: 58, h: 58 }); k.put("plasticscrap", 181, 1, { y: 45 }); }
    k.put("outheater", 211, 0, { w: 30, h: 38, d: 13, lift: 14, on: CLIP || CUT ? o => o.heat !== 0 : 0 }); if (!CUT) sticky(k, 190.6, 21, .7, 9.4, 8, ["7/4 15:20", "重新開機"], "#fff6cf", 3);
    k.mark("doc_heater", 208, 27, 15).mark("ev_wall", 241, 45, 2).mark("o_label", 224.6, 27, 13);
    // 後門口的拖鞋；從後門走到熱水器、再走回來的腳印
    if (!CUT){ k.put("flipflops", 68, 9, { name: "志明", mud: 1, flake: 1, gap: 3.1, step: 1.2 }); k.mark("ev_zmshoes", 68, 6, 12); const go = [[52, 13, 74], [64, 21, 84], [78, 25, 88], [92, 24, 90], [106, 28, 88], [120, 25, 90], [134, 29, 90], [148, 26, 92], [162, 30, 96], [176, 27, 108], [188, 24, 130]], back = [[182, 34, -92], [168, 38, -90], [154, 35, -90], [140, 39, -92], [126, 36, -92], [112, 40, -94], [98, 35, -98], [84, 36, -104], [70, 29, -112], [58, 24, -122]]; slipPrints(k, go.concat(back).map(([x, z, a], i) => [x, z, a, .3 + (i % 3) * .1]), C3("#7d5438", "#85603f", "#5f4430"), MUD); }
    k.put("bucket", 158, 50, { c: "blue", hd: 1 }); k.put("logs", 284, 20, { n: 4, w: 30 }); k.put("logs", 290, 40, { n: 3, w: 24 }); k.put("barrel", 262, 8, { c: "#5a7f96", r: 6, h: 14 }); k.put("broom", 88, 1.4, { c: "#e0b04a", rz: 6 });
    [66, 154].forEach(x => k.put("wallLamp", x, 1, { y: 55, on: () => n, light: { k: 0, s: 46 } })); if (n){ k.light(66, 52, 14, { c: "#ffdf9f", s: 0, k: 1, dz: 6 }); k.light(178, 58, 22, { c: "#ffdf9f", s: 0, k: 1.15, dz: 8 }); }
    // 竹林：只看得到最近的幾枝，後面全是白的
    [[-18, 34, 40, 5], [-34, 64, 44, 9], [342, 30, 40, 7], [352, 62, 48, 12]].forEach(([x, z, w, q]) => k.put("bamboo", x, z, { n: 6, h: 78, w, d: 22, seed: q, wind: 0, c: far("#7fa04c"), lf: far("#5f9a4c") })); k.near(() => { [[20, 76, 3], [66, 82, 5], [112, 77, 8], [160, 83, 4], [206, 77, 6], [252, 82, 9], [300, 76, 2]].forEach(([x, z, q], i) => k.put("bamboograss", x, z, { w: 44, d: 13, h: 11 + (i % 3) * 2, seed: q, c: far("#5f9a50") })); });
    const A = (n ? .5 : .78) * thin; k.near(() => k.put("fogbank", 0, 0, { a: A, c: HAZE, drift: 4, seed: 3, list: [[-10, 2, 92, 150, 26], [100, 0, 96, 170, 24], [214, 2, 93, 170, 26], [330, 0, 95, 150, 26]] })); k.put("fogbank", 0, 0, { a: A * .8, c: HAZE, drift: 6, seed: 9, list: [[-8, 0, 60, 80, 60], [328, 0, 58, 90, 62], [-30, 0, 26, 90, 70], [350, 0, 24, 90, 70]] }); k.put("fogbank", 0, 0, { a: A * .34, c: HAZE, drift: 9, seed: 21, list: [[80, 30, 6, 120, 40], [270, 34, 5, 110, 40], [170, 1, 54, 150, 15]] });
    k.mark("o_fogback", 214, 17, 74).mark("d9_bamboo", 34, 20, 70);
    const L0 = SKY3.light(ph); return { ...L0, ...(n ? { nightL: { ...L0.nightL, k: .62, h: .72, env: .46 } } : { dayL: { k: .62, h: 1.24, key: "#f4f7fa", sky: "#f0f5f8", env: 1.05 } }), view: 246, edge: 98, stand: { doc_heater: [208, 98], ev_wall: [250, 90], o_label: [238, 88], o_chips: [112, 92], ev_zmshoes: [80, 90], d9_bamboo: [54, 114] }, poses: CLIP || CUT ? [] : [{ at: [120, 96], x: 104, z: 27, head: 42 }, { at: [150, 110], x: 166, z: 48, head: 128 }] };
  });

  /* ---------- 倉庫：兩排鐵架、一堆紙箱，最裡面塞著一捲塑膠布 ---------- */
  room("istore", (k, ph) => {
    const S = C3("#7f97a8", "#879dac", "#66798a");
    k.room({ h: 62, wall: { c: C3("#cfc4ac", "#d1c8b4", "#b3a78e"), pat: "siding", base: "#5f5344", crown: "#6d5f4c" }, floor: { kind: "stone", c: C3("#a59c8c", "#aba394", "#8a8172") }, lip: "#6d5f4c", doorH: 46, doors: { icorr: { kind: "panel", c: "#8a5a36", frame: "#5a3f2c", beyond: "#f0d49a" } } });
    // 左邊：浴巾、清酒、備用拖鞋；最上面一塊民國 75 年的舊招牌
    k.put("rack", 48, 8, { w: 80, d: 14, h: 45, n: 3, c: S, b: S, fill: (q, w, h, i) => { if (i === 2) [-26, -9, 8, 25].forEach((x, j) => { q.use("fabric"); [0, 3.2, 6.4, 9.4].forEach((y, e) => q.pad(x, y, 0, 14, 3, 9.6, q.c(["#ffffff", "#cfe6ee", "#ffffff", "#f3dcc0"][(e + j) % 4]), { e1: .5, e2: .24 })); }); else if (i === 1) for (let j = 0; j < 10; j++) q.at(-33 + j * 7.3, 0, (j % 2) * 1.6 - .8, 0, () => { q.use("plain"); q.turn(0, 0, 0, [[0, 0], [2.5, 0], [2.6, .6], [2.6, 6], [1.2, 8.4], [1, 11], [0, 11]], q.c(j % 3 ? "#4f8f6a" : "#e9efe6"), { seg: 16 }); q.box(0, 1.6, 2.5, 3.4, 3.6, .3, "#fff6dc", { r: .1, seg: 1 }); }); else [-29, -14.5, 0, 14.5].forEach((x, j) => { q.at(x, 0, 1, 0, () => F.flipflops(q, { blob: 0, a: 0, gap: 2.6 })); q.at(x, 2.4, 1, 0, () => F.flipflops(q, { blob: 0, a: 0, gap: 2.6 })); }); if (i === 0) q.at(29, 0, 0, 0, () => F.carton(q, { w: 13, d: 10, h: 8 })); } });
    k.tilt(40, 46, 8, 0, -8, 0, () => { k.use("wood"); k.box(0, 0, 0, 62, 13, 2.4, k.c("#7d4f30"), { r: k.v(1.2, .5) }); k.pic(3, .9, 1.3, 50, 11, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, "雲靄旅社", a * .5, b * .54, b * .84, "#ecd9a4", { b: 900 }); }, { cut: 1 }); k.pic(-26.5, 1.4, 1.3, 7, 10, (g, a, b) => { g.clearRect(0, 0, a, b); ["民國", "75年"].forEach((t, i) => T(g, t, a / 2, b * (.3 + i * .4), b * .26, "#d9c08a", { b: 800 })); }, { cut: 1 }); }); k.mark("d9_shelf", 40, 53, 11);
    // 右邊：紙箱；一箱全新的警報器、一本說明書
    k.put("rack", 176, 8, { w: 80, d: 14, h: 45, n: 3, c: S, b: S, fill: (q, w, h, i) => { if (i === 1){ q.use("rough"); q.box(-24, 0, -4.6, 26, 9, .8, "tan", { r: .1, seg: 1 }); q.box(-24, 0, 4.8, 26, 5.4, .8, "tan", { r: .1, seg: 1 }); [-1, 1].forEach(s => q.box(-24 + s * 12.8, 0, 0, .8, 7, 9.6, "tan", { r: .1, seg: 1 })); [-31.6, -24, -16.4].forEach((x, j) => [[-1.6, 1.6], [2.6, 0]].forEach(([z, y]) => q.at(x, y, z, 0, () => F.coalarm(q, { box: 1 }), .78))); q.at(6, 0, 2.4, 0, () => { q.tilt(0, .4, 0, 0, -62, 0, () => { q.use("plain"); q.box(0, 0, 0, 9, 11, 1, "#ffffff", { r: .2, seg: 1 }); q.pic(0, .5, .56, 8, 10, (g, a, b) => { R(g, 0, 0, a, b, "#fdfefe"); R(g, 0, 0, a, b * .3, "#2f6fb4"); T(g, "熱水器", a / 2, b * .1, b * .12, "#ffffff", { b: 900 }); T(g, "安裝說明", a / 2, b * .22, b * .1, "#ffffff", { b: 800 }); scrib(g, a * .12, b * .42, a * .76, 5, b * .1); P(g, [[a, b], [a * .7, b], [a, b * .78]], "#c9d4de"); }); }); }); q.at(26, 0, 0, 3, () => F.carton(q, { w: 20, d: 11, h: 9 })); } else { q.at(-27, 0, 0, 2, () => F.carton(q, { w: 20, d: 11, h: 9 })); q.at(-4, 0, 0, -3, () => F.carton(q, { w: 18, d: 11, h: 8 })); q.at(20, 0, 0, 2, () => F.carton(q, { w: 24, d: 11, h: 9.6 })); } } });
    [[150, 0], [178, 1], [206, 2]].forEach(([x, i]) => k.put("carton", x - 2, 8, { y: 45, w: 19, d: 11, h: 9 - i })); k.mark("o_cobox", 152, 30, 14).mark("o_manual", 182, 25, 14);
    // 最裡面一堆紙箱，後面塞著一捲透明塑膠布、幾根帶著水泥的木條
    k.put("plasticroll", 210, 34, { r: 5.4, w: 37, soot: 1, wet: 1, sticks: 0 }); [[204, 27, 9, 44], [217.4, 28, -4, 40], [200.6, 31, 14, 36]].forEach(([x, z, a, l]) => k.tilt(x, 0, z, 0, -5, a, () => { k.use("wood"); k.box(0, 0, 0, 2.4, l, 1.6, k.c("#cf9f63"), { r: .3 }); k.use("rough"); k.box(0, l * .7, -.8, 3.2, 2.6, 1.3, "#b7b4ac", { r: .5 }); k.use("metal"); k.rod([0, l * .73, .4], [0, l * .73, 2.2], .36, "steel"); })); k.mark("ev_sheet", 210, 27, 41);
    k.put("carton", 184, 40, { w: 27, d: 20, h: 17 }).put("carton", 187, 41, { y: 17, w: 20, d: 15, h: 11 }).put("carton", 209, 56, { w: 24, d: 19, h: 12 }).put("carton", 180, 62, { w: 19, d: 15, h: 10 });
    k.put("mop", 9, 6, { c: "green" }); k.put("bucket", 16, 40, { c: "#5f8fc0" }); k.put("ladder", 13, 60, { ry: 90 }); k.at(112, 57, 34, 0, () => F.tube(k, { w: 44 })); ceil(k, 62, 40, .8, "#f0f4ff"); ceil(k, 168, 40, .85, "#f0f4ff");
    return { ...SKY3.lit(ph, "cool"), view: 236, stand: { ev_sheet: [156, 112], o_cobox: [150, 86], o_manual: [172, 80], d9_shelf: [48, 86] } };
  });
})();
