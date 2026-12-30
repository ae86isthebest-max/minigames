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
  const { R, RR, T, O, L, P, V: grad } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { C3, sheet, cut, sitz, cast, opened, around, rig } = NOTE3, room = NOTE3.room("dawn"), got = NOTE3.got;
  const lookOf = id => (EP31.suspects.find(q => q.id === id) || {}).look, W = EP31.looks, flat = { r: 0, seg: 1 }, { shore, mole, tin, TIN, REDBAND, WHITEW, PODC } = CG3.harbour, WU30 = CG3.wu30;
  // 人物：阿駿穿淺色的外套；阿帽跟第 23 集一樣；小瑩是白色的羽絨外套；攻堅組深灰色、海巡深藍色；老船長的雨衣換成橘色（向日葵黃留給陳葵）
  const dress = (L, d3) => { if (L) L.d3 = { ...(L.d3 || {}), ...d3 }; };
  LOOK3.tailor(EP31, { cai: "open", hat: "zip", hatC: "zip", jun: "zip", junC: "zip", fang: "zip", fangC: "zip", yao: "zip", gao: "zip", rong: "zip" });
  [lookOf("jun"), W.junC].forEach(L => dress(L, { coat: "=#b3c1cc", top: "=#e9e4da" })); dress(W.ying, { ...STAGE3.YING30, pack: null }); dress(lookOf("cai"), { coat: "=#c8a870" }); dress(lookOf("yao"), { top: "=#3a414c", coat: "=#343b46", bottom: "=#2a3039", capColor: "=#2b313b", vest: "=#23282f", vestTrim: "=#59626e" }); dress(lookOf("rong"), { coat: "=#e0733a", top: "=#e8e4d0", hat3: "", shoes: "=#3a4a5a" }); [lookOf("fang"), W.fangC].forEach(L => dress(L, { coat: "=#2b3c63", bottom: "=#2b3044", vest: "=#f0803a", vestTrim: "=#ffd9a8" }));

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
    k.mark("o31_call", 66, 26, 48); k.mark("o31_bags", 154, 23, 47); k.mark("doc31_power", 216, 20, 45); k.mark("o31_whiteboard", 246, 46, 6); k.mark("o31_map", 78, 47, 5); k.mark("d31_screen", 33, 40, 80); k.mark("d31_doorglass", 20, 36, 5);
    return { ...L, stand: { o31_call: [84, 126], o31_bags: [152, 126], doc31_power: [216, 126], o31_whiteboard: [246, 72], o31_map: [57, 80], d31_screen: [62, 132], d31_doorglass: [30, 84] },
      poses: C ? [] : [{ at: [34, 104], x: 46, z: 47, head: 46 }, { at: [84, 72], x: 84, z: 21 + sitz(k), up: k.v(2, .6), head: 6 }, { at: [190, 72], x: 192, z: 21 + sitz(k), up: k.v(2, .6), head: -12, as: "sitHands" }, { at: [212, 68], x: 224, z: 13, head: -10 }],
      dress: (p, o) => { const s = COURT31(o) && SEATS31[p.id]; if (!s) return null; const { z, mood, ...at } = s; return { ...at, y: 58 + z, ...(mood ? { mood } : {}), talking: p.act === "talk" }; },
      shot: (ppl, o) => COURT31(o) ? { x: 150, y: 58 + 44, w: 256, pitch: 15, up: 23 } : null };
  }, o => (COURT31(o) ? "v" : "") + (o.wave ? "w" : ""));

  /* =========================================================
     倉庫裡面：停用了一年多的冷凍庫。泛黃的庫板牆、三台積灰的冷風機、正中央一張鐵椅，椅子上面吊著一顆新的燈泡；
     地上割下來的膠帶、椅子旁邊一圈圓形的水漬、一路滴到側門的冰、壓過水漬的兩條細線；最裡面是從裡面閂住的大鐵捲門
     片段、重現：o.tub＝魚桶 [x, z, ry]、o.ice 蓋著冰、o.lamp 燈亮著、o.tape 膠帶還在、o.cutt 膠帶割下來了、o.sacks 幾袋碎冰、o.wet 地上的水
     ========================================================= */
  const PANEL = { ...C3("#efe3c4", "#ebe1ca", "#cfc3a2", "#efe0c0"), block: "=#e8deca" }, SLAB = C3("#a9aab0", "#aeafb4", "#8c8d95", "#b4aeae"), SEAMC = "=#b9ac8c";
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
  // 重現：髮夾從手裡塞進椅墊後面的縫（o.pin 0～1），最後亮一下（o.pinglint）
  const hidepin31 = k => { const PX = 141 + 3.6, PY = 12.6, PZ = 26 - 5.2, h = k.part(0, 0, 0, () => k.tilt(0, 0, 0, 152, 10, 8, () => { const W = "=#f4f8fc", E = "=#4a5468"; k.use("plain"); k.box(0, -4.4, 0, 1.5, 6, .8, "=#dbe4ee", { r: .3, seg: 1 }); k.ball(0, 2, 0, 2, 1.75, .9, W, { a: 18, b: 12 }); [-1, 1].forEach(s => { k.plate(s * 1.15, 3, -.3, [[-.85, 0], [.85, 0], [s * .35, 1.7]], .6, W, { bev: 0 }); k.tilt(s * .86, 2.3, .86, 0, 0, s * -16, () => k.box(0, 0, 0, .8, .22, .16, E, { r: 0, seg: 1 })); }); k.ball(0, 1.25, .84, .52, .62, .2, "=#c8505a", { a: 10, b: 7 }); }), { cast: false }), g = k.part(PX + 3.6, PY + 7.6, PZ - 2.4, () => k.tilt(0, 0, 0, 118, 0, 0, () => { k.use("noline"); k.plate(0, 0, 0, [[0, 5], [.55, .55], [5, 0], [.55, -.55], [0, -5], [-.55, -.55], [-5, 0], [-.55, .55]], .2, "=#ffffff", { bev: 0, mat: "glow" }); }), { cast: false }); k.tick((t, o) => { const u = o.pin || 0, v = o.pinglint || 0; h.visible = u > 0; h.scale.setScalar(1.15); h.position.set(PX + 1, PY + 3.6 + (1 - u) * 5, PZ - .4 - (1 - u) * 2.4); g.visible = v > .02; g.scale.setScalar(Math.max(.02, v * .72)); }); };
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
    if (!C) chair("cut"); else { const on = k.part(0, 0, 0, () => chair("on")), off = k.part(0, 0, 0, () => chair("cut")); k.tick((t, o) => { on.visible = !o.cutt; off.visible = !!o.cutt; }); hidepin31(k); }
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
    k.mark("o31_chair", 139, 37, 20); k.mark("o31_pin", 142, 17, 31); k.mark("o31_tape", 106, 4, 47); k.mark("o31_water", 149, 4, 50); k.mark("o31_wheel", 203, 4, 74); k.mark("o31_heater", 103, 23, 18); k.mark("o31_butts", 52, 25, 28); k.mark("o31_box", 176, 9, 13); k.mark("o31_shutterin", 236, 26, 8); k.mark("d31_fans", 92, 53, 14); k.mark("d31_bulb", 141, 59, 24);
    return { night: () => true, nightL: C ? { key: "#ffe2b4", k: .5, sky: "#c8c4dc", land: "#7a6e78", h: .6, env: .42 } : { key: "#fff0d6", k: .72, sky: "#dcdcea", land: "#88808a", h: .74, env: .5 }, view: 256, poses: C ? [] : [{ at: [262, 80], x: 268, z: 26, head: -34, as: "idle" }, { at: [194, 104], x: 214, z: 41, head: -84, turn: 20 }],
      stand: { o31_chair: [136, 108], o31_pin: [156, 104], o31_box: [180, 88], o31_butts: [56, 108], o31_heater: [88, 100], o31_shutterin: [236, 76] }, hold: q => q.id === "yao" && "stand+aim@torch" };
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

  /* =========================================================
     阿珠冰店：打烊以後。鍋子蓋著、櫃台收乾淨了，只剩阿珠的手機；冷凍庫外面兩排空的、門上一張盤點表；
     兩台機器中間的牆上一張「大魚桶（橘）」的紙條、地上一圈比臉盆大的水漬；櫃台後面三個掛鉤，只剩機車的鑰匙
     ========================================================= */
  // 三個掛鉤：機車（綁著小冰棒）、貨車（空的）、貨車（備）（空的，標籤積了一層灰）
  const hooks31 = k => k.at(133, 29, 0, 0, () => { k.use("wood"); k.box(0, 7, .8, 34, 5.4, 1.6, "=#b9824e", { r: .8 }); [-11, 0, 11].forEach((x, i) => { k.use("metal"); k.tube([[x, 9.4, 1.6], [x, 8.8, 3], [x, 8, 3.2], [x, 7.8, 2.4]], .36, "steel", { n: 10, seg: 6 }); k.use("paper"); k.box(x, -4.6, .5, 10.4, 4.6, .4, i === 2 ? "=#cbbd96" : "=#fff2c0", { r: .2, seg: 1 }); k.pic(x, -4.4, .76, 10, 4.2, (g, w, h) => { R(g, 0, 0, w, h, i === 2 ? "#cdbf9a" : "#fff2c0"); T(g, ["機車", "貨車", "貨車（備）"][i], w / 2, h * .54, h * (i === 2 ? .46 : .66), i === 2 ? "#6d614a" : "#3a3226", { b: 900 }); if (i === 2){ const r = K.rng(6); for (let j = 0; j < 40; j++) O(g, r() * w, r() * h, h * .03, "rgba(120,104,72,.5)"); } }, { k: 30 }); if (i) return; k.use("metal"); k.ring(x, 6.8, 2.9, 1.5, .3, "steel", { a: 16, b: 6 }); [-.8, .7].forEach((a, j) => k.box(x + a, 1.2 - j * .5, 2.7 + j * .3, 1, 4.6, .4, j ? "=#d9b25a" : "=#c9d2d8", { r: .2, seg: 1 })); k.use("plain"); k.box(x - 2.8, .4, 3.3, 3, 4.6, 1.3, "=#ff8fb0", { r: 1.1 }); k.box(x - 2.8, -1.4, 3.3, .8, 2.2, .5, "=#e8c898", { r: .2, seg: 1 }); }); });
  room("ice", "shop", (k, ph) => {
    const gps = !!(k.o.gps || got("e31_gps")), C = !!k.o.clip, fr = C ? null : opened(k, "o31_freezer", "look", 230, 106, 2.6), L = CG3.ice30(k, { shut: 1, few: 1, mx: 171, fx: 234, stools: [], hooks: hooks31, open: C ? undefined : t => fr(t) * 100 });
    // 冷凍庫的門上：盤點表；兩台機器中間：紙條、登記表、地上一圈水漬
    k.at(245.4, 19, 26.4, 0, () => { k.use("paper"); k.pic(0, 0, 0, 13.4, 17.6, ART2D.stock31, { k: 22 }); S2.forEach(s => k.box(s * 5.4, 16.6, .2, 3.4, 1.4, .3, "=#7fd0e8", { r: .2, seg: 1 })); }); k.at(201, 35, 1.7, 1.5, () => { k.use("paper"); k.pic(0, 0, 0, 17, 17, ART2D.tubnote31, { k: 22 }); k.box(0, 16, .2, 5, 1.6, .2, "=#f2e6b8", { r: 0, seg: 1 }); }); k.at(201, 15, 2.6, -1, () => { k.use("paper"); k.pic(0, 0, 0, 15, 17.4, ART2D.tublist31, { k: 22 }); k.box(0, 16.6, .2, 4.4, 1.5, .2, "=#f2e6b8", { r: 0, seg: 1 }); });
    floor31(k, [178, 10, 226, 54], .16, g => { g.strokeStyle = "rgba(84,128,160,.5)"; g.lineWidth = 6; g.beginPath(); g.arc(201, 33, 14.4, 0, 7); g.stroke(); g.lineWidth = 1; g.strokeStyle = "rgba(255,255,255,.7)"; [17.6, 11.4].forEach(r => { g.beginPath(); g.arc(201, 33, r, 0, 7); g.stroke(); }); }); k.use("noline"); k.at(222, 0, 41, 24, () => k.box(0, .2, 0, 3, 2.2, 2.4, "=#dff1fb", { r: .4, seg: 1, mat: k.toy ? undefined : "sheen" }));
    // 阿珠的手機：螢幕朝外；一碗涼掉的紅豆湯
    if (gps) k.at(113, 22, 32.6, -4, () => { k.use("plain"); k.box(0, 0, -2.4, 6.6, 1.4, 5, "=#ff9fbd", { r: .5 }); k.tilt(0, .8, 1.2, 0, -26, 0, () => { k.box(0, 0, 0, 10.4, 17.6, 1.2, "=#2a2f3a", { r: 1.4 }); k.pic(0, .9, .66, 9.2, 15.8, ART2D.gps31, { lit: 1, k: 24 }); }); }); if (gps) k.light(113, 33, 40, { k: 0, s: 26, a: .22, c: "#bfe6ff" });
    if (!C) k.at(192, 17, 68, 0, () => F.beansoup31(k, {})); [0, 1, 2].forEach(i => k.at(17, i * 4.4, 60, i * 7, () => F.plasstool(k, { c: "#3f8fd8" })));
    k.mark("o31_freezer", 226, 42, 27); k.mark("o31_tub", 201, 6, 33); k.mark("o31_hooks", 140, 42, 4); k.mark("o31_cards", 34, 40, 4); if (gps) k.mark("doc31_gps", 113, 43, 34); k.mark("d31_table", 192, 26, 68);
    return { ...L, stand: { o31_freezer: [230, 106], o31_tub: [190, 110], o31_hooks: [154, 112], o31_cards: [36, 90], doc31_gps: [114, 112], d31_table: [166, 128] }, poses: C ? [] : [{ at: [56, 98], x: 62, z: 47, head: 14 }] };
  }, o => (o.gps || got("e31_gps") ? "g" : "") + (o.clip ? "c" : ""));

  /* 冰店門口：04:32 以後，小貨車停在路邊，車尾朝著冰店。看車的時候，靠路邊的小門打開；再看一次，看駕駛室 */
  // 抱在懷裡的一袋碎冰
  CLIP3.ITEM.sack31 = { way: "up", c: "", two: [6, 4, 4.4], f(k){ k.at(0, -6.4, .6, 0, () => F.icesack(k, { blob: 0, w: 13, h: 14, d: 9 })); } };
  room("ice", "front", (k, ph) => {
    const C = !!k.o.clip, on = !C && !!(k.o.truck || got("e31_truck")), sd = on ? opened(k, "o31_bed", "look", 168, 142, 2.8) : null, cb = on ? opened(k, "o31_cab", "look", 226, 142, 2.8) : null, L = CG3.icefront30(k, { stall: 13, bike: C ? 0 : undefined });
    if (on){ k.at(196, 0, 43, 0, () => F.coldvan31(k, { W: 30, side: t => sd(t), cab: t => cb(t) * 1.62, win: 0, mess: 1, gps: 1, inn: 1 })); k.light(172, 26, 66, { k: .3, s: 0, c: "#fff0cc" }); k.at(137, 0, 46, 4, () => F.foambox(k, { w: 23, d: 14, h: 10 })); }
    if (on){ k.mark("o31_bed", 170, 27, 61); k.mark("o31_cab", 225, 33, 60); } k.mark("d31_upwin", 24, 57, 3); k.mark("d31_phone", 127, 36, 9);
    return { ...L, stand: { o31_bed: [168, 142], o31_cab: [226, 142], d31_upwin: [54, 82], d31_phone: [126, 100] }, poses: C ? [] : [{ at: [116, 116], x: 112, z: 51, head: 30, as: "idle" }], hold: q => q.id === "jun" && "stand+hold@sack31" };
  }, o => (o.truck || got("e31_truck") ? "t" : "") + (o.clip ? "c" : ""));

  /* =========================================================
     夜裡的港口：一整片深藍色的海、水泥的碼頭（四邊黃黑相間）、跟著浪輕輕晃的船
     ========================================================= */
  const SEAN = "=#10295c", SEAD = "=#5c7aa8", NIGHTL31 = { key: "#c6d4ff", k: .62, sky: "#9db0ee", land: "#525d88", h: .74, env: .44 }, DAWNL31 = SKY3.light("dusk");
  const bob31 = (k, x, y, z, ry, d, f) => { const g = k.part(x, y, z, () => k.at(0, 0, 0, ry, f)); k.tick(t => { g.position.y = Math.sin(t * .9 + d) * .7; g.rotation.z = Math.sin(t * .7 + d) * .007; g.rotation.x = Math.sin(t * .8 + d * 2) * .009; }); return g; };
  const rope31 = (k, a, b, sag) => { k.use("fabric"); k.tube([a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - (sag ?? 5), (a[2] + b[2]) / 2], b], .62, "=#efe0b0", { n: 16 }); };
  const spray31 = (k, x, z, w, h, ry, t, c, o) => k.pic(x, .16, z, w, h, cut((g, a, b) => T(g, t, a / 2, b * .54, b * .94, c, { b: 900 })), { lay: 1, cut: 1, k: 9, rz: ry || 0, ...o });

  /* =========================================================
     3 號碼頭：港口最外面，三面是水。藍色的貨櫃屋亮著燈，門上的鎖卻生鏽了；燈桿上新綁的黑盒子對著最外面那一根繫纜樁
     （粉筆畫的叉、旁邊一個打開的空箱子）；只停著一艘蓋著帆布的夜釣船；對岸幾點燈
     ========================================================= */
  room("pier3", "p3", (k, ph) => {
    const C = !!k.o.clip, on = typeof ARC !== "undefined" && ARC.found && ARC.found("hat_man_seen"), CONC = CG3.harbour.CONC;
    k.outdoor({ h: 50, z0: -240, far: SKY3.far("night", "sea"), fy: -30, fh: 190, out: 200 }); k.sea("night", { x0: -300, x1: 700, z0: -240, z1: 260, y: -14, n: 34, seed: 5, mat: "flat", c: SEAN });
    k.floor({ kind: "tile", mat: "rough", c: CONC, size: 44, vary: .05, x0: -300, x1: 304, z0: 0, z1: 84, slab: 0 }); k.at(2, 0, 84, 0, () => F.quay(k, { w: 604, h: 24, tyres: [] })); k.at(2, 0, 0, 180, () => F.quay(k, { w: 604, h: 24, tyres: [] })); k.at(304, 0, 42, 90, () => F.quay(k, { w: 84, h: 24, tyres: [] }));
    // 地上：碼頭的號碼、以前的停車格、裂縫
    spray31(k, 40, 68, 54, 13, 0, "3 號碼頭", "rgba(255,255,255,.86)"); floor31(k, [96, 40, 300, 82], .14, g => { [140, 170, 200, 230].forEach(x => path31(g, [[x, 62], [x, 80]], "rgba(232,232,224,.7)", 1.6)); [[[128, 48], [142, 54], [150, 52], [168, 60]], [[226, 46], [238, 52], [236, 60], [252, 68]]].forEach(p => path31(g, p, "rgba(70,70,78,.6)", .8)); }, 5);
    // 對岸：魚市後面的那一排碼頭，幾點燈
    k.at(168, -13, -92, 0, () => F.farquay31(k, { w: 190 }));
    // 貨櫃屋；燈桿和黑盒子
    k.at(60, 0, 21, 0, () => F.weighhut31(k, {})); k.light(70, 24, 46, { c: "#ffdf9c", k: .26, s: 40, a: .2 }); k.at(200, 0, 58, 0, () => F.streetLamp(k, { h: 66, arm: 1, light: { k: .74, s: 66, c: "#ffdca4", a: .26 } })); k.at(200, 43, 58, 62, () => F.strapcam31(k, { r: 1.7 }));
    // 一疊空魚箱、倒過來的箱子上放著平板、最外面的繫纜樁
    k.at(178, 0, 24, 4, () => F.fishcrate(k, { n: 3, w: 25, d: 17, h: 8.6, c: "#3f7fd8" })); k.at(150, 0, 14, -8, () => F.fishcrate(k, { n: 1, w: 25, d: 17, h: 8.6, c: "#e8b93a" })); k.at(121, 0, 41, -6, () => { F.fishcrate(k, { n: 1, w: 23, d: 15, h: 9, c: "#3f7fd8" }); k.at(0, 9.6, 1, 0, () => F.tablet(k, { w: 19, h: 12, draw: ART2D.portcam31(on), stand: 1 })); }); k.light(121, 18, 54, { k: 0, s: 26, a: .26, c: "#bfdcff" });
    k.at(289, 0, 60, 0, () => { F.bollard(k, { rope: 0 }); k.pic(0, 12.7, .4, 8, 8, cut((g, w, h) => { g.strokeStyle = "#ffffff"; g.lineWidth = w * .13; g.lineCap = "round"; [[.16, .2, .84, .82], [.82, .16, .2, .84]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(w * a, h * b); g.lineTo(w * c, h * d); g.stroke(); }); }), { lay: 1, cut: 1, k: 24 }); }); k.at(263, 0, 64, -12, () => F.emptybox31(k, {}));
    // 救生圈、風吹來的水漬、停在欄杆上睡覺的海鷗
    k.at(246, 0, 8, 0, () => { k.use("wood"); k.rod([0, 0, 0], [0, 30, 0], 1.2, "=#e8e2d2"); k.at(0, 18, 1.6, 0, () => F.lifebuoy(k, {})); }); [[96, 60, 22, 7], [236, 30, 26, 8]].forEach(([x, z, w, d]) => k.put("puddle", x, z, { w, d, mat: "gloss", c: "=#5a6c92" })); k.put("gull", 112, 6, { y: 3.4, ry: 200 });
    // 順興六號：駕駛艙暗的、甲板蓋著帆布、一排夜釣用的燈；四條纜繩綁得整整齊齊
    const deck = -28 + 27; bob31(k, 186, -28, 107, 0, 0, () => { F.longliner(k, { L: 168, t: "順興六", W: 36, down: 14, prop: 0, suits: 0, hold: 0, body: "=#f1ead8", strip: "=#4f8a78", dim: 1, tyres: [.3, .5, .7] }); k.use("fabric"); const cv = k.c({ toy: "=#4f8fb4", paper: "=#5b93b2", comic: "=#4c90ba", _: "=#3a7296" }); k.sheet(-66, -11, -10, 11, (x, z) => 27 + 7.4 * Math.exp(-((x + 38) ** 2) / 560) * Math.cos(z / 11 * 1.25) + .7 + Math.sin(x * .5) * .25, cv); [-54, -38, -22].forEach(x => k.tube([[x, 27, -11.6], [x, 27.6 + 7.6 * Math.exp(-((x + 38) ** 2) / 560), 0], [x, 27, 11.6]], .5, "=#efe0b0", { n: 14 })); k.use("metal"); [-70, -4].forEach(x => k.rod([x, 27, 0], [x, 52, 0], .9, "=#8f9aa8")); k.rod([-70, 51, 0], [-4, 51, 0], .7, "=#8f9aa8"); for (let i = 0; i < 6; i++){ const x = -62 + i * 10; k.use("metal"); k.rod([x, 51, 0], [x, 48.6, 0], .5, "=#5f6b7a"); k.use("plain"); k.ball(x, 46.2, 0, 1.9, 2.6, 1.9, "=#e9f0f4", { a: 14, b: 10, mat: "gloss" }); } });
    [[112, 80, 116, 92], [128, 80, 134, 91], [246, 80, 238, 91], [262, 80, 262, 96]].forEach(([a, b, c, d]) => rope31(k, [a, 7, b], [c, deck + 4, d], 3)); [120, 254].forEach(x => k.at(x, 0, 79, 0, () => F.bollard(k, { rope: 1 })));
    if (!C) NOTE3.handlamp(k, { at: [60, 60], k: .5 });
    k.mark("o31_cabin", 45, 28, 38); k.mark("o31_cam", 203, 49, 62); k.mark("o31_bollard", 283, 19, 60); k.mark("o31_boat3", 150, 14, 100); k.mark("o31_hatcam", 121, 25, 42); k.mark("d31_far7", 128, 47, 0); k.mark("d31_crates", 178, 31, 27);
    return { night: () => true, nightL: NIGHTL31, view: 262, fit: 142, edge: k.d + 26, block: [[-30, 78, 420, 200], [299, -20, 420, 200]], stand: { o31_cabin: [52, 96], o31_cam: [216, 112], o31_bollard: [280, 86], o31_boat3: [158, 116], o31_hatcam: [136, 104], d31_far7: [122, 58] }, poses: C ? [] : [{ at: [100, 94], x: 98, z: 53, head: 58 }] };
  }, o => (typeof ARC !== "undefined" && ARC.found && ARC.found("hat_man_seen") ? "h" : "") + (o.clip ? "c" : ""));

  /* =========================================================
     7 號碼頭：魚市後面。入口一間白色的安檢所（窗口攤著出港登記簿）、燈桿上的攝影機；魚市的鐵皮牆、加冰的滑槽；
     靠岸的是海順 3 號（冰艙蓋上一顆新鎖、駕駛艙的窗簾縫裡有紅光）和滿福 12 號（燈全開、冰艙掀開），外面一排兩艘冰艙壓著磚頭
     o：dawn 天快亮了、amb 救護車、raid 海巡上船、open 冰艙打開了、lock:false 還沒上鎖、clean 還沒有那些痕跡（片段、重現）
        動的東西（片段）：truck [x, z, ry]／rear 車尾的門 0～1／tub [x, y, z] 抬著的桶子／hatch 艙蓋 0～1／locked／glow 紅光／splash [x, z, k]／pb 巡防艇的 x／blink
     ========================================================= */
  const HX = 168, HZ = 77, HY = -33, DK31 = HY + 27, HATCH31 = [135, HZ], PLANK31 = 129, BRICKB = [[58, 0, "新海昌 3", "=#4f8fd0", "=#2f5fa8"], [244, 1.4, "順利 8", "=#5fb08e", "=#2f7a5c"]];
  const TEAL31 = { toy: "=#2fb0a6", paper: "=#48a59c", comic: "=#2fa8a0", _: "=#24857f" }, CREAM31 = "=#f6ecd2";
  // 安檢所：白牆、藍色的屋頂和牌子、亮著燈的窗口、門
  const check31 = k => {
    const white = { h: 54, c: C3("#f3efe2", "#f2eee3", "#ddd8c8", "#f6f0dc"), base: "#8d969e", crown: "#4f86c0", dado: { h: 8, c: "#7f9cc0", kind: "paint" } }; k.wallRun({ a: 16, b: 88, ...white, open: [[62, 80, 0, 42], [24, 56, 17, 38]] }); S2.forEach(e => k.at(e > 0 ? 88 : 16, 0, 0, e > 0 ? 90 : -90, () => k.wallRun(e > 0 ? { a: 0, b: 52, ...white } : { a: -52, b: 0, ...white }))); k.use("paint"); k.box(52, 53.4, -22, 82, 3.6, 58, "=#3f74ac", { r: 1 });
    k.doorway(62, 80, 42, { kind: "metal", c: "#9aa8b8", frame: "#4f7096", beyond: "#cfd8e0", deep: 6 }); k.window3({ x: 40, y: 17, w: 32, h: 21, view: (g, w, h) => { grad(g, 0, 0, w, h, ["#fff1c4", "#f3d79a"]); R(g, w * .08, h * .16, w * .3, h * .3, "#ffffff"); T(g, "出港報備", w * .23, h * .31, h * .13, "#c8302a", { b: 900 }); R(g, w * .5, h * .12, w * .42, h * .36, "#8fb4cc"); [.6, .74, .86].forEach(x => R(g, w * x, h * .12, w * .012, h * .36, "#f4f4ee")); R(g, 0, h * .78, w, h * .22, "#b98a54"); R(g, w * .62, h * .56, w * .2, h * .22, "#4a5468"); }, frame: "#ffffff", nx: 2, deep: 4, glass: 0 });
    k.use("wood"); k.box(40, 14.6, 4.4, 38, 1.9, 10, "=#d9b98a", { r: .5 }); S2.forEach(s => k.box(40 + s * 15, 9.6, 3, 1.8, 5.4, 5, "=#c4a070", { r: .4 })); k.at(38, 0, 7, 0, () => { k.tilt(0, 16.8, 2, -3, -50, 0, () => { k.use("plain"); k.box(0, -.4, -.7, 25.4, 14.8, 1, "=#3a5a7a", { r: .4, seg: 1 }); k.pic(0, 0, 0, 24.6, 13.8, ART2D.depart31, { k: 20 }); k.rod([13.6, 1, .6], [15.4, 10, .6], .5, "=#2b3444"); }); });
    k.at(39, 43, 7.6, 0, () => { k.use("plain"); k.box(0, 0, 0, 58, 11, 1.6, "=#3f74ac", { r: .7, seg: 1 }); k.pic(0, .7, .9, 56, 9.6, LINES("#3f74ac", [["南澳安檢所", 1, "#ffffff"]]), { k: 14 }); }); k.use("metal"); S2.forEach(s => k.box(39 + s * 22, 46, 3, 1.2, 1.4, 8, "steel", { r: .2, seg: 1 }));
  };
  const pier31 = (k, q) => {
    const { dawn, C, X1 = 640 } = q, W2 = X1 + 340, mx = (X1 - 340) / 2;
    if (q.wide) around(k, dawn ? "dusk" : "night", "harbor", 200, -70, 480); else k.outdoor({ h: 50, z0: -74, far: (g, w, h) => { SKY3.far(dawn ? "dusk" : "night", "harbor")(g, w, h); if (dawn) return; const e = g.createLinearGradient(0, h * .42, 0, h * .7); e.addColorStop(0, "rgba(150,160,220,0)"); e.addColorStop(.7, "rgba(178,178,226,.3)"); e.addColorStop(1, "rgba(255,206,178,.42)"); g.fillStyle = e; g.fillRect(0, h * .42, w, h * .28); }, fy: -72, fh: 190, out: 240 });
    k.sea(dawn ? "dusk" : "night", { x0: -340 - (q.wide ? 460 : 0), x1: X1 + (q.wide ? 460 : 0), z0: 57, z1: q.wide ? 420 : 250, y: -14, n: 30, seed: 6, ...(dawn ? { c: SEAD } : { mat: "flat", c: SEAN }) });
    k.floor({ kind: "tile", mat: "rough", c: CG3.harbour.CONC, size: 44, vary: .05, x0: -340, x1: X1, z0: -72, z1: 56, slab: 0 }); k.at(mx, 0, 56, 0, () => F.quay(k, { w: W2, h: 24, tyres: [] }));
    // 魚市的鐵皮牆、紅色的橫帶、拉下來的後門、加冰的滑槽
    k.wallRun({ a: 88, b: X1, ...tin(k, TIN, 52) }); REDBAND(k, 224, 41, 270, "南澳區漁會　魚貨拍賣場"); if (X1 > 380) REDBAND(k, (360 + X1) / 2, 41, X1 - 360, ""); k.at(175, 0, 1.2, 0, () => F.shutter(k, { w: 50, h: 31, down: 1, c: "#a9b4bc" })); k.at(244, 0, 0, 0, () => F.icechute31(k, { l: 24, y: 32 }));
    check31(k);
    // 入口的燈桿：攝影機對著整個碼頭
    k.at(5, 0, 6, 0, () => { F.streetLamp(k, { h: 68, arm: 1, light: dawn ? { k: 0, s: 40, a: .2 } : { k: .4, s: 46, c: "#ffdca4", a: .24 } }); k.use("metal"); k.box(3.4, 43.4, 0, 7, 1.4, 1.6, "steel", { r: .3, seg: 1 }); k.at(7.4, 43, 1.4, 0, () => F.cam(k, { turn: 62 })); }); k.light(40, 28, 16, { c: "#ffe4a4", k: dawn ? .14 : .34, s: 0 });
    // 牆邊一疊魚箱、要搬上滿福 12 號的保麗龍箱
    k.at(214, 0, 11, 0, () => F.boatcrates(k, { list: [[["滿福 12", "b"], ["順利 8", "w"], ["滿福 12", "b"]]], w: 24, h: 8.6, d: 15 })); [[290, 20, 0, 3], [312, 21, 0, -4], [291, 20, 10, -2]].forEach(([x, z, y, r]) => k.at(x, y, z, r, () => F.foambox(k, { w: 20, d: 14, h: 10, t: "滿福", held: y ? 1 : 0 }))); spray31(k, 60, 42, 58, 13, 0, "7 號碼頭", "rgba(255,255,255,.86)");
    // 纜繩：海順 3 號只剩船頭、船尾各一條
    [94, 242, 300].forEach((x, i) => k.at(x, 0, 51, 0, () => F.bollard(k, { rope: 1 }))); if (!q.off){ rope31(k, [94, 7, 51], [100, DK31 + 8, 66], 1); rope31(k, [242, 7, 51], [230, DK31 + 11, 70], 1); } rope31(k, [300, 7, 51], [292, 4, 64], 1); rope31(k, [300, 7, 51], [318, 4, 63], 1);
    // 海順 3 號
    bob31(k, HX, HY, HZ, 0, 0, () => { F.longliner(k, { L: 150, t: "海順 3", W: 36, down: 14, prop: 0, suits: 0, hold: 0, body: TEAL31, strip: CREAM31, tc: "#ffffff", tyres: [.3, .5, .7], dim: 1, curt: C ? (t, o) => o.glow ? 1 : 2 : dawn ? 2 : 1 });
      k.at(HATCH31[0] - HX, 27, 0, 0, () => F.deckhatch31(k, { w: 28, d: 21, kind: "lock", lock: C ? (t, o) => !!o.locked : q.lock === false ? 0 : 1, open: C ? (t, o) => o.hatch || 0 : q.open ? 1 : 0, ice: 1 }));
      // 船尾的排水孔在出水：機器開著
      if (!q.still) k.tick((g => (t, o) => { g.scale.y = .92 + Math.sin(t * 9) * .08; g.visible = !C || !!o.engine; })(k.part(-73, 14, 12, () => { k.use("plain"); k.tube([[0, 0, 5], [-2, -1.4, 8], [-3, -6, 10], [-3.2, -13, 10.6]], .9, "=#cfe6f4", { n: 14, r1: 1.2 }); }))); });
    // 滿福 12 號：燈全開、艙蓋掀在一邊
    bob31(k, 344, -28, 82, 0, 1.6, () => { F.longliner(k, { t: "滿福 12", W: 42, down: 14, prop: 0, suits: 0, hold: 0, lit: () => !dawn && !C || !!q.on, tyres: [.3, .5, .7] }); k.at(-42, 27, 0, 0, () => F.deckhatch31(k, { w: 32, d: 24, h: 6, kind: "plain", open: 1, ice: 1 })); k.at(-70, 27, -7, 8, () => F.foambox(k, { w: 20, d: 14, h: 10, t: "滿福" })); }); if (!dawn && !C) k.light(306, 27, 80, { c: "#fff0c8", k: .72, s: 54, a: .28 });
    // 外面一排：兩艘的艙蓋上只壓著一塊磚頭
    if (q.outer !== 0) BRICKB.forEach(([x, d, t, body, strip]) => bob31(k, x, -31, 127, d ? 180 : 0, d + 2, () => { F.longliner(k, { L: 160, t, W: 36, down: 15, prop: 0, suits: 0, hold: 0, body, strip, dim: 1, tyres: [.3, .5, .7] }); k.at(-36, 27, 0, 0, () => F.deckhatch31(k, { w: 28, d: 20, kind: "brick", ice: 0 })); }));
    // 跳板
    k.tilt(PLANK31, .2, 38, 0, -11, 0, () => F.gangplank31(k, { l: 26, w: 12 })); if (q.more) q.more(k);
    return { night: () => !dawn, ...(dawn ? { dayL: DAWNL31.dayL } : { nightL: NIGHTL31 }), view: 262, fit: 140, edge: k.d + 24, block: [[-40, 54, 420, 200]] };
  };
  // 片段、重現裡會動的東西：小貨車、抬著的桶子、鎖上的那一下反光、濺起來的水花、放在甲板上的電話
  const moving31 = (k, dawn) => {
    rig(k, () => F.coldvan31(k, { W: 30, rear: (t, o) => o.rear || 0, tub: (t, o) => !!o.tubin, rev: (t, o) => !!o.rev, lamp: 1, inn: 1 }), o => o.truck ? { x: o.truck[0], y: 0, z: o.truck[1], ry: 180 } : null);
    rig(k, () => F.fishtub31(k, { shade: 0 }), o => o.tub ? { x: o.tub[0], z: o.tub[1], y: o.tub[2] } : null);
    const STAR = (a, b) => [[0, a], [b, b], [a, 0], [b, -b], [0, -a], [-b, -b], [-a, 0], [-b, b]], g = k.part(0, 0, 0, () => { k.use("noline"); k.plate(0, 0, 0, STAR(9, 1.05), .3, "=#ffffff", { bev: 0, mat: "glow" }); k.tilt(0, 0, .1, 0, 0, 45, () => k.plate(0, 0, 0, STAR(4.4, .9), .3, "=#ffffff", { bev: 0, mat: "glow" })); }, { cast: false }); k.tick((t, o) => { const u = (o.glint || 0) * (o.gs || 1); g.visible = u > .02; g.scale.setScalar(Math.max(.02, u)); if (o.gpos) g.position.set(...o.gpos); g.rotation.y = -(o.gy ?? 72) * D; });
    // 濺起來的水花（一顆一顆的水珠）、一圈一圈往外的水紋：o.splash = [x, z, 水珠 0～1, 水紋 0～1]
    const DROPS = Array.from({ length: 52 }, (_, i) => { const q = K.rng(i * 13 + 5), a = i * 2.4 + q(), r = 3 + q() * 10, v = 40 + q() * 40, s = .6 + q() * 1.3; return [k.part(0, -13, 0, () => { k.use("noline"); k.ball(0, 0, 0, s * .8, s * 1.4, s * .8, i % 3 ? "=#f4fbff" : "=#c4e4f6", { a: 9, b: 7, mat: "glow" }); }, { cast: false }), Math.cos(a) * r, Math.sin(a) * r * .7, v]; }), RINGS = [0, 1, 2].map(i => k.part(0, -12.8, 0, () => { k.use("noline"); k.ring(0, 0, 0, 9, .5 - i * .09, "=#eaf6ff", { rx: 90, a: 44, b: 5 }); }, { cast: false }));
    k.tick((t, o) => { const p = o.splash, u = p ? p[2] : -1, r = p ? p[3] ?? u : 0; DROPS.forEach(([g, x, z, v]) => { g.visible = u > 0 && u < 1; if (!g.visible) return; const y = v * 2.3 * u - 170 * u * u; if (y < -4) g.visible = false; g.position.set(p[0] + x * (.3 + u * 1.9), y, p[1] + z * (.3 + u * 1.9)); }); RINGS.forEach((g, i) => { const w = p ? r * 1.4 - i * .24 : 0; g.visible = w > .02 && w < 1.3; if (!g.visible) return; g.position.set(p[0], .6, p[1]); g.scale.set(.4 + w * 2, 1, .4 + w * 2); }); });
  };
  // 收工：小瑩裹著毯子坐在救護車後面，小吳蹲在她旁邊抱著她，你站在左邊
  const HUG31 = { xiaoying: { x: 122, z: 25, up: -1.6, head: -72 }, wu: { x: 118, z: 49, head: 186, up: 0 }, _you: { x: 97, z: 11, head: 76 } };
  room("pier7", "quay", (k, ph) => {
    const o = k.o, C = !!o.clip, dawn = !!o.dawn, L = pier31(k, { dawn, C, wide: C || dawn, outer: dawn ? 0 : 1, lock: o.lock, open: o.open, still: dawn, more: () => {
      const cans = () => { k.at(94, 0, 34, 12, () => F.dieselcan31(k, {})); k.at(109, 0, 37, -14, () => F.dieselcan31(k, {})); }, spill = () => k.at(136, 0, 25, -4, () => F.icespill31(k, {}));
      if (C){ cans(); const p = k.part(0, 0, 0, spill, { cast: false }); k.tick((t, o) => { p.visible = !!o.spill; }); return moving31(k, dawn); }
      // 收工以後：救護車停在碼頭上，後門開著；海巡的船在外面
      if (o.amb){ k.at(176, 0, 27, 0, () => { F.ambulance(k, { blink: 1 }); F.ambrear31(k, {}); }); k.at(292, -14, 150, 184, () => F.patrolboat(k, { L: 150, W: 34 })); k.light(126, 24, 30, { c: "#fff2d6", k: .16, s: 0 }); } if (o.clean) return;
      // 跳板前面的碎冰和破掉的袋子、船尾旁邊兩個空的油桶
      spill(); if (dawn) return; cans(); k.pic(103, .14, 44, 22, 9, cut((g, w, h) => { [[.5, .5, .46, "rgba(34,34,48,.6)"], [.42, .46, .2, "rgba(140,104,190,.34)"], [.62, .56, .14, "rgba(90,160,180,.34)"]].forEach(([x, y, r, c]) => { g.fillStyle = c; g.beginPath(); g.ellipse(w * x, h * y, w * r, h * r * .9, 0, 0, 7); g.fill(); }); }), { lay: 1, cut: 1, k: 10 }); } });
    if (!C && !dawn) NOTE3.handlamp(k, { at: [44, 40], k: .5 });
    k.mark("cctv31_gate", 15, 47, 9); k.mark("doc31_dep", 40, 30, 9); k.mark("o31_hatch", 135, 4, 84); k.mark("o31_boat7", 184, 12, 95); k.mark("o31_spill", 131, 6, 25); k.mark("o31_fuel", 101, 21, 36); k.mark("o31_manfu", 303, 10, 82); k.mark("d31_sky", 184, 53.6, 1);
    return { ...L, stand: { cctv31_gate: [24, 78], doc31_dep: [40, 80], o31_hatch: [136, 104], o31_boat7: [186, 104], o31_spill: [152, 88], o31_fuel: [100, 82], o31_manfu: [286, 104], d31_sky: [184, 76] }, poses: C ? [] : [{ at: [70, 72], x: 72, z: 14, head: 24 }, { at: [262, 90], x: 264, z: 34, head: 44, as: "idle" }], hold: q => q.id === "rong" && q.act !== "crouch" && "stand+hold@foam23",
      ...(o.amb ? { shot: () => pov(10, 38, 60, -84, 14, 38, 60), dress: (p, o2) => { const s = HUG31[p.id]; if (!s) return null; const { z, ...at } = s, l = o2.line ?? 0, talking = p.act === "talk"; return { ...at, y: 60 + z, talking, ...(p.id === "xiaoying" ? { act: "sit", mood: l < 1 ? "cry" : "smile", L: { ...p.L, d3: { ...STAGE3.YING30, pack: null, wrap: "=#c8a868" } } } : p.id === "wu" ? { ...CLIP3.pose("kneel+hug31", p.L), mood: l < 4 ? "cry" : "smile" } : { mood: l < 3 ? "plain" : "smile" }) }; } } : {}) };
  }, o => [o.dawn ? "d" : "", o.clip ? "c" : "", o.open ? "o" : "", o.lock === false ? "n" : "", o.amb ? "a" : "", o.raid ? "r" : "", o.clean ? "l" : ""].join(""));

  /* =========================================================
     片段：7 號碼頭入口的攝影機。小貨車倒車進來 → 兩個人下車 → 抬著橘色的大魚桶過跳板 → 戴帽子的人蹲在甲板中間 → 年輕的一個人把車開走
     ========================================================= */
  const { within, soft, lerp, glide, vw, pov, say: SAY, fade, either } = CLIP3.kit, along31 = (pts, u) => { const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), S = L.reduce((a, b) => a + b, 0) || 1; let d = Math.max(0, Math.min(1, u)) * S; for (let i = 0; i < L.length; i++){ if (d <= L[i] || i === L.length - 1){ const k = Math.min(1, d / (L[i] || 1)); return pts[i].map((v, j) => v + ((pts[i + 1][j] ?? v) - v) * k); } d -= L[i]; } return pts[0]; };
  // 一格一格排好的位置：三個東西（桶子、兩個人）用同一個 u，走到哪裡都對得上
  const keyed = (pts, u) => { const f = Math.max(0, Math.min(1, u)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i; return [0, 1, 2].map(j => lerp(pts[i][j] ?? 0, pts[i + 1][j] ?? 0, k)); };
  const DECK = DK31, LID = DK31 + 7, WAY31 = { tub: [[110, 26, 4], [119, 32, 5], [127, 40, 6], [129, 51, 7.5], [129, 63, 9.5], [133, HZ, LID], [133, HZ, LID]], hat: [[112, 49], [124, 54], [129, 63, 4.8], [129, 73, LID - 1], [118, 80, LID - 3], [108, 80, DECK], [106, 80, DECK]], jun: [[132, 15], [128, 10], [127, 18], [128, 29], [129, 41, 1], [146, 65, DECK + 2], [158, 77, DECK]] };
  const carry31 = (u, more) => { const H = keyed(WAY31.hat, u), J = keyed(WAY31.jun, u), T = keyed(WAY31.tub, u), to = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / D, held = u < .9; return { tub: T, who: { hatC: { at: [H], pose: held ? "stand+hold" : "stand+none", head: to(H, T), still: false }, junC: { at: [J], pose: held ? "stand+hold" : "stand+none", head: to(J, T) } } }; };
  const CAMP7 = () => pov(-20, 78, 70, -92, 25, 44, 60), ZOOM7 = (yaw = -91.5, pitch = 25.6, fov = 17) => pov(-20, 78, 70, yaw, pitch, fov, 60), TRUCK7 = [42, 25], SHADE = { shade: 1 };
  const seven = (opt, who, zoom) => { if (who.hatC) who.hatC = { look: SHADE, ...who.hatC }; const O2 = { tall: 1, ...opt }, W2 = Object.keys(who); return { room: "pier7/quay", view: CAMP7(), opt: O2, who, ...(zoom ? { split: [{ room: "pier7/quay", who: W2, view: CAMP7(), opt: O2, rect: [0, 0, 1, 1] }, { room: "pier7/quay", who: W2, view: ZOOM7(...zoom), opt: O2, rect: [.6, .5, .38, .46], name: "放大" }] } : {}) }; };
  const GATECLIP = CLIP3.cuts({
    "03:10:20": q => seven({ truck: [lerp(-160, TRUCK7[0], soft(within(q.k, 0, .86))), TRUCK7[1]], rev: q.k < .86 }, {}),
    "03:12:00": q => { const u = q.k, a = within(u, .02, .74), b = within(u, .16, .94); return seven({ truck: TRUCK7 }, { junC: { at: [[20, 47], [96, 47], [118, 36], [122, 18]], u: a, pose: "stand+none", ...(a >= 1 ? { head: -90 } : {}) }, ...(b > 0 ? { hatC: { at: [[-14, 40], [6, 50], [60, 49], [96, 48]], u: b, pose: "stand+none", ...(b >= 1 ? { head: 100 } : {}) } } : {}) }); },
    // 先把桶子從車上拉下來，再一個人抬一邊，慢慢走到跳板
    "03:14:00": q => { const u = q.k, a = soft(within(u, .06, .26)), w = within(u, .28, 1) * .36, C = carry31(w); return seven({ truck: TRUCK7, rear: within(u, 0, .06), ...(u < .06 ? { tubin: 1 } : { tub: u < .28 ? [lerp(66, 110, a), 26, lerp(10.8, 4, a)] : C.tub }) }, u < .28 ? { hatC: { at: [[lerp(97, 112, a), 49]], pose: "stand+hold", head: lerp(200, 186, a) }, junC: { at: [[lerp(112, 132, a), lerp(12, 15, a)]], pose: "stand+hold", head: lerp(-60, -64, a) } } : C.who); },
    "03:20:00": q => { const C = carry31(lerp(.36, 1, within(q.k, 0, .9))); return seven({ truck: TRUCK7, rear: 1, tub: C.tub }, C.who, q.k > .5 && []); },
    "03:25:00": q => { const u = q.k; return seven({ truck: TRUCK7, spill: 1, locked: u > .5, gpos: [142, DECK + 12, 83], gy: 90, glint: within(u, .46, .56) * (1 - within(u, .72, .86)) }, { hatC: { at: [[153, 82, DECK]], pose: "kneel+reach", head: -88, nod: 10 }, junC: { at: [[151, 61, DECK + 1]], pose: "stand+none", head: -40 } }, [-93.4, 22.6, 14]); },
    "03:31:00": q => seven({ truck: TRUCK7, spill: 1, locked: 1 }, { junC: { at: [[152, 72, DECK], [142, 64, DECK], [130, 61, 5], [129, 44, 1], [112, 47]], u: q.k, pose: "stand+none" }, hatC: { at: [[112, 82, DECK]], pose: "stand+none", head: 150 } }),
    "03:31:20": q => { const a = within(q.k, 0, .86); return seven({ truck: TRUCK7, spill: 1, locked: 1 }, { ...(a < 1 ? { junC: { at: [[112, 47], [60, 47], [18, 46]], u: a, pose: "stand+none" } } : {}), hatC: { at: [[112, 82, DECK]], pose: "stand+none", head: 200 } }); },
    "03:31:40": q => { const u = q.k, a = within(u, .24, .8), x = lerp(TRUCK7[0], -170, within(u, .06, .8) ** 1.7); return seven({ ...(x > -160 ? { truck: [x, TRUCK7[1]] } : {}), spill: 1, locked: 1, glow: u > .86 }, a < 1 ? { hatC: { at: [[112, 82, DECK], [117, 91, DECK], [152, 91, DECK], [160, 80, DECK]], u: a, pose: "stand+none" } } : {}); }
  }, {});

  /* =========================================================
     經過重現（七段）：倉庫 → 後巷 → 7 號碼頭（凌晨、五點、天亮）。只拍到桶子、冰和鎖，不拍她在裡面的樣子
     ========================================================= */
  CLIP3.ARM.behind31 = { t: 1.6, get k(){ const [s, e] = { toy: [-34, 34], paper: [-40, 30] }[E3.style] || [-56, 14]; return [{ sF: s, eF: e, oF: -9, sB: s, eB: e, oB: -9, lean: 5, hx: 5 }, { sF: s + 3, eF: e + 6, oF: -9, sB: s - 3, eB: e - 4, oB: -9, lean: 6, hx: 8 }]; } };
  CLIP3.ARM.hug31 = { t: 1.8, get k(){ const s = E3.style === "toy" ? 92 : E3.style === "paper" ? 84 : 80; return [{ sF: s, eF: 26, oF: 10, sB: s, eB: 26, oB: 10, lean: 6 }, { sF: s + 2, eF: 28, oF: 10, sB: s + 2, eB: 28, oB: 10, lean: 7, bob: -.2 }]; } };
  CLIP3.LEG.leap31 = { rot: 22, hF: 74, kF: 82, hB: 34, kB: 88, sF: 92, eF: 24, sB: 84, eB: 30, mo: 1 };
  const bd = (room, view, opt, who, more) => { if (who.hatC) who.hatC = { look: SHADE, ...who.hatC }; return { room, view, opt: { tall: 1, ...opt }, who, ...more }; };
  const SIT31 = () => 26 + (E3.style === "paper" ? 7 : 0), GIRL = more => ({ at: [[141, SIT31(), E3.style === "toy" || E3.style === "paper" ? 2.6 : 1]], pose: "sit+behind31", head: 0, mood: "worried", ...more });
  const WATER = (x, y, z, yaw, pitch, fov) => pov(x, y, z, yaw, pitch, fov, 60);
  const RP31 = {
    // 02:41 倉庫：推車從側門進來，桶子裡是碎冰；她坐在椅子上，戴帽子的站在旁邊
    "02/27 02:41": q => { const u = q.k, w = soft(within(u, .02, .84)), T = along31([[206, 74], [204, 62], [180, 57], [96, 56]], w), P = along31([[208, 100], [212, 82], [206, 60], [124, 58]], w); return bd("wh/cold", glide(vw(150, 36, 236, 17, 23, -4), vw(136, 34, 216, 17, 23, -4), soft(u)), { set: "cut", lamp: 1, ice: 1, sacks: 1, tub: [T[0], T[1], lerp(90, 180, within(w, .04, .2))] }, { junC: { at: [P], pose: "push", head: lerp(180, 270, within(w, .06, .24)), turn: 26 }, ying: GIRL(), hatC: { at: [[182, 34]], pose: "stand+none", head: -52 } }); },
    // 02:43 膠帶割開了；離開椅子以前，她把髮夾塞進椅墊後面的縫裡
    "02/27 02:43": q => { const u = q.k, cut = u > .3; return u < .44 ? bd("wh/cold", glide(vw(146, 38, 150, 17, 20, -10), vw(144, 34, 128, 17, 20, -10), soft(within(u, 0, .44))), { set: "cut", lamp: 1, ice: 1, sacks: 1, tub: [96, 56, 180], cutt: cut }, { junC: { at: [[124, 62]], pose: "stand+none", head: 150 }, ying: GIRL(), hatC: { at: [[166, 40]], pose: "kneel+reach", head: -110, nod: 10 } })
      : bd("wh/cold", glide(pov(176, 28, 4, 119, 22, 34, 60), pov(168, 24, 5, 122, 25, 28, 60), soft(within(u, .44, .8))), { set: "cut", lamp: 1, ice: 1, sacks: 0, tub: [96, 56, 180], cutt: 1, pin: within(u, .62, .8), pinglint: within(u, .8, .86) * (1 - within(u, .93, 1)) }, { ying: GIRL({ turn: 0, nod: 6 }), hatC: { at: [[126, 50]], pose: "kneel+reach", head: 60, nod: 14 } }); },
    // 02:44 斷電：電錶停下來；桶子上蓋著冰，從側門推出去；地上一道水、兩條輪痕
    "02/27 02:50": q => { const u = q.k, w = within(u, .2, .7), T = along31([[209, 14], [204, 34], [186, 46], [96, 49]], w), P = along31([[209, -14], [210, 8], [206, 30], [188, 45], [124, 49]], w), Q = along31([[209, -44], [210, -14], [208, 8], [212, 30], [168, 47]], w), van = [40, 50, 180];
      return u < .2 ? bd("wh/alley", vw(168, 5, 50, 9, 32, 14), { set: "cut", meter: u < .11 ? 2 : 0, side: .9 }, {}) : u < .7 ? bd("wh/alley", glide(vw(176, 40, 226, 14, 25, 14), vw(120, 42, 216, 14, 25, 14), soft(w)), { set: "cut", meter: 0, side: 1, truck: van, tub: [T[0], T[1], lerp(90, 180, within(w, .14, .32))] }, { junC: { at: [P], pose: "push", head: lerp(360, 270, within(w, .12, .34)), turn: 18 }, hatC: { at: [Q], pose: "stand+none", head: lerp(360, 270, within(w, .3, .5)) } })
        : bd("wh/alley", glide(vw(176, 44, 130, 34, 4, 10), vw(116, 46, 170, 24, 10, 10), soft(within(u, .7, 1))), { set: "cut", meter: 0, side: .3, wet: 1, truck: van }, {}); },
    // 03:14 桶子過跳板；冰艙的蓋子蓋上，上了鎖
    "02/27 03:14": q => { const u = q.k, w = lerp(.24, 1, within(u, 0, .56)), C = carry31(w), z = within(u, .6, 1); return u < .6 ? bd("pier7/quay", glide(WATER(150, 44, 156, 8, 21, 46), WATER(146, 40, 146, 6, 23, 44), soft(within(u, 0, .6))), { set: "cut", truck: TRUCK7, rear: 1, tub: C.tub }, C.who)
      : bd("pier7/quay", WATER(142, 40, 128, 7, 35, 40), { set: "cut", hatch: 1 - soft(within(z, .02, .42)), locked: z > .62, spill: 1, gpos: [135, DECK + 7.6, HZ + 14], gy: 0, gs: .6, glint: within(z, .62, .72) * (1 - within(z, .86, 1)) }, { hatC: { at: [[113, 85, DECK]], pose: z < .5 ? "kneel+reach" : "kneel+put", head: 74, nod: 12 } }); },
    // 05:00 第五通電話
    "02/27 05:00": q => { const u = q.k, view = WATER(158, 36, 142, 18, 21, 42), opt = { set: "cut", tall: 1, engine: 1, hatch: .55, locked: 0, spill: 1, glow: 1 }, who = { hatC: { look: SHADE, at: [[108, 79, DECK]], pose: "kneel+give@phone", head: 78, nod: 8 }, wuC: { at: [[152, 62]], pose: "stand+phone", head: 0, mood: u > .5 ? "shock" : "worried" } }; return { room: "pier7/quay", view, opt, who, split: [{ room: "pier7/quay", who: ["hatC"], view, opt, rect: [0, 0, 1, 1] }, { room: "police/post", who: ["wuC"], view: vw(152, 62, 92, 8, 30, 0), opt: { set: "cut", tall: 1 }, rect: [.64, .13, .33, .44], name: "指揮所" }] }; },
    // 05:44 海巡從跳板上船；戴帽子的從船尾跳進海裡
    "02/27 05:44": q => { const u = q.k, run = within(u, .04, .4), j = within(u, .4, .6), f = within(u, .08, .82), J = [lerp(103, 74, j), lerp(82, 88, j), lerp(DECK + 2, -26, j) + Math.sin(j * Math.PI) * 17]; return bd("pier7/quay", WATER(24, 48, 30, -113, 31, 46), { set: "cut", dawn: 1, locked: 1, spill: 1, splash: [72, 88, within(u, .57, .84), within(u, .58, 1)] }, { fangC: { at: [[128, 14], [129, 40, 1], [129, 61, 5], [126, 65, DECK + 1], [114, 66, DECK]], u: f, pose: "stand+none", ...(f >= 1 ? { head: -60 } : {}), mood: "angry" }, ...(j < 1 ? { hatC: j > 0 ? { at: [J], pose: "leap31+none", head: -72 } : { at: [[158, 82, DECK], [150, 90, DECK], [118, 90, DECK], [103, 82, DECK + 2]], u: run, pose: "stand+none" } } : {}) }); },
    // 05:47 鎖剪開了，她還醒著
    "02/27 05:47": q => { const u = q.k; return bd("pier7/quay", glide(WATER(152, 34, 152, 10, 18, 42), WATER(146, 28, 138, 8, 18, 38), soft(u)), { set: "cut", dawn: 1, hatch: 1, locked: 0, spill: 1 }, { ying: { at: [[133, 78, DECK - 8]], pose: "sit+none", head: lerp(10, -40, soft(within(u, .3, .6))), mood: u < .5 ? "tired" : "cry" }, wuC: { at: [[lerp(98, 108, within(u, 0, .3)), 80, DECK]], pose: "kneel+reach", head: 80, mood: "worried" }, fangC: { at: [[157, 67, DECK]], pose: "stand+none", head: -46 } }); }
  };
  const OVER31 = (g, w, h, q) => { const u = q.k, t = q.beat.t; if (t === "02/27 05:00") SAY(g, w, h, [.47, .62], "我有點想吐。", fade(u, .34, 1.1), 0, .17); };
  const REPLAY31 = CLIP3.cuts(RP31, { over: OVER31 });
  CLIP3.stage("dawn:c31_pier7", either(GATECLIP, REPLAY31)); CLIP3.stage("dawn:c31_cold", REPLAY31); CLIP3.stage("dawn:c31_alley", REPLAY31);
})();
