/* =========================================================
   第 21 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case21_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 帳篷、營火、步道、岩石、雜貨店的東西在 style3d/trail3.js；霧是 k.fog 加上房間回傳的 fog
   ========================================================= */
(() => {
  const EP21 = typeof CASES !== "undefined" && CASES.find(c => c.id === "eaglecliff");
  if (!EP21 || !EP21.world || !EP21.world.mountain || !EP21.world.mountain.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, RR, T, O, L, P, V: grad, bust } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1];
  const { ceil, C3, sheet, rows, scrib, got } = NOTE3, room = NOTE3.room("eaglecliff");
  const lookOf = id => EP21.suspects.find(q => q.id === id).look, W = EP21.looks;

  /* ---------- 人物：登山社的人都穿機能外套；社長戴 GPS 運動手錶，趙思妤戴爸爸的舊手錶；搜救隊員身上有反光條、背後印著字、戴頭燈 ---------- */
  LOOK3.tailor(EP21, { guanyu: "zip", zhaosi: "zip", yutong: "zip", gyC: "zip", zsC: "zip", ytC: "zip", ziC: "zip", father: "open" });
  [lookOf("guanyu"), W.gyC].forEach(q => { q.d3 = { watch: "=#ff7a2a", coat: "=#343a4e", collar: "=#e8433c" }; }); [lookOf("zhaosi"), W.zsC].forEach(q => { q.d3 = { watch: "=#9a6a44", coat: "=#3f8f62" }; });
  [lookOf("yutong"), W.ytC].forEach(q => { q.d3 = { coat: "=#c04a84" }; }); [lookOf("zhiming"), W.zmC].forEach(q => { q.d3 = { top: "=#2f9fa8" }; });
  [lookOf("zhang"), W.zhC].forEach(q => { q.d3 = { band: "both", print: "山區搜救", headlamp: "on" }; }); W.ziC.d3 = { hat3: "", headlamp: "off", coat: "=#ff8a30" };

  /* ---------- 小工具 ---------- */
  const Y1 = 17.5, sitz = k => k.id === "paper" ? 7 : 0;
  const cut = f => (g, w, h) => { g.clearRect(0, 0, w, h); f(g, w, h); };
  const show = (g, f) => k => k.tick((t, o) => { g.visible = !!f(o); });
  // 你正在看某一樣東西的時候慢慢打開；看過以後就一直開著（id）
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const opened = (k, id, act, x, y, d) => { const f = doing(k, act, x, y, d); let v = got(id) ? 1 : 0, last = 0; return t => { const u = f(t); if (got(id)) v += (1 - v) * Math.min(1, Math.max(0, t - last) * 5); last = t; return Math.max(u, v); }; };

  /* =========================================================
     鷹嘴崖步道：營地 → 往廁所的步道 → 鷹嘴彎道 → 崖下
     第一段是凌晨，大霧；第二段是下午，霧散了。片段、重現用 opt：fog 起霧了沒
     ========================================================= */
  const DAY = "day", FOGC = k => ({ toy: "#8e9ecb", film: "#74849f", comic: "#8698cf", block: "#8f9fc8", paper: "#a0aed2" })[k.id];
  // 這時候的天色：n 晚上、fog 有沒有霧
  const when = (k, ph) => { const n = k.o.clip ? 1 : ph === 0; return { n: !!n, fog: k.o.clip ? !!k.o.fog : !!n, sky: n ? "night" : DAY }; };
  const air = (k, q) => q.fog ? { night: () => true, nightL: { key: "#d6e0ff", k: k.v(.62, .7, .7), sky: "#b4c4f0", land: "#69759c", h: k.v(.86, .9, .9), env: .5 }, fog: { c: FOGC(k), n: -70, f: 250 } } : q.n ? { night: () => true, nightL: SKY3.light("night").nightL } : { night: () => false, dayL: SKY3.light(DAY).dayL };
  const misty = (k, o) => { const c = mix(FOGC(k), "#ffffff", k.v(.46, .4, .5)); k.fog({ c, n: 26, ...o }); k.fog({ c: mix(c, FOGC(k), .4), z0: -64, z1: 6, y: [26, 96], w: [90, 170], n: 20, a: 1.15, v: 3, seed: 31 }); };
  // 遠遠的樹林（一層一層淡下去）
  const WOODS = q => (g, w, h) => { const n = q.n, far = n ? "#3a4d74" : "#a9d3d6", near = n ? "#24375a" : "#4f9a72", R0 = K.rng(9); grad(g, 0, 0, w, h, n ? ["#2a3c66", "#4a5e8c", "#5a6c94"] : ["#8fd0f0", "#c8e8f4", "#e4f4f2"]); for (let j = 0; j < 4; j++){ const u = j / 3, c = mix(far, near, u), H = h * (.34 + u * .22); for (let i = 0; i < 46; i++){ const x = (i + R0()) / 46 * w, e = H * (.7 + R0() * .5), y = h * (.72 + u * .3), s = e * .19; P(g, [[x - s, y], [x, y - e], [x + s, y]], c); P(g, [[x - s * .8, y - e * .34], [x, y - e * 1.02], [x + s * .8, y - e * .34]], mix(c, "#ffffff", .05)); } R(g, 0, h * (.72 + u * .3) - 1, w, h, c); } };
  // 一片杉林：範圍裡種 n 棵，彼此隔開；skip(x, z)＝這裡不種
  const forest = (k, { x0 = -96, x1 = k.w + 96, z0 = -62, z1 = -8, n = 24, gap = 20, seed = 3, skip, h = 122 }) => { const q = K.rng(seed), at = []; for (let t = 0; at.length < n && t < n * 40; t++){ const x = x0 + q() * (x1 - x0), z = z0 + q() * (z1 - z0); if (skip && skip(x, z) || at.some(([a, b]) => Math.hypot(a - x, (b - z) * 1.3) < gap)) continue; at.push([x, z]); } at.forEach(([x, z], i) => k.put("cedar", x, z, { h: h * (.84 + q() * .34), r: 17 + q() * 7, t: 3 + q() * 1.2, seed: i + seed, c: [C3("#3f9465", "#4b9870", "#2f7a50"), C3("#4a9c5e", "#569f69", "#38824a"), C3("#38877a", "#458c80", "#2a6e60")][i % 3] })); };
  // 地上的一片（泥土、步道）：pts＝[[x, z]…]，邊緣是圓順的
  const patch = (k, pts, c, y = .05) => k.tilt(0, y, 0, 0, -90, 0, () => k.plate(0, 0, 0, pts.map(([x, z]) => [x, -z]), .3, k.c(c), { smooth: .5, bev: 0 }));
  const DIRT = { ...C3("#b08a66", "#b28f6e", "#86684a", "#a5805c"), block: "=#c08e62" }, MUD = { ...C3("#8a6449", "#8f6c52", "#64482f", "#7d5a40"), block: "=#8f6547" }, GRASS = C3("#7cc06a", "#86c276", "#5a9a50", "#74b862");
  // 落葉和小石子
  const litter = (k, { x0, x1, z0, z1, n = 60, seed = 4, skip }) => { const q = K.rng(seed), L0 = ["#d98a3c", "#b8642e", "#e0b04a", "#8fae4c"]; for (let i = 0; i < n; i++){ const x = x0 + q() * (x1 - x0), z = z0 + q() * (z1 - z0), a = q() * 360, s = .8 + q() * .6; if (skip && skip(x, z)) continue; if (i % 7 === 0){ k.use("rough"); k.ball(x, .3, z, 1.5 * s, .9 * s, 1.2 * s, k.c(C3("#a3aab4", "#a9aeb6", "#8b9098"), (i % 3 - 1) * .08), { a: 9, b: 6 }); } else { k.use("noline"); k.at(x, .42, z, a, () => k.pad(0, 0, 0, 3 * s, .3, 1.5 * s, k.c(L0[i % 4]), { e1: .9, e2: 1, a: 8, b: 4 })); } } };
  const land = (k, q, o) => { const { x1 = k.w + 150, z1 = 200 } = o || {}; k.outdoor({ h: 66, far: WOODS(q), fz: -72, fy: 0, fh: 150, out: 120 }); k.tall(() => k.pic(k.w / 2, 149.6, -72, k.w + 330, 190, (g, w, h) => grad(g, 0, 0, w, h, q.n ? ["#1a2850", "#2a3c66"] : ["#4fb4f0", "#8fd0f0"]), { far: true, k: 2 })); k.floor({ kind: "grass", c: GRASS, x0: -130, x1, z0: -76, z1, slab: 0 }); };
  const ferns = (k, list) => list.forEach(([x, z, r = 9], i) => k.put("fern", x, z, { r, seed: i + 3 }));

  /* ---------- 營地：六頂帳篷、火堆、兩張摺疊椅、營燈、樹樁上的守夜表、垃圾袋、排著鐵杯的石頭 ---------- */
  // 守夜表
  const WATCHLOG = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); T(g, "守夜表", w / 2, h * .1, h * .1, "#2b3150", { b: 1 }); [["21:00", "冠宇 志明"], ["22:30", "阿哲 小美"], ["23:30", "思妤 雨彤"], ["01:00", "子安 阿凱"]].forEach(([t, n], i) => { const y = h * (.24 + i * .135); T(g, t, w * .24, y, h * .082, "#4a5472"); T(g, n, w * .68, y, h * .082, "#2456a8", { b: 1 }); L(g, [[w * .06, y + h * .064], [w * .94, y + h * .064]], "#d6d2c4", h * .008); }); T(g, "火不要熄！", w * .5, h * .81, h * .085, "#d0342e", { b: 1 }); T(g, "霧來了多加柴", w * .5, h * .92, h * .075, "#d0342e"); };
  const FIRE = [134, 58], SEATL = [110, 74], SEATR = [160, 72];
  room("mountain", "camp", (k, ph) => {
    const CLIP = k.o.clip, q = when(k, ph), { n } = q; land(k, q);
    patch(k, [[-24, 86], [6, 60], [10, 26], [40, 2], [100, -8], [180, -8], [250, 0], [292, 22], [330, 38], [330, 84], [286, 84], [262, 98], [200, 108], [110, 112], [40, 108], [0, 104]], DIRT); patch(k, [[104, 44], [134, 36], [166, 44], [176, 66], [160, 88], [130, 92], [104, 82], [96, 62]], "=" + k.c(DIRT, -.12), .22);
    forest(k, { n: 22, z1: -14 }); [[-34, 40], [-48, 88], [326, 6], [340, 102]].forEach(([x, z], i) => k.put("cedar", x, z, { seed: 40 + i, h: 112 + i * 6 })); litter(k, { x0: 6, x1: 282, z0: 24, z1: 106, n: 62, skip: (x, z) => Math.hypot(x - FIRE[0], z - FIRE[1]) < 20 });
    ferns(k, [[8, 8, 11], [16, 22, 8], [282, 14, 10], [4, 96, 9], [274, 6, 8], [70, -6, 9]]); k.near(() => { ferns(k, [[34, 118, 11], [150, 122, 12], [262, 118, 11]]); k.put("bamboograss", 92, 120, { w: 46 }).put("bamboograss", 214, 121, { w: 40, seed: 5 }); });
    // 黃志明和鄭子安的橘色帳篷：左邊一個睡袋還有人睡過的樣子，右邊的是空的；角落放著背包
    const LIT = CLIP ? o => o.lampIn : null; k.at(47, 0, 20, 4, () => { k.put("tent", 0, 0, { open: 1, w: 52, h: 37, d: 36, lit: LIT }); k.at(-11, .8, -1, 3, () => F.sleepbag(k, { l: 29, w: 15, c: C3("#58a86a", "#64ab75", "#428c52") })); k.at(6, .8, -3, -3, () => F.sleepbag(k, { l: 27, w: 14, c: C3("#8a78c8", "#9080c4", "#705cb0") })); k.at(16.5, .8, 11, -14, () => F.hikepack(k, { open: 1, cable: 1, h: 24 })); }); k.mark("o21_pack", 63, 19, 36);
    k.put("hikeboots", 30, 46, { gone: 13 }); k.mark("d21_boots", 31, 7, 48); if (CLIP) show(k.part(47, 29, 32, () => { k.use("thin"); k.rod([0, 3, 0], [0, 6.6, 0], .3, "=#262a36"); k.at(0, -3, 0, 0, () => F.headlight3(k, { on: 1 }), .9); }, { cast: false }), o => o.lampIn)(k); if (CLIP) k.light(47, 20, 26, { c: "#ffd890", s: 60, a: .3, k: .5, on: o => !!o.lampIn });
    // 後面三頂小帳篷（門拉上了），旁邊靠著大家的背包
    [[99, 4, "#6fc06a", -3], [140, 1, "#f2e6cc", 2], [181, 4, "#b79ae0", 4]].forEach(([x, z, c, ry]) => k.put("tent", x, z, { ry, w: 34, h: 28, d: 24, c: k.id === "film" || k.id === "block" ? { "#6fc06a": "=#58a24e", "#f2e6cc": "=#e2d2b0", "#b79ae0": "=#9a7cc8" }[c] : "=" + c })); k.at(119.5, 0, 14, -10, () => F.hikepack(k, { h: 21, c: C3("#ec6a4a", "#e27254", "#cc4a2c") })); k.at(161, 0, 14, 12, () => F.hikepack(k, { h: 22, c: C3("#4fb89a", "#5cb89e", "#369278") }));
    // 營燈、柴堆
    k.at(198, 0, 30, 0, () => F.polelamp(k, { h: 44, on: () => n, t: ["社產", "用完請充電"] })); k.mark("d21_lantern", 206, 37, 32); k.put("woodpile", 156, 32, { ry: 6 });
    // 社長的藍色帳篷：門簾捲起來，正對著火堆；紅色的睡袋揉成一團（重現：他睡在裡面）
    k.at(242, 0, 28, -32, () => { k.put("tent", 0, 0, { open: 1, w: 50, h: 37, d: 32, c: C3("#3f8ae8", "#5292e0", "#2f74d0") }); if (!CLIP) k.at(-6, .9, 5, 20, () => F.sleepbag(k, { mess: 1 })); else k.at(-5, .9, -2, 6, () => F.sleepbag(k, { l: 30, w: 17, full: 1 })); k.at(15, .8, 6, 24, () => F.hikepack(k, { h: 22, c: C3("#454f6a", "#4e5872", "#303a54") })); }); k.mark("o21_redbag", 233, 12, 34);
    if (!CLIP) k.put("campstool", 254, 74, { ry: -40 });
    // 火堆：凌晨只剩一點紅色的炭，下午是冷的灰
    k.put("campfire", FIRE[0], FIRE[1], { r: 11, heat: () => n ? 1 : 0, flame: o => CLIP ? o.flame ?? .9 : 0, light: { k: CLIP ? .8 : .5, s: CLIP ? 84 : 52, a: CLIP ? .36 : .28 } }); k.mark("o21_fire", FIRE[0], 9, FIRE[1] + 2);
    // 兩張摺疊椅對著火堆，右邊那張搭著毯子；排著鐵杯的石頭、燻黑的水壺
    k.put("campchair", ...SEATL, { ry: 66 }).put("campchair", ...SEATR, { ry: -66, blanket: 1, c: C3("#58a86a", "#64ab75", "#428c52") });
    k.put("cupstone", 82, 58, { ry: 6 }); k.at(62, 0, 54, 10, () => { k.use("rough"); k.box(0, 0, 0, 11, 5, 10, k.c(C3("#a3aab4", "#a9aeb6", "#8b9098")), { r: k.v(1.8, .8) }); k.at(0, 5, 0, 0, () => F.sootkettle(k, {})); }); k.mark("d21_kettle", 80, 14, 58);
    // 樹樁上的守夜表、垃圾袋（最上面一張黃色的電池包裝紙）
    k.put("stump", 186, 82); k.tilt(186, 13.4, 82.5, -8, 0, 0, () => k.tilt(0, 0, 0, 0, 14, 0, () => F.clipboard(k, { w: 12, d: 15, draw: WATCHLOG, c: "#a4683f" }))); k.mark("o21_watchlog", 186, 17, 82);
    k.put("trashbag", 213, 88, { r: 7.4, c: "#454b5e", peek: k => { k.use("plain"); k.tilt(3.4, 0, 2.4, 20, -30, 14, () => { k.box(0, 0, 0, 6, 6.4, .3, "=#ffd23c", { r: .1, seg: 1 }); k.pic(0, 0, .2, 6, 6.4, F.PACK3.gold(4), { air: true, k: 9 }); }); } }); k.mark("d21_trash", 215, 17, 90);
    if (q.fog) misty(k, { seed: CLIP ? 5 : 7, n: CLIP ? 22 : 28 });
    return { ...air(k, q), up: 18, edge: k.d + 24,
      poses: CLIP ? [] : [{ at: [112, 116], act: "sit", x: SEATL[0] + 1, z: SEATL[1] + sitz(k) * .5, up: k.v(.6, 0), head: 46 }, { at: [172, 108], act: "cry", as: "sitCry", x: SEATR[0] - 1, z: SEATR[1] + sitz(k) * .5, up: k.v(.6, 0), head: -40 }, { at: [238, 114], act: "sit", x: 254, z: 74 + sitz(k), up: k.v(0, -1.4), head: -46 }],
      stand: { d21_kettle: [84, 124] } };
  });

  /* ---------- 往廁所的步道：樹根、原木台階、路標、樹幹上只剩一片的反光片、畫著白箭頭的石頭 ---------- */
  room("mountain", "trail", (k, ph) => {
    const CLIP = k.o.clip, q = when(k, ph); land(k, q); patch(k, [[-60, 40], [10, 37], [70, 40], [140, 35], [210, 39], [290, 36], [360, 40], [360, 76], [290, 74], [220, 77], [140, 73], [70, 77], [10, 74], [-60, 78]], DIRT);
    forest(k, { n: 22, z1: -2, seed: 8 }); [[20, 21, 2], [72, 18, 5], [168, 22, 7], [231, 19, 11], [276, 15, 13], [-34, 92, 17], [324, 94, 19]].forEach(([x, z, seed]) => k.put("cedar", x, z, { seed, h: 116 + seed, t: 3.6 })); litter(k, { x0: 0, x1: 288, z0: 38, z1: 90, n: 56, seed: 6 });
    // 反光片：本來每棵樹都有，現在只剩這一片，其他的只剩釘子
    k.use("plain"); k.box(168, 16, 26, 4.2, 3.2, .8, "=#f0453c", { r: .3, seg: 1 }); k.box(168, 12.6, 26, 4.2, 3.2, .8, "=#fbfaf5", { r: .3, seg: 1 }); k.mark("d21_reflector", 168, 17, 27); k.use("metal"); [[20, 24.6], [72, 21.6], [231, 22.6], [276, 18.6]].forEach(([x, z]) => k.rod([x, 16, z], [x, 16, z + 1.6], .45, "=#c9d2dc"));
    k.put("trailsign", 122, 30, { ry: 4 }); k.mark("o21_sign", 126, 30, 34);
    k.put("roots", 0, 0, { r: 1.7, list: [[[88, 30], [84, 44], [92, 58], [86, 80]], [[106, 28], [112, 42], [104, 56], [112, 70], [108, 84]], [[134, 30], [128, 46], [138, 58], [130, 82]]] }); k.mark("o21_photo_spot", 108, 5, 56);
    [196, 208, 220, 232].forEach((x, i) => k.put("logstep", x, 56, { d: 36, seed: i + 5, r: 1.9 })); k.mark("d21_steps", 214, 5, 58);
    k.put("mossrock", 60, 82, { w: 26, h: 12, d: 13, arrow: 1 }); k.mark("d21_mossrock", 60, 14, 84);
    ferns(k, [[42, 26, 11], [96, 20, 10], [148, 20, 9], [196, 22, 11], [252, 26, 10], [8, 30, 9], [34, 88, 9], [150, 92, 10], [188, 94, 9], [262, 90, 11]]); k.put("bush", 286, 24, { w: 24, c: "#5f9a50" }); k.near(() => { ferns(k, [[16, 108, 12], [120, 112, 12], [236, 110, 13]]); k.put("bamboograss", 70, 112, { w: 48 }).put("bamboograss", 184, 113, { w: 50, seed: 5 }); });
    if (q.fog) misty(k, { seed: 12, n: 30 }); return { ...air(k, q), up: 16, edge: k.d + 24 };
  });

  /* ---------- 鷹嘴彎道：步道在這裡往左彎進樹林（遠處是廁所）；再往前就是那塊伸出去的大石頭 ---------- */
  // 崖外面：很深的山谷（下午看得到一層一層的山和樹頂，凌晨只有一片白）
  const VALLEY = q => (g, w, h) => { const n = q.n, R0 = K.rng(14), far = n ? "#24375a" : "#4f9a72", near = n ? "#1b2c4c" : "#3f8a60", row = 46; grad(g, 0, 0, w, h, [far, near]); for (let j = 0; j < row; j++){ const u = j / (row - 1), y = h * (.012 + u * .99), s = h * (.012 + u * .022), m = Math.ceil(w / s / 1.5); for (let i = 0; i < m; i++){ const x = (i + R0() * .8) / m * w, c = mix(mix(far, near, u), R0() < .5 ? "#ffffff" : "#0f3a2c", R0() * .13), v = y + (R0() - .5) * s; if (Math.abs(x - w * (.62 - u * .3 + Math.sin(u * 7) * .03)) < w * (.006 + u * .012)) continue; O(g, x, v, s, mix(c, "#0f3a2c", .22), s * .86); O(g, x - s * .12, v - s * .18, s * .8, c, s * .62); O(g, x - s * .3, v - s * .36, s * .36, mix(c, "#ffffff", .16), s * .24); } } };
  // 倒在泥巴裡的舊繩子：白白灰灰，長了一點青苔
  const OLDROPE = [[185, 1.2, 53], [190, 1.3, 47.6], [197, 1.3, 47], [203, 4.6, 51], [209, 4.7, 56], [216, 4.7, 53.4], [222, 4.7, 47.6], [230, 4.7, 47.4]];
  const ROCK = [[202, 45], [218, 40], [236, 41], [250, 46], [259, 52], [252, 57], [251, 63], [262, 68], [256, 77], [240, 83], [220, 83], [202, 80]], NOTCH = [[259, 52], [252, 57], [251, 63], [262, 68], [266, 60]], MOSSY = [[207, 48], [220, 43.4], [236, 44.4], [248, 49], [253, 53], [247, 58], [246, 64], [253, 68.6], [250, 75], [238, 79.6], [221, 79.6], [206, 76]];
  const footprint = (k, x, y, z, ry, s = 1) => k.pic(x, y, z, 5.2 * s, 3 * s, cut((g, w, h) => { const c = "rgba(66,42,26,.9)"; O(g, w * .66, h * .5, w * .3, c, h * .42); O(g, w * .24, h * .5, w * .16, c, h * .3); for (let i = 0; i < 3; i++) R(g, w * (.5 + i * .13), h * .18, w * .035, h * .64, "rgba(170,128,96,.8)"); }), { lay: 1, cut: 1, air: true, k: 7, rz: ry });
  room("mountain", "cliff", (k, ph) => {
    const CLIP = k.o.clip, q = when(k, ph), { n } = q, ST = C3("#a7adb6", "#adb2b9", "#8f949b", "#a5a6ad"), EDGE = [[226, -90], [231, -50], [227, -20], [232, 10], [226, 34], [234, 62], [227, 90], [232, 116], [226, 150], [231, 200]];
    k.outdoor({ h: 66, far: WOODS(q), fz: -72, fy: 0, fh: 150, out: 120 }); k.tall(() => k.pic(k.w / 2, 149.6, -72, k.w + 330, 190, (g, w, h) => grad(g, 0, 0, w, h, n ? ["#1a2850", "#2a3c66"] : ["#4fb4f0", "#8fd0f0"]), { far: true, k: 2 }));
    k.floor({ kind: "grass", c: GRASS, x0: -130, x1: 224, z0: -76, z1: 200, slab: 0, holes: [[156, 92, 190, 200]] });
    // 崖邊一層一層的岩石；外面是山谷
    k.put("strata", 0, 0, { pts: [[196, -90], ...EDGE, [196, 200]], h: 96, n: 7, c: ST, taper: i => [1, -i * 1.4 + (i % 2) * 2.4, 0], seed: 12 }); patch(k, [[190, -90], [214, -90], [219, -40], [216, 0], [219, 40], [214, 90], [219, 130], [215, 200], [190, 200]], "=" + k.c(GRASS, -.06), -.12); k.pic(420, -120, 40, 440, 420, VALLEY(q), { lay: 1, far: true, k: 1.4 }); k.pic(420, -124, -169, 440, 164, WOODS(q), { far: true, k: 1.4 });
    // 步道和泥巴
    patch(k, [[-60, 54], [10, 51], [52, 52], [63, 42], [64, 16], [60, -20], [70, -74], [96, -74], [92, -20], [98, 14], [100, 38], [116, 50], [142, 52], [152, 60], [152, 76], [140, 84], [80, 85], [10, 84], [-60, 86]], DIRT); patch(k, [[140, 54], [166, 50], [196, 46], [214, 50], [214, 80], [190, 82], [160, 82], [142, 80]], MUD, .1);
    forest(k, { n: 20, x1: 206, z1: -6, seed: 21, skip: (x, z) => x > 54 && x < 106 || x > 20 && x < 70 && z > -44 }); [[22, 26, 3], [128, 20, 7], [-36, 30, 9], [-46, 104, 12], [188, 6, 16]].forEach(([x, z, seed]) => k.put("cedar", x, z, { seed, h: 112 + seed })); litter(k, { x0: 4, x1: 210, z0: 40, z1: 88, n: 44, seed: 9, skip: (x, z) => x > 146 && z > 56 && z < 76 });
    // 遠處樹林裡的廁所、往樹林裡彎的步道
    k.put("outhouse", 42, -20, { ry: 10 }); k.mark("d21_toilet", 46, 22, -7).mark("d21_bend", 80, 4, 12);
    // 還站著的木樁（藍色的繩子綁得很緊）、兩根歪倒的木樁、掉在泥巴裡的繩子
    k.put("fencepost", 178, 56, { rope: 1, h: 24 }); k.use("fabric"); k.tube([[180, 20, 56.6], [184, 15, 57.4], [185.4, 8, 57], [184.6, 3.4, 56.4]], .62, C3("#3f8fe0", "#5494d8", "#2f74c8")); k.mark("d21_post", 178, 26, 57);
    k.tilt(200, 1.2, 60, 14, 0, -84, () => F.fencepost(k, { h: 22 })); k.tilt(212, 1.2, 74, -22, 0, -82, () => F.fencepost(k, { h: 21 })); k.use("fabric"); k.tube(OLDROPE, .82, C3("#dcd8ca", "#dcd8cc", "#c9c4b2")); k.use("thin"); [[226, 1, 50], [186, 1, 52]].forEach(([x, y, z], i) => [-24, 0, 26].forEach(a => { const s = i ? -1 : 1; k.rod([x, y, z], [x + s * 3 * Math.cos(a * Math.PI / 180), y + .3, z + 3 * Math.sin(a * Math.PI / 180)], .26, C3("#e8e4d8", "#e8e4d8", "#d6d1c2")); })); k.use("grass"); [[193, 48.4], [207, 54.8], [219, 52]].forEach(([x, z]) => k.pad(x, 1.3, z, 4, .9, 2, C3("#6fbf62", "#7bbd6e", "#5a9a4c"), { e1: .9, e2: .9, a: 10, b: 6 })); k.mark("o21_rope", 212, 7, 54);
    // 一組鞋印（半個腳掌、步子很短），直直往前；陳葵插的一排小旗子
    if (!k.o.noPrints){ for (let i = 0; i < 9; i++) footprint(k, 148 + i * 6.4, .56, 67 + (i % 2 ? 2.4 : -2.4), 0, 1.15); if (!CLIP) [0, 1, 2, 3, 4].forEach(i => k.put("pinflag", 151 + i * 11.4, 60.5 + (i % 2) * 13, { n: i + 1, h: 10 })); } k.mark("o21_prints", 166, 5, 68);
    // 鷹嘴：伸出去的大石頭，表面長滿青苔；最前面缺了一角，斷面是新的
    const FRESH = C3("#eceef0", "#ecece8", "#dcdee0"), broken = k.part(0, 0, 0, () => { k.put("strata", 0, 0, { pts: ROCK, h: 7, n: 1, c: ST, y: 3.2 }); k.use("rough"); k.tilt(251, 3, 60, 0, 0, -24, () => k.tilt(0, 0, 0, 0, -90, 0, () => k.plate(0, 0, -.6, NOTCH.map(([x, z]) => [(x - 251) * 1.08, 60 - z]), .7, k.c(FRESH), { bev: 0 }))); k.use("thin"); [[253, 57, 258, 61], [252, 63, 260, 64], [256, 55, 262, 58]].forEach(([a, b, c, d]) => k.rod([a, 3.4 - (a - 251) * .45, b], [c, 3.4 - (c - 251) * .45, d], .22, k.c(FRESH, -.2))); }), top = (pts, y) => patch(k, pts, C3("#6fbf62", "#7bbd6e", "#5a9a4c"), y);
    if (CLIP){ const whole = k.part(0, 0, 0, () => k.put("strata", 0, 0, { pts: ROCK.filter((p, i) => i !== 5 && i !== 6), h: 7, n: 1, c: ST, y: 3.2 })); k.tick((t, o) => { whole.visible = !!o.whole; broken.visible = !o.whole; }); }
    k.put("strata", 0, 0, { pts: [[204, 46], [220, 42], [238, 43], [252, 48], [262, 54], [265, 61], [260, 69], [252, 76], [238, 81], [220, 81], [204, 78]], h: 34, n: 4, c: ST, y: -3.8, taper: i => [1 - i * .09, -i * 5, i * .6], seed: 5 }); k.use("grass"); top(MOSSY, 3.1); [[216, 50, 17, 8], [234, 50, 15, 7], [226, 73, 19, 9], [243, 72, 11, 7], [240, 60, 13, 8]].forEach(([x, z, w, d], i) => k.pad(x, 3, z, w, 1.5, d, sh(k.c(C3("#6fbf62", "#7bbd6e", "#5a9a4c")), i % 2 ? .1 : -.08), { e1: .9, e2: .9, a: 14, b: 6 })); if (!k.o.noPrints){ footprint(k, 237, 5.1, 60, 4, 1.5); k.pic(246.6, 4.96, 60.6, 11, 7, cut((g, w, h) => [[.16, .02, .86, .13], [.42, 0, 1, .15], [.68, .06, .94, .12], [.86, .1, .7, .07]].forEach(([y, a, b, t]) => P(g, [[w * a, h * (y - t * .5)], [w * b, h * (y - t * .16)], [w * b, h * (y + t * .16)], [w * a, h * (y + t * .5)]], "rgba(98,66,42,.8)"))), { lay: 1, cut: 1, air: true, k: 7 }); } k.mark("o21_rock", 253, 4, 60);
    // 封鎖線
    if (!CLIP){ [[192, 36], [220, 34], [222, 96]].forEach(([x, z]) => { k.use("metal"); k.rod([x, 0, z], [x, 17, z], .7, "=#ffcf33"); }); k.put("tape", 0, 0, { a: [192, 14, 36], b: [220, 14, 34] }); }
    // 往崖下的小路：繞著溪溝一級一級往下
    k.use("rough"); for (let i = 0; i < 6; i++){ const z = 98 + i * 9, y = -(i + 1) * 5.4; k.box(173, y - 30, z + 1, 33, 30, 10, k.c(DIRT, -.05 * i), { r: .4, seg: 1 }); k.at(173, y - 1.2, z - 3.4, 90, () => F.logstep(k, { d: 31, r: 1.7, seed: i })); } [[156, 1], [190, -1]].forEach(([x, s]) => { k.use("rough"); k.box(x - s * 1.2, -60, 146, 2.4, 60, 108, k.c(DIRT, -.16), { r: 0, seg: 1 }); }); k.box(173, -60, 91, 36, 59.8, 2, k.c(DIRT, -.1), { r: 0, seg: 1 });
    k.put("fencepost", 194, 98, { h: 17, r: 1.5 }); k.near(() => { k.put("fencepost", 194, 122, { h: 13, r: 1.5 }); k.use("fabric"); k.tube([[194, 13, 98], [194, 9, 110], [194, 9, 122]], .6, C3("#f0b83f", "#ecbc58", "#d99a24")); ferns(k, [[142, 116, 11], [206, 116, 11], [30, 120, 12]]); k.put("bamboograss", 86, 120, { w: 50 }); });
    k.at(207, 0, 91, -8, () => { k.use("wood"); k.rod([0, 0, 0], [0, 15, 0], .9, C3("#a8754f", "#a87b58", "#87583a")); k.box(0, 9, 1.2, 15, 7, 1.2, C3("#c69468", "#c4986f", "#a8764a"), { r: .5 }); k.pic(0, 9.2, 2, 14, 6.4, cut((g, w, h) => { T(g, "溪溝", w * .38, h * .54, h * .62, "#4a2814", { b: 1 }); L(g, [[w * .8, h * .2], [w * .8, h * .8]], "#4a2814", h * .1); L(g, [[w * .7, h * .58], [w * .8, h * .82], [w * .9, h * .58]], "#4a2814", h * .1); }), { cut: 1, air: true, k: 8 }); });
    ferns(k, [[6, 40, 10], [48, 38, 9], [112, 34, 10], [148, 34, 9], [110, 98, 9], [14, 98, 10], [60, 100, 8], [140, 100, 9]]);
    if (q.fog){ misty(k, { seed: 15, n: 26, x1: 420 }); k.fog({ c: mix(FOGC(k), "#ffffff", .5), x0: 226, x1: 560, z0: -60, z1: 150, y: [-40, 16], w: [100, 180], n: 22, a: 1.3, v: 3, seed: 44 }); } else if (!n) k.fog({ c: "#ffffff", x0: 250, x1: 640, z0: -60, z1: 190, y: [-104, -60], w: [90, 160], n: 14, a: 1.1, v: 3, seed: 44 });
    const PIT = (x, z) => x > 156 && x < 190 && z > 93; return { ...air(k, q), up: 16, edge: k.d + 24, ground: (x, z) => PIT(x, z) ? -Math.min(30, (z - 93) * .6) : 0, block: [[210, 40, 300, 160], [222, -60, 300, 160]], tags: { below: [173, 6, 100] } };
  });

  /* ---------- 鷹嘴崖下：整面岩壁（一路新的刮痕）、亂石、溪溝；頭燈卡在兩塊石頭中間；救難隊的探照燈和發電機 ---------- */
  // 蓋著藍布的人：頭在左邊
  const covered = k => { k.blob(0, 0, 70, 26); const H = (x, z) => { if ((Math.abs(x + 1) / 27) ** 6 + (Math.abs(z) / 11.4) ** 6 > 1) return null; const a = Math.exp(-((x + 21) ** 2) / 26 - z * z / 28) * 11, b = Math.exp(-(((x + 6) / 12) ** 4) - (z / 7.4) ** 4) * 9.4, c = Math.exp(-(((x - 15) / 14) ** 4) - (z / 5.4) ** 4) * 6.4; return Math.max(a, b, c, .3) + Math.sin(x * .9 + z) * .16; }; k.use("fabric"); k.sheet(-29, -12, 27, 12, H, k.c(C3("#3f7fe0", "#5088d8", "#2b63cc")), { cell: k.id === "block" ? undefined : 1.5 }); k.use("plain"); S2.forEach(s => k.at(27.2, 0, s * 3.2, 0, () => { k.pad(0, .4, 0, 4, 7, 4, k.c(C3("#8a5f45", "#8c654c", "#67432c")), { e1: .5, e2: .5 }); k.box(2.1, .4, 0, 1, 7.4, 4.4, "=#262a36", { r: .4, seg: 1 }); })); };
  room("mountain", "below", (k, ph) => {
    const CLIP = k.o.clip, q = when(k, ph), { n } = q, ST = C3("#a2a8b2", "#a8adb5", "#8a8f97", "#a09fa8"), GR = C3("#c0b7a6", "#c1b9aa", "#a39a88", "#bdb09a"), BODY = CLIP || n;
    k.outdoor({ h: 78, far: WOODS(q), fz: -60, fy: 40, fh: 150, out: 120 }); k.floor({ kind: "dirt", c: GR, x0: -130, x1: 420, z0: -44, z1: 55, slab: 0 });
    // 岩壁：左邊有一條往上爬的小路
    k.at(-66, 0, 0, 0, () => F.rockwall(k, { w: 144, h: 80, c: ST, seed: 4 })); k.at(214, 0, 0, 0, () => F.rockwall(k, { w: 340, h: 80, c: ST, seed: 9, even: [-78, -40], moss: .34 })); k.tall(() => { k.at(-66, 79, -2, 0, () => F.rockwall(k, { w: 144, h: 86, c: ST, seed: 14, moss: .4 })); k.at(214, 79, -2, 0, () => F.rockwall(k, { w: 340, h: 86, c: ST, seed: 19, moss: .4, even: [-78, -40] })); });
    const SCR = seed => cut((g, w, h) => { const R0 = K.rng(seed); for (let i = 0; i < 9; i++){ let x = w * (.12 + i * .095), y = -h * .04; const pts = [[x, y]]; while (y < h * 1.02){ y += h * (.06 + R0() * .05); x += w * (R0() - .5) * .05; pts.push([x, y]); } for (let j = 0; j < pts.length - 1; j++) if (R0() > .2) L(g, [pts[j], pts[j + 1]], i % 3 ? "rgba(250,250,246,.92)" : "rgba(226,222,212,.9)", w * (.012 + R0() * .016)); } }); k.pic(155, 1, 2.9 + 1.4, 34, 77, SCR(6), { cut: 1, air: true, k: 5 }); k.tall(() => k.pic(155, 78, 2.4, 34, 86, SCR(8), { cut: 1, air: true, k: 4 })); k.mark("o21_wall", 156, 44, 6);
    k.use("rough"); for (let i = 0; i < 8; i++){ const z = 8 - i * 7, y = i * 5.2; k.box(24, -1, z - 2, 32, y + 1.4, 9, k.c(DIRT, -.03 * i), { r: .5, seg: 1 }); k.at(24, y - .4, z + 2.4, 90, () => F.logstep(k, { d: 29, r: 1.7, seed: i + 3 })); } [[7, 1], [41, -1]].forEach(([x, s]) => { for (let i = 0; i < 4; i++) k.box(x - s * 3, -1, -4 - i * 13, 8, 46 + i * 12, 15, sh(k.c(ST), -.12 + i * .03), { r: 1.6 }); }); k.box(24, 30, -52, 44, 70, 4, k.c(GRASS, -.3), { r: 1 }); ferns(k, [[6, 12, 8], [44, 12, 9], [15, -30, 8]]);
    // 頭燈卡在兩塊石頭中間：打開電池蓋，裡面是三顆黃色的電池
    k.put("mossrock", 73, 32, { w: 19, h: 10, d: 14, moss: 0, seed: 5 }).put("mossrock", 100, 34, { w: 17, h: 9, d: 13, moss: 0, seed: 8 }); const shut = k.part(86.4, 1.6, 36, () => k.tilt(0, 0, 0, 14, 8, -6, () => F.headlight3(k, {}))), wide = k.part(86.4, 1.6, 36, () => k.tilt(0, 0, 0, 14, 8, -6, () => F.headlight3(k, { open: 1 }))), op = opened(k, "o21_lamp", "crouch", 86, 48, 26); k.tick(t => { const u = !CLIP && op(t) > .5; wide.visible = u; shut.visible = !u; }); k.mark("o21_lamp", 86, 9, 37);
    // 他（第一段：蓋著藍色的布；下午：地上畫著白線，四邊圍著封鎖線）
    if (BODY) k.at(152, 0, 34, 0, () => covered(k)); else { k.put("bodyline", 150, 34, { s: 1 }); [[118, 23], [184, 23], [118, 46], [184, 46]].forEach(([x, z]) => { k.use("metal"); k.rod([x, 0, z], [x, 13, z], .7, "=#ffcf33"); k.turn(x, 0, z, [[0, 0], [3, 0], [2.4, .8], [0, 1]], "=#5b6270", { seg: 14 }); }); [[118, 23, 184, 23], [118, 46, 184, 46], [118, 23, 118, 46], [184, 23, 184, 46]].forEach(([a, b, c, d]) => k.put("tape", 0, 0, { a: [a, 11, b], b: [c, 11, d] })); } k.mark("o21_pocket", 146, 12, 38);
    // 一塊裂開的石頭：一面青苔、一面新的斷面
    k.put("splitstone", 208, 38, { r: 9, ry: -52 }); k.mark("o21_stone", 208, 17, 40);
    // 救難隊的探照燈、小發電機
    const on = o => n && (!CLIP || o.beam !== false); k.put("searchlight", 240, 16, { h: 34, on, aim: [-74, 17] }); k.put("generator", 268, 24, { ry: -12 }); k.use("plain"); k.tube([[243, .6, 18], [250, .7, 27], [257, .7, 20], [262, 4, 22]], .6, "=#ff8a2a"); k.mark("d21_light", 240, 40, 20); if (n){ const b = k.beam({ from: [235, 37, 18], to: [162, 12, 30], r0: 5, r1: 20, c: "#fff4cc", a: .4 }); k.tick((t, o) => b.a(on(o) ? 1 : 0)); k.light(158, 40, 40, { c: "#fff0c8", gc: "#fff2d0", s: 1, a: 0, k: .55, on }); }
    // 亂石灘、溪溝
    const R1 = K.rng(26); for (let i = 0; i < 46; i++){ const x = -40 + R1() * 370, z = 9 + R1() * 44, big = z > 47 || x < 0 || x > 288; if (Math.abs(x - 152) < 40 && z > 44 || !big && (Math.abs(x - 152) < 36 && z > 20 || Math.abs(x - 24) < 18 || Math.abs(x - 86) < 24 && z > 22 && z < 44)) continue; k.put("rock", x, z, { r: big ? 3.4 + R1() * 4 : 1.7 + R1() * 1.7, seed: i, c: C3(["#a8aeb8", "#b8b0a2", "#979eaa"][i % 3], ["#acb1ba", "#b9b2a6", "#9ca2ad"][i % 3], ["#8f949c", "#a0988a", "#7f858f"][i % 3]) }); }
    k.sea(q.sky, { x0: -130, x1: 420, z0: 54, z1: 88, y: -2, n: 20, seed: 6 }); k.use("rough"); for (let i = 0; i < 15; i++) k.ball(-30 + i * 25 + R1() * 10, -1.6, 55 + R1() * 3, 6 + R1() * 5, 3.4 + R1() * 1.6, 4 + R1() * 2, sh(k.c(ST), (R1() - .5) * .2), { a: 14, b: 9 }); k.near(() => { k.floor({ kind: "dirt", c: GR, x0: -130, x1: 420, z0: 88, z1: 200, slab: 0 }); ferns(k, [[40, 96, 11], [190, 98, 12], [300, 96, 11]]); for (let i = 0; i < 9; i++) k.put("rock", -10 + i * 38, 90 + (i % 3) * 3, { r: 5 + (i % 4), seed: i + 60 }); }); k.mark("d21_stream", 100, 2, 60);
    if (q.fog) misty(k, { seed: 18, n: 20, a: .8 }); return { ...air(k, q), up: 18, edge: k.d + 18, block: [[-10, 54, 300, 130]], stand: { o21_wall: [196, 88], d21_stream: [100, 116] }, tags: { cliff: [24, 26, -4] } };
  });
})();
