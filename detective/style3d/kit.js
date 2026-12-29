/* =========================================================
   3D 畫圖工具（畫風樣本用，之後整個遊戲也用這一套）
   - 所有東西都用程式砌出來（沒有外部模型、沒有貼圖檔），每個頂點自己帶顏色
   - Soup：一直加形狀，最後合成很少的幾個 mesh（iPad 才跑得順）
   - 座標：x 向右、y 向上、z 向鏡頭；單位＝舊畫面的 1 格（人高約 40）
     舊的房間座標 (x, y) → 這裡的 (x, z = y - 牆高)，走得到哪裡、東西站哪裡完全不用改
   ========================================================= */
const K = (() => {
  const T = THREE, D = Math.PI / 180;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const colorCache = new Map();
  // 顏色字串 → 線性色彩（頂點顏色要用線性）
  function C(c){ if (Array.isArray(c)) return c; let v = colorCache.get(c); if (!v){ const k = new T.Color(c); v = [k.r, k.g, k.b]; colorCache.set(c, v); } return v; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  // 顏色字串加工（sRGB 裡混）：mix("#fff", "#000", .3)、sh("#abc", -.2) 變暗、sh(c, .2) 變亮
  const rgb = h => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(q => q + q).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const hx = a => "#" + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hx(p.map((v, i) => lerp(v, q[i], k))); };
  const sh = (c, k) => k < 0 ? mix(c, "#000000", -k) : mix(c, "#ffffff", k);
  // 臉頰的紅：很暗的臉（黑影裡看不清楚的人）只剩一點點
  const cheek = (skin, c, k) => mix(skin, c, Math.max(...rgb(skin)) < 90 ? k * .1 : k);
  // 固定的亂數（每次畫出來都一樣）
  function rng(seed){ let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ---------- 基本形狀 ---------- */
  const geoCache = new Map();
  const cached = (k, f) => { let g = geoCache.get(k); if (!g){ g = f(); geoCache.set(k, g); } return g; };
  // 圓角方塊：中心在原點
  function rbox(w, h, d, r, s){
    r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); if (r < 0.01){ r = 0; s = 0; }
    const P = [], N = [], U = [], I = [];
    const half = [w / 2, h / 2, d / 2];
    // 六個面：u 軸、v 軸、法線軸、u 的方向、法線方向
    const F = [[0, 1, 2, 1, 1], [0, 1, 2, -1, -1], [2, 1, 0, -1, 1], [2, 1, 0, 1, -1], [0, 2, 1, 1, 1, -1], [0, 2, 1, 1, -1, 1]];
    F.forEach(([ua, va, na, us, ns, vs]) => { vs = vs || 1; const base = P.length / 3, n = 2 * s + 2;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){
        const du = s ? (i <= s ? -1 + i / s : (i - s - 1) / s) : 0, dv = s ? (j <= s ? -1 + j / s : (j - s - 1) / s) : 0;
        const su = i <= s ? -1 : 1, sv = j <= s ? -1 : 1, v = [0, 0, 0], q = [0, 0, 0];
        const l = Math.hypot(du, dv, 1);
        q[ua] = du / l * us; q[va] = dv / l * vs; q[na] = ns / l;
        v[ua] = (su * (half[ua] - r)) * us + q[ua] * r; v[va] = (sv * (half[va] - r)) * vs + q[va] * r; v[na] = ns * (half[na] - r) + q[na] * r;
        P.push(...v); N.push(...q); U.push(v[ua] * us, v[va] * vs); }
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++){ const a = base + j * n + i, b = a + 1, c = a + n, e = c + 1; I.push(a, b, e, a, e, c); } });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }
  const Q = { k: 1 }, qs = (n, lo) => Math.max(lo, Math.round(n * Q.k));
  const sphere = (a, b) => { a = qs(a, 8); b = qs(b, 6); return cached("s" + a + "," + b, () => new T.SphereGeometry(1, a, b)); };
  // 超橢圓球：e1/e2 越小越方（靠墊、麵包、軟軟的方塊）
  function pill(e1, e2, a = 24, b = 16){ a = Math.max(12, Math.round(a * Q.k / 4) * 4); b = Math.max(8, Math.round(b * Q.k / 2) * 2); return cached(`p${e1},${e2},${a},${b}`, () => { const g = new T.SphereGeometry(1, a, b), p = g.attributes.position, n = g.attributes.normal, f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ph = Math.asin(clamp(y, -1, 1)), th = Math.atan2(z, x), cp = Math.cos(ph);
      p.setXYZ(i, f(cp, e1) * f(Math.cos(th), e2), f(Math.sin(ph), e1), f(cp, e1) * f(Math.sin(th), e2));
      const nx = f(cp, 2 - e1) * f(Math.cos(th), 2 - e2), ny = f(Math.sin(ph), 2 - e1), nz = f(cp, 2 - e1) * f(Math.sin(th), 2 - e2), l = Math.hypot(nx, ny, nz) || 1; n.setXYZ(i, nx / l, ny / l, nz / l); }
    return g; }); }

  /* ---------- 形狀收集器 ---------- */
  class Soup {
    constructor(o){ o = o || {}; this.R = o.r ?? 1; this.seg = o.seg ?? 2; this.b = {}; this.m = new T.Matrix4(); this.st = []; this.cur = "plain"; this.jit = o.jit || 0; this.rnd = rng(o.seed || 7); }
    use(name){ this.cur = name; return this; }
    // 在現在的座標系裡報一個位置（證物、小細節的 id）：遊戲用來放星星、認點擊
    mark(id, x = 0, y = 0, z = 0){ const v = V(x, y, z).applyMatrix4(this.m); (this.marks = this.marks || {})[id] = [v.x, v.y, v.z]; return this; }
    // 座標系：push(x, y, z, 轉 y, 轉 x, 轉 z, 大小)，畫完 pop()
    push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1){ this.st.push(this.m.clone());
      const q = new T.Quaternion().setFromEuler(new T.Euler(rx * D, ry * D, rz * D, "YXZ")), sc = Array.isArray(s) ? V(...s) : V(s, s, s);
      this.m.multiply(new T.Matrix4().compose(V(x, y, z), q, sc)); return this; }
    pop(){ this.m = this.st.pop(); return this; }
    in(x, y, z, ry, rx, rz, f){ this.push(x, y, z, ry, rx, rz); f(this); return this.pop(); }
    // 加一個幾何：c＝顏色；o：{ c2 底部顏色（由下到上漸變）, fn 變形, mat 哪一種材質, m 額外矩陣 }
    add(g, c, o){ o = o || {}; const name = o.mat || this.cur, B = this.b[name] || (this.b[name] = { p: [], n: [], c: [], u: [], i: [], k: 0 });
      let P = g.attributes.position, N = g.attributes.normal; const U = g.attributes.uv, n = P.count, M = this.m.clone(); if (o.m) M.multiply(o.m);
      if (o.fn){ g = g.clone(); P = g.attributes.position; const v = V(0, 0, 0); for (let i = 0; i < n; i++){ v.fromBufferAttribute(P, i); o.fn(v, i); P.setXYZ(i, v.x, v.y, v.z); } smoothNormals(g); N = g.attributes.normal; }
      const e = M.elements, nm = new T.Matrix3().getNormalMatrix(M).elements, neg = M.determinant() < 0;
      const c1 = typeof c === "function" ? null : C(c), c2 = o.c2 ? C(o.c2) : null; let y0 = 0, y1 = 1;
      if (c2){ y0 = 1e9; y1 = -1e9; for (let i = 0; i < n; i++){ const y = P.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; } if (y1 - y0 < 1e-6) y1 = y0 + 1; }
      for (let i = 0; i < n; i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = N.getX(i), b = N.getY(i), d = N.getZ(i);
        B.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
        const nx = nm[0] * a + nm[3] * b + nm[6] * d, ny = nm[1] * a + nm[4] * b + nm[7] * d, nz = nm[2] * a + nm[5] * b + nm[8] * d, l = Math.hypot(nx, ny, nz) || 1; B.n.push(nx / l, ny / l, nz / l);
        if (c1){ if (c2){ const k = o.pow ? Math.pow((y - y0) / (y1 - y0), o.pow) : (y - y0) / (y1 - y0); B.c.push(lerp(c2[0], c1[0], k), lerp(c2[1], c1[1], k), lerp(c2[2], c1[2], k)); } else B.c.push(c1[0], c1[1], c1[2]); }
        else { const q = C(c(x, y, z, i)); B.c.push(q[0], q[1], q[2]); }
        B.u.push((U ? U.getX(i) : 0) + (o.uo ? o.uo[0] : 0), (U ? U.getY(i) : 0) + (o.uo ? o.uo[1] : 0)); }
      const I = g.index; const m = I ? I.count : n;
      for (let i = 0; i < m; i += 3){ const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, d = I ? I.getX(i + 2) : i + 2; if (neg) B.i.push(B.k + a, B.k + d, B.k + b); else B.i.push(B.k + a, B.k + b, B.k + d); }
      B.k += n; return this; }
    at(x, y, z, g, c, o){ this.push(x, y, z); this.add(g, c, o); return this.pop(); }

    /* 家具常用：全部以「底面中央」為準（x, y＝底, z） */
    box(x, y, z, w, h, d, c, o){ o = o || {}; const r = o.r !== undefined ? o.r : Math.min(this.R, w * .28, h * .28, d * .28), s = o.seg ?? (r < .12 ? 1 : this.seg);
      const g = cached(`b${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)},${r.toFixed(2)},${s}`, () => rbox(w, h, d, r, s)); return o.ry ? this.push(x, y + h / 2, z, o.ry).add(g, c, o).pop() : this.at(x, y + h / 2, z, g, c, o); }
    // 軟墊
    pad(x, y, z, w, h, d, c, o){ o = o || {}; this.push(x, y + h / 2, z, 0, 0, 0, [w / 2, h / 2, d / 2]); this.add(pill(o.e1 ?? .45, o.e2 ?? .35, o.a || 28, o.b || 16), c, o); return this.pop(); }
    ball(x, y, z, rx, ry, rz, c, o){ o = o || {}; ry = ry ?? rx; rz = rz ?? rx; this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0, [rx, ry, rz]); this.add(sphere(o.a || 24, o.b || 16), c, o); return this.pop(); }
    // 車床：pts＝[半徑, 高]…；sx、sz 壓扁
    lathe(x, y, z, pts, c, o){ o = o || {}; const g = latheGeo(pts, qs(o.seg || 28, 10), o.a0, o.a1); this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0, [o.sx || 1, 1, o.sz || 1]); this.add(g, c, o); return this.pop(); }
    cyl(x, y, z, r0, r1, h, c, o){ o = o || {}; const b = Math.min(o.r ?? this.R * .5, r0 * .5, r1 * .5 || 1e9, h * .4); 
      return this.lathe(x, y, z, r1 <= .001 ? [[0, 0], [r0 - b, 0], [r0, b], [0.001, h]] : [[0, 0], [r0 - b, 0], [r0 - b * .3, b * .3], [r0, b], [r1, h - b], [r1 - b * .3, h - b * .3], [r1 - b, h], [0, h]], c, o); }
    // 兩點之間的圓管（手、腳、椅腳），兩端是半球
    cap(a, b, ra, rb, c, o){ o = o || {}; const p = V(...a), q = V(...b), d = q.clone().sub(p), L = d.length() || 1e-4, n = o.n || (Q.k < .8 ? 3 : 5), pts = [];
      for (let i = 0; i <= n; i++){ const t = i / n * Math.PI / 2; pts.push([Math.max(ra * Math.sin(t), i ? 1e-3 : 0), -ra * Math.cos(t)]); }
      if (o.mid) o.mid.forEach(([k, r]) => pts.push([r, L * k]));
      for (let i = 0; i <= n; i++){ const t = i / n * Math.PI / 2; pts.push([i === n ? 0 : rb * Math.cos(t), L + rb * Math.sin(t)]); }
      const M = new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)); if (o.flat) M.multiply(new T.Matrix4().makeScale(1, 1, o.flat));
      return this.add(latheGeo(pts, qs(o.seg || 16, 6)), c, { ...o, m: M }); }
    tube(pts, r, c, o){ o = o || {}; const cv = new T.CatmullRomCurve3(pts.map(p => V(...p)), !!o.closed, "centripetal"); this.add(new T.TubeGeometry(cv, qs(o.n || pts.length * 6, 6), r, qs(o.seg || 8, 5), !!o.closed), c, o);
      if (!o.closed && !o.open){ const a = pts[0], b = pts[pts.length - 1]; this.ball(...a, r, r, r, c, { a: 10, b: 8, mat: o.mat }); this.ball(...b, r, r, r, c, { a: 10, b: 8, mat: o.mat }); } return this; }
    ring(x, y, z, R, r, c, o){ o = o || {}; this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0, [o.sx || 1, o.sy || 1, o.sz || 1]); this.add(new T.TorusGeometry(R, r, qs(o.b || 10, 6), qs(o.a || 32, 12), (o.arc || 360) * D), c, o); return this.pop(); }
    // 平面形狀（x-y 平面，向 +z 有厚度 d），pts＝[x, y]… 或 T.Shape；bev＝圓邊
    plate(x, y, z, pts, d, c, o){ o = o || {}; const s = pts instanceof T.Shape ? pts : shape(pts, o.smooth); const bev = o.bev ?? Math.min(.25, d * .3);
      const g = new T.ExtrudeGeometry(s, { depth: Math.max(.01, d - bev * 2), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: o.bs || 2, curveSegments: o.cs || 10, steps: 1 }); g.translate(0, 0, bev);
      this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); this.add(g, c, o); return this.pop(); }
    // 貼地的一片（地板花紋、地毯）：x,z＝中央
    flat(x, y, z, w, d, c, o){ return this.at(x, y, z, cached("fl", () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), c, { ...(o || {}), m: new T.Matrix4().compose(V(0, 0, 0), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), ((o && o.ry) || 0) * D), V(w, 1, d)) }); }
    // 合成：mats[名稱] → mesh；out＝外框（漫畫用）
    build(mats, o){ o = o || {}; const G = new T.Group();
      for (const [name, B] of Object.entries(this.b)){ if (!B.k) continue; const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(B.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(B.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(B.c, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(B.u, 2)); g.setIndex(B.i);
        const mt = mats[name] || mats.plain, me = new T.Mesh(g, mt); const nos = name === "glow" || name === "glass" || name === "blob" || (mt.userData && mt.userData.noShadow);
        me.castShadow = !nos && o.cast !== false; me.receiveShadow = !(name === "glow" || name === "blob" || (mt.userData && mt.userData.noRecv)) && o.recv !== false; me.name = name; if (name === "blob") me.renderOrder = -1; G.add(me);
        if (mats.outline && !nos && name !== "noline" && !(mt.userData && mt.userData.noLine)){ const ol = new T.Mesh(g, mats["outline_" + name] || mats.outline); ol.name = "outline"; G.add(ol); } }
      return G; }
  }
  // 變形以後重算法線：同一個位置的頂點要一齊算，接縫才不會看到
  function smoothNormals(g){ g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, m = new Map();
    for (let i = 0; i < P.count; i++){ const k = Math.round(P.getX(i) * 500) + "," + Math.round(P.getY(i) * 500) + "," + Math.round(P.getZ(i) * 500); let e = m.get(k); if (!e) m.set(k, e = [0, 0, 0, []]); e[0] += N.getX(i); e[1] += N.getY(i); e[2] += N.getZ(i); e[3].push(i); }
    m.forEach(e => { const l = Math.hypot(e[0], e[1], e[2]) || 1; e[3].forEach(i => N.setXYZ(i, e[0] / l, e[1] / l, e[2] / l)); }); }
  function latheGeo(pts, seg, a0, a1){ const A0 = (a0 || 0) * D, A = ((a1 ?? 360) - (a0 || 0)) * D, n = pts.length, P = [], N = [], U = [], I = [], nor = [];
    for (let j = 0; j < n; j++){ const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], p = pts[j]; let x1 = p[0] - a[0], y1 = p[1] - a[1], x2 = b[0] - p[0], y2 = b[1] - p[1]; const l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2);
      if (l1 < 1e-5){ x1 = x2; y1 = y2; } if (l2 < 1e-5){ x2 = x1; y2 = y1; } const h1 = Math.hypot(x1, y1) || 1, h2 = Math.hypot(x2, y2) || 1; const nx = y1 / h1 + y2 / h2, ny = -(x1 / h1 + x2 / h2), l = Math.hypot(nx, ny) || 1; nor.push([nx / l, ny / l]); }
    for (let i = 0; i <= seg; i++){ const a = A0 + A * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < n; j++){ const [r, y] = pts[j]; P.push(r * s, y, r * c); N.push(nor[j][0] * s, nor[j][1], nor[j][0] * c); U.push(i / seg, j / (n - 1)); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++){ const a = i * n + j, b = a + n; I.push(a, b, b + 1, a, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
  // 點 → 形狀；smooth＝圓滑曲線
  function shape(pts, smooth){ const s = new T.Shape(); if (smooth){ const c = new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), true, "catmullrom", typeof smooth === "number" ? smooth : .5).getPoints(pts.length * 6); s.moveTo(c[0].x, c[0].y); c.slice(1).forEach(p => s.lineTo(p.x, p.y)); }
    else { s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); s.closePath(); } return s; }
  function rrect(w, h, r, x = 0, y = 0){ const s = new T.Shape(), a = x - w / 2, b = y - h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0); s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2); s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5); return s; }
  const circle = (r, x = 0, y = 0, n = 32) => { const s = new T.Shape(); s.absarc(x, y, r, 0, Math.PI * 2, false); return s; };
  const ellipse = (rx, ry, x = 0, y = 0) => { const s = new T.Shape(); s.absellipse(x, y, rx, ry, 0, Math.PI * 2, false, 0); return s; };

  /* ---------- 影子貼片（接觸地面那一點暗） ---------- */
  let blobT = null;
  function blobTex(){ if (blobT) return blobT; const n = 128, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"), im = g.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const x = Math.abs(i / (n - 1) * 2 - 1), y = Math.abs(j / (n - 1) * 2 - 1), f = v => { const k = clamp((1 - v) / .5, 0, 1); return k * k * (3 - 2 * k); }, a = f(Math.pow(Math.pow(x, 3) + Math.pow(y, 3), 1 / 3)); const k = (j * n + i) * 4; im.data[k + 3] = a * 255; }
    g.putImageData(im, 0, 0); blobT = new T.CanvasTexture(c); return blobT; }
  // 圓形的柔光（燈光光暈）
  let glowT = null;
  function glowTex(){ if (glowT) return glowT; const n = 128, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, "rgba(255,255,255,.55)"); r.addColorStop(.6, "rgba(255,255,255,.14)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, n, n); glowT = new T.CanvasTexture(c); glowT.colorSpace = T.SRGBColorSpace; return glowT; }
  // 自己畫的貼圖
  function canvasTex(w, h, f, o){ o = o || {}; const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); if (o.color !== false) t.colorSpace = T.SRGBColorSpace; if (o.repeat){ t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...[].concat(o.repeat, o.repeat).slice(0, 2)); } t.anisotropy = 4; if (o.pixel){ t.magFilter = T.NearestFilter; } return t; }

  // 布料、皮革、毛氈的細紋：在著色器裡用位置算出來的凹凸（不用貼圖檔；遠看會自動淡掉，不會閃）
  const NOISE = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
  const HT = { grainU: "(sin((vUW.y + n3(vec3(vUW.x * .1, vUW.y * .45, p.y * .2 + 3.)) * 5.) * 2.6) * .28 + n3(vec3(vUW.x * .35, vUW.y * 3.2, 1.)) * .65)", grainV: "(sin((vUW.x + n3(vec3(vUW.y * .1, vUW.x * .45, p.z * .2 + 3.)) * 5.) * 2.6) * .28 + n3(vec3(vUW.y * .35, vUW.x * 3.2, 1.)) * .65)", paper: "(n3(p * 7.) * .5 + n3(vec3(p.x * 2.2, p.y * 9., p.z * 2.2)) * .35)", plaster: "(n3(p * 2.6) * .6 + n3(p * 6.) * .4)", carpet: "(n3(p * 6.) * .6 + n3(p * 13.) * .5)", plank: "(sin((p.z + n3(vec3(p.x * .12, p.y, p.z * .5)) * 3.) * 4.4) * .3 + n3(vec3(p.x * .5, p.y * 5., p.z * 5.)) * .6)", weave: "(sin((p.x + p.z) * 16.) * sin(p.y * 16.) * .5 + n3(p * 4.) * .5)", twill: "(sin((p.x + p.y * 1.2 + p.z) * 19.) * .4 + n3(p * 5.) * .7)", felt: "(n3(p * 5.) * .7 + n3(p * 11.) * .5)", leather: "(n3(p * 4.) * .8)", wood: "(sin((p.y + n3(p * .5) * 1.6) * 5.) * .4 + n3(vec3(p.x * 6., p.y * .8, p.z * 6.)) * .5)" };
  const bumpy = (m, kind, amt, tint) => { m.userData.bump = kind; m.customProgramCacheKey = () => "bump-" + kind + amt + (tint || 0); m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP; varying vec2 vUW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = position; vUW = uv;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP; varying vec2 vUW;\n" + NOISE + "\nfloat hh(vec3 p){ return " + HT[kind] + "; }")
        .replace("#include <color_fragment>", "#include <color_fragment>\n{ float k = smoothstep(.55, .12, length(fwidth(vOP))); diffuseColor.rgb *= 1. + (hh(vOP) - .35) * float(" + (tint || .1) + ") * k; }")
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{ float k = smoothstep(.5, .1, length(fwidth(vOP))) * float(" + amt + "); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * (gl_FrontFacing ? 1. : -1.); vec2 dh = vec2(hh(vOP + dFdx(vOP)) - hh(vOP), hh(vOP + dFdy(vOP)) - hh(vOP)) * k; vec3 gr = sign(det) * (dh.x * r1 + dh.y * r2); normal = normalize(abs(det) * normal - gr); }"); }; return m; };

  return { Q, bumpy, T, D, V, C, clamp, lerp, mix, sh, cheek, rng, rbox, sphere, pill, Soup, shape, rrect, circle, ellipse, blobTex, glowTex, canvasTex, smoothNormals, latheGeo };
})();
