/* =========================================================
   第 2 集：茶園（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case2_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 天氣、天色跟著第幾天走（sky3.js 的 SKY3）；每一天的房間分開建，所以東西可以一天一天不一樣
   - 茶園老家常用的東西（神明桌、紅木椅、茶樹、瓦屋簷……）在 style3d/tw3.js
   ========================================================= */
(() => {
  const EP2 = typeof CASES !== "undefined" && CASES.find(c => c.id === "tea");
  if (!EP2 || !EP2.world || !EP2.world.farm || !EP2.world.farm.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, T, O, L, P } = ART2D, V = ART2D.view;
  // ph＝第幾天（0 起算）；監視器片段（o.clip）裡是當晚的樣子，另外建一份
  const room = (id, build, loc) => E3.room(`tea:${loc || "farm"}:${id}`, { key: o => (o.phase || 0) + (o.clip ? "c" : ""), build(st, o, RR){ const k = new FORM.Kit(st, RR, o); return k.done(build(k, o.phase || 0) || {}); } });
  // 慢慢變過去，不會一下子跳；doing＝主角站在 (x, y) 附近做某個動作（拉抽屜、翻東西……）：0～1
  const ease = goal => { let v = null, last = 0; return t => { const g = goal(t); if (v === null) v = g; v += (g - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const doing = (k, act, x, y, d) => ease(() => k.using(act, x, y, d) ? 1 : 0);
  // 天花板上的燈：天花板切掉了，看不到燈具，只有光
  const ceil = (k, x, z, q) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0 });
  // 茶園老家的牆：上面白灰、下面半截油漆
  const wall = (c, low, o) => ({ c, dado: { h: 25, c: low, kind: "paint", rail: "#7a5a40" }, base: "#6d4a34", crown: "#7a5a40", ...o });
  // 雨天地上的水窪
  const pools = (k, ph, list) => { if (SKY3.wet(ph)) list.forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, c: SKY3.dark(ph) ? "#5f7fae" : "#8fb0c8" })); };

  /* ================= 茶園大門外 ================= */
  room("road", (k, ph) => {
    const wet = SKY3.wet(ph), hurt = ph < 2;
    k.outdoor({ z0: -58, far: SKY3.far(ph, "tea"), fy: 14, fh: 62 });
    k.floor({ kind: "asphalt", c: wet ? "#59606e" : "#666c7a", x0: -60, x1: 380, z0: -4, z1: 66, slab: 0 }); k.floor({ kind: "dirt", c: wet ? "#8f5a38" : "#a86c42", x0: -60, x1: 252, z0: 66, z1: 156, slab: 0 }); k.floor({ kind: "paving", c: "#b9b2a2", size: 20, sizeZ: 14, x0: 252, x1: 380, z0: 66, z1: 156, slab: 0 }); k.floor({ kind: "paving", c: "#b9b2a2", size: 20, sizeZ: 14, x0: 300, x1: 380, z0: -4, z1: 66, y: .12, slab: 0 });
    k.use("rough"); k.box(96, 0, 66.6, 312, 2.4, 3, "stone", { r: k.v(.9, .3) }); for (let x = -46; x < 250; x += 26) k.flat(x, .05, 33, 13, 2.2, k.c("#f0c23f"));
    // 山坡：一層一層的石牆，上面種茶樹
    [0, 1, 2].forEach(j => { const z = -4 - j * 15, y = 9 + j * 9, c = k.c(j % 2 ? "stone-1" : "stone"); k.use("rough"); k.box(160, 0, z - 8, 460, y, 15, c, { r: k.v(1.4, .5) }); if (!k.toy) for (let i = 0, x = -60; x < 380; i++, x += 13 + (i * 7) % 9) k.box(x, y - 8 + (i % 2) * 3.4, z - .2, 10, 3, .8, sh(c, (i % 3 - 1) * .09), { r: k.v(.8, .4), seg: 1 }); k.box(160, y - .6, z - 9, 460, 1.4, 14, k.c("#9a6238"), { r: .4 }); k.at(160, y + .4, z - 9, 0, () => FURN.tearow(k, { w: 430, seed: j + 2, h: 9.5, hurt, tied: !hurt && j < 1, tips: 2 })); });
    // 路邊的茶樹
    [[76, 9], [90, 10], [105, 11], [121, 11]].forEach(([z, h], j) => k.at(96, 0, z, 0, () => FURN.tearow(k, { w: 304, seed: 9 + j, h, d: 11, hurt, tied: !hurt })));
    k.mark("d_tea", 120, 10, 80).mark("d_tea2", 100, 14, 80).mark("d_sky", 140, 58, -50);
    // 大門：兩根石柱，斜斜地對著路；紅漆刷過還看得到
    const paint = t => (g, w, h) => { g.globalAlpha = .2; [[.5, .3, .5], [.42, .64, .54], [.62, .5, .4]].forEach(([x, y, r]) => O(g, w * x, h * y, w * r, "#d8402f", h * .2)); g.globalAlpha = .5; [...t].forEach((c, i) => T(g, c, w * (.5 + i * .04), h * (.27 + i * .46), w * .86, "#c8382c", { b: 900 })); g.globalAlpha = .34; [[.2, .5, .22], [.7, .96, .2], [.44, .9, .14]].forEach(([x, y, l]) => R(g, w * x, h * (y - l), w * .09, h * l, "#c8382c")); };
    k.at(283, 0, 32, -46, () => { [-30, 30].forEach((x, i) => { k.put("pillar", x, 0, { w: 13, d: 12, h: 52, c: "#b4aea2" }); k.pic(x, 14, 6.3, 11, 25, paint(i ? "還錢" : "欠債"), { cut: 1 }); }); k.use("wood"); k.box(0, 48.6, 0, 84, 4.6, 8, k.c("#7a4a30"), { r: k.v(1.5, .5) }); k.tilt(0, 52, 1.4, 0, -14, 0, () => { k.box(0, 0, 0, 62, 16, 3, k.c("#8a5434"), { r: k.v(1.8, .6) }); k.pic(0, 1.4, 1.65, 58, 13.2, (g, w, h) => { ART2D.sign("　振宗茶園", "#8a5434", "#ffe6a8", { edge: "#c98f4e", s: .66 })(g, w, h); [[-.5, .42], [.5, .42], [0, .32]].forEach(([a, r], i) => { g.save(); g.translate(w * .135, h * .72); g.rotate(a); O(g, 0, -h * r * .7, h * .1, ["#8fd06a", "#8fd06a", "#c4ea8a"][i], h * r * .68); g.restore(); }); }); }); k.mark("o2_paint", 30, 27, 7); });
    k.put("wall", 262, -4, { w: 16, h: 24, d: 6, ry: 90 }); k.put("wall", 311, 74, { w: 34, h: 20, d: 6, ry: 82 });
    // 路燈、開上來的警車
    k.put("streetLamp", 236, 58, { arm: -1, h: 66, light: { on: () => SKY3.dark(ph) } }); if (!k.o.clip){ k.put("car", 181, 36, { kind: "patrol", W: 28 }); k.mark("d_car", 172, 24, 44); }
    k.put("signpost", 20, 69.5, { t: "茶園 →", h: 27, w: 24, a: 3 }); k.put("rock", 246, 74, { r: 5 }); k.put("rock", 340, 66, { r: 6, seed: 3 }); k.put("bush", 338, 6, { w: 40, h: 13, d: 14 });
    pools(k, ph, [[40, 16, 24, 9], [92, 48, 28, 8], [226, 22, 20, 8], [268, 60, 22, 8], [292, 86, 24, 9]]); k.weather(ph, { x0: -70, x1: 390, z0: -50, z1: 130 });
    return SKY3.light(ph);
  });

  /* ================= 車庫和中庭 ================= */
  room("yard", (k, ph) => {
    const wet = SKY3.wet(ph), dark = SKY3.dark(ph), GW = "#a9a498", HW = "#f0e6d0", late = ph >= 3;
    k.outdoor({ z0: 0, h: 72 }); k.floor({ kind: "tile", mat: "rough", c: wet ? "#a3a29c" : "#b5b1a4", size: 44, vary: .07, x0: -60, x1: 412, z0: 0, z1: 84, slab: 0 }); k.floor({ kind: "dirt", c: wet ? "#8f5a38" : "#a86c42", x0: -60, x1: 412, z0: 84, z1: 160, slab: 0 }); k.use("rough"); k.box(176, 0, 84.6, 472, 2.2, 3, "stone", { r: k.v(.9, .3) });
    // 主屋正面：白灰牆、下半截土黃色，上面是瓦屋簷
    const lit = dark ? V.lit("#e8b98a") : V.drawn("#d8c29a"); k.wallRun({ a: 104, b: 420, h: 80, c: HW, base: "#8a7a66", crown: 0, dado: { h: 21, c: "#d8c69e", kind: "paint", rail: 0 }, open: [[227, 255, 0, 50], [323, 345, 0, 45], [130, 156, 25, 49], [290, 314, 25, 47]] });
    k.doorway(227, 255, 50, { c: "#9a5f38", frame: "#6d4630", beyond: dark ? "#ffe2a4" : "#e8c998" }, "living"); k.doorway(323, 345, 45, { kind: "flat", c: "#a89058", frame: "#6d4630", hinge: "r", beyond: dark ? "#ffe2a4" : "#e0c79a", pane: 1, lit: dark ? "#ffe6a8" : 0 }, "guest");
    k.window3({ x: 143, y: 25, w: 26, h: 24, view: lit, frame: "#8a6a4a", nx: 2, bars: 1 }); k.window3({ x: 302, y: 25, w: 24, h: 22, view: dark ? V.lit("#a8c4a0") : V.drawn("#a8c4a0"), frame: "#8a6a4a", nx: 2, bars: 1 });
    k.use("wood"); k.box(241, 53.4, 1.6, 56, 10.6, 2.4, "#a8322a", { r: k.v(1.2, .5) }); k.pic(241, 54.4, 2.95, 53, 8.6, ART2D.sign("西河堂", "#b03a2e", "#ffdf8a")); [225, 257].forEach((x, i) => k.pic(x + (i ? 3.4 : -3.4), 13, .6, 5, 34, ART2D.vert(i ? "山高水長茶香遠" : "日暖風和福氣多")));
    k.at(262, 80, 0, 0, () => FURN.eaves(k, { w: 316 })); k.put("wallLamp", 268, 1, { y: 42, on: () => dark });
    k.put("cam", 212, 2, { y: 57, turn: -20 }); k.mark("d_cam", 212, 57, 6);
    // 車庫：鐵捲門捲上去一半，裡面是家裡的車，車尾向外
    k.wallRun({ a: -60, b: 104, h: 80, c: GW, base: "#7f7a70", crown: 0, open: [[6, 95, 0, 60]] }); k.use("rough"); k.box(22, 78, 1.4, 166, 4.4, 6, k.c("#8f897d"), { r: k.v(1.4, .5) }); k.box(50.5, -1.5, -46, 92, 1.5, 90, k.c("#8d8a84"), { r: 0, seg: 1 }); [[4.4, 2], [96.6, 2]].forEach(([x, w]) => k.box(x, 0, -47, w, 62, 84, k.c("#bdb6a8"), { r: .1, seg: 1 })); k.box(50.5, 0, -90, 94, 62, 2, k.c("#a8a295"), { r: .1, seg: 1 });
    k.at(50.5, 0, -2, 0, () => FURN.shutter(k, { w: 89, h: 60, down: .22, wind: ph === 0 })); k.put("car", 50, -44, { kind: "sedan", c: "#3d4356", W: 31, ry: 90 }); k.put("carton", 85, -16, { w: 13, d: 11, h: 11 }); k.put("carton", 86, -28, { w: 14, d: 11, h: 15 });
    k.use("metal"); k.box(50.5, -.3, 3.4, 96, .6, 5.4, k.c("#6f747c"), { r: .1, seg: 1 }); for (let x = 5; x < 97; x += 3.4) k.box(x, .1, 3.4, 1.5, .4, 4, "black", { r: .1, seg: 1, mat: "plain" });
    k.pic(100, 27, .35, 7.6, 11, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); R(g, 0, 0, w, h * .2, "#3f7fc4"); T(g, "保養單", w / 2, h * .11, h * .13, "#ffffff"); T(g, "林家豪", w / 2, h * .33, h * .13, "#3a4058"); T(g, "128,450", w / 2, h * .52, h * .13, "#c8382c"); [.68, .78, .88].forEach(y => R(g, w * .14, h * y, w * .72, h * .035, "#a8b0c0")); }); k.mark("d_slip", 100, 33, 1).mark("d_door", 50, 55, 1).mark("ev_garage", 50, 22, -6);
    if (ph === 1 && !k.o.clip) [[34, 12, 20], [42, 16, 80], [47, 10, 140], [55, 15, 40], [60, 11, 100], [38, 20, 160], [66, 17, 10], [52, 21, 60]].forEach(([x, z, a]) => k.at(x, .2, z, a, () => { k.use("plain"); k.rod([-1.1, .3, 0], [.6, .3, 0], .34, "white", { seg: 6 }); k.rod([.6, .3, 0], [1.4, .3, 0], .36, "orange", { seg: 6 }); }));
    // 中庭：矮燈柱、三個接雨水的大桶、一盆桂花
    k.at(152, 0, 30, 0, () => { k.blob(0, 0, 11, 10); k.use("metal"); k.turn(0, 0, 0, [[0, 0], [3, 0], [3, 1], [1.2, 2.4], [1.1, 25], [3.4, 26.4], [0, 26.4]], k.c("#5f6672"), { seg: 18 }); k.turn(0, 26.4, 0, [[0, 0], [2.8, 0], [3.3, 3], [2.8, 6.6], [0, 7]], dark ? "#fff0b8" : "#f4efe0", { seg: 20, mat: dark ? "glow" : "plain" }); k.turn(0, 33, 0, [[4.4, 0], [3.4, 1.4], [.6, 3], [0, 3.1]], k.c("#5f6672"), { seg: 20 }); if (dark) k.light(0, 30, 0, { c: "#ffdc98", s: 58, a: .4, k: .7, dz: 6 }); });
    [["#c8463a", 290], ["#3a74b8", 306], ["#5a6274", 322]].forEach(([c, x], i) => k.put("barrel", x, 50 + (i % 2) * 2, { c, r: 6.4, h: 14.6, water: ph < 4 })); k.put("planter", 209, 77, { w: 28, d: 14, h: 8, c: "#b8694a" });
    k.at(209, 8, 77, 0, () => FURN.osmanthus(k, { w: 25, h: 18 }));
    // 路口的矮石牆、屋側小路的竹籬笆
    k.put("wall", -7, 12, { w: 30, h: 22, d: 7, ry: 90 }); k.put("pillar", -7, 31, { w: 9, d: 9, h: 28 }); k.put("pillar", -7, 82, { w: 9, d: 9, h: 28 }); k.at(359, 0, 25, 90, () => bamboo(k, 48)); k.at(359, 0, 100, 90, () => bamboo(k, 30)); k.put("plant", 270, 6, { kind: "fern", size: .8, seed: 4 });
    // 前面兩排茶樹
    [[93, 9], [106, 10], [120, 11]].forEach(([z, h], j) => k.at(176, 0, z, 0, () => FURN.tearow(k, { w: 440, seed: 20 + j, h, d: 11, hurt: ph < 2, tied: ph >= 2 })));
    // 辦喪事的那幾天：屋簷下掛白燈籠，門邊靠著一頂舊斗笠
    if (late && !k.o.clip){ [142, 164, 186, 286, 308, 330].forEach((x, i) => k.at(x, 71, 14, 0, () => FURN.paperLantern(k, { t: "奠", r: 3.7, p: i * 1.1, lit: dark || ph === 5 ? 1 : 0 }))); k.mark("d_lantern", 186, 60, 16); k.tilt(214, .4, 9, 20, 9, 4, () => FURN.strawhat(k, {})); }
    pools(k, ph, [[36, 40, 26, 9], [96, 60, 22, 8], [176, 48, 26, 9], [258, 34, 20, 7], [274, 72, 24, 8]]); k.weather(ph, { x0: -70, x1: 420, z0: 14, z1: 130 });
    return SKY3.light(ph);
  });
  // 竹籬笆：一根一根直的竹子，兩道橫的
  function bamboo(k, w, h){ const c = k.c("#c9a44c"), n = Math.round(w / 3.6), q = K.rng(w); h = h || 24; k.blob(0, 0, w + 6, 10); k.use("wood"); for (let i = 0; i <= n; i++) k.rod([-w / 2 + i * w / n, 0, 0], [-w / 2 + i * w / n, h - 2 + q() * 4, 0], 1, sh(c, (q() - .5) * .16), { seg: 8 }); [h * .34, h * .76].forEach(y => k.rod([-w / 2 - 1, y, 1.2], [w / 2 + 1, y, 1.2], .8, sh(c, -.12), { seg: 8 })); }

  /* ================= 客房 ================= */
  room("guest", (k, ph) => {
    k.room({ h: 72, wall: wall("#f6eedd", "#d9b978"), floor: { kind: "terrazzo", c: "#d8cdb4", size: 40 }, win: [{ x: 149, y: 29, w: 36, h: 28, view: SKY3.win(ph, "garden"), frame: "#8a6a4a", curtain: "#7fae8c", open: .3 }] });
    k.put("bed", 36, 17, { w: 46, d: 40, n: 2, c: "#a06a40", cover: "#6f93c4", h: 20 }); k.put("rug", 76, 41, { w: 58, d: 26, c: "#d8b67a", b: "#a8794a", kind: "stripe", p: "#c49a5c" });
    // 書桌：開著的筆電、喝了一半的薑茶
    k.put("desk", 122, 9, { w: 46, d: 16, c: "#9a6a44" }); k.put("laptop", 117, 12, { y: 17.5, draw: (g, w, h) => { R(g, 0, 0, w, h, "#24406e"); R(g, w * .05, h * .08, w * .9, h * .14, "#3f7fd0"); T(g, "視訊通話紀錄", w * .5, h * .155, h * .1, "#ffffff"); [["20:22", "台北・董事長", "30 分鐘"], ["昨天", "台北・董事長", "12 分鐘"]].forEach((q, i) => { const y = h * (.36 + i * .24); R(g, w * .05, y - h * .1, w * .9, h * .2, i ? "#31507f" : "#466fae"); T(g, q[0], w * .17, y, h * .09, "#ffe09a"); T(g, q[1], w * .5, y, h * .09, "#ffffff"); T(g, q[2], w * .82, y, h * .08, "#bfe0ff"); }); } });
    k.put("cup", 137, 11, { y: 17.5, c: "#f2efe4", fill: "#d89440" }); k.put("deskLamp", 140, 5, { y: 17.5, c: "#c8463a", k: .5 }); k.mark("o2_guest", 117, 23, 12); k.put("chair", 156, 21, { c: "#a06a40", seat: "#d8b67a", ry: 62 });
    k.put("suitcase", 171, 60, { c: "#3a4054", h: 20, ry: -24 }); k.put("shoes", 58, 47, { c: "#4a5064", ry: 10 }); k.put("coats", 80, 0, { y: 40, w: 24, list: ["#5a6a8a", "#d8d2c0"] }); k.put("frame", 111, 0, { y: 44, w: 24, h: 18, c: "#a06a40", draw: ART2D.land });
    k.put("fan", 185, 12, { c: "#8fc0d8", ry: -30 }); k.put("plant", 12, 60, { kind: "snake", size: .9 }); k.put("bin", 90, 7, { c: "#8fae9c", h: 10, r: 4 }); ceil(k, 100, 40, 1.2);
    return { ...SKY3.inside(ph), view: 214 };
  });

  /* ================= 主屋客廳 ================= */
  room("living", (k, ph) => {
    const night = ph === 0, mourn = ph >= 3 && !k.o.clip;
    k.room({ h: 74, wall: wall("#f7efdc", "#93bda6", { dado: { h: 26, c: "#93bda6", kind: "paint", rail: "#6f9f88" } }), holes: [[9, 51, 51, 73]], floor: { kind: "terrazzo", c: "#d6ccb6", size: 48 }, win: [{ x: 253, y: 27, w: 40, h: 32, view: SKY3.win(ph, "tea"), frame: "#8a6a4a", nx: 2 }],
      door: { frame: "#8a6248" }, doors: { dining: { c: "#a06a42", hinge: "l" }, backhall: { kind: "none", beyond: "#8a745c" } } });
    // 大樓梯：水泥磨石子面、木扶手，樓梯口上面看得到二樓的燈
    k.stairsUp({ x0: 7, x1: 53, z1: 50, n: 11, h: 51, dz: 4.55, c: "#dcd2bc", riser: "#c2b69c", post: "#9a6238", hand: "#8a4a2c" }); k.use("wall"); k.box(30, 49.4, -5, 43, 1.8, 10, k.c("#dcd2bc"), { r: .1, seg: 1 }); k.box(30, 50, -10, 45, 22, 1.4, "#ffe9b8", { r: .1, seg: 1, mat: "upglow" });
    // 後牆：全家福、月曆、神明桌、掛鐘、獎狀、監視器
    k.put("frame", 77, 0, { y: 37, w: 35, h: 26, c: "#8a5434", draw: (g, w, h) => { ART2D.family([])(g, w, h); [[.2, "#4a6fa8", "#3a3640", .98], [.41, "#7a6650", "#5f5a56", 1.16], [.62, "#e58aa4", "#2f2a34", 1.1], [.81, "#ffd24a", "#2f2a34", .8]].forEach(([x, c, hair, q], i) => { const u = h * .2 * q, X = w * x, y = h * 1.02; ART2D.RR(g, X - u * 1.05, y - u * 1.6, u * 2.1, u * 2.2, u * .7, c); if (i > 1) O(g, X, y - u * 2.2, u * 1.04, hair, u * 1.16); O(g, X, y - u * 2.2, u * .84, "#ffd0a8"); g.fillStyle = hair; g.beginPath(); g.arc(X, y - u * 2.36, u * .92, Math.PI, 0); g.fill(); [-.3, .3].forEach(e => O(g, X + u * e, y - u * 2.12, u * .1, "#2b1a17")); L(g, [[X - u * .22, y - u * 1.82], [X, y - u * 1.72], [X + u * .22, y - u * 1.82]], "#b0563a", u * .1); }); T(g, "2013 春茶", w * .8, h * .1, h * .11, "#a8463a"); } }); k.mark("o2_family", 77, 50, 2);
    k.put("calendar", 112, 0, { y: 38, w: 14, h: 20, draw: ART2D.calendar({ m: "10 月", c: "#c8463a" }) }); k.put("altar", 169, 0, { w: 74, l: "祖德流芳", r: "闔家平安" });
    k.put("wallClock", 285, 0, { y: 47, r: 6.2 }); [304, 324].forEach((x, i) => k.put("frame", x, 0, { y: 40 + i * 2, w: 18, h: 14, c: "#c89a4a", draw: ART2D.cert({ title: i ? "特等獎" : "優勝獎" }) })); k.put("cam", 343, 3, { y: 62, turn: -52 }); k.mark("d_cam2", 342, 61, 7);
    k.put("plant", 121, 8, { kind: "leaf", size: 1.05, seed: 3 }); if (!mourn) k.put("plant", 216, 8, { kind: "leaf", size: 1.05, seed: 5 });
    // 辦喪事：神明畫蓋上紅紙，桌上鋪白布，兩張照片、白花、簽名簿；振德送的花圈
    if (mourn){ k.use("plain"); k.box(169, 32, 2.9, 42, 30, .8, k.c("#d8402f"), { r: .1, seg: 1 }); k.use("fabric"); k.box(169, 24.6, 6.6, 70, 1.1, 13, "#fffdf6", { r: k.v(.5, .3) }); k.box(169, 11, 13, 70, 14.4, .7, "#fffdf6", { r: .2, seg: 1 }); [[156, 0], [182, 1]].forEach(([x, i]) => { k.use("wood"); k.box(x, 25.6, 4.6, 16, 20, 1.8, "black", { r: k.v(.8, .3) }); k.pic(x, 27, 5.6, 13, 17, portrait(i)); k.use("plain"); [[-6, 0], [6, 0], [0, .4]].forEach(([a, b]) => k.ball(x + a, 45.4 + b, 5, 2.2, 1.8, 1.4, i ? "#ffe9a8" : "#fffdf6", { a: 10, b: 8 })); }); [139, 199].forEach((x, i) => k.put("vase", x, 8, { y: 25.6, c: "#e8f0f4", h: 7, f: ["#fffdf6", "#ffe9a8", "#fffdf6"], seed: i })); k.at(169, 25.7, 9, 0, () => FURN.censer(k, {}));
      k.put("book", 148, 11, { y: 25.7, open: 1, c: "#8a5434" }); k.mark("o2_altar", 148, 28, 11).mark("d_altar", 170, 40, 6); k.at(218, 0, 9, -10, () => wreath(k)); }
    // 紅木長椅、茶几、單人椅
    k.put("redsofa", 118, 44, { w: 94, d: 21 }); k.put("table", 120, 73, { w: 56, d: 19, h: 13, c: "#8a4a30" }); k.put("teaset", 104, 73, { y: 13 }); k.put("chair", 176, 91, { c: "#8a3f2a", seat: "#c8463a", ry: -78 });
    if (ph <= 1){ k.put("bottle", 141, 70, { y: 13, c: "#e6eef2", h: 11, r: 1.8, label: "#f0c84a", cap: "red" }); [[126, 71, 0], [131, 77, 50], [120, 78, -30]].forEach(([x, z, a], i) => k.tilt(x, 14.4, z, a, 90, 0, () => FURN.beer(k, { b: "#3f9a5a" }))); k.mark("d_sofa", 133, 17, 74); } else { k.put("thermos", 139, 72, { y: 13 }); k.put("cup", 128, 77, { y: 13, c: "#fffaf0" }); }
    // 麻將桌：第一晚牌還攤著；之後收起來靠牆
    if (night){ k.put("mahjong", 236, 97, { play: 1 }); [[266, 97], [237, 76], [235, 118]].forEach(([x, z]) => k.put("stool", x, z, { h: 11, r: 5, c: "#9a6238", wood: 1 })); k.put("chair", 204, 98, { c: "#9a6238", seat: "#d8b67a", ry: 84 }); k.use("fabric"); k.at(198, 13, 98, 84, () => k.box(0, 0, -1, 9, 12.6, 3, k.c("#8fd0ef"), { r: k.v(1.2, .5) })); k.put("paper", 250, 104, { y: 17.3, w: 6, d: 8, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); [["豪", "+3"], ["明", "+12"], ["琴", "-4"], ["欣", "-11"]].forEach(([a, b], i) => { T(g, a, w * .26, h * (.16 + i * .22), h * .15, "#3a4058"); T(g, b, w * .7, h * (.16 + i * .22), h * .15, b[0] === "-" ? "#c8382c" : "#3a7a4a"); }); } }); k.mark(["o2_mahjong", "d_mj"], 236, 20, 97); }
    else { k.put("mahjong", 292, 1, { w: 40, d: 30 }); k.at(272, .2, 9, 24, () => { k.use("plain"); k.box(0, 0, 0, 3, 1.6, 4, "#fffdf2", { r: .4, seg: 1 }); k.flat(0, 1.6, 0, 1.8, 2.6, "#d8483e"); }); k.mark("d_mj2", 303, 27, 6); }
    // 小櫃檯：監視器螢幕、收據本
    k.put("desk", 288, 27, { w: 56, d: 15, h: 18, c: "#9a6a44", back: 1 }); k.put("monitor", 274, 25, { y: 18, w: 17, h: 11, c: "dark", draw: ART2D.cctv([ART2D.cam.hall, ART2D.cam.gate || ART2D.cam.hall]) }); k.mark(["cctv_living", "cctv_gate"], 274, 27, 27); k.put("paper", 297, 29, { y: 18.2, w: 9, d: 12, n: 3, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); R(g, 0, 0, w * .16, h, "#3f9a5a"); O(g, w * .32, h * .14, w * .09, "#3f9a5a"); T(g, "收據", w * .62, h * .14, h * .12, "#3a4058"); for (let i = 0; i < 5; i++) R(g, w * .26, h * (.3 + i * .13), w * .64, h * .02, "#8fa8c0"); } }); k.mark("ev_receipt", 297, 20, 29); k.put("phone", 309, 25, { y: 18, c: "#c8463a" }); k.put("office", 291, 13, { c: "#6a4a3a", ry: 180 });
    // 玄關：雨衣架（粉紅色那件沾著紅土）、雨鞋、踏墊
    k.put("coatstand", 121, 121, { list: ["#ffd24a", "#d8d6cc", "#3f9a5a", "#f29ab4", "#3a74b8"] }); k.at(121, 0, 121, 0, () => { const a = 342 * Math.PI / 180, x = Math.sin(a) * 5, z = Math.cos(a) * 4.4; k.use("plain"); k.tilt(x, 9.4, z, 342, 0, 0, () => [[-2.6, .2, 1.9], [.4, -.2, 2], [2.8, .5, 1.6]].forEach(([p, q, r]) => k.ball(p, q, 1.2, r, 1.1, 1, k.c("#b0553a"), { a: 10, b: 7 }))); }); k.mark("ev_raincoat", 119, 22, 127);
    k.put("mat", 160, 125, { w: 36, d: 11, c: "#7a9a5a" }); k.put("shoes", 192, 126, { c: "#6a4a3a", ry: 170 }); k.put("umbrellas", 206, 124, {}); k.put("fan", 66, 118, { c: "#8fc0b0", ry: 40 });
    // 吊燈
    k.put("chandelier", 218, 19, { y: 56, lit: SKY3.dark(ph) ? 1 : 0, light: { k: .7 } }); k.mark("d_lamp", 218, 58, 19); ceil(k, 120, 50, 1.1); ceil(k, 280, 60, .8);
    const seat = (x, act) => ({ at: [x, 116], act, x, z: 47, up: 1.5, head: x < 120 ? 14 : -10 });
    return { ...SKY3.inside(ph), poses: [seat(96), seat(124), seat(144), seat(148), { at: [176, 157], act: "sit", x: 175, z: 91, head: -70 }] };
  });
  // 靈堂的照片：0＝主人（白髮、眼鏡）、1＝戴斗笠的老師傅
  const portrait = i => (g, w, h) => { R(g, 0, 0, w, h, i ? "#cfe3d0" : "#d8dde8"); P(g, [[w * .1, h], [w * .24, h * .72], [w * .76, h * .72], [w * .9, h]], i ? "#7f8a6a" : "#4a5064"); O(g, w / 2, h * .5, w * .24, i ? "#dba27a" : "#eab98f", h * .21); if (i){ P(g, [[w * .08, h * .4], [w / 2, h * .12], [w * .92, h * .4]], "#d8b05e"); R(g, w * .08, h * .385, w * .84, h * .03, "#b88a40"); } else { O(g, w / 2, h * .33, w * .25, "#e8e6e2", h * .09); [[.4, 0], [.6, 0]].forEach(([x]) => { g.strokeStyle = "#3a3640"; g.lineWidth = w * .025; g.beginPath(); g.arc(w * x, h * .49, w * .075, 0, 7); g.stroke(); }); } [.4, .6].forEach(x => O(g, w * x, h * .5, w * .025, "#2b2430")); L(g, [[w * .42, h * .6], [w * .5, h * (i ? .63 : .61)], [w * .58, h * .6]], "#8a4a3a", w * .025); };
  // 花圈：三腳架上一圈白花和黃花，中間一條輓聯
  function wreath(k){ k.blob(0, 0, 22, 14); k.use("wood"); [[-6, 3], [6, 3], [0, -5]].forEach(([x, z]) => k.rod([x, 0, z], [x * .1, 40, z * .2], .7, "woodL")); k.at(0, 27, 2.4, 0, () => { k.use("grass"); k.ring(0, 0, 0, 10.6, 2.6, k.c("#4f9a58"), { a: 26, b: 8 }); k.use("plain"); for (let i = 0; i < 16; i++){ const a = i * Math.PI / 8; k.ball(Math.sin(a) * 10.6, Math.cos(a) * 10.6, 2, 2.3, 2.3, 1.7, i % 2 ? "#fffdf6" : k.c("#ffd24a"), { a: 10, b: 8 }); } k.pic(0, -7.4, 1.4, 11, 14.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "哥", w * .76, h * .16, h * .13, "#2f3140"); [..."一路好走"].forEach((c, i) => T(g, c, w * .46, h * (.17 + i * .21), h * .17, "#2f3140", { b: 900 })); [..."弟振德"].forEach((c, i) => T(g, c, w * .16, h * (.4 + i * .18), h * .12, "#2f3140")); }); }); }
})();
