/* =========================================================
   人物身上的配件：帽子、口罩、帽兜、墨鏡、鬍子、圍裙、聽診器、項鍊、繃帶、眼淚和汗（遊戲 look 裡的選項）
   - 圓頭的三種畫風（公仔、動畫、漫畫）共用這一份：畫風給 G（頭多大、頭和身體的表面在哪裡），配件照著貼上去
   - 積木、紙雕的形狀完全不同，寫在各自的畫風檔
   G = { R 頭的半徑, HY 頭中心, hs(az, el, lift) 頭的表面, surf(az, y, lift) 上身的表面, sx, sz 上身壓扁多少,
         hand 手背離手中心多遠, foot:[腳多寬, 多長, 鞋底多高, 往前多少], skirt:{ r0, r1, len, sx, sz } 圍裙下半截的大小（跟著腳動）| null＝衣襬在上身那一塊, low 上身最低到哪裡, leg:[褲腳的半徑, 往前多少], print:[背後的字佔背部幾成闊, 多高, 戴安全帽的時候低幾行], k 帽子大小, brow:[az, el] 左邊眉尾, over 衣領有多厚, m:{ cloth, metal, wet } 用哪一種材質 }
   ========================================================= */
const WEAR = (() => {
  const { mix, sh } = K, D = Math.PI / 180, { patch, sheet, hairCap } = RIG;
  const ramp = pts => a => { a = Math.abs(a); let i = 1; while (i < pts.length - 1 && a > pts[i][0]) i++; const p = pts[i - 1], q = pts[i], k = K.clamp((a - p[0]) / (q[0] - p[0]), 0, 1), f = k * k * (3 - 2 * k); return p[1] + (q[1] - p[1]) * f; };

  /* ---------- 帽子（先把座標系放在頭中心；k＝頭多大） ---------- */
  const HAT = {
    cap(S, c, k){ const d = sh(c, -.18); S.push(0, 2.5 * k, -.5 * k, 0, -8, 0, k); S.lathe(0, 0, 0, [[9.6, -1], [10.05, -.7], [10.2, 1.4], [10, 3.8], [8.9, 6.6], [6.5, 8.9], [3.2, 10.1], [0, 10.4]], c, { seg: 44, sz: .98 });
      S.lathe(0, -.3, 2.4, [[6.4, -.2], [9.4, 0], [12.6, -1.3], [13.1, -.9], [12.7, -.3], [9.4, 1], [6.4, .9]], d, { seg: 26, a0: -62, a1: 62, sx: .93 }); S.ball(0, 10.4, 0, 1.1, .6, 1.1, d); [-32, 32, 180].forEach(a => S.tube([[0, 10.45], [4.6, 9.75], [7.8, 7.95], [9.75, 4.6], [10.2, 1]].map(([r, y]) => [Math.sin(a * D) * r, y, Math.cos(a * D) * r * .98]), .16, d)); S.pop(); },
    helmet(S, c, k){ S.push(0, 2.4 * k, -.4 * k, 0, -7, 0, k); S.lathe(0, 0, 0, [[9.8, -1], [11.5, -1.2], [11.9, -.7], [10.8, 0], [10.7, 2.6], [10, 5.4], [8.2, 8], [5, 9.9], [0, 10.5]], c, { seg: 44 }); S.lathe(0, -.6, 1.6, [[8, 0], [12.6, -1], [12.9, -.6], [8, .9]], sh(c, -.08), { seg: 24, a0: -56, a1: 56, sx: .9 });
      S.tube([[0, 5.8, 9.6], [0, 9.3, 6], [0, 10.7, 0], [0, 9.3, -6], [0, 5.8, -9.6]], .95, sh(c, .14)); S.pop(); },
    // 機車安全帽：蓋住耳朵和後腦，擋風鏡往上掀
    moto(S, c, k){ const d = sh(c, -.2); S.push(0, 1.8 * k, -.5 * k, 0, -7, 0, k); S.lathe(0, 0, 0, [[10.7, 1.2], [11.2, 1.6], [11.3, 3.4], [10.9, 6], [9.2, 8.9], [6, 11], [2.8, 11.9], [0, 12.1]], c, { seg: 44 }); S.lathe(0, 0, 0, [[9.6, -9], [10.6, -9.4], [11.1, -8.6], [11.35, -3], [11.25, 2]], c, { seg: 34, a0: 66, a1: 294 }); S.lathe(0, 0, 0, [[9.8, -9.6], [11, -9.8], [11.2, -9], [10.8, -8.6]], d, { seg: 34, a0: 66, a1: 294 });
      [-1, 1].forEach(s => { S.tube([1.4, -2, -5.4, -9].map(y => [Math.sin(66 * D) * 11.1 * s, y, Math.cos(66 * D) * 11.1]), .55, d); S.ball(s * 11, 3.6, 1.4, 1, 1.7, 1.7, d); }); S.tube([-66, -44, -22, 0, 22, 44, 66].map(a => [Math.sin(a * D) * 11.1, 1.3, Math.cos(a * D) * 11.1]), .55, d); S.lathe(0, 0, .3, [[11.4, 3], [12, 3.6], [11.9, 6.2], [10.4, 9.4], [10, 9.2]], "#5f86a8", { seg: 26, a0: -58, a1: 58 }); S.pop(); },
    // 右邊多一個小底座（扣帶斷了垂著）；motocam＝底座上夾著一台運動攝影機
    motobase(S, c, k){ HAT.moto(S, c, k); S.push(0, 1.8 * k, -.5 * k, 0, -7, 0, k); S.box(-11.6, 4.4, .8, 1.8, 2, 4, "#2b3040", { r: .4 }); S.tube([[-9, -8.6, 4], [-9.6, -12, 6], [-8.4, -14.6, 7.4]], .5, "#2b3040"); S.pop(); },
    motocam(S, c, k){ HAT.moto(S, c, k); S.push(0, 1.8 * k, -.5 * k, 0, -7, 0, k); S.box(-11.7, 4.4, .8, 2, 2, 4, "#2b3040", { r: .4 }); S.box(-12.6, 6.2, 1, 3, 4.2, 5.8, "#39404f", { r: .7 }); S.ball(-12.6, 8.4, 4, 1.4, 1.4, .8, "#8fd0f4"); S.ball(-14.1, 9.4, -.4, .5, .5, .5, "#ff5a4a"); S.pop(); },
    // 全罩式，深色面罩整片放下來，看不到臉；motochip＝面罩右下角缺了一塊
    motofull(S, c, k){ const d = mix(c, "#ffffff", .14), v = "#667281"; S.push(0, 1 * k, -.2 * k, 0, 0, 0, k); S.lathe(0, 0, 0, [[8, -11], [10.4, -10.8], [11.4, -8.6], [12, -3.4], [12.1, 2.6], [11.5, 6.6], [9.4, 10.2], [6, 12.4], [2.8, 13.2], [0, 13.4]], c, { seg: 48, sz: 1.03 }); S.lathe(0, 0, .5, [[12, -3.6], [12.7, -2.9], [12.8, 3.6], [12.1, 5.6], [11.6, 5.6]], v, { seg: 34, a0: -66, a1: 66 }); S.lathe(0, 0, .5, [[12.6, 3.4], [13.05, 3.7], [12.7, 5], [12.2, 5.2]], mix(v, "#ffffff", .3), { seg: 34, a0: -60, a1: 60 }); S.lathe(0, 0, .3, [[11.2, -10.6], [12, -9.8], [12.2, -6.8], [11.7, -6.2]], d, { seg: 30, a0: -46, a1: 46 }); [-1, 1].forEach(s => S.ball(s * 12, .6, 1.6, 1, 2.2, 2.2, d)); [-16, 0, 16].forEach(a => S.ball(Math.sin(a * D) * 12, -8.4, .4 + Math.cos(a * D) * 12, 1.3, .5, .5, "#15171c")); S.pop(); },
    motochip(S, c, k){ HAT.motofull(S, c, k); S.push(0, 1 * k, -.2 * k, 0, 0, 0, k); S.push(Math.sin(38 * D) * 12.75, -1.2, .5 + Math.cos(38 * D) * 12.75, 38, 0, 0); S.plate(0, 0, 0, [[-2.6, -2.3], [2.8, -2.3], [2.9, 1.6], [1, .8], [-.2, 2.4], [-1.6, .4]], .5, "#101216", { bev: 0 }); S.tube([[-2.6, -2.2, .5], [-1.6, .5, .5], [-.2, 2.5, .5], [1, .9, .5], [2.9, 1.7, .5]], .22, "#e4eaf0"); S.pop(); S.pop(); },
    nurse(S, c, k){ S.push(0, 8.4 * k, 1.6 * k, 0, -16, 0, k); S.pad(0, -.6, 0, 9.4, 3.8, 6.6, "#ffffff", { e1: .5, e2: .4 }); S.box(0, .35, 3.1, .95, 2.3, .5, "#ff5a5a", { r: .15 }); S.box(0, 1, 3.1, 2.3, .95, .5, "#ff5a5a", { r: .15 }); S.pop(); },
    douli(S, c, k){ c = "#e0b464"; S.push(0, 3.2 * k, -.6 * k, 0, -6, 0, k); S.lathe(0, 0, 0, [[14.6, -1.6], [15, -1], [9.4, 3.4], [4.6, 6.6], [1.6, 8.6], [0, 9]], c, { seg: 44 }); [[13, .3], [10, 2.9], [7, 5], [4, 7]].forEach(([r, y]) => S.ring(0, y + .15, 0, r, .3, sh(c, -.2), { rx: 90, a: 40, b: 6 })); [-1, 1].forEach(s => S.tube([[s * 9.4, -.6, 1], [s * 8.4, -6, 2.6], [s * 3, -11, 4.6]], .22, "#8a5a34")); S.pop(); }
  };

  /* ---------- 頭上的 ---------- */
  function head(P, L, G){ const hs = G.hs, m = G.m, on = f => P.put("head", S => { S.push(0, G.HY, 0); f(S); S.pop(); });
    // 口罩：鼻樑高一點、下巴包住，兩邊的帶子掛在耳朵
    if (L.mask) on(S => { const top = ramp([[0, -7], [11, -10], [26, -17], [64, -15]]), bot = ramp([[0, -66], [30, -62], [64, -36]]), c = L.mask, f = (u, v, h) => { const a = (u * 2 - 1) * 64, t = top(a); return hs(a, t + (bot(a) - t) * v, .35 + .4 * h + (G.nose || 1) * Math.exp(-Math.pow(a / 22, 2)) * Math.sin(Math.PI * Math.min(1, .28 + v * .62))); };
        S.use(m.cloth); sheet(S, f, c, { nu: 22, nv: 9 }); [.34, .6].forEach(v => S.tube([-46, -23, 0, 23, 46].map(a => { const p = f((a / 64 + 1) / 2, v, 1), n = K.V(...p).normalize(); return [p[0] + n.x * .06, p[1] + n.y * .06, p[2] + n.z * .06]; }), .1, sh(c, -.14), { seg: 5 }));
        [-1, 1].forEach(s => { S.tube([hs(s * 62, -17, .6), hs(s * 78, -9, .7), hs(s * 91, 3, .8)], .17, sh(c, -.06), { seg: 6 }); S.tube([hs(s * 62, -34, .6), hs(s * 78, -25, .7), hs(s * 92, -14, .9)], .17, sh(c, -.06), { seg: 6 }); }); });
    // 落腮鬍＋上唇的鬍子
    if (L.beard) on(S => { const c = L.beardC || mix(L.hair, "#ffffff", .06), top = ramp([[0, -39], [18, -37], [34, -22], [62, -8], [84, 12]]), bot = ramp([[0, -72], [40, -62], [66, -38], [84, -14]]), bump = (a, v) => .16 * Math.sin(a * .55) * Math.sin(v * 9);
        S.use(m.hair || "plain"); sheet(S, (u, v, h) => { const a = (u * 2 - 1) * 84, t = top(a); return hs(a, t + (bot(a) - t) * v, h ? .45 + .75 * Math.sin(Math.PI * K.clamp(.12 + v * .8, 0, 1)) + bump(a, v) : -.2); }, c, { nu: 44, nv: 9, crease: 70 });
        [-1, 1].forEach(s => S.tube([hs(s * 2, G.lip + 6.5, .6), hs(s * 9, G.lip + 5, .75), hs(s * 17, G.lip + 1, .55), hs(s * 21, G.lip - 5, .3)], .5 * G.k + .2, c, { seg: 8 })); });
    if (L.beard) on(S => { const p = hs(0, G.lip - 1, .95); S.ball(p[0], p[1], p[2] - .1, 1.7 * G.k + .35, 1 * G.k + .15, .4, mix(L.skin, "#e0714f", .22), { rx: -G.lip * .8, mat: m.blush || "plain" }); });      // 嘴巴附近沒有鬍子，才看得到表情
    if (L.blush) on(S => [-1, 1].forEach(s => { const p = hs(s * 38, -19, .06); S.ball(...p, 1.9 * G.k, 1.2 * G.k, .3, "#ff7d7d", { ry: s * 38, rx: 16, mat: m.blush || "plain" }); }));
    // 臉上被熏黑的地方（look.soot）：左右臉頰、額頭、鼻尖
    if (L.soot) on(S => [[-40, -16, 2.6, 1.7, .5], [34, -20, 2, 1.3, .42], [24, 32, 2.2, 1.2, .4], [-14, 27, 1.5, .9, .34]].forEach(([a, e, w, h, u]) => S.ball(...hs(a, e, .03), w * G.k, h * G.k, .3, mix(L.skin, "#2e2836", u + .22), { ry: a, rx: -e * .8, mat: m.blush || "plain", a: 14, b: 10 })));
    if (L.bruise) on(S => { const f = L.bruise === "brow", p = f ? hs(30, 33, .05) : hs(40, -8, .05), q = f ? hs(33, 30, .08) : hs(46, -14, .08); S.ball(...p, 2.1 * G.k, 1.7 * G.k, .3, "#9a6ab4", { ry: 40, rx: f ? -33 : 8, mat: m.blush || "plain" }); S.ball(...q, 1.2 * G.k, 1 * G.k, .3, "#6f4a94", { ry: 46, rx: f ? -30 : 14, mat: m.blush || "plain" }); });
    if (L.mole) on(S => { const p = hs(G.brow[0], G.brow[1], .02); S.ball(...p, .36 + .14 * G.k, .36 + .14 * G.k, .22, "#4a2418", { ry: G.brow[0], rx: -G.brow[1], a: 12, b: 10 }); });      // 左邊眉尾的痣
    // 耳機麥克風：一條頭帶、兩個耳罩、嘴邊的小麥克風
    if (L.headset) on(S => { const c = L.headset, k = G.k, l = 1.9 * k + .5; S.use("plain"); S.tube(Array.from({ length: 13 }, (_, i) => { const a = i * 17 - 12; return a <= 90 ? hs(-92, a, l) : hs(92, 180 - a, l); }), .55 * k + .15, c, { n: 44, seg: 8 }); [-1, 1].forEach(s => { const p = hs(s * 92, -3, 1.3 * k + .2); S.ball(...p, 1.2 * k, 2.5 * k, 2.5 * k, c); S.ball(p[0] + s * .95 * k, p[1], p[2], .5 * k, 1.5 * k, 1.5 * k, sh(c, .3)); }); S.tube([hs(-91, -14, 1.7), hs(-68, -36, 1.7), hs(-42, -44, 1.5)], .3, c); S.ball(...hs(-38, -44, 1.5), 1, .8, .8, "#2a2d38"); });
    if (L.wet) on(S => { S.use(m.wet || "plain"); [[-30, 62], [18, 70], [66, 40], [-78, 34], [140, 44], [-150, 38]].forEach(([a, e]) => { const p = hs(a, e, 1.5 * G.k + .3); S.ball(...p, .55, .75, .5, "#a9e2ff", { a: 10, b: 8 }); }); }); }
  // 帽兜：包住整頂頭髮，只露出臉
  function hood(P, L, G){ const c = L.hood, k = G.k, el = ramp([[0, 47], [28, 43], [52, 22], [68, -10], [84, -38], [112, -54], [180, -60]]); P.put("head", S => { S.push(0, G.HY, 0); S.use(G.m.cloth); hairCap(S, c, { R: G.R, el, t: (a, q) => (1.9 + .7 * Math.sin(q * Math.PI)) * k + .5, lip: 1.5 * k + .4, na: 84 });
      const rim = []; for (let a = -84; a <= 84; a += 7) rim.push(G.hs(a, el(a) - 1, 1.7 * k + .4)); S.tube(rim, .75 * k + .12, sh(c, .1), { n: 60 }); S.pop(); });
    P.put("torso", S => { S.use(G.m.cloth); S.ring(0, P.d.tH - .6, -.5, 3.5 * G.neck, 1.3 * G.neck, sh(c, .06), { rx: 84, sy: .92 }); [-1, 1].forEach(s => S.tube([G.surf(s * 13, P.d.tH * .86, .7), G.surf(s * 14, P.d.tH * .66, .5), G.surf(s * 12, P.d.tH * .52, .5)], .24, "#fff6e4", { seg: 6 })); }); }

  // 放下來的帽兜：脖子一圈，後面鼓鼓的一包
  function cowl(P, L, G){ const c = L.hoodDown, n = G.neck, H = P.d.tH; P.put("torso", S => { S.use(G.m.cloth); S.ring(0, H - .7, -.3, 3.7 * n, 1.35 * n, sh(c, .06), { rx: 82, sy: .92 }); S.ball(0, H - 1.5, -3.5 * n, 3.9 * n, 2.5 * n, 2 * n, c, { a: 22, b: 14 }); [-1, 1].forEach(s => S.tube([G.surf(s * 13, H * .86, .7), G.surf(s * 14, H * .66, .5), G.surf(s * 12, H * .52, .5)], .24, "#fff6e4", { seg: 6 })); }); }

  /* ---------- 身上的 ---------- */
  function body(P, L, G){ const surf = G.surf, m = G.m, Y = v => v * P.d.tH / 10.5, on = f => P.put("torso", f);
    if (L.apron){ const c = typeof L.apron === "string" ? L.apron : "#f6efe0", d = sh(c, -.16); on(S => { S.use(m.cloth); patch(S, surf, [[Y(8.1), -22, 22], [Y(7.4), -27, 27], [Y(4.6), -36, 36], [Y(1.2), -64, 64]], c, { t: .32, lift: .34, nu: 18 }); patch(S, surf, [[Y(4.4), -17, 17], [Y(2.2), -15, 15]], sh(c, .16), { t: .22, lift: .66, nu: 8 });
          patch(S, surf, [[Y(1.6), -176, 176], [Y(.3), -176, 176]], d, { t: .3, lift: .5, nu: 44 }); [-1, 1].forEach(s => { S.tube([surf(s * 20, Y(7.8), .55), surf(s * 26, Y(9), .6), surf(s * 44, Y(9.9), .55), surf(s * 100, Y(10.1), .4), surf(s * 150, Y(9.6), .5)], .4, d); const b = surf(180 - s * 16, Y(1.1), 1.1); S.ball(...b, 1.5, .95, .7, d, { rz: s * 18 }); S.cap(surf(180 - s * 5, Y(.8), .9), surf(180 - s * 13, Y(-2.4), 1), .38, .3, d); });
          if (!G.skirt) patch(S, surf, [[Y(.6), -62, 62], [G.low + .5, -54, 54]], c, { t: .32, lift: .3, nu: 18 }); });
      if (G.skirt) [["F", -1], ["B", 1]].forEach(([k, s]) => P.put("sk" + k, S => { const q = G.skirt; S.use(m.cloth); S.lathe(0, 0, 0, [[q.r0 + .1, .5], [(q.r0 + q.r1) / 2 + .15, -q.len * .5], [q.r1 + .15, -q.len], [q.r1 + .5, -q.len + .1], [(q.r0 + q.r1) / 2 + .5, -q.len * .5], [q.r0 + .5, .6]], c, { seg: 18, a0: s < 0 ? -58 : -1, a1: s < 0 ? 1 : 58, sx: q.sx, sz: q.sz }); })); }
    // 背心（look.vest＝顏色、vestTrim＝滾邊的顏色）：套在上衣外面，V 領，袖子露出來
    if (L.vest) on(S => { const c = L.vest, d = L.vestTrim || "#e0483a", lo = G.skirt ? Y(.2) : G.low + .3, f = { t: .34, lift: .3, nu: 14 }; S.use(m.cloth); [-1, 1].forEach(s => { const q = rows => rows.map(([y, a, b]) => s > 0 ? [y, a, b] : [y, -b, -a]); patch(S, surf, q([[Y(9.6), 17, 40], [Y(7.6), 9, 45], [Y(5.6), 0, 66]]), c, f); S.tube([[17, 9.7], [12, 8.4], [7, 7], [0, 5.5]].map(([a, y]) => surf(s * a, Y(y), .62)), .42, d, { seg: 8 }); S.tube([[40, 9.7], [44, 8], [54, 6.5], [78, 5.6], [104, 5.6], [128, 6.6], [140, 8.2], [146, 9.8]].map(([a, y]) => surf(s * a, Y(y), .5)), .36, d, { seg: 8 }); [[20, 160], [36, 148]].forEach(([a, b]) => S.tube([surf(s * a, Y(9.5), .5), surf(s * (a + 16), Y(10.2), .42), surf(s * 90, Y(10.5), .3), surf(s * (b - 12), Y(10.3), .42), surf(s * b, Y(9.6), .5)], .74, c, { seg: 8 })); });
      patch(S, surf, [[Y(9.8), 142, 218], [Y(7.6), 134, 226], [Y(5.6), 112, 248]], c, { ...f, nu: 20 }); patch(S, surf, [[Y(5.7), -180, 180], [lo, -180, 180]], c, { ...f, nu: 48 }); const e = []; for (let a = -180; a <= 180; a += 12) e.push(surf(a, lo + .5, .6)); S.tube(e, .44, d, { seg: 8, n: 60 }); });
    if (L.belly) on(S => { const f = surf(0, Y(3), 0)[2], w = surf(90, Y(3), 0)[0]; S.use(m.cloth); S.ball(0, Y(2.9), f * .64, w * .95, Y(3.6), f * 1.06, L.top, { a: 34, b: 24 }); });      // 懷孕：圓圓的肚子
    if (L.bare) on(S => { S.ball(...surf(0, Y(3.2), .02), .34, .46, .18, mix(L.skin, "#8a3a2a", .5), { a: 12, b: 8 }); if (L.skirt){ S.use(m.cloth); const b = surf(26, Y(.9), .5); S.pad(b[0], b[1] - .9, b[2], 1.9, 2.1, .9, sh(L.bottom, .1), { ry: 26, rz: -18, e1: .8, e2: .7 }); } });      // 光著上身：肚臍；腰上的毛巾塞進去的一角
    if (L.chain) on(S => { const p = []; for (let a = -78; a <= 78; a += 13) p.push(surf(a, Y(9.5) - Y(2.3) * Math.cos(a * 1.1 * D), G.over)); S.tube(p, .34, "#ffcf4a", { mat: m.metal, n: 40 }); const b = surf(0, Y(6.9), G.over + .15); S.ball(...b, .8, .95, .4, "#ffcf4a", { mat: m.metal }); });
    if (L.stetho) on(S => { const c = "#4a5a78"; [-1, 1].forEach(s => S.tube([surf(s * 150, Y(10), G.over), surf(s * 80, Y(10.2), G.over), surf(s * 34, Y(8.6), G.over + .1), surf(s * 17, Y(6.4), G.over + .1), surf(s * 5, Y(4.8), G.over)], .36, c)); S.tube([surf(0, Y(4.8), G.over), surf(8, Y(3.4), G.over), surf(18, Y(2.6), G.over)], .38, c); const p = surf(20, Y(2.4), G.over + .1); S.ball(...p, 1.1, 1.1, .5, "#dfe6ee", { ry: 20, mat: m.metal }); });
    if (L.collar) on(S => S.ring(0, Y(10), 0, 2.9 * G.neck, .7, L.collar, { rx: 84 }));
    if (L.ring) P.put("haF", S => { const r = G.hand; S.ring(0, -r * 1.42, 0, r * .84, r * .2, "#f4bd34", { rx: 90, mat: m.metal, a: 22, b: 8 }); S.box(0, -r * 1.86, r * .78, r * .84, r * .86, r * .42, "#ffd45a", { r: r * .1, mat: m.metal }); });      // 粗粗的金方戒
    if (L.bandage){ const w = P.d.fa; P.put("elB", S => { S.use(m.cloth); [.7, .88].forEach((q, i) => S.cyl(0, -w * q - .5, 0, G.arm + .3, G.arm + .28, w * .2, i % 2 ? "#ffffff" : "#f1ece0", { r: .15 })); }); P.put("haB", S => S.pad(0, -1.5, 0, 2 * G.arm + .3, 1.7, 2 * G.arm - .1, "#ffffff", { mat: m.cloth, e1: .6, e2: .7 })); }
    if (L.handMark && !L.gloves) P.put(L.handMark.hand === "left" ? "haB" : "haF", S => S.ball((L.handMark.hand === "left" ? 1 : -1) * G.hand, -1.7, .1, .24, .8, .7, L.handMark.c || "#2a3a5a", { a: 12, b: 10 }));
    // 手背上的船錨刺青（look.tattoo＝"right"｜"left"）：指尖那一邊是錨的下面
    if (L.tattoo && !L.gloves){ const s = L.tattoo === "left" ? 1 : -1, x = v => s * (G.hand + .1 - Math.abs(v) * .12), c = "#22355e", p = pts => pts.map(([z, y]) => [x(z), y, z]); P.put(s > 0 ? "haB" : "haF", S => { S.use("plain"); S.tube(p([[0, -.55], [.3, -.3], [0, -.05], [-.3, -.3], [0, -.55]]), .13, c, { seg: 6 }); S.tube(p([[0, -.55], [0, -2.35]]), .17, c, { seg: 6 }); S.tube(p([[-.62, -.95], [.62, -.95]]), .15, c, { seg: 6 }); S.tube(p([[-.98, -1.5], [-.66, -2.12], [0, -2.4], [.66, -2.12], [.98, -1.5]]), .17, c, { seg: 6 }); }); }
    // 反光條（look.band＝"arm" 袖口｜"both" 袖口和褲腳）
    if (L.band) [["F", -1], ["B", 1]].forEach(([k]) => { P.put("el" + k, S => { S.use(m.cloth); S.cyl(0, -P.d.fa + 1.9, 0, G.arm + .24, G.arm + .24, 1.25, BAND, { r: .18 }); }); if (L.band === "both") P.put("kn" + k, S => { S.use(m.cloth); S.cyl(0, -P.d.sh + 1.75, G.leg[1], G.leg[0] + .22, G.leg[0] + .22, 1.35, BAND, { r: .18 }); }); });
    // 褲腳、鞋子沾滿泥巴（look.mud＝泥巴的顏色）
    if (L.mud) ["F", "B"].forEach((k, i) => { const c = L.mud, r = G.leg[0] + .3, [w, l, y, z] = G.foot; P.put("kn" + k, S => { S.use(m.cloth); S.cyl(0, -P.d.sh + 1, G.leg[1], r - .1, r, 1.7, c, { r: .3 }); [[10, 2.1, 1.1], [62, 2.7, .8], [-48, 2.3, 1], [120, 2, .9], [-110, 2.7, .8], [175, 2.2, 1], [34, 4.3, .6], [-24, 5, .5], [80, 5.4, .4]].forEach(([a, h, q]) => { const A = (a + i * 40) * D, e = r - q * .78; S.ball(Math.sin(A) * e, -P.d.sh + h, G.leg[1] + Math.cos(A) * e, q, q * 1.3, q, c, { a: 10, b: 8 }); }); }); P.put("ft" + k, S => { S.use("plain"); S.pad(0, y - .1, z, w + .5, 1.3, l + .5, c, { e1: .5, e2: .8 }); [[-.36, .3, .9], [.34, .36, .8], [.1, .46, .7], [-.4, -.24, .8], [.42, -.2, .7]].forEach(([a, b, q]) => S.ball(w * a, y + 1.3, z + l * b, q, .6, q, c, { a: 10, b: 6 })); }); });
    if (L.print) print(P, L.print, (u, v) => surf(180 + Math.asin((u * 2 - 1) * G.print[0]) * 180 / Math.PI, Y(8) - (v + under(L, G.print[2])) * G.print[1], L.vest ? .86 : .16));
    if (L.wet) on(S => { S.use(m.wet || "plain"); [[-50, 8.6], [38, 7.4], [-20, 4.4], [64, 3.4], [160, 7], [-140, 4.6]].forEach(([a, y]) => S.ball(...surf(a, Y(y), .25), .42, .62, .35, "#a9e2ff", { a: 10, b: 8 })); }); }

  // 夾在腳上的拖鞋（look.flip＝帶子的顏色，"-"＝沒穿）：光腳、白色鞋底、寬寬的帶子。w × l＝腳多大，y＝鞋底，z＝往前多少
  function flip(S, c, skin, [w, l, y, z]){ const on = c !== "-"; if (on){ S.pad(0, y - .1, z, w * 1.1, .7, l * 1.08, c, { e1: .5, e2: .7 }); S.pad(0, y + .3, z, w * 1.04, .7, l * 1.04, "#f7fbff", { e1: .5, e2: .7 }); } else y -= .7; S.pad(0, y + .8, z - .1, w * .84, 1.9, l * .92, skin, { e1: .85, e2: .8, mat: "skin" }); [-.3, -.1, .1, .3].forEach((u, i) => S.ball(w * u, y + 1.35, z + l * (.44 - Math.abs(u + .1) * .12), w * .12, .55, w * .13, skin, { a: 10, b: 8, mat: "skin" })); if (on) S.pad(0, y + .9, z + l * .12, w * 1.08, 2.3, l * .4, c, { e1: .9, e2: .5 }); }

  /* ---------- 短外套（look.cut）：put＝貼一塊布的方法（漫畫會多畫一圈線） ---------- */
  // 西裝的鈕扣、胸前的口袋巾；中間扣起來，下面往兩邊分開
  function suit(S, surf, L, put, Y, dk){ put(S, surf, [[Y(3.2), -1.6, .4], [Y(1.4), -1.6, .4]], dk, { t: .1, lift: .06, nu: 2, ink: .02 }); put(S, surf, [[Y(1.2), -2, 1], [Y(-.2), -6, 5], [Y(-1.4), -10, 9]], L.tie ? dk : L.bottom, { t: .1, lift: .05, nu: 4, ink: .02 }); [2.9, 1.3].forEach(y => S.ball(...surf(-3, Y(y), .3), .42, .42, .22, mix(dk, "#ffffff", .3), { a: 12, b: 8 }));
    put(S, surf, [[Y(6.9), 26, 46], [Y(6.2), 26, 46]], "#fffaf0", { t: .3, lift: .24, nu: 4, ink: .08 }); [-1, 1].forEach(s => put(S, surf, [[Y(2), Math.min(s * 30, s * 58), Math.max(s * 30, s * 58)], [Y(1.4), Math.min(s * 30, s * 58), Math.max(s * 30, s * 58)]], dk, { t: .16, lift: .14, nu: 4, ink: .02 })); }
  // 沒扣的短外套（中間看得到裡面的衣服）、拉鍊外套（立領、一條拉鍊、下襬一圈鬆緊帶）
  function jacket(S, surf, L, put, Y, dk, G){ const c = L.coat, lt = mix(c, "#ffffff", .16), M = s => rows => rows.map(([y, a, b]) => s < 0 ? [y, -b, -a] : [y, a, b]);
    if (L.cut === "zip"){ S.ring(0, Y(9.9), -.1, 2.7 * G.neck, 1.15, lt, { rx: 82, sy: .92 }); put(S, surf, [[Y(9.4), -1.8, 1.8], [Y(-1.2), -1.8, 1.8]], "#dfe5ec", { t: .16, lift: .12, nu: 2, ink: .04 }); const q = surf(0, Y(8.6), .5); S.box(q[0], q[1] - 1.2, q[2], .8, 1.5, .4, "#ffcf5a", { r: .15 }); [-1, 1].forEach(s => put(S, surf, M(s)([[Y(4), 30, 38], [Y(1), 42, 50]]), dk, { t: .14, lift: .12, nu: 3, ink: .02 })); put(S, surf, [[Y(.2), -180, 180], [Y(-1.3), -180, 180]], dk, { t: .3, lift: .12, nu: 44, ink: .05 }); return; }
    put(S, surf, [[Y(9.9), -30, 30], [Y(8), -20, 20], [Y(5), -15, 15], [Y(-1.3), -14, 14]], L.top, { t: .14, lift: .08, ink: .04 }); [Y(7), Y(4.6), Y(2.2)].forEach(y => S.ball(...surf(0, y, .24), .3, .3, .16, mix(L.top, "#4a3a50", .35), { a: 10, b: 6 }));
    [-1, 1].forEach(s => { put(S, surf, M(s)([[Y(10.2), 32, 92], [Y(9), 26, 58], [Y(7.4), 20, 32], [Y(5), 15, 23], [Y(-1.3), 14, 21]]), lt, { t: .34, lift: .2 }); put(S, surf, M(s)([[Y(3.4), 34, 66], [Y(.8), 34, 66]]), lt, { t: .26, lift: .14, ink: .06 }); }); }

  /* ---------- 背後印的字（look.print）：at(u, v)＝背上的一點，u 從左到右、v 從上到下，0～1 ---------- */
  const BAND = "#f4f1d4", inks = new Map(), under = (L, u = .8) => /^(moto|helmet)/.test(L.hat3 || "") ? u : 0;      // 安全帽會蓋住背的上半截：字印低一點
  function ink(t){ if (inks.has(t)) return inks.get(t); const cv = document.createElement("canvas"), g = cv.getContext("2d"); cv.width = 512; cv.height = 150; ART2D.T(g, t, 256, 78, Math.min(138, 486 / t.length), "#f4f8fa", { b: 900 }); const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; inks.set(t, x); return x; }
  function print(P, t, at){ const n = 14, m = 3, p = [], uv = [], ix = [], q = new THREE.BufferGeometry(); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++){ p.push(...at(i / n, j / m)); uv.push(i / n, 1 - j / m); if (i < n && j < m){ const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
    q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); const me = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: ink(t), transparent: true, depthWrite: false, toneMapped: false })); me.name = "glow"; me.renderOrder = 2; P.j.torso.add(me); return me; }

  /* ---------- 眼淚、汗（跟著心情開關） ---------- */
  function drop(P, kind){ if (P.st.drop) return P.st.drop(P, kind); const G = P.geo, c = "#8fd8ff", k = G.k; return P.put("head", S => { S.push(0, G.HY, 0); S.use(G.m.wet || "glow");
      if (kind === "tear") [-1, 1].forEach(s => { S.cap(G.hs(s * G.eye, G.lip + 9, .15), G.hs(s * (G.eye + 3), G.lip - 7, .4), .2 * k + .05, .8 * k + .1, c, { seg: 10 }); });
      else { S.cap(G.hs(56, 44, 1.6 * k), G.hs(60, 30, 2 * k), .14, 1.15 * k, c, { seg: 10 }); S.cap(G.hs(-60, 34, 1.6 * k), G.hs(-63, 24, 1.9 * k), .1, .8 * k, c, { seg: 10 }); } S.pop(); }); }

  // 看不到臉的人（look.back）：整張臉只有一片影子，耳朵、後腦照樣是膚色
  const SHADE = "#3a3550";
  function shade(P, G){ const top = ramp(P.look.hood ? [[0, 62], [40, 52], [84, 20]] : [[0, 38], [40, 30], [84, 6]]), bot = ramp([[0, -76], [50, -66], [84, -40]]); P.put("head", S => { S.push(0, G.HY, 0); S.use(G.m.shade || G.m.cloth); sheet(S, (u, v, h) => { const a = (u * 2 - 1) * 84, t = top(a); return G.hs(a, t + (bot(a) - t) * v, h ? .3 + .5 * G.k : -.1); }, SHADE, { nu: 34, nv: 14 }); S.pop(); }); }

  const round = (P, L, G) => { P.geo = G; if (L.hood) hood(P, L, G); if (L.hoodDown) cowl(P, L, G); if (L.back) shade(P, G); head(P, L, G); body(P, L, G); };
  // 這隻手的袖子捲起來了嗎（look.rolled ＝ "F" 右手、"B" 左手、"both"）
  const rolled = (L, k) => L.rolled === "both" || L.rolled === k;
  return { HAT, under, round, drop, ramp, print, rolled, flip, suit, jacket, SHADE, BAND };
})();
