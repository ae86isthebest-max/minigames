/* =========================================================
   第 33 集（3D）：警察局的大廳和 B1（和第 14 集同一棟）、清潔工具間、貴重物品庫、C 區鐵架、鑑識中心、金福銀樓、兒童病房
   先試人物造型，房間在下面
   ========================================================= */
(() => {
  const { sh } = K, { C3, sheet, cut, sitz, cast, opened, around, rig, ceil, pinned, sticky, scrib, doormat } = NOTE3, room = NOTE3.room("stock"), got = NOTE3.got, F = FURN, { R, RR, O, P, L, T, V: grad } = ART2D, LINES = ART2D.lines, D = Math.PI / 180, S2 = [-1, 1], Y1 = NOTE3.Y1, PD = CG3.pd14, W33 = EP33.looks;
  LOOK3.tailor(EP33, { cai: "zip", caiC: "zip" });
  // 清潔人員的圍裙：深灰藍（藍色是許知夏的）、阿桃姨的上衣：蜜桃色（和第 14 集一樣）；小恩的硬背架：不是圍裙
  const lookOf = id => (EP33.suspects.find(q => q.id === id) || {}).look, SMOCK = "=#46546e"; [lookOf("man"), W33.manC].forEach(q => { if (q) q.d3 = { ...(q.d3 || {}), apron: SMOCK }; }); if (lookOf("liu") && !W33.liuC) W33.liuC = lookOf("liu"); if (lookOf("tao")) lookOf("tao").d3 = { apron: SMOCK, top: "=#ecab86" }; [lookOf("en"), W33.enC].forEach(q => { if (q) q.d3 = { ...(q.d3 || {}), apron: null, brace: "=#f6f5ef" }; }); [lookOf("cai"), W33.caiC].forEach(q => { if (q) q.d3 = { ...(q.d3 || {}), coat: "=#c8a870" }; });

  /* =========================================================
     澄港市警察局：大廳、B1 走廊（和第 14 集同一棟樓，見 case14_3d.js 的 CG3.pd14）
     ========================================================= */
  // 鑑價師的鋁箱：貼著一張封條（編號 0417）
  const alucase = (k, x, z, y, o = {}) => k.at(x, y, z, o.ry || 0, () => { const c = k.c({ toy: "=#cdd6de", paper: "=#d0d7de", comic: "=#d2dae4", _: "=#b4bec8" }), lo = sh(c, -.16); if (o.air !== 1) k.blob(0, 0, 25, 14); k.use("metal"); k.box(0, 0, 0, 20, 13.6, 7.4, c, { r: k.v(1.4, .8) }); [-6.4, 0, 6.4].forEach(u => k.box(u, .4, 3.72, .8, 12.8, .2, lo, { r: .08, seg: 1 })); k.box(0, 7.6, 0, 20.4, .7, 7.8, lo, { r: .2, seg: 1 }); [-9.4, 9.4].forEach(u => [.2, 11.4].forEach(v => k.box(u, v, 0, 1.6, 2.2, 7.8, sh(c, .16), { r: .5, seg: 1 }))); k.use("plain"); k.tube([[-3.4, 13.4, 0], [-3, 16, 0], [3, 16, 0], [3.4, 13.4, 0]], .8, "=#3a404e", { n: 16 }); if (o.seal !== 0){ k.box(3.4, 3.6, 3.9, 6.8, 7.4, .24, "=#d8352c", { r: .05, seg: 1 }); k.pic(3.4, 4.2, 4.06, 6.4, 6.2, LINES("#d8352c", [["封條", 1, "#ffffff"], ["0417", 1, "#ffffff"]]), { k: 26 }); } });

  /* ---------- 1F 值班台：公布欄多了清潔公司的須知；值班台上是 B1 走廊的監視畫面和進出登記簿；鑑價師在長椅上等（第一天） ---------- */
  room("police", "lobby", (k, ph) => {
    const RM = PD.lobby(k, ph, { night: ph === 0, chain: 0, lift: "", note: 0, chair: 74, ids: { board: "o33_board", clock: "d33_clock", cam: 0, sign: "d33_stairs" }, tags: { b1hall: [266, 10, 66] },
      board: q => { pinned(q, 25, 24, 17, 24, ART2D.cleannotice33, -1.5, 3.2); pinned(q, 44, 24.6, 17, 22, ART2D.auditnotice33, 1.5, 3.2); },
      desk: (q, Y, night) => { q.at(76, Y, 27, 14, () => F.monitor(q, { w: 27, h: 17, draw: ART2D.b1cam33 })); q.mark("cctv33_hall", 78, 34, 36); if (night) q.light(76, 32, 36, { c: "#9ad0ff", k: .25, gc: "#9ad0ff", s: 50, a: .2 }); q.at(73, Y, 38.4, 8, () => F.keyboard(q, {}), .8);
        q.put("ledger", 114, 33, { y: Y, w: 27, d: 16, c: "#2f4a7a", l: ART2D.exitlog33(0), r: ART2D.exitlog33(1) }); q.mark("doc33_exit", 114, 26, 36); q.put("pen", 131, 37, { y: Y, ry: 24, c: "blue" }); q.put("phone", 147, 31, { y: Y, c: "#2f3a52" }); q.at(97, Y, 28, 0, () => F.cup(q, { c: "#8fb8d8", fill: "#8a5a2a" })); q.put("deskplate", 162, 38, { y: Y, w: 13, t: "值班" }); },
      stand: { cctv33_hall: [84, 116], doc33_exit: [112, 116], d33_stairs: [218, 122], d33_clock: [170, 70], o33_board: [48, 78] },
      poses: [{ at: [40, 100], x: 34, z: 62 + sitz(k), up: 2, head: 24, as: "sitText" }, { at: [58, 66], x: 34, z: 62 + sitz(k), up: 2, head: 14, as: "sitNews" }, { at: [116, 66], x: 131, z: 11, up: 7, head: ph ? 6 : -12 }] });
    if (ph === 0 && !k.o.clip) alucase(k, 53, 60.6, 11.4, { air: 1 });
    return RM;
  }, o => o.night ? "n" : "");

  /* ---------- B1 走廊：證物室的門被一箱影印紙頂著，整天開著；走廊的盡頭有一扇通風的小窗 ----------
     k.o.shut＝門關起來了（收工以後）；片段、重現：o.gone＝箱子拿走 */
  const LEAF = { a: 1.4, x: 159.6, z: 10, ry: 40 };      // 門往走廊這邊開多少（140 度）、箱子頂在哪裡
  const ventwin = (k, x, y, w, h) => { const c = k.c(C3("#8a98a6", "#929eaa", "#6f7e8c", "#8898b0")), lo = sh(c, -.2); k.use("paint"); k.pic(x, y, .3, w, h, (g, a, b) => { grad(g, 0, 0, a, b, ["#bfe2f4", "#e8f6fb"]); P(g, [[0, b], [a * .3, b * .62], [a * .7, b * .7], [a, b * .5], [a, b]], "#8fc089"); }, { lit: 1, k: 12 }); [[x, y - 1, w + 3, 1.8], [x, y + h - .8, w + 3, 1.8]].forEach(([a, b, d, e]) => k.box(a, b, 1.2, d, e, 2.4, c, { r: .4, seg: 1 })); [x - w / 2 - .6, x + w / 2 + .6].forEach(a => k.box(a, y - 1, 1.2, 1.8, h + 2, 2.4, c, { r: .4, seg: 1 })); for (let i = 1; i < 4; i++) k.box(x, y + h * i / 4 - .3, 1.4, w, .7, .9, lo, { r: .1, seg: 1 }); };
  // 紅色的水桶；box＝裡面放著那個藍色的盒子
  const pail33 = (k, box, air) => { const B = k.c("=#e0564a"); if (!air) k.blob(0, 0, 15, 14); k.use("plain"); k.turn(0, 0, 0, [[0, 0], [4.8, 0], [6.6, 11.4], [7.1, 11.6], [7.1, 12.4], [6, 12.4], [4.3, 1], [0, 1]], B, { seg: 28, round: 1 }); k.use("metal"); k.tube([[-6.6, 11.4, 0], [-6.2, 15.6, 0], [-3, 18.4, 0], [3, 18.4, 0], [6.2, 15.6, 0], [6.6, 11.4, 0]], .42, "steel", { n: 26 }); if (box) k.tilt(0, 7.5, 0, 0, 0, 64, () => { k.use("fabric"); k.box(0, -3, 0, 12, 4.6, 6, "=#2c46a4", { r: .6 }); k.use("plain"); k.box(1.4, -3.1, 0, 2.6, 4.9, 6.3, "=#d8352c", { r: .1, seg: 1 }); }); };
  const hall33 = (k, ph) => {
    const SHUT = !!k.o.shut, CLIP = k.o.clip, DEEP = CLIP ? { deep: 70 } : {};
    const RM = PD.b1hall(k, ph, { runs: [[0, 16], [44, 162], [190, 304], [334, 360]], wet: 0, tape: 0, dog: 0, cam: 346, reader: { lit: "#60f090" }, ids: { flood: 0, win: 0, sign: 0, cam: 0, board: "d33_hallboard", reader: "o33_reader", hydrant: "d33_hydrant" },
      doors: { jan: { kind: "metal", c: C3("#7d95a4", "#859ba8", "#63798a", "#7f98b4"), frame: PD.B1D, H: 42, sign: "清 潔", signC: "#2f8a5a", signW: 24, beyond: "#dfe8df" }, lobby: { kind: "metal", c: PD.METALD, frame: PD.B1D, H: 47, beyond: "#b9c7c0", ...DEEP }, evoffice: SHUT ? { out: 1 } : { out: 1, stay: LEAF.a, beyond: "#dfeae2", ...DEEP } },
      board: q => { pinned(q, 112, 23, 22, 21, ART2D.hallnotice33, -1.5, 3.2); pinned(q, 133, 27, 13, 16, (g, w, h) => { R(g, 0, 0, w, h, "#fff6c8"); R(g, 0, 0, w, h * .2, "#e8a33a"); T(g, "逃生路線", w / 2, h * .11, h * .12, "#ffffff", { b: 900 }); g.strokeStyle = "#5a6478"; g.lineWidth = h * .02; g.strokeRect(w * .12, h * .32, w * .76, h * .3); L(g, [[w * .8, h * .47], [w * .24, h * .47]], "#e0403a", h * .04); P(g, [[w * .24, h * .4], [w * .12, h * .47], [w * .24, h * .54]], "#e0403a"); T(g, "樓梯 ←", w / 2, h * .8, h * .13, "#d0302a", { b: 900 }); }, 2, 3.2); },
      stand: { o33_doorbox: [162, 98], o33_reader: [208, 80], o33_farend: [340, 76], d33_hallboard: [104, 74], d33_hydrant: [248, 76] },
      block: SHUT ? [] : [[151, 1, 169, 19], [146, 2, 156, 14]], poses: [],
      more: q => { if (!SHUT){ const g = q.part(0, 0, 0, () => q.at(LEAF.x, 0, LEAF.z, LEAF.ry, () => F.paperbox33(q, {}), .8)); q.tick((t, o) => { g.visible = !o.gone; }); q.mark("o33_doorbox", 159, 14, 11); } if (CLIP){ const c = q.part(0, 0, 0, () => F.janicart33(q, {})), p = q.part(0, 0, 0, () => pail33(q)), pb = q.part(0, 0, 0, () => pail33(q, 1)); q.tick((t, o) => { c.visible = !!o.cart; if (o.cart){ c.position.set(o.cart[0], 0, o.cart[1]); c.rotation.y = (o.cart[2] - 90) * D; } const w = o.pail; p.visible = !!w && !w[2]; pb.visible = !!w && !!w[2]; if (w) (w[2] ? pb : p).position.set(w[0], 0, w[1]); }); }
        ventwin(q, 346, 34, 17, 10); q.mark("o33_farend", 346, 40, 3); q.front(() => q.put("bin", 350, 62, { c: "#8a98a6", junk: [] })); } });
    // 收工以後（門關起來了）：走廊的燈關了一半，五個人站在門口
    if (SHUT) Object.assign(RM, { night: () => true, nightL: { key: "#ffe8c8", k: .72, sky: "#e4e2ea", land: "#8d8486", h: .78, env: .5 }, dress: (p, o) => { const s = SEATH[p.id]; if (!s) return null; const { z, ...at } = s; return { ...at, y: 60 + z }; }, shot: ppl => ppl.length ? { x: 174, y: 60 + 44, w: 216, pitch: 15, up: 20 } : null });
    return RM;
  }, SEATH = { kui: { x: 108, z: 56, head: 50 }, xu: { x: 131, z: 36, head: 34 }, wu: { x: 154, z: 56, head: 26 }, li: { x: 212, z: 40, head: -42 }, _you: { x: 240, z: 58, head: -58 } };
  room("police", "b1hall", hall33, o => o.shut ? "s" : "");

  /* ---------- B1 清潔工具間：清潔劑的架子、水泥拖把槽和倒放的水桶、掛著的黃手套、兩個置物櫃；清潔車停在中間；右邊是今天的垃圾袋 ----------
     重現：o.cart 清潔車 [x, z, 朝哪裡]、o.r0 右邊的牆不要；倒過來的水桶上：o.box 盒子（1 打開、2 蓋起來、3 貼了膠帶）、旁邊地上 o.lunch 便當袋、o.fill 金飾在便當袋裡、o.fall 金飾正在倒（0～1） */
  const JAN = { cart: [122, 47], sink: [88, 10], lock: [172, 7] };
  const bagheap = k => { k.at(214, 0, 40, 0, () => { F.tagbags33(k, { list: [[-14, -14, 7.6, 0, "1F 大廳", "08:40", "1.32"], [4, -17, 8.2, 1, "3F 刑大", "10:05", "1.74"], [-15, 6, 6.8, 1, "2F 總務科", "09:15", "0.88"], [1, 1, 7, 0, "B1 證物室前台", "14:13", "0.74"], [15, 11, 6, 0, "B1 營繕", "14:40", "0.61"]] }); }); };
  const coatup = (k, x, y, z, c) => { const q = k.c(c), lo = sh(q, -.12); k.use("metal"); k.rod([x - 6, y + 14.6, z], [x + 6, y + 14.6, z], .4, "steel"); k.use("fabric"); k.box(x, y, z, 8.6, 14, 3.4, q, { r: k.v(1.3, .7) }); S2.forEach(s => k.box(x + s * 4.6, y + 1.4, z + .4, 2.6, 12, 3, lo, { r: k.v(1, .6) })); k.box(x, y + .8, z + 1.8, .5, 12, .4, "steel", { r: .1, seg: 1 }); };
  room("police", "jan", (k, ph) => {
    const CLIP = k.o.clip, W = { ...C3("#cfe0d6", "#d4e0d8", "#bccfc3", "#cbe8d2") }, TL = C3("#a9c8bc", "#b2ccc2", "#93b3a6", "#9fd0b4"), f = CLIP ? () => 0 : opened(k, "o33_locker", "rummage", 158, 90, 26);
    k.room({ h: 56, wall: { c: W, base: PD.B1D, crown: sh(k.c(W), .1), dado: { h: 24, c: TL, kind: "tile", rail: C3("#7fa596", "#8aab9e", "#6a9082", "#74b894") } }, floor: { kind: "quarry", c: C3("#c2c6c0", "#c8cbc6", "#a9aea8", "#cfd8cc"), size: 20 }, lip: PD.B1D, gap: [[100, 140]], ...(CLIP ? { lip: 0, ...(k.o.r0 ? { right: 0 } : {}) } : {}) });
    // 天花板的水管（漆成白色，兩道）
    k.hang(() => { k.use("metal"); [[53.6, 2.4, 1.2], [50.4, 2, .8]].forEach(([y, z, r]) => k.rod([0, y, z], [k.w, y, z], r, k.c("#9aa8b2"))); for (let x = 30; x < k.w; x += 60) k.box(x, 49, 1.2, 2, 6.4, 2.6, k.c("#7f8d98"), { r: .3, seg: 1 }); });
    k.tall(() => { k.use("metal"); k.box(k.w / 2, 62, 7, k.w, 9, 11, k.c(C3("#c3cdd4", "#c9d1d7", "#a3afb9", "#b4c0c4")), { r: .9 }); });
    // 清潔劑的架子
    k.put("cleanshelf33", 34, 9, {}); k.mark("d33_bottles", 34, 24, 17);
    // 水泥拖把槽；倒著放的空水桶
    k.at(JAN.sink[0], 0, JAN.sink[1], 0, () => F.mopsink(k, { w: 36, d: 18, h: 19 })); k.at(64, 0, 27, 0, () => { k.blob(0, 0, 17, 16); k.use("plain"); const B = k.c("=#e0564a"); k.turn(0, 0, 0, [[0, 0], [7.2, 0], [7.4, .8], [6.8, 1.2], [5.4, 11.4], [5, 12], [0, 12]], B, { seg: 28, round: 1 }); k.turn(0, 11.9, 0, [[0, 0], [4.4, 0], [4.4, .3], [0, .3]], sh(B, -.14), { seg: 24, round: 1 }); k.use("metal"); k.tube([[-6.7, 2, 0], [-7.6, 1, 4], [-5, .5, 7.6], [0, .4, 9], [5, .5, 7.6], [7.6, 1, 4], [6.7, 2, 0]], .42, "steel", { n: 26 }); }); k.mark("o33_sink", 88, 22, 12);
    // 掛著的橡膠手套（寫著一個字）
    k.at(128, 20, 0, 0, () => F.hanggloves33(k, {})); k.mark("o33_gloves", 128, 31, 5);
    // 兩個置物櫃：左邊那個可以打開；右邊的門上貼著三張小孩的照片和一張便條
    const [LX, LZ] = JAN.lock; k.at(LX, 0, LZ, 0, () => F.doorlockers(k, { names: ["張秋滿", "林秀桃"], u: 23, h: 45, d: 12, c: { toy: "=#9fb0c0", paper: "=#a8b6c4", comic: "=#a2b4cc", _: "=#8597a8" }, open: ph && !CLIP ? [t => f(t)] : [], inner: [ART2D.crayon33], f: [(q, e, h) => { coatup(q, -2.4, 16, 0, { toy: "=#c9a06a", paper: "=#cda878", comic: "=#d0a870", _: "=#ad8656" }); q.at(1.6, 0, 1, 0, () => F.lunchbag33(q, { air: 1 }), .86); q.at(2, 7.6, 1, 0, () => { q.use("fabric"); q.box(0, 0, 0, 9, 1.8, 6, "=#f4a8b8", { r: .5 }); q.use("plain"); [[-2, 1], [.4, -1], [2.4, 1.4]].forEach(([x, z], i) => q.box(x, 1.9, z, .9, .2, .8, i % 2 ? "=#d8352c" : "=#2f4aa0", { r: .04, seg: 1 })); }); }] }));
    [0, 1, 2].forEach(i => k.at(LX + 5.6 + i * 6.4, 31.4 - i % 2 * 1.6, LZ + 7.6, 0, () => k.tilt(0, 0, 0, 0, 0, [-4, 3, -2][i], () => { k.use("plain"); k.box(0, 0, 0, 5.8, 6.4, .3, "=#fffdf6", { r: .1, seg: 1 }); k.pic(0, .1, .2, 5.6, 6.2, ART2D.taophotos33(i), { k: 30 }); }))); k.at(LX + 11, 20.6, LZ + 7.6, 0, () => { k.use("plain"); k.box(0, 0, 0, 11, 7, .3, "=#fff0a0", { r: .1, seg: 1 }); k.pic(0, .1, .2, 10.8, 6.8, LINES("#fff0a0", [["會錢", 1, "#2b303c"], ["15 號", 1, "#d0302a"]]), { k: 26 }); }); if (ph) k.mark("o33_locker", LX - 12, 27, LZ + 9); k.mark("d33_taolocker", LX + 12, 30, LZ + 9);
    // 清潔車：停在中間，沒有推回牆邊
    const cart = k.part(0, 0, 0, () => k.at(0, 0, 0, 0, () => F.janicart33(k, {}))); cart.position.set(JAN.cart[0], 0, JAN.cart[1]); if (CLIP) k.tick((t, o) => { const [x, z, r] = o.cart || [...JAN.cart, 0]; cart.position.set(x, 0, z); cart.rotation.y = (r || 0) * D; }); k.mark("o33_cart", 137, 34, 47); k.mark("doc33_stickers", 121, 31, 44);
    // 集中處的垃圾袋（明天早上才收）
    if (!CLIP || !k.o.r0) bagheap(k); k.mark("o33_bagpile", 214, 15, 50);
    if (CLIP){ k.floor({ kind: "quarry", c: C3("#c2c6c0", "#c8cbc6", "#a9aea8", "#cfd8cc"), size: 20, x0: 0, x1: 240, z0: k.d - .2, z1: k.d + 90, y: -.05, slab: 0 }); const st = (n, f) => { const g = k.part(0, 0, 0, f); k.tick((t, o) => { g.visible = o.box === n; }); }, V = { w: 17, d: 8.6, h: 4.8, t: "22-07", air: 1 };
      [[1, { ...V, cut: 1, open: 1 }], [2, { ...V, cut: 1 }], [3, { ...V, cut: 1, tape: 1, tear: 1 }]].forEach(([n, o]) => st(n, () => k.at(64, 12.2, 27, 8, () => F.velvetbox33(k, o)))); const b = k.part(0, 0, 0, () => k.at(69, 0, 47, -12, () => F.lunchbag33(k, { open: 1, gold: (t, o) => o.fill }))); k.tick((t, o) => { b.visible = !!o.lunch; });
      [0, 1, 2, 3].forEach(i => { const g = k.part(0, 0, 0, () => { k.use("gold"); k.ring(0, 0, 0, i % 2 ? 1 : 1.9, .42, "=#f0b93a", { rx: 70 + i * 30, a: 22, b: 8 }); }); k.tick((t, o) => { const u = ((o.fall || 0) * 3 + i * .25) % 1; g.visible = !!o.fall && o.fall < 1; g.position.set(68.4 + (i - 1.5) * 1.3, 16 - u * u * 7, 46.4 + (i % 2) * 1.6); }); }); }
    ceil(k, 80, 40, .9, "#f2fbff"); ceil(k, 180, 40, .7, "#f2fbff");
    return { night: () => false, dayL: PD.COOL, view: 236, stand: { d33_bottles: [36, 96], o33_sink: [100, 84], o33_gloves: [128, 82], o33_locker: [158, 90], d33_taolocker: [190, 90], o33_cart: [134, 126], doc33_stickers: [112, 126], o33_bagpile: [186, 116] }, poses: [{ at: [84, 110], x: 76, z: 56, head: 40 }, { at: [160, 108], x: 172, z: 56, head: -30 }] };
  }, o => o.r0 ? "r" : "");

  /* ---------- 證物室前台：蔡明宏的位子（門禁的電腦、簽收簿）、牆上的鑰匙櫃和領用簿、三月的排班表、桌邊套了新袋子的垃圾桶、一排放清冊的鐵櫃 ---------- */
  const office33 = (k, ph) => PD.evoffice(k, ph, { cam: 0, calendar: 0, faded: 1, jacket: 0, side: 0, roster: ART2D.duty33, ids: { cam: 0, calendar: 0, roster: "d33_roster", kettle: "d33_kettle", jacket: 0, books: ph ? "doc33_scrap" : 0 }, doors: { vault: { kind: "metal", c: PD.METALD, frame: PD.B1D, H: 44, sign: "A 區", signC: "#2f62b8", signW: 24, beyond: "#aebdb8" } },
    desk: (q, Y) => { q.at(44, Y, 27, 4, () => F.monitor(q, { w: 27, h: 17, draw: ART2D.access33 })); q.at(45, Y, 38, 0, () => F.keyboard(q, {}), .8); q.mark("doc33_door", 44, 34, 30); q.put("ledger", 73, 33, { y: Y, w: 24, d: 15, c: "#3f6a4a", l: ART2D.signin33(0), r: ART2D.signin33(1) }); q.mark("doc33_sign", 73, 21, 35); q.put("pens", 92, 26, { y: Y }); q.at(96, Y, 38, 20, () => F.cup(q, { c: "#e8a35a", fill: "#8a5a2a" })); q.put("phone", 106, 27, { y: Y, c: "#2f3a52" }); },
    more: q => {
      // 鑰匙櫃：十二支，每一支都有藍色的牌子；下面掛著領用簿
      q.at(133, 22, 0, 0, () => F.keycab33(q, { open: 1.62 })); q.at(133, 9.6, .5, 0, () => { q.use("wood"); q.box(0, 0, .4, 21, 11, .8, "=#b9824e", { r: .3, seg: 1 }); q.pic(0, .5, .86, 19.6, 9.8, ART2D.keylog33, { k: 20 }); q.use("metal"); q.box(0, 9.8, 1, 5, 1.6, .8, "steel", { r: .3, seg: 1 }); }); q.mark("o33_keybox", 133, 36, 6);
      // 桌邊的垃圾桶：新的袋子，套得很整齊
      q.at(124, 0, 44, 0, () => { F.bin(q, { c: "#8fa3b4", h: 14, r: 5.6, junk: ["#fffdf4"] }); q.use("leather"); const B = q.c({ toy: "=#4d5670", paper: "=#58617a", comic: "=#4f5a7c", _: "=#3c445a" }); q.turn(0, 9.6, 0, [[6, 0], [6.5, 5], [6.2, 5.6], [5.4, 5.4], [5, 2]], B, { seg: 26, round: 1 }); }); q.mark("o33_bin", 124, 17, 45); },
    stand: { doc33_door: [42, 118], doc33_sign: [74, 118], o33_keybox: [140, 80], o33_bin: [142, 112], d33_kettle: [16, 94], d33_roster: [170, 74] },
    poses: [{ at: [150, 96], x: 166, z: 44, head: -34 }, { at: [60, 66], x: 64, z: 11 + sitz(k), up: k.v(2, .6), head: 0 }] });
  // 最後的推理：黎光耀在本子上寫字、小吳拿著秤重的標籤、陳葵把平板轉過來
  const COURT33 = o => cast(o, "li") && cast(o, "kui"), SEATS33 = { li: { x: 57, z: 60, head: 40, hold: "stand+write@notebook" }, wu: { x: 98, z: 62, head: 28, hold: "stand+show29@tag33" }, _you: { x: 150, z: 50, head: 0 }, kui: { x: 196, z: 60, head: -34, hold: "stand+hold@pad33" } };
  room("police", "evoffice", (k, ph) => ({ ...office33(k, ph), dress: (p, o) => { const s = COURT33(o) && SEATS33[p.id]; if (!s) return null; const { z, hold, ...at } = s; return { ...at, y: 60 + z, talking: p.act === "talk", ...(hold && p.act === "idle" ? CLIP3.pose(hold, p.L) : {}) }; }, shot: (ppl, o) => COURT33(o) ? { x: 127, y: 60 + 46, w: 220, pitch: 16, up: 19 } : null }));

  /* ---------- A 區：兩座厚鋼櫃（A-1 關著、封條是新的；A-2 開著，第 7 格是空的）、「開櫃須兩人以上在場」；
       桌上：電子秤和砝碼、22-07 的盒子、過磅紀錄、一捲封條、陳葵的平板 ----------
     重現、片段（set:"cut"）：o.open A-2 的門 0～1、o.box7 第 7 格有盒子、o.key 門上插著鑰匙、o.tbl 桌上的東西（0 沒有、1 鑑價、2 過磅）、o.cart 清潔車 [x, z, 朝哪裡]、o.tag 吊秤印出標籤了、o.pail 水桶 [x, z, 裡面有沒有盒子]、o.sink 盒子沉到垃圾袋裡（0～1）、o.dog 豆花 */
  const SAFE = { a1: 38, a2: 95, z: 9.4, w: 38, h: 54 }, TBL = { x: 177, z: 46, w: 102, d: 23 };
  const VAULTRUN = [[0, 288]];
  // 走動的時候：豆花在哪裡、C-7 的底板打開了沒有，看玩家查到哪裡；過場的圖由 o 決定
  const ROAM = o => !o.clip && !o.cast && !o.people, DOGA = o => o.dog ?? (ROAM(o) && o.phase > 0 && !got("e33_dog")), DOGC = o => o.dog ?? (ROAM(o) && o.phase > 0 && got("e33_dog")), PLATE = o => o.open ?? (ROAM(o) && got("o33_plate"));
  const weight100 = (k, x, z, y) => { k.use("gold"); k.turn(x, y, z, [[0, 0], [2, 0], [2, 3.4], [1, 3.8], [.8, 4.6], [1.3, 5], [1.3, 5.6], [0, 5.8]], "=#e0b548", { seg: 20, round: 1 }); };
  const vaultshell = (k, o = {}) => { PD.b1(k, PD.LINE.hall, VAULTRUN, { gap: [[128, 160]], doors: { cshelf: { kind: "metal", c: PD.METALD, frame: PD.B1D, H: 47, beyond: "#aebdb8", sign: "C 區", signC: "#2f62b8", signW: 22 } }, ...o }); k.zone("L", () => PD.flood(k, PD.LINE.hall, [[-88, -2]])); k.zone("R", () => PD.flood(k, PD.LINE.hall, [[2, 17], [57, 88]]));
    // 告示
    k.at(150, 26, 0, 0, () => { k.use("plain"); k.box(0, 0, .5, 33, 24, 1, "=#fbf8ee", { r: .3, seg: 1 }); k.pic(0, .8, 1.06, 31.4, 22.4, ART2D.vaultnotice33, { k: 14 }); });
    // 牆角：滅火器、溼度計
    k.put("extinguisher", 262, 6, {}); k.at(204, 34, 0, 0, () => { k.use("plain"); k.box(0, 0, .8, 12, 10, 1.6, "=#f4f6f8", { r: 1 }); k.pic(0, 1, 1.66, 10, 8, (g, a, b) => { R(g, 0, 0, a, b, "#d9e8dc"); T(g, "21°C", a / 2, b * .32, b * .42, "#2b3a34", { b: 900 }); T(g, "48%", a / 2, b * .74, b * .36, "#2b3a34", { b: 800 }); }, { k: 22 }); }); };
  const vaultdesk = (k, mode) => { const { x, z, w, d } = TBL, Y = 17; k.put("table", x, z, { w, d, h: Y, c: C3("#b9c4cf", "#c0cad3", "#97a5b2", "#a9b8cc") }); if (!mode) return;
    k.at(x - 38, Y, z, 0, () => F.digiscale(k, { w: 17, d: 12, big: 1, t: mode === 2 ? "38 g" : "0 g" })); weight100(k, x - 25.6, z + 3, Y); k.tilt(x - 38, Y + .1, z + 8, 0, -40, 0, () => k.pic(-5.7, .9, .1, 4.6, 2.6, LINES("#ffe27a", [["3/1", 1, "#3a4358"], ["校正", 1, "#3a4358"]]), { k: 34 })); };
  room("police", "vault", (k, ph) => {
    const CLIP = k.o.clip, dog = !!DOGA(k.o), S = SAFE, Y = 17, { x, z } = TBL;
    vaultshell(k, CLIP ? { lip: 0, ...(k.o.r0 ? { right: 0 } : {}) } : {});
    k.at(S.a1, 0, S.z, 0, () => F.safecab33(k, { w: S.w, h: S.h, t: "A-1", seal: 1 }));
    // 重現用的：拿走第 7 盒、關門、拔鑰匙、清潔車、桌上的東西
    if (CLIP){ k.floor({ kind: "terrazzo", c: PD.B1F, size: 48, x0: 0, x1: 288, z0: k.d - .2, z1: k.d + 90, y: -.05, slab: 0 });
      k.at(S.a2, 0, S.z, 0, () => F.safecab33(k, { w: S.w, h: S.h, t: "A-2", n: 6, open: (t, o) => o.open ?? 1, key: (t, o) => o.key })); const b7 = k.part(0, 0, 0, () => k.at(S.a2 + 1.4, 4.1, S.z + 2.1, 0, () => F.velvetbox33(k, { w: 26, d: 8, h: 4.3, t: "22-07", air: 1 })));
      const cart = k.part(0, 0, 0, () => F.janicart33(k, { tag: (t, o) => o.tag, wt: (t, o) => o.tag })), pail = k.part(0, 0, 0, () => pail33(k, 0)), pailb = k.part(0, 0, 0, () => pail33(k, 1)); k.tick((t, o) => { b7.visible = !!o.box7; cart.visible = !!o.cart; if (o.cart){ cart.position.set(o.cart[0], 0, o.cart[1]); cart.rotation.y = (o.cart[2] || 0) * D; } const w = o.pail; pail.visible = !!w && !w[2]; pailb.visible = !!w && !!w[2]; if (w) (w[2] ? pailb : pail).position.set(w[0], 0, w[1]); });
      // o.sink＝盒子沉到垃圾袋裡（0 在袋口、1 看不見了）
      const sink = k.part(0, 0, 0, () => F.velvetbox33(k, { w: 15, d: 8.6, h: 4.8, t: "22-07", air: 1 })); k.tick((t, o) => { sink.visible = o.sink !== undefined && o.sink < 1; if (sink.visible) sink.position.set(o.cart[0] + 14.5, 30 - 5.4 * o.sink, o.cart[1] - 1); });
      vaultdesk(k, k.o.tbl); if (k.o.tbl === 1){ k.at(x - 14, Y, z + 1, -6, () => F.clipboard(k, { w: 15, d: 19, draw: ART2D.weigh33 })); k.at(x + 8, Y, z, 0, () => F.sealroll33(k, { nums: ["A0931", "A0932"] })); alucase(k, x + 32, z - 1, Y, { air: 1, ry: -8 }); }
      if (k.o.tbl === 2){ k.at(x - 38, Y + 3.4, z - 1.6, 0, () => F.velvetbox33(k, { w: 15.5, d: 8.4, h: 4.6, t: "22-07", tape: 1, tear: 1, cut: 1, air: 1 })); k.at(x - 10, Y, z + 1, -4, () => F.clipboard(k, { w: 15, d: 19, draw: ART2D.weigh33 })); k.at(x + 16, Y, z, 0, () => F.sealroll33(k, { nums: ["A0932", "A0933"] })); }
      ceil(k, 70, 40, .9, "#f2fbff"); ceil(k, 200, 40, .9, "#f2fbff"); return { night: () => false, dayL: PD.COOL }; }
    k.at(S.a2, 0, S.z, 0, () => F.safecab33(k, { w: S.w, h: S.h, t: "A-2", n: 6, open: 1 })); k.mark("d33_a1", S.a1, 34, S.z + 12); k.mark("o33_cabinet", S.a2 + 2, 34, S.z + 9); k.mark("d33_poster", 150, 38, 3);
    vaultdesk(k, 1); k.mark("o33_scale", x - 38, 22, z);
    k.at(x - 16, Y, z + 1, 4, () => F.velvetbox33(k, { w: 17, d: 10.6, h: 5, t: "22-07", cut: 1, tape: 1, tear: 1, air: 1 })); k.mark("o33_box", x - 16, Y + 7, z + 2);
    k.at(x + 4.6, Y, z + .6, -3, () => F.clipboard(k, { w: 15, d: 19, draw: ART2D.weigh33 })); k.mark("doc33_weigh", x + 4.6, Y + 3, z + 1); k.at(x + 23, Y, z + 1.4, 0, () => F.sealroll33(k, { nums: ["A0932", "A0933"] })); k.mark("o33_sealroll", x + 22, Y + 8, z + 1.6);
    k.at(x + 41.6, Y, z, -8, () => F.tablet(k, { w: 18, h: 13, draw: ART2D.doorphoto33, stand: 1 })); k.mark("o33_photo", x + 41.6, Y + 9, z + 2);
    if (dog) k.at(78, 0, 66, 10, () => F.dog(k, { pose: "sit", vest: "豆花", vestC: "#3a5a8a", collar: "#d8342a" }));
    ceil(k, 70, 40, .9, "#f2fbff"); ceil(k, 200, 40, .9, "#f2fbff");
    return { night: () => false, dayL: PD.COOL, stand: { d33_a1: [36, 92], o33_cabinet: [94, 108], d33_poster: [150, 80], o33_scale: [138, 134], o33_box: [160, 134], doc33_weigh: [181, 134], o33_sealroll: [200, 134], o33_photo: [220, 134] }, block: dog ? [[66, 58, 90, 75]] : [], poses: [{ at: [106, 100], x: 114, z: 64, head: 56 }, { at: [238, 96], x: 246, z: 46, head: -60 }, { at: [56, 118], x: 48, z: 64, head: 24 }] };
  }, o => (DOGA(o) ? "d" : "") + (o.r0 ? "r" : "") + (o.tbl ? "t" + o.tbl : ""));

  /* ---------- C 區：四座鐵架（C-5、C-6 換了新的固定片，C-7、C-8 還是舊的）、2023 年的水位線、老方的工具箱；
       第二天：左邊牆上掛著盤點單、豆花坐在 C-7 前面；最後 C-7 最下面一層搬空，底板打開 ----------
     k.o.open＝底板打開了、k.o.dog＝豆花坐在 C-7 前面、k.o.sheet＝第二天的盤點單 */
  const RACKW = 66, RACKZ = 10.5, CX = [60, 141, 224, 298], CLBL = ["C-5", "C-6", "C-7", "C-8"], YEARS = [["2012 偵字", "2013 偵字", "2014 偵字"], ["2010 偵字", "2011 偵字"], ["2007 偵字", "2008 偵字", "2009 偵字"], ["2003 偵字", "2005 偵字", "2006 偵字"]];
  // 一層四箱；skip(層, 格)＝空著
  const crates = (seed, yy, skip, dust) => (k, w, h, i) => { const q = K.rng(seed + i * 7), u = w / 4; for (let j = 0; j < 4; j++){ if (skip && skip(i, j)){ q(); q(); q(); q(); q(); q(); continue; } k.at(-w / 2 + u * (j + .5) + (q() - .5) * 1.1, 0, (q() - .5) * .8, (q() - .5) * 5, () => { const W = u - 2 - q() * 1.2, H = h - 1.2 - q() * 2; F.evbox(k, { w: W, d: 12.4, h: H, c: ["#d6a76c", "#cf9f64", "#ddb27c"][q() * 3 | 0], t: [yy[(i + j) % yy.length], String(101 + (seed * 37 + i * 211 + j * 97) % 880).padStart(4, "0")] }); if (dust && dust(i, j)){ const g = k.c({ toy: "=#b9b4ac", paper: "=#bdb8b0", comic: "=#bcb8b8", _: "=#a39d94" }); k.use("rough"); k.box(0, H - .5, .2, W + .5, 1.5, 12.8, g, { r: .5, seg: 2 }); for (let n = 0; n < 5; n++) k.ball(-W / 2 + W * (n + .5) / 5, H - .3, 6.4, W / 9, .7 + (n * 7 % 3) * .3, .5, sh(g, (n % 2) * .06), { a: 9, b: 7 }); } }); } };
  const fixing = (k, x, y, old) => k.at(x, y, 0, 0, () => F.wallclip(k, old ? { rust: 1 } : {}), .86);
  // 電鑽（躺在地上，鑽頭向右）
  const drill33 = k => { const c = k.c({ toy: "=#ffc23c", paper: "=#f4c050", comic: "=#ffc53a", _: "=#e6a828" }), B = k.c({ toy: "=#3a404e", paper: "=#464b58", comic: "=#3d4660", _: "=#262a34" }); k.blob(0, 0, 18, 12); k.use("plain"); k.tilt(0, 2.4, 0, 0, -84, 0, () => { k.box(-1, -1.4, 0, 9.6, 4.6, 4.2, c, { r: 1.4 }); k.rod([3.6, .9, 0], [6.6, .9, 0], 1.7, B, { r1: 1.1, seg: 14 }); k.rod([6.6, .9, 0], [11.4, .9, 0], .42, "steel", { seg: 8 }); k.box(-3, -8.6, 0, 3.4, 8, 3.4, B, { r: 1 }); k.box(-3, -11, 0, 6.4, 3.4, 4.4, c, { r: .9 }); k.box(-.8, -3.6, 0, 1.4, 2.4, 1.6, "=#e0483c", { r: .4 }); }); };
  // C 區：之後幾集還會來。v＝{ open 底板打開了, inside(k, x, z) 打開以後的樣子自己畫, dust(第幾座, 第幾層) 積了厚厚的灰, dog 豆花, sheet 左邊牆上的盤點單（0 不掛夾板）, doors, ids { c5 water count toolbox plate record c8 }（0＝沒有這顆星星）, drill:0, more(k), stand, poses, block }
  const shelf33 = (k, ph, v = {}) => {
    const CLIP = k.o.clip, OPEN = !!v.open, dog = !!v.dog, SHEET = v.sheet, W = RACKW, ID = { c5: "o33_c5", water: "d33_water", count: "doc33_count", toolbox: "o33_toolbox", plate: "o33_plate", record: "o33_record", c8: "d33_c8", ...(v.ids || {}) }, mark = (n, ...q) => { if (ID[n]) k.mark(ID[n], ...q); };
    PD.b1(k, PD.LINE.shelf, [[0, 340]], { doors: v.doors || { vault: { kind: "metal", c: PD.METALD, frame: PD.B1D, H: 47, beyond: "#cfdad4", sign: "A 區", signC: "#2f62b8", signW: 22 } }, ...(CLIP ? { lip: 0 } : {}) }); k.zone("L", () => PD.flood(k, PD.LINE.shelf, [[-98, -57], [-17, -4]])); k.zone("R", () => PD.flood(k, PD.LINE.shelf, [[2, 98]]));
    CX.forEach((x, i) => { k.at(x, 0, RACKZ, 0, () => F.evrack(k, { w: W, d: 16, h: 56, n: 4, board: i === 2 && OPEN ? 0 : 1, fill: crates(i * 13 + 5, YEARS[i], (a, b) => i === 2 && OPEN && a === 0 || i === 1 && a === 3 && b === 2 || i === 3 && a === 3 && b === 0, v.dust && (a => v.dust(i, a))) })); k.at(x, 58, RACKZ + 8.4, 0, () => { k.use("plain"); k.box(0, 0, 0, 17, 8, .8, "=#2f62b8", { r: .5, seg: 1 }); k.pic(0, .3, .46, 16.4, 7.4, LINES("#2f62b8", [[CLBL[i], 1, "#ffffff"]]), { k: 22 }); }); });
    // 柱子和牆中間的固定片：C-5、C-6 是新的，C-7、C-8 還是舊的；水位線的牌子
    [100.6].forEach(x => [15, 41].forEach(y => fixing(k, x, y))); [22.4].forEach(x => fixing(k, x, 41)); [179].forEach(x => fixing(k, x, 12)); [261].forEach(x => [15, 41].forEach(y => fixing(k, x, y, 1))); mark("c5", 100, 47, 5);
    k.at(182.6, 27, 0, 0, () => { k.use("plain"); k.box(0, 0, 1.8, 15, 11, .6, "=#fbfaf2", { r: .2, seg: 1 }); k.pic(0, .3, 2.14, 14.4, 10.4, (g, a, b) => { R(g, 0, 0, a, b, "#fbfaf2"); R(g, 0, 0, a, b * .16, "#8a5a34"); T(g, "2023.7.28", a / 2, b * .38, b * .24, "#3a4358", { b: 900 }); T(g, "112 cm", a / 2, b * .72, b * .32, "#b0502a", { b: 900 }); }, { k: 24 }); }); mark("water", 182.6, 33, 4);
    // 左邊牆上掛著的夾板：第二天的盤點單（第一天是空白的）
    if (SHEET !== 0) k.at(12.4, 23, 0, 0, () => { k.use("wood"); k.box(0, 0, 1.7, 15, 19, .9, "=#b9824e", { r: .4, seg: 1 }); k.pic(0, .8, 2.2, 13.6, 16.4, SHEET ? ART2D.count33 : (g, a, b) => { R(g, 0, 0, a, b, "#fffdf6"); for (let i = 0; i < 6; i++) R(g, a * .1, b * (.2 + i * .12), a * .8, b * .008, "#c3cede"); }, { k: 22 }); k.use("metal"); k.box(0, 17.2, 2.4, 6.4, 2, 1, "steel", { r: .4 }); k.rod([0, 18.6, 1], [0, 20.4, .2], .5, "steel"); }); if (ph && SHEET !== 0) mark("count", 12.4, 34, 4);
    // 老方的工具箱：蓋子開著，最上面壓著發票；旁邊一支電鑽
    k.at(152, 0, 58, -4, () => { F.redtoolbox(k, { w: 29, d: 15 }); k.tilt(5, 9.4, 1.4, 12, 6, 0, () => { k.use("plain"); k.box(0, 0, 0, 7.4, .2, 10.4, "=#fffef8", { r: .05, seg: 1 }); k.pic(0, .24, 0, 7, 10, ART2D.anchorbill33, { lay: 1, k: 30 }); }); }); mark("toolbox", 154, 14, 60); if (v.drill !== 0) k.at(181, 0, 62, -30, () => drill33(k));
    // C-7 最下面一層：搬空以後，底板下面的夾層（三個空的槍盒、一張摺起來的紙）；搬出來的箱子放在旁邊
    if (OPEN && v.inside) v.inside(k, CX[2], RACKZ); else if (OPEN){ k.at(CX[2], .1, RACKZ, 0, () => F.gunhide33(k, { w: W + 2, d: 15, s: .76 })); k.tilt(CX[2] + 40, 0, 27, 0, 0, 0, () => k.tilt(0, .4, 0, -12, -16, 0, () => { k.use("paint"); k.box(0, 0, 0, 30, 13, 1, C3("#c6d0db", "#ccd3dc", "#aeb9c5"), { r: .3, seg: 1 }); [[-13, 1.4], [13, 1.4], [-13, 11], [13, 11]].forEach(([a, b]) => k.box(a, b, .6, 1.4, 1.2, .3, "=#fbfdff", { r: .2, seg: 1 })); })); [[262, 62, 4], [277, 60, -6], [263, 61.4, -3], [276, 60.6, 5]].forEach(([a, b, r], i) => k.at(a, i > 1 ? 11 : 0, b, r, () => F.evbox(k, { w: 13.4, d: 12.4, h: 11, ground: i < 2 ? 1 : 0, t: [["2007 偵字", "0368"], ["2008 偵字", "0465"], ["2009 偵字", "0562"], ["2007 偵字", "0659"]][i] }))); } else { k.use("metal"); S2.forEach(s => k.box(CX[2] + s * (W / 2 - 5), 4.9, RACKZ + 8.4, 2, 1.5, .4, "=#fbfdff", { r: .3, seg: 1 })); }
    mark("plate", CX[2] + 18, OPEN ? 9 : 10, RACKZ + 9); mark("record", CX[2] - 9, 11, RACKZ + 11); mark("c8", CX[3] + 6, 32, RACKZ + 9);
    if (dog) k.at(196, 0, 44, 150, () => F.dog(k, { pose: "sit", vest: "豆花", vestC: "#3a5a8a", collar: "#d8342a" }));
    // 放盤點用品的紙箱
    k.at(64, 0, 62, 6, () => { F.evbox(k, { w: 21, d: 14, h: 10, ground: 1, label: 0 }); k.put("pens", -5, 0, { y: 10 }); k.at(4, 10.1, 1, 14, () => k.put("paper", 0, 0, { w: 9, d: 7, n: 4 })); });
    [[60, 44], [170, 44], [280, 44]].forEach(([x, z]) => ceil(k, x, z, .9, "#f2fbff"));
    if (v.more) v.more(k, CLIP);
    return { night: () => false, dayL: PD.COOL, stand: v.stand || { o33_c5: [98, 94], d33_water: [182, 94], doc33_count: [24, 92], o33_toolbox: [152, 138], o33_plate: [244, 104], o33_record: [218, 104], d33_c8: [304, 94] }, block: v.block || (dog ? [[184, 32, 208, 56]] : []),
      poses: v.poses || [{ at: [120, 92], x: 122, z: 42, head: 150 }, { at: [254, 96], x: 262, z: 40, head: -140 }, { at: [28, 126], x: 34, z: 78, head: 40 }, { at: [100, 126], x: 92, z: 70, head: 10 }, { at: [300, 110], x: 312, z: 62, head: -30 }] };
  };
  CG3.pd33 = { shelf: shelf33, RACKW, RACKZ, CX, crates };
  room("police", "cshelf", (k, ph) => shelf33(k, ph, { open: PLATE(k.o), dog: DOGC(k.o), sheet: ph > 0 || k.o.sheet ? 1 : void 0 }), o => (DOGC(o) ? "d" : "") + (PLATE(o) ? "o" : "") + (o.sheet ? "s" : ""));

  /* =========================================================
     鑑識中心、金福銀樓、澄港醫院六樓的兒童病房
     ========================================================= */
  room("lab", "lab33", (k, ph) => CG3.lab(k, ph, { screens: [ART2D.fpscreen33, QUEUE33, TEARS33], bench: q => {
    // 今天送來的東西：三個貼了標籤的袋子；顯微鏡下面夾著一小段透明膠帶
    const BAG = (x, z, a, t, item) => q.at(x, 18, z, a, () => { F.evidenceBag(q, { item }); q.pic(0, .5, 7.4, 10.4, 3.4, LINES("#fffdf4", [[t, 1, "#2b3350"]]), { lay: 1, k: 22 }); });
    BAG(38, 33, -5, "竊 0921", b => { b.use("metal"); b.ring(-1.4, .7, 0, 1.6, .4, "steel", { rx: 90, a: 18, b: 6 }); b.box(1.6, .3, 0, 5, .7, 1, "steel", { r: .2, seg: 1 }); b.box(3.4, .3, 1, .9, .6, 1.4, "steel", { r: .1, seg: 1 }); }); BAG(52, 34, 3, "竊 0933", b => { b.use("fabric"); b.pad(0, .1, 0, 7, 1.3, 6, "=#5f7fb4", { e1: .6, e2: .5 }); }); BAG(66, 33, -3, "竊 0940", b => { b.use("paper"); b.box(0, .2, 0, 6.6, .4, 7, "=#fff6d8", { r: .1, seg: 1 }); [0, 1, 2].forEach(i => b.box(0, .6, -2 + i * 1.6, 4.6, .08, .4, "=#8a94a8", { r: 0, seg: 1 })); }); q.mark("d33_bench", 52, 23, 36);
    q.at(92, 18, 33, -14, () => { F.microscope(q, {}); q.box(-.4, 5.2, 1.4, 5.6, .3, 1.8, "=#dff2fa", { r: .05, seg: 1, mat: "plain" }); q.box(.2, 5.5, 1.4, 1.9, .2, 1.5, "=#f6d98a", { r: .05, seg: 1 }); }); q.at(103, 18, 37, 10, () => F.taperoll(q, { c: { toy: "=#eadfb0", paper: "=#e6dcb4", _: "=#dccf9c" }, r: 3 })); q.mark("o33_micro", 91, 36, 35);
  }, props(){ k.mark("o33_labscreen", 217, 32, 16); } }));

  // 比對系統：排隊的清單；兩段膠帶的斷口並排放大
  function QUEUE33(g, w, h){ R(g, 0, 0, w, h, "#143c30"); R(g, 0, 0, w, h * .18, "#2f8a6a"); T(g, "等待比對 43 件", w / 2, h * .1, h * .115, "#eafff4", { b: 900 }); for (let i = 0; i < 6; i++){ const y = h * (.29 + i * .118); R(g, w * .06, y - h * .04, w * .88, h * .085, i % 2 ? "#1c4a3c" : "#19443a"); T(g, String(i + 1), w * .12, y, h * .08, "#7ff0b0", { b: 800 }); R(g, w * .22, y - h * .014, w * (.42 - i % 3 * .07), h * .03, "#5fae90"); T(g, i ? "排隊中" : "明日", w * .82, y, h * .07, i ? "#b8d8c8" : "#ffd45c", { b: 800 }); } }
  function TEARS33(g, w, h){ R(g, 0, 0, w, h, "#1c2440"); R(g, 0, 0, w, h * .18, "#4a5aa8"); T(g, "斷口教學樣本", w / 2, h * .1, h * .115, "#ffffff", { b: 900 }); const e = [0, .05, -.02, .07, .01, .06, -.03, .03, 0], n = e.length; [[-1, .47], [1, .53]].forEach(([s, x0]) => { const pts = e.map((d, i) => [w * (x0 + d), h * (.3 + i * .06)]); P(g, s < 0 ? [...pts, [w * .1, h * .78], [w * .1, h * .3]] : [...pts, [w * .9, h * .78], [w * .9, h * .3]], s < 0 ? "#e8dcae" : "#f3e9c4"); }); T(g, "每一段都不一樣", w / 2, h * .9, h * .1, "#ffd45c", { b: 800 }); }

  /* ---------- 金福銀樓：砸破的玻璃換新了；中間的櫃台上放著黑絨布盤、攤開的收購簿 ---------- */
  const CAMG = i => (g, w, h) => { grad(g, 0, 0, w, h, i ? ["#a8a08e", "#8a8272"] : ["#8a4a40", "#5a2c28"]); R(g, 0, h * .56, w, h * .44, "#c9bba2"); if (i){ R(g, w * .12, h * .2, w * .3, h * .5, "#4b5560"); R(g, w * .6, h * .5, w * .3, h * .22, "#8a5f3c"); } else [[.1, .34], [.52, .38]].forEach(([x, u]) => { R(g, w * x, h * .5, w * u, h * .13, "#bfe0ea"); R(g, w * x, h * .63, w * u, h * .13, "#8a2a24"); }); T(g, "CAM" + (i + 1), w * .07, h * .12, h * .13, "#eaf4f8", { a: "left", b: 800 }); O(g, w * .92, h * .12, h * .045, "#ff5a4a"); };
  const goldbook = (k, x, z, ry) => k.at(x, 24, z, ry, () => { k.use("plain"); k.box(0, 0, 0, 20.6, .6, 13.4, "=#8a2a20", { r: .3, seg: 1 }); S2.forEach((s, i) => k.tilt(s * 4.9, .6, 0, 0, 0, s * 2.5, () => { k.box(0, 0, 0, 9.6, .8, 12.4, "=#fffaf0", { r: .3, seg: 1 }); k.pic(0, .86, 0, 9.2, 12, ART2D.goldbuy33(i), { lay: 1, k: 24 }); })); });
  room("gold", "gfront33", (k, ph) => {
    const CLIP = k.o.clip, WEIGHED = !CLIP || k.o.gold === 2, RM = CG3.goldshop(k, ph, { empty: 1, front: 0, street: CLIP && !k.o.r0, entry: CLIP && !k.o.r0, night: CLIP, room: CLIP ? { lip: 0 } : undefined, stool: CLIP ? 0 : [122, 15], scale: [139, 29], cat: [43, 32], weight: WEIGHED ? "232.5 g" : "0.0 g",
      price: { date: CLIP ? "3/8" : "3/9", rows: [["賣出", "13,980"], ["收購", "12,750", "#ffd84a"]] }, cal: ART2D.almanac({ m: "3 月", d: CLIP ? "8" : "9", good: "祈福", bad: "遠行" }), dvr: ART2D.cctv([CAMG(0), CAMG(1)], 2), props(){
        if (!CLIP) k.at(117, 24, 32, -4, () => F.goldtray33(k, { w: 24, d: 14 })); else { k.at(116, 24, 32, -4, () => F.goldtray33(k, { w: 24, d: 14, gold: 0 })); const on = (f, st) => { const g = k.part(0, 0, 0, f); k.tick((t, q) => { g.visible = !!st(q); }); };
          on(() => k.at(116, 26.1, 32, -4, () => F.goldset33(k, {}), 1.05), q => q.gold === 2); on(() => k.at(106, 24, 41, 14, () => F.lunchbag33(k, { air: 1 })), q => q.bag); on(() => [[0, 0], [5.4, .6], [2.6, 0, 1]].forEach(([x, z, y = 0], i) => k.at(136 + x, 24.1 + y * 1.6, 41 + z, [6, -5, 12][i], () => F.cash(k, { c: "=#5f9fd8" }))), q => q.cash); k.at(124, 24, 41.4, -6, () => F.ragcloth33(k, { state: (t, q) => q.rag || 0, gold: (t, q) => q.gold === 1 })); }
        goldbook(k, 158, 34, 5); k.use("plain"); k.rod([165, 25.8, 39], [171, 25.4, 34], .5, "=#2f4aa8", { seg: 8 });
      } });
    k.mark("cctv33_gold", 160, 27, 8); k.mark("o33_price", 36, 36, 5); k.mark("o33_tray", 117, 28, 33); k.mark("doc33_buy", 158, 27, 35); k.mark("d33_cat", 189, 35, 33); k.mark("d33_glass", 45, 25, 38);
    return { ...RM, row: [40, 262, 130], stand: { cctv33_gold: [156, 77.5], d33_cat: [212, 72], d33_glass: [72, 124], o33_tray: [118, 124], doc33_buy: [146, 126] }, hold: q => q.id === "lu" && !CLIP && "stand+leanon26", poses: CLIP ? [] : [{ at: [186, 126], x: 178, z: 56, head: -30, turn: 14 }] };
  }, o => (o.gold === 2 ? "w" : "") + (o.r0 ? "r" : ""));

  /* ---------- 六樓・兒童病房 ---------- */
  const BED = { x: 68, z: 34 }, WHEEL = { x: 166, z: 45, ry: -26 };
  room("hospital", "ward33", (k, ph) => {
    const CLIP = k.o.clip, NITE = !!k.o.nite, BL = C3("#7fb4d8", "#88b6d4", "#5f94ba"), MINT = C3("#bfe6d6", "#c4e3d6", "#a4d2c1"), WD = C3("#e6bd8a", "#e2bd90", "#c89a66");
    k.room({ h: 58, wall: { c: C3("#dcedf7", "#dcebf3", "#cbdfeb", "#e6f1f4"), base: BL, crown: "#ffffff", dado: { h: 14, c: MINT, kind: "paint", rail: "#ffffff" } }, floor: { kind: "lino", c: C3("#f1e6cf", "#eee3cf", "#dccfb4", "#efe5d0") }, win: [{ x: 208, y: 21, w: 64, h: 32, view: ART2D.stationroof33(NITE ? "night" : ph), frame: "#ffffff", nx: 2, curtain: "#ffd98a", open: .94 }], gap: [[110, 150]], lip: BL, ...(CLIP ? { right: 0 } : {}) });
    // 一整排跟著媽媽走的小鴨；長頸鹿身高尺；時鐘
    k.pic(136, 16, 1.2, 270, 8.6, ART2D.duckline33(7), { cut: 1, k: 13 }); k.pic(160, 3, 2.2, 17, 46, ART2D.giraffe33, { cut: 1, k: 12 }); k.put("wallClock", 104, 1, { y: 45, r: 5, c: "#ffffff" });
    // 病床：設備帶、名牌；兩邊收起來的隔間簾
    k.put("gaspanel", BED.x, 0, { y: 32, w: 46 }); k.use("plain"); k.box(BED.x, 47, .9, 25, 7.4, 1, "=#ffffff", { r: .5 }); k.pic(BED.x, 47.6, 1.46, 23.6, 6.2, ART2D.bedcard33, { k: 14 });
    k.put("kidbed33", BED.x, BED.z, { clip: 1 }); k.mark("o33_notice", BED.x, 15, BED.z + 30); { const Y = k.c({ toy: "=#ffe0a3", paper: "=#f8dfac", _: "=#f0cf8c" }), Q = (x, y, h) => { k.use("fabric"); for (let i = 0; i < 5; i++) k.box(x + (i % 2 ? .9 : -.9), y + (y < 20 ? i % 3 * .24 : 0), 2.6 + i * 2, 1.7, h, 2.7, i % 2 ? Y : sh(Y, -.08), { r: k.v(.8, .5) }); }; [43, 92.5].forEach(x => { Q(x, 8.6, 45.4); k.tall(() => Q(x, 54, 17.4)); }); }
    // 床頭的儀器沒有開，螢幕的角落一張便利貼
    k.put("vitals", 21, 9, { off: 1 }); sticky(k, 25.4, 30.6, 12.1, 5.4, 4.8, ["3/10", "第一台"], "#ffe36a", -5); k.mark("d33_monitor", 21, 32, 12.4);
    // 床頭櫃：杯子、面紙、兩本書
    k.put("cabinet", 105, 10, { w: 19, d: 15, h: 19, c: "#fff6e6", rows: [[1, 1, "d"], [1, 1, "d"]] }); k.put("cup", 99, 14, { y: 19, c: "#ff9ab4" }).put("tissuebox", 108.6, 13, { y: 19, c: "#8fc4f0", ry: -10 }).put("books", 103, 6, { y: 19, seed: 5, list: ["#6fb0e8", "#ffb25c", "#7fcf9a"] });
    // 鉛筆畫，用紙膠帶貼在牆上
    k.at(134, 26, 1.1, 0, () => { k.use("paper"); k.box(0, 0, 0, 23, 18, .3, "=#fbfaf4", { r: .1, seg: 1 }); k.pic(0, .3, .2, 22.4, 17.4, ART2D.pencil33, { k: 20 }); k.use("plain"); [[-10.6, 16.8, 42], [10.6, 16.8, -42]].forEach(([x, y, a]) => k.tilt(x, y, .3, 0, 0, a, () => k.box(0, -.9, 0, 6.4, 2, .16, "=#f3d98a", { r: .05, seg: 1 }))); }); k.mark("o33_draw", 134, 36, 3);
    // 陪床椅：最上面是收據的藍色資料夾；椅子下面一個行李袋
    k.put("carechair", 118, 44, { c: { toy: "=#6fb2dc", paper: "=#7db4d6", _: "=#5a98c2" }, b: "#ffd9a0" }); k.at(117.6, 11.7, 46.6, -9, () => { k.use("plain"); k.box(0, 0, 0, 13.6, .8, 16.4, "=#3468cc", { r: .3, seg: 1 }); k.box(.2, .8, .2, 12.2, .6, 15, "=#ffffff", { r: .15, seg: 1 }); k.pic(.2, 1.46, .2, 12, 14.8, ART2D.bill33, { lay: 1, k: 24 }); k.use("metal"); k.box(.2, 1.4, -7, 5, .7, 1.2, "steel", { r: .2, seg: 1 }); }); k.mark("doc33_bill", 117.6, 14.6, 46);
    // 窗台上倒扣著洗好的便當盒
    k.at(190, 21.8, 6, 0, () => { k.use("fabric"); k.box(0, 0, 0, 24, .5, 9.6, "=#bfe0f4", { r: .2, seg: 1 }); k.at(1, .5, 0, 0, () => F.bentobox33(k, {}), .82); }); k.mark("o33_bento", 189, 27.4, 6.6); k.mark("d33_window", 224, 42, 3);
    // 輪椅；靠右邊：繪本架、矮桌、蠟筆、積木
    k.at(WHEEL.x, 0, WHEEL.z, WHEEL.ry, () => F.wheelchair(k, { c: "#4f8fd0" }));
    k.put("bookrack", 255, 8, { w: 28, d: 12, h: 26, n: 2, cols: 4, c: "#ffe2b0" }); k.put("kidtable", 246, 50, { w: 34, d: 20, h: 11, c: "#8ad0c0" }); k.put("kidchair", 240, 66, { ry: 176, c: "#ffb25c" }).put("kidchair", 262, 34, { ry: -24, c: "#8fb4ff" }); k.put("crayons", 254, 49, { y: 11.2, ry: -16, s: .8 }); k.at(241, 11.2, 51, 8, () => { k.use("paper"); k.box(0, 0, 0, 13, .2, 9, "=#fffef8", { r: 0, seg: 1 }); k.pic(0, .24, 0, 12.8, 8.8, ART2D.crayonsun33, { lay: 1, k: 16 }); }); k.at(240, 0, 82, 14, () => F.blocks(k, {})); k.put("teddy", 266, 72, { ry: -38, s: 1.5 });
    k.put("plant", 14, 74, { kind: "leaf", size: 1.05, pot: "#ffd98a" });
    k.tall(() => { k.put("acIn", 208, 0, { y: 63, w: 40 }); k.use("metal"); k.rod([43, 72, 0], [43, 72, 62], .7, "steel"); k.rod([92.5, 72, 0], [92.5, 72, 62], .7, "steel"); k.rod([43, 72, 62], [92.5, 72, 62], .7, "steel"); k.pic(134, 62, 1.2, 46, 12, ART2D.bedstickers33, { cut: 1, k: 10 }); });
    ceil(k, 60, 40, .85, NITE ? "#fff2d8" : "#ffffff"); ceil(k, 190, 40, .85, NITE ? "#fff2d8" : "#ffffff");
    return { ...(NITE ? { night: () => true, nightL: { key: "#ffeccb", k: .84, sky: "#fff0de", land: "#a89c98", h: .84, env: .56 } } : SKY3.lit(ph, "cool")), view: 246, stand: { d33_monitor: [38, 90], o33_notice: [98, 129], o33_draw: [146, 84], o33_bento: [210, 78], d33_window: [204, 80], doc33_bill: [140, 104] },
      poses: CLIP ? [] : [{ at: [166, 102], x: WHEEL.x, z: WHEEL.z + sitz(k), as: "sitNote", head: WHEEL.ry, turn: 12 }] };
  }, o => o.nite ? "n" : "");

  /* =========================================================
     片段：B1 走廊的監視器、銀樓櫃台的監視器
     ========================================================= */
  const { within, soft, lerp, glide, vw, pov, say: SAY, fade, either } = CLIP3.kit, HALL = "police/b1hall";
  // 提著的鋁箱、紅色工具箱、水桶、拖把；推著走的清潔車
  Object.assign(CLIP3.ITEM, {
    alucase33: { way: "hang", c: "", f(k){ alucase(k, 0, 0, -16.4, { air: 1 }); } },
    toolbox33: { way: "hang", c: "", f(k){ const c = k.c("=#d8402f"); k.use("paint"); k.box(0, -13, 0, 17, 9, 8, c, { r: k.v(1, .5) }); k.box(0, -5.4, 0, 17.6, 1.6, 8.6, sh(c, -.16), { r: .4, seg: 1 }); k.use("metal"); [-5.4, 5.4].forEach(x => k.box(x, -6.4, 4.2, 2, 3, .6, "steel", { r: .2, seg: 1 })); k.tube([[-5, -3.8, 0], [-4.4, -.3, 0], [4.4, -.3, 0], [5, -3.8, 0]], .7, "steel", { n: 18 }); } },
    pail33: { way: "hang", c: "", f(k){ k.at(0, -18.2, 0, 0, () => pail33(k, 0, 1)); } }, pailbox33: { way: "hang", c: "", f(k){ k.at(0, -18.2, 0, 0, () => pail33(k, 1, 1)); } },
    mop33: { way: "hang", c: "", f(k){ k.tilt(0, 0, 0, 0, 0, 10, () => { k.use("wood"); k.rod([0, -13, 0], [0, 27, 0], .7, "=#d8a868"); k.use("fabric"); for (let i = 0; i < 9; i++) k.rod([0, -11.6, 0], [Math.sin(i * .7) * 3.4, -17, Math.cos(i * .7) * 2.6], .85, i % 2 ? "=#f4f7f9" : "=#dbe3e9"); }); } }
  });
  CLIP3.GROUND.janicart33 = k => k.at(0, 0, 41, -90, () => F.janicart33(k, {}));
  CLIP3.ARM.pushcart33 = { t: .8, dir: 1, ground: 1, get k(){ const a = { paper: 84, toy: 98, block: 92 }[E3.style] || 86; return [{ sF: a, eF: 8, sB: a, eB: 8, lean: 10 }, { sF: a - 2, eF: 9, sB: a - 2, eB: 9, lean: 11 }]; } };
  const LEN = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  // 照著時間走：人:[第幾秒出發, 一秒走多遠, 路, 姿勢, 其他]；還沒出發、走完了＝不在畫面上
  const march = (T, list) => Object.fromEntries(Object.entries(list).map(([id, [t0, v, pts, pose, more]]) => { const u = (T - t0) * v / LEN(pts); return [id, u <= 0 || u >= 1 ? null : { at: pts, u, pose: pose || "stand", ...(more || {}) }]; }));
  // 清潔車：keys＝[走到幾成, x, z, 車頭朝哪裡]…（車子中央）；人永遠在把手後面
  const keyed = (keys, u) => { let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], f = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(j => lerp(a[j], b[j], f)); };
  CG3.walk33 = { LEN, march, keyed };
  const byway = pts => { const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) + Math.abs(pts[i][2] - pts[i - 1][2]) * .3); return pts.map((p, i) => [S[i] / S[S.length - 1], ...p]); };
  const pusher = (way, u, more) => { const [x, z, h] = keyed(way, u), go = u > 0 && u < 1; return { at: [[x - 41 * Math.sin(h * D), z - 41 * Math.cos(h * D)]], head: h, still: go ? undefined : true, pose: (go ? "walk1" : "stand") + "+pushcart33@janicart33", ...(more || {}) }; };

  /* ---------- B1 走廊：監視器裝在走廊另一頭的天花板，往樓梯那一邊看；證物室的門一直開著 ---------- */
  const EYE33 = [352, 57, 66], CAM33 = pov(...EYE33, 70, 18.4, 46, 60), zoomH = ([x, z, h], y, fov, asp) => { const dx = x - EYE33[0], dz = EYE33[2] - z; return pov(...EYE33, -Math.atan2(dx, dz) / D, Math.atan2(EYE33[1] - (h || 0) - y, Math.hypot(dx, dz)) / D, fov, 60, asp); };
  const OUTL = [[177, -26], [177, 14], [160, 34], [120, 38], [-40, 38]], INL = OUTL.slice().reverse(), RDR = [204, 17], PHONE33 = [296, 22];
  const CARTIN = byway([[-75, 40, 90], [104, 40, 90], [142, 40, 98], [160, 38, 118]]), CARTGO = byway([[160, 38, 118], [168, 26, 142], [175, 8, 165], [178, -14, 180], [178, -75, 180]]), CARTOUT = byway([[178, -50, 0], [178, 37, 0], [175, 41, -20], [168, 43, -48], [154, 42, -80], [120, 41, -90], [-90, 40, -90]]), PARK = [160, 38, 118], ROUND33 = [[124, 57], [178, 58], RDR];
  const T33 = { "14:05:00": 0, "14:05:10": 2.5, "14:05:25": 6, "14:05:40": 9.5, "14:08:00": 0, "14:08:10": 2, "14:10:00": 0, "14:10:20": 4.5, "14:10:30": 7.5, "14:10:40": 9, "14:14:00": 0, "14:14:10": 2.5, "14:20:00": 0, "14:21:00": 0, "14:21:20": 4, "14:21:30": 6.5, "14:25:00": 0, "14:25:10": 2, "14:30:00": 0, "14:30:15": 4 };
  const ONLINE = { at: [PHONE33], pose: "stand+phone&alucase33", head: 30 };
  const CARD = "stand+reach@keycard", swipe = (who, pose) => ({ room: HALL, who: ["manC"], rect: [.03, .54, .33, .42], name: "放大", view: zoomH([RDR[0] + 1, RDR[1] - 6], 26, 12, .33 / .42 * 16 / 9), opt: { phase: 0, set: "cut", ...who } });
  const HALLBEAT = {
    out(T){ return { who: { ...march(T, { liC: [0, 60, OUTL], youC: [.75, 60, OUTL], wuC: [1.5, 60, OUTL], xuC: [2.4, 60, OUTL], kuiC: [3.1, 60, OUTL], caiC: [3.8, 60, OUTL] }), luoC: T < 6.2 ? null : T < 10 ? { at: [[177, -26], [177, 16], [204, 33], [262, 28], PHONE33], u: (T - 6.2) / 3.8, pose: "stand+carry@alucase33" } : T < 10.7 ? { ...ONLINE, pose: "stand+carry@alucase33" } : ONLINE } }; },
    fang(T){ return { who: { luoC: ONLINE, ...march(T, { fangC: [.2, 82, OUTL, "stand+carry@toolbox33"] }) } }; },
    cartin(T){ const w = T < 4.5 ? pusher(CARTIN, within(T, 0, 4.3)) : T < 7.5 ? { at: ROUND33, u: within(T, 4.6, 6.1), pose: T > 6.1 ? CARD : "stand", head: T > 6.1 ? 180 : undefined } : T < 9 ? { at: ROUND33.slice().reverse(), u: within(T, 7.55, 8.95) } : pusher(CARTGO, within(T, 9, 11.4)), parked = T >= 4.5 && T < 9; return { opt: { cart: parked ? PARK : null }, who: { luoC: ONLINE, manC: T > 11.3 ? null : w }, zoom: T > 6 && T < 7.5 ? { cart: PARK } : null }; },
    cartout(T){ return { who: { luoC: ONLINE, manC: T > 6.4 ? null : pusher(CARTOUT, within(T, .05, 6.4)) } }; },
    luo(T){ const u = within(T, .8, 4.9); return { who: { luoC: u >= 1 ? null : u <= 0 ? { ...ONLINE, pose: T < .5 ? ONLINE.pose : "stand+carry@alucase33" } : { at: [PHONE33, [240, 38], [176, 46], [110, 42], [-40, 38]], u, pose: "stand+carry@alucase33", turn: u > .22 && u < .42 ? 34 : 0 } } }; },
    mopin(T){ const at = [[-40, 38], [110, 40], [166, 42], RDR], HOLD = "stand+carry@pail33&mop33"; return { opt: { pail: T > 4 && T < 6.6 ? [190, 24] : null }, who: { manC: T < 4 ? { at, u: within(T, 0, 3.95), pose: HOLD } : T < 6.6 ? { at: [RDR], pose: T > 4.3 && T < 6.2 ? "stand+reach@keycard&mop33" : "stand+carry@mop33:L", head: 180 } : T > 8.7 ? null : { at: [RDR, [190, 20], [177, 10], [177, -26]], u: within(T, 6.6, 8.7), pose: HOLD } }, zoom: T > 4.2 && T < 6.4 ? { pail: [190, 24] } : null }; },
    mopout(T){ return { who: march(T, { manC: [0, 50, OUTL, "stand+carry@pail33&mop33"] }) }; },
    back(T){ return { who: march(T, { liC: [0, 64, INL], youC: [.6, 64, INL], wuC: [1.2, 64, INL], xuC: [1.8, 64, INL], kuiC: [2.4, 64, INL], caiC: [3, 64, INL] }) }; }
  }, WHICH = t => t < "14:08" ? "out" : t < "14:10" ? "fang" : t < "14:14" ? "cartin" : t < "14:20" ? "cartout" : t < "14:21" ? "luo" : t < "14:25" ? "mopin" : t < "14:30" ? "mopout" : "back";
  const HALLCUT = q => { const t = q.beat.t, r = HALLBEAT[WHICH(t)](T33[t] + q.k * (q.beat.d || 3)), opt = { phase: 0, tall: 1, ...(r.opt || {}) }; return { room: HALL, view: CAM33, opt, door: to => to === "lobby" ? 1 : 0, who: r.who, split: r.zoom ? [{ room: HALL, who: Object.keys(r.who), rect: [0, 0, 1, 1], view: CAM33, opt: { set: "cut", ...opt } }, swipe({ tall: 1, ...r.zoom })] : null }; };
  const HALLCLIP = CLIP3.cuts(Object.fromEntries(Object.keys(T33).map(t => [t, HALLCUT])), {});

  /* ---------- 銀樓：監視器在櫃台後面的牆上，往店門口拍；老闆在櫃台裡面，她站在客人這一邊 ----------
     房間：o.bag 便當袋放在櫃台上、o.rag 抹布（0 沒有、1 包著、2 攤開）、o.gold 金飾在哪裡（1 抹布上、2 盤子裡）、o.cash 櫃台上的現金、o.entry 玻璃門 */
  CLIP3.ITEM.lunch33 = { way: "hang", c: "", f(k){ k.at(0, -12.2, 0, 0, () => F.lunchbag33(k, { air: 1 })); } };
  CLIP3.ARM.bow33 = { t: 1, k: [{ lean: 42, sF: 26, eF: 16, sB: 26, eB: 16, hx: 26 }] };
  CLIP3.ARM.clasp33 = { t: 1.3, k: [{ sF: 20, eF: 62, tF: 48, sB: 20, eB: 62, tB: 48 }, { sF: 20, eF: 64, tF: 48, sB: 20, eB: 64, tB: 48, hx: 2 }] };
  CLIP3.ARM.count33 = { t: .34, two: 1, item: "cash", k: [{ sF: 52, eF: 62, tF: 16, sB: 50, eB: 66, tB: 16, hx: 20 }, { sF: 56, eF: 54, tF: 10, sB: 50, eB: 66, tB: 16, hx: 20 }] };
  const SHOP = "gold/gfront33", CAMG33 = pov(257, 56, 9, 114, 21, 44, 60), LUAT = [145, 15], BUYER = [136, 59], STREET33 = [[262, 116], [128, 114], [121, 92], BUYER], AWAY33 = [BUYER, [121, 92], [118, 114], [-20, 118]], LUNCH = "@lunch33";
  const GOLDCUT = f => q => { const u = q.k, r = f(u), opt = { phase: 0, set: "cut", tall: 1, night: 1, ...(r.opt || {}) }, view = r.view || CAMG33; return { room: SHOP, view, opt, who: r.who, split: r.zoom ? [{ room: SHOP, who: Object.keys(r.who), rect: [0, 0, 1, 1], view, opt }, { room: SHOP, who: r.zoom.who || [], rect: [.03, .54, .33, .42], name: "放大", view: r.zoom.view, opt: { ...opt, ...(r.zoom.opt || {}) } }] : null }; };
  const TOP33 = (x, z, w) => vw(x, z, w, 40, 25, 104);
  const lu33 = (pose, more) => ({ at: [[...LUAT, 0]], pose, head: -8, ...(more || {}) }), man33 = (pose, more) => ({ at: [BUYER], pose, head: 176, ...(more || {}) });
  const GOLDCLIP = CLIP3.cuts({
    "18:14:00": GOLDCUT(u => ({ opt: { entry: within(u, .3, .42) - within(u, .78, .92) }, who: { luC: lu33("stand"), manC: { at: STREET33, u: within(u, .06, .9), pose: "stand+carry" + LUNCH, head: u > .9 ? 176 : undefined } } })),
    "18:15:00": GOLDCUT(u => { const st = u < .3 ? 0 : u < .62 ? 1 : 2; return { opt: { bag: u > .08, rag: st, gold: st === 2 ? 1 : 0 }, who: { luC: lu33("stand", { nod: u > .62 ? 24 : 6 }), manC: man33(u < .08 ? "stand+carry" + LUNCH : u < .3 ? "stand+stuff22" : "stand+put", { nod: 14 }) }, zoom: u > .56 ? { view: TOP33(122, 34, 44) } : null }; }),
    "18:16:00": GOLDCUT(u => ({ opt: { bag: 1, rag: 2, gold: u < .3 ? 1 : 2 }, who: { luC: lu33(u < .3 ? "stand+put" : "stand+lens@magnifier", { nod: u < .3 ? 18 : 22, head: u < .3 ? -24 : -10 }), manC: man33("stand+clasp33", { nod: 10 }) }, zoom: u > .16 && u < .56 ? { view: TOP33(130, 32, 52) } : null })),
    "18:20:00": GOLDCUT(u => ({ opt: { bag: 1, rag: 0, gold: 2, cash: u > .55 }, who: { luC: lu33(u < .6 ? "stand+count33" : "stand+put", { nod: 22 }), manC: { at: [[150, 58]], pose: "stand+deskwrite@pen", head: 176, nod: 24 } } })),
    "18:24:00": GOLDCUT(u => ({ opt: { bag: u < .52, gold: 2, cash: u < .28 }, who: { luC: lu33("stand", { nod: 8 }), manC: u < .52 ? man33("stand+stuff22", { nod: 20 }) : u < .92 ? man33("stand+bow33" + LUNCH, {}) : man33("stand+carry" + LUNCH) } })),
    "18:26:00": GOLDCUT(u => ({ opt: { gold: 2, entry: within(u, .2, .34) - within(u, .62, .76) }, who: { luC: lu33("stand"), manC: u > .97 ? null : { at: AWAY33, u: within(u, .04, .97), pose: "stand+carry" + LUNCH } } }))
  }, {});

  /* =========================================================
     經過重現：A 區（鑰匙、第 7 盒）、走廊、清潔工具間、大廳、銀樓、病房
     ========================================================= */
  const VLT = "police/vault", JANR = "police/jan", BOXV = { w: 17, d: 8.6, h: 4.8, t: "22-07", air: 1 }, SZ = () => E3.style === "paper" ? 7 : 0;
  Object.assign(CLIP3.ITEM, {
    box33: { way: "up", c: "", two: [8.8, 1.2, 0], f(k){ k.at(0, -1.6, 3.4, 0, () => F.velvetbox33(k, { ...BOXV })); } },
    boxtilt33: { way: "up", c: "", two: [8.8, 1.2, 0], f(k){ k.tilt(0, -1.6, 3.4, 0, 52, 0, () => F.velvetbox33(k, { ...BOXV, cut: 1, open: 1 })); } },
    tape33: { way: "up", c: "", f(k){ k.tilt(0, -1.6, 2.6, 0, 74, 0, () => { k.use("plain"); k.turn(0, -1.6, 0, [[2.1, 0], [4.1, 0], [4.1, 3.2], [2.1, 3.2]], k.comic ? "=#d0e8f0" : "=#e2f1f6", { seg: 26, round: 1 }); k.turn(0, -1.5, 0, [[1.6, 0], [2.2, 0], [2.2, 3], [1.6, 3]], "=#e0b98a", { seg: 20, round: 1 }); }); } },
    bento33: { way: "up", c: "", two: [6, .8, 0], f(k){ k.at(0, -1.4, 3, 0, () => F.lunchbox(k, { c: "=#fff4dc" }), 1.05); } },
    pad33: { way: "up", c: "", two: [7.6, 1.6, 0], f(k){ k.tilt(0, -3, 3, 0, -14, 0, () => { k.use("plain"); k.box(0, 0, 0, 17, 12.4, .9, "=#2b303c", { r: .7 }); k.pic(0, .9, .5, 15.4, 10.6, ART2D.doorphoto33, { lit: 1, k: 26 }); }); } },
    tag33: { way: "up", c: "", f(k){ k.tilt(0, 0, 1.4, 0, -10, 0, () => { k.use("paper"); k.box(0, -.4, 0, 8.4, 6.6, .24, "=#fffef8", { r: .1, seg: 1 }); k.pic(0, -.3, .16, 8.2, 6.4, (g, a, b) => { R(g, 0, 0, a, b, "#fffef8"); T(g, "14:13", a / 2, b * .27, b * .28, "#3a4358", { b: 800 }); T(g, "0.74 kg", a / 2, b * .68, b * .32, "#d0302a", { b: 900 }); }, { k: 30 }); }); } },
    clip33: { way: "up", c: "", two: [0, 0, 0], f(k){ k.tilt(0, 0, 4, 0, 34, 0, () => F.clipboard(k, { w: 12, d: 15, draw: ART2D.weigh33 })); } }
  });
  CLIP3.ARM.wrap33 = { t: .8, two: 1, k: [{ sF: 54, eF: 40, tF: 24, sB: 46, eB: 44, tB: 14, lean: 12, hx: 18 }, { sF: 44, eF: 58, tF: 6, sB: 46, eB: 44, tB: 14, lean: 12, hx: 18 }] };
  // A 區的重現：f(u) 回傳 { view, opt, who, zoom }
  const SAFEC = [95, 24], CART33 = [42, 72, 0], KEYV = vw(100, 22, 44, 10, 20, 22);
  const scene33 = (room, base) => f => q => { const u = q.k, r = f(u, q), opt = { phase: 0, set: "cut", tall: 1, ...base, ...(r.opt || {}) }, rm = r.room || room, who = r.who || {}; return { room: rm, view: r.view, opt, door: r.door, place: r.place, who, split: r.zoom ? [{ room: rm, who: Object.keys(who), rect: [0, 0, 1, 1], view: r.view, opt }, { room: rm, who: r.zoom.who || [], rect: r.zoom.rect || [.63, .54, .34, .41], name: r.zoom.name || "放大", view: r.zoom.view, opt: { ...opt, ...(r.zoom.opt || {}) } }] : null }; };
  const inVault = scene33(VLT, { key: 1, box7: 1, open: 1 }), inHall = scene33(HALL, {}), inJan = scene33(JANR, { cart: [146, 50, 0], r0: 1 }), inShop = scene33(SHOP, { night: 1, r0: 1 }), inWard = scene33("hospital/ward33", { nite: 1 });
  const UP33 = () => E3.style === "toy" || E3.style === "block" ? 6.4 : 8.4;
  const HALLV = pov(276, 41, 62, 63, 11, 44, 60), CARTIN2 = byway([[20, 42, 90], [112, 42, 90], [146, 41, 98]]);
  const go = (pts, u, a, b, more) => ({ at: pts, u: within(u, a, b), ...(more || {}) });
  const RP33 = {
    "03/08 14:04": inVault(u => ({ view: vw(125, 36, 156, 19, 22, 10), opt: { tbl: 1 }, who: { caiC: { at: [[62, 38]], pose: "stand+clasp33", head: 34, mood: "smile" }, kuiC: { at: [[122, 72]], pose: "stand+cam", head: 206, nod: 4 }, luoC: { at: [[160, 24]], pose: "stand+lens@magnifier", head: 0, nod: 16 }, xuC: { at: [[191, 23]], pose: "stand+write@notebook", head: -10, nod: 8 } }, zoom: u > .42 ? { view: vw(120, 31, 27, 8, 16.5, 100), rect: [.03, .54, .3, .41] } : null })),
    "03/08 14:05": inVault(u => ({ view: glide(vw(116, 40, 136, 19, 22, 10), KEYV, within(u, .62, .92)), opt: { tbl: 1, open: 1 - within(u, .22, .44) }, who: { kuiC: go([[122, 72], [136, 80], [146, 150]], u, .02, .4), luoC: go([[160, 24], [122, 34], [122, 62], [140, 84], [148, 150]], u, .06, .62, { pose: "stand+carry@alucase33" }), xuC: go([[191, 23], [240, 30], [240, 74], [166, 80], [152, 150]], u, .02, .7), caiC: u < .46 ? { at: [[62, 38], [96, 50]], u: within(u, .06, .2), pose: u > .2 ? "stand+push" : "stand", head: u > .2 ? 180 : undefined } : go([[96, 50], [122, 66], [146, 150]], u, .48, .86) } })),
    "03/08 14:10": inHall(u => { const p = u < .46; return { view: HALLV, opt: { cart: p ? null : [146, 41, 98] }, who: { manC: p ? pusher(CARTIN2, within(u, 0, .44)) : { at: [[106, 46], [150, 60], [186, 40], RDR], u: within(u, .47, .68), pose: u > .68 && u < .86 ? CARD : "stand", head: u > .68 ? (u > .86 ? 230 : 180) : undefined } } }; }),
    "03/08 14:11": inVault(u => ({ view: glide(vw(92, 40, 104, 20, 24, 36), vw(88, 34, 66, 16, 25, 36), within(u, .3, 1)), opt: { open: 0, cart: CART33 }, who: { manC: { at: [[140, 84], [104, 62], [66, 42]], u: within(u, 0, .34), pose: "stand", head: u > .34 ? 114 : undefined, turn: u > .34 ? 18 : 0 } } })),
    // 同一個時間的第二個鏡頭
    "03/08 14:12": inVault(u => { const got7 = u > .2; return u < .4 ? { view: vw(98, 34, 78, 20, 20, 24), opt: { box7: !got7, open: within(u, 0, .08), cart: CART33 }, who: { manC: { at: [[95, 46]], pose: u < .06 ? "stand+push" : !got7 ? "squat+put" : u < .3 ? "squat+hold@box33" : "stand+hold@box33", head: u < .3 ? 180 : 250, nod: u < .3 ? 16 : 0 } } }
      : { view: vw(60, 56, 82, 26, 23, 30), opt: { box7: 0, open: 1, cart: CART33, tag: u > .8, sink: u < .66 ? undefined : within(u, .7, .8) }, who: { manC: u < .56 ? { at: [[95, 46], [84, 50], [73, 49]], u: within(u, .4, .55), pose: "stand+hold@box33" } : { at: [[73, 49]], pose: u < .66 ? "stand+hold@box33" : "stand+put", head: -36, nod: 14 } }, zoom: u > .8 ? { view: vw(44, 68, 28, 6, 30, 0) } : null }; }),
    "03/08 14:16": inJan(u => ({ view: glide(vw(70, 36, 74, 20, 20, 22), vw(66, 34, 64, 22, 16, 22), within(u, .5, 1)), opt: { box: u < .44 ? 0 : u < .62 ? 2 : 3, lunch: 1, fill: u > .2, fall: within(u, .1, .4) }, who: { manC: { at: [[48, 40]], pose: u < .44 ? "kneel+hold@boxtilt33" : "kneel+wrap33@tape33", head: 76, nod: 16, turn: 10 } } })),
    "03/08 14:21": inHall(u => { const at = [[96, 44], [150, 50], [178, 38], RDR], HOLD = "stand+carry@pailbox33&mop33", down = u > .52; return { view: HALLV, opt: { pail: down ? [188, 27, 1] : null }, who: { manC: !down ? { at, u: within(u, 0, .5), pose: HOLD } : { at: [RDR], pose: u > .6 && u < .84 ? "stand+reach@keycard&mop33" : "stand+carry@mop33:L", head: 180 } }, zoom: u > .56 ? { view: vw(188, 28, 26, 50, 8, 34), rect: [.63, .54, .34, .41] } : null }; }),
    "03/08 14:23": inVault(u => u < .5 ? { view: vw(98, 34, 78, 20, 20, 24), opt: { box7: u > .14, open: 1 - within(u, .28, .42), pail: [124, 50, u < .02] }, who: { manC: { at: [[95, 46]], pose: u < .14 ? "squat+hold@box33" : u < .22 ? "squat+put" : u < .44 ? "stand+push" : "stand", head: 180, nod: u < .24 ? 16 : 0 } } }
      : { view: glide(vw(100, 34, 74, 18, 22, 34), vw(98, 32, 66, 16, E3.style === "toy" ? 23 : 27, 34), within(u, .52, 1)), opt: { open: 0, key: u < .8 }, who: { caiC: { at: [[82, 40]], pose: u < .8 ? "stand+reach" : "stand+show29@key", head: u < .8 ? 146 : 60, turn: 8 } } }),
    "03/08 17:10": q => q.k < .36 ? { room: "police/lobby", view: vw(126, 44, 160, 20, 22, 8), opt: { phase: 0, set: "cut", tall: 1 }, who: { liuC: { at: [[116, 11, UP33()]], pose: "stand+deskwrite@pen", head: 4, nod: 2 }, manC: go([[236, 44], [150, 58], [66, 74]], q.k, 0, .38, { pose: "stand+carry" + LUNCH }) } }
      : inVault((u, q) => ({ view: vw(136, 42, 142, 18, 22, 8), opt: { open: 1, key: 0, box7: 0, tbl: 2 }, who: { xuC: { at: [[111, 52]], pose: u < .56 ? "stand+put" : "stand+write@notebook", head: 78, nod: 10, turn: 8 }, liC: { at: [[186, 23]], pose: "stand+cross", head: -34, nod: 6 }, caiC: { at: [[74, 50]], pose: u < .56 ? "stand" : "stand+cheek", head: 60, mood: "shock" } }, zoom: u > .5 ? { view: vw(139, 50, 30, 30, 18, 2) } : null }))(q),
    "03/08 18:20": inShop(u => ({ view: vw(127, 34, 122, 17, E3.style === "toy" ? 26 : 30, 20), opt: { bag: u < .7, gold: 2, cash: u > .52 && u < .66 }, who: { luC: { at: [[149, 14, UP33()]], pose: u < .3 ? "stand+count33" : u < .56 ? "stand+show29@cash/#5f9fd8" : "stand", head: u < .3 ? 0 : -16, nod: u < .3 ? 14 : 4 }, manC: { at: [[100, 60]], pose: u < .62 ? "stand+clasp33" : u < .72 ? "stand+stuff22" : "stand+hold" + LUNCH, head: 128, turn: 26, nod: 6 } } })),
    "03/08 19:05": inWard(u => ({ view: glide(vw(150, 44, 112, 18, 24, 20), vw(154, 44, 86, 17, 22, 20), within(u, .3, 1)), opt: {}, who: { enC: { at: [[WHEEL.x, WHEEL.z + SZ()]], pose: u > .62 ? "sit+hold@bento33" : u > .36 ? "sit+offer21" : "sit+none", head: WHEEL.ry - 14, mood: u > .36 ? "smile" : "plain" }, manC: { at: [[128, 92], [134, 66], [140, 54]], u: within(u, 0, .3), pose: u > .62 ? "kneel+clasp33" : u > .36 ? "kneel+give@bento33" : "stand+hold@bento33", head: u > .3 ? 106 : undefined, turn: u > .3 ? 26 : 0, mood: u > .62 ? "smile" : "tired" } } }))
  };
  const OVER33 = (g, w, h, q, scr) => { const t = q.beat.t, u = q.k, on = (a, b) => fade(u, a, b); if (t === "03/08 14:04") SAY(g, w, h, scr(122, 50, 72), "喀嚓", on(.2, .42), .06, -.02); if (t === "03/08 14:10") SAY(g, w, h, scr(204, 34, 8), "嗶", on(.72, .92), .1, .04); if (t === "03/08 14:21") SAY(g, w, h, [.6, .38], "嗶", on(.66, .84), .06, .05); if (t === "03/08 18:20") SAY(g, w, h, scr(156, E3.style === "toy" ? 46 : 50, 14), "七十九萬三千。", on(.32, .8), .16, .11); };
  const REPLAY33 = CLIP3.cuts(RP33, { over: OVER33 });
  CLIP3.stage("stock:c33_vault", REPLAY33); CLIP3.stage("stock:c33_jan", REPLAY33); CLIP3.stage("stock:c33_ward", REPLAY33); CLIP3.stage("stock:c33_hall", either(HALLCLIP, REPLAY33)); CLIP3.stage("stock:c33_gold", either(GOLDCLIP, REPLAY33));
})();
