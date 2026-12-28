/* =========================================================
   第 5 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case5_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 第 1 天是晚上，第 2 天是晴天的白天，第 3 天是清晨（sky3.js 的 SKY3）；每一天的房間分開建
   - 監視器片段、真相重現也用同一批房間：k.o.clip＝場景名字，k.o.set＝當時的樣子
   - 小孩的東西、車庫、漁港的東西在 style3d/town3.js；澄港市的刑大辦公室和鑑識中心在 style3d/base3.js
   ========================================================= */
(() => {
  const EP5 = typeof CASES !== "undefined" && CASES.find(c => c.id === "ransom");
  if (!EP5 || !EP5.world || !EP5.world.chenhome || !EP5.world.chenhome.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, Y1 = 17.5;
  const room = (id, build, loc) => E3.room(`ransom:${loc}:${id}`, { key: o => (o.phase || 0) + (o.clip ? "c" : "") + (o.set || ""), build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o); return k.done(build(k, o.phase || 0) || {}); } });
  const ceil = (k, x, z, q, c) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0, c });      // 天花板上的燈：看不到燈具，只有光
  const plate = (k, x, y, z, t, w, h, bg, c) => { k.use("plain"); k.box(x, y, z, w, h, 1, k.c(bg), { r: .4 }); k.pic(x, y + .5, z + .56, w - 1, h - 1, LINES(bg, [[t, 1, c || "#ffffff"]])); };
  const sheet = (k, x, y, z, ry, w, d, draw) => k.at(x, y, z, ry, () => { k.use("plain"); k.box(0, 0, 0, w, .24, d, "#fffdf6", { r: .05, seg: 1 }); if (draw) k.pic(0, .27, 0, w - .4, d - .4, draw, { lay: 1 }); });
  const pinned = (k, x, y, w, h, draw, rz) => k.tilt(x, y, .5, 0, 0, rz || 0, () => { k.use("plain"); k.box(0, 0, 0, w, h, .4, "#fffdf6", { r: .1, seg: 1 }); k.pic(0, .5, .26, w - 1, h - 1, draw); k.ball(0, h - 1, .5, .7, .7, .5, k.c("#e0503f"), { a: 9, b: 7 }); });      // 用圖釘釘在牆上的紙

  /* ---------- 圖畫 ---------- */
  // 半身的人：x＝中間、y＝下巴、u＝頭的大小；o＝{ skin, hair, top, coat, tie, long, glasses }
  const bust = (g, x, y, u, o) => { P(g, [[x - u * 1.5, y + u * 2.6], [x - u * 1.2, y + u * .7], [x - u * .4, y + u * .36], [x + u * .4, y + u * .36], [x + u * 1.2, y + u * .7], [x + u * 1.5, y + u * 2.6]], o.coat || o.top); if (o.coat) P(g, [[x - u * .44, y + u * .4], [x + u * .44, y + u * .4], [x, y + u * 1.7]], o.top); if (o.tie) P(g, [[x - u * .12, y + u * .5], [x + u * .12, y + u * .5], [x + u * .16, y + u * 1.3], [x, y + u * 1.6], [x - u * .16, y + u * 1.3]], o.tie);
    if (o.long) RR(g, x - u * 1.02, y - u * 1.5, u * 2.04, u * 2.4, u * .8, o.hair); O(g, x, y - u * .46, u * .84, o.skin, u * .95); g.fillStyle = o.hair; g.beginPath(); g.ellipse(x, y - u * .78, u * .95, u * .82, 0, Math.PI, 0); g.fill(); [-.32, .32].forEach(e => O(g, x + u * e, y - u * .42, u * .1, "#2b1a17", u * .13)); if (o.glasses){ g.strokeStyle = "#2b3040"; g.lineWidth = u * .09; [-.34, .34].forEach(e => { g.beginPath(); g.arc(x + u * e, y - u * .42, u * .26, 0, 7); g.stroke(); }); } L(g, [[x - u * .24, y - u * .06], [x, y + u * .04], [x + u * .24, y - u * .06]], "#b0463a", u * .1); };
  const CHEN = { skin: "#eec09c", hair: "#3a3230", top: "#ffffff", coat: "#3a4258", tie: "#a83a40" }, HUI = { skin: "#fbd8bc", hair: "#4a3428", top: "#f4d8c4", long: 1 }, ZHI = { skin: "#eec09c", hair: "#241c1a", top: "#ffffff", coat: "#2a2d36", tie: "#3a5290", glasses: 1 }, TONG = { skin: "#fddcc0", hair: "#3a2a20", top: "#ff8fb0", long: 1 };
  // 過年的全家福：語彤坐在叔叔的肩膀上
  const newyear = (g, w, h) => { grad(g, 0, 0, w, h, ["#c8383a", "#a02a30"]); O(g, w * .5, h * .1, h * .3, "#d8504a"); T(g, "春", w * .1, h * .22, h * .24, "#f0c662", { b: 900 }); [.9, .97].forEach((x, i) => { O(g, w * x, h * (.14 + i * .12), h * .07, "#f0a83a"); R(g, w * x - .2, 0, .4, h * .1, "#f0c662"); }); const u = h * .115; bust(g, w * .17, h * .66, u * 1.08, CHEN); bust(g, w * .43, h * .7, u, HUI); bust(g, w * .74, h * .7, u * 1.06, ZHI); bust(g, w * .74, h * .3, u * .84, TONG); [[-1, .655], [1, .825]].forEach(([s, x]) => { L(g, [[w * (.74 + s * .035), h * .48], [w * x, h * .66]], "#6a86c8", h * .07); O(g, w * x, h * .7, h * .036, "#ffffff"); }); };

  /* =========================================================
     陳家：客廳、車庫、語彤的房間、保母房
     ========================================================= */
  /* ---------- 客廳：白色和石頭、整片落地窗看港口 ---------- */
  room("cliving", (k, ph) => {
    const STONE = { toy: "=#cfc6ba", paper: "=#d6cec2", _: "#c4bbae" }, DK = { toy: "=#4a4654", paper: "=#524e5a", _: "#35323c" }, WAL = { toy: "=#9a6a4c", paper: "=#a0704f", _: "#7a5038" };
    k.room({ h: 70, wall: { c: "#f3eee6", base: "#cfc6ba", crown: "#ffffff" }, floor: { kind: "tile", c: "#e9e4da", c2: "#e2dccf", size: 38 }, holes: [[320, 352, 49, 69]], win: [{ x: 193, y: 5, w: 146, h: 57, view: SKY3.win(ph, "harbor"), frame: "#d6d0c6", nx: 3, deep: 1, curtain: "#e2cfae", open: .93, long: 1 }],
      doors: { cmaid: { c: "#efe6d8", frame: "#d6cdbf", H: 50, beyond: "#e4d9c4" }, cgarage: { kind: "flat", c: WAL, frame: "#d6cdbf", H: 50, beyond: "#aab2ba", sign: "車庫", signC: "#5a5650", signW: 16 } }, gap: [[160, 200]], lip: "#d6cdbf" });
    // 樓梯：懸空的石板踏階、玻璃扶手，上面透下二樓的光
    k.stairsUp({ x0: 318, x1: 354, z1: 70, n: 11, h: 50, dz: 6.2, c: "#e6d8c4", riser: "#cbbda8", rail: 0 }); k.use("wall"); k.box(336, 48.6, -4, 34, 1.8, 10, k.c("#e6d8c4"), { r: .1, seg: 1 }); k.box(336, 49, -10, 36, 22, 1.4, "#ffe9b8", { r: .1, seg: 1, mat: "upglow" });
    k.at(318, 0, 0, 90, () => { k.use("plain"); k.plate(0, 0, -.3, [[-69, 5], [-69, 21], [-2, 68], [-2, 51]], .6, "#dff2f8", { bev: 0, mat: "glass" }); k.use("metal"); k.rod([-69, 21, 0], [-2, 68, 0], .95, "gold", { mat: "gold" }); [[-69, 0, 21], [-46, 18, 37], [-24, 35, 52.6]].forEach(([x, a, b]) => k.rod([x, a, 0], [x, b, 0], .6, "gold", { mat: "gold" })); });
    // 牆上：全家福、鐘、電視（石紋背牆）
    k.put("frame", 64, 1, { y: 32, w: 38, h: 27, c: "gold", m: 1.4, draw: newyear }); k.mark("ev_familyphoto", 64, 45, 3); k.put("wallClock", 101, 1, { y: 50, r: 7, c: DK }); k.mark("d5_clock", 101, 50, 3);
    k.use("tile"); k.box(296, 4, 1, 43, 62, 1.6, k.c(STONE), { r: k.v(.6, .2) }); [[280, 62, 291, 34], [291, 34, 288, 18], [306, 64, 312, 40], [312, 40, 300, 12]].forEach(([a, b, c, d]) => k.rod([a, b, 1.9], [c, d, 1.9], .22, sh(k.c(STONE), .3), { seg: 5 })); k.put("tv", 296, 3.6, { y: 28, w: 38, h: 23, stand: 0, draw: ART2D.popo({}) }); k.mark("o5_tv", 296, 40, 6); k.light(296, 38, 16, { s: 0, k: .24, c: "#bfe4ff", gc: "#bfe4ff" });
    k.put("cabinet", 296, 8, { w: 42, d: 13, h: 13, c: DK, rows: [[1, 3, "w"]] }).put("vase", 282, 8, { y: 13, h: 7, c: "#ffffff", kind: "lily", f: ["#ffffff", "#fff0f4"], s: .8 }).put("console", 304, 9, { y: 13, s: .7 });
    // 白色的皮沙發：長的背對窗戶、轉角的一截沒有靠背；沙發旁邊的小圓桌
    k.put("rug", 186, 66, { w: 154, d: 66, c: "#d9d2c8", b: "#9a9088", p: "#c6beb2" }).put("sofa", 182, 27, { w: 118, n: 3, m: "leather", c: "#ffffff", cu: ["#c8a878", "#5a6484"] }).put("ottoman", 109, 62, { w: 44, d: 19, h: 11, n: 1, c: "#ffffff", ry: 90 }).put("table", 252, 31, { w: 15, d: 15, h: 15, round: 1, c: DK }).put("shade", 252, 31, { y: 15, s: .9, c: "#fff0d0", on: () => ph === 0 });
    // 黑玻璃茶几：陳建宏的手機；第二天起多了兩個深藍色、紅條紋的運動袋
    k.put("table", 185, 57, { w: 90, d: 24, h: 12.6, c: DK, shelf: 1 }); k.at(155, 12.6, 57, 10, () => F.mobile(k, {})); k.mark("ev_threat", 155, 17, 57); if (ph > 0) [[186, 4], [213, -5]].forEach(([x, a], i) => k.at(x, 12.6, 56, a, () => F.sportsbag(k, { w: 24, d: 12, h: 11 }))); else k.put("cup", 196, 58, { y: 12.6, c: "#ffffff" }).put("cup", 210, 54, { y: 12.6, c: "#ffffff" }).put("magazine", 174, 57, { y: 12.6, ry: -12, s: .8, c: "#5a7ea8" }); k.mark("o5_money", 213, 28, 57); k.mark("ev_gpsbag", 186, 28, 57);
    // 電話桌：家用電話、警方的錄音機和耳機，線一路拖到地上
    k.put("desk", 77, 29, { w: 36, d: 21, h: 17.5, c: WAL, l: "legs", r: "drawers" }).put("phone", 68, 28, { y: Y1, c: "ivory", s: .9, off: () => false }); k.at(84, Y1, 29, -6, () => F.recorder(k, { w: 15, d: 11 })); k.at(74, Y1, 37, 20, () => F.headset(k, { s: 1 }), .62); k.use("plain"); k.tube([[92, 18.6, 27], [97, 12, 26], [96, 1, 28], [92, .5, 40], [78, .5, 46]], .5, "dark"); k.tube([[73, 18.4, 26], [77, 18.6, 24], [80, 18.6, 26]], .36, "dark"); k.mark("ev_phone_rec", 85, 23, 28);
    k.put("chair", 45, 35, { c: WAL, seat: "#f3eee6", ry: 62 }); k.near(() => k.put("plant", 21, 104, { size: 1.05, kind: "leaf", pot: "#ffffff" }));
    ceil(k, 60, 60, .8, "#fff0d8"); ceil(k, 230, 60, .9, "#fff0d8");
    return { ...SKY3.inside(ph), view: 256, poses: [{ at: [46, 104], x: 45, z: 36 }, { at: [236, 150], x: 238, z: 60, as: "handOn" }, { at: [60, 150], x: 70, z: 79, as: "sitFloor" }, { at: [276, 110], as: ph === 0 ? "walkie" : "phone" }] };
  }, "chenhome");

  /* ---------- 車庫：灰色的環氧樹脂地板，鐵捲門捲上去，門外停著黑色賓士 ---------- */
  room("cgarage", (k, ph) => {
    const YL = "#f2c23a", GR = "#7d8894"; k.room({ h: 58, wall: { c: "#dfe2e2", base: "#6d7580", crown: "#c4cace", dado: { h: 13, c: "#8f99a4", kind: "paint", rail: YL } }, floor: { kind: "stone", c: { toy: "=#9aa4b0", paper: "=#a4adb8", _: "#8d969f" }, z1: 86 }, doors: { cliving: { kind: "metal", c: "#e8e0d2", frame: "#6d7580", H: 47, beyond: "#ffeccb" } }, lip: 0 });
    // 門外的車道
    k.floor({ kind: "paving", c: { toy: "=#c6c3be", paper: "=#cfccc6", _: "#bdb9b2" }, c2: { toy: "=#b8b5b0", paper: "=#c2bfb9", _: "#b0aca5" }, size: 16, x0: -30, x1: 366, z0: 92, z1: 150, y: -.5, slab: 0 }); k.use("metal"); k.box(168, -.7, 89, 278, 1.1, 6, k.c("#5d6672"), { r: .2, seg: 1 }); for (let x = 34; x < 304; x += 7) k.box(x, .35, 89, 1, .3, 5, k.c("#434a55"), { r: .05, seg: 1 });
    [[11, 38], [324, 36]].forEach(([x, w]) => { k.use("wall"); k.box(x, 0, 89, w, 7, 8, k.c("#dfe2e2"), { r: k.v(1.4, .5) }); k.box(x, 7, 89, w + 1, 1.4, 9, k.c("#c4cace"), { r: .5 }); }); k.near(() => { k.put("hedge", 6, 116, { w: 46, d: 14, h: 13 }).put("hedge", 322, 120, { w: 44, d: 14, h: 13 }); });
    // 停車格的黃線
    k.use("noline"); [[62, 82, 86], [62, 32, 86]].forEach(([x, z, w]) => k.flat(x + w / 2 - 4, .1, z, w, 1.8, k.c(YL))); k.flat(59, .1, 57, 1.8, 52, k.c(YL));
    // 後牆：工具牆、輪胎、高爾夫球袋、藍色的置物箱
    k.put("toolwall", 60, 1, { y: 18, w: 78, h: 32 }).put("tyres", 150, 0, { y: 18, n: 3, r: 9.6 }).put("golfbag", 206, 7, { c: "#2f6a4a", c2: "#f4e6c0" }); k.at(239, 0, 8.6, 0, () => { k.blob(0, 0, 32, 22); k.use("plain"); k.box(0, 0, 0, 25, 13, 14, k.c("#3f78c0"), { r: k.v(1.6, .7) }); k.box(0, 12.6, 0, 26.4, 3, 15.4, k.c("#5a94dc"), { r: k.v(1.2, .5) }); [-7, 7].forEach(x => k.box(x, 11.4, 7.6, 3, 3.4, 1, "steel", { r: .4, seg: 1 })); }); k.put("carton", 238, 8, { y: 15.6, w: 13, d: 10, h: 8, ry: 9 });
    k.put("can", 270, 8, { c: "#4fa86a" }).put("bucket", 278, 9, { c: "#d8483e", s: .8 }); k.at(12, 0, 36, 90, () => F.rack(k, { w: 50, d: 13, h: 42, n: 3, full: .8, c: "#6d7a88", b: "#a9b4be", seed: 8 }));
    // 白色休旅車：後座有兒童座椅和小企鵝、擋風玻璃後面的行車記錄器亮著紅燈
    k.at(101, 0, 55, 0, () => F.car(k, { kind: "suv", c: "#fbfcfd", W: 31, plate: "AXR-3380", f: (q, W, top) => { q.pic(-12.6, 17.2, W / 2 - 1.5, 15.6, 10, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.moveTo(w * .04, h); g.lineTo(w * .42, h * .02); g.lineTo(w, h * .02); g.lineTo(w, h); g.closePath(); g.clip(); RR(g, w * .3, h * .1, w * .56, h * 1.1, h * .16, "#e86a8a"); RR(g, w * .38, h * .2, w * .4, h, h * .12, "#ffb3c6"); ART2D.penguin(g, w * .58, h * .66, h * .34, { scarf: "#ffc83a" }); g.restore(); }, { cut: 1 }); q.use("plain"); q.box(11, top - 5.4, 3, 2.6, 2.8, 5, "black", { r: .5 }); const led = q.part(12.6, top - 3.6, 5.4, () => q.ball(0, 0, 0, .7, .7, .7, "#ff4a3a", { a: 9, b: 7, mat: "glow" }), { cast: false }); q.tick(t => { led.visible = Math.floor(t * 1.4) % 2 === 0; }); } })); k.mark("ev_dashcam", 114, 29, 58); k.mark("ev_glovebox", 109, 21, 71); k.mark("o5_suv", 88, 22, 71);
    // 地上的油漬、門外的黑色賓士
    k.use("noline"); [[151, 61, 22, 9], [146, 59, 11, 6], [158, 64, 10, 5]].forEach(([x, z, w, d], i) => k.turn(x, .06 + i * .02, z, [[0, 0], [w / 2, 0], [0, .06]], k.c("#5d6470"), { seg: 26, sz: d / w })); k.turn(150, .14, 60.6, [[0, 0], [5, 0], [0, .06]], k.c("#7a7f9a"), { seg: 20, sz: .4 }); k.mark("d5_oil", 148, 4, 61);
    k.at(236, 0, 105, 0, () => F.car(k, { c: { toy: "=#33353f", paper: "=#3d3f4a", _: "#23242c" }, face: -1, W: 30, plate: "AAB-0008", f: q => { q.use("gold"); q.ring(37.4, 11, 0, 1.7, .3, "#e8edf4", { ry: 90, a: 20, b: 6, mat: "gold" }); } })); k.mark("o5_benz", 236, 24, 120);
    ceil(k, 90, 40, .8, "#f2f6ff"); ceil(k, 240, 40, .7, "#f2f6ff");
    return { ...SKY3.inside(ph), view: 256, edge: k.d + 20 };
  }, "chenhome");

  /* ---------- 語彤的房間：粉紅條紋牆、蠟筆畫、一整排小企鵝 ---------- */
  room("ckid", (k, ph) => {
    const PK = "#ff9fbe", WH = "#fffaf6", BIRCH = "#f0d8b4"; k.room({ h: 62, wall: { c: "#ffe4ec", pat: "stripe", pc: "#ffd2e0", base: WH, crown: WH }, floor: { kind: "plank", c: "#efd6ae", c2: "#e8cba0" }, win: [{ x: 122, y: 22, w: 52, h: 30, view: SKY3.win(ph, "harbor"), frame: WH, nx: 2, curtain: "#ff9ab8", open: .72 }], doors: { cliving: { kind: "skip" } }, gap: [[24, 56]], lip: "#ffc4d6" });
    // 牆上的蠟筆畫；床的上方掛三角旗
    pinned(k, 80, 33, 25, 17.6, ART2D.crayon("ship"), -1.5); pinned(k, 50, 31, 17, 13, ART2D.crayon("popo"), 3); pinned(k, 170, 32, 18, 14, ART2D.crayon("family"), 2); k.mark("ev_drawing", 80, 42, 2); k.put("bunting", 216, 3, { y: 56, w: 58, n: 7, sag: 5 }); k.mark("d5_window", 122, 38, 1);
    // 白色書桌：接送時間表立在架子上、媽媽貼的紙條、生日邀請卡和還沒發完的一疊
    k.put("desk", 39, 9.6, { w: 60, d: 17, h: 17.5, c: WH, l: "side", r: "drawers", m: PK }); k.at(24, Y1, 7, 6, () => { k.use("plain"); k.tilt(0, 0, 0, 0, -24, 0, () => { k.box(0, 0, 0, 15, 11.4, .6, WH, { r: .2, seg: 1 }); k.pic(0, .5, .36, 14, 10.4, LINES("#fffdf4", [["接送時間表", 1, "#d8486e"], ["每天 16:30　王姐接", 1, "#3a4668"], ["星期五　練鋼琴", 1, "#3a4668"]])); }); k.box(0, 0, -3, 8, .7, 5, WH, { r: .2, seg: 1 }); }); k.at(34.6, Y1, 8, -8, () => k.tilt(0, 0, 0, 0, -28, 0, () => { k.use("plain"); k.box(0, 0, 0, 7.4, 7.4, .4, "#ffe88a", { r: .1, seg: 1 }); k.pic(0, .4, .24, 6.8, 6.6, LINES("#ffe88a", [["接送卡：", 1, "#4a4a6a"], ["王姐一張", 1, "#4a4a6a"], ["白車置物箱一張", .72, "#4a4a6a"]])); })); k.mark("ev_schedule", 24, 25, 8);
    [0, 1, 2, 3].forEach(i => sheet(k, 60 + (i % 2) * .8, Y1 + i * .3, 10, i * 5 - 6, 9, 6.6, i === 3 ? (g, w, h) => ART2D.crayon("card", "生日派對")(g, w, h) : 0)); k.at(47, Y1, 8, -4, () => k.tilt(0, 0, 0, 0, -20, 0, () => { k.use("plain"); k.box(0, 0, 0, 11, 8.6, .4, "#ffd6e2", { r: .1, seg: 1 }); k.pic(0, .3, .24, 10.4, 8, (g, w, h) => { R(g, 0, 0, w, h, "#fff4f8"); T(g, "語彤的 9 歲", w / 2, h * .16, h * .17, "#e0507a", { b: 900 }); T(g, "生日派對！", w / 2, h * .36, h * .19, "#e0507a", { b: 900 }); T(g, "4/18 下午3點", w / 2, h * .58, h * .14, "#3a6ab8", { b: 800 }); O(g, w * .2, h * .82, h * .1, "#ffc93a"); O(g, w * .5, h * .82, h * .1, "#7fc4ee"); O(g, w * .8, h * .82, h * .1, "#8ad06a"); }); })); k.mark("o5_invite", 47, 23, 9); k.at(66, Y1, 11, 20, () => F.crayons(k, { s: .72 }));
    k.put("chair", 40, 25, { c: PK, seat: "#ffffff", ry: 186, h: 21 });
    // 小鋼琴靠著左邊的牆，譜架上是〈小星星〉
    k.at(9.6, 0, 52, 90, () => F.kidpiano(k, { w: 38, h: 23, c: WH, score: "小星星" })); k.put("stool", 27, 52, { h: 10, c: PK, r: 5 }); k.mark("o5_piano", 13, 27, 52);
    // 床：四隻小企鵝排排坐，中間空了一個位子；懶骨頭靠在窗下
    k.put("bed", 216, 31, { w: 60, d: 60, n: 1, c: WH, cover: "#ff9fbe", sheet: "#fff4f8", h: 25 }); [[194, 14], [205, 10], [227, 10], [238, -12]].forEach(([x, a], i) => k.at(x, 14.6, 12, a, () => F.penguin(k, { scarf: ["#ffc83a", "#7fc4ee", "#8ad06a", "#ff8a5a"][i] }), .92)); k.mark("o5_bear", 216, 24, 14); k.put("bean", 150, 13, { c: "#ff86aa", s: .92 });
    // 圓地毯上的玩具
    k.put("rug", 122, 62, { w: 84, d: 46, round: 1, c: "#ffd0de", b: "#ffffff", p: "#ffb6cc" }).put("penguin", 92, 60, { scarf: "#ef5a5a", s: .8, ry: 20 }).put("blocks", 144, 69, { s: .9 }).put("ball", 152, 56, { r: 4, c: "#ffd23a", lines: 1 }).put("book", 118, 77, { open: 1, s: .8, ry: 24 });
    ceil(k, 128, 46, 1, "#fff0e4");
    return { ...SKY3.inside(ph), view: 244, poses: [{ at: [172, 110], x: 187, z: 46, up: k.v(3.4, 3), head: -40, as: ph === 0 ? "sitPlush" : "sitFold" }] };
  }, "chenhome");

  /* ---------- 保母房：小小的、整理得很乾淨 ---------- */
  room("cmaid", (k, ph) => {
    const OAK = "#c99a68", CR = "#fbf1dc"; k.room({ h: 58, wall: { c: CR, pat: "dot", pc: "#f4dfc0", base: OAK, crown: "#fffaf0", dado: { h: 14, c: "#efdcb8", kind: "board", rail: OAK } }, floor: { kind: "plank", c: "#c79a6c", c2: "#bd8f60" }, win: [{ x: 153, y: 29, w: 27, h: 19, view: SKY3.win(ph, "garden"), frame: OAK, nx: 2, curtain: "#a9cbe4", open: .7 }], doors: { cliving: { kind: "skip" } }, gap: [[80, 112]], lip: OAK }); k.mark("d5_maidwin", 153, 38, 1);
    // 床頭：語彤小時候的照片、她畫的生日卡
    k.put("bed", 41, 25, { w: 52, d: 48, n: 1, c: OAK, cover: "#7fa8d4", sheet: "#ffffff", h: 24 }); k.put("frame", 24, 1, { y: 33, w: 14, h: 12, c: "#e8b86a", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#bfe6f4", "#e6f4dc"]); bust(g, w / 2, h * .62, h * .2, { ...TONG, top: "#ffd23a" }); } }); pinned(k, 42, 31.4, 18, 14, ART2D.crayon("card", "王姐生日快樂"), -2); k.put("frame", 60, 1, { y: 33, w: 13, h: 12, c: "#7fa8d4", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#ffe0c0", "#fff4e0"]); bust(g, w * .32, h * .6, h * .17, { skin: "#f4ccaa", hair: "#4a4440", top: "#d8a8a0" }); bust(g, w * .7, h * .7, h * .14, TONG); } }); k.mark("o5_maidroom", 42, 38, 2);
    // 五斗櫃：收音機、保溫瓶、摺好的圍裙
    k.put("cabinet", 140, 8, { w: 42, d: 14, h: 21, c: OAK, rows: [[1, 2, "d"], [1, 1, "d"], [1, 1, "d"]] }).put("radio", 131, 8, { y: 21, c: "#c8705a", s: .9 }).put("thermos", 145, 6, { y: 21, c: "#5f94c8", s: .8 }); k.use("fabric"); k.box(154, 21, 8, 9, 2, 8, "#f4ecdc", { r: .8 }); k.box(154, 23, 8, 8.4, 1.6, 7.4, "#dfeaf4", { r: .7 });
    // 椅子上的包包、床邊的小凳子
    k.put("chair", 101, 36, { c: OAK, seat: "#a9cbe4", ry: -8 }); k.at(101, 12, 36, -14, () => { const c = k.c({ toy: "=#b0503e", paper: "=#b45a48", _: "#8a3a30" }); k.use("leather"); k.pad(0, 0, 0, 13, 9.4, 6, c, { e1: .5, e2: .4 }); k.box(0, 5.6, 2.7, 11, 3.6, 1, sh(c, -.12), { r: .8 }); k.ball(0, 5.4, 3.5, .9, .9, .5, "gold", { a: 10, b: 8, mat: "gold" }); k.tube([[-4, 8.6, 0], [-3.4, 13, 0], [3.4, 13, 0], [4, 8.6, 0]], .7, sh(c, -.2)); k.use("plain"); k.tilt(2.4, 8.4, .4, 0, -8, 12, () => k.box(0, 0, 0, 3.6, 4, .2, "#fffdf6", { r: .05, seg: 1 })); }); k.mark("ev_nanny_bag", 101, 21, 38); k.put("stool", 82, 34, { h: 10, c: "#a9cbe4", wood: 1 });
    k.put("rug", 92, 56, { w: 50, d: 22, round: 1, c: "#a9cbe4", b: "#ffffff", p: "#8fb6d8" }).put("shoes", 78, 14, { c: "#e8a8a0", ry: 8 }).put("basket", 172, 34, { c: "#d8b078", cloth: ["#ffffff", "#a9cbe4"] }).put("plant", 176, 62, { size: .6, kind: "fern", pot: "#e8b86a" }); if (ph !== 1) k.at(170, 0, 12, 0, () => F.broom(k, { rz: 6 }));
    ceil(k, 96, 40, .9, "#ffeccc");
    return { ...SKY3.inside(ph), view: 206, poses: [{ at: [82, 104], x: 81, z: 35, as: "sitSnap" }] };
  }, "chenhome");

  /* =========================================================
     小太陽安親班：門口、教室
     ========================================================= */
  const SUN = (g, x, y, r) => { for (let i = 0; i < 12; i++){ const a = i * Math.PI / 6; P(g, [[x + Math.cos(a - .16) * r * 1.12, y + Math.sin(a - .16) * r * 1.12], [x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5], [x + Math.cos(a + .16) * r * 1.12, y + Math.sin(a + .16) * r * 1.12]], "#f08a2a"); } O(g, x, y, r, "#ffc93a"); [-.32, .32].forEach(e => { O(g, x + r * e, y - r * .12, r * .1, "#6a3a1a", r * .15); O(g, x + r * e * 1.7, y + r * .16, r * .16, "#ff9a6a", r * .1); }); g.strokeStyle = "#6a3a1a"; g.lineWidth = r * .1; g.beginPath(); g.arc(x, y + r * .08, r * .34, .3, Math.PI - .3); g.stroke(); };
  // 從外面看進去的教室：貼在玻璃上的卡通貼紙
  const pane = (n, i) => (g, w, h) => { grad(g, 0, 0, w, h, n ? ["#ffe9b0", "#ffd88a"] : ["#cfe8f2", "#f2f7f4"]); R(g, 0, h * .84, w, h * .16, n ? "#e8b86a" : "#e2d2b4"); [.36, .62].forEach((u, j) => { R(g, w * u - w * .09, h * .72, w * .18, h * .05, "#7cc4a0"); O(g, w * u, h * .67, h * .055, ["#f28ab0", "#5f9fe0"][j]); }); if (i){ ART2D.penguin(g, w * .17, h * .66, h * .19, { wave: 1, scarf: "#ef5a5a" }); O(g, w * .83, h * .66, h * .12, "#ff8a5a"); O(g, w * .87, h * .53, h * .06, "#7cc46a", h * .035); } else { SUN(g, w * .16, h * .64, h * .12); for (let q = 0; q < 6; q++) O(g, w * .84 + Math.cos(q * 1.05) * h * .09, h * .66 + Math.sin(q * 1.05) * h * .09, h * .06, "#ff7fa8"); O(g, w * .84, h * .66, h * .055, "#ffd23a"); } };

  /* ---------- 門口：橘黃色的門面、太陽招牌，對面是紅線 ---------- */
  room("sgate", (k, ph) => {
    const OR = { toy: "=#ffbf66", paper: "=#ffc878", _: "#f7b254" }, OG = "#f0863a", WH = "#fff8ea", n = ph === 0; k.outdoor({ h: 72, z0: -30, out: 90, far: SKY3.far(ph, "street"), fz: -34, fy: 22, fh: 120 });
    // 地面：騎樓的磁磚、路緣、柏油路、對面的紅線和人行道
    k.floor({ kind: "check", c: "#f3e6cf", c2: "#e8d4b4", size: 15, x0: -90, x1: 410, z0: 0, z1: 33, slab: 0 }); k.use("rough"); k.box(160, -1.6, 35, 500, 2.6, 3.4, k.c("#c9c6bd"), { r: .5, seg: 1 }); k.floor({ kind: "asphalt", c: { toy: "=#7f8796", paper: "=#8a92a0", _: "#767d8b" }, x0: -90, x1: 410, z0: 37, z1: 91, y: -1.6, slab: 0 }); k.floor({ kind: "paving", c: "#cfc8ba", c2: "#c2baab", size: 15, x0: -90, x1: 410, z0: 95, z1: 150, y: -.4, slab: 0 }); k.use("rough"); k.box(160, -2, 93, 500, 2.6, 3.4, k.c("#c9c6bd"), { r: .5, seg: 1 });
    k.use("noline"); for (let x = -76; x < 400; x += 34) k.flat(x + 9, -1.5, 63, 18, 2, "#fbf8ec"); k.flat(160, -1.5, 87, 500, 3.6, k.c("#e0382e")); k.mark("d5_redline", 250, 2, 87); [[72, 79, 17, 9], [67, 77, 9, 6], [78, 81, 8, 5]].forEach(([x, z, w, d], i) => k.turn(x, -1.5 + i * .03, z, [[0, 0], [w / 2, 0], [0, .06]], k.c("#4a4e5a"), { seg: 24, sz: d / w })); k.turn(71, -1.38, 78.6, [[0, 0], [4, 0], [0, .06]], k.c("#8a7fb4"), { seg: 20, sz: .4 }); k.mark("o5_road", 72, 3, 79);
    // 門面：玻璃門、兩扇大窗、條紋遮陽棚、招牌
    k.wallRun({ a: 0, b: 320, h: 72, c: OR, pat: "board", pc: { toy: "=#ffc878", paper: "=#ffd08a", _: "#fbbd64" }, base: OG, crown: WH, open: [[147, 173, 0, 45], [62, 118, 11, 38], [202, 258, 11, 38]] }); k.at(0, 0, 0, 0, () => k.doorway(147, 173, 45, { kind: "glass", c: "#f4f7f8", frame: WH, beyond: "#ffe2a4" }, "sroom")); [90, 230].forEach((x, i) => { k.window3({ x, y: 11, w: 56, h: 27, view: pane(n, i), frame: WH, nx: 2 }); k.put("awning", x, 1, { y: 46.4, w: 66, d: 11, a: 20, c: OG, c2: "#ffffff" }); });
    k.put("lightsign", 160, 0, { y: 50, w: 136, h: 20, d: 4, c: OG, gc: "#ffe6a0", draw: (g, w, h) => { R(g, 0, 0, w, h, "#fff3b8"); SUN(g, h * .68, h * .5, h * .27); [..."小太陽安親班"].forEach((c, i) => T(g, c, h * 1.7 + i * (w - h * 2) / 6, h * .54, h * .66, ["#e8582a", "#e8582a", "#e8582a", "#3f86d0", "#3f9f5a", "#d8487a"][i], { b: 900 })); } }); k.put("cam", 190, 2, { y: 45, turn: -18, s: 1.1 }); k.mark("cctv_school", 190, 45, 9);
    [[-45, "#a9bccb", "#7f93a4"], [365, "#cbb0a4", "#a4857a"]].forEach(([x, c, b]) => { k.use("wall"); k.box(x, 0, -4, 86, 66, 10, k.c(c), { r: .5 }); k.at(x, 0, 1.4, 0, () => F.shutter(k, { w: 66, h: 42, down: 1, c: b })); });
    // 門口的矮鞋櫃：粉紅色的是語彤的室內鞋，櫃子上貼著名條
    k.at(206, 0, 11, 0, () => { F.cubbies(k, { w: 42, h: 14, d: 11, cols: 5, rows: 1, frame: "#fff6e4", c: ["#f6ead2"], list: ["shoe#ffffff", "shoe#6fb0ea", "shoe#ff8fb4", "shoe#ffd24a", "shoe#8fd08a"] }); k.use("plain"); k.box(0, 14, 0, 43, 1.4, 12, k.c(OG), { r: .5 }); k.pic(0, 1, 5.7, 8.4, 2.8, LINES("#ffffff", [["陳語彤", 1, "#d8487a"]])); k.at(-13, 15.4, 0, 0, () => F.plant(k, { size: .42, kind: "bloom", pot: "#6fb0ea" })); k.at(11, 15.4, 0, 12, () => F.basket(k, { s: 1 }), .5); }); k.mark("o5_shoes", 206, 12, 18);
    [90, 230].forEach(x => k.put("flowerbed", x, 8, { w: 52, d: 8, h: 6, f: ["#ff7a98", "#ffd24a", "#ffffff"] })); k.put("scooter", 22, 24, { ry: 78, c: "#d8443a" }).put("scooter", 42, 24, { ry: 84, c: "#d8443a", box: "#3a4152" });
    k.put("streetLamp", 300, 30, { arm: -1, h: 74, light: { on: () => n, k: 1 } });
    if (n){ k.light(90, 26, 16, { s: 0, k: .5, c: "#ffdf9a", gc: "#ffdf9a" }); k.light(230, 26, 16, { s: 0, k: .5, c: "#ffdf9a", gc: "#ffdf9a" }); }
    return { ...SKY3.light(ph), edge: k.d + 22, view: 256 };
  }, "school");

  /* ---------- 教室和接送櫃台：矮矮的桌椅、彩色置物格 ---------- */
  room("sroom", (k, ph) => {
    const OG = "#f0863a", MINT = "#8ad4ae"; k.room({ h: 62, wall: { c: "#fff6e2", base: OG, crown: "#ffffff", dado: { h: 13, c: "#ffd9a0", kind: "paint", rail: OG } }, floor: { kind: "plank", c: "#ecd3a8", c2: "#e4c898" }, win: [{ x: 257, y: 27, w: 40, h: 26, view: SKY3.win(ph, "street"), frame: "#ffffff", nx: 2 }], gap: [[36, 68]], lip: OG });
    // 後牆：置物格（黃色那格是語彤的，蠟筆還在裡面）、白板、接送規定和班表
    k.put("cubbies", 41, 5, { w: 66, h: 46, d: 9, cols: 5, rows: 3, list: ["bag", "hat", "crayon", "book", "box", "book", "box", "", "bag", "hat", "hat", "", "book", "box", "bag"] }); k.mark("d5_cubby", 41, 41, 10);
    k.put("board", 138, 0, { y: 20, w: 86, h: 37, kind: "white", c: "#8fb4c8" }); k.pic(138, 22, 2, 81, 32, (g, w, h) => { R(g, 0, 0, w, h, "#f7fbfd"); T(g, "4/18（六）的功課", w * .3, h * .14, h * .13, "#d8483e", { b: 800 }); T(g, "國語習作第 12 課", w * .42, h * .42, h * .22, "#2f4aa8", { b: 900 }); T(g, "生字：海　港　船　浪", w * .38, h * .7, h * .13, "#2f7a4a", { b: 800 }); SUN(g, w * .87, h * .28, h * .13); ART2D.penguin(g, w * .86, h * .72, h * .17, { scarf: "#ff7fa8" }); }); k.use("metal"); k.box(138, 19, 3, 60, 1, 3.4, "steel", { r: .3, seg: 1 }); ["#d8483e", "#2f4aa8", "#3f9f5a"].forEach((c, i) => k.rod([124 + i * 7, 20.6, 3.4], [129 + i * 7, 20.6, 3.4], .55, k.c(c), { seg: 8 })); k.mark("o5_board", 138, 40, 3);
    k.put("poster", 208, 1, { y: 24, w: 27, h: 33, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); R(g, 0, 0, w, h * .2, OG); T(g, "接送規定", w / 2, h * .11, h * .12, "#ffffff", { b: 900 }); [["一、請以接送卡", .28], ["　　刷卡接送", .365], ["二、非登記家長", .465], ["　　老師先打電話", .55]].forEach(([t, y]) => T(g, t, w * .08, h * y, h * .068, "#4a4a5a", { b: 700, a: "left" })); R(g, w * .1, h * .66, w * .8, h * .28, "#dff0fa"); T(g, "4/17（五）下午", w / 2, h * .74, h * .072, "#3a5a8a", { b: 800 }); T(g, "劉怡萱", w / 2, h * .86, h * .095, "#d8483e", { b: 900 }); } }); k.mark("o5_rules", 208, 42, 2); [["L", -50], ["R", 50]].forEach(([z, x]) => k.zone(z, () => k.at(x, 54, 1.4, 0, () => F.bunting(k, { w: 82, n: 8, sag: 6 }))));
    // 兩張矮桌、小椅子
    [95, 165].forEach((x, i) => { k.put("kidtable", x, 37, { w: 50, d: 19, h: 12.4, c: MINT }); [["#f28ab0", -17], ["#ffcf3a", 0], ["#5f9fe0", 17]].forEach(([c, a]) => k.put("kidchair", x + a, 23, { c, ry: 0, s: .86 })); [-13, 12].forEach((a, j) => { if (i || !j) k.put("kidchair", x + a, 55, { c: "#ffcf3a", ry: 180 + (j ? 8 : -6), s: .92 }); }); }); k.put("kidchair", 106, 57, { c: "#ffcf3a", ry: ph === 1 ? 72 : 176, s: .92 });
    k.at(84, 12.6, 37, -10, () => { k.use("plain"); k.box(0, 0, 0, 12, .3, 9, "#ffffff", { r: .05, seg: 1 }); k.pic(0, .34, 0, 11.4, 8.4, ART2D.crayon("popo"), { lay: 1 }); }); k.at(104, 12.6, 36, 14, () => F.crayons(k, { s: .85 })); k.put("book", 158, 36, { y: 12.6, open: 1, s: .85, ry: 8 }).put("blocks", 176, 38, { y: 12.6, s: .7, n: 3 });
    // 櫃台：刷卡機、老師的平板（App 訊息）；後面一張橘色的椅子
    k.put("counter", 248, 47, { w: 66, d: 22, h: 19, cab: OG, c: "#ffffff", faces: 3 }).put("office", 262, 22, { c: OG, c2: "#ffcf9a", ry: -12 }); k.at(226, 19, 46, 0, () => { k.use("plain"); k.tilt(0, 0, 0, 0, -18, 0, () => { k.box(0, 0, 0, 10, 9.6, 3.2, k.c("#3a4152"), { r: k.v(1, .5) }); k.pic(0, 4.6, 1.7, 8, 4, (g, w, h) => { R(g, 0, 0, w, h, "#12382a"); T(g, "請刷卡", w / 2, h * .54, h * .62, "#7ff0a8", { b: 900 }); }, { lit: true }); [-2.4, 0, 2.4].forEach(x => k.box(x, 2, 1.7, 1.7, 1.4, .4, "#8f9ab0", { r: .3, seg: 1 })); }); k.at(0, 0, 6, 8, () => k.box(0, 0, 0, 6.4, .3, 4.2, k.c("#ffcf3a"), { r: .1, seg: 1 })); }); k.mark("doc_cardlog", 226, 26, 48); k.at(252, 19.4, 47, 0, () => F.tablet(k, { w: 17, h: 12, c: "#6fb0ea", draw: (g, w, h) => { R(g, 0, 0, w, h, "#eef6fa"); R(g, 0, 0, w, h * .2, "#ffb52a"); T(g, "語彤媽媽", w / 2, h * .11, h * .12, "#ffffff", { b: 900 }); RR(g, w * .06, h * .3, w * .72, h * .44, h * .05, "#ffffff"); [["老師您好，今天由", .4], ["司機來接語彤。謝謝", .56]].forEach(([t, y]) => T(g, t, w * .1, h * y, h * .085, "#3a4668", { b: 700, a: "left" })); T(g, "15:20", w * .86, h * .7, h * .075, "#8a93a4"); } })); k.mark("ev_app_msg", 252, 24, 48); k.put("pens", 273, 44, { y: 19, c: "#ffcf3a" });
    // 前面的繪本架、拼拼樂地墊
    k.at(184, 0, 80, 0, () => F.bookrack(k, { w: 44, d: 10, h: 17, n: 1, cols: 5, c: "#e2b880" })); k.use("rug"); ["#ff9ab8", "#ffd86a", "#8ad4ae", "#8fc4f0", "#c8a8e8", "#ffb07a"].forEach((c, i) => k.box(96 + (i % 3) * 15, 0, 70 + (i / 3 | 0) * 15, 14.6, .5, 14.6, k.c(c), { r: .3, seg: 1 })); k.put("ball", 139, 76, { r: 4.4, c: "#ff7a5a", lines: 1 });
    ceil(k, 80, 44, .9, "#fff4e0"); ceil(k, 210, 44, .9, "#fff4e0");
    return { ...SKY3.lit(ph, "warm"), view: 246, poses: [{ at: [104, 120], x: 107, z: 57, up: -3.4, as: "sitHug", head: 46 }] };
  }, "school");

  /* =========================================================
     澄港市刑大：辦公室（style3d/base3.js）、專案會議室；鑑識中心
     ========================================================= */
  const FACE = (g, w, h) => { grad(g, 0, 0, w, h, ["#cfe9f4", "#eef6e6"]); bust(g, w / 2, h * .56, h * .19, TONG); };
  // 船公司的公告：上面有渡輪
  const NOTICE = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .24, "#2f5a9c"); T(g, "澄港港務局　公告", w / 2, h * .13, h * .14, "#ffffff", { b: 800 }); P(g, [[w * .08, h * .62], [w * .4, h * .62], [w * .36, h * .76], [w * .12, h * .76]], "#3f78b8"); R(g, w * .14, h * .46, w * .18, h * .16, "#dfe9f2"); [.4, .54, .68, .82].forEach((u, i) => R(g, w * .48, h * u, w * (i % 2 ? .34 : .44), h * .045, "#8d97ac")); };
  room("pdesk", (k, ph) => {
    const back = CG3.desk(k, ph, { meet: "pmeet", board: [[172, 38, 15, 17, FACE, -2], [128, 19, 30, 18, NOTICE, 0], [162, 20, 29, 15, CG3.memo("#fffdf6", 5), 1]], tables: q => q.at(209, Y1, 32, 0, () => F.bento(q, { n: 5 })),
      screen: (g, w, h) => { R(g, 0, 0, w, h, "#1c2430"); R(g, w * .04, h * .05, w * .92, h * .8, "#5d6f86"); R(g, w * .04, h * .58, w * .92, h * .27, "#8a97a8"); [.1, .3, .72].forEach((u, i) => { R(g, w * u, h * .2, w * .16, h * .4, "#75869c"); for (let j = 0; j < 4; j++) R(g, w * (u + .01 + j * .036), h * .24, w * .028, h * .1, ["#d8705a", "#e8c45a", "#7fb48a", "#8fb0d8"][(i + j) % 4]); }); O(g, w * .56, h * .34, h * .07, "#d8b08c"); R(g, w * .53, h * .4, w * .07, h * .24, "#2b3040"); R(g, w * .525, h * .25, w * .075, h * .05, "#15181f"); T(g, "舊港門市　04/10　21:38", w * .5, h * .92, h * .09, "#e8eef6", { b: 700 }); } });
    k.mark("cctv_store", 31, 30, 24); k.mark("doc_ferry", 143, 29, 3); k.mark("d5_bento", 209, 34, 36); return back;
  }, "police");

  /* ---------- 專案會議室：整面牆的大地圖，長桌上是無線電和追蹤設備 ---------- */
  room("pmeet", (k, ph) => {
    const WD = { toy: "=#9a6a4a", paper: "=#a07250", _: "#7a5438" }, GY = "#8a9a90"; k.room({ h: 62, wall: { c: "#dde3dc", base: "#56665c", crown: "#f2f5f0", dado: { h: 12, c: "#b9c6bc", kind: "paint", rail: "#56665c" } }, floor: { kind: "carpet", c: { toy: "=#8fa59b", paper: "=#9ab0a5", _: "#7e958a" }, c2: { toy: "=#86998f", paper: "=#90a59a", _: "#748a80" } }, gap: [[128, 160]], lip: "#56665c" });
    k.use("wood"); k.box(129, 13, .8, 156, 47, 1.6, k.c(WD), { r: k.v(1, .4) }); k.pic(129, 14.4, 1.7, 152, 44, ART2D.chengang({ t: "澄港市", pins: ["舊港", "海濱公園", "南澳"], cells: [[.33, .5], [.5, .6], [.58, .3], [.8, .42]], ts: .062 })); k.mark("o5_map", 129, 38, 3);
    // 咖啡機、紙杯
    k.put("cabinet", 256, 8.6, { w: 41, d: 15, h: 21, c: WD, rows: [[1, 2, "w"]] }); k.at(250, 21, 8.6, 0, () => F.coffeepot(k, {})); k.put("cup", 264, 9, { y: 21, c: "#ffffff" }).put("cup", 269, 12, { y: 21, c: "#ffffff" }).put("tins", 268, 4, { y: 21, n: 1, h: 6.6, c: ["#8a5a3a"], t: ["咖啡"] }); k.mark("d5_coffee", 250, 34, 14);
    // 長桌：四支無線電、筆電、接到電話上的追蹤設備和錄音機
    k.put("table", 144, 37, { w: 178, d: 27, h: 17, c: WD, inset: 10 }); k.at(82, 17, 33, 0, () => F.radios(k, { n: 4, u: 8.4 })); k.mark("o5_radio", 82, 30, 36); k.put("laptop", 163, 33, { y: 17, draw: (g, w, h) => { R(g, 0, 0, w, h, "#12283c"); const p = []; for (let i = 0; i <= 40; i++) p.push([w * i / 40, h * (.4 - Math.sin(i * 1.7) * .16 * Math.sin(i * .16))]); L(g, p, "#6fe0a0", h * .03); T(g, "追蹤中 00:27", w / 2, h * .78, h * .17, "#ffd86a", { b: 800 }); } }).put("phone", 185, 34, { y: 17, c: "ivory", s: .95 }); k.at(205, 17, 35, -6, () => F.recorder(k, { w: 15, d: 11 })); k.use("plain"); k.tube([[171, 18, 34], [175, 17.6, 41], [181, 18, 38]], .42, "dark"); k.tube([[191, 18.4, 34], [195, 17.6, 40], [199, 18.4, 37]], .42, "dark"); k.at(178, 17, 44, 12, () => F.headset(k, {}), .66); k.mark("ev_trace", 180, 27, 36);
    sheet(k, 116, 17.1, 34, -8, 10, 13, ART2D.doc({ n: 6 })); sheet(k, 128, 17.1, 36, 6, 10, 13, ART2D.doc({ n: 5 })); k.put("pen", 122, 42, { y: 17, ry: 30 }).put("cup", 104, 32, { y: 17, c: "#ffffff", fill: "#6b3a1e" }).put("cup", 224, 38, { y: 17, c: "#8fb4d8" });
    [90, 130, 170, 210].forEach((x, i) => k.put("office", x, 18, { c: "#4a5a66", c2: "#7f97a4", ry: [6, -8, 4, -6][i] })); [90, 210].forEach((x, i) => k.put("office", x, 64, { c: "#4a5a66", c2: "#7f97a4", ry: i ? 172 : 188 })); k.put("standboard", 24, 14, { w: 34, h: 25, y: 14, draw: (g, w, h) => { R(g, 0, 0, w, h, "#f8fbfc"); T(g, "4/18　17:00", w / 2, h * .2, h * .18, "#d8382e", { b: 900 }); [.42, .58, .74].forEach((u, i) => { O(g, w * .12, h * u, h * .035, "#3f5a9c"); R(g, w * .2, h * (u - .02), w * (i % 2 ? .5 : .66), h * .045, "#5a6a8a"); }); } });
    k.near(() => k.put("plant", 270, 84, { size: .85, kind: "snake", pot: "#d8c8a8" })); ceil(k, 80, 48, .85, "#fff6e4"); ceil(k, 210, 48, .85, "#fff6e4");
    return { ...SKY3.lit(ph, "cool"), view: 246, poses: [{ at: [228, 122], act: "phone", x: 233, z: 60 }, { at: [228, 122], x: 233, z: 60 }] };
  }, "police");

  /* ---------- 鑑識中心：小吳桌上攤開的地圖，紅筆圈了三個地方 ---------- */
  room("lab", (k, ph) => {
    const back = CG3.lab(k, ph, { desk: q => { q.at(240, Y1, 25, -4, () => { q.use("plain"); q.box(0, 0, 0, 24, .26, 14, "#fffdf6", { r: .05, seg: 1 }); q.pic(0, .3, 0, 23.4, 13.4, ART2D.chengang({ rings: ["舊港", "海濱公園", "南澳"], ts: .085 }), { lay: 1, k: 14 }); }); q.put("pen", 233, 31, { y: Y1 + .3, c: "#d8382e", ry: 40 }); q.at(259, Y1, 24, 10, () => { q.use("plain"); q.turn(0, 0, 0, [[0, 0], [2.3, 0], [3, 8], [2.7, 8], [2, .5], [0, .5]], "#ffffff", { seg: 20 }); q.turn(0, 2, 0, [[2.56, 0], [2.98, 4.4]], q.c("#b8804f"), { seg: 20 }); q.turn(0, 7, 0, [[0, 0], [2.7, 0], [0, .1]], q.c("#5a3422"), { seg: 18 }); q.pic(0, 2.5, 2.92, 4, 3.4, LINES("#b8804f", [["找到她", 1, "#2b2f3a"]])); }); } });
    k.mark("d5_screen", 204, 30, 14); k.mark("o5_wudesk", 240, 21, 25); return { ...back, poses: [{ at: [210, 100], x: 210, z: 43, head: 62 }] };
  }, "lab");
})();
