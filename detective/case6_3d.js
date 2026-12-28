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
})();
