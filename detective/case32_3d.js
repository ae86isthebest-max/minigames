/* =========================================================
   第 32 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case32_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 魚市的拍賣場、麻將館、廟口跟第 28、7、17 集是同一間（CG3.market28、CG3.mjhall7、CG3.tsquare17），只換掉這一集不一樣的東西
   - 新的地方：二號橋下的步道、魚市後門、堤岸、頂樓加蓋和鴿舍、搬運工宿舍
   - 防水布、橋墩、欄杆、水閘、鴿子、鴿舍、上下舖、鐵櫃、米酒瓶 … 在 style3d/canal3.js
   ========================================================= */
(() => {
  const EP32 = typeof CASES !== "undefined" && CASES.find(c => c.id === "canal");
  if (!EP32 || typeof E3 === "undefined") return;
  if (EP32.after && !EP32.after.scene) EP32.after.scene = "funeral";      // 收工那一段是告別式，不是咖啡店
  if (!EP32.world || !EP32.world.canal || !EP32.world.canal.top || typeof CG3 === "undefined" || !CG3.market28 || !CG3.mjhall7 || !CG3.tsquare17) return;
  const { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { sh } = K, { C3, sheet, cut, sitz, cast, opened, around, rig, ceil } = NOTE3, room = NOTE3.room("canal"), got = NOTE3.got;
  const lookOf = id => (EP32.suspects.find(q => q.id === id) || {}).look, W = EP32.looks, flat = { r: 0, seg: 1 }, { tin, TIN, REDBAND } = CG3.harbour;
  // 人物：警員深藍色制服；清潔隊員橘色背心、白色上衣；黑狗很高、右前臂包著保鮮膜；阿昌比較矮；林春霞老闆娘的圍裙跟第 17 集一樣是藍色
  const dress = (L, d3) => { if (L) L.d3 = { ...(L.d3 || {}), ...d3 }; };
  LOOK3.tailor(EP32, { hong: "zip", zeng: "zip", wangshi: "open", fanC: "zip", fanN: "zip", bao: "suit", baoC: "suit" });
  dress(lookOf("hong"), { coat: "=#26355c", top: "=#dfe6f2", bottom: "=#26304c", capColor: "=#22305a", splay: 0 });
  [lookOf("chun"), W.chunC].forEach(L => dress(L, { top: "=#f4f1ea", coat: null, vest: "=#f07a2c", vestTrim: "=#fff3b0", bottom: "=#4a5a6e", hat3: "" }));
  [lookOf("heigou"), W.hgC].forEach(L => dress(L, { top: "=#2c2e38", bottom: "=#4a4c56", size: 1.08, rolled: "F", inkfilm: "F" }));
  [lookOf("chang"), W.chC].forEach(L => dress(L, { size: .95 }));
  [W.fanC, W.fanN].forEach(L => dress(L, { coat: "=#6d717c", top: "=#33353e", bottom: "=#3a3c48", shoes: "=#262932", capColor: "=#5a606c" }));
  dress(lookOf("ayue"), { apron: "=#5f93c4" }); [lookOf("bao"), W.baoC].forEach(L => dress(L, { coat: "=#4a3a40", top: "=#c23a4a" }));

  /* =========================================================
     二號橋下：石頭堤岸、往街上的階梯、橋邊的欄杆（一層灰、三張完整的蜘蛛網）、運河裡的橋墩（右邊＝上游，掛著一圈從魚市沖下來的垃圾）、
     往水邊的三階小階梯；第一天有帆布、封鎖線；右邊運河轉彎，後面是魚市的藍色鐵皮
     ========================================================= */
  const STONE = C3("#b9b1a2", "#bcb4a7", "#968e80", "#c6b896"), WALK = C3("#cbc6ba", "#cdc8be", "#a8a398", "#d3c9ac"), CONC = C3("#d2cdc1", "#d3cec4", "#b4aea2", "#d8ceb2"), WET = { toy: "=#5fae88", paper: "=#74ae8b", comic: "=#62b48f", _: "=#4c8469" }, MOSSC = { toy: "=#79b04e", paper: "=#83b05e", comic: "=#7cb850", _: "=#5d8f3c" };
  const YB = (k, x0, x1, z, y = 0) => { const n = Math.max(1, Math.round((x1 - x0) / 11)), u = (x1 - x0) / n; k.use("paint"); for (let i = 0; i < n; i++) k.box(x0 + u * (i + .5), y, z, u, 2.2, 4.4, i % 2 ? "=#3a4152" : "=#f2c23a", { r: .3, seg: 1 }); };
  // q：sky＝天氣、day0＝第一天、C＝片段（往外多畫一圈）、coat＝天剛亮的時候卡在橋墩旁邊的那件外套
  const BRIDGE = (k, q) => {
    const { sky, day0, C = 0, coat = 0 } = q, a = C ? -420 : -120, b = C ? 900 : 480, E = 344, WY = -14, TOP = 50;
    if (C) around(k, sky, "harbor", 160, -84, 480); else k.outdoor({ h: 74, z0: -60, far: SKY3.far(sky, "harbor"), fz: -190, fy: -120, fh: 230, out: 200 });
    // 水：綠色、很慢
    k.sea(sky, { x0: a - 40, x1: b + 40, z0: C ? -420 : -190, z1: C ? 420 : 210, y: WY, n: 16, seed: 32, c: WET });
    // 步道（前緣黃黑相間）、往水邊的三階
    k.floor({ kind: "paving", c: WALK, size: 24, vary: .06, x0: a, x1: E, z0: 0, z1: 56, slab: 0, holes: [[232, 46, 254, 56]] });
    k.use("concrete"); [[a, 232], [254, E]].forEach(([p, r]) => { k.box((p + r) / 2, WY - 3, 54, r - p, 16.8, 4, CONC, { r: .4 }); k.box((p + r) / 2, WY - 1, 56.2, r - p, 3.2, 1.2, MOSSC, { r: .6 }); }); k.box(E - 2, WY - 3, 27, 4, 16.8, 58, CONC, { r: .4 }); YB(k, a, 230, 53.4); YB(k, 256, E, 53.4); k.at(E - 2.4, 0, 0, -90, () => YB(k, 4, 50, 0)); k.box(243, WY - 3, 44.8, 22.4, 16.8, 2.6, CONC, { r: .2, seg: 1 }); for (let i = 0; i < 4; i++) k.box(243, WY - 3, 48.6 + i * 5, 22, 13.6 - i * 3.4, 5.4, i % 2 ? CONC : sh(k.c(CONC), .1), { r: .5 }); k.box(243, WY - 1.2, 66.4, 22.4, 3, 1.4, MOSSC, { r: .6 });
    // 堤岸的石牆、往街上的階梯
    [[a, 10], [56, 296]].forEach(([p, r]) => k.wallRun({ a: p, b: r, h: TOP, t: 8, c: STONE, pat: "brick", mat: "concrete", base: 0, crown: "=" + k.c(CONC) })); k.use("leaf"); { const r = K.rng(8); for (let i = 0; i < 26; i++){ const x = a + 20 + r() * (270 - a); if (x > 4 && x < 62) continue; k.ball(x, .4 + r() * 1.4, .6, 5 + r() * 6, 1.6 + r() * 1.6, .7, MOSSC, { a: 12, b: 7 }); } }
    k.use("concrete"); [[4, 12], [62, 12]].forEach(([x, w]) => k.box(x, 0, -29, w, TOP, 46, STONE, { r: .3 })); k.stairsUp({ x0: 10, x1: 56, z1: -1, n: 9, h: TOP, dz: 5, c: CONC, riser: sh(k.c(CONC), -.16), rail: 0 }); S2.forEach(s => { k.use("metal"); k.tube([[33 + s * 20, 13, 3], [33 + s * 20, 16, -2], [33 + s * 20, TOP + 13, -44]], 1, "steel", { n: 20 }); k.rod([33 + s * 20, 0, 3], [33 + s * 20, 14, 3], .9, "steel"); });
    // 上面的馬路
    k.floor({ kind: "asphalt", c: C3("#8d929c", "#93979f", "#70757f", "#9a978f"), size: 60, x0: a, x1: 296, z0: -60, z1: -8, y: TOP - .1, slab: 0, holes: [[10, -46, 56, -8]] }); k.box(296, WY - 3, -34, 8, TOP + 17, 56, STONE, { r: .3 });
    // 左邊的欄杆、二號橋
    k.at(-54, TOP + 2.6, -3, 0, () => F.canalrail32(k, { w: 112, h: 17, step: 28 })); F.bridgeside32(k, { x0: 66, x1: 296, y: 42, z: 5, t: "二 號 橋" }); k.use("concrete"); [150, 264].forEach(x => { k.box(x + 13, 0, 1.6, 26, 42, 6, sh(k.c(CONC), -.08), { r: .6 }); k.box(x + 13, 38, 2.6, 32, 4.4, 9, CONC, { r: .6 }); });
    // 右邊：運河在這裡轉彎，後面是魚市
    k.at(320, 0, 2.6, 0, () => F.canalrail32(k, { w: 46, h: 20, step: 23 })); k.at(410, WY + 2, -46, 0, () => { k.use("concrete"); k.box(0, -8, 4, 170, 12, 40, CONC, { r: .6 }); k.at(-80, 4, 0, 0, () => k.wallRun({ a: 0, b: 160, h: 34, ...tin(k, TIN, 34, { dado: 0 }), crown: 0, open: [] })); k.use("plain"); k.box(0, 28, 1, 150, 8, 1.6, "=#d8433a", { ...flat }); k.pic(-32, 28.6, 2, 60, 6.8, cut((g, w, h) => T(g, "南　澳　魚　市", w / 2, h * .54, h * .82, "#fff8e8", { b: 900 })), { cut: 1, k: 12 }); k.use("metal"); k.tilt(0, 38, -8, 0, 14, 0, () => k.box(0, 0, 0, 176, 1.4, 26, { toy: "=#4a94d8", paper: "=#5a96cc", comic: "=#4c98dc", _: "=#3c78b0" }, { r: .4 })); });
    // 運河裡的橋墩：走動的時候只畫到水面上一截，過場才看得到橋面
    k.at(163, WY, 73, 0, () => F.canalpier32(k, { w: 25, d: 26, top: C ? 56 : 27, junk: 1, cap: C ? 0 : 1 })); const deck = () => { k.use("concrete"); k.box(163, 42, 118, 104, 9, 226, CONC, { r: .5 }); k.box(163, 50.6, 118, 108, 2.4, 226, sh(k.c(CONC), .12), { r: .5 }); S2.forEach(s => k.at(163 + s * 52, 53, 118, 90, () => F.canalrail32(k, { w: 224, h: 17, step: 28 }))); }; if (C) deck(); else k.tall(() => { k.use("concrete"); k.box(163, 12, 73, 24.6, 30, 25.6, CONC, { r: 1 }); deck(); });
    // 卡在橋墩旁邊的外套（天剛亮）
    if (coat) k.at(190, WY + .4, 76, 16, () => { F.drape(k, { w: 30, d: 15, c: "=#6d717c", base: (x, z) => .2, up: [[-6, 2.6, 0, 8, 5], [6, 2, 1, 7, 4]] }); [[34, 20], [48, 28]].forEach(([w, d]) => k.ring(0, 0, 0, w / 2, .24, "=#cfeee0", { rx: 90, a: 40, b: 5 })); });
    // 派出所的摺疊桌：一袋隨身物品、洪所長的夾板
    if (!C){ k.at(214, 0, 24, 0, () => { F.foldtable(k, { w: 42, d: 15, h: 17, c: "#dfe4e8" }); k.at(-10, 17.1, -.6, 4, () => { F.evidenceBag(k, { w: 16, item: () => { k.use("leather"); k.box(-3.4, .3, -1.6, 7, 1.2, 5, "=#7a4a30", { r: .4 }); k.use("metal"); k.ring(3, .7, -2, 1.5, .28, "steel", { rx: 90, a: 18, b: 6 }); [[4.8, -1], [3.2, .6]].forEach(([x, z]) => k.box(x, .4, z, .9, .4, 3, "=#d8b04a", { r: .1, seg: 1 })); k.ring(.8, .8, -3.4, .9, .4, "=#3f86d8", { rx: 90, a: 16, b: 6 }); k.use("plain"); k.box(-3, .3, 3.4, 6, .5, 2.4, "=#dfe6ec", { r: .2, seg: 1 }); for (let i = 0; i < 4; i++) k.ball(-5 + i * 1.4, .9, 3.4, .5, .3, .5, i < 2 ? "=#f0a0b8" : "=#eef2f6", { a: 8, b: 5 }); k.box(3.4, .3, 3.2, 5, .8, 2.6, "=#f4e8b8", { r: .2, seg: 1 }); k.box(3.4, 1, 3.2, 5, .2, 1, "=#d8433a", { r: .05, seg: 1 }); } }); }); k.at(11, 17.1, .4, -7, () => F.clipboard(k, { w: 13, d: 11, c: "#a8743f", draw: ART2D.report32 })); }); }
    k.at(-20, 0, 9, 0, () => F.bin(k, { c: "#5f8f6a", r: 6, h: 13, junk: [] })); [[70, 34, 30], [282, 12, -40], [290, 20, 160]].forEach(([x, z, r], i) => C || k.at(x + 6, 0, z + 2, r, () => F.pigeon32(k, { c: i, act: i === 1 ? 0 : 1, seed: i + 3 })));
    // 帆布下面的人（蓋得好好的，只露出一雙舊布鞋）、一段封鎖線
    if (day0){
      k.at(108, 0, 26, 0, () => F.tarpbody32(k, {})); k.at(0, 0, 0, 0, () => F.tape(k, { a: [66, 19, 3], b: [66, 19, 27] })); [3, 27].forEach(z => { k.use("metal"); k.rod([66, 0, z], [66, 23, z], .9, "=#e8b83a", { seg: 9 }); k.turn(66, 0, z, [[0, 0], [3.6, 0], [3.2, 1], [0, 1.2]], "=#4a5066", { seg: 16 }); }); }
    return { edge: 105, view: 262, fit: 138, ground: (x, z) => x > 231 && x < 255 && z > 46 ? -Math.min(13, (z - 46) * .66) : 0, block: [[a, 57, 231, 300], [255, 57, b, 300], [231, 66, 255, 300], [E, -80, b, 300], [296, -80, b, .5]] };
  };
  room("canal", "bridge", (k, ph) => {
    const sky = SKY3.kind(ph), L = BRIDGE(k, { sky, day0: !ph && !k.o.clip });
    if (!ph){ k.mark("o32_body", 104, 13, 27); k.mark("o32_shoes", 137, 15, 26); k.mark("d32_tape", 66, 24, 15); } k.mark("o32_pockets", 203, 25, 24); k.mark("doc32_report", 226, 25, 24); k.mark("o32_pier", 172, 16, 64); k.mark("o32_bridgerail", 112, 58, 8); k.mark("o32_w_bridge", 243, -4, 66); k.mark("d32_far", 330, 20, -6);
    return { ...L, dayL: SKY3.light(sky).dayL, night: () => false, wind: 1, stand: { o32_body: [104, 110], o32_shoes: [146, 100], d32_tape: [82, 80], o32_pier: [190, 106] }, hold: q => q.id === "chun" && "stand+broom@broom", poses: k.o.clip ? [] : [{ at: [212, 72], x: 214, z: 8, head: -8 }, { at: [20, 74], x: 24, z: 14, head: 32, as: "idle" }] };
  });

  /* =========================================================
     鑑識中心：一整排貼了標籤的水樣、蓋著白布的推床（鞋子的證物袋在下層）、小推車上手寫的解剖紀錄
     ========================================================= */
  const COURT32 = o => cast(o, "hong") && cast(o, "qian");
  const SEATS32 = { hong: { x: 116, z: 40, head: 22 }, qian: { x: 150, z: 30, head: 6 }, wu: { x: 190, z: 40, head: -18 }, xu: { x: 84, z: 62, head: 34 }, _you: { x: 228, z: 60, head: -40 } };
  const SALT32 = (g, w, h) => { R(g, 0, 0, w, h, "#16324a"); T(g, "鹽分（千分之）", w * .06, h * .13, h * .11, "#e8f4fb", { a: "left", b: 800 }); [["二號橋", .16, "#7fe0a8"], ["堤岸", .17, "#7fe0a8"], ["水溝", .86, "#ff9ab0"], ["肺", .8, "#ff9ab0"]].forEach(([t, v, c], i) => { const y = h * (.32 + i * .16); T(g, t, w * .06, y, h * .1, "#cfe4f2", { a: "left", b: 800 }); R(g, w * .34, y - h * .045, w * .58 * v, h * .09, c); }); };
  const SCALES32 = (g, w, h) => { R(g, 0, 0, w, h, "#2b2036"); O(g, w * .42, h * .52, h * .4, "#f6e4ea"); [[.3, .4, .1], [.46, .62, .13], [.5, .34, .08]].forEach(([x, y, r], i) => { O(g, w * x, h * y, h * r, ["#c8dcec", "#d8d0ea", "#cfe6dc"][i]); for (let j = 1; j < 4; j++){ g.strokeStyle = "rgba(90,100,140,.5)"; g.lineWidth = h * .008; g.beginPath(); g.arc(w * x, h * y, h * r * j / 4, 0, 6.3); g.stroke(); } }); T(g, "魚鱗", w * .84, h * .2, h * .12, "#ffd9e4", { b: 800 }); T(g, "×40", w * .84, h * .82, h * .11, "#d8c8f0", { b: 800 }); };
  const PHONE32 = (g, w, h) => { R(g, 0, 0, w, h, "#17303c"); T(g, "通話紀錄", w * .06, h * .13, h * .11, "#dff2f4", { a: "left", b: 800 }); [.32, .5, .68, .86].forEach((y, i) => { R(g, w * .06, h * (y - .06), w * .88, h * .12, i === 2 ? "#3a6a8a" : "#21424f"); R(g, w * .1, h * (y - .02), w * (.2 + i % 2 * .06), h * .045, "#a8d4dc"); R(g, w * .56, h * (y - .02), w * .28, h * .045, i === 2 ? "#ffe08a" : "#7fb0ba"); }); };
  room("lab", "lab32", (k, ph) => {
    const FEW = COURT32(k.o);
    const back = CG3.lab(k, ph, { screens: [SALT32, SCALES32, PHONE32], seat: FEW ? [262, 74, 150] : [240, 43, 196], map: { cells: [], t: "" , pins: ["舊港"] }, bench: q => {
      q.at(66, 18, 33, 0, () => F.waterjars32(q, {})); q.put("deskLamp", 104, 29, { y: 18, c: "#5f94c8" }).put("gloves", 36, 41, { y: 18 }); q.at(94, 18, 41, 20, () => F.pen(q, { c: "#2b3444" })); q.at(36, 18, 32, 0, () => { q.use("metal"); q.box(0, 0, 0, 8, 1.4, 9, "#5b6b7c", { r: .5 }); q.box(0, 1, -3.4, 2.6, 12, 2.4, "#eef2f5", { r: .7 }); q.tilt(0, 11, -1, 0, 24, 0, () => q.turn(0, -5, 0, [[0, 0], [1.4, 0], [1.6, 8], [1.2, 8.6], [0, 8.6]], "#eef2f5", { seg: 16 })); q.box(0, 4.4, 1, 7, .9, 6, "#3d4b5a", { r: .3 }); }); } });
    // 蓋著白布的推床；下層左邊放著一袋鞋子
    if (!FEW) k.at(160, 0, 58, 0, () => { k.blob(0, 0, 76, 30); k.use("metal"); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { k.rod([a * 29, 2.4, b * 8], [a * 29, 15, b * 8], 1.1, "steel"); k.use("plain"); k.ball(a * 29, 1.5, b * 8, 1.6, 1.6, 1.2, "=#39414d", { a: 12, b: 9 }); k.use("metal"); }); k.box(0, 4, 0, 62, 1.2, 18, "=#b9c6ce", { r: .5 }); k.box(0, 14.6, 0, 66, 1.8, 21, "=#c9d5dc", { r: .7 }); k.rod([34, 15.4, -8], [38, 19, -8], .9, "steel"); k.rod([34, 15.4, 8], [38, 19, 8], .9, "steel"); k.rod([38, 19, -8], [38, 19, 8], 1.1, "steel");
      k.at(0, 16.4, 0, 0, () => F.drape(k, { w: 64, d: 20, c: "=#fbfcfa", base: (x, z) => Math.max(Math.abs(x) / 32, Math.abs(z) / 10) > .92 ? .2 : 1.2, up: [[-22, 7.6, 0, 6.4, 6], [-12, 5.6, 0, 9, 8], [4, 5, 0, 16, 7], [20, 4.4, -3, 10, 4], [20, 4.4, 3, 10, 4], [28, 6, 0, 4, 6]] })); k.use("paper"); k.pic(24, 5.4, 9.3, 7, 4.4, LINES("#fffdf4", [["3/2", 1, "#2f3a54"]]), { k: 26 });
      k.at(-21, 5.2, 3.6, 0, () => { k.at(-3.4, .4, 0, 8, () => F.laceshoe32(k, { n: 2, side: 1, tread: 0 }), .8); k.at(3.4, .4, .4, -6, () => F.laceshoe32(k, { n: 1, side: -1, loose: 1, tread: 1 }), .8); k.use("plain"); k.box(0, 0, 0, 17, 9.4, 12.6, "=#e6f2f6", { r: 2, mat: "glass" }); k.box(0, 9, 0, 17, 1.4, 1.4, "=#d8453a", { r: .4 }); }); });
    // 小推車：解剖紀錄
    k.at(FEW ? 28 : 212, 0, FEW ? 72 : 54, 0, () => { k.blob(0, 0, 30, 20); k.use("metal"); [3.4, 15].forEach(y => k.box(0, y, 0, 24, 1.4, 14, "=#c4d0d8", { r: .5 })); S2.forEach(a => S2.forEach(b => { k.rod([a * 11, 1.6, b * 6], [a * 11, 16.4, b * 6], .8, "steel"); k.ball(a * 11, 1.3, b * 6, 1.4, 1.4, 1.1, "=#39414d", { a: 10, b: 8 }); })); sheet(k, -2, 16.5, 0, -4, 16, 12.4, ART2D.autopsy32, "#fbfdfc"); k.at(9, 16.4, 2, 76, () => F.pen(k, { c: "#2b3444" })); k.at(4, 4.6, 0, 0, () => k.box(0, 0, 0, 10, 5, 8, "=#8fc4e0", { r: .6 })); });
    if (!FEW){ k.mark("o32_shoes2", 139, 18, 70); k.mark("doc32_autopsy", 210, 26, 55); k.mark("d32_gurney", 172, 27, 58); } k.mark("d32_samples", 66, 34, 34);
    return { ...back, stand: { o32_shoes2: [118, 138], d32_samples: [92, 116], d32_gurney: [172, 142], doc32_autopsy: [212, 132] },
      poses: k.o.clip ? [] : [{ at: [200, 138], x: 238, z: 76, head: -30 }, { at: [124, 96], x: 124, z: 36, head: 34 }],
      dress: (p, o) => { const s = COURT32(o) && SEATS32[p.id]; if (!s) return null; const { z, mood, ...at } = s; return { ...at, y: 60 + z, ...(mood ? { mood } : {}), talking: p.act === "talk" }; },
      shot: (ppl, o) => COURT32(o) ? { x: 156, y: 60 + 44, w: 256, pitch: 15, up: 23 } : null };
  }, o => COURT32(o) ? "v" : "");

  /* =========================================================
     南澳魚市・拍賣場（第 28 集同一間）：班表、今天清晨的拍賣價、潮汐表、接到後門的監視器、磅秤、四格置物櫃（最右邊那一格開著）、往後巷的門
     ========================================================= */
  const HALLV = (k, ph) => ({
    ids: { o28_notice: "doc32_roster", o28_board: "o32_board", doc28_tide: "d32_tide", cctv28_pier: "cctv32_alley", o28_scale: "o32_scale" },
    doors: { back: { kind: "metal", c: C3("#7f95a8", "#8698a8", "#62788c"), frame: "#5f7382", H: 43, sign: "後門", signC: "#d8433a", hinge: "l" } },
    papers: [[2, 1.6, 24, 25, ART2D.roster32], [27, 3, 5.4, 7, "#ffe9a8"], [27, 12, 5.4, 6.6, "#dff0fb"], [27, 20, 5.4, 6, "#ffd8cc"]], board: ART2D.auction32, tide: ART2D.tide32, screen: ART2D.alleycam32(ph > 0),
    more: () => {
      k.at(279, 0, 44, 0, () => F.stafflockers32(k, { open: ph ? 3 : -1 })); k.mark("o32_locker", 294, 26, 53); [[136, 62], [196, 58], [232, 74], [92, 66]].forEach(([x, z]) => k.at(x, 0, z, 0, () => F.drain32(k, {}))); k.at(176, 0, 26, 8, () => F.bucket(k, { c: "=#3f86d8", r: 5, h: 9 }));
    }
  });
  room("market", "hall", (k, ph) => { const L = CG3.market28(k, ph, HALLV(k, ph)); return { ...L, stand: { doc32_roster: [50, 78], cctv32_alley: [31, 120], o32_locker: [268, 128], d32_tide: [160, 74] }, tags: { back: [194, 46, 3] }, poses: k.o.clip ? [] : [{ at: [96, 96], x: 99, z: 42, head: -14 }, { at: [222, 110], x: 224, z: 58, head: -20, as: "idle" }, { at: [200, 112], x: 204, z: 48, head: -16 }], hold: q => q.id === "chang" && !ph && "stand+hold@box" }; });

  /* =========================================================
     魚市後門：攝影機和「錄影中」的牌子、鐵的水溝蓋（縫裡卡著一支摺疊手機）、沒有蓋子的那一段水溝（粉紅色的水、碎冰、魚鱗；溝邊的青苔磨掉兩塊）、
     一疊魚箱和後面凹進去的那一格（兩個紅色瓶蓋、一攤酒）、手推車、水管和漂白水；右邊走出去就是堤岸
     ========================================================= */
  const PINK = { toy: "=#f0a6b4", paper: "=#eca8b2", comic: "=#f2a2b4", _: "=#d98a9a" }, YARD = C3("#c9c8c2", "#cbc9c3", "#a5a4a0", "#d2ccb8"), DITCH = [180, 330, 48, 62];
  // 水溝裡慢慢漂的碎冰和魚鱗（o.flow＝放水的時候流得比較快）
  const drift = (k, x0, x1, z, y, n = 22) => { const q = K.rng(5), g = []; for (let i = 0; i < n; i++){ const p = [q() * (x1 - x0), (q() - .5) * 9, q() * 90, .7 + q() * .6, i % 3]; g.push([p, k.part(0, 0, 0, () => { k.use("noline"); k.at(0, y, z + p[1], p[2], () => p[4] ? k.box(0, 0, 0, 2 * p[3], .7, 1.5 * p[3], "=#f6fdff", { r: .3, seg: 1 }) : k.ball(0, .3, 0, 1, .22, .7, i % 2 ? "=#d8e6f4" : "=#e6dcf2", { a: 8, b: 5 })); })]); } k.tick((t, o) => g.forEach(([p, e]) => { e.position.x = x0 + (p[0] + t * (o.flow ? 26 : 1.6)) % (x1 - x0); })); };
  // q：sky、n＝晚上、C＝片段、caps＝瓶蓋和酒漬、stack＝那疊魚箱、door＝後門（門片自己畫、可以開）
  const ALLEY = (k, q) => {
    const { sky, n = 0, C = 0, caps = 1, worn = 1 } = q, a = C ? -300 : -90, b = 336;
    if (C) around(k, sky, "harbor", 160, -84, 480); else k.outdoor({ h: 62, z0: -30, far: SKY3.far(sky, "harbor"), fz: -80, fy: -46, fh: 170, out: 140 });
    k.floor({ kind: "paving", c: n ? C3("#8d92a8", "#969ab0", "#727890", "#8b8ca0") : YARD, size: 44, vary: .05, x0: a, x1: b + 60, z0: -18, z1: C ? 360 : 170, slab: 0, holes: [[a, DITCH[2], b + 60, DITCH[3]]] });
    // 鐵皮牆：中間凹進去一格
    const HOLE = [192, 236], skin = { ...tin(k, TIN, 60, { dado: 0 }) }; [[a, 48], [74, HOLE[0]], [HOLE[1], b - 24]].forEach(([p, r]) => k.wallRun({ a: p, b: r, h: 60, ...skin })); k.at(0, 43, 0, 0, () => k.wallRun({ a: 48, b: 74, h: 17, ...tin(k, TIN, 17, { dado: 0 }), base: 0 })); k.at(0, 0, -16, 0, () => k.wallRun({ a: HOLE[0] - 4, b: HOLE[1] + 4, h: 60, ...skin })); k.use("paint"); HOLE.forEach((x, i) => k.box(x + (i ? 1.4 : -1.4), 0, -8, 2.8, 60, 17, k.c(TIN, -.1), { r: .3, seg: 1 })); k.box(b - 22, 0, -4, 5, 62, 10, "=#7f8b94", { r: .6 });
    [[a, HOLE[0]], [HOLE[1], b - 24]].forEach(([p, r]) => { k.use("plain"); k.box((p + r) / 2, 49.6, .7, r - p, 8.4, 1.4, "=#d8433a", { ...flat }); }); k.pic(132, 50, 1.5, 92, 7.6, cut((g, w, h) => T(g, "南澳魚市　後門", w / 2, h * .54, h * .84, "#fff8e8", { b: 900 })), { cut: 1, k: 12 });
    k.tall(() => { k.use("metal"); k.tilt(120, 62, -9, 0, 12, 0, () => k.box(0, 0, 0, 392, 1.4, 24, { toy: "=#4a94d8", paper: "=#5a96cc", comic: "=#4c98dc", _: "=#3c78b0" }, { r: .4 })); });
    // 門上的攝影機（紅燈）、牌子、一盞燈
    k.at(66, 52.6, 1.4, 24, () => F.cam(k, { c: "#f4f6f8", turn: 24 })); k.use("plain"); k.box(80.4, 57.4, 4.4, .9, .9, .9, "=#ff4a3a", { r: .4, mat: "glow" }); k.at(92, 32, 1.8, 0, () => { k.box(0, 0, 0, 24, 10.6, .6, "=#f4f6f4", { r: .4, seg: 1 }); k.pic(0, .4, .5, 23, 9.8, (g, w, h) => { R(g, 0, 0, w, h, "#fbfcfa"); R(g, 0, 0, w, h * .44, "#d8433a"); T(g, "錄　影　中", w / 2, h * .23, h * .32, "#ffffff", { b: 900 }); T(g, "主機：漁會機房", w / 2, h * .73, h * .28, "#2f3a54", { b: 800 }); }, { k: 18 }); });
    if (n){ k.at(38, 46, 1, 0, () => F.wallLamp(k, {})); k.light(40, 42, 12, { c: "#ffdca0", gc: "#ffcf86", k: .56, s: 60, a: .34 }); k.light(150, 60, 40, { c: "#ffe0ac", k: .3, s: 0, a: 0 }); }
    // 水溝：左邊蓋著鐵蓋，右邊打開；內側的青苔磨掉兩塊、有指甲刮過的白痕
    for (let x = a + 14; x < 180; x += 29) k.at(x > 160 ? 165.4 : x, .1, 55, 0, () => F.gutterlid32(k, { w: 28.6, d: 14 })); k.use("plain"); k.box((a + 180) / 2, -10, 55, 180 - a, 5, 14, "=#59626f", { ...flat }); k.use("concrete"); const cx = (a + b + 60) / 2, cw = b + 60 - a, SIDE = sh(k.c(n ? C3("#8d92a8", "#969ab0", "#727890", "#8b8ca0") : YARD), -.16); k.box(cx, -13, 47.2, cw, 13, 1.8, SIDE, { ...flat }); k.box(cx, -13, 62.8, cw, 13, 1.8, SIDE, { ...flat }); k.box(DITCH[0] - .8, -13, 55, 1.8, 12.8, 15, SIDE, { ...flat }); k.use("plain"); k.box((DITCH[0] + b + 60) / 2, -11.6, 55, b + 60 - DITCH[0], 5.2, 14, PINK, { r: .1, seg: 1, mat: "gloss" }); drift(k, DITCH[0] + 3, b + (C ? 50 : 20), 55, -6.5);
    k.use("leaf"); { const m = K.rng(7); for (let x = DITCH[0] + 3; x < b + 50; x += 5.6){ if (worn && x > 231 && x < 253) continue; k.ball(x, .1, 45.6 + m() * 1.2, 3.6 + m() * 1.4, .8, 2.1, MOSSC, { a: 10, b: 6 }); k.ball(x + 2, -3 - m() * 2, 48.2, 3, 1.2, .5, MOSSC, { a: 9, b: 6 }); } } if (worn){ k.use("leaf"); [[230.6, 1.8], [242, 1.8], [253.4, 1.8]].forEach(([x, w]) => k.ball(x, .1, 45.8, w, .7, 2, MOSSC, { a: 9, b: 6 })); k.use("plain"); [236.2, 247.8].forEach(x => { k.box(x, .02, 45.6, 9, .3, 5.6, "=#ece8dc", { r: .1, seg: 1 }); k.box(x, .16, 45.6, 7, .3, 4, "=#f8f5ec", { r: .1, seg: 1 }); }); [[237, 8], [239.6, 4], [242.2, -4], [244.8, -8], [247, 6]].forEach(([x, r], i) => k.tilt(x, -1.6 - i % 2 * .7, 48.3, 0, 0, r, () => k.box(0, -2.8, 0, .55, 3.4, .3, "=#ffffff", { r: .1, seg: 1 }))); }
    // 那一疊魚箱（擋住攝影機），後面凹進去的那一格：兩個紅色瓶蓋、撕下來的封環、一攤酒
    k.at(202, 0, 6, 2, () => F.boatcrates(k, { list: [[["南澳魚市", "b"], ["南澳魚市", "b"], ["南澳魚市", "b"], ["南澳魚市", "b"]]] })); if (caps) k.at(226, .1, -4.4, 0, () => F.wineseal32(k, { wet: 1 })); k.at(112, 0, 8, -3, () => F.boatcrates(k, { list: [[["南澳魚市", "b"], ["順利 8", "w"]]] }));
    // 手推車、水管、打開的漂白水
    k.at(132, 0, 30, 8, () => F.fishtrolley32(k, {})); k.at(262, 0, 1.6, 0, () => F.walltap32(k, { h: 24 })); k.use("plain"); k.tube([[262, 22, 7], [262, 12, 9], [263, 2, 11], [268, .9, 15], [280, .9, 17], [286, .9, 11], [278, .9, 7], [270, .9, 11], [276, .9, 19], [290, .9, 22], [298, .9, 17]], .95, "=#4fae84", { n: 60, seg: 8 }); k.at(294, 0, 7, -14, () => F.bleachpail32(k, {}));
    // 地上的水、碎冰
    [[96, 30, 34, 10], [168, 32, 30, 9], [286, 32, 34, 10]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: n ? { toy: "=#7f94bc", paper: "=#8898ba", comic: "=#7c94c0", _: "=#5f7298" } : { toy: "=#bcdce6", paper: "=#bfdce4", comic: "=#bde0ea", _: "=#93b4bc" } })); k.use("noline"); { const r = K.rng(21); for (let i = 0; i < 14; i++) k.at(150 + r() * 160, .1, 24 + r() * 18, r() * 90, () => k.box(0, 0, 0, 1.3 + r() * 1.8, .8, 1.2 + r() * 1.2, "=#f6fdff", { r: .3, seg: 1 })); }
    // 右邊走出去：紅磚的步道、欄杆、運河
    if (!C){ k.floor({ kind: "paving", c: C3("#d8927a", "#d3967f", "#b06f5a", "#dd9c7c"), size: 15, x0: b - 14, x1: b + 26, z0: -40, z1: 47, y: .1, slab: 0 }); k.at(b + 27, 0, 4, 90, () => F.canalrail32(k, { w: 86, h: 26 })); k.sea(sky, { x0: b + 34, x1: b + 200, z0: -90, z1: 170, y: -9, n: 6, c: WET }); }
    return { edge: 93, view: 256 };
  };
  room("market", "back", (k, ph) => {
    const sky = SKY3.kind(ph), L = ALLEY(k, { sky }), MD = C3("#7f95a8", "#8698a8", "#62788c");
    k.doorway(48, 74, 43, { kind: "metal", c: MD, frame: "#5f7382", hinge: "l", beyond: "#cfe0e2" }, "hall");
    // 水溝蓋的縫裡面：一支黑色的摺疊手機（拿走以後就沒有了）
    const g = k.part(70, -1.7, 55, () => k.tilt(0, 0, 0, 24, 0, 0, () => F.flipphone32(k, {}))); k.tick(() => { g.visible = !got("o32_phone"); });
    k.mark("o32_camera", 92, 47, 3); k.mark("o32_channel", 242, 5, 47); k.mark("o32_w_drain", 304, -2, 56); k.mark("o32_phone", 70, 5, 55); k.mark("o32_capring", 227, 9, -3); k.mark("d32_cart", 128, 15, 32); k.mark("d32_hose", 276, 22, 9);
    return { ...L, dayL: SKY3.light(sky).dayL, night: () => false, wind: 1, block: [[DITCH[0], 47, 420, 64]], stand: { o32_camera: [92, 78], o32_capring: [238, 84], d32_cart: [134, 108] }, tags: { hall: [61, 47, 3], bank: [310, 30, 20] },
      poses: k.o.clip ? [] : [{ at: [146, 66], x: 160, z: 12, head: 18 }] };
  });

  /* =========================================================
     堤岸：抽水站、柱子上的告示和這個禮拜的紀錄、欄杆（上面一層鹽和灰，沒有人碰過；柱子上掛著一頂鴨舌帽）、立在路緣石上的空酒瓶、
     長滿青苔的斜坡、排水口和閘門；右後方運河轉彎，遠遠的一座橋
     ========================================================= */
  const BRICK = C3("#d8927a", "#d3967f", "#b06f5a", "#dd9c7c"), RZ = 55, SLOPE0 = 60, SLOPE1 = 86, LOWY = -18;
  // q：sky、n＝晚上、C＝片段、bottle／cap＝酒瓶、帽子在不在（片段用 o.bottle、o.cap 開關）、open＝閘門開著
  const BANK = (k, q) => {
    const { sky, n = 0, C = 0, mark = 1, open = 0 } = q, a = C ? -400 : -90, b = 336, E = C ? 900 : 480;
    if (C) around(k, sky, "harbor", 160, -90, 480); else k.outdoor({ h: 60, z0: -70, far: SKY3.far(sky, "harbor"), fz: -170, fy: -104, fh: 220, out: 200 });
    const WT = n ? { toy: "=#33538a", paper: "=#46618e", comic: "=#34548e", _: "=#26406e" } : WET; k.sea(sky, { x0: a - 60, x1: E + 40, z0: C ? -420 : -170, z1: C ? 420 : 230, y: LOWY, n: 18, seed: 33, c: WT, ...(n ? { mat: "flat" } : {}) });
    // 紅磚步道、路緣石
    k.floor({ kind: "paving", c: n ? C3("#8f7488", "#94798c", "#745a70", "#927680") : BRICK, size: 16, vary: .07, x0: a, x1: b + 6, z0: -10, z1: 50, slab: 0 }); k.use("concrete"); const KB = n ? C3("#8e93aa", "#979bb1", "#737992", "#8f90a4") : CONC; for (let x = a; x < b; x += 28){ const u = Math.min(28, b + 6 - x); k.box(x + u / 2, -3, 54, u - .6, 5.6, 9, KB, { r: .8 }); } k.box((a + b + 6) / 2, LOWY - 3, 24, b + 6 - a, -LOWY + 2.6, 68, KB, { r: .4 }); k.box(b + 3, -3, 20, 6, 5.6, 76, KB, { r: .8 });
    // 長滿青苔的斜坡（排水口的地方切開）
    const GS = n ? { toy: "=#4d7a68", paper: "=#5b7f70", comic: "=#4f7f6c", _: "=#3b6152" } : MOSSC; [[a, 190], [228, b + 6]].forEach(([p, r]) => { k.use("concrete"); k.tilt((p + r) / 2, -8.6, 73, 0, 34, 0, () => { k.box(0, -4, 0, r - p, 4, 33, KB, { r: .3 }); k.use("leaf"); k.box(0, -.6, .6, r - p, 1.4, 31, GS, { r: .6 }); }); }); k.use("leaf"); { const m = K.rng(15); for (let i = 0; i < (C ? 150 : 90); i++){ const x = a + 6 + m() * (b - a - 6), u = m(); if (x > 188 && x < 230) continue; k.ball(x, .4 - u * 16.4, 61.4 + u * 24.6, 3 + m() * 3.4, 1.3, 2.4 + m() * 1.6, sh(k.c(GS), (m() - .4) * .18), { a: 9, b: 6 }); } }
    // 排水口：水泥框、鐵閘門、紅色轉盤；流出來的水有一點粉紅色
    k.use("concrete"); k.box(209, LOWY - 2, 58, 40, 20, 12, KB, { r: .5 }); k.at(209, LOWY + .6, 68, 0, () => F.outlet32(k, { w: 25, h: 13, flow: 16, open })); if (!C) k.mark("o32_outlet", 209, 7, 74);
    // 牆後面是魚市的房子（藍色的鐵皮屋頂）
    k.use("concrete"); k.box((a + 284) / 2, LOWY, C ? -210 : -88, 284 - a, -LOWY - .4, C ? 400 : 156, KB, { r: .3 }); k.at(0, 0, -46, 0, () => k.wallRun({ a: a + 20, b: 262, h: 46, ...tin(k, TIN, 46, { dado: 0 }), crown: 0 })); k.use("metal"); k.tilt((a + 282) / 2, 47, -58, 0, 16, 0, () => { const w = 262 - a, RF = n ? { toy: "=#3b5f98", paper: "=#4a6a9a", comic: "=#3d639e", _: "=#2c4876" } : { toy: "=#4a94d8", paper: "=#5a96cc", comic: "=#4c98dc", _: "=#3c78b0" }; k.box(0, 0, 0, w, 1.6, 34, RF, { r: .4 }); for (let i = 0; i <= w / 14; i++) k.box(-w / 2 + 2 + i * 14, 1.4, 0, 1.6, .8, 34, sh(k.c(RF), .12), { r: .3, seg: 1 }); });
    // 水泥的矮牆，上面接一截鐵皮
    k.wallRun({ a, b: 284, h: 26, c: n ? C3("#8d90a8", "#9599af", "#70758e", "#8d8c9e") : C3("#d6cfc2", "#d5cfc4", "#b5aea0", "#dbd0b4"), mat: "concrete", base: 0, crown: "=" + k.c(KB) }); k.at(0, 26, -1, 0, () => k.wallRun({ a, b: 284, h: 28, t: 5, ...tin(k, TIN, 28, { dado: 0 }), base: 0 })); k.use("concrete"); k.box(284, LOWY, -2, 7, 78, 12, KB, { r: .8 }); for (let x = a + 40; x < 280; x += 76) k.box(x, 0, 1, 5, 27, 3, KB, { r: .5 });
    // 抽水站、告示
    k.at(231, 0, 15, 0, () => F.pumphut32(k, { night: n })); k.at(277, 0, 14, 0, () => F.pumppost32(k, { h: 45 }));
    // 右後方：運河轉彎、遠遠的二號橋
    k.at(314, 0, 1, 0, () => F.canalrail32(k, { w: 48, h: 22, step: 16 })); k.at(b + 3, 0, 27, 90, () => F.canalrail32(k, { w: 56, h: 24, step: 28 })); if (!C) k.at(336, LOWY, -52, 0, () => { k.use("concrete"); [-30, 0, 30].forEach(x => k.box(x, 0, 0, 5, 15, 7, CONC, { r: .6 })); k.box(0, 14, 0, 96, 4, 11, CONC, { r: .6 }); k.box(0, 17.6, 4.8, 96, .9, 1, "=#a9b6bd", { r: .2, seg: 1 }); k.box(0, 22, 4.8, 96, 1.1, 1.1, "=#a9b6bd", { r: .2, seg: 1 }); for (let i = 0; i < 15; i++) k.box(-46 + i * 6.6, 17.6, 4.8, .9, 5, .9, "=#a9b6bd", { r: .2, seg: 1 }); k.pic(-14, 14.3, 5.7, 18, 3.5, LINES("#2f6fb8", [["二號橋", 1, "#ffffff"]]), { k: 30 }); k.use("leaf"); k.box(40, 0, -40, 200, 6, 30, sh(k.c(MOSSC), -.05), { r: 1.4 }); });
    // 欄杆：上面那一層鹽和灰從頭到尾都是完整的
    { const m = C ? 23 : 11; k.at(157 - 12 * (m - 7), 0, RZ + 2, 0, () => F.canalrail32(k, { w: 24 * (m + 7) + 3.2, h: 28, step: 24 })); k.at(332, 0, RZ + 2, 0, () => F.canalrail32(k, { w: 17, h: 28, step: 17 })); }
    return { edge: 113, view: 262, fit: 138, block: [[a, RZ - 1, 500, 300], [286, -90, 500, 0], [b, -90, 500, 300]] };
  };
  // 欄杆柱子上的帽子、立在路緣石上的空瓶和旁邊的瓶蓋
  const capOn = (k, x = 157) => k.tilt(x, 29.4, RZ + 2, 14, -8, 5, () => F.flatcap32(k, {})), BOT = [97, 2.6, 51.6];
  room("market", "bank", (k, ph) => {
    const sky = SKY3.kind(ph), L = BANK(k, { sky });
    k.at(...BOT, 12, () => F.ricewine32(k, { lv: .1 }), 1.25); k.use("plain"); k.turn(BOT[0] + 6.6, BOT[1], BOT[2] + 1, [[0, 0], [1.9, 0], [1.9, 1.6], [0, 1.6]], "=#d8352e", { seg: 18, round: 1 }); k.at(BOT[0] - 8, BOT[1], BOT[2] - 5.6, 8, () => F.marker(k, { n: 1 })); capOn(k);
    k.mark("o32_bottle", 97, 19, 51); k.mark("o32_cap", 158, 40, 57); k.mark("o32_rail", 60, 33, 57); k.mark("doc32_pump", 277, 41, 17); k.mark("d32_bridge2", 318, 30, 0); k.mark("d32_moss", 40, 4, 66);
    k.at(66, 0, 26, 40, () => F.pigeon32(k, { c: 0, act: 1, seed: 4 })); k.at(80, 0, 20, -30, () => F.pigeon32(k, { c: 3, act: 0, seed: 6 }));
    return { ...L, dayL: SKY3.light(sky).dayL, night: () => false, wind: 1, tags: { back: [8, 30, 24] }, stand: { o32_bottle: [112, 92], o32_cap: [150, 94], o32_outlet: [208, 96], doc32_pump: [292, 90], d32_bridge2: [318, 84], d32_moss: [30, 98] }, poses: k.o.clip ? [] : [] };
  });

  /* =========================================================
     頂樓加蓋的房間：收拾得很乾淨；門口的鞋架、農會月曆、年輕時候的照片、對著漁港的窗戶、書桌（藥袋、打勾的小日曆、拉開的抽屜）、流理台和小冰箱
     ========================================================= */
  room("home", "roof", (k, ph) => {
    const sky = SKY3.kind(ph), WL = C3("#f3ecd8", "#f0ead9", "#ded3ba", "#f4ebcf"), LOW = C3("#9cc0b4", "#a2bfb5", "#7ea598", "#a8c8b8"), OAK = { toy: "=#d39c66", paper: "=#d0a272", comic: "=#d8a46c", _: "=#a9784e" }, DK = { toy: "=#a86c42", paper: "=#a8754e", comic: "=#ae744a", _: "=#7d5236" };
    k.room({ h: 58, wall: { c: WL, base: DK, crown: "#c8d2d4", dado: { h: 13, c: LOW, kind: "board", rail: "#f8f4e6" } }, floor: { kind: "plank", c: C3("#d9b184", "#d6b38b", "#b98e62", "#e0bb88"), size: 13, vary: .06 }, lip: DK, gap: [[100, 140]], doors: { loft: { kind: "metal", c: C3("#8fb0ae", "#96b1ae", "#6f918f"), frame: "#6f8a88", H: 43, hinge: "l", beyond: "#cfe6f2" } }, win: [{ x: 134, y: 17, w: 62, h: 29, view: ART2D.harborwin32, frame: "#ffffff", nx: 2, curtain: { toy: "=#8fc4b4", paper: "=#9ac4b6", comic: "=#94c8b8", _: "=#78a898" } }] });
    // 屋頂是鐵皮的
    k.tall(() => { k.use("metal"); for (let i = 0; i < 16; i++) k.box(8 + i * 15, 60, 2, 2, 18, 1, "=#d8e2e4", { r: .4, seg: 1 }); });
    // 門口的鞋架：一雙拖鞋、兩雙布鞋（鞋帶都綁著）
    k.at(66, 0, 7, 0, () => { k.blob(0, 0, 36, 16); k.use("wood"); S2.forEach(s => k.box(s * 14.6, 0, 0, 1.6, 15, 11, OAK, { r: .4 })); [3.4, 11.4].forEach(y => k.box(0, y, 0, 29, 1.2, 11, sh(k.c(OAK), .06), { r: .3, seg: 1 })); [[-7.6, 0], [7.4, 0]].forEach(([x], j) => S2.forEach(s => k.at(x + s * 3, 12.6, 0, 180, () => F.laceshoe32(k, { n: 2, side: 1 }), .72))); S2.forEach(s => k.at(-6 + s * 2.6, 4.6, 1, 0, () => { k.use("plain"); k.pad(0, 0, 0, 4, 1.4, 8.6, "=#4a8fd8", { e1: .5, e2: .9 }); k.pad(0, 1, 1.4, 4.4, 1.8, 3.6, "=#7fb8f0", { e1: .8, e2: .7 }); })); }); k.mark("o32_shoerack", 68, 23, 9);
    // 農會的月曆、一張黑白照片
    k.pic(53, 25, 1.4, 17, 23, ART2D.farmcal32, { k: 16 }); k.use("metal"); k.box(53, 47.4, 1.5, 15, 1.2, 1.2, "steel", { r: .4 }); k.mark("o32_calendar", 53, 46, 3); k.at(84, 28, .4, 0, () => F.frame(k, { w: 19, h: 14, c: "#6a4a36", m: .6, draw: ART2D.oldphoto32 })); k.mark("d32_photo", 84, 43, 3); k.mark("d32_window", 132, 44, 4);
    // 床：被子摺得整整齊齊
    k.at(20.8, 0, 54.6, 0, () => { k.blob(0, 0, 42, 60); k.use("wood"); k.box(0, 4, 0, 34, 5, 52, OAK, { r: .8 }); k.box(0, 4, -26, 35, 15, 2.4, DK, { r: 1 }); S2.forEach(s => k.box(s * 15, 0, 22, 3, 5, 3, DK, { r: .5 })); k.use("fabric"); k.box(0, 8.6, .8, 32, 3.8, 49, "=#f6f2e6", { r: 1.6 }); k.pad(0, 11.6, -18, 22, 4.4, 10, "=#ffffff", { e1: .5, e2: .5 }); k.box(0, 12.2, 14, 26, 6.6, 15, "=#7fa3cc", { r: 2.2 }); [2.2, 4.4].forEach(y => k.box(0, 12.2 + y, 21.4, 25.4, .5, .5, "=#6489b4", { r: .2, seg: 1 })); }, .9);
    // 小書桌：藥袋、打勾的日曆、拉開的抽屜（借據）
    k.at(122, 0, 33, 0, () => { k.blob(0, 0, 54, 22); k.use("wood"); k.box(0, 15.6, 0, 48, 2, 16, sh(k.c(OAK), .1), { r: k.v(1, .5) }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.box(a * 21.6, 0, b * 5.8, 2.6, 16, 2.6, OAK, { r: .6 })); k.box(0, 10.4, 6.6, 42, 5.4, 1.6, OAK, { r: .4 }); k.box(0, 10.4, -6.4, 42, 5.4, 1.4, sh(k.c(OAK), -.1), { r: .3, seg: 1 });
      k.at(14, 10.4, 9, 0, () => { k.box(0, 0, 7.4, 17, 5, 1.4, sh(k.c(OAK), .1), { r: .5 }); S2.forEach(s => k.box(s * 7.8, .4, 1.4, 1, 4, 12, OAK, { r: .2, seg: 1 })); k.box(0, .3, 1.4, 15, .8, 12, sh(k.c(OAK), -.16), { r: 0, seg: 1 }); k.use("gold"); k.ball(0, 2.6, 8.6, 1.3, 1.1, 1, "gold", { a: 12, b: 8 }); sheet(k, 0, 1.2, 1, -3, 13.6, 10, ART2D.iou32, "#fffdf6"); });
      k.tilt(-13, 17.6, -1, 10, -12, 0, () => { k.use("paper"); k.box(0, 0, 0, 11, 14, 2.4, "=#ffffff", { r: .4, seg: 1 }); k.pic(0, .3, 1.35, 10.6, 13.4, ART2D.medbag32, { k: 24 }); }); k.tilt(0, 17.6, 0, -6, -14, 0, () => { k.use("paper"); k.box(0, 0, 0, 10, 10.6, 1.6, "=#ffffff", { r: .3, seg: 1 }); k.pic(0, .2, .95, 9.6, 10.2, ART2D.daycal32, { k: 26 }); }); k.at(9, 17.6, -2.6, 0, () => F.cup(k, { c: "=#8fc0a4" })); });
    k.mark("o32_meds", 109, 35, 33); k.mark("o32_iou", 136, 22, 47); k.at(88, 0, 41, 60, () => F.chair(k, { c: "#a8744a", seat: "#7fb0a0" }));
    // 小冰箱、流理台：電鍋、燒水壺、一罐麥茶
    k.at(183, 0, 9, 0, () => F.fridge(k, { w: 20, d: 15, h: 34, c: "=#eef3f4" })); k.at(216, 0, 9.5, 0, () => { k.blob(0, 0, 48, 24); k.use("wood"); k.box(0, 0, 0, 42, 18, 15, LOW, { r: k.v(1.2, .4) }); S2.forEach(s => { k.box(s * 10, 2.4, 7.8, 18.4, 13.4, .8, sh(k.c(LOW), .1), { r: .5 }); k.use("metal"); k.box(s * 3, 9, 8.6, 1, 4, 1, "steel", { r: .4 }); k.use("wood"); }); k.box(0, 18, 0, 44, 2, 17, "=#f0ede4", { r: .7 }); k.use("tile"); k.box(0, 20, -8, 44, 14, 1, "=#e8f3f0", { r: .2, seg: 1 }); for (let i = 1; i < 6; i++) k.box(-22 + i * 7.4, 20, -7.4, .4, 14, .2, "=#cfe0dc", { r: 0, seg: 1 }); });
    k.at(204, 20, 10, 0, () => F.ricecooker(k, {}), .9); k.at(219, 20, 9, 24, () => F.kettle(k, { c: "#dfe6ea" }), .9); k.at(231, 20, 9, 0, () => { k.use("glass"); k.turn(0, 0, 0, [[0, 0], [3.4, 0], [3.4, 7.4], [0, 7.4]], "=#a8693a", { seg: 20, round: 1 }); k.use("plain"); k.turn(0, 7.4, 0, [[0, 0], [3.6, 0], [3.6, 1.6], [0, 1.8]], "=#4f9fd8", { seg: 20, round: 1 }); k.pic(0, 1.6, 3.5, 5.4, 3.8, LINES("#fff8e6", [["麥茶", 1, "#8a5a2a"]]), { k: 30 }); }); k.mark("o32_kitchen", 206, 38, 12);
    k.put("rug", 166, 56, { w: 52, d: 28, c: "#7fb8a8", b: "#f4ecd2", p: "#a8d4c4" }).put("fan", 224, 40, { c: "#7fb8a0", h: 27, ry: -34 }).put("bin", 101, 9, { c: "#8fb4a8", h: 11, junk: [] }); ceil(k, 100, 40, .85, "#fff4dc"); k.at(224, 0, 68, 0, () => F.basket(k, {}));
    return { ...SKY3.inside(sky), view: 236, stand: { o32_shoerack: [70, 80], o32_calendar: [50, 84], d32_photo: [80, 78], d32_window: [160, 80], o32_kitchen: [204, 84], o32_iou: [140, 112], o32_meds: [112, 108] }, tags: { loft: [24, 46, 3] }, hold: q => q.id === "wangshi" && "stand+hold@lunch", poses: k.o.clip ? [] : [{ at: [90, 118], x: 88, z: 64, head: 22, as: "idle" }] };
  });

  /* =========================================================
     屋頂的鴿舍：木框和鐵網、一排巢箱（最裡面那一格是空的）、十二隻鴿子、三袋還沒拆的飼料、不鏽鋼水塔和量飼料的鐵杯、曬衣繩；矮牆外面是別人家的屋頂和漁港
     ========================================================= */
  room("home", "loft", (k, ph) => {
    const sky = SKY3.kind(ph), WC = C3("#ece6d8", "#e8e3d6", "#cdc5b4", "#eee4c8"), FL = C3("#cdc8bc", "#ccc8bd", "#a9a499", "#d2cab0");
    k.outdoor({ h: 60, z0: -8, far: ART2D.roofs32(SKY3.far(sky, "sea")), fz: -58, fy: -42, fh: 130, out: 100 });
    k.floor({ kind: "paving", c: FL, size: 32, vary: .05, x0: -8, x1: 296, z0: -4, z1: 170, slab: 0 });
    // 隔壁兩棟的屋頂、女兒牆、樓梯間的小屋
    k.use("concrete"); [[-112, C3("#b98f74", "#b8937c", "#96705a", "#c09a7c")], [400, C3("#9fb0b8", "#a4b2b8", "#7f9098", "#a8b8b8")]].forEach(([x, c]) => { k.box(x, -70, 70, 200, 52, 330, c, { r: .6 }); k.box(x, -18.4, 70, 204, 5, 334, sh(k.c(c), .16), { r: .6 }); k.box(x, -13.6, 70, 188, .6, 318, sh(k.c(c), -.1), { r: .1, seg: 1 }); });
    [[-8, 131], [173, 296]].forEach(([p, r]) => k.wallRun({ a: p, b: r, h: 15, t: 6, c: WC, mat: "concrete", base: 0, crown: "#f8f4ea" })); [[-7, 1], [295, -1]].forEach(([x]) => { k.use("concrete"); k.box(x, 0, 82, 6, 15, 176, WC, { r: .4 }); k.box(x, 14.6, 82, 8, 2, 178, "=#f8f4ea", { r: .5 }); });
    k.wallRun({ a: 130, b: 174, h: 53, t: 8, c: WC, mat: "concrete", base: "#a8a08e", crown: 0, open: [[140, 164, 0, 43]] }); k.use("concrete"); k.box(152, 0, -26, 44, 52, 38, WC, { r: .4 }); k.use("metal"); k.tilt(152, 54, -18, 0, 8, 0, () => { k.box(0, 0, 0, 52, 1.4, 48, { toy: "=#6fae9a", paper: "=#78aa9a", comic: "=#70b2a0", _: "=#578f7d" }, { r: .4 }); for (let i = 0; i < 8; i++) k.box(-24 + i * 6.9, 1.2, 0, 1.4, .8, 48, { toy: "=#7cbaa6", paper: "=#84b5a5", comic: "=#7cbeac", _: "=#649c8a" }, { r: .3, seg: 1 }); }); k.doorway(140, 164, 43, { kind: "metal", c: C3("#8fb0ae", "#96b1ae", "#6f918f"), frame: "#6f8a88", hinge: "l", beyond: "#6a6258", deep: 3 }, "roof");
    // 鴿舍
    k.at(60, 0, 30, 0, () => F.pigeonloft32(k, {})); k.mark("o32_pigeons", 60, 20, 53); k.mark("o32_notebook", 17, 33, 19); k.mark("d32_loftdoor", 122, 30, 27);
    // 三袋飼料、水塔、量飼料的鐵杯
    k.at(144, 0, 62, 0, () => F.feedsacks32(k, {})); k.mark("o32_feed", 143, 30, 63); k.at(240, 0, 18, 0, () => F.watertank(k, {})); k.mark("d32_tank", 232, 24, 36); k.at(214, 0, 32, 30, () => F.ironcup32(k, {}));
    // 曬衣繩、花盆、地上的羽毛
    k.at(196, 0, 13, 0, () => F.clothesline(k, { w: 34, h: 36, list: [["#8fc4e0", "towel"], ["#f4f1ea", "shirt"], ["#f0b8a0", "towel"]] })); k.put("plant", 276, 8, { size: .8, kind: "leaf", pot: "#c8744a", seed: 5 }).put("plant", 280, 30, { size: .7, kind: "bloom", pot: "#c8744a", seed: 9 }); k.use("noline"); { const r = K.rng(32); for (let i = 0; i < 26; i++) k.at(8 + r() * 180, .1, 56 + r() * 40, r() * 180, () => i % 3 ? k.ball(0, .1, 0, 1, .2, .7, "=#fbfbf6", { a: 7, b: 4 }) : k.pad(0, 0, 0, 3.4, .3, .9, i % 2 ? "=#a9b8cc" : "=#f8f6ee", { e1: .5, e2: 1 })); } [[196, 60, 40, 1], [212, 72, -60, 0]].forEach(([x, z, r, c]) => k.at(x, 0, z, r, () => F.pigeon32(k, { c, act: 1, seed: x })));
    return { edge: 109, view: 256, dayL: SKY3.light(sky).dayL, night: () => false, wind: 1, tags: { roof: [152, 47, 3] }, stand: { o32_pigeons: [62, 110], o32_notebook: [28, 104], d32_loftdoor: [120, 92], o32_feed: [142, 132], d32_tank: [226, 98] }, hold: q => q.id === "wangshi" && "stand+carry@bucket", poses: k.o.clip ? [] : [{ at: [80, 116], x: 88, z: 72, head: 30, as: "idle" }] };
  });

  /* =========================================================
     天后宮的廟口（第 17 集同一個廟埕，平常的白天）：阿月姨的攤子沒有開火；掛著記帳的小黑板、摺疊桌上半瓶米酒（插著倒酒的嘴）、
     桌子下面一箱五瓶都沒有開、一張踩白了兩個鞋印的紅凳子
     ========================================================= */
  room("temple", "tsquare32", (k, ph) => {
    const L = CG3.tsquare17(k, ph, { cart: { cold: 1 }, tags: {}, more: () => {
      k.at(105, 15, 41.6, 0, () => F.tabboard32(k, {})); k.use("metal"); k.rod([97.4, 41, 39], [106, 40.4, 41], .7, "steel"); k.mark("o32_tab", 106, 42, 43);
      k.at(130, 0, 45, 0, () => { F.foldtable(k, { w: 34, d: 17, h: 17, c: "#dfe4e8" }); k.at(-6, 17.1, 0, 10, () => F.ricewine32(k, { lv: .5, spout: 1 }), 1.1); k.at(5, 17.1, -2, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [2.3, 0], [2.4, .5], [2.4, 6.4], [1.1, 8.6], [1.1, 10], [0, 10]], "=#8a5230", { seg: 20, round: 1 }); k.turn(0, 9.6, 0, [[0, 0], [1.4, 0], [1.4, 1.6], [0, 1.6]], "=#f0c23a", { seg: 16, round: 1 }); k.pic(0, 1.6, 2.5, 4, 3.8, LINES("#fff0c8", [["麻油", 1, "#8a3a1a"]]), { k: 34 }); }); k.at(12, 17.1, 2, 24, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [4, 0], [4.6, 1], [4, 1], [3.4, .6], [0, .6]], "=#f4f1ea", { seg: 22, round: 1 }); [[-1.2, 0, 0], [1.2, .6, 40], [0, -1.2, 80]].forEach(([x, z, r]) => k.at(x, .6, z, r, () => { k.ball(0, 1, 0, 2, 1.1, 1.2, "=#e8c884", { a: 10, b: 7 }); k.ball(1.4, 1.4, .4, 1, .8, .8, "=#dcb870", { a: 8, b: 6 }); })); }); });
      k.at(131, 0, 55, 3, () => F.winebox32(k, {})); k.mark("o32_stallwine", 122, 38, 46); k.at(78, 0, 60, 6, () => F.wornstool32(k, {})); k.mark("o32_stool", 78, 23, 61); k.mark("d32_pot", 51, 37, 32);
      // 收起來的凳子、服務台上的一疊金紙、掃過的地上一片葉子
      [0, 1, 2].forEach(i => k.at(34, i * 3.2, 50, i * 12, () => F.plasstool(k, { c: "#3f8fd8" }))); k.at(222, 18, 23, 0, () => { k.use("paper"); [0, 1, 2, 3].forEach(i => k.box(i % 2 ? .6 : 0, i * 2.4, 0, 13, 2.3, 9, i % 2 ? "=#f0c64a" : "=#f4d873", { r: .3, seg: 1 })); k.box(0, 9.7, 0, 6, .3, 5, "=#d8342a", { r: .1, seg: 1 }); });
      [[190, 66, 30, 0], [204, 74, 200, 1], [178, 80, 80, 0], [150, 78, -20, 3]].forEach(([x, z, r, c], i) => k.at(x, 0, z, r, () => F.pigeon32(k, { c, act: i % 2 ? 0 : 1, seed: i + 7 })));
    } });
    return { ...L, stand: { o32_tab: [112, 122], o32_stallwine: [148, 120], o32_stool: [92, 128], d32_pot: [54, 122] }, poses: k.o.clip ? [] : [{ at: [66, 74], x: 116, z: 17, head: -12 }] };
  });

  /* =========================================================
     好運來麻將館（第 7 集同一間）：最右邊一張欠條多了一行紅字、櫃台下面的紅墊子是空的、角落那一桌的茶杯和空的菸灰缸，黑貓坐在那張椅子上
     ========================================================= */
  const FANIOU = (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "范", w * .24, h * .2, h * .2, "#1f3f8f", { b: 900 }); T(g, "18 萬", w * .64, h * .2, h * .18, "#c8302a", { b: 900 }); T(g, "2/28", w * .5, h * .46, h * .16, "#33302e", { b: 800 }); R(g, w * .08, h * .59, w * .84, h * .02, "#c8b8a0"); T(g, "3/1", w * .3, h * .7, h * .13, "#d8302a", { b: 900 }); T(g, "再兩個禮拜", w * .5, h * .86, h * .125, "#d8302a", { b: 900 }); L(g, [[w * .6, h * .69], [w * .68, h * .75], [w * .86, h * .62]], "#d8302a", h * .03); };
  // C＝片段：貓在哪裡、桌上的東西由片段自己擺
  const MJ32 = (k, ph, C) => CG3.mjhall7(k, ph, { ids: { o7_iou: "o32_ledger", cctv_mahjong: "cctv32_mj", d7_cat: "d32_counter", o7_tiles: "o32_seat" }, screen: ART2D.mjcam32,
    papers: IOU => [[2, 2, 13, 12, IOU("老陳", "三千", "#fffdf4")], [2.6, 17, 13, 12, IOU("阿水嬸", "兩千", "#fff2c8")], [18, 3, 12, 12, IOU("金毛", "五千", "#f2f6ff")], [17.6, 18, 13, 12, IOU("大頭", "一萬", "#fff2c8")], [33.4, 4.4, 18, 22, FANIOU]],
    more: kitty => {
      const TEA = "=#a8682e"; if (!C){ k.at(208, 17.8, 60, 0, () => { k.use("tile"); k.turn(0, 0, 0, [[0, 0], [2.4, 0], [3, 4.6], [2.5, 4.6], [2, .8], [0, .8]], "=#f4f6f4", { seg: 22, round: 1 }); k.ring(0, 3.6, 0, 2.86, .22, "=#3f7ac8", { rx: 90, a: 24, b: 5 }); k.use("plain"); k.turn(0, .8, 0, [[0, 0], [2.1, 0], [2.2, .7], [0, .7]], TEA, { seg: 18, round: 1 }); }); k.at(221, 11.4, 57, -34, () => kitty({ sleep: 0 }), .92); }
      else k.at(31, 2.4, 31.4, 0, () => kitty());
      k.at(196, 17.8, 50, 0, () => { k.use("tile"); k.turn(0, 0, 0, [[0, 0], [3.8, 0], [4.4, .4], [4.6, 2.4], [3.8, 2.4], [3.4, .8], [0, .8]], "#5fb0d8", { seg: 24, round: 1 }); });
    } });
  room("mahjong", "mjhall", (k, ph) => { const L = MJ32(k, ph, k.o.clip); return { ...L, stand: { o32_ledger: [42, 102], cctv32_mj: [88, 98], d32_counter: [30, 114], o32_seat: [252, 138] }, poses: k.o.clip ? [] : [{ at: [70, 102], x: 62, z: 42, head: 22 }] }; });

  /* =========================================================
     搬運工宿舍 B 室（第二天才進得去）：左邊的上舖收空了（牆上四個膠帶的角、床縫裡一張集點卡）、下舖有收音機和小孩的照片、窗外是機車棚、
     門邊的登記夾板、兩雙雨鞋、沒有倒的垃圾桶
     ========================================================= */
  const KIDPIC = (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); R(g, w * .08, h * .08, w * .84, h * .84, "#a8dcf0"); R(g, w * .08, h * .66, w * .84, h * .26, "#9ccf7a"); O(g, w * .5, h * .46, h * .2, "#ffd2ac"); O(g, w * .5, h * .34, h * .19, "#33262a", h * .12); [.42, .58].forEach(x => O(g, w * x, h * .47, h * .025, "#22252e")); P(g, [[w * .34, h * .92], [w * .4, h * .66], [w * .6, h * .66], [w * .66, h * .92]], "#ff9a4a"); };
  room("dorm", "dormroom", (k, ph) => {
    const sky = SKY3.kind(ph), GREY = C3("#cfd9dc", "#d0d8da", "#aab5b9", "#d3dcd8"), FR = C3("#7f929c", "#87979f", "#62747e"), OAK = { toy: "=#d3a068", paper: "=#d0a677", comic: "=#d8a46c", _: "=#ad7f52" };
    k.room({ h: 60, wall: { ...tin(k, GREY, 60, { dado: 0 }), base: FR, crown: "#e4ecee" }, floor: { kind: "lino", c: C3("#cfc6b0", "#ccc5b2", "#aea48c", "#d6cba8"), size: 22, vary: .04 }, lip: FR, gap: [[196, 232]], win: [{ x: 97, y: 17, w: 42, h: 27, view: ART2D.shedwin32, frame: "#f4f7f8", nx: 2, curtain: 0 }], ways: [{ side: "T", at: [194, 218], H: 43, kind: "metal", c: C3("#8aa0ac", "#91a4ae", "#6b818d"), frame: "#5f717b", hinge: "l", deep: 3 }] });
    // 漏水的地方貼著膠帶；日光燈
    k.use("plain"); [[78, 50, 26, -8], [84, 47, 20, 82], [178, 52, 22, 4]].forEach(([x, y, w, r]) => k.tilt(x, y, 1.3, 0, 0, r, () => k.box(0, 0, 0, w, 3, .3, "=#e8dcae", { r: .1, seg: 1 }))); ceil(k, 100, 42, .85, "#f4fbff");
    // 左邊：上舖只剩光的床墊；牆上四個膠帶的角；床縫裡夾著一張冰店的集點卡
    k.at(38, 0, 16, 0, () => F.bunk32(k, { upper: "bare", lower: "bare", ladder: 1 })); [[20, 56, 40], [50, 56, -40], [20, 43, -40], [50, 43, 40]].forEach(([x, y, r]) => k.tilt(x, y, 1.5, 0, 0, r, () => k.box(0, 0, 0, 5.4, 2, .3, "=#f2e6b8", { r: .1, seg: 1 }))); k.tilt(58, 38.4, 3.2, 8, -14, -10, () => { k.use("paper"); k.box(0, 0, 0, 9, 6.2, .3, "=#ffffff", { r: 0, seg: 1 }); k.pic(0, 0, .22, 9, 6.2, ART2D.icepoint32, { k: 34 }); }); k.mark("o32_bunk", 42, 50, 6);
    // 右邊：陳進財的下舖（收音機、小孩的照片）、上舖林家昌
    k.at(156, 0, 16, 0, () => F.bunk32(k, { upper: "bed", lower: "bed", cu: "#8a9ab8", cl: "#c8a06a", ladder: 1 })); k.at(148, 12.6, 22, 14, () => F.woodradio(k, {}), .62); k.tilt(162, 12.6, 23, -10, -14, 0, () => { k.use("wood"); k.box(0, 0, -.4, 8, 7, .8, "=#a8683a", { r: .3 }); k.pic(0, .6, .1, 6.8, 5.8, KIDPIC, { k: 30 }); }); k.mark("d32_lower", 156, 26, 29); k.mark("d32_dormwin", 97, 42, 4);
    // 中間的小桌
    k.at(97, 0, 9.6, 0, () => { k.blob(0, 0, 40, 22); k.use("wood"); k.box(0, 11, 0, 36, 1.8, 16, sh(k.c(OAK), .1), { r: k.v(1, .5) }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.box(a * 15.6, 0, b * 5.6, 2.4, 11.4, 2.4, OAK, { r: .6 })); k.at(-8, 12.8, 0, 0, () => F.cup(k, { c: "=#7fb0d8" })); k.at(7, 12.8, 1, 12, () => { k.use("paper"); k.box(0, 0, 0, 12, 1, 8.6, "=#f4f1e6", { r: .2, seg: 1 }); k.box(-1, 1, -.6, 9, .8, 6.8, "=#8fc4e0", { r: .2, seg: 1 }); }); });
    // 門邊的登記夾板、鞋架（小的那一雙是乾的、大的那一雙還是濕的）
    k.at(233, 25, 1.4, 0, () => { k.use("wood"); k.box(0, 0, 0, 15.4, 21, 1, "=#b9854f", { r: .5 }); k.pic(0, .8, .7, 13.6, 18, ART2D.dormlog32, { k: 22 }); k.use("metal"); k.box(0, 19.4, .7, 6.4, 1.8, 1.2, "steel", { r: .4 }); k.use("fabric"); k.tube([[6, 20, .8], [7.4, 14, 1.4], [6.4, 9, 1.6]], .25, "=#e8dcc0", { n: 10 }); k.use("plain"); k.rod([6.4, 9, 1.8], [6.8, 4, 1.8], .45, "=#2f5fb0"); }); k.mark("doc32_dormlog", 233, 44, 3);
    k.at(236, 0, 9, 0, () => { k.blob(0, 0, 40, 18); k.use("wood"); k.box(0, 0, 0, 34, 3, 13, OAK, { r: .5 }); k.at(-9, 3, 0, 0, () => F.bootpair32(k, { big: 0 }), .84); k.at(7, 3, 0, 0, () => F.bootpair32(k, { big: 1 }), .84); }); k.mark("o32_boots", 243, 21, 11); k.put("puddle", 243, 21, { w: 17, d: 7, mat: "gloss", c: { toy: "=#a8c4cc", paper: "=#afc6cc", comic: "=#aac8d0", _: "=#8aa6ae" } });
    // 沒有倒的垃圾桶
    k.at(107, 0, 66, 0, () => F.dormbin32(k, {})); k.mark("o32_bin", 107, 26, 67); k.at(18, 0, 60, 0, () => F.suitcase(k, { c: "#7f93ac" }));
    return { ...SKY3.inside(sky), view: 240, stand: { o32_bunk: [82, 92], o32_boots: [232, 86], doc32_dormlog: [226, 82], o32_bin: [128, 124], d32_lower: [160, 100], d32_dormwin: [104, 90] }, hold: q => q.id === "jincai" && "stand+hold@cup", poses: k.o.clip ? [] : [{ at: [96, 108], x: 84, z: 54, head: 24, as: "idle" }] };
  });
})();
