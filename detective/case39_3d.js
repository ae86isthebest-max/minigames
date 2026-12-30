/* =========================================================
   第 39 集（3D）：澄港國際會展中心（外面、大廳、走道和面對面的兩個轉角展位、七號展位、儲物間、監控室、卸貨區）；
   保險公司的理賠科、寶石鑑定所、珠寶工作室
   第一天陰天；第二天是開幕的早上（晴）。這一集的「你」是沈岳，陪著他走的是鄧主任
   ========================================================= */
(() => {
  const { sh } = K, { C3, sheet, cut, sitz, cast, opened, around, rig, ceil, pinned, sticky, scrib, doormat, frameway, pale } = NOTE3, room = NOTE3.room("laserhall"), got = NOTE3.got, F = FURN, { R, RR, O, P, L, T, V: grad } = ART2D, LINES = ART2D.lines, D = Math.PI / 180, S2 = [-1, 1], W39 = EP39.looks, { pov, within, soft, lerp, glide, vw, say: SAY, fade, either } = CLIP3.kit;
  const has39 = id => !!(typeof C39T !== "undefined" && C39T && C39T.has(id)), lookOf = id => (EP39.suspects.find(q => q.id === id) || {}).look, d3 = (id, o) => [lookOf(id), W39[id], W39[id + "C"]].forEach(q => { if (q) q.d3 = { ...(q.d3 || {}), ...o }; });
  // 衣服的顏色：夥伴的顏色（咖啡、白、亮藍、向日葵黃、酒紅…）別人不穿：展商的西裝是很深的藏青、助理的外套是灰藍、對面展位的老闆是深咖啡紫、鑑定師的實驗衣是淡淡的灰綠
  d3("deng", { coat: "=#474c58", bottom: "=#474c58", tie: "=#2f4372" }); d3("qi", { coat: "=#2b3a66", bottom: "=#2b3a66", tie: "=#4f8fd8", cut: "suit" }); d3("ke", { coat: "=#8fa6b4", cut: "open" }); d3("de", { top: "=#2c3d63" }); d3("yan", { coat: "=#4a2228", cut: "suit" }); d3("chi", { coat: "=#cfe0d8", top: "=#eef3f0", cut: "long" });
  ["guardC", "kunC"].forEach(id => { W39[id].d3 = { top: "=#2c3d63" }; }); W39.orgC.d3 = { coat: "=#b5694a", cut: "suit" }; W39.hideC.d3 = { coat: "=#8d949c", top: "=#8d949c", bottom: "=#2b3a66", cut: "zip", capColor: "=#33353c" };
  Object.values(EP39.world).forEach(w => (w && w.extras || []).forEach(e => { const c = { x39_ke: { coat: "=#8fa6b4", cut: "open" }, x39_jian: { top: "=#2c3d63" }, x39_kun: { top: "=#2c3d63" } }[e.id]; if (c && e.L) e.L.d3 = { ...(e.L.d3 || {}), ...c }; }));
  // 管理亭裡的人（原本只有文字）
  W39.lot = { skin: "#d8a880", hair: "#6a6a66", age: "old", hairStyle: "short", top: "=#7d9a86", bottom: "=#4a5260", hat: "cap", capColor: "=#5f7a68" };
  // 展場裡每一個人的脖子上都掛著證件；保全穿制服，不用掛
  const PASS = "=#ef9a3a", NOPASS = ["de", "x39_jian", "x39_kun", "x39_wu", "x39_wang", "lot", "guardC", "kunC", "hideC"], BADGE = { wear: q => NOPASS.includes(q.id) ? null : { pass: PASS } };
  const INK = "=#2b303c", WHITE = "=#fbfaf5", STEEL = { toy: "=#c3ccd6", paper: "=#c4ccd4", comic: "=#c8d2de", _: "=#aab4bf" }, NAVY = { toy: "=#2a5ab4", paper: "=#3f68a8", comic: "=#2f5fb8", _: "=#1f4488" }, WINE = { toy: "=#a83247", paper: "=#a03a4c", comic: "=#a83348", _: "=#7c2233" }, HALLW = C3("#f3f0e8", "#eeebe2", "#dedcd6", "#f5f1e4"), GREYW = C3("#c6cad0", "#c8cbd0", "#a9aeb6", "#ccced0"), BASEG = C3("#8d96a4", "#949ca8", "#747e8c", "#98a0ae");
  const DARKLIT = { toy: "=#3b4456", paper: "=#454e5e", comic: "=#3d4760", _: "=#2b3342" };

  // 藍色的保單夾（兩隻手抱在前面）
  CLIP3.ITEM.folder39 = { way: "up", c: "#2f6fd0", two: [3.4, -.4, 1], f(k){ k.tilt(0, -5.4, 1.4, 0, -12, 0, () => { k.use("leather"); k.box(0, 0, 0, 10.4, 13, 1.7, { toy: "=#3a78dc", paper: "=#4474c0", comic: "=#3a74dc", _: "=#2a5cb4" }, { r: .5 }); k.use("plain"); k.box(5, .7, 0, .7, 11.6, 1.1, "=#f7f4ea", { r: .1, seg: 1 }); k.pic(0, 6.4, .9, 6.4, 3.4, LINES("#fdfcf6", [["保單", 1, "#23407e"]]), { k: 26 }); }); } };
  /* ================= 會展中心：外面的廣場 =================
     左邊是停車場的入口（管理亭、柵欄），中間一條人走的小路通到後面；展廳的外牆掛著布條；第一天門口停著巡邏車，第二天是花籃和紅地毯 */
  const LOBBYIN = (g, w, h) => { grad(g, 0, 0, w, h, ["#fdf0d2", "#e8d6b4"]); R(g, 0, h * .72, w, h * .28, "#cfc4b0"); R(g, 0, h * .7, w, h * .03, "#a89a84"); R(g, w * .12, h * .46, w * .3, h * .3, "#5f7a9c"); R(g, w * .1, h * .44, w * .34, h * .05, "#f6f2e6"); R(g, w * .6, h * .2, w * .26, h * .3, "#8fb6d8"); R(g, w * .62, h * .23, w * .22, h * .24, "#dff0fa"); O(g, w * .82, h * .66, h * .09, "#6fae72"); R(g, w * .79, h * .7, w * .06, h * .1, "#c27a50"); };
  const PARKIN = (g, w, h) => { grad(g, 0, 0, w, h, ["#4a5060", "#33394a"]); P(g, [[0, h], [w, h], [w * .74, h * .5], [w * .26, h * .5]], "#5d6474"); [.3, .5, .7].forEach((x, i) => R(g, w * x - w * .06, h * .16 + (i % 2) * h * .05, w * .12, h * .03, "#fff2c4")); R(g, w * .47, h * .6, w * .06, h * .14, "#e8d48a"); R(g, w * .46, h * .8, w * .08, h * .2, "#e8d48a"); };
  room("hall", "front", (k, ph) => {
    const sky = ph ? "day" : "cloudy", W = k.w, Z = k.d, PAVE = C3("#e4dccb", "#dfdacb", "#cdc6b6", "#ecdfc8"), ASPH = { toy: "=#9a9fa8", paper: "=#a0a4aa", comic: "=#9aa0ac", _: "=#7a808a" };
    k.outdoor({ h: 70, z0: -34, far: SKY3.far(sky, "city"), fz: -84, fy: -40, fh: 190, out: 150 });
    k.floor({ kind: "tile", mat: "rough", c: PAVE, size: 26, vary: .04, x0: -156, x1: 468, z0: -34, z1: Z + 34, slab: 0 }); k.floor({ kind: "asphalt", c: ASPH, x0: 34, x1: 72, z0: -58, z1: Z + 34, slab: 0, y: .12 }); [34.6, 71.4].forEach(x => k.flat(x, .2, Z / 2 - 4, 1.2, Z + 66, "=#f2ecd8")); [18, 44, 70, 96].forEach(z => k.flat(53, .2, z, 1.8, 11, "=#f0d470")); k.floor({ kind: "tile", mat: "rough", c: PAVE, size: 26, x0: 78, x1: 104, z0: -86, z1: -34, slab: 0, y: -.02 });
    // 停車場的門口：灰色的牆、一個暗暗的洞、藍色的牌子
    k.at(0, 0, -34, 0, () => { k.wallRun({ a: -156, b: 78, h: 47, c: GREYW, base: BASEG, crown: "#dde2e8", open: [[34, 72, 0, 33]] }); k.doorway(34, 72, 33, { kind: "none", frame: "#e8c23a", view: PARKIN, deep: 20 }); k.use("plain"); k.box(53, 35, .6, 46, 9, 1.4, NAVY, { r: .6 }); k.pic(53, 35.8, 1.42, 44, 7.4, (g, w, h) => { R(g, 0, 0, w, h, k.c(NAVY)); RR(g, w * .05, h * .1, h * .8, h * .8, h * .14, "#ffffff"); T(g, "P", w * .05 + h * .4, h * .54, h * .74, "#2a5ab4", { b: 900 }); T(g, "停車場入口", w * .6, h * .54, h * .62, "#ffffff", { b: 900 }); }, { k: 16 }); });
    // 小路兩邊的牆：愈後面愈低（不擋天空）
    const slope = (x, c, top) => { k.use("rough"); k.S.push(x + 1, 0, 0, -90); k.plate(0, 0, 0, [[-86, 0], [x > 80 ? -2 : -34, 0], [x > 80 ? -2 : -34, top], [-86, top - (x > 80 ? 66 : 41)]], 2, k.c(c), { bev: 0 }); k.S.pop(); }; slope(77, sh(k.c(GREYW), -.12), 45); slope(94, sh(k.c(HALLW), -.12), 67);
    k.at(85.6, .1, -8, 0, () => k.pic(0, 0, 0, 11, 22, cut((g, w, h) => { const c = "rgba(255,255,255,.95)"; O(g, w * .5, h * .14, w * .17, c); L(g, [[w * .5, h * .24], [w * .5, h * .56]], c, w * .2); L(g, [[w * .16, h * .4], [w * .5, h * .3], [w * .84, h * .42]], c, w * .12); L(g, [[w * .5, h * .56], [w * .24, h * .92]], c, w * .13); L(g, [[w * .5, h * .56], [w * .78, h * .9]], c, w * .13); }), { lay: 1, cut: 1, k: 10 })); 
    // 管理亭（裡面坐著一個人；看紀錄的時候，他把螢幕轉過來）、柵欄
    const turn = opened(k, "doc39_park", "read", 20, 86); k.at(16, 0, -10, 0, () => F.parkbooth39(k, { w: 32, turn })); k.at(36, 0, -7, 0, () => F.boomgate39(k, { w: 30 }));
    // 展廳的外牆：白色的鋁板、一排高高的窗、玻璃門（門上貼著一張紙）
    const win = [[106, 150], [212, 256], [268, 312], [324, 368], [380, 424]]; k.wallRun({ a: 94, b: 468, h: 70, c: HALLW, pat: "board", pc: "=" + sh(k.c(HALLW), -.05), pw: 27, base: BASEG, crown: "#f7f7f2", open: [[160, 200, 0, 40], ...win.map(([a, b]) => [a, b, 5, 38])] });
    win.forEach(([a, b]) => k.window3({ x: (a + b) / 2, y: 5, w: b - a, h: 33, view: LOBBYIN, frame: "#6d7a8c", nx: 2, ny: 1, deep: 5 }));
    k.doubleDoor(160, 200, 40, { c: "=#7f8c9e", glass: 1, frame: "#5f6d80", deep: 26, view: LOBBYIN, leaf: (q, w, h, s) => { if (s < 0){ q.use("paper"); q.box(-.6, 15.4, .1, 10.4, 12.4, .3, WHITE, { r: 0, seg: 1 }); q.pic(-.6, 15.8, .3, 9.8, 11.6, ART2D.note39door, { k: 30 }); [-1, 1].forEach(e => q.box(-.6 + e * 4.2, 27, .4, 2.6, 1.4, .2, "=#f2d67a", { r: 0, seg: 1 })); } } }, "lobby");
    // 布條：兩端用繩子綁著；右下角印著一顆藍色的寶石
    k.use("fabric"); k.box(180, 42.4, 1.7, 146, 17.4, .8, WHITE, { r: .1, seg: 1 }); k.pic(180, 42.8, 2.2, 144.6, 16.6, ART2D.expo39, { k: 9 }); k.use("thin"); S2.forEach(s => [44, 58].forEach(y => k.tube([[180 + s * 73, y, 2], [180 + s * 77, y + 1, 1.4], [180 + s * 80, y + 1.6, .6]], .3, "=#8a94a4", { seg: 5 })));
    if (!ph){ k.at(244, 0, 38, 0, () => F.car(k, { kind: "patrol", W: 28, face: -1, plate: "警用 107" })); k.pic(212.5, 9.6, 52.7, 13, 2.8, cut((g, w, h) => T(g, "港濱派出所", w / 2, h * .54, h * .92, "#2650b0", { b: 900 })), { cut: 1, k: 34 }); }
    // 花台、旗桿；第二天：花籃、紅地毯
    k.at(308, 0, 12, 0, () => { F.flowerbed(k, { w: 40, d: 15, h: 7, c: BASEG, f: ["#ff8aa6", "#fffaf0", "#ffd24a"], seed: 5 }); }); [[290, "#2a5ab4", "珠寶展"], [326, "#e0a63a", "開幕"]].forEach(([x, c, t], i) => { k.use("metal"); k.at(x, 0, 24, 0, () => { k.blob(0, 0, 10, 10); k.turn(0, 0, 0, [[0, 0], [3.4, 0], [3.4, 1.4], [0, 2]], "=#8f949c", { seg: 18 }); k.rod([0, 0, 0], [0, 58, 0], .8, STEEL, { seg: 10 }); const g = k.part(.8, 32, 0, () => { k.use("fabric"); k.box(6.4, 0, 0, 12.6, 24, .4, "=" + c, { r: .2, seg: 1 }); k.pic(6.4, 1, .3, 11.4, 22, cut((q, w, h) => [...t].forEach((e, j) => T(q, e, w / 2, h * (j + .55) / t.length, Math.min(w * .84, h * .9 / t.length), "#ffffff", { b: 900 }))), { cut: 1, k: 16 }); }); k.tick(u => { g.rotation.y = Math.sin(u * 1.1 + i) * .16 - .12; }); }); });
    if (ph){ k.at(180, .2, 5, 0, () => F.runway39(k, { w: 32, d: Z + 26 })); [[104, ["鴻圖大展", "生意興隆"], 3], [144, ["駿業宏開", "財源廣進"], 7], [216, ["光耀澄港", "開幕誌慶"], 5], [263, ["大展鴻圖", "萬事如意"], 9]].forEach(([x, t, seed], i) => k.at(x, 0, i % 3 ? 9 : 12, 0, () => F.openbasket39(k, { t, seed, cs: i % 2 ? ["#ffffff", "#ff8aa6", "#ffd24a", "#c88ae0"] : undefined }), .84)); }
    k.mark("doc39_park", 12, 26, 2); k.mark("d39_gate", 54, 18, -5); k.mark("d39_bann", 238, 50, 4); k.mark("d39_door", 169, 22, 3); k.mark("d39_pcar", 240, 15, 53); k.mark("d39_fl1", 216, 38, 18);
    return { ...SKY3.light(sky), view: 262, fit: 146, edge: Z + 24, up: 16, tags: { lobby: [186, 36, 3] }, ...BADGE, stand: { d39_bann: [212, 96], d39_gate: [54, 92], d39_fl1: [190, 100] }, people: o => [{ id: "lot", L: W39.lot, x: 14, y: 70 - 12, act: got("doc39_park") ? "idle" : "sit", up: k.v(-2, .6), head: 12 }] };
  });

  /* ================= 大廳 =================
     左邊是超商（在閘門的外面）；入口的閘門（要刷參展證）、旁邊的推桿門（出口，不用刷）；服務台（登記簿、探測棒）、平面圖、公布欄 */
  const AISLEIN = (g, w, h) => { grad(g, 0, 0, w, h, ["#8f9bb0", "#b4bdcb"]); R(g, 0, h * .66, w, h * .34, "#8a93a6"); P(g, [[0, h * .3], [w * .34, h * .4], [w * .34, h * .72], [0, h * .84]], "#2f5fb0"); P(g, [[w, h * .3], [w * .66, h * .4], [w * .66, h * .72], [w, h * .84]], "#8e2f40"); R(g, w * .34, h * .4, w * .32, h * .32, "#d9dee6"); L(g, [[w * .1, h], [w * .38, h * .72]], "#f0c93a", h * .014); L(g, [[w * .9, h], [w * .62, h * .72]], "#f0c93a", h * .014); [.36, .5, .64].forEach(x => R(g, w * x - w * .05, h * .12, w * .1, h * .025, "#fffbe8")); };
  room("hall", "lobby", (k, ph) => {
    const W = k.w, Z = k.d, H = 60, WALL = C3("#f6ecd8", "#f0e8d8", "#e6dcc8", "#f8ecd2"), TERR = C3("#e9e0d0", "#e3dccf", "#d3cabb", "#eee2cc"), GRN = { toy: "=#2f9a5c", paper: "=#469a68", comic: "=#33a062", _: "=#23804a" };
    k.room({ h: H, wall: { c: WALL, base: BASEG, crown: "#ffffff", dado: { h: 12, c: C3("#c9d3de", "#c8d0da", "#b4c0cc", "#ced6e0"), kind: "panel", rail: "#ffffff" } }, floor: { kind: "terrazzo", c: TERR, size: 32, vary: .03 }, lip: C3("#c9d3de", "#c8d0da", "#b4c0cc", "#ced6e0"), holes: [[8, 88, 0, 43]], ways: [{ at: [159, 179], H: 43, kind: "metal", c: { toy: "=#8fa3b8", paper: "=#97a6b6", comic: "=#93a6bc", _: "=#7a8c9e" }, frame: "#5f6d80", hinge: "l", knob: 0, deep: 3 }], doors: { aisle: { kind: "none", x: 126, w: 46, H: 43, frame: "#3c5f9c", view: AISLEIN, deep: 26 }, front: { kind: "none" } }, win: [{ side: "R", z: 44, y: 16, w: 58, h: 30, view: SKY3.win(ph ? "day" : "cloudy", "city"), frame: "#6d7a8c", nx: 3, ny: 1, deep: 4 }] });
    // 超商：綠色的招牌、開到半夜的燈、冰櫃（最上面一排是罐裝咖啡）、一小截櫃台
    k.at(48, 0, 0, 0, () => { const D3 = -30; k.floor({ kind: "tile", c: "#f3f4f0", size: 12, x0: -40, x1: 40, z0: D3, z1: 0, slab: 0, y: .04 }); k.use("plain"); k.box(0, 0, D3 - 1, 82, 36, 2, "=#f2f5ee", { r: 0, seg: 1 }); [[-41, 0], [41, 0]].forEach(([x]) => { [[-30, -21, 36], [-21, -10, 40], [-10, -4, 44]].forEach(([a, b, h]) => k.box(x, 0, (a + b) / 2, 2, h, b - a, "=#e6ebe0", { r: 0, seg: 1 })); });
      k.at(14, 0, D3 + 5.6, 0, () => { k.use("paint"); k.box(0, 0, 0, 46, 33, 10, "=#dfe5ea", { r: .5 }); k.pic(0, 2.6, 5.1, 43, 29, ART2D.drinks39, { lit: 1, k: 10 }); [-7.2, 7.2].forEach(x => { k.box(x, 2, 5.4, 1, 30, .7, k.c(STEEL), { r: .2, seg: 1 }); }); [-1.9, 1.9].forEach(x => 0); });
      k.at(-26, 0, D3 + 8, 0, () => { k.use("wood"); k.box(0, 0, 0, 22, 17, 13, "=#f3efe2", { r: .5 }); k.box(0, 17, 0, 23, 1.4, 14, "=#dfe5ea", { r: .3 }); k.use("plain"); k.box(0, 6, 6.6, 22.2, 3, .3, GRN, { r: 0, seg: 1 }); k.at(-3, 18.4, -1, 180, () => F.till(k, {}), .62); k.at(7.4, 18.4, 1, 0, () => { k.box(0, 0, 0, 5.4, 5, 5, "=#f0a64a", { r: .4, seg: 1 }); }); });
      k.at(-26, 0, D3 + .4, 0, () => { k.use("wood"); [22, 28.6].forEach(y => k.box(0, y, 2, 24, .8, 4, "=#e6e0d0", { r: .1, seg: 1 })); k.use("noline"); for (let i = 0; i < 8; i++) [22.8, 29.4].forEach((y, j) => k.box(-10 + i * 2.9, y, 2, 2.2, 3.4 + (i * 5 + j) % 3 * .5, 2.4, ["=#e8584a", "=#f2c23a", "=#3f8fd0", "=#6ab86a", "=#f6f0e2"][(i + j * 2) % 5], { r: .2, seg: 1 })); });
      k.light(0, 36, -12, { c: "#f2fbff", k: .34, s: 0, a: 0 }); });
    frameway(k, 8, 88, 43, GRN); k.use("plain"); k.box(48, 44.4, 1.6, 86, 11.4, 3, GRN, { r: .8 }); k.box(48, 53.2, 3.1, 84, 1.2, .5, "=#ffffff", { r: .2, seg: 1 }); k.pic(48, 45.2, 3.24, 82, 8, (g, w, h) => { R(g, 0, 0, w, h, k.c(GRN)); T(g, "每日便利", w * .42, h * .54, h * .84, "#ffffff", { b: 900 }); RR(g, w * .72, h * .16, w * .18, h * .7, h * .16, "#ffd24a"); T(g, "24H", w * .81, h * .54, h * .52, "#22603a", { b: 900 }); }, { lit: 1, k: 12 });
    // 閘門：兩條可以走的通道；上面藍色的牌子
    k.at(126, 0, 12, 0, () => F.turnstile(k, { n: 3, gap: 17.4, d: 22, open: 0 })); frameway(k, 103, 149, 43, "#3c5f9c"); k.use("plain"); k.box(126, 44.4, 1.2, 50, 11.4, 1.6, NAVY, { r: .6 }); k.pic(126, 45, 2.12, 48, 10.2, LINES("#2a5ab4", [["展廳 A　入口", 1, "#ffffff"], ["請刷參展證", .62, "#ffe39a"]]), { k: 16 });
    // 推桿門（出口）：一條紅色的推桿、上面綠色的燈
    k.at(169, 0, .4, 0, () => { k.use("plain"); k.box(0, 17, .8, 15.4, 3, 1.8, { toy: "=#e8453c", paper: "=#d84a42", comic: "=#e8453c", _: "=#cc342c" }, { r: .7 }); S2.forEach(s => k.box(s * 7.2, 16.4, .4, 2, 4.2, 1.8, STEEL, { r: .4, seg: 1 })); k.pic(0, 25, .16, 13, 6, LINES("#fbfaf5", [["推", 1, "#c22a22"]]), { k: 24 }); }); k.at(169, 45, 1.4, 0, () => F.exitlamp(k, { w: 17, h: 7, t: "出口" }));
    // 平面圖、公布欄
    k.at(209, 24, 0, 0, () => { k.use("plain"); k.box(0, -1, .8, 38, 26, 1.2, "=#5f6d80", { r: .5 }); k.pic(0, .2, 1.46, 35.6, 23.6, ART2D.plan39, { k: 14 }); }); k.at(284, 15, 0, 0, () => { F.board(k, { w: 44, h: 36, kind: "cork", papers: [] }); }); pinned(k, 275, 20, 19, 26, ART2D.rule39, -.6, 2.4); pinned(k, 296, 19.4, 17, 23, ART2D.signs39, 1, 2.2);
    // 服務台：登記簿、探測棒；第二天多了彩帶和剪刀
    k.at(224, 0, 31, 0, () => F.counter(k, { w: 68, d: 17, h: 21, c: "#f4efe2", cab: k.v("#5f86c0", "#4a6c9e"), faces: 0 })); k.pic(224, 6, 40, 40, 9, cut((g, w, h) => T(g, "服　務　台", w / 2, h * .54, h * .8, "#ffffff", { b: 900 })), { cut: 1, k: 14 }); k.at(209, 21.2, 33, 0, () => F.ledger(k, { w: 17, d: 11, c: "#2f5f9c", l: ART2D.leave39l, r: ART2D.leave39r })); k.at(244, 21.2, 34, -6, () => F.metalwand39(k, {}), .9); k.at(196, 21.2, 27, 160, () => F.keyphone(k, {}), .8); k.at(252, 21.2, 26, -14, () => F.pens(k, {}));
    if (ph) k.at(227, 21.2, 30, 0, () => F.ribbons39(k, {}), .74);
    // 等候的椅子、盆栽；第二天的花籃
    k.at(24, 0, 62, 60, () => F.waitseats(k, { n: 3, u: 13, c: "#5f8fc8" })); k.at(313, 0, 9, 0, () => F.plant(k, { kind: "snake", size: .9, pot: "#f0ece0" })); k.at(302, 0, 66, 0, () => F.plant(k, { kind: "leaf", size: .95, pot: "#f0ece0" })); if (ph) [[24, 24, 14], [303, 40, -14]].forEach(([x, z, r], i) => i && k.at(x, 0, z, r, () => F.openbasket39(k, { t: ["鴻圖大展", "開幕誌慶"], seed: 6 }), .84));
    k.near(() => k.at(160, .1, Z - 9, 0, () => doormat(k, 0, 0, 40, 12, "#7f93ad"))); ceil(k, 70, 40); ceil(k, 226, 44);
    k.mark("d39_shop", 62, 28, -18); k.mark("doc39_entry", 126, 21, 21); k.mark("d39_exit", 169, 31, 3); k.mark("d39_plan", 214, 36, 2.4); k.mark("doc39_rule", 276, 40, 3); k.mark("doc39_leave", 209, 24, 34); k.mark("d39_wand", 245, 24.6, 35); k.mark("d39_ribbon", 227, 26, 32);
    return { ...SKY3.inside(ph ? "day" : "cloudy"), view: 250, tags: { aisle: [126, 36, 2] }, gates: { aisle: { r: [112, 82, 28, 9], at: [126, 104], hit: [102, 18, 48, 66] } }, ...BADGE, stand: { d39_shop: [58, 78], d39_exit: [168, 76], d39_plan: [184, 80], doc39_entry: [126, 100], doc39_leave: [208, 110], d39_wand: [242, 110], d39_ribbon: [226, 110], doc39_rule: [282, 74] }, poses: [{ at: [224, 70], x: 224, z: 13, head: 0 }, { at: [180, 104], x: 176, z: 42, head: 30, as: "idle" }], hold: q => q.id === "rao" && "stand+hold@folder39" };
  });

  /* ================= 展場的走道 =================
     七號（深藍）和十二號（酒紅）是面對面的兩個轉角展位，中間隔著一條往後的小走道；前面是大走道。
     q：C＝片段（看得到前面和上面）、n＝夜裡只剩小燈、d2＝開幕的那一天（七號的燈關著、展櫃蓋著黑布、到處是花籃）、
        ban＝立牌的位置（[x, z, 高, 轉幾度] 或 (t, o) => 同樣的四個數；0 度＝字朝著走道。預設壓在黃線上、背面朝著走道和鏡頭）、marks:0 地毯上沒有拖痕、open／gem／off(t, o)＝七號展櫃的門、裡面的東西、雷射停了、seal、dust、
        dot(t, o)＝十二號玻璃上的一點反光（[左右, 高, 多亮]）、cloth:0、cat:0 十二號的櫃台收起來、more(k) */
  const C7 = [122, 28], C12 = [273, 26], C12R = -40, BAN = [110, 50, 0, 180], BX = 180, CX = 212;
  const NAVYP = { toy: "=#2d55a8", paper: "=#3c639e", comic: "=#3059ae", _: "=#1f4180" }, WINEP = { toy: "=#97334a", paper: "=#963e50", comic: "=#983650", _: "=#70223a" }, CARP = C3("#a3abb9", "#a5acb8", "#868f9f", "#aeb4c0"), CARP7 = { toy: "=#5b82c4", paper: "=#6384b8", comic: "=#5c84c8", _: "=#43689f" }, CARP12 = { toy: "=#b8566a", paper: "=#b0596a", comic: "=#ba566c", _: "=#93394d" }, TAPEY = "=#f4c931", PARTI = C3("#e6e8ec", "#e4e6ea", "#cdd1d8", "#ebeae6");
  const NIGHTH = { night: () => true, nightL: { key: "#b8c4ee", k: .4, sky: "#98a6da", land: "#585e78", h: .56, env: .34 } };
  // 背板上的四道海浪（一道比一道短）、金屬字、金色的線
  const waves39 = (k, x, y, w, dy, n = 4) => { k.use("plain"); for (let i = 0; i < n; i++){ const W = w * (1 - i * .2); k.tube(Array.from({ length: 17 }, (_, j) => [x + W * j / 16, y - i * dy + Math.sin(j * 1.12 + i) * .9, 1.1]), .6, "=#7fc0ee", { seg: 6 }); } };
  const name7 = (k, x, y, w) => { k.pic(x, y, .7, w, w * .19, ART2D.name39("藍澤珠寶", "#fbf4e0"), { cut: 1, k: 12 }); k.use("gold"); k.box(x, y - 2.4, .6, w, .9, .7, "gold", { r: .2, seg: 1, mat: "gold" }); };
  // 上面的燈光桁架和天花板（只有看高處和過場的時候才畫）
  const RIG39 = { cam3: [75, 78, 92], cam5: [285, 78, 92], vent: [196, 100, 8] };
  const topworks = (k, n) => { k.use("plain"); k.box(192, 0, -92, 1300, 104, 2, n ? "=#2a3044" : "=#7f8ba0", { r: 0, seg: 1, mat: "glow" }); k.box(192, 100, 40, 1300, 2, 280, n ? "=#20263a" : "=#c9ced6", { r: 0, seg: 1, mat: "glow" }); for (let x = -260; x < 640; x += 56) k.box(x, 99.7, 40, 1.4, .5, 280, n ? "=#333b54" : "=#b1b8c3", { r: 0, seg: 1, mat: "glow" }); if (!n) [-60, 60, 150, 260, 380].forEach(x => k.box(x, 99.4, 30, 9, .8, 120, "=#fffdf2", { r: 0, seg: 1, mat: "glow" }));
    [18, 92].forEach(z => k.at(192, 78.4, z, 0, () => F.truss39(k, { w: 760 }))); [-60, 150, 250, 430].forEach(x => k.at(x, 78.4, 55, 90, () => F.truss39(k, { w: 76 }))); };
  const AISLE = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, H = 60, n = q.n, d2 = q.d2, low = (f, on) => { const g = k.part(0, 0, 0, f); k.tick((t, o) => { g.visible = !C && !o.set && !(E3.closer && E3.closer()); }); };
    // 地毯：大走道灰色、七號藍色、十二號酒紅色；交界貼著黃色的膠帶
    k.floor({ kind: "carpet", c: CARP, x0: C ? -260 : -8, x1: C ? W + 260 : W + 8, z0: -92, z1: Z + (C ? 130 : 8), slab: C ? 0 : undefined }); const cz = (c, a, b) => k.floor({ kind: "carpet", c, x0: a, x1: b, z0: -2, z1: 49, slab: 0, y: .16 }); cz(d2 && !C ? sh(k.c(CARP7), -.08) : CARP7, C ? -30 : -8, BX); cz(CARP12, CX, C ? W + 40 : W + 8);
    const tape = (x0, x1, z0, z1) => k.flat((x0 + x1) / 2, .3, (z0 + z1) / 2, x1 - x0, z1 - z0, TAPEY); tape(C ? -30 : -8, BX + 2.6, 49, 51.8); tape(BX, BX + 2.6, -24, 49); tape(CX - 2.6, C ? W + 40 : W + 8, 49, 51.8); tape(CX - 2.6, CX, -24, 49);
    // 兩邊的牆：左邊回到閘門，右邊是監控室的門（門邊一台讀卡機）
    if (!C) k.room({ h: H, back: 0, wall: { c: PARTI, base: BASEG, crown: "#ffffff" }, tall: 0, lip: BASEG, doors: { lobby: { kind: "none", H: 46, frame: "#3c5f9c", view: LOBBYIN, deep: 14 }, control: { kind: "skip" }, booth: { kind: "skip" }, dock: { kind: "none" } }, ways: [{ side: "R", at: [60, 86], H: 45, kind: "flat", c: { toy: "=#8fa0b4", paper: "=#97a5b4", comic: "=#93a4ba", _: "=#7b8b9e" }, frame: "#5f6d80", hinge: "l", to: "control", beyond: "#dfe6ee" }] });
    // 背板：深藍色的布（字、海浪、一扇漆成一樣藍的門）；酒紅色的布（金色的招牌）；上面一條白色的框
    const pan = (a, b, c, open) => k.wallRun({ a, b, h: H, c, mat: "plain", base: sh(k.c(c), -.24), crown: "#eef1f5", open }); pan(C ? -30 : -8, BX, d2 && !C ? sh(k.c(NAVYP), -.06) : NAVYP); pan(CX, C ? W + 40 : W + 8, WINEP); if (C){ k.use("plain"); [[-30, -160, "=#8a93a2"], [W + 40, W + 170, "=#a3a08f"]].forEach(([a, b, c]) => { k.box((a + b) / 2, 0, -4, Math.abs(b - a), H, 8, c, { r: .4, seg: 1 }); }); }
    waves39(k, 12, 47, 40, 6.4); name7(k, 98, 33, 60); k.use("plain"); [[-9.6, 0, .5, 41], [9.6, 0, .5, 41], [0, 40.6, 19.6, .5]].forEach(([x, y, w, h]) => k.box(134 + x, y, .3, w, h, .5, sh(k.c(NAVYP), -.34), { r: 0, seg: 1 })); k.ball(141, 20, 1.2, 1, 1, .9, "=#c9d4e4", { a: 12, b: 8 });
    k.use("plain"); k.box(322, 27, .8, 94, 19, 1.6, sh(k.c(WINEP), -.3), { r: .7 }); k.pic(322, 27.8, 1.74, 91, 17.4, (g, w, h) => { R(g, 0, 0, w, h, sh(k.c(WINEP), -.3)); T(g, "A-12", w * .13, h * .42, h * .46, "#ffe08a", { b: 900 }); T(g, "瑞昌珠寶", w * .6, h * .42, h * .68, "#ffd35e", { b: 900 }); R(g, w * .05, h * .76, w * .9, h * .03, "#d9ab40"); T(g, "高雄　創立 1978", w * .6, h * .89, h * .16, "#ffe7ad", { b: 800 }); }, { k: 12 });
    // 中間的小走道：後面隔板、滅火器、展位號碼的牌子
    k.use("plain"); const end = C ? 60 : 38; k.box((BX + CX) / 2, 0, -27, CX - BX + 4, end, 2, PARTI, { r: .2, seg: 1 }); [BX - 1, CX + 1].forEach((x, i) => { if (C) k.box(x, 0, -13, 2, H, 27, i ? sh(k.c(WINEP), -.1) : sh(k.c(NAVYP), -.1), { r: 0, seg: 1 }); else { k.S.push(x + 1, 0, 0, -90); k.plate(0, 0, 0, [[-26, 0], [0, 0], [0, 59], [-26, 38]], 2, i ? sh(k.c(WINEP), -.12) : sh(k.c(NAVYP), -.12), { bev: 0 }); k.S.pop(); } }); k.at(204, 0, -20, 0, () => F.extinguisher(k, {}), .9);
    k.at(196, 20, -25.8, 0, () => { k.use("plain"); k.box(0, 0, 0, 25, 12, .8, WHITE, { r: .4, seg: 1 }); k.pic(0, .4, .5, 24, 11.2, (g, w, h) => { R(g, 0, 0, w, h, "#fbfaf5"); R(g, 0, 0, w / 2, h, "#2a5ab4"); R(g, w / 2, 0, w / 2, h, "#8e2f42"); T(g, "07", w * .25, h * .42, h * .5, "#ffffff", { b: 900 }); T(g, "12", w * .75, h * .42, h * .5, "#ffffff", { b: 900 }); P(g, [[w * .1, h * .82], [w * .3, h * .72], [w * .3, h * .92]], "#ffffff"); P(g, [[w * .9, h * .82], [w * .7, h * .72], [w * .7, h * .92]], "#ffffff"); }, { k: 18 }); });
    // 七號：櫃台、展櫃和四支雷射柱、水景
    k.at(32, 0, 15, 0, () => F.counter(k, { w: 46, d: 14, h: 21, c: "#f7f4ea", cab: NAVY, faces: 0 })); k.at(24, 21.2, 16, 0, () => F.prices39(k), .6); k.at(45, 21.2, 14, 8, () => F.backpack(k, { c: "#7f8a94" }), .62); if (!n && !d2) k.at(38, 21, 18, -10, () => F.keyphone && null);
    if (d2 && q.cloth !== 0 && !C || q.cloth) k.at(C7[0], 0, C7[1], 0, () => F.casecloth39(k, {})); else k.at(C7[0], 0, C7[1], 0, () => F.gemcase39(k, { t: "海之淚", seal: q.seal ?? "cut", dust: q.dust ?? !C, open: q.open, gem: q.gem })); k.at(C7[0], 0, C7[1], 0, () => F.laserring39(k, { off: q.off || (() => !!d2) })); k.at(162, 0, 22, 0, () => F.seabowl39(k, { w: 32, d: 15, card: 0 }));
    // 十二號：轉了一個角度的展櫃（紅寶石的項鍊，玻璃乾淨得幾乎看不見）、櫃台（飯店的帳單、一塊絨布）
    k.at(C12[0], 0, C12[1], C12R, () => { F.gemcase39(k, { c: WINE, v: { toy: "=#3a2430", paper: "=#43303a", comic: "=#3c2632", _: "=#24141c" }, neck: 1, gem: () => 1, t: "A-12", seal: 1 }); F.laserring39(k, {}); if (!C) k.tall(() => {}); });
    k.at(340, 0, 14, 0, () => F.counter(k, { w: 54, d: 14, h: 21, c: "#f7f0e2", cab: WINE, faces: 0 })); if (q.cat !== 0){ [[-3.4, 0, -6], [3.8, 1, 5]].forEach(([x, i, r]) => k.at(338 + x, 21.3, 15, r, () => { k.use("paper"); k.box(0, 0, 0, 7.4, .16, 9.6, WHITE, { r: 0, seg: 1 }); k.pic(0, .2, 0, 7.2, 9.4, ART2D.hotel39(i), { lay: 1, k: 34 }); })); k.at(357, 21.2, 13, -8, () => { k.use("fabric"); k.pad(0, 0, 0, 9, 1.4, 7, "=#e8c86a", { e1: .7, e2: .5 }); }); k.at(322, 21.2, 12, 10, () => F.gemtray ? F.gemtray(k, {}) : 0, .7); }
    // 七號的立牌：從背板前面一直拖到黃線上，地毯上兩道一公尺半的拖痕
    if (q.marks !== 0) S2.forEach(s => k.pic(BAN[0] + s * 8, .24, 31, 2.6, 36, cut((g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(24,44,96,.12)"); v.addColorStop(1, "rgba(24,44,96,.55)"); g.fillStyle = v; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) R(g, w * .1, h * (i + .4) / 9, w * .8, h * .012, "rgba(255,255,255,.3)"); }), { lay: 1, cut: 1, k: 8 }));
    const bg = k.part(0, 0, 0, () => F.pullbanner39(k, {})), bp = typeof q.ban === "function" ? q.ban : () => q.ban || BAN; k.tick((t, o) => { const [x, z, y = 0, r = 0] = bp(t, o); bg.position.set(x, y, z); bg.rotation.y = r * D; });
    // 三號、五號鏡頭和通風口：平常畫在後面的桁架上；抬頭看的時候是真的天花板
    low(() => { k.at(192, 56.4, 6, 0, () => F.truss39(k, { w: 398, h: 4 })); k.at(RIG39.cam3[0], 56.6, 7, 0, () => F.ceilcam39(k, { n: 3, look: 26 })); k.at(RIG39.cam5[0], 56.6, 7, 0, () => F.ceilcam39(k, { n: 5, look: -8 })); k.use("plain"); k.box(196, 41, 1.6, 33, 18, 9, "=#f2f1ec", { r: k.v(.9, .4) }); k.at(196, 50, 6.1, 0, () => F.airvent39(k, { w: 15.4, line: () => got("o39_vent") })); });
    if (C) topworks(k, n); else k.tall(() => { topworks(k, n); k.at(RIG39.vent[0], RIG39.vent[1] - .4, RIG39.vent[2], 0, () => k.tilt(0, 0, 0, 0, 90, 0, () => F.airvent39(k, { w: 16, line: () => got("o39_vent") }))); k.at(RIG39.vent[0], 0, RIG39.vent[2] + 12, 0, () => k.tilt(0, 0, 0, 0, -6, 0, () => F.ladder(k, { w: 15, h: 92, c: "#c3ccd6" }))); });
    if (C) [["cam3", 3, 26], ["cam5", 5, -8]].forEach(([id, no, look]) => { if (q.see !== id) k.at(...RIG39[id], 0, () => F.ceilcam39(k, { n: no, look })); }); else k.tall(() => [["cam3", 3, 150], ["cam5", 5, 190]].forEach(([id, no, look]) => k.at(...RIG39[id], 0, () => F.ceilcam39(k, { n: no, look }))));
    // 花籃
    if (d2) [[196, 6, ["鴻圖大展", "生意興隆"], 4], [366, 40, ["光耀澄港", "開幕誌慶"], 8], [10, 40, ["駿業宏開", "財源廣進"], 6]].forEach(([x, z, t, seed]) => k.at(x, 0, z, x > 300 ? -16 : x < 60 ? 14 : 0, () => F.openbasket39(k, { t, seed }), .78));
    // 燈：兩個展位各一盞；七號的在第二天關著
    if (!n){ k.light(122, 50, 46, { c: "#fff0d0", k: d2 ? 0 : .34, s: 0, a: 0 }); k.light(290, 50, 46, { c: "#fff0d0", k: .34, s: 0, a: 0 }); } if (q.more) q.more(k);
    return { ...(n ? NIGHTH : SKY3.inside("day")), view: 256, ...BADGE };
  };
  room("hall", "aisle", (k, ph) => {
    const RM = AISLE(k, { d2: ph });
    // 十二號展櫃的玻璃上：你自己、鄧主任、背後的整個七號展位
    k.tall(() => k.at(C12[0], 0, C12[1], C12R, () => k.pic(-2, 17.6, 10.5, 16, 17, ART2D.reflect39({ cloth: ph }), { cut: 1, k: 22 })));
    k.mark("o39_banner", BAN[0], 36, BAN[1] + 2); k.mark("o39_vent", 196, 50, 8); k.mark("d39_cam3", 75, 52, 11); k.mark("d39_cam5", 285, 52, 11); k.mark("d39_s12", 342, 37, 3); k.mark("d39_c12", 270, 37, 30); k.mark("d39_line", 40, 1, 50.4); k.mark("doc39_hotel", 339, 24, 16);
    return { ...RM, block: [[-8, 0, BX, 45], [C12[0] - 18, C12[1] - 20, C12[0] + 18, C12[1] + 14]], gates: { booth: { r: [126, 106, 50, 8], at: [152, 124], hit: [126, 62, 52, 44] } }, tags: { booth: [152, 3, 47], lobby: [4, 40, 74], control: [380, 40, 73] },
      stand: { o39_banner: [96, 128], d39_cam3: [76, 126], d39_cam5: [292, 122], o39_vent: [196, 122], d39_c12: [256, 112], doc39_hotel: [338, 98], d39_s12: [320, 108], d39_line: [40, 126] }, poses: [{ at: [244, 92], x: 300, z: 32, head: -26 }],
      peeks: { o39_banner: { eye: [58, 88, 124], yaw: -33, pitch: 31, fov: 44, me: 0 }, o39_vent: { eye: [196, 82, 19], pitch: -58, fov: 58, me: 0 }, d39_cam3: { eye: [66, 44, 128], yaw: -12, pitch: -38, fov: 40, me: 0 }, d39_cam5: { eye: [292, 44, 132], yaw: 10, pitch: -38, fov: 40, me: 0 }, d39_c12: { eye: [242, 36, 63], yaw: -40, pitch: 12, fov: 38, me: 0 } } };
  });

  /* ================= 七號展位的裡面 =================
     q：C＝片段、n＝夜裡、d2＝第二天（燈關著、黑布）、door／open／gem／off(t, o)＝儲物間的門、展櫃的門、櫃裡的東西、雷射停了、maint(t, o)＝控制盒在維修模式、seal、dust、bgem(t, o)＝水裡那一顆拿走了、
        ban＝立牌在哪裡（預設不在這裡面）、bag:0、more(k) */
  const K7 = [116, 26], BOWL = [208, 27];
  const BOOTH = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, H = 60, d2 = q.d2, n = q.n, pc = d2 && !C ? sh(k.c(NAVYP), -.06) : NAVYP, X1 = C ? W + 230 : W + 120;
    k.floor({ kind: "carpet", c: CARP, x0: C ? -160 : -8, x1: X1, z0: -40, z1: Z + (C ? 130 : 8), slab: C ? 0 : undefined }); k.floor({ kind: "carpet", c: d2 && !C ? sh(k.c(CARP7), -.08) : CARP7, x0: -8, x1: W + 4, z0: -2, z1: 83, slab: 0, y: .16 }); k.floor({ kind: "carpet", c: CARP12, x0: W + 44, x1: X1, z0: -2, z1: 83, slab: 0, y: .16 });
    const tape = (x0, x1, z0, z1) => k.flat((x0 + x1) / 2, .3, (z0 + z1) / 2, x1 - x0, z1 - z0, TAPEY); tape(-8, W + 7, 83, 86); tape(W + 4, W + 7, -24, 83); tape(W + 41, X1, 83, 86); tape(W + 41, W + 44, -24, 83);
    // 背板：右邊有一扇漆成一樣藍的門（儲物間）
    k.room({ h: H, wall: { c: pc, mat: "plain", base: sh(k.c(pc), -.24), crown: "#eef1f5" }, side: { c: pc, base: sh(k.c(pc), -.24) }, right: 0, tall: C ? 0 : 78, lip: 0, doors: { store: { kind: "flat", x: 170, w: 21, H: 43, c: "=" + sh(k.c(pc), .03), frame: "=" + sh(k.c(pc), -.16), knob: 0, hinge: "r", beyond: "#c9a878", leaf: (g, w, h) => { g.use("metal"); g.ball(-w / 2 + 3, 20, 1.2, 1.2, 1.2, 1, "=#d5dde8", { a: 14, b: 10 }); }, ...(q.dopt || {}) }, aisle: { kind: "none" } } });
    if (!C) k.near(() => { k.use("plain"); [[-8, 108], [156, W + 6]].forEach(([a, b]) => k.box((a + b) / 2, -1.6, Z + 4.4, b - a, 3.2, 7, CARP, { r: .4, seg: 1 })); });
    // 右邊隔著小走道，是十二號
    k.use("plain"); k.box(W + 6, 0, -4, 4, H, 8, pc, { r: .3, seg: 1 }); k.wallRun({ a: W + 44, b: X1, h: H, c: WINEP, mat: "plain", base: sh(k.c(WINEP), -.24), crown: "#eef1f5" }); k.use("plain"); k.box(W + 25, 0, -27, 40, C ? H : 38, 2, PARTI, { r: .2, seg: 1 }); k.at(W + 66, 0, 26, C12R, () => F.gemcase39(k, { c: WINE, v: { toy: "=#3a2430", paper: "=#43303a", comic: "=#3c2632", _: "=#24141c" }, neck: 1, gem: () => 1, t: "A-12", seal: 1 }));
    waves39(k, 12, 47, 46, 6.4); name7(k, 104, 32, 62);
    // 櫃台：白色的檯面；右邊的下面是空的，裡面有一個灰色的控制盒，檯面板的底下貼著一張黃色的便條紙（要蹲下來才看得到）
    const CW = 66, CX0 = 8, CY = 21; k.use("wood"); k.box(CX0 + CW / 2, CY - 1.8, 29, CW + 2, 2, 19, "=#f8f4ea", { r: .6 }); k.box(CX0 + 21, 0, 29, 42, CY - 1.6, 16, NAVY, { r: .5 }); k.box(CX0 + CW - 1, 0, 29, 2, CY - 1.6, 16, NAVY, { r: .3 }); k.box(CX0 + 54, 0, 21.6, 24, CY - 1.6, 1.4, sh(k.c(NAVY), -.14), { r: .1, seg: 1 }); k.box(CX0 + 54, 0, 29, 23, 1.4, 15, sh(k.c(NAVY), -.2), { r: .1, seg: 1 }); k.box(CX0 + 21, 2, 37.1, 38, 15, .4, sh(k.c(NAVY), .08), { r: .2, seg: 1 });
    k.at(63, 1.4, 28, 0, () => F.laserbox39(k, { maint: q.maint })); k.use("paper"); k.tilt(63, CY - 1.95, 33.4, 0, 90, 0, () => { k.box(0, -3.4, -.02, 7.8, 6.8, .1, "=#ffe27a", { r: 0, seg: 1 }); k.pic(0, -3.2, .1, 7.4, 6.4, ART2D.code39, { k: 30 }); });
    k.at(22, CY + .2, 29, 0, () => F.prices39(k), .92); if (q.bag !== 0) k.at(57, CY + .2, 28, 10, () => F.backpack(k, { c: "#7f8a94" }), .8); k.at(39, CY + .2, 32, 8, () => { k.use("plain"); k.box(0, 0, 0, 9, .6, 6.6, "=#2a3f74", { r: .3, seg: 1 }); k.pic(0, .66, 0, 8, 5.8, LINES("#fbfaf5", [["藍澤珠寶", 1, "#23407e"], ["型錄 2027", .7, "#8a94a4"]]), { lay: 1, k: 24 }); });
    // 展櫃、雷射柱、上面的投射燈；水景
    const cov = q.cloth ?? (d2 && !C); if (cov) k.at(K7[0], 0, K7[1], 0, () => F.casecloth39(k, {})); else k.at(K7[0], 0, K7[1], 0, () => F.gemcase39(k, { t: "海之淚", seal: q.seal ?? "cut", dust: q.dust ?? !C, open: q.open, gem: q.gem }));
    k.at(K7[0], 0, K7[1], 0, () => F.laserring39(k, { off: q.off || (() => !!d2), hit: q.hit })); k.at(BOWL[0], 0, BOWL[1], 0, () => F.seabowl39(k, { w: 58, gone: q.bgem }));
    k.at(K7[0] + 8, 57.4, 9, 0, () => F.spots39(k, { w: 24, n: 2, on: () => !d2 && !n })); if (!n && !d2) k.light(K7[0], 48, 44, { c: "#fff0d0", k: .4, s: 0, a: 0 });
    if (q.ban){ const g = k.part(0, 0, 0, () => F.pullbanner39(k, {})), bp = typeof q.ban === "function" ? q.ban : () => q.ban; k.tick((t, o) => { const [x, z, y = 0, r = 0] = bp(t, o); g.position.set(x, y, z); g.rotation.y = r * D; }); }
    if (d2 && !C) k.at(242, 0, 64, -18, () => F.openbasket39(k, { t: ["光耀澄港", "開幕誌慶"], seed: 8 }), .78);
    if (C) topworks(k, n); if (q.more) q.more(k);
    return { ...(n ? NIGHTH : SKY3.inside("day")), view: 240, ...BADGE };
  };
  room("hall", "booth", (k, ph) => {
    const RM = BOOTH(k, { d2: ph, door: 0, bgem: () => got("o39_vase"), hit: () => 0 });
    k.mark("o39_case", 116, 30, 37); k.mark("o39_laser", 99, 34, 42); k.mark("doc39_code", 63, 12, 34); k.mark("o39_price", 20, 25, 30); k.mark("doc39_print", 57, 32, 32); k.mark("o39_vase", 200, 17, 30); k.mark("d39_card", 233, 19, 32); k.mark("d39_logo", 90, 38, 3); k.mark("d39_sdoor", 168, 30, 3); k.mark("d39_spot", 124, 53, 13); k.mark("d39_wave", 24, 42, 3);
    return { ...RM, tags: { store: [178, 46, 2] }, block: [[244, -30, 420, 120]],
      stand: { o39_case: [110, 118], o39_laser: [88, 112], doc39_code: [66, 112], o39_price: [22, 112], doc39_print: [50, 114], o39_vase: [202, 110], d39_card: [230, 108], d39_logo: [92, 80], d39_sdoor: [168, 78], d39_spot: [140, 82], d39_wave: [30, 74] }, poses: [{ at: [150, 94], x: 164, z: 34, head: -26 }, { at: [40, 72], x: 38, z: 9, head: 0 }, { at: [156, 120], x: 142, z: 62, head: -128 }],
      peeks: { doc39_code: { eye: [62, 5, 57], pitch: -25, fov: 50, me: 0 } } };
  });

  /* ================= 後面的三間：儲物間、監控室、卸貨區 =================
     都沒有窗戶：白天晚上一樣亮。q：C＝片段（有天花板、前面的牆可以拿掉）、ids＝線索的名字（不給就不畫星星）、more(k) */
  const BACKL = { night: () => false, dayL: { key: "#fff2da", k: .84, sky: "#eceef2", land: "#a49684", h: .84, env: .56 } }, CTRLL = { night: () => false, dayL: { key: "#eaf1ff", k: .78, sky: "#dfe7f4", land: "#8a8f9c", h: .82, env: .56 } }, DOCKL = { night: () => false, dayL: { key: "#fff6e4", k: .88, sky: "#e8eef6", land: "#a4a09a", h: .86, env: .58 } };
  const PLY = { toy: "=#dfbf94", paper: "=#d8bd97", comic: "=#dcc098", block: "=#cdb08e", _: "=#c4a47c" }, PLYD = { toy: "=#c39a68", paper: "=#bd9b70", comic: "=#c09a6c", _: "=#96744c" }, CONC = C3("#b9b8b6", "#bab8b4", "#929294", "#c0bdb8");
  const LIDC = n => n ? "=#5c5a62" : "=#e6e2d8", lid39 = (k, y, n, z1 = 60) => { k.use("plain"); k.box(k.w / 2, y, (k.d + z1) / 2 - 10, k.w + 40, 2, k.d + z1 + 20, LIDC(n), { r: 0, seg: 1, mat: "glow" }); }

  /* ---------- 儲物間 ----------
     兩坪大、沒有窗戶的木板間。門在左前方，往裡面開著，看得到門裡面的鐵扣；門的斜對角＝最裡面的牆角，地上鋪著壓平的紙箱。
     bolt(t, o)＝鐵扣拉上多少、coat(t, o)＝衣架上掛著灰外套、bed(t, o)／trash(t, o)／phone(t, o)＝紙箱、塑膠袋、充電的手機在不在、shut＝門關著 */
  const STORE = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, id = q.ids || {}, mk = (n, x, y, z) => { if (id[n]) k.mark(id[n], x, y, z); }, some = (f, get) => { if (!get) return f(); const g = k.part(0, 0, 0, f); k.tick((t, o) => { g.visible = !!get(t, o); }); };
    k.room({ h: 60, wall: { c: PLY, pat: "board", pc: PLYD, pw: 56, base: BASEG, crown: "#eef1f5" }, floor: { kind: "lino", c: CONC, size: 38 }, lip: BASEG, side: { c: PLY }, gap: [[14, 48]], doors: { booth: { kind: "none" } } });
    // 鋁框：每一片木板中間一根柱子；牆上一支長長的日光燈
    k.use("metal"); [56, 112, 168].forEach(x => k.box(x, 0, .8, 2.2, 60, 1.6, STEEL, { r: .3, seg: 1 })); k.use("plain"); k.box(112, 53.6, 1.6, 46, 3, 3, "=#f4f5f2", { r: .5 }); k.box(112, 52.4, 2, 43, 1.8, 2, "=#fffbe6", { r: .6, mat: "glow" });
    // 門：往裡面開著，看得到裡面的那一面（橫拉的鐵扣、喇叭鎖）
    const leaf = () => { const c = k.c(NAVYP); k.use("paint"); k.box(-15.6, 0, 0, 31, 43, 1.8, c, { r: .5 }); k.at(-15.6, 0, -.95, 180, () => { k.use("paint"); [[4, 16], [23, 16]].forEach(([y, h]) => { k.box(0, y, .1, 24, h, .4, sh(c, .06), { r: .3, seg: 1 }); }); k.use("metal"); k.ball(11.6, 20.6, 2.4, 1.6, 1.6, 1.5, STEEL, { a: 16, b: 10 }); k.rod([11.6, 20.6, .2], [11.6, 20.6, 2], .7, STEEL, { seg: 10 }); k.at(8, 25.4, .4, 0, () => F.slidebolt39(k, { on: q.bolt })); }); };
    k.at(47.4, 0, Z - 1, q.shut ? 0 : -128, leaf); mk("latch", 63.4, 28, 58); k.near(() => { k.use("paint"); k.box(49.4, 0, Z + 2, 3, 44, 5, sh(k.c(NAVYP), -.2), { r: .4 }); k.box(12.6, 0, Z + 2, 3, 13, 5, sh(k.c(NAVYP), -.2), { r: .4 }); });
    // 左邊：備品的架子；中間：釘在牆上的桿子和一支衣架
    k.at(33, 0, 8.6, 0, () => F.spares39(k, { w: 42 })); mk("shelf", 33, 31, 16); k.at(88, 45, .8, 0, () => F.hangrod39(k, { w: 34, coat: q.coat })); mk("hang", 97, 38, 8);
    // 三個疊起來的紙箱，後面塞著一個打了結的塑膠袋
    k.at(136, 0, 17, 0, () => F.boxstack39(k, { t: ["藍澤　展示架", "藍澤　燈具", "藍澤　型錄"] }), .92); mk("cart", 128, 34, 28); some(() => k.at(163, 0, 9.4, 14, () => F.shopbag39(k), .86), q.trash); mk("receipt", 163, 9, 12);
    // 最裡面的牆角：壓平的紙箱、插座上的充電器
    some(() => { k.at(197, .1, 13.4, 0, () => F.bedbox39(k)); }, q.bed); k.at(216, 8, 0, 0, () => F.charger39(k)); mk("store", 194, 3, 15);
    // 別的東西：靠著牆的隔板、一捲剩下的藍地毯、掃把
    k.at(4.4, 0, 34, 90, () => { k.use("plain"); [[0, 40, 0], [2, 37, 2.6]].forEach(([x, h, z], i) => k.tilt(x, 0, z, 0, -7, 0, () => k.box(0, 0, 0, 26, h, 1.4, i ? "=#e4e7ec" : k.c(CARP7), { r: .3, seg: 1 }))); });
    k.use("fabric"); k.turn(W - 8.4, 0, 64, [[0, 0], [5.4, 0], [5.4, 34], [4.8, 34.4], [0, 34.4]], k.c(CARP7), { seg: 20, round: 1 }); k.ring(W - 8.4, 34.5, 64, 3.2, .5, sh(k.c(CARP7), -.24), { rx: 90, a: 22, b: 5 }); k.ring(W - 8.4, 34.5, 64, 1.4, .4, sh(k.c(CARP7), -.24), { rx: 90, a: 16, b: 5 }); k.put("broom", W - 8, 46, { ry: -90 });
    if (C) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
  };
  room("hall", "store", (k, ph) => { STORE(k, { bolt: opened(k, "d39_latch", "look", 82, 128), ids: { store: "o39_store", receipt: "doc39_receipt", hang: "d39_hang", latch: "d39_latch", cart: "d39_cart", shelf: "d39_shelf" } });
    return { ...BACKL, ...BADGE, stand: { o39_store: [190, 94], doc39_receipt: [164, 90], d39_hang: [90, 78], d39_latch: [82, 128], d39_cart: [130, 100], d39_shelf: [34, 84] } }; });

  /* ---------- 監控室 ----------
     後面的牆是六格的螢幕牆，前面一張長長的控制台；左邊的門通往展廳（門邊一台讀卡機）；右邊是鐵櫃和廁所。
     微波爐在前面的矮櫃上，正好在控制台的背後：站在那裡等的人，背對著螢幕牆。
     list＝六格的畫面、keys(t, o)＝鑰匙箱的門、green(t, o)＝讀卡機亮綠燈、file(t, o)＝鐵櫃的抽屜拉開、mw＝{ open, lit }、stool＝鐵櫃前面的摺疊椅、chair2＝第二張椅子 */
  const consoledesk39 = (k, w) => { const c = k.c({ toy: "=#66748e", paper: "=#6c788c", comic: "=#697792", _: "=#4c586e" }), top = k.c({ toy: "=#dde3ea", paper: "=#d8dce2", comic: "=#e0e6ee", _: "=#c4ccd6" }); k.blob(0, 0, w + 9, 32); k.use("paint"); S2.forEach(s => k.box(s * (w / 2 - 9), 0, 0, 18, 16.4, 21, c, { r: .6 })); k.box(0, 0, -9.4, w - 2, 16.4, 1.6, sh(c, -.16), { r: .2, seg: 1 }); k.box(0, 16, .6, w, 1.7, 24, top, { r: .5 });
    // 後面一排斜斜的面板：小燈、推桿、按鈕
    k.tilt(8, 17.4, -7.6, 0, -42, 0, () => { k.use("paint"); k.box(0, 0, 0, w - 34, 7.4, 2, c, { r: .7 }); k.use("plain"); for (let i = 0; i < 12; i++){ const x = -w / 2 + 24 + i * (w - 48) / 11; if (i % 4 === 3){ k.box(x, 1.6, 1.1, .7, 4.4, .4, INK, { r: .1, seg: 1 }); k.box(x, 2.4 + i % 3, 1.3, 2.2, 1.2, 1, "=#f2f5f8", { r: .3, seg: 1 }); } else { k.box(x, 4, 1.1, 2.6, 1.8, .7, ["=#ffcf4a", "=#7fd3ff", "=#ff8a6a"][i % 3], { r: .4, seg: 1 }); k.box(x, 1.2, 1.1, 2.6, 1.8, .7, "=#e6ebf2", { r: .4, seg: 1 }); } } }); };
  const CTRL = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, id = q.ids || {}, mk = (n, x, y, z) => { if (id[n]) k.mark(id[n], x, y, z); }, CW = C3("#b6c6dc", "#bac7d6", "#98a7bb", "#c0cde0"), CF = C3("#6f7d94", "#76828f", "#535f73", "#7d8aa0");
    k.room({ h: 60, wall: { c: CW, base: "#5b6a80", crown: "#eef1f5", dado: { h: 13, c: "#8296b0", kind: "paint", rail: "#5b6a80" } }, floor: { kind: "carpet", c: CF }, lip: "#5b6a80", side: { c: CW }, ...pale(k, "#c2cee0", "#94a5bc", { h: 13, kind: "paint" }), doors: { aisle: { kind: "skip" } }, ways: [{ side: "L", at: [26, 50], H: 45, kind: "flat", c: { toy: "=#8fa0b4", paper: "=#97a5b4", comic: "=#93a4ba", _: "=#7b8b9e" }, frame: "#5f6d80", to: "aisle", ...(q.door || {}) }, { side: "T", at: [252, 276], H: 44, kind: "flat", c: "#d9e0e8", frame: "#8a98aa", hinge: "r", deep: C ? 26 : 3, ...(C ? { to: "wc" } : {}) }], ...(q.room || {}) });
    // 螢幕牆
    k.at(116, 15.6, 0, 0, () => F.cells39(k, { w: 124, h: 41, list: q.list || [] })); mk("c3", 75, 46, 5); mk("c5", 116, 46, 5); mk("room", 157, 46, 5); mk("reflect", 116, 26, 5);
    // 控制台：系統的螢幕、鍵盤、桌上電話、值勤簿、麥克風
    k.at(116, 0, 14, 0, () => consoledesk39(k, 126)); k.put("monitor", 66, 9.6, { y: 17.6, w: 25, h: 15, draw: q.log || ART2D.log39, ry: 8 }); mk("laser", 66, 27, 11); k.put("keyboard", 71, 20, { y: 17.7 }); k.put("mouse", 86, 20, { y: 17.7 }); k.at(98, 17.7, 17, -6, () => F.keyphone(k, { c: INK }));
    k.at(121, 17.8, 18, 4, () => F.ledger(k, { w: 17, d: 11, c: "#2f4668", l: ART2D.guard39l, r: ART2D.guard39r })); mk("book", 121, 19, 18); k.put("pens", 107, 9.4, { y: 17.7 }); k.use("plain"); k.box(170, 17.6, 16, 6.4, 1.4, 5, INK, { r: .5 }); k.tube([[170, 19, 15.4], [170, 23, 15], [169.4, 26, 16.4]], .45, "=#59647a", { seg: 7 }); k.ball(169.3, 26.6, 17, 1.2, 1.2, 1.6, INK, { a: 12, b: 8 });
    if (q.chair !== 0) k.at(q.cx ?? 84, 0, 38, 180 + (q.cr || 0), () => F.office(k, { c: "=#39465e", c2: "=#4f7fc4" })); if (q.chair2) k.at(149, 0, 38, 180 + (q.chair2 || 0), () => F.office(k, { c: "=#39465e", c2: "=#4f7fc4" }));
    // 桌子旁邊的垃圾桶：最上面兩個疊在一起的紙杯，杯套上寫著 7
    k.at(42, 0, 11, 0, () => { k.put("bin", 0, 0, { junk: [], c: "#6b7a90" }); k.tilt(0, 9.6, .4, 0, 10, -14, () => { F.papercup(k, { c: "#b98a5a" }); k.at(0, 1.7, 0, 0, () => F.papercup(k, { c: "#b98a5a" })); k.pic(0, 3.2, k.id === "block" ? 1.96 : 1.86, 2.6, 2.2, cut((g, w, h) => T(g, "7", w / 2, h * .54, h * .98, "#1d222e", { b: 900 })), { cut: 1, k: 40 }); }, 1); }); mk("bin", 42, 15, 12);
    // 左邊的牆：鑰匙箱、門邊的讀卡機
    k.at(20, 21, 0, 0, () => F.keybags39(k, { open: q.keys, out: q.keys })); mk("keys", 20, 34, 8); k.at(0, 23, 17, 90, () => { k.use("plain"); k.box(0, 0, .8, 6, 9, 1.6, INK, { r: .8 }); k.box(0, 1.2, 1.5, 3.6, 3.4, .5, "=#5f6c84", { r: .4, seg: 1 }); const [r, g] = ["=#ff4a34", "=#4fe08a"].map(c => k.part(0, 6.8, 1.7, () => k.ball(0, 0, 0, 1.1, 1.1, .6, c, { a: 14, b: 8, mat: "glow" }), { cast: false })), f = q.green || (() => 0); k.tick((t, o) => { const v = f(t, o) > .4; r.visible = !v; g.visible = v; }); }); mk("cdoor", 2.4, 30, 20);
    // 右邊：鐵櫃（人事資料）、廁所、時鐘、滅火器；牆角上面一支對著控制台的鏡頭
    k.at(226, 0, 8, 0, () => F.filecab(k, { w: 27, d: 14, h: 45, c: "#8b9bb0", t: ["值勤", "人事", "證件", "合約"], open: q.fileOpen })); mk("rec", 226, 34, 16); if (q.stool !== 0) k.at(...(q.stool || [232, 0, 40, -24]), () => F.foldchair(k, { c: "#4c7fc0" }));
    k.at(264, 47.4, .5, 0, () => { k.use("plain"); k.box(0, 0, .5, 17, 6.6, 1, "=#3f6ea8", { r: .6 }); k.pic(0, .5, 1.1, 15, 5.6, LINES("#3f6ea8", [["廁所", 1, "#ffffff"]]), { k: 18 }); }); mk("wc", 264, 28, 3); k.put("wallClock", 196, .5, { y: 30, r: 5.4, now: 1 }); k.at(196, 0, 5, 0, () => F.extinguisher(k, {}));
    // 平常畫在後面的牆上緣；抬頭看的時候，是真的天花板和掛在上面的那一支
    if (!C){ const low = k.part(0, 0, 0, () => k.at(245, 54.6, 6, 0, () => F.domecam(k, { arm: 6 }), .82)); k.tick((t, o) => { low.visible = !(E3.closer && E3.closer()); }); k.tall(() => { lid39(k, 66, q.n); k.at(246, 66, 34, 0, () => F.ceilcam39(k, { look: 24, plate: 0 })); [[150, 40], [60, 40]].forEach(([x, z]) => k.box(x, 65.4, z, 46, .7, 12, "=#fffdf2", { r: .3, seg: 1, mat: "glow" })); }); } mk("ccam", 245, 51, 8);
    // 前面的矮櫃：微波爐（從背後看）和一包免洗筷。站在櫃子和控制台中間的人，背對著螢幕牆
    const MZ = q.mz ?? Z - 8.6; k.use("wood"); k.box(196, 0, MZ, 42, 13, 13, { toy: "=#c9a273", paper: "=#c7a67c", comic: "=#c8a476", _: "=#a37e54" }, { r: .6 }); k.box(196, 12.8, MZ, 44, 1.4, 14.4, "=#f2ede0", { r: .4 }); k.at(189, 14.2, MZ, 180, () => F.micro39(k, { ...(q.mw || {}) })); k.use("plain"); [3, 5, 7, 9, 11].forEach(x => k.box(184 + x, 21, MZ + 6.7, .8, 4, .4, "=#8d8a82", { r: .1, seg: 1 })); k.box(180.6, 17.4, MZ + 6.8, 2.6, 2.2, .7, "=#6a6d74", { r: .2, seg: 1 }); k.tube([[180.6, 18.4, MZ + 7.2], [177.6, 17, MZ + 8.4], [176, 13, MZ + 8.8], [176, .6, MZ + 9]], .42, INK, { seg: 6 });
    k.at(210, 14.2, MZ, 12, () => { k.use("plain"); k.box(0, 0, 0, 5, 1.8, 10, "=#fbf6e8", { r: .5 }); k.pic(0, 1.9, 0, 4.4, 9, (g, w, h) => { R(g, 0, 0, w, h, "#fbf6e8"); R(g, 0, h * .3, w, h * .4, "#d9483a"); T(g, "免洗筷", w / 2, h / 2, w * .3, "#ffffff", { b: 900 }); for (let i = 0; i < 5; i++) R(g, w * (.14 + i * .16), h * .03, w * .07, h * .24, "#d9b27a"); }, { lay: 1, k: 24 }); }); mk("micro", 193, 27, MZ);
    if (C) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
  };
  const LIST39 = o => { const c = ART2D.cam39; return [c.c3({}), c.c5(), c.room(), c.hall(), o.zoom ? c.zoom({ on: 1 }) : c.hall(), c.dock({ open: o.dock })]; };
  room("hall", "control", (k, ph) => { const zoom = got("cctv39_cam5"), card = opened(k, "d39_cdoor", "look", 24, 82), file = got("doc39_guardrec");
    CTRL(k, { list: LIST39({ zoom, dock: ph }), keys: opened(k, "o39_keysafe", "look", 24, 74), green: card, fileOpen: file ? 1 : undefined, chair2: ph ? 1 : 0, stool: ph ? 0 : undefined, ids: { c3: "cctv39_cam3", c5: "cctv39_cam5", room: "cctv39_room", reflect: "o39_reflect", laser: "doc39_laserlog", book: "doc39_guardlog", rec: "doc39_guardrec", keys: "o39_keysafe", cdoor: "d39_cdoor", micro: "d39_micro", ccam: "d39_ccam", bin: "d39_bin", wc: "d39_wc" } });
    const seat = (x, y) => ({ at: [x, y], act: "type", x: 84, z: 38 - sitz(k), up: k.v(2, .6), head: 180 });
    return { ...CTRLL, ...BADGE, stand: { cctv39_cam3: [62, 100], cctv39_cam5: [104, 100], cctv39_room: [124, 100], o39_reflect: [116, 98], doc39_laserlog: [66, 98], doc39_guardlog: [122, 94], doc39_guardrec: [208, 86], o39_keysafe: [24, 74], d39_cdoor: [24, 82], d39_micro: [193, 122], d39_ccam: [250, 84], d39_bin: [44, 92], d39_wc: [262, 78] },
      poses: [seat(62, 100), seat(104, 100), seat(124, 100), seat(66, 98), ...(ph ? [{ at: [110, 92], x: 149, z: 37, up: k.v(2, .6), head: 24 }] : [{ at: [228, 90], x: 232, z: 40 + sitz(k), up: k.v(2.6, 1), head: -24 }])], peeks: { d39_ccam: { eye: [232, 26, 74], yaw: -14, pitch: -34, fov: 50, me: 0 } } };
  }, () => (got("cctv39_cam5") ? "z" : "") + (got("doc39_guardrec") ? "r" : ""));

  /* ---------- 卸貨區 ----------
     左邊的門通回走道；檢查桌（盤子、登記簿、探測棒）、「離場請配合檢查」；中間是大鐵捲門（門邊的小面板：關著亮紅燈，開著亮綠燈），右邊是花桶。
     open＝鐵捲門開著（或 (t, o) => 0…1）、van:0 外面沒有車、sky＝外面的天、pails:0 沒有花桶、tray(k)＝盤子裡的東西 */
  const vanrear39 = (k, full) => { // 花店的小貨車：車尾朝著門，兩扇後門開著，車廂裡是花
    const c = k.c({ toy: "=#f6f1e2", paper: "=#f0ebdc", comic: "=#f8f3e6", _: "=#e4dfd0" }), g = k.c({ toy: "=#6cbf8a", paper: "=#74b48a", comic: "=#70bf8c", _: "=#55a274" }); k.blob(0, -30, 56, 76); k.use("paint"); if (full){ S2.forEach(s => k.box(s * 21.4, 7, -30, 2, 33, 60, c, { r: .5 })); k.box(0, 39, -30, 45, 2, 61, c, { r: .7 }); k.box(0, 7, -34, 41, 32, 1.6, "=#5a6170", { r: 0, seg: 1 }); } else { S2.forEach(s => { k.S.push(s * 21.4 + 1, 0, 0, -90); k.plate(0, 0, 0, [[-40, 7], [0, 7], [0, 40], [-8, 40], [-40, 15]], 2, c, { bev: 0 }); k.S.pop(); }); k.box(0, 39, -3.6, 45, 2, 7.6, c, { r: .7 }); }
    k.box(0, 6, full ? -30 : -20, 44, 3, full ? 60 : 40, "=#8f96a2", { r: .3, seg: 1 }); k.box(0, 5, .6, 47, 5, 3, "=#5b6370", { r: .8 }); k.box(0, 6, full ? -30 : -20, 45, 2.6, full ? 60.4 : 40, g, { r: .4 });
    S2.forEach(s => { k.box(s * 22, 13, .6, 2.6, 7, 1.4, "=#ff5a44", { r: .4, seg: 1 }); k.box(s * 22, 21, .6, 2.6, 4, 1.4, "=#ffb73a", { r: .4, seg: 1 }); k.at(s * 22.6, 9, 1, s * -112, () => { k.box(s * -10.4, 0, 0, 20.8, 29.6, 1.6, c, { r: .6 }); k.box(s * -10.4, 2, .9, 17, 9, .3, g, { r: .3, seg: 1 }); }); });
    k.use("plain"); S2.forEach(s => k.turn(s * 18.6, 5.4, -8, [[0, -2.4], [5.4, -2.4], [5.4, 2.4], [0, 2.4]], "=#33373f", { rz: 90, seg: 22 })); k.box(0, 1.6, 2, 13, 4.4, .8, WHITE, { r: .3, seg: 1 }); k.pic(0, 2, 2.5, 12, 3.6, LINES("#fbfaf5", [["AWK-3928", 1, "#22304a"]]), { k: 22 });
    [[-13, -7, "rose", "=#f59ac0"], [0, -9, "daisy", "=#ffd84a"], [13, -7, "rose", "=#fdf8ec"]].forEach(([x, z, , cc], i) => k.at(x, 9, z, 0, () => F.flowerpail(k, { n: 9, r: 5, h: 8, seed: 4 + i, tall: 6, c: [cc], pail: "=#4f8fd8" }))); };
  const DOCK = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, H = 60, id = q.ids || {}, mk = (n, x, y, z) => { if (id[n]) k.mark(id[n], x, y, z); }, DW = C3("#d8dbe0", "#d6d8dc", "#b4b9c1", "#dde0e4"), open = q.open, X0 = 110, X1 = 212, sky = q.sky || "day";
    k.room({ h: H, wall: { c: DW, base: "#6e7785", crown: "#eef1f5", dado: { h: 16, c: "#97a3b2", kind: "paint", rail: "=#f4c931" } }, floor: { kind: "stone", c: CONC, size: 44 }, lip: "#6e7785", side: { c: DW }, ...pale(k, "#dfe2e6", "#a4aebb", { h: 16, kind: "paint" }), holes: [[X0, X1, 0, 49]], doors: { aisle: { kind: "skip" } }, ways: [{ side: "L", at: [28, 54], H: 46, kind: "flat", c: { toy: "=#8fa0b4", paper: "=#97a5b4", comic: "=#93a4ba", _: "=#7b8b9e" }, frame: "#5f6d80", to: "aisle", ...(q.door || {}) }], ...(q.room || {}) });
    // 門外：柏油的卸貨場、黃線、花店的車
    if (open || C){ k.floor({ kind: "asphalt", c: { toy: "=#9a9fa8", paper: "=#a0a4aa", comic: "=#9aa0ac", _: "=#7a808a" }, x0: X0 - 90, x1: X1 + 90, z0: C ? -260 : -78, z1: -8, slab: 0, y: -.1 }); S2.forEach(s => k.flat((X0 + X1) / 2 + s * 34, .1, -40, 2, 60, "=#f2ecd8")); if (q.van !== 0) k.at(161, 0, -16, 0, () => vanrear39(k, C)); if (C) k.pic(161, -20, -250, 900, 260, SKY3.far(sky, "street"), { far: true, k: 1 }); S2.forEach(s => k.box((X0 + X1) / 2 + s * 53, 0, -8, 2, 49, 14, sh(k.c(DW), -.16), { r: 0, seg: 1 })); }
    k.at((X0 + X1) / 2, 0, -2.4, 0, () => F.shutter(k, { w: X1 - X0 + 1, h: 49, down: C ? 1 : open ? .1 : 1, c: { toy: "=#a9b4c2", paper: "=#aab2bd", comic: "=#aeb9c9", _: "=#929daa" }, now: typeof open === "function" ? (t, o) => 1 - .92 * open(t, o) : C ? () => open ? .08 : 1 : 0 })); mk("roll", 161, 28, open ? -8 : 0);
    k.at(222, 22, 0, 0, () => F.doorpanel39(k, { go: typeof open === "function" ? (t, o) => open(t, o) > .5 : () => !!open }));
    // 地上的黃黑斜線
    k.pic((X0 + X1) / 2, .12, 5, X1 - X0 + 8, 6, ART2D.hazard, { lay: 1, k: 8 }); [[X0 - 5, 0], [X1 + 5, 0]].forEach(([x]) => { k.use("paint"); for (let i = 0; i < 4; i++) k.box(x, i * 5, 3, 3.4, 5, 3.4, i % 2 ? "=#2b303c" : "=#f4c931", { r: .4, seg: 1 }); });
    k.at(161, 51.6, 5.4, 0, () => { k.use("plain"); k.box(0, 0, 0, 40, 7, 1, "=#2f4a78", { r: .5 }); k.pic(0, .4, .6, 38, 6.2, LINES("#2f4a78", [["卸貨區　進出請登記", 1, "#ffffff"]]), { k: 16 }); });
    // 檢查桌、牆上的牌子
    k.at(44, 0, 20, 0, () => F.foldtable(k, { w: 64, d: 19, c: "#efece2" })); k.at(24, 17.2, 20, 0, () => F.searchtray39(k, { w: 17, d: 12, f: q.tray })); mk("tray", 24, 20, 20); k.at(47, 17.2, 20, -3, () => F.ledger(k, { w: 18, d: 12, c: "#7a4a30", l: ART2D.dock39l, r: ART2D.dock39r })); mk("book", 47, 19, 20); if (q.wand !== 0) k.at(68, 17.2, 19, 78, () => F.metalwand39(k));
    k.at(84, 33, 0, 0, () => { k.use("metal"); k.box(0, 0, .5, 35, 15.6, 1, "=#d9a92a", { r: .5 }); k.pic(0, .7, 1.1, 33.4, 14.2, ART2D.check39, { k: 12 }); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => k.ball(a * 16, 7.8 + b * 6.4, 1.4, .8, .8, .5, "=#eef2f6", { a: 10, b: 6 })); }); mk("sign", 84, 41, 2);
    // 花桶
    if (q.pails !== 0){ [[232, 18, "=#f59ac0", 3], [249, 26, "=#ffd84a", 7], [265, 17, "=#fdf8ec", 11]].forEach(([x, z, c, s]) => k.at(x, 0, z, 0, () => F.flowerpail(k, { n: 13, r: 7, h: 13, seed: s, tall: 11, c: [c], pail: "=#4f8fd8" }))); mk("buck", 249, 25, 26); }
    // 牆邊的推車、疊起來的棧板、滅火器
    k.at(W - 17, 0, 62, 90, () => F.dolly(k, {})); k.at(262, 0, 6, 0, () => F.extinguisher(k, {})); k.at(16, 34, 0, 0, () => pinned(k, 0, 0, 16, 11, LINES("#fbfaf5", [["緊急聯絡", .8, "#b23a30"], ["分機 119", .8, "#2b3556"]]), -1, .7));
    if (C) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
  };
  room("hall", "dock", (k, ph) => { DOCK(k, { open: ph ? 1 : 0, ids: { book: "doc39_dock", tray: "d39_tray", roll: "d39_roll", buck: "d39_buck", sign: "d39_sign" } });
    return { ...DOCKL, ...BADGE, stand: { doc39_dock: [50, 104], d39_tray: [22, 104], d39_roll: [161, 82], d39_buck: [240, 108], d39_sign: [90, 84] }, poses: [{ at: [92, 100], x: 100, z: 46, head: -28 }] }; });

  /* ================= 聯安產物保險　理賠科 =================
     藍灰色的地毯、白牆；她的位子背對著牆上的招牌；電腦螢幕平常朝著她自己，看照片的時候才轉過來 */
  const DY = 17.5, OFFL = ph => ({ night: () => false, dayL: { key: "#fff6e8", k: .88, sky: "#edf1f7", land: "#a6a29c", h: .88, env: .6 } }), BEIGE = { toy: "=#d8c3a0", paper: "=#d3c1a2", comic: "=#dac6a4", _: "=#b9a27c" };
  const INSURE = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, H = 60, id = q.ids || {}, mk = (n, x, y, z) => { if (id[n]) k.mark(id[n], x, y, z); }, IW = C3("#f3f2ec", "#eeece6", "#dcdcd8", "#f4f3ee"), sky = q.sky || "cloudy", DESK = [118, 28];
    k.room({ h: H, wall: { c: IW, base: "#6f8098", crown: "#ffffff" }, floor: { kind: "check", mat: "rough", c: C3("#8297b6", "#8a9ab2", "#657690", "#90a3be"), c2: C3("#7a90b0", "#8294ad", "#5e6f89", "#889cb8"), size: 32 }, lip: "#6f8098", side: { c: IW }, gap: [[106, 148]], win: [{ x: 31, y: 18, w: 42, h: 32, nx: 2, frame: "=#c6ced8", view: q.view || ART2D.print39, blind: .48, blindC: "=#f4f2ea", k: 1.2 }], ...(q.room || {}) }); mk("win", 31, 27, 4);
    // 牆上的招牌、時鐘、月曆
    k.at(118, 38.6, 0, 0, () => { k.use("plain"); k.box(0, 0, .8, 70, 18, 1.6, "=#2a5aa8", { r: .8 }); k.pic(0, .7, 1.7, 67.6, 16.6, ART2D.union39, { k: 14 }); }); mk("logo", 118, 49, 3); k.put("wallClock", 170, .5, { y: 38, r: 6, now: 1 });
    // 發財樹、鐵櫃、傳真機
    k.at(66, 0, 13, 0, () => F.luckytree39(k)); mk("plant", 66, 24, 15); k.at(236, 0, 8, 0, () => F.filecab(k, { w: 28, d: 14, h: 46, c: "#a9b4c0", t: ["車險", "火險", "展覽", "結案"] }));
    k.put("cabinet", 200, 9.4, { w: 34, d: 16, h: 17, c: BEIGE, rows: [[1, 2, "d"]] }); k.at(200, 17.2, 9, 0, () => F.fax(k, { c: "=#f0ece0", draw: ART2D.claim39 })); mk("fax", 203, 28, 12);
    // 她的桌子：椅子在後面（背對招牌）；藍色的保單夾、會轉的螢幕、名牌、相框和便條
    k.at(DESK[0], 0, 8.6, 0, () => F.office(k, { c: "=#4b566c", c2: "=#6d84ac" })); k.put("desk", DESK[0], DESK[1], { w: 108, d: 22, h: DY, c: BEIGE, l: "drawers", r: "side" }); k.use("wood"); k.box(DESK[0], 5, DESK[1] + 9.6, 102, 11, 1, sh(k.c(BEIGE), -.1), { r: .3, seg: 1 });
    k.at(90, DY + .3, 29, 0, () => F.ledger(k, { w: 19, d: 13, c: "=#2f6fd0", l: ART2D.policy39l, r: ART2D.policy39r })); mk("policy", 90, 20, 30);
    const f = q.turn || (() => 0), g = k.part(122, DY, 25, () => { k.put("monitor", 0, 0, { w: 26, h: 16, draw: ART2D.mail39, back: 1, c: "#3c4658" }); }); k.tick((t, o) => { g.rotation.y = (148 - 148 * f(t, o)) * D; }); mk("seal", 122, 31, 27); k.put("keyboard", 122, 33.6, { y: DY, ry: 180 }); k.at(106, DY, 21, 0, () => F.pens(k, {}));
    k.at(153, DY, 33, 0, () => F.deskplate(k, { w: 21, t: "理賠專員　饒佩君" })); k.at(168.4, DY, 29, -12, () => { k.tilt(0, 0, 0, 0, -12, 0, () => { k.use("wood"); k.box(0, 0, 0, 8.4, 10, 1, "=#c98a52", { r: .4 }); k.pic(0, .8, .56, 6.8, 8.2, ART2D.kid39, { k: 30 }); }); }); k.at(168, DY + .1, 35.4, -8, () => { k.use("paper"); k.box(0, 0, 0, 9, .16, 5.6, "=#fff2a8", { r: 0, seg: 1 }); k.pic(0, .2, 0, 8.8, 5.4, LINES("#fff2a8", [["不要用猜的。", 1, "#2b3556"]]), { lay: 1, k: 34 }); }); mk("name", 156, 23, 35);
    k.at(78, DY, 24, 16, () => F.keyphone(k)); k.use("paper"); [[74, 0], [74.5, 1]].forEach(([x, i]) => k.box(x - 2, DY + i * 1.5, 34, 10, 1.4, 7, i ? "=#f7f3e6" : "=#e9e4d4", { r: .2, seg: 1 }));
    // 客人的椅子、影印紙箱、飲水機
    k.at(W - 11, 0, 58, -90, () => F.waitseats(k, { n: 3, u: 13, c: "#5f86c0" })); k.at(12, 0, 44, 90, () => F.cooler(k, {})); k.at(16, 0, 70, 90, () => { k.use("paper"); k.box(0, 0, 0, 16, 11, 12, "=#d9b98a", { r: .3, seg: 1 }); k.box(0, 10.6, 0, 16.6, 3, 12.6, "=#e6cba0", { r: .3, seg: 1 }); k.pic(0, 2.6, 6.1, 11, 5, LINES("#d9b98a", [["A4 影印紙", 1, "#4a3a28"]]), { k: 18 }); });
    if (C) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
  };
  room("insure", "office", (k, ph) => { INSURE(k, { turn: opened(k, "doc39_seal", "look", 126, 106), ids: { policy: "doc39_policy", fax: "doc39_claim", seal: "doc39_seal", logo: "d39_ilogo", win: "d39_win", name: "d39_name", plant: "d39_plant" } });
    return { ...OFFL(ph), stand: { doc39_policy: [90, 106], doc39_claim: [210, 82], doc39_seal: [126, 106], d39_ilogo: [108, 106], d39_win: [34, 74], d39_name: [154, 106], d39_plant: [58, 92] }, poses: [{ at: [186, 104], x: 189, z: 48, head: -24 }] }; });

  /* ================= 澄港寶石鑑定所 =================
     一間安靜的小房間：深色的工作台上一整排儀器（寶石顯微鏡、折射儀、罩著玻璃的秤、標準石），牆上兩張證書，咖啡色的木櫃裡是她自己留的底 */
  const GEMLAB = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, id = q.ids || {}, mk = (n, x, y, z) => { if (id[n]) k.mark(id[n], x, y, z); }, GW = C3("#f4eee2", "#efe8da", "#ddd6c8", "#f6f0e2"), WAL = { toy: "=#8a5c3c", paper: "=#8c6648", comic: "=#8c6042", _: "=#5f4028" };
    k.room({ h: 60, wall: { c: GW, base: "#7a5a40", crown: "#fffaf0", dado: { h: 15, c: { ...C3("#c3d2cb", "#c4d0c9", "#9fb0a8", "#c8d6ce"), block: "=#b3c4bb" }, kind: "panel", rail: "#7a5a40" } }, floor: { kind: "plank", c: { ...C3("#b98a62", "#b89070", "#946a48", "#ba8e68"), block: "=#a47e5e" }, vary: .05 }, lip: "#7a5a40", side: { c: GW }, ...pale(k, "#f6f0e4", "#c9d6cf", { h: 15, kind: "paint" }), win: [{ x: 114, y: 20, w: 42, h: 32, nx: 2, frame: "=#f7f4ea", view: SKY3.win("cloudy", "city"), blind: .62, blindC: "=#dfe8ee", k: 1 }], ways: [{ side: "T", at: [218, 246], H: 45, kind: "panel", c: WAL, frame: "#7a5a40", deep: 3 }], ...(q.room || {}) });
    [[48, 0], [70, 1]].forEach(([x, i]) => k.at(x, 28, 0, 0, () => { k.use("wood"); k.box(0, 0, .7, 18.6, 22, 1.4, "=#c8a04a", { r: .5 }); k.pic(0, 1.3, 1.46, 16, 19.4, ART2D.cert39(i), { k: 24 }); k.at(0, 0, 0, 0, () => { k.use("plain"); k.box(0, 1.2, 1.7, 16.2, 19.6, .2, "#ffffff", { r: 0, seg: 1, mat: "glass" }); }); })); mk("cert", 59, 42, 3);
    // 咖啡色的木櫃：抽出那個資料夾的時候，左邊的門打開
    k.at(181, 0, 8.6, 0, () => { const c = k.c(WAL), lo = sh(c, -.2), f = q.open || (() => 0); k.blob(0, 0, 40, 24); k.use("wood"); S2.forEach(s => k.box(s * 15.2, 0, 0, 1.6, 47, 15, c, { r: .3 })); k.box(0, 0, -6.9, 30, 47, 1.2, lo, { r: .2, seg: 1 }); [1.4, 16, 31, 45.4].forEach(y => k.box(0, y, 0, 30, 1.6, 14.4, c, { r: .3 })); k.box(0, 0, 0, 31, 1.6, 15, lo, { r: .2, seg: 1 }); k.box(0, 47, 0, 34, 1.8, 17, c, { r: .6 });
      k.use("paper"); [3, 17.6, 32.6].forEach((y, j) => { for (let i = 0; i < 9; i++) k.box(-12 + i * 3, y, 0, 2.6, [10.6, 11, 10][j], 9.6, [["=#4f7fae", "=#e8dcc0", "=#7a9a86"], ["=#c9675a", "=#e8dcc0", "=#4f7fae"], ["=#e8dcc0", "=#c8a04a", "=#8a94a4"]][j][i % 3], { r: .3, seg: 1 }); });
      S2.forEach(s => { const g = k.part(s * 15.4, 1.8, 7.6, () => { k.use("wood"); k.box(-s * 7.6, 0, .5, 15, 44.8, 1.2, c, { r: .4 }); [[3, 17], [23, 18]].forEach(([y, h]) => k.box(-s * 7.6, y, 1.2, 10.6, h, .5, sh(c, .1), { r: .4, seg: 1 })); k.use("gold"); k.ball(-s * 13.4, 23, 1.8, .9, .9, .9, "gold", { a: 12, b: 8, mat: "gold" }); }); if (s < 0) k.tick((t, o) => { g.rotation.y = -108 * D * f(t, o); }); }); }); mk("file", 174, 34, 17);
    // 工作台：深灰色的檯面
    const bc = k.c({ toy: "=#55607a", paper: "=#5f697e", comic: "=#58647e", _: "=#353d4e" }); k.at(89, 0, 21, 0, () => { k.blob(0, 0, 154, 34); k.use("wood"); S2.forEach(s => k.box(s * 61, 0, 0, 20, DY - 1.4, 22, k.c(WAL), { r: .5 })); k.box(0, 0, -9.6, 124, DY - 1.4, 1.4, sh(k.c(WAL), -.12), { r: .2, seg: 1 }); [-1, 1].forEach(s => [3, 9.4].forEach(y => { k.box(s * 61, y, 11.2, 17, 5.6, .8, sh(k.c(WAL), .1), { r: .4, seg: 1 }); k.box(s * 61, y + 2.4, 11.9, 5, 1, .7, "=#d9b45a", { r: .3, seg: 1 }); })); k.use("stone"); k.box(0, DY - 1.6, 0, 146, 1.6, 26, bc, { r: .5 }); });
    k.at(33, DY, 19, 0, () => F.gemscope39(k, { c2: q.stone ?? "=#e8344a" })); mk("scope", 33, 32, 21); k.at(58, DY, 20, 0, () => F.refracto39(k)); k.at(86, DY, 20, 0, () => F.balance39(k, { t: q.ct })); mk("scale", 86, 27, 28); k.at(115, DY, 24, 0, () => F.refstones39(k)); mk("refs", 115, 20, 25);
    k.at(143, DY, 17, -12, () => { k.put("monitor", 0, 0, { w: 27, h: 17, draw: q.micro || ART2D.micro39({}) }); k.put("keyboard", 0, 11, {}); });
    k.put("deskLamp", 17, 15, { y: DY }); k.at(143, 0, 45, 160, () => F.stool(k, { h: 12, c: "=#5f7f74" }));
    // 旁邊：小沙發、綠色植物
    k.at(W - 14, 0, 62, -90, () => F.confchair(k, { c: "=#7f9f92" })); k.put("plant", W - 14, 36, { kind: "snake", size: 1 });
    if (C) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
  };
  room("gemlab", "bench", (k, ph) => { GEMLAB(k, { open: opened(k, "doc39_appraisal", "read", 190, 82), ids: { file: "doc39_appraisal", scope: "d39_scope", scale: "d39_scale", refs: "d39_refs", cert: "d39_cert" } });
    k.at(66, 0, 46, 0, () => F.stool(k, { h: 12, c: "=#5f7f74" }));
    return { ...OFFL(ph), stand: { doc39_appraisal: [190, 82], d39_scope: [36, 104], d39_scale: [92, 104], d39_refs: [116, 104], d39_cert: [44, 104] }, poses: [{ at: [66, 106], x: 66, z: 46 + sitz(k), up: k.v(3.4, 1.8), head: 26 }] }; });

  /* ================= 藍澤珠寶　工作室 =================
     老房子的一樓：左邊是老闆的桌子（切割墊），中間是工作台（螺旋壓床），右邊是窯；所有的窗戶都開著。
     lift(t, o)＝切割墊掀起來、sheet(t, o)＝下面的那張紙在不在、turn(t, o)＝壓床轉多少、dug(t, o)＝廢料撥開、kiln＝kiln39 的選項、n＝晚上 */
  const STUDIO = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, id = q.ids || {}, mk = (n, x, y, z) => { if (id[n]) k.mark(id[n], x, y, z); }, SW = C3("#f1e4cc", "#ece0ca", "#d8ccb6", "#f3e7cf"), sky = q.sky || "cloudy", WB = { toy: "=#a87850", paper: "=#a67e5c", comic: "=#aa7c56", _: "=#7c5838" }, BD = { toy: "=#8a5638", paper: "=#8c6046", comic: "=#8c5a3e", _: "=#5e3a24" };
    k.room({ h: 60, wall: { c: SW, base: "#8a6a4a", crown: "#fff8ea", dado: { h: 13, c: { ...C3("#a9b9c9", "#adb9c5", "#8999aa", "#b0bfce"), block: "=#94a8bd" }, kind: "tile", rail: "#8a6a4a" } }, floor: { kind: "plank", c: { ...C3("#b08058", "#ae8866", "#8a6242", "#b2865e"), block: "=#9a7454" }, vary: .07 }, lip: "#8a6a4a", side: { c: SW }, ...pale(k, "#f4e9d4", "#b4c2d0", { h: 13, kind: "paint" }), win: [{ x: 27, y: 19, w: 40, h: 32, nx: 2, frame: "=#8a6a4a", view: SKY3.win(q.n ? "night" : sky, "street"), open: .9, k: 1 }], ...(q.room || {}) }); mk("win", 27, 33, 3);
    // 牆上：洞洞板、窯的紀錄板、琺瑯的樣品架
    k.at(92, 17, 0, 0, () => F.pegs39(k, { w: 40, h: 35 })); mk("peg", 98, 42, 3); k.at(148, 26, .4, 0, () => F.hungclip35(k, { w: 14, h: 19, draw: ART2D.kiln39log })); mk("log", 148, 36, 3); k.at(228, 15, 0, 0, () => F.enamels39(k, { w: 42, h: 38 })); mk("enam", 228, 36, 6);
    // 窯（下面的鐵櫃：打開來是耐火磚，最後面一條舊毛巾）
    k.at(179, 0, 13.4, 0, () => F.kiln39(k, { w: 38, d: 24, ...(q.kiln || {}) })); mk("mould", 179, 9, 27);
    // 老闆的桌子：什麼都沒有，只有一塊切割墊；工作台：螺旋壓床、膠帶、小燈
    k.put("desk", 39, 26, { w: 56, d: 24, h: DY, c: BD, l: "drawers", r: "side" }); k.at(37, DY + .1, 26, 0, () => F.cutmat39(k, { w: 31, d: 18, lift: q.lift, sheet: q.sheet })); mk("mat", 48, 19, 32); k.at(39, 0, 8, 0, () => F.office(k, { c: "=#5d4636", c2: "=#8a6a4a" }));
    k.at(97, 0, 20, 0, () => { k.blob(0, 0, 56, 32); k.use("wood"); S2.forEach(s => S2.forEach(j => k.box(s * 21, 0, j * 8.6, 3.6, DY - 2, 3.6, sh(k.c(WB), -.14), { r: .4 }))); k.box(0, 5, 0, 44, 1.6, 18, sh(k.c(WB), -.08), { r: .3, seg: 1 }); k.box(0, DY - 2.4, 0, 50, 2.4, 24, k.c(WB), { r: .7 }); k.use("paper"); k.box(-9, 6.6, 0, 15, 7, 11, "=#d9b98a", { r: .3, seg: 1 }); k.use("plain"); k.box(9, 6.6, 0, 12, 5, 10, "=#5f86a8", { r: .4, seg: 1 }); });
    k.at(86, DY, 18, 0, () => F.flypress39(k, { turn: q.turn })); mk("press", 86, 36, 20); k.at(112, DY, 24, 14, () => { k.use("paper"); k.box(0, 0, 0, 13, .3, 9, "=#f3e2c0", { r: .1, seg: 1 }); [[-3, -1, "#2f6ad8"], [1, 1.4, "#f2c23a"], [3.8, -1.6, "#e8709a"]].forEach(([x, z, c]) => k.turn(x, .3, z, [[0, 0], [1.4, 0], [1.4, .3], [0, .4]], c, { seg: 16, round: 1 })); }); k.at(116, DY, 14, 0, () => F.pens(k, {}));
    k.at(130, 0, 32, 0, () => F.scrapcan39(k, { dug: q.dug })); mk("scrap", 130, 18, 34);
    // 右邊的牆：一張矮桌、耐火磚、電風扇；地上一張舊腳踏墊
    k.at(W - 13, 0, 58, -90, () => { k.put("cabinet", 0, 0, { w: 44, d: 17, h: 16, c: WB, rows: [[1, 3, "d"]] }); k.use("rough"); [[-12, 0], [-12, 1], [-3, 0]].forEach(([x, i]) => k.box(x, 16 + i * 3.2, 0, 8, 3, 11, i ? "=#f0dcb8" : "=#e8cfa4", { r: .4, seg: 1 })); k.put("fan", 12, 0, { y: 16, on: () => 1 }); });
    if (C) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
  };
  room("studio", "work", (k, ph) => { const cab = opened(k, "o39_mould", "crouch", 180, 92), lift = opened(k, "doc39_pledge", "look", 44, 106), dug = opened(k, "o39_scrap", "rummage", 128, 106);
    STUDIO(k, { lift, dug, kiln: { cab, mould: (t, o) => cab(t, o) > .5 }, ids: { log: "doc39_kiln", mould: "o39_mould", scrap: "o39_scrap", mat: "doc39_pledge", press: "d39_press", win: "d39_swin", enam: "d39_enam", peg: "d39_peg" } });
    return { ...OFFL(ph), stand: { doc39_kiln: [148, 82], o39_mould: [180, 100], o39_scrap: [128, 108], doc39_pledge: [44, 106], d39_press: [84, 100], d39_swin: [30, 106], d39_enam: [226, 76], d39_peg: [104, 100] }, poses: [{ at: [150, 108], x: 209, z: 42, head: -34 }] }; });
})();
