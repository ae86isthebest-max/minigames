/* =========================================================
   畫風的「造型語言」：同一件東西，五種畫風各自怎樣處理圓角、桌腳、櫃門、顏色
   家具（furn.js）、房間外殼（shell.js）、每一集的房間（caseN_3d.js）都只用這裡的方法，
   所以一間房間寫一次，五種畫風都能用。
   - 家具的原點＝地面中央，正面向 +z（鏡頭那邊），y 向上；1 單位＝舊畫面的 1 格，人高 44
   - 顏色：
       k.c("#a4683f")     自然的顏色 → 這種畫風的顏色
       "wood"、"red-2"    調色盤的名字，後面 -2＝暗兩成、+1＝亮一成
       "#ff0000"          直接給形狀用的 "#…" 不會再調
   ========================================================= */
const FORM = (() => {
  const { mix, sh, clamp } = K, T = K.T, D = Math.PI / 180;

  /* ---------- 顏色：自然色 → 每種畫風的顏色 ---------- */
  const toHsl = c => { const n = parseInt(c.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i; if (!d) return [0, 0, l];
    return [(a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, d / (1 - Math.abs(2 * l - 1)), l]; };
  const fromHsl = (h, s, l) => { h = (h % 360 + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1); const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2, q = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return "#" + q.map(v => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join(""); };
  const grey = (s, l) => s < .13 || (l < .3 && s < .3);
  const brown = (h, s, l) => h > 8 && h < 44 && s > .18 && s < .75 && l < .62;
  const TINT = {
    // 公仔：糖果色。深色提亮、顏色加鮮，木頭變成奶油焦糖色；黑色變成柔和的深藍灰
    toy(h, s, l){ if (l > .92) return [h, s, l]; if (grey(s, l)) return l < .3 ? [226, .2, .2 + l * .3] : [h || 220, s + .05, .34 + l * .66]; if (brown(h, s, l)) return [h + 6, .52 + s * .6, .53 + l * .3]; return [h, Math.min(1, s * 1.15 + .24), l < .8 ? .5 + l * .34 : l]; },
    film: (h, s, l) => [h, Math.min(1, s * 1.06), l],
    // 漫畫：飽和、乾淨
    comic(h, s, l){ if (l > .92) return [h, s, l]; if (grey(s, l)) return l < .3 ? [235, .26, .15 + l * .35] : [230, s + .1, l]; if (l > .8) return [h, s * 1.05, l]; const red = h < 14 || h > 346; return [red ? h - 7 : h, Math.min(1, (s * 1.32 + .14) * (red ? .9 : 1)), l + (.56 - l) * .28 + (red ? .05 : 0)]; },
    block(h, s, l){ if (l > .92) return [h, s, l]; if (grey(s, l)) return l < .3 ? [226, .18, .16 + l * .35] : [h || 215, s + .05, l + (.7 - l) * .2]; return [h, Math.min(1, s * 1.25 + .16), l + (.62 - l) * .34]; },
    paper(h, s, l){ if (l > .92) return [h, s, l]; if (grey(s, l)) return l < .3 ? [226, .2, .3 + l * .3] : [h || 215, s + .06, .36 + l * .62]; if (brown(h, s, l)) return [h + 5, .4 + s * .55, .52 + l * .32]; return [h, Math.min(1, s * 1.05 + .16), l < .8 ? .47 + l * .38 : l]; }
  };
  const tint = (id, c) => fromHsl(...TINT[id](...toHsl(c)));
  // 常用的顏色（自然色；每種畫風自己再調）
  const PAL = { wood: "#a4683f", wood2: "#8f5434", woodL: "#cf9a62", woodD: "#6e3f28", white: "#fffaf0", cream: "#f4e3c3", ivory: "#f7efdc", grey: "#a3a9b4", greyD: "#6d7482", steel: "#c6ced8", dark: "#2b3040", black: "#20232e", red: "#c8423a", orange: "#e2843a", yellow: "#f0b83f", green: "#4f9a58", mint: "#8fcdb0", teal: "#3f8f94", blue: "#3a74b8", sky: "#7fbfe6", navy: "#31486f", purple: "#7d5a9e", lilac: "#b79ad0", pink: "#e588a4", rose: "#b8433f", brown: "#7c4a2c", tan: "#d8b98a", leaf: "#3f9a55", leaf2: "#6fb050", leafD: "#2f7a4a", soil: "#5a3a26", stone: "#b9b0a2", stoneD: "#8d8578", brick: "#b5573f", terra: "#cf6f48", water: "#58b4e0", tea: "#3b8445", teaTip: "#a9d162" };
  // 某種畫風調出來不對的，直接指定（公仔的木頭是焦糖色，泥土要深一點才像泥土）
  const OWN = { toy: { soil: "#a36f4c", brown: "#a8683f", tea: "#4aa85c", teaTip: "#b4e06a" }, paper: { soil: "#a5785a", tea: "#5a9f62", teaTip: "#b9dd7c" } };
  // 金屬、紙、玻璃：每種畫風都用一樣的名字，直接指定
  const FIX = { gold: "#ffcf5a", paper: "#fffdf4", glass: "#d5effa", lamp: "#fff0c2", ink: "#2b2430" };

  /* ---------- 材質：樣本房間那一套，再補上房間要用的 ---------- */
  const arts = {};
  function art(st){ if (arts[st.id]) return arts[st.id]; const A = HALL.ART[st.id](st), M = A.mats, std = o => new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, ...o }), phy = o => new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, metalness: 0, ...o }), add = o => { for (const k in o) if (!M[k]) M[k] = o[k]; };
    if (st.id === "toy") add({ paint: phy({ roughness: .28, clearcoat: 1, clearcoatRoughness: .1 }), metal: phy({ metalness: .25, roughness: .3, clearcoat: .8 }), tile: phy({ roughness: .42, clearcoat: .5, clearcoatRoughness: .36 }), grass: K.bumpy(std({ roughness: 1 }), "carpet", .05, .12), rough: std({ roughness: .95 }), water: phy({ roughness: .08, clearcoat: 1 }) });
    else if (st.id === "film") add({ paint: phy({ roughness: .36, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .9 }), metal: std({ metalness: .7, roughness: .34, envMapIntensity: 1.1 }), tile: phy({ roughness: .42, clearcoat: .45, clearcoatRoughness: .34, envMapIntensity: .75 }), grass: K.bumpy(std({ roughness: 1 }), "carpet", .16, .42), rough: K.bumpy(std({ roughness: .95 }), "plaster", .06, .16), water: phy({ roughness: .05, clearcoat: 1, envMapIntensity: 1.3 }) });
    else if (st.id === "comic"){ const nl = m => { m.userData.noLine = true; return m; }; add({ paint: st.toon("#93a4e6", { hl: .4 }), metal: st.toon("#8f97cc", { hl: .5 }), tile: nl(st.toon("#93a4e6")), grass: nl(st.toon("#6f9fd0")), rough: nl(st.toon("#a58fd6")), water: nl(st.toon("#7f9be8")) }); }
    else add({ paint: std({ roughness: .35 }), metal: std({ metalness: .35, roughness: .4 }), tile: std({ roughness: .35 }), grass: std({ roughness: 1 }), rough: std({ roughness: .95 }), water: std({ roughness: .15 }) });
    // 圖片（海報、螢幕、窗外）：pic＝跟著房間的光，lit＝自己會亮
    const g = { map: null, vertexColors: false, side: T.FrontSide }; M.pic0 = st.id === "comic" ? new T.MeshBasicMaterial({ ...g, toneMapped: false }) : new T.MeshStandardMaterial({ ...g, roughness: .75 }); M.lit0 = new T.MeshBasicMaterial({ ...g, toneMapped: false });
    return arts[st.id] = A; }

  /* ---------- 五種畫風的基本數字 ---------- */
  const DIM = { toy: { r: 1.7, k: .47, seg: 3, rod: 1.3, top: 3.2, leg: 3.4, knob: "#fff4d8" }, film: { r: .5, k: .3, seg: 2, rod: 1, top: 2.1, leg: 2.4, knob: "#ffcf5a" }, comic: { r: .45, k: .3, seg: 2, rod: 1.1, top: 2.2, leg: 2.6, knob: "#ffcf5a" }, block: { r: .55, k: .3, seg: 2, rod: 1.15, top: 2.8, leg: 3.4, knob: "#fff3d6" }, paper: { r: .6, k: .3, seg: 1, rod: 1.05, top: 2.4, leg: 2.6, knob: "#ffcf5a" } };

  class Kit {
    constructor(st, R, o){ const A = art(st); Object.assign(this, { st, id: st.id, A, R: R || {}, o: o || {}, dim: DIM[st.id], ticks: [], lamps: [], glow: [], doors: [], marks: {}, pics: [], pal: {} });
      this.w = this.R.w || 0; this.wall = this.R.wall || 0; this.d = (this.R.h || 0) - this.wall; this.G = new T.Group(); this.N = new T.Group(); this.into = this.G; this.rnd = K.rng(17); this.S = this.main = this.soup(); this.near0 = this.soup(); this.hang0 = this.soup(); this.tall0 = this.soup(); this.H = new T.Group(); this.front0 = this.soup(); this.X = new T.Group(); if (OVER[st.id]) Object.assign(this, OVER[st.id]); }
    soup(){ return new K.Soup({ r: this.A.r, seg: this.A.seg }); }
    // 每種畫風各自的數值：公仔、電影、漫畫（積木跟漫畫、紙雕跟公仔）
    v(toy, film, comic){ return this.id === "toy" || this.id === "paper" ? toy : this.id === "film" ? film : comic ?? film; }
    get toy(){ return this.id === "toy"; } get film(){ return this.id === "film"; } get comic(){ return this.id === "comic"; }

    /* ---------- 顏色、材質 ---------- */
    c(c, k){ if (typeof c === "object") c = c[this.id] || c._; if (c[0] === "=") return k ? sh(c.slice(1), k) : c.slice(1);      // "=#…"：這個顏色不調，照用
      const key = c + (k || ""); let v = this.pal[key]; if (v) return v;
      if (c[0] === "#") v = tint(this.id, c); else { const m = /^([a-zA-Z]+\d?)([+-]\d+)?$/.exec(c), b = this.pal[m[1]] || FIX[m[1]] || (OWN[this.id] || {})[m[1]] || tint(this.id, PAL[m[1]]); v = m[2] ? sh(b, +m[2] / 10) : b; } return this.pal[key] = k ? sh(v, k) : v; }
    col(c){ return c[0] === "#" ? c : this.c(c); }      // 給形狀用："#…" 不再調，名字去調色盤找
    colors(o){ for (const k in o) this.pal[k] = tint(this.id, typeof o[k] === "object" ? o[k][this.id] || o[k]._ : o[k]); return this; }
    use(m){ this.S.use(this.A.mats[m] ? m : "plain"); return this; }

    /* ---------- 座標、分層 ---------- */
    at(x, y, z, ry, f, s){ this.S.push(x, y, z, ry || 0, 0, 0, s || 1); f(this); this.S.pop(); return this; }
    tilt(x, y, z, ry, rx, rz, f){ this.S.push(x, y, z, ry || 0, rx || 0, rz || 0); f(this); this.S.pop(); return this; }
    layer(S, into, f){ const a = this.S, b = this.into; S.m.copy(a.m); this.S = S; this.into = into; f(this); this.S = a; this.into = b; return this; }
    near(f){ return this.layer(this.near0, this.N, f); }        // 鏡頭前面的東西：過場時收起來，才不會擋住人
    hang(f){ return this.layer(this.hang0, this.G, f); }        // 吊在天花板的：不投影
    front(f){ return this.layer(this.front0, this.X, f); }     // 房間前半邊的東西（傘桶、椅子、垃圾桶…）：走動時跟平常一樣，有人的過場就收起來，不要擋住人
    tall(f){ return this.layer(this.tall0, this.H, f); }        // 只有過場才看得到的（牆再往上那一段，走動的時候鏡頭由上往下看，用不著）
    // 會動的零件：以 (x, y, z) 為中心自己一組，回傳 group（一開始都是 0，轉、移動、顯示直接改它）
    part(x, y, z, f, o){ const a = this.S, into = this.into, base0 = this.base, g = new T.Group(), base = new T.Group(), M = a.m.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)), S = this.S = this.soup(); this.into = g; this.base = base0 ? base0.clone().multiply(M) : M; f(this); this.S = a; this.into = into; this.base = base0;
      [...S.build(this.A.mats, o).children].forEach(q => g.add(q)); M.decompose(base.position, base.quaternion, base.scale); base.add(g); into.add(base); return g; }
    // 現在的座標系裡的一點 → 房間裡的位置
    world(x, y, z){ const v = new T.Vector3(x || 0, y || 0, z || 0).applyMatrix4(this.S.m); return this.base ? v.applyMatrix4(this.base) : v; }
    tick(f){ this.ticks.push(f); return this; }
    mark(id, x, y, z){ const v = this.world(x, y, z); [].concat(id).forEach(i => { this.marks[i] = [v.x, v.y, v.z]; }); return this; }
    // 燈：真的會照亮（一間最多四盞）＋一團光暈
    light(x, y, z, o){ o = o || {}; const v = this.world(x, y, z), c = o.c || "#ffcf8a"; if (o.k !== 0) this.lamps.push({ x: v.x, y: v.y, z: v.z + (o.dz ?? 4), c, k: o.k || 1, day: (this.film ? 1500 : 0) * (o.k || 1), on: o.on }); if (o.s !== 0) this.glow.push({ x: v.x, y: v.y, z: v.z, s: o.s || 54, c: o.gc || "#ffe0a0", a: o.a ?? .34, on: o.on }); return this; }
    // 主角正在附近做某個動作：物件跟著有反應
    using(act, x, y, d){ const u = typeof TOPW !== "undefined" && TOPW.you && TOPW.you(); return !!u && u.use === act && Math.hypot(u.x - x, u.y - y) < (d || 40); }

    /* ---------- 形狀 ---------- */
    box(x, y, z, w, h, d, c, o){ const q = { ...o }, S = this.S, m = q.mat || S.cur, dm = this.dim; q.r = Math.min(q.r ?? dm.r, Math.min(w, h, d) * dm.k); q.seg = q.seg ?? (q.r < .3 || w * h * d < 30 ? 1 : dm.seg); if (m === "wood"){ q.uo = q.uo || [this.rnd() * 90, this.rnd() * 90]; if (h > Math.max(w, d) * 1.1 && this.A.mats.woodV) q.mat = "woodV"; } S.box(x, y, z, w, h, d, this.col(c), q); return this; }
    pad(x, y, z, w, h, d, c, o){ o = o || {}; this.S.pad(x, y, z, w, h, d, this.col(c), { e1: this.v(.55, .46), e2: this.v(.38, .22), ...o }); return this; }
    ball(x, y, z, a, b, d, c, o){ this.S.ball(x, y, z, a, b, d, this.col(c), o); return this; }
    turn(x, y, z, pts, c, o){ this.S.lathe(x, y, z, pts, this.col(c), { seg: 24, ...o }); return this; }
    rod(a, b, r, c, o){ r *= this.dim.rod; this.S.cap(a, b, r, (o && o.r1 ? o.r1 * this.dim.rod : r), this.col(c), { seg: r > 1.4 ? 14 : 8, ...o }); return this; }
    tube(pts, r, c, o){ this.S.tube(pts, r * this.dim.rod, this.col(c), { seg: 7, ...o }); return this; }
    ring(x, y, z, R, r, c, o){ this.S.ring(x, y, z, R, r, this.col(c), o); return this; }
    plate(x, y, z, pts, d, c, o){ this.S.plate(x, y, z, pts, d, this.col(c), o); return this; }
    // 一片起伏的面（布、棉被、土堆）：x0～x1、z0～z1，fn(x, z)＝那一點多高；回傳 null 就是沒有布
    sheet(x0, z0, x1, z1, fn, c, o){ const u = (o && o.cell) || this.v(1.3, 1.1, 1.3) * (this.id === "paper" ? 3 : 1), nx = Math.max(2, Math.round((x1 - x0) / u)), nz = Math.max(2, Math.round((z1 - z0) / u)), P = [], I = [], id = [], at = (i, j) => [x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz]; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++){ const [x, z] = at(i, j), y = fn(x, z); if (y === null){ id.push(-1); continue; } id.push(P.length / 3); P.push(x, y, z); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++){ const a = id[j * (nx + 1) + i], b = id[j * (nx + 1) + i + 1], d = id[(j + 1) * (nx + 1) + i], e = id[(j + 1) * (nx + 1) + i + 1]; if (a < 0 || b < 0 || d < 0 || e < 0) continue; I.push(a, d, b, b, d, e); } let g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); if (this.id === "paper") g = g.toNonIndexed(); g.computeVertexNormals(); this.S.add(g, this.col(c), o); return this; }
    // 貼在直的面上的一片（向 +z）、貼在平面上的一片（向上）：漫畫風不描邊
    decal(x, y, z, w, h, c, o){ this.S.box(x, y, z, w, h, .16, this.col(c), { r: .02, seg: 1, mat: this.comic ? "flat2" : undefined, ...o }); return this; }
    flat(x, y, z, w, d, c, o){ this.S.box(x, y, z, w, .16, d, this.col(c), { r: .02, seg: 1, mat: this.comic ? "flat2" : undefined, ...o }); return this; }
    blob(x, z, w, d, y){ HALL.blob(this.S, x, z, w, d, y); return this; }

    /* ---------- 家具的共同零件 ---------- */
    top(y, w, d, c, o){ const t = (o && o.t) || this.dim.top; return this.box((o && o.x) || 0, y - t, (o && o.z) || 0, w, t, d, c, o); }      // 桌面：y＝桌面高
    legs(w, d, h, c, o){ o = o || {}; const a = w / 2, b = d / 2, r = o.r || this.dim.leg; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => { if (this.toy || o.round) this.rod([i * a, r * .42, j * b], [i * (a - (o.in ?? 1.2)), h, j * (b - (o.in ?? 1.2) * .7)], r * .32, c, { r1: r * .46 }); else this.box(i * a, 0, j * b, r, h, r, c); }); return this; }
    knob(x, y, z, o){ const S = this.S, c = this.dim.knob; if (this.toy) S.ball(x, y, z + .7, 1.05, 1.05, .95, c, { a: 12, b: 8, mat: "plain" }); else S.ball(x, y, z + .5, .72, .72, .62, c, { a: 12, b: 8, mat: "gold" }); return this; }
    bar(x, y, z, L, v, c){ const p = v ? [[x, y - L / 2, z + 1], [x, y + L / 2, z + 1]] : [[x - L / 2, y, z + 1], [x + L / 2, y, z + 1]]; this.S.cap(p[0], p[1], this.v(.7, .42), this.v(.7, .42), this.col(c || "steel"), { seg: 8, mat: "metal" }); p.forEach(q => this.S.cap([q[0], q[1], z - .1], q, this.v(.5, .34), this.v(.5, .34), this.col(c || "steel"), { seg: 6, mat: "metal" })); return this; }
    // 櫃門、抽屜面：貼在 z 這個面上；h0＝拉手 "l" "r" "c" "t"（球）、"bar"（橫桿）、"vl" "vr"（直桿）、""（沒有）
    face(x, y, z, w, h, c, hd){ c = this.col(c); const S = this.S, big = w > 6 && h > 6; if (this.toy){ S.push(x, y + h / 2, z, 0, 0, 0, [w / 2, h / 2, .95]).add(K.pill(.28, .22, 24, 12), sh(c, .15)).pop(); }
      else { this.box(x, y, z + .3, w, h, .8, sh(c, .05), { r: .28, seg: 1 }); if (big) this.box(x, y + 1.4, z + .74, w - 2.8, h - 2.8, .5, sh(c, .13), { r: .2, seg: 1 }); }
      const e = 2, m = z + (this.toy ? .9 : big ? 1.1 : 1); if (hd === "bar") this.bar(x, y + h * .72, m, Math.min(8, w * .45)); else if (hd === "vl" || hd === "vr") this.bar(x + (hd === "vl" ? -1 : 1) * (w / 2 - e), y + h * .55, m, Math.min(12, h * .4), true); else if (hd !== "") this.knob(hd === "l" ? x - w / 2 + e : hd === "r" ? x + w / 2 - e : x, hd === "t" ? y + h - 2.4 : y + h * .54, m); return this; }

    /* ---------- 圖片：海報、螢幕、文件、窗外的景色。draw(g, w, h) 用同樣的單位畫，左上角是 (0, 0)
       cut＝邊緣透明；air＝霧、白煙：邊緣透明，而且點得穿（不會擋住後面的東西、地板） ---------- */
    pic(x, y, z, w, h, draw, o){ o = o || {}; const M = this.S.m.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y + (o.lay ? 0 : h / 2), z), new T.Quaternion().setFromEuler(new T.Euler((o.lay ? -90 : o.rx || 0) * D, (o.ry || 0) * D, (o.rz || 0) * D, "YXZ")), new T.Vector3(1, 1, 1))); this.pics.push({ M, w, h, draw, kind: o.far ? "far" : o.air ? "air" : o.cut ? "cut" : o.lit ? "lit" : "pic", k: (o.k || (w * h > 3000 ? 4 : w * h > 500 ? 6 : 9)) * K.clamp(M.getMaxScaleOnAxis(), 1, 6), into: this.into }); return this; }
    atlas(){ if (!this.pics.length) return; const W = 2048, pad = 2; let x = pad, y = pad, row = 0; const L = this.pics.map(p => ({ ...p, pw: Math.min(W - pad * 2, Math.ceil(p.w * p.k)), ph: Math.ceil(p.h * p.k * Math.min(1, (W - pad * 2) / Math.ceil(p.w * p.k))) })).sort((a, b) => b.ph - a.ph); L.forEach(p => { if (x + p.pw + pad > W){ x = pad; y += row + pad * 2; row = 0; } p.px = x; p.py = y; x += p.pw + pad * 2; row = Math.max(row, p.ph); });
      const H = Math.max(64, Math.ceil((y + row + pad) / 64) * 64), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"); L.forEach(p => { g.save(); g.beginPath(); g.rect(p.px - pad, p.py - pad, p.pw + pad * 2, p.ph + pad * 2); g.clip(); g.translate(p.px, p.py); g.scale(p.pw / p.w, p.ph / p.h); g.lineCap = g.lineJoin = "round"; p.draw(g, p.w, p.h); g.restore(); });
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; const sets = new Map(); L.forEach(p => { if (!sets.has(p.into)) sets.set(p.into, {}); const q = sets.get(p.into); (q[p.kind] = q[p.kind] || []).push(p); });
      sets.forEach((q0, into) => Object.entries(q0).forEach(([kind, list]) => { const P = [], N = [], U = [], I = [], v = new T.Vector3(), n = new T.Vector3(); list.forEach((p, i) => { n.set(0, 0, 1).transformDirection(p.M); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { v.set(a * p.w / 2, b * p.h / 2, 0).applyMatrix4(p.M); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); U.push((p.px + (a + 1) / 2 * p.pw) / W, 1 - (p.py + (1 - b) / 2 * p.ph) / H); }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
        const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); q.setIndex(I); const lit = kind === "lit" || kind === "far", mt = this.A.mats[lit ? "lit0" : "pic0"].clone(), me = new T.Mesh(q, mt); mt.map = tex; if (kind === "cut" || kind === "air") Object.assign(mt, { transparent: true, side: T.DoubleSide, depthWrite: false }); if (kind === "far"){ mt.depthWrite = false; me.renderOrder = -9; } me.name = kind === "air" ? "sheen" : "pic"; me.receiveShadow = !lit; me.userData.own = [mt, tex]; into.add(me); })); }

    /* ---------- 收工：合成、交給 engine3 ---------- */
    done(o){ const M = this.A.mats; this.G.add(this.main.build(M)); const n = this.near0.build(M); this.N.add(n); this.G.add(this.N); const up = this.hang0.build(M, { cast: false }); this.G.add(up); this.H.add(this.tall0.build(M, { cast: false })); this.H.visible = false; this.G.add(this.H); this.X.add(this.front0.build(M)); this.G.add(this.X); this.atlas();
      return { group: this.G, near: this.N, tall: this.H, front: this.X, over: [up, this.H], h: this.h, art: this.A, marks: this.marks, lamps: this.lamps, glow: this.glow, doors: this.doors, tick: this.ticks.length ? (t, q) => this.ticks.forEach(f => f(t, q)) : null, ...(o || {}) }; }
  }

  /* ---------- 積木、紙雕：同樣的方法，換一種做法 ---------- */
  const OVER = {
    block: {
      sheet(x0, z0, x1, z1, fn, c, o){ const u = 3; for (let x = x0 + u / 2; x < x1; x += u) for (let z = z0 + u / 2; z < z1; z += u){ const y = fn(x, z); if (y === null) continue; const lo = Math.min(...[[u, 0], [-u, 0], [0, u], [0, -u]].map(([a, b]) => fn(x + a, z + b) ?? y - 4)), t = Math.round(y / 1.5) * 1.5; this.box(x, Math.min(lo, t - 1) - .4, z, u, t - Math.min(lo, t - 1) + .4, u, c, { r: .25, seg: 1, ...o }); } return this; },
      pad(x, y, z, w, h, d, c, o){ return this.box(x, y, z, w * .96, h * .96, d * .96, c, { r: .9, ...(o || {}), e1: 0 }); },
      ball(x, y, z, a, b, d, c, o){ o = o || {}; b = b ?? a; d = d ?? a; this.S.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); this.box(0, -b * .86, 0, a * 1.72, b * 1.72, d * 1.72, c, { r: Math.min(.7, a * .4), seg: 1, mat: o.mat }); this.S.pop(); return this; },
      rod(a, b, r, c, o){ r *= this.dim.rod; const v = K.V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(), M = new T.Matrix4().compose(K.V(...a), new T.Quaternion().setFromUnitVectors(K.V(0, 1, 0), v.normalize()), K.V(1, 1, 1)); this.S.st.push(this.S.m.clone()); this.S.m.multiply(M); this.box(0, -r, 0, r * 1.8, L + r * 2, r * 1.8, c, { r: Math.min(.4, r * .4), seg: 1, mat: o && o.mat }); this.S.pop(); return this; },
      // 車床的輪廓 → 一層層方塊
      // round:1＝輪子、圓盤這種一定要圓的東西，積木風格也畫圓的
      turn(x, y, z, pts, c, o){ o = o || {}; if (o.round) return Kit.prototype.turn.call(this, x, y, z, pts, c, { ...o, seg: Math.min(o.seg || 16, 16) }); this.S.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0, [o.sx || 1, 1, o.sz || 1]); let i = 0; while (i < pts.length - 1){ let j = i + 1; while (j < pts.length - 1 && Math.abs(pts[j][1] - pts[i][1]) < 1.2) j++; const h = pts[j][1] - pts[i][1]; let r = 0, n = 0; for (let q = i; q <= j; q++){ r += pts[q][0]; n++; } r = Math.max(r / n, Math.min(pts[i][0], pts[j][0])); if (h > .15 && r > .1) this.box(0, pts[i][1], 0, r * 1.8, h + .1, r * 1.8, c, { seg: 1, mat: o.mat }); i = j; } this.S.pop(); return this; }
    },
    paper: {
      // 摺出來的紙盒：前、上、左、右四面，每面都留白邊；小東西就是一塊厚紙。line: 0＝不要白邊（暗處的黑布）
      box(x, y, z, w, h, d, c, o){ o = o || {}; c = this.col(c); const S = this.S, m = Math.min(w, h, d), { cut } = STYLES.paper; if (o.line === 0 || o.mat && o.mat !== "wood" && o.mat !== "plain" || S.cur !== "plain" && S.cur !== "wood" && S.cur !== "paper" || w * h * d < 60 || m < 1){ S.box(x, y, z, w, h, d, c, { r: Math.min(o.r ?? .3, m * .25), seg: 1, mat: o.mat }); return this; }
        const b = .36, t = .3, r = Math.min(o.r ?? .6, m * .2), rr = (a, e) => K.rrect(Math.max(.3, a - 2 * b), Math.max(.3, e - 2 * b), r); S.push(x, y, z); S.push(0, h / 2, d / 2 - t); cut(S, rr(w, h), t, c, { b, cs: 3 }); S.pop(); S.push(0, h - t, 0, 0, -90); cut(S, rr(w, d), t, sh(c, .12), { b, cs: 3 }); S.pop(); [-1, 1].forEach(s => { S.push(s * (w / 2 - t), h / 2, 0, s * 90); cut(S, rr(d, h), t, sh(c, -.1), { b, cs: 3 }); S.pop(); }); S.pop(); return this; },
      pad(x, y, z, w, h, d, c, o){ return this.box(x, y, z, w, h, d, c, { r: Math.min(w, h, d) * .3, line: o && o.line }); },
      face(x, y, z, w, h, c, hd){ c = this.col(c); const S = this.S, { cut } = STYLES.paper; S.push(x, y + h / 2, z); cut(S, K.rrect(w - .7, h - .7, .7), .5, sh(c, .13), { b: .34, cs: 3 }); S.pop(); if (hd !== "") this.knob(hd === "l" ? x - w / 2 + 2 : hd === "r" ? x + w / 2 - 2 : x, hd === "t" ? y + h - 2.4 : y + h * .54, z + .6); return this; }
    }
  };

  return { Kit, art, tint, PAL, FIX, DIM, OVER, toHsl, fromHsl };
})();
