/* =========================================================
   第 1 集：半山別墅（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case1_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 家具、牆、地板用 style3d 的共用零件（form / furn / props3 / out3 / shell），五種畫風共用這一份
   - 走不走得過去：engine3 直接看家具真正佔的地方，不用另外寫
   - k.mark(id, x, y, z)＝證物、小細節真正的位置（星星、點擊都用它）
   ========================================================= */
(() => {
  const EP1 = typeof CASES !== "undefined" && CASES.find(c => c.id === "villa");
  if (!EP1 || !EP1.world || !EP1.world._.top || typeof E3 === "undefined") return;
  LOOK3.tailor(EP1, { chen: "suit", masked: "long", chowb: "long" });
  const TOP = EP1.world._.top, FX = TOP.FX, { sh } = K, V = ART2D.view, D = Math.PI / 180, NIGHT = () => true;
  // 監視器片段（o.clip）裡的房間是當晚的樣子：封鎖線、泥鞋印這些後來才有的東西不要出現，所以另外建一份
  const room = (id, build) => E3.room("villa:_:" + id, { key: o => o.clip ? "clip" : "", build(st, o, R){ const k = new FORM.Kit(st, R, o); return k.done(build(k, R)); } });
  // 開關、拉窗簾：慢慢變過去，不會一下子跳
  const ease = goal => { let v = null, last = 0; return t => { const g = goal(t); if (v === null) v = g; v += (g - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  // 主角站在 (x, y) 附近做某個動作（開冰箱、拉抽屜……）：0～1
  const doing = (k, act, x, y, d) => ease(() => k.using(act, x, y, d) ? 1 : 0);
  // 別墅外牆的顏色、窗框
  const OUT = { c: "#f0dfb8", trim: "#fff8e8", base: "#b9a58a" };
  // 天花板上的燈：天花板切掉了，看不到燈具，只有光
  const ceil = (k, x, z, q) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0 });
  // 外牆上的窗：一樓、二樓；v＝窗裡面看到什麼
  const facadeWin = (k, x, y, w, h, v) => k.window3({ x, y, w, h, view: v, frame: OUT.trim, nx: 2, deep: 0 });
  // 書房通往露台的落地窗：左右兩扇玻璃，紅窗簾拉一半（房間裡面看：窗簾在這邊；露台看：透著裡面的光）
  const NIGHTL = { k: .5, h: .62, key: "#b9c6ff", sky: "#93a6ff", land: "#6f6aa8", env: .4, lamp: 6400 };

  /* ================= 客廳 =================
     畫風樣本用的那一間（room_hall 圓潤的三種、room_block 積木、room_paper 紙雕），位置本來就照舊房間排；這裡接上燈、門、手上拿走的東西 */
  E3.room("villa:_:hall", { key: o => o.clip ? "clip" : "", build(st, o){ const b = (st.id === "paper" ? HALL.paper : HALL.build)(st), L = b.art.light, lit = () => FX.hallLamp > .5, seat = (b.art.seatY || 11.5) - 11, using = (act, x, y) => { const u = TOPW.you && TOPW.you(); return !!u && u.use === act && Math.hypot(u.x - x, u.y - y) < 30; };
    b.papers.visible = !o.clip;      // 警方後來才放到茶几上的東西，當晚的片段裡沒有
    return { ...b, marks: { o_landline: [103, 17, 71], o_flight: [118.5, 14.5, 71.5], ev_phone: [129.4, 14.5, 76], ev_lab: [141, 14.5, 73], v_photo: [68, 49, 3], v_clock: [108, 46, 12], v_lamp: [186, 63, 36] },
      lamps: [{ x: 40, y: 45, z: 50, c: "#ffb35c", on: lit }, { x: 186, y: 55, z: 40, c: "#ffcf8a", k: 1.25 }].map((q, i) => ({ ...q, day: L.pt ? L.pt[i][4] : 0 })),
      glow: (L.glow || []).map(([x, y, z, s, c, a]) => ({ x, y, z, s, c, a, on: x < 100 ? lit : undefined })),
      poses: [{ at: [172, 151], act: "sit", x: 169, z: 86.5, up: seat, head: -70 }, { at: [74, 146], x: 76, z: 82, up: seat, head: 70 }],
      swap: q => q.kind === "you" ? { phone: "receiver" } : null,      // 主角在客廳講的是家用電話
      tick(t){ b.tick(t); b.lit.visible = lit(); b.unlit.visible = !lit(); b.handset.visible = !using("phone", 98, 152); b.mag.visible = !using("read", 114, 152); } }; } });

  /* ================= 上山的路 ================= */
  room("road", k => {
    k.outdoor({ ground: { kind: "grass", c: "#5f9a4c", holes: [[-60, 0, 376, 70], [376, 25, 460, 55]] }, far: ART2D.far({ moon: [.72, .17], sea: .47, hills: [[.46, 3, 60, "#4a5aa6"], [.57, 4, 38, "#33447f"]], town: .75, blocks: { y: .72, h: .16 } }) });
    k.floor({ kind: "asphalt", c: "#5d6478", x0: -60, x1: 376, z0: 0, z1: 70, slab: 0 });
    k.floor({ kind: "paving", c: "stone", x0: 376, x1: 460, z0: 25, z1: 55, slab: 0 });
    [2, 68].forEach(z => k.flat(158, .04, z, 436, 1.2, "white")); for (let x = -50; x < 372; x += 26) k.flat(x, .04, 34.5, 13, 1.6, "yellow");
    k.put("fence", 157, -6, { w: 436, kind: "rail" });
    // 山路轉角的反光鏡
    k.use("metal"); k.rod([44, 0, -7], [44, 44, -7], .9, "orange"); k.tilt(44, 45, -5.6, 0, 14, 0, () => { k.turn(0, 6, 0, [[7.6, 0], [7.8, .6], [7, 1.2], [0, .9]], "orange", { rx: 90, seg: 26 }); k.turn(0, 6, .9, [[6.6, 0], [0, .9]], "#bfe0f2", { rx: 90, seg: 26, mat: "screen" }); });
    k.put("streetLamp", 151, -3, { h: 60 }).put("streetLamp", 321, 81, { h: 58, arm: -1, light: { k: 1.2 } });
    k.put("car", 90, 32, { kind: "patrol", W: 27 }).put("car", 250, 56, { c: "#f6f4ee", W: 27 }); k.mark("o_car", 262, 23, 62);
    // 別墅的圍牆、門柱、打開的鐵門
    k.put("wall", 389, -4, { w: 34, ry: 90, h: 30, c: OUT.base, cap: OUT.trim }).put("wall", 389, 114, { w: 84, ry: 90, h: 30, c: OUT.base, cap: OUT.trim });
    [16, 64].forEach(z => k.put("pillar", 389, z, { w: 15, d: 15, h: 37, c: OUT.base, lamp: 1, light: { k: z > 40 ? .9 : 0 } })); [27, 53].forEach(z => k.put("fence", 408, z, { w: 22, h: 26 }));
    k.put("bush", 33, 80, { w: 28 }).put("bush", 214, 83, { w: 34, h: 11 }).put("bush", 356, 84, { w: 26, h: 10 }).put("rock", 60, 82, { r: 5 }).put("rock", 240, 80, { r: 3.6, seed: 3 }).put("tree", 6, 92, { h: 46, r: 13 }).put("mailbox", 372, 78, { c: "red" });
    return { night: NIGHT, nightL: NIGHTL, edge: k.d + 30 };
  });

  /* ================= 大門和前院 ================= */
  // 別墅的正面、背面：一片外牆，樓層線、上下兩排窗
  function facade(k, o){ const { a, b, h = 94, open = [] } = o; k.wallRun({ a, b, h, c: OUT.c, base: OUT.base, crown: 0, open }); k.use("plain"); k.box((a + b) / 2, 57, .6, b - a, 3.6, 3, k.c(OUT.trim), { r: k.v(1.2, .5) }); }
  room("yard", k => {
    const F1 = [[20, 42, 22, 46], [80, 102, 22, 46], [222, 244, 22, 46]], F2 = [[20, 42], [80, 102], [226, 248], [286, 308]].map(([p, q]) => [p, q, 65, 87]);
    k.outdoor({ ground: { kind: "grass", c: "#5f9a4c", z0: 0, holes: [[-60, 28, 196, 70], [148, 0, 188, 28]] }, z0: 0 });
    facade(k, { a: -60, b: 400, open: [[156, 180, 0, 50], ...F1, ...F2] });
    F1.forEach(([p, q, y, e], i) => facadeWin(k, (p + q) / 2, y, q - p, e - y, V.lit(["#e8b98a", "#e8b98a", "#8fc4a8"][i]))); F2.forEach(([p, q, y, e], i) => facadeWin(k, (p + q) / 2, y, q - p, e - y, i === 2 ? V.drawn("#8d63b0") : i === 0 ? V.dark : V.lit("#e6a0a0")));
    k.doorway(156, 180, 50, { c: "#8a4f2e", frame: OUT.trim, beyond: "#f5cf8a" }, "hall"); k.use("rough"); k.box(168, 0, 6, 46, 1.6, 12, "stone+1", { r: .5 }); k.put("mat", 168, 7, { y: 1.5, w: 26, c: "red" });
    // 雨遮、門燈、門牌、對講機
    k.use("plain"); k.box(168, 54, 9, 52, 3, 20, "teal", { r: k.v(1.4, .6) }); k.box(168, 56.6, 7, 48, 2, 14, "teal+2", { r: k.v(.9, .5) }); [146, 190].forEach(x => k.rod([x, 46, .6], [x, 54, 15], .7, "teal-3")); k.put("wallLamp", 148, .4, { y: 36, light: { k: .55, s: 50, a: .26 } });
    k.put("intercom", 189, 0, { y: 25 }); k.mark("o_intercom", 189, 33, 2.4); k.box(146, 25, .6, 13, 7, 1.2, "gold", { r: .5, mat: "gold" }); k.pic(146, 26, 1.3, 11, 5, (g, w, h) => { g.fillStyle = "#5a3a22"; g.fillRect(0, 0, w, h); ART2D.T(g, "陳宅", w / 2, h * .54, h * .74, "#ffe9b0"); });
    // 車庫門
    k.use("metal"); k.box(292, 0, .8, 74, 47, 2.4, OUT.trim, { r: .8 }); for (let i = 0; i < 7; i++) k.box(292, 1 + i * 6.3, 1.8, 68, 6, 1.4, i % 2 ? "grey+4" : "grey+5", { r: k.v(1, .3) }); k.box(292, 9, 3, 12, 1.4, 1, "greyD", { r: .4 });
    [20, 52, 84, 116, 212].forEach((x, i) => k.put("bush", x + 11, 7, { w: 25, d: 10, h: 11, c: i % 2 ? "leaf" : "leaf2" }));
    // 車道、走到門口的石板
    k.floor({ kind: "paving", c: "#c3b79c", x0: -60, x1: 196, z0: 28, z1: 70, slab: 0 }); k.floor({ kind: "paving", c: "#c3b79c", x0: 148, x1: 188, z0: 0, z1: 28, slab: 0, size: 13 });
    // 左邊的圍牆、門柱（上面有監視器）、鐵門
    k.put("wall", 7, 0, { w: 26, ry: 90, h: 30, c: OUT.base, cap: OUT.trim }).put("wall", 7, 120, { w: 74, ry: 90, h: 30, c: OUT.base, cap: OUT.trim }); [21, 76].forEach(z => k.put("pillar", 8, z, { w: 15, d: 15, h: 37, c: OUT.base, lamp: z > 40, light: { k: .7 } }));
    k.use("metal"); k.rod([8, 37, 21], [8, 45, 21], .8, "greyD"); k.put("cam", 9, 21, { y: 46, ry: 70, turn: 0 }); k.mark("v_cam", 14, 44, 24);
    const leaf = [31, 67].map(z => k.part(14, 0, z, () => k.at(10, 0, 0, 0, () => FURN.fence(k, { w: 20, h: 26 })))); k.tick((t, o) => leaf.forEach((g, i) => { g.rotation.y = (o.clip ? 1 - (o.gate ?? 1) : 0) * (i ? 87 : -90) * D; }));      // 鐵門平常開著，片段裡會關上
    k.put("mailbox", 37, 17, { c: "red" }).put("lantern", 119, 24, { h: 30 }).put("fountain", 272, 50, { r: 20, sz: .5 });
    [[33, 32], [74, 32], [250, 30], [300, 52]].forEach(([x, w], i) => k.put("flowerbed", x, 90, { w, d: 13, brick: 1, seed: i + 2, f: [["#ff7a98", "#fffaf0", "#ffd24a"], ["#c98af0", "#fffaf0", "#ff7a98"], ["#ffd24a", "#ff9a5a", "#fffaf0"]][i % 3] })); k.put("tree", 328, 26, { h: 58, r: 15, kind: "pine" }).put("bench", 207, 90, { w: 36, back: 1 });
    return { night: NIGHT, nightL: NIGHTL, up: 24, edge: k.d + 30 };
  });

  /* ================= 保全室 ================= */
  // 客廳那支鏡頭：被一大盆龜背芋擋住
  const camLeaf = (g, w, h) => { ART2D.V(g, 0, 0, w, h, ["#4f8067", "#6fa582"]); ART2D.O(g, w * .8, h * .2, h * .09, "#d8f0d0"); [[.2, .75, -.5], [.45, .55, .2], [.68, .85, .9], [.36, .98, 1.6]].forEach(([x, y, a]) => { g.save(); g.translate(w * x, h * y); g.rotate(a); ART2D.O(g, 0, 0, h * .4, "#24503c", h * .24); [-.2, 0, .2].forEach(q => ART2D.R(g, h * q, -h * .24, h * .04, h * .2, "#4f8067")); g.restore(); }); };
  room("security", k => {
    k.room({ h: 66, wall: { c: "#d9d3b4", dado: { h: 24, c: "#6fa587", kind: "paint", rail: "#4f8066" }, base: "#4f8066", crown: "#f4efdc" }, floor: { kind: "lino", c: "#a3c0aa" }, win: [{ x: 26, y: 27, w: 34, h: 28, view: V.gate, blind: .42 }], doors: { hall: { c: "#7c8f86", kind: "metal" } } });
    // 桌子：兩台分割畫面、一台只有雪花的舊螢幕、鍵盤、值班紀錄本
    k.put("desk", 82, 9.6, { w: 74, d: 18, c: "#c9a878", l: "side" });
    const C = ART2D.cam, CELLS = [[C.kitchen, C.garden, C.gate, C.door], [C.hall, C.car, camLeaf, null]]; [62, 89].forEach((x, i) => k.put("monitor", x, 5, { y: 17.5, w: 26, h: 17, ry: i ? -6 : 6, draw: ART2D.cctv(CELLS[i], 2) })); k.mark(["cctv_kitchen", "cctv_garden", "cctv_gate", "cctv_back", "cctv_hall", "cctv_garage", "cctv_living"], 76, 33, 8);
    k.put("crt", 111, 6.4, { y: 17.5, w: 14, h: 12, ry: -10, draw: ART2D.snow }); k.mark("v_snow", 110, 25, 12);
    const book = k.part(56, 17.5, 14, () => k.at(0, 0, 0, 8, () => FURN.book(k, { open: 1, c: "blue", w: 5.6, d: 7 }))); k.tick(() => { book.visible = !k.using("read", 60, 82, 26); }); k.mark("v_log", 56, 19, 14); k.put("pen", 64, 15, { y: 17.5, ry: 30 });
    k.put("keyboard", 80, 14, { y: 17.5 }).put("mouse", 91, 14.4, { y: 17.5 }).put("cup", 99, 14, { y: 17.5, c: "red" }).put("pc", 104, 11, { y: .4, s: .82 }); k.put("office", 104, 30, { ry: 205 });
    // 牆上：排班表、鎖匙箱、充電架上的手電筒和對講機
    k.put("board", 130, 0, { y: 25, w: 25, h: 28, papers: [[1.2, 1, 20.4, 23, ART2D.table({ title: "十一月排班表", r: 6, n: 5, c: "#4a7ab8" })]] }); k.mark("o_rota", 130, 40, 2.4); k.put("keybox", 155, 0, { y: 30, w: 18, h: 21 });
    k.use("wood"); k.box(155, 22, 3.4, 18, 1.4, 7, "woodL"); k.put("torch", 151, 4, { y: 23.4, ry: 90, s: .9 }); k.use("plain"); k.box(160.4, 23.4, 3.6, 3, 5.4, 2, "dark", { r: .5 }); k.rod([161.4, 28, 3.6], [161.4, 32, 3.6], .24, "dark"); k.ball(160, 27.4, 4.7, .5, .5, .3, "#ff5a4a", { a: 8, b: 6, mat: "glow" });
    k.put("tube", 92, 4, { y: 56, w: 50 });
    // 飲水機、矮櫃（熱水壺、杯麵、收音機）、風扇、膠凳、垃圾桶
    k.put("cooler", 12, 15).put("cabinet", 34, 8.4, { w: 20, d: 14, h: 15, rows: [[1, 2, "d"]] }).put("kettle", 29, 8, { y: 15, s: .86 }).put("radio", 39.4, 7.4, { y: 15, s: .8, c: "yellow" }).put("noodles", 35, 12, { y: 15, s: .72, sticks: 0 }).put("noodles", 32.2, 4.4, { y: 15, s: .72, c: "green", sticks: 0 });
    k.put("fan", 154, 62, { ry: -35, c: "mint" }).put("stool", 26, 64, { c: "red" }).put("bin", 44, 66, { c: "green", h: 11, r: 4.4, m: "plain" });
    return { minH: 128, up: 17 };
  });

  /* ================= 飯廳 ================= */
  room("dining", k => {
    const open = ease(() => FX.dineCurt), seats = [104, 140, 178, 214];
    k.room({ wall: { c: "#f3d9a0", pat: "stripe", pc: "#f9e8c2", dado: { h: 22, c: "#b0633c" }, base: "#7c452a", crown: "#fff6e2" }, floor: { kind: "parquet", c: "#c68a52", c2: "#b8783f" }, win: [{ x: 218, y: 30, w: 44, h: 35, view: V.night }], door: { c: "#9c5a34" } });
    k.at(218, 21, 3.4, 0, () => FURN.curtain(k, { w: 44, h: 48, c: "#c8423a", open }));
    k.put("rug", 160, 52, { w: 190, d: 62, c: "#a8443e", b: "#f0c874", kind: "border" });
    k.put("frame", 78, 0, { y: 32, w: 46, h: 30, m: 1.4, draw: ART2D.lake });
    // 長餐桌：每個座位有盤子；百合花瓶；揉成一團的餐巾
    k.put("table", 160, 50, { w: 156, d: 28, c: "#a8623c" }); seats.forEach(x => { k.put("chair", x, 33, { c: "#a8623c", seat: "#e0ab4a" }).put("chair", x, 71, { c: "#a8623c", seat: "#e0ab4a", ry: 180 }); [41, 59].forEach(z => { k.put("plate", x, z, { y: 17, r: 4 }); if (x > 110 || z < 50) k.put("napkin", x + 8, z, { y: 17, s: .8, c: "#f7b8a0" }); }); });
    k.use("fabric"); k.box(160, 17, 50, 96, .5, 11, "#fff1d8", { r: .2, seg: 1 }); k.put("vase", 160, 50, { y: 17.4, h: 10, c: "#cfe6f2", kind: "lily", f: ["#fffaf0", "#fff0e4", "#fffaf0", "#fff4ea", "#fffaf0"], fs: 1.7 }); k.mark("v_dine", 160, 34, 52);
    [122, 198].forEach(x => k.put("candle", x, 50, { y: 17.4 })); k.put("napkin", 95, 58, { y: 17, ball: 1, s: 1.25 }); k.mark("o_napkin", 95, 20, 58);
    // 碗櫃、植物、吊燈
    k.put("cabinet", 280, 8, { w: 46, d: 15, h: 50, c: "#a8623c", rows: [[1.7, 2, "g"], [1, 2, "d"]], fill: (k, w, h) => [2, 12].forEach(y => [-5, 0, 5].forEach(x => { if (y < h - 6) k.put("plate", x, .6, { y: y + 3, s: .62 }); })) }).put("plant", 20, 11, { size: 1.15 });
    [124, 178].forEach(x => k.put("pendant", x, 50, { y: 61, c: "teal", light: { k: .8 } }));
    return {};
  });

  /* ================= 廚房 ================= */
  room("kitchen", k => {
    const door = doing(k, "openDoor", 228, 92, 26), low = doing(k, "drawer", 228, 92, 26);
    k.room({ wall: { c: "#bfe6df", dado: { h: 46, c: "#f7fbf6", kind: "tile", rail: "#8fcdc0" }, base: 0, crown: "#ffffff" }, floor: { kind: "tile", c: "#f4e9d2", size: 24 }, door: { c: "#e8a45c" }, doors: { backdoor: { c: "#8b97a6", kind: "metal" } } });
    // 流理台：水槽、倒扣的冰桶、爐子上的牛奶鍋、切菜板
    k.put("counter", 106, 10, { w: 196, d: 19, cab: "#e8a45c", c: "ivory", faces: 8 }); k.put("sink", 48, 10.4, { y: 22, run: () => k.using("reach", 48, 82, 20) });
    k.put("bucket", 70, 10, { y: 22, flip: 1, c: "steel", r: 4.4, h: 8, m: "metal" }); k.mark("v_bucket", 70, 28, 13); k.put("glass", 80, 13, { y: 22 }).put("cup", 85, 9, { y: 22, c: "yellow", fill: 0 });
    k.put("stove", 125, 11, { y: 22, w: 38 }).put("pan", 116.6, 10, { y: 24.4, c: "#f7efdc", r: 4, h: 5, fill: "#fffaf0" }); k.mark("o_milk", 117, 29, 12); k.put("hood", 125, 0, { y: 46, w: 42, h: 24 }).put("cup", 140, 15, { y: 22, c: "white", fill: 0 });
    k.put("cutboard", 185, 11, { y: 22 }).put("bottle", 171, 7, { y: 22, c: "#c8a03a", h: 9 }).put("bottle", 175.4, 6.4, { y: 22, c: "#8a4a2a", h: 8 }).put("kettle", 146, 7, { y: 22, s: .9, c: "red" });
    // 牆上的刀架、吊櫃
    k.use("wood"); k.box(158, 30, 1.4, 15, 4, 2, "woodD"); [[-4.8, 11], [-1.6, 9], [1.6, 10], [4.8, 8]].forEach(([x, h]) => { k.use("plain"); k.box(158 + x, 34, 2, 1.8, 5, 1.6, "dark", { r: .4 }); k.use("metal"); k.box(158 + x, 30 - h + 1, 2, 1.7, h, .5, "steel", { r: .2, seg: 1 }); }); k.mark("v_knife", 158, 32, 3.4);
    [44, 84].forEach(x => k.put("cabinet", x, 6, { y: 48, w: 38, d: 12, h: 22, c: "#e8a45c", rows: [[1, 2, "d"]] }));
    // 冰箱（門、冷凍抽屜會拉開）、酒櫃（少了一瓶）
    k.put("fridge", 229, 12, { w: 33, d: 23, door, low, magnets: [[8, 12, "#c8423a"], [12, 17, "#f0b83f"]] }); k.mark("v_fridge", 229, 38, 25).mark("o_freezer", 229, 12, 25);
    k.put("cabinet", 267, 7.5, { w: 31, d: 14, h: 50, c: "#9a5636", rows: [[1, 1, "g"]], fill: (k, w, h) => { for (let r = 0; r < 5; r++){ k.use("wood"); k.box(0, r * (h / 5) - .4, .2, w, .8, 2.4, "#7c452a", { r: .1, seg: 1 }); for (let c = 0; c < 4; c++) if (!(r === 2 && c === 1)) k.put("bottle", (c - 1.5) * 6.2, .4, { y: r * (h / 5) + .5, h: h / 5 - 1.6, r: 1.6, c: ["#7a1f3a", "#3f7a4a", "#7a1f3a", "#c08a2a"][(r * 3 + c) % 4], label: "cream" }); } } }); k.mark("v_wine", 264, 26, 16);
    // 中島、吧椅、早餐桌、垃圾桶
    k.put("counter", 140, 49, { w: 82, d: 25, h: 21, cab: "#6fb7a8", c: "ivory", faces: 4 }).put("bowl", 140, 49, { y: 21, fruit: 1, r: 5.4 }).put("cutboard", 164, 48, { y: 21, ry: 14, s: .8, food: [["#d8883e", -2], ["#e8c04a", 2]] }); k.row("stool", [112, 140, 168], 69, { h: 14.6, c: "#e8574a", wood: 0 });
    k.put("table", 250, 71, { w: 36, d: 24, c: "#f0d9a8" }).put("chair", 226, 72, { ry: 90, c: "#f0d9a8", seat: "teal" }).put("chair", 275, 72, { ry: -90, c: "#f0d9a8", seat: "teal" }).put("cup", 243, 70, { y: 17, c: "blue" }).put("basket", 256, 70, { y: 17, w: 10, d: 7, h: 4 }).put("bread", 256, 70, { y: 20 });
    k.put("bin", 20, 86, { h: 16, r: 5.4, c: "steel", lid: 1 }).put("bin", 34, 87, { h: 14, r: 4.8, c: "green", m: "plain" }).put("mat", 48, 27, { c: "teal", w: 34, d: 8 });
    ceil(k, 90, 46); ceil(k, 200, 46);
    return {};
  });
  // 籃子裡的麵包
  FURN.bread = k => { k.use("plain"); [[-2, 0], [2, .6], [0, -1.6]].forEach(([x, z]) => k.ball(x, 0, z, 2.1, 1.4, 1.5, k.c("#e0a052"), { a: 14, b: 8 })); };

  /* ================= 後門走廊 ================= */
  room("backdoor", k => {
    k.room({ wall: { c: "#cfe0d2", dado: { h: 24, c: "#f2f5ec", kind: "board", rail: "#7fae92" }, base: "#7fae92", crown: "#ffffff" }, floor: { kind: "quarry", c: "#c8704a", c2: "#b8603c" }, doors: { kitchen: { c: "#8b97a6", kind: "metal" }, garden: { x: 105, w: 28, c: "#6d7c8f", kind: "metal", pane: 0, beyond: "#3a5a8a" } } });
    k.put("keypad", 126.5, 0, { y: 24 }); k.mark("o_lock", 126.5, 30, 2.6); k.put("mat", 105, 8, { c: "#8a6a4a", w: 30, d: 10 }).put("tube", 105, 4, { y: 62, w: 40 });
    // 鞋架：最左邊那雙黑皮鞋底下都是泥
    k.put("shoerack", 41, 8, { w: 46 }); [["dark", k.o.clip ? "cream" : "soil"], ["#8a4a4a", "cream"], ["#f4f0e4", "red"]].forEach(([c, sole], i) => k.put("shoes", 27 + i * 14, 8, { y: 15, c, sole })); k.mark("v_shoes", 28, 18, 11);
    k.put("frame", 41, 0, { y: 36, w: 28, h: 20, draw: ART2D.flowers }).put("coats", 162, 0, { y: 46, w: 46, list: ["#4f7aa8", "#c08a4a", "#454a5e"] }).put("umbrellas", 194, 10);
    // 洗衣機、洗衣籃、拖把
    k.put("washer", 192, 70, { ry: -90 }).put("basket", 164, 86, { w: 20, d: 14 }).put("clothes", 164, 86, { y: 7.4, c: "#5a8ac0", w: 13 }).put("clothes", 167, 85, { y: 9, c: "white", w: 8, ry: 60 }).put("mop", 22, 84).put("cabinet", 190, 40, { ry: -90, w: 26, d: 14, h: 17, c: "#f2f5ec" }).put("carton", 189, 36, { y: 17, w: 10, d: 9, h: 7 }).put("bottle", 190, 46, { y: 17, c: "#4a9ad0", h: 8, r: 2.4 });
    return { minH: 142 };
  });

  /* ================= 後花園 ================= */
  room("garden", k => {
    const shed = doing(k, "openDoor", 320, 150, 30), gate = doing(k, "openDoor", 380, 142, 26);
    const WIN = [[92, 120, 22, 42]], UP = [[56, 80, 65, 87], [150, 176, 65, 87]];
    k.outdoor({ ground: { kind: "grass", c: "#5f9a4c", z0: 0, x1: 404 }, z0: 0, far: ART2D.far({ moon: [.86, .14], hills: [[.44, 5, 50, "#4a5aa6"], [.55, 6, 30, "#2c4478"], [.8, 2, 40, "#2c5a4c"]], trees: { y: .72 } }), fz: -30 });
    k.floor({ kind: "dirt", c: "#8a5f3e", x0: 404, x1: 500, z0: -30, z1: 180, slab: 0 }); facade(k, { a: -60, b: 392, open: [[30, 56, 0, 50], ...WIN, ...UP] });
    k.use("plain"); k.box(393, 0, -4, 4, 94, 9, k.c(OUT.trim), { r: .8 }); k.doorway(30, 56, 50, { c: "#6d7c8f", kind: "metal", frame: OUT.trim, beyond: "#f2d9a0" }, "backdoor"); k.use("rough"); k.box(43, 0, 6, 40, 1.6, 12, "stone+1", { r: .5 });
    facadeWin(k, 106, 22, 28, 20, V.lit("#8fd0c0")); facadeWin(k, 68, 65, 24, 22, V.dark); facadeWin(k, 163, 65, 26, 22, V.drawn("#8d63b0")); k.mark("v_upwin", 163, 73, 1); k.put("wallLamp", 22, .4, { y: 34, light: { k: .5, s: 46, a: .26 } });
    // 二樓的露台：板、欄杆、盆栽；老藤從地面爬上來
    k.use("rough"); k.box(290, 53, 13, 104, 5, 28, OUT.trim, { r: k.v(1.4, .5) }); [244, 336].forEach(x => k.box(x, 0, 24, 5, 54, 5, OUT.trim, { r: k.v(1.4, .5) })); k.railing({ x0: 240, z0: 26, x1: 340, z1: 26, y: 58, h: 14, step: 6, c: "white", hand: "white", post: 0, m: "metal", hm: "metal" });
    k.put("plant", 252, 16, { y: 58, size: .7 }).put("plant", 268, 16, { y: 58, size: .7, kind: "bloom" }).put("plant", 326, 16, { y: 58, size: .7 });
    k.put("vine", 0, 0, { pts: [[288, 0, 28.6], [283, 14, 27.6], [288, 30, 28], [281, 46, 28.4], [285, 60, 28.6], [279, 72, 27.4]], r: 1.3, gap: 2 }).put("vine", 0, 0, { pts: [[294, 0, 28], [297, 20, 27.8], [292, 40, 28.2], [298, 62, 28.4]], r: .8, seed: 9 }).put("vine", 0, 0, { pts: [[281, 46, 28.6], [268, 52, 28.4], [252, 55, 28.4]], r: .7, seed: 4 }); k.use("wood"); [276, 288, 300].forEach(x => k.box(x, 0, 26.4, 1.2, 54, 1, OUT.trim, { r: .2, seg: 1 })); [10, 24, 38].forEach(y => k.box(288, y, 26.6, 25, 1.2, 1, OUT.trim, { r: .2, seg: 1 })); k.mark("v_vine", 286, 32, 30);
    k.put("steps", 0, 0, { pts: [[45, 14], [62, 28 + 28], [88, 64], [114, 72], [140, 86], [170, 96], [200, 100], [232, 96], [264, 90], [296, 82], [328, 78], [360, 70], [384, 66]] });
    // 花圃、澆花壺、長椅、監視器、工具間、水管
    k.put("flowerbed", 70, 34, { w: 64, d: 22, h: 5 }); k.mark("v_bed", 70, 9, 46); k.put("can", 112, 40, { c: "sky" }).put("bench", 170, 68, { w: 46, back: 1 }); k.mark("v_bench", 170, 14, 70);
    k.use("metal"); k.rod([206, 0, 30], [206, 47, 30], 1.1, "greyD"); k.put("cam", 206, 29, { y: 48, turn: -40 });
    k.put("shed", 334, 47, { w: 46, d: 26, h: 38, dx: -8, door: shed, roof: "#3f8f94" }); k.mark("o_shed", 326, 18, 62); k.put("hose", 278, 58, { s: .9 }).put("puddle", 296, 64, { w: 20, d: 9 });
    // 烤肉架、圓桌、收起來的太陽傘、樹
    k.put("bbq", 246, 46, { c: "red" }).put("table", 87, 102, { w: 34, d: 26, round: 1, c: "white" }).put("parasol", 87, 102, { y: 16, closed: 1, h: 36, c: "#3a74b8" }).put("chair", 64, 104, { ry: 80, c: "white", seat: "teal" }).put("chair", 110, 104, { ry: -80, c: "white", seat: "teal" });
    k.put("tree", 372, 20, { h: 74, r: 19 }).put("tree", -22, 60, { h: 70, r: 20 }); [10, 40, 136, 168, 252, 290, 326, 362].forEach((x, i) => k.put("bush", x, 126, { w: 27, d: 11, h: 10, c: i % 2 ? "leaf" : "leaf2" })); k.row("lantern", [18, 232], 16, { h: 28, light: { k: .7 } });
    // 右邊的圍欄、側門，門外泥地上一排往山下走的鞋印
    [[21, 42], [108, 44]].forEach(([z, w]) => k.put("fence", 399, z, { ry: 90, w, h: 30 })); [43, 86].forEach(z => k.put("pillar", 399, z, { w: 7, d: 7, h: 33, c: OUT.base })); const leaf = k.part(399, 0, 46, () => k.at(0, 0, 18.5, 90, () => FURN.fence(k, { w: 36, h: 28 }))); k.tick((t, o) => { leaf.rotation.y = Math.max(gate(t), o.gate || 0) * 82 * D; }); k.mark("v_gate", 398, 20, 64);
    if (!k.o.clip) k.put("prints", 0, 0, { c: "soil-3", pts: [[408, 50, 95], [415, 57, 95], [423, 52, 96], [431, 59, 94], [440, 54, 95], [449, 61, 95]] }); k.mark("o_prints", 427, 1, 56); [[430, 24], [462, 100], [420, 118]].forEach(([x, z], i) => k.put("bush", x, z, { w: 30, d: 14, h: 14, c: "leafD", seed: i }));
    return { night: NIGHT, nightL: NIGHTL, up: 26, edge: k.d + 30, view: 262 };
  });

  /* ================= 二樓走廊 ================= */
  // 樓梯口：從右邊走進去，往左一級一級下去
  const HOLE = [8, 64, 62, 88];
  room("landing", k => {
    const tape = (k, L, h) => { [[4, h - 8, L / 2 - 1, 14], [4, 14, L / 2 - 1, h - 8]].forEach(([, a, x, b]) => k.put("tape", 0, 0, { a: [-x, a, k.toy ? 2.4 : 1.4], b: [x, b, k.toy ? 2.4 : 1.4] })); };
    k.room({ wall: { c: "#e9c9a0", pat: "damask", pc: "#f3dcb8", dado: { h: 22, c: "#a8623c" }, base: "#7c452a", crown: "#fff6e2" }, floor: { kind: "plank", c: "#b8763f", holes: [HOLE] }, floorHoles: [HOLE], door: { c: "#a8623c" }, doors: { mroom: { x: 63, w: 28 }, horoom: { x: 153, w: 28 }, study: { c: "#7c452a", leaf: k.o.clip ? null : tape } } });
    k.zone("R", () => k.put("keypad", 52, 0, { y: 25 }));      // 書房門旁邊的密碼鎖
    k.put("rug", 190, 38, { w: 226, d: 28, c: "#a8443e", b: "#f0c874", kind: "border0", fringe: 0 });
    // 樓梯：五級，一路往下
    { const [x0, z0, x1, z1] = HOLE, n = 6, dx = (x1 - x0) / n, m = (z0 + z1) / 2, wc = k.c("#d8b184"); k.use("floorB"); k.box((x0 + x1) / 2, -44, z0 - .7, x1 - x0, 43, 1.4, sh(wc, -.12), { r: .1, seg: 1 }); k.box(x0 - .7, -44, m, 1.4, 43, z1 - z0, sh(wc, -.3), { r: .1, seg: 1 }); k.box((x0 + x1) / 2, -44, z1 + .7, x1 - x0, 42, 1.4, sh(wc, -.4), { r: .1, seg: 1 }); for (let i = 0; i < n; i++){ const x = x1 - dx * (i + .5), y = -4.6 * (i + 1); k.use("wood"); k.box(x, y - 1.6, m, dx + .8, 1.7, z1 - z0, sh(k.c("#c68a52"), -i * .07), { r: .4 }); k.use("plain"); k.box(x + .4, -44, m, dx, 42.4 + y, z1 - z0 - .4, sh(k.c("#f3dcb8"), -.12 - i * .08), { r: .1, seg: 1 }); k.box(x, y, m, dx + .6, .4, 13, sh(k.c("#a8443e"), -i * .07), { r: .1, seg: 1, mat: "rug" }); } }
    k.railing({ x0: 6, z0: 62, x1: 63, z1: 62, h: 17 }); k.mark("exit_hall", 40, 4, 76);
    // 油畫、邊桌（花瓶）、監視器、盆栽
    k.put("frame", 216, 0, { y: 36, w: 42, h: 28, m: 1.2, draw: ART2D.land }).put("table", 220, 9, { w: 42, d: 13, h: 19, c: "#a8623c" }).put("vase", 214, 8, { y: 19, h: 9, c: "#7fb6dc" }).put("books", 229, 9, { y: 19, s: .9 }); k.put("cam", 288, .4, { y: 62, turn: 42 }).put("plant", 288, 11, { kind: "snake", size: 1.1 }).put("arm", 106, 14, { c: "#3f8f94" }).put("wallLamp", 108, .4, { y: 44, light: { k: .8 } }).put("wallLamp", 262, .4, { y: 44, light: { k: .8 } });
    return { ground: (x, z) => x < HOLE[2] && z > HOLE[1] - 1 ? -Math.min(24, Math.max(0, (HOLE[2] - x) * .5)) : 0 };
  });

  /* ================= 二樓主臥 ================= */
  room("mroom", k => {
    const curt = ease(() => FX.mroomCurt), ward = ease(() => FX.ward), dr = doing(k, "drawer", 246, 80, 26);
    k.room({ wall: { c: "#d9b6dc", pat: "stripe", pc: "#e6cbe8", dado: { h: 20, c: "#f6ecf2", kind: "panel" }, base: "#ffffff", crown: "#ffffff" }, floor: { kind: "carpet", c: "#c9a5b8", c2: "#d4b4c4" }, win: [{ x: 33, y: 30, w: 32, h: 34, view: V.night, nx: 1 }] });
    k.at(33, 22, 3.4, 0, () => FURN.curtain(k, { w: 32, h: 46, c: "#b070a8", open: curt }));
    k.put("calendar", 72, 0, { y: 34, w: 17, h: 22, draw: ART2D.calendar({ m: "11 月", ring: [10] }) }); k.mark("o_diary", 72, 45, 2);
    k.put("rug", 120, 76, { w: 84, d: 34, round: 1, c: "#f3d9e2", b: "#ffffff", p: "#e8b8cc" }).put("bed", 120, 29, { w: 62, d: 56, c: "#a8623c", cover: "#8d5fb0" });
    // 兩邊的床頭櫃：燈、安眠藥
    k.put("cabinet", 164, 9, { w: 17, d: 14, h: 15, c: "#a8623c", rows: [[1, 1, "w"], [1, 1, "w"]] }).put("pills", 160, 11, { y: 15, s: .95 }); k.mark("o_pills", 160, 19, 12); k.put("glass", 165.4, 12, { y: 15, fill: "#cfeaf5", lv: .7 }); k.at(168, 15, 6.6, 0, () => { k.use("gold"); k.turn(0, 0, 0, [[0, 0], [2.4, 0], [2.4, .5], [.7, 1.2], [.6, 6], [0, 6]], "gold", { seg: 18 }); FURN.shade(k, { y: 5.4, s: .6 }); k.light(0, 10, 2, { k: .8, s: 50, a: .34 }); });
    // 衣櫃（門會開）、梳妝台（鏡子、香水、袖扣、有手機的抽屜）
    k.put("wardrobe", 198, 9.4, { w: 42, d: 17, h: 54, c: "#a8623c", open: ward });
    k.put("mirror", 247, 0, { y: 26, w: 27, h: 34, oval: 1 }); k.use("wood"); const c = k.c("#f6ecf2"); k.at(247, 0, 9, 0, () => { k.blob(0, 0, 62, 28); k.use("wood"); k.top(18.6, 52, 17, c); k.legs(48, 14, 16, sh(c, -.12)); k.box(0, 9.6, -.4, 50, 6.6, 15.4, sh(c, -.08), { r: .4 }); [-17, 17].forEach(x => k.face(x, 10.2, 7.2, 15, 5.4, c, "c")); const g = k.part(0, 10.2, 7.2, () => { k.face(0, 0, 0, 17, 5.4, c, "c"); k.use("plain"); k.box(0, .3, -6.4, 15.6, 3, 12, sh(c, -.2), { r: .3, seg: 1 }); k.at(0, 3.4, -4, 70, () => FURN.mobile(k, { c: "pink", on: 0 })); }); k.tick(t => { g.position.z = dr(t) * 9; }); });
    k.mark("o_phone2", 247, 14, 17); k.put("perfume", 229, 9, { y: 18.6, c: "pink" }).put("perfume", 234.4, 7, { y: 18.6, c: "yellow", round: 1 }).put("perfume", 239, 10, { y: 18.6, c: "sky", s: .9 }).put("cuff", 260, 12, { y: 18.6 }).put("books", 266, 6, { y: 18.6, s: .7 }); k.mark("o_cuff", 260, 20, 12).mark("v_mroom", 235, 24, 10); k.put("stool", 229, 26, { c: "pink", wood: 1, h: 10.4 });
    k.put("plant", 270, 90, { size: 1.1 }).put("arm", 28, 58, { ry: 70, c: "#e8a0b8" }).put("table", 25, 84, { w: 18, d: 18, h: 13, round: 1, c: "#f6ecf2" }).put("vase", 25, 84, { y: 13, h: 6, c: "#c98af0", s: .9 }); k.put("frame", 101, 0, { y: 44, w: 26, h: 20, draw: ART2D.flowers });
  });
  // 一顆袖扣
  FURN.cuff = k => { k.use("metal"); k.turn(0, 0, 0, [[1.3, 0], [1.4, .4], [1, .9], [0, .9]], "steel+3", { seg: 16 }); k.box(0, .9, 0, 1.1, .3, 1.1, "greyD", { r: .1, seg: 1 }); };

  /* ================= 陳浩的房間 ================= */
  const game = (g, w, h) => { ART2D.V(g, 0, 0, w, h, ["#4ab4f0", "#a8e4f8"]); ART2D.hill(g, w, h * .74, h, h * .05, w / 5, 1, "#5fc06a"); ART2D.R(g, w * .1, h * .5, w * .2, h * .08, "#e8a04a"); ART2D.R(g, w * .66, h * .4, w * .24, h * .08, "#e8a04a"); g.fillStyle = "rgba(20,26,60,.5)"; g.fillRect(0, 0, w, h); ART2D.RR(g, w * .28, h * .28, w * .44, h * .44, 1, "#2c3a6a"); ART2D.T(g, "暫停中", w / 2, h * .5, h * .17, "#ffffff"); };
  room("horoom", k => {
    k.room({ wall: { c: "#9cc8ea", base: "#4a6f94", crown: "#ffffff", dado: { h: 18, c: "#5f8fc0", kind: "paint", rail: "#ffffff" } }, floor: { kind: "carpet", c: "#7f93ad", c2: "#8fa2ba" }, win: [{ x: 134, y: 30, w: 36, h: 32, view: V.night }] });
    k.at(134, 24, 3.4, 0, () => FURN.curtain(k, { w: 36, h: 42, c: "#8d63b0", open: 0 }));
    k.put("poster", 27, 0, { y: 34, w: 22, h: 31, draw: ART2D.poster({ bg: ["#ff8a5c", "#e8476a"], t: "搖滾夜", ty: .78, draw: (g, w, h) => { ART2D.O(g, w * .5, h * .36, w * .3, "#ffd24a"); ART2D.P(g, [[w * .5, h * .14], [w * .58, h * .32], [w * .5, h * .32], [w * .56, h * .56], [w * .4, h * .36], [w * .49, h * .36]], "#2b2450"); } }) }).put("poster", 56, 0, { y: 38, w: 20, h: 25, draw: ART2D.poster({ bg: ["#3a2f7a", "#7a4ac0"], t: "星際", ty: .8, draw: (g, w, h) => { ART2D.O(g, w * .5, h * .36, w * .22, "#ffb84a"); g.strokeStyle = "#ffe6a0"; g.lineWidth = 1; g.beginPath(); g.ellipse(w * .5, h * .36, w * .36, w * .1, -.3, 0, 7); g.stroke(); } }) });
    k.put("guitar", 164, 6.4, { ry: -6 }).put("bed", 40, 29, { w: 50, d: 56, n: 1, c: "#5f8fc0", cover: "#3a62a8", messy: 1 });
    // 書桌：電腦（遊戲停在暫停）、遊戲機、插著筷子的泡麵
    k.put("desk", 216, 10, { w: 80, d: 20, c: "#c98a52" }).put("monitor", 208, 6, { y: 17.5, w: 30, h: 18, draw: game }); k.mark("v_horoom", 208, 34, 8); k.put("keyboard", 206, 15, { y: 17.5 }).put("mouse", 217, 15, { y: 17.5 }).put("console", 236, 9, { y: 17.5 }).put("gamepad", 236, 16, { y: 17.5 }); k.mark("o_console", 236, 21, 11); k.put("noodles", 186, 11, { y: 17.5, c: "red" }).put("can2", 192.4, 14, { y: 17.5 }).put("books", 249, 9, { y: 17.5 });
    k.put("office", 205, 30, { game: 1, ry: 186, c: "dark", c2: "red" }).put("bin", 263, 15, { c: "greyD", paper: 1, h: 13 }); k.mark("o_receipt", 263, 15, 17); k.put("shelf", 276, 40, { ry: -90, w: 34, d: 12, h: 46, n: 3, c: "#c98a52", fill: "books", seed: 8 });
    // 背包、懶人沙發、丟在地上的衣服、啞鈴
    k.put("backpack", 94, 56, { ry: 24, c: "green" }); k.mark("o_bag", 95, 12, 61); k.put("bean", 236, 76, { c: "#ff7a5a" }).put("rug", 160, 66, { w: 76, d: 44, round: 1, c: "#f0b83f", b: "#fff6e0", p: "#e89a3a" }).put("clothes", 76, 78, { c: "#4a5a7a", ry: 20 }).put("clothes", 157, 74, { c: "#d85a4a", ry: -30 }).put("sock", 201, 66, { ry: 40 }).put("sock", 178, 80, { ry: -60 }).put("dumbbell", 122, 44, { ry: 20 }).put("ball", 20, 74, { r: 5.4 });
    k.put("acIn", 236, 0, { y: 56, w: 34 }); ceil(k, 90, 50); ceil(k, 200, 50);
    return { poses: [{ at: [210, 92], act: "type", x: 206, z: 27, head: 180 }] };
  });
  FURN.can2 = k => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [1.3, 0], [1.5, .3], [1.5, 4], [1.2, 4.4], [0, 4.4]], k.c("#e8574a"), { seg: 18 }); };

  /* ================= 書房 ================= */
  // 落地窗：兩扇玻璃門，裡面掛紅窗簾
  function french(k, x, w, h, o){ const c = k.c(o.frame), L = w / 2; k.use("plain"); [x - L, x + L].forEach((q, i) => k.box(q + (i ? 1 : -1), 0, .4, 3, h + 2, 3.4, c, { r: k.v(1, .5) })); k.box(x, h - .4, .4, w + 5, 3, 3.6, c, { r: k.v(1, .5) }); k.box(x, 0, -2, w, .8, 6, sh(c, -.1), { r: .2, seg: 1 }); [-1, 1].forEach(s => { const m = x + s * L / 2; k.box(m, 0, -3, L - .4, 3, 1.6, c, { r: .4 }); k.box(m, h - 3, -3, L - .4, 2.6, 1.6, c, { r: .4 }); [m - L / 2 + 1, m + L / 2 - 1].forEach(q => k.box(q, 0, -3, 1.8, h - 1, 1.6, c, { r: .4 })); k.box(m, h * .42, -3, L - 2, 1.2, 1.2, c, { r: .3, seg: 1 }); k.box(m, 2, -3, L - 2, h - 4, .3, "glass", { r: 0, seg: 1, mat: "glass" }); }); k.bar(x - 2.6, h * .44, -2, 6, true, "gold"); k.pic(x, 0, -8, w + 6, h + 4, o.view, { lit: true, k: 7 }); }
  room("study", k => {
    const RS = () => TOP.RS, W = [240, 42, 56];
    k.room({ h: 78, wall: { c: "#4f8a6c", pat: "damask", pc: "#5f9c7c", dado: { h: 26, c: "#8a4a2c" }, base: "#6e3a24", crown: "#c98a52" }, holes: [[W[0] - W[1] / 2, W[0] + W[1] / 2, 0, W[2]]], floor: { kind: "plank", c: "#a8683a", c2: "#96582e" }, doors: { landing: { c: "#8a4a2c" }, terrace: { kind: "skip" } } });
    french(k, W[0], W[1], W[2], { frame: "#f7efdc", view: V.nightGarden }); k.mark("ev_window", 240, 28, 2); k.at(240, 1, 4.4, 0, () => FURN.curtain(k, { w: 46, h: 60, c: "#c8323a", open: .62 }));
    k.put("frame", 117, 0, { y: 36, w: 52, h: 33, c: "#8a4a2c", m: .6, draw: ART2D.blueprint }); k.mark("v_plan", 117, 52, 3); k.put("shelf", 42, 8, { w: 58, d: 14, h: 58, c: "#8a4a2c", seed: 3 }); [-20, -10, 0, 10, 20].forEach((x, i) => k.put("trophy", 42 + x, 8, { y: 58, h: 7 + (i % 2) * 1.6 })); k.mark("v_shelf", 42, 62, 10); k.put("rug", 164, 80, { w: 138, d: 44, c: "#b8433f", b: "#f0c874", kind: "border" });
    // 門邊的密碼鎖
    k.zone("L", () => { k.put("keypad", -29.5, 0, { y: 25 }); k.mark("v_keypad", -29.5, 31, 2.6); });
    // 書桌：螢幕背面向著我們；帳目、酒杯、酒瓶、檯燈、筆筒
    const Y = 17.5; k.put("office", 168, 11, { c: "#7c452a", arm: 0 }).put("desk", 166, 34, { w: 98, d: 25, c: "#9a5636", l: "drawers", back: 0 }); k.use("wood"); k.box(166, 2, 45.4, 60, 13, 1, "#8a4a2c", { r: .3 });
    k.put("monitor", 134, 30, { y: Y, w: 25, h: 15, ry: 192, back: 1 }).put("keyboard", 135, 40, { y: Y, c: "ivory", ry: 180 }); k.mark("v_keys", 135, 19, 41); k.put("deskLamp", 207, 28, { y: Y, c: "#3f9a6a", ry: 200, k: .9 }); k.mark("v_lamp2", 206, 28, 29); k.put("pens", 211, 38, { y: Y, s: .85, c: "dark" });
    const show = (x, z, f, on) => { const g = k.part(x, Y, z, f); k.tick(() => { g.visible = !!on(RS()); }); return g; };
    show(196, 41, () => k.at(0, 0, 0, -8, () => FURN.paper(k, { w: 11, d: 8, n: 3, draw: ART2D.doc({ bar: "#c8423a", n: 5 }) })), r => !k.using("read", 194, 110, 26)); k.mark("ev_ledger", 196, 19, 42);
    show(176, 41, () => FURN.glass(k, { fill: "#d8923a", lv: .5 }), r => !r); const cup = [show(166, 31, () => FURN.glass(k, { fill: "#d8923a", lv: .5 }), r => !!r && !r.glassHand && r.glass === "full"), show(166, 31, () => FURN.glass(k, {}), r => !!r && !r.glassHand && r.glass !== "full")]; let slid = 0, was = 0; k.tick(t => { const r = RS(), dt = Math.min(.1, Math.max(0, t - was)); was = t; slid = !r || !r.pushed ? 0 : t < 1 || r.slumpChen ? 1 : Math.min(1, slid + dt * 3); cup.forEach(g => g.position.set(10 * slid, 0, 10 * slid)); }); show(185, 39, () => FURN.bottle(k, { c: "#a8581e", label: "cream", h: 12 }), r => !r || !r.bottleHand); show(198, 31, () => { FURN.bucket(k, { y: 1, c: "steel", r: 4.4, h: 8, ice: 1, m: "metal" }); }, r => !!r && !!r.bucket); k.mark("ev_glass", 181, 23, 42);
    // 白布蓋著的人（伏在桌上）；真相動畫裡換成真的人
    const hr = { toy: 9.4, paper: 9, film: 6.4, comic: 7, block: 8.4 }[k.id], cloth = k.part(168, 0, 17, () => FURN.drape(k, { w: 46, d: 40, base: (x, z) => z > 4.5 ? Y : Math.max(3, Y - (4.5 - z) * 2.4), up: [[0, Y + hr * 1.5, 9, hr, hr * .95], [0, 25.6, 0, 14, 7], [0, 24, -8, 11, 9], [-13, 21.4, 9, 4.4, 7], [13, 21.4, 9, 4.4, 7]] })); k.tick(() => { cloth.visible = !RS(); });
    // 號碼牌、地毯上的水漬
    const marks = [[164, Y, 43, 1], [176, 1, 79, 2], [303, 0, 32, 3]].map(([x, y, z, n]) => k.part(x, y, z, () => FURN.marker(k, { n }))); k.tick(() => marks.forEach(g => { g.visible = !RS(); })); const stain = k.part(160, 1.1, 73, () => FURN.puddle(k, { w: 23, d: 9, c: "#7a2430", mat: "plain" }), { cast: false }); k.tick(() => { stain.visible = !RS() || !!RS().stain; }); k.mark("v_rug", 160, 1.4, 73);
    // 印表機，旁邊那張紙
    k.put("cabinet", 283, 12, { w: 38, d: 22, h: 17, c: "#9a5636", rows: [[1, 2, "d"]] }).put("printer", 279, 10, { y: 17, paper: 0 }); k.mark("ev_printer", 279, 28, 14); const note = k.part(293, 17, 19, () => k.at(0, 0, 0, -12, () => FURN.paper(k, { w: 7.4, d: 9, draw: (g, w, h) => { ART2D.R(g, 0, 0, w, h, "#fffdf4"); ART2D.R(g, w * .12, h * .2, w * .7, .5, "#4a5068"); ART2D.R(g, w * .12, h * .32, w * .5, .5, "#4a5068"); } }))); k.tick(() => { note.visible = !k.using("read", 282, 104, 24) && (!RS() || !!RS().note); }); k.mark("ev_note", 293, 18, 20);
    k.put("arm", 40, 88, { ry: 60, c: "#a8443e" }).put("plant", 24, 104, { size: 1 }); ceil(k, 110, 60); ceil(k, 220, 60);
    // 真相動畫：坐在書桌後面的人、伏在桌上的那個人
    return { poses: [{ at: [168, 86], x: 168, z: 13, up: 3, head: 0, as: "sit" }, { at: [168, 76], x: 168, z: 15, up: k.film || k.comic ? 2 : 5, head: 0 }, { at: [138, 72], x: 151, z: 8, head: -50 }], swap: { cup: "tumbler" }, people: () => { const s = RS() && RS().slump; return s ? [{ id: "chen", L: s, x: 168, y: k.wall + 12, act: "slump", u: 99, dir: "down" }] : []; } };
  });

  // 真相動畫的近鏡：鏡頭靠近書桌，他坐在桌子後面
  if (TOP.replay) TOP.replay.side3 = { view: { x: 173, y: 92, w: 92, pitch: 22, up: 24 }, seat: () => ({ x: 168, y: 76, dir: "down" }) };

  /* ================= 二樓露台 ================= */
  room("terrace", k => {
    k.outdoor({ z0: 0, far: ART2D.far({ moon: [.78, .16], hills: [[.44, 5, 50, "#4a5aa6"], [.56, 6, 34, "#30437c"]], town: .4 }), fz: -20, fy: -58, fh: 150 });
    facade(k, { a: -60, b: 240, h: 90, open: [[99, 141, 0, 54]] }); k.use("plain"); k.box(241, 0, -4, 4, 90, 9, k.c(OUT.trim), { r: .8 }); french(k, 120, 42, 54, { frame: "#fff8e8", view: V.lit("#c8323a") }); k.light(120, 30, 8, { k: .55, s: 70, a: .24, c: "#ffd08a" });
    // 木地台；欄杆外面是樓下的花園
    k.floor({ kind: "deck", c: "#c08a56", x0: -60, x1: 253, z0: 0, z1: 78, slab: 0 }); k.use("wood"); k.box(96, -5, 79, 316, 5, 3, "#8a5a36", { r: .5 }); k.box(253.6, -5, 39, 3, 5, 80, "#8a5a36", { r: .5 });
    k.floor({ kind: "grass", c: "#4a8a50", x0: -120, x1: 420, z0: -20, z1: 210, y: -58, slab: 0 }); [[30, 118, 40], [96, 128, 34], [170, 120, 42], [236, 126, 36], [300, 96, 44], [296, 30, 40], [340, 60, 38]].forEach(([x, z, h], i) => k.at(x, -58, z, 0, () => FURN.tree(k, { h: h + 6, r: 17, seed: i + 3 })));
    const rail = { h: 21, step: 6.2, c: "white", hand: "white", m: "metal", hm: "metal" }; k.railing({ x0: -60, z0: 76, x1: 252, z1: 76, ...rail }); k.railing({ x0: 252, z0: 2, x1: 252, z1: 76, ...rail }); k.mark("v_rail", 252, 23, 42);
    k.put("vine", 0, 0, { pts: [[176, -30, 79], [182, -8, 78.6], [192, 8, 78.4], [208, 18, 77.6], [226, 21, 77], [240, 20, 77]], r: 1.1, gap: 2.2 }).put("vine", 0, 0, { pts: [[204, -30, 79], [206, -4, 78.6], [214, 12, 78.2], [212, 22, 77]], r: .8, seed: 5 });
    // 盆栽、澆花壺、泥巴鞋印和號碼牌
    k.put("plant", 24, 11, { kind: "bloom", size: 1, f: ["#ff7a98", "#fffaf0", "#ff7a98"] }).put("plant", 46, 11, { kind: "bloom", size: 1.05, pot: "blue", f: ["#c98af0", "#e0b0ff", "#c98af0"], seed: 5 }).put("plant", 68, 11, { size: 1 }).put("can", 87, 12, { c: "sky" }); k.mark("v_tpot", 57, 9, 22); k.put("prints", 0, 0, { c: "soil-3", h: .16, pts: [[116, 17, 172], [124, 27, 176]] }).put("marker", 136, 18, { n: 4 });
    // 戶外桌椅、冷氣室外機
    k.put("table", 166, 42, { w: 32, d: 24, round: 1, c: "teal" }).put("chair", 143, 44, { ry: 84, c: "teal", seat: "ivory" }).put("chair", 189, 44, { ry: -84, c: "teal", seat: "ivory" }).put("cup", 164, 42, { y: 17, c: "red" }).put("ashtray", 172, 40, { y: 17 }).put("acOut", 196, 7).put("acOut", 224, 7).put("wallLamp", 84, .4, { y: 38, light: { k: .5, s: 46, a: .26 } });
    return { night: NIGHT, nightL: NIGHTL, edge: k.d - 14, up: 18 };
  });

  /* ================= 證物近照（寫法見 style3d/close3.js）：紙上的字跟證物說明一樣，不多寫別的 ================= */
  if (typeof CLOSE3 !== "undefined"){
    const { page, chat, sheet, phone, pen, scale, hand, ring, stamp } = CLOSE3, marker = (k, n, x, z, ry) => k.put("marker", x, z, { n, s: 2.1, ry });
    const NEAR = {
      // 遺書：電腦列印的一行字，下面一片空白
      ev_note: { top: "wood", w: 78, y: -1, draw(k){ sheet(k, -3, 0, -4, 33, 46, page({ more(g, w, h){ ART2D.T(g, "我好累，對不起美玲。", w * .11, h * .2, w * .077, CLOSE3.INK, { a: "left", b: 700 }); } })); scale(k, 25, 14, -4, 10); marker(k, 3, 26, -11, -10); pen(k, -30, -9, -106, "#33415e"); } },
      // 公司帳目：紅筆圈起來的數字，旁邊手寫四個字
      ev_ledger: { top: "desk", w: 82, y: 0, draw(k){ sheet(k, -4, 0, 3, 36, 47, page({ org: "內部資料", title: "公司帳目核對表", table: { cols: [["日期", 1], ["經手人", 1.2], ["短少金額", 1.7, "r"]], rows: [["08/05", "周曉晴", "820,000"], ["08/23", "周曉晴", "450,000"], ["09/11", "周曉晴", "980,000"], ["10/02", "周曉晴", "750,000"], ["10/18", "周曉晴", "800,000"]] },
          more(g, w, h, y){ ART2D.T(g, "合計短少", w * .4, y + h * .06, w * .058, CLOSE3.INK, { b: 800 }); ART2D.T(g, "3,800,000", w * .72, y + h * .06, w * .07, CLOSE3.INK, { b: 900 }); ring(g, w * .72, y + h * .06, w * .21, h * .038); hand(g, "明天報警", w * .6, y + h * .165, w * .125, { r: -5 }); } }), { under: 2 });
        pen(k, 20, 12, 38, "red", { y: .6 }); k.put("pens", 35, -17, { s: 3.2, c: "teal" }).put("folder", -46, -2, { s: 3.6, ry: 8, tag: 0 }); } },
      // 化學品領用紀錄
      ev_lab: { top: "light", w: 84, y: 1, draw(k){ k.at(-1, .2, 0, -3, () => { k.use("plain"); k.box(0, 0, 0, 52, .6, 53, "#e3bf7c", { r: .2, seg: 1 }); k.box(-13, .1, -27.2, 17, .5, 4, "#e3bf7c", { r: .3, seg: 1 }); }); sheet(k, -1, 1, -3, 47, 46, page({ org: "大學實驗室", title: "化學品領用紀錄", table: { rh: 3.6, cols: [["日期", 1], ["領用人", 1.2], ["品名", 1.5], ["數量", 1], ["狀態", 1.2]], rows: [["~", "~", "~", "~", "已歸還"], ["~", "~", "~", "~", "已歸還"], ["11/03", "陳浩", "氰化鉀", "5 克", "未歸還"], ["", "", "", "", ""], ["", "", "", "", ""]], hot: 2 },
          more(g, w, h, y){ stamp(g, w * .8, y + h * .15, w * .105, ["實驗室", "管理章"]); ART2D.T(g, "管理員簽名", w * .09, y + h * .12, w * .04, "#6b7690", { a: "left", b: 600 }); ART2D.R(g, w * .28, y + h * .145, w * .28, .16, "#8a94a8"); } }), { y: .9 });
        pen(k, 34, 15, 78, "blue"); marker(k, 7, -35, -13, 12); } },
      // 手機訊息：還原出來的兩則
      ev_phone: { top: "mat", w: 78, y: -1, pitch: 66, draw(k){ phone(k, 0, 1, -5, chat({ name: "周曉晴", day: "11月9日", msgs: [{ me: 1, t: "22:20", s: "好了。", note: "已還原" }, { t: "22:22", s: ["我先假裝離開，", "十一點後門。"], note: "已還原" }] }), { w: 25 }); scale(k, -27, 9, 85, 10); marker(k, 6, 26, -11, -12); k.use("plain"); k.at(28, .5, 13, 6, () => { k.box(0, 0, 0, 17, .5, 11, "white", { r: .2, seg: 1 }); k.pic(0, .58, 0, 16.4, 10.4, (g, w, h) => { ART2D.R(g, 0, 0, w, h, "#ffffff"); ART2D.R(g, 0, 0, w, h * .3, "#d8483e"); ART2D.T(g, "證　物", w / 2, h * .16, h * .19, "#ffffff", { b: 900 }); ART2D.T(g, "陳浩的手機", w / 2, h * .5, h * .16, CLOSE3.INK); CLOSE3.bar(g, w * .14, h * .74, w * .72); CLOSE3.bar(g, w * .14, h * .87, w * .5); }, { lay: 1, k: 16 }); }); } }
    };
    const picOf = (id, o) => { const it = [...EP1.cctv, ...EP1.evidence].find(i => i.id === id); if (it) it.sceneOpt = { ...(it.sceneOpt || {}), ...o }; };
    for (const id in NEAR){ CLOSE3.add("villa:" + id, NEAR[id]); picOf(id, { close: "villa:" + id }); }
    // 拍現場的證物：同一間書房，鏡頭各自對著那件東西
    picOf("ev_glass", { cam3: { x: 187, y: 121, w: 74, pitch: 30, up: 21 } }); picOf("ev_printer", { cam3: { x: 283, y: 94, w: 84, pitch: 26, up: 20 } }); picOf("ev_window", { cam3: { x: 240, y: 84, w: 122, pitch: 14, up: 30 } });
  }

  /* ================= 監視器片段：每支鏡頭拍哪一間房、站在哪裡（寫法見 style3d/clip3.js） ================= */
  const beat = q => q.A.beats.indexOf(q.beat), near01 = (d, a, b) => K.clamp((b - d) / (b - a), 0, 1);
  const CLIPS = {
    // 廚房走廊：右邊是通往飯廳、廚房的門，裡面是上二樓的樓梯
    vcorridor: { room: "hall", view: { x: 312, y: 128, w: 214, pitch: 32, up: 30, yaw: -24 }, gone: x => x > 390, head: (id, p, q) => beat(q) === 2 ? -22 : undefined,      // 看鏡頭那一段：面向鏡頭
      pts: { "21,72": [400, 148], "37,68": [337, 130], "73,20": [337, 68, 52], "104,92": [292, 157] } },
    // 大門：車子沿著車道開出去，鐵門再關上
    vgate: { room: "yard", pts: {}, view: { x: 100, y: 120, w: 226, pitch: 30, up: 18 }, opt: q => ({ gate: K.clamp(1 - (q.sec - ((q.so || {}).openUntil ?? 0)) / .9, 0, 1) }), car: x => ({ x: 170 - (x - 76) * 1.8, z: 49, ry: 180 }) },
    // 後門：樓梯在左邊那扇門外面。開門、等人出去、鎖門都看得到
    vback: { room: "backdoor", view: { x: 104, y: 100, w: 196, pitch: 32, up: 18 }, gone: x => x < -4,
      pts: { "43,22": [-70, 108], "7,70": [-6, 108], "60,84": [58, 104], "96,72": [105, 48], "96,70": [105, 48], "98,76": [103, 82], "116,74": [128, 80], "-12,92": [-24, 108] },
      door: (to, near, q) => to === "garden" ? [undefined, undefined, undefined, 1, 1, 0, 0][beat(q)] : undefined },
    // 二樓書房門口：輸入密碼、用鑰匙，門才會開
    vstudyhall: { room: "landing", view: { x: 262, y: 88, w: 168, pitch: 27, up: 20, yaw: -38 }, gone: x => x > 324, head: (id, p, q) => beat(q) === 1 ? -14 : undefined,      // 拿下口罩那一段面向鏡頭
      pts: { "-12,92": [92, 112], "97,76": [297, 98], "97,70": [336, 96], "97,72": [336, 96] },
      door: (to, near, q) => to === "study" ? [0, 0, q.k > .7, 1, undefined, 0, q.k > .6, 1][beat(q)] : undefined },
    // 後花園：左邊是屋子，右邊是側門
    vgarden: { room: "garden", view: { x: 304, y: 140, w: 236, pitch: 30, up: 18 }, gone: x => x > 446,
      pts: { "77,72": [150, 160], "108,96": [276, 166], "112,96": [286, 166], "121,96": [300, 166], "124,96": [304, 166], "165,72": [448, 142] },
      opt: q => ({ gate: q.at("kevin") ? near01(Math.abs(q.at("kevin")[0] - 400), 24, 52) : 0 }) }
  };
  if (typeof CLIP3 !== "undefined") for (const id in CLIPS) CLIP3.stage("villa:" + id, CLIPS[id]);
})();
