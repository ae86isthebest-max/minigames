/* =========================================================
   天色和天氣：每一集第幾天是什麼天氣，遊戲本來就有一張表（worldkit.js 的 WK.skyOf，案件可以用 C.worldSky 換掉）
   SKY3 把它翻成 3D 用的東西：遠景、窗外的景、燈光、雨
   - kind：day 晴 · cloudy 陰 · rain 下雨 · dusk 黃昏 · night 晚上 · storm 晚上下大雨
   - SKY3.far(第幾天, 景, hz)＝室外的大遠景（hz＝天空佔圖的幾成，不寫是 .54）；SKY3.win(第幾天, 景)＝窗外看到什麼
   - SKY3.low(景, 比例)＝把景畫在圖的最下面那一截：片段的鏡頭看得到比較多天空，圖要高一點，景的大小不變
     景：hills 山 · tea 茶園 · city 市區 · street 對面的房子 · sea 海 · garden 樹；也可以自己寫 (g, w, h, C, kind) => …
   - SKY3.light(第幾天)＝室外房間要回傳的燈光；SKY3.inside(第幾天)＝室內的；SKY3.lit(第幾天, "warm"|"cool")＝晚上也開著大燈的室內；k.weather(第幾天)＝下雨（房間外面、院子才用）；k.sea(第幾天, { z0, z1, y })＝海面
   - 「第幾天」也可以直接寫 kind 的名字（"night"、"dusk"……）：監視器片段拍的是前一晚，跟哪一天的天氣無關
   ========================================================= */
const SKY3 = (() => {
  const { mix } = K, T = K.T, D = Math.PI / 180, A = ART2D, { R, O, L, V } = A;
  const of = ph => typeof WK !== "undefined" ? WK.skyOf(ph || 0) : ["#6fa0d0", "#cfe3ee", "#4f7a4a", "#5f8a5a", 0, 0], rgb = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  const kind = ph => { if (typeof ph === "string") return ph; const [a, b, , , wet, night] = of(ph); if (night) return wet ? "storm" : "night"; if (wet) return "rain"; const p = rgb(b), q = rgb(a); return p[0] > p[2] + 30 ? "dusk" : q[2] - q[0] > 40 ? "day" : "cloudy"; }, rain = ph => typeof ph === "string" ? { rain: 1, storm: 2 }[ph] || 0 : of(ph)[4] || 0;
  // 天空的三個顏色；同一片山水在不同天色下染成什麼顏色
  const SKY = { day: ["#4fb4f0", "#a4dcf8", "#e2f5fb"], cloudy: ["#8ba5c0", "#b9cad8", "#e3eaee"], rain: ["#5e7690", "#8ea5b8", "#bccad4"], dusk: ["#4a5fae", "#ea8f8a", "#ffd592"], night: ["#162154", "#2f448f", "#7470bd"], storm: ["#131b42", "#273872", "#4e5c96"] };
  const TINT = { day: ["#ffffff", 0], cloudy: ["#a3b4c4", .26], rain: ["#73899f", .46], dusk: ["#b8607c", .36], night: ["#22336e", .66], storm: ["#1c2a5c", .72] }, tone = kd => c => mix(c, ...TINT[kd]), dark = kd => kd === "night" || kd === "storm";
  const LAND = {
    hills: (g, w, h, C) => { A.hill(g, w, h * .5, h, h * .055, w / 9, 0, C("#a5d3d8")); A.hill(g, w, h * .61, h, h * .06, w / 13, 2, C("#7fc68c")); A.hill(g, w, h * .76, h, h * .04, w / 8, 4, C("#5fae6c")); },
    // 一層一層的茶園：山坡上一排排圓圓的茶樹
    tea: (g, w, h, C) => { A.hill(g, w, h * .46, h, h * .06, w / 9, 0, C("#9fcbd6")); A.hill(g, w, h * .56, h, h * .05, w / 12, 2, C("#74bd84")); for (let j = 0; j < 7; j++){ const y = h * (.62 + j * .062), s = h * (.016 + j * .0036); A.hill(g, w, y, h, h * .02, w / 7, j * .8, C(j % 2 ? "#a9794c" : "#b98a58")); for (let x = -s; x < w + s; x += s * 2.1){ const q = y + Math.sin(x / (w / 7) + j * .8) * h * .02; O(g, x, q, s * 1.2, C("#3f8f4f"), s); O(g, x - s * .2, q - s * .34, s * .74, C("#74bd5c"), s * .5); } } },
    city: (g, w, h, C, kd) => { const n = dark(kd); A.city(g, w, h * .98, h * .5, 21, ["#a9c0d8", "#bccfe2", "#94aecb"].map(C), n ? .3 : 0); A.city(g, w, h, h * .34, 33, ["#e8b98a", "#d8e2ee", "#f0cfa0", "#9fb8d2"].map(C), n ? .55 : .2); },
    // 對面的房子：幾棟公寓，窗戶有的亮著
    street: (g, w, h, C, kd) => { const n = dark(kd), q = K.rng(15), u = h / 34; let x = -4 * u; while (x < w){ const bw = (13 + q() * 9) * u, bh = (19 + q() * 9) * u, c = C(["#eac79a", "#cfdbe6", "#e6b3a0", "#bcd6c4", "#f0dfb4"][q() * 5 | 0]); R(g, x, h - bh, bw, bh, c); R(g, x, h - bh, bw, u * 1.1, mix(c, "#2b3040", .3)); for (let b = h - bh + 3 * u; b < h - 3 * u; b += 5.4 * u) for (let a = x + 2 * u; a < x + bw - 3 * u; a += 4.8 * u) R(g, a, b, 3 * u, 3.4 * u, q() < (n ? .5 : .12) ? "#ffdf8f" : C("#7f9bb8")); x += bw + u * .8; } },
    sea: (g, w, h, C, kd) => { A.hill(g, w, h * .56, h, h * .03, w / 8, 1, C("#8fc4c0")); V(g, 0, h * .6, w, h * .4, [C("#58b7de"), C("#2f8fc4")]); const q = K.rng(9); for (let i = 0; i < 26; i++) R(g, q() * w, h * (.62 + q() * .36), w * (.02 + q() * .04), Math.max(.3, h * .008), dark(kd) ? "rgba(255,226,150,.35)" : "rgba(255,255,255,.5)"); },
    garden: (g, w, h, C) => { A.hill(g, w, h * .64, h, h * .04, w / 6, 0, C("#93cf98")); [.1, .3, .52, .74, .93].forEach((u, i) => A.tree(g, w * u, h * .94, h * (.075 + (i % 3) * .014), C(i % 2 ? "#4faa5c" : "#3b8f50"), C("#7a5638"))); R(g, 0, h * .92, w, h * .08, C("#6cc06c")); }
  };
  function paint(kd, land, big, hz = big ? .54 : .7){ const f = (g, w, h) => { const C = tone(kd), q = K.rng(11), S = SKY[kd]; V(g, 0, 0, w, h, S.map((c, i) => [i * hz / 2, c]).concat([[1, S[2]]])); const u = big ? 1.7 : h * .026;
    if (kd === "night"){ A.stars(g, w, h * hz * .9, big ? w * h / 260 : Math.min(w * h / 38, 30 + w * h / 220), 7); A.moon(g, w * .8, h * .2, big ? 5 : h * .09); } else if (kd === "day" || kd === "dusk") for (let i = 0, n = big ? w / 60 : 2; i < n; i++) A.cloud(g, w * (big ? q() : .24 + i * .5), h * (.08 + q() * .24), u * (1 + q() * .8), kd === "dusk" ? "#f7bfae" : "#ffffff"); else for (let i = 0, n = big ? w / 34 : 4; i < n; i++) A.cloud(g, w * q(), h * (.04 + q() * .26), u * (1.5 + q()), C(kd === "storm" ? "#8e9ad0" : "#dde6ec"));
    (typeof land === "function" ? land : LAND[land || "hills"])(g, w, h, C, kd);
    if (kd === "rain" || kd === "storm"){ const n = w * h / (big ? 60 : kd === "storm" ? 11 : 17), e = big ? 5 : h * .075; for (let i = 0; i < n; i++){ const x = q() * w, y = q() * h; L(g, [[x, y], [x - e * .24, y + e]], "rgba(228,240,255,.5)", big ? .4 : h * .007); } } }; f.sky = kd; return f; }
  const far = (ph, land, hz) => paint(kind(ph), land, true, hz), win = (ph, land) => paint(kind(ph), land, false);
  // 大遠景上面再接一截天空：只有過場的鏡頭看得到那麼高（P.outdoor 自己會接）
  const above = kd => (g, w, h) => { const c = SKY[kd][0], q = K.rng(5); V(g, 0, 0, w, h, [mix(c, kd === "day" ? "#2f8fdc" : "#141a3c", kd === "day" ? .3 : .24), c]); if (kd === "night") for (let i = 0; i < w * h / 300; i++) O(g, q() * w, q() * h, .3 + q() * .5, "rgba(255,255,255," + (.3 + q() * .5).toFixed(2) + ")"); if (kd === "rain" || kd === "storm"){ const n = w * h / 60, e = 5; for (let i = 0; i < n; i++){ const x = q() * w, y = q() * h; L(g, [[x, y], [x - e * .24, y + e]], "rgba(228,240,255,.5)", .4); } } };
  const low = (land, u) => (g, w, h, C, kd) => { const e = h * u; g.save(); g.translate(0, h - e); (typeof land === "function" ? land : LAND[land])(g, w, e, C, kd); g.restore(); };
  const NIGHTL = { night: { k: .5, h: .62, key: "#b9c6ff", sky: "#93a6ff", land: "#6f6aa8", env: .4, lamp: 6400 }, storm: { k: .42, h: .58, key: "#aabcf2", sky: "#8799e0", land: "#62659c", env: .36, lamp: 6800 } };
  const DAYL = { cloudy: { k: .74, h: 1.1, key: "#eef3fa", env: 1 }, rain: { k: .54, h: 1, key: "#d3e0f0", sky: "#c0cfe0", env: .88 }, dusk: { k: .94, h: .92, key: "#ffb989", sky: "#ffd0b4", env: .9 } };
  const light = ph => { const kd = kind(ph); return dark(kd) ? { night: () => true, nightL: NIGHTL[kd] } : { night: () => false, dayL: DAYL[kd] }; };
  // 屋子裡：晚上開燈（照平常的室內夜晚），白天只比晴天暗一點點，下雨也還是亮亮的
  const DAYIN = { cloudy: { k: .88, h: 1.04, key: "#f6f4f2" }, rain: { k: .74, h: 1.02, key: "#e6ebf2", sky: "#dfe7ef" }, dusk: { k: .98, h: .96, key: "#ffc49a", sky: "#ffe2cc" } };
  const inside = ph => { const kd = kind(ph); return dark(kd) ? { night: () => true } : { night: () => false, dayL: DAYIN[kd] }; };
  // 晚上也燈火通明的地方（飯店、醫院、辦公室）：外面是黑的，屋裡很亮。tone："warm" 黃光、"cool" 日光燈
  const LITIN = { warm: { key: "#ffe4c0", k: .62, sky: "#ffeedb", land: "#a27a62", h: .64, env: .55 }, cool: { key: "#eef4ff", k: .6, sky: "#e6f0ff", land: "#7f8498", h: .66, env: .55 } };
  const lit = (ph, tone) => dark(kind(ph)) ? { night: () => true, nightL: LITIN[tone || "warm"] } : inside(ph);

  /* ---------- 下雨：一大片雨絲一直往下捲，地上有水花（level 1 小雨、2 大雨） ----------
     o＝{ x0, x1, z0, z1 下雨的範圍, h 多高, y 地面 } */
  FORM.Kit.prototype.rain = function (level, o){ const k = this; if (!level) return k; o = o || {}; const { x0 = -70, x1 = k.w + 70, z0 = -30, z1 = k.d + 40, h = 120, y = 0, m: many = 1 } = o, R0 = K.rng(17), hard = level > 1, n = Math.round((x1 - x0) * (z1 - z0) / (hard ? 260 : 620) * many), len = k.v(hard ? 8 : 5, hard ? 9 : 6), tilt = (hard ? 15 : 5) * D, w = k.v(.42, .2, .34) * (k.id === "block" ? 1.7 : k.id === "paper" ? 1.5 : 1);
    const one = k.id === "toy" ? new T.CapsuleGeometry(w, len * .7, 3, 6) : new T.BoxGeometry(w * 1.3, len, k.id === "paper" ? .1 : w * 1.3); one.rotateZ(-tilt); const p = one.attributes.position, I = one.index, P = [], X = []; for (let i = 0; i < n; i++){ const x = x0 + R0() * (x1 - x0), v = R0() * h, z = z0 + R0() * (z1 - z0); [0, 1].forEach(c => { const b = P.length / 3; for (let j = 0; j < p.count; j++) P.push(p.getX(j) + x + c * h * Math.tan(tilt), p.getY(j) + v + c * h, p.getZ(j) + z); for (let j = 0; j < I.count; j++) X.push(I.getX(j) + b); }); }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(P, 3)); G.setIndex(X); const m = new T.Mesh(G, new T.MeshBasicMaterial({ color: "#e4f1ff", transparent: true, opacity: k.v(.62, .5, .78), depthWrite: false, toneMapped: false })); m.name = "sheen"; m.frustumCulled = false; k.G.add(m);
    // 貼在鏡頭前面的雨滴會變成一大條白柱子：離鏡頭太近的就淡掉
    m.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vNear;").replace("#include <project_vertex>", "#include <project_vertex>\nvNear = -mvPosition.z;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vNear;").replace("#include <opaque_fragment>", "#include <opaque_fragment>\ngl_FragColor.a *= smoothstep(45., 110., vNear);"); };
    const c = hard ? 44 : 20, spl = new T.InstancedMesh(new T.RingGeometry(.62, 1, k.id === "block" ? 4 : 18).rotateX(-Math.PI / 2), m.material, c); spl.name = "sheen"; spl.frustumCulled = false; const S = Array.from({ length: c }, () => [0, 0, R0(), .8 + R0() * .7, -1]), M = new T.Matrix4(); k.G.add(spl);
    k.tick(t => { const u = (t * (hard ? 230 : 150)) % h; m.position.set(-u * Math.tan(tilt), y - u, 0); S.forEach((s, i) => { const q = t * s[3] * 1.5 + s[2], e = Math.floor(q), a = q - e; if (e !== s[4]){ s[4] = e; s[0] = x0 + R0() * (x1 - x0); s[1] = Math.max(0, z0) + R0() * (z1 - Math.max(0, z0)); } const r = a < .55 ? .6 + a * 6 : 0; spl.setMatrixAt(i, M.makeScale(r, 1, r * .8).setPosition(s[0], y + .35, s[1])); }); spl.instanceMatrix.needsUpdate = true; }); return k; };
  /* ---------- 海：水面、一道一道慢慢漂的浪花 ----------
     o＝{ x0, x1, z0, z1 範圍, y 水面多高, n 浪花幾道, seed, c 水的顏色 } */
  FORM.Kit.prototype.sea = function (ph, o){ const k = this, { x0 = -100, x1 = k.w + 100, z0, z1, y = -14, n = 16, seed = 5 } = o, c = o.c || (dark(kind(ph)) ? "#2f5f8a" : { toy: "=#4fa8d8", paper: "=#5fadd2", _: "#4196c4" }), Q = K.rng(seed); k.use("water"); k.box((x0 + x1) / 2, y - 3, (z0 + z1) / 2, x1 - x0, 3, z1 - z0, k.c(c), { r: .1, seg: 1, mat: o.mat || "water" });
    [0, 1, 2].forEach(j => { const g = k.part(0, 0, 0, () => { k.use("noline"); for (let i = 0; i < n; i++) k.box(x0 + Q() * (x1 - x0), y + .06, z0 + 2 + Q() * (z1 - z0 - 4), 5 + Q() * 12, .16, .8, j === 1 ? "#ffffff" : k.c(c, .3), { r: .3, seg: 1, mat: "flat" }); }, { cast: false }); k.tick(t => { g.position.x = Math.sin(t * .5 + j * 2.1) * 5; g.position.y = Math.sin(t * .9 + j * 2) * .12; }); }); return k; };
  FORM.Kit.prototype.weather = function (ph, o){ return this.rain(rain(ph), o); };
  /* ---------- 霧：一團一團慢慢飄的霧（越遠越白的那一層由房間回傳的 fog 管，見 engine3.js 的 light） ----------
     o＝{ x0, x1, z0, z1 範圍, y: [最低, 最高], n 幾團, w: [最窄, 最寬], c 顏色, a 多濃, v 飄多快, seed, on(o) 這時候多濃 0～1 } */
  const mists = {}, cloudy = (g, w, h, q, f) => { for (let i = 0; i < 11; i++){ const u = (i + .5) / 11, r = h * (.16 + q() * .16) * (.55 + Math.sin(u * Math.PI) * .75); f(w * (.12 + u * .76), h * (.56 + (q() - .5) * .22), r); } };
  const mist = id => mists[id] || (mists[id] = K.canvasTex(id === "block" ? 24 : 256, id === "block" ? 12 : 128, (g, w, h) => { const q = K.rng(23);
    if (id === "block") for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const e = 1 - Math.hypot((x + .5) / w * 2 - 1, ((y + .5) / h * 2 - 1) * 1.15) + (q() - .5) * .34; if (e > .1) R(g, x, y, 1, 1, "rgba(255,255,255," + (e > .62 ? .95 : e > .36 ? .62 : .32) + ")"); }
    else if (id === "comic" || id === "paper"){ g.fillStyle = "#fff"; g.beginPath(); cloudy(g, w, h, q, (x, y, r) => { g.moveTo(x + r * 1.25, y); g.arc(x, y, r * 1.25, 0, 7); }); g.fill(); g.globalCompositeOperation = "destination-out"; g.fillRect(0, h * .8, w, h); if (id === "comic") for (let j = 0; j < 7; j++) for (let i = 0; i < 44; i++){ g.beginPath(); g.arc((i + (j % 2) / 2) * w / 43, h * (.78 - j * .05), h * (.032 - j * .0042), 0, 7); g.fill(); } }
    else cloudy(g, w, h, q, (x, y, r) => { const G = g.createRadialGradient(x, y, 0, x, y, r * 1.7); [[0, .42], [.4, .26], [.75, .07], [1, 0]].forEach(([u, a]) => G.addColorStop(u, "rgba(255,255,255," + a + ")")); g.fillStyle = G; g.fillRect(0, 0, w, h); }); }, { pixel: id === "block" }));
  FORM.Kit.prototype.fog = function (o){ const k = this, { x0 = -90, x1 = k.w + 90, z0 = -40, z1 = k.d + 20, y = [12, 46], n = 26, w = [70, 130], c = "#c4d0ea", a = 1, v = 5, seed = 7, on } = o || {}, q = K.rng(seed), G = new T.InstancedBufferGeometry(), P = new T.PlaneGeometry(1, 1), at = [], size = [], alpha = k.v(.34, .3, .3) * (k.id === "paper" ? .8 : 1) * a;
    for (let i = 0; i < n; i++){ const s = w[0] + q() * (w[1] - w[0]); at.push((i + q()) / n * (x1 - x0), y[0] + q() * (y[1] - y[0]), z0 + ((i * .618) % 1) * (z1 - z0)); size.push(s, s * (.36 + q() * .14), v * (.5 + q()) * (k.id === "paper" ? .7 : 1), q()); }
    G.index = P.index; G.setAttribute("position", P.attributes.position); G.setAttribute("uv", P.attributes.uv); G.setAttribute("at", new T.InstancedBufferAttribute(new Float32Array(at), 3)); G.setAttribute("size", new T.InstancedBufferAttribute(new Float32Array(size), 4)); G.instanceCount = n;
    const U = { t: { value: 0 }, a: { value: alpha }, c: { value: new T.Color(c) }, x0: { value: x0 }, len: { value: x1 - x0 }, map: { value: mist(k.id) } }, m = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: `attribute vec3 at; attribute vec4 size; uniform float t, x0, len; varying vec2 p; varying float f; void main(){ p = vec2(size.w > .5 ? 1. - uv.x : uv.x, uv.y); float x = mod(at.x + size.z * t, len); f = smoothstep(0., len * .1, min(x, len - x)) * (.8 + .2 * sin(t * .4 + size.w * 40.));
        vec4 mv = modelViewMatrix * vec4(x0 + x, at.y + sin(t * .3 + size.w * 20.) * 1.6, at.z, 1.); mv.xy += position.xy * size.xy; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 c; uniform float a; uniform sampler2D map; varying vec2 p; varying float f; void main(){ gl_FragColor = vec4(c, texture2D(map, p).a * f * a);\n#include <colorspace_fragment>\n}` })); m.name = "sheen"; m.frustumCulled = false; m.renderOrder = 6; k.G.add(m);
    k.tick((t, o) => { U.t.value = t; const u = on ? +on(o) : 1; U.a.value = alpha * u; m.visible = u > .01; }); return k; };
  /* ---------- 光柱：頭燈、手電筒、探照燈照在霧裡的那一道光 ----------
     q＝{ from: [x, y, z], to: [x, y, z], r0 燈口多大, r1 照到的地方多大, c, a 多亮 }；回傳 { set(from, to), a(多亮 0～1), g } */
  FORM.Kit.prototype.beam = function (q){ const k = this, { from, to, r0 = 1, r1 = 14, c = "#fff0c0", a = .5 } = q, hard = /comic|paper|block/.test(k.id), G = new T.CylinderGeometry(1, 1, 1, k.id === "block" ? 4 : 30, 1, true).translate(0, .5, 0), U = { c: { value: new T.Color(c) }, a: { value: a }, r0: { value: r0 }, r1: { value: r1 }, hard: { value: hard ? 1 : 0 } };
    const m = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: hard ? T.FrontSide : T.DoubleSide, blending: T.AdditiveBlending, uniforms: U,
      vertexShader: `uniform float r0, r1; varying float v; varying vec3 n, e; void main(){ v = position.y; float r = mix(r0, r1, v); vec4 mv = modelViewMatrix * vec4(position.x * r, position.y, position.z * r, 1.); n = normalMatrix * normal; e = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 c; uniform float a, hard; varying float v; varying vec3 n, e; void main(){ float f = abs(dot(normalize(n), normalize(e))), g = hard > .5 ? (v < .34 ? .62 : v < .68 ? .4 : .22) : pow(f, 1.7) * pow(1. - v, 1.25); gl_FragColor = vec4(c, a * g);\n#include <colorspace_fragment>\n}` })); m.name = "sheen"; m.renderOrder = 7; m.frustumCulled = false; k.G.add(m);
    const up = new T.Vector3(0, 1, 0), d = new T.Vector3(), set = (p, e) => { d.set(e[0] - p[0], e[1] - p[1], e[2] - p[2]); const l = d.length() || 1; m.position.set(...p); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(up, d.divideScalar(l)); }; set(from, to);
    return { g: m, set, a: u => { U.a.value = a * u; m.visible = u > .01; } }; };

  return { kind, rain, tone, far, win, low, above, light, inside, lit, LAND, SKY, dark: ph => dark(kind(ph)), wet: ph => rain(ph) > 0 };
})();
