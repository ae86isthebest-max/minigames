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
  LOOK3.tailor(EP5, { uncle: "suit" });
  [["zhou", "zhou"], ["yeq", "ye"]].forEach(([id, arc]) => { const s = EP5.suspects.find(q => q.id === id); if (s && typeof ARC !== "undefined" && ARC.look(arc)) s.look = { ...s.look, ...ARC.look(arc) }; });      // 第 6 集以後一直會出現的人：從這一集開始就穿一樣的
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
    k.stairsUp({ x0: 318, x1: 354, z1: 70, n: 11, h: 50, dz: 6.2, c: "#e6d8c4", riser: "#cbbda8", rail: 0 }); k.use("wall"); k.box(336, 48.6, -4, 34, 1.8, 10, k.c("#e6d8c4"), { r: .1, seg: 1 }); k.box(336, 49, -10, 36, 17, 1.4, "#ffe9b8", { r: .1, seg: 1, mat: "upglow" });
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
    return { ...SKY3.inside(ph), view: 206, poses: [{ at: [84, 100], x: 81, z: 35, as: "sitCry", head: -34 }, { at: [82, 104], x: 81, z: 35, as: "sitSnap" }] };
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
    const back = CG3.desk(k, ph, { meet: "pmeet", board: [[172, 38, 15, 17, FACE, -2], [128, 19, 30, 18, NOTICE, 0], [162, 20, 29, 15, CG3.memo("#fffdf6", 5), 1]], tables: q => q.at(209, Y1, 32, 0, () => F.bentostack(q, { n: 5 })),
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
    k.at(0, 0, 6, 0, () => { k.put("table", 144, 37, { w: 178, d: 27, h: 17, c: WD, inset: 10 }); k.at(82, 17, 33, 0, () => F.radios(k, { n: 4, u: 8.4 })); k.mark("o5_radio", 82, 30, 36); k.put("laptop", 163, 33, { y: 17, draw: (g, w, h) => { R(g, 0, 0, w, h, "#12283c"); const p = []; for (let i = 0; i <= 40; i++) p.push([w * i / 40, h * (.4 - Math.sin(i * 1.7) * .16 * Math.sin(i * .16))]); L(g, p, "#6fe0a0", h * .03); T(g, "追蹤中 00:27", w / 2, h * .78, h * .17, "#ffd86a", { b: 800 }); } }).put("phone", 185, 34, { y: 17, c: "ivory", s: .95 }); k.at(205, 17, 35, -6, () => F.recorder(k, { w: 15, d: 11 })); k.use("plain"); k.tube([[171, 18, 34], [175, 17.6, 41], [181, 18, 38]], .42, "dark"); k.tube([[191, 18.4, 34], [195, 17.6, 40], [199, 18.4, 37]], .42, "dark"); k.at(178, 17, 44, 12, () => F.headset(k, {}), .66); k.mark("ev_trace", 180, 27, 36);
    sheet(k, 116, 17.1, 34, -8, 10, 13, ART2D.doc({ n: 6 })); sheet(k, 128, 17.1, 36, 6, 10, 13, ART2D.doc({ n: 5 })); k.put("pen", 122, 42, { y: 17, ry: 30 }).put("cup", 104, 32, { y: 17, c: "#ffffff", fill: "#6b3a1e" }).put("cup", 224, 38, { y: 17, c: "#8fb4d8" }); });
    [90, 130, 170, 210].forEach((x, i) => k.put("office", x, 26, { c: "#4a5a66", c2: "#7f97a4", ry: [6, -8, 4, -6][i] })); [102, 214].forEach((x, i) => k.put("office", x, 70, { c: "#4a5a66", c2: "#7f97a4", ry: i ? 172 : 188 })); k.put("standboard", 24, 14, { w: 34, h: 25, y: 14, draw: (g, w, h) => { R(g, 0, 0, w, h, "#f8fbfc"); T(g, "4/18　17:00", w / 2, h * .2, h * .18, "#d8382e", { b: 900 }); [.42, .58, .74].forEach((u, i) => { O(g, w * .12, h * u, h * .035, "#3f5a9c"); R(g, w * .2, h * (u - .02), w * (i % 2 ? .5 : .66), h * .045, "#5a6a8a"); }); } });
    k.near(() => k.put("plant", 270, 84, { size: .85, kind: "snake", pot: "#d8c8a8" })); ceil(k, 80, 48, .85, "#fff6e4"); ceil(k, 210, 48, .85, "#fff6e4");
    return { ...SKY3.lit(ph, "cool"), view: 246, poses: [{ at: [228, 122], x: 242, z: 62 }] };
  }, "police");

  /* ---------- 鑑識中心：小吳桌上攤開的地圖，紅筆圈了三個地方 ---------- */
  room("lab", (k, ph) => {
    const back = CG3.lab(k, ph, { desk: q => { q.at(240, Y1, 25, -4, () => { q.use("plain"); q.box(0, 0, 0, 24, .26, 14, "#fffdf6", { r: .05, seg: 1 }); q.pic(0, .3, 0, 23.4, 13.4, ART2D.chengang({ rings: ["舊港", "海濱公園", "南澳"], ts: .085 }), { lay: 1, k: 14 }); }); q.put("pen", 233, 31, { y: Y1 + .3, c: "#d8382e", ry: 40 }); q.at(259, Y1, 24, 10, () => { q.use("plain"); q.turn(0, 0, 0, [[0, 0], [2.3, 0], [3, 8], [2.7, 8], [2, .5], [0, .5]], "#ffffff", { seg: 20 }); q.turn(0, 2, 0, [[2.56, 0], [2.98, 4.4]], q.c("#b8804f"), { seg: 20 }); q.turn(0, 7, 0, [[0, 0], [2.7, 0], [0, .1]], q.c("#5a3422"), { seg: 18 }); q.pic(0, 2.5, 2.92, 4, 3.4, LINES("#b8804f", [["找到她", 1, "#2b2f3a"]])); }); } });
    k.mark("d5_screen", 204, 30, 14); k.mark("o5_wudesk", 240, 21, 25); return { ...back, poses: [{ at: [210, 100], x: 210, z: 43, head: 62 }] };
  }, "lab");

  /* =========================================================
     陳氏建設（港灣大樓）：大廳、8 樓副總辦公室、7 樓財務部
     ========================================================= */
  const GUARD = { skin: "#d8a880", hair: "#5a5a5a", hairStyle: "short", top: "#2a3a5a", bottom: "#2a2f3a", hat: "police", tie: "#1a2236" };
  const APRIL = { m: "4 月", first: 3, days: 30 };      // 4 月 1 日是星期三
  // 大樓監視器的小畫面：上面一條是鏡頭的名字
  const camera5 = (t, draw) => (g, w, h) => { grad(g, 0, 0, w, h, ["#6b7888", "#a3b0bc"]); draw(g, w, h); R(g, 0, 0, w, h * .2, "rgba(14,20,34,.7)"); T(g, t, w * .06, h * .11, h * .14, "#eef4fa", { a: "left" }); O(g, w * .92, h * .1, h * .035, "#ff5a4a"); };
  const CAMS = [["大廳", (g, w, h) => { R(g, 0, h * .56, w, h * .44, "#4d5563"); R(g, w * .1, h * .3, w * .22, h * .34, "#c8dcea"); R(g, w * .205, h * .3, w * .012, h * .34, "#4d5563"); P(g, [[w * .5, h * .7], [w * .86, h * .7], [w * .82, h * .6], [w * .54, h * .6]], "#eef2f4"); [.58, .66, .74].forEach((x, i) => R(g, w * x, h * (.42 + i % 2 * .08), w * .05, h * .2, "#dfe7ee")); }],
    ["B1 停車場", (g, w, h) => { R(g, 0, h * .62, w, h * .38, "#5a626e"); [.08, .5, .92].forEach(x => R(g, w * (x - .035), h * .2, w * .07, h * .46, "#8d98a4")); [[.29, "#e8edf0"], [.71, "#39414e"]].forEach(([x, c]) => { RR(g, w * (x - .13), h * .56, w * .26, h * .16, 1, c); RR(g, w * (x - .08), h * .46, w * .16, h * .13, .8, "#8fa6b8"); [-.07, .07].forEach(d => O(g, w * (x + d), h * .74, h * .045, "#22262e")); }); }],
    ["電梯", (g, w, h) => { R(g, w * .24, h * .2, w * .52, h * .62, "#c9d1d8"); R(g, w * .495, h * .2, w * .01, h * .62, "#6b7584"); R(g, w * .24, h * .5, w * .52, h * .03, "#d8b45a"); P(g, [[w * .24, h * .82], [w * .76, h * .82], [w, h], [0, h]], "#7b6a5a"); }]];

  /* ---------- 大廳：胡桃木格柵、深色花崗石，中間是得獎建案的模型 ---------- */
  room("clobby", (k, ph) => {
    const WAL = { toy: "=#ad754f", paper: "=#b07d58", _: "#8f6040" }, WAD = { toy: "=#86563a", paper: "=#8a5f45", _: "#65412a" }, GRA = { toy: "=#545c6c", paper: "=#5e6674", _: "#454b58" };
    k.room({ h: 70, wall: { c: WAD, base: GRA, crown: GRA }, side: { c: { toy: "=#c9ad92", paper: "=#cdb49c", _: "#b59a80" } }, floor: { kind: "tile", c: GRA, size: 44, vary: .08 }, holes: [[221, 255, 0, 50], [271, 305, 0, 50]], ways: [{ side: "R", at: [12, 52], H: 48, kind: "hole" }], gap: [[140, 212]], lip: GRA });
    // 牆：一條一條的木格柵，電梯那一面是石頭
    k.use("wood"); for (let x = 4; x < 350; x += 6.7) if (x < 211 || x > 316) k.box(x, 6, .9, 3.3, 62, 1.8, k.c(WAL), { r: k.v(.8, .25), seg: 1 });
    k.use("tile"); [[215.4, 6.4, 0, 70], [263, 11, 0, 70], [310.6, 6.4, 0, 70], [263, 101.6, 53.6, 16.4]].forEach(([x, w, y, h]) => k.box(x, y, .5, w, h, 1.6, k.c(GRA, .06), { r: k.v(.5, .15), seg: 1 }));
    [238, 288].forEach((x, i) => k.put("lift", x, 0, { w: 32, h: 50, c: "#cfd6dc", f: "#8b95a1", n: i ? "7" : "1", to: i ? "cfin" : "c8f", floors: !i && k.o.clip ? ["8", "7", "6", "5", "4", "3", "2", "1", "B1"] : 0 }));
    // 樓層指示牌、公司的銅字
    k.use("metal"); k.box(120, 19, 2.6, 62, 43, 1.8, "dark", { r: k.v(1.4, .5) }); k.pic(120, 20.2, 3.6, 59.4, 40.6, (g, w, h) => { R(g, 0, 0, w, h, "#2c3140"); T(g, "港灣大樓", w * .5, h * .12, h * .13, "#f0c662", { b: 900 }); R(g, w * .08, h * .2, w * .84, h * .012, "#8a7446"); [["8F", "副總辦公室　會議室"], ["7F", "財務部"], ["6F", "工務部"], ["5F", "設計部"], ["1F", "大廳"], ["B1", "停車場"]].forEach(([a, b], i) => { const y = h * (.29 + i * .125); T(g, a, w * .09, y, h * .092, "#f0c662", { a: "left", b: 800 }); T(g, b, w * .27, y, h * .082, "#eef0ea", { a: "left" }); }); });
    k.use("tile"); k.box(182, 34, 2.4, 54, 21, 1.6, k.c(GRA, .04), { r: k.v(1, .3) }); k.pic(182, 35, 3.3, 52, 19, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "陳氏建設", w / 2, h * .44, h * .56, "#f3cb68", { b: 900 }); T(g, "CHEN CONSTRUCTION", w / 2, h * .85, h * .16, "#d8b45a", { b: 700 }); }, { cut: 1, lit: true });
    // 警衛台：後面牆上三個監視器畫面
    k.use("plain"); k.box(54, 32, 2.8, 76, 26, 2.4, "dark", { r: k.v(1.4, .5) }); CAMS.forEach(([t, d], i) => k.pic(30 + i * 24, 35, 4.1, 22, 19.4, camera5(t, d), { lit: true, k: 9 })); k.mark("cctv_clobby", 54, 47, 6);
    k.use("tile"); k.box(54, 0, 40, 70, 18.6, 11, k.c(GRA, .1), { r: k.v(1.2, .3) }); k.box(18, 0, 28, 9, 18.6, 34, k.c(GRA, .1), { r: k.v(1.2, .3) }); k.box(54, 18.4, 39.6, 74, 2.2, 14.6, "#efe8dc", { r: k.v(1, .35) }); k.box(18, 18.4, 27, 12, 2.2, 38, "#efe8dc", { r: k.v(1, .35) }); k.use("gold"); k.box(54, 13, 45.7, 70, 1.2, .5, "gold", { r: .1, seg: 1, mat: "gold" }); k.pic(54, 3.6, 45.72, 20, 7, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "警衛台", w / 2, h / 2, h * .8, "#f3cb68", { b: 900 }); }, { cut: 1 });
    k.put("keyboard", 50, 40, { y: 20.6, ry: 180 }).put("mouse", 62, 40, { y: 20.6 }).put("book", 74, 40, { y: 20.6, open: 1, s: .75, ry: 6 }).put("phone", 34, 39, { y: 20.6, c: "ivory", s: .7 }).put("cup", 84, 38, { y: 20.6, c: "#3f9a7a" }); k.put("office", 52, 20, { c: "#3a4356", c2: "#5a6a8c" }); k.mark("d5_guard", 80, 32, 40);
    // 建案模型和獎盃
    k.put("citymodel", 174, 45, { w: 82, d: 32, h: 13, g: 25, t: "陳氏港灣・天際線" }); k.mark("o5_model", 174, 42, 48); k.use("tile"); k.box(223, 0, 45, 11, 15, 11, "#efe8dc", { r: k.v(1.2, .3) }); k.put("trophy", 223, 45, { y: 15, h: 12, s: 1.15 }); k.use("gold"); [[174, 25, 116, .9], [174, 70, 116, .9]].forEach(([x, z, w, d]) => k.flat(x, .08, z, w, d, "gold", { mat: "gold" })); [116, 232].forEach(x => k.flat(x, .08, 47.5, .9, 45, "gold", { mat: "gold" }));
    // 往地下室的樓梯：右邊牆上的門口，一級一級往下；司機的菸灰桶放在旁邊
    k.zone("R", () => { const s = k.c("#a9b0b8"); k.use("rough"); for (let i = 0; i < 7; i++) k.box(32, -3.6 * (i + 1) - 2, -4.4 - i * 6, 40, 3, 6.8, sh(s, -i * .07), { r: .4, seg: 1 }); [[11, 40], [53, 40]].forEach(([x]) => k.box(x, -34, -23, 1.6, 84, 44, "#c3c9ce", { r: .1, seg: 1 })); k.box(32, -34, -45, 44, 84, 1.6, "#aab2b9", { r: .1, seg: 1 }); k.use("metal"); [[11.4, 0], [52.6, 0]].forEach(([x]) => k.box(x, 0, .6, 3, 49, 3, "#8b95a1", { r: .5 })); k.box(32, 48, .6, 44.6, 3, 3, "#8b95a1", { r: .5 }); plate(k, 32, 53.4, 1, "B1 停車場", 30, 8, "#2f5f9a"); });
    k.put("cigurn", 333, 62, {}); k.mark("o5_cig", 333, 25, 62);
    // 等人的長椅、門口的踏墊和盆栽
    k.put("rug", 58, 82, { w: 78, d: 34, c: "#7a4a3a", b: "#c8a878", p: "#96604a", kind: "plain" }).put("ottoman", 58, 82, { w: 62, c: "#c89a6a", gold: 1 });
    k.near(() => { k.put("mat", 176, 95, { w: 62, d: 13, c: "#39404e" }); [[118, 5], [234, 9]].forEach(([x, s]) => k.put("plant", x, 95, { size: .82, kind: "leaf", pot: "#efe8dc", seed: s })); });
    ceil(k, 60, 60, .8, "#fff0d4"); ceil(k, 176, 50, 1, "#fff6e4"); ceil(k, 290, 55, .8, "#fff0d4");
    return { ...SKY3.lit(ph, "warm"), view: 262, people: () => [{ id: "guard", L: GUARD, x: 52, y: 92, act: "sit", dir: "down" }], poses: [{ at: [52, 92], x: 52, z: 21 }] };
  }, "company");

  /* ---------- 8 樓副總辦公室：一整片窗看港口，深色的大桌子 ---------- */
  room("c8f", (k, ph) => {
    const DK = { toy: "=#6f4836", paper: "=#735341", _: "#4d3328" }, BLK = { toy: "=#3d404d", paper: "=#474a55", _: "#2c2e38" }, CPT = { toy: "=#66708a", paper: "=#707a90", _: "#59627a" };
    k.room({ h: 62, wall: { c: "#efe9df", base: DK, crown: "#ffffff" }, floor: { kind: "check", mat: "rug", c: CPT, c2: { toy: "=#5d667f", paper: "=#677086", _: "#515a71" }, size: 24 }, win: [{ x: 196, y: 7, w: 166, h: 48, view: SKY3.win(ph, "harbor"), frame: BLK, nx: 3, deep: 1 }], lip: DK });
    k.mark("d5_view", 146, 37, 4);
    // 矮櫃：四個顏色的檔案夾；牆上是基地台和感謝狀
    k.put("cabinet", 28, 9, { w: 42, d: 15, h: 20, c: DK, rows: [[1, 3, "d"]] }); k.use("plain"); ["#e0a83a", "#2f4f9a", "#b8343a", "#3a8a54"].forEach((c, i) => { const x = 13.6 + i * 6.4; k.box(x, 20, 8, 5.4, 13, 9.6, k.c(c), { r: .5, seg: 1 }); k.box(x, 24.6, 12.9, 3.4, 5, .3, "white", { r: .1, seg: 1 }); }); k.put("photo", 44, 9, { y: 20, draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#9fd4ee", "#dff2f8"]); bust(g, w * .5, h * .62, h * .19, ZHI); } });
    k.use("plain"); k.box(34, 38, 1.6, 17, 9.4, 3, "white", { r: k.v(1.6, .7) }); [-6, 6].forEach(x => { k.rod([34 + x, 46.6, 1.6], [34 + x * 1.12, 54, 2.2], .7, "#dfe4ea"); k.ball(34 + x * 1.12, 54, 2.2, .85, .85, .85, "#dfe4ea", { a: 10, b: 8 }); }); [0, 1, 2].forEach(i => k.ball(30.6 + i * 3.2, 41, 3.2, .7, .7, .4, ["#3fd07a", "#3fa8f0", "#3fd07a"][i], { a: 10, b: 6, mat: "glow" })); k.mark("ev_wifi", 34, 49, 4);
    k.put("frame", 76, 1, { y: 28, w: 34, h: 24, c: "gold", m: 1, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fbf4e0"); g.strokeStyle = "#c8a050"; g.lineWidth = .5; g.strokeRect(1, 1, w - 2, h - 2); T(g, "感 謝 狀", w / 2, h * .22, h * .2, "#b8343a", { b: 900 }); T(g, "陳建志 先生", w / 2, h * .48, h * .13, "#3a3230", { b: 800 }); [.64, .76].forEach(y => R(g, w * .2, h * y, w * .6, h * .03, "#a89a84")); R(g, w * .74, h * .72, h * .16, h * .16, "#d8483e"); } });
    // 大桌子：桌曆、螢幕、菸灰缸
    k.put("desk", 165, 31, { w: 90, d: 26, h: 17.5, c: DK, l: "drawers", r: "drawers", back: 1 }); k.at(138, Y1, 33, 8, () => { k.use("plain"); [[0, -16, 0], [180, -16, -4.4]].forEach(([a, r, z]) => k.at(0, 0, z, a, () => k.tilt(0, .2, 0, 0, r, 0, () => k.box(0, 0, 0, 22, 14.6, .5, "#fffdf6", { r: .2, seg: 1 })))); k.tilt(0, .2, 0, 0, -16, 0, () => k.pic(0, .3, .32, 21.4, 14, ART2D.calendar({ ...APRIL, c: "#3a4a6a", ring: [27], notes: { 17: "下午不排會議", 27: "會計師查核" } }), { k: 14 })); k.box(0, 0, -2.2, 22.4, .7, 7.4, k.c(BLK), { r: .2, seg: 1 }); }); k.mark("ev_uncle_desk", 138, 34, 33);
    k.put("monitor", 174, 27, { y: Y1, w: 22, h: 14, ry: 34, draw: ART2D.desktop(["#33518c", "#7f9ed0"]) }).put("keyboard", 184, 38, { y: Y1, ry: 34, s: .9 }).put("ashtray", 201, 36, { y: Y1, c: "#c9d4dc" }).put("deskLamp", 204, 24, { y: Y1, c: "gold", k: .3 }).put("pens", 156, 26, { y: Y1, c: BLK }); k.at(160, Y1, 38, -10, () => { sheet(k, 0, 0, 0, 0, 10, 13, ART2D.doc({ n: 6, stamp: 1 })); });
    k.put("office", 222, 38, { c: BLK, c2: BLK, ry: -58 });
    // 右邊靠牆的黑色皮沙發和茶几、左邊的書架
    k.put("sofa", 273, 64, { w: 50, n: 2, m: "leather", c: BLK, cu: ["#c8a878", "#8a3a44"], ry: -90 }).put("table", 246, 66, { w: 17, d: 32, h: 11, c: "#d8c8b0" }).put("magazine", 246, 72, { y: 11, ry: 70, s: .85, c: "#5a7ea8" }).put("cup", 246, 58, { y: 11, c: "#ffffff" });
    k.at(9, 0, 56, 90, () => k.put("shelf", 0, 0, { w: 40, d: 13, h: 44, n: 3, c: DK, seed: 9 }).put("golfbag", 30, 1, { c: "#2f3e5c" })); k.near(() => k.put("plant", 274, 90, { size: .8, kind: "palm", pot: "#efe8dc" }));
    ceil(k, 80, 48, .8, "#fff2dc"); ceil(k, 210, 48, .9, "#fff6e8");
    return { ...SKY3.lit(ph, "warm"), view: 246, poses: [{ at: [220, 100], x: 222, z: 38, head: 34, as: "sitText" }] };
  }, "company");

  /* ---------- 財務部：嵌在牆裡的一整排帳冊，碎紙機塞得滿滿的 ---------- */
  room("cfin", (k, ph) => {
    const MINT = "#dcefe4", BOOKS = ["#3a5aa8", "#c04050", "#3f8f5a", "#e0a03a", "#7a5aa0", "#3a8fa8"], MAP = { toy: "=#f0cf9a", paper: "=#efd3a4", _: "#e6c898" };
    k.room({ h: 60, wall: { c: MINT, base: "#8fae9e", crown: "#ffffff", dado: { h: 14, c: "#a9cbb8", kind: "paint", rail: "#ffffff" } }, floor: { kind: "lino", c: "#e8dfcc" }, holes: [[90, 243, 0, 56]], win: [{ x: 36, y: 21, w: 50, h: 28, view: SKY3.win(ph, "city"), frame: "#ffffff", nx: 2 }], lip: "#8fae9e" });
    // 四個鐵櫃嵌在牆裡：每一格一排帳冊
    const rows = seed => (q, w, h, r) => { const u = 5.1, n = Math.floor(w / u), x0 = -n * u / 2; q.use("plain"); for (let i = 0; i < n; i++){ const x = x0 + u * (i + .5), c = q.c(BOOKS[(i * 2 + r * 3 + seed) % BOOKS.length]); q.box(x, 0, .6, u - .5, h * .9, 9, c, { r: .5, seg: 1 }); q.box(x, h * .44, 5.15, u - 1.9, h * .3, .25, "white", { r: .05, seg: 1 }); q.ball(x, h * .2, 5.1, .75, .75, .3, "#f4f1ea", { a: 9, b: 6 }); } };
    k.use("wall"); k.box(166.5, 0, -11.6, 157, 58, 1.4, "#9fb8ac", { r: .1, seg: 1 }); k.box(166.5, 56, -5, 156, 1.6, 12, "#c8dcd0", { r: .1, seg: 1 }); for (let i = 0; i < 4; i++) k.put("shelf", 109.4 + i * 38.2, -4.6, { w: 38, h: 55.6, d: 12, n: 3, c: "#b9c4cc", m: "metal", fill: rows(i) }); k.mark("doc_ledger", 140, 40, 4);
    // 兩張會計的桌子：螢幕、計算機、一疊一疊的單據
    [[114, 95, 0], [196, 214, 1]].forEach(([x, m, i]) => { k.put("desk", x, 42, { w: 70, d: 24, h: 17.5, c: MAP, l: i ? "drawers" : "legs", r: i ? "legs" : "drawers" }).put("monitor", m, 36, { y: Y1, w: 21, h: 13.5, c: "ivory", ry: i ? -10 : 10, draw: ART2D.table({ title: i ? "應付帳款" : "工程款明細", c: "#3f8f6a", r: 6, n: 5, seed: 4 + i }) }).put("keyboard", m, 46, { y: Y1, c: "ivory", ry: i ? -10 : 10 }); });
    [[122, 37, 6], [139, 37, 9]].forEach(([x, z, n], j) => { for (let i = 0; i < n; i++) sheet(k, x + (i * 7 % 5 - 2) * .4, Y1 + i * .72, z, (i * 37) % 14 - 7, 11, 13.5, i === n - 1 ? ART2D.doc({ n: 6, stamp: j }) : 0); }); k.use("plain"); [[130, 49, 14], [232 - 8, 51, -20]].forEach(([x, z, a]) => k.at(x, Y1, z, a, () => { k.box(0, 0, 0, 5.4, 1, 7.4, "#4a5262", { r: .5 }); k.box(0, .9, -2.2, 4.2, .3, 1.7, "#bfe0c0", { r: .1, seg: 1 }); for (let i = 0; i < 9; i++) k.box((i % 3 - 1) * 1.4, .9, (i / 3 | 0) * 1.5 - .2, 1, .4, 1, i === 8 ? "#e8803a" : "#f4f1ea", { r: .2, seg: 1 }); })); k.put("cup", 146, 48, { y: Y1, c: "#f0a0b0" }).put("pens", 168, 36, { y: Y1, c: "#3f8f6a" });
    // 一張公司登記表攤在右邊的桌上（公司名字先不寫出來：要看過帳冊才知道是哪一家）
    k.at(181, Y1, 46, 5, () => { k.use("plain"); k.box(0, 0, 0, 13, .3, 15.4, "#fffdf6", { r: .05, seg: 1 }); k.pic(0, .34, 0, 12.4, 14.8, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "公司登記", w / 2, h * .1, h * .1, "#2f4a8a", { b: 900 }); for (let i = 0; i < 6; i++){ R(g, w * .1, h * (.27 + i * .1), w * .2, h * .035, "#5a6a8a"); R(g, w * .36, h * (.27 + i * .1), w * (i % 2 ? .42 : .52), h * .03, "#a9b2c2"); } g.strokeStyle = "#d8483e"; g.lineWidth = w * .035; g.strokeRect(w * .64, h * .8, w * .22, w * .22); }, { lay: 1, k: 14 }); }); k.mark("doc_vendor", 181, 21, 46);
    k.put("office", 104, 62, { c: "#5a7f8c", c2: "#8fb4c0", ry: 176 }).put("office", 190, 62, { c: "#5a7f8c", c2: "#8fb4c0", ry: 186 });
    // 碎紙機：桶子滿到外面來
    k.put("shredder", 256, 12, { w: 20, d: 15, h: 26, c: "#4a5262" }); k.mark("d5_shred", 256, 31, 14); const R9 = K.rng(12); k.use("noline"); for (let i = 0; i < 46; i++){ const up = i < 16, x = 256 + (R9() - .5) * (up ? 15 : 28), z = up ? 12 + (R9() - .5) * 7 : 21 + R9() * 9, y = up ? 25.6 : .3, a = R9() * 360, l = 3 + R9() * 4; k.tilt(x, y, z, a, up ? (R9() - .5) * 70 : 84 + R9() * 5, (R9() - .5) * 40, () => k.box(0, 0, 0, .7, l, .18, i % 6 ? "#fdfbf4" : "#cfe0ee", { r: .02, seg: 1 })); }
    k.put("wallClock", 78, 1, { y: 43, r: 6.4, c: "#3f8f6a" }).put("cabinet", 34, 9, { w: 46, d: 15, h: 16, c: "#c3ced4", m: "metal", rows: [[1, 3, "w"]] }).put("printer", 26, 9, { y: 16 }).put("plant", 48, 9, { y: 16, size: .34, kind: "cactus", pot: "#f0a0b0" }); k.near(() => k.put("plant", 256, 80, { size: .8, kind: "leaf", pot: "#ffffff", seed: 6 }));
    ceil(k, 70, 46, .85, "#f6fff8"); ceil(k, 195, 46, .85, "#f6fff8");
    return { ...SKY3.lit(ph, "cool"), view: 244 };
  }, "company");

  /* =========================================================
     徐志賢的租屋：薄薄的淺藍隔板、水泥地，東西少得像隨時要走
     ========================================================= */
  // 船錨（手背上的刺青）
  const anchor = (g, x, y, s, c) => { L(g, [[x, y - s * .9], [x, y + s]], c, s * .3); L(g, [[x - s * .5, y - s * .45], [x + s * .5, y - s * .45]], c, s * .26); O(g, x, y - s * 1.1, s * .28, c); g.strokeStyle = c; g.lineWidth = s * .3; g.beginPath(); g.arc(x, y + s * .16, s * .84, .1 * Math.PI, .9 * Math.PI); g.stroke(); };
  // 十八歲的志賢和堂哥在「志明號」上，兩隻手背上一樣的船錨
  const boatphoto = (g, w, h) => { grad(g, 0, 0, w, h, ["#7cc4ee", "#d6effa"]); R(g, 0, h * .56, w, h * .44, "#3f8fc0"); P(g, [[0, h * .74], [w, h * .7], [w, h], [0, h]], "#fdf8ec"); R(g, 0, h * .7, w, h * .05, "#3f7fb4"); const TAN = { skin: "#e0ac80", hair: "#2a2420" }; bust(g, w * .32, h * .56, h * .16, { ...TAN, top: "#ffffff" }); bust(g, w * .68, h * .5, h * .17, { ...TAN, top: "#4f8fd0" }); [[.12, .7], [.88, .66]].forEach(([x, y]) => { O(g, w * x, h * y, h * .085, TAN.skin); anchor(g, w * x, h * y, h * .042, "#26406a"); }); T(g, "志明號", w * .5, h * .9, h * .15, "#2f5f9a", { b: 900 }); };
  room("xroom", (k, ph) => {
    const PAN = { toy: "=#bfdae4", paper: "=#c8dde4", _: "#b7ced8" }, SEAM = { toy: "=#93b2c0", paper: "=#a0bac6", _: "#8ba6b2" }, CEM = { toy: "=#b3b4b2", paper: "=#bcbcb8", _: "#a2a39f" };
    k.room({ h: 58, wall: { c: PAN, base: "#6f8390", crown: "#8fa8b4" }, floor: { kind: "stone", c: CEM }, win: [{ x: 77, y: 25, w: 36, h: 23, view: SKY3.win(ph, "city"), frame: "#c4ced2", nx: 2, bars: 1, curtain: "#d8b67a", open: .86 }], gap: [[100, 140]], lip: "#6f8390" });
    // 隔板的接縫、漏水的水漬
    k.use("wall"); for (let x = 40; x < 240; x += 40) k.box(x, 3, .3, .9, 54, .6, k.c(SEAM), { r: .1, seg: 1 }); [[22, 41, 26, 17, 3], [168, 44, 30, 14, 5], [198, 46, 18, 12, 8]].forEach(([x, y, w, h, s]) => k.pic(x, y, .5, w, h, (g, a, b) => { g.clearRect(0, 0, a, b); const q = K.rng(s); const D = Array.from({ length: 6 }, (_, i) => [a * (.14 + i * .144), a * (.07 + q() * .05), b * (.3 + q() * .62)]); [[.8, "#c2b796"], [0, "#cfccb4"]].forEach(([e, c]) => { R(g, a * .06, 0, a * .88, b * .22 + e, c); D.forEach(([u, r, l]) => RR(g, u - r - e, 0, (r + e) * 2, l + e, r + e, c)); }); }, { cut: 1 }));
    // 牆上的月曆：4/19 那一格寫了又塗掉
    const cross = (g, w, h) => { ART2D.calendar({ ...APRIL, c: "#c8302a", ring: [17], notes: { 10: "卡", 15: "車", 17: "接", 18: "17:00", 19: "　" } })(g, w, h); const cw = (w - 2) / 7, rh = h * .14, x = 1 + cw * .5, y = h * .3 + rh * 3.68; for (let i = 0; i < 5; i++) L(g, [[x - cw * .4, y - rh * .22 + i * rh * .1], [x + cw * .4, y - rh * .12 + i * rh * .1]], "#33406a", .46); };
    k.put("calendar", 130, 1, { y: 21, w: 27, h: 31, draw: cross }); k.mark("ev_xu_cal", 130, 42, 3);
    // 單人床：被子摺得整整齊齊
    k.put("bed", 36, 29, { w: 46, d: 54, n: 1, c: "#8593a0", cover: "#e4ebf0", sheet: "#ffffff", h: 19 }); k.use("fabric"); [0, 1, 2].forEach(i => { k.pad(36, 11.6 + i * 2.9, 43, 27 - i * .6, 3.3, 14.6 - i * .4, k.c("#6a86b4", i % 2 ? .06 : 0), { e1: .35, e2: .3 }); }); k.mark("d5_bed", 36, 24, 43);
    // 小桌子：吃完的泡麵、鬧鐘、啤酒罐；垃圾桶裡露出一個網購的紙盒
    k.put("table", 142, 31, { w: 42, d: 19, h: 15, c: "#b08a5c" }).put("noodles", 130, 31, { y: 15, c: "#e8583a", sticks: 1 }).put("clock", 144, 28, { y: 15, c: "#4f9a88" }).put("beer", 155, 32, { y: 15 }).put("stool", 128, 48, { h: 10, c: "#3f8fc8" });
    k.put("bin", 176, 38, { h: 13, r: 6.8, c: "#5f8a7c" }); k.at(176, 9.4, 38, -12, () => k.tilt(0, 0, 0, 0, -20, 7, () => { const c = k.c("#dcae72"); k.use("plain"); k.box(0, 0, 0, 16, 12.4, 8, c, { r: .5, seg: 1 }); k.box(0, 12.2, 0, 1.9, .3, 8.1, sh(c, .3), { r: .05, seg: 1 }); k.pic(0, 1.4, 4.1, 14.4, 9.8, (g, w, h) => { R(g, 0, 0, w, h, "#fff8e8"); R(g, 0, 0, w, h * .1, "#e8583a"); O(g, w * .17, h * .4, h * .16, "#5a4a6a"); R(g, w * .13, h * .5, w * .08, h * .34, "#5a4a6a"); T(g, "變聲器", w * .62, h * .4, h * .3, "#33285a", { b: 900 }); T(g, "卡拉 OK 用", w * .62, h * .74, h * .17, "#d8442e", { b: 800 }); }); })); k.mark("ev_vc_box", 176, 26, 40);
    // 小冰箱、貼在門上的照片；牆邊的舊電風扇
    k.put("fridge", 212, 12, { w: 28, d: 22, h: 43, c: "#eef2ec" }); k.at(207, 24.6, 25.4, 0, () => k.tilt(0, 0, 0, 0, 0, -4, () => { k.use("plain"); k.box(0, 0, 0, 14.4, 12.4, .4, "#ffffff", { r: .1, seg: 1 }); k.pic(0, 1, .28, 12.8, 10.4, boatphoto, { k: 14 }); k.ball(0, 11.6, .7, 1.1, 1.1, .6, "#e0483e", { a: 12, b: 7 }); })); k.mark("o5_xuphoto", 207, 36, 25); k.put("fan", 184, 12, { c: "#8fc0c8", h: 25, on: () => false });
    // 門邊的塑膠袋：兒童餅乾、草莓牛奶、著色本
    k.at(146, 0, 65, 10, () => F.plasticbag(k, { w: 21, h: 13, d: 11, f(q){ q.use("plain"); [[-5.4, "#f0b03a", "動物餅乾"], [.4, "#5fb86a", "星星餅乾"]].forEach(([x, c, t], i) => q.at(x, 0, -1.6, i * 8 - 4, () => { q.box(0, 0, 0, 6, 15.4, 3.4, q.c(c), { r: .4, seg: 1 }); q.pic(0, 7.4, 1.76, 5.4, 7, (g, w, h) => { R(g, 0, 0, w, h, c); O(g, w * .5, h * .56, h * .3, "#fff3d0"); [-.1, .1].forEach(e => O(g, w * .5 + h * e, h * .52, h * .04, "#5a3422")); T(g, t, w / 2, h * .13, h * .18, "#ffffff", { b: 900 }); }); })); q.at(6.6, 0, -1.2, -12, () => { q.box(0, 0, 0, 8.6, 15, .9, "#ffffff", { r: .1, seg: 1 }); q.pic(0, .4, .5, 8, 14.2, (g, w, h) => { R(g, 0, 0, w, h, "#ffd9e6"); T(g, "著色本", w / 2, h * .16, h * .13, "#d8487a", { b: 900 }); ART2D.penguin(g, w * .5, h * .6, h * .24, { scarf: "#ef5a5a" }); }); }); for (let i = 0; i < 6; i++) q.at(-6 + (i % 3) * 3.6, 0, 2.6 + (i / 3 | 0) * 2.8 - .6, 0, () => { q.box(0, 0, 0, 2.9, 6.6, 2.5, "#ffb4cc", { r: .3, seg: 1 }); q.box(0, 2, 1.3, 2.3, 2.6, .2, "#e8456a", { r: .1, seg: 1 }); q.box(0, 6.4, 0, 2.2, 1.6, .8, "#ffffff", { r: .2, seg: 1 }); }); } })); k.mark("o5_snacks", 146, 21, 65);
    // 門縫塞進來的催債單：六張，一張比一張兇
    [[106, 72, -18, "請還款"], [127, 71, 16, "第二次通知"], [111, 78.6, 9, "欠款 300 萬"], [122, 79, -9, "月底不還"], [116.6, 71.6, -4, "後果自負"], [130, 78.6, 24, "還錢！"]].forEach(([x, z, a, t], i) => sheet(k, x, .1 + i * .16, z, a, 10.6, 9, (g, w, h) => { R(g, 0, 0, w, h, i > 3 ? "#ffe4de" : "#fffdf4"); T(g, t, w / 2, h * .34, Math.min(h * .4, w * .88 / [...t].length), i > 1 ? "#d8302a" : "#3a4058", { b: 900 }); [.62, .76, .88].forEach((y, j) => R(g, w * .12, h * y, w * (j === 2 ? .4 : .72), h * .045, "#a8adb8")); })); k.mark("ev_debt", 117, 4, 75);
    k.put("shoes", 88, 73, { c: "#4a5262", ry: 12 }); k.hang(() => { k.use("plain"); k.rod([101, 47, 30], [101, 70, 30], .3, "dark"); k.turn(101, 44.6, 30, [[0, 0], [1.5, 0], [1.5, 3], [0, 3]], "dark", { seg: 12 }); k.ball(101, 43, 30, 2.3, 2.6, 2.3, "#fff6d0", { mat: "glow", a: 16, b: 12 }); }); k.light(101, 43, 32, { s: 26, a: .2, k: .7, c: "#ffeccb" });
    return { ...SKY3.inside(ph), view: 224, poses: [{ at: [96, 126], x: 86, z: 60 }] };
  }, "xuhome");

  /* =========================================================
     順風租車：藍白兩色的小店，燈箱招牌、一整面鑰匙
     ========================================================= */
  room("rshop", (k, ph) => {
    const BLU = { toy: "=#3a86dc", paper: "=#4a8ad0", _: "#2c6fbe" }, YEL = "#ffd23a";
    k.room({ h: 60, wall: { c: "#f4f7f6", base: BLU, crown: "#ffffff", dado: { h: 13, c: "#cfe2f2", kind: "paint", rail: BLU } }, floor: { kind: "tile", c: { toy: "=#e4d9c2", paper: "=#e8dfcb", _: "#d8ceb8" }, size: 20, vary: .05 }, gap: [[100, 156]], lip: BLU });
    // 燈箱招牌、價目表、鑰匙板
    k.put("lightsign", 122, 0, { y: 37, w: 112, h: 19, c: "#e8edf2", gc: "#bfe0ff", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#3f8fe8", "#2566b4"]); T(g, "順風租車", w * .3, h * .53, h * .74, "#ffffff", { b: 900 }); T(g, "現金優惠", w * .8, h * .31, h * .4, YEL, { b: 900 }); T(g, "免信用卡", w * .8, h * .74, h * .36, "#ffffff", { b: 800 }); } }); k.mark("d5_sign", 108, 48, 7);
    k.put("poster", 34, 1, { y: 17, w: 42, h: 33, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); R(g, 0, 0, w, h * .2, "#d8382e"); T(g, "租車價目表", w / 2, h * .11, h * .13, "#ffffff", { b: 900 }); [["小客車", "1,200"], ["休旅車", "1,800"], ["廂型車", "2,200"], ["九人座", "2,800"]].forEach(([a, b], i) => { const y = h * (.32 + i * .15); T(g, a, w * .08, y, h * .1, "#33415e", { a: "left" }); T(g, b, w * .92, y, h * .11, "#d8382e", { a: "right", b: 900 }); R(g, w * .08, y + h * .065, w * .84, h * .008, "#c9c2b0"); }); T(g, "一日・含保險", w / 2, h * .93, h * .08, "#6a7488"); } });
    k.put("keyrack", 212, 0, { y: 15, w: 52, h: 37, cols: 6, rows: 3, miss: [7], tag: BLU, t: "順風" }); k.mark("o5_keys", 212, 44, 5);
    // 白色和藍色的櫃檯：租車合約、計算機、一台小小的模型車
    k.use("plain"); k.box(138, 0, 28, 98, 19.8, 19, k.c(BLU), { r: k.v(1.6, .5) }); k.box(138, 4, 37.6, 92, 3, .6, YEL, { r: .2, seg: 1 }); k.use("tile"); k.box(138, 19.4, 28.6, 104, 2.7, 24, "#ffffff", { r: k.v(1.2, .5) }); k.pic(138, 8.4, 37.7, 44, 9.6, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "順風 RENT", w / 2, h * .52, h * .86, "#ffffff", { b: 900 }); }, { cut: 1 });
    k.at(108, 22, 32, -6, () => { k.use("plain"); k.box(0, 0, -.2, 14.6, .5, 17.4, k.c("#8a5a3a"), { r: .3, seg: 1 }); sheet(k, 0, .5, 0, 0, 12.4, 15, ART2D.doc({ title: "租車合約", n: 7, stamp: 1 })); k.use("metal"); k.box(0, .7, -7.4, 5, .8, 1.6, "steel", { r: .2, seg: 1 }); }); k.put("pen", 118, 35, { y: 22, ry: 24, c: BLU }); k.mark("doc_rent", 108, 25, 32);
    k.at(158, 22, 33, 10, () => { k.use("plain"); k.box(0, 0, 0, 7, 1.2, 9.4, "#4a5262", { r: .6 }); k.box(0, 1.1, -2.8, 5.4, .3, 2, "#bfe0c0", { r: .1, seg: 1 }); for (let i = 0; i < 12; i++) k.box((i % 4 - 1.5) * 1.36, 1.1, (i / 4 | 0) * 1.7 - .2, 1, .4, 1.2, i === 11 ? "#e8803a" : "#f4f1ea", { r: .2, seg: 1 }); }); k.put("tentcard", 132, 27, { y: 22, w: 15, h: 8, t: "請出示駕照", c: "#fff6d8", tc: "#2f5f9a" }); k.at(178, 22, 29, -22, () => F.car(k, { kind: "van", c: "#ffffff" }), .2);
    k.put("office", 150, 10, { c: "#3a4356", c2: "#5a6a8c" }).put("filecab", 74, 8, { w: 20, d: 14, h: 32, n: 3, c: "#a9bccb" }).put("fax", 74, 8, { y: 32, s: .8 });
    // 等候的椅子、飲水機、牆上的地圖
    k.at(13, 0, 56, 90, () => k.put("waitseats", 0, 0, { n: 3, u: 14, c: "#4f9ae0" }).put("magazine", 14, 0, { y: 9.8, ry: 20, s: .8, c: "#f0a84a" })); k.at(243, 0, 52, -90, () => k.put("cooler", 0, 0, {})); k.zone("R", () => k.put("poster", 26, 1, { y: 16, w: 30, h: 28, draw: ART2D.chengang({ rings: [], names: 1, ts: .07 }) }));
    k.near(() => { k.put("mat", 128, 73, { w: 50, d: 11, c: BLU }).put("plant", 240, 74, { size: .72, kind: "leaf", pot: "#ffffff", seed: 4 }); }); ceil(k, 70, 46, .85, "#f4fbff"); ceil(k, 190, 46, .85, "#f4fbff");
    return { ...SKY3.lit(ph, "cool"), view: 236, poses: [{ at: [150, 72], x: 150, z: 10, as: "sitNews" }] };
  }, "rental");

  /* =========================================================
     南澳漁港：一排鐵皮倉庫、碼頭、渡輪；志明漁具的倉庫裡面
     ========================================================= */
  // 那台白色廂型車：行李架上有「順風」的貼紙；車牌 AKB-7023 隨便鎖在原來的車牌上面
  const VAN = { id: "van5", kind: "van", c: "#f7f8f5", W: 30, rack: 1, f(q, W, roof){
    const tag = (t, c) => (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); T(g, t, w / 2, h * .56, Math.min(h * .8, w * 1.56 / t.length), c, { b: 900 }); };
    q.use("plain"); [1, -1].forEach(s => { q.pic(s * 37.55, 4.4, 0, 11, 4, tag("RAC-5512", "#26304a"), { ry: s * 90 }); q.at(s * 38, 5.8, 0, s * 90, () => q.tilt(0, 0, 0, 0, 0, s * 5, () => { q.box(0, 0, 0, 12.4, 4.7, .4, "#ffffff", { r: .4, seg: 1 }); q.pic(0, .3, .28, 11.6, 4.1, tag("AKB-7023", "#1f5a3a"), { k: 14 }); [-5.2, 5.2].forEach(x => q.ball(x, 3.9, .4, .5, .5, .3, "steel", { a: 8, b: 6 })); })); });
    q.at(11.4, roof + .4, 0, 90, () => { q.use("plain"); q.box(0, 0, 0, 15, 5.4, .8, q.c("#2f74c0"), { r: .8, seg: 1 }); q.pic(0, .5, .46, 13.6, 4.4, (g, w, h) => { R(g, 0, 0, w, h, "#2f74c0"); T(g, "順風", w / 2, h * .54, h * .94, "#ffffff", { b: 900 }); }); });
    // 擋風玻璃裡面、儀表板上的接送卡
    q.tilt(21.6, 23.7, 0, 0, 0, -60.1, () => { q.pic(4.6, 1.1, 6.4, 10.4, 6.4, (g, w, h) => { R(g, 0, 0, w, h, "#ffe89a"); R(g, 0, 0, w, h * .34, "#f0913a"); T(g, "接送卡", w / 2, h * .19, h * .24, "#ffffff", { b: 900 }); T(g, "0002", w / 2, h * .68, h * .42, "#c8382c", { b: 900 }); }, { lay: 1, ry: 90, k: 14 }); });
  } };

  // k.o.set：apr12＝4 月 12 日，廂型車還沒來；dash＝同一天，從休旅車的擋風玻璃看出去的停車場（opt.back 倒車多遠、opt.jog 晃多少）
  room("hpier", (k, ph) => {
    const dash = k.o.set === "dash", apr = dash || k.o.set === "apr12";
    const TIN = (c, h) => ({ h, c, pat: "corrugate", pc: k.c(c, .07), base: "#6d7680", crown: 0 }), A = { toy: "=#a3bace", paper: "=#a9bfd0", _: "#94a9bc" }, B = { toy: "=#c2935c", paper: "=#c69c6a", _: "#a87e4e" }, C = { toy: "=#83b5ae", paper: "=#8dbab4", _: "#73a099" }, D = { toy: "=#8d98a6", paper: "=#96a0ad", _: "#7c8794" };
    k.outdoor({ z0: -74, h: 74, far: SKY3.far(ph, "hills"), fy: 4, fh: 104, out: 80 }); k.floor({ kind: "tile", mat: "rough", c: { toy: "=#cfc8b8", paper: "=#d3cdbf", _: "#bdb7a8" }, size: 44, vary: .06, x0: -80, x1: 432, z0: -74, z1: dash ? 150 : 60, slab: 0 });
    // 岸邊：黃黑相間的邊、防撞的舊輪胎；下面是海
    if (!dash){ k.use("rough"); k.box(176, -26, 60.6, 520, 26, 5, k.c("#a19e94"), { r: .3, seg: 1 }); for (let i = 0; i < 24; i++) k.box(-88 + i * 22 + 11, 0, 60.6, 22, .7, 5.2, i % 2 ? "#4a4f5a" : "#f2c23a", { r: .3, seg: 1, mat: "plain" }); k.use("plain"); [-20, 47, 118, 188, 262, 332].forEach(x => { k.ring(x, -8, 64.4, 4.8, 2, "#3a3f4a", { a: 24, b: 10 }); k.rod([x, -3.4, 64], [x, 0, 62.4], .45, k.c("#d8ae6a")); });
    const SEA = SKY3.kind(ph) === "dusk" ? { toy: "=#5fa3c4", paper: "=#6aa6c2", _: "#4f90b2" } : { toy: "=#4fa8d8", paper: "=#5fadd2", _: "#4196c4" }; k.use("water"); k.box(176, -21, 140, 620, 2, 156, k.c(SEA), { r: .1, seg: 1, mat: "water" }); const Q = K.rng(5); [0, 1, 2].forEach(n => { const g = k.part(0, 0, 0, () => { k.use("noline"); for (let i = 0; i < 22; i++){ const x = -110 + Q() * 580, z = 66 + Q() * 92, l = 5 + Q() * 12; k.box(x, -18.9, z, l, .16, .8, n === 1 ? "#ffffff" : k.c(SEA, .3), { r: .3, seg: 1, mat: "flat" }); } }, { cast: false }); k.tick(t => { g.position.x = Math.sin(t * .5 + n * 2.1) * 5; g.position.y = Math.sin(t * .9 + n * 2) * .12; }); }); }
    // 三間鐵皮倉庫：中間是志明漁具，兩邊的鐵捲門拉下來
    k.wallRun({ a: -80, b: 120, ...TIN(A, 62), open: [[20, 80, 0, 48]] }); k.wallRun({ a: 120, b: 190, ...TIN(B, 68), open: [[140, 170, 0, 46]] }); k.wallRun({ a: 190, b: 300, ...TIN(C, 62), open: [[210, 270, 0, 48]] }); k.at(300, 0, 0, 90, () => k.wallRun({ a: 0, b: 74, ...TIN(C, 62) })); k.at(352, 0, 0, -90, () => k.wallRun({ a: -74, b: 0, ...TIN(D, 66) })); k.wallRun({ a: 352, b: 432, ...TIN(D, 66) }); k.use("metal"); k.box(326, 0, -73, 54, 66, 2, k.c("#5d6672"), { r: .1, seg: 1 });
    [[20, 200, 62, "#7f95a8"], [155, 74, 68, "#a8744a"], [246, 112, 62, "#5f8f88"], [393, 84, 66, "#6d7885"]].forEach(([x, w, h, c], i) => k.put("tinroof", x, -42, { y: h + 9.4, w, d: 46.4, a: 11, c, seed: i + 3 }));
    [[50, "1 號倉庫"], [240, "3 號倉庫"]].forEach(([x, t]) => { k.use("floorB"); k.box(x, 0, -9, 64, 50, 1, k.c("#3f4650"), { r: .1, seg: 1 }); k.at(x, 0, -2, 0, () => F.shutter(k, { w: 60, h: 48, c: "#c3cad0", down: .985 })); plate(k, x, 48.4, 4.2, t, 30, 7.2, "#3f6fa0"); });
    k.doorway(140, 170, 46, { kind: "wood", c: { toy: "=#9a7248", paper: "=#a07c54", _: "#7d5a38" }, frame: "#4f3a28", beyond: "#5f5040" }, "hshed"); k.put("lightsign", 155, 0, { y: 52, w: 62, h: 12.6, d: 3.4, lit: 0, c: "#e8e2d4", draw: (g, w, h) => { R(g, 0, 0, w, h, "#fbf4e2"); R(g, 0, h * .84, w, h * .16, "#c8382c"); T(g, "志明漁具", w / 2, h * .43, h * .7, "#24557c", { b: 900 }); } });
    // 公有停車場的牌子
    k.use("plain"); k.box(6, 18, .9, 23, 28, 1.4, k.c("#2f6fb8"), { r: 1.2, seg: 1 }); k.pic(6, 19, 1.7, 21, 26, (g, w, h) => { R(g, 0, 0, w, h, "#2f6fb8"); RR(g, w * .2, h * .05, w * .6, h * .5, h * .05, "#ffffff"); T(g, "P", w * .5, h * .32, h * .5, "#2f6fb8", { b: 900 }); T(g, "南澳漁港", w / 2, h * .69, h * .145, "#ffffff", { b: 800 }); T(g, "公有停車場", w / 2, h * .87, h * .145, "#ffffff", { b: 800 }); }, { k: 14 });
    if (dash){ [-32, 6, 44, 82, 120].forEach(x => k.flat(x, .08, 30, 2, 46, "#f8f8f2")); k.flat(44, .08, 7, 190, 2, "#f8f8f2"); k.use("rough"); [-13, 25, 63, 101].forEach(x => k.box(x, 0, 12, 22, 3.2, 4.4, k.c("#d8d4c8"), { r: 1, seg: 1 })); k.put("bollard", 108, 46, {}); k.put("cone", -20, 20);
      const hood = k.part(0, 0, 0, () => { k.use("paint"); const c = k.c("#fbfcfd"); k.pad(44, 5, 84, 74, 8.6, 30, c, { e1: .5, e2: .34 }); [-1, 1].forEach(s => k.rod([44 + s * 21, 12.9, 73], [44 + s * 25, 13.4, 97], .7, sh(c, -.1), { seg: 8 })); }, { cast: false }); k.tick((t, o) => { hood.position.set(o.jog || 0, 0, o.back || 0); }); }
    // 碼頭上的東西：魚箱、漁網、繫船柱、繩子
    if (!dash) k.put("fishcrate", 44, 15, { n: 2, c: "#3f8fd8", fish: 1 }).put("fishcrate", 70, 12, { n: 3, c: "#f0b83a", fish: 1, seed: 4 }).put("fishcrate", 95, 17, { n: 1, c: "#3f8fd8", fish: 1, seed: 7 }).put("netheap", 196, 17, { w: 38, d: 18, h: 9 }).put("buoys", 180, 26, { y: 3.4, n: 3, u: 9 }).put("ropecoil", 122, 13, { r: 8, n: 4 }); if (!dash) [24, 94, 164, 203, 344].forEach((x, i) => k.put("bollard", x, 55, { rope: i > 2 || apr ? 0 : 1 }));
    // 白色的渡輪「南澳－小琉嶼」；右邊一艘小漁船
    if (!apr) k.put("ferry", 125, 88, { y: -19, L: 190, W: 34, t: "南澳－小琉嶼" }).put("fishboat", 296, 96, { y: -19, L: 66, W: 20, c: "#3f7fb4", t: "澄漁 0317" }); k.mark("o5_ferry", 124, 10, 88); k.use("fabric"); if (!apr) [[24, 38], [94, 108], [164, 150]].forEach(([a, b]) => k.tube([[a, 7, 56.6], [(a * 2 + b) / 3, 1, 64], [b, -5.6, 71.6]], .6, k.c("#e0bd80")));
    // 倉庫後面的巷子：白色廂型車露出車頭
    if (!apr) k.at(327, 0, -39, -90, () => F.car(k, VAN)); k.mark("ev_van", 322, 26, 0);
    // 警車；旁邊一個藍色的塑膠箱（徐志賢坐在上面）
    if (ph > 1){ k.put("car", 280, 42, { kind: "patrol", face: -1, W: 29 }); k.use("plain"); k.box(226, 0, 42, 19, 10.4, 13, k.c("#3f8fd8"), { r: .9 }); k.box(226, 8.6, 42, 20, 2, 14, k.c("#3f8fd8", .14), { r: .6 }); [-5, 0, 5].forEach(x => k.box(226 + x, 2, 48.6, 2.2, 5, .5, k.c("#3f8fd8", -.2), { r: .2, seg: 1 })); }
    [[-30, 400, 62, 24, 15, 0], [-60, 420, 74, 6, 19, .4], [-20, 380, 52, 44, 12, .74]].forEach(f => k.put("gull", 0, 0, { fly: f })); k.put("gull", 164, 55, { y: 12, ry: 24 }); k.mark("d5_gull", 210, 62, 24);
    return { ...SKY3.light(ph), view: 268, edge: 124, poses: [{ at: [226, 116], x: 226, z: 47, as: "sitCuff", head: 8 }] };
  }, "harbor");

  room("hshed", (k, ph) => {
    const TIN = { toy: "=#b98f5e", paper: "=#bf996b", _: "#9c784c" }; k.room({ h: 62, wall: { c: TIN, pat: "corrugate", pc: k.c(TIN, .07), base: "#64503c", crown: "#7a634a" }, floor: { kind: "stone", c: { toy: "=#9aa0a2", paper: "=#a3a8a8", _: "#858b8d" } }, lip: "#64503c" });
    // 鐵皮的縫透進來的光；屋頂有一片鬆掉了，風一吹就咚咚響
    k.use("noline"); [[24, 53, 20], [62, 56.4, 14], [186, 57, 26], [250, 54, 16], [36, 38, .9], [70, 47, .9], [150, 33, .9], [160, 50, .9], [150, 22, .9]].forEach(([x, y, w]) => k.box(x, y, 1.5, w, w > 2 ? .8 : .9, .3, "#fff6cf", { r: .3, seg: 1, mat: "glow" })); k.light(24, 53, 5, { k: 0, s: 26, a: .26, gc: "#fff0c0" }); k.light(186, 57, 5, { k: 0, s: 30, a: .26, gc: "#fff0c0" });
    const loose = k.part(110, 59, 2, () => k.put("tinroof", 0, 0, { w: 74, d: 15, a: 15, c: "#a9b4bd", seed: 5 })); k.tick(t => { const u = Math.max(0, Math.sin(t * 1.1) + Math.sin(t * 2.7) * .5); loose.rotation.x = -Math.abs(Math.sin(t * 13)) * .05 * u; loose.position.y = Math.abs(Math.sin(t * 13)) * .5 * u; }); k.mark("o5_shedwall", 112, 57, 12);
    // 牆上：繩子、浮標
    [182, 207, 232].forEach((x, i) => k.put("ropecoil", x, 1, { y: 50, r: 9.6, n: 4, hang: 1, c: ["#f2e2bc", "#5f9fc8", "#ef9a4a"][i] })); k.put("buoys", 180, 1.4, { y: 17, n: 5, u: 13.6 }); k.mark("d5_rope", 207, 41, 5);
    // 一大堆漁網，中間壓出一個小小的人形；旁邊是毛毯、吃了一半的餅乾、還在播卡通的平板
    k.at(62, 0, 32, 0, () => { const net = F.netheap(k, { w: 98, d: 46, h: 13, low: .62, hollow: [[-10, 1, 16, 7.4], [9, 0, 6.4, 6]] }), PK = "#c99ae0", y = x => Math.max(0, net(x, 5)) + .2; k.use("fabric"); k.pad(30, y(30) - 1, 4, 27, 4.4, 19, k.c(PK), { e1: .5, e2: .4 }); k.pad(27, y(27) + 2.2, 1, 20, 3.6, 12, k.c(PK, .1), { e1: .5, e2: .4 }); [[21, 2], [27, 5], [33, 2.4]].forEach(([x, z]) => k.ball(x, y(27) + 5.6, z - 1, 1.5, .4, 1.5, "#ffffff", { a: 12, b: 6 })); }); k.mark("o5_nets", 84, 11, 38);
    k.at(92, 0, 53, 8, () => F.tablet(k, { w: 19, h: 13.4, c: "#f58fb2", stand: 1, draw: ART2D.popo({ t: 0 }) })); k.mark("ev_tablet5", 92, 16, 53); k.light(92, 9, 60, { k: 0, s: 26, a: .22, gc: "#cfeaff" });
    k.at(110, 0, 56, -14, () => { k.use("plain"); k.box(0, 0, 0, 8.6, 5.4, 5, k.c("#f0b03a"), { r: .7, seg: 1 }); k.pic(0, .5, 2.56, 7.6, 4.4, (g, w, h) => { R(g, 0, 0, w, h, "#f0b03a"); O(g, w * .28, h * .5, h * .34, "#fff3d0"); T(g, "餅乾", w * .68, h * .54, h * .46, "#ffffff", { b: 900 }); }); k.box(4.6, .6, 0, 1.6, 4.2, 4.2, "#dfe6ea", { r: .3, seg: 1 }); }); [[118, 54], [115, 59.6], [121, 58]].forEach(([x, z], i) => k.turn(x, 0, z, [[0, 0], [2, 0], [2.1, .5], [1.8, 1], [0, 1.1]], k.c("#d9a05a"), { seg: i ? 16 : 9 }));
    // 木箱上的運動背包
    k.use("wood"); const WD = k.c("#b98a56"); k.box(167, 0, 41, 34, 14, 22, k.c("#b98a56", -.16), { r: .3, seg: 1 }); [1, 5.4, 9.8].forEach(y => { k.box(167, y, 52.3, 35, 3.6, 1.2, WD, { r: .4, seg: 1 }); [-1, 1].forEach(s => k.box(167 + s * 17.4, y, 41, 1.2, 3.6, 22, WD, { r: .4, seg: 1 })); }); [-1, 1].forEach(s => k.box(167 + s * 15, 0, 53, 3.4, 14, 1, k.c("#9a6e40"), { r: .3, seg: 1 })); for (let i = 0; i < 4; i++) k.box(167, 13.6, 32.4 + i * 5.7, 36, 1.2, 5.2, k.c("#c89a64", (i % 2) * .05), { r: .3, seg: 1 });
    k.at(167, 14.8, 41, 6, () => { k.put("backpack", 0, 0, { c: "#2f4488" }); k.use("fabric"); k.box(0, 8.4, 5.8, 13.4, 1.9, 1.6, "#e0483e", { r: .4, seg: 1 }); }, 1.2); k.mark("ev_backpack", 167, 37, 43);
    // 油桶、魚箱、地上的水漬和小企鵝貼紙
    k.put("drum", 243, 19, { c: "#4a78b4" }).put("drum", 259, 25, { c: "#b8623e" }).put("fishcrate", 250, 64, { n: 2, c: "#3f8fd8" }).put("puddle", 146, 74, { w: 30, d: 12, c: "#7f9aa8" }).put("puddle", 206, 66, { w: 20, d: 9, c: "#7f9aa8" });
    k.pic(216, .3, 36, 10, 10, (g, w, h) => { g.clearRect(0, 0, w, h); O(g, w / 2, h / 2, w * .49, "#ffffff"); O(g, w / 2, h / 2, w * .44, "#a8dcf4"); ART2D.penguin(g, w * .5, h * .49, h * .35, { scarf: "#ef5a5a" }); }, { lay: 1, cut: 1, k: 14 });
    ceil(k, 120, 50, .8, "#ffe9c0"); return { ...SKY3.inside(ph), view: 238, edge: k.d + 8 };
  }, "harbor");

  /* =========================================================
     監視器片段、真相重現（CLIP3）
     只有監視器拍到的地方：每日便利・舊港門市（晚上）
     ========================================================= */
  const STORE = { id3: "ransom:store", w: 236, h: 150, wall: 62, exits: [] };
  E3.room(STORE.id3, { build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o), OR = "#ff8a2a", GN = "#2f9a5a";
    k.room({ h: 62, wall: { c: "#f8f9f4", base: "#c4ccd0", crown: "#ffffff" }, floor: { kind: "check", c: "#f1f3ee", c2: "#dce6e4", size: 22 }, win: [{ x: 90, y: 12, w: 58, h: 34, view: SKY3.win("night", "street"), frame: "#8b98a4", nx: 2 }], holes: [[14, 54, 0, 46]], lip: "#c4ccd0" });
    k.doubleDoor(14, 54, 46, { c: "#a9b8c4", frame: "#8b98a4", glass: 1, beyond: { toy: "=#33457e", paper: "=#3a4a80", _: "#2a3a6e" } }, "street"); k.put("mat", 34, 12, { w: 40, d: 14, c: "#5f8a72" });
    // 招牌色：橘色一條、綠色一條，三面牆都有
    const band = (x, w) => { k.use("plain"); k.box(x, 50.6, .8, w, 8.6, 1.4, OR, { r: .3, seg: 1 }); k.box(x, 48.4, .8, w, 2.2, 1.6, k.c(GN), { r: .3, seg: 1 }); }; band(118, 236); k.zone("L", () => band(-44, 88)); k.zone("R", () => band(44, 88)); k.pic(118, 51, 1.6, 74, 7.8, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "每日便利", w * .34, h * .55, h * .92, "#ffffff", { b: 900 }); T(g, "舊港門市", w * .82, h * .58, h * .6, "#fff1d8", { b: 800 }); }, { cut: 1 });
    // 雜誌、飲料冰箱、中間的貨架
    k.put("gondola", 90, 10, { w: 56, d: 14, h: 18, rows: 2, seed: 5 }).put("coldcase", 150, 8, { w: 52, d: 14, h: 46, n: 2, rows: 4 }).put("gondola", 74, 78, { w: 92, d: 18, h: 25, seed: 11 }).put("umbrellas", 9, 26, { list: ["#d8483e", "#33363f"] }).put("bin", 160, 98, { h: 13, r: 5, c: "#8a94a0", lid: 1 });
    // 櫃檯：收銀機、咖啡機、茶葉蛋、一整架預付卡
    k.at(188, 0, 56, -90, () => F.counter(k, { w: 78, d: 23, h: 22, cab: GN, c: "#ffffff", bar: 1, faces: 3 })); k.put("pos", 190, 43, { y: 22, ry: 90, t: "NT$ 300" }).put("brewer", 189, 25, { y: 22, ry: -90 }); k.at(188, 22, 86, 0, () => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [6, 0], [6.4, .6], [6.4, 7], [6.8, 7.6], [0, 7.6]], "steel", { seg: 26 }); k.turn(0, 6.4, 0, [[0, 0], [5.6, 0], [0, .1]], k.c("#7a4a2c"), { seg: 22 }); [[-2, 1], [2, 1.6], [.4, -2.2], [-2.6, -2]].forEach(([x, z]) => k.ball(x, 7, z, 1.6, 1.3, 1.6, k.c("#c98a5a"), { a: 14, b: 10 })); });
    k.at(181, 22, 66, -90, () => { k.use("plain"); k.box(0, 0, -1, 19, 1, 5, "greyD", { r: .4 }); k.box(0, 0, -2, 19, 17, 1, "#ffffff", { r: .5, seg: 1 }); k.pic(0, 12.8, -1.4, 18, 3.8, LINES("#2f6fb8", [["預付卡", 1, "#ffffff"]])); [[-6, "#ef5a5a"], [0, "#4fa8e8"], [6, "#ffc83a"]].forEach(([x, c]) => [1.6, 7.2].forEach(y => { k.box(x, y, -1.2, 4.8, 4.8, .8, "#ffffff", { r: .3, seg: 1 }); k.box(x, y + .5, -.8, 3.8, 2.4, .5, c, { r: .2, seg: 1 }); })); });
    // 店員後面的菸櫃、監視器的小螢幕
    k.zone("R", () => { k.use("plain"); k.box(46, 12, 2, 66, 33, 3.4, k.c("#e6ebef"), { r: .6 }); [13.4, 23.8, 34.2].forEach((y, r) => { k.box(46, y - .4, 4.2, 64, 1, 3.6, k.c("#c3ccd4"), { r: .2, seg: 1 }); for (let i = 0; i < 15; i++) k.box(16.6 + i * 4.2, y + .6, 4.4, 3.4, 6.6, 2.4, k.c(["#d8483e", "#fffaf0", "#3a74b8", "#f0b83f", "#3f9a5a", "#e9e4da"][(i * 5 + r * 3) % 6]), { r: .3, seg: 1 }); }); });
    ceil(k, 70, 50, .9, "#f4faff"); ceil(k, 180, 50, .9, "#f4faff"); return k.done({ ...SKY3.lit("night", "cool"), edge: k.d + 8 }); } });

  // 徐志賢右手手背的船錨刺青（證物的文字寫的）；語彤是小孩，背著她的運動背包
  [EP5.looks.xuL, (EP5.suspects.find(s => s.id === "xu") || {}).look].forEach(q => { if (q) q.tattoo = "right"; });
  EP5.looks.clerk5 = { skin: "#f0c8a4", hair: "#3a2a22", hairStyle: "short", top: "#ff8a2a", apron: "#2f9a5a", bottom: "#3a4252" };
  const VANC = { id: "van5c", kind: "van", c: VAN.c, W: 30, rack: 1 };      // 監視器裡的廂型車：貼紙太小看不清楚，接送卡還在他身上
  const kid = L => ({ ...L, size: .74, pack: "#2f4488", prop: undefined }), SUV = { id: "suv5", kind: "suv", c: "#fbfcfd", W: 31, plate: "AXR-3380" };
  // 接送卡：黃色的卡片，橘色的頭
  CLIP3.ITEM.passcard = { way: "flat", c: "", f(k){ k.use("plain"); k.box(0, 0, 2.4, 3.4, .36, 4.8, "#ffe89a", { r: .15, seg: 1 }); k.box(0, .2, .9, 3.4, .3, 1.7, "#f0913a", { r: .1, seg: 1 }); } };

  {
    const at = q => q ? (/(\d\d:\d\d)(:\d\d)?$/.exec(q.beat.t) || [])[1] : "", within = (u, a, b) => K.clamp((u - a) / (b - a), 0, 1), soft = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
    const near = (V, W, u) => Object.fromEntries(Object.keys({ ...V, ...W }).map(n => [n, mix(V[n], W[n], u)]));      // 鏡頭從 V 慢慢推到 W
    const STREET = { x: 112, y: 112, w: 216, pitch: 36, up: 16 }, FLOORS = ["8", "7", "6", "5", "4", "3", "2", "1", "B1"];

    const CLIPS = {
      /* 安親班門口：車停在對面的紅線上（路邊那灘機油的地方）；人從車子靠學校的那一邊上下車 */
      sgate: { room: "school/sgate", opt: () => ({ phase: 1 }), view: q => at(q) === "16:11" ? { x: 146, y: 112, w: 146, pitch: 31, up: 17 } : STREET, look: (id, L) => id === "girl" ? kid(L) : L,
        car: (x, q) => { const t = at(q); return { x: t === "16:08" ? mix(-120, 47, soft(q.k / .7)) : t === "16:12" ? 47 + 250 * Math.pow(within(q.k, .6, 1), 2) : 47, z: 78, up: -1.6, o: VANC }; },
        door: (to, near, q) => ({ "16:10": within(q.k, .5, .66), "16:11": 1 - within(q.k, .8, .96) })[at(q)] || 0,
        gone: (x, y, p) => y < 62 || y > 146,
        path: (id, q) => ({ "16:10": [[50, 150, -20], [52, 131], [98, 118], [158, 84], [160, 58]], "16:11": id === "girl" ? [[160, 60], [161, 82], [167, 108]] : [[159, 60], [158, 82], [148, 106]], "16:12": id === "girl" ? [[167, 108], [120, 130], [60, 131], [50, 150, -18]] : [[148, 106], [112, 112], [72, 118], [54, 132], [50, 150, -20]] })[at(q)],
        pace: (id, q) => ({ "16:10": within(q.k, .06, .92), "16:11": id === "girl" ? within(q.k, .3, .66) : within(q.k, 0, .3), "16:12": id === "girl" ? within(q.k, .04, .5) : within(q.k, .06, .58) })[at(q)],
        pose: (id, p, q) => { const t = at(q); return t === "16:12" ? id === "girl" ? "stand+led" : "stand+lead:L" : t === "16:11" && q.k > .64 ? id === "girl" ? "stand+led" : "stand+lead:L" : null; },
        head: (id, p, q) => id === "girl" ? -30 : 22, nod: (id, p, q) => at(q) === "16:11" && q.k > .64 ? id === "girl" ? -10 : 8 : 0, mood: id => id === "girl" ? "smile" : "" },

      /* 南澳漁港：行車記錄器（從擋風玻璃看出去）、真相重現的兩段 */
      hpier: { room: "harbor/hpier", opt: q => { const t = at(q), back = t === "15:04" ? 15 * soft(q.k / .5) : 0, hit = t === "15:04" ? within(q.k, .5, .8) : 0; return { phase: 1, set: /^15/.test(t) ? "dash" : t === "16:40" ? "apr12" : "", back, jog: hit > 0 && hit < 1 ? Math.sin(hit * 26) * 1.6 * (1 - hit) : 0 }; },
        view: q => { const t = at(q); if (t === "16:40") return near({ x: 104, y: 104, w: 168, pitch: 30, up: 18 }, { x: 134, y: 108, w: 104, pitch: 26, up: 21 }, soft(within(q.k, .3, .6))); if (!/^15/.test(t)) return { x: 284, y: 100, w: 168, pitch: 30, up: 19 };
          const o = CLIPS.hpier.opt(q), z = t === "15:03" ? soft(within(q.k, .1, .7)) : 0, fov = mix(50, 28, z), dist = 86, u = Math.PI / 180; return { x: mix(44, 43, z) + o.jog, y: 170 + o.back - dist * Math.cos(8 * u), up: 27 - dist * Math.sin(8 * u) + Math.abs(o.jog) * .5 + 8 * z, pitch: 8, fov, w: 2 * dist * Math.tan(fov / 2 * u) * 16 / 9 }; },
        cars: q => at(q) === "16:40" ? { suv: { x: 0 } } : {}, car: () => ({ x: 46, z: 38, o: SUV }), look: (id, L, q) => id === "uncleL" && at(q) === "15:04" ? null : L,
        path: (id, q) => ({ "15:02": [[-26, 136], [8, 114], [58, 92]], "15:03": [[id === "uncleL" ? 62 : 32, 90]], "15:04": [[32, 90]], "16:40": id === "uncleL" ? [[96, 118], [124, 112]] : [[150, 112]], "17:32": [[290, 100]] })[at(q)],
        pace: (id, q) => ({ "15:02": within(q.k, .04, .7), "16:40": id === "uncleL" ? within(q.k, 0, .4) : 1 })[at(q)] ?? 1,
        pose: (id, p, q) => { const t = at(q); return id === "xuL" && t === "16:40" ? q.k < .5 ? "stand" : q.k < .8 ? "reach" : "cup@passcard" : id === "uncleL" && t === "16:40" ? q.k < .4 ? null : q.k < .8 ? "give@passcard" : "stand" : id === "uncleL" ? "stand" : null; },
        head: (id, p, q) => { const t = at(q); return t === "15:02" ? 14 : t === "15:03" ? id === "uncleL" ? -50 : 62 : t === "15:04" ? 14 : t === "16:40" ? id === "uncleL" ? 66 : -58 : 20; }, mood: (id, p, q) => at(q) === "17:32" ? "shock" : "" },

      /* 便利商店：進門、付錢、脫下手套、抬頭看監視器 */
      store: { R: STORE, opt: () => ({ phase: "night" }), view: q => { const t = at(q), A = { x: 118, y: 104, w: 214, pitch: 34, up: 17 }, B = { x: 172, y: 108, w: 112, pitch: 28, up: 21 }, G = { x: 160, y: 110, w: 84, pitch: 24, up: 26 }; return t === "21:38" ? A : t === "21:40" ? near(A, B, soft(within(q.k, .3, .6))) : near(B, G, soft(q.k / .5)); },
        look: (id, L, q) => id === "xuL" && (at(q) === "21:38" || at(q) === "21:40" && q.k < .62) ? { ...L, gloves: "#4a4f5c" } : L, gone: (x, y) => y < 50, door: (to, near, q) => at(q) === "21:38" ? 1 - within(q.k, .34, .56) : 0,
        path: (id, q) => ({ "21:38": [[34, 48], [34, 84], [58, 100], [112, 104]], "21:40": [[112, 104], [146, 110], [160, 112]] })[at(q)] || [[160, 112]], pace: (id, q) => ({ "21:38": within(q.k, .06, 1), "21:40": within(q.k, 0, .28) })[at(q)] ?? 1,
        pose: (id, p, q) => at(q) !== "21:40" ? "stand" : q.k < .28 ? null : q.k < .56 ? "give@cash" : q.k < .66 ? "stand" : "reach", head: (id, p, q) => id === "clerk5" ? -76 : at(q) === "21:41" ? mix(70, 0, soft(q.k / .3)) : 74, nod: (id, p, q) => id === "clerk5" ? 0 : at(q) === "21:38" ? 16 : at(q) === "21:41" ? -16 * soft(q.k / .4) : 4,
        more: q => ({ clerk5: { line: [[213, 112]], k: 1, facing: -1, pose: at(q) === "21:40" && q.k > .4 ? q.k < .6 ? "reach" : "give@cash" : "stand" } }) },

      /* 港灣大樓大廳：左邊那台電梯 */
      c5_lobby: { room: "company/clobby", view: q => at(q) === "17:02" ? near({ x: 214, y: 132, w: 236, pitch: 33, up: 20 }, { x: 238, y: 72, w: 96, pitch: 12, up: 40 }, soft(q.k / .26)) : { x: 214, y: 132, w: 236, pitch: 33, up: 20 },
        opt: q => { const u = q.k, n = at(q) === "17:02" ? Math.min(8, Math.floor(within(u, .2, .86) * 9)) : 0; return { phase: 1, lift: at(q) === "17:02" ? [FLOORS[n], 1] : [u < .86 ? "1" : u < .93 ? "2" : "3", 0] }; },
        door: (to, near, q) => at(q) === "14:05" && to === "c8f" ? within(q.k, .42, .54) - within(q.k, .76, .86) : 0, path: () => [[176, 176], [216, 148], [246, 116], [240, 84], [238, 58]], pace: (id, q) => within(q.k, 0, .66), head: () => 0 },

      /* 真相重現：車庫裡拿走接送卡、8 樓的辦公室、鐵皮倉庫 */
      c5_garage: { room: "chenhome/cgarage", opt: () => ({ phase: 1 }), view: q => at(q) === "15:02" ? { x: 124, y: 120, w: 166, pitch: 31, up: 16 } : { x: 124, y: 126, w: 118, pitch: 28, up: 19 }, path: (id, q) => at(q) === "15:02" ? [[214, 148], [160, 150], [122, 142]] : [[122, 142], [126, 146]], pace: (id, q) => at(q) === "15:02" ? within(q.k, 0, .46) : within(q.k, 0, .2),
        pose: (id, p, q) => at(q) === "15:02" ? q.k < .5 ? null : q.k < .78 ? "back+reach" : "back+reach@passcard" : q.k < .56 ? "cup@passcard" : "pocket@passcard", head: (id, p, q) => at(q) === "15:02" ? 212 : 16, mood: () => "worried" },
      c5_8f: { room: "company/c8f", opt: () => ({ phase: 1 }), view: q => near({ x: 206, y: 104, w: 158, pitch: 30, up: 17 }, { x: 214, y: 102, w: 104, pitch: 27, up: 22 }, soft(q.k)), path: () => [[222, 100]], pose: () => "sit+text", head: () => 24, mood: () => "worried" },
      hshed: { room: "harbor/hshed", opt: () => ({ phase: 1 }), view: { x: 104, y: 106, w: 176, pitch: 32, up: 16 }, look: (id, L) => id === "girl" ? { ...kid(L), pack: undefined } : L, path: (id) => id === "girl" ? [[72, 102, 6]] : [[134, 96]], pose: (id, p, q) => id === "girl" ? "floor+none" : "phone", head: id => id === "girl" ? 46 : 30, nod: id => id === "girl" ? 8 : 0, mood: id => id === "girl" ? "smile" : "" }
    };
    for (const id in CLIPS) CLIP3.stage("ransom:" + id, CLIPS[id]);
  }
})();
