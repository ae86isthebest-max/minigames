/* =========================================================
   第 15 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case15_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 第 1 天是凌晨，第 2 天是白天
   - 五樓走廊、一樓的樓梯、趙家在 style3d/base3.js；答錄機、鐵柵門、保溫台這些在 style3d/flat3.js
   ========================================================= */
(() => {
  const EP15 = typeof CASES !== "undefined" && CASES.find(c => c.id === "safehouse");
  if (!EP15 || !EP15.world || !EP15.world.safehouse || !EP15.world.safehouse.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, RR, T, O, L, P, V: grad, bust } = ART2D, LINES = ART2D.lines, F = FURN, Y1 = 17.5;
  const { ceil, C3, sheet, pinned, sticky, rows, scrib, doormat } = NOTE3, room = NOTE3.room("safehouse");
  const sitz = k => k.id === "paper" ? 7 : 0;      // 紙雕風的人是一張紙：坐在側著的椅子上要往前一點，才不會被椅面擋住
  const has = C15T.has, lookOf = id => EP15.suspects.find(q => q.id === id).look, W = EP15.looks;

  /* ---------- 人物：林志豪第一天是制服（袖子捲起來），第二天換便服；黎光耀的袖子捲到手肘 ---------- */
  const NAVY = { uniform: 1, top: "=#44619c", bottom: "=#2c3a5c" };
  Object.assign(lookOf("lin"), { d3: { ...NAVY, rolled: "both" } }); lookOf("lin").byPhase[1].d3 = {}; W.linC.d3 = NAVY; lookOf("li").d3 = { rolled: "both" };
  lookOf("yijun").d3 = { coat: "=#3b4468", bottom: "=#353c58" }; lookOf("qing").d3 = { bottom: "=#4a5a8c" };
  ["zhaoC", "zhaoR", "zhaoX"].forEach(id => { W[id].d3 = { flip: "#4a5a7a" }; }); W.jieC.hat3 = "moto"; ["emtC", "emtD"].forEach(id => { W[id].d3 = { band: "both" }; }); LOOK3.tailor(EP15, { capC: "zip" });

  /* =========================================================
     安全屋（民生路 88 號）
     ========================================================= */
  // 窗戶四個角的螺絲：蓋著一層白漆；gap＝只開了一條縫
  const screws = (k, x, y, w, h, c) => { k.use("noline"); [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([a, b]) => { const X = x + a * (w / 2 + 1.2), Y = y - 1.2 + b * (h + 2.4); k.ball(X, Y, 2.3, 1.25, 1.25, .7, c || "=#ffffff", { a: 14, b: 8 }); k.box(X, Y - .2, 2.9, 1.5, .34, .2, "=#a4adb8", { r: 0, seg: 1 }); }); };
  const gapline = (k, x, y, h) => { k.use("noline"); k.box(x, y, 1.2, 1.5, h, .5, "=#1c2438", { r: 0, seg: 1 }); };

  /* ---------- 1F 大門・管理室 ---------- */
  // 信箱：一戶一格，5F 在最上面；5A 沒有名字、塞滿廣告單，3A 用麥克筆寫著名字
  const BOXES = ["", "5B", "4A", "4B", "阿嬌", "3B", "2A", "2B", "1A", "1B"];
  const LOBCAM = [["大門", (g, w, h) => { grad(g, 0, 0, w, h, ["#4a5a66", "#7d8c96"]); R(g, w * .3, h * .16, w * .4, h * .6, "#a9c2d2"); R(g, w * .49, h * .16, w * .02, h * .6, "#3a4650"); }], ["電梯", (g, w, h) => { R(g, 0, 0, w, h, "#66757f"); R(g, w * .28, h * .16, w * .44, h * .84, "#c3ccd2"); R(g, w * .49, h * .16, w * .02, h * .84, "#5d6b75"); }], ["信箱", (g, w, h) => { R(g, 0, 0, w, h, "#8a978f"); for (let i = 0; i < 8; i++) R(g, w * (.14 + (i % 4) * .19), h * (.22 + (i >> 2) * .3), w * .16, h * .24, "#c0c8c4"); }], ["後門", (g, w, h) => { R(g, 0, 0, w, h, "#2f3a42"); R(g, w * .34, h * .2, w * .32, h * .7, "#4d5a64"); O(g, w * .6, h * .56, h * .04, "#c9a14e"); }]];
  room("safehouse", "lobby5", (k, ph) => {
    const CLIP = k.o.clip, night = CLIP || ph === 0, WD = C3("#b07f52", "#b4865c", "#8e6240"), DK = C3("#8a5f3c", "#8f6646", "#6c482c"), IN = C3("#cfd8d0", "#d3dbd4", "#b3beb6", "#c6d2c0");
    k.room({ h: 62, wall: CG3.oldwall(), floor: { kind: "terrazzo", c: C3("#d2ccbf", "#d6d1c6", "#b9b3a6", "#c8c2b2"), size: 60, chips: ["#f4efe4", "#a39c8e", "#8f9a92", "#b78f72"] }, holes: [[14, 90, 20, 50], [150, 180, 0, 46], [219, 279, 0, 52]], doors: { hall5: { kind: "skip" } }, gap: [[120, 168]], lip: CG3.OLDFLAT.BS, ...(CLIP ? { lip: 0 } : {}) });
    // 管理室的窗口：裡面是四格畫面的螢幕、一塊鑰匙板
    k.use("wall"); k.box(52, 18, -14, 80, 34, 1.4, IN, { r: 0, seg: 1 }); [13.2, 90.8].forEach(x => k.box(x, 18, -7, 1.6, 34, 14, sh(k.c(IN), -.1), { r: 0, seg: 1 })); k.box(52, 50, -7, 80, 1.4, 14, sh(k.c(IN), -.16), { r: 0, seg: 1 }); k.use("wood"); k.box(52, 18.4, -4, 80, 2, 18, WD, { r: k.v(.8, .3) }); [[14, 20], [90, 20]].forEach(([x, y]) => k.box(x, y, .6, 3, 31, 3.4, DK, { r: .6 })); k.box(52, 50, .6, 79, 3, 3.4, DK, { r: .6 });
    k.at(60, 20.4, -6, 0, () => F.monitor(k, { w: 34, h: 20, c: "#3a4252", draw: (g, w, h) => { R(g, 0, 0, w, h, "#10151c"); LOBCAM.forEach(([t, f], i) => { const x = i % 2 * w / 2 + w * .012, y = (i >> 1) * h / 2 + h * .016, a = w * .476, b = h * .468; g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); g.translate(x, y); f(g, a, b); T(g, t, a * .2, b * .14, b * .18, "#eaf4f8", { b: 800 }); g.restore(); }); } })); k.mark("cctv_lobby5", 60, 36, 0);
    k.at(28, 23.4, -12.6, 0, () => { F.keyrack(k, { w: 21, h: 16, cols: 4, rows: 1, miss: [3], tag: "#e8b23a" }); ["後門", "頂樓", "機房"].forEach((t, i) => k.pic(-7.9 + i * 5.25, 2, 2.4, 5, 3.2, LINES("#fffaf0", [[t, 1, "#3a4258"]]), { k: 26 })); k.pic(7.9, 5, 2.3, 4.6, 7, LINES("#fff2a0", [["警", 1, "#d8342a"], ["察", 1, "#d8342a"], ["自管", .8, "#d8342a"]]), { k: 24 }); }); k.mark("o15_keyboard", 28, 32, -8);
    // 窗口前面的木台：訪客登記簿、一支筆、「管理室」的牌子
    k.use("wood"); k.blob(54, 8, 70, 22); k.box(54, 0, 7, 62, 15.4, 11, DK, { r: k.v(.8, .3) }); k.box(54, 15.4, 7, 66, 2.2, 13.6, WD, { r: k.v(1, .4) }); k.pic(54, 4.4, 12.6, 26, 7, LINES("#5d7a68", [["管理室", 1, "#fffaf0"]]), { k: 12 });
    k.at(66, 17.6, 8, -3, () => F.ledger(k, { w: 18, d: 11, c: "#7a3a34", l: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "訪客登記", w / 2, h * .11, h * .11, "#3a4a5a", { b: 900 }); rows(g, ["14:20 水電", "16:05 瓦斯"], w * .08, h * .3, h * .2, h * .12, "#3a4a5a"); }, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); for (let i = 0; i < 5; i++) R(g, w * .1, h * (.24 + i * .15), w * .8, h * .012, "#c4cad4"); } })); k.mark("o15_visitor", 66, 19, 9); k.at(79, 17.6, 9, 28, () => { k.use("plain"); k.rod([-3, .5, 0], [3, .5, 0], .5, "#2f55c0"); });
    // 信箱、電梯
    k.at(120, 9, 0, 0, () => { F.mailboxes(k, { cols: 2, rows: 5, u: 18.4, v: 7.6, c: C3("#b3b8b4", "#b8bcb8", "#94998f", "#aab0a0"), tag: n => BOXES[n], full: [[0, "#f4e08a"], [8, "#fffaf0"]] }); k.use("noline"); [[-14, 35.4, "#f7b8c8", -9], [-5.4, 36, "#bfe3f4", 7]].forEach(([x, y, c, a]) => k.tilt(x, y, 4.6, 0, 22, a, () => k.box(0, -2.8, .4, 4.4, 5.6, .3, k.c(c), { r: .05, seg: 1 }))); [[-15, 9.6], [10, 24], [2, 17], [-4, 32], [14, 38.6]].forEach(([x, y], i) => k.pad(x, y, 4.02, 2.6 - i % 2, 1.3, .3, "=#a8683a", { e1: 1, e2: 1, a: 9, b: 5 })); k.pic(-2.9, 17.4, 4.1, 5, 3.3, LINES("#2f74c0", [["港務局", 1, "#ffffff"]]), { k: 26 }); }); k.mark("o15_mail", 120, 34, 6);
    k.at(165, 0, 0, 0, () => F.lift(k, { w: 30, h: 46, deep: 14, c: "#c3ccd4", f: "#8b97a3", n: "1", to: "hall5", floors: CLIP ? ["1", "2", "3", "4", "5"] : 0 })); k.mark("doc_elev", 165, 53, 4); k.put("extinguisher", 196, 6); pinned(k, 203, 25, 13, 17, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); R(g, 0, 0, w, h * .22, "#d8463a"); T(g, "公告", w / 2, h * .12, h * .14, "#ffffff", { b: 900 }); scrib(g, w * .12, h * .34, w * .76, 5, h * .12); }, 2, 1.5);
    // 樓梯口的鐵柵門：拉起來一半；監視器畫面裡（那天晚上）整排拉上
    CG3.wellup(k, 219, 279); k.at(CLIP ? 249 : 233, 0, 1.4, 0, () => F.foldgate(k, { w: CLIP ? 57 : 25, h: 49, n: CLIP ? 10 : 7, tw: 23, t: [["頂樓門已鎖", 1, "#2b2f45"], ["曬衣請洽管理員", .8, "#d8342a"]] })); k.use("metal"); [219, 279].forEach(x => k.box(x, 0, 1, 2.6, 52, 3, "#66727e", { r: .4 })); k.box(249, 50, 1, 62, 2.6, 3, "#66727e", { r: .4 }); k.mark("d15_stairs", 233, 30, 4);
    // 傘桶、綁好的舊報紙、廣告單的小桌、盆栽
    if (!CLIP) k.put("umbrellas", 21, 64, { c: "#5f7fa4", list: ["#2f3a4c", "#d8483c"] }).put("newsbundle", 45, 66, { ry: 6 }); k.put("table", 196, 34, { w: 25, d: 14, h: 15, c: WD }); [["#f7e08a", "搬家", 188, 33, -8], ["#fffaf0", "水電", 196.4, 35, 4], ["#f7b8c8", "補習", 204.6, 33.4, 11]].forEach(([c, t, x, z, a]) => sheet(k, x, 15.2, z, a, 7, 9.6, LINES(c, [[t, 1, "#3a4258"]]), k.c(c)));
    k.put("plant", 284, 76, { size: 1.15, kind: "leaf", pot: "#c86a4a" }); doormat(k, 144, 82, 44, 10, "#7a8a80");
    if (!CLIP && ph) k.put("rattan", 21, 30, { ry: 34, seat: "#d8705a" });
    ceil(k, 80, 40, 1, "#f4fbf4"); ceil(k, 220, 40, 1, "#f4fbf4");
    return { ...SKY3.lit(night ? "night" : "day", "cool"), view: 262, stand: { cctv_lobby5: [48, 84], o15_visitor: [68, 84], doc_elev: [165, 74] }, poses: CLIP ? [] : [{ at: [64, 84], act: "idle", x: 24, z: 34, head: 38 }, { at: [64, 84], act: "read", as: "sitNews", x: 21, z: 30 + sitz(k), up: k.v(4.4, 2.4), head: 34 }, { at: [150, 126], x: 178, z: 62, head: -26 }] };
  });

  /* ---------- 5F 走廊：值勤簿、沒動過的便當、螢幕朝下推到最邊邊的手機 ---------- */
  room("safehouse", "hall5", (k, ph) => ({ ...CG3.hall5(k, { night: ph === 0, tape: ph === 0 && !k.o.clip, to: { flat: "living", lift: "lobby5" }, desk(q){
    q.at(-9, 0, .4, 0, () => F.ledger(q, { w: 17, d: 11, c: "#2f5a86", l: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "看守登記", w / 2, h * .1, h * .11, "#3a4a5a", { b: 900 }); rows(g, ["20:00", "20:30", "21:00", "21:30", "22:20", "22:30"], w * .1, h * .24, h * .13, h * .1, "#3a4a5a"); }, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); rows(g, ["23:30", "00:30"], w * .1, h * .24, h * .13, h * .1, "#3a4a5a"); } })); q.mark("doc_guardlog", -9, 1.4, 1);
    q.at(6, 0, -2.4, 0, () => { q.use("plain"); q.turn(0, 0, 0, [[0, 0], [1.9, 0], [2.3, 6.2], [2.1, 6.4], [0, 6.2]], q.c("#4f86c8"), { seg: 20 }); q.turn(0, 6, 0, [[0, 0], [1.9, 0], [1.9, .3], [0, .3]], "=#6b3a1e", { seg: 18 }); });
    const phone = q.part(16.4, 0, 1.4, () => q.at(0, 0, 0, 12, () => { q.use("plain"); q.box(0, 0, 0, 4.6, .9, 8.4, "#2b3040", { r: .8 }); q.ball(-1.2, .9, -2.8, .6, .2, .6, "#8a97a6", { a: 10, b: 6 }); })), knife = q.part(12.4, 0, 5, () => q.at(0, 0, 0, 24, () => { q.use("plain"); q.box(0, 0, 0, 6.4, 1, 1.5, "=#30343f", { r: .4 }); q.box(2.6, .9, 0, .8, .4, .8, "=#c9d2de", { r: .1, seg: 1 }); })); q.mark("o15_lingame", 16.4, 1, 2);
    q.tick((t, o) => { phone.visible = !o.held; knife.visible = !!o.knife; });
  }, lunch(q){ q.use("plain"); q.box(0, 0, 0, 10, 3.4, 7.4, "#fffaf0", { r: .8 }); q.box(0, 3, 0, 10.4, .8, 7.8, q.c("#e8b04a"), { r: .4 }); q.box(0, 3.7, 0, 1.4, .3, 8, "#d8483e", { r: .1, seg: 1 }); } }), view: 262, stand: { cctv_hall5: [224, 84] },
    poses: [{ at: [112, 104], act: "sit", x: 107, z: 28 + sitz(k), up: k.v(4.4, 2.4), head: 58 }, { at: [182, 80], act: "write", x: 170, z: 30, head: 24 }, { at: [96, 78], act: "hold", x: 75, z: 14, head: 20 }, { at: [72, 88], act: "idle", x: 74, z: 58, head: 34 }] }));

  /* ---------- 客廳 ---------- */
  // 守則：四條；第一條旁邊有人用原子筆畫了一個小小的笑臉
  const RULES = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .2, "#d8463a"); T(g, "安全屋守則", w / 2, h * .11, h * .125, "#ffffff", { b: 900 }); ["一、不得對外撥打私人電話", "二、所有來電自動錄音", "三、看守每小時查看一次", "四、證人不得接觸家屬"].forEach((t, i) => T(g, t, w * .06, h * (.32 + i * .18), h * .083, "#2b3040", { a: "left", b: 800 })); T(g, "（叫餐除外）", w * .06, h * .405, h * .066, "#2b3040", { a: "left", b: 700 }); g.strokeStyle = "#2f55c0"; g.lineWidth = h * .014; g.beginPath(); g.arc(w * .62, h * .405, h * .042, 0, 7); g.stroke(); g.beginPath(); g.arc(w * .62, h * .41, h * .022, .3, 2.8); g.stroke(); [-1, 1].forEach(s => O(g, w * .62 + s * h * .015, h * .394, h * .006, "#2f55c0")); };
  // 電視：靜音重播的職棒
  const BASEBALL = (g, w, h) => { grad(g, 0, 0, w, h * .34, ["#1c3a5e", "#2f6a8a"]); for (let i = 0; i < 40; i++) O(g, (i * 37 % 100) / 100 * w, h * (.05 + (i * 53 % 24) / 100), h * .014, ["#ffd98a", "#ff9a8a", "#bfe3f4"][i % 3]); R(g, 0, h * .3, w, h * .7, "#3f9a55"); P(g, [[w * .5, h * .42], [w * .96, h * .82], [w * .5, h * 1.2], [w * .04, h * .82]], "#c98a52"); P(g, [[w * .5, h * .54], [w * .76, h * .8], [w * .5, h * 1.02], [w * .24, h * .8]], "#4aa862"); O(g, w * .5, h * .78, w * .05, "#c98a52", h * .035); [[.5, .7, "#ffffff"], [.3, .62, "#ffffff"], [.72, .62, "#d8463a"]].forEach(([x, y, c]) => { O(g, w * x, h * (y - .1), h * .034, "#e8b890"); RR(g, w * x - h * .034, h * (y - .07), h * .068, h * .12, h * .02, c); }); R(g, w * .03, h * .06, w * .3, h * .13, "rgba(16,24,40,.86)"); T(g, "7 下　4 : 3", w * .18, h * .13, h * .085, "#ffffff", { b: 900 }); RR(g, w * .8, h * .06, w * .15, h * .1, h * .02, "rgba(16,24,40,.86)"); T(g, "靜音", w * .875, h * .115, h * .07, "#ffd98a", { b: 900 }); };
  // 釘在便當袋上的外送單
  const ORDER15 = (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "阿華便當", w / 2, h * .12, h * .13, "#c8302a", { b: 900 }); [["21:52 電話", .32], ["排骨飯 ×1", .5], ["加辣", .66], ["88 號 5F", .84]].forEach(([t, y], i) => T(g, t, w * .5, h * y, h * (i === 2 ? .15 : .11), i === 2 ? "#d8342a" : "#2b3040", { b: 800 })); };
  room("safehouse", "living", (k, ph) => {
    const WL = C3("#ece5d2", "#ede7d8", "#d5ccb4", "#e2dabd"), BS = C3("#8d8573", "#938b7b", "#6d6555"), WD = C3("#a87750", "#ac7f5a", "#865c3b"), DK = C3("#8a5f40", "#8f664a", "#6b482f"), first = ph === 0;
    k.room({ h: 60, wall: { c: WL, base: BS, crown: "#fffaf0" }, floor: { kind: "lino", c: C3("#d8cbae", "#dbcfb5", "#bfb091", "#cdc09c"), size: 16 }, win: [{ x: 189, y: 16, w: 50, h: 30, view: SKY3.win(ph, "harbor"), frame: "#c6ced6", nx: 2 }], doors: { bedroom: { kind: "panel", c: C3("#cfa67c", "#d2ac86", "#ab8258"), frame: "#8f7355", H: 46, beyond: "#dcdccb" }, bath: { kind: "none", frame: "#f1ece0", H: 46, beyond: "#cfe4ea" }, hall5: {} }, lip: BS });
    // 水漬、守則、窗戶（鎖死，只有一條縫）
    k.use("noline"); [[20, 38, 7, 8], [92, 49, 8, 5], [222, 40, 5, 8]].forEach(([x, y, w, h]) => k.pad(x, y, 0, w, h, .5, sh(k.c(WL), -.08), { e1: 1, e2: 1, a: 14, b: 8 })); pinned(k, 64, 20, 30, 27, RULES, 0, .6); k.mark("o15_rules", 64, 36, 3); screws(k, 189, 16, 50, 30, "=#8d97a4"); gapline(k, 211.6, 17, 28); k.mark("o15_livewin", 189, 33, 4);
    // 矮櫃：白色市話、老式答錄機
    k.put("cabinet", 27, 10, { w: 38, d: 17, h: 16, c: WD, rows: [[1, 2, "d"]] }).put("phone", 16, 11, { y: 16, c: "#fffaf0", s: .9 }); k.at(35, 16, 11, 0, () => F.answerbox(k, { lcd: ["來電 23:12", "局代表號"] }), .94); k.mark("o15_machine", 35, 21, 12);
    // 電視櫃、電視、上面貼的便條
    k.put("cabinet", 123, 6.6, { w: 58, d: 12, h: 13, c: DK, rows: [[3, 1, "d"]] }); k.at(123, 13, 6, 0, () => F.tv(k, { w: 40, h: 25, draw: first ? BASEBALL : (g, w, h) => { R(g, 0, 0, w, h, "#1c2130"); P(g, [[w * .1, h], [w * .4, 0], [w * .52, 0], [w * .22, h]], "rgba(255,255,255,.07)"); } })); k.mark("o15_tv", 123, 28, 10); sticky(k, 123, 46, .8, 20, 9, ["22:00 以後", "音量 8 以下"], "#fff09a", -2);
    // 茶几：吃了一大半的便當、兩包撕開的辣椒醬、半杯麥茶、遙控器、釘在袋子上的單子
    k.at(0, 0, 2.6, 0, () => { k.put("table", 124, 38, { w: 74, d: 18, h: 13, c: WD, shelf: 1 }); k.at(104, 13, 38, 4, () => F.bento(k, {}), 1.15); k.mark("o15_bento", 104, 17, 39); [[117.4, 34.6, 16], [119, 41.4, -24]].forEach(([x, z, a]) => k.at(x, 13, z, a, () => F.chilipack(k, { open: 1 }), .8)); k.put("glass", 126, 36, { y: 13, h: 6.4, fill: "#b8763a", lv: .5 }); k.at(137, 13, 40, -76, () => { k.use("plain"); k.box(0, 0, 0, 3.6, 1.4, 11, "#2f3546", { r: .7 }); k.box(0, .9, 3.6, 3.8, .8, 3, "=#e8dcae", { r: .2, seg: 1 }); k.ball(0, 1.4, -3.8, .7, .3, .7, "#e8443a", { a: 10, b: 6 }); for (let i = 0; i < 6; i++) k.box((i % 2 - .5) * 1.5, 1.3, -1.8 + (i >> 1) * 1.5, .9, .4, .9, "=#c9d2de", { r: .1, seg: 1 }); }); k.mark("d15_remote", 137, 15, 41);
    k.at(151, 13, 38, -6, () => { F.plasticbag(k, { w: 13, h: 10, d: 7 }); k.tilt(0, 1.6, 4, 0, -10, 3, () => { k.use("plain"); k.box(0, 0, 0, 8.6, 9.6, .3, "#fffaf0", { r: .1, seg: 1 }); k.pic(0, .3, .18, 8.2, 9, ORDER15, { k: 22 }); }); }); k.mark("o15_order", 151, 20, 42); });
    // 沙發（背對著我們、面向電視）、假花、立扇
    k.at(124, 0, 67, 180, () => F.sofa(k, { w: 84, n: 2, c: C3("#7688a0", "#7f90a6", "#5a6b83") })); k.put("fan", 221, 9, { c: "#a8c4bc", h: 27, ry: -14 }); k.put("plant", 256, 70, { size: .74, kind: "bloom", pot: "#c9785a" });
    ceil(k, 80, 44, .9, "#fff2d2"); ceil(k, 200, 44, .9, "#fff2d2"); if (first) k.light(123, 28, 14, { c: "#9fe8b4", k: .3, s: 0 });
    return { ...SKY3.lit(ph, "warm"), view: 256, stand: { o15_machine: [30, 88], o15_tv: [166, 74] }, poses: [{ at: [196, 96], x: 200, z: 40, head: -20 }] };
  });

  /* ---------- 臥室 ---------- */
  // 三張信：藍色原子筆，字很大、歪歪的，有幾個字被水暈開
  const LETTER15 = i => (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); for (let j = 1; j < 8; j++) R(g, w * .06, h * (.06 + j * .118), w * .88, h * .006, "#c9d6ea"); [["給我的小船長：", "剛剛聽到妳的", "聲音了。爸爸", "好開心，又好", "難過。"], ["爸爸不是壞人，", "爸爸只是做錯", "了事。不要哭。", "妳想考警大，", "就去考。"], ["爸爸會一直", "再海上看妳。", "", "　——爸爸"]][i].forEach((t, j) => { g.save(); g.translate(w * .08, h * (.13 + j * .155)); g.rotate((j % 2 ? -.02 : .016) * (i + 1)); T(g, t, 0, 0, h * (.088 + i * .012), "#2a4ad0", { a: "left", b: 700 }); g.restore(); }); [[.6, .3], [.34, .62]].slice(0, i + 1).forEach(([x, y]) => O(g, w * x, h * y, h * .05, "rgba(110,150,230,.4)", h * .036)); };
  const PADDRAW = (g, w, h) => { R(g, 0, 0, w, h, "#fff4c4"); R(g, 0, 0, w, h * .12, "#e8a83a"); ["爸爸會一直", "再海上看妳"].forEach((t, i) => T(g, t, w / 2, h * (.36 + i * .18), h * .1, "#d6c58c", { b: 700 })); };
  // 護貝的照片：戴著船長帽的小女孩站在漁船的船頭
  const BOWGIRL = (g, w, h) => { grad(g, 0, 0, w, h * .6, ["#7cc8ee", "#dff3f6"]); R(g, 0, h * .56, w, h * .44, "#3f94c4"); P(g, [[w * .2, h], [w * .28, h * .66], [w * .74, h * .6], [w * .9, h]], "#f4f0e4"); P(g, [[w * .27, h * .7], [w * .745, h * .63], [w * .77, h * .7], [w * .26, h * .77]], "#d8463a"); bust(g, w * .5, h * .42, h * .17, { skin: "#fbd8bc", hair: "#2a211d", top: "#ffd24a", long: 1, laugh: 1 }); RR(g, w * .5 - h * .2, h * .16, h * .4, h * .13, h * .05, "#ffffff"); R(g, w * .5 - h * .18, h * .26, h * .36, h * .05, "#2b3a6a"); O(g, w * .5, h * .21, h * .03, "#f0c23a"); };
  const CAL15 = (g, w, h) => { const H = h * .66; g.save(); g.beginPath(); g.rect(0, 0, w, H); g.clip(); ART2D.calendar({ m: "10 月", first: 4, days: 31, c: "#3f6fb4", ring: [9, 12] })(g, w, H); g.restore(); R(g, 0, H, w, h - H, "#fffdf6"); T(g, "9 作證", w * .5, H + (h - H) * .2, h * .085, "#d8342a", { b: 900 }); T(g, "12 以晴模擬考", w * .5, H + (h - H) * .52, h * .075, "#2f55c0", { b: 900 }); T(g, "加油", w * .5, H + (h - H) * .82, h * .085, "#2f55c0", { b: 900 }); };
  room("safehouse", "bedroom", (k, ph) => {
    const WL = C3("#dfe5d9", "#e1e7dd", "#c5ccbd", "#d6e4c4"), BS = C3("#8a8d7c", "#909382", "#6a6d5d"), WD = C3("#ab7a52", "#af825c", "#885f3e"), first = ph === 0;
    k.room({ h: 60, wall: { c: WL, base: BS, crown: "#fffef6" }, floor: { kind: "parquet", c: C3("#cfa878", "#d2ae83", "#b08a5c", "#c9a066") }, win: [{ x: 204, y: 21, w: 36, h: 25, view: SKY3.win(ph, "harbor"), frame: "#c6ced6", nx: 2 }], lip: BS }); screws(k, 204, 21, 36, 25, "=#8d97a4"); gapline(k, 219.4, 22, 23);
    // 書桌：三張信、筆蓋沒蓋的藍色原子筆、便條本、檯燈、老花眼鏡盒
    k.put("desk", 52, 17, { w: 78, d: 25, h: Y1, c: WD, l: "drawers", r: "legs" }); k.at(20, Y1, 11, 24, () => F.deskLamp(k, { c: "#f2c14a", k: first ? .7 : 0 })); [0, 1, 2].forEach(i => sheet(k, 32.6 + i * 6.4, Y1 + i * .3, 18.4 + (i % 2) * 1.4, -9 + i * 8, 12.4, 16, LETTER15(i))); k.mark("o15_letter", 36, 19, 19);
    k.at(56.4, Y1, 19, 12, () => { k.use("plain"); k.rod([0, .75, -5], [0, .75, 3.6], .75, "=#2f62d8", { seg: 12 }); k.rod([0, .75, 3.6], [0, .75, 5.2], .42, "=#c9d2de", { seg: 10 }); k.at(3, 0, -2, 40, () => k.rod([-1.8, .75, 0], [1.8, .75, 0], .85, "=#1f45a8", { seg: 12 })); }); k.mark("o15_pen", 57, 19, 20);
    k.at(69, Y1, 18, -5, () => { k.use("plain"); k.box(0, 0, 0, 11, 1.8, 14, "#fff4c4", { r: .2, seg: 1 }); k.pic(0, 1.84, 0, 10.6, 13.6, PADDRAW, { lay: 1, k: 18 }); }); k.mark("o15_pad", 70, 20, 19); k.at(83, Y1, 15, 14, () => { k.use("plain"); k.pad(0, 0, 0, 12, 3, 5.4, "#3f4658", { e1: .4, e2: .3 }); k.box(0, 1.4, 2.6, 11, .3, .3, "=#8b95a6", { r: .1, seg: 1 }); });
    k.at(24, 0, 52, 152, () => F.chair(k, { c: WD, seat: "#8a9a86" }));
    // 月曆、床（被子摺成豆腐乾）、枕頭、行李袋
    k.at(131, 19, 1, 0, () => { k.use("plain"); k.box(0, 0, 0, 23, 29, .6, "#fffdf6", { r: .2, seg: 1 }); k.pic(0, .3, .36, 22.4, 28.2, CAL15); k.use("metal"); k.box(0, 28.4, .2, 23.6, 1.4, 1.2, "steel", { r: .4 }); }); k.mark("o15_cal", 131, 35, 4);
    k.put("bed", 208, 35, { w: 74, d: 62, n: 2, c: WD, cover: C3("#a9b9cc", "#afbdcd", "#8496ac"), sheet: "#ffffff", h: 24 }); k.at(208, 13.4, 36, 0, () => F.tofuquilt(k, { w: 30, d: 18 })); k.mark("d15_sheets", 208, 23, 40); const slip = k.part(199, 15, 18.6, () => { k.use("plain"); k.tilt(0, 0, 0, 18, -64, 0, () => k.box(0, 0, 0, 6.6, 6, .5, "#fffdf2", { r: .1, seg: 1 })); }); k.tick(() => { slip.visible = has("arc:c_zhao_promise") || has("o15_letter2"); }); k.mark("o15_letter2", 199, 18, 17);
    k.put("packedbag", 120, 44, { ry: -6, photo: BOWGIRL }); k.mark("o15_bag", 121, 14, 48);
    ceil(k, 70, 44, first ? .55 : .85, "#fff2d2"); ceil(k, 190, 44, first ? .55 : .85, "#fff2d2");
    return { ...SKY3.lit(ph, "warm"), view: 250, stand: { o15_letter: [38, 94], o15_pen: [57, 95], o15_pad: [70, 94] } };
  });

  /* ---------- 浴室：門框裂開、木屑都在裡面；撞壞的門卸下來靠在牆邊 ---------- */
  const TOWEL15 = (g, w, h) => { T(g, "港東國小", w / 2, h * .3, h * .3, "#2f62b8", { b: 900 }); T(g, "午餐團隊", w / 2, h * .72, h * .3, "#2f62b8", { b: 900 }); };
  room("safehouse", "bath", (k, ph) => {
    const TW = C3("#e4f1f3", "#e7f2f4", "#cadde2", "#dcf0ea"), TG = C3("#d2e6ea", "#d8e8ec", "#b7cfd6", "#cbe6dd"), BS = C3("#7f979d", "#879da3", "#62787e"), RAW = C3("#e9bf86", "#e8c18c", "#d8aa6e"), first = ph === 0;
    k.room({ h: 60, wall: { c: TW, pat: "tile", pc: TG, base: BS, crown: "#ffffff" }, floor: { kind: "tile", c: C3("#cfdfe2", "#d4e2e5", "#b4c8cd", "#c6dcd6"), c2: C3("#c2d5d9", "#c9dade", "#a6bcc2", "#b8d2ca"), size: 9 }, win: [{ x: 109, y: 33, w: 27, h: 15, view: SKY3.win(ph, "harbor"), frame: "#ffffff", nx: 1 }], doors: { living: { kind: "none", frame: "#f1ece0", H: 46, beyond: "#e8dcc0" } }, lip: BS }); screws(k, 109, 33, 27, 15); gapline(k, 121, 34, 13); k.mark("o15_window", 109, 41, 4);
    // 門框往裡面裂開；木屑
    const CRACK = [[-1.6, -9], [-.9, -2], [-2.6, 3], [-.4, 5], [-.8, 11], [1, 7], [2.6, 9.4], [1.8, 1], [3, -4], [.9, -6]];
    k.zone("L", () => { k.use("noline"); k.plate(-53.4, 15, 2, CRACK, .9, RAW, { bev: 0 }); k.plate(-55, 26, 2, CRACK.map(([a, b]) => [-a, b]).reverse(), .9, RAW, { bev: 0 }); k.box(-54.4, 14, 2.4, 1.1, 17, .8, "=#5c4630", { r: 0, seg: 1 }); [[-52, 13, 24], [-56.6, 21, -28], [-51.6, 29, 34]].forEach(([x, y, a]) => k.tilt(x, y, 3, 0, 14, a, () => k.box(0, 0, 0, .8, 7, .6, sh(k.c(RAW), .1), { r: .1, seg: 1 }))); }); k.mark("o15_door", 4, 25, 53); k.at(20, 0, 42, 0, () => F.woodchips(k, { n: 17, w: 26, d: 30 }));
    k.at(17, 0, 0, 0, () => F.offdoor(k, { w: 29, h: 45, towel: TOWEL15 })); k.mark("d15_towel", 13, 28, 9);
    // 洗手台、鏡子：牙刷、刮鬍刀、肥皂、老花眼鏡；馬桶
    k.at(51, 0, 9, 0, () => F.basin(k, { ped: 1, c: "#ffffff" })); k.at(51, 30, 0, 0, () => F.mirror(k, { w: 26, h: 21, c: "#c9d6dc" }));
    k.use("plain"); k.box(51, 26.4, 3.4, 30, 1.2, 6.4, "#ffffff", { r: .5 }); k.at(41, 27.6, 3.6, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [1.7, 0], [2, 4.6], [1.7, 4.6], [1.4, .6], [0, .6]], k.c("#5fb0e0"), { seg: 18 }); k.rod([.4, 1, 0], [1.6, 8, -.4], .42, "=#e8553a", { seg: 8 }); k.box(1.7, 7.2, -.4, .9, 2.2, 1.2, "=#ffffff", { r: .2, seg: 1 }); }); k.at(49, 27.6, 4, 0, () => { k.use("plain"); k.box(0, 0, 0, 4.6, 1.6, 3, k.c("#f4e2a4"), { r: .7 }); }); k.at(55, 27.6, 4, -30, () => { k.use("metal"); k.rod([-2.4, .5, 0], [1.6, .5, 0], .5, "steel", { seg: 9 }); k.box(2.2, .2, 0, 1, .9, 3, "steel", { r: .2, seg: 1 }); }); k.at(62, 27.6, 4.4, 10, () => F.glasses(k, { c: "#5a4a3a" }), .8); k.mark("o15_sink", 53, 29, 7);
    k.put("toilet", 82, 14, { c: "#ffffff" });
    // 浴缸：兩件內衣掉在裡面；上面的曬衣桿
    k.put("tub", 182, 20, { w: 74, d: 34, c: "#ffffff" }); k.use("fabric"); [[166, 21, 20, "#ffffff"], [194, 24, -34, "#aebccc"]].forEach(([x, z, a, c]) => k.at(x, 12.6, z, a, () => { k.pad(0, 0, 0, 13, 2.2, 10, k.c(c), { e1: .7, e2: .5 }); k.pad(5, .6, 2, 6, 2, 7, sh(k.c(c), -.06), { e1: .8, e2: .6 }); }));
    k.at(182, 48, 7, 0, () => F.bentrail(k, { w: 72, off: 7, sag: 2.4, cord: -10 })); k.mark("o15_knot", 172, 33, 9); k.mark("o15_rod", 206, 47, 8);
    // 倒下的塑膠凳、另一隻拖鞋、排水孔
    k.at(128, 0, 41, 8, () => F.plasstool(k, { tip: 1, print: 1 })); k.mark("o15_stool", 128, 9, 48); k.at(144, 0, 50, 62, () => { k.use("plain"); k.pad(0, 0, 0, 5, 1.4, 11, "#6b7fa2", { e1: .5, e2: .5 }); k.pad(0, 1, -2.6, 5.4, 2.8, 4.6, "#4f638a", { e1: .7, e2: .5 }); }); k.use("metal"); k.turn(118, .02, 66, [[0, 0], [3.4, 0], [3.4, .3], [0, .3]], "=#8fa3ac", { seg: 20 }); k.use("noline"); [-1.6, 0, 1.6].forEach(x => k.box(118 + x, .3, 66, .7, .1, 3.8, "=#4a5a64", { r: 0, seg: 1 }));
    // 第一天：蓋著白布
    if (first) k.at(84, 0, 52, 0, () => { k.blob(0, 0, 62, 24); F.drape(k, { w: 58, d: 24, up: [[-21, 13, 0, 8, 8], [-8, 12, 0, 12, 9.6], [8, 8.6, 0, 14, 8], [23, 10.4, 0, 4.4, 7]] }); }); if (first) k.mark("o15_body", 84, 13, 56);
    ceil(k, 70, 40, .95, "#eefafc"); ceil(k, 170, 40, .95, "#eefafc");
    return { ...SKY3.lit(ph, "cool"), view: 232, stand: { d15_towel: [28, 78], o15_sink: [52, 84] }, poses: [{ at: [30, 110], act: "kneel", x: 36, z: 66, head: -66 }] };
  });

  /* =========================================================
     刑大、鑑識中心、法醫室（共用的房間，加上這一集的東西）
     ========================================================= */
  // 問到了才會出現的東西：ids 全部看過、問過，那一塊才看得見
  const when = (k, ids, g) => { k.tick(() => { g.visible = ids.every(has); }); return g; };
  // 白板：上個月的字還在，下面有人用紅筆畫了一個勾
  const PLAN15 = (g, w, h) => { R(g, 0, 0, w, h, "#fbfdfd"); T(g, "趙德安　移送", w * .5, h * .27, h * .24, "#22408c", { b: 900 }); T(g, "10/9　09:00", w * .42, h * .64, h * .25, "#22408c", { b: 900 }); L(g, [[w * .74, h * .66], [w * .81, h * .84], [w * .95, h * .48]], "#e0302a", h * .075); };
  // 存到電腦裡的四支影片：生日、戲劇社、打電動、班會
  const CLIPS15 = (g, w, h) => { R(g, 0, 0, w, h, "#1c2030"); [["3/2 生日", "#ffcf8a", (x, y, a, b) => { RR(g, x + a * .3, y + b * .5, a * .4, b * .24, b * .05, "#fffaf0"); [.4, .5, .6].forEach(u => { R(g, x + a * u - b * .02, y + b * .32, b * .04, b * .18, "#ff7a98"); O(g, x + a * u, y + b * .28, b * .05, "#ffe27a"); }); }], ["6/14 戲劇社", "#8a5fc0", (x, y, a, b) => { P(g, [[x + a * .36, y], [x + a * .64, y], [x + a * .86, y + b * .76], [x + a * .14, y + b * .76]], "rgba(255,240,190,.5)"); O(g, x + a * .5, y + b * .34, b * .11, "#fbd8bc"); P(g, [[x + a * .5, y + b * .42], [x + a * .62, y + b * .76], [x + a * .38, y + b * .76]], "#ffffff"); }], ["8/20 直播", "#2f9a8a", (x, y, a, b) => { [[.24, .3], [.42, .5], [.62, .28], [.78, .54]].forEach(([u, v], i) => RR(g, x + a * u - b * .08, y + b * v - b * .08, b * .16, b * .16, b * .03, ["#ffe27a", "#ff7a6a", "#7fe0ff", "#c8a8ff"][i])); }], ["9/5 班會", "#d8c49a", (x, y, a, b) => { RR(g, x + a * .2, y + b * .1, a * .6, b * .32, b * .03, "#2f6a4a"); [.26, .42, .58, .74].forEach(u => O(g, x + a * u, y + b * .62, b * .1, "#2a211d")); }]].forEach(([t, c, f], i) => { const a = w * .46, b = h * .45, x = w * .03 + (i % 2) * w * .48, y = h * .035 + (i >> 1) * h * .48; g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); R(g, x, y, a, b, c); f(x, y, a, b); R(g, x, y + b * .74, a, b * .26, "rgba(20,24,40,.86)"); T(g, t, x + a * .5, y + b * .875, b * .19, "#ffffff", { b: 900 }); g.restore(); }); };
  // 督察組的門禁紀錄
  const GATELOG = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf8"); R(g, 0, 0, w, h * .15, "#3f5a8a"); T(g, "督察組門禁　10/8", w / 2, h * .08, h * .085, "#ffffff", { b: 900 }); ["08:12　入", "20:41　出", "21:52　入", "23:38　出"].forEach((t, i) => { T(g, t, w * .5, h * (.27 + i * .19), h * .115, "#2b3350", { b: 800 }); R(g, w * .08, h * (.36 + i * .19), w * .84, h * .006, "#c4cad4"); }); };
  // 小吳的字：「排骨」兩個字被劃掉，改成「雞腿」
  const LUNCH15 = (g, w, h) => { R(g, 0, 0, w, h, "#fff2a0"); T(g, "學長，", w * .3, h * .17, h * .17, "#2b2f45", { b: 800 }); T(g, "今天要吃。", w * .48, h * .4, h * .17, "#2b2f45", { b: 800 }); T(g, "排骨", w * .24, h * .7, h * .2, "#8a8f9c", { b: 800 }); L(g, [[w * .06, h * .72], [w * .42, h * .67]], "#e0302a", h * .045); T(g, "雞腿飯", w * .7, h * .7, h * .21, "#d8342a", { b: 900 }); };
  room("police", "pdesk", (k, ph) => {
    const back = CG3.desk(k, ph, { meet: false, board: [],
      mine: q => { const z = q.v(3, 1.9) / 2 + .18, v = q.v(1.5, 1.1), m = q.v(3, 2.2); when(q, ["qing3", "wu3"], q.part(31, Y1 + 4 + v, 22 + z, () => q.pic(0, 0, 0, 23 - m, 14.6 - m, CLIPS15, { lit: true, k: 24 }))); q.mark("o15_ig", 31, 30, 24); if (ph) when(q, ["li11"], q.part(55, Y1, 27, () => sheet(q, 0, 0, 0, -6, 13, 15.4, GATELOG))); q.mark("doc_liaccess", 55, 20, 28);
        q.put("cup", 66, 20, { y: Y1, c: "#ffffff", fill: "#4a2c1a" }); q.at(76, Y1, 23, -8, () => { q.use("plain"); q.box(0, 0, 0, 13, 3.6, 9.4, "#fffaf0", { r: .8 }); q.box(0, 3.2, 0, 13.4, .9, 9.8, q.c("#e8b04a"), { r: .4 }); q.box(0, 4, 0, 1.6, .3, 10, "#d8483e", { r: .1, seg: 1 }); }); sheet(q, 74, Y1, 32, 5, 16, 10, LUNCH15); q.mark("d15_coffee", 74, 24, 27); },
      props: q => { q.at(157, 17.6, 3.2, 0, () => { q.use("metal"); q.box(0, 0, 0, 60, 21.4, 1, "steel", { r: .5 }); q.pic(0, .9, .56, 58, 19.6, PLAN15); q.use("plain"); q.box(8, -.4, 1.4, 34, .9, 2.4, "#d4dbe0", { r: .3 }); [[0, "#e0302a"], [7, "#22408c"]].forEach(([x, c]) => q.rod([x, .9, 1.4], [x + 5.4, .9, 1.4], .5, c, { seg: 9 })); }); q.put("bench", 53, 82, { w: 48, back: 1 }); } });
    k.mark("o15_board", 157, 34, 5);
    return { ...back, stand: { ...back.stand, o15_board: [150, 114], doc_liaccess: [44, 110] }, poses: [{ at: [40, 146], act: "sit", x: 42, z: 84 + sitz(k), up: k.v(4.4, 2.4), head: 24 }, { at: [206, 150], x: 196, z: 80, head: -20 }, { at: [300, 100], x: 292, z: 48, head: -28 }, { at: [100, 70], x: 101, z: 10, head: 22 }, { at: [100, 116], x: 104, z: 60 }] };
  });

  room("lab", "lab", (k, ph) => {
    // 聲波圖：四個紅色的記號＝四個剪接點
    const WAVE = (g, w, h) => { R(g, 0, 0, w, h, "#161b2a"); R(g, 0, 0, w, h * .13, "#2a3450"); T(g, "答錄機　23:12", w * .3, h * .07, h * .08, "#cfe0f6", { b: 800 }); for (let i = 0; i < 74; i++){ const a = Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53)) * (i < 60 ? 1 : .34) + .06; R(g, w * (.04 + i * .0126), h * (.55 - a * .3), w * .007, h * a * .6, i < 60 ? "#7fe08a" : "#5f8a9a"); } [.19, .36, .53, .7].forEach((u, i) => { R(g, w * u, h * .17, w * .009, h * .74, "#ff4a3a"); O(g, w * u + w * .004, h * .2, h * .06, "#ff4a3a"); T(g, i + 1 + "", w * u + w * .004, h * .205, h * .085, "#ffffff", { b: 900 }); }); };
    const NOTE15 = (g, w, h) => { R(g, 0, 0, w, h, "#fff2a0"); T(g, "四個剪接點。", w * .46, h * .28, h * .19, "#2b2f45", { b: 900 }); T(g, "誰會做這種事。", w * .5, h * .66, h * .17, "#8a8f9c", { b: 800 }); [-.04, .02, .07, 0].forEach((e, i) => L(g, [[w * .05, h * (.64 + e)], [w * .5, h * (.68 - e)], [w * .95, h * (.65 + e * (i % 2 ? 1 : -1))]], "#2f55c0", h * .035)); };
    const back = CG3.lab(k, ph, { bench: q => { q.put("monitor", 51, 31, { y: 18, w: 34, h: 18, ry: 5, draw: WAVE }).put("keyboard", 50, 40.6, { y: 18, w: 15, d: 4.6 }); q.at(76, 18, 31, 14, () => F.tanglephones(q, {})); sheet(q, 100, 18, 36, -6, 17, 11, NOTE15); q.mark("d15_headphone", 82, 22, 35); } });
    return { ...back, stand: { ...back.stand, d15_headphone: [74, 114] }, poses: [{ at: [40, 120], x: 34, z: 62, head: 24 }] };
  });

  room("morgue", "mroom", (k, ph) => {
    // 皮夾裡的全家福：爸爸、媽媽、戴船長帽的女兒；摺得很小的作文
    const TRIO = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); grad(g, w * .05, h * .06, w * .9, h * .88, ["#8fd0ee", "#dff1ee"]); bust(g, w * .28, h * .56, h * .2, { skin: "#e8b488", hair: "#4a4644", top: "#2f4a80", laugh: 1 }); bust(g, w * .74, h * .58, h * .19, { skin: "#f4c9a4", hair: "#2f2624", top: "#e59a9a", bob: 1, laugh: 1 }); bust(g, w * .51, h * .66, h * .15, { skin: "#fbd8bc", hair: "#241d1c", top: "#ffd24a", long: 1, laugh: 1 }); RR(g, w * .51 - h * .17, h * .46, h * .34, h * .1, h * .04, "#ffffff"); R(g, w * .51 - h * .15, h * .535, h * .3, h * .04, "#2b3a6a"); };
    const ESSAY = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); T(g, "我的爸爸", w * .5, h * .24, h * .19, "#3a4258", { b: 800 }); T(g, "是船長", w * .5, h * .46, h * .19, "#3a4258", { b: 800 }); for (let i = 0; i < 3; i++) R(g, w * .12, h * (.64 + i * .11), w * (.76 - i * .12), h * .035, "#9aa4ba"); R(g, w * .495, 0, w * .012, h, "#ddd8c4"); R(g, 0, h * .54, w, h * .012, "#ddd8c4"); };
    const back = CG3.morgue(k, ph, { tray: q => { q.at(-9.6, .2, 4.6, 6, () => { F.openwallet(q, {}); q.pic(-4.6, 1.5, .8, 7, 5.6, TRIO, { lay: 1, k: 24 }); }); sheet(q, 7.4, .3, 5, -12, 9.4, 8.6, ESSAY);
        q.at(-11, .2, -6, 12, () => { q.use("plain"); q.box(0, 0, 0, 5, 1.7, 8.4, "=#5a6274", { r: 1 }); q.box(0, 1.6, -1.8, 3.8, .3, 3.2, "=#a9c4b4", { r: .2, seg: 1 }); for (let i = 0; i < 9; i++) q.box((i % 3 - 1) * 1.25, 1.6, 1 + (i / 3 | 0) * 1.1, .9, .34, .8, "=#cfd6e2", { r: .1, seg: 1 }); }); q.at(2.6, .2, -5.4, -14, () => { q.use("plain"); [-1, 1].forEach(s => q.pad(s * 4.6, 0, 0, 6.4, .9, 2.4, "=#30343f", { e1: .5, e2: .4 })); q.use("plain"); q.box(0, 0, 0, 4.8, 1.5, 4, "=#4a5266", { r: .7 }); q.pic(0, 1.56, 0, 3.8, 2.6, LINES("#bcd6b4", [["09:41", 1, "#26382c"]]), { lay: 1, k: 24 }); }); },
      desk: q => { q.put("paper", 56, 62, { y: Y1, w: 12, d: 15, ry: 5, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf8"); T(g, "解剖報告", w / 2, h * .11, h * .1, "#2b3350", { b: 900 }); scrib(g, w * .1, h * .26, w * .8, 7, h * .088); } }); q.mark("doc_autopsy", 56, 20, 63); q.put("thermos", 108, 57, { y: Y1, c: "#3a7a9a", s: .95 }).put("pens", 44, 54, { y: Y1, c: "#4a8f94" }).put("cup", 92, 62, { y: Y1, c: "#f0b23a" }); },
      props: q => { q.use("plain"); q.box(186, 27, 4.6, 19, 1.4, 9, "#dfe8ea", { r: .4 }); [-6, 6].forEach(a => q.box(186 + a, 24, 2, 1.2, 3.4, 4, "#9fb0bc", { r: .3, seg: 1 })); q.put("radio", 186, 5, { y: 28.4, c: C3("#a8703f", "#ad7a4c", "#8a5a3a") }); q.use("plain"); q.tube([[180, 29.4, 6.4], [175.6, 28.8, 8.6], [172.4, 25, 9.6], [172.8, 21.6, 9.4], [171.6, 19.4, 9.4]], .42, "=#2b2f3c", { seg: 7 }); q.box(171.6, 15.6, 9.4, 2.6, 4, 2.2, "=#2b2f3c", { r: .5 }); [-.7, .7].forEach(a => q.box(171.6 + a, 13, 9.4, .6, 2.8, .9, "=#f0c860", { r: .1, seg: 1 })); } });
    k.mark("o15_effects", 196, 22, 27); k.mark("d15_radio", 184, 34, 9);
    return { ...back, stand: { ...back.stand, d15_radio: [172, 108] }, poses: [{ at: [150, 102], x: 144, z: 47 }] };
  });

  /* =========================================================
     趙家：全家福的玻璃裂了、月曆換成十月、上禮拜的家書、門口的藍白拖
     ========================================================= */
  const HOME15 = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); for (let j = 1; j < 8; j++) R(g, w * .06, h * (.08 + j * .115), w * .88, h * .006, "#c9d6ea"); ["美鳳、小船長：", "我很好，這裡吃得很好。", "等我說完該說的話，", "再回家吃妳們煮的飯。", "以晴要好好讀書，", "不要再意別人說什麼。"].forEach((t, j) => T(g, t, w * .07, h * (.14 + j * .115), h * .068, "#2a4ad0", { a: "left", b: 700 })); };
  room("zhaohome", "zliving", (k, ph) => CG3.zhaohome(k, ph, { crack: 1, study: false, cal: { m: "10 月", first: 4, days: 31, c: "#c8783a", ring: [9, 12], notes: [["10/12"], ["以晴　模擬考"]] },
    table(q){ sheet(q, 131, 13, 41, -5, 13.4, 16, HOME15); q.mark("o15_homeletter", 131, 15, 43); q.at(144, 13, 44, 14, () => { q.use("plain"); q.box(0, 0, 0, 13, .4, 8, "#f4ead2", { r: .1, seg: 1 }); q.tilt(0, .3, -4, 0, -58, 0, () => q.box(0, 0, 0, 13, 5, .3, "#efe2c4", { r: .1, seg: 1 })); q.pic(0, .46, .4, 12, 7, LINES("#f4ead2", [["美鳳　收", 1, "#2a4ad0"], ["督察組轉", .7, "#8a7f6a"]]), { lay: 1, k: 16 }); }); q.put("teaset", 156, 37, { y: 13, w: 15, pot: "#a8583a" }); },
    props(q){ q.put("flipflops", 73, 77, { c: "#2f6fd0", gap: 3 }); q.mark("d15_slippers", 73, 4, 79); } }));

  // 書桌上攤開的是「機率」那一章
  const PROB = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, w * .497, 0, w * .006, h, "#c8ccd4"); R(g, w * .04, h * .06, w * .42, h * .16, "#e8553a"); T(g, "第 8 章　機率", w * .25, h * .145, h * .1, "#ffffff", { b: 900 }); [[.12, "#ffffff", 5], [.28, "#ffffff", 3]].forEach(([u, c, n]) => { RR(g, w * u, h * .32, h * .26, h * .26, h * .05, "#3f8fd0"); [[.5, .5], [.26, .26], [.74, .74], [.74, .26], [.26, .74]].slice(0, n).forEach(([a, b]) => O(g, w * u + h * .26 * a, h * .32 + h * .26 * b, h * .026, c)); }); for (let i = 0; i < 3; i++) R(g, w * .05, h * (.68 + i * .1), w * (.4 - (i % 2) * .08), h * .032, "#8a92a8"); T(g, "P(A∩B)＝P(A)×P(B)", w * .75, h * .16, h * .085, "#2f55c0", { b: 800 }); for (let i = 0; i < 6; i++) R(g, w * .54, h * (.28 + i * .115), w * (.4 - (i % 3) * .06), h * .032, "#8a92a8"); };
  room("zhaohome", "zgirl", (k, ph) => ({ ...CG3.zhaogirl(k, ph, { page: PROB, desk(q){
    [[50, 22, -6], [53.4, 19, 9]].forEach(([x, z, a], i) => sheet(q, x, Y1 + i * .3, z, a, 12, 15, (g, w, h) => { R(g, 0, 0, w, h, "#fdfdf8"); for (let j = 0; j < 9; j++) T(g, ["C(6,2)=15", "1/6 × 1/6", "P=5/36", "1−(5/6)³", "=91/216", "15/64", "3!×2=12", "P=0.42", "∴ 7/12"][(j + i * 4) % 9], w * (.36 + (j % 3) * .1), h * (.1 + j * .1), h * .085, j % 4 === 3 ? "#e0382e" : "#4a5266", { b: 700 }); }));
    q.at(66, Y1, 20, -10, () => { q.use("plain"); q.box(0, 0, 0, 5, .9, 9.4, "#2b3040", { r: .8 }); q.pic(0, .94, 0, 4.4, 8.4, (g, w, h) => { grad(g, 0, 0, w, h, ["#5f7fd0", "#c9a8f0"]); O(g, w * .5, h * .4, w * .24, "#fff4c8"); R(g, w * .3, h * .88, w * .4, h * .02, "#ffffff"); }, { lay: 1, lit: 1, k: 18 }); }); q.use("plain"); q.tube([[66.8, Y1 + .5, 15.4], [68, Y1 + .4, 11], [72, Y1 + .4, 7.6], [76.4, 15, 4], [77, 9, 2.4], [77, 7.6, 1.4]], .3, "=#ffffff", { seg: 6 }); q.box(77, 5, .4, 6, 8, .8, "#fffaf0", { r: .5 }); q.box(77, 6.6, 1.4, 2.4, 2.6, 1.8, "=#ffffff", { r: .4 });
    q.at(35, Y1, 10, 6, () => { q.use("plain"); q.box(0, 0, 0, 10, 6, 4.4, "#ff8fb0", { r: 1.2 }); q.box(0, 5.6, 0, 4, 1, 2.4, "#ffffff", { r: .4 }); q.pic(0, 1.2, 2.26, 8, 3.8, LINES("#2b2f45", [["05:30", 1, "#8affb0"]]), { lit: 1, k: 20 }); }); q.mark("o15_desk", 46, 20, 22);
  }, props(q){
    // 書架：最上面放著小小的船長帽；簡章旁邊一張新的便條
    q.use("wood"); q.box(41, 31, 5, 36, 1.8, 9.4, "#f4efe6", { r: .4 }); [28, 54].forEach(x => q.box(x, 27, 3, 1.6, 4.4, 5, "#dcd4e6", { r: .3, seg: 1 })); q.use("plain"); [["#3f6fb8", 3, 11], ["#e8e0c8", 2.6, 9.6], ["#d8463a", 3.2, 10.8], ["#3aa86a", 2.4, 9], ["#f0c23a", 3, 11.4], ["#8a6fc0", 2.8, 10]].reduce((x, [c, w, h]) => { q.box(x + w / 2, 32.8, 4.6, w, h, 7, q.c(c), { r: .3, seg: 1 }); return x + w + .3; }, 25); q.at(51, 32.8, 5, -12, () => F.captainhat(q, {})); q.mark("d15_hat", 51, 40, 8);
    pinned(q, 195, 20, 11.4, 13, (g, w, h) => { R(g, 0, 0, w, h, "#fff2a0"); ["爸，等我", "考上，你", "就沒話", "說了。"].forEach((t, i) => T(g, t, w * .5, h * (.17 + i * .22), h * .17, "#2f55c0", { b: 800 })); }, 3, 1);
    // 床底下的餅乾鐵盒：看過以後拉出來、蓋子打開；生日卡每一張開頭都是「給我的小船長」
    const CARD = (y, c) => (g, w, h) => { R(g, 0, 0, w, h, c); T(g, y, w * .5, h * .3, h * .3, "#ffffff", { b: 900 }); T(g, "給我的小船長", w * .5, h * .7, w * .145, "#2b3350", { b: 800 }); }, shut = q.part(198, 0, 34, () => F.cookietin(q, { shut: 1 })), open = q.part(183, 0, 30, () => F.cookietin(q, { cards: [[-12, 8, -14, "#ff9fb8", CARD("2009", "#ff9fb8")], [-3, 12, 6, "#8fc4f0", CARD("2015", "#8fc4f0")], [7, 13, -8, "#ffcf6a", CARD("2021", "#ffcf6a")], [15, 9, 18, "#a8dc9a", CARD("2026", "#a8dc9a")]] })); q.tick(() => { open.visible = has("o15_cards"); shut.visible = !open.visible; }); q.mark("o15_cards", 190, 6, 37);
    // 截圖：印出來的十幾張，散在地上
    [[156, 57, -14], [167, 55, 9], [161, 64, 22], [173, 63, -20], [152, 66, 6], [166, 69, -7]].forEach(([x, z, a], i) => sheet(q, x, .05 + i * .1, z, a, 9.4, 13, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); [0, 1, 2].forEach(j => { O(g, w * .16, h * (.18 + j * .3), h * .055, "#c4cad4"); RR(g, w * .28, h * (.1 + j * .3), w * .64, h * .19, h * .03, "#eef0f4"); R(g, w * .33, h * (.145 + j * .3), w * .52, h * .03, "#4a5266"); R(g, w * .33, h * (.205 + j * .3), w * (.24 + (i + j) % 3 * .1), h * .03, "#4a5266"); T(g, "0" + (2 + (i + j) % 2) + ":" + (11 + (i * 13 + j * 17) % 48), w * .82, h * (.31 + j * .3), h * .045, "#d8342a", { b: 800 }); }); })); q.mark("o15_comments", 162, 2, 62);
  } }), stand: { d15_hat: [64, 100], o15_cards: [178, 114] } }));

  /* =========================================================
     阿華便當：滷排骨的大鍋、保溫台、紅底的菜單、電話訂單本、外送的平板
     ========================================================= */
  // 菜單：角落貼著一張褪色的照片，老闆和一群穿漁會背心的人
  const MENU15 = (g, w, h) => { R(g, 0, 0, w, h, "#cf2f28"); g.strokeStyle = "#ffd873"; g.lineWidth = h * .02; g.strokeRect(h * .05, h * .05, w - h * .1, h * .9); [["排骨飯", "95"], ["雞腿飯", "105"]].forEach(([a, b], i) => { T(g, a, w * .28, h * (.26 + i * .24), h * .19, "#fffaf0", { b: 900 }); T(g, b, w * .61, h * (.26 + i * .24), h * .19, "#ffe27a", { b: 900 }); }); T(g, "加辣免費", w * .34, h * .78, h * .17, "#ffe27a", { b: 900 }); g.save(); g.translate(w * .83, h * .7); g.rotate(.06); const a = w * .25, b = h * .4; R(g, -a / 2, -b / 2, a, b, "#f4ead0"); grad(g, -a * .45, -b * .43, a * .9, b * .8, ["#d8cfae", "#c9b48c"]); [-.3, -.1, .1, .3].forEach((u, i) => bust(g, a * u, b * (.02 + (i % 2) * .06), b * .11, { skin: "#d8b48a", hair: "#6a5a48", top: i === 1 ? "#f0e8d0" : "#d88a3a" })); g.restore(); };
  const ORDERS15 = (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "10/8", w * .16, h * .1, h * .1, "#d8342a", { b: 900 }); for (let i = 0; i < 6; i++) R(g, w * .05, h * (.17 + i * .14), w * .9, h * .006, "#c4cad4"); ["21:52　市話", "民生路 88 號 5F", "排骨　加辣", "多辣椒醬"].forEach((t, i) => T(g, t, w * .06, h * (.27 + i * .14), h * .095, "#2b3350", { a: "left", b: 800 })); T(g, "說謝謝說了三次", w * .5, h * .89, h * .085, "#2f7a4a", { b: 800 }); };
  const APP15 = (g, w, h) => { R(g, 0, 0, w, h, "#fff4ea"); R(g, 0, 0, w, h * .2, "#f0762c"); T(g, "外送紀錄　阿傑", w / 2, h * .11, h * .11, "#ffffff", { b: 900 }); ["22:20", "22:38", "23:05", "23:41"].forEach((t, i) => { const y = h * (.31 + i * .18); O(g, w * .12, y, h * .045, "#f0762c"); T(g, t, w * .3, y, h * .11, "#3a3f50", { b: 800 }); R(g, w * .48, y - h * .02, w * (.42 - (i % 2) * .1), h * .04, "#c9b8a8"); }); };
  room("bento", "shop", (k, ph) => {
    const WL = C3("#fbf0d8", "#faf1dd", "#e8d9ba", "#f3e4c2"), TG = C3("#f4e4c4", "#f4e7cb", "#dccaa6", "#ead7ae"), BS = C3("#b0503c", "#b65c49", "#8c3a2a"), WD = C3("#a8704a", "#ac7854", "#855434");
    k.room({ h: 60, wall: { c: WL, pat: "tile", pc: TG, base: BS, crown: "#fffaf0", dado: { h: 9, c: BS, kind: "paint", rail: "#d8806a" } }, floor: { kind: "check", c: C3("#c4b7a2", "#c9bda9", "#a99c86", "#b8ab90"), c2: C3("#b4a68f", "#bbad98", "#988a74", "#a8997c"), size: 12 }, gap: [[60, 260]], lip: BS });
    // 爐台、滷鍋、電鍋、抽油煙機
    k.blob(40, 9, 72, 26); k.use("metal"); k.box(40, 0, 9, 62, 17, 17, "#aab6c0", { r: k.v(1.2, .4) }); k.box(40, 16.4, 9.2, 64, 1.8, 18.6, "#c9d3dc", { r: .5 }); [-15, 15].forEach(x => k.box(40 + x, 4, 17.6, 25, 10, .8, "#bcc7d0", { r: .5, seg: 1 })); k.at(26, 18.2, 9, 0, () => F.braisepot(k, {}), .94); k.at(57, 18.2, 9.6, 0, () => F.ricecooker(k, { on: 1, c: "#d8453a" }), .82); k.at(40, 44, 0, 0, () => F.hood(k, { w: 62, h: 14 }));
    // 菜單、冰箱、後面的矮櫃：疊好的便當盒、塑膠袋、醬油
    k.at(112, 30, .8, 0, () => { k.use("wood"); k.box(0, 0, 0, 58, 27, 1.6, WD, { r: .5 }); k.pic(0, .9, .9, 56, 25.2, MENU15); }); k.mark("o15_menu", 112, 42, 3); k.at(252, 0, 8, 0, () => F.coldcase(k, { w: 38, d: 14, h: 50, n: 2, rows: 3, t: "飲料", sign: "#2f8fd0" }));
    k.put("cabinet", 184, 7, { w: 74, d: 13, h: 17, c: WD, rows: [[1, 4, "d"]] }).put("bentostack", 158, 7, { y: 17, n: 5 }).put("bentostack", 173, 7, { y: 17, n: 3 }); k.at(190, 17, 7, 6, () => F.plasticbag(k, { w: 13, h: 10, d: 7 })); [[203, "#6a3216", 8], [208.4, "#d8342a", 7], [213.6, "#f0c23a", 8.6]].forEach(([x, c, h]) => { k.use("plain"); k.turn(x, 17, 7, [[0, 0], [2.1, 0], [2.1, h * .62], [.9, h * .8], [.9, h], [0, h]], k.c(c), { seg: 18 }); }); k.at(196, 38, .6, 0, () => F.wallClock(k, { r: 6, c: BS }));
    // 保溫台、木頭櫃台：電話訂單本、平板、辣椒醬和一疊小包裝
    k.at(98, 0, 33, 0, () => F.bentobar(k, { w: 146, d: 26, h: 19, tongs: 1, glass: 1, steam: [0, 2, 5] })); k.put("table", 206, 33, { w: 62, d: 25, h: 19, c: WD, shelf: 1 }); k.use("wood"); k.box(206, 1, 44.6, 60, 17, 1.4, k.c(WD, -.08), { r: .4 }); k.pic(206, 4, 45.4, 40, 11, LINES("#a8483a", [["阿華便當", 1, "#fff2d0"]]), { k: 12 });
    k.at(187, 19, 35, -4, () => F.ledger(k, { w: 21, d: 13, c: "#3f6fa8", l: ORDERS15, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); rows(g, ["11:20 ×4", "12:05 ×2", "12:31 ×6", "18:10 ×3"], w * .1, h * .22, h * .16, h * .1, "#7a8294"); } })); k.mark("o15_orderbook", 187, 21, 37); k.at(208, 19, 38.6, 6, () => k.tilt(0, 0, 0, 0, 12, 0, () => F.tablet(k, { w: 17, h: 12, c: "#2b2f3c", draw: APP15 }))); k.mark("o15_platform", 208, 22, 34); k.at(222, 19, 29, 0, () => F.chilitub(k, { n: 5 })); k.mark("d15_chili", 222, 30, 31);
    // 內用的小桌、藍色塑膠凳
    k.put("foldtable", 92, 66, { w: 38, d: 15, h: 14, c: "#e8d8b8" }).put("napkin", 101, 64, { y: 14 }); k.at(84, 14, 65, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [2.2, 0], [2.4, 5], [2, 5], [1.8, .6], [0, .6]], k.c("#4a8f94"), { seg: 18 }); for (let i = 0; i < 6; i++) k.rod([Math.cos(i) * 1.1, 1, Math.sin(i) * 1.1], [Math.cos(i) * 1.9, 9.4, Math.sin(i) * 1.7], .3, "=#e2b878", { seg: 6 }); }); [63, 121].forEach(x => k.at(x, 0, 67, 0, () => F.plasstool(k, {})));
    // 門口：鐵捲門的軌道
    k.near(() => { k.use("metal"); k.box(160, -1.4, k.d + 3.6, 200, 2.2, 3.4, "#8b97a3", { r: .4 }); [58.6, 261.4].forEach(x => k.box(x, -1, k.d + 3.6, 3, 9, 4.4, "#7a8692", { r: .5 })); });
    ceil(k, 80, 42, .9, "#fff6dc"); ceil(k, 210, 42, .9, "#fff6dc");
    return { ...SKY3.lit(ph, "warm"), view: 254, stand: { o15_menu: [148, 122], o15_orderbook: [188, 118], o15_platform: [208, 118], d15_chili: [228, 118] }, poses: [{ at: [256, 122], x: 262, z: 62, as: "bentobag", head: -20 }] };
  });

  /* =========================================================
     監視器片段
     ========================================================= */
  const { at, within, soft, span, vw, glide, pov, cast } = CLIP3.kit, CLIPS = {}, W5 = (x, z, h) => [x, z + 60, h || 0], back = a => a.slice().reverse();
  const flatSit = () => E3.style === "paper" ? 7 : 0, seatH = () => E3.style === "toy" || E3.style === "paper" ? 4.4 : 2.4;

  /* ---------- 五樓走廊：從電梯那一頭往樓梯口看，看守桌和 5A 的門都在畫面裡 ---------- */
  const UP5 = [W5(34, 86, -32), W5(34, 48), W5(40, 36)], INSIDE = [W5(191, 14), W5(191, -16)], LOCK = W5(180, 14), CHAIR = () => W5(107, 28 + flatSit(), seatH());
  const guard = (pose, head, x) => ({ line: [CHAIR()], pose: pose || "sit", head: head ?? 62, ...x }), RISE = [W5(107, 44), W5(150, 45), LOCK], SITS = back(RISE);
  // 從椅子站起來走到門口（u 0～1）；走回來坐下
  const toDoor = (u, x) => ({ line: RISE, k: u, head: u < 1 ? undefined : 164, ...x }), toSeat = (u, x) => u < 1 ? { line: SITS, k: u, ...x } : guard("sit", 62);
  const look5 = q => q.k < .06 ? guard() : q.k < .3 ? toDoor(within(q.k, .06, .28)) : q.k < .42 ? toDoor(1, { pose: "stand+reach@key" }) : q.k < .6 ? toDoor(1, { pose: "stand+peek" }) : q.k < .7 ? toDoor(1, { pose: "stand+door" }) : toSeat(within(q.k, .72, .94));
  CLIPS.s15_hall = cast({
    "21:00:10": { liC: q => ({ line: [...UP5, W5(150, 56), W5(204, 34), ...INSIDE], k: q.k < .62 ? within(q.k, 0, .52) * .88 : .88 + .12 * within(q.k, .66, .82), head: q.k > .52 && q.k < .66 ? 200 : undefined }), linC: q => q.k < .1 ? guard() : toDoor(within(q.k, .1, .36), q.k > .36 ? { pose: q.k < .56 ? "stand+reach@key" : q.k > .84 ? "stand+door" : "stand" } : {}) },
    "21:30:20": { liC: q => ({ line: [...back(INSIDE), W5(204, 34), W5(150, 56), ...back(UP5)], k: within(q.k, .04, 1) }), linC: q => q.k < .34 ? toDoor(1, { pose: "stand", head: 150 }) : q.k < .62 ? toDoor(1, { pose: "stand+peek" }) : q.k < .74 ? toDoor(1, { pose: "stand+door" }) : toSeat(within(q.k, .76, .99)) },
    "22:20:05": { jieC: q => ({ line: [...UP5, W5(96, 52), W5(150, 50)], k: within(q.k, 0, .34), pose: q.k < .34 ? "stand+carry@lunch" : q.k < .44 ? "stand+give@lunch" : "stand", head: q.k < .34 ? undefined : q.k < .5 ? 118 : 128, mood: q.k > .7 ? "smile" : "plain" }),
      linC: q => q.k < .12 ? guard() : q.k < .3 ? { line: [W5(107, 44), W5(168, 40)], k: within(q.k, .12, .29) } : q.k < .44 ? { line: [W5(168, 40)], pose: "stand+reach", head: -84 } : q.k < .52 ? { line: [W5(168, 40), W5(176, 16)], k: within(q.k, .44, .51), pose: "stand+carry@lunch", head: q.k < .51 ? undefined : 164 } : q.k < .72 ? { line: [W5(176, 16)], pose: "stand+carry@lunch", head: 164 } : { line: [W5(176, 16)], pose: q.k < .82 ? "stand+give@lunch" : "stand", head: q.k < .82 ? 100 : 60 },
      zhaoR: q => q.k < .64 ? null : { line: [W5(194, -16), W5(194, 2)], k: within(q.k, .64, .72), pose: q.k < .74 ? "stand" : q.k < .83 ? "stand+reach" : "stand+carry@lunch", head: q.k < .72 ? undefined : q.k < .83 ? -70 : -44, mood: q.k > .84 ? "smile" : "plain" } },
    "22:21:00": { jieC: q => ({ line: [W5(150, 50), W5(96, 52), ...back(UP5)], k: within(q.k, .1, 1), head: q.k < .1 ? 118 : undefined }), linC: q => q.k < .2 ? { line: [W5(178, 14)], pose: "stand+door", head: 164 } : toSeat(within(q.k, .22, .68)) },
    "22:30:00": { linC: look5 },
    "22:45:00": { linC: guard("sit+text", 62, { nod: 8 }) },
    "23:12:30": { linC: q => q.k > .26 && q.k < .62 ? guard("sit+text", 62, { turn: -34, nod: -8 }) : guard("sit+text", 62, { nod: 8 }) },
    "23:30:00": { linC: guard("sit+text", 62, { nod: 8 }) },
    "00:30:10": { linC: q => q.k < .05 ? guard() : q.k < .26 ? toDoor(within(q.k, .05, .25)) : q.k < .5 ? toDoor(1, { pose: "stand+knock", mood: "worried" }) : q.k < .62 ? toDoor(1, { pose: "stand+reach@key", mood: "worried" }) : { line: [LOCK, ...INSIDE], k: within(q.k, .68, .84), mood: "worried" } },
    "00:31:00": { linC: q => q.k < .3 ? { line: [...back(INSIDE), W5(172, 34)], k: within(q.k, 0, .26), mood: "shock", head: q.k < .26 ? undefined : -120 } : q.k < .46 ? { line: [W5(172, 34)], pose: "stand+reach", head: -100, mood: "shock" } : { line: [W5(172, 34), ...INSIDE], k: within(q.k, .48, .76), pose: "stand+carry@foldknife", mood: "shock" } },
    "00:42:00": { emtC: q => ({ line: [...UP5, W5(150, 54), ...INSIDE], k: within(q.k, 0, .8), pose: "stand+carry@medbag", mood: "worried" }), emtD: q => ({ line: [W5(34, 104, -46), ...UP5, W5(150, 54), ...INSIDE], k: within(q.k, .06, .98), pose: "stand+carry@medbag", mood: "worried" }) },
    "01:00:30": { liC: q => ({ line: [...UP5, W5(150, 54), W5(190, 24)], k: within(q.k, 0, .8), head: q.k < .8 ? undefined : 170, mood: "shock" }) }
  }, { room: () => "safehouse/hall5", gone: (x, y) => x > 180 && y < 46, view: vw(134, 30, 232, 23, 23, 22), opt: q => { const t = at(q), u = q ? q.k : 0; return { phase: 0, tall: 1, held: /^(22:45|23:12|23:30)/.test(t), knife: t < "01" ? t === "00:31:00" ? u < .42 : t < "00:31" : 1 }; },
    door: (to, near, q) => { if (to !== "living") return 0; const t = at(q), u = q ? q.k : 0; return t === "21:00:10" ? within(u, .54, .64) - within(u, .84, .94) : t === "21:30:20" ? 1 - within(u, .62, .73) : t === "22:20:05" ? within(u, .54, .64) : t === "22:21:00" ? 1 - within(u, 0, .16) : t === "22:30:00" ? within(u, .34, .42) * .7 - within(u, .6, .69) * .7 : t === "00:30:10" ? within(u, .58, .68) : /^00:31|^00:42|^01/.test(t) ? 1 : 0; } });

  /* ---------- 一樓大門：從大門上面往裡面看，信箱、電梯、拉上的鐵柵門都在畫面裡 ---------- */
  const LIFT5 = [W5(144, 128), W5(146, 84), W5(162, 22)], CAR5 = [W5(165, 14), W5(165, -9)], RIDE = "stand+type";
  const enter = (id, x = {}, stop = .5) => q => q.k < stop ? { line: LIFT5, k: within(q.k, 0, stop - .02), ...x } : q.k < .7 ? { line: [LIFT5[2]], head: 158, ...x, pose: x.press || RIDE } : { line: [LIFT5[2], ...CAR5], k: within(q.k, .7, .88), ...x };
  const leave5 = x => q => ({ line: [...back(CAR5), ...back(LIFT5)], k: within(q.k, .16, 1), ...x });
  CLIPS.s15_lobby = cast({
    "20:58:30": { liC: enter("liC") }, "21:31:10": { liC: leave5() },
    "22:18:20": { jieC: enter("jieC", { pose: "stand+carry@lunch", press: "stand+type&lunch" }) }, "22:23:00": { jieC: leave5() },
    "22:50:40": { capC: q => q.beat.st && q.beat.st.floor === 3 ? null : { ...enter("capC")(q), nod: 26 } },
    "00:41:00": { emtC: q => q.beat.st.floor === 5 ? null : enter("emtC", { pose: "stand+carry@medbag", press: "stand+type&medbag", mood: "worried" }, .36)(q), emtD: q => q.beat.st.floor === 5 ? null : { line: q.k < .66 ? [W5(132, 190), W5(136, 110), W5(150, 84)] : [W5(150, 84), W5(165, 56), W5(165, -8)], k: q.k < .66 ? within(q.k, .04, .56) : within(q.k, .68, .98), pose: "stand+push@gurney", head: q.k < .56 || q.k > .68 ? undefined : 160, mood: "worried" } },
    "00:59:10": { liC: q => q.beat.st.floor === 5 ? null : enter("liC", { mood: "shock" }, .4)(q) }
  }, { room: () => "safehouse/lobby5", view: q => { const f = q && q.beat.st && q.beat.st.floor || 1; return f > 1 ? glide(vw(152, 34, 236, 26, 24, 5), vw(166, 8, 118, 12, 38, 3), within(q.k, 0, .4)) : vw(152, 34, 236, 26, 24, 5); }, opt: q => { const f = q && q.beat.st && q.beat.st.floor || 1, u = q ? q.k : 0, n = q && f > 1 ? Math.min(f, 1 + Math.floor(within(u, .04, .6) * f)) : 1; return { phase: 0, tall: 1, lift: [String(n), 0] }; },
    door: (to, near, q) => { const t = at(q), u = q ? q.k : 0; return to !== "hall5" || (q && q.beat.st && q.beat.st.floor > 1) ? 0 : /^(21:31|22:23)/.test(t) ? within(u, .02, .16) - within(u, .5, .62) : within(u, t === "00:41:00" ? .4 : .6, t === "00:41:00" ? .5 : .7) - within(u, .92, 1); } });

  for (const id in CLIPS) CLIP3.stage("safehouse:" + id, CLIPS[id]);
})();
