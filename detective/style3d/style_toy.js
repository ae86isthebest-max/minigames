/* 畫風 1：軟膠公仔（圓滾滾、亮面、大頭） */
(() => {
  const { mix, sh } = K, { hairCap, onHead, headSurf, bodySurf, patch, MOUTH } = RIG, D = Math.PI / 180;
  const HR = [9.3, 8.3, 8.7], HY = 7.5, hs = headSurf(HR);      // 頭的半徑、頭中心離脖子多高
  // 髮線：[az, el]… 之間平滑過渡（左右對稱；asym＝旁分）
  const line = (pts, wob) => az => { const a = Math.abs(az); let i = 1; while (i < pts.length - 1 && a > pts[i][0]) i++; const p = pts[i - 1], q = pts[i], k = K.clamp((a - p[0]) / (q[0] - p[0]), 0, 1), f = k * k * (3 - 2 * k); return p[1] + (q[1] - p[1]) * f + (wob ? wob(az) : 0); };
  function headShape(S, skin){
    S.push(0, HY, 0, 0, 0, 0, HR); S.add(K.pill(.92, .94, 40, 28), skin, { mat: "skin" }); S.pop();
  }
  function face(P, L, skin){
    const R = HR, dk = "#2b1a17";
    P.put("head", S => { S.push(0, HY, 0); S.use("skin");
      [-1, 1].forEach(s => { if (!L.earsHidden) S.ball(s * (R[0] - .1), -1, -.3, 1.1, 1.9, 1.5, skin);                                   // 耳朵
        onHead(S, R, s * 37, -21, .02, q => q.ball(0, 0, 0, 1.75, 1.15, .28, K.cheek(skin, "#ff5d5d", .42), { mat: "blush" })); });
      onHead(S, R, 0, -11, -.1, q => q.ball(0, 0, 0, .8, .62, .6, K.cheek(skin, "#e8805a", .22)));
      if (L.old) [-1, 1].forEach(s => onHead(S, R, s * 27, -28, .02, q => q.tube([[0, .9, 0], [s * .35, 0, .05], [0, -.9, 0]], .13, mix(skin, "#7a3a2a", .4))));
      S.pop(); });
    // 眼睛（獨立一組，眨眼時壓扁；支點在眼睛的高度）
    P.j.eyes.position.set(0, HY + R[1] * Math.sin(-5 * D), 0);
    P.put("eyes", S => { S.push(0, -R[1] * Math.sin(-5 * D), 0); [-1, 1].forEach(s => onHead(S, R, s * 21, -5, .02, q => { q.ball(0, 0, 0, 1.28, 1.86, .62, dk, { mat: "eye" }); q.ball(-.42, .72, .5, .46, .52, .26, "#ffffff", { mat: "glow" }); q.ball(.4, -.75, .52, .22, .25, .16, "#ffffff", { mat: "glow" });
        if (L.lash) q.cap([s * .9, 1.35, .2], [s * 1.75, 1.95, 0], .2, .12, dk); })); S.pop(); });
    if (!L.mask) P.put("mouthB", S => { S.push(0, HY, L.beard ? 1.3 : 0); onHead(S, R, 0, -24.5, -.1, q => { q.ball(0, 0, 0, 1.15, 1.05, .4, "#7a231f"); q.ball(0, -.45, .22, .75, .45, .25, "#ff7d74"); }); S.pop(); });
    const sun = L.sunglasses; if (L.glasses || sun) P.put("head", S => { S.push(0, HY, 0); const c = L.glassC || (sun ? "#1c1e2a" : "#2a2f3a"); [-1, 1].forEach(s => { onHead(S, R, s * 22, -4, 1.05, q => { q.ring(0, 0, 0, 2.75, .34, c, { a: 28, b: 8 }); q.push(0, 0, 0, 0, 0, 0, [2.6, 2.6, sun ? .3 : .12]); q.add(K.sphere(20, 10), sun ? "#262a3c" : "#dff3ff", { mat: sun ? "eye" : "glass" }); q.pop(); });
          S.tube([[s * 6.1, .2, 7.6], [s * 8.9, .2, 4.4], [s * 9.7, 0, .4]], .3, c); }); S.tube([[-1.1, .1, 9.75], [0, .5, 9.95], [1.1, .1, 9.75]], .3, c); S.pop(); });
  }
  const HAIR = {
    // 短髮（旁分）
    short(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 33], [28, 30], [52, 20], [78, 0], [104, -14], [140, -34], [180, -38]], az => hat ? 0 : 7 * Math.sin((az + 30) * D * 1.6) * (Math.abs(az) < 70 ? 1 : 0)), t: (az, k) => hat ? .7 : 1.15 + .5 * Math.sin(k * Math.PI) + .35 * k, lip: .8 });
      if (!hat){ for (const [az, el, l, w, tilt] of [[-34, 40, 6.2, 2.5, 62], [-8, 44, 6.6, 2.6, 70], [22, 42, 5.8, 2.4, 78], [46, 34, 4.8, 2.1, 86]]) onHead(S, HR, az, el, 1.1, q => { q.push(0, 0, 0, 0, 0, tilt, [w * .62, l * .5, 1.35]); q.add(K.sphere(18, 12), sh(c, .05)); q.pop(); });
        S.ball(.6, 9.4, -2.2, 1.5, 1.7, 1.4, c); S.cap([.4, 9.6, -2.2], [2.4, 12, -2.8], 1.0, .22, c); S.cap([-.6, 9.6, -2.6], [-1.4, 11.6, -3.6], .9, .2, c); } },
    bob(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 24], [30, 22], [44, 8], [58, -2], [180, -6]]), drop: line([[0, 0], [40, 0], [54, 6.2], [90, 7.6], [180, 8.6]]), tuck: .16, flare: .1, t: (az, k) => 1.2 + .5 * Math.sin(k * Math.PI), lip: 1.2 });
      if (!hat) for (let i = -2; i <= 2; i++) onHead(S, HR, i * 15 + 3, 33, 1.15, q => { q.push(0, 0, 0, 0, 0, i * 5, [1.9, 3.6, 1.0]); q.add(K.sphere(16, 12), sh(c, .06)); q.pop(); }); },
    bun(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 38], [36, 28], [70, 6], [100, -10], [180, -36]]), t: (az, k) => 1.05 + .55 * Math.sin(k * Math.PI), lip: .9 });
      S.ball(0, 9.6, -3.6, 4.4, 3.9, 4.1, c); S.ring(0, 7.7, -3.1, 3.4, .55, "#ff8fb0", { rx: 78 }); [-1, 1].forEach(s => onHead(S, HR, s * 30, 42, 1.0, q => { q.push(0, 0, 0, 0, 0, s * 52, [2.6, 4.4, .9]); q.add(K.sphere(16, 12), sh(c, .25)); q.pop(); })); },
    pony(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 34], [30, 28], [60, 10], [92, -8], [140, -28], [180, -34]]), t: (az, k) => (hat ? .8 : 1.15) + .4 * Math.sin(k * Math.PI), lip: .9 });
      S.ring(0, -1.2, -9.6, 1.5, .6, "#ffd14a", { rx: 18 }); S.tube([[0, -1, -9.4], [0, -.6, -12.6], [0, -5, -14], [0, -9.4, -12.6]], 2.1, c, { seg: 14 }); S.ball(0, -4.6, -13.4, 2.7, 5, 2.5, c);
      [-1, 1].forEach(s => S.tube([[s * 7.7, 2.6, 4.6], [s * 8.7, -1.6, 4.4], [s * 8.4, -5, 4.8]], .85, c)); },
    twin(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 24], [34, 22], [54, 6], [86, -8], [140, -26], [180, -32]]), t: (az, k) => 1.2 + .5 * Math.sin(k * Math.PI), lip: 1 });
      for (let i = -2; i <= 2; i++) onHead(S, HR, i * 15, 33, 1.1, q => { q.push(0, 0, 0, 0, 0, i * 6, [1.9, 3.7, 1.0]); q.add(K.sphere(16, 12), sh(c, .07)); q.pop(); });
      [-1, 1].forEach(s => { S.ball(s * 9.9, 1.4, -2.4, 1.5, 1.5, 1.5, "#ff5a6e"); S.ball(s * 12.3, -2.6, -2.8, 2.8, 4.6, 2.7, c); S.cap([s * 12.6, -5.5, -2.8], [s * 11.2, -9, -2.6], 1.7, .4, c); }); },
    // 長直髮：中分，兩邊蓋過肩膀
    long(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 40], [16, 33], [34, 14], [48, -2], [62, -10], [180, -12]]), drop: line([[0, 0], [36, 0], [54, 8.5], [84, 11], [180, 13]]), tuck: .22, flare: .1, t: (az, k) => (hat ? .8 : 1.2) + .5 * Math.sin(k * Math.PI) + .08 * Math.sin(az * .32), lip: 1.1, na: 88 });
      if (!hat) [-1, 1].forEach(s => { onHead(S, HR, s * 17, 40, 1.05, q => { q.push(0, 0, 0, 0, 0, s * 38, [2.5, 5, 1.05]); q.add(K.sphere(18, 12), sh(c, .06)); q.pop(); }); onHead(S, HR, s * 38, 20, 1.05, q => { q.push(0, 0, 0, 0, 0, s * 26, [1.8, 4.6, .95]); q.add(K.sphere(18, 12), sh(c, .03)); q.pop(); }); }); },
    // 刺蝟頭
    spiky(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 37], [28, 33], [52, 20], [78, 1], [104, -13], [140, -32], [180, -36]]), t: hat ? .7 : 1.15, lip: .8 }); if (hat) return;
      [[-46, 42, 4.6, 2.5, -10, 2], [-24, 50, 5.6, 2.7, -8, 4], [2, 53, 6, 2.8, 4, 4], [27, 49, 5.4, 2.7, 12, 2], [50, 40, 4.4, 2.4, 12, -2], [-80, 40, 4.6, 2.7, -12, 4], [82, 40, 4.6, 2.7, 12, 4], [-20, 76, 6.4, 3, -30, 4], [40, 76, 6.4, 3, 30, 4], [180, 70, 6.2, 3, 0, -6], [130, 48, 5.2, 2.8, 8, -4], [-130, 48, 5.2, 2.8, -8, -4], [180, 34, 5, 2.8, 0, -8], [115, 14, 4, 2.4, 6, -8], [-115, 14, 4, 2.4, -6, -8], [155, 2, 4, 2.4, 4, -10], [-155, 2, 4, 2.4, -4, -10]].forEach(([a, e, l, w, da, de], i) => S.cap(hs(a, e, .1), hs(a + da, e + de, l), w, .28, i % 3 ? c : sh(c, .05), { seg: 14 })); },
    // 全部往後梳的油頭
    slick(S, c, hat){ hairCap(S, c, { R: HR, el: line([[0, 45], [22, 42], [46, 27], [72, 4], [98, -12], [140, -33], [180, -37]]), t: (az, k) => hat ? .7 : .95 + .95 * Math.sin(k * Math.PI) * Math.max(.3, Math.cos(az * D * .5)), lip: .95 }); if (hat) return;
      [-50, -30, -10, 10, 30, 50].forEach(a => S.tube([50, 62, 76, 90, 106, 124, 142].map(e => e > 90 ? hs(180 - a * .8, 180 - e, 1.72) : hs(a, e, 1.72)), .24, sh(c, i2(a)), { n: 26, seg: 6 })); },
    // 禿頂：只剩兩邊和後腦，頭頂留幾條
    balding(S, c, hat){ const g = [[18, 66, 294], [8, 62, 298], [-6, 74, 286], [-18, 96, 264], [-32, 124, 236]]; patch(S, hs, g, c, { t: 1.25, lift: -.1, nu: 44, nv: 3 }); [-1, 1].forEach(s => { S.ball(...hs(s * 74, 4, .2), 1.1, 3.6, 2.6, c, { ry: s * 74 }); S.ball(...hs(s * 96, -4, .3), 1.2, 3.9, 3.4, c, { ry: s * 96 }); });
      if (!hat) [[62, .26], [52, .24], [72, .22]].forEach(([e, w], i) => S.tube([-72, -44, -14, 16, 42].map(a => hs(a, e + 14 * Math.cos(a * D) - i, .18)), w, c, { n: 22, seg: 6 })); },
    bald(){}
  };
  const i2 = a => a % 20 ? -.16 : -.1;
  const HATS = {
    fedora(S, c){ const b = mix(c, "#000000", .45); S.push(0, 3.6, -.8, 0, -13);
      S.lathe(0, 0, 0, [[7.6, -.1], [10.5, -.35], [12.9, .15], [13.4, .75], [12.9, 1.1], [10.4, .55], [8.2, .8]], c, { seg: 48, fn: v => { v.y += Math.pow(Math.abs(v.x) / 13, 2) * 1.5 - Math.max(0, v.z) / 13 * .5; } });
      S.lathe(0, .3, 0, [[8.9, 0], [8.8, 2.2], [8.4, 5.4], [7.6, 7.8], [6.2, 9], [3.4, 9.2], [0, 8.9]], c, { seg: 48, fn: v => { const h = K.clamp(v.y / 9, 0, 1), f = Math.max(0, v.z) / 8.5; v.x *= 1 - .3 * h * h * f; v.y -= 1.9 * h * h * h * Math.exp(-Math.pow(v.x / 2.6, 2)) * (v.z > -4 ? 1 : .4); } });
      S.lathe(0, .3, 0, [[9.05, .3], [9.12, 1], [9.0, 2.6], [8.7, 2.7]], b, { seg: 48 }); S.pop(); },
    police(S, c){ S.push(0, 3.4, -.6, 0, -11);
      S.lathe(0, 0, 0, [[9.3, -.2], [9.5, .4], [9.5, 2.8], [9.2, 3.2]], "#f4f6fb", { seg: 48 });
      S.lathe(0, 2.6, 0, [[9.3, 0], [11.4, 2.2], [11.6, 3.2], [10.6, 4.2], [6, 5.4], [0, 5.7]], c, { seg: 48, fn: v => { v.y += v.z * .1; } });
      S.lathe(0, .1, .6, [[8.9, .5], [11, .1], [13, -1], [13.1, -.6], [11, .7], [8.9, 1.2]], "#20283c", { seg: 30, a0: -62, a1: 62, mat: "gloss" });
      onHead(S, [10.6, 9, 10.6], 0, 24, .1, q => { q.plate(0, -.6, 0, Array.from({ length: 10 }, (_, i) => { const a = i * 36 * D + Math.PI / 2, r = i % 2 ? .95 : 2; return [Math.cos(a) * r, Math.sin(a) * r]; }), .7, "#ffc83a", { mat: "gold" }); }); S.pop(); }
  };

  // 表情：眉毛、嘴（心情變了就換一組）
  function express(P, L, M){ const c = L.brow || mix(L.hair, "#000000", .12), out = [], lip = "#8c342c", bang = !L.hat && !L.hood && /bob|twin/.test(L.hairStyle);      // 瀏海蓋到眉毛：眉毛畫在頭髮上面，表情才看得清楚
    out.push(P.put("brow", S => { S.push(0, HY, 0); if (!L.sunglasses || M.m) [-1, 1].forEach(s => onHead(S, HR, s * 22, (bang ? 11 : 13) + (L.glasses || L.sunglasses ? 5 : 0) + (M.in + M.out) * 3.4, bang ? .75 : .05, q => q.tube([[-1.3, -.18, -.1], [0, .28, .05], [1.3, -.18, -.1]], .38, c), s * (M.out - M.in) * 14));
      if (M.bag) [-1, 1].forEach(s => onHead(S, HR, s * 21, -18, .02, q => q.tube([[-1.15, .3, -.05], [0, -.1, .02], [1.15, .3, -.05]], .2, mix(P.look.skin, "#7a4a78", .42)))); S.pop(); }));
    if (!L.mask) out.push(P.put("mouthA", S => { S.push(0, HY, L.beard ? 1.3 : 0); onHead(S, HR, 0, -24, .08, q => { if (M.m === "o"){ q.ball(0, -.1, -.1, .95, 1.2, .42, "#7a231f"); q.ball(0, -.6, .14, .6, .5, .25, "#ff7d74"); } else q.tube(MOUTH[M.m].map(([x, y]) => [x, y, -Math.abs(x) * .07]), .25, lip); }); S.pop(); }));
    return out; }

  // 身體：車床轉出來，前面貼衣領、扣子
  const COAT = [[0, -4.6], [6.4, -4.6], [6.9, -4.1], [6.8, -2.6], [6.1, .6], [5.6, 3.4], [5.2, 6.2], [4.4, 8.6], [3, 10], [1.8, 10.6], [0, 10.7]];
  const SHIRT = [[0, -1.6], [4.7, -1.6], [5.3, -.9], [5.3, 1], [5.2, 4], [4.9, 6.4], [4.2, 8.6], [2.9, 10], [1.8, 10.6], [0, 10.7]];
  const DRESS = [[0, -5.2], [7.4, -5.2], [7.9, -4.7], [7.2, -2], [6, 1.2], [5.3, 4], [4.9, 6.4], [4.2, 8.6], [2.9, 10], [1.8, 10.6], [0, 10.7]];
  function person(P, L){
    const skin = L.skin || "#ffcfa6", hat = L.hat && (HATS[L.hat] || ((S, c) => WEAR.HAT[L.hat](S, c, 1))), rain = !!L.coat && L.cut === "rain", cut = !rain && L.coat && L.cut, long = !!L.coat && !cut, main = L.coat || L.top, prof = L.skirt && !L.gown ? DRESS : long ? COAT : SHIRT, sx = L.wide || 1, sz = .86 * (L.wide || 1), surf = bodySurf(prof, sx, sz);
    P.put("head", S => { headShape(S, skin); });
    P.put("neck", S => S.cyl(0, -1.4, 0, 2.3, 2.3, 3, skin, { mat: "skin" }));
    if (!WEAR.noface(L)) face(P, L, skin);      // 看不到臉的人：只有一個影子
    P.put("head", S => { S.push(0, HY, 0); (HAIR[L.hairStyle] || HAIR.short)(S, L.hair, !!hat || !!L.hood); if (hat) hat(S, L.hatColor || "#8a5a34"); S.pop(); });
    P.put("torso", S => {
      S.lathe(0, 0, 0, prof, main, { seg: 44, sx, sz, mat: L.bare ? "skin" : undefined }); if (L.skirt && !long && !L.raincoat && !L.floral && L.bottom && L.bottom !== main) S.lathe(0, 0, 0, [[0, -5.3], [7.5, -5.3], [8.05, -4.7], [7.34, -2], [6.16, 1.1], [5.9, 1.6], [0, 1.6]], L.bottom, { seg: 44, sx, sz });      // 裙子跟上衣不同色
      const dk = mix(main, "#000000", .22);
      if (rain) WEAR.slicker(S, surf, L, patch, y => y, dk);
      else if (long || cut === "suit"){                                 // 外套：裡面的襯衫、領帶、領子、扣子、腰帶
        patch(S, surf, [[9.7, -30, 30], [8, -21, 21], [5.4, -10, 10], [3.4, -1.5, 1.5]], L.top, { t: .16, lift: .12 });
        if (L.tie) patch(S, surf, [[9.2, -6, 6], [8.5, -8, 8], [7.8, -4.5, 4.5], [5.6, -7.5, 7.5], [4, -1, 1]], L.tie, { t: .4, lift: .3 });
        [-1, 1].forEach(s => { const m = (a, b) => s < 0 ? [a * -1, b * -1] : [b, a]; const q = rows => rows.map(([y, a, b]) => s < 0 ? [y, -b, -a] : [y, a, b]);
          patch(S, surf, q([[9.9, 28, 60], [8.4, 19, 52], [6.6, 14, 44], [5.2, 9, 20], [4.2, 3, 8]]), L.lapel || mix(main, "#ffffff", .12), { t: .55, lift: .25 }); });
        if (cut) WEAR.suit(S, surf, L, patch, y => y, dk); else patch(S, surf, [[3.5, -1.2, .3], [-4, -1.2, .3]], dk, { t: .12, lift: .06, nu: 2 });
        if (long && L.belt !== false && !L.lab){ S.lathe(0, 0, 0, [[surf(90, 1.2)[0] / sx + .05, .4], [surf(90, 1.2)[0] / sx + .5, .7], [surf(90, 2.4)[0] / sx + .55, 2.2], [surf(90, 2.4)[0] / sx + .05, 2.5]], dk, { seg: 44, sx, sz }); const b = surf(0, 1.4, .6); S.box(b[0], b[1] - 1.05, b[2], 2.6, 2.1, .7, "#ffcf5a", { r: .35, mat: "gold" }); }
        if (L.lab){ [[-26, -2], [26, -2]].forEach(([az, y]) => patch(S, surf, [[y + 1.6, az - 14, az + 14], [y - 1.4, az - 13, az + 13]], mix(main, "#7fb4e0", .22), { t: .25 })); patch(S, surf, [[7, 24, 44], [4.8, 24, 44]], mix(main, "#7fb4e0", .22), { t: .25 }); const p = surf(36, 7.2, .5); S.cap([p[0], p[1] - .4, p[2]], [p[0], p[1] + 1.2, p[2]], .32, .32, "#2f8fe8"); }
        if (long) [[-1.6], [-3.4]].concat(L.lab ? [[1.6]] : []).forEach(([y]) => { const b = surf(-5, y, .35); S.ball(...b, .5, .5, .3, L.lab ? "#9ec6e6" : dk); });
      } else if (cut) WEAR.jacket(S, surf, L, patch, y => y, dk, { neck: 1.1 });
      else if (L.uniform){
        [-1, 1].forEach(s => { const q = rows => rows.map(([y, a, b]) => s < 0 ? [y, -b, -a] : [y, a, b]); patch(S, surf, q([[10, 6, 44], [8.4, 4, 34], [7.4, 3, 12]]), mix(main, "#ffffff", .16), { t: .45, lift: .2 });
          patch(S, surf, q([[7, 18, 42], [4.8, 18, 42]]), mix(main, "#ffffff", .12), { t: .3 }); S.box(s * 4.6, 9, 0, 3, .7, 2.6, "#ffc83a", { r: .3, mat: "gold" }); });
        patch(S, surf, [[9.4, -5, 5], [8.6, -7, 7], [7.8, -4, 4], [4.6, -6.5, 6.5], [3, -1, 1]], "#1f2b4d", { t: .4, lift: .28 });
        const b = surf(32, 7.6, .6); S.push(...b, 28, -14); S.plate(0, -.2, 0, Array.from({ length: 10 }, (_, i) => { const a = i * 36 * D + Math.PI / 2, r = i % 2 ? .6 : 1.25; return [Math.cos(a) * r, Math.sin(a) * r]; }), .5, "#ffd24a", { mat: "gold" }); S.pop();
        S.lathe(0, 0, 0, [[5.3, -.9], [5.9, -.6], [5.95, .9], [5.3, 1.2]], "#1d2334", { seg: 44, sx, sz }); const k = surf(0, .1, .7); S.box(k[0], k[1] - .85, k[2], 2.5, 1.8, .6, "#ffc83a", { r: .3, mat: "gold" });
      } else if (L.raincoat){
        patch(S, surf, [[9.9, -2, 1], [-4.6, -2, 1]], dk, { t: .2, nu: 2, lift: .12 }); [7.4, 4.4, 1.4, -1.6].forEach(y => { const b = surf(-3, y, .5); S.ball(...b, .75, .75, .45, "#ffffff"); });
        S.ring(0, 9.7, -.4, 4.1, 1.35, mix(main, "#ffffff", .15), { rx: 84, sy: .92 }); [[-30], [30]].forEach(([az]) => patch(S, surf, [[.4, az - 15, az + 15], [-2.8, az - 13, az + 13]], mix(main, "#ffffff", .2), { t: .35 }));
      } else if (L.floral){
        const F = ["#ffffff", "#ffe07a", "#ff9ec4"]; let i = 0; for (let y = -3.6; y < 9; y += 2.5) for (let az = -170 + (i % 2) * 17; az < 190; az += 34){ const b = surf(az, y, .05), c = F[i % 3]; S.push(...b, Math.atan2(b[0], b[2]) / D, 0); for (let k = 0; k < 5; k++){ const a = k * 72 * D; S.ball(Math.cos(a) * .52, Math.sin(a) * .52, .02, .46, .46, .18, c, { a: 10, b: 6 }); } S.ball(0, 0, .12, .34, .34, .18, "#ffb52e", { a: 8, b: 6 }); S.pop(); i++; }
        [-1, 1].forEach(s => { const q = rows => rows.map(([y, a, b]) => s < 0 ? [y, -b, -a] : [y, a, b]); patch(S, surf, q([[10.1, 6, 60], [8.6, 3, 40], [7.6, 2, 10]]), mix(main, "#ffffff", .55), { t: .4, lift: .2 }); });
        S.ring(0, 9.4, .4, 3.4, .42, "#fff6e0", { rx: 74 });
      }
      if (L.pack){ S.box(0, .6, -6.6, 9.2, 9, 4.4, L.pack, { r: 1.9 }); S.box(0, 1.2, -9.1, 6.4, 3.8, 1.4, mix(L.pack, "#ffffff", .2), { r: .7 }); S.box(0, 5.9, -8.6, 7.6, 2.8, 1.1, mix(L.pack, "#ffffff", .1), { r: .5 }); S.box(0, 4.6, -9.4, 1.5, 1.4, .6, "#ffd24a", { r: .25, mat: "gold" });
        [-1, 1].forEach(s => S.tube([[s * 3.2, 9.6, -3.4], [s * 3.5, 10, .4], [s * 3.5, 7.4, 4.3], [s * 3.9, 3.4, 4.8], [s * 4.8, .8, 1.6]], .62, mix(L.pack, "#000000", .12))); }
      if (L.scarf) S.ring(0, 9.7, 0, 3.7, 1.25, L.scarf, { rx: 86 });
    });
    if (!long && !L.skirt && !L.raincoat) P.put("hips", S => S.pad(0, -2.4, 0, 9.6, 4.2, 8, L.bottom, { e1: .8, e2: .9 }));
    // 手、腳
    const FOOT = [4.6, 6.6, -1.8, .9];
    [["F", -1], ["B", 1]].forEach(([k, s]) => {
      const sl = L.coat || L.sleeve || L.top, gl = L.bareh !== k && L.gloves, hand = gl || skin, hm = gl ? "plain" : "skin";
      P.put("sh" + k, S => S.cap([0, .2, 0], [0, -P.d.ua, 0], 2.25, 2.0, sl, { mat: L.bare ? "skin" : undefined })); P.put("el" + k, S => { if (L.bare) return S.cap([0, 0, 0], [0, -P.d.fa + .6, 0], 1.9, 1.6, skin, { mat: "skin" }); if (WEAR.rolled(L, k)){ S.cap([0, 0, 0], [0, -P.d.fa + .7, 0], 1.7, 1.55, skin, { mat: "skin" }); [-.3, -1.3].forEach((y, i) => S.ring(0, y, 0, 1.62, .72, mix(sl, "#ffffff", .12 + i * .12), { rx: 90 })); return; } S.cap([0, 0, 0], [0, -P.d.fa + .9, 0], 2.0, 1.95, sl); S.ring(0, -P.d.fa + .3, 0, 1.55, .55, cut === "suit" ? "#fffaf0" : long || L.uniform ? mix(sl, "#000000", .16) : mix(sl, "#ffffff", .3), { rx: 90 }); });
      P.put("ha" + k, S => { S.ball(0, -1.1, 0, 1.75, 1.85, 1.65, hand, { mat: hm }); S.ball(-s * 1.15, -.7, .95, .72, .95, .72, hand, { mat: hm }); });
      const pant = L.skirt || L.raincoat ? (L.legs || skin) : L.bottom, pm = pant === skin ? "skin" : "plain";
      P.put("hp" + k, S => S.cap([0, 0, 0], [0, -P.d.th, 0], 2.55, 2.3, pant, { mat: pm })); P.put("kn" + k, S => S.cap([0, 0, 0], [0, -P.d.sh + .4, 0], 2.3, 2.2, pant, { mat: pm }));
      P.put("ft" + k, S => { if (L.flip) return WEAR.flip(S, L.flip, skin, FOOT); const c = L.shoes || "#5a3524"; if (L.raincoat || L.boots){ S.cyl(0, -.3, 0, 2.7, 2.75, 3, c, { r: .5 }); } S.pad(0, -1.8, .9, 4.6, 2.9, 6.6, c, { e1: .8, e2: .85 }); S.pad(0, -1.85, .9, 4.9, 1.0, 6.9, mix(c, "#ffffff", .72), { e1: .5, e2: .85 }); });
    });
    WEAR.round(P, L, { R: HR, HY, hs, surf, sx, sz, k: 1, hand: 1.66, foot: FOOT, neck: 1, arm: 1.95, leg: [2.25, 0], print: [.8, 4, 1.12], over: long ? .95 : .45, lip: -24, eye: 26, brow: [47, 15], nose: .5, low: long ? -4.6 : -5.2, skirt: long || L.skirt || L.raincoat ? null : { r0: 5.5, r1: 6.5, len: 5.4, sx, sz: sz * 1.02 }, m: { cloth: "plain", metal: "gold", blush: "blush", wet: "eye" } });
    // 道具
    P.prop("lens", "haF", S => { S.push(0, -1.6, .8, 0, 62); S.cap([0, -1.5, 0], [0, 2.8, 0], .58, .5, "#8a4b2c"); S.ring(0, 5.9, 0, 3, .55, "#ffcf5a", { mat: "gold" }); S.push(0, 5.9, 0, 0, 0, 0, [2.8, 2.8, .3]); S.add(K.sphere(24, 10), "#cdeeff", { mat: "glass" }); S.pop(); S.pop(); });
    P.handset(S => { S.box(0, -3.6, 0, 1, 7, 3.2, "#3d4f86", { r: .45 }); S.box(.12, -3.95, 0, .7, 7.7, 3.9, "#d5deee", { r: .35 }); S.ball(-.5, 2, .5, .35, .42, .42, "#dfe8ff"); }, { x: -.4, y: -.6, z: 3 });
    P.prop("note", "haB", S => { S.push(-1.4, -1.2, 1.4, 0, -60, 0); S.box(0, -.2, 0, 5.2, .6, 6.6, "#ffcf5a", { r: .25 }); S.box(0, .3, 0, 4.6, .3, 6, "#ffffff", { r: .1 }); S.pop(); });
    if (L.hold) L.hold(P);
  }
  const phys = (o) => new K.T.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .55, clearcoatRoughness: .28, envMapIntensity: .75, ...o });
  window.STYLES = window.STYLES || {};
  STYLES.toy = {
    id: "toy", dims: { th: 3.7, sh: 3.5, an: 1.8, hx: 2.7, tH: 10, sy: 8.1, sx: 4.9, sz: 0, ua: 3.7, fa: 3.7, ny: 0, out: 17, blob: 18, ik: { ear: [-9.6, 16.4, 2.2], chin: [-3.4, 10.6, 8.2] }, hood: [1.2, -1.6, 2.8] }, chin: -10, raise: 26, stride: 34, swing: 34, waddle: 3.4, bounce: .9, twist: 7, walkLean: 2, person, express,
    mats: { plain: phys(), skin: phys({ roughness: .5, clearcoat: .25, sheen: .4, sheenColor: new K.T.Color("#ff9d80"), sheenRoughness: .5 }), blush: new K.T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), eye: phys({ roughness: .12, clearcoat: 1, clearcoatRoughness: .05 }), gloss: phys({ roughness: .18, clearcoat: 1 }), gold: phys({ metalness: .55, roughness: .3 }),
      glow: new K.T.MeshBasicMaterial({ vertexColors: true }), glass: new K.T.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .28, roughness: .05, clearcoat: 1, depthWrite: false }) }
  };
})();
