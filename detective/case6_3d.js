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
  look("li").hat3 = look("xian").hat3 = "helmet"; ["xian", "li"].forEach(id => { byDay(id, 1, { hat3: "" }); byDay(id, 2, { hat3: "helmet" }); });      // 阿賢第二天把安全帽拿在手上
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
    k.put("roadmirror", 313, -6, { h: 38, r: 9.4, turn: -10, o: { night: n } }); k.mark("o6_mirror", 308, 38, 3);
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
    k.floor({ kind: "dirt", c: MUD, x0: -100, x1: 420, z0: 39, z1: 92, y: -.2, slab: 0, skip: (x, z) => x > 58 && x < 296 && z < 79 }); k.floor({ kind: "asphalt", c: n ? wetC : "#7a7f88", x0: 62, x1: 292, z0: 39, z1: 76, slab: 0, seed: 6 }); k.floor({ kind: "grass", c: n ? "#4f7a4a" : "#6fa850", x0: -100, x1: 420, z0: 92, z1: 170, slab: 0, skip: (x, z) => x > 232 && x < 268 && z < 114 });
    // 乾的長方形：前端幾滴機油、後端排氣管燻黑的一塊
    k.use("noline"); k.flat(146, .1, 58, 74, 30, k.c(n ? "#8d929c" : "#8b9099")); if (!n) [[146, 42.4, 76, 1.1], [146, 73.6, 76, 1.1], [108.4, 58, 1.1, 32], [183.6, 58, 1.1, 32]].forEach(([x, z, w, d]) => k.flat(x, .16, z, w, d, "#fdfdf6")); [[118, 56, 2.2], [122, 59, 1.4], [116, 60.4, 1], [124.6, 55, .9]].forEach(([x, z, r]) => k.ball(x, .16, z, r, .1, r * .8, "#2a2632", { a: 14, b: 5 })); [[178, 66, 5.4, 3.6], [183, 67, 4, 2.4]].forEach(([x, z, a, b]) => k.ball(x, .1, z, a, .16, b, "#3a3742", { a: 16, b: 5 })); k.mark("ev_drypatch", 146, 4, 58);
    // 駕駛座旁邊的鞋印：條紋的底，右腳鞋跟磨平
    k.use("noline"); [[150, 79.6, 96, 1], [161, 83.4, 98, -1], [172, 79.8, 94, 1], [184, 83.6, 99, -1], [196, 80.4, 96, 1], [208, 84.2, 100, -1]].forEach(([x, z, a, s]) => k.at(x, 0, z, a, () => { const c = k.c(n ? "=#453626" : "=#84643f"); k.at(0, 0, 0, s * 12, () => { k.ball(0, .02, 1.8, 1.9, .16, 3.1, c, { a: 14, b: 5 }); k.ball(0, .02, -2.7, 1.5, .16, s > 0 ? 1.7 : 1.5, c, { a: 12, b: 5 }); [-.6, .7, 2, 3.3].forEach(q => k.flat(0, .22, q, 2.8 - Math.abs(q - 1.6) * .3, .42, k.c(MUD, .16))); }); })); k.mark("ev_bootprint", 184, 4, 82);
    // 出口甩出來的泥痕，往彎道的方向
    k.at(70, .1, 58, 8, () => k.put("tyremark", 0, 0, { w: 76, n: 2, gap: 20, t: 4.4, c: n ? "=#46382a" : "=#8a6a44" })); const Q = K.rng(12); k.use("rough"); for (let i = 0; i < 26; i++){ const u = Q(); k.ball(98 - u * 96, .1, 40 + u * 6 + Q() * 26, .8 + Q() * 1.2, .5, .7 + Q(), k.c(MUD, -.12), { a: 7, b: 5 }); }
    // 木麻黃、樹下的菸蒂
    k.put("tree", 262, 86, { kind: "casuarina", h: 74, r: 25, trunk: "#7a5c42" }); k.use("noline"); k.ball(260, .02, 86, 24, .22, 9, k.c("#8a6a48"), { a: 24, b: 5 }); k.put("cigbutts", 241, 91, { h: .7, pts: [[0, 0, 20], [7, -4, 80], [-5, 4, -30, "half"]] }); k.mark("ev_butts", 241, 5, 91);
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

  /* =========================================================
     振東建設的車庫：停車場、門口的警衛亭
     ========================================================= */
  const SOIL = { toy: "=#b0603a", paper: "=#b5683f", _: "=#9c4f2c" };      // 乾掉的紅土
  const ease = goal => { let v = null, last = 0; return (t, o) => { const g = goal(t, o || {}); if (v === null || t < last) v = g; v += (g - v) * Math.min(1, (t - last) * 8); last = t; return v; }; };
  const doing = (k, act, x, y, d) => ease(() => k.using(act, x, y, d) ? 1 : 0);
  // 戴墨鏡的柴犬貼紙；旁邊一圈撕掉以後剩下的膠
  const SHIBA = (g, w, h) => { g.clearRect(0, 0, w, h); O(g, w * .3, h * .5, h * .44, "#ffffff"); P(g, [[w * .13, h * .3], [w * .16, h * .04], [w * .27, h * .2]], "#d8843a"); P(g, [[w * .47, h * .3], [w * .44, h * .04], [w * .33, h * .2]], "#d8843a"); O(g, w * .3, h * .5, h * .32, "#e8964a"); g.fillStyle = "#fff4e0"; g.beginPath(); g.ellipse(w * .3, h * .64, h * .2, h * .16, 0, 0, 7); g.fill(); RR(g, w * .3 - h * .29, h * .38, h * .25, h * .15, h * .04, "#1c2028"); RR(g, w * .3 + h * .04, h * .38, h * .25, h * .15, h * .04, "#1c2028"); R(g, w * .3 - h * .1, h * .4, h * .2, h * .04, "#1c2028"); O(g, w * .3, h * .6, h * .06, "#2a1a14"); g.strokeStyle = "rgba(236,232,214,.9)"; g.lineWidth = h * .07; g.setLineDash([h * .16, h * .08]); g.beginPath(); g.arc(w * .76, h * .5, h * .3, 0, 7); g.stroke(); g.setLineDash([]); };
  // ZD-7 撞過的右前角（車頭朝 +x，右邊＝+z）：葉子板凹進去、保險桿斷了一截掛著、霧燈剩一個空洞，裂縫裡卡著幾根綠色的纖維
  const wreckSuv = (k, W, c) => { const z = W / 2, dk = sh(k.c(c), -.34), lt = sh(k.c(c), .1), md = sh(k.c(c), -.16);
    k.use("noline"); k.plate(0, 0, z + .1, [[25.4, 9.6], [28.6, 11.4], [31, 10.2], [34, 11.6], [37, 10.4], [37, 3], [31.4, 3], [30.4, 6.4], [27, 7]], .5, "#1d2027", { bev: 0 }); k.at(37.2, 0, 0, 90, () => k.plate(0, 0, 0, [[-z - .2, 3], [-z - .2, 10.6], [-z + 3.4, 11.8], [-z + 6, 10], [-z + 9.4, 9.6], [-z + 8, 6.4], [-z + 9.6, 3]], .5, "#1d2027", { bev: 0 }));
    k.use("paint"); k.tilt(28.6, 7.4, z + .5, 14, 0, -26, () => k.box(0, 0, 0, 5.4, 3, .8, md, { r: .3, seg: 1 })); k.tilt(33.4, 8.8, z + .3, -24, 0, 18, () => k.box(0, 0, 0, 5, 2.4, .9, lt, { r: .3, seg: 1 })); k.tilt(38, 8.8, z - 3.6, 64, 0, -12, () => k.box(0, 0, 0, 5.4, 2.4, .9, md, { r: .3, seg: 1 })); k.tilt(35.4, 2.9, z + .9, 8, 0, -15, () => k.box(0, 0, 0, 12.4, 2.3, 1.7, dk, { r: .5 }));
    k.at(35.7, 6.3, z - 1.2, 45, () => { k.use("metal"); k.turn(0, 0, 2.4, [[0, 0], [2.7, 0], [2.7, .7], [2, .7], [1.9, .1], [0, .1]], "steel", { rx: 90, seg: 20 }); k.use("noline"); k.turn(0, 0, 2.55, [[0, 0], [1.95, 0], [0, .06]], "#0c0e13", { rx: 90, seg: 18 }); [[-1.3, .9, 24], [1.2, -.8, -36], [.3, 1.5, 80]].forEach(([x, y, a]) => k.tilt(x, y, 2.9, 0, 0, a, () => k.plate(0, 0, 0, [[-.9, -.5], [.9, -.3], [.1, 1]], .3, "#e8f4fa", { bev: 0 }))); });
    k.use("thin"); [[32.2, 10.2, .2, 1.5, -2.6], [33.3, 10.5, .6, .7, -3.4], [34.5, 10, .3, 1.7, -2.2], [36, 10.6, .5, .6, -3], [37.4, 9.9, -1.6, 1.5, -2.7]].forEach(([x, y, d, a, l]) => k.tube([[x, y, z + d], [x + a * .3, y - .2, z + d + 1.1], [x + a, y + l * .55, z + d + 1.5], [x + a * .5, y + l, z + d + 1.2]], .2, "#24a552")); };

  room("gpark", (k, ph) => {
    const YL = "#f0bf3a", BL = "#2f5f96", GRY = { toy: "=#b4bac0", paper: "=#bcc1c5", _: "#a3aab1" };
    k.room({ h: 56, wall: { c: "#d9dcda", base: "#4c535c", crown: "#8d959c", dado: { h: 13, c: "#9aa4ac", kind: "paint", rail: YL } }, floor: { kind: "stone", c: GRY }, gap: [[20, 60]], lip: "#4c535c" });
    // 公司的招牌、每一格車位的牌子、四支監視器
    k.use("plain"); k.box(156, 36, 1, 128, 15, 1.6, k.c(BL), { r: k.v(1, .4) }); k.pic(156, 37, 1.9, 125, 13, LINES(BL, [["振東建設　公務車庫", 1, "#ffffff"]])); [[44, "ZD-1"], [118, "ZD-2"], [191, "ZD-3"], [267, "ZD-7"]].forEach(([x, t]) => plate(k, x, 19, 1.2, t, 22, 8, "#f6f8fa", BL)); plate(k, 338, 19, 1.2, "董事長", 27, 8, "#3a2a22", "#f0c95a"); [[81, 28], [229, -28], [305, 28]].forEach(([x, a]) => k.put("cam", x, 1.4, { y: 42, turn: a }));
    k.use("noline"); [7, 81, 155, 229, 304, 361].forEach(x => k.flat(x, .1, 32, 2, 58, k.c(YL))); [[44, "ZD-1"], [118, "ZD-2"], [191, "ZD-3"], [267, "ZD-7"]].forEach(([x, t]) => k.pic(x, .12, 63, 27, 8, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, t, w / 2, h * .55, h * .96, "#f4f6f8", { b: 900 }); }, { lay: 1, cut: 1 })); k.pic(184, .12, 104, 368, 6, ART2D.hazard, { lay: 1 });
    // 兩台公司的白色轎車（車窗上貼著公司的名字）、工地的小貨車
    const tag = (q, W) => [-11.4, 2.9].forEach(x => q.pic(x, 17.9, W / 2 - 1.75, 10.6, 3.5, LINES("#ffffff", [["振東建設", 1, "#2f5f96"]])));
    k.at(44, 0, 33, 0, () => F.car(k, { c: "#fbfcfd", W: 28, plate: "ZD-1", f: tag }), .92); k.at(118, 0, 33, 0, () => F.car(k, { c: "#fbfcfd", W: 28, plate: "ZD-2", f: tag }), .92); k.mark("o6_cars", 48, 24, 46);
    k.at(192, 0, 33, 0, () => F.minitruck(k, { W: 29, t: "振東建設　工務", face: -1, plate: "ZD-3", tarp: "#5f8aa8", dust: 1, mud: "=#b98a5c" }), .88); k.mark("ev_pickup", 200, 25, 47);
    // 灰色休旅車：停得歪歪的；檢查駕駛座的時候，另一邊的車門打開
    const GR = { toy: "=#9aa0a9", paper: "=#a3a8af", _: "#868c95" }, open = doing(k, "crouch", 300, 126, 6); k.at(264, 0, 33, -19, () => { F.car(k, { kind: "suv", c: GR, W: 31, plate: "ZD-7", f: (q, W) => { wreckSuv(q, W, GR); q.pic(-12.4, 18.2, W / 2 - 1.75, 11.6, 6.3, SHIBA, { cut: 1 }); } });
      const d = k.part(12, 0, -15.4, () => { k.use("paint"); k.box(-9.6, 5.6, 0, 19, 11, 1.4, k.c(GR), { r: .6 }); [[-1.2, 16.4, 60], [-18.4, 16.4, 90]].forEach(([x, y, a]) => k.tilt(x, y, 0, 0, 0, a - 90, () => k.box(0, 0, 0, 1.2, a > 80 ? 11 : 13, 1.2, k.c(GR, -.14), { r: .3 }))); k.box(-12, 26.6, 0, 13.6, 1.2, 1.2, k.c(GR, -.14), { r: .3 }); }); k.tick((t, o) => { const u = open(t, o); d.visible = u > .03; d.rotation.y = -u * 1.15; }); }, .98); k.mark("ev_suv", 296, 13, 62); k.mark("ev_seat", 274, 33, 30); k.mark("d6_sticker", 247, 25, 45);
    // 董事長的車位：空的，只有地上一塊擦得很亮的踏墊；洗車的水管、水桶
    k.put("hose", 352, 6, { c: "#3f9a5a" }).put("bucket", 338, 9, { c: "#3f78d0", fill: "#a8d8ec" }).put("bucket", 326, 8, { c: "#e8b83a", s: .8 }); k.use("fabric"); k.tilt(331, 10, 12, 20, 0, 0, () => k.pad(0, 0, 0, 7, 1.6, 4, k.c("#f0a04a"), { e1: .7, e2: .6 }));
    [70, 184, 298].forEach(x => ceil(k, x, 40, .72, "#f4f8ff"));
    return { ...SKY3.inside(ph), view: 256, edge: k.d + 6 };
  }, "garage");

  room("gbooth", (k, ph) => {
    const OL = { toy: "=#8f9468", paper: "=#979c74", _: "#7c8158" }, WD = "#b08d62", DK = "#5a5a4a";
    k.room({ h: 56, wall: { c: "#e9e2cc", base: DK, crown: "#c9c2a8", dado: { h: 15, c: OL, kind: "paint", rail: DK } }, floor: { kind: "lino", c: "#b9b59c", c2: "#aeaa90", size: 14 }, holes: [[118, 166, 21, 47]], gap: [[132, 168]], lip: DK });
    // 刷卡的鑰匙櫃
    k.put("cardkeys", 27, 0, { y: 9, w: 34, h: 37, d: 5, keys: ["董事長", "ZD-1", "ZD-2", "ZD-3", "ZD-7", "庫房", "大門", "備用"], miss: [0] }); k.mark("ev_keybox", 27, 32, 8);
    // 後窗：外面屋簷下的延長線，監視器的變壓器插在第二個孔
    k.pic(142, 4, -40, 130, 62, SKY3.win(ph, "city")); k.use("rough"); k.box(142, 4, -20, 96, 18.4, 22, k.c("#a7aca8"), { r: .3, seg: 1 }); k.use("metal"); k.box(142, 49.6, -9, 78, 2, 16, k.c("#7d8790"), { r: .4 }); k.at(148, 22.4, -15, 0, () => F.powerstrip(k, { n: 4, use: [[1, "#2a2f3a", [[-3, 8, -2], [-9, 5, -4], [-20, 10, -5], [-34, 13, -6]]]], soil: SOIL, to: [[-18, .6, 1], [-26, .6, -2], [-40, .6, 0]] }), 1.05); k.mark("o6_strip", 158, 30, -10); k.use("metal"); const FR = k.c("#c3c8c2"); [[142, 20, 51, 2], [142, 46.4, 51, 2], [117.6, 20, 2, 28], [166.4, 20, 2, 28], [142, 21, 1.6, 26]].forEach(([x, y, w, h]) => k.box(x, y, .6, w, h, 2.6, FR, { r: .4 })); k.box(130, 21.6, .4, 23, 25, .4, "glass", { r: .1, seg: 1, mat: "glass" });
    // 桌子：監視器主機、小電視、車隊的電腦、便當
    k.put("desk", 110, 20, { w: 112, d: 22, h: Y1, c: WD, l: "drawers", r: "drawers" }); k.put("monitor", 72, 14, { y: Y1, w: 21, h: 13.4, ry: 5, draw: (g, w, h) => { R(g, 0, 0, w, h, "#10161f"); ["CAM1", "CAM2", "CAM3", "CAM4"].forEach((t, i) => { const x = w * (.03 + (i % 2) * .485), y = h * (.04 + (i >> 1) * .48), a = w * .455, b = h * .44; grad(g, x, y, a, b, ["#5c6874", "#3a444f"]); [.2, .55].forEach((u, j) => { RR(g, x + a * u, y + b * (.5 + j * .06), a * .28, b * .2, 1, (i + j) % 3 ? "#e6eaed" : "#8a9098"); }); T(g, t, x + a * .2, y + b * .14, b * .18, "#dff0e4", { b: 700 }); }); } }); k.use("plain"); k.box(71, Y1, 25, 20, 4.4, 9, "black", { r: .5 }); [["#5fe08a", 63], ["#5fe08a", 65.4], ["#f0b83a", 67.8]].forEach(([c, x]) => k.ball(x, Y1 + 2.2, 29.6, .5, .5, .3, c, { a: 8, b: 6, mat: "glow" })); k.mark("ev_nvr", 71, 30, 24);
    k.put("tv", 98, 14, { y: Y1, w: 20, h: 13, draw: ph === 1 ? (g, w, h) => { R(g, 0, 0, w, h, "#3f9a52"); P(g, [[w * .5, h * .2], [w * .94, h * .62], [w * .5, h * 1.04], [w * .06, h * .62]], "#c88a52"); P(g, [[w * .5, h * .4], [w * .72, h * .62], [w * .5, h * .84], [w * .28, h * .62]], "#4fae62"); [[.5, .84], [.72, .62], [.5, .4], [.28, .62]].forEach(([x, y]) => O(g, w * x, h * y, h * .035, "#ffffff")); RR(g, w * .04, h * .06, w * .36, h * .16, 1, "#1c2c4e"); T(g, "體育台 LIVE", w * .22, h * .145, h * .095, "#ffd86a", { b: 800 }); } : undefined }); k.mark("o6_tv", 98, 32, 22); sheet(k, 98, Y1, 27, 8, 13, 8.4, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "節目表", w * .2, h * .16, h * .16, "#3a3f4e", { b: 800 }); [.36, .86].forEach(y => R(g, w * .08, h * y, w * .7, h * .05, "#a8aeba")); T(g, "5/13（三）22:00 職棒 直播", w * .52, h * .62, h * .135, "#1f2430", { b: 700 }); g.strokeStyle = "#e0382e"; g.lineWidth = h * .05; g.beginPath(); g.ellipse(w * .5, h * .61, w * .47, h * .17, -.03, 0, 7); g.stroke(); }); k.put("bottle", 86, 21, { y: Y1, c: "#8a4a22", label: "#f0c23a", cap: "#d8483e", h: 11 });
    k.put("monitor", 125, 14, { y: Y1, w: 21, h: 13.4, ry: -4, draw: (g, w, h) => { R(g, 0, 0, w, h, "#e6eddf"); [[0, .3, 1, .24], [0, .7, 1, .6], [.3, 0, .36, 1], [.74, 0, .68, 1]].forEach(([a, b, c, d]) => L(g, [[w * a, h * b], [w * c, h * d]], "#ffffff", h * .06)); R(g, 0, 0, w, h * .16, "#2f5f96"); T(g, "車隊 GPS 管理", w * .5, h * .085, h * .11, "#ffffff", { b: 800 }); [[.34, .5, "#3f9a5a"], [.4, .54, "#3f9a5a"], [.71, .4, "#e0503f"]].forEach(([x, y, c]) => { O(g, w * x, h * y, h * .055, c); O(g, w * x, h * y, h * .022, "#ffffff"); }); } }).put("keyboard", 125, 25, { y: Y1, w: 13, d: 4.4 }); k.mark("rec_fleet", 125, 31, 18);
    k.at(150, Y1, 22, -8, () => { k.use("plain"); k.box(0, 0, 0, 15, 5, 9.4, k.c("#d8483e"), { r: 1 }); k.box(0, 4.6, 0, 15.6, 1.6, 10, k.c("#e86a5a"), { r: .7 }); k.pic(0, 6.3, 0, 13, 6.4, LINES("#fff6d8", [["國彬　週三", 1, "#3a3f4e"]]), { lay: 1, k: 14 }); k.use("wood"); k.rod([-6, 6.9, 5.6], [6, 6.9, 5.2], .34, k.c("#8a5434")); }); k.mark("d6_bento", 150, 26, 24);
    k.put("office", ph === 1 ? 110 : 185, ph === 1 ? 46 : 58, { c: "#4a4a42", c2: OL, ry: ph === 1 ? 184 : -62 }); k.put("cooler", 199, 10, { ry: -90, s: .9 }).put("fan", 14, 58, { c: "#8fb0a0", h: 26, ry: 40 }); k.put("wallClock", 99, 0, { y: 41, r: 5, c: "#5a6a7c" }).put("board", 72, 0, { y: 32, w: 28, h: 18, kind: "cork", papers: [] }); k.pic(65.6, 34.6, 1.95, 11.4, 12.4, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); R(g, 0, 0, w, h * .2, OL._); T(g, "警衛輪值表", w / 2, h * .11, h * .12, "#ffffff", { b: 800 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) R(g, w * (.08 + c * .22), h * (.28 + r * .17), w * .18, h * .11, (r + c) % 3 ? "#e6ead8" : "#f0cf7a"); }); k.pic(78.6, 35.4, 1.95, 9.8, 11, (g, w, h) => { R(g, 0, 0, w, h, "#fff3cf"); T(g, "訪客登記", w / 2, h * .16, h * .13, "#8a3a2a", { b: 800 }); [.34, .5, .66, .82].forEach(y => R(g, w * .1, h * y, w * .8, h * .035, "#b8ae92")); });
    ceil(k, 96, 34, .95, "#fbf6e6");
    return { ...SKY3.inside(ph), view: 214, poses: [{ at: [176, 100], x: 176, z: 45, as: "wring" }, { at: [110, 102], x: 185, z: 58, head: -58 }] };
  }, "garage");

  /* =========================================================
     范家（山腳的別墅）：客廳、車庫旁邊司機的小房間
     ========================================================= */
  const DONG = { skin: "#e8c09a", hair: "#c8c8c8", coat: "#2a2a30", top: "#ffffff", tie: "#8a1f2a", glasses: 1, laugh: 1 };
  // 落地窗外面：車道、雨棚、董事長的黑色轎車
  const DRIVE = ph => (g, w, h) => { SKY3.win(ph, "hills")(g, w, h); R(g, 0, h * .62, w, h * .12, "#5a9a52"); for (let i = 0; i < 9; i++) O(g, w * (.05 + i * .12), h * .62, h * .07, i % 2 ? "#4f8f4a" : "#66a85c"); P(g, [[0, h * .74], [w, h * .7], [w, h], [0, h]], "#b9b4aa"); [[.3, .1], [.74, .1]].forEach(([x, y]) => R(g, w * x, h * y, w * .012, h * .62, "#e8e4da")); P(g, [[w * .24, h * .1], [w * .8, h * .1], [w * .84, h * .19], [w * .2, h * .19]], "#7f9fb8"); const x = w * .52, y = h * .8, u = h * .3; RR(g, x - u * 1.2, y - u * .34, u * 2.4, u * .42, u * .12, "#20232b"); P(g, [[x - u * .78, y - u * .32], [x - u * .5, y - u * .68], [x + u * .36, y - u * .68], [x + u * .72, y - u * .32]], "#20232b"); P(g, [[x - u * .64, y - u * .33], [x - u * .45, y - u * .6], [x - u * .08, y - u * .6], [x - u * .08, y - u * .33]], "#7f9fb8"); P(g, [[x + u * .02, y - u * .33], [x + u * .02, y - u * .6], [x + u * .32, y - u * .6], [x + u * .56, y - u * .33]], "#7f9fb8"); [-.7, .72].forEach(d => { O(g, x + u * d, y + u * .1, u * .2, "#15171d"); O(g, x + u * d, y + u * .1, u * .09, "#c9ced6"); }); L(g, [[x - u * 1.1, y - u * .2], [x + u * 1.1, y - u * .2]], "#5a6070", u * .03); };
  // 最中間那一張：跟市長握手
  const MAYOR = (g, w, h) => { grad(g, 0, 0, w, h, ["#b8323a", "#8a1f2a"]); for (let i = 0; i < 7; i++) R(g, w * (.04 + i * .15), 0, w * .03, h, "rgba(0,0,0,.12)"); bust(g, w * .29, h * .56, h * .2, DONG); bust(g, w * .71, h * .56, h * .2, { skin: "#eec09c", hair: "#2a2220", coat: "#2f3f6a", top: "#ffffff", tie: "#e8b83a", laugh: 1 }); L(g, [[w * .36, h * .86], [w * .5, h * .8], [w * .64, h * .86]], "#eec09c", h * .1); R(g, 0, h * .9, w, h * .1, "#f0c95a"); T(g, "市長合影", w / 2, h * .955, h * .08, "#5a1a1a", { b: 800 }); };
  // 角落那一張：黑色轎車，年輕的司機回頭笑，後座是小學的凱文
  const RIDE = (g, w, h) => { grad(g, 0, 0, w, h, ["#bfe3f2", "#eef6e6"]); RR(g, w * .06, h * .5, w * .88, h * .34, h * .08, "#23262f"); P(g, [[w * .2, h * .52], [w * .3, h * .2], [w * .74, h * .2], [w * .84, h * .52]], "#23262f"); P(g, [[w * .25, h * .5], [w * .33, h * .25], [w * .5, h * .25], [w * .5, h * .5]], "#a9d0e4"); P(g, [[w * .54, h * .5], [w * .54, h * .25], [w * .71, h * .25], [w * .79, h * .5]], "#a9d0e4"); bust(g, w * .4, h * .5, h * .11, { skin: "#f4d4b8", hair: "#2a1e18", top: "#f0c23a", laugh: 1 }); bust(g, w * .65, h * .48, h * .12, { skin: "#c89a70", hair: "#2a2420", top: "#ffffff", cap: "#2b3550", laugh: 1 }); [.24, .78].forEach(x => { O(g, w * x, h * .84, h * .1, "#15171d"); O(g, w * x, h * .84, h * .045, "#c9ced6"); }); };

  // 喝完的解酒液：扁扁的小包，上面撕開一角
  const torn = k => { k.use("plain"); k.tilt(0, .5, 0, 0, -90, 0, () => { k.plate(0, 0, 0, [[-1.8, -3], [1.8, -3], [1.9, 2], [.7, 1.6], [-.2, 2.9], [-1.9, 2.7]], .8, k.c("#f0903a"), { bev: .2, bs: 1 }); k.box(0, -1.5, .5, 3.7, 1.7, .5, k.c("#fff3d8"), { r: .1, seg: 1 }); }); };

  room("fliving", (k, ph) => {
    const WAL = { toy: "=#8f5c3e", paper: "=#946446", _: "#6f452d" }, DK = { toy: "=#5e3a2a", paper: "=#654232", _: "#452a1c" }, BLK = { toy: "=#474a58", paper: "=#4e515e", _: "#2b2d36" }, GOLD = "#d8ac4e";
    k.room({ h: 70, wall: { c: WAL, pat: "board", pc: DK, base: DK, crown: GOLD }, floor: { kind: "tile", c: { toy: "=#8a5a52", paper: "=#90625a", _: "#6a403a" }, size: 44, vary: .07 }, win: [{ x: 230, y: 4, w: 114, h: 57, view: DRIVE(ph), frame: DK, nx: 4, curtain: "#a8283a", open: .9 }], doors: { fquarter: { c: DK, frame: "#3a2216", H: 48, beyond: "#e6d8bc" } }, gap: [[150, 200]], lip: DK });
    // 獎牌牆：三排，中間一張大照片，左下角一張小照片
    k.use("wood"); k.box(78, 25.4, .9, 122, 42, 1.4, k.c(DK), { r: k.v(.8, .3) }); const TT = [["建築金獎", "第八屆"], ["優良建商", "澄港市"], ["熱心公益", "感謝狀"]]; let n = 0; for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++){ const x = 27.4 + c * 16.9, y = 54.4 - r * 13.4; if ((r < 2 && c > 1 && c < 5) || (r === 2 && !c)) continue; const [t, u] = TT[(r + c) % 3]; k.use("wood"); k.box(x, y, 1.9, 13.4, 11.4, .9, k.c(r % 2 ? "#6a3a22" : "#8a2f2a"), { r: k.v(.6, .2), seg: 1 }); k.pic(x, y + .5, 2.42, 12.4, 10.4, ART2D.award(t, u, { c: (r + c) % 4 === 1 ? "#d3dae0" : "#e8c25a", wood: r % 2 ? "#6a3a22" : "#8a2f2a" })); n++; }
    k.at(78.1, 42.2, 1.6, 0, () => F.frame(k, { w: 47, h: 24, c: "gold", draw: MAYOR })); k.at(27.4, 27.6, 1.6, 0, () => F.frame(k, { w: 14.6, h: 11.4, c: "gold", draw: RIDE })); k.mark("o6_award", 78, 60, 4);
    // 大魚缸：一條很大的紅龍；旁邊小櫃子上的車道監視器
    k.put("fishtank", 41, 12, { w: 60, d: 15, h: 17, base: 11, big: "#c4241c", cab: DK }); k.pic(41, 3.2, 20.4, 37, 5.4, LINES("#e8c878", [["紅龍　凱文十歲時養的", 1, "#4a2a18"]])); k.mark("d6_fish", 41, 26, 21);
    k.put("cabinet", 148, 8, { w: 38, d: 13, h: 16, c: DK, rows: [[1, 2, "d"]] }).put("monitor", 146, 7, { y: 16, w: 26, h: 16, draw: (g, w, h) => { DRIVE(ph)(g, w, h); R(g, 0, 0, w, h, "rgba(30,60,50,.28)"); R(g, 0, 0, w, h * .14, "rgba(12,18,28,.7)"); T(g, "大門　車道", w * .2, h * .075, h * .1, "#eaf4ee"); O(g, w * .94, h * .075, h * .035, "#ff5a4a"); } }); k.mark("cctv_home", 146, 34, 11);
    // 黑色的真皮沙發、茶几：解酒液、墨鏡
    k.put("rug", 192, 63, { w: 176, d: 62, c: "#a8283a", b: GOLD, p: "#c8485a" }).put("sofa", 190, 40, { w: 104, n: 3, m: "leather", c: BLK, cu: ["#c8923a", "#a8283a"] }).put("arm", 257, 71, { ry: -84, c: BLK }); k.put("table", 188, 73, { w: 76, d: 21, h: 12.4, c: DK, shelf: 1 });
    k.at(172, 12.4, 72, 6, () => { k.use("plain"); k.box(0, 0, 0, 15, 5.4, 7.4, k.c("#fbfaf4"), { r: .5 }); k.box(0, 1.2, 0, 15.2, 2.2, 7.6, k.c("#f0903a"), { r: .3, seg: 1 }); k.pic(0, .6, 3.86, 13, 4.2, LINES("#fbfaf4", [["解酒液", 1, "#c8501e"]])); k.box(0, 5.36, 0, 13.4, .2, 5.8, "#6a4a34", { r: .1, seg: 1 }); [-5.4, -3.6, -1.8].forEach(x => k.tilt(x, 4.6, 0, 0, 0, 8, () => k.box(0, 0, 0, .9, 3, 5, k.c("#f0903a"), { r: .3, seg: 1 }))); [[11, 2.4, 12], [15.4, -1.8, -34], [14.8, 5, 64]].forEach(([x, z, a]) => k.at(x, 0, z, a, () => torn(k))); });
    k.at(207, 12.4, 73, -10, () => { k.use("plain"); [-3, 3].forEach(x => { k.tilt(x, 2.1, 0, 0, -48, 0, () => { k.ball(0, 0, 0, 2.7, 2.2, .7, "#1b1e27", { a: 20, b: 12 }); k.ring(0, 0, .1, 2.5, .34, "gold", { a: 24, b: 6 }); k.ball(-.8, .9, .62, .6, .34, .1, "#8fa6c0", { a: 8, b: 6 }); }); k.rod([x * 1.86, 2.6, -.8], [x * 1.5, .5, -8], .3, "gold"); }); k.rod([-.7, 3, -.5], [.7, 3, -.5], .32, "gold"); k.ring(6.2, .9, -6.4, 2.8, .62, "#d8a83a", { rx: 90, a: 22, b: 6 }); k.pic(11, .3, -5, 7.4, 3, LINES("#d8a83a", [["金麗都", 1, "#6a1a24"]]), { lay: 1, k: 18 }); }); k.mark("o6_glass", 194, 21, 75);
    k.near(() => [[20, 96], [334, 96]].forEach(([x, z]) => k.put("plant", x, z, { size: 1.1, kind: "palm", pot: "#a8283a" })));
    ceil(k, 90, 60, .85, "#ffe6bc"); ceil(k, 250, 60, .85, "#ffe6bc");
    return { ...SKY3.lit(ph, "warm"), view: 256, poses: [{ at: [242, 142], x: 253, z: 72, up: k.v(4.4, 2.4), head: -54, as: "sitSip" }, { at: [230, 80], x: 228, z: 12, head: 96 }, { at: [290, 110], x: 300, z: 35 }, { at: [80, 104], x: 66, z: 51 }] };
  }, "fanhome");
  // 穿學士服的女兒、國外的大學；學費的繳費單
  const GRAD = (g, w, h) => { grad(g, 0, 0, w, h, ["#9fd4ee", "#e6f4ea"]); R(g, w * .08, h * .34, w * .84, h * .36, "#c88a6a"); P(g, [[w * .36, h * .34], [w * .5, h * .16], [w * .64, h * .34]], "#b87858"); for (let i = 0; i < 6; i++) R(g, w * (.12 + i * .14), h * .42, w * .06, h * .16, "#f4ead0"); R(g, 0, h * .68, w, h * .32, "#6fb05a"); bust(g, w * .5, h * .66, h * .16, { skin: "#f0d0b4", hair: "#2a1e18", top: "#2a2f4a", long: 1, grad: 1, laugh: 1 }); };
  const BILL = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .15, "#8a2f3a"); T(g, "繳費單", w / 2, h * .085, h * .1, "#ffffff", { b: 900 }); rows(g, ["研究所學費", "第一學期"], w * .08, h * .25, h * .11, h * .082, "#3a3f4e"); T(g, "US$ 38,000", w * .5, h * .54, h * .13, "#1f2430", { b: 900 }); T(g, "截止 5/31", w * .36, h * .72, h * .095, "#c0281e", { b: 800 }); [[.78, .3, .2], [.88, .7, .26], [.66, .86, .2]].forEach(([x, y, s]) => T(g, "？", w * x, h * y, h * s, "#2f4fb0", { b: 900 })); };

  room("fquarter", (k, ph) => {
    const TR = "#7a6248", WD = "#a57a52"; k.room({ h: 58, wall: { c: "#eadfc4", base: TR, crown: "#cbbd9c" }, floor: { kind: "plank", c: { toy: "=#c69c72", paper: "=#caa27a", _: "#b58c62" } }, win: [{ x: 163, y: 27, w: 30, h: 21, view: SKY3.win(ph, "garden"), frame: "#cfc6ae", nx: 2, curtain: "#8fae8c", open: .84 }], gap: [[80, 112]], lip: TR });
    // 女兒的照片、釘在下面的繳費單
    k.at(100, 30, 1, 0, () => F.frame(k, { w: 25, h: 23, c: "gold", draw: GRAD })); pinned(k, 100, 10.6, 19, 18, BILL, -2); k.mark("o6_daughter", 100, 34, 4);
    k.put("bed", 34, 29, { w: 45, d: 60, n: 1, h: 23, c: WD, cover: "#7f9a86" }).put("cabinet", 163, 8, { w: 44, d: 14, h: 20, c: WD, rows: [[1, 2, "d"]] }).put("radio", 152, 8, { y: 20, c: "#4f7a9a", s: .95 }).put("thermos", 170, 8, { y: 20, c: "#d8705a", s: .8 }).put("photo", 180, 7, { y: 20, w: 11, h: 9, ry: -12, draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#f6d8b0", "#f0c08a"]); bust(g, w * .36, h * .56, h * .2, { skin: "#c89a70", hair: "#4a4440", top: "#e9e4da", laugh: 1 }); bust(g, w * .68, h * .68, h * .16, { skin: "#f0d0b4", hair: "#2a1e18", top: "#f08aa8", long: 1, laugh: 1 }); } }).put("chair", 182, 40, { c: WD, seat: "#7f9a86", ry: -58 });
    // 門後：衣帽架上的舊司機帽
    k.put("coatstand", 63, 63, { h: 33, list: ["#4a4e5a", "#8a8f96"], boots: 0 }); k.at(63, 33, 63.4, 14, () => k.tilt(0, 0, 0, 0, 24, 0, () => F.driverhat(k, {})), .84); k.mark("d6_hat", 63, 41, 66);
    // 門邊：車蠟、三條還有點潮的擦車布、鞋底很乾淨的雨鞋
    k.put("waxcan", 122, 57, { s: 1.15 }); k.use("fabric"); [["#4f8fd0", 0, 0, 12], ["#f0b84a", 1.6, .6, -16], ["#7fc0a0", 3.2, -.4, 24]].forEach(([c, y, x, a]) => k.at(137 + x, y, 61, a, () => { k.pad(0, 0, 0, 13, 2.2, 8.6, k.c(c), { e1: .4, e2: .4 }); k.pad(4, .2, 3, 5, 1.6, 5, k.c(c, -.12), { e1: .6, e2: .6 }); })); k.put("shoes", 156, 58, { c: "#3f6f9a", sole: "#e9e4d6", boot: 1, ry: -8 }); k.mark("o6_wax", 132, 12, 62);
    k.put("table", 69, 8, { w: 17, d: 12, h: 13, c: WD }).put("deskLamp", 72, 7, { y: 13, c: "#d8a04a", s: .8, ry: -24 }).put("clock", 65, 9, { y: 13, c: "#7f9a86", s: .7 }); doormat(k, 104, 41, 42, 18, "#8fae8c"); [["#a86a4a", 47, 66, 12], ["#a86a4a", 53, 67, 4]].forEach(([c, x, z, a]) => k.at(x, 0, z, a, () => { k.use("fabric"); k.pad(0, 0, 0, 4.4, 1.2, 8.4, k.c(c, .2), { e1: .7, e2: .6 }); k.pad(0, .5, 2, 4.6, 2.6, 4.6, k.c(c), { e1: .8, e2: .7 }); })); ceil(k, 100, 40, .95, "#fff0d2");
    return { ...SKY3.lit(ph, "warm"), view: 208 };
  }, "fanhome");

  /* =========================================================
     工地（海灣一號）：鷹架下面、貨櫃做的工務所、地下二樓的抽水機房
     ========================================================= */
  const EARTH = { toy: "=#cf8d66", paper: "=#d3976f", _: "=#ab6240" };
  // 遠遠的塔式起重機
  const crane = (g, x, y, u, s, c) => { const w = u * .022; R(g, x - w, y - u, w * 2, u, c); for (let i = 0; i < 9; i++) L(g, [[x - w, y - u * i / 9], [x + w, y - u * (i + 1) / 9]], c, w * .5); R(g, Math.min(x, x + s * u * .92), y - u * 1.02, u * .92, w * 1.5, c); R(g, Math.min(x, x - s * u * .3), y - u * 1.02, u * .3, w * 1.5, c); R(g, x - s * u * .29 - w * 2, y - u * 1.0, w * 4, u * .09, "#8a94a0"); L(g, [[x, y - u * 1.2], [x + s * u * .8, y - u * 1.01]], c, w * .5); L(g, [[x, y - u * 1.2], [x - s * u * .28, y - u * 1.01]], c, w * .5); R(g, x - w * .8, y - u * 1.2, w * 1.6, u * .2, c); L(g, [[x + s * u * .62, y - u], [x + s * u * .62, y - u * .66]], "#5a6470", w * .4); };
  // 貨櫃工務所的側面：一扇門、門上的牌子（門朝 +z）
  const cabinDoor = k => { k.use("metal"); k.box(0, 0, -.4, 25, 46, 2, k.c("#8a949e"), { r: .4 }); k.box(0, 1, .4, 21, 43, 1.6, k.c("#4f86b0"), { r: .5 }); k.box(0, 24, 1.2, 13, 13, .6, "glass", { r: .2, seg: 1, mat: "glass" }); k.ball(7.4, 20, 2, 1.3, 1.3, 1.1, "steel", { a: 12, b: 9 }); };

  room("sscaf", (k, ph) => {
    const CON = { toy: "=#c3c6c4", paper: "=#c8cac8", _: "#aeb2b1" }, G = "#2f9a5a", RX = 306, SL = .36;
    k.outdoor({ h: 80, z0: -70, far: (g, w, h) => { SKY3.far(ph, "sea")(g, w, h); crane(g, w * .835, h * .56, h * .17, -1, "#e8b23a"); crane(g, w * .9, h * .55, h * .12, 1, "#d88a3a"); }, fy: -34, fh: 122, out: 110 });
    k.floor({ kind: "dirt", c: EARTH, x0: -110, x1: 470, z0: -6, z1: 170, slab: 0, seed: 4, holes: [[RX, 18, 402, 72]], skip: (x, z) => z < 14 || (x > RX - 5 && z > 14 && z < 76) });
    // 蓋到一半的大樓：柱子、樓板；一樓看得到裡面
    k.use("rough"); k.box(92, -1.4, -38, 412, 1.6, 66, k.c(CON, -.12), { r: .1, seg: 1 }); [26, 53].forEach(y => k.box(92, y, -36, 412, 3.4, 62, k.c(CON), { r: .3, seg: 1 })); for (let x = -92; x <= 296; x += 48.5) [-10, -48].forEach(z => { k.box(x, 0, z, 7, 26, 7, k.c(CON, z < -20 ? -.2 : -.05), { r: .4, seg: 1 }); }); k.box(92, 0, -66, 412, 27, 2, k.c(CON, -.3), { r: .1, seg: 1 }); k.at(150, 0, -30, 0, () => { F.cementbags(k, { n: 3 }); }); k.at(222, 0, -28, 0, () => F.bricks(k, { nx: 4, nz: 2, ny: 3 }));
    // 鷹架、安全網；12 樓那一張網角綁著吊牌
    k.put("scaffold", 140, 4, { n: 10, u: 31.2, v: 26, m: 3, d: 12, ladder: 8 }); [15, 77.4, 202.2, 264.6].forEach((x, i) => k.put("safetynet", x, 11, { y: 28, w: 61.4, h: 46, sag: 1.4, c: G, a: .52 })); k.put("safetynet", 139.8, 11, { y: 28, w: 61.4, h: 46, sag: 1, c: G, a: .6, tag: [14, 13, [["大成網業", .8, "#2f7a4a"], ["安全網", 1, "#23283a"], ["2025/08/20", .92, "#c0281e"]]] }); k.mark("ev_netdate", 154, 50, 14);
    k.pic(248, 49, 12.6, 86, 17, LINES("#2f6f9a", [["海灣一號", 1, "#ffffff"]], { edge: "#ffffff" })); plate(k, 231, 12, 11.4, "進入工地　請戴安全帽", 38, 8, "#fff6d8", "#2f6f9a");
    // 鷹架腳下的小神龕：照片、新鮮的百合、阿宏寫的卡片
    k.put("tinyshrine", 44, 19, { w: 22, d: 13, h: 27, draw: (g, w, h) => { R(g, 0, 0, w, h, "#e8f0f4"); bust(g, w * .5, h * .62, h * .27, ZHONG); }, card: [["阿忠", 1, "#2a2a30"], ["我們還在", .86, "#2a2a30"], ["——宏", .8, "#5a6070"]] }); k.mark("o6_shrine", 44, 24, 23);
    k.put("safetyboard", 116, 18, { w: 58, h: 26, y: 8, n: "267" }); k.mark("o6_safety", 116, 33, 21);
    // 掛在鷹架上的收音機，還在唱歌
    k.use("metal"); [-4, 4].forEach(d => k.tube([[204 + d, 26, 10.6], [204 + d, 22.4, 11.6], [204 + d, 19.6, 11.8]], .3, "steel")); k.at(204, 13.4, 12.4, -8, () => F.radio(k, { c: "#d8483e" }), 1.05); [0, 1].forEach(i => { const n = k.part(212 + i * 5, 23 + i * 3, 13, () => { k.use("noline"); k.ball(0, 0, 0, 1.3, 1, .5, k.c("#3a3f5a"), { a: 12, b: 8 }); k.rod([1.1, .2, 0], [1.1, 4.4, 0], .28, k.c("#3a3f5a")); k.rod([1.1, 4.4, 0], [2.6, 3.4, 0], .34, k.c("#3a3f5a")); }, { cast: false }); k.tick(t => { const u = (t * .32 + i * .5) % 1; n.position.y = u * 7; n.position.x = Math.sin(u * 6 + i) * 1.6; n.visible = u < .86; }); }); k.mark("d6_radio", 204, 26, 14);
    // 水泥拌合機、鋼筋、手推車、三角錐
    k.put("mixer", 268, 28, { c: "#f0812a" }).put("cementbags", 293, 24, { n: 4 }).put("rebar", 214, 54, { w: 92, n: 15 }).put("wheelbarrow", 118, 66, { c: "#4f8fc0", fill: "#cbc6b8", ry: 8 }); [[14, 75], [29, 78], [44, 74]].forEach(([x, z]) => k.put("cone", x, z)); k.put("bricks", 14, 14, { nx: 3, nz: 1, ny: 3 });
    k.use("wood"); [[34, 47, 2, 58], [96, 45, -3, 60]].forEach(([x, z, a, w]) => k.at(x, 0, z, a, () => [-3.4, 3.4].forEach((d, i) => k.box(i * 2, 0, d, w, 1, 6.2, k.c("#c49a62", i * .06), { r: .3 })))); if (ph === 1) [[170, 72, 34, 9], [70, 84, 26, 7], [252, 78, 28, 8]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, c: "#8f6a58" }));
    // 貨櫃工務所在左邊；右邊的坡道往地下二樓
    k.use("metal"); k.box(-44, 0, 40, 78, 48, 64, k.c("#e9edee"), { r: k.v(1.6, .5) }); for (let x = -80; x < -7; x += 6) k.box(x, 3, 72.2, 3, 42, .8, k.c("#d3dadc"), { r: .3, seg: 1 }); k.at(-4.6, 0, 40, 90, () => { cabinDoor(k); plate(k, 0, 48.6, 1, "工務所", 24, 8, "#2f6f9a"); });
    const A = Math.atan(SL) / Math.PI * 180; k.tilt(RX, 0, 45, 0, 0, -A, () => { k.use("rough"); k.box(52, -2.6, 0, 106, 2.6, 54, k.c("#9a9f9f"), { r: .1, seg: 1 }); k.use("noline"); for (let x = 6; x < 100; x += 8) k.box(x, 0, 0, 1.6, .4, 48, k.c("#80868a"), { r: .1, seg: 1 }); }); k.use("rough"); k.box(355, -44, 17, 100, 44, 2, k.c("#b3b8b8"), { r: .1, seg: 1 }); k.box(355, 0, 16.4, 102, 2.4, 3.4, k.c("#c3c8c8"), { r: .3 }); k.box(355, 0, 73.6, 102, 2.4, 3.4, k.c("#c3c8c8"), { r: .3 }); k.box(401, -44, 45, 2, 44, 56, "#1c2027", { r: .1, seg: 1 }); k.pic(355, 2.5, 73.6, 100, 3, ART2D.hazard, { lay: 1 });
    k.use("metal"); for (let i = 0; i < 7; i++) k.rod([308 + i * 15, 2, 16.4], [308 + i * 15, 17, 16.4], .7, k.c("#f0b83a")); [9.4, 17].forEach(y => k.rod([308, y, 16.4], [398, y, 16.4], .6, k.c("#f0b83a"))); k.at(336, 6.4, 17.8, 0, () => plate(k, 0, 0, 0, "↓　B2　抽水機房", 46, 9.6, "#2f6f9a"));
    // 路邊的圍籬
    k.use("metal"); k.box(396, 0, -8, 200, 34, 2, k.c("#4f8fc0"), { r: .2, seg: 1 }); for (let x = 300; x < 494; x += 7) k.box(x, 0, -6.6, 3, 34, 1, k.c("#5f9fd0"), { r: .3, seg: 1 }); k.pic(346, 13, -5.6, 74, 13, LINES("#ffffff", [["振東建設", 1, "#2f5f96"]]));
    return { ...SKY3.light(ph), view: 256, edge: k.d + 16, block: [[-10, -8, 300, 11.4]], ground: (x, z) => x > RX && z > 17 && z < 73 ? -(x - RX) * SL : 0, tags: { soffice: [4, 45, 40], spump: [356, 14, 42] }, poses: [{ at: [76, 112], as: "holdHat", x: 82, z: 35, head: -10 }, { at: [180, 116], x: 176, z: 38, as: "reach", head: 10 }] };
  }, "site");

  // 牆上的月曆：5/14「勞安講習」被劃掉；6/1 圈了三圈
  const MAYJUN = (g, w, h) => { const H = h * .5, page = (o, y) => { g.save(); g.translate(0, y); ART2D.calendar(o)(g, w, H); g.restore(); }; page({ m: "5 月", first: 5, days: 31, notes: { 14: "勞安講習" } }, 0); page({ m: "6 月", first: 1, days: 30 }, H); const cw = (w - 2) / 7, rh = H * .7 / 5, X = 1 + cw * 4.5, Y = H * .3 + rh * 2.5; L(g, [[X - cw * .62, Y - rh * .4], [X + cw * .62, Y + rh * .4]], "#2a2a30", h * .008); L(g, [[X - cw * .62, Y + rh * .4], [X + cw * .62, Y - rh * .4]], "#2a2a30", h * .008); g.strokeStyle = "#e0281e"; g.lineWidth = h * .008; [0, 1, 2].forEach(i => { g.beginPath(); g.ellipse(1 + cw * 1.5 + i * .16, H + H * .3 + rh * .42, cw * (.6 + i * .13), rh * (.5 + i * .12), i * .2, 0, 7); g.stroke(); }); RR(g, w * .4, H * 1.29, w * .56, H * .13, 1, "#fff3d0"); T(g, "公開　全員到", w * .68, H * 1.358, H * .092, "#e0281e", { b: 900 }); };
  const PLANMAP = (g, w, h) => { R(g, 0, 0, w, h, "#2f62a0"); for (let i = 1; i < 12; i++){ R(g, w * i / 12, 0, w * .003, h, "rgba(255,255,255,.18)"); R(g, 0, h * i / 12, w, h * .004, "rgba(255,255,255,.18)"); } g.strokeStyle = "#eaf4ff"; g.lineWidth = h * .014; g.strokeRect(w * .12, h * .24, w * .5, h * .56); [[.12, .52, .62, .52], [.36, .24, .36, .8], [.5, .52, .5, .8]].forEach(([a, b, c, d]) => L(g, [[w * a, h * b], [w * c, h * d]], "#eaf4ff", h * .012)); [.32, .46, .6, .74].forEach(y => R(g, w * .7, h * y, w * .22, h * .04, "#cfe2f6")); T(g, "海灣一號　12F 平面圖", w * .5, h * .12, h * .1, "#ffffff", { b: 800 }); };

  room("soffice", (k, ph) => {
    const FR = "#77818b", WD = "#c2a47c"; k.room({ h: 56, wall: { c: { toy: "=#eef0ea", paper: "=#eff1ec", _: "#dfe3de" }, pat: "corrugate", pc: { toy: "=#dfe3dd", paper: "=#e2e5df", _: "#ccd2ce" }, base: FR, crown: FR }, floor: { kind: "lino", c: "#8f9aa0", c2: "#87929a", size: 22 }, win: [{ x: 122, y: 25, w: 40, h: 21, view: (g, w, h) => scaff(g, w, h, .16), frame: "#aab4bc", nx: 2, blind: .3, blindC: "#e8ecec" }], gap: [[110, 146]], lip: FR });
    k.put("poster", 31, 1.4, { y: 17, w: 23, h: 33, draw: MAYJUN }); k.mark("d6_calendar", 31, 36, 4);
    // 掛勾：深藍色防風外套、還在滴水的雨褲
    k.use("plain"); k.box(80, 45, 1.6, 36, 3, 1.6, k.c("#8a6a4a"), { r: .5 }); k.at(71, 45, 4.4, 0, () => F.windbreaker(k, { h: 23, t: "振東建設", c: { toy: "=#33477c", paper: "=#3f5388", _: "#26365c" } })); k.at(90, 45, 4.4, 0, () => F.rainpants(k, { h: 25, wet: 1, mud: SOIL, fall: 19, c: { toy: "=#4c5c78", paper: "=#58688a", _: "#33435a" } })); k.put("puddle", 90, 8, { w: 17, d: 7, c: "#6f95ae" }); k.mark("o6_jacket", 80, 37, 8);
    // 主任的桌子：攤開的施工日誌、對講機、保溫杯
    k.put("desk", 82, 25, { w: 78, d: 21, h: Y1, c: WD, l: "drawers", r: "legs" }); k.at(97, Y1, 26, -7, () => { k.use("plain"); k.box(0, 0, 0, 23, .9, 14, k.c("#2f6f9a"), { r: .3, seg: 1 }); k.pic(0, .95, 0, 21.6, 12.8, (g, w, h) => { R(g, 0, 0, w, h, "#fbf7ea"); R(g, w * .495, 0, w * .01, h, "#c8bda0"); [.03, .53].forEach(x => { T(g, "施工日誌", w * (x + .22), h * .1, h * .11, "#2f6f9a", { b: 800 }); for (let i = 0; i < 7; i++) R(g, w * x, h * (.22 + i * .1), w * (.42 - (i % 3) * .07), h * .035, "#a9b0ba"); }); }, { lay: 1 }); }); k.at(66, Y1, 28, 24, () => { k.use("plain"); k.box(0, 0, 0, 4.2, 2, 8.6, k.c("#2f343e"), { r: .5 }); k.box(0, 1.8, 1.8, 3, .3, 3.4, k.c("#4f5664"), { r: .2, seg: 1 }); k.rod([1.4, 1.2, -4], [1.4, 1.2, -9.4], .5, k.c("#2f343e")); k.box(-.4, 1.8, -2.4, 2.2, .3, 1.5, "#8ff0b0", { r: .1, seg: 1, mat: "glow" }); }); k.put("thermos", 52, 20, { y: Y1, c: "#5f8a6a", s: .85 }).put("cup", 78, 19, { y: Y1, c: "#f0b83a" }); if (ph === 1) k.put("hardhat", 114, 20, { y: Y1, c: "#ffc928", ry: 20, s: .95 }); k.put("office", ph === 1 ? 137 : 134, ph === 1 ? 30 : 36, { c: "#3a4048", c2: "#5f6a74", ry: ph === 1 ? -78 : -120 });
    // 鐵架上的資料夾：左半是每日安全檢查表，右半是移工的人事資料
    k.put("shelf", 181, 4.8, { w: 64, d: 9, h: 45, n: 3, c: "#8f9aa4", m: "metal", fill: (k, w, h, i) => { const n = 12, u = w / n; for (let j = 0; j < n; j++){ if (i === 1 && (j === 4 || j === 8)) continue; const L0 = j < n / 2, c = L0 ? ["#e8b23a", "#e8b23a", "#d99a2a"][j % 3] : ["#3f8a6a", "#4f9a7a", "#3f8a6a"][j % 3]; k.box(-w / 2 + (j + .5) * u, 0, 0, u - .7, h * .82, 6.6, k.c(c), { r: .4, seg: 1 }); k.box(-w / 2 + (j + .5) * u, h * .34, 3.4, u - 2, h * .3, .2, "#fffdf4", { r: .1, seg: 1 }); } } });
    plate(k, 165, 45, 8.4, "每日安全檢查表", 29, 6, "#fff6d8", "#8a5a1a"); plate(k, 196, 45, 8.4, "外籍勞工　人事資料", 31, 6, "#e6f4ec", "#2a6a4a");
    // 抽出來的兩本：檢查表翻到特別白的那一頁；人事夾子裡只剩一個生鏽的迴紋針
    k.mark("o6_binder", 165, 32, 11); k.mark("o6_files", 197, 32, 11);
    k.at(233, 24, 1, 0, () => F.poster(k, { w: 33, h: 23, draw: PLANMAP })); k.put("cabinet", 233, 9, { w: 34, d: 14, h: 18, c: "#8f9aa4", rows: [[1, 2, "d"]] }).put("hardhat", 224, 10, { y: 18, c: "#ffffff" }).put("hardhat", 242, 10, { y: 18, c: "#4f8fd0" }); k.put("cooler", 244, 46, { ry: -90, s: .9 });
    // 門口：很大的工地鞋；被撞凹的門框
    k.put("workboots", 170, 63, { t: "黎", soil: SOIL, s: 1.1 }); doormat(k, 170, 64, 34, 16, "#7a8288"); k.mark("ev_liboots", 172, 13, 68);
    k.near(() => { k.use("wood"); [109, 147].forEach(x => k.box(x, 0, 81, 3.4, 47, 3.4, k.c("#b98a56"), { r: .4 })); k.box(128, 47, 81, 41.4, 6.4, 3.4, k.c("#c4965e"), { r: .5 }); k.use("noline"); [[-11, 47.9, 3.6, 8], [-4, 47.7, 2.6, -14], [6, 48, 4, 5]].forEach(([d, y, r, a]) => k.tilt(128 + d, y, 82.75, 0, 0, a, () => { k.ball(0, 0, 0, r, 1.05, .3, k.c({ toy: "=#8f5f38", paper: "=#96673f", _: "=#6f4726" }), { a: 14, b: 7 }); k.rod([r * .6, .3, .2], [r * 1.3, 1.1, .2], .16, k.c({ toy: "=#8f5f38", paper: "=#96673f", _: "=#6f4726" })); })); k.pic(128, 49.3, 82.8, 26, 3.7, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "主任撞頭處", w / 2, h * .54, h * .9, "#23283a", { b: 900 }); }, { cut: 1 }); }); k.mark("o6_frame", 128, 56, 82);
    ceil(k, 70, 34, .9, "#f4f8ff"); ceil(k, 190, 34, .9, "#f4f8ff");
    return { ...SKY3.inside(ph), view: 256, poses: [{ at: [142, 102], x: 135, z: 31, up: k.v(1.4, .4), head: -52, as: "sitNote" }, { at: [186, 110], x: 206, z: 50, head: -14 }] };
  }, "site");

  room("spump", (k, ph) => {
    const CON = { toy: "=#a9b0ae", paper: "=#b0b6b4", _: "#8f9694" }, BASE = "#5a6266";
    k.room({ h: 60, wall: { c: CON, base: BASE, crown: "#6f787c", dado: { h: 26, c: { toy: "=#96a19d", paper: "=#9ea8a4", _: "#7e8885" }, kind: "paint", rail: "#7f8a88" } }, floor: { kind: "stone", c: { toy: "=#949b9a", paper: "=#9ba2a0", _: "#7a8180" } }, floorHoles: [[122, 28, 178, 58]], gap: [[24, 56]], lip: BASE });
    // 控制盤：螢幕上是昨晚的運轉紀錄
    k.put("ctrlbox", 55, 0, { y: 9, w: 48, h: 43, d: 6, draw: (g, w, h) => { R(g, 0, 0, w, h, "#0f2a1f"); T(g, "抽水機　運轉紀錄", w * .5, h * .14, h * .15, "#8ff0b0", { b: 800 }); R(g, w * .05, h * .25, w * .9, h * .02, "#3f8a5f"); T(g, "5/13　20:10–02:30", w * .5, h * .42, h * .17, "#eafff0", { b: 800 }); T(g, "自動運轉（水位感應）", w * .5, h * .64, h * .135, "#b8f4cc", { b: 700 }); T(g, "手動操作：無", w * .5, h * .85, h * .15, "#ffd86a", { b: 800 }); } }); k.mark("ev_pump", 55, 44, 9);
    k.use("metal"); k.rod([55, 52, 2.4], [55, 60, 2.4], 1.1, k.c("#8f9aa0")); k.rod([82, 54, 2.4], [250, 54, 2.4], 1.3, k.c("#7f9a94")); [110, 160, 210].forEach(x => k.box(x, 52, 1.6, 3, 4, 3, k.c("#6a7678"), { r: .4 })); [[104, 7, 20], [168, 5, 15], [236, 8, 22]].forEach(([x, w, h]) => k.pic(x, 52 - h, .3, w, h, (g, a, b) => { g.clearRect(0, 0, a, b); const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, "rgba(70,86,84,.5)"); q.addColorStop(1, "rgba(70,86,84,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(a * .2, 0); g.lineTo(a * .8, 0); g.lineTo(a * .64, b); g.lineTo(a * .4, b * .9); g.closePath(); g.fill(); }, { cut: 1 }));
    // 膝蓋高的地方：2024 颱風淹到這裡
    k.pic(182, 10, .5, 74, 14, (g, w, h) => { g.clearRect(0, 0, w, h); R(g, 0, h * .8, w, h * .13, "#c8401e"); T(g, "2024 颱風　淹到這裡", w * .43, h * .4, h * .46, "#c8401e", { b: 900 }); P(g, [[w * .9, h * .78], [w * .86, h * .42], [w * .885, h * .42], [w * .885, h * .06], [w * .915, h * .06], [w * .915, h * .42], [w * .94, h * .42]], "#d8483e"); }, { cut: 1 }); k.mark("d6_line", 206, 24, 3);
    k.put("sumppit", 150, 43, { w: 56, d: 30, deep: 22, lv: 12 }); k.mark("o6_sump", 150, 14, 58);
    k.put("pumpset", 222, 32, { n: 2, u: 24, h: 42 }); [[92, 40, 26, 9], [196, 66, 30, 9], [104, 74, 18, 6]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, c: "#6f8a8f" })); k.put("bucket", 98, 14, { c: "#d8703a" }).put("mop", 108, 5, {}).put("cone", 192, 74);
    // 門口的感應鎖
    k.zone("L", () => k.at(-62, 21, .6, 0, () => F.keypad(k, { c: "#3a4048" }))); plate(k, 150, 40, 1, "B2　抽水機房", 44, 9, "#2f6f9a"); plate(k, 150, 30, 1, "非工作人員請勿進入", 44, 7, "#fff6d8", "#c0281e");
    ceil(k, 90, 40, .9, "#eef6f4"); ceil(k, 190, 40, .9, "#eef6f4");
    return { view: 256,  ...SKY3.lit(ph, "cool"), block: [[118, 24, 182, 62]] };
  }, "site");

  /* =========================================================
     黎家（海邊的舊員工宿舍）：客廳和陽台、樓下的停車場
     ========================================================= */
  const TALL = { skin: "#c89a70", hair: "#1a1410", top: "#f4f0e6", laugh: 1 }, WIFE = { skin: "#e0c0a0", hair: "#3a2a24", top: "#c8b8d8", long: 1, laugh: 1 }, GIRL = { skin: "#e6c4a4", hair: "#241a16", top: "#ffffff", long: 1, laugh: 1 };
  // 自費藥單：最上面一張
  const DRUGS = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .2, "#3f8a9a"); T(g, "藥費明細", w / 2, h * .11, h * .13, "#ffffff", { b: 800 }); T(g, "自費藥品", w / 2, h * .38, h * .15, "#3a3f4e", { b: 800 }); T(g, "每月 42,600 元", w / 2, h * .6, h * .16, "#c0281e", { b: 900 }); [.78, .88].forEach(y => R(g, w * .12, h * y, w * .76, h * .035, "#b0b8c0")); };
  // 女兒房門上的紙
  const COUNT = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); g.strokeStyle = "#e0503f"; g.lineWidth = h * .03; g.strokeRect(w * .05, h * .04, w * .9, h * .5); T(g, "學測倒數", w / 2, h * .16, h * .14, "#3a3f4e", { b: 800 }); T(g, "247 天", w / 2, h * .38, h * .22, "#e0382e", { b: 900 }); T(g, "加油", w / 2, h * .69, h * .15, "#2f4fb0", { b: 900 }); T(g, "爸爸載妳", w / 2, h * .87, h * .15, "#2f4fb0", { b: 900 }); };

  room("lliving", (k, ph) => {
    const BR = "#7a5a40", BX = 197; k.room({ h: 58, wall: { c: "#cfe2d2", base: BR, crown: "#b2c8b5" }, floor: { kind: "parquet", c: { toy: "=#c79a6c", paper: "=#cda276", _: "#ab825a" } }, win: [{ x: 233, y: 17, w: 62, h: 33, view: SKY3.win(ph, "sea"), frame: "#a9b3b8", nx: 3, bars: 1 }], ways: [{ side: "T", at: [51, 77], H: 47, kind: "panel", c: "#c9a27a", frame: BR }], gap: [[90, 122]], lip: BR });
    // 陽台：小塊的磁磚、鋁門收在一邊、曬衣繩
    k.use("plain"); k.box((BX + 272) / 2, .05, 44.5, 272 - BX, .3, 89, k.c("#9aa39f"), { r: .1, seg: 1 }); k.floor({ kind: "tile", c: "#c3cac6", c2: "#b9c1bd", size: 13, x0: BX, x1: 272, z0: 0, z1: 89, y: .5, slab: 0 }); k.use("tile"); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) k.box(203.5 + c * 12.2, .6 + r * 5.2, .5, 11.6, 4.8, 1, k.c("#e9f0ec", ((r + c) % 3) * -.03), { r: .3, seg: 1 });
    k.use("metal"); const AL = k.c("#b9c3c8"); k.box(BX, 0, 44, 3, 1.6, 90, AL, { r: .4 }); [[BX - 1, 21], [BX + 1.4, 27]].forEach(([x, z]) => { [z - 14, z + 14].forEach(q => k.box(x, 1.4, q, 1.6, 46, 2, AL, { r: .4 })); [1.4, 23, 45.4].forEach(y => k.box(x, y, z, 1.6, 2, 28, AL, { r: .4 })); k.box(x, 3, z, .4, 43, 25, "glass", { r: .1, seg: 1, mat: "glass" }); }); k.box(BX, 47, 21, 4, 2.4, 42, AL, { r: .5 });
    k.put("clothesline", 204, 15, { w: 62, h: 49, list: [["#f4f0e6", "shirt"], ["#8fb8d8", "shirt"], ["#f4e3c8", "towel"], ["#d8b070", "shirt"]] }); k.put("washer", 257, 15, { w: 21, d: 20, h: 23, c: "#f2f4f2" });
    // 滿出來的菸灰缸、捏扁的菸盒；漂白水裡的手套
    k.put("stool", 218, 31, { h: 11, c: "#d8705a" }); k.at(218, 11.4, 31, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [4, 0], [4.8, 2.4], [4.2, 2.4], [3.6, 1], [0, 1]], k.c("#7fa8b8"), { seg: 26 }); k.use("noline"); k.ball(0, 1, 0, 3.5, 1.3, 3.5, "#a7a29c", { a: 16, b: 8 }); const Q = K.rng(8); for (let i = 0; i < 17; i++){ const a = i * 137.5 * Math.PI / 180, r = .8 + Q() * 3.2; k.tilt(Math.cos(a) * r, 2 + Q() * .8, Math.sin(a) * r, i * 47, 22 + Q() * 50, 0, () => { k.rod([0, -.6, 0], [0, 1, 0], .42, "#fffaf0"); k.rod([0, 1, 0], [0, 2, 0], .43, k.c("#e2954a")); }); } [[5.8, 2.4, 40], [-5, 4, -20]].forEach(([x, z, a]) => k.at(x, -11, z + 4, a, () => { k.rod([-1.4, .5, 0], [.4, .5, 0], .42, "#fffaf0"); k.rod([.4, .5, 0], [1.4, .5, 0], .43, k.c("#e2954a")); })); }); k.at(207, .6, 40, 28, () => { k.use("plain"); k.tilt(0, 0, 0, 0, 0, 9, () => k.box(0, .4, 0, 5.6, 2, 4, "#fffaf0", { r: .9 })); k.tilt(1.2, .8, .3, 24, 10, -14, () => k.box(0, .6, 0, 3.6, 1.8, 3.6, k.c("#f0c23a"), { r: .8 })); k.pic(-.8, 2.5, .4, 4.6, 2.2, LINES("#fffaf0", [["長壽", 1, "#c0281e"]]), { lay: 1, k: 18 }); }); k.mark("o6_ashtray", 218, 19, 33);
    k.put("bucket", 246, 55, { c: "#2f7fd0", r: 8, h: 11, fill: "#eef0c0" }); [[-3, 1.4, -18, 0], [3, -.6, 26, 1]].forEach(([x, z, a, i]) => k.at(246 + x, 10.6, 55 + z, a, () => k.tilt(0, 0, 0, 0, i ? -14 : -22, 0, () => { const c = k.c(i ? "#fffdf0" : "#f6f0cc"); k.use("fabric"); k.pad(0, 0, 1.6, 4.6, 1.7, 5.4, c, { e1: .5, e2: .4 }); [-1.75, -.6, .6, 1.75].forEach((q, j) => k.rod([q, .9, -.6], [q * 1.2, 1.2, -5.4 + Math.abs(j - 1.5) * .7], .72, c)); k.rod([i ? -2 : 2, .9, 1.6], [i ? -4.4 : 4.4, 1.2, -.6], .74, c); k.use("noline"); k.box(0, 1.5, 3.8, 4.7, .3, 1, k.c("#8fa0b8"), { r: .1, seg: 1 }); }))); k.at(231, .6, 48, 12, () => { k.use("plain"); k.box(0, 0, 0, 6.4, 10, 4.4, "#ffffff", { r: 1.2 }); k.turn(0, 10, 0, [[1.7, 0], [1.7, 2], [0, 2.4]], k.c("#2f6fc0"), { seg: 16 }); k.pic(0, 2, 2.3, 5.4, 6, LINES("#dbeefb", [["漂白水", 1, "#2f6fc0"]])); }); k.mark("o6_gloves", 246, 15, 57);
    // 洗腎機、一疊藥單、一箱一箱的透析液
    k.put("dialyzer", 21, 22, { t: ["待機中", "晚上 9:00"], ry: 8 }); k.put("table", 43, 24, { w: 15, d: 13, h: 13, c: "#b98f62" }); for (let i = 0; i < 6; i++) sheet(k, 43 + (i % 2) * .6, 13 + i * .26, 24, i * 3 - 8, 11.4, 10, i === 5 ? DRUGS : 0); k.mark("o6_meds", 35, 31, 27);
    [[0, 0, 0], [0, 12.2, 0], [17, 0, 1]].forEach(([d, y, j]) => k.at(12 + d, y, 66 - j, j * 6, () => { k.use("rough"); k.box(0, 0, 0, 15.6, 12, 13, k.c("#d9b485"), { r: .5 }); k.box(0, 0, 0, 3, 12.1, 13.1, k.c("#e9d2a8"), { r: .2, seg: 1 }); k.pic(0, 2, 6.7, 13.4, 7, LINES("#f4fbff", [["透析液", 1, "#2f6f94"], ["2.5 L × 4", .7, "#5a6a80"]])); }));
    // 女兒的房門
    pinned(k, 64, 22, 14, 17.6, COUNT, 1.5); k.mark("d6_exam", 64, 41, 4);
    // 沙發、全家福、茶几
    k.put("sofa", 134, 13, { w: 82, n: 3, c: "#7f94b4", cu: ["#e8b84a", "#d8705a"] }); k.use("fabric"); k.tilt(118, 15.4, 22.6, 0, -4, 8, () => k.box(0, 0, 0, 7, 5.4, .6, k.c("#d9c08a"), { r: .4, seg: 1 })); k.at(134, 32, 1, 0, () => F.frame(k, { w: 31, h: 21, c: "#a8764a", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#bfe0ea", "#e9f2dc"]); R(g, 0, h * .74, w, h * .26, "#e8d29a"); bust(g, w * .28, h * .62, h * .22, TALL); bust(g, w * .72, h * .7, h * .19, WIFE); bust(g, w * .5, h * .78, h * .17, GIRL); } }));
    k.put("table", 134, 41, { w: 50, d: 17, h: 12, c: "#a8794c", shelf: 1 }).put("teaset", 124, 41, { y: 12, w: 18 }).put("bowl", 147, 41, { y: 12, r: 4.6, c: "#f4f0e6", fruit: 1 }); k.put("chair", 76, 48, { c: "#a8794c", seat: "#8fb0a0", ry: ph === 1 ? -42 : 150 }); k.put("fan", 181, 27, { c: "#8fb8d8", h: 26, ry: -20 });
    doormat(k, 106, 74, 28, 12, "#8a7a5a"); k.put("shoes", 134, 74, { c: "#c8b8d8", sole: "#ffffff" }).put("shoes", 148, 75, { c: "#ffffff", sole: "#9ac0e0", ry: 8 }); k.put("wallClock", 98, 0, { y: 41, r: 5, c: "#d8705a" });
    ceil(k, 100, 40, .95, "#fff2d8");
    return { ...SKY3.lit(ph, "warm"), view: 256, poses: [{ at: [56, 104], x: 75, z: 50, up: k.v(1.6, .5), head: -24 }, { at: [186, 100], x: 186, z: 48, head: 58 }] };
  }, "lihome");

  // 車門：開的時候看得到裡面（畫在車子的左邊＝-z；u＝開多少的函式）
  const driverDoor = (k, W, c, u, inside) => { const z = -W / 2, w = 20.6, hx = 13.2, body = k.part(0, 0, 0, () => { k.at(hx - w / 2, 5.4, z - .2, 180, () => { k.pic(0, 0, .3, w, 10.6, inside); }); }, { cast: false }), d = k.part(hx, 0, z - .3, () => { k.use("paint"); k.box(-w / 2, 5.4, 0, w, 10.8, 1.5, c, { r: .6 }); k.use("plain"); k.box(-w / 2, 6.4, 1, w - 3.4, 4.2, 1.4, sh(c, -.3), { r: .4, seg: 1 }); k.use("paint"); k.box(-w + .6, 16, 0, 1.3, 9.4, 1.3, c, { r: .3 }); k.box(-w * .56, 25, 0, w * .86, 1.2, 1.3, c, { r: .3 }); k.tilt(-2.6, 16, 0, 0, 0, 34, () => k.box(0, 0, 0, 1.3, 11, 1.3, c, { r: .3 })); }); body.visible = d.visible = false; k.tick((t, o) => { const v = u(t, o); body.visible = d.visible = v > .03; d.rotation.y = -v * 1.12; }); };
  // 白色小轎車的車裡：椅子、方向盤、腳踏墊上的紅土
  const CABIN = (g, w, h) => { R(g, 0, 0, w, h, "#23262e"); RR(g, w * .58, h * .1, w * .3, h * .62, h * .1, "#5a606c"); RR(g, w * .76, -h * .2, w * .18, h * .8, h * .1, "#6a707c"); g.strokeStyle = "#11131a"; g.lineWidth = h * .07; g.beginPath(); g.ellipse(w * .3, h * .16, w * .07, h * .24, -.3, 0, 7); g.stroke(); RR(g, w * .16, h * .76, w * .46, h * .2, h * .05, "#3c424e"); const Q = K.rng(3); for (let i = 0; i < 26; i++) O(g, w * (.2 + Q() * .38), h * (.8 + Q() * .12), h * (.02 + Q() * .035), "#b5623a"); };

  room("lcar", (k, ph) => {
    const TI = { toy: "=#d3c6a8", paper: "=#d6cbb0", _: "#bfb190" }; k.outdoor({ h: 52, z0: -8, out: 110 }); k.floor({ kind: "asphalt", c: { toy: "=#a3a8ac", paper: "=#a9aeb2", _: "#83888d" }, x0: -110, x1: 400, z0: 0, z1: 170, slab: 0 });
    // 舊宿舍的後牆：鐵窗、冷氣、水管
    k.wallRun({ a: -110, b: 400, h: 72, c: TI, pat: "tile", pc: { toy: "=#cbbd9d", paper: "=#cec2a6", _: "#b5a785" }, base: "#8f8877", crown: 0, open: [128, 180, 232, 284, 336].map(x => [x - 16, x + 16, 20, 43]) }); [128, 180, 232, 284, 336].forEach((x, i) => k.window3({ x, y: 20, w: 32, h: 23, view: ART2D.view.drawn(["#e0b06a", "#a9c0b4", "#d8a08a", "#b9b4d0", "#e0c98a"][i]), frame: "#a9b3b8", nx: 2, bars: 1 })); k.use("metal"); [154, 258].forEach(x => { k.box(x, 21, 4, 15, 11, 7, k.c("#dfe4e2"), { r: .8 }); k.ring(x, 26.5, 7.7, 3.7, .5, k.c("#8a949a"), { a: 22, b: 6 }); k.box(x, 26.2, 7.7, 7, .7, .5, k.c("#8a949a"), { r: .1, seg: 1 }); }); [106, 206, 310].forEach((x, i) => { k.rod([x, 0, 2.4], [x, 70, 2.4], 1.2, k.c(i % 2 ? "#8fa08f" : "#c0b9a4")); [12, 34].forEach(y => k.box(x, y, 2, 3.6, 1.4, 3.4, k.c("#8a8474"), { r: .3, seg: 1 })); });
    // 鐵皮棚下面一排機車
    k.use("metal"); [[13, 41], [109, 41]].forEach(([x, z]) => k.rod([x, 0, z], [x, 41, z], 1.1, k.c("#7f8a8c"))); k.rod([10, 41, 41], [112, 41, 41], 1, k.c("#7f8a8c")); k.tilt(61, 45, 1, 0, 5, 0, () => { k.box(0, 0, 21, 106, 1.2, 43, k.c("#6f9f90"), { r: .2, seg: 1 }); for (let i = 0; i < 18; i++) k.box(-50 + i * 5.9, 1, 21, 2.4, 1, 43, k.c(i % 7 === 3 ? "#a88a62" : "#7fae9e"), { r: .4, seg: 1 }); }); [["#d8483e", 22], ["#3f78d0", 41], ["#f4f1e8", 60], ["#30343e", 79], ["#3f9a62", 98]].forEach(([c, x], i) => k.put("scooter", x, 25, { c, ry: 90 + (i % 3) * 4 - 4, plate: ["MGT-520", "NRK-338", "MXA-907", "865-KTP", "NCE-114"][i], lamp: 0 }));
    // 停車格的線、油漬、水窪
    k.use("noline"); [119, 268].forEach(x => k.flat(x, .1, 42, 2.2, 62, "#eceade")); k.flat(193.5, .1, 72, 151, 2.2, "#eceade"); [[140, 86, 7, 3.4], [236, 30, 5, 3], [86, 74, 6, 3]].forEach(([x, z, a, b]) => k.put("puddle", x, z, { w: a * 2, d: b * 2, mat: "rough", c: { toy: "=#8b9095", paper: "=#92979b", _: "#6b7076" } })); if (ph === 1) [[54, 90, 38, 10], [248, 88, 30, 8]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, c: "#7f9ab0" }));
    // 開了十年的白色小轎車：駕駛座這邊朝外；後照鏡上掛著平安符
    const CW = { toy: "=#f1efe6", paper: "=#f3f1ea", _: "#ebe8dc" }, u = doing(k, "rummage", 216, 124, 6); k.at(190, 0, 45, 180, () => { F.car(k, { c: CW, W: 28, plate: "3862-VX", f: (q, W) => { q.use("noline"); [[-22, 9.6, 8, 14], [24, 8, 6, -10]].forEach(([x, y, w, a]) => q.tilt(x, y, -W / 2 - .15, 0, 0, a, () => q.box(0, 0, 0, w, .5, .3, q.c("#a9a698"), { r: .1, seg: 1 }))); q.at(9.6, 0, -W / 2 + 1.7, 180, () => { q.use("plain"); q.box(0, 23.6, .2, 4.6, 1.8, .6, "dark", { r: .5 }); q.rod([0, 23.6, .5], [0, 21.8, .5], .2, "#8a2a24"); q.box(0, 18.4, .3, 3.2, 3.6, .7, { toy: "=#c8564a", paper: "=#cc6458", _: "#b8483e" }[q.id] || q.c("#b8483e"), { r: .4 }); q.pic(0, 18.8, .75, 2.6, 2.8, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "平安", w / 2, h * .5, h * .42, "#f4d890", { b: 900 }); }, { cut: 1, k: 18 }); q.rod([0, 18.4, .5], [0, 16.6, .5], .4, "#d8a83a"); }); } }); driverDoor(k, 28, k.c(CW), u, CABIN); }, .95);
    k.mark("o6_whitecar", 206, 22, 60); k.mark("ev_receipt", 187, 13, 62); k.mark("d6_charm", 181, 24, 61);
    // 樓梯口在左邊：紅色的鐵門；牆腳的盆栽、曬太陽的貓
    k.use("tile"); k.box(-44, 0, 76, 78, 58, 60, k.c(TI, -.04), { r: .4, seg: 1 }); k.at(-4.6, 0, 76, 90, () => { k.use("metal"); k.box(0, 0, 0, 27, 48, 1.6, k.c("#8a8474"), { r: .4 }); k.box(0, 1, .8, 22, 44, 1.6, k.c("#b8402f"), { r: .4 }); [-6, 0, 6].forEach(x => k.box(x, 24, 1.8, 1.6, 17, .8, k.c("#d86a52"), { r: .3, seg: 1 })); k.box(0, 6, 1.8, 16, 12, .7, k.c("#c8503c"), { r: .4, seg: 1 }); k.ball(8, 22, 2.6, 1.2, 1.2, 1, "gold", { a: 12, b: 9 }); });
    [[132, 7, "#c86a4a"], [146, 6, "#b85a3f"], [222, 7, "#8a9aa0"], [288, 7, "#c86a4a"]].forEach(([x, z, p], i) => k.put("plant", x, z, { size: .5 + (i % 2) * .14, pot: p })); k.put("cat", 292, 62, { ry: 14 });
    return { ...SKY3.light(ph), view: 256, edge: k.d + 18, tags: { lliving: [4, 40, 76] } };
  }, "lihome");

  /* =========================================================
     每日便利・濱海門市、宏達安全器材行、陳家
     ========================================================= */
  room("scounter", (k, ph) => {
    const OR = "#ff8a2a", GN = "#2f9a5a", GY = "#c4ccd0"; k.room({ h: 60, wall: { c: "#f8f9f4", base: GY, crown: "#ffffff" }, floor: { kind: "check", c: "#f1f3ee", c2: "#dce6e4", size: 22 }, ways: [{ side: "L", at: [46, 84], H: 46, kind: "hole" }], win: [{ side: "L", z: 23, y: 12, w: 34, h: 32, view: SKY3.win(ph, "sea"), frame: "#8b98a4", nx: 2 }], lip: GY });
    // 大門在左邊（自動門）；招牌色三面牆都有
    k.zone("L", () => k.doubleDoor(-84, -46, 46, { c: "#a9b8c4", frame: "#8b98a4", glass: 1, beyond: "#a9d4e6" }, "street")); const band = (x, w) => { k.use("plain"); k.box(x, 50.6, .8, w, 7.8, 1.4, OR, { r: .3, seg: 1 }); k.box(x, 48.4, .8, w, 2.2, 1.6, k.c(GN), { r: .3, seg: 1 }); }; band(k.w / 2, k.w); k.zone("L", () => band(-48, 96)); k.zone("R", () => band(48, 96)); k.pic(128, 50.7, 1.6, 78, 6.8, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "每日便利", w * .33, h * .52, h * .84, "#ffffff", { b: 900 }); T(g, "濱海門市", w * .79, h * .54, h * .62, "#fff1d8", { b: 800 }); }, { cut: 1 });
    // 門口的吊旗：最低的地方離地 180 公分
    k.at(9, 57.4, 83, 90, () => F.promoflags(k, { w: 38, sag: 1.6, fh: 9.2, fw: 6.6, list: [["買一送一", "#d8483e"], ["新品", "#f0b83a"], ["第二件半價", "#d8483e"], ["集點", "#f0b83a"], ["會員日", "#d8483e"]] })); k.mark("o6_flag", 12, 48, 62); k.put("mat", 17, 65, { w: 14, d: 34, c: "#5f8a72" });
    // 飲料冰箱、麵包架；中間兩座貨架
    k.put("coldcase", 58, 8, { w: 92, d: 14, h: 46, n: 4, rows: 4 }).put("gondola", 139, 9, { w: 58, d: 14, h: 22, rows: 2, seed: 5 }).put("gondola", 76, 41, { w: 68, d: 17, h: 24, rows: 2, seed: 11 }).put("gondola", 158, 41, { w: 62, d: 17, h: 24, rows: 2, seed: 17 });
    // 咖啡機、冒著泡的茶葉蛋
    k.put("counter", 200, 6, { w: 46, d: 11, h: 20, cab: GN, c: "#ffffff", faces: 2 }).put("brewer", 188, 5.4, { y: 20, d: 9 }).put("eggpot", 208, 6, { y: 20, s: .78 }); k.at(212, 34, .9, 0, () => { k.use("plain"); k.box(0, 0, 0, 30, 11.6, 1, "#ffd84a", { r: .6 }); k.pic(0, .5, .6, 28.8, 10.6, LINES("#ffd84a", [["工地朋友　買咖啡", 1, "#8a3a1a"], ["送茶葉蛋", 1.3, "#c0281e"]])); }); k.mark("d6_coffee", 211, 32, 9);
    // 櫃台後面的菸櫃：長壽在最上面一排
    k.put("cigcase", 270, 0, { y: 11, w: 56, h: 36, d: 5, rows: [["長壽", "#f4ead2", "#f0c23a"], ["新樂園", "#f4f1e8", "#4f9ad0"], ["藍星", "#dfe8f2", "#3f64b0"], ["紅梅", "#f8ece8", "#d8483e"]] }); k.mark("o6_shelf", 264, 42, 7);
    // 櫃台：收銀機、監視器的小螢幕、預付卡
    k.put("counter", 258, 51, { w: 78, d: 21, h: 22, cab: GN, c: "#ffffff", bar: 1, faces: 3 }).put("pos", 232, 50, { y: 22, ry: 186, t: "NT$ 125" }); k.put("monitor", 280, 50, { y: 22, w: 20, h: 12.6, ry: 6, draw: (g, w, h) => { R(g, 0, 0, w, h, "#10161f"); [["門口", 0, 0], ["櫃台", 1, 0], ["貨架", 0, 1], ["停車格", 1, 1]].forEach(([t, a, b], i) => { const x = w * (.03 + a * .485), y = h * (.04 + b * .48), u = w * .455, v = h * .44; grad(g, x, y, u, v, ["#8fa0a8", "#5f6d78"]); R(g, x + u * (.12 + i * .1), y + v * .42, u * .34, v * .34, i % 2 ? "#dfe8e4" : "#c8a870"); R(g, x + u * .62, y + v * .3, u * .2, v * .5, "#3f9a62"); T(g, t, x + u * .26, y + v * .16, v * .21, "#eaf6ee", { b: 700 }); }); } }); k.mark("cctv_store", 280, 40, 53);
    k.at(256, 22, 55, 0, () => { k.use("plain"); k.box(0, 0, 0, 17, 1, 5, "greyD", { r: .4 }); k.box(0, 0, -1, 17, 12, 1, "#ffffff", { r: .5, seg: 1 }); k.pic(0, 8.2, -.4, 16, 3.2, LINES("#2f6fb8", [["預付卡", 1, "#ffffff"]])); [[-5.4, "#ef5a5a"], [0, "#4fa8e8"], [5.4, "#ffc83a"]].forEach(([x, c]) => { k.box(x, 1.4, -.2, 4.4, 5.6, .8, "#ffffff", { r: .3, seg: 1 }); k.box(x, 2, .2, 3.4, 2.8, .5, c, { r: .2, seg: 1 }); }); });
    k.put("cam", 236, 1.4, { y: 40, turn: -38 }); k.put("umbrellas", 9, 90, { list: ["#d8483e", "#33363f", "#4f9ad0"] }).put("bin", 214, 84, { h: 13, r: 5, c: "#8a94a0", lid: 1 });
    ceil(k, 80, 50, .95, "#f4faff"); ceil(k, 220, 40, .95, "#f4faff");
    return { ...SKY3.inside(ph), view: 256, edge: k.d + 8, poses: [{ at: [262, 76], x: 262, z: 23, head: k.id === "paper" ? 40 : 128 }, { at: [250, 82], x: 254, z: 29, head: -8 }] };
  }, "store");

  // 停在去年 6 月的月曆：只圈了 6/10
  const JUN25 = (g, w, h) => { ART2D.calendar({ m: "2025　6 月", first: 0, days: 30, c: "#e07a2a" })(g, w, h); const cw = (w - 2) / 7, rh = h * .7 / 5, x = 1 + cw * 2.5, y = h * .3 + rh * 1.4; g.strokeStyle = "#e0281e"; g.lineWidth = h * .018; g.beginPath(); g.ellipse(x, y, cw * .72, rh * .6, -.1, 0, 7); g.stroke(); RR(g, x + cw * .66, y - rh * .42, cw * 2.3, rh * .84, .6, "#fff3d0"); T(g, "入帳", x + cw * 1.8, y + rh * .02, rh * .72, "#e0281e", { b: 900 }); };
  // 出貨單
  const SLIP = (g, w, h) => { R(g, 0, 0, w, h, "#fffef8"); T(g, "宏達安全器材行　出貨單", w / 2, h * .11, h * .1, "#3a3f4e", { b: 800 }); rows(g, ["2025/06/12", "安全網（12F–15F）", "簽收：黎國偉"], w * .1, h * .32, h * .19, h * .12, "#23283a"); g.strokeStyle = "#5a6a8a"; g.lineWidth = h * .01; g.strokeRect(w * .05, h * .21, w * .9, h * .62); T(g, "表單版本 2026.04", w * .7, h * .92, h * .07, "#8a8f9a"); };

  room("hshop", (k, ph) => {
    const WL = "#cdd6dc", OG = "#f0903a", DK = "#6a727c"; k.room({ h: 58, wall: { c: WL, base: DK, crown: "#aab4bc", dado: { h: 14, c: "#e6b27a", kind: "paint", rail: OG } }, floor: { kind: "tile", c: "#b9bfc3", c2: "#aeb5ba", size: 24 }, gap: [[112, 144]], lip: DK });
    k.use("plain"); k.box(94, 40, 1, 78, 13, 1.8, k.c("#2f5f96"), { r: k.v(1, .4) }); k.pic(94, 40.8, 2, 75, 11.4, LINES("#2f5f96", [["宏達安全器材行", 1, "#ffd84a"]])); k.at(31, 20, 1, 0, () => F.poster(k, { w: 22, h: 26, draw: JUN25 })); k.mark("d6_cal2", 31, 39, 4);
    // 桌子：抽屜拉開一點，出貨單露出來；電話、計算機、印表機
    k.put("desk", 75, 31, { w: 72, d: 21, h: Y1, c: "#9a8a72", l: "side", r: "legs" }); k.at(91, 11, 45.4, 0, () => { k.use("wood"); k.box(0, 0, 0, 22, 5.6, 9, k.c("#a89880"), { r: .5 }); k.use("plain"); k.box(0, 5.5, -.4, 19.6, .3, 6.8, k.c("#6a5c48"), { r: .1, seg: 1 }); k.use("wood"); k.box(0, -.2, 4.8, 23, 6.6, 1.2, k.c("#b0a088"), { r: .5 }); k.ball(0, 3, 5.9, 1.2, 1, .8, "steel", { a: 12, b: 8 }); k.tilt(-1, 6.2, .2, -3, 7, 0, () => { k.use("plain"); k.box(0, 0, 0, 13.4, .24, 7.7, "#fffef8", { r: .05, seg: 1 }); k.pic(0, .27, 0, 13.2, 7.5, SLIP, { lay: 1, k: 16 }); }); }); k.mark("o6_fakeslip", 91, 22, 48);
    k.put("printer", 53, 30, { y: Y1, s: .8 }).put("phone", 74, 30, { y: Y1, c: "#d8d2c4" }).put("cup", 101, 28, { y: Y1, c: "#f0903a" }).put("office", 84, 11.5, { c: "#4a4f58", c2: "#7a828c", ry: 4 });
    // 所謂的倉庫：幾箱積了灰的安全帽和三角錐，架子是空的
    plate(k, 203, 42, 1, "倉　庫", 34, 9, "#fff6d8", "#8a5a1a"); k.put("rack", 203, 9, { w: 88, d: 13, h: 38, n: 3, c: "#8a949e", b: "#a9b2ba", fill: () => {} }); const dust = (g, w, h) => { g.clearRect(0, 0, w, h); let q = 7; const rnd = () => (q = (q * 73 + 41) % 997) / 997; RR(g, w * .07, h * .08, w * .86, h * .84, h * .14, "rgba(214,209,199,.78)"); for (let i = 0; i < 150; i++) O(g, rnd() * w, rnd() * h, h * (.012 + rnd() * .035), ["rgba(214,209,199,.8)", "rgba(240,237,230,.7)", "rgba(168,162,150,.55)"][i % 3]); };
    [[176, 34, "安全帽", 0, 4], [198, 33, "安全帽", 0, -3], [187, 32, "三角錐", 13, 2], [222, 34, "三角錐", 0, 5]].forEach(([x, z, t, y, a]) => k.at(x, y, z, a, () => { k.use("rough"); k.box(0, 0, 0, 20, 13, 16, k.c("#c9a274"), { r: .5 }); k.box(0, 0, 0, 3.4, 13.1, 16.1, k.c("#ddc49a"), { r: .2, seg: 1 }); k.pic(0, 3.4, 8.2, 15, 6, LINES("#f4d25a", [[t, 1, "#3a3230"]])); k.pic(0, 13.14, 0, 19.4, 15.4, dust, { lay: 1, cut: 1 }); })); k.put("cone", 243, 33).put("cone", 243, 33, { y: 3 }).put("cone", 243, 33, { y: 6 }); k.mark("o6_warehouse", 200, 33, 38);
    // 牆上掛的樣品
    k.put("hardhat", 146, 4, { y: 26, c: "#ffc928", s: .8 }); k.use("wood"); k.box(146, 25, 4.4, 20, 1.2, 10, k.c("#a9b2ba"), { r: .4 }); k.put("plant", 14, 66, { size: .8, pot: OG, kind: "snake" }).put("stool", 128, 24, { h: 11, c: OG });
    ceil(k, 84, 40, .9, "#f8f6ee"); ceil(k, 200, 40, .75, "#f0ecdc");
    return { ...SKY3.inside(ph), view: 256, poses: [{ at: [118, 94], x: 84, z: 14.5, up: k.v(1.6, .5), head: 6, as: "sitHands" }] };
  }, "hongda");

  // 和解書
  const PACT = (g, w, h) => { R(g, 0, 0, w, h, "#fffef8"); T(g, "和 解 書", w / 2, h * .1, h * .11, "#23283a", { b: 900 }); T(g, "2025 年 9 月 5 日", w * .7, h * .21, h * .055, "#5a6070"); for (let i = 0; i < 5; i++) R(g, w * .1, h * (.3 + i * .07), w * (.8 - (i % 3) * .1), h * .02, "#b0b6c0"); R(g, w * .08, h * .655, w * .84, h * .09, "#fff0a8"); T(g, "第五條　不得對外揭露", w / 2, h * .7, h * .062, "#c0281e", { b: 800 }); T(g, "黎國偉", w * .72, h * .88, h * .1, "#2f4fb0", { b: 700 }); };

  room("mroom", (k, ph) => {
    const RD = "#8a2f26", BR = "#8a5f3e"; k.room({ h: 62, wall: { c: "#f0d0c4", base: BR, crown: "#dbb6a8" }, floor: { kind: "terrazzo", c: "#cfc6b4", size: 42, strip: "#b8a888" }, gap: [[220, 252]], lip: BR });
    // 神明桌：阿忠的照片、黃色安全帽、香、一小碗羊肉爐
    k.use("wood"); k.box(65, 18, 5, 76, 3, 11, k.c(RD), { r: k.v(1.2, .5) }); k.box(65, 12.6, 9.4, 70, 5.6, 1.4, k.c(RD, .1), { r: .5 }); [-34, 34].forEach(x => k.box(65 + x, 0, 5, 3.6, 18.4, 8, k.c(RD, -.06), { r: .6 })); k.use("gold"); [-20, 0, 20].forEach(x => k.ball(65 + x, 15.4, 10.4, 2.6, 1.6, .5, "gold", { a: 14, b: 8, mat: "gold" })); k.use("plain"); k.box(65, 23, .8, 58, 34, 1.2, k.c("#c8463a"), { r: k.v(1, .4) }); k.at(65, 25, 1.6, 0, () => F.frame(k, { w: 25, h: 29, c: "gold", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#cfe6ee", "#e9f2e0"]); bust(g, w * .5, h * .58, h * .25, ZHONG); } }));
    k.put("hardhat", 41, 5.4, { y: 21, c: "#ffc928", s: .92, ry: 14 }).put("censer", 65, 6.4, { y: 21, s: .72 }); [[53, 5], [77, 5]].forEach(([x, z]) => k.put("redLamp", x, z, { y: 21, s: .7 })); k.put("vase", 96, 5, { y: 21, c: "#ffffff", h: 7, f: ["#ffffff", "#fff2b0"], s: .8 }); k.put("bowl", 86, 6.6, { y: 21, r: 3.6, c: "#f4f1ea", fill: "#a8582f" }); [[-1, .4, "#8a4a2c"], [1.2, -.6, "#9a5634"], [.4, 1.3, "#7fae4a"]].forEach(([x, z, c]) => k.ball(86 + x, 24, 6.6 + z, 1, .6, .9, k.c(c), { a: 10, b: 7 })); [0, 1, 2].forEach(i => { const g = k.part(85 + i, 25.6, 6, () => k.ball(0, 0, 0, .8, 1.1, .5, "#ffffff", { a: 10, b: 8, mat: "glass" }), { cast: false }); k.tick(t => { const u = (t * .4 + i / 3) % 1; g.position.y = u * 7; g.position.x = Math.sin(u * 7 + i) * .8; g.scale.setScalar(.5 + u); g.visible = u < .82; }); });
    k.mark("o6_altar", 65, 50, 4); k.mark("d6_bowl", 87, 30, 9);
    // 女兒畫的長頸鹿，每一隻都戴著黃色安全帽
    for (let i = 0; i < 8; i++) k.at(168 + (i % 4) * 25.4 + (i > 3 ? 3 : 0), i > 3 ? 15.4 : 35.6, .6, 0, () => k.tilt(0, 0, 0, 0, 0, [-3, 2, -1.5, 3, 2.4, -2, 3, -2.6][i], () => { k.use("plain"); k.box(0, 0, 0, 22, 18.4, .4, "#ffffff", { r: .1, seg: 1 }); k.pic(0, .5, .25, 21, 17.4, ART2D.giraffe(i)); k.ball(0, 17.4, .5, .9, .9, .5, k.c(["#e0503f", "#4f9ad0", "#3f9a5a"][i % 3]), { a: 9, b: 7 }); })); k.mark("o6_draw", 208, 45, 3);
    // 矮桌：和解書；第二天在摺紙蓮花、第三天在裝便當
    k.put("table", 112, 41, { w: 86, d: 23, h: 16.4, c: "#a8764a" }); sheet(k, 86, 16.4, 42, -6, 13, 17, PACT); k.mark("ev_settle", 86, 23, 44); if (ph === 1){ [[106, 38, 4, "#f7c64a"], [117, 44, 4, "#f2a0b8"], [128, 37, 4, "#f7c64a"]].forEach(([x, z, r, c]) => k.at(x, 16.4, z, x, () => F.lotus(k, { r, c }))); [0, 1, 2].forEach(i => sheet(k, 143, 16.4 + i * .26, 41, i * 9 - 8, 10, 10, (g, w, h) => { R(g, 0, 0, w, h, "#f4c84a"); R(g, w * .2, h * .2, w * .6, h * .6, "#d8542f"); })); } else { k.put("ricecooker", 116, 38, { y: 16.4, c: "#d8705a", s: .85 }); k.at(140, 16.4, 42, 6, () => { k.use("plain"); k.box(0, 0, 0, 16, 5, 10.6, k.c("#4f9ad0"), { r: 1.2 }); k.box(0, 4.7, 0, 14, .5, 8.8, "#ffffff", { r: .5 }); k.ball(-3.4, 5, 0, 3.2, 1.1, 3.6, "#fffdf6", { a: 16, b: 9 }); k.ball(3.2, 5, 1.8, 2.6, .9, 1.7, k.c("#7fae4a"), { a: 14, b: 8 }); k.ball(3.2, 5, -2, 2.4, .9, 1.6, k.c("#f0b84a"), { a: 14, b: 8 }); }); k.at(152, 16.4, 34, -20, () => { k.use("plain"); k.box(0, 0, 0, 16, 1.6, 10.6, k.c("#6fb0e0"), { r: .7 }); }); }
    k.put("chair", 57, 42, { c: "#a8764a", seat: "#e09a8a", ry: 56 }).put("stool", 114, 62, { h: 10, c: "#e8b84a" }); 
    // 門邊：粉紅色的書包、小拖鞋；靠牆的矮櫃
    k.put("backpack", 203, 66, { c: "#ef7fa4", ry: -12 }).put("shoes", 238, 74, { c: "#4f9ad0", sole: "#dff0fa", s: .78 }).put("shoes", 226, 75, { c: "#a86a4a", s: .95 }); doormat(k, 236, 62, 30, 12, "#c88a6a"); k.put("shelf", 258, 40, { w: 34, d: 11, h: 26, n: 2, c: "#b8895c", ry: -90, fill: (k, w, h, i) => { ["#e0503f", "#4f9ad0", "#f0c23a", "#3f9a5a", "#ef7fa4"].forEach((c, j) => k.box(-w / 2 + 3.4 + j * 3.4, 0, 0, 2.8, h * (.66 + (j % 3) * .1), 7, k.c(c), { r: .3, seg: 1 })); k.ball(w / 2 - 6, 3.2, .6, 3.4, 3.2, 3.2, k.c(i ? "#e8b84a" : "#8fc4e0"), { a: 16, b: 11 }); } });
    ceil(k, 110, 40, .95, "#ffeed4"); ceil(k, 210, 40, .8, "#ffeed4");
    return { ...SKY3.lit(ph, "warm"), view: 256, poses: [{ at: [60, 102], x: 59, z: 44, up: k.v(1.6, .5), head: 32, as: "sitLotus" }, { at: [162, 100], x: 164, z: 42, head: -44, as: "reach" }] };
  }, "meihome");
})();
