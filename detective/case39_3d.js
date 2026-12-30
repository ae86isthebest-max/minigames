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
  const PASS = "=#ef9a3a", NOPASS = ["de", "deC", "x39_jian", "x39_kun", "x39_wu", "x39_wang", "lot", "guardC", "kunC", "hideC"], BADGE = { wear: q => NOPASS.includes(q.id) ? null : { pass: PASS } };
  const INK = "=#2b303c", WHITE = "=#fbfaf5", STEEL = { toy: "=#c3ccd6", paper: "=#c4ccd4", comic: "=#c8d2de", _: "=#aab4bf" }, NAVY = { toy: "=#2a5ab4", paper: "=#3f68a8", comic: "=#2f5fb8", _: "=#1f4488" }, WINE = { toy: "=#a83247", paper: "=#a03a4c", comic: "=#a83348", _: "=#7c2233" }, HALLW = C3("#f3f0e8", "#eeebe2", "#dedcd6", "#f5f1e4"), GREYW = C3("#c6cad0", "#c8cbd0", "#a9aeb6", "#ccced0"), BASEG = C3("#8d96a4", "#949ca8", "#747e8c", "#98a0ae");
  const DARKLIT = { toy: "=#3b4456", paper: "=#454e5e", comic: "=#3d4760", _: "=#2b3342" };

  // 藍色的保單夾（兩隻手抱在前面）
  CLIP3.ITEM.folder39 = { way: "up", c: "#2f6fd0", two: [3.4, -.4, 1], f(k){ k.tilt(0, -5.4, 1.4, 0, -12, 0, () => { k.use("leather"); k.box(0, 0, 0, 10.4, 13, 1.7, { toy: "=#3a78dc", paper: "=#4474c0", comic: "=#3a74dc", _: "=#2a5cb4" }, { r: .5 }); k.use("plain"); k.box(5, .7, 0, .7, 11.6, 1.1, "=#f7f4ea", { r: .1, seg: 1 }); k.pic(0, 6.4, .9, 6.4, 3.4, LINES("#fdfcf6", [["保單", 1, "#23407e"]]), { k: 26 }); }); } };
  /* ================= 會展中心：外面的廣場 =================
     左邊是停車場的入口（管理亭、柵欄），中間一條人走的小路通到後面；展廳的外牆掛著布條；第一天門口停著巡邏車，第二天是花籃和紅地毯 */
  const LOBBYIN = (g, w, h) => { grad(g, 0, 0, w, h, ["#fdf0d2", "#e8d6b4"]); R(g, 0, h * .72, w, h * .28, "#cfc4b0"); R(g, 0, h * .7, w, h * .03, "#a89a84"); R(g, w * .12, h * .46, w * .3, h * .3, "#5f7a9c"); R(g, w * .1, h * .44, w * .34, h * .05, "#f6f2e6"); R(g, w * .6, h * .2, w * .26, h * .3, "#8fb6d8"); R(g, w * .62, h * .23, w * .22, h * .24, "#dff0fa"); O(g, w * .82, h * .66, h * .09, "#6fae72"); R(g, w * .79, h * .7, w * .06, h * .1, "#c27a50"); };
  const PARKIN = (g, w, h) => { grad(g, 0, 0, w, h, ["#4a5060", "#33394a"]); P(g, [[0, h], [w, h], [w * .74, h * .5], [w * .26, h * .5]], "#5d6474"); [.3, .5, .7].forEach((x, i) => R(g, w * x - w * .06, h * .16 + (i % 2) * h * .05, w * .12, h * .03, "#fff2c4")); R(g, w * .47, h * .6, w * .06, h * .14, "#e8d48a"); R(g, w * .46, h * .8, w * .08, h * .2, "#e8d48a"); };
  room("hall", "front", (k, ph) => {
    const sky = ph ? "day" : "cloudy", W = k.w, Z = k.d, PAVE = { ...C3("#e4dccb", "#dfdacb", "#cdc6b6", "#ecdfc8"), block: "=#d3cdc0" }, ASPH = { toy: "=#9a9fa8", paper: "=#a0a4aa", comic: "=#9aa0ac", _: "=#7a808a" };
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
    const W = k.w, Z = k.d, H = 60, WALL = C3("#f6ecd8", "#f0e8d8", "#e6dcc8", "#f8ecd2"), TERR = { ...C3("#e9e0d0", "#e3dccf", "#d3cabb", "#eee2cc"), block: "=#d9d2c6" }, GRN = { toy: "=#2f9a5c", paper: "=#469a68", comic: "=#33a062", _: "=#23804a" };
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
        ban＝立牌的位置（[x, z, 高, 轉幾度] 或 (t, o) => 同樣的四個數；0 度＝字朝著走道。預設壓在黃線上、背面朝著走道和鏡頭）、marks:0 地毯上沒有拖痕（或 (t, o) => 有沒有）、bag(t, o)＝櫃台上的背包還在不在、open／gem／off(t, o)＝七號展櫃的門、裡面的東西、雷射停了、seal、dust、
        dot(t, o)＝十二號玻璃上的一點反光（[左右, 高, 多亮]）、cloth:0、cat:0 十二號的櫃台收起來、more(k) */
  const C7 = [122, 28], C12 = [273, 26], C12R = -40, BAN = [110, 50, 0, 180], BANIN = [90, 9, 0, 180], BX = 180, CX = 212;
  const NAVYP = { toy: "=#2d55a8", paper: "=#3c639e", comic: "=#3059ae", _: "=#1f4180" }, WINEP = { toy: "=#97334a", paper: "=#963e50", comic: "=#983650", _: "=#70223a" }, CARP = C3("#a3abb9", "#a5acb8", "#868f9f", "#aeb4c0"), CARP7 = { toy: "=#5b82c4", paper: "=#6384b8", comic: "=#5c84c8", _: "=#43689f" }, CARP12 = { toy: "=#b8566a", paper: "=#b0596a", comic: "=#ba566c", _: "=#93394d" }, TAPEY = "=#f4c931", PARTI = C3("#e6e8ec", "#e4e6ea", "#cdd1d8", "#ebeae6");
  const NIGHTH = { night: () => true, nightL: { key: "#b8c4ee", k: .4, sky: "#98a6da", land: "#585e78", h: .56, env: .34 } };
  // 背板上的四道海浪（一道比一道短）、金屬字、金色的線
  const waves39 = (k, x, y, w, dy, n = 4) => { k.use("plain"); for (let i = 0; i < n; i++){ const W = w * (1 - i * .2); k.tube(Array.from({ length: 17 }, (_, j) => [x + W * j / 16, y - i * dy + Math.sin(j * 1.12 + i) * .9, 1.1]), .6, "=#7fc0ee", { seg: 6 }); } };
  const name7 = (k, x, y, w) => { k.pic(x, y, .7, w, w * .19, ART2D.name39("藍澤珠寶", "#fbf4e0"), { cut: 1, k: 12 }); k.use("gold"); k.box(x, y - 2.4, .6, w, .9, .7, "gold", { r: .2, seg: 1, mat: "gold" }); };
  // 上面的燈光桁架和天花板（只有看高處和過場的時候才畫）
  const RIG39 = { cam3: [75, 78, 92], cam5: [285, 78, 92], vent: [196, 100, 8] };
  const topworks = (k, n) => { k.use("plain"); k.box(-264, 0, 60, 2, 104, 300, n ? "=#262c40" : "=#76829a", { r: 0, seg: 1, mat: "glow" }); k.box(192, 0, -92, 1300, 104, 2, n ? "=#2a3044" : "=#7f8ba0", { r: 0, seg: 1, mat: "glow" }); k.box(192, 100, 40, 1300, 2, 280, n ? "=#20263a" : "=#c9ced6", { r: 0, seg: 1, mat: "glow" }); for (let x = -260; x < 640; x += 56) k.box(x, 99.7, 40, 1.4, .5, 280, n ? "=#333b54" : "=#b1b8c3", { r: 0, seg: 1, mat: "glow" }); if (!n) [-60, 60, 150, 260, 380].forEach(x => k.box(x, 99.4, 30, 9, .8, 120, "=#fffdf2", { r: 0, seg: 1, mat: "glow" }));
    [18, 92].forEach(z => k.at(192, 78.4, z, 0, () => F.truss39(k, { w: 760 }))); [-60, 150, 250, 430].forEach(x => k.at(x, 78.4, 55, 90, () => F.truss39(k, { w: 76 }))); };
  // 梯子只有抬頭看通風口的時候才搬來；過場時看得到的整個展廳的地面
  const LADDER39 = k => { const g = k.part(0, 0, 0, () => F.ladder(k, { w: 15, h: 92, c: "#c3ccd6" })); k.tick(() => { g.visible = !!(E3.closer && E3.closer()); }); };
  const hall39 = k => { const W = k.w, Z = k.d; [[-262, -8.2, -92, Z + 260], [W + 8.2, W + 262, -92, Z + 260], [-8.2, W + 8.2, Z + 7.8, Z + 260]].forEach(([x0, x1, z0, z1]) => k.floor({ kind: "carpet", c: CARP, x0, x1, z0, z1, y: -.05, slab: 0 })); k.use("plain"); k.box(192, 100, 260, 1300, 2, 160, "=#c9ced6", { r: 0, seg: 1, mat: "glow" }); };
  const AISLE = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, H = 60, n = q.n, d2 = q.d2, low = (f, on) => { const g = k.part(0, 0, 0, f); k.tick((t, o) => { g.visible = !C && !o.set && !o.people && !o.cast && !(E3.closer && E3.closer()); }); };
    // 地毯：大走道灰色、七號藍色、十二號酒紅色；交界貼著黃色的膠帶
    k.floor({ kind: "carpet", c: CARP, x0: C ? -260 : -8, x1: C ? W + 260 : W + 8, z0: -92, z1: Z + (C ? 130 : 8), slab: C ? 0 : undefined }); const cz = (c, a, b) => k.floor({ kind: "carpet", c, x0: a, x1: b, z0: -2, z1: 49, slab: 0, y: .16 }); cz(d2 && !C ? "=" + sh(k.c(CARP7), -.08) : CARP7, C ? -30 : -8, BX); cz(CARP12, CX, C ? W + 40 : W + 8);
    const tape = (x0, x1, z0, z1) => k.flat((x0 + x1) / 2, .3, (z0 + z1) / 2, x1 - x0, z1 - z0, TAPEY); tape(C ? -30 : -8, BX + 2.6, 49, 51.8); tape(BX, BX + 2.6, -24, 49); tape(CX - 2.6, C ? W + 40 : W + 8, 49, 51.8); tape(CX - 2.6, CX, -24, 49);
    // 兩邊的牆：左邊回到閘門，右邊是監控室的門（門邊一台讀卡機）
    if (!C) k.room({ h: H, back: 0, wall: { c: PARTI, base: BASEG, crown: "#ffffff" }, tall: 0, lip: BASEG, doors: { lobby: { kind: "none", H: 46, frame: "#3c5f9c", view: LOBBYIN, deep: 14 }, control: { kind: "skip" }, booth: { kind: "skip" }, dock: { kind: "none" } }, ways: [{ side: "R", at: [60, 86], H: 45, kind: "flat", c: { toy: "=#8fa0b4", paper: "=#97a5b4", comic: "=#93a4ba", _: "=#7b8b9e" }, frame: "#5f6d80", hinge: "l", to: "control", beyond: "#dfe6ee" }] });
    // 背板：深藍色的布（字、海浪、一扇漆成一樣藍的門）；酒紅色的布（金色的招牌）；上面一條白色的框
    const pan = (a, b, c, open) => k.wallRun({ a, b, h: H, c, mat: "plain", base: sh(k.c(c), -.24), crown: "#eef1f5", open }); pan(C ? -30 : -8, BX, d2 && !C ? "=" + sh(k.c(NAVYP), -.06) : NAVYP); pan(CX, C ? W + 40 : W + 8, WINEP); if (C){ k.use("plain"); [[-30, -160, "=#8a93a2"], [W + 40, W + 170, "=#a3a08f"]].forEach(([a, b, c]) => { k.box((a + b) / 2, 0, -4, Math.abs(b - a), H, 8, c, { r: .4, seg: 1 }); }); }
    waves39(k, 12, 47, 40, 6.4); name7(k, 98, 33, 60); k.use("plain"); [[-9.6, 0, .5, 41], [9.6, 0, .5, 41], [0, 40.6, 19.6, .5]].forEach(([x, y, w, h]) => k.box(134 + x, y, .3, w, h, .5, sh(k.c(NAVYP), -.34), { r: 0, seg: 1 })); k.ball(141, 20, 1.2, 1, 1, .9, "=#c9d4e4", { a: 12, b: 8 });
    k.use("plain"); k.box(322, 27, .8, 94, 19, 1.6, sh(k.c(WINEP), -.3), { r: .7 }); k.pic(322, 27.8, 1.74, 91, 17.4, (g, w, h) => { R(g, 0, 0, w, h, sh(k.c(WINEP), -.3)); T(g, "A-12", w * .13, h * .42, h * .46, "#ffe08a", { b: 900 }); T(g, "瑞昌珠寶", w * .6, h * .42, h * .68, "#ffd35e", { b: 900 }); R(g, w * .05, h * .76, w * .9, h * .03, "#d9ab40"); T(g, "高雄　創立 1978", w * .6, h * .89, h * .16, "#ffe7ad", { b: 800 }); }, { k: 12 });
    // 中間的小走道：後面隔板、滅火器、展位號碼的牌子
    k.use("plain"); const end = C ? 60 : 38; k.box((BX + CX) / 2, 0, -27, CX - BX + 4, end, 2, PARTI, { r: .2, seg: 1 }); [BX - 1, CX + 1].forEach((x, i) => { if (C) k.box(x, 0, -13, 2, H, 27, i ? sh(k.c(WINEP), -.1) : sh(k.c(NAVYP), -.1), { r: 0, seg: 1 }); else { k.S.push(x + 1, 0, 0, -90); k.plate(0, 0, 0, [[-26, 0], [0, 0], [0, 59], [-26, 38]], 2, i ? sh(k.c(WINEP), -.12) : sh(k.c(NAVYP), -.12), { bev: 0 }); k.S.pop(); } }); k.at(204, 0, -20, 0, () => F.extinguisher(k, {}), .9);
    k.at(196, 20, -25.8, 0, () => { k.use("plain"); k.box(0, 0, 0, 25, 12, .8, WHITE, { r: .4, seg: 1 }); k.pic(0, .4, .5, 24, 11.2, (g, w, h) => { R(g, 0, 0, w, h, "#fbfaf5"); R(g, 0, 0, w / 2, h, "#2a5ab4"); R(g, w / 2, 0, w / 2, h, "#8e2f42"); T(g, "07", w * .25, h * .42, h * .5, "#ffffff", { b: 900 }); T(g, "12", w * .75, h * .42, h * .5, "#ffffff", { b: 900 }); P(g, [[w * .1, h * .82], [w * .3, h * .72], [w * .3, h * .92]], "#ffffff"); P(g, [[w * .9, h * .82], [w * .7, h * .72], [w * .7, h * .92]], "#ffffff"); }, { k: 18 }); });
    // 七號：櫃台、展櫃和四支雷射柱、水景
    const CTZ = C ? 26 : 15; k.at(32, 0, CTZ, 0, () => F.counter(k, { w: 46, d: 14, h: 21, c: "#f7f4ea", cab: NAVY, faces: 0 })); k.at(24, 21.2, CTZ + 1, 0, () => F.prices39(k), .6); const sack = k.part(C ? 51.5 : 45, 21.2, CTZ - 1, () => k.at(0, 0, 0, 8, () => F.backpack(k, { c: "#7f8a94" }), .62)); if (q.bag) k.tick((t, o) => { sack.visible = !!q.bag(t, o); });
    if (d2 && q.cloth !== 0 && !C || q.cloth) k.at(C7[0], 0, C7[1], 0, () => F.casecloth39(k, {})); else k.at(C7[0], 0, C7[1], 0, () => F.gemcase39(k, { t: "海之淚", seal: q.seal ?? "cut", dust: q.dust ?? !C, open: q.open, gem: q.gem })); k.at(C7[0], 0, C7[1], 0, () => F.laserring39(k, { off: q.off || (() => !!d2) })); k.at(162, 0, 22, 0, () => F.seabowl39(k, { w: 32, d: 15, card: 0 }));
    // 十二號：轉了一個角度的展櫃（紅寶石的項鍊，玻璃乾淨得幾乎看不見）、櫃台（飯店的帳單、一塊絨布）
    k.at(C12[0], 0, C12[1], C12R, () => { F.gemcase39(k, { c: WINE, v: { toy: "=#3a2430", paper: "=#43303a", comic: "=#3c2632", _: "=#24141c" }, neck: 1, gem: () => 1, t: "A-12", seal: 1 }); F.laserring39(k, {}); });
    if (q.dot){ const a = C12R * D, halo = k.part(C12[0], 0, C12[1], () => k.at(0, 0, 0, C12R, () => { k.pic(0, -8, 0, 16, 16, cut((g, w, h) => { const v = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); [[0, "rgba(255,255,255,1)"], [.2, "rgba(255,255,255,1)"], [.3, "rgba(226,242,255,.8)"], [.55, "rgba(190,222,255,.3)"], [1, "rgba(170,210,255,0)"]].forEach(([p, c]) => v.addColorStop(p, c)); g.fillStyle = v; g.fillRect(0, 0, w, h); }), { cut: 1, lit: 1, k: 24 }); k.use("noline"); k.ball(0, 0, .5, 1.25, 1.25, .5, "=#ffffff", { a: 18, b: 12, mat: "glow" }); }), { cast: false }); k.tick((t, o) => { const v = q.dot(t, o); halo.visible = !!v; if (v){ halo.position.set(v[0] * Math.cos(a) + 11 * Math.sin(a), v[1], -v[0] * Math.sin(a) + 11 * Math.cos(a)); halo.scale.setScalar(v[2] || 1); } }); }
    k.at(340, 0, 14, 0, () => F.counter(k, { w: 54, d: 14, h: 21, c: "#f7f0e2", cab: WINE, faces: 0 })); if (q.cat !== 0){ [[-3.4, 0, -6], [3.8, 1, 5]].forEach(([x, i, r]) => k.at(338 + x, 21.3, 15, r, () => { k.use("paper"); k.box(0, 0, 0, 7.4, .16, 9.6, WHITE, { r: 0, seg: 1 }); k.pic(0, .2, 0, 7.2, 9.4, ART2D.hotel39(i), { lay: 1, k: 34 }); })); k.at(357, 21.2, 13, -8, () => { k.use("fabric"); k.pad(0, 0, 0, 9, 1.4, 7, "=#e8c86a", { e1: .7, e2: .5 }); }); k.at(322, 21.2, 12, 10, () => F.gemtray ? F.gemtray(k, {}) : 0, .7); }
    // 七號的立牌：從背板前面一直拖到黃線上，地毯上兩道一公尺半的拖痕
    if (q.marks !== 0){ const mg = k.part(0, 0, 0, () => k.pic(98, .24, 32, 52, 42, cut((g, w, h) => { const X = x => w * (x - 72) / 52, Z = z => h * (z - 11) / 42; S2.forEach(s => { for (let i = 0; i < 24; i++){ const at = u => u < .74 ? [BANIN[0], BANIN[1] + 5 + (BAN[1] - 9 - BANIN[1] - 5) * u / .74] : (v => [BANIN[0] + (BAN[0] - BANIN[0]) * (1 - Math.cos(v * Math.PI / 2)), BAN[1] - 9 + 8 * Math.sin(v * Math.PI / 2)])((u - .74) / .26), [x0, z0] = at(i / 24), [x1, z1] = at((i + 1) / 24); g.strokeStyle = `rgba(24,44,96,${.16 + i * .017})`; g.lineWidth = w * .05; g.lineCap = "butt"; g.beginPath(); g.moveTo(X(x0 + s * 8), Z(z0)); g.lineTo(X(x1 + s * 8), Z(z1)); g.stroke(); if (i % 2){ g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = w * .006; g.beginPath(); g.moveTo(X(x0 + s * 8 - 1), Z(z0)); g.lineTo(X(x0 + s * 8 + 1), Z(z0)); g.stroke(); } } }); }), { lay: 1, cut: 1, k: 8 }), { cast: false }); if (typeof q.marks === "function") k.tick((t, o) => { mg.visible = !!q.marks(t, o); }); }
    const bg = k.part(0, 0, 0, () => F.pullbanner39(k, {})), bp = typeof q.ban === "function" ? q.ban : () => q.ban || BAN; k.tick((t, o) => { const [x, z, y = 0, r = 0] = bp(t, o); bg.position.set(x, y, z); bg.rotation.y = r * D; });
    // 三號、五號鏡頭和通風口：平常畫在後面的桁架上；抬頭看的時候是真的天花板
    low(() => { k.at(192, 56.4, 6, 0, () => F.truss39(k, { w: 398, h: 4 })); k.at(RIG39.cam3[0], 56.6, 7, 0, () => F.ceilcam39(k, { n: 3, look: 26 })); k.at(RIG39.cam5[0], 56.6, 7, 0, () => F.ceilcam39(k, { n: 5, look: -8 })); k.use("plain"); k.box(196, 41, 1.6, 33, 18, 9, "=#f2f1ec", { r: k.v(.9, .4) }); k.at(196, 50, 6.1, 0, () => F.airvent39(k, { w: 15.4, line: () => got("o39_vent") })); });
    if (C) topworks(k, n); else k.tall(() => { topworks(k, n); k.at(RIG39.vent[0], RIG39.vent[1] - .4, RIG39.vent[2], 0, () => k.tilt(0, 0, 0, 0, 90, 0, () => F.airvent39(k, { w: 16, line: () => got("o39_vent") }))); k.at(RIG39.vent[0], 0, RIG39.vent[2] + 12, 0, () => k.tilt(0, 0, 0, 0, -6, 0, () => LADDER39(k))); hall39(k); });
    if (C) [["cam3", 3, 26], ["cam5", 5, -8]].forEach(([id, no, look]) => { if (q.see !== id) k.at(...RIG39[id], 0, () => F.ceilcam39(k, { n: no, look })); }); else k.tall(() => [["cam3", 3, 150], ["cam5", 5, 190]].forEach(([id, no, look]) => k.at(...RIG39[id], 0, () => F.ceilcam39(k, { n: no, look }))));
    // 花籃
    if (d2) [[196, 6, ["鴻圖大展", "生意興隆"], 4], [366, 40, ["光耀澄港", "開幕誌慶"], 8], [10, 40, ["駿業宏開", "財源廣進"], 6]].filter(b => !q.court || b[0] > 300).forEach(([x, z, t, seed]) => k.at(x, 0, z, x > 300 ? -16 : x < 60 ? 14 : 0, () => F.openbasket39(k, { t, seed }), .78));
    // 燈：兩個展位各一盞；七號的在第二天關著
    if (!n){ k.light(122, 50, 46, { c: "#fff0d0", k: d2 ? 0 : .34, s: 0, a: 0 }); k.light(290, 50, 46, { c: "#fff0d0", k: .34, s: 0, a: 0 }); } if (q.more) q.more(k);
    return { ...(n ? NIGHTH : SKY3.inside("day")), view: 256, ...BADGE };
  };
  room("hall", "aisle", (k, ph) => {
    const CT = COURT39(k.o), RM = AISLE(k, { d2: ph, bag: () => !CT, court: CT }); if (CT) glow39(k);
    // 十二號展櫃的玻璃上：你自己、鄧主任、背後的整個七號展位
    k.tall(() => k.at(C12[0], 0, C12[1], C12R, () => k.pic(-2, 17.6, 10.5, 16, 17, ART2D.reflect39({ cloth: ph }), { cut: 1, k: 22 })));
    k.mark("o39_banner", BAN[0], 36, BAN[1] + 2); k.mark("o39_vent", 196, 50, 8); k.mark("d39_cam3", 75, 52, 11); k.mark("d39_cam5", 285, 52, 11); k.mark("d39_s12", 342, 37, 3); k.mark("d39_c12", 270, 37, 30); k.mark("d39_line", 40, 1, 50.4); k.mark("doc39_hotel", 339, 24, 16);
    return { ...RM, ...SCENE39, block: [[-8, 0, BX, 45], [C12[0] - 18, C12[1] - 20, C12[0] + 18, C12[1] + 14]], gates: { booth: { r: [126, 106, 50, 8], at: [152, 124], hit: [126, 62, 52, 44] } }, tags: { booth: [152, 3, 47], lobby: [4, 40, 74], control: [380, 40, 73] },
      stand: { o39_banner: [96, 128], d39_cam3: [76, 126], d39_cam5: [292, 122], o39_vent: [196, 122], d39_c12: [256, 112], doc39_hotel: [338, 98], d39_s12: [320, 108], d39_line: [40, 126] }, poses: [{ at: [244, 92], x: 300, z: 32, head: -26 }],
      peeks: { o39_banner: { eye: [58, 88, 124], yaw: -33, pitch: 31, fov: 44, me: 0 }, o39_vent: { eye: [196, 82, 19], pitch: -58, fov: 58, me: 0 }, d39_cam3: { eye: [66, 44, 128], yaw: -12, pitch: -38, fov: 40, me: 0 }, d39_cam5: { eye: [292, 44, 132], yaw: 10, pitch: -38, fov: 40, me: 0 }, d39_c12: { eye: [242, 36, 63], yaw: -40, pitch: 12, fov: 38, me: 0 } } };
  }, o => COURT39(o) ? "c" : "");

  /* ================= 七號展位的裡面 =================
     q：C＝片段、n＝夜裡、d2＝第二天（燈關著、黑布）、door／open／gem／off(t, o)＝儲物間的門、展櫃的門、櫃裡的東西、雷射停了、maint(t, o)＝控制盒在維修模式、seal、dust、bgem(t, o)＝水裡那一顆拿走了、
        ban＝立牌在哪裡（預設不在這裡面）、bag:0、more(k) */
  const K7 = [116, 26], BOWL = [208, 27];
  const BOOTH = (k, q = {}) => {
    const C = !!q.C, W = k.w, Z = k.d, H = 60, d2 = q.d2, n = q.n, pc = d2 && !C ? "=" + sh(k.c(NAVYP), -.06) : NAVYP, X1 = C ? W + 230 : W + 120;
    k.floor({ kind: "carpet", c: CARP, x0: C ? -160 : -8, x1: X1, z0: -40, z1: Z + (C ? 130 : 8), slab: C ? 0 : undefined }); k.floor({ kind: "carpet", c: d2 && !C ? "=" + sh(k.c(CARP7), -.08) : CARP7, x0: -8, x1: W + 4, z0: -2, z1: 83, slab: 0, y: .16 }); k.floor({ kind: "carpet", c: CARP12, x0: W + 44, x1: X1, z0: -2, z1: 83, slab: 0, y: .16 });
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
    if (C && q.lid !== 0) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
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
    if (C && q.lid !== 0) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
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
    if (C && q.lid !== 0) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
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
    const f = q.turn || (() => 0), MX = q.mx ?? 122, g = k.part(MX, DY, 25, () => { k.put("monitor", 0, 0, { w: 26, h: 16, draw: ART2D.mail39, back: 1, c: "#3c4658" }); }); k.tick((t, o) => { g.rotation.y = (148 - 148 * f(t, o)) * D; }); mk("seal", 122, 31, 27); k.put("keyboard", MX, 33.6, { y: DY, ry: 180 }); k.at(106, DY, 21, 0, () => F.pens(k, {}));
    k.at(153, DY, 33, 0, () => F.deskplate(k, { w: 21, t: "理賠專員　饒佩君" })); k.at(168.4, DY, 29, -12, () => { k.tilt(0, 0, 0, 0, -12, 0, () => { k.use("wood"); k.box(0, 0, 0, 8.4, 10, 1, "=#c98a52", { r: .4 }); k.pic(0, .8, .56, 6.8, 8.2, ART2D.kid39, { k: 30 }); }); }); k.at(168, DY + .1, 35.4, -8, () => { k.use("paper"); k.box(0, 0, 0, 9, .16, 5.6, "=#fff2a8", { r: 0, seg: 1 }); k.pic(0, .2, 0, 8.8, 5.4, LINES("#fff2a8", [["不要用猜的。", 1, "#2b3556"]]), { lay: 1, k: 34 }); }); mk("name", 156, 23, 35);
    k.at(78, DY, 24, 16, () => F.keyphone(k)); k.use("paper"); [[74, 0], [74.5, 1]].forEach(([x, i]) => k.box(x - 2, DY + i * 1.5, 34, 10, 1.4, 7, i ? "=#f7f3e6" : "=#e9e4d4", { r: .2, seg: 1 }));
    // 客人的椅子、影印紙箱、飲水機
    k.at(W - 11, 0, 58, -90, () => F.waitseats(k, { n: 3, u: 13, c: "#5f86c0" })); k.at(12, 0, 44, 90, () => F.cooler(k, {})); k.at(16, 0, 70, 90, () => { k.use("paper"); k.box(0, 0, 0, 16, 11, 12, "=#d9b98a", { r: .3, seg: 1 }); k.box(0, 10.6, 0, 16.6, 3, 12.6, "=#e6cba0", { r: .3, seg: 1 }); k.pic(0, 2.6, 6.1, 11, 5, LINES("#d9b98a", [["A4 影印紙", 1, "#4a3a28"]]), { k: 18 }); });
    if (C && q.lid !== 0) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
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
    if (C && q.lid !== 0) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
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
    if (C && q.lid !== 0) k.tall(() => lid39(k, 60, q.n)); if (q.more) q.more(k);
  };
  room("studio", "work", (k, ph) => { const cab = opened(k, "o39_mould", "crouch", 180, 92), lift = opened(k, "doc39_pledge", "look", 44, 106), dug = opened(k, "o39_scrap", "rummage", 128, 106);
    STUDIO(k, { lift, dug, kiln: { cab, mould: (t, o) => cab(t, o) > .5 }, ids: { log: "doc39_kiln", mould: "o39_mould", scrap: "o39_scrap", mat: "doc39_pledge", press: "d39_press", win: "d39_swin", enam: "d39_enam", peg: "d39_peg" } });
    return { ...OFFL(ph), stand: { doc39_kiln: [148, 82], o39_mould: [180, 100], o39_scrap: [128, 108], doc39_pledge: [44, 106], d39_press: [84, 100], d39_swin: [30, 106], d39_enam: [226, 76], d39_peg: [104, 100] }, poses: [{ at: [150, 108], x: 209, z: 42, head: -34 }] }; });

  /* =========================================================
     監視器的三段畫面：走道上方的三號鏡頭（傍晚到清場）、五號鏡頭（半夜的十二號展櫃）、監控室自己的鏡頭（夜班）
     ========================================================= */
  const set39 = NOTE3.setroom("laserhall"), CLEAN = { edge: 1e4, block: [], poses: [], stand: {}, gates: null, tags: null, peeks: null }, KEYF = (keys, u) => { let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], f = soft(within(u, a[0], b[0])); return a[1].map((v, j) => lerp(v, b[1][j], f)); };
  // 手上的東西：打開的首飾小盒、一顆藍色的石頭、一條封條、便當、螢幕朝下拿來照亮的手機
  Object.assign(CLIP3.ITEM, {
    gembox39: { way: "up", c: "", two: [3.6, 0, 1], f(k){ k.use("fabric"); k.box(0, -1.6, 1.4, 8.4, 3, 6.6, "=#22418e", { r: .7 }); k.box(0, 1.2, 1.4, 7, .4, 5.4, "=#f1ece0", { r: .3, seg: 1 }); k.tilt(0, 1.6, -1.8, 0, -72, 0, () => { k.use("fabric"); k.box(0, 0, 3.2, 8.4, 1.4, 6.4, "=#22418e", { r: .5 }); k.box(0, -.3, 3.2, 7, .4, 5.2, "=#f1ece0", { r: .3, seg: 1 }); }); } },
    gem39: { way: "up", c: "", f(k){ k.at(0, 0, 1, 0, () => k.tilt(0, 0, 0, 0, 24, 0, () => F.gemstone39(k, { r: 2.4 }))); } },
    strip39: { way: "up", c: "", f(k){ k.use("paper"); k.box(0, -1.6, 1.6, 7.4, 3.4, .2, "=#fffdf6", { r: 0, seg: 1 }); [-1.6, 1.3].forEach(y => k.box(0, y, 1.72, 7.4, .5, .12, "=#d8352c", { r: 0, seg: 1 })); } },
    bento39: { way: "up", c: "", two: [5.6, 0, 1], f(k){ k.at(0, -.6, 1.4, 0, () => F.lunchbox(k, { c: "#e8d9b8" }), .96); } }
  });
  Object.assign(CLIP3.ARM, {
    // 一隻手伸進展櫃（另一隻手把盒子抱在胸前）、兩隻手抓著立牌往後拖、指著上面同時講電話
    into39: { t: 1.3, dir: 1, get k(){ const s = { toy: 108, block: 106, paper: 92 }[E3.style] || 90; return [{ sF: s, eF: 8, sB: 40, eB: 70, tB: 20, lean: 7, hx: 8 }, { sF: s + 4, eF: 4, sB: 40, eB: 70, tB: 20, lean: 9, hx: 9 }]; } },
    grip39: { t: .62, two: 1, get k(){ const p = E3.style === "paper", o = p ? 0 : 12; return [{ sF: 82, eF: 8, oF: o, sB: 82, eB: 8, oB: o, lean: -7, hF: 18, kF: 22, hB: -12, kB: 16 }, { sF: 80, eF: 12, oF: o, sB: 80, eB: 12, oB: o, lean: -13, hF: 6, kF: 26, hB: -4, kB: 24 }]; } },
    hush39: { t: 1.2, k: [{ sF: 80, eF: 12, oF: 26, hz: 3 }, { sF: 66, eF: 28, oF: 40, hz: -3 }] },
    callpoint39: { t: 1.6, hand: "landline", ik: { F: "ear" }, k: [{ iF: 1, hz: -3, hy: -4, sB: 116, eB: 4, lean: 8 }, { iF: 1, hz: -2, hy: 0, sB: 108, eB: 8, lean: 10 }] }
  });
  // 一格放大的畫面：z＝{ room, who（只在這一格裡的人）, ids（大畫面裡也有的人）, view, opt, rect, name }
  const RCELL = [.6, .5, .375, .45], ASPR = .375 / .45 * 16 / 9, LCELL = [.025, .5, .375, .45];
  const shoot = (room, view, base, f) => q => { const r = f(q.k, q), opt = { set: "cut", tall: 1, ...base, ...(r.opt || {}) }, ids = Object.keys(r.who || {}).filter(i => r.who[i] && !(r.zoom && r.zoom.who && r.zoom.who[i])), z = r.zoom, V = r.view || view, RM = r.room || room; return { room: RM, view: V, opt, door: r.door || 0, flash: r.flash, who: { ...r.who, ...(z && z.who || {}) }, split: z ? [{ room: RM, who: ids, rect: [0, 0, 1, 1], view: V, opt }, { room: z.room, who: [...Object.keys(z.who || {}), ...(z.ids || [])], rect: z.rect || RCELL, name: z.name || "放大", view: z.view, opt: { set: "cut", tall: 1, ...(z.opt || {}) } }] : null }; };

  /* ---------- 走道：o.n＝大燈關了；o.ban＝立牌在哪裡、o.open／gem／seal＝七號展櫃、o.mk＝地毯上有拖痕、o.bag＝櫃台上的背包、o.dot＝十二號玻璃上的反光 ---------- */
  const HALLN = { night: () => true, nightL: { key: "#c2cef4", k: .5, sky: "#a2b0e2", land: "#5c6380", h: .64, env: .4 } };
  const AISET = set39("aisle39", 384, 160, 60, k => ({ ...AISLE(k, { C: 1, n: k.o.n, see: k.o.see, dust: 0, ban: (t, o) => o.ban || BAN, marks: (t, o) => !!o.mk, bag: (t, o) => !!o.bag, open: (t, o) => o.open || 0, gem: (t, o) => !!o.gem, seal: (t, o) => o.seal ? 1 : 0, off: (t, o) => !o.armed, dot: (t, o) => o.dot || null, more: () => { if (!k.o.sight) return; const A = [75, 72, 92], b = k.beam({ from: A, to: [122, 28, 28], r0: 1.5, r1: 15, c: "#9fd8ff", a: .34 }); k.tick((t, o) => { b.set(A, o.cut ? [109, 38, 46] : [122, 28, 28]); }); } }), ...(k.o.n ? HALLN : {}), ...CLEAN }), o => (o.n ? "n" : "") + (o.see || "") + (o.sight ? "s" : ""));
  const CAM3 = pov(55, 76, 150, -18, 24, 48, 60), CAM5 = pov(266, 72, 114, -8, 31, 40, 60);
  // 拖三次：前兩次直直往外，第三次往旁邊拐到雷射柱的前面
  const DRAG = [[0, [90, 9]], [.08, [90, 9]], [.22, [90, 25]], [.3, [90, 25]], [.44, [90, 43]], [.6, [90, 43]], [.76, [110, 50]], [1, [110, 50]]], dragAt = u => { const [x, z] = KEYF(DRAG, u); return [x, z, 0, 180]; }, GOING = u => u > .08 && u < .22 || u > .3 && u < .44 || u > .6 && u < .76;
  const puller = u => { const [x, z] = dragAt(u); if (u < .46) return { at: [[x, z + 15]], head: 180, still: true, pose: GOING(u) ? "stand+grip39" : "stand+reach" }; if (u < .58) return { at: [[90, 58], [104, 62], [107, 52]], u: within(u, .46, .58), pose: "stand" }; if (u < .8) return { at: [[x + 17, z + 6]], head: -100, still: true, pose: GOING(u) ? "stand+grip39" : "stand+reach" }; return { at: [[127, 58]], head: lerp(-100, -76, soft(within(u, .8, .86))), still: true, pose: u > .86 ? "stand+hush39" : "stand" }; };
  const SACK = { pack: "#7f8a94" }, BEHIND = ({ toy: 4, block: 4 }), UPB = () => BEHIND[E3.style] || 5;
  const cam3 = f => shoot(AISET, CAM3, { see: "cam3", bag: 1, gem: 1, seal: 1, armed: 0 }, f);
  const cam3clip = {
    "19:45:00": cam3(u => ({ opt: { ban: BANIN, gem: 0, seal: 0 }, who: { guardC: { at: [[-30, 70], [120, 68], [270, 72]], u: within(u, 0, 1), pose: "stand", turn: u > .3 && u < .62 ? 22 : 0 } } })),
    "20:00:00": cam3(u => { const go = within(u, .5, .62), come = within(u, .56, .68); return { opt: { ban: BANIN, open: u < .3 ? soft(within(u, .02, .1)) : 1 - soft(within(u, .34, .42)), gem: u > .24, seal: u > .8 }, who: {
      qiC: go > 0 ? { at: [[128, 51], [140, 48], [152, 46]], u: go, pose: "stand", ...(go >= 1 ? { head: -60, still: true } : {}) } : { at: [[128, 51]], head: 190, still: true, pose: u < .12 ? "stand+hold@gembox39" : u < .26 ? "stand+into39@gem39" : u < .34 ? "stand+hold@gembox39" : u < .42 ? "stand+door" : "stand+into39@key" },
      dengC: come > 0 ? { at: [[158, 66], [144, 62], [130, 52]], u: come, pose: come >= 1 && u < .9 ? "stand+into39@strip39" : "stand", ...(come >= 1 ? { head: 186, still: true } : {}) } : { at: [[158, 66]], head: -110, still: true, pose: "stand" },
      keC: { at: [[88, 50]], head: 112, still: true, pose: u > .16 && u < .4 || u > .78 ? "stand+cam" : "stand" }, orgC: { at: [[176, 52]], head: -78, still: true, pose: "stand+write", nod: 12 } } }; }),
    "20:10:00": cam3(u => ({ opt: { ban: dragAt(u), mk: u > .3 }, who: { qiC: puller(u), keC: { at: [[60, 46]], head: 66, still: true, pose: u > .8 && u < .94 ? "stand+talk" : "stand" } } })),
    "20:10:40": cam3(u => ({ opt: { ban: BAN, mk: 1 }, who: { qiC: { at: [[127, 58], [150, 58], [156, 44]], u: within(u, .04, .4), pose: "stand", ...(u > .42 ? { head: -60, still: true } : {}) }, keC: { at: [[60, 46], [64, 22], [41, 8, UPB()]], u: within(u, .3, .8), pose: "stand", ...(u > .82 ? { head: 40, still: true } : {}) } } })),
    "21:00:00": cam3(u => ({ opt: { ban: BAN, mk: 1 }, who: { qiC: { at: [[15, 9, UPB()]], head: 62, still: true, pose: "stand+talk" }, keC: { at: [[39, 9, UPB()]], head: u > .4 && u < .8 ? 20 : -50, still: true, pose: u > .4 && u < .8 ? "stand+wrist" : "stand", nod: u > .4 && u < .8 ? 14 : 2 } } })),
    "21:10:00": cam3(u => ({ opt: { ban: BAN, mk: 1, bag: u < .16 }, who: { qiC: { at: [[15, 9, UPB()]], head: 50, still: true, pose: "stand" }, keC: u < .16 ? { at: [[41, 9, UPB()]], head: 24, still: true, pose: "stand+reach" } : { at: [[41, 9, UPB()], [63, 10], [66, 46], [40, 66], [-40, 72]], u: within(u, .18, .98), pose: "stand", look: SACK } } })),
    "22:00:40": cam3(u => ({ opt: { ban: BAN, mk: 1, bag: 0, armed: 1, n: u > .3 ? 1 : 0 }, who: {} }))
  };
  // 白點：從左邊過來，停住，晃了幾下，再移回去
  const DOTS = [[0, [-6, 25]], [.24, [2.4, 27]], [.34, [4.6, 28]], [.66, [4.6, 28]], [.8, [6.6, 25]], [.92, [-6, 25]], [1, [-6, 25]]], dotAt = (u, t) => { const [x, y] = KEYF(DOTS, u), s = u > .34 && u < .66 ? Math.sin(t * 9) * .9 : 0; return [x + s, y + Math.abs(s) * .5, .84 + Math.sin(t * 13) * .1]; };
  const cam5 = f => shoot(AISET, CAM5, { see: "cam5", n: 1, armed: 1, ban: BAN, gem: 1, seal: 1 }, f);
  const cam5clip = { "01:59:00": cam5(() => ({ who: {} })), "02:01:05": cam5((u, q) => ({ opt: { dot: u > .04 && u < .97 ? dotAt(within(u, .04, .97), q.sec ?? u * 7) : null }, who: {} })), "02:02:20": cam5(u => ({ opt: { dot: u < .06 ? [-6, 25, .5] : null }, who: {} })) };

  /* ---------- 監控室自己的鏡頭：右前方的天花板角落，對著控制台和左邊那一扇通往展廳的門；微波爐在前面 ----------
     o.dot＝第一格的角落有一個黃色的小點、o.lit＝微波爐亮著、o.mw＝微波爐的門開著、o.box＝控制台上的便當 */
  const DIMC = f => (g, w, h) => { f(g, w, h); g.fillStyle = "rgba(8,14,38,.6)"; g.fillRect(0, h * .17, w, h * .83); }, LOGN = LINES("#0c2a1c", [["展廳 A　防護系統紀錄", 1, "#dff7e8"], ["22:00:40　全區　設定", .8, "#7fe0a4"], ["", .8, "#7fe0a4"], ["", .8, "#7fe0a4"]]);
  const CTRLN = { night: () => false, dayL: { key: "#eaf1ff", k: .68, sky: "#d3ddf0", land: "#7b8294", h: .74, env: .5 } };
  const CTRSET = set39("ctrl39", 288, 150, 60, k => { const c = ART2D.cam39, N = !k.o.day; CTRL(k, { C: 1, lid: k.o.open ? 0 : 1, list: [N ? DIMC(c.c3({})) : c.c3({}), N ? DIMC(c.c5()) : c.c5(), c.room(), N ? DIMC(c.hall()) : c.hall(), N ? DIMC(c.hall()) : c.hall(), N ? DIMC(c.dock({})) : c.dock({ open: 1 })], log: N ? LOGN : undefined, green: (t, o) => o.green ? 1 : 0, stool: 0, mw: { lit: (t, o) => o.lit ? 1 : 0, open: (t, o) => o.mw || 0 }, chair: 0, more: () => {
      const ch = k.part(84, 0, 38, () => k.at(0, 0, 0, 180, () => F.office(k, { c: "=#39465e", c2: "=#4f7fc4" }))); k.tick((t, o) => { ch.rotation.y = (o.spin || 0) * D; });
      const y = k.part(93.4, 52.6, 4.2, () => { k.use("noline"); k.ball(0, 0, 0, 1.5, 1.5, .6, "=#ffd21f", { a: 18, b: 12, mat: "glow" }); }, { cast: false }), hal = k.part(93.4, 52.6, 4, () => k.pic(0, -4, 0, 8, 8, cut((g, w, h) => { const v = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); v.addColorStop(0, "rgba(255,214,40,.9)"); v.addColorStop(1, "rgba(255,200,30,0)"); g.fillStyle = v; g.fillRect(0, 0, w, h); }), { cut: 1, lit: 1, k: 20 }), { cast: false }); k.tick((t, o) => { y.visible = !!o.dot; hal.visible = !!o.dot && t % 1 < .55; });
      const bx = k.part(103, 17.8, 21, () => k.at(0, 0, 0, 8, () => F.lunchbox(k, { c: "#e8d9b8" }), .96)); k.tick((t, o) => { bx.visible = !!o.box; });
      k.floor({ kind: "carpet", c: C3("#6f7d94", "#76828f", "#535f73", "#7d8aa0"), x0: -20, x1: 420, z0: 89.6, z1: 230, y: -.05, slab: 0 });
    } }); return { ...CTRLN, ...BADGE, ...CLEAN }; }, o => (o.day ? "d" : "") + (o.open ? "o" : ""));
  const CAMR = pov(284, 57, 122, 42, 15, 46, 60), CELLC = asp => pov(77, 46.6, 57, 0, 0, 30, 60, asp), CALLC = asp => pov(152, 38, 48, 78, 6, 34, 60, asp);
  const SITC = () => E3.style === "toy" || E3.style === "paper" ? 2 : .6, CHAIR = () => [84, 38 + (E3.style === "paper" ? -5 : 0), SITC()], SEATED = more => ({ at: [CHAIR()], head: 180, still: true, pose: "sit+type", ...more }), INTOCH = [[84, 60], [84, 50]], OVEN = [192, 62];
  const room39 = f => shoot(CTRSET, CAMR, {}, f);
  const roomclip = {
    "22:00:00": room39(u => ({ who: { deC: u < .7 ? { at: [[214, 40], [186, 58], [120, 62], ...INTOCH], u: within(u, 0, .66), pose: "stand" } : SEATED({ pose: u > .82 ? "sit+type" : "sit+none" }) }, opt: { spin: u < .7 ? -40 * (1 - soft(within(u, .5, .68))) : 0, box: 1 } })),
    "22:05:00": room39(u => ({ who: { deC: SEATED({ pose: u < .16 ? "sit+reach" : u < .86 ? "sit+callpoint39" : "sit+none", head: 180, nod: u < .16 ? 4 : -14 }) }, opt: { box: 1 }, zoom: u > .18 && u < .9 ? { room: CTRSET, view: CALLC(ASPR), ids: ["deC"], opt: { box: 1 } } : null })),
    "02:00:00": room39(u => ({ who: { deC: u < .16 ? SEATED({ pose: "sit+reach" }) : { at: [[84, 56], [104, 62], [170, 64], OVEN], u: within(u, .18, .8), pose: "stand+hold@bento39", ...(u > .82 ? { head: 0, still: true, pose: u > .86 ? "stand+reach" : "stand+hold@bento39" } : {}) } }, opt: { box: u < .16, spin: 50 * soft(within(u, .12, .22)), mw: soft(within(u, .82, .94)) } })),
    "02:00:10": room39((u, q) => ({ who: { deC: { at: [OVEN], head: 0, still: true, pose: "stand+cross", nod: 10 } }, opt: { spin: 50, lit: 1, dot: u > .12, box: 0 }, zoom: u > .2 ? { room: CTRSET, view: CELLC(ASPR), rect: RCELL, opt: { dot: 1, spin: 50 } } : null })),
    "02:03:10": room39(u => ({ who: { deC: u < .2 ? { at: [OVEN], head: 0, still: true, pose: u < .1 ? "stand+reach" : "stand+hold@bento39" } : u < .84 ? { at: [OVEN, [170, 64], [104, 62], ...INTOCH], u: within(u, .2, .82), pose: "stand+hold@bento39" } : SEATED({ pose: "sit+none" }) }, opt: { spin: 50 * (1 - soft(within(u, .74, .86))), dot: u < .1, mw: u < .2 ? 1 : 1 - soft(within(u, .2, .3)), box: u > .84 } })),
    "07:00:00": room39(u => ({ door: to => to === "aisle" ? Math.min(soft(within(u, 0, .14)), 1 - soft(within(u, .4, .56))) : 0, who: { guardC: { at: [[-22, 38], [14, 38], [50, 60], [92, 60]], u: within(u, .06, .6), pose: "stand", ...(u > .62 ? { head: 114, still: true } : {}) }, deC: u < .3 ? SEATED({ pose: "sit+none" }) : { at: [[88, 56], [112, 52], [128, 42]], u: within(u, .3, .48), pose: u > .68 ? "stand+give@notebook" : "stand", ...(u > .5 ? { head: -64, still: true } : {}) } }, opt: { day: 0, green: u > .02 && u < .5, spin: 50 * soft(within(u, .26, .36)), box: 0 } }))
  };
  // 同一個場景名，兩支鏡頭（和真相重現）各有各的拍法
  const byCam = (f, all) => Object.fromEntries([...new Set(all.flatMap(o => Object.keys(o)))].map(n => [n, (...p) => { const q = p.find(v => v && v.beat), o = f(q || {}); return typeof o[n] === "function" ? o[n](...p) : o[n]; }]));
  // 拍照的閃光：只亮相機的前面那一塊
  const SPARK = (g, w, h, p, v) => { if (v <= 0) return; const x = w * p[0], y = h * p[1], r = g.createRadialGradient(x, y, 0, x, y, h * .62); g.save(); r.addColorStop(0, `rgba(255,255,255,${v})`); r.addColorStop(.16, `rgba(250,253,255,${v * .8})`); r.addColorStop(1, "rgba(235,245,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); g.restore(); }, shut = (u, ks, d = .035) => Math.max(0, ...ks.map(k => u >= k && u < k + d ? 1 - (u - k) / d : 0));
  const A3 = CLIP3.cuts(cam3clip, { over: (g, w, h, q, scr) => { if (q.beat.t === "20:00:00") SPARK(g, w, h, scr(98, 27, 46), shut(q.k, [.27, .92])); } }), A5 = CLIP3.cuts(cam5clip, {}), AR = CLIP3.cuts(roomclip, {});
  const AISLECLIPS = [A3, A5], whichcam = q => q.A && /5/.test(q.A.cam || "") ? A5 : A3;

  /* =========================================================
     真相重現：3 月 5 日的保險公司、3 月 12 日的工作室、3 月 25 日晚上到 26 日早上的展場
     ========================================================= */
  const HAND39 = { toy: "=#efc49c", paper: "=#e8c29e", comic: "=#efc6a2", _: "=#dfb089" }, SUIT = "=#2b3a66", CUFF = "=#f7f5ee", BAND = "=#20242e";
  const CARD39 = (g, w, h, v, [x, y], rows, W0 = .3) => { if (v <= 0) return; const W = w * W0, H = h * (.035 + rows.length * .075); g.save(); g.globalAlpha = v; RR(g, w * x - W / 2, h * y, W, H, h * .022, "rgba(24,32,52,.88)"); rows.forEach(([t, c, s], i) => T(g, t, w * x, h * (y + .055 + i * .075), h * (s || .052), c || "#ffffff", { b: 800 })); g.restore(); };
  const CLOSEL = { night: () => false, dayL: { key: "#fff4e2", k: .86, sky: "#eef0f2", land: "#a9a294", h: .86, env: .56 } }, CLOSEN = { night: () => true, nightL: { key: "#c6d2fa", k: .56, sky: "#93a4e0", land: "#4c5478", h: .66, env: .42 } };
  // 一點綠光（手環的背面）：一明一暗
  const led39 = (k, x, y, z, r, on) => { const a = k.part(x, y, z, () => { k.use("noline"); k.ball(0, 0, 0, r, r, r, "=#5dff8a", { a: 14, b: 10, mat: "glow" }); }, { cast: false }), b = k.part(x, y, z, () => k.pic(0, -r * 5, 0, r * 10, r * 10, cut((g, w, h) => { const v = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); v.addColorStop(0, "rgba(110,255,150,.85)"); v.addColorStop(.3, "rgba(80,250,130,.38)"); v.addColorStop(1, "rgba(60,240,120,0)"); g.fillStyle = v; g.fillRect(0, 0, w, h); }), { cut: 1, lit: 1, k: 20 }), { cast: false }); k.tick((t, o) => { const v = on(o), lit = !!v && t * 1.5 % 1 < .62; a.visible = lit; b.visible = lit; if (v && v.length) [a, b].forEach(q => q.position.set(v[0], v[1], v[2])); }); };
  // 從右邊伸進來的一隻手，兩根手指捏著東西（原點＝指尖中間）；band＝手腕上的運動手環
  const pinch39 = (k, SK, o = {}) => { k.use("plain"); k.tube([[4, 5, -5], [13, 11, -5], [28, 13, 0]], 4.6, SK, { n: 24, seg: 12 }); k.tube([[4, 3, 7], [13, 9, 11], [28, 12, 12]], 4.7, sh(SK, -.03), { n: 24, seg: 12 }); [[13, 2, 15, 22, 5, 18], [18, -1, 20, 26, 3, 22]].forEach(([a, b, c, d, e, f]) => k.tube([[a, b, c], [d, e, f], [36, 9, 18]], 4.4, sh(SK, -.05), { n: 20, seg: 12 })); k.ball(36, 11, 9, 15, 9.4, 14, SK, { a: 26, b: 18 }); k.rod([42, 11, 11], [78, 17, 20], 8.6, SK, { seg: 26, r1: 9.2 });
    if (o.band){ k.use("plain"); k.rod([58, 13.8, 15.2], [66, 15.1, 17.2], 11, BAND, { seg: 30 }); k.at(62, 24.6, 17.6, 14, () => { k.box(0, 0, 0, 9, 2, 11, BAND, { r: .8 }); k.box(0, 1.9, 0, 7.4, .3, 9, "=#33405c", { r: .5, seg: 1 }); }); }
    k.use("fabric"); k.rod([82, 18, 21], [90, 19.4, 23], 12.4, CUFF, { seg: 30 }); k.rod([87, 18.8, 22.4], [190, 36, 50], 15.4, k.c(SUIT), { seg: 32, r1: 20 }); };

  /* ---------- 保險公司：櫃台換成她的桌子，旁邊一疊現金 ---------- */
  const INSET = set39("insure39", 256, 150, 60, k => { INSURE(k, { C: 1, lid: 0, mx: 150, more: () => { const c = k.part(120, DY + .2, 34, () => { [[0, 0], [5.6, .4]].forEach(([x, z], i) => k.at(x - 3, i ? 0 : 0, z, i ? 6 : -4, () => F.cash(k, { n: 4 }), 1.1)); }); k.tick((t, o) => { c.visible = !!o.cash; }); k.floor({ kind: "check", mat: "rough", c: C3("#8297b6", "#8a9ab2", "#657690", "#90a3be"), c2: C3("#7a90b0", "#8294ad", "#5e6f89", "#889cb8"), size: 32, x0: -32, x1: 320, z0: 89.6, z1: 224, y: -.05, slab: 0 }); } }); return { ...OFFL(0), ...CLEAN }; }, () => "");
  // 特寫：保額變更的那一頁。o.w＝簽名寫到幾成、o.row＝看得到第幾行
  const POLSET = set39("policy39", 240, 200, 60, k => { const SK = k.c(HAND39); k.use("wood"); for (let i = 0; i < 9; i++) k.box(120, -4, 4 + i * 25, 460, 4, 24.6, sh(k.c(BEIGE), (i * 5 % 4 - 1.5) * .02), { r: .4, seg: 1 });
    k.use("leather"); k.box(112, 0, 92, 178, 2, 150, "=#2f6fd0", { r: 1.6 }); k.use("paper"); k.box(112, 2, 92, 166, 1.2, 140, "=#fdfcf6", { r: .2, seg: 1 });
    k.pic(112, 3.3, 92, 164, 138, (g, w, h) => { R(g, 0, 0, w, h, "#fdfcf6"); R(g, w * .05, h * .05, w * .9, h * .13, "#23407e"); T(g, "保險金額變更申請書", w / 2, h * .118, h * .085, "#ffffff", { b: 900 }); [["展品", "藍寶石一顆　38.62 克拉"], ["原保額", "NT$ 15,000,000"], ["新保額", "NT$ 45,000,000"], ["繳費方式", "☑ 現金　☐ 匯款"]].forEach(([a, b], i) => { const y = h * (.255 + i * .125); R(g, w * .05, y + h * .055, w * .9, h * .004, "#c6cfdd"); T(g, a, w * .16, y, h * .056, "#5a6a84", { b: 800 }); T(g, b, w * .6, y, h * (i === 2 ? .086 : .06), i === 2 ? "#c22a22" : "#22304a", { b: 900 }); }); T(g, "簽名", w * .16, h * .84, h * .056, "#5a6a84", { b: 800 }); R(g, w * .3, h * .91, w * .5, h * .006, "#22304a"); }, { lay: 1, k: 6 });
    const N = 6, SW = 62; for (let i = 0; i < N; i++){ const p = k.part(119, 3.4, 139, () => k.pic(0, 0, 0, SW, 22, cut((g, w, h) => { g.save(); g.beginPath(); g.rect(w * i / N, 0, w / N + 1, h); g.clip(); T(g, "祁紹庭", w / 2, h * .54, h * .86, "#1f2f7a", { b: 700 }); g.restore(); }), { lay: 1, cut: 1, k: 12 }), { cast: false }); k.tick((t, o) => { p.visible = (o.w || 0) > (i + .5) / N; p.traverse(m => { m.renderOrder = 3; }); }); }
    const hand = k.part(0, 0, 0, () => CG3.penhand34(k, SK, k.c(SUIT), "=#22262f")); k.tick((t, o) => { const w = o.w || 0, wr = w > .01 && w < .99; hand.position.set(119 - SW * .44 + w * SW * .88 + (o.up || 0) * 40, 3.6 + (o.up || 0) * 16, 140 + (wr ? Math.sin(t * 19) * 4.6 : 0) + (o.up || 0) * 20); });
    return { ...CLOSEL, ...CLEAN }; }, () => ""), POLCAM = asp => pov(124, 190, 176, 0, 66, 44, 60, asp);

  /* ---------- 工作室：窯門開著，火光照在他的臉上 ---------- */
  const STUSET = set39("studio39", 256, 150, 60, k => { STUDIO(k, { C: 1, lid: 0, n: k.o.n, sheet: () => 0, kiln: { open: (t, o) => o.gate || 0, fire: () => 1, cab: () => 0, mould: () => 0 }, more: () => { const m = k.part(175.4, 21, 14, () => k.at(0, 0, 0, 0, () => F.mould39(k, { gap: 9 }), .72)); k.tick((t, o) => { m.visible = !!o.inside; }); k.floor({ kind: "plank", c: { ...C3("#b08058", "#ae8866", "#8a6242", "#b2865e"), block: "=#9a7454" }, vary: .07, x0: -40, x1: 320, z0: 89.6, z1: 224, y: -.05, slab: 0 }); } }); return { ...(k.o.n ? { night: () => true, nightL: { key: "#ffe2bc", k: k.comic ? .78 : .5, sky: k.comic ? "#e6dfe8" : "#c8c0dc", land: "#7c6a62", h: k.comic ? .84 : .62, env: .42 } } : OFFL(0)), ...CLEAN }; }, o => o.n ? "n" : "");
  // 特寫：打開的鋼模，中間一顆從橘紅色慢慢變成藍色的玻璃。o.heat 1 火紅 → 0 涼了
  const MOLSET = set39("mould39", 240, 190, 60, k => { k.use("rough"); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) k.box(18 + i * 52 + (j % 2) * 20 - 20, -8, 16 + j * 48, 50.6, 8, 46.6, ["=#efd9b0", "=#e8cfa2", "=#f2dfba"][(i + j) % 3], { r: 1.2, seg: 1 });
    k.at(120, 0, 82, 0, () => F.mould39(k, { gap: 13.4 }), 8.6); const HOT = ["=#ff7a2e", "=#f0503c", "=#b84a8c", "=#5a58d0", "=#2c60e0"].map((c, i) => k.part(177.6, 42, 82, () => k.at(0, 0, 0, 4, () => k.tilt(0, 0, 0, 0, 8, 0, () => F.gemstone39(k, { r: 25, c }))), { cast: i === 4 })), glow = k.part(177.6, 30, 86, () => k.pic(0, -40, 20, 130, 110, cut((g, w, h) => { const v = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); v.addColorStop(0, "rgba(255,180,70,.7)"); v.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = v; g.fillRect(0, 0, w, h); }), { cut: 1, lit: 1, k: 4 }), { cast: false });
    k.tick((t, o) => { const e = o.heat || 0, i = e > .8 ? 0 : e > .6 ? 1 : e > .4 ? 2 : e > .2 ? 3 : 4; HOT.forEach((q, j) => { q.visible = i === j; }); glow.visible = e > .55; glow.scale.setScalar(.9 + Math.sin(t * 7) * .03); });
    return { ...CLOSEL, ...CLEAN }; }, () => ""), MOLCAM = asp => pov(150, 150, 214, 0, 44, 40, 60, asp);

  /* ---------- 七號展位：封櫃的晚上、半夜（只剩小燈）、隔天早上 ---------- */
  const DARKB = { night: () => true, nightL: { key: "#b4c2f0", k: .42, sky: "#93a2dc", land: "#525a78", h: .58, env: .36 } };
  const BOOTSET = set39("booth39", 256, 150, 60, k => { const n = k.o.n; BOOTH(k, { C: 1, n, dust: 0, open: (t, o) => o.open || 0, gem: (t, o) => !!o.gem, seal: (t, o) => o.seal || 0, off: (t, o) => !o.armed, maint: (t, o) => !!o.maint, bgem: (t, o) => !o.sunk, bag: k.o.bag ? 1 : 0, ban: k.o.ban ? [87, 9, 0, 180] : 0, more: () => { if (n){ k.light(108, 20, 46, { c: "#dceaff", k: .2, s: 0, a: 0, on: o => !!o.lampA }); k.light(190, 24, 50, { c: "#dceaff", k: .24, s: 0, a: 0, on: o => !!o.lampB }); led39(k, 0, 0, 0, .8, o => o.led); } } }); return { ...(n ? DARKB : SKY3.inside("day")), ...BADGE, ...CLEAN }; }, o => (o.n ? "n" : "") + (o.bag ? "g" : "") + (o.ban ? "b" : ""));
  // 特寫：展櫃裡的絨布座、藍色的石頭、伸進來的手。o.hand＝手伸進來幾成、o.got＝石頭在手上、o.bub＝看得到裡面的氣泡；o.left＝左手，手環的背面有一點綠光
  const GEMSET = set39("gem39", 240, 190, 90, k => { const LF = !!k.o.left, SK = k.c(HAND39), vel = k.c({ toy: "=#24408c", paper: "=#31508c", comic: "=#28468f", _: "=#1d3570" }), CX = 96, CZ = 70; k.use("plain"); k.box(120, -40, -40, 560, 240, 3, LF ? "=#131d3c" : k.c(NAVYP), { r: 0, seg: 1 }); k.use("fabric"); k.box(120, -6, 60, 460, 6, 200, sh(vel, -.12), { r: 0, seg: 1 }); k.pad(CX, 0, CZ, 104, 26, 78, vel, { e1: .5, e2: .5 }); k.ball(CX, 25, CZ + 3, 24, 4.6, 18, sh(vel, -.42), { a: 26, b: 12 });
    k.use("plain"); k.box(120, 0, -12, 300, 200, 1.4, "#dcf2fb", { r: 0, seg: 1, mat: "glass" }); k.use("gold"); k.box(120, -2, -12, 300, 4, 5, "gold", { r: .4, seg: 1, mat: "gold" }); k.use("noline"); k.box(-22, 0, -12, 3, 200, 3, "=#eef4fa", { r: 0, seg: 1 }); if (LF){ k.light(120, 60, 100, { c: "#dceaff", k: .5, s: 70, a: .16 }); }
    const gem = () => { k.tilt(0, 0, 0, 0, 30, 0, () => F.gemstone39(k, { r: 17 })); }, bub = () => { k.use("noline"); [[-6, 1, 11, 1.5], [-1, -3, 13.6, 1], [5, 2, 11.4, 1.9], [8, -2, 9.6, .9], [1, 4, 9.4, 1.1], [-9, -3, 9.4, .8]].forEach(([x, y, z, r]) => { k.ball(x, y, z, r, r, r * .6, "=#e6f3ff", { a: 14, b: 9, mat: "glow" }); }); };
    const still = k.part(CX, 34, CZ + 4, () => { gem(); }), sb = k.part(CX, 34, CZ + 4, bub, { cast: false }), hand = k.part(0, 0, 0, () => { k.at(0, 0, 0, 0, () => pinch39(k, SK, { band: LF })); }), held = k.part(0, 0, 0, () => k.at(-9, 0, 1, 0, gem)); if (LF) led39(k, 0, 0, 0, 1.7, o => (o.hand || 0) > .1 ? HPOS(o, [64, 1.6, 21]) : 0);
    const HPOS = (o, a = [0, 0, 0]) => { const e = 1 - (o.hand || 0), l = o.lift || 0; return [CX + 13 + e * 118 + a[0] + l * 26, 36 + e * 26 + a[1] + l * 26, CZ + 6 + e * 30 + a[2] + l * 6]; };
    k.tick((t, o) => { const p = HPOS(o); hand.position.set(...p); held.position.set(...p); held.visible = !!o.got; still.visible = !!o.gem && !o.got; sb.visible = !!o.gem && !o.got && !!o.bub; hand.visible = (o.hand || 0) > .02; });
    return { ...(LF ? CLOSEN : CLOSEL), ...CLEAN }; }, o => o.left ? "l" : ""), GEMCAM = asp => pov(116, 84, 196, 0, 22, 40, 90, asp), GEMCAML = asp => pov(134, 90, 206, 0, 22, 42, 90, asp);
  // 特寫：水景的淺盆，從上面看下去。o.hand＝手在上面、o.drop 0…1 石頭往下沉
  const BOWLSET = set39("bowl39", 240, 190, 60, k => { const SK = k.c(HAND39), S = 3.3, CX = 120, CZ = 74, at = [CX + 9 * S, 3 * S, CZ + 2.4 * S]; k.use("wood"); k.box(120, -7, 74, 420, 7, 180, "=#f7f3e8", { r: 1 }); k.at(CX, 0, CZ, 0, () => F.seabowl39(k, { w: 58, h: 0, card: 0, gone: (t, o) => (o.drop || 0) < 1 }), S);
    const st = k.part(at[0], at[1], at[2], () => k.tilt(0, 0, 0, 24, 30, 14, () => F.gemstone39(k, { r: 2.5 * S, c: "=#2450c4" }))), hand = k.part(at[0] + 4, 44, at[2], () => k.at(0, 0, 0, -8, () => pinch39(k, SK, {}), .82)), RG = [0, 1, 2].map(i => k.part(at[0], 4.4 * S, at[2], () => { k.use("noline"); k.ring(0, 0, 0, 10, .5, "=#f4fbff", { rx: 90, a: 40, b: 5, sy: .7, mat: "glow" }); }, { cast: false }));
    k.tick((t, o) => { const d = o.drop || 0, h = o.hand ?? 1, y = d < .5 ? lerp(36, 4.4 * S - at[1], (d / .5) ** 2) : lerp(4.4 * S - at[1], 0, within(d, .5, 1)); st.visible = d < 1 && (h > .05 || d > 0); st.position.set((1 - h) * 40 * (d ? 0 : 1), y + (d ? 0 : (1 - h) * 40), 0); hand.position.set((1 - h) * 90, (1 - h) * 50, (1 - h) * 30); hand.visible = h > .03; RG.forEach((r, i) => { const v = d >= 1 ? within(o.wave || 0, i * .16, .7 + i * .16) : d > .5 ? within(d, .5 + i * .1, 1.4) * .4 : 0; r.visible = v > 0 && v < 1; r.scale.setScalar(.3 + v * 2.6); }); });
    k.light(170, 70, 110, { c: "#dceaff", k: .5, s: 60, a: .14 }); return { ...CLOSEN, ...CLEAN }; }, () => ""), BOWLCAM = asp => pov(128, 140, 196, 0, 46, 40, 60, asp);

  /* ---------- 儲物間：門關著、從裡面扣上；灰色的外套掛在衣架上 ---------- */
  const STOSET = set39("store39", 224, 140, 60, k => { STORE(k, { C: 1, lid: 0, shut: 1, bolt: (t, o) => o.bolt || 0, coat: (t, o) => o.coat !== 0, bed: 0, trash: 0, more: () => { k.at(178, .1, 24, -14, () => F.bedbox39(k)); k.light(170, 30, 44, { c: "#bcd8ff", k: .3, s: 20, a: .14, on: o => !!o.n }); const L2 = k.part(0, 0, 0, () => { k.use("plain"); k.box(112, 52.3, 2, 43.4, 2, 2.2, "=#6a7488", { r: .6 }); }); k.tick((t, o) => { L2.visible = !!o.n; }); k.floor({ kind: "lino", c: CONC, size: 38, x0: -38, x1: 304, z0: 79.6, z1: 200, y: -.05, slab: 0 }); } }); return { ...(k.o.n ? { night: () => true, nightL: { key: "#b9c8ee", k: .44, sky: "#9aa8dc", land: "#5c617c", h: .6, env: .38 } } : BACKL), ...CLEAN }; }, o => o.n ? "n" : "");
  /* ---------- 卸貨區：天剛亮，鐵捲門開著 ---------- */
  const DAWN39 = { night: () => false, dayL: { key: "#ffe6c8", k: .74, sky: "#d8dcec", land: "#a09a98", h: .8, env: .54 } }, DOCKSET = set39("dock39", 288, 150, 60, k => { DOCK(k, { C: 1, lid: 0, open: (t, o) => o.up ?? 1, sky: "dusk", van: 0, pails: 0, wand: 0, tray: kk => { const p = kk.part(0, 0, 0, () => F.pockets39(kk)); kk.tick((t, o) => { p.visible = !!o.pock; }); }, more: () => k.floor({ kind: "stone", c: CONC, size: 44, x0: -44, x1: 352, z0: 89.6, z1: 224, y: -.05, slab: 0 }) }); return { ...DAWN39, ...CLEAN }; }, () => "");
  const SITZ = () => E3.style === "paper" ? 7 : 0, CAM3Z = asp => pov(70, 72, 146, -14, 24, 40, 60, asp), LEDPOS = () => ({ toy: [118.6, 20.6, 43], block: [118, 21, 42] })[E3.style] || [118, 25, 42], LEDPOS2 = () => ({ toy: [180.6, 20.4, 30.4], block: [181, 20.6, 29], paper: [183.5, 20, 32.4] })[E3.style] || [182.5, 22.2, 30.4];
  CLIP3.ARM.stuff39 = { t: 1.4, k: [{ sF: 66, eF: 20, oF: 10, sB: 60, eB: 8, lean: 22, hx: 18 }, { sF: 66, eF: 20, oF: 10, sB: 56, eB: 10, lean: 24, hx: 18 }] };

  /* ---------- 十個畫面 ---------- */
  CLIP3.ITEM.wand39 = { way: "rod", c: "", f(k){ k.use("plain"); k.box(0, -1, 3, 2.2, 1.8, 8, INK, { r: .7 }); k.box(0, -1, 12, 4.2, 1.6, 11, INK, { r: .8 }); k.ball(0, .9, 7.4, .6, .4, .6, "=#5fe08a", { a: 10, b: 6, mat: "glow" }); } };
  CLIP3.ITEM.lamp39 = { way: "up", c: "", f(k){ k.use("plain"); k.box(0, -.4, 1, 3.4, .8, 6.4, INK, { r: .4, seg: 1 }); k.use("noline"); k.box(0, -.7, 1, 2.8, .3, 5.6, "=#eaf4ff", { r: .1, seg: 1, mat: "glow" }); k.turn(0, -9, 1, [[0, 0], [4.2, 0], [1.6, 8.2], [0, 8.2]], "=#dcecff", { seg: 18, round: 1, mat: "sheen" }); } };
  Object.assign(CLIP3.ARM, {
    // 右手拿著手機往下照，左手伸到櫃子裡；金屬探測棒從上到下掃一遍
    steal39: { t: 1.5, get k(){ const s = { toy: 104, block: 102, paper: 90 }[E3.style] || 88; return [{ sF: 62, eF: 26, oF: 12, sB: s, eB: 8, lean: 8, hx: 12 }, { sF: 64, eF: 24, oF: 12, sB: s - 4, eB: 12, lean: 9, hx: 12 }]; } },
    sink39: { t: 1.5, get k(){ const s = { toy: 118, block: 106, paper: 92 }[E3.style] || 90; return [{ sF: 34, eF: 62, oF: 14, sB: s, eB: 6, lean: 14, hx: 16 }, { sF: 36, eF: 60, oF: 14, sB: s - 4, eB: 10, lean: 15, hx: 16 }]; } },
    scan39: { t: 1.1, dir: 1, k: [{ sF: 104, eF: 8, oF: 8 }, { sF: 34, eF: 14, oF: 4, lean: 6, hx: 8 }] }
  });
  const inat = (set, view, base, f) => shoot(set, view, base, f), LEAK = { d3: { ...W39.qiC.d3, watch: "=#20242e" } }, CASEPOS = [[126, 53]];
  const SHELTER = [178, 22], ONFLOOR = () => ({ toy: 0, block: 1 })[E3.style] || 0;
  const replay39 = {
    "3/5": inat(INSET, null, {}, u => ({ view: glide(vw(128, 34, 168, 19, 21, 26), vw(118, 34, 132, 19, 21, 28), soft(within(u, 0, .36))), opt: { cash: u > .74 }, who: { qiC: { at: [[100, 50]], head: 152, turn: 34, still: true, pose: u < .62 ? "stand+deskwrite@pen" : u < .84 ? "stand+put@cash" : "stand", nod: u < .62 ? 12 : 4 }, raoC: { at: [[118, 9 + SITZ(), SITC()]], head: -10, still: true, pose: u > .8 ? "sit+count33" : "sit+type", mood: "plain", nod: 8 } }, zoom: { room: POLSET, view: POLCAM(ASPR), rect: RCELL, opt: { w: within(u, .12, .56), up: soft(within(u, .56, .7)) } } })),
    "3/12": inat(STUSET, null, {}, u => ({ view: glide(vw(166, 34, 150, 18, 21, 28), vw(172, 32, 112, 18, 21, 30), soft(within(u, 0, .4))), opt: { n: u > .52 ? 1 : 0, gate: u < .3 ? 1 : 1 - soft(within(u, .34, .46)), inside: u > .2 }, who: { qiC: { at: [[158, 42]], head: 148, turn: 30, still: true, pose: u < .2 ? "stand+hold@pan" : u < .34 ? "stand+put@pan" : u < .48 ? "stand+door" : "stand+cross", nod: 6, look: { coat: null, top: "=#f4f4f0", rolled: "both", apron: "=#3d4f80", d3: { coat: null, top: "=#eceef0", tie: "=#4f8fd8", bottom: SUIT, apron: "=#3d4f80" } } } }, zoom: u > .56 ? { room: MOLSET, view: MOLCAM(ASPR), rect: RCELL, opt: { heat: 1 - within(u, .6, .92) } } : null })),
    "3/25 20:00": inat(BOOTSET, null, { ban: 1, bag: 1 }, u => { const go = within(u, .74, .84); return { view: glide(vw(122, 34, 156, 20, 21, -20), vw(120, 32, 128, 20, 21, -22), soft(within(u, 0, .36))), opt: { open: u < .56 ? 1 : 1 - soft(within(u, .56, .66)), gem: u > .34, seal: 0 }, who: {
      qiC: { at: CASEPOS, head: 196, turn: 24, still: true, pose: u < .16 ? "stand+hold@gembox39" : u < .36 ? "stand+into39@gem39" : u < .56 ? "stand+hold@gembox39" : u < .66 ? "stand+door" : "stand+into39@key" },
      dengC: { at: [[162, 52]], head: -100, still: true, pose: "stand", turn: 14 }, keC: { at: [[78, 56]], head: 116, still: true, pose: u > .36 && u < .56 || u > .8 ? "stand+cam" : "stand" } },
      zoom: u > .16 && u < .72 ? { room: GEMSET, view: GEMCAM(ASPR), rect: RCELL, opt: { gem: u > .36, got: u <= .36, bub: u > .44, hand: u < .36 ? soft(within(u, .18, .3)) : 1 - soft(within(u, .38, .48)) } } : null }; }),
    "3/25 20:10": inat(AISET, null, { gem: 1, seal: 1, bag: 1, armed: 0 }, u => { const v = within(u, .02, .84); return { view: glide(pov(206, 58, 140, 50, 9, 46, 60), pov(200, 60, 134, 49, 9, 44, 60), soft(u)), opt: { ban: dragAt(v), mk: v > .3, sight: 1, cut: v > .72 }, who: { qiC: puller(v), keC: { at: [[62, 40]], head: 84, still: true, pose: "stand" } } }; }),
    "3/25 22:00": inat(STOSET, null, {}, u => ({ view: glide(vw(150, 34, 168, 20, 21, -22), vw(168, 24, 118, 19, 22, -24), soft(within(u, 0, .5))), opt: { bolt: soft(within(u, .04, .18)), coat: 1, n: u > .5 ? 1 : 0 }, who: { qiC: { at: [[SHELTER[0], SHELTER[1], ONFLOOR()]], head: 34, turn: 26, still: true, pose: u > .24 && u < .46 || u > .7 ? "floor+drink@bottle" : "floor+text", nod: u > .24 && u < .46 || u > .7 ? -4 : 12 } }, zoom: { room: AISET, view: CAM3Z(ASPR), rect: LCELL, name: "展場", ids: [], who: u < .5 ? { guardC: { at: [[232, 66], [60, 68], [-60, 70]], u: within(u, .02, .56), pose: "stand" } } : {}, opt: { n: u > .5 ? 1 : 0, armed: u > .5, gem: 1, seal: 1, mk: 1 } } })),
    "3/26 02:00": inat(CTRSET, null, {}, u => ({ view: glide(pov(196, 70, 176, 13, 19, 36, 60), pov(192, 68, 166, 14, 19, 36, 60), soft(u)), opt: { open: 1, lit: 1, dot: u > .22, spin: 50 }, who: { deC: { at: [OVEN], head: 4, still: true, pose: "stand+cross", nod: 10 } }, zoom: { room: BOOTSET, view: pov(150, 50, 118, 18, 20, 40, 60, ASPR), rect: LCELL, name: "七號展櫃", opt: { n: 1, bag: 0, ban: 0, armed: u < .22, maint: u >= .22, gem: 1, seal: 1 } } })),
    "3/26 02:01": inat(BOOTSET, null, { n: 1, maint: 1 }, u => { const a = u < .16; return { view: glide(vw(134, 34, 156, 20, 21, -20), vw(120, 36, 122, 18, 20, -56), soft(within(u, 0, .3))), door: to => to === "store" ? 1 - soft(within(u, .1, .24)) * .7 : 0, opt: { open: u < .44 ? soft(within(u, .3, .4)) : u < .84 ? 1 : 1 - soft(within(u, .84, .96)), gem: u < .62, seal: u > .32 ? "cut" : 1, lampA: u > .16, led: u > .2 ? LEDPOS() : 0 }, who: {
      qiC: a ? { at: [[170, -6], [168, 20], [146, 48], ...CASEPOS], u: within(u, 0, .16), pose: "stand+give@lamp39", look: LEAK } : { at: CASEPOS, head: 196, turn: -28, still: true, pose: u < .3 ? "stand+steal39@lamp39" : "stand+steal39@lamp39", look: LEAK, mood: "plain" } },
      zoom: u > .4 ? { room: GEMSET, view: GEMCAML(ASPR), rect: RCELL, opt: { left: 1, gem: u < .66, got: u >= .66, hand: soft(within(u, .44, .62)) * (1 - soft(within(u, .84, 1)) * .8), lift: soft(within(u, .7, .84)) } } : null }; }),
    "3/26 02:02": inat(BOOTSET, null, { n: 1, maint: 1 }, u => ({ view: glide(vw(180, 34, 156, 20, 21, 14), vw(196, 30, 124, 20, 23, 12), soft(within(u, 0, .36))), opt: { gem: 0, seal: "cut", lampB: 1, sunk: u > .62, led: u > .16 && u < .7 ? LEDPOS2() : 0 }, who: { qiC: u < .14 ? { at: [...CASEPOS, [150, 52], [173.5, 34]], u: within(u, 0, .14), pose: "stand+give@lamp39", look: LEAK } : { at: [[173.5, 34]], head: 98, turn: 20, still: true, pose: u < .7 ? "stand+sink39@lamp39" : "stand+give@lamp39", look: LEAK, nod: 14 } }, zoom: u > .2 ? { room: BOWLSET, view: BOWLCAM(ASPR), rect: [.6, .105, .375, .45], opt: { hand: u < .5 ? soft(within(u, .22, .36)) : 1 - soft(within(u, .52, .66)), drop: within(u, .4, .58), wave: within(u, .5, .9) } } : null })),
    "3/26 06:36": inat(DOCKSET, null, { pock: 1 }, u => { const out = within(u, .56, 1); return { view: glide(vw(128, 34, 196, 17, 21, -16), vw(136, 36, 176, 17, 21, -14), soft(within(u, 0, .5))), who: { hideC: out > 0 ? { at: [[104, 50], [140, 44], [160, 4], [164, -90]], u: out, pose: "stand" } : { at: [[104, 50]], head: 24, still: true, pose: "stand+handsup" }, kunC: { at: [[76, 52]], head: out > 0 ? 40 : 88, still: true, pose: out > 0 ? "stand" : "stand+scan39@wand39" } }, zoom: u < .62 ? { room: DOCKSET, view: pov(24, 62, 50, 0, 62, 30, 60, ASPR), rect: RCELL, opt: { pock: 1 } } : null }; }),
    "3/26 07:48": inat(BOOTSET, null, { bag: 0 }, u => ({ view: glide(vw(132, 34, 168, 20, 21, 22), vw(140, 32, 124, 20, 21, 24), soft(within(u, .2, .6))), opt: { gem: 0, seal: "cut", armed: 0, sunk: 1 }, who: { qiC: { at: [[154, 52]], head: -14, still: true, pose: "stand+phone", mood: "worried" } }, zoom: u < .46 ? { room: "hall/lobby", view: pov(126, 44, 74, 0, 14, 44, 60, ASPR), rect: LCELL, name: "正門", who: { qiD: { at: [[126, 40], [126, 14], [126, -16]], u: within(u, .04, .4), pose: "stand" } }, opt: { phase: 0 } } : null }))
  };
  W39.qiD = W39.qiC;
  const pick39 = (...ts) => Object.fromEntries(ts.map(t => [t, replay39[t]]));
  const OVER39 = (g, w, h, q, scr) => { const u = q.k, t = q.beat.t;
    if (t === "3/5") CARD39(g, w, h, fade(u, .4, 1.2), [.2, .1], [["保額", "#cfe0ff", .044], ["1,500 萬 → 4,500 萬", "#ffe07a", .05]], .33);
    if (t === "3/12"){ const d = 1 + Math.min(2, u * 3 | 0); CARD39(g, w, h, fade(u, .04, 1.2), [.17, .1], [["窯，第 " + ["一", "二", "三"][d - 1] + " 天", "#ffc070", .056]], .26); }
    if (t === "3/25 20:00") CARD39(g, w, h, fade(u, .46, .74), [.788, .37], [["是玻璃：裡面有氣泡", "#8fe6ff", .044]], .34);
    if (t === "3/25 20:10") CARD39(g, w, h, fade(u, .74, 1.2), [.24, .74], [["三號鏡頭看不到了", "#ffb49a", .05]], .34);
    if (t === "3/26 02:00"){ const s = Math.max(0, Math.min(180, (u - .22) / .7 * 180)) | 0; CARD39(g, w, h, fade(u, .24, 1.2), [.8, .1], [["雷射停用", "#ffb49a", .05], ["0" + (s / 60 | 0) + ":" + String(s % 60).padStart(2, "0") + " ／ 03:00", "#ffffff", .052]], .3); }
    if (t === "3/26 07:48"){ CARD39(g, w, h, fade(u, .02, .46), [.2125, .37], [["07:41　刷卡進場", "#8fe6ff", .044]], .3); CARD39(g, w, h, fade(u, .54, 1.2), [.2, .12], [["07:48　撥出", "#cfe0ff", .044], ["聯安產物保險", "#ffe07a", .054]], .3); } };
  const RP39 = (...ts) => CLIP3.cuts(pick39(...ts), { over: OVER39 }), ACTRL = RP39("3/26 02:00"), RAISLE = RP39("3/25 20:10");
  CLIP3.stage("laserhall:c39_insure", RP39("3/5")); CLIP3.stage("laserhall:c39_studio", RP39("3/12")); CLIP3.stage("laserhall:c39_booth", RP39("3/25 20:00", "3/26 07:48")); CLIP3.stage("laserhall:c39_store", RP39("3/25 22:00")); CLIP3.stage("laserhall:c39_zoom", RP39("3/26 02:01", "3/26 02:02")); CLIP3.stage("laserhall:c39_dock", RP39("3/26 06:36"));
  CLIP3.stage("laserhall:c39_aisle", byCam(q => q.A && q.A.clean ? RAISLE : whichcam(q), [...AISLECLIPS, RAISLE])); CLIP3.stage("laserhall:c39_control", either(AR, ACTRL));
  /* ================= 走道的過場 =================
     兩天的開頭：展場的全景（七號在左、十二號在右）。最後：開幕以前，走道上站滿了人（鄧主任讓到旁邊，理賠的人抱著保單夾，偵查隊的人站在最後面的小走道裡） */
  Object.assign(CLIP3.ARM, {
    straps39: { t: 1.8, get k(){ const s = { toy: 26, paper: 34, block: 30 }[E3.style] || 24; return [{ sF: s, eF: 122, oF: 16, sB: s, eB: 122, oB: 16, hx: 6 }, { sF: s + 3, eF: 119, oF: 16, sB: s + 3, eB: 119, oB: 16, hx: 9 }]; } },
    cuff39: { t: 1.9, k: [{ sF: 26, eF: 60, tF: 52, sB: 20, eB: 60, tB: 48, lean: 4, hx: 18 }, { sF: 28, eF: 62, tF: 52, sB: 21, eB: 61, tB: 48, lean: 5, hx: 22 }] }
  });
  const COURT39 = o => !o.clip && cast(o, "yan"), YAW39 = 26, SEATS39 = {
    _you: { x: 62, z: 86, head: 66 }, qi: { x: 148, z: 44, head: -6, turn: 10 }, ke: { x: 178, z: 40, head: -4, turn: 14 }, de: { x: 226, z: 52, head: -12, turn: 18 }, yan: { x: 262, z: 66, head: -10, turn: 20 }
  };
  const HOLD39 = { ke: "stand+straps39", yan: "stand+behind39" };
  CLIP3.ARM.behind39 = { t: 1.7, get k(){ const [s, e] = { toy: [-34, 34], paper: [-40, 30] }[E3.style] || [-50, 14]; return [{ sF: s, eF: e, oF: -14, sB: s, eB: e, oB: -14 }, { sF: s - 1, eF: e + 2, oF: -14, sB: s - 1, eB: e + 2, oB: -14 }]; } };
  // 參展商、主辦單位、花店的人、偵查隊的人：衣服都不用夥伴的顏色
  const SOMEONE39 = (o, d) => ({ skin: "#e4bd98", hair: "#2a2220", hairStyle: "short", top: "#efeae0", bottom: "#3a4250", ...o, d3: d });
  const EXPOLK = [
    ["c39a", SOMEONE39({ hairStyle: "bun", coat: "#8fa58c" }, { coat: "=#8ea489", bottom: "=#5d6a5c", cut: "suit" }), 26, 34, 40, "stand"], ["c39b", SOMEONE39({ hairStyle: "bald", age: "old", hair: "#9a9a94", coat: "#a8927a", glasses: true }, { coat: "=#a58f78", bottom: "=#6a5c4e", cut: "suit" }), 56, 38, 44, "cross"],
    ["c39c", SOMEONE39({ hairStyle: "pony", top: "#d8b7a0", apron: "#6f8a5e" }, { top: "=#dcbfa8", apron: "=#6f8a5e", bottom: "=#5a5f6c" }), 8, 56, 52, "hold@bouquet"], ["c39d", SOMEONE39({ hairStyle: "slick", coat: "#5e6a80" }, { coat: "=#7c869a", bottom: "=#5a6274", tie: "=#c08a4a", cut: "suit" }), 306, 44, -26, "stand"],
    ["c39e", SOMEONE39({ hairStyle: "long", coat: "#c9a27a" }, { coat: "=#c79f78", bottom: "=#6b5a4c", cut: "open" }), 330, 58, -30, "stand"]
  ], TEAM39 = [
    ["x39_wang", { skin: "#e0b48c", hair: "#1a1410", hairStyle: "short", top: "#3a5a8a", bottom: "#24324e", hat: "police" }, 189, 6, 6, "stand"], ["c39p", SOMEONE39({ hairStyle: "short", coat: "#6a6f66" }, { coat: "=#7b8078", bottom: "=#4a4e4a", tie: "=#8a5a4a", cut: "suit" }), 206, -4, -2, "stand"], ["c39q", SOMEONE39({ hairStyle: "slick", skin: "#d0a47c", coat: "#8a7a5e" }, { coat: "=#93836a", bottom: "=#51493d", cut: "zip" }), 193, -16, 4, "cross"]
  ];
  const PEOPLE39 = o => { if (!COURT39(o)) return []; const lk = id => lookOf(id), at = (id, L, x, z, head, act, more) => ({ id, L, x, y: 60 + z, head, ...(act.includes("+") ? CLIP3.pose(act, L) : { act }), ...more }), told = (o.people || []).some(p => p.pose === "cry" || p.act === "cry");
    return [at("deng", lk("deng"), 88, 60, 58, "stand+cross", { turn: 0 }), at("rao", lk("rao"), 124, 80, 60, "stand+hold@folder39", { turn: -20, nod: told ? 14 : 0 }), ...TEAM39.concat(EXPOLK).map(([id, L, x, z, h, a]) => at(id, L, x, z, h, a === "stand" ? "idle" : "stand+" + a))];
  };
  const SCENE39 = {
    people: PEOPLE39,
    dress: (p, o) => { const s = COURT39(o) && SEATS39[p.id]; if (!s) return null; const { z, ...at } = s, busy = ["talk", "cry", "point"].includes(p.act), pose = p.id === "qi" && p.act === "cry" ? "stand+cuff39" : !busy && HOLD39[p.id]; return { ...at, y: 60 + z, talking: p.act === "talk", ...(p.id === "ke" ? { L: { ...p.L, pack: "#7f8a94" } } : {}), ...(p.id === "qi" && p.act === "cry" ? { L: { ...p.L, d3: { ...((p.L || {}).d3 || {}), watch: "=#20242e" } }, mood: "sad", nod: 10 } : {}), ...(pose ? CLIP3.pose(pose, p.L) : {}) }; },
    shot: (ppl, o) => COURT39(o) ? { x: 158, y: 60 + 50, w: 260, pitch: 13.4, up: 23, yaw: YAW39 } : NOTE3.TITLE(o) ? { x: 176, y: 60 + 30, w: 258, pitch: 12, up: 32, yaw: YAW39 } : null, edge: 1e4
  };
  // 自首的時候：左手的袖口下面，一點綠色的光
  const glow39 = k => led39(k, 0, 0, 0, 1.3, o => COURT39(o) && (o.people || o.cast || []).some(p => p.id === "qi" && /cry/.test(p.pose || p.act || "")) ? { toy: [151.4, 12.6, 53], block: [151.6, 13, 53], paper: [152, 15, 52] }[E3.style] || [150.6, 17, 52.6] : 0);
})();
