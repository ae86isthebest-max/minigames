/* =========================================================
   第 13 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case13_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 金曲 KTV 裡面白天晚上都開著燈；後門那條巷子第 1 天是半夜，之後是白天
   - 沙發、長桌、夜市的攤車、遊藝場的機台在 style3d/ktv3.js
   ========================================================= */
(() => {
  const EP13 = typeof CASES !== "undefined" && CASES.find(c => c.id === "ktv");
  if (!EP13 || !EP13.world || !EP13.world.ktv || !EP13.world.ktv.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, RR, T, O, L, P, V: grad, bust } = ART2D, LINES = ART2D.lines, F = FURN, Y1 = 17.5, DEG = Math.PI / 180;
  const { got, ceil, C3, sheet, pinned, sticky, rows, scrib, doormat, tag } = NOTE3, room = NOTE3.room("ktv");
  const sitz = k => k.id === "paper" ? 7 : 0;      // 紙雕風的人是一張紙：坐在側著的椅子上要往前一點，才不會被椅面擋住
  // 主角站在 (x, y) 附近做某個動作（開櫃子、拉抽屜……）：0～1，慢慢變過去
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const lookOf = id => EP13.suspects.find(q => q.id === id).look;

  /* =========================================================
     金曲 KTV：紫色的牆、酒紅色的花地毯、金色的邊
     ========================================================= */
  const VIO = C3("#7d5cb4", "#866ab2", "#4e326c"), VIO2 = C3("#8b6cc2", "#9379be", "#5d3f7f"), DKV = C3("#4b3582", "#5b478a", "#2d1c46"), WINE = C3("#a63d63", "#ad5273", "#7c2a48"), ROSE = C3("#c4597f", "#c56a8c", "#9c4163"), GOLDY = C3("#f0bd62", "#eec07a", "#c99a4a");
  const PINK = "#ff6ac0", CYAN = "#6ad8ff";
  const LIT = { night: () => true, nightL: { key: "#ffe6f4", k: .66, sky: "#dcc0ff", land: "#8a5f9e", h: .74, env: .42 } };
  // 房間的殼：花地毯、牆腳一條發亮的光
  const ktv = (k, h, q, o) => { const { c = WINE, c2 = ROSE, glow = PINK, wall = VIO, wall2 = VIO2 } = o || {}; k.room({ h, wall: { c: wall, pat: "diamond", pc: wall2, pw: 15, base: DKV, crown: "gold", dado: { h: 14, c: DKV, kind: "panel", rail: "gold" } }, floor: { kind: "carpet", c, pat: 0 }, lip: DKV, ...q });
    k.use("noline"); const nx = Math.round(k.w / 30), nz = Math.max(2, Math.round(k.d / 24)); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++){ const x = (i + (j % 2 ? .78 : .28)) * k.w / nx, z = (j + .5) * k.d / nz; if (x < k.w - 4) k.at(x, .05, z, (i * 7 + j * 13) % 30, () => F.rosette(k, { r: 5.2, c: k.c(c2), c2: k.c(GOLDY) })); }
    if (glow) k.hang(() => { k.use("plain"); k.box(k.w / 2, h - 6.6, .9, k.w, 1, .8, glow, { r: .3, seg: 1, mat: "glow" }); }); };
  // 包廂的門：酒紅色、一塊亮著（或暗著）的玻璃；上面是門牌和一盞小燈（c：綠色＝可以進，紅色＝勿擾，沒有＝沒開燈）
  const DOOR = C3("#a83a58", "#b04f68", "#7a2a40"), PLATE = "#a9762a";
  const boxdoor = on => ({ c: DOOR, frame: "gold", H: 41, pane: 1, lit: on ? "#ffb0dc" : "#6a5a86", beyond: "#6a4a8a" });
  const boxsign = (k, x, n, c, a = .5) => { k.use("plain"); k.box(x + 8.4, 45.4, .9, 15.4, 7, 1.4, "gold", { r: .6, seg: 1, mat: "gold" }); k.pic(x + 8.4, 46, 1.64, 14.2, 5.8, LINES(PLATE, [[n, 1, "#ffffff"]]), { k: 14 }); k.box(x + 20, 45.4, .9, 6.4, 7, 1.8, "=#2a2240", { r: 1.2, seg: 1 }); k.ball(x + 20, 48.9, 2, 2.1, 2.1, 1.3, c || "=#5a5276", { a: 14, b: 10, ...(c ? { mat: "glow" } : {}) }); if (c) k.light(x + 20, 48.9, 6, { c, k: .7 * a, gc: c, s: 26, a }); };

  /* ---------- 櫃台：霓虹燈壞了一半、開幕照、訂位板、長長的櫃台 ---------- */
  const OPENING = (g, w, h) => { grad(g, 0, 0, w, h, ["#f0deb4", "#d8b982"]); for (let i = 0; i < 6; i++) O(g, w * (.08 + i * .17), h * (.12 + (i % 2) * .06), h * .055, ["#d8604a", "#e8b84a", "#7aa06a"][i % 3]); bust(g, w * .37, h * .4, h * .16, { skin: "#dcae82", hair: "#2a2220", top: "#fff6e6", coat: "#46465a", tie: "#a8323a" }); bust(g, w * .66, h * .56, h * .12, { skin: "#e6ba8e", hair: "#2a2220", top: "#5a86c8", laugh: 1 }); L(g, [[w * .76, h * .7], [w * .735, h * .56]], "#2b2a35", h * .035); O(g, w * .733, h * .53, h * .04, "#8f96a6"); R(g, 0, h * .7, w, h * .12, "#d2342e"); O(g, w * .52, h * .76, h * .09, "#e8514a"); [-1, 1].forEach(s => P(g, [[w * .52, h * .76], [w * (.52 + s * .1), h * .68], [w * (.52 + s * .1), h * .84]], "#c02a28")); R(g, 0, h * .82, w, h * .18, "#8f2a26"); T(g, "金曲 KTV　開幕誌慶　1993", w / 2, h * .915, h * .1, "#ffe8a8", { b: 900 }); };
  // 訂位板：二十間包廂，只有六間有寫名字；808 用紅筆框起來，旁邊很小的「免費」
  const BOOKING = (g, w, h) => { R(g, 0, 0, w, h, "#fbfaf4"); R(g, 0, 0, w, h * .15, "#3f6fb4"); T(g, "今 晚 訂 位", w / 2, h * .08, h * .1, "#ffffff", { b: 900 }); const N = { 2: ["802", "陳小姐"], 4: ["805", "小慧"], 8: ["809", "林先生"], 12: ["813", "黃先生"], 17: ["818", "王先生"], 7: ["808", "凱 VIP"] }; for (let i = 0; i < 20; i++){ const a = w * .19, b = h * .205, x = w * .025 + (i % 5) * a, y = h * .165 + (i / 5 | 0) * b; g.strokeStyle = "#b8c0cc"; g.lineWidth = h * .006; g.strokeRect(x, y, a, b); T(g, String(801 + i), x + a * .24, y + b * .26, b * .3, "#8a92a0", { b: 700 }); if (N[i]) T(g, N[i][1], x + a * .5, y + b * .66, b * .38, "#2a3a6a", { b: 800 }); } const x = w * .405, y = h * .37; g.strokeStyle = "#e0302c"; g.lineWidth = h * .02; g.strokeRect(x + w * .004, y + h * .006, w * .182, h * .193); T(g, "免費", w * .625, h * .55, h * .05, "#e0302c", { b: 800 }); };
  const DOORCAM = (g, w, h) => { grad(g, 0, 0, w, h, ["#5a6a72", "#39464e"]); R(g, w * .28, h * .2, w * .44, h * .52, "#8fa6ae"); R(g, w * .49, h * .2, w * .02, h * .52, "#46545c"); P(g, [[0, h], [w * .28, h * .72], [w * .72, h * .72], [w, h]], "#4a5860"); T(g, "大門", w * .14, h * .1, h * .11, "#dfeaf0", { b: 800 }); O(g, w * .9, h * .1, h * .035, "#ff5a4a"); };
  const DESKCAM = (g, w, h) => { grad(g, 0, 0, w, h, ["#5f6a70", "#3f4a50"]); P(g, [[w * .1, h * .52], [w * .9, h * .52], [w, h * .8], [0, h * .8]], "#7f8a90"); R(g, 0, h * .8, w, h * .2, "#515c62"); RR(g, w * .5, h * .34, w * .2, h * .2, 2, "#2c363c"); T(g, "櫃台", w * .14, h * .1, h * .11, "#dfeaf0", { b: 800 }); O(g, w * .9, h * .1, h * .035, "#ff5a4a"); };
  const HOSTPC = (g, w, h) => { grad(g, 0, 0, w, h, ["#4a3a86", "#2a1f55"]); T(g, "金曲 KTV", w / 2, h * .46, h * .24, "#ffd9f0", { b: 900 }); R(g, w * .2, h * .68, w * .6, h * .05, "#ff8ad0"); };
  room("ktv", "kfront", (k, ph) => {
    const CLIP = k.o.clip; ktv(k, 60, { ...(CLIP ? { lip: 0 } : {}), doors: { koffice: { c: "#8a5638", frame: "#5a3626", H: 43, sign: "店長辦公室", signC: "#7a5a34", signW: 30, beyond: "#e0cfac" }, khall: { c: DOOR, frame: "gold", H: 44, sign: "包廂走廊", signC: PLATE, signW: 30, beyond: "#7a559a" } }, gap: [[128, 172]] });
    if (!CLIP) k.put("frame", 32, 0, { y: 24, w: 36, h: 27, c: "gold", draw: OPENING }); k.mark("o13_photo", 32, 38, 3);
    k.at(78, 25, 0, 0, () => { k.use("metal"); k.box(0, 0, .8, 42, 28, 1.6, "=#c9d0da", { r: .6 }); k.pic(0, 1.3, 1.66, 39.4, 25.4, BOOKING, { k: 12 }); }); k.mark("o13_booking", 78, 36, 3);
    k.put("neon", 138, 0, { y: 33, w: 68, h: 19, t: "金曲", c: PINK, c2: CYAN, bad: 1, light: { c: "#ff9ad8", k: .5, a: .1, s: 60 } }); k.mark("d13_neon", 138, 42, 4);
    k.put("cam", 104, 0, { y: 56, turn: -40, s: .8 }); k.put("cam", 190, 0, { y: 56, turn: 30, s: .8 });
    // 長長的櫃台：監視器（兩格畫面）、店裡的電腦（背面向著我們）、點歌紀錄、點餐的平板、小費罐
    k.put("ledcounter", 126, 37, { w: 136, d: 22, h: 21, c: C3("#6a4a9a", "#7558a0", "#4a2f66"), led: PINK, top: C3("#3f3268", "#4c3f74", "#281c40") }); const Y = 21.4;
    k.put("monitor", 82, 36, { y: Y, w: 36, h: 16, draw: ART2D.cctv([DOORCAM, DESKCAM], 2) }); k.mark("cctv_door", 73, 35, 38); k.mark("cctv_counter", 91, 35, 38);
    if (CLIP && k.o.set !== "cut") k.at(150, 0, k.d, 180, () => { k.wallRun({ a: -158, b: 158, h: 60, t: 6, c: VIO, pat: "diamond", pc: VIO2, pw: 15, base: DKV, crown: "gold", dado: { h: 14, c: DKV, kind: "panel", rail: "gold" }, open: [[-24, 24, 0, 49]] }); k.doubleDoor(-24, 24, 49, { glass: 1, c: "gold", frame: "gold", deep: 14, view: "night", lit: 1 }, "street"); });
    k.at(131, Y, CLIP ? 34 : 37, CLIP ? -148 : 180, () => F.monitor(k, { w: 25, h: 15, draw: HOSTPC })); k.at(CLIP ? 120 : 130, Y, CLIP ? 30.4 : 31, CLIP ? 32 : 0, () => { k.use("plain"); k.box(0, 0, 0, 15, .9, 5, "=#e8e4f0", { r: .4 }); k.pic(0, .94, 0, 13.6, 4, (g, w, h) => { R(g, 0, 0, w, h, "#cfc8de"); for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) R(g, w * (.01 + c * .0762), h * (.04 + r * .245), w * .06, h * .19, "#ffffff"); }, { lay: 1, k: 12 }); k.pad(11, 0, .4, 2.6, 1.5, 4, "white", { e1: .8, e2: .8 }); });
    k.at(130, Y, 37, 0, () => { if (CLIP) return; sticky(k, 6.8, 7.4, 2.4, 9, 8, ["manager", "jinqu1993"], "#ffe98a", 5); }); k.mark("doc_lock", 123, 36, 39); k.mark("o13_pw", 138, 32, 40);
    sheet(k, 160, Y, 40, -6, 15, 12, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); R(g, 0, 0, w, h * .17, "#e0609a"); T(g, "點歌紀錄", w / 2, h * .09, h * .12, "#ffffff", { b: 900 }); for (let i = 0; i < 6; i++){ R(g, w * .06, h * (.25 + i * .12), w * .2, h * .045, "#8a92a8"); R(g, w * .3, h * (.25 + i * .12), w * (.3 + (i % 3) * .08), h * .045, "#4a5268"); R(g, w * .76, h * (.25 + i * .12), w * .16, h * .045, i > 2 ? "#e08a3a" : "#6a9ad8"); } }); k.mark("doc_song", 160, 24, 41);
    k.put("tablet", 177, 38, { y: Y, w: 15, h: 11, stand: 1, c: "#ffffff", draw: (g, w, h) => { R(g, 0, 0, w, h, "#fff7ec"); R(g, 0, 0, w, h * .2, "#e8643a"); T(g, "808 點餐", w / 2, h * .11, h * .14, "#ffffff", { b: 900 }); [["啤酒", "×12"], ["水果盤", "招待"], ["滷味拼盤", "×1"]].forEach(([a, b], i) => { T(g, a, w * .07, h * (.36 + i * .22), h * .14, "#3a3040", { a: "left", b: 700 }); T(g, b, w * .93, h * (.36 + i * .22), h * .13, "#c84a2a", { a: "right", b: 800 }); }); } }); k.mark("doc_order", 177, 31, 40);
    k.at(190, Y, 38, 0, () => { k.use("gold"); [[-1, .4, 1], [1.2, .4, .2], [-.4, .4, -1.2], [.4, 1, .6]].forEach(([x, y, z], i) => k.turn(x, y, z, [[1.3, 0], [1.3, .45], [0, .5]], i % 2 ? "=#d8dee6" : "=#c9d0da", { seg: 14, mat: "metal" })); k.use("plain"); k.turn(0, 0, 0, [[0, 0], [3.7, 0], [3.8, .5], [3.8, 9], [3.2, 10], [3.4, 10.6]], "glass", { seg: 24, mat: "glass" }); k.box(0, 3.2, 3.7, 6.2, 4, .4, "#fff3c8", { r: .4, seg: 1 }); k.pic(0, 3.4, 3.94, 5.8, 3.6, LINES("#fff3c8", [["謝謝您", 1, "#c8486a"]]), { k: 18 }); }); k.mark("o13_tip", 190, 32, 40);
    k.put("cup", 108, 40, { y: Y, c: "#ffd24a" }); k.put("pot", 60, 40, {}) ;
    // 等候的沙發、盆栽、歡迎的地墊、價目表
    k.put("tuftsofa", 37, 66, { w: 56, d: 26, h: 25, c: C3("#c8405e", "#c4566e", "#9a2f46"), glow: "#ffd27a" }); k.put("plant", 276, 76, { size: .95, kind: "palm", pot: "#c9a24a" }); doormat(k, 150, 86, 42, 15, "#8a3a5a"); k.pic(150, .9, 86, 36, 9, LINES("rgba(0,0,0,0)", [["歡 迎 光 臨", 1, "#ffe0a0"]]), { lay: 1, cut: 1, k: 6 });
    k.zone("R", () => k.at(34, 16, .4, 0, () => { k.use("plain"); k.box(0, 0, .8, 34, 32, 1.6, "=#2c2148", { r: .8 }); k.pic(0, 1.6, 1.66, 31, 28.8, LINES("#2c2148", [["歡唱價目", 1.1, "#ffe28a"], ["平日 $99 起", .9, "#ffffff"], ["包廂八折", .9, "#ff9ad0"]]), { lit: 1 }); }));
    return { ...LIT, stand: { o13_booking: [76, 82], cctv_door: [73, 122], cctv_counter: [91, 122], doc_lock: [122, 122], o13_pw: [140, 122], doc_song: [160, 122], doc_order: [177, 122], o13_tip: [192, 122], o13_photo: [32, 80] }, poses: [{ at: [96, 126], x: 88, z: 76 }, { at: [118, 136], x: 126, z: 80 }] };
  });

  /* ---------- 包廂走廊：801 到 808 一排門、門上的小燈；808 旁邊是倉庫 ---------- */
  room("ktv", "khall", (k, ph) => {
    const CLIP = k.o.clip, X = i => 60 + i * 34, shut = [0, 1, 2, 3, 5, 6], red = CLIP ? k.o.set !== "calm" : ph === 0 && k.o.red !== false;
    ktv(k, 58, { doors: { k805: boxdoor(ph === 0), k808: boxdoor(ph === 0), kfront: { c: DOOR, frame: "gold", H: 44, beyond: "#7a559a" }, kback: { kind: "none" } }, holes: shut.map(i => [X(i), X(i) + 22, 0, 41]), ways: [{ side: "R", at: [12, 44], H: 42, kind: "none", beyond: "#4a4458" }] });
    shut.forEach(i => k.doorway(X(i), X(i) + 22, 41, boxdoor(false))); for (let i = 0; i < 8; i++) boxsign(k, X(i), String(801 + i), red && i === 7 ? "#ff3a3a" : ph === 0 && i === 4 || CLIP && i === 7 ? "#4aff7a" : null, CLIP ? .24 : .5); k.mark("o13_redlamp", X(7) + 20, 48, 4);
    k.put("cam", 189, 0, { y: 53, turn: -34, s: .85 }); k.mark("cctv_hall", 189, 50, 5);
    // 歌星的簽名海報；最後一張是跟店長的合照
    [0, 1, 2].forEach(i => k.at(14 + i * 15.4, 34, 0, 0, () => { k.use("plain"); k.box(0, 0, .5, 14, 18, 1, "gold", { r: .3, seg: 1, mat: "gold" }); k.pic(0, .6, 1.04, 12.8, 16.8, ART2D.star90(i), { k: 14 }); }));
    k.put("frame", 29, 0, { y: 17, w: 33, h: 16, c: "gold", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#5a3a8a", "#a8508a"]); [.12, .3, .76, .92].forEach((x, i) => O(g, w * x, h * .16, h * .07, ["#ffe28a", "#ff9ad0"][i % 2])); bust(g, w * .3, h * .5, h * .21, { skin: "#e8bc92", hair: "#1f1a22", top: "#ffffff", coat: "#2a2a36", laugh: 1 }); bust(g, w * .54, h * .5, h * .21, { skin: "#f4cfa8", hair: "#4a2a1a", top: "#e0406a", long: 1, laugh: 1 }); T(g, "給小文", w * .84, h * .42, h * .15, "#fff2c0", { b: 900 }); T(g, "唱得比我好", w * .8, h * .62, h * .115, "#fff2c0", { b: 900 }); } }); k.mark("o13_hallphoto", 29, 26, 3);
    // 員工守則：第三條是手寫的
    pinned(k, 333, 22, 15, 22, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "員工守則", w / 2, h * .12, h * .1, "#b82a3a", { b: 900 }); T(g, "一、紅燈一律", w / 2, h * .3, h * .072, "#2b2f45", { b: 700 }); T(g, "不得進入", w / 2, h * .4, h * .072, "#2b2f45", { b: 700 }); T(g, "二、違者記過", w / 2, h * .54, h * .072, "#2b2f45", { b: 700 }); T(g, "三、店長說了算", w / 2, h * .74, h * .08, "#2a4ad8", { b: 800 }); }, 2); k.mark("d13_rule", 333, 34, 2);
    // 倉庫：門口就看得到一箱一箱的空啤酒瓶、舊麥克風、壞掉的點歌機
    k.at(334, 0, 17, -80, () => F.crate(k, { n: 2, c: "#d8a030", empty: 1 })); k.zone("R", () => { k.at(28, 0, -12, 0, () => F.karaoke(k, { w: 26, h: 26, d: 13, c: "=#7a7488", play: () => 0, draw: (g, w, h) => R(g, 0, 0, w, h, "#26222e") })); k.at(28, 46, .6, 0, () => { k.use("plain"); k.box(0, 0, 0, 17, 7, 1.2, "=#e6e0ee", { r: .6, seg: 1 }); k.pic(0, .8, .66, 15.6, 5.4, LINES("#e6e0ee", [["倉 庫", 1, "#3a3048"]])); }); }); k.mark("o13_storage", 334, 16, 26);
    // 808 門口的推車：一盤涼掉的滷味；一個輪子歪了
    const stew = () => k.at(-3, 22.6, 1, 6, () => F.stewplate(k, { slip: ["808　01:01", "滷味拼盤"] }));
    if (CLIP){ const was = k.part(290, 0, 14, () => F.cart(k, { w: 30, d: 16, h: 22 })), now = k.part(283, 0, 29, () => F.cart(k, { w: 30, d: 16, h: 22, bent: 1 })), food = k.part(283, 0, 29, stew); k.tick((t, o) => { const v = o.kick ?? 1; was.visible = v <= 0; now.visible = v > 0; food.visible = !!o.plate; now.position.set(7 * (1 - v), 0, -15 * (1 - v)); now.rotation.y = Math.sin(v * 7) * .34 * (1 - v); }); }
    else if (k.o.cart !== false){ k.put("cart", 283, 29, { w: 30, d: 16, h: 22, bent: 1 }); k.at(283, 0, 29, 0, stew); } k.mark("o13_cart", 283, 27, 30);
    [[24, 60], [112, 60], [200, 60], [288, 60]].forEach(([x, z]) => ceil(k, x, z * .5, .3, "#ffd8f0"));
    if (ph === 2) k.put("cup", 300, 66, { c: "#ffffff" });
    return { ...LIT, stand: { o13_storage: [314, 90], o13_hallphoto: [30, 72] }, poses: [{ at: [290, 118], act: "kneel", x: 290, z: 62, as: "sitFloor", mood: "tired" }] };
  }, o => (o.red === false ? "g" : "") + (o.cart === false ? "n" : ""));

  /* ---------- 808：最裡面那間；後面一張長沙發、前面一張長桌，球燈還在轉 ----------
     k.o.body＝沙發上那個人、k.o.tv＝電視開著（沒寫就看第幾天） */
  const SONG = ART2D.songtv({ title: "愛的代價", tag: "熱門排行　自動播放中", sub: "808" }), BLACK = (g, w, h) => { grad(g, 0, 0, w, h, ["#2a2838", "#191824"]); P(g, [[w * .08, 0], [w * .22, 0], [w * .06, h], [0, h], [0, h * .5]], "rgba(255,255,255,.07)"); };
  // 側躺在沙發上，一隻手垂在沙發前面
  RIG.ACTS.sofaLie = { t: 2, k: [{ rot: -90, roll: -64, sF: 80, eF: 80, tF: -90, sB: 24, eB: 50, hF: 22, kF: 34, hB: 40, kB: 44, hx: 10, es: 1 }] };
  room("ktv", "k808", (k, ph) => {
    const CLIP = k.o.clip, body = k.o.body ?? (ph === 0 && !CLIP), on = k.o.tv ?? ph === 0, WALL8 = C3("#5a56a8", "#6660a6", "#363064"), when = (f, see, x = 0, y = 0, z = 0) => { if (!CLIP) return k.at(x, y, z, 0, f); const g = k.part(x, y, z, f); k.tick((t, o) => { g.visible = !!see(o); }); return g; };
    if (CLIP && !/open/.test(k.o.set)) k.at(144, 0, k.d, 180, () => { k.wallRun({ a: -152, b: 152, h: 60, t: 6, c: WALL8, pat: "diamond", pc: C3("#6862b6", "#746eb2", "#423b76"), pw: 15, base: DKV, crown: "gold", dado: { h: 14, c: DKV, kind: "panel", rail: "gold" }, open: [[88, 124, 0, 43]] }); k.doorway(88, 124, 43, { kind: "panel", c: DOOR, frame: "gold", beyond: "#b06a9a" }, "khall"); k.tall(() => k.wallRun({ a: -152, b: 152, h: 78, c: DKV, open: [[-152, 152, 0, 60]] })); });
    ktv(k, 60, { ...(CLIP ? { lip: 0, doors: { khall: { kind: "skip" } } } : { doors: { khall: { c: DOOR } }, gap: [[20, 56]] }) }, { wall: WALL8, wall2: C3("#6862b6", "#746eb2", "#423b76"), c: C3("#8a3a78", "#925286", "#672a5a"), c2: C3("#ac5596", "#ae6a9c", "#854078"), glow: CYAN });
    const SOFA = C3("#b45ad0", "#b46cc8", "#83409e"); k.put("tuftsofa", 56, 15.4, { w: 100, d: 31, h: 29, c: SOFA }); k.at(262, 0, 45, -90, () => F.tuftsofa(k, { w: 72, d: 30, h: 27, c: SOFA }));
    // 大電視、點歌機
    const tv = draw => () => F.tv(k, { w: 84, h: 45, stand: 0, draw }); let play = 1; if (CLIP){ when(tv(SONG), o => o.tv !== 0, 149, 8, 1.6); when(tv(BLACK), o => o.tv === 0, 149, 8, 1.6); k.tick((t, o) => { play = o.tv === 0 ? 0 : 1; }); } else k.at(149, 8, 1.6, 0, tv(on ? SONG : BLACK)); if (on || CLIP) k.light(149, 30, 16, { c: "#ffb08a", k: .4, gc: "#ffb0a0", s: 90, a: .14, on: () => play }); k.mark("o13_tv", 149, 33, 4);
    k.put("karaoke", 216, 9, { w: 40, h: 33, d: 16, play: () => on || CLIP ? play : 0, draw: on || CLIP ? LINES("#1d2a63", [["808", 1, "#ffe28a"], ["最後觸控 01:02", .62, "#ffffff"]]) : BLACK });
    if (ph === 2 && !CLIP){ k.at(246, 32, .4, 0, () => F.cordcoil(k, {})); k.mark("o13_unplug", 246, 26, 5); } else { k.use("plain"); k.box(246, 8, .6, 6, 6, 1.2, "#ffffff", { r: .5, seg: 1 }); k.box(246, 9.4, 1.8, 3, 3.4, 2, "=#4a4458", { r: .5 }); k.tube([[246, 9.4, 2.6], [244, 3, 3.4], [238, .8, 4], [234, .8, 4]], .5, "=#4a4458"); }
    // 門邊的面板：斜斜的，按了紅色，門外的燈就變紅、門就鎖上
    k.zone("L", () => k.at(-58, 19, 1.4, -26, () => { k.use("plain"); k.box(0, .6, -1.4, 10, 17, 4, "=#cfc6dc", { r: .8, seg: 1 }); F.dndpanel(k, { on: (CLIP ? /red/.test(k.o.set) : k.o.red ?? ph === 0) ? "red" : "green", light: 1 }); }, 1.1)); k.mark("o13_panel", 4, 30, 58);
    // 長桌上：三包封口袋、打開的菸盒、撕開的夾鏈袋、沒人動過的水果盤、手機、菸灰缸、麥克風
    k.put("ktvtable", 130, 47, { w: 144, d: 23, h: 14, glow: "#8a7aff" }); const Y = 14.3;
    if (!k.o.clean){ [[70, 6], [77, -5], [84, 9]].forEach(([x, a]) => k.at(x, Y, 48, a, () => F.sealbag(k, {}))); k.mark("o13_bags", 77, 17, 49); if (CLIP) [0, 1].forEach(gone => { const g = when(() => k.at(0, 0, 0, -4, () => F.pocketcase(k, { gone })), o => gone === (o.slip ? 0 : 1), 98, Y, 48); k.tick((t, o) => { const [x, z, ry = 0] = o.box || [98, 48]; g.position.set(x - 98, 0, z - 48); g.rotation.y = ry * DEG; }); }); else k.at(98, Y, 48, -4, () => F.pocketcase(k, {})); k.mark("o13_cigcase", 98, 21, 47); when(() => k.at(0, 0, 0, 12, () => F.tornzip(k, {})), o => o.torn, 114, Y, 50); k.mark("ev_bagb", 114, 16, 51);
      k.at(170, Y, 48, 0, () => { F.ashtray(k, { c: "#c9d0da" }); k.at(0, 1.3, 0, 0, () => F.slimbutts(k, { list: [[-1.4, .4, 4, 30], [1, -.8, 4, -44], [1.2, 1.2, 4, 80]] })); }); k.mark("o13_ashtray", 170, 18, 49); when(() => k.at(0, 0, 0, 9, () => { k.use("plain"); k.box(0, 0, 0, 7.4, 1, 13, "=#2b2a35", { r: .6 }); k.pic(0, 1.04, 0, 6.6, 12, (g, w, h) => { grad(g, 0, 0, w, h, ["#7ac0f0", "#4a7ac8"]); T(g, "02:46", w / 2, h * .13, h * .1, "#ffffff", { b: 900 }); bust(g, w * .5, h * .66, h * .15, { skin: "#f4cfa8", hair: "#2a201c", top: "#ffffff", bob: 1, laugh: 1 }); RR(g, w * .06, h * .22, w * .88, h * .12, h * .02, "rgba(255,255,255,.9)"); T(g, "店長：明天中午", w / 2, h * .285, h * .055, "#2b2f45", { b: 700 }); }, { lay: 1, lit: 1, k: 18 }); }), o => !o.call, 155, Y, 49); k.mark("o13_phone", 155, 17, 50); }
    when(() => F.treatplate(k, { card: ["店長招待", "祝您歡唱"] }), o => o.fruit !== 0, 135, Y, 46); k.mark("o13_fruit", 135, 21, 47);
    k.at(186, Y, 46, 24, () => F.mic(k, { c: "#e0506a" })); k.at(189, Y, 52, -8, () => { F.mic(k, { c: "#4a8ae0" }); k.use("plain"); k.rod([-6, 1.5, 0], [-3.4, 1.5, 0], 1.5, "#e6d8b0", { seg: 12 }); }); k.mark("o13_mic", 188, 18, 50);
    [[146, 39, "#7a4a22"], [152, 41, "#7a4a22"], [104, 39, "#7a4a22"]].forEach(([x, z, c]) => k.put("bottle", x, z, { y: Y, c, h: 11, label: "#f4d28a" })); [[122, 40], [160, 40]].forEach(([x, z]) => k.put("glass", x, z, { y: Y, fill: "#e8b04a", lv: .5 }));
    // 扶手上的皮外套（內袋裡一本小帳本）
    if (!k.o.clean){ k.at(102, 20.4, 16, 0, () => F.armjacket(k, { book: 1 })); k.mark("o13_ledger", 102, 25, 18); }
    k.at(106, 51, 30, 0, () => F.discoball(k, { r: 5.4, up: 30 })); k.mark("d13_ball", 106, 51, 32); [["#ff6ad0", 40, 34, 24], ["#6ab8ff", 236, 34, 30]].forEach(([c, x, y, z]) => k.light(x, y, z, { c, s: 0, k: .4, dz: 10 }));
    if (body) k.mark("ev_body", 52, 28, 25);
    return { ...LIT, nightL: { ...LIT.nightL, sky: "#d2c0ff" }, stand: { d13_ball: [126, 82], o13_panel: [18, 122], o13_unplug: [246, 82], o13_ledger: [115, 90] }, block: body ? [[2, -2, 104, 34]] : [], poses: [{ at: [112, 130], act: "kneel", x: 222, z: 56, head: -62 }],
      people: o => body && !o.clip ? [{ id: "kaiBody", L: EP13.looks.kaiC, x: 47, y: 60 + 23, act: "sofaLie", face: 1, mood: "tired", up: 11.4 }] : [] };
  });

  /* ---------- 805：生日派對；氣球、蛋糕、抽光的面紙 ---------- */
  room("ktv", "k805", (k, ph) => {
    ktv(k, 58, { doors: { khall: { c: DOOR } }, gap: [[132, 168]] }, { wall: C3("#d0688e", "#cf7a9a", "#a03c62"), wall2: C3("#dc7a9e", "#d98aa8", "#b04c72"), c: C3("#6a4aa8", "#7560a8", "#4a2f74"), c2: C3("#8a66c4", "#8e78c0", "#66469a"), glow: "#ffd24a" });
    k.at(26, 0, 48, 90, () => F.tuftsofa(k, { w: 72, d: 31, h: 27, c: C3("#ee6a98", "#ea7ea4", "#c04070"), glow: "#ffd27a" }));
    k.at(125, 7, 1.6, 0, () => F.tv(k, { w: 66, h: 36, stand: 0, draw: ph === 0 ? ART2D.songtv({ title: "浪子回頭", sub: "805" }) : BLACK })); k.at(125, 55, 1.6, 0, () => F.letterbanner(k, { w: 128, sag: 3.4 }));
    k.put("balloons", 60, 9, { list: [[-7, 34, 0, "#ff5a9a"], [5, 39, -1, "#ffd24a"], [-1, 29, 3, "#6ac8ff"]] }); k.put("balloons", 194, 9, { list: [[-6, 36, 0, "#8ae07a"], [7, 32, 1, "#ff5a9a"], [1, 41, -1, "#b48aff"]] }); k.put("karaoke", 226, 9, { w: 32, h: 30, d: 15, play: () => ph === 0 ? 1 : 0, draw: LINES("#1d2a63", [["805", 1.1, "#ffe28a"]]) });
    k.at(28, 20, 80, 0, () => F.papercrown(k, {})); k.mark("d13_crown", 28, 24, 82);
    // 桌上：切了兩塊的蛋糕、登入中的平板、兩盒抽光的面紙
    k.put("ktvtable", 120, 40, { w: 124, d: 23, h: 14, glow: PINK }); const Y = 14.3; k.at(77, Y, 40, 0, () => F.cutcake(k, { t: "24" })); k.mark("o13_cake", 77, 23, 41);
    k.at(108, Y, 41, -5, () => F.tablet(k, { w: 17, h: 12, c: "#ffffff", draw: (g, w, h) => { R(g, 0, 0, w, h, "#fff0f6"); R(g, 0, 0, w, h * .2, "#e85a9a"); T(g, "會員　蘇曼妮", w / 2, h * .11, h * .13, "#ffffff", { b: 900 }); ["浪子回頭", "愛的代價", "再見的時候"].forEach((t, i) => { O(g, w * .1, h * (.36 + i * .22), h * .05, "#e85a9a"); T(g, t, w * .18, h * (.36 + i * .22), h * .14, "#3a3040", { a: "left", b: 700 }); }); } })); k.mark("o13_805tab", 108, 17, 42);
    k.at(135, Y, 38, 8, () => F.tissuebox(k, { empty: 1 })); k.at(152, Y, 41, -12, () => F.tissuebox(k, { empty: 1, c: "#ffb0c8" })); k.at(143, Y, 46, 0, () => F.tissuewads(k, { pts: [[0, 0, 0, 1.6], [4, 0, .6, 1.4]] })); k.mark("o13_tissue", 144, 19, 41); k.put("glass", 168, 36, { y: Y, fill: "#ff9ac0", lv: .6 }).put("glass", 174, 41, { y: Y, fill: "#ffd24a", lv: .4 }); k.at(92, Y, 33, 0, () => F.plate(k, { r: 4, food: () => k.box(0, 0, 0, 4, 3, 3, k.c("#6a3d28"), { r: .4 }) }));
    k.put("bin", 216, 52, { r: 7, h: 15, c: "#5a5470", junk: [] }); k.at(216, 14, 52, 0, () => F.tissuewads(k, { pts: [[-2.6, 0, 1, 2.3], [2.6, .2, .6, 2.2], [0, 1.6, -1.6, 2.4], [.4, 2.6, 1.8, 1.9]] })); k.at(204, 0, 62, 0, () => F.tissuewads(k, { pts: [[0, 0, 0, 1.7], [22, 0, 4, 1.6]] }));
    [["#ffb0d8", 60, 40, 30], ["#ffe0a0", 190, 40, 30]].forEach(([c, x, y, z]) => k.light(x, y, z, { c, s: 0, k: .35, dz: 10 }));
    return { ...LIT, nightL: { ...LIT.nightL, sky: "#ffd6ec" }, stand: { o13_tissue: [146, 118], d13_crown: [52, 128] }, poses: [{ at: [26, 96], x: 28 + sitz(k), z: 34, up: k.v(4.4, 2.4), head: 62 }, { at: [26, 124], x: 28 + sitz(k), z: 62, up: k.v(4.4, 2.4), head: 62 }] };
  });

  /* ---------- 店長辦公室：很小；父親的照片和小香爐、保險箱、存證信函、摺疊床 ---------- */
  room("ktv", "koffice", (k, ph) => {
    const open = doing(k, "drawer", 114, 112, 14), WD = "#8a5a3a";
    k.room({ h: 58, wall: { c: C3("#e6d8bc", "#e8dcc2", "#cbbd9f"), pat: "stripe", pc: C3("#dfcfae", "#e1d2b2", "#c2b28f"), pw: 12, base: "#6a4a34" }, floor: { kind: "tile", c: C3("#c2b49c", "#c8bba4", "#a0937e"), c2: C3("#b8a990", "#bfb199", "#968973"), size: 17 }, lip: "#6a4a34", doors: { kfront: { c: WD } }, gap: [[104, 136]] });
    k.put("tube", 120, 0, { y: 53, w: 46 });
    // 父親的黑白照片、香燒完的小香爐
    k.put("cabinet", 26, 8, { w: 32, d: 15, h: 21, c: WD, rows: [[1, 2, "d"]] }); k.at(26, 21, 4, 0, () => { F.photo(k, { w: 17, h: 20, c: "=#33303a", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#c4c4c0", "#8f8f8c"]); bust(g, w * .5, h * .6, h * .23, { skin: "#d6d4ce", hair: "#3a3a3a", top: "#f0f0ec", coat: "#4a4a4e", tie: "#2a2a2e" }); } }); }); k.at(26, 21, 11, 0, () => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [2.4, 0], [3.4, 1.4], [3.6, 3.4], [3, 3.6], [0, 3]], k.c("#b8863a"), { seg: 22 }); k.use("plain"); k.turn(0, 3, 0, [[2.9, 0], [0, .3]], "=#cfc8bc", { seg: 18 }); [-1, .2, 1.2].forEach((x, i) => k.rod([x, 3, i * .4 - .4], [x, 5 + i * .4, i * .4 - .4], .18, "#b8323a", { seg: 5 })); }); k.mark("o13_dad", 26, 36, 8);
    // 存證信函（圖釘）、排班表
    pinned(k, 62, 21, 22, 28, (g, w, h) => { R(g, 0, 0, w, h, "#fffef8"); g.strokeStyle = "#d8453a"; g.lineWidth = w * .012; for (let i = 0; i < 9; i++){ g.beginPath(); g.moveTo(w * .06, h * (.24 + i * .08)); g.lineTo(w * .94, h * (.24 + i * .08)); g.stroke(); } T(g, "郵局存證信函", w / 2, h * .1, h * .085, "#c8302a", { b: 900 }); [["黃啟文先生：", .29], ["台端積欠租金", .37], ["四個月，請於", .45], ["9 月 30 日前", .53], ["清償", .61]].forEach(([t, y], i) => T(g, t, w * .1, h * y, h * .062, i === 3 ? "#c8302a" : "#2b2f45", { a: "left", b: i === 3 ? 900 : 600 })); T(g, "房東　賴金水", w * .6, h * .86, h * .065, "#2b2f45", { b: 700 }); }, -1.5); k.mark("o13_rent", 62, 36, 2);
    k.at(98, 26, 0, 0, () => { k.use("plain"); k.box(0, 0, .5, 32, 23, 1, "#fffdf4", { r: .2, seg: 1 }); k.pic(0, .6, 1.04, 30.6, 21.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "九月排班表", w / 2, h * .1, h * .12, "#7a3a5a", { b: 900 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++){ R(g, w * (.05 + c * .13), h * (.22 + r * .19), w * .115, h * .16, (r + c) % 3 ? "#efe6d4" : ["#a8d0f0", "#ffc2d6", "#ffe0a0"][(r * 2 + c) % 3]); } }); });
    // 廠商帳簿
    k.put("shelf", 146, 6.6, { w: 46, d: 12, h: 48, n: 3, c: "=#7f8796", fill: (q, w, h, i) => { const C = ["#d8453a", "#4a78d8", "#f0e2c0", "#4a9a6a", "#e8a33a"]; let x = -w / 2 + 1; for (let j = 0; x < w / 2 - 6; j++){ const a = 4.6 + (j * 7 + i * 3) % 3, b = h * (.68 + ((j + i) % 3) * .07); q.use("plain"); q.box(x + a / 2, 0, 0, a - .3, b, 9, q.c(C[(j + i * 2) % 5]), { r: .4, seg: 1 }); q.box(x + a / 2, b * .5, 4.6, a - 1.6, b * .3, .3, "#fffdf4", { r: .1, seg: 1 }); x += a; } } }); k.at(163, 49, 7, 0, () => { sticky(k, 0, .2, 5.6, 19, 7.4, ["再不付就停貨"], "#fff3c8", 0); }); k.mark("o13_vendor", 146, 34, 13);
    // 保險箱（開著）：只剩零錢和一本存摺
    k.put("vault", 201, 11, { w: 32, d: 19, h: 31, c: "#5f7a72", open: .92, rows: 2, f: q => { q.use("plain"); q.at(-3, 3.6, 1, 8, () => { q.box(0, 0, 0, 13, 1.4, 8, q.c("#c8563a"), { r: .3, seg: 1 }); q.pic(0, 1.44, 0, 11.6, 6.8, LINES("#c8563a", [["存 摺", 1, "#ffe9c0"]]), { lay: 1 }); }); q.use("gold"); [[7, 3.6, 0], [8.6, 3.6, 2.4], [6, 3.6, 3], [7.4, 4.1, 1.4]].forEach(([x, y, z]) => q.turn(x, y, z, [[1.3, 0], [1.3, .5], [0, .55]], "=#d5dbe3", { seg: 14, mat: "metal" })); } }); k.mark("o13_safe", 201, 12, 16);
    // 辦公桌：最下面的抽屜、攤開的筆記本；椅子在左邊
    k.put("desk", 91, 33, { w: 66, d: 24, c: "#9a6a44", l: "legs", r: "drawers" }); const dr = k.part(113.6, 1.6, 45, () => { k.use("wood"); k.box(0, 0, -7, 17, 6, 14, k.c("#7a5234"), { r: .4 }); k.box(0, 0, .6, 18.6, 7, 1.6, k.c("#a8754c"), { r: .5 }); k.use("gold"); k.ball(0, 3.6, 1.8, 1.1, 1.1, 1, "gold", { a: 12, b: 8, mat: "gold" }); k.use("plain"); k.box(0, 6, -7, 14, .4, 9.6, "#fff6e2", { r: .1, seg: 1 }); k.pic(0, 6.44, -7, 13.4, 9, (g, w, h) => { R(g, 0, 0, w, h, "#fff6e2"); T(g, "借 據", w / 2, h * .16, h * .18, "#2b2f45", { b: 900 }); scrib(g, w * .1, h * .34, w * .8, 3, h * .13); T(g, "1,200,000", w * .4, h * .8, h * .16, "#c8302a", { b: 900 }); O(g, w * .82, h * .78, h * .1, "#d8453a"); }, { lay: 1 }); }); k.tick(t => { dr.position.z = open(t) * 9; }); k.mark("o13_iou", 113.6, 7, 48);
    k.at(84, Y1, 34, 4, () => F.ledger(k, { w: 22, d: 14, l: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "9 月", w * .3, h * .14, h * .13, "#3a4058", { b: 900 }); T(g, "9/16 領 2×3", w * .5, h * .4, h * .11, "#2a4a8a", { b: 700 }); T(g, "9/17 後巷", w * .46, h * .62, h * .11, "#2a4a8a", { b: 700 }); }, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "9/20 中午", w * .5, h * .3, h * .12, "#2a4a8a", { b: 800 }); T(g, "凱　120", w * .4, h * .54, h * .15, "#2a4a8a", { b: 900 }); L(g, [[w * .68, h * .4], [w * .94, h * .7]], "#c8302a", h * .05); L(g, [[w * .94, h * .4], [w * .68, h * .7]], "#c8302a", h * .05); } })); k.mark("o13_notebook", 84, 20, 35); k.put("deskLamp", 64, 28, { y: Y1 }).put("ashtray", 108, 28, { y: Y1 }).put("cup", 118, 37, { y: Y1, c: "#e8f0f4" });
    k.put("office", 48, 38, { ry: 70, c: "#4a4458" });
    // 牆角的摺疊床：枕頭上還有睡過的印子
    k.put("campbed", 196, 60, { w: 74, d: 25, h: 11, c: "#5a8a5a", blanket: "#7a9ac0" }); k.use("fabric"); k.ball(164, 14.4, 60, 3.4, .6, 5, "=#e2ddd2", { a: 16, b: 8 }); k.mark("d13_cot", 176, 16, 62); k.put("slippers", 226, 78, {});
    ceil(k, 120, 40, .5);
    return { night: () => true, nightL: { key: "#fff4de", k: .8, sky: "#fff0d8", land: "#a89a84", h: .95, env: .5 }, stand: { o13_dad: [28, 80], o13_rent: [66, 114], o13_vendor: [146, 78], o13_safe: [198, 96], d13_cot: [180, 136], o13_iou: [113, 121], o13_notebook: [84, 112] }, poses: [{ at: [50, 96], x: 48, z: 38 + sitz(k), head: 58 }] };
  });

  // 水溝：一塊一塊的水泥蓋板，xs 那幾格是鐵的水溝蓋
  const ditch = (k, z, xs) => { xs.forEach(x => k.put("grate", x, z, { w: 42, d: 9 })); k.use("rough"); for (let i = 0; i * 26 < k.w - 2; i++){ const a = i * 26, b = Math.min(k.w, a + 25); if (!xs.some(x => b > x - 22 && a < x + 22)) k.box((a + b) / 2, -.5, z, b - a, .9, 11, k.c(C3("#c4c0b6", "#c8c4bb", "#96938a"), (i % 3 - 1) * .02), { r: .3, seg: 1 }); } };

  /* ---------- 後門＋後巷：鐵門、垃圾桶、裝菸蒂的鐵罐、睡在紙箱上的橘貓 ---------- */
  const GRAF = (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.translate(w * .5, h * .55); g.rotate(-.04); g.lineJoin = "round"; g.font = `900 ${h * .56}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = h * .14; g.strokeStyle = "#fff0a0"; g.strokeText("凱哥罩的", 0, 0); g.fillStyle = "#e0382e"; g.fillText("凱哥罩的", 0, 0); g.restore(); [[.1, .5, .2], [.24, .42, .22], [.4, .56, .17], [.18, .7, .2]].forEach(([x, y, r]) => { g.globalAlpha = .9; g.fillStyle = "#cfc4ae"; g.beginPath(); g.ellipse(w * x, h * y, w * r * .8, h * r * 1.5, .2, 0, 7); g.fill(); }); g.globalAlpha = 1; };
  // 只有監視器才看得到的那一邊：巷子對面的矮牆、停著的機車、巷子盡頭亮著燈的房子
  const alley = (k, { x0, x1, z, h, c, end = 1, bikes = [] }) => { k.at(0, 0, z, 180, () => k.wallRun({ a: -x1, b: -x0, h, c, pat: "brick", base: "#5f584e", crown: "#cfc1a8" })); bikes.forEach(([x, b, box]) => k.at(x, 0, z - 13, 78, () => F.scooter(k, { c: b, box }), 1.35));
    if (end){ k.floor({ kind: "asphalt", c: C3("#a7a3a0", "#aca7a2", "#6e6c68"), x0: k.w, x1, z0: 0, z1: z, slab: 0 }); k.wallRun({ a: k.w, b: x1, h: 52, c: C3("#b9c4c8", "#bdc6c8", "#7f8a90"), pat: "board", base: "#5a6268" }); k.at(x1, 0, z / 2, -90, () => { k.wallRun({ a: -z / 2 - 8, b: z / 2 + 8, h: 74, c: C3("#c98f6a", "#cb9a78", "#8f5f44"), pat: "brick", base: "#5a4a40" }); k.window3({ x: -16, y: 30, w: 26, h: 24, view: () => (g, w, h) => { grad(g, 0, 0, w, h, ["#ffe6a8", "#f6b85a"]); R(g, w * .1, h * .5, w * .24, h * .5, "rgba(120,60,30,.35)"); }, frame: "#6a5648" }); k.light(-16, 42, 14, { c: "#ffd88a", k: 0, gc: "#ffe2a0", s: 60, a: .4 }); }); } };
  room("ktv", "kback", (k, ph) => {
    const CLIP = k.o.clip, n = SKY3.dark(ph); k.room({ h: 60, left: 0, right: 0, lip: 0, wall: { c: C3("#d8cab0", "#dccfb6", "#a89c86"), pat: "tile", pc: C3("#cbbb9e", "#d0c1a6", "#988b74"), pw: 9, base: "#5f584e" }, floor: { kind: "asphalt", c: C3("#a7a3a0", "#aca7a2", "#6e6c68") }, doors: { khall: { kind: "metal", c: "#8b95a2", frame: "#5d6672", H: 44, beyond: "#7a559a", sign: "後門", signW: 17, signC: "#5a6a7a" } } });
    k.put("cam", 64, 0, { y: 50, turn: 20 }); k.mark("cctv_back", 64, 48, 5); k.put("wallLamp", 22, 0, { y: 42, on: () => n }); if (n) k.light(43, 50, 20, { c: "#ffe0a0", k: 1, s: 0 });
    k.use("metal"); k.rod([128, 0, 2.4], [128, 62, 2.4], 1.7, k.c("#8f98a4")); [12, 34, 52].forEach(y => k.box(128, y, 2, 5.4, 1.6, 4, k.c("#727c88"), { r: .3, seg: 1 })); [[101, 0], [259, 1]].forEach(([x, i]) => k.at(x, 28, 7, 0, () => { F.acOut(k, {}); k.use("metal"); [-9, 9].forEach(a => k.box(a, -1.6, -1, 1.4, 1.6, 12, "greyD", { r: .2, seg: 1 })); if (i) k.tube([[8, 3, 5], [10, -8, 1], [10, -28, 1]], .8, "#e8ecf0"); }));
    // 「凱哥罩的」噴漆，被油漆蓋掉一半
    k.pic(190, 24, 1.5, 88, 28, GRAF, { cut: 1, k: 6 }); k.mark("d13_wall", 200, 38, 2);
    k.put("wheelie", 77, 22, { c: "#3f9a5a", h: 25, t: "垃圾" }).put("wheelie", 101, 21, { c: "#3f9a5a", h: 25, t: "回收" }); k.put("carton", 78, 41, { w: 20, d: 12, h: 8, c: "#c89a62" }); k.mark("o13_bin", 84, 24, 30);
    k.put("smoketin", 124, 32, { n: 7 }); k.at(131, .3, 38, 0, () => F.slimbutts(k, { list: [[0, 0, 3.6, 30], [5, -3, 3.4, -50]] })); k.mark("o13_butts", 124, 10, 33);
    // 紙箱上睡覺的橘貓、一碗貓飼料
    k.at(212, 0, 31, -5, () => { k.use("rough"); k.box(0, 0, 0, 34, 8, 20, k.c("#d2a46a"), { r: .5 }); k.box(0, 7.8, 0, 30, .8, 16.6, k.c("#b98a50"), { r: .2, seg: 1 }); [-1, 1].forEach(s => k.tilt(s * 17, 8, 0, 0, 0, s * -38, () => k.box(0, 0, 0, 1, 7, 18, k.c("#dcb27a"), { r: .3, seg: 1 }))); k.pic(-6, 2, 10.2, 15, 5, LINES("#d2a46a", [["啤 酒", 1, "#8a5a2a"]])); k.at(0, 8.6, 0, 8, () => F.cat(k, { sleep: 1, c: "#f09a3e" })); }); k.mark("o13_alleycat", 212, 15, 32); k.at(238, 0, 40, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [3.4, 0], [4.4, 2.2], [3.8, 2.2], [0, 1]], k.c("#5ab0e0"), { seg: 20 }); k.ball(0, 1.4, 0, 3, .9, 3, k.c("#b07a4a"), { a: 14, b: 7 }); });
    // 水溝
    if (CLIP) alley(k, { x0: -40, x1: 380, z: 92, h: 47, c: C3("#c9b79a", "#cdbda4", "#988a74") });
    ditch(k, 80, [48, 252]); k.put("puddle", 166, 66, { w: 30, d: 11 }); k.put("crate", 280, 26, { n: 3, c: "#d8a030", empty: 1 }); if (!CLIP) k.put("trashbag", 52, 30, { r: 8 });
    return { ...SKY3.lit(ph, "warm"), stand: { cctv_back: [64, 100], o13_bin: [88, 116], o13_butts: [124, 112], o13_alleycat: [212, 116] }, poses: [{ at: [136, 98], act: "smoke", x: 154, z: 34 }] };
  });

  /* =========================================================
     刑大、鑑識中心、法醫室（房間的樣子在 base3.js）
     ========================================================= */
  const KID1 = { skin: "#e8bc94", hair: "#3a2a22", top: "#5a86c0" }, KID2 = { skin: "#f0cba6", hair: "#2a2220", top: "#e8a84a", bob: 1 }, KAI = { ...EP13.looks.kaiC, top: "#2b2d36" };
  // 夜市附近的地圖：三個紅圈
  const NEAR = (g, w, h) => { g.save(); g.translate(-w * .42, -h * .82); g.scale(1.95, 1.95); ART2D.chengang({ names: 0 })(g, w, h); g.restore(); RR(g, w * .3, h * .42, w * .4, h * .2, h * .04, "#fffdf6"); T(g, "港口夜市", w * .5, h * .525, h * .125, "#c8302a", { b: 900 }); g.strokeStyle = "#e0302c"; g.lineWidth = h * .03; [[.24, .28, 0], [.72, .3, 1], [.38, .8, 2]].forEach(([x, y, i]) => { g.beginPath(); g.ellipse(w * x, h * y, h * .13, h * .1, i, i, i + 6.6); g.stroke(); O(g, w * x, h * y, h * .025, "#e0302c"); }); };
  // 吵架影片的截圖：0 巴掌、1 摸著臉在笑、2 轉身走掉
  const STILL = i => (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); g.save(); g.beginPath(); g.rect(w * .04, h * .05, w * .92, h * .74); g.clip(); grad(g, 0, 0, w, h, ["#6a4a94", "#3f2a62"]); R(g, 0, h * .64, w, h * .2, "#8a3a58"); R(g, w * .04, h * .08, w * .92, h * .03, "#ff8ad0");
    if (i === 0){ bust(g, w * .7, h * .5, h * .15, { ...KAI, sad: 1 }); bust(g, w * .3, h * .52, h * .145, { ...lookOf("man"), long: 1 }); L(g, [[w * .36, h * .66], [w * .5, h * .52], [w * .59, h * .42]], "#f0a0c0", h * .07); O(g, w * .6, h * .41, h * .045, "#f0d0b4"); [[.62, .22], [.68, .16], [.76, .15]].forEach(([x, y]) => L(g, [[w * x, h * y], [w * (x + (x - .68) * .3), h * (y - .07)]], "#ffe27a", h * .025)); }
    else if (i === 1){ bust(g, w * .5, h * .56, h * .2, { ...KAI, laugh: 1 }); L(g, [[w * .78, h * .82], [w * .74, h * .6], [w * .63, h * .5]], "#2b2d36", h * .08); O(g, w * .62, h * .48, h * .055, "#d8b090"); }
    else { RR(g, w * .68, h * .16, w * .2, h * .5, h * .03, "#c04a6a"); R(g, w * .72, h * .24, w * .12, h * .2, "#ffc0dc"); T(g, "805", w * .78, h * .13, h * .07, "#ffe8a8", { b: 900 }); RR(g, w * .3, h * .2, w * .18, h * .36, h * .09, "#8a5a3a"); RR(g, w * .29, h * .42, w * .2, h * .22, h * .04, "#f0a0c0"); RR(g, w * .31, h * .6, w * .16, h * .14, h * .02, "#2a2a3a"); [.33, .41].forEach(x => R(g, w * x, h * .72, w * .035, h * .1, "#f0d0b4")); }
    g.restore(); T(g, "00:25:" + ["14", "20", "31"][i], w * .5, h * .9, h * .13, "#2b3350", { b: 900 }); };
  const WOODC = C3("#a8744c", "#ad7a54", "#8a5c3c");
  room("police", "pdesk", (k, ph) => {
    const back = CG3.desk(k, ph, { meet: false, board: [[126.4, 18.6, 12.4, 16.4, ART2D.headshot(KID1), -2], [139.8, 18.8, 12.4, 16.4, ART2D.headshot(KID2, "#d8cfc0"), 1.4], [153.4, 18.6, 21, 17, NEAR, 0], [176.6, 18.4, 14.6, 18.6, ART2D.headshot(KAI, "#cfc4dc"), 3], [170, 41, 21, 11, LINES("#fffdf6", [["9 月", .8, "#5a6680"], ["第 3 件", 1.1, "#c8302a"]]), -1.4]],
      mine: q => { sheet(q, 53, Y1, 29.4, 9, 14, 10.6, STILL(0)); sheet(q, 65, Y1 + .3, 26, -5, 14, 10.6, STILL(1)); sheet(q, 76, Y1 + .6, 31, 7, 14, 10.6, STILL(2)); q.mark("o13_frames", 65, 20, 28); q.put("cup", 80, 19, { y: Y1, c: "#ffffff", fill: "#6b3a1e" }); },
      tables: q => { sheet(q, 219, Y1, 36, 6, 18, 13, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "KTV 現場圖", w * .5, h * .12, h * .13, "#2b3350", { b: 900 }); g.strokeStyle = "#5a6680"; g.lineWidth = h * .02; [[.08, .26, .26, .26, "805"], [.4, .26, .3, .26, "808"], [.74, .26, .18, .26, ""], [.08, .58, .84, .12, "走廊"], [.08, .74, .3, .18, ""], [.42, .74, .5, .18, "櫃台"]].forEach(([a, b, c, d, t]) => { g.strokeRect(w * a, h * b, w * c, h * d); if (t) T(g, t, w * (a + c / 2), h * (b + d / 2), h * .1, t === "808" ? "#c8302a" : "#5a6680", { b: 800 }); }); }); q.put("pen", 232, 38, { y: Y1, ry: 24 }); q.put("cup", 206, 30, { y: Y1, c: "#e8f0f4" }); },
      props: q => { [40, 69].forEach((x, i) => q.front(() => q.put("chair", x, 90, { c: WOODC, seat: "#5f9a7c", ry: i ? -6 : 8 }))); if (ph === 1) q.put("chair", 264, 44, { c: WOODC, seat: "#5f9a7c", ry: -34 }); } });
    // 照片和地圖上的紅圈用紅線連起來
    k.use("noline"); [[132.6, 34.4, 158.4, 32.2], [146, 34.6, 168.4, 31.8], [184, 36, 161.4, 23.6]].forEach(([a, b, c, d]) => k.rod([a, b, 4.5], [c, d, 4.3], .2, "#e0302c", { seg: 5 }));
    k.mark("o13_board", 140, 27, 5); k.mark("d13_board", 184, 27, 5);
    return { ...back, stand: { o13_frames: [80, 108] }, poses: [{ at: [40, 146], x: 40, z: 90 + sitz(k), up: k.v(4.4, 2.4), head: 16 }, { at: [66, 146], x: 69, z: 90 + sitz(k), up: k.v(4.4, 2.4), head: -14 }, { at: [262, 106], x: 264, z: 44 + sitz(k), up: k.v(4.4, 2.4), head: -30 }, { at: [96, 110], x: 105, z: 57 }, { at: [120, 146], x: 236, z: 78 }] };
  });

  room("lab", "lab", (k, ph) => {
    const NAMES = [["鄭凱文", "02:58"], ["蘇曼妮", "03:20"], ["陳志亮", "03:26"], ["陳怡如", "03:34"], ["林育龍", "03:41"], ["林家豪", "03:49"], ["張家慧", "03:57"], ["黃啟文", "04:10"]];
    // 封口的放大照片：0 藍線小袋（很細很平均的紋路）、1 夾鏈袋（有一點被手指捏扁）
    const SEAL = i => (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, w * .06, h * .07, w * .88, h * .7, i ? "#dfe8ee" : "#e6eef2"); if (i){ R(g, w * .06, h * .3, w * .88, h * .05, "#9fb3c0"); R(g, w * .06, h * .42, w * .88, h * .05, "#9fb3c0"); g.fillStyle = "#b9c9d4"; g.beginPath(); g.ellipse(w * .62, h * .385, w * .17, h * .13, 0, 0, 7); g.fill(); g.strokeStyle = "#7f95a4"; g.lineWidth = h * .014; [.13, .09, .05].forEach(e => { g.beginPath(); g.ellipse(w * .62, h * .385, w * e, h * e * .76, 0, 0, 7); g.stroke(); }); } else { R(g, w * .06, h * .26, w * .88, h * .22, "#4f8fe0"); for (let j = 0; j < 22; j++) R(g, w * (.08 + j * .04), h * .27, w * .012, h * .2, "#a8ccf6"); } T(g, i ? "夾鏈袋" : "藍線小袋", w * .5, h * .88, h * .14, i ? "#5a6680" : "#2a5ab0", { b: 900 }); };
    const back = CG3.lab(k, ph, { bench: q => { ["#33363f", "#c9ced6", "#f0c23a"].forEach((c, i) => { const x = 36 + i * 8.4; q.use("plain"); q.turn(x, 18, 28.6, [[0, 0], [2.7, 0], [2.8, .4], [2.8, 4.4], [0, 4.4]], q.c(c), { seg: 18 }); q.turn(x, 22.2, 28.6, [[0, 0], [3, 0], [3, 1.3], [0, 1.4]], "#f4f6f8", { seg: 18 }); }); sheet(q, 45, 18, 37.4, 4, 16, 13, SEAL(0)); sheet(q, 62.4, 18, 37, -4, 16, 13, SEAL(1)); q.mark("o13_bagsealer", 54, 21, 37); q.put("microscope", 77, 32, { y: 18, s: .9 });
        q.put("uvlamp", 97, 33, { y: 18 }); sticky(q, 97, 18.4, 43.2, 13, 7.6, ["用完關掉", "不要照小吳的襯衫"], "#ffe14a", 0, 0); q.mark("d13_uv", 97, 30, 34); },
      props: q => { q.put("desk", 148, 33, { w: 50, d: 22, h: Y1, c: "#fbfcfd", l: "side", r: "drawers" }); NAMES.forEach(([n, t], i) => sheet(q, 130.4 + (i % 4) * 11.8, Y1, i < 4 ? 28.4 : 38.4, [2, -2, 1, -1][i % 4], 10.8, 8.4, ART2D.printcard(n, t, i === 7))); q.mark("o13_printcards", 148, 20, 33); q.put("office", 162, 66, { c: "#f0f3f6", c2: "#7fa8c8", ry: 160 });
        q.use("plain"); q.box(175.6, .05, 46, 2.6, .16, 62, q.c("#ffd23a"), { r: 0, seg: 1 }); q.at(175.6, .2, 68, 0, () => { q.box(0, 0, 0, 15, .2, 8.4, "#fffdf0", { r: .1, seg: 1 }); q.pic(0, .24, 0, 14.4, 7.8, LINES("#fffdf0", [["國界", 1, "#d8302a"]]), { lay: 1, k: 14 }); }); } });
    return { ...back, stand: { ...back.stand, o13_printcards: [150, 110], o13_bagsealer: [50, 114], d13_uv: [96, 114] }, poses: [{ at: [74, 120], x: 119, z: 60, head: -14 }] };
  });

  room("morgue", "mroom", (k, ph) => {
    // 折得很小的學費收據、高中女生的照片（比著 YA）
    const FEE = (g, w, h) => { R(g, 0, 0, w, h, "#fff6f0"); [.33, .66].forEach(u => R(g, 0, h * u, w, h * .012, "#d8c4bc")); R(g, w * .5, 0, w * .014, h, "#d8c4bc"); T(g, "學費", w * .5, h * .17, h * .2, "#2b3350", { b: 900 }); T(g, "9/25 前繳", w * .5, h * .5, h * .14, "#c8302a", { b: 900 }); scrib(g, w * .12, h * .72, w * .76, 2, h * .1); };
    const GIRL = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); g.save(); g.beginPath(); g.rect(w * .07, h * .06, w * .86, h * .78); g.clip(); grad(g, 0, 0, w, h, ["#bfe2f4", "#e4f0d8"]); R(g, 0, h * .6, w, h * .3, "#a8cf8e"); bust(g, w * .44, h * .5, h * .17, { skin: "#f0cba6", hair: "#2a2220", top: "#ffffff", tie: "#3a5a9a", long: 1, laugh: 1 }); L(g, [[w * .72, h * .8], [w * .78, h * .56]], "#ffffff", h * .07); O(g, w * .785, h * .52, h * .045, "#f0cba6"); [[-.03, -.12], [.05, -.12]].forEach(([a, b]) => L(g, [[w * .785, h * .5], [w * (.785 + a), h * (.5 + b)]], "#f0cba6", h * .028)); g.restore(); };
    const back = CG3.morgue(k, ph, { tray: q => { q.at(-11, .2, 4.6, 6, () => F.openwallet(q, {})); q.at(-10.4, .2, -5.4, -8, () => { q.use("plain"); q.box(0, 0, 0, 9.6, .4, 6.2, "#dff0ea", { r: .4 }); q.pic(0, .44, 0, 9, 5.6, (g, w, h) => { R(g, 0, 0, w, h, "#dff0ea"); R(g, 0, 0, w, h * .26, "#3f9a7c"); T(g, "全民健康保險", w * .5, h * .14, h * .16, "#ffffff", { b: 800 }); RR(g, w * .08, h * .4, w * .16, h * .2, h * .03, "#e8c04a"); T(g, "鄭凱文", w * .6, h * .56, h * .24, "#2b3350", { b: 900 }); }, { lay: 1, k: 20 }); }); sheet(q, 2, .2, 0, 5, 10.4, 13.6, FEE); sheet(q, 13, .2, 0, -7, 9.6, 13, GIRL); },
      desk: q => { q.put("paper", 56, 62, { y: Y1, w: 12, d: 15, ry: 5, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf8"); T(g, "解剖報告", w / 2, h * .11, h * .1, "#2b3350", { b: 900 }); O(g, w * .3, h * .42, w * .17, "#d9e4ea", h * .15); P(g, [[w * .28, h * .38], [w * .32, h * .38], [w * .345, h * .47], [w * .255, h * .47]], "#8fa8b8"); scrib(g, w * .56, h * .3, w * .36, 4, h * .08); scrib(g, w * .1, h * .66, w * .8, 4, h * .08); } }); q.mark("doc_autopsy", 56, 20, 63); [[73, 60, -9, KID1], [83, 63, 6, KID2]].forEach(([x, z, a, o]) => sheet(q, x, Y1, z, a, 8.6, 11, ART2D.headshot(o)));
        q.put("pomelo", 98, 61, { y: Y1 }).put("thermos", 110, 57, { y: Y1, c: "#3a7a9a", s: .95 }).put("pens", 44, 54, { y: Y1, c: "#4a8f94" }); },
      props: q => { q.use("plain"); q.box(186, 27, 4.6, 19, 1.4, 9, "#dfe8ea", { r: .4 }); [-6, 6].forEach(a => q.box(186 + a, 24, 2, 1.2, 3.4, 4, "#9fb0bc", { r: .3, seg: 1 })); q.put("radio", 186, 5, { y: 28.4, c: C3("#a8703f", "#ad7a4c", "#8a5a3a") }); q.at(190, 40, 7, 0, () => F.musicnotes(q, { h: 15 }));
        // 冰櫃的把手上綁著三張這個月的名牌
        [[19.6, 26.4, "21 歲", 4], [48.4, 26.4, "22 歲", -5], [19.6, 3, "29 歲", 3]].forEach(([x, y, t, a]) => q.tilt(x + 9.2, y + 7.6, 12.2, 0, 0, a, () => { q.use("noline"); q.tube([[0, 0, 0], [-2.4, -1.4, .3], [-5, -1.6, 0]], .18, "#8a6a4a", { seg: 5 }); q.use("plain"); q.box(-9.4, -5.6, -.2, 11.4, 8, .4, q.c("#f2d9a4"), { r: .5, seg: 1 }); q.pic(-9.4, -5.4, .24, 10.8, 7.6, (g, w, h) => { R(g, 0, 0, w, h, "#f6e2b4"); T(g, "9 月", w * .28, h * .24, h * .26, "#8a5a2a", { b: 800 }); scrib(g, w * .5, h * .16, w * .42, 1, h * .1, "#7a6a54"); T(g, t, w * .5, h * .66, h * .4, "#2b3350", { b: 900 }); }, { k: 18 }); })); q.mark("o13_coldroom", 34, 27, 13); } });
    k.mark("o13_effects", 196, 22, 27); k.mark("d13_radio", 186, 36, 9);
    return { ...back, stand: { ...back.stand, d13_radio: [172, 108] }, poses: [{ at: [150, 102], x: 144, z: 47 }] };
  });

  /* =========================================================
     港口夜市（白天沒開）：鹽酥雞攤、後面的小巷
     ========================================================= */
  const SHOPS = [[C3("#e6d8bf", "#e6dac4", "#cbbd9f"), "#d8392f", "阿珠麵線", "#fff6e0"], [C3("#c9d8e3", "#cddae4", "#a9bbcb"), "#2f62c8", "青草茶", "#ffffff"], [C3("#ecdaa8", "#ecddb2", "#d2bd86"), "#efb62e", "五金百貨", "#6a3a10"], [C3("#d2e2cb", "#d5e3cf", "#b3c7a9"), "#3a8f5c", "水果冰", "#fff6d8"]];
  // 從巷口看出去的夜市：拉下來的鐵門、紅色的椅子
  const PEEKN = (g, w, h) => { grad(g, 0, 0, w, h, ["#241d3a", "#4a3048"]); R(g, 0, h * .74, w, h * .26, "#5a4438"); [["#e8483a", .04], ["#f0b23a", .54]].forEach(([c, x]) => { R(g, w * x, h * .3, w * .4, h * .1, c); R(g, w * (x + .02), h * .4, w * .36, h * .36, "#ffdc96"); R(g, w * (x + .02), h * .6, w * .36, h * .16, "#a8623a"); }); for (let i = 0; i < 9; i++){ O(g, w * (.05 + i * .112), h * (.16 + Math.sin(i * .8) * .03), h * .028, ["#ff6a4a", "#ffd24a", "#ffb04a"][i % 3]); } };
  const PEEK = (g, w, h) => { R(g, 0, 0, w, h, "#d9cdb8"); [["#d8392f", "#e6d8bf"], ["#efb62e", "#c9d8e3"]].forEach(([a, b], i) => { const x = w * (i * .5); R(g, x, 0, w * .48, h * .72, b); R(g, x, h * .06, w * .48, h * .14, a); R(g, x + w * .05, h * .26, w * .38, h * .46, "#a4abb4"); for (let j = 0; j < 7; j++) R(g, x + w * .05, h * (.3 + j * .06), w * .38, h * .012, "#878f9a"); }); R(g, 0, h * .72, w, h * .28, "#b3ab9c"); [.3, .62].forEach(x => { RR(g, w * x, h * .6, w * .14, h * .05, 1, "#e0403a"); R(g, w * (x + .01), h * .64, w * .02, h * .16, "#b8302c"); R(g, w * (x + .11), h * .64, w * .02, h * .16, "#b8302c"); }); };
  room("nightmkt", "nstall", (k, ph) => {
    const PAVE = C3("#c9c2b4", "#cdc7ba", "#a19a8d"), PAV2 = C3("#bcb4a5", "#c0b9ab", "#938c80"), BR = C3("#c99a80", "#cba088", "#a87c66");
    k.outdoor({ h: 58, z0: -8, far: SKY3.far(ph, "city"), fz: -44, fy: 34, fh: 92, out: 90 }); k.floor({ kind: "paving", c: PAVE, c2: PAV2, size: 15, x0: -90, x1: 380, z0: 0, z1: 160, slab: 0 });
    // 一整排還沒開的店：鐵門、招牌、收起來的遮陽棚
    [-1, 0, 1, 2, 3].forEach(i => { const [c, a, t, tc] = SHOPS[(i + 4) % 4], x = i * 72 + 36; k.wallRun({ a: x - 36, b: x + 36, h: 58, c, base: "#8a8276", crown: "#efe7d8" }); k.at(x, 0, 1.2, 0, () => F.shutter(k, { w: 58, h: 35, down: 1, c: ["#aeb6bf", "#a3b0bc", "#b6b2ac", "#a7b4ae"][(i + 4) % 4] })); k.use("plain"); k.box(x, 44, 1.6, 64, 11.6, 3.2, a, { r: k.v(1.2, .5) }); k.pic(x, 44.8, 3.3, 61, 10, (g, w, h) => { R(g, 0, 0, w, h, a); g.strokeStyle = tc; g.lineWidth = h * .05; g.strokeRect(h * .1, h * .12, w - h * .2, h * .76); T(g, t, w / 2, h * .53, h * .62, tc, { b: 900 }); }, { k: 8 }); if (i % 2 === 0) k.put("awning", x, 1.4, { y: 43.4, w: 63, d: 7.4, a: 34, c: a, c2: "#fffaf0" }); k.use("metal"); k.box(x + 36, 0, .8, 2.6, 58, 2.2, k.c("#a39b8e"), { r: .5, seg: 1 }); });
    // 右邊：磚牆，中間是進後巷的路口
    k.at(288, 0, 0, -90, () => { const lane = { a: 0, b: 160, h: 58, c: BR, pat: "brick", base: "#6f665c", crown: "#d8c8b4", open: [[24, 70, 0, 46]] }; k.wallRun(lane); k.doorway(24, 70, 46, { kind: "none", frame: "#8a8276", beyond: "#8f897f", deep: 26, view: (g, w, h) => { R(g, 0, 0, w, h, "#b9ad98"); for (let j = 0; j < 9; j++) R(g, 0, h * j * .08, w, h * .008, "#9d917d"); R(g, 0, h * .74, w, h * .26, "#7d7b76"); R(g, w * .42, 0, w * .08, h * .82, "#a49c90"); [[.4, .34, "#fff6b8"], [.43, .46, "#ffffff"], [.4, .58, "#d8f0ff"]].forEach(([x, y, c]) => R(g, w * x, h * y, w * .1, h * .08, c)); } }, "nlane"); });
    // 鹽酥雞攤車：油鍋蓋著鐵板；旁邊是瓦斯桶、點單本
    k.put("frycart", 86, 34, {}); k.mark("d13_oil", 58, 27, 38); k.put("lpg", 22, 42, {}); k.mark("d13_gas", 22, 20, 47); k.use("plain"); k.tube([[24.6, 25.4, 42], [29, 22, 43], [31, 6, 42], [36, 3, 40], [40, 7, 37]], .55, "#f08a3a", { seg: 8 });
    k.at(121, 20, 44, -8, () => { k.use("plain"); k.box(0, 0, 0, 9.4, 1.5, 11.4, "#fffdf6", { r: .2, seg: 1 }); k.box(0, .1, -5.2, 9.8, 1.8, 1.6, "#d8362c", { r: .3, seg: 1 }); k.pic(0, 1.54, .8, 9, 9.4, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "點單 9/19", w / 2, h * .13, h * .16, "#c8302a", { b: 900 }); scrib(g, w * .08, h * .3, w * .84, 4, h * .16, "#3a4a7a"); }, { lay: 1, k: 18 }); k.rod([5.8, .5, -3], [6.6, .5, 4.6], .42, "#2f5aa8", { seg: 7 }); }); k.mark("o13_stallreceipt", 121, 23, 45);
    // 疊起來的紅色塑膠椅、蓋不緊的垃圾桶、隔壁的烤玉米攤
    k.put("chairpile", 158, 56, { t: "鹽" }); k.mark("d13_stools", 158, 24, 61); k.put("wheelie", 185, 63, { c: "#3f9a5a", h: 21, t: "垃圾" }); k.at(185, 21, 64, 0, () => { k.use("plain"); [[-4, 26], [-1.4, -14], [2.6, 18]].forEach(([x, a]) => k.tilt(x, -.6, 4, 0, 24, a, () => k.rod([0, 0, 0], [0, 7, 0], .32, "#e2b878", { seg: 6 }))); k.tilt(4.4, -.4, 4.4, 20, 12, -10, () => k.box(0, 0, 0, 5, 5.6, 1.4, "#fff2dc", { r: .5, seg: 1 })); F.flies(k, {}); }); k.mark("d13_bin", 185, 21, 73);
    k.put("cornstall", 229, 26, {});
    // 收攤之後：靠著牆的摺疊桌、水桶和掃把、地上洗過的水
    k.put("bucket", 146, 10, { c: "#4a9fd8" }).put("broom", 158, 6, {}).put("puddle", 64, 74, { w: 24, d: 8, c: "#a4c4d4" }); [36, 244].forEach(x => k.put("grate", x, 88, { w: 40, d: 7 }));
    return { ...SKY3.light(ph), view: 252, stand: { o13_stallreceipt: [118, 114] }, poses: [{ at: [80, 68], x: 76, z: 12 }] };
  });

  room("nightmkt", "nlane", (k, ph) => {
    const CLIP = k.o.clip, sky = CLIP ? "night" : ph, n = SKY3.dark(sky), BR = C3("#e0d3ba", "#e1d6c0", "#bdb096"), VP = { kind: "none", H: 46, frame: "#8a8276", beyond: "#d9cdb8", deep: 24, view: CLIP ? PEEKN : PEEK };
    k.room({ h: 60, right: 0, lip: 0, wall: { c: BR, pat: "brick", pc: C3("#d2c3a6", "#d3c6ad", "#aa9c80"), base: "#6a6156", crown: "#cfc1a8" }, floor: { kind: "asphalt", c: C3("#a5a29c", "#aaa7a1", "#75736c") }, doors: { nstall: VP }, holes: [[56, 80, 0, 42]] });
    // 店家的後門、抽油煙機的風扇、水管
    k.doorway(56, 80, 42, { kind: "metal", c: "#7f9a8c", frame: "#5f6f68" }); k.at(134, 34, 0, 0, () => F.exhaustfan(k, { w: 18 })); k.pic(134, 18, .5, 15, 16, (g, w, h) => { g.clearRect(0, 0, w, h); grad(g, w * .1, 0, w * .8, h, ["rgba(70,56,40,.5)", "rgba(70,56,40,0)"]); }, { cut: 1, k: 6 });
    k.use("metal"); k.rod([154, 0, 2.4], [154, 61, 2.4], 1.6, k.c("#a59c8c")); [14, 36, 54].forEach(y => k.box(154, y, 2, 5, 1.6, 3.8, k.c("#857c6e"), { r: .3, seg: 1 }));
    // 冷氣室外機：滴水管一路接到地上，牆角一條深色的水痕
    k.at(187, 28, 7, 0, () => { F.acOut(k, {}); k.use("metal"); [-10, 10].forEach(a => k.box(a, -1.6, -1, 1.4, 1.6, 12, "greyD", { r: .2, seg: 1 })); }); k.use("plain"); k.tube([[198, 31, 4], [201, 27, 2.4], [201, 3, 2.4], [202, 1, 5]], .75, "#eef2f4", { seg: 9 }); k.pic(203, .4, .4, 19, 26, (g, w, h) => { g.clearRect(0, 0, w, h); grad(g, w * .2, h * .1, w * .6, h * .9, ["rgba(70,66,56,0)", "rgba(70,66,56,.62)"]); }, { cut: 1, k: 6 }); k.put("puddle", 206, 9, { w: 21, d: 9, c: "#a4c4d4" }); k.mark("d13_ac", 190, 38, 13);
    // 夜市管委會的監視器
    if (!CLIP){ k.put("cam", 246, 0, { y: 47, turn: -26, s: 1.15 }); k.use("plain"); k.box(264, 45, .7, 20, 9, .8, "#fffaf0", { r: .5, seg: 1 }); k.pic(264, 45.4, 1.16, 19, 8.2, LINES("#fffaf0", [["錄影中", 1.1, "#c8302a"], ["夜市管委會", .8, "#3a4a6a"]])); } k.mark("cctv_market", 246, 45, 7);
    // 貼滿小廣告的電線桿（上面有一盞路燈）、桿子下面一小堆只抽一半的菸蒂
    k.put("flyerpole", 100, 40, {}); k.use("metal"); k.tube([[100, 68, 40], [104, 71, 42], [111, 71, 45]], .8, "greyD", { seg: 9 }); k.box(113, 69, 46, 9, 2.4, 5, "greyD", { r: .8 }); k.box(113, 68.2, 46, 7, 1, 3.6, n ? "#fff2c0" : "#dfe4e0", { r: .4, seg: 1, mat: n ? "glow" : "plain" }); if (n) k.light(CLIP ? 124 : 112, 62, CLIP ? 54 : 48, { c: "#ffd88a", k: CLIP ? 1 : 1.5, gc: "#ffe2a0", s: 46, a: .4 }); k.mark("o13_lanepost", 100, 26, 45);
    F.cigbutts(k, { pts: [[93, 49, 20, "half"], [97, 51.6, -36, "half"], [101, 49.4, 64, "half"], [104.6, 51.8, 8, "half"], [98.6, 54.4, 100, "half"], [108, 49, -62, "half"], [92, 53.6, -8, "half"], [103.6, 55.4, 40, "half"]] }); k.mark("o13_lanebutts", 100, 2, 53);
    if (CLIP) alley(k, { x0: -10, x1: 330, z: 82, h: 58, c: C3("#c3b092", "#c8b8a0", "#94866e"), end: 0, bikes: [[52, "#d8584a"], [72, "#5aa0d8", "#e8e2d4"]] });
    // 等清潔車的垃圾袋、地上一小灘機油、卡著竹籤和一元硬幣的水溝蓋
    [[20, 14, 8.6], [36, 12, 7.6], [30, 24, 7.4]].forEach(([x, z, r], i) => k.put("trashbag", x, z, { r, c: i === 1 ? "#3f4656" : "#2f3440" })); k.mark("d13_bags", 29, 14, 30);
    k.use("noline"); [[158, 51, 21, 9, "#4b4a50"], [152, 53.6, 9, 5, "#4b4a50"], [167, 49, 7, 4, "#4b4a50"], [158, 50.4, 10, 3.6, "#7d72a4"], [156.6, 50.2, 5, 1.8, "#6f9cae"]].forEach(([x, z, w, d, c], i) => k.turn(x, .06 + i * .03, z, [[w / 2, 0], [0, .05]], k.c(c), { seg: 26, sz: d / w })); k.mark("d13_moto", 158, 2, 51);
    ditch(k, 70, [235]); k.use("plain"); [[228, 67.6, 34], [241, 71.4, -22], [246, 68.6, 12]].forEach(([x, z, a]) => k.tilt(x, .8, z, a, 0, 12, () => k.rod([-4, 0, 0], [4, 0, 0], .34, "#e2b878", { seg: 6 }))); k.use("gold"); k.turn(234.6, .9, 70.6, [[1.6, 0], [1.6, .5], [0, .55]], "=#e6b04a", { seg: 18 }); k.mark("d13_drain", 236, 2, 70);
    if (!CLIP) k.put("crate", 276, 13, { n: 2, c: "#d8483e", empty: 1 });
    return { ...(CLIP ? SKY3.light(sky) : SKY3.lit(sky, "warm")), view: 250, stand: { o13_lanebutts: [122, 114], o13_lanepost: [88, 118] } };
  });

  /* =========================================================
     金龍遊藝場：推幣機一排、柴犬娃娃機、兌幣機；白天也是暗暗的、滿滿的霓虹燈
     ========================================================= */
  const NIGHTB = { ...C3("#4a468c", "#524e92", "#383872"), block: "#4c4a8a" }, NIGHT2 = { ...C3("#5c57a4", "#635ea8", "#474788"), block: "#5e5ca0" };
  room("arcade", "aroom", (k, ph) => {
    k.room({ h: 60, wall: { c: NIGHTB, pat: "dot", pc: NIGHT2, pw: 13, base: C3("#2c2960", "#37346a", "#14142c"), crown: "#ff7ac8", dado: { h: 13, c: C3("#37337a", "#403c80", "#1c1c40"), kind: "panel", rail: CYAN } }, floor: { kind: "check", c: { ...C3("#5a5690", "#625e96", "#484878"), block: "#57568a" }, c2: { ...C3("#4a4680", "#524e86", "#383864"), block: "#474678" }, size: 15 }, gap: [[128, 172]], lip: C3("#2c2960", "#37346a", "#14142c") });
    k.hang(() => { k.use("plain"); [[150, 57.6, PINK], [150, 55, CYAN]].forEach(([x, y, c]) => k.box(x, y, .8, 300, .8, .8, c, { r: .3, seg: 1, mat: "glow" })); });
    // 直的招牌：一圈燈泡輪流亮
    k.use("plain"); k.box(193.6, 6, 1.6, 19, 50, 3.4, "=#6a2a9a", { r: k.v(2, 1) }); k.pic(193.6, 8.4, 3.4, 12.6, 45.4, (g, w, h) => { R(g, 0, 0, w, h, "#4a1a7a"); [..."金龍遊藝場"].forEach((c, i) => T(g, c, w / 2, h * (.11 + i * .195), w * .78, "#ffe14a", { b: 900 })); }, { lit: 1, k: 10 }); k.light(193.6, 34, 10, { c: "#ffb0e8", k: .5, s: 60, a: .16 }); const lamps = [0, 1].map(j => k.part(193.6, 0, 3.2, () => { k.use("noline"); for (let i = 0; i < 24; i++) if (i % 2 === j){ const s = i < 12 ? -1 : 1; k.ball(s * 8, 8.4 + (i % 12) * 4.1, 0, 1, 1, .9, "#fff0a0", { a: 10, b: 7, mat: "glow" }); } }, { cast: false })); k.tick(t => lamps.forEach((g, j) => { g.scale.setScalar(Math.floor(t * 3) % 2 === j ? 1 : .001); }));
    // 兌幣機、三台推幣機（最裡面那一台：椅子陷下去了，旁邊一桶代幣）
    k.put("coinchanger", 27, 12, { c: "#3f74e0" }); k.mark("d13_change", 27, 30, 21); [70, 116, 162].forEach((x, i) => k.put("coinpusher", x, 20, { seed: 5 + i * 4 })); [70, 116, 162].forEach((x, i) => k.at(x, 0, 47, i * 34, () => { const h = i ? 13 : 11.4; F.stool(k, { h, c: "#e0382e", r: 6.6, leg: "steel" }); k.use("plain"); if (!i) k.turn(0, h - .3, 0, [[4.6, 0], [3, -.5], [0, -.7]].map(([a, b]) => [a, b + .74]), "=#a8241e", { seg: 22 }); [[0, 0, 24, 9.6], [1.4, 2.2, -38, 7]].forEach(([a, b, r, w]) => { if (i) k.at(a, h + .12, b, r, () => k.box(0, 0, 0, w, .3, 1.7, "=#c9ced6", { r: .1, seg: 1 })); }); })); k.mark("d13_stoolsA", 162, 15, 47);
    // 華仔的位子旁邊有一塊小檯子：他的飲料和手機
    k.at(52, 0, 39.4, 0, () => { k.use("metal"); k.box(0, 15.6, 0, 14, 1.4, 9, "steel", { r: .5 }); k.box(0, 10, -3.6, 2, 6, 2, "steel", { r: .4 }); k.turn(-3.8, 17, -.4, [[1.7, 0], [2.1, .5], [2.1, 5.8], [1.7, 6.4], [0, 6.4]], "=#3f8fe0", { seg: 20 }); k.box(-3.8, 19, 1.5, 2.6, 2.2, .6, "=#ffffff", { r: .3, seg: 1 }); k.at(2.8, 17, .6, 12, () => { k.use("plain"); k.box(0, 0, 0, 4.4, .8, 7.6, "#23262f", { r: .4 }); k.pic(0, .86, 0, 3.8, 6.8, (g, w, h) => { R(g, 0, 0, w, h, "#f4f7fb"); R(g, 0, 0, w, h * .16, "#3fae6a"); [.26, .48, .7].forEach((y, i) => { O(g, w * .16, h * (y + .07), w * .09, "#9fb0c4"); R(g, w * .32, h * (y + .02), w * .54, h * .05, "#2b3350"); R(g, w * .32, h * (y + .1), w * .34, h * .035, i === 1 ? "#3fae6a" : "#d8483e"); }); }, { lay: 1, lit: 1, k: 24 }); }); }); k.mark("o13_huaphone", 54, 20, 42);
    k.put("bucket", 93, 46, { c: "#f0c23a" }); k.at(93, 8.4, 46, 0, () => F.tokenheap(k, { r: 5, n: 22 })); k.mark("o13_coins", 93, 13, 47);
    // 兩台娃娃機：裡面全部是柴犬
    [222, 261].forEach((x, i) => k.put("clawmachine", x, 15, { c: i ? "#ff8ab8" : "#f0709e", p: i })); k.mark("d13_claw", 222, 34, 29);
    // 櫃台：監視器的螢幕、一桶代幣、招財貓
    k.put("counter", 244, 66, { w: 84, d: 20, h: 20, cab: C3("#3a3670", "#434078", "#22223e"), c: C3("#6a5fc0", "#7268c2", "#45408a") }); k.use("plain"); k.box(244, 4, 76.4, 78, 1, .8, PINK, { r: .3, seg: 1, mat: "glow" }); k.put("monitor", 214, 65, { y: 20, w: 21, h: 14, ry: -24, draw: (g, w, h) => { [0, 1, 2, 3].forEach(i => { const x = (i % 2) * w / 2, y = (i >> 1) * h / 2; R(g, x, y, w / 2 - .4, h / 2 - .4, ["#3a4a5c", "#46566a", "#3f4a58", "#4a5a68"][i]); [[.3, .3], [.55, .34], [.72, .3]].slice(0, 3 - i % 2).forEach(([a, b]) => RR(g, x + w * a * .5, y + h * b * .5, w * .07, h * .2, .3, ["#c8302a", "#e8709a", "#c8302a", "#5a7ac0"][i])); }); T(g, "REC", w * .12, h * .08, h * .09, "#ff6a5a", { b: 900 }); } }); k.mark("cctv_arcade", 214, 33, 66); k.put("mouse", 230, 70, { y: 20 });
    k.at(246, 20, 66, 0, () => { F.bucket(k, { c: "#9aa6b4" }); }, .8); k.at(246, 27, 66, 0, () => F.tokenheap(k, { r: 4.2, n: 18 })); k.put("luckycat", 270, 64, { y: 20, s: .8 });
    ceil(k, 80, 40, .5, "#e6dcff"); ceil(k, 220, 46, .5, "#ffd9f0"); [[60, PINK], [250, CYAN]].forEach(([x, c]) => k.light(x, 48, 14, { c, k: .35, s: 0 }));
    return { ...LIT, nightL: { ...LIT.nightL, key: "#f2eaff", sky: "#c8c4ff", land: "#6a5f9e" }, view: 254, stand: { cctv_arcade: [192, 124], o13_coins: [96, 122], o13_huaphone: [58, 122], d13_claw: [222, 102], d13_change: [28, 98], d13_stoolsA: [150, 122] }, poses: [{ at: [70, 104], x: 70, z: 47 + sitz(k), up: k.v(4.4, 2.4), head: 22 }, { at: [186, 126], x: 158, z: 74 }] };
  });

  /* =========================================================
     黃家客廳：很擠的老公寓；電腦桌、催繳單、冰箱上的蠟筆畫、陽台的菸灰缸
     ========================================================= */
  // 全家福：三個人站在「金曲 KTV」的招牌下面笑
  const FAM = (g, w, h) => { grad(g, 0, 0, w, h, ["#a8d4ec", "#e2eee0"]); R(g, 0, h * .8, w, h * .2, "#b8a890"); RR(g, w * .1, h * .05, w * .8, h * .24, h * .04, "#c8302a"); T(g, "金曲 KTV", w * .5, h * .175, h * .16, "#ffe27a", { b: 900 }); bust(g, w * .27, h * .58, h * .14, { ...lookOf("huang"), laugh: 1 }); bust(g, w * .74, h * .6, h * .135, { ...lookOf("shuzhen"), laugh: 1 }); bust(g, w * .51, h * .76, h * .115, { skin: "#f0cba6", hair: "#2a2220", top: "#5aa0e8", laugh: 1 }); };
  // 蠟筆畫：很多窗戶的房子、「爸爸的唱歌店」、三個小人手牽手
  const CRAYON = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); O(g, w * .88, h * .14, h * .08, "#ffb52a"); for (let i = 0; i < 7; i++) L(g, [[w * .88 + Math.cos(i * .9) * h * .11, h * .14 + Math.sin(i * .9) * h * .11], [w * .88 + Math.cos(i * .9) * h * .16, h * .14 + Math.sin(i * .9) * h * .16]], "#ffb52a", h * .018); P(g, [[w * .1, h * .36], [w * .36, h * .2], [w * .62, h * .36]], "#5a7ae0"); R(g, w * .13, h * .36, w * .46, h * .42, "#f0705a"); for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) R(g, w * (.165 + b * .105), h * (.4 + a * .115), w * .07, h * .075, ["#ffe27a", "#8fdcff", "#ffb8dc"][(a + b) % 3]); T(g, "爸爸的唱歌店", w * .42, h * .115, h * .115, "#3f7ad8", { b: 900 }); L(g, [[0, h * .92], [w * .5, h * .9], [w, h * .92]], "#6fc06a", h * .06); [[.68, "#2f3a5a", 1], [.79, "#ff9a3a", .76], [.9, "#e85a9a", .96]].forEach(([x, c, s]) => { const y = h * .9, u = h * .3 * s; O(g, w * x, y - u, h * .055 * s, "#f3c49c"); L(g, [[w * x, y - u * .8], [w * x, y - u * .3]], c, h * .06 * s); L(g, [[w * x, y - u * .3], [w * x - h * .03, y]], c, h * .022); L(g, [[w * x, y - u * .3], [w * x + h * .03, y]], c, h * .022); }); L(g, [[w * .68, h * .72], [w * .735, h * .76], [w * .79, h * .74], [w * .845, h * .76], [w * .9, h * .72]], "#f3c49c", h * .024); };
  room("huanghome", "hliving", (k, ph) => {
    const WALLC = C3("#f0e6d0", "#f0e7d5", "#dcd0b8"), WDK = C3("#8d6244", "#94694c", "#6b4a32"), WDM = C3("#b58058", "#ba8860", "#94663f"), AL = "#c3cdd2", X0 = 203, X1 = 261, M = 232;
    k.room({ h: 60, wall: { c: WALLC, base: WDK, crown: "#fbf4e4" }, floor: { kind: "plank", c: C3("#c99a6c", "#cc9f75", "#9f7650"), size: 11 }, gap: [[10, 46]], holes: [[X0, X1, 0, 51]] });
    // 陽台：曬著的制服和毛巾、小凳子上滿出來的菸灰缸
    k.floor({ kind: "tile", c: "#cfc4b2", c2: "#c4b8a4", size: 9, x0: X0, x1: X1, z0: -27, z1: 0, slab: 0 }); k.pic(M, -26, -35, 84, 69, SKY3.win(ph, "city"), { lit: 1, far: 1, k: 6 }); k.use("wall"); [X0, X1].forEach(x => { k.box(x, 0, -11, 1.6, 56, 6.4, k.c("#d8cbb0"), { r: .1, seg: 1 }); k.box(x, 0, -20.6, 1.6, 47, 13, k.c("#d8cbb0"), { r: .1, seg: 1 }); });
    k.use("metal"); [[1.4, 1.6], [20.4, 2]].forEach(([y, e]) => k.box(M, y, -27, 58, e, 2, "#8a9a94", { r: .5 })); for (let i = 0; i < 11; i++) k.rod([X0 + 3 + i * 5.2, 2, -27], [X0 + 3 + i * 5.2, 21, -27], .55, "#8a9a94", { seg: 7 }); k.rod([X0, 45, -14], [X1, 45, -14], .7, "steel"); k.use("fabric"); [[212, "#f0a8bc", 13, 9], [224, "#ffffff", 14, 10], [236, "#6fa8e8", 11, 8]].forEach(([x, c, h, w], i) => k.at(x, 43 - h, -14, 0, () => { k.box(0, 0, 0, w, h, 1.2, k.c(c), { r: .6 }); if (i) [-1, 1].forEach(s => k.tilt(s * (w / 2 - .6), h - .4, 0, 0, 0, s * 26, () => k.box(0, -6, 0, 3, 6.4, 1.1, k.c(c), { r: .5 }))); }));
    k.at(247, 0, -11, 0, () => { F.stool(k, { h: 11, c: "#d8584a", r: 5.4 }); k.at(0, 11.6, 0, 0, () => F.fullash(k, { n: 21, out: [[4.8, 3, 40], [-4.4, 3.6, -30], [1, 5, 80]], c: "#8d98a4" })); }); k.mark("o13_balcony", 247, 17, -9);
    k.use("metal"); k.box(M, 50, .2, X1 - X0 + 4, 2.6, 4, AL, { r: .5 }); k.box(M, -.2, .2, X1 - X0, .9, 4, AL, { r: .2, seg: 1 }); [X0 - .4, X1 + .4].forEach(x => k.box(x, 0, .2, 2.4, 51, 4, AL, { r: .5 })); [[217.4, .8], [220, -1.4]].forEach(([x, z]) => { [-13.4, 13.4].forEach(q => k.box(x + q, .6, z, 2, 49.6, 1.4, AL, { r: .4 })); [.6, 24, 48.4].forEach(y => k.box(x, y, z, 27, 1.9, 1.4, AL, { r: .4 })); k.box(x, 2, z, 26, 46, .3, "glass", { r: .1, seg: 1, mat: "glass" }); }); k.rod([198, 55, 3], [267, 55, 3], .8, "wood2"); k.use("fabric"); for (let i = 0; i < 4; i++) k.box(264.6 - i * 2.2, 1.6, 3 - (i % 2) * .9, 2.6, 53, 2.2, k.c(C3("#d9c79a", "#dccba4", "#c2af84"), i % 2 ? -.06 : 0), { r: 1 });
    // 玄關：鞋櫃上只有三雙鞋
    k.put("cabinet", 21, 9, { w: 32, d: 15, h: 17, c: WDK, rows: [[1, 2, "d"]] }); [["#eab2c0", 11, .84], ["#4a90e8", 21.4, .68], ["#4a342a", 31, .9]].forEach(([c, x, s], i) => k.at(x, 17, 9.4, [-4, 6, -3][i], () => F.shoes(k, { c, sole: i === 1 ? "#ffffff" : undefined }), s)); k.mark("d13_shoes", 21.4, 21, 11); k.near(() => doormat(k, 28, 84, 26, 13, "#8a6a52"));
    // 全家福（只有這一樣擦得很乾淨）、慢十分鐘的時鐘
    k.at(73, 28, 0, 0, () => F.frame(k, { w: 33, h: 25, c: "#d8a84a", draw: FAM })); k.mark("d13_photo", 73, 40, 3); k.put("wallClock", 104, 1, { y: 45, r: 6.4, c: "#8a5a3a", fast: -10 }); k.mark("d13_clock", 104, 45, 4);
    k.put("sofa", 73, 17, { w: 62, n: 2, c: C3("#5b8ba0", "#6491a4", "#46697a"), cu: ["#e8c88a", null] });
    // 冰箱上的蠟筆畫
    k.put("fridge", 131, 11, { w: 27, d: 20, h: 50, c: "#eef1ee", magnets: [] }); k.use("plain"); k.at(130, 0, 22.6, 0, () => { k.box(0, 18.6, .1, 18, 15, .3, "#fffdf4", { r: .1, seg: 1 }); k.pic(0, 18.9, .3, 17.4, 14.4, CRAYON); [[-7, "#ff7aa8"], [7, "#ffce3a"]].forEach(([x, c]) => k.ball(x, 32.6, .6, 1, 1, .6, c, { a: 12, b: 8 })); }); k.mark("o13_drawing", 130, 27, 24);
    // 電腦桌：舊電腦（第三天是關著的）、右邊抽屜裡的當票
    k.put("desk", 173, 14, { w: 50, d: 22, h: Y1, c: WDK, l: "legs", r: "drawers" }); k.put("crt", 165, 11, { y: Y1, w: 19, h: 15, draw: ph === 2 ? BLACK : (g, w, h) => { R(g, 0, 0, w, h, "#f4f7fb"); R(g, 0, 0, w, h * .17, "#4a7ac0"); RR(g, w * .06, h * .045, w * .7, h * .09, h * .02, "#ffffff"); T(g, "搜尋紀錄", w * .28, h * .29, h * .12, "#2b3350", { b: 900 }); [.42, .56, .7, .84].forEach((y, i) => { R(g, w * .07, h * y, w * [.62, .5, .74, .44][i], h * .055, "#4a6fd0"); R(g, w * .07, h * (y + .065), w * .36, h * .025, "#a9b4c4"); }); } }); k.put("keyboard", 166, 21, { y: Y1 }).put("mouse", 178, 21, { y: Y1 }).put("pens", 187, 8, { y: Y1, c: "#e8a04a" }); k.mark("o13_pc", 165, 28, 19);
    const dr = k.part(189.6, 11, 25, () => { k.use("wood"); k.box(0, 0, -6.6, 12, 4.6, 13, k.c(WDK, -.08), { r: .3 }); k.box(0, -.4, .4, 13.4, 5.6, 1.4, k.c(WDK, .1), { r: .4 }); k.use("gold"); k.ball(0, 2.4, 1.5, .9, .9, .8, "gold", { a: 12, b: 8, mat: "gold" }); k.use("plain"); k.box(0, 4.5, -6.4, 10, .3, 8.4, "#ffe9d0", { r: .1, seg: 1 }); k.pic(0, 4.84, -6.4, 9.6, 8, (g, w, h) => { R(g, 0, 0, w, h, "#ffe9d0"); T(g, "當 票", w / 2, h * .2, h * .22, "#c8302a", { b: 900 }); T(g, "32,000 元", w / 2, h * .52, h * .17, "#2b3350", { b: 800 }); scrib(g, w * .14, h * .72, w * .7, 2, h * .11); }, { lay: 1, k: 18 }); }), open = doing(k, "read", 192, 100, 16); k.tick(t => { dr.position.z = 9.4 * open(t); }); k.mark("o13_pawn", 189.6, 14, 27);
    k.put("office", 148, 43, { ry: 64, c: "#4a4a54", c2: "#5e5e6a" });
    // 茶几：一疊紅色的催繳單、孩子的蠟筆
    k.put("table", 86, 54, { w: 54, d: 19, h: 13, c: WDM, shelf: 1 }); ["電費", "瓦斯費", "安親班"].forEach((t, i) => sheet(k, 72 + i * 7, 13 + i * .3, 53 + i * 1.4, [-12, 3, 14][i], 13, 10.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffaf4"); R(g, 0, 0, w, h * .36, "#e0382e"); T(g, "催 繳", w / 2, h * .19, h * .25, "#ffffff", { b: 900 }); T(g, t, w / 2, h * .54, h * .19, "#2b3350", { b: 800 }); scrib(g, w * .1, h * .74, w * .8, 2, h * .1); })); k.mark("o13_bills", 80, 16, 55); k.put("crayons", 104, 52, { y: 13, s: .8, ry: 10 });
    // 書包和攤開的聯絡簿（家長簽名那一格是空的）
    k.put("backpack", 203, 61, { c: "#3f7ae0", ry: -14, s: .95 }); k.at(209.4, 7.6, 68, 0, () => { k.use("fabric"); k.ball(0, 0, 0, 1.7, 1.7, 1.4, "#ffffff", { a: 14, b: 10 }); [-.8, .8].forEach(e => k.ball(e, 2.4, 0, .55, 1.4, .5, "#ffd0e0", { a: 10, b: 8 })); k.use("noline"); [-.6, .6].forEach(e => k.ball(e, .2, 1.3, .26, .3, .2, "#2b2430", { a: 8, b: 6 })); }); k.at(224, 0, 69, 6, () => F.ledger(k, { w: 21, d: 14, l: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "聯絡簿", w / 2, h * .14, h * .15, "#3f7ad8", { b: 900 }); scrib(g, w * .12, h * .32, w * .76, 5, h * .12, "#8a93a8"); }, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); scrib(g, w * .12, h * .12, w * .76, 3, h * .12, "#8a93a8"); T(g, "家長簽名", w / 2, h * .56, h * .13, "#c8302a", { b: 800 }); g.strokeStyle = "#c8302a"; g.lineWidth = h * .02; g.strokeRect(w * .16, h * .66, w * .68, h * .24); } })); k.mark("d13_bag", 213, 9, 68);
    k.put("garmentrail", 252, 46, { ry: -10 }); k.zone("L", () => k.put("coats", -44, 1, { y: 30, w: 30, list: ["#8a9a7a", "#5aa0e8"] }));
    ceil(k, 70, 44, .8, "#ffeccb"); ceil(k, 190, 48, .8, "#ffeccb");
    return { ...SKY3.lit(ph, "warm"), view: 250, stand: { d13_shoes: [26, 92], d13_photo: [108, 100], d13_clock: [112, 100], o13_drawing: [128, 96], o13_pc: [168, 98], o13_pawn: [192, 100], o13_balcony: [232, 78], o13_bills: [84, 134] }, poses: [{ at: [140, 92], x: 148, z: 43 + sitz(k), up: k.v(4.4, 2.4), head: 52 }, { at: [126, 120], x: 128, z: 80 }] };
  });

  /* =========================================================
     監視器片段
     ========================================================= */
  const { at, within, soft, span, vw, glide, pov, cast } = CLIP3.kit, CLIPS = {}, OLD = wall => (x, z, h) => [x, z + wall, h || 0], W6 = OLD(60), W58 = OLD(58);
  const WEAR13 = { sellerC: { hat3: "moto", capColor: "#1e1e22", print: "夜貓" } };
  // 手上的東西：菸盒、水果盤（連托盤）、夾在腋下的空托盤、滷味、很小的一包
  Object.assign(CLIP3.ITEM, {
    cigpack: { way: "up", c: "#f0a8c8", f(k, c){ k.use("plain"); k.box(0, -1.8, 0, 3, 4.2, 1.3, c, { r: .2, seg: 1 }); k.box(0, 1.3, 0, 3.06, 1.1, 1.36, "white", { r: .2, seg: 1 }); } },
    fruittray: { way: "up", c: "#8a93a4", two: [6.4, 1.2, 5.6], f(k, c){ k.use("metal"); k.turn(0, -1.2, 0, [[0, 0], [8, 0], [9, .9], [8.7, 1.1], [7.8, .5], [0, .5]], c, { seg: 30, sz: .8 }); k.at(0, -.6, 0, 0, () => F.treatplate(k, {}), .92); } },
    armtray: { way: "hang", c: "#8a93a4", f(k, c){ k.use("metal"); k.at(-4.4, 4.8, 0, 90, () => k.turn(0, 0, 0, [[0, 0], [7.4, 0], [8.2, .8], [7.9, 1], [7.2, .5], [0, .5]], c, { seg: 30, rx: 90 })); } },
    stew: { way: "up", c: "", two: [6, 1.2, 5], f(k){ k.at(0, -1.2, 0, 0, () => F.stewplate(k, {})); } },
    tinybag: { way: "hang", c: "#eaf4fa", f(k, c){ k.use("plain"); k.box(0, -3, 0, 2.2, 2.8, .4, c, { r: .2, seg: 1 }); k.box(0, -.5, 0, 2.4, .6, .5, "#4a8ae0", { r: .1, seg: 1 }); } }
  });
  Object.assign(CLIP3.ARM, {
    armpit: { t: 1.1, k: [{ sF: -8, eF: 42, oF: 12 }, { sF: -7, eF: 43, oF: 12, bob: -.2 }] },
    speak: RIG.ACTS.talk,
    windup: { t: .5, dir: 1, k: [{ sF: 128, eF: 46, oF: -46, lean: -6, hx: 4, mo: 1 }] },
    slap: { t: .5, dir: 1, k: [{ sF: 116, eF: 4, oF: 8, lean: 12, hx: 6, mo: 1 }] },
    cheek: { t: 1.2, ik: "ear", k: [{ iF: 1, hx: 10, hz: 6 }, { iF: 1, hx: 12, hz: 7, bob: -.2 }] },
    wrist: { t: 1.6, k: [{ sB: 44, eB: 92, oB: -12, tB: 44, sF: 12, eF: 18, lean: 5, hx: 26 }, { sB: 46, eB: 94, oB: -12, tB: 44, sF: 12, eF: 18, lean: 6, hx: 28 }] },
    cigtext: { t: 1, hand: "cig", ik: { F: "mouth" }, k: [{ sF: 20, eF: 58, oF: 14, tF: 8, sB: 40, eB: 82, tB: 22, hx: 18 }, { sF: 20, eF: 60, oF: 14, tF: 8, sB: 40, eB: 84, tB: 22, hx: 20 }, { iF: 1, sB: 40, eB: 82, tB: 22, hx: 10 }, { sF: 20, eF: 58, oF: 14, tF: 8, sB: 40, eB: 83, tB: 22, hx: 20 }] }
  });

  /* ---------- 櫃台：攝影機在櫃台後面、左邊那面牆上，往右邊看；人站在主機前面的時候背對鏡頭 ---------- */
  const HOST = W6(114, 18), OFFICE = [W6(213, -16), W6(213, 12)], AISLE = [W6(261, -18), W6(261, 12)];
  const COUNTER = {
    "01:08:10": { chenC: q => q.k < .2 ? { line: [W6(112, 15)], pose: "stand+reach", head: 0 } : { line: [W6(112, 15), W6(150, 13), W6(214, 15), ...AISLE.slice().reverse()], k: within(q.k, .22, .98), pose: "stand+carry@cigpack" } },
    "01:09:30": {},
    "01:11:40": { huangC: q => ({ line: [...OFFICE, W6(150, 13), HOST], k: within(q.k, .04, .6), head: q.k < .6 ? undefined : 42, turn: q.k < .66 ? 0 : q.k < .8 ? -62 : q.k < .95 ? 58 : 0 }) },
    "01:12:04": { huangC: { line: [HOST], pose: "stand+type", head: 42 } },
    "01:12:30": { huangC: q => ({ line: [HOST, W6(150, 13), ...OFFICE.slice().reverse()], k: within(q.k, .06, .96) }) },
    "01:20:05": { chenC: q => ({ line: [...AISLE, W6(214, 14), W6(122, 11)], k: within(q.k, 0, .5), pose: q.k < .5 ? "stand+carry@cigpack" : "stand", head: q.k < .5 ? undefined : 14 }), huangC: q => ({ line: [...OFFICE, W6(207, 40), W6(170, 63), W6(130, 63)], k: within(q.k, .22, .68), pose: q.k > .68 ? "stand+speak" : "stand", head: q.k > .68 ? 184 : undefined }) }
  };
  CLIPS.k_front = cast(COUNTER, { room: () => "ktv/kfront", opt: () => ({ phase: 0 }), view: pov(2, 58, 12, -96, 16, 42, 60) }, WEAR13);

  /* ---------- 走廊：從 808 這一頭往回看，八扇門都拍得到 ---------- */
  const PASS = [W58(258, 50), W58(302, 50)], AT808 = W58(309, 20), INTO808 = [AT808, W58(309, -18)], FARL = W58(-14, 40), BY805 = [W58(207, 22), W58(207, -18)];
  const HALLWAY = {
    "00:25:10": { manC: q => ({ line: [W58(285, 41), W58(293, 36)], k: within(q.k, .38, .46), still: 1, pose: q.k < .3 ? "stand+point" : q.k < .42 ? "stand+windup" : q.k < .62 ? "stand+slap" : "stand", head: 112, mood: "angry" }), kaiC: q => ({ line: [W58(309, 28)], pose: q.k < .66 ? "stand" : "stand+cheek:L", head: q.k < .45 ? -62 : -8, mood: q.k < .45 ? "smug" : "shock" }), benC: { line: [W58(207, 26)], pose: "stand+cam", head: 80, mood: "shock" } },
    "00:27:00": { manC: q => ({ line: [W58(293, 36), W58(220, 32), ...BY805], k: within(q.k, .06, .98), mood: "angry" }), kaiC: q => ({ line: [W58(309, 28), ...INTO808], k: within(q.k, .36, .92), pose: "stand+cheek:L", head: q.k < .36 ? -8 : undefined }), benC: q => ({ line: BY805, k: within(q.k, .3, .62) }) },
    "00:32:20": { huaC: q => ({ line: [FARL, ...PASS, W58(304, 24)], k: .56 + .44 * within(q.k, 0, .5), pose: q.k > .52 ? "stand+speak" : "stand", head: q.k < .5 ? undefined : 164 }) },
    "00:34:10": { huaC: q => q.k < .16 ? { line: [W58(304, 24)], head: 164 } : q.k < .42 ? { line: [W58(304, 24), W58(314, 22)], k: within(q.k, .16, .26), pose: q.k > .3 ? "kick" : "stand", head: q.k > .26 ? -96 : undefined, mood: "angry" } : { line: [W58(314, 22), W58(302, 52), W58(258, 52), FARL], k: within(q.k, .44, 1) * .42, mood: "angry" } },
    "00:50:00": { huangC: q => ({ line: [FARL, ...PASS, ...INTO808], k: .36 + .64 * within(q.k, 0, .96), pose: "stand+hold@fruittray" }) },
    "00:52:10": { huangC: q => ({ line: [...INTO808.slice().reverse(), ...PASS.slice().reverse(), FARL], k: within(q.k, .06, 1) * .58, pose: "stand+armpit:L@armtray" }) },
    "01:20:00": {},
    "01:30:20": { longC: q => q.k < .54 ? { line: [FARL, ...PASS, W58(306, 22)], k: .76 + .24 * within(q.k, 0, .26), pose: q.k < .3 ? "stand+hold@stew" : (q.k > .32 && q.k < .39) || (q.k > .43 && q.k < .5) ? "stand+knock&stew" : "stand+none&stew", head: q.k < .26 ? undefined : 172, nod: q.k > .26 && q.k < .33 ? -16 : 0 } : { line: [W58(306, 22), ...PASS.slice().reverse(), FARL], k: within(q.k, .76, 1) * .2, pose: q.k < .66 ? "stand+hold@stew" : q.k < .76 ? "stand+put" : "stand", head: q.k < .76 ? -92 : undefined } },
    "02:40:00": { huangC: q => ({ line: [FARL, ...PASS, W58(306, 21)], k: .6 + .4 * within(q.k, 0, .5), pose: q.k < .52 ? "stand+carry@card/#f0c24a" : "stand+reach@card/#f0c24a", head: q.k < .5 ? undefined : 168 }), longC: q => ({ line: [FARL, W58(222, 54), W58(276, 54)], k: .54 + .46 * within(q.k, 0, .56), head: q.k < .56 ? undefined : 132, mood: "worried" }) }
  };
  CLIPS.k_hall = cast(HALLWAY, { room: () => "ktv/khall", view: pov(332, 63, 88, 43, 25, 46, 58),
    door: (to, near, q) => { const t = at(q), u = q ? q.k : 0; if (to === "k805") return t === "00:25:10" ? 1 : t === "00:27:00" ? 1 - within(u, .97, 1) : 0; if (to !== "k808") return to === "kfront" ? 1 : 0; return { "00:25:10": 1, "00:27:00": 1 - within(u, .93, 1), "00:32:20": within(u, .5, .6), "00:34:10": 1 - within(u, .1, .2), "00:50:00": within(u, .5, .7) - within(u, .96, 1), "00:52:10": 1 - within(u, .3, .45), "02:40:00": within(u, .82, 1) }[t] || 0; },
    opt: q => { const t = at(q), u = q ? q.k : 0; return { phase: 0, set: t >= "01:20" ? "red" : "calm", kick: t < "00:34:10" ? 0 : t === "00:34:10" ? within(u, .32, .52) : 1, plate: t === "02:40:00" || t === "01:30:20" && u > .66 }; } }, WEAR13);

  /* ---------- 後門：攝影機在門的上方，往垃圾桶和巷子裡看 ---------- */
  const SMOKER = W6(112, 48), BACKDOOR = [W6(43, -16), W6(43, 14)];
  CLIPS.k_back = cast({
    "01:08:20": { chenC: q => ({ line: [...BACKDOOR, W6(70, 52), SMOKER], k: within(q.k, .04, .62), pose: q.k < .64 ? "stand+carry@cigpack" : "stand+smoke", head: q.k < .62 ? undefined : -60 }) },
    "01:12:00": { chenC: { line: [SMOKER], pose: "stand+cigtext&phone", head: -60 } },
    "01:19:10": { chenC: q => q.k < .34 ? { line: [SMOKER, W6(118, 46)], k: within(q.k, .02, .14), pose: q.k < .14 ? "stand+cig" : "stand+reach", head: q.k < .14 ? undefined : 160 } : { line: [W6(118, 46), W6(70, 50), ...BACKDOOR.slice().reverse()], k: within(q.k, .36, .98) } }
  }, { room: () => "ktv/kback", opt: () => ({ phase: 0 }), view: pov(-14, 60, 52, -79, 20, 42, 60) }, WEAR13);

  /* ---------- 夜市後巷：從右邊的牆上往電線桿看；他一直背對鏡頭，機車走了、轉過身，路燈才照到他的臉 ---------- */
  const POLE = W6(120, 50), SIDE = W6(153, 27), UNDERLAMP = W6(130, 45), STOP = [160, 52], LANEBIKE = { o: { id: "moto13" }, make: k => k.at(0, 0, 0, 0, () => F.scooter(k, { c: "=#23232b", lamp: 1 }), 1.45) };
  const bikeX = q => { const t = at(q); return t === "23:02:10" ? span(340, STOP[0], q.k / .6) : t === "23:03:00" ? STOP[0] : t === "23:04:20" ? STOP[0] - 260 * within(q.k, .04, .42) ** 1.6 : null; }, bikeZ = q => at(q) === "23:04:20" ? STOP[1] + 10 * Math.sin(within(q.k, .04, .34) * Math.PI) : STOP[1];
  const seat = (q, more) => ({ line: [W6(bikeX(q) + 2, bikeZ(q), 14.4)], pose: "sit+ride", head: -90, ...more });
  CLIPS.n_lane = cast({
    "22:58:30": { huangC: q => ({ line: [W6(300, 40), W6(200, 46), POLE], k: within(q.k, 0, .7), pose: q.k < .72 ? "stand" : "stand+wrist", head: q.k < .7 ? undefined : -112 }) },
    "23:02:10": { huangC: q => ({ line: [POLE], pose: "stand+wrist", head: -112 }), sellerC: q => seat(q) },
    "23:03:00": { huangC: q => ({ line: [SIDE], pose: q.k < .16 ? "stand" : q.k < .46 ? "stand+give@envelope" : q.k < .56 ? "stand" : "stand+give@tinybag", head: -18 }), sellerC: q => seat(q, { pose: q.k < .36 ? "sit+ride" : q.k < .46 ? "sit+give" : q.k < .54 ? "sit+carry@envelope" : q.k < .68 ? "sit+give@tinybag" : "sit+ride", turn: q.k < .72 ? 62 : 0 }) },
    "23:04:20": { huangC: q => ({ line: [SIDE, W6(146, 40), UNDERLAMP], k: within(q.k, .16, .42), head: q.k < .42 ? undefined : q.k < .68 ? -100 : 66, turn: q.k > .68 ? 12 : 0 }), sellerC: q => bikeX(q) > -24 ? seat(q) : null }
  }, { room: () => "nightmkt/nlane", opt: () => ({ phase: 0 }), view: pov(280, 64, 20, 101, 20, 40, 60), cars: q => bikeX(q) !== null && bikeX(q) > -30 ? { bike: { x: 0 } } : {}, car: (x, q) => ({ x: bikeX(q), z: bikeZ(q), ry: 180, beam: [30, 70, 46], ...LANEBIKE }) }, WEAR13);

  /* ---------- 真相重現 ---------- */
  CLIP3.LEG.sofalie = { rot: -90, roll: -64, sF: 80, eF: 80, tF: -90, sB: 24, eB: 50, hF: 22, kF: 34, hB: 40, kB: 44, hx: 10, es: 1 };
  Object.assign(CLIP3.ARM, {
    setdown: { t: 1.2, two: 1, k: [{ sF: 74, eF: 14, tF: 6, sB: 74, eB: 14, tB: 6, lean: 30, hx: -4 }] },
    slip: { t: 1.4, k: [{ sF: 88, eF: 2, sB: -8, eB: 42, oB: 12, lean: 17, hx: 16 }, { sF: 80, eF: 2, sB: -8, eB: 42, oB: 12, lean: 20, hx: 16, bob: -.2 }] }
  });
  CLIP3.ARM.slipup = { ...CLIP3.ARM.slip, k: CLIP3.ARM.slip.k.map(f => ({ ...f, sF: f.sF + 34 })) };      // 手比較短的畫風：手抬高一點才看得到
  const SLIP = () => /toy|block/.test(E3.style) ? "stand+slipup" : "stand+slip";
  const kai = (x, more) => ({ at: [[x, 25, 4.4]], ...more }), CALLING = kai(40, { pose: "sit+phone", head: -52, mood: "smug" }), LYING = { at: [[47, 23, 11.4]], pose: "sofalie+none", head: 90, still: 1 };
  const FROMR = vw(66, 54, 150, 14, 27, 104), IN808 = [[38, 108], [38, 80]];
  // 主機的畫面：808 從「使用中」變成「勿擾」
  const lockcard = (g, w, h, v) => { const u = w / 192, X = 32 * u, Y = h - 33 * u, W = 74 * u, H = 25 * u; g.fillStyle = "rgba(10,12,26,.8)"; RR(g, X, Y, W, H, 2.4 * u, "rgba(10,12,26,.86)"); R(g, X, Y, W, 8 * u, "#5a48a0"); T(g, "包廂控制", X + 4 * u, Y + 4.2 * u, 4.6 * u, "#ffe9ff", { a: "left", b: 800 }); T(g, "manager", X + W - 4 * u, Y + 4.2 * u, 4 * u, "#cfc6ee", { a: "right", b: 600 }); T(g, "808", X + 6 * u, Y + 16.6 * u, 10 * u, "#ffffff", { a: "left", b: 900 }); RR(g, X + 32 * u, Y + 10.6 * u, 38 * u, 12 * u, 2 * u, v ? "#d8322e" : "#2f9a58"); T(g, v ? "勿擾" : "使用中", X + 51 * u, Y + 16.8 * u, 6.4 * u, "#ffffff", { b: 900 }); };
  CLIPS.k_808 = CLIP3.cuts({
    "00:50:00": q => ({ room: "ktv/k808", place: "808 包廂", view: FROMR, opt: { tall: 1, call: 1, fruit: 0 }, door: within(q.k, .04, .2) - within(q.k, .62, .76), who: { kaiC: CALLING, huangC: { at: [...IN808, [68, 72], [110, 70]], u: within(q.k, .16, 1), pose: "stand+hold@fruittray" } } }),
    "00:51:10": q => ({ room: "ktv/k808", place: "808 包廂", view: glide(vw(108, 54, 116, 15, 25, 108), vw(153, 55, 56, 22, 22, 112), within(q.k, .34, .56)), opt: { tall: 1, call: 1, fruit: q.k > .16 ? 1 : 0, box: [157, 53], slip: q.k > .8 }, who: { kaiC: CALLING, huangC: { at: [[136, 67], [152, 66]], u: within(q.k, .34, .46), still: 1, pose: q.k < .12 ? "stand+hold@fruittray" : q.k < .28 ? "stand+setdown" : q.k < .4 ? "stand+armpit:L@armtray" : q.k < .8 ? SLIP() + "@tinybag&armtray" : q.k < .9 ? SLIP() + "&armtray" : "stand+armpit:L@armtray", head: 180, mood: "plain" } } }),
    "00:52:00": q => ({ room: "ktv/k808", place: "808 包廂", view: FROMR, opt: { tall: 1, call: 1, slip: 1, box: [157, 53] }, door: within(q.k, .38, .54) - within(q.k, .8, .94), who: { kaiC: CALLING, huangC: { at: [[112, 70], [66, 72], ...IN808.slice().reverse()], u: within(q.k, 0, .8), pose: "stand+armpit:L@armtray" } } }),
    // 只看到他拆開；接下來鏡頭轉去桌上那個空的袋子和電視
    "01:05:00": q => ({ room: "ktv/k808", place: "808 包廂", view: glide(vw(94, 38, 96, 17, 24, 10), vw(124, 40, 74, 22, 20, -4), within(q.k, .6, .86)), opt: { set: "cutopen", tall: 1, slip: q.k < .2, torn: q.k > .66 }, who: { kaiC: kai(88, { pose: q.k < .24 ? "sit+reach" : q.k < .34 ? "sit+carry@tinybag" : q.k < .58 ? "sit+rip@tinybag" : "sit+pocket", head: q.k < .58 ? 14 : -74, nod: q.k < .58 ? 16 : 24, mood: "tired" }) } }),
    "01:07:00": q => ({ room: "ktv/k808", place: "808 包廂", view: glide(vw(149, 20, 96, 6, 32), vw(98, 26, 192, 12, 27), within(q.k, .22, .9)), opt: { set: "cutopen", tall: 1, torn: 1 }, who: { kaiC: LYING } }),
    "01:12:04": q => ({ room: "ktv/kfront", place: "", opt: {}, view: vw(118, 24, 60, 8, 27, 20), split: [
      { room: "ktv/kfront", who: ["huangC"], name: "櫃台", rect: [0, 0, .58, 1], view: vw(114, 22, 66, 14, 23, -15) },
      { room: "ktv/khall", who: [], name: "808 門口", rect: [.58, 0, .42, 1], opt: { set: q.k < .56 ? "calm" : "cutred", plate: 0 }, view: vw(310, 4, 48, 3, 30) }], who: { huangC: { at: [[114, 18]], pose: "stand+type", head: q.k > .7 ? 14 : 42, turn: q.k > .72 && q.k < .92 ? -46 : 0, mood: "plain" } } }),
    "01:30:00": q => ({ room: "ktv/khall", place: "808 門口", view: vw(291, 26, 112, 10, 27, -16), opt: { set: "cutred", tall: 1, plate: q.k > .82 }, who: { longC: q.k < .68 ? { at: [[250, 52], [302, 50], [307, 24]], u: within(q.k, 0, .22), pose: q.k < .3 ? "stand+hold@stew" : (q.k > .34 && q.k < .42) || (q.k > .5 && q.k < .58) ? "stand+knock&stew" : "stand+none&stew", head: q.k < .22 ? undefined : 170, nod: q.k > .22 && q.k < .32 || q.k > .6 ? -18 : 0, mood: "worried" } : { at: [[307, 24]], pose: q.k < .82 ? "stand+hold@stew" : q.k < .94 ? "stand+put" : "stand", head: -88, mood: "worried" } } }),
    "02:40:00": q => ({ room: "ktv/k808", place: "808 包廂", view: FROMR, opt: { set: "cutred", tall: 1, torn: 1 }, door: within(q.k, .1, .34), who: { kaiC: E3.style === "paper" ? null : LYING, huangC: { at: [...IN808, [64, 72], [96, 72]], u: within(q.k, .3, 1) }, longC: { at: [[38, 128], [38, 100]], u: within(q.k, .44, .8), mood: "shock" } } }),
    "02:40:20": q => ({ room: "ktv/k808", place: "808 包廂", view: glide(vw(120, 30, 186, 12, 27), vw(140, 24, 150, 11, 28), q.k), opt: { set: "cutredopen", tall: 1, torn: 1, tv: q.k < .52 ? 1 : 0 }, who: { kaiC: LYING, huangC: { at: [[212, 60], [212, 34], [184, 22]], u: within(q.k, 0, .34), pose: q.k > .38 && q.k < .7 ? "stand+reach" : "stand", head: q.k < .34 ? undefined : 214, mood: "plain" } } })
  }, { wear: WEAR13, over: (g, w, h, q) => { if (at(q) === "01:12:04") lockcard(g, w, h, q.k > .5); } });

  for (const id in CLIPS) CLIP3.stage("ktv:" + id, CLIPS[id]);

})();
