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
  // 人物的顏色：外送員、店員都是綠色的衣服，一個黑頭髮、一個棕頭髮加橘色圍裙；帽兜男全身接近黑色；經紀人的西裝偏灰
  const dress = (L, d3) => { if (L) L.d3 = { ...(L.d3 || {}), ...d3 }; };
  [lookOf("zhe"), W.rider].forEach(L => dress(L, { top: "=#3fb56a", capColor: "=#2f8f50", hair: "=#2b2a34" })); dress(lookOf("lun"), { top: "=#2f9a66", hair: "=#8a5a36" }); dress(lookOf("meng"), { top: "=#7d9a96" }); dress(W.hoodZ, { top: "=#2c2f38", hood: "=#2c2f38" }); [lookOf("zhang"), W.zhC].forEach(L => dress(L, { coat: "=#434b60", bottom: "=#363b4a" }));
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

  /* =========================================================
     每日便利・文心門市：後面一整排飲料冰箱、咖啡機、櫃台（收銀機、監視器的小螢幕、關東煮）、兩排貨架、報紙架
     ========================================================= */
  const DAILY = { night: () => true, nightL: { key: "#f6faff", k: .86, sky: "#eef6fa", land: "#a4b0ac", h: .84, env: .6 } }, ORG = "#ff8a2a", GRN = "#2f9a5a";
  room("store", "shop", (k, ph) => {
    const GY = "#c4ccd0"; k.room({ h: 60, wall: { c: "#f8f9f4", base: GY, crown: "#ffffff" }, floor: { kind: "check", c: "#f1f3ee", c2: "#dce6e4", size: 22 }, lip: GY });
    // 招牌色：橘色一條、綠色一條，三面牆都有
    const band = (x, w) => { k.use("plain"); k.box(x, 50.6, .8, w, 7.8, 1.4, ORG, { r: .3, seg: 1 }); k.box(x, 48.4, .8, w, 2.2, 1.6, k.c(GRN), { r: .3, seg: 1 }); }; band(k.w / 2, k.w); k.zone("L", () => band(-k.d / 2, k.d)); k.zone("R", () => band(k.d / 2, k.d)); k.pic(76, 50.7, 1.6, 78, 6.8, cut((g, w, h) => { T(g, "每日便利", w * .33, h * .52, h * .84, "#ffffff", { b: 900 }); T(g, "文心門市", w * .79, h * .54, h * .62, "#fff1d8", { b: 800 }); }), { cut: 1 });
    // 冰箱：第二層左邊那一格，麥茶和蕎麥茶放在一起，瓶子和茶的顏色都一樣
    k.put("coldcase", 75, 8, { w: 134, d: 14, h: 46, n: 5, rows: 4, fill: (k, w, h, r, i) => { if (r !== 2 || i !== 1) return F.drinks(k, w, h, r, i); for (let j = 0; j < 6; j++) k.at(-w / 2 + w * (j + .5) / 6, 0, 1.4, 0, () => F.teabottle(k, j < 3 ? { c: "=#3f9a5a", t: "麥茶" } : { c: "=#c07a34", t: "蕎麥" }), .7); } }); k.mark("o29_shelf", 48.4, 33, 16);
    // 咖啡機：現煮的熱美式
    k.put("counter", 175, 6.4, { w: 38, d: 12, h: 20, cab: GRN, c: "#ffffff", faces: 2 }).put("brewer", 170, 5.8, { y: 20, d: 10 }); k.use("paper"); [[183, 5], [187.6, 7.4]].forEach(([x, z], i) => k.turn(x, 20, z, [[0, 0], [1.6, 0], [2.2, 6], [2.2, 9 - i * 2], [0, 9 - i * 2]], "=#fbfaf5", { seg: 20, round: 1 })); k.at(198, 31, .9, 0, () => { k.use("plain"); k.box(0, 0, 0, 27, 11.6, 1, "#ffd84a", { r: .6 }); k.pic(0, .5, .6, 25.8, 10.6, LINES("#ffd84a", [["現煮咖啡", 1.2, "#8a3a1a"], ["熱美式（大）45 元", .8, "#c0281e"]])); });
    // 櫃台後面：香菸
    k.put("cigcase", 258, 0, { y: 11, w: 54, h: 35, d: 5, rows: [["長壽", "#f4ead2", "#f0c23a"], ["新樂園", "#f4f1e8", "#4f9ad0"], ["藍星", "#dfe8f2", "#3f64b0"], ["紅梅", "#f8ece8", "#d8483e"]] });
    // 櫃台：收銀機、監視器的小螢幕（門口的騎樓、櫃台、貨架）、關東煮、茶葉蛋
    k.put("counter", 244, 28, { w: 80, d: 19, h: 22, cab: GRN, c: "#ffffff", bar: 1, faces: 3 }).put("pos", 213, 27.4, { y: 22, ry: 6, t: "NT$ 45" }); k.mark("doc29_pos", 210, 36, 31);
    k.put("monitor", 231, 27, { y: 22, w: 17, h: 11, ry: -4, draw: (g, w, h) => { R(g, 0, 0, w, h, "#10161f"); [["門口", 0, 0], ["櫃台", 1, 0], ["貨架", 0, 1], ["後門", 1, 1]].forEach(([t, a, b], i) => { const x = w * (.03 + a * .485), y = h * (.04 + b * .48), u = w * .455, v = h * .44; grad(g, x, y, u, v, i ? ["#8fa0a8", "#5f6d78"] : ["#3f4a6a", "#5f6a8a"]); R(g, x + u * (.12 + i * .1), y + v * .42, u * .34, v * .34, i % 2 ? "#dfe8e4" : i ? "#c8a870" : "#ffd98a"); R(g, x + u * .62, y + v * .3, u * .2, v * .5, i ? "#3f9a62" : "#b5483c"); T(g, t, x + u * .26, y + v * .16, v * .21, "#eaf6ee", { b: 700 }); }); } }); k.mark("cctv29_store", 230.6, 38, 31);
    k.put("odenpot", 261, 28.6, { y: 22, w: 21, d: 13, h: 6.4, t: "關東煮", steam: 1 }); k.mark("d29_oden", 262, 35, 31); k.put("eggpot", 278, 29, { y: 22, s: .72, r: 6 });
    // 兩排貨架背靠背；報紙架：晚報還是昨天的頭條
    k.put("gondola", 71, 49, { w: 92, d: 16, h: 24, rows: 2, seed: 11 }); k.put("dailyrack", 152, 62, { w: 28, h: 32, n: 3 }); k.mark("o29_news", 150, 31, 65);
    // 門口：踏墊、賣剩的透明傘、影印機
    k.put("mat", 70, 81, { w: 44, d: 11, c: "#5f8a72" }).put("umbrellas", 126, 82, { list: ["#dfeaf0", "#dfeaf0", "#33363f"] }).put("copier", 13, 40, { ry: 90, w: 24, d: 19, h: 30 }); k.zone("R", () => { k.put("poster", 62, 1.4, { y: 22, w: 21, h: 25, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fff3d0"); R(g, 0, 0, w, h * .2, ORG); T(g, "寒流來了", w / 2, h * .11, h * .12, "#ffffff", { b: 900 }); RR(g, w * .3, h * .34, w * .4, h * .3, h * .04, "#c3ccd4"); [.38, .5, .62].forEach((x, i) => O(g, w * x, h * .38, w * .07, i % 2 ? "#e8b488" : "#f6ecd0")); T(g, "關東煮", w / 2, h * .77, h * .13, "#c0281e", { b: 900 }); T(g, "熱呼呼", w / 2, h * .91, h * .09, "#8a5a2a", { b: 800 }); } }); });
    ceil(k, 80, 50, .95, "#f4faff"); ceil(k, 220, 44, .95, "#f4faff");
    return { ...DAILY, view: 250, edge: k.d + 8, stand: { o29_shelf: [48, 84], doc29_pos: [207, 104], cctv29_store: [230, 104], d29_oden: [260, 104] },
      poses: k.o.clip ? [] : [{ at: [244, 62], x: 247, z: 12.6, up: 4, head: 0 }, { at: [176, 60], x: 193, z: 21, head: -128, turn: 44 }] };
  });

  /* =========================================================
     便利商店前面的騎樓：自動門、27 號的鐵門、兩間拉下鐵門的店、二樓亮著環形燈的窗、停車場的繳費機、垃圾桶、公車亭
     q.scooter＝機車在不在、q.bus＝{ x, open } 公車、q.amb＝救護車的 x、q.her＝窗子裡椅子上有沒有人、q.gate＝鐵門開幾度
     ========================================================= */
  // 從玻璃看進去的店裡：一排一排的商品、白白的燈
  const INSHOP = seed => (g, w, h) => { grad(g, 0, 0, w, h, ["#ffffff", "#e6f2f4"]); R(g, 0, h * .06, w, h * .09, ORG); R(g, 0, h * .15, w, h * .03, GRN); const C = ["#d8483e", "#3f9a5a", "#f0b83f", "#3a74b8", "#e2843a", "#e588a4", "#8fcdb0"]; for (let r = 0; r < 4; r++){ const y = h * (.3 + r * .165); R(g, w * .04, y + h * .1, w * .92, h * .022, "#b9c6cc"); for (let i = 0; i < 9; i++) if ((i * 7 + r * 5 + seed) % 8) RR(g, w * (.07 + i * .1), y + h * (.018 + ((i + r + seed) % 3) * .012), w * .07, h * (.082 - ((i + r + seed) % 3) * .012), h * .01, C[(i * 3 + r * 2 + seed) % 7]); } R(g, 0, h * .95, w, h * .05, "#cfdbe0"); };
  // 二樓的窗：拉開一半的窗簾、椅背、螢幕、一圈白色的光
  const UPWIN = (g, w, h) => { grad(g, 0, 0, w, h, ["#f6ecff", "#d9c2ee"]); RR(g, w * .62, h * .1, w * .34, h * .16, h * .03, "#ffb6d2"); const q = g.createRadialGradient(w * .6, h * .42, 0, w * .6, h * .42, h * .5); q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = h * .085; g.beginPath(); g.arc(w * .6, h * .42, h * .23, 0, 7); g.stroke(); g.strokeStyle = "#e9c9da"; g.lineWidth = h * .014; [.18, .28].forEach(r => { g.beginPath(); g.arc(w * .6, h * .42, h * r, 0, 7); g.stroke(); }); RR(g, w * .785, h * .6, w * .19, h * .22, h * .02, "#3a3f55"); RR(g, w * .8, h * .625, w * .16, h * .17, h * .01, "#ffd9e6"); RR(g, w * .46, h * .52, w * .27, h * .6, h * .09, "#ee6d96"); RR(g, w * .485, h * .56, w * .22, h * .5, h * .07, "#ff9dbb"); RR(g, w * .53, h * .6, w * .13, h * .07, h * .03, "#ffffff"); for (let i = 0; i < 6; i++) RR(g, w * (i * .068 - .01), 0, w * .075, h, h * .02, i % 2 ? "#f08cab" : "#ff9dbb"); };
  const HEAD = cut((g, w, h) => { RR(g, w * .1, h * .1, w * .8, h * .9, w * .36, "#f39ab6"); RR(g, w * .2, h * .08, w * .6, h * .5, w * .28, "#ffb3c9"); });
  // 27 號鐵門裡面：綠色的牆裙、往上的樓梯
  const INGATE = (g, w, h) => { grad(g, 0, 0, w, h, ["#fdf3d6", "#e6d6b0"]); R(g, 0, h * .52, w, h * .48, "#8fb39c"); for (let i = 0; i < 6; i++) R(g, w * (.34 + i * .11), h * (.88 - i * .1), w * .7, h * .12, i % 2 ? "#a9adac" : "#bfc3c0"); R(g, 0, h * .97, w, h * .03, "#8a8f8c"); RR(g, w * .1, h * .3, w * .2, h * .2, h * .01, "#7f93a4"); };
  const street = (k, o) => {
    const { C, ph } = o, show = (st, f, p) => { const g = k.part(0, 0, 0, f, p); k.tick((t, q) => { g.visible = !!st(q || {}, t); }); return g; }, dry = !C && !rainy();
    const TI = C3("#f3efe2", "#f0ece0", "#dcd8cb", "#faf2dc"), UP = C3("#d9c7ae", "#d8c9b4", "#bba98f", "#e4cfae"), GT = C3("#c9bda6", "#cabfab", "#aba08a", "#d6c6a6"), SH1 = C3("#8fa8b4", "#98adb7", "#76909c", "#8db0bc"), SH2 = C3("#b7a3b6", "#b9a8b8", "#9b8899", "#c4a9c0"), X0 = C ? -330 : -100, X1 = C ? 620 : k.w + 100, XM = (X0 + X1) / 2, LEN = X1 - X0;
    k.outdoor({ h: 95, z0: -10, far: SKY3.far("night", "street"), fz: -40, fy: 60, fh: 90, out: 110 });
    // 地面：騎樓的紅磚、人行道、路緣、濕濕的馬路
    k.floor({ kind: "quarry", c: C3("#c98f6c", "#cd9a7a", "#aa7655", "#c98e68"), c2: C3("#ba7f5e", "#c08c6e", "#98684a", "#b87f5c"), size: 15, x0: X0, x1: X1, z0: -8, z1: 44, slab: 0 }); k.floor({ kind: "paving", c: C3("#b9b4bc", "#bdb8be", "#9b97a2", "#b4b0bf"), c2: C3("#aaa6b0", "#b0acb4", "#8d8996", "#a5a2b4"), size: 17, x0: X0, x1: X1, z0: 44, z1: 85, slab: 0 }); k.use("rough"); k.box(XM, -2, 86.6, LEN, 2.4, 3.4, k.c("#c9c6bd"), { r: .5, seg: 1 }); k.floor({ kind: "asphalt", c: C3("#5a6076", "#666b7e", "#484d60", "#565d78"), x0: X0, x1: X1, z0: 88, z1: C ? 330 : 190, y: -1.8, slab: 0 }); k.use("noline"); k.flat(XM, -1.7, 91.4, LEN, 2.6, k.c("#e0382e"));
    if (C){ for (let x = X0 + 20; x < X1; x += 44) k.flat(x, -1.7, 160, 22, 2.4, "#f3efdc"); } [[196, 66, 34, 13], [58, 74, 30, 10], [330, 78, 26, 9], [112, 58, 20, 7]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: "=#7f8fb0" }));
    // 牆：一樓是店面，二樓是她家
    k.wallRun({ a: 0, b: 134, h: 56, c: TI, pat: "tile", pc: sh(k.c(TI), -.06), base: "#8a9298", crown: 0, open: [[10, 36, 10, 42], [40, 100, 0, 43], [104, 128, 10, 42]] }); k.wallRun({ a: 134, b: 184, h: 56, c: GT, base: "#7f786c", crown: 0, open: [[143, 173, 0, 43]] }); k.wallRun({ a: 184, b: 278, h: 56, c: SH1, base: "#66747c", crown: 0 }); k.wallRun({ a: 278, b: X1, h: 56, c: SH2, base: "#776877", crown: 0 }); k.wallRun({ a: X0, b: 0, h: 56, c: SH2, base: "#776877", crown: 0 });
    k.use("stone"); k.box(XM, 56, .6, LEN, 3.4, 5, C3("#a89c88", "#aba190", "#8d826f"), { r: .5, seg: 1 }); k.at(0, 59.4, 0, 0, () => k.wallRun({ a: X0, b: X1, h: 35, c: UP, pat: "tile", pc: sh(k.c(UP), -.07), base: 0, crown: "#8d826f", open: [[171, 209, 2.6, 28.6]] }));
    // 每日便利：招牌、兩扇窗、自動門
    k.at(66, 44.4, 0, 0, () => F.lightsign(k, { w: 130, h: 11.4, d: 4.4, c: ORG, gc: "#ffd9a0", draw: (g, w, h) => { R(g, 0, 0, w, h, ORG); R(g, 0, h * .84, w, h * .16, GRN); T(g, "每日便利", w * .37, h * .45, h * .68, "#ffffff", { b: 900 }); T(g, "文心門市", w * .73, h * .47, h * .44, "#fff1d8", { b: 800 }); } })); [[23, 26, 2], [116, 24, 5]].forEach(([x, w, s]) => k.window3({ x, y: 10, w, h: 32, view: INSHOP(s), frame: "#8b98a4", nx: 1 })); k.autoDoor(40, 100, 43, { c: "#a9b8c4", frame: "#8b98a4", view: INSHOP(3), beyond: "#f3fafc", deep: 10, mark: "=#ff8a2a" }, "shop"); k.put("mat", 70, 10, { w: 46, d: 13, c: "#5f8a72" });
    // 27 號：鎖舌壞了的鐵門（往裡面開著一條縫）、門牌、一盞壁燈
    k.pic(158, 0, -11, 44, 44, INGATE, { lit: 1, k: 6 }); k.use("wall"); S2.forEach(s => k.box(158 + s * 16.4, 0, -6, 1.6, 43, 10, C3("#e6d9bb", "#e6dbc2", "#cbbd9d"), flat)); const GA = o.gate; k.at(158, 0, -.4, 0, () => F.irongate(k, { w: 29, h: 41, ajar: GA === undefined ? -20 : GA, no: "27 號" })); k.at(178.8, 33, 0, 0, () => F.wallLamp(k, { light: { k: 0, a: .1 } }));
    // 兩間拉下鐵門的店
    [[232, 70, "#a7b4bc", "文具・影印", "#3f7fa8", "#f4fafc"], [317, 62, "#b9a9b4", "自助洗衣", "#7a5a92", "#fff3fa"], [406, 70, "#a9b7ac", "五金行", "#4a7a5c", "#f4fbf0"], [-46, 72, "#b9b0a2", "修理皮鞋", "#8a5a3a", "#fff6e4"]].forEach(([x, w, c, t, bg, tc]) => { if (x > X1 - 40) return; k.at(x, 0, 1.2, 0, () => F.shutter(k, { w, h: 38.6, down: 1, c })); k.at(x, 46.4, 5.4, 0, () => F.lightsign(k, { w: w - 4, h: 9.2, d: 2, t, bg, tc, lit: 0, c: "#6a7480" })); });
    // 二樓：直播室那一扇窗；旁邊暗著的窗、冷氣、鐵窗花
    const uy = 62; k.window3({ x: 190, y: uy, w: 38, h: 26, view: UPWIN, frame: "#fbfaf5", nx: 2 }); if (C) show(q => q.her, () => k.pic(190.6, uy + 4.6, -5.6, 8, 10.4, HEAD, { cut: 1, lit: 1, k: 8 }), { cast: false }); [[60, 40], [120, 30], [262, 40], [330, 36], [-40, 40], [410, 40]].forEach(([x, w], i) => { if (x > X1 - 30) return; k.at(0, 0, .3, 0, () => { k.use("paint"); k.box(x, uy - 1.4, 0, w + 4, 27, 1.6, "=#8c8578", { r: .4, seg: 1 }); k.pic(x, uy, .9, w, 24, (g, a, b) => { grad(g, 0, 0, a, b, i === 1 ? ["#6a6448", "#8a7c50"] : ["#2a3150", "#3b4468"]); R(g, a * .49, 0, a * .02, b, "#8c8578"); if (i === 1){ R(g, 0, 0, a * .3, b, "#c9a45c"); R(g, a * .7, 0, a * .3, b, "#c9a45c"); } }, { lit: i === 1 ? 1 : 0, k: 5 }); }); });
    k.use("plain"); [[90, 66], [230, 64]].forEach(([x, y]) => { k.box(x, y, 5, 17, 12, 9, C3("#dfe3e4", "#dde2e2", "#c3c9ca"), { r: .8 }); k.use("metal"); k.turn(x - 2, y + 6, 9.4, [[0, 0], [4.6, 0], [4.6, .5], [0, .5]], "=#8a959c", { rx: 90, seg: 20, round: 1 }); k.use("plain"); });
    // 騎樓的柱子
    [137, 283, ...(C ? [430, 576, -9, -155, -301] : [-9, 429])].forEach((x, i) => { k.use("tile"); k.box(x, 0, 37, 9, 58, 9, C3("#e9e2d0", "#e6e0d1", "#cbc4b2", "#f2e8cc"), { r: k.v(.8, .3) }); k.box(x, 0, 37, 10.4, 10, 10.4, C3("#a8604a", "#a96b57", "#874a37"), { r: .5, seg: 1 }); if (i < 2) k.pic(x, 24, 41.7, 7, 9.6, (g, w, h) => { R(g, 0, 0, w, h, i ? "#fff6cf" : "#e4f2ff"); T(g, i ? "徵" : "租", w / 2, h * .34, w * .62, i ? "#c0281e" : "#2f5f9a", { b: 900 }); scrib(g, w * .14, h * .64, w * .72, 2, h * .14, "#8b96a4"); }, { k: 12 }); });
    // 停車場的繳費機、藍色的「P」
    k.put("paystation", 13, 13, {}); k.at(13, 46, 2, 0, () => { k.use("plain"); k.box(0, 0, 0, 12, 12, 2, "=#2f6fd0", { r: 1 }); k.pic(0, 1, 1.1, 10, 10, (g, w, h) => { R(g, 0, 0, w, h, "#2f6fd0"); T(g, "P", w / 2, h * .54, h * .92, "#ffffff", { b: 900 }); }, { k: 14, lit: 1 }); });
    // 公車亭、站牌
    k.put("busshelter", 281, 55, { w: 88, d: 20, h: 50, lamp: () => true }); k.put("busstop", 313, 77, { t: "文心街口", no: "12", h: 46 });
    k.light(70, 40, 30, { c: "#eef8ff", k: .62, s: 0 }); k.light(281, 44, 62, { c: "#fff0cf", k: .42, s: 0 }); k.light(178.8, 37, 12, { c: "#ffd9a0", k: .4, s: 22, a: .16 }); k.light(212, 56, 40, { c: "#fff0da", k: .4, s: 0 });
    if (!dry && (C || rainy())) k.rain(1, { x0: X0 / 2 - 20, x1: C ? 480 : k.w + 90, z0: 47, z1: C ? 210 : 130, h: 112, y: 0, m: 1.3 });
  };
  const APP29 = () => asked("zh8");
  room("store", "arcade", (k, ph) => {
    const C = k.o.clip; street(k, { C, ph });
    k.mark("o29_upwin", 190, 74, 4); k.mark("doc29_park", 13, 29, 19); k.mark("o29_stop", 313, 38, 80); k.mark("d29_bench", 262, 14, 58);
    k.put("litterbin", 118, 30, { cup: C ? 0 : 1 }); k.mark("o29_bin", 118, 24, 31);
    // 阿哲的機車（坐墊上一條毛巾、手機架上的螢幕是暗的）、放在地上的外送箱
    const bike = () => k.at(186, 0, 25, 38, () => { F.scooter(k, { c: "=#f2f4f2", box: "#ff8a2a" }); k.use("fabric"); k.tilt(-5, 15.2, 0, 0, 0, 4, () => k.box(0, 0, 0, 11, 1.1, 9.4, "=#7fc4d8", { r: .5 })); k.use("plain"); k.tilt(9.4, 20.4, 0, 90, -30, 0, () => { k.box(0, 0, 0, 4, 7, .9, "dark", { r: .5 }); k.box(0, .6, .5, 3.4, 5.8, .2, "=#1b2130", { r: .2, seg: 1 }); }); });
    if (!C){ bike(); k.mark("d29_scooter", 186, 27, 27);
      k.at(231, 0, 17, -8, () => { k.use("fabric"); k.blob(0, 0, 18, 17); k.box(0, 0, 0, 13, 13, 12, ORG, { r: 1.2 }); k.box(0, 12, 0, 13.6, 1.6, 12.6, sh(k.c(ORG), -.1), { r: .6 }); k.pic(0, 3, 6.16, 10, 6, cut((g, w, h) => { T(g, "外送", w / 2, h * .54, h * .8, "#ffffff", { b: 900 }); }), { cut: 1, k: 12 }); k.use("plain"); if (APP29()) k.tilt(0, 13.6, 1, 0, -72, 0, () => { k.box(0, 0, 0, 5.4, 10.4, .8, "dark", { r: .6 }); k.pic(0, .5, .46, 4.8, 9.4, ART2D.delivapp29, { lit: 1, k: 18 }); }); }); k.mark("o29_app", 231, 20, 20);
      // 封鎖線：鐵門前面兩根腳架；第二天多了花、草莓和卡片
      k.use("metal"); [141, 173].forEach(x => { k.rod([x, 0, 13], [x, 20, 13], .7, "steel"); k.turn(x, 0, 13, [[0, 0], [3.4, 0], [3.4, .8], [0, 1.4]], "dark", { seg: 18 }); }); [18.6, 11.6].forEach(y => k.put("tape", 0, 0, { a: [141, y, 13], b: [173, y - .6, 13] })); if (ph) k.at(156, 0, 22, 0, () => F.berrytribute(k)); }
    else show2(k, q => q.scooter, bike);
    return { ...SKY3.light("night"), view: 278, fit: 146, edge: k.d + 10, stand: { o29_bin: [102, 98], d29_bench: [252, 142], doc29_park: [32, 90], o29_app: [230, 108], d29_scooter: [166, 108] },
      poses: C ? [] : [{ at: [212, 90], x: 213, z: 28, head: -30, ...(APP29() ? { as: "idle" } : {}) }, { at: [232, 104], x: 212, z: 38, head: -20 }] };
  }, () => rainy() + "|" + APP29());
  const show2 = (k, st, f, p) => { const g = k.part(0, 0, 0, f, p); k.tick((t, q) => { g.visible = !!st(q || {}, t); }); return g; };

  /* =========================================================
     星芒娛樂：辦公室（標誌、停車證名單、排行榜、鑰匙櫃、鐵櫃、兩張桌子、會客沙發）、茶水間
     ========================================================= */
  const OFFICE = { night: () => true, nightL: { key: "#ffe8c8", k: .78, sky: "#e4e0f0", land: "#8d8486", h: .78, env: .52 } }, NAVY = { toy: "=#3f4a80", paper: "=#4a5585", comic: "=#3c4a90", _: "=#2c3666" }, BLOND = { toy: "=#e2b183", paper: "=#dfb68c", comic: "=#e4b484", _: "=#c99a6e" };
  // 早上六點，天剛要亮（最後那一幕的窗外）
  const DAWN = (g, w, h) => { grad(g, 0, 0, w, h, ["#33417a", "#7d7db4", "#f3b89a"]); [[0, .5, .2], [.18, .38, .15], [.32, .55, .2], [.5, .42, .16], [.66, .5, .2], [.84, .36, .18]].forEach(([x, y, a], i) => { R(g, w * x, h * y, w * a, h, ["#3a4470", "#424d7c", "#353e68"][i % 3]); for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if ((r * 3 + q + i) % 5 === 0) R(g, w * (x + a * (.16 + q * .27)), h * (y + .06 + r * .09), w * a * .15, h * .04, "#ffdf9a"); }); };
  const COURT29 = o => cast(o, "zhang") && cast(o, "han") && cast(o, "coco") && cast(o, "zhe");
  const paper = (k, x, y, z, ry, w, h, f, o) => k.at(x, y, z, ry, () => { k.use("paper"); k.box(0, 0, 0, w, .3, h, "#fffdf6", { r: .1, seg: 1 }); k.pic(0, .34, 0, w - .5, h - .5, f, { lay: 1, k: 12, ...o }); });
  room("agency", "aoffice", (k, ph) => {
    const LAV = C3("#ece9f6", "#eae8f2", "#d9d5e8", "#f2eefc"), CP = C3("#7f86a6", "#878dab", "#666c8c", "#8089b0"), court = COURT29(k.o); k.room({ h: 66, wall: { c: LAV, base: NAVY, crown: "#ffffff" }, floor: { kind: "carpet", c: CP, c2: C3("#767d9e", "#7f85a3", "#5d6383", "#7680a8"), size: 24 }, lip: NAVY, win: [{ side: "R", z: 48, y: 17, w: 50, h: 34, view: court ? DAWN : SKY3.win("night", "city"), frame: "#ffffff", nx: 3 }], doors: { pantry: { kind: "panel", c: C3("#f6dfe6", "#f3e0e6", "#e6c6d0"), frame: "#ffffff", beyond: "#fff4e4", sign: "茶水間", hinge: "l" } } });
    // 公司標誌：一面深藍色的牆板、發光的字；底下一座矮櫃，擺著獎座
    k.use("paint"); k.box(104, 14, .4, 84, 46, .8, NAVY, { r: 1 }); k.box(104, 15.6, .8, 80.8, 42.8, .9, C3("#fff3ec", "#fbf1ea", "#f0e2dc", "#fff4ee"), { r: .8 }); k.at(104, 34, 1.5, 0, () => F.starlogo(k, { w: 74, h: 16 })); k.mark("d29_logo", 100, 41, 5); k.put("cabinet", 98, 6, { w: 48, d: 11, h: 14, c: "#ffffff", rows: [[1, 3, "d"]] }); [[82, "=#f2c23a"], [92, "=#d5dce4"]].forEach(([x, c], i) => { k.use("plain"); k.box(x, 14, 6, 4.6, 1.8, 4, NAVY, { r: .4 }); k.use("gold"); k.turn(x, 15.8, 6, [[0, 0], [.8, 0], [.8, 1.6], [2.4, 3.4], [2.6, 5.8 - i], [2.2, 5.8 - i], [0, 4]], c, { seg: 20, round: 1, mat: "gold" }); }); k.put("plant", 114, 6, { y: 14, kind: "fern", size: .42, pot: "#ff9dbb" });
    k.at(55, 0, 8, 4, () => F.standee(k, { who: "mei", h: 46 })); k.at(14, 0, 40, 58, () => F.standee(k, { who: "coco", h: 44 }));
    // 牆上：停車證名單、排行榜、鑰匙櫃（「小莓 02」是空的）、鐵櫃
    pinned(k, 164, 21, 21, 26, ART2D.permit29, 0, .9); k.mark("o29_permit", 164, 36, 3); k.put("poster", 199, 1, { y: 17, w: 27, h: 35, draw: ART2D.rank29 }); k.mark("o29_ranking", 199, 38, 3); k.at(234, 15, 0, 0, () => F.keycab(k, { w: 28, h: 30, c: { toy: "=#8f6a52", paper: "=#957461", comic: "=#93694e", _: "=#6d4c39" }, names: ["小莓01", "小莓02", "可可01", "可可02", "倉庫", "大門", "攝影棚", "休旅車", "器材室"], miss: "小莓02" })); k.mark("doc29_keys", 234, 33, 7); k.put("filecab", 278, 8, { w: 38, d: 15, h: 46, n: 4, c: C3("#aab4c6", "#aeb7c6", "#8f99ab"), t: ["贊助合約", "藝人資料", "人事", "報帳"] }); k.mark("doc29_ledger", 268, 41, 17); k.mark("doc29_profile", 288, 30, 17);
    // 張凱文的桌子：排程留言的電腦、流程表、滑鼠墊（底下壓著一張報帳單）
    const desk = (x, w) => k.put("desk", x, 33, { w, d: 17, h: Y1, c: BLOND, m: "=#fbfaf5", l: "drawers", r: "side", back: 1 }); desk(135, 66); k.at(147, 0, 14, 0, () => F.office(k, { c: NAVY, c2: "#aab4d0" }));
    k.at(127, Y1, 29, 194, () => F.monitor(k, { w: 24, h: 15, back: 1, draw: ART2D.schedpage })); k.at(142, Y1, 27, 176, () => { k.use("plain"); k.box(0, 0, 0, 15, .8, 5, "=#e9ecf2", { r: .3, seg: 1 }); }); k.mark("o29_schedpc", 127, 37, 31); paper(k, 109, Y1, 34, 6, 11, 13, ART2D.rundown29); k.mark("doc29_rundown", 109, 23, 36);
    paper(k, 161, Y1, 36, -10, 10, 13, ART2D.claim29); k.at(158, Y1 + .36, 31, -4, () => { k.use("fabric"); k.box(0, 0, 0, 14, .5, 10, NAVY, { r: .2, seg: 1 }); k.use("plain"); k.ball(1, 1.1, -1, 1.7, 1.1, 2.6, "=#f4f6fa", { a: 16, b: 10 }); }); k.mark("doc29_claim", 162, 23, 38);
    // 韓雅筑的桌子：文件盤（最上面一封存證信函）、電話、名牌
    desk(218, 54); k.at(218, 0, 14, 8, () => F.office(k, { c: C3("#8a7fae", "#9086b0", "#6d6390"), c2: "#e6e0f4" })); k.at(203, Y1, 33, 4, () => { k.use("wood"); [[-6.4, .8, 13], [6.4, .8, 13]].forEach(([x, w, d]) => k.box(x, 0, 0, w, 3, d, "=#7a5a44", { r: .3, seg: 1 })); k.box(0, 0, 0, 13, .8, 13, "=#8a6850", { r: .2, seg: 1 }); k.box(0, 0, -6.2, 13, 3, .8, "=#7a5a44", { r: .3, seg: 1 }); k.use("paper"); [0, 1].forEach(i => k.box(i * .6, .9 + i * .5, i * .5, 10.6, .4, 11.6, "=#f4f0e4", { r: .1, seg: 1 })); }); paper(k, 203.6, Y1 + 2, 34, 0, 10.4, 12, ART2D.legal29); k.mark("o29_letter", 203, 25, 37); k.put("phone", 231, 32, { y: Y1, c: "#3a4152", ry: -14 }).put("deskLamp", 240, 28, { y: Y1, c: "#8a7fae", k: .3 }); k.at(219, Y1, 36, 0, () => F.deskplate(k, { w: 16, t: "韓雅筑" }));
    // 會客沙發、茶几
    k.put("rug", 48, 66, { w: 76, d: 44, c: C3("#c6cbe6", "#c8cde4", "#a9afce"), b: "#ffffff" }); k.put("sofa", 47, 51, { w: 58, n: 3, c: C3("#7a83c0", "#838bc0", "#5c64a0"), cu: ["#ff9dbb", "#ffd86a"] }); k.put("coffee", 47, 75, { w: 38, d: 13, h: 10.4, c: BLOND }); k.at(38, 10.4, 75, 0, () => F.cup(k, { c: "=#fbfaf5" })); k.at(58, 10.4, 75, 14, () => F.magazines ? F.magazines(k, {}) : F.book(k, { s: .9 }));
    // 右邊：待機的印表機、紙箱
    k.put("cabinet", 288, 67, { ry: -90, w: 34, d: 15, h: 15, c: "#ffffff", rows: [[1, 2, "s"]] }); k.at(288, 15, 67, -90, () => F.printer(k, {})); k.use("noline"); k.box(279.6, 21.4, 74, .5, .9, .9, "=#5fe08a", { r: .3, mat: "glow" }); k.put("plant", 293, 88, { kind: "palm", size: .7, pot: "#f4f0e6" });
    ceil(k, 80, 50, .85, "#fff8ec"); ceil(k, 214, 54, .85, "#fff8ec");
    return { ...OFFICE, view: 256, edge: k.d + 8, stand: { d29_logo: [92, 82], o29_schedpc: [130, 108], doc29_rundown: [108, 108], doc29_claim: [160, 108], o29_letter: [202, 108], o29_permit: [168, 72], o29_ranking: [200, 72], doc29_keys: [238, 72], doc29_ledger: [262, 84], doc29_profile: [286, 84] },
      poses: k.o.clip ? [] : [{ at: [140, 78], x: 147, z: 14 - sitz(k), up: k.v(2, .6), head: 0 }, { at: [46, 120], x: 47, z: 60, up: k.v(4.4, 2.4), head: 8 }, { at: [226, 116], x: 224, z: 58, head: -24 }] };
  }, o => (COURT29(o) ? "v" : ""));

  /* ---------- 茶水間：冰箱、流理台（快煮壺、水槽、瀝水架）、周邊的層架；垃圾桶、一箱聯名保溫杯 ---------- */
  const pantry = (k, o) => {
    const { C, cup } = o, WL = C3("#fff3e4", "#fbf0e2", "#f0e0cc", "#fff4e2"), MINT = C3("#bfe6d8", "#c5e4d9", "#a0cdbd", "#c6eedd"), FL = C3("#f0e6da", "#ece4d9", "#ded2c4", "#f6ecde"), CAB = C3("#ffc4d4", "#f8c8d4", "#eeb0c2"), H = 20, show = (st, f, p) => { const g = k.part(0, 0, 0, f, p); k.tick((t, q) => { g.visible = !!st(q || {}, t); }); return g; };
    k.room({ h: 62, wall: { c: WL, base: "#c9a688", crown: "#ffffff" }, floor: { kind: "lino", c: FL, c2: C3("#e6dacc", "#e4dacd", "#d2c5b5"), size: 22 }, lip: C3("#c9a688", "#cbac90", "#a98868"), win: [{ side: "R", z: 44, y: 20, w: 40, h: 28, view: SKY3.win("night", "city"), frame: "#ffffff", nx: 2 }] });
    // 流理台：粉紅色的櫃門、木頭檯面、薄荷綠的磁磚；上面的櫃子只有咖啡膠囊和綠茶包
    k.use("tile"); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) k.box(43.4 + i * 9.6, H + 1 + j * 9.4, .3, 9.2, 9, .6, sh(k.c(MINT), ((i + j) % 2) * .05), { r: .4, seg: 1 }); k.put("counter", 95, 7, { w: 116, d: 14, h: H, cab: CAB, c: BLOND, faces: 5 }); k.put("sink", 95, 6.6, { y: H, w: 22 });
    k.put("cabinet", 72, 5, { y: 43, w: 60, d: 9.4, h: 15, c: CAB, rows: [[1, 3, "d"]] }); k.use("wood"); k.box(126, 42.6, 4.8, 44, 1.6, 9, BLOND, { r: .5, seg: 1 }); [[110, "=#3f9a5a", "綠茶"], [118, "=#3f9a5a", "綠茶"], [130, "=#6a4a3a", "咖啡"], [138.4, "=#a8503c", "咖啡"]].forEach(([x, c, t]) => k.at(x, 44.2, 5, 0, () => { k.use("paper"); k.box(0, 0, 0, 7, 8, 5.4, c, { r: .4, seg: 1 }); k.pic(0, 2, 2.8, 5.8, 4, LINES("#fffdf4", [[t, 1, "#3a3040"]]), { k: 14 }); }));
    k.at(66, H, 7, -24, () => F.kettle(k, { c: "=#e8ecf0" }), 1.15); k.at(48, H, 6.4, 0, () => F.brewer(k, { w: 12, d: 10, h: 16, c: { toy: "=#ee8fa8", paper: "=#e898ac", comic: "=#f090aa", _: "=#d87490" } })); if (!C) k.mark("o29_kettle", 66, 34, 9);
    k.at(124, H, 7, 0, () => F.cuprack(k, { w: 28, d: 11, h: 4.4 })); [[114, "=#dfeaf2"], [133, "=#ffe3a8"]].forEach(([x, c]) => k.at(x, H + 4.8, 7, 0, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 5.4], [2.4, 5.4], [2.6, 0], [0, 0]].reverse(), c, { seg: 22, round: 1 }); }));
    // 凌晨多了一個剛洗好、倒扣著的保溫杯：杯底沒有標籤，杯身一塊草莓形狀的膠；水槽的濾網上卡著紅色的碎屑
    if (cup){ k.at(123.6, H + 5, 7.4, 6, () => F.berrymug(k, { flip: 1, mark: 1 })); k.use("noline"); [[120, 11.6], [125.6, 12.6], [128, 10.8]].forEach(([x, z], i) => { const d = k.part(x, H + 3, z, () => k.ball(0, 0, 0, .5, .7, .5, "=#a8dcf4", { a: 10, b: 8, mat: "gloss" }), { cast: false }); k.tick(t => { const u = (t * .7 + i * .34) % 1; d.position.y = H + 5 - 4 * u * u; d.visible = u < .9; }); }); k.use("paper"); [[-1.6, 0], [.4, 1], [1.6, -.8], [-.4, -1.4]].forEach(([x, z], i) => k.box(95 + x, H + .3, 7 + z, 1.7, .5, 1.3, i % 2 ? "=#ee3f46" : "=#d8303a", { r: .2, seg: 1 })); if (!C) k.mark("o29_rack", 124, 35, 10); }
    // 冰箱：門上一張可可寫的字條
    k.put("fridge", 17, 13, { w: 27, d: 23, h: 50, c: C3("#fdf6f0", "#f8f2ea", "#ece2d8") }); k.pic(17, 27, 26.4, 13, 13, ART2D.fridgenote29, { k: 14 }); k.use("plain"); k.ball(17, 39.4, 27, 1.2, 1.2, .7, "=#ee3f46", { a: 12, b: 8 }); if (!C) k.mark("d29_fridge", 17, 35, 28);
    // 周邊的層架、垃圾桶、一箱聯名保溫杯、飲水機
    k.at(184, 0, 0, 0, () => F.merchshelf(k, { w: 46, h: 24 })); if (!C) k.mark("d29_merch", 188, 47, 10); k.at(160, 0, 22, 0, () => F.capsulebin(k)); if (!C) k.mark("o29_trash", 160, 20, 26); show(q => !q.nobox, () => k.at(212, 0, 50, -4, () => F.cupcarton(k, { gone: 1 }))); if (!C) k.mark("o29_stock", 212, 18, 53); k.put("cooler", 224, 9, {});
    // 小圓桌、兩張凳子
    k.put("cafetable", 56, 52, { r: 11, h: 17, c: "#ffffff", edge: "#ff9dbb" }); [[36, 56], [73, 46]].forEach(([x, z], i) => k.put("stool", x, z, { h: 11, c: i ? "#8ad4ae" : "#ffd86a" })); k.at(54, 17, 52, 10, () => F.nibbles(k, { gone: 5 }), .7);
    k.put("mat", 118, 75, { w: 40, d: 10, c: "#c9a688" }); ceil(k, 80, 44, .85, "#fff8ec"); ceil(k, 186, 46, .7, "#fff8ec");
  };
  room("agency", "pantry", (k, ph) => {
    const C = k.o.clip; pantry(k, { C, cup: !C && (k.o.cup || ph > 0) });
    return { ...LIT, nightL: { ...LIT.nightL, land: "#c4a8a0" }, view: 226, edge: k.d + 8, stand: { d29_fridge: [38, 86], o29_kettle: [68, 82], o29_rack: [122, 82], o29_trash: [143, 92], d29_merch: [188, 86], o29_stock: [208, 130] }, poses: [] };
  });

  /* =========================================================
     海螺直播：一樓大廳（招牌、櫃台、大螢幕、門禁閘門、長椅）、值班室（在線人數的螢幕牆、三個螢幕的值班台、機櫃）
     ========================================================= */
  const SEAB = { toy: "=#3fb3c4", paper: "=#53b2c0", comic: "=#36b4cc", _: "=#2b95a8" }, PURP = { toy: "=#5a4aa8", paper: "=#6456a8", comic: "=#5646b4", _: "=#43358a" };
  room("platform", "lobby", (k, ph) => {
    const WL = C3("#e4f1f5", "#e4eef1", "#cfe0e6", "#eaf5f6"), let2 = asked("he2"), let3 = asked("he3"); k.room({ h: 68, wall: { c: WL, dado: { h: 9, c: SEAB, kind: "paint" }, base: "#2f6f7c", crown: "#ffffff" }, floor: { kind: "tile", c: C3("#eceff0", "#e8ebec", "#d6dcde", "#f2f1ea"), c2: C3("#dfe6e9", "#dde4e6", "#c8d1d5", "#e6e8e4"), size: 26 }, lip: SEAB, win: [{ side: "L", z: 44, y: 14, w: 52, h: 40, view: SKY3.win("night", "city"), frame: "#e9eef2", nx: 3 }], doors: { noc: { kind: "metal", c: C3("#8fa6b2", "#95a9b3", "#748b97"), frame: "#4f6a78", sign: "值班室", beyond: "#33405e" } } });
    k.at(48, 40, .2, 0, () => F.conchsign(k, { w: 76, h: 17 }));
    // 大螢幕：本週熱門
    k.at(142, 20, 0, 0, () => F.trendwall(k, { w: 66, h: 37, nx: 1, ny: 1, draw: ART2D.weekhot })); k.mark("o29_screen", 142, 42, 4);
    k.at(213, 41, 0, 0, () => { k.use("plain"); k.pic(0, 0, .6, 66, 8, cut((g, w, h) => T(g, "每一秒，都有人在看。", w / 2, h * .54, h * .76, "#4a5f9e", { b: 900 })), { cut: 1, k: 12 }); });
    // 櫃台：牌子、一顆服務鈴（旁邊一圈指紋）
    k.use("paint"); k.box(120, 0, 21, 66, 21, 13, "=#fbfaf5", { r: k.v(3, 1.4) }); k.box(120, 3, 27.4, 58, 13, .8, SEAB, { r: 1.2 }); k.use("noline"); k.box(120, 1, 28, 60, 1.2, .6, "=#bff4ff", { r: .3, seg: 1, mat: "glow" }); k.use("stone"); k.box(120, 21, 21, 69, 1.8, 15.4, C3("#d9e4ea", "#d8e2e7", "#c1ced5"), { r: k.v(.9, .4) }); k.at(112, 22.8, 21, 0, () => k.tilt(0, 0, 0, 0, -10, 0, () => { k.use("plain"); k.box(0, 0, 0, 31, 13.4, 1.2, "=#fffdf6", { r: .8 }); k.box(0, 0, -1.6, 14, 1, 6, "=#8f9aa4", { r: .3, seg: 1 }); k.pic(0, .7, .66, 29.6, 12, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .07, "#2b95a8"); [["夜間請按鈴", .3, .26, "#d8342c"], ["法務、公關", .6, .17, "#2b3350"], ["週一至週五 09:00–18:00", .83, .15, "#2b3350"]].forEach(([t, y, s, c]) => T(g, t, w / 2, h * y, h * s, c, { b: 900 })); }, { k: 14 }); })); k.at(137, 22.8, 23.6, 0, () => F.servicebell(k, {})); k.use("noline"); k.pic(137, 22.95, 23.8, 14, 11, cut((g, w, h) => { for (let i = 0; i < 11; i++){ const a = i * .571; g.save(); g.translate(w / 2 + Math.cos(a) * w * .38, h / 2 + Math.sin(a) * h * .38); g.rotate(a); for (let j = 1; j < 4; j++){ g.strokeStyle = "rgba(90,110,130,.55)"; g.lineWidth = h * .012; g.beginPath(); g.ellipse(0, 0, h * .022 * j, h * .03 * j, 0, 0, 7); g.stroke(); } g.restore(); } }), { cut: 1, lay: 1, k: 24 }); k.mark("d29_bell", 128, 33, 24);
    // 三道閘門（紅燈）；旁邊的寬通道開著
    k.at(212, 0, 28, 0, () => F.turnstile(k, { n: 4, gap: 14, d: 22, h: 18, c: "#e6edf2" })); k.use("noline"); for (let i = 0; i < 4; i++){ const l = k.part(212 + (i - 1.5) * 19.2, 18.4, 36, () => k.box(0, 0, 0, 3, .7, 3, "=#ff4a3a", { r: .3, seg: 1, mat: "glow" }), { cast: false }); k.tick(t => { l.scale.y = .5 + .5 * (Math.floor(t * 1.4) % 2); }); } k.mark("d29_gates", 212, 24, 30);
    // 長椅：何沛恩的相機包；信、手機要問過他才會拿出來
    k.put("bench", 40, 46, { w: 66, back: 1, c: SEAB }); k.at(83, 0, 54, 16, () => F.camerabag(k, {})); k.mark("doc29_sms2", 84, 15, 57); if (let2) k.at(57, 12.4, 48, -12, () => k.tilt(0, 0, 0, 0, -78, 0, () => { k.use("paper"); k.box(0, 0, 0, 8.4, 11, .3, "=#fffdf6", { r: .1, seg: 1 }); k.pic(0, .2, .2, 8, 10.6, ART2D.takedown29, { k: 14 }); })); k.mark("o29_takedown", 58, 17, 50); if (let3) k.at(13, 12.4, 49, 14, () => k.tilt(0, 0, 0, 0, -78, 0, () => { k.use("plain"); k.box(0, 0, 0, 5.4, 10.4, .9, "dark", { r: .7 }); k.pic(0, .5, .5, 4.7, 9.4, ART2D.sms29, { lit: 1, k: 20 }); })); k.mark("doc29_sms", 13, 18, 51);
    k.put("rug", 146, 64, { w: 64, d: 30, c: C3("#cfe9ef", "#cfe6eb", "#a9cfd8"), b: SEAB, kind: "none" }); k.use("noline"); k.pic(146, 1.5, 64, 25, 20, cut((g, w, h) => ART2D.conch(g, w / 2, h * .52, h * .44)), { cut: 1, lay: 1, k: 10 }); k.put("plant", 276, 76, { kind: "palm", size: .86, pot: "#fbfaf5" }).put("plant", 92, 9, { kind: "leaf", size: .62, pot: "#fbfaf5" });
    ceil(k, 70, 50, .9, "#f4fbff"); ceil(k, 206, 52, .9, "#f4fbff"); k.light(142, 40, 26, { c: "#c9b6ff", k: .3, s: 0 });
    return { ...LIT, nightL: { key: "#fff2dc", k: .74, sky: "#e4f0f8", land: "#8f9aa4", h: .78, env: .56 }, view: 250, edge: k.d + 8, stand: { o29_screen: [158, 100], d29_bell: [124, 98], d29_gates: [216, 108], o29_takedown: [58, 126], doc29_sms: [16, 126], doc29_sms2: [104, 118] },
      poses: k.o.clip ? [] : [{ at: [30, 114], x: 33, z: 49, up: k.v(1.8, .6), head: 14, ...(let3 ? { as: "sit" } : {}) }] };
  }, () => [asked("he2"), asked("he3")].map(Number).join(""));

  /* ---------- 值班室：左邊的螢幕＝串流設定、中間＝原始存檔、右邊＝留言紀錄 ---------- */
  room("platform", "noc", (k, ph) => {
    const WL = C3("#5a6590", "#626c92", "#454f78", "#5c68a0"), CP = C3("#4f5676", "#575d7a", "#3f4562", "#4f5884"); k.room({ h: 66, wall: { c: WL, dado: { h: 11, c: C3("#454e78", "#4d567c", "#353e62", "#465290"), kind: "panel" }, base: "#262c46", crown: "#7a86b4" }, floor: { kind: "carpet", c: CP, c2: C3("#484f6e", "#505672", "#393f5a", "#48507a"), size: 24 }, lip: "#262c46", doors: { lobby: { kind: "metal", c: C3("#8fa6b2", "#95a9b3", "#748b97"), frame: "#3a4464", beyond: "#e8f4f8", sign: "一樓大廳" } } });
    k.at(116, 14, 0, 0, () => F.trendwall(k, { w: 142, h: 44, draw: ART2D.viewers29 })); k.mark("o29_wall", 170, 50, 4);
    // 值班台：三個螢幕都朝著外面（值班的人坐在前面、面向牆壁的大螢幕）
    k.at(146, 0, 27, 0, () => F.nocdesk(k, { w: 174, d: 21, h: Y1 })); [[83, 8, ART2D.backend29], [122, 0, ART2D.streamshot({ gone: 1, top: "伺服器時間 2/17 22:09:30" })], [161, -8, ART2D.chatlog29]].forEach(([x, ry, f]) => k.at(x, Y1, 23, ry, () => F.monitor(k, { w: 30, h: 19, draw: f }))); [["doc29_backend", 83], ["cctv29_vod", 122], ["doc29_chat", 161]].forEach(([id, x]) => k.mark(id, x, 31, 26)); [[84, 34], [160, 34]].forEach(([x, z]) => k.at(x, Y1, z, 0, () => F.keyboard(k, {})));
    // 三個杯子、公司的杯墊；一碗吃完的泡麵
    [[196, 27, "=#ff9dbb", 0], [206, 31, "=#fbfaf5", 1], [216, 26, "=#8fd4e0", 0]].forEach(([x, z, c, full]) => { k.use("plain"); k.turn(x, Y1, z, [[0, 0], [3.6, 0], [3.6, .4], [0, .4]], SEAB, { seg: 24, round: 1 }); k.at(x, Y1 + .4, z, full ? 20 : -30, () => F.cup(k, { c, fill: full ? "#6a4128" : 0 }), 1.1); }); k.mark("d29_cups", 206, 26, 32); k.at(226, Y1, 32, 0, () => { k.use("paper"); k.turn(0, 0, 0, [[0, 0], [2.6, 0], [3.6, 5.4], [3.3, 5.4], [2.6, 1], [0, 1]], "=#ffce4a", { seg: 24, round: 1 }); k.use("wood"); S2.forEach(s => k.rod([s * .6, 5.6, -4.4], [s * 1, 5.9, 4.8], .3, "=#e6c890")); });
    [[102, 46, 168], [142, 45, 192]].forEach(([x, z, ry]) => k.at(x, 0, z, ry, () => F.office(k, { c: C3("#6f7cc0", "#7884c0", "#5560a0"), c2: "#c9d2f0" })));
    // 機櫃：燈一直閃
    [[254, 0], [273, 1]].forEach(([x, i]) => k.put("servers", x, 9.4, { w: 18, d: 15, h: 48, n: 7, c: i ? "#46506e" : "#3f4866" })); k.at(24, 0, 80, 0, () => {}); k.put("extinguisher", 47, 6, {}).put("cabinet", 266, 74, { w: 36, d: 13, h: 15, c: "#6a769e", rows: [[1, 3, "d"]] }); k.at(258, 15, 74, 0, () => F.carton(k, { w: 12, d: 9, h: 7 })); k.at(275, 15, 74, -12, () => F.plant(k, { kind: "snake", size: .4, pot: "#8fd4e0" }));
    k.light(116, 36, 30, { c: "#b9a8ff", k: .5, s: 0 }); k.light(122, 34, 40, { c: "#cfe6ff", k: .42, s: 0 }); k.light(232, 56, 52, { c: "#fff0dc", k: .5, s: 0 }); ceil(k, 232, 52, .5, "#f4f6ff");
    return { night: () => true, nightL: { key: "#dfe6ff", k: .56, sky: "#c4ccf0", land: "#6a6688", h: .7, env: .46 }, view: 250, edge: k.d + 8, stand: { doc29_backend: [83, 104], cctv29_vod: [122, 104], doc29_chat: [162, 104], o29_wall: [183, 106], d29_cups: [204, 104] },
      poses: k.o.clip ? [] : [{ at: [83, 104], act: "type", as: "reach" }, { at: [122, 104], act: "type", as: "reach" }, { at: [236, 106], x: 236, z: 50, head: -26 }] };
  });

  /* =========================================================
     澄港客運・調度室：窗外收班的車、GPS 大螢幕、晚班輪值表、調度台
     ========================================================= */
  const YARD = (g, w, h) => { grad(g, 0, 0, w, h * .6, ["#1c2444", "#39406a"]); [[.02, .3, .2], [.24, .2, .16], [.44, .34, .2], [.68, .24, .3]].forEach(([x, y, a], i) => { R(g, w * x, h * y, w * a, h * (.6 - y), i % 2 ? "#2a3052" : "#232946"); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) if ((r * 3 + q + i) % 4 === 0) R(g, w * (x + a * (.16 + q * .28)), h * (y + .04 + r * .07), w * a * .14, h * .035, "#ffd98a"); }); grad(g, 0, h * .58, w, h * .42, ["#4a5474", "#6a7694"]); for (let i = 0; i < 6; i++) P(g, [[w * (.02 + i * .19), h * .64], [w * (.035 + i * .19), h * .64], [w * (-.02 + i * .2), h], [w * (-.05 + i * .2), h]], "#f3efdc"); };
  room("bus", "bdesk", (k, ph) => {
    const GR = C3("#6fae92", "#79b196", "#549077", "#6cb496"), OR = C3("#ea9d5c", "#e8a46c", "#d47f40"), dry = !rainy(); k.room({ h: 66, wall: { c: C3("#f5ecd6", "#f3ebd8", "#eadfc4", "#fbf2da"), dado: { h: 15, c: GR, kind: "paint", rail: OR }, base: "#3f6a58", crown: "#fffaf0" }, floor: { kind: "terrazzo", c: C3("#c4c8c0", "#c8ccc4", "#aeb4aa", "#ccd0c2") }, lip: GR, win: [{ x: 45, y: 16, w: 74, h: 40, view: "none", frame: "#e4e9ee", nx: 2 }] });
    // 窗外：517 停好了（整面年貨大街的廣告），後面一台正要開進來，雨刷還在動
    k.pic(45, -44, -62, 150, 58, YARD, { lit: 1, k: 5 }); k.use("rough"); k.box(45, 6, -36, 150, 4, 54, C3("#5a6076", "#666b7e", "#484d60", "#565d78"), flat); k.at(24, 10, -22, 180, () => F.citybus(k, { no: "517", ad: ART2D.newyearad, wiper: dry ? 0 : 1, n: 0 }), .5); const back = k.part(0, 10, -22, () => k.at(0, 0, 0, 180, () => F.citybus(k, { no: "523", wiper: 1, n: 0 }), .5), { cast: false }); k.tick(t => { const u = Math.min(1, (t % 30) / 8); back.position.x = 122 + 130 * (1 - u) * (1 - u); }); k.mark("o29_buswin", 44, 38, 2);
    // GPS 大螢幕：12 路的路線、三台車
    k.at(136, 21, 0, 0, () => F.trendwall(k, { w: 90, h: 38, nx: 1, ny: 1, draw: ART2D.gps29 })); k.mark("doc29_gps", 134, 45, 4);
    // 晚班輪值表、時鐘、車鑰匙
    k.put("board", 215, 0, { y: 18, w: 34, h: 39, kind: "white" }); k.pic(215, 19.6, 1.95, 31, 36, ART2D.busroster29, { k: 14 }); k.mark("o29_busroster", 215, 40, 4); k.at(249, 20, .4, 0, () => F.keywall(k, { w: 22, h: 20, list: ["503", "508", "511", "514", "517", "523"], skip: 5 })); k.put("wallClock", 249, 1, { y: 52, r: 5.2, c: "=#549077" });
    // 調度台：兩個小螢幕、無線電、麥克風、一杯茶
    k.put("desk", 135, 28, { w: 128, d: 17, h: Y1, c: C3("#ecd9b6", "#ead8ba", "#dcc598"), l: "drawers", r: "drawers", back: 1, m: "=#fbf6ea" }); k.at(82, Y1, 25, 206, () => F.monitor(k, { w: 21, h: 13.4, back: 1, draw: ART2D.gps29 })); k.at(131, Y1, 25, 158, () => F.monitor(k, { w: 21, h: 13.4, back: 1, draw: ART2D.gps29 })); k.at(106, Y1, 26, 180, () => F.keyboard(k, {})); k.at(158, Y1, 28, -8, () => F.busradio(k, {})); k.mark("d29_radio", 158, 30, 31); k.at(181, Y1, 30, 0, () => F.cup(k, { c: "=#8ad4ae", fill: "#a8602a" })); k.at(118, Y1, 32, 8, () => F.ledger ? F.ledger(k, { w: 13, d: 9 }) : 0);
    k.at(104, 0, 11, 0, () => F.office(k, { c: "=#549077", c2: "#e8995a" })); 
    // 飲水機、司機休息的排椅、失物招領的箱子
    k.put("cooler", 273, 11, {}); k.put("waitseats", 38, 60, { n: 3, c: OR }); k.at(262, 0, 66, -14, () => { F.carton(k, { w: 24, d: 17, h: 14 }); k.pic(0, 4.8, 8.7, 16, 5.4, LINES("#fffdf6", [["失物招領", 1, "#d8302a"]]), { k: 14 }); k.use("fabric"); k.pad(-4, 11, 0, 9, 5, 8, "=#6fb0ea", { e1: .8, e2: .7 }); k.use("plain"); k.tilt(6, 8, -2, 0, -6, 9, () => { k.turn(0, 0, 0, [[0, 0], [1.6, .4], [1.5, 13], [.5, 15], [0, 15]], "=#33363f", { seg: 14 }); k.tube([[0, 14, 0], [0, 19, 0], [1.4, 20.6, 0], [2.8, 19.4, 0]], .5, "wood2"); }); });
    ceil(k, 80, 50, .85, "#f6fbf0"); ceil(k, 212, 50, .85, "#f6fbf0");
    return { night: () => true, nightL: { key: "#fff4dc", k: .8, sky: "#eef4ee", land: "#94988a", h: .82, env: .56 }, view: 250, edge: k.d + 8, stand: { doc29_gps: [134, 106], d29_radio: [160, 106], o29_busroster: [218, 74], o29_buswin: [44, 78] },
      poses: k.o.clip ? [] : [{ at: [104, 76], x: 104, z: 11 - sitz(k), up: k.v(2, .6), head: 0 }] };
  }, () => rainy() ? "r" : "");

  /* =========================================================
     鑑識中心：一排過敏原快篩（蕎麥那一盒拿下來了）；驗過瀝水架上的杯子以後，兩個保溫杯並排放在檯面上
     ========================================================= */
  room("lab", "lab29", (k, ph) => {
    const head = (g, w, h, t) => { R(g, 0, 0, w, h, "#10263a"); R(g, 0, 0, w, h * .17, "#1f4460"); T(g, t, w / 2, h * .09, h * .12, "#e8f6ff", { b: 900 }); }, KITS = ["花生", "蝦", "蛋", "牛奶", "蕎麥"];
    const CURVE = (g, w, h) => { head(g, w, h, "過敏原・標準曲線"); [0, 1, 2, 3].forEach(i => R(g, w * .12, h * (.3 + i * .17), w * .8, h * .008, "#24506f")); L(g, Array.from({ length: 22 }, (_, i) => { const u = i / 21; return [w * (.12 + u * .8), h * (.86 - .54 / (1 + Math.exp(-9 * (u - .5))))]; }), "#7fe0b0", h * .024); [.14, .34, .5, .66, .86].forEach(u => O(g, w * (.12 + u * .8), h * (.86 - .54 / (1 + Math.exp(-9 * (u - .5)))), h * .028, "#ffd35a")); };
    const PRINTS = (g, w, h) => { head(g, w, h, "指紋比對"); [.28, .72].forEach((x, i) => { g.save(); g.translate(w * x, h * .58); for (let j = 1; j < 8; j++){ g.strokeStyle = "#8fd8ff"; g.lineWidth = h * .014; g.beginPath(); g.ellipse(0, 0, w * .018 * j, h * .044 * j, .16 * (i ? 1 : -1), .3 + i * .3, 5.9); g.stroke(); } g.restore(); }); };
    const LISTS29 = (g, w, h) => { head(g, w, h, "送驗清單"); KITS.forEach((t, i) => { const y = h * (.27 + i * .135); R(g, w * .08, y, w * .84, h * .1, i % 2 ? "#17354d" : "#1b3d58"); T(g, t, w * .13, y + h * .053, h * .08, "#dff2ff", { a: "left", b: 800 }); RR(g, w * .74, y + h * .02, w * .14, h * .06, h * .02, i === 4 ? "#ffd35a" : "#4f7a96"); }); };
    const CUPS = ph && got("test29_rack") || ph && asked("test29_rack");
    const back = CG3.lab(k, ph, { screens: [CURVE, PRINTS, LISTS29], seat: [186, 46, 150], bench: q => {
      q.at(50, 18, 34, 0, () => F.allergykit(q, { list: KITS, out: 4, w: 40 })); q.at(79, 18, 37, -14, () => { q.use("plain"); q.box(0, 0, 0, 9.4, 5.6, 5, "=#fbfaf5", { r: .4, seg: 1 }); q.pic(0, .7, 2.56, 8.6, 4.2, LINES("#c98a4a", [["蕎麥", 1, "#ffffff"]]), { k: 18 }); }); q.mark("o29_strip", 52, 32, 36);
      if (CUPS) [[94, { flip: 1, tag: "MD-0412" }], [104.6, { flip: 1, mark: 1 }]].forEach(([x, m], i) => q.at(x, 18, 33, i ? 4 : -4, () => F.berrymug(q, m))); q.mark("o29_twocups", 100, 35, 34); } });
    return { ...back, poses: [...(back.poses || []), { at: [124, 118], x: 122, z: 59, head: -62, turn: 34 }, { at: [210, 96], x: 216, z: 47, head: -30 }] };
  }, () => got("test29_rack") || asked("test29_rack") ? "c" : "");
})();
