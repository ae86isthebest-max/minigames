/* =========================================================
   第 36 集（3D）：港濱路口（和第 26、35 集同一個路口，晚上下雨、隔天早上地還是濕的）、林記釣具的店裡、
   店後面的停車場、71 號後面的防火巷、警察局的值班台和三樓的刑大辦公室、鑑識中心、法醫中心、榮順漁具批發
   停車場、防火巷、你家樓下，後面的幾集還會再用：CG3.lot36、CG3.lane36、CG3.block36
   ========================================================= */
(() => {
  const { sh } = K, { C3, sheet, cut, sitz, cast, opened, around, rig, ceil, pinned, sticky, scrib, doormat, frameway } = NOTE3, room = NOTE3.room("backlot"), got = NOTE3.got, F = FURN, { R, RR, O, P, L, T, V: grad } = ART2D, LINES = ART2D.lines, D = Math.PI / 180, S2 = [-1, 1], Y1 = NOTE3.Y1, PD = CG3.pd14, W36 = EP36.looks, { pov, within, soft, lerp, glide, vw, say: SAY, fade, either } = CLIP3.kit;
  LOOK3.tailor(EP36, { ni: "open", linC: "zip" });
  const lookOf = id => (EP36.suspects.find(q => q.id === id) || {}).look, d3 = (id, o) => [lookOf(id), W36[id], W36[id + "C"]].forEach(q => { if (q) q.d3 = { ...(q.d3 || {}), ...o }; });
  // 歐家豪：第一晚是橘色的雨衣（黃色留給夥伴），第二天換成灰綠色的外套；阿娥和第 26 集同一個顏色；林正雄的外套、倪榮順的外套不要變成黃綠色
  { const q = lookOf("ou"); if (q){ q.d3 = { coat: "=#ea8a3c", hood: "=#ea8a3c", cut: "rain" }; q.byPhase = { ...(q.byPhase || {}), 1: { coat: "#5a6a5a", d3: { coat: "=#66786a", cut: "zip" } } }; } }
  d3("e", { top: "=#c06a58" }); d3("ni", { coat: "=#6f7658" }); d3("lin", { coat: "=#7d7656" });

  /* ---------- 店後面的停車場 ---------- */
  const AS = C3("#767a88", "#7d808c", "#5b5f6b", "#838799"), ASD = C3("#9a9ca2", "#9fa1a6", "#7d7f86", "#a3a5ae"), DRYC = C3("#bdb8ae", "#c0bbb1", "#a19c92", "#c8c2b4"), LINB = C3("#cfd3ca", "#d1d4cc", "#b0b4aa", "#dad8c8"), PORB = C3("#e6cda8", "#e3ceae", "#c6ab84", "#eed8ac"), GRB = C3("#b9bfca", "#bec3cc", "#9aa1ae", "#c9c8c6"), WETC = n => n ? { toy: "=#6f7fa6", paper: "=#7886aa", comic: "=#6b7eb0", _: "=#48567c" } : { toy: "=#a3b4c4", paper: "=#a9b8c6", comic: "=#a6b9cc", _: "=#8094a6" };
  const NIGHT36 = { night: () => true, nightL: { key: "#c8d4f8", k: .58, sky: "#9fade8", land: "#5a6188", h: .74, env: .44 } };
  // 門後面看到的店裡：架子、一格一格的盒子，開著的燈
  const INSHOP = n => (g, w, h) => { grad(g, 0, 0, w, h, n ? ["#ffe9bd", "#f0c58a"] : ["#e9ddc2", "#c9b592"]); R(g, 0, h * .86, w, h * .14, "#a98a66"); R(g, w * .1, h * .2, w * .5, h * .66, "#8a6644"); for (let j = 0; j < 4; j++){ R(g, w * .13, h * (.23 + j * .16), w * .44, h * .12, "#5f452f"); ["#d8483a", "#3f7fd0", "#efc04a", "#4aa56a", "#f4efe2"].forEach((c, i) => R(g, w * (.145 + i * .086), h * (.262 + j * .16 + (i + j) % 2 * .012), w * .07, h * .088 - (i + j) % 2 * h * .012, c)); } R(g, w * .68, h * .34, w * .2, h * .3, "#f7f1e0"); R(g, w * .68, h * .34, w * .2, h * .06, "#3f7fb0"); };
  // 牆上的一扇窗：mode dark（沒有燈）· curtain（窗簾拉著，裡面有一點光）
  const BWIN = (k, x, y, w, h, mode) => { k.use("metal"); k.box(x, y - 1.2, .6, w + 3, h + 2.4, 1.4, "=#8f98a4", { r: .4, seg: 1 }); k.pic(x, y, 1.42, w, h, (g, a, b) => { if (mode === "curtain"){ grad(g, 0, 0, a, b, ["#f7d9a0", "#e6ab72"]); for (let i = 0; i < 9; i++) R(g, a * i / 9, 0, a * .05, b, "rgba(150,84,50,.32)"); R(g, a * .485, 0, a * .03, b, "rgba(120,60,40,.6)"); } else if (mode === "curtainday"){ grad(g, 0, 0, a, b, ["#ecd9bc", "#d8bd96"]); for (let i = 0; i < 9; i++) R(g, a * i / 9, 0, a * .05, b, "rgba(130,96,66,.3)"); } else { grad(g, 0, 0, a, b, mode === "day" ? ["#5f788c", "#8ba2b2"] : ["#1b2440", "#2d3a5e"]); P(g, [[a * .1, b], [a * .34, 0], [a * .46, 0], [a * .22, b]], "rgba(255,255,255,.12)"); } R(g, a * .488, 0, a * .024, b, "#8f98a4"); R(g, 0, b * .5 - .3, a, .6, "rgba(143,152,164,.9)"); }, { lit: mode === "curtain" ? 1 : 0, k: 10 }); k.use("stone"); k.box(x, y - 2.8, 1.8, w + 5, 1.7, 3.4, "=#d6d1c5", { r: .4, seg: 1 }); };
  // 樓上（過場、片段才看得到）
  const UPPER = (k, n, p, r, c, o) => k.tall(() => k.at(0, 59.8, 0, 0, () => { k.wallRun({ a: p, b: r, h: 50, c, mat: "concrete", base: 0, crown: "#e6dfd0", ...(o || {}) }); for (let i = 0, m = Math.max(1, Math.round((r - p) / 58)); i < m; i++) BWIN(k, p + (r - p) * (i + .5) / m, 14, 24, 20, n ? "dark" : "day"); }));
  /* q：n＝晚上、sky、C＝片段、door 後門開多少（0～1）、lamp 店裡的燈、roof:0＝沒有屋簷、drip(t,o) 屋簷滴水、cam(t,o)＝攝影機轉到幾度（0＝對著門口、150＝對著牆壁）、
     four(t,o)＝4 號釣竿（in 插好、inv 倒著、out 拿走了）、box(t)＝自取箱蓋子、van:0、camera:0＝不畫牆上那一支、wet:0＝還沒有下雨、rain:0＝雨停了、upwin 粥店樓上的窗、marks:0、more(k) */
  const LOT = CG3.lot36 = (k, q) => {
    const { n = 0, C = 0, door = 0, van = 1, wet = 1 } = q, sky = q.sky || (n ? "storm" : "cloudy"), a = C ? -300 : -80, b = C ? 700 : 430, front = C ? 420 : 200;
    if (C) around(k, sky, "city", 168, -84, 480); else k.outdoor({ h: 62, z0: -30, far: SKY3.far(sky, "city"), fz: -80, fy: -46, fh: 170, out: 140 });
    k.floor({ kind: "asphalt", c: wet ? AS : ASD, x0: a, x1: b, z0: -2, z1: front, slab: 0 }); k.floor({ kind: "asphalt", c: AS, x0: 146, x1: 162, z0: C ? -92 : -75, z1: -2, slab: 0 });
    // 三棟房子的背面：林記釣具、阿娥粥店、一間空店面；最右邊是 71 號
    const run = (p, r, c, o) => k.wallRun({ a: p, b: r, h: 60, c, mat: "concrete", base: "#8a8276", crown: "#e6dfd0", ...(o || {}) }); run(a, 148, LINB, { open: [[64, 92, 0, 43]] }); run(160, 262, PORB); run(262, 330, GRB, { mat: undefined, pat: "siding" }); UPPER(k, n, a, 148, LINB); UPPER(k, n, 160, 262, PORB); UPPER(k, n, 262, 330, GRB, { mat: undefined, pat: "siding" });
    // 水泥牆上的裂縫、水痕、補過的一塊
    k.pic(40, 2, .3, 214, 56, cut((g, w, h) => { [[.1, .5, .05, .5], [.47, 0, .03, .7], [.78, .2, .04, .8], [.93, 0, .025, .55]].forEach(([x, y, e, f]) => { const gd = g.createLinearGradient(0, h * y, 0, h * (y + f)); gd.addColorStop(0, "rgba(92,98,92,0)"); gd.addColorStop(.3, "rgba(92,98,92,.3)"); gd.addColorStop(1, "rgba(92,98,92,0)"); g.fillStyle = gd; g.fillRect(w * x, h * y, w * e, h * f); }); L(g, [[w * .8, h * .1], [w * .815, h * .24], [w * .805, h * .36], [w * .83, h * .52]], "rgba(80,82,78,.6)", .5); R(g, w * .885, h * .5, w * .05, h * .22, "rgba(190,190,180,.7)"); }), { cut: 1, k: 6 });
    BWIN(k, 29, 38, 22, 15, n ? "dark" : "day"); BWIN(k, 183, 38, 22, 15, n ? q.upwin ?? "curtain" : "curtainday");
    // 後門（往外開）、裡面的光
    k.doorway(64, 92, 43, { kind: "panel", c: C3("#8f6a4c", "#96725a", "#6f4f38", "#a67a50"), frame: "#7d6247", beyond: "#7a6048", deep: 20, view: INSHOP(n), out: 1, stay: door }, "inside"); k.use("concrete"); k.box(78, 0, 1.6, 32, .9, 4.6, "=#a7a297", { r: .3, seg: 1 }); if (n && q.lamp !== 0) k.light(...(q.lampAt || [78, 30, 6]), { c: "#ffdfa8", gc: "#ffd08a", k: q.lampk ?? .42, s: 46, a: .22, on: q.lampOn });
    // 透明的屋簷；下面那一塊水泥地是乾的
    if (wet) k.pic(76, .08, 17, 66, 37, cut((g, w, h) => { RR(g, w * .015, 0, w * .97, h * .955, 2, k.c(DRYC)); const r = K.rng(8); for (let i = 0; i < 26; i++) O(g, r() * w, h * (.93 + r() * .06), .7 + r() * 1.5, k.c(DRYC), .8); for (let i = 0; i < 40; i++) O(g, r() * w, r() * h * .9, .16 + r() * .2, "rgba(96,92,84,.5)", .2); }), { lay: 1, cut: 1, k: 8 }); if (q.roof !== 0) k.at(75, 53, 0, 0, () => F.clearroof36(k, { w: 64, d: 34, a: 6, h: 48, drip: q.drip }));
    // 門上面的攝影機（線沿著牆往裡面走）、出租的釣竿、自取箱
    if (q.camera !== 0) k.at(103, 45, 0, 0, () => F.wallcam36(k, { turn: q.cam ?? 150, scratch: q.scratch ?? 1 })); k.use("plain"); k.tube([[103, 48.6, .8], [101.4, 51, .7], [96, 52, .7], [92.6, 49.6, .7]], .4, "=#3a414e"); k.at(121.6, 0, .6, 0, () => F.rentrods36(k, { four: q.four ?? "in" })); k.at(47, 0, 10, 0, () => F.pickbox36(k, { open: q.box }));
    k.at(141.6, 0, 0, 0, () => F.drainpipe(k, { h: 58, c: "=#9aa39c" })); k.at(56, 26, 0, 0, () => F.wattmeters(k, { n: 1, u: 9 })); if (van) k.at(8, 0, 39, 84, () => F.oldvan36(k, {}));
    // 兩家店中間的窄走道：走到底是港濱路，路燈的光照進來一點
    const sidew = (x, c) => { const pts = C ? [[-92, 0], [-2, 0], [-2, 58], [-92, 58]] : [[-75, 0], [-2, 0], [-2, 57], [-75, .6]]; k.use("wall"); k.S.push(x + 1, 0, 0, -90); k.plate(0, 0, 0, pts, 2, c, { bev: 0 }); k.S.pop(); }; sidew(147, sh(k.c(LINB), -.24)); sidew(161, sh(k.c(PORB), -.26)); const END = () => k.pic(154, 0, -91, 13, 58, (g, w, h) => { grad(g, 0, 0, w, h, n ? ["#24305c", "#5d6aa0", "#e8c287"] : ["#a9bccb", "#d6e0e4", "#c9c4b8"]); R(g, 0, h * .84, w, h * .16, n ? "#6e7288" : "#8d909a"); R(g, w * .2, h * .5, w * .5, h * .34, n ? "#39456e" : "#8fa0ae"); }, { lit: 1, k: 6 }); if (C) END(); else k.tall(() => { END(); k.use("wall"); [[146.6, LINB], [161.4, PORB]].forEach(([x, c]) => k.box(x, 0, -47, 3, 58, 90, sh(k.c(c), -.24), { r: 0, seg: 1 })); k.floor({ kind: "asphalt", c: AS, x0: 146, x1: 162, z0: -92, z1: -75, slab: 0 }); }); k.pic(154, .1, -39, 12, 72, cut((g, w, h) => { const gd = g.createLinearGradient(0, 0, 0, h); gd.addColorStop(0, n ? "rgba(255,214,140,.6)" : "rgba(255,255,255,.4)"); gd.addColorStop(.5, "rgba(255,214,140,.12)"); gd.addColorStop(1, "rgba(255,214,140,0)"); g.fillStyle = gd; g.fillRect(0, 0, w, h); }), { lay: 1, cut: 1, k: 5 }); k.use("metal"); k.rod([149, 20, -4], [149, 6, C ? -88 : -52], .9, "=#8d9690"); if (n) k.light(154, 34, -70, { c: "#ffd9a0", k: .34, s: 0, a: 0 }); k.doors.push({ to: "front", g: k.part(154, 0, -12, () => {}), open: 0 });
    // 粥店的後面：關著的鐵門、抽風扇、鎖在牆上的瓦斯桶、倒扣著的大鍋子、折起來的桌子
    k.doorway(203, 228, 43, { kind: "none", frame: "#7f8b96", beyond: "#5a6570", deep: 3 }); k.use("paint"); k.box(215.5, .4, .6, 24.4, 42, 2, C3("#7f98a8", "#879dab", "#62798a", "#8aa4b8"), { r: .5 }); S2.forEach(s => k.box(215.5, s < 0 ? 5 : 24, 1.8, 18, 14.6, .7, sh(k.c(C3("#7f98a8", "#879dab", "#62798a", "#8aa4b8")), -.1), { r: .3, seg: 1 })); k.use("gold"); k.ball(224.6, 20, 3.4, 1.4, 1.4, 1.4, "gold", { a: 14, b: 10, mat: "gold" });
    k.at(247, 41, .4, 0, () => F.exhaustfan(k, { w: 15 })); k.pic(247, 14, .5, 15, 26, cut((g, w, h) => { const gd = g.createLinearGradient(0, 0, 0, h); gd.addColorStop(0, "rgba(96,66,40,.5)"); gd.addColorStop(1, "rgba(96,66,40,0)"); g.fillStyle = gd; P(g, [[w * .22, 0], [w * .78, 0], [w * .66, h], [w * .34, h]], gd); }), { cut: 1, k: 5 }); k.at(245, 0, 8, 0, () => F.gasbottles(k, { n: 2, h: 33, r: 4.8, c: "#4f86b8" })); k.use("metal"); k.box(236.4, 15.6, 13.4, 3.2, 3.6, 1.6, "gold", { r: .5, mat: "gold" }); k.ring(236.4, 19.8, 13.4, 1.3, .35, "steel", { a: 16, b: 6 });
    [[276, 9, 8.4, 11], [294, 8, 7, 9.4]].forEach(([x, z, r, h], i) => { k.blob(x, z, r * 2 + 6, r * 2 + 6); k.use("metal"); k.turn(x, 0, z, [[r + .7, 0], [r + .7, .9], [r, 1.2], [r - .3, h - 1.2], [r - 1.2, h], [0, h]], i ? "=#b9c3cc" : "=#c9d1d8", { seg: 28, round: 1 }); S2.forEach(s => k.tube([[x + s * r, h * .36, z - 2.4], [x + s * (r + 2.2), h * .36, z - 1.6], [x + s * (r + 2.2), h * .36, z + 1.6], [x + s * r, h * .36, z + 2.4]], .55, "=#8d97a3")); }); k.tilt(314, 0, 2.4, 0, -8, 0, () => { k.use("wood"); k.box(0, 1, 0, 26, 30, 1.8, "=#c65a48", { r: 1 }); k.use("metal"); S2.forEach(s => k.rod([s * 9, .6, 1.6], [s * 9, 29, 1.6], .6, "=#aeb6be")); });
    // 71 號的牆角：磁磚、罩著防護網；再過去就是防火巷
    WALL71(k, 330, b, {}); k.use("concrete"); k.box(330, 0, 1.4, 6, 60, 4.4, "=#9c9686", { r: .4 });
    // 停車格、積水、排水溝蓋
    k.use("noline"); const flat = (x, z, w, d) => k.box(x, .03, z, w, .12, d, "=#eceae0", { r: 0, seg: 1 }); [-66, 46, 114, 182, 250].forEach(x => { if (x > a) flat(x, 82, 2, 46); }); flat(148, 104.6, 206, 2); if (C) [318, 386].forEach(x => flat(x, 82, 2, 46)); k.put("grate", 172, 34, { w: 20, d: 6 }); if (wet) [[206, 42, 30, 9], [282, 58, 38, 11], [142, 74, 28, 8], [232, 90, 34, 9], [64, 92, 30, 8], [310, 30, 22, 7]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: WETC(n) })); if (C && wet) [[380, 60, 40, 11], [-40, 70, 34, 10], [180, 140, 44, 11], [60, 170, 40, 11], [300, 180, 46, 12]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: WETC(n) }));
    // 雨：屋簷底下是乾的
    if (n && wet && q.rain !== 0){ const u = C ? -260 : -70, v = C ? 560 : 430, z1 = C ? 300 : 170; k.rain(1, { x0: u, x1: v, z0: 39, z1 }); k.rain(1, { x0: 116, x1: v, z0: 4, z1: 39 }); k.rain(1, { x0: u, x1: 38, z0: 4, z1: 39 }); }
    if (q.more) q.more(k); return n ? NIGHT36 : { night: () => false, dayL: SKY3.light("cloudy").dayL }; };
  // 71 號後面的牆：米色的磁磚、關著的窗，外面罩著綠色的防護網
  const TILE71 = C3("#c2bba6", "#c4beab", "#a29b87", "#cdc6a8");
  const WALL71 = (k, p, r, o) => { const h = o.h || 60, y0 = o.y0 ?? 20; k.wallRun({ a: p, b: r, h, c: TILE71, pat: "tile", base: "#8b8576", crown: 0, open: o.open || [] }); (o.win || []).forEach(([x, y]) => { k.use("metal"); k.box(x, y, .7, 22, 17, 1.2, "=#6f7a80", { r: .3, seg: 1 }); k.pic(x, y + .9, 1.36, 20, 15.2, (g, w, e) => { R(g, 0, 0, w, e, "#1d2530"); R(g, w * .48, 0, w * .04, e, "#59656c"); }, { k: 5 }); }); if (r - p > 8) k.at((p + r) / 2, y0, 5.4, 0, () => F.safetynet(k, { w: r - p, h: h - y0, a: .55, c: "=#4aa564", tag: 0 })); k.use("metal"); k.rod([p, y0, 5.8], [r, y0, 5.8], .55, "=#a8b2be"); for (let x = p + 30; x < r; x += 62) k.rod([x, 0, 6], [x, h, 6], .7, "=#a8b2be"); if (o.tall !== 0) k.tall(() => { k.at(0, h - .2, 0, 0, () => k.wallRun({ a: p, b: r, h: 176 - h, c: TILE71, pat: "tile", base: 0, crown: "#8b8576" })); k.at((p + r) / 2, h, 5.4, 0, () => F.safetynet(k, { w: r - p, h: 174 - h, a: .55, c: "=#4aa564", tag: 0 })); }); };

  room("shop", "lot", (k, ph) => {
    const n = !ph, C = !!k.o.clip, wet = () => !!n; LOT(k, { n, C, door: 1, drip: () => n, cam: 150, scratch: 1, four: n ? "inv" : "out", box: NOTE3.doing(k, "look", 48, 80),
      more: () => {
        k.mark("o36_cam", 103, 47, 12); k.mark("o36_rod", 128.4, 32, 8); k.mark("o36_box", 43, 14, 14); k.mark("d36_win2", 183, 45, 4); k.mark("d36_gas", 245, 24, 14); k.mark("d36_van", 26, 24, 58); k.mark("d36_upstairs", 29, 45, 4);
        // 門檻前面：白布（第一晚）／粉筆畫的一圈（第二天）；一雙鞋印，旁邊放著號碼牌
        if (n) k.at(77, 0, 25, -90, () => F.bodysheet36(k, {})); else k.at(77, .1, 25, -90, () => F.floormark36(k, { kind: "chalk", w: 47, d: 23 })); k.mark("o36_body", 77, 11, 24); k.at(95.4, .12, 28, 0, () => F.floormark36(k, { kind: "shoes", w: 11, d: 11 })); k.at(104.6, 0, 27, 0, () => F.marker(k, { n: 5 })); k.mark("o36_prints", 95.4, 3, 28);
        // 地上的一塊藍布：他身上的東西、手機（第二天都拿回鑑識中心了）
        if (n){ k.use("fabric"); k.box(131, .02, 31, 42, .4, 19, "=#6f97b8", { r: .1, seg: 1 }); k.at(121, .4, 31, 4, () => F.pockettray36(k, { blob: 0 })); k.at(142, .4, 31, -6, () => F.phonebag36(k, {})); } k.mark("o36_pocket", 121, 6, 31); k.mark("doc36_phone", 142, 5, 31);
        // 第一晚：鑑識箱、工地用的探照燈；第二天：扯下來的封鎖線
        if (n){ k.at(190, 0, 72, -16, () => F.briefcase(k, { c: "=#cdd6df", open: 1 }), 1.05); k.at(192, 0, 38, -98, () => F.sitelamp31(k, { h: 48 })); k.light(160, 44, 52, { c: "#fff0cc", k: .4, s: 0, a: 0 }); } else { k.hang(() => { F.tape(k, { a: [92.6, 34, 3], b: [97.4, 14, 8] }); F.tape(k, { a: [97.4, 14, 8], b: [104, 1, 13] }); }); }
      } });
    return { ...(n ? NIGHT36 : { night: () => false, dayL: SKY3.light("cloudy").dayL }), view: 262, fit: 140, edge: k.d + 24, block: [[61, 0, 67, 26]], stand: { o36_body: [100, 112], o36_prints: [110, 104], o36_pocket: [126, 108], doc36_phone: [146, 108], o36_rod: [138, 78], o36_cam: [106, 78], o36_box: [48, 86], d36_van: [44, 112], d36_upstairs: [48, 92] }, poses: C ? [] : [{ at: [58, 88], x: 55, z: 45, head: 74, turn: 22 }, { at: [150, 112], x: 168, z: 58, head: -34 }] };
  });

  /* ---------- 71 號後面的防火巷 ---------- */
  /* q：n＝晚上、sky、C＝片段、trace:0＝平台下面沒有胎痕、bike(k)、seal:0、more(k)、booth:0
     左邊通停車場；中間是防火梯的平台；右邊的盡頭是海港街，兩邊都是倉庫 */
  const LANE = CG3.lane36 = (k, q) => {
    const { n = 0, C = 0, trace = 1 } = q, sky = q.sky || (n ? "storm" : "cloudy"), a = C ? -420 : -80, b = C ? 640 : 420, front = C ? 330 : 190, SX = 266, WARE = C3("#aeb6bf", "#b3bac2", "#8f98a2", "#b9bdc4"), PV = C3("#cfc6ba", "#d2cabf", "#b3aa9e", "#d8cdb8");
    if (C) around(k, sky, "harbor", 160, -84, 480); else k.outdoor({ h: 104, z0: -230, far: SKY3.far(sky, "harbor"), fz: -230, fy: -190, fh: 330, out: 160 });
    k.floor({ kind: "paving", c: C3("#9a9ca6", "#9ea0a9", "#7b7d86", "#a5a6ac"), size: 40, vary: .05, x0: a, x1: SX, z0: -2, z1: front, slab: 0 }); k.floor({ kind: "asphalt", c: AS, x0: SX, x1: 334, z0: C ? -640 : -232, z1: C ? 640 : front, slab: 0 }); k.use("stone"); k.box(SX, -.6, (front - 2) / 2, 3, 1.3, front + 2, "=#c9c3b6", { r: .4, seg: 1 });
    // 71 號的後面：一樓的牆、罩著防護網；最左邊是空店面的牆角
    WALL71(k, a, SX - 6, { h: 104, y0: 26, win: [[22, 74], [116, 70], [150, 70], [214, 70], [214, 30], [152, 30]] }); k.use("concrete"); k.box(SX - 5, 0, .6, 7, 104, 5, "=#9c9686", { r: .4 });
    k.use("wall"); k.box(SX - 4, 0, C ? -170 : -112, 3, 104, C ? 340 : 224, sh(k.c(TILE71), -.2), { r: 0, seg: 1 });
    // 防火梯：平台底下的地是乾的；平台上的鐵門貼著封條（dry:1＝整條巷子都是乾的，沒有積水）
    if (!q.dry) k.pic(52, .08, 13, 84, 27, cut((g, w, h) => { RR(g, w * .012, 0, w * .976, h * .94, 2, k.c(DRYC)); const r = K.rng(5); for (let i = 0; i < 30; i++) O(g, r() * w, h * (.92 + r() * .07), .7 + r() * 1.4, k.c(DRYC), .8); for (let i = 0; i < 40; i++) O(g, r() * w, r() * h * .9, .16 + r() * .2, "rgba(96,92,84,.5)", .2); }), { lay: 1, cut: 1, k: 8 }); k.at(14, 0, 1.4, 0, () => F.fireescape36(k, { w: 76, h: 56, d: 23, run: 50 })); k.at(48, 56, 5.8, 0, () => F.sealdoor36(k, { w: 21, h: 37, seal: q.seal ?? 1 }));
    if (trace){ k.at(58, .16, 11, 0, () => F.floormark36(k, { kind: "track", w: 48, d: 10 })); k.at(45, .2, 17.6, 0, () => F.floormark36(k, { kind: "oil", w: 13, d: 8 })); } if (q.bike) q.bike(k);
    // 雨水管、電表、關著的冷氣；一盞不亮的路燈
    k.at(158, 0, 5, 0, () => F.drainpipe(k, { h: 102, c: "=#8f988f" })); k.at(196, 22, 5, 0, () => F.wattmeters(k, { n: 2, u: 9 })); k.at(176, 0, 11, 0, () => F.deadlamp36(k, { h: 66 }));
    // 巷口的公共電話：海港街 02
    if (q.booth !== 0) k.at(243, 0, 9, 0, () => { F.payphone(k, {}); k.use("plain"); k.box(0, 3.4, 4.4, 15.6, 7, .6, "=#fffdf2", { r: .2, seg: 1 }); k.pic(0, 3.6, 4.76, 15.2, 6.6, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf2"); T(g, "海港街 02", w / 2, h * .54, Math.min(h * .8, w * .19), "#1f4f8c", { b: 900 }); }, { k: 26 }); }, 1.08);
    // 海港街：中間的虛線、遠遠的一盞路燈；對面是一整排關著的倉庫
    k.use("noline"); for (let z = -210; z < front; z += 26) k.box(300, .03, z, 1.8, .12, 14, "=#efece2", { r: 0, seg: 1 }); k.floor({ kind: "paving", c: PV, size: 20, x0: 334, x1: b, z0: C ? -640 : -232, z1: C ? 640 : front, y: 1.4, slab: 0 }); k.use("stone"); k.box(333.6, -.6, 0, 2.6, 2.4, C ? 1200 : 440, "=#d8d2c6", { r: .4, seg: 1 });
    k.at(350, 1.4, 0, -90, () => { const Z0 = C ? -600 : -230, Z1 = C ? 600 : front, W = (p, r, c, t) => { k.wallRun({ a: p, b: r, h: 74, c, pat: "corrugate", base: "#8a8276", crown: "#7f8a94", open: [[(p + r) / 2 - 24, (p + r) / 2 + 24, 0, 48]] }); k.at((p + r) / 2, 0, 1, 0, () => F.shutter(k, { w: 48, h: 48, down: 1, c: "#9aa4ac" })); k.pic((p + r) / 2, 59, 2, 26, 9, cut((g, w, h) => T(g, t, w / 2, h * .54, h * .9, "#f4f6f8", { b: 900 })), { cut: 1, k: 10 }); }; [[-230, "倉庫 5"], [-116, "倉庫 4"], [-2, "倉庫 3"], [112, "倉庫 2"], ...(C ? [[-344, "倉庫 6"], [-458, "倉庫 7"], [226, "倉庫 1"]] : [])].forEach(([z, t], i) => { if (z + 114 > Z0 && z < Z1) W(z, z + 114, [WARE, C3("#a8b8b0", "#aebcb4", "#8a9a92", "#b4bdb6")][i % 2], t); }); });
    // 倉庫的正面：在街的盡頭（巷口往裡面看）
    k.at(0, 0, -150, 0, () => {}); if (n){ k.light(322, 60, -96, { c: "#ffd9a0", k: .5, s: 0, a: 0 }); } k.at(326, 1.4, -98, 180, () => F.streetLamp(k, { h: 66, light: n ? 1 : 0 }));
    // 積水、水溝蓋、牆邊的盆栽
    if (!q.dry) [[122, 44, 34, 9], [204, 58, 38, 11], [36, 66, 32, 9], [286, 40, 26, 9], [160, 82, 34, 8]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: WETC(n) })); if (C && !q.dry) [[-90, 40, 40, 10], [-200, 60, 40, 10], [90, 130, 46, 12], [240, 150, 46, 12], [302, 120, 28, 12]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: WETC(n) })); k.put("grate", 214, 26, { w: 20, d: 6 });
    // 雨：防火梯的平台底下是乾的
    if (n && q.rain !== 0){ const u = C ? -320 : -70, v = C ? 520 : 430, z1 = C ? 300 : 180; k.rain(1, { x0: u, x1: v, z0: 29, z1 }); k.rain(1, { x0: 98, x1: 258, z0: 8, z1: 29 }); k.rain(1, { x0: 268, x1: 332, z0: -190, z1: 29 }); }
    if (q.more) q.more(k); return n ? NIGHT36 : { night: () => false, dayL: SKY3.light("cloudy").dayL }; };

  room("shop", "lane", (k, ph) => {
    const n = !ph, C = !!k.o.clip, L36 = LANE(k, { n, C });
    k.mark("o36_track", 58, 3, 12); k.at(36, 0, 19, 0, () => F.marker(k, { n: 6 })); k.at(82, 0, 17, 0, () => F.marker(k, { n: 7 })); k.mark("o36_booth", 243, 28, 14); k.mark("d36_fire", 48, 74, 10); k.mark("d36_lamp", 192, 62, 12); k.mark("d36_end", 300, 3, 6);
    if (n) k.light(60, 46, 40, { c: "#e8f0ff", k: .34, s: 0, a: 0 });
    return { ...L36, view: 262, fit: 150, edge: k.d + 24, stand: { o36_track: [66, 104], d36_fire: [30, 112], d36_lamp: [192, 84], d36_end: [292, 88], o36_booth: [246, 92] }, tags: { lot: [6, 20, 44] } };
  });

  /* ---------- 港濱路口（店門口）：和第 26、35 集同一個路口 ---------- */
  // 最後一段還沒埋回去的水管；左邊是坑，右邊是剛鋪好的柏油
  const PIT36 = [[2, 22.6, 44, 41.4]], WORKS36 = (k, wet) => { k.at(23, 0, 32, 0, () => F.pitwork35(k, { w: 40, d: 19, h: 13 })); k.at(76, 0, 32, 0, () => F.patch36(k, { w: 62, d: 19, wet })); [[6, 47], [40, 47]].forEach(([x, z], i) => k.at(x, 0, z, 0, () => F.barrier35(k, { w: 32, lamp: i === 0 }))); k.at(51, 0, 33, 64, () => F.barrier35(k, { w: 24, lamp: 1 })); [[62, 45], [20, 60]].forEach(([x, z]) => k.at(x, 0, z, 0, () => F.cone(k, {}), 1.2)); };
  const FRONT = CG3.front36 = (k, q) => { const { n = 0 } = q, J = CG3.junc26(k, { n, pit: PIT36, por: n ? .06 : .52, right: (z, x, f2, b) => CG3.right35(z, x, f2, b + (q.ext ?? 50)), ...q }); WORKS36(k, 1); k.at(20, 1.6, 12, 0, () => { F.speedsign(k, { n: 50, h: 52, fy: 24 }); k.at(0, 9, 1.2, 0, () => F.postflowers35(k, {})); });
    k.at(121, 1.6, 9, 0, () => F.signstand35(k, {})); const S = t => J.sig(t); if (q.post !== 0) k.at(205, 1.6, 77, 0, () => F.signalpost(k, { h: 60, reach: -24, a: t => S(t)[0], b: t => S(t)[1] })); if (q.post !== 0) k.at(222, 1.6, 80, 0, () => F.signalcab(k, { shut: 1 }), .9);
    // 路燈上的監視器：對著這一排店的前面
    k.at(288, 1.6, 8, 0, () => { F.streetLamp(k, { h: 64, arm: -1, light: n ? { k: .5, s: 60 } : { k: 0, s: 0, a: 0 } }); k.at(0, 42, 1.6, -52, () => F.cam(k, { c: "#f4f6f8", turn: 0 })); }); k.at(0, 0, 0, 0, () => k.hang(() => F.tape(k, { a: [30.4, 22.6, 4.6], b: [89.6, 20.8, 4.6] })));
    // 店裡的燈、粥店的燈
    if (n){ k.light(60, 18, 7, { c: "#ffe0a8", gc: "#ffd08c", k: .5, s: 46, a: .22 }); k.light(144, 30, 8, { c: "#ffd49a", gc: "#ffc27a", k: .62, s: 58, a: .24 }); if (q.rain !== 0) k.rain(1, { x0: -130, x1: 450, z0: 17, z1: q.wide ? 420 : 210 }); } return J; };

  room("shop", "front", (k, ph) => {
    const n = !ph, C = !!k.o.clip, J = FRONT(k, { n, exit: "inside", gap: "lot" });
    k.mark("o36_shutter", 62, 35, 5); k.mark("d36_notice", 121, 28, 12); k.mark("d36_gap", 102, 33, 1); k.mark("d36_71", 316, 43, 8); k.mark("d36_flower", 20, 22, 18); k.mark("o36_streetcam", 285, 45, 12);
    // 歐家豪的舊機車；巡邏車（第一晚）
    k.at(232, 1.6, 10, 0, () => F.oldscoot36(k, { open: opened(k, "o36_receipt", "rummage", 224, 82) }), 1.06); k.mark("o36_receipt", 224, 23, 15); if (n) k.at(84, 0, 55, 180, () => F.car(k, { kind: "patrol", plate: "警用 218" }), .86);
    const lights = n ? { night: () => true, nightL: { key: "#c4cdf8", k: .5, sky: "#98a4e8", land: "#5f608a", h: .68, env: .42 } } : J.light;
    return { ...lights, ground: J.ground, view: 262, fit: 146, edge: k.d + 24, shot: (ppl, o) => NOTE3.TITLE(o) ? { x: 122, y: 50 + 34, w: 262, pitch: 20, up: 31 } : null, stand: { o36_receipt: [224, 82], o36_streetcam: [282, 74], d36_notice: [116, 76], d36_71: [318, 66] }, block: [[2, 20, 46, 43]],
      poses: C ? [] : [{ at: [136, 62], x: 149, z: 12, as: "idle", head: 8 }, ...(n ? [{ at: [178, 78], x: 267, z: 12, as: "idle", head: -14 }, { at: [110, 104], x: 132, z: 60, head: -20 }] : [{ at: [178, 78], x: 242, z: 25, head: 158, turn: 44 }])], hold: q => q.id === "e" && "stand+hold@cloth" };
  });

  /* ---------- 林記釣具（店裡）：第 25 集的那一間；右邊牆上的後門開著，外面就是停車場 ---------- */
  const OUTLOT = n => (g, w, h) => { grad(g, 0, 0, w, h * .6, n ? ["#141d40", "#2c3a68"] : ["#a9bccb", "#dbe4e8"]); R(g, 0, h * .44, w, h * .2, n ? "#3d4568" : "#9aa7b2"); R(g, 0, h * .62, w, h * .38, n ? "#3a4058" : "#878d9a"); R(g, w * .1, h * .8, w * .8, h * .03, n ? "#a7abb8" : "#eceae0"); if (n){ const r = K.rng(4); for (let i = 0; i < 26; i++){ const x = r() * w, y = r() * h * .9; L(g, [[x, y], [x - h * .014, y + h * .08]], "rgba(214,228,255,.6)", h * .008); } } };
  // 櫃台上的小螢幕：左上是前門、右下是後門（只有一面牆），另外兩格沒有接；wall＝後門那一格是不是變成牆了
  const QUADMON = (k, o) => F.monitor(k, { w: 19, h: 14, draw: ART2D.quad36({ wall: o.wall ?? 1 }) });
  const SHOP36 = CG3.shop36 = (k, q) => { const { n = 0, spray = 1, door = 1 } = q, base = CG3.tackle(k, { kind: n ? "storm" : "cloudy", cz: 37, drawer: q.drawer, inside: () => k.at(0, 0, .4, 0, () => F.drawerset36(k, {}), 1.05), fz: 61, stool: 0, way: q.way, tide: ART2D.tide36, back: { kind: "none", view: OUTLOT(n), beyond: n ? "#2c3a68" : "#a9bccb" },
      till: () => { F.till(k, { c: "#d8dde2" }); F.tillpry36(k, { c: "#d8dde2", pry: q.pry ?? 1, spray, open: q.tillopen ?? (q.pry === 0 ? 0 : 1) }); }, top: () => { k.at(-10, 0, 0, 24, () => QUADMON(k, q)); k.at(9, 0, 1.4, -12, () => F.handbook36(k, { dots: spray })); } });
    // 牆上的日曆：3 月 19 日；沒有人再撕過
    k.at(130, 26, .4, 0, () => { k.use("plain"); k.box(0, 0, 0, 14.6, 19.4, 1, "=#c8463a", { r: .5 }); k.pic(0, .8, 1.06, 13.2, 17, ART2D.cal36, { k: 22 }); k.use("metal"); k.box(0, 17.6, 1.2, 14.8, 1.6, .8, "steel", { r: .3 }); k.tube([[8, 17, 1.2], [8.6, 12, 1.8], [8.2, 8, 2]], .2, "=#3a414e"); k.use("wood"); k.rod([8.2, 8.2, 2], [8.2, 3, 2], .5, "=#e8b83a", { seg: 7 }); });
    return base; };

  room("shop", "inside", (k, ph) => {
    const n = !ph, C = !!k.o.clip, L36 = SHOP36(k, { n, drawer: opened(k, "doc36_book", "rummage", 112, 114) });
    k.mark("cctv36_back", 105, 33, 42); k.mark("o36_register", 151, 38, 38); k.mark("o36_pry", 139, 27, 47); k.mark("o36_key", 163, 31, 42); k.mark("o36_manual", 124, 27, 40); k.mark("doc36_book", 115, 14, 47); k.mark("o36_cal", 130, 41, 4); k.mark("d36_radio", 80, 47, 8); k.mark("d36_rods", 28, 44, 9); k.mark("d36_bait", 226, 32, 66); k.mark("d36_stairs", 5, 24, 26);
    // 地上的血點：從後門往店裡，越來越疏；四個號碼牌
    k.at(207, 0, 14, 0, () => F.floormark36(k, { kind: "mist", w: 80, d: 28 })); [[236, 9, 1], [216, 6, 2], [192, 18, 3], [172, 25, 4]].forEach(([x, z, i]) => k.at(x, 0, z, 0, () => F.marker(k, { n: i }))); k.mark("o36_mist", 208, 3, 15);
    // 釣竿架的木框上的洞；看過以後，一條紅線從後門拉過來
    k.at(66.4, 42, 3.4, 0, () => F.hole36(k, {})); k.mark("o36_hole", 68, 41, 7); { const g = k.part(0, 0, 0, () => k.hang(() => { k.use("plain"); k.rod([66.6, 42.2, 4], [247, 42.2, 14], .3, "=#ff4238", { mat: "glow", seg: 7 }); }), { cast: false }); k.tick(() => { g.visible = !!got("o36_hole"); }); }
    return { ...L36, stand: { cctv36_back: [104, 114], o36_register: [150, 116], o36_pry: [138, 114], o36_key: [175, 98], o36_manual: [126, 114], doc36_book: [112, 114], o36_cal: [130, 74], d36_radio: [84, 76], d36_rods: [36, 82], o36_hole: [70, 78], o36_mist: [206, 88], d36_bait: [196, 122], d36_stairs: [18, 84] }, poses: C ? [] : [{ at: [104, 114], act: "type", x: 108, z: 54, as: "reach", head: 200 }, { at: [180, 66], x: 180, z: 12, head: 8 }] };
  });

  /* ---------- 警察局：一樓值班台（半夜只開一半的燈）、三樓的刑大辦公室 ---------- */
  room("police", "lobby", (k, ph) => { const n = !ph, C = k.o.clip; const RM = PD.lobby(k, ph, { night: n, chain: 0, lift: "office", note: 0, chair: 74, bench: C ? 0 : [34, 66, 3], plants: C ? [188] : undefined, ids: { board: 0, clock: "d36_clock1", cam: 0, sign: "d36_stairs1" },
      board: q => { pinned(q, 28, 21.6, 22, 28.6, ART2D.wanted35, -.8, 3.3); pinned(q, 46.6, 26, 15, 20.6, ART2D.reopen36, 1.6, 3.2); q.mark("d36_wanted", 34, 44, 4); },
      desk: (q, Y) => { if (!C) q.at(76, Y, 27, 14, () => F.monitor(q, { w: 27, h: 17, draw: ART2D.call36 })); q.mark("doc36_110", 78, 34, 36); if (!C) q.at(73, Y, 38.4, 8, () => F.keyboard(q, {}), .8);
        q.put("ledger", 114, 33, { y: Y, w: 29, d: 17, c: "#2f5f8a", l: ART2D.outlog36, r: (g, w, h) => { R(g, 0, 0, w, h, "#fbf7ea"); for (let i = 0; i < 7; i++) R(g, w * .07, h * (.2 + i * .115), w * .86, h * .008, "#c9d3de"); T(g, "外出登記簿", w / 2, h * .1, h * .09, "#2f5f8a", { b: 800 }); } }); q.mark("doc36_out", 114, 26, 36); q.put("pen", 132, 37, { y: Y, ry: 24, c: "blue" }); q.put("phone", 147, 31, { y: Y, c: "#2f3a52" }); q.at(97, Y, 30, 0, () => F.cup(q, { c: "#8fb8d8", fill: "#8a5a2a" })); q.put("deskplate", 162, 38, { y: Y, w: 13, t: "值班" }); },
      stand: { doc36_110: [96, 116], doc36_out: [118, 116], d36_wanted: [56, 82], d36_clock1: [150, 114], d36_stairs1: [218, 122] },
      poses: C ? [] : [{ at: [62, 70], x: 22, z: 34, head: 30 }, { at: [116, 66], x: 100, z: 11, up: 7, head: 8 }, { at: [96, 116], act: "type", x: 96, z: 57, as: "reach", head: 196 }] });
    if (C) CG3.pd34.gate(k); else k.put("cam", 9, 1, { y: 47, turn: 38, s: .95 }); return RM; });

  /* 三樓的刑大辦公室：公布欄換成二組的白板；右邊的桌上一台傳真機、中間的桌上放著隊長的手錶
     最後推理（COURT36）：中間的椅子拿掉，隊長坐在自己的桌子後面，你站在對面 */
  const COURT36 = o => !o.walk && !o.clip && !!o.fax && !o.title;
  const FAXED = o => o.fax ?? got("e36_tel");
  const SEATS36 = { zhou: { x: 190, z: 58, head: -40, turn: 12 }, wu: { x: 100, z: 57, head: 36, as: "write" }, _you: { x: 138, z: 71, head: 54, turn: 30 }, li: { x: 246, z: 46, head: -34, as: "write" } };
  if (EP36.court && EP36.court.opt) EP36.court.opt.hh = 12;
  room("police", "office", (k, ph) => {
    const CO = COURT36(k.o), back = CG3.desk(k, 1, { meet: false, tidy: 1, white: ART2D.board36, view: ART2D.carpark34("rain"), seats: CO ? [[128, 58, 200], [238, 60, 150]] : [[128, 59, 204], [196, 60, 160]],
      tables: q => { q.at(222, Y1, 31, -6, () => F.fax(q, { c: "#d9dbd6" })); const page = q.part(0, 0, 0, () => { q.at(217, Y1, 42, 8, () => sheet(q, 0, .2, 0, 0, 12, 15.4, ART2D.tel36)); }); q.tick((t, o) => { page.visible = !!FAXED(o); }); q.mark("doc36_tel", 218, Y1 + 8, 40); q.at(163, Y1, 41, 14, () => F.mechwatch36(q, { s: 1.5 })); q.mark("d36_watch", 163, Y1 + 6, 41); q.put("folder", 138, 28.6, { y: Y1, c: "#e8c98a", ry: 8 }).put("cup", 172, 31, { y: Y1, c: "#5a7a90", fill: "#7a4a26" }).put("paper", 208, 27, { y: Y1, n: 3, ry: -8 }); } });
    k.mark("d36_board", 159, 47, 5); k.mark("d36_window", 85, 40, 2);
    k.tall(() => { k.put("acIn", 84, 0, { y: 66, w: 38 }); });
    return { ...back, view: 252, stand: { doc36_tel: [230, 118], d36_watch: [160, 122], d36_board: [160, 78], d36_window: [96, 104] }, poses: [{ at: [264, 92], x: 262, z: 27, head: -18 }],
      dress: (p, o) => { const s = COURT36(o) && SEATS36[p.id]; if (!s) return null; const { z, as, ...at } = s; return { ...at, y: 62 + z, talking: p.act === "talk", ...(as && !["talk", "cry", "point"].includes(p.act) ? { act: as } : {}) }; },
      shot: (ppl, o) => COURT36(o) ? { x: 168, y: 62 + 44, w: 212, pitch: 15, up: 25 } : null };
  }, o => (COURT36(o) ? "c" : "") + (got("e36_tel") ? "t" : ""));

  /* ---------- 鑑識中心：推車上是昨天晚上帶回來的東西，釣竿裝在長長的證物袋裡，立在牆邊 ---------- */
  const TWIN36 = (g, w, h) => { grad(g, 0, 0, w, h, ["#101c2c", "#0c1622"]); [0, 1].forEach(i => { const x0 = w * (.05 + i * .47), W = w * .43; g.save(); g.beginPath(); g.rect(x0, h * .16, W, h * .66); g.clip(); grad(g, x0, h * .16, W, h * .66, ["#d9a765", "#8f6230"]); for (let j = 0; j < 15; j++) R(g, x0, h * (.18 + j * .043 + (i ? .008 : 0)), W, h * (j % 3 ? .009 : .018), j % 2 ? "rgba(70,40,14,.55)" : "rgba(255,228,170,.5)"); g.restore(); }); R(g, w * .492, h * .12, w * .016, h * .74, "#ffd36a"); T(g, "六條・右旋", w / 2, h * .92, h * .1, "#9fd4ff", { b: 800 }); T(g, "試射", w * .26, h * .085, h * .09, "#a9c4dc", { b: 800 }); T(g, "現場", w * .74, h * .085, h * .09, "#a9c4dc", { b: 800 }); };
  room("lab", "bench", (k, ph) => {
    const RM = CG3.lab(k, ph, { screens: [LINES("#17324a", [["港濱路", 1.2, "#ffd36a"], ["現場照片", 1, "#dff0fb"], ["整理中", .9, "#8fc8e8"]]), TWIN36, ART2D.match36], seat: [214, 43, 196],
      bench: q => { q.at(46, 18, 31, 6, () => F.compscope(q, {}), .92); q.at(66, 18, 28, -4, () => F.drawerset36(q, {})); q.mark("d36_scope", 46, 41, 36); q.at(88, 18, 37.4, -6, () => F.clipboard(q, { w: 14, d: 16, draw: ART2D.sketch36 })); q.mark("doc36_sketch", 88, 25, 38); q.put("pens", 103, 27, { y: 18 }); } });
    // 推車：上層左邊是口袋裡的東西，右邊是手機
    k.at(137, 0, 45, 0, () => F.cart(k, { w: 40, d: 20, h: 21, f: (q, i) => { if (i) { q.at(-8.4, 0, 0, 0, () => F.pockettray36(q, { blob: 0 })); q.at(11.6, 0, .6, -5, () => F.phonebag36(q, {}), 1.1); } else q.put("carton", -7, 0, { w: 15, d: 12, h: 8, y: .01, c: "#d8b184", tag: 1 }).put("gloves", 11, 0, { y: 0, s: .8 }); } }));
    k.at(168.5, 1.6, 2.6, 0, () => F.rodbag36(k, { h: 52 }));
    k.mark("o36_pocket", 128, 30, 46); k.mark("doc36_phone", 149.4, 30, 46); k.mark("o36_rod", 168.5, 33, 7); k.mark("d36_screen", 240, 31, 18);
    return { ...RM, stand: { d36_scope: [50, 114], doc36_sketch: [86, 114], o36_pocket: [126, 128], doc36_phone: [150, 128], o36_rod: [168, 80], d36_screen: [248, 100] }, poses: [{ at: [198, 96], x: 183, z: 40, head: -40, act: "write" }, { at: [248, 100], act: "type", as: "look" }] };
  });

  /* ---------- 法醫中心：衣服摺好放在推車上，老錢的收音機沒有開 ---------- */
  const FILM36 = i => (g, w, h) => { CG3.skull(i)(g, w, h); if (i) { g.setLineDash([w * .05, w * .035]); L(g, [[w * .06, h * .36], [w * .94, h * .36]], "#ff8a7a", w * .014); g.setLineDash([]); } else { O(g, w * .5, h * .3, w * .045, "#0a1018"); g.strokeStyle = "#ff8a7a"; g.lineWidth = w * .016; g.beginPath(); g.arc(w * .5, h * .3, w * .085, 0, 6.3); g.stroke(); } };
  room("morgue", "table", (k, ph) => {
    const RM = CG3.morgue(k, ph, { px: 158, films: [FILM36(0), FILM36(1)], tray: q => F.clothpile36(q, { blob: 0 }),
      desk: q => { q.at(57, Y1, 62.6, 5, () => F.clipboard(q, { w: 15, d: 18, draw: ART2D.autopsy36 })); q.put("cup", 74, 55.4, { y: Y1, c: "#7fb0a6", fill: "#8a5a2a" }).put("folder", 88, 62, { y: Y1, c: "#c0473a", ry: 7 }).put("pens", 106, 56, { y: Y1 }); q.mark("doc36_autopsy", 57, Y1 + 8, 63); },
      props: q => { q.use("wood"); q.box(182, 27.4, 4.4, 21, 1.6, 8.6, "=#8a6442", { r: .4 }); S2.forEach(s => q.box(182 + s * 7.6, 23.4, 3, 1.4, 4.2, 5, "=#6f4e34", { r: .3, seg: 1 })); q.at(182, 29, 4.6, 0, () => F.woodradio(q, { off: 1 }), .98); } });
    k.mark("o36_clothes", 195, 30, 28); k.mark("d36_radio2", 182, 45, 6); k.mark("d36_sheet", 112, 33, 24);
    return { ...RM, stand: { doc36_autopsy: [40, 146], o36_clothes: [198, 110], d36_radio2: [186, 110], d36_sheet: [124, 108] }, poses: [{ at: [150, 104], x: 156, z: 42, head: -34, act: "write" }] };
  });

  /* ---------- 榮順漁具批發：鐵架、一捆一捆的釣竿、辦公桌、藍色的行李箱；右邊是上貨的鐵捲門 ---------- */
  room("whole", "store", (k, ph) => {
    const FR = { toy: "=#7d8a92", paper: "=#89959b", comic: "=#8494a4", _: "=#626e76" };
    k.room({ h: 58, wall: { c: C3("#f1e7d0", "#efe6d2", "#dfd6c2", "#eee6d4"), base: FR, crown: "#cfc6b2", dado: { h: 13, c: C3("#a9bcc4", "#adbdc3", "#92a3ab", "#a6b8c6"), kind: "paint" } }, floor: { kind: "quarry", c: C3("#b4b3ab", "#b9b7ae", "#9b9b95", "#b0b1b0"), c2: C3("#aaa9a1", "#b0aea6", "#92928c", "#a7a8a8"), size: 40, vary: .05 }, lip: FR, gap: [[122, 166]],
      win: [{ x: 171, y: 18, w: 40, h: 28, view: SKY3.win(ph ? "day" : "night", "city"), frame: FR, nx: 2, ny: 1, bars: 1 }] });
    // 鐵架上三層紙箱，最下面三箱寫著「林記」；旁邊是一捆一捆的釣竿，一條木頭橫桿擋著
    k.at(38, 0, 10, 0, () => F.stockrack36(k, {})); k.at(78, 0, 5.4, 0, () => F.rodbundle36(k, { seed: 3 })); k.at(87, 0, 5.4, 0, () => F.rodbundle36(k, { seed: 9 })); k.at(96, 0, 5.4, 0, () => F.rodbundle36(k, { seed: 5 })); k.use("wood"); k.box(87, 31, 10.4, 30, 2.6, 1.4, "=#9a7448", { r: .4 }); S2.forEach(s => k.box(87 + s * 14.4, 31, 5.4, 1.4, 2.6, 10.6, "=#8a6640", { r: .3, seg: 1 }));
    k.put("poster", 114, 1.2, { y: 24, w: 17, h: 24, draw: ART2D.coldmonth36 });
    // 辦公桌：電腦、電話、票根、紅色的資料夾；椅子在桌子的後面
    k.put("desk", 137, 26, { w: 72, d: 23, h: Y1, c: { toy: "=#c39a68", paper: "=#c5a172", comic: "=#c49c6c", _: "=#a07c50" }, l: "drawers", r: "side" }); k.put("office", 137, 7.4, { c: "#33363e", c2: "#4a4f5a", ry: 0 });
    k.put("monitor", 111, 22, { y: Y1, w: 17, h: 12, ry: 16, draw: LINES("#17324a", [["庫存", 1.3, "#ffd36a"], ["釣竿 41 捆", 1, "#dff0fb"], ["釣線 126 箱", 1, "#dff0fb"], ["鉛錘 88 箱", 1, "#dff0fb"]]) }).put("keyboard", 113, 32, { y: Y1, s: .9 });
    k.at(131, Y1, 27, 8, () => F.phone(k, { c: "#2c3038" })); k.at(149, Y1, 28.6, 0, () => { sheet(k, -3.6, .1, -2.4, 9, 9.4, 5, ART2D.hsr36(0)); sheet(k, 2.6, .24, .6, -7, 9.4, 5, ART2D.hsr36(1)); sheet(k, -4.4, .36, 4.4, 5, 5.6, 8, ART2D.slip36); });
    k.at(164, Y1, 27, -5, () => F.unpaidfile36(k, {}), .92);
    k.at(186, 0, 33, -12, () => { F.suitcase(k, { c: "#2f62b8", h: 21 }); k.at(3.6, 27.4, -1.4, 0, () => F.casetag36(k, { t: "27" })); }, 1.12);
    // 右邊：上貨的鐵捲門（關著）、棧板、推車、磅秤、電風扇、牆上的釣具海報
    k.at(243, 0, 1.4, 0, () => F.shutter(k, { w: 62, h: 44, down: 1, c: "#b9c2c6" })); k.at(262, 0, 21, 0, () => F.palletload(k, { nx: 2, nz: 1, rows: 3, w: 34, d: 20, t: "浮標", c: "#d9b486" })); k.at(228, 0, 17, -14, () => F.dolly(k, {})); k.put("carton", 228, 17, { y: 4.6, w: 18, d: 13, h: 9, c: "#d3a876", tag: 1 });
    k.put("extinguisher", 206, 5, {}); k.zone("R", () => { k.put("fan", 60, 10, { c: "sky" }); k.put("wallClock", 34, 1.2, { y: 42, r: 5.4, c: FR }); }); k.at(24, 0, 66, 8, () => F.floorscale(k, {}));
    ceil(k, 84, 52, .7, "#fff6e2"); ceil(k, 206, 52, .7, "#fff6e2"); k.tall(() => { k.put("acIn", 120, 0, { y: 64, w: 36 }); });
    k.mark("d36_boxes", 32, 25, 20); k.mark("d36_bundle", 87, 38, 13); k.mark("o36_call", 131, Y1 + 9, 29); k.mark("doc36_hsr", 148, Y1 + 8, 31); k.mark("doc36_inv", 165, Y1 + 9, 28); k.mark("d36_case", 186, 34, 34);
    return { ...SKY3.inside(ph ? "day" : "cloudy"), view: 252, stand: { d36_boxes: [36, 84], d36_bundle: [90, 84], o36_call: [126, 106], doc36_hsr: [146, 106], doc36_inv: [164, 108], d36_case: [186, 114] }, poses: [{ at: [206, 96], x: 211, z: 34, head: -30 }, { at: [126, 106], act: "type", as: "phone" }] };
  });

  /* ---------- 你家樓下：五層的舊公寓（第 36、37、38、40 集都是這一棟） ---------- */
  /* q：n＝晚上、sky、C＝片段或過場（樓上、馬路都畫出來）、wet＝地是濕的、home＝四樓左邊數來第二扇窗（"dark"｜"lit"｜"half"｜"open"）、
     to＝大門通往哪裡、door＝大門的設定、board(g,w,h)＝公布欄裡的紙、shut＝停車場的鐵捲門放下來多少、inside(k)＝停車場裡面的東西、win(k)＝管理室窗戶上再加的東西、lampk、more(k) */
  const HWIN = (k, x, y, mode, n, i) => { const w = 19, h = 25; k.use("metal"); k.box(x, y - 1, .6, w + 3, h + 2, 1.4, "=#8b9298", { r: .4, seg: 1 }); k.pic(x, y, 1.42, w, h, (g, a, b) => {
      if (mode === "lit"){ grad(g, 0, 0, a, b, ["#ffe3a4", "#f2b878"]); [0, .78].forEach(u => { R(g, a * u, 0, a * .22, b, "#d98f5e"); for (let j = 0; j < 3; j++) R(g, a * (u + .02 + j * .07), 0, a * .02, b, "#b9713f"); }); if (i % 2) O(g, a * .5, b * .2, a * .09, "#fffbe6"); }
      else if (n){ grad(g, 0, 0, a, b, ["#151d36", "#25304f"]); P(g, [[a * .12, b], [a * .36, 0], [a * .48, 0], [a * .24, b]], "rgba(255,255,255,.09)"); if (i % 3 === 0) R(g, 0, 0, a * .3, b, "rgba(210,196,170,.16)"); }
      else { grad(g, 0, 0, a, b, ["#6d8ba2", "#a9c4d4"]); P(g, [[a * .14, b], [a * .4, 0], [a * .54, 0], [a * .28, b]], "rgba(255,255,255,.28)"); if (mode === "half" || (mode !== "open" && i % 3 === 0)){ R(g, 0, 0, a * (mode === "half" ? .5 : .34), b, mode === "half" ? "#ece2cb" : ["#e2d3b8", "#cfdce0", "#e4c9b6"][i % 3]); for (let j = 0; j < 3; j++) R(g, a * (.04 + j * (mode === "half" ? .16 : .1)), 0, a * .02, b, "rgba(120,100,74,.35)"); } }
      R(g, a * .486, 0, a * .028, b, "#8b9298"); }, { lit: mode === "lit" ? 1 : 0, k: 6 }); k.use("stone"); k.box(x, y - 2.6, 1.9, w + 5, 1.7, 3.6, "=#d3ccbd", { r: .4, seg: 1 }); };
  const BLOCK = CG3.block36 = (k, q) => {
    const { n = 0, C = 0, wet = 1 } = q, sky = q.sky || (n ? "night" : "cloudy"), a = C ? -420 : -80, b = C ? 700 : 400, front = C ? 340 : 190, WL = { ...C3("#e3d3b6", "#e0d2b8", "#c6b596", "#e8dcc2"), block: "=#cdbf9f" }, LOW = { ...C3("#c9b594", "#c9b799", "#ab9877", "#cfc0a2"), block: "=#b3a483" }, NB = C3("#b9a99a", "#bcae9f", "#988777", "#c6b4a4"), NC = C3("#bfd0c8", "#c3d1ca", "#9fb1a8", "#c4d6cf"), IRON = "=#8b9298", home = q.home || (n ? "dark" : "half"), LITW = ["0,0", "3,0", "6,1", "2,1", "5,2", "7,2", "1,3", "4,3"];
    if (C) around(k, sky, "city", 130, -110, 620); else k.outdoor({ h: 62, z0: -30, far: q.strip === 0 ? (...p) => SKY3.far(sky, "city")(...p) : SKY3.far(sky, "city"), fz: -80, fy: -46, fh: 170, out: 140 });
    k.floor({ kind: "paving", c: C3("#cdc3b4", "#cfc6b8", "#aea496", "#d6cbb6"), size: 20, x0: a, x1: b, z0: -3, z1: 23, slab: 0 }); k.use("stone"); k.box((a + b) / 2, -1.2, 23.4, b - a, 1.5, 2.6, "=#d9d3c6", { r: .4, seg: 1 }); k.floor({ kind: "asphalt", c: AS, x0: a, x1: b, z0: 24, z1: front, y: -1.2, slab: 0 }); if (C) k.floor({ kind: "paving", c: C3("#cdc3b4", "#cfc6b8", "#aea496", "#d6cbb6"), size: 20, x0: a, x1: b, z0: 118, z1: front, slab: 0 });
    k.use("noline"); for (let x = a + 10; x < b; x += 30) k.box(x, -1.17, 70, 15, .12, 1.8, "=#ece8dc", { r: 0, seg: 1 });
    // 一樓：公布欄、大門、門牌、管理室的小窗、停車場的入口
    k.wallRun({ a: 20, b: 240, h: 62, c: LOW, pat: "tile", base: "#7f7466", crown: "#d9ceb8", open: [[80, 106, 0, 45], [118, 142, 22, 42], [178, 216, 0, 46]] });
    k.doorway(80, 106, 45, { kind: "glass", c: "=#8d979f", frame: "=#6f7880", beyond: n ? "#ffe2a4" : "#cdbf9f", deep: 14, view: (g, w, h) => { grad(g, 0, 0, w, h, n ? ["#ffe9b8", "#eebf7c"] : ["#d8ccb0", "#b5a27f"]); R(g, 0, h * .9, w, h * .1, "#9a8262"); R(g, w * .1, h * .34, w * .36, h * .3, "#9fb0bc"); for (let i = 0; i < 9; i++) R(g, w * (.12 + i % 3 * .115), h * (.36 + (i / 3 | 0) * .09), w * .095, h * .07, "#c9d5dc"); for (let i = 0; i < 6; i++) R(g, w * (.56 + i * .066), h * (.84 - i * .09), w * .44, h * .09, i % 2 ? "#b79a72" : "#c8ac82"); }, ...(q.door || {}) }, q.to || "office");
    k.use("concrete"); k.box(93, 47.4, 9, 40, 3, 20, "=#cfc6b4", { r: .5 }); if (n) k.light(93, 41, 14, { c: "#ffe0a6", gc: "#ffd79a", k: .46, s: 46, a: .24 }); k.use("plain"); k.box(93, 45.6, 9, 9, 1.8, 6, n ? "#fff6dc" : "#f2efe4", { r: .6, seg: 2, mat: n ? "glow" : "plain" });
    k.at(65, 19, 0, 0, () => { k.use("wood"); k.box(0, 0, 1.4, 24, 26, 2.8, "=#7a5638", { r: .5 }); k.pic(0, 1.8, 2.9, 20.4, 22.4, q.board || ((g, w, h) => { R(g, 0, 0, w, h, "#d8c8a4"); [[.06, .08, .4, .36, "#fffdf2"], [.52, .06, .42, .3, "#fdf0b8"], [.08, .54, .4, .32, "#e8f2f8"], [.54, .42, .38, .48, "#fffdf2"]].forEach(([x, y, u, v, c], i) => { R(g, w * x, h * y, w * u, h * v, c); R(g, w * (x + .04), h * (y + .05), w * (u - .08), h * .05, ["#c8402f", "#3f6a9a", "#3f8a5a", "#c8402f"][i]); for (let j = 0; j < 4; j++) R(g, w * (x + .04), h * (y + .14 + j * .055), w * (u - .08 - j % 2 * .08), h * .018, "#8f98a4"); O(g, w * (x + u / 2), h * (y + .015), w * .02, "#d83a2f"); }); }), { k: 16 }); k.use("glass"); k.box(0, 1.4, 3.6, 21.2, 23.2, .4, "glass", { r: .2, seg: 1, mat: "glass" }); k.use("metal"); k.box(9.4, 11, 4.2, 1.8, 2.6, 1, "gold", { r: .3, seg: 1 }); });
    k.at(112.4, 33, 0, 0, () => { k.use("plain"); k.tilt(0, 0, .9, 0, 0, -3, () => { k.box(0, 0, 0, 9.6, 6.6, .8, "=#2f5fae", { r: .5, seg: 1 }); k.pic(0, .3, .46, 9, 6, (g, w, h) => { R(g, 0, 0, w, h, "#2f5fae"); T(g, "澄東路112巷", w / 2, h * .27, w * .165, "#ffffff", { b: 800 }); T(g, "6 號", w / 2, h * .68, h * .5, "#ffffff", { b: 900 }); }, { k: 30 }); }); });
    k.window3({ x: 130, y: 22, w: 24, h: 20, view: (g, w, h) => { grad(g, 0, 0, w, h, n ? ["#f4f5c4", "#c9d39a"] : ["#c9d6cf", "#a4b6ae"]); R(g, w * .06, h * .16, w * .3, h * .34, "#7a8c7a"); for (let i = 0; i < 6; i++) O(g, w * (.12 + i % 3 * .09), h * (.25 + (i / 3 | 0) * .14), w * .02, "#e8c84a"); R(g, w * .5, h * .5, w * .4, h * .05, "#8a6a48"); R(g, w * .62, h * .28, w * .18, h * .22, "#4a4036"); R(g, w * .64, h * .31, w * .09, h * .14, "#e8d8a4"); }, frame: IRON, nx: 2, ny: 1 });
    k.pic(122.6, 27.6, 1.9, 9.4, 9, (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "管理員", w / 2, h * .2, h * .2, "#c0392b", { b: 900 }); T(g, "07:00–19:00", w / 2, h * .46, w * .15, "#2b3350", { b: 800 }); T(g, "夜間保全巡邏", w / 2, h * .74, w * .14, "#59657c", { b: 700 }); }, { k: 26 }); if (q.win) q.win(k);
    // 停車場：往裡面的坡道，牆上一個「P」；鐵捲門平常是捲上去的
    k.use("wall"); k.box(197, -1, -46, 44, C ? 48 : 22, 1.4, n ? "=#4c5264" : "=#7f8388", { r: .1, seg: 1 }); [177, 217].forEach(x => { if (C) k.box(x, -1, -24, 1.6, 48, 44, n ? "=#5a6074" : "=#94979a", { r: .1, seg: 1 }); else { k.S.push(x + .8, 0, 0, -90); k.plate(0, 0, 0, [[-46, -1], [-2, -1], [-2, 47], [-46, 22]], 1.6, n ? "=#5a6074" : "=#94979a", { bev: 0 }); k.S.pop(); } }); k.floor({ kind: "asphalt", c: n ? "=#4d5366" : "=#75787c", x0: 178, x1: 216, z0: -46, z1: 1, slab: 0 }); k.use("concrete"); [177, 217].forEach(x => k.box(x, 0, 1, 3, 47, 4, "=#b9ae9b", { r: .4, seg: 1 })); k.box(197, 45.6, 1, 43, 3, 4.4, "=#b9ae9b", { r: .4, seg: 1 }); if (q.shut) k.at(197, 0, -3, 0, () => F.shutter(k, { w: 37, h: 45, down: q.shut, c: "#8f979e" })); if (q.inside) q.inside(k);
    k.at(197, 50, 1, 0, () => { k.use("plain"); k.box(0, 0, 0, 34, 9, 2, "=#2f5fae", { r: .8 }); k.pic(0, .4, 1.1, 33, 8.2, (g, w, h) => { R(g, 0, 0, w, h, "#2f5fae"); T(g, "P", w * .12, h * .54, h * .94, "#ffffff", { b: 900 }); T(g, "社區停車場", w * .6, h * .54, h * .58, "#ffffff", { b: 800 }); }, { lit: n ? .5 : 0, k: 18 }); }); k.at(173, 48.6, 1, 0, () => F.cam(k, { c: "#e6e9ee", turn: 24 }));
    // 牆邊：雨水管、冷氣、住戶種的花、一台腳踏車
    k.at(158, 0, 1.6, 0, () => F.drainpipe(k, { h: 60, c: "=#a49a86" })); [[33, "bloom"], [42, "fern"]].forEach(([x, f], i) => k.put("plant", x, 9 + i, { kind: f, size: .8, pot: i ? "#8a5a3c" : "#5f87a4" })); k.put("plant", 150, 8, { kind: "leaf", size: .9, pot: "#a8543c" }); k.at(231, 0, 10, 0, () => { k.use("metal"); k.box(0, 0, 0, 14, 30, 7, "=#7f8a8f", { r: .6 }); k.box(0, 4, 3.7, 11, 22, .5, "=#8f9aa0", { r: .3, seg: 1 }); k.pic(0, 17, 4.1, 6, 6, (g, w, h) => { g.clearRect(0, 0, w, h); P(g, [[w * .5, 0], [w, h], [0, h]], "#f6c21c"); T(g, "電", w / 2, h * .7, h * .5, "#2b2f3a", { b: 900 }); }, { cut: 1, k: 20 }); });
    // 隔壁：左邊是關著的店面，右邊是另一棟
    k.wallRun({ a, b: 14, h: 58, c: NB, mat: "concrete", base: "#71675c", crown: "#cbbfb0", open: [[-64, -14, 0, 44]] }); k.at(-39, 0, 1, 0, () => F.shutter(k, { w: 50, h: 44, down: 1, c: "#97a0a4" })); k.wallRun({ a: 247, b, h: 60, c: NC, pat: "tile", base: "#76817b", crown: "#dfe8e2", open: [[268, 292, 0, 44]] }); k.doorway(268, 292, 44, { kind: "panel", c: "=#7a4a3c", frame: "=#5a4038", deep: 3 }, ""); [[318, 20], [354, 20]].forEach(([x, y]) => HWIN(k, x, y, n && x < 330 ? "lit" : "", n, x));
    k.use("concrete"); k.box(17, 0, -9, 6, 56, 2, "=#5b554c", { r: 0, seg: 1 }); k.box(243.6, 0, -9, 7, 58, 2, "=#5b615c", { r: 0, seg: 1 });
    // 樓上：五樓在最上面；四樓、左邊數來第二扇窗是你家
    k.tall(() => { k.at(0, 61.8, 0, 0, () => k.wallRun({ a: 20, b: 240, h: 200, c: WL, pat: "tile", base: 0, crown: "#c9bda6" })); [0, 1, 2, 3].forEach(f => { const y = 62 + (3 - f) * 50; k.use("concrete"); k.box(130, y - 1, .8, 221, 3, 2.4, "=#cfc3ac", { r: .3, seg: 1 }); for (let w = 0; w < 8; w++){ const x = 37 + w * 26, me = f === 1 && w === 1, lit = n && LITW.includes(w + "," + f); HWIN(k, x, y + 13, me ? home : lit ? "lit" : "", n, f * 3 + w); if (!me && (f * 2 + w) % 4 === 1) k.at(x, y + 1.6, 4.6, 0, () => F.acOut(k, { c: "#e2e6e8" }), .62); else if ((f + w) % 5 === 2 && !me){ k.use("metal"); [0, 5, 10, 15].forEach(e => k.rod([x - 10, y + 12 + e, 5.4], [x + 10, y + 12 + e, 5.4], .4, IRON)); [-10, -5, 0, 5, 10].forEach(e => k.rod([x + e, y + 11, 5.4], [x + e, y + 28, 5.4], .4, IRON)); } } }); [158, 24].forEach(x => { k.use("plain"); k.rod([x, 62, 2.4], [x, 260, 2.4], 1.1, "=#a49a86"); }); k.at(72, 262, -26, 0, () => F.watertank(k, { r: 14, h: 24, leg: 8 })); k.at(196, 262, -30, 0, () => F.watertank(k, { r: 12, h: 20, leg: 8 }));
      k.at(0, 57.8, 0, 0, () => k.wallRun({ a, b: 14, h: 104, c: NB, mat: "concrete", base: 0, crown: "#cbbfb0" })); [-54, -14].forEach((x, i) => [70, 120].forEach((y, j) => HWIN(k, x, y, n && i === j ? "lit" : "", n, i + j * 2 + 1))); k.at(0, 59.8, 0, 0, () => k.wallRun({ a: 247, b, h: 152, c: NC, pat: "tile", base: 0, crown: "#dfe8e2" })); [270, 306, 342].forEach((x, i) => [72, 122, 172].forEach((y, j) => HWIN(k, x, y, n && (i * 2 + j) % 4 === 1 ? "lit" : "", n, i + j))); });
    k.at(252, 0, 14, 180, () => F.streetLamp(k, { h: 74, light: n ? 0 : { k: 0, a: 0 } })); if (n) k.light(238, 66, 34, { c: "#ffe2ae", gc: "#ffd9a0", k: q.lampk ?? .26, s: 38, a: .14 });
    if (wet) [[46, 44, 34, 9], [150, 92, 44, 11], [262, 52, 32, 9], [96, 78, 26, 7]].concat(C ? [[-60, 58, 40, 10], [340, 84, 44, 11]] : []).forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, y: -1.18, mat: "gloss", c: WETC(n) }));
    if (q.more) q.more(k); return n ? NIGHT36 : { night: () => false, dayL: SKY3.light(sky).dayL }; };

  /* 收工：深夜，車停在路邊沒有熄火；最後一句，車開走了，從後面抬頭看那一扇窗 */
  { const ALONE = o => o.line === 6;
    STAGE3.stage("myBlock", (k, o) => {
      const RM = BLOCK(k, { n: 1, C: 1, home: "dark", more: () => { const g = k.part(0, 0, 0, () => { k.at(182, -1.2, 45, 180, () => F.car(k, { kind: "sedan", c: "=#8f949e", W: 28, lamp: 1, plate: 1 })); k.fog({ x0: 220, x1: 236, z0: 42, z1: 50, y: [3, 9], n: 6, w: [7, 13], c: "#c9d2e6", a: 1, v: 3, seed: 4 }); }), beams = [36, 54].map(z => k.beam({ from: [145, 10, z], to: [84, 1, z + (z < 45 ? -4 : 4)], r0: 1.6, r1: 13, c: "#fff2c4", a: .34 })); k.tick((t, q) => { const on = !ALONE(q); g.visible = on; beams.forEach(b => b.a(on ? 1 : 0)); }); } });
      return { ...RM, edge: 1e4, view: 262, fit: 140, absent: (p, q) => ALONE(q) && p.id === "zhou",
        dress: (p, q) => ALONE(q) ? { x: 98, y: 62 + 34, head: 194, turn: 0, nod: -20, act: "idle", up: -1.2 } : { x: p.id === "zhou" ? 116 : 84, y: 62 + (p.id === "zhou" ? 17 : 15), head: p.id === "zhou" ? -52 : 50, turn: 8, talking: p.act === "talk" },
        shot: (ppl, q) => ALONE(q) ? pov(106, 26, 236, 2, -19, 52, 62) : q.line === 0 ? { x: 150, y: 62 + 32, w: 236, pitch: 13, up: 34, yaw: -8 } : { x: 124, y: 62 + 30, w: 178, pitch: 12, up: 30, yaw: -10 } };
    }); }

  /* =========================================================
     片段：後門那一支攝影機（21:00 → 22:40）
     ========================================================= */
  const set36 = NOTE3.setroom("backlot");
  // 一支長長的釣竿：從 a（竿尖）往 b 的方向；get(o, t) → { a:[x,y,z], b:[x,y,z] } 或 null
  const flyrod = (k, len, get, c, thin) => { const g = k.part(0, 0, 0, () => { k.use("plain"); k.rod([0, 0, 0], [0, -(len - 9), 0], thin ? .1 : .22, c || "=#3f8a4e", { r1: thin ? .34 : .62, seg: 8 }); k.rod([0, -(len - 9), 0], [0, -len, 0], 1, "=#2b2f3a", { seg: 10 }); k.use("metal"); [.02, .2, .4, .62].forEach(u => k.ring(0, -(len - 9) * u, thin ? .4 : .7, thin ? .3 : .55, thin ? .08 : .15, "steel", { rx: 90, a: 12, b: 5 })); }, { cast: false }), up = new K.T.Vector3(0, 1, 0), d = new K.T.Vector3(); k.tick((t, o) => { const q = get(o, t); g.visible = !!q; if (!q) return; g.position.set(...q.a); d.set(q.a[0] - q.b[0], q.a[1] - q.b[1], q.a[2] - q.b[2]).normalize(); g.quaternion.setFromUnitVectors(up, d); }); };
  const EYE36 = [111, 47, 23], dirOf = (yaw, pitch, d) => [EYE36[0] - Math.sin(yaw * D) * Math.cos(pitch * D) * d, EYE36[1] - Math.sin(pitch * D) * d, EYE36[2] - Math.cos(yaw * D) * Math.cos(pitch * D) * d];
  // 門關著的時候，門縫透出來的光
  const SLIT = k => { k.use("plain"); k.box(78, .9, 1.9, 25, .7, .5, "=#ffe6a8", { r: .1, seg: 1, mat: "glow" }); k.box(91.3, 1, 1.2, .5, 40, .5, "=#ffe0a0", { r: .1, seg: 1, mat: "glow" }); k.light(78, 7, 7, { c: "#ffdfa8", gc: "#ffd08a", k: .3, s: 34, a: .2 }); };
  const CAMSET = set36("cam", 400, 300, 60, k => ({ ...LOT(k, { n: 1, C: 1, door: 0, lamp: 0, camera: 0, wet: k.o.dry ? 0 : 1, sky: k.o.dry ? "night" : "storm", four: "out", drip: () => !k.o.dry, more: () => { SLIT(k); flyrod(k, 52, o => { if (o.rod === undefined) return null; const u = o.rod; return { a: dirOf(lerp(14, 41, u), lerp(47, 31, u), lerp(24, 18, u)), b: dirOf(-8, 62, 46) }; }, "=#9fb08c", 1); } }), edge: 1e4, block: [] }), o => o.dry ? "d" : "");
  // 被推歪以後拍到的：很近的一面灰色的牆、一條落水管、往下流的雨水
  const WALLSET = set36("wall", 200, 160, 60, k => { k.floor({ kind: "concrete", c: AS, x0: -60, x1: 260, z0: -2, z1: 100, slab: 0 }); k.wallRun({ a: -60, b: 260, h: 130, c: LINB, mat: "concrete", base: "#8a8276", crown: 0 }); k.use("noline"); for (let y = 14; y < 120; y += 15) k.box(100, y, .1, 320, .5, .3, "=#8f9490", { r: 0, seg: 1 }); k.at(115, 0, 0, 0, () => F.drainpipe(k, { h: 128, c: "=#9aa39c" }));
    k.pic(100, 0, .4, 200, 120, cut((g, w, h) => { const r = K.rng(12); for (let i = 0; i < 16; i++){ const x = r() * w, y = r() * h * .5, l = h * (.2 + r() * .4), gd = g.createLinearGradient(0, y, 0, y + l); gd.addColorStop(0, "rgba(70,78,84,0)"); gd.addColorStop(.3, "rgba(70,78,84,.32)"); gd.addColorStop(1, "rgba(70,78,84,0)"); g.fillStyle = gd; g.fillRect(x, y, w * (.006 + r() * .012), l); } }), { cut: 1, k: 6 }); { const r = K.rng(31), g = Array.from({ length: 18 }, () => { const x = 76 + r() * 54, z = 1.4 + r() * 5, v = 70 + r() * 50, e = r() * 90, p = k.part(x, 0, z, () => { k.use("noline"); k.box(0, 0, 0, .24, 4.4, .24, "=#dcebf6", { r: .1, seg: 1 }); }, { cast: false }); return t => { p.position.y = 84 - (t * v + e) % 84; }; }); k.tick(t => g.forEach(f => f(t))); }
    return { ...NIGHT36, edge: 1e4 }; });
  { const V0 = pov(...EYE36, 57, 27, 64, 60), HIT = (u, a) => u < a ? 0 : Math.sin((u - a) * 90) * Math.exp(-(u - a) * 9) * 7, base = { phase: 0, tall: 1 }, wallv = (u, a) => pov(104, 47, 23 + a, 3 + HIT(u, 0) * .3, 5, 60, 60);
    CLIP3.stage("backlot:c36_cam", CLIP3.cuts({
      "21:00:40": () => ({ room: CAMSET, view: V0, opt: { ...base, dry: 1 }, who: {} }),
      "21:20:00": () => ({ room: CAMSET, view: V0, opt: base, who: {} }),
      "22:05:08": q => ({ room: CAMSET, view: V0, opt: { ...base, rod: soft(within(q.k, .12, .9)) }, who: {} }),
      // 頂了一下：畫面晃一下、轉向牆壁
      "22:05:12": q => { const u = q.k, v = soft(within(u, .1, .36)); return v < .7 ? { room: CAMSET, view: pov(...EYE36, lerp(57, 20, v) + HIT(u, .08), lerp(27, -6, v), 64, 60), opt: { ...base, rod: 1 }, who: {} } : { room: WALLSET, view: wallv(u - .26, 0), opt: base, who: {} }; },
      "22:40:00": () => ({ room: WALLSET, view: wallv(9, 0), opt: base, who: {} }) }, {})); }

  /* =========================================================
     真相重現
     ========================================================= */
  // 那個人只有一個黑黑的影子：看不到臉，也看不出穿什麼
  if (W36.shC) W36.shC = { ...W36.shC, back: true, coat: null, d3: { skin: "=#262a34", hair: "=#1c1f28", top: "=#222631", bottom: "=#1d2029", shoes: "=#181b22", coat: null } };
  const CELL = [.63, .54, .34, .41], CASP = .34 / .41 * 16 / 9, BARUP = () => ({ toy: 6.4, block: 6.4 })[E3.style] || 8.4;
  // f(u, q) → { room, view, opt, who, door, flash, zoom:{ room, who, rect, name, view, opt } }（和第 35 集的 scene35 一樣）
  const scene36 = (room, base) => f => q => { const u = q.k, r = f(u, q), opt = { phase: 0, set: "cut", tall: 1, ...base, ...(r.opt || {}) }, rm = r.room || room, who = r.who || {}, z = r.zoom, far = z && z.room; return { room: rm, view: r.view, opt, door: r.door, flash: r.flash, who, split: z ? [{ room: rm, who: Object.keys(who).filter(i => !far || !(z.who || []).includes(i)), rect: [0, 0, 1, 1], view: r.view, opt }, { room: z.room || rm, who: z.who || [], rect: z.rect || CELL, name: z.name || "放大", view: z.view, opt: far ? { phase: 0, set: "cut", tall: 1, ...(z.opt || {}) } : { ...opt, ...(z.opt || {}) } }] : null }; };
  // 兩隻手把一支長竿子往上頂；拿著鐵條往縫裡扳
  CLIP3.ARM.pole36 = { t: .8, get k(){ const [f, b] = { paper: [92, 74], toy: [118, 92], block: [116, 90] }[E3.style] || [104, 78]; return [{ sF: f, eF: 14, sB: b, eB: 26, oF: -8, oB: -8 }, { sF: f + 3, eF: 12, sB: b + 3, eB: 24, oF: -8, oB: -8, bob: -.2 }]; } };
  const LOTSET = set36("lot", 400, 300, 60, k => ({ ...LOT(k, { n: 1, C: 1, door: 0, lampOn: o => !!o.lit, lampk: .34, lampAt: [78, 51, 15], drip: () => true, cam: (t, o) => o.cam ?? -62, scratch: 0, four: (t, o) => o.four || "in", more: () => {
      if (k.o.shut) SLIT(k); if (k.o.side) k.o.side(k); flyrod(k, 53, o => o.pole || null); const g = k.part(0, 0, 0, () => k.at(95.4, .12, 28, 0, () => F.floormark36(k, { kind: "shoes", w: 11, d: 11 }))); k.tick((t, o) => { g.visible = !!o.prints; g.traverse(m => { m.renderOrder = 2; }); }); } }), edge: 1e4, block: [], poses: [] }), o => (o.shut ? "s" : "") + (o.side ? "x" : ""));      // side(k)：從旁邊看的時候，那一頭要再補一張遠景
  const SHOPSET = set36("tackle", 256, 164, 60, k => ({ ...SHOP36(k, { n: 1, spray: 0, wall: k.o.wall ? 1 : 0, pry: k.o.pry ? 1 : 0, tillopen: (t, o) => o.till || 0, way: { to: "lot", deep: 14, view: OUTLOT(1) } }), edge: 1e4, block: [], poses: [], stand: {} }), o => `${o.wall ? 1 : 0}${o.pry ? 1 : 0}`);
  const LANESET = set36("lane", 400, 300, 60, k => { let beam; const RM = LANE(k, { n: 1, C: 1, trace: 0, bike: () => { rig(k, () => F.oldmoto36(k, { lamp: 1, shadow: 0 }), o => o.moto || null); beam = k.beam({ from: [0, 10, 0], to: [40, 2, 0], r0: 1.4, r1: 15, c: "#fff0c0", a: .3 }); } });
    k.tick((t, o) => { const m = o.ride && o.moto; beam.a(m ? 1 : 0); if (m){ const c = Math.cos(m.ry * D), s = -Math.sin(m.ry * D); beam.set([m.x + c * 20, 17, m.z + s * 20], [m.x + c * 78, 1, m.z + s * 78]); } }); return { ...RM, edge: 1e4, block: [], poses: [] }; });
  const PHONE36 = (g, w, h, u) => { const v = Math.min(soft(within(u, .22, .32)), 1 - within(u, .97, 1)); if (v <= 0) return; g.save(); g.globalAlpha = v; const H = h * .56, W0 = H * .56, x = w * .045, y = h * .3 + (1 - v) * h * .05; RR(g, x - 3, y - 3, W0 + 6, H + 6, W0 * .13, "#fffdf6"); RR(g, x, y, W0, H, W0 * .11, "#20242e"); RR(g, x + W0 * .05, y + H * .05, W0 * .9, H * .9, W0 * .07, "#dfeaf4"); R(g, x + W0 * .05, y + H * .12, W0 * .9, H * .15, "#5f7fa6"); T(g, "沒有號碼", x + W0 / 2, y + H * .197, W0 * .15, "#ffffff", { b: 800 }); T(g, "21:50", x + W0 / 2, y + H * .345, W0 * .11, "#7c8ca0", { b: 700 }); RR(g, x + W0 * .11, y + H * .4, W0 * .64, H * .15, W0 * .07, "#ffffff"); T(g, "出來談", x + W0 * .43, y + H * .478, W0 * .17, "#2b3350", { b: 900 }); g.restore(); };
  const OVER36 = (g, w, h, q) => { if (q.beat.t === "21:50") PHONE36(g, w, h, q.k); };
  const shop = scene36(SHOPSET), lot = scene36(LOTSET), lane = scene36(LANESET), TILLCELL = pov(168, 44, 72, 28, 26, 31, 60, CASP), MONCELL = pov(119, 38, 64, 26, 12, 32, 60, CASP), KEYED = (keys, u) => { let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], f = soft(within(u, a[0], b[0])); return a[1].map((v, j) => lerp(v, b[1][j], f)); }, HERE = [95.4, 28];
  const joined = q => q.beat.join === true;
  CLIP3.stage("backlot:c36_tackle", CLIP3.cuts({
    "21:50": shop(u => ({ view: glide(vw(126, 24, 146, 16, 25, -8), vw(118, 22, 112, 15, 27, -10), soft(within(u, .1, .8))), opt: { wall: 0 }, who: { linC: { at: [[131, 15, BARUP() + 1.4]], still: true, head: u > .2 ? 10 : -20, nod: u > .24 ? 12 : 0, pose: u > .18 ? "stand+inspect@phone" : "stand", mood: u > .5 ? "worried" : "plain", look: { coat: null, d3: { coat: null } } } } })),
    // 監視器的那一格變成了一面牆：外套穿好，在日曆上寫字，走向後門
    "22:14": shop(u => { const w = u > .56; return { view: glide(vw(150, 26, 178, 17, 23, 0), vw(178, 22, 156, 19, 24, -14), soft(within(u, .5, .9))), opt: { wall: 1 }, door: soft(within(u, .84, 1)), who: { linC: w ? { at: [[137, 13], [166, 15], [186, 24], [226, 20]], u: within(u, .56, .96), pose: "stand" } : { at: [[137, 11, BARUP() - 2]], still: true, head: 214, pose: "stand+inspect@pen", nod: 4 } }, zoom: { room: SHOPSET, who: [], view: MONCELL, opt: { wall: 1 }, name: "後門那一格", rect: [.03, .54, .34, .41] } }; }),
    // 收銀機：硬扳開；鑰匙就插在旁邊
    "22:18": shop(u => ({ view: glide(vw(146, 40, 118, 18, 23, 30), vw(146, 40, 96, 18, 24, 32), soft(within(u, 0, .8))), opt: { wall: 1, pry: 1, till: soft(within(u, .5, .6)) }, who: { shC: { at: [[136, 60]], still: true, head: 152, pose: u < .62 ? "stand+pry@flathead" : u < .84 ? "stand+reach" : "stand+pocket@cash" } }, zoom: { room: SHOPSET, who: [], view: TILLCELL, opt: { wall: 1, pry: 1, till: soft(within(u, .5, .6)) }, name: "收銀機" } }))
  }, { over: OVER36 }));
  // 攝影機頂過去以後，一直對著牆壁；人站的地方：離門檻一公尺多，沒有再往前
  const PUSH = u => KEYED([[0, [121, 24, 22, 131, -4, 32]], [.2, [115, 40, 18, 127, 14, 29]], [.46, [107, 46, 12, 125, 18, 28]], [.66, [99.6, 47, 8, 123, 18, 28]], [.8, [103, 45, 13, 125, 16, 29]], [1, [117, 34, 19, 129, 8, 31]]], u);
  const LOT36R = CG3.lot36.replay = {
    "22:05": lot(u => { const p = PUSH(u); return { view: glide(vw(110, 18, 126, 13, 26, -14), vw(110, 16, 106, 12, 28, -18), soft(within(u, 0, .7))), opt: { shut: 1, four: u < .04 ? "in" : "out", cam: lerp(-62, -210, soft(within(u, .46, .68))), pole: u < .04 ? null : { a: p.slice(0, 3), b: p.slice(3) } }, who: { shC: { at: [[133, 34]], still: true, head: 226, pose: u < .04 ? "stand+reach" : "stand+pole36" } } }; }),
    "22:15": q => joined(q) ? lot(u => u < .32 ? { view: vw(89, 13, 86, 12, 26, -9), opt: { lit: 1, four: "inv", cam: -210 }, door: 1, flash: [.26], who: { linC: { at: [[78, 5, .9]], still: true, head: 26, pose: "stand" }, shC: { at: [HERE], still: true, head: 218, pose: "stand+aim@gun" } } }
        : { view: glide(vw(94, 27, 62, 40, 3, 8), vw(95, 28, 50, 42, 2, 8), within(u, .32, 1)), opt: { lit: 1, four: "inv", cam: -210, prints: 1 }, door: 1, flash: [.26], who: {} })(q)
      : lot(u => ({ view: glide(vw(92, 16, 124, 14, 25, -6), vw(89, 13, 88, 12, 26, -9), soft(within(u, .1, .8))), opt: { lit: u > .06, four: "inv", cam: -210 }, door: soft(within(u, .04, .24)), who: { linC: u < .14 ? null : { at: [[78, -14, .9], [78, 5, .9]], u: within(u, .14, .36), pose: "stand", mood: "worried" }, shC: { at: [HERE], still: true, head: 218, pose: u > .8 ? "stand+aim@gun" : "stand" } } }))(q)
  };
  CLIP3.stage("backlot:c36_lot", CLIP3.cuts(LOT36R, {}));
  const OUT36 = [[-20, 52], [70, 50], [190, 48], [262, 46], [290, 36], [302, 12], [303, -60], [303, -240]];
  CLIP3.stage("backlot:c36_lane", CLIP3.cuts({
    "22:21": lane(u => ({ view: glide(vw(36, 30, 190, 17, 30, -6), vw(48, 26, 150, 15, 28, -8), soft(within(u, 0, .9))), opt: { moto: { x: 58, y: 0, z: 13, ry: 180 } }, who: { shC: { at: [[-66, 52], [0, 44], [44, 32], [56, 27]], u: within(u, 0, .86), pose: "stand", ...(u > .88 ? { still: true, head: 180 } : {}) } } })),
    "22:22": lane(u => { const v = u * .7, p = CG3.pd34.lob.along(OUT36, v), p2 = CG3.pd34.lob.along(OUT36, Math.min(1, v + .012)), ry = Math.atan2(-(p2[1] - p[1]), p2[0] - p[0]) / D; return { view: pov(70, 62, 196, -40, 13, 46), opt: { ride: 1, moto: { x: p[0], y: 0, z: p[1], ry } }, who: { shC: { at: [[p[0] - Math.cos(ry * D) * 3, p[1] + Math.sin(ry * D) * 3, 9]], still: true, head: 90 + ry, pose: "sit+ride" } } }; })
  }, {}));
})();
