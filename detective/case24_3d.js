/* =========================================================
   第 24 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case24_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 藥車、眼控平板、紙鶴、直立鋼琴、零用金的鐵罐在 style3d/care3.js
   ========================================================= */
(() => {
  const EP24 = typeof CASES !== "undefined" && CASES.find(c => c.id === "anhe");
  if (!EP24 || !EP24.world || !EP24.world.anhe || !EP24.world.anhe.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1];
  const { ceil, C3, sheet, rows, scrib, got, sticky, doormat } = NOTE3, room = NOTE3.room("anhe");
  const lookOf = id => EP24.suspects.find(q => q.id === id).look, W = EP24.looks;

  /* ---------- 人物：女兒梅紅色的長外套、兒子鐵灰色的西裝紅領帶、照服員水藍上衣薰衣草色圍裙、護理師粉紅色的制服、院長紫色外套、警衛墨綠制服 ---------- */
  LOOK3.tailor(EP24, { mei: "long", meiC: "long", son: "suit", dir: "open" });
  [lookOf("mei"), W.meiC].forEach(q => { q.d3 = { coat: "=#a34a68", top: "=#f3e3d3", bottom: "=#4b4658" }; });
  lookOf("son").d3 = { coat: "=#4b5563", bottom: "=#4b5563", top: "=#f2f4f6", tie: "=#d8433a" };
  [lookOf("lan"), W.lanC].forEach(q => { q.d3 = { top: "=#6fc4c9", apron: "=#a18bd0", bottom: "=#56647c" }; });
  [lookOf("jing"), W.jingC].forEach(q => { q.d3 = { uniform: 1, top: "=#f7a9bd", bottom: "=#fbe3e8" }; });
  lookOf("dir").d3 = { coat: "=#8c6f86", top: "=#f1e4ee", bottom: "=#4a3d5c" };
  [lookOf("liao"), W.liaoC].forEach(q => { q.d3 = { uniform: 1, top: "=#4d7a6c", bottom: "=#39434c", capColor: "=#3a5f54", print: "警衛" }; });
  // 何振聲：七十二歲，退休的數學老師
  const HE = { age: "old", skin: "#e6c2a4", hair: "#d9d8d2", hairStyle: "short", top: "=#bcd8ea", bottom: "=#bcd8ea", blink: 1, nosetube: 1 };

  /* ---------- 小工具 ---------- */
  const Y1 = 17.5, sitz = k => k.id === "paper" ? 7 : 0;
  const cut = f => (g, w, h) => { g.clearRect(0, 0, w, h); f(g, w, h); };
  const show = (g, f) => k => k.tick((t, o) => { g.visible = !!f(o); });
  // 分段的大圖：不是走動、不是片段，也沒有人說話；畫面裡另外加的人（姿勢用片段的寫法）
  const TITLE = o => !o.walk && !o.clip && !o.cast, actor = (id, x, y, more, pose) => { const L = W[id] || looksFor(id); return { id, L, x, y, dir: "down", face: 1, ...more, ...(pose ? CLIP3.pose(pose, L) : {}) }; };
  // 你正在看某一樣東西的時候慢慢打開；看過以後就一直開著（id）
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const opened = (k, id, act, x, y, d) => { const f = doing(k, act, x, y, d); let v = got(id) ? 1 : 0, last = 0; return t => { const u = f(t); if (got(id)) v += (1 - v) * Math.min(1, Math.max(0, t - last) * 5); last = t; return Math.max(u, v); }; };
  // 牆上一個沒有門的門口：只有門框（在牆的座標系裡）
  const frameway = (k, x0, x1, H, c) => { k.use("wood"); [x0, x1].forEach((x, i) => k.box(x + (i ? .8 : -.8), 0, .5, 3, H + 2, 3, c, { r: k.v(1, .5) })); k.box((x0 + x1) / 2, H - .4, .6, x1 - x0 + 4.6, 3, 3.2, c, { r: k.v(1, .5) }); };
  // 掛在天花板的日光燈：bugs＝燈罩裡積了一層小蟲
  const tubelamp = (k, x, y, z, w, bugs) => k.hang(() => k.at(x, y, z, 0, () => { const q = K.rng(5); k.use("plain"); k.box(0, .9, 0, w, 1.8, 7, "=#dfe6df", { r: k.v(.8, .3) }); k.box(0, 0, 0, w - 1.6, 1.4, 6, "=#fffdf0", { r: k.v(.6, .2), mat: "glow" }); S2.forEach(s => k.rod([s * w * .32, 2.4, 0], [s * w * .32, 6, 0], .5, "=#aab4ac")); if (bugs){ k.use("noline"); for (let i = 0; i < 26; i++) k.ball((q() - .5) * (w - 5), .2 - q() * .3, (q() - .3) * 5.4, .42, .3, .34, "=#5a4a3a", { a: 6, b: 4 }); } }));

  /* =========================================================
     安和護理之家：米色的牆、鼠尾草綠的牆腳、木頭扶手
     第一段是陰天的下午，第二段是下著毛毛雨的晚上
     ========================================================= */
  const CREAM = C3("#fbf1da", "#faf0de", "#eee2c8", "#fbf0d2"), SAGE = C3("#a9d3b6", "#b2d6bd", "#8fbf9f", "#b4dcbc"), WD = C3("#d9a878", "#dcb184", "#bd8f60"), DKW = C3("#a87450", "#ac7c5a", "#875a3c"), FL = { ...C3("#e3e4cc", "#e4e4d2", "#cdd0b8", "#ece2c2"), block: "=#e9e4d6" }, FL2 = { ...C3("#d8dbc2", "#dadcc8", "#c1c6ae", "#e2d8b6"), block: "=#ded9c8" }, STEP = C3("#e2d3b4", "#e2d5ba", "#c9b894"), RISE = C3("#c9b48e", "#cbb896", "#a89370");
  const SHELL = { wall: { c: CREAM, base: SAGE, crown: "#ffffff", dado: { h: 15, c: SAGE, kind: "paint", rail: WD } }, floor: { kind: "tile", c: FL, c2: FL2, size: 19, vary: .03 }, lip: SAGE };
  // 漫畫風的左右牆在暗的那一面會變成一片深藍：換淺一點、暖一點的顏色
  const pale = (k, c, low, dado) => k.comic ? { side: { c: "=" + c, dado: { ...dado, c: "=" + low } } } : {}, SIDE = k => pale(k, "#fff4d4", "#d0ecc8", { h: 15, kind: "paint", rail: WD });
  const amb = ph => ph ? SKY3.lit("night", "warm") : SKY3.inside("cloudy");
  const wallside = (k, x0, x1, z, w, tall, c) => { k.use("wall"); [x0, x1].forEach((x, i) => tall.forEach(([dz, h, d]) => k.box(x, 0, z + dz, w, h, d, k.c(c, i ? -.04 : -.12), { r: 0, seg: 1 }))); };
  // 往二樓的樓梯：洞裡面往上走
  const upstairs = (k, x0, x1) => { k.stairsUp({ x0: x0 + .6, x1: x1 - .6, z1: -1, n: 7, h: 40, dz: 5, c: STEP, riser: RISE, rail: 0 }); wallside(k, x0 - 1, x1 + 1, 0, 2, [[-5, 56, 8], [-14, 49, 10], [-24, 42, 10], [-33, 36, 8]], CREAM); k.use("wall"); k.box((x0 + x1) / 2, 0, -38, x1 - x0 + 4, 37, 2, k.c(CREAM, -.1), { r: 0, seg: 1 }); k.tall(() => { k.use("wall"); k.box((x0 + x1) / 2, 37, -38, x1 - x0 + 4, 16, 2, k.c(CREAM, -.1), { r: 0, seg: 1 }); }); k.use("wood"); k.rod([x0 + 2.6, 16, 0], [x0 + 2.6, 42.3, -24], 1.2, k.c(WD)); };
  // 往一樓的樓梯：洞裡面一階一階往下，看得到下面轉彎的平台
  const downstairs = (k, x0, x1) => NOTE3.stairwell(k, x0, x1, { wall: CREAM, step: STEP, riser: RISE, land: FL2, edge: SAGE, rail: WD });

  /* ---------- 一樓大廳：服務台、警衛桌（四格的監視器小螢幕、夜間登記簿）、一缸孔雀魚、公告、大門邊的門鈴 ---------- */
  const PHOTOS = [[3, 3], [17, 2], [31, 3], [3, 13], [17, 14], [31, 13]].map(([x, y], i) => [x, y, 11, 8.4, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); grad(g, w * .06, h * .07, w * .88, h * .74, [["#bfe3f4", "#e8f4da"], ["#ffe2b8", "#ffd0a0"], ["#d8efc8", "#a9d79a"], ["#f8d3dc", "#f0b4c4"], ["#cfe2f8", "#a8c8ec"], ["#fff0b8", "#f8d98a"]][i]); for (let j = 0; j < 4; j++){ const x0 = w * (.2 + j * .2); O(g, x0, h * .46, h * .1, ["#f0c8a0", "#e6b48c"][j % 2]); O(g, x0, h * .4, h * .11, ["#e8e6e0", "#c9c7c0", "#f4f2ec"][(i + j) % 3], h * .07); R(g, x0 - h * .13, h * .56, h * .26, h * .25, ["#ea7a6a", "#5fa8d8", "#8fc46a", "#f0b84a", "#b08ad8"][(i * 2 + j) % 5]); } }]);
  const SPLIT4 = (g, w, h) => { R(g, 0, 0, w, h, "#10151d"); [["1F LOBBY", "#4a6478"], ["1F LOUNGE", "#64584a"], ["2F STATION", "#4c6a5c"], ["GATE", "#3f4a66"]].forEach(([t, c], i) => { const x = i % 2 * w / 2, y = (i / 2 | 0) * h / 2; grad(g, x + w * .01, y + h * .015, w * .48, h * .47, [c, sh(c, -.4)]); R(g, x + w * .04, y + h * .32, w * .42, h * .14, "rgba(0,0,0,.24)"); R(g, x + w * (.1 + i * .05), y + h * .2, w * .14, h * .16, "rgba(255,255,255,.22)"); T(g, t, x + w * .03, y + h * .07, h * .075, "#dff2e8", { a: "left", b: 800 }); }); };
  const VISIT = [(g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "訪客登記", w / 2, h * .12, h * .13, "#3f7a5c", { b: 900 }); for (let i = 0; i < 6; i++) R(g, w * .05, h * (.3 + i * .12), w * .9, h * .008, "#b9c4b8"); [["205", "15:20"], ["308", "14:00"], ["301", "19:50"]].forEach(([a, b], i) => { T(g, a, w * .16, h * (.25 + i * .12), h * .085, "#2f3f78", { b: 800 }); scrib(g, w * .32, h * (.22 + i * .12), w * .3, 1, 1, "#4a5590"); T(g, b, w * .84, h * (.25 + i * .12), h * .08, "#2f3f78", { b: 800 }); }); }, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); for (let i = 0; i < 7; i++) R(g, w * .05, h * (.18 + i * .12), w * .9, h * .008, "#b9c4b8"); }];
  const NIGHTLOG = [(g, w, h) => { R(g, 0, 0, w, h, "#fdf6e2"); T(g, "夜間出入登記", w / 2, h * .13, h * .13, "#8a5a3a", { b: 900 }); for (let i = 0; i < 6; i++) R(g, w * .05, h * (.3 + i * .12), w * .9, h * .008, "#cbbf9f"); T(g, "22:40", w * .2, h * .255, h * .09, "#2f3f78", { b: 800 }); scrib(g, w * .4, h * .22, w * .46, 1, 1, "#4a5590"); }, (g, w, h) => { R(g, 0, 0, w, h, "#fdf6e2"); for (let i = 0; i < 7; i++) R(g, w * .05, h * (.18 + i * .12), w * .9, h * .008, "#cbbf9f"); }];
  const VISITING = LINES("#fffdf4", [["探視時間", 1.5, "#3f8a62"], ["09:00–21:00", 1.7, "#2b3350"], ["22:00 大門上鎖", 1.05, "#c8302a"], ["出入請洽警衛", 1.05, "#2b3350"]]);
  const seat = { x: 30, z: 17 };
  // q（後面的集數再來這裡的時候）：shut 員工休息室是一扇關著的門、log:0 沒有夜間登記簿、small:0 沒有電話和按鈴、book(k)／files(k)／board(k)＝換掉登記簿、資料夾、公告、fish 魚的顏色、feed 魚缸上的字、sky 白天的光、more(k)
  const LOBBY24 = (k, ph, q = {}) => {
    k.room({ h: 60, ...SHELL, ...SIDE(k), ...(q.shut ? { ways: [{ side: "T", at: [60, 84], kind: "flat", c: WD, frame: DKW, H: 43, sign: "員工休息室", signC: "#5f9a78", signW: 27, pane: 0, deep: 3 }] } : {}), holes: [[258, 302, 0, 50]], doors: { station: { kind: "skip" }, staff: { kind: "flat", c: WD, frame: DKW, H: 43, sign: "員工休息室", signC: "#5f9a78", signW: 27, pane: 0 }, lounge: { kind: "slide", c: C3("#f4dfba", "#f3e0c0", "#e2c99c"), frame: DKW, H: 45, sign: "交誼廳", signC: "#5f9a78", signW: 22, slide: 1 } }, gap: [[118, 186]] });
    upstairs(k, 258, 302); frameway(k, 258, 302, 50, k.c(DKW)); k.put("plaque", 280, 1.2, { y: 52, w: 36, h: 7, t: "2F　護理站", c: "#5f9a78" });
    // 院名、扶手、時鐘
    NOTE3.woodsign(k, 142, 44, 0, 82, 13, "安和護理之家", { c: DKW }); [[118, 60], [216, 30]].forEach(([x, w]) => k.put("grabrail", x, 0, { y: 19, w })); k.put("wallClock", 93, 1, { y: 48, r: 4.8 });
    // 警衛桌：分成四格的小螢幕、夜間登記簿、手電筒；牆上是活動的照片
    k.put("board", 30, 1, { y: 29, w: 47, h: 27, kind: "cork", c: "#6fae86", papers: PHOTOS }); k.put("guarddesk", 44, 32, { w: 52, d: 15, h: 17, c: C3("#c99868", "#cda274", "#a87c50"), top: WD }); k.at(seat.x, 0, seat.z, 0, () => F.chair(k, { c: "#4a5a66" }));
    k.at(58, 17, 28, -14, () => F.monitor(k, { w: 19, h: 13.4, draw: SPLIT4 })); k.mark("cctv24_lounge", 58, 38, 28); if (q.log !== 0) k.at(42, 17, 34, 3, () => F.ledger(k, { w: 14, d: 9.4, c: "#8a5a3a", l: NIGHTLOG[0], r: NIGHTLOG[1] })); k.mark("o24_nightlog", 47, 22, 39); k.at(23, 17, 34, 0, () => F.thermos ? F.thermos(k, {}) : F.cup(k, {}), .8);
    // 服務台：訪客登記簿、評鑑的資料夾、電話、一盆花
    k.at(145, 0, 32, 0, () => F.carecounter(k, { w: 94, d: 16, h: 21 })); if (q.book) q.book(k); else k.at(120, 21.2, 33, -3, () => { F.ledger(k, { w: 17, d: 11, c: "#4f8f6c", l: VISIT[0], r: VISIT[1] }); k.use("plain"); k.rod([9.6, .8, 4], [13.4, 1, -1.4], .42, "=#3f6fd0"); }); k.mark("o24_visitbook", 120, 28, 36);
    if (q.files) q.files(k); else k.at(171, 21.2, 30, 0, () => ["#e07a5a", "#4a8fd0", "#5fae72", "#e8b440"].forEach((c, i) => { k.use("plain"); k.box(-5.4 + i * 3.5, 0, 0, 3.1, 11.4, 8.6, k.c(c), { r: k.v(.7, .3) }); k.box(-5.4 + i * 3.5, 6.4, 4.34, 2.1, 3, .2, "=#ffffff", { r: .1, seg: 1 }); })); if (q.small !== 0) k.at(149, 21.2, 31, 0, () => F.phone(k, { c: "#f4f0e4" }), .8); k.at(185, 21.2, 31, 0, () => F.vase(k, { f: ["#ff9fb6", "#ffd45e", "#ffffff"], h: 7 }), .85); if (q.small !== 0) k.at(134, 21.2, 30, 0, () => F.servicebell(k, {}), .9);
    // 公告、魚缸（住民寫的字貼歪了）
    k.use("wood"); k.box(197, 20.6, .9, 26, 31, 1.8, k.c(DKW), { r: k.v(1, .4) }); if (q.board) q.board(k); else k.pic(197, 22, 2, 23.4, 28.2, VISITING, { k: 14 }); k.mark("o24_notice", 197, 40, 4);
    k.put("fishtank", 232, 10, { w: 34, d: 14, h: 20, base: 17, cab: DKW, fish: q.fish || ["#ff8a3a", "#ffd24a", "#5fb8f0", "#ff6a7a", "#8fd86a"] }); k.tilt(230, 4.4, 20.2, 0, 0, 5, () => k.pic(0, 0, 0, 25, 9, q.feed || LINES("#fff6d2", [["請勿餵食", 1.25, "#c8302a"], ["牠們會撐死", 1.05, "#2b3350"]]), { k: 16 })); k.mark("o24_fish", 238, 30, 18);
    // 候客沙發、大門的地墊、門鈴、盆栽、停在旁邊的輪椅
    k.at(68, 0, 64, 0, () => F.sofa(k, { w: 58, n: 3, c: C3("#8fc4a0", "#98c8a8", "#6fa884"), cu: ["#ffd98a", "#f4a68c"] }), .86); doormat(k, 152, 79, 58, 15, C3("#7fa890", "#88ae98", "#5f8a72")); k.front(() => { k.put("bellpost", 190, 80, {}); k.mark("d24_doorbell", 190, 31, 82); }); k.put("plant", 292, 22, { kind: "palm", pot: "#f4e6d2" }); k.at(288, 0, 62, -46, () => F.wheelchair(k, { c: "#5f9ac0" }));
    tubelamp(k, 232, 55, 10, 32, 1); k.mark("d24_light", 232, 56, 13); ceil(k, 60, 36, .8, "#fff6e2"); ceil(k, 150, 40, .85, "#fff6e2"); ceil(k, 244, 40, .8, "#fff6e2");
    if (q.more) q.more(k);
    return { ...(q.sky ? SKY3.inside(q.sky) : amb(ph)), stand: { o24_notice: [203, 103], d24_light: [214, 116] }, tags: { lounge: [6, 22, 66] }, poses: [{ at: [32, 80], x: seat.x, z: seat.z + sitz(k), head: 24 }, { at: [150, 70], up: 3 }, { at: [140, 70], up: 3 }] };
  };
  room("anhe", "lobby", (k, ph) => LOBBY24(k, ph));

  /* ---------- 二樓護理站：長櫃台、呼叫鈴面板、三層抽屜的藥車、白板；走廊兩邊是病房 ---------- */
  const WHITE24 = (g, w, h) => { R(g, 0, 0, w, h, "#fbfcfa"); T(g, "305　王奶奶　1/5 22:20 跌倒", w * .04, h * .13, h * .115, "#c8302a", { a: "left", b: 900 }); T(g, "左手肘擦傷，已通知家屬。", w * .04, h * .3, h * .11, "#c8302a", { a: "left", b: 800 }); R(g, w * .04, h * .41, w * .92, h * .012, "#8a94a4"); [["301", ""], ["302", "林伯伯"], ["303", "周奶奶"], ["305", "王奶奶"], ["306", "吳伯伯"], ["308", "許奶奶"]].forEach(([a, b], i) => { const x = w * (.05 + (i % 3) * .32), y = h * (.55 + (i / 3 | 0) * .25); T(g, a, x, y, h * .13, "#2f6fb0", { a: "left", b: 900 }); if (b) T(g, b, x + w * .115, y, h * .105, "#2b3350", { a: "left", b: 700 }); else for (let j = 0; j < 4; j++) R(g, x + w * .11, y - h * .06 + j * h * .034, w * (.17 - j * .02), h * .02, "rgba(140,152,182,.34)"); }); };
  const DRUGSYS = (g, w, h) => { R(g, 0, 0, w, h, "#eef5f4"); R(g, 0, 0, w, h * .2, "#3f8f82"); T(g, "給藥系統", w * .05, h * .105, h * .13, "#ffffff", { a: "left", b: 900 }); RR(g, w * .04, h * .27, w * .92, h * .34, h * .03, "#ffffff"); T(g, "301　何振聲", w * .08, h * .36, h * .12, "#2b3350", { a: "left", b: 900 }); T(g, "1/5 22:00", w * .92, h * .36, h * .11, "#5a6a84", { a: "right", b: 700 }); T(g, "Zolpidem 10mg ×1", w * .08, h * .52, h * .105, "#c8302a", { a: "left", b: 800 }); [.7, .84].forEach((y, i) => { RR(g, w * .04, h * (y - .05), w * .92, h * .11, h * .02, i ? "#e2edeb" : "#f6faf9"); R(g, w * .08, h * (y - .01), w * (.4 + i * .1), h * .03, "#a9bcc0"); }); };
  const COUNT24 = [(g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "管制藥品點班", w / 2, h * .12, h * .13, "#a8452f", { b: 900 }); for (let i = 0; i < 6; i++) R(g, w * .05, h * (.28 + i * .12), w * .9, h * .008, "#d2c3a8"); for (let i = 0; i < 4; i++){ T(g, ["07:00", "19:00"][i % 2], w * .15, h * (.23 + i * .12), h * .078, "#2f3f78", { b: 700 }); scrib(g, w * .3, h * (.2 + i * .12), w * .34, 1, 1, "#4a5590"); T(g, "28", w * .86, h * (.23 + i * .12), h * .08, "#2f3f78", { b: 800 }); } }, VISIT[1]];
  const ROUNDS24 = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "夜班巡房", w / 2, h * .1, h * .1, "#3f7a5c", { b: 900 }); ["23:00", "01:00", "02:00", "04:00"].forEach((t, i) => { const y = h * (.27 + i * .17); T(g, t, w * .08, y, h * .095, "#2b3350", { a: "left", b: 800 }); const x = w * .76, c = i === 1 ? "#2f6fd8" : "#23262e", s = h * .05; L(g, [[x - s, y], [x - s * .2, y + s * .8], [x + s * 1.2, y - s]], c, h * .024); R(g, w * .06, y + h * .075, w * .88, h * .006, "#cfd6c8"); }); };
  // 收工以後：許振業和你在走廊上說話；下午已經說過的話，許知夏站在走廊盡頭
  const CLOSING = o => !o.walk && !o.clip && (o.cast || []).length > 0 && !COURT(o), hasXu = o => (o.cast || []).some(p => p.id === "xu"), AFTER = { xuzy: (p, o) => ({ x: 142, y: 60 + 62, head: hasXu(o) && o.line > 3 && o.line < 7 ? -64 : 58 }), _you: () => ({ x: 180, y: 60 + 62, head: -56 }), xu: () => ({ x: 46, y: 60 + 42, head: 60 }) };
  // 最後推理（22:30，走廊的燈關了一半）：美玲坐在長椅上，包包放在腿上；俊賢靠著牆；阿蘭、靜宜站在藥車旁邊；院長在最後面，資料夾抱在胸前
  const COURT = o => !o.walk && !o.clip && (o.people || o.cast || []).length > 4, HALL = { night: () => true, nightL: { key: "#ffe8c8", k: .72, sky: "#e4e2ea", land: "#8d8486", h: .78, env: .5 } };
  const busy = p => /^(point|cry|clasp)/.test(p.act || ""), arms = (id, pose) => CLIP3.pose(pose, lookOf(id)), holding = (id, pose, more) => p => ({ ...more, ...(busy(p) ? {} : { ...arms(id, pose), talking: p.act === "talk" }) });
  const STANDS = { _you: { x: 123, y: 60 + 78, head: 48 }, mei: p => ({ x: 158, y: 60 + 64 + sitz({ id: E3.style }), up: E3.style === "toy" || E3.style === "block" ? 2.6 : 1, head: 16, ...(/cry/.test(p.act) ? { act: "sitCry" } : /point/.test(p.act) ? { act: "sit" } : { ...arms("mei", "sit+hold@lapbag24"), talking: p.act === "talk" }) }), son: p => ({ x: 213, y: 60 + 10, head: -46, ...(busy(p) ? {} : { act: "leanwall", talking: p.act === "talk" }) }), lan: holding("lan", "stand+pocket", { x: 230, y: 60 + 62, head: -34 }), jing: { x: 259, y: 60 + 66, head: -44 }, dir: holding("dir", "stand+clutch@notebook/#7a5a9a", { x: 188, y: 60 + 22, up: 3, head: -16 }) };
  const stand = p => { const s = STANDS[p.id]; return typeof s === "function" ? s(p) : s; };
  room("anhe", "station", (k, ph) => {
    const LAST = COURT(k.o);
    const out = opened(k, "o24_cart", "rummage", 244, 74, 14), WARD = { kind: "slide", c: C3("#f0d6ac", "#f0d9b4", "#dcbf90"), frame: DKW, H: 45, signC: "#5f9a78", signW: 17, slide: 1 };
    k.room({ h: 60, ...SHELL, ...SIDE(k), holes: [[10, 54, 0, 47]], doors: { lobby: { kind: "skip" }, r301: { ...WARD, sign: "301" } }, ways: [["302", 176], ["305", 226]].map(([sign, x]) => ({ side: "T", at: [x, x + 24], ...WARD, sign, to: "r" + sign })) });
    downstairs(k, 10, 54); frameway(k, 10, 54, 47, k.c(DKW)); k.put("plaque", 32, 1.2, { y: 49.4, w: 34, h: 7, t: "1F　大廳　↓", c: "#5f9a78" });
    // 扶手、白板（301 那一格擦掉了）、呼叫鈴面板
    [[213, 22], [263, 22], [309, 16], [66, 16]].forEach(([x, w]) => k.put("grabrail", x, 0, { y: 19, w })); k.use("metal"); k.box(114, 21, 1, 60, 33, 2, "=#aab6c0", { r: k.v(1, .4) }); k.pic(114, 22.4, 2.2, 57, 30.4, WHITE24, { k: 14 }); k.use("plain"); k.box(114, 19.8, 3, 40, 1.4, 3, "=#c9d2da", { r: .4, seg: 1 }); ["#d8382e", "#2f6fd8", "#2b303c"].forEach((c, i) => k.rod([100 + i * 7, 21.8, 3.4], [105 + i * 7, 21.8, 3.4], .6, "=" + c)); k.mark("o24_board", 122, 44, 4);
    k.put("callpanel", 160, 0, { y: 30, w: 25, h: 17, lit: o => o.bell ? "305" : "" }); k.mark("doc24_bell", 160, 40, 5);
    // 護理站：給藥系統的螢幕、點班本、巡房單、筆筒；後面一張椅子
    k.at(140, 0, 42, 0, () => F.carecounter(k, { w: 124, d: 16, h: 21, t: "護　理　站" })); k.at(100, 21.2, 41, -12, () => F.monitor(k, { w: 22, h: 14.4, draw: DRUGSYS })); k.mark("d24_screen", 98, 40, 44); k.at(174, 21.2, 43, 4, () => F.ledger(k, { w: 17, d: 11, c: "#b85a3a", l: COUNT24[0], r: COUNT24[1] })); k.mark("doc24_count", 174, 28, 46); k.at(192, 21.2, 40, 0, () => F.pens(k, {}), .9); k.at(150, 21.2, 40, 0, () => F.phone(k, { c: "#f4f0e4" }), .8); k.at(128, 21.2, 41, 0, () => F.plant(k, { kind: "leaf", pot: "#ffffff" }), .42);
    k.tilt(196, 6, 50.9, 0, 0, -3, () => { k.use("wood"); k.box(0, 0, .3, 10.6, 14, .7, "=#b98a54", { r: .5, seg: 1 }); k.pic(0, .8, .72, 9.2, 11.4, ROUNDS24, { k: 24 }); k.use("metal"); k.box(0, 12.6, .9, 4.4, 1.8, 1, "steel", { r: .3, seg: 1 }); }); k.mark("o24_rounds", 196, 15, 54); k.at(108, 0, 20, 14, () => F.chair(k, { c: "#5f9a9a", seat: "#7fb8b4" }));
    // 藥車（按鈕鎖彈起來）、紅色的感染性垃圾桶、走廊的盆栽和停著的推床
    k.at(LAST ? 252 : 245, 0, LAST ? 34 : 46, 0, () => F.medcart(k, { out: [(t, o) => o.drawer ? 1 : out(t)] })); k.mark("o24_cart", 245, 38, 48); if (!LAST) k.at(68, 0, 54, 0, () => F.biobin(k, { c: "#e2463c" })); k.mark("d24_redbin", 68, 22, 58); k.put("plant", 307, 74, { kind: "leaf", pot: "#ffffff", size: .9 }); if (LAST){ k.at(158, 0, 62, 0, () => F.waitseats(k, { n: 3, u: 15, c: "#86b896" })); show(k.part(174, 13, 63, () => F.totebag(k, { w: 14, h: 9, d: 6 })), o => (o.people || o.cast || []).some(p => p.id === "mei" && /cry/.test(p.pose || "")))(k); } else k.front(() => k.at(26, 0, 78, 8, () => F.waitseats(k, { n: 2, u: 15, c: "#86b896" })));
    tubelamp(k, 70, 55, 10, 22); tubelamp(k, 213, 55, 10, 24); tubelamp(k, 263, 55, 10, 24); ceil(k, 80, 42, .8, "#fff6e2"); ceil(k, 180, 42, .85, "#fff6e2"); ceil(k, 280, 42, .8, "#fff6e2");
    return { ...(LAST ? HALL : amb(ph)), stand: { o24_board: [76, 76], doc24_bell: [136, 80], d24_screen: [78, 122] }, poses: [{ at: [162, 78], x: 184, z: 25, up: 3, head: -14 }],
      dress: (p, o) => COURT(o) ? stand(p) : CLOSING(o) && AFTER[p.id] ? AFTER[p.id](p, o) : null, shot: (ppl, o) => COURT(o) ? { x: 173, y: 60 + 46, w: 262, pitch: 13, up: 28 } : CLOSING(o) ? { x: hasXu(o) ? 120 : 158, y: 60 + 52, w: hasXu(o) ? 216 : 172, pitch: 13, up: 27 } : null,
      people: o => COURT(o) ? [actor("wu", 98, 60 + 72, { head: 52, mood: "tired" }), actor("xu", 77, 60 + 60, { head: 58 }, "stand+cross")] : [] };
  }, o => (got("o24_cart") ? "C" : "") + (COURT(o) ? "W" : ""));
  /* ---------- 301 病房：搖高的電動病床、床邊支架上的眼控平板、窗台一排紙鶴、牆上的老照片；右邊開著門的浴室 ---------- */
  // 窗外的木蘭花：0＝陰天的下午、1＝下雨的晚上、2＝沒下雨的晚上、3＝天快亮
  const MAGNOLIA = when => (g, w, h) => { const n = when === 1 || when === 2; grad(g, 0, 0, w, h, n ? ["#1c2547", "#2c3a60", "#3c4a66"] : when ? ["#5a66a0", "#b394ba", "#f8cda6"] : ["#d5e3ea", "#e6eef0", "#eef2ea"]); R(g, 0, h * .78, w, h * .22, n ? "#24402f" : "#9cc48a"); R(g, 0, h * .72, w, h * .08, n ? "#33506a" : "#dfe6d6"); L(g, [[w * .55, h], [w * .52, h * .66], [w * .4, h * .4]], n ? "#4a3a38" : "#8a6448", h * .05); L(g, [[w * .52, h * .66], [w * .68, h * .36]], n ? "#4a3a38" : "#8a6448", h * .036); L(g, [[w * .47, h * .54], [w * .24, h * .34]], n ? "#4a3a38" : "#8a6448", h * .03);
    const q = K.rng(4); for (let i = 0; i < 34; i++) O(g, w * (.12 + q() * .72), h * (.08 + q() * .44), h * (.06 + q() * .05), [n ? "#2f5a44" : "#7ab56a", n ? "#28503c" : "#8cc47a", n ? "#3a6a50" : "#a2d28c"][i % 3], h * .05); for (let i = 0; i < 13; i++){ const x = w * (.14 + (i * 37 % 67) / 100), y = h * (.1 + (i * 23 % 41) / 100), c = n ? "#c3c8d8" : "#fffdf4"; for (let j = 0; j < 5; j++){ const a = j * 1.257 - 1.5; O(g, x + Math.cos(a) * h * .025, y + Math.sin(a) * h * .025, h * .022, c, h * .034); } O(g, x, y, h * .014, n ? "#b0a878" : "#f3d86a"); }
    if (when === 3) R(g, 0, h * .3, w, h * .7, "rgba(72,62,120,.3)"); if (when === 1) for (let i = 0; i < 46; i++){ const x = q() * w, y = q() * h; L(g, [[x, y], [x - h * .02, y + h * .1]], "rgba(190,208,240,.42)", h * .007); } };
  // 褪色的畢業照：站在黑板前面的老師、兩個比著勝利手勢的小孩
  const GRADPIC = (g, w, h) => { grad(g, 0, 0, w, h, ["#efdcb6", "#e2c795"]); R(g, w * .06, h * .08, w * .88, h * .56, "#5d7f68"); R(g, w * .06, h * .62, w * .88, h * .04, "#b48a58"); L(g, [[w * .14, h * .5], [w * .3, h * .2], [w * .4, h * .5], [w * .14, h * .5]], "#f4f0dc", h * .014); L(g, [[w * .3, h * .2], [w * .27, h * .5]], "#f4f0dc", h * .01); [["∵ ∠A＝∠D", .26], ["∴ △ABC", .38]].forEach(([t, y]) => T(g, t, w * .76, h * y, h * .08, "#f4f0dc", { b: 700 })); T(g, "畢業快樂", w * .76, h * .53, h * .085, "#f3c9a0", { b: 900 });
    [[.5, .36, .1, "#4a5a72", "#6a5648"], [.26, .56, .075, "#c98a78", "#4a3a34"], [.72, .6, .07, "#7f9ab4", "#3f342f"]].forEach(([x, y, r, c, hair], i) => { const X = w * x, Y = h * y, e = h * r; RR(g, X - e * 1.15, Y + e * .9, e * 2.3, h - Y, e * .5, c); O(g, X, Y, e, "#eec39c", e * 1.08); O(g, X, Y - e * .5, e * 1.06, hair, e * .66); if (i === 1){ O(g, X - e * .9, Y - e * .1, e * .4, hair, e * 1.1); O(g, X + e * .9, Y - e * .1, e * .4, hair, e * 1.1); } O(g, X - e * .36, Y + e * .16, e * .1, "#3a2c28"); O(g, X + e * .36, Y + e * .16, e * .1, "#3a2c28"); L(g, [[X - e * .3, Y + e * .5], [X, Y + e * .64], [X + e * .3, Y + e * .5]], "#a8564a", e * .1); if (i){ const s = i === 1 ? -1 : 1, hx = X + s * e * 1.7, hy = Y + e * .5; L(g, [[X + s * e, Y + e * 1.7], [hx, hy + e * .4]], c, e * .5); O(g, hx, hy, e * .34, "#eec39c"); L(g, [[hx, hy], [hx - e * .26, hy - e * .8]], "#eec39c", e * .2); L(g, [[hx, hy], [hx + e * .26, hy - e * .8]], "#eec39c", e * .2); } }); };
  const DNR24 = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "不施行心肺復甦術", w / 2, h * .09, h * .062, "#2b3350", { b: 900 }); T(g, "同　意　書", w / 2, h * .17, h * .06, "#2b3350", { b: 900 }); scrib(g, w * .1, h * .25, w * .8, 4, h * .055, "#a8b0c0"); T(g, "何振聲", w * .3, h * .53, h * .06, "#2f3f78", { b: 800 }); O(g, w * .74, h * .53, h * .04, "rgba(216,56,44,.75)"); g.save(); g.translate(w * .54, h * .77); g.rotate(-.04); R(g, -w * .4, -h * .17, w * .8, h * .34, "#eaf3fb"); ["我　何振聲", "不要插管　不要電擊", "我很清楚"].forEach((t, i) => T(g, t, 0, h * (-.1 + i * .1), h * .064, "#1f4f78", { b: 900 })); g.restore(); L(g, [[w * .22, h * .56], [w * .22, h * .68], [w * .27, h * .68], [w * .27, h * .58]], "#9aa6b4", h * .012); };
  const BX = 168, BZ = 28, NOSE = k => [k.toy ? [150, 18, BZ + 9.6] : k.id === "block" ? [149, 20, BZ + 9] : [143.6, 22, BZ + 5], [145.6, 19, BZ + 12.4], [147.6, 17.8, BZ + 14.4], [150.4, 17.8, BZ + 13.4]];
  // 病床：床頭朝左；occupied＝何伯伯躺在上面（被子蓋到胸口）
  const sickbed = (k, x, z, occupied, o = {}) => { k.at(x, 0, z, 90, () => F.hospbed(k, { w: 32, d: 66, a: occupied ? 30 : 6, c: o.c || "#a9cdea", rails: o.rails || [1] })); if (!occupied) return; k.use("fabric"); k.pad(x + 14, 12.4, z + .4, 42, k.id === "paper" ? 14 : 12.6, 28, k.c("#8fbce6"), { e1: .6, e2: .34 }); k.pad(x - 6.4, 13.4, z + .4, 6, 11.8, 28.4, "=#f6fbff", { e1: .7, e2: .34 }); };
  const RESTING = (o = {}) => ({ id: "he", L: HE, x: BX + 9, act: "lieRest", up: 13, head: 90, turn: 50, aim: 1, face: 1, ...o });
  // 平板上一個字一個字打出來；小托盤：灌食空針、一小杯水
  const TYPING = ["", "美玲", "美玲　不要", "美玲　不要哭"].map(t => ART2D.eyetype([["21:58", "謝謝"], ...(t ? [["22:31", t]] : [])])), feedtray = k => { k.use("metal"); k.box(0, 0, 0, 15, .8, 9, "=#d5dee6", { r: .6 }); k.box(0, .7, 0, 13.4, .3, 7.4, "=#b9c6d2", { r: .4, seg: 1 }); k.at(-1.4, 1, 1.4, 4, () => F.feedsyringe(k, { l: 7.6, r: 1.05, out: 1.6, fill: 0 }), 1); k.at(3.8, 1, -1.6, 0, () => F.glass(k, { h: 3.6, fill: "#bfe4f4", lv: .5 }), .9); };
  room("anhe", "r301", (k, ph) => {
    const RP = k.o.clip ? k.o.set : "", wall = 58, gone = !!ph && !RP, PLANK = C3("#ecd2ab", "#ebd4b2", "#d4b78e");
    k.room({ h: 60, wall: { c: CREAM, base: WD, crown: "#ffffff", dado: { h: 16, c: C3("#eccfa2", "#ecd2aa", "#d6b888"), kind: "panel", rail: WD } }, ...pale(k, "#fff4d4", "#f6deae", { h: 16, kind: "panel", rail: WD }), floor: { kind: "plank", c: PLANK, size: 13 }, win: [{ x: 48, y: 19, w: 56, h: 33, view: MAGNOLIA(RP === "eve" ? 2 : RP ? 3 : ph), frame: "#ffffff", nx: 2, blind: .14, blindC: "#e4f0dc" }], ways: [{ side: "R", at: [10, 50], H: 46, kind: "hole" }], doors: { station: { kind: "slide", c: C3("#f0d6ac", "#f0d9b4", "#dcbf90"), frame: DKW, H: 45, sign: "護理站", signC: "#5f9a78", signW: 22, slide: 1 } }, lip: WD });
    k.mark("o24_window", 56, 44, 4); k.at(49, 19.6, 6, 0, () => F.papercranes(k, { n: 14, w: 54 })); k.mark("d24_cranes", 30, 27, 8);
    k.put("frame", 104, 1, { y: 29, w: 26, h: 20, m: 1.2, c: "#a87450", draw: GRADPIC }); k.mark("o24_photo", 104, 44, 4);
    // 床頭櫃上的同意書、一杯水；床頭牆的設備帶、名牌
    k.put("cabinet", 117, 12, { w: 25, d: 16, h: 20, c: "#fff3df", rows: [[1, 1, "d"], [1, 1, "s"]] }); k.tilt(114, 20.3, 13, 6, -18, 0, () => F.clipboard(k, { w: 11.6, d: 14, c: "#8a6a4a", draw: DNR24 })); k.mark("o24_dnr", 114, 30, 14); k.at(125, 20, 11, 0, () => F.glass(k, { h: 6, fill: "#bfe4f4", lv: .7 }));
    k.put("gaspanel", BX, 0, { y: 32, w: 68 }); k.use("plain"); k.box(BX, 48, .9, 32, 6.6, 1, "=#ffffff", { r: .5 }); k.pic(BX, 48.5, 1.46, 30, 5.6, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); R(g, 0, 0, w * .05, h, "#5f9a78"); T(g, "301　何振聲", w * .53, h * .55, h * .76, "#2b3350", { b: 900 }); }, { k: 11 });
    // 病床、床尾的翻身時間表；第二段拉上封鎖線
    sickbed(k, BX, BZ, !gone); if (RP !== "eve") k.at(191, 19.4, BZ + 17.6, 0, () => F.turnlog(k, { w: 19, h: 10.6 })); k.mark("d24_rail", 191, 22, BZ + 20); k.at(150, 0, 53, 10, () => F.slippers(k, { c: "#7fa0c4" }), .9);
    if (gone) [[134.6, 23, 202, 15.6, 17.2], [202, 20, 134.6, 25, 15.4]].forEach(([x0, y0, x1, y1, z], i) => k.put("tape", 0, 0, { a: [x0, y0, BZ + (i ? -z : z)], b: [x1, y1, BZ + (i ? -z : z)] })); else { k.use("thin"); k.tube(NOSE(k), .4, "=#f0d486", { seg: 7 }); k.use("plain"); k.at(150.4, 17.6, BZ + 13.4, 14, () => { k.rod([0, 0, 0], [3.4, 0, 0], .95, "=#4aa8d8", { seg: 12 }); k.use("noline"); k.rod([3.4, 0, 0], [3.8, 0, 0], .8, "=#ffffff", { seg: 12 }); k.use("plain"); k.tilt(4.4, .4, .6, 30, 0, 24, () => k.rod([0, 0, 0], [1.6, 0, 0], 1.1, "=#3f8fd8", { seg: 12 }));}, .74); }
    k.mark("o24_tube", 148, 27, BZ + 4);
    // 床邊支架上的眼控平板（朝著枕頭那一邊）
    k.at(211, 0, 10, 0, () => F.eyetablet(k, { reach: -25, turn: -16, ...(RP === "eve" ? { pages: TYPING, page: o => o.typed || 0 } : {}) })); if (RP === "eve") show(k.part(196, 25.2, 33, () => k.at(0, 0, 0, 24, () => feedtray(k))), o => o.put)(k); k.mark("o24_tablet", 186, 43, 13);
    // 浴室：門開著，看得到洗臉台；門邊的一般垃圾桶
    k.zone("R", () => { frameway(k, 10, 50, 46, k.c(DKW)); k.use("tile"); k.box(30, -1, -21, 62, 1, 28, k.c(C3("#cfe4e2", "#d2e5e3", "#b8d2d0", "#d8e2d2")), { r: 0, seg: 1 }); k.box(30, 0, -35, 62, 36, 2, k.c(C3("#dcefee", "#def0ee", "#c4dedc", "#e4eede")), { r: 0, seg: 1 }); k.box(-1, 0, -21, 2, 37, 28, k.c(C3("#c8e0de", "#cbe2e0", "#aecbc9", "#cfdcca")), { r: 0, seg: 1 }); k.at(30, 0, -25, 0, () => F.basincab(k, { w: 26, d: 14, h: 19 }), .9); });
    k.at(246, 0, 40, 0, () => { F.bin(k, { c: "#9fb2c2", r: 5, h: 13, junk: [] }); k.use("paper"); [[-1.6, .6, 20], [1.8, -.6, -14], [.2, 1.8, 40]].forEach(([x, z, a]) => k.tilt(x, 12, z, a, 12, 20, () => k.pad(0, 0, 0, 4.4, 3, 3.6, "=#ffffff", { e1: .8, e2: .7 }))); }); k.mark("o24_syringe", 246, 20, 42);
    k.at(112, 0, 63, 44, () => F.carechair(k, { c: C3("#8fc4a0", "#98c8a8", "#6fa884"), b: "#ffe09a" })); ceil(k, 60, 44, .8, "#fff2da"); ceil(k, 176, 48, .8, "#fff2da");
    return { ...amb(ph), view: 240, stand: { o24_tube: [174, 110], o24_tablet: [232, 84], o24_photo: [82, 80], o24_window: [86, 94], d24_cranes: [16, 96], o24_dnr: [90, 92] }, poses: [{ at: [96, 104], x: 78, z: 46, head: 40 }], people: o => gone || (o.clip && !RP) ? [] : [RESTING({ y: wall + BZ, ...(RP === "eve" ? { L: { ...HE, blink: 0 } } : {}) })] };
  });

  /* ---------- 一樓交誼廳：舊的直立鋼琴、沒聲音的電視、零用金的鐵罐、窗邊的空輪椅；天花板角落一支監視器 ---------- */
  const GARDEN24 = when => (g, w, h) => { const n = !!when; grad(g, 0, 0, w, h, n ? ["#18213f", "#28355a", "#34455e"] : ["#cfdfe8", "#e2ebee", "#edf1e8"]); R(g, 0, h * .62, w, h * .38, n ? "#23402f" : "#a4cc8c"); R(g, 0, h * .52, w, h * .12, n ? "#2f4a44" : "#7fae7a"); const q = K.rng(8); for (let i = 0; i < 26; i++) O(g, w * i / 25, h * (.52 + q() * .03), h * .07, n ? ["#2a4a40", "#30544a"][i % 2] : ["#7fb074", "#8ebc80"][i % 2], h * .06); [.12, .5, .86].forEach((x, i) => { R(g, w * x - h * .02, h * .36, h * .04, h * .32, n ? "#3e3230" : "#8a6448"); for (let j = 0; j < 7; j++) O(g, w * x + (q() - .5) * h * .3, h * (.2 + q() * .18), h * .12, n ? "#2d5342" : ["#86bd72", "#97cb82"][j % 2], h * .1); }); P(g, [[w * .3, h], [w * .4, h * .64], [w * .46, h * .64], [w * .5, h]], n ? "#4a5468" : "#e8dcc0"); R(g, w * .64, h * .74, w * .13, h * .03, n ? "#5a4a44" : "#a8744c"); R(g, w * .65, h * .77, h * .02, h * .08, n ? "#4a3c38" : "#8a5c3c"); R(g, w * .755, h * .77, h * .02, h * .08, n ? "#4a3c38" : "#8a5c3c");
    if (n){ O(g, w * .27, h * .44, h * .16, "rgba(255,224,150,.22)"); O(g, w * .27, h * .44, h * .04, "#ffe6a8"); R(g, w * .27 - h * .008, h * .47, h * .016, h * .3, "#5a6478"); if (when === 1) for (let i = 0; i < 60; i++){ const x = q() * w, y = q() * h; L(g, [[x, y], [x - h * .02, y + h * .1]], "rgba(190,208,240,.42)", h * .007); } } };
  // 住民的畫：花、房子和太陽、魚、一家人
  const KIDART = [(g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); [[.3, "#f0708a"], [.52, "#ffb23a"], [.74, "#9a7ae0"]].forEach(([x, c], i) => { L(g, [[w * x, h * .92], [w * x, h * (.5 - i % 2 * .08)]], "#5fae5a", h * .035); for (let j = 0; j < 6; j++){ const a = j * 1.047; O(g, w * x + Math.cos(a) * h * .09, h * (.42 - i % 2 * .08) + Math.sin(a) * h * .09, h * .065, c); } O(g, w * x, h * (.42 - i % 2 * .08), h * .055, "#ffe27a"); }); }, (g, w, h) => { R(g, 0, 0, w, h, "#e6f4ff"); O(g, w * .8, h * .22, h * .13, "#ffb83a"); R(g, 0, h * .78, w, h * .22, "#9ad07a"); R(g, w * .2, h * .46, w * .4, h * .36, "#f4a878"); P(g, [[w * .14, h * .48], [w * .4, h * .2], [w * .66, h * .48]], "#d8523c"); R(g, w * .34, h * .6, w * .12, h * .22, "#8a5a3c"); }, (g, w, h) => { R(g, 0, 0, w, h, "#d4eefc"); O(g, w * .46, h * .52, w * .24, "#ff8a4a", h * .2); P(g, [[w * .66, h * .52], [w * .86, h * .32], [w * .86, h * .72]], "#ff8a4a"); O(g, w * .34, h * .46, h * .045, "#2b2430"); [[.16, .26], [.12, .4], [.2, .14]].forEach(([x, y]) => O(g, w * x, h * y, h * .035, "#8ac8ec")); }, (g, w, h) => { R(g, 0, 0, w, h, "#fff6dc"); [[.26, .5, "#5a8ad0"], [.5, .44, "#d8604a"], [.72, .62, "#f0b43a"]].forEach(([x, y, c]) => { O(g, w * x, h * y, h * .1, "#f0c49a"); P(g, [[w * x, h * (y + .1)], [w * x - h * .14, h * .92], [w * x + h * .14, h * .92]], c); }); }];
  // 摺好、搭在沙發椅背上的毯子（原點＝椅背上緣）
  const throwover = (k, w, drop, e, c) => { k.use("fabric"); k.pad(0, -1, 0, w, 2.4, e * 2 + .8, c, { e1: .5, e2: .35 }); S2.forEach(s => k.pad(0, -drop, s * e, w, drop + .4, 1.8, s > 0 ? c : sh(c, -.08), { e1: .4, e2: .3 })); k.box(0, -drop + 2, e + 1, w - .4, 1.2, .4, "=#ffffff", { r: .1, seg: 1 }); };
  // 監視器從角落拍過來，才看得到前面這道牆：活動看板、書櫃、掛鐘
  const loungefront = k => k.at(k.w / 2, 0, k.d, 180, () => { k.wallRun({ a: -k.w / 2 - 8, b: k.w / 2 + 8, h: 60, t: 6, c: C3("#fdeccb", "#fbebd0", "#efdcb8", "#fff4dc"), pat: "stripe", pc: C3("#f8e0b4", "#f7e1bc", "#e6cfa2", "#ffe9c4"), pw: 9, base: DKW, crown: "#ffffff", dado: { h: 17, c: WD, kind: "panel", rail: DKW } }); k.put("board", 6, 1, { y: 26, w: 54, h: 26, kind: "cork", c: "#6fae86", papers: PHOTOS }); k.put("shelf", -58, 8, { w: 44, d: 12, h: 40, n: 3, c: DKW }); k.put("wallClock", 56, 1, { y: 44, r: 5 }); k.put("plant", 52, 9, { kind: "leaf", pot: "#ffffff" }); });
  const STANDUP = 4, LOOKOUT = 9;   // 第幾句：放下橘子站起來、她轉過去看窗外
  const HALF = { night: () => true, nightL: { key: "#ffe2b4", k: .56, sky: "#d2d2e2", land: "#77707c", h: .74, env: .44 } };
  // q：sky 白天的光、view 窗外、tv 電視的畫面、sofa [x, z, ry]、blanket:0、tin:0 櫃子上換成別的（top(k)）、piano(k) 鋼琴上多的東西、wheel(k)＝換掉窗邊的輪椅、more(k)
  const LOUNGE24 = (k, ph, q = {}) => {
    const C = !!k.o.clip, CAM = k.o.set === "cam", TALK = !!k.o.cast, tin = opened(k, "o24_tin", "rummage", 172, 30, 22), RUST = C3("#d9705c", "#d97c6a", "#b8523f");
    if (CAM) loungefront(k); k.room({ h: 60, wall: { c: C3("#fdeccb", "#fbebd0", "#efdcb8"), pat: "stripe", pc: C3("#f8e0b4", "#f7e1bc", "#e6cfa2"), pw: 9, base: DKW, crown: "#ffffff", dado: { h: 17, c: WD, kind: "panel", rail: DKW } }, ...(k.comic ? { side: { c: "=#ffefcc", pc: "=#ffe4b0", dado: { h: 17, c: "=#f0c088", kind: "panel", rail: DKW } } } : {}), floor: { kind: "parquet", c: C3("#e8c79a", "#e7c9a2", "#cfab7c") }, win: [{ x: 228, y: 18, w: 84, h: 34, view: q.view || GARDEN24(C ? 2 : ph), frame: "#ffffff", nx: 3, curtain: "#f4b89a", open: .95 }], doors: { lobby: { kind: "slide", c: C3("#f4dfba", "#f3e0c0", "#e2c99c"), frame: DKW, H: 45, sign: "大廳", signC: "#5f9a78", signW: 20, slide: 1 } }, lip: DKW });
    // 監視器、住民的畫
    k.at(9, 53, 3.4, 0, () => F.cam(k, { turn: 28 })); k.mark("d24_cam", 11, 52, 7); KIDART.forEach((f, i) => NOTE3.pinned(k, 33 + i * 17, 42.6 + i % 2 * 1.2, 14, 11.6, f, [-3, 2, -1, 4][i]));
    // 電視（沒有聲音）、紅色沙發：椅背上一條摺得很整齊的毯子
    k.put("cabinet", 56, 11, { w: 60, d: 15, h: 15, c: WD, rows: [[1, 3, "s"]] }); k.at(56, 15, 10, 0, () => F.tv(k, { w: 40, h: 24, draw: q.tv || (C ? (g, w, h) => grad(g, 0, 0, w, h, ["#16202e", "#0b111b"]) : ART2D.drama(1)), stand: 1 })); k.mark("o24_tv", 50, 38, 13); k.put("plant", 92, 11, { kind: "fern", pot: "#ffffff", size: .8 });
    const [sx, sz, sr] = q.sofa || [56, 62, 180]; k.at(sx, 0, sz, sr, () => { F.sofa(k, { w: 62, n: 3, c: RUST, cu: ["#ffd98a", "#f6e6c4"] }); if (k.id === "paper"){ k.use("fabric"); k.box(0, 3, -16, 60, 21, 1.4, k.c(RUST), { r: .8 }); } }); if (q.blanket !== 0) k.at(76, k.toy ? 27.4 : 23.8, 73, 0, () => throwover(k, 15, 11, k.toy ? 6.4 : 4.4, k.c("#ffe4a4")));
    // 鋼琴、琴椅
    k.at(127, 0, 9, 0, () => F.uprightpiano(k, { w: 47, ...(q.score !== undefined ? { score: q.score } : {}) })); k.mark("o24_piano", 133, 36, 15); if (q.piano) k.at(127, 0, 9, 0, () => q.piano(k)); k.at(133, 0, 34, 0, () => { k.use("wood"); S2.forEach(x => S2.forEach(z => k.box(x * 8, 0, z * 3.6, 1.8, 9.6, 1.8, k.c(DKW, -.14), { r: .4 }))); k.box(0, 9, 0, 19, 1.6, 9.6, k.c(DKW), { r: .5 }); k.use("fabric"); k.pad(0, 10.2, 0, 18, 2.4, 8.8, k.c("#c8685a"), { e1: .5, e2: .3 }); });
    // 櫃子上的零用金鐵罐、記帳本
    const tz = CAM ? 7 : 0; k.put("cabinet", 170, 10 + tz, { w: 27, d: 15, h: 18, c: DKW, rows: [[1, 1, "d"], [1, 2, "s"]] }); if (q.tin === 0){ if (q.top) q.top(k); } else { k.at(164, 18, 11 + tz, -6, () => F.cointin(k, { lid: C ? (t, o) => o.lid || 0 : tin })); k.at(177, 18, 12 + tz, 6, () => F.ledger(k, { w: 10, d: 8, c: "#4a7a9a" })); } k.mark("o24_tin", 164, 32, 13);
    // 窗邊的空輪椅，扶手上半顆剝好的橘子；一張單人椅
    if (q.wheel) q.wheel(k); else k.at(236, 0, 17, 14, () => { F.wheelchair(k, { c: "#5f8fc0" }); const g = k.part(TALK ? -6.8 : 6.8, 15.2, 1.6, () => F.halforange(k, { r: 2.3 })); if (TALK) show(g, o => o.line === undefined || o.line >= STANDUP)(k); }); k.mark("d24_window", 246, 24, 20); const [ax, az, ar] = q.arm || (TALK ? [204, 24, 8] : [210, 50, -72]); k.at(ax, 0, az, ar, () => F.carechair(k, { c: C3("#8fc4a0", "#98c8a8", "#6fa884"), blanket: 0 }));
    if (C){ ceil(k, 214, 44, .72, "#ffe6bc"); if (CAM) k.light(58, 28, 40, { c: "#bfe0ff", k: .2, s: 0, on: o => !!o.glow }); } else { ceil(k, 60, 40, .8, "#fff0d2"); ceil(k, 150, 44, .8, "#fff0d2"); ceil(k, 236, 46, .75, "#fff0d2"); }
    if (q.more) q.more(k);
    return { ...(C ? HALF : q.sky ? SKY3.inside(q.sky) : amb(ph)), stand: { o24_piano: [101, 98], o24_tv: [15, 100], d24_cam: [15, 96], o24_tin: [190, 94] }, tags: { lobby: [282, 22, 58] }, poses: C ? [] : [{ at: [210, 110], x: 208, z: 50 + sitz(k) * .4, up: k.v(2.6, 1), head: -56, turn: 14 }],
      dress: (p, o) => !o.cast ? null : p.id === "xuzy" ? (o.line === undefined || o.line < STANDUP ? { x: 204, y: 60 + 25 + sitz(k) * .4, up: k.v(2.6, 1), head: -8, ...CLIP3.pose("sit+hold@orange24", looksFor("xuzy")), talking: p.act === "talk" } : { x: 208, y: 60 + 50, head: -52 }) : p.id === "xu" ? (o.line >= LOOKOUT ? { x: 182, y: 60 + 36, head: 144 } : { x: 164, y: 60 + 48, head: 58 }) : { x: 134, y: 60 + 62, head: 58 },
      shot: (ppl, o) => o.cast ? { x: 182, y: 60 + 36, w: 168, pitch: 14, up: 27 } : null };
  };
  room("anhe", "lounge", (k, ph) => LOUNGE24(k, ph), o => o.cast ? "E" : ""); CG3.anhe24 = { lobby: LOBBY24, lounge: LOUNGE24 };

  /* ---------- 員工休息室（第二段）：一排鐵皮置物櫃、長椅、熱水瓶和一排泡麵的空碗 ---------- */
  const ROSTER24 = (g, w, h) => { R(g, 0, 0, w, h, "#fff3b8"); T(g, "一月班表", w / 2, h * .13, h * .13, "#8a4a2a", { b: 900 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) R(g, w * (.06 + j * .128), h * (.26 + i * .14), w * .11, h * .11, ["#ffffff", "#ffd0a8", "#c8e0f8"][(i * 3 + j * 2) % 5 % 3]); };
  const TUITION = LINES("#fffdf6", [["高雄　大學", 1.1, "#2f5f9a"], ["學費單", 1.5, "#2b3350"], ["NT$ ───", 1, "#c8302a"]]);
  room("anhe", "staff", (k, ph) => {
    const own = opened(k, "o24_piggy", "rummage", 82, 32, 22), STEELW = C3("#dfe6df", "#e1e7e1", "#c6d0c8", "#e6e6d4");
    k.room({ h: 58, wall: { c: STEELW, base: C3("#8fa9a0", "#98afa6", "#738f85"), crown: "#ffffff", dado: { h: 16, c: C3("#a9c4ba", "#afc8be", "#8dab9f", "#b4c8b4"), kind: "paint", rail: C3("#7f9c92", "#88a39a", "#688579") } }, ...pale(k, "#f4f2dc", "#c4dcc4", { h: 16, kind: "paint", rail: "=#8fae9c" }), floor: { kind: "check", c: C3("#d8dccc", "#dadece", "#bfc5b4", "#dedcc4"), c2: C3("#cbd0c0", "#ced3c4", "#b2b9a8", "#d2d0b8"), size: 16 }, doors: { lobby: { kind: "skip" } }, gap: [[86, 122]], lip: C3("#8fa9a0", "#98afa6", "#738f85") });
    // 置物櫃：貼著名字，有一格貼著徵人的舊紙條；阿蘭那一格裡面一隻小豬存錢筒
    k.at(62, 0, 7, 0, () => F.doorlockers(k, { names: ["小玉", "靜宜", "阿蘭", "", "麗珠", "老廖"], u: 17, h: 48, d: 12, open: [undefined, undefined, own], f: [0, 0, q => { q.use("paper"); q.at(-2, .2, -1, 8, () => sheet(q, 0, 0, 0, 0, 7, 8, TUITION)); q.use("paint"); q.box(0, 19, 0, 14, 1, 9, "=#7f93ad", { r: .1, seg: 1 }); q.at(0, 20, -1, 8, () => F.piggybank(q, {}), .68); q.at(0, 39, -1, 0, () => F.jacket ? F.jacket(q, { h: 16, c: "#e8a4b4" }) : 0, .6); }] })); k.mark("o24_piggy", 54, 33, 15); k.mark("o24_lockers", 78, 45, 15); k.tilt(78, 24, 14.4, 0, 0, -4, () => { k.use("paper"); k.box(0, 0, 0, 12, 13, .3, "=#f3dc92", { r: .1, seg: 1 }); k.pic(0, .3, .2, 11.4, 12.2, LINES("#f3dc92", [["徵", 1.5, "#a8452f"], ["照服員", 1.35, "#5a4030"], ["待遇優", 1.2, "#5a4030"]]), { k: 18 }); });
    // 小桌子：熱水瓶、大夜班吃完的泡麵碗
    k.put("table", 172, 22, { w: 62, d: 21, h: 17, c: WD }); k.at(150, 17, 20, 8, () => F.thermopot(k, {}), .92); k.mark("d24_kettle", 150, 38, 22); [[165, 24], [178, 19], [190, 25]].forEach(([x, z], i) => k.at(x, 17, z, i * 30 - 20, () => F.ramen(k, { done: 1, c: ["#e8503f", "#3f8fd0", "#e8a43a"][i] }), .82)); k.put("poster", 170, 1.4, { y: 31, w: 25, h: 20, draw: ROSTER24 }); k.put("wallClock", 138, 1, { y: 44, r: 5 });
    [[156, 42, 172], [188, 43, 190]].forEach(([x, z, a]) => k.at(x, 0, z, a, () => F.plasstool(k, { c: "#f0a84a" })));
    // 長椅、雨鞋、傘
    k.put("bench", 52, 50, { w: 66, c: DKW }); k.at(118, 0, 9, 0, () => F.plant(k, { kind: "snake", pot: "#f4e6d2" })); doormat(k, 104, 66, 32, 10, C3("#7fa890", "#88ae98", "#5f8a72")); k.put("bin", 212, 12, { c: "#7fa0b4", r: 5.6, h: 14, junk: [] }); k.at(206, 0, 56, -40, () => F.chair(k, { c: "#c99868" }));
    ceil(k, 60, 40, .85, "#fff6e2"); ceil(k, 164, 40, .85, "#fff6e2");
    return { ...amb(1), stand: { o24_piggy: [82, 88], o24_lockers: [100, 92] }, poses: [{ at: [64, 116], x: 40, z: 51 + sitz(k) * .4, up: k.v(1.6, .4), head: 20 }] };
  }, () => got("o24_piggy") ? "P" : "");

  /* =========================================================
     何美玲的家：客廳正中間還留著父親的電動病床；鑑識中心
     ========================================================= */
  const CITY24 = (g, w, h) => { grad(g, 0, 0, w, h, ["#1b2446", "#2d3864", "#454e78"]); const q = K.rng(12); [[0, .4, .2], [.18, .3, .16], [.32, .5, .2], [.5, .26, .18], [.66, .42, .16], [.8, .34, .2]].forEach(([x, y, u], i) => { R(g, w * x, h * y, w * u, h * (1 - y), ["#333c62", "#3a4470", "#2e3759"][i % 3]); for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) if (q() < .5) R(g, w * (x + u * (.16 + a * .28)), h * (y + .08 + b * .13), w * u * .14, h * .06, ["#ffd98a", "#ffc46a", "#cfe4ff"][q() * 3 | 0]); }); for (let i = 0; i < 46; i++){ const x = q() * w, y = q() * h; L(g, [[x, y], [x - h * .02, y + h * .1]], "rgba(190,208,240,.42)", h * .007); } };
  const AWARD = t => (g, w, h) => { R(g, 0, 0, w, h, "#fff8e2"); g.strokeStyle = "#e0ad46"; g.lineWidth = h * .05; g.strokeRect(w * .05, h * .07, w * .9, h * .86); T(g, "獎　狀", w / 2, h * .27, h * .2, "#c8302a", { b: 900 }); T(g, t, w / 2, h * .52, h * .14, "#2b3350", { b: 800 }); scrib(g, w * .2, h * .66, w * .4, 2, h * .08, "#a8a08a"); O(g, w * .78, h * .74, h * .09, "rgba(216,56,44,.8)"); };
  const HOMEBOOK = (g, w, h) => { R(g, 0, 0, w, h, "#3f78c8"); RR(g, w * .1, h * .12, w * .8, h * .5, w * .04, "#fffdf4"); ["等我", "不能說話", "的時候"].forEach((t, i) => T(g, t, w / 2, h * (.22 + i * .15), w * .17, "#2b3350", { b: 900 })); T(g, "數學作業簿", w / 2, h * .78, w * .13, "#dce9fb", { b: 700 }); };
  room("meihome", "mhome", (k, ph) => {
    const bag = opened(k, "o24_crusher", "rummage", 180, 72, 18), seen = () => got("o24_crusher"), WALLP = C3("#fbe3d4", "#f9e4d8", "#ecd0c0");
    k.room({ h: 58, wall: { c: WALLP, pat: "dot", pc: C3("#f7d6c6", "#f6dacc", "#e4c4b2"), base: WD, crown: "#ffffff" }, ...(k.comic ? { side: { c: "=#ffe8da", pc: "=#ffdccb" } } : {}), floor: { kind: "plank", c: C3("#dfbb8c", "#dfbf94", "#c6a273"), size: 14 }, win: [{ x: 204, y: 21, w: 58, h: 31, view: CITY24, frame: "#ffffff", nx: 2, curtain: "#a9c8a0", open: .92 }], gap: [[18, 58]], lip: WD });
    // 停在去年九月的月曆、書架上一本數學作業簿
    k.put("calendar", 19, .8, { y: 24, w: 20, h: 26, draw: ART2D.calendar({ m: "九月", first: 2, days: 30, notes: { 12: "入住安和" }, c: "#c8563a" }) }); k.mark("d24_calendar", 19, 46, 4);
    k.put("shelf", 56, 7.4, { w: 40, d: 13, h: 47, n: 4, c: WD }); k.tilt(60, 35.6, 14.6, 0, -8, 0, () => { k.use("paper"); k.box(0, 0, 0, 7.6, 9.6, .8, "=#3f78c8", { r: .2, seg: 1 }); k.pic(0, .1, .46, 7.4, 9.4, HOMEBOOK, { k: 26 }); }); k.mark("o24_notes", 60, 44, 17);
    // 空的病床：床單鋪得很平；牆上三張獎狀
    k.put("rug", 118, 34, { w: 88, d: 46, c: C3("#e8a48c", "#e7ab96", "#cf8a72"), c2: "#fbe8d4" }); sickbed(k, 118, 30, false, { c: "#c4dcc8" }); k.mark("o24_hbed", 106, 22, 34); ["數學競賽", "模範老師", "全勤獎"].forEach((t, i) => k.put("frame", 98 + i * 24, 1, { y: 35 + i % 2 * 2, w: 20, h: 15, c: "#a87450", draw: AWARD(t) }));
    k.at(92, 0, 7, 0, () => F.cabinet(k, { w: 20, d: 12, h: 18, c: WD, rows: [[1, 1, "d"], [1, 1, "s"]] })); k.at(92, 18, 7, 6, () => F.photo(k, { draw: GRADPIC }));
    // 餐桌：她每天背的大包包、磨藥器、空的鋁箔；一杯水、一排藥袋
    k.put("table", 206, 44, { w: 66, d: 26, h: 17, c: C3("#c98f62", "#cc9870", "#a8734a") }); k.at(186, 17, 41, -8, () => F.totebag(k, { open: bag })); [[201, 49, 0], [212, 51.6, -14]].forEach(([x, z, a], i) => show(k.part(x, 17.1, z, () => k.at(0, 0, 0, a, () => i ? F.blister(k, {}) : F.pillcrusher(k, {}), 1.2)), seen)(k)); k.mark("o24_crusher", 186, 42, 44);
    k.at(214, 17, 38, 0, () => F.glass(k, { h: 7, fill: "#bfe4f4", lv: .75 })); k.at(228, 17, 37, 4, () => F.medbags(k, { n: 3, u: 6.6 }), .96); k.mark("d24_cup", 222, 31, 41);
    [[208, 23, 0], [214, 68, 176]].forEach(([x, z, a]) => k.at(x, 0, z, a, () => F.chair(k, { c: "#b9784a", seat: "#8fb8a0" }))); k.put("plant", 246, 10, { kind: "leaf", pot: "#ffffff" }); k.at(38, 0, 72, 0, () => doormat(k, 0, 0, 30, 12, C3("#c98f7a", "#ca9684", "#a8705c")));
    ceil(k, 70, 40, .8, "#ffe9c8"); ceil(k, 190, 44, .85, "#ffe9c8");
    return { ...SKY3.lit("night", "warm"), stand: { o24_crusher: [178, 132], o24_notes: [36, 96], d24_calendar: [36, 96], o24_hbed: [130, 118] }, poses: [{ at: [190, 136], x: 208, z: 23 + sitz(k) * .3, up: k.v(1.4, .4), head: -10 }] };
  }, () => got("o24_crusher") ? "B" : "");

  /* ---------- 鑑識中心：殯儀館送來的證物袋、托盤上貼著標籤的空針 ---------- */
  const CHART24 = (g, w, h) => { R(g, 0, 0, w, h, "#f7fbff"); T(g, "藥物分析", w / 2, h * .1, h * .1, "#2f5f8a", { b: 900 }); L(g, [[w * .1, h * .2], [w * .1, h * .84], [w * .93, h * .84]], "#5a6a84", h * .014); const pts = []; for (let i = 0; i <= 60; i++){ const u = i / 60, y = .8 - .5 * Math.exp(-(((u - .58) / .03) ** 2)) - .14 * Math.exp(-(((u - .3) / .03) ** 2)) - .07 * Math.exp(-(((u - .82) / .04) ** 2)); pts.push([w * (.1 + u * .82), h * y]); } L(g, pts, "#d8433a", h * .018); R(g, w * .14, h * .9, w * .5, h * .03, "#a9b8c8"); };
  room("lab", "lab", (k, ph) => {
    const back = CG3.lab(k, ph, { wall: q => q.put("frame", 203, 1, { y: 21, w: 52, h: 33, c: C3("#5b7894", "#64809a", "#4a637c"), m: .8, draw: CHART24 }), bench: q => {
      q.at(52, 18, 36, -4, () => { F.evidenceBag(q, {}); q.at(0, .5, 1.8, 0, () => F.feedtube(q, { r: 2.6 }), .8); }, 1.7);
      q.at(88, 18, 36, 4, () => { q.use("metal"); q.box(0, 0, 0, 27, 1, 15, "=#d5dee6", { r: .8 }); q.box(0, .9, 0, 24.6, .3, 12.6, "=#b9c6d2", { r: .4, seg: 1 }); S2.forEach(s => { q.box(s * 13.2, .6, 0, .8, 1.6, 15, "=#e6edf2", { r: .3, seg: 1 }); q.box(0, .6, s * 7.2, 27, 1.6, .8, "=#e6edf2", { r: .3, seg: 1 }); }); q.at(-1, 1.3, 0, -8, () => F.feedsyringe(q, { l: 14, r: 1.9, t: "301 浴室" })); }); } });
    k.mark("o24_tube2", 52, 26, 40); k.mark("d24_tray", 88, 26, 40);
    return { ...back, stand: { ...back.stand, o24_tube2: [92, 114], d24_tray: [98, 114] }, poses: [{ at: [124, 118], x: 130, z: 60, head: -34 }, { at: [210, 96], x: 210, z: 42 }] };
  });

  /* =========================================================
     片段：交誼廳天花板角落的監視器（00:30–01:40）
     ========================================================= */
  const { at: now, within, soft, lerp, glide, vw, pov, cast, either, say: SAY, fade } = CLIP3.kit, high = () => E3.style === "toy" || E3.style === "block", IN = { tall: 1 }, P60 = (x, z, h) => [x, z + 60, h || 0];
  // 手上拿的：大包包、一片十四顆的鋁箔、一把硬幣、裝著空針的小托盤、夜間登記簿
  const flatItem = (two, f, c) => ({ way: "flat", c: c || "", two, f });
  Object.assign(CLIP3.ITEM, {
    tote24: { way: "hang", c: "", f(k){ k.at(0, -14.6, 0, 90, () => F.totebag(k, { w: 14.6, h: 10.4, d: 6.4 })); } },
    strip24: flatItem([3.4, 0, 2], k => k.at(0, 0, 0, 0, () => F.blister(k, { used: 0, u: 1.3 }))),
    coins24: { way: "up", c: "", f(k){ k.use("metal"); [[-.7, 0, .3], [.6, .2, -.2], [0, .7, .5], [.3, 1.1, -.3]].forEach(([x, y, z], i) => k.tilt(x, y, z, i * 40, 60 + i * 20, 0, () => k.rod([0, 0, 0], [0, .3, 0], .95, i % 2 ? "=#ffd15a" : "=#e8b23c", { seg: 14 }))); } },
    lapbag24: { way: "up", c: "", two: [6.4, 3.4, 3.4], f(k){ k.at(0, -8.4, 0, 0, () => F.totebag(k, { w: 14, h: 9, d: 6 })); } },
    orange24: { way: "up", c: "", two: [2.2, .8, 1.2], f(k){ F.halforange(k, { r: 2.3 }); } },
    tray24: { way: "up", c: "", two: [7.4, .8, 3.8], f: k => feedtray(k) },
    night24: flatItem([7, .4, 2.4], k => F.ledger(k, { w: 14, d: 9.4, c: "#8a5a3a", l: NIGHTLOG[0], r: NIGHTLOG[1] }))
  });
  // 一把一把：手伸進罐子，再放進圍裙的口袋（u＝0～1，來回三次）
  const SCOOP = u => u <= 0 || u >= 1 ? "stand" : u * 3 % 1 < .5 ? "stand+reach" : "stand+pocket@coins24";
  const LOUNGECAM = pov(6, 57, 24, -101, 21, 45, 60), onSofa = more => ({ line: [P60(56, 53, high() ? 4.4 : 2.4)], pose: "sit+text", head: 180, turn: 10, ...more });
  const LIVE24 = cast({
    "00:50:00": { lanC: q => { const u = q.k, w = within(u, .02, .62); return { line: [P60(298, 38), P60(262, 42), P60(230, 74), P60(186, 62)], k: w, head: w < 1 ? undefined : -112 + 58 * Math.sin(within(u, .64, .98) * Math.PI * 2) }; } },
    "00:52:00": { lanC: q => { const u = q.k, w = within(u, 0, .14); return { line: [P60(186, 62), P60(176, 33)], k: w, pose: w < 1 ? "stand" : SCOOP(within(u, .24, .92)), head: w < 1 ? undefined : -164 }; } },
    "00:55:00": { lanC: onSofa() },
    // 呼叫鈴響了：抬頭看了一眼，又低下頭
    "01:12:00": { lanC: q => { const u = within(q.k, .3, .38) - within(q.k, .62, .7); return onSofa({ nod: -26 * u, turn: 10 - 34 * u }); } },
    "01:40:00": { lanC: q => { const u = q.k, w = within(u, .24, 1); return u < .1 ? onSofa() : { line: [P60(60, 38), P60(112, 46), P60(178, 74), P60(236, 72), P60(262, 44), P60(300, 38)], k: w, pose: u < .24 ? "stand+pocket" : "stand", head: w > 0 ? undefined : 170 }; } }
  }, {
    room: () => "anhe/lounge", view: LOUNGECAM, split: q => now(q) === "00:52:00" && within(q.k, .16, .2) > 0 ? [{ room: "anhe/lounge", who: ["lanC"], view: LOUNGECAM, rect: [0, 0, 1, 1] }, { room: "anhe/lounge", who: ["lanC"], view: pov(6, 57, 24, -89, 10.6, 17, 60, 1.5), rect: [.015, .4, .42, .5], name: "放大" }] : undefined,
    opt: q => ({ phase: 1, set: "cam", glow: /^00:55|^01:12/.test(now(q)), lid: now(q) === "00:52:00" ? within(q.k, .16, .24) - within(q.k, .92, .98) : 0 }),
    over: (g, w, h, q, scr) => { if (now(q) === "01:12:00") SAY(g, w, h, scr(284, 46, 38), "叮──叮──", fade(q.k, .16, .66), -.06, .02); }
  });

  /* ---------- 真相重現 ---------- */
  const LOBBY = "anhe/lobby", STN = "anhe/station", R301 = "anhe/r301", BAG = "&tote24";
  const RP24 = CLIP3.cuts({
    // 背著每天都背的大包包進來，在訪客登記簿上寫下名字
    "19:50:00": q => { const u = q.k, w = within(u, .02, .34); return { room: LOBBY, view: glide(vw(142, 52, 176, 15, 25, 22), vw(122, 42, 112, 16, 25, 46), soft(within(u, .1, .5))), opt: { ...IN, phase: 1 }, who: { meiC: { at: [[156, 100], [140, 72], [108, 50]], u: w, pose: w < 1 ? "stand+carry:L@tote24" : u < .9 ? "stand+write@pen" + BAG : "stand+carry:L@tote24", head: w < 1 ? undefined : 128, turn: 36 } } }; },
    // 305 的呼叫鈴響了：兩個人跑過去，藥車的抽屜開著
    "22:20:00": q => { const u = q.k, run = within(u, .3, .62), late = within(u, .34, .7); return { room: STN, view: glide(vw(178, 40, 196, 15, 26, 0), vw(238, 40, 104, 17, 25, 0), soft(within(u, .56, .92))), opt: { ...IN, phase: 1, bell: u > .14, drawer: true }, door: to => to === "r305" ? within(u, .4, .5) - within(u, .8, .92) : 0, who: {
      jingC: run < 1 ? { at: [[214, 62], [212, 26], [236, 12], [238, -8]], u: run, pose: u < .3 ? "stand+look" : "stand", head: u < .16 ? 128 : u < .3 ? 172 : undefined, turn: 20, mood: "worried" } : null,
      lanC: late < 1 ? { at: [[128, 62], [206, 62], [210, 26], [234, 12], [238, -8]], u: late, head: u < .16 ? 60 : u < .34 ? 150 : undefined, mood: "worried" } : null } }; },
    // 從走廊另一頭走過來，從開著的抽屜拿走一整片鋁箔
    "22:22:00": q => { const u = q.k, w = within(u, .04, .42), off = within(u, .86, 1); return { room: STN, view: glide(vw(244, 44, 150, 15, 25, 16), vw(234, 48, 92, 16, 25, 30), soft(within(u, .3, .6))), opt: { ...IN, phase: 1, bell: true, drawer: true }, door: to => to === "r301" ? within(u, 0, .08) - within(u, .2, .3) : 0, who: { meiC: { at: off ? [[222, 64], [240, 76], [262, 74]] : [[288, -8], [288, 22], [270, 72], [222, 64]], u: off || w, pose: w < 1 || off ? "stand+carry:L@tote24" : u < .6 ? "stand+reach" + "@none" + BAG : u < .8 ? "stand+cup@strip24" + BAG : "stand+pocket" + "@none" + BAG, head: w < 1 || off ? undefined : 116, turn: 26, mood: "sad" } } }; },
    // 301：她坐在床邊握著他的手；平板上一個字一個字打出來
    "22:31:00": q => { const u = q.k, w = within(u, 0, .3), typed = u < .52 ? 0 : u < .6 ? 1 : u < .68 ? 2 : 3, view = glide(vw(192, 36, 156, 15, 26, 0), vw(172, 34, 104, 15, 27, 0), soft(within(u, .16, .46))), opt = { ...IN, phase: 0, set: "eve", put: w >= 1, typed }; return { room: R301, view, opt, split: u > .5 ? [{ room: R301, who: ["meiC"], view, rect: [0, 0, 1, 1] }, { room: R301, who: [], view: vw(183.4, 12, 15.4, 8, 33.4, -8), rect: [.655, .13, .32, .36], name: "放大" }] : undefined, who: { meiC: w < 1 ? { at: [[262, 30], [236, 52], [186, 56]], u: w, pose: "stand+hold@tray24", mood: "sad" } : { at: [[184, 47, 2]], pose: "sit+reach", head: -44, turn: -10, nod: 8, mood: "cry" } } }; },
    // 按鈴、開門，在夜間登記簿上簽名，走出去
    "22:40:00": q => { const u = q.k, out = within(u, .66, 1); return { room: LOBBY, view: glide(vw(160, 62, 128, 15, 25, 0), vw(158, 64, 104, 15, 26, 0), soft(within(u, 0, .4))), opt: { ...IN, phase: 1 }, who: { liaoC: { at: [[176, 66]], pose: "stand+hold@night24", head: -78, turn: 14 }, meiC: { at: [[150, 66], [128, 84], [104, 112]], u: out, pose: u > .1 && u < .58 ? "stand+write@pen" + BAG : "stand+carry:L@tote24", head: out ? undefined : 76, turn: 20, mood: u < .58 ? "sad" : "cry" } } }; },
    // 另一件錯事：零用金罐裡的硬幣
    "00:52:00": q => { const u = q.k, w = within(u, 0, .16); return { room: "anhe/lounge", view: glide(vw(170, 26, 140, 15, 25, 20), vw(166, 20, 92, 16, 26, 32), soft(within(u, .1, .6))), opt: { ...IN, phase: 1, lid: within(u, .18, .26) }, who: { lanC: { at: [[190, 62], [156, 31]], u: w, pose: w < 1 ? "stand" : SCOOP(within(u, .28, .96)), head: w < 1 ? undefined : 142, turn: 26 } } }; },
    // 早上來給藥：量不到脈搏，慢慢低下頭
    "06:00:00": q => { const u = q.k, w = within(u, 0, .3), low = within(u, .7, .82); return { room: R301, view: glide(vw(156, 40, 150, 15, 26, -10), vw(160, 34, 104, 15, 26, -16), soft(within(u, .14, .6))), opt: { ...IN, phase: 0, set: "dawn" }, who: { jingC: { at: [[92, 82], [134, 74], [166, 58]], u: w, pose: w < 1 ? "stand+hold@papercup" : low > .5 ? "stand+none" : "stand+wrist", head: w < 1 ? undefined : -112, turn: 24, nod: 16 * low, mood: low > .3 ? "sad" : w < 1 ? "plain" : "shock" } } }; }
  }, { over: (g, w, h, q, scr) => { if (now(q) === "22:20:00") SAY(g, w, h, scr(160, 48, 4), "叮──叮──", fade(q.k, .14, .5), .02, .02); } });
  CLIP3.stage("anhe:c24_lounge", either(LIVE24, RP24)); ["c24_lobby", "c24_station", "c24_301"].forEach(id => CLIP3.stage("anhe:" + id, RP24));
})();
