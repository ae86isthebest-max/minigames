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
  const L2 = (g, x0, y0, x1, y1, w, c = "#ff8a7a") => ART2D.L(g, [[x0, y0], [x1, y1]], c, w);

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

  /* =========================================================
     海風咖啡：收得差不多了；最靠門那一桌只有一張椅子沒有靠好，小黑板最下面一行被劃掉了
     ========================================================= */
  room("cafe", "seat", (k, ph) => {
    const L = STAGE3.cafeseat(k, { time: "night", ep: 30, out: [3], board: (g, w, h) => { R(g, 0, 0, w, h, "#2f4a42"); T(g, "今日", w * .5, h * .13, h * .13, "#ffe08a", { b: 900 }); T(g, "熱可可", w * .5, h * .33, h * .2, "#fffaf0", { b: 900 }); T(g, "買一送一", w * .5, h * .54, h * .15, "#ffc4b0", { b: 900 }); T(g, "（天氣太冷了）", w * .5, h * .69, h * .085, "#cfe0d8", { b: 700 }); T(g, "營業到 22:00", w * .5, h * .86, h * .105, "#cfe0d8", { b: 700 }); L2(g, w * .1, h * .885, w * .9, h * .835, h * .022); } });
    k.mark("cctv30_cafe", 131, 41, 8); k.mark("o30_seat", 168, 21, 46); k.mark("o30_board", 131, 22, 18); k.mark("d30_flowers", 40, 17, 9); k.mark("d30_across", 236, 2, 88);
    return { ...L, stand: { cctv30_cafe: [146, 78], o30_board: [142, 92], d30_flowers: [40, 84], o30_seat: [176, 128] }, poses: [{ at: [54, 118], x: 92, z: 25, head: 0 }, { at: [100, 70], x: 101, z: 17, head: 0 }] };
  });

  /* =========================================================
     刑事大隊三樓：小會議室改成的指揮所
     門（玻璃上貼著「會議中」）、簽到表、釘了圖釘的大地圖、窗、白板；一張長桌，坐在後面的人面向我們；右邊一台推過來的螢幕
     ========================================================= */
  const PGW = C3("#dde8d8", "#e1eadd", "#cdd8ca", "#e2ead2"), PGN = C3("#6fa389", "#7aa992", "#5a7a64", "#6c9f84"), PDG = C3("#4a6a5c", "#527264", "#33493f", "#48675a"), PWD = C3("#a8744c", "#ad7a54", "#8a5c3c", "#a87048"), PTILE = { kind: "tile", c: C3("#c6d0c0", "#ced6c6", "#b6c0ae", "#cfd4bf"), size: 17 };
  const POSTL = { night: () => true, nightL: { key: "#f4f6ea", k: .78, sky: "#e8f0e6", land: "#8f9688", h: .8, env: .55 } };
  // 牆上的大地圖：只看市區到南澳這一塊，所以漁港在右下角；[左右, 上下（0＝上面）]
  const PIN30 = { wuhome: [.36, .24, "文華街", "#e8402f"], cafe: [.66, .42, "海風路", "#2f6fd8"], ice: [.82, .84, "南澳漁港", "#ffc62e"] };
  const map30 = (g, w, h) => { const S = 1.4; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.translate(-w * .04 * S, -h * .27 * S); g.scale(S, S); ART2D.chengang({ names: 0 })(g, w, h); g.restore(); const tag = (t, x, y, c) => { const q = h * .082, W = t.length * q * 1.04 + q * .5; RR(g, w * x - W / 2, h * y - q * .7, W, q * 1.4, q * .3, "rgba(255,253,244,.88)"); T(g, t, w * x, h * y, q, c || "#3a4660", { b: 900 }); }; Object.values(PIN30).forEach(([x, y, t], i) => tag(t, x, y + (i === 2 ? -.11 : .1))); tag("刑事大隊", .69, .2, "#2f6a4a"); RR(g, w * .02, h * .03, w * .3, h * .12, h * .02, "#3f5f52"); T(g, "澄港市全圖", w * .17, h * .095, h * .075, "#ffffff", { b: 900 }); };
  const pins30 = (k, w, h, list) => list.forEach(id => { const [x, y, , c] = PIN30[id]; k.at((x - .5) * w, (1 - y) * h, 0, 0, () => { k.use("plain"); k.rod([0, 0, .4], [.5, 1.1, 3], .22, "#dfe5ea"); k.ball(.7, 1.5, 3.8, 1.5, 1.5, 1.5, "=" + c, { a: 14, b: 10 }); }); });
  // 潮位站的攝影機：對著岸邊。沒有船、沒有燈，船塢的門上一張白色的封條
  const TIDE30 = (g, w, h) => { grad(g, 0, 0, w, h, ["#0e1626", "#1d2c44"]); R(g, 0, h * .62, w, h * .38, "#13253c"); for (let i = 0; i < 9; i++) L2(g, w * (.04 + (i * 37 % 80) / 100), h * (.7 + (i % 5) * .055), w * (.16 + (i * 37 % 80) / 100), h * (.69 + (i % 5) * .055), h * .008, "#3f5f84"); R(g, 0, h * .54, w, h * .1, "#39465a"); R(g, 0, h * .53, w, h * .018, "#56667e"); R(g, w * .42, h * .24, w * .4, h * .3, "#2c3a50"); P(g, [[w * .39, h * .25], [w * .85, h * .25], [w * .8, h * .16], [w * .44, h * .16]], "#22304a"); R(g, w * .5, h * .31, w * .24, h * .23, "#4d5d74"); for (let i = 0; i < 7; i++) R(g, w * .5, h * (.33 + i * .03), w * .24, h * .006, "#3b4a60"); L2(g, w * .55, h * .36, w * .69, h * .48, h * .022, "#e8eef4"); L2(g, w * .69, h * .36, w * .55, h * .48, h * .022, "#e8eef4"); L2(g, w * .2, h * .54, w * .2, h * .16, h * .014, "#5d6d84"); L2(g, w * .2, h * .17, w * .27, h * .17, h * .014, "#5d6d84"); T(g, "潮位站 CAM", w * .16, h * .07, h * .07, "#d5e4ee", { b: 800 }); T(g, "02/26 23:00", w * .82, h * .07, h * .07, "#d5e4ee", { b: 800 }); };
  /* q＝{ phase, evid 證物送來了, pin 黃色那根也釘上去了, tide 螢幕上的畫面, ticks 白板打幾個勾, more(k) 別的東西, table 0＝不要桌上的東西 } */
  WU30.post = (k, q) => {
    const P = q.phase, C = !!k.o.clip;
    k.room({ h: 68, wall: { c: PGW, base: PDG, crown: "#c9d6c6", dado: { h: 19, c: PGN, kind: "paint", rail: "#93bca4" } }, floor: PTILE, doors: { hold: { kind: "panel", c: PWD, frame: PDG, hinge: "l", H: 47, beyond: "#dfe8dc", pane: 1, lit: "#dfeee4", leaf: (z, L, h) => z.at(.6, h * .62, .9, 0, () => z.tilt(0, 0, 0, 0, 0, -5, () => { z.use("paper"); z.pic(0, 0, .5, 12, 7.4, (g, a, b) => { R(g, 0, 0, a, b, "#fffdf4"); T(g, "會議中", a / 2, b * .55, b * .5, "#c8332a", { b: 900 }); }, { k: 22 }); [[-5.4, 6.4, 24], [5.6, 6.8, -38]].forEach(([x, y, r]) => z.tilt(x, y, .7, 0, 0, r, () => z.box(0, -.8, 0, 4, 1.5, .16, "=#f2e6b8", { r: 0, seg: 1 }))); })) } },
      win: [{ x: 168, y: 27, w: 46, h: 28, view: SKY3.win("night", "city"), frame: "#cdd5cf", nx: 2, blind: .4, blindC: "#f2f1e4" }], gap: [[130, 174]], lip: PGN });
    // 門邊的簽到表：夾板掛在牆上，綁著一支筆
    k.at(47, 26, .4, 0, () => { k.use("wood"); k.box(0, 0, .6, 14, 20, 1.2, PWD, { r: .6 }); k.pic(0, 1, 1.3, 12, 16.4, ART2D.signin30(P || q.evid ? 8 : 6), { k: 20 }); k.use("metal"); k.box(0, 17.4, 1.4, 6, 2.2, 1.4, "steel", { r: .5 }); k.use("plain"); k.tube([[6, 18, 1.4], [8.4, 12, 1.8], [7.6, 7, 1.8]], .18, "#5a6a62"); k.rod([7.6, 7, 1.8], [7.2, 2.4, 1.8], .5, "=#2f4aa8"); });
    // 大地圖、白板、時鐘
    k.at(100, 20, 0, 0, () => { k.use("wood"); k.box(0, -1.4, .7, 73, 44.8, 1.4, PWD, { r: .7 }); k.pic(0, 0, 1.46, 70, 42, map30, { k: 14 }); pins30(k, 70, 42, q.pin ? ["wuhome", "cafe", "ice"] : ["wuhome", "cafe"]); });
    k.put("board", 238, 1.6, { y: 21, w: 68, h: 38, kind: "white", c: "#c3ccd3", papers: [] }); k.pic(238, 23, 3.7, 63, 34, ART2D.timeline30(q.ticks ?? P + 1), { k: 14 }); k.at(256, 21.4, 4.6, 0, () => [["#d8332a", -4], ["#2f4aa8", 1]].forEach(([c, x]) => k.rod([x, .4, 0], [x + 4, .4, 0], .5, "=" + c)));
    k.at(286, 45, 0, 0, () => F.wallClock(k, { r: 6, c: "#4a6a5c" }));
    // 長桌：後面坐兩個人，前面兩張椅子推開了
    k.put("table", 152, 40, { w: 180, d: 25, h: 17, c: "#c9a878", inset: 10 }); [[84, 21], [192, 21]].forEach(([x, z]) => k.at(x, 0, z, 0, () => F.chair(k, { c: "#4a6a5c", seat: "#7fb096" }))); [[128, 71, 196], [240, 76, 150]].forEach(([x, z, r]) => k.at(x, 0, z, r, () => F.chair(k, { c: "#4a6a5c", seat: "#7fb096" })));
    if (q.table !== 0){
      // 通訊組：筆電、錄音介面、手機座、一條延長線
      k.at(86, 17, 33, 180, () => F.laptop(k, { c: "#4a5468" })); k.at(82, 17, 45, 0, () => F.linedeck(k, { wave: q.wave })); k.pic(103, 17.1, 34, 11, 10, (g, w, h) => { R(g, 0, 0, w, h, "#fff2a8"); T(g, "21:30 開始待機", w / 2, h * .17, h * .13, "#4a3f22", { b: 900 }); T(g, "下一通", w / 2, h * .36, h * .13, "#c8332a", { b: 900 }); T(g, "23:00／01:00", w / 2, h * .58, h * .14, "#4a3f22", { b: 900 }); T(g, "03:00／05:00", w / 2, h * .8, h * .14, "#4a3f22", { b: 900 }); }, { lay: 1, k: 22 });
      k.use("plain"); k.tube([[62, 17.6, 40], [58, 17, 36], [57, 8, 34], [57, .6, 30], [59, .5, 14], [62, .5, 3]], .5, "=#39404e", { n: 26 }); k.box(64, 0, 3, 13, 2, 4.4, "#f4f1e6", { r: .7 });
      // 紙杯茶：每一杯都只喝了一口
      [[125, 45], [131, 41], [133, 47.6], [126, 38]].forEach(([x, z], i) => k.at(x, 17, z, i * 50, () => F.papercup(k, { c: "#ffffff", fill: "#a8642e" }), .95));
      if (q.evid){      // 證物袋和簽收單
        k.at(153, 17, 45, 8, () => F.evidenceBag(k, { item: () => k.at(0, .5, 0, 0, () => F.vialchip(k, {})) })); sheet(k, 176, 17.1, 44, -6, 14, 11, (g, w, h) => { R(g, 0, 0, w, h, "#fdf3f0"); R(g, w * .04, h * .05, w * .92, h * .18, "#b8584a"); T(g, "證物送件簽收單", w / 2, h * .145, h * .13, "#ffffff", { b: 900 }); for (let i = 0; i < 5; i++){ R(g, w * .05, h * (.3 + i * .13), w * .9, h * .008, "#c9a39c"); R(g, w * .08, h * (.335 + i * .13), w * .16, h * .045, "#8a6a64"); R(g, w * .3, h * (.335 + i * .13), w * (.3 + (i * 7 % 3) * .1), h * .045, "#4a4a5e"); } R(g, w * .27, h * .3, w * .008, h * .62, "#c9a39c"); g.strokeStyle = "#d8332a"; g.lineWidth = h * .03; g.beginPath(); g.ellipse(w * .83, h * .8, h * .12, h * .12, 0, 0, 7); g.stroke(); T(g, "收", w * .83, h * .81, h * .13, "#d8332a", { b: 900 }); }, "#fdf3f0"); k.at(186, 17, 45, 62, () => F.pen(k, { c: "#2b3444" })); }
      // 還沒有動過的便條紙、基地台紀錄、台電傳來的資料
      if (P < 1) k.at(208, 17, 44, 4, () => { k.use("paper"); for (let i = 0; i < 3; i++) k.box(i * .3, i * .35, i * -.2, 12, .34, 16, WHITE, { r: .1, seg: 1 }); }); else { sheet(k, 206, 17.1, 44, 5, 17, 13, ART2D.cellog30, WHITE); k.at(217, 17.2, 46, 74, () => F.pen(k, { c: "#ffe14a" })); }
      k.at(228, 17, 40, -8, () => F.laptop(k, { c: "#dfe5ea", draw: P > 1 ? ART2D.meterpage : q.idle || ((g, w, h) => { R(g, 0, 0, w, h, "#2b4a40"); T(g, "刑事大隊", w / 2, h * .46, h * .2, "#cfe6d8", { b: 900 }); T(g, "請輸入密碼", w / 2, h * .7, h * .1, "#9fc4b0"); }) }), 1.1);
    }
    // 推過來的螢幕：舊碼頭潮位站的攝影機
    k.at(28, 0, 72, 40, () => F.avcart(k, { w: 34, h: 23, y: 24, d: 16, draw: P < 1 && !q.tide ? (g, w, h) => { grad(g, 0, 0, w, h, ["#1a2230", "#232d3e"]); T(g, "無訊號", w / 2, h * .5, h * .1, "#5a6a84"); } : q.tide || TIDE30 }));
    k.put("cooler", 291, 74, { c: "#ffffff", ry: -90 }); if (q.more) q.more(k);
    ceil(k, 78, 44, .9, "#f8fff4"); ceil(k, 226, 44, .9, "#f8fff4");
    k.tall(() => { k.put("acIn", 168, 5, { y: 62 }); });
    return { ...POSTL, view: 262 };
  };
  room("police", "post", (k, ph) => {
    const P = k.o.phase ?? ph, evid = !!(k.o.evid || got("e30_evid")), L = WU30.post(k, { phase: P, evid, pin: k.o.pin });
    k.mark("cctv30_tide", 33, 40, 80); k.mark("doc30_sign", 47, 38, 4); k.mark("doc30_handover", 177, 20, 45); k.mark("o30_bag", 154, 21, 46); k.mark("o30_recorder", 82, 26, 46); k.mark("o30_map", 72, 46, 5); k.mark("o30_whiteboard", 246, 46, 6); k.mark("doc30_cell", 206, 20, 45); k.mark("doc30_power", 230, 27, 40); k.mark("d30_mugs", 129, 24, 43); k.mark("d30_doorglass", 20, 36, 5);
    return { ...L, stand: { cctv30_tide: [62, 132], doc30_sign: [47, 76], d30_doorglass: [30, 84], o30_map: [57, 80], o30_recorder: [84, 126], d30_mugs: [112, 126], o30_bag: [152, 126], doc30_handover: [176, 126], doc30_cell: [206, 126], doc30_power: [226, 126], o30_whiteboard: [246, 72] },
      poses: k.o.clip ? [] : [{ at: [40, 98], x: 46, z: 47, head: 46 }, { at: [84, 72], x: 84, z: 21 + sitz(k), up: k.v(2, .6), head: 6 }, { at: [190, 72], x: 192, z: 21 + sitz(k), up: k.v(2, .6), head: -12, as: "sitHands" }, { at: [264, 96], x: 262, z: 48, head: -34 }, { at: [280, 70], x: 290, z: 17, head: -26 }] };
  }, o => [o.phase, o.evid || got("e30_evid") ? "e" : "", o.pin ? "p" : ""].join(""));

  /* 樓下的值班台：自動販賣機（熱的只剩黑咖啡）、公布欄、往三樓的門、三格物品櫃、留置室的鐵柵門；值班台的電腦；長椅上兩個沒有打開的便當
     q＝{ phase, bags 物品櫃裡有東西, more(k) } */
  WU30.hold = (k, q) => {
    const M = q.bags;
    k.room({ h: 66, wall: { c: PGW, base: PDG, crown: "#c9d6c6", dado: { h: 19, c: PGN, kind: "paint", rail: "#93bca4" } }, floor: PTILE, doors: { post: { kind: "panel", c: PWD, frame: PDG, hinge: "l", H: 45, beyond: "#dfe8dc", pane: 1, lit: "#dfeee4", sign: "樓梯", signC: "#3f5f52", signW: 20 } }, holes: [[236, 268, 0, 46]], gap: [[110, 150]], lip: PGN });
    // 自動販賣機：最下面那一排是熱的
    k.at(20, 0, 10, 0, () => F.drinkvend(k, { w: 32, d: 19, h: 52, c: "#e4574e", t: "冷熱飲料", rows: [{ c: ["#3f8fe0", "#f4f6f8", "#58b86a", "#f2c34a"] }, { c: ["#f2c34a", "#3f8fe0", "#e8574a", "#f4f6f8"] }, { hot: 1, sold: [0, 1, 2], c: ["#c89a6a", "#c89a6a", "#f2d24a", "#2f2a2c"] }], left: "#c89a6a" })); k.light(20, 34, 26, { k: .2, s: 30, c: "#dff0ff", a: .22, dz: 0 });
    // 公布欄：最上面一張是表揚名單，有人畫了一張笑臉
    k.put("board", 78, 1.4, { y: 21, w: 50, h: 34, kind: "cork", c: "#c99a5e", papers: [] }); pinned(k, 66, 24, 20, 27, ART2D.honor30, -1.5, 3.7); pinned(k, 85, 34, 13, 17, (g, w, h) => { R(g, 0, 0, w, h, "#fff2a8"); T(g, "天冷", w / 2, h * .24, h * .16, "#4a3f22", { b: 900 }); T(g, "多穿一件", w / 2, h * .48, h * .13, "#4a3f22", { b: 700 }); O(g, w * .5, h * .76, h * .12, "#ff9a5a"); }, 3, 3.7); pinned(k, 90, 23.4, 16, 9, (g, w, h) => { R(g, 0, 0, w, h, "#e2f0f8"); R(g, 0, 0, w, h * .26, "#3f8fc8"); [.42, .6, .78].forEach((y, i) => R(g, w * .1, h * y, w * (.76 - i * .14), h * .07, "#7a94a8")); }, -2, 3.7);
    // 留置人的物品櫃、鐵柵門
    k.at(202, 17, 0, 0, () => F.keepcells(k, { n: 3, w: 46, h: 34, bags: M ? 3 : 0 })); k.at(252, 0, 0, 0, () => { k.use("wall"); k.box(0, 0, -30, 46, 46, 1.4, C3("#8f9c90", "#98a498", "#727d74", "#93a08e"), { r: 0, seg: 1 }); k.box(-17.4, 0, -16, 1.4, 46, 28, C3("#8a978c", "#93a094", "#6c776e", "#8c9a88"), { r: 0, seg: 1 }); k.box(17.4, 0, -16, 1.4, 46, 28, C3("#8a978c", "#93a094", "#6c776e", "#8c9a88"), { r: 0, seg: 1 }); k.use("rough"); k.box(0, -1.4, -15, 36, 1.4, 30, "=#6f7a72", { r: 0, seg: 1 }); k.use("wood"); k.box(0, 9, -24, 32, 2, 11, "=#a88a62", { r: .5 }); F.cellgate(k, { w: 32, h: 46 }); });
    k.at(252, 50.6, 1, 0, () => { k.use("plain"); k.box(0, 0, 0, 26, 7.6, 1.4, PDG, { r: 1.2 }); k.pic(0, .6, .76, 24, 6.4, (g, w, h) => { R(g, 0, 0, w, h, "#33493f"); T(g, "留 置 室", w / 2, h * .54, h * .74, "#ffffff", { b: 900 }); }, { k: 18 }); });
    k.at(252, 0, 17, 0, () => F.chair(k, { c: "#4a5260", seat: "#6d7a8c", h: 26 }));      // 留置室門口的椅子
    // 值班台：電腦轉過來給人看、電話、鈴
    k.at(94, 0, 24, 0, () => { k.blob(0, 0, 98, 30); k.use("wood"); k.box(0, 0, 0, 88, 18.6, 19, PWD, { r: k.v(1.6, .7) }); for (let i = 0; i < 5; i++) k.box(-34 + i * 17, 2.6, 9.6, 14.6, 13, .9, sh(k.c(PWD), .1), { r: k.v(1.2, .4) }); k.use("plain"); k.box(0, 18.6, .4, 92, 2, 22, "=#f2eee0", { r: k.v(1, .5) }); k.pic(20, 5, 10.4, 34, 9, cut((g, w, h) => T(g, "值 班 台", w / 2, h * .54, h * .8, "#ffe9b8", { b: 900 })), { cut: 1, k: 14 }); }); k.at(78, 20.6, 22, 8, () => F.monitor(k, { w: 26, h: 17, draw: ART2D.duty30, back: 0 })); k.at(108, 20.6, 25, -10, () => F.phone(k, { c: "#3f4a5c" })); k.at(126, 20.6, 26, 8, () => sheet(k, 0, .1, 0, 0, 13, 10, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); for (let i = 0; i < 6; i++) R(g, w * .08, h * (.14 + i * .14), w * (.5 + (i * 5 % 4) * .1), h * .05, i ? "#9aa5b4" : "#3a4660"); }, WHITE)); k.at(58, 20.6, 24, 0, () => F.pens(k, {}));
    // 長椅和兩個便當
    k.at(214, 0, 56, 0, () => F.waitseats(k, { n: 5, u: 15, c: "#4f86d8" })); [[199, 57, -6], [221, 57, 8]].forEach(([x, z, r]) => k.at(x, 12, z, r, () => { k.use("paper"); k.box(0, 0, 0, 13, 4.4, 9.6, "=#f6ecd2", { r: .8 }); k.box(0, 4, 0, 13.6, 1.4, 10.2, "=#fbf4e2", { r: .5 }); k.use("plain"); [-3.2, 3.2].forEach(a => k.box(a, -.1, 0, .7, 5.7, 10.6, "=#e2574a", { r: .2, seg: 1 })); k.use("wood"); k.box(0, 5.4, 2.4, 11, .5, .9, "=#e8c898", { r: .2, seg: 1 }); }));
    k.put("plant", 276, 66, { kind: "palm", size: .9, pot: "#7a8f84" }); k.put("bin", 46, 8, { c: "#6b7a86", junk: [] }); ceil(k, 74, 42, .9, "#f8fff4"); ceil(k, 206, 42, .9, "#f8fff4"); if (q.more) q.more(k);
    return { ...POSTL, view: 250 };
  };
  room("police", "hold", (k, ph) => {
    const P = k.o.phase ?? ph, L = WU30.hold(k, { phase: P, bags: P > 0 });
    k.mark("doc30_station", 78, 44, 26); k.mark("o30_lockers", 202, 46, 9); k.mark("o30_vending", 26, 16, 22); k.mark("o30_bench", 210, 20, 58); k.mark("d30_notice", 74, 50, 5);
    return { ...L, stand: { doc30_station: [80, 106], o30_lockers: [200, 80], o30_vending: [34, 90], o30_bench: [212, 134], d30_notice: [66, 106] }, poses: k.o.clip ? [] : [{ at: [252, 74], x: 252, z: 17 + sitz(k), up: k.v(2, .6), head: -10, as: "sitCuff" }] };
  });

  /* =========================================================
     阿珠冰店（和第 23 集同一間）：冬天的晚上。櫃台上一大鍋燒仙草、收銀機、電子鐘；牆上的集點卡、櫃台後面的鑰匙；
     最裡面那道牆前面：做塊冰的老機器、兩片門的冷凍庫；前面一張擦得很亮的白鐵桌
     q＝{ truck 小貨車的鑰匙還在不在, open(t) 冷凍庫的門, drop(t) 落冰, cards 集點卡, more(k) }
     ========================================================= */
  const ICEWL = C3("#e4f3f6", "#e6f2f4", "#cbdfe4", "#e6eee6"), ICEBL = C3("#4aa8d8", "#5aafd9", "#2f86b8", "#4aa2cc"), ICEFL = C3("#e6e0d0", "#e6e1d4", "#cbc4b2", "#e6dcc6"), STEELC = { toy: "=#cfd8df", paper: "=#d3dbe1", comic: "=#d2dce4", _: "=#b7c2cb" };
  const CARD30 = [{ t: "阿德", n: 7 }, { t: "秀蘭", n: 4 }, { hat: 1, n: 10 }, { t: "建安", n: 6 }, { t: "小胖", n: 3 }, { t: "小瑩", n: 9, star: 1, d: "2/26" }, { t: "陳媽", n: 8 }];
  CG3.ice30 = (k, q) => {
    const wall = o => k.wallRun(o);
    k.room({ h: 70, wall: { c: ICEWL, pat: "tile", base: ICEBL, crown: "#ffffff", dado: { h: 16, c: ICEBL, kind: "paint", rail: "=#2f86b8" } }, floor: { kind: "tile", c: ICEFL, c2: C3("#d9e6e6", "#dce7e7", "#b9cccf", "#d6e0d6"), size: 15 }, ways: [{ side: "L", at: [6, 42], H: 47, kind: "hole" }], holes: [[68, 94, 0, 46]], gap: [[14, 76]], lip: ICEBL });
    // 招牌、三塊冬天的價目表、掛著「冰」字布簾的小廚房
    k.at(130, 54, 1, 0, () => F.lightsign(k, { w: 84, h: 12.6, d: 4, t: "阿　珠　冰", bg: "#2f86c8", tc: "#ffffff", edge: "#ffffff", lit: 1 })); [["燒仙草", "45"], ["紅豆湯", "40"], ["花生湯", "40"]].forEach(([t, p], i) => k.at(104 + i * 20.6, 43, .6, 0, () => { k.use("wood"); k.box(0, 0, .6, 19.6, 8.8, 1.2, "=#ffffff", { r: .6 }); k.pic(0, .5, 1.3, 18.6, 7.8, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, t, w * .37, h * .54, h * .46, "#c8302a", { b: 900 }); T(g, p, w * .84, h * .56, h * .56, "#2b3350", { b: 900 }); }, { k: 14 }); }));
    k.zone("T", () => k.doorway(68, 94, 46, { kind: "none", frame: ICEBL, beyond: "#f2dcae", deep: 20 })); k.at(81, 45, 2.4, 0, () => F.icenoren(k, { w: 27, h: 18, n: 2, ts: ["冰", "冰"] }));
    // 熟客的集點卡：上面一排四張、下面一排三張
    k.put("board", 34, .4, { y: 21, w: 54, h: 36, kind: "cork", papers: (q.cards || CARD30).map((c, i) => [1.8 + (i % 4) * 12.8, 2 + Math.floor(i / 4) * 16.6, 12, 15, ART2D.icecard(c)]) });
    // 左邊的鐵門：天冷，拉到底了
    k.zone("L", () => k.at(-24, 0, -1, 0, () => F.shutter(k, { w: 36, h: 47, down: 1, c: "#a9b8c4" })));
    // 櫃台：一大鍋燒仙草、外帶杯、配料、收銀機、電子鐘
    k.use("plain"); k.box(112, 0, 29, 82, 20.4, 15, k.c(ICEBL), { r: k.v(1.4, .5) }); k.pic(112, 3, 36.6, 66, 13, cut((g, w, h) => { [0, 1, 2].forEach(j => { const pts = [[0, h]]; for (let i = 0; i <= 24; i++) pts.push([w * i / 24, h * (.4 + j * .2) + Math.sin(i * .9 + j) * h * .07]); pts.push([w, h]); P(g, pts, ["rgba(255,255,255,.5)", "rgba(255,255,255,.7)", "#ffffff"][j]); }); }), { cut: 1, k: 6 }); k.use("metal"); k.box(112, 20.2, 29, 85, 1.8, 18, STEELC, { r: .6 });
    k.at(84, 22, 28, 0, () => F.jellyvat(k, {})); k.at(98, 22, 33, 0, () => { for (let i = 0; i < 3; i++) k.turn(i * 4.6 - 1, 0, (i % 2) * -3, [[0, 0], [1.7, 0], [2.1, 6 + i * 1.6], [1.8, 6 + i * 1.6], [0, 2]], "=#e6f2f6", { seg: 18, round: 1 }); }); k.at(118, 22, 31, 0, () => F.toppings(k, { w: 17, d: 10, cols: 2, cover: 1, list: ["#8a2a38", "#e8d2ec", "#f4d8a8", "#5a3a2a"] }));
    k.at(137, 22, 29, -6, () => F.till(k, { c: "#5f6b7c" })); k.at(149.4, 22, 32, -14, () => { k.use("plain"); k.box(0, 0, 0, 9.4, 5, 3.6, "=#2f3644", { r: 1 }); const dig = (g, w, h, n) => { R(g, 0, 0, w, h, "#16202a"); T(g, String(Math.floor(n / 60) % 24).padStart(2, "0") + ":" + String(Math.floor(n % 60)).padStart(2, "0"), w / 2, h * .55, h * .86, "#ff7a5a", { b: 900 }); }; k.pic(0, .8, 1.86, 8.2, 3.4, (g, w, h) => dig(g, w, h, k.o.phase === 1 ? 23 * 60 + 20 : k.o.phase === 2 ? 25 * 60 + 20 : 21 * 60 + 52), { lit: 1, k: 24 }); });
    // 櫃台後面的掛鉤：機車的鑰匙綁著一根小冰棒、小貨車的鑰匙貼著膠帶
    k.at(138, 29, 0, 0, () => { k.use("wood"); k.box(0, 7, .8, 25, 5, 1.6, "=#b9824e", { r: .8 }); [-6.4, 6.4].forEach((x, i) => { k.use("metal"); k.tube([[x, 9, 1.6], [x, 8.4, 3], [x, 7.6, 3.2], [x, 7.4, 2.4]], .34, "steel", { n: 10, seg: 6 }); if (i && q.truck === 0) return; k.ring(x, 6.4, 2.8, 1.5, .3, "steel", { a: 16, b: 6 }); [-.8, .7].forEach((a, j) => k.box(x + a, .8 - j * .5, 2.6 + j * .3, 1, 4.6, .4, j ? "=#d9b25a" : "=#c9d2d8", { r: .2, seg: 1 })); if (!i){ k.use("plain"); k.box(x - 2.6, 0, 3.2, 2.8, 4.4, 1.2, "=#ff8fb0", { r: 1 }); k.box(x - 2.6, -1.7, 3.2, .7, 2, .5, "=#e8c898", { r: .2, seg: 1 }); } else { k.use("paper"); k.box(x + 3.4, .6, 3, 7.4, 3.6, .4, "=#fff2c0", { r: .2, seg: 1 }); k.pic(x + 3.4, .8, 3.26, 7, 3.2, LINES("#fff2c0", [["小貨車", 1, "#3a3226"]]), { k: 30 }); } }); });
    // 做塊冰的老機器、冷凍庫：都靠著最裡面這一道牆
    k.at(177, 0, 12.4, 0, () => F.cubeicer(k, { drop: q.drop })); k.at(228, 0, 13, 0, () => F.twindoor(k, { open: q.open }));
    // 白鐵桌：醬油膏和辣椒醬排得整整齊齊；四張塑膠凳
    k.at(196, 0, 66, 0, () => { k.use("metal"); k.box(0, 15.4, 0, 44, 1.6, 20, STEELC, { r: k.v(.9, .4) }); S2.forEach(a => S2.forEach(b => k.rod([a * 18, 0, b * 7.4], [a * 18, 15.4, b * 7.4], .8, "steel"))); k.box(0, 5, 0, 36, .9, .9, "steel", { r: .3 }); k.blob(0, 0, 50, 26); [["=#3a2a22", -4.6, "=#e8574a"], ["=#d8402c", 0, "=#f4f1e6"], ["=#c98a3a", 4.6, "=#f4f1e6"]].forEach(([c, x, cap]) => { k.use("plain"); k.turn(x + 8, 17, -3, [[0, 0], [1.7, 0], [1.8, .5], [1.8, 4], [1, 5.2], [0, 5.2]], c, { seg: 18, round: 1 }); k.turn(x + 8, 22, -3, [[1.1, 0], [1, 1], [.4, 2], [0, 2]], cap, { seg: 14, round: 1 }); k.box(x + 8, 18.2, -1.1, 2.4, 1.8, .2, "=#fffdf4", { r: 0, seg: 1 }); }); k.at(-10, 17, -2, 0, () => { k.turn(0, 0, 0, [[0, 0], [2.4, 0], [2.7, 5], [2.3, 5], [0, 1]], "steel", { seg: 18, round: 1 }); k.use("wood"); [-20, 0, 20, 40].forEach(a => k.tilt(0, 1.4, 0, a * 3, 0, a * .4, () => k.rod([0, 0, 0], [0, 8, 0], .3, "=#e2b27a"))); }); });
    [[186, 48], [210, 48]].forEach(([x, z], i) => k.at(x, 0, z, i * 10, () => F.plasstool(k, { c: "#3f8fd8" }))); if (!q.clear) [[182, 82], [212, 84]].forEach(([x, z], i) => k.front(() => k.at(x, 0, z, i * 14, () => F.plasstool(k, { c: "#3f8fd8" }))));
    k.at(247, 0, 52, -90, () => F.heater(k, {})); k.light(240, 10, 52, { k: .3, s: 36, c: "#ff9a5a", a: .26, dz: 0 }); ceil(k, 84, 40, .9); ceil(k, 186, 40, .9); if (q.more) q.more(k);
    return { ...SKY3.lit("night", "warm"), view: 238 };
  };
  room("ice", "shop", (k, ph) => {
    const P = k.o.phase ?? ph, C = k.o.clip, fr = C ? null : opened(k, "o30_freezer", "look", 228, 106, 2.6), dr = C ? null : NOTE3.doing(k, "look", 176, 104, 2.4), L = CG3.ice30(k, { truck: P > 1 ? 0 : 1, open: C ? undefined : t => fr(t) * 96, drop: C ? (t, o) => o.drop || 0 : t => dr(t) });
    k.mark("o30_cards", 34, 40, 4); k.mark("doc30_ledger", 137, 33, 34); k.mark("o30_machine", 177, 46, 25); k.mark("o30_freezer", 228, 44, 27); k.mark("o30_keys", 143, 40, 4); k.mark("o30_pot", 84, 36, 30); k.mark("d30_table", 204, 25, 65);
    return { ...L, stand: { o30_cards: [40, 92], o30_pot: [84, 112], doc30_ledger: [134, 112], o30_keys: [154, 112], o30_machine: [176, 104], o30_freezer: [228, 106], d30_table: [166, 128] }, poses: C ? [] : [{ at: [112, 102], x: 112, z: 12, up: 5, head: -12 }, { at: [202, 100], x: 198, z: 49 + sitz(k), up: 1, head: 8 }] };
  });
  // 從馬路上看進去的店面：櫃台、價目表、集點卡、那台老機器
  const ICEIN30 = (g, w, h) => { grad(g, 0, 0, w, h, ["#fff0c8", "#f0cf94"]); R(g, 0, h * .8, w, h * .2, "#d9c39c"); R(g, 0, h * .58, w, h * .22, "#7fbcdc"); R(g, w * .05, h * .16, w * .2, h * .34, "#d2a063"); for (let i = 0; i < 7; i++) RR(g, w * (.062 + (i % 4) * .045), h * (.19 + (i >> 2) * .15), w * .037, h * .13, 1, i === 5 ? "#ffd3df" : "#fffdf2"); R(g, w * .3, h * .16, w * .14, h * .62, "#f6e0b2"); [0, 1].forEach(i => { R(g, w * (.3 + i * .072), h * .16, w * .066, h * .26, "#ffffff"); T(g, "冰", w * (.333 + i * .072), h * .29, h * .13, "#2f86c8", { b: 900 }); }); RR(g, w * .47, h * .1, w * .24, h * .13, 2, "#2f86c8"); T(g, "阿珠冰", w * .59, h * .17, h * .1, "#ffffff", { b: 900 }); ["燒仙草 45", "紅豆湯 40"].forEach((t, i) => { R(g, w * (.47 + i * .125), h * .27, w * .115, h * .1, "#fffdf4"); T(g, t, w * (.5275 + i * .125), h * .32, h * .062, "#c8302a", { b: 900 }); }); R(g, w * .76, h * .14, w * .2, h * .66, "#b9c7d2"); R(g, w * .785, h * .22, w * .15, h * .12, "#26303e"); T(g, "20:00", w * .86, h * .28, h * .09, "#58e08a", { b: 900 }); R(g, w * .785, h * .42, w * .15, h * .26, "#dff0f8"); R(g, w * .36, h * .56, w * .36, h * .26, "#3f97cc"); R(g, w * .35, h * .53, w * .38, h * .04, "#dfe6ea"); R(g, w * .38, h * .43, w * .09, h * .1, "#8d99a5"); O(g, w * .425, h * .4, h * .03, "rgba(255,255,255,.8)"); O(g, w * .44, h * .35, h * .035, "rgba(255,255,255,.55)"); };

  /* ---------- 冰店門口（第 28 集的路口，寒流的晚上）：店裡的燈、二樓最左邊的窗還亮著；屋簷下的號角喇叭、公車站牌、送冰的機車；
     隔壁的鐵門拉到底、魚攤蓋著帆布；路口的燈照著，右邊的舊碼頭整個是暗的 ---------- */
  // 遠遠看過去的舊碼頭：一小段堤岸、船塢的鐵捲門和白色的封條、沒有亮的路燈；岸邊是空的。seal:0 沒有封條
  const farpier = (k, seal) => { const DK = C3("#6d7a92", "#74809a", "#55627c", "#66789c"), TN = C3("#7f8da4", "#8693a8", "#64728a", "#7a8cb0"); k.use("rough"); k.box(312, -16, -50, 92, 14, 40, DK, { r: .8, seg: 1 }); k.box(312, -2.2, -31, 92, 1.4, 3, sh(k.c(DK), .12), { r: .4, seg: 1 });
    k.at(304, -2, -56, 0, () => { k.use("metal"); k.box(0, 0, -8, 48, 27, 16, TN, { r: .6, seg: 1 }); for (let i = 0; i < 12; i++) k.box(-22 + i * 4, .4, .3, .8, 26, .8, sh(k.c(TN), .08), { r: .2, seg: 1 }); k.box(0, 26.4, -8, 52, 2, 20, sh(k.c(TN), -.12), { r: .5, seg: 1 }); k.box(0, 0, .8, 27, 20, 1, "=#94a2b8", { r: .3, seg: 1 }); for (let i = 1; i < 7; i++) k.box(0, i * 2.8, 1.4, 26.4, .5, .3, "=#7686a0", { r: 0, seg: 1 }); if (seal !== 0) [-32, 32].forEach(a => k.tilt(0, 10, 2, 0, 0, a, () => k.box(0, -.9, 0, 25, 1.8, .3, "=#ffffff", { r: .1, seg: 1 }))); });
    k.at(342, -2, -44, 0, () => { k.use("metal"); k.rod([0, 0, 0], [0, 34, 0], .8, "=#5c6880"); k.tube([[0, 33, 0], [-1.5, 36, 0], [-6, 36.6, 0]], .6, "=#5c6880"); k.box(-8.4, 35.4, 0, 6, 1.6, 2.6, "=#4a5670", { r: .6 }); }); [274, 286].forEach(x => k.turn(x, -2, -36, [[0, 0], [2.2, 0], [1.6, 1], [1.5, 3], [2.6, 4], [0, 4.6]], "=#5a6478", { seg: 14 })); };
  // q＝{ seal, stall:0 沒有攤子, bike 機車停在哪裡 [x, z, ry]（0＝不在）, truck 小貨車, more(k) }
  CG3.icefront30 = (k, q) => {
    const L = CG3.front28(k, { sky: "night", day: 0, view: ICEIN30, goods: 0, fish: 0, truck: q.truck ? 1 : 0, puddle: 0, upLit: [0], more: q.more }); farpier(k, q.seal);
    // 屋簷下的號角喇叭：整點報氣象
    k.at(107, 36, 4, 0, () => F.hornspk(k, { on: q.radio === 0 ? undefined : () => true, a: 14 })); k.at(141, 0, 22, 0, () => F.busstop(k, { t: "南澳漁港", no: "7" }));
    // 隔壁：鐵門上一張紙；蓋著帆布的攤子；收進來一半的立牌
    k.at(181, 19, 3, 0, () => { k.use("paper"); k.tilt(0, 0, 0, 0, 0, -2, () => { k.pic(0, 0, 0, 25, 15, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "寒流期間", w / 2, h * .32, h * .27, "#c8302a", { b: 900 }); T(g, "暫停營業", w / 2, h * .7, h * .27, "#2b3350", { b: 900 }); }, { k: 16 }); [-10, 10].forEach(x => k.box(x, 13.4, .2, 4, 1.6, .2, "=#f2e6b8", { r: 0, seg: 1 })); }); }); if (q.stall !== 0) k.at(204, 0, 25, 0, () => F.canvasstall(k, { w: 76, d: 22, h: 18 }));
    k.tilt(100, .4, 8, 0, -15, 0, () => { k.use("wood"); k.box(0, 0, 0, 15, 24, 1.4, "=#8a5e3c", { r: .5 }); k.pic(0, 1.4, .76, 12.6, 21, (g, w, h) => { R(g, 0, 0, w, h, "#2f4a3e"); T(g, "冬季", w / 2, h * .2, h * .15, "#ffd95e", { b: 900 }); T(g, "限定", w / 2, h * .37, h * .15, "#ffd95e", { b: 900 }); [.58, .7, .82].forEach((y, i) => R(g, w * .16, h * y, w * (.68 - i * .1), h * .035, "#dfeae4")); }, { k: 14 }); });
    // 送冰的機車：後座焊了一個大鐵架；後輪的泥是灰色的
    const b = q.bike; if (b !== 0) k.at(...(b ? [b[0], 0, b[1], b[2]] : [62, 0, 34, 178]), () => F.icebike(k, { mud: "=#8b9099" }), 1.3);
    // 路燈在海龍漁業的轉角；店裡的光從門口鋪到人行道上
    k.at(263, 0, 3, 0, () => F.streetLamp(k, { h: 66, arm: -1, light: { k: .46, s: 58, c: "#ffdca4", a: .26 } })); k.light(57, 28, 16, { k: .85, s: 0, c: "#ffd79a" }); k.pic(57, .12, 20, 104, 40, (g, w, h) => { g.clearRect(0, 0, w, h); const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, "rgba(255,214,140,.5)"); e.addColorStop(1, "rgba(255,214,140,0)"); g.fillStyle = e; g.beginPath(); g.moveTo(w * .1, 0); g.lineTo(w * .9, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill(); }, { lay: 1, cut: 1, lit: 1, k: 4 }); k.light(24, 62, 6, { k: 0, s: 26, a: .3, c: "#ffd590" });
    k.hang(() => { k.at(168, 0, 58, 0, () => F.windleaves(k, { w: 420, d: 40, n: 10 })); }); return L;
  };
  room("ice", "front", (k, ph) => {
    const P = k.o.phase ?? ph, C = k.o.clip, L = CG3.icefront30(k, {});
    k.mark("d30_upwin", 24, 57, 3); k.mark("d30_phone", 127, 36, 9); k.mark("o30_speaker", 107, 41, 9); k.mark("o30_stopsign", 141, 40, 25); k.mark("o30_scooter", 50, 27, 36); k.mark("o30_mud", 83, 8, 40); k.mark("o30_yardseal", 300, 20, -38); k.mark("o30_hailong", 181, 30, 5);
    return { ...L, stand: { d30_upwin: [54, 82], d30_phone: [126, 100], o30_speaker: [112, 98], o30_stopsign: [160, 106], o30_scooter: [52, 124], o30_mud: [104, 112], o30_hailong: [156, 90], o30_yardseal: [298, 92] }, poses: C ? [] : [{ at: [110, 104], x: 14, z: 33, head: 38 }] };
  });

  /* =========================================================
     冰店後面的巷子：左邊是冰店的後牆（抽風扇還在轉），同一道牆接著舊冷凍倉庫：褪色的字、電錶箱、生鏽的鐵門上一顆新的鎖頭、
     封住的通風口、巷底一整面會被風推著響的鐵捲門；地上是灰色的濕泥和胎痕，唯一的路燈早就壞了
     q＝{ bag:0 水溝邊沒有那一袋, track:0 沒有胎痕, meter:0 電錶沒有在走, tape:0 通風口沒有封, lit 通風口透光, cut:0 地上沒有舊鎖, gust(t, o) 風推鐵捲門 −1～1, door 側門怎麼畫（給下一集）, more(k) }
     ========================================================= */
  const BACKWL = C3("#98a4b8", "#9ea9ba", "#78859c", "#9aa8c4"), CONCW = C3("#8b919c", "#9197a1", "#6e747f", "#8a92a8"), MUD30 = C3("#807d80", "#868387", "#666368", "#7f7c92"), GUTC = C3("#a3a5ab", "#a8aab0", "#84868d", "#a2a5b8");
  // 胎痕：一格一格的胎紋，每轉一圈左邊缺一角（房間座標的折線）
  const tread30 = (lines, [x0, z0, x1, z1]) => (g, w, h) => { g.clearRect(0, 0, w, h); const S = w / (x1 - x0), X = x => (x - x0) * S, Z = z => (z - z0) * h / (z1 - z0); lines.forEach(pts => { let run = 0; for (let i = 1; i < pts.length; i++){ const [ax, az] = pts[i - 1], [bx, bz] = pts[i], len = Math.hypot(bx - ax, bz - az), a = Math.atan2((bz - az), bx - ax); for (let d = 0; d < len; d += 1.7){ const u = d / len; g.save(); g.translate(X(ax + (bx - ax) * u), Z(az + (bz - az) * u)); g.rotate(a); g.fillStyle = "rgba(196,192,196,.3)"; g.fillRect(-S, -S * 2.5, S * 1.9, S * 5); g.fillStyle = "rgba(46,43,50,.82)"; const cut30 = (run + d) % 27 < 3.4; g.beginPath(); g.moveTo(-S * .5, -S * 1.9); g.lineTo(S * .5, -S * 1.9); g.lineTo(S * 1.1, 0); g.lineTo(S * .5, cut30 ? 0 : S * 1.9); g.lineTo(-S * .5, cut30 ? 0 : S * 1.9); g.lineTo(S * .1, 0); g.closePath(); g.fill(); g.restore(); } run += len; } }); };
  const curve30 = pts => { const c = new K.T.CatmullRomCurve3(pts.map(([x, z]) => new K.T.Vector3(x, 0, z))); return c.getSpacedPoints(46).map(p => [p.x, p.z]); };
  WU30.alley = (k, q) => {
    const C = !!k.o.clip, X1 = C ? 470 : 344;
    k.outdoor({ h: 74, z0: -240, far: SKY3.far("night", "harbor"), fy: -24, fh: 190, out: 200 });
    // 泥地、水溝
    k.floor({ kind: "dirt", c: MUD30, x0: -240, x1: X1, z0: -4, z1: 70, slab: 0 }); k.use("rough"); [70.6, 83.4].forEach(z => k.box((X1 - 240) / 2, -5, z, X1 + 240, 6.4, 3, GUTC, { r: .6, seg: 1 })); k.box((X1 - 240) / 2, -6, 77, X1 + 240, 1, 11, "=#2b2e38", { r: 0, seg: 1 }); k.use("plain"); k.box((X1 - 240) / 2, -5, 77, X1 + 240, .5, 9, "=#3c4a5e", { r: 0, seg: 1, mat: "gloss" }); for (let x = -230; x < X1; x += 46) k.box(x, .6, 77, 5, 1.6, 12, GUTC, { r: .4, seg: 1 }); k.floor({ kind: "dirt", c: MUD30, x0: -240, x1: X1, z0: 85, z1: 200, slab: 0 });
    const g = K.rng(8); k.hang(() => { for (let i = 0; i < 26; i++) k.at(-120 + g() * (X1 + 100), 0, i % 3 ? 2.6 + g() * 3 : 66 + g() * 2, g() * 90, () => F.tuft(k, { n: 5, h: 4 + g() * 5, seed: i + 2, c: ["#7f9a62", "#8f9a6a", "#6d8a5c"][i % 3] })); });
    // 冰店的後牆：抽風扇、水管、收起來的保麗龍箱
    k.wallRun({ a: -240, b: 90, h: 74, c: BACKWL, base: "#5f6a7e", crown: "#c3cddc", pat: "board", pc: sh(k.c(BACKWL), -.03) }); k.at(31, 21, 0, 0, () => F.exhaustfan(k, { w: 20 })); k.use("metal"); k.rod([72, 0, 2.4], [72, 74, 2.4], 1.4, "=#76839a"); [14, 44, 66].forEach(y => k.box(72, y, 1.4, 5, 1.6, 2.6, "=#5f6b80", { r: .3 }));
    k.at(-14, 0, 12, 4, () => { F.foambox(k, { w: 24, d: 15, h: 11 }); k.at(1, 11, 0, 5, () => F.foambox(k, { w: 24, d: 15, h: 11 })); }); k.put("bucket", 52, 9, { c: "#4f86b8" });
    // 同一道牆接著倉庫：水泥牆、水漬、褪色的字，「會」字下面有人噴了一條魚
    k.wallRun({ a: 90, b: X1, h: 78, c: CONCW, mat: "concrete", base: "#565c66", crown: "#a7adb6", open: [[195, 223, 0, 47]] }); k.use("rough"); [104, 190, 234, 266, 337, 380, 424].forEach(x => { if (x < X1) k.box(x, 4, .1, .7, 72, .5, sh(k.c(CONCW), -.12), { r: 0, seg: 1 }); }); k.box((90 + X1) / 2, 46.6, .1, X1 - 90, .7, .5, sh(k.c(CONCW), -.1), { r: 0, seg: 1 }); k.use("rough"); k.box(90, 0, 1, 4.4, 74, 2.4, sh(k.c(CONCW), -.08), { r: .5, seg: 1 });
    k.pic(226, 40, .5, 264, 36, cut((c, w, h) => { const r = K.rng(5); for (let i = 0; i < 15; i++){ const x = w * r(), a = .1 + r() * .12, e = c.createLinearGradient(0, 0, 0, h * (.4 + r() * .6)); e.addColorStop(0, `rgba(48,52,62,${a})`); e.addColorStop(1, "rgba(48,52,62,0)"); c.fillStyle = e; c.fillRect(x, 0, w * (.006 + r() * .016), h); } }), { cut: 1, air: true, k: 3 });
    k.pic(142, 47.6, .8, 78, 17, cut((c, w, h) => { c.globalAlpha = .62; [..."漁會冷凍倉庫"].forEach((t, i) => T(c, t, w * (.09 + i * .164), h * .36, h * .62, "#d3d8df", { b: 900 })); c.globalAlpha = .9; const x = w * .254, y = h * .84; c.strokeStyle = "#ff8a6a"; c.lineWidth = h * .055; c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(x - w * .05, y); c.quadraticCurveTo(x, y - h * .16, x + w * .036, y); c.lineTo(x + w * .06, y - h * .09); c.moveTo(x - w * .05, y); c.quadraticCurveTo(x, y + h * .16, x + w * .036, y); c.lineTo(x + w * .06, y + h * .09); c.stroke(); O(c, x - w * .03, y - h * .015, h * .03, "#ff8a6a"); c.globalAlpha = 1; }), { cut: 1, k: 10 });
    // 電錶箱、鐵門和新的鎖頭、通風口、鐵捲門
    k.at(167, 22, 0, 0, () => F.metercase(k, { on: q.meter !== 0 })); if (q.meter !== 0) k.light(167, 38, 8, { k: 0, s: 16, a: .3, c: "#8dffb0" });
    if (q.door) q.door(k); else k.at(209, 0, 0, 0, () => F.irondoor30(k, { w: 27, h: 45.6 })); if (q.cut !== 0) k.at(229, .3, 9, 34, () => F.cutlock(k, {}));
    k.at(250, 49.4, .4, 0, () => F.tapedvent(k, { w: 27, h: 14, tape: q.tape === 0 ? 0 : 1 })); k.at(301, 0, 1, 0, () => F.gustshutter(k, { w: 62, h: 47, gust: q.gust })); k.pic(301, .25, 8, 50, 9, cut((c, w, h) => { [[.06, .5, .9, .36], [.12, .66, .8, .56]].forEach(([a, b, d, e]) => { c.strokeStyle = "rgba(226,226,232,.7)"; c.lineWidth = h * .09; c.beginPath(); c.moveTo(w * a, h * b); c.quadraticCurveTo(w * .5, h * (b + .22), w * d, h * e); c.stroke(); }); }), { lay: 1, cut: 1, k: 8 });
    // 地上的胎痕：騎進來、停在鐵門前面、再騎出去
    if (q.track !== 0) k.pic(92, .2, 38, 264, 60, tread30([curve30([[-38, 50], [40, 49], [120, 46], [176, 36], [205, 17]]), curve30([[207, 19], [196, 40], [150, 54], [70, 58], [-38, 59]])], [-40, 8, 224, 68]), { lay: 1, cut: 1, k: 6 });
    if (q.bag !== 0) k.at(64, 0, 65.6, 8, () => F.spilledbag30(k, {}));
    // 壞掉的路燈；巷底的矮牆和幾個空的棧板
    k.at(127, 0, 27, 0, () => F.brokenlamp(k, { h: 60, arm: 15 })); if (!C){ k.at(342, 0, 0, -90, () => k.wallRun({ a: 0, b: 90, h: 46, c: CONCW, base: "#565c66", crown: "#a7adb6" })); k.at(326, 0, 58, -80, () => F.crate(k, { n: 2, c: "#5f8fb8", empty: 1 })); }
    k.hang(() => k.at(150, 0, 44, 0, () => F.windleaves(k, { w: 420, d: 36, n: 9, seed: 23 }))); if (q.more) q.more(k);
    return { night: () => true, nightL: { key: "#b2c0f2", k: .5, sky: "#8f9fdc", land: "#565d80", h: .62, env: .38 }, view: 262, edge: k.d + 20, block: [[-20, 70, 360, 120]] };
  };
  room("wh", "alley", (k, ph) => {
    const C = k.o.clip, L = WU30.alley(k, {}); if (!C) NOTE3.handlamp(k, { at: [60, 48], k: .62 });
    k.mark("o30_cup", 66, 9, 67); k.mark("o30_meter", 167, 40, 9); k.mark("o30_lock", 218, 25, 5); k.mark("o30_vent", 250, 58, 5); k.mark("o30_shutter", 301, 32, 5); k.mark("o30_wall", 90, 34, 5); k.mark("o30_tracks", 160, 3, 45); k.mark("o30_lamp", 127, 30, 31); k.mark("d30_fan", 31, 32, 6); k.mark("d30_sign", 146, 55, 3);
    return { ...L, stand: { o30_cup: [88, 114], o30_meter: [176, 90], o30_lock: [214, 86], o30_vent: [248, 88], o30_shutter: [298, 90], o30_wall: [92, 86], o30_tracks: [184, 118], o30_lamp: [134, 104], d30_fan: [34, 90], d30_sign: [150, 92] } };
  });

})();
