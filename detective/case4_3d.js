/* =========================================================
   第 4 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case4_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 第 1 天是凌晨（夜），第 2、3 天是晴天的白天（sky3.js 的 SKY3）；每一天的房間分開建
   - 監視器片段、真相重現也用同一批房間：k.o.clip＝場景名字，k.o.set＝當時的樣子（"party" 酒會、"late" 散場以後）
   - 飯店、拍賣行、玉器、乾冰的東西在 style3d/hotel3.js
   ========================================================= */
(() => {
  const EP4 = typeof CASES !== "undefined" && CASES.find(c => c.id === "auction");
  if (!EP4 || !EP4.world || !EP4.world.hotel || !EP4.world.hotel.top || typeof E3 === "undefined") return;
  LOOK3.tailor(EP4, { su: "suit", suC: "suit", fang: { 1: "open", 2: "suit" } });
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, VIEW = ART2D.view, LINES = ART2D.lines, F = FURN, Y1 = 17.5;
  const evOn = id => typeof S !== "undefined" && !!S && !!S.ev && S.ev[id] !== undefined;      // 這件事發生了沒有
  const room = (id, build, loc) => E3.room(`auction:${loc}:${id}`, { key: o => (o.phase || 0) + (o.clip ? "c" : "") + (o.set || "") + (evOn("e_ho_safe") ? "s" : ""), build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o); return k.done(build(k, o.phase || 0) || {}); } });
  // 慢慢變過去，不會一下子跳（時間往回跳＝片段倒帶，就直接到位）；doing＝主角站在 (x, y) 附近做某個動作（開門、拉抽屜……）：0～1
  const ease = goal => { let v = null, last = 0; return (t, o) => { const g = goal(t, o || {}); if (v === null || t < last) v = g; v += (g - v) * Math.min(1, (t - last) * 8); last = t; return v; }; };
  const doing = (k, act, x, y, d) => ease(() => k.using(act, x, y, d) ? 1 : 0);
  const ceil = (k, x, z, q, c) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0, c });      // 天花板上的燈：看不到燈具，只有光
  const plate = (k, x, y, z, t, w, h, bg, c) => { k.use("plain"); k.box(x, y, z, w, h, 1, k.c(bg), { r: .4 }); k.pic(x, y + .5, z + .56, w - 1, h - 1, LINES(bg, [[t, 1, c || "#ffffff"]])); };
  const gilt = (k, list, h) => { k.use("gold"); list.forEach(x => k.box(x, 0, .8, 1.3, h, .9, "gold", { r: .3, seg: 1, mat: "gold" })); };
  // 地上一條彎彎的線（推車的輪痕）：pts＝[[x, z]…]
  const trail = (k, pts, w, c, y) => { k.use("noline"); pts.slice(1).forEach(([x, z], i) => { const [a, b] = pts[i], e = Math.hypot(x - a, z - b); k.at((a + x) / 2, y || .07, (b + z) / 2, -Math.atan2(z - b, x - a) * 180 / Math.PI, () => k.flat(0, 0, 0, e + .3, w, c)); }); };
  // 一疊摺好的布（毛巾、桌巾）、一疊盤子、銀色的餐點蓋
  const linen = (k, x, y, z, n, w, d, list) => { k.use("fabric"); for (let i = 0; i < n; i++) k.box(x, y + i * 2.1, z, w - (i % 2) * .5, 2, d, k.c(list[i % list.length]), { r: .8 }); };
  const plates = (k, x, y, z, n, r) => { k.use("tile"); for (let i = 0; i < n; i++) k.turn(x, y + i * .8, z, [[0, 0], [r * .6, 0], [r, .7], [r, 1], [0, .7]], i % 2 ? "#ffffff" : "#eef3f6", { seg: 24 }); };
  const cloche = (k, x, y, z, r) => { k.use("metal"); k.turn(x, y, z, [[0, 0], [r + .8, 0], [r + .8, .5], [r, .7], [r * .94, r * .4], [r * .6, r * .72], [0, r * .82]], "#e3eaf0", { seg: 26 }); k.ball(x, y + r * .82 + .8, z, 1, 1, 1, "gold", { a: 10, b: 8, mat: "gold" }); };
  const doorTag = (t, bg) => (k, W, H) => { k.use("plain"); k.at(W / 2 - 3.2, H * .46 - 8.4, 1.7, 0, () => { k.box(0, 0, 0, 5.2, 9.4, .5, k.c(bg || "#c8382c"), { r: .5, seg: 1 }); k.pic(0, .8, .3, 4.4, 6.4, (g, w, h) => { R(g, 0, 0, w, h, bg || "#c8382c"); [...t].forEach((c, i) => T(g, c, w * (i % 2 ? .74 : .27), h * (i < 2 ? .28 : .76), h * .42, "#ffffff", { b: 800 })); }); }); };

  /* =========================================================
     雲頂酒店：大廳、保全室、B2 卸貨區、31 樓員工備餐間、32 樓走廊、3202 套房、小備餐間、3201
     ========================================================= */
  /* ---------- 大廳：深色石牆、金線、米白大理石地板 ---------- */
  room("hlobby", (k, ph) => {
    const STONE = { toy: "=#8f6a52", paper: "=#90705a", _: "#58443a" }, NIGHT = { toy: "=#4c3a34", paper: "=#54423a", _: "#3a2c28" }, GREEN = { toy: "=#219a72", paper: "=#2f9a78", _: "#1f7a5c" };
    k.room({ h: 72, wall: { c: STONE, base: NIGHT, crown: NIGHT }, floor: { kind: "tile", c: "#f3ebdc", c2: "#ebe1cd", size: 30 }, doors: { hsec: { kind: "metal", c: "#4a566a", frame: "#33291f", H: 48, sign: "保全室", signC: "#33415e" } }, holes: [[251, 285, 0, 50], [295, 329, 0, 50]], ways: [{ side: "L", at: [40, 76], H: 48, frame: "#a88a54", beyond: "#b9c4c8", sign: "B2", signC: "#33415e" }, { side: "R", at: [26, 62], H: 50, kind: "hole" }], gap: [[152, 208]], lip: NIGHT });
    gilt(k, [56, 106, 222], 72); [33, 92].forEach(z => k.flat(180, .05, z, 360, 2.6, k.c(NIGHT)));
    // 櫃檯：後面一片深色背板「雲頂」，右半邊是一條一條的金線
    k.use("wood"); k.box(164, 18, 1.6, 104, 48, 2.6, k.c(NIGHT), { r: k.v(1.2, .5) }); k.use("gold"); [[164, 19.4, 98, 1], [164, 63.4, 98, 1]].forEach(([x, y, w, h]) => k.box(x, y, 3, w, h, .8, "gold", { r: .3, seg: 1, mat: "gold" })); for (let i = 0; i < 9; i++) k.box(175 + i * 4.4, 22, 3, 1.1, 40, .8, "gold", { r: .3, seg: 1, mat: "gold" }); k.pic(141, 30, 3.2, 46, 26, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "雲頂", w / 2, h * .42, h * .72, "#f0c662", { b: 900 }); R(g, w * .14, h * .84, w * .72, h * .035, "#f0c662"); }, { cut: 1, lit: true });
    k.use("tile"); k.box(163, 0, 20, 110, 20, 11, k.c(NIGHT), { r: k.v(1.4, .4) }); k.use("gold"); for (let i = 0; i < 9; i++) k.box(119 + i * 11, 3, 25.6, 1, 14.4, .7, "gold", { r: .3, seg: 1, mat: "gold" }); [1.4, 18].forEach(y => k.box(163, y, 20, 110.8, 1.1, 11.8, "gold", { r: .3, seg: 1, mat: "gold" })); k.use("tile"); k.box(163, 19.6, 20, 115, 2.4, 14, "#fbf6ec", { r: k.v(1, .4) });
    [[126, 6], [201, -6]].forEach(([x, a]) => k.put("monitor", x, 18, { y: 22, w: 15, h: 9.4, ry: 180 + a, back: 1 })); k.put("phone", 146, 20, { y: 22, c: "ivory", s: .8, off: ph > 0 ? () => true : 0 }); k.use("gold"); k.turn(163, 22, 23, [[0, 0], [2.4, 0], [2.2, 1], [.6, 2], [.5, 2.6], [0, 2.7]], "gold", { seg: 18, mat: "gold" }); k.put("orchid", 214, 19, { y: 22, h: 13, n: 1, fl: 5, c: "#fffaf6", lip: "#e8b84a", s: .8 });
    k.put("crystal", 194, 13, { y: 47, r: 15, n: 4, h: 6 }); k.mark("d4_chand", 194, 50, 29);
    // 電視：第一天放飯店的形象畫面，第二天起是新聞
    k.put("cabinet", 85, 8, { w: 38, d: 11, h: 13, c: "#6d4c3a", rows: [[1, 2, "d"]] }).put("tv", 85, 7, { y: 13, w: 33, h: 19, draw: ph > 0 ? (g, w, h) => { grad(g, 0, 0, w, h, ["#5f8fc8", "#35588c"]); P(g, [[w * .5, h * .7], [w * .54, h * .12], [w * .66, h * .06], [w * .78, h * .12], [w * .82, h * .7]], "#8fb0d0"); for (let i = 0; i < 5; i++) R(g, w * .56, h * (.18 + i * .1), w * .22, h * .04, "#ffe9a8"); O(g, w * .26, h * .34, h * .13, "#f0c8a0"); P(g, [[w * .1, h * .72], [w * .16, h * .52], [w * .36, h * .52], [w * .42, h * .72]], "#8a2a3e"); R(g, 0, h * .7, w, h * .3, "#c8382c"); T(g, "億元古董失竊", w / 2, h * .86, h * .2, "#ffffff", { b: 900 }); } : (g, w, h) => { grad(g, 0, 0, w, h, ["#22304e", "#4a3a5a"]); ART2D.taipei(g, w, h, c => c === "#ffffff" ? "#aab8e0" : sh(c, -.5)); T(g, "雲頂", w * .3, h * .4, h * .34, "#f0c662", { b: 900 }); } }); k.mark("o4_lobbynews", 85, 27, 11);
    // 圓桌上一大盆花
    k.put("table", 180, 37, { w: 26, d: 23, h: 14, round: 1, c: "#5a4034" }).put("vase", 180, 37, { y: 14, h: 8, c: "#1f7a5c", s: 1.25, f: ["#ffffff", "#f4b6cc", "#fff0b8", "#ffffff", "#e8708e", "#fff6e8", "#f4b6cc"], fs: 1.3 });
    // 員工出口的檢查桌：登記表、黃黃的舊公告
    k.put("table", 325, 47, { w: 36, d: 15, h: 16, c: "#8a6a4e" }).put("book", 316, 48, { y: 16, open: 1, s: .85, ry: -8 }).put("pen", 326, 51, { y: 16, ry: 30 }); k.mark("ev_bagcheck", 316, 19, 48); k.at(334, 16, 44, -10, () => k.tilt(0, 0, 0, 0, -14, 0, () => { k.use("plain"); k.box(0, 0, 0, 14, 10, .6, k.c("#e6cf90"), { r: .2, seg: 1 }); k.pic(0, .6, .36, 12.6, 8.6, LINES("#efdca6", [["宴會部推車", 1, "#6a5230"], ["免　檢", 1.35, "#b8382c"]])); k.box(0, 0, -2.4, 9, .8, 5, k.c("#c9a860"), { r: .2, seg: 1 }); })); k.mark("d4_exit", 334, 28, 45); plate(k, 349, 52, .4, "員工出口", 20, 7, "#2f8a5a");
    // 客用電梯兩部、右邊牆上是員工電梯
    [268, 312].forEach((x, i) => k.put("lift", x, 0, { w: 32, h: 50, c: "#e0c890", f: "#a88a54", n: i ? "18" : "1", to: i ? 0 : "hcorr" })); k.zone("R", () => k.at(44, 0, 0, 0, () => F.lift(k, { w: 35, h: 50, deep: 12, c: "#c3ccd4", f: "#7f8b96", n: "1", to: "hsvc" })));
    // 左邊：兩張單人沙發和小圓桌；右邊：沒有靠背的長沙發（後面站著人也看得到）
    k.put("rug", 68, 78, { w: 82, d: 44, round: 1, c: GREEN, b: "#e8d3a0", p: "#2f9a76" }).put("arm", 45, 78, { c: GREEN, ry: 78 }).put("arm", 91, 78, { c: GREEN, ry: -78 }).put("table", 68, 77, { w: 17, d: 16, h: 11, round: 1, c: "#5a4034" }).put("magazine", 68, 77, { y: 11, ry: 20, s: .9 });
    const seats = k.part(0, 0, 0, () => k.put("rug", 279, 82, { w: 84, d: 44, round: 1, c: GREEN, b: "#e8d3a0", p: "#2f9a76" }).put("ottoman", 279, 82, { w: 62, c: GREEN, gold: 1 }).put("pillow", 257, 81, { y: 11, ry: 24, c: "#f0d9a0" }).put("magazine", 290, 83, { y: 11, ry: -14 })); if (k.o.clip) k.tick((t, o) => { seats.visible = !o.near; });
    k.put("plant", 234, 9, { size: 1.15, kind: "palm", pot: "#c9a24a" }).put("plant", 349, 98, { size: .7, kind: "leaf", pot: "#c9a24a", seed: 5 });
    // 旋轉門：地上一圈銅框、深紅的踏墊，兩邊各一條紅龍
    k.use("tile"); [[26, "gold", .3], [24.6, "#3a2c28", .4], [15, "#f3ebdc", .5], [13.6, "#c9a24a", .6]].forEach(([r, c, y]) => k.turn(180, 0, 86, [[0, 0], [r, 0], [r, y], [0, y]], k.c(c), { seg: 44, sz: .62 })); k.near(() => { k.put("mat", 180, 111, { w: 48, d: 12, c: "#8a2436" }); k.use("gold"); [150, 210].forEach(x => { k.rod([x, 0, 116], [x, 9, 116], 1.5, "gold", { mat: "gold" }); k.ball(x, 9.6, 116, 2, 2, 2, "gold", { a: 14, b: 10, mat: "gold" }); }); }); k.put("ropes", 0, 0, { list: [[142, 104], [142, 82]] }).put("ropes", 0, 0, { list: [[218, 104], [218, 82]] });
    ceil(k, 70, 60, .7, "#ffe9c4"); ceil(k, 300, 60, .7, "#ffe9c4");
    // 監視器片段：檢查桌上打開的手提包；旋轉門外面的人行道和馬路
    if (k.o.clip){ const bag = k.part(327, 16, 45, () => k.at(0, 0, 0, -8, () => { const c = k.c("=#5a3a2a"); k.use(k.film ? "leather" : "plain"); k.pad(0, 0, 0, 13, 9, 7.6, c, { e1: .5, e2: .4 }); k.box(0, 7.4, 0, 10.6, 1.2, 5, sh(c, -.4), { r: .5 }); k.tilt(0, 8, -3.4, 0, -24, 0, () => k.box(0, 0, 0, 12, 6, 1, sh(c, .1), { r: .5 })); k.tube([[-3.6, 7.6, 3], [-3, 12, 4.4], [3, 12, 4.4], [3.6, 7.6, 3]], .5, sh(c, -.2)); k.ball(0, 5, 3.9, 1, 1, .5, "gold", { a: 10, b: 8, mat: "gold" }); })); k.tick((t, o) => { bag.visible = !!o.bag; });
      k.floor({ kind: "paving", c: "#c9c2b8", x0: -40, x1: 400, z0: 121, z1: 140, y: -1, slab: 0 }); k.floor({ kind: "asphalt", c: "#565d6b", x0: -40, x1: 400, z0: 141, z1: 230, y: -3.4, slab: 0 }); k.use("rough"); k.box(180, -4, 140.6, 440, 4, 2, k.c("#aab0b6"), { r: .3, seg: 1 }); for (let x = -20; x < 400; x += 46) k.flat(x, -3.2, 186, 24, 1.6, "#f2f2ea"); }
    // 第二天起，櫃檯的小姐一直在接電話
    const desk = { skin: "#f2cfb0", hair: "#3b2a24", hairStyle: "bun", lash: true, top: "#7a2438", bottom: "#2a2430", skirt: true };
    return { ...SKY3.lit(ph), view: 262, edge: k.o.clip ? 178 : undefined, people: () => ph > 0 && !k.o.clip ? [{ id: "clerk", L: desk, x: 158, y: 79, act: "phone", dir: "down", face: 1 }] : [] };
  }, "hotel");

  /* ---------- 保全室：一整面 48 格的螢幕牆、弧形控制台 ---------- */
  room("hsec", (k, ph) => {
    k.room({ h: 66, wall: { c: "#707e98", pat: "board", pc: "#67748e", base: "#2c3442", crown: "#2c3442" }, floor: { kind: "tile", c: "#5d6880", c2: "#546078", size: 16 } });
    k.put("videowall", 161, 1.6, { y: 20, w: 238, h: 40 }); k.mark("o4_monitors", 250, 42, 4); k.light(161, 40, 16, { k: .5, c: "#9fd4ff", gc: "#8fc8ff", s: 170, a: .2 });
    k.put("poster", 20, 1.2, { y: 29, w: 25, h: 31, draw: ART2D.table({ title: "值班表", c: "#33557f", r: 6, n: 3 }) }); k.mark("d4_shift", 20, 46, 2);
    // 控制台：淺灰色檯面、底下一條青色的燈；四台工作站，第一晚最右邊那台還沒開
    k.use("metal"); k.box(169, 0, 31, 218, 3, 16, k.c("#232b38"), { r: .4 }); k.box(169, 2.6, 30, 222, 13, 19, k.c("#3e4a5f"), { r: k.v(1.6, .5) }); for (let i = 0; i < 8; i++) k.box(74 + i * 27, 4.6, 39.6, 23, 9, .9, k.c("#4b5872"), { r: .5 }); k.box(169, 15.2, 30, 226, 2.4, 25, k.c("#d3dae3"), { r: k.v(1.1, .5) }); k.box(169, 13.6, 42.2, 220, .9, .8, "#6fe0ff", { r: .3, seg: 1, mat: "glow" });
    [["cctv_corr", "corridor"], ["cctv_svc", "lift"], ["cctv_lobby", "lobby"], ["cctv_dock", "dock"]].forEach(([id, cam], i) => { const x = 71 + i * 50, off = i === 3 && ph === 0; k.put("monitor", x, 25, { y: 17.4, w: 28, h: 15, draw: (g, w, h) => { if (off){ R(g, 0, 0, w, h, "#1d2533"); T(g, "待機", w / 2, h * .54, h * .26, "#5f7390"); return; } R(g, 0, 0, w, h, "#10151d"); ART2D.cam[cam](g, w, h); R(g, 0, 0, w, h, "rgba(30,60,90,.16)"); R(g, w * .04, h * .06, w * .34, h * .08, "rgba(255,255,255,.8)"); O(g, w * .92, h * .12, h * .05, "#ff5a4a"); } }).put("keyboard", x - 2, 36, { y: 17.4, s: .8 }).put("mouse", x + 11, 36, { y: 17.4 }); k.mark(id, x, 28, 27); });
    k.put("noodles", 246, 35, { y: 17.4, c: "#e8843a", s: 1.1 }).put("cup", 96, 33, { y: 17.4, c: "#4f8fd0" }); k.at(144, 17.4, 27, 0, () => { k.use("plain"); k.box(0, 0, 0, 17, 2, 6, "dark", { r: .5 }); [-5.4, 0, 5.4].forEach((x, i) => { k.box(x, 1.6, 0, 3, 7, 2.4, k.c("#2f3a4c"), { r: .5 }); k.rod([x - .9, 8, 0], [x - .9, 11.4, 0], .34, "dark"); k.ball(x + .8, 7.6, 1.3, .5, .5, .3, i ? "#6fe08a" : "#ffc94a", { a: 8, b: 6, mat: "glow" }); }); });
    [97, 146, 196].forEach((x, i) => k.put("office", x, 52, { ry: 180 + (i - 1) * 16, c: "#2f3a4c", c2: "#3f78b0" }));
    // 右邊：感應器的主機、鑰匙櫃、小印表機
    k.put("servers", 300, 14, { w: 29, d: 14, h: 32 }); k.mark("doc_sensor", 300, 24, 23); k.put("keybox", 303, 0, { y: 36, w: 25, h: 24 }); k.mark("o4_keybox", 303, 49, 3); k.put("table", 278, 70, { w: 33, d: 18, h: 12, c: "#a9b4c2" }).put("printer", 278, 68, { y: 12, s: .92 }); k.mark("doc_motion", 278, 17, 80);
    // 左邊：查房卡的電腦
    k.put("desk", 24, 55, { w: 31, d: 18, c: "#aab6c6", m: "metal", l: "legs", r: "legs" }).put("monitor", 20, 51, { y: Y1, w: 20, h: 13, ry: 12, draw: (g, w, h) => { R(g, 0, 0, w, h, "#17342c"); R(g, 0, 0, w, h * .2, "#2f8a6a"); T(g, "房卡系統", w * .3, h * .11, h * .15, "#e8fff4"); for (let i = 0; i < 5; i++){ R(g, w * .06, h * (.3 + i * .13), w * .22, h * .06, "#7fe8b0"); R(g, w * .36, h * (.3 + i * .13), w * .5, h * .06, "#4fa884"); } } }).put("keyboard", 19, 60, { y: Y1, s: .76 }); k.at(34, Y1, 55, -14, () => { k.use("plain"); k.box(0, 0, 0, 7, 3, 9, k.c("#2f3a4c"), { r: .6 }); k.box(0, 2.9, .6, 4.6, .3, 6, "#fffaf0", { r: .1, seg: 1 }); k.ball(2.4, 3.2, -3, .5, .4, .5, "#6fe08a", { a: 8, b: 6, mat: "glow" }); }); k.mark("doc_card", 22, 33, 55); k.put("chair", 30, 84, { c: "#7f8ca0", seat: "#3f78b0" });
    k.put("cooler", 306, 100).put("bin", 58, 100, { c: "#8f9bb0", h: 11, r: 4.4 }); [80, 240].forEach(x => k.put("tube", x, 20, { y: 66, w: 50 }));
    return { ...SKY3.lit(ph, "cool"), view: 262 };
  }, "hotel");

  /* ---------- B2 卸貨區：月台比車道高一截 ---------- */
  room("hdock", (k, ph) => {
    k.room({ h: 60, lip: 0, wall: { c: "#dbe2e2", pat: "tile", pc: "#d2dada", base: "#4f5a64", crown: "#7a868e", dado: { h: 21, c: "#4a86b8", kind: "tile", rail: "#f0c23a" } }, floor: { kind: "stone", c: "#a9aca6", z1: 72 }, holes: [[39, 77, 0, 48], [300, 326, 0, 46]] });
    k.doorway(300, 326, 46, { kind: "metal", c: "#8391a0", frame: "#4f5a64", sign: "1F 大廳", signC: "#2f8a5a", beyond: "#e8dcc0" }, "hlobby");
    // 冷藏室：地上三個保冷箱壓過的方形印子；門往左邊滑開，冒出一陣白煙
    k.use("floorB"); k.box(58, -1.5, -16, 42, 1.4, 32, k.c("#b9ccd6"), { r: .1, seg: 1 }); k.box(58, -1, -32, 46, 36, 1.4, "#e4f2f8", { r: .1, seg: 1, mat: "upglow" }); [36.4, 79.6].forEach(x => k.box(x, -1, -16, 1.4, 38, 30, k.c("#c3d5de"), { r: .1, seg: 1 })); [[48, -10], [66, -9], [57, -21]].forEach(([x, z]) => { k.flat(x, .02, z, 13, 9.4, "#f6fcff"); k.flat(x, .06, z, 10.6, 7, k.c("#8fa6b4")); }); const cold = k.o.clip ? ease((t, o) => o.cold || 0) : doing(k, "openDoor", 84, 72); k.put("colddoor", 58, 0, { w: 38, h: 48, slide: 1, open: cold }); k.mark("o4_cold", 60, 26, 7); k.put("mist", 58, 3, { list: [[-6, 0, 2, 40, 12], [8, 1, 9, 34, 11], [-2, 0, 16, 44, 10]], on: (o, t) => cold(t, o), drift: 4 });
    // 管理員的小桌
    const D0 = k.o.clip ? -19 : 0; k.put("desk", 42 + D0, 21, { w: 43, d: 15, h: 17, c: "#b98a58" }).put("book", 34 + D0, 22, { y: 17, open: 1, s: .95, ry: -5 }).put("thermos", 57 + D0, 18, { y: 17, s: .8, c: "#3a78b8" }).put("radio", 47 + D0, 17, { y: 17, s: .7, c: "#d8703a" }); k.mark("ev_dock_log", 34, 20, 22); k.put("stool", 24 + D0 / 2, 40, { c: "#4a86b8" }); if (!k.o.clip) k.put("heater", 10, 38, { ry: 40, s: .9 });
    // 紙箱、布巾推車、油壓拖板車
    [[118, 7, 0, 22, 14, 13], [142, 7, 0, 21, 14, 14], [160, 8, 0, 13, 13, 11], [121, 7, 13, 19, 12, 12], [141, 7, 14, 16, 12, 9]].forEach(([x, z, y, w, d, h], i) => k.put("carton", x, z, { y, w, d, h, c: i % 2 ? "#c99a62" : "tan", tag: i % 2, ry: (i % 3 - 1) * 3 })); k.put("cart", 206, 41, { w: 38, d: 21, h: 20, c: "#b9c6d0", f: (q, i) => i ? (linen(q, -9, 0, 0, 4, 15, 16, ["#ffffff", "#f3efe4"]), linen(q, 8, 0, 0, 3, 15, 16, ["#ffffff", "#dfeaf4"])) : linen(q, 0, 0, 0, 3, 31, 16, ["#f3efe4", "#ffffff"]) }); k.put("palletjack", 270, 45, { s: .92 });
    k.pic(212, 30, .9, 62, 17, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "B2 卸貨區", w / 2, h * .54, h * .72, "#33506e", { b: 900 }); }, { cut: 1 }); k.at(171, 24, 0, 0, () => { k.use("paint"); k.box(0, 0, 1, 7, 14, 2, k.c("#e8eef0"), { r: .4 }); k.turn(0, 2, 3, [[0, 0], [2.2, 0], [2.2, 7], [.8, 8.4], [0, 8.4]], "red", { seg: 16 }); }); k.put("wallClock", 100, 0, { y: 46, r: 5, c: "#4f5a64" });
    // 月台邊：黃黑斜紋、橡膠防撞塊；車道上早上的輪胎印還很新
    k.pic(170, .12, 68.4, 340, 7, ART2D.hazard, { lay: 1 }); k.mark("d4_stripe", 150, 1, 67); k.use("rough"); k.box(170, -16, 70.8, 356, 16, 3, k.c("#8e938e"), { r: .3, seg: 1 }); k.use("plain"); [206, 250, 294, 338, 22, 66].forEach(x => k.box(x, -11, 73.4, 6, 9, 3.4, "dark", { r: 1 })); k.floor({ kind: "asphalt", c: "#5c636e", x0: -12, x1: 352, z0: 72, z1: 150, y: -16, slab: 0 }); [-4, 344].forEach(x => { k.use("rough"); k.box(x, -16, 112, 8, 16, 80, k.c("#a9b3b6"), { r: .3, seg: 1 }); }); k.at(0, -16, 0, 0, () => { [212, 332].forEach(x => k.flat(x, .08, 98, 2, 44, k.c("#f0d24a"))); k.put("tyremark", 274, 90, { w: 108, n: 2, gap: 14, t: 3.4, c: "#3a4049" }); k.put("tyremark", 120, 99, { w: 176, t: 3.4, c: "#474d57" }); k.put("cone", 24, 84).put("cone", 190, 82); k.pic(120, .1, 90, 40, 16, (g, w, h) => { g.clearRect(0, 0, w, h); P(g, [[0, h * .36], [w * .6, h * .36], [w * .6, 0], [w, h * .5], [w * .6, h], [w * .6, h * .64], [0, h * .64]], "rgba(255,255,255,.7)"); }, { lay: 1, cut: 1 }); });
    // 月台邊掉著一張送貨單
    k.at(224, .2, 62, 24, () => { k.use("plain"); k.box(0, 0, 0, 9, .2, 6.4, "#ffffff", { r: .05, seg: 1 }); k.pic(0, .24, 0, 8.4, 5.8, LINES("#fbfdff", [["極凍乾冰", 1.2, "#2a6ab8"], ["五股工業區", .8, "#5a6478"]]), { lay: 1 }); }); k.mark("o4_truck", 224, 2, 62);
    // 監視器片段：冷藏室裡（inside）、月台邊（load）的保冷箱，早上來載貨的冷藏車（truck＝離停好的位置還有多遠）
    if (k.o.clip){ const box = (x, y, z, c, ry) => k.part(x, y, z, () => k.at(0, 0, 0, ry, () => F.coolbox(k, { w: 17, d: 13, h: 12, c, t: "極凍乾冰" }))), show = [["inside", box(47, 0, -14, "#8f9bb0", 5)], ["inside", box(47, 12.4, -14, "#d9e2e8", -4)], ["load", box(150, 0, 62, "#8f9bb0", 8)], ["load", box(150, 12.4, 62, "#d9e2e8", -3)]], truck = k.part(236, -16, 97, () => F.reefer(k, { t: "極凍乾冰" })); k.tick((t, o) => { show.forEach(([n, g]) => { g.visible = !!o[n]; }); truck.visible = o.truck !== undefined; truck.position.x = o.truck || 0; }); }
    [64, 200].forEach(x => k.put("tube", x, 18, { y: 60, w: 46 })); ceil(k, 170, 70, .8);
    return { ...SKY3.lit(ph, "cool"), edge: k.o.clip ? 140 : 104 };
  }, "hotel");

  /* ---------- 員工電梯裡面（只有監視器片段才看得到）：不鏽鋼牆、防撞木條、鋼板地 ----------
     o.at 停在哪一層（門外面的樣子）、o.open 門開多少、o.floor 顯示幾樓、o.down 往下 */
  E3.room("auction:svclift", { build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o), W = k.w, M = W / 2, H = 47, S0 = "#c2ccd3"; k.room({ h: 60, wall: { c: "#9aa6ae", pat: "board", pc: S0, base: "#5f6b75", crown: "#7b8790" }, floor: { kind: "tile", c: "#8d979e", c2: "#87919a", size: 12 }, holes: [[M - 21, M + 21, 0, H]], lip: "#5f6b75" });
    k.use("noline"); for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) k.at(3 + i * 6.3, .05, 3 + j * 6.2, (i + j) % 2 ? 45 : -45, () => k.flat(0, 0, 0, 3.4, .7, k.c("#a9b4bb")));
    // 門外：每一層樓不一樣
    const OUT = { 32: ["#e6d6b2", "#a9a39a", "32F"], 31: ["#f1f4f1", "#bf6a50", "31F"], 1: ["#8f6a52", "#f3ebdc", "1F"], B2: ["#a9bccb", "#8a9096", "B2"] }, land = Object.entries(OUT).map(([n, [c, f, t]]) => [n, k.part(0, 0, 0, () => { k.use("floorB"); k.box(M, -1.4, -19, 54, 1.4, 28, k.c(f), { r: .1, seg: 1 }); k.box(M, -1, -33, 60, H + 6, 1.4, k.c(c), { r: .1, seg: 1, mat: "upglow" }); [-1, 1].forEach(s => k.box(M + s * 25, -1, -19, 1.4, H + 4, 28, sh(k.c(c), -.18), { r: .1, seg: 1 })); k.pic(M + 12, 26, -32.1, 17, 9, LINES("#33415e", [[t, 1, "#ffffff"]])); if (n === "B2") k.pic(M, 10, -32.2, 50, 5, ART2D.hazard, {}); })]);
    // 兩片門、門框、上面的樓層顯示
    const c = k.c("#d3dce2"), leaf = [-1, 1].map(s => k.part(M + s * 10.6, .3, -4.4, () => { k.use("metal"); k.box(0, 0, 0, 21, H - .4, 1.8, c, { r: k.v(.5, .2) }); k.box(0, 5, .8, 15, H - 11, .5, sh(c, .14), { r: .3, seg: 1 }); k.box(-s * 9.9, 0, .7, .8, H - .4, .7, sh(c, -.2), { r: .1, seg: 1 }); })); k.use("metal"); [-1, 1].forEach(s => k.box(M + s * 22.6, 0, .4, 3.6, H + 2, 3, "#8a96a0", { r: .6 })); k.box(M, H, .4, 49, 3.2, 3, "#8a96a0", { r: .6 }); k.box(M, -.2, -2.6, 44, .7, 5, "#6f7b85", { r: .2, seg: 1 });
    k.use("plain"); k.box(M + 35, 41, 1, 16, 7, 1.8, "dark", { r: .8 }); const nums = ["32", "31", "18", "5", "1", "B2"].map(n => [n, k.part(M + 37, 41.8, 2, () => k.pic(0, 0, 0, 9, 5.4, (g, w, h) => { R(g, 0, 0, w, h, "#1c1620"); T(g, n, w / 2, h * .55, h * .95, "#ff8a4a", { b: 900 }); }, { lit: true }))]), arrow = [-1, 1].map(s => k.part(M + 30, 42.2, 2, () => k.pic(0, 0, 0, 4.6, 4.6, (g, w, h) => { R(g, 0, 0, w, h, "#1c1620"); P(g, s > 0 ? [[w * .5, h * .12], [w * .9, h * .84], [w * .1, h * .84]] : [[w * .5, h * .88], [w * .9, h * .16], [w * .1, h * .16]], "#ff8a4a"); }, { lit: true })));
    k.tick((t, q) => { const at = String(q.at || 32), a = q.open || 0; land.forEach(([n, g]) => { g.visible = n === at; }); leaf.forEach((g, i) => { g.position.x = (i ? 1 : -1) * a * 19.6; }); nums.forEach(([n, g]) => { g.visible = n === String(q.floor || at); }); arrow.forEach((g, i) => { g.visible = (i === 0) === !!q.down; }); });
    // 樓層按鈕、告示、牆上一圈防撞木條
    k.use("metal"); k.box(M + 35, 14, 1, 12, 24, 1.6, "#dfe6ea", { r: .8 }); ["32", "31", "18", "5", "1", "B2"].forEach((n, i) => { const x = M + 32.4 + (i % 2) * 5.2, y = 32 - (i / 2 | 0) * 6; k.turn(x, y, 1.9, [[0, 0], [1.9, 0], [1.9, .5], [0, .6]], "#fbfdff", { rx: 90, seg: 18 }); k.pic(x, y - 1.2, 2.62, 2.8, 2.4, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, n, w / 2, h * .56, h * .86, "#33415e", { b: 900 }); }, { cut: 1 }); }); k.ball(M + 35, 16.6, 2, 1.5, 1.5, .8, "#e8503a", { a: 14, b: 10 }); plate(k, M - 35, 34, .8, "員工專用", 17, 7, "#33415e"); k.pic(M - 35, 20, .9, 16, 11, LINES("#ffd24a", [["載重", 1, "#3a2c1c"], ["1000 kg", 1, "#3a2c1c"]]));
    k.use("wood"); [8, 17].forEach(y => { [[M - 38, 21], [M + 38, 21]].forEach(([x, w]) => y < 12 && k.box(x, y, 1.6, w, 4, 2.4, k.c("#b98a58"), { r: .7 })); k.zone("L", () => k.box(-31, y, 1.8, 58, 4, 2.6, k.c("#b98a58"), { r: .7 })); k.zone("R", () => k.box(31, y, 1.8, 58, 4, 2.6, k.c("#b98a58"), { r: .7 })); }); ceil(k, M, 34, 1, "#f4fbff");
    return k.done({ ...SKY3.lit(0, "cool") }); } });

  /* ---------- 31 樓員工備餐間：白磁磚、紅磚地 ---------- */
  room("hsvc", (k, ph) => {
    k.room({ h: 62, wall: { c: "#f1f4f1", pat: "tile", pc: "#e8edea", base: "#8d979d", crown: "#c9d2d4" }, floor: { kind: "quarry", c: "#bf6a50", c2: "#b46048" }, holes: [[128, 162, 0, 48]], ways: [{ side: "R", at: [36, 66], H: 46, kind: "metal", c: "#93a0ac", frame: "#66727e", sign: "32F", signC: "#2f8a5a", beyond: "#e0d6c0", to: "hcorr" }] });
    k.put("lift", 145, 0, { w: 33, h: 48, c: "#c3ccd4", f: "#7f8b96", n: "31", to: "hlobby" }); k.mark("d4_lift", 145, 34, 3); plate(k, 172, 34, .4, "刷員工卡", 14, 5.4, "#33415e");
    // 不鏽鋼台、掀蓋式洗碗機；旁邊牆上夾著每次啟動印出來的小紙條
    k.put("preptable", 22, 5.6, { w: 38, d: 10.4, h: 21, f: q => { plates(q, -10, 0, 0, 7, 4.6); plates(q, 0, 0, 0, 5, 4.6); } }).put("dishwasher", 60, 5, { w: 35, d: 9.4, t: "待機" }).put("preptable", 96, 5.6, { w: 34, d: 10.4, h: 21, sink: 0 }); k.use("metal"); k.box(88, 41, 1, 17, 1.2, 1.4, "steel", { r: .4 }); [[82.4, 13], [88, 10], [93.6, 15]].forEach(([x, h], i) => { k.use("plain"); k.box(x, 41.6 - h, 1.2, 4.4, h, .3, "#fffdf4", { r: .05, seg: 1 }); k.pic(x, 41.6 - h, 1.42, 4, h, (g, a, b) => { R(g, 0, 0, a, b, "#fffdf4"); for (let j = 0; j < h / 2; j++) R(g, .5, .8 + j * 2, a * (.5 + (j + i) % 3 * .16), .6, "#8a93a4"); }); }); k.mark("ev_dishlog", 84, 34, 2);
    // 牆上的層架：一格一格的杯架
    k.use("metal"); k.box(22, 40, 4, 38, 1.2, 8, "steel", { r: .4 }); [12, 32].forEach(x => k.put("glassrack", x, 4.4, { y: 41.2, w: 17, d: 7.4, h: 4.4 }));
    // 置物櫃：第三格貼著一張照片，旁邊寫著倒數的字；打開裡面掛著制服
    const LOCK = "#4f7fc0", X = 217, open = doing(k, "openDoor", 222, 76); k.put("lockers", 223, 5.6, { n: 6, u: 13, h: 50, d: 10, c: LOCK, skip: 2 }); k.use("fabric"); k.pad(X - .4, 16, 4.4, 9, 17, 3.6, k.c("#2f3440"), { e1: .5, e2: .5 }); k.box(X, 32.6, 4.4, 9.4, .8, .8, "steel", { r: .3, seg: 1 }); k.put("shoes", X, 6, { y: 2.4, c: "dark", s: .8 }); const leaf = k.part(X - 6, 2, 10.4, () => { const c = k.c(LOCK); k.use("metal"); k.box(6, 0, 0, 11.8, 46, 1.2, c, { r: k.v(.7, .3) }); [41, 39.4, 37.8].forEach(y => k.box(6, y, .7, 6.4, .7, .3, sh(c, -.36), { r: .1, seg: 1, mat: "plain" })); k.box(9.8, 21, .9, 1.2, 4, 1, "steel", { r: .3 }); k.use("plain"); k.box(5, 26.4, .7, 7.6, 7.6, .4, "#ffffff", { r: .1, seg: 1 }); k.pic(5, 27.6, .94, 6.6, 5.8, (g, w, h) => { grad(g, 0, 0, w, h, ["#a8d4f0", "#e8f2f8"]); R(g, 0, h * .7, w, h * .3, "#9aa6b0"); P(g, [[w * .1, h * .34], [w * .9, h * .2], [w * .9, h * .28], [w * .1, h * .42]], "#ffffff"); [["#3a4a60", .36, .16], ["#e8788a", .62, .13]].forEach(([c2, x, r]) => { O(g, w * x, h * .5, h * r * .8, "#f0c8a0"); RR(g, w * (x - .12), h * .6, w * .24, h * .4, 1, c2); }); }); k.box(5.6, 18, .7, 8.4, 4.6, .3, "#ffe680", { r: .1, seg: 1 }); k.pic(5.6, 18.3, .9, 8, 4, LINES("#ffe680", [["倒數", 1, "#c8382c"], ["41 天", 1.2, "#33415e"]])); }); k.tick(t => { leaf.rotation.y = -open(t) * 1.7; }); k.mark("o4_lockers", X, 40, 12);
    // 中間的工作台：盤子、銀色的餐點蓋；布巾車、大垃圾桶
    k.put("preptable", 75, 47, { w: 70, d: 23, h: 20, splash: 0, f: q => { cloche(q, -24, 0, -2, 7); cloche(q, -7, 0, 2, 6.2); plates(q, 9, 0, -3, 8, 5); plates(q, 20, 0, 3, 5, 5); q.put("cutboard", 28, 0, { s: .8 }); } }); k.put("cart", 175, 61, { w: 32, d: 23, h: 20, c: "#b9c6d0", f: (q, i) => linen(q, 0, 0, 0, i ? 4 : 3, 26, 17, ["#ffffff", "#f3efe4", "#dfeaf4"]) }); k.put("bin", 26, 78, { c: "#5f8f6a", h: 16, r: 6.4, lid: 1 }).put("bin", 42, 80, { c: "#8f9bb0", h: 14, r: 5.6, lid: 1 }); k.put("mop", 252, 84, { ry: -10 }).put("bucket", 240, 82, { c: "#f0c23a", water: 1 });
    k.put("wallClock", 116, 0, { y: 48, r: 5, c: "#8d979d" }); [60, 205].forEach(x => k.put("tube", x, 24, { y: 62, w: 48 }));
    return { ...SKY3.lit(ph, "cool") };
  }, "hotel");

  /* ---------- 32 樓走廊：米色花紋壁紙、深木、酒紅地毯 ---------- */
  room("hcorr", (k, ph) => {
    const WOOD = { toy: "=#8a5a44", paper: "=#8d6350", _: "#5c3c30" }, RED = { toy: "=#9c3a4c", paper: "=#a24656", _: "#74283a" }; k.room({ h: 62, wall: { c: "#e6d6b2", pat: "damask", pc: "#dcc99e", base: WOOD, crown: WOOD, dado: { h: 19, c: WOOD, kind: "panel", rail: "gold" } }, floor: { kind: "carpet", c: RED, pat: 0 }, doors: { hpei: { c: WOOD, frame: WOOD, H: 46, beyond: "#c8a884", leaf: doorTag("請勿打擾") }, hsuite: { kind: "skip" }, hsvc: { kind: "metal", c: "#98a2ac", frame: "#727d88", H: 46, beyond: "#dfe6ea" } }, holes: [[180, 232, 0, 48]], ways: [{ side: "L", at: [9, 47], H: 50, kind: "hole" }], lip: WOOD });
    // 地毯：金色的菱形花、兩條金邊；兩道推車的輪痕從 3202 一路通到員工通道門
    k.use("noline"); const G = k.c("#d8ad5c"); [7, 57].forEach(z => k.flat(192, .05, z, 384, 1, G)); for (let x = 12, i = 0; x < 384; x += 20, i++) for (let j = 0; j < 3; j++) k.at(x, .05, 16 + j * 15 + (i % 2) * 7, 45, () => { k.flat(0, 0, 0, 4.6, 4.6, sh(k.c(RED), .2)); k.flat(0, .03, 0, 2.4, 2.4, G); });
    // d＝離推車中線多遠（正的是外側）
    const lane = (d, x0, z0) => { const p = [[x0 - d, 3]]; for (let i = 0; i <= 8; i++){ const u = Math.PI * (1 + i / 16); p.push([x0 + 20 + Math.cos(u) * (20 + d), z0 - Math.sin(u) * (20 + d)]); } for (let i = 0; i <= 8; i++){ const u = Math.PI * (.5 - i / 16); p.push([322 + Math.cos(u) * (20 + d), z0 + Math.sin(u) * (20 + d)]); } p.push([342 + d, 3]); return p; }; [-4.6, 4.6].forEach(d => { trail(k, lane(d, 206, 12), 1.3, sh(k.c(RED), -.22), .1); trail(k, lane(d - 1.4, 213, 6), 1, sh(k.c(RED), -.14), .09); }); k.mark("o4_carpet", 212, 1, 26);
    k.zone("L", () => k.at(-28, 0, 0, 0, () => F.lift(k, { w: 35, h: 50, deep: 12, c: "#e0c890", f: "#a88a54", n: "32", to: "hlobby" })));
    // 3201：門縫底下透出一點光；3202 雙開門；門牌、刷卡鎖
    k.use("plain"); k.box(73, .1, 1.5, 22, .35, 1.4, "#fff0b8", { r: .1, seg: 1, mat: "glow" }); k.light(73, 2, 6, { k: 0, gc: "#ffe6a0", s: 34, a: .5 }); k.mark("o4_3201", 73, 28, 4);
    k.pic(206, 0, -24.8, 58, 50, (g, w, h) => { grad(g, 0, 0, w, h, ["#f3e2bf", "#e2c794"]); R(g, w * .1, h * .1, w * .56, h * .52, "#7a604a"); g.save(); g.beginPath(); g.rect(w * .12, h * .13, w * .52, h * .46); g.clip(); g.translate(w * .12, h * .13); grad(g, 0, 0, w * .52, h * .46, ["#22305a", "#5a4a7a"]); ART2D.taipei(g, w * .52, h * .46, c => sh(c, -.4)); g.restore(); R(g, w * .37, h * .13, w * .02, h * .46, "#7a604a"); R(g, 0, h * .8, w, h * .2, "#a87a50"); RR(g, w * .04, h * .58, w * .56, h * .26, 3, "#f8f1e2"); R(g, w * .8, h * .3, w * .012, h * .52, "#b8923a"); P(g, [[w * .74, h * .34], [w * .87, h * .34], [w * .84, h * .2], [w * .77, h * .2]], "#fff0b8"); }, { lit: true });
    k.doubleDoor(180, 232, 48, { c: WOOD, frame: WOOD, beyond: "#e8d3ae" }, "hsuite"); [[94, "3201"], [241, "3202"]].forEach(([x, t]) => { k.use("gold"); k.box(x, 30, .9, 10, 6, 1.2, "gold", { r: .5, mat: "gold" }); k.pic(x, 30.6, 1.56, 9, 4.8, LINES("#f2d58a", [[t, 1, "#4a2c1e"]])); k.use("plain"); k.box(x, 21, 1, 4.4, 7, 1.6, "dark", { r: .5 }); k.ball(x, 26, 1.9, .6, .6, .3, "#6fe08a", { a: 8, b: 6, mat: "glow" }); });
    if (ph === 0 && !k.o.clip){ k.put("tape", 0, 0, { a: [174, 28, 4], b: [238, 21, 4] }); k.put("marker", 170, 9, { n: 3, s: .7 }); }
    k.put("keypad", 362, 0, { y: 21 }); k.mark("ev_staffdoor", 342, 30, 2); k.use("plain"); k.pic(342, 37.4, .6, 15, 4.4, LINES("#5f6b78", [["員工專用", 1, "#ffffff"]]), {});
    // 壁燈整晚都亮著
    [40, 140, 262, 372].forEach(x => k.put("wallLamp", x, 0, { y: 39, s: .95 })); k.mark("d4_light", 140, 44, 5); k.put("table", 126, 4.6, { w: 40, d: 7.6, h: 16, c: WOOD }).put("vase", 118, 4.6, { y: 16, h: 7, c: "#fffaf0", s: .9, f: ["#ffffff", "#e8708e", "#fff0b8", "#ffffff"], fs: 1.1 }); k.put("plant", 268, 9, { size: .95, kind: "palm", pot: "#c9a24a" });
    k.put("frame", 28, 0, { y: 28, w: 19, h: 17, c: "gold", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#f4e3c0", "#e0b888"]); O(g, w * .62, h * .36, h * .16, "#d8604a"); P(g, [[0, h], [w * .3, h * .5], [w * .56, h * .8], [w * .8, h * .56], [w, h * .74], [w, h]], "#7a5a6a"); } }).put("frame", 304, 0, { y: 26, w: 28, h: 19, c: "gold", draw: ART2D.inkland }); k.put("cam", 322, 0, { y: 53, turn: -50, s: .8 });
    return { ...SKY3.lit(ph) };
  }, "hotel");

  /* ---------- 3202 客廳・展示區：整面落地窗、白色鋼琴、玻璃展示櫃 ----------
     k.o.set："party"＝酒會當天（貔貅還在、香檳、點心台）、"late"＝散場以後（真相重現）
     o.case 櫃子：full 關著、wide 門開著、fog 有霧、mist 薄薄的霧；o.what 裡面：jade 貔貅、none 只有絲綢小袋、bare 空的、ice 小袋和乾冰（o.ice 剩下幾成）
     o.hood 絨布罩：1 罩著、.5 半透明（看得到裡面）；o.mist 櫃子底下湧出來的白霧；o.uv 紫外線燈照著 */
  room("hsuite", (k, ph) => {
    const set = k.o.set || "", party = set === "party", late = set === "late", first = ph === 0 && !set, TEAL = { toy: "=#3f8290", paper: "=#4a8592", _: "#2f5f6b" }, IVORY = "#f4ead6", RED = { toy: "=#a02a3c", paper: "=#a23848", _: "#841f30" };
    k.room({ h: 72, wall: { c: "#f1e7d2", pat: "stripe", pc: "#ecdfc4", base: "#c9b48a", crown: "gold" }, floor: { kind: "parquet", c: "#b98a5e", c2: "#a87a50", size: 13 }, win: [{ x: 248, y: 5, w: 256, h: 60, view: SKY3.win(set ? "night" : ph, ART2D.taipei), frame: "#7a604a", nx: 5 }], doors: { hpantry: { c: "#8a5e46", frame: "#6b4635", H: 46, beyond: "#dfe9dc" }, hcorr: { c: "#6d4536", frame: "#50332a", H: 48, beyond: "#d9b98c" } }, lip: "#6b4635" });
    // 冷氣出風口、掛畫、照著展示櫃的一盞投射燈
    k.use("plain"); k.box(36, 57, .8, 44, 7, 1.4, "white", { r: .6 }); for (let i = 0; i < 5; i++) k.box(36, 58.2 + i, 1.7, 40, .5, .4, "#a9b0ba", { r: 0, seg: 1 }); k.mark("d4_vent", 36, 60, 3); k.put("frame", 82, 0, { y: 48, w: 34, h: 18, c: "gold", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#2f5f6b", "#1f3f4c"]); [["#e8c878", .3, .5, .3], ["#d8705a", .62, .4, .2], ["#f4ead6", .74, .66, .14]].forEach(([c, x, y, r]) => O(g, w * x, h * y, h * r, c)); } });
    k.use("gold"); k.rod([112, 67, 5], [380, 67, 5], .9, "gold", { mat: "gold" }); [[128, 24], [366, 22]].forEach(([x, w]) => { k.use("fabric"); const c = k.c("#f6ecd8"), n = 5; for (let i = 0; i < n; i++) k.pad(x - w / 2 + w * (i + .5) / n, 1.4, 4.4 + (i % 2) * 1.6, w / n + 1.4, 65, 4, i % 2 ? c : sh(c, -.05), { e1: .3, e2: .8 }); k.use("gold"); k.box(x, 26, 7.4, w + 1, 2, 1.2, "gold", { r: .6, mat: "gold" }); });
    // 展示櫃：櫃門往旁邊開著，玻璃裡面還有一層淡淡的霧；紅木座、濕濕的墨綠色絲綢小袋
    const caseOf = o => set ? o.case || "full" : first ? "open" : "shut", X0 = 80, Z0 = 28; k.put("showcase", X0, Z0, { w: 42, d: 22, h: 24, g: 22, c: "#3a2c2c", t: "翠玉貔貅", sideDoor: 1, open: ease((t, o) => { const c = caseOf(o); return c === "open" || c === "wide" ? 1 : 0; }), fog: ease((t, o) => set ? { fog: 1, mist: .4 }[o.case] || 0 : first ? .34 : 0), f: q => {
      F.rosestand(q, { w: 18, d: 11, h: 3.4 }); if (!party) q.flat(1.8, 3.5, .4, 9, 6, "#f4f8fa"); const silk = c => q.at(-4.6, 3.4, 1, 12, () => { q.use("fabric"); q.pad(0, 0, 0, 9, 2.6, 7, q.c(c), { e1: .7, e2: .5 }); q.tube([[-2.4, 2.2, -2.4], [0, 3, -3.2], [2.6, 2.2, -2.4]], .34, "gold"); });
      if (first) silk({ toy: "=#2a6a4c", paper: "=#2f6a50", _: "#1f4c38" }); if (set){ const full = q.part(0, 3.4, 0, () => { q.use("fabric"); q.pad(0, 0, 0, 15, 1.6, 9.4, q.c({ toy: "=#2a6a4c", paper: "=#2f6a50", _: "#1f4c38" }), { e1: .5, e2: .4 }); q.at(0, 1.4, 0, 0, () => F.pixiu(q, {})); }), bag = q.part(0, 0, 0, () => silk({ toy: "=#2a6a4c", paper: "=#2f6a50", _: "#1f4c38" })), ice = q.part(1.8, 3.4, .4, () => { q.use("plain"); q.box(0, 0, 0, 9, 4.6, 6, "#f6fbff", { r: .5 }); }); q.tick((t, o) => { const c = o.case || "full", s = o.what || (c === "full" || c === "wide" ? "jade" : "none"), left = o.ice ?? 1; full.visible = s === "jade"; bag.visible = s === "none" || s === "ice"; bag.scale.y = s === "ice" ? .5 + left * .7 : 1; ice.visible = s === "ice"; ice.scale.setScalar(left); }); } } });
    k.light(X0, 60, 30, { k: party ? 1 : .5, c: "#fff0d0", s: 0 }); k.mark("ev_case", 96, 36, 38).mark("ev_pouch", 72, 31, 36).mark("ev_stand", 85, 31, 34);
    // 深紅色的絨布罩：掀在一旁；散場以後罩在櫃子上（o.hood）
    if (!party){ if (!set) k.put("velvet", 121, 39, { w: 30, d: 21, h: 10, c: RED }); else { const on = k.part(0, 0, 0, () => k.at(X0, 0, Z0, 0, () => F.velvet(k, { over: 1, w: 46, d: 26, h: 49, c: RED }))), off = k.part(0, 0, 0, () => linen(k, 130, 0, 14, 4, 20, 13, [RED])), thin = k.part(X0, .4, Z0, () => { k.use("plain"); k.box(0, 0, 0, 46, 49, 26, "#e0506a", { r: 1.4, mat: "glass" }); k.box(0, 0, 0, 46.8, 1.4, 26.8, "gold", { r: .4, mat: "plain" }); }, { cast: false }); k.tick((t, o) => { on.visible = o.hood === 1; thin.visible = o.hood === .5; off.visible = !o.hood; }); } } k.mark("ev_hood", 121, 10, 40);
    // 白色蝴蝶蘭，花盆前面一張卡片
    k.put("table", 201, 8, { w: 42, d: 13, h: 16, c: "#8a5e46" }); [[189, 2], [201, 5], [213, 8]].forEach(([x, s], i) => k.put("orchid", x, 7, { y: 16, h: 18 - (i % 2) * 2, n: 2, fl: 5, seed: s, c: "#fffdfa", lip: "#f0c85a", pot: "#dfe8e4" })); k.put("tentcard", 201, 13, { y: 16, w: 13, h: 5, t: "富安產險", s: .9 }); k.mark("o4_flowers", 201, 30, 11).mark("d4_view", 166, 42, 5).mark("ev_window", 334, 40, 5);
    // 白色三角鋼琴，琴蓋上一張曲目單
    k.put("piano", 321, 53, { w: 62, d: 42 }).put("pianostool", 324, 90, { c: "#f0e8da" }); k.at(303, 21.4, 46, -12, () => { k.use("plain"); k.box(0, 0, 0, 8, .2, 11, "#fffdf4", { r: .05, seg: 1 }); k.pic(0, .22, 0, 7, 10, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "曲目", w / 2, h * .14, h * .12, "#7a604a", { b: 800 }); for (let i = 0; i < 6; i++) R(g, w * .16, h * (.28 + i * .11), w * (.5 + (i % 3) * .1), h * .03, i === 5 ? "#c8382c" : "#8a93a4"); }, { lay: 1 }); }); k.mark("o4_piano", 303, 23, 46);
    // 沙發、玻璃茶几：目錄、三支香檳杯（一支有口紅印）
    k.put("rug", 206, 82, { w: 168, d: 66, c: TEAL, b: "#e3cd98", kind: "border0" }).put("sofa", 205, 55, { w: 112, n: 4, c: IVORY, cu: ["#3f7f8c", "#e0b45c"] }).put("glasstable", 205, 87, { w: 74, d: 19, h: 13 }); k.put("floorLamp", 268, 44, { h: 40, c: "gold" }); if (!party) k.put("table", 138, 56, { w: 15, d: 14, h: 13, round: 1, c: "#8a5e46" }).put("deskLamp", 138, 55, { y: 13, c: "gold", s: .9 });
    k.at(184, 13, 87, 8, () => { k.use("plain"); k.box(0, 0, 0, 10, 1.2, 13, "#23362f", { r: .3 }); k.pic(0, 1.24, 0, 9.2, 12, (g, w, h) => { R(g, 0, 0, w, h, "#2a4a3e"); T(g, "瀚古", w / 2, h * .16, h * .13, "#e8c878", { b: 900 }); R(g, w * .1, h * .28, w * .8, h * .5, "#f1e9d6"); O(g, w * .46, h * .58, w * .2, "#4fb87a", h * .1); O(g, w * .64, h * .5, w * .1, "#4fb87a"); T(g, "春拍預展", w / 2, h * .88, h * .08, "#e8c878"); }, { lay: 1 }); }); k.mark("ev_catalog", 184, 16, 88);
    if (!late) [[214, 86, 0], [221, 90, 1], [228, 85, 0]].forEach(([x, z, lip]) => k.put("flute", x, z, { y: 13, s: 1.1, lip, fill: "#f4dc8a" })); k.mark("o4_glasses", 221, 21, 90);
    // 大理石吧台：冰桶、空香檳瓶
    k.use("wood"); k.box(38, 0, 99, 52, 19.6, 19, k.c("#6b4635"), { r: k.v(1.4, .5) }); [-16, 0, 16].forEach(x => k.box(38 + x, 3, 108.4, 13.4, 13, .8, k.c("#7d5442"), { r: .5 })); k.use("tile"); k.box(38, 19.4, 99, 57, 2.6, 24, "#f7f2ea", { r: k.v(1.1, .5) }); k.use("gold"); k.rod([13, 3, 112], [63, 3, 112], .8, "gold", { mat: "gold" }); [16, 38, 60].forEach(x => k.rod([x, 3, 109], [x, 3, 112], .5, "gold", { mat: "gold" }));
    k.put("bucket", 24, 96, { y: 22, r: 4.6, h: 7.4, c: "#dfe6ec", m: "metal", ice: 1 }); k.at(25.6, 25, 95, 0, () => k.tilt(0, 0, 0, 0, 0, -16, () => F.bottle(k, { c: "#2f6a48", h: 12, r: 1.8, label: "#f0d58a", cap: "gold" }))); [[38, 96], [44, 99], [50, 95]].forEach(([x, z]) => k.put("bottle", x, z, { y: 22, c: "#2f6a48", h: 12, r: 1.8, label: "#f0d58a", cap: party ? "gold" : "#2f6a48" })); if (party) [[34, 104], [41, 105], [48, 104], [55, 105]].forEach(([x, z]) => k.put("flute", x, z, { y: 22, fill: "#f4dc8a" })); k.mark("ev_bar", 40, 30, 98);
    if (first){ [[1, 54, 45], [2, 137, 45]].forEach(([n, x, z]) => k.put("marker", x, z, { n, s: .8 })); }
    if (party){ k.put("mist", X0, Z0 + 13, { list: [[-15, 0, 0, 50, 22], [15, 0, 2, 54, 24], [-2, 0, 8, 74, 19], [-38, 0, -2, 40, 16], [36, 0, 4, 44, 17], [-20, 0, 13, 52, 13], [18, 0, 15, 56, 13]], on: o => o.mist || 0, drift: 6 }); k.light(129, 21, 60, { k: 0, gc: "#8f6aff", s: 17, a: .6, on: o => !!o.uv }); k.light(X0, 42, Z0 + 4, { k: 0, gc: "#bfffe0", s: 46, a: .5, on: o => o.mist > .4 }); }
    // 酒會：點心台、展示櫃前面的紅龍
    if (party){ k.put("table", 330, 112, { w: 64, d: 18, h: 17, c: "white", cloth: "white" }); [[306, 0], [322, 1], [338, 2], [354, 0]].forEach(([x, i]) => { plates(k, x, 17.6, 112, 2, 6); k.use("plain"); for (let j = 0; j < 5; j++) k.ball(x + Math.cos(j * 1.26) * 3, 20, 112 + Math.sin(j * 1.26) * 3, 1.3, 1.1, 1.3, k.c([["#d8705a", "#f4e3c0"], ["#7a4a34", "#f0c85a"], ["#e8a0b4", "#ffffff"]][i][j % 2]), { a: 10, b: 8 }); }); }
    ceil(k, 200, 84, party ? 1 : .8, "#ffe6bf");
    return { ...SKY3.lit(set ? "night" : ph), view: 262 };
  }, "hotel");

  /* ---------- 3202 小備餐間：淺綠磁磚、黃銅層架 ---------- */
  room("hpantry", (k, ph) => {
    const late = k.o.set === "late", first = ph === 0 && !late; k.room({ h: 58, wall: { c: "#d3e6d3", pat: "tile", pc: "#c8decb", base: "#6f8f7c", crown: "#eef4ea" }, floor: { kind: "check", c: "#f0eee2", c2: "#a9bfae", size: 13 }, lip: "#6f8f7c" });
    k.put("preptable", 74, 5.4, { w: 132, d: 10.4, h: 21, sink: -41 }); k.mark("o4_sink", 33, 24, 7);
    // 砧板和冰鑿：幾道新刮痕、一碰就變成白煙的碎屑
    k.at(68, 21, 5.4, 0, () => { k.use("wood"); k.box(0, 0, 0, 21, 1.2, 8.6, k.c("#d8b07a"), { r: .5 }); k.use("noline"); [[-4, 24], [1, -18], [4, 30], [-1, 8]].forEach(([x, a]) => k.at(x, 1.26, .4, a, () => k.flat(0, 0, 0, 7, .4, k.c("#9a6f42")))); if (ph === 0 || late){ k.use("plain"); [[-6, -2], [-3, 1.6], [2, 2.4], [5, -1.4], [0, -2.6]].forEach(([x, z], i) => k.at(x, 1.2, z, i * 40, () => k.box(0, 0, 0, 1.5, .9, 1.1, "#ffffff", { r: .2 }))); F.mist(k, { list: [[0, 1, 4, 24, 7]], drift: 1.6 }); } if (!late) k.at(7.4, 1.4, 1.6, -62, () => { k.use("wood"); k.rod([0, .9, 0], [0, .9, 6], .95, "#8a5434"); k.use("metal"); k.rod([0, .9, -7], [0, .9, 0], .42, "steel", { r1: .42 }); k.rod([0, .9, -9], [0, .9, -7], .08, "steel", { r1: .42 }); }); }); k.mark("ev_pick", 70, 25, 7);
    // 電子秤：秤盤上一圈長方形的乾水痕
    k.at(103, 21, 5.4, 0, () => { k.use("metal"); k.box(0, 0, 0, 17, 3, 9, "steel", { r: .8 }); k.box(0, 3, -.6, 15, .8, 7.4, "#e6edf2", { r: .4 }); k.use("noline"); [[0, -3.2, 8, .5], [0, 1.6, 8, .5], [-4, -.8, .5, 5], [4, -.8, .5, 5]].forEach(([x, z, w, d]) => k.flat(x, 3.84, z, w, d, k.c("#a9b8c0"))); k.pic(0, .5, 4.56, 8, 2.2, LINES("#1e2c26", [[late ? "0 g" : "527 g", 1, "#7fe8a0"]]), { lit: true }); }); k.mark("ev_scale", 103, 26, 6);
    // 真相重現：砧板上的乾冰（o.ice＝block）、放到秤上（scale）；地上打開的藍色保冷箱（o.cool）
    if (late){ const block = k.part(66, 22.4, 5.4, () => { k.use("plain"); k.at(0, 0, 0, 8, () => k.box(0, 0, 0, 10, 5.4, 6.6, "#f8fcff", { r: .5 })); }), done = k.part(103, 24.9, 4.8, () => { k.use("plain"); k.box(0, 0, 0, 8.4, 4.4, 5.6, "#f8fcff", { r: .4 }); k.pic(0, -3.4, 5.26, 8, 2.2, LINES("#1e2c26", [["527 g", 1, "#7fe8a0"]]), { lit: true }); }), cool = k.part(150, 0, 42, () => F.coolbox(k, { w: 27, d: 19, h: 14, c: "#3a6ac8", open: 1, f: q => q.at(0, 4.6, 0, 0, () => F.dryice(q, { n: 16, w: 23, d: 15, fog: 0 })) })); k.put("mist", 150, 42, { list: [[-6, 11, 11, 32, 12], [7, 11, 12, 30, 11]], on: o => o.cool ? 1 : 0, drift: 3 }); k.put("mist", 103, 10, { list: [[0, 22, 0, 22, 7]], on: o => o.ice === "scale" ? .9 : 0, drift: 2 }); k.tick((t, o) => { block.visible = o.ice === "block"; done.visible = o.ice === "scale"; cool.visible = !!o.cool; }); }
    // 一疊繡著標誌的白色餐巾
    k.use("fabric"); for (let i = 0; i < 6; i++) k.box(127, 21 + i * 1.3, 5.2, 14 - (i % 2) * .4, 1.2, 8.4, i % 2 ? "#ffffff" : "#f3f1ea", { r: .5 }); k.at(127, 28.9, 5.2, 0, () => { k.use("gold"); [-1.5, 1.5].forEach(x => k.box(x, 0, 1.6, 2, .24, 2, "gold", { r: .2, seg: 1, mat: "gold" })); }); k.mark("ev_napkins", 127, 31, 6);
    k.use("wood"); k.box(74, 37, 4, 118, 1.4, 7.6, k.c("#a87a50"), { r: .5 }); k.use("gold"); [20, 56, 92, 128].forEach(x => k.tube([[x, 31, .6], [x, 36, 1.4], [x, 37, 7]], .5, "gold", { mat: "gold" })); for (let i = 0; i < 6; i++) k.put("wine", 22 + i * 6.4, 4, { y: 38.4, fill: 0, s: .95 }); plates(k, 72, 38.4, 4, 6, 3.6); plates(k, 82, 38.4, 4, 4, 3.6); [["#c8a05a", 96], ["#8a5a3a", 103], ["#e6dcc0", 110], ["#5f8f6a", 117]].forEach(([c, x]) => { k.use("tile"); k.turn(x, 38.4, 4, [[0, 0], [2.4, 0], [2.6, .6], [2.6, 5.4], [2, 6.4], [0, 6.4]], k.c(c), { seg: 18 }); k.ball(x, 45.4, 4, .8, .7, .8, "#8a5434", { a: 10, b: 8 }); });
    // 小冰箱、香檳冰桶（已經融成一桶水）
    k.put("fridge", 171, 8, { w: 28, d: 15, h: 34, c: "#f3f6f4", low: 0, door: doing(k, "openDoor", 198, 66) }); k.mark("d4_fridge", 171, 26, 17); k.at(175, 0, 28, 0, () => { k.blob(0, 0, 22, 20); k.use("metal"); [0, 120, 240].forEach(a => { const u = a * Math.PI / 180; k.rod([Math.sin(u) * 7, .3, Math.cos(u) * 7], [Math.sin(u) * 3.4, 17, Math.cos(u) * 3.4], .7, "steel"); }); k.ring(0, 17, 0, 6, .7, "steel", { rx: 90 }); k.at(0, 11, 0, 0, () => F.bucket(k, { y: 1, r: 6, h: 11, c: "#dfe6ec", m: "metal" })); k.use("plain"); k.turn(0, 21.4, 0, [[0, 0], [5.5, 0], [5.5, .3], [0, .3]], "#a8d8ec", { seg: 24, mat: "water" }); [[-2, 1.4], [2.4, -1], [.6, 2.6]].forEach(([x, z], i) => k.at(x, 21.3, z, i * 34, () => k.box(0, 0, 0, 1.8, 1, 1.6, "#eef9fd", { r: .3, mat: "glass" }))); }); k.at(177, 14, 26, 0, () => k.tilt(0, 0, 0, 0, -6, -14, () => F.bottle(k, { c: "#2f6a48", h: 13, r: 1.9, label: "#f0d58a", cap: "gold" }))); k.mark("o4_bucket", 172, 24, 33);
    k.put("cart", 24, 58, { w: 28, d: 18, h: 19, c: "#d8b45a", m: "gold", f: (q, i) => i ? [[-8, 0], [-2, 2], [4, -1]].forEach(([x, z], j) => q.put("bottle", x, z, { c: ["#2f6a48", "#8a3a2c", "#3a4a6a"][j], h: 10 })) : plates(q, 0, 0, 0, 6, 5) }); k.put("bin", 190, 66, { c: "#6f8f7c", h: 13, r: 5, lid: 1 }); k.put("tube", 74, 20, { y: 58, w: 50 });
    return { ...SKY3.lit(late ? "night" : ph, "cool") };
  }, "hotel");

  /* ---------- 3201 林佩珊的套房：灰紫、淺褐，收得整整齊齊 ---------- */
  room("hpei", (k, ph) => {
    k.room({ h: 64, wall: { c: { toy: "=#d3c3cd", paper: "=#d6c8d0", _: "#d9c9d2" }, pat: "damask", base: "#7d6672", crown: "#f3ece8", dado: { h: 17, c: "#a48c98", kind: "panel" } }, floor: { kind: "carpet", c: "#b9a5a0", c2: "#ab958f" }, win: [{ x: 203, y: 20, w: 98, h: 38, view: SKY3.win(ph, ART2D.taipei), frame: "#f3ece8", nx: 3, curtain: "#8f7484", open: .8, long: 1 }], lip: "#7d6672" });
    k.put("bed", 58, 32, { w: 76, d: 62, h: 28, c: "#7d5a50", cover: "#8f7484", sheet: "#fbf6f0" }); k.put("frame", 58, 0, { y: 36, w: 38, h: 20, c: "gold", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#efe0e4", "#d8c0cc"]); [["#a88a9c", .24], ["#8f7484", .5], ["#c8a8a0", .74]].forEach(([c, x], i) => O(g, w * x, h * (.6 - i % 2 * .16), h * .26, c)); } });
    // 床頭櫃：一支專業的紫外線手電筒
    k.put("cabinet", 111, 7, { w: 21, d: 12, h: 15, c: "#7d5a50", rows: [[1, 1, "d"], [1, 1, "d"]] }).put("deskLamp", 105, 5, { y: 15, c: "gold", s: .8 }); k.at(114, 16.4, 9, -28, () => { k.use("metal"); k.turn(-6, 0, 0, [[0, 0], [1.3, 0], [1.3, 8], [2.1, 9.6], [2.1, 11.6], [0, 11.6]], "#2b2f3a", { rz: -90, seg: 18 }); k.turn(5.5, 0, 0, [[0, 0], [1.8, 0], [1.8, .2], [0, .2]], "#9a7aff", { rz: -90, seg: 18, mat: "glow" }); k.ring(-1, 0, 0, 1.4, .22, "#8a6ae0", { ry: 90, a: 18, b: 5 }); }); k.light(121, 17, 14, { k: 0, gc: "#a88aff", s: 20, a: .4 }); k.mark("ev_uv", 114, 19, 10); k.put("arm", 106, 41, { c: "#a48c98" });
    // 書桌：翻開的舊圖錄
    k.put("desk", 190, 23, { w: 62, d: 23, c: "#8a6458" }).put("deskLamp", 214, 17, { y: Y1, c: "gold" }).put("chair", 199, 44, { c: "#8a6458", seat: "#a48c98", ry: 168 }); k.at(182, Y1, 25, -5, () => { k.use("plain"); k.box(0, 0, 0, 25, .8, 15.4, k.c("#a8794a"), { r: .3 }); [-1, 1].forEach(s => k.box(s * 6.1, .7, 0, 11.8, 1.1, 14.2, "#efe0b8", { r: .5 })); k.pic(-6.1, 1.86, 0, 11, 13.4, (g, w, h) => { R(g, 0, 0, w, h, "#f0e2ba"); for (let i = 0; i < 9; i++) R(g, w * .12, h * (.1 + i * .09), w * (.76 - (i % 4 === 3 ? .3 : 0)), h * .03, "#8a744e"); }, { lay: 1 }); k.pic(6.1, 1.86, 0, 11, 13.4, (g, w, h) => { R(g, 0, 0, w, h, "#f0e2ba"); R(g, w * .12, h * .08, w * .76, h * .5, "#d8c794"); O(g, w * .44, h * .38, w * .18, "#5a9a70", h * .11); O(g, w * .64, h * .28, w * .1, "#5a9a70"); for (let i = 0; i < 3; i++) R(g, w * .14, h * (.66 + i * .08), w * .7, h * .03, "#8a744e"); T(g, "37", w * .84, h * .94, h * .07, "#8a744e"); }, { lay: 1 }); }); k.mark("ev_1998", 186, 21, 26);
    k.put("opencase", 217, 68, { w: 40, d: 26, c: "#4f7a78", list: ["#f0e4d4", "#a86a88", "#e6dff0", "#5a7a8a"] }); k.mark("o4_peibag", 217, 10, 68).mark("d4_peiview", 236, 42, 5);
    k.put("floorLamp", 256, 14, { h: 38 }); k.put("rug", 160, 62, { w: 58, d: 30, round: 1, c: "#a48c98", b: "#efe4e2" }); ceil(k, 130, 60, .7, "#ffe6d0");
    return { ...SKY3.lit(ph), poses: [{ at: [106, 104], x: 106, z: 45, up: k.v(4.4, 2.4), head: 8 }] };
  }, "hotel");

  /* =========================================================
     大安分局：刑事組辦公室、偵訊室；刑大鑑識中心
     ========================================================= */
  const MARCH = { m: "3 月", first: 0, days: 31 };
  // 平常一個樣子，主角在旁邊做某個動作的時候換成另一個樣子（拉開抽屜……）
  const flip = (k, act, x, y, rest, used) => { const a = k.part(0, 0, 0, rest), b = k.part(0, 0, 0, used); k.tick(() => { const u = k.using(act, x, y); a.visible = !u; b.visible = u; }); b.visible = false; };
  const sheet = (k, x, y, z, ry, w, d, draw) => k.at(x, y, z, ry, () => { k.use("plain"); k.box(0, 0, 0, w, .24, d, "#fffdf6", { r: .05, seg: 1 }); if (draw) k.pic(0, .27, 0, w - .4, d - .4, draw, { lay: 1 }); });

  /* ---------- 刑事組辦公室：灰藍色地毯磚、白桌子、玻璃隔板 ---------- */
  room("pdesk", (k, ph) => {
    k.room({ h: 60, wall: { c: "#e4ebf1", base: "#56657c", crown: "#56657c", dado: { h: 12, c: "#8fa3bd", kind: "paint", rail: "#56657c" } }, floor: { kind: "check", c: "#8a9ab0", c2: "#7f90a8", size: 18 }, win: [{ x: 225, y: 21, w: 50, h: 28, view: SKY3.win(ph, "city"), frame: "#c3ccd6", nx: 2, blind: .34 }], doors: { pinterview: { kind: "flat", c: "#5f7fa8", frame: "#445470", H: 46, sign: "偵訊室", signC: "#33415e", beyond: "#e4d6bc" } }, lip: "#56657c", gap: [[140, 180]] });
    // 白板：酒店的平面圖，三個字被紅筆圈起來
    k.put("board", 138, 0, { y: 17, w: 86, h: 35, kind: "white" }); k.pic(138, 18.6, 1.9, 82, 31.6, (g, w, h) => { R(g, 0, 0, w, h, "#fbfdff"); g.strokeStyle = "#33557f"; g.lineWidth = .5; g.strokeRect(w * .05, h * .14, w * .46, h * .66); [[.05, .5, .51, .5], [.2, .14, .2, .5], [.36, .5, .36, .8]].forEach(([a, b, c, d]) => L(g, [[w * a, h * b], [w * c, h * d]], "#33557f", .45)); [["3202", .28, .32], ["3201", .12, .32], ["電梯", .13, .66], ["員工通道", .42, .66]].forEach(([t, x, y]) => T(g, t, w * x, h * y, h * .085, "#5a6f8c")); [[.24, .42], [.44, .56]].forEach(([x, y]) => O(g, w * x, h * y, h * .03, "#e0443a")); L(g, [[w * .25, h * .43], [w * .33, h * .54], [w * .43, h * .56]], "#e0443a", .4); T(g, "江明哲", w * .75, h * .44, h * .23, "#26324a", { b: 900 }); g.strokeStyle = "#e0342c"; g.lineWidth = .9; [0, .05].forEach(d => { g.beginPath(); g.ellipse(w * .75, h * .44, w * (.2 + d * .3), h * (.24 + d), -.06, .3, 6.5); g.stroke(); }); [[.62, .8, .26], [.62, .88, .2]].forEach(([x, y, e]) => L(g, [[w * x, h * y], [w * (x + e), h * y]], "#7a8aa4", .4)); }); k.mark("o4_board", 138, 42, 3);
    // 沙發：昨晚睡過，枕頭和薄被還皺成一團
    k.put("sofa", 44, 20, { w: 68, n: 2, c: { toy: "=#4c5a74", paper: "=#56637c", _: "#39465e" }, m: "leather" }); k.at(24, 13, 21, 14, () => F.pillow(k, { w: 14, d: 11, c: "#f6f1e6" })); k.at(58, 11.6, 22, -8, () => F.drape(k, { w: 27, d: 20, c: "#c8705a", base: (x, z) => .6 + Math.sin(x * .7 + z * .4) * .5, up: [[-5, 6, -2, 7, 6], [6, 4.6, 3, 6, 5], [1, 5, 5, 8, 4]] })); k.mark("d4_sofa", 46, 20, 22);
    // 兩張白桌子，中間一片玻璃隔板
    [[139, "#2f3a4c"], [205, "#2f3a4c"]].forEach(([x, c], i) => { k.put("desk", x, 31, { w: 60, d: 25, c: "#f4f6f9", l: "legs", r: "drawers" }).put("monitor", x - 4, 26, { y: Y1, w: 23, h: 14, draw: (g, w, h) => { R(g, 0, 0, w, h, i ? "#2f5f8c" : "#e8eef4"); if (i) for (let j = 0; j < 4; j++) R(g, w * .08, h * (.16 + j * .2), w * (.7 - j % 2 * .24), h * .1, "#8fc0e4"); else { R(g, 0, 0, w, h * .16, "#5f7fa8"); for (let j = 0; j < 5; j++) R(g, w * .08, h * (.28 + j * .13), w * (.8 - j % 3 * .2), h * .05, "#9fb0c4"); } } }).put("keyboard", x - 5, 37, { y: Y1, s: .8 }).put("office", x - 2, 58, { c, c2: "#4f7fc0", ry: 172 + i * 14 }); }); k.use("plain"); k.box(172, 17.4, 30, 1, 13, 24, "#cfe8f2", { r: .3, seg: 1, mat: "glass" }); k.use("metal"); k.box(172, 0, 30, 1.6, 17.6, 23, k.c("#aab8c8"), { r: .4 }); k.put("folder", 162, 36, { y: Y1, c: "#e8c98a", ry: 8 }).put("cup", 226, 36, { y: Y1, c: "#e8705a" }).put("phone", 224, 26, { y: Y1, c: "#33415e", s: .8 }).put("books", 119, 26, { y: Y1, s: .7 });
    // 你的桌子：一杯沒喝過的咖啡
    k.put("desk", 58, 63, { w: 64, d: 25, c: "#e9dcc4", l: "drawers", r: "legs" }).put("laptop", 50, 62, { y: Y1, s: .95 }).put("office", 52, 92, { c: "#2f3a4c", c2: "#c8703a", ry: 184 }); k.put("cup", 77, 64, { y: Y1, c: "#ffffff", fill: "#4a2c1e", s: 1.35 }); k.mark("o4_coffee", 77, 23, 64); sheet(k, 66, Y1, 68, 12, 8, 10, ART2D.doc({ title: "報告", n: 6 })); k.put("pens", 34, 57, { y: Y1, c: "#c8703a" });
    k.put("cooler", 262, 12).put("copier", 306, 44, { ry: -90, c: "#eef2f6" }).put("plant", 300, 98, { size: .95, kind: "leaf", pot: "#8fa3bd" }).put("wallClock", 262, 0, { y: 44, r: 5.6, c: "#56657c" }); [80, 240].forEach(x => ceil(k, x, 40, .8));
    return { ...SKY3.inside(ph), view: 256 };
  }, "police");

  /* ---------- 偵訊室：米色隔音牆、單面鏡 ---------- */
  room("pinterview", (k, ph) => {
    k.room({ h: 58, wall: { c: "#d9c9ac", base: "#6a5a48", crown: "#8a765e", dado: { h: 15, c: "#c4b08e", kind: "panel", rail: "#8a765e" } }, floor: { kind: "lino", c: "#8f8a80", size: 24 }, lip: "#8a765e" });
    k.use("metal"); k.box(100, 17, .8, 84, 35, 2.4, k.c("#4a4e58"), { r: k.v(1.2, .5) }); k.pic(100, 19, 2.1, 80, 31, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); [[0, "#48586c"], [.45, "#6a7d92"], [.55, "#5a6c82"], [1, "#3c4a5e"]].forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, w, h);
      // 鏡子另一邊隱隱約約的人影：低著頭，一隻手拿手帕擦眼睛
      if (ph === 1){ g.globalAlpha = .3; const X = w * .66, c = "#1e2836"; g.fillStyle = c; g.beginPath(); g.moveTo(X - 9, h); g.quadraticCurveTo(X - 9, h * .62, X - 3, h * .57); g.lineTo(X + 3, h * .57); g.quadraticCurveTo(X + 9, h * .62, X + 9, h); g.fill(); O(g, X - .4, h * .43, 4.4, c); O(g, X + 3.2, h * .31, 2.2, c); L(g, [[X + 8, h * .9], [X + 5, h * .66], [X - 1.6, h * .5]], c, 2.6); O(g, X - 2.4, h * .47, 1.7, "#e4ecf4"); g.globalAlpha = 1; }
      g.globalAlpha = .22; P(g, [[w * .1, h], [w * .28, 0], [w * .38, 0], [w * .2, h]], "#ffffff"); P(g, [[w * .24, h], [w * .42, 0], [w * .45, 0], [w * .27, h]], "#ffffff"); g.globalAlpha = 1; }); k.mark("o4_mirror", 124, 38, 3);
    // 桌子：一杯沒動過的水、錄音機
    k.put("table", 100, 24, { w: 61, d: 21, c: "#a9a294" }); k.at(99, 17, 21, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [1.6, 0], [2.3, 5.4], [2.5, 5.6], [2.1, 5.7], [0, 4.8]], "#ffffff", { seg: 20 }); k.turn(0, 4.9, 0, [[0, 0], [2, 0], [2, .1], [0, .1]], "#cfe8f4", { seg: 20 }); }); k.mark("d4_cup", 99, 24, 22); k.at(84, 17, 27, 16, () => { k.use("plain"); k.box(0, 0, 0, 9, 2.4, 6, "dark", { r: .7 }); k.box(-1, 2.3, 0, 5, .3, 3, "#8fa3b8", { r: .2, seg: 1 }); k.ball(3, 2.5, -1, .7, .4, .7, "#e8503a", { a: 10, b: 6, mat: "glow" }); }); sheet(k, 114, 17, 27, -8, 8, 10, ART2D.doc({ title: "筆錄", n: 5 })); k.put("pen", 121, 28, { y: 17, ry: 40 });
    k.put("chair", 62, 38, { c: "#5f6675", seat: "#7f8aa0", ry: 78 }).put("chair", 100, 6, { c: "#5f6675", seat: "#7f8aa0" }); k.put("cam", 186, 0, { y: 44, turn: -40 }).put("wallClock", 30, 0, { y: 40, r: 5.4, c: "#8a765e" }); k.put("bin", 184, 62, { c: "#8a765e", h: 11, r: 4.4 }); ceil(k, 100, 44, 1.1, "#fff2d8");
    return { ...SKY3.inside(ph), poses: [{ at: [62, 96], x: 62, z: 38 }] };
  }, "police");

  /* ---------- 刑大鑑識中心：凹進牆裡的黑色實驗台、一排寶石儀器 ---------- */
  room("lab", (k, ph) => {
    const BLACK = { toy: "=#4a4a5e", paper: "=#545468", _: "#2c2c3a" }, WHITE = "#f3f2f8", VIO = "#8a7ac0";
    k.room({ h: 60, wall: { c: "#eceaf5", base: "#6a6488", crown: "#ffffff" }, floor: { kind: "tile", c: "#c4c1d8", c2: "#b9b6d0", size: 20 }, holes: [[9, 191, 0, 50]], lip: "#6a6488", gap: [[130, 170]] });
    // 凹進去的實驗台：上面吊櫃、下面抽屜
    k.use("plain"); k.box(100, 0, -20, 186, 44, 1.2, "#f8f7fd", { r: .1, seg: 1 }); [8, 192].forEach(x => k.box(x, 0, -10, 1.4, 44, 20, "#dcdaea", { r: .1, seg: 1 })); k.use("metal"); [[100, 49.4, 186, 2.6], [9, 0, 2.6, 51], [191, 0, 2.6, 51]].forEach(([x, y, w, h]) => k.box(x, y, .4, w, h, 3, "#ffffff", { r: k.v(.9, .4) })); k.use("wood"); k.box(100, 0, -9.6, 180, 19, 17, k.c(WHITE), { r: .5 }); for (let i = 0; i < 8; i++) k.face(21 + i * 22.6, 2.4, -1.1, 20.6, 14.4, k.c("#e2e0f0"), i % 3 === 1 ? "d" : "b"); k.use("tile"); k.box(100, 19, -9.4, 181, 2.6, 18.6, k.c(BLACK), { r: k.v(.9, .4) }); k.box(100, 41, -4, 178, 1, 1.4, "#fdfbff", { r: .3, seg: 1, mat: "glow" }); k.light(100, 34, -2, { k: .5, c: "#eef0ff", s: 0 });
    k.put("refractometer", 40, -8, { y: 21.6, s: 1.15 }).put("spectroscope", 78, -9, { y: 21.6, s: 1.05 }).put("balance", 120, -9, { y: 21.6, s: 1.05 }).put("uvbox", 164, -9, { y: 21.6, s: 1.1 }); k.at(52, 21.6, -6, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [1.2, 0], [1.3, 2.6], [.5, 3.4], [.4, 5], [0, 5.2]], "#a8643c", { seg: 14 }); }); k.mark("o4_refract", 40, 28, -4);
    // 抽氣櫃、寶石對照圖
    k.put("fumehood", 214, 8, { w: 38, d: 14, h: 52, c: "#e6e4f2" }); k.put("poster", 262, 0, { y: 26, w: 46, h: 28, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fbfaff"); R(g, 0, 0, w, h * .2, VIO); T(g, "寶石比對表", w / 2, h * .11, h * .13, "#ffffff", { b: 800 }); ["#4fb87a", "#d8483e", "#3f78d0", "#f0c23a", "#c88ae0", "#e8e6e0", "#e8843a", "#5fd0d8"].forEach((c, i) => { const x = w * (.14 + (i % 4) * .24), y = h * (.42 + (i >> 2) * .34); P(g, [[x - 3, y - 1], [x - 1.6, y - 3], [x + 1.6, y - 3], [x + 3, y - 1], [x, y + 3]], c); P(g, [[x - 1.6, y - 3], [x, y - 1], [x + 1.6, y - 3]], sh(c, .3)); L(g, [[x - 3, y + 5], [x + 3, y + 5]], "#b8b4cc", .5); }); } });
    // 中島：顯微鏡、燈、一盤編了號的玉石
    k.use("wood"); k.box(143, 0, 40, 100, 19, 20, k.c(WHITE), { r: k.v(1.4, .5) }); for (let i = 0; i < 4; i++) k.face(106 + i * 24.8, 2.4, 50.2, 22, 14.4, k.c("#e2e0f0"), i % 2 ? "d" : "b"); k.use("tile"); k.box(143, 19, 40, 105, 2.6, 24, k.c(BLACK), { r: k.v(1, .4) }); k.put("microscope", 112, 39, { y: 21.6, s: 1.1 }).put("gemtray", 142, 41, { y: 21.6, s: .95 }).put("reagents", 178, 36, { y: 21.6, s: .85, list: ["#4fb87a", "#c89ae8", "#f0c23a", "#5fd0d8"] }).put("tentcard", 178, 46, { y: 21.6, w: 9, h: 5, t: "標準石" }); k.put("deskLamp", 158, 35, { y: 21.6, c: VIO }); k.put("stool", 96, 66, { c: VIO }).put("stool", 214, 52, { c: VIO });
    // 許知夏的桌子：比她還老的工具箱、一張申請表、吃到一半的麵包
    k.put("desk", 262, 33, { w: 59, d: 25, c: "#e6d6ec", l: "legs", r: "drawers" }).put("toolbox", 245, 29, { y: Y1, w: 18, d: 10, h: 10, t: "許", c: "#8a5a36" }); k.mark("d4_box", 243, 28, 35); sheet(k, 268, Y1, 35, -6, 10, 12.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "人事調動申請表", w / 2, h * .12, h * .085, "#33415e", { b: 800 }); for (let i = 0; i < 5; i++) R(g, w * .1, h * (.26 + i * .13), w * .8, h * .012, "#8a93a8"); R(g, w * .1, h * .42, w * .8, h * .1, "#fff0a8"); T(g, "地點：澄港", w * .42, h * .47, h * .08, "#26324a", { b: 700 }); }); k.mark("o4_xudesk", 268, 20, 36); k.at(281, Y1, 28, 0, () => { F.plate(k, { r: 4 }); k.use("plain"); k.ball(-.4, 2, 0, 2.9, 1.7, 2.1, "#dca05a", { a: 16, b: 10 }); [-1, .4].forEach(x => k.box(x, 3, 0, .5, .5, 2.6, "#f3d49a", { r: .2, seg: 1 })); }); k.put("cup", 281, 38, { y: Y1, c: "#8fc4f0" }).put("photo", 257, 25, { y: Y1, s: .7, c: "#8a7ac0" });
    k.put("cooler", 24, 88, { ry: 24 }).put("plant", 284, 88, { size: .85, kind: "leaf", pot: VIO });
    return { ...SKY3.inside(ph), view: 246, poses: [{ at: [214, 112], x: 214, z: 52 }] };
  }, "lab");

  /* =========================================================
     瀚古拍賣：展廳、辦公室、資料室
     ========================================================= */
  const COAL = { toy: "=#565064", paper: "=#605a6c", _: "#3c3846" };
  /* ---------- 展廳：黑牆、投射燈、四座白色展台 ---------- */
  room("afront", (k, ph) => {
    const day3 = ph >= 2; k.room({ h: 66, wall: { c: COAL, base: "#26232e", crown: "#26232e" }, floor: { kind: "parquet", c: "#d3b184", c2: "#c8a474" }, doors: { aoffice: { c: "#6d4636", frame: "#26232e", H: 48, beyond: "#ead9b8" }, aarchive: { c: "#6d4636", frame: "#26232e", H: 48, beyond: "#cfdcd6" } }, lip: "#26232e", gap: [[140, 212]] });
    k.pic(176, 29, .8, 92, 22, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "瀚古拍賣", w / 2, h * .38, h * .68, "#f0c866", { b: 900, f: '"Noto Serif TC","PMingLiU",serif' }); T(g, "since 1986", w / 2, h * .87, h * .2, "#d8b45a", { b: 600 }); }, { cut: 1, lit: true }); k.light(176, 40, 10, { k: .4, c: "#ffdf9a", gc: "#ffd98a", s: 100, a: .2 }); k.mark("d4_logo", 176, 42, 3);
    [[97, ART2D.inkland], [236, ART2D.brush("清風")], [253, ART2D.brush("鑑古知今")]].forEach(([x, d], i) => k.put("scroll", x, 0, { y: 17, w: i ? 13 : 19, h: 40, c: "#8a5a3a", m: i === 1 ? "#a8b8a8" : "#c9b488", draw: d }));
    // 天花板的軌道，四盞投射燈各照一座展台；第三座是空的，只放一張小卡
    k.hang(() => { k.use("metal"); k.box(168, 63.4, 5, 240, 1.4, 2, "#26232e", { r: .3 }); }); [[63, "bangles"], [133, "jar"], [203, 0], [273, "sealstone"]].forEach(([x, what], i) => { k.hang(() => k.at(x, 60.4, 5, 0, () => k.tilt(0, 0, 0, 0, -34, 0, () => { k.use("metal"); k.turn(0, -4, 0, [[0, 0], [2.6, 0], [2.6, 5], [1.6, 7], [0, 7]], "#26232e", { seg: 18 }); k.turn(0, -4.2, 0, [[0, 0], [2.2, 0], [2.2, .3], [0, .3]], "#fff4d0", { seg: 18, mat: "glow" }); }))); k.light(x, 46, 34, { k: .55, c: "#fff0d0", gc: "#fff0cc", s: 54, a: .24 }); k.put("showcase", x, 29, { w: 29, d: 17, h: 21, g: 15, c: "#f4f0e8", m: "paint", f: q => { if (what){ q.use("fabric"); q.box(0, 0, 0, 20, 1.4, 11, q.c("#3f3a4c"), { r: .5 }); q.at(0, 1.4, 0, 0, () => F[what](q, { h: 11 })); } else q.at(0, 0, 1, 0, () => F.tentcard(q, { w: 14, h: 7, t: "撤拍", tc: "#c8382c" })); } }); }); k.mark("o4_lots", 203, 30, 37);
    // 拍賣台、紅色摺椅：拍賣會那天排成兩排，其他時候收在牆邊
    k.put("rostrum", 305, 62, { w: 31, d: 13, h: 22, t: "瀚古", c: "#6d4030" }).put("ropes", 0, 0, { list: [[330, 40], [330, 84]] }); if (day3) k.front(() => [[64, 82], [92, 82], [120, 82], [228, 82], [252, 82], [64, 101], [92, 101], [120, 101], [228, 101], [252, 101]].forEach(([x, z]) => k.put("foldchair", x, z, { ry: 82 }))); else k.put("foldchair", 26, 62, { fold: 1, n: 6, ry: 70 }); k.near(() => { k.put("mat", 176, 109, { w: 60, d: 11, c: "#6d2a34" }); k.use("gold"); [138, 214].forEach(x => { k.rod([x, 0, 113], [x, 10, 113], 1.4, "gold", { mat: "gold" }); k.ball(x, 10.6, 113, 1.9, 1.9, 1.9, "gold", { a: 14, b: 10, mat: "gold" }); }); });
    k.put("plant", 334, 11, { size: 1, kind: "palm", pot: "#c9a24a" });
    return { ...SKY3.inside(ph), dayL: { k: .8, h: .86, key: "#fff0dc", env: .8 }, view: 258 };
  }, "auction");

  /* ---------- 辦公室：酒紅地毯、胡桃木，一張玻璃桌、一張大桌子 ---------- */
  room("aoffice", (k, ph) => {
    const WAL = "#7a4c36"; k.room({ h: 60, wall: { c: "#efe3cf", base: WAL, crown: WAL, dado: { h: 13, c: "#8f5c42", kind: "board", rail: WAL } }, floor: { kind: "carpet", c: { toy: "=#9a5562", paper: "=#a26070", _: "#7a3c4a" }, c2: "#b8707c" }, win: [{ x: 220, y: 21, w: 72, h: 28, view: SKY3.win(ph, "city"), frame: WAL, nx: 3, curtain: "#c9a86a", open: .85 }], lip: WAL });
    // 牆上的電視：一直在放預展的宣傳影片
    k.put("tv", 38, 1.6, { y: 21, w: 52, h: 29, stand: 0, draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#2c2440", "#5a3a4c"]); [[.16, .3], [.34, .2], [.78, .26], [.9, .4]].forEach(([x, y]) => O(g, w * x, h * y, h * .05, "rgba(255,226,160,.5)")); P(g, [[w * .3, h], [w * .36, h * .62], [w * .64, h * .62], [w * .7, h]], "#3a2c2c"); R(g, w * .34, h * .24, w * .32, h * .4, "rgba(214,240,250,.34)"); O(g, w * .47, h * .54, w * .07, "#4fc088", h * .07); O(g, w * .54, h * .47, w * .035, "#4fc088"); R(g, 0, h * .8, w, h * .2, "rgba(20,14,26,.66)"); T(g, "瀚古　春拍預展", w / 2, h * .905, h * .13, "#f0c866", { b: 800 }); } }); k.mark("cctv_party", 38, 37, 4);
    k.put("frame", 84, 1, { y: 22, w: 30, h: 24, c: "gold", draw: ART2D.cert({ title: "年度最佳鑑定師", t: "蘇曼文", sub: "2019" }) }); k.mark("d4_award", 84, 36, 4);
    // 矮櫃：最上面放著合約和保險單
    k.put("cabinet", 138, 3, { w: 46, d: 7, h: 24, c: WAL, rows: [[1, 2, "d"], [1, 2, "d"], [1, 2, "d"]] }); sheet(k, 131, 24, 3.4, 4, 8, 5.6, ART2D.doc({ title: "委託合約", n: 3 })); sheet(k, 142, 24, 3.4, -5, 8, 5.6, ART2D.doc({ title: "保險單", n: 3 })); k.mark("rec_ins", 137, 27, 5);
    // 蘇曼文的玻璃桌：空空的放大鏡盒子、幾本目錄
    k.put("glasstable", 72, 32, { w: 62, d: 23, h: 17 }); k.at(85, 17, 33, -8, () => { k.use("leather"); k.box(0, 0, 0, 9, 1.8, 6.4, "#2f2a3a", { r: .5 }); k.use("fabric"); k.box(0, 1.6, 0, 7.4, .3, 4.8, "#a83248", { r: .2, seg: 1 }); k.ring(0, 1.9, 0, 1.7, .22, "#7a2034", { rx: 90, a: 18, b: 5 }); k.use("leather"); k.tilt(0, 1.8, -3, 0, -58, 0, () => k.box(0, 0, 0, 9, 6, 1, "#2f2a3a", { r: .4 })); }); k.mark("o4_lens", 85, 21, 35); [0, 1, 2].forEach(i => { k.use("plain"); k.box(52 + i * .6, 17 + i * 1.3, 33, 10, 1.2, 13, i % 2 ? "#f1e9d6" : "#2a4a3e", { r: .2, seg: 1 }); }); k.put("deskLamp", 97, 25, { y: 17, c: "gold" }).put("laptop", 69, 35, { y: 17, s: .9 }).put("office", 112, 38, { c: "#3a3446", c2: "#c9a86a", ry: -64 });
    // 杜總的大桌子
    k.put("desk", 212, 33, { w: 78, d: 26, h: 17.5, c: { toy: "=#7c5442", paper: "=#80594a", _: "#5a3a2e" } }).put("office", 212, 10, { c: "#3a3446", c2: "#7a3c4a" }).put("deskLamp", 184, 27, { y: Y1, c: "#3f8a5a" }).put("phone", 240, 28, { y: Y1, c: "#3a3446", s: .8 }).put("jar", 246, 38, { y: Y1, h: 9 }).put("folder", 208, 34, { y: Y1, c: "#c9a86a", ry: -6 }).put("pens", 196, 27, { y: Y1, c: "gold" }).put("arm", 214, 68, { c: "#c9a86a", ry: -58 }); k.put("plant", 254, 80, { size: .95, kind: "palm", pot: "#c9a24a" }).put("teabowl", 156, 3.4, { y: 24, s: .6 });
    return { ...SKY3.inside(ph), poses: [{ at: [112, 98], x: 112, z: 38 }, { at: [214, 128], x: 214, z: 68, head: 10 }] };
  }, "auction");

  /* ---------- 資料室：三座手搖移動櫃 ---------- */
  room("aarchive", (k, ph) => {
    k.room({ h: 56, wall: { c: "#d5e2dc", base: "#5f7a74", crown: "#eef5f1" }, floor: { kind: "lino", c: "#a9bab4", size: 26 }, lip: "#5f7a74" });
    k.use("metal"); [8, 40].forEach(z => k.box(58, 0, z, 104, .5, 1.6, k.c("#7f938d"), { r: .1, seg: 1 })); [[27, "1986～1999", 0], [58, "2000～2015", 40], [89, "2016～", 80]].forEach(([x, t, a], i) => k.put("compactus", x, 24, { w: 22, d: 43, h: 47, t, a, seed: i + 2, c: "#9db6bf" })); k.mark("d4_files", 58, 32, 48);
    // 桌上翻開的鑑定書
    k.put("table", 146, 44, { w: 56, d: 23, c: "#b98f64" }); k.at(142, 17, 44, 4, () => { k.use("plain"); k.box(0, 0, 0, 19, .8, 13, k.c("#3f5f8c"), { r: .3 }); [[-4.7, ART2D.cert({ title: "鑑定書", t: "瀚古拍賣" })], [4.7, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); for (let i = 0; i < 6; i++){ const x = w * (.1 + (i % 2) * .45), y = h * (.08 + (i >> 1) * .3); R(g, x, y, w * .36, h * .24, "#d8e2dc"); O(g, x + w * .17, y + h * .14, w * .1, "#4fb87a", h * .05); O(g, x + w * .25, y + h * .09, w * .05, "#4fb87a"); } }]].forEach(([x, d]) => { k.box(x, .7, 0, 9, .5, 12, "#fffdf6", { r: .1, seg: 1 }); k.pic(x, 1.24, 0, 8.6, 11.4, d, { lay: 1 }); }); }); k.mark("ev_cert", 142, 20, 45); k.put("deskLamp", 165, 38, { y: 17, c: "#3f8a5a" }).put("stool", 146, 66, { c: "#5f8f8a" }); k.at(126, 17, 40, 20, () => { k.use("plain"); k.box(0, 0, 0, 9, 3.4, 9, k.c("#e4d0a4"), { r: .3 }); k.box(0, 3.4, 0, 8.6, 2.6, 8.6, k.c("#d8a884"), { r: .3, ry: 8 }); });
    // 人事檔案櫃：看的時候拉開
    const cab = open => () => k.put("filecab", 191, 6.4, { w: 37, d: 12, h: 40, n: 4, t: ["人事", "合約", "帳務", "運送"], c: "#8fa9b3", open }); flip(k, "drawer", 190, 76, cab(), cab(0)); k.mark("doc_su_hr", 191, 35, 19);
    k.put("poster", 142, 0, { y: 25, w: 24, h: 24, draw: ART2D.table({ title: "借閱登記", c: "#5f7a74", r: 5, n: 4 }) }); k.tilt(115, 0, 8, 0, -8, 0, () => F.ladder(k, { w: 14, h: 46, c: "#c9a070" })); ceil(k, 58, 44, .7); ceil(k, 160, 40, .7);
    return { ...SKY3.inside(ph) };
  }, "auction");

  /* =========================================================
     葉家（天母的老公寓）：客廳、葉父的書房
     ========================================================= */
  // 照片裡的半身像：x、y＝下巴，u＝臉的大小
  const bust = (g, x, y, u, o) => {
    RR(g, x - u * 1.55, y, u * 3.1, u * 5, u, o.top); if (o.long) RR(g, x - u * 1.2, y - u * 2, u * 2.4, u * 3, u, o.hair);
    O(g, x, y - u * .9, u, o.skin || "#eab98f", u * 1.08); g.save(); g.beginPath(); g.rect(x - u * 1.4, y - u * 2.6, u * 2.8, u * (o.old ? .95 : 1.25)); g.clip(); O(g, x, y - u, u * 1.12, o.hair, u * 1.2); g.restore();
    [-.38, .38].forEach(s => O(g, x + u * s, y - u * .74, u * .11, "#2a2430", u * .15)); if (o.smile !== 0){ g.strokeStyle = "#8a4a3a"; g.lineWidth = u * .1; g.beginPath(); g.arc(x, y - u * .52, u * .28, .3, 2.84); g.stroke(); } };
  // 照片裡的貔貅（小小一隻：大頭、短腿、翹尾巴）
  const beast = (g, x, y, u, c) => { const d = sh(c, -.22); [-.8, .1, .9].forEach(a => RR(g, x + a * u - u * .24, y - u * .8, u * .5, u * .8, u * .16, d)); O(g, x + u * .1, y - u * 1.1, u * 1.2, c, u * .72); O(g, x - u * .9, y - u * 1.8, u * .72, c, u * .66); O(g, x - u * 1.32, y - u * 1.6, u * .34, d, u * .26); P(g, [[x - u * .9, y - u * 2.3], [x - u * .5, y - u * 3], [x - u * .5, y - u * 2.2]], d); g.strokeStyle = d; g.lineWidth = u * .3; g.beginPath(); g.arc(x + u * 1.3, y - u * 1.7, u * .42, 1.2, 5); g.stroke(); O(g, x - u * 1.06, y - u * 1.92, u * .11, "#1e2a24"); };
  const JADE = "#4fb87a", V4 = (g, w, h, a, b) => grad(g, 0, 0, w, h, [a, b]);
  const father = (g, w, h) => { V4(g, w, h, "#eceef0", "#c4c8ce"); bust(g, w / 2, h * .58, w * .2, { top: "#474a55", hair: "#94979f", skin: "#dcd6d0", old: 1 }); P(g, [[w * .42, h * .6], [w * .58, h * .6], [w * .5, h * .74]], "#f6f6f6"); };

  /* ---------- 客廳：紅木神明桌、停住的老座鐘、台式木沙發 ---------- */
  room("yliving", (k, ph) => {
    const WD = { toy: "=#a06a4a", paper: "=#a4745a", _: "#70492f" }, DK = { toy: "=#7d4c36", paper: "=#84583f", _: "#4a2f1e" }; k.room({ h: 64, wall: { c: "#f1e6cf", base: DK, crown: WD, dado: { h: 21, c: WD, kind: "panel", rail: DK } }, floor: { kind: "terrazzo", c: "#dccfb7", size: 40, strip: "#b8935a", chips: ["#f6eedf", "#a89c88", "#8f8a7a", "#c49c74"] }, win: [{ x: 45, y: 27, w: 48, h: 26, view: SKY3.win(ph, "garden"), frame: "#8a6242", nx: 2, bars: 1 }], doors: { ystudy: { c: "#7d5434", frame: DK, H: 48, beyond: "#e7cf9c" } }, ways: [{ side: "L", at: [6, 46], H: 50, kind: "none", frame: DK, beyond: "#ead9b2" }], lip: DK, gap: [[280, 310]] });
    k.zone("L", () => k.at(-26, 0, 1.8, 0, () => F.beads(k, { w: 37, h: 47 })));
    // 神明桌：葉父的遺照、貔貅的照片、香爐、一對紅燈、供品
    const RED = k.c("#8f3426"); k.at(150, 0, 7.4, 0, () => { k.blob(0, 0, 92, 20); k.use("wood"); k.box(0, 20.4, 0, 86, 2.4, 13.4, RED, { r: k.v(1.1, .4) }); k.box(0, 14.6, 5.2, 79, 5.9, 1.2, sh(RED, .1), { r: .5 }); [-1, 1].forEach(s => { k.box(s * 39.4, 0, 0, 3.8, 20.6, 11.4, sh(RED, -.1), { r: k.v(1.2, .5) }); k.box(s * 42.6, 21.6, 0, 3.4, 3, 11, sh(RED, .06), { r: 1 }); }); k.box(0, 2.6, -1, 76, 1.6, 9, sh(RED, -.16), { r: .5 }); k.use("gold"); [-26, -13, 0, 13, 26].forEach(x => k.ball(x, 17.6, 6, 3.4, 1.3, .7, "gold", { a: 14, b: 8, mat: "gold" })); });
    k.put("frame", 134, 1, { y: 33, w: 20, h: 25, c: "#33303a", draw: father }); k.at(168, 22.8, 5.4, 0, () => k.tilt(0, 0, 0, 0, -9, 0, () => { k.use("gold"); k.box(0, 0, 0, 19, 15.4, 1.2, "gold", { r: k.v(.8, .3), mat: "gold" }); k.pic(0, 1.4, .7, 16.2, 12.6, (g, w, h) => { V4(g, w, h, "#7a2f36", "#4e1c28"); O(g, w / 2, h * .84, w * .36, "#3a1620", h * .08); beast(g, w * .52, h * .84, w * .15, JADE); }); }));
    k.at(150, 22.8, 9.4, 0, () => F.censer(k, {})); [118, 186].forEach(x => k.at(x, 22.8, 7, 0, () => k.at(0, 0, 0, 0, () => F.redLamp(k, {}), 1.35))); k.at(132, 22.8, 9, 0, () => F.plate(k, { r: 4, c: "white", food: q => { q.use("plain"); [[-1.6, .4, 0], [1.6, .4, .2], [0, .4, -1.4], [0, 2.4, 0]].forEach(([x, y, z]) => q.ball(x, y + 1, z, 1.5, 1.45, 1.5, q.c("#f0923a"), { a: 12, b: 9 })); } })); k.light(150, 42, 14, { c: "#ff9a6a", k: .4, s: 60, a: .2, gc: "#ff8a6a" }); k.mark("o4_altar", 158, 40, 8);
    // 老座鐘停在三點十二分；旁邊是月曆
    k.put("longclock", 231, 7, { h: 52, c: "#7a4a2e" }); k.mark("d4_clock", 231, 42, 13); k.put("calendar", 92, 0, { y: 30, ...MARCH });
    // 小邊桌：瑪莉亞的藍色日記
    k.put("table", 28, 15, { w: 29, d: 17, h: 16, c: "#9a6c46" }); k.at(24, 16, 16, -14, () => { k.use("plain"); k.box(0, .3, .2, 9.4, 1.3, 7, "#fffaf0", { r: .2, seg: 1 }); k.use("leather"); k.box(0, 0, 0, 10, .5, 7.6, "#2f5a9c", { r: .2 }); k.box(0, 1.5, 0, 10, .5, 7.6, "#2f5a9c", { r: .2 }); k.box(3, 1.7, 0, 1, .5, 7.8, "#e8c45a", { r: .1, seg: 1 }); }); k.put("pen", 33, 20, { y: 16, ry: 50 }).put("cup", 37, 12, { y: 16, c: "#ffffff" }); k.mark("ev_diary", 24, 20, 17);
    // 茶几：帳單、手機、老茶具
    k.put("table", 150, 51, { w: 82, d: 21, h: 12.6, c: "#7d5434" }); [["評估報告", 118, -8, "#3f6fb4"], ["地價稅單", 127, 5, "#c8463a"], ["繳款書", 136, -4, "#5f8a5a"]].forEach(([t, x, r, c], i) => k.at(x, 12.7 + i * .1, 50 + (i % 2) * 2, r, () => { k.use("plain"); k.box(0, 0, 0, 9, .24, 12, "#fffdf6", { r: .05, seg: 1 }); k.pic(0, .28, 0, 8.6, 11.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .2, c); T(g, t, w / 2, h * .11, h * .12, "#ffffff", { b: 800 }); for (let j = 0; j < 5; j++) R(g, w * .1, h * (.3 + j * .11), w * (.8 - j % 2 * .24), h * .03, "#a8aebc"); R(g, w * .5, h * .84, w * .4, h * .09, "#e0503f"); }, { lay: 1 }); })); k.mark("o4_bills", 127, 16, 51); k.at(174, 12.6, 50, 12, () => F.mobile(k, {})); k.mark("ev_voice", 174, 16, 50); k.put("teaset", 154, 53, { y: 12.6, w: 17 });
    k.put("settee", 150, 80, { w: 104, d: 24, h: 24, ry: 180, c: "#9a6238", cu: ["#c8705a", "#d8b45a", "#c8705a"] }).put("rattan", 222, 60, { ry: -66, seat: "#a8483e" }).put("plant", 24, 96, { size: 1.05, kind: "leaf", pot: "#b8643c" }).put("shoes", 268, 96, { ry: 20 });
    ceil(k, 160, 50, 1, "#fff0d8");
    return { ...SKY3.inside(ph), poses: [{ at: [222, 122], x: 221, z: 61 }] };
  }, "yehome");

  /* ---------- 葉父的書房：一整排月刊、綠色的老保險櫃 ---------- */
  room("ystudy", (k, ph) => {
    const DK = { toy: "=#8a573f", paper: "=#8f6249", _: "#5f4028" }, GR = "#3f6f5a", aug = k.o.set === "aug", when = aug ? "night" : ph; k.room({ h: 60, wall: { c: { toy: "=#bcc2a4", paper: "=#c2c8ac", _: "#b9c29c" }, base: DK, crown: DK, pat: "board", pc: { toy: "=#d6d8c0", paper: "=#d8dac6", _: "#cdd4b0" } }, floor: { kind: "plank", c: { toy: "=#b98260", paper: "=#b98a68", _: "#8a6040" }, c2: { toy: "=#ad7756", paper: "=#ad7f5e", _: "#805838" } }, win: [{ x: 126, y: 22, w: 56, h: 28, view: SKY3.win(when, "garden"), frame: "#8a6242", nx: 3 }], lip: DK });
    k.put("rug", 134, 56, { w: 128, d: 40, c: "#a8443c", b: "#e0c48a", kind: "persian", p: "#3f6f5a" });
    // 書架：《故宮文物月刊》從 1983 排到 2024，書背一條一條的顏色
    const YEARS = ["1983", "1994", "2005", "2016"], SP = ["#c8a45a", "#a8483e", "#4f7a64", "#5f7fa8", "#d8c49a", "#8a5a6a"]; k.put("shelf", 38, 7.4, { w: 64, d: 12.6, h: 53, n: 4, c: DK, fill: (q, w, h, row) => { q.use("plain"); for (let i = 0; i < 26; i++) q.box(-w / 2 + (i + .5) * w / 26, 0, 1, w / 26 - .25, h - 1.6, 8, q.c(SP[(i / 3 + row * 2 | 0) % 6]), { r: .15, seg: 1 }); q.pic(0, h * .3, 5.1, w - 1, h * .22, (g, a, b) => { g.clearRect(0, 0, a, b); for (let i = 0; i < 26; i++) R(g, (i + .28) * a / 26, 0, a / 60, b, "rgba(255,250,235,.85)"); }, { cut: 1 }); q.pic(-w / 2 + 5, -1.6, 5.8, 8, 2.6, LINES("#f4e8cc", [[YEARS[row] || "", 1, "#6d4028"]])); } }); k.mark("d4_books", 38, 34, 15);
    // 窗邊的藤椅：上面一塊小絨布
    k.put("rattan", 126, 20, { seat: "#c9b48a" }); k.at(126, 12, 21, 12, () => F.drape(k, { w: 12, d: 9, c: "#9a2436", base: (x, z) => .9 + Math.sin(x * .9 + z * .6) * .3 })); k.mark("o4_window", 126, 16, 21); k.put("scroll", 176, 0, { y: 13, w: 14, h: 42, c: "#8a5a3a", m: "#c9b488", draw: ART2D.brush("藏拙") });
    // 老保險櫃：蹲下來看的時候門是開的，底層的絨布上有兩個壓痕
    k.put("jar", 212, 7, { y: 25, h: 12 }); const W = 31, H = 25, G = k.c(GR), opened = () => k.at(212, 0, 7.6, 0, () => { k.blob(0, 0, W + 9, 22); k.use("metal"); [[0, 0, W, 2.4], [0, H - 2.4, W, 2.4]].forEach(([x, y, a, b]) => k.box(x, y, 0, a, b, 14, G, { r: .8 })); [-1, 1].forEach(s => k.box(s * (W / 2 - 1.2), 1, 0, 2.4, H - 2, 14, G, { r: .8 })); k.box(0, 1, -6, W - 2, H - 2, 1.6, sh(G, -.42), { r: .1, seg: 1 }); k.box(0, 13.6, -.6, W - 4.6, .9, 11.4, sh(G, -.25), { r: .2, seg: 1 }); k.use("fabric"); k.box(0, 2.3, -.2, W - 5, .8, 12, k.c("#8f2c3c"), { r: .2, seg: 1 }); k.pic(0, 3.16, .2, W - 6, 11, (g, w, h) => { R(g, 0, 0, w, h, "#9a3446"); RR(g, w * .1, h * .16, w * .5, h * .68, .8, "#6a1c2a"); RR(g, w * .12, h * .2, w * .46, h * .6, .6, "#7a2434"); O(g, w * .8, h * .54, w * .115, "#6a1c2a", h * .22); O(g, w * .8, h * .55, w * .1, "#7a2434", h * .19); }, { lay: 1 }); k.at(-W / 2 + .6, 1.4, 7, 58, () => { k.use("metal"); k.box(-W / 2 + 1, 0, 0, W - 2.4, H - 3, 1.8, sh(G, .1), { r: .8 }); k.turn(-W / 2, 13, -1, [[0, 0], [3.4, 0], [3.4, 1], [0, 1.2]], "steel", { rx: -90, seg: 20 }); }); }); if (aug){ opened(); k.at(210, 3.1, 8.6, 0, () => F.pixiu(k, {})); k.light(204, 30, 44, { k: .32, c: "#ffe2a4", s: 0 }); } else flip(k, "crouch", 212, 82, () => k.put("safe", 212, 7.6, { w: W, d: 14, h: H, c: GR }), opened); k.mark("ev_safe", 212, 15, 17);
    // 書桌：香港的舊照片、綠罩檯燈、放大鏡
    k.put("desk", 75, 51, { w: 70, d: 22, h: 17.5, c: DK, l: "drawers", r: "drawers" }).put("deskLamp", 97, 46, { y: Y1, c: "#3f8a5a" }); k.put("photo", 52, 50, { y: Y1, w: 14, h: 13, c: "gold", draw: (g, w, h) => { V4(g, w, h, "#e8d2a4", "#c8a878"); R(g, w * .08, h * .1, w * .84, h * .17, "#7a4a34"); T(g, "荷里活道　古玩", w / 2, h * .19, h * .11, "#f4e0b0", { b: 800 }); R(g, w * .1, h * .3, w * .24, h * .7, "#a8805a"); R(g, w * .66, h * .3, w * .24, h * .7, "#a8805a"); bust(g, w * .5, h * .62, w * .13, { top: "#5a6478", hair: "#33283a", skin: "#e0b48c" }); beast(g, w * .53, h * .95, w * .095, JADE); } }); k.mark("ev_oldphoto", 52, 30, 51); k.at(74, Y1, 52, 24, () => { k.use("gold"); k.ring(0, .8, 0, 2.8, .5, "gold", { rx: 90, a: 26, b: 8 }); k.use("wood"); k.rod([2.8, .8, 0], [8, .8, 0], .7, "wood-2"); }); sheet(k, 86, Y1, 54, -8, 9, 11, ART2D.doc({ n: 5 })); k.put("books", 64, 45, { y: Y1, s: .8, list: ["#c8a45a", "#4f7a64", "#a8483e"] });
    k.put("chair", 80, 73, { c: DK, seat: "#4f7a64", ry: 192 }).put("chair", 162, 40, { c: "#8a6242", seat: "#a8483e", ry: -66 }).put("plant", 240, 78, { size: .95, kind: "leaf", pot: "#4f7a64" });
    return { ...SKY3.inside(when), poses: [{ at: [162, 98], x: 161, z: 40 }] };
  }, "yehome");

  /* =========================================================
     葉承浩的公寓、邱師傅的玉雕工作室、極凍乾冰的倉庫、蘇曼文的家、建國假日玉市
     ========================================================= */
  // 倒在地上的酒瓶
  const lying = (k, x, z, ry, c, l) => k.at(x, 2, z, ry, () => k.tilt(0, 0, 0, 0, 0, 90, () => F.bottle(k, { c, label: l || "cream" })));

  /* ---------- 單身公寓：灰藍的牆、芥末黃的窗簾，一地的空酒瓶 ---------- */
  room("hapt", (k, ph) => {
    const MU = "#d0a03c"; k.room({ h: 60, wall: { c: "#a9b6c4", base: "#4e5868", crown: "#dfe5ea" }, floor: { kind: "plank", c: "#a49a92", c2: "#988e86" }, win: [{ x: 76, y: 21, w: 74, h: 28, view: SKY3.win(ph, "city"), frame: "#e4e8ec", nx: 3, curtain: MU, open: .42 }], lip: "#4e5868" });
    k.put("rug", 142, 62, { w: 92, d: 34, c: "#6a7688", b: "#d8dde4", kind: "stripe", p: "#7f8b9c" });
    // 書桌：沒關的筆電停在百家樂的網頁；中間的抽屜拉得開
    k.put("desk", 52, 27, { w: 66, d: 22, h: 17.5, c: "#4c4652", l: "legs", r: "legs" }); k.at(35, Y1, 28, 8, () => k.at(0, 0, 0, 0, () => F.laptop(k, { draw: (g, w, h) => { R(g, 0, 0, w, h, "#1f7a4a"); R(g, 0, 0, w, h * .17, "#143a28"); T(g, "線上百家樂", w * .32, h * .09, h * .11, "#f0c84a", { b: 800 }); [[.24, "莊", "#d8483e"], [.5, "和", "#5fc47a"], [.76, "閒", "#3f78d0"]].forEach(([x, t, c]) => { O(g, w * x, h * .44, h * .15, c); T(g, t, w * x, h * .45, h * .16, "#ffffff", { b: 900 }); }); R(g, w * .1, h * .7, w * .8, h * .2, "#0e2a1e"); T(g, "餘額 0", w / 2, h * .81, h * .15, "#ff8a7a", { b: 800 }); } }), 1.15)); k.mark("ev_laptop", 35, 27, 28); k.light(35, 26, 34, { k: .3, c: "#9affc0", s: 0 });
    const pull = doing(k, "drawer", 68, 106), dr = k.part(68, 10.6, 37.6, () => { k.use("wood"); k.box(0, 0, 0, 22, 5.4, 1.4, "#5c5562", { r: k.v(.8, .3) }); k.box(0, .4, -6, 19, .8, 11, "#7a7280", { r: .1, seg: 1 }); [-1, 1].forEach(s => k.box(s * 9.6, .4, -6, .8, 4, 11, "#7a7280", { r: .1, seg: 1 })); k.use("metal"); k.box(0, 2.4, 1, 6, 1, 1, "steel", { r: .4 }); sheet(k, -1, 1.4, -5.4, 5, 13, 8.4, ART2D.doc({ title: "借　據", n: 3 })); }); k.tick(t => { dr.position.z = pull(t) * 8.6; }); k.mark("ev_iou_copy", 68, 14, 40);
    k.put("bottle", 80, 23, { y: Y1, c: "#8a4a1e", label: "cream" }).put("ashtray", 62, 24, { y: Y1 }).put("office", 15, 58, { c: "#3f4654", c2: MU, ry: 128 }).put("noodles", 73, 32, { y: Y1 });
    // 牆上的照片：小時候坐在爸爸腿上，手裡抓著那隻貔貅
    k.put("frame", 225, 1, { y: 29, w: 27, h: 21, c: "#8a6242", m: 1, draw: (g, w, h) => { V4(g, w, h, "#e4d3ae", "#c9b184"); bust(g, w * .56, h * .46, w * .125, { top: "#5a6a84", hair: "#33283a" }); bust(g, w * .36, h * .74, w * .1, { top: "#d8604a", hair: "#33283a", skin: "#f4c9a4" }); beast(g, w * .5, h * .98, w * .08, JADE); } }); k.mark("o4_haophoto", 225, 42, 4);
    // 沒整理的床、床頭櫃上揉成一團的催繳單
    k.put("bed", 235, 28, { w: 70, d: 56, h: 25, c: "#4c4652", cover: "#6f82a0", sheet: "#e9edf1", messy: 1 }); k.put("cabinet", 187, 7, { w: 17, d: 11, h: 15, c: "#5c5562", rows: [[1, 1, "d"], [1, 1, "d"]] }); k.at(188, 15, 8, 0, () => { k.use("plain"); k.ball(0, 1.9, 0, 2.7, 2, 2.4, "#fffaf0", { a: 7, b: 5 }); k.ball(1.4, 2.5, .8, 1.5, 1.4, 1.5, "#f0e6d4", { a: 6, b: 5 }); k.box(-4.4, 0, 1.6, 6, .3, 4, "#f6ddd6", { r: .05, seg: 1 }); k.box(-4.4, .28, .4, 6, .1, 1, "#e0503f", { r: .02, seg: 1 }); }); k.mark("d4_haobed", 187, 20, 9); k.put("clothes", 200, 74, { c: "#8a6f8a" });
    // 矮桌和地上都是空酒瓶
    k.put("table", 144, 53, { w: 58, d: 15, h: 12, c: "#7a6a5c" }); [["#8a4a1e", 122, 50], ["#3f7a4a", 130, 55], ["#8a4a1e", 138, 51], ["#c8963a", 147, 55], ["#3f7a4a", 155, 50], ["#8a4a1e", 164, 54]].forEach(([c, x, z], i) => k.put("bottle", x, z, { y: 12, c, h: i % 2 ? 10 : 12, label: i % 3 ? "cream" : "#e8c45a" })); lying(k, 184, 62, 24, "#3f7a4a"); lying(k, 150, 80, -30, "#8a4a1e"); lying(k, 60, 78, 62, "#c8963a", "#fff6e4"); lying(k, 236, 72, 8, "#8a4a1e"); lying(k, 118, 84, 100, "#3f7a4a"); k.mark("o4_haobottles", 146, 20, 55);
    k.put("arm", 100, 70, { c: MU, ry: 56 }).put("fridge", 146, 9, { w: 25, d: 16, h: 48, c: "#e4e9ed" }).put("bin", 272, 78, { c: "#4e5868", h: 13, r: 5 }).put("carton", 24, 84, { w: 16, d: 13, h: 11 }); ceil(k, 170, 44, .6);
    return { ...SKY3.inside(ph), dayL: { k: .8, h: .84, env: .8, key: "#fff0d8" }, poses: [{ at: [100, 128], x: 102, z: 71 }] };
  }, "haoapt");

  /* ---------- 玉雕工作室：掉漆的老綠牆、一地白色的石粉 ---------- */
  room("qshop", (k, ph) => {
    const GW = "#93b09c"; k.room({ h: 60, wall: { c: GW, base: "#4a6656", crown: "#4a6656" }, floor: { kind: "stone", c: "#9a9c96" }, lip: "#8f959a", gap: [[40, 232]] });
    k.pic(136, 1, .3, 264, 56, (g, w, h) => { g.clearRect(0, 0, w, h); const q = K.rng(5); for (let i = 0; i < 15; i++){ const x = q() * w, y = q() * h, u = 2 + q() * 5; O(g, x, y, u, "#b4c9b8", u * .5); O(g, x + u * .6, y + u * .2, u * .5, "#dfe6da", u * .3); } }, { cut: 1 });
    k.put("pegtools", 122, 0, { y: 26, w: 100, h: 28 }).put("jadecase", 228, 0, { y: 10, w: 64, h: 40, d: 9 }).put("calendar", 34, 0, { y: 30, ...MARCH });
    // 工作台：滴水的磨玉機、蓋著濕布的觀音
    k.use("wood"); { const c = k.c("#8a6a4c"); k.blob(126, 24, 106, 38); k.box(126, 16, 24, 98, 3.4, 28, c, { r: k.v(1.1, .4) }); [[-44, -10], [44, -10], [-44, 10], [44, 10]].forEach(([x, z]) => k.box(126 + x, 0, 24 + z, 5, 16.4, 5, sh(c, -.14), { r: .8 })); k.box(126, 4, 24, 88, 1.8, 20, sh(c, -.2), { r: .4 }); } k.put("lathe", 98, 21, { y: 19.4, on: () => true }).put("guanyin", 142, 21, { y: 19.4 }).put("bowl", 120, 28, { y: 19.4, r: 4.4, c: "#dfe7ea" }).put("deskLamp", 158, 17, { y: 19.4, c: "#4a6656" }); k.at(164, 19.4, 27, -10, () => { k.use("wood"); k.box(0, 0, 0, 15, 1.4, 8, "#a87c4e", { r: .4 }); k.use("metal"); for (let i = 0; i < 6; i++) k.rod([-5.6 + i * 2.2, 1.8, -3], [-5.6 + i * 2.2, 1.8, 2.6], .5, i % 3 ? "steel" : "gold", { seg: 7 }); }); k.put("carton", 106, 24, { y: 5.8, w: 17, d: 12, h: 9 }); k.at(146, 5.8, 24, 0, () => F.stones(k, { w: 24, d: 10, n: 8, list: ["#a8aaa2", "#c4c8bc", "#8f9a8c"], seed: 3 })); k.mark("o4_tools", 130, 28, 26);
    // 小桌：翻開的訂製單本子
    k.put("table", 35, 34, { w: 42, d: 20, h: 16.5, c: "#a8784a" }); k.at(30, 16.6, 35, -6, () => { k.use("plain"); [-1, 1].forEach(s => { k.box(s * 5, 0, 0, 9.8, .9, 13, "#fff8e8", { r: .3, seg: 1 }); k.pic(s * 5, .95, 0, 9, 12, ART2D.doc({ title: s < 0 ? "訂製單" : "", n: 6, bg: "#fff8e8" }), { lay: 1 }); }); k.use("metal"); for (let i = 0; i < 6; i++) k.ring(0, .7, -5 + i * 2, .9, .18, "steel", { rz: 90, a: 10, b: 5 }); }); k.mark("doc_qiu_order", 30, 20, 36); k.put("cup", 48, 32, { y: 16.5, c: "#ffffff", fill: "#8a5a2e" }).put("pen", 42, 39, { y: 16.5, ry: 30 }).put("radio", 48, 27, { y: 16.5, s: .8 });
    // 一箱染過色、綠得很假的石頭
    k.at(221, 0, 60, 4, () => { const c = k.c("#b08a56"); k.blob(0, 0, 48, 28); k.use("wood"); k.box(0, 0, 0, 38, 1.6, 19, sh(c, -.2), { r: .3 }); [2, 7].forEach(y => { [-1, 1].forEach(s => { k.box(0, y, s * 9.6, 40, 4, 1.4, c, { r: .4 }); k.box(s * 19.6, y, 0, 1.4, 4, 19, sh(c, -.06), { r: .4 }); }); }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.box(a * 18.4, 0, b * 8.4, 2.4, 11.6, 2.4, sh(c, -.14), { r: .3 })); k.at(0, 5, 0, 0, () => F.stones(k, { w: 35, d: 16, n: 18 })); }); k.mark("o4_stones", 221, 18, 62);
    // 地上的石粉：一層薄薄的白，中間踩出幾個腳印
    k.pic(120, .16, 66, 146, 36, (g, w, h) => { g.clearRect(0, 0, w, h); const q = K.rng(8); for (let i = 0; i < 26; i++){ const e = q() * 6.3, u = Math.sqrt(q()); O(g, w / 2 + Math.cos(e) * u * w * .44, h / 2 + Math.sin(e) * u * h * .4, 6 + q() * 9, "rgba(250,250,244,.34)", 2.4 + q() * 3); } for (let i = 0; i < 240; i++){ const e = q() * 6.3, u = Math.sqrt(q()); O(g, w / 2 + Math.cos(e) * u * w * .49, h / 2 + Math.sin(e) * u * h * .47, .3 + q() * .5, "#fffffa"); } [[.44, .3], [.5, .5], [.42, .62], [.5, .84]].forEach(([x, y]) => { O(g, w * x, h * y, 1.5, "#8f918b", 2.6); O(g, w * x, h * y + 2.9, 1.2, "#8f918b", 1.1); }); }, { lay: 1, cut: 1 }); k.mark("d4_dust", 92, 2, 66);
    k.put("stool", 62, 60, { c: "#4a6656", wood: 1 }).put("fan", 184, 14, {}).put("bucket", 82, 44, { c: "#5f8fc0" }); ceil(k, 126, 40, 1, "#fff4dc"); k.near(() => { k.use("metal"); k.box(136, -.4, 95, 190, 1, 4, "#8f959a", { r: .3 }); });
    return { ...SKY3.inside(ph) };
  }, "qiu");

  /* ---------- 乾冰倉庫：藍灰色的鐵皮、濕濕的水泥地、貼著地面飄的白煙 ---------- */
  room("iyard", (k, ph) => {
    const NAVY = "#2f5f9c"; k.room({ h: 64, wall: { c: "#9fb4c4", pat: "corrugate", base: "#5a6e80", crown: "#dfe8ee" }, floor: { kind: "paving", c: { toy: "=#8fa9bb", paper: "=#9db1c0", _: "#86949c" }, size: 40 }, lip: "#5a6e80", gap: [[120, 200]] });
    // 招牌、日光燈
    k.use("metal"); k.box(160, 45, 1.2, 122, 14, 2, k.c("#2a6ab8"), { r: k.v(1.4, .5) }); k.pic(160, 46, 2.3, 118, 12, (g, w, h) => { R(g, 0, 0, w, h, "#2a6ab8"); T(g, "極凍乾冰", w * .36, h * .52, h * .78, "#ffffff", { b: 900 }); T(g, "−78°C 全年配送", w * .79, h * .53, h * .38, "#bfe4ff", { b: 700 }); }); ceil(k, 80, 40, .8, "#eef6ff"); ceil(k, 240, 40, .8, "#eef6ff");
    // 左邊牆上的倉庫門，貼著警告
    k.zone("L", () => k.at(-36, 0, 0, 0, () => { F.colddoor(k, { w: 37, h: 49, t: "" }); k.pic(-1, 21, 8.4, 21, 20, (g, w, h) => { R(g, 0, 0, w, h, "#ffd23a"); g.strokeStyle = "#26283a"; g.lineWidth = .7; g.strokeRect(.9, .9, w - 1.8, h - 1.8); P(g, [[w / 2, h * .08], [w * .64, h * .32], [w * .36, h * .32]], "#d8382c"); T(g, "!", w / 2, h * .235, h * .16, "#ffffff", { b: 900 }); [["禁止密閉空間", .43], ["存放乾冰", .57]].forEach(([t, y]) => T(g, t, w / 2, h * y, h * .125, "#26283a", { b: 900 })); [["二氧化碳", .74], ["會讓人窒息", .86]].forEach(([t, y]) => T(g, t, w / 2, h * y, h * .1, "#b8261c", { b: 800 })); }); k.mark("d4_frost", -1, 38, 9); }));
    // 乾冰製造機、二氧化碳鋼瓶
    k.put("icemaker", 50, 11, { w: 60, d: 18, h: 33 }).put("gasbottles", 107, 7, { n: 4, h: 37, c: "#4a7a52" }); k.put("bucket", 74, 32, { c: "#dfe7ec" });
    // 一箱一箱的藍色保冷箱
    [[166, 14, 0, "藍-02"], [190, 14, 0, "藍-05"], [214, 14, 0, "藍-09"], [178, 14, 13.4, "藍-11"], [203, 14, 13.4, "藍-04"], [174, 36, 0, "藍-01"], [214, 37, 0, "藍-08"]].forEach(([x, z, y, t], i) => k.put("coolbox", x, z, { y, t, w: 22, d: 16, ry: i > 4 ? (i - 5.5) * 9 : 0 }));
    // 雲頂退回的那一箱（只有第二天在）：翻的時候蓋子打開，乾冰底下有一團白色餐巾
    if (ph === 1){ flip(k, "rummage", 152, 128, () => k.put("coolbox", 128, 61, { w: 23, d: 17, t: "藍-07" }), () => k.put("coolbox", 128, 61, { w: 23, d: 17, t: "藍-07", open: 1, f: q => { F.dryice(q, { n: 5, w: 18, d: 12, fog: 0 }); q.use("fabric"); q.ball(3.6, 5.2, 1.6, 4.2, 2.8, 3.4, "#ffffff", { a: 16, b: 10 }); q.ball(6.2, 6.6, .8, 1.6, 1.8, 1.4, "#f4f0ea", { a: 10, b: 8 }); q.pic(3.6, 7.95, 2, 3.4, 2, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "雲頂", w / 2, h / 2, h * .8, "#b8902f", { b: 800 }); }, { lay: 1, cut: 1 }); } })); k.mark("ev_box", 128, 17, 62); }
    // 出貨單：夾板放在桌上
    k.put("table", 274, 28, { w: 54, d: 23, h: 17, c: "#b9c2ca" }); k.at(264, 17, 30, -6, () => { k.use("wood"); k.box(0, 0, 0, 11, .8, 15, "#b98a56", { r: .3 }); k.pic(0, .84, .8, 9.6, 12.4, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "出貨・回收單", w / 2, h * .1, h * .1, "#2f5f9c", { b: 800 }); for (let i = 0; i < 5; i++){ R(g, w * .08, h * (.22 + i * .14), w * .84, .16, "#b6bfce"); R(g, w * .12, h * (.26 + i * .14), w * (.5 - i % 2 * .16), h * .05, "#7a869c"); R(g, w * .74, h * (.26 + i * .14), w * .14, h * .05, i === 2 ? "#d8483e" : "#7a869c"); } }, { lay: 1 }); k.use("metal"); k.box(0, .7, -6.6, 5, 1.2, 2, "steel", { r: .4 }); }); k.mark("ev_icesheet", 264, 20, 31); k.put("digiscale", 288, 26, { y: 17, t: "0.0 kg", w: 17, d: 14 }).put("cup", 279, 35, { y: 17, c: "#e8705a" }).put("pen", 274, 37, { y: 17, ry: 30 }).put("gloves", 250, 24, { y: 17 });
    k.put("dolly", 277, 77, { ry: 14, c: NAVY }); k.at(277, 5.6, 77, 14, () => F.coolbox(k, { w: 20, d: 14, t: "藍-06" })); [40, 176].forEach((x, i) => k.put("puddle", x, 76 + i * 8, { w: 34, d: 10 }));
    // 白煙：貼著地面慢慢飄
    k.put("dryice", 62, 40, { n: 5, w: 20, d: 9, seed: 6, fog: 0 }); k.put("mist", 0, 0, { list: [[40, 0, 44, 58, 16], [86, 0, 50, 54, 13], [62, 0, 62, 66, 14], [118, 0, 40, 50, 12], [190, 0, 56, 50, 11], [240, 0, 74, 46, 10]], drift: 8 }); k.mark("o4_smoke", 70, 5, 56);
    return { ...SKY3.inside(ph), dayL: { key: "#eef6ff", k: .96, env: .95 } };
  }, "ice");

  /* ---------- 小套房：淡紫色、淺木頭，收得整整齊齊 ---------- */
  room("sroom", (k, ph) => {
    const OAK = "#e2c69c", LILAC = "#b7a3cf"; k.room({ h: 60, wall: { c: "#efe6f2", base: "#cdb8a0", crown: "#ffffff", pat: "stripe", pc: "#e8dcee" }, floor: { kind: "plank", c: "#e0c49a", c2: "#d8ba8e" }, win: [{ x: 121, y: 24, w: 54, h: 27, view: SKY3.win(ph, "city"), frame: "#ffffff", nx: 2, curtain: LILAC, open: .86 }], lip: "#cdb8a0" });
    k.put("rug", 142, 56, { w: 84, d: 40, c: "#cdbce0", b: "#ffffff", round: 1, p: "#dccdec" });
    // 書架：專業書，中間放著裱框的證書
    k.put("shelf", 35, 7.4, { w: 58, d: 12.6, h: 50, n: 4, c: "#f7f1ea", fill: (q, w, h, row) => { q.use("plain"); const COL = ["#b7a3cf", "#e8b4a4", "#8fb8c4", "#f0d08a", "#7f8fb4", "#a8c49a"], r = K.rng(row * 7 + 3); let x = -w / 2; const end = row === 1 ? 2 : w / 2 - 3 - r() * 8; while (x < end){ const a = 2.2 + r() * 2; q.box(x + a / 2, 0, .6, a - .2, h - 1 - r() * 2.4, 7.4, q.c(COL[r() * 6 | 0]), { r: .25, seg: 1 }); x += a; } if (row === 1) q.at(w / 2 - 10.6, 0, 3, 0, () => F.photo(q, { w: 17, h: h - .4, c: "gold", draw: ART2D.cert({ title: "年度最佳鑑定師", t: "蘇曼文", sub: "2019" }) })); else if (row === 2) q.at(w / 2 - 5, 0, 3, 0, () => F.jar(q, { h: h - 2 })); } }); k.mark("o4_sushelf", 34, 34, 15);
    k.put("frame", 78, 1, { y: 28, w: 19, h: 16, c: OAK, m: 1, draw: (g, w, h) => { V4(g, w, h, "#ded6ea", "#c4b8d8"); bust(g, w * .34, h * .5, w * .13, { top: "#e8a4b4", hair: "#3a2c3a", long: 1 }); bust(g, w * .68, h * .44, w * .13, { top: "#3f4456", hair: "#c4c4ca", old: 1 }); } }); k.mark("d4_suphoto", 78, 40, 4);
    // 窗邊的書桌：平板還亮著、一張黃色的便條紙
    k.put("desk", 121, 9, { w: 66, d: 16, h: 17.5, c: OAK, l: "legs", r: "drawers" }).put("office", 118, 28, { c: "#f2ecf6", c2: LILAC, ry: 176 }); k.at(104, Y1, 10, 6, () => { k.use("plain"); k.tilt(0, 0, -3, 0, 34, 0, () => k.box(0, 0, 0, 3, 7, .7, "#9aa0ac", { r: .2, seg: 1 })); k.tilt(0, 0, 0, 0, -22, 0, () => { k.box(0, 0, 0, 16, 11.4, .8, "dark", { r: .6 }); k.pic(0, .8, .5, 14.4, 9.8, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); RR(g, w * .06, h * .06, w * .88, h * .13, h * .06, "#e4e8f0"); T(g, "搜尋紀錄", w * .3, h * .13, h * .09, "#6a7388", { b: 700 }); ["乾冰 昇華 多久", "重量感應器 漂移補償", "極凍乾冰 五股 電話", "鑑定錯誤 法律責任"].forEach((t, i) => { O(g, w * .09, h * (.32 + i * .17), h * .03, "#a8b2c4"); T(g, t, w * .15, h * (.325 + i * .17), h * .1, "#33405a", { a: "left", b: 600 }); }); }, { lit: true }); }); }); k.mark("ev_tablet", 104, 28, 11); k.at(136, Y1, 12, 8, () => { k.use("plain"); k.box(0, 0, 0, 8, .4, 8, "#ffe58a", { r: .1, seg: 1 }); k.pic(0, .44, 0, 7.4, 7.4, (g, w, h) => { R(g, 0, 0, w, h, "#ffe58a"); [["21:55", .16], ["樹脂 氣泡", .38], ["比重？", .58]].forEach(([t, y]) => T(g, t, w / 2, h * y, h * .17, "#3a3a6a", { b: 700 })); T(g, "不可能", w / 2, h * .83, h * .18, "#3a3a6a", { b: 800 }); g.strokeStyle = "#3a3a6a"; g.lineWidth = .22; [0, .5, 1].forEach(e => { g.beginPath(); g.ellipse(w / 2, h * .82, w * .34 + e * .4, h * .13 + e * .3, -.05 + e * .08, 0, 7); g.stroke(); }); }, { lay: 1 }); }); k.mark("ev_sunote", 136, 21, 13); k.put("deskLamp", 149, 6, { y: Y1, c: LILAC }).put("pens", 121, 6, { y: Y1, c: "#e8b4a4" });
    // 床鋪得很平
    k.put("bed", 45, 60, { ry: 90, w: 44, d: 68, n: 1, h: 23, c: OAK, cover: "#c4b0dc", sheet: "#fffaff" }).put("cabinet", 20, 30, { w: 18, d: 13, h: 14, c: "#f7f1ea", rows: [[1, 1, "d"], [1, 1, "d"]] }).put("plant", 20, 30, { y: 14, size: .5, kind: "leaf", pot: LILAC });
    // 小廚房
    k.put("counter", 219, 8, { w: 64, d: 15, h: 22, cab: "#f7f1ea", c: "#cbb898", faces: 3 }); k.at(203, 22, 8.4, 0, () => F.sink(k, { w: 22 })); k.put("kettle", 226, 8, { y: 22, c: LILAC }); k.at(241, 22, 8, 0, () => { k.use("metal"); k.box(0, 0, 0, 16, 10, 11, "#f4f0f8", { r: k.v(1.2, .5) }); k.box(-2, 1.6, 5.5, 10, 6.8, .5, "#3f4456", { r: .4, seg: 1 }); [2.4, 5, 7.6].forEach(y => k.ball(6, y, 5.7, .7, .7, .4, "#a8a4b8", { a: 8, b: 6 })); }); k.put("cabinet", 219, 5, { y: 42, w: 62, d: 9, h: 14, c: "#f7f1ea", rows: [[1, 3, "w"]] });
    // 橘貓和空空的貓碗
    k.put("arm", 196, 58, { c: "#c79ab0", ry: -58 }).put("cat", 168, 63, { ry: -24 }).put("petbowl", 180, 78, {}); k.mark("o4_sucat", 168, 13, 64); k.put("floorLamp", 240, 40, { c: LILAC }); ceil(k, 120, 44, .7, "#fff4ea");
    return { ...SKY3.inside(ph), poses: [{ at: [196, 116], x: 195, z: 58 }] };
  }, "suhome");

  /* ---------- 建國高架橋下的假日玉市 ---------- */
  const SHOPPERS = [{ skin: "#e0b48c", hair: "#5a5a5a", hairStyle: "short", top: "#8a6a4a", bottom: "#3a3a3a" }, { skin: "#e8c09a", hair: "#1a1410", hairStyle: "bun", top: "#c84a6a", bottom: "#2a2a3a", skirt: true }, { skin: "#d8a880", hair: "#2a2220", hairStyle: "short", top: "#3a6a8a", bottom: "#4a4a3a" }];
  room("mstall", (k, ph) => {
    const RED = "#c8382e"; k.outdoor({ z0: -48, fz: -48, h: 62, far: SKY3.far(ph, "city"), fy: -6, fh: 74 }); k.floor({ kind: "asphalt", c: "#7c838c", x0: -60, x1: 412, z0: -48, z1: 170, slab: 0 }); k.floor({ kind: "asphalt", c: "#5f6670", x0: -60, x1: 412, z0: -48, z1: 0, slab: 0, y: .05 });
    k.put("viaduct", 176, 0, { w: 480, h: 40, pillars: [-125, 135] }); k.mark("d4_bridge", 311, 37, 16); [30, 90, 150, 210, 270, 330].forEach(x => k.box(x, .02, 100, 1.6, .16, 36, "#eef0ec", { r: 0, seg: 1, mat: "flat" }));
    // 後面一排攤位：玉、佛珠、老錢幣
    [["#c8463a", 0], ["#2f6fb8", 1], ["#e8b83a", 2], ["#3f8f5f", 3]].forEach(([c, g], i) => k.put("jadestall", 98 + i * 54, 13, { g, c, w: 46, d: 15, h: 42 })); k.mark("o4_market", 152, 22, 21);
    // 福記：紅布的攤子、小秤、老保險櫃
    const FX = 176, FZ = 59; k.blob(FX, FZ, 108, 28); k.use("fabric"); k.box(FX, 0, FZ, 97, 15, 17, k.c(RED), { r: k.v(1.2, .4) }); for (let i = 0; i < 12; i++) k.box(FX - 44 + i * 8, .4, FZ + 8.6, 1.2, 14, .6, sh(k.c(RED), -.14), { r: .2, seg: 1 }); k.pic(FX, 2.4, FZ + 9.1, 44, 10.4, (g, w, h) => { R(g, 0, 0, w, h, "#fff3d6"); T(g, "福記　玉器收售", w / 2, h * .53, h * .54, "#a8281e", { b: 900 }); }); k.use("wood"); k.box(FX, 15, FZ, 100, 2, 19, k.c("#8a5a3a"), { r: k.v(.9, .4) }); k.use("fabric"); k.box(FX, 16.9, FZ, 95, .5, 16, k.c("#4a2f42"), { r: .1, seg: 1 }); k.at(145, 17.4, FZ + 1, 0, () => F.digiscale(k, { w: 14, d: 11 })); k.mark("o4_scale2", 145, 25, FZ + 4); k.use("tile"); ["#4fb87a", "#e8e6d8", "#2f8a5c", "#c4dca0"].forEach((c, i) => [0, 1].forEach(j => (i + j) % 2 ? k.ring(161 + i * 6.4, 18.2, FZ - 3.4 + j * 6.6, 1.9, .65, k.c(c), { rx: 90, a: 18, b: 7 }) : k.ball(161 + i * 6.4, 18.4, FZ - 3.4 + j * 6.6, 1.8, 1.2, 1.5, k.c(c), { a: 12, b: 8 })));
    const open = evOn("e_ho_safe"), G = k.c("#4f6a7c"); if (!open) k.put("safe", 210, 33, { w: 27, d: 17, h: 24, c: "#4f6a7c" }); else { k.at(210, 0, 33, 0, () => { k.blob(0, 0, 36, 26); k.use("metal"); [0, 21.6].forEach(y => k.box(0, y, 0, 27, 2.4, 17, G, { r: .8 })); [-1, 1].forEach(s => k.box(s * 12.3, 1, 0, 2.4, 22, 17, G, { r: .8 })); k.box(0, 1, -7.4, 25, 22, 1.6, sh(G, -.42), { r: .1, seg: 1 }); k.box(0, 11.4, -.6, 23, .9, 14, sh(G, -.25), { r: .2, seg: 1 }); k.at(-13, 1.4, 8.5, 104, () => { k.box(-12.4, 0, 0, 24.6, 21, 1.8, sh(G, .1), { r: .8 }); k.turn(-14, 12, -1, [[0, 0], [3.2, 0], [3.2, 1], [0, 1.2]], "steel", { rx: -90, seg: 20 }); }); });
      // 打開保險櫃以後，老木盒才拿出來放在攤子上
      k.at(199, 17.4, FZ + .6, -6, () => { const c = k.c({ toy: "=#83503a", paper: "=#8a5a42", _: "#6d432c" }); k.use("wood"); k.box(0, 0, 0, 17, 6.6, 11.4, c, { r: k.v(.9, .4) }); k.box(0, 6.2, 0, 17.8, 2.4, 12.2, sh(c, .1), { r: k.v(.9, .4) }); k.use("gold"); k.box(0, 4.6, 6, 3.4, 3.4, .8, "gold", { r: .4, mat: "gold" }); k.pic(0, 8.64, 0, 15, 8.6, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "葉府・貔貅", w / 2, h * .52, h * .33, "#f2dcae", { b: 900, f: '"Noto Serif TC","PMingLiU",serif' }); }, { lay: 1, cut: 1 }); }); k.mark("ev_real", 199, 28, FZ + 2); }
    k.put("carton", 292, 38, { w: 15, d: 12, h: 10 }).put("cone", 330, 44).put("bin", 24, 30, { h: 15, r: 5.6, c: "#4f8f6a" }).put("scooter", 26, 84, { ry: 70, c: "#e8705a" }); k.near(() => k.put("streetLamp", 344, 118, { h: 44, light: { on: () => false } }));
    const [A, B, C2] = SHOPPERS; return { ...SKY3.light(ph), edge: k.d + 9, view: 262, people: () => [{ id: "buyerA", L: A, x: 110, y: k.wall + 40, act: "look", dir: "up" }, { id: "buyerB", L: B, x: 236, y: k.wall + 42, act: "idle", dir: "side", face: -1 }, { id: "buyerC", L: C2, x: 60, y: k.wall + 110, act: "idle", dir: "side", face: 1 }] };
  }, "market");


  /* ================= 監視器的片段、宣傳影片、真相重現：每支鏡頭拍哪裡、站在哪裡（寫法見 style3d/clip3.js） ================= */
  if (typeof CLIP3 !== "undefined"){
    // 推車上放什麼（原點＝推的人腳下）；手上捧著的貔貅
    const push = (f, h = 18) => k => k.at(0, 0, 21, -90, () => F.cart(k, { w: 27, d: 16, h, bar: 20 - h, f }));
    const COOL = "#3a6ac8", ice = (q, n) => F.dryice(q, { n, w: 20, d: 12, fog: 0 });
    Object.assign(CLIP3.GROUND, {
      foodcart: push((q, i) => i ? (q.use("fabric"), q.box(0, 0, 0, 24, .8, 14, "#ffffff", { r: .3 }), cloche(q, -5.6, .8, 0, 5.6), cloche(q, 6, .8, 1, 4.6)) : plates(q, 0, 0, 0, 6, 5)),
      rackcart: push(q => F.glassrack(q, { w: 23, d: 13, h: 4.6 })),
      coolcart: push((q, i) => i ? F.coolbox(q, { w: 21, d: 14, h: 11, c: COOL }) : [-8, 0, 8].forEach(x => q.at(x, 0, 0, 0, () => F.carton(q, { y: 1, w: 7, h: 5, d: 9, c: "#f4e3c0" }))), 15),
      icecart: push((q, i) => ice(q, i ? 9 : 5))
    });
    CLIP3.ITEM.pixiu = { way: "up", c: "", two: [3, 2, 3], f(k){ k.at(0, -1.6, 1, -35, () => F.pixiu(k, {})); } };
    CLIP3.ITEM.coolbox = { way: "up", c: COOL, two: [7.6, 5.4, 6], f(k, c){ k.at(0, -5.4, 0, 0, () => F.coolbox(k, { w: 15, d: 11, h: 9.6, c })); } };
    const SILK = { toy: "=#2a6a4c", paper: "=#2f6a50", _: "#1f4c38" };
    Object.assign(CLIP3.ITEM, {
      pouch: { way: "up", c: "", f(k){ k.use("fabric"); k.pad(0, -2.4, 1.6, 7.4, 5, 5.4, k.c(SILK), { e1: .6, e2: .5 }); k.tube([[-2, 2.4, 1.6], [0, 3.4, 1.2], [2, 2.4, 1.6]], .34, "gold"); } },
      wrapped: { way: "up", c: "", two: [4, 2.6, 3.4], f(k){ k.use("fabric"); k.pad(0, -2.6, 0, 9.6, 6.4, 6.6, "#ffffff", { e1: .7, e2: .6 }); k.ball(1.6, 3, .4, 2.2, 1.7, 1.8, "#3aa870", { a: 12, b: 8, mat: "tile" }); [-3, 3].forEach(x => k.box(x, -2.2, 0, .6, 5.6, 6.8, "#e6e2d6", { r: .3, seg: 1 })); } },
      pick: { way: "rod", c: "", f(k){ k.use("wood"); k.rod([0, 0, -2], [0, 0, 2], .85, "#8a5434"); k.use("metal"); k.rod([0, 0, 2], [0, 0, 8.4], .36, "steel", { r1: .1 }); } } });
    const beat = q => q ? q.A.beats.indexOf(q.beat) : 0, soft = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); }, within = (u, a, b) => K.clamp((u - a) / (b - a), 0, 1), flat = () => STYLES[E3.style].flat;
    // 走走停停：[[這一刻的幾成, 路線的幾成]…]，中間照比例；兩個一樣的數字＝停在那裡
    const steps = (u, list) => { let i = 0; while (i < list.length - 1 && u > list[i + 1][0]) i++; const [a, b] = list[i], [c, d] = list[i + 1] || list[i]; return u <= a || c === a ? b : b + (d - b) * Math.min(1, (u - a) / (c - a)); };

    // 路線走到第 n 點是幾成
    const part = (P, n) => { const L = P.slice(1).map((b, i) => Math.hypot(b[0] - P[i][0], b[1] - P[i][1])), sum = a => a.reduce((x, y) => x + y, 0); return sum(L.slice(0, n)) / sum(L); };

    // 32 樓走廊：每一段（b＝第幾段）的人從哪裡走到哪裡；STOP32＝走到第幾點停下來刷卡
    const STOP32 = { 1: 4, 4: 4, 5: 4, 8: 4 }, walk32 = (id, b) => {
      const two = id === "fangL" || id === "dengL" || id === "guo", out = [[206, 60], [206, 82]];
      if (b === 0 || b === 7) return two ? [[214, 46], [214, 76], [196, 80], [66, 80]] : [...out, [184, 93], [42, 93]];
      if (b === 1) return [...out, [184, 90], [114, 88], [97, 75], [82, 73], [73, 44]];
      if (STOP32[b]) return [[342, 56], [342, 80], [322, 92], [262, 88], [247, 73], [226, 73], [206, 44]];
      if (b === 10) return two && id === "guo" ? [[-8, 103], [144, 101], [200, 86], [211, 40]] : [[20, 88], [150, 86], [198, 76], [204, 40]];
      return [...(b === 6 && id === "jiangL" ? [[206, 40]] : []), ...out, [226, 95], [322, 95], [342, 80], [342, 44]]; };

    const RIDE = [["32", "31"], ["32", "18", "5", "1", "B2"], ["B2", "1", "5", "18", "32"], ["32", "18", "5", "1", "B2"], ["31", "18", "5", "1"]];      // 員工電梯每一段從幾樓到幾樓（中間跳過幾個字）

    const CLIPS = {
      // 32 樓走廊：左邊外面是客用電梯，中間是 3202 的雙開門，右邊是員工通道門
      hcorr: { room: "hotel/hcorr", view: q => ({ x: /^(0|1|7|10)$/.test(beat(q)) ? 150 : 274, y: 92, w: 204, pitch: 35, up: 22 }), opt: () => ({ phase: 0 }), gone: (x, y) => y < 46,
        // 每一段開哪兩扇門：出來的那一扇、進去的那一扇（要刷卡的刷了才開）
        door: (to, near, q) => { const b = beat(q), [from, into, card] = [["hsuite"], ["hsuite", "hpei", 1], ["hsuite", "hsvc"], ["hsuite", "hsvc"], ["hsvc", "hsuite", 1], ["hsvc", "hsuite", 1], ["hsuite", "hsvc"], ["hsuite"], ["hsvc", "hsuite", 1], ["hsuite", "hsvc"], ["", "hsuite"]][b]; return to === from ? q.k < (b === 6 ? .46 : .32) : to === into ? q.k > (card ? .7 : .5) : 0; },
        path: (id, q) => walk32(id, beat(q)), pace: (id, q) => { const b = beat(q), n = STOP32[b]; if (n){ const u = part(walk32(id, b), n); return steps(q.k, [[0, 0], [.52, u], [.76, u], [1, 1]]); } return b === 10 ? id === "guo" ? within(q.k, .08, .99) : q.k / .86 : b === 6 ? id === "jiangL" ? within(q.k, .14, 1.02) : q.k / .92 : q.k; },
        pose: (id, p, q) => { const b = beat(q); return STOP32[b] ? (p.go ? "stand" : "door@card") : id === "kaiL" ? "push@" + (b === 3 ? "rackcart" : "coolcart") : b === 2 ? "push@foodcart" : null; }, head: (id, p, q) => beat(q) === 6 ? 6 : 180 + (beat(q) === 1 ? -24 : 24) },
      // 員工電梯：鏡頭在電梯最裡面的上方，對著門
      svclift: { R: { id3: "auction:svclift", w: 100, h: 122, wall: 60 }, view: { x: 50, y: 88, w: 126, pitch: 33, up: 26 }, gone: (x, y) => y < 40,
        opt: q => { const b = beat(q), run = RIDE[b], u = within(q.k, b === 3 ? .5 : .56, .95); return { phase: 0, at: run[0], open: q.k < .06 ? 1 : 1 - soft(within(q.k, b === 3 ? .4 : .36, b === 3 ? .5 : .5)), floor: run[Math.min(run.length - 1, Math.floor(u * run.length))], down: b !== 2 }; },
        path: (id, q) => /^(0|1|3)$/.test(beat(q)) ? [[50, 36], [50, 60], [64, 80]] : beat(q) === 2 ? [[50, 40], [48, 78], [40, 94]] : [[50, 40], [52, 78], [62, 94]], pace: (id, q) => beat(q) === 3 ? steps(q.k, [[0, 0], [.2, .5], [.27, .5], [.42, 1]]) : within(q.k, 0, .34),
        look: (id, L, q) => id === (/^(0|4)$/.test(beat(q)) ? "jiangL" : "kaiL") ? L : null, pose: (id, p, q) => { const b = beat(q); return b === 0 ? "push@foodcart" : b === 1 ? "push@rackcart" : b === 3 ? (q.k > .62 && q.k < .9 ? "stand+puff&coolcart" : "push@coolcart") : null; },
        head: (id, p, q) => [-30, -80, 24, -80, -26][beat(q)], turn: (id, p, q) => /^(1|3)$/.test(beat(q)) ? 34 : 0, mood: (id, p, q) => beat(q) === 3 ? "tired" : "" },
      // 大廳：先在員工出口的檢查桌，然後從旋轉門出去
      hlobby: { room: "hotel/hlobby", view: q => beat(q) ? { x: 226, y: 160, w: 262, pitch: 36, up: 8 } : { x: 308, y: 116, w: 158, pitch: 31, up: 20 }, opt: q => ({ phase: 0, near: !beat(q), bag: !beat(q) && q.k > .3 && q.k < .9 }), door: () => 0,      // near＝鏡頭在沙發前面，拍不到沙發
       
        path: (id, q) => id !== "suC" ? null : beat(q) ? [[298, 119], [238, 122], [204, 136], [184, 158], [181, 184], [176, 203]] : [[250, 108], [298, 119]], pts: { "150,96": [351, 119] }, pace: (id, q) => id === "suC" ? (beat(q) ? within(q.k, 0, .78) : within(q.k, 0, .26)) : null,
        pose: (id, p, q) => { const u = q.k; return id === "guo" ? (beat(q) ? null : u > .3 && u < .88 ? "reach" : "stand") : beat(q) ? (p.go ? "carry@bag/#5a3a2a" : "raise&bag/#5a3a2a") : u > .3 && u < .9 ? "stand" : "carry@bag/#5a3a2a"; },
        head: (id, p, q) => id === "guo" ? (beat(q) ? -52 : -74) : beat(q) ? -30 : 66, nod: (id, p, q) => id === "guo" && !beat(q) && q.k > .3 && q.k < .88 ? 16 : 0,
        cars: q => beat(q) ? { taxi: { x: 0, c: "#ffc928" } } : {}, car: (x, q) => ({ x: 214 + 230 * (1 - soft(q.k / .8)), z: 164, up: -3.4, ry: 180, kind: "taxi", beam: q.k < .8 }) },
      // B2 卸貨區：左邊是冷藏室，前面是停車的地方
      hdock: { room: "hotel/hdock", view: q => beat(q) === 1 ? { x: 146, y: 116, w: 262, pitch: 33, up: 8 } : { x: 100, y: 98, w: 214, pitch: 33, up: 16 }, door: () => 0,
        opt: q => { const b = beat(q); return { phase: 0, cold: b === 0 ? +(q.k > .3) : 1, inside: b === 0, load: b === 1, truck: b === 1 ? 170 * (1 - soft(q.k / .34)) : undefined }; }, look: (id, L, q) => id === "cheng" && beat(q) > 1 ? null : L,
        path: (id, q) => { const b = beat(q); return id === "kaiL" ? [[222, 119], [104, 116], [72, 100], [64, 88], [63, 70]] : id === "cheng" ? [[60, 48], [62, 78], [84, 100], [132, 116]] : id !== "suL" ? null : b === 2 ? [[222, 116], [130, 98], [104, 85]] : [[104, 85], [126, 104], [156, 116]]; }, pts: { "40,98": [44, 107] },
        pace: (id, q) => id === "cheng" ? within(q.k, .24, .9) : id === "suL" ? within(q.k, 0, beat(q) === 2 ? .36 : .3) : null, pose: (id, p, q) => id === "kaiL" ? "push@coolcart" : id === "cheng" ? "hold@coolbox/" + COOL : id === "suL" ? (beat(q) === 3 ? "phone" : p.go ? "stand" : q.k > .52 ? "point:L" : "stand") : null,
        head: (id, p, q) => id === "cai" ? (beat(q) === 2 ? 66 : 48) : id === "suL" ? (beat(q) === 3 ? 38 : q.k > .52 ? 248 : -72) : id === "cheng" ? 66 : 0, mood: id => id === "suL" ? "worried" : "" }
    };
    /* ---------- 3202 的套房：瀚古的宣傳影片、真相重現（兩段用同一個場景名字，看鏡頭的名字分） ----------
       每一刻一格：view 鏡頭、opt 房間的樣子、who(id, q) → { at 路線, u 走了幾成, pose, head, mood }；回傳 null＝這個人不在場 */
    const shake = q => 15 * Math.sin(q.sec * 5.2), CASE = { x: 104, y: 112, w: 132, pitch: 27, up: 23 }, HALL = { x: 86, y: 118, w: 200, pitch: 33, up: 18 }, still = (x, y, pose, head, mood) => ({ at: [[x, y]], u: 1, pose, head, mood });
    // 拿著放大鏡看：慢慢推近，看到一半，手停在半空中
    const stare = q => ({ view: { x: 111, y: 110, w: 122 - 34 * soft(q.k / .8), pitch: 24, up: 25 }, opt: { set: "party", case: "wide", what: "none" }, su: still(112, 112, "lens&pixiu", -24, q.k > .5 ? "shock" : "plain") });
    const PARTY = [
      q => ({ view: { x: 88, y: 116, w: 172, pitch: 32, up: 18 }, opt: { set: "party", case: "full", mist: soft(within(q.k, .24, .7)) }, who: { kaiL: { at: [[36, 60], [27, 92], [28, 116]], u: within(q.k, 0, .3), pose: "push@icecart", head: 74 }, peiL: still(116, 100, q.k > .34 ? "clap" : "stand", -56, "smile"), fangL: still(142, 108, q.k > .4 ? "clap" : "stand", -54), haoL: still(124, 134, q.k > .46 ? "clap" : "stand", -62) } }),
      () => ({ view: { x: 104, y: 104, w: 150, pitch: 28, up: 23 }, opt: { set: "party", case: "full" }, who: { jiangL: still(128, 90, "cam@phone", -54, "worried") } }),
      q => ({ view: CASE, opt: { set: "party", case: "wide", what: "none", uv: q.k > .12 }, who: { suL: still(113, 98, "stand", q.k > .45 ? 24 + shake(q) : 34, "smile"), peiL: { ...still(134, 120, "shine@torch&pixiu", -40, "plain"), gloves: "#f4f6f8" } } }),
      q => { const s = stare(q); return { ...s, who: { suL: s.su, peiL: { at: [[134, 120], [176, 150], [214, 190]], u: within(q.k, 0, .4), pose: "stand" } } }; },
      q => ({ view: { x: 158, y: 106, w: 156, pitch: 27, up: 24 }, opt: { set: "party", case: "full" }, who: { suL: { at: [[112, 116], [132, 104], [145, 91]], u: within(q.k, 0, .34), pose: "phone", head: 34, mood: "worried" } } })
    ];
    const LATE = [
      q => { const s = stare(q); return { ...s, who: { suL: s.su } }; },
      q => ({ view: HALL, opt: { set: "late", case: "full" }, who: { suL: still(116, 114, "stand", -58, "worried"), kaiL: { at: [[58, 128], [36, 140], [-14, 142]], u: within(q.k, .06, .7), pose: "push@rackcart" } } }),
      // 小備餐間：削乾冰、放到秤上
      q => ({ room: "hotel/hpantry", view: { x: 88, y: 66, w: 104, pitch: 30, up: 25 }, opt: { set: "late", ice: q.k < .56 ? "block" : "scale" }, who: { suL: { at: [[51, 80], [84, 82]], u: within(q.k, .44, .6), pose: q.k < .44 ? "knock@pick" : q.k < .6 ? "stand" : "reach", head: q.k < .5 ? 118 : 126 } } }),
      // 打開櫃子：仿品拿出來，換成乾冰
      q => { const u = q.k; return { view: { ...CASE, w: 118 }, opt: { set: "late", case: u < .16 ? "full" : u < .86 ? "wide" : "fog", what: u < .4 ? "jade" : u < .72 ? "bare" : "ice" }, who: { suL: still(116, 102, u < .16 ? "door@key" : u < .4 ? "reach" : u < .56 ? "hold@pixiu" : u < .72 ? "reach@pouch" : u < .86 ? "reach" : "door@key", u > .4 && u < .56 ? -30 : -66, "worried") } }; },
      // 仿品包在餐巾裡，塞進保冷箱最底下
      q => ({ room: "hotel/hpantry", view: { x: 140, y: 94, w: 116, pitch: 31, up: 16 }, opt: { set: "late", cool: 1 }, who: { suL: { at: [[112, 118], [152, 126], [172, 107]], u: within(q.k, 0, .36), pose: q.k < .44 ? "hold@wrapped" : q.k < .8 ? "kneel+put:L@wrapped" : "kneel+put", head: -66, mood: "worried" } } }),
      q => ({ view: HALL, opt: { set: "late", case: "fog", what: "ice", hood: 1 }, who: { suL: still(120, 118, "stand", -64, "worried"), kaiL: { at: [[60, 128], [36, 140], [-14, 142]], u: within(q.k, .06, .74), pose: "push@coolcart" } } }),
      q => ({ view: HALL, opt: { set: "late", case: "fog", what: "ice", hood: 1 }, who: { suL: { at: [[112, 118], [40, 138], [-14, 142]], u: within(q.k, 0, .9), pose: "stand" } }, more: { dengL: { at: [[142, 128], [70, 148], [-10, 146]], u: within(q.k, 0, 1), pose: "stand" } } }),
      // 沒有人：絨布罩底下，乾冰一點一點變少
      q => ({ view: { x: 86, y: 104, w: 124 - 14 * soft(q.k), pitch: 25, up: 25 }, opt: { set: "late", case: q.k < .55 ? "fog" : "mist", what: "ice", ice: 1 - .84 * q.k, hood: .5 }, who: {} }),
      // 前一年的夏天，天母的書房
      q => ({ room: "yehome/ystudy", view: { x: 206, y: 92, w: 126 - 14 * soft(q.k), pitch: 29, up: 19 }, opt: { set: "aug" }, who: {}, more: { haoY: still(240, 90, q.k < .3 ? "stand" : "hold@pixiu", -38, "worried") } })
    ];
    const shot = q => (q.A.cam === "案發經過重現" ? LATE : PARTY)[beat(q)](q), of = (id, q) => shot(q).who[id];
    CLIPS.hsuite = { room: q => q && shot(q).room || "hotel/hsuite", view: q => shot(q).view, opt: q => ({ phase: 1, ...shot(q).opt }), gone: (x, y) => x < -2 || y < 62 && x < 60, look: (id, L, q) => { const p = of(id, q) || (shot(q).more || {})[id]; return p ? p.gloves ? { ...L, gloves: p.gloves } : L : null; },
      path: (id, q) => (of(id, q) || {}).at, pace: (id, q) => { const p = of(id, q); return p ? p.u : null; }, pose: (id, p, q) => (of(id, q) || {}).pose, head: (id, p, q) => { const w = of(id, q) || (shot(q).more || {})[id]; return w && w.head; }, mood: (id, p, q) => ((of(id, q) || (shot(q).more || {})[id]) || {}).mood,
      more: q => Object.fromEntries(Object.entries(shot(q).more || {}).map(([id, p]) => [id, { line: p.at, k: p.u, pose: p.pose, facing: -1 }])) };
    for (const id in CLIPS) CLIP3.stage("auction:" + id, CLIPS[id]);
  }
})();
