/* =========================================================
   第 6 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case6_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 第 1 天是下大雨的晚上，第 2、3 天是白天（天色用 sky3.js 的 SKY3）；每一天的房間分開建
   - 濱海路的方向：車子由右往左下坡（車頭朝 −x）；護欄和海在後面（騎士的右手邊），避車彎在鏡頭這一側（左手邊）
   - 監視器片段、真相重現也用同一批房間：k.o.clip＝場景名字，k.o.set＝當時的樣子
   - 馬路、海邊、工地、車庫的東西在 style3d/site3.js；刑大辦公室和鑑識中心在 style3d/base3.js
   ========================================================= */
(() => {
  const EP6 = typeof CASES !== "undefined" && CASES.find(c => c.id === "curve");
  if (!EP6 || !EP6.world || !EP6.world.road || !EP6.world.road.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, Y1 = 17.5;
  const room = (id, build, loc) => E3.room(`curve:${loc}:${id}`, { key: o => (o.phase || 0) + (o.clip ? "c" : "") + (o.set || ""), build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o); return k.done(build(k, o.phase || 0) || {}); } });
  const ceil = (k, x, z, q, c) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0, c });      // 天花板上的燈：看不到燈具，只有光
  const plate = (k, x, y, z, t, w, h, bg, c) => { k.use("plain"); k.box(x, y, z, w, h, 1, k.c(bg), { r: .4 }); k.pic(x, y + .5, z + .56, w - 1, h - 1, LINES(bg, [[t, 1, c || "#ffffff"]])); };
  const sheet = (k, x, y, z, ry, w, d, draw) => k.at(x, y, z, ry, () => { k.use("plain"); k.box(0, 0, 0, w, .24, d, "#fffdf6", { r: .05, seg: 1 }); if (draw) k.pic(0, .27, 0, w - .4, d - .4, draw, { lay: 1 }); });

  const pinned = (k, x, y, w, h, draw, rz) => k.tilt(x, y, .5, 0, 0, rz || 0, () => { k.use("plain"); k.box(0, 0, 0, w, h, .4, "#fffdf6", { r: .1, seg: 1 }); k.pic(0, .5, .26, w - 1, h - 1, draw); k.ball(0, h - 1, .5, .7, .7, .5, k.c("#e0503f"), { a: 9, b: 7 }); });
  const doormat = (k, x, z, w, d, c) => { k.use("rug"); k.box(x, 0, z, w, .7, d, k.c(c), { r: .3, seg: 1 }); k.box(x, .7, z, w - 3, .12, d - 3, k.c(c, .22), { r: .1, seg: 1 }); };
  // 左邊對齊的幾行字
  const rows = (g, L0, x, y, dy, u, c) => L0.forEach((t, i) => T(g, t, x, y + i * dy, u, Array.isArray(c) ? c[i] : c, { a: "left" }));

  /* ---------- 人：只有 3D 才分得出來的帽子 ---------- */
  const look = id => (EP6.suspects.find(s => s.id === id) || {}).look || {}, byDay = (id, day, o) => { const l = look(id); l.byPhase = { ...l.byPhase, [day]: { ...(l.byPhase || {})[day], ...o } }; };
  look("li").hat3 = look("xian").hat3 = "helmet"; byDay("xian", 1, { hat3: "" });      // 阿賢第二天把安全帽拿在手上
  const KO = { ...EP6.looks.koC, hat3: "motobase", back: true };
  // 側躺在地上，一條腿彎著
  RIG.ACTS.lieSide = { t: 2, k: [{ rot: -90, roll: 84, sF: 46, eF: 38, sB: 74, eB: 20, hF: 14, kF: 22, hB: 34, kB: -24, hx: 14, es: 1 }] };

  /* =========================================================
     濱海路：彎道、避車彎、堤防
     ========================================================= */
  const ASPH = ph => SKY3.wet(ph) ? "#4c5464" : "#6d7482", YEL = "#f0c23f", WHITE = "#eef1f5";
  // 海：水面、一道一道慢慢漂的浪花；y＝水面多高
  const sea = (k, ph, o) => { const { x0 = -100, x1 = k.w + 100, z0, z1, y = -14, n = 16, seed = 5 } = o, c = SKY3.dark(ph) ? "#2f5f8a" : { toy: "=#4fa8d8", paper: "=#5fadd2", _: "#4196c4" }, Q = K.rng(seed); k.use("water"); k.box((x0 + x1) / 2, y - 3, (z0 + z1) / 2, x1 - x0, 3, z1 - z0, k.c(c), { r: .1, seg: 1, mat: "water" });
    [0, 1, 2].forEach(j => { const g = k.part(0, 0, 0, () => { k.use("noline"); for (let i = 0; i < n; i++) k.box(x0 + Q() * (x1 - x0), y + .06, z0 + 2 + Q() * (z1 - z0 - 4), 5 + Q() * 12, .16, .8, j === 1 ? "#ffffff" : k.c(c, .3), { r: .3, seg: 1, mat: "flat" }); }, { cast: false }); k.tick(t => { g.position.x = Math.sin(t * .5 + j * 2.1) * 5; g.position.y = Math.sin(t * .9 + j * 2) * .12; }); }); };
  // 沿著彎道畫線：f(x)＝線在哪裡（z）
  const line = (k, x0, x1, f, w, c, dash) => { k.use("noline"); const u = 8; for (let x = x0, i = 0; x < x1; x += u, i++) if (!dash || i % 4 < 2){ const a = f(x), b = f(x + u); k.at(x + u / 2, .12, (a + b) / 2, -Math.atan2(b - a, u) * 180 / Math.PI, () => k.flat(0, 0, 0, u + .5, w, k.c(c))); } };
  const guard = (k, a, b, z) => k.at((a + b) / 2, 0, z, 0, () => F.fence(k, { kind: "rail", w: b - a }));
  // 燈塔的光掃過來的時候，護欄亮一下
  const flash = (k, xs, z) => { const g = k.part(0, 0, 0, () => xs.forEach(([a, b]) => [6.2, 9.6].forEach(y => k.box((a + b) / 2, y, z + .9, b - a, 2.2, .5, "#fff8dc", { r: .4, seg: 1, mat: "glow" }))), { cast: false }); k.tick(t => { const u = t % 5; g.visible = u > .1 && u < .5; }); };
  // 下雨的地面：一灘一灘的水
  const pools = (k, L0, y = .1) => L0.forEach(([x, z, w, d]) => k.put("puddle", x, z, { y, w, d, c: "#6f86a8" }));

  room("rcurve", (k, ph) => {
    const n = ph === 0, bend = x => 46 + Math.sin((x - 60) / 140) * 8, HOLE = [8, 88, 38, 130];
    k.outdoor({ h: 62, z0: -38, far: SKY3.far(ph, "sea"), fy: -14, fh: 62, out: 110 }); sea(k, ph, { z0: -38, z1: -5 });
    [[-34, -20, 20], [4, -15, 160], [38, -24, 70], [66, -16, 210], [100, -25, 300], [226, -16, 40], [262, -24, 120], [292, -15, 250], [330, -22, 10], [368, -16, 90]].forEach(([x, z, a], i) => k.put("tetrapod", x, z, { y: -16, s: .84, turn: a, rx: i % 3 * 24, rz: i % 2 * 30 }));
    k.use("rough"); k.box(176, -26, -4, 600, 25.6, 4.6, k.c("#a19e94"), { r: .3, seg: 1 }); k.floor({ kind: "asphalt", c: ASPH(ph), x0: -100, x1: 452, z0: -2, z1: 84, slab: 0 }); k.floor({ kind: "grass", c: n ? "#4f7a4a" : "#6fa850", x0: -100, x1: 452, z0: 86, z1: 176, slab: 0, holes: [HOLE] }); k.use("rough"); k.box(176, -1.2, 85, 552, 2.2, 3, k.c("#b5b1a4"), { r: .4, seg: 1 });
    line(k, -100, 452, x => bend(x) - 1.7, 1.3, YEL); line(k, -100, 452, x => bend(x) + 1.7, 1.3, YEL); line(k, -100, 452, x => 8 + Math.sin((x - 60) / 140) * 4, 1.2, WHITE); line(k, -100, 452, () => 79, 1.2, WHITE);
    // 護欄：中間那一段被撞彎；機車卡在那裡
    guard(k, -100, 124, -1); guard(k, 202, 452, -1); k.put("railbent", 163, -1, {}); if (n) flash(k, [[-100, 124], [202, 452]], -1);
    k.put("wreckscooter", 163, 14, { ry: 160, off: !n }); k.mark("ev_scooter", 170, 27, 16); k.mark("ev_holder", 157, 30, 12);
    k.use("noline"); [[232, 34, 196, 19], [226, 31, 188, 17], [214, 37, 184, 24]].forEach(([a, b, c, d]) => k.at((a + c) / 2, .1, (b + d) / 2, -Math.atan2(d - b, c - a) * 180 / Math.PI, () => k.flat(0, 0, 0, Math.hypot(c - a, d - b), .7, "#c9ced8")));
    // 碎片：透明的燈罩、灰色的烤漆片
    k.put("lensbits", 198, 29, { pts: [[0, 0, 5, 20, "R"], [15, 5, 3, 70], [-14, -3, 2.6, -30]], chips: [[-7, 7], [6, 8], [11, -4], [-4, -6], [20, 1]] }); k.mark("ev_shards", 198, 5, 30);
    if (n) [[222, 38, 1], [182, 6, 2]].forEach(([x, z, i]) => k.put("marker", x, z, { n: i })); else { k.put("bodyline", 128, 24, { s: .92 }); k.use("noline"); [[199, 16.6, 54, 1.1], [199, 42.4, 54, 1.1], [172, 29.5, 1.1, 26], [226, 29.5, 1.1, 26]].forEach(([x, z, w, d]) => k.flat(x, .12, z, w, d, "#fdfdf6")); } k.mark("ev_body", 128, 12, 24);
    // 派出所擺的三角錐，一個壓著石頭
    k.put("cone", 102, 55); k.use("rough"); k.ball(103.4, 2.2, 58, 2.9, 1.8, 2.3, "stoneD", { a: 10, b: 7 }); k.mark("d6_cone", 102, 15, 56); k.put("cone", 236, 62);
    if (n) k.put("car", 38, 23, { kind: "patrol", W: 28 });
    // 反光鏡、「前有彎道」、大看板
    k.put("roadmirror", 313, -6, { h: 38, r: 9.4, turn: -10, o: { night: n } }); k.mark("o6_mirror", 313, 40, -3);
    k.put("roadsign", 267, 93, { h: 23, w: 25, b: 16, draw: (g, w, h) => { RR(g, w * .02, h * .03, w * .96, h * .94, h * .08, "#1f2430"); RR(g, w * .04, h * .06, w * .92, h * .88, h * .06, "#f6c832"); T(g, "前有彎道", w / 2, h * .26, h * .29, "#1f2430", { b: 900 }); T(g, "減速慢行", w / 2, h * .58, h * .29, "#1f2430", { b: 900 }); g.save(); g.translate(w / 2, h * .84); g.rotate(-.03); T(g, "這裡死過三個人", 0, 0, h * .16, "#c0281e", { b: 900 }); g.restore(); } }); k.mark("o6_sign", 267, 33, 94);
    k.put("billboard", 116, 114, { w: 122, b: 21, y: 3, lamps: [1, 0, 1, 0], draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#7fcdf0", "#d8f2fb"]); grad(g, 0, h * .62, w, h * .38, ["#3f9fd0", "#2a7fb8"]); O(g, w * .06, h * .24, h * .12, "#fff2b0"); [[.12, .16, .52], [.17, .1, .4], [.21, .14, .6]].forEach(([x, u, e]) => { R(g, w * x, h * (.78 - e), w * u * .3, h * e, "#fdf6ea"); for (let i = 0; i < 6; i++) R(g, w * x, h * (.8 - e + i * e / 6.4), w * u * .3, h * .035, "#6fa8c8"); }); R(g, 0, h * .76, w * .3, h * .05, "#f0dca8");
      R(g, w * .3, 0, w * .7, h, "#1f3f74"); T(g, "振東建設", w * .4, h * .22, h * .22, "#f0c95a", { b: 900 }); T(g, "海灣一號", w * .44, h * .62, h * .36, "#ffffff", { b: 900 }); T(g, "第一排海景", w * .71, h * .25, h * .24, "#ffffff", { b: 900 }); T(g, "6/1 公開", w * .7, h * .66, h * .32, "#ffd24a", { b: 900 }); RR(g, w * .82, h * .16, w * .16, h * .68, h * .06, "#d8432f"); T(g, "接待中心", w * .9, h * .38, h * .19, "#ffffff", { b: 900 }); T(g, "前方 300M", w * .9, h * .66, h * .17, "#fff0c8", { b: 900 }); } }); k.mark("o6_board", 116, 15, 116);
    // 左前方：往堤防的水泥階梯
    k.stairsDown({ x0: HOLE[0], x1: HOLE[2], z0: HOLE[1], z1: HOLE[3], dir: 1, n: 6, depth: 34, c: "#bdb9ae", wall: "#a8a498" }); k.railing({ x0: 40.4, z0: 90, x1: 40.4, z1: 128, h: 13, y: 0, c: "#f0b83a", hand: "#e0a52a", step: 12, post: 0, low: 0 });
    // 路燈、草叢
    k.put("streetLamp", 42, -6, { h: 60, arm: 1, light: { on: () => n } }).put("streetLamp", 262, -6, { h: 60, arm: -1, light: { on: () => n } }); k.near(() => { [[206, 116, 1], [286, 120, 4], [330, 108, 7]].forEach(([x, z, s]) => k.put("bush", x, z, { w: 34, d: 12, h: 10, c: n ? "#3f6a42" : "#5f9a4c", seed: s })); });
    if (n){ pools(k, [[72, 66, 34, 9], [250, 26, 30, 8], [296, 58, 38, 10], [150, 72, 26, 7], [20, 48, 20, 6]]); k.weather(ph, { x0: -90, x1: 442, z0: -20, z1: 130 }); k.light(150, 24, 40, { s: 60, a: .2, k: .7, gc: "#dfe8ff", c: "#e6eeff" }); }
    const g = SKY3.light(ph); return { ...g, view: 262, edge: 128, poses: [{ at: [150, 80], act: "kneel", x: 132, z: 6, head: 24 }], block: n ? [[106, 16, 152, 32], [HOLE[0] - 4, 119, HOLE[2] + 4, 124]] : [], ground: (x, z) => x > HOLE[0] - 2 && x < HOLE[2] + 2 && z > HOLE[1] ? -Math.min(30, (z - HOLE[1]) * .72) : 0, tags: { rbank: [23, 14, 96] },
      people: () => n ? [{ id: "koBody", L: KO, x: 150, y: 24 + k.wall, act: "lieSide", face: 1 }] : [] };
  }, "road");

  room("rturn", (k, ph) => {
    const n = ph === 0, MUD = n ? "#6d5a44" : { toy: "=#b9976a", paper: "=#bf9f74", _: "#a08058" }, wetC = "#454d5c";
    k.outdoor({ h: 62, z0: -38, far: SKY3.far(ph, "sea"), fy: -14, fh: 62, out: 110 }); sea(k, ph, { z0: -38, z1: -5, seed: 8 });
    [[-20, -16, 60], [30, -24, 10], [72, -15, 200], [122, -23, 140], [168, -16, 300], [214, -24, 30], [252, -15, 100], [300, -23, 220], [340, -16, 70]].forEach(([x, z, a], i) => k.put("tetrapod", x, z, { y: -16, s: .84, turn: a, rx: i % 2 * 26, rz: i % 3 * 20 }));
    k.use("rough"); k.box(160, -26, -4, 560, 25.6, 4.6, k.c("#a19e94"), { r: .3, seg: 1 }); k.floor({ kind: "asphalt", c: ASPH(ph), x0: -100, x1: 420, z0: -2, z1: 39, slab: 0 }); guard(k, -100, 420, -1); if (n) flash(k, [[-100, 420]], -1);
    line(k, -100, 420, () => 19, 1.3, YEL); line(k, -100, 420, () => 22.4, 1.3, YEL); line(k, -100, 420, () => 6, 1.1, WHITE); line(k, -100, 420, () => 38, 1.1, WHITE, 1);
    // 避車彎：磨舊的柏油，兩頭和靠草地的一邊是泥地
    k.floor({ kind: "dirt", c: MUD, x0: -100, x1: 420, z0: 39, z1: 92, y: -.2, slab: 0, skip: (x, z) => x > 58 && x < 296 && z < 79 }); k.floor({ kind: "asphalt", c: n ? wetC : "#7a7f88", x0: 62, x1: 292, z0: 39, z1: 76, slab: 0, seed: 6 }); k.floor({ kind: "grass", c: n ? "#4f7a4a" : "#6fa850", x0: -100, x1: 420, z0: 92, z1: 170, slab: 0 });
    // 乾的長方形：前端幾滴機油、後端排氣管燻黑的一塊
    k.use("noline"); k.flat(146, .1, 58, 74, 30, k.c(n ? "#8d929c" : "#8b9099")); if (!n) [[146, 42.4, 76, 1.1], [146, 73.6, 76, 1.1], [108.4, 58, 1.1, 32], [183.6, 58, 1.1, 32]].forEach(([x, z, w, d]) => k.flat(x, .16, z, w, d, "#fdfdf6")); [[118, 56, 2.2], [122, 59, 1.4], [116, 60.4, 1], [124.6, 55, .9]].forEach(([x, z, r]) => k.ball(x, .16, z, r, .1, r * .8, "#2a2632", { a: 14, b: 5 })); [[178, 66, 5.4, 3.6], [183, 67, 4, 2.4]].forEach(([x, z, a, b]) => k.ball(x, .1, z, a, .16, b, "#3a3742", { a: 16, b: 5 })); k.mark("ev_drypatch", 146, 4, 58);
    // 駕駛座旁邊的鞋印：條紋的底，右腳鞋跟磨平
    k.use("noline"); [[150, 79.6, 96, 1], [161, 83.4, 98, -1], [172, 79.8, 94, 1], [184, 83.6, 99, -1], [196, 80.4, 96, 1], [208, 84.2, 100, -1]].forEach(([x, z, a, s]) => k.at(x, 0, z, a, () => { const c = k.c(n ? "=#453626" : "=#84643f"); k.at(0, 0, 0, s * 12, () => { k.ball(0, .02, 1.8, 1.9, .16, 3.1, c, { a: 14, b: 5 }); k.ball(0, .02, -2.7, 1.5, .16, s > 0 ? 1.7 : 1.5, c, { a: 12, b: 5 }); [-.6, .7, 2, 3.3].forEach(q => k.flat(0, .22, q, 2.8 - Math.abs(q - 1.6) * .3, .42, k.c(MUD, .16))); }); })); k.mark("ev_bootprint", 184, 4, 82);
    // 出口甩出來的泥痕，往彎道的方向
    k.at(70, .1, 58, 8, () => k.put("tyremark", 0, 0, { w: 76, n: 2, gap: 20, t: 4.4, c: n ? "=#46382a" : "=#8a6a44" })); const Q = K.rng(12); k.use("rough"); for (let i = 0; i < 26; i++){ const u = Q(); k.ball(98 - u * 96, .1, 40 + u * 6 + Q() * 26, .8 + Q() * 1.2, .5, .7 + Q(), k.c(MUD, -.12), { a: 7, b: 5 }); }
    // 木麻黃、樹下的菸蒂
    k.put("tree", 262, 86, { kind: "casuarina", h: 74, r: 25, trunk: "#7a5c42" }); k.use("noline"); k.ball(260, .02, 86, 24, .22, 9, k.c("#8a6a48"), { a: 24, b: 5 }); k.put("cigbutts", 250, 89, { h: .7, pts: [[0, 0, 20], [7, -4, 80], [-5, 4, -30, "half"]] }); k.mark("ev_butts", 250, 5, 89);
    // 路邊的反光桿；最左邊遠遠看得到彎道口的反光鏡
    [306, 318].forEach(x => { k.use("plain"); k.turn(x, 0, 41, [[2.2, 0], [2.2, 1], [1.3, 1.6], [1.3, 17], [0, 17.6]], k.c("#ff7a35"), { seg: 16 }); [7, 12].forEach(y => k.turn(x, y, 41, [[1.45, 0], [1.45, 2.4], [0, 2.4]], "#ffffff", { seg: 16 })); }); k.mark("o6_view", 306, 26, 41); k.put("roadmirror", 13, -6, { h: 38, r: 9.4, turn: 30, o: { night: n, car: n } });
    // 草叢裡退色的空罐子
    k.put("reeds", 86, 112, { w: 40, n: 8, h: 14, c: n ? "#6f8a4a" : "#a8b45a" }); [[44, 100, 0, "#d8b0a8"], [56, 106, 78, "#c9c4b4"], [68, 101, 84, "#a8bcc0"]].forEach(([x, z, r, c], i) => k.tilt(x, r ? 1.9 : 0, z, i * 40 + 10, 0, r, () => { k.use("metal"); k.turn(0, 0, 0, [[1.5, 0], [1.9, .5], [1.9, 5], [1.5, 5.7], [0, 5.7]], k.c(c), { seg: 18 }); k.turn(0, 1.6, 0, [[1.95, 0], [1.95, 2], [0, 2]], sh(k.c(c), .16), { seg: 18 }); })); k.mark("d6_cans", 56, 8, 103);
    k.put("streetLamp", 80, -6, { h: 60, arm: 1, light: { on: () => n } }); if (!n) k.put("bush", 176, 112, { w: 40, d: 12, h: 9, c: "#5f9a4c", seed: 3 });
    if (n){ pools(k, [[36, 28, 34, 8], [220, 12, 36, 8], [226, 62, 26, 8], [80, 70, 22, 6], [276, 52, 24, 7]]); k.weather(ph, { x0: -90, x1: 410, z0: -20, z1: 126 }); k.light(200, 30, 66, { s: 0, k: .6, c: "#dfe8ff" }); }
    return { ...SKY3.light(ph), view: 256, edge: 124 };
  }, "road");

  room("rbank", (k, ph) => {
    const n = ph === 0, CON = { toy: "=#cbc6ba", paper: "=#d0cbc0", _: "#b8b4a8" }, WALL = { toy: "=#b9b5aa", paper: "=#c0bcb1", _: "#a4a196" }, H = 36, S = [24, 54];
    k.outdoor({ h: 64, z0: -44, far: SKY3.far(ph, "hills"), fy: 26, fh: 60, out: 110 });
    // 擋土牆：上面就是彎道的路；左邊一道階梯切進牆裡
    k.wallRun({ a: -100, b: 420, h: H, t: 6, c: WALL, base: 0, crown: "#c9c5b9", open: [[S[0], S[1], 0, H + 4]] }); k.use("rough"); for (let x = -92; x < 412; x += 24) if (x < S[0] - 6 || x > S[1] + 4) [9, 21].forEach((y, j) => k.box(x + j * 12, y, .3, 1.8, 1.8, 1, k.c("#7f7c72"), { r: .5, seg: 1 }));
    k.floor({ kind: "asphalt", c: ASPH(ph), x0: -100, x1: S[0] - 2, z0: -44, z1: -5, y: H, slab: 0 }); k.floor({ kind: "asphalt", c: ASPH(ph), x0: S[1] + 2, x1: 420, z0: -44, z1: -5, y: H, slab: 0, seed: 4 }); k.at(0, H, 0, 0, () => { guard(k, -100, S[0] - 4, -4); guard(k, S[1] + 4, 420, -4); });
    for (let i = 0; i < 7; i++){ const y = (i + 1) * H / 7, z = -5.4 - i * 5.4; k.use("rough"); k.box(39, 0, z, S[1] - S[0], y - .4, 5.6, k.c("#8f8b80"), { r: .1, seg: 1 }); k.box(39, y - 1, z, S[1] - S[0], 1.2, 5.6, k.c("#d2cdc0"), { r: .3, seg: 1 }); k.use("plain"); k.box(39, y - .3, z + 2.2, S[1] - S[0] - 2, .6, 1, "#f0b83a", { r: .2, seg: 1 }); } [S[0] - 1, S[1] + 1].forEach(x => k.box(x, 0, -24, 1.6, H, 40, k.c(WALL, -.12), { r: .1, seg: 1 }));
    // 水溝：沿著擋土牆流；中間一塊水泥板跨過去。排水格柵卡著一團樹葉，裡面一台小攝影機
    k.use("rough"); k.box(160, -10, 5.4, 520, 2, 13, k.c("#6f6d66"), { r: .1, seg: 1 }); k.box(160, -10, 12.6, 520, 10.4, 2, k.c(CON, -.14), { r: .3, seg: 1 }); k.box(160, -6, 5.2, 520, 3, 13, k.c(n ? "#2c5f7e" : "#6fa8b8"), { r: .1, seg: 1, mat: "water" }); const Q = K.rng(4); [0, 1].forEach(j => { const g = k.part(0, 0, 0, () => { k.use("noline"); for (let i = 0; i < 22; i++) k.box(-100 + i * 24 + Q() * 10, -2.9, .4 + Q() * 8.4, 5 + Q() * 7, .16, .7, "#dff2fa", { r: .3, seg: 1, mat: "flat" }); }, { cast: false }); k.tick(t => { g.position.x = (t * (n ? 46 : 14) + j * 12) % 24; }); });
    k.use("rough"); k.box(39, -1.6, 5.4, 40, 2.4, 16, k.c(CON, .06), { r: .4, seg: 1 });
    k.use("metal"); for (let i = 0; i < 7; i++) k.rod([127, -8, i * 1.9], [127, .6, i * 1.9], .5, "steel"); k.rod([127, .8, -.6], [127, .8, 12], .8, "steel"); k.put("leafclump", 118, 5.4, { y: -3.2, r: 9, n: 40 }); k.tilt(121, -3.2, 5, 24, 0, 16, () => F.actioncam(k, { clip: 1 })); k.put("leafclump", 119, 6.4, { y: -1.4, r: 5, n: 9, seed: 6 }); k.mark("ev_ditch", 120, 7, 6);
    // 堤頂、消波塊、海
    k.floor({ kind: "tile", mat: "rough", c: CON, size: 40, vary: .05, x0: -100, x1: 420, z0: 13.6, z1: 60, slab: 0 }); k.box(160, -22, 61, 520, 21.4, 3, k.c(CON, -.2), { r: .3, seg: 1 }); sea(k, ph, { z0: 62, z1: 190, y: -16, n: 26, seed: 11 }); const TP = K.rng(7); for (let i = 0; i < 16; i++) k.put("tetrapod", -36 + i * 24 + TP() * 6, 70 + (i % 2) * 9, { y: -13.4 - (i % 2) * 2, s: .92, turn: TP() * 360, rx: TP() * 40 - 20, rz: TP() * 40 - 20 }); for (let i = 0; i < 9; i++) k.put("tetrapod", 0 + i * 32 + TP() * 8, 92, { y: -19, s: .84, turn: TP() * 360, rx: TP() * 30, rz: TP() * 30 });
    k.at(118, 0, 80, 0, () => k.put("crab", 0, 0, { y: -2.6, s: 1.15, go: 9 })); k.mark("d6_crab", 118, 4, 78);
    // 老人家的水桶、釣竿、一盞營燈
    k.at(203, 0, 46, 0, () => { F.bucket(k, { c: "#3f74d8", r: 6, h: 11, fill: "#a8cfe0" }); k.use("metal"); [[-1.6, -14], [1.8, 12]].forEach(([x, a], i) => k.tilt(x, 7.4, i, a * 4, 0, 74 - i * 150, () => k.pad(0, 0, 0, 2, 12.4, 1, "#e8eef4", { e1: .7, e2: .8 }))); }); k.mark("o6_bucket", 203, 17, 47); k.put("fishrod", 216, 54, { turn: -34, len: 64, a: 36, drop: 50 }); k.use("plain"); k.box(192, 0, 36, 13, 7, 9, k.c("#e8763a"), { r: 1 }); k.box(192, 6.6, 36, 13.6, 2, 9.6, "#f4efe4", { r: .7 }); k.box(192, 8.4, 36, 5, .9, 1.4, "dark", { r: .3, seg: 1 });
    if (n) k.at(214, 0, 38, 0, () => F.lantern(k, { h: 0, light: { k: 1, s: 60, a: .34, c: "#eaf2ff", gc: "#eaf2ff" } }));
    // 海上的燈塔
    k.use("rough"); [[302, 96, 11], [290, 99, 6], [313, 98, 7]].forEach(([x, z, r]) => k.ball(x, -15, z, r, r * .5, r * .7, "stoneD", { a: 12, b: 8 })); k.put("lighthouse", 302, 94, { y: -11, h: 42 }); k.mark("o6_light", 302, 33, 95);
    k.put("streetLamp", 176, -10, { y: H, h: 42, arm: 1, light: { on: () => n } }); if (n){ pools(k, [[70, 30, 30, 8], [150, 46, 26, 7], [262, 26, 34, 9]]); k.weather(ph, { x0: -90, x1: 410, z0: -30, z1: 140 }); } else [[-20, 330, 70, 10, 16, 0], [20, 300, 78, -20, 21, .5]].forEach(f => k.put("gull", 0, 0, { fly: f }));
    return { ...SKY3.light(ph), view: 258, edge: 124, poses: [{ at: [226, 84], x: 226, z: 42, head: 38 }], block: [[-4, -6, S[0] - 5, 11], [S[1] + 5, -6, 324, 11], [-4, 60, 324, 122]], ground: (x, z) => x > S[0] && x < S[1] && z < -3 ? Math.min(H, (-3 - z) * .95) : 0, tags: { rcurve: [39, 26, -4] } };
  }, "road");

  /* =========================================================
     柯家（南澳漁港的老公寓）：客廳、阿宏的房間
     ========================================================= */
  const { bust } = ART2D, KOH = { skin: "#e8c09a", hair: "#1a1410", top: "#3a6fb0", hat: "#f2c230", laugh: 1 }, ZHONG = { skin: "#c89268", hair: "#1a1410", top: "#e08a3a", hat: "#f2c230", laugh: 1 };
  // 鷹架：直的管子、橫的踏板；net＝下面幾層的綠色網子（從畫面多高開始）
  const scaff = (g, w, h, net) => { grad(g, 0, 0, w, h, ["#8fcaea", "#e4f3ec"]); R(g, w * .1, 0, w * .8, h, "#d3d6d8"); for (let i = 0; i < 4; i++) R(g, w * (.16 + i * .19), h * .1, w * .11, h * .9, "#aeb6be"); for (let i = 0; i < 6; i++) R(g, w * (.08 + i * .165), 0, w * .014, h, "#7d8894"); [.2, .52, .84].forEach(u => R(g, 0, h * u, w, h * .024, "#8a7452")); if (net < 1){ R(g, 0, h * net, w, h, "rgba(63,160,100,.82)"); for (let y = net; y < 1; y += .045) R(g, 0, h * y, w, h * .006, "#2f7f52"); for (let i = 0; i < 14; i++) R(g, w * i / 14, h * net, w * .006, h, "#2f7f52"); } };
  const MATES = (g, w, h) => { scaff(g, w, h, .62); bust(g, w * .31, h * .68, h * .19, ZHONG); bust(g, w * .69, h * .68, h * .19, KOH); [[.5, .8], [.93, .84]].forEach(([x, y]) => { O(g, w * x, h * y, h * .07, "#e0ae84"); R(g, w * x - h * .02, h * (y - .16), h * .045, h * .12, "#e0ae84"); }); };
  const LETTER = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, w * .08, h * .05, w * .84, h * .012, "#2f3f7a"); T(g, "振東建設股份有限公司", w / 2, h * .105, h * .062, "#2f3f7a", { b: 900 }); T(g, "法務部", w / 2, h * .17, h * .052, "#2f3f7a", { b: 800 }); rows(g, ["台端近日於網路社群散布", "不實言論，指稱本公司工", "地安全設施不足……", "如再發生，本公司將依法", "追訴妨害名譽……"], w * .08, h * .29, h * .092, h * .049, "#3a3f4e"); T(g, "4 月 18 日", w * .3, h * .86, h * .056, "#3a3f4e"); g.strokeStyle = "#d8382e"; g.lineWidth = h * .012; g.strokeRect(w * .66, h * .76, w * .24, w * .24); T(g, "振東", w * .78, h * .76 + w * .075, w * .085, "#d8382e", { b: 900 }); T(g, "建設", w * .78, h * .76 + w * .17, w * .085, "#d8382e", { b: 900 }); };
  const red = (t, a) => (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .5); g.rotate(a || 0); T(g, t, 0, 0, h * .74, "#d8261c", { b: 900 }); L(g, [[-w * .42, h * .42], [w * .1, h * .4], [w * .44, h * .36]], "#d8261c", h * .045); g.restore(); };
  // 一副碗筷
  const setting = (k, x, y, z) => { k.put("bowl", x, z, { y, r: 3.6, c: "#ffffff" }); k.use("thin"); k.use("wood"); [0, 1.1].forEach(d => k.rod([x + 5 + d, y + .4, z - 4.6], [x + 5.3 + d, y + .4, z + 4.4], .34, k.c("#a8563a"), { r1: .26 })); };

  room("kliving", (k, ph) => {
    const TRIM = { toy: "=#8a6248", paper: "=#8f6a50", _: "#6f4e39" }, SEA = { toy: "=#8fc4b2", paper: "=#97c7b7", _: "#84b8a6" };
    k.room({ h: 60, wall: { c: { toy: "=#f4e3ba", paper: "=#f3e4c0", _: "#ecdcb4" }, base: TRIM, crown: TRIM, dado: { h: 19, c: SEA, kind: "paint", rail: TRIM } }, floor: { kind: "tile", c: { toy: "=#e2cda2", paper: "=#e5d3ab", _: "#dac69a" }, size: 17, vary: .05 }, win: [{ x: 129, y: 23, w: 50, h: 27, view: SKY3.win(ph, "harbor"), frame: "#b9b2a2", nx: 2, bars: 1, curtain: "#f0a878", open: .86 }], doors: { kroom: { c: "#a5714a", frame: TRIM, H: 47, beyond: ph ? "#d6e6f4" : "#8fa3c4" } }, gap: [[40, 72]], lip: TRIM });
    // 律師信（四角貼著膠帶），旁邊牆上兩個紅字
    k.tilt(41, 23, .5, 0, 0, -1.6, () => { k.use("plain"); k.box(0, 0, 0, 19, 27, .4, "#fffdf6", { r: .1, seg: 1 }); k.pic(0, .5, .26, 18, 26, LETTER); [[-9, 26, 45], [9, 26, -45], [-9, 1, -45], [9, 1, 45]].forEach(([x, y, a]) => k.tilt(x, y, .3, 0, 0, a, () => k.box(0, -1, 0, 5, 2, .3, "#f0e4b4", { r: .1, seg: 1 }))); }); k.pic(65, 30, .6, 22, 14, red("等著", -.06), { cut: 1 }); k.mark("o6_letter", 41, 42, 3);
    k.put("wallClock", 227, 1, { y: 45, r: 5.6, c: "#d8705a" });
    // 沙發、餐桌：兩副碗筷、還在保溫的電鍋
    k.put("sofa", 124, 13, { w: 62, n: 2, c: "#b8704e", cu: ["#f3cf7a", "#8fc4b2"] });
    k.put("table", 133, 50, { w: 64, d: 19, h: 17, c: "#c0905e" }); setting(k, 111, 17, 50); setting(k, 154, 17, 49); k.put("ricecooker", 133, 48, { y: 17, c: "#f4efe6", on: 1 }); k.mark("o6_supper", 133, 32, 50); k.put("chair", 92, 50, { c: "#a5714a", seat: "#8fc4b2", ry: 62 }).put("chair", 150, 71, { c: "#a5714a", seat: "#8fc4b2", ry: 186 });
    // 櫃子上的照片、小電視
    k.put("cabinet", 193, 7.6, { w: 50, d: 13, h: 20, c: "#a5714a", rows: [[1, 3, "w"]] }).put("photo", 181, 8, { y: 20, w: 17, h: 13, draw: MATES }).put("tv", 205, 7, { y: 20, w: 22, h: 14 }); k.mark("o6_photo", 181, 36, 9);
    // 衣帽架：他的外送外套（第三天在妹妹懷裡）；門口：鞋櫃、還沒送出去的球鞋
    k.put("coatstand", 16, 24, { h: 37, list: ph === 2 ? ["#4a5f86"] : ["#3aa86a", "#4a5f86"] }); k.put("shoerack", 21, 61, { w: 30, d: 13, h: 14, low: ["#8a7a5a", "#3d4a66"] });
    k.at(21, 14, 61, 6, () => { k.use("plain"); k.box(0, 0, 0, 17, 4.6, 10, k.c("#f4a0b8"), { r: .5 }); k.tilt(0, 4, -5, 0, -64, 0, () => k.box(0, 0, 0, 17.6, 1.8, 10.4, k.c("#ea86a4"), { r: .4 })); k.box(0, 4, .4, 15, 1, 8, "#fffdf6", { r: .3 }); k.put("shoes", 0, .6, { y: 4.6, c: "#ffffff", sole: "#f58ab0", gap: 2.8 }); k.tilt(6.4, 3, 5.2, 0, 0, 14, () => { k.box(0, -2.6, 0, 2.6, 3.8, .3, "#ffffff", { r: .2, seg: 1 }); k.box(0, -1.4, .2, 1.6, .5, .1, "#e0503f", { r: .1, seg: 1 }); }); k.pic(-2.6, .4, 5.2, 9.4, 3.9, LINES("#ffe98a", [["雅琪　生日快樂", 1, "#3f4a68"], ["哥", 1, "#3f4a68"]])); }); k.mark("d6_shoes", 21, 27, 62);
    doormat(k, 56, 81, 27, 12, "#c8604a");
    // 右邊：小廚房
    k.put("fridge", 273, 40, { ry: -90, w: 26, d: 23, h: 46, c: "#dfe9e2", magnets: [[7, 11, "#e8605a"], [12, 16, "#f0b83a"], [16, 9, "#4f8ac0"]] }).put("counter", 274, 72, { ry: -90, w: 36, d: 22, h: 21, cab: "#c0905e", faces: 2 }).put("kettle", 273, 64, { y: 21, c: "#e8705a" }).put("thermos", 276, 80, { y: 21, c: "#8fc4b2", s: .9 });
    ceil(k, 90, 46, .85, "#ffe8bc"); ceil(k, 215, 46, .8, "#ffe8bc");
    return { ...SKY3.lit(ph, "warm"), view: 250, poses: [ph === 2 ? { at: [88, 112], x: 112, z: 22, up: k.v(4.4, 2.4), head: 10, as: "sitCoat" } : { at: [88, 112], x: 92, z: 51, head: 60 }] };
  }, "kohome");

  // 他手機裡洗出來的照片：工地、海、兩個人、碗公裡的麵、夕陽
  const SNAPS = [(g, w, h) => { scaff(g, w, h, 1); bust(g, w * .5, h * .72, h * .24, ZHONG); }, (g, w, h) => { grad(g, 0, 0, w, h, ["#8fd0ee", "#dff4f6"]); R(g, 0, h * .62, w, h * .38, "#3f9ac8"); R(g, w * .56, h * .2, w * .26, h * .5, "#d8dadc"); for (let i = 0; i < 5; i++) R(g, w * .56, h * (.26 + i * .08), w * .26, h * .02, "#9aa4ae"); O(g, w * .2, h * .2, h * .1, "#fff0a8"); }, MATES, (g, w, h) => { R(g, 0, 0, w, h, "#c88a5a"); O(g, w * .5, h * .56, h * .36, "#f6f4ee"); O(g, w * .5, h * .54, h * .28, "#c8743a"); [-.15, -.05, .05, .15].forEach(d => L(g, [-2, -1, 0, 1, 2].map(i => [w * .5 + h * (d + (i % 2 ? .03 : -.03)), h * (.54 + i * .09)]), "#ffe2a0", h * .045)); O(g, w * .5 + h * .16, h * .44, h * .1, "#fffdf6"); O(g, w * .5 + h * .16, h * .44, h * .05, "#f0a02a"); }, (g, w, h) => { grad(g, 0, 0, w, h, ["#f8a05a", "#ffe0a0"]); O(g, w * .3, h * .5, h * .14, "#fff4c8"); for (let i = 0; i < 4; i++) R(g, w * (.5 + i * .13), h * .1, w * .02, h * .9, "#5a4a58"); [.3, .6].forEach(u => R(g, w * .46, h * u, w * .54, h * .04, "#5a4a58")); R(g, 0, h * .84, w, h * .16, "#5a4a58"); }];
  // 外送平台的獎狀；存錢的表
  const STARS5 = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); g.strokeStyle = "#e0b040"; g.lineWidth = h * .04; g.strokeRect(w * .04, h * .05, w * .92, h * .9); R(g, w * .08, h * .11, w * .84, h * .2, "#2f9a5a"); T(g, "外送之星", w / 2, h * .215, h * .13, "#ffffff", { b: 800 }); T(g, "五星騎士", w / 2, h * .5, h * .22, "#c8781e", { b: 900 }); T(g, "★★★★★", w / 2, h * .72, h * .15, "#f0a81e"); T(g, "柯建宏", w / 2, h * .87, h * .11, "#3a3f4e", { b: 700 }); };
  const GOAL = (g, w, h) => { R(g, 0, 0, w, h, "#fff6d8"); T(g, "目標：100 萬", w / 2, h * .17, h * .17, "#2f4f9a", { b: 900 }); T(g, "→ 給美華姐的孩子讀書", w / 2, h * .37, h * .105, "#3a3f4e", { b: 700 }); g.strokeStyle = "#3a3f4e"; g.lineWidth = h * .02; g.strokeRect(w * .08, h * .52, w * .84, h * .15); R(g, w * .09, h * .535, w * .82 * .31, h * .12, "#e8604a"); T(g, "31 萬", w * .36, h * .82, h * .17, "#d8382e", { b: 900 }); };
  // 工地筆記本：左頁模板尺寸，右頁寫得很用力
  const SITEBOOK = (g, w, h) => { R(g, 0, 0, w, h, "#f3e6c4"); R(g, w * .495, 0, w * .01, h, "#b89a6a"); for (let i = 0; i < 9; i++) R(g, w * .03, h * (.14 + i * .092), w * .94, h * .006, "#c8b48a"); g.strokeStyle = "#5a6a8a"; g.lineWidth = h * .012; g.strokeRect(w * .1, h * .16, w * .28, h * .26); [[.1, .5, "240 × 120"], [.1, .62, "@ 60"], [.1, .74, "12F-A3"]].forEach(([x, y, t]) => T(g, t, w * x, h * y, h * .075, "#5a6a8a", { a: "left" })); [["8/19", 1], ["沒有網。", 1], ["8/20 網子裝好了", 0], ["4/18 律師信。", 0], ["5/11 叫他說實話", 0], ["5/13", 1]].forEach(([t, b], i) => T(g, t, w * .54, h * (.17 + i * .132), h * (b ? .098 : .08), "#23283a", { a: "left", b: b ? 900 : 700 })); };

  room("kroom", (k, ph) => {
    const SKYB = { toy: "=#bcd8ee", paper: "=#c2daee", _: "#aecbe4" }, W = "#f7f4ec", NV = "#4f6c92";
    k.room({ h: 58, wall: { c: SKYB, base: NV, crown: "#e8f0f8" }, floor: { kind: "plank", c: { toy: "=#dcb488", paper: "=#deb990", _: "#d0a678" } }, win: [{ x: 33, y: 23, w: 38, h: 25, view: SKY3.win(ph, "harbor"), frame: W, nx: 2, blind: .32, blindC: W }], gap: [[14, 46]], lip: NV });
    // 牆上貼滿照片；外送獎狀、存錢的表
    for (let i = 0; i < 14; i++) k.tilt(73.6 + (i % 7) * 11.8, i < 7 ? 43 : 31.4, .4, 0, 0, [2, -3, 1, -1, 3, -2, 2][(i * 3) % 7], () => { k.use("plain"); k.box(0, 0, 0, 10.4, 9, .3, "#fffdf6", { r: .05, seg: 1 }); k.pic(0, 1.2, .2, 9.2, 7.2, SNAPS[(i * 2 + (i > 6 ? 3 : 0)) % 5]); k.box(0, 8.2, .3, 3.6, 1.2, .16, "#f3e2a0", { r: .05, seg: 1 }); });
    k.put("frame", 169, 1, { y: 38, w: 21, h: 15, c: "#e0b040", draw: STARS5 }); k.tilt(169, 21.6, .5, 0, 0, 1.4, () => { k.use("plain"); k.box(0, 0, 0, 20, 14.4, .3, "#fff6d8", { r: .05, seg: 1 }); k.pic(0, .3, .2, 19.4, 13.8, GOAL); }); k.mark("d6_app", 169, 34, 3);
    // 書桌：筆電、筆記本、藍色資料夾，每樣都擺得很整齊
    k.put("desk", 110, 12.6, { w: 82, d: 21, h: Y1, c: W, l: "drawers", r: "side" }).put("laptop", 98, 13, { y: Y1, c: "#4a5468", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#2f5f9a", "#5f9ac8"]); [[.14, .2], [.14, .52]].forEach(([x, y]) => RR(g, w * x - h * .07, h * y, h * .14, h * .13, 1, "#cfe0f0")); RR(g, w * .42, h * .24, w * .3, h * .08, 1, "#e8b83a"); RR(g, w * .42, h * .28, w * .32, h * .28, 1.4, "#ffd45a"); T(g, "阿忠", w * .58, h * .72, h * .16, "#ffffff", { b: 900 }); } }); k.mark("ev_photos", 98, 30, 12);
    k.at(127, Y1, 14, -4, () => { k.use("plain"); k.box(0, 0, 0, 21, .9, 13.4, k.c("#3f6f4a"), { r: .3, seg: 1 }); k.pic(0, .95, 0, 19.6, 12.4, SITEBOOK, { lay: 1, k: 12 }); }); k.put("pen", 141, 18, { y: Y1, c: "#e8b83a", ry: 74 }); k.mark("ev_notebook", 127, 22, 14); k.use("plain"); [0, 1, 2].forEach(i => { k.box(141 + i * 3.6, Y1, 7, 3, 10.4, 8.6, k.c("#3f74c0", i * .08), { r: .4 }); k.box(141 + i * 3.6, Y1 + 5, 11.4, 1.8, 3.4, .2, "#ffffff", { r: .1, seg: 1 }); }); k.put("deskLamp", 77, 9, { y: Y1, c: "#4f8ac0" }).put("cup", 113, 8, { y: Y1, c: "#ffffff", fill: "#f3efe2" }); k.put("office", 105, 32, { c: "#33405a", c2: "#4f7fb8", ry: 180 });
    // 衣櫃，上面一頂舊的工地帽；單人床的被子摺得很好
    k.put("wardrobe", 204, 9.4, { w: 36, d: 17, h: 43, c: "#a87a52" }).put("hardhat", 199, 11, { y: 43, ry: 12, t: "振東建設　柯", s: .98 }); k.mark("o6_oldhelmet", 199, 54, 13); k.put("bed", 198, 55, { w: 41, d: 50, n: 1, h: 21, c: "#a87a52", cover: "#4f7fb8" });
    // 窗下：矮櫃、工具箱、磨破的工地鞋；備用的保溫箱
    k.put("cabinet", 33, 7.6, { w: 42, d: 13, h: 15, c: "#a87a52", rows: [[1, 2, "w"]] }).put("radio", 22, 8, { y: 15, c: "#e8705a", s: .9 }).put("plant", 46, 8, { y: 15, size: .42, kind: "cactus", pot: "#ffffff" }).put("shoes", 62, 9, { c: "#b08a5a", sole: "#5a4a3a", boot: 1 }).put("foodbag", 14, 38, { ry: 78, w: 16, h: 17, d: 14 });
    k.put("rug", 112, 62, { w: 62, d: 25, c: "#5f8fc8", b: "#eaf2fa", p: "#7fa8d8" });
    ceil(k, 70, 46, .85, "#f6f2e6"); ceil(k, 170, 46, .75, "#f6f2e6");
    return { ...SKY3.lit(ph, "cool"), view: 236, poses: [{ at: [90, 96], act: "type", x: 105, z: 31 }, { at: [161, 72], x: 176, z: 13 }] };
  }, "kohome");

  /* =========================================================
     澄港市刑大：半夜有值班的員警；第二天起多一張偵訊的小桌子，門口長椅上坐著記者
     ========================================================= */
  const COP = { skin: "#d8a880", hair: "#1a1410", hairStyle: "short", top: "#3a5a8a", bottom: "#24324e" };
  const KOPIC = (g, w, h) => { R(g, 0, 0, w, h, "#dbe8ef"); bust(g, w / 2, h * .6, h * .2, { ...KOH, top: "#2f8a4a", laugh: 0 }); };
  // 濱海路的簡圖：海、彎道、一個紅圈
  const COAST = (g, w, h) => { R(g, 0, 0, w, h, "#f2ead6"); P(g, [[0, 0], [w, 0], [w, h * .3], [w * .7, h * .42], [w * .4, h * .34], [w * .16, h * .5], [0, h * .46]], "#9fd0e6"); const q = [[w, h * .44], [w * .72, h * .56], [w * .42, h * .48], [w * .18, h * .64], [0, h * .6]]; L(g, q, "#8a90a0", h * .09); L(g, q, "#ffffff", h * .012); g.strokeStyle = "#e0382e"; g.lineWidth = h * .035; g.beginPath(); g.arc(w * .42, h * .49, h * .13, 0, 7); g.stroke(); T(g, "濱海路", w * .74, h * .78, h * .15, "#3f5a8a", { b: 800 }); };
  const NEWS = (g, w, h) => { R(g, 0, 0, w, h, "#f4f0e4"); T(g, "澄港日報", w * .24, h * .1, h * .11, "#1f2430", { b: 900 }); R(g, w * .03, h * .17, w * .94, h * .012, "#1f2430"); T(g, "雨夜外送員濱海路遭撞亡", w * .5, h * .26, h * .1, "#1f2430", { b: 900 }); T(g, "肇事車輛逃逸", w * .5, h * .39, h * .1, "#c0281e", { b: 900 }); R(g, w * .05, h * .5, w * .32, h * .42, "#7f8a9a"); for (let i = 0; i < 6; i++) R(g, w * .42, h * (.52 + i * .07), w * .2, h * .025, "#8a8e98"); grad(g, w * .67, h * .5, w * .29, h * .44, ["#2f74a8", "#1f3f74"]); T(g, "海灣一號", w * .815, h * .62, h * .08, "#ffd86a", { b: 900 }); T(g, "6/1 公開", w * .815, h * .74, h * .062, "#ffffff", { b: 700 }); T(g, "第一排海景", w * .815, h * .85, h * .056, "#ffffff"); };
  // 值班台的小螢幕：路口監視器，四格
  const DUTY = (g, w, h) => { R(g, 0, 0, w, h, "#121a26"); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j], n) => { const x = w * (.03 + i * .485), y = h * (.04 + j * .48), a = w * .455, b = h * .44; grad(g, x, y, a, b, ["#33465e", "#1d2a3c"]); P(g, [[x + a * .4, y + b * .3], [x + a * .6, y + b * .3], [x + a * (n % 2 ? .9 : .8), y + b], [x + a * (n % 2 ? .3 : .1), y + b]], "#54647c"); O(g, x + a * (.3 + n * .15), y + b * .24, b * .07, "#ffe9a8"); }); };

  room("pdesk", (k, ph) => {
    const WD = { toy: "=#a8744c", paper: "=#ad7a54", _: "#8a5c3c" }, DG = { toy: "=#3f5f52", paper: "=#46685a", _: "#33493f" }, GN = { toy: "=#5f9a7c", paper: "=#6aa386", _: "#4f8068" };
    const back = CG3.desk(k, ph, { seats: [141, 181], board: [[172, 36, 15, 18, KOPIC, 2], [127, 19, 31, 19, COAST, 0], [162, 20, 28, 14, CG3.memo("#fffdf6", 5), -1]],
      tables: q => { if (!ph) return q.put("paper", 212, 37, { y: Y1, n: 4, ry: 6 }); sheet(q, 208, Y1, 37, -5, 22, 15, NEWS); q.mark("o6_paper", 208, 24, 38); q.at(229, Y1, 40, 9, () => { q.use("plain"); q.box(0, 0, 0, 9, .4, 5.6, "#fffdf2", { r: .1, seg: 1 }); q.pic(0, .44, 0, 8.6, 5.2, LINES("#fffdf2", [["振東建設　法務部", 1, "#2f3f7a"], ["主任律師", 1.2, "#1f2430"]]), { lay: 1, k: 16 }); }); q.mark("o6_card", 229, 22, 41); },
      props: q => { // 值班台：小螢幕、泡麵
        q.put("desk", 48, 69, { w: 56, d: 15, h: 16.5, c: WD, l: "side", r: "side", back: 1 }).put("office", 38, 55, { c: DG, c2: GN, ry: 4 }); q.at(65, 16.5, 68, 150, () => F.monitor(q, { w: 19, h: 12.6, draw: DUTY })); q.mark("o6_night", 65, 33, 69); q.put("noodles", 48, 71, { y: 16.5, c: "#f08a3a", sticks: ph > 0 }); q.mark("d6_noodle", 48, 25, 72); q.put("phone", 30, 70, { y: 16.5, c: "ivory", s: .8 }); plate(q, 40, 6, 77, "值班台", 17, 5.4, "#3f5f52");
        // 門口的長椅
        q.put("bench", 268, 88, { w: 36, ry: -90, c: "#5f87ac", m: "#4a5a6c", back: 1 });
        if (!ph) return; q.put("table", 134, 81, { w: 38, d: 15, h: 16.5, c: "#e2ded2", legs: "#8a9098" }).put("chair", 104, 81, { c: "#8a9098", seat: "#5f87ac", ry: 62 }); sheet(q, 128, 16.5, 81, 4, 10, 13, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "筆　錄", w / 2, h * .1, h * .085, "#1f2430", { b: 900 }); for (let i = 0; i < 6; i++){ g.strokeStyle = "#a8aeba"; g.lineWidth = h * .006; g.strokeRect(w * .08, h * (.2 + i * .115), w * .84, h * .115); R(g, w * .12, h * (.24 + i * .115), w * .16, h * .03, "#5a6a8a"); R(g, w * .34, h * (.24 + i * .115), w * (i % 2 ? .5 : .4), h * .03, "#3a3f4e"); } }); q.mark("doc_zhuang", 128, 22, 82); q.put("cup", 144, 79, { y: 16.5, c: "#ffffff", fill: "#cfe6ee" }).put("pen", 137, 84, { y: 16.5, c: "#23283a", ry: 60 }); } });
    // 值班的員警（畫面上的背景人物）；記者坐著寫、站著講電話
    return { ...back, people: () => [{ id: "duty6", L: COP, x: 38, y: k.wall + 57, act: ph ? "read" : "sitEat", dir: "down", face: 1 }], poses: [{ at: [38, 119], x: 38, z: 56, head: ph ? 16 : 22, as: ph ? "sitNews" : "sitEat" }, { at: [104, 140], x: 104, z: 81, head: 58, as: "sitHands" }, { at: [266, 156], act: "write", x: 265, z: 88, head: -62, as: "sitNote" }, { at: [266, 156], act: "phone", x: 240, z: 90 }, { at: [178, 146], x: 194, z: 86 }, { at: [250, 120], x: 260, z: 54 }] };
  }, "police");

  /* ---------- 鑑識中心：晾著的外送雨衣；小吳拿吹風機烘那台小小的攝影機 ---------- */
  room("lab", (k, ph) => {
    const done = (g, w, h) => { R(g, 0, 0, w, h, "#17304a"); T(g, "記憶卡", w / 2, h * .28, h * .17, "#dff0ff", { b: 800 }); RR(g, w * .12, h * .46, w * .76, h * .14, h * .05, "#0f2032"); RR(g, w * .13, h * .48, w * .74, h * .1, h * .04, "#6fe0a0"); T(g, "資料救回　100%", w / 2, h * .78, h * .13, "#9fe8c0", { b: 700 }); };
    const wave = (g, w, h) => { R(g, 0, 0, w, h, "#143c30"); const p = []; for (let j = 0; j <= 30; j++) p.push([w * (.05 + j * .03), h * (.5 - Math.sin(j * 1.3) * .2 * Math.abs(Math.sin(j * .33)))]); L(g, p, "#7ff0b0", h * .03); T(g, "收音", w * .16, h * .86, h * .12, "#7ff0b0", { b: 700 }); };
    const back = CG3.lab(k, ph, { seat: [246, 45, -120], screens: [done, wave, undefined].map((f, i) => f || ART2D.desktop()), desk: q => { q.put("paper", 236, 22, { y: Y1, n: 3, ry: -6 }).put("cup", 250, 24, { y: Y1, c: "#ffffff", fill: "#6b3a1e" }); q.at(219, Y1, 27, 14, () => { q.use("plain"); q.box(0, 0, 0, 5.4, 1.6, 4, "#33405a", { r: .4 }); q.box(0, .5, 1.6, 2.6, .5, 2.4, "#f0b83a", { r: .1, seg: 1 }); q.tube([[0, .8, -2], [1.4, .5, -7], [5, .5, -11]], .3, "dark"); }); },
      props: q => { // 晾雨衣的架子：雨衣還在滴水，地上一灘
        q.use("metal"); [21, 61].forEach(x => { q.rod([x, 1.4, 62], [x, 38, 62], .8, "steel"); q.box(x, 0, 62, 2.4, 1.6, 15, "greyD", { r: .6 }); }); q.rod([19, 38, 62], [63, 38, 62], .8, "steel"); q.at(41, 35.6, 62.6, 0, () => F.raincoat(q, { h: 28, hole: 1, wet: 1, fall: 5 })); q.put("puddle", 41, 65, { y: .1, w: 26, d: 11, c: "#8fb4c8" }); q.mark("o6_coat", 47, 17, 68); } });
    k.mark("cctv_helmet", 196, 31, 15); k.mark("d6_hair", 226, 26, 44);
    return { ...back, poses: [{ at: [210, 100], x: 230, z: 41, head: -52, as: "blow" }] };
  }, "lab");
})();
