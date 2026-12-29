/* =========================================================
   第 23 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case23_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 老掛號櫃台、檔案架、冷藏櫃、鐵梯、門禁面板、送冰的機車在 style3d/cellar3.js
   ========================================================= */
(() => {
  const EP23 = typeof CASES !== "undefined" && CASES.find(c => c.id === "archive");
  if (!EP23 || !EP23.world || !EP23.world.archive || !EP23.world.archive.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, rows, scrib, got, sticky, doormat, handlamp } = NOTE3, room = NOTE3.room("archive");
  const lookOf = id => EP23.suspects.find(q => q.id === id).look, W = EP23.looks;

  /* ---------- 人物：送冰的人橄欖綠的拉鍊外套、鴨舌帽，腰上掛著冰棒鑰匙圈；管理員老花眼鏡、舊制服；承辦人灰藍色的外套；冰店老闆娘粉紅圍裙 ---------- */
  LOOK3.tailor(EP23, { hat: "zip", hatC: "zip", liu: "open" });
  [lookOf("hat"), W.hatC].forEach(q => { q.d3 = { coat: "=#76804a", top: "=#d9cfae", bottom: "=#4c4f5c", capColor: "=#5b6638", keyring: "lolly" }; });
  [lookOf("qiu"), W.qiuC].forEach(q => { q.d3 = { uniform: 1, top: "=#7f9cc4", bottom: "=#46506a", print: "管理" }; });
  lookOf("liu").d3 = { coat: "=#6f8fa8", top: "=#f6efdf", bottom: "=#4a5570" };

  /* ---------- 小工具 ---------- */
  const STEELC = C3("#bcc7d1", "#c2cbd3", "#a4afba"), Y1 = 17.5, sitz = k => k.id === "paper" ? 7 : 0;
  const cut = f => (g, w, h) => { g.clearRect(0, 0, w, h); f(g, w, h); };
  const show = (g, f) => k => k.tick((t, o) => { g.visible = !!f(o); });
  // 你正在看某一樣東西的時候慢慢打開；看過以後就一直開著（id）
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const opened = (k, id, act, x, y, d) => { const f = doing(k, act, x, y, d); let v = got(id) ? 1 : 0, last = 0; return t => { const u = f(t); if (got(id)) v += (1 - v) * Math.min(1, Math.max(0, t - last) * 5); last = t; return Math.max(u, v); }; };
  // 快壞掉的燈：一下亮、一下暗
  const flick = (t, s) => Math.floor(t * 7 + s) % 9 > 1 ? 1 : Math.floor(t * 23 + s) % 3 ? .3 : .75;
  // 天花板的日光燈：lit(t)＝多亮（沒有就是壞的那一支）
  const tubelamp = (k, x, y, z, w, lit) => k.hang(() => k.at(x, y, z, 0, () => { k.use("metal"); k.box(0, 1.4, 0, w, 1.4, 5, "=#aeb8b6", { r: .4, seg: 1 }); S2.forEach(s => k.rod([s * w * .3, 2.6, 0], [s * w * .3, 16, 0], .3, "=#8a948f")); k.use("plain"); k.rod([-w / 2 + 2, .4, 0], [w / 2 - 2, .4, 0], 1, lit ? "=#f4fff6" : "=#8f9a96", lit ? { mat: "glow" } : {}); }));
  // 牆上的老水漬、裂縫
  const damp = (k, x, y, w, h, seed, n, c) => k.pic(x, y, .5, w, h, ART2D.damp(seed, n || 3, c || "116,110,84"), { cut: 1, air: 1 });

  // 從通風管爬出來了沒有（沒有的話是別人下來開的門）；爬出來以後三個人臉上都是灰，小吳的手包著繃帶
  const OUT = () => C23T.has("o23_grille"), who = q => q.kind === "you" ? "_you" : q.id, TEAM = ["_you", "xu", "wu"];
  const dusty = (on, tied) => (q, o) => o.clip || !on(o) || !TEAM.includes(who(q)) ? null : { ...(OUT() || !o.walk ? { soot: 1 } : {}), ...(who(q) === "wu" && tied ? { bandage: 1 } : {}) };
  // 坐在矮矮的台階上：膝蓋抬高、腳踩在地上
  CLIP3.LEG.step23 = { hF: 96, kF: 88, hB: 92, kB: 80 };
  // 分段的那張大圖：沒有人在說話、也不是走動的畫面
  const TITLE = o => !o.walk && !o.clip && !o.cast, actor = (id, x, y, more, pose) => { const L = W[id] || looksFor(id); return { id, L, x, y, dir: "down", face: 1, ...more, ...(pose ? CLIP3.pose(pose, L) : {}) }; };

  // 漫畫風的左右牆在暗的那一面會變成一片深藍：換淺一點、暖一點的顏色
  const pale = (k, c, low, dado) => k.comic ? { side: { c: "=" + c, dado: { ...dado, c: "=" + low } } } : {};

  /* =========================================================
     舊澄港醫院：現在是警察的檔案庫
     全部都是晚上；第二段被鎖在地下室
     ========================================================= */
  const MINTW = C3("#cfe6d8", "#d3e5d8", "#b6d0c0", "#cde4d2"), TILEW = C3("#74bba2", "#7fbca6", "#5fa089", "#6fb79c"), CREAM = C3("#f6efdc", "#f5eedd", "#e2d8c0"), OAK = C3("#b9824f", "#bb8a5c", "#8f6038"), IRON = C3("#8b98a4", "#94a0aa", "#74828f", "#a9b3a6"), TERR = C3("#d9d2c2", "#dad4c6", "#bdb5a2", "#dad0bb"), TERR2 = C3("#cfc7b5", "#d0c9ba", "#b3aa96", "#cfc4ad");
  const HALL = { night: () => true, nightL: { key: "#eef6e6", k: .74, sky: "#e4f0e6", land: "#9a9c86", h: .8, env: .55 } };

  /* ---------- 一樓大廳：掛號櫃台改成的登記處、警衛室（小電視開得很大聲）、舊樓層圖、卡死的輪椅，往下的樓梯；天花板的燈只亮了一支 ---------- */
  const COURT = o => !o.clip && o.tv === false;
  const LOGBOOK = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); R(g, w * .495, 0, w * .01, h, "#c9bfa6"); T(g, "夜間出入登記", w * .25, h * .1, h * .1, "#3f5f8a", { b: 900 }); for (let i = 0; i < 6; i++) S2.forEach((s, j) => R(g, w * (.04 + j * .5), h * (.22 + i * .125), w * .42, h * .006, "#b9c0cc")); [["19:40", "阿珠冰店", "#2b3350"], ["20:28", "沈岳　調閱", "#2a4aa0"]].forEach(([a, b, c], i) => { T(g, a, w * .1, h * (.29 + i * .125), h * .07, c, { b: 800 }); T(g, b, w * .3, h * (.29 + i * .125), h * .07, c, { b: 800 }); }); scrib(g, w * .55, h * .27, w * .38, 5, h * .125, "#8f9ab0"); };
  const QUIET = (g, w, h) => { R(g, 0, 0, w, h, "#fdfbf0"); O(g, w / 2, h * .42, w * .36, "#3f8f72"); O(g, w / 2, h * .42, w * .31, "#fdfbf0"); T(g, "靜", w / 2, h * .435, w * .42, "#3f8f72", { b: 900 }); T(g, "請勿喧嘩", w / 2, h * .88, h * .12, "#3f8f72", { b: 900 }); };
  const HANDWASH = (g, w, h) => { grad(g, 0, 0, w, h, ["#ffe9b8", "#ffdca0"]); T(g, "飯前洗手", w / 2, h * .13, h * .13, "#c8563a", { b: 900 }); O(g, w * .5, h * .5, w * .26, "#bfe4f2"); RR(g, w * .36, h * .42, w * .28, h * .16, h * .05, "#f0c39a"); for (let i = 0; i < 7; i++) O(g, w * (.26 + i * .08), h * (.62 + (i % 2) * .05), w * .035, "#ffffff"); T(g, "細菌逃光光", w / 2, h * .87, h * .1, "#8a5a3a", { b: 900 }); };
  const HOLE = [265, 24, 301, 74], HWALL = 68;
  const seated = { x: 31, z: 22 };
  // 最後推理：邱伯坐在警衛室外面搓手，承辦人在櫃台前面按手機，許知夏守著機房的門，小吳看著自己的繃帶
  const busy = p => /^(point|cry|clasp)/.test(p.act || ""), STANDS = { _you: { x: 122, y: 60 + 60, head: 34 }, qiu: p => ({ x: 74, y: 60 + 62 + sitz({ id: E3.style }), up: E3.style === "toy" || E3.style === "block" ? 2 : .6, head: 34, act: /cry/.test(p.act) ? "sitCry" : /point/.test(p.act) ? "sit" : "sitHands", talking: p.act === "talk" }), liu: p => ({ x: 164, y: 60 + 56, head: -30, ...(busy(p) ? {} : { act: "text", talking: p.act === "talk" }) }) };
  const court = p => { const s = STANDS[p.id]; return typeof s === "function" ? s(p) : s; };
  const lobby = late0 => (k, ph) => {
    const C = k.o.clip, LAST = COURT(k.o), late = late0 || LAST, busy = opened(k, "o23_keyhook", "rummage", 32, 24, 14), out = (t, o) => C ? o.pull || 0 : late ? .12 + busy(t) * .88 : 0;
    k.room({ h: HWALL, wall: { c: MINTW, base: TILEW, crown: "#eef4e6", dado: { h: 25, c: TILEW, kind: "tile", rail: "=#4f9a82" } }, ...pale(k, "#f6f8dc", "#b9e4c4", { h: 25, kind: "tile", rail: "=#6fb79c" }), floor: { kind: "terrazzo", c: TERR, c2: TERR2, size: 30, vary: .03 }, floorHoles: [HOLE], doorH: 45, ways: [{ side: "L", at: [41, 64], H: 45, kind: "metal", c: IRON, frame: "=#5f7a72", beyond: "#31406a", sign: "側　門", signC: "#3f7f6c", signW: 20, to: "gate" }],
      doors: { gate: { kind: "skip" }, b1: { kind: "skip" }, control: { kind: "metal", c: "=#7d8b98", frame: "=#5f7a72", H: 45, w: 23, x: 238, beyond: "#cfd8c8", sign: "機　房", signC: "#4a5a6a", signW: 20 } }, gap: [[120, 170]], lip: TILEW });
    damp(k, 164, 28, 60, 38, 4, 3); damp(k, 84, 30, 44, 34, 9, 2); damp(k, 34, 34, 40, 32, 15, 2); damp(k, 284, 30, 36, 36, 21, 3); k.zone("L", () => damp(k, -52, 50, 36, 16, 31, 2)); k.zone("R", () => damp(k, 40, 26, 60, 40, 44, 4));
    // 警衛室：靠牆的小隔間，沒關的抽屜、開得很大聲的小電視
    k.use("wood"); k.box(31, 0, 18, 61, .9, 35, C3("#c89a66", "#c99e70", "#a87a4a"), { r: .2, seg: 1 }); k.at(62, 0, 0, 0, () => F.boothwall(k, { d: 35, h0: 45, h1: 25 })); k.use("wood"); k.box(31, 45, 1.6, 64, 2.2, 3.2, OAK, { r: .6 });
    k.at(31, 50, 1, 0, () => { k.use("plain"); k.box(0, 0, 0, 34, 9, 2, "=#3f8f72", { r: 1 }); k.pic(0, .8, 1.1, 32, 7.4, (g, w, h) => { R(g, 0, 0, w, h, "#3f8f72"); T(g, "警　衛　室", w / 2, h * .55, h * .78, "#fff6d8", { b: 900 }); }, { k: 12 }); });
    k.at(52.5, 0, 18, -90, () => F.guarddesk(k, { w: 28, d: 14, h: 17, out, key: o => !(C && o.taken) }));
    k.at(53, 17, 9.4, -22, () => F.crttv(k, { w: 15, h: 12, d: 10, ears: 1 })); const plays = [0, 1, 2].map(i => k.part(53, 17, 9.4, () => k.at(0, 0, 0, -22, () => k.pic(-1.8, 4.4, 5.6, 7.8, 5, ART2D.drama(i), { lit: 1, air: 1, k: 16 })))); k.tick((t, o) => plays.forEach((g, i) => { g.visible = o.tv !== false && Math.floor(t / 3.2) % 3 === i; }));
    k.put("thermos", 57, 29, { y: 17, c: "#e88a4a" }); k.put("wallClock", 38, 1, { y: 35, r: 4.6 }); k.put("calendar", 18, .8, { y: 28, w: 14, h: 16, m: "12 月", first: 2, days: 31 });
    // 椅子：平常在小電視前面；邱伯去巡邏的時候推到後面；最後他坐在警衛室外面
    const chair = (x, z, ry, on) => { const g = k.part(x, 0, z, () => k.at(0, 0, 0, ry, () => F.chair(k, { c: "#b07a48" }))); show(g, on)(k); }; if (LAST) chair(74, 62, 28, () => true); else { chair(13, 12, 40, o => late || o.away); chair(seated.x, seated.z, 66, o => !late && !o.away); }
    k.mark("o23_keyhook", 42, 19, 24); k.mark("o23_tv", 50, 32, 10);
    // 舊樓層圖：紅字是醫院時代的
    k.use("wood"); k.box(116, 23, 1, 50, 36, 2, OAK, { r: k.v(1, .4) }); k.pic(116, 24.4, 2.2, 47.2, 33.2, ART2D.floorlist, { k: 14 }); k.mark("o23_floormap", 124, 47, 4);
    // 登記處：老掛號櫃台；簿子攤在中間那格
    k.put("regdesk", 174, 28, { w: 104 }); k.at(162, 20.2, 31, -4, () => { k.use("plain"); k.box(0, 0, 0, 19, .9, 11, "=#3f5f8a", { r: .3, seg: 1 }); k.pic(0, .95, 0, 18, 10.2, LOGBOOK, { lay: 1, k: 20 }); k.rod([5, 1.6, 4], [9.6, 1.9, 1], .4, "=#2f3a5a"); }); k.mark("o23_logbook", 162, 25, 35);
    k.put("poster", 153, 1.4, { y: 38, w: 17, h: 22, draw: QUIET }); k.put("poster", 174, 1.4, { y: 38, w: 17, h: 22, draw: HANDWASH });
    // 往地下室的樓梯：右邊的地板往下，牆上還留著醫院時代的指標
    k.stairsDown({ x0: HOLE[0], x1: HOLE[2], z0: HOLE[1], z1: HOLE[3], dir: 1, n: 8, depth: 42, c: C3("#c9cabd", "#cccdc2", "#a9ab9c"), wall: late ? "#f2f0dc" : "#6f8f82" }); k.railing({ x0: 263, z0: 24, x1: 263, z1: 74, h: 16, c: "#4f8f7c", hand: "#a8744c", post: 0, step: 6.4 }); k.railing({ x0: 263, z0: 75.4, x1: 303, z1: 75.4, h: 16, c: "#4f8f7c", hand: "#a8744c", post: 0, step: 6.4 });
    k.pic(284, 46, .8, 34, 10, (g, w, h) => { R(g, 0, 0, w, h, "#f4f0e0"); R(g, 0, h * .84, w, h * .16, "#c8302a"); T(g, "太平間　↓", w / 2, h * .45, h * .62, "#c8302a", { b: 900 }); }, { k: 12 }); damp(k, 284, 44, 36, 14, 52, 1, "150,140,110");
    if (late0){ k.put("tape", 0, 0, { a: [262, 13, 22], b: [262, 13, 3] }); k.put("tape", 0, 0, { a: [263, 17, 23], b: [302, 17, 23] }); const g = k.pic(283, -26, 60, 34, 34, cut((q, w, h) => { const u = q.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); u.addColorStop(0, "rgba(255,252,226,.8)"); u.addColorStop(1, "rgba(255,252,226,0)"); q.fillStyle = u; q.fillRect(0, 0, w, h); }), { cut: 1, air: 1, lit: 1, rx: -38 }); k.light(283, 6, 48, { s: 0, k: .9, dz: 0, c: "#fff8dc" }); }
    ["d23_stairs", "d23_stairs2"].forEach(id => k.mark(id, 268, 30, 26));
    // 候診椅、卡死的輪椅、身高計、還沒歸架的卷宗、門口的地墊
    if (!LAST) k.front(() => k.at(204, 0, 80, 180, () => F.waitseats(k, { n: 5, u: 15, c: "#86a878" }))); if (!LAST) k.at(95, 0, 52, 204, () => { F.wheelchair(k, { c: "#4a6fa8" }); k.pic(0, 13.4, -7.4, 11.4, 6.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf0"); T(g, "澄港醫院", w / 2, h * .3, h * .34, "#2b3350", { b: 900 }); T(g, "財產編號 0318", w / 2, h * .72, h * .26, "#c8302a", { b: 900 }); }, { ry: 180, k: 24 }); }); k.mark("o23_wheel", 95, 24, 54);
    k.put("heightscale", 78, 9, {}); if (!C) k.front(() => k.at(30, 0, 80, 8, () => F.casecart(k, {}))); k.near(() => doormat(k, 145, 84, 46, 12, "#5a8f7c"));
    // 燈：只有左邊那一支會亮，一閃一閃的
    tubelamp(k, 80, 63, 16, 34, 1); tubelamp(k, 205, 63, 16, 34); k.light(80, 58, 30, { s: 0, k: .8, dz: 0, c: "#f2fff2" }); const lamp = k.lamps[k.lamps.length - 1]; k.tick((t, o) => { lamp.k = .8 * (o.clip || o.cast ? 1 : flick(t, 0)); }); k.light(53, 26, 20, { s: 0, k: .3, dz: 0, c: "#a8ccff", on: o => o.tv !== false }); k.mark("d23_light", 80, 60, 17);
    ceil(k, 176, 50, .55, "#f6f4dc");
    return { ...HALL, view: 250, tags: { gate: [4, 24, 70], b1: [290, 30, 16] }, block: [[263, 22, 304, 76]], stand: { o23_keyhook: [30, 84], o23_tv: [36, 98], d23_light: [92, 86], d23_stairs: [252, 82], d23_stairs2: [252, 82] },
      poses: C ? [] : [{ at: [30, 82], act: "sit", x: seated.x, z: seated.z + sitz(k), up: k.v(2, .6), head: 60 }, { at: [180, 72], x: 180, z: 12, up: 5, head: -8 }],
      wear: dusty(() => late, 1), dress: (p, o) => COURT(o) ? court(p) : null, shot: (ppl, o) => COURT(o) ? { x: 152, y: 60 + 46, w: 218, pitch: 13, up: 27 } : null,
      people: o => !COURT(o) ? [] : [actor("xu", 243, 60 + 17, { act: "cross", head: -30 }), actor("wu", 206, 60 + 64, { head: -24, mood: "tired" }, "stand+wrist")] };
  };
  room("archive", "lobby", lobby(false), o => (COURT(o) ? "W" : "") + (o.tv === false ? "q" : "")); room("archive", "lobby2", lobby(true));

  /* ---------- B1 檔案室：上去的鐵門（總控的燈）、護貝的卡片、保險絲盒、三排紙箱架、索引櫃、桌上的 B1-17、最裡面的小鐵門；第二段燈壞了，只剩手電筒 ---------- */
  const leak = () => typeof ARC !== "undefined" && ARC.has && (ARC.has("m_leak_cafe_3") || ARC.has("m_leak_cafe_8")), DARK = ph => ph === 1;
  const DIM = { night: () => true, nightL: { key: "#a8c8dc", k: .3, sky: "#98b8d4", land: "#55647a", h: .54, env: .32 } };
  const PASSCARD = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); R(g, 0, 0, w, h * .2, "#3f8f72"); T(g, "太平間　電子門禁系統", w / 2, h * .11, h * .12, "#ffffff", { b: 900 }); T(g, "驗收日期　1987 年", w / 2, h * .32, h * .12, "#2b3350", { b: 800 }); T(g, "4 月 9 日", w / 2, h * .5, h * .2, "#c8302a", { b: 900 }); T(g, "緊急維修密碼：驗收日", w / 2, h * .71, h * .115, "#2b3350", { b: 800 }); T(g, "沒改過！", w * .74, h * .89, h * .12, "#2a4aa0", { b: 900 }); };
  const INDEXCARD = (g, w, h) => { R(g, 0, 0, w, h, "#fff8e2"); R(g, 0, h * .24, w, h * .02, "#e06a5a"); T(g, "值班表 2008–2014", w / 2, h * .14, h * .15, "#2b3350", { b: 900 }); T(g, "B1-17", w / 2, h * .58, h * .36, "#c8302a", { b: 900 }); };
  room("archive", "b1", (k, ph) => {
    const C = k.o.clip, dark = DARK(ph), HAL = C3("#b9cfc6", "#bfd2ca", "#9db5ab", "#b8ccbf"), LOW = C3("#6f9a8c", "#7aa294", "#587f73", "#6f9886"), idx = opened(k, "o23_index", "rummage", 66, 62, 14), box = opened(k, "o23_box", "rummage", 176, 69, 14), fuse = opened(k, "o23_fuse", "look", 86, 20, 14);
    k.room({ h: 66, wall: { c: HAL, base: LOW, crown: "#dfeae2", dado: { h: 22, c: LOW, kind: "paint", rail: "=#4f7a6c" } }, ...pale(k, "#eef2d6", "#b3d4b8", { h: 22, kind: "paint", rail: "=#6f9886" }), floor: { kind: "quarry", c: C3("#a9b8ae", "#aebcb2", "#8f9f95", "#adb9aa"), c2: C3("#a0b0a6", "#a5b4aa", "#87978d", "#a4b1a2"), size: 26, vary: .03 }, doors: { lobby: { kind: "skip" }, lobby2: { kind: "skip" }, morgue23: { kind: "metal", c: "=#6f8078", frame: "=#55665f", H: 41, w: 25, x: 283, hinge: "r", beyond: "#33424a", leaf: (q, L0, h) => q.pic(0, h * .58, q.toy ? 1.1 : .8, L0 - 3, 6, cut((g, a, b) => { T(g, "往太平間", a / 2, b * .54, b * .8, "rgba(226,232,214,.78)", { b: 900 }); }), { cut: 1, k: 14 }) } }, lip: LOW,
      ways: [{ side: "T", at: [18, 46], H: 46, kind: "metal", c: "=#7d8b98", frame: "=#55665f", beyond: dark ? "#4a5a58" : "#d8dcc8", to: "lobby" }] });
    k.doors.push({ ...k.doors.find(d => d.to === "lobby"), to: "lobby2" });
    damp(k, 88, 30, 52, 34, 5, 3); damp(k, 246, 26, 40, 38, 8, 3); damp(k, 34, 50, 50, 14, 12, 2); k.zone("L", () => damp(k, -50, 24, 60, 40, 17, 4)); k.zone("R", () => damp(k, 46, 24, 60, 40, 23, 4));
    // 鐵門上面的燈：總控鎖著是紅的
    k.at(32, 52.6, .4, 0, () => { k.use("plain"); k.box(0, 0, 1, 15, 6.6, 2.4, "=#2f3a40", { r: 1 }); const red = k.part(0, 0, 0, () => { k.ball(-3.4, 3.3, 2.4, 2, 2, 1.1, "=#ff5a48", { a: 16, b: 10, mat: "glow" }); }), green = k.part(0, 0, 0, () => { k.ball(3.4, 3.3, 2.4, 2, 2, 1.1, "=#58e07a", { a: 16, b: 10, mat: "glow" }); }); k.ball(-3.4, 3.3, 2.2, 1.9, 1.9, .9, "=#6a3a3a", { a: 14, b: 9 }); k.ball(3.4, 3.3, 2.2, 1.9, 1.9, .9, "=#3a5a48", { a: 14, b: 9 }); k.tick((t, o) => { const l = o.locked ?? dark; red.visible = !!l && Math.floor(t * 2) % 2 === 0; green.visible = !l; }); });
    k.mark("o23_door", 32, 49, 4);
    // 護貝的驗收卡、保險絲盒
    k.at(60, 36, .5, 0, () => { k.use("plain"); k.box(0, 0, 0, 17, 11.6, .5, "=#eef6fa", { r: .8 }); k.pic(0, .8, .3, 15.4, 10, PASSCARD, { k: 20 }); S2.forEach(s => k.ball(s * 7.2, 10.4, .5, .7, .7, .5, "=#e9b949", { a: 9, b: 7 })); k.using("noline", () => k.tilt(-3, 2, .5, 0, 0, -28, () => k.box(0, 0, 0, 1.4, 9, .1, "=#ffffff", { r: 0, seg: 1, mat: "glass" }))); }); k.mark("o23_card", 60, 47, 3);
    k.put("fusebox", 84, .4, { y: 27, open: (t, o) => C ? 0 : fuse(t), bad: () => !got("o23_fuse") }); k.mark("o23_fuse", 84, 44, 6);
    // 紙箱架：標籤上的年份 1990～2015，最後一排最底下塞著醫院時代的舊病歷袋
    [[122, 1990, 9, [5, 9]], [170, 1999, 9, [2]], [218, 2008, 8, [6]]].forEach(([x, y0, span, hand], i) => k.put("archrack", x, 8.6, { y0, span, hand, seed: 3 + i, bags: i === 2 ? 1 : 0 })); k.mark("d23_shelf", 122, 47, 17); k.mark("o23_files", 218, 9, 18);
    // 牆上的通風口：葉片在轉、綁著的紙條在飄；通風被關掉以後就不動了
    k.at(254, 47, .4, 0, () => { k.use("plain"); k.box(0, 0, .8, 24, 15, 1.6, "=#8f9ca4", { r: .8 }); k.box(0, 1.4, 1.2, 20.6, 12.2, 1.2, "=#28323a", { r: .3, seg: 1 }); const w = k.part(0, 7.5, 2, () => { k.use("noline"); for (let i = 0; i < 5; i++) k.tilt(0, 0, 0, 0, 0, i * 72, () => k.box(0, .8, 0, 3, 4.8, .3, "=#7f8c96", { r: .5, seg: 1 })); k.ball(0, 0, .3, 1.2, 1.2, .6, "=#b9c4cc", { a: 12, b: 8 }); }); k.use("metal"); for (let i = 0; i < 4; i++) k.box(0, 2.6 + i * 3, 3, 20.6, .7, .8, "=#aab6be", { r: .2, seg: 1 }); const s = k.part(5.4, 5.6, 3.6, () => { k.use("noline"); k.box(0, -8, 0, 1.4, 8, .16, "=#ff8f7a", { r: 0, seg: 1 }); }); k.tick((t, o) => { const on = !(o.locked ?? dark); if (on) w.rotation.z = -t * 6; s.rotation.x = on ? -.9 + Math.sin(t * 9) * .18 : 0; s.rotation.z = on ? Math.sin(t * 7) * .12 : 0; }); }); k.mark("d23_vent", 254, 60, 4);
    // 小鐵門旁邊的密碼鎖
    k.put("codelock", 264, .4, { y: 24, lit: () => leak() && dark && !got("o23_fuse") ? "" : got("o23_keypad") ? "green" : "red", show: () => leak() && dark && !got("o23_fuse") ? "" : got("o23_keypad") ? "0409" : "----" }); k.mark("o23_keypad", 264, 42, 5);
    // 索引櫃：一格一格的小抽屜，有一張卡片露了出來
    k.at(36, 0, 46, 0, () => F.cardcab(k, { w: 46, d: 16, h: 31, out: (t, o) => C ? 0 : .25 + idx(t) * .75, card: INDEXCARD })); k.mark("o23_index", 30, 35, 56);
    // 鐵桌：B1-17 的箱子、翻開的值班表、檯燈
    k.at(158, 0, 48, 0, () => { k.use(k.film ? "paint" : "plain"); const c = k.c(IRON), lo = sh(c, -.16); k.blob(0, 0, 74, 36); k.box(0, 15.4, 0, 64, 1.8, 26, c, { r: .7 }); S2.forEach(s => { k.box(s * 23, 1, -1, 15, 14.6, 22, lo, { r: .6 }); [0, 1, 2].forEach(i => { k.box(s * 23, 1.8 + i * 4.6, 10.2, 13.2, 4, .8, sh(c, -.04), { r: .3, seg: 1 }); k.box(s * 23, 4 + i * 4.6, 10.9, 4, .8, .5, "=#dfe6ea", { r: .2, seg: 1 }); }); }); });
    const open = (t, o) => C ? 0 : box(t); k.at(146, 17.2, 48, 6, () => F.sealbox(k, { open })); const roster = k.part(171, 17.2, 49, () => k.at(0, 0, 0, -8, () => F.rosterbook(k, {}))); k.tick((t, o) => { roster.visible = !!(o.boxOpen || got("o23_box")); }); k.mark("o23_box", 146, 34, 50);
    k.put("deskLamp", 184, 41, { y: 17.2, c: "#3f8f72", ...(dark ? { k: 0 } : {}) }); k.put("stool", 122, 72, { h: 12, c: "#7f9a8c" });
    k.front(() => { k.at(270, 0, 78, -14, () => F.evbox(k, { t: ["待歸架", "2003"] })); k.at(286, 0, 70, 12, () => F.evbox(k, { t: ["待歸架", "1998"], c: "#c89a62" })); k.at(279, 9.8, 74, -4, () => F.evbox(k, { t: ["待歸架", "2012"], c: "#d3a873" })); });
    k.zone("R", () => k.at(60, 14, .4, 0, () => F.hydrantbox(k, {})));
    // 燈
    tubelamp(k, 122, 63, 9, 42, !dark); tubelamp(k, 194, 63, 9, 42, !dark);
    if (dark && !C){ handlamp(k, { at: [160, 60], k: .5 }); k.light(188, 26, 60, { s: 0, k: .34, dz: 0, c: "#fff0cc" }); k.light(150, 58, 34, { s: 0, k: .42, dz: 0, c: "#dff4ff" }); const l = k.lamps[k.lamps.length - 1]; k.tick(t => { l.k = .42 * flick(t, 3) * .8; }); } else { ceil(k, 80, 40, .85, "#f2fff2"); ceil(k, 214, 40, .85, "#f2fff2"); }
    return { ...(dark ? DIM : HALL), view: 250, tags: { lobby: [32, 26, 6], lobby2: [32, 26, 6], morgue23: [284, 24, 6] }, stand: { o23_index: [66, 120], o23_box: [176, 127], o23_fuse: [86, 78], o23_card: [60, 76], d23_shelf: [146, 85], o23_files: [242, 86], o23_keypad: [244, 76], d23_vent: [238, 78] }, people: o => !(TITLE(o) && o.locked) ? [] : [actor("wu", 72, 58 + 64, { head: -24, mood: "worried" }, "stand+raise@phone"), actor("xu", 104, 58 + 52, { head: 22, mood: "worried" }, "stand+wrist"), actor("_you", 212, 58 + 60, { head: -52, mood: "shock" }, "stand+shine")], shot: (ppl, o) => TITLE(o) && o.locked ? { x: 132, y: 58 + 42, w: 226, pitch: 14, up: 27 } : null, hold: q => dark && !C && (q.kind === "you" || q.id === "xu") || q.id === "xu" ? "stand+shine" : "",
      poses: C ? [] : [{ at: [110, 96], act: "read", as: "idle", x: 104, z: 32, head: 148, turn: 34 }, { at: [206, 104], x: 206, z: 72, head: -40 }, { at: [242, 86], act: "rummage", as: "kneelflash", head: -128 }, { at: [244, 76], act: "type", as: "reach", head: 118 }] };
  }, () => (got("o23_fuse") ? "f" : "") + (leak() ? "l" : ""));

  /* ---------- 舊太平間：一整面冷藏櫃（第 4 格後面有洞）、積灰的不鏽鋼台、停電的手術燈、角落的小供桌 ---------- */
  room("archive", "morgue23", (k, ph) => {
    const TW = C3("#c3dbe0", "#c8dde1", "#a5bfc6", "#c3d8d6"), LOW = C3("#6f9fae", "#7aa6b3", "#58838f", "#6f9ca6"), CW = 178, pull = opened(k, "o23_fridge", "rummage", 180, 24, 14);
    k.room({ h: 66, wall: { c: TW, pat: "tile", base: LOW, crown: "#e2eef0", dado: { h: 14, c: LOW, kind: "paint", rail: "=#4a7886" } }, ...pale(k, "#e8f2e6", "#a9d0d0", { h: 14, kind: "paint", rail: "=#6f9ca6" }), floor: { kind: "tile", c: C3("#a8bcc0", "#adbfc3", "#8b9fa5", "#acbab8"), c2: C3("#9fb4b9", "#a5b8bc", "#83989e", "#a3b2b0"), size: 17, vary: .03 }, holes: [[CW - 61, CW + 61, 0, 58]], doors: { b1: { kind: "skip" }, shaft: { kind: "skip" } }, ways: [{ side: "L", at: [44, 70], H: 44, kind: "metal", c: "=#6f8078", frame: "=#55707a", hinge: "l", beyond: "#3a4a4c", to: "b1" }], lip: LOW });
    damp(k, 52, 30, 60, 36, 6, 3); k.zone("L", () => damp(k, -22, 24, 40, 40, 13, 3)); k.zone("R", () => damp(k, 40, 20, 60, 44, 19, 4));
    // 冷藏櫃嵌在牆裡
    k.at(CW, 0, -6.6, 0, () => F.coldwall(k, { w: 120, h: 57, d: 13, open: (t, o) => pull(t), out: () => 0, hole: (t, o) => pull(t) > .7 ? 1 : 0 })); k.mark("o23_fridge", 139, 40, 5);
    // 不鏽鋼台、手術燈、生鏽的排水孔
    k.at(84, 0, 32, 0, () => F.steelslab(k, {})); k.mark("o23_slab", 105, 21, 44); k.hang(() => k.at(64, 0, 30, 0, () => F.deadlamp(k, { h: 49 }))); k.use("noline"); k.flat(65, .16, 60, 7.4, 6, "=#8d6a4c"); k.at(65, .3, 60, 0, () => F.floordrain(k, {})); k.mark("d23_drain", 65, 4, 60);
    // 小供桌、點滴架、空的推床、水桶和拖把
    k.at(28, 27, .2, 0, () => F.dizang(k, {})); k.at(22, 0, 14, 20, () => F.ivstand(k, {})); k.front(() => { k.at(218, 0, 64, 6, () => F.gurney(k, { c: "#7fb3bd" })); k.at(20, 0, 82 - 8, 0, () => F.barrel(k, { r: 5.4, h: 10, c: "#d8a04a" })); });
    if (!k.o.clip){ handlamp(k, { at: [120, 60], k: .5 }); k.light(140, 30, 26, { s: 0, k: .34, dz: 0, c: "#d8f0ff" }); }
    return { ...DIM, view: 236, tags: { b1: [6, 26, 56], shaft: [139, 24, 6] }, stand: { o23_slab: [132, 106], d23_drain: [90, 126], o23_fridge: [180, 86] }, hold: q => q.kind === "you" ? "stand+shine" : "" };
  });

  /* ---------- 電梯井：上面停著電梯廂，生鏽的鋼索、導軌，一樓的門口被木板釘死；右邊的鐵梯罩著鐵框 ---------- */
  room("archive", "shaft", (k, ph) => {
    const CON = C3("#a7aeb4", "#acb2b7", "#8b9399", "#aeb0a8"), LOW = C3("#87909a", "#8d959e", "#6d767f", "#8e928c"), climb = opened(k, "o23_ladder", "look", 128, 22, 14), NI = [146, 174];
    k.room({ h: 72, wall: { c: CON, base: LOW, crown: "=#7c858d", pat: "brick", pc: "=#9aa2a8" }, ...(k.comic ? { side: { c: "=#dcd8c4", pc: "=#cdc8b4" } } : {}), floor: { kind: "stone", c: C3("#8e979d", "#939ba1", "#747d83", "#96988f"), size: 40, vary: .04 }, holes: [[NI[0], NI[1], 0, 72]], doors: { morgue23: { kind: "skip" }, vent: { kind: "skip" } }, ways: [{ side: "L", at: [33, 59], H: 25, kind: "hole" }], lip: LOW });
    damp(k, 34, 20, 50, 50, 11, 4, "84,74,58"); damp(k, 116, 4, 60, 36, 26, 3, "84,74,58"); k.zone("R", () => damp(k, 44, 14, 64, 56, 37, 5, "84,74,58"));
    // 一樓的門口被木板釘死，縫裡有光；鋼索和導軌
    k.at(100, 41, .3, 0, () => F.boardup(k, { w: 70, h: 25 })); [56, 142].forEach(x => k.at(x, 0, .2, 0, () => F.liftrail(k, { h: 72 }))); k.at(98, 0, 17, 0, () => F.liftropes(k, { n: 4, u: 3.4, y0: 15, y1: 96 })); k.at(98, 0, 17, 0, () => F.pitspring(k, {})); k.mark("o23_cables", 112, 36, 17);
    k.hang(() => { k.use("rough"); k.box(98, 84, 12, 84, 12, 20, "=#4e5860", { r: .6 }); });
    // 嵌在牆裡的鐵梯、爬到一半的通風口
    k.use("wall"); k.box(160, 0, -9.6, 30, 72, 1.4, k.c(CON, -.16), { r: 0, seg: 1 }); [NI[0] - .7, NI[1] + .7].forEach(x => k.box(x, 0, -4.6, 1.4, 72, 9.4, k.c(CON, -.08), { r: 0, seg: 1 })); k.at(160, 0, -8.8, 0, () => F.cageladder(k, { w: 16, h: 74, ch: 32, d: 8.4, open: t => climb(t) })); k.mark("o23_ladder", 170, 20, 4); k.at(183, 45, .3, 0, () => F.meshvent(k, { w: 15, h: 12, tilt: () => .3 }));
    // 冷藏櫃後面爬出來的洞：打破的水泥邊、掉在地上的背板、很新的刮痕
    k.zone("L", () => { k.use("plain"); k.box(-46, -1, -9.6, 34, 28, 1.4, "=#0f141a", { r: 0, seg: 1 }); k.box(-46, -1.4, -5, 27, 1.4, 9, "=#3a444c", { r: 0, seg: 1 }); [-60, -32].forEach(x => k.box(x, -1, -5, 1.4, 27, 9, "=#2a343c", { r: 0, seg: 1 })); k.use("rough"); const q = K.rng(5); [[-60, 4], [-60.6, 11], [-60, 18], [-59, 24], [-52, 25.6], [-45, 26.2], [-38, 25.4], [-32, 23.6], [-31.4, 16], [-32, 9], [-31.6, 3]].forEach(([x, y]) => k.ball(x, y, .3, 3 + q(), 3 + q(), 1.6, k.c(CON, -.05 + q() * .1), { a: 9, b: 7 })); k.pic(-36.4, 16, 2.1, 5, 8, cut((g, a, b) => { [[.2, .1, .5, .9], [.45, .05, .75, .8]].forEach(([x0, y0, x1, y1]) => L(g, [[a * x0, b * y0], [a * x1, b * y1]], "#ffffff", a * .07)); }), { cut: 1, k: 16 }); });
    k.at(26, .4, 62, 24, () => k.tilt(0, 0, 0, 0, -84, 0, () => { k.use("metal"); k.box(0, 0, 0, 27, 15, 1, k.c(STEELC), { r: .5, seg: 1 }); k.box(0, 1.4, .6, 22, 12, .4, k.c(STEELC, .1), { r: .3, seg: 1 }); })); k.mark("d23_hole", 6, 24, 38);
    // 井底：碎石、積水、一張蜘蛛網
    k.front(() => { const q = K.rng(12); k.use("rough"); for (let i = 0; i < 16; i++) k.ball(60 + q() * 118, .4, 50 + q() * 26, 1 + q() * 1.6, .8 + q(), 1 + q() * 1.4, k.c(CON, -.2 + q() * .2), { a: 8, b: 6 }); }); k.put("puddle", 126, 62, { w: 40, d: 16, mat: "gloss", c: "=#55697a" }); k.at(191, 70, 1, 0, () => F.webcorner(k, { r: 17, flip: 1 }));
    if (!k.o.clip){ handlamp(k, { at: [96, 52], k: .5 }); k.light(100, 52, 14, { s: 0, k: .4, dz: 0, c: "#ffd890" }); }
    return { ...DIM, view: 208, tags: { morgue23: [6, 20, 46], vent: [160, 50, 4] }, stand: { o23_ladder: [128, 78], o23_cables: [80, 90], d23_hole: [34, 118] }, hold: q => q.kind === "you" ? "stand+shine" : "" };
  });

  /* ---------- 通風管（上蓋沒畫出來，看得到裡面）：三條岔路、紫外光照出來的螢光箭頭、盡頭一片鐵網，外面有光；大家用爬的 ---------- */
  const DUCTS = [[14, 80, 134, 106], [110, 24, 134, 106], [110, 24, 280, 46], [180, 24, 204, 120], [180, 98, 276, 120], [30, 24, 110, 46]];
  room("archive", "vent", (k, ph) => {
    const TIN = C3("#a9b8c4", "#aebbc6", "#8d9ca9", "#b0b8bc"), IN = C3("#8697a4", "#8c9ca8", "#6c7d8a", "#8d979c"), inside = (x, z) => DUCTS.some(([a, b, c, d]) => x > a && x < c && z > b && z < d), uv = opened(k, "o23_arrows", "look", 192, 74, 14), kick = opened(k, "o23_grille", "look", 246, 109, 16);
    k.h = 20; k.floor({ kind: "dirt", x0: -70, x1: k.w + 70, z0: -30, z1: k.d + 40, y: -17, slab: 0, c: C3("#4b5262", "#505766", "#3b4252", "#50525e") });
    // 天花板裡面：屋樑、吊著管子的鐵條
    k.use("wood"); [-8, 62, 152, 238, 300].forEach(x => k.box(x, -16.6, k.d / 2, 8, 9, k.d + 70, "=#5d5560", { r: .6 })); k.use("metal"); [[60, 74], [60, 112], [170, 18], [240, 18], [146, 64], [212, 64], [230, 92], [230, 126]].forEach(([x, z]) => k.rod([x, -16, z], [x, 18, z], .5, "=#6f7a88", { seg: 6 }));
    // 管子的地板和牆：靠裡面的牆高、靠我們這一邊的只留一條邊
    k.use("metal"); DUCTS.forEach(([a, b, c, d]) => k.box((a + c) / 2, -3, (b + d) / 2, c - a + 3, 2.9, d - b + 3, k.c(IN), { r: .2, seg: 1 })); const wall = (x0, z0, x1, z1, h) => { k.box((x0 + x1) / 2, -3, (z0 + z1) / 2, Math.abs(x1 - x0) + 1.6, h + 3, Math.abs(z1 - z0) + 1.6, k.c(TIN), { r: .4, seg: 1 }); k.box((x0 + x1) / 2, h - .4, (z0 + z1) / 2, Math.abs(x1 - x0) + 2.8, 1.2, Math.abs(z1 - z0) + 2.8, k.c(TIN, .16), { r: .4, seg: 1 }); };
    const xs = [...new Set(DUCTS.flatMap(r => [r[0], r[2]]))].sort((a, b) => a - b), zs = [...new Set(DUCTS.flatMap(r => [r[1], r[3]]))].sort((a, b) => a - b), run = (list, at) => { let s = null; list.forEach((v, i) => { if (!i) return; const on = at((list[i - 1] + v) / 2); if (on && s === null) s = list[i - 1]; if (s !== null && (!on || i === list.length - 1)){ at.done(s, on ? v : list[i - 1]); s = null; } }); };
    zs.forEach(z => [[-.5, 1], [.5, -1]].forEach(([e, f]) => { const at = x => !inside(x, z + e) && inside(x, z + e + f); at.done = (a, b) => wall(a - 1, z, b + 1, z, f > 0 ? 15 : 1.6); run(xs, at); })); xs.forEach(x => [[-.5, 1], [.5, -1]].forEach(([e, f]) => { const at = z => !inside(x + e, z) && inside(x + e + f, z); at.done = (a, b) => wall(x, a, x, b, x === 276 && f < 0 ? 1.6 : 11); run(zs, at); }));
    // 一節一節的接縫、螺絲、灰
    k.use("noline"); DUCTS.forEach(([a, b, c, d]) => { const long = c - a > d - b; for (let i = (long ? a : b) + 14; i < (long ? c : d) - 4; i += 18){ const [x, z] = long ? [i, (b + d) / 2] : [(a + c) / 2, i]; if (DUCTS.filter(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]).length > 1) continue; k.box(x, -.05, z, long ? .9 : c - a, .2, long ? d - b : .9, k.c(IN, -.2), { r: 0, seg: 1 }); } }); const q = K.rng(9); k.use("plain"); DUCTS.forEach(([a, b, c, d]) => { for (let i = 0; i < (c - a) * (d - b) / 260; i++) k.flat(a + 3 + q() * (c - a - 6), .05 + i * .002, b + 3 + q() * (d - b - 6), 1.4 + q() * 3, 1 + q() * 2, k.c(IN, q() < .7 ? .12 : -.14)); }); k.at(68, .2, 92, 0, () => { k.use("noline"); k.flat(0, 0, 0, 6, 2.2, "=#8a6a50"); });
    // 進來的洞（梯子的頂端）、越來越窄的岔路（風往裡吸）
    k.use("plain"); k.box(20, -.04, 93, 11, .2, 20, "=#10151c", { r: 0, seg: 1 }); k.use("metal"); [86, 100].forEach(z => k.rod([20, .4, z], [20, 13, z], .8, "=#8a6a50")); k.rod([20, 12.6, 86], [20, 12.6, 100], .8, "=#a07c5e"); k.box(34, 0, 35, 5, 11, 20, "=#10151c", { r: 0, seg: 1 }); [[37.4, 27], [37.4, 43]].forEach(([x, z]) => k.box(x, 0, z, 7, 12, 5.4, k.c(TIN, -.1), { r: .4, seg: 1 })); k.at(41, 0, 35, 90, () => F.meshplate(k, { w: 11, h: 9 })); const dust = [0, 1, 2, 3, 4].map(i => k.part(0, 3 + i * 1.4, 28 + i * 3.4, () => k.pic(0, 0, 0, 9, 1.1, cut((g, w, h) => { const u = g.createLinearGradient(0, 0, w, 0); u.addColorStop(0, "rgba(230,240,248,0)"); u.addColorStop(.5, "rgba(230,240,248,.8)"); u.addColorStop(1, "rgba(230,240,248,0)"); g.fillStyle = u; g.fillRect(0, 0, w, h); }), { cut: 1, air: 1, lit: 1, rx: -30 }))); k.tick(t => dust.forEach((d, i) => { d.position.x = 104 - (t * 26 + i * 19) % 60; })); k.mark("d23_fork", 82, 8, 35);
    // 盡頭的鐵網：外面有光
    k.at(277, 1, 109, -90, () => F.meshvent(k, { w: 20, h: 12, lit: 1, tilt: (t, o) => kick(t) })); k.beam({ from: [277, 7, 109], to: [236, 2, 109], r0: 6, r1: 13, c: "#ffe2a0", a: .3 }); k.light(262, 18, 109, { s: 0, k: .5, dz: 0, c: "#ffdf9c" }); k.mark("o23_grille", 274, 15, 108);
    // 螢光箭頭：許知夏的手電筒切成紫外光才看得到
    [[58, 93, 0], [94, 93, 0], [122, 62, 90], [152, 35, 0], [192, 58, -90], [192, 88, -90], [222, 109, 0]].forEach(([x, z, ry]) => { const g = k.part(x, 0, z, () => k.at(0, 0, 0, ry, () => F.glowarrow(k, {}))); let v = 0; k.tick(t => { v = uv(t); g.visible = v > .3; }); }); k.light(192, 12, 74, { s: 0, k: .45, dz: 0, c: "#b48cff", on: () => got("o23_arrows") || C23T.has("xu3") }); k.mark("o23_vent", 122, 9, 58); k.mark("o23_arrows", 192, 9, 104);
    handlamp(k, { at: [122, 60], k: .4, r: 22, ahead: 26 });
    return { ...DIM, view: 230, edge: k.d + 24, up: 6, tags: { shaft: [16, 16, 93], control: [278, 20, 109] }, block: [[0, -8, 288, 20], [0, -8, 10, 140], [0, 110, 180, 140], [0, 50, 106, 76], [138, 50, 176, 140], [208, 50, 288, 94], [0, 124, 288, 140], [281, -8, 296, 140]], stand: { o23_grille: [246, 115], d23_fork: [118, 41] }, gait: () => "crawl" };
  }, () => (got("o23_arrows") ? "a" : "") + (C23T.has("xu3") ? "u" : ""));

  /* ---------- 一樓控制室（機房）：兩格監視器、門禁面板和紅色的大按鈕、翻開的操作手冊；牆上面的通風口被踢開，鐵網掉在地上 ---------- */
  const LOBCAM = (g, w, h) => { grad(g, 0, 0, w, h, ["#7f9a90", "#6a847c"]); R(g, 0, h * .56, w, h * .44, "#a39f92"); R(g, w * .06, h * .2, w * .42, h * .5, "#4f7a6c"); R(g, w * .1, h * .25, w * .34, h * .3, "#a8c4bc"); O(g, w * .2, h * .46, w * .05, "#e0b48c"); R(g, w * .14, h * .52, w * .12, h * .1, "#7f9cc4"); R(g, w * .32, h * .4, w * .1, h * .12, "#bfe4ff"); R(g, w * .62, h * .16, w * .26, h * .46, "#3f4c58"); R(g, w * .64, h * .19, w * .22, h * .43, "#8fa4b4"); R(g, w * .745, h * .19, w * .01, h * .43, "#3f4c58"); };
  const SIDECAM = (g, w, h) => { grad(g, 0, 0, w, h, ["#6f7f88", "#56646e"]); R(g, 0, h * .6, w, h * .4, "#8c877c"); R(g, w * .34, h * .12, w * .32, h * .54, "#3d4a55"); R(g, w * .37, h * .16, w * .26, h * .5, "#7d8b98"); O(g, w * .59, h * .42, w * .02, "#e9b949"); R(g, w * .4, h * .03, w * .2, h * .07, "#3f8f72"); T(g, "側門", w * .5, h * .068, h * .06, "#ffffff", { b: 900 }); P(g, [[w * .3, h * .7], [w * .7, h * .7], [w * .84, h], [w * .16, h]], "rgba(255,250,220,.16)"); };
  const MANUAL = [(g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "緊急操作", w / 2, h * .12, h * .1, "#c8302a", { b: 900 }); scrib(g, w * .1, h * .24, w * .8, 7, h * .1, "#9aa4b8"); }, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "B1 全區鎖定", w / 2, h * .13, h * .11, "#2b3350", { b: 900 }); O(g, w * .5, h * .42, h * .15, "#f6c21c"); O(g, w * .5, h * .42, h * .11, "#e2453a"); T(g, "按住 3 秒", w / 2, h * .7, h * .1, "#c8302a", { b: 900 }); scrib(g, w * .14, h * .8, w * .72, 2, h * .08, "#9aa4b8"); P(g, [[w * .8, 0], [w, 0], [w, h * .16]], "#e4dcc4"); L(g, [[w * .8, 0], [w, h * .16]], "#c9bfa6", h * .012); }];
  room("archive", "control", (k, ph) => {
    const C = k.o.clip, RED = !!k.o.dark, out = !C && (RED || OUT()), WL = C3("#d5dfd6", "#d8e0d8", "#bcc8bd", "#d6dcc9"), LOW = C3("#7fa89a", "#8ab0a2", "#638c7e", "#7ea591");
    k.room({ h: 66, wall: { c: WL, base: LOW, crown: "#eaf1ea", dado: { h: 18, c: LOW, kind: "paint", rail: "=#5a8a7a" } }, ...pale(k, "#f4f4dc", "#b4dcc0", { h: 18, kind: "paint", rail: "=#7ea591" }), floor: { kind: "tile", c: C3("#c2cbc4", "#c6cec7", "#a5b0a8", "#c6c9b8"), c2: C3("#b7c1ba", "#bcc5be", "#99a59d", "#bbbfae"), size: 19, vary: .03 }, gap: [[40, 80]], lip: LOW });
    damp(k, 196, 20, 46, 34, 7, 3); k.zone("L", () => damp(k, -40, 24, 50, 38, 14, 3)); k.zone("R", () => damp(k, 40, 22, 50, 40, 18, 3));
    // 沿著天花板的水管、電線管
    [[62.6, "#d8574a"], [59.4, "#4a86c8"], [56.4, "#9aa6ae"]].forEach(([y, c], i) => { k.use("metal"); k.rod([0, y, 2.2], [i === 2 ? 186 : 224, y, 2.2], 1.2, c, { seg: 12 }); [30, 90, 150, 176].forEach(x => k.box(x + i * 3, y - 1.8, 1.6, 1.6, 3.6, 3.2, "=#7f8c94", { r: .3, seg: 1 })); });
    // 監視器：左邊是大門和警衛室，右邊是側門
    k.put("camwall", 52, 0, { y: 25, nx: 2, ny: 1, u: 30, v: 22, list: [LOBCAM, SIDECAM], names: ["大門・警衛室", "側門"] }); k.mark("cctv23_gate", 68, 46, 5);
    // 門禁面板
    const shut = o => !!(o.lockOn ?? out); k.at(141, 8, .3, 0, () => F.gatepanel(k, { w: 86, h: 45, locked: shut, air: o => C ? !!o.air : !shut(o), scale: o => C ? !!o.scale : out, logged: o => !C ? 2 : !shut(o) ? 0 : o.air ? 1 : 2 })); k.mark("doc23_locklog", 114, 27, 10); k.mark("o23_panel", 146, 40, 11);
    // 桌子：操作手冊、鍵盤、一杯冷掉的茶；椅子
    k.put("desk", 50, 20, { w: 64, d: 18, h: 17, l: "drawers", r: "legs", c: IRON }); k.at(32, 17.2, 21, 5, () => F.openbook22(k, { w: 9, d: 12, c: "#c8463a", l: MANUAL[0], r: MANUAL[1] })); k.mark("d23_desk", 33, 22, 22); k.put("keyboard", 56, 23, { y: 17.2 }); k.put("cup", 73, 19, { y: 17.2, c: "#5a9a86", fill: "#a87a3c" }); if (!C) k.at(66, 0, 40, -150, () => F.office(k, { c: "#5a6a7a", c2: "#46525f" }));
    // 踢開的通風口：你們踩著鐵櫃爬下來，櫃子上都是灰手印（沒有爬出來的話通風口好好的，地上都是別人踩進來的鞋印）
    k.at(207, 42, .4, 0, () => F.meshvent(k, { w: 19, h: 13, mesh: "bars", ...(out ? { off: 1 } : {}) })); k.put("filecab", 206, 9, { w: 24, d: 15, h: 30, n: 3, c: "#7f95a6" });
    if (out){ k.at(206, 30.3, 9, 0, () => { k.use("noline"); [[-6, 1, 20], [2, -2, -14], [5, 3, 34]].forEach(([x, z, a]) => k.at(x, 0, z, a, () => { k.flat(0, .06, 0, 1.6, 1.4, "=#8b8578"); [-1.2, -.4, .4, 1.2].forEach(e => k.flat(e, .07, -1.9, .32, 1, "=#8b8578")); })); }); k.at(196, .5, 46, 24, () => k.tilt(0, 0, 0, 0, -88, 6, () => F.meshplate(k, { w: 19, h: 13 }))); k.use("noline"); const q = K.rng(6); for (let i = 0; i < 22; i++) k.flat(178 + q() * 42, .08 + i * .003, 24 + q() * 34, .6 + q() * 2.2, .4 + q() * 1.4, "=#a39c8c"); } else if (!C) [[[52, 74, 176], [58, 62, 172], [70, 50, 128], [88, 42, 112], [106, 36, 112], [124, 30, 128], [136, 24, 160]], [[72, 72, 196], [66, 58, 178], [84, 58, 100], [108, 52, 98], [132, 46, 112], [152, 36, 146], [160, 24, 176]]].forEach(pts => k.at(0, .1, 0, 0, () => F.prints(k, { c: "#8a7f6c", pts })));
    k.zone("R", () => { k.at(54, 20, .4, 0, () => F.fusebox(k, { w: 20, h: 26 })); }); k.at(14, 0, 62, 24, () => F.extinguisher(k, {})); k.near(() => doormat(k, 60, 72, 34, 9, "#6f8a7c"));
    ceil(k, 60, 42, .85, "#fbfff2"); ceil(k, 160, 42, .85, "#fbfff2");
    if (RED){ k.light(100, 36, 30, { s: 0, k: .5, dz: 0, c: "#ff7a62", on: () => 1 }); }
    return { ...(RED ? { night: () => true, nightL: { key: "#c4b4c8", k: .34, sky: "#b4b0cc", land: "#74606e", h: .6, env: .36 } } : { night: () => true, nightL: { key: "#fdfae8", k: .82, sky: "#f2f6ea", land: "#a7a492", h: .84, env: .6 } }), view: 230, tags: { lobby2: [60, 10, 80] }, stand: { cctv23_gate: [56, 114], doc23_locklog: [94, 90], o23_panel: [176, 88], d23_desk: [62, 118] },
      poses: C ? [] : [{ at: [150, 104], x: 98, z: 66, head: -24 }],
      // 剛從通風口掉下來：小吳坐在地上喘氣，許知夏看著面板上的紅燈
      wear: dusty(o => ph >= 2 || !!o.dark, ph >= 2), dress: (p, o) => !o.dark ? null : p.id === "wu" ? { x: 174, y: 58 + 60, head: -36, mood: "tired", ...CLIP3.pose("floor+none", p.L), talking: p.act === "talk" } : p.id === "xu" ? { x: 126, y: 58 + 54, head: p.act === "talk" ? 26 : 136, turn: 20 } : p.id === "_you" ? { x: 86, y: 58 + 62, head: 54 } : null, shot: (ppl, o) => o.dark && o.cast ? { x: 138, y: 58 + 40, w: 190, pitch: 13, up: 28 } : null };
  }, o => (o.dark ? "d" : "") + (OUT() ? "g" : ""));

  /* ---------- 側門外：下過雨的紅土地、一道機車的胎痕、門口的保麗龍箱、釘死的窗戶、門上的監視器、巷口纏著蜘蛛網的路燈 ---------- */
  room("archive", "gate", (k, ph) => {
    const C = k.o.clip, DRY = !!k.o.noTracks, WL = C3("#8f9cb4", "#94a1b6", "#717e98", "#a3a5b0"), LOW = C3("#5f7288", "#667990", "#4b5d74", "#6a7484"), MUD = { ...C3("#8c5e58", "#92655e", "#6e4a48", "#8f625a"), block: "=#7d655e" }, MUD2 = { ...C3("#7c5250", "#825955", "#5f3f40", "#7f5650"), block: "=#6f5954" };
    k.outdoor({ h: 64, z0: -8, far: SKY3.far("night", "harbor"), fz: -130, fy: 0, fh: 150, out: 130 }); k.floor({ kind: "dirt", c: MUD, x0: -110, x1: k.w + 130, z0: 0, z1: 170, slab: 0 });
    k.wallRun({ a: -110, b: 250, h: 62, c: WL, pat: "tile", base: LOW, crown: LOW, dado: { h: 16, c: LOW, kind: "stone", rail: LOW }, open: [[44, 70, 0, 47]] }); k.tall(() => k.at(0, 61, 0, 0, () => k.wallRun({ a: -110, b: 250, h: 52, c: WL, base: 0, crown: LOW }))); k.use("wall"); k.box(250.8, 0, -40, 7, 62, 80, k.c(WL, -.12), { r: .4, seg: 1 }); k.tall(() => k.box(250.8, 61, -40, 7, 52, 80, k.c(WL, -.12), { r: .4, seg: 1 })); damp(k, 90, 26, 60, 34, 6, 3, "60,70,90"); damp(k, 190, 18, 56, 40, 13, 3, "60,70,90"); damp(k, 16, 20, 50, 40, 23, 3, "60,70,90");
    // 側門：兩級台階、門燈、門上的監視器
    k.use("stone"); k.box(57, 0, 8, 88, 2.4, 19, C3("#a3abb8", "#a8b0bc", "#868f9d"), { r: .5 }); k.box(57, 2.2, 4.6, 82, 2.4, 11, C3("#b1b9c4", "#b5bdc7", "#949dab"), { r: .5 }); k.at(0, 4.2, 0, 0, () => k.doorway(45, 69, 42, { kind: "metal", c: C3("#7f90a6", "#8595aa", "#64748c"), frame: LOW, beyond: "#e6ecd2", deep: 18 }, "lobby2")); k.use("metal"); k.tilt(57, 52, 0, 0, 12, 0, () => k.box(0, 0, 6, 36, 1.3, 12.4, C3("#6f8296", "#76889b", "#586a80"), { r: .5 }));
    k.pic(31, 26, .9, 13, 17, (g, w, h) => { R(g, 0, 0, w, h, "#f4f0e0"); T(g, "側", w / 2, h * .26, h * .34, "#2b3350", { b: 900 }); T(g, "門", w / 2, h * .68, h * .34, "#2b3350", { b: 900 }); }, { k: 14 }); k.put("cam", 82, 3, { y: 54, turn: -14 }); k.use("plain"); k.ball(79.6, 55.2, 9.6, .8, .8, .6, "=#ff4a3a", { a: 10, b: 8, mat: "glow" }); k.mark("d23_cam", 82, 50, 8);
    // 釘死的窗戶、排水管、靠在牆邊的舊腳踏車
    [118, 160, 202].forEach((x, i) => k.at(x, 27, .3, 0, () => F.boardup(k, { w: 28, h: 23, n: 4, seed: 4 + i * 3, lit: () => 0 }))); k.put("drainpipe", 239, 0, { h: 60, c: "#66768c" }); k.at(214, 0, 11, 4, () => F.rustbike(k, {}));
    // 紅土地：水窪、胎痕（從門口一路拉到巷子）、草叢
    k.use("noline"); const q = K.rng(8); for (let i = 0; i < 40; i++) k.flat(-60 + q() * 420, .06 + i * .002, 22 + q() * 130, 3 + q() * 9, 1.6 + q() * 4, k.c(MUD2, q() < .3 ? .08 : 0)); [[120, 62, 36, 12], [244, 34, 26, 9], [24, 50, 22, 9]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: "=#5a74a8" }));
    if (!DRY){ k.at(182, .12, 41, -13, () => F.treadmark(k, { w: 238, h: 14, c: "#3c211e" })); k.mark("o23_tire", 128, 4, 30); } [[-10, 6, 26], [140, 4, 18], [270, -14, 40], [300, 14, 34]].forEach(([x, z, w], i) => k.at(x, 0, z, 0, () => F.reeds(k, { w, n: 7, h: 13, seed: 3 + i, wind: 1, c: "#5f8a6a" })));
    // 保麗龍箱：蓋子一掀，半箱冰水
    const lid = opened(k, "o23_icebox", "rummage", 142, 24, 16); if (!k.o.tape) k.at(118, 0, 13, 5, () => F.foambox(k, { open: (t, o) => C ? 0 : lid(t) })); k.mark("o23_icebox", 118, 19, 15);
    // 巷口的路燈、翻胎痕的石膏
    k.put("streetLamp", 268, 16, { h: 66, arm: -1, c: "#5a6a84", light: { k: 1.2, s: 70 } }); k.at(263.6, 63, 16.6, 0, () => F.webcorner(k, { r: 11, flip: 1 })); k.mark("d23_lamp", 262, 36, 17); if (!C && !k.o.tape) k.at(172, .2, 38.5, -13, () => F.plastercast(k, {}));
    if (k.o.tape){ k.use("metal"); [[166, 30], [150, 78], [252, 30]].forEach(([x, z]) => { k.rod([x, 0, z], [x, 22, z], .8, "#f0b93a", { seg: 8 }); k.turn(x, 0, z, [[0, 0], [4, 0], [4, .8], [0, 1.4]], "#4a5264", { seg: 16 }); }); k.put("tape", 0, 0, { a: [166, 19, 30], b: [252, 19, 30] }); k.put("tape", 0, 0, { a: [166, 19, 30], b: [150, 19, 78] }); }
    k.light(57, 46, 14, { s: 0, k: .5, dz: 0, c: "#ffeab8" });
    return { ...SKY3.light("night"), view: 250, edge: k.d + 30, tags: { lobby2: [57, 40, 8] }, ground: (x, z) => x > 12 && x < 102 && z < 17.6 ? z < 10 ? 4.8 : 2.4 : 0, stand: { o23_icebox: [142, 82], d23_lamp: [238, 112], d23_cam: [100, 100] },
      poses: C ? [] : [{ at: [180, 96], x: 208, z: 35, head: -66 }],
      // 收工之後：三個人坐在台階上，陳葵跑過來
      wear: dusty(o => ph >= 2 || !!o.tape, 1), shot: (ppl, o) => o.tape ? { x: 84, y: 58 + 26, w: 176, pitch: 13, up: 25 } : null, dress: (p, o) => { if (!o.tape) return null; const x = { xu: 27, _you: 57, wu: 87 }[p.id]; return x ? { x, y: 58 + 12 + sitz({ id: E3.style }), up: 0, mood: p.act === "talk" ? p.mood : "tired", ...CLIP3.pose("step23+none", p.L), head: p.id === "xu" ? 34 : p.id === "wu" ? -22 : 8, talking: p.act === "talk" } : { x: 131, y: 58 + 40, head: -62, mood: "worried" }; } };
  }, o => (o.noTracks ? "n" : "") + (o.scooter ? "s" : "") + (o.tape ? "t" : ""));

  /* ---------- 阿珠冰店（南澳漁港）：剉冰機、紅豆、大冰磚、熟客的集點卡；左邊的鐵門拉下一半，送貨的機車停在門口 ---------- */
  const CARDS = ["阿德", "秀蘭", "", "建安", "小胖", "陳媽"], STAMPS = [7, 4, 10, 6, 3, 8];
  const CARD = i => (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); R(g, 0, 0, w, h * .2, i === 2 ? "#7f8a5a" : "#4aa8d8"); T(g, "阿珠冰　集點卡", w / 2, h * .11, h * .12, "#ffffff", { b: 900 }); if (i === 2){ g.fillStyle = "#4a5236"; g.beginPath(); g.ellipse(w * .5, h * .4, w * .15, h * .15, 0, Math.PI, 0); g.fill(); RR(g, w * .47, h * .385, w * .26, h * .035, h * .015, "#4a5236"); } else T(g, CARDS[i], w / 2, h * .36, h * .2, "#2b3350", { b: 900 }); for (let j = 0; j < 10; j++){ const x = w * (.14 + (j % 5) * .18), y = h * (.62 + Math.floor(j / 5) * .22); O(g, x, y, h * .085, "#e6e0cc"); if (j < STAMPS[i]) O(g, x, y, h * .07, "#e2574a"); } };
  const PRICES = [["剉冰", "40"], ["紅豆牛奶", "55"], ["芒果", "80"], ["花生", "50"], ["粉圓", "45"], ["八寶", "60"]];
  room("ice", "iice", (k, ph) => {
    const C = k.o.clip, WL = C3("#e4f3f6", "#e6f2f4", "#cbdfe4", "#e6eee6"), BLUE = C3("#4aa8d8", "#5aafd9", "#2f86b8", "#4aa2cc"), FL = C3("#e6e0d0", "#e6e1d4", "#cbc4b2", "#e6dcc6"), OUTF = C3("#a7a3b4", "#aba8b6", "#878399", "#a8a0a6");
    k.room({ h: 66, wall: { c: WL, pat: "tile", base: BLUE, crown: "#ffffff", dado: { h: 16, c: BLUE, kind: "paint", rail: "=#2f86b8" } }, floor: { kind: "tile", c: FL, c2: C3("#d9e6e6", "#dce7e7", "#b9cccf", "#d6e0d6"), size: 15, z1: 46 }, ways: [{ side: "L", at: [6, 42], H: 47, kind: "hole" }], holes: [[64, 90, 0, 46]], gap: [[-8, 264]], lip: 0 });
    k.floor({ kind: "paving", x0: 0, x1: k.w, z0: 46, z1: k.d + 40, slab: 0, c: OUTF, size: 20 }); k.use("metal"); k.box(k.w / 2, -.1, 46, k.w, .5, 2.2, "=#8a95a4", { r: .1, seg: 1 }); S2.forEach(s => { k.use("stone"); k.box(k.w / 2 + s * 125, 0, 46, 8, 22, 8, k.c(BLUE, -.1), { r: .6 }); });
    // 招牌、價目表、掛著「冰」字布簾的小廚房
    k.at(152, 51, 1, 0, () => F.lightsign(k, { w: 96, h: 14, d: 4, t: "阿　珠　冰", bg: "#2f86c8", tc: "#ffffff", edge: "#ffffff", lit: 1 })); PRICES.forEach(([t, p], i) => k.at(178 + (i % 3) * 24, 38 - Math.floor(i / 3) * 11, .6, 0, () => { k.use("wood"); k.box(0, 0, .6, 22, 9.4, 1.2, "=#ffffff", { r: .6 }); k.pic(0, .5, 1.3, 21, 8.4, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, t, w * .36, h * .54, h * (t.length > 2 ? .4 : .56), "#c8302a", { b: 900 }); T(g, p, w * .84, h * .56, h * .56, "#2b3350", { b: 900 }); }, { k: 14 }); }));
    k.zone("T", () => k.doorway(64, 90, 46, { kind: "none", frame: BLUE, beyond: "#f2dcae", deep: 20 })); k.at(77, 45, 2.4, 0, () => F.icenoren(k, { w: 27, h: 18, n: 2, ts: ["冰", "冰"] }));
    // 熟客的集點卡：有一張只畫了一頂帽子
    k.put("board", 34, .4, { y: 21, w: 52, h: 34, kind: "cork", papers: CARDS.map((_, i) => [2.4 + (i % 3) * 16.2, 2 + Math.floor(i / 3) * 15.6, 14.8, 14, CARD(i)]) }); k.mark("o23_cards", 50, 51, 4);
    // 櫃台：剉冰機、蓋著保鮮膜的紅豆、配料
    k.use("plain"); k.box(136, 0, 28, 82, 20.4, 15, k.c(BLUE), { r: k.v(1.4, .5) }); k.pic(136, 3, 35.6, 66, 13, cut((g, w, h) => { [0, 1, 2].forEach(j => { const pts = [[0, h]]; for (let i = 0; i <= 24; i++) pts.push([w * i / 24, h * (.4 + j * .2) + Math.sin(i * .9 + j) * h * .07]); pts.push([w, h]); P(g, pts, ["rgba(255,255,255,.5)", "rgba(255,255,255,.7)", "#ffffff"][j]); }); }), { cut: 1, k: 6 }); k.use("metal"); k.box(136, 20.2, 28, 85, 1.8, 18, k.c(STEELC), { r: .6 });
    k.at(112, 22, 27, 0, () => F.iceshaver(k, { bowl: 1 })); k.mark("d23_shaver", 112, 46, 30); k.at(131, 22, 30, 0, () => F.beanbowl(k, {})); k.at(158, 22, 28, 0, () => F.toppings(k, { w: 34, d: 14, cols: 4, cover: 1 }));
    // 冷凍櫃裡的大冰磚
    k.at(218, 0, 22, 0, () => F.chestfreezer(k, { w: 58, d: 26, h: 24, fill: (q, w, d) => { for (let i = 0; i < 3; i++) q.at(-w * .31 + i * w * .31, 0, 0, i * 4 - 4, () => F.iceblock(q, { w: 14, h: 8, d: 12 })); } })); k.at(204, 24.6, 23, 0, () => { k.use("metal"); k.box(0, 0, 0, 21, .8, 17, k.c(STEELC, -.06), { r: .5, seg: 1 }); k.at(0, .8, 0, 8, () => F.iceblock(k, { w: 14, h: 10, d: 11 })); }); k.at(230, 24.6, 22, -12, () => F.iceblock(k, { w: 9, h: 7, d: 8 }));
    // 紅桌、藍凳；桌上一碗還沒收的冰
    [[68, 62], [111, 62]].forEach(([x, z], i) => { k.use("plain"); k.box(x, 15, z, 30, 1.8, 19, "=#e2453a", { r: k.v(1, .4) }); k.use("metal"); S2.forEach(a => S2.forEach(b => k.rod([x + a * 12, 0, z + b * 7], [x + a * 12, 15.2, z + b * 7], .7, "steel"))); if (!C || i) [[-7, 14], [8, 14]].forEach(([a, b], j) => k.front(() => k.at(x + a, 0, z + b - 1, j * 12, () => F.plasstool(k, { c: "#3f8fd8" })))); }); k.at(106, 16.8, 60, 0, () => F.icebowl(k, { kind: "bean", ate: .7 }), .8);
    // 半拉下來的鐵門：外面是夜裡的漁港
    k.zone("L", () => { k.pic(-24, -1, -22, 74, 52, SKY3.win("night", "harbor"), { lit: 1, k: 4 }); k.use("stone"); k.box(-24, -1.6, -13, 44, 1.6, 18, k.c(OUTF, -.1), { r: 0, seg: 1 }); k.at(-24, 0, -1, 0, () => F.shutter(k, { w: 36, h: 47, down: .46, c: "#a9b8c4" })); });
    // 送貨的機車
    if (!C) k.at(196, 0, 64, 4, () => F.icebike(k, { mud: "=#8c4a3e" }), 1.3); k.mark("o23_scooter", 176, 14, 74); k.front(() => k.at(236, 0, 72, 0, () => F.crate(k, { n: 2, c: "#3f8fd8", empty: 1 }))); k.at(242, 0, 44, 0, () => F.lpg(k, {}));
    ceil(k, 80, 34, .9); ceil(k, 178, 34, .9); k.light(120, 44, 66, { s: 0, k: .5, dz: 0, c: "#fff0c8" });
    return { ...SKY3.lit("night", "warm"), view: 246, edge: k.d + 20, stand: { d23_shaver: [86, 105], o23_cards: [40, 104], o23_scooter: [148, 128] }, poses: C ? [] : [{ at: [176, 104], x: 131, z: 11, up: 5, head: -34 }] };
  });

  /* ---------- 真相重現 ---------- */
  const { at: now, within, soft, lerp, glide, vw, say: SAY, fade } = CLIP3.kit, high = () => E3.style === "toy" || E3.style === "block", onChair = () => high() ? 2 : .6, seatZ = z => z + sitz({ id: E3.style });
  CLIP3.ITEM.foam23 = { way: "up", c: "", two: [7.4, 4.4, 5.2], f(k){ k.at(0, -4.6, 0, 0, () => F.foambox(k, { w: 15, d: 10, h: 7.4, held: 1 })); } };
  CLIP3.ITEM.key23 = { way: "hang", c: "", f(k){ k.use("metal"); k.ring(0, -1.6, 0, 1.5, .34, "steel", { a: 16, b: 6 }); k.box(-.9, -7.4, 0, .9, 4.6, .5, "=#d9b25a", { r: .1, seg: 1 }); k.box(-1.7, -7.2, 0, 1.2, .9, .5, "=#d9b25a", { r: .1, seg: 1 }); k.use("paper"); k.box(1.6, -7.2, .3, 3.4, 4.8, .3, "=#fff6dc", { r: .1, seg: 1 }); } };
  // 按住牆上的按鈕（手比較短的畫風要抬高一點）；用袖子擦：手上沒有布
  const armUp = () => high() ? 42 : 0;
  CLIP3.ARM.push23 = { t: .9, dir: 1, get k(){ const a = armUp(); return [{ sF: 72 + a, eF: 6, tF: 4, lean: 5 }, { sF: 73 + a, eF: 5, tF: 4, lean: 8 }]; } };
  CLIP3.ARM.sleeve23 = { t: .3, dir: 1, get k(){ const a = armUp(); return [{ sF: 76 + a, eF: 14, tF: 18, lean: 6 }, { sF: 78 + a, eF: 6, tF: -10, lean: 7 }]; } };
  const LOB = "archive/lobby", CTRL = "archive/control", IN = { tall: 1 }, COUNT = [.26, .68];
  // 冰店的機車：21:12 停在巷口，發動以後往右邊騎走；23:00 從左邊騎回來，停在店門口
  const ICEBIKE = { o: { id: "bike23" }, make: k => k.at(0, 0, 0, 0, () => F.icebike(k, { mud: "=#8c4a3e", lamp: 1 }), 1.3) }, SEAT = 12.8;
  const backRoad = v => [lerp(-60, 196, v), 92 - 28 * soft(within(v, .52, 1))];
  const bikeAt = q => { const t = now(q), u = q ? q.k : 0; if (t === "21:12:00") return { x: 198 + 210 * within(u, .62, 1) ** 1.8, z: 50, ry: 0, on: u > .5 }; if (t !== "23:00:00") return null; const v = 1 - (1 - within(u, 0, .34)) ** 1.6, [x, z] = backRoad(v), [a, b] = backRoad(Math.min(1, v + .02)); return { x, z, ry: v > .97 ? 4 : Math.atan2(z - b, a - x) / D, on: u < .36 }; };
  const riding = (m, more) => ({ at: [[m.x + 1.6, m.z, SEAT]], pose: "sit+ride", head: 90 + m.ry, turn: 20, ...more });
  const RP23 = CLIP3.cuts({
    // 抱著保麗龍箱進來；邱伯眼睛沒離開電視，手往側門一指
    "19:40:00": q => { const u = q.k, go = u > .62; return { room: LOB, view: glide(vw(104, 46, 184, 15, 24, 4), vw(56, 42, 146, 15, 24, 4), soft(within(u, .16, .8))), opt: { ...IN, tv: true }, door: to => to === "gate" ? within(u, .8, .9) : 0, who: { hatC: { at: go ? [[74, 62], [40, 57], [4, 53]] : [[152, 94], [114, 82], [74, 62]], u: go ? within(u, .64, 1) : within(u, 0, .38), pose: "stand+hold@foam23", head: u > .38 && u < .64 ? -132 : undefined, turn: 24 }, qiuC: { at: [[31, seatZ(22), onChair()]], pose: u > .42 && u < .64 ? "sit+point" : "sit+none", head: u < .34 ? 60 : u < .42 ? 44 : u < .66 ? -34 : 60, turn: 6 } } }; },
    // 上樓巡邏：警衛室空了，電視還開著
    "20:15:00": q => { const u = q.k; return { room: LOB, view: glide(vw(76, 42, 160, 15, 25, 4), vw(56, 34, 132, 15, 25, 4), soft(within(u, .5, 1))), opt: { ...IN, tv: true, away: u > .14 }, who: { qiuC: u > .86 ? null : u < .14 ? { at: [[31, seatZ(22), onChair()]], pose: "sit+none", head: 60 } : { at: [[32, 24], [38, 48], [88, 74], [210, 82]], u: within(u, .16, .86), pose: "stand+carry@torch" } } }; },
    // 戴帽子的男人從側門繞回來，拉開沒鎖的抽屜
    "20:16:00": q => { const u = q.k, w = within(u, .02, .4); return { room: LOB, view: glide(vw(44, 38, 140, 15, 24, 10), vw(38, 24, 84, 17, 21, 14), soft(within(u, .22, .62))), opt: { ...IN, tv: true, away: 1, pull: soft(within(u, .46, .6)), taken: u > .72 }, door: to => to === "gate" ? 1 - within(u, .16, .3) : 0, who: { hatC: { at: [[-4, 53], [12, 53], [29, 44], [27, 20]], u: w, pose: u < .43 ? "stand" : u < .72 ? "stand+reach" : "stand+hold@key23", head: w < 1 ? undefined : u > .84 ? 34 : 98, turn: 26 } } }; },
    // 按住三秒，紅燈亮了；再把通風關掉
    "21:10:00": q => { const u = q.k, vent = u > .74; return { room: CTRL, view: glide(vw(112, 34, 170, 13, 25, 24), vw(150, 16, 112, 13, 27, 34), soft(within(u, .02, .3))), opt: { ...IN, lockOn: u > COUNT[1], air: u < .9 }, who: { hatC: { at: vent ? [[136, 24], [158, 24]] : [[58, 88], [76, 58], [136, 24]], u: vent ? within(u, .75, .84) : within(u, 0, .24), pose: u > .25 && u < .72 || u > .85 && u < .96 ? "stand+push23" : "stand", head: u < .24 || u > .75 && u < .84 ? undefined : 148, turn: 24, mood: "angry" } } }; },
    // 用袖子擦掉指紋；一片魚鱗卡在按鈕旁邊
    "21:10:30": q => { const u = q.k, view = glide(vw(150, 16, 104, 13, 27, 34), vw(150, 16, 96, 13, 27, 34), soft(u)), opt = { ...IN, lockOn: true, air: false, scale: u > .42 }; return { room: CTRL, view, opt, split: u > .46 ? [{ room: CTRL, who: ["hatC"], view, rect: [0, 0, 1, 1] }, { room: CTRL, who: [], view: vw(149.4, 10, 9, 4, 27, 0), rect: [.655, .15, .32, .4], name: "放大" }] : undefined, who: { hatC: { at: [[136, 24]], pose: u < .7 ? "stand+sleeve23" : "stand", head: u < .74 ? 148 : 92, turn: 24, mood: "angry" } } }; },
    // 從側門出去，騎上冰店的機車，往漁港的方向走
    "21:12:00": q => { const u = q.k, m = bikeAt(q); return { room: "archive/gate", view: glide(vw(104, 30, 178, 13, 25, 6), vw(196, 38, 164, 13, 24, 6), soft(within(u, .1, .6))), opt: { ...IN, noTracks: true, scooter: true }, door: within(u, 0, .08) - within(u, .16, .28), who: { hatC: u < .5 ? { at: [[57, -8, 4.8], [57, 9, 4.8], [57, 15, 2.4], [62, 24, 0], [190, 36, 0]], u: within(u, .04, .46) } : riding(m) } }; },
    // 把車騎回冰店
    "23:00:00": q => { const u = q.k, m = bikeAt(q); return { room: "ice/iice", view: glide(vw(124, 44, 214, 14, 25, 0), vw(146, 34, 134, 14, 26, -16), soft(within(u, .12, .5))), opt: IN, who: { zhuC: { at: [[134, 11, 6]], pose: "stand", head: u < .3 ? 40 : 20, mood: u > .6 ? "worried" : "plain" }, hatC: u < .38 ? riding(m) : { at: u < .84 ? [[184, 48], [150, 54]] : [[150, 54], [138, 84], [70, 96]], u: u < .84 ? within(u, .38, .47) : within(u, .86, 1), pose: "stand", head: u < .47 || u > .86 ? undefined : -112, turn: 26, mood: "worried" } } }; }
  }, { cars: q => bikeAt(q) ? { bike: { x: 0 } } : {}, car: (x, q) => { const { on, ...m } = bikeAt(q); return { ...m, ...(on ? { beam: [30, 70, 46] } : {}), ...ICEBIKE }; },
    over: (g, w, h, q, scr) => { const t = now(q), u = q.k;
      if (t === "21:10:00" && u > COUNT[0] && u < COUNT[1] + .05){ const v = within(u, ...COUNT), n = Math.min(3, 1 + Math.floor(v * 3)), [px, py] = scr(160, 37, 10), x = px * w, y = py * h, r = h * .08; g.fillStyle = "rgba(28,24,40,.78)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = v < 1 ? "#ffcf4a" : "#ff6a52"; g.lineWidth = r * .2; g.beginPath(); g.arc(x, y, r * .8, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2); g.stroke(); T(g, String(n), x, y + r * .06, r * 1.1, "#ffffff", { b: 900 }); }
      if (t === "23:00:00") SAY(g, w, h, scr(150, 47, 54), "阿珠姨，我要出去一陣子。", fade(u, .48, .86), .13, -.02); } });
  ["c23_lobby", "c23_control", "c23_gate", "c23_ice"].forEach(id => CLIP3.stage("archive:" + id, RP23));
})();
