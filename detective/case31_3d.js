/* =========================================================
   第 31 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case31_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 指揮所、後巷、冰店、路口是第 30 集同一間（CG3.wu30、CG3.ice30、CG3.icefront30），只換掉夜裡變了的東西
   - 小貨車接到「開回來了」的回報以後才停在路口；定位的畫面接到電話以後才亮
   - 新的地方：倉庫裡面、3 號碼頭、7 號碼頭；岸邊、魚市的鐵皮牆、漁船跟第 28 集同一套（CG3.harbour）
   - 冷風機、膠帶、魚桶、小貨車、貨櫃屋、冰艙蓋 … 在 style3d/dawn3.js
   ========================================================= */
(() => {
  const EP31 = typeof CASES !== "undefined" && CASES.find(c => c.id === "dawn");
  if (!EP31 || !EP31.world || !EP31.world.wh || !EP31.world.wh.top || typeof E3 === "undefined" || typeof CG3 === "undefined" || !CG3.wu30 || !CG3.harbour) return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, cut, sitz, cast, opened, frameway, around, rig, stairwell } = NOTE3, room = NOTE3.room("dawn"), got = NOTE3.got, setroom = NOTE3.setroom("dawn");
  const lookOf = id => (EP31.suspects.find(q => q.id === id) || {}).look, W = EP31.looks, flat = { r: 0, seg: 1 }, WHITE = "=#fbfaf5", { shore, mole, tin, TIN, REDBAND, WHITEW, PODC } = CG3.harbour, WU30 = CG3.wu30, asked = id => typeof C31T !== "undefined" && !!C31T && C31T.has(id);
  // 人物：阿駿穿淺色的外套；阿帽跟第 23 集一樣；小瑩是白色的羽絨外套；攻堅組深灰色、海巡深藍色；老船長的雨衣換成橘色（向日葵黃留給陳葵）
  const dress = (L, d3) => { if (L) L.d3 = { ...(L.d3 || {}), ...d3 }; };
  LOOK3.tailor(EP31, { cai: "open", hat: "zip", hatC: "zip", jun: "zip", junC: "zip", fang: "zip", fangC: "zip", yao: "zip", gao: "zip", rong: "zip" });
  [lookOf("jun"), W.junC].forEach(L => dress(L, { coat: "=#b3c1cc", top: "=#e9e4da" })); dress(W.ying, { ...STAGE3.YING30, pack: null }); dress(lookOf("cai"), { coat: "=#c8a870" }); dress(lookOf("yao"), { top: "=#3a414c", coat: "=#343b46", bottom: "=#2a3039", capColor: "=#2b313b", vest: "=#23282f", vestTrim: "=#59626e" }); dress(lookOf("rong"), { coat: "=#e0733a", top: "=#e8e4d0", hat3: "", shoes: "=#3a4a5a" }); [lookOf("fang"), W.fangC].forEach(L => dress(L, { coat: "=#2b3c63", bottom: "=#2b3044", vest: "=#f0803a", vestTrim: "=#ffd9a8" }));
  const L2 = (g, x0, y0, x1, y1, w, c) => L(g, [[x0, y0], [x1, y1]], c, w);

  /* =========================================================
     刑事大隊三樓・指揮所（第 30 集同一間）：白板上劃掉的四個地方、窗戶上貼著一張漁港的放大圖（多了一根藍色的圖釘）、
     錄音座上一排標籤（第五張是空白的）、長桌上並排的兩個證物袋和一張空白的簽出單、台電剛傳來的紀錄
     ========================================================= */
  const COURT31 = o => cast(o, "zhou") && cast(o, "kui") && cast(o, "qian");
  const SEATS31 = { kui: { x: 59, z: 62, head: 38 }, qian: { x: 84, z: 14, head: 18 }, zhou: { x: 140, z: 13, head: -10 }, wu: { x: 198, z: 14, head: -22, mood: "worried" }, _you: { x: 240, z: 63, head: -44 } };
  const pin31 = (k, w, h, [x, y], c) => k.at((x - .5) * w, (1 - y) * h, 0, 0, () => { k.use("plain"); k.rod([0, 0, .2], [.6, 1.3, 3], .22, "#dfe5ea"); k.ball(.8, 1.7, 3.8, 1.5, 1.5, 1.5, "=" + c, { a: 14, b: 10 }); });
  room("police", "post", (k, ph) => {
    const FEW = COURT31(k.o), C = !!k.o.clip, L = WU30.post(k, { phase: 2, evid: false, pin: true, table: 0, few: FEW, board: ART2D.board31, tide: ART2D.oldpier31, more: () => {
      // 窗戶上貼的放大圖：黃色的圖釘在舊漁會倉庫（打了叉）、藍色的在 3 號碼頭；一條紅線連到大地圖上圈起來的地方
      k.at(170, 23, 3.4, 0, () => { k.use("paper"); k.pic(0, 0, 0, 44, 35, ART2D.harbor31, { k: 14 }); [[-20, 33.2, -40], [20, 33.6, 38], [-20, .4, 36], [20, .6, -40]].forEach(([x, y, r]) => k.tilt(x, y, .3, 0, 0, r, () => k.box(0, 0, 0, 5, 1.8, .16, "=#f2e6b8", { r: 0, seg: 1 }))); pin31(k, 44, 35, ART2D.HB31.house, "#ffc62e"); pin31(k, 44, 35, ART2D.HB31.pier3, "#2f6fd8"); }); k.use("fabric"); k.tube([[121.6, 27.4, 2.4], [134, 32, 3], [147, 38, 4]], .3, "=#d8332a", { n: 16 });
      // 錄音座、耳機、一排標籤（第五張空白）和一支筆
      k.at(86, 17, 33, 180, () => F.laptop(k, { c: "#4a5468" })); k.at(82, 17, 45, 0, () => { F.linedeck(k, { wave: k.o.wave ? (t, o) => o.wave || 0 : undefined }); k.pic(0, .7, 6.7, 21.6, 3.7, ART2D.tags31, { cut: 1, k: 26 }); }); k.at(99, 17, 49, 38, () => F.pen(k, { c: "#2b3444" })); k.use("plain"); k.tube([[62, 17.6, 40], [58, 17, 36], [57, 8, 34], [57, .6, 30], [59, .5, 14], [62, .5, 3]], .5, "=#39404e", { n: 26 }); k.box(64, 0, 3, 13, 2, 4.4, "#f4f1e6", { r: .7 });
      // 整個晚上的紙杯；兩個長得一模一樣的證物袋：A、B
      [[116, 46], [121, 41], [110, 39], [126, 47.4], [118, 34]].forEach(([x, z], i) => k.at(x, 17, z, i * 50, () => F.papercup(k, { c: "#ffffff", fill: "#6a4630" }), .95));
      [["A", 144, 5, "#d8433a"], ["B", 164, -4, "#2f6fd8"]].forEach(([t, x, r, c]) => k.at(x, 17, 44, r, () => { F.evidenceBag(k, { item: () => k.at(0, .5, 0, 0, () => F.vialchip(k, {})) }); k.pic(0, .3, 9.4, 5.4, 5.4, cut((g, w, h) => { O(g, w / 2, h / 2, w * .48, c); T(g, t, w / 2, h * .54, h * .74, "#ffffff", { b: 900 }); }), { lay: 1, cut: 1, k: 24 }); }));
      sheet(k, 187, 17.1, 44, -6, 15, 12.4, ART2D.signout31, "#fdf6ee"); k.at(199, 17, 47, 66, () => F.pen(k, { c: "#2b3444" }));
      // 用電紀錄和螢光筆、另一台筆電
      sheet(k, 215, 17.1, 44, 4, 20, 14.6, ART2D.meter31, "#fffef9"); k.at(229, 17.2, 49, 78, () => F.pen(k, { c: "#ffe14a" })); k.at(232, 17, 37, -10, () => F.laptop(k, { c: "#dfe5ea", draw: ART2D.meterpage }), 1.05);
    } });
    k.mark("o31_call", 66, 26, 48); k.mark("o31_bags", 154, 23, 47); k.mark("doc31_power", 216, 20, 45); k.mark("o31_whiteboard", 246, 46, 6); k.mark("o31_map", 154, 50, 6); k.mark("d31_screen", 33, 40, 80); k.mark("d31_doorglass", 20, 36, 5);
    return { ...L, stand: { o31_call: [84, 126], o31_bags: [152, 126], doc31_power: [216, 126], o31_whiteboard: [246, 72], o31_map: [130, 74], d31_screen: [62, 132], d31_doorglass: [30, 84] },
      poses: C ? [] : [{ at: [34, 104], x: 46, z: 47, head: 46 }, { at: [84, 72], x: 84, z: 21 + sitz(k), up: k.v(2, .6), head: 6 }, { at: [190, 72], x: 192, z: 21 + sitz(k), up: k.v(2, .6), head: -12, as: "sitHands" }, { at: [212, 68], x: 224, z: 13, head: -10 }],
      dress: (p, o) => { const s = COURT31(o) && SEATS31[p.id]; if (!s) return null; const { z, mood, ...at } = s; return { ...at, y: 58 + z, ...(mood ? { mood } : {}), talking: p.act === "talk" }; },
      shot: (ppl, o) => COURT31(o) ? { x: 150, y: 58 + 44, w: 256, pitch: 15, up: 23 } : null };
  }, o => (COURT31(o) ? "v" : "") + (o.wave ? "w" : ""));

  /* =========================================================
     倉庫裡面：停用了一年多的冷凍庫。泛黃的庫板牆、三台積灰的冷風機、正中央一張鐵椅，椅子上面吊著一顆新的燈泡；
     地上割下來的膠帶、椅子旁邊一圈圓形的水漬、一路滴到側門的冰、壓過水漬的兩條細線；最裡面是從裡面閂住的大鐵捲門
     片段、重現：o.tub＝魚桶 [x, z, ry]、o.ice 蓋著冰、o.lamp 燈亮著、o.tape 膠帶還在、o.cutt 膠帶割下來了、o.sacks 幾袋碎冰、o.wet 地上的水
     ========================================================= */
  const PANEL = C3("#efe3c4", "#ebe1ca", "#cfc3a2", "#efe0c0"), SLAB = C3("#a9aab0", "#aeafb4", "#8c8d95", "#b4aeae"), SEAMC = "=#b9ac8c";
  // 沿著一條路線畫東西：pts＝[[x, z]…]（房間座標），box＝畫布蓋住哪一塊 [x0, z0, x1, z1]
  const run31 = pts => new K.T.CatmullRomCurve3(pts.map(([x, z]) => new K.T.Vector3(x, 0, z))).getSpacedPoints(60).map(p => [p.x, p.z]);
  const side31 = (pts, d) => pts.map(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * d, z + (b[0] - a[0]) / l * d]; });
  const floor31 = (k, [x0, z0, x1, z1], y, draw, q) => k.pic((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, z1 - z0, cut((g, w, h) => { const S = w / (x1 - x0); g.save(); g.scale(S, S); g.translate(-x0, -z0); g.lineCap = g.lineJoin = "round"; draw(g); g.restore(); }), { lay: 1, cut: 1, k: q || 8 });
  const path31 = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.stroke(); };
  // 鞋印：n＝0 一條一條的、1 一點一點的
  const sole31 = (g, x, z, a, c, n) => { g.save(); g.translate(x, z); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(2.4, 0, 3, 1.6, 0, 0, 7); g.ellipse(-2.8, 0, 1.7, 1.25, 0, 0, 7); g.fill(); g.globalCompositeOperation = "destination-out"; if (n) [[1, .5], [2.6, -.5], [4, .5], [-2.8, 0]].forEach(([u, v]) => { g.beginPath(); g.arc(u, v, .42, 0, 7); g.fill(); }); else [0, 1.5, 3, 4.4].forEach(u => g.fillRect(u, -1.8, .5, 3.6)); g.restore(); };
  const WET31 = [[168, 50], [176, 57], [187, 63], [196, 72], [203, 82], [206, 92]], ROLL31 = [[164, 44], [178, 56], [190, 64], [199, 75], [205, 90]];
  const wet31 = k => {
    floor31(k, [138, 8, 236, 98], .14, g => { const q = K.rng(6), c = "rgba(96,132,160,.42)", blob = (x, z, r, e) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, z, r, r * (e || .8), 0, 0, 7); g.fill(); };
      g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.arc(167, 35, 17, 0, 7); g.stroke(); g.lineWidth = 1.2; g.strokeStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(167, 35, 20.6, 0, 7); g.stroke(); g.beginPath(); g.arc(167, 35, 13.4, 0, 7); g.stroke(); blob(186, 30, 5); blob(150, 48, 4); blob(176, 52, 6);
      run31(WET31).forEach(([x, z], i) => { if (i % 9 < 7) blob(x + (q() - .5) * 3, z + (q() - .5) * 2, 3.4 + q() * 2.6); }); });
    // 壓過水漬的兩條細線：中間乾乾淨淨，兩邊是兩雙不一樣的鞋
    floor31(k, [150, 34, 236, 98], .22, g => { const p = run31(ROLL31).slice(18); [-6.4, 6.4].forEach(d => { path31(g, side31(p, d), "rgba(52,56,68,.85)", 1.1); }); [[-14, 0, 6], [14.6, 1, 10]].forEach(([d, n, s]) => side31(p, d).forEach(([x, z], i, a) => { if ((i + s) % 13 || i + 1 >= a.length) return; const [u, v] = a[i + 1]; sole31(g, x, z, Math.atan2(v - z, u - x) + (i % 2 ? .12 : -.1), "rgba(58,60,72,.62)", n); })); });
    // 還沒有化完的碎冰
    k.use("noline"); const r = K.rng(12); [[176, 27], [171, 20], [184, 38], [158, 51], [183, 60], [193, 69], [201, 78], [178, 51], [207, 86], [189, 58]].forEach(([x, z], i) => { const s = 1.7 + r() * 1.5; k.at(x, 0, z, r() * 90, () => k.box(0, .2, 0, s * 1.2, s, s, i % 3 ? "=#e6f5fd" : "=#cfe9f8", { r: .3, seg: 1, mat: k.toy ? undefined : "sheen" })); });
  };
  room("wh", "cold", (k, ph) => {
    const C = !!k.o.clip, q = K.rng(4);
    k.room({ h: 70, wall: { c: PANEL, pat: "board", base: "#8d8a86", crown: "#d8dce2" }, floor: { kind: "paving", c: SLAB, size: 48, vary: .03 }, gap: [[187, 225]], doorH: 47, doors: { alley: { kind: "none" } } });
    // 庫板的接縫、鉚釘、一道一道往下流的黃漬；「請隨手關門」的舊牌子
    k.use("plain"); for (let x = 24; x < 288; x += 36) if (x < 196 || x > 274){ k.box(x, 3, .1, .9, 64, .6, SEAMC, { r: 0, seg: 1 }); [16, 40, 62].forEach(y => k.ball(x + 2.6, y, .3, .7, .7, .4, "=#cfc6ae", { a: 8, b: 6 })); }
    k.pic(98, 4, .5, 192, 62, cut((g, w, h) => { const r = K.rng(8); for (let i = 0; i < 20; i++){ const x = w * r(), a = .1 + r() * .16, e = g.createLinearGradient(0, 0, 0, h * (.3 + r() * .7)); e.addColorStop(0, `rgba(150,112,52,${a})`); e.addColorStop(1, "rgba(150,112,52,0)"); g.fillStyle = e; g.fillRect(x, 0, w * (.006 + r() * .02), h); } for (let i = 0; i < 7; i++){ const x = w * r(), y = h * (.72 + r() * .2), e = g.createRadialGradient(x, y, 0, x, y, h * .16); e.addColorStop(0, "rgba(96,104,84,.26)"); e.addColorStop(1, "rgba(96,104,84,0)"); g.fillStyle = e; g.fillRect(x - h * .2, y - h * .2, h * .4, h * .4); } }), { cut: 1, air: true, k: 3 });
    k.at(24, 26, 1, -2, () => { k.use("paint"); k.box(0, 0, 0, 30, 14, .8, "=#dfe9ee", { r: .5 }); k.pic(0, .6, .5, 28.6, 12.8, (g, w, h) => { R(g, 0, 0, w, h, "#e9f1f4"); R(g, 0, 0, w, h * .34, "#2f6fa8"); T(g, "漁會冷凍倉庫", w / 2, h * .19, h * .22, "#ffffff", { b: 900 }); T(g, "請隨手關門", w / 2, h * .66, h * .34, "#33405e", { b: 900 }); }, { k: 14 }); });
    // 冷風機、從上面垂下來的管子
    [56, 92, 128].forEach((x, i) => k.at(x, 47, 0, 0, () => F.coolfan31(k, { w: 29, h: 13, d: 12, up: 9, seed: i + 3 }))); k.use("metal"); k.rod([38, 66, 5], [190, 66, 5], 1.3, "=#a9b4bc"); k.rod([188, 66, 5], [188, 0, 3], 1.3, "=#a9b4bc"); [18, 42].forEach(y => k.box(188, y, 2, 5, 1.6, 4, "=#8f9aa4", { r: .3 }));
    // 大鐵捲門：從裡面閂住；風一來就抖
    k.at(235, 0, 1, 0, () => { F.gustshutter(k, { w: 70, h: 47 }); k.at(0, 0, 3, 0, () => F.floorbolt31(k, { w: 64 })); });
    // 正中央的鐵椅、對著它的電暖器、木箱和便當
    const chair = tape => k.at(141, 0, 26, 0, () => F.ironseat31(k, { tape, pin: C ? 0 : 1 }));
    if (!C) chair("cut"); else { const on = k.part(0, 0, 0, () => chair("on")), off = k.part(0, 0, 0, () => chair("cut")); k.tick((t, o) => { on.visible = !o.cutt; off.visible = !!o.cutt; }); }
    k.at(104, 0, 18, 56, () => F.heater(k, { w: 15, h: 17, on: C ? 1 : 0 })); if (!C) k.at(93, 0, 26, 0, () => { k.tilt(0, 1.6, 6, 0, 90, 0, () => F.cordcoil(k, { c: "=#f2f2ee" })); });
    k.at(52, 0, 28, 3, () => { F.crate(k, { n: 1, c: "=#b98a54", empty: 0 }); }); k.at(52, 10, 28, 0, () => F.buttcan31(k, {})); k.at(173, 0, 12, 0, () => F.mealboxes31(k, {}));
    // 靠牆的舊棧板、捲起來的帆布、一疊壓扁的紙箱
    k.at(26, 0, 14, 0, () => F.pallet ? F.pallet(k, { w: 34, d: 20 }) : 0); k.use("fabric"); k.rod([12, 7, 14], [40, 7, 14], 3.6, "=#6f8aa0"); [18, 34].forEach(x => k.ring(x, 7, 14, 3.8, .5, "=#d8cda8", { ry: 90 }));
    // 椅子上面的燈泡：舊燈座、新燈泡
    k.use("plain"); k.rod([141, 90, 22], [141, 59.4, 22], .5, "=#33343c"); k.use("metal"); k.turn(141, 55.4, 22, [[2, 0], [2.4, 1.4], [2.2, 3], [1.2, 4.6], [0, 4.8]], "=#8a7a58", { seg: 18, round: 1 }); k.use("plain"); k.ball(141, 53.4, 22, 2.7, 3.2, 2.7, C ? "=#fff2c4" : "=#fbfaf2", { a: 18, b: 12, mat: C ? "glow" : "gloss" });
    if (C){ k.light(141, 53, 24, { c: "#ffe6b0", k: .74, s: 62, a: .34, dz: 6, on: o => !!o.lamp });
      const T1 = [0, 1].map(ice => rig(k, () => F.fishtub31(k, { cart: 1, ice }), (o, t) => o.tub && !!o.ice === !!ice ? { x: o.tub[0], y: 0, z: o.tub[1], ry: o.tub[2] || 0 } : null)); const w = k.part(0, 0, 0, () => wet31(k), { cast: false }), b = k.part(0, 0, 0, () => { k.at(104, 0, 46, 0, () => F.tapebits31(k, {})); }, { cast: false }), s = k.part(0, 0, 0, () => { [[196, 24, 8], [210, 20, -12], [203, 32, 30]].forEach(([x, z, r]) => k.at(x, 0, z, r, () => F.icesack(k, {}))); }); k.tick((t, o) => { w.visible = !!o.wet; b.visible = !!o.cutt; s.visible = !!o.sacks; });
    } else { wet31(k); k.at(106, 0, 46, 0, () => F.tapebits31(k, {}));
      // 鑑識的燈、號碼牌、蓋著布的勘查箱
      k.at(18, 0, 60, 40, () => F.sitelamp31(k, { h: 48 })); k.light(26, 42, 52, { c: "#fff2d4", k: .8, s: 54, a: .3 }); k.at(274, 0, 64, -40, () => F.sitelamp31(k, { h: 48 })); k.light(262, 42, 54, { c: "#fff2d4", k: .62, s: 54, a: .28 });
      [[122, 34, 1, 10], [90, 50, 2, -8], [190, 26, 3, 14], [226, 72, 4, -16]].forEach(([x, z, n, r]) => k.at(x, 0, z, r, () => F.marker(k, { n }))); k.at(250, 0, 60, -20, () => F.toolbox(k, { c: "#5f7a98" })); }
    // 側門（從裡面看）：右邊的門框裂了、門檻的鋁條往下彎
    k.near(() => { if (!C) k.at(224, 0, k.d + 1, 180, () => F.splitjamb31(k, { h: 24, s: 1 })); }); k.use("metal"); if (!C){ k.tilt(197.6, .3, k.d - 1, 0, 0, -3.4, () => k.box(0, 0, 0, 17, .7, 4, "=#dfe6ec", { r: .2, seg: 1 })); k.tilt(214.4, .3, k.d - 1, 0, 0, 3.4, () => k.box(0, 0, 0, 17, .7, 4, "=#dfe6ec", { r: .2, seg: 1 })); } else k.box(206, .1, k.d - 1, 34, .8, 4, "=#dfe6ec", { r: .2, seg: 1 });
    k.mark("o31_chair", 139, 37, 20); k.mark("o31_pin", 148, 16, 26); k.mark("o31_tape", 106, 4, 47); k.mark("o31_water", 172, 4, 42); k.mark("o31_wheel", 203, 4, 74); k.mark("o31_heater", 103, 23, 18); k.mark("o31_butts", 52, 25, 28); k.mark("o31_box", 176, 9, 13); k.mark("o31_shutterin", 236, 26, 8); k.mark("d31_fans", 92, 53, 14); k.mark("d31_bulb", 141, 59, 24);
    return { night: () => true, nightL: C ? { key: "#ffe2b4", k: .5, sky: "#c8c4dc", land: "#7a6e78", h: .6, env: .42 } : { key: "#fff0d6", k: .72, sky: "#dcdcea", land: "#88808a", h: .74, env: .5 }, view: 256, poses: C ? [] : [{ at: [262, 80], x: 268, z: 26, head: -34 }, { at: [194, 104], x: 214, z: 41, head: -84, turn: 20 }],
      stand: { o31_chair: [136, 108], o31_pin: [156, 104], o31_box: [180, 88], o31_butts: [56, 108], o31_heater: [88, 100], o31_shutterin: [236, 76] } };
  }, o => (o.clip ? "c" : ""));

  /* =========================================================
     後巷（第 30 集同一條）：側門撞開了，門框裂了一邊，扣著的鎖頭連著門扣掉在地上；
     兩條細輪痕從側門一路到巷口，巷口四個比較深的印子（後面兩個特別寬）
     片段：o.tub、o.truck（小貨車停在巷口）、o.wet 地上的水和輪痕
     ========================================================= */
  const LINE31 = [[208, 2], [205, 16], [188, 34], [160, 45], [126, 50], [92, 51]];
  // 車胎壓出來的深印子：一格一格的胎紋；w＝多寬（後輪是雙胎，特別寬）
  const press31 = (g, x, z, l, w) => { RR(g, x - l / 2, z - w / 2, l, w, 1.6, "rgba(40,36,42,.78)"); g.fillStyle = "rgba(188,182,186,.34)"; for (let i = 1; i < l / 2.4; i++) g.fillRect(x - l / 2 + i * 2.4, z - w / 2 + .5, .8, w - 1); if (w > 7) g.fillRect(x - l / 2, z - .5, l, 1); g.strokeStyle = "rgba(208,202,204,.42)"; g.lineWidth = .7; g.strokeRect(x - l / 2, z - w / 2, l, w); };
  const lines31 = k => floor31(k, [80, 0, 222, 66], .24, g => { const p = run31(LINE31); [-6.4, 6.4].forEach(d => { path31(g, side31(p, d), "rgba(214,208,208,.34)", 2.2); path31(g, side31(p, d), "rgba(38,35,42,.9)", 1.1); }); }, 7);
  const drip31 = k => { floor31(k, [80, 0, 222, 66], .16, g => { const r = K.rng(5); run31(LINE31).forEach(([x, z], i) => { if (i % 7 < 5){ g.fillStyle = "rgba(44,52,72,.5)"; g.beginPath(); g.ellipse(x + (r() - .5) * 4, z + (r() - .5) * 3, 3 + r() * 3.4, 2 + r() * 2, 0, 0, 7); g.fill(); } }); }); k.use("noline"); const r = K.rng(3); run31(LINE31).forEach(([x, z], i) => { if (i % 8 === 3) k.at(x + r() * 4, 0, z + (r() - .5) * 8, r() * 90, () => k.box(0, .2, 0, 2.2, 1.6, 1.9, "=#dff1fb", { r: .3, seg: 1, mat: k.toy ? undefined : "sheen" })); }); };
  room("wh", "alley", (k, ph) => {
    const C = !!k.o.clip, L = WU30.alley(k, { bag: 0, track: 0, meter: 0, cut: 0, ...(C ? {} : { door: () => {
      // 裡面透出鑑識的燈；鐵門歪在門裡面，右邊的門框裂了
      k.use("plain"); k.box(209, 0, -16, 34, 50, 1, "=#f0dcae", { r: 0, seg: 1, mat: "glow" }); [194, 224].forEach(x => k.box(x, 0, -8, 2, 50, 16, "=#b7ab92", { r: 0, seg: 1 })); k.box(209, -.2, -8, 30, .3, 16, "=#a9a6a4", { r: 0, seg: 1 }); k.tilt(197.6, 0, -2, 72, 0, -3, () => k.at(13, 0, 0, 0, () => F.irondoor30(k, { w: 25, h: 44 }))); k.at(222.4, 0, .6, 0, () => F.splitjamb31(k, { h: 46, s: 1 })); k.use("metal"); k.box(195.4, 0, .6, 2.6, 47, 3.6, "=#8a5a44", { r: .4 }); k.box(209, 46, .6, 30, 2.8, 3.6, "=#8a5a44", { r: .4 }); k.light(209, 24, 6, { c: "#ffe9bc", k: .4, s: 40, a: .26 }); k.doors.push({ to: "cold", g: k.part(209, 0, -15, () => {}), open: 0 });
    } }), more: () => {
      if (C){ const f = k.part(0, 0, 0, () => { drip31(k); lines31(k); }, { cast: false }); k.tick((t, o) => { f.visible = !!o.wet; }); rig(k, () => F.fishtub31(k, { cart: 1, ice: 1 }), o => o.tub ? { x: o.tub[0], y: 0, z: o.tub[1], ry: o.tub[2] || 0 } : null); rig(k, () => F.coldvan31(k, { W: 30, rear: () => 100, tub: 0, cab: 1 }), o => o.truck ? { x: o.truck[0], y: 0, z: o.truck[1], ry: o.truck[2] ?? 180 } : null); return; }
      drip31(k); lines31(k); floor31(k, [-6, 30, 82, 72], .2, g => { [[14, 38.4, 14, 5.4], [14, 62.6, 14, 5.4], [64, 38.4, 16, 9.4], [64, 62.6, 16, 9.4]].forEach(a => press31(g, ...a)); path31(g, [[24, 38.4], [54, 38.4]], "rgba(46,42,50,.3)", 4.4); path31(g, [[24, 62.6], [54, 62.6]], "rgba(46,42,50,.3)", 4.4); }, 8);
      k.at(231, .3, 11, 22, () => F.hasplock31(k, {})); [[178, 44, 5, 8], [84, 62, 6, -14], [240, 14, 7, 10]].forEach(([x, z, n, r]) => k.at(x, 0, z, r, () => F.marker(k, { n }), .9));
    } });
    if (!C) NOTE3.handlamp(k, { at: [60, 48], k: .62 }); k.mark("o31_sidedoor", 223, 34, 5); k.mark("o31_alleytracks", 112, 3, 50); k.mark("d31_fan", 31, 32, 6);
    return { ...L, stand: { o31_sidedoor: [226, 86], o31_alleytracks: [106, 122], d31_fan: [34, 90] } };
  }, o => (o.clip ? "c" : ""));
})();
