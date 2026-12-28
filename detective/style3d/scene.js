/* =========================================================
   樣本場景：鏡頭、燈光（白天／晚上）、人物走動、人物特寫台
   畫風在 style_*.js（人）、room_*.js（房間）
   ========================================================= */
const SCENE = (() => {
  const T = K.T, D = Math.PI / 180, { mix, sh } = K;
  // 五個人站的位置：x、z、面向（0＝鏡頭、90＝右）、動作
  const CASTPOS = { you: [204, 98, 0, "idle"], wu: [262, 105, -26, "idle"], cop: [298, 90, -30, "write"], gran: [75, 60, 82, "sit"], kid: [137, 104, 12, "cheer"] };
  const LAMPS = [[40, 45, 50, "#ffb35c", 60], [186, 55, 40, "#ffcf8a", 60]];
  const grad = (a, b) => K.canvasTex(4, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  // 漫畫的放射線背景
  const burst = (a, b) => K.canvasTex(1024, 640, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; const n = 22; for (let i = 0; i < n; i++){ const t = i / n * Math.PI * 2; g.beginPath(); g.moveTo(w / 2, h * .56); g.lineTo(w / 2 + Math.cos(t) * 1200, h * .56 + Math.sin(t) * 1200); g.lineTo(w / 2 + Math.cos(t + Math.PI / n) * 1200, h * .56 + Math.sin(t + Math.PI / n) * 1200); g.fill(); } });
  let envTex = null;

  // 人物特寫用的小台
  function stage(st, A){ const S = new K.Soup({ r: .6, seg: 2 }), cx = 192, cz = 72, id = st.id; const m = A.mats;
    if (id === "toy"){ S.use("floor"); S.lathe(cx, -7, cz, [[0, 0], [92, 0], [96, 1.4], [97, 4], [95, 6.4], [91, 7], [0, 7]], "#ffe0c2", { seg: 90, sz: .62 }); S.lathe(cx, 0, cz, [[80, 0], [81, .4], [79, .9], [0, .9]], "#ff9d93", { seg: 90, sz: .62 }); S.lathe(cx, .3, cz, [[74, 0], [74.6, .5], [73, .9], [0, .9]], "#ffc3b6", { seg: 90, sz: .62 }); }
    else if (id === "film"){ S.use("wood"); S.lathe(cx, -8, cz, [[0, 0], [94, 0], [96, 1], [96, 5], [97.4, 6], [97, 7.6], [94, 8], [0, 8]], "#8a5433", { seg: 90, sz: .62 }); S.use("rug"); S.lathe(cx, 0, cz, [[84, 0], [84.4, .5], [83.6, .8], [0, .8]], "#e8b963", { seg: 90, sz: .62 }); S.lathe(cx, .3, cz, [[78, 0], [78.2, .4], [77.6, .7], [0, .7]], "#a83a44", { seg: 90, sz: .62 }); }
    else if (id === "comic"){ S.use("rug"); S.lathe(cx, -7, cz, [[0, 0], [94, 0], [94, 7], [0, 7]], "#ea4a62", { seg: 80, sz: .6 }); S.use("noline"); S.lathe(cx, .02, cz, [[84, 0], [84, .1], [0, .1]], "#ffd95e", { seg: 80, sz: .6 }); S.lathe(cx, .14, cz, [[78, 0], [78, .1], [0, .1]], "#ea4a62", { seg: 80, sz: .6 }); }
    else if (id === "block"){ const b = st.box, R = K.rng(4); S.use("floor"); for (let i = -6; i < 6; i++) for (let j = -3; j < 4; j++){ const e = (i === -6 || i === 5) && (j === -3 || j === 3); if (e) continue; b(S, cx + i * 16 + 8, -7, cz + j * 16, 15.7, 7, 15.7, sh((i + j) % 2 ? "#8fd4a8" : "#7ccb9a", (R() - .5) * .06), .6, { seg: 1 }); } }
    else { const { cut } = st; S.use("paper"); S.box(cx - 52, -3.4, cz, 102, 3, 128, "#fff8ea", { r: .4, seg: 1 }); S.box(cx + 52, -3.4, cz, 102, 3, 128, "#fff8ea", { r: .4, seg: 1 }); S.use("cover"); S.box(cx, -6, cz, 218, 2.4, 138, "#c8453f", { r: .8 }); S.use("paper"); const lay = (x, y, z, s, t, c, o) => { S.push(x, y, z, 0, -90); cut(S, s, t, c, o); S.pop(); }; [-1, 1].forEach(s => lay(cx + s * 51, -.4, cz, K.rrect(92, 116, 6), .3, "#a9d8ae", { b: .5 })); lay(cx, 0, cz + 4, K.ellipse(82, 40), .3, "#ffe2a6", { b: .5 }); [[-78, -46, 1.2], [70, -50, 1], [-20, -52, .8]].forEach(([dx, dz, k]) => { S.push(cx + dx, 0, cz + dz); [[0, 0, 15, "#7cc48c"], [-12, .5, 10, "#93d3a0"], [12, 1, 11, "#6ab87c"]].forEach(([q, w, r, c]) => { S.push(q * k, 0, w); const sp = new T.Shape(); sp.moveTo(-r * k, 0); sp.lineTo(r * k, 0); sp.absarc(0, 0, r * k, 0, Math.PI, false); cut(S, sp, .5, c, { b: .5 }); S.pop(); }); S.pop(); }); }
    const g = S.build(m); g.visible = false; return g; }

  // 建一個畫風的完整場景
  function make(R, id, o){ o = o || {}; const st = STYLES[id], room = (id === "paper" ? HALL.paper : HALL.build)(st), L = room.art.light, S = new T.Scene(); S.add(room.group); const stg = stage(st, room.art); S.add(stg);
    const bgDay = grad(...L.bg), bgNight = grad(...(L.bgN || ["#1b2148", "#2f2350"])), bgCast = id === "comic" ? burst("#ffd84a", "#ffc531") : bgDay; S.background = bgDay;
    if (!envTex){ const pm = new T.PMREMGenerator(R); envTex = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); } if (L.env){ S.environment = envTex; S.environmentIntensity = L.env; }
    const at = v => [192 + v[0], v[1], 72 + v[2]], key = new T.DirectionalLight(L.key[0], L.key[1]); key.position.set(...at(L.key[2])); key.target.position.set(192, 0, 72); S.add(key, key.target); key.castShadow = true; key.shadow.mapSize.set(o.shadow || 2048, o.shadow || 2048); key.shadow.bias = -.0005; key.shadow.normalBias = L.bias ?? .3; key.shadow.radius = L.soft ?? 4;
    const box = (l, r, t, b) => { Object.assign(key.shadow.camera, { left: l, right: r, top: t, bottom: b, near: 10, far: 520 }); key.shadow.camera.updateProjectionMatrix(); }; box(-215, 215, 150, -130);
    const hemi = L.hemi ? new T.HemisphereLight(...L.hemi) : null, extra = []; if (hemi) S.add(hemi); ["rim", "fill"].forEach(k => { if (!L[k]) return; const r = new T.DirectionalLight(L[k][0], L[k][1]); r.position.set(...at(L[k][2])); r.target = key.target; S.add(r); extra.push([r, L[k][1]]); });
    const lamps = LAMPS.map(([x, y, z, c], i) => { const d = (L.pt && L.pt[i]) || [0, 0, 0, c, 0, 150], p = new T.PointLight(d[3] || c, d[4], 190, 2); p.position.set(x, y, z); S.add(p); return [p, d[4]]; });
    const glow = (L.glow || []).map(([x, y, z, s, c, a]) => { const m = new T.Sprite(new T.SpriteMaterial({ map: K.glowTex(), color: c, opacity: a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); S.add(m); return [m, s, a]; });
    const ppl = {}, list = CAST.map(l => { const p = new RIG.Person(st, l); p.id = l.id; p.seatY = room.art.seatY || 11.5; S.add(p.g); ppl[l.id] = p; return p; });
    const sc = { id, st, S, key, room, ppl, list, L, stg, mode: "", isNight: false };
    sc.snap = p => { p.tn = p.turn || 0; const q = p.target(0); for (const k in q) p.q[k] = q[k]; p.apply(p.q); const hand = p.walking ? "" : (RIG.ACTS[p.act] || {}).hand; for (const k in p.props) p.props[k].visible = k === hand; };
    // 場景／人物特寫
    sc.setMode = (m, portrait) => { sc.mode = m; const cast = m === "cast"; room.group.visible = !cast; stg.visible = cast; glow.forEach(([g]) => { g.visible = !cast; }); box(...(cast ? [-120, 120, 90, -80] : [-215, 215, 150, -130])); S.background = sc.isNight ? bgNight : cast ? bgCast : bgDay;
      list.forEach((p, i) => { p.march = false; p.seated = null; if (cast){ const q = portrait ? [[166, 98], [218, 98], [150, 52], [192, 46], [234, 52]][i] : [192 + (i - 2) * 31, 74 + (i % 2 ? -5 : 3)]; p.act = "idle"; p.place(q[0], q[1], st.flat ? 30 : (2 - i) * 4); } else { const q = CASTPOS[p.id]; p.act = q[3]; p.place(q[0], q[1], q[2]); } p.up = cast || st.flat ? 0 : 9; p.turn = !cast && p.id === "gran" ? -34 : 0; p.walking = false; sc.snap(p); }); };
    // 晚上：外面的光收細，靠兩盞燈
    sc.setNight = on => { sc.isNight = on; const n = L.night || {}; key.color.set(on ? n.key || "#c3b8ff" : L.key[0]); key.intensity = L.key[1] * (on ? n.k ?? .21 : 1); if (hemi){ hemi.intensity = L.hemi[2] * (on ? n.h ?? .24 : 1); hemi.color.set(on ? "#8088e0" : L.hemi[0]); hemi.groundColor.set(on ? "#8a5a78" : L.hemi[1]); } S.environmentIntensity = (L.env || 0) * (on ? .22 : 1); extra.forEach(([l, i]) => { l.intensity = i * (on ? .2 : 1); }); lamps.forEach(([p, i], k) => { p.intensity = on ? (n.lamp ?? 5200) * (k ? 1.25 : 1) : i; }); glow.forEach(([g, s, a]) => { g.scale.setScalar(s * (on ? 1.5 : 1)); g.material.opacity = Math.min(1, a * (on ? 1.35 : 1)); }); if (st.night) st.night(on); S.background = on ? bgNight : sc.mode === "cast" ? bgCast : bgDay; };
    sc.dispose = () => { S.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); key.shadow.map && key.shadow.map.dispose(); [bgDay, bgNight, bgCast].forEach(t => t.dispose()); };
    sc.setMode("room"); return sc; }
  function tone(R, L){ R.toneMapping = L.tone === "none" ? T.NoToneMapping : T.NeutralToneMapping; R.toneMappingExposure = L.exp || 1; }

  // 鏡頭：view＝畫面橫向看到多少格；跟著 x, z，不會照到房間外面太多
  function aim(cam, asp, x, z, o){ o = o || {}; const pitch = (o.pitch ?? 38) * D, fov = o.fov ?? 27, W = o.view ?? 250, H = W / asp, dist = H / 2 / Math.tan(fov / 2 * D), hw = W / 2, m = o.margin ?? 14, lo = hw - m, hi = HALL.RW - hw + m, cx = o.free ? x : lo > hi ? HALL.RW / 2 : K.clamp(x, lo, hi), ty = o.ty ?? 20; cam.fov = fov; cam.aspect = asp; cam.near = 5; cam.far = 1800; cam.position.set(cx, ty + Math.sin(pitch) * dist, z + Math.cos(pitch) * dist); cam.lookAt(cx, ty, z); cam.updateProjectionMatrix(); }

  /* ---------- 找路：4 格一格的網，避開家具（擋路範圍同遊戲一樣） ---------- */
  const U = 4, GW = HALL.RW / U, GH = Math.floor((HALL.RD - 4) / U), free = [];
  const hit = (x, z) => x < 9 || x > HALL.RW - 9 || z < 5 || z > HALL.RD - 5 || HALL.SOLID.some(([a, b, w, h]) => x > a - 5 && x < a + w + 5 && z > b - 3 && z < b + h + 3);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) free.push(!hit(i * U + 2, j * U + 2));
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let i = 1; i < n; i++) if (hit(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const cell = (x, z) => { let i = K.clamp(Math.floor(x / U), 0, GW - 1), j = K.clamp(Math.floor(z / U), 0, GH - 1); if (free[j * GW + i]) return [i, j]; let best = null, bd = 1e9; for (let b = 0; b < GH; b++) for (let a = 0; a < GW; a++) if (free[b * GW + a]){ const d = (a - i) ** 2 + (b - j) ** 2; if (d < bd){ bd = d; best = [a, b]; } } return best; };
  function route(x0, z0, x1, z1){ const s = cell(x0, z0), e = cell(x1, z1), N = GW * GH, G = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), open = [[0, s[1] * GW + s[0]]], end = e[1] * GW + e[0]; G[open[0][1]] = 0;
    while (open.length){ let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, c] = open.splice(k, 1)[0]; if (c === end) break; const ci = c % GW, cj = c / GW | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++){ if (!di && !dj) continue; const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= GW || b >= GH || !free[b * GW + a] || !free[cj * GW + a] || !free[b * GW + ci]) continue; const n = b * GW + a, g = G[c] + Math.hypot(di, dj); if (g < G[n]){ G[n] = g; from[n] = c; open.push([g + Math.hypot(a - e[0], b - e[1]), n]); } } }
    const P = []; let c = end; while (c >= 0 && c !== s[1] * GW + s[0]){ P.unshift([c % GW * U + 2, (c / GW | 0) * U + 2]); c = from[c]; } if (!P.length) return []; if (!hit(x1, z1)) P[P.length - 1] = [x1, z1]; const out = []; let cur = [x0, z0], i = 0; while (i < P.length){ let j = P.length - 1; while (j > i && !clear(cur, P[j])) j--; out.push(P[j]); cur = P[j]; i = j + 1; } return out; }
  return { make, tone, aim, route, hit, CASTPOS, lost: () => { envTex = null; } };
})();
