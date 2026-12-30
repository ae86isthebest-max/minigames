/* =========================================================
   第 27 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case27_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 安全門、酒精燈的櫃子、燒掉的桌子、藥品櫃、試卷保管櫃、大影印機、火警總機、布條、講義架在 style3d/school3.js
   - 走廊、準備室有兩種樣子：火災以前（before，監視器片段和真相動畫用）、火災以後（走得進去的）
   - 補習班的教室（CLASS27）只有監視器片段看得到；校長室也是最後推理的地方
   ========================================================= */
(() => {
  const EP27 = typeof CASES !== "undefined" && CASES.find(c => c.id === "chemlab");
  if (!EP27 || !EP27.world || !EP27.world.sci || !EP27.world.sci.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, LIST = ART2D.listed, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, scrib, cut, Y1, sitz, cast, opened, pale, frameway } = NOTE3, room = NOTE3.room("chemlab"), got = NOTE3.got;
  const lookOf = id => EP27.suspects.find(q => q.id === id).look, W = EP27.looks, actor = NOTE3.actor(W);

  /* ---------- 人物 ---------- */
  // 學生的深藍色制服、甘志遠的深藍西裝、火場鑑識人員的外套：都給原色，才不會變成夥伴的藍色
  LOOK3.tailor(EP27, { shi: "zip", bohan: "open", bohanC: "open" });
  const UNI = { coat: "=#3b4866", bottom: "=#333e58", top: "#f8f6ef" };
  [lookOf("bohan"), W.bohanC].forEach(q => { q.d3 = { ...q.d3, ...UNI }; }); [lookOf("yutong"), W.ytC].forEach(q => { q.d3 = { ...q.d3, ...UNI, bottom: "=#3b4866" }; });
  [lookOf("gan"), W.ganC, W.ganB].forEach(q => { q.d3 = { ...q.d3, coat: "=#4a5272", bottom: "=#4a5272" }; }); lookOf("shi").d3 = { coat: "=#454d60", bottom: "=#3c4354" };
  const high = () => E3.style === "toy" || E3.style === "block";
  // 康老師和溫老師在資料裡是同一個樣子：給康老師棕色的頭髮、淺綠色的上衣，畫面上才分得出來
  lookOf("kang").d3 = { ...lookOf("kang").d3, hair: "=#7a4c34", top: "=#93bfa2" };
  [lookOf("shao"), W.shaoC].forEach(q => { q.d3 = { ...q.d3, coat: "=#66796a", bottom: "=#535a66" }; });

  /* =========================================================
     科學館三樓的走廊：左邊樓梯（後牆的洞裡）、化學教室、被撬開的準備室、最右邊綠色的安全門
     ========================================================= */
  const GRN = C3("#86a893", "#90ae9b", "#66866f", "#98b4a2"), CRM = C3("#efe9d6", "#efe9d8", "#dbd4bf", "#f3ebd2"), DOORC = { toy: "=#a87c58", paper: "=#b08a68", comic: "=#b4865c", block: "=#94765c", _: "#80603f" };
  // 從門口看進去：黑漆漆的準備室，裡面一扇裂掉的窗透進來一點光
  const DARKROOM = wet => (g, w, h) => { grad(g, 0, 0, w, h, ["#121016", "#201d24", "#2f2b33"]); R(g, w * .52, h * .14, w * .34, h * .27, wet ? "#55687a" : "#8fb0c4"); L(g, [[w * .52, h * .22], [w * .66, h * .26], [w * .7, h * .14]], "#1a181d", w * .012); L(g, [[w * .66, h * .26], [w * .74, h * .41]], "#1a181d", w * .012); L(g, [[w * .66, h * .26], [w * .86, h * .3]], "#1a181d", w * .01); R(g, w * .68, h * .14, w * .02, h * .27, "#2a2730"); P(g, [[w * .5, h * .56], [w * .88, h * .56], [w * .98, h * .9], [w * .3, h * .9]], "rgba(170,196,214,.13)"); R(g, w * .5, h * .46, w * .42, h * .05, "#0c0b0f"); R(g, w * .53, h * .5, w * .03, h * .2, "#0c0b0f"); R(g, w * .86, h * .5, w * .03, h * .2, "#0c0b0f"); R(g, w * .08, h * .3, w * .16, h * .42, "#17151b"); };
  const SAFETY = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .2, "#e2a32c"); T(g, "實驗室守則", w * .5, h * .11, w * .15, "#ffffff", { b: 900 }); [["#4f9ad8", "戴護目鏡"], ["#e2604e", "不可飲食"], ["#5fae86", "用完歸位"]].forEach(([c, t], i) => { const y = h * (.34 + i * .23); O(g, w * .2, y, w * .1, c); T(g, t, w * .34, y, w * .135, "#2b3350", { a: "left", b: 800 }); }); };
  const HALFTIME = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .24, "#5f93d0"); T(g, "寒假輔導課表", w * .5, h * .13, w * .12, "#ffffff", { b: 900 }); T(g, "高二化學", w * .5, h * .4, w * .16, "#2b3350", { b: 900 }); T(g, "13:30–15:30", w * .5, h * .62, w * .14, "#d8342a", { b: 900 }); T(g, "科 3F", w * .5, h * .83, w * .14, "#2b3350", { b: 900 }); }, KNOCK = (g, w, h) => { R(g, 0, 0, w, h, "#fff1b8"); T(g, "下課後要問問題，", w * .5, h * .24, w * .108, "#2f4aa8", { b: 800 }); T(g, "請敲準備室的門。", w * .5, h * .5, w * .108, "#2f4aa8", { b: 800 }); T(g, "溫", w * .78, h * .8, w * .17, "#2f4aa8", { b: 900 }); };
  room("sci", "corr", (k, ph) => {
    const q = k.o, C = q.clip, before = !!q.before, WL = CRM;
    k.room({ h: 58, wall: { c: WL, base: GRN, crown: "#ffffff", dado: { h: 13, c: GRN, kind: "paint", rail: "#ffffff" } }, floor: { kind: "terrazzo", c: { ...C3("#cdc6b8", "#d0cabd", "#b3aa9a", "#d6cebc"), block: "=#d6cdbd" } }, lip: GRN, ...pale(k, "#f3ebd2", "#b0c6b4", { h: 13, kind: "paint" }), holes: [[6, 52, 0, 47]], ...(C ? { left: 0 } : {}),
      doors: { class: { kind: "flat", c: C3("#a9c0b0", "#b0c4b6", "#8aa292", "#b4cab8"), frame: "#5f8270", H: 43, beyond: "#eef2ea", deep: 14, sign: "化學教室" }, prep: before ? { kind: "flat", c: DOORC, frame: "#5f8270", H: 43, beyond: "#efe9da", deep: 14, sign: "化學準備室" } : { kind: "none", frame: "#3a363c", H: 43, beyond: "#141218", deep: 14, view: DARKROOM(ph) } } });
    if (C) k.floor({ kind: "terrazzo", c: { ...C3("#cdc6b8", "#d0cabd", "#b3aa9a", "#d6cebc"), block: "=#d6cdbd" }, x0: 0, x1: 320, z0: 70, z1: 150, slab: 0, y: .02 });
    [[70, .8], [160, .72], [262, .8]].forEach(([x, a]) => ceil(k, x, 34, a, "#fffaf0"));
    // 樓梯口：往下是二樓的物理教室；天花板上一顆半球形的監視器
    NOTE3.stairwell(k, 6, 52, { wall: WL, step: C3("#d9d2c2", "#dbd5c6", "#bfb7a5"), riser: C3("#b3ab99", "#b7b09f", "#958d7c"), land: C3("#cdc6b8", "#d0cabd", "#b3aa9a"), edge: GRN, rail: "=#cfd8df", steel: 1 }); frameway(k, 6, 52, 47, k.c(GRN)); k.use("plain"); k.box(29, 50.6, .9, 34, 6.2, 1.2, k.c(GRN), { r: .6 }); k.pic(29, 51, 1.6, 32, 5.4, LINES("#5f8a70", [["3F　↓ 2F 物理教室", 1, "#ffffff"]]), { k: 18 }); k.mark("d27_stairs", 29, 22, 1);
    if (!C) k.tilt(65, 56, 8.6, 0, -16, 0, () => F.domecam(k, { arm: 8 })); k.mark("o27_cam", 65, 47, 12);
    // 公佈欄：課表、手寫的紙；牆上兩張海報
    k.at(134, 20, .4, 0, () => F.board(k, { w: 37, h: 25, c: "#a87c54", papers: [[2.6, 3, 14.6, 17.6, HALFTIME], [19.6, 4, 14.8, 15, KNOCK]] })); k.mark("d27_notice", 134, 42, 4); k.put("poster", 264, 1.7, { y: 20, w: 21, h: 27, draw: SAFETY });
    if (!before){
      // 準備室門口：煙燻黑的牆、流出來的黑水、封鎖線
      k.pic(205, 1, .62, 96, 57, cut((g, w, h) => { const G = g.createRadialGradient(w / 2, h * .2, w * .1, w / 2, h * .2, w * .48); [[0, .86], [.4, .62], [.74, .22], [1, 0]].forEach(([s, a]) => G.addColorStop(s, `rgba(40,35,42,${a})`)); g.fillStyle = G; g.fillRect(0, 0, w, h); }), { cut: 1 }); k.at(205, 48, 1, 0, () => { k.use("plain"); k.box(0, 0, 0, 27, 7, 1.4, "=#6d7f94", { r: .5, seg: 1 }); k.pic(0, .5, .8, 25.6, 6, (g, w, h) => { R(g, 0, 0, w, h, "#7a8ca0"); T(g, "化學準備室", w * .5, h * .54, h * .68, "#e9e4da", { b: 900 }); const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, "rgba(34,30,36,.55)"); G.addColorStop(1, "rgba(34,30,36,.1)"); g.fillStyle = G; g.fillRect(0, 0, w, h); }, { k: 16 }); });
      k.pic(207, .2, 27, 70, 52, cut((g, w, h) => { [[.5, .16, .3], [.4, .42, .25], [.62, .46, .26], [.3, .64, .15], [.55, .72, .2], [.78, .7, .11]].forEach(([x, y, r]) => { g.save(); g.translate(w * x, h * y); g.scale(1, .72); const G = g.createRadialGradient(0, 0, 0, 0, 0, w * r); G.addColorStop(0, "rgba(44,42,50,.52)"); G.addColorStop(.7, "rgba(44,42,50,.34)"); G.addColorStop(1, "rgba(44,42,50,0)"); g.fillStyle = G; g.fillRect(-w * r, -w * r, w * r * 2, w * r * 2); g.restore(); }); }), { lay: 1, cut: 1 }); k.put("puddle", 214, 40, { w: 26, d: 9, mat: "gloss", c: "=#6d6a74" });
      k.hang(() => { F.tape(k, { a: [186, 21, 3.4], b: [225, 19, 3.4] }); F.tape(k, { a: [186, 13, 3.8], b: [225, 27, 3.8] }); });
      // 撬下來的門板，斜斜靠在牆邊；田叔從一樓提上來的滅火器倒在地上，噴了一地白粉
      k.at(238, 0, 1, 0, () => F.prydoor(k, {})); k.mark("o27_door", 240, 31, 11);
      k.at(262, 3.9, 15, 0, () => k.tilt(-6, 0, 0, 14, 0, -90, () => { F.extinguisher(k, {}); })); k.pic(281, .2, 21, 34, 20, cut((g, w, h) => { const q = K.rng(3); for (let i = 0; i < 46; i++){ const u = q(); O(g, w * (.1 + u * .8), h * (.5 + (q() - .5) * .8 * u), h * (.05 + q() * .12), "rgba(255,255,255,.5)"); } }), { lay: 1, cut: 1 }); k.mark("o27_ext", 264, 13, 16);
      // 封鎖線前面：三束花、一排燒杯裝的冷咖啡、一張便條紙
      [[150, 9, 14, { f: ["=#ffffff", "=#ffe07a"] }], [153, 18, -6, { f: ["=#f4a6bc", "=#ffffff"], wrap: "=#f6e8cc", rib: "=#6fb0e0", seed: 5 }], [165, 8, 26, { f: ["=#fff3c4", "=#ffffff", "=#c9b6ee"], wrap: "=#e6eef6", rib: "=#8fc08a", seed: 8 }]].forEach(([x, z, a, v]) => k.at(x, 0, z, a, () => F.posy(k, v), .86)); [0, 1, 2, 3].forEach(i => k.at(172.6 + i * 6.2, 0, 18 + (i % 2) * .8, 0, () => F.beakercup(k, { lv: .72, r: 2.4, h: 6 }))); k.tilt(181.6, .1, 26, 3, -34, 0, () => { k.use("paper"); k.box(0, 0, 0, 17, 7, .3, "=#fff4c4", { r: .1, seg: 1 }); k.pic(0, .3, .22, 16.4, 6.4, (g, w, h) => { R(g, 0, 0, w, h, "#fff4c4"); T(g, "老師，溫式咖啡", w * .5, h * .32, h * .32, "#2f4aa8", { b: 800 }); T(g, "我們學會了。", w * .5, h * .71, h * .32, "#2f4aa8", { b: 800 }); }, { k: 18 }); }); k.mark("o27_flowers", 178, 12, 20);
    } else { k.fog({ x0: 188, x1: 222, z0: 3, z1: 18, y: [26, 58], n: 28, w: [20, 36], c: "#5f5a66", a: 1.5, v: 4, seed: 4, on: o => !!o.smoke }); k.fog({ x0: 160, x1: 262, z0: 4, z1: 56, y: [32, 66], n: 34, w: [26, 52], c: "#716b77", a: 1.3, v: 7, seed: 9, on: o => o.smoke > 1 }); }
    // 走廊盡頭的安全門：封條完整
    k.at(296, 0, 0, 0, () => F.firedoor(k, { h: 40 })); k.mark("o27_firedoor", 304, 29, 4);
    return { ...SKY3.inside(ph ? "rain" : "day"), view: 250, stand: { o27_door: [216, 92], o27_firedoor: [280, 92], o27_cam: [78, 88], o27_ext: [244, 90], o27_flowers: [136, 88], d27_notice: [111, 76], d27_stairs: [62, 82] },
      poses: C ? [] : [{ at: [150, 76], act: "cry", x: 126, z: 25, head: 42 }, { at: [276, 84], act: "read", x: 303, z: 50, head: -28 }] };
  }, o => (o.before ? "b" : ""));

  /* =========================================================
     化學教室：昨天的板書還在、瓦斯開關、週期表、酒精燈的玻璃櫃、示範桌、四張實驗桌；右邊是操場那一側的窗
     ========================================================= */
  const TOPS = { toy: "=#d6b48a", paper: "=#dcbb92", comic: "=#e0bc8e", _: "#b8946a" };
  room("sci", "class", (k, ph) => {
    const WL = C3("#e6ebda", "#e8ecdd", "#ced5c2", "#eef0d8"), LOW = GRN, ST = z => [-24, -8, 8, 24].forEach(x => k.at(x, 0, z, 0, () => F.stool(k, { h: 11, r: 4.2, c: "wood" })));
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 14, c: LOW, kind: "tile", rail: "#ffffff" } }, floor: { kind: "tile", c: C3("#c9d0c2", "#cdd3c7", "#adb6a6", "#d3d6c0"), size: 19, vary: .05 }, lip: LOW, ...pale(k, "#eef0d8", "#b4c8b6", { h: 14, kind: "tile" }), gap: [[100, 136]], win: [{ side: "R", z: 38, y: 20, w: 52, h: 28, view: SKY3.win(ph ? "rain" : "day", "city"), frame: "#ffffff", nx: 3 }] });
    [[76, 40], [150, 46], [236, 40]].forEach(([x, z]) => ceil(k, x, z, .78, "#f8fbf4"));
    // 配電箱、大黑板、瓦斯總開關
    k.at(24, 17, 0, 0, () => F.breakers(k, {})); k.mark("o27_breaker", 27, 33, 8);
    k.at(150, 15.4, 0, 0, () => F.greenboard(k, { w: 120, h: 38, c: "#b08a5c", draw: ART2D.chemboard })); k.mark("o27_board", 128, 38, 4);
    k.at(224, 27, 0, 0, () => F.gasvalve(k, { up: 27, down: 27 })); k.mark("o27_gas", 229, 27, 9);
    // 酒精燈的玻璃櫃（二十四盞）、沒開封的酒精；上面是週期表
    k.at(270, 0, 8, 0, () => F.burnercab(k, { w: 46, h: 30, rows: 3, cols: 8, low: 4.4, c: "#b8925f" })); k.at(239.5, 0, 9, 8, () => F.alcoholcan(k, {}), .94); k.mark("o27_burners", 266, 21, 16);
    k.at(270, 33, 0, 0, () => F.poster(k, { w: 46, h: 24, draw: ART2D.periodic })); k.mark("d27_table", 262, 47, 3);
    // 示範桌、四張實驗桌（最後一排靠窗那一張刻了字）
    k.at(150, 0, 18, 0, () => F.demobench(k, { w: 96, d: 20, h: 21, c: TOPS })); k.at(128, 21, 17, -8, () => F.clipboard(k, { w: 9, d: 12, c: "#7d8fa8", draw: LIST("器材登記", ["1/25　溫　歸位", "", ""]) })); k.mark("d27_bench", 129, 12, 30);
    [[60, 57], [176, 57], [60, 80], [176, 80]].forEach(([x, z], i) => k.at(x, 0, z, 0, () => { F.labtable(k, { c: TOPS, top: i === 3 ? [15, 34, 9, ART2D.carving] : 0 }); ST(4.6); })); k.mark("o27_seat", 198, 24, 81);
    // 沒收走的東西：板擦機、垃圾桶、牆上的時鐘
    k.put("wallClock", 48, 1, { y: 46, r: 5.6 }); k.put("bin", 14, 66, { junk: [] });
    return { ...SKY3.inside(ph ? "rain" : "day"), stand: { o27_breaker: [52, 76], o27_gas: [246, 90], o27_burners: [240, 96], d27_table: [288, 92], o27_board: [84, 74], d27_bench: [116, 104] }, poses: [{ at: [210, 80], act: "write", x: 212, z: 25, head: 36 }, { at: [250, 126], act: "write", x: 254, z: 66, head: -28 }] };
  });

  /* =========================================================
     化學準備室：左邊是她的辦公桌，往右是冰箱、洗手台、藥品櫃，最右邊窗戶下面那張桌子燒得最黑
     before＝火災以前（真相動畫）：牆是乾淨的、窗戶沒有裂、桌上可以擺出那一組東西（rig 的狀態由每一個畫面給）
     ========================================================= */
  const CRACKS = cut((g, w, h) => { const c = "rgba(236,246,252,.85)", o = [w * .66, h * .46]; [[0, .1], [.2, 0], [.94, .06], [1, .5], [.86, 1], [.46, 1], [0, .74]].forEach(([x, y], i) => { const m = [o[0] + (w * x - o[0]) * .5 + (i % 2 ? 3 : -2), o[1] + (h * y - o[1]) * .5 + (i % 3 - 1) * 2]; L(g, [o, m, [w * x, h * y]], c, h * .014); if (i % 2) L(g, [m, [m[0] + (i % 3 ? 6 : -6), m[1] + 4]], c, h * .01); }); P(g, [o, [o[0] - 5, o[1] + 6], [o[0] + 3, o[1] + 8]], "rgba(16,16,22,.9)"); });
  room("sci", "prep", (k, ph) => {
    const q = k.o, C = q.clip, b = !!q.before, dk = b ? 0 : -.16, WL = b ? C3("#ece9da", "#ede9dc", "#d8d3c0", "#f1ebd2") : C3("#c9c3b6", "#cdc7bb", "#a8a295", "#d2cab6"), LOW = b ? C3("#9aa6b4", "#a3aebb", "#7a8694", "#a8b4c0") : C3("#7d8590", "#878e99", "#5d646e", "#8b929e");
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: b ? "#ffffff" : "=#b9b2a6", dado: { h: 12, c: LOW, kind: "paint", rail: b ? "#ffffff" : "=#a8a196" } }, floor: { kind: "tile", c: b ? C3("#cbc8bd", "#cfccc2", "#b2aea2", "#d4cebc") : C3("#a9a59c", "#aeaaa2", "#8a867d", "#b2ab9c"), size: 18, vary: .05 }, lip: LOW, ...pale(k, b ? "#f1ebd2" : "#cbc2ae", b ? "#b9c2c8" : "#8f939a", { h: 12, kind: "paint" }), gap: [[120, 160]], ...(q.norw ? { right: 0 } : {}),
      win: [{ x: 256, y: 15, w: 52, h: 34, view: SKY3.win(b ? "cloudy" : ph ? "rain" : "day", "city"), frame: b ? "=#d3dae0" : "=#77747c", nx: 2 }] });
    (b ? [[72, .8], [200, .8]] : [[60, .74], [150, .46]]).forEach(([x, a]) => ceil(k, x, 42, a, b ? "#fffaf0" : "#f2ead8"));
    if (!b){
      // 煙燻：越靠近窗戶越黑；牆上一個 V 字形的燒痕，尖端就在窗邊的桌子
      k.pic(144, .2, .56, 288, 59.6, ART2D.sootfade(1, .56, .3), { cut: 1, k: 2 }); k.pic(144, .22, 43, 288, 86, ART2D.sootfade(1, .7, 0), { lay: 1, cut: 1, k: 2 }); k.zone("R", () => k.pic(43, .2, .8, 86, 59, cut((g, w, h) => { grad(g, 0, 0, w, h, ["rgba(38,34,40,.86)", "rgba(38,34,40,.62)"]); }), { cut: 1, k: 1 })); k.pic(254, 16, 1.5, 68, 43.6, ART2D.vburn, { cut: 1, k: 6 }); k.pic(256, 15.6, 2.2, 50, 32.6, CRACKS, { cut: 1, k: 10 });
      // 天花板的管線和熔掉一半的偵煙器
      k.use("metal"); k.rod([124, 55, 4], [286, 55, 4], 1, "=#8d8a90"); [136, 184, 232, 276].forEach(x => k.box(x, 53.6, 2.6, 2.4, 3, 3.2, "=#77747c", { r: .3, seg: 1 })); k.box(160, 52, 4, 11, 6, 5.4, "=#9b968f", { r: .6 }); k.tilt(160, 54.4, 6.4, 0, -58, 0, () => F.smokehead(k, { melt: 1 }));
    } else { k.at(160, 55.6, 7, 0, () => k.tilt(0, 0, 0, 0, -40, 0, () => F.smokehead(k, { melt: 0 }))); }
    k.mark("o27_smoke", 160, 47, 10); k.mark("o27_window", 262, 38, 3);
    // 抽屜櫃：最上面那一格拉出來一點，露出牛皮紙袋
    const pull = opened(k, "o27_envelope", "rummage", 18, 48, 20); k.at(18, 0, 22, 0, () => { const c = sh(k.c({ toy: "=#93a0ae", paper: "=#9daab6", comic: "=#98a8ba", _: "#76828e" }), dk); k.blob(0, 0, 29, 26); k.use("metal"); k.box(0, 0, 0, 21, 25, 17, c, { r: k.v(1, .5) }); [0, 1].forEach(i => { k.box(0, 1.6 + i * 7.6, 8.9, 18.6, 6.8, 1.2, sh(c, .12), { r: .5, seg: 1 }); k.box(0, 4.4 + i * 7.6, 9.8, 6, 1.1, 1, "steel", { r: .4, seg: 1 }); });
      const g = k.part(0, 17, 8.9, () => { k.use("metal"); k.box(0, 0, 0, 18.6, 6.8, 1.2, sh(c, .12), { r: .5, seg: 1 }); k.box(0, 2.8, .9, 6, 1.1, 1, "steel", { r: .4, seg: 1 }); k.box(0, .4, -6.4, 17, .7, 12, sh(c, -.2), { r: .1, seg: 1 }); S2.forEach(s => k.box(s * 8.3, .4, -6.4, .6, 4.6, 12, sh(c, -.1), { r: .1, seg: 1 })); k.use("paper"); k.tilt(0, 1.2, -5.4, 6, -62, 0, () => { k.box(0, 0, 0, 13, 9.4, .9, "=#d9ab72", { r: .2, seg: 1 }); k.pic(0, 3, .5, 10.4, 5, LINES("#fff6dc", [["1/22", .8, "#2f4aa8"], ["語彤給的", 1, "#2f4aa8"]]), { k: 22 }); }); }); k.tick(t => { g.position.z = 1.6 + pull(t) * 6.4; }); }); k.mark("o27_envelope", 18, 31, 26);
    // 她的辦公桌：改到一半的小考卷、燻黑的檯燈；紅筆掉在地上；桌上沒有杯子
    k.at(66, 0, 23, 0, () => F.desk(k, { w: 56, d: 21, h: Y1, l: "drawers", r: "legs", c: b ? "=#b98f62" : "=#96795c" })); k.at(61, Y1 + .1, 24, 0, () => F.quizset(k, { soot: !b }), .94); k.at(88, Y1, 17, -20, () => F.deskLamp(k, { c: b ? "=#4f86c8" : "=#4b5160", k: b ? .4 : 0 }), .86); if (!q.slump) k.mark("o27_desk", 62, 26, 25); if (!b){ k.at(44, 0, 45, 24, () => F.redpen(k, {})); }
    // 椅背上的實驗衣：右邊口袋是鑰匙，左邊口袋是手機
    if (q.nochair) k.at(72, 0, 42, 58, () => F.chair(k, { c: "=#b98f62" })); else k.at(66, 0, 43, 0, () => F.coatchair(k, { soot: !b, bare: b, c: b ? "=#b98f62" : "=#8a7058" })); if (!b){ k.mark("o27_coat", 72, 23, 53); k.mark("doc27_phone", 58, 11, 53); }
    // 牆上的鐘：停在 17:24；小冰箱
    if (b) k.put("wallClock", 88, 1, { y: 45, r: 6 }); else k.at(88, 45, 1, 0, () => F.meltclock(k, {})); k.mark("d27_clock", 88, 46, 5); const cold = opened(k, "o27_fridge", "rummage", 98, 36, 20); k.at(114, 0, 10, 0, () => F.topfridge(k, { w: 21, d: 17, h: 38, notes: 0, tray: 1, c: b ? "=#e8edf0" : "=#b9b4ac", open: (o, t) => o.clip ? 0 : cold(t) })); k.mark("o27_fridge", 113, 34, 20);
    // 洗手台：瀝水架上倒扣著她泡咖啡的燒杯
    k.at(151, 0, 11, 0, () => F.sinkbench(k, { w: 50, d: 18, h: 21, soot: !b })); k.at(164, 21, 9.4, 0, () => { F.dryrack(k, { w: 19, d: 11 }); if (!q.cupout) k.at(-1, 5.9, .6, 0, () => F.beakercup(k, { r: 3.5, h: 8, flip: 1, t: "溫" })); }); k.at(151, 21, 14, 0, () => F.brewset(k, { soot: !b }), .82); k.mark("o27_sink", 170, 37, 12);
    // 藥品櫃：門是用鑰匙開的，左邊那扇門裡面掛著登記簿
    k.at(199, 0, 9, 0, () => F.chemcab(k, { w: 33, d: 14, h: 48, soot: !b, na: 1, open: b ? (o => o.cabOpen ? [1, .8] : 0) : [1, .72] })); k.mark("o27_cabinet", 192, 13, 18);
    // 窗戶下面的桌子
    k.at(257, 0, 18.4, 0, () => F.burntbench(k, { w: 58, d: 24, h: 18, burnt: b ? 0 : 1 })); k.at(255, 18, 17, 0, () => F.dripset(k, b ? { burnt: 0, st: (t, o) => o.rigset || {} } : {})); k.mark("o27_origin", 255, 32, 22);
    if (b){ k.at(253, 19, 20, 0, () => F.benchfire(k, { r: 10, on: o => o.fire || 0 })); k.fog({ x0: 222, x1: 292, z0: 0, z1: 40, y: [34, 72], n: 24, w: [24, 44], c: "#5f5a66", a: 1.2, v: 6, seed: 6, on: o => !!o.haze }); }
    else { k.put("puddle", 240, 49, { w: 62, d: 17, mat: "gloss", c: "=#4d4a54" }); k.at(236, .3, 48, 0, () => F.glassbits(k, { w: 60, d: 16, n: 44, seed: 7 })); }
    return { ...SKY3.inside(b ? "cloudy" : ph ? "rain" : "day"), ...(b ? {} : { night: () => false, dayL: { key: "#fff2de", k: .8, sky: "#e4e6ec", land: "#9a918a", h: .82, env: .56 } }), stand: { o27_envelope: [36, 108], o27_desk: [103, 92], o27_coat: [92, 112], doc27_phone: [36, 116], o27_fridge: [98, 94], d27_clock: [101, 96], o27_sink: [180, 102], o27_smoke: [130, 100], o27_cabinet: [170, 98], o27_window: [224, 104], o27_origin: [224, 106] },
      poses: C ? [] : [{ at: [272, 104], act: "write", x: 277, z: 58, head: -34 }, { at: [176, 84], act: "look", x: 146, z: 46, head: 64 }, { at: [238, 104], act: "kneel", x: 262, z: 54, head: -150, turn: 40 }] };
  }, o => (o.before ? "b" : "") + (o.nochair ? "n" : "") + (o.norw ? "w" : "") + (o.cupout ? "c" : ""));

  /* =========================================================
     教務處：左邊的門通印刷室；監視器、行事曆、鎖著的試卷保管櫃、洗手台、兩門冰箱；第二天右邊的門開著（校長室）
     ========================================================= */
  // 放學以後（真相動畫）：天快黑了，只剩一半的燈
  const LATE = { night: o => !!o.eve, nightL: { key: "#ffe8c8", k: .7, sky: "#dedcec", land: "#8d8486", h: .74, env: .5 } };
  // 一月的行事曆（白板）：1/26 那一格有一個擦掉的紅字
  const JANUARY = (g, w, h) => { R(g, 0, 0, w, h, "#fbfdfd"); T(g, "一月行事曆", w * .5, h * .07, h * .085, "#2f55a4", { b: 900 }); const x0 = w * .02, y0 = h * .14, cw = w * .96 / 7, rh = h * .84 / 6; [["日", 0], ["一", 1], ["二", 2], ["三", 3], ["四", 4], ["五", 5], ["六", 6]].forEach(([t, i]) => { R(g, x0 + cw * i, y0, cw, h * .06, i % 6 ? "#dfe8f4" : "#f6d8d2"); T(g, t, x0 + cw * (i + .5), y0 + h * .033, h * .045, i % 6 ? "#4a5a7c" : "#d8483e", { b: 800 }); }); const top = y0 + h * .06, H = (h * .985 - top) / 6; void rh;
    const N = { 11: ["母卷繳交", "截止", "#ffe08a"], 12: ["印卷", "", "#cfe8ff"], 13: ["期末考", "", "#ffd3cc"], 14: ["期末考", "", "#ffd3cc"], 15: ["期末考", "", "#ffd3cc"], 25: ["寒輔開始", "16:30 會議", "#d6f0c8"] }; for (let d = 1; d <= 31; d++){ const n = d + 4, c = n % 7, r = n / 7 | 0, x = x0 + cw * c, y = top + H * r, t = N[d]; if (t) R(g, x, y, cw, H, t[2]); g.strokeStyle = "#b4c0d0"; g.lineWidth = h * .004; g.strokeRect(x, y, cw, H); T(g, String(d), x + cw * .16, y + H * .26, H * .34, c % 6 ? "#55607a" : "#d8483e", { b: 700 }); if (t){ T(g, t[0], x + cw * .54, y + H * .56, H * .28, "#2b3350", { b: 900 }); if (t[1]) T(g, t[1], x + cw * .54, y + H * .84, H * .24, "#d8342a", { b: 900 }); }
      if (d === 26){ T(g, "溫", x + cw * .56, y + H * .58, H * .66, "rgba(222,60,50,.32)", { b: 900 }); [.4, .62].forEach(q => L(g, [[x + cw * .24, y + H * q], [x + cw * .92, y + H * (q - .08)]], "rgba(251,253,253,.75)", H * .14)); } } };
  // 他那一格抽屜裡的東西：員生社的發票、診所的藥袋
  const RECEIPT = LIST("員生社", ["1/25 15:35", "熱美式 ×2"], { hd: "#5a6480" }), MEDBAG = LIST("澄港身心診所", ["邵文正", "睡前 1 顆", "28 顆"], { hd: "#2f8a72" });
  room("admin", "office", (k, ph) => {
    const C = k.o.clip, WL = C3("#e9ebee", "#eaecef", "#d2d6dc", "#efead6"), LOW = C3("#7f97b4", "#8aa0ba", "#637c9a", "#8fa8c2"), OAK = { toy: "=#cfa678", paper: "=#d6b084", comic: "=#d9ac7c", _: "#ae8659" }, WAL = { toy: "=#9a6a4c", paper: "=#a37656", comic: "=#a5704e", _: "#7c5238" };
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 12, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "carpet", c: C3("#93a4b8", "#9dadbe", "#74869a", "#a3aebc") }, lip: LOW, ...pale(k, "#efead6", "#a9bcd0", { h: 12, kind: "paint" }), 
      doors: { print: { kind: "flat", c: C3("#b5c2d2", "#b5c2d2", "#9fb0c4", "#dfe3ea"), frame: C3("#5c7690", "#6b849c", "#4a637c", "#7f95ac"), H: 43, beyond: "#d8d2c2", sign: "印刷室", signC: "#5c7690" }, prin: { kind: "panel", c: "#9a6a4c", frame: "#7c5238", H: 43, beyond: "#e9dcc6", deep: 14, sign: "校長室", signC: "#8a5a3c" } }, win: [{ x: 33, y: 17, w: 46, h: 32, view: ART2D.campus(k.o.eve ? "dusk" : ph ? "rain" : "day", { x: .06, W: .92, n: 6, black: k.o.eve ? -1 : 4 }), frame: "#ffffff", nx: 2, blind: .16, blindC: "#dfe6ee" }] });
    [[74, .8], [160, .74], [244, .8]].forEach(([x, a]) => ceil(k, x, 44, a, "#f8fbff"));
    // 牆上的監視器、一月的行事曆
    k.at(79, 22, 5, 0, () => { k.use("wood"); k.box(0, 0, 0, 30, 1.6, 10, OAK, { r: .5, seg: 1 }); S2.forEach(s => k.box(s * 10, -3.4, -2.4, 1.4, 3.6, 5, sh(k.c(OAK), -.12), { r: .4, seg: 1 })); k.at(0, 1.6, .6, 0, () => F.monitor(k, { w: 31, h: 21, draw: ART2D.cams4 })); }); k.mark("cctv27_stairs", 79, 40, 9);
    k.at(124, 15, .4, 0, () => F.board(k, { w: 51, h: 37, kind: "white", papers: [[1.4, 1.2, 48.2, 34.2, JANUARY]] })); k.mark("o27_sched", 124, 44, 4);
    // 試卷保管櫃（鎖著；請主任打開的時候才看得到裡面）、洗手台、保鮮盒、快煮壺
    const safe = opened(k, "o27_safe", "look", 146, 26, 20), cold = opened(k, "o27_fridge2", "rummage", 256, 30, 20); k.at(172, 0, 9.4, 0, () => F.examcab(k, { w: 28, d: 16, h: 44, open: (o, t) => o.clip ? 0 : safe(t) })); k.mark("o27_safe", 172, 33, 19);
    k.at(210, 0, 10, 0, () => { k.blob(0, 0, 42, 26); k.use("wood"); k.box(0, 0, -.4, 34, 19.4, 16, OAK, { r: .6 }); S2.forEach(s => { k.box(s * 8.2, 2, 8, 15, 14.4, 1, sh(k.c(OAK), .1), { r: .5, seg: 1 }); k.use("metal"); k.box(s * 2.2, 10, 8.8, 1, 4, .9, "steel", { r: .3, seg: 1 }); k.use("wood"); }); k.use("tile"); k.box(0, 19.2, 0, 35.4, 1.9, 18, "=#f1f3f2", { r: .7 }); k.box(0, 21, -8.2, 35.4, 7, 1.4, "=#e4e9ea", { r: .4, seg: 1 }); k.use("metal"); k.box(-9.4, 21, .6, 13, .4, 10.6, "steel", { r: .8, seg: 1 }); k.use("plain"); k.box(-9.4, 21.3, .6, 10.8, .2, 8.4, "=#8a95a4", { r: .6, seg: 1 }); k.use("metal"); k.tube([[-9.4, 21, -5.6], [-9.4, 28, -5.6], [-9.4, 29.6, -3.6], [-9.4, 27.6, -1.4]], .7, "steel"); }); k.at(216.6, 21.1, 9.4, 0, () => { F.dryrack(k, { w: 17, d: 11, h: 4 }); k.at(-.6, 4.4, -.4, 0, () => F.foodtub(k, { flip: 1, t: "邵", w: 12.4, d: 8, h: 4.8 })); }); k.mark("o27_box", 216, 34, 13); k.at(196.4, 21.1, 14, 24, () => F.kettle(k, {}), .74);
    k.at(242.4, 0, 10, 0, () => F.topfridge(k, { w: 20, d: 17, h: 44, open: (o, t) => o.clip ? o.icebox || 0 : cold(t), tub: o => !!o.tub })); k.mark("o27_fridge2", 243, 40, 20);
    k.at(203, 0, 28, 6, () => F.paperbin(k, { cups: C ? 0 : 1 })); if (!C) k.mark("o27_cups", 202, 21, 29);
    // 阿滿姐的桌子：電腦（背面朝我們）、便條、筆筒
    k.at(48, 0, 38, 0, () => F.desk(k, { w: 54, d: 21, h: Y1, l: "drawers", r: "side", c: OAK })); k.at(48, 0, 15.4, 0, () => F.office(k, { c: "=#5f7fae" })); k.at(40, Y1, 38, 180, () => F.monitor(k, { w: 24, h: 15, back: 1 })); k.at(64, Y1, 40, -8, () => F.books(k, {}), .8); k.at(26, Y1, 42, 0, () => F.pens(k, { c: "=#f0a8c0" })); sheet(k, 55, Y1, 43, 6, 8, 10, LIST("寒輔通知單", ["", "", ""], {}));
    // 主任的桌子：名牌、小相框、面紙盒；右邊第一個抽屜
    k.at(170, 0, 51, 0, () => F.desk(k, { w: 62, d: 22, h: Y1, l: "side", r: "side", c: WAL })); k.at(168, 0, 29.6, 0, () => F.office(k, { c: "=#3f4658" })); k.at(157, Y1, 58, 0, () => F.deskplate(k, { w: 21, t: "教務主任　邵文正" })); k.at(143.6, Y1, 53, 16, () => F.photo(k, { w: 11, h: 9.4, c: "=#c89a4a", draw: ART2D.gradphoto })); k.mark("d27_name", 153, 27, 58); k.at(179, Y1, 47, 0, () => F.tissuebox(k, { c: "=#8fb8e0" })); sheet(k, 166, Y1, 50, -4, 13, 10, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); R(g, w * .08, h * .1, w * .5, h * .08, "#3a4a66"); scrib(g, w * .08, h * .28, w * .84, 6, h * .1, "#9aa6b8"); });
    const pull = opened(k, "o27_drawer", "rummage", 208, 66, 20); k.at(189, 0, 62.2, 0, () => { const c = k.c(WAL); k.use("wood"); k.box(0, 1.4, -.6, 19, 6.6, 1.2, sh(c, .08), { r: .5, seg: 1 }); k.use("gold"); k.box(0, 4.4, .4, 5, 1, .9, "gold", { r: .3, seg: 1 }); const g = k.part(0, 9, 0, () => { k.use("wood"); k.box(0, 0, -.6, 19, 6.2, 1.3, sh(c, .1), { r: .5, seg: 1 }); k.box(0, .4, -8, 17, .8, 14, sh(c, -.2), { r: .1, seg: 1 }); S2.forEach(s => k.box(s * 8.4, .4, -8, .7, 4.8, 14, sh(c, -.08), { r: .1, seg: 1 })); k.use("gold"); k.box(0, 2.6, .5, 5, 1, .9, "gold", { r: .3, seg: 1 }); k.at(-4, 1.3, -5.4, 8, () => sheet(k, 0, 0, 0, 0, 6.6, 8.4, RECEIPT)); k.at(3.8, 1.3, -5.2, -6, () => { sheet(k, 0, 0, 0, 0, 7.4, 9, MEDBAG); }); }); k.tick((t, o) => { g.position.z = (o.clip ? 0 : pull(t)) * 9.4; }); }); k.mark("o27_drawer", 190, 13, 64);
    k.put("plant", 290, 78, { size: .9, kind: "leaf", pot: "#8fa8c0" });
    return { ...SKY3.inside(ph ? "rain" : "day"), ...LATE, stand: { cctv27_stairs: [103, 78], o27_fridge2: [256, 92], o27_box: [226, 98], o27_cups: [222, 94], o27_safe: [146, 88], o27_drawer: [212, 124], o27_sched: [98, 80], d27_name: [128, 124] },
      poses: C ? [] : [{ at: [48, 74], act: "type", x: 48, z: 15.4 + sitz(k), up: k.v(2, .6), head: 4 }, { at: [128, 106], act: "idle", x: 122, z: 52, head: 26 }, { at: [36, 66], act: "cross", x: 13, z: 14, head: 30 }] };
  }, o => o.eve ? "e" : "");

  /* =========================================================
     印刷室：鑰匙櫃、火警受信總機、大影印機、田叔的桌子、疊到天花板的影印紙；右邊的門通教務處
     ========================================================= */
  const NOPE = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .22, "#d8483e"); T(g, "影印登記", w * .5, h * .12, w * .15, "#ffffff", { b: 900 }); ["一人一帳號", "印壞的紙", "當日碎畢"].forEach((t, i) => T(g, t, w * .5, h * (.38 + i * .22), w * .15, "#2b3350", { b: 800 })); };
  room("admin", "print", (k, ph) => {
    const C = k.o.clip, WL = C3("#e8e6da", "#eae8dd", "#d0cdbc", "#f0ead2"), LOW = C3("#a59a86", "#aca18e", "#877c69", "#b4a78e"), OAK = { toy: "=#b98a62", paper: "=#c1956c", comic: "=#c49066", _: "#966c48" };
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 12, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "tile", c: C3("#c6beae", "#cac3b5", "#aaa190", "#d2c8b2"), size: 20, vary: .06 }, lip: LOW, ...pale(k, "#f0ead2", "#cbbfa8", { h: 12, kind: "paint" }), doors: { office: { kind: "flat", c: C3("#b5c2d2", "#b5c2d2", "#9fb0c4", "#dfe3ea"), frame: C3("#5c7690", "#6b849c", "#4a637c", "#7f95ac"), H: 43, beyond: "#dfe3e8", sign: "教務處", signC: "#5c7690" } } });
    [[62, .84], [176, .84]].forEach(([x, a]) => ceil(k, x, 40, a, "#fdfbf2"));
    // 鑰匙櫃（每一支都在）、吊著的借用簿、火警受信總機、紙條
    k.at(28, 13, 0, 0, () => F.keyrack(k, { w: 34, h: 34, cols: 5, rows: 4 })); k.at(52, 38, 0, 0, () => F.hangbook(k, { t: ["鑰匙", "借用簿"] })); k.mark("o27_keys", 34, 32, 5); k.at(78, 15, 0, 0, () => F.firepanel(k, {})); k.mark("o27_panel", 78, 40, 8); k.put("poster", 180, 1.6, { y: 24, w: 18, h: 23, draw: NOPE });
    // 大影印機、疊到快碰到天花板的紙
    k.at(131, 0, 16, 0, () => F.bigcopier(k, { w: 56, d: 23, h: 29 })); k.mark("doc27_copier", 135, 36, 25); k.at(224, 0, 13, 0, () => F.paperpile(k, { nx: 2, u: 21, d: 17, h: 52 })); k.mark("d27_paper", 214, 38, 23);
    // 田叔的桌子：修繕紀錄簿、紅色的保溫瓶；後面一張凳子
    k.at(44, 0, 39, 0, () => F.desk(k, { w: 52, d: 21, h: Y1, l: "drawers", r: "side", c: OAK })); k.at(38, Y1, 40, 4, () => F.ledger(k, { w: 21, d: 13, c: "=#4f9a72", l: LIST("修繕紀錄", ["9/2　安全門　封條", "11/20　換喇叭鎖", "12/3　換燈管"], {}), r: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); [["#ffe9b0", .08, -.04], ["#dff0ff", .52, .05]].forEach(([c, y, a]) => { g.save(); g.translate(w * .5, h * (y + .2)); g.rotate(a); R(g, -w * .36, -h * .17, w * .72, h * .34, c); for (let i = 0; i < 3; i++) R(g, -w * .28, -h * .1 + i * h * .09, w * (.5 - i * .1), h * .03, "#8a93a8"); g.restore(); }); } })); k.mark("doc27_lock", 38, 25, 42); k.at(61, Y1, 35, 0, () => F.thermos(k, { c: "=#e0463a" }), .86); k.at(42, 0, 18, 0, () => F.stool(k, { h: 11, r: 5, c: "wood" }));
    // 碎紙箱；水桶、拖把，地上還是濕的
    k.at(191, 0, 57, -4, () => F.shredbox(k, {})); k.mark("o27_waste", 191, 19, 57); k.at(103, 0, 57, 0, () => F.mop(k, { c: "=#4f8fd8" })); k.put("puddle", 88, 60, { w: 24, d: 11, mat: "gloss", c: "=#9fc0d4" }); k.mark("d27_bucket", 104, 16, 60);
    return { ...SKY3.inside(ph ? "rain" : "day"), ...LATE, stand: { o27_keys: [60, 76], o27_panel: [90, 82], doc27_copier: [152, 102], doc27_lock: [80, 102], o27_waste: [158, 118], d27_paper: [204, 94], d27_bucket: [126, 124] },
      poses: C ? [] : [{ at: [166, 78], act: "idle", x: 182, z: 24, head: -14 }] };
  }, o => o.eve ? "e" : "");

  /* =========================================================
     校長室：紅紙紅榜、名冊、看得到科學館的窗戶、泡茶桌、會議桌上的簽到表、校長的筆電
     ========================================================= */
  const SIGNIN = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "行政會議　簽到表", w * .5, h * .07, h * .062, "#2b3350", { b: 900 }); T(g, "1/25 16:30　校長室", w * .5, h * .145, h * .05, "#5a6480", { b: 700 }); [["教務主任", "邵文正", "16:28"], ["學務主任", "方志平", "16:30"], ["總務主任", "洪美月", "16:31"], ["輔導主任", "施佩君", "16:33"]].forEach((r, i) => { const y = h * (.215 + i * .19); g.strokeStyle = "#8a94a8"; g.lineWidth = h * .006; g.strokeRect(w * .05, y, w * .9, h * .17); T(g, r[0], w * .2, y + h * .09, h * .056, "#5a6480", { b: 700 }); T(g, r[1], w * .53, y + h * .09, h * .082, "#2f55a4", { b: 800 }); T(g, r[2], w * .83, y + h * .09, h * .066, i ? "#2b3350" : "#d8342a", { b: 800 }); }); };
  // 最後推理：主任坐在會議桌的一頭（VERDICT 要看得到這個人，走動畫面和片段裡都不算）
  const VERDICT = o => cast(o, "shao") && cast(o, "gan"), NOSPECS = { ...lookOf("shao"), glasses: false }, SOAKED = { ...lookOf("gan"), wet: 1 };
  const SEATS27 = { gan: { x: 42, z: 70, head: 34, L: SOAKED }, shao: { x: 66, z: 28, head: 16, seat: "sit+cup@specs27", L: NOSPECS, mood: "sad" }, _you: { x: 154, z: 66, head: -58 }, kang: { x: 226, z: 10, head: 158, turn: 22, away: 1, mood: "sad" }, bohan: { x: 231, z: 68, head: -50, pose: "stand+cross" } };
  // 晚上下著雨的校園（最後推理）
  const NIGHTRAIN = (g, w, h) => { ART2D.campus("night", { x: .04, W: .94, n: 8, black: 5 })(g, w, h); const q = K.rng(12); for (let i = 0; i < 60; i++){ const x = w * q() * 1.1, y = h * q(), l = h * (.07 + q() * .1); L(g, [[x, y], [x - l * .22, y + l]], "rgba(206,224,250,.4)", h * .008); } };
  // 倒 T 字的長會議桌
  F.mtable27 = function(k, o){ const { w = 90, d = 30, h = Y1, c } = o; k.blob(0, 0, w + 10, d + 8); k.use("wood"); k.box(0, h - 2.4, 0, w, 2.4, d, c, { r: k.v(1.1, .5) }); k.box(0, h - 4.4, 0, w - 6, 2.2, d - 6, sh(k.c(c), -.12), { r: .4, seg: 1 }); S2.forEach(s => { k.box(s * (w / 2 - 12), 1.6, 0, 5, h - 5.6, d - 14, sh(k.c(c), -.1), { r: .8 }); k.box(s * (w / 2 - 12), 0, 0, 7, 1.8, d - 5, sh(k.c(c), -.2), { r: .7 }); }); };
  // 會議室的椅子（黑色皮面、木頭扶手）；椅背在 −z
  F.mchair27 = function(k, o){ const c = o.c || { toy: "=#4a5068", paper: "=#565c74", comic: "=#4f5674", _: "#343a4e" }, w = { toy: "=#a8744e", paper: "=#ae7c56", comic: "=#b07a50", _: "#84583a" }; k.blob(0, 0, 18, 16); k.use("wood"); S2.forEach(s => { [-5, 5].forEach(z => k.rod([s * 6.4, 0, z], [s * 6.2, 10, z], .9, w)); k.box(s * 7, 15, .2, 1.8, 1.5, 11, w, { r: .5, seg: 1 }); k.rod([s * 7, 9, 5], [s * 7, 15.4, 5], .8, w); }); k.use("fabric"); k.box(0, 8.6, .2, 13.4, 2.8, 12.4, c, { r: 1.2 }); k.tilt(0, 11, -5.8, 0, -8, 0, () => k.box(0, 0, 0, 13, 13.6, 2.6, c, { r: 1.3 })); };
  room("admin", "prin", (k, ph) => {
    const q = k.o, C = q.clip, V = VERDICT(q), WL = C3("#e6d8c0", "#e8dbc5", "#cbb99c", "#eedfbe"), PAN = { ...C3("#a8764e", "#b0805a", "#84583a", "#c49468"), block: "=#a87c5c" }, DK = { toy: "=#8a5638", paper: "=#956244", comic: "=#955c3a", block: "=#8a604a", _: "#673f28" }, TRIM = { ...C3("#8a5a3c", "#96684a", "#6e4630", "#a8744e"), block: "=#8a6248" };
    k.room({ h: 60, wall: { c: WL, base: PAN, crown: TRIM, dado: { h: 14, c: PAN, kind: "panel", rail: TRIM } }, floor: { kind: "carpet", c: { ...C3("#a4584e", "#ac665c", "#7e4038", "#b87468"), block: "=#ad625a" } }, lip: PAN, ...pale(k, "#eedfbe", "#c49468", { h: 14, kind: "panel" }), gap: [[121, 155]],
      win: [{ x: 214, y: 17, w: 64, h: 33, view: V ? NIGHTRAIN : q.rain0 ? ART2D.campus("cloudy", { x: .04, W: .94, n: 8 }) : ART2D.campus(ph === 0 ? "cloudy" : "rain", { x: .04, W: .94, n: 8, black: ph === 0 ? -1 : 5 }), frame: TRIM, nx: 2, curtain: C3("#b98a5a", "#c0946a", "#9a7048", "#c89a6a"), open: .84 }] });
    [[60, .7], [140, .62], [220, .7]].forEach(([x, a]) => ceil(k, x, 44, a, "#fff2da")); k.light(136, 54, 40, { c: "#ffe2b8", k: V ? .3 : .16, s: 70, a: .2 });
    // 紅紙紅榜、歷屆榮譽名冊的書架
    k.pic(50, 17, .6, 62, 36, ART2D.honorlist, { k: 10 }); [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([a, b]) => { k.use("gold"); k.ball(50 + a * 29.4, 19 + b * 32, 1.2, .8, .8, .8, "gold", { seg: 8 }); }); k.mark("o27_awards", 50, 38, 3);
    k.at(124, 0, 7.4, 0, () => F.shelf(k, { w: 42, d: 13, h: 48, n: 4, c: DK, fill: (k2, w, h, i) => { const cs = ["=#a8443e", "=#2f5f8a", "=#3f7a58", "=#c08a3a", "=#6a4a8a"]; for (let j = 0; j < 9; j++) if ((j * 5 + i * 3) % 11 !== 4){ const t = 6.4 + ((j * 7 + i * 5) % 4) * .6, x = -w / 2 + 3.4 + j * (w - 6) / 8.4; k2.use("plain"); k2.box(x, 0, 0, 3, Math.min(t, h - 1.4), 6.6, k2.c(cs[(j * 3 + i) % 5]), { r: .3, seg: 1 }); k2.box(x, Math.min(t, h - 1.4) * .62, 3.35, 2.1, 1.2, .2, "=#f6e6b8", { r: .1, seg: 1 }); } } }));
    // 泡茶桌：紫砂壺、四個杯子、一盒茶葉
    k.at(41, 0, 13, 0, () => F.coffee(k, { w: 44, d: 17, h: 13, c: DK })); k.at(41, 13, 13, 0, () => F.teatray(k, { w: 30, d: 13 })); k.mark("o27_tea", 41, 25, 14);
    // 大辦公桌：筆電（螢幕轉向我們）、名牌、國旗
    k.at(199, 0, 34, 0, () => F.desk(k, { w: 72, d: 24, h: Y1 + .5, l: "side", r: "side", c: DK })); k.at(203, 0, 12.6, 0, () => F.office(k, { c: "=#5a4440" })); if (!V) k.at(222, Y1 + .5, 35, 0, () => F.laptop(k, { w: 19, d: 13, draw: ART2D.mailnote })); k.mark("o27_letter", 222, 34, 34); k.at(193, Y1 + .5, 42, 0, () => F.deskplate(k, { w: 20, t: "校長　孔令珊" })); k.at(V ? 176 : 206, Y1 + .5, 27, 0, () => { k.use("wood"); k.turn(0, 0, 0, [[3.2, 0], [3.2, 1], [1, 1.8], [0, 1.8]], DK, { seg: 14 }); k.use("gold"); k.rod([0, 1.4, 0], [-1.6, 15, 0], .34, "gold"); k.at(3.4, 0, .2, 0, () => k.pic(0, 7.6, 0, 9.6, 6.6, ART2D.flagTW, { k: 14 })); }); k.at(178, Y1 + .5, 36, 14, () => F.pens(k, { c: "=#7a4a34" }));
    k.mark("d27_view", 214, 42, 3); k.put("plant", 258, 14, { size: 1.1, kind: "leaf", pot: "#b8683e" });
    // 會議桌：簽到表
    k.at(V ? 92 : 98, 0, V ? 47 : 52, 0, () => F.mtable27(k, { w: V ? 112 : 92, d: V ? 26 : 28, c: DK })); [66, 92, 118].forEach(x => k.at(V ? x : x + 6, 0, V ? 27 : 33, 0, () => F.mchair27(k, {})));
    if (!q.nosheet) sheet(k, V ? 80 : 64, Y1, V ? 47 : 53, 0, 18, 22, SIGNIN); if (!C && !V) k.mark("doc27_meeting", 64, 23, 50); k.at(V ? 70 : 78, Y1, V ? 50 : 56, 60, () => F.pen(k, { c: "=#2f55a4" })); if (!V) [[95, 48], [119, 50]].forEach(([x, z], i) => sheet(k, x, Y1, z, i ? -8 : 6, 13, 16, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); R(g, w * .1, h * .08, w * .5, h * .05, "#3a4a66"); scrib(g, w * .1, h * .2, w * .8, 8, h * .085, "#9aa6b8"); }));
    return { ...SKY3.inside(ph === 0 ? "cloudy" : "rain"), ...(V ? { night: () => true, nightL: { key: "#ffeccb", k: .84, sky: "#fff0de", land: "#bd9484", h: .82, env: .58 } } : {}),
      dress: (p, o) => { const s = VERDICT(o) && SEATS27[p.id]; if (!s) return null; const { z, seat, pose, mood, away, ...at } = s, act = p.act || "idle", talking = act === "talk"; if (seat) return act === "point" ? { ...at, L: lookOf("shao"), y: 60 + z - 4 } : { ...at, y: 60 + z, up: high() ? 2.4 : 1, mood, ...(/cry/.test(act) ? { act: "sitCry" } : CLIP3.pose(seat, at.L || p.L)), talking }; if (away && (talking || /point|cry/.test(act))) return { ...at, y: 60 + z, head: -24, turn: 0, talking }; return { ...at, y: 60 + z, ...(mood ? { mood } : {}), ...(!pose || /point|cry|clasp/.test(act) ? {} : CLIP3.pose(pose, p.L)), talking }; },
      shot: (ppl, o) => VERDICT(o) ? { x: 135, y: 60 + 40, w: 292, pitch: 17, up: 27 } : null, people: o => VERDICT(o) ? [actor("wu", 190, 60 + 72, { head: -46 })] : [], stand: { doc27_meeting: [36, 118], o27_letter: [240, 116], o27_tea: [42, 92], o27_awards: [42, 92], d27_view: [166, 118] },
      poses: C ? [] : [{ at: [122, 100], act: "cross", x: 158, z: 64, head: -20 }, { at: [214, 64], act: "idle", x: 180, z: 13, head: 10 }, { at: [40, 86], act: "cry", x: 16, z: 38, head: 22 }] };
  }, o => (VERDICT(o) ? "v" : "") + (o.rain0 ? "r" : "") + (o.nosheet ? "s" : ""));

  /* =========================================================
     鑑識中心：採證台上一排火場的樣本瓶；重建做完以後，旁邊多三個停在不同數字的碼錶
     ========================================================= */
  const TIMED = () => typeof C27T !== "undefined" && !!C27T.has("test27_ice");
  room("lab", "lab27", (k, ph) => {
    const BLUE = "#10263a", head = (g, w, h, t) => { R(g, 0, 0, w, h, BLUE); R(g, 0, 0, w, h * .17, "#1f4460"); T(g, t, w / 2, h * .09, h * .12, "#e8f6ff", { b: 900 }); }, SITE = (g, w, h) => { head(g, w, h, "採樣位置"); g.strokeStyle = "#9fc4e4"; g.lineWidth = h * .014; g.strokeRect(w * .08, h * .28, w * .84, h * .6); [[.12, .34, .2, .12], [.42, .32, .12, .1], [.58, .32, .1, .1], [.72, .32, .17, .13]].forEach(([x, y, a, b]) => { R(g, w * x, h * y, w * a, h * b, "#29506e"); }); [[.8, .4, 1], [.74, .44, 2], [.63, .56, 3], [.22, .42, 4]].forEach(([x, y, n]) => { O(g, w * x, h * y, h * .055, "#ffd35a"); T(g, String(n), w * x, h * (y + .005), h * .075, "#2b3350", { b: 900 }); }); }, LISTS = (g, w, h) => { head(g, w, h, "樣本清單"); ["窗邊桌面", "鐵盤", "櫃前地板", "辦公桌"].forEach((t, i) => { const y = h * (.27 + i * .17); R(g, w * .08, y, w * .84, h * .13, i % 2 ? "#1c3c56" : "#234a68"); O(g, w * .17, y + h * .066, h * .042, "#ffd35a"); T(g, String(i + 1), w * .17, y + h * .07, h * .06, "#2b3350", { b: 900 }); T(g, t, w * .54, y + h * .07, h * .088, "#e8f6ff", { b: 800 }); }); }, TEMP = (g, w, h) => { head(g, w, h, "室溫紀錄"); for (let i = 0; i < 5; i++) R(g, w * .12, h * (.3 + i * .14), w * .8, h * .006, "#2c5674"); L(g, Array.from({ length: 30 }, (_, i) => [w * (.12 + i / 29 * .8), h * (.55 + Math.sin(i * .5) * .03 + i * .003)]), "#7fe0b0", h * .022); T(g, "16°C", w * .77, h * .4, h * .13, "#ffd76a", { b: 900 }); };
    return CG3.lab(k, ph, { screens: [SITE, LISTS, TEMP], bench: q => {
      ["窗邊桌面", "鐵盤", "櫃前地板", "辦公桌", "窗簾", "牆面"].forEach((t, i) => q.at(35 + i * 9.2, 18, 33 + (i % 2) * 3.4, (i * 37 % 9) - 4, () => F.firejar(q, { t, c: ["=#3a2a1a", "=#6a6a6e", "=#9a7a48", "=#33302e", "=#7a685a", "=#474448"][i] }))); q.mark("o27_shelf", 56, 32, 34);
      if (TIMED()) ["49:10", "52:35", "55:20"].forEach((t, i) => q.at(91 + i * 8.6, 18, 35, i * 5 - 5, () => F.stopwatch(q, { t }))); q.mark("o27_timer", 100, 29, 35); } });
  }, () => TIMED() ? "t" : "");

  /* =========================================================
     補習班的櫃台：紅布條、貼滿的成績單影本、玻璃門裡面坐滿學生的教室、點名機、監視器、講義架、傘桶
     ========================================================= */
  room("cram", "front", (k, ph) => {
    const WL = C3("#f0f1f4", "#f0f1f4", "#dcdfe6", "#f6efd6"), LOW = C3("#4f74b4", "#6284bc", "#3a5a8a", "#6f92c8"), NAVY = { toy: "=#4a68a4", paper: "=#5c78ae", comic: "=#4f70b0", _: "#33508a" };
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 7, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "tile", c: C3("#dfe2e6", "#e2e5e8", "#c8ccd2", "#e8e2d0"), size: 22, vary: .035 }, lip: LOW, ...pale(k, "#f6efd6", "#9ab0d4", { h: 7, kind: "paint" }), gap: [[100, 150]], ways: [{ side: "T", at: [170, 214], H: 43, kind: "hole" }] });
    [[60, .84], [150, .84], [226, .7]].forEach(([x, a]) => ceil(k, x, 42, a, "#f8fbff"));
    // 紅布條；底下兩排成績單影本，每一張都用螢光筆畫了分數
    k.at(124, 46.4, .2, 0, () => F.clothbanner(k, { w: 236, h: 11, t: "狂賀！澄港高中高二化學期末考　本班平均 92 分", tc: "#ffe89a" })); for (let i = 0; i < 20; i++){ const a = i % 10, b = i / 10 | 0, x = 14 + a * 15.6; k.pic(x + (i * 7 % 3 - 1) * .4, b ? 9.6 : 28.4, 1.1, 13, 15.6, ART2D.scorecopy(i), { rz: (i * 13 % 7 - 3) * .7, k: 10 }); } k.mark("o27_banner", 40, 41, 3);
    // 教室的玻璃門
    k.zone("T", () => { k.pic(192, -1, -9.4, 50, 38, ART2D.cramclass, { k: 12 }); }); frameway(k, 170, 214, 43, "#5a78b0"); S2.forEach(s => { k.use("metal"); k.box(192 + s * 10.9, 0, -2.4, 21, 1.8, 1.2, "steel", { r: .3, seg: 1 }); k.box(192 + s * 10.9, 40.6, -2.4, 21, 1.8, 1.2, "steel", { r: .3, seg: 1 }); S2.forEach(q => k.box(192 + s * 10.9 + q * 10, 0, -2.4, 1.1, 42, 1.2, "steel", { r: .3, seg: 1 })); k.rod([192 + s * 3.4, 15, -.6], [192 + s * 3.4, 28, -.6], .6, "steel"); k.box(192 + s * 10.9, 1.8, -2.4, 19, 39, .3, "=#dceaf4", { mat: "glass", r: 0, seg: 1 }); }); k.pic(181, 4.4, -1.6, 13, 6, LINES("#4a68a4", [["教室", 1, "#ffffff"]]), { k: 16 }); k.mark("d27_classdoor", 192, 32, 2);
    // 櫃台：點名機、招生簡章、電腦；前面的抽屜裡是帳本
    const pull = opened(k, "doc27_ledger", "read", 88, 58, 22); k.at(94, 0, 34, 0, () => { k.blob(0, 0, 124, 34); k.use("plain"); k.box(0, 0, 0, 112, 3, 20, sh(k.c(NAVY), -.2), { r: .5 }); k.box(0, 2.6, 0, 114, 16.6, 22, NAVY, { r: k.v(1.4, .6) }); k.box(0, 19, 0, 118, 2.4, 26, "=#fbfbf8", { r: k.v(1.1, .5) }); k.box(0, 14.4, 11.2, 110, 1.4, .8, "=#ffd257", { r: .3, seg: 1 }); k.pic(-33, 4.4, 11.4, 40, 9, LINES("#4a68a4", [["明星補習班", 1, "#ffffff"]]), { k: 12 });
      k.box(12, 4.6, 11.1, 19, 8.6, .9, sh(k.c(NAVY), .1), { r: .5, seg: 1 }); const g = k.part(12, 5, 11.4, () => { k.use("plain"); k.box(0, 0, .3, 18, 7.8, 1.2, sh(k.c(NAVY), .24), { r: .5, seg: 1 }); k.box(0, 1, -6, 16, .7, 11.4, sh(k.c(NAVY), -.2), { r: .1, seg: 1 }); S2.forEach(s => k.box(s * 8, 1, -6, .7, 5.6, 11.4, sh(k.c(NAVY), -.1), { r: .1, seg: 1 })); k.use("metal"); k.box(0, 4, 1.2, 6, 1.2, .9, "steel", { r: .3, seg: 1 }); k.at(0, 1.8, -5.6, 0, () => { k.use("paper"); k.box(0, 0, 0, 12, 1.5, 8.6, "=#a8433a", { r: .3, seg: 1 }); k.pic(0, 1.56, 0, 8, 4, LINES("#f6e6b8", [["帳本", 1, "#5a2a22"]]), { lay: 1, k: 20 }); }); }); k.tick((t, o) => { g.position.z = (o.clip ? 0 : pull(t)) * 8.6; }); }); k.mark("doc27_ledger", 106, 12, 48);
    k.at(60, 21.4, 34, 0, () => F.taplog(k, {})); k.mark("doc27_attend", 60, 35, 36); k.at(140, 21.4, 31, 24, () => F.monitor(k, { w: 24, h: 15, draw: (g, w, h) => { ART2D.cramclass(g, w, h); R(g, 0, 0, w, h * .12, "rgba(16,24,40,.72)"); T(g, "三樓教室", w * .22, h * .065, h * .085, "#ffffff", { b: 800 }); } })); k.mark("cctv27_cram", 142, 41, 33); k.at(84, 21.4, 32, 0, () => F.pens(k, { c: "=#e8b84a" })); sheet(k, 112, 21.4, 36, 7, 12, 15, LIST("招生簡章", ["寒假先修班", "高二化學"], { hd: "#4a68a4" })); k.at(118, 0, 13, 180, () => F.office(k, { c: "=#5f7fbe" }));
    k.at(232, 0, 11, 0, () => F.handoutrack(k, {})); k.mark("o27_handout2", 232, 36, 14); k.at(236, 0, 66, 0, () => F.umbrellas(k, { list: ["#3a74b8", "#e0ab4a", "#2f8a72"] })); k.mark("d27_umbrella", 236, 28, 66); NOTE3.doormat(k, 125, 72, 40, 12, "#5a78b0");
    return { ...SKY3.inside("rain"), stand: { doc27_attend: [44, 118], doc27_ledger: [80, 118], cctv27_cram: [164, 112], o27_handout2: [232, 102], o27_banner: [24, 92], d27_classdoor: [178, 88], d27_umbrella: [214, 124] },
      poses: k.o.clip ? [] : [{ at: [206, 96], act: "idle", x: 200, z: 40, head: -16 }] };
  });

  /* =========================================================
     監視器片段
     - 三樓走廊：鏡頭在樓梯口的天花板，看得到樓梯和整條走廊（火災以前的樣子）
     - 補習班的教室：鏡頭在教室後面的天花板；教室只有片段看得到
     ========================================================= */
  const { at: now, within, soft, lerp, glide, vw, pov, say: SAY, fade } = CLIP3.kit, set = NOTE3.setroom("chemlab");
  // 手上拿的：兩杯外帶咖啡、疊在一起的兩個空杯、鼓鼓的保冷袋、扁掉的保冷袋、一疊考卷、滅火器、裝水的保鮮盒
  const hang = (dy, f) => ({ way: "hang", c: "", two: [6, 4, 3.4], f: k => k.at(0, dy, 0, 90, () => f(k)) }), COOL = { toy: "=#4f86d8", paper: "=#6a96d2", comic: "=#568ee4", _: "#3a6aa8" };
  Object.assign(CLIP3.ITEM, {
    specs27: { way: "up", c: "", two: [3, .4, 1.4], f(k){ k.use("plain"); S2.forEach(s => { k.ring(s * 2.1, 1.4, .6, 1.7, .32, "=#23252e", { a: 20, b: 6 }); k.rod([s * 3.8, 1.8, .5], [s * 3.4, 1.4, -4], .26, "=#23252e"); }); k.rod([-.5, 1.8, .6], [.5, 1.8, .6], .3, "=#23252e"); } },
    cups27: { way: "up", c: "", two: [4.6, 2.6, 2.2], f(k){ S2.forEach(s => k.at(s * 2.5, -2.6, 0, 0, () => F.papercup(k, { c: "=#b98a5e" }))); } }, stack27: { way: "up", c: "", two: [2.4, 2.6, 2.2], f(k){ [0, 1].forEach(i => k.at(0, -2.6 + i * 2.2, 0, 0, () => F.papercup(k, { c: "=#b98a5e" }))); } },
    cool27: hang(-15.4, k => F.softcooler(k, {})), flat27: hang(-14, k => { const c = k.c(COOL); k.use("fabric"); k.pad(0, 0, 0, 13.6, 10.4, 1.9, c, { e1: .3, e2: .4 }); k.box(0, 9.2, 0, 12.4, .8, 1.5, sh(c, -.16), { r: .3, seg: 1 }); k.tilt(.6, 5.4, 1, 0, 0, -12, () => k.box(0, 0, 0, 8.4, .5, .3, sh(c, -.16), { r: .1, seg: 1 })); S2.forEach(s => k.tube([[-3.4, 9, s * .7], [-2.6, 13.4, s * .4], [2.6, 13.4, s * .4], [3.4, 9, s * .7]], .5, sh(c, -.3))); }),
    papers27: { way: "up", c: "", two: [5.6, 1.4, 4.4], f(k){ k.use("paper"); for (let i = 0; i < 5; i++) k.at((i * 37 % 5 - 2) * .22, -1.8 + i * .92, 0, (i * 53 % 7 - 3) * 1.6, () => k.box(0, 0, 0, 10.6, .92, 13.4, i % 2 ? "=#f2efe4" : "=#fdfcf6", { r: .15, seg: 1 })); k.pic(0, 2.86, 0, 9.6, 12.4, ART2D.quizpaper({}), { lay: 1, k: 16 }); } },
    ext27: { way: "hang", c: "", two: [3.6, 4, 3.6], f: k => k.at(0, -17.4, 0, 0, () => F.extinguisher(k, {})) }, box27: { way: "up", c: "", two: [6.2, 1.8, 3.6], f: k => k.at(0, -2.2, 0, 0, () => F.foodtub(k, { lid: 1, ice: 1 })) }, guess27: { way: "flat", c: "", two: [4.4, .2, 2.4], f(k){ k.use("paper"); k.box(0, -1, 3.4, 9.4, 12, .5, "=#fffdf6", { r: .1, seg: 1 }); [1, -1].forEach(s => k.pic(0, -.8, 3.4 + s * .3, 9, 11.6, ART2D.guesspaper, { ry: s < 0 ? 180 : 0, k: 16 })); } }
  });

  const CORR = "sci/corr", CEYE = [-22, 54, 92], CAMC = pov(...CEYE, -52, 13.5, 40, 56), UPSTAIRS = [[29, -46, -21], [29, -9, -1], [31, 8], [50, 27]], DOWNSTAIRS = [[50, 27], [31, 8], [29, -9, -1], [29, -46, -21]], BEFORE = { before: true, tall: 1 };
  // 走完整條路線的幾成的時候人在哪裡（放大那一格要跟著人）
  const along = (pts, u) => { const L1 = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = L1.reduce((a, b) => a + b, 0); let d = all * Math.min(1, Math.max(0, u)); for (let i = 0; i < L1.length; i++){ if (d <= L1[i]) { const v = L1[i] ? d / L1[i] : 0, a = pts[i], b = pts[i + 1]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v), lerp(a[2] || 0, b[2] || 0, v)]; } d -= L1[i]; } const e = pts[pts.length - 1]; return [e[0], e[1], e[2] || 0]; };
  const zoomC = ([x, z, h], y, fov, asp) => { const dx = x - CEYE[0], dz = CEYE[2] - z; return pov(...CEYE, -Math.atan2(dx, dz) / D, Math.atan2(CEYE[1] - (h || 0) - y, Math.hypot(dx, dz)) / D, fov, 56, asp); };
  const corr = (who, more) => ({ room: CORR, view: CAMC, opt: BEFORE, who, ...more }), cell = (id, target, y, fov, rect) => [{ room: CORR, who: [id], view: CAMC, opt: BEFORE, rect: [0, 0, 1, 1] }, { room: CORR, who: [id], opt: BEFORE, view: zoomC(target, y, fov, rect[2] / rect[3] * 16 / 9), rect, name: "放大" }];
  const CUPS = "@cups27&cool27", TOPREP = [...UPSTAIRS, [110, 31], [186, 24]], AWAY = [[196, 15], [160, 30], [110, 31], ...DOWNSTAIRS];
  const STAIRS27 = CLIP3.cuts({
    "15:31:10": q => corr({ wenC: { at: TOPREP, u: within(q.k, 0, .92) }, ytC: { at: [...UPSTAIRS, [110, 35], [158, 34]], u: within(q.k, .1, 1), pose: "stand+hold@papers27" } }),
    "15:31:40": q => { const u = q.k, a = within(u, .34, .62), b = within(u, .42, .84); return corr({ wenC: a >= 1 ? null : { at: [[190, 14], [205, 2], [205, -26]], u: a, pose: a > 0 ? "stand" : "stand+door", head: a > 0 ? undefined : 150 }, ytC: b >= 1 ? null : { at: [[164, 26], [196, 16], [205, 2], [205, -26]], u: b, pose: "stand+hold@papers27", head: b > 0 ? undefined : 120 } }, { door: to => to === "prep" ? within(u, .12, .32) - within(u, .84, .98) : 0 }); },
    "15:33:20": q => { const u = q.k, w = within(u, .1, 1); return corr({ ytC: u < .06 ? null : { at: [[205, -22], [205, 4], ...AWAY.slice(1)], u: w } }, { door: to => to === "prep" ? within(u, 0, .08) - within(u, .24, .34) : 0 }); },
    // 一隻手兩杯飲料，另一隻手的保冷袋鼓鼓的
    "15:42:05": q => { const u = q.k, w = within(u, .02, 1), who = { shaoC: { at: TOPREP, u: w, pose: "stand+cup" + CUPS } }; return corr(who, u > .2 && u < .56 ? { split: cell("shaoC", along(TOPREP, w), 20, 15, [.575, .32, .41, .58]) } : {}); },
    "15:42:30": q => { const u = q.k, a = within(u, .56, .84); return corr({ shaoC: a >= 1 ? null : { at: [[190, 13], [205, 2], [205, -26]], u: a, pose: (a > 0 ? "stand+cup" : u < .36 ? "stand+knock:L" : "stand+cup") + (u < .36 && !a ? "@cool27&cups27" : CUPS), head: a > 0 ? undefined : 146 } }, { door: to => to === "prep" ? within(u, .4, .56) - within(u, .86, 1) : 0 }); },
    // 出來的時候：杯子疊在一起，袋子扁了，把門帶上
    "16:24:10": q => { const u = q.k, out = within(u, .05, .15), w = within(u, .34, 1), IT = "@stack27&flat27", me = out < 1 ? { at: [[205, -20], [205, 6], [194, 15]], u: out, pose: "stand+cup" + IT } : w <= 0 ? { at: [[194, 15]], pose: u < .32 ? "stand+door:L@flat27&stack27" : "stand+cup" + IT, head: 128 } : { at: AWAY, u: w, pose: "stand+cup" + IT }; return corr({ shaoC: u < .04 ? null : me }, { door: to => to === "prep" ? within(u, 0, .06) - within(u, .18, .3) : 0, ...(u > .4 && u < .86 ? { split: cell("shaoC", along(AWAY, w), 20, lerp(12, 17, w), [.575, .32, .41, .58]) } : {}) }); },
    "17:16:20": q => corr({}, { opt: { ...BEFORE, smoke: q.k > .34 ? 1 : 0 } }),
    "17:17:30": q => corr({ tianC: { at: [...UPSTAIRS, [110, 31], [172, 25]], u: within(q.k, .04, .86), pose: "stand+carry@ext27" } }, { opt: { ...BEFORE, smoke: 2 } })
  });

  // 補習班的教室：白板、講台、三排長桌；左邊一排窗戶，坐著的學生只看得到背影
  const PUPIL = [["#2c2430", "long"], ["#241f22", "short"], ["#3a2c28", "bob"], ["#2a2622", "short"], ["#33262a", "bun"], ["#26221f", "short"]].map(([hair, hairStyle], i) => { const id = "pupil27" + i, g = /long|bob|bun/.test(hairStyle); W[id] = { skin: ["#f0c8a0", "#e6b88e", "#f2cfae"][i % 3], hair, hairStyle, top: "#f8f6ef", coat: "#26324a", bottom: "#26324a", cut: "suit", back: true, d3: { ...UNI, ...(g ? { bottom: "=#3b4866" } : {}) } }; return id; });
  const CLASS27 = set("class", 250, 300, 66, k => {
    const e = k.o.eve || 0, WL = C3("#eef0ea", "#eff0ea", "#d6dad2", "#f2eed6"), LOW = C3("#8fb0c4", "#98b6c8", "#6f8fa4", "#a0bccc"), DESK = { toy: "=#d8b083", paper: "=#dbb78f", comic: "=#dcb285", _: "#b8926a" }, VIEW = SKY3.win(e > 1 ? "night" : e ? "dusk" : "cloudy", "city");
    k.room({ h: 66, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 13, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "tile", c: C3("#cfcbbf", "#d2cec4", "#b2ada0", "#d8cfb8"), size: 22, vary: .05 }, lip: LOW, right: 0, ways: [{ side: "T", at: [208, 240], H: 46, kind: "flat", c: "#5f7fbe", frame: "#e8eef6", to: "front", hinge: "r" }], win: [30, 86, 142].map(z => ({ side: "L", z, y: 19, w: 44, h: 33, view: VIEW, frame: "#ffffff", nx: 2 })) });
    k.at(112, 19, .4, 0, () => F.board(k, { w: 132, h: 37, kind: "white", papers: [[3, 2.4, 126, 31, (g, w, h) => { R(g, 0, 0, w, h, "#fbfdfd"); T(g, "寒假先修班　高二化學", w * .29, h * .16, h * .19, "#2f55a4", { b: 900 }); L(g, [[w * .02, h * .3], [w * .56, h * .3]], "#2f55a4", h * .02); [["第一章　反應速率", .46], ["1. 濃度", .64], ["2. 溫度", .82]].forEach(([t, y]) => T(g, t, w * .06, h * y, h * .15, "#2b3350", { a: "left", b: 700 })); L(g, [[w * .62, h * .88], [w * .62, h * .3]], "#d8483e", h * .025); L(g, [[w * .62, h * .88], [w * .95, h * .88]], "#d8483e", h * .025); L(g, Array.from({ length: 20 }, (_, i) => [w * (.63 + i * .016), h * (.36 + .46 * (1 - Math.exp(-i * .16)))]), "#2f8a72", h * .03); }]] })); k.put("wallClock", 194, 1, { y: 52, r: 5.4 });
    k.use("wood"); k.box(112, 0, 21, 176, 4, 34, "=#b88f66", { r: .6 }); k.box(112, 3.9, 21, 174, .3, 32, "=#cba277", { r: .1, seg: 1 }); k.at(84, 4, 28, 0, () => F.podiumdesk(k, { t: "明星" }));
    [62, 98, 134].forEach(z => [62, 182].forEach(x => k.at(x, 0, z, 0, () => F.cramtable(k, { w: 84, d: 13, c: DESK })))); [62, 98, 134].forEach((z, r) => [42, 82, 162, 202].forEach((x, i) => { k.at(x, 0, z + 13, 0, () => F.cramchair(k, {})); if (!(k.o.empty && r)){ if ((r * 5 + i * 3) % 4 !== 3) sheet(k, x, 16.4, z + .6, (r * 7 + i * 11) % 9 - 4, 8.4, 10, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, w * .1, h * .08, w * .5, h * .06, "#3a4a66"); scrib(g, w * .1, h * .22, w * .8, 7, h * .1, "#9aa6b8"); }); } }));
    [[70, 40], [178, 40], [70, 108], [178, 108]].forEach(([x, z]) => k.hang(() => { k.use("plain"); k.box(x, 62.6, z, 52, 2.4, 6, "=#ffffff", { r: .4, seg: 1 }); }));
    return { night: () => e > 0, nightL: { key: "#fff4de", k: .84, sky: "#eef2f6", land: "#b0a898", h: .86, env: .6 }, dayL: { key: "#f8fbff", k: .9, sky: "#e6eef4", land: "#b6ae9e", h: .88, env: .62 } };
  }, o => "e" + (o.eve || 0) + (o.empty ? "x" : ""));
  const CX = 230, CY = 78, CZ = 214, CLSCAM = pov(CX, CY, CZ, 35.5, 24, 50, 66), DESKH = () => high() ? 2 : .6, SEATP = [[82, 75], [162, 75], [202, 75], [42, 111], [162, 111], [202, 111]], CLASSMATES = more => Object.fromEntries(PUPIL.map((id, i) => [id, { at: [[...SEATP[i], DESKH()]], pose: i % 3 === 1 ? "sit+none" : "sit+write", head: 180 + (i * 7 % 5 - 2) * 3, nod: i % 3 === 1 ? -4 : 10, ...more }]));
  const HISEAT = [42, 147], asleep = () => ({ at: [[HISEAT[0], HISEAT[1] - 2, DESKH()]], pose: "sit+asleep25", head: 172, look: { blink: 1 }, still: true }), cls = (eve, who, more) => ({ room: CLASS27, view: CLSCAM, opt: { eve, tall: 1 }, who, ...more });
  const zoomS = (x, y, z, fov, asp) => { const dx = CX - x, dz = CZ - z; return pov(CX, CY, CZ, Math.atan2(dx, dz) / D, Math.atan2(CY - y, Math.hypot(dx, dz)) / D, fov, 66, asp); };
  const CRAM27 = CLIP3.cuts({
    // 從後門進來，坐到最後一排靠窗的位子
    "16:27:10": q => { const u = q.k, w = within(u, .04, .74); return cls(0, { ...CLASSMATES(), bohanC: w < 1 ? { at: [[262, 160], [214, 166], [120, 166], [60, 164], [44, 152]], u: w, pose: "stand+carry:L@bag/#2a2f3a" } : { at: [[...HISEAT, DESKH()]], pose: "sit+none", head: 180 } }); },
    "16:30:00": q => { const u = q.k, w = within(u, .04, .56); return cls(0, { ...CLASSMATES(), bohanC: { at: [[...HISEAT, DESKH()]], pose: "sit+none", head: 178 }, ganC: { at: [[224, -20], [222, 12, 0], [196, 22, 4], [112, 24, 4]], u: w, pose: w < 1 ? "stand" : "stand+point", head: w < 1 ? undefined : 24 } }, { door: within(u, 0, .08) - within(u, .24, .36) }); },
    "17:16:00": q => { const u = q.k, who = { ...CLASSMATES(), bohanC: asleep(), ganB: { at: [[128, 14, 4]], pose: "stand+write@pen", head: 172 } }, all = Object.keys(who); return cls(1, who, u > .2 ? { split: [{ room: CLASS27, who: all, view: CLSCAM, opt: { eve: 1, tall: 1 }, rect: [0, 0, 1, 1] }, { room: CLASS27, who: all, opt: { eve: 1, tall: 1 }, view: zoomS(HISEAT[0] + 4, 20, 141, 13, 1.42), rect: [.575, .44, .41, .52], name: "放大" }] } : {}); },
    "18:00:00": q => { const u = q.k, w = within(u, .1, .82); return cls(2, { ...CLASSMATES({ pose: "sit+none", nod: 0 }), bohanC: asleep(), ganC: w >= 1 ? null : { at: [[112, 24, 4], [196, 22, 4], [222, 12, 0], [224, -22]], u: w, pose: "stand+carry@book/#2f55a4" } }, { door: within(u, .4, .52) - within(u, .84, .98) }); },
    "18:32:00": q => { const u = q.k, w = within(u, .28, 1); return cls(2, { bohanC: { at: w > 0 ? [[44, 154], [60, 164], [120, 166], [214, 166], [262, 160]] : [[46, 156]], u: w, pose: "stand+carry:L@bag/#2a2f3a", head: w > 0 ? undefined : 60 } }, { opt: { eve: 2, empty: true, tall: 1 } }); }
  });
  CLIP3.stage("chemlab:c27_corr", STAIRS27); CLIP3.stage("chemlab:c27_room", CRAM27);

  /* =========================================================
     真相重現（九段）：只交代順序，不拍人受傷；燒起來的時候只看得到窗邊的桌子和火光
     ========================================================= */
  const PRINT = "admin/print", OFFICE = "admin/office", PREP = "sci/prep", PRIN = "admin/prin", IN = { tall: 1 }, EVE = { tall: 1, eve: 1 }, PRE = { tall: 1, before: true, phase: 0 }, SET27 = { rig: 1, net: 1 };
  const dozing = () => ({ at: [[66, 36, high() ? 2 : .6]], pose: "sit+asleep25", head: 180, look: { blink: 1 }, still: true });
  const RP27 = CLIP3.cuts({
    // 印刷室：用自己的帳號，多印了四十份
    "01/11 18:42": q => { const u = q.k; return { room: PRINT, view: glide(vw(140, 34, 156, 15, 25, 26), vw(148, 34, 104, 14, 26, 40), soft(within(u, .1, .6))), opt: EVE, who: { shaoC: { at: [[143, 41]], pose: u < .44 ? "stand+type" : u < .6 ? "stand+reach" : "stand+hold@papers27", head: u < .44 ? 158 : u < .6 ? 128 : 96, turn: u < .6 ? 30 : 20, nod: u > .6 ? 10 : 6 } } }; },
    // 她拿著補習班的猜題卷來找他
    "01/22 17:30": q => { const u = q.k, w = within(u, 0, .34); return { room: OFFICE, view: glide(vw(108, 40, 156, 14, 26, 0), vw(108, 42, 106, 12, 28, 0), soft(within(u, .3, .8))), opt: EVE, who: { wenC: { at: [[60, 60], [92, 50]], u: w, pose: w < 1 ? "stand+carry@guess27" : "stand+give@guess27", head: w < 1 ? undefined : 74, turn: 22, mood: "angry" }, shaoC: { at: [[126, 50]], pose: "stand", head: -62, turn: -8, mood: u > .6 ? "worried" : "plain" } } }; },
    // 那天晚上，冷凍庫裡多了一盒水
    "01/22 18:10": q => { const u = q.k, w = within(u, 0, .2), put = u > .52; return { room: OFFICE, view: glide(vw(240, 32, 132, 14, 27, 0), vw(249, 28, 92, 13, 30, -8), soft(within(u, .1, .5))), opt: { ...EVE, icebox: within(u, .16, .32) - within(u, .74, .92), tub: put }, who: { shaoC: { at: [[212, 56], [246, 58], [269, 33]], u: w, pose: u < .4 ? "stand+hold@box27" : put ? (u < .74 ? "stand" : "stand+door:L") : "stand+reach@box27", head: w < 1 ? undefined : -100, turn: 16 } } }; },
    // 兩杯咖啡，一個保冷袋
    "01/25 15:42": q => { const u = q.k, w = within(u, 0, .34), got1 = u > .66; return { room: PREP, view: glide(vw(96, 42, 160, 15, 25, 0), vw(88, 42, 104, 13, 28, 0), soft(within(u, .2, .66))), opt: { ...PRE, nochair: true }, who: { wenC: { at: [[72, 42, high() ? 2 : .6]], pose: got1 ? (u > .84 ? "sit+drink@papercup" : "sit+cup@papercup") : "sit+none", head: 58, mood: "smile" }, shaoC: { at: [[150, 50], [104, 46]], u: w, pose: w < 1 ? "stand+cup@cups27&cool27" : got1 ? "stand+cup@papercup&cool27" : u < .42 ? "stand+cup@cups27&cool27" : "stand+give@papercup&cool27", head: w < 1 ? undefined : -66, mood: "smile" } } }; },
    // 她睡著以後
    "01/25 16:10": q => { const u = q.k, near = u > .4, rig27 = { ...SET27, ice: 1 }; return near ? { room: PREP, view: glide(vw(246, 28, 112, 15, 26, 34), vw(252, 26, 78, 15, 27, 34), soft(within(u, .42, .9))), opt: { ...PRE, cabOpen: true, norw: true, rigset: rig27 }, who: { shaoC: { at: [[236, 41]], pose: "stand+reach", head: 142, turn: 30, nod: 6 }, wenC: dozing() } }
      : { room: PREP, view: vw(144, 42, 262, 18, 22, 0), opt: { ...PRE, cabOpen: true, rigset: u > .3 ? rig27 : {} }, who: { wenC: dozing(), shaoC: { at: [[196, 36], [236, 41]], u: within(u, .16, .36), pose: u < .16 ? "stand+reach" : "stand+carry@tinybag", head: u < .16 || u > .36 ? 160 : undefined } } }; },
    // 門一關就鎖了；水一滴一滴落下來
    "01/25 16:24": q => { const u = q.k, out = within(u, 0, .16), w = within(u, .46, 1.3), IT = "@stack27&flat27", M = [[194, 16], [150, 34], [80, 32]], opt = { ...PRE }, who = { shaoC: out < 1 ? { at: [[205, -16], [205, 6], [194, 16]], u: out, pose: "stand+cup" + IT } : w <= 0 ? { at: [[194, 16]], pose: u < .4 ? "stand+door:L@flat27&stack27" : "stand+cup" + IT, head: u < .4 ? 128 : 60, turn: 24 } : { at: M, u: w, pose: "stand+cup" + IT } }, view = vw(214, 34, 160, 14, 26, 0), set1 = { ...PRE, norw: true, rigset: { ...SET27, ice: .9, drip: 1, fill: .12 + .1 * u } }; return { room: CORR, view, opt, who, door: to => to === "prep" ? 1 - within(u, .2, .36) : 0, split: [{ room: CORR, who: ["shaoC"], view, opt, rect: [0, 0, 1, 1] }, ...(u > .4 ? [{ room: PREP, who: [], opt: set1, view: vw(257, 19, 44, 16, 29, 16), rect: [.6, .32, .385, .56], name: "準備室" }] : [])] }; },
    // 第一個簽到
    "01/25 16:28": q => { const u = q.k; return { room: PRIN, view: glide(vw(102, 48, 168, 16, 25, 0), vw(86, 48, 112, 18, 24, 0), soft(within(u, .2, .8))), opt: { ...IN, rain0: true }, who: { shaoC: { at: [[72, 35, high() ? 2.4 : 1]], pose: u < .7 ? "sit+write@pen" : "sit+none", head: 6, nod: u < .7 ? 14 : 0, mood: u < .7 ? "plain" : "smile" }, prC: { at: [[128, 35, high() ? 2.4 : 1]], pose: "sit+none", head: -26, mood: "smile" } } }; },
    // 瓷皿滿了；冰融光了，火燒起來
    "01/25 17:16": q => { const u = q.k, B2 = q.beat.join; if (B2){ const opt = { ...IN, rain0: true }, view = glide(vw(134, 44, 200, 16, 25, 0), vw(130, 44, 180, 15, 26, 0), soft(u)), who = { shaoC: { at: [[72, 35, high() ? 2.4 : 1]], pose: "sit+none", head: 20, turn: 8, mood: "plain", nod: u > .4 ? -4 : 0 }, prC: { at: [[128, 35, high() ? 2.4 : 1]], pose: u > .46 ? "sit+phone" : "sit+none", head: -26, mood: u > .4 ? "shock" : "plain" } }, all = Object.keys(who);
        return { room: PRIN, view, opt, who, split: [{ room: PRIN, who: all, view, opt, rect: [0, 0, 1, 1] }, { room: PREP, who: [], opt: { ...PRE, norw: true, rigset: { rig: 1, fill: 1, spill: 1 }, fire: .75 + .25 * soft(u), haze: 1 }, view: vw(252, 26, 78, 15, 27, 16), rect: [.6, .1, .385, .56], name: "準備室" }] }; }
      return { room: PREP, view: glide(vw(256, 25, 74, 15, 28, 14), vw(256, 23, 54, 15, 28, 14), soft(within(u, 0, .7))), opt: { ...PRE, norw: true, rigset: { ...SET27, ice: lerp(.32, .2, u), drip: 1, fill: lerp(.86, 1, within(u, 0, .3)), spill: u > .34 }, fire: within(u, .62, .96) * .4 }, who: {}, flash: [.6] }; }
  }, { over: (g, w, h, q, scr) => { const u = q.k, t = now(q);
    // 影印機的螢幕
    if (t === "01/11 18:42"){ const a = fade(u, .16, .96); if (a > 0){ const X = w * .035, Y = h * .15 + (1 - soft(within(u, .16, .28))) * h * .06, A = w * .29, B = h * .4; g.save(); g.globalAlpha = a; RR(g, X + h * .012, Y + h * .016, A, B, h * .02, "rgba(20,24,40,.35)"); RR(g, X, Y, A, B, h * .02, "#16324c"); RR(g, X, Y, A, B * .2, h * .02, "#2f5f8a"); T(g, "影印", X + A * .5, Y + B * .11, B * .11, "#ffffff", { b: 900 }); [["帳號", "邵文正"], ["原稿", "高二化學　母卷"], ["份數", String(Math.max(1, Math.round(40 * soft(within(u, .3, .62)))))]].forEach(([m, n], i) => { const y = Y + B * (.36 + i * .23); T(g, m, X + A * .07, y, B * .1, "#8fc0e8", { a: "left", b: 700 }); T(g, n, X + A * .27, y, B * (i === 2 ? .19 : .12), i === 2 ? "#ffd76a" : "#f2f8ff", { a: "left", b: 900 }); }); g.restore(); } }
    if (t === "01/25 17:16" && q.beat.join) SAY(g, w, h, [.46, .36], "鈴──鈴──", fade(u, .3, 1.2), -.06, .02); } });
  ["c27_print", "c27_office", "c27_prep", "c27_prin"].forEach(id => CLIP3.stage("chemlab:" + id, RP27));
})();
