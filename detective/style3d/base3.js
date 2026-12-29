/* =========================================================
   澄港市的老地方（第 5 集起一直用）：刑大辦公室、鑑識中心。每一集只換公布欄、桌上的東西
   CG3.desk(k, 第幾天, o)：窗邊是你的桌子，中間兩張同事的桌子，右邊是鐵櫃、茶水角
     o.meet＝那扇門通往哪個房間（false＝這一集沒有會議室，門關著）、o.sign 門上的牌子
     o.board＝公布欄多釘的紙 [[x, y 離地, 寬, 高, 畫法, 斜幾度]…]；o.screen＝你桌上螢幕的畫面
     o.mine(k)、o.tables(k)、o.props(k)＝你桌上、中間桌上、其他地方多放的東西；o.seats＝中間兩張辦公椅的 x，或 [x, z, 朝哪邊]（0＝對著鏡頭；要讓出站的位置、有人側著坐時才寫）
   CG3.lab(k, 第幾天, o)：左邊採證工作台，右邊小吳的 L 型桌、三台螢幕
     o.map＝牆上那張地圖的選項（ART2D.chengang）；o.screens＝三台螢幕的畫面
     o.bench(k)、o.desk(k)、o.props(k)＝工作台、小吳桌上、其他地方多放的東西（bench 不寫就是指紋粉和刷子）；o.seat＝小吳的椅子 [x, z, 面向幾度]
   回傳值直接給房間用（視野、燈光）
   ========================================================= */
const CG3 = (() => {
  const { sh } = K, { R, RR, T, O, L } = ART2D, LINES = ART2D.lines, Y1 = 17.5, ceil = (k, x, z, q, c) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0, c });
  // 用圖釘釘在板子上的紙：(x, y)＝左下角
  const pin = (k, z, [x, y, w, h, draw, rz]) => k.tilt(x + w / 2, y, z, 0, 0, rz || 0, () => { k.use("plain"); k.box(0, 0, 0, w, h, .3, "#fffdf6", { r: .08, seg: 1 }); if (draw) k.pic(0, .4, .2, w - .8, h - .8, draw); k.ball(0, h - 1, .4, .6, .6, .5, k.c("#e0503f"), { a: 9, b: 7 }); });
  const memo = (c, n) => (g, w, h) => { R(g, 0, 0, w, h, c); for (let i = 0; i < n; i++) R(g, w * .1, h * (.16 + i * .72 / n), w * (i % 3 === 2 ? .5 : .8), Math.max(.3, h * .05), i ? "#9aa3b4" : "#3f5a8a"); };

  function desk(k, ph, o){ o = o || {}; const GN = { toy: "=#5f9a7c", paper: "=#6aa386", _: "#4f8068" }, DG = { toy: "=#3f5f52", paper: "=#46685a", _: "#33493f" }, WD = { toy: "=#a8744c", paper: "=#ad7a54", _: "#8a5c3c" }, door = { kind: "panel", c: WD, frame: DG, H: 47, beyond: "#dfe8dc", sign: o.sign || "會議室", signC: "#3f5f52", signW: 19 };
    k.room({ h: 62, wall: { c: "#e9f0e2", base: DG, crown: "#d3decd", dado: { h: 26, c: GN, kind: "paint", rail: "#8fc0a2" } }, floor: { kind: "tile", c: { toy: "=#cdd6c6", paper: "=#d6ddce", _: "#c0cab8" }, size: 17 }, win: [35, 85].map(x => ({ x, y: 25, w: 40, h: 29, view: SKY3.win(ph, "harbor"), frame: "#cdd5cf", nx: 2, blind: .42, blindC: "#f2f1e4" })), doors: o.meet ? { [o.meet]: door } : {}, ways: o.meet ? [] : [{ side: "T", at: [288, 314], ...door }], gap: [[150, 190]], lip: GN });
    // 牆上：公布欄、匾額、國旗、時鐘、錦旗
    k.put("board", 159, 1.4, { y: 17, w: 72, h: 39, kind: "cork", c: "#c99a5e", papers: [] }); [[128, 40, 11, 13, memo("#fffdf6", 4), 2], [141, 41, 12, 12, memo("#fff2ac", 3), -3], [155, 40, 11, 13, memo("#fffdf6", 4), 1]].concat(o.board || []).forEach(q => pin(k, 3.4, q));
    k.use("wood"); k.box(237, 45, 1.2, 66, 11, 2, k.c("#a8423a"), { r: k.v(1, .4) }); k.pic(237, 46, 2.3, 63, 9, (g, w, h) => { R(g, 0, 0, w, h, "#9a3630"); g.strokeStyle = "#f0c662"; g.lineWidth = h * .05; g.strokeRect(h * .08, h * .08, w - h * .16, h * .84); T(g, "澄港市政府警察局刑事警察大隊", w / 2, h * .54, h * .48, "#f6d27a", { b: 900 }); }); k.use("plain"); k.box(237, 28, .8, 21, 13.6, .7, "#ffffff", { r: .2, seg: 1 }); k.pic(237, 28.4, 1.2, 20, 12.8, ART2D.flagTW);
    k.put("wallClock", 201, 1, { y: 49, r: 5.4, c: DG }).put("pennant", 279, 1, { y: 38, w: 12.6, h: 20 });
    // 你的桌子：螢幕、資料、咖啡
    k.put("desk", 49, 26, { w: 70, d: 22, h: Y1, c: WD, l: "drawers", r: "drawers" }).put("monitor", 31, 22, { y: Y1, w: 23, h: 14.6, draw: o.screen || ART2D.desktop() }).put("keyboard", 31, 31.6, { y: Y1, w: 14, d: 4.6 }).put("mouse", 42, 31.6, { y: Y1 }); if (o.mine) o.mine(k); else k.put("paper", 58, 27, { y: Y1, ry: -8, n: 2, draw: ART2D.doc({ n: 5 }) }).put("cup", 74, 25, { y: Y1, c: "#ffffff", fill: "#6b3a1e" }); k.put("pens", 48, 19, { y: Y1, c: "#3f6fb4" }).put("office", 60, 45, { c: DG, c2: GN, ry: 168 });
    // 中間：兩張舊木桌，綠色的矮隔板
    [143, 207].forEach(x => k.put("desk", x, 35, { w: 61, d: 22, h: Y1, c: WD, l: x < 170 ? "drawers" : "legs", r: x < 170 ? "legs" : "drawers" })); k.use("fabric"); k.box(175, Y1 - 6, 23, 126, 11, 1.8, sh(k.c(GN), .16), { r: .5 }); k.use("metal"); [112, 175, 238].forEach(x => k.box(x, 0, 23, 1.4, 23.4, 2.4, "steel", { r: .3, seg: 1 }));
    [[127, 4], [190, -4]].forEach(([x, a], i) => { const [sx, sz = 58, sr = i ? 172 : 190] = [(o.seats || [141, 204])[i]].flat(); k.put("monitor", x, 30, { y: Y1, w: 17, h: 11.4, ry: a, draw: i ? ART2D.desktop() : memo("#dff0ff", 6) }).put("keyboard", x + 1, 39, { y: Y1, w: 12, d: 4 }).put("office", sx, sz, { c: DG, c2: GN, ry: sr }); }); k.put("folder", 147, 37, { y: Y1, c: "#e8c98a", ry: 12 }).put("folder", 148, 37, { y: Y1 + 1, c: "#8fb4d8", ry: -6 }).put("phone", 164, 34, { y: Y1, c: "#3a4252", s: .8, ry: -10 }).put("cup", 157, 41, { y: Y1, c: "#e8705a" }); if (o.tables) o.tables(k); else k.put("paper", 212, 37, { y: Y1, n: 4, ry: 6 });
    // 鐵櫃、茶水角、飲水機
    k.put("filecab", 259.4, 8, { w: 17, d: 14, h: 35, n: 4, c: "#9fb0a6", t: ["112", "113", "114", ""] }).put("filecab", 277, 8, { w: 17, d: 14, h: 35, n: 4, c: "#93a59b", t: ["偵查", "通報", "贓物", ""] }).put("carton", 258, 8, { y: 35, w: 14, d: 10, h: 7, ry: 5 });
    k.put("table", 308, 78, { w: 36, d: 14, h: 16, c: WD, shelf: 1 }).put("thermos", 298, 77, { y: 16, c: "#d8483e", s: .95 }).put("cooler", 328, 52, { ry: -90 }); [[308, 76, 3], [314, 79, 2]].forEach(([x, z, n]) => { k.use("plain"); for (let i = 0; i < n; i++) k.turn(x, 16 + i * 1.1, z, [[0, 0], [1.3, 0], [1.8, 3.6], [1.6, 3.6], [1.1, .4], [0, .4]], "#ffffff", { seg: 16 }); }); k.put("tins", 321, 77, { y: 16, n: 1, h: 6, c: ["#4f8a5a"], t: ["茶葉"] });
    k.put("plant", 241, 8, { size: .62, kind: "leaf", pot: "#d8c8a8" }); k.near(() => k.put("fan", 18, 92, { c: "#8fc4ae", h: 25, ry: 30 })); if (o.props) o.props(k);
    ceil(k, 90, 50, .85, "#f6fff2"); ceil(k, 240, 50, .85, "#f6fff2");
    return { ...SKY3.lit(ph, "cool"), view: 252 }; }

  function lab(k, ph, o){ o = o || {}; const BL = "#3f7ec0", FR = { toy: "=#5b7894", paper: "=#64809a", _: "#4a637c" }, WT = "#edf1f3";
    k.room({ h: 60, wall: { c: "#f1f5f7", base: FR, crown: "#dce6ec", dado: { h: 10, c: "#a9c0d2", kind: "paint", rail: FR } }, floor: { kind: "tile", c: "#cdd7de", c2: "#c1cdd6", size: 19 }, gap: [[128, 160]], lip: FR });
    // 藍色鐵櫃、證物冰箱、牆上的地圖
    k.put("lockers", 62, 5.8, { n: 5, u: 21.4, h: 50, d: 10, c: BL }); k.at(141, 0, 6.6, 0, () => FURN.coldcase(k, { w: 32, d: 12, h: 50, n: 1, rows: 4, c: "#eef3f5", t: "證物", sign: "#e0483e", fill: (q, w, h, r) => { q.use("plain"); [-.3, .02, .32].forEach((u, i) => { const c = q.c(["#e8c98a", "#ffffff", "#8fc4e0", "#f0a89a"][(i + r) % 4]); q.box(u * w, 0, 0, w * .24, h * (.5 + (i + r) % 2 * .16), 4, c, { r: .3 }); q.box(u * w, h * .2, 2.05, w * .17, h * .16, .2, "#ffffff", { r: .05, seg: 1 }); }); } }));
    k.put("frame", 203, 1, { y: 20, w: 56, h: 35, c: FR, m: .8, draw: ART2D.chengang({ cells: [[.3, .5], [.45, .6], [.5, .74], [.62, .5], [.74, .64], [.61, .84], [.7, .3]], names: 0, t: "基地台", ...(o.map || {}) }) });
    // 採證工作台
    k.put("table", 70, 35, { w: 82, d: 20, h: 18, c: WT, shelf: 1, legs: FR }); if (o.bench) o.bench(k); else powders(k); k.put("stool", 70, 56, { h: 12, c: BL });
    // 小吳的 L 型桌
    k.put("desk", 228, 19, { w: 96, d: 22, h: Y1, c: "#f0ebdf", l: "side", r: "side" }); k.at(266, 0, 44, 90, () => FURN.desk(k, { w: 27, d: 20, h: Y1, c: "#f0ebdf", l: "side", r: "drawers" })); (o.screens || [scr(0), scr(1), scr(2)]).forEach((f, i) => k.put("monitor", 195 + i * 22.4, 13, { y: Y1, w: 21, h: 13.6, ry: 6 - i * 6, draw: f })); k.put("keyboard", 204, 25, { y: Y1 }).put("mouse", 216, 25, { y: Y1 }); { const [x, z, a] = o.seat || [210, 43, 128]; k.put("office", x, z, { c: "#33405a", c2: BL, ry: a }); } if (o.desk) o.desk(k); k.put("printer", 266, 47, { y: Y1, s: .9 }).put("pc", 184, 13, { y: 0 });
    if (o.props) o.props(k); ceil(k, 70, 44, .85, "#f2f8ff"); ceil(k, 220, 44, .85, "#f2f8ff");
    return { ...SKY3.lit(ph, "cool"), view: 246 }; }
  const scr = i => (g, w, h) => { const bg = ["#17344e", "#143c30", "#2a2450"][i], c = ["#7fd4ff", "#7ff0b0", "#c8a8ff"][i]; R(g, 0, 0, w, h, bg); if (i === 0){ [.2, .36, .52, .68].forEach((u, j) => R(g, w * .08, h * u, w * (.8 - j % 2 * .3), h * .07, j ? "#4f86ac" : c)); } else if (i === 1){ const p = []; for (let j = 0; j <= 24; j++) p.push([w * (.06 + j * .037), h * (.55 - Math.sin(j * .9) * .16 * (1 + Math.sin(j * .37)))]); L(g, p, c, h * .035); [.3, .55, .8].forEach(u => R(g, w * .06, h * u, w * .88, h * .01, "#2f6a54")); } else { [[.2, .3], [.42, .56], [.66, .36], [.8, .66]].forEach(([a, b], j, q) => { if (j) L(g, [[w * q[j - 1][0], h * q[j - 1][1]], [w * a, h * b]], "#7a68b0", h * .02); O(g, w * a, h * b, h * .07, c); }); } };
  // 指紋粉（黑、銀、黃、藍）、刷子、放大鏡、證物袋
  const powders = k => { ["#33363f", "#c9ced6", "#f0c23a", "#4a56b0"].forEach((c, i) => { const x = 38 + i * 9; k.use("plain"); k.turn(x, 18, 33, [[0, 0], [2.9, 0], [3, .4], [3, 4.6], [0, 4.6]], k.c(c), { seg: 18 }); k.turn(x, 22.4, 33, [[0, 0], [3.2, 0], [3.2, 1.4], [0, 1.5]], "#f4f6f8", { seg: 18 }); }); k.at(80, 18.6, 36, 24, () => { k.use("wood"); k.rod([-7, 0, 0], [2, 0, 0], .6, k.c("#c98a4a")); k.use("fabric"); k.ball(5, .5, 0, 3.6, 1.3, 2, "#2b2f3a", { a: 14, b: 9 }); }); k.put("evidenceBag", 96, 35, { y: 18, item: q => FURN.key(q, { a: 40 }) }).put("gloves", 60, 42, { y: 18 }).put("deskLamp", 104, 29, { y: 18, c: "#5f94c8" }); };
  return { desk, lab, pin, memo, powders };
})();
