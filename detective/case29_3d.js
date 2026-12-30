/* =========================================================
   第 29 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case29_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 直播室的長桌轉了一個方向：小莓坐在桌子後面、背對著牆（燈牌、吸音棉），觀眾看到的畫面就是攝影機那個角度
   - 樓梯間的樓梯往右上走八級到二樓平台，前面留一條走道通往樓梯下面的儲藏室；鐵門在左邊的牆上
   - 「每日便利」照以前幾集的招牌（橘色底、綠色線）；公車靠右走，車門朝騎樓
   - 保溫杯、環形燈、燈牌、公車、救護車、轉播車、公車亭、周邊層架、螢幕牆在 style3d/live3.js
   ========================================================= */
(() => {
  const EP29 = typeof CASES !== "undefined" && CASES.find(c => c.id === "onair");
  if (!EP29 || !EP29.world || !EP29.world.apt || !EP29.world.apt.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad, berry, idol } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, scrib, cut, Y1, sitz, cast, opened, pale, frameway, around, rig, pinned, sticky } = NOTE3, room = NOTE3.room("onair"), got = NOTE3.got;
  const lookOf = id => EP29.suspects.find(q => q.id === id).look, W = EP29.looks, actor = NOTE3.actor(W), flat = { r: 0, seg: 1 }, asked = id => typeof C29T !== "undefined" && !!C29T && C29T.has(id);
  const PINK = { toy: "=#ff9dbb", paper: "=#f4a6bb", comic: "=#ff9fbd", _: "=#f08cab" }, ROSE = { toy: "=#ee6d96", paper: "=#e47c9b", comic: "=#ee6f98", _: "=#dc5f88" }, WHITE = "=#fbfaf5";
  // 晚上開著燈的屋子
  const LIT = { night: () => true, nightL: { key: "#ffeccb", k: .86, sky: "#fff0de", land: "#bd9484", h: .84, env: .6 } };
  // 下雨的夜街（鐵門外面、窗外）：對面的店、路燈、濕的路面
  const STREET = dry => (g, w, h) => { grad(g, 0, 0, w, h * .72, ["#1a2140", "#39406a"]); [[0, .3, .2, "#2a3052"], [.2, .42, .18, "#343b60"], [.38, .26, .2, "#262c4c"], [.58, .4, .22, "#30375c"], [.8, .3, .2, "#282e50"]].forEach(([x, y, a, c], i) => { R(g, w * x, h * y, w * a, h * (.74 - y), c); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) if ((r * 3 + q + i * 2) % 4 === 0) R(g, w * (x + a * (.16 + q * .28)), h * (y + .05 + r * .08), w * a * .16, h * .045, "#ffd98a"); }); R(g, 0, h * .6, w, h * .15, "#3b3558"); [[.06, "#ffb95e"], [.34, "#8fe0ff"], [.66, "#ff9fc0"]].forEach(([x, c]) => { RR(g, w * x, h * .6, w * .22, h * .05, h * .01, c); R(g, w * (x + .02), h * .665, w * .18, h * .075, "#ffe9b8"); }); grad(g, 0, h * .75, w, h * .25, ["#2a2f4c", "#3c4468"]); [[.17, "#ffb95e"], [.45, "#8fe0ff"], [.77, "#ff9fc0"]].forEach(([x, c]) => { g.globalAlpha = .3; RR(g, w * (x - .07), h * .77, w * .14, h * .2, h * .02, c); g.globalAlpha = 1; }); if (!dry){ g.globalAlpha = .4; for (let i = 0; i < 46; i++){ const x = (i * 37 % 100) / 100 * w, y = (i * 53 % 90) / 100 * h; L(g, [[x, y], [x - w * .012, y + h * .07]], "#dbe8ff", h * .005); } g.globalAlpha = 1; } };
  const rainy = () => !got("e29_rain");
  // 會看人的顏色：電視、招牌
  const carton = (k, x, z, ry, o, t, tc) => k.at(x, o.y || 0, z, ry, () => { const { w = 18, d = 14, h = 12 } = o; F.carton(k, { w, d, h }); if (t) k.pic(0, h * .3, d / 2 + .16, w * .72, h * .44, LINES("#fffdf6", [[t, 1, tc || "#3a4f8a"]]), { k: 14 }); });

  /* =========================================================
     文心街 27 號：樓梯間（信箱、樓梯、二樓平台、樓梯下面的儲藏室）
     ========================================================= */
  const RISE = 4.5, STAIR = { x0: 96, x1: 176, z: 44, H: 36 }, stairY = x => x >= STAIR.x1 ? STAIR.H : x > STAIR.x0 ? RISE * Math.min(8, Math.floor((x - STAIR.x0) / 10) + 1) : 0;
  const onStair = (x, z) => z < STAIR.z + .3 && x > STAIR.x0 ? stairY(x) : 0;
  const stairwell = (k, o) => {
    const { C, ring } = o || {}, WL = C3("#efe6cf", "#ece4d0", "#dcd3bb", "#f6ebcd"), GR = C3("#93bba2", "#9bbfa7", "#7da08a", "#a9caa6"), TZ = C3("#cdc6b8", "#cfc9bc", "#b8b1a2", "#dad1bb"), ST = C3("#b3b7b8", "#b6babb", "#9a9f9f", "#c0c2ba"), EDGE = "=#6f6a60", RAIL = { toy: "=#b06a44", paper: "=#b07352", comic: "=#b86c44", _: "=#8a4f34" }, POST = { toy: "=#6d7884", _: "=#4e5862" }, { x0, x1, z: dz, H } = STAIR;
    k.room({ h: 104, ...(C ? { right: 0 } : {}), wall: { c: WL, dado: { h: 22, c: GR, kind: "paint", rail: sh(k.c(GR), -.14) }, base: "#7f8a7e", crown: "#fffaf0" }, floor: { kind: "terrazzo", c: TZ }, lip: GR, holes: [[196, 222, H, H + 44]], doors: { living: { kind: "skip" } }, ways: [{ side: "L", at: [50, 80], H: 45, kind: "hole" }] });
    // 二樓：平台、她家的門（貼著一張草莓的小卡片）、門牌、牆上那一段綠色的油漆
    k.use("stone"); k.box((x1 + k.w) / 2, 0, dz / 2, k.w - x1, H, dz, ST, flat); k.box(x1 + (k.w - x1) / 2, H - .2, dz - .8, k.w - x1, .9, 2, EDGE, flat);
    k.use("wall"); k.box((x1 + 193) / 2, H, .5, 193 - x1, 22, 1, GR, flat); k.box((225 + k.w) / 2, H, .5, k.w - 225, 22, 1, GR, flat); k.plate(0, 0, .1, [[x0 - 1, 20], [x0 - 1, RISE], [x1, H + 1], [x1, H + 22]], .8, GR, { bev: 0 }); if (!C) k.zone("R", () => k.box(dz / 2, H, .5, dz, 22, 1, GR, flat));
    k.at(0, H, 0, 0, () => k.doorway(196, 222, 43, { kind: "metal", c: C3("#a8704c", "#a87857", "#85553a"), frame: C3("#7a4f38", "#805842", "#5e3d2b"), beyond: "#ffeccb", deep: 14, hinge: "l", leaf: (e, a, b) => { e.use("paper"); e.pic(0, b * .56, .3, 7, 8.4, cut((g, w, h) => { RR(g, 0, 0, w, h, w * .12, "#fff4f7"); berry(g, w / 2, h * .52, w * .32); }), { cut: 1, k: 14 }); } }, "living"));
    k.at(229, H + 22, .2, 0, () => { F.cardlock(k, { side: -.01 }); }); k.use("plain"); k.box(185, 61, .6, 13, 8.4, 1, "=#2f6aa8", { r: 1 }); k.pic(185, 61.8, 1.16, 11.8, 6.8, (g, w, h) => { R(g, 0, 0, w, h, "#2f6aa8"); T(g, "2F", w / 2, h * .56, h * .9, "#ffffff", { b: 900 }); }, { k: 12 });
    // 八級樓梯：磨石子的踏面，深色的止滑條；正面是一面斜斜的牆
    for (let i = 0; i < 8; i++){ const x = x0 + i * 10, y = RISE * (i + 1); k.use("stone"); k.box(x + 5, 0, dz / 2, 10, y, dz, sh(k.c(ST), i % 2 ? .05 : 0), flat); k.box(x + .9, y - .5, dz / 2, 1.8, .9, dz, EDGE, flat); } k.use("wall"); const pts = [[x0, 0], [k.w, 0], [k.w, H - .6]]; for (let i = 7; i >= 0; i--) pts.push([x0 + i * 10 + (i === 7 ? 10 : 10), RISE * (i + 1) - .5], [x0 + i * 10, RISE * (i + 1) - .5]); k.plate(0, 0, dz, pts, .7, WL, { bev: 0 });
    // 扶手
    const z = dz - 1.6; k.use("metal"); for (let i = 0; i < 8; i++) k.rod([x0 + 3 + i * 10, RISE * (i + 1) - .4, z], [x0 + 3 + i * 10, RISE * (i + 1) + 13.4, z], .5, POST); for (let x = x1 + 6; x < k.w - 2; x += 10) k.rod([x, H, z], [x, H + 14, z], .5, POST); k.rod([x1, H + 5, z], [k.w, H + 5, z], .4, POST); k.use("wood"); k.rod([x0 + 1, RISE + 14, z], [x1 + 2, H + 15, z], k.v(1.1, .9), RAIL); k.rod([x1 + 2, H + 15, z], [k.w, H + 15, z], k.v(1.1, .9), RAIL); k.use("metal"); k.rod([x0 + 1, 0, z], [x0 + 1, RISE + 14.6, z], 1.1, POST);
    // 門邊地上一圈快要乾掉的水痕，中間一個圓點
    if (ring !== 0){ k.use("noline"); k.pic(230, H + .16, 9, 15, 11, cut((g, w, h) => { g.strokeStyle = "rgba(70,104,140,.75)"; g.lineWidth = h * .13; g.beginPath(); g.ellipse(w / 2, h / 2, w * .4, h * .38, 0, 0, 7); g.stroke(); g.fillStyle = "rgba(96,132,168,.35)"; g.beginPath(); g.ellipse(w / 2, h / 2, w * .36, h * .34, 0, 0, 7); g.fill(); O(g, w / 2, h / 2, h * .1, "rgba(48,76,108,.9)"); }), { cut: 1, lay: 1, k: 10 }); }
    // 樓梯下面的儲藏室：一扇小門、掛鎖，門口兩個積了灰的紙箱
    k.at(0, 0, dz + .8, 0, () => { k.use("paint"); k.box(194, 0, .1, 24, 30, 1.2, C3("#7d6a4e", "#836f56", "#5f5039"), { r: .4, seg: 1 }); k.use("wood"); k.box(194, .6, .8, 20.6, 27.6, 1.2, C3("#c9a873", "#c8aa7c", "#a5875a"), { r: .4, seg: 1 }); [[3, 11], [16, 9]].forEach(([y, h]) => k.box(194, y, 1.3, 15, h, .8, C3("#d8b884", "#d6ba8c", "#b39569"), { r: .4, seg: 1 })); k.use("metal"); k.box(202, 13.6, 2, 3, 2, 1, "steel", { r: .3, seg: 1 }); k.box(202, 10.4, 2.3, 3, 3.4, 1.4, "=#e0b040", { r: .5, seg: 1 }); }); label3(k, 194, 23.2, dz + 3, 11, 3.2, "儲藏室");
    const DUST = C3("#cbb79a", "#cbb99f", "#a89678"); [[221, 53, 6, 20, 13, 13], [223, 53, -8, 15, 11, 9]].forEach(([x, zz, ry, w, d, h], i) => k.at(x, i ? 13.2 : 0, zz, ry, () => { k.use("paper"); if (!i) k.blob(0, 0, w + 5, d + 5); k.box(0, 0, 0, w, h, d, DUST, { r: .4, seg: 1 }); k.box(0, h - .5, 0, w + .2, .7, 2.4, sh(k.c(DUST), -.14), { r: .1, seg: 1 }); k.box(0, h, 0, w - .4, .25, d - .4, "=#dcd6ca", { r: .1, seg: 1 }); }));
    // 一樓：六個沒有鎖的信箱（2 樓前面那一格塞著傳單）、公告欄、電表、消防栓的紅箱子、日光燈
    k.put("mailboxes", 34, 0, { y: 23, cols: 3, rows: 2, u: 12.4, v: 11.4, c: C3("#a9b8c6", "#aebbc7", "#8f9eac"), full: [[1, "=#ffd23a"]], tag: n => ["4F前", "2F前", "3F前", "4F後", "2F後", "3F後"][n] }); k.use("paper"); k.tilt(35.6, 41, 4.4, 0, 14, 8, () => { k.box(0, 0, 0, 6, 7.4, .3, "=#e8453a", { r: .1, seg: 1 }); k.pic(0, 1, .2, 5.4, 5.4, (g, w, h) => { R(g, 0, 0, w, h, "#e8453a"); O(g, w / 2, h * .55, h * .34, "#ffd23a"); [[.38, .46], [.6, .5], [.5, .7]].forEach(([a, b]) => O(g, w * a, h * b, h * .07, "#c0281e")); }, { k: 14 }); });
    k.pic(73, 27, .8, 22, 17, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); R(g, 0, 0, w, h * .24, "#2f8a74"); T(g, "住戶公告", w / 2, h * .135, h * .17, "#ffffff", { b: 900 }); scrib(g, w * .08, h * .36, w * .8, 4, h * .15, "#9aa4ae"); }, { k: 12 }); k.put("wattmeters", 68, 0, { y: 52, n: 4, u: 9 }); k.put("extinguisher", 88, 5, {}); 
    // 走道盡頭：一台腳踏車
    if (!C) k.at(236, 0, 74, 176, () => F.citybike ? F.rustbike(k, { c: C3("#6fa8c8", "#7aaac6", "#4f86a6") }) : 0);
    // 鐵門：鎖舌壞了，開著一條縫；外面是下雨的街
    k.pic(-20, -8, 65, 84, 74, STREET(!rainy()), { ry: 90, lit: 1, k: 5 }); k.at(0, 0, 65, 90, () => F.irongate(k, { w: 27, h: 42, ajar: o && o.gate !== undefined ? o.gate : 22, inside: 1 })); k.use("rough"); k.put("puddle", 14, 66, { w: 20, d: 11, mat: "gloss", c: "=#a7bcc2" }); k.use("fabric"); k.box(24, 0, 66, 15, .7, 21, C3("#7c8a80", "#83907f", "#5f6c64"), { r: .4, seg: 1 });
    ceil(k, 52, 40, .8, "#f4fbee"); k.light(52, 84, 40, { c: "#f4ffe6", k: .5, s: 80, a: .12 }); k.light(212, 92, 22, { c: "#ffe6b8", k: .5, s: 60, a: .14 });
  };
  const label3 = (k, x, y, z, w, h, t, c, tc) => k.pic(x, y, z, w, h, (g, a, b) => { R(g, 0, 0, a, b, c || "#fffdf4"); T(g, t, a / 2, b * .54, Math.min(b * .8, a * .92 / [...t].length), tc || "#2b3350", { b: 900 }); }, { k: 16 });
  const cocoIn = () => got("e29_coco");
  room("apt", "stairs", (k, ph) => {
    const C = k.o.clip; stairwell(k, { C });
    k.mark("o29_drip", 230, 43, 9); k.mark("o29_mailbox", 34, 35, 6); k.mark("o29_gate", 4, 27, 64); k.mark("d29_store", 194, 19, 48);
    // 可可的行李箱（她回來以後）：第一段立在旁邊，後來她就坐在上面
    if (!C && (ph || cocoIn())) ph ? k.at(58, 0, 45, 0, () => { k.blob(0, 0, 24, 15); k.use("plain"); const c = C3("#cba3da", "#c8a8d4", "#a986ba"); k.box(0, .8, 0, 22, 8.6, 14, c, { r: k.v(2, 1.4) }); [-6, 0, 6].forEach(x => k.box(x, 1.4, 7, 1, 7.4, .5, sh(k.c(c), .14), { r: .2, seg: 1 })); S2.forEach(s => k.ball(-11, 1.6 + (s + 1) * 3, s * 4.4, 1, 1, 1, "black", { a: 10, b: 6 })); }) : k.put("suitcase", 56, 24, { c: C3("#cba3da", "#c8a8d4", "#a986ba"), ry: 14 });
    return { ...LIT, ground: onStair, stand: { d29_store: [194, 118], o29_gate: [38, 126] },
      poses: C ? [] : [{ at: [140, 102], x: 139, z: 24, up: k.v(13.4, 12.4), act: "sitText", head: -52 }, { at: [70, 84], x: 74, z: 27, head: -24 }, { at: [58, 102], x: 58, z: 46, up: k.v(.2, -.4), act: "sit", head: 26 }, { at: [30, 82], x: 27, z: 25, head: -30 }, { at: [86, 116], x: 95, z: 62, head: -34 }] };
  }, () => cocoIn() + "" + rainy());

  /* =========================================================
     客廳和玄關：玄關的門（電子鎖）、傘桶、鞋櫃、浴室、流理台、沙發、直播室的門
     ========================================================= */
  const FLATW = C3("#fdeaea", "#f8e8e8", "#f0d9db", "#ffeedd"), PLANK = C3("#e6b98c", "#e3b893", "#cba278", "#edc090"), TRIM = C3("#d59aac", "#d2a0ae", "#b5798c", "#dda0b0");
  room("apt", "living", (k, ph) => {
    k.room({ h: 66, wall: { c: FLATW, base: TRIM, crown: "#ffffff" }, floor: { kind: "plank", c: PLANK }, lip: TRIM, ways: [{ side: "T", at: [104, 128], H: 45, kind: "hole" }],
      doors: { stairs: { kind: "metal", c: C3("#a8704c", "#a87857", "#85553a"), frame: C3("#7a4f38", "#805842", "#5e3d2b"), beyond: "#e8efd8", hinge: "r", knob: 0, leaf: (e, a, b) => { e.at(-a / 2 + 4, b * .52, .1, 0, () => F.cardlock(e, { side: 1 })); } },
        studio: { on: "T", kind: "panel", c: C3("#fff6f8", "#faf0f2", "#f3e2e8"), frame: TRIM, hinge: "l", beyond: "#f3d9ea", leaf: (e, a, b) => { e.use("plain"); e.box(0, b * .62, .5, 15, 5.6, .8, ROSE, { r: 1.2 }); e.pic(0, b * .62 + .5, .96, 14, 4.6, (g, w, h) => { R(g, 0, 0, w, h, "#e2658c"); berry(g, w * .16, h * .5, h * .27); T(g, "直播室", w * .62, h * .56, h * .72, "#ffffff", { b: 900 }); }, { k: 14 }); } } } });
    k.mark("doc29_lock", 21, 30, 3);
    // 玄關：踏墊、傘桶（一把乾的透明長傘）、鞋櫃上綁著緞帶的伴手禮、牆上的獎牌
    NOTE3.doormat(k, 30, 12, 26, 13, C3("#b98a9a", "#bb91a0", "#956a7a")); k.put("slippers", 50, 24, { c: "#ff9dbb", ry: 160 }); k.at(60, 0, 7, 0, () => { k.blob(0, 0, 15, 14); k.use("metal"); k.turn(0, 0, 0, [[0, 0], [4.4, 0], [5, 15], [5.4, 15.6], [4.6, 15.6], [4.2, 1], [0, 1]], "steel", { seg: 24, round: 1 }); k.tilt(.6, 1.6, .4, 0, -5, -7, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [.5, 3], [1.9, 20], [.9, 23], [0, 23.4]], "=#dcecf6", { seg: 12, round: 1, mat: "gloss" }); k.rod([0, 22, 0], [0, 27, 0], .5, "=#eef6fb"); k.tube([[0, 26.6, 0], [0, 29.6, 0], [1.8, 31, 0], [3.4, 29.4, 0], [3.2, 28, 0]], .7, "=#eef6fb"); }); }); k.mark("o29_umbrella", 61, 22, 12);
    k.put("cabinet", 87, 6, { w: 30, d: 11, h: 17, c: "#fff6f0", rows: [[1, 3, "d"]], top: 1 }); k.at(86, 17, 6, -4, () => F.applebox(k, {})); k.mark("o29_gift", 86, 27, 9); k.put("silverplaque", 87, 0, { y: 36, s: .92 }); k.mark("d29_plaque", 87, 52, 4);
    // 浴室：洗手台、打開的粉餅；門框上面一台轉個不停的抽風機
    frameway(k, 104, 128, 45, "#ffffff"); k.use("tile"); const BT = C3("#cfe6ea", "#d3e6e8", "#b8d4da", "#d8ecec"); k.box(116, -.7, -20, 34, .8, 26, C3("#e6eef0", "#e8eeef", "#d2dde0"), flat); k.at(0, 0, -28, 0, () => k.wallRun({ a: 98, b: 134, h: 41, c: BT, pat: "tile", base: 0, crown: 0 })); [[100.6, 90], [131.4, -90]].forEach(([x, a]) => k.box(x, 0, -18, 1.6, 45, 20, BT, flat)); k.use("plain"); k.box(114, 0, -23, 19, 17, 9, C3("#fff6f8", "#faf0f2", "#f0dfe4"), { r: .8 }); k.box(114, 17, -22.4, 21, 2, 11, "=#ffffff", { r: .8 }); k.turn(111, 18.7, -21.6, [[0, 0], [2.4, 0], [4.4, .7], [4.6, .5], [2.4, -.4], [0, -.5]].reverse(), "=#dfeaf0", { seg: 22, round: 1, sz: .7 }); k.use("metal"); k.tube([[111, 19, -26.4], [111, 23, -26.4], [111, 23.6, -24]], .5, "steel"); k.at(119.6, 19, -20, -10, () => F.powdercompact(k)); k.light(116, 36, -12, { c: "#fff6e4", k: .5, s: 34, a: .16 });
    k.use("plain"); k.box(116, 49, .8, 15, 13, 1.6, WHITE, { r: 1 }); k.turn(116, 55.5, 1.4, [[0, 0], [5.2, 0], [5.2, .5], [0, .5]], "=#8794a2", { rx: 90, seg: 26, round: 1 }); const fan = k.part(116, 55.5, 2.2, () => { k.use("plain"); for (let i = 0; i < 4; i++) k.tilt(0, 0, 0, 0, 0, i * 90, () => k.box(2.4, -1, 0, 4, 2.2, .4, "=#eef3f6", { r: .8, seg: 1 })); k.ball(0, 0, .2, 1.1, 1.1, .6, "=#c3ccd4", { a: 12, b: 8 }); }); k.tick(t => { fan.rotation.z = -t * 9; }); k.use("thin"); [-2.6, 0, 2.6].forEach(y => k.rod([110.8, 55.5 + y, 3.2], [121.2, 55.5 + y, 3.2], .22, "=#dfe6ea")); k.mark("o29_bath", 116, 29, -12);
    // 冰箱、流理台：麥茶、蜂蜜、快煮壺、水槽
    k.at(148, 0, 9.4, 0, () => k.put("fridge", 0, 0, { w: 24, d: 17, h: 47, c: C3("#ffc6d4", "#f8c8d4", "#efafc0"), magnets: [[-5, 34, "#ee3f46"], [2, 30, "#ffd23a"], [6, 36, "#7fc8ff"]] })); k.use("tile"); k.box(201, 20, .5, 82, 21, 1, C3("#f3f7f7", "#f1f5f5", "#dfe8e8", "#fbf6e8"), flat); k.use("noline"); for (let i = 0; i < 9; i++) k.box(164 + i * 9.1, 20, 1.1, .4, 21, .1, "=#d3dfe0", flat); [27, 34].forEach(y => k.box(201, y, 1.1, 82, .4, .1, "=#d3dfe0", flat));
    k.put("counter", 201, 7, { w: 80, d: 13, h: 21, cab: C3("#f7b7c8", "#f1bbc9", "#e39fb3"), c: "#ffffff", faces: 5 }); k.put("sink", 224, 7, { y: 21, w: 17 }); k.use("wood"); k.box(201, 45, 4.6, 82, 15, 9, C3("#fff6f8", "#faf1f2", "#f3e4e8"), { r: k.v(1.2, .5) }); for (let i = 0; i < 4; i++) k.face(171 + i * 20, 46, 9.2, 18.6, 13, C3("#fff6f8", "#faf1f2", "#f3e4e8"), "c"); k.at(170, 21, 7, 0, () => F.teacan(k, {})); k.at(179, 21, 8.4, 0, () => F.honeypot(k)); k.at(192, 21, 7, -30, () => F.kettle(k, { c: "#f4f1ee" })); k.mark("o29_tea", 175, 34, 7); k.put("cup", 184, 10, { y: 21, c: "#ff9dbb" });
    // 沙發（靠左邊的牆）：粉絲的包裹；地毯、小茶几、電視
    k.put("rug", 60, 58, { w: 82, d: 42, c: C3("#f6d3de", "#f2d5de", "#e3b9c8"), b: "#ffffff" }); k.put("sofa", 12, 60, { w: 46, n: 2, c: C3("#d8a8cc", "#d6adca", "#b988ab"), cu: ["#ffd3df", "#fff2f5"], ry: 90 }); k.at(15, 13, 54, 72, () => F.fanparcel(k)); k.mark("o29_parcel", 19, 28, 54); k.at(13, 12.6, 75, 34, () => F.berrypillow(k, { u: 4.4 })); k.put("coffee", 66, 58, { w: 32, d: 17, h: 12, c: C3("#fff6ee", "#f8f0e8", "#f0e4da"), ry: 90 }); k.at(65, 12, 52, 20, () => { k.use("paper"); k.box(0, 0, 0, 9, .8, 6.6, "=#7fc8ff", { r: .2, seg: 1 }); k.box(.4, .8, 0, 8.6, .7, 6.2, "=#ffd8e4", { r: .2, seg: 1 }); }); k.put("cup", 67, 66, { y: 12, c: "#ffffff" }); k.use("plain"); k.box(62, 12, 63, 2.2, .9, 6.6, "dark", { r: .4, seg: 1 });
    k.put("cabinet", 263, 60, { w: 40, d: 12, h: 12, c: "#fff6f0", rows: [[1, 2, "d"]], ry: -90 }); k.at(263, 12, 60, -90, () => F.tv(k, { w: 34, h: 20, stand: 1, draw: (g, w, h) => { R(g, 0, 0, w, h, "#1d2236"); g.globalAlpha = .4; P(g, [[w * .1, 0], [w * .34, 0], [w * .16, h], [-w * .08, h]], "#4a5478"); g.globalAlpha = 1; } }));
    // 廠商寄來的紙箱
    carton(k, 212, 67, 5, { w: 22, d: 14, h: 12 }, "合作商品", "#c93f6c"); carton(k, 213, 67, -8, { w: 16, d: 12, h: 9, y: 12.1 }, "小莓 收"); carton(k, 190, 71, -10, { w: 15, d: 12, h: 9 }, "易碎", "#d8342c"); k.put("plant", 136, 78, { kind: "palm", size: .7, pot: "#ffd3df" });
    ceil(k, 74, 40, 1, "#fff6e8"); ceil(k, 196, 40, 1, "#fff6e8");
    return { ...LIT, stand: { o29_gift: [86, 84], d29_plaque: [94, 84], o29_parcel: [38, 110], o29_umbrella: [62, 82], o29_tea: [176, 80] },
      poses: [{ at: [12, 72], x: 11, z: 13, head: 124 }, { at: [170, 100], x: 158, z: 44, head: -28 }] };
  });

  /* =========================================================
     直播室：窗（窗簾拉了一半）、吸音棉和燈牌、直播桌、層架上的娃娃、小吳的折疊桌
     小莓坐在桌子後面、背對著窗；環形燈中間的攝影機對著她，所以直播的背景是窗戶、吸音棉和燈牌
     ========================================================= */
  // 窗外：從二樓往下看，公車亭的頂、濕的馬路、對面的樓
  const UPVIEW = (g, w, h) => { grad(g, 0, 0, w, h * .6, ["#161d3a", "#343a64"]); [[-.02, .12, .24], [.2, .24, .16], [.34, .04, .24], [.56, .2, .2], [.74, .1, .28]].forEach(([x, y, a], i) => { R(g, w * x, h * y, w * a, h * (.66 - y), ["#252b4c", "#2d345a", "#222848"][i % 3]); for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) if ((r * 5 + q * 2 + i * 3) % 7 < 3) R(g, w * (x + a * (.14 + q * .28)), h * (y + .05 + r * .08), w * a * .17, h * .04, (r + q) % 3 ? "#ffd98a" : "#ffeec4"); }); grad(g, 0, h * .66, w, h * .34, ["#2c3152", "#414a72"]); [[.2, "#ffb95e"], [.52, "#8fe0ff"], [.82, "#ffcf7a"]].forEach(([x, c]) => { g.globalAlpha = .34; RR(g, w * (x - .05), h * .67, w * .1, h * .3, h * .03, c); g.globalAlpha = 1; }); g.globalAlpha = .42; for (let i = 0; i < 40; i++){ const x = (i * 37 % 100) / 100 * w, y = (i * 53 % 90) / 100 * h; L(g, [[x, y], [x - w * .015, y + h * .08]], "#dbe8ff", h * .006); } g.globalAlpha = 1; };
  const BUSTOP = cut((g, w, h) => { RR(g, 0, h * .2, w, h * .9, h * .12, "#fdf4e0"); R(g, 0, h * .42, w, h * .08, "#2f8a74"); RR(g, w * .03, h * .52, w * .94, h * .4, h * .05, "#33465e"); for (let i = 0; i < 6; i++) RR(g, w * (.05 + i * .154), h * .55, w * .13, h * .34, h * .03, "#ffeab0"); RR(g, w * .3, h * .08, w * .3, h * .16, h * .05, "#dfe7ec"); });
  const SEAT29 = { x: 84, z: 25, head: 40 }, DESK = { x: 112, z: 48.5, w: 112 };
  const studio = (k, o) => {
    const { live } = o || {}, LAV = C3("#ddd0ee", "#dcd2ea", "#c3b4d8", "#e6d6f2"), TR = C3("#a98fc4", "#aa94c0", "#8a73a6", "#b498cc"), show = (st, f, p) => { const g = k.part(0, 0, 0, f, p); k.tick((t, q) => { g.visible = !!st(q || {}, t); }); return g; }, Y = 17.5;
    k.room({ h: 66, wall: { c: LAV, base: TR, crown: "#ffffff", dado: { h: 13, c: C3("#c9b6e0", "#c9badc", "#ab98c4", "#d2bfe4"), kind: "panel" } }, floor: { kind: "plank", c: C3("#eed3ae", "#ead2b0", "#d8b992", "#f2d5a8") }, lip: TR, win: [{ x: 30, y: 17, w: 46, h: 37, view: UPVIEW, frame: "#ffffff", nx: 2, deep: 1 }], doors: { living: { kind: "panel", c: C3("#fff6f8", "#faf0f2", "#f3e2e8"), frame: TR, hinge: "l", beyond: "#fdeaea" } } });
    // 窗簾：只拉了一半（右邊那一片）
    k.use("metal"); k.rod([3, 57.4, 4.6], [58, 57.4, 4.6], .7, "=#f3d9e2"); k.use("fabric"); for (let i = 0; i < 7; i++) k.box(33.4 + i * 3.4, 12, 4 + (i % 2) * 1, 3.5, 45, 2.4, i % 2 ? PINK : ROSE, { r: 1 }); for (let i = 0; i < 2; i++) k.box(5.4 + i * 3, 12, 4 + (i % 2), 3, 45, 2.2, i % 2 ? PINK : ROSE, { r: 1 });
    // 公車進站：窗子的下半截亮起來
    if (live){ const bus = show(q => q.bus !== undefined && q.bus < 1.6, () => { k.pic(30, 14, -4.6, 96, 17, BUSTOP, { cut: 1, lit: 1, k: 5 }); }, { cast: false }); k.tick((t, q) => { bus.position.x = 74 * (1 - Math.min(1, (q && q.bus) || 0)); }); }
    // 吸音棉、燈牌、粉絲畫的圖、層架上的娃娃
    k.at(87, 14, 0, 0, () => F.foamwall(k, { nx: 5, ny: 3, u: 10 })); k.put("berryneon", 87, 0, { y: 46, w: 52, h: 16 }); k.mark("d29_neon", 87, 55, 5);
    k.put("board", 142, 0, { y: 22, w: 44, h: 32, kind: "cork", papers: [[3, 3, 12, 14, ART2D.berrythumb(0)], [17, 3, 11, 13, (g, w, h) => { R(g, 0, 0, w, h, "#fff3d0"); berry(g, w / 2, h * .46, w * .3); T(g, "小莓加油", w / 2, h * .87, h * .15, "#c93f6c", { b: 900 }); }], [30, 3, 11, 12, (g, w, h) => { R(g, 0, 0, w, h, "#d9f0ff"); idol(g, w / 2, h * .6, w * .2, "mei"); }], [4, 19, 13, 10, (g, w, h) => { R(g, 0, 0, w, h, "#ffe3ec"); [.25, .5, .75].forEach(a => berry(g, w * a, h * .5, w * .1)); }], [20, 18, 10, 12, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "三週年", w / 2, h * .3, h * .24, "#7a5a92", { b: 900 }); scrib(g, w * .14, h * .5, w * .72, 3, h * .15, "#c9b6d8"); }], [33, 18, 8, 9, (g, w, h) => { R(g, 0, 0, w, h, "#e6f6e0"); berry(g, w / 2, h * .52, w * .28); }]] });
    k.put("dollshelf", 196, 0, { y: 27, w: 44 }); k.mark("d29_plush", 194, 52, 5); k.put("cabinet", 196, 6.4, { w: 46, d: 11.4, h: 15, c: "#fff6f8", rows: [[1, 3, "d"]] }); k.at(184, 15, 7, 8, () => { F.carton(k, { w: 12, d: 8, h: 7 }); }); k.at(206, 15, 7, -6, () => F.camerabag ? F.camerabag(k, { s: .8 }) : 0);
    // 直播桌：保溫杯、粉紅色小包、鍵盤、環形燈和攝影機、拆開的米餅、兩個螢幕、懸臂麥克風
    k.put("rug", 92, 24, { w: 70, d: 30, c: C3("#ffd9e4", "#f8d8e2", "#eec0d0"), b: "#ffffff" }); k.put("streamdesk", DESK.x, DESK.z, { w: DESK.w, d: 17, h: Y }); if (!live){ k.at(68, Y, 46.4, 14, () => F.berrymug(k, { tag: 0 })); k.mark("o29_thermos", 68, 33, 47); k.at(83, Y, 49, -8, () => F.berrypouch(k)); k.mark("o29_pouch", 84, 32, 50); k.at(128, Y, 47, 6, () => F.nibbles(k, { note: 1 })); k.mark("o29_cookie", 129, 33.6, 47); }
    else { [["seal", { seal: 1 }], ["bare", {}]].forEach(([id, m]) => show(q => q.mug === id, () => k.at(67, Y, 40.6, 26, () => F.berrymug(k, m)))); show(q => q.pouch, () => k.at(116, Y, 44, 24, () => F.berrypouch(k))); show(q => q.box, () => k.at(58.6, Y, 45, 52, () => F.nibbles(k, { note: 0 }))); show(q => q.sheet, () => k.at(76, Y + .3, 41.4, 40, () => k.tilt(0, 0, 0, 0, -60, 0, () => { k.use("paper"); k.box(0, 0, 0, 8, 10.4, .2, "=#fffdf8", { r: .1, seg: 1 }); k.pic(0, .1, .14, 7.8, 10.2, ART2D.berrysheet(0), { k: 12 }); }))); }
    k.at(99, Y + .3, 44.4, 12, () => F.berrykeys(k)); if (!live || live === "all"){ k.at(106, Y, 51, 214, () => F.ringlight(k, { h: 22, R: 8.4 })); if (!live) k.mark("o29_ringlight", 106, 53, 51); }
    k.at(146, Y, 46, 200, () => F.monitor(k, { w: 21, h: 13.6, draw: ART2D.streamshot({ gone: 1, top: "直播已結束" }) })); k.at(161, Y, 48.6, -58, () => F.monitor(k, { w: 21, h: 13.6, draw: ART2D.draft29 })); if (!live) k.mark("o29_draft", 158, 37, 49); if (live !== "web") k.at(61, Y, 43, 4, () => F.boommic(k, { x: 12, y: 13 })); k.put("plant", 163, 53, { y: Y, kind: "cactus", size: .34, pot: "#ff9dbb" });
    // 主機（燈在轉）、推開的電競椅、柔光箱
    k.at(178, 0, 44, -10, () => { k.use("plain"); k.blob(0, 0, 14, 20); k.box(0, 0, 0, 10, 22, 17, "=#fdf6fa", { r: 1.2 }); k.use("noline"); [5, 12].forEach((y, i) => k.ring(0, y + 1.4, 8.7, 3, .6, i ? "=#8fd4ff" : "=#ff9fd0", { a: 22, b: 6, mat: "glow" })); });
    const CH = p => k.at(p[0], 0, p[1], p[2], () => F.office(k, { game: 1, c: C3("#ff9dbb", "#f4a6bb", "#ee86a6"), c2: "#ffffff" })); if (!live) CH([118, 20, -46]); else { show(q => q.chair !== "out", () => CH([SEAT29.x, SEAT29.z - 1, SEAT29.head])); show(q => q.chair === "out", () => CH([72, 13, 78])); }
    if (live !== "web") k.at(231, 0, 24, -58, () => F.softbox(k, { h: 48, w: 22, v: 16 }));
    ceil(k, 210, 48, .8, "#fff2ea"); k.light(98, 38, 40, { c: "#fff4e4", k: live ? .34 : .5, s: 46, a: .16 });
    k.light(87, 52, 12, { c: "#ff9fd0", k: .4, s: 60, a: .16 });
  };
  const LITS = { night: () => true, nightL: { key: "#ffe6d6", k: .74, sky: "#f4e6ff", land: "#a88cae", h: .8, env: .56 } };
  room("apt", "studio", (k, ph) => {
    const C = k.o.set; studio(k, { live: C === "web" || C === "all" ? C : 0 });
    // 小吳的折疊桌：平板（粉絲錄下來的直播）、筆電（後來才有）、採證的工具
    if (C !== "web"){ k.put("foldtable", 218, 62, { w: 48, d: 15, h: 17 }); if (!C || !k.o.clip){ k.at(206, 17, 61, -12, () => k.tilt(0, 0, 0, 0, -24, 0, () => F.tablet(k, { w: 17, h: 12, draw: ART2D.streamshot({ top: "2/17 21:55:41" }) }))); k.mark("cctv29_fan", 206, 34, 61); if (ph){ k.at(228, 17, 61, 14, () => F.laptop(k, { c: "#c9d2dc", draw: ART2D.chatlog29, w: 17, d: 11 })); } else k.at(228, 17, 62, 6, () => F.evidenceBag(k, { item: () => { k.use("plain"); k.box(0, 0, 0, 7, .8, 4, "=#ffd8e4", { r: .3, seg: 1 }); } })); k.mark("doc29_cell", 230, 34, 61); } }
    if (!C) k.mark("o29_window", 18, 38, 5);
    return { ...LITS, stand: { o29_thermos: [66, 86], o29_pouch: [84, 86], o29_ringlight: [98, 88], o29_cookie: [130, 86], o29_draft: [156, 86], o29_window: [26, 72], d29_neon: [52, 80], d29_plush: [198, 82], cctv29_fan: [198, 132], doc29_cell: [238, 132] },
      poses: k.o.clip ? [] : [{ at: [214, 104], x: 222, z: 44, head: 0 }] };
  });
})();
