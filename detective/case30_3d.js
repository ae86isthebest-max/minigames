/* =========================================================
   第 30 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case30_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 筆記本照標籤放在餐桌上、平板放在書桌上、合照掛在床頭的牆上、岸邊的畫面在有輪子的推車上（原本的俯視圖放在別的地方）
   - 冰店跟第 23 集同一間、路口跟第 28 集同一個：同一套招牌、鐵門和顏色，只換成冬天的晚上
   - 小吳家、指揮所、值班台、後巷下一集還會再去：寫成 CG3.wu30 的函式，選項在每一個前面
   - 日曆、花布沙發、錄音介面、製冰機、冷凍庫、電錶箱、鐵捲門、一袋燒仙草在 style3d/post3.js
   ========================================================= */
(() => {
  const EP30 = typeof CASES !== "undefined" && CASES.find(c => c.id === "exchange");
  if (!EP30 || !EP30.world || !EP30.world.wuhome || !EP30.world.wuhome.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, scrib, cut, Y1, sitz, cast, opened, pale, frameway, around, rig, pinned, sticky } = NOTE3, room = NOTE3.room("exchange"), got = NOTE3.got;
  const lookOf = id => (EP30.suspects.find(q => q.id === id) || {}).look, W = EP30.looks, actor = NOTE3.actor(W), flat = { r: 0, seg: 1 }, WHITE = "=#fbfaf5";
  // 晚上開著燈的屋子
  const LIT = { night: () => true, nightL: { key: "#ffeccb", k: .86, sky: "#fff0de", land: "#bd9484", h: .84, env: .6 } };
  // 人物：小瑩是白色的羽絨外套、黃色的背包、白布鞋；學生的上衣換成灰藍色（藍色留給許知夏）；黑影看不到臉
  const dress = (L, d3) => { if (L) L.d3 = { ...(L.d3 || {}), ...d3 }; };
  const YINGLOOK = { puff: 1, coat: "=#ffffff", top: "=#ffd9e2", pack: "#ffc933", shoes: "=#ffffff", bottom: "=#4a5f9a" }; dress(W.ying, YINGLOOK);
  LOOK3.tailor(EP30, { mom: "open", yt: "open", cai: "open", reg: "suit" }); dress(lookOf("mom"), { coat: "=#a5677f", top: "=#f0c9b0" }); dress(lookOf("cai"), { coat: "=#c8a870" }); dress(lookOf("biao"), { top: "=#23877a" }); dress(W.stuA, { top: "=#6f8098" }); dress(W.shade, { shade: 1, mask: null, top: "=#2b2e38", hood: "=#2b2e38", bottom: "=#23262e", gloves: "=#23262e", shoes: "=#1c1e25" });

  /* =========================================================
     小吳家（文華街 41 巷，三樓）：客廳
     左邊大門、鞋櫃、掛鑰匙的小木板；牆上的日曆和新攤車的照片；花布的舊沙發；餐桌上三碗沒有人動過的飯；右邊的電視開著、沒有聲音
     ========================================================= */
  const WU30 = CG3.wu30 = {}, CREAM = C3("#f3e6cd", "#f1e6d2", "#dcccae", "#f4e2be"), LAM = C3("#d3a56e", "#d4ac7c", "#b8895a", "#d49c60"), PINKW = C3("#f6dfe4", "#f4e1e4", "#e2c4cc", "#f6d8e0"), LILAC = C3("#e6a7b8", "#e3adba", "#c98798", "#e498ae");
  const NIGHTOUT = SKY3.win("night", "street");
  WU30.wliving = (k, ph) => {
    k.room({ h: 66, wall: { c: CREAM, pat: "stripe", pc: sh(k.c(CREAM), .05), base: "#a8845c", crown: "#fffaf0" }, floor: { kind: "plank", c: LAM, size: 13 }, doors: { wroom: { kind: "panel", c: "#fff4ea", frame: "#c9a077", hinge: "r", beyond: "#f3cdd6", deep: 10 } }, ways: [{ side: "T", at: [10, 40], H: 45, kind: "panel", c: C3("#7f9478", "#8b9a82", "#66725c", "#86a07a"), frame: C3("#a5825c", "#a88a68", "#6f5b42", "#a07a50"), hinge: "l", deep: 3 }], win: [{ side: "L", z: 47, y: 24, w: 30, h: 24, view: NIGHTOUT, frame: "#fbf6ea", nx: 2, curtain: "#d8866a" }] });
    // 房門上的小牌子
    k.at(258, 34, 1.4, 0, () => { k.use("wood"); k.box(0, 0, 0, 15, 7.4, 1.2, k.c({ toy: "=#ffb3c6", paper: "=#f6b8c6", comic: "=#ffb9ca", _: "=#ee9db2" }), { r: k.v(2, 1) }); k.pic(0, .9, .66, 13, 5.6, cut((g, w, h) => { T(g, "小瑩", w * .42, h * .54, h * .8, "#ffffff", { b: 900 }); O(g, w * .84, h * .5, h * .2, "#fff3b0"); }), { cut: 1, k: 18 }); });
    // 大門：鐵門、貓眼、三道鎖，地上一塊踏墊
    k.at(25, 33, 1.6, 0, () => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [1.3, 0], [1.3, .6], [0, .8]], "steel", { rx: 90, seg: 16 }); }); [27, 31].forEach(y => k.box(36, y, 1.9, 2.6, 1.8, 1, "steel", { r: .4, seg: 1, mat: "metal" })); NOTE3.doormat(k, 25, 12, 30, 15, C3("#a8664a", "#ad7058", "#8a5038", "#b0644a"));
    // 鞋櫃（拖鞋鞋頭朝外）、掛鑰匙的地方
    k.put("slippercab", 60, 8, { w: 28, d: 13, h: 24 }); k.at(60, 38, 0, 0, () => F.namehooks(k, {})); k.mark("o30_shoes", 60, 22, 16);
    // 牆上：撕到 26 的日曆、護貝的照片
    k.at(94, 26, 0, 0, () => F.tearcal(k, { w: 15, h: 21 })); k.mark("d30_cal", 94, 44, 3);
    k.at(127, 26, 0, 0, () => { k.use("wood"); k.box(0, 0, .8, 32, 23, 1.6, "=#fdfcf6", { r: .5 }); k.pic(0, 1, 1.66, 30, 21, ART2D.stallpic, { k: 14 }); [-14, 14].forEach(x => [1.6, 21.4].forEach(y => k.ball(x, y, 2, .8, .8, .6, "=#e8574a", { a: 10, b: 8 }))); }); k.mark("o30_stallphoto", 127, 48, 4);
    // 沙發、茶几、地毯：茶几上是媽媽的手機
    k.put("rug", 190, 50, { w: 100, d: 52, c: C3("#b98d78", "#bd9684", "#9c725e", "#c08a70"), b: "#e8d0b8", p: "#d9b49c" }); k.put("floralsofa", 190, 13.6, { w: 82 }); k.put("coffee", 190, 53, { w: 56, d: 17, h: 12, c: "#b9824e" });
    k.at(204, 12, 53, -8, () => { k.use("plain"); k.box(0, 0, 0, 7, .8, 13, "=#2b303c", { r: .8 }); k.pic(0, .84, 0, 6, 11.6, ART2D.findmap, { lay: 1, lit: 1, k: 24 }); }); k.mark("o30_momphone", 204, 15, 53); k.at(178, 12, 51, 14, () => F.cup(k, { c: "#f4f1e6", fill: "#a8743c" })); k.at(186, 12, 56, 0, () => F.tissuebox(k, { c: "#8fc0b4" }));
    // 餐桌：三碗滷肉飯都用盤子蓋著，三雙筷子；小吳抄的通話紀錄放在旁邊
    k.put("table", 98, 46, { w: 70, d: 25, h: 17, c: "#b9824e" }); [[80, 27], [108, 27]].forEach(([x, z]) => k.at(x, 0, z, 0, () => F.chair(k, { c: "#a8733f", seat: "#d8866a" }))); k.at(54, 0, 47, 90, () => F.chair(k, { c: "#a8733f", seat: "#d8866a" }));
    [74, 91, 108].forEach((x, i) => { k.at(x, 17, 46, 0, () => F.coveredbowl(k, { c: ["#4f86cc", "#e2574a", "#4f86cc"][i] })); k.at(x + 7.6, 17, 47, 0, () => F.chopsticks(k, {})); }); k.mark("o30_dinner", 84, 25, 46);
    k.at(124, 17, 48, 10, () => { sheet(k, 0, .1, 0, 0, 13, 17, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); for (let i = 0; i < 9; i++) R(g, w * .06, h * (.12 + i * .1), w * .88, h * .006, "#b9c4d6"); [["19:40", 0], ["19:42", 1], ["19:50", 0], ["20:05", 0], ["21:00", 2], ["21:02", 0], ["21:04", 0]].forEach(([t, c], i) => { T(g, t, w * .08, h * (.075 + i * .1 + .02), h * .07, ["#2f3a5a", "#2f4aa8", "#d8332a"][c], { a: "left", b: 900 }); R(g, w * .42, h * (.075 + i * .1), w * (.3 + (i % 3) * .1), h * .03, "#4a5a7a"); }); g.strokeStyle = "#d8332a"; g.lineWidth = w * .02; g.beginPath(); g.ellipse(w * .3, h * .495, w * .28, h * .06, -.05, 0, 7); g.stroke(); }, WHITE); k.at(8.6, .2, 1, 12, () => F.pen(k, { c: "#2f4aa8" })); }); k.mark("o30_notes", 124, 21, 48);
    // 右邊：電視開著、沒有聲音；抽屜沒有關好
    k.at(262, 0, 54, -56, () => { F.tvbench30(k, { w: 46, d: 18, h: 15, open: 8 }); k.at(1, 16, -1, 0, () => F.tv(k, { w: 38, h: 23, draw: ART2D.coldnews })); }); k.mark("d30_tv", 250, 42, 50); k.mark("o30_receipt", 243, 14, 45);
    k.light(246, 34, 60, { k: .28, s: 40, c: "#9fc8ff", a: .22, dz: 0 });
    k.put("plant", 18, 72, { kind: "leaf", size: .95, pot: "#c8745a" }); ceil(k, 84, 40, .95); ceil(k, 204, 40, .95);
    return { ...LIT, view: 246, stand: { o30_notes: [128, 130], o30_dinner: [88, 130], o30_momphone: [206, 130], d30_cal: [94, 70], o30_stallphoto: [128, 70], o30_receipt: [222, 114], d30_tv: [228, 96], o30_shoes: [60, 82] }, poses: [{ at: [200, 72], x: 211, z: 22, up: k.v(4.4, 2.4), head: -14 }, { at: [172, 72], x: 170, z: 22, up: k.v(4.4, 2.4), head: 14 }] };
  };
  room("wuhome", "wliving", (k, ph) => WU30.wliving(k, ph));

  /* 小瑩的房間：床頭的檯燈一直亮著、行動電源、牆上的合照；書桌上的筆電和平板；掛鉤上一個空的衣架 */
  WU30.wroom = (k, ph) => {
    const BOOK = (q, w, h, i) => { const n = i === 2 ? 13 : 11, R0 = K.rng(i * 7 + 3), u = w / n; for (let j = 0; j < n; j++){ const t = h * (.66 + R0() * .26), x = -w / 2 + (j + .5) * u; if (i === 2){ q.use("plain"); q.box(x, 0, 0, u - .25, h * .78, 8, ["=#5a4a8a", "=#a83c3c", "=#2f5a6a", "=#c88a3a"][j % 4], { r: .25, seg: 1 }); q.box(x, .6, 4.06, u - .9, h * .78 - 1.6, .16, "=#efe6d2", { r: .05, seg: 1 }); q.box(x, h * .2, 4.2, u - 1.2, h * .34, .1, "=#8a8078", { r: 0, seg: 1 }); } else { q.use("plain"); q.box(x, 0, 0, u - .3, t, 8.6, ["=#3f7fd0", "=#e8934a", "=#4fa886", "=#d8586a", "=#7a8ad0"][(j + i * 2) % 5], { r: .3, seg: 1 }); q.box(x, t * .7, 4.36, u - .9, t * .12, .1, "=#fffdf2", { r: 0, seg: 1 }); q.box(x, t * .14, 4.36, u - .9, .7, .1, "=#fffdf2", { r: 0, seg: 1 }); } } };
    k.room({ h: 66, wall: { c: PINKW, pat: "dot", pc: sh(k.c(PINKW), -.06), base: "#f7efe8", crown: "#ffffff", dado: { h: 14, c: LILAC, kind: "paint", rail: "#fff6f2" } }, floor: { kind: "plank", c: C3("#dcb488", "#ddb994", "#c49a70", "#dcac78"), size: 13 }, win: [{ x: 38, y: 25, w: 36, h: 27, view: NIGHTOUT, frame: "#ffffff", nx: 2, curtain: "#f08fae" }] });
    k.put("bed", 34, 32, { w: 50, d: 58, c: "#f7efe6", cover: "#f2a3b8", sheet: "#fffaf6", n: 1, h: 24 }); k.at(20, 12.4, 30, 24, () => F.teddy ? F.teddy(k, { c: "#c98f5a" }) : null, .8);
    // 床頭櫃：亮著的檯燈、充飽的行動電源；床頭牆上的合照
    k.at(74, 0, 9, 0, () => { k.blob(0, 0, 24, 22); k.use("wood"); k.box(0, 0, 0, 19, 15, 15, "=#f7efe6", { r: k.v(1.4, .6) }); k.box(0, 2, 7.6, 15, 5, .8, "=#fffaf4", { r: .5 }); k.box(0, 8.4, 7.6, 15, 5, .8, "=#fffaf4", { r: .5 }); [4.4, 10.8].forEach(y => k.ball(0, y, 8.5, .8, .8, .6, LILAC, { a: 10, b: 8 })); k.at(-4.4, 15, -1.6, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [2.8, 0], [3, .8], [1, 1.4], [.8, 5], [0, 5]], "=#fffaf4", { seg: 20 }); k.turn(0, 4.6, 0, [[4.6, 0], [3, 6.4], [2.8, 6.4], [4.4, 0]], "=#ffd9e2", { seg: 28, round: 1, mat: "glow" }); }); k.at(4.4, 15, 2.6, 6, () => F.powerbank(k, {})); }); k.light(69.6, 24, 16, { k: .3, s: 46, c: "#ffd8a8", a: .2, dz: 6 }); k.mark("o30_charger", 79, 18.6, 12);
    k.at(73, 35, 0, 0, () => F.frame(k, { w: 21, h: 18, c: "#fffaf0", draw: ART2D.sibpic })); k.mark("o30_photo", 73, 53, 4);
    // 書架：上面兩格課本，最下面一整排翻到書背發白的推理小說
    k.put("shelf", 103, 7, { w: 32, d: 12, h: 50, n: 3, c: "#e8c79a", fill: BOOK }); k.at(94, 50, 7, 0, () => F.clock ? F.clock(k, { r: 3.4, now: () => 21.3 }) : null); k.at(108, 50, 7, 0, () => F.plant(k, { kind: "cactus", size: .5, pot: "#ffffff" })); k.mark("d30_shelf", 103, 12, 14);
    // 月曆
    k.at(137, 24, 0, 0, () => { k.use("paper"); k.box(0, 0, .4, 25, 30, .8, WHITE, { r: .3, seg: 1 }); k.pic(0, .5, .84, 24, 29, ART2D.feb30, { k: 16 }); k.use("metal"); k.ring(0, 31, .6, 1, .24, "steel", { a: 14, b: 6 }); }); k.mark("o30_calendar", 137, 47, 3);
    // 書桌：筆電、平板；椅子
    k.put("desk", 184, 10, { w: 62, d: 19, c: "#fdf6ee", l: "side", r: "drawers" }); k.at(172, Y1, 11, 0, () => F.laptop(k, { c: "#e6eaf0", draw: ART2D.ridepage }), 1.12); k.mark("o30_laptop", 172, Y1 + 12, 12); k.at(196, Y1, 11, -10, () => k.tilt(0, 0, 0, 0, -18, 0, () => { k.use("plain"); k.box(0, 0, 0, 11, 15, 1, "=#3a3f52", { r: .8 }); k.pic(0, 1, .56, 9.6, 13, ART2D.chatpad30, { lit: 1, k: 20 }); })); k.tilt(196, Y1, 6.4, -10, 26, 0, () => { k.use("plain"); k.box(0, 0, 0, 6, 11, .6, "=#f08fae", { r: .3, seg: 1 }); }); k.mark("o30_chat", 197, Y1 + 8, 14); k.at(211, Y1, 8, 0, () => F.pens(k, {})); k.at(172, 0, 32, 180, () => F.office(k, { c: "#f2a3b8", c2: "#ffffff" }));
    // 掛鉤上空的衣架；地毯
    k.at(226, 48, 0, 0, () => F.emptyhanger(k, {})); k.mark("d30_hanger", 226, 42, 5); k.put("rug", 124, 50, { w: 58, d: 34, c: C3("#f4d6de", "#f3dbe1", "#e2bcc8", "#f4ccd8"), b: "#fff6f8", p: "#ffffff", round: 0 }); k.at(228, 0, 62, -20, () => F.basket(k, { cloth: ["#ffffff", "#ffd9e2"] }));
    k.hang(() => { }); ceil(k, 132, 42, .55, "#ffe9d0");
    return { night: () => true, nightL: { key: "#ffe2bc", k: .72, sky: "#ffe6de", land: "#b98a8c", h: .78, env: .52 }, view: 226, stand: { o30_chat: [198, 88], o30_photo: [92, 92], o30_charger: [80, 84], o30_calendar: [137, 74], d30_shelf: [106, 80], o30_laptop: [150, 90] }, poses: [{ at: [150, 90], act: "type", x: 172, z: 32 - sitz(k), up: k.v(2, .6), head: 180 }] };
  };
  room("wuhome", "wroom", (k, ph) => WU30.wroom(k, ph));

})();
