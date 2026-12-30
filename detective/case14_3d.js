/* =========================================================
   第 14 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case14_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 警局一樓第 1 天是凌晨；地下室沒有窗戶，白天晚上都是日光燈
   - 證物架、梯子、值班台、工具牆這些在 style3d/evid3.js
   ========================================================= */
(() => {
  const EP14 = typeof CASES !== "undefined" && CASES.find(c => c.id === "evroom");
  if (!EP14 || !EP14.world || !EP14.world.police || !EP14.world.police.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, RR, T, O, L, P, V: grad, bust } = ART2D, LINES = ART2D.lines, F = FURN, Y1 = 17.5, DEG = Math.PI / 180;
  const { got, ceil, C3, sheet, pinned, sticky, rows, scrib, doormat, tag } = NOTE3, room = NOTE3.room("evroom");
  const sitz = k => k.id === "paper" ? 7 : 0;      // 紙雕風的人是一張紙：坐在側著的椅子上要往前一點，才不會被椅面擋住
  // 主角站在 (x, y) 附近做某個動作（開櫃子、翻東西……）：0～1，慢慢變過去
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const lookOf = id => EP14.suspects.find(q => q.id === id).look;

  LOOK3.tailor(EP14, { cai: "zip", caiC: "zip", zhengC: "zip", ya: "open" }); EP14.looks.zhengC.d3 = { coat: "=#34507f" }; [(EP14.suspects.find(q => q.id === "tao") || {}).look, EP14.looks.taoC].forEach(q => { if (q) q.d3 = { apron: "=#46546e", top: "=#ecab86" }; });      // 圍裙深灰藍、上衣蜜桃色：不要和夥伴的顏色一樣

  // 平放在地上、桌上的一隻棉紗手套：c 顏色、tip 磨破或弄髒的指尖
  const glove = (k, c, tip) => { k.use("fabric"); k.pad(0, 0, 0, 5, 1.4, 6, c, { e1: .7, e2: .6 }); [-1.8, -.6, .6, 1.8].forEach((x, i) => { const z = -5.8 + Math.abs(x) * .5; k.rod([x, .7, -2.4], [x * 1.3, .7, z], .62, c); if (i === 1) k.rod([x * 1.24, .74, z + .9], [x * 1.3, .74, z - .1], .66, tip); }); k.rod([2.2, .7, .6], [4.6, .7, -1.4], .66, c); k.box(0, .1, 3, 5, 1.2, 1, "=#7a8ab0", { r: .3 }); };
  // 一條細細的傳輸線
  const L3 = (k, pts) => { k.use("noline"); k.tube(pts, .32, "=#f4f6f8"); };

  /* =========================================================
     澄港市警察局
     ========================================================= */
  // 地下室的光：日光燈，白天晚上都一樣
  const COOL = { key: "#f0f8f6", k: .95, sky: "#dcebea", land: "#a9b4ae", h: .95, env: .7 };
  // 淹水留下的水痕離地多高：走廊寫「大約到小腿肚上面一點」，鐵架後面的牆寫 112 公分
  const LINE = { hall: 15, shelf: 29 };
  const B1 = C3("#c2d3c6", "#c8d6cb", "#aebfb2", "#c4e6c4"), B1D = C3("#5f7268", "#687a70", "#4c5d54", "#4a7a58"), B1F = { ...C3("#a9b3b3", "#b0b9b8", "#8f999a", "#aebfb2"), block: "=#a4b0b2" }, METALD = C3("#8494a6", "#8c9aaa", "#6d7c8d");
  const STAIR = C3("#c3bba8", "#c8c1b0", "#a79f8c"), RISER = C3("#a0977f", "#a59d88", "#857d69"), RAILC = C3("#8a5a3c", "#8f6246", "#6f4730");
  // 牆上的水痕：runs＝每一段的左右兩端（門口要空出來）；左右兩邊的牆在 k.zone 裡面用
  const flood = (k, y, runs) => runs.forEach(([a, b], i) => k.pic((a + b) / 2, 1.6, .22, b - a, y + 2, ART2D.flood(y, i * 3 + Math.round(a) % 7 + 1), { cut: 1, k: 5 }));
  // 地下室的殼：淡綠色的牆、灰色磨石子地、天花板一根水管
  const b1 = (k, y, runs, o) => { k.room({ h: 60, wall: { c: B1, base: B1D, crown: sh(k.c(B1), .1) }, floor: { kind: "terrazzo", c: B1F, size: 48 }, lip: B1D, ...o }); flood(k, y, runs); const [p0, p1] = o && o.pipe || [0, k.w]; k.hang(() => { k.use("metal"); k.rod([p0, 58, 2.4], [p1, 58, 2.4], 1.2, k.c("#8b98a4")); for (let x = p0 + 26; x < p1; x += 62) k.box(x, 56.4, 1.2, 2, 3.6, 2.6, k.c("#75828e"), { r: .3, seg: 1 }); });
    // 天花板底下的通風管、紅色的消防水管（只有過場看得到這麼高；o.bare＝鏡頭貼著天花板的時候拿掉）
    k.tall(() => { const up = k.part(0, 0, 0, () => { const DU = k.c(C3("#c3cdd4", "#c9d1d7", "#a3afb9", "#b4c0c4")), lo = sh(DU, -.16); k.use("metal"); k.box(k.w / 2, 66, 7, k.w, 9.4, 11, DU, { r: .9 }); for (let x = 22; x < k.w; x += 44) k.box(x, 65.6, 7, 1.8, 10.2, 11.8, lo, { r: .3, seg: 1 }); for (let x = 44; x < k.w; x += 88) k.at(x, 67.4, 12.5, 0, () => { k.box(0, 0, 0, 24, 6.6, .8, sh(DU, .12), { r: .4, seg: 1 }); for (let i = 0; i < 4; i++) k.box(0, .9 + i * 1.4, .5, 21, .7, .5, "=#5d6b78", { r: .1, seg: 1 }); });
      k.rod([0, 62.6, 5], [k.w, 62.6, 5], 1.1, "=#d8483c"); for (let x = 66; x < k.w; x += 88){ k.rod([x, 62.6, 5], [x, 58.6, 5], .7, "=#d8483c"); k.turn(x, 57.4, 5, [[0, 0], [1.7, .2], [1.7, .8], [.6, 1.6], [0, 1.6]], "=#e8c24a", { seg: 14 }); } }); k.tick((t, o) => { up.visible = !o.bare; }); }); };
  // 天花板的日光燈
  const tubes = (k, list) => list.forEach(([x, z, q]) => ceil(k, x, z, q ?? .9, "#f2fbff"));
  // 往上的樓梯（嵌在後面的牆裡）：左邊一支扶手
  const upstairs = (k, x0, x1, wall) => { k.stairsUp({ x0: x0 + .8, x1: x1 - .8, z1: -1, n: 6, h: 36, dz: 5, c: STAIR, riser: RISER, rail: 0 }); k.use("wall"); [x0, x1].forEach((x, i) => [[-5, 57, 8], [-14, 50, 10], [-24, 43, 10]].forEach(([z, h, d]) => k.box(x, 0, z, 2, h, d, k.c(wall, i ? -.02 : -.09), { r: 0, seg: 1 }))); k.box((x0 + x1) / 2, 0, -31, x1 - x0 + 4, 44, 3, k.c(wall, -.14), { r: 0, seg: 1 }); k.tall(() => { k.use("wall"); [x0, x1].forEach(x => k.box(x, 0, -16, 2, 78, 30, k.c(wall, -.06), { r: 0, seg: 1 })); k.box((x0 + x1) / 2, 0, -31.4, x1 - x0 + 4, 78, 3, k.c(wall, -.14), { r: 0, seg: 1 }); }); k.use("wood"); k.rod([x0 + 2.4, 16, 0], [x0 + 2.4, 46, -26], 1.1, RAILC); };
  // 往下的樓梯（前面地板上的洞）：open＝哪幾邊有欄杆（X）
  const downstairs = (k, H, open) => { k.stairsDown({ x0: H[0], x1: H[2], z0: H[1], z1: H[3], dir: 1, n: 5, depth: 30, c: STAIR, wall: "#c9c2b0" }); open.forEach(x => k.railing({ x0: x, z0: H[1], x1: x, z1: k.d + 2, h: 15, c: "#7a8791", hand: RAILC, post: 0, step: 7 })); };
  const under = H => (x, z) => x > H[0] && x < H[2] && z > H[1] ? -Math.min(28, (z - H[1]) * .95) : 0;

  /* ---------- 1F 值班台：長長的櫃台、電梯、往二樓的樓梯（右後）、往 B1 的樓梯（右前） ---------- */
  const PD = CG3.pd14 = {}, HOLE1 = [240, 40, 292, 90], CREAM = C3("#f4ead0", "#f5ecd6", "#e4d8ba"), TAN = C3("#d2ab7c", "#d6b288", "#b08a5e"), KHAKI = C3("#d8cdb4", "#dbd1bb", "#c4b89c");
  const HIKE = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); grad(g, 0, 0, w, h * .46, ["#8ed0f2", "#dff3fb"]); P(g, [[0, h * .46], [w * .3, h * .16], [w * .56, h * .46]], "#4f9a58"); P(g, [[w * .36, h * .46], [w * .7, h * .22], [w, h * .46]], "#6fb868"); O(g, w * .84, h * .11, h * .05, "#ffd24a"); T(g, "員工健行", w / 2, h * .58, h * .13, "#2b2f45", { b: 900 }); T(g, "10/18", w / 2, h * .76, h * .16, "#d8342a", { b: 900 }); T(g, "歡迎攜眷參加", w / 2, h * .91, h * .075, "#5a6478", { b: 700 }); };
  const SIGNUP = (g, w, h) => { R(g, 0, 0, w, h, "#f3fbef"); R(g, 0, 0, w, h * .16, "#3f8a5a"); T(g, "報 名 表", w / 2, h * .085, h * .1, "#ffffff", { b: 900 }); T(g, "鄭國華", w * .5, h * .29, h * .17, "#1f3a7a", { b: 900 }); for (let i = 1; i < 6; i++){ R(g, w * .08, h * (.24 + i * .13), w * .84, h * .008, "#a8bcae"); if (i > 1 && i < 5) R(g, w * .22, h * (.17 + i * .13), w * (.3 + i % 2 * .12), h * .04, "#7a86a0"); } };
  const DUTYLOG = (g, w, h) => { R(g, 0, 0, w, h, "#1f3a5a"); R(g, 0, 0, w, h * .18, "#2f62b8"); T(g, "受理紀錄 9/25", w / 2, h * .1, h * .12, "#ffffff", { b: 900 }); [["01:31", "遺失物"], ["01:57", "違規停車"], ["02:03", "B1 巨響"], ["02:11", "通報 119"]].forEach(([a, b], i) => { const y = h * (.31 + i * .18); if (i % 2) R(g, 0, y - h * .085, w, h * .17, "rgba(255,255,255,.08)"); T(g, a, w * .06, y, h * .12, "#8fd0ff", { a: "left", b: 800 }); T(g, b, w * .42, y, h * .12, "#f4f8fc", { a: "left", b: 700 }); }); };
  const LOBCAM = i => (g, w, h) => { grad(g, 0, 0, w, h, ["#5f6c74", "#3d484f"]); P(g, [[0, h], [w * .24, h * .56], [w * .78, h * .56], [w, h]], "#7d8a90"); if (i === 1){ for (let j = 0; j < 5; j++) R(g, w * (.36 + j * .03), h * (.3 + j * .09), w * (.3 - j * .02), h * .05, "#a8b4ba"); } else if (i === 2) R(g, w * .4, h * .24, w * .2, h * .34, "#2f3a42"); else if (i === 3){ RR(g, w * .2, h * .5, w * .22, h * .16, 2, "#c9d2d8"); RR(g, w * .56, h * .5, w * .22, h * .16, 2, "#eef2f4"); } else RR(g, w * .26, h * .46, w * .46, h * .18, 2, "#8a6a4a"); T(g, ["大廳", "樓梯", "B1", "停車場"][i], w * .2, h * .12, h * .16, "#e8f2f6", { b: 800 }); };
  // 值班台上的東西：四格監視器、受理紀錄、茶杯（杯墊上一圈茶漬）、電話、便條紙
  const desk14 = (k, Y, night) => { k.at(76, Y, 27, 14, () => F.monitor(k, { w: 27, h: 17, draw: ART2D.cctv([0, 1, 2, 3].map(LOBCAM), 2) })); if (night) k.light(76, 32, 36, { c: "#9ad0ff", k: .25, gc: "#9ad0ff", s: 50, a: .2 });
    k.tilt(105, Y + .2, 35, -4, 24, 0, () => { k.use("plain"); k.box(0, 0, -6, 21, 1.2, 15, "=#2b3448", { r: .8 }); k.pic(0, 1.24, -6, 19, 13, DUTYLOG, { lay: 1, lit: 1, k: 14 }); }); k.mark("doc_duty", 109, 25, 36);
    const cup = k.part(127, Y, 34, () => { k.use("plain"); k.turn(0, 0, 0, [[0, 0], [4.6, 0], [4.6, .5], [0, .5]], "=#b98a5a", { seg: 24 }); k.ring(.9, .56, .4, 2.9, .34, "=#7a4f2a", { rx: 90, a: 26, b: 5 }); F.cup(k, { c: "#f4f6f0", fill: "#8a5a2a" }); }); k.tick((t, o) => { const a = o.shake || 0; cup.rotation.z = Math.sin(t * 34) * .1 * a; cup.position.x = Math.sin(t * 41) * .6 * a; }); k.mark("o14_cup", 127, 32, 34);
    k.put("phone", 146, 31, { y: Y, c: "#2f3a52" }); k.put("paper", 163, 32, { y: Y, w: 10, d: 13, ry: -6, n: 3, draw: ART2D.doc({ n: 5 }) }); k.put("pen", 156, 37, { y: Y, ry: 30, c: "blue" }); };
  // 同一棟樓後面的集數也會用到：CG3.pd14.lobby(k, ph, v)、b1hall(k, ph, v)、evoffice(k, ph, v)。v 沒有給的，就是第 14 集的樣子
  // lobby：v.night 晚上、v.chain 往二樓的樓梯拉著鏈子、v.board(k) 公布欄上的紙、v.desk(k, Y, night) 值班台上的東西、v.note(k) 樓梯牌子上的便條、v.chair 椅子的 x、v.lift 電梯通到哪裡、v.ids 記號的名字
  PD.lobby = (k, ph, v = {}) => {
    const CLIP = k.o.clip, night = v.night ?? (CLIP || ph === 0), ID = { board: "d14_board", clock: "o14_clock", cam: "cctv_lobby", sign: "o14_stairsign", ...(v.ids || {}) }, mark = (n, ...q) => { if (ID[n]) k.mark(ID[n], ...q); };
    k.room({ h: 60, wall: { c: CREAM, base: C3("#7a5238", "#80593f", "#5f3f2b"), dado: { h: 20, c: C3("#d6bb92", "#d9c09a", "#bfa276"), kind: "panel", rail: C3("#a87a4c", "#ad8156", "#86603a") } }, floor: { kind: "terrazzo", c: KHAKI, size: 50 }, floorHoles: [HOLE1], holes: [[196, 226, 0, 46], [240, 292, 0, 52]], gap: [[128, 172]], lip: C3("#7a5238", "#80593f", "#5f3f2b"), ...(CLIP ? { lip: 0 } : {}), ...(v.doors ? { doors: v.doors } : {}) });
    // 公布欄：健行活動和報名表（第一個名字寫得很大）；「為民服務」的匾；電波鐘
    k.put("board", 34, 1.2, { y: 20, w: 42, h: 32, kind: "cork", c: "#c99a5e", papers: [] }); if (v.board) v.board(k); else { pinned(k, 24, 23, 15, 25, HIKE, -2, 3.2); pinned(k, 43, 23, 17, 25, SIGNUP, 2, 3.2); } mark("board", 36, 37, 4);
    k.use("wood"); k.box(86, 41, 1, 46, 13, 2, k.c("#a83a30"), { r: k.v(1, .4) }); k.pic(86, 42, 2.1, 43.4, 11, (g, w, h) => { R(g, 0, 0, w, h, "#9a2f28"); g.strokeStyle = "#f0c662"; g.lineWidth = h * .06; g.strokeRect(h * .09, h * .09, w - h * .18, h * .82); T(g, "為 民 服 務", w / 2, h * .54, h * .58, "#f8d67c", { b: 900 }); });
    k.put("wallClock", 157, .6, { y: 47, r: 7.4, c: "#3a4356" }); mark("clock", 157, 47, 3); k.put("cam", 114, 0, { y: 40, turn: 24, s: .95 }); mark("cam", 114, 38, 6);
    // 電梯、往二樓的樓梯（上面還沒開放就拉一條黃黑色的鏈子）
    k.put("lift", 211, 0, { w: 30, h: 46, c: "#d3dae1", f: "#93a0ad", n: "1", to: v.lift ?? "pdesk" }); upstairs(k, 240, 292, CREAM); k.use("wood"); [239, 293].forEach(x => k.box(x, 0, .8, 3, 54, 3, k.c("#8a5a3c"), { r: .5 })); k.box(266, 52, .8, 57, 3, 3, k.c("#8a5a3c"), { r: .5 });
    if (v.chain ?? night){ k.use("plain"); const n = 13; for (let i = 0; i < n; i++){ const u = i / (n - 1), x = 241 + u * 50; k.box(x, 22 - Math.sin(u * Math.PI) * 4.6, 4, 3.6, 2.4, 1.6, i % 2 ? "=#2b2f3c" : "=#ffce33", { r: .7, seg: 1 }); } }
    // 值班台：四格監視器、受理紀錄、茶杯（杯墊上一圈茶漬）、電話、便條紙
    k.put("dutydesk", 116, 30, { w: 114, d: 25, h: 22, c: TAN }); const Y = 22.2; (v.desk || desk14)(k, Y, night);
    if (!CLIP) k.at(v.chair ?? (ph ? 98 : 76), 0, 9, 0, () => F.office(k, { c: "#33415c", c2: "#5a74a0", ry: 0 }));
    // 往地下室的樓梯：欄杆、牌子（下面貼著一張便條）
    downstairs(k, HOLE1, [HOLE1[0] - 1.6]); k.put("standsign", 225, 41, { w: 28, h: 18, y: 9, c: "#3f6fb0", draw: (g, w, h) => { R(g, 0, 0, w, h, "#2f62b8"); T(g, "↓ B1", w / 2, h * .2, h * .25, "#ffffff", { b: 900 }); T(g, "證物室・營繕工作室", w / 2, h * .5, h * .145, "#ffffff", { b: 800 }); T(g, "非請勿入", w / 2, h * .78, h * .2, "#ffe27a", { b: 900 }); } }); if (v.note !== 0) (v.note || (() => sticky(k, 226, 2.2, 42.6, 13, 7.4, ["鄭哥", "滷蛋放冰箱"], "#fff2a0", -3)))(k); mark("sign", 226, 25, 43);
    // 藍色的長椅、飲水機、大門邊的盆栽
    if (v.bench !== 0){ const [x, z, n] = v.bench || [47, 60, 4]; k.put("waitseats", x, z, { n, c: "#4f86c6" }); } k.put("cooler", 14, 11, {}); k.front(() => (v.plants || [116, 184]).forEach((x, i) => k.put("plant", x, 84, { size: .8, kind: "leaf", pot: "#c9714c", seed: 3 + i * 4 }))); doormat(k, 150, 82, 38, 13, "#5a6a80");
    tubes(k, [[65, 34], [175, 34], [120, 74, .6]]);
    return { ...SKY3.lit(ph, "cool"), night: () => night, nightL: { key: "#eaf4ff", k: .7, sky: "#c4d6f0", land: "#8a7a64", h: .8, env: .4 }, ground: under(HOLE1), tags: v.tags || { facility: [266, 10, 66] }, stand: v.stand || { doc_duty: [105, 116], o14_cup: [127, 116], o14_stairsign: [218, 122], o14_clock: [170, 70] }, poses: v.poses || [{ at: [40, 128], x: 40, z: 62 + sitz(k), up: 2, head: 24 }, { at: [96, 70], x: 95, z: 11, up: 7, head: 14 }] };
  };
  room("police", "lobby", (k, ph) => PD.lobby(k, ph));

  /* ---------- 2F 總務科：冷氣一直吹；預算白板、獎牌、窗外是員工停車場；科長的桌子旁邊有碎紙機 ---------- */
  const HOLE2 = [8, 42, 60, 90], ICE = C3("#dbe7f0", "#dfe9f0", "#c9d8e4"), SLATE = C3("#56708c", "#5f7892", "#435a74"), VINYL = { ...C3("#bcc9d4", "#c3ced8", "#a5b4c0"), block: "=#b4c6d4" };
  const BUDGET = (g, w, h) => { R(g, 0, 0, w, h, "#fbfcfd"); T(g, "今年度預算", w / 2, h * .11, h * .13, "#2b3f6a", { b: 900 }); R(g, w * .06, h * .19, w * .88, h * .012, "#2b3f6a"); [["人事行政", "照列"], ["局長室會客沙發更換", "62,000"], ["營繕：證物室鐵架更換", "48,000"], ["影印紙、碳粉", "30,000"], ["員工健行活動", "15,000"]].forEach(([a, b], i) => { const y = h * (.29 + i * .145), c = i === 2 ? "#5f6a80" : "#2b2f45"; T(g, a, w * .06, y, h * .092, c, { a: "left", b: 800 }); T(g, b, w * .82, y, h * .092, c, { a: "right", b: 800 }); if (i === 2){ L(g, [[w * .04, y + h * .02], [w * .84, y - h * .006]], "#e0302c", h * .012); T(g, "明年", w * .915, y, h * .11, "#e0302c", { b: 900 }); } }); };
  // 窗外：局裡的停車場，銀色轎車還停在那裡
  const CARPARK = ph => (g, w, h) => { grad(g, 0, 0, w, h * .4, ["#a9cbe6", "#e6eff4"]); R(g, 0, h * .3, w, h * .14, "#c9b89c"); for (let i = 0; i < 9; i++) R(g, w * i / 9, h * .3, w * .004, h * .14, "#a8967a"); R(g, 0, h * .42, w, h * .58, "#8b949c"); for (let i = 0; i < 6; i++) P(g, [[w * (.06 + i * .19), h * .46], [w * (.07 + i * .19), h * .46], [w * (.02 + i * .2), h * .92], [w * (.004 + i * .2), h * .92]], "#f4f6f2"); const car = (x, y, s, c, d) => { RR(g, x - s, y - s * .34, s * 2, s * .52, s * .16, c); P(g, [[x - s * .56, y - s * .3], [x - s * .36, y - s * .7], [x + s * .34, y - s * .7], [x + s * .6, y - s * .3]], c); P(g, [[x - s * .44, y - s * .32], [x - s * .3, y - s * .6], [x - s * .02, y - s * .6], [x - s * .02, y - s * .32]], d); P(g, [[x + s * .06, y - s * .32], [x + s * .06, y - s * .6], [x + s * .28, y - s * .6], [x + s * .46, y - s * .32]], d); [-.56, .56].forEach(u => { O(g, x + s * u, y + s * .18, s * .2, "#2b2f3c"); O(g, x + s * u, y + s * .18, s * .09, "#c9d2da"); }); }; car(w * .42, h * .78, w * .15, "#dbe3ea", "#6f9cbc"); car(w * .82, h * .64, w * .1, "#fbfcfd", "#6f9cbc"); };
  room("police", "admin", (k, ph) => {
    k.room({ h: 60, wall: { c: ICE, base: SLATE }, floor: { kind: "tile", c: VINYL, size: 18, vary: .05 }, floorHoles: [HOLE2], win: [{ x: 179, y: 15, w: 58, h: 34, view: CARPARK(ph), frame: "#cfd8e0", nx: 2 }], lip: SLATE }); k.mark("d14_window", 179, 32, 3);
    k.at(44, 11, 0, 0, () => { k.use("metal"); k.box(0, 0, .9, 68, 40, 1.8, "=#b9c4d0", { r: .8 }); k.pic(0, 1.4, 1.86, 65, 37.2, BUDGET, { k: 9 }); k.box(0, -1.2, 2.6, 60, 1.2, 4, "=#a9b5c2", { r: .4 }); [["#e0302c", -16], ["#2f62b8", -8]].forEach(([c, x]) => k.rod([x, .8, 3], [x + 6, .8, 3], .7, c)); }); k.mark("o14_budget", 54, 32, 4);
    k.put("frame", 96, 0, { y: 24, w: 27, h: 25, c: "#8a5a34", draw: (g, w, h) => { grad(g, 0, 0, w, h, ["#ffe39a", "#e8b84a"]); g.strokeStyle = "#a8742a"; g.lineWidth = h * .03; g.strokeRect(h * .07, h * .07, w - h * .14, h * .86); T(g, "總務科", w / 2, h * .24, h * .16, "#6a3f14", { b: 900 }); T(g, "2024 年度", w / 2, h * .46, h * .12, "#6a3f14", { b: 700 }); T(g, "節約經費", w / 2, h * .64, h * .16, "#b8302a", { b: 900 }); T(g, "績優", w / 2, h * .83, h * .16, "#b8302a", { b: 900 }); } }); k.mark("o14_award", 96, 37, 3);
    k.put("acIn", 241, 0, { y: 47 }); k.hang(() => { k.use("noline"); [0, 1, 2].forEach(i => { const g = k.part(229 + i * 12, 44, 7, () => k.box(0, -5, 0, 1.1, 7, .3, "#eaf6ff", { r: .3, seg: 1, mat: "glass" }), { cast: false }); k.tick(t => { const u = (t * .7 + i * .33) % 1; g.position.y = -u * 9; g.scale.y = .4 + Math.sin(u * Math.PI); }); }); });
    [[227, ["收文", "發文", "採購"]], [243, ["營繕", "財產", "車輛"]], [259, ["108", "109", "110"]]].forEach(([x, t], i) => k.put("filecab", x, 9, { w: 15.4, d: 15, h: 38, n: 3, t, c: "#93a3b4", open: i === 1 ? 0 : undefined }));
    // 科長的辦公桌：電話、公文、名牌、螢幕；旁邊是碎紙機（上面還有幾條沒碎完的紙）
    k.put("desk", 143, 28, { w: 78, d: 25, h: Y1, c: C3("#9a6440", "#9f6c4a", "#7a4c2e"), l: "drawers", r: "drawers", back: 1 }); k.at(119, Y1, 25, 0, () => F.monitor(k, { w: 26, h: 16, draw: ART2D.desktop(["#3f6fa8", "#9fc4e4"]) })); sheet(k, 141, Y1, 33, -4, 12, 15, ART2D.doc({ n: 6, stamp: 1 })); sheet(k, 147, Y1 + .3, 32, 9, 12, 15, ART2D.doc({ n: 5, stamp: 1 })); k.put("phone", 160, 28, { y: Y1, c: "#2f3a52", s: .9 }); k.at(162, Y1, 38, 0, () => F.deskplate(k, { t: "科長 杜文雄", w: 19 })); k.put("office", 191, 30, { c: "#2f3850", c2: "#4a5674", ry: -84 });
    k.put("shredder", 92, 31, { w: 17, d: 14, h: 22, jam: 1 }); k.at(92, 22, 32, 0, () => { k.use("noline"); [[-5.4, 6, -12, 1.2], [-2.6, 8, 5, .8], [2.6, 7.4, 14, 1.6], [5, 5.6, -7, .9]].forEach(([x, h, a, z]) => k.tilt(x, -.4, z, 0, 0, a, () => { k.box(0, 0, 0, 1.5, h, .2, "=#fffdf4", { r: .02, seg: 1 }); [.3, .55, .8].forEach(u => k.box(0, h * u, .12, .8, h * .13, .1, "=#4a5268", { r: .02, seg: 1 })); })); }); k.mark("o14_shred", 92, 27, 35);
    // 往一樓的樓梯、影印機、紙箱、盆栽
    downstairs(k, HOLE2, [HOLE2[2] + 1.6]); k.at(232, 0, 66, 0, () => F.copier(k, {})); k.at(196, 0, 70, 8, () => F.carton(k, { w: 21, d: 14, h: 11, tag: 1 })); k.front(() => k.put("plant", 150, 84, { size: .85, kind: "palm", pot: "#c9714c" }));
    tubes(k, [[80, 40], [190, 40], [130, 76, .5]]);
    return { ...SKY3.lit(ph, "cool"), ground: under(HOLE2), tags: { lobby: [34, 10, 66] }, stand: { o14_shred: [88, 116], o14_budget: [58, 70], d14_window: [208, 86] }, poses: [{ at: [186, 92], x: 188, z: 31 + sitz(k), as: "sitText", head: -58, turn: 14 }, { at: [44, 72], x: 24, z: 15, head: 26 }] };
  });

  /* ---------- 3F 刑大（共用）：公布欄上「證物室」一排名字，每個都打了問號；你桌上一杯涼掉的美式；小吳桌上接著老鄭的手機 ---------- */
  const QLIST = (g, w, h) => { R(g, 0, 0, w, h, "#fbfcfd"); R(g, 0, 0, w, h * .27, "#c8302a"); T(g, "證 物 室", w / 2, h * .145, h * .19, "#ffffff", { b: 900 }); ["老鄭", "小蔡", "老方", "阿桃姨", "小劉", "簡巡官"].forEach((t, i) => { const x = w * (.27 + (i % 2) * .48), y = h * (.4 + (i / 2 | 0) * .23); T(g, t, x - w * .05, y, h * .155, "#2b3f6a", { b: 800 }); T(g, "?", x + w * .16, y, h * .21, "#e0302c", { b: 900 }); }); };
  const CRY = (g, w, h) => { R(g, 0, 0, w, h, "#fff2a0"); O(g, w / 2, h / 2, h * .36, "#ffd24a"); [-1, 1].forEach(s => { O(g, w / 2 + s * h * .13, h * .43, h * .045, "#2b2f3c"); RR(g, w / 2 + s * h * .13 - h * .025, h * .5, h * .05, h * .15, h * .025, "#4fa6f0"); }); g.strokeStyle = "#2b2f3c"; g.lineWidth = h * .035; g.beginPath(); g.arc(w / 2, h * .74, h * .12, Math.PI * 1.18, Math.PI * 1.82); g.stroke(); };
  room("police", "pdesk", (k, ph) => {
    const back = CG3.desk(k, ph, { meet: false, board: [[126.6, 18.6, 44, 22.4, QLIST, 0], [177, 20, 13, 13, CRY, 5], [168, 41, 21, 11, LINES("#fffdf6", [["9/25", .8, "#5a6680"], ["老鄭", 1.1, "#c8302a"]]), 2]],
      mine: q => { sticky(q, 75, Y1 + .1, 30, 15, 10, ["學長，老鄭的事……", "你要吃東西。"], "#fff2a0", 0, 4); q.put("cup", 76, 21.6, { y: Y1, c: "#ffffff", fill: "#4a2c1a" }); q.mark("d14_coffee", 76, 25, 24); },
      tables: q => { if (ph < 1) return; q.at(189, Y1, 37, 0, () => { q.use("plain"); q.box(0, 0, 0, 7.4, 1, 13.6, "=#2b2f3c", { r: .6 }); q.pic(0, 1.04, 0, 6.6, 12.6, (g, w, h) => { grad(g, 0, 0, w, h, ["#2f4f7a", "#5f8fc0"]); T(g, "01:57", w / 2, h * .16, h * .13, "#ffffff", { b: 900 }); RR(g, w * .08, h * .28, w * .84, h * .3, h * .02, "#d8ac74"); R(g, w * .2, h * .36, w * .34, h * .12, "#fffdf4"); T(g, "62 張", w / 2, h * .72, h * .1, "#ffffff", { b: 800 }); }, { lay: 1, lit: 1, k: 20 }); L3(q, [[0, .6, -6.6], [.4, .4, -9], [2.6, .4, -11], [4.4, .8, -12.6]]); }); q.mark("doc_phone_zheng", 189, 21, 38); },
      props: q => { q.at(96, 0, 37, -78, () => F.chair(q, { c: C3("#a8744c", "#ad7a54", "#8a5c3c"), seat: "#5f9a7c" })); } });
    k.mark("o14_board", 159, 38, 5);
    return { ...back, stand: { ...back.stand, o14_board: [150, 114] }, poses: [{ at: [96, 96], x: 97, z: 37 + sitz(k), up: k.v(4.4, 2.4), head: -34 }, { at: [130, 72], x: 238, z: 50, head: -24 }, { at: [150, 140], x: 146, z: 84, head: -24 }, { at: [104, 128], x: 100, z: 74, head: 24 }, { at: [100, 116], x: 104, z: 60 }] };
  });

  /* ---------- B1 樓梯口・營繕：往上的樓梯（扶手下半段掉漆）、工具牆、工作台、除濕機、水槽 ---------- */
  // 三張報修單：每一張右下角都有紅色的批示
  const REPAIR = i => (g, w, h) => { R(g, 0, 0, w, h, ["#fffdf4", "#f8f6ec", "#fffdf4"][i]); T(g, "營繕報修單", w / 2, h * .11, h * .1, "#2b2f45", { b: 900 }); T(g, ["2023/9", "2024/10", "2025/11"][i], w * .5, h * .24, h * .085, "#5a6478", { b: 700 }); scrib(g, w * .1, h * .34, w * .8, 3, h * .1); T(g, ["緩辦", "明年度", "緩辦"][i], w * .62, h * .78, h * .15, "#e0302c", { b: 900 }); T(g, "杜", w * .88, h * .9, h * .09, "#e0302c", { b: 900 }); };
  room("police", "facility", (k, ph) => {
    b1(k, LINE.hall, [[66, 272]], { pipe: [178, 272], holes: [[10, 62, 0, 52]], doors: { b1hall: { kind: "metal", c: METALD, frame: B1D, H: 47, sign: "B1 走廊", signC: "#3f6fb0", signW: 24, beyond: "#b9c7c0" } } }); k.zone("L", () => flood(k, LINE.hall, [[-88, -4]])); k.zone("R", () => flood(k, LINE.hall, [[2, 17], [57, 88]]));
    upstairs(k, 10, 62, B1); k.use("metal"); [9, 63].forEach(x => k.box(x, 0, .8, 3, 54, 3, k.c(B1D), { r: .4 })); k.box(36, 52, .8, 57, 3, 3, k.c(B1D), { r: .4 });
    // 樓梯口的扶手：水痕以上是紅棕色的漆，以下磨得只剩鐵
    [[67, 3], [67, 17]].forEach(([x, z]) => { k.use("rough"); k.rod([x, 0, z], [x, LINE.hall, z], 1.05, "=#8d8a80", { seg: 10 }); for (let i = 0; i < 4; i++) k.ball(x + .8, 3 + i * 3.2, z + .8, .8, .9, .7, i % 2 ? "=#a8683a" : "=#c9c6ba", { a: 7, b: 6 }); k.use("paint"); k.rod([x, LINE.hall, z], [x, 26, z], 1.25, RAILC, { seg: 10 }); }); k.use("paint"); k.rod([67, 26.4, 0], [67, 26.4, 18.6], 1.6, RAILC, { seg: 12 }); k.use("rough"); k.rod([67, 11, 3], [67, 11, 17], .8, "=#8d8a80"); k.mark("d14_stairs", 67, 20, 20);
    // 工具牆、工作台：一盒新螺栓、虎鉗、三張報修單、收音機
    k.put("toolboard", 134, 0, { y: 17, w: 74, h: 38 }); k.mark("o14_toolwall", 134, 42, 4);
    k.put("table", 148, 27, { w: 108, d: 26, h: 18, c: "#b07a4a" }); const Y = 18.2; k.put("boltbox", 112, 28, { y: Y, ry: 4 }); k.mark("o14_newbolts", 112, 27, 29); k.put("vise", 131, 22, { y: Y });
    [0, 1, 2].forEach(i => sheet(k, 144 + i * 6.6, Y + i * .26, 30 + (i % 2) * 1.6, -7 + i * 7, 12.4, 15.6, REPAIR(i))); k.mark("doc_repair", 151, 20, 31); k.put("radio", 183, 26, { y: Y, c: C3("#b0603a", "#b46a46", "#8a4a2c"), s: 1.1 }); if (ph < 2) k.at(186, 30, 28, 0, () => F.musicnotes(k, { h: 13, c: "#4a6a9a" })); k.mark("o14_radio", 183, 25, 28);
    k.at(84, 0, 47, 82, () => F.chair(k, { c: C3("#a8744c", "#ad7a54", "#8a5c3c"), seat: "#7a8a94" }));
    // 除濕機、洗拖把的水槽、一箱日光燈管、水桶
    k.put("dehumid", 222, 11, { lv: .92 }); k.put("mopsink", 252, 10, {}); k.at(237.6, 0, 9, 0, () => { k.use("wood"); k.rod([0, 1, 5], [-1, 44, -5.6], .7, "#c99a62"); k.use("fabric"); for (let i = 0; i < 9; i++) k.rod([0, 4, 5], [Math.sin(i * .7) * 3.6, .7, 5 + Math.cos(i * .7) * 2.6], .8, i % 2 ? "#e9eef2" : "#d3dbe2"); });
    k.at(45, 0, 72, 0, () => F.tubebox(k, {})); k.put("bucket", 206, 72, { c: "#ffce33" });
    tubes(k, [[70, 40], [190, 40], [130, 78, .5]]);
    return { night: () => false, dayL: COOL, stand: { doc_repair: [151, 114], o14_newbolts: [112, 114], o14_radio: [183, 114], d14_stairs: [82, 82], o14_toolwall: [142, 114] }, poses: [{ at: [84, 108], x: 85, z: 47 + sitz(k), up: k.v(4.4, 2.4), head: 40 }, { at: [40, 78], x: 44, z: 27, head: 16 }, { at: [124, 118], x: 122, z: 66, head: -14 }] };
  });

  /* ---------- B1 走廊：證物室的雙向刷卡門在中間、牆上的水痕、公布欄、下半截生鏽的消防栓箱；門口的封鎖線 ---------- */
  // 從證物室門上的小窗看進去：C 排的走道，一座鐵架斜斜地倒著，地上都是紙箱
  const frontwall = (k, c, half, open, f) => k.at(c, 0, k.d, 180, () => { k.wallRun({ a: -half, b: half, h: 60, t: 6, c: B1, base: B1D, open: open || [] }); if (f) f(); });
  const PEEP = (g, w, h) => { grad(g, 0, 0, w, h, ["#dfeae6", "#a9b8b6"]); R(g, 0, h * .7, w, h * .3, "#8f9a9a"); [[.04, "#6d86a8"], [.76, "#6d86a8"]].forEach(([x, c]) => { R(g, w * x, h * .1, w * .2, h * .62, c); for (let i = 0; i < 4; i++) R(g, w * (x + .02), h * (.14 + i * .145), w * .16, h * .09, "#d8ac74"); }); P(g, [[w * .28, h * .66], [w * .7, h * .5], [w * .74, h * .76], [w * .3, h * .9]], "#7f98ba"); [.4, .52, .64].forEach(x => L(g, [[w * (x - .02), h * (.8 - x * .26)], [w * (x + .01), h * (1.02 - x * .26)]], "#4f6684", w * .02)); [[.2, .84], [.5, .92], [.8, .86]].forEach(([x, y]) => R(g, w * (x - .06), h * (y - .06), w * .13, h * .11, "#d8ac74")); g.strokeStyle = "rgba(70,84,96,.6)"; g.lineWidth = w * .012; for (let i = 1; i < 8; i++){ L(g, [[w * i / 8, 0], [w * i / 8, h]], "rgba(70,84,96,.5)", w * .012); L(g, [[0, h * i / 8], [w, h * i / 8]], "rgba(70,84,96,.5)", w * .012); } };
  const FLOODNOTE = (g, w, h) => { R(g, 0, 0, w, h, "#f0dfa8"); T(g, "公 告", w / 2, h * .12, h * .12, "#7a4a1a", { b: 900 }); T(g, "2023/7/28", w / 2, h * .28, h * .095, "#a8322a", { b: 800 }); ["B1 淹水", "抽水機故障", "請勿將物品", "放置地面"].forEach((t, i) => T(g, t, w / 2, h * (.43 + i * .135), h * .1, "#4a3a24", { b: 800 })); };
  const RACKNOTE = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "證物室", w / 2, h * .16, h * .13, "#2b3f6a", { b: 900 }); T(g, "C 排鐵架", w / 2, h * .36, h * .13, "#2b3f6a", { b: 900 }); T(g, "請勿倚靠", w / 2, h * .57, h * .16, "#e0302c", { b: 900 }); T(g, "鄭國華", w * .62, h * .83, h * .12, "#1f3f9a", { b: 900 }); };
  // b1hall：v.doors 門的樣子（蓋掉原來的，或加新的）、v.runs 水痕的左右兩端、v.board(k) 公布欄上的紙、v.reader 讀卡機 { x, lit }、v.cam 監視器的 x、v.fold 靠在牆邊的告示牌（0＝沒有）、v.wet 地上的水、v.tape 封鎖線、v.dog 豆花（"sit"、"lie"、0）、
  //         v.more(k, CLIP) 其他東西、v.ids 記號、v.stand、v.block、v.poses
  PD.b1hall = (k, ph, v = {}) => {
    const CLIP = k.o.clip, runs = v.runs || [[0, 162], [190, 304], [334, 360]], RDR = { x: 201, lit: "#ff5a48", ...(v.reader || {}) }, dog = v.dog ?? (ph > 1 ? "lie" : ph ? "sit" : 0), DR = v.doors || {}, ID = { flood: "o14_flood", win: "o14_doorwin", board: "o14_notice", reader: "o14_reader", cam: "cctv_b1", hydrant: "d14_hydrant", sign: "o14_wetsign", ...(v.ids || {}) }, mark = (n, ...q) => { if (ID[n]) k.mark(ID[n], ...q); };
    b1(k, LINE.hall, runs, { ...(CLIP ? { lip: 0 } : {}), holes: [[306, 332, 0, 42]], doors: { ...DR, evoffice: { kind: "metal", c: METALD, frame: B1D, H: 44, sign: "證物室", signC: "#2f62b8", signW: 32, beyond: "#cfdad4", leaf: (q, L, h) => { q.use("plain"); q.box(0, 25, .95, 13.4, 13.4, 1, "=#3f4c5e", { r: .5, seg: 1 }); q.pic(0, 26, 1.5, 11.4, 11.4, PEEP, { lit: 1, k: 16 }); }, ...(DR.evoffice || {}) }, facility: { kind: "metal", c: METALD, frame: B1D, H: 47, beyond: "#b9c7c0" } } }); k.zone("L", () => flood(k, LINE.hall, [[-78, -57], [-17, -4]])); k.zone("R", () => flood(k, LINE.hall, [[2, 78]]));
    mark("flood", 30, 16, 2); mark("win", 176, 33, 2);
    // 公布欄：泛黃的淹水公告、新一點的「請勿倚靠」
    k.put("board", 120, 1.2, { y: 20, w: 44, h: 32, kind: "cork", c: "#c99a5e", papers: [] }); if (v.board) v.board(k); else { pinned(k, 109.6, 22.6, 17, 25, FLOODNOTE, -2, 3.2); pinned(k, 130, 24, 17, 22, RACKNOTE, 2, 3.2); } mark("board", 120, 37, 4);
    // 讀卡機（上面一張告示）、天花板的監視器
    k.at(RDR.x, 21, 0, 0, () => F.cardreader(k, { lit: RDR.lit })); pinned(k, RDR.x, 36, 13, 9, LINES("#fff6c8", [["進出皆須刷卡", 1, "#2b2f45"], ["未刷卡會響", .8, "#e0302c"]]), 1, .6); mark("reader", RDR.x, 28, 4); if (!CLIP) k.put("cam", v.cam ?? 214, 0, { y: 50, turn: v.cam === undefined ? -30 : 34, s: .95 }); mark("cam", 214, 48, 6);
    // 消防栓箱：水痕以下鏽成咖啡色；滅火器；抽水機房的門
    k.put("hydrantbox", 241, 0, { y: 2, w: 20, h: 29 }); k.pic(241, 2, 5.02, 20, 14.6, (g, w, h) => { g.clearRect(0, 0, w, h); const q = K.rng(5); g.fillStyle = "#8a5230"; g.beginPath(); g.moveTo(0, h * .16); for (let x = 0; x <= w; x += 1.6) g.lineTo(x, h * (.1 + q() * .14)); g.lineTo(w, h); g.lineTo(0, h); g.fill(); for (let i = 0; i < 26; i++) O(g, q() * w, h * (.26 + q() * .7), .5 + q() * 1.3, ["#6f3f22", "#a8683a", "#5a3018"][i % 3], .4 + q() * .8); }, { cut: 1, k: 14 }); mark("hydrant", 241, 22, 6); k.put("extinguisher", 281, 5, {});
    k.doorway(306, 332, 42, { kind: "metal", c: C3("#7d8a94", "#858f99", "#66727c"), frame: B1D, sign: "抽水機房", signC: "#5a6a74", signW: 28 });
    // 「小心地滑」的牌子靠在牆邊（第 1 天地上還有一點水）
    if (!CLIP){ if (v.fold !== 0) k.put("wetsign", 65, 3, { fold: 1 }); } else { frontwall(k, 180, 190); const sign = k.part(66, 0, 6, () => k.at(0, 0, 0, 46, () => F.wetsign(k, { fold: 1 }))), mop = k.part(152, 0, 7, () => k.tilt(0, 1, 0, 0, -9, 4, () => { k.use("wood"); k.rod([0, 4, 0], [0, 42, 0], .7, "=#d8a868"); k.use("fabric"); for (let i = 0; i < 9; i++) k.rod([0, 5, 0], [Math.sin(i * .7) * 3.6, .4, Math.cos(i * .7) * 2.4], .8, i % 2 ? "=#f4f7f9" : "=#dbe3e9"); })); k.tick((t, o) => { sign.visible = !!o.sign; mop.visible = !!o.mop; }); } mark("sign", 65, 13, 8); if ((v.wet ?? ph === 0) && !CLIP){ k.use("water"); [[92, 18, 13, 4], [126, 26, 10, 3.4]].forEach(([x, z, a, b]) => k.turn(x, .04, z, [[0, 0], [a, 0], [a * .92, .1], [0, .12]], "#a4bcc2", { seg: 28, sz: b / a, mat: "water" })); }
    // 封鎖線：右邊那頭解開了，讓人進出
    if ((v.tape ?? ph < 2) && !CLIP){ [150, 206].forEach(x => { k.blob(x, 19, 12, 12); k.use("plain"); k.turn(x, 0, 19, [[0, 0], [4.2, 0], [4.2, .8], [1.2, 1.6], [0, 1.6]], "=#3a4356", { seg: 20 }); for (let i = 0; i < 5; i++) k.rod([x, 1.4 + i * 3.6, 19], [x, 5 + i * 3.6, 19], .95, i % 2 ? "=#2b2f3c" : "=#ffce33", { seg: 12 }); }); k.put("tape", 0, 0, { a: [150, 17, 19], b: [163, 9, 21] }).put("tape", 0, 0, { a: [163, 9, 21], b: [168, .6, 24] }).put("tape", 0, 0, { a: [206, 17, 19], b: [220, 16.4, 1] }).put("tape", 0, 0, { a: [150, 17, 19], b: [143, 16.4, 1] }); }
    // 豆花：第 2 天坐著，第 3 天趴著咬小吳的鞋帶
    if (dog && !CLIP) k.at(116, 0, 60, 0, () => { F.dog(k, { pose: dog, vest: "豆花", vestC: "#3a5a8a", collar: "#d8342a" }); if (dog === "lie"){ k.use("noline"); k.tube([[13.4, 6.4, 6], [16, 4, 8], [20, .5, 9], [25, .4, 7], [29, .5, 10]], .42, "=#ffffff"); } });
    tubes(k, [[60, 34], [180, 34], [300, 34, .7]]); if (v.more) v.more(k, CLIP);
    return { night: () => false, dayL: COOL, stand: v.stand || { o14_wetsign: [78, 78], o14_doorwin: [180, 70], o14_reader: [194, 68] }, block: v.block || (dog && !CLIP ? [[104, 52, 132, 68]] : []), poses: v.poses || [{ at: [64, 104], x: 60, z: 46 }, { at: [96, 116], x: 92, z: 64, head: 20 }, { at: [176, 76], x: 184, z: 36, head: -20 }, { at: [196, 92], x: 222, z: 24, head: -16 }, { at: [214, 100], x: 235, z: 50, head: -24 }] };
  };
  room("police", "b1hall", (k, ph) => PD.b1hall(k, ph));

  /* ---------- 證物室前台：老鄭的位子（夾克、照片、便當、門禁電腦）、月曆、排班表、壞掉的監視器 ---------- */
  const ACCESS = (g, w, h) => { R(g, 0, 0, w, h, "#17324a"); R(g, 0, 0, w, h * .2, "#2f62b8"); T(g, "門禁紀錄 9/24", w / 2, h * .11, h * .13, "#ffffff", { b: 900 }); [["17:31", "出", "E-02"], ["19:02", "出", "E-01"], ["19:41", "入", "E-01"], ["02:09", "入", "M-02"]].forEach((r, i) => { const y = h * (.32 + i * .175); if (i % 2) R(g, 0, y - h * .085, w, h * .17, "rgba(255,255,255,.07)"); [.08, .44, .62].forEach((x, j) => T(g, r[j], w * x, y, h * .13, j === 1 ? r[1] === "入" ? "#7dffb0" : "#ffd27a" : "#dfeefa", { a: "left", b: 800 })); }); };
  // 月曆：九月一天一格劃掉，劃到 24 日；下面一張小的二月，1 號圈起來「退休！」
  const RETIRE = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf8"); R(g, 0, 0, w, h * .13, "#d8342a"); T(g, "9 月", w / 2, h * .07, h * .1, "#ffffff", { b: 900 }); const cw = w / 7, ch = h * .1; for (let d = 1; d <= 30; d++){ const c = (d + 1) % 7, r = (d + 1) / 7 | 0, x = c * cw + cw / 2, y = h * .19 + r * ch; T(g, String(d), x, y, ch * .6, c ? "#3a4358" : "#d8342a", { b: 700 }); if (d <= 24){ L(g, [[x - cw * .34, y - ch * .34], [x + cw * .34, y + ch * .34]], "#e0302c", h * .008); } } R(g, 0, h * .72, w, h * .006, "#c9ced8"); T(g, "2/1", w * .24, h * .85, h * .13, "#2b2f45", { b: 900 }); g.strokeStyle = "#e0302c"; g.lineWidth = h * .014; g.beginPath(); g.ellipse(w * .24, h * .85, w * .19, h * .095, 0, 0, 7); g.stroke(); T(g, "退休！", w * .7, h * .8, h * .1, "#e0302c", { b: 900 }); T(g, "還有 129 天", w * .7, h * .93, h * .065, "#2b4fae", { b: 800 }); };
  const DAUGHTER = (g, w, h) => { grad(g, 0, 0, w, h, ["#cfe8f6", "#f2f8ec"]); bust(g, w * .34, h * .52, h * .17, { ...lookOf("ya"), top: "#ffffff", coat: "#ffffff", laugh: 1 }); bust(g, w * .68, h * .5, h * .18, { ...EP14.looks.zhengC, laugh: 1 }); P(g, [[0, h * .02], [w * .5, h * .02], [w * .5, h * .2], [0, h * .2]], "#fff2a0"); T(g, "護理長！", w * .25, h * .115, h * .12, "#d8342a", { b: 900 }); };
  // 桌上：門禁的電腦、簽收簿、吃完的便當、照片
  const evdesk14 = (k, Y) => { k.at(42, Y, 27, 4, () => F.monitor(k, { w: 26, h: 16, draw: ACCESS })); k.at(43, Y, 38, 0, () => F.keyboard(k, {}), .8); k.mark("doc_access", 42, 34, 30);
    k.put("ledger", 65, 32, { y: Y, w: 20, d: 14, c: "#3f6a4a", l: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); scrib(g, w * .08, h * .1, w * .84, 5, h * .16); }, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); scrib(g, w * .08, h * .1, w * .5, 5, h * .16); T(g, "鄭國華", w * .74, h * .32, h * .15, "#1f3f9a", { b: 900 }); T(g, "鄭國華", w * .74, h * .66, h * .15, "#1f3f9a", { b: 900 }); } }); k.mark("doc_signbook", 65, 21, 33);
    k.at(84, Y, 35, -4, () => F.bento(k, {})); k.at(95, Y, 39, 0, () => { k.use("plain"); k.ball(0, 1.9, 0, 2.2, 1.9, 1.9, "=#b8783c", { a: 16, b: 12 }); k.ball(0, 1.9, 0, 2.7, 2.2, 2.4, "#f2fafc", { a: 14, b: 10, mat: "glass" }); }); k.mark("o14_bento", 86, 21, 36); k.put("photo", 101, 25, { y: Y, w: 14, h: 15, c: "gold", draw: DAUGHTER }); k.mark("o14_photo", 101, 28, 27); };
  // evoffice：v.doors 門（加上去或蓋掉）、v.cam＝0 沒有那支壞掉的監視器、v.wall(k) 牆上的東西（代替月曆、排班表）、v.faded 泡麵罐上的字褪色了、v.desk(k, Y) 桌上的東西、v.jacket＝0 椅背上沒有夾克、v.side＝0 桌子旁邊沒有椅子、v.more(k, CLIP)、
  //           v.ids 記號、v.stand、v.block、v.poses
  PD.evoffice = (k, ph, v = {}) => {
    const CLIP = k.o.clip, ID = { cam: "o14_brokencam", calendar: "o14_calendar", roster: "o14_schedule", kettle: "d14_kettle", jacket: "o14_jacket", books: "doc_scraplist", ...(v.ids || {}) }, mark = (n, ...q) => { if (ID[n]) k.mark(ID[n], ...q); };
    b1(k, LINE.hall, [[0, 202], [232, 288]], { doors: { ...(v.doors || {}), evshelf: { kind: "metal", c: METALD, frame: B1D, H: 44, sign: "鐵架區", signC: "#2f62b8", signW: 30, beyond: "#aebdb8" } }, gap: [[128, 160]] }); k.zone("L", () => flood(k, LINE.hall, [[-88, -2]])); k.zone("R", () => flood(k, LINE.hall, [[2, 88]]));
    // 牆角那支壞掉的監視器，鏡頭上貼著一張黃掉的紙
    if (v.cam !== 0){ k.put("cam", 18, 0, { y: 46, turn: 26, c: "#c9c6ba", s: 1.1 }); k.at(23.6, 32.4, 11.4, 22, () => { k.use("plain"); k.box(0, 0, 0, 13, 9.4, .3, "=#ecd99a", { r: .06, seg: 1 }); k.pic(0, .4, .2, 12.2, 8.6, LINES("#ecd99a", [["2023/8", 1, "#6a4a1a"], ["報修・待料", .9, "#6a4a1a"]]), { k: 18 }); }); mark("cam", 21, 43, 12); }
    if (v.calendar !== 0){ k.at(107, 20, .4, 0, () => { k.use("plain"); k.box(0, 0, 0, 27, 32, 1, "=#f4efe2", { r: .3, seg: 1 }); k.pic(0, .6, .56, 25.6, 30.8, RETIRE, { k: 14 }); }); mark("calendar", 107, 40, 3); }
    k.at(166, 22, 0, 0, () => { k.use("metal"); k.box(0, 0, .5, 44, 30, 1, "=#8b98a4", { r: .4, seg: 1 }); k.pic(0, 1, 1.06, 42, 28, v.roster || ART2D.roster, { k: 11 }); k.use("wood"); k.box(0, -4.6, 2.6, 36, 1.4, 5.4, "#b98a54", { r: .4 }); k.at(-4, -3, 3, 12, () => { k.use("plain"); k.rod([-6, .5, 0], [5, .5, 0], .5, "=#ffce33", { seg: 7 }); k.rod([5, .5, 0], [7, .5, 0], .5, "=#f0d8b0", { r1: .1, seg: 7 }); k.rod([-7.4, .5, 0], [-6, .5, 0], .56, "=#f08a9a", { seg: 7 }); }); }); mark("roster", 166, 38, 3); k.at(196, 24, 0, 0, () => F.cardreader(k, {}));
    // 牆角的小桌：電熱水壺、一罐泡麵（寫著「鄭」）
    k.put("table", 15, 10, { w: 24, d: 17, h: 15, c: "#a8744c" }).put("kettle", 19, 8, { y: 15, c: "#e4ebf0" }); k.at(8, 15, 13, 0, () => { F.noodles(k, { c: "#f0a23a" }); k.pic(0, 1.2, 4.2, 4.6, 4.4, LINES("#fffdf4", [["鄭", 1, v.faded ? "#b4a98f" : "#23262e"]]), { k: 26 }); }); mark("kettle", 15, 24, 11);
    // 前台：門禁的電腦、簽收簿、吃完的便當、照片
    k.put("desk", 68, 30, { w: 90, d: 25, h: Y1, c: C3("#b98a5a", "#bd9066", "#93683f"), l: "drawers", r: "drawers", back: 1 }); const Y = Y1; (v.desk || evdesk14)(k, Y);
    // 老鄭的椅子：深藍色的夾克掛在椅背上
    if (!CLIP) k.at(v.chair ?? 62, 0, 10, 0, () => { F.office(k, { c: "#4a5468", c2: "#6a768c" }); if (!k.o.nojacket && v.jacket !== 0){ const N = k.c({ toy: "=#3a5488", paper: "=#445e8e", _: "=#2a3f6e" }); k.use("fabric"); k.at(0, 17, -4.6, 0, () => { k.pad(0, -1, 1.6, 19, 18, 3.4, N, { e1: .4, e2: .4 }); k.pad(0, 13, 0, 21, 5.4, 6.4, sh(N, .08), { e1: .6, e2: .6 }); [-1, 1].forEach(s => { k.tilt(s * 9.4, 14.6, 1, 0, 0, s * 7, () => k.pad(0, -17, 0, 5, 18, 5, sh(N, -.08), { e1: .6, e2: .6 })); }); k.box(0, 0, 3.4, .6, 15, .5, "steel", { r: .1, seg: 1 }); k.tilt(0, 14.4, 3, 0, -20, 0, () => k.pad(0, 0, 0, 9, 3.6, 2, sh(N, .16), { e1: .6, e2: .6 })); k.box(5, 3.4, 3.4, 5, .7, .6, sh(N, -.3), { r: .1, seg: 1 }); }); } }); mark("jacket", 62, 29, 10);
    if (v.side !== 0) k.at(128, 0, 33, -84, () => F.office(k, { c: "#4a5468", c2: "#6a768c" }));
    // 一排鐵櫃：上面立著一本一本的清冊
    [[246, ["2021", "2022", "2023"]], [262, ["A 排", "B 排", "C 排"]], [278, ["簽收", "移交", "銷毀"]]].forEach(([x, t]) => k.put("filecab", x, 9, { w: 15.4, d: 15, h: 34, n: 3, t, c: "#93a3a0" })); k.use("plain"); ["#e0483c", "#3f74c8", "#f2ead2", "#e0483c", "#3f74c8", "#f2ead2", "#4f9a58", "#e8a33a"].forEach((c, i) => { const x = 242 + i * 5.2, h = 11 + (i * 5) % 3; k.tilt(x, 34, 8, 0, 0, i === 7 ? -9 : 0, () => { k.box(0, 0, 0, 4.6, h, 9, k.c(c), { r: .4, seg: 1 }); k.box(0, h * .5, 4.56, 3, h * .32, .2, "=#fffdf4", { r: .05, seg: 1 }); }); }); mark("books", 260, 40, 12);
    if (CLIP && v.front !== 0) frontwall(k, 144, 152, [[-14, 14, 0, 46]], () => k.doorway(-14, 14, 46, { kind: "metal", c: METALD, frame: B1D, beyond: "#cfdad4" }, "b1hall"));
    tubes(k, [[70, 40], [200, 40], [140, 76, .5]]); if (v.more) v.more(k, CLIP);
    return { night: () => false, dayL: COOL, block: v.block || [], stand: v.stand || { o14_jacket: [82, 71], doc_access: [40, 114], doc_signbook: [66, 114], o14_bento: [86, 114], o14_photo: [103, 114], o14_brokencam: [18, 94], d14_kettle: [16, 92] }, poses: v.poses || [{ at: [124, 92], x: 127, z: 34 + sitz(k), head: -44 }, { at: [152, 78], x: 156, z: 24 }] };
  };
  room("police", "evoffice", (k, ph) => PD.evoffice(k, ph));

  /* ---------- 證物室鐵架區：C-2、C-4 還站著；C-3 整座往走道倒下，露出牆上的固定片、破洞和水痕 ----------
     k.o.body＝老鄭還在（第 1 天）、k.o.outline＝只剩地上的線、k.o.dog＝豆花在場
     重現（set:"cut"）：C-3 從站著到倒下，o.fall 0～1；o.front＝底層前排還有幾箱、o.top＝頂層有幾箱、o.ladder＝梯子立著 */
  const RW = 84, RD = 15, RH = 58, RX = 157, TILT = 77, SHELF = [0, 1, 2, 3].map(i => 4.2 + i * (RH - 3) / 4), LX = 138, LZ = 30, XS = [122, 146, 168, 191];
  // 一層四格的箱子；skip(第幾層, 第幾格)＝空的
  const LABEL = [["2019 偵字", "0457"], ["2020 偵字", "0318"], ["2021 偵字", "0882"], ["2021 偵字", "1140"], ["2022 偵字", "0076"], ["2022 偵字", "0931"], ["2022 偵字", "1302"], ["2023 偵字", "0204"], ["2024 偵字", "0555"], ["2025 偵字", "0712"]];
  const full = (seed, skip, f) => (k, w, h, i) => { const q = K.rng(seed + i * 7), u = w / 4; for (let j = 0; j < 4; j++){ const x = -w / 2 + u * (j + .5); if (skip && skip(i, j)){ if (f) k.at(x, 0, 0, 0, () => f(k, u, h, i, j)); continue; } k.at(x + (q() - .5) * 1.2, 0, (q() - .5) * .8, (q() - .5) * 5, () => F.evbox(k, { w: u - 2.6 - q() * 1.4, d: RD - 3.4, h: h - 1.2 - q() * 2, c: ["#d6a76c", "#cf9f64", "#ddb27c"][q() * 3 | 0], t: LABEL[(i * 4 + j + seed) % LABEL.length] })); } };
  // 頂層的箱子：前後兩排，一排七箱；i 0～13
  const topbox = (k, i, w = RW) => { const c = i % 7, r = i / 7 | 0, u = (w - 7) / 7; k.at(-w / 2 + 3.5 + u * (c + .5), 0, r ? 3.2 : -3.2, (i * 37 % 7) - 3, () => F.evbox(k, { w: u - 1, d: 6.2, h: 8.6 + i % 3, c: ["#d6a76c", "#cf9f64", "#ddb27c"][i % 3], label: r ? 1 : 0 })); };
  // 倒下來的 C-3：先照站著的樣子做，再整座往前轉
  const fallen = (k, f) => k.tilt(RX, 0, 3.6, 0, TILT, 0, () => k.at(0, 0, -RD / 2, 0, f));
  const PHOTOCAM = (g, w, h) => { R(g, 0, 0, w, h, "#1c2230"); P(g, [[w * .06, h * .3], [w * .94, h * .22], [w * .94, h * .7], [w * .06, h * .78]], "#8f7a5a"); L(g, [[w * .3, h * .24], [w * .16, h * .78]], "#6d86a8", w * .07); RR(g, w * .42, h * .36, w * .44, h * .2, h * .01, "#fffdf4"); O(g, w / 2, h * .88, w * .12, "#ffffff"); O(g, w / 2, h * .88, w * .09, "#e8edf2"); T(g, "3%", w * .8, h * .08, h * .075, "#ff6a5a", { b: 900 }); L(g, [[w * .98, h * .02], [w * .7, h * .2], [w * .84, h * .3]], "rgba(255,255,255,.85)", w * .012); L(g, [[w * .7, h * .2], [w * .52, h * .12]], "rgba(255,255,255,.7)", w * .01); };
  const WORKLIST = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf4"); T(g, "9/24 晚　C-3 底層", w / 2, h * .1, h * .085, "#2b2f45", { b: 900 }); ["① 前排 14 箱", "→ 先搬到頂層", "② 後排拍照核對", "③ 頂層拍標籤", "→ 搬回原位"].forEach((t, i) => T(g, t, w * .08, h * (.27 + i * .145), h * .085, "#2b4a8a", { a: "left", b: 800 })); [[.27], [.56]].forEach(([y]) => L(g, [[w * .82, h * y], [w * .87, h * (y + .04)], [w * .96, h * (y - .05)]], "#e0302c", h * .02)); };
  // 仰躺：右手往上伸著，像是想抓住什麼
  RIG.ACTS.lieGrab = { t: 2, k: [{ rot: -90, sF: 128, eF: 24, tF: 14, sB: 26, eB: 34, hF: 8, kF: 14, hB: 18, kB: 20, es: 1 }] };
  const ZHENG = { ...EP14.looks.zhengW, gloves: "#5a5852" };
  room("police", "evshelf", (k, ph) => {
    const CLIP = k.o.clip, CUT = CLIP && k.o.set === "cut", body = k.o.body ?? ph === 0;
    b1(k, LINE.shelf, [[0, 340]], CLIP ? { lip: 0 } : {}); k.zone("L", () => flood(k, LINE.shelf, [[-98, -2]])); k.zone("R", () => flood(k, LINE.shelf, [[2, 98]]));
    // C-2、C-4：每一座的立柱上都貼著那張手寫的紙
    k.put("evrack", 57, 9.6, { w: 80, d: RD, h: RH, sign: 1, fill: full(1, (i, j) => i === 1 && j === 0 || i === 2 && j === 2) }); k.mark("o14_sign", 222, 38, 18);
    k.put("evrack", 260, 9.6, { w: 80, d: RD, h: RH, sign: -1, fill: full(4, (i, j) => i === 1 && j === 3 || i === 3 && j === 1, (q, u, h, i, j) => { if (j !== 3) return; q.use("plain"); q.box(0, .05, 0, u - 1, .12, RD - 2.6, "=#b3a88f", { r: .02, seg: 1 }); q.box(0, .18, .4, u - 5, .1, RD - 6, "=#a9bfda", { r: .02, seg: 1 }); q.pic(0, -2.2, RD / 2 + .3, u - 3, 4.6, LINES("#fffdf4", [["12　2022 偵字 1187", 1, "#2b2f45"]]), { k: 22 }); }) }); k.mark("o14_slot", 289, 25, 16);
    // 旁邊那座的下排固定片也鏽成一團
    k.at(6, 14.6, 0, 0, () => F.wallclip(k, { rust: 1 })); k.use("rough"); k.box(12.6, 15.8, 1.6, 9, 2.2, 1, "=#8a5230", { r: .3, seg: 1 }); k.mark("o14_otherbolt", 7, 21, 5);
    // C-3 原本的位置：上排四個粉碎的洞、下排四個鏽斷的固定片、鉛筆寫的日期和水位
    if (!CUT){ XS.forEach((x, i) => { k.at(x, 49, 0, 0, () => F.wallhole(k, { r: 3.8, seed: i + 3 })); k.at(x, 14.6, 0, 0, () => F.wallclip(k, { rust: 1 })); }); k.mark("ev_bracket", 191, 49, 2); k.mark("ev_bolt", 122, 20, 5); }
    k.pic(170, 31.4, .3, 40, 6.4, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "2023.7.28　112 cm", w / 2, h * .54, h * .72, "#4a4f5c", { b: 800 }); }, { cut: 1, k: 12 }); k.mark("o14_wallline", 170, 34, 2);
    if (CUT) return cutrack(k);
    // 倒下的 C-3：底邊靠著牆腳，頂邊壓在走道上；底層後排是「2023 淹水」的舊箱子，頂層的箱子大部分還卡著
    const down = got("xu3") && ph > 0; fallen(k, () => { F.evrack(k, { w: RW, d: RD, h: RH, air: 1, fill: (q, w, h, i) => { if (i === 0) [-26, -9, 24].forEach((x, j) => q.at(x, 0, -3, 180 + j * 3 - 3, () => F.evbox(q, { w: 15, d: 6.6, h: 9, wet: 1 }))); else if (i === 3){ if (!down) for (let j = 0; j < 14; j++) if (![3, 9, 11, 13].includes(j)) topbox(q, j); } else full(i * 3 + 2, (a, b) => i === 2 && b === 1)(q, w, h, i); } });
      XS.forEach((x, i) => k.at(x - RX, 45, -RD / 2 - 1.4, 0, () => F.wallclip(k, { plug: 1 }))); k.at(-RW / 2 + 5, 10, -RD / 2 - 1.2, 180, () => k.tilt(0, 0, 0, 0, 0, 172, () => { k.use("metal"); k.box(0, -4, 0, 13, 8, .5, "=#e4eaf0", { r: .4, seg: 1 }); k.pic(0, -3.6, .3, 12.2, 7.2, LINES("#e4eaf0", [["1998", .9, "#3a4358"], ["每層 80 kg", 1.05, "#c8302a"]]), { k: 24 }); k.rod([-5.4, 0, .2], [-5.4, 0, .9], .7, "=#8b98a4", { seg: 8 }); })); });
    k.blob(RX, 34, RW + 14, 70); k.mark("ev_shelf", 134, 28, 44); k.mark("o14_plate", 120, 21, 14);
    // 底板夾縫裡的盒子：找到以後才看得到
    if (got("o14_guncase")){ k.tilt(148, 18.4, 13, 0, -8, 0, () => F.guncase(k, {})); k.tilt(126, 17, 7, 12, -14, 9, () => { k.use("paint"); k.box(0, 0, 0, 20, .9, 11, "=#9db4cf", { r: .2, seg: 1 }); }); } k.mark("o14_guncase", 142, 24, 10);
    // 摔在地上的紙箱、A 字梯（一隻腳被壓彎）、梯子旁邊掉了一隻鞋
    [[80, 46, 20, 0], [72, 66, -24, 1], [213, 40, 14, 2], [226, 82, -12, 1]].forEach(([x, z, a, i]) => k.at(x, 0, z, a, () => F.evbox(k, { ground: 1, w: 15, d: 11.4, h: 9.6, c: ["#d6a76c", "#cf9f64", "#ddb27c"][i] }))); k.at(228, 0, 62, 9, () => F.stepladder(k, { flat: 1, bent: 1 })); k.mark("ev_ladder", 224, 8, 64); k.at(254, 0, 76, -36, () => { k.use("leather"); k.pad(0, 0, 0, 4.6, 3.6, 9.6, "=#4a3a34", { e1: .6, e2: .5 }); k.box(0, 0, 0, 4.8, .8, 9.8, "=#2f2826", { r: .3, seg: 1 }); });
    // 手機、夾板上的工作單、黑色的小筆記本、右手的棉紗手套
    k.at(97, .1, 75, 16, () => { k.use("plain"); k.box(0, 0, 0, 7.6, 1, 14, "=#2b2f3c", { r: .7 }); k.pic(0, 1.05, 0, 6.8, 13, PHOTOCAM, { lay: 1, lit: 1, k: 20 }); }); k.mark("ev_phone", 97, 5, 75); k.at(49, .1, 63, -8, () => F.clipboard(k, { w: 16, d: 21, draw: WORKLIST })); k.mark("o14_worklist", 49, 5, 63);
    k.at(194, .1, 75, -14, () => { k.use("leather"); k.box(0, 0, 0, 9, 1.8, 12, "=#2a2c36", { r: .6 }); k.use("plain"); k.box(.3, .3, .3, 8.8, 1.2, 11.8, "=#f3ead2", { r: .2, seg: 1 }); k.box(3, 1.75, 0, .7, .2, 12.2, "=#d8342a", { r: .05, seg: 1 }); }); k.mark("o14_notebook", 194, 6, 75);
    k.at(118, .1, 83, 34, () => glove(k, "=#d8d2c2", "=#c2a58a")); k.mark("d14_glove", 118, 5, 83);
    // 秤重的推車：許知夏把頂層的箱子一箱一箱搬下來秤
    k.at(283, 0, 52, 180, () => F.dolly(k, { w: 40, d: 21, c: "#4f78a8" })); if (down){ for (let i = 0; i < 9; i++) k.at(270 + (i % 3) * 12.4, 5.6 + (i / 3 | 0) * 9.4, i < 6 ? 52 : 51, (i * 31 % 9) - 4, () => F.evbox(k, { w: 11.4, d: 13, h: 9.2, c: ["#d6a76c", "#cf9f64", "#ddb27c"][i % 3] })); k.at(318, 0, 46, -14, () => F.floorscale(k, { t: "212.4 kg" })); } else if (ph > 0) k.at(318, 0, 46, -14, () => F.floorscale(k, {})); k.mark("ev_weigh", 292, down ? 26 : 12, 56);
    if (ph === 0 && !CLIP) [[62, 74, 1], [106, 88, 2], [203, 84, 3], [242, 80, 4]].forEach(([x, z, n]) => k.put("marker", x, z, { n }));
    if (!body && (k.o.outline ?? ph > 0)) k.at(158, .06, 70, 90, () => F.bodyline(k, {})); k.mark("o14_body", 158, 12, 80);
    if (k.o.dog) k.at(206, 0, 74, 180, () => F.dog(k, { pose: "sit", vest: "豆花", vestC: "#3a5a8a", collar: "#d8342a" }));
    tubes(k, [[60, 40], [170, 40], [280, 40]]);
    return { night: () => false, dayL: COOL, stand: { o14_body: [138, 138], ev_shelf: [106, 104], o14_slot: [284, 84], o14_sign: [232, 84], ev_ladder: [232, 150], o14_notebook: [186, 150], ev_weigh: [288, 144] },
      people: o => body && !o.clip ? [{ id: "zhengBody", L: ZHENG, act: "lieGrab", mood: "tired", ...(k.id === "paper" ? { x: 182, y: 60 + 70, up: 4 } : { x: 158, y: 60 + 45, aim: 1, head: 180, up: k.v(7.4, 5.4) }) }] : [] };
  }, o => ["body", "outline", "dog"].map(q => o[q] === undefined ? "-" : +!!o[q]).join("") + (got("xu3") ? "w" : "") + (got("o14_guncase") ? "g" : ""));
  /* 真相重現用的 C-3（站著 → 往前傾 → 倒下），每一格看 o：
     top 頂層有幾箱、front 底層前排還剩幾箱（0～7）、floor 梯子旁邊的地上疊了幾箱、ladder 梯子在、pull 最裡面那一箱拉出來多少、
     snap 下排的螺栓斷了多少（0～1）、fall 倒下多少（0～1）、loose 上排的固定片從牆上拔出來、list 清冊放在地上、side 前面的牆（1 只有左半邊，從右邊拍；2 整面，在房間裡面拍） */
  const cutrack = k => {
    const top = [], front = [], floor = [], holes = [], heads = [], TAN = ["#d6a76c", "#cf9f64", "#ddb27c"];
    k.blob(RX, 12, RW + 12, 24); const rack = k.part(RX, 0, 17.2, () => k.at(0, 0, -RD / 2, 0, () => {
      F.evrack(k, { w: RW, d: RD, h: RH, air: 1, fill: (q, w, h, i) => { if (i === 0) [-29, -10, 9, 28].forEach((x, j) => q.at(x, 0, -3.4, j * 2 - 3, () => F.evbox(q, { w: 15, d: 6.4, h: 9, wet: 1 }))); else if (i < 3) full(i * 3 + 2, (a, b) => i === 2 && b === 1 || i === 1 && b === 0)(q, w, h, i); } });
      XS.forEach(x => k.at(x - RX, 45, -RD / 2 - 1.6, 0, () => F.wallclip(k, { plug: 1 })));
      k.at(-RW / 2 + 8.4, 25.6, RD / 2 + .6, 0, () => { k.use("metal"); k.box(0, 0, 0, 14, 8, .5, "=#e4eaf0", { r: .4, seg: 1 }); k.pic(0, .4, .3, 13.2, 7.2, LINES("#e4eaf0", [["1998", .9, "#3a4358"], ["每層 80 kg", 1.05, "#c8302a"]]), { k: 24 }); });
      for (let i = 0; i < 14; i++) top.push(k.part(0, SHELF[3], 0, () => topbox(k, i)));
      for (let i = 0; i < 7; i++) front.push(k.part(-34 + i * 11.4, SHELF[0], 3.6, () => F.evbox(k, { w: 10.4, d: 6.4, h: 8.6 + i % 2, c: TAN[i % 3] })));
    }));
    // 牆上：上排的洞（拔出來以後才有）、下排生鏽的固定片
    XS.forEach((x, i) => { holes.push(k.part(x, 49, 0, () => F.wallhole(k, { r: 3.8, seed: i + 3 }))); k.at(x, 14.6, 0, 0, () => F.wallclip(k, { rust: 1 }));
      heads.push(k.part(x, 18, 4.6, () => { k.use("rough"); k.turn(0, 0, 0, [[1.4, 0], [1.4, 1.5], [2.3, 1.5], [2.3, 3.1], [1.5, 3.6], [0, 3.6]], i % 2 ? "=#8a5230" : "=#7d482a", { seg: 6 }); })); });
    const list = k.part(196, .1, 46, () => k.at(0, 0, 0, 24, () => F.clipboard(k, { w: 16, d: 21, draw: WORKLIST })));
    const corner = [[0, 150], [150, 340]].map(([a, b]) => k.part(0, 0, k.d, () => k.at(b, 0, 0, 180, () => k.wallRun({ a: 0, b: b - a, h: 78, t: 6, c: B1, base: B1D }))));
    // 梯子、搬下來先放在地上的箱子
    const ladder = k.part(LX, 0, LZ + 11, () => k.at(0, 0, -11, 0, () => F.stepladder(k, {}))); [[98, 34, 6], [96, 35, -8], [82, 44, 20], [101, 33.6, 3]].forEach(([x, z, r], i) => floor.push(k.part(x, [0, 9.8, 0, 19.6][i], z, () => k.at(0, 0, 0, r, () => F.evbox(k, { w: 14, d: 11, h: 9.6, c: TAN[i % 3] })))));
    k.tick((t, o) => { const f = o.fall || 0, shake = o.creak ? Math.sin(t * 50) * .003 * o.creak : 0; rack.rotation.x = (f * TILT) * DEG + shake; rack.position.z = -13.6 * f * f; ladder.visible = !!o.ladder; ladder.rotation.x = f * 78 * DEG; ladder.position.z = f * 10;
      top.forEach((q, i) => { q.visible = i < (o.top || 0); q.position.z = f * 5 * (i % 3 + 1) / 3 + (i === 10 ? 7 * (o.pull || 0) : 0); }); front.forEach((q, i) => { q.visible = i < (o.front || 0); }); floor.forEach((q, i) => { q.visible = i < (o.floor || 0); }); holes.forEach(q => { q.visible = !!o.loose; }); list.visible = !!o.list; corner.forEach((q, i) => { q.visible = (o.side || 0) > i; });
      heads.forEach((q, i) => { const u = Math.min(1, Math.max(0, (o.snap || 0) * 1.6 - i * .2)); q.visible = u < 1; q.position.set(u * 5, u * (6 - 20 * u), u * 9); q.rotation.set(u * 4, 0, -u * 3); }); });
    tubes(k, [[60, 40], [170, 40], [280, 40]]); return { night: () => false, dayL: COOL };
  };

  /* =========================================================
     鑑識中心、法醫室（共用的房間，加上這一集的東西）
     ========================================================= */
  room("lab", "lab", (k, ph) => {
    // 採證台：放大鏡底下一顆斷掉的螺栓，便條上兩個字；白盤子裡是另外三顆
    const back = CG3.lab(k, ph, { bench: q => { q.at(62, 18, 31, 0, () => { F.lensstand(q, {}); q.at(0, 0, 9.4, -24, () => F.oldbolts(q, { n: 1 })); }); sheet(q, 80, 18, 37, 7, 11, 9.4, (g, w, h) => { R(g, 0, 0, w, h, "#ffe985"); T(g, "竹子", w / 2, h * .54, h * .5, "#2b3f6a", { b: 900 }); }); q.mark("d14_bolt", 62, 30, 34);
        if (got("ev_bolt")){ q.use("plain"); q.box(38, 18, 32, 20, 1, 12, "=#f6f9fb", { r: .5 }); q.at(38, 19, 32, 0, () => F.oldbolts(q, { n: 3, gap: 6 })); } q.put("microscope", 98, 31, { y: 18, s: .9 }); } });
    return { ...back, stand: { ...back.stand, d14_bolt: [66, 112] }, poses: [{ at: [40, 120], x: 34, z: 62, head: 24 }] };
  });
  room("morgue", "mroom", (k, ph) => {
    // 皮夾裡夾著的照片：女兒小時候坐在爸爸的肩膀上
    const KID = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); grad(g, w * .06, h * .06, w * .88, h * .88, ["#bfe2f4", "#d8ecc6"]); bust(g, w * .5, h * .74, h * .17, { ...EP14.looks.zhengC, hair: "#2a2624", laugh: 1 }); bust(g, w * .5, h * .33, h * .13, { skin: "#f0cba6", hair: "#2a2220", top: "#f2a0b4", long: 1, laugh: 1 }); };
    const back = CG3.morgue(k, ph, { tray: q => { q.at(-10, .2, 5, 6, () => { F.openwallet(q, {}); q.pic(-4.6, 1.5, .8, 6.6, 5.2, KID, { lay: 1, k: 24 }); });
        q.at(-11, .3, -5, 0, () => { q.use("metal"); q.ring(0, .5, 0, 2.1, .3, "=#c9d2dc", { rx: 90, a: 22, b: 6 }); [[2.6, 1.2, 24], [2.4, -1.4, -20]].forEach(([x, z, a]) => q.at(x, .2, z, a, () => { q.box(2.2, 0, 0, 5, .5, 1.1, "=#dfe6ee", { r: .1, seg: 1 }); q.box(0, 0, 0, 2.2, .6, 2.4, "=#b8c4d0", { r: .5, seg: 1 }); })); q.use("plain"); q.at(-3.6, .1, .6, -20, () => { q.box(0, 0, 0, 5.4, 1.4, 3.4, "=#2b2f3c", { r: .8 }); [-1.1, 1].forEach((x, i) => q.box(x, 1.4, 0, 1.2, .24, 1.2, i ? "=#e0483c" : "=#c9d2dc", { r: .2, seg: 1 })); }); });
        q.at(2.6, .2, -4, 8, () => F.glasses(q, { c: "#6a4630" }), 1.25); q.at(5.4, .3, 6, 14, () => glove(q, "=#6d6a62", "=#3a3834"), .9); q.at(13.4, .3, 3, -16, () => glove(q, "=#75726a", "=#3a3834"), .9); },
      desk: q => { q.put("paper", 56, 62, { y: Y1, w: 12, d: 15, ry: 5, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf8"); T(g, "解剖報告", w / 2, h * .11, h * .1, "#2b3350", { b: 900 }); O(g, w * .3, h * .42, w * .17, "#d9e4ea", h * .15); R(g, w * .16, h * .36, w * .28, h * .035, "#c8302a"); scrib(g, w * .56, h * .3, w * .36, 4, h * .08); scrib(g, w * .1, h * .66, w * .8, 4, h * .08); } }); q.mark("doc_autopsy", 56, 20, 63); sheet(q, 75, Y1, 61, -8, 12, 14, (g, w, h) => { R(g, 0, 0, w, h, "#1d2c44"); [.3, .42, .54, .66].forEach((y, i) => { g.strokeStyle = "#cfe0f2"; g.lineWidth = h * .026; g.beginPath(); g.ellipse(w * .5, h * (y + .06), w * (.27 + i * .02), h * .075, 0, Math.PI, 0); g.stroke(); }); R(g, w * .475, h * .2, w * .05, h * .62, "#dfeaf6"); });
        q.put("thermos", 108, 57, { y: Y1, c: "#3a7a9a", s: .95 }).put("pens", 44, 54, { y: Y1, c: "#4a8f94" }).put("cup", 95, 62, { y: Y1, c: "#f0b23a" }); },
      props: q => { q.use("plain"); q.box(186, 27, 4.6, 19, 1.4, 9, "#dfe8ea", { r: .4 }); [-6, 6].forEach(a => q.box(186 + a, 24, 2, 1.2, 3.4, 4, "#9fb0bc", { r: .3, seg: 1 })); q.put("radio", 186, 5, { y: 28.4, c: C3("#a8703f", "#ad7a4c", "#8a5a3a") }); q.at(190, 40, 7, 0, () => F.musicnotes(q, { h: 15 })); } });
    k.mark("o14_effects", 196, 22, 27); k.mark("d14_radio", 186, 36, 9);
    return { ...back, stand: { ...back.stand, d14_radio: [172, 108] }, poses: [{ at: [150, 102], x: 144, z: 47 }] };
  });

  /* =========================================================
     警局員工停車場：後門、「證物室　鄭」的車位牌、銀色轎車
     ========================================================= */
  // 後車廂裡的那一箱：封箱膠帶割開又貼回去，旁邊一張手寫的便條
  const BOOTBOX = k => { k.at(0, 0, -2, 90, () => F.evbox(k, { w: 17, d: 9, h: 7.4, t: ["2022 偵字", "1187"] })); sheet(k, -.4, 7.6, 5, 0, 8.4, 5, LINES("#fffdf6", [["2022 偵字", .8, "#2b2f45"], ["1187", 1.15, "#c8302a"]])); sheet(k, -.4, 7.6, -4, -4, 8.4, 11.6, LINES("#fff2a0", [["對照用", 1, "#2b2f45"], ["9/23 帶回", .9, "#2b2f45"], ["週五歸還", 1, "#1f3f9a"], ["鄭", 1, "#1f3f9a"]])); };
  room("lot", "lot", (k, ph) => {
    const CLIP = k.o.clip, sky = CLIP ? "night" : ph, n = SKY3.dark(sky), WALL = C3("#e2cfae", "#e2d2b6", "#bfae90"), GROUND = C3("#aeb3b4", "#b2b6b6", "#7f8486");
    k.outdoor({ h: 62, z0: -8, far: SKY3.far(sky, "city"), fz: -46, fy: 36, fh: 96, out: 90 }); k.floor({ kind: "asphalt", c: GROUND, x0: -110, x1: 430, z0: 0, z1: 76, slab: 0 }); k.floor({ kind: "asphalt", c: C3("#8b9198", "#8f959b", "#62676d"), x0: -110, x1: 430, z0: 76, z1: 170, slab: 0 });
    // 警局的後牆：小口磚、後門、三扇加了鐵窗的窗戶
    const WIN = [165, 229, 292], VIEW = (g, w, h) => { grad(g, 0, 0, w, h, n ? ["#2b3850", "#3a4a66"] : ["#dfeef6", "#b9d2de"]); R(g, w * .06, h * .3, w * .3, h * .7, n ? "#24304a" : "#8fa8b4"); R(g, w * .56, h * .46, w * .36, h * .54, n ? "#263350" : "#9db3bd"); }; k.wallRun({ a: -110, b: 430, h: 62, c: WALL, pat: "tile", pc: C3("#d2bd98", "#d4c2a2", "#ab9a7c"), base: "#77705f", crown: "#8a8270", open: [[30, 56, 0, 44], ...WIN.map(x => [x - 17, x + 17, 26, 49])] });
    k.doorway(30, 56, 44, { kind: "metal", c: C3("#7f8f9c", "#86949f", "#66727c"), frame: "#4a5058", beyond: "#cfd8d4", sign: "員工出入口", signC: "#3a4a63", signW: 32 }, CLIP ? "back" : undefined); WIN.forEach(x => k.window3({ x, y: 26, w: 34, h: 23, view: VIEW, frame: "#7a7f84", nx: 2, bars: 1 }));
    k.at(43, 0, 9, 0, () => { k.use("rough"); k.box(0, 0, -2, 32, 1.4, 15, k.c("#a39c8c"), { r: .4 }); }); k.at(0, 1.4, 0, 0, () => doormat(k, 43, 9, 22, 9, "#5a6a5a"));
    // 後門上面那支監視器；門邊的燈
    k.put("cam", 70, 0, { y: 47, turn: 24, s: 1.15 }); k.mark("cctv_b2", 70, 46, 6); k.put("wallLamp", 20, .4, { y: 36, light: { k: n ? .9 : 0, s: n ? 40 : 0 } });
    // 柱子：「證物室　鄭」的牌子，右上角被撞凹、用膠帶黏好
    k.use("rough"); k.box(111, 0, 4, 26, 64, 9, C3("#eddcbc", "#ecdfc4", "#cdbb9b"), { r: k.v(1, .4) }); k.box(111, 0, 4, 27.4, 5, 10.4, k.c("#77705f"), { r: .4, seg: 1 }); [0, 1, 2, 3].forEach(i => k.box(111, 5.4 + i * 3, 8.6, 26.2, 1.5, .3, i % 2 ? "=#2b2f3c" : "=#ffce33", { r: 0, seg: 1 }));
    k.at(111, 24, 8.6, 0, () => { k.use("paint"); k.plate(0, 0, .2, [[-11.6, 0], [-11.6, 14], [7.6, 14], [11.6, 10.4], [11.6, 0]], .7, "=#2f62b8", { bev: .1 }); k.tilt(9.8, 12.4, .9, 24, -20, 42, () => { k.box(0, -1.8, 0, 5.6, 3.6, .5, "=#2a56a2", { r: .1, seg: 1 }); }); k.pic(-.6, .6, 1, 20.4, 12.4, (g, w, h) => { g.clearRect(0, 0, w, h); T(g, "證物室", w * .42, h * .3, h * .36, "#ffffff", { b: 900 }); T(g, "鄭", w * .42, h * .74, h * .42, "#ffffff", { b: 900 }); }, { cut: 1, k: 18 }); k.tilt(11.4, 13, 1.8, 0, 0, 46, () => { k.use("plain"); k.box(0, -1.7, 0, 11, 3.6, .3, "=#f8f2dc", { r: .05, seg: 1 }); k.pic(0, -1.5, .2, 10.8, 3.2, (g, w, h) => { R(g, 0, 0, w, h, "#f8f2dc"); [[0, .16], [.84, .16]].forEach(([y, q]) => R(g, 0, h * y, w, h * q, "#d8342a")); T(g, "證物封緘", w / 2, h * .52, h * .56, "#c8302a", { b: 900 }); }, { k: 26 }); }); }); k.mark("o14_slotsign", 105, 31, 11); k.mark("d14_tape", 121, 36, 12);
    // 車位線、車擋；往馬路的車道
    k.use("noline"); [[125, 16, 2, 58], [201, 16, 2, 58], [222, 16, 2, 58], [300, 16, 2, 58], [163, 73, 78, 2], [261, 73, 80, 2]].forEach(([x, z, w, d]) => k.box(x, .05, z + (d > 9 ? d / 2 : 0), w, .12, d, "=#f7f7f0", { r: 0, seg: 1 })); [-90, -54, -18, 18, 54, 90, 126, 162, 198, 234, 270, 306, 342, 378].forEach(x => k.box(x, .05, 102, 20, .12, 2.2, "=#f3c63a", { r: 0, seg: 1 })); k.use("rough"); [-70, 10, 90, 170, 250, 330].forEach(x => k.box(x, 0, 77.4, 78, .8, 2, k.c("#c9cbc6"), { r: .3, seg: 1 })); k.put("grate", 100, 60, { w: 22, d: 8 });
    // 老鄭的銀色轎車（車頭朝右、後車廂在左邊）；一台巡邏車；一排機車
    const open = doing(k, "rummage", 114, 128, 14); if (k.o.set !== "gone") k.at(163, 0, 42, 0, () => F.car(k, { c: C3("#c6d0dc", "#c3cdd9", "#a9b4c0"), plate: "3168-TN", boot: (t, o) => o.clip ? o.boot || 0 : got("o14_car") ? 1 : open(t), load: q => { if (!CLIP) return BOOTBOX(q); const b = q.part(0, 0, 0, () => BOOTBOX(q)); q.tick((t, o) => { b.visible = !!o.box; }); } })); if (CLIP){ const g = k.part(119, 0, 52, () => F.carton(k, { w: 11, d: 9, h: 8, c: "#d6a76c", tag: 1 })); k.tick((t, o) => { g.visible = !!o.ground; }); } k.mark("o14_car", 128, 22, 42); if (!CLIP) k.at(262, 0, 42, 0, () => F.car(k, { kind: "patrol", face: -1 }));
    ["#e0483c", "#3b4256", "#f2f4f6"].forEach((c, i) => k.at((CLIP ? 246 : 34) + i * 21, 0, 50, 90 + [3, -4, 2][i], () => F.scooter(k, { c })));
    // 牆邊：冷氣室外機、一盆榕樹、掃把和畚斗
    k.at(212, 0, 9, 0, () => { F.acOut(k, {}); }); k.put("bin", 88, 9, { h: 17, c: "#4f8a68", junk: [] }).put("plant", 8, 10, { s: .95 });
    return { ...SKY3.light(sky), view: 262, edge: k.d + 30, stand: { o14_car: [112, 122], cctv_b2: [64, 82], o14_slotsign: [106, 84], d14_tape: [126, 78] } };
  });

  /* =========================================================
     鄭家客廳（港邊老公寓二樓）：磨石子地、木頭沙發、佛桌上的紅燈、餐桌上一疊影印紙
     ========================================================= */
  // 畢業照：雅文戴著學士帽，老鄭穿著唯一一套西裝，領帶打歪了
  const GRAD = (g, w, h) => { grad(g, 0, 0, w, h, ["#bfe0f2", "#e2f0d4"]); R(g, 0, h * .74, w, h * .26, "#8fbf7a"); bust(g, w * .34, h * .6, h * .2, { ...lookOf("ya"), top: "#2b2f45", coat: "#2b2f45", laugh: 1 }); P(g, [[w * .34, h * .1], [w * .56, h * .2], [w * .34, h * .3], [w * .12, h * .2]], "#23263a"); L(g, [[w * .34, h * .2], [w * .52, h * .23], [w * .53, h * .36]], "#f0b23a", h * .016); bust(g, w * .7, h * .58, h * .2, { ...EP14.looks.zhengC, top: "#f4f4f0", coat: "#3a3f52", laugh: 1 }); P(g, [[w * .69, h * .84], [w * .74, h * .83], [w * .79, h * .99], [w * .74, h]], "#d8342a"); };
  const WIFE = (g, w, h) => { grad(g, 0, 0, w, h, ["#e6e6e2", "#c9cac6"]); bust(g, w * .5, h * .58, h * .22, { skin: "#d6d4ce", hair: "#77777a", top: "#9a9a9c", long: 1, laugh: 1 }); };
  const HARBOR = ph => SKY3.win(ph, "harbor");
  room("zhenghome", "zliving", (k, ph) => {
    const WD = C3("#8a5c3e", "#8f6547", "#6d4730");
    k.room({ h: 62, wall: { c: C3("#f6e8c0", "#f2e6c8", "#ddcfa6"), base: WD, crown: "#efe2bf" }, floor: { kind: "terrazzo", c: C3("#a8c9ac", "#adc9b2", "#7f9f88") }, holes: [[10, 46, 0, 50]], win: [{ x: 243, y: 20, w: 56, h: 31, view: HARBOR(ph), frame: "#d2d8da", nx: 2, ny: 1, curtain: "#e8c98a" }], gap: [[196, 228]] });
    // 老房子牆上的水漬
    [[62, 36, 13, 20], [90, 46, 11, 14], [202, 44, 14, 16], [280, 14, 10, 18]].forEach(([x, y, w, h], i) => k.pic(x, y, .2, w, h, (g, a, b) => { g.clearRect(0, 0, a, b); const q = g.createRadialGradient(a / 2, b * .4, 1, a / 2, b * .4, a * .7); q.addColorStop(0, "rgba(170,130,70,.0)"); q.addColorStop(.7, "rgba(170,130,70,.16)"); q.addColorStop(1, "rgba(170,130,70,0)"); g.fillStyle = q; g.fillRect(0, 0, a, b); }, { cut: 1, k: 4, air: true }));
    // 浴室：門開著，洗手台上面是鏡子藥櫃（安眠藥積了灰、貼布和藥膏快用完了）
    k.doorway(10, 46, 50, { kind: "none", frame: WD, beyond: "#bcd8de", deep: 14, view: (g, w, h) => { R(g, 0, 0, w, h, "#c4dfe5"); g.strokeStyle = "#a9c9d1"; g.lineWidth = Math.max(1, w * .008); for (let i = 1; i < 7; i++) L(g, [[w * i / 7, 0], [w * i / 7, h]], "#a9c9d1", w * .008); for (let j = 1; j < 10; j++) L(g, [[0, h * j / 10], [w, h * j / 10]], "#a9c9d1", w * .008); } });
    k.at(28, 0, -6, 0, () => { k.at(0, 0, 0, 0, () => F.basin(k, {}), .82); k.at(0, 21.4, -6.4, 0, () => F.mirrorcab(k, { w: 28, h: 21, a: -96, list: [q => { q.at(-2.8, 0, 0, 0, () => { q.use("plain"); q.turn(0, 0, 0, [[0, 0], [2.4, 0], [2.4, 5], [1.7, 5.6], [0, 5.6]], "=#e8923a", { seg: 18 }); q.turn(0, 5.5, 0, [[0, 0], [2, 0], [2, 1.5], [0, 1.6]], "=#c9c4b4", { seg: 18 }); q.pic(0, .8, 2.5, 4.4, 3.4, LINES("#fffdf6", [["安眠藥", 1, "#2b2f45"], ["2023/3", .9, "#c8302a"]]), { k: 34 }); }); q.at(3.6, 0, -.6, 0, () => { q.use("plain"); q.box(0, 0, 0, 6.4, 5.4, 2.4, "=#4f9a6a", { r: .2, seg: 1 }); q.pic(0, .5, 1.24, 5.8, 4.4, LINES("#4f9a6a", [["痠痛", 1, "#ffffff"], ["貼布", 1, "#ffffff"]]), { k: 30 }); }); }, q => { q.at(-2.4, 0, 0, 0, () => { q.use("plain"); q.turn(0, 0, 0, [[0, 0], [2.6, 0], [2.6, 3], [0, 3]], "=#f4f7f8", { seg: 18 }); q.turn(0, 3, 0, [[0, 0], [2.8, 0], [2.8, 1.4], [0, 1.4]], "=#3f8a5a", { seg: 18 }); q.pic(0, .3, 2.7, 4.6, 2.5, LINES("#f4f7f8", [["腰痛專用", 1, "#3f8a5a"]]), { k: 34 }); }); q.at(4, 0, 0, 0, () => { q.use("plain"); q.turn(0, 0, 0, [[0, 0], [1.9, 0], [1.9, 4.4], [0, 4.4]], "=#bfe0ee", { seg: 16 }); q.rod([.4, 3, 0], [1.6, 7.4, 0], .34, "=#3f8fe0", { seg: 6 }); }); }] })); }); k.mark("o14_pills", 28, 33, -4);
    // 雅文的畢業照、時鐘
    k.put("frame", 112, .4, { y: 26, w: 30, h: 25, c: "gold", draw: GRAD }); k.mark("o14_grad", 112, 38, 3); k.put("wallClock", 78, .4, { y: 36, now: 1 });
    // 佛桌：鄭太太的照片、三支燒完的香、一顆滷蛋；上面兩盞紅燈
    k.put("shrinetable", 170, 11, { w: 62, d: 18, h: 30 }); k.at(170, 30, 8, 0, () => F.photo(k, { w: 16, h: 18, c: "#2b2a30", draw: WIFE })); k.at(153, 30, 11, 0, () => F.ashcenser(k, {})); k.at(187, 30, 13, 0, () => { k.use("tile"); k.turn(0, 0, 0, [[0, 0], [3, 0], [4.2, 1], [4, 1.1], [0, .7]], "=#fbfdff", { seg: 24 }); k.use("plain"); k.ball(0, 2.7, 0, 2.2, 1.9, 2.2, "=#a8652e", { a: 18, b: 14 }); }); [142, 198].forEach(x => { k.use("wood"); k.box(x, 43, 1.4, 3, 6, 2.4, "=#7a2a22", { r: .4, seg: 1 }); k.use("gold"); k.turn(x, 41.6, 4.4, [[0, 0], [2.6, 0], [3, 1], [0, 1]], "gold", { seg: 20 }); k.turn(x, 49, 4.4, [[0, 0], [3, 0], [2.4, 1], [0, 1.2]], "gold", { seg: 20 }); k.light(x, 45.6, 4.6, { c: "#ff4a3a", k: 0, s: 26 }); k.turn(x, 42.6, 4.4, [[0, 0], [2, 0], [3, 2], [3, 4.6], [2.2, 6.4], [0, 6.4]], "=#ff5140", { seg: 20, mat: "glow" }); }); k.mark("o14_altar", 170, 40, 15);
    // 老鄭的木頭沙發、開關卡在 1 的電風扇
    k.at(24, 0, 54, 90, () => F.oldsofa(k, { w: 62, d: 25 })); k.mark("d14_sofa", 25, 22, 62); k.at(60, 0, 30, 24, () => F.fan(k, { c: "#d8e2e8", on: 0 })); k.mark("d14_fan", 60, 30, 32);
    // 餐桌：影印的報廢清冊、一張一張箱子內容的照片、一碗乾掉的泡麵；兩張紅色的圓凳
    k.put("table", 118, 42, { w: 74, d: 27, h: 17, c: C3("#b07a4a", "#b38355", "#8a5d38") }); const DOC = i => (g, w, h) => { R(g, 0, 0, w, h, "#fffdf8"); T(g, "2023 淹水", w / 2, h * .12, h * .1, "#2b3350", { b: 900 }); T(g, "報廢清冊", w / 2, h * .25, h * .1, "#c8302a", { b: 900 }); scrib(g, w * .1, h * .4, w * .8, 6, h * .09); if (i) L(g, [[w * .08, h * .59], [w * .9, h * .59]], "#e0302c", h * .02); }; [[91, 41, -8, 0], [101, 43, 5, 1]].forEach(([x, z, a, i]) => sheet(k, x, 17 + i * .14, z, a, 12, 16, DOC(i))); k.use("plain"); k.box(92, 17, 33.4, 11, 1.8, 7, "=#f6f3ea", { r: .1, seg: 1 });
    [0, 1, 2, 3, 4, 5].forEach(i => sheet(k, 115 + (i % 3) * 8.6, 17 + i * .03, i < 3 ? 35.4 : 46, [6, -5, 3, -7, 5, -3][i], 7.6, 9, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); R(g, w * .07, h * .06, w * .86, h * .7, ["#cfd8dc", "#d8d2c4", "#c8d4c8"][i % 3]); P(g, [[w * .2, h * .34], [w * .8, h * .3], [w * .82, h * .66], [w * .18, h * .68]], "#d8ac74"); R(g, w * (.3 + i % 2 * .16), h * .38, w * .24, h * .16, ["#5a6a8a", "#8a5a4a", "#4a7a5a"][i % 3]); T(g, ["0076", "0318", "0457", "0882", "0931", "1140"][i], w / 2, h * .88, h * .15, "#3a4358", { b: 800 }); })); k.at(146, 17, 44, 0, () => { k.use("tile"); k.turn(0, 0, 0, [[0, 0], [2.4, 0], [2.6, .8], [5, 3.6], [5.4, 4.8], [4.9, 4.8], [4.2, 3.2], [0, 2.9]], "=#f6f2e8", { seg: 28 }); k.use("plain"); k.turn(0, 3, 0, [[0, 0], [4.2, 0], [4.4, .5], [0, .6]], "=#a8743a", { seg: 24 }); [[-1.6, .4, 1.9], [1.3, -.8, 1.7], [.2, 1.6, 1.5], [-.4, -1.6, 1.3]].forEach(([x, z, r], i) => k.ring(x, 3.9 + i * .1, z, r, .34, i % 2 ? "=#d8a452" : "=#c8923f", { rx: 90, a: 18, b: 5 })); k.rod([-6.4, 5, 2.2], [6.6, 5, .4], .34, "=#d8a06a", { seg: 6 }); k.rod([-6.2, 5, 3.4], [6.4, 5, 2], .34, "=#d8a06a", { seg: 6 }); }); k.mark("o14_table", 100, 21, 42);
    [[72, 56], [164, 62]].forEach(([x, z]) => k.put("stool", x, z, { c: "#e0403a", h: 12 }));
    // 鞋櫃：一雙擦得很亮的皮鞋、鞋盒上的字；旁邊一袋綁好的寶特瓶
    k.at(276, 0, 50, -90, () => k.put("cabinet", 0, 0, { w: 40, d: 18, h: 24, c: C3("#a8764c", "#ab7d56", "#80583a"), rows: [[2, 2, "d"]] })); k.at(272, 24, 41, 12, () => { k.use("leather"); [-3.2, 3.2].forEach(x => { k.pad(x, 0, 1, 4.4, 3.4, 10.6, "=#23242e", { e1: .6, e2: .5 }); k.pad(x, 1.4, -2.6, 4, 4, 4.6, "=#23242e", { e1: .5, e2: .5 }); k.ball(x - .5, 3, 3.4, .9, .24, 1.5, "=#ffffff", { a: 10, b: 6, mat: "sheen" }); }); }); k.at(273, 24, 58, 0, () => { F.shoebox(k, { w: 20, d: 11, h: 7.6, c: "#efe2c4" }); k.pic(0, .6, 5.62, 19, 6.4, LINES("#fff6dc", [["雅文升護理長", 1, "#2b2f45"], ["那天穿", 1, "#2b2f45"]]), { k: 22 }); }); k.mark("d14_shoes", 272, 33, 52);
    k.put("petbag", 238, 72, {}); k.mark("d14_bottles", 238, 16, 74); doormat(k, 212, 82, 26, 12, "#a8623a"); ceil(k, 128, 46);
    return { ...SKY3.inside(ph), view: 256, stand: { d14_sofa: [54, 122], d14_shoes: [250, 112], o14_pills: [30, 72], o14_altar: [176, 86] }, poses: [{ at: [166, 106], x: 176, z: 40, head: -28 }] };
  });

  /* =========================================================
     監視器片段
     ========================================================= */
  const { at, within, soft, span, vw, glide, pov, cast } = CLIP3.kit, CLIPS = {}, W6 = (x, z, h) => [x, z + 60, h || 0];
  CLIP3.ARM.backache = { t: 1, k: [{ sF: -34, eF: 74, oF: 24, sB: -34, eB: 74, oB: 24, lean: -9, hx: -10, es: 1 }, { sF: -36, eF: 78, oF: 24, sB: -36, eB: 78, oB: 24, lean: -13, hx: -14, es: 1, mo: 1 }] };      // 兩隻手扶著後腰
  CLIP3.ARM.notecall = { ...RIG.ACTS.write, also: "oldphone", ik: { B: "ear" }, k: RIG.ACTS.write.k.map(f => ({ ...f, iB: 1, lean: 3, hx: 6, hz: 5, mo: 1 })) };      // 一邊講電話一邊寫字
  CLIP3.LEG.kneeup = { hF: 78, kF: 92, hB: -6, kB: 2, lean: -5 };      // 抬起一邊膝蓋，頂一下手上的箱子
  // 手上的東西：折起來的「小心地滑」、磁卡
  Object.assign(CLIP3.ITEM, {
    wetboard: { way: "hang", c: "#ffce33", f(k, c){ k.at(0, -17, 0, 0, () => F.wetsign(k, { fold: 1 }), .72); } },
    keycard: { way: "up", c: "#f2f6fa", f(k, c){ k.use("plain"); k.box(0, -.4, 0, 4.4, 3, .3, c, { r: .3, seg: 1 }); k.box(0, 1.2, 0, 4.4, .8, .36, "=#2f62b8", { r: .1, seg: 1 }); } }
  });

  /* ---------- B1 走廊：攝影機在走廊底，往走廊口看；證物室的門在右手邊 ---------- */
  const IN14 = [W6(-18, 37), W6(14, 37), W6(150, 38)], OUT14 = IN14.slice().reverse(), INDOOR = [W6(176, 15), W6(176, -20)], READER = W6(197, 15), PEEPAT = W6(177, 10), BAG = "bag/#f4f6f8";
  const leave = more => q => ({ line: [...INDOOR.slice().reverse(), ...OUT14], k: within(q.k, .02, 1), ...more });
  const HALL14 = {
    "17:31:20": { caiC: leave() },
    "19:02:10": { zhengC: leave() },
    "19:41:30": { zhengC: q => q.k < .8 ? { line: [...IN14, READER], k: within(q.k, 0, .64), pose: q.k < .66 ? "stand+carry@" + BAG : "stand+reach@keycard&" + BAG, head: q.k < .64 ? undefined : 180 } : { line: [READER, ...INDOOR], k: within(q.k, .8, .98), pose: "stand+carry@" + BAG } },
    "22:08:00": { taoC: q => q.k < .56 ? { line: [W6(30, 40), W6(150, 32)], k: within(q.k, 0, .54), pose: "stand+broom" } : { line: [W6(150, 32), PEEPAT], k: within(q.k, .57, .68), pose: q.k > .82 ? "stand+knock" : q.k > .69 ? "stand+peek" : "stand", head: q.k < .68 ? undefined : 180 } },
    "22:20:10": { taoC: q => q.k < .4 ? { line: [W6(150, 24), W6(72, 17)], k: within(q.k, 0, .34), pose: q.k < .35 ? "stand+carry@wetboard" : "stand+put", head: q.k < .34 ? undefined : 200 } : { line: [W6(72, 17), W6(30, 36), ...OUT14.slice(1)], k: within(q.k, .42, 1) } },
    "22:40:05": { taoC: q => ({ line: [...IN14, W6(174, 17)], k: within(q.k, 0, .74), head: q.k < .74 ? undefined : 180 }) },
    "22:40:30": { taoC: q => q.k < .5 ? { line: [W6(174, 17), W6(74, 17)], k: within(q.k, .06, .42), pose: q.k > .43 ? "stand+reach" : "stand", head: q.k > .42 ? 204 : undefined } : { line: [W6(74, 17), W6(30, 36), ...OUT14.slice(1)], k: within(q.k, .52, 1), pose: "stand+carry@wetboard" } },
    "23:30:00": {}, "01:58:05": {},
    "02:03:10": { liuC: q => q.k < .66 ? { line: [...IN14, READER], k: within(q.k, 0, .46), pose: q.k > .47 ? "stand+reach@keycard" : "stand", head: q.k < .46 ? undefined : 180, mood: "shock" } : { line: [READER, PEEPAT], k: within(q.k, .66, .72), pose: q.k > .72 ? "stand+peek" : "stand", head: q.k < .72 ? undefined : 180, mood: "shock" } },
    "02:04:00": { liuC: q => ({ line: [PEEPAT, ...OUT14], k: within(q.k, .1, 1), mood: "shock" }) },
    "02:09:00": { jianC: q => q.k < .58 ? { line: [...IN14, READER], k: within(q.k, 0, .42), pose: q.k > .43 ? "stand+reach@keycard/#f0c24a" : "stand", head: q.k < .42 ? undefined : 180, mood: "worried" } : { line: [READER, ...INDOOR], k: within(q.k, .62, .8), mood: "worried" }, liuC: q => ({ line: [W6(-60, 37), W6(150, 44), W6(160, 40), ...INDOOR], k: q.k < .8 ? within(q.k, 0, .56) * .8 : .8 + .2 * within(q.k, .8, .98), mood: "shock" }) }
  };
  // 晃一下：畫面歪一點、天花板的燈管掉下一點灰
  const jolt = q => at(q) === "01:58:05" ? Math.max(0, 1 - Math.abs(q.k - .4) / .22) : 0;
  const HALLCAM = pov(300, 57, 71, 65, 17, 46, 60);
  CLIPS.cctv_b1 = cast(HALL14, { room: () => "police/b1hall", opt: q => { const t = at(q), u = q ? q.k : 0; return { phase: 0, sign: t === "22:20:10" ? u > .38 : t === "22:40:05" ? 1 : t === "22:40:30" ? u < .47 : 0, mop: t === "22:08:00" ? u >= .56 : 0 }; },
    view: q => { const a = jolt(q); return a ? { ...HALLCAM, roll: Math.sin(q.k * 90) * 1.5 * a, x: HALLCAM.x + Math.sin(q.k * 120) * 1.4 * a } : HALLCAM; },
    door: (to, near, q) => { const t = at(q), u = q ? q.k : 0; return to === "facility" ? 1 : to !== "evoffice" ? 0 : t === "17:31:20" || t === "19:02:10" ? 1 - within(u, .3, .46) : t === "19:41:30" ? within(u, .72, .82) - within(u, .97, 1) : t === "02:09:00" ? within(u, .52, .62) : 0; },
    over: (g, w, h, q, scr) => { if (at(q) !== "01:58:05" || q.k < .34) return; const r = K.rng(7); for (let i = 0; i < 46; i++){ const x = 160 + (r() - .5) * 60, z = 30 + (r() - .5) * 14, u = (q.k - .34 - r() * .24) * 2.2; if (u <= 0 || u >= 1) continue; const [a, b] = scr(x + Math.sin(u * 5 + i) * 2, 56 - 56 * u * (1.5 - u * .5), z); O(g, a * w, b * h, w * (.0016 + r() * .0022), `rgba(236,232,214,${.85 * (1 - u)})`); } } });

  /* ---------- 一樓大廳：攝影機在大門上面，往值班台和右邊的樓梯看 ---------- */
  const LOBBYCAM = vw(176, 40, 252, 24, 21, 6), DUTY = W6(134, 11, 8), ROUND = [W6(168, 11, 6), W6(184, 12), W6(196, 32)], STAIRB1 = [W6(262, 30), W6(266, 44, -2), W6(266, 88, -36)], AWAY = [W6(120, 58), W6(20, 72)];
  CLIPS.cctv_lobby = cast({
    "01:57:02": { liuC: { line: [DUTY], pose: "stand+notecall", head: 10 } },
    "01:58:05": { liuC: q => ({ line: [DUTY], pose: "stand+phone", head: 10, nod: q.k > .42 ? 26 : 0, mood: q.k > .4 ? "shock" : "plain" }) },
    "02:02:20": { liuC: q => ({ line: [DUTY, ...ROUND, ...STAIRB1], k: within(q.k, .14, 1), pose: q.k < .12 ? "stand+put@phone" : "stand", head: q.k < .14 ? 30 : undefined, mood: "worried" }) },
    "02:04:30": { liuC: q => ({ line: [...STAIRB1.slice().reverse(), W6(206, 50), ...AWAY], k: within(q.k, 0, .96), mood: "shock" }) },
    "02:07:10": { jianC: q => ({ line: [...AWAY.slice().reverse(), W6(206, 50), ...STAIRB1], k: .06 + .94 * within(q.k, 0, .84), pose: "stand+carry@keycard/#f0c24a", mood: "worried" }), liuC: q => ({ line: [...AWAY.slice().reverse(), W6(206, 50), ...STAIRB1], k: within(q.k, .1, 1), mood: "shock" }) }
  }, { room: () => "police/lobby", door: () => 0, opt: q => ({ phase: 0, tall: 1, shake: at(q) === "01:58:05" ? Math.max(0, 1 - Math.abs(q.k - .34) / .26) : 0 }), view: LOBBYCAM,
    split: q => at(q) !== "01:58:05" ? null : [{ room: "police/lobby", who: ["liuC"], rect: [0, 0, 1, 1], view: LOBBYCAM }, { room: "police/lobby", who: [], rect: [.6, .08, .36, .4], name: "放大", view: { x: 127, y: 60 + 34, w: 40, pitch: 24, up: 26, yaw: -30 }, opt: { phase: 0, shake: Math.max(0, 1 - Math.abs(q.k - .34) / .26) } }] });

  /* ---------- 員工停車場：攝影機在車道對面，後門、車尾、駕駛座都看得到 ---------- */
  const TRUNK = W6(110, 43), CARBOX = "case/#d6a76c", driveX = q => 163 + 250 * within(q.k, .1, 1) ** 1.5, driveZ = q => span(42, 116, within(q.k, .1, .62));
  CLIPS.cctv_b2 = cast({
    "19:08:10": { zhengC: q => { const u = q.k, stop = (u > .42 && u < .54) || u > .84; return { line: [W6(43, -18), W6(43, 16), W6(78, 32)], k: u < .42 ? within(u, .06, .42) * .62 : .62 + .38 * within(u, .54, .84), pose: stop ? "kneeup+hold@box/#d6a76c" : "stand+hold@box/#d6a76c", head: stop ? 62 : undefined, mood: "tired" }; } },
    "19:10:00": { zhengC: q => { const u = q.k; return u < .3 ? { line: [W6(78, 32), TRUNK], k: within(u, 0, .28), pose: "stand+hold@box/#d6a76c" } : { line: [TRUNK], pose: u < .44 ? "kneel+put" : u < .58 ? "stand+reach" : u < .7 ? "kneel+reach" : u < .84 ? "stand+hold@box/#d6a76c" : "stand+reach", head: 88 }; } },
    "19:11:40": { zhengC: q => ({ line: [TRUNK], pose: q.k < .5 ? "stand+backache" : q.k < .8 ? "stand+reach" : "stand", head: q.k < .5 ? 40 : 88, mood: "tired" }) },
    "19:12:20": { zhengC: q => q.k > .93 ? null : q.k < .82 ? { line: [TRUNK, W6(118, 16), W6(168, 17)], k: within(q.k, .04, .7), pose: q.k > .72 ? "stand+door" : "stand", head: q.k > .7 ? 14 : undefined } : { line: [W6(168, 17), W6(165, 27, -20)], k: within(q.k, .82, .93), head: 14 } },
    "19:12:50": {}
  }, { room: () => "lot/lot", opt: q => { const t = at(q), u = q ? q.k : 0; return { phase: 1, set: t === "19:12:50" ? "gone" : "cut", boot: t === "19:10:00" ? within(u, .46, .56) : t === "19:11:40" ? 1 - within(u, .6, .74) : 0, box: t === "19:10:00" ? u > .84 : t === "19:11:40" ? 1 : 0, ground: t === "19:10:00" ? u > .36 && u < .68 : 0 }; }, view: vw(124, 52, 252, 22, 20, 12),
    door: (to, near, q) => at(q) === "19:08:10" ? 1 - within(q.k, .5, .66) : 0,
    cars: q => at(q) === "19:12:50" ? { silver: { x: 0 } } : {}, car: (x, q) => ({ x: driveX(q), z: driveZ(q), ry: -40 * Math.sin(within(q.k, .1, .66) * Math.PI), beam: [38, 80, 50], o: { id: "silver14", c: C3("#c6d0dc", "#c3cdd9", "#a9b4c0"), plate: "3168-TN" } }) });

  /* ---------- 真相重現：C-3 ---------- */
  const EV = "police/evshelf", BROWN = "@box/#d6a76c", perch = f => { const a = f * 78 * Math.PI / 180; return [138, 41 + 10 * f - 6 * Math.cos(a) + 31 * Math.sin(a), 31 * Math.cos(a) + 6 * Math.sin(a)]; }, RUNGS = [[138, 50], [138, 45, 5], [138, 40, 16], perch(0)];
  CLIP3.ARM.clingfall = { t: .5, k: [{ sF: 98, eF: 14, tF: 8, sB: 108, eB: 10, tB: 8, lean: -8, hF: 20, kF: 30, hB: -6, kB: 16, hx: 8, mo: 1 }, { sF: 102, eF: 10, tF: 8, sB: 104, eB: 14, tB: 8, lean: -11, hF: 24, kF: 34, hB: -8, kB: 18, hx: 10, mo: 1 }] };      // 兩隻手抓住前面的柱子，人往後倒
  // 揚起來的灰：spots＝[[x, y, z, 多大]…]，u 0～1
  const dust = (g, w, h, scr, u, spots) => { if (u <= 0 || u >= 1) return; const r = K.rng(5); spots.forEach(([x, y, z, s]) => { for (let i = 0; i < 9; i++){ const a = r() * 6.28, d = (.3 + r()) * s * (.4 + u), lift = r() * s * .6 * (.6 + u), big = .6 + r(), [a1, b1] = scr(x + Math.cos(a) * d, y + lift, z + Math.sin(a) * d * .4); O(g, a1 * w, b1 * h, w * .0016 * s * (1 + u * 1.4) * big, `rgba(226,218,200,${.32 * (1 - u)})`); } }); };
  // 手機的閃光：一小團亮光，u 0～1
  const pop = (g, w, h, scr, [x, y, z], u) => { if (u <= 0 || u >= 1) return; const [a, b] = scr(x, y, z), r = w * .3, c = g.createRadialGradient(a * w, b * h, 0, a * w, b * h, r); c.addColorStop(0, `rgba(255,255,255,${1 - u})`); c.addColorStop(.25, `rgba(255,255,246,${.6 * (1 - u)})`); c.addColorStop(1, "rgba(255,255,240,0)"); g.fillStyle = c; g.fillRect(0, 0, w, h); };
  const LADDERCAM = vw(144, 26, 138, 8, 46, 72);
  CLIPS.e_shelf = CLIP3.cuts({
    // 蹲下去把底層前排的箱子搬出來，先放在梯子旁邊的地上
    "22:05:00": q => ({ room: EV, place: "B1 證物室", view: vw(142, 28, 186, 14, 27, 8), opt: { tall: 1, ladder: 1, front: q.k < .16 ? 7 : 6, floor: q.k < .8 ? 1 : 2 }, who: { zhengW: q.k < .32 ? { at: [[186, 32]], pose: q.k < .16 ? "kneel+reach" : "kneel+hold" + BROWN, head: q.k < .22 ? 180 : 200 } : q.k < .7 ? { at: [[186, 36], [172, 48], [114, 50]], u: within(q.k, .32, .68), pose: "stand+hold" + BROWN } : { at: [[114, 48]], pose: q.k < .8 ? "kneel+hold" + BROWN : q.k < .88 ? "kneel+put" : "stand", head: -96 } } }),
    // 抱著箱子爬上梯子疊到頂層；門外有人敲窗，他揮揮手
    "22:10:00": q => { const main = glide(vw(136, 28, 176, 12, 33, 14), vw(142, 26, 158, 10, 42, 20), within(q.k, .1, .5)), up = q.k < .62; return { room: EV, place: "B1 證物室", view: main, opt: { tall: 1, ladder: 1, top: up ? 6 : 7, front: 3, floor: q.k < .08 ? 3 : 2 }, split: q.k < .34 ? null : [{ room: EV, who: ["zhengW"], rect: [0, 0, 1, 1], view: main, opt: { set: "cut", tall: 1, ladder: 1, top: up ? 6 : 7, front: 3, floor: 2 } }, { room: "police/b1hall", who: ["taoC"], name: "走廊", rect: [.64, .06, .33, .42], view: pov(220, 38, 15, 82, 4, 42), opt: { phase: 0 } }],
      who: { ...(q.k < .34 ? {} : { taoC: { at: [[177, 11]], pose: "stand+knock", head: 132, mood: "worried" } }), zhengW: q.k < .08 ? { at: [[114, 46]], pose: "kneel+hold" + BROWN, head: -96 } : q.k < .54 ? { at: [[114, 48], [130, 54], ...RUNGS], u: within(q.k, .08, .5), pose: "stand+hold" + BROWN } : { at: [perch(0)], pose: up ? "stand+stretch" + BROWN : q.k < .72 ? "stand+stretch" : "stand+wave", head: q.k < .74 ? 180 : 66, mood: q.k < .74 ? "tired" : "smile" } } }; },
    // 頂層塞得滿滿的；銘牌上寫著每層的上限
    "23:00:00": q => { const all = { tall: 1, ladder: 1, top: 14 }, main = vw(148, 26, 180, 10, 32, -10); return { room: EV, place: "B1 證物室", view: main, opt: all, split: q.k < .36 ? null : [{ room: EV, who: ["zhengW"], rect: [0, 0, 1, 1], view: main, opt: { set: "cut", ...all } }, { room: EV, who: [], name: "銘牌", rect: [.63, .07, .34, .44], view: vw(125, 17, 26, 8, 29, -8), opt: { set: "cut", ...all } }], who: { zhengW: { at: [[186, 52]], pose: "stand+backache", head: 236, nod: -12, mood: "tired" } } }; },
    // 蹲在底層前面，一箱一箱拍後排的舊箱子
    "00:12:00": q => ({ room: EV, place: "B1 證物室", view: vw(170, 24, 108, 9, 21, 70), opt: { tall: 1, ladder: 1, top: 14, list: 1 }, who: { zhengW: { at: [[172, 38], [164, 38]], u: within(q.k, .44, .54), still: 1, pose: "squat+cam", head: 134, mood: "tired" } } }),
    // 爬上第四階，把最裡面那一箱拉出來，舉起手機拍標籤
    "01:57:30": q => ({ room: EV, place: "B1 證物室", view: LADDERCAM, opt: { tall: 1, side: 1, ladder: 1, top: 14, pull: within(q.k, .4, .58) }, who: { zhengW: q.k < .32 ? { at: RUNGS, u: within(q.k, .02, .3), head: q.k > .29 ? 172 : undefined } : { at: [perch(0)], pose: q.k < .6 ? "stand+stretch" : "stand+cam", head: q.k < .6 ? 172 : 150 } } }),
    // 下排的螺栓斷了，鐵架往前一傾
    "01:57:40": q => { const f = .17 * within(q.k, .46, 1) ** 1.7; return { room: EV, place: "B1 證物室", view: q.k < .42 ? vw(122.6, 5, 24, 24, 18, -56) : LADDERCAM, opt: { tall: 1, side: 1, ladder: 1, top: 14, pull: 1, creak: 1, snap: within(q.k, .16, .3), fall: q.k < .42 ? 0 : f }, who: q.k < .42 ? {} : { zhengW: { at: [perch(f)], still: 1, pose: q.k < .56 ? "stand+cam" : "stand+clingfall", head: q.k < .56 ? 150 : 162, mood: "shock" } } }; },
    // 上排的固定片整排從牆裡拔出來，鐵架倒下去（只看到鐵架，畫面一閃）
    "01:57:42": q => { const pull = q.k < .4, f = pull ? .17 + .1 * within(q.k, .1, .4) : .27 + .73 * within(q.k, .4, .6) ** 2; return q.k < .6 ? { room: EV, place: "B1 證物室", view: pull ? pov(98, 68, 8, -76, 22, 48) : vw(150, 38, 160, 11, 30, 66), opt: { tall: 1, bare: pull, side: pull ? 2 : 1, ladder: 1, top: 14, pull: 1, snap: 1, loose: q.k > .12, fall: f }, who: {} } : { room: EV, place: "B1 證物室", view: vw(152, 36, 178, 17, 20, -10), flash: [.6], opt: { set: "", tall: 1, body: false, outline: false }, who: {} }; },
    // 一樓的茶杯晃了一下；地下室只剩下手機的相機還開著
    "01:58:00": q => q.k < .46 ? { room: "police/lobby", place: "1 樓值班台", view: vw(126, 34, 46, 22, 26, -22), opt: { phase: 0, set: "", tall: 1, shake: Math.max(0, 1 - Math.abs(q.k - .2) / .18) }, who: {} } : { room: EV, place: "B1 證物室", view: glide(vw(98, 74, 70, 38, 2, 8), vw(98, 75, 40, 48, 1, 4), within(q.k, .46, .96)), opt: { set: "", tall: 1, body: false, outline: false }, who: {} },
    // 總卡打開走廊的門
    "02:09:00": q => ({ room: "police/evoffice", place: "證物室前台", view: pov(58, 52, 6, -130, 16, 50), opt: { phase: 0, set: "", tall: 1 }, door: to => to === "b1hall" ? within(q.k, .1, .22) : 0, who: { jianC: { at: [[144, 118], [144, 82], [176, 56], [214, 26]], u: within(q.k, .22, .8), pose: "stand+carry@keycard/#f0c24a", mood: "worried" }, liuC: { at: [[144, 146], [144, 84], [168, 62], [196, 44]], u: within(q.k, .3, .96), mood: "shock" } } })
  }, { over: (g, w, h, q, scr) => { const t = at(q); if (t === "00:12:00" && q.k > .52) CLIP3.chip(g, w, h, "23:54　回小蔡：「好，你顧小孩。」", w * .018, h * .87); if (t === "00:12:00") [.28, .74].forEach((k, i) => pop(g, w, h, scr, [i ? 172 : 180, 24, 30], within(q.k, k, k + .1))); if (t === "01:57:30") pop(g, w, h, scr, [144, 62, 22], within(q.k, .8, .9)); if (t === "01:57:40" && q.k < .42) dust(g, w, h, scr, within(q.k, .16, .42), [[122, 19, 4.6, 4]]); if (t === "01:57:42") q.k < .4 ? dust(g, w, h, scr, within(q.k, .1, .4), [[122, 49, 3, 7], [146, 49, 3, 7], [168, 49, 3, 7], [191, 49, 3, 7]]) : dust(g, w, h, scr, within(q.k, .6, 1), [[118, 6, 72, 22], [156, 6, 80, 26], [196, 6, 74, 22], [156, 40, 6, 16]]); } });

  for (const id in CLIPS) CLIP3.stage("evroom:" + ({ cctv_b1: "e_b1hall", cctv_lobby: "e_lobby", cctv_b2: "e_lot" }[id] || id), CLIPS[id]);
  // 給後面用同一棟樓的集數
  Object.assign(PD, { COOL, LINE, B1, B1D, B1F, METALD, STAIR, RISER, RAILC, flood, b1, tubes, upstairs, downstairs, under, HOLE1, CREAM, TAN, KHAKI, frontwall, full, topbox, LOBCAM, RACK: { w: RW, d: RD, h: RH } });
})();
