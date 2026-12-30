/* =========================================================
   第 26 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case26_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 休旅車、跑車、拖吊車、外送機車、號誌燈、鑰匙箱、酒櫃、點唱機、公共電話在 style3d/road3.js
   - 林記釣具用第 25 集的 CG3.tackle，急診用第 20 集的 CG3.er
   - 路口（JUNC）、王家的坡道和大門（SLOPE）是房間、行車紀錄器片段、真相動畫共用的
   ========================================================= */
(() => {
  const EP26 = typeof CASES !== "undefined" && CASES.find(c => c.id === "junction");
  if (!EP26 || !EP26.world || !EP26.world.junction || !EP26.world.junction.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, doormat } = NOTE3, room = NOTE3.room("junction"), got = NOTE3.got, asked = id => C26T.has(id);
  const lookOf = id => EP26.suspects.find(q => q.id === id).look, W = EP26.looks;

  /* ---------- 人物 ---------- */
  // 王子傑：很高，灰色帽 T（白天帽子放下來），手腕一支綠色錶面的錶；老劉：矮小，深藍色的司機制服
  LOOK3.tailor(EP26, { zijie: "zip", zijieC: "zip", hoodC: "zip", lin: "open" });
  Object.assign(lookOf("zijie"), { size: 1.06, watch: "=#1fae5c", d3: { hood: null, coat: "=#5b5e6c", top: "=#2f3038", bottom: "=#46527a" } });
  [W.zijieC, W.hoodC].forEach(L => Object.assign(L, { size: 1.06, watch: "=#1fae5c", d3: { hood: "=#5b5e6c", coat: "=#5b5e6c", top: "=#2f3038", bottom: "=#46527a" } }));
  [lookOf("liu"), W.liuC].forEach(L => Object.assign(L, { size: .95, d3: { coat: "=#33405e", bottom: "=#2c3650", uniform: 1 } }));
  lookOf("he").d3 = { neckcam: "=#c8403a" }; lookOf("aqi").d3 = { bandage: 1 };
  [lookOf("su"), W.suC].forEach(L => { L.d3 = { ...L.d3, coat: "=#3c4150", bottom: "=#3c4150" }; });
  // 酒吧的小柯：黑背心、領結；老劉的太太（坐在法院走廊上的那一位）
  Object.assign(lookOf("bartender"), { d3: { vest: "=#33303c", coat: null, tie: null, bow: "=#b0343e", top: "#f6f2ea" } });
  const LIUWIFE = { age: "old", skin: "#d8ac86", hair: "#a39d96", hairStyle: "bun", top: "#e8dccb", coat: "#a987ad", bottom: "#5f5a6c", mood: "sad" };

  /* ---------- 小工具 ---------- */
  const Y1 = 17.5;
  const cut = f => (g, w, h) => { g.clearRect(0, 0, w, h); f(g, w, h); };
  // 分段的大圖：不是走動、不是片段，也沒有人說話；畫面裡另外加的人（姿勢用片段的寫法）
  // 司機的大盤帽：拿在手上（深藍色帽頂、亮亮的黑帽簷、一顆金色的帽徽）
  Object.assign(CLIP3.ITEM, { drivercap26: { way: "up", c: "=#33405e", two: [5.4, .4, 2.6], f(k, c){ const n = 24; k.tilt(0, -1.4, 0, 0, 16, 0, () => { k.use("fabric"); k.turn(0, 0, 0, [[0, 0], [5, 0], [5.1, 2], [6.9, 3.6], [6.5, 4.9], [0, 5.5]], c, { seg: n }); k.use("plain"); k.turn(0, .1, 0, [[5.12, 0], [5.3, 0], [5.3, 1.8], [5.12, 1.8]], "=#20283e", { seg: n }); k.tilt(0, .5, 4.4, 0, 20, 0, () => k.box(0, -.3, 1.2, 8, .7, 3.6, "=#1c2230", { r: .34, mat: "gloss" })); k.use("gold"); k.ball(0, 2.7, 5.9, 1, 1.1, .5, "gold", { a: 12, b: 8 }); }); } } });
  const cast = (o, id) => !o.walk && !o.clip && (o.cast || o.people || []).some(c => c.id === id);      // 過場裡有沒有這個人
  const TITLE = o => !o.walk && !o.clip && !o.cast, actor = (id, x, y, more, pose) => { const L = W[id] || looksFor(id); return { id, L, x, y, dir: "down", face: 1, ...more, ...(pose ? CLIP3.pose(pose, L) : {}) }; };
  // 你正在看某一樣東西的時候慢慢打開；看過以後就一直開著（id）
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const opened = (k, id, act, x, y, d) => { const f = doing(k, act, x, y, d); let v = got(id) ? 1 : 0, last = 0; return t => { const u = f(t); if (got(id)) v += (1 - v) * Math.min(1, Math.max(0, t - last) * 5); last = t; return Math.max(u, v); }; };
  // 漫畫風的左右牆在暗的那一面會變成一片深藍：換淺一點、暖一點的顏色
  const pale = (k, c, low, dado) => k.comic ? { side: { c: "=" + c, dado: { ...dado, c: "=" + low } } } : {};
  // 隨狀態移動的一整組東西；get(o) 回 null＝不見了，不然是 { x, y, z, ry, rx, rz }
  const rig = (k, f, get) => { const g = k.part(0, 0, 0, f); k.tick((t, o) => { const a = get(o, t); g.visible = !!a; if (a){ g.position.set(a.x, a.y || 0, a.z); g.rotation.set((a.rx || 0) * D, (a.ry || 0) * D, (a.rz || 0) * D, "YXZ"); } }); return g; };

  // 地上的一條帶子（輪胎痕）：沿著 pts＝[[x, z]…] 走，w 寬
  const band = (k, pts, w, c, y = .1) => { const V = new K.T.CatmullRomCurve3(pts.map(([x, z]) => K.V(x, 0, z))), a = [], b = []; for (let i = 0; i <= 22; i++){ const p = V.getPointAt(i / 22), t = V.getTangentAt(i / 22); a.push([p.x + t.z * w / 2, -(p.z - t.x * w / 2)]); b.unshift([p.x - t.z * w / 2, -(p.z + t.x * w / 2)]); } k.use("noline"); k.tilt(0, y, 0, 0, -90, 0, () => k.plate(0, 0, 0, a.concat(b), .12, c, { bev: 0, smooth: 0 })); };

  // 片段的鏡頭會左右看：後面、左邊、右邊都要有遠景（hz 約在眼睛的高度）
  const around = (k, kind, land, x = 200, y = -70, h = 480) => { const p = SKY3.far(kind, land); k.pic(x, y, -420, 1900, h, p, { far: true, k: 1 }); k.pic(x - 800, y, 100, 1500, h, p, { far: true, ry: 90, k: 1 }); k.pic(x + 800, y, 100, 1500, h, p, { far: true, ry: -90, k: 1 }); };

  /* =========================================================
     港濱路口：對面一排老騎樓、港濱路、從下面接上來的海港街
     z0、z1＝港濱路的上下兩邊；x0、x1＝海港街的左右兩邊；a、b＝左右畫到哪裡；front＝往前畫到哪裡
     ========================================================= */
  const SHOPIN = (c, n) => (g, w, h) => { grad(g, 0, 0, w, h, n ? ["#ffdf9c", "#e8a860"] : ["#7d6a58", "#54463c"]); for (let i = 0; i < 5; i++){ R(g, w * (.04 + i * .2), h * .2, w * .15, h * .5, sh(c, i % 2 ? -.2 : 0)); R(g, w * (.05 + i * .2), h * .26, w * .13, h * .06, "rgba(255,255,255,.25)"); } R(g, 0, h * .74, w, h * .26, n ? "#b97a48" : "#463a32"); };
  // 兩家店中間的窄走道（x 97～107）：平常的鏡頭看得到一段地板，兩邊的牆照著鏡頭的角度斜斜地切掉；過場、片段才畫整片
  const alleyway = (k, q, n, c1, c2, PV) => { k.floor({ kind: "paving", c: sh(k.c(PV), -.14), size: 17, x0: 96, x1: 108.4, z0: -82, z1: .4, y: 1.6, slab: 0 }); const wall = (x, c) => { k.use("wall"); k.S.push(x + 1, 0, 0, -90); k.plate(0, 0, 0, [[-84, 0], [-1, 0], [-1, 66], [-84, 1.8]], 2, c, { bev: 0 }); k.S.pop(); }; wall(96.6, sh(c1, -.26)); wall(107.8, sh(c2, -.28)); k.tall(() => { k.use("wall"); [[96.2, c1], [108.2, c2]].forEach(([x, c]) => k.box(x, 0, -43, 2.6, 118, 82, sh(c, -.26), { r: 0, seg: 1 })); k.pic(102.2, 1.6, -86, 13, 118, (g, w, h) => { const V = ART2D.V; V(g, 0, 0, w, h, n ? ["#1c2750", "#33427a", "#4a5276"] : ["#a7bccd", "#cfdbe2", "#b9b9b4"]); g.fillStyle = n ? "#3a3f56" : "#8f929c"; g.fillRect(0, h * .84, w, h * .16); }, { lit: 1, k: 4 }); }); k.use("metal"); k.rod([98.6, 24, -3], [98.6, 6, -44], .8, "=#8d9690"); if (q.gap) k.doors.push({ to: q.gap, g: k.part(102, 0, -12, () => {}), open: 0 }); };
  const JUNC = CG3.junc26 = (k, q) => { const { n, z0 = 19, z1 = 69, x0 = 124, x1 = 196, a = -130, b = 450, front = 240, sig = t => Math.floor(t / 7) % 2 ? [0, 2] : [2, 0], wide } = q, AS = C3("#767a88", "#7d808c", "#5b5f6b", "#838799"), PV = C3("#cfc6ba", "#d2cabf", "#b3aa9e", "#d8cdb8"), CURB = C3("#e4ded4", "#e2dcd3", "#c6bfb4", "#e6decb"), LINE = "=#f4f1e8", EX = typeof q.exit === "string" ? q.exit : "lshop";
    if (wide){ around(k, n ? "night" : "cloudy", "city", 215, -90, 480); k.floor({ kind: "grass", c: C3("#7fb06c", "#8ab878", "#5f8f50", "#8cb870"), x0: a, x1: b, z0: -150, z1: -6, slab: 0, y: -.3 }); } else k.outdoor({ h: 68, z0: -8, far: SKY3.far(n ? "night" : "cloudy", "city"), fz: -90, fy: -10, fh: 160, out: 160 }); k.floor({ kind: "asphalt", c: AS, x0: a, x1: b, z0, z1, slab: 0, ...(q.pit ? { holes: q.pit } : {}) }); k.floor({ kind: "asphalt", c: AS, x0, x1, z0: z1, z1: front, slab: 0 });
    const walk = (p, r, u, v) => { k.use("stone"); k.box((p + r) / 2, -.6, (u + v) / 2, r - p, 1.9, v - u, CURB, { r: .5, seg: 1 }); k.floor({ kind: "paving", c: PV, size: 17, x0: p + (p > a ? 2 : 0), x1: r - (r < b ? 2 : 0), z0: u + (u > 0 ? 2 : 0), z1: v - (v < front ? 2 : 0), y: 1.6, slab: 0 }); }; walk(a, b, 0, z0); walk(a, x0, z1, front); walk(x1, b, z1, front);
    // 標線：中間的虛線、停止線、斑馬線
    k.use("noline"); const flat = (x, z, w, d) => k.box(x, .02, z, w, .12, d, LINE, { r: 0, seg: 1 }), zm = (z0 + z1) / 2, xm = (x0 + x1) / 2, th = wide ? 3 : 1.5; for (let x = a + 12; x < b; x += 26) if (x < x0 - 14 || x > x1 + 20) flat(x, zm, 15, th); for (let z = z1 + 30; z < front; z += 26) flat(xm, z, th, 15); flat(x0 - 22, (zm + z1) / 2, 2.6, (z1 - z0) / 2 - 4); flat(x1 + 24, (zm + z0) / 2, 2.6, (z1 - z0) / 2 - 4); flat((xm + x1) / 2, z1 + 22, (x1 - x0) / 2 - 4, 2.6); for (let x = x0 + 5; x < x1; x += 9.4) flat(x, z1 + 10.4, 5, 14); for (let z = z0 + 5; z < z1 - 3; z += 9.4) flat(x1 + 11, z, 13, 5);
    // 雨停了，地上還是濕的
    if (!q.dry) [[62, .24, 34, 9], [148, .2, 26, 7], [262, .62, 36, 10], [178, .84, 22, 8], [-30, .7, 40, 11], [352, .3, 38, 10]].forEach(([x, u, w, d]) => k.put("puddle", x, z0 + (z1 - z0) * u, { w, d, mat: "gloss", c: n ? "=#46588e" : "=#8fa3bc" })); if (!q.dry) k.put("puddle", xm + 8, z1 + 48, { w: 30, d: 10, mat: "gloss", c: n ? "=#46588e" : "=#8fa3bc" });
    /* 選項：exit（林記釣具的門通到哪一間，1＝lshop）、gap（兩家店中間的走道通到哪一間）、lin、por（兩片鐵門拉下來多少）、pit（路上挖開的坑）、dry:1（地是乾的）、shut（粥店整片拉下來，鐵門上貼的紙）、right(k, x, front2)（從 x 開始往右改畫別的，不畫樹籬） */
    /* 對面的店：林記釣具（鐵門拉一半）、阿娥粥店（拉一半）、一間拉下來的，再過去是樹籬 */
    const TEAL = C3("#9fc0c4", "#a6c3c6", "#7f9ea4", "#aecdc8"), CR = C3("#ecd9b8", "#ebdabc", "#cfba98", "#f0dfb6"), GR = C3("#c3c8d2", "#c7ccd4", "#a4aab6", "#cfd0ce"), base = "#8a8276", pil = (x, c) => { k.use("wall"); k.box(x, 0, 2, 7, 68, 5, c, { r: k.v(.9, .4) }); };
    const front2 = (p, r, c, pat, hole) => { k.wallRun({ a: p, b: r, h: 68, c, pat, base, crown: "#efe7d8", open: hole ? [[hole[0], hole[1], 0, 43]] : [] }); k.tall(() => k.at(0, 67, 0, 0, () => { k.wallRun({ a: p, b: r, h: 54, c, pat, base: 0, crown: "#efe7d8" }); for (let i = 0, m = Math.max(1, Math.round((r - p) / 44)); i < m; i++){ const x = p + (r - p) * (i + .5) / m, on = n && (i * 5 + Math.round(p)) % 3 === 0; k.use("metal"); k.box(x, 12, .8, 26, 26, 1.6, "=#7f8896", { r: .4, seg: 1 }); k.pic(x, 13.2, 1.8, 23.6, 23.6, (g, w, h) => { grad(g, 0, 0, w, h, on ? ["#ffe6a4", "#f6bd6c"] : n ? ["#26345e", "#3a4a78"] : ["#8fb0c8", "#c0d4e0"]); R(g, w * .485, 0, w * .03, h, "#7f8896"); if (on) R(g, 0, 0, w * .3, h, "rgba(200,110,70,.5)"); }, { lit: on ? 1 : 0, k: 5 }); k.use("stone"); k.box(x, 9.6, 2.4, 29, 1.8, 4, "=#d8d2c6", { r: .4, seg: 1 }); } })); };
    front2(a, 0, GR, "siding"); [a + 40, a + 100].forEach(x => { if (x < -20) k.at(x, 1.6, 1.4, 0, () => F.shutter(k, { w: 50, h: 40, down: 1, c: "#aab3b8" })); }); front2(0, 97.4, TEAL, "tile", [30, 90]); front2(107, 184, CR, "tile", [114, 174]); front2(184, 292, GR, "siding"); [0, 184, 292].forEach((x, i) => pil(x, [GR, CR, GR][i]));
    alleyway(k, q, n, k.c(TEAL), k.c(CR), PV);
    k.doorway(30, 90, 43, { kind: "none", frame: "#8d958c", beyond: "#5a5248", deep: 18, view: SHOPIN("#6f9aa8", n) }, q.exit ? EX : undefined); k.at(60, 0, 1.6, 0, () => F.shutter(k, { w: 60, h: 43, down: q.lin ?? .42, c: "#b4bcc0", ...(q.exit ? { to: EX } : {}) })); k.at(49, 51.6, .4, 0, () => F.lightsign(k, { w: 86, h: 13, t: "林記釣具", bg: "#2a5a8a", tc: "#ffffff", edge: "#9fd4f0", lit: n ? 1 : 0, gc: "#a8d8ff" }));
    k.doorway(114, 174, 43, { kind: "none", frame: "#a8875a", beyond: "#6a4a38", deep: 18, view: SHOPIN("#c88a5a", n) }); k.at(144, 0, 1.6, 0, () => F.shutter(k, { w: 60, h: 43, down: q.shut ? 1 : q.por ?? .44, c: "#c2b8a8" })); if (q.shut) k.at(144, 0, 0, 0, () => q.shut(k)); k.at(142, 51.6, .4, 0, () => F.lightsign(k, { w: 76, h: 13, t: "阿娥粥店", bg: "#d8382e", tc: "#fff6d8", edge: "#ffd98a", lit: n ? 1 : 0 }));
    k.at(238, 0, 1.4, 0, () => F.shutter(k, { w: 78, h: 43, down: 1, c: "#a9b2b8" })); k.pic(238, 16, 3.4, 17, 11, (g, w, h) => { R(g, 0, 0, w, h, "#e2453a"); R(g, w * .04, h * .06, w * .92, h * .88, "#fff6d8"); T(g, "店面出租", w / 2, h * .54, w * .2, "#d8302a", { b: 900 }); }, { k: 14 }); k.at(238, 52.4, .4, 0, () => F.lightsign(k, { w: 60, h: 11, t: "", bg: "#e8c65a", lit: 0 }));
    if (q.right) q.right(k, 292, front2, b); else { k.floor({ kind: "grass", c: C3("#8fc47a", "#9acb88", "#6fa35c", "#9ccb7c"), x0: 292, x1: b, z0: -96, z1: -4, slab: 0 }); k.use("stone"); k.box((292 + b) / 2, 0, -2, b - 292, 13, 5, "=#c9c2b4", { r: .5, seg: 1 }); for (let x = 304; x < b; x += 21){ k.put("bush", x, -4, { s: 1.1 }); } [[326, -26, 1.05], [392, -30, 1.2]].forEach(([x, z, s]) => k.put("tree", x, z, { s })); }
    return { ground: (x, z) => z < z0 - 1 || (z > z1 + 1 && (x < x0 - 1 || x > x1 + 1)) ? 1.6 : 0, sig, light: SKY3.light(n ? "night" : "cloudy") }; };

  const RIDERS = [["=#3f9a62", "moto", "=#eef2f5", "=#3a3f4c"], ["=#e2803a", "motofull", "=#3c4252", "=#4a4f5c"], ["=#8c4a5a", "moto", "=#ffd04a", "=#3a3f4c"]].map(([top, hat3, hatColor, bottom], i) => ({ skin: ["#e0b088", "#d8a078", "#eec09c"][i], hair: "#2a2422", hairStyle: "short", top: "#808080", coat: "#808080", bottom: "#404040", hat: "cap", hat3, capColor: hatColor, d3: { coat: top, top, bottom, cut: "zip" } }));
  const AE = { age: "old", female: 1, skin: "#ecc09a", hair: "#6f5f5c", hairStyle: "bob", top: "#c86a58", bottom: "#5a4a52", apron: "#f6ecd8" };
  // 倒在地上的機車：左邊朝上，看得到被撞凹的地方、黑色的擦痕；外送箱裂開，兩碗粥滾出來，蓋子還扣著
  const FALLEN = (k, x, z) => { k.blob(x, z + 14, 50, 30); k.at(x, 0, z, 10, () => k.tilt(0, 5.4, 0, 0, 84, 0, () => F.delivbike(k, { shadow: 0, state: { hit: 1, split: 1 } })), 1.12); k.at(x - 23, 0, z + 23, -12, () => F.delivbox(k, { split: 1, note: ["01:41 接單", "港濱大樓 12F", "皮蛋瘦肉粥 ×2"] })); k.put("porridgebowl", x + 9, z + 33, { ry: 20 }); k.put("porridgebowl", x + 19, z + 38, { ry: -34 }); };

  room("junction", "cross", (k, ph) => {
    const n = !!ph || !!k.o.night, C = !!k.o.clip, bag = !ph || (asked("he2") && !got("dash26_he")), J = JUNC(k, { n, exit: 1 });
    // 魚貨行的小貨車：整晚停在西南角，擋風玻璃後面的行車紀錄器正對著路口
    k.at(38, 0, 51, 0, () => F.reefer(k, { L: 47, W: 27, H: 27, t: "鮮 魚" }), .92); k.mark("dash26_truck", 60, 27, 62);
    FALLEN(k, 173, 33); k.mark("o26_scooter", 168, 17, 54); k.at(129, 0, 45, 90, () => F.chalkskid(k, {})); k.mark("o26_noskid", 129, 3, 42);
    k.put("grate", 94, 63, { w: 20, d: 6 }); k.at(108, 0, 61, 24, () => F.mirrorshard(k, {}), 1.1); k.mark("o26_debris", 107, 5, 62);
    // 紅綠燈、打開的號誌控制箱；對面人行道也有一組
    const S = t => J.sig(t); k.at(205, 1.6, 77, 0, () => F.signalpost(k, { h: 60, reach: -24, a: t => S(t)[0], b: t => S(t)[1] })); k.at(226, 1.6, 77, 0, () => F.signalcab(k, {})); k.mark("o26_signal", 227, 16, 86);
    k.at(20, 1.6, 12, 0, () => F.speedsign(k, { n: 50, h: 52, fy: 24 })); k.mark("o26_speed", 20, 26, 17); k.mark("d26_porridge", 124, 33, 5);
    k.at(163, 1.6, -9, 0, () => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [7, 0], [7.4, .6], [7.4, 11], [7.8, 11.6], [0, 11.6]], "=#c3ccd6", { seg: 24, round: 1 }); }); k.at(163, 13, -8, 0, () => F.steamcloud(k, {}), .7);
    // 封鎖線：四個角落的三角錐，中間在風裡一直抖
    const Q = [[101, 21], [228, 21], [228, 67], [101, 72]], up = ([x, z]) => J.ground(x, z); Q.forEach(q => { k.at(q[0], up(q), q[1], 0, () => F.cone(k, {}), 1.2); k.use("plain"); k.rod([q[0], up(q) + 10, q[1]], [q[0], up(q) + 21, q[1]], .8, "=#ffd04a", { seg: 9 }); }); const wave = k.part(0, 0, 0, () => k.hang(() => [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([i, j]) => F.tape(k, { a: [Q[i][0], up(Q[i]) + 19.6, Q[i][1]], b: [Q[j][0], up(Q[j]) + 19.6, Q[j][1]] })))); k.tick(t => { wave.position.y = Math.sin(t * 9) * .35 + Math.sin(t * 5.3) * .3; wave.position.z = Math.sin(t * 6.1) * .3; }); k.mark("o26_tape", 146, 21.6, 22);
    // 封鎖線外的外送員：三台機車，一罐熱咖啡放在路邊
    [["#7f8896", "#2f9a5a"], ["#4a78b8", "#e8b83a"], ["#a8463c", "#2f9a5a"]].forEach(([c, box], i) => k.at(262 + i * 25, 1.6, 111, 74 + i * 5, () => F.scooter(k, { c, box }))); k.at(250, 1.6, 89, 0, () => F.cancoffee(k, {}), 1.2); k.mark("d26_riders", 250, 14, 90);
    if (bag) k.at(263, 1.6, 75, -8, () => F.camerabag(k, {})); k.mark("dash26_he", 263, 18, 78);
    [[104, 10], [300, 8]].forEach(([x, z], i) => k.at(x, 1.6, z, 0, () => F.streetLamp(k, { h: 60, arm: i ? -1 : 1, c: "#6a7488", light: { k: n ? .6 : 0, s: n ? 60 : 0 } })));
    return { ...J.light, view: 250, edge: k.d + 34, ground: J.ground, tags: { lshop: [60, 42, 8] }, stand: { dash26_truck: [44, 130], dash26_he: [284, 128], o26_scooter: [166, 137], o26_noskid: [146, 76], o26_debris: [106, 133], o26_signal: [232, 146], o26_speed: [44, 65], o26_tape: [146, 80], d26_riders: [238, 150], d26_porridge: [136, 64] },
      poses: C ? [] : [{ at: [268, 132], act: "hold", x: 243, z: 72, head: 74, turn: -20, as: "photo" }, { at: [116, 104], act: "kneel", x: 107, z: 43, head: 104, turn: -30 }],
      people: o => o.clip ? [] : [...RIDERS.map((L, i) => ({ id: "rider" + i, L, x: 270 + i * 23, y: 50 + 95 + (i % 2) * 3, act: i === 1 ? "clasp" : "idle", dir: "down", face: -1, head: -108 + i * 6, turn: 34, nod: 12, mood: "sad", up: 1.6 })), actor("ae", 157, 50 + 9, { L: AE, up: 1.6, head: 12, mood: "worried" }, "stand+carry@cloth/#e8f0f2"), ...(TITLE(o) && o.scene ? [actor("kui", 107, 50 + 43, { act: "kneel", head: 104, turn: -30 }), actor("he", 243, 50 + 72, { act: "photo", head: 74, turn: -20, up: 1.6 })] : [])],
      shot: (ppl, o) => TITLE(o) ? { x: 160, y: 50 + 50, w: 250, pitch: 23, up: 22 } : null };
  }, o => [!!o.night, !!C26T.has("he2"), !!got("dash26_he")].join());

  /* =========================================================
     林記釣具：第 25 集那一間；手機靠在櫃台上，螢幕上是門口監視器的畫面；鐵門只拉了一半
     ========================================================= */
  const DOORCAM = (g, w, h) => { grad(g, 0, 0, w, h, ["#1c2440", "#39456a"]); P(g, [[0, h], [0, h * .1], [w * .34, h * .34], [w * .34, h * .62]], "#5a7a88"); P(g, [[w * .04, h * .86], [w * .04, h * .3], [w * .24, h * .42], [w * .24, h * .7]], "#ffd98a"); P(g, [[0, h], [w * .34, h * .62], [w * .6, h * .62], [w * .5, h]], "#a49c94"); P(g, [[w * .5, h], [w * .6, h * .62], [w, h * .62], [w, h]], "#4a5068"); P(g, [[w * .66, h * .2], [w, 0], [w, h * .7], [w * .7, h * .62]], "rgba(255,255,240,.85)"); R(g, 0, h * .87, w, h * .13, "#10142a"); T(g, "01:52:13", w * .5, h * .94, h * .1, "#ffffff", { b: 800 }); };
  room("junction", "lshop", (k, ph) => {
    const lights = CG3.tackle(k, { kind: ph ? "night" : "cloudy", drawer: () => 0 }); k.at(137, 23.2, 37, -4, () => { k.use("plain"); k.box(0, 0, -1, 9, 1, 5, "=#4a5468", { r: .4 }); k.tilt(0, .8, .4, 0, -24, 0, () => { k.box(0, 0, 0, 15.4, 9, 1.1, "=#23262e", { r: .9 }); k.pic(0, .8, .62, 13.8, 7.4, DOORCAM, { lit: 1, k: 16 }); }); }); k.mark("cam26_lin", 137, 34, 39);
    // 門口：鐵捲門的軌道、右邊柱子上的開關（上、停、下）
    k.use("metal"); S2.forEach(s => k.box(130 + s * 28.4, 0, 77, 3, 17, 4, "=#aab3bd", { r: .5 })); k.use("plain"); k.box(158.4, 7, 74.6, 5, 8.4, 1.6, "=#eef1f4", { r: .6 }); [["=#3fbf6c", 13], ["=#ffc83c", 11], ["=#e8463e", 9]].forEach(([c, y]) => k.ball(158.4, y, 75.6, .9, .9, .6, c, { a: 11, b: 8 })); k.mark("d26_shutter", 159, 21, 77);
    return { ...lights, stand: { cam26_lin: [146, 112], d26_shutter: [142, 122] }, poses: [{ at: [182, 64], act: "idle", x: 207, z: 14, head: -150, turn: 40 }] };
  });

  /* =========================================================
     刑大一樓的交通隊：白板上畫著路口，桌上一排記憶卡、兩個螢幕；反光背心、酒測器、疊起來的三角錐
     ========================================================= */
  const COP = { skin: "#eec09a", hair: "#2a2422", hairStyle: "short", top: "#8a9ab0", coat: "#2c3650", bottom: "#2c3650", hat: "cap", capColor: "=#2c3650", d3: { coat: "=#33405e", bottom: "=#2c3650", uniform: 1 } };
  // 牆上的轄區地圖：港濱路口用紅筆圈起來
  const AREAMAP = (g, w, h) => { R(g, 0, 0, w, h, "#f3ecd8"); P(g, [[0, h * .74], [w * .3, h * .82], [w * .62, h * .76], [w, h * .86], [w, h], [0, h]], "#9fd0e6"); [[.04, .08, .2, .2], [.3, .06, .24, .22], [.6, .1, .16, .18], [.8, .08, .16, .22], [.04, .38, .16, .2], [.56, .4, .2, .2], [.8, .4, .16, .24]].forEach(([x, y, a, b], i) => R(g, w * x, h * y, w * a, h * b, ["#dfe6c8", "#ead9c4", "#d6e2e6"][i % 3])); [[[0, .33], [1, .34]], [[0, .66], [1, .7]], [[.26, 0], [.24, .68]], [[.42, .33], [.44, .67]], [[.78, 0], [.78, .7]]].forEach(([a, b]) => { L(g, [[w * a[0], h * a[1]], [w * b[0], h * b[1]]], "#ffffff", h * .05); L(g, [[w * a[0], h * a[1]], [w * b[0], h * b[1]]], "#e0a84a", h * .012); }); T(g, "港濱路", w * .64, h * .63, h * .075, "#6a5a3a", { b: 900 }); T(g, "海港街", w * .54, h * .5, h * .07, "#6a5a3a", { b: 900 }); g.strokeStyle = "#d8302a"; g.lineWidth = h * .026; [1, .86].forEach(u => { g.beginPath(); g.ellipse(w * .44, h * .66, w * .1 * u, h * .12 * u, .2, 0, 6.3); g.stroke(); }); T(g, "澄港市交通事故圖", w * .5, h * .94, h * .085, "#2f5a86", { b: 900 }); };
  // 14:00 那一場：老劉和律師剛走進來
  const SURREND = o => cast(o, "liu");
  room("traffic", "tdesk", (k, ph) => {
    const n = !!ph || !!k.o.night, C = k.o.clip, WL = C3("#eceadf", "#edebe1", "#d8d6c8", "#f0ead2"), LOW = C3("#6a86ae", "#7590b4", "#4f6c94", "#7a92b0"), DK = C3("#d3b089", "#d5b592", "#b28e66", "#dab88c"), BK = C3("#b48e66", "#b99872", "#94704c", "#bf9a70");
    k.room({ h: 62, wall: { c: WL, base: LOW, crown: "#ffffff", dado: { h: 13, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "tile", c: C3("#cdd4da", "#d0d6db", "#b4bcc4", "#d8d6ca"), size: 18, vary: .05 }, lip: LOW, ...pale(k, "#f3ecd4", "#9db0c8", { h: 13, kind: "paint" }), gap: [[118, 162]], holes: [[234, 262, 0, 43]] });
    [66, 206].forEach(x => ceil(k, x, 44, .82, "#f6fbff"));
    k.put("poster", 38, 1.6, { y: 19, w: 50, h: 34, draw: AREAMAP }); k.at(139, 17, .4, 0, () => F.board(k, { w: 74, h: 40, kind: "white", papers: [[1.6, 1.6, 70.8, 36.8, ART2D.crossboard]] })); k.mark("o26_board", 139, 40, 5); k.put("wallClock", 190, 1, { y: 44, r: 6 }); k.put("filecab", 212, 8, { w: 26, d: 14, h: 38, c: "#8f9fae", t: ["事故", "酒駕", "肇逃", "號誌"] }); k.at(212, 38, 8, 6, () => { k.use("paper"); k.box(0, 0, 0, 17, 8, 11, "=#dcb07a", { r: .4 }); k.pic(0, 2, 5.56, 9, 4, LINES("#fffdf4", [["1 月", 1, "#2b3350"]]), { k: 16 }); });
    // 門：看它的時候會打開一條縫，外面有人探頭進來
    const peek = doing(k, "look", 248, 10, 18); let ajar = 0; k.doorway(234, 262, 43, { kind: "none", frame: "#8a98ac", beyond: "#e6e2d2", deep: 16 }); const leaf = k.part(261.4, 0, -2.4, () => { k.use("paint"); k.box(-13.4, 0, 0, 26.6, 42.6, 2, C3("#93a5bc", "#9aabc0", "#7288a2"), { r: .6 }); k.box(-13.4, 25, 1.1, 15, 12, .5, "=#dcecf2", { r: .4, seg: 1 }); k.use("gold"); k.ball(-23.4, 20, 2, 1.3, 1.3, 1.2, "gold", { a: 14, b: 10 }); }); k.tick((t, o) => { ajar = o.clip ? +o.dooropen || 0 : peek(t); leaf.rotation.y = ajar * (o.clip ? 1.6 : 1.1); }); k.mark("d26_door", 239, 33, 4); k.at(248, 46.6, .8, 0, () => { k.use("plain"); k.box(0, 0, 0, 26, 7, 1.2, LOW, { r: .6, seg: 1 }); k.pic(0, .8, .7, 24, 5.4, LINES("#4f6c94", [["交通隊", 1, "#ffffff"]]), { k: 12 }); });
    // 長桌：兩個螢幕朝著我們，中間一台筆電，一排記憶卡，黎光耀的保溫杯
    k.at(96, 0, 36, 0, () => { k.blob(0, 0, 164, 32); k.use("wood"); S2.forEach(s => k.box(s * 72, 0, 0, 5, Y1 - 2, 18, BK, { r: .6 })); k.box(0, 3, 6, 141, Y1 - 5, 1.6, BK, { r: .3 }); k.box(0, Y1 - 2.4, 0, 154, 2.4, 22, DK, { r: k.v(1.1, .5) }); [-46, 0, 46].forEach(x => k.box(x, 5, 7, 40, Y1 - 9.4, .6, sh(k.c(BK), .1), { r: .3, seg: 1 })); });
    k.at(39, Y1, 34, 3, () => F.monitor(k, { w: 28, h: 18, draw: ART2D.dashtaxi })); k.mark("dash26_taxi", 39, 32, 36); k.at(71, Y1, 34, -3, () => F.monitor(k, { w: 28, h: 18, draw: ph ? ART2D.dashramp : (g, w, h) => { R(g, 0, 0, w, h, "#1a2238"); T(g, "⑤　待讀取", w / 2, h / 2, h * .16, "#8fa4cc", { b: 800 }); } })); k.mark("dash26_ramp", 71, 32, 36); k.at(94, Y1, 34, 180, () => F.laptop(k, {}));
    k.at(136, Y1, 37, 0, () => F.cardrow(k, {})); k.mark("d26_cards", 130, 26, 40); k.at(165, Y1, 33, 14, () => F.nametherm(k, {}), 1.15); k.mark("o26_coffee", 165, 34, 34); if (ph && asked("test26_plate") || ph && got("etc26_photo")) k.at(107, Y1, 39.6, 6, () => F.kraftphoto(k, {}), .8); if (ph) k.mark("etc26_photo", 107, 23, 41);
    // 左邊牆上的反光背心；門口旁邊的酒測器、三角錐
    k.zone("L", () => k.at(-30, 0, 0, 0, () => F.vesthook(k, { n: 2 }))); if (!C && !SURREND(k.o)){ k.put("cabinet", 226, 77, { w: 34, d: 14, h: 15, c: "#8f9fae", rows: [[1, 2, "s"]] }); k.at(224, 15, 77, -6, () => F.breathkit(k, {}), .9); } k.at(263, 0, 72, 0, () => F.conestack(k, { n: 5 })); k.at(20, 0, 66, 130, () => F.office(k, {}));
    return { ...(n ? SKY3.lit("night", "cool") : SKY3.inside("cloudy")), stand: { o26_board: [184, 68], etc26_photo: [108, 124], dash26_taxi: [44, 124], dash26_ramp: [74, 124], d26_cards: [134, 120], o26_coffee: [164, 120], d26_door: [248, 72] },
      poses: C ? [] : [{ at: [40, 70], act: "write", x: 94, z: 13, head: -12 }, { at: [190, 100], act: "read", x: 198, z: 48, head: -40 }, { at: [122, 66], act: "idle", x: 122, z: 13, head: 8, mood: "tired" }, { at: [146, 66], act: "read", x: 150, z: 13, head: -30 }, { at: [112, 138], act: "read", x: 122, z: 14, head: -24 }, { at: [86, 70], act: "type", x: 94, z: 13, up: 0, head: 0 }],
      hold: (q, o) => q.id === "liu" && !o.clip ? "stand+hold@drivercap26" : null,
      people: o => o.clip || ajar < .3 ? [] : [actor("cop26", 247, 62 - 6, { L: COP, head: -14, act: "talk", turn: 8 })],
      dress: (p, o) => { if (!SURREND(o)) return null; const talking = p.act === "talk", at = (x, z, head, more) => ({ x, y: 62 + z, head, talking, ...more });
        return p.id === "_you" ? at(132, 14, 44, { turn: 8 }) : p.id === "liu" ? at(194, 46, -34, { ...CLIP3.pose("stand+hold@drivercap26", p.L), turn: 14, mood: "sad", ...(o.line === 3 ? { nod: 1, L: { ...p.L, shake: 1 } } : {}) }) : p.id === "su" ? at(228, 34, -36, { ...CLIP3.pose("stand+carry@case", p.L), turn: 10, mood: "plain" }) : null; },
      shot: (ppl, o) => SURREND(o) ? { x: 176, y: 62 + 32, w: 206, pitch: 12, up: 31 } : null, row: [58, 236, 74] };
  }, o => [SURREND(o), !!o.night, C26T.has("test26_plate"), !!got("etc26_photo")].join());

  /* =========================================================
     急診室：第 20 集那一間；多了「急救室」的門、寫著「加油」的販賣機、往家屬休息區的門
     ========================================================= */
  const FAMHALL = (g, w, h) => { R(g, 0, 0, w, h, "#efe9da"); P(g, [[0, h], [w, h], [w * .66, h * .6], [w * .34, h * .6]], "#d8cdb8"); R(g, w * .34, h * .18, w * .32, h * .42, "#f8f3e6"); R(g, w * .42, h * .24, w * .16, h * .14, "#a8d4e8"); };
  room("hospital", "er", (k, ph) => {
    const lights = CG3.er(k, { rails: [6, 41.5, 77], fronts: [[24, 0], [59.5, .5]], panel: 59, holes: [[84, 114, 0, 43]], doors: { fam: { kind: "flat", c: "#c8d8d2", frame: "#7fa8a4", beyond: "#efe9da", deep: 14, view: FAMHALL, sign: "家屬休息區", signW: 34, signC: "#4a8a7a" } }, sign: 143, head: "港濱路口死亡車禍", desk: { x: 247, w: 74 }, chairs: { x: 48, n: 4 }, plant: 126, gap: [[128, 172]] });
    k.doubleDoor(84, 114, 43, { c: "#e8eef0", frame: "#c8504a", glass: 1, beyond: "#cfe0e4", deep: 14, view: (g, w, h) => { grad(g, 0, 0, w, h, ["#e4eef2", "#b8ccd4"]); R(g, w * .1, h * .5, w * .8, h * .16, "#8fb4c8"); O(g, w * .5, h * .2, h * .08, "#ffffff"); } }); k.at(99, 46.4, .4, 0, () => { k.use("metal"); k.box(0, 0, 1.8, 32, 9, 3.6, "=#8f98a6", { r: .9 }); k.pic(0, .9, 3.7, 30, 7.2, LINES("#c8241e", [["急救室", 1, "#ffffff"]]), { lit: 1, k: 12 }); k.light(0, 4, 9, { k: 0, gc: "#ff8a7a", s: 46, a: .24 }); }); k.mark("d26_door2", 99, 35, 4);
    // 販賣機：熱飲那一排賣光了，玻璃的霧氣上有人用手指寫了兩個字
    k.at(153, 0, 11, 0, () => { F.drinkvend(k, { w: 28, d: 18, h: 45, rows: [{ c: ["#4f9ad8", "#f2c43a", "#f4f0e6", "#5fb87a", "#e8705a"] }, { c: ["#f4f0e6", "#5fb87a", "#4f9ad8", "#f08ab0", "#f2c43a"] }, { hot: 1, sold: 1, c: ["#6b4a34", "#6b4a34", "#c98a4a", "#f2d9a0", "#c98a4a"] }] }); k.pic(-2.6, 23, 9.3, 17, 12.6, cut((g, w, h) => { const q = K.rng(5); for (let i = 0; i < 70; i++) O(g, q() * w, q() * h, h * (.06 + q() * .16), "rgba(236,246,252,.2)"); T(g, "加油", w / 2, h * .54, h * .62, "#3f6f94", { b: 900 }); }), { cut: 1, k: 16 }); }); k.mark("o26_vending", 151, 41, 21);
    k.mark("o26_er", 226, 34, 36);
    // 護理站上的一張記憶卡（貼著便利貼）
    k.at(252, 20.2, 41, 6, () => { k.use("plain"); k.box(0, 0, 0, 3.4, .6, 3.8, "=#3a78c8", { r: .2, seg: 1 }); k.use("paper"); k.box(5, 0, 0, 5.4, .2, 5, "=#ffe58a", { r: 0, seg: 1 }); k.pic(5, .24, 0, 5, 4.6, LINES("#ffe58a", [["簡小姐", 1, "#2b3350"], ["停車場", 1, "#6a7488"]]), { lay: 1, k: 26 }); }); k.mark("dash26_nurse", 253, 27, 43);
    return { ...lights, view: 250, stand: { o26_er: [220, 114], o26_vending: [153, 104], dash26_nurse: [254, 114], d26_door2: [99, 86] }, poses: k.o.clip ? [] : [{ at: [174, 96], act: "write", x: 245, z: 13, up: 6, head: 4 }, { at: [128, 124], act: "phone", x: 126, z: 58, head: 10 }, { at: [60, 106], act: "write", x: 100, z: 60, head: 30 }] };
  });

  /* 家屬休息區：靠牆的長沙發椅、紙做的小房子、桌上一支螢幕裂掉的手機、飲水機；窗外是陰天的早上 */
  const QUIET = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .2, "#3f8a72"); T(g, "公　告", w / 2, h * .11, h * .12, "#ffffff", { b: 900 }); T(g, "家屬休息區", w / 2, h * .36, h * .14, "#2b3350", { b: 900 }); T(g, "請保持安靜", w / 2, h * .56, h * .14, "#2b3350", { b: 900 }); g.save(); g.translate(w * .5, h * .82); g.rotate(-.05); T(g, "謝謝護理師", 0, 0, h * .13, "#2f5fd0", { b: 700 }); g.restore(); };
  room("hospital", "fam", (k, ph) => {
    const WL = C3("#eef0e6", "#eff1e8", "#dcded0", "#f3ecd6"), LOW = C3("#8fc0aa", "#98c5b1", "#72a48e", "#9fc4ac"), SEAT = { toy: "=#55b3a4", paper: "=#66b9ac", comic: "=#5ab8a8", _: "#3f9486" };
    k.room({ h: 62, wall: { c: WL, base: "#6f9a88", crown: "#ffffff", dado: { h: 16, c: LOW, kind: "paint", rail: "#ffffff" } }, floor: { kind: "lino", c: C3("#dfe4dc", "#e1e5de", "#c8cec4", "#e8e2cf") }, lip: "#7fb09c", ...pale(k, "#f3ecd6", "#b4d2c0", { h: 16, kind: "paint" }), ways: [{ side: "L", at: [22, 56], H: 43, kind: "flat", to: "er", sign: "急診" }], win: [{ x: 199, y: 19, w: 30, h: 28, view: SKY3.win(ph ? "night" : "cloudy", "city"), frame: "#ffffff", nx: 2, curtain: "#9fd0c0" }] });
    [66, 164].forEach(x => ceil(k, x, 40, .8, "#fff6e4"));
    k.at(74, 0, 12, 0, () => { F.sofa(k, { w: 96, n: 4, m: "plain", c: SEAT }); }); k.at(146, 0, 11, 0, () => F.chair(k, { c: "=#d8b48a", seat: "=#7fc4b6" })); k.at(146, 11.4, 12, -10, () => F.paperhouse(k, {}), .8); k.mark("o26_house", 146, 28, 15);
    k.put("poster", 166, 1.8, { y: 25, w: 25, h: 21, draw: QUIET }); k.mark("d26_notice", 166, 47, 3); k.put("coffee", 92, 42, { w: 46, d: 20 }); k.at(97, 13, 44, 12, () => F.crackphone(k, {}), 1.1); k.mark("o26_phone", 97, 19, 45); k.at(79, 13, 41, -8, () => F.cup(k, { c: "#ffffff", fill: "#a8743c" })); k.at(84, 13, 45, 30, () => { k.use("paper"); k.pad(0, 0, 0, 4, 1.6, 3.4, "=#ffffff", { e1: .9, e2: .8 }); });
    k.put("cooler", 206, 52, { ry: -30 }); k.put("plant", 176, 14, { size: .82, kind: "palm", pot: "#d98a5a" }); k.at(111, 13, 39, 24, () => F.magazine(k, { c: "#e88a5a" }));
    return { ...(ph ? SKY3.lit("night", "warm") : SKY3.inside("cloudy")), stand: { o26_phone: [104, 122], o26_house: [150, 92], d26_notice: [176, 94] }, poses: k.o.clip ? [] : [{ at: [100, 80], act: "sit", x: 74, z: 21, up: k.v(4.4, 2.4), head: 8, mood: "sad", turn: 6 }] };
  });

  /* 鑑識中心：兩個證物袋，黑色的後照鏡殼、沾著白色和紅色漆的保險桿碎片 */
  room("lab", "lab26", (k, ph) => {
    const PAINT = (g, w, h) => { R(g, 0, 0, w, h, "#10263a"); [["#ffffff", .3], ["#ff5a4a", .52], ["#3a404e", .74]].forEach(([c, y], i) => { P(g, Array.from({ length: 22 }, (_, j) => [w * j / 21, h * (y + Math.sin(j * 1.3 + i) * .02)]).concat(Array.from({ length: 22 }, (_, j) => [w * (21 - j) / 21, h * (y + .2 + Math.sin(j * 1.1 + i) * .02)])), c); }); R(g, 0, 0, w, h * .17, "#1f4460"); T(g, "漆片剖面", w / 2, h * .09, h * .13, "#e8f6ff", { b: 900 }); }, PART = (g, w, h) => { R(g, 0, 0, w, h, "#10263a"); RR(g, w * .2, h * .3, w * .6, h * .5, h * .1, "#3a404e"); T(g, "87610-3K", w * .44, h * .55, h * .15, "#dfe8f0", { b: 900 }); T(g, "R", w * .7, h * .55, h * .2, "#ff6a4a", { b: 900 }); R(g, 0, 0, w, h * .17, "#1f4460"); T(g, "右後照鏡", w / 2, h * .09, h * .13, "#e8f6ff", { b: 900 }); }, MATCH = (g, w, h) => { R(g, 0, 0, w, h, "#10263a"); [["機車", "#ffffff"], ["保險桿", "#ffd76a"]].forEach(([t, c], i) => { L(g, Array.from({ length: 60 }, (_, j) => { const u = j / 59; return [w * (.06 + u * .88), h * (.52 + i * .34 - [.2, .42, .6, .8].reduce((a, q, m) => a + [.2, .12, .24, .1][m] * Math.exp(-(((u - q) / .03) ** 2)), 0))]; }), c, h * .022); T(g, t, w * .16, h * (.34 + i * .34), h * .1, c, { b: 800 }); }); R(g, 0, 0, w, h * .17, "#1f4460"); T(g, "漆的成分比對", w / 2, h * .09, h * .12, "#e8f6ff", { b: 900 }); };
    const CHIP = q => q.tilt(0, 1.4, 0, 20, 0, 6, () => { q.use("plain"); q.plate(0, 0, -1, [[-2.6, -.6], [2.4, -.8], [2.8, .6], [.4, 1], [-2.2, .7]], 1.6, "=#3a404e", { bev: .2 }); q.box(.2, .9, 0, 3, .3, 1, "=#ffffff", { r: .1, seg: 1 }); q.box(.8, 1, .6, 2, .3, .4, "=#e2453a", { r: .1, seg: 1 }); });
    const back = CG3.lab(k, ph, { screens: [PAINT, PART, MATCH], seat: [186, 46, 150], bench: q => { [[52, "後照鏡殼", b => b.at(0, .4, .6, 0, () => F.mirrorshard(b, {}), .56)], [82, "保險桿漆片", CHIP]].forEach(([x, t, item]) => q.at(x, 18, 34, 0, () => { F.evidenceBag(q, { item }); q.pic(0, .52, -2.1, 5.4, 1.8, LINES("#ffffff", [[t, 1, "#2f3a5a"]]), { lay: 1, k: 40 }); }, 1.8)); } });
    return back;
  });

  /* =========================================================
     王家的玄關和客廳：大理石地、胡桃木牆裙；鑰匙箱、羅漢松、全家福、管家的書桌（大門監視器的主機）
     ========================================================= */
  const WALNUT = C3("#a3623a", "#ad7046", "#74452a", "#ad7146"), CREAM = "=#fff6e2";
  // 監視器主機：左邊是大門現在的畫面，右邊的錄影清單中間有一段是空的
  const GATECAM = n => (g, w, h) => { const a = w * .56; R(g, 0, 0, w, h, "#161c2c"); grad(g, 0, 0, a, h * .5, n ? ["#101a38", "#27365f"] : ["#c8d6e2", "#e4e8ea"]); R(g, 0, h * .46, a, h * .54, n ? "#39415a" : "#a9a89e"); P(g, [[a * .1, h], [a * .9, h], [a * .64, h * .46], [a * .36, h * .46]], n ? "#4c546c" : "#c2c0b6"); [.2, .8].forEach(u => { R(g, a * (u - .06), h * .2, a * .12, h * .46, n ? "#7a7484" : "#d8ccb8"); O(g, a * u, h * .16, h * .06, n ? "#ffe9a8" : "#f4efe2"); }); for (let i = 0; i < 7; i++) R(g, a * (.29 + i * .068), h * .26, a * .018, h * .4, "#2c3346"); T(g, "大門　即時", a * .3, h * .08, h * .085, "#ffffff", { b: 800 }); O(g, a * .06, h * .08, h * .025, "#ff4a3a");
    T(g, "錄影清單", w * .78, h * .09, h * .095, "#9fc4f4", { b: 900 }); [["1/17", 1], ["1/18", 1], ["", 0], ["", 0], ["1/19", 1]].forEach(([t, on], i) => { const y = h * (.18 + i * .16); if (on){ R(g, w * .6, y, w * .36, h * .12, "#2d5d94"); T(g, t, w * .69, y + h * .064, h * .09, "#ffffff", { b: 800 }); for (let j = 0; j < 5; j++) R(g, w * (.775 + j * .034), y + h * .03, w * .024, h * .06, "#8fc0f4"); } else { g.strokeStyle = "#ff6a5a"; g.lineWidth = h * .012; g.setLineDash([h * .03, h * .025]); g.strokeRect(w * .6, y + h * .01, w * .36, h * .1); g.setLineDash([]); } }); };
  room("wang", "hall", (k, ph) => {
    const n = !!ph || !!k.o.night, C = k.o.clip, WL = C3("#f2e5ca", "#f3e8d0", "#dfd2b6", "#f6e9ca"), DADO = { h: 21, c: WALNUT, kind: "panel", rail: WALNUT }, INLAY = C3("#c99a62", "#cfa36f", "#a67a48", "#d3a56a");
    k.room({ h: 66, wall: { c: WL, pat: "damask", base: WALNUT, crown: "#fff8e6", dado: DADO }, floor: { kind: "tile", c: C3("#f0e9dc", "#f1ebe0", "#ddd4c5", "#f4ead6"), size: 24, vary: .035 }, lip: WALNUT, ...pale(k, "#f6ead0", "#c79a74", { h: 21, kind: "panel" }), gap: [[16, 64]], doors: { carport: { kind: "panel", c: WALNUT, frame: CREAM, beyond: "#cfd4da", deep: 12, sign: "車庫", signC: "#7a5a34" } }, win: [{ x: 283, y: 22, w: 28, h: 33, view: SKY3.win(n ? "night" : "cloudy", "hills"), frame: "#fff6e2", nx: 2, ny: 3, curtain: "#b8584c" }] });
    // 地上一圈深色的石條、沙發底下的地毯
    k.use("gloss"); [[148, 21, 156, 1.8], [148, 87, 156, 1.8]].forEach(([x, z, w, d]) => k.box(x, .02, z, w, .14, d, INLAY, { r: 0, seg: 1 })); S2.forEach(s => k.box(148 + s * 77, .02, 54, 1.8, .14, 67.8, INLAY, { r: 0, seg: 1 })); k.put("rug", 148, 54, { w: 138, d: 58, c: { toy: "=#c9584c", paper: "=#c9655a", comic: "=#cf5c50", _: "#9e3a34" }, b: "#ecc98a", kind: "persian" });
    k.at(148, 0, 42, 0, () => F.sofa(k, { w: 92, n: 3, m: "plain", c: { toy: "=#8f4a3a", paper: "=#9c5a4a", comic: "=#9a5242", _: "#6e3428" }, cu: ["#e8b85a", "#e8b85a"] })); k.put("coffee", 150, 72, { w: 44, d: 13 }); k.at(139, 13, 72, 0, () => F.vase(k, { h: 9, c: "#3f6f9e", f: ["#ffffff", "#f6e6c0"], kind: "lily" }), .72); k.at(161, 13, 73, -12, () => F.magazine(k, { c: "#3f5f8a" }));
    // 鑰匙箱（休旅車那一個鉤子是空的，底下掛著鑰匙簿）、羅漢松、全家福、兩盞壁燈
    k.at(34, 22.6, .4, 0, () => F.keycab(k, {})); k.mark("o26_keybox", 30, 41, 8); k.at(66, 0, 13, -6, () => F.luohan(k, {}), .94); k.mark("d26_plant", 66, 24, 20); k.at(140, 20.5, .5, 0, () => F.frame(k, { w: 72, h: 42, m: 1.6, c: "gold", draw: ART2D.wangfamily })); k.mark("o26_photo", 140, 57, 4); [98, 182].forEach(x => k.put("wallLamp", x, 1, { y: 44, light: { k: 0 } }));
    // 管家的書桌：監視器的主機、電話、檯燈
    k.at(245, 0, 17, 0, () => F.desk(k, { w: 50, d: 19, l: "door", r: "drawers", c: WALNUT })); k.at(240, Y1, 14, 3, () => F.monitor(k, { w: 27, h: 17, draw: GATECAM(n) })); k.mark("o26_doorcam", 240, 33, 16); k.at(262, Y1, 13, -16, () => F.deskLamp(k, { c: "gold", k: n ? .2 : 0 })); k.at(259, Y1, 23, -10, () => F.phone(k, { c: "#3a3440" }), .82); k.put("wallClock", 213, 1, { y: 46, r: 6 });
    k.put("umbrellas", 9, 14, { list: ["#2c3650", "#7c2a2a"] }); doormat(k, 40, 82, 40, 11, "#8a5a3a"); k.at(289, 0, 77, 0, () => { k.use("wood"); k.blob(0, 0, 18, 18); k.turn(0, 0, 0, [[0, 0], [6.4, 0], [6.4, 1.6], [3, 3], [2.4, 14], [6, 17], [6, 18.6], [0, 18.6]], WALNUT, { seg: 24 }); }); k.at(289, 18.6, 77, 0, () => F.vase(k, { h: 15, c: "#4f86b8", f: ["#f6c6d2", "#ffffff"], seed: 4 }));
    // 挑高的上半面：一盞大水晶燈（只有分段的畫面看得到）
    k.at(150, 78, 34, 0, () => F.crystal(k, { r: 20, n: 4, up: 18, show: o => !!(o.scene || o.clip || o.cast) }));
    return { ...(n ? SKY3.lit("night", "warm") : SKY3.inside("cloudy")), stand: { o26_photo: [178, 80], d26_plant: [70, 92], o26_doorcam: [244, 106] },
      poses: C ? [] : [{ at: [144, 116], act: "sitText", x: 144, z: 51, up: k.v(4.4, 2.4), head: 0 }, { at: [132, 66], act: "idle", x: 96, z: 12, head: 14 }, { at: [100, 68], act: "phone", x: 97, z: 12, head: 10 }, { at: [208, 66], act: "cross", x: 206, z: 9, head: -12 }], row: [92, 214, 82] };
  }, o => !!o.night);

  /* =========================================================
     王家的車庫和門口的坡道（房間、行車紀錄器⑥、真相動畫共用）
     後面是別墅的牆，四個車位；前面一道圍牆，中間是大門，外面的馬路往左邊下坡
     clip＝鏡頭在馬路上：圍牆、門柱是完整的高度；房間裡只畫矮矮一截，才看得到裡面
     ========================================================= */
  const GX = [66, 152];
  const SLOPE = (k, q) => { const { n, clip } = q, ST = C3("#f0e6d2", "#f1e8d6", "#dccfb8", "#f5ead0"), PV = C3("#c3beb4", "#c8c3b9", "#a39d93", "#cfc5b2"), GW = C3("#d6c8b2", "#d9ccb8", "#bcad96", "#ddcfb6"), AS = C3("#7a7e8c", "#81848f", "#5f636f", "#878d9d"), GR = C3("#8fc47a", "#9acb88", "#6fa35c", "#9ccb7c");
    if (clip) around(k, n ? "night" : "cloudy", "hills"); else k.outdoor({ h: 62, z0: -8, far: SKY3.far(n ? "night" : "cloudy", "hills"), fz: -90, fy: -14, fh: 160, out: 180 }); k.floor({ kind: "paving", c: PV, size: 24, x0: -16, x1: 304, z0: 0, z1: 102, slab: 0 }); [[-150, -16], [304, 440]].forEach(([a, b]) => k.floor({ kind: "grass", c: GR, x0: a, x1: b, z0: -8, z1: 102, slab: 0 })); k.floor({ kind: "grass", c: GR, x0: clip ? -700 : -170, x1: clip ? 900 : 460, z0: clip ? -330 : -100, z1: -8, slab: 0 }); if (clip) k.floor({ kind: "grass", c: GR, x0: -700, x1: -150, z0: -8, z1: 98, slab: 0, y: -.2 });
    k.wallRun({ a: -16, b: 304, h: 62, c: ST, pat: "siding", base: "#a89a86", crown: "#fff8ea", dado: { h: 12, c: GW, kind: "stone" }, open: [[240, 264, 0, 43]] }); k.tall(() => k.at(0, 61, 0, 0, () => { k.wallRun({ a: -16, b: 304, h: 60, c: ST, pat: "siding", base: 0, crown: "#fff8ea" }); [30, 100, 170, 250].forEach((x, i) => { const on = n && i === 3; k.use("plain"); k.box(x, 14, .8, 30, 32, 1.6, CREAM, { r: .5, seg: 1 }); k.pic(x, 16, 1.8, 26, 28, (g, w, h) => { grad(g, 0, 0, w, h, on ? ["#ffe6a4", "#f6bd6c"] : n ? ["#223056", "#36456f"] : ["#9fbacc", "#cfdde4"]); R(g, w * .48, 0, w * .04, h, "#fff6e2"); R(g, 0, h * .4, w, h * .03, "#fff6e2"); }, { lit: on ? 1 : 0, k: 5 }); }); }));
    k.doorway(240, 264, 43, { kind: "panel", c: WALNUT, frame: "#fff6e2", beyond: "#f2e2c0", deep: 14 }, "hall"); [231, 273].forEach((x, i) => k.put("wallLamp", x, 1, { y: 38, light: { k: n && i === 0 ? .5 : 0 } }));
    // 車位的白線和號碼
    k.use("noline"); [80, 152, 224].forEach(x => k.box(x, .02, 38, 1.8, .14, 66, "=#ffffff", { r: 0, seg: 1 })); [[40, "1"], [116, "2"], [188, "3"], [262, "4"]].forEach(([x, t]) => k.pic(x, .16, 82, 13, 13, cut((g, w, h) => { g.strokeStyle = "#ffffff"; g.lineWidth = w * .06; g.strokeRect(w * .05, h * .05, w * .9, h * .9); T(g, t, w / 2, h * .55, h * .78, "#ffffff", { b: 900 }); }), { lay: 1, cut: 1, k: 12 }));
    // 兩邊的樹籬、前面的圍牆（中間空出來的是大門）
    [-12, 300].forEach(x => k.at(x, 0, 48, 90, () => F.hedge(k, { w: 92, d: 9, h: 15 }))); const wh = clip ? 20 : 8, front = () => { [[-150, GX[0]], [GX[1], 440]].forEach(([a, b]) => { k.use("stone"); k.box((a + b) / 2, 0, 98, b - a, wh, 5, GW, { r: .6 }); k.box((a + b) / 2, wh, 98, b - a + 1, 1.6, 7, sh(k.c(GW), .12), { r: .5 }); }); k.use("metal"); k.box((GX[0] + GX[1]) / 2, .1, 98, GX[1] - GX[0], .3, 1.2, "=#59606e", { r: 0, seg: 1 });
      if (clip) k.at((GX[0] + GX[1]) / 2, 0, 98, 0, () => F.villagate(k, { w: GX[1] - GX[0], h: 36, open: q.gate || 1 })); else GX.forEach((x, i) => { k.use("stone"); k.box(x + (i ? 6 : -6), 0, 98, 13, 13, 13, GW, { r: k.v(.9, .4) }); k.box(x + (i ? 6 : -6), 13, 98, 14.6, 2, 14.6, sh(k.c(GW), .12), { r: k.v(.8, .4) }); }); };
    // 真相重現從裡面看：前面的圍牆和大門先收起來（o.inside）
    if (clip){ const wall = k.part(0, 0, 0, front); k.tick((t, o) => { wall.visible = !o.inside; }); } else front();
    // 門口的馬路：大門右邊是平的，往左邊下坡
    const road = (a, b) => { k.floor({ kind: "asphalt", c: AS, x0: a, x1: b, z0: 106, z1: clip ? 330 : 190, slab: 0 }); if (clip){ k.use("noline"); k.box((a + b) / 2, .02, 190, b - a, .14, 1.8, "=#f4f1e8", { r: 0, seg: 1 }); } k.use("stone"); k.box((a + b) / 2, -.8, 104, b - a, 1.6, 5, "=#d6cfc2", { r: .3, seg: 1 }); k.use("noline"); for (let x = a + 14; x < b - 8; x += 30) k.box(x, .02, 150, 16, .14, 1.8, "=#f4f1e8", { r: 0, seg: 1 }); }; road(100, 440); k.tilt(100, 0, 0, 0, 0, 4, () => road(-260, 0)); k.use("stone"); k.box(-70, -30, 101, 332, 30, 1, sh(k.c(GW), -.08), { r: .2, seg: 1 });
    return SKY3.light(n ? "night" : "cloudy"); };
  const GIFT = o => cast(o, "wangdong") && cast(o, "_you") && !cast(o, "aqi");
  room("wang", "carport", (k, ph) => {
    const n = !!ph || !!k.o.night, sky = SLOPE(k, { n }), OIL = "=#2c2f3a", RUB = "=#6a6b74";
    // 1 號車位：空的；一灘新的油漬、拖吊車的雙輪胎痕一路到大門、幾粒車燈的碎玻璃
    k.put("puddle", 50, 40, { w: 25, d: 12, mat: "gloss", c: OIL }); [-13, -9.4, 9.4, 13].forEach(u => band(k, [[44 + u, 18], [46 + u, 44], [60 + u * .9, 68], [92 + u * .6, 86 - u * .5], [118 + u * .2, 101 - u * .5]], 2.7, RUB, .12)); const R1 = K.rng(8); k.use("glass"); for (let i = 0; i < 9; i++) k.tilt(24 + R1() * 16, .3, 50 + R1() * 11, R1() * 180, 8, 0, () => k.plate(0, 0, 0, [[-1.3, 0], [1, -.4], [.6, 1.5]], .4, i % 3 ? "=#e8f6ff" : "=#ffb45a", { bev: .1 })); k.mark("o26_tire", 50, 5, 44); k.mark("d26_number", 40, 4, 82);
    // 2 號：積了灰的紅色跑車（車頭朝外）；3 號：架子、球袋、紙箱、舊腳踏車
    k.at(116, 0, 41, -90, () => F.sportscar(k, { dusty: 1 })); k.mark("o26_sports", 116, 22, 48);
    k.put("rack", 176, 9, { w: 40, d: 13, h: 40, n: 3, fill: (q, w, h, i) => { const Z = K.rng(i + 3); for (let x = -w / 2 + 5; x < w / 2 - 3; x += 8.6){ const c = ["=#e0604e", "=#4f8fc8", "=#e8b84a", "=#6aa86a", "=#c8ccd4"][Math.floor(Z() * 5)]; if (i === 2){ q.use("paper"); q.box(x + 1, 0, 0, 7.6, 7, 8, "=#d9aa72", { r: .3, seg: 1 }); } else { q.use("metal"); q.turn(x, 0, 0, [[0, 0], [2.9, 0], [2.9, 6.6], [2.4, 7], [0, 7]], c, { seg: 18 }); } } } }); k.at(206, 0, 10, -8, () => F.golfbag(k, {})); k.put("carton", 211, 30, { w: 16, d: 13, h: 11, ry: 9 }); k.put("carton", 210, 30, { y: 11, w: 12, d: 10, h: 8, ry: -12 }); k.at(184, 0, 38, 14, () => F.citybike(k, { c: "#7fa8a0" })); doormat(k, 252, 9, 26, 9, "#8a7a5a");
    // 坡道上：隔壁張太太的白色車子，擋風玻璃後面一台行車紀錄器
    k.tilt(46, -3.8, 128, 10, 0, 4, () => { F.car(k, { c: "#f4f2ec", plate: "AJP-3306" }); }); k.mark("dash26_hill", 40, 20, 126);
    return { ...sky, view: 250, edge: k.d + 50, stand: { o26_tire: [66, 104], o26_sports: [143, 112], dash26_hill: [46, 144], d26_number: [58, 134] }, tags: { hall: [252, 50, 2] },
      // 送客那一場：在大門口握手，小吳在旁邊低著頭看手機
      dress: (p, o) => !GIFT(o) ? null : p.id === "wangdong" ? { x: 274, y: 62 + 24, head: -62, ...CLIP3.pose("stand+give@envelope/#d8382e", p.L), turn: 16, mood: "smile", talking: p.act === "talk" } : p.id === "_you" ? { x: 238, y: 62 + 36, head: 60, turn: -14, talking: p.act === "talk" } : null,
      people: o => GIFT(o) ? [actor("wu", 208, 62 + 54, { head: -28 }, "stand+text@phone")] : [], shot: (ppl, o) => GIFT(o) ? { x: 244, y: 62 + 32, w: 150, pitch: 12, up: 30 } : null };
  }, o => !!o.night);

  /* =========================================================
     阿德汽車修理廠：升降台上的黑色休旅車（車頭朝左前方，所以看得到撞壞的右前角，也看得到駕駛座的門）
     ========================================================= */
  // 夾在牆上的拖吊單
  const TOWLOG = (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); R(g, 0, h * .1, w, h * .15, "#e2453a"); T(g, "拖吊單", w / 2, h * .18, h * .11, "#ffffff", { b: 900 }); [["叫車", .34], ["起點", .48], ["終點", .62], ["備註", .76]].forEach(([t, y]) => { T(g, t, w * .2, h * y, h * .078, "#2b3350", { b: 900 }); R(g, w * .38, h * (y - .02), w * .52, h * .03, "#8f97a8"); R(g, w * .38, h * (y + .03), w * .34, h * .02, "#c2c8d4"); }); };
  const JAN27 = ART2D.calendar({ m: "1 月", first: 5, days: 31, notes: { 20: "女兒生日" }, c: "#3f6fc4" });
  // 牆邊疊起來的舊輪胎
  const tyrepile = (k, n) => { k.blob(0, 0, 22, 22); for (let i = 0; i < n; i++){ k.use("plain"); k.ring((i % 2) * .8, 3.2 + i * 6.2, 0, 6.6, 3.1, i % 2 ? "=#3b404d" : "=#333844", { rx: 90, a: 28, b: 10 }); } };
  room("garage", "bay", (k, ph) => {
    const n = !!ph || !!k.o.night, C = k.o.clip, WL = C3("#e6dfcf", "#e8e1d3", "#cdc5b4", "#efe4c8"), BL = C3("#4f86c4", "#6a95c6", "#3f6ea6", "#5a90cc"), ST = "=#8a93a2", DESK = C3("#b98a5c", "#c0946a", "#8f683f", "#c59a68");
    k.room({ h: 64, wall: { c: WL, pat: "corrugate", base: "#4a5160", crown: "#f6f0e2", dado: { h: 17, c: BL, kind: "paint", rail: "#ffd24a" } }, floor: { kind: "paving", c: C3("#b4b6ba", "#b8babd", "#969aa2", "#c0bcb2"), size: 44, vary: .05 }, lip: BL, ...pale(k, "#f0e6d0", "#86aee0", { h: 17, kind: "paint" }), gap: [[108, 192]] });
    [100, 210].forEach(x => ceil(k, x, 44, .8, "#f4f8ff")); k.at(142, 48, .6, 0, () => F.lightsign(k, { w: 82, h: 13, t: "阿德汽車", bg: "#ffd23c", tc: "#2b2f3c", edge: "#ffffff", lit: 1, gc: "#ffe08a" }));
    // 工具牆：每一支都掛在畫好外框的位置上，只有一支扳手不在；下面是工作台，抽屜裡有一個信封
    k.at(40, 22.6, .5, 0, () => F.toolboard(k, { w: 68, h: 33, miss: 2 })); k.mark("d26_tools", 29, 46, 4); k.at(38, 0, 13, 0, () => F.desk(k, { w: 64, d: 21, l: "door", r: "drawers", c: DESK })); k.at(13, Y1, 15, 12, () => F.vise(k, { c: "#4f86c4" })); k.at(56, Y1, 11, -6, () => F.redtoolbox(k, {}), .82); k.at(33, Y1, 13, 20, () => { k.use("fabric"); k.pad(0, 0, 0, 10, 1.4, 7, "=#d8dee8", { e1: .8, e2: .7 }); });
    const pull = opened(k, "o26_envelope", "rummage", 40, 38, 18), dr = k.part(34, 8.6, 14, () => { k.use("wood"); k.box(0, 0, 9.6, 19, 6.8, 1.4, sh(k.c(DESK), .12), { r: .5 }); k.box(0, .3, 1, 17, .8, 16, sh(k.c(DESK), -.1), { r: .2, seg: 1 }); S2.forEach(s => k.box(s * 8.2, .3, 1, .8, 5, 16, sh(k.c(DESK), -.04), { r: .2, seg: 1 })); k.use("gold"); k.ball(0, 3.4, 10.8, 1, 1, .8, "gold", { a: 12, b: 8 }); k.at(-1, 1.2, 1.4, 8, () => F.moneyenv(k, {}), .86); }); k.tick(t => { dr.position.z = pull(t) * 9; }); k.mark("o26_envelope", 34, 13, 27);
    // 牆上：拖吊單、零件行的月曆、輪胎架；角落：空壓機、油桶、疊起來的舊輪胎
    k.at(203, 23, .6, 0, () => { k.use("wood"); k.box(0, 0, .5, 15, 20, 1, "=#b9824e", { r: .4, seg: 1 }); k.pic(0, .8, 1.1, 13, 17, TOWLOG, { k: 16 }); k.use("metal"); k.box(0, 17.4, 1.3, 7, 2.6, 1.4, "steel", { r: .5, seg: 1 }); }); k.mark("o26_towlog", 203, 36, 4); k.put("calendar", 230, 1, { y: 22, w: 21, h: 27, draw: JAN27 }); k.mark("o26_calendar", 230, 37, 4); k.at(274, 30, 1, 0, () => F.tyres(k, { n: 2, r: 9 }));
    k.at(262, 0, 15, -4, () => F.compressor(k, { c: { toy: "=#ef6a4e", paper: "=#e88268", comic: "=#f0705a", _: "#c8452e" } })); k.put("drum", 292, 40, { c: "#4f86c4", h: 24, r: 7 }); k.at(288, 0, 66, 0, () => tyrepile(k, 3)); k.at(272, 0, 78, 0, () => tyrepile(k, 2)); k.put("puddle", 232, 60, { w: 22, d: 9, mat: "gloss", c: "=#5b606c" }); k.put("puddle", 78, 78, { w: 18, d: 7, mat: "gloss", c: "=#666b77" });
    // 休旅車：吊來的時候什麼樣就什麼樣；看駕駛座的時候門會打開
    const seat = opened(k, "o26_seat", "look", 178, 80, 22); let door = 0; k.tick(t => { door = seat(t); });
    k.at(146, 0, 37, -152, () => { F.scissorlift(k, { w: 62, d: 30, h: 9 }); k.at(0, 9, 0, 0, () => F.bigsuv(k, { state: () => ({ lamp: 0, hit: 1, mir: "gone", open: door, driver: 0 }), mud: 1, last: 1 })); }); k.mark("o26_suv", 107, 24, 47); k.mark("o26_seat", 152, 31, 54);
    return { ...(n ? SKY3.lit("night", "cool") : SKY3.inside("cloudy")), stand: { o26_suv: [92, 122], o26_seat: [178, 138], o26_towlog: [203, 78], o26_calendar: [228, 78], o26_envelope: [40, 96], d26_tools: [20, 96] },
      poses: C ? [] : [{ at: [82, 92], act: "idle", x: 84, z: 26, head: 58 }, { at: [204, 104], act: "hold", x: 214, z: 48, head: -40 }], hold: (q, o) => q.id === "ade" && ph && !o.clip ? "stand+carry@wrench" : null };
  }, o => !!o.night);

  /* =========================================================
     港灣酒吧：三層的酒櫃（最上層掛著「王少寄酒」）、長吧台、七張高腳椅、霓虹燈、卡座、點唱機
     ========================================================= */
  const BARWOOD = { ...C3("#a05a38", "#a8664a", "#5e3524", "#a8643e"), block: "=#94603f" };
  // 窗外：晚上的馬路，一台停著的車
  const CARSIDE = (g, w, h) => { grad(g, 0, 0, w, h * .7, ["#141c3e", "#2c3870"]); [[.06, .2], [.26, .32], [.5, .18], [.72, .3]].forEach(([x, y], i) => { R(g, w * x, h * y, w * .18, h * (.7 - y), i % 2 ? "#232c56" : "#1c2448"); for (let j = 0; j < 3; j++) R(g, w * (x + .03 + j * .05), h * (y + .08), w * .025, h * .05, j === i % 3 ? "#ffd98a" : "#33406e"); }); R(g, 0, h * .7, w, h * .3, "#3a3f58"); RR(g, w * .18, h * .62, w * .6, h * .18, h * .05, "#e8e6de"); P(g, [[w * .3, h * .63], [w * .36, h * .5], [w * .6, h * .5], [w * .68, h * .63]], "#8fa8c8"); [.32, .64].forEach(x => O(g, w * x, h * .8, h * .055, "#20232e")); R(g, w * .76, h * .66, w * .03, h * .05, "#ff6a5a"); };
  room("bar", "bar", (k, ph) => {
    const C = k.o.clip, WL = { ...C3("#8a4f44", "#96604f", "#5a3430", "#9a5c4c"), block: "=#7c4a42" }, LOW = { h: 20, c: BARWOOD, kind: "panel", rail: BARWOOD };
    k.room({ h: 64, wall: { c: WL, pat: "stripe", pc: { ...C3("#965a4e", "#a16a5a", "#663d38", "#a56757"), block: "=#8a564c" }, base: "#3f2620", crown: "#c98f5a", dado: LOW }, floor: { kind: "plank", c: { ...C3("#b5784e", "#b98560", "#7a4e33", "#bd8154"), block: "=#a57a58" }, vary: .08 }, lip: BARWOOD, ...pale(k, "#b0705c", "#b0744e", { h: 20, kind: "panel" }), gap: [[148, 188]], win: [{ x: 254, y: 21, w: 46, h: 30, view: CARSIDE, frame: "#c98f5a", nx: 3 }] });
    k.at(80, 0, 1, 0, () => F.backbar(k, { w: 122, h: 57 })); k.mark("d26_bottles", 104, 51, 9); k.at(186, 41, .8, 0, () => F.neon(k, { t: "HARBOR", w: 62, h: 14, c: "#ff6a9a", c2: "#7ae8ff", light: { k: .5, c: "#ff8ab0" } }));
    k.at(100, 0, 38, 0, () => F.barcounter(k, { w: 172, d: 17, h: 23 })); k.at(142, 23, 35, 8, () => F.till(k, {}), .82); k.at(158, 23.1, 40, -10, () => { k.use("paper"); k.box(0, 0, 0, 6, .2, 9.4, "=#fffaf0", { r: 0, seg: 1 }); k.pic(0, .24, 0, 5.8, 9, (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "7 號位", w / 2, h * .11, h * .11, "#c8302a", { b: 900 }); for (let i = 0; i < 5; i++) R(g, w * .12, h * (.24 + i * .1), w * (.5 + (i % 2) * .22), h * .03, "#8f97a8"); L(g, [[w * .2, h * .88], [w * .34, h * .78], [w * .44, h * .9], [w * .6, h * .77], [w * .78, h * .86]], "#2f4fa8", h * .022); }, { lay: 1, k: 24 }); }); k.mark("o26_tab", 158, 27, 42);
    k.at(177, 23, 39, 12, () => { k.use("plain"); k.box(0, 0, 0, 5, .8, 6, "=#2f3546", { r: .3, seg: 1 }); k.box(0, .8, -.6, 3.6, .2, 3.4, "=#4f8fd8", { r: .1, seg: 1 }); k.box(0, .8, 2.2, 3.4, .2, .8, "=#e8c46a", { r: 0, seg: 1 }); }); k.mark("dash26_bar", 177, 28, 41); [44, 55, 66, 77].forEach((x, i) => k.at(x, 23, 37 + (i % 2) * 1.6, 0, () => F.glass(k, { h: 6.4 })));
    // 重現：他面前排著喝空的杯子（五個威士忌杯，手上還有一個；兩個小的 shot 杯）
    if (C){ const empties = k.part(0, 0, 0, () => { [[30, 34], [37, 38.6]].forEach(([x, z]) => k.at(x, 23, z, 0, () => F.glass(k, { h: 6.4 }))); [[49, 42], [54, 39.4]].forEach(([x, z]) => k.at(x, 23, z, 0, () => F.glass(k, { h: 3.8 }))); }); k.tick((t, o) => { empties.visible = !!o.drunk; }); } k.at(118, 23, 39, 0, () => F.glass(k, { h: 5.6, fill: "#d8902f", lv: .4 }));
    for (let i = 0; i < 7; i++) k.at(28 + i * 24, 0, 57, i * 17, () => F.barstool(k, { dent: i === 0 ? 1 : 0 })); k.mark("o26_seat7", 28, 20, 60);
    // 兩張面對面的卡座、一張小桌子、點唱機
    k.at(256, 0, 13, 0, () => F.booth(k, { w: 44, d: 13, h: 27, c: "#b0443e", wood: BARWOOD })); k.at(256, 0, 33, 0, () => F.table(k, { w: 38, d: 14, h: 17, c: BARWOOD })); k.at(256, 0, 53, 180, () => F.booth(k, { w: 44, d: 13, h: 27, c: "#b0443e", wood: BARWOOD })); k.at(250, 17, 33, 0, () => { k.use("glass"); k.turn(0, 0, 0, [[0, 0], [2.4, 0], [2.6, 3.4], [2, 4], [0, 4]], "=#ff9a6a", { seg: 18, mat: "glow" }); k.light(0, 4, 0, { k: .16, c: "#ffb46a", s: 26, a: .3 }); });
    k.at(218, 0, 10, 0, () => F.jukebox(k, {})); k.put("plant", 12, 14, { size: .8, kind: "palm", pot: "#c98f5a" });
    // 吧台上面三盞小吊燈
    [36, 84, 130].forEach((x, i) => k.hang(() => k.at(x, 58, 14, 0, () => { k.use("metal"); k.rod([0, 2, 0], [0, 9, 0], .35, "=#3a3036"); k.turn(0, -1.6, 0, [[4.6, 0], [4, 2.2], [1.6, 4], [0, 4.2]], "=#e2b04a", { seg: 24 }); k.ball(0, -1, 0, 2.1, 2, 2.1, "#ffe6a8", { a: 14, b: 10, mat: "glow" }); if (i !== 1) k.light(0, -3, 6, { k: .42, c: "#ffcf8a", s: 74, a: .3 }); })));
    return { night: () => true, nightL: { key: "#ffdfb4", k: .56, sky: "#d8c4d4", land: "#8a6a5c", h: .68, env: .44 }, stand: { o26_seat7: [46, 129], o26_tab: [156, 129], dash26_bar: [196, 126], d26_bottles: [104, 129] },
      poses: C ? [] : [{ at: [90, 68], as: "idle", x: 92, z: 20, up: k.v(7, 3), head: 0 }], hold: (q, o) => q.id === "bartender" && !o.clip ? "stand+polish@glass" : null };
  });

  /* =========================================================
     地方法院三樓的走廊（晚上）：庭期表、一排長椅、第三法庭的門
     ========================================================= */
  const TIMETABLE = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); R(g, 0, 0, w, h * .2, "#3f5f9a"); T(g, "庭　期　表", w / 2, h * .11, h * .115, "#ffffff", { b: 900 }); T(g, "21:30　第三法庭", w / 2, h * .37, h * .115, "#c8302a", { b: 900 }); T(g, "羈押訊問", w / 2, h * .56, h * .125, "#2b3350", { b: 900 }); T(g, "被告：劉○來", w / 2, h * .77, h * .11, "#2b3350", { b: 800 }); };
  const ESTIMATE = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .16, "#6fb0c4"); T(g, "手術費用估價單", w / 2, h * .09, h * .085, "#ffffff", { b: 900 }); for (let i = 0; i < 4; i++) R(g, w * .1, h * (.26 + i * .1), w * (.6 + (i % 2) * .16), h * .03, "#a9b2c0"); T(g, "1,280,000", w * .56, h * .78, h * .12, "#c8302a", { b: 900 }); };
  // 最後推理：長椅上坐著兩個人，其他人站著；小吳在你旁邊
  const VERDICT = o => cast(o, "aqi"), SEATS26 = { _you: { x: 76, z: 62, head: 66 }, liu: { x: 104, z: 20, head: 16, seat: "sitCuff", mood: "sad" }, zijie: { x: 150, z: 20, head: -10, seat: "sit" }, wangdong: { x: 186, z: 34, head: -46 }, su: { x: 214, z: 52, head: -58, pose: "stand+carry@case" }, aqi: { x: 243, z: 34, head: -60 } };
  room("court", "chall", (k, ph) => {
    const o0 = k.o, C = o0.clip, WL = C3("#efe6d6", "#f0e8da", "#dbd1be", "#f4e8d0"), WD = C3("#b5794a", "#ba8358", "#8a5a36", "#bd8454"), DADO = { h: 19, c: WD, kind: "panel", rail: WD };
    k.room({ h: 66, wall: { c: WL, base: "#6a4630", crown: "#fff8ea", dado: DADO }, floor: { kind: "terrazzo", c: C3("#dcd6cc", "#dfd9d0", "#c3bcb0", "#e4dac6") }, lip: WD, ...pale(k, "#f4e8d2", "#d0a47c", { h: 19, kind: "panel" }), holes: [[200, 250, 0, 45]], ways: [{ side: "L", at: [28, 58], H: 45, kind: "none", frame: WD, beyond: "#d8cdb8", deep: 14 }], win: [{ x: 281, y: 22, w: 30, h: 30, view: SKY3.win("night", "city"), frame: "#fff8ea", nx: 2 }] });
    [72, 156, 240].forEach(x => ceil(k, x, 40, .74, "#fff2dc"));
    // 第三法庭：厚重的對開木門，門縫底下透出一道光
    k.doubleDoor(200, 250, 45, { c: WD, frame: WD, glass: 0, beyond: "#ffe8b8", deep: 12 }); k.use("plain"); k.box(225, .1, 1.6, 47, .9, .8, "#ffedb8", { r: .1, seg: 1, mat: "glow" }); k.pic(225, .22, 8, 50, 13, cut((g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "rgba(255,232,160,.75)"); q.addColorStop(1, "rgba(255,232,160,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); }), { lay: 1, cut: 1, k: 6 }); k.at(225, 50, .5, 0, () => { k.use("gold"); k.box(0, 0, .9, 42, 10, 1.8, "gold", { r: .6, seg: 1 }); k.pic(0, .9, 1.9, 39.6, 8.2, LINES("#2f4a7e", [["第三法庭", 1, "#ffffff"]]), { k: 12 }); }); k.mark("d26_courtdoor", 225, 24, 4);
    // 庭期表：下午才貼上去的，一個角一直翹起來
    k.at(43, 21, .5, 0, () => { k.use("wood"); k.box(0, 0, .8, 38, 29, 1.6, WD, { r: .7 }); k.box(0, 1.8, 1.7, 34.4, 25.4, .4, "=#e9dcc2", { r: .1, seg: 1 }); k.pic(0, 3.4, 2.2, 29, 22, TIMETABLE, { k: 14 }); k.use("plain"); [[-14, 24], [14, 24], [-14, 4]].forEach(([x, y]) => k.box(x, y, 2.4, 4.4, 1.6, .3, "=#e8d8a0", { r: 0, seg: 1 })); const flap = k.part(14.4, 3.6, 2.4, () => { k.use("paper"); k.plate(0, 0, 0, [[-6.4, 0], [0, 6], [-4, 5.2]], .25, "=#e6dfcc", { bev: 0 }); k.box(-2.2, 1.6, .3, 4.4, 1.6, .3, "=#e8d8a0", { r: 0, seg: 1 }); }); k.tick(t => { flap.rotation.y = -.5 - Math.sin(t * 1.7) * .22; }); }); k.mark("o26_notice", 43, 47, 5);
    k.at(130, 0, 13, 0, () => F.settee(k, { w: 92, d: 19, h: 25, c: WD, cu: ["#a8584a", "#a8584a", "#a8584a"] })); if (!C) k.at(120, 11, 17, -14, () => { k.use("paper"); k.pic(0, .2, 0, 8.4, 11, ESTIMATE, { lay: 1, k: 20 }); }); k.mark("o26_bill", 118, 22, 20);
    k.put("cooler", 73, 9); k.at(188, 0, 6, 0, () => F.extinguisher(k, {})); k.put("plant", 262, 10, { size: .84, kind: "palm", pot: "#d98a5a" });
    return { ...SKY3.lit("night", "warm"), stand: { o26_notice: [44, 84], o26_bill: [114, 96], d26_courtdoor: [226, 82] },
      poses: C ? [] : [{ at: [196, 70], act: "idle", x: 194, z: 24, head: -10 }, { at: [160, 80], act: "sit", x: 160, z: 20, up: k.v(3.4, 1.8), head: 10 }, { at: [284, 76], act: "idle", x: 283, z: 20, head: -38 }, { at: [132, 104], act: "read", x: 142, z: 52, head: -20 }],
      hold: (q, o) => q.id === "liu" && !o.clip ? "stand+cuff" : null,
      dress: (p, o) => { const s = VERDICT(o) && SEATS26[p.id]; if (!s) return null; const { z, seat, pose, mood, ...at } = s, act = p.act || "idle", talking = act === "talk";
        if (seat) return act === "point" ? { ...at, y: 60 + z + 15 } : { ...at, y: 60 + z, up: k.v(3.4, 1.8), act: /cry/.test(act) ? "sitCry" : seat, talking };
        return { ...at, y: 60 + z, ...(!pose || /point|cry|clasp/.test(act) ? {} : CLIP3.pose(pose, p.L)), talking }; },
      shot: (ppl, o) => VERDICT(o) ? { x: 143, y: 60 + 36, w: 260, pitch: 12, up: 30 } : null,
      people: o => VERDICT(o) ? [actor("wu", 50, 60 + 42, { head: 56 })] : o.clip || o.cast ? [] : [actor("liuwife26", 98, 60 + 20, { L: LIUWIFE, act: "sitCuff", head: 12, mood: "sad", up: k.v(3.4, 1.8), talking: false })] };
  });

  /* =========================================================
     片段和真相動畫專用的場地：夜裡的路口（路更寬）、港濱路的直線段、匝道口、酒吧門口的街、王家的坡道
     車子都是場地的一部分：在哪裡、燈亮不亮、門開不開，由每一段的 opt 決定
     ========================================================= */
  const { at: now, within, soft, lerp, vw, pov, fade, say, either } = CLIP3.kit, set = NOTE3.setroom("junction"), SKYN = () => SKY3.light("night");
  // 車燈照在地上的光（往 +x）
  const beam = (k, z, L = 96, B = 30) => k.pic(38 + L / 2, .5, z, L, B, (g, w, h) => { g.clearRect(0, 0, w, h); const q = g.createRadialGradient(0, h / 2, h * .05, w * .28, h / 2, w * .72); [[0, .8], [.4, .36], [1, 0]].forEach(([u, a]) => q.addColorStop(u, `rgba(255,240,196,${a})`)); g.fillStyle = q; g.beginPath(); g.moveTo(0, h * .34); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(0, h * .66); g.closePath(); g.fill(); }, { lay: 1, cut: 1, lit: true, k: 4 });
  // 那台休旅車（o.suv）：{ x, z, y, ry, rz, lamp, hit, mir, open, driver }；撞過以後右邊的大燈不亮
  const SUV = k => rig(k, () => { F.bigsuv(k, { state: (t, o) => o.suv || {}, last: 1 }); S2.forEach(s => { const g = k.part(0, 0, 0, () => beam(k, s * 10), { cast: false }); k.tick((t, o) => { const q = o.suv; g.visible = !!(q && q.lamp && !(s > 0 && q.hit)); }); }); }, o => o.suv);
  // 外送機車（o.bike）：{ x, z, y, ry, rx, lit, lamp, hit, split }；掉在旁邊的外送箱（o.box）
  const BIKE = k => { rig(k, () => { F.delivbike(k, { shadow: 0, state: (t, o) => o.bike || {} }); const g = k.part(0, 0, 0, () => beam(k, 0, 60, 24), { cast: false }); k.tick((t, o) => { const q = o.bike; g.visible = !!(q && q.lamp && !q.hit); g.position.x = -22; }); }, o => o.bike); rig(k, () => { k.blob(0, 0, 22, 18); F.delivbox(k, { split: 1 }); }, o => o.box); };
  // 騎車的人：白色安全帽、綠色外送外套
  W.junC = { skin: "#e6b48a", hair: "#2a2422", hairStyle: "short", top: "#3a9a5c", coat: "#3a9a5c", bottom: "#3c4252", hat: "cap", hat3: "moto", capColor: "=#f6f4ee", d3: { coat: "=#37a861", top: "=#37a861", bottom: "=#3c4252", cut: "zip" } };
  const rider = (x, z, h = 0) => ({ at: [[x, z + 2.6, h + 12.6]], pose: "sit+ride", head: 180 });

  const XR = set("xroad", 640, 480, 68, k => { const J = JUNC(k, { n: 1, z0: 16, z1: 136, x0: 110, x1: 230, a: -560, b: 1000, front: 410, wide: 1 }); k.at(240, 1.6, 8, 0, () => F.signalpost(k, { h: 64, reach: -40, a: () => 2, b: () => 0 })); k.at(100, 1.6, 146, 0, () => F.speedsign(k, { n: 50, h: 52 }));
    [[96, 9, 1, .62], [262, 9, -1, .5], [-60, 9, 1, 0], [420, 9, 1, 0]].forEach(([x, z, arm, a]) => k.at(x, 1.6, z, 0, () => F.streetLamp(k, { h: 66, arm, c: "#6a7488", light: { k: a, s: 80, on: o => !(o.red && x === 262) } }))); k.light(243, 50, 30, { k: .7, c: "#ff5a48", s: 64, a: .5, gc: "#ff4a40", on: o => !!o.red }); SUV(k); BIKE(k); return { ...SKYN() }; });
  // 港濱路的直線段：同方向兩線道，左邊是房子、右邊是海堤；車子和鏡頭一起往 +x 開
  const LONG = set("long", 2000, 300, 62, k => { const A = -160, B = 2300, m = (A + B) / 2, w = B - A, flat = { r: 0, seg: 1 }, q = K.rng(21); k.pic(2280, -90, 60, 3000, 480, SKY3.far("night", "city"), { far: true, ry: -90, k: 1 }); k.floor({ kind: "asphalt", c: C3("#767a88", "#7d808c", "#5b5f6b", "#838799"), x0: A, x1: B, z0: -64, z1: 154, slab: 0 }); k.use("stone"); k.box(m, 0, -72, w, 2, 16, "=#b9b2a8", { r: .3, seg: 1 }); k.box(m, 0, 162, w, 2, 16, "=#b9b2a8", { r: .3, seg: 1 }); k.box(m, 0, 172, w, 13, 5, "=#a8a6ac", { r: .5, seg: 1 }); k.box(m, 0, 58, w, 5, 3, "=#c8c4bc", { r: .4, seg: 1 }); k.use("noline"); for (let x = A + 10; x < B; x += 44) [-3, 106].forEach(z => k.box(x, .05, z, 24, .16, 2.4, "=#f4f1e8", flat)); [66, 148].forEach(z => k.box(m, .05, z, w, .16, 1.8, "=#f4f1e8", flat));
    k.use("plain"); k.box(m, -8, 420, w, .8, 490, "=#22315c", { ...flat, mat: "water" }); for (let x = A, i = 0; x < B; i++){ const a = 70 + q() * 50, H = 70 + q() * 90, c = ["=#4b4668", "=#3f4a70", "=#584a62"][i % 3]; k.use("wall"); k.box(x + a / 2, 0, -108, a - 4, H, 50, c, { r: 1, seg: 1 }); k.use("plain"); for (let y = 14; y < H - 10; y += 19) for (let j = 0; j < 3; j++) if (q() > .5) k.box(x + a * (.22 + j * .28), y, -82.6, 9, 10, .8, q() > .4 ? "=#ffd98a" : "=#f2b06a", { ...flat, mat: "glow" }); x += a; }
    for (let x = 0; x < B; x += 150) k.at(x, 2, 160, -90, () => F.streetLamp(k, { h: 74, arm: -1, c: "#6a7488", light: { k: 0, s: 36, a: .16 } })); k.light(0, 52, 100, { k: .55, c: "#ffe2a8", s: 0, a: 0 }); const L1 = k.lamps[k.lamps.length - 1]; k.tick((t, o) => { if (o.suv){ L1.x = o.suv.x - 46; L1.z = o.suv.z; L1.y = 40; } L1.k = o.lampk ?? .3; }); SUV(k); return { night: () => true, nightL: { key: "#b4c0f2", k: .5, sky: "#8f9ee0", land: "#5f5c88", h: .62, env: .4 } }; });
  // 往聯絡道的匝道口：右邊開始往上爬，路邊一塊綠色的大路牌，後面是夜裡的港口
  const RAMP = set("ramp", 560, 320, 62, k => { const AS = C3("#767a88", "#7d808c", "#5b5f6b", "#838799"), flat = { r: 0, seg: 1 }, part = (a, b) => { k.floor({ kind: "asphalt", c: AS, x0: a, x1: b, z0: 14, z1: 132, slab: 0 }); k.use("stone"); [[10, 12], [136, 7]].forEach(([z, h]) => { k.box((a + b) / 2, 0, z, b - a, h, 7, "=#c2bfba", { r: .8, seg: 1 }); for (let x = a + 8; x < b; x += 26) k.box(x, h * .3, z + 3.7, 11, h * .34, .4, "=#ffb52e", { r: .1, seg: 1, mat: "glow" }); }); k.use("noline"); for (let x = a + 12; x < b; x += 30) k.box(x, .04, 73, 16, .16, 2.2, "=#f4f1e8", flat); };
    around(k, "night", "city", 200, -90, 480); k.floor({ kind: "grass", c: C3("#7fb06c", "#8ab878", "#5f8f50", "#8cb870"), x0: -300, x1: 900, z0: -150, z1: 8, slab: 0 }); part(-300, 210); k.tilt(210, 0, 0, 0, 0, 5, () => part(0, 500)); k.floor({ kind: "asphalt", c: AS, x0: -300, x1: 900, z0: 140, z1: 330, y: -.2, slab: 0 });
    k.at(228, 0, -2, 0, () => F.gantrysign(k, { w: 104, h: 72 })); [[118, 1, .8], [-80, 1, 0]].forEach(([x, arm, a]) => k.at(x, 0, 2, 0, () => F.streetLamp(k, { h: 70, arm, c: "#6a7488", light: { k: a, s: 100 } }))); k.light(128, 30, 150, { k: .7, c: "#fff2d0", s: 0, a: 0 }); const L1 = k.lamps[k.lamps.length - 1]; k.tick((t, o) => { L1.k = o.truck ? .85 : .12; }); const g = k.part(0, 0, 0, () => [104, 152].forEach(x => k.at(x, 0, 206, 90, () => beam(k, 0, 120, 44))), { cast: false }); k.tick((t, o) => { g.visible = !!o.truck; }); SUV(k); return { ...SKYN() }; });
  // 港灣酒吧門口：紅線、霓虹燈、玻璃門；老闆的車停在對面
  const BARSIDE = (g, w, h) => { grad(g, 0, 0, w, h, ["#6a3a30", "#a05a3a"]); for (let r = 0; r < 2; r++){ R(g, 0, h * (.3 + r * .2), w, h * .015, "#ffd98a"); for (let i = 0; i < 9; i++) RR(g, w * (.04 + i * .108), h * (.17 + r * .2), w * .055, h * .13, w * .012, ["#e0a03a", "#5fa86a", "#c8463e", "#6f9ad0"][(i + r) % 4]); } R(g, 0, h * .66, w, h * .34, "#5a2e24"); [.24, .72].forEach(x => { O(g, w * x, h * .05, h * .05, "#ffe6a8"); }); };
  const STREET = set("street", 520, 330, 62, k => { const BR = C3("#7a4a3c", "#84564a", "#55342b", "#8a5646"), GR = C3("#8d93a6", "#969bab", "#6d7386", "#9a9fb4"), flat = { r: 0, seg: 1 }; k.outdoor({ h: 64, z0: -8, far: SKY3.far("night", "city"), fz: -90, fy: -10, fh: 160, out: 160 }); k.floor({ kind: "asphalt", c: C3("#767a88", "#7d808c", "#5b5f6b", "#838799"), x0: -260, x1: 620, z0: 30, z1: 330, slab: 0 }); k.use("stone"); k.box(180, -.6, 15, 880, 1.9, 30, "=#c6bfb4", { r: .5, seg: 1 }); k.floor({ kind: "paving", c: C3("#cfc6ba", "#d2cabf", "#b3aa9e", "#d8cdb8"), size: 17, x0: -260, x1: 620, z0: 1, z1: 28, y: 1.6, slab: 0 }); k.use("noline"); k.box(180, .04, 34, 880, .16, 2.2, "=#e2453a", flat); for (let x = -250; x < 620; x += 30) k.box(x, .04, 140, 17, .16, 2.4, "=#f4f1e8", flat);
    k.wallRun({ a: -260, b: 122, h: 64, c: GR, pat: "siding", base: "#6a6458", crown: "#b8b4bc" }); k.wallRun({ a: 122, b: 284, h: 64, c: BR, pat: "board", base: "#3f2620", crown: "#c98f5a", open: [[214, 246, 0, 45]] }); k.wallRun({ a: 284, b: 620, h: 64, c: GR, pat: "siding", base: "#6a6458", crown: "#b8b4bc" }); [[20, 60], [90, 50], [330, 70]].forEach(([x, w]) => k.at(x, 1.6, 1.4, 0, () => F.shutter(k, { w, h: 42, down: 1, c: "#9aa2ac" })));
    k.tall(() => k.at(0, 63, 0, 0, () => { [[-260, 122, GR], [122, 284, BR], [284, 620, GR]].forEach(([a, b, c], j) => { k.wallRun({ a, b, h: 70, c, pat: "siding", base: 0, crown: "#b8b4bc" }); for (let x = a + 34, i = 0; x < b - 20; x += 54, i++){ const on = (i * 3 + j) % 4 === 0; k.pic(x, 14, 1.4, 28, 28, (g, w, h) => { grad(g, 0, 0, w, h, on ? ["#ffe6a4", "#f6bd6c"] : ["#26345e", "#3a4a78"]); R(g, w * .47, 0, w * .06, h, "#5a6078"); }, { lit: on ? 1 : 0, k: 4 }); } }); }));
    k.use("wood"); k.box(168, 12, .8, 74, 27, 1.6, "=#c98f5a", { r: .5, seg: 1 }); k.pic(168, 13.4, 1.8, 70, 24, BARSIDE, { lit: 1, k: 6 }); k.at(172, 45, 1, 0, () => F.neon(k, { t: "HARBOR", w: 76, h: 16, c: "#ff6a9a", c2: "#7ae8ff", light: { k: .55, c: "#ff9ac0" } })); k.doorway(214, 246, 45, { kind: "glass", c: "gold", frame: "#c98f5a", beyond: "#e8a05a", deep: 20, view: BARSIDE }, "bar"); k.light(230, 34, 14, { k: .5, c: "#ffc98a", s: 60, a: .3 });
    [[84, 1, .5], [330, -1, .34]].forEach(([x, arm, a]) => k.at(x, 1.6, 24, 0, () => F.streetLamp(k, { h: 72, arm, c: "#6a7488", light: { k: a, s: 80 } }))); SUV(k); return { ...SKYN() }; });
  // 王家的坡道：鏡頭在馬路對面；2 號車位的跑車沒有動過；o.tow＝早上的拖吊車（後面吊著休旅車）
  const HILL = set("hill", 480, 330, 62, k => { const n = k.o.night !== false, sky = SLOPE(k, { n, clip: 1, gate: (t, o) => o.gate ?? 1 }); k.at(116, 0, 41, -90, () => F.sportscar(k, { dusty: 1 })); if (n) k.light(60, 46, 60, { k: .4, c: "#ffe2b0", s: 0, a: 0 }); SUV(k); rig(k, () => F.towtruck(k, {}), o => o.tow); return { ...sky }; }, o => o.night !== false);
  const upHill = x => x < 100 ? (x - 100) * Math.tan(4 * D) : 0;

  /* ---------- 八段片段 ---------- */
  const NT = { tall: 1, night: true }, OUT = {};
  // 車子裡往外拍：下面看得到引擎蓋的上緣
  const hood = CG3.hood26 = (g, w, h, c) => { const q = g.createLinearGradient(0, h * .84, 0, h); q.addColorStop(0, c); q.addColorStop(1, "#0c0f1a"); g.fillStyle = q; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .95); g.quadraticCurveTo(w * .5, h * .83, w, h * .95); g.lineTo(w, h); g.closePath(); g.fill(); g.strokeStyle = "rgba(190,206,240,.35)"; g.lineWidth = h * .006; g.beginPath(); g.moveTo(0, h * .95); g.quadraticCurveTo(w * .5, h * .83, w, h * .95); g.stroke(); };
  // 放大的車牌：只看得清楚前面幾個字
  const plateCard = (g, w, h, u) => { const W0 = w * .36, H0 = h * .25, X = w * .61, Y = h * .5; g.save(); g.globalAlpha = u; R(g, X - h * .012, Y - h * .012, W0 + h * .024, H0 + h * .024, "#0b0f16"); RR(g, X, Y, W0, H0, H0 * .1, "#eef1f2"); g.strokeStyle = "#2b3350"; g.lineWidth = H0 * .035; g.strokeRect(X + H0 * .07, Y + H0 * .08, W0 - H0 * .14, H0 * .84); T(g, "BKV-80", X + W0 * .06, Y + H0 * .54, H0 * .52, "#20263a", { a: "left", b: 900 }); for (let i = 0; i < 26; i++){ const x = X + W0 * (.66 + (i * .37 % 1) * .27), y = Y + H0 * (.2 + (i * .61 % 1) * .58); R(g, x, y, W0 * .1, H0 * .06, i % 2 ? "rgba(80,90,110,.42)" : "rgba(238,241,242,.75)"); } R(g, X, Y + H0 + h * .012, w * .1, h * .06, "#0b0f16"); T(g, "放大", X + w * .05, Y + H0 + h * .044, h * .042, "#f2f8f4", { b: 700 }); g.restore(); };
  const suvAt = (x, z, more) => ({ x, z, y: 0, ry: 0, lamp: 1, driver: 1, ...more }), DOWN = { x: 232, z: 118, y: 5.6, ry: 14, rx: 84, hit: 1, split: 1 }, LOST = { x: 262, z: 138, ry: -20 };
  const TRUCKCAM = pov(38, 35, 121, -76, 11, 43, 68), LINCAM = pov(12, 56, 31, -58, 25, 46, 68), TAXICAM = pov(196, 23, 268, 3, 4, 42, 68);
  const DOORCAM26 = pov(236, 32, 236, 36, 7, 48, 62), OWNERCAM = pov(150, 27, 236, -6, 6, 36, 62);
  // 甩著一串鑰匙；扶著車門、扶著車頂
  Object.assign(CLIP3.ARM, { keyswing26: { t: .24, item: "key", k: [{ sF: 26, eF: 78, tF: -20, oF: 8 }, { sF: 30, eF: 92, tF: 30, oF: 8 }, { sF: 26, eF: 78, tF: 60, oF: 8 }, { sF: 24, eF: 66, tF: 10, oF: 8 }] }, leanon26: { t: 1.3, get k(){ const a = high() ? 24 : 0; return [{ sF: 74 + a, eF: 8, lean: 9, hx: 14 }, { sF: 78 + a, eF: 6, lean: 12, hx: 18, bob: -.3 }]; } } });
  const high = () => /toy|block/.test(E3.style), choose = (pick, all) => Object.fromEntries([...new Set(all.flatMap(Object.keys))].map(n => [n, (...p) => { const f = pick(p.find(v => v && v.beat) || { A: {}, beat: {} })[n]; return typeof f === "function" ? f(...p) : f; }]));
  const LANE = 92;
  // ① 小貨車：機車從右邊慢慢騎進路口；左邊兩道車燈衝進來；往前開走，煞車燈沒有亮
  const TRUCK26 = CLIP3.cuts({
    "01:52:08": q => { const z = lerp(236, 158, q.k); return { room: XR, view: TRUCKCAM, opt: { ...NT, bike: { x: 205, z, ry: 90, lit: 1, lamp: 1 } }, who: { junC: rider(205, z) } }; },
    "01:52:12": q => { const z = lerp(158, 124, q.k); return { room: XR, view: TRUCKCAM, opt: { ...NT, bike: { x: 205, z, ry: 90, lit: 1, lamp: 1 }, suv: suvAt(lerp(-250, 118, q.k ** 1.15), LANE) }, who: { junC: rider(205, z) } }; },
    "01:52:13": q => { const hit = q.k > .24, x = lerp(118, 214, q.k); return { room: XR, view: TRUCKCAM, flash: [.24], opt: { ...NT, bike: hit ? DOWN : { x: 205, z: 122, ry: 90, lit: 1, lamp: 1 }, box: hit ? LOST : null, suv: suvAt(x, LANE, { hit }) }, who: hit ? {} : { junC: rider(205, 122) } }; },
    "01:52:14": q => ({ room: XR, view: TRUCKCAM, opt: { ...NT, bike: DOWN, box: LOST, suv: suvAt(lerp(214, 740, q.k ** 1.1), LANE, { hit: 1 }) }, who: {} })
  }, {});
  // ② 林記門口：一小角馬路；右邊一道白光；引擎聲越來越遠
  const LIN26 = CLIP3.cuts({
    "01:52:12": () => ({ room: XR, view: LINCAM, opt: NT, who: {} }), "01:52:13": () => ({ room: XR, view: LINCAM, opt: NT, flash: [.42], who: {} }),
    "01:52:14": q => ({ room: XR, view: LINCAM, opt: { ...NT, suv: suvAt(lerp(250, 760, q.k), LANE, { hit: 1 }) }, who: {} })
  }, { over: (g, w, h, q) => { const u = now(q) === "01:52:13" ? fade(q.k, 0, 1.4) : now(q) === "01:52:12" ? within(q.k, .7, 1) * .35 : 0; if (u > 0){ const G = g.createRadialGradient(w, h * .5, 0, w, h * .5, w * .62); G.addColorStop(0, `rgba(255,252,236,${.95 * u})`); G.addColorStop(1, "rgba(255,252,236,0)"); g.fillStyle = G; g.fillRect(0, 0, w, h); } } });
  // ③ 計程車：停在海港街，前面是綠燈
  const TAXI26 = CLIP3.cuts({
    "01:52:00": q => { const u = q.k, x = lerp(236, 208, soft(u)), z = lerp(244, 134, u); return { room: XR, view: TAXICAM, opt: { ...NT, bike: { x, z, ry: 96, lit: 1, lamp: 1 } }, who: { junC: rider(x, z) } }; },
    "01:52:11": q => { const z = lerp(132, 126, q.k); return { room: XR, view: TAXICAM, opt: { ...NT, bike: { x: 206, z, ry: 90, lit: 1, lamp: 1 }, suv: suvAt(lerp(-300, 118, q.k), LANE) }, who: { junC: rider(206, z) } }; },
    "01:52:12": q => ({ room: XR, view: TAXICAM, opt: { ...NT, bike: { x: 206, z: 125, ry: 90, lit: 1, lamp: 1 }, suv: suvAt(lerp(118, 148, soft(q.k)), LANE) }, who: { junC: rider(206, 125) } })
  }, { over: (g, w, h, q) => { hood(g, w, h, "#d8a62c"); if (now(q) === "01:52:12") plateCard(g, w, h, within(q.k, .3, .42)); } });
  // ④ 簡依婷：開在那台車後面
  const chase = (q, x0, v, gap, z, more) => { const x = x0 + v * q.k; return { room: LONG, view: pov(x, 27, 118, -90, 5.4, 37, 62), opt: { ...NT, ...more, suv: suvAt(x + gap, z, more && more.suv) }, who: {} }; }, sway = (q, a, b) => { const u = soft(q.k); return { z: lerp(a, b, u), ry: -Math.sin(Math.PI * Math.min(1, q.k)) * (b - a) * .16 }; };
  const NURSE26 = CLIP3.cuts({
    "01:49:30": q => { const s = sway(q, 86, 130); return chase(q, 60, 700, 170, s.z, { suv: { ry: s.ry } }); }, "01:49:40": q => { const s = sway(q, 130, 88); return chase(q, 760, 520, 170, s.z, { suv: { ry: s.ry } }); },
    "01:50:10": q => { const k = .5 + .9 * Math.max(0, Math.sin(q.k * Math.PI * 3)) ** 2, c = chase(q, 300, 560, 128, 112, { lampk: k }); return { ...c, split: [{ room: LONG, who: [], view: c.view, opt: c.opt, rect: [0, 0, 1, 1] }, ...(q.k > .22 ? [{ room: LONG, who: [], opt: c.opt, view: pov(300 + 560 * q.k, 27, 118, -85, .4, 10.4, 62, 1.42), rect: [.57, .1, .41, .52], name: "放大" }] : [])] }; },
    "01:51:58": q => chase(q, 200, 420, 150 + 1100 * q.k ** 1.7, 112, {})
  }, { over: (g, w, h, q) => hood(g, w, h, "#7fb8c4") });
  // ⑤ 聯結車、相機：匝道口
  const climb = x => x > 210 ? { y: (x - 210) * Math.tan(5 * D), rz: 5 } : {}, gone = x => suvAt(x, 100, { hit: 1, mir: "gone", ...climb(x) }), hang = x => suvAt(x, 100, { hit: 1, mir: "hang", ...climb(x) });
  const CABCAM = pov(128, 50, 246, -2, 6, 38, 62), HECAM = pov(244, 37, 226, 41, 6, 38, 62);
  const shaky = q => { const t = q.k * (q.beat.d || 3) + (now(q) === "01:52:21" ? 3 : now(q) === "01:52:23" ? 6.5 : 0); return { ...HECAM, up: HECAM.up + Math.sin(t * 5.1) * .5 + Math.sin(t * 2.3) * .7, yaw: HECAM.yaw + Math.sin(t * 3.7) * .5, roll: Math.sin(t * 1.9) * .7 }; };
  const RAMP26 = CLIP3.cuts({
    "01:52:30": q => ({ room: RAMP, view: CABCAM, opt: { ...NT, truck: 1, suv: gone(lerp(-210, 100, q.k)) }, who: {} }),
    "01:52:31": q => { const opt = { ...NT, truck: 1, suv: gone(lerp(100, 132, q.k)) }; return { room: RAMP, view: CABCAM, opt, split: [{ room: RAMP, who: [], view: CABCAM, opt, rect: [0, 0, 1, 1] }, ...(q.k > .2 ? [{ room: RAMP, who: [], opt, view: pov(128, 50, 246, (128 - lerp(100, 132, q.k)) * .35, 10.8, 12.6, 62, 1.5), rect: [.6, .08, .385, .46], name: "放大" }] : [])], who: {} }; },
    "01:52:33": q => ({ room: RAMP, view: CABCAM, opt: { ...NT, truck: 1, suv: gone(lerp(132, 560, q.k ** 1.2)) }, who: {} })
  }, { over: (g, w, h) => hood(g, w, h, "#4f6a9a") });
  const HE26 = CLIP3.cuts({
    "01:52:20": q => ({ room: RAMP, view: shaky(q), opt: { ...NT, suv: hang(lerp(-260, 70, q.k)) }, who: {} }),
    "01:52:21": q => { const x = lerp(70, 116, q.k), opt = { ...NT, suv: hang(x) }; return { room: RAMP, view: shaky(q), opt, split: [{ room: RAMP, who: [], view: shaky(q), opt, rect: [0, 0, 1, 1] }, ...(q.k > .3 ? [{ room: RAMP, who: [], opt, view: pov(244, 37, 226, lerp(50, 43, q.k), 6.4, 13.5, 62, 1.5), rect: [.6, .08, .385, .46], name: "放大" }] : [])], who: {} }; },
    "01:52:23": q => ({ room: RAMP, view: shaky(q), opt: { ...NT, suv: hang(lerp(116, 560, q.k ** 1.2)) }, who: {} })
  }, {});
  // ⑥ 酒吧老闆的車：停在對面，正對著紅線上那台休旅車
  const PARK = more => ({ x: 164, z: 58, y: 0, ry: 180, ...more }), ATDOOR = [177, 82, 0], INSIDE = [168, 64, 3];
  const BAR26 = CLIP3.cuts({
    "01:35:50": q => ({ room: STREET, view: OWNERCAM, opt: { ...NT, suv: PARK() }, door: within(q.k, .02, .14) - within(q.k, .4, .55), who: { zijieC: q.k < .06 ? null : { at: [[230, -14, 1.6], [230, 18, 1.6], [224, 54, 0], [212, 84, 0]], u: within(q.k, .1, .98), pose: "stand+keyswing26" } } }),
    "01:36:05": q => ({ room: STREET, view: OWNERCAM, opt: { ...NT, suv: PARK() }, who: { zijieC: { at: [[212, 84, 0], ATDOOR], u: within(q.k, 0, .3), pose: q.k < .3 ? "stand+keyswing26" : "stand+leanon26", head: q.k < .3 ? undefined : 200, turn: 0 } } }),
    "01:36:12": q => { const u = q.k, on = within(u, .42, .74); return { room: STREET, view: OWNERCAM, opt: { ...NT, suv: PARK({ open: within(u, .06, .3) - within(u, .8, .98), driver: u > .76 }) }, who: { zijieC: u > .76 ? null : { at: [ATDOOR, [176, 74, 0], INSIDE], u: on, pose: on < .7 ? "stand+reach" : "sit+none", head: on < .1 ? 190 : -90 } } }; },
    "01:36:40": q => ({ room: STREET, view: OWNERCAM, opt: { ...NT, suv: PARK({ x: lerp(164, -240, soft(within(q.k, .34, 1)) ** 1.3), lamp: q.k > .12, driver: 1 }) }, who: {} })
  }, {});
  // ⑦ 鄰居的車：停在坡道上，看得到王家的大門
  const drive = x => ({ x, z: 168, y: upHill(x), ry: 0, rz: x < 100 ? 4 : 0, lamp: 1, hit: 1, mir: "hang", driver: 1 }), BAY1 = more => ({ x: 52, z: 42, y: 0, ry: 90, hit: 1, mir: "hang", ...more }), TOHOUSE = [[22, 52, 0], [22, 90, 0], [92, 92, 0], [150, 84, 0], [236, 34, 0], [252, 10, 0], [252, -12, 0]];
  const HILL26 = CLIP3.cuts({
    "02:16:40": q => ({ room: HILL, view: DOORCAM26, opt: { ...NT, gate: within(q.k, .2, .7), suv: drive(lerp(-130, 48, q.k)) }, who: {} }),
    "02:16:52": q => { const u = soft(q.k), a = u * 90 * D; return { room: HILL, view: DOORCAM26, opt: { ...NT, suv: { ...drive(0), y: 0, rz: 0, x: 48 + Math.sin(a) * 60, z: 168 - (1 - Math.cos(a)) * 60 - within(q.k, .6, 1) * 22, ry: u * 90 } }, who: {} }; },
    "02:17:30": q => { const u = q.k, out = within(u, .24, .42); return { room: HILL, view: DOORCAM26, opt: { ...NT, suv: BAY1({ open: within(u, .04, .2), driver: u < .24 }) }, who: { zijieC: u < .24 ? null : { at: [[44, 46, 3], [28, 50, 0], [22, 52, 0]], u: out, pose: out < .4 ? "sit+none" : out < 1 ? "stand+none" : u < .9 ? "stand+leanon26" : "tipsy", head: out < 1 ? -90 : 80, turn: 0 } } }; },
    "02:17:40": q => ({ room: HILL, view: DOORCAM26, opt: { ...NT, suv: BAY1({ open: 1 - within(q.k, 0, .12) }) }, door: within(q.k, .74, .86), who: { zijieC: q.k > .97 ? null : { at: TOHOUSE, u: q.k, pose: "stand+tipsy" } } })
  }, {});

  /* ---------- 真相重現 ---------- */
  W.copC = COP;
  // 早上的拖吊車：前面吊著休旅車的車頭，順著坡道往下開
  const TOWED = x => { const at = v => ({ x: v, z: 127, y: upHill(v), ry: 180, rz: v < 100 ? -4 : 0 }), car = at(x + 98); return { tow: at(x), suv: { ...car, y: car.y + 5, rz: car.rz + 7, hit: 1, mir: "gone" } }; };
  const REDLIGHT = pov(-52, 46, 122, -75, 5.5, 32, 68), YARD = vw(126, 44, 236, 15, 30, -20), COUNTER = vw(58, 44, 134, 11, 30, 36);
  const RP26 = CLIP3.cuts({
    "01/18 23:05": q => ({ room: "bar/bar", view: COUNTER, opt: { ...NT, drunk: 1 }, who: { zijieC: { at: [[28, 57, 6.6]], pose: "sit+drink@glass", head: 128, turn: 30 }, bartender: { at: [[90, 18, 3]], pose: "stand+polish@glass", head: -30, turn: -6 } } }),
    "01:36:05": q => { const u = q.k, on = within(u, .7, .88), to = within(u, .04, .5); return { room: STREET, view: vw(190, 70, 196, 10, 30, 16), opt: { ...NT, suv: PARK({ open: within(u, .54, .66) - within(u, .9, .99), driver: u > .89 }) }, door: within(u, 0, .06) - within(u, .22, .32), who: { zijieC: u > .89 ? null : u < .54 ? { at: [[230, -10, 1.6], [230, 18, 1.6], [224, 54, 0], [212, 84, 0], ATDOOR], u: to, pose: "stand+keyswing26" } : { at: [ATDOOR, [176, 74, 0], INSIDE], u: on, pose: on < .7 ? "stand+reach" : "sit+none", head: on < .1 ? 190 : -90 } } }; },
    "01:52:12": q => { const u = q.k; if (u < .48){ const x = 120 + 900 * u; return { room: LONG, view: pov(x + 14, 44, 262, 2, 11, 32, 62), opt: { ...NT, lampk: .5, suv: suvAt(x, 104) }, who: {} }; }
      const v = within(u, .48, 1), z = lerp(196, 124, v); return { room: XR, view: REDLIGHT, flash: [.97], opt: { ...NT, red: 1, bike: { x: 205, z, ry: 90, lit: 1, lamp: 1 }, suv: suvAt(lerp(-240, 118, v), LANE) }, who: { junC: rider(205, z) } }; },
    "01:52:14": q => ({ room: XR, view: vw(250, 112, 230, 15, 22, -30), opt: { ...NT, bike: DOWN, box: LOST, suv: suvAt(lerp(250, 760, q.k ** 1.1), LANE, { hit: 1 }) }, who: {} }),
    "02:17:30": q => { const u = q.k, out = within(u, .18, .3), go = within(u, .42, .97); return { room: HILL, view: YARD, opt: { ...NT, inside: 1, suv: BAY1({ open: within(u, .04, .15) - within(u, .34, .42), driver: u < .18 }) }, door: within(u, .84, .92), who: { zijieC: u < .18 || go >= .99 ? null : u < .42 ? { at: [[44, 46, 3], [28, 50, 0], [22, 52, 0]], u: out, pose: out < .4 ? "sit+none" : "stand+none", head: -90, turn: 30 } : { at: TOHOUSE, u: go, pose: "stand+none" } } }; },
    "08:10:00": q => ({ room: HILL, view: vw(56, 112, 320, 12, 24, 8), opt: { tall: 1, night: false, ...TOWED(lerp(66, -150, q.k)) }, who: {} }),
    "14:00:00": q => { const u = q.k, walk = within(u, .1, .5); return { room: "traffic/tdesk", view: vw(204, 36, 176, 12, 32, -8), opt: { tall: 1, dooropen: within(u, 0, .1) - within(u, .5, .62) * .9 }, who: {
      liuC: { at: [[248, -14, 0], [246, 16, 0], [206, 50, 0]], u: walk, pose: walk < 1 ? "stand+none" : "stand+hold@drivercap26", head: walk < 1 ? undefined : -34, mood: "sad" }, suC: u < .16 ? null : { at: [[248, -14, 0], [247, 14, 0], [234, 40, 0]], u: within(u, .16, .54), pose: "stand+carry@case", head: u < .54 ? undefined : -30, mood: "plain" },
      copC: { at: [[160, 16, 0]], pose: u < .3 ? "stand+write" : "stand+none", head: u < .3 ? 150 : 50, turn: u < .3 ? 0 : 16 } } }; }
  }, { over: (g, w, h, q, scr) => { if (now(q) === "14:00:00") say(g, w, h, scr(206, 52, 50), "車是我開的。", fade(q.k, .56, .97), -.02, -.05); } });
  const CAM26 = { "林記 門口": LIN26, "DASHCAM 計程車": TAXI26, "DASHCAM 簡依婷": NURSE26, "DASHCAM 聯結車": RAMP26, "CAMERA 何沛恩": HE26 }, BYCAM = (def, all) => choose(q => CAM26[q.A.cam] || def, [def, ...all]);
  CLIP3.stage("junction:c26_cross", either(BYCAM(TRUCK26, [LIN26]), RP26)); CLIP3.stage("junction:c26_pov", BYCAM(TAXI26, [NURSE26, RAMP26, HE26])); CLIP3.stage("junction:c26_street", either(BAR26, RP26)); CLIP3.stage("junction:c26_hill", either(HILL26, RP26)); ["c26_bar", "c26_traffic"].forEach(n => CLIP3.stage("junction:" + n, RP26));

  /* ---------- 過場 ---------- */
  EP26.topStages = { ...EP26.topStages, c26_wang: o => { const R = EP26.world.wang.top.rooms.carport; return o.title === "王家・門口" && E3.sceneOn(R) ? { room: R } : null; } };

  /* =========================================================
     漁港・阿珠冰店門口（深夜，收工之後那一段）：兩艘漁船、拉下來的鐵門、一支漆都掉光的公共電話
     ========================================================= */
  STAGE3.stage("pierPhone", (k, o) => {
    const WL = C3("#8c97aa", "#939db0", "#6c7488", "#98a1b6"), QUAY = C3("#a7a59f", "#aca9a2", "#87857e", "#b2aea4"), BLUE = C3("#3f8fd0", "#5a9dd2", "#2f6fa8", "#4a96d6"), flat = { r: 0, seg: 1 }, blink = d => { let on = 1; k.tick(t => { on = Math.floor(t * 1.6 + d) % 2; }); return () => !on; };
    k.outdoor({ h: 66, z0: -230, far: SKY3.far("night", "harbor"), fy: -20, fh: 170, out: 160 }); k.sea("night", { x0: -260, x1: 180, z0: -230, z1: -4, y: -14, n: 26 });
    k.floor({ kind: "tile", mat: "rough", c: QUAY, size: 46, vary: .05, x0: -200, x1: 480, z0: -4, z1: 210, slab: 0 }); k.use("rough"); k.box(-22, -24, -7, 356, 24, 6, sh(k.c(QUAY), -.16), { r: .3, seg: 1 }); for (let i = 0; i < 16; i++) k.box(-190 + i * 22, .02, -5, 22, .8, 6, i % 2 ? "=#3b4152" : "=#f2c23a", { ...flat, mat: "plain" });
    // 兩艘漁船跟著水慢慢搖，桅杆上的紅燈一閃一閃
    [[56, -22, "#d8523e", 0], [122, -50, "#4a7fc0", .8]].forEach(([x, z, c, d]) => { const g = k.part(x, -8, z, () => { F.fishboat(k, { L: 70, W: 22, c }); k.use("metal"); k.rod([-6, 20, 0], [-6, 50, 0], .6, "=#aab4c2"); k.ball(-6, 51, 0, 1.5, 1.5, 1.5, "=#ff5a48", { a: 12, b: 8, mat: "glow" }); k.light(-6, 51, 0, { k: 0, s: 30, a: .55, gc: "#ff4a3a", on: blink(d) }); }); k.tick(t => { g.rotation.z = Math.sin(t * .8 + d * 3) * .022; g.position.y = Math.sin(t * .9 + d * 2) * .7; }); });
    [[-34, 6], [64, 6], [140, 6]].forEach(([x, z]) => k.at(x, 0, z, 0, () => F.bollard(k, {}))); k.at(38, 0, 26, -8, () => F.netheap(k, { w: 56, d: 26, h: 9 }));
    // 冰店：樓上一扇窗還亮著，藍招牌、鐵門拉到底；門邊一顆小燈泡、兩個保麗龍箱
    k.wallRun({ a: 156, b: 470, h: 66, c: WL, pat: "tile", pc: sh(k.c(WL), .05), base: "#5a6272", crown: "#c6ccd8", dado: { h: 14, c: C3("#5f7ea8", "#6a87ae", "#48628a", "#6e8cb6"), kind: "tile", rail: "#dfe6f0" }, open: [[172, 250, 0, 44]] }); k.at(156, 0, 0, 90, () => k.wallRun({ a: 0, b: 90, h: 66, c: sh(k.c(WL), -.08), base: "#5a6272", crown: "#c6ccd8" })); k.at(211, 1, 1.4, 0, () => F.shutter(k, { w: 78, h: 42, down: 1, c: "#8f9bb0" }));
    k.at(211, 52, 1, 0, () => { k.use("plain"); k.box(0, 0, 1, 92, 13, 2, BLUE, { r: .8, seg: 1 }); k.pic(0, .8, 2.2, 89, 11.4, (g, w, h) => { R(g, 0, 0, w, h, k.c(BLUE)); T(g, "阿珠冰店", w * .46, h * .54, h * .74, "#ffffff", { b: 900 }); O(g, w * .87, h * .56, h * .27, "#ffffff"); O(g, w * .87, h * .3, h * .1, "#ff6a7a"); P(g, [[w * .81, h * .6], [w * .93, h * .6], [w * .905, h * .92], [w * .835, h * .92]], "#ffd98a"); }, { k: 10 }); });
    k.tall(() => k.at(0, 65, 0, 0, () => { k.wallRun({ a: 156, b: 470, h: 60, c: WL, pat: "tile", pc: sh(k.c(WL), .05), base: 0, crown: "#c6ccd8" }); [186, 236, 286, 336].forEach((x, i) => { k.use("plain"); k.box(x, 14, .8, 30, 27, 1.6, "=#dfe4ec", { r: .5, seg: 1 }); k.pic(x, 15.6, 1.8, 26, 23.6, (g, w, h) => { grad(g, 0, 0, w, h, i === 1 ? ["#ffe6a4", "#f6bd6c"] : ["#1f2b50", "#33426c"]); R(g, w * .47, 0, w * .06, h, "#e6eaf0"); }, { lit: i === 1 ? 1 : 0, k: 5 }); }); }));
    k.put("wallLamp", 262, 1, { y: 40, light: { k: .5, c: "#ffd79a", s: 46, a: .34 } }); k.at(186, 0, 14, 6, () => F.foambox(k, {})); k.at(187, 12.2, 14, -5, () => F.foambox(k, { w: 22 })); k.at(284, 0, 12, 0, () => F.payphone(k, {}), 1.1); k.at(118, 0, 14, 0, () => F.streetLamp(k, { h: 78, arm: 1, c: "#6a7488", light: { k: .6, s: 64, a: .4 } }));
    const Y = z => 66 + z, more = { _you: { x: 196, y: Y(42), head: 60, turn: -12 }, heimao: { x: 238, y: Y(32), head: -48, turn: 14 } };
    return { ...SKY3.light("night"), edge: 260, row: [110, 270, 112],
      // 黑貓：先指一指那支電話，再抱著手東張西望
      dress: (p, q) => { const at = more[p.id]; if (!at) return null; const talking = p.act === "talk", line = q.line ?? 0; return { ...at, talking, ...(p.id !== "heimao" ? {} : line < 1 ? { act: "point", head: 70, turn: -40 } : line === 1 ? { ...CLIP3.pose("stand+none", p.L), head: 66 } : line === 2 ? { ...CLIP3.pose("stand+cross", p.L), mood: "worried" } : CLIP3.pose("stand+cross", p.L)) }; },
      shot: () => ({ x: 200, y: Y(22), w: 220, pitch: 10, up: 33, yaw: 14 }) };
  });
})();
