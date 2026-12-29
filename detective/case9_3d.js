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
  LOOK3.tailor(EP9, { zhiming: "open", zmL: "open" }); EP9.looks.luoB.towel = "#f2f2ea";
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
    k.stairsUp({ x0: 225.8, x1: 256.2, z1: -1, n: 7, h: 38, dz: 5, c: "#b57a4a", riser: "#8a5a38", rail: 0 }); k.use("wall"); [225, 257].forEach((x, i) => { k.box(x, 0, -5, 1.6, 59, 8, k.c(i ? "#e6d2a8" : "#d8c294"), { r: .1, seg: 1 }); k.box(x, 0, -14, 1.6, 52, 10, k.c(i ? "#e6d2a8" : "#d8c294"), { r: .1, seg: 1 }); k.box(x, 0, -28, 1.6, 38, 18, k.c(i ? "#e6d2a8" : "#d8c294"), { r: .1, seg: 1 }); }); k.use("wood"); [225.4, 256.6].forEach(x => k.box(x, 0, .6, 3, 61, 3.2, k.c(DK), { r: k.v(.9, .4) })); k.box(241, 58.4, .7, 34, 3.2, 3.4, k.c(DK), { r: k.v(.9, .4) }); woodsign(k, 241, 48.6, .8, 24, 7, "▲ 客房", { edge: 0 });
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
    k.put("rattan", 112, 58, { ry: -78, seat: "#4f7f8c" }); k.front(() => { k.put("rattan", 149, 86, { ry: 64, seat: "#a8453f" }); k.put("rattan", 181, 86, { ry: -64, seat: "#a8453f" }); k.put("table", 165, 87, { w: 13, d: 12, h: 13, round: 1, c: "#c08a56", legs: "#8a5a38" }); k.put("cup", 165, 87, { y: 13.2, c: "#fffaf0", fill: "#a8742c" }); });
    // 門口：地墊、鞋櫃、雨傘；右前方一盆大植物
    doormat(k, 277, 89, 40, 13, "#4f7a52"); k.at(277, .9, 89, 0, () => k.pic(0, 0, 0, 30, 7, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, "歡迎光臨", a / 2, b * .54, b * .86, "#f7e9c0", { b: 900 }); }, { lay: 1, cut: 1 })); k.put("shoerack", 304, 9, { w: 26, d: 12, h: 15, c: "#a8683f" }); k.put("umbrellas", 304, 77, {}); k.put("plant", 303, 92, { size: .82, kind: "leaf", pot: "#6d8a94" });
    ceil(k, 70, 52, .85, "#ffe4b4"); ceil(k, 172, 48, .95, "#ffe4b4"); ceil(k, 270, 52, .8, "#ffe0ac");
    return { ...SKY3.lit(ph, "warm"), view: 256, tags: { iroom: [241, 50, 4] }, stand: { doc_bath: [172, 110], o_kephoto: [62, 100], d9_loan: [226, 114] }, poses: [{ at: [148, 70], x: 147, z: 12.6, head: 22 }, { at: [38, 112], x: 37, z: 60, up: k.v(3.4, 2), head: 56 }, { at: [112, 120], x: 111, z: 58, head: -58 }, { at: [172, 72], x: 176, z: 10, head: 10, as: "sitNote" }, { at: [150, 150], x: 150, z: 87, head: 48 }, { at: [178, 150], x: 180, z: 87, head: -48, as: "sitText" }] };
  });

  /* ---------- 湯屋走廊：白牆、兩道布簾，盡頭一扇鐵的後門；地上一串泥巴腳印 ---------- */
  const PLANK = "#c0915c", MUDC = C3("#7d5231", "#8a5c3a", "#6d4629");
  const MUDP = [[300, 21, -90], [289, 14, -92], [279, 21, -90], [268, 14, -91], [258, 21, -90], [247, 14, -92], [237, 20, -96], [227, 13, -112], [219, 14, -150]];
  room("icorr", (k, ph) => {
    const CLIP = k.o.clip, CUT = k.o.set || "", TV = CLIP && !CUT;
    k.room({ h: 66, wall: { c: "#f3ecd8", base: "#6a4a34", crown: "#6a4a34", dado: { h: 20, c: "#d2a468", kind: "board", rail: "#6a4a34" } }, floor: { kind: "plank", c: PLANK, c2: "#b28450" }, win: [{ x: 156, y: 26, w: 42, h: 27, nx: 2, frame: "#6a4a34", view: FOGW(ph) }], lip: TV ? 0 : "#6a4a34", doorH: 48,
      doors: { ilobby: { kind: "none", frame: "#6a4a34", beyond: "#e6b878" }, izhu: { kind: "slide", c: "#c08d58", frame: "#6a4a34", beyond: "#8fa08c" }, isong: { kind: "slide", c: "#c08d58", frame: "#6a4a34", beyond: "#dfc08a" }, iback: { kind: "metal", c: "#7f8d8a", frame: "#565f5e", beyond: ph ? "#e9eef0" : "#56657e", view: FOGW(ph) }, istore: {} } });
    k.use("wood"); [70, 122, 190, 242].forEach(x => k.box(x, 0, .8, 3.4, 63, 2.6, k.c("#6a4a34"), { r: k.v(.8, .4) }));
    // 兩道布簾：綠色的「竹」、深藍色的「松」
    k.put("noren", 95, 5, { y: 52, w: 33, h: 21, c: "#3f7f55", t: "竹", push: o => o.push ? o.push[0] : 0 }); k.put("noren", 215, 5, { y: 52, w: 33, h: 21, c: "#2f4a86", t: "松", push: o => o.push ? o.push[1] : 0 });
    // 窗：外面全是霧，窗台上積著水，一條剛擰過的抹布
    k.at(150, 26.2, 5.6, 0, () => F.puddle(k, { w: 20, d: 4.4, c: "#a9cbd8" })); k.at(161, 26.2, 5.8, 0, () => F.puddle(k, { w: 9, d: 3.4, c: "#a9cbd8" })); k.use("fabric"); k.pad(170, 25.8, 5.6, 8, 1.8, 4.4, k.c("#f0b9c4"), { e1: .7, e2: .5 }); k.use("plain"); [[143, 21], [151, 18.6], [158, 22]].forEach(([x, y]) => k.ball(x, y, 1.4, .5, .8, .4, "#bfe0ea", { a: 9, b: 7, mat: "water" })); k.mark("o_corrwin", 158, 32, 7);
    // 拖鞋架：第二層少了一雙
    k.put("sliprack", 34, 8.4, { w: 48, h: 35, d: 14, miss: "1,2", names: ["國榮", "志明", "陳芸", "阿蘭", "小林", "阿吉", "志明", "美雲", "客", "客", "客", "客"], c: "#a8683f" }); k.mark("d9_slip", 40, 25, 17);
    k.put("frame", 275, .4, { y: 27, w: 24, h: 18, c: "#8a5f3c", draw: ART2D.inkland }); k.use("wood"); woodsign(k, 156, 55.6, 0, 60, 7.4, "◀ 大廳　　後門 ▶", { edge: 0, c: "#7a5238" }); k.put("extinguisher", 252, 6, {}); [64, 128, 184, 262].forEach(x => k.put("wallLamp", x, .4, { y: 38, light: { k: 0, s: 34 } }));
    // 後門地墊、從後門走到「松」門口的泥巴拖鞋腳印（越來越淡）；片段裡人走到哪裡（o.mudx），腳印就印到哪裡
    doormat(k, 306, 28, 12, 30, "#7a6a58"); MUDP.forEach(([x, z, a], i) => { const g = k.part(0, 0, 0, () => slipPrints(k, [[x, z, a, i * k.v(.085, .085, .06)]], k.comic ? "#4a2f1c" : MUDC, PLANK), { cast: false }); if (CLIP) k.tick((t, o) => { g.visible = x > (o.mudx ?? 1e4) + 4; }); }); k.mark("o_backmud", 262, 3, 24);
    if (!CLIP){ k.use("metal"); k.rod([10, 52, 50], [10, 92, 50], .8, "#cfd6de"); k.at(10, 51, 50, 118, () => F.cam(k, { c: "#e4e8ee", turn: 0 })); }
    // 前面的牆（監視器從角落往裡面拍，看得到倉庫的門）
    if (TV) k.at(160, 0, k.d, 180, () => { k.wallRun({ a: -170, b: 164, h: 66, t: 6, c: "#f3ecd8", base: "#6a4a34", crown: "#6a4a34", dado: { h: 20, c: "#d2a468", kind: "board", rail: "#6a4a34" }, open: [[-12, 20, 0, 46]] }); k.doorway(-12, 20, 46, { kind: "panel", c: "#8a5a36", frame: "#5a3f2c", beyond: "#5b5346" }, "istore"); [-94, 58].forEach(x => k.put("wallLamp", x, .4, { y: 38, light: { k: 0, s: 34 } })); k.put("frame", -56, .4, { y: 26, w: 30, h: 20, c: "#8a5f3c", draw: ART2D.inkland }); });
    ceil(k, 60, 34, .8, "#ffecc6"); ceil(k, 160, 34, .85, "#ffecc6"); ceil(k, 262, 34, .8, "#ffecc6");
    return { ...SKY3.lit(ph, "warm"), view: 252, stand: { d9_slip: [48, 92], o_corrwin: [158, 82], o_backmud: [250, 102] }, poses: CLIP ? [] : [{ at: [180, 90], x: 196, z: 30, head: -36 }], ...(TV ? { edge: 1e4 } : {}) };
  });

  /* ---------- 湯屋「松」：檜木浴池；木窗被撬開一條縫，霧一直飄進來 ---------- */
  // 泡在浴池裡：身體往後靠、頭歪向一邊（水面以下看不到）
  RIG.ACTS.soak = { t: 2, k: [{ hF: 80, kF: 76, hB: 84, kB: 80, seat: 1, lean: -17, sF: 20, eF: 22, oF: 16, sB: 12, eB: 26, oB: 14, hx: -4, hz: 21, es: 1 }] };
  // 被白漆封死、又被撬開的小木窗：左扇還黏著，右扇開著一條縫；漆裂得一段一段的。shut＝漆還封得好好的；pry(o)＝從封死（0）撬到打開（1）
  const ajar = (k, x, y, z, w, h, o = {}) => { const c = k.c(o.c || "#a8845a"), W = "#ffffff", q = K.rng(8), L = w / 2 - 1.2, sash = (m, b) => { k.use(k.film ? "wood" : "plain"); k.box(m, 0, 0, L, 2, 1.6, b, { r: .3 }); k.box(m, h - 2, 0, L, 2, 1.6, b, { r: .3 }); [-1, 1].forEach(s => k.box(m + s * (L / 2 - 1), 0, 0, 2, h, 1.6, b, { r: .3 })); k.box(m, 2, 0, L - 4, h - 4, .4, "#cfe2ea", { r: .05, seg: 1, mat: "glass" }); };
    k.at(x, y, z, 0, () => { k.at(-w / 2, 0, 0, 0, () => sash(L / 2, c)); const right = () => { sash(-L / 2, c); if (o.shut) return; k.use("noline"); [[2, 3.4], [7.6, 2.2], [11.6, 4], [17.4, 2.4]].forEach(([b, e]) => b + e < h && k.box(-L + .3, b, .3, .9, e, 1.5, W, { r: .1, seg: 1 })); };
      const edge = (len, whole, f) => { let p = 0; while (p < len - .6){ const e = Math.min(len - p, whole ? 5 + q() * 6 : 1.2 + q() * 3.6); f(p, e, .8 + q() * 1.1); p += e + (whole ? .25 : .7 + q() * 2.2); } }, dab = (x, y, a, b) => k.box(x, y, 0, a, b, 3.2, W, { r: .1, seg: 1 });
      // 左扇的漆一直是完整的；右扇的漆有完整和裂開兩種
      const strip = (x0, whole) => { edge(w / 2, whole, (p, e, t) => dab(x0 + p + e / 2, h - .5, e, t)); edge(w / 2, whole, (p, e, t) => dab(x0 + p + e / 2, .4 - t, e, t)); }, paint = whole => { k.use("noline"); strip(0, whole); edge(h, whole, (p, e, t) => dab(w / 2 + .1, p, t, e)); if (whole) edge(h, 1, (p, e, t) => dab(0, p, t, e)); };
      k.use("noline"); strip(-w / 2, 1); edge(h, 1, (p, e, t) => dab(-w / 2 - .1, p, t, e));
      if (o.pry){ const g = k.part(w / 2, 0, .4, right), A = k.part(0, 0, 0, () => paint(1)), B = k.part(0, 0, 0, () => paint(0)); k.tick((t, a) => { const u = o.pry(a); A.visible = u < .3; B.visible = !A.visible; g.rotation.y = Math.max(0, u - .3) / .7 * Math.PI / 6; }); }
      else { k.at(w / 2, 0, .4, o.shut ? 0 : 30, right); paint(o.shut); } }); };
  const HINO = C3("#f0cb8e", "#ecd09c", "#dfb981"), HIN2 = C3("#e6bb78", "#e3c188", "#d3a96e"), BEAM = "#8a5f3c";
  room("isong", (k, ph) => {
    const CLIP = k.o.clip, CUT = k.o.set || "";
    k.room({ h: 66, wall: { c: HINO, pat: "board", pc: C3("#ebc382", "#e7c890", "#d8b076"), base: BEAM, crown: BEAM, dado: { h: 26, c: HIN2, kind: "board", rail: BEAM } }, floor: { kind: "stone", c: C3("#9ba8a6", "#a3afac", "#848f8d") }, win: [{ x: 47, y: 27, w: 32, h: 21, nx: 1, frame: BEAM, view: FOGW(ph), glass: 0 }], lip: BEAM, gap: [[96, 128]] });
    k.use("wood"); [82, 194].forEach(x => k.box(x, 0, .8, 4, 63, 3, k.c(BEAM), { r: k.v(.9, .4) }));
    ajar(k, 47, 27, 1.6, 31, 21, { shut: !!CUT }); k.mark("ev_window", 47, 39, 6); if (!CUT) k.put("fogbank", 0, 0, { a: .62, drift: 3, seed: 4, list: [[50, 22, 7, 24, 15], [60, 16, 13, 26, 13], [40, 12, 11, 20, 11]] });
    // 木匾、毛巾架、不會轉的排風扇（開關上貼著便條）
    k.use("wood"); k.tilt(125, 40, .6, 0, 0, 0, () => { k.box(0, 0, 0, 20, 20, 1.8, k.c("#7a5238"), { r: k.v(1.4, .6) }); k.pic(0, 1.4, 1.02, 17, 17, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, "松", a / 2, b * .54, b * .86, "#f7e0a4", { b: 900 }); }, { cut: 1 }); }); towels(k, 125, 36, 26, ["#ffffff", "#bfe0ea"]);
    k.put("exhaustfan", 164, .4, { y: 36, w: 23, sky: ph ? "#c9d2d6" : "#3d4a5e", on: () => 0 }); k.put("switch", 183, .5, { y: 27 }); sticky(k, 183, 32.6, 1.1, 14, 11, ["故障待修", "7/5　志明"], "#ffe98a", -4); k.mark("ev_fan", 180, 45, 4);
    // 檜木浴池；靠牆一條木頭台子，上面一個托盤（清酒、倒下的杯子）
    k.use("wood"); k.box(120, 0, 5, 124, 13.6, 9.6, k.c(HIN2), { r: k.v(.9, .4) }); k.box(120, 13, 5, 126, 2, 10.4, k.c(HINO), { r: k.v(.8, .4) }); k.put("hinokitub", 120, 36, { w: 124, d: 52, c: HINO, steam: CLIP || CUT ? o => o.steam ?? .8 : 0 });
    k.put("bamboospout", 74, 4, { h: 27, reach: 12, to: 12.6, run: CLIP || CUT ? o => o.run ?? 1 : () => 0 }); k.mark("o_sake", 129, 24, 8); if (!CUT) k.at(129, 15, 5.4, 0, () => F.saketray(k, { y: 1 }), .84);
    else {      // 重現：o.sake 0 還沒拿來、1 酒瓶（杯子在手上）、2 杯子倒了；牆縫裡一直飄出看不見的一氧化碳（畫成灰色）
      const tray = cup => k.part(129, 15, 5.4, () => k.at(0, 0, 0, 0, () => F.saketray(k, { y: 1, cup }), .84)), T1 = tray(0), T2 = tray(); k.tick((t, o) => { T1.visible = o.sake === 1; T2.visible = o.sake === 2; });
      k.put("gasflow", 0, 0, { n: 6, size: .8, v: .06, on: o => o.gas || 0, paths: [[[96, 17, 2], [100, 26, 8], [116, 38, 16], [138, 46, 22], [160, 50, 24]], [[186, 17, 2], [184, 28, 8], [178, 40, 16], [166, 48, 24], [146, 52, 24]], [[142, 40, 2], [146, 44, 8], [152, 50, 14], [150, 56, 22]]] }); }
    k.put("washstool", 20, 57, { ry: 12 }); k.put("woodpail", 200, 54, {}); k.at(206, 0, 41, -20, () => F.washstool(k, {}));
    // 門後的告示（貼在門邊的木板上，紙很新）
    k.near(() => k.put("standsign", 148, 82, { w: 30, h: 13, y: 3, t: ["泡湯請勿超過 40 分鐘", "飲酒後請勿泡湯"] })); k.mark("d9_sign", 148, 12, 86);
    if (ph && !CLIP && !CUT) tag(k, 166, 15, 60, 1); if (!ph && !CLIP && !CUT){ tag(k, 180, 15, 58, 1); } if (!CLIP && !CUT) tag(k, 62, 0, 70, 2, .9); k.mark("ev_body", 158, ph ? 16 : 24, 32);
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
    k.use("noline"); for (let i = 0; i < 9; i++) k.box(212.4 + Math.sin(i * 2.1) * .1, 2.6 + i * 2.7, .95, .5 + (i * 5 % 3) * .14, 2.75, .5, "=#1d1c20", { r: .1, seg: 1 }); k.pic(212.4, 1, 1.2, 20, 28, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.scale(w / h, 1); const q = g.createRadialGradient(h / 2, h * .5, 1, h / 2, h * .5, h * .5); q.addColorStop(0, "rgba(30,28,32,.42)"); q.addColorStop(1, "rgba(30,28,32,0)"); g.fillStyle = q; g.fillRect(0, 0, h, h); g.restore(); }, { cut: 1 }); k.mark("o_wall2", 212, 22, 4);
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
    k.pic(123, 20, -9, 46, 34, (g, w, h) => grad(g, 0, 0, w, h, ["#f7dca4", "#e6b878"]), { lit: 1 }); k.use("wood"); [[107, 1], [139, 1]].forEach(([x]) => k.box(x, 25, .6, 2.6, 25, 3.4, k.c("#8a5f3c"), { r: .6 })); [25, 48].forEach(y => k.box(123, y, .6, 35, 2.4, 3.6, k.c("#8a5f3c"), { r: .6 })); k.at(123, 27.4, .4, 180, () => ajar(k, 0, 0, 0, 29.6, 20.4, { pry: CUT && (o => o.pry || 0) }));
    k.mark("o_chips", 123, 4, 11); if (!CUT){ k.put("flakes", 123, 9, { w: 38, d: 10, n: 34 }); k.put("flatdriver", 134, 14, { paint: 1, a: -14 }); }
    else { const q = K.rng(6), pile = k.part(123, 0, 9, () => F.flakes(k, { w: 38, d: 10, n: 34 }), { cast: false }), bits = Array.from({ length: 18 }, (_, i) => { const x = 109 + q() * 28, y = 27 + (i % 3 ? q() * 20 : 0), z = 3.4 + q() * 3, g = k.part(x, y, z, () => { k.use("noline"); k.box(0, 0, 0, 1 + q() * 1.6, .7 + q() * .9, .24, "#ffffff", { r: .05, seg: 1 }); }, { cast: false }); return [g, y, z, .3 + q() * .5, (q() - .5) * 9]; });
      k.tick((t, o) => { const u = o.pry || 0; pile.visible = u > .62; bits.forEach(([g, y, z, a, spin]) => { const f = Math.min(1, Math.max(0, u - a) / .2); g.visible = f > 0 && f < 1; g.position.y = y * (1 - f * f); g.position.z = z + f * 5; g.rotation.z = f * spin; }); }); }
    // 熱水器：排氣口周圍燻黑一片；牆上一排新的螺絲孔、膠帶撕掉的痕跡
    k.put("sootmark", 209, 0, { y: 17, w: 54, h: 46, z: .5 }); const torn = () => { k.put("tapemark", 212, 0, { y: 2, w: 58, h: 58 }); k.put("plasticscrap", 181, 1, { y: 45 }); };
    if (!CUT) torn(); else { const g = k.part(0, 0, 0, torn, { cast: false }), on = o => (o.shelter ?? 1) > .02; k.tick((t, o) => { g.visible = !on(o); });
      k.at(212, 0, 0, 0, () => F.fogshelter(k, { left: o => o.shelter ?? 1, heap: o => o.heap ?? 1 })); k.put("gasflow", 0, 0, { n: 8, size: .8, v: .09, on: o => o.gas || 0, paths: [[[208, 41, 14], [206, 47, 24], [194, 52, 20], [189, 36, 14], [196, 16, 18], [208, 12, 22]], [[208, 41, 14], [216, 46, 25], [230, 50, 18], [235, 30, 14], [226, 12, 18], [212, 8, 22]], [[208, 41, 14], [210, 50, 26], [214, 54, 14], [200, 54, 8]]] }); }
    k.put("outheater", 211, 0, { w: 30, h: 38, d: 13, lift: 14, on: CLIP || CUT ? o => o.heat !== 0 : 0 }); if (!CUT) sticky(k, 190.6, 21, .7, 9.4, 8, ["7/4 15:20", "重新開機"], "#fff6cf", 3);
    k.mark("doc_heater", 208, 27, 15).mark("ev_wall", 241, 45, 2).mark("o_label", 224.6, 27, 13);
    // 後門口的拖鞋；從後門走到熱水器、再走回來的腳印
    if (!CUT){ k.put("flipflops", 68, 9, { name: "志明", mud: 1, flake: 1, gap: 3.1, step: 1.2 }); k.mark("ev_zmshoes", 68, 6, 12); const go = [[52, 13, 74], [64, 21, 84], [78, 25, 88], [92, 24, 90], [106, 28, 88], [120, 25, 90], [134, 29, 90], [148, 26, 92], [162, 30, 96], [176, 27, 108], [188, 24, 130]], back = [[182, 34, -92], [168, 38, -90], [154, 35, -90], [140, 39, -92], [126, 36, -92], [112, 40, -94], [98, 35, -98], [84, 36, -104], [70, 29, -112], [58, 24, -122]]; slipPrints(k, go.concat(back).map(([x, z, a], i) => [x, z, a, .3 + (i % 3) * .1]), C3("#7d5438", "#85603f", "#5f4430"), MUD); }
    k.put("bucket", 100, 51, { c: "blue", hd: 1 }); k.put("logs", 284, 20, { n: 4, w: 30 }); k.put("logs", 290, 40, { n: 3, w: 24 }); k.put("barrel", 262, 8, { c: "#5a7f96", r: 6, h: 14 }); k.put("broom", 88, 1.4, { c: "#e0b04a", rz: 6 });
    [66, 154].forEach(x => k.put("wallLamp", x, 1, { y: 55, on: () => n, light: { k: 0, s: 46 } })); if (n){ k.light(66, 52, 14, { c: "#ffdf9f", s: 0, k: 1, dz: 6 }); k.light(178, 58, 22, { c: "#ffdf9f", s: 0, k: 1.15, dz: 8 }); }
    // 竹林：只看得到最近的幾枝，後面全是白的
    [[-18, 34, 40, 5], [-34, 64, 44, 9], [342, 30, 40, 7], [352, 62, 48, 12]].forEach(([x, z, w, q]) => k.put("bamboo", x, z, { n: 6, h: 78, w, d: 22, seed: q, wind: 0, c: far("#7fa04c"), lf: far("#5f9a4c") })); [[-26, 80, 7], [20, 76, 3], [66, 82, 5], [112, 77, 8], [160, 83, 4], [206, 77, 6], [252, 82, 9], [300, 76, 2], [346, 81, 11]].forEach(([x, z, q], i) => k.put("bamboograss", x, z, { w: 44, d: 13, h: 11 + (i % 3) * 2, seed: q, c: far("#5f9a50") }));
    const A = (n ? .62 : .9) * thin, mist = (a, drift, seed, list) => k.put("fogbank", 0, 0, { a, c: HAZE, drift, seed, list });
    mist(A, 4, 3, [-40, 50, 140, 230, 320, 380].map((x, i) => [x, -10, 108 - (i % 2) * 3, 170, 50])); mist(A, 5, 14, [-20, 80, 190, 300].map((x, i) => [x, -4, 84 + (i % 2) * 3, 150, 24])); mist(A * .9, 6, 9, [[-16, 0, 62, 90, 74], [336, 0, 60, 96, 76], [-34, 0, 28, 96, 80], [354, 0, 26, 96, 80]]); mist(A * .5, 9, 21, [[60, 28, 7, 170, 52], [268, 36, 6, 170, 48], [10, 0, 30, 140, 36], [306, 0, 34, 140, 38], [160, -2, 56, 210, 24]]); mist(A * .24, 5, 33, [[70, -6, 68, 280, 96], [250, -6, 68, 280, 96]]);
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
    k.put("mop", 9, 6, { c: "green" }); k.put("bucket", 16, 40, { c: "#5f8fc0" }); k.put("ladder", 13, 60, { ry: 90 }); k.at(112, 56, 5, 0, () => F.tube(k, { w: 40 })); ceil(k, 62, 40, .8, "#f0f4ff"); ceil(k, 168, 40, .85, "#f0f4ff");
    return { ...SKY3.lit(ph, "cool"), view: 236, stand: { ev_sheet: [156, 112], o_cobox: [150, 86], o_manual: [172, 80], d9_shelf: [48, 86] } };
  });

  /* ---------- 羅家的客房：榻榻米、兩組被褥、掛軸 ---------- */
  // 公事包：立著，前面一片蓋子、金色的扣；裡面露出一本藍色資料夾
  const briefcase = (k, x, y, z, ry) => k.at(x, y, z, ry || 0, () => { const c = k.c("#7a4a30"); k.use(k.film ? "leather" : "plain"); k.box(0, 0, 0, 15, 10, 4.6, c, { r: k.v(1.4, .7) }); k.box(0, 4.6, .3, 15.4, 5.8, 4.8, sh(c, -.12), { r: k.v(1.3, .6) }); k.tube([[-3, 10, 0], [-3, 12.4, 0], [3, 12.4, 0], [3, 10, 0]], .62, sh(c, -.2)); k.use("plain"); k.box(3.6, 7, -.6, 6.4, 5.4, 1, k.c("#3f78c0"), { r: .3 }); [-4.4, 4.4].forEach(e => k.box(e, 3.8, 2.7, 1.8, 2.2, .7, "gold", { r: .3, mat: "gold" })); });
  room("iroom", (k, ph) => {
    const POST = "#9a6b45", H = [24, 67, 56, 98];
    k.room({ h: 66, wall: { c: C3("#f6e9c8", "#f1e8d0", "#e7d8b6"), base: POST, crown: POST }, floor: { kind: "tatami", c: C3("#cdd088", "#cccf94", "#b7ba78"), c2: "#4f7a52", size: 60 }, floorHoles: [H], win: [{ x: 163, y: 20, w: 48, h: 33, nx: 4, ny: 2, frame: POST, view: FOGW(ph) }], lip: POST, gap: [[24, 56]] });
    k.use("wood"); [66, 130, 196].forEach(x => k.box(x, 0, .8, 3.6, 63, 2.8, k.c(POST), { r: k.v(.9, .4) }));
    k.stairsDown({ x0: H[0], x1: H[2], z0: H[1], z1: H[3], dir: 1, n: 5, depth: 28, c: "#c08a56", wall: "#e2cfa4" }); [H[0] - 1.6, H[2] + 1.6].forEach(x => k.railing({ x0: x, z0: H[1], x1: x, z1: k.d + 2, h: 14, c: POST, hand: "#7a4a2c", post: 0, step: 6, m: "wood" }));
    // 壁龕：掛軸、一瓶花
    k.use("wood"); k.box(98, 0, 6, 58, 3.6, 12, k.c("#7d4f30"), { r: k.v(.9, .4) }); k.put("scroll", 90, .6, { y: 12, w: 19, h: 44, draw: ART2D.inkland }); k.put("vase", 116, 6, { y: 3.6, c: "#5f8f8a", h: 9, f: ["#f2c14e", "#f2c14e", "#ffffff"] });
    // 洗手台：邊上放著一枚婚戒
    k.put("cabinet", 30, 9, { w: 38, d: 15, h: 18, c: "#c08a56", rows: [[1, 2, "d"]], topC: "#f3efe4" }); k.use("tile"); k.turn(22, 18.4, 9.6, [[0, .2], [4.4, .2], [6.6, 3], [7, 3], [5, -.2], [0, -.2]], "#ffffff", { seg: 30 }); k.turn(22, 19.4, 9.6, [[5.2, 0], [0, .1]], "water", { seg: 26, mat: "water" }); k.use("metal"); k.tube([[22, 18.4, 2.4], [22, 25, 2.4], [22, 26, 5], [22, 24.4, 7.6]], .8, "steel"); k.put("mirror", 24, .6, { y: 28, w: 24, h: 26, c: POST }); k.at(41, 18.5, 12, 24, () => { k.use("gold"); k.ring(0, 1.7, 0, 1.6, .42, "gold", { a: 28, b: 8, mat: "gold" }); k.ball(0, 3.5, 0, .72, .72, .72, "#d9f4ff", { a: 10, b: 8, mat: "glass" }); }); k.mark("d9_ring", 41, 23, 13);
    // 兩組被褥；其中一組上面放著一支手機，桌布是他跟柴犬
    k.put("futon", 100, 43, { w: 44, d: 52, c: "#e39aa8" }); k.put("futon", 154, 43, { w: 44, d: 52, c: "#8aa9d8", open: 1 }); k.at(147, 6, 53, 14, () => { k.use("plain"); k.box(0, 0, 0, 6, 1, 10.4, "#2c3142", { r: .6 }); k.pic(0, 1.06, 0, 5.2, 9.4, (g, w, h) => { grad(g, 0, 0, w, h, ["#8fd0ef", "#ffe6b8"]); O(g, w * .32, h * .52, w * .16, "#f0c8a4"); R(g, w * .16, h * .64, w * .34, h * .36, "#e8ecf4"); R(g, w * .18, h * .4, w * .28, h * .07, "#3a3a3a"); O(g, w * .68, h * .66, w * .2, "#e39a4e"); O(g, w * .68, h * .72, w * .12, "#fff3dc"); [[.54, .53], [.82, .53]].forEach(([x, y]) => P(g, [[w * (x - .06), h * (y + .06)], [w * x, h * (y - .05)], [w * (x + .06), h * (y + .06)]], "#c87c34")); [.62, .74].forEach(x => O(g, w * x, h * .64, w * .025, "#2b2430")); O(g, w * .68, h * .7, w * .03, "#2b2430"); T(g, "09:12", w / 2, h * .16, h * .11, "#ffffff", { b: 900 }); }, { lay: 1, lit: 1, k: 22 }); }); k.mark("d9_photo", 147, 11, 54);
    // 床頭小櫃：一盒安眠藥（少了一顆）；矮桌：公事包、手提包、另一個藥袋
    k.put("cabinet", 208, 11, { w: 24, d: 14, h: 13, c: "#8a5a38", rows: [[1, 1, "w"]] }); k.at(203, 13.4, 12, 8, () => F.medbag(k, { w: 9, d: 9, t: ["杜美玲", "安眠藥"] })); k.at(212.6, 13.4, 13, -14, () => { k.use("metal"); k.box(0, 0, 0, 8, .6, 4, "#d5dce4", { r: .3 }); for (let i = 0; i < 10; i++){ const x = -3 + (i % 5) * 1.5, z = i < 5 ? -.95 : .95; if (i === 7) k.box(x, .5, z, 1.1, .24, 1.1, "=#5c6470", { r: .2, seg: 1 }); else k.ball(x, .7, z, .55, .42, .55, "#ffffff", { a: 9, b: 6 }); } }); k.mark("o_pills", 208, 19, 15);
    k.put("table", 224, 48, { w: 54, d: 20, h: 10, c: "#8a5230", legs: "#6d3f24" }); briefcase(k, 207, 10.2, 46, 8); k.mark("o_contract9", 207, 26, 49); k.put("handbag", 226, 46, { y: 10.2, c: "#d8506a", ry: -6 }); k.pic(228, 17, 44.4, 5.6, 5.4, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); scrib(g, w * .1, h * .2, w * .8, 3, h * .22); }); k.mark("o_divorce", 226, 23, 49); k.at(243.4, 10.2, 48, -8, () => F.medbag(k, { w: 9, d: 11, t: ["羅文昌", "降血壓"] })); k.mark("o_bpmeds", 243.4, 15, 51);
    [[198, 66, "#4f7f6a"], [234, 68, "#4f7f6a"]].forEach(([x, z, c]) => k.put("zabuton", x, z, { c })); k.put("zabuton", 106, 82, { c: "#a8453f" }); k.put("suitcase", 246, 13, { c: "#4f6a9a", h: 22 });
    k.at(141, 0, 9, 0, () => { k.blob(0, 0, 15, 14); k.use("wood"); [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([x, z]) => k.box(x, 0, z, 1.2, 19, 1.2, k.c("#6d4630"), { r: .3 })); [0, 17.6].forEach(y => k.box(0, y, 0, 10, 1.4, 10, k.c("#6d4630"), { r: .4 })); k.use("plain"); k.box(0, 1.6, 0, 8, 15.8, 8, "#ffedc0", { r: .3, mat: "glow" }); k.light(0, 12, 3, { c: "#ffdc98", s: 40, a: .3, k: .4, dz: 8 }); });
    ceil(k, 70, 40, .8, "#ffeccc"); ceil(k, 184, 40, .85, "#ffeccc");
    return { ...SKY3.lit(ph, "warm"), view: 250, tags: { ilobby: [40, 4, 84] }, stand: { o_pills: [186, 86], d9_photo: [150, 140], d9_ring: [62, 84], o_contract9: [206, 136], o_divorce: [226, 140], o_bpmeds: [245, 136] }, poses: [{ at: [120, 140], act: "cry", x: 106, z: 83, up: 2.6, head: 24, as: "sitFloor" }, { at: [120, 140], act: "phone", x: 122, z: 80, head: 26 }] };
  });

  /* ---------- 卡拉 OK・餐廳：紫色的燈、會轉的燈球 ---------- */
  // 大螢幕：海邊的風景、一行歌詞（只有音符），一條會往右走的光
  const SONG = (g, w, h) => { grad(g, 0, 0, w, h, ["#2f3f9a", "#c86ab8", "#ffb46a"]); O(g, w * .72, h * .46, h * .13, "#ffe6a0"); ART2D.hill(g, w, h * .62, h, h * .05, w / 6, 0, "#5a4a9a"); R(g, 0, h * .72, w, h * .28, "#3a3a8a"); for (let i = 0; i < 9; i++) R(g, w * (.6 + (i * 37 % 24) / 100), h * (.74 + i * .026), w * .05, h * .01, "#ffe0a0"); R(g, 0, h * .74, w, h * .26, "rgba(20,14,44,.55)"); T(g, "♪　♪　♫　♪　♪　♫　♪", w / 2, h * .87, h * .13, "#ffffff", { b: 900 }); T(g, "愛拚才會贏", w * .04, h * .1, h * .1, "#ffffff", { a: "left", b: 900 }); };
  room("ikara", (k, ph) => {
    const PUR = C3("#6f4fa6", "#7757a4", "#4d3277"), DKP = C3("#46307a", "#4f3a80", "#2d1c4c");
    k.room({ h: 68, wall: { c: PUR, pat: "stripe", pc: C3("#7f5fb6", "#8667b3", "#5a3d88"), pw: 13, base: DKP, crown: "gold", dado: { h: 15, c: DKP, kind: "panel", rail: "gold" } }, floor: { kind: "check", c: C3("#6a4a7e", "#70517f", "#4b335c"), c2: C3("#5a3d70", "#604574", "#3f294f"), size: 19 }, lip: DKP, gap: [[124, 164]] });
    // 大螢幕、小舞台、點歌機（螢幕上貼著一張便條）
    k.use("wood"); k.box(142, 0, 11, 108, 3.6, 21, k.c(C3("#a8763f", "#ad8150", "#7a5230")), { r: k.v(1.2, .5) }); k.box(142, 3, 21.4, 108, 1, 1.2, "gold", { r: .3, mat: "gold" }); k.put("tv", 142, 1.4, { y: 15, w: 88, h: 44, draw: SONG }); const bar = k.part(142, 21.6, 3.4, () => { k.use("plain"); k.box(0, 0, 0, 3, 1.1, .4, "#ffd24a", { r: .2, mat: "glow" }); }, { cast: false }); k.tick(t => { bar.position.x = (t * 9 % 60) - 30; });
    k.at(206, 0, 11, -6, () => { F.karaoke(k, { play: () => ph === 0 ? 1 : 0, draw: LINES("#1d2a63", [["點 歌 紀 錄", .8, "#ffe28a"], ["21:02　21:30", .7, "#ffffff"], ["22:05　22:28", .7, "#ffffff"]]) }); sticky(k, 9, 22.6, 9.4, 14.4, 10, ["錢先生、侯先生", "唱到十點半"], "#ffe98a", -5); }); k.mark("o_kara", 209, 34, 20);
    [96, 188].forEach((x, i) => { k.at(x, 40, 6, 0, () => { k.use("plain"); k.box(0, 0, 0, 10, 18, 9, "=#262230", { r: 1 }); [[5, 3.4], [12.6, 2.4]].forEach(([y, r]) => k.turn(0, y, 4.4, [[r, 0], [r * .8, .5], [0, .2]], "=#4a4458", { rx: 90, seg: 22 })); k.use("metal"); k.rod([0, 9, -4], [0, 9, -6.5], .8, "steel"); }); });
    // 菜單、獎狀
    k.at(43, 18, .5, 0, () => { k.use("wood"); k.box(0, 0, .8, 54, 38, 1.8, k.c("#6d3f28"), { r: k.v(1.2, .5) }); k.pic(0, 1.6, 1.8, 50, 34.6, (g, w, h) => { R(g, 0, 0, w, h, "#2c1f1c"); T(g, "今日菜單", w / 2, h * .12, h * .13, "#ffd98a", { b: 900 }); [["山豬肉炒蒜苗", "280"], ["炸溪蝦", "220"], ["鹽烤溪哥", "240"], ["高麗菜", "150"], ["金針排骨湯", "260"]].forEach(([a, b], i) => { const y = h * (.32 + i * .145); T(g, a, w * .07, y, h * .105, "#fff3d8", { a: "left", b: 700 }); T(g, b, w * .93, y, h * .11, "#ffd24a", { a: "right", b: 900 }); }); }); });
    [[232, "評鑑優良"], [254, "金牌溫泉"], [276, "感謝狀"]].forEach(([x, t], i) => k.at(x, 32 + (i % 2) * 3, .5, 0, () => F.frame(k, { w: 20, h: 16, c: "gold", draw: (g, w, h) => { R(g, 0, 0, w, h, "#fff6dc"); g.strokeStyle = "#c8982f"; g.lineWidth = h * .04; g.strokeRect(w * .06, h * .08, w * .88, h * .84); T(g, t, w / 2, h * .36, h * .24, "#b8322a", { b: 900 }); scrib(g, w * .24, h * .6, w * .52, 2, h * .13, "#8a8070"); } })));
    // 左邊一張長沙發；沙發上一個牛皮紙袋
    k.put("sofa", 16, 45, { ry: 90, w: 58, n: 3, c: C3("#c8406e", "#c25277", "#9a2f55"), cu: [] }); k.at(20, k.v(15.6, 13.6, 13.8), 62, 80, () => { k.use("rough"); k.box(0, 0, 0, 14, 1.4, 10, k.c("#d2a05a"), { r: .3 }); k.box(0, 1.3, -3.6, 14, .5, 3, k.c("#b9843f"), { r: .2, seg: 1 }); k.use("plain"); k.ball(0, 1.9, -2.6, 1.1, .5, 1.1, "#b8322a", { a: 12, b: 7 }); k.at(2, .6, 6, 8, () => { k.box(0, 0, 0, 7, .5, 5, "#ffffff", { r: .1, seg: 1 }); k.pic(0, .54, .4, 6, 3.6, (g, w, h) => { grad(g, 0, 0, w, h, ["#a9c4d0", "#7f9a8a"]); O(g, w * .32, h * .42, h * .14, "#e8c09a"); R(g, w * .22, h * .56, w * .2, h * .44, "#5a6a7a"); O(g, w * .64, h * .42, h * .14, "#e8c09a"); R(g, w * .54, h * .56, w * .2, h * .44, "#ffffff"); }, { lay: 1 }); }); }); k.mark("o_bidfile", 22, 21, 63);
    // 三張桌子
    const TB = "#8a5230"; k.put("table", 58, 32, { w: 46, d: 20, h: 15, c: TB, legs: "#5a3620" }); k.put("ashtray", 50, 34, { y: 15.2 }); k.put("cup", 66, 30, { y: 15.2, c: "#fffaf0", fill: "#a8742c" }); k.put("plate", 76, 34, { y: 15.2, r: 4.2 });
    k.put("table", 144, 40, { w: 50, d: 20, h: 15, c: TB, legs: "#5a3620" }); k.put("mic", 132, 38, { y: 15.2, t: "錢", c: "#e0506a", a: 14 }); k.put("mic", 154, 42, { y: 15.2, t: "侯", c: "#3f8fd8", a: -10 }); k.mark("d9_mic", 143, 21, 43); k.put("bottle", 164, 34, { y: 15.2, c: "#8a5a2c", h: 11 });
    k.put("table", 222, 66, { w: 48, d: 21, h: 15, c: TB, legs: "#5a3620" }); k.at(208, 15.2, 66, 0, () => F.teaset(k, { w: 10 }), .8); if (ph === 1) k.at(233, 15.3, 67, -8, () => { k.use("plain"); k.box(0, 0, 0, 18, .3, 13, "#f4ecc8", { r: .1, seg: 1 }); k.pic(0, .34, 0, 17, 12, (g, w, h) => { R(g, 0, 0, w, h, "#dfeac0"); ART2D.hill(g, w, h * .4, h, h * .1, w / 5, 0, "#b8d89a"); ART2D.hill(g, w, h * .66, h, h * .08, w / 4, 2, "#93c47e"); L(g, [[w * .1, h * .9], [w * .3, h * .6], [w * .5, h * .7], [w * .7, h * .36], [w * .9, h * .2]], "#d2502f", h * .035); }, { lay: 1 }); });
    k.put("chair", 104, 41, { ry: 64, c: "#6d3a5c", seat: "#e0709a" }).put("chair", 58, 56, { ry: 180, c: "#6d3a5c", seat: "#e0709a" }).put("chair", 144, 64, { ry: 180, c: "#6d3a5c", seat: "#e0709a" }).put("chair", 187, 70, { ry: 62, c: "#6d3a5c", seat: "#e0709a" }).put("chair", 257, 70, { ry: -62, c: "#6d3a5c", seat: "#e0709a" });
    k.put("cooler", 276, 12, {}); k.put("plant", 98, 80, { size: .7, kind: "leaf", pot: "#c8a050" });
    k.at(142, 56, 46, 0, () => F.discoball(k, { r: 5.4, up: 40 })); [["#ff6ad0", 60, 30, 20], ["#6ab8ff", 226, 34, 20], ["#ffd06a", 142, 40, 30]].forEach(([c, x, y, z]) => k.light(x, y, z, { c, s: 0, k: .55, dz: 10 }));
    return { night: () => true, nightL: { key: "#ecd9ff", k: .5, sky: "#c9a8f4", land: "#7a4f92", h: .66, env: .4 }, view: 250, stand: { o_kara: [212, 94], o_bidfile: [46, 118], d9_mic: [166, 116] }, poses: [{ at: [22, 100], x: 19, z: 40, up: k.v(4.4, 2.4), head: 58, as: ph === 1 ? "sitSmoke" : undefined }, { at: [188, 134], x: 188, z: 70, head: 56, as: "sitDrink" }, { at: [254, 134], x: 256, z: 70, head: -56, as: "sitNews" }] };
  });

  /* =========================================================
     霧溪：衛生所、曾記五金、派出所（窗外都是霧）
     ========================================================= */
  const LIGHT = ph => SKY3.lit(ph, "cool");
  /* ---------- 霧溪衛生所：鵝黃的牆、淡綠的牆裙、磨石子地 ---------- */
  room("clroom", (k, ph) => {
    const MINT = C3("#9ad6bf", "#a2d5c2", "#79b8a2"), WH = "#fbfdfb";
    k.room({ h: 66, wall: { c: C3("#fbf0cb", "#f7eed0", "#ede0b8"), base: "#6fa893", crown: WH, dado: { h: 23, c: MINT, kind: "paint", rail: WH } }, floor: { kind: "terrazzo", c: C3("#d3dcd4", "#d5ddd6", "#bcc6be"), size: 40, strip: "#a8b8ae", chips: ["#f6faf6", "#8fa89a", "#b9c9c0", "#e6c9a8"] }, win: [{ x: 206, y: 26, w: 62, h: 29, nx: 3, frame: WH, view: FOGW(1), curtain: "#bfe3d6", open: .86 }], lip: MINT, gap: [[108, 148]] });
    // 宣導海報、值班表、招牌、時鐘
    k.put("poster", 34, 1, { y: 24, w: 38, h: 36, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); R(g, 0, 0, w, h * .22, "#d2382c"); T(g, "熱水器裝室外！", w / 2, h * .115, h * .125, "#ffffff", { b: 900 }); T(g, "周圍不遮蔽", w / 2, h * .32, h * .115, "#2b3a5a", { b: 900 }); RR(g, w * .14, h * .42, w * .24, h * .3, h * .02, "#e3ebee"); O(g, w * .26, h * .5, h * .05, "#4a5260"); R(g, w * .2, h * .61, w * .12, h * .05, "#2b3040"); L(g, [[w * .46, h * .44], [w * .46, h * .74]], "#8a9aa8", h * .02); [[.6, .5], [.76, .46], [.88, .54]].forEach(([x, y]) => O(g, w * x, h * y, h * .06, "#c9d6de")); T(g, "CO", w * .72, h * .64, h * .15, "#e0503f", { b: 900 }); T(g, "無色無味　頭暈想吐快開窗", w / 2, h * .87, h * .078, "#2f6fb4", { b: 900 }); } }); k.mark("o_poster9", 34, 42, 3);
    k.put("board", 85, 0, { y: 27, w: 34, h: 32, kind: "white" }); k.pic(85, 29, 1.95, 30, 28, (g, w, h) => { R(g, 0, 0, w, h, "#fdfefd"); T(g, "7 月　夜間值班", w / 2, h * .1, h * .115, "#2f7a64", { b: 900 }); ["7/9　小雯", "7/10　小雯", "7/11　阿惠（加班）", "7/12　小雯", "7/13　阿惠"].forEach((t, i) => { if (i === 2) RR(g, w * .03, h * (.2 + i * .155), w * .94, h * .15, h * .02, "#fff0b8"); T(g, t, w * .08, h * (.275 + i * .155), h * .1, i === 2 ? "#c8382c" : "#3a4a5a", { a: "left", b: 800 }); }); }); k.mark("d9_nurse", 85, 45, 4);
    k.put("plaque", 134, 1, { y: 47, w: 52, h: 11, t: "霧溪衛生所", c: "#3f9a80" }); k.put("wallClock", 134, 1, { y: 38, r: 5, c: "#3f9a80" });
    // 診療桌：檢驗單、夾手指的血氧機
    k.put("desk", 132, 26, { w: 68, d: 23, c: "#e9d2a6", l: "drawers", r: "side", back: 1 }); sheet(k, 116, Y1 + .1, 26, 4, 13, 15, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .16, "#3f9a80"); T(g, "夜間急診紀錄", w / 2, h * .085, h * .095, "#ffffff", { b: 900 }); scrib(g, w * .1, h * .26, w * .8, 5, h * .13); RR(g, w * .56, h * .78, w * .34, h * .14, h * .02, "#f7d8d0"); }); k.mark("test_yun", 116, 23, 29); k.put("oximeter", 144, 24, { y: Y1, v: "--" }); k.put("pens", 160, 20, { y: Y1, c: "#3f9a80" }); k.put("phone", 158, 30, { y: Y1, c: "#f4f1e6", ry: -14 });
    k.put("office", 132, 10, { c: "#4a8a7a" }); k.put("stool", 116, 54, { h: 11, c: "#4a9ac0" }); k.put("stool", 148, 56, { h: 11, c: "#4a9ac0" });
    // 藥櫃（玻璃門）、體重計、病床、布簾、氧氣筒
    k.put("cabinet", 32, 9, { w: 44, d: 14, h: 21, c: "#f3f7f3", rows: [[1, 3, "g"]] }); [["#e8705a", 17], ["#5fa8e0", 26], ["#f0c040", 35], ["#6fc08a", 44]].forEach(([c, x], i) => k.put("pills", x, 9, { y: 21, c, h: 5 + (i % 2) })); k.at(20, 0, 46, 0, () => { k.blob(0, 0, 20, 18); k.use("plain"); k.box(0, 0, 0, 14, 3, 14, "#eef3f2", { r: .8 }); k.use("metal"); k.box(0, 2, -6, 2.6, 34, 2.2, "#d5dce4", { r: .5 }); k.use("plain"); k.box(0, 33, -5.4, 11, 7, 3, "#3f9a80", { r: .9 }); k.pic(0, 34.4, -3.84, 8, 4.4, LINES("#eaf6f0", [["0.0", 1, "#2b4a44"]])); });
    k.put("hospbed", 224, 44, { w: 34, d: 56, c: "#a9dcc8" }); [[197, 22, 78], [195, 39, 104], [197, 56, 78]].forEach(([x, z, a]) => k.at(x, 0, z, a, () => { k.use("metal"); [-8.6, 8.6].forEach(e => { k.rod([e, 0, 0], [e, 38, 0], .7, "steel"); k.ball(e, 1, 0, 1.2, 1.2, 1.2, "dark", { a: 10, b: 8 }); }); [5, 37].forEach(y => k.rod([-8.6, y, 0], [8.6, y, 0], .6, "steel")); k.use("fabric"); k.pad(0, 6, 0, 15.6, 30.4, 1.2, k.c("#b8e4d4"), { e1: .2, e2: .1 }); [-4, 0, 4].forEach(e => k.box(e, 6.6, .7, .7, 29, .4, k.c("#b8e4d4", -.12), { r: .1, seg: 1 })); })); k.put("oxygen", 180, 48, {}); k.put("plant", 12, 74, { size: .72, kind: "leaf", pot: "#f4f4ea" });
    ceil(k, 70, 42, .9); ceil(k, 190, 42, .9);
    return { ...LIGHT(ph), view: 250, stand: { o_poster9: [58, 88], d9_nurse: [86, 84] } };
  }, "clinic");

  /* ---------- 曾記五金：什麼都賣，從地上堆到天花板 ---------- */
  // 油漆桶：有提把、前面一塊顏色
  const paintcan = (k, x, y, z, c, s) => k.at(x, y, z, 0, () => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [5, 0], [5.2, .5], [5, 1], [5, 9.6], [5.3, 10.2], [5, 10.7], [0, 10.7]], "#d6dce2", { seg: 26 }); k.use("plain"); k.turn(0, 2, 0, [[5.1, 0], [5.1, 6.4], [0, 6.4]], k.c(c), { seg: 26 }); k.turn(0, 10.4, 0, [[3.8, 0], [3.8, .5], [0, .5]], k.c(c, .1), { seg: 22 }); k.pic(0, 3, k.id === "block" ? 4.8 : 5.24, 5, 4.4, (g, w, h) => { RR(g, 0, 0, w, h, h * .12, "#ffffff"); T(g, "油漆", w / 2, h * .55, h * .56, "#3a4050", { b: 900 }); }, { cut: 1 }); }, s || 1);
  room("vshop", (k, ph) => {
    const WD = "#b07a48";
    k.room({ h: 66, wall: { c: C3("#e3c79a", "#e0c9a2", "#cbb084"), pat: "board", pc: C3("#dabb8b", "#d8bf95", "#c1a577"), base: "#6d4f34", crown: "#6d4f34" }, floor: { kind: "stone", c: C3("#b9ae98", "#bdb39f", "#9d937e") }, lip: "#7a5a3a", gap: [[102, 146]] });
    // 牆上：工具板、一捲一捲的塑膠布、繩子、掃把、警報器
    k.at(44, 23, 0, 0, () => F.toolwall(k, { w: 76, h: 37 })); k.put("rollrack", 111, 10, { w: 46, h: 50, d: 17 }); k.put("lightsign", 190, 1, { y: 49, w: 84, h: 13, t: "曾記五金", bg: "#2f6fb4" }); [["#e8a33a", 146], ["#d8ae6a", 160]].forEach(([c, x], i) => k.at(x, 44 - i * 2, .6, 0, () => F.ropecoil(k, { hang: 1, r: 6.4, c }))); [[172, "#3f9a5a"], [182, "#d8483e"], [192, "#3f78c0"]].forEach(([x, c]) => k.at(x, 24, 2, 0, () => { k.use("plain"); k.box(0, 0, 0, 8, 20, 2.6, k.c(c), { r: .6 }); k.box(0, 12, 1.4, 6, 6, .3, "#ffffff", { r: .2, seg: 1 }); }));
    [[210, 34], [226, 34], [242, 34]].forEach(([x, y]) => k.at(x, y, .6, 0, () => F.coalarm(k, { on: 1 }), .9)); sticky(k, 226, 22, 1, 30, 7, ["一氧化碳警報器　800"], "#fff0a8", 0); k.put("pipebucket", 146, 9, {}); k.put("broom", 246, 6, { c: "#e0b04a", rz: -5 });
    // 櫃台：出貨單、收音機、計算機
    k.put("counter", 190, 31, { w: 92, d: 20, h: 21, c: "#d9a868", cab: WD, faces: 5 }); k.at(160, 21.3, 31, -5, () => { k.use("plain"); k.box(0, 0, 0, 13, 1.4, 16, "#3f6fb4", { r: .3 }); k.box(0, 1.3, .4, 12, .4, 14.4, "#fff8e6", { r: .1, seg: 1 }); k.pic(0, 1.74, .4, 11.4, 13.8, (g, w, h) => { R(g, 0, 0, w, h, "#fff8e6"); T(g, "出貨單", w / 2, h * .1, h * .12, "#2f4a86", { b: 900 }); scrib(g, w * .1, h * .24, w * .8, 3, h * .11); T(g, "熱水器旁不可圍！", w / 2, h * .66, h * .098, "#d2301f", { b: 900 }); L(g, [[w * .06, h * .74], [w * .94, h * .73]], "#d2301f", h * .016); scrib(g, w * .1, h * .82, w * .6, 1, h * .1); }, { lay: 1 }); }); k.mark("doc_receipt", 160, 27, 34); k.at(197, 21.3, 28, 0, () => F.radio(k, { c: "#c8503a" }), 1.1); k.mark("d9_radio", 197, 34, 31); k.at(219, 21.4, 32, 8, () => { k.use("plain"); k.box(0, 0, 0, 9, 2, 12, "#3a4150", { r: .7 }); k.box(0, 1.9, -3.4, 7.4, .4, 3, "#bfe0c0", { r: .2, seg: 1 }); for (let i = 0; i < 9; i++) k.box(-2.5 + (i % 3) * 2.5, 1.9, .2 + (i / 3 | 0) * 2.2, 1.7, .6, 1.5, "#eef2f4", { r: .2, seg: 1 }); }); k.put("kettle", 180, 26, { y: 21.3 });
    // 地上：釘子、螺絲、油漆、水桶、一捲水管
    k.put("nailbins", 36, 40, { w: 50, d: 19, h: 14 }); k.put("nailbins", 90, 40, { w: 46, d: 19, h: 14, c: "#8f6a44" }); [["#f2c14e", 14, 66], ["#4f9ad8", 27, 68], ["#e0604e", 40, 66], ["#6fb36a", 53, 68]].forEach(([c, x, z]) => paintcan(k, x, 0, z, c)); paintcan(k, 20.5, 10.8, 66.6, "#ffffff"); paintcan(k, 33.5, 10.8, 66.6, "#c77fd0"); k.put("bucket", 236, 60, { c: "red" }); k.put("bucket", 236, 60, { y: 3, c: "blue" }); k.put("ropecoil", 216, 66, { c: "#4f9a6a", r: 8 }); k.put("ladder", 249, 34, { ry: -90, h: 58 }); k.put("stool", 206, 11, { h: 12, c: "#d8483e" });
    ceil(k, 74, 40, .85, "#fff4dc"); ceil(k, 190, 40, .9, "#fff4dc");
    return { ...SKY3.lit(ph, "warm"), view: 250, poses: [{ at: [176, 68], x: 176, z: 13, head: 18 }] };
  }, "village");

  /* ---------- 霧溪派出所：只有三個人的小派出所 ---------- */
  const HILLMAP = (g, w, h) => { R(g, 0, 0, w, h, "#e6edc8"); ART2D.hill(g, w, h * .34, h, h * .07, w / 7, 0, "#cfe0a8"); ART2D.hill(g, w, h * .56, h, h * .06, w / 6, 2, "#b8d293"); ART2D.hill(g, w, h * .78, h, h * .05, w / 8, 4, "#a4c480"); L(g, [[0, h * .9], [w * .2, h * .7], [w * .42, h * .74], [w * .6, h * .5], [w * .82, h * .44], [w, h * .2]], "#f7efe0", h * .045); L(g, [[w * .1, 0], [w * .22, h * .3], [w * .18, h * .6], [w * .34, h]], "#7fb8d8", h * .035); [[.3, .6], [.56, .44], [.7, .62], [.84, .34]].forEach(([x, y]) => { R(g, w * x - h * .025, h * y - h * .02, h * .05, h * .045, "#c8685a"); P(g, [[w * x - h * .036, h * y - h * .02], [w * x, h * y - h * .06], [w * x + h * .036, h * y - h * .02]], "#8a4a3a"); }); T(g, "霧溪村", w * .14, h * .12, h * .1, "#5a6a4a", { b: 900 }); g.strokeStyle = "#e0301f"; g.lineWidth = h * .028; g.beginPath(); g.ellipse(w * .56, h * .42, h * .11, h * .1, 0, 0, 7); g.stroke(); };
  room("proom", (k, ph) => {
    const NAVY = "#3f5f8f", WD = "#a8744a";
    k.room({ h: 66, wall: { c: C3("#dfe9f2", "#e2e9f0", "#c9d5df"), base: "#33486a", crown: "#f7fafc", dado: { h: 21, c: C3("#5f86bd", "#6a8cbc", "#476a9c"), kind: "paint", rail: "#f7fafc" } }, floor: { kind: "tile", c: C3("#b9b9a6", "#bcbcab", "#9f9f8c"), c2: C3("#adad99", "#b1b19f", "#949480"), size: 21 }, win: [{ x: 219, y: 26, w: 46, h: 29, nx: 2, frame: "#f7fafc", view: FOGW(1), blind: .3 }], lip: NAVY, gap: [[108, 148]] });
    // 牆上的地圖：紅筆圈起來的一間民宿，旁邊貼一張便條
    k.use("wood"); k.box(50, 24, .8, 72, 38, 1.8, k.c(WD), { r: k.v(1, .4) }); k.pic(50, 25.6, 1.84, 68, 34.6, HILLMAP); sticky(k, 74, 27, 2.2, 21, 9.4, ["一氧化碳", "3 救 1"], "#fff6cf", 3); k.mark("d9_map", 57, 45, 3);
    k.put("plaque", 131, 1, { y: 47, w: 60, h: 12, t: "為民服務", c: NAVY, tc: "#ffe08a" }); k.put("wallClock", 178, 1, { y: 41, r: 6.4, c: "#f7fafc" }); k.put("pennant", 101, 1, { y: 23, w: 14, h: 27, t: "熱心助人", t2: "霧溪村民敬贈" });
    // 所長的桌子：電話、一份稽查紀錄、舊螢幕（向著所長）
    k.put("desk", 131, 28, { w: 76, d: 26, c: WD, back: 1, l: "drawers" }); k.at(132, Y1 + .1, 30, 5, () => { F.folder(k, { c: "#d8a85a" }); }); sheet(k, 131, Y1 + 1.2, 30.4, 3, 11, 12, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "消防檢查報告", w / 2, h * .13, h * .115, "#b8322a", { b: 900 }); scrib(g, w * .12, h * .28, w * .76, 4, h * .13); T(g, "複查：", w * .12, h * .88, h * .1, "#3a4050", { a: "left", b: 800 }); }); k.mark("o_inspect", 131, 24, 33); k.put("phone", 108, 28, { y: Y1, c: "#3a4150", ry: 10 }); k.put("monitor", 155, 26, { y: Y1, back: 1, ry: -8, w: 20, h: 13 }); k.put("cup", 144, 36, { y: Y1, c: "#ffffff", fill: "#8a6a3a" }); k.put("office", 131, 9, { c: "#39445a" });
    // 鐵櫃、值班台（無線電、水壺）、長椅
    k.put("filecab", 199, 9, { w: 19, h: 36, n: 3, t: ["巡邏", "戶口", "其他"] }); k.put("filecab", 220, 9, { w: 19, h: 22, n: 2 }); k.at(220, 22.2, 9, 0, () => F.plant(k, { size: .5, kind: "snake", pot: "#c8705a" }));
    k.put("table", 41, 58, { w: 62, d: 23, h: 16, c: WD, legs: "#6d4a30", apron: 1 }); k.put("radios", 28, 58, { y: 16.2, n: 3 }); k.put("kettle", 50, 57, { y: 16.2, c: "#e0604e" }); k.put("cup", 61, 60, { y: 16.2, c: "#ffffff" }); k.put("stool", 38, 40, { h: 11, c: "#3f78c0" }); k.put("extinguisher", 246, 8, {}); k.put("bench", 226, 60, { w: 50, c: "#5f86bd", back: 1, ry: -90 });
    ceil(k, 70, 42, .9); ceil(k, 190, 42, .9);
    return { ...LIGHT(ph), view: 250, stand: { d9_map: [56, 90], o_inspect: [130, 116] }, poses: [{ at: [176, 96], x: 178, z: 44, head: 24 }] };
  }, "post");

  /* =========================================================
     監視器片段、真相重現（clip3.js）
     ========================================================= */
  if (typeof CLIP3 !== "undefined"){
    const at = q => q ? q.beat.t : "", within = (u, a, b) => K.clamp((u - a) / (b - a), 0, 1), soft = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u, span = (a, b, u) => mix(a, b, soft(u));
    const pov = (x, y, z, yaw, pitch, fov, wall) => { const d = 40, u = Math.PI / 180, c = Math.cos(pitch * u) * d; return { x: x - Math.sin(yaw * u) * c, y: z - Math.cos(yaw * u) * c + wall, up: y - Math.sin(pitch * u) * d, yaw, pitch, fov, w: 2 * d * Math.tan(fov / 2 * u) * 16 / 9 }; };      // 眼睛在 (x, y, z)；yaw 90＝往左邊看、-90＝往右邊看
    const CLIPS = {};
    // 走位表：{ 幾點幾分:{ 人: q => ({ line 走哪條路, k 走了幾成, pose, head, nod, turn, mood, still, look }) } }；沒有寫在表裡的人＝那一段不在場
    const cast = (tab, def) => { const who = (id, q) => { const f = (tab[at(q)] || {})[id]; return f ? f(q) : null; }, get = n => (id, p, q) => (who(id, q) || {})[n];
      return { more: q => Object.fromEntries(Object.keys(tab[at(q)] || {}).map(id => [id, who(id, q)]).filter(([, p]) => p).map(([id, p]) => [id, { line: p.line, k: p.k ?? 1, pose: p.pose || "stand", still: p.still, facing: 1 }])), look: (id, L, q) => { const p = who(id, q); return p ? { ...L, ...p.look } : null; }, head: get("head"), turn: get("turn"), mood: get("mood"), nod: (id, p, q) => (who(id, q) || {}).nod || 0, ...def }; };
    // 這一集的姿勢：一隻手扶著右邊的牆、身體歪歪的；一隻手按著額頭；兩隻手摀著嘴；蹲著
    CLIP3.ARM.wall = { t: .8, k: [{ sF: 46, eF: 10, oF: 62, sB: 8, eB: 16, lean: 14, hx: 16, hz: 10, roll: 5 }, { sF: 38, eF: 18, oF: 58, sB: 16, eB: 22, lean: 8, hx: 18, hz: -8, roll: -4 }] };
    CLIP3.ARM.dizzy = { t: .9, k: [{ sF: 116, eF: 116, oF: -4, tF: 26, sB: 12, eB: 20, lean: 12, hx: 14, hz: 9, roll: 6 }, { sF: 112, eF: 120, oF: -4, tF: 28, sB: 20, eB: 24, lean: 6, hx: 18, hz: -7, roll: -5 }] };
    CLIP3.ARM.cover = { t: 1.1, ik2: "mouth", k: [{ iF: 1, iB: 1, lean: 8, hx: 12 }, { iF: 1, iB: 1, lean: 11, hx: 15, bob: -.3 }] };
    CLIP3.LEG.squat = { hF: 118, kF: 134, hB: 108, kB: 126, lean: 14 };
    const RUN = { flip: "#2b6fd6" }, DIRTY = { ...RUN, mud: MUDC._ }, PACK = { pack: "#e07a2e", prop: null };

    /* ---------- 湯屋走廊：監視器在大廳那一頭的角落，往後門那邊拍 ---------- */
    const Z = (x, z) => [x, z + 62], ZHU = 95, SONG = 215, IN = x => [Z(x, 24), Z(x, 10), Z(x, -18)], OUT = x => IN(x).reverse(), BACK = Z(336, 28);
    CLIPS.i_corr = cast({
      "19:58:20": { keL: q => ({ line: [Z(46, 35), Z(82, 34), ...IN(ZHU)], k: within(q.k, 0, .82), look: PACK }) },
      "20:41:10": { keL: q => ({ line: [Z(ZHU, -18), Z(94, 9), Z(72, 9), Z(60, 19), Z(46, 27)], k: within(q.k, .04, 1.12), pose: q.k < .14 ? "stand" : q.k < .66 ? "wall" : "dizzy", look: PACK, mood: "tired" }) },
      "20:58:30": { luoL: q => { const u = q.k, near = u < .62, b = "@tokkuri&towel/#8fd0ea"; return { line: near ? [Z(104, 34), Z(190, 34), Z(212, 27)] : IN(SONG), k: near ? within(u, 0, .42) : within(u, .62, .86), pose: "hold:L" + b, head: near && u > .42 ? 214 : undefined, look: { prop: null } }; } },
      "22:06:10": { duL: q => ({ line: [Z(112, 34), Z(196, 32), Z(211, 14)], k: within(q.k, 0, .96), mood: "worried" }) },
      "22:06:30": { duL: q => ({ line: [Z(211, 14)], pose: q.k > .3 && q.k < .46 ? "stand" : "knock:L", head: 180, mood: "worried" }) },
      "22:08:00": { yunL: q => ({ line: [Z(96, 35), Z(192, 34), Z(212, 15)], k: within(q.k, 0, .86), pose: q.k > .88 ? "door@key" : "carry:R@key/#c8a040", head: 172, mood: "worried" }), duL: q => ({ line: [Z(211, 14), Z(246, 20)], k: within(q.k, .1, .42), pose: q.k > .46 ? "cross" : "stand", head: -96, mood: "worried" }) },
      "22:10:05": { yunL: q => { const u = q.k; return u < .14 ? { line: [Z(212, 15)], pose: "door@key", head: 172, mood: "worried" } : u < .42 ? { line: [Z(212, 15), Z(214, -18)], k: within(u, .14, .34), mood: "worried" } : { line: [Z(214, -18), Z(213, 14), Z(186, 13)], k: within(u, .44, .74), pose: u > .76 ? "squat+cover" : u > .52 ? "stand+cover" : "stand", head: -34, mood: "shock" }; }, duL: q => ({ line: [Z(246, 20)], pose: q.k > .5 ? "cry" : "stand", head: q.k > .5 ? -40 : -110, mood: q.k > .5 ? "cry" : "scared" }) },
      "22:12:00": { zmL: q => ({ line: [Z(92, 37), Z(196, 37), ...IN(SONG)], k: within(q.k, 0, .94), look: RUN, mood: "shock" }), yunL: () => ({ line: [Z(186, 13)], pose: "squat+cover", head: -34, mood: "shock" }), duL: () => ({ line: [Z(246, 20)], pose: "cry", head: -40 }) },
      "22:15:20": { zmL: q => ({ line: [...OUT(SONG), Z(224, 42), Z(262, 42), Z(300, 28), BACK], k: within(q.k, .04, .96), look: RUN, mood: "worried" }), yunL: () => ({ line: [Z(186, 13)], pose: "squat+cover", head: -34, mood: "sad" }), duL: () => ({ line: [Z(246, 20)], pose: "cry", head: -40 }) },
      "22:33:10": { zmL: q => ({ line: [BACK, Z(300, 28), Z(262, 42), Z(226, 40)], k: within(q.k, .04, .9), look: DIRTY, head: -58, mood: "worried" }), yunL: () => ({ line: [Z(184, 14)], pose: "stand", head: 66, mood: "sad" }), duL: () => ({ line: [Z(246, 20)], pose: "cry", head: -40 }) }
    }, { room: "inn/icorr", gone: (x, y) => y < 52 || x > 328,
      opt: q => ({ phase: 0, mudx: at(q) === "22:33:10" && q.at("zmL") ? q.at("zmL")[0] : undefined,
        push: [ZHU, SONG].map(X => Object.keys(q.st).reduce((m, id) => { const p = q.at(id), a = p && Math.abs(p[0] - X) < 14 ? soft(1 - Math.abs(p[1] - 63) / 17) : 0; return a > .02 ? a * (Math.abs(p.dir || 0) > 90 ? 66 : -66) : m; }, 0)) }),
      door: (to, close, q) => { const t = at(q), u = q.k; if (to === "izhu") return t === "19:58:20" ? within(u, .34, .5) - within(u, .84, .96) : t === "20:41:10" ? 1 - within(u, .34, .5) : 0; if (to === "isong") return t === "20:58:30" ? within(u, .52, .64) - within(u, .86, .98) : t === "22:10:05" ? within(u, .04, .14) : t > "22:11" ? 1 : 0; if (to === "iback") return t === "22:15:20" ? within(u, .62, .76) - within(u, .94, 1) : t === "22:33:10" ? 1 - within(u, .3, .46) : 0; return 0; },
      view: q => { const u = q ? q.k : 0, [yaw, fov, pitch] = { "19:58:20": [-59, 40, 17], "20:41:10": [span(-59, -52, u), 42, 18], "20:58:30": [span(-70, -77, u * 1.3), span(34, 26, u * 1.3), 12], "21:30:00": [-70, 36, 15], "22:06:10": [-76, 26, 11], "22:06:30": [-76, 24, 11], "22:08:00": [-77, 26, 11], "22:10:05": [-77, 24, 11], "22:12:00": [span(-74, -77, u), 27, 11], "22:15:20": [span(-77, -82, u), 25, 11], "22:33:10": [span(-83, -79, u), 22, 10] }[at(q)] || [-70, 36, 15]; return pov(12, 52, 48, yaw, pitch, fov, 62); } });

    /* =========================================================
       真相重現。克制：泡在水裡的人只是睡著了，臉色跟平常一樣，看不到傷
       ========================================================= */
    // 剖開來看的一面牆：左邊是湯屋裡面，右邊是屋後的棚子；灰色的氣從牆板的縫鑽進去（o.reach＝鑽到哪裡）
    const SEC = { id3: "fog:section", w: 236, h: 110, wall: 60, exits: [] };
    E3.room(SEC.id3, { build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o), CUTF = C3("#a9794a", "#ad8457", "#8d6640"), SOOT = "=#241d24";
      // 屋後：霧、泥地
      k.pic(120, -30, -44, 360, 170, FOGW(0), { lit: 1 }); k.use("plain"); k.box(206, -44, -8, 164, 44, 62, k.c(MUDG(1)), { r: .4 }); k.put("bamboograss", 190, -30, { w: 50, d: 12, h: 12, seed: 3, c: "#5f8f62" }); k.put("bamboograss", 222, -20, { w: 40, d: 12, h: 13, seed: 8, c: "#5a8a60" });
      // 湯屋裡面：木板牆、石板地、浴池、牆邊的木頭台子
      k.use("wood"); for (let i = -4; i < 10; i++) k.box(3 + i * 12.4, 0, -36, 12.1, 64, 2, k.c(HINO, (i * 7 % 5 - 2) * .018), { r: .3, seg: 1 }); k.box(33, 0, -34.6, 174, 3, 1.4, k.c(BEAM), { r: .4 }); k.use("plain"); k.box(33, -44, -8, 174, 44, 62, k.c(C3("#9ba8a6", "#a3afac", "#848f8d")), { r: .4 }); k.put("hinokitub", 80, -8, { w: 50, d: 42, c: HINO, steam: () => .55 }); k.use("wood"); k.box(110.6, 0, -8, 9, 13.6, 44, k.c(HIN2), { r: k.v(.9, .4) }); k.box(110.6, 13, -8, 9.8, 2, 45, k.c(HINO), { r: k.v(.8, .4) }); k.at(110.6, 15, 4, 90, () => F.saketray(k, { y: 1 }), .7); k.put("bamboospout", 42, -30, { h: 27, reach: 8, to: 12.6, run: () => 1 });
      // 剖開的牆：一片一片疊著的木板，兩條燻黑的縫；上面是屋簷
      k.use("wood"); [[0, 7], [9, 24], [36, 28]].forEach(([y, h], i) => { k.box(121, y, -15, 10, h, 38, k.c(CUTF, i * .02), { r: .3, seg: 1 }); k.box(121, y + .6, 4.1, 8.6, h - 1.2, .5, k.c(CUTF, .16), { r: .2, seg: 1 }); for (let j = 1; j < h / 6; j++) k.box(121, y + j * 6, 4.4, 8.4, .5, .4, k.c(CUTF, -.12), { r: .1, seg: 1 }); }); k.use("plain"); [7, 34].forEach(y => { k.box(121, y - .2, -16, 9, 2.4, 36, SOOT, { r: .1, seg: 1 }); k.box(121, y, 3, 10.4, 2, 1.6, SOOT, { r: .1, seg: 1 }); }); k.use("wood"); k.tilt(168, 58, -10, 0, 0, -7, () => k.box(0, 0, 0, 98, 3.4, 48, k.c("#5f4330"), { r: .8 })); k.box(33, 63.4, -10, 180, 4, 50, k.c(BEAM), { r: .8 });
      k.use("plain"); k.box(121.5, -44, -8, 11, 44, 63, k.c("#8f8a86"), { r: .4 });
      // 熱水器和罩著它的塑膠棚
      k.at(126, 0, -13, 90, () => { F.outheater(k, { w: 30, h: 38, d: 13, lift: 14, on: () => 1 }); F.fogshelter(k, { w: 42, h: 56, d: 32, cut: "L" }); });
      k.put("gasflow", 0, 0, { n: 9, size: .8, v: .09, paths: [[[141, 41, -4], [149, 47, 2], [150, 53, 4], [138, 54, 4], [130, 48, 5]], [[141, 41, -4], [152, 34, 3], [152, 16, 4], [142, 6, 5], [130, 9, 5]], [[141, 40, 0], [147, 50, 5], [134, 54, 5], [129, 38, 5]]] });
      k.put("gasflow", 0, 0, { n: 12, size: .7, v: .06, reach: o => o.reach ?? 1, paths: [[[146, 8, 5], [134, 8, 6], [122, 8, 8], [116, 9, 17], [111, 17, 17], [104, 29, 10], [98, 40, 6], [90, 48, 4], [72, 52, 2]], [[144, 40, 5], [134, 35, 5], [121, 35, 6], [110, 39, 7], [98, 46, 6], [80, 44, 4], [62, 50, 2]]] });
      k.light(74, 50, 14, { c: "#ffe2ae", k: 1.1, s: 0 }); k.light(176, 48, 22, { c: "#cfd8f2", k: .75, s: 0 });
      return k.done({ night: () => true, nightL: { key: "#ffe9c6", k: .8, sky: "#cfd6ea", land: "#8a7664", h: .8, env: .5 }, edge: 1e4 }); } });
    CLIP3.LEG.bath = { hF: 80, kF: 76, hB: 84, kB: 80, seat: 1, lean: -9 }; CLIP3.ARM.soak = { ...RIG.ACTS.soak }; CLIP3.ARM.rim = { t: 2, k: [{ sF: 26, eF: 20, oF: 18, sB: 22, eB: 24, oB: 18 }] };
    CLIP3.ARM.tear = { t: .42, k: [{ sF: 94, eF: 44, tF: 8, sB: 90, eB: 48, tB: 8, lean: 4, hx: -8 }, { sF: 58, eF: 40, tF: 12, sB: 50, eB: 48, tB: 12, lean: 15, hx: 8 }] }; CLIP3.ARM.nose = { t: 1.2, ik2: "mouth", k: [{ iF: 1, sB: 10, eB: 14, lean: -6, hx: -3 }, { iF: 1, sB: 14, eB: 16, lean: -8, hx: -5 }] };
    CLIP3.ARM.pry = { t: .5, k: [{ sF: 94, eF: 34, sB: 84, eB: 52, tB: 22, lean: 5, hx: -4 }, { sF: 84, eF: 50, sB: 76, eB: 62, tB: 26, lean: 10, hx: -2 }] };
    CLIP3.ITEM.flathead = { way: "rod", c: "#e0402f", f(k, c){ k.use("plain"); k.rod([0, 0, -2.4], [0, 0, 3], 1.2, c, { seg: 10 }); k.use("metal"); k.rod([0, 0, 3], [0, 0, 10], .5, "#d5dce4"); k.box(0, -.3, 11, 1.7, .6, 2.6, "#d5dce4", { r: .1, seg: 1 }); } };
    const SG = "inn/isong", BK = "inn/iback", CR = "inn/icorr", vw = (x, z, w, pitch, up, yaw) => ({ x, z, w, pitch, up, yaw: yaw || 0 }), lerpV = (a, b, u) => Object.fromEntries(Object.keys(a).map(n => [n, mix(a[n], b[n], soft(u))])), LUO = { mood: "smile" };
    // 每一個鏡頭：在哪裡、鏡頭（z＝3D 的深度）、房間的樣子、誰在哪裡（[X, Z, 離地]）
    const CUTS = {
      "20:15:00": q => ({ room: BK, view: lerpV(vw(206, 20, 168, 13, 32, 16), vw(203, 15, 58, 25, 28, -21), within(q.k, .24, .92)), opt: { gas: 1 }, who: {} }),
      "20:58:30": q => { const u = q.k; return u < .5 ? { room: SG, view: lerpV(vw(52, 4, 108, 8, 33, 0), vw(47, 2, 62, 4, 38, 0), u / .5), opt: { sake: 0 }, who: {} } : { room: SG, view: lerpV(vw(150, 30, 150, 12, 27, 0), vw(160, 26, 134, 11, 29, 0), (u - .5) / .5), opt: { sake: 0 }, who: { luoB: { at: [[108, 72], [126, 62], [138, 60]], u: within(u, .5, .96), ...LUO } } }; },
      "20:59:00": q => ({ room: SG, view: lerpV(vw(142, 26, 138, 15, 20, 0), vw(150, 24, 112, 14, 21, 0), q.k), opt: { sake: 1, gas: .3 }, who: { luoB: { at: [[158, 23, -3.6]], pose: "bath+rim", head: -10, ...LUO } } }),
      "21:30:00": q => { const u = q.k; return u < .42 ? { room: SG, view: lerpV(vw(150, 24, 112, 14, 21, 0), vw(154, 22, 84, 13, 23, 0), u / .42), opt: { sake: 1, gas: .6 }, who: { luoB: { at: [[158, 23, -3.6]], pose: "bath+drink:R@cup/#f4f8f6", head: -14, mood: "smile" } } }
        : { room: SEC, view: lerpV(vw(128, 0, 214, 7, 30, 0), vw(116, 0, 176, 7, 30, 0), (u - .42) / .58), opt: { reach: within(u, .46, .92) }, who: { luoB: { at: [[91, -6, -3.6]], pose: "bath+rim", head: -66, mood: "tired" } } }; },
      "21:50:00": q => ({ room: SG, view: lerpV(vw(154, 22, 92, 13, 22, 0), vw(136, 26, 196, 17, 24, 0), q.k), opt: { sake: 2, gas: 1, steam: .5 }, who: { luoB: { at: [[158, 22, -3.6]], pose: "soak", head: 0 } } }),
      "22:15:20": q => ({ room: BK, view: vw(62, 12, 118, 11, 25, -14), opt: { door: 1 }, who: { zmL: { at: [[43, -16], [44, 10], [76, 24]], u: within(q.k, .05, .95), pose: "carry:R@phone", look: RUN, mood: "worried" } } }),
      "22:16:00": q => { const u = q.k, n = Math.min(4, Math.floor(u / .19)); return { room: BK, view: lerpV(vw(198, 20, 156, 13, 28, 10), vw(204, 16, 134, 12, 29, 10), u), opt: { shelter: 1 - (n + within(u * 100 % 19, 11, 18) * (n < 4)) / 4, gas: 1 - within(u, .3, .8) }, who: { zmL: { at: [[176, 40]], pose: u < .8 ? "tear" : "nose", head: u < .8 ? 118 : 104, look: RUN, mood: u < .8 ? "worried" : "shock" } } }; },
      "22:31:00": q => ({ room: BK, view: lerpV(vw(200, 14, 118, 11, 28, 24), vw(203, 10, 92, 10, 30, 24), q.k), opt: { shelter: 0, heap: 0, heat: q.k < .56 ? 1 : 0 }, who: { zmL: { at: [[172, 34], [188, 26]], u: within(q.k, 0, .3), pose: q.k > .36 && q.k < .7 ? "door" : "stand", head: 128, look: DIRTY, mood: "worried" } } }),
      "22:31:30": q => ({ room: BK, view: lerpV(vw(130, 10, 104, 10, 29, -34), vw(128, 8, 84, 9, 31, -34), q.k), opt: { shelter: 0, heap: 0, heat: 0, pry: within(q.k, .12, .9) }, who: { zmL: { at: [[142, E3.style === "block" ? 19 : 13]], pose: q.k < .9 ? "pry@flathead" : "stand", head: -126, look: DIRTY, mood: "worried" } } }),
      "22:33:00": q => ({ room: CR, view: lerpV(vw(206, 30, 142, 14, 22, 0), vw(210, 30, 116, 13, 23, 0), q.k), opt: { mudx: 236 }, who: { zmL: { at: [[262, 32], [234, 34]], u: within(q.k, 0, .3), pose: q.k > .34 ? "talk" : "stand", head: -62, look: DIRTY, mood: "worried" }, yunL: { at: [[196, 26]], head: 58, mood: "sad" }, duL: { at: [[170, 30]], pose: "cry", head: 44 } } })
    };
    const cut = q => (CUTS[at(q)] || CUTS["20:15:00"])(q), actor = (id, q) => cut(q).who[id], WALL9 = { [SG]: 60, [BK]: 62, [CR]: 62 }, wallOf = r => WALL9[r] || SEC.wall;
    CLIPS.i_cut = { room: q => q ? cut(q).room : BK, view: q => { const c = cut(q), { z, ...v } = c.view; return { ...v, y: z + wallOf(c.room) }; }, opt: q => ({ phase: 0, set: "cut", ...cut(q).opt }), look: (id, L, q) => { const p = actor(id, q); return p ? { ...L, ...p.look } : null; }, door: (to, close, q) => cut(q).opt.door || 0,
      more: q => { const c = cut(q), w = wallOf(c.room); return Object.fromEntries(Object.entries(c.who).map(([id, p]) => [id, { line: p.at.map(([x, z, y]) => [x, z + w, y || 0]), k: p.u ?? 1, pose: p.pose || "stand", facing: 1 }])); },
      head: (id, p, q) => (actor(id, q) || {}).head, mood: (id, p, q) => (actor(id, q) || {}).mood || "",
      over: (g, w, h, q) => { const t = at(q), sec = t === "21:30:00" && q.k >= .42, label = (s, x, y, a) => { g.font = `700 ${Math.round(h * .046)}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; const m = g.measureText(s).width + h * .05, X = x - m * a; g.fillStyle = "rgba(28,24,40,.72)"; g.beginPath(); g.roundRect(X, y, m, h * .076, h * .02); g.fill(); g.fillStyle = "#fff8e8"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(s, X + h * .025, y + h * .04); };
        if (sec){ label("湯屋「松」", w * .05, h * .12, 0); label("屋後", w * .95, h * .12, 1); } if (sec || cut(q).opt.gas > .08) label("示意：灰色＝看不見的一氧化碳", w * .5, h * .885, .5); if (t === "21:50:00"){ g.fillStyle = `rgba(14,12,26,${.46 * soft(within(q.k, .5, 1))})`; g.fillRect(0, 0, w, h); } } };

    for (const id in CLIPS) CLIP3.stage("fog:" + id, CLIPS[id]);
  }
})();
