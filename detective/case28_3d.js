/* =========================================================
   第 28 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case28_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 漁船、巡防艇、旗標浮球、海圖、雷達、神明桌、浮球架、船艙裡的東西在 style3d/port3.js
   - 船塢裡的船橫著停在兩條鐵軌上（船頭在左），靠海的鐵捲門在右邊；梯子在船的正面
   - 後甲板、駕駛艙和船塢裡的船是同一艘：駕駛艙在前面，艙口在後甲板的中間，船尾的欄杆靠鏡頭
   - 阿珠冰店和漁港夜裡那個場景（case26_3d.js 的 pierPhone）是同一間
   ========================================================= */
(() => {
  const EP28 = typeof CASES !== "undefined" && CASES.find(c => c.id === "jinshunfa");
  if (!EP28 || !EP28.world || !EP28.world.cg || !EP28.world.cg.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, LIST = ART2D.listed, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, scrib, cut, Y1, sitz, cast, opened, pale, frameway, around, rig } = NOTE3, room = NOTE3.room("jinshunfa"), got = NOTE3.got;
  const lookOf = id => EP28.suspects.find(q => q.id === id).look, W = EP28.looks, actor = NOTE3.actor(W), high = () => E3.style === "toy" || E3.style === "block";
  const flat = { r: 0, seg: 1 }, INKC = "=#3f4452", asked = id => typeof C28T !== "undefined" && !!C28T && C28T.has(id);

  /* ---------- 人物 ---------- */
  // 海巡的制服、舊的藍色外套都給原色，才不會變成夥伴的藍色
  LOOK3.tailor(EP28, { fang: "zip", jian: "zip", fu: "zip", fuC: "zip", yun: "open" });
  const NAVY = "=#36435f"; [["fang", { coat: NAVY, bottom: NAVY, capColor: NAVY }], ["jian", { coat: "=#4d6484", bottom: NAVY }], ["fu", { capColor: "=#3f4c68" }], ["yun", { coat: "=#a3b3c6", bottom: "=#56607a" }]].forEach(([id, d]) => { const q = lookOf(id); q.d3 = { ...q.d3, ...d }; }); W.fuC.d3 = { ...W.fuC.d3, capColor: "=#3f4c68" };
  // 巡防艇上的人：深藍色的制服、橘色的救生衣
  const crew = { age: "adult", cut: "zip", coat: "#24324e", top: "#f4f4f0", bottom: "#24324e", vest: "#f07a2c", vestTrim: "#f4f6ee", d3: { coat: NAVY, bottom: NAVY, capColor: NAVY } };
  Object.assign(W, { cgA: { ...crew, skin: "#d8a880", hair: "#1e1e1e", hairStyle: "short", hat: "cap", capColor: "#24324e" }, cgB: { ...crew, skin: "#e8c8a8", hair: "#2a2220", hairStyle: "short", mood: "tired" }, cgC: { ...crew, skin: "#c8946a", hair: "#1e1e1e", hairStyle: "slick" } });

  /* ---------- 這一集共用的港口：海、碼頭的地面、黃黑相間的邊 ---------- */
  const CONC = C3("#bdbab1", "#c0bdb5", "#9b988f", "#c8c4b6"), TIN = C3("#b4bfc8", "#b8c1c9", "#94a0aa", "#c4ccd2"), TIND = C3("#9ba8b4", "#a1adb8", "#7b8894", "#aab8c4"), WHITEW = C3("#f3f4f1", "#f2f2ef", "#dfe2df", "#f6f0dc"), NAVYB = { toy: "=#39517f", paper: "=#486090", comic: "=#3f5a94", _: "=#2b4066" };
  const PODC = k => k.comic ? { c: "=#e0dac6" } : {};
  const skyOf = ph => ph ? "day" : "cloudy";
  // sky 天氣、edge 碼頭邊的 z、back 後面從哪裡開始是海（不寫＝後面有房子）、sea0～sea1 後面看得到海的那一段、wy 水面
  const shore = (k, q) => { const { sky, x0 = -260, x1 = 600, back = -6, edge = 54, wy = -14, h = 66, front = 250, c = CONC, land = "harbor", wide, inland } = q; if (wide) around(k, sky, land, 200, -70, 480); else k.outdoor(inland ? { h, z0: -74, far: SKY3.far(sky, land), fy: -14, fh: 150, out: 170 } : { h, z0: -240, far: SKY3.far(sky, land), fy: -24, fh: 175, out: 170 }); if (!inland) k.sea(sky, { x0: x0 - (wide ? 540 : 0), x1: x1 + (wide ? 540 : 0), z0: wide ? -420 : -240, z1: back, y: wy, n: 24 }); if (front > edge) k.sea(sky, { x0: x0 - (wide ? 540 : 0), x1: x1 + (wide ? 540 : 0), z0: edge + 1, z1: front, y: wy, n: 22, seed: 6 }); k.floor({ kind: "tile", mat: "rough", c, size: 44, vary: .05, x0, x1, z0: inland ? -72 : back, z1: edge, slab: 0 }); k.use("rough"); if (!inland) k.box((x0 + x1) / 2, wy - 6, back + 1.6, x1 - x0, -wy + 5.6, 3, sh(k.c(c), -.16), { ...flat }); k.at((x0 + x1) / 2, 0, edge, 0, () => F.quay(k, { w: x1 - x0, h: 24, tyres: q.tyres || [] })); };
  // 海堤：一長條水泥，前面堆著消波塊，盡頭一座小燈塔
  const mole = (k, x0, x1, z, o) => { const { wy = -14, lamp = x1 - 12, n = 0, on } = o || {}, c = k.c(C3("#c2beb2", "#c4c0b6", "#a5a196", "#ccc6b4")); k.use("rough"); k.box((x0 + x1) / 2, wy - 4, z, x1 - x0, 16, 13, c, { r: .8, seg: 1 }); k.box((x0 + x1) / 2, wy + 11.4, z - 4, x1 - x0, 4, 4, sh(c, .06), { r: .6, seg: 1 }); for (let i = 0; i < n; i++) k.at(x0 + (i + .5) * (x1 - x0) / n, wy - 1, z + 10 + (i % 2) * 5, 0, () => F.tetrapod(k, { s: .8, turn: i * 53, rx: i * 17 % 30, ...PODC(k) })); if (lamp){ k.use("paint"); k.turn(lamp, wy + 12, z, [[0, 0], [5.4, 0], [4, 24], [5, 24.6], [5, 26], [0, 26]], "=#e4574a", { seg: 20 }); [6, 15].forEach(y => k.turn(lamp, wy + 12 + y, z, [[0, 0], [5.1 - y * .055, 0], [4.9 - y * .055, 4.4], [0, 4.4]], "=#fbfaf5", { seg: 20 })); k.turn(lamp, wy + 38, z, [[0, 0], [2.6, 0], [2.6, 5], [0, 5]], on ? "=#fff2b0" : "=#dfe9ee", { seg: 14, mat: on ? "glow" : "glass" }); k.turn(lamp, wy + 43, z, [[0, 0], [4, 0], [.6, 3.4], [0, 3.6]], "=#e4574a", { seg: 18 }); } };
  // 鐵皮牆
  const tin = (k, c, h, more) => ({ h, c, pat: "corrugate", pc: sh(k.c(c), .05), base: "#6d767e", crown: "#8f9aa4", ...more });
  const FOGLIGHT = q => q && !got("e28_fog") ? { c: "#e6ebee", n: 0, f: 300 } : null;

  /* =========================================================
     海巡勤務中心：牆上的大螢幕、兩個鐘、白板；操作台（日誌、無線電、雷達）、印表機、傳真機、海圖桌
     ========================================================= */
  const CLOCKS = (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); T(g, "下次定時回報", w / 2, h * .54, h * .62, "#d8342c", { b: 900 }); };
  room("cg", "ops", (k, ph) => {
    const WL = C3("#eef1ef", "#eff1ee", "#d6dcd9", "#f4edd8"), LOW = C3("#4f6796", "#6078a2", "#35496f", "#6d84b4"), STEEL = { toy: "=#8d9bb0", paper: "=#98a4b6", comic: "=#93a3bc", _: "=#6f7d92" }, CAB = { toy: "=#cfd8e2", paper: "=#d3dae2", comic: "=#d6dfe8", _: "=#b2bdc9" };
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 9, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "tile", c: C3("#cdd6dd", "#d1d9df", "#b0bcc6", "#dad8c8"), size: 22, vary: .04 }, lip: LOW, ...pale(k, "#f4edd8", "#a4b6d2", { h: 9, kind: "paint" }), gap: [[122, 166]] });
    [[78, .84], [198, .84]].forEach(([x, a]) => ceil(k, x, 40, a, "#f6fbff"));
    // 兩個鐘：一個是現在的時間，一個寫著「下次定時回報」（一直沒有人去撥）
    k.at(20, 41, 0, 0, () => F.wallClock(k, {})); k.at(44, 41, 0, 0, () => F.wallClock(k, { now: 180, c: "=#f2c23a" })); k.pic(20, 27.6, 1, 17, 5.4, LINES("#fffdf6", [["現在時間", .86, "#2f4a78"]]), { k: 16 }); k.pic(44, 27.6, 1, 25, 5.4, CLOCKS, { k: 16 }); k.mark("d28_clock", 33, 42, 4);
    // 牆上的大螢幕、白板、單位的牌子
    k.at(118, 6, 0, 0, () => F.vmswall(k, { w: 98, h: 51, back: o => o.back })); k.mark("cctv28_vms", 112, 40, 4);
    k.at(197, 23.6, .4, 0, () => F.board(k, { w: 56, h: 34, kind: "white", papers: [[2, 1.6, 52, 30.8, ART2D.galeboard]] })); k.mark("o28_weather", 197, 49, 4);
    k.at(256, 40, .4, 0, () => F.plaque(k, { w: 48, h: 9, t: "南澳勤務中心", c: "#2f4a86" })); k.zone("R", () => { k.at(26, 20, 0, 0, () => F.lifevest(k, { note: ["出勤必穿"] })); k.at(48, 20, 0, 0, () => F.lifevest(k, { note: ["檢查日期 1/15"] })); });
    // 操作台：日誌、無線電、雷達、螢幕；兩張深藍色的椅子
    k.at(146, 0, 29, 0, () => { F.desk(k, { w: 104, d: 23, h: Y1, l: "side", r: "side", c: STEEL }); k.use("plain"); k.box(0, Y1, -8.6, 102, 4, 4.4, sh(k.c(STEEL), -.14), { r: .6 }); });
    sheet(k, 115, Y1, 32, 4, 17, 13, LIST("無線電值班日誌", ["", "", "", ""], { hd: "#2f4a86" })); k.at(127, Y1, 35, 28, () => F.pens(k, {}), .7); k.mark("doc28_log", 114, 22, 33);
    k.at(143, Y1, 28, 0, () => F.deskradio(k, {})); k.at(172, Y1, 27, -4, () => F.radarset(k, { echo: o => ph > 0 || asked("zu4") })); k.mark("doc28_radar", 169, 34, 35); k.at(190, Y1, 34, -14, () => F.phone(k, { c: "=#d8463a" }), .92);
    k.at(142, 0, 50, 184, () => F.office(k, { c: "=#3c4b6e", c2: "=#3c4b6e" })); k.at(188, 0, 47, 172, () => F.office(k, { c: "=#3c4b6e", c2: "=#3c4b6e" }));
    // 印表機（印好的航跡，旁邊一行鉛筆字）、傳真機（第二天才有紙）
    k.at(233, 0, 9, 0, () => F.filecab(k, { w: 29, d: 16, h: 17, n: 2, c: CAB, t: ["影印紙", "碳粉"] })); k.at(233, 17, 8, 0, () => F.printer(k, {})); k.tilt(233, 19.2, 19.4, 0, -72, 0, () => k.pic(0, 0, 0, 15, 11, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); R(g, w * .06, h * .1, w * .88, h * .15, "#dfe8f4"); for (let i = 0; i < 4; i++) R(g, w * .06, h * (.33 + i * .13), w * (i === 2 ? .88 : .8), h * .05, i === 2 ? "#4fb87a" : "#9aa6b8"); L(g, [[w * .1, h * .9], [w * .7, h * .86]], "#7a7f8a", h * .03); }, { k: 14 })); k.mark("doc28_track", 233, 32, 15);
    k.at(265, 0, 9, 0, () => F.filecab(k, { w: 29, d: 16, h: 17, n: 2, c: CAB, t: ["通報單", "聯絡簿"] })); k.at(265, 17, 8, 0, () => F.fax(k, { c: "=#e9e4d8", draw: (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); if (!ph) return; for (let i = 0; i < 5; i++){ if (i === 1 || i === 2) R(g, w * .04, h * (.1 + i * .17), w * .92, h * .13, "#ffe45c"); R(g, w * .1, h * (.13 + i * .17), w * .74, h * .06, "#5a6478"); } } })); k.mark("doc28_cell", 265, 32, 14);
    // 海圖桌
    k.at(40, 0, 23, 0, () => F.seachart(k, { w: 60, d: 26, h: 17 })); k.mark("o28_chart", 42, 20, 24);
    return { ...SKY3.inside(ph ? "day" : "cloudy"), view: 250, stand: { d28_clock: [20, 104], cctv28_vms: [82, 86] }, poses: k.o.clip ? [] : [{ at: [82, 96], x: 92, z: 62, head: 26 }] };
  });

  /* =========================================================
     海巡的碼頭：白色的勤務大樓、一灘一灘帶著鹽的水、救生圈；巡防艇回來以後，浮標躺在碼頭上
     ========================================================= */
  room("cg", "dock", (k, ph) => {
    const sky = skyOf(ph), out = ph || k.o.boat || got("e28_back");
    shore(k, { sky, edge: 55, h: 66, tyres: [-120, -40, 24, 300, 380] }); mole(k, 226, 520, -120, { n: 9, lamp: 470 }); if (ph) [[-10, 300, 60, 20, 14, .2], [40, 420, 72, -30, 20, .6]].forEach(f => k.put("gull", 0, 0, { fly: f }));
    // 勤務大樓：深藍色的簷口、一塊藍底的牌子、三扇窗
    const wall = { h: 66, c: WHITEW, base: "#8d969e", crown: NAVYB, dado: { h: 8, c: C3("#8fa2bc", "#94a6be", "#6e82a0", "#a4b6d0"), kind: "paint" } };
    k.wallRun({ a: -120, b: 220, ...wall, open: [[40, 66, 0, 45], [96, 122, 18, 40], [140, 166, 18, 40], [184, 210, 18, 40]] }); k.at(220, 0, 0, 90, () => k.wallRun({ a: 0, b: 96, ...wall }));
    k.doorway(40, 66, 45, { kind: "metal", c: "#8fa0b4", frame: "#3f5680", beyond: "#cfd8e0", view: (g, w, h) => { grad(g, 0, 0, w, h, ["#dfe8ee", "#b8c6d2"]); R(g, w * .2, h * .2, w * .6, h * .34, "#16324a"); L(g, [[w * .26, h * .46], [w * .5, h * .34], [w * .74, h * .26]], "#5af08a", h * .02); } }, "ops");
    [109, 153, 197].forEach(x => k.window3({ x, y: 18, w: 26, h: 22, view: (g, w, h) => { grad(g, 0, 0, w, h, ["#cfe6f2", "#8fb4cc"]); R(g, 0, h * .7, w, h * .3, "#6d8aa2"); }, frame: "#ffffff", nx: 2, deep: 3, blind: .3, blindC: "#eef2f4" }));
    k.at(153, 45, 1, 0, () => { k.use("plain"); k.box(0, 0, .8, 104, 13, 1.8, NAVYB, { r: .8, seg: 1 }); k.pic(0, .8, 1.9, 101, 11.4, (g, w, h) => { R(g, 0, 0, w, h, "#2b4066"); O(g, w * .08, h * .5, h * .36, "#ffffff"); O(g, w * .08, h * .5, h * .26, "#e2453a"); P(g, [[w * .08, h * .22], [w * .095, h * .5], [w * .08, h * .78], [w * .065, h * .5]], "#ffffff"); T(g, "海巡南澳分隊", w * .55, h * .55, h * .72, "#ffffff", { b: 900 }); }, { k: 12 }); });
    k.at(26, 28, .8, 0, () => { k.use("plain"); k.box(0, 0, 0, 21, 13, 1.2, "=#f2c23a", { r: .8, seg: 1 }); k.pic(0, .5, .8, 19.6, 11.8, LINES("#ffd95e", [["強風特報", 1, "#c8302a"], ["小船禁止出港", .74, "#2b303c"]]), { k: 16 }); });
    // 一灘一灘的水，乾掉的地方一圈白色的鹽
    [[138, 30, 40, 14, 3], [94, 12, 24, 9, 5], [250, 26, 30, 11, 8], [186, 42, 26, 8, 2], [300, 44, 20, 7, 6]].forEach(([x, z, w, d, s]) => k.at(x, .1, z, 0, () => F.saltpool(k, { w, d, seed: s }))); k.mark("d28_salt", 138, 4, 28);
    k.at(290, 0, 24, 0, () => F.lifepost(k, {})); k.mark("o28_ring", 290, 30, 28); [[118, 1], [262, 1], [330, 0]].forEach(([x, r]) => k.at(x, 0, 48, 0, () => F.bollard(k, { rope: r && out ? 1 : 0 })));
    k.at(244, 0, 9, 0, () => F.crate(k, {})); k.at(262, 0, 8, 12, () => F.drum(k, { c: "=#3f6fb0" }));
    // 巡防艇（船頭在左）、撈回來的浮標；艇上兩個人在沖甲板，一個年輕的坐在纜樁上
    if (out){ k.at(180, -14, 80, 180, () => F.patrolboat(k, { L: 172, W: 34 })); k.use("fabric"); [[118, 108], [262, 250]].forEach(([a, b]) => k.tube([[a, 7, 48], [(a + b) / 2, 1, 57], [b, -1, 66]], .7, "=#f0e2b8")); }
    if (out || k.o.buoy) k.at(18, 0, 27, 0, () => F.vmsfloat(k, {})); k.mark("o28_buoy", 52, 16, 31); k.mark("o28_patrol", 170, 14, 66);
    const C = k.o.clip || k.o.scene, spray = out && !C ? k.fog({ x0: 128, x1: 150, z0: 74, z1: 84, y: [-8, 6], n: 12, w: [6, 14], c: "#ffffff", a: .9, v: 9, seed: 3 }) : null;
    return { ...SKY3.light(sky), view: 260, edge: k.d + 34, fog: o => ph ? FOGLIGHT(1) : null, block: [[-30, 51, 350, 130]], stand: { d28_salt: [152, 108], o28_patrol: [170, 108], o28_buoy: [86, 108] },
      people: o => !out || o.clip ? [] : [actor("cgA", 112, 64 + 81, { head: 24, act: "kneel+tie22", up: -9.4 }), actor("cgC", 240, 64 + 80, { head: 60, act: "reach", up: -9.4 }), actor("cgB", 118, 64 + 49, { head: 18, act: "sit", up: k.v(-.6, -1.6), mood: "tired" })],
      poses: C ? [] : [{ at: [22, 80], x: 30, z: 10, head: 30 }] };
  }, o => (o.boat || got("e28_back") ? "b" : "") + (o.buoy ? "u" : ""));

  /* =========================================================
     南澳漁港・魚市：漁會的櫃台、公告欄、拍賣白板、潮汐表；磅秤、一疊一疊寫著船名的魚箱；地上的水還沒有乾
     ========================================================= */
  // 舊碼頭的潮位站攝影機看到的畫面（櫃台電腦的螢幕）
  const TIDEVIEW = (g, w, h) => { grad(g, 0, 0, w, h, ["#39424c", "#57626e"]); R(g, 0, h * .42, w, h * .58, "#2c343d"); for (let i = 0; i < 9; i++) R(g, w * (i * 37 % 90) / 100, h * (.47 + i * .055), w * .12, h * .012, "#6f7c88"); P(g, [[w * .42, h * .3], [w, h * .3], [w, h * .52], [w * .42, h * .42]], "#79848e"); R(g, w * .56, h * .1, w * .4, h * .24, "#8b969f"); T(g, "潮位站 CAM", w * .04, h * .1, h * .12, "#e8eef2", { a: "left", b: 800 }); O(g, w * .93, h * .1, h * .04, "#ff5a4a"); };
  const REDBAND = (k, x, y, w, t) => { k.use("plain"); k.box(x, y, .6, w, 10, 1.4, "=#d8433a", { ...flat }); k.pic(x, y + .6, 1.5, Math.min(w, 190), 8.8, cut((g, W2, h) => T(g, t, W2 / 2, h * .54, h * .8, "#fff8e8", { b: 900 })), { cut: 1, k: 12 }); };
  room("harbour", "market", (k, ph) => {
    const FL = C3("#a9bab4", "#adbcb7", "#869892", "#c0c2b4"), OAK = { toy: "=#cfa070", paper: "=#d4ab80", comic: "=#d8a874", _: "#b0855a" }, sky = skyOf(ph);
    k.room({ h: 64, wall: tin(k, TIN, 64, { dado: 0 }), floor: { kind: "tile", mat: "gloss", c: FL, size: 40, vary: .05 }, lip: "#7f8d92", ...pale(k, "#eceadc", "#b9c4c8", { h: 5, kind: "paint" }), gap: [[126, 174]], holes: [[216, 284, 0, 46]] });
    [[60, .8], [152, .8], [244, .7]].forEach(([x, a]) => ceil(k, x, 46, a, "#f4fbff")); REDBAND(k, 110, 53.4, 220, "南澳區漁會　魚貨拍賣場"); k.use("plain"); k.box(262, 53.4, .6, 84, 10, 1.4, "=#d8433a", { ...flat });
    // 公告欄（最舊的一張已經發黃）、拍賣白板、潮汐表
    k.at(44, 21, .6, 0, () => F.board(k, { w: 34, h: 29, c: "#a87c54", papers: [[2, 2, 13.4, 11.6, ART2D.portnotice(0)], [18, 2.6, 13, 10.6, ART2D.portnotice(1)], [2.6, 15.4, 12.8, 10.8, ART2D.portnotice(2)], [17.4, 14.4, 14.4, 12, ART2D.portnotice(3)]] })); k.mark("o28_notice", 52, 43, 4);
    k.at(104, 17, .6, 0, () => F.board(k, { w: 62, h: 35, kind: "white", papers: [[2, 1.6, 58, 31.8, ART2D.auctionboard]] })); k.mark("o28_board", 104, 45, 4);
    k.use("plain"); k.box(161, 17, 1.2, 30, 35, 1, "#8b959c", { r: .4, seg: 1 }); k.pic(161, 17.8, 1.9, 28.4, 33.4, ART2D.tidemonth, { k: 14 }); k.mark("doc28_tide", 161, 44, 4);
    k.at(196, 38, 0, 0, () => F.wallClock(k, {}));
    // 大鐵捲門（拉起來一半，外面就是船席）
    k.doorway(216, 284, 46, { kind: "none", frame: "#7f8b94", view: (g, w, h) => { ART2D.channelview(ph, 0)(g, w, h); R(g, 0, h * .8, w, h * .2, "#b7b4aa"); for (let i = 0; i < 8; i++) R(g, w * i / 8, h * .79, w / 16, h * .03, i % 2 ? "#3b4152" : "#f2c23a"); }, deep: 6 }); k.at(250, 0, 1.6, 0, () => F.shutter(k, { w: 68, h: 46, down: .42, c: "#a9b4bc" }));
    // 漁會的櫃台：電腦、曉芸的手機、牌子
    k.at(50, 0, 36, 0, () => { k.blob(0, 0, 82, 30); k.use("wood"); k.box(0, 0, 0, 74, 18, 20, OAK, { r: .8 }); for (let i = 0; i < 4; i++) k.box(-27 + i * 18, 2, 10.2, 16.4, 13.6, .7, sh(k.c(OAK), .07), { r: .4, seg: 1 }); k.box(0, 18, 0, 78, 2, 24, sh(k.c(OAK), .16), { r: k.v(1, .5) }); k.at(0, 6, 10.8, 0, () => F.plaque(k, { w: 34, h: 7.4, t: "漁會服務台", c: "#d8433a" })); });
    k.at(31, 20, 33, 4, () => F.monitor(k, { w: 28, h: 18, draw: TIDEVIEW })); k.use("plain"); k.at(31, 20, 43.4, 4, () => { k.box(0, 0, 0, 16, 1, 4.6, "=#e6e4dc", { r: .4, seg: 1 }); }); k.mark("cctv28_pier", 31, 38, 38); k.at(66, 20, 41, -14, () => F.mobile(k, { on: 1 }), 1.15); k.mark("doc28_line", 67, 24, 41); k.at(78, 20, 32, 0, () => F.cup(k, { c: "=#8fc0a4" })); k.at(54, 20, 33, 6, () => F.books(k, {}), .7);
    // 磅秤（秤盤上還黏著魚鱗）、旁邊疊著的空魚箱：「金順發」那一疊
    k.at(160, 0, 34, 0, () => F.fishscale(k, {})); k.at(187, 0, 32, -5, () => F.boatcrates(k, { list: [[["金順發 6", "w"], ["金順發 6", "w"], ["金順發 6", "w"]]] })); k.mark("o28_scale", 161, 34, 34);
    // 一疊一疊寫著船名的魚箱、水管、刷子、一灘一灘的水
    k.at(236, 0, 20, 3, () => F.boatcrates(k, { list: [[["順利 8", "w"], ["滿福 12", "b"], ["新海昌 3", "w"]], [["新海昌 3", "b"], ["順利 8", "w"]]] })); k.mark("d28_crates", 236, 32, 24); k.at(284, 0, 40, -16, () => F.boatcrates(k, { list: [[["滿福 12", "b"]]] }));
    k.at(207, 24, 1, 0, () => F.ropecoil(k, { hang: 1, c: "=#4fae84", r: 7 })); [[120, 58, 38, 14], [196, 70, 44, 14], [92, 76, 30, 10], [262, 62, 30, 12]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: { toy: "=#bcdce6", paper: "=#bfdce4", comic: "=#bde0ea", _: "=#93b4bc" } })); k.use("noline"); { const q = K.rng(12); for (let i = 0; i < 16; i++) k.at(118 + q() * 150, .1, 56 + q() * 26, q() * 90, () => k.box(0, 0, 0, 1.4 + q() * 2, .9, 1.2 + q() * 1.4, "=#f2fbff", { r: .3, seg: 1 })); }
    k.at(122, 0, 14, 0, () => F.trashbin ? F.trashbin(k, {}) : F.bin(k, { junk: [] })); k.front(() => k.at(24, 0, 78, 0, () => F.fishcrate(k, { n: 2, c: "#3f8fd8" })));
    return { ...SKY3.inside(ph ? "day" : "cloudy"), view: 256, stand: { o28_notice: [28, 80], o28_board: [104, 78], doc28_tide: [150, 74], d28_crates: [238, 104], cctv28_pier: [31, 118], doc28_line: [70, 118] }, poses: k.o.clip ? [] : [{ at: [100, 100], x: 103, z: 36, head: -20 }, { at: [202, 104], x: 206, z: 48, head: -30 }] };
  });

  /* =========================================================
     安檢所：一扇正對主航道的大窗、船員名冊、紀錄簿、望遠鏡、示範用的救生衣
     ========================================================= */
  room("harbour", "check", (k, ph) => {
    const WL = C3("#f2ead6", "#f0e9d8", "#ded4ba", "#f4ecd0"), LOW = C3("#6f92bc", "#7f9cc0", "#4f719c", "#86a6cc"), WOODC = { toy: "=#a9744c", paper: "=#ae7f58", comic: "=#b47c50", _: "#8a5e3c" }, seat = [90, 13];
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 9, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "check", c: C3("#d6cebd", "#d8d1c2", "#c0b7a4", "#ddd5bc"), c2: C3("#b9b1a0", "#beb6a6", "#a0977f", "#c4bca2"), size: 19 }, lip: LOW, ...pale(k, "#f4ecd0", "#a8bcd4", { h: 9, kind: "paint" }), gap: [[110, 146]], win: [{ x: 133, y: 13, w: 68, h: 40, view: ART2D.channelview(ph, ph && !got("e28_fog") ? 1 : 0), frame: "#ffffff", nx: 2, curtain: 0 }] });
    [[78, .84], [186, .8]].forEach(([x, a]) => ceil(k, x, 40, a, "#fdfaf0")); k.mark("o28_window", 132, 36, 3);
    // 救生衣（示範用的）、船員名冊、望遠鏡、停船受檢的牌子
    k.at(14, 19, 0, 0, () => F.lifevest(k, { note: ["出港必穿。穿了，", "我們才找得到你。"] })); k.mark("d28_life", 14, 40, 6);
    k.at(56, 19.6, .6, 0, () => F.board(k, { w: 46, h: 33, c: "#8a5e3c", papers: [[1.6, 1.4, 42.8, 30, ART2D.crewboard]] })); k.mark("o28_crewcard", 48, 44, 4);
    k.at(180, 25, 0, 0, () => F.binocs(k, {})); k.pic(180, 45.4, .8, 17, 8, LINES("#d8433a", [["停船受檢", .9, "#ffffff"]]), { k: 16 });
    // 值班的桌子：攤開的紀錄簿、電腦（背面朝我們）、無線電、檯燈
    k.at(76, 0, 34, 0, () => F.desk(k, { w: 82, d: 21, h: Y1, l: "drawers", r: "side", c: WOODC, back: 1 })); k.at(seat[0], 0, seat[1], 0, () => F.office(k, { c: "=#4a6488", c2: "=#4a6488" })); k.at(60, Y1, 36, 0, () => F.ledger(k, { w: 22, d: 14, c: "=#2f5f8c", l: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); scrib(g, w * .1, h * .14, w * .8, 7, h * .115, "#7a86a0"); }, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); scrib(g, w * .1, h * .14, w * .8, 5, h * .115, "#7a86a0"); R(g, w * .08, h * .36, w * .84, h * .11, "rgba(255,226,90,.7)"); } })); k.mark("doc28_port", 58, 23, 37);
    k.at(107, Y1, 31, 190, () => F.monitor(k, { w: 25, h: 16, back: 1 })); k.at(42, Y1, 32, 14, () => F.deskradio(k, {}), .9); k.at(79, Y1, 40, 0, () => F.pens(k, { c: "=#e8b84a" }), .8);
    // 木頭的玻璃櫃、飲水機、給人坐的長椅
    k.at(222, 0, 10, 0, () => F.bookshelf ? F.bookshelf(k, { w: 40, h: 50, c: WOODC }) : F.shelf(k, { w: 40, h: 50, d: 14, c: WOODC })); k.zone("R", () => { k.at(58, 0, 9, 0, () => F.bench(k, { w: 44, back: 1, c: "=#7a94b4" })); k.pic(58, 28, .8, 34, 14, LINES("#fffdf4", [["出港請先報到", .9, "#2f5f8c"], ["證件拿在手上", .7, "#55627a"]]), { k: 14 }); }); k.at(238, 0, 34, -70, () => F.cooler(k, {}));
    return { ...SKY3.inside(ph ? "day" : "cloudy"), view: 236, stand: { d28_life: [17, 84], o28_crewcard: [20, 72], doc28_port: [58, 112], o28_window: [138, 82] }, poses: k.o.clip ? [] : [{ at: [64, 66], x: seat[0], z: seat[1] + sitz(k), as: "sitNote", up: k.v(2, .6), head: 0 }] };
  }, () => got("e28_fog") ? "c" : "");

  /* =========================================================
     船席：兩艘漁船中間空著一格（岸邊噴著「金順發 6」）、壓著磚頭的纜繩、阿成的機車、岸電箱、補到一半的漁網
     ========================================================= */
  // 春聯貼在船上
  const SPRING = t => (g, w, h) => { R(g, 0, 0, w, h, "#d8332a"); g.strokeStyle = "#f2c85a"; g.lineWidth = w * .05; g.strokeRect(w * .06, h * .04, w * .88, h * .92); [...t].forEach((c, i, a) => T(g, c, w / 2, h * (i + .55) / a.length, Math.min(w * .7, h / a.length * .84), "#ffe28a", { b: 900 })); };
  room("harbour", "berth", (k, ph) => {
    const sky = skyOf(ph); shore(k, { sky, edge: 60, h: 68, inland: 1, land: "hills", tyres: [120, 206, 236] });
    // 魚市（鐵皮、一條紅色的橫帶）和安檢所（白色、藍色的邊）
    k.wallRun({ a: -170, b: 200, ...tin(k, TIN, 68), open: [[40, 86, 0, 46]] }); k.at(200, 0, 0, 90, () => k.wallRun({ a: 0, b: 66, ...tin(k, TIN, 68) })); REDBAND(k, 15, 54, 366, "南澳區漁會　魚貨拍賣場");
    k.doorway(40, 86, 46, { kind: "none", frame: "#6f7b84", view: (g, w, h) => { grad(g, 0, 0, w, h, ["#4a565e", "#7a8a90"]); R(g, 0, h * .72, w, h * .28, "#8fa29c"); [[.16, "#4f8fe4"], [.4, "#f3efe2"], [.66, "#4f8fe4"]].forEach(([x, c]) => { R(g, w * x, h * .56, w * .2, h * .22, c); R(g, w * x, h * .66, w * .2, h * .02, "rgba(40,50,70,.4)"); }); R(g, w * .1, h * .08, w * .8, h * .03, "#ffffff"); }, deep: 8 }, "market"); k.at(63, 0, 1.6, 0, () => F.shutter(k, { w: 46, h: 46, down: .2, c: "#a9b4bc", to: "market" }));
    const white = { h: 60, c: C3("#f3efe2", "#f2eee3", "#ddd8c8", "#f6f0dc"), base: "#8d969e", crown: "#4f86c0", dado: { h: 8, c: "#7f9cc0", kind: "paint" } }; k.wallRun({ a: 222, b: 324, ...white, open: [[252, 276, 0, 43], [287, 313, 17, 38]] }); S2.forEach(e => k.at(e > 0 ? 324 : 222, 0, 0, e > 0 ? 90 : -90, () => k.wallRun(e > 0 ? { a: 0, b: 60, ...white } : { a: -60, b: 0, ...white })));
    k.doorway(252, 276, 43, { kind: "metal", c: "#9aa8b8", frame: "#4f7096", beyond: "#cfd8e0" }, "check"); k.window3({ x: 300, y: 17, w: 26, h: 21, view: (g, w, h) => grad(g, 0, 0, w, h, ["#cfe6f2", "#8fb4cc"]), frame: "#ffffff", nx: 2, deep: 3 }); k.at(263, 47, .8, 0, () => { k.use("plain"); k.box(0, 0, .6, 58, 10, 1.4, "=#3f74ac", { r: .7, seg: 1 }); k.pic(0, .6, 1.4, 56, 8.8, LINES("#3f74ac", [["南澳安檢所", 1, "#ffffff"]]), { k: 14 }); }); k.at(306, 46, .4, 0, () => F.wallLamp(k, { light: { k: 0 } }));
    // 兩艘船：左邊滿福 12、右邊順利 8；中間那一格是空的
    const bob = (x, z, ry, f, d) => { const g = k.part(x, -28, z, () => k.at(0, 0, 0, ry, f)); k.tick(t => { g.position.y = Math.sin(t * .9 + d) * .8; g.rotation.z = Math.sin(t * .7 + d) * .008; }); };
    bob(12, 85, 0, () => { F.longliner(k, { t: "滿福 12", W: 42, down: 14, prop: 0, suits: 0, tyres: [.3, .5, .7] }); k.pic(20, 29.4, 13.2, 6, 14, SPRING("滿載而歸"), { k: 14 }); }, 0); bob(330, 85, 180, () => { F.longliner(k, { t: "順利 8", W: 42, down: 14, prop: 0, suits: 0, body: "=#5f9ad8", strip: "=#2f5fae", tyres: [.3, .5, .7] }); }, 1.6);
    k.use("fabric"); [[96, 78, 53, 82], [246, 262, 53, 80]].forEach(([a, b, z, y]) => k.tube([[a, 7, z], [(a + b) / 2, -2, (z + y) / 2 + 3], [b, 1, y]], .7, "=#f0e2b8")); [[96, 1], [246, 1], [152, 0]].forEach(([x, r]) => k.at(x, 0, 52, 0, () => F.bollard(k, { rope: r })));
    // 空的船席：噴在水泥上的字、繫船柱旁邊盤好的纜繩壓著一塊磚頭
    k.pic(162, .16, 26, 62, 12, cut((g, w, h) => T(g, "金順發 6", w / 2, h * .54, h * .94, "rgba(255,255,255,.92)", { b: 900 })), { lay: 1, cut: 1, k: 10 }); k.pic(162, -12.4, 61.6, 60, 10, cut((g, w, h) => T(g, "金順發 6", w / 2, h * .54, h * .92, "#35507e", { b: 900 })), { cut: 1, k: 10 }); k.at(174, 0, 49, 0, () => F.brickcoil(k, { r: 8.4 })); k.mark("o28_berth", 166, 10, 51);
    k.at(203, 0, 34, 0, () => F.shorepower(k, { salt: 1 })); k.mark("d28_power", 203, 25, 40);
    // 阿成的機車（坐墊一層鹽、安全帽掛在後照鏡上、置物格裡的喜餅型錄）
    k.at(274, 0, 44, 0, () => { F.scooter(k, { c: "=#f4f4f0", plate: "NMC-2736" }); }); k.at(288, 23, 49.4, 26, () => { F.motohat(k, { c: "=#e8574a" }); k.pic(0, 2.8, 5.2, 4.2, 4.2, (g, w, h) => { O(g, w / 2, h / 2, w * .5, "#ffe45c"); T(g, "成", w / 2, h * .54, h * .66, "#23262f", { b: 900 }); }, { k: 18 }); }, .82); k.tilt(281, 13, 50.4, 14, -24, 0, () => { k.use("paper"); k.box(0, 0, 0, 6.4, 8.4, .8, "=#d8433a", { r: .2, seg: 1 }); k.pic(0, .3, .5, 6, 7.8, LINES("#f6d9dc", [["喜餅", 1, "#c8302a"], ["2/14 訂", .7, "#2f4a86"]]), { k: 20 }); }); k.mark("o28_bike", 274, 28, 46);
    // 補到一半的漁網，梭子還插在上面；一個倒扣的魚箱當凳子
    k.at(40, 0, 42, 0, () => F.netheap(k, { w: 50, d: 22, h: 9, c: "=#4f9a78" })); k.tilt(36, 9.6, 46, 24, -26, 0, () => F.netshuttle(k, {})); k.at(22, 0, 48, 0, () => F.buoys(k, { n: 3, u: 7 })); k.mark("o28_nets", 40, 21, 49); k.at(74, 0, 47, 0, () => F.fishcrate(k, { n: 1, c: "#3f8fd8" }));
    [[118, 30, 26, 10], [232, 18, 30, 9], [306, 30, 24, 8]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: ph ? "=#a9d3e6" : "=#9fb6c4" })); k.put("gull", 152, 52, { y: 9.4, ry: 30 }); if (ph) [[-10, 300, 64, 20, 14, .1], [60, 420, 76, -30, 19, .5]].forEach(f => k.put("gull", 0, 0, { fly: f }));
    return { ...SKY3.light(sky), view: 256, edge: k.d + 34, fog: () => ph ? FOGLIGHT(1) : null, block: [[-30, 56.5, 366, 140]], stand: { o28_bike: [240, 104], d28_power: [217, 108], o28_nets: [40, 90] }, poses: k.o.clip ? [] : [{ at: [70, 116], x: 74, z: 49, as: "mendnet", up: k.v(-1, -2), head: -34 }] };
  }, () => got("e28_fog") ? "c" : "");

  /* =========================================================
     金順發漁業・辦公室：神明桌、下水典禮的照片、岸台無線電、鐵櫃上的保單、三個人的年貨、倉庫門邊的春聯
     ========================================================= */
  const CREAM = C3("#f7e9cd", "#f4e8d0", "#e6d3ae", "#f9ecc8"), BRICK = C3("#b9503f", "#bd6152", "#97392c", "#c8604c"), OAKD = { toy: "=#b98556", paper: "=#be8f64", comic: "=#c48d5a", _: "#94683f" };
  room("office", "office", (k, ph) => {
    k.room({ h: 60, wall: { c: CREAM, base: BRICK, crown: "#ffffff", dado: { h: 7, c: BRICK, kind: "paint", rail: "#f2d9a8" } }, floor: { kind: "tile", c: C3("#dcc49a", "#dcc7a2", "#c4a878", "#e2cc9c"), size: 21, vary: .05 }, lip: BRICK, ...pale(k, "#f9ecc8", "#d08a72", { h: 7, kind: "paint" }), gap: [[114, 158]], doors: { store: { kind: "panel", c: OAKD, frame: "#7d4a34", H: 42, beyond: "#cfc8b8", deep: 10, view: (g, w, h) => { grad(g, 0, 0, w, h, ["#d8d2c4", "#b9b2a2"]); [[.1, .3], [.4, .3], [.7, .3], [.1, .5], [.4, .5]].forEach(([x, y]) => O(g, w * (x + .12), h * y, w * .1, "#f08a3c")); } } } });
    [[76, .84], [196, .8]].forEach(([x, a]) => ceil(k, x, 42, a, "#fff4dc"));
    // 神明桌；阿福跟他站在中間的那張照片；月曆；時鐘
    k.at(31, 0, 9, 0, () => F.mazutable(k, {})); k.mark("d28_god", 31, 46, 12);
    k.at(82, 26, .4, 0, () => F.frame(k, { w: 38, h: 26, m: 3, c: "#a8703c", draw: ART2D.launchday })); k.mark("o28_photo", 90, 46, 4);
    k.pic(82, 20.4, .8, 26, 4.6, LINES("#fffdf4", [["金順、阿福　2006", 1, "#5a4632"]]), { k: 18 });
    k.at(146, 24, .4, 0, () => F.calendar(k, { w: 24, h: 29, draw: ART2D.calendar({ m: "2 月", first: 1, days: 28, c: "#d8332a", notes: { 5: "除夕", 6: "初一" } }) })); k.at(172, 43, 0, 0, () => F.wallClock(k, {})); k.at(112, 30, .8, 0, () => k.tilt(0, 8, 0, 0, 0, 45, () => { k.use("paper"); k.box(0, -7.5, 0, 15, 15, .5, "=#d8332a", { r: .2, seg: 1 }); })); k.pic(112, 31.4, 1.5, 13, 13, cut((g, w, h) => T(g, "福", w / 2, h * .54, h * .86, "#ffe28a", { b: 900 })), { cut: 1, k: 16 });
    // 鐵櫃：最上層放著透明的資料夾（保單、銀行的通知）
    k.at(206, 0, 9, 0, () => F.filecab(k, { w: 33, d: 16, h: 38, n: 3, c: { toy: "=#9fb0c2", paper: "=#a5b4c4", comic: "=#a4b6ca", _: "=#8494a6" }, t: ["保險・貸款", "船員資料", "維修紀錄"] })); k.tilt(206, 38.4, 10, 0, -8, 0, () => { k.use("plain"); k.box(0, 0, 0, 20, 15, .8, "=#cfe6f4", { r: .4, seg: 1 }); k.pic(-.4, 1, .6, 17, 12.6, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); T(g, "漁船船體險", w / 2, h * .2, h * .2, "#2f4a86", { b: 900 }); scrib(g, w * .1, h * .36, w * .8, 4, h * .14, "#9aa6b8"); }, { k: 14 }); k.box(0, .2, 1, 20.6, 14.6, .2, "=#e6f4ff", { mat: "glass", r: 0, seg: 1 }); }); k.mark("doc28_policy", 206, 58, 12);
    // 倉庫的門：兩邊的春聯、橫批
    k.at(231, 1, .4, 0, () => F.couplet(k, { t: "一帆風順年年好" })); k.at(265, 1, .4, 0, () => F.couplet(k, { t: "滿載而歸日日安" })); k.at(248, 47, .4, 0, () => F.couplet(k, { t: "出入平安", w: 9, h: 30, flat: 1 }));
    // 桌子：岸台無線電、日曆紙、夾在一起的單據、電話、茶杯
    k.at(138, 0, 34, 0, () => F.desk(k, { w: 92, d: 23, h: Y1, l: "drawers", r: "drawers", c: OAKD, back: 1 })); k.at(116, Y1, 32, 0, () => F.coastradio(k, { mic: () => ph > 0 })); k.mark("o28_calls", 110, 35, 40); sheet(k, 139, Y1, 40, -8, 10, 12, (g, w, h) => { R(g, 0, 0, w, h, "#fbf6e6"); ["2/2 18:00 叫 沒回", "20:00 叫 沒回", "22:00 叫 沒回", "……", "2/3 06:00 叫 沒回"].forEach((t, i) => T(g, t, w * .5, h * (.1 + i * .13), h * .084, "#33405e", { b: 800 })); T(g, "請滿福 12 號出去找", w * .5, h * .78, h * .084, "#c8302a", { b: 900 }); T(g, "油 400 公升我出", w * .5, h * .9, h * .084, "#c8302a", { b: 900 }); });
    k.at(158, Y1, 36, 0, () => { k.use("wood"); k.box(0, 0, 0, 15, .8, 18, "=#a8754a", { r: .4, seg: 1 }); }); sheet(k, 158, Y1 + .9, 36.8, 3, 12.6, 15, LIST("加油單", ["2,400 公升", "加滿", "機油、濾芯"], { hd: "#c8302a" })); k.at(158, Y1 + 1, 28.6, 0, () => { k.use("metal"); k.box(0, 0, 0, 6, 1.4, 2.4, "steel", { r: .4, seg: 1 }); }); k.mark("doc28_fuel", 160, 23, 37); k.at(176, Y1, 32, -16, () => F.phone(k, { c: "=#efe6d2" }), .95); k.at(174, Y1, 42, 0, () => F.cup(k, { c: "=#8fb4a0", h: 5 }));
    k.at(ph ? 150 : 172, 0, ph ? 14 : 11, ph ? 0 : -16, () => F.office(k, { c: "=#6a4a38", c2: "=#6a4a38" }));
    // 三份年貨：橘子、香腸、紅包，貼著紙條
    ["阿福", "阿成", "蘇迪"].forEach((t, i) => k.at(15 + i * 18.4, 0, 45 + i * 1.4, 4 - i * 4, () => F.yeargift(k, { t }))); k.mark("o28_newyear", 33, 26, 48);
    // 泡茶的桌子、長椅；一頂掛著的斗笠
    k.at(258, 0, 62, -90, () => F.settee(k, { w: 40, c: "#8f5b3a", cu: ["=#c8574a", "=#c8574a"] })); k.at(232, 0, 63, 0, () => { F.coffee(k, { w: 22, d: 30, h: 12, c: "#9a6640" }); k.at(0, 12, -5, 20, () => F.teapot ? F.teapot(k, {}) : F.kettle(k, {}), .7); [[-5, 4], [5, 6], [0, 11]].forEach(([x, z]) => k.at(x, 12, z, 0, () => F.cup(k, { c: "=#f4efe2", h: 2.6 }), .7)); });
    return { ...SKY3.inside(ph ? "day" : "cloudy"), view: 244, stand: { d28_god: [34, 84], o28_photo: [80, 76], doc28_policy: [206, 86], o28_calls: [112, 108], doc28_fuel: [158, 108], o28_newyear: [66, 112] }, poses: k.o.clip ? [] : [{ at: [118, 62], x: 143, z: 12, as: "walkie", head: -12, mood: "worried" }, { at: [150, 62], x: 150, z: 14, as: "sit", up: k.v(2, .6), head: 0 }] };
  });

  /* =========================================================
     倉庫：浮球架（只剩 11、12）、充電架（空了一格）、支繩的線軸、登記表和登記板、牆角的竹竿
     ========================================================= */
  room("office", "store", (k, ph) => {
    const WL = C3("#dcd5c5", "#dbd6c9", "#bfb7a5", "#e2dac4"), LOW = C3("#9d9584", "#a29b8c", "#7f7767", "#aaa28c");
    k.room({ h: 60, wall: { c: WL, base: LOW, crown: "#efeadf", dado: { h: 9, c: LOW, kind: "paint" } }, floor: { kind: "tile", mat: "rough", c: C3("#bcb6a8", "#beb9ad", "#9c9686", "#c6bfac"), size: 42, vary: .05 }, lip: LOW, ...pale(k, "#e2dac4", "#b9b09a", { h: 9, kind: "paint" }), gap: [[14, 58]] });
    k.at(41, 0, 8.6, 0, () => F.floatrack(k, { w: 66 })); k.mark("o28_buoys", 41, 40, 17);
    k.at(93, 22, .4, 0, () => { k.use("plain"); k.box(0, 0, 0, 25, 30, 1, "=#a87c54", { r: .5, seg: 1 }); k.pic(0, 1, .7, 22.6, 27.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "浮球・支繩　登記表", w / 2, h * .08, h * .07, "#8a5a30", { b: 900 }); R(g, w * .05, h * .135, w * .9, h * .006, "#8a5a30"); [["12/18　洪　領 01–08", 0], ["1/09　洪　領 01–10", 0], ["1/30　洪　領 01–10", 1], ["1/30　洪　領支繩 2 捲", 1], ["　　　另剪 3 公尺", 1]].forEach(([t, b], i) => { const y = h * (.24 + i * .145); if (b) R(g, w * .04, y - h * .058, w * .92, h * .118, i === 4 ? "#ffe45c" : "#fff3b8"); T(g, t, w * .07, y, h * .072, b ? "#23365e" : "#8f98a8", { a: "left", b: 800 }); }); }, { k: 14 }); });
    k.at(152, 0, 9, 0, () => F.batrack(k, {})); k.mark("o28_battery", 164, 22, 18);
    k.at(202, 22, .4, 0, () => F.board(k, { w: 34, h: 28, c: "#a87c54", papers: [[2, 2, 30, 24, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "充電架　領用登記", w / 2, h * .13, h * .12, "#2f5f8c", { b: 900 }); R(g, w * .05, h * .23, w * .9, h * .01, "#2f5f8c"); ["1/30　洪", "備用電瓶 ×1", "船上照明用"].forEach((t, i) => { R(g, w * .05, h * (.29 + i * .23), w * .9, h * .2, "#ffe88a"); T(g, t, w / 2, h * (.4 + i * .23), h * .14, "#23365e", { b: 900 }); }); }]] }));
    // 牆角的一捆竹竿、掛著的繩子；拉出來一截的支繩線軸
    k.at(243, 0, 9, 0, () => F.flagbundle(k, {})); k.mark("d28_poles", 240, 34, 14); k.at(112, 0, 38, 0, () => F.linespool(k, {})); k.mark("o28_spool", 112, 22, 44);
    // 兩桶柴油、漏斗、幾箱魚鉤；右邊牆上的層架：油漆、手套、備用的燈
    [[214, 62, "=#4f9a68"], [234, 58, "=#4f9a68"]].forEach(([x, z, c], i) => k.at(x, 0, z, i * 20, () => F.drum(k, { c }))); k.at(196, 0, 70, 12, () => F.bucket(k, {})); k.zone("R", () => { k.at(34, 26, 4.6, 0, () => { k.use("wood"); k.box(0, 0, 0, 42, 1.8, 9, OAKD, { r: .5, seg: 1 }); [[-15, "=#e2574a"], [-6, "=#4f8fe4"], [3, "=#f4f1e6"]].forEach(([x, c]) => { k.use("plain"); k.turn(x, 1.8, 0, [[0, 0], [3.4, 0], [3.4, 7], [0, 7.2]], c, { seg: 18 }); }); k.at(14, 1.8, 0, 0, () => F.carton(k, { w: 10, d: 7, h: 6 })); }); k.at(64, 40, 0, 0, () => F.ropecoil(k, { hang: 1, r: 8 })); }); k.zone("L", () => k.at(-40, 42, 0, 0, () => F.ropecoil(k, { hang: 1, r: 8, c: "=#5f9fe0" })));
    k.put("puddle", 168, 56, { w: 26, d: 9, mat: "gloss", c: "=#9c988c" }); k.hang(() => { k.use("metal"); k.rod([128, 60, 24], [128, 52, 24], .4, INKC); }); k.at(128, 44, 24, 0, () => F.pendant ? F.pendant(k, { h: 6, c: "=#5f6b78", light: { k: .3 } }) : null);
    return { ...SKY3.inside("cloudy"), view: 240, stand: { o28_buoys: [44, 86], o28_battery: [152, 86], d28_poles: [226, 84], o28_spool: [112, 114] }, poses: [] };
  });

  /* =========================================================
     舊碼頭的路口：阿珠冰店（和漁港那間同一間：兩層、藍招牌；白天鐵門拉起來，一大鍋燒仙草）、一條小巷子和公共電話、
     海龍漁業的魚攤、藍色的小貨車；往右就是舊碼頭
     ========================================================= */
  const ICE = { wall: ["#a9b8cc", "#adbacb", "#8794ac", "#b4c4d8"], dado: ["#6f93c4", "#7c9cc6", "#52749e", "#7ea2d2"], blue: ["#3f8fd0", "#5a9dd2", "#2f6fa8", "#4a96d6"] };
  const ICEINSIDE = (g, w, h) => { grad(g, 0, 0, w, h, ["#fdf0d2", "#e9cf9e"]); R(g, 0, h * .84, w, h * .16, "#b98f64"); R(g, w * .04, h * .1, w * .34, h * .34, "#fffdf4"); T(g, "今日供應", w * .21, h * .17, h * .075, "#d8433a", { b: 900 }); ["燒仙草 45", "紅豆湯 40", "花生湯 40"].forEach((t, i) => T(g, t, w * .21, h * (.26 + i * .075), h * .062, "#33405e", { b: 800 })); R(g, w * .46, h * .14, w * .2, h * .3, "#8fc7e4"); O(g, w * .56, h * .25, h * .07, "#ffffff"); P(g, [[w * .51, h * .3], [w * .61, h * .3], [w * .59, h * .4], [w * .53, h * .4]], "#ff9a5a"); R(g, w * .72, h * .06, w * .24, h * .76, "#dfe9f0"); R(g, w * .74, h * .1, w * .2, h * .4, "#9fd0e8"); [0, 1, 2].forEach(i => { for (let j = 0; j < 4; j++) R(g, w * (.752 + j * .045), h * (.13 + i * .125), w * .03, h * .09, ["#ffcf5a", "#e8574a", "#7fc48a", "#f3a6c0"][(i + j) % 4]); }); R(g, w * .1, h * .56, w * .5, h * .03, "#a8754a"); for (let i = 0; i < 7; i++) R(g, w * (.12 + i * .066), h * .5, w * .035, h * .06, i % 2 ? "#ffffff" : "#e8574a"); };
  const FISHIN = (g, w, h) => { grad(g, 0, 0, w, h, ["#3c4350", "#59626e"]); R(g, 0, h * .8, w, h * .2, "#7f8b90"); R(g, w * .08, h * .3, w * .3, h * .44, "#dfe8ee"); R(g, w * .1, h * .34, w * .26, h * .3, "#a9d6ea"); [.52, .66, .8].forEach((x, i) => { for (let j = 0; j < 3 - (i === 2); j++){ R(g, w * x, h * (.66 - j * .13), w * .12, h * .12, "#f3eee0"); R(g, w * x, h * (.7 - j * .13), w * .12, h * .04, "#2f4f8f"); } }); R(g, w * .3, h * .07, w * .4, h * .03, "#ffffff"); };
  room("pier", "front", (k, ph) => {
    const sky = skyOf(ph), WL = C3(...ICE.wall), DD = C3(...ICE.dado), BL = C3(...ICE.blue), CURB = C3("#d9d3c6", "#dad5ca", "#bbb4a6", "#e0dac6");
    k.outdoor({ h: 70, z0: -240, far: SKY3.far(sky, "harbor"), fy: -24, fh: 175, out: 170 }); k.sea(sky, { x0: 250, x1: 640, z0: -240, z1: -6, y: -14, n: 24 }); mole(k, 268, 640, -104, { n: 9, lamp: 330 });
    k.floor({ kind: "grass", c: C3("#86b07a", "#8fb684", "#66905c", "#94bc80"), x0: -240, x1: 250, z0: -242, z1: -66, slab: 0, y: -.4 }); k.pic(20, -16, -74, 460, 150, SKY3.far(sky, "hills"), { lit: 1, k: 4 });
    // 人行道、柏油路
    k.floor({ kind: "tile", mat: "rough", c: CONC, size: 38, vary: .05, x0: -200, x1: 640, z0: -70, z1: 42, slab: 0 }); k.floor({ kind: "asphalt", c: C3("#7b7f8a", "#81858f", "#5f636d", "#888c98"), x0: -200, x1: 640, z0: 42, z1: 230, slab: 0, y: -.8 }); k.use("stone"); k.box(220, -1.4, 42.6, 840, 1.6, 2.6, CURB, { r: .4, seg: 1 }); for (let x = -180; x < 620; x += 34) k.flat(x, -.7, 84, 18, 2.6, "#f4f1e8"); k.use("rough"); k.box(445, -20, -5, 390, 20, 4, sh(k.c(CONC), -.16), { ...flat });
    k.use("rough"); k.box(420, 0, -4, 320, 7, 5, sh(k.c(CONC), .04), { r: .8, seg: 1 }); // 矮矮的堤防
    /* 阿珠冰店 */
    const ice = { h: 74, c: WL, pat: "tile", pc: sh(k.c(WL), .06), base: "#5f6a7e", crown: "#dfe6f0", dado: { h: 12, c: DD, kind: "tile", rail: "#eef3f8" } }, upw = [[8, 30], [36, 58], [66, 88], [92, 110]];
    k.wallRun({ a: -120, b: 113, ...ice, open: [[14, 100, 0, 41], ...upw.map(([a, b]) => [a, b, 55.4, 69.4])] }); k.at(113, 0, 0, 90, () => k.wallRun({ a: 0, b: 68, ...ice }));
    k.doorway(14, 100, 41, { kind: "none", frame: "#7f8b9c", view: ICEINSIDE, deep: 22 });
    k.at(57, 42.4, 1, 0, () => { k.use("metal"); k.box(0, 0, .6, 92, 11, 3, "steel", { r: 1 }); k.use("plain"); k.box(0, .2, 2.6, 96, 11.6, 2, BL, { r: .8, seg: 1 }); k.pic(0, .9, 3.7, 93, 10.2, (g, w, h) => { R(g, 0, 0, w, h, k.c(BL)); T(g, "阿珠冰店", w * .46, h * .54, h * .8, "#ffffff", { b: 900 }); O(g, w * .87, h * .56, h * .29, "#ffffff"); O(g, w * .87, h * .28, h * .11, "#ff6a7a"); P(g, [[w * .81, h * .6], [w * .93, h * .6], [w * .905, h * .94], [w * .835, h * .94]], "#ffd98a"); }, { k: 12 }); });
    // 二樓的窗：最左邊那一扇，窗簾拉開一半
    upw.forEach(([a, b], i) => k.window3({ x: (a + b) / 2, y: 55.4, w: b - a, h: 14, view: (g, w, h) => { grad(g, 0, 0, w, h, i ? ["#5f7088", "#7f8ea4"] : ["#f2e6cc", "#d9c6a4"]); if (!i) R(g, 0, 0, w * .5, h, "#f0a86a"); }, frame: "#f4f6f8", nx: 2, deep: 4 })); k.use("fabric"); k.box(13.6, 55.8, -1.4, 10, 13, 1, "=#f3b07a", { r: .5, seg: 1 }); [-3, 0, 3].forEach(x => k.box(13.6 + x, 55.8, -.8, 1.1, 13, .7, "=#e59a60", { r: .3, seg: 1 })); k.mark("d28_upwin", 24, 58, 2);
    // 櫃台：白瓷磚、玻璃的冰櫃、藍色的刨冰機；門口一大鍋燒仙草、一張紅色的小桌子、冬季限定的立牌
    k.at(70, 0, -7, 0, () => { k.use("tile"); k.box(0, 0, 0, 52, 17, 12, "=#f3f6f6", { r: .8 }); k.box(0, 17, 0, 54, 1.6, 13.4, "=#dfe6ea", { r: .5 }); k.at(8, 18.6, 0, 0, () => { k.use("plain"); [["=#c8443a", -13], ["=#e9c07a", -4.4], ["=#8a5a3a", 4.2], ["=#f4efe4", 12.8]].forEach(([c, x]) => k.turn(x, 0, 0, [[0, 0], [3, 0], [3.4, 3], [0, 3]], c, { seg: 18 })); k.box(0, 0, 0, 36, 8, 10, "=#dcecf4", { mat: "glass", r: .6, seg: 1 }); }); }); k.at(27, 0, -7, 0, () => { k.use("plain"); k.box(0, 0, 0, 20, 15, 12, "=#eef2f4", { r: .8 }); k.box(0, 15, 0, 13, 16, 10, "=#3f8fd0", { r: 1.4 }); k.box(0, 21, 5, 8, 6, .8, "=#dcecf4", { r: .4, seg: 1 }); k.use("metal"); k.ring(7.6, 25, 0, 4, .7, "steel", { ry: 90, a: 24, b: 6 }); });
    k.at(30, 0, 24, 0, () => F.jellypot(k, {})); k.at(62, 0, 46, 0, () => { k.use("plain"); k.turn(0, 14, 0, [[0, 0], [11, 0], [11.4, .8], [11, 1.8], [0, 1.8]], "=#e2453a", { seg: 30, round: 1 }); k.use("metal"); [45, 135, 225, 315].forEach(a => k.rod([Math.cos(a * D) * 6, 14, Math.sin(a * D) * 6], [Math.cos(a * D) * 8.6, 0, Math.sin(a * D) * 8.6], .7, "steel")); k.blob(0, 0, 26, 24); k.at(-3, 15.8, 2, 0, () => F.bowlstack(k, { n: 1 }), .7); }); [[42, 50], [80, 56]].forEach(([x, z]) => k.at(x, 0, z, 0, () => F.stool(k, { h: 10, r: 4.6, c: "=#4f8fe4" })));
    k.at(98, 0, 16, 6, () => F.standsign(k, { w: 20, h: 22, y: 5, draw: (g, w, h) => { R(g, 0, 0, w, h, "#2f4a3e"); T(g, "冬季限定", w / 2, h * .14, h * .13, "#ffd95e", { b: 900 }); ["燒仙草　45", "紅豆湯　40", "花生湯　40"].forEach((t, i) => T(g, t, w / 2, h * (.32 + i * .15), h * .1, "#ffffff", { b: 800 })); g.save(); g.translate(w / 2, h * .84); g.rotate(-.05); R(g, -w * .4, -h * .085, w * .8, h * .17, "#fff6e0"); T(g, "夏天見", 0, 0, h * .12, "#d8433a", { b: 900 }); g.restore(); } })); k.mark("o28_menu", 98, 24, 19);
    // 小巷子：公共電話、往上的石階、一隻貓
    k.at(146, 0, 0, -90, () => k.wallRun({ a: -68, b: 0, ...tin(k, TIND, 70) })); k.at(129, 0, -40, 0, () => { k.use("stone"); for (let i = 0; i < 6; i++) k.box(0, 0, -i * 4, 33, 3 + i * 3.4, 5, C3("#c6bfb0", "#c8c2b4", "#a69f8f", "#cdc6b0"), { r: .4, seg: 1 }); }); k.at(127, 0, 4, 0, () => F.payphone(k, {}), 1.08); k.mark("d28_phone", 127, 36, 9);
    /* 海龍漁業 */
    k.wallRun({ a: 146, b: 256, ...tin(k, TIN, 72), open: [[156, 248, 0, 46]] }); k.at(256, 0, 0, 90, () => k.wallRun({ a: 0, b: 68, ...tin(k, TIN, 72) })); k.doorway(156, 248, 46, { kind: "none", frame: "#6f7b84", view: FISHIN, deep: 26 }); k.at(202, 0, 1.6, 0, () => F.shutter(k, { w: 92, h: 46, down: .05, c: "#a9b4bc" })); k.at(202, 54.6, .8, 0, () => { k.use("plain"); k.box(0, 0, .8, 88, 13, 1.8, NAVYB, { r: .8, seg: 1 }); k.pic(0, .8, 1.9, 85, 11.4, LINES("#2b4066", [["海龍漁業", 1, "#ffffff"]]), { k: 12 }); });
    k.at(200, 0, 26, 0, () => F.seastand(k, {})); k.mark("o28_stall", 176, 26, 34); k.at(158, 0, 12, 0, () => F.squidbox(k, { n: 2 }), .9); k.at(180, 0, -12, 6, () => F.squidbox(k, { n: 3 }));
    // 藍色的小貨車：車斗沖過水，角落卡著木屑，兩條棘輪帶
    k.at(294, 0, 23, 0, () => { F.minitruck(k, { W: 28, c: "#3f7fd8", t: "海龍漁業", face: 1 }); k.use("noline"); const q = K.rng(5); for (let i = 0; i < 26; i++) k.at(-30 + (i % 3 ? q() * 9 : 26 + q() * 5), 12.4, -9 + q() * 18, q() * 180, () => k.box(0, 0, 0, 2.2, .4, .8, "=#eac58c", { r: .1, seg: 1 })); k.use("fabric"); [[-16, 14], [-7, -10]].forEach(([x, a]) => { k.at(x, 12.3, 1, a, () => { k.tube([[-7, .5, -3], [-2, .6, 2], [4, .5, -1], [8, .6, 3]], .8, "=#f0a92e"); k.box(8, 0, 3, 3.4, 1.6, 2.4, "=#7f8996", { r: .4, seg: 1 }); }); }); }); k.mark("o28_truck", 280, 20, 26);
    k.at(330, 0, 4, 0, () => { k.use("wood"); k.rod([0, 0, 0], [0, 47, 0], 1.3, "=#8a5e3c"); NOTE3.woodsign(k, -4, 36, .8, 34, 12, "舊碼頭 →", { c: "#8a5e3c" }); });
    k.put("puddle", 262, 58, { w: 36, d: 12, mat: "gloss", c: ph ? "=#8fb6cc" : "=#7f8e9e", y: -.7 }); if (ph) [[-60, 90, 76, 18, 15, .3], [236, 520, 44, -24, 20, .7]].forEach(f => k.put("gull", 0, 0, { fly: f }));
    return { ...SKY3.light(sky), view: 258, edge: k.d + 36, tags: { oldpier: [331, 26, 52] }, fog: () => ph ? FOGLIGHT(1) : null, stand: { d28_upwin: [54, 82], d28_phone: [128, 96], o28_menu: [119, 108], o28_stall: [172, 122], o28_truck: [282, 122] }, poses: k.o.clip ? [] : [{ at: [44, 76], x: 32, z: 8, head: 12 }, { at: [76, 102], x: 84, z: 38, head: -78, turn: 24 }, { at: [200, 74], x: 218, z: 5, head: -10 }, { at: [226, 110], x: 228, z: 52 }, { at: [248, 112], x: 238, z: 52 }] };
  }, () => got("e28_fog") ? "c" : "");

  /* =========================================================
     舊碼頭：後面是消波塊和海，右邊是鐵皮的船塢（海龍漁業　修造），兩條鐵軌從鐵捲門底下一路斜進海裡；
     生鏽的繫船柱、地上的輪胎印、一疊空的魷魚箱、一盞路燈；水裡一支漁會的潮位站
     （白天走得進去；晚上的樣子給收工的那一段、潮位站的片段和真相動畫用）
     ========================================================= */
  const SLIPY = z => z < 8 ? 0 : -(z - 8) * .31, SEAY = -14;
  // 地上的輪胎印：兩道窄窄的胎紋，靠岸那一頭比較深
  const TREAD = cut((g, w, h) => { for (let i = 0; i < 90; i++){ const u = i / 90, a = .22 + .5 * Math.max(0, (u - .62) / .38); [.16, .84].forEach((v, j) => { g.save(); g.translate(w * u, h * (v + Math.sin(u * 5 + 1) * .035)); g.rotate((i % 2 ? .6 : -.6)); R(g, -w * .0045, -h * .075, w * .009, h * .15, `rgba(52,50,56,${a.toFixed(2)})`); g.restore(); if (u > .62) R(g, w * u, h * (v + Math.sin(u * 5 + 1) * .035 - .07), w * .012, h * .14, `rgba(52,50,56,${((u - .62) * .5).toFixed(2)})`); }); } });
  // 船塢裡面看得到的東西（鐵捲門拉起來的時候）
  const YARDIN = lit => (g, w, h) => { grad(g, 0, 0, w, h, lit ? ["#5d6672", "#8b949e"] : ["#232a38", "#3a4252"]); for (let i = 0; i < 12; i++) R(g, w * i / 12, 0, w * .012, h * .8, "rgba(20,24,34,.25)"); R(g, 0, h * .8, w, h * .2, lit ? "#8a8d90" : "#3c414c"); P(g, [[w * .18, h * .4], [w * .82, h * .4], [w * .7, h * .78], [w * .3, h * .78]], lit ? "#f6f1e4" : "#8f949e"); P(g, [[w * .28, h * .66], [w * .72, h * .66], [w * .66, h * .82], [w * .34, h * .82]], lit ? "#a8483c" : "#5f4440"); R(g, w * .14, h * .36, w * .72, h * .06, lit ? "#e2574a" : "#7a4a48"); P(g, [[w * .2, h * .34], [w * .5, h * .2], [w * .8, h * .34], [w * .8, h * .44], [w * .2, h * .44]], lit ? "#3f7fe0" : "#34507e"); };
  // q：sky 天色、night、shut 鐵捲門開多少（數字或 (t, o) => 0～1）、lock 掛著新的鎖頭、boxes、tracks、lamp 路燈亮不亮、cam 給攝影機看的（潮位站那支桿子不畫，左右都看得到海）
  const PIER = (k, q) => { const { sky, night, shut = 0, lock = 1, boxes = 1, tracks = 1, lamp = 0, cam = 0, to } = q, GR = C3("#b7b3a8", "#bab6ac", "#928e84", "#c2beae"), dkc = sh(k.c(GR), -.18), sea = (z0, z1, seed, n) => k.sea(sky, { x0: cam ? -800 : -260, x1: cam ? 900 : 640, z0, z1, y: SEAY, n, seed });
    if (cam) around(k, sky, "harbor", 180, -60, 460); else k.outdoor({ h: 70, z0: -240, far: SKY3.far(sky, "harbor"), fy: -24, fh: 175, out: 170 }); sea(cam ? -420 : -240, -4, 3, 26); sea(55, cam ? 420 : 250, 8, 24); mole(k, -260, 640, -118, { n: cam ? 0 : 12, lamp: 60, on: night });
    // 地面（中間一條斜坡道）、岸邊
    k.floor({ kind: "tile", mat: "rough", c: GR, size: 44, vary: .06, x0: -260, x1: 640, z0: -4, z1: 54, slab: 0, holes: [[246, 7, 284, 60]] }); k.use("rough"); k.box(190, SEAY - 4, -4.6, 900, 18.6, 3, dkc, { ...flat }); k.box(-30, 0, -4, 460, 6, 6, sh(k.c(GR), .05), { r: .9, seg: 1 }); k.at(-7, 0, 54, 0, () => F.quay(k, { w: 506, h: 24, tyres: cam ? [-40, 60, 150] : [-60, -14, 60] })); k.at(462, 0, 54, 0, () => F.quay(k, { w: 356, h: 24, tyres: [] }));
    k.use("rough"); k.sheet(246, 4, 284, 118, (x, z) => SLIPY(z) - .2, sh(k.c(GR), -.08)); [246, 284].forEach((x, i) => { for (let z = 8; z < 54; z += 4.6) k.box(x + (i ? .6 : -.6), SLIPY(z + 4.6) - .4, z + 2.3, 1.2, -SLIPY(z + 4.6) + .4, 4.7, dkc, { ...flat }); });
    k.use("metal"); [254, 276].forEach(x => { k.rod([x, .9, 1], [x, .9, 8], 1.2, "=#8a7a70"); k.rod([x, .9, 8], [x, SLIPY(118) + .9, 118], 1.2, "=#8a7a70"); }); for (let z = 14; z < 110; z += 10) k.at(265, SLIPY(z) - .3, z, 0, () => k.box(0, 0, 0, 34, 1, 3, "=#7a6456", { r: .3, seg: 1 }));
    // 鐵軌上的藤壺：有一段被壓碎了，還是濕的
    { const r = K.rng(17); k.use("noline"); [254, 276].forEach(x => { for (let i = 0; i < 22; i++){ const z = 24 + r() * 30, y = SLIPY(z); k.ball(x + (r() - .5) * 5, y + .5, z, .8 + r() * .5, .55, .8 + r() * .4, i % 3 ? "=#f2ece0" : "=#cfc8ba", { a: 7, b: 5 }); } k.pic(x, 0, 0, 1, 1, cut(() => 0), { cut: 1, k: 1 }); }); [254, 276].forEach(x => k.tilt(x, SLIPY(40) + .25, 40, 0, -90 + 17.2, 0, () => k.pic(0, -13, 0, 10, 26, cut((g, w, h) => { const G = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h * .5); G.addColorStop(0, "rgba(70,96,116,.6)"); G.addColorStop(.7, "rgba(70,96,116,.35)"); G.addColorStop(1, "rgba(70,96,116,0)"); g.fillStyle = G; g.fillRect(0, 0, w, h); }), { cut: 1, k: 4 }))); }
    // 消波塊、鐵皮船塢、招牌、鐵捲門、路燈的開關
    for (let i = 0; i < 13; i++) k.at(-34 + i * 18, SEAY + 3 + (i % 2) * 2, -14 - (i % 3) * 9, 0, () => F.tetrapod(k, { s: 1.15, turn: i * 47, rx: i * 29 % 34 - 12, ...PODC(k) }));
    const shed = tin(k, TIND, 72, { base: "#5f6870" }); k.wallRun({ a: 200, b: 470, ...shed, open: [[240, 290, 0, 49]] }); k.at(200, 0, 0, -90, () => k.wallRun({ a: -70, b: 0, ...shed })); k.tall(() => k.at(335, 71, 0, 0, () => { k.use("metal"); k.box(0, 0, -30, 276, 4, 66, "=#8f9ba6", { r: 1, seg: 1 }); }));
    const op = typeof shut === "function" ? shut : () => shut, isOpen = typeof shut === "function" || shut > .5; k.doorway(240, 290, 49, { kind: "none", frame: "#5f6b76", view: YARDIN(!night), beyond: night ? "#3a4252" : "#a4acb4", deep: 30 }); k.at(265, 0, 1.6, 0, () => { if (typeof shut !== "function") F.shutter(k, { w: 50, h: 49, down: 1 - shut * .9, c: "#93a1ad", ...(to ? { to } : {}) }); else { F.shutter(k, { w: 50, h: 49, down: .08, c: "#93a1ad" }); const g = k.part(0, 0, 0, () => { k.use("metal"); for (let i = 0; i < 12; i++) k.box(0, i * 4, 0, 48, 3.8, 1.2, i % 2 ? "=#93a1ad" : "=#8593a0", { r: .5, seg: 1 }); }); k.tick((t, o) => { const u = Math.max(0, Math.min(1, op(t, o))); g.scale.y = Math.max(.02, 1 - u); g.position.y = 47 * u; g.visible = u < .97; }); } });
    if (lock && !isOpen) k.at(265, 2.4, 3.8, 0, () => { k.use("metal"); k.box(0, -.6, -.8, 9, 2.4, 1, "steel", { r: .4, seg: 1 }); k.ring(0, 5.2, .6, 2, .55, "=#e8eef4", { a: 20, b: 7 }); k.box(0, -.4, .6, 6, 5.4, 2.6, "=#f2c23a", { r: .9 }); k.ball(0, 2.6, 2, .7, .9, .3, "=#3f4452", { a: 9, b: 7 }); });
    k.at(270, 55.6, .8, 0, () => { k.use("plain"); k.box(0, 0, .8, 112, 13, 1.8, NAVYB, { r: .8, seg: 1 }); k.pic(0, .8, 1.9, 109, 11.4, LINES(night ? "#22345a" : "#2b4066", [["海龍漁業　修造", 1, night ? "#c6d2ea" : "#ffffff"]]), { k: 12 }); }); k.at(306, 27, .6, 0, () => { k.use("plain"); k.box(0, 0, 0, 9, 12, 2.4, "=#e6e2d6", { r: .8, seg: 1 }); k.box(0, 3.4, 1.4, 3.4, 5.4, 1.4, lamp ? "=#5fd07a" : "=#d8433a", { r: .6, seg: 1 }); k.use("metal"); k.rod([0, 12, 0], [0, 54, 0], .5, "=#7f8996"); });
    k.at(190, 0, 26, 0, () => F.streetLamp(k, { h: 72, arm: 1, c: "#5f6b78", light: { k: lamp ? .66 : 0, s: 66, a: lamp ? .42 : 0 } })); k.mark("d28_lamp", 191, 40, 30);
    // 生鏽的繫船柱：中間一圈磨亮的新痕；一小灘水、幾片木屑
    k.at(162, 0, 45, 0, () => { F.bollard(k, { c: "=#9a5f42", rope: 0 }); k.use("metal"); k.turn(0, 4, 0, [[0, 0], [4.3, 0], [4.5, 1.3], [4.3, 2.6], [0, 2.6]], "=#e9f0f6", { seg: 26, round: 1 }); }); k.put("puddle", 180, 41, { w: 17, d: 8, mat: "gloss", c: night ? "=#3c4a70" : "=#8fb2c6" }); k.use("noline"); { const r = K.rng(4); for (let i = 0; i < 12; i++) k.at(146 + r() * 34, .2, 33 + r() * 16, r() * 180, () => k.box(0, 0, 0, 2.6, .4, .8, "=#e6bf86", { r: .1, seg: 1 })); } k.mark("o28_bollard", 163, 12, 48);
    [[96, 45], [-22, 46]].forEach(([x, z]) => k.at(x, 0, z, 0, () => F.bollard(k, { c: "=#8a5a44", rope: 0 })));
    if (tracks) k.pic(78, .14, 30, 156, 20, TREAD, { lay: 1, cut: 1, k: 6 }); k.mark("o28_tracks", 142, 3, 31);
    // 一疊空的魷魚箱；裂縫裡長出來的草
    if (boxes){ k.at(28, 0, 15, 0, () => F.squidbox(k, { n: 3 })); k.at(55, 0, 13, 5, () => F.squidbox(k, { n: 2, open: 1 })); } k.mark("o28_crate", 40, 28, 20); k.hang(() => { const r = K.rng(9); k.use("leaf"); [[84, 6], [146, 5], [222, 18], [300, 20], [14, 34], [232, 40], [112, 12]].forEach(([x, z]) => { for (let i = 0; i < 5; i++) k.rod([x + r() * 4 - 2, 0, z + r() * 3], [x + (r() - .5) * 8, 3 + r() * 4, z + (r() - .5) * 5], .45, night ? "=#4a6a5a" : "=#7ba65a", { r1: .1 }); }); });
    if (!cam){ k.at(122, SEAY, 65, 0, () => F.tidepost(k, { h: 44, look: 118 })); } k.mark("o28_tidecam", 122, 24, 72); k.mark("o28_slip", 262, 26, 5); };
  const pierground = (x, z) => x > 246 && x < 284 ? SLIPY(z) : 0;
  room("pier", "oldpier", (k, ph) => {
    const n = !!k.o.night, sky = n ? "night" : skyOf(ph), open = !n && ph > 0 && got("e28_boat") ? 1 : 0; PIER(k, { sky, night: n, shut: open, lock: !open, lamp: n ? 1 : 0, to: open ? "yard" : null });
    // 晚上：一台黑色的車停在路口那一邊
    if (k.o.car) k.at(66, 0, 26, 0, () => F.car(k, { kind: "sedan", c: "=#2b2f3a", W: 30, lamp: 0 }));
    if (ph && !n) [[-40, 280, 66, 20, 15, .2], [80, 460, 58, -30, 20, .6]].forEach(f => k.put("gull", 0, 0, { fly: f })); if (!n) k.put("gull", 96, 45, { y: 9.4, ry: -24 });
    return { ...(n ? SKY3.light("night") : SKY3.light(sky)), view: 262, edge: k.d + 34, row: [110, 230, 112], ground: pierground, tags: { front: [6, 24, 30], ...(open ? {} : {}) }, fog: () => ph && !n ? FOGLIGHT(1) : null, block: [[-30, 50, 246, 140], [246, 26, 284, 140], [284, 50, 380, 140]], stand: { o28_tidecam: [130, 114], d28_lamp: [208, 106] }, poses: [] };
  }, o => (o.night ? "n" : "") + (o.car ? "c" : "") + (got("e28_boat") ? "o" : "") + (got("e28_fog") ? "f" : ""));

  /* =========================================================
     船塢裡面：金順發 6 號架在台車上（船頭在左，藍色帆布蓋著船名），兩條鐵軌通到右邊靠海的鐵捲門；
     左邊是絞盤，右後面的角落兩張行軍床、卡式爐、兩疊泡麵碗；一把竹梯靠在船邊
     最後推理也在這裡：右邊的鐵捲門拉起一半，陽光照在船底
     ========================================================= */
  const VERDICT = o => cast(o, "zheng") && cast(o, "sudi") && cast(o, "fu");
  const BOATX = 150, BOATZ = 36;
  const SEAOUT = (g, w, h) => { grad(g, 0, 0, w, h * .6, ["#bfe3f4", "#eaf6fa"]); grad(g, 0, h * .55, w, h * .45, ["#7fc4e2", "#4fa6d0"]); for (let i = 0; i < 16; i++) R(g, w * (i * 37 % 90) / 100, h * (.6 + (i % 7) * .055), w * .1, h * .008, "rgba(255,255,255,.75)"); R(g, 0, h * .5, w, h * .06, "#cfcabd"); };
  room("pier", "yard", (k, ph) => {
    const V = VERDICT(k.o), WL = C3("#a7b3be", "#acb7c1", "#7f8c98", "#b8c4ce");
    k.room({ h: 74, wall: tin(k, WL, 74, { base: "#5f6870" }), floor: { kind: "tile", mat: "rough", c: C3("#a5a7a8", "#a9abac", "#83878a", "#b4b4ae"), size: 44, vary: .06 }, lip: "#6a747d", ...pale(k, "#d2d8dc", "#b4bec6", { h: 5, kind: "paint" }), gap: [[118, 202]], ways: V ? [{ side: "R", at: [9, 63], H: 50, kind: "hole" }] : [], doors: { deck: { kind: "skip" } }, win: [{ x: 66, y: 50, w: 44, h: 12, view: SKY3.win("day", "sea"), frame: "#7f8b95", nx: 3 }, { x: 214, y: 50, w: 44, h: 12, view: SKY3.win("day", "sea"), frame: "#7f8b95", nx: 3 }] });
    [[104, .8], [232, .8]].forEach(([x, a]) => ceil(k, x, 74, a, "#f4f8fb"));
    // 鐵軌、台車、船
    k.use("metal"); [BOATZ - 16, BOATZ + 16].forEach(z => { k.box(160, 0, z, 318, 1.5, 2.6, "=#8a7a70", { r: .3, seg: 1 }); k.box(160, 1.2, z, 318, .5, 1.4, "=#c3ccd4", { r: .1, seg: 1 }); }); k.at(BOATX, 0, BOATZ, 0, () => F.slipcart(k, { L: 172, gauge: 32 }));
    k.at(BOATX, 9, BOATZ, 180, () => F.longliner(k, { t: "金順發 6", face: -1, tarp: o => VERDICT(o) || got("o28_hull") ? 2 : 1, suits: 1, mast: 20 })); k.mark("o28_hull", 84, 42, 60);
    // 船底還在滴水
    [[96, 52, 30, 11], [166, 66, 46, 12], [226, 48, 24, 9]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: "=#8a969e" })); { const drops = [[92, 30], [134, 34], [178, 30], [214, 34]].map(([x, z], i) => { const g = k.part(x, 8, z, () => k.ball(0, 0, 0, .7, 1, .7, "=#cfeaf6", { a: 8, b: 6 })); return [g, i]; }); k.tick(t => drops.forEach(([g, i]) => { const u = (t * .55 + i * .27) % 1; g.position.y = -8 * u * u; g.visible = u < .96; })); }
    // 絞盤、鋼索（拉著船頭）
    k.at(17, 0, BOATZ, 90, () => F.cablewinch(k, {}), .92); k.use("metal"); k.rod([26, 13, BOATZ], [70, 15, BOATZ], .5, "=#8b98a6");
    // 靠在船邊的竹梯
    k.hang(() => k.tilt(205, 0, 75, 0, -13, 0, () => F.bambooladder(k, { h: 58 }))); k.mark("d28_ladder", 205, 30, 71);
    // 角落的兩張行軍床、卡式爐、兩疊泡麵碗（九個、八個）
    k.at(286, 0, 11, 0, () => F.campbed(k, { w: 44, d: 18, c: "=#6f8a5c", blanket: "=#8a9c6a" })); k.at(287, 0, 31, 2, () => F.campbed(k, { w: 44, d: 18, c: "=#6f8a5c", blanket: "=#a88a68" })); k.at(266, 0, 47, 8, () => F.gasring(k, { pot: 1 })); k.at(286, 0, 46, 0, () => F.bowlstack(k, { n: 9 })); k.at(299, 0, 47, 0, () => F.bowlstack(k, { n: 8 })); k.mark("o28_cot", 288, 22, 32);
    // 右邊靠海的鐵捲門（最後推理的時候拉起一半）
    k.zone("R", () => { if (V) k.pic(36, -2, -14, 74, 60, SEAOUT, { lit: 1, k: 6 }); k.at(36, 0, .8, 0, () => F.shutter(k, { w: 54, h: 50, down: V ? .46 : 1, c: "#93a1ad" })); }); if (V){ k.beam({ from: [330, 24, 38], to: [176, 4, 46], r0: 15, r1: 24, c: "#fff0c4", a: .34 }); k.pic(246, .16, 40, 110, 40, cut((g, w, h) => { const G = g.createLinearGradient(w, 0, 0, 0); G.addColorStop(0, "rgba(255,240,196,.75)"); G.addColorStop(1, "rgba(255,240,196,0)"); g.fillStyle = G; P2(g, w, h); }), { lay: 1, cut: 1, k: 3 }); }
    // 後面的牆：工具板、舊的螺旋槳、一捆繩子；角落的油桶、油漆、魷魚箱
    k.at(116, 40, .6, 0, () => { k.use("wood"); k.box(0, 0, 0, 44, 26, 1.2, "=#c39a68", { r: .4, seg: 1 }); k.use("metal"); [[-16, "=#d8433a"], [-9, "=#4f8fe4"], [-2, "=#f2c23a"]].forEach(([x, c]) => { k.rod([x, 6, 1.6], [x, 14, 1.6], 1, c); k.rod([x, 14, 1.6], [x, 22, 1.6], .6, "steel"); }); k.ring(8, 14, 1.6, 4.4, .9, "steel", { a: 24, b: 7 }); k.rod([17, 6, 1.6], [17, 22, 1.6], .9, "steel"); k.ball(17, 22, 1.6, 2, 2, 1, "steel", { a: 12, b: 9 }); }); k.at(164, 52, 1.4, 0, () => { k.use("gold"); [0, 120, 240].forEach(a => k.tilt(0, 0, 0, 0, 0, a, () => k.ball(0, 7, 0, 3.6, 6.4, .9, "=#d9a441", { a: 16, b: 10 }))); k.ball(0, 0, .8, 2.4, 2.4, 2, "=#c08c30", { a: 14, b: 10 }); });
    k.at(20, 0, 12, 4, () => F.squidbox(k, { n: 3 })); [[48, 9, "=#4f7fc0"], [60, 14, "=#c8574a"]].forEach(([x, z, c], i) => k.at(x, 0, z, i * 30, () => F.drum(k, { c }), .92)); k.at(256, 24, 0, 0, () => F.ropecoil(k, { hang: 1, r: 8 })); k.at(18, 0, 78, 0, () => { [["=#e2574a", 0, 0], ["=#f4f1e6", 9, 3], ["=#4f8fe4", 3, 10]].forEach(([c, x, z]) => { k.use("plain"); k.turn(x, 0, z, [[0, 0], [4, 0], [4, 8], [0, 8.2]], c, { seg: 18 }); k.use("metal"); k.tube([[x - 4, 7, z], [x, 11, z + 1], [x + 4, 7, z]], .3, "steel"); }); });
    return { ...(V ? { night: () => false, dayL: { key: "#fff0d2", k: .92, sky: "#dfe8ee", land: "#a9a49a", h: .88, env: .62 } } : { night: () => false, dayL: { key: "#eef4f6", k: .82, sky: "#d8e2e8", land: "#a4a59f", h: .86, env: .62 } }), view: 256, tags: { deck: [205, 46, 66] }, stand: { o28_hull: [46, 90], o28_cot: [284, 122], d28_ladder: [182, 142] }, poses: k.o.clip || k.o.scene ? [] : [{ at: [40, 110], x: 40, z: 60, head: 20 }] };
  }, o => VERDICT(o) ? "v" : "");
  function P2(g, w, h){ g.beginPath(); g.moveTo(w, h * .1); g.lineTo(0, h * .3); g.lineTo(0, h * .8); g.lineTo(w, h * .95); g.closePath(); g.fill(); }

  /* =========================================================
     後甲板：前面是駕駛艙（門上「一路順風」、三件雨衣），中間是魚艙，右邊一堆浮球和繩子，靠鏡頭這邊是船尾的欄杆
     （白天船在船塢裡，四周是鐵皮牆；sea＝晚上在海上，給真相動畫用）
     ========================================================= */
  const DECKW = { toy: "=#fbf6ea", paper: "=#f7f1e4", comic: "=#fcf8ec", _: "=#ebe5d6" }, DECKR = { toy: "=#e2574a", paper: "=#df6558", comic: "=#e85a4c", _: "=#cc4438" }, PLANK = C3("#dcb684", "#dbb98c", "#ba9264", "#e4bf88");
  const wheelhouse = (k, q) => { const { x0 = 8, x1 = 280, H = 54, night } = q || {}; // 駕駛艙的後牆：白色、一條紅色的踢腳、三扇窗、一扇門
    k.use("paint"); const parts = [[x0, 36, 0, H], [36, 58, 43, H], [58, 118, 0, H], [118, 228, 0, 21], [118, 228, 40, H], [146, 154, 21, 40], [182, 190, 21, 40], [118, 122, 21, 40], [224, 228, 21, 40], [228, x1, 0, H]]; parts.forEach(([a, b, y0, y1]) => k.box((a + b) / 2, y0, -3, b - a, y1 - y0, 6, DECKW, { ...flat })); k.box((x0 + 36) / 2, 0, .4, 36 - x0, 6, 1.4, DECKR, { r: .4, seg: 1 }); k.box((58 + x1) / 2, 0, .4, x1 - 58, 6, 1.4, DECKR, { r: .4, seg: 1 }); k.box((x0 + x1) / 2, H - 1, 1, x1 - x0 + 6, 3, 12, DECKR, { r: 1 });
    [[122, 146], [154, 182], [190, 224]].forEach(([a, b]) => { k.pic((a + b) / 2, 21.4, -4.2, b - a, 18, (g, w, h) => { grad(g, 0, 0, w, h, night ? ["#ffe6a8", "#f0b468"] : ["#8fb8d2", "#c2dce8"]); R(g, w * .1, h * .62, w * .8, h * .38, night ? "#8a5a3c" : "#7a8b98"); }, { lit: night ? 1 : 0, k: 5 }); k.use("plain"); k.box((a + b) / 2, 19.6, .6, b - a + 4, 1.8, 2, "=#ffffff", { r: .5, seg: 1 }); k.box((a + b) / 2, 39.4, .4, b - a + 4, 1.6, 1.6, "=#ffffff", { r: .5, seg: 1 }); }); };
  const DECK = (k, q) => { const { night, dry, floor = 0, lid } = q; // 船身、欄杆、魚艙；左邊的船舷留一個口（梯子）
    const cap = (x, z, w, d) => { k.use("paint"); k.box(x, 14, z, w, 3, d, DECKR, { r: 1 }); }; k.floor({ kind: "deck", c: PLANK, size: 9, x0: 4, x1: 284, z0: 0, z1: 102, slab: 0 }); k.use("paint"); k.box(144, -30, 51, 280, 29.6, 104, DECKW, { r: .4, seg: 1 }); k.box(144, -30, 51, 281, 9, 105, k.c({ toy: "=#b2483c", paper: "=#b5544a", comic: "=#b84a3e", _: "=#8f3a30" }), { r: .4, seg: 1 });
    if (!q.noleft) [[0, 57], [87, 102]].forEach(([a, b]) => { k.box(5, 0, (a + b) / 2, 4, 15, b - a, DECKW, { r: .4, seg: 1 }); cap(5, (a + b) / 2, 6.4, b - a + 1); }); if (!q.noright){ k.box(283, 0, 51, 4, 15, 102, DECKW, { r: .4, seg: 1 }); cap(283, 51, 6.4, 103); }
    // 船尾的欄杆：到腰那麼高；裡面兩道黑色的鞋痕、螺栓上一小塊橘色的布
    k.use("paint"); k.box(144, 0, 101, 278, 5, 3, DECKW, { r: .4, seg: 1 }); k.use("metal"); for (let i = 0; i < 12; i++) k.rod([12 + i * 24, 4, 101], [12 + i * 24, 24, 101], 1, "steel"); k.rod([6, 24.4, 101], [282, 24.4, 101], 1.5, "steel"); k.rod([6, 14.6, 101], [282, 14.6, 101], .9, "steel"); };
  const SCUFF = cut((g, w, h) => { [[.3, .12], [.62, .02]].forEach(([x, dy]) => { g.save(); g.translate(w * x, 0); for (let i = 0; i < 24; i++){ const u = i / 24; R(g, -w * .07 + Math.sin(i * 1.7) * w * .012, h * (.06 + dy + u * .8), w * (.14 - Math.abs(u - .5) * .06), h * .03, `rgba(38,36,42,${(.2 + u * .7).toFixed(2)})`); } g.restore(); }); });
  room("pier", "deck", (k, ph) => {
    // 船塢的地面和鐵皮牆（在船的外面、低一截）
    const WL = C3("#a7b3be", "#acb7c1", "#7f8c98", "#b8c4ce"); k.floor({ kind: "tile", mat: "rough", c: C3("#a5a7a8", "#a9abac", "#83878a", "#b4b4ae"), size: 44, vary: .06, x0: -200, x1: 500, z0: -150, z1: 260, y: -40, slab: 0 }); k.at(0, -40, -120, 0, () => k.wallRun({ a: -200, b: 500, ...tin(k, WL, 190) })); k.at(-120, -40, 0, 90, () => k.wallRun({ a: -200, b: 130, ...tin(k, WL, 160) })); k.at(400, -40, 0, -90, () => k.wallRun({ a: -130, b: 200, ...tin(k, WL, 160) }));
    wheelhouse(k, {}); DECK(k, {}); k.doorway(36, 58, 43, { kind: "metal", c: "#8fa3b8", frame: "#c8463a", beyond: "#8a5f42", view: (g, w, h) => { grad(g, 0, 0, w, h, ["#c79a6a", "#94683f"]); R(g, w * .1, h * .3, w * .8, h * .3, "#5a4334"); R(g, w * .2, h * .12, w * .6, h * .16, "#8f9ba6"); }, deep: 3 }, "wheel"); k.pic(144, -15, 103.8, 86, 11, cut((g, w, h) => T(g, "金順發 6　　南澳", w / 2, h * .54, h * .9, "#2f3f66", { b: 900 })), { cut: 1, k: 10 }); NOTE3.woodsign(k, 47, 44.8, 1.6, 27, 7.6, "一路順風", { c: "#5a3a24" }); k.mark("d28_door", 47, 49, 5);
    // 三件雨衣：成、迪、福（領口撕破）
    k.use("wood"); k.box(83, 42, 1, 48, 2.6, 1.6, "=#8a5e3c", { r: .5, seg: 1 }); [[68, "成"], [83, "迪"], [98, "福"]].forEach(([x, t], i) => k.at(x, 42, 1.4, 0, () => F.oilskin(k, { t, torn: i === 2 }), .9)); k.mark("o28_oilskin", 92, 38, 7);
    // 魚艙、掀起來的夾板（第二天小葵抽掉水以後）
    const dry = () => got("ye2") || asked("ye2"); k.at(146, 0, 44, 0, () => F.fishhatch(k, { w: 66, d: 34, dry })); k.mark("o28_hold", 146, 14, 48); const ply = k.part(0, 0, 0, () => k.at(202, 0, 32, -8, () => F.plyraise(k, {}))); k.tick((t, o) => { ply.visible = !!dry(o); }); k.mark("o28_floor", 202, 20, 36);
    // 浮球、繩子、延繩籃；一台收繩機
    k.at(250, 0, 16, 0, () => { F.netheap(k, { w: 40, d: 20, h: 7, c: "=#4f86d8" }); k.at(-8, 6, 2, 0, () => F.buoys(k, { n: 3, u: 8 })); }); [[232, 40], [252, 44]].forEach(([x, z], i) => k.at(x, 0, z, i * 40, () => { k.blob(0, 0, 20, 20); k.use("plain"); k.turn(0, 0, 0, [[0, 0], [7, 0], [8.6, 7.4], [7.6, 7.4], [6.4, 1.4], [0, 1.4]], i ? "=#4fb0a0" : "=#f2a93a", { seg: 26 }); k.use("fabric"); for (let j = 0; j < 3; j++) k.ring(0, 2.4 + j * 1.5, 0, 5.4 - j * .3, .9, j % 2 ? "=#5f9fe0" : "=#f4f6fa", { rx: 90, a: 26, b: 7 }); }));
    k.at(272, 0, 66, -90, () => F.cablewinch(k, {}), .62);
    // 船尾：甲板上往外蹬的鞋痕、螺栓上的橘色碎布
    k.pic(236, .14, 88, 15, 20, SCUFF, { lay: 1, cut: 1, k: 10 }); k.pic(236, 1, 99.3, 15, 4.4, SCUFF, { cut: 1, k: 12 }); k.at(243, 25.6, 101, 0, () => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [1.3, 0], [1.3, 1.6], [.7, 1.8], [.7, 4], [0, 4.2]], "=#7f8996", { seg: 8 }); k.use("fabric"); k.plate(1, -2, .6, [[-1.6, 5], [.6, 4.2], [2.6, 5.4], [4.6, 3.4], [3.8, 1.4], [5.6, -.6], [2.6, -2], [1, -.4], [-.6, -1.8], [-1, 1.8]], .6, "=#ff8a3d", { bev: .1, bs: 1 }); }); k.mark("o28_rail", 236, 12, 95);
    k.put("puddle", 82, 72, { w: 30, d: 11, mat: "gloss", c: "=#c4a47c" });
    return { night: () => false, dayL: { key: "#f2f4f2", k: .86, sky: "#dce4ea", land: "#b0a590", h: .88, env: .62 }, view: 250, edge: k.d + 22, tags: { yard: [8, 20, 72], wheel: [47, 40, 2] }, stand: { o28_hold: [146, 116], o28_floor: [202, 104], o28_rail: [226, 122] }, poses: k.o.clip ? [] : [{ at: [212, 124], x: 206, z: 84, head: 70, turn: -20 }] };
  });

  /* =========================================================
     駕駛艙：三扇窗（外面是船塢的鐵皮牆）、儀表板（引擎時數、航跡儀、舵輪、無線電、油表）、牆上的空座子、海圖桌、阿成的置物櫃和床
     ========================================================= */
  const TINVIEW = (g, w, h) => { grad(g, 0, 0, w, h, ["#8796a4", "#6d7b89"]); for (let i = 0; i < 16; i++) R(g, w * i / 16, 0, w * .02, h, "rgba(40,50,64,.35)"); R(g, 0, h * .1, w * .5, h * .06, "rgba(255,255,255,.5)"); };
  room("pier", "wheel", (k, ph) => {
    const WL = C3("#f0e6cf", "#eee5d2", "#d9ccb0", "#f4eac8"), WD = { toy: "=#a87450", paper: "=#ad7d5a", comic: "=#b27a52", _: "=#875a3a" };
    k.room({ h: 60, wall: { c: WL, base: WD, crown: WD, dado: { h: 14, c: WD, kind: "board", rail: WD } }, floor: { kind: "plank", c: C3("#b98e64", "#bd956e", "#94704c", "#c49a6a"), size: 9, vary: .06 }, lip: WD, ...pale(k, "#f4eac8", "#c49a74", { h: 14, kind: "board" }), gap: [[94, 138]], win: [[68, 40], [112, 40], [156, 40]].map(([x, w]) => ({ x, y: 27, w, h: 23, view: TINVIEW, frame: "#ffffff", nx: 1, curtain: 0 })) });
    k.at(112, 46, 34, 0, () => null); ceil(k, 120, 40, .7, "#fff6e0");
    const cup = opened(k, "o28_locker", "rummage", 52, 44, 24), pull = opened(k, "o28_phonebox", "rummage", 206, 54, 24);
    // 阿成的置物櫃、床
    k.at(22, 0, 9, 0, () => F.crewlock(k, { w: 32, h: 46, open: (t, o) => o && o.clip ? 0 : cup(t) })); k.mark("o28_locker", 24, 34, 20); k.at(21, 0, 46, 0, () => F.shipbunk(k, { w: 34, d: 48 }));
    // 儀表板
    k.at(112, 0, 8, 0, () => { k.blob(0, 0, 146, 22); k.use("wood"); k.box(0, 0, 0, 138, 16, 14, WD, { r: .8 }); k.box(0, 16, .6, 142, 2, 17, sh(k.c(WD), .14), { r: .8 }); for (let i = 0; i < 5; i++) k.box(-54 + i * 27, 2, 7.2, 24, 11.6, .7, sh(k.c(WD), .08), { r: .4, seg: 1 }); }); const Y = 18;
    k.at(56, Y + 8.6, 6, 0, () => k.tilt(0, 0, 0, 0, -10, 0, () => { F.boatgauge(k, { kind: "hour" }); k.use("metal"); k.box(0, -8.6, -1, 7, 3, 4, "steel", { r: .4, seg: 1 }); })); k.mark("o28_meter", 56, Y + 11, 10); k.at(82, Y, 6, 0, () => F.plotter(k, {})); k.mark("o28_plotter", 84, Y + 14, 11);
    k.at(112, Y + 7, 13.4, 0, () => { k.use("metal"); k.rod([0, -6, -8], [0, 0, -1], 1.6, "steel"); F.shipwheel(k, { r: 10.4 }); }); k.mark("d28_wheel", 112, 20, 17); k.at(141, Y, 7, 0, () => F.boatradio(k, { w: 26, on: () => got("o28_radioset") })); k.mark("o28_radioset", 140, Y + 11, 13); k.at(169, Y + 8.6, 6, 0, () => k.tilt(0, 0, 0, 0, -10, 0, () => { F.boatgauge(k, { kind: "fuel" }); k.use("metal"); k.box(0, -8.6, -1, 7, 3, 4, "steel", { r: .4, seg: 1 }); })); k.mark("o28_gauge", 169, Y + 11, 10);
    // 空的固定座、剪斷的電線、菸灰缸裡的四顆螺絲
    k.at(206, 24, 0, 0, () => F.vmsbracket(k, {})); k.use("wood"); k.box(206, 13, 4, 32, 1.8, 8.6, WD, { r: .5, seg: 1 }); k.at(211, 14.8, 4, 0, () => F.screwtray(k)); k.mark("o28_bracket", 206, 40, 4);
    // 海圖桌（上鎖的抽屜）
    k.at(209, 0, 41, 0, () => F.charttable(k, { w: 50, d: 21, h: 20, open: (t, o) => o && o.clip ? 0 : pull(t) })); k.mark("o28_phonebox", 209, 15, 54); k.at(226, 20, 36, 20, () => F.thermos ? F.thermos(k, { c: "=#d8574a" }) : null, .9);
    k.hang(() => { k.use("fabric"); k.rod([132, 58, 12], [132, 49, 12], .3, "=#d8433a"); k.box(132, 42, 12, 5.4, 7.4, 1, "=#d8433a", { r: .5, seg: 1 }); }); k.pic(132, 42.6, 12.7, 4.6, 6, LINES("#d8433a", [["平", 1, "#ffe28a"], ["安", 1, "#ffe28a"]]), { k: 20 });
    return { ...SKY3.inside("cloudy"), view: 230, stand: { o28_locker: [50, 98], o28_bracket: [184, 78], o28_phonebox: [206, 114], o28_meter: [56, 82], o28_gauge: [166, 82], o28_radioset: [140, 82] }, poses: [] };
  });

  /* =========================================================
     北堤沙灘（第二天清晨有霧）：左邊的北堤和消波塊、告示牌、插在沙裡的釣竿；潮線上的白布、一排漂流物
     ========================================================= */
  const SANDC = C3("#ecd7a6", "#e8d5aa", "#d2bb8a", "#f0dba2"), WETS = { toy: "=#cdb283", paper: "=#cdb58a", comic: "=#d4b880", _: "#a98f64" };
  room("beach", "beach", (k, ph) => {
    const fog = k.o.fog !== undefined ? !!k.o.fog : !got("e28_fog"), sky = fog ? "cloudy" : "day";
    k.outdoor({ h: 58, z0: -300, far: SKY3.far(sky, "sea"), fy: -40, fh: 190, out: 190 }); k.sea(sky, { x0: -320, x1: 660, z0: -300, z1: -3, y: -1.8, n: 34 }); mole(k, -320, 34, -74, { wy: -3, n: 9, lamp: 0 });
    // 沙灘：靠海那一條是濕的；一道一道的浪，來了又退
    k.floor({ kind: "sand", c: SANDC, x0: -320, x1: 660, z0: 8, z1: 260, slab: 0 }); k.sheet(-320, -12, 660, 10, (x, z) => -3 + (z + 12) / 22 * 3.1 + Math.sin(x * .05) * .2, WETS);
    [0, 1, 2].forEach(n => { const g = k.part(0, 0, 0, () => { k.use("noline"); const p = []; for (let i = 0; i <= 60; i++) p.push([-300 + i * 16, 0, Math.sin(i * .7 + n * 2) * 2.4 + Math.sin(i * .23 + n) * 2]); k.tube(p, 1.1 - n * .2, "=#ffffff", { n: 160, seg: 5, mat: "flat" }); }, { cast: false }); k.tick(t => { const u = (t * .16 + n / 3) % 1; g.position.z = -34 + u * 34; g.position.y = -1.5 + Math.max(0, u - .7) * 4; g.scale.y = .3 + .7 * Math.sin(u * Math.PI); }); });
    // 北堤的消波塊
    { const q = K.rng(6); [[-28, -4, 1.7], [4, -8, 1.9], [36, -6, 1.6], [-14, 18, 1.8], [18, 20, 1.7], [50, 16, 1.5], [2, 44, 1.6], [-30, 46, 1.8], [32, 42, 1.4], [66, -4, 1.3]].forEach(([x, z, s], i) => k.at(x, 0, z, 0, () => F.tetrapod(k, { s, turn: q() * 120, rx: q() * 30 - 15, rz: q() * 24 - 12, ...PODC(k) }))); }
    // 告示牌、插在沙裡的釣竿、空的水桶
    k.at(99, 0, 30, -4, () => F.beachboard(k, {})); k.mark("o28_sign", 99, 36, 34); k.at(133, 0, 50, 0, () => F.sandrod(k, { far: 58 })); k.mark("d28_rod", 126, 16, 54);
    // 潮線上的白布；旁邊一塊黃色的號碼牌、三角錐拉的封鎖線
    k.at(170, 0, 22, -3, () => { k.blob(0, 0, 66, 26); F.drape(k, { w: 64, d: 25, c: "#f8fafb", base: (x, z) => .5 + Math.sin(x * .4 + z * .3) * .25, up: [[-23, 7.6, 0, 7, 6], [-7, 7, 0, 15, 8.4], [12, 5.6, 0, 17, 6.6], [27, 5.4, 0, 5, 5]] }); }); k.at(209, 0, 20, 12, () => { k.use("plain"); k.plate(0, 0, 0, [[-4.6, 0], [4.6, 0], [3.4, 9], [-3.4, 9]], 1.6, "=#ffd23f", { bev: .2 }); k.pic(0, 1.4, 1.8, 5.4, 6.4, LINES("#ffd23f", [["1", 1.2, "#23262f"]]), { k: 18 }); }); k.mark("o28_body", 172, 16, 26);
    k.use("rough"); k.rod([62, 5, 70], [104, 4.6, 73], 5, { toy: "=#a88a6c", paper: "=#a89076", comic: "=#ae8e6c", _: "=#86705a" }, { r1: 4 }); k.blob(83, 72, 50, 14); [[136, 6], [214, 4], [218, 38]].forEach(([x, z]) => k.put("cone", x, z)); k.hang(() => { F.tape(k, { a: [136, 13, 6], b: [214, 13, 4] }); F.tape(k, { a: [214, 13, 4], b: [218, 13, 38] }); });
    // 一排漂流物，都帶著一點油花；腳印、海鳥
    k.at(276, 0, 14, 0, () => F.flotsam(k, { w: 96 })); k.mark("o28_wrack", 262, 9, 16); k.use("noline"); { const q = K.rng(31); for (let i = 0; i < 26; i++){ const u = i / 26, x = 296 - u * 118 + (i % 2) * 5, z = 78 - Math.sin(u * 2.6) * 34; k.at(x, .1, z, 70 + u * 20, () => k.box(0, 0, 0, 2.6, .14, 5, WETS, { r: .05, seg: 1 })); } for (let i = 0; i < 30; i++) k.at(q() * 340, .1, 40 + q() * 70, q() * 180, () => k.ball(0, .3, 0, 1 + q(), .5, .8 + q() * .6, i % 3 ? "=#f6ecd8" : "=#d8c4a0", { a: 8, b: 6 })); }
    if (!fog) [[-60, 320, 70, 10, 16, .1], [60, 420, 60, -40, 21, .6]].forEach(f => k.put("gull", 0, 0, { fly: f })); k.put("gull", 318, 26, { ry: 200 });
    if (fog) k.fog({ x0: -40, x1: 380, z0: -20, z1: 60, y: [2, 26], n: 16, w: [70, 130], c: "#f2f6f8", a: .62, v: 2.2, seed: 12 });
    return { ...SKY3.light(sky), view: 262, edge: k.d + 30, tags: {}, fog: fog ? { c: "#e2e9ed", n: -40, f: 210 } : null, stand: { o28_sign: [104, 110], d28_rod: [142, 118], o28_body: [172, 94], o28_wrack: [252, 84] }, poses: k.o.clip || k.o.scene ? [] : [{ at: [80, 116], x: 82, z: 73, as: "sitHug", up: k.v(-1.4, -2.2), head: 18 }, { at: [204, 84], x: 198, z: 41, head: 214, turn: 40 }] };
  }, o => (o.fog !== undefined ? o.fog : !got("e28_fog")) ? "f" : "");

  /* =========================================================
     鑑識中心：浮標上拆下來的東西一樣一樣分開裝袋（最旁邊一個空的袋子）；第二天桌上多一台顯微鏡
     ========================================================= */
  room("lab", "lab28", (k, ph) => {
    const BLUE = "#10263a", head = (g, w, h, t) => { R(g, 0, 0, w, h, BLUE); R(g, 0, 0, w, h * .17, "#1f4460"); T(g, t, w / 2, h * .09, h * .12, "#e8f6ff", { b: 900 }); };
    const PRINT = (g, w, h) => { head(g, w, h, "膠帶黏面・指紋"); [.24, .54, .84].forEach((x, i) => { g.save(); g.translate(w * (x - .04), h * .56); for (let j = 1; j < 7; j++){ g.strokeStyle = "#8fd8ff"; g.lineWidth = h * .014; g.beginPath(); g.ellipse(0, 0, w * .018 * j, h * .046 * j, .2, .3 + i * .4, 5.9); g.stroke(); } g.restore(); }); }, ROPECUT = (g, w, h) => { head(g, w, h, "細繩切口比對"); [[.3, 0], [.7, 1]].forEach(([x, r]) => { for (let i = 0; i < 7; i++){ const y = h * (.4 + i * .055); P(g, r ? [[w * (x - .12 + i * .012), y], [w * (x + .22), y], [w * (x + .22), y + h * .05], [w * (x - .11 + i * .012), y + h * .05]] : [[w * (x - .22), y], [w * (x + .1 + i * .012), y], [w * (x + .11 + i * .012), y + h * .05], [w * (x - .22), y + h * .05]], i % 2 ? "#f4f8ff" : "#5f9fe0"); } }); T(g, "吻合", w / 2, h * .9, h * .13, "#7fe0b0", { b: 900 }); }, DRIFT = (g, w, h) => { ART2D.vmschart({ dark: 1, words: 0 })(g, w, h); R(g, 0, 0, w, h * .17, "#1f4460"); T(g, "漂流推算", w / 2, h * .09, h * .12, "#e8f6ff", { b: 900 }); L(g, [[w * .3, h * .9], [w * .27, h * .66], [w * .3, h * .44], [w * .36, h * .3]], "#ffd35a", h * .024); };
    const FIBRE = got("test28_nail") || asked("test28_nail");
    return CG3.lab(k, ph, { screens: [PRINT, ROPECUT, DRIFT], bench: q => {
      const BAG = (x, z, a, t, item) => q.at(x, 18, z, a, () => { F.evidenceBag(q, { item }); q.pic(0, .5, 7.4, 10.4, 3.4, LINES("#fffdf4", [[t, 1, "#2b3350"]]), { lay: 1, k: 22 }); });
      BAG(38, 32, -5, "膠帶（黏面）", b => { b.use("plain"); [0, 1].forEach(i => b.ring(i * .6, .8 + i * .5, 0, 2.5, .7, "=#3a3f4a", { rx: 90, a: 22, b: 7 })); }); BAG(50, 33, 3, "支繩 3 m", b => { b.use("fabric"); b.ring(0, .8, 0, 2.6, .62, "=#5f9fe0", { rx: 90, a: 22, b: 7 }); b.ring(0, 1.3, 0, 1.9, .5, "=#f4f8ff", { rx: 90, a: 20, b: 6 }); }); BAG(62, 32, -2, "電瓶接頭", b => { b.use("plain"); [["=#e2453a", -1.5], ["=#2b303c", 1.5]].forEach(([c, x]) => { b.ball(x, 1, .4, 1.3, .9, 1.3, c, { a: 12, b: 8 }); b.tube([[x, 1, -.6], [x * 1.3, .8, -2], [x * .6, .7, -2.6]], .4, c); }); }); BAG(75, 33, 5, "船——如果找到的話", () => {}); q.mark("o28_tank", 54, 31, 35);
      if (ph && FIBRE) q.at(96, 18, 33, -10, () => F.microscope(q, {})); q.mark("o28_scope", 97, 34, 35); } });
  }, () => got("test28_nail") || asked("test28_nail") ? "s" : "");
})();
