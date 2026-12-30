/* =========================================================
   第 25 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case25_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 標本櫃、比對顯微鏡、釣竿牆、欒樹、雷射腳架、左輪在 style3d/branch3.js
   - 釣具行（CG3.tackle）後面幾集還會再去
   ========================================================= */
(() => {
  const EP25 = typeof CASES !== "undefined" && CASES.find(c => c.id === "reopen");
  if (!EP25 || !EP25.world || !EP25.world.oldsite || !EP25.world.oldsite.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1];
  const { ceil, C3, sheet, scrib, doormat } = NOTE3, room = NOTE3.room("reopen"), got = NOTE3.got;
  const lookOf = id => EP25.suspects.find(q => q.id === id).look, W = EP25.looks;

  /* ---------- 人物：舅舅敞開的灰藍外套、林正雄敞開的漁夫背心；兩個只看得到背影、戴著帽子的人 ---------- */
  LOOK3.tailor(EP25, { shenC: "open", lin: "open", coatC: "rain", shadowC: "zip" });
  lookOf("aunt").d3 = { top: "=#96698a" };

  /* ---------- 小工具 ---------- */
  const Y1 = 17.5, sitz = k => k.id === "paper" ? 7 : 0;
  const cut = f => (g, w, h) => { g.clearRect(0, 0, w, h); f(g, w, h); };
  // 分段的大圖：不是走動、不是片段，也沒有人說話；畫面裡另外加的人（姿勢用片段的寫法）
  const TITLE = o => !o.walk && !o.clip && !o.cast, actor = (id, x, y, more, pose) => { const L = W[id] || looksFor(id); return { id, L, x, y, dir: "down", face: 1, ...more, ...(pose ? CLIP3.pose(pose, L) : {}) }; };
  // 你正在看某一樣東西的時候慢慢打開；看過以後就一直開著（id）
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const opened = (k, id, act, x, y, d) => { const f = doing(k, act, x, y, d); let v = got(id) ? 1 : 0, last = 0; return t => { const u = f(t); if (got(id)) v += (1 - v) * Math.min(1, Math.max(0, t - last) * 5); last = t; return Math.max(u, v); }; };
  // 牆上一個沒有門的門口：只有門框（在牆的座標系裡）
  const frameway = (k, x0, x1, H, c) => { k.use("wood"); [x0, x1].forEach((x, i) => k.box(x + (i ? .8 : -.8), 0, .5, 3, H + 2, 3, c, { r: k.v(1, .5) })); k.box((x0 + x1) / 2, H - .4, .6, x1 - x0 + 4.6, 3, 3.2, c, { r: k.v(1, .5) }); };
  // 漫畫風的左右牆在暗的那一面會變成一片深藍：換淺一點、暖一點的顏色
  const pale = (k, c, low, dado) => k.comic ? { side: { c: "=" + c, dado: { ...dado, c: "=" + low } } } : {};
  // 一張印好的紙：標題、幾行字；兩欄的表格
  const form = (title, c, f, tint) => (g, w, h) => { R(g, 0, 0, w, h, tint || "#fffaf0"); T(g, title, w / 2, h * .12, h * .125, c, { b: 900 }); R(g, w * .06, h * .2, w * .88, h * .012, c); f(g, w, h); };

  /* =========================================================
     刑大三樓的小會議室：百葉窗拉下一半，投影幕上是那張舊照片；長桌上是當年的東西
     ========================================================= */
  const DOSSIER = [form("沈國棟案", "#8a4a34", (g, w, h) => { T(g, "澄港分局　2011 年 3 月", w / 2, h * .28, h * .072, "#5a4a3a", { b: 700 }); [["死者", "沈國棟，47 歲"], ["發現", "3/17 21:4x"], ["驗屍", "一頁半"], ["彈道", "相符"]].forEach(([a, b], i) => { const y = h * (.42 + i * .13); T(g, a, w * .08, y, h * .078, "#8a4a34", { a: "left", b: 800 }); T(g, b, w * .32, y, h * .078, "#2b3350", { a: "left", b: 700 }); R(g, w * .06, y + h * .055, w * .88, h * .006, "#d6c39a"); }); }, "#f6e8c8"),
    (g, w, h) => { R(g, 0, 0, w, h, "#f8ecd0"); T(g, "現場照片　24 張", w / 2, h * .1, h * .085, "#8a4a34", { b: 800 }); [[.07, .18], [.53, .18], [.07, .55], [.53, .55]].forEach(([x, y], i) => { R(g, w * x, h * y, w * .4, h * .31, "#ffffff"); if (i < 3) grad(g, w * (x + .025), h * (y + .025), w * .35, h * .23, [["#b7a98a", "#8d8068"], ["#a8b2b8", "#77838c"], ["#c0b196", "#96866a"]][i]); else for (let j = 0; j < 4; j++) R(g, w * (x + .04), h * (y + .05 + j * .055), w * (.3 - j * .03), h * .014, "#b0a080"); }); }];
  const ROSTER = form("夜班值班表", "#2f4f7a", (g, w, h) => { T(g, "2011 年 3 月 17 日", w / 2, h * .28, h * .085, "#5a5a6a", { b: 700 }); [["小隊長", "周振邦"], ["隊員", "林正雄"], ["隊員", "黃金水"], ["工讀生", "蔡明宏"]].forEach(([a, b], i) => { const y = h * (.42 + i * .14); T(g, a, w * .1, y, h * .085, "#7a7a86", { a: "left", b: 700 }); T(g, b, w * .48, y, h * .095, "#2b3350", { a: "left", b: 900 }); R(g, w * .06, y + h * .06, w * .88, h * .006, "#c9c9cf"); }); }, "#fbfaf4");
  const DUTY25 = form("勤務紀錄", "#7a4a3a", (g, w, h) => { [["18:00", "夜班交接"], ["21:02", "車禍處理　出勤"], ["21:47", "無線電通報"], ["22:08", "返隊"]].forEach(([a, b], i) => { const y = h * (.32 + i * .155); T(g, a, w * .07, y, h * .085, "#2b3350", { a: "left", b: 800 }); T(g, b, w * .34, y, h * .082, "#4a5068", { a: "left", b: 700 }); R(g, w * .06, y + h * .068, w * .88, h * .006, "#cdbf9f"); }); g.strokeStyle = "#e0453a"; g.lineWidth = h * .014; g.strokeRect(w * .045, h * .41, w * .9, h * .13); }, "#f7ecd2");
  const ARMORY25 = [form("槍械室每日點檢表", "#4a5a3a", (g, w, h) => { T(g, "2011 年 3 月", w * .08, h * .28, h * .08, "#5a5a4a", { a: "left", b: 800 }); T(g, "點三八左輪　十二把", w * .92, h * .28, h * .075, "#5a5a4a", { a: "right", b: 700 }); for (let i = 0; i < 5; i++){ const y = h * (.41 + i * .115); T(g, "3/" + (14 + i), w * .1, y, h * .078, "#2b3350", { a: "left", b: 800 }); T(g, "在庫", w * .42, y, h * .078, "#3f7a4c", { a: "left", b: 800 }); scrib(g, w * .66, y - h * .03, w * .24, 1, 1, "#4a5590"); R(g, w * .06, y + h * .052, w * .88, h * .006, "#cfc8a8"); } }, "#f2ecd0"),
    form("備註", "#4a5a3a", (g, w, h) => { [["2023/9/12", "#c8302a"], ["颱風淹水　三把", "#2b3350"], ["登記報廢（銷帳）", "#c8302a"]].forEach(([s, c], i) => T(g, s, w * .08, h * (.34 + i * .15), h * .085, c, { a: "left", b: 800 })); scrib(g, w * .08, h * .76, w * .6, 2, h * .08, "#8a8468"); }, "#f2ecd0")];
  const WHITE25 = cut((g, w, h) => { T(g, "2011/3/17　21:4x", w * .06, h * .24, h * .21, "#2a4a9a", { a: "left", b: 900 }); R(g, w * .06, h * .37, w * .8, h * .014, "#2a4a9a"); T(g, "舅舅加油。", w * .62, h * .8, h * .11, "#c8302a", { a: "left", b: 800 }); const q = K.rng(3); for (let i = 0; i < 22; i++) L(g, [[w * (.76 + q() * .1), h * (.72 + q() * .1)], [w * (.88 + q() * .1), h * (.76 + q() * .1)]], "rgba(251,252,250,.86)", h * .035); });
  // 三樓往下看的停車場：一排車，最角落停著一輛深色的
  const PARKING = wet => (g, w, h) => { grad(g, 0, 0, w, h * .42, wet ? ["#93a7bb", "#c3cfd9"] : ["#8fcaf2", "#dff1fb"]); [[.02, .2, .26], [.24, .12, .2], [.5, .22, .3], [.8, .14, .24]].forEach(([x, y, q], i) => { R(g, w * x, h * y, w * q, h * (.46 - y), sh(wet ? "#8d9cab" : "#b9c7d2", i % 2 * -.08)); for (let j = 0; j < 8; j++) R(g, w * (x + .02 + (j % 4) * q / 4.4), h * (y + .04 + (j / 4 | 0) * .1), w * q * .13, h * .05, "rgba(255,255,255,.45)"); });
    R(g, 0, h * .46, w, h * .54, wet ? "#69747f" : "#99a1a6"); R(g, 0, h * .46, w, h * .025, "#6f8a5c"); for (let i = 0; i < 6; i++) L(g, [[w * (i * .2 - .03), h * .56], [w * (i * .2 - .07), h * .96]], "rgba(255,255,255,.8)", h * .014);
    [["#e8e4d8", .08], ["#c8463a", .28], ["#5a7fb0", .48], ["#262a34", .87]].forEach(([c, x], i) => { const X = w * x, Y = h * .74, u = h * .17; RR(g, X - u * .78, Y - u * .2, u * 1.56, u * 1.02, u * .24, c); RR(g, X - u * .58, Y - u * .86, u * 1.16, u * .8, u * .26, sh(c, -.12)); RR(g, X - u * .46, Y - u * .72, u * .92, u * .5, u * .12, "#a9c6da"); S2.forEach(s => { RR(g, X + s * u * .54 - u * .15, Y + u * .04, u * .3, u * .2, u * .06, i === 3 ? "#ffe9a8" : "#ffd9d0"); R(g, X + s * u * .55 - u * .18, Y + u * .78, u * .36, u * .16, "#1c1f26"); }); });
    if (wet){ const q = K.rng(9); for (let i = 0; i < 60; i++){ const x = q() * w, y = q() * h; L(g, [[x, y], [x - h * .012, y + h * .06]], "rgba(228,240,255,.5)", h * .006); } } };
  const TBL = 17;
  // 攤開的舊卷宗：褐色的封面、黃掉的紙、鬆掉的裝訂線
  const dossier = k => { k.use("paper"); k.box(0, 0, 0, 29, .5, 17.4, k.c(C3("#c79a5e", "#cba66c", "#a8844e")), { r: .3, seg: 1 }); [[-7, 1.6], [7, .9]].forEach(([x, h], i) => { k.box(x, .5, 0, 13, h, 15.6, k.c("#f0dfb8"), { r: .3, seg: 1 }); k.pic(x, .5 + h + .06, 0, 12.6, 15.2, DOSSIER[i], { lay: 1, k: 18 }); }); k.use("noline"); k.rod([0, 2, -7], [0, 1.9, 7], .24, "=#c8402c"); k.tube([[0, 1.9, 7], [1.2, 1.4, 9], [3, .4, 10.4]], .22, "=#c8402c"); };
  const HAZE = { night: () => false };
  room("police", "meet", (k, ph) => {
    const WL = C3("#dfe3e2", "#e4e7e4", "#c9ced0", "#ece6d6"), LO = C3("#9fb2c4", "#a8b9c8", "#8295a8", "#b7c6d2"), BS = C3("#5d6f84", "#677a8e", "#4a5a6c"), CP = C3("#8d9aa9", "#97a3b0", "#74808e", "#b4b8b6");
    k.room({ h: 60, wall: { c: WL, base: BS, crown: "#ffffff", dado: { h: 14, c: LO, kind: "paint", rail: BS } }, floor: { kind: "carpet", c: CP, vary: .03 }, lip: BS, ...pale(k, "#f3ecda", "#c3d0da", { h: 14, kind: "paint", rail: BS }), gap: [[116, 164]],
      win: [{ x: 35, y: 16, w: 46, h: 34, view: PARKING(ph > 0), frame: "#e9ecef", nx: 2, blind: .46, blindC: "#efe9da" }], ways: [{ side: "T", at: [246, 267], H: 42, kind: "flat", c: C3("#b4906a", "#b8966f", "#94754f"), frame: "#6d7a88", knob: "r" }] });
    k.mark("d25_window", 35, 25, 3);
    // 投影幕、投影機打出來的光
    k.put("projscreen", 130, 1.4, { y: 11, w: 60, h: 40, draw: ART2D.branchphoto }); k.mark("o25_photo", 130, 34, 4); k.at(158, TBL, 34, 4, () => F.projector(k, {})); k.beam({ from: [154.6, TBL + 3.4, 27], to: [130, 30, 3], r0: .8, r1: 26, c: "#fff3d0", a: k.v(.2, .16) });
    // 白板
    k.put("board", 210, 1, { y: 15, w: 54, h: 33, kind: "white" }); k.pic(210, 17.4, 3.8, 48, 27, WHITE25, { cut: 1, k: 16 }); k.mark("o25_board", 204, 38, 5);
    // 長桌：值班表的影本、（第二天）槍械室的帳、卷宗、（第二天）折起一角的勤務紀錄、投影機、一杯冷掉的咖啡、筆電
    k.put("conftable", 136, 36, { w: 158, d: 28, h: TBL, c: C3("#c79a6e", "#cba47a", "#a47c52") }); sheet(k, 70, TBL + .1, 41, 4, 15.4, 12.4, ROSTER); k.mark("o25_roster", 70, TBL + 6, 41); k.at(113, TBL, 40, -3, () => dossier(k)); k.mark("doc25_file", 113, TBL + 8, 41);
    if (ph){ k.at(90, TBL, 41, -4, () => F.ledger(k, { w: 19, d: 12, c: "#5f7a4c", l: ARMORY25[0], r: ARMORY25[1] })); k.mark("o25_armory", 90, TBL + 7, 42); k.at(137, TBL, 42, 5, () => { sheet(k, 0, 0, 0, 0, 13, 14.6, DUTY25); k.use("paper"); k.plate(6.5, .5, -7.3, [[0, 0], [-4.2, 0], [0, -4.2]].map(([a, b]) => [a, b]), .2, "#e2cfa4", { bev: 0, rx: 90 }); }); k.mark("doc25_duty", 137, TBL + 7, 42); }
    k.at(199.5, TBL, 40, 0, () => F.fishcup(k, {})); k.mark("d25_coffee", 199.5, TBL + 13, 41); k.at(186, TBL, 34, -156, () => F.laptop(k, { draw: (g, w, h) => ART2D.branchphoto(g, w, h) })); k.at(176, TBL, 44, 20, () => F.pens(k, {}), .8);
    [82, 112, 142, 172, 206].forEach((x, i) => k.put("chair", x, 57, { ry: 180 + [4, -5, 3, -3, 6][i], c: C3("#5f7590", "#6a7f98", "#4a5e76") })); k.put("cooler", 255, 62, { ry: -20 }); k.put("plant", 14, 66, { kind: "snake", pot: "#d9dde0" });
    ceil(k, 80, 44, .8, "#fff8ea"); ceil(k, 196, 44, .8, "#fff8ea");
    return { ...(ph ? { ...HAZE, dayL: { key: "#e6ebf2", k: .62, sky: "#dde5ee", land: "#8f939c", h: .84, env: .7 } } : { ...HAZE, dayL: { key: "#fff0d8", k: .74, sky: "#e6ebf2", land: "#a39a90", h: .82, env: .72 } }),
      stand: { o25_photo: [96, 74], o25_board: [244, 72], d25_window: [66, 70] }, poses: [{ at: [38, 94], act: "read", x: 36, z: 60 }],
      // 開場的大圖：主角站在投影幕旁邊看那張照片，小吳在投影機後面
      people: o => TITLE(o) ? [actor("_you", 90, 58 + 13, { head: 128, turn: -12 }), actor("wu", 180, 58 + 12, { head: -96, turn: 22 })] : [], shot: (ppl, o) => TITLE(o) ? { x: 134, y: 58 + 26, w: 196, pitch: 14, up: 28 } : null };
  });

  /* =========================================================
     法醫中心二樓的教學室：標本櫃、黑板上的頭骨和一條斜線、牆上一排研習班的合照、老錢的桌子
     ========================================================= */
  const NOTES25 = [(g, w, h) => { R(g, 0, 0, w, h, "#fbf3dc"); T(g, "2011/3/18", w * .08, h * .11, h * .09, "#2f3f78", { a: "left", b: 800 }); const x = w * .5, y = h * .46, u = h * .16; g.strokeStyle = "#3a4470"; g.lineWidth = h * .014; g.beginPath(); g.ellipse(x, y, u, u * 1.05, 0, 0, Math.PI * 2); g.stroke(); S2.forEach(s => { g.beginPath(); g.ellipse(x + s * u * .36, y + u * .12, u * .2, u * .18, 0, 0, Math.PI * 2); g.stroke(); }); L(g, [[x + u * 1.9, y - u * .62], [x - u * 1.7, y + u * .42]], "#d0402e", h * .016); T(g, "15°", x + u * 1.7, y - u * .98, h * .1, "#d0402e", { b: 900 }); scrib(g, w * .08, h * .74, w * .8, 3, h * .075, "#4a5590"); },
    (g, w, h) => { R(g, 0, 0, w, h, "#fbf3dc"); scrib(g, w * .08, h * .1, w * .82, 9, h * .088, "#4a5590"); R(g, w * .06, h * .43, w * .76, h * .035, "rgba(224,90,60,.34)"); }];
  room("qianlab", "qroom", (k, ph) => {
    const WL = C3("#e6ecd9", "#e8ecdf", "#d0d6c2", "#ece8d2"), LO = C3("#93bcae", "#9dc2b4", "#77a294", "#b2d2c2"), BS = C3("#4f7f76", "#5a877e", "#3f665f"), FLR = { ...C3("#dcd8c4", "#dedaca", "#c6c1ab", "#e8dfc6"), block: "=#e4decc" };
    k.room({ h: 60, wall: { c: WL, base: BS, crown: "#ffffff", dado: { h: 15, c: LO, kind: "tile", rail: BS } }, floor: { kind: "tile", c: FLR, c2: "=" + sh(k.c(FLR), -.05), size: 18, vary: .03 }, lip: BS, ...pale(k, "#f4eed2", "#bfdccc", { h: 15, kind: "tile", rail: BS }), ways: [{ side: "L", at: [46, 80], H: 45, kind: "panel", c: C3("#c99e70", "#cda87c", "#a67e54"), frame: "#6a5a48", beyond: "#cfd8d0" }] });
    // 標本櫃：最上層最前面那一瓶是乾的
    k.put("specimencab", 32, 8, {}); k.mark("o25_jar", 26.4, 48, 16);
    // 黑板、合照
    k.put("greenboard", 128, 1, { y: 13, w: 84, h: 36, draw: ART2D.skullboard }); k.mark("d25_board", 126, 33, 4); [[197, "2009"], [219, "2010"], [241, "2011", 1]].forEach(([x, y, sad]) => k.put("frame", x, 1, { y: 31, w: 19.6, h: 15.4, m: 1, c: "#a97a50", draw: ART2D.classphoto(y, sad) })); k.mark("o25_cert", 241, 47, 3);
    // 老錢的桌子：原始筆記本、插著金屬棒的頭骨、洗不掉茶垢的杯子、檯燈
    k.put("desk", 177, 36, { w: 74, d: 20, h: Y1, c: C3("#c08a5c", "#c4946a", "#9c6e46") }); k.put("chair", 176, 20, { c: C3("#5f8f84", "#6a988e", "#4a746a") }); k.at(159, Y1, 38, -6, () => F.ledger(k, { w: 17, d: 11.6, c: "#6a4a34", l: NOTES25[0], r: NOTES25[1] })); k.mark("doc25_notes", 158, Y1 + 8, 40); k.at(190, Y1, 35, -8, () => F.skullrod(k, {}), .92); k.mark("o25_skull", 188, Y1 + 14, 41);
    k.at(207.6, Y1, 39, 24, () => F.cup(k, { c: "#dfe7e0", fill: "#a8743c" })); k.mark("d25_cup", 209, Y1 + 9, 41); k.at(146, Y1, 30, 24, () => F.deskLamp(k, { c: "#4f7f76" }), .82); k.at(173, Y1, 31, 6, () => F.books(k, {}), .62);
    // 學生的桌椅、骨骼模型、水槽旁邊的洗手台
    [72, 94, 116].forEach((x, i) => { k.put("schooldesk", x, 52, {}); k.put("chair", x + [0, 1, -1][i], 65, { ry: 180 + [3, -6, 4][i], c: C3("#8fb7a8", "#99beb0", "#719a8b") }); }); k.put("bonestand", 247, 60, { ry: -24 }); k.put("plant", 262, 10, { kind: "rubber", pot: "#e8dcc6", size: .9 });
    ceil(k, 78, 42, .8, "#fff8ea"); ceil(k, 196, 44, .8, "#fff8ea");
    return { ...SKY3.inside(ph ? "rain" : "day"), stand: { o25_jar: [49, 82], doc25_notes: [131, 98], o25_skull: [224, 98], d25_cup: [224, 106], d25_board: [104, 92], o25_cert: [240, 88] }, poses: [{ at: [176, 80], x: 176, z: 22 + sitz(k), head: 6 }] };
  });

  /* =========================================================
     舅媽家的客廳：牆上的獎狀、神明桌上穿制服的照片和一杯熱茶、鐵窗上的風鈴、塌了一格的沙發
     ========================================================= */
  const OLDTV = (g, w, h) => { grad(g, 0, 0, w, h, ["#3b4454", "#262c38"]); P(g, [[w * .1, 0], [w * .34, 0], [w * .12, h], [-w * .12, h]], "rgba(255,255,255,.12)"); };
  room("aunt", "ahome", (k, ph) => {
    const WL = C3("#f8e8c8", "#f6e6cc", "#e6d2ac", "#fbe8c2"), LO = C3("#cfe0c4", "#d2e2ca", "#aec4a4", "#d8e6c6"), WD = C3("#c08a5e", "#c4946a", "#9a6c46"), FLR = { ...C3("#e6d6bc", "#e6d8c2", "#cfbd9e", "#efdcb8"), block: "=#ead9ba" };
    k.room({ h: 60, wall: { c: WL, base: WD, crown: "#fffaf0", dado: { h: 15, c: LO, kind: "paint", rail: WD } }, floor: { kind: "terrazzo", c: FLR, vary: .04 }, lip: WD, ...pale(k, "#fff0cc", "#d2e6c0", { h: 15, kind: "paint", rail: WD }), gap: [[94, 146]],
      win: [{ x: 145, y: 17, w: 50, h: 32, view: SKY3.win(ph ? "rain" : "day", "street"), frame: "#c9b08a", nx: 2, bars: 1, curtain: "#f0b48a", open: .88 }] });
    // 牆上的獎狀，角上塞著一張小照片（右手單手舉槍）
    k.put("frame", 32, 1, { y: 25, w: 29, h: 21, m: 1.2, c: "#a97a50", draw: ART2D.shootaward }); k.pic(42.4, 24, 4, 10, 8.4, ART2D.rangephoto, { rz: -5, k: 22 }); k.mark("o25_award", 32, 41, 4);
    // 神明桌
    k.put("homealtar", 82, 0, { w: 66, draw: ART2D.shenphoto }); k.mark("o25_altar", 99, 45, 9);
    // 鐵窗上的風鈴（小時候做的）、掛鐘、月曆
    k.put("windchime", 153, 5.6, { y: 47 }); k.mark("d25_window2", 141, 39, 5); k.put("wallClock", 222, 1, { y: 45, r: 5.4, c: "#8a5a3a" }); k.put("calendar", 195, 1, { y: 33, w: 15, h: 20, draw: ART2D.calendar({ m: "1 月", first: 5, days: 31, c: "#d8583e" }) });
    // 塌了一格的沙發、茶几：存摺、眼鏡、一盤橘子
    k.put("sagsofa", 211, 14, {}); k.mark("d25_sofa", 193, 22, 20); k.put("coffee", 211, 46, { c: WD }); k.at(201, 13, 47, -8, () => F.postbook(k, {}), 1.15); k.mark("o25_passbook", 201, 21, 48); k.at(214, 13, 51, 14, () => F.glasses(k, { c: "#8a4a5e" })); k.at(224, 13, 44, 0, () => F.bowl(k, { r: 5, fruit: ["#ff9a3a", "#ffa94a", "#ff8a2e"] })); k.at(212, 13, 41, 30, () => F.cup(k, { c: "#e8f0e6", fill: "#b9823f" }), .9);
    k.put("rug", 211, 46, { w: 82, d: 44, c: C3("#d98a72", "#dc957e", "#b86c56"), kind: "border" });
    // 角落的紙箱（收了很多年）
    k.put("keepbox", 31, 60, { ry: 8, open: opened(k, "o25_box", "rummage", 58, 60) }); k.mark("o25_box", 31, 24, 60);
    // 老電視、門口的鞋子、一盆黃金葛
    k.at(240, 0, 64, -58, () => { F.cabinet(k, { w: 36, d: 17, h: 12, c: WD, rows: [[1, 2, "d"]] }); k.at(0, 12, 0, 0, () => F.crttv(k, { w: 29, h: 21, d: 16, draw: OLDTV })); }); k.put("plant", 162, 8, { kind: "leaf", size: .9, pot: "#e7d3b4", seed: 4 }); doormat(k, 120, 76, 40, 11, C3("#b98a6a", "#bd9478", "#96684c")); [[92, 73, 0], [150, 74, 1]].forEach(([x, z, i]) => k.at(x, 0, z, i ? 176 : 184, () => F.slippers(k, { c: i ? "#7fb0c8" : "#e59aae" })));
    k.put("cabinet", 12, 10, { w: 18, d: 14, h: 15, c: WD, rows: [[1, 1, "d"]] }); k.at(12, 15, 10, 0, () => F.vase(k, { h: 8, c: "=#c9d8e2", f: ["#ffffff", "#f7d774"] }));
    ceil(k, 128, 44, .95, "#fff0d2");
    return { ...SKY3.inside(ph ? "rain" : "day"), stand: { o25_award: [32, 98], o25_passbook: [175, 104], d25_window2: [144, 92], d25_sofa: [162, 76] }, poses: [{ at: [228, 80], x: 227, z: 23, up: k.v(4.4, 2.4), head: -16 }, { at: [92, 94], act: "idle", x: 114, z: 23, as: k.id === "paper" ? "idle" : "reach", head: -128, turn: 30 }] };
  });

  /* =========================================================
     彈道室：比對顯微鏡和它的螢幕、從 1998 年開始的試射彈頭抽屜、槍櫃、長長的試射水槽
     ========================================================= */
  // 彈頭送驗以後，螢幕左右兩邊的刮痕接得起來
  const matched = () => typeof S !== "undefined" && !!S && !!S.labq && S.labq.test25_ballistic !== undefined;
  room("lab", "blab", (k, ph) => {
    const WL = C3("#e3edf0", "#e6eff0", "#ccd8dc", "#ece9d8"), LO = C3("#8fbcc9", "#9ac3cf", "#6f9dab", "#b4d2d8"), BS = C3("#47748a", "#527f94", "#385f72"), FLR = { ...C3("#c9d4d8", "#ced8da", "#b0bcc2", "#d9d8cc"), block: "=#d3dcdf" };
    k.room({ h: 60, wall: { c: WL, base: BS, crown: "#ffffff", dado: { h: 15, c: LO, kind: "tile", rail: BS } }, floor: { kind: "tile", c: FLR, c2: "=" + sh(k.c(FLR), -.045), size: 18, vary: .02 }, lip: BS, ...pale(k, "#f1ecda", "#c2dcdc", { h: 15, kind: "tile", rail: BS }), gap: [[36, 88]] });
    // 工作台：比對顯微鏡、螢幕、鍵盤、一盒一盒的檢體
    k.put("counter", 62, 26, { w: 94, d: 20, h: Y1, cab: C3("#9fc4d2", "#a8cad6", "#7fa6b6"), c: "#f6fafb", faces: 4 }); k.at(38, Y1, 25, 0, () => F.compscope(k, {})); k.mark("o25_scope", 38, Y1 + 32, 28); k.at(79, Y1, 21, -6, () => F.monitor(k, { w: 27, h: 18, draw: ART2D.striae(matched()) })); k.at(79, Y1, 32, 0, () => F.keyboard(k, {})); k.at(100, Y1, 27, 8, () => { k.use("plain"); k.box(0, 0, 0, 13, 2.2, 10, "=#f4f6f7", { r: .5 }); for (let i = 0; i < 6; i++) k.ball(-4 + (i % 3) * 4, 2.4, -2.2 + (i / 3 | 0) * 4.4, 1.1, .9, 1.1, i === 1 ? "=#9aa0a6" : "=#d9a04a", { a: 12, b: 9 }); });
    // 「射擊時請戴耳罩」、掛耳罩的桿子
    k.pic(26, 45, 1.4, 38, 11, ART2D.earsign, { k: 18 }); k.put("earmuffs", 112, 1, { y: 41, w: 34 });
    // 槍櫃、一格一格的試射彈頭、試射水槽
    k.put("gunsafe", 152, 8, {}); k.put("bulletcab", 217, 8, { h: 46, open: opened(k, "d25_shelf", "look", 176, 24) }); k.mark("d25_shelf", 217, 51, 16); k.put("shoottank", 184, 62, {}); k.put("bin", 124, 12, { c: "#6f8a96" }); k.put("plant", 262, 24, { kind: "snake", pot: "#dfe7ea" });
    k.put("chair", 78, 47, { ry: 180, c: C3("#4f7f9a", "#5a8aa4", "#3f6a82") });
    ceil(k, 72, 44, .85, "#f6fbff"); ceil(k, 196, 40, .85, "#f6fbff");
    return { ...SKY3.inside("cloudy"), stand: { o25_scope: [57, 104], d25_shelf: [176, 82] }, poses: [{ at: [76, 108], act: "type", x: 78, z: 47 - sitz(k), up: k.v(2, .6), head: 180 }] };
  }, () => matched() ? "M" : "");

  /* =========================================================
     港濱路的林記釣具行：一整面牆的釣竿、架上的老收音機和浮標、櫃台、窗外的路口。後面幾集還會再來：
     CG3.tackle(k, { kind: "day"|"rain"|"night"…, drawer(t, o) 抽屜拉開多少（0…1）, tide 牆上那一張潮汐表 })
     ========================================================= */
  CG3.tackle = (k, q) => {
    const { kind = "day", drawer, cz = 31, till, top, inside } = q || {}, RC = k.id === "comic" ? "=#a88468" : "=#8a6448", outdoor = (q && q.back) || {}, exit = (k.R && k.R.exits || []).some(e => e.r[0] > k.w - 12), dark = kind === "night" || kind === "storm", wet = kind === "rain" || kind === "storm", SEA = { rain: "#5d8399", storm: "#2c4258", night: "#1f3558", dusk: "#8a6f8a", cloudy: "#6f9ab0" }[kind], SKYC = { rain: ["#8fa3b5", "#c5d0d8"], storm: ["#2b3a52", "#51637c"], night: ["#16203f", "#33466f"], dusk: ["#f39a6a", "#ffd9a0"], cloudy: ["#b4c6d4", "#dfe7ec"] }[kind];
    const WL = C3("#cfe0e4", "#d4e3e6", "#b2c7ce", "#e2e4d6"), WD = C3("#b98a62", "#bd936e", "#93694a"), BS = C3("#4f6f86", "#5a7a90", "#3f5a6e"), FLR = { ...C3("#d3b68e", "#d5bb98", "#b4946c", "#dcbf92"), block: "=#d9bd94" };
    const VIEW = ART2D.crossroad(SEA, SKYC), drops = (g, w, h) => { VIEW(g, w, h); if (wet){ const r = K.rng(8); for (let i = 0; i < 90; i++){ const x = r() * w, y = r() * h; L(g, [[x, y], [x - h * .026, y + h * .12]], "rgba(232,242,255,.7)", h * .011); } } if (dark){ R(g, 0, 0, w, h, "rgba(18,26,58,.42)"); } };
    k.room({ h: 60, wall: { c: WL, pat: "board", pc: "=" + sh(k.c(WL), .09), base: BS, crown: "#ffffff" }, floor: { kind: "plank", c: FLR, vary: .05 }, lip: BS, ...pale(k, "#ece9d8", "#c3d6d8", { h: 1, kind: "paint" }), gap: [[104, 156]], win: [{ x: 170, y: 14, w: 60, h: 34, deep: 1, view: drops, frame: "#f2efe4", nx: 3 }], ways: [{ side: "L", at: [12, 40], H: 45, kind: "hole" }, ...(exit ? [] : [{ side: "R", at: [0, 26], H: 43, kind: "panel", c: RC, frame: "#7d6247", hinge: "l", deep: 3, ...((q && q.way) || {}) }])], ...(exit ? { doors: { lot: { kind: "panel", c: RC, frame: "#7d6247", hinge: "l", ...outdoor } } } : {}) });
    // 最左邊的牆角：很窄的樓梯，通到樓上他住的地方；樓梯口有一道鎖著的柵門
    k.zone("L", () => { const st = k.c(WD); frameway(k, -40, -12, 45, k.c(WD, -.1)); k.use("wood"); for (let i = 0; i < 6; i++) k.box(-26, 0, -5 - i * 4.6, 27, 4.6 * (i + 1), 4.6, i % 2 ? st : sh(st, .06), { r: .3, seg: 1 }); k.use("wall"); k.box(-26, 0, -33, 32, 34, 1.4, sh(k.c(WL), -.34), { r: 0, seg: 1 }); [-41, -11].forEach(x => k.box(x, 0, -19, 1.6, 36, 27, sh(k.c(WL), -.28), { r: 0, seg: 1 })); k.at(-26, 0, .8, 0, () => F.stairgate36(k, { w: 26, h: 38 })); });
    k.at(195, 9, -9.4, 0, () => F.trafficlight(k, { h: 31, reach: -15 }));
    // 釣竿牆；架子上一台收音機、一排浮標
    k.put("rodwall", 35, 1, {}); k.use("wood"); k.box(97, 31, 5, 58, 2, 9, k.c(WD), { r: k.v(.9, .3) }); S2.forEach(s => k.box(97 + s * 22, 25, 3.4, 2, 6, 5, k.c(WD, -.12), { r: .4 })); k.at(80, 33, 5, 0, () => F.woodradio(k, {})); k.at(109, 33, 5, 0, () => F.bobbers(k, {}));
    // 潮汐表、掛著的假餌、撈網、水桶
    k.put("poster", 226, 2.4, { y: 24, w: 26, h: 30, draw: (q && q.tide) || ART2D.tidetable }); k.at(11, 0, 66, 68, () => F.landnet(k, {})); k.put("bucket", 33, 62, { c: C3("#5fa8d0", "#6cb0d4", "#4588ac") }); k.put("bucket", 38, 71, { c: C3("#f2b84a", "#f0bc5c", "#d49a2e"), flip: 1 });
    // 櫃台：收銀機、釣線、一杯茶
    k.put("tacklecounter", 115, cz, { w: 90, ...(drawer ? { open: drawer } : {}), inside }); k.at(148, 23, cz, -10, () => till ? till(k) : F.till(k, { c: "#d8dde2" }), .9); k.at(82, 23, cz, 0, () => F.linespools(k, {})); if (top) k.at(115, 23, cz, 0, () => top(k)); else k.at(98, 23, 33, 0, () => F.cup(k, { c: "#e8efe8", fill: "#a8743c" }), .9); if (!top) k.at(121, 23, 31, 4, () => { k.use("plain"); k.box(0, 0, 0, 17, 1.2, 9.4, "=#3f7fb4", { r: .5 }); [["#ff6a5a", -5], ["#ffd24a", -1.6], ["#7fd0a0", 1.8], ["#ff9fc0", 5.2]].forEach(([c, x], i) => { k.ball(x, 2, -1 + i % 2 * 2, 1.3, .9, 2.4, "=" + c, { a: 12, b: 9 }); k.ball(x, 2.5, 1 + i % 2 * 2, .34, .34, .34, "=#1e2430", { a: 6, b: 5 }); }); });
    // 冰餌櫃、門口的地墊
    k.put("baitfreezer", 226, (q && q.fz) || 44, {}); doormat(k, 130, 77, 42, 10, C3("#4f7f94", "#5a8a9e", "#3f6678")); if (!q || q.stool !== 0) k.at(200, 0, 72, 24, () => F.stool(k, { c: "#e8a24a" }));
    ceil(k, 78, 46, .85, "#fff2d8"); ceil(k, 184, 46, .85, "#fff2d8");
    return dark ? SKY3.lit("night", "warm") : SKY3.inside(kind);
  };
  room("tackle", "shop", (k, ph) => {
    const lights = CG3.tackle(k, { kind: ph ? "rain" : "day", drawer: opened(k, "doc25_lin", "rummage", 138, 52) });
    k.mark("doc25_lin", 115, 15, 41); k.mark("o25_rods", 18, 34, 9); k.mark("o25_cross", 163, 32, 3); k.mark("o25_bait", 226, 34, 50); k.mark("d25_radio", 80, 47, 8); k.mark("d25_floats", 100, 49, 8);
    return { ...lights, stand: { doc25_lin: [138, 110], o25_rods: [33, 86], o25_cross: [132, 72], d25_radio: [94, 72], d25_floats: [94, 72] }, poses: [{ at: [182, 64], act: "idle", x: 207, z: 14, head: -150, turn: 40 }] };
  });

  /* =========================================================
     舊分局門口（現在是社區圖書館）：三級台階、門邊高一截的門檻、騎樓的柱子、「歷史建築」的牌子、掛著乾蒴果的欒樹
     - o.old＝2011 年（木頭大門、「澄港分局」的招牌）；o.night 晚上、o.wet 台階是濕的、o.bucket 一桶水；o.rain===false 沒有下雨
     - 拉過紅線以後：四個腳印的位置貼了膠帶，雷射從門檻上斜斜拉到花桿的頂端（15°）
     ========================================================= */
  const FLIGHT = [[92, 220, 41, 3.3], [99, 213, 34, 6.7], [106, 206, 27, 10], [118, 186, 10, 14.6]];      // 由下往上：左、右、前緣、多高
  const rise = (x, z) => z > 73 ? -2.2 : FLIGHT.reduce((h, [a, b, q, y]) => x > a && x < b && z < q ? y : h, 0);
  const GUN = [138, 60.6, 5], HEAD = [175, 51, 17];                                                       // 紅線的兩頭：第四個人的手、舅舅的頭
  const STONE = C3("#e9dfc8", "#ebe2cd", "#d3c8ae", "#f1e4c6"), LOWS = C3("#c9b997", "#ccbd9e", "#ab9b7b", "#d4c096"), TRIM = C3("#f7f0de", "#f8f2e2", "#e4dac2", "#fbf2da"), STEPC = C3("#d8cfbd", "#dad2c2", "#c0b6a2", "#e0d5bd"), OAK = C3("#a8703f", "#ad774a", "#84532d", "#b27a42");
  const SIGN25 = old => (g, w, h) => { R(g, 0, 0, w, h, old ? "#f7f3e6" : "#fffaf0"); g.strokeStyle = old ? "#2f4470" : "#2f8a72"; g.lineWidth = h * .06; g.strokeRect(h * .1, h * .1, w - h * .2, h - h * .2); T(g, old ? "澄　港　分　局" : "社　區　圖　書　館", w / 2, h * .54, h * .56, old ? "#2a3a62" : "#1f6a58", { b: 900 }); };
  // 誰站在哪裡（在舊座標裡 y＝z + 66）：督察組來帶人那一場、最後推理
  const ZHOU = o => !o.walk && !o.clip && (o.cast || []).some(c => c.id === "zhou"), LAST = o => !o.walk && !o.clip && (o.people || o.cast || []).some(c => c.id === "qian"), UMB = (c, L) => CLIP3.pose("stand+umb19@umb19/" + c, L), SHUT = L => CLIP3.pose("stand+none@umbrella/#23262e", L);
  const TAKEN = (p, o) => { const n = o.line || 0, talk = p.act === "talk"; if (p.id === "_you") return n > 13 ? { x: 128, y: 66 + 36, head: 66 } : { x: 124, y: 66 + 24, head: 74, turn: 14 };
    if (p.id === "zhou") return { x: 170, y: 66 + 19, head: n > 4 && n < 7 ? -60 : 58, turn: n > 4 && n < 7 ? 20 : -16, mood: n ? "sad" : "plain", ...(n === 3 ? { ...CLIP3.pose("stand+wrist", p.L), head: 20, nod: 14 } : {}) };
    return n ? { x: 208, y: 66 + 30, head: n > 7 ? -70 : -62, turn: 22, ...SHUT(p.L), talking: talk } : { x: 226, y: 66 + 56, head: -72, turn: 26, ...UMB("#23262e", p.L) }; };
  const PLACES = { li: { x: 95, z: 35, head: 44, turn: -14, pose: "stand+write@pen" }, qian: { x: 124, z: 39, head: 30 }, _you: { x: 156, z: 35, head: 12 }, aunt: { x: 180, z: 16, head: -30 } };
  room("oldsite", "site", (k, ph) => {
    const q = k.o, C = q.clip, old = !!q.old, dark = !!q.night, wet = !old || !!q.wet, rain = !old && q.rain !== false, kind = dark ? "night" : old ? "dusk" : rain ? "rain" : "cloudy", done = !old && (!!q.recon || got("o25_recon")), PAVE = C3("#cdbfae", "#cfc3b4", "#ab9e8e", "#d6c6ae"), ROAD = C3("#7f8590", "#878c96", "#656a75", "#8b8a88");
    k.outdoor({ h: 76, z0: -8, far: SKY3.far(kind, "harbor"), fz: -130, fy: 0, fh: 190, out: 130 });
    k.floor({ kind: "paving", c: PAVE, x0: -110, x1: k.w + 110, z0: 0, z1: 71, size: 17, vary: .06, slab: 0 }); k.floor({ kind: "asphalt", c: ROAD, x0: -110, x1: k.w + 110, z0: 73, z1: 230, y: -2.2, slab: 0 }); k.use("stone"); k.box(k.w / 2, -2.4, 72, k.w + 220, 2.8, 3, k.c(PAVE, -.1), { r: .5, seg: 1 }); k.use("plain"); for (let i = 0; i < 9; i++) k.box(-90 + i * 60, -2.2, 132, 34, .24, 3, "=#f2efe2", { r: 0, seg: 1 });
    // 磨石子的門面：兩邊的窗、大門；過場的時候看得到二樓那扇舊木窗和門廊的屋頂
    const WIN = [[8, 48], [246, 288]], face = { c: STONE, pat: "tile", pw: 34, py: 15, pc: "=" + sh(k.c(STONE), -.05) };
    k.wallRun({ a: -110, b: k.w + 110, h: 74, ...face, base: LOWS, crown: TRIM, dado: { h: 13, c: LOWS, kind: "stone", rail: TRIM }, open: [[126, 178, 0, 57.2], ...WIN.map(([a, b]) => [a, b, 21, 48])] });
    WIN.forEach(([a, b]) => k.window3({ x: (a + b) / 2, y: 21, w: b - a, h: 27, view: old ? (g, w, h) => { grad(g, 0, 0, w, h, dark ? ["#2c3350", "#202640"] : ["#5a5a62", "#44444e"]); for (let i = 0; i < 9; i++) R(g, 0, h * i / 9, w, h * .05, "rgba(255,255,255,.12)"); } : (g, w, h) => { grad(g, 0, 0, w, h, ["#ffeec4", "#f6cf94"]); for (let r = 0; r < 2; r++){ R(g, 0, h * (.42 + r * .3), w, h * .03, "#b07a4a"); for (let i = 0; i < 13; i++) R(g, w * (i + .1) / 13, h * (.22 + r * .3) + (i * 5 % 3) * h * .015, w * .055, h * .2 - (i * 5 % 3) * h * .015, ["#e2574a", "#4a90d0", "#f2b93a", "#5fae72", "#b78ae0"][(i * 3 + r) % 5]); } }, frame: old ? OAK : TRIM, nx: 2, bars: old }));
    k.tall(() => { k.at(0, 74, 0, 0, () => { k.wallRun({ a: -110, b: k.w + 110, h: 62, ...face, base: 0, crown: TRIM, open: [[36, 84, 14, 44], [196, 244, 14, 44]] }); [60, 220].forEach(x => k.window3({ x, y: 14, w: 48, h: 30, view: (g, w, h) => { grad(g, 0, 0, w, h, dark ? (x > 100 ? ["#ffe6a8", "#f0bd6c"] : ["#262d4a", "#1c2238"]) : ["#a8b9c8", "#d8e0e4"]); }, frame: OAK, nx: 3 })); });
      k.use("stone"); k.box(156, 65, 16, 182, 9, 42, k.c(TRIM), { r: k.v(1.6, .6) }); k.box(156, 63.4, 16, 172, 1.8, 36, k.c(STONE, -.08), { r: .3, seg: 1 }); k.use("wood"); k.box(156, 75, 34, 92, 14, 2, k.c(old ? "=#6a4a34" : "=#2f8a72"), { r: .6 }); k.pic(156, 76, 35.2, 89, 12, SIGN25(old), { k: 14 }); });
    k.use("wood"); k.box(152, 60.4, 1.2, 82, 11.6, 2, k.c(old ? "=#6a4a34" : "=#2f8a72"), { r: k.v(1, .4) }); k.pic(152, 61.2, 2.4, 79.6, 10, SIGN25(old), { k: 14, lit: dark }); if (old) k.at(204, 47, 1, 0, () => F.policebadge(k, { r: 6.4 }));
    // 三級台階、門檻、台階邊上那一條；磚縫裡的枯葉
    k.use("stone"); FLIGHT.forEach(([a, b, z, y], i) => { const y0 = i ? FLIGHT[i - 1][3] : 0; k.box((a + b) / 2, y0 - .1, z / 2 - 1, b - a, y - y0 + .1, z + 2, k.c(STEPC, [-.05, 0, .05, .1][i] - (wet ? .04 : 0)), { r: .5 }); k.box((a + b) / 2, y0 + .1, z + .1, b - a - 1, y - y0 - 1, .5, k.c(LOWS, -.16), { r: .1, seg: 1 }); k.box((a + b) / 2, y - .2, z - 1.6, b - a - 2, .5, 1.1, k.c(LOWS, -.14), { r: .1, seg: 1 }); });
    const r0 = K.rng(12); k.use("noline"); for (let i = 0; i < 110; i++){ const x = 60 + r0() * 190, z = 4 + r0() * 40; k.box(x, rise(x, z) + .05, z, .7 + r0() * .9, .5, .7, k.c(STONE, r0() * .3 - .3), { r: .1, seg: 1 }); }
    const LEAF = [{ toy: "=#b9784a", _: "=#9a6238" }, { toy: "=#cf9a5c", _: "=#b58248" }, { toy: "=#9a5a3c", _: "=#7f4a30" }].map(c => k.c(c)), leaf = (x, z, i) => k.tilt(x, rise(x, z) + .5, z, i * 47, 8, 6, () => k.box(0, 0, 0, 3.4, .3, 1.7, LEAF[i % 3], { r: .15, seg: 1 })); for (let i = 0; i < 46; i++){ const u = r0(), x = i < 26 ? 90 + u * 134 : 6 + u * 90, z = i < 26 ? [41.8, 35, 28, 11][i % 4] + r0() * 1.8 : 34 + r0() * 34; leaf(x, z, i); }
    // 騎樓的兩根柱子：左邊那一根，肩膀的高度有一塊補過的新漆
    [82, 230].forEach(x => { k.use("stone"); k.box(x, 0, 25, 18, 5, 18, k.c(LOWS), { r: .8 }); k.box(x, 4.6, 25, 14, 56, 14, k.c(TRIM, -.03), { r: k.v(1.6, .8) }); k.box(x, 59.6, 25, 18, 4.6, 18, k.c(LOWS, .1), { r: .8 }); }); if (!old){ k.use("plain"); k.plate(82, 33, 32.05, [[-4.6, -3.4], [-1, -4.6], [4, -3.8], [5, .6], [3.4, 4.4], [-2.6, 4.8], [-5.2, 1]], .22, "=#fffdf6", { smooth: .5, bev: 0 }); }
    if (!C || !old) k.mark("d25_pillar", 82, 33, 34);
    // 大門：當年是兩片木門，現在是自動門，門裡一排小朋友在看繪本
    k.at(0, 14.6, 0, 0, () => old ? k.doubleDoor(127, 177, 42, { c: OAK, frame: "=#6a4a34", beyond: "#ffdf9e", deep: 20 }, "read") : k.autoDoor(127, 177, 42, { c: "=#e8edf0", frame: "=#cdd6da", view: ART2D.kidsreading, deep: 16, mark: "=#5fc0a4" }, "read")); k.mark("d25_door", 143, 47, 2);
    if (!old){ k.put("heritage", 199, .9, { y: 31 }); k.mark("o25_plaque", 199, 48, 3); k.at(200, 10, 6.4, -10, () => F.whiteposy(k, { wet: 1 }), .9); k.put("bookdrop", 286, 40, { ry: -14, s: .86 }); k.put("umbrellas", 252, 22, {}); }
    else { k.at(199, 28, .8, 0, () => { k.use("wood"); k.box(0, 0, 0, 24, 17, 1.2, OAK, { r: .5 }); k.pic(0, 1, .7, 22, 15, (g, w, h) => { R(g, 0, 0, w, h, "#5a7a62"); [[.06, .1, .26, .5], [.38, .16, .24, .6], [.68, .08, .26, .42], [.1, .68, .22, .24], [.7, .58, .22, .32]].forEach(([x, y, a, b], i) => { R(g, w * x, h * y, w * a, h * b, ["#fffdf4", "#fdf0c8", "#ffffff"][i % 3]); scrib(g, w * (x + .02), h * (y + .08), w * (a - .05), 3, h * .08, "#8a8f9c"); }); }); }); k.put("flowerbed", 264, 12, { w: 34, d: 11, h: 9, f: ["#ffffff", "#ffd86a"] }); }
    // 欒樹：枝頭一串一串乾掉的蒴果
    k.at(40, 0, 50, 0, () => F.capsuletree(k, { h: 92, r: 27, litter: 18 })); k.mark("o25_tree", 45, 34, 54);
    k.mark("o25_steps", 150, 8, 38); k.mark("o25_recon", 170, 26, 15);
    if (wet) (old ? [[150, 50, 34, 8], [182, 60, 22, 6]] : [[122, 56, 40, 10], [214, 62, 34, 9], [20, 64, 28, 8], [276, 60, 30, 9]]).forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: dark ? "=#8c9cc8" : "=#9fb4c4" }));
    if (old && q.wet){ k.use("plain"); [[150, 41, 60, 3.4], [160, 34, 50, 6.8], [168, 27, 44, 10.1]].forEach(([x, z, w, y]) => k.pic(x, y + .12, z - 3.6, w, 6.4, cut((g, a, b) => { g.save(); g.scale(1, b / a); O(g, a / 2, a / 2, a * .48, "rgba(120,150,200,.34)", a * .48); g.restore(); }), { lay: 1, cut: 1, air: true })); }
    if (q.bucket) k.at(136, 6.7, 31, 0, () => F.bucket(k, { c: "=#4f86b8", fill: "=#a9c4d8" }));
    // 拉過紅線：四個腳的位置、門檻上的雷射、花桿
    if (done){ k.use("plain"); [[175, 17, "=#ff4a3a"], [138, 5, "=#ffd23a"], [196, 30, "=#5fc0ff"], [114, 37, "=#8fe07a"]].forEach(([x, z, c]) => [45, -45].forEach(a => k.tilt(x, rise(x, z) + .1, z, a, 0, 0, () => k.box(0, 0, 0, 9, .24, 1.8, c, { r: 0, seg: 1 })))); k.at(GUN[0], 14.6, GUN[2], 0, () => F.laserpod(k, { h: 46, turn: 72, dip: 13 })); for (let i = 0; i < 8; i++) k.box(HEAD[0], 10 + i * 5.1, HEAD[2], 1.7, 5.1, 1.7, i % 2 ? "=#ffffff" : "=#e2453a", { r: .3, seg: 1 }); k.ball(HEAD[0], HEAD[1], HEAD[2], 1.7, 1.7, 1.7, "=#ffd23a", { a: 14, b: 10 }); k.use("noline"); k.rod(GUN, HEAD, .42, "=#ff3a2a", { mat: "glow" }); }
    if (rain) k.rain(2, { x0: -90, x1: k.w + 90, z0: 44, z1: 150, h: 128, y: 0 });
    if (dark || old) k.light(152, 60, 22, { c: "#ffd79a", k: dark ? .95 : .4, s: 46, a: .3, gc: "#ffcf8a", dz: 0 }); if (dark){ k.use("metal"); k.box(152, 57.6, 3, 9, 3, 6, "=#4a5264", { r: .6 }); k.ball(152, 56.6, 4, 3.4, 2, 2.6, "=#fff0c0", { a: 14, b: 9, mat: "glow" }); }
    // 督察組的公務車停在路邊；最後一句開走
    if (ZHOU(q)){ const car = k.part(282, -2.2, 92, () => k.at(0, 0, 0, 0, () => F.car(k, { c: "#23262e", kind: "sedan", plate: "BKJ-0317" }), 1.5)); let gone = 0, last = 0; k.tick((t, o) => { gone = o.line > 13 ? gone + Math.min(.1, Math.max(0, t - last)) : 0; last = t; car.position.x = gone * gone * 60; }); }
    return { ...SKY3.light(kind), view: 250, edge: k.d + 30, tags: { read: [152, 36, 8] }, ground: rise, stand: { o25_steps: [128, 117], o25_plaque: [186, 98], d25_pillar: [60, 96], d25_door: [124, 81], o25_recon: [138, 106] },
      poses: C ? [] : [{ at: [108, 78], act: "write", x: 62, z: 11, head: 58 }, { at: [120, 100], act: "hold", x: 207, z: 48, as: "kneel", head: -112, turn: 26 }, { at: [140, 80], act: "kneel", x: 122, z: 18, head: 66, turn: 14 }],
      absent: (p, o) => ZHOU(o) && o.line > 13 && p.id !== "_you", dress: (p, o) => { if (ZHOU(o)) return TAKEN(p, o); const s = LAST(o) && PLACES[p.id]; if (!s) return null; const { z, pose, ...at } = s, busy = /point|cry|clasp/.test(p.act || ""); return { ...at, y: 66 + z, ...(busy ? {} : p.id === "qian" ? UMB("#4f7fb0", p.L) : pose ? CLIP3.pose(pose, p.L) : {}), talking: p.act === "talk" }; },
      people: o => LAST(o) ? [actor("wu", 207, 66 + 33, { head: -30 }), actor("xu", 233, 66 + 42, { head: -40 }), actor("kui", 257, 66 + 38, { head: -48 })] : TITLE(o) && !old ? [actor("_you", 128, 66 + 60, { head: 168 }, "stand+umb19@umb19/#2f3b56")] : [],
      shot: (ppl, o) => ZHOU(o) ? { x: 176, y: 66 + 30, w: 214, pitch: 12, up: 28 } : LAST(o) ? { x: 172, y: 66 + 32, w: 236, pitch: 12, up: 30 } : TITLE(o) ? { x: 150, y: 66 + 34, w: 236, pitch: 13, up: 32 } : null
    };
  }, o => (ZHOU(o) ? "Z" : "") + (o.old ? "o" : "") + (o.night ? "n" : "") + (o.wet ? "w" : "") + (o.bucket ? "b" : "") + (o.rain === false ? "d" : "") + (o.recon || got("o25_recon") ? "r" : ""));

  /* =========================================================
     二樓的閱覽室（以前的組長室）：只有那扇木框窗是原來的；地上重新磨過，還留著一塊深色的痕跡
     ========================================================= */
  // 從窗戶往下看：門口的三級台階、右邊的門柱
  const LOOKDOWN = (g, w, h) => { grad(g, 0, 0, w, h, ["#8f9ea8", "#a9b2b4"]); R(g, 0, h * .58, w, h * .42, "#8c8f94"); R(g, 0, h * .58, w, h * .03, "#c9c4b8"); for (let i = 0; i < 9; i++) L(g, [[w * i / 8, h * .28], [w * (i / 8 * 1.1 - .05), h * .58]], "rgba(120,112,100,.5)", h * .008);
    [[.2, .06, .62, "#e4dccb"], [.17, .15, .68, "#d6ccb8"], [.14, .24, .74, "#c6bba5"]].forEach(([x, y, a, c]) => { R(g, w * x, h * y, w * a, h * .1, c); R(g, w * x, h * (y + .085), w * a, h * .018, "#a3957c"); }); RR(g, w * .74, -h * .04, w * .1, h * .3, h * .02, "#f3ead6"); R(g, w * .72, h * .22, w * .14, h * .05, "#c4b494"); O(g, w * .06, h * .5, h * .16, "rgba(150,84,52,.75)", h * .12); [[.3, .72, .1], [.66, .82, .13]].forEach(([x, y, r]) => { g.fillStyle = "rgba(190,206,218,.7)"; g.beginPath(); g.ellipse(w * x, h * y, w * r, h * .04, 0, 0, Math.PI * 2); g.fill(); });
    const q = K.rng(6); for (let i = 0; i < 70; i++){ const x = q() * w, y = q() * h; L(g, [[x, y], [x - h * .02, y + h * .11]], "rgba(232,242,255,.6)", h * .009); } };
  const PLAN2014 = LINES("#fffdf4", [["公　告", 1.4, "#2f8a72"], ["本館 2014 年整修：", 1, "#2b3350"], ["二樓地坪重新研磨、上蠟；", 1, "#2b3350"], ["原木窗保留。", 1.1, "#c8302a"]]);
  const TALES = [["#ff9a6a", "#fff2d0"], ["#6fc3e8", "#fffbe8"], ["#a6d66a", "#fff6dc"], ["#f6b3d0", "#ffffff"]], tale = (k, x, z, ry, i) => k.at(x, 12, z, ry, () => { k.use("paper"); S2.forEach(s => k.tilt(s * 3.6, .3, 0, 0, 0, s * 5, () => { k.box(0, 0, 0, 7, .7, 8.6, k.c("#fffdf4"), { r: .15, seg: 1 }); k.pic(0, .76, 0, 6.6, 8.2, (g, w, h) => { R(g, 0, 0, w, h, TALES[i][1]); O(g, w * .5, h * .42, h * .2, TALES[i][0]); O(g, w * .42, h * .38, h * .03, "#2b3350"); O(g, w * .58, h * .38, h * .03, "#2b3350"); for (let j = 0; j < 2; j++) R(g, w * .16, h * (.74 + j * .1), w * .68, h * .035, "#c9bfa8"); }, { lay: 1, k: 14 }); })); });
  room("oldsite", "read", (k, ph) => {
    const WL = C3("#fbeed2", "#f9efd8", "#ecdcb8", "#fcefcc"), LO = C3("#a9d8c4", "#b2dccb", "#8cc2ac", "#bfe2cc"), BS = C3("#4f9a84", "#5aa48e", "#3f7f6c"), WOOD = C3("#d3a06c", "#d6a677", "#b58453"), FLR = { ...C3("#e2dccb", "#e4dfd0", "#cbc4b0", "#ebe0c6"), block: "=#e6dfcb" };
    k.room({ h: 60, wall: { c: WL, base: BS, crown: "#ffffff", dado: { h: 15, c: LO, kind: "paint", rail: BS } }, floor: { kind: "terrazzo", c: FLR, vary: .03 }, lip: BS, ...pale(k, "#fff2d0", "#bfe4cc", { h: 15, kind: "paint", rail: BS }), holes: [[10, 54, 0, 47]], doors: { site: { kind: "skip" } }, win: [{ x: 224, y: 15, w: 56, h: 34, view: LOOKDOWN, frame: OAK, nx: 3, ny: 2 }] });
    // 往一樓的樓梯：又窄又陡，不鏽鋼的扶手是後來加的
    NOTE3.stairwell(k, 10, 54, { wall: WL, step: C3("#d9cfba", "#dbd2c0", "#c0b59f"), riser: C3("#b5a88f", "#b9ad96", "#978b74"), land: FLR, edge: LOWS, rail: "=#cfd8df", steel: 1 }); frameway(k, 10, 54, 47, k.c(OAK)); k.use("plain"); k.box(32, 50.4, .9, 30, 6.4, 1.2, k.c(BS), { r: .6 }); k.pic(32, 50.8, 1.6, 28, 5.6, LINES("#4f9a84", [["1F　↓　小心台階", 1, "#ffffff"]]), { k: 18 }); k.mark("o25_stairs", 32, 22, 1);
    // 公告、說故事時間的海報
    k.put("board", 86, 1, { y: 21, w: 42, h: 33, kind: "cork", c: "#7fb89f" }); k.pic(86, 36, 3.6, 36, 16.4, PLAN2014, { k: 14 }); k.pic(79, 22.6, 3.6, 20, 12, ART2D.storytime, { k: 16 }); k.pic(98.6, 22.6, 3.6, 12, 12, (g, w, h) => { R(g, 0, 0, w, h, "#ffe9a8"); T(g, "請　輕", w / 2, h * .36, h * .24, "#c8553a", { b: 900 }); T(g, "聲細語", w / 2, h * .68, h * .24, "#c8553a", { b: 900 }); }, { k: 14 }); k.mark("o25_notice", 80, 49, 5);
    // 童書區：最下面一排藍色的《小偵探》
    k.put("shelf", 147, 7, { w: 72, d: 13, h: 47, n: 3, m: WOOD, fill: (q, w, h, i) => { if (i < 2) return "books"; q.use("plain"); const n = 17; for (let j = 0; j < n; j++){ const x = -w / 2 + (j + .5) * w / n, u = h * (.8 + (j * 7 % 3) * .04), r = q.c({ toy: "=#3f8fe0", paper: "=#5a9cdc", comic: "=#3a86dc", _: "=#2f74c0" }, (j % 3) * .06 - .06); q.tilt(x, 0, 0, 0, 0, (j * 5 % 4) * 1.6 - 2.4, () => { q.box(0, 0, 0, w / n - .5, u, 9, r, { r: .3, seg: 1 }); q.box(0, u * .64, 4.55, w / n - .7, u * .2, .2, "=#ffe27a", { r: 0, seg: 1 }); }); } } }); k.mark("d25_books", 147, 18, 15);
    k.pic(147, 49, 12, 40, 7.4, cut((g, w, h) => { RR(g, 0, 0, w, h, h * .4, "#ff9a5c"); T(g, "兒　童　書　區", w / 2, h * .55, h * .62, "#ffffff", { b: 900 }); }), { cut: 1, k: 14 }); k.mark("o25_window", 224, 38, 2);
    // 矮桌上攤開的繪本、一圈小椅子；紅色那一張貼著說故事時間的貼紙
    k.put("kidtable", 128, 47, { w: 66, d: 24, h: 12, c: C3("#ffe0a0", "#ffe2aa", "#f0cb84") }); [[106, 47, 8, 0], [128, 45, -6, 1], [150, 48, 10, 2]].forEach(([x, z, r, i]) => tale(k, x, z, r, i)); k.at(72, 0, 52, 166, () => F.storychair(k, { t: ["說故事時間", "週六 10:00"] })); k.mark("d25_chair", 72, 20, 52);
    [[106, 65, 184, "#5fb0e8"], [128, 66, 176, "#ffc83d"], [152, 65, 190, "#7fcf7a"]].forEach(([x, z, r, c]) => k.at(x, 0, z, r, () => F.storychair(k, { c })));
    k.at(40, 0, 66, 0, () => F.storymat(k, { w: 52, d: 22 })); k.put("flowerbed", 252, 12, { w: 28, d: 11, h: 9, f: ["#ff9fb6", "#ffe07a", "#ffffff"] }); k.put("plant", 262, 40, { kind: "leaf", pot: "#f6e6c8", seed: 6 });
    // 地上那一塊深色的痕跡：磨過、上過蠟，還是在
    k.pic(195, .16, 48, 25, 13, cut((g, w, h) => { const q = K.rng(4); g.save(); g.scale(1, h / w); O(g, w * .5, w * .5, w * .36, "rgba(96,58,44,.42)"); for (let i = 0; i < 9; i++){ const a = i * .7; O(g, w * (.5 + Math.cos(a) * .3), w * (.5 + Math.sin(a) * .3), w * (.08 + q() * .08), "rgba(96,58,44,.32)"); } O(g, w * .46, w * .48, w * .2, "rgba(74,40,32,.34)"); g.restore(); }), { lay: 1, cut: 1, k: 12 }); k.mark("o25_stain", 195, 5, 49);
    ceil(k, 96, 44, .85, "#fff4da"); ceil(k, 200, 44, .85, "#fff4da");
    return { ...SKY3.inside("rain"), tags: { site: [32, 42, 6] }, stand: { o25_notice: [66, 98], o25_stain: [171, 106], o25_window: [224, 92], d25_books: [186, 80], d25_chair: [52, 110] }, poses: [{ at: [130, 78], act: "hold", x: 118, z: 22, head: 152, turn: 32 }] };
  });

  /* =========================================================
     真相重現才看得到的兩個地方：2011 年的組長室、2023 年颱風那天的槍械室
     ========================================================= */
  const { at: now, within, soft, glide, vw, fade } = CLIP3.kit, high = () => E3.style === "toy" || E3.style === "block", IN = { tall: 1 }, set = NOTE3.setroom("reopen");
  const OFFICE = set("office", 220, 190, 66, k => {
    const WL = C3("#e8dfc6", "#eadfca", "#cfc3a4", "#efe2c2"), LO = C3("#9db39c", "#a6bba5", "#809a80", "#b4c8a8"), BS = C3("#6d5a44", "#74624c", "#55452f");
    k.room({ h: 66, wall: { c: WL, base: BS, crown: "#fff8e6", dado: { h: 15, c: LO, kind: "paint", rail: BS } }, floor: { kind: "terrazzo", c: { ...C3("#cbbfa6", "#cec2ac", "#ada088", "#d6c8a6"), block: "=#d0c4a8" }, vary: .04 }, lip: BS, win: [{ x: 152, y: 17, w: 56, h: 34, view: SKY3.win("night", "harbor"), frame: OAK, nx: 3, ny: 2 }], ways: [{ side: "T", at: [14, 42], H: 48, kind: "panel", c: OAK, frame: "#5a4028" }] });
    k.put("cabinet", 66, 9, { w: 34, d: 14, h: 44, c: C3("#8fa0a8", "#9aaab0", "#75868e"), rows: [[1, 1, "s"], [1, 1, "s"], [1, 1, "s"], [1, 1, "s"]] }); k.put("calendar", 101, 1, { y: 31, w: 17, h: 23, draw: ART2D.calendar({ m: "2011 年 3 月", first: 2, days: 31, c: "#3f6fb4" }) }); k.put("wallClock", 198, 1, { y: 50, r: 6, now: 21 * 60 + 52 }); k.put("coatstand", 203, 16, {});
    k.put("desk", 112, 46, { w: 76, d: 24, h: Y1, c: C3("#a9734a", "#ad7a54", "#85583a") }); k.put("chair", 112, 28, { c: C3("#5a4a40", "#64534a", "#46382f") }); k.at(79, Y1, 40, 30, () => F.deskLamp(k, { c: "#4f7f5f" })); k.at(138, Y1, 48, 0, () => F.guncleankit(k, {}), .92); k.at(90, Y1, 52, 8, () => F.cup(k, { c: "#e8efe6", fill: "#8a5a36" })); k.at(140, Y1, 38, -8, () => F.books(k, {}), .7);
    k.light(92, 36, 58, { c: "#ffd99a", k: .42, s: 34, a: .2, gc: "#ffe0a0" });
    return { night: () => true, nightL: { key: "#ffe2b4", k: .5, sky: "#c9c6dc", land: "#6f6470", h: .6, env: .4 } };
  });
  const FLOODED = set("armory", 210, 180, 66, k => {
    const WL = C3("#c6d0ce", "#cbd4d1", "#a9b5b4", "#d2d2c2"), BS = C3("#5a6a70", "#64747a", "#465459"), WATER = "=#6f93a4";
    k.room({ h: 66, wall: { c: WL, pat: "brick", pc: "=" + sh(k.c(WL), -.06), base: BS, crown: "#e8eeec", dado: { h: 13, c: C3("#8fa3a4", "#99acac", "#748a8c"), kind: "paint", rail: BS } }, floor: { kind: "stone", c: { ...C3("#8d979c", "#949ea2", "#717c82", "#a09f98"), block: "=#949c9e" }, vary: .04 }, lip: BS, win: [{ x: 176, y: 38, w: 38, h: 18, view: SKY3.win("storm", "city"), frame: "#7c8a92", nx: 2, bars: 1 }], ways: [{ side: "T", at: [12, 40], H: 48, kind: "metal", c: "#6f8088", frame: "#55646c" }] });
    k.put("gunboard", 98, 1, { y: 17, gone: [5, 8, 11] }); k.put("doorlockers", 176, 10, {}); k.put("bucket", 132, 74, { c: "#4f86b8", fill: WATER }); k.put("bucket", 40, 40, { c: "#d8dde2", fill: WATER });
    // 淹水：地上一大片水，屋頂還在滴
    k.use("plain"); k.box(105, .4, 60, 208, .9, 118, WATER, { r: 0, seg: 1, mat: "water" }); k.use("noline"); const ring = [[132, 74, 0], [58, 66, .4], [96, 50, .7], [168, 60, .2]].map(([x, z, s]) => ({ s, g: k.part(x, 1.5, z, () => k.ring(0, 0, 0, 6, .26, "=#e6f4fa", { rx: 90, a: 24, b: 5 }), { cast: false }) })), drop = [[132, 74, 0], [40, 40, .5]].map(([x, z, s]) => ({ s, g: k.part(x, 60, z, () => k.ball(0, 0, 0, .7, 1.4, .7, "=#dff0fa", { a: 8, b: 7 }), { cast: false }) }));
    k.tick(t => { ring.forEach(({ s, g }) => { const u = (t * .5 + s) % 1; g.scale.set(.3 + u * 1.3, 1, .3 + u * 1.3); g.visible = u < .86; }); drop.forEach(({ s, g }) => { const u = (t * .8 + s) % 1; g.position.y = -56 * u * u; }); });
    k.put("table", 100, 58, { w: 64, d: 22, h: Y1, c: C3("#a98a6a", "#ad9070", "#85694c") }); k.at(98, Y1, 58, 4, () => F.ledger(k, { w: 26, d: 17, c: "#5f7a4c", l: ARMORY25[0], r: ARMORY25[1] })); k.at(122, Y1, 58, -30, () => F.torch(k, {})); k.light(120, 30, 60, { c: "#ffe2a8", k: .7, s: 40, a: .28 });
    return { night: () => true, nightL: { key: "#b4c8e6", k: .42, sky: "#a4b8d6", land: "#5f6a78", h: .6, env: .38 } };
  });

  /* ---------- 真相重現 ---------- */
  Object.assign(CLIP3.ITEM, { rev25: { way: "rod", c: "", f: k => k.at(0, -.8, 3.4, 90, () => F.revolver(k, { up: 1 }), .52) } });
  Object.assign(CLIP3.ARM, { asleep25: { t: 9, get k(){ const a = high() ? 78 : 66; return [{ sF: a, eF: 52, sB: a, eB: 52, tF: -34, tB: -34, lean: 58, hx: 46 }, { sF: a, eF: 52, sB: a, eB: 52, tF: -34, tB: -34, lean: 58, hx: 46 }]; } } });
  const SITE = "oldsite/site", OLD = { old: true, rain: false, tall: 1 }, NIGHT25 = { ...OLD, night: true }, UP = (x, z) => [x, z, rise(x, z)], POST = UP(176, 18), SILL = UP(139, 5);
  // 站在老位置抽菸：面向我們的右邊，右手（靠我們這一邊）夾著菸
  const smoking = more => ({ at: [POST], pose: "stand+smoke", head: 102, turn: 26, ...more }), watcher = more => ({ at: [SILL], pose: "stand+none", head: 96, ...more });
  const RP25 = CLIP3.cuts({
    // 傍晚交班：四個人在門口拍一張
    "18:05:00": q => { const u = q.k; return { room: SITE, view: glide(vw(148, 30, 214, 11, 31, 0), vw(156, 20, 158, 10, 36, 0), soft(within(u, .06, .5))), opt: OLD, flash: [.62], who: { shenC: { at: [POST], pose: "stand+smoke", head: 12, mood: "smile" }, xuzyC: { at: [UP(200, 31)], pose: "stand+none", head: -12, mood: "smile" }, luoC: { at: [UP(118, 38)], pose: u < .7 ? "stand+wave" : "stand+none", head: 16, mood: "smile" }, shadowC: { at: [SILL], pose: "stand+none", head: 10 }, zhouC: { at: [[88, 72, 0]], pose: "stand+cam", head: 138 } } }; },
    // 晚上一個人走出來，站在老位置抽菸
    "21:38:00": q => { const u = q.k, w = within(u, .08, .4); return { room: SITE, view: glide(vw(154, 20, 176, 11, 32, 0), vw(162, 18, 112, 10, 33, 8), soft(within(u, .3, .8))), opt: NIGHT25, door: within(u, 0, .1) - within(u, .3, .4), who: { shenC: w < 1 ? { at: [[152, -12, 14.6], [152, 5, 14.6], [164, 18, 10], POST], u: w } : smoking() } }; },
    // 有人跟在後面走出來，停在門檻上；他沒有回頭
    "21:40:00": q => { const u = q.k, w = within(u, .14, .56); return { room: SITE, view: vw(159, 16, 112, 10, 33, 4), opt: NIGHT25, door: within(u, 0, .14) - within(u, .5, .64), who: { shenC: smoking(), shadowC: u < .06 ? null : { at: [[146, -14, 14.6], [146, 0, 14.6], SILL], u: w, pose: "stand+none", head: w < 1 ? undefined : 96 } } }; },
    // 一聲槍響
    "21:40:05": q => { const u = q.k, up = within(u, .02, .2), down = within(u, .38, .6); return { room: SITE, view: vw(159, 16, 112, 10, 33, 4), opt: NIGHT25, flash: [.34], who: { shadowC: watcher({ pose: up > .4 && u < .74 ? "stand+aim@rev25" : "stand+none@rev25" }), shenC: u < .36 ? smoking() : down < 1 ? { at: [POST, UP(182, 21)], u: down, pose: down < .5 ? "stumble+limp" : "kneel+limp", head: 100, nod: 30 * down } : { at: [UP(186, 20)], pose: "prone+none", head: 90 } } }; },
    // 那天晚上沒有下雨，有人穿著雨衣刷台階
    "21:50:00": q => { const u = q.k, s = Math.sin(u * Math.PI * 4) * 7; return { room: SITE, view: glide(vw(158, 24, 170, 12, 28, 0), vw(166, 26, 118, 13, 24, -10), soft(within(u, .1, .8))), opt: { ...NIGHT25, wet: true, bucket: true }, who: { coatC: { at: [UP(172 + s, 23)], pose: "stand+broom", head: 36 + s, nod: 14 } } }; },
    // 二樓組長室：伏在桌上，桌上擺好了擦槍的工具
    "21:52:00": q => { const u = q.k; return { room: OFFICE, view: glide(vw(112, 44, 156, 15, 27, 0), vw(120, 46, 96, 17, 24, 14), soft(within(u, .1, .8))), opt: { ...IN }, who: { shenC: { at: [[112, 32, high() ? 3.4 : 2]], pose: "sit+asleep25", head: 0, look: { blink: 1 }, still: true } } }; },
    // 十二年後，颱風：帳上寫成「淹水報廢」
    "2023-09-12": q => { const u = q.k; return { room: FLOODED, view: glide(vw(104, 40, 168, 15, 28, 0), vw(100, 48, 104, 20, 24, 0), soft(within(u, .1, .7))), opt: { ...IN }, who: {} }; }
  }, { over: (g, w, h, q) => { const u = q.k, t = now(q);
    if (t === "18:05:00" && u > .64){ const a = within(u, .64, .7), b = h * .045 * a; R(g, 0, 0, w, b, "#fbf8ee"); R(g, 0, h - b * 1.6, w, b * 1.6, "#fbf8ee"); R(g, 0, 0, b, h, "#fbf8ee"); R(g, w - b, 0, b, h, "#fbf8ee"); g.save(); g.globalAlpha = a; T(g, "'11  3 17", w * .94, h * .865, h * .07, "#ff8a1e", { a: "right", b: 800, f: "monospace" }); g.restore(); }
    if (t === "2023-09-12"){ const a = fade(u, .3, 1.2); if (a > 0){ const W0 = w * .4, H0 = h * .46, X = w * .57, y0 = h * .14 + (1 - soft(within(u, .3, .42))) * h * .1; g.save(); g.globalAlpha = a; R(g, X + h * .012, y0 + h * .016, W0, H0, "rgba(20,24,40,.35)"); R(g, X, y0, W0, H0, "#f6f0d6"); R(g, X, y0, W0, H0 * .17, "#5f7a4c"); T(g, "槍械室　報廢登記", X + W0 / 2, y0 + H0 * .09, H0 * .105, "#ffffff", { b: 900 }); [["日期", "2023/9/12"], ["品名", "點三八左輪　三把"], ["原因", "颱風淹水"]].forEach(([m, n], i) => { const yy = y0 + H0 * (.32 + i * .19); T(g, m, X + W0 * .06, yy, H0 * .095, "#7a7458", { a: "left", b: 700 }); T(g, n, X + W0 * .27, yy, H0 * .11, "#2b3350", { a: "left", b: 900 }); R(g, X + W0 * .05, yy + H0 * .085, W0 * .9, H0 * .008, "#cfc7a4"); });
        const s = within(u, .56, .62); if (s > 0){ g.save(); g.translate(X + W0 * .7, y0 + H0 * .8); g.rotate(-.13); const z = 1 + (1 - s) * .9; g.scale(z, z); g.globalAlpha = a * s; g.strokeStyle = "#d8302a"; g.lineWidth = H0 * .022; g.strokeRect(-W0 * .2, -H0 * .1, W0 * .4, H0 * .2); T(g, "淹水報廢", 0, H0 * .008, H0 * .125, "#d8302a", { b: 900 }); g.restore(); } g.restore(); } } } });
  ["c25_site", "c25_office", "c25_meet"].forEach(id => CLIP3.stage("reopen:" + id, RP25));

  /* =========================================================
     公務車的後座（督察組帶人走的路上）：前座拆掉了才看得到兩個人；後窗、側窗外面是下雨的街，一直往後退
     ========================================================= */
  STAGE3.stage("car25", k => {
    const MX = 144, G = -16, X = s => MX + s, z = sitz(k), up = k.v(4, 2.2), WETROAD = C3("#69738a", "#727b90", "#525b72", "#6c7280"), flat = { r: 0, seg: 1 };
    k.pic(MX, -150, -900, 2600, 720, SKY3.far("rain", "city"), { far: true, k: .8 }); k.use("rough"); k.box(MX, G - 1, -400, 900, 1, 1000, k.c(WETROAD), flat); k.use("plain"); S2.forEach(s => k.box(X(s * 170), G, -400, 70, 3, 1000, k.c("#aeb6c2"), flat));
    const flow = (n, gap, f) => { const g = k.part(0, 0, 0, () => { for (let i = 0; i < n; i++) f(150 - i * gap, i); }, { cast: false }); k.tick(t => { g.position.z = -((t * 130) % gap); }); };
    flow(12, 70, z0 => { k.use("plain"); S2.forEach(s => k.box(X(s * 62), G + .2, z0, 3.4, .3, 32, "=#f0f3f8", flat)); }); flow(5, 220, z0 => S2.forEach(s => { k.use("metal"); k.rod([X(s * 142), G, z0], [X(s * 142), 96, z0], 1.7, "=#7f8a9c"); k.rod([X(s * 142), 96, z0], [X(s * 112), 101, z0], 1.2, "=#7f8a9c"); }));
    // 路邊的店面（兩邊各一排，跟著往後退）；後面跟著一輛開著大燈的車
    flow(4, 300, (z0, i) => S2.forEach(s => { k.use("plain"); [0, 1, 2].forEach(j => { const q = (i * 3 + j + (s > 0 ? 2 : 0)) % 6; k.box(X(s * 236), G, z0 - j * 100, 60, 120 + q * 13, 92, k.c(["#c7b49a", "#a9b7c4", "#c9a393", "#b3c0a8", "#c2b2c6", "#d2c4a2"][q]), flat); k.box(X(s * 204), G + 34, z0 - j * 100, 8, 11, 78, k.c(["#e2574a", "#3f8fd0", "#f0b93a", "#4fae8a", "#d7728c", "#5a6fb8"][q]), flat); k.box(X(s * 205), G + 3, z0 - j * 100, 2, 27, 70, "=#ffe9b4", { ...flat, mat: "glow" }); }); }));
    k.at(MX + 34, G, -430, -90, () => F.car(k, { kind: "sedan", c: "#e4e8ee", W: 28 }), 4.2); S2.forEach(s => k.light(MX + 34 + s * 36, G + 46, -272, { k: 0, gc: "#fff2cc", s: 60, a: .5 }));
    k.rain(2, { x0: X(-230), x1: X(230), z0: -340, z1: -30, h: 130, y: G }); S2.forEach(s => k.rain(2, { x0: Math.min(X(s * 74), X(s * 200)), x1: Math.max(X(s * 74), X(s * 200)), z0: -26, z1: 60, h: 120, y: G }));
    CG3.carcab(k, MX, { dk: C3("#3c4252", "#474d5e", "#2f3546", "#3f4556"), tr: C3("#cfd3da", "#d3d6dc", "#b0b6c0", "#c9ccd2"), seat: C3("#4a5468", "#545e72", "#3a4355", "#4d5669"), front: 0 });
    // 後窗上的雨滴，一格一格往下流
    const drops = sd => (g, w, h) => { g.clearRect(0, 0, w, h); const q = K.rng(sd); for (let i = 0; i < 60; i++){ const x = q() * w, y = q() * h, r = .3 + q() * .7; O(g, x, y, r, "rgba(222,236,252,.62)"); O(g, x - r * .3, y - r * .3, r * .34, "rgba(255,255,255,.9)"); if (q() < .35) L(g, [[x, y], [x + .3, y + 2 + q() * 4]], "rgba(222,236,252,.32)", .4); } }, wet = [31, 38].map(sd => k.part(0, 0, 0, () => k.pic(MX, 25, -21, 104, 24, drops(sd), { air: true, k: 8 }), { cast: false })); k.tick(t => wet.forEach((g, j) => { g.visible = Math.floor(t * 1.2) % 2 === j; }));
    return { night: () => false, dayL: { key: "#dfe6f0", k: .5, sky: "#cfd9e6", land: "#7f8490", h: .86, env: .6 }, absent: p => p.id === "li", people: () => [],
      // 周振邦一路看著窗外，開口的時候才轉過來一點
      dress: p => ({ y: 60 + 14 + z * .4, up, act: "sit", talking: p.act === "talk", ...(p.id === "zhou" ? { x: X(22), head: p.act === "talk" ? 30 : 66, turn: p.act === "talk" ? 8 : -6, mood: "sad" } : { x: X(-22), head: 26, mood: "worried" }) }), shot: () => ({ x: MX, y: 60 + 8, w: 108, pitch: 3, up: 31, fov: 34 }) };
  });
  const CARROOM = { id3: "stage:car25", id: "car25", name: "公務車上", w: 288, h: 150, wall: 60, props: [], floor(){} };
  EP25.topStages = { ...EP25.topStages, c25_site: o => o.line > 10 && o.line < 14 && ZHOU(o) && E3.sceneOn(CARROOM) ? { room: CARROOM } : null };
})();
