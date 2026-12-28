/* =========================================================
   把 3D 畫面接上遊戲（topdown.js 的俯視走動）
   - 位置、出口、站位、證物範圍、存檔全部用原本那一份。舊座標（x 向右、y 向下、牆高 wall）→ 3D：X＝x、Z＝y − wall、Y＝離地多高
   - 哪些房間有 3D 版：E3.room("案件:地點:房間", { build(st, o), key(o) })。沒有登記的房間照舊畫像素，所以可以一集一集換
   - 沒有載入這個檔、或者裝置開不到 3D：E3.on() 一直是 false，遊戲完全照舊
   - 畫面分兩層：下面是 3D 畫布（整個遊戲只用一個），上面是原本的 #worldcv（星星、箭頭、黑幕，也負責收點擊）
   ========================================================= */
const E3 = (() => {
  const T = THREE, D = Math.PI / 180, reg = {}, built = new Map(), pool = new Map(), KEEP = 5;
  let st = null, R = null, cv = null, cam = null, W = null, bad = false, ratio = 1, odd = 0, last = 0, slow = 0, frames = 0;

  /* ---------- 哪些房間、哪一種畫風 ---------- */
  const room = (id, def) => { reg[id] = def; };
  const idOf = (cur, rid) => `${typeof C !== "undefined" && C ? C.id : "?"}:${cur.lid}:${rid || cur.s.room}`;
  const roomDef = (cur, rid) => cur.def.top.rooms[rid || cur.s.room];
  const on = (cur, rid) => !!(st && !bad && cur && reg[idOf(cur, rid)]);
  function use(id){ if (st && st.id === id) return; drop(); pool.clear(); W = null; st = id ? STYLES[id] : null; }
  function drop(){ built.forEach(b => free(b)); built.clear(); }
  const free = b => { if (b.group.parent) b.group.parent.remove(b.group); b.group.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); };

  /* ---------- 3D 畫布（只開一個，跟著遊戲畫面搬來搬去） ---------- */
  function boot(){ if (R || bad) return !bad; cv = document.createElement("canvas"); cv.className = "w3d"; cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
    try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e){ bad = true; return false; }
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false; ratio = Math.min(2, window.devicePixelRatio || 1); cam = new T.PerspectiveCamera(); K.Q.k = .75;
    cv.addEventListener("webglcontextlost", e => e.preventDefault()); cv.addEventListener("webglcontextrestored", () => { drop(); pool.clear(); W = null; }); return true; }

  /* ---------- 一個畫風的燈光（房間換來換去，燈的數目不變，畫面才不會頓） ---------- */
  function world(A){ if (W) return W; const L = A.light, S = new T.Scene(), PT = 4; const grad = (a, b) => K.canvasTex(4, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    if (L.env){ const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); }
    const key = new T.DirectionalLight(L.key[0], L.key[1]); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; key.shadow.normalBias = L.bias ?? .3; key.shadow.radius = L.soft ?? 4; S.add(key, key.target); Object.assign(key.shadow.camera, { left: -215, right: 215, top: 150, bottom: -130, near: 10, far: 520 }); key.shadow.camera.updateProjectionMatrix();
    const hemi = new T.HemisphereLight(...(L.hemi || ["#ffffff", "#ffffff", 0])); S.add(hemi); const side = ["rim", "fill"].filter(k => L[k]).map(k => { const r = new T.DirectionalLight(L[k][0], L[k][1]); r.target = key.target; S.add(r); return [r, L[k]]; });
    const pts = Array.from({ length: PT }, () => { const p = new T.PointLight("#ffd08a", 0, 190, 2); S.add(p); return p; });
    R.toneMapping = L.tone === "none" ? T.NoToneMapping : T.NeutralToneMapping; R.toneMappingExposure = L.exp || 1;
    W = { S, L, key, hemi, side, pts, day: grad(...L.bg), night: grad(...(L.bgN || ["#1b2148", "#2f2350"])), glow: [], cx: 0 }; return W; }
  // 白天／晚上
  function light(b, o){ const L = W.L, n = L.night || {}, night = !!(b.night && b.night(o)); W.S.background = night ? W.night : W.day; W.key.color.set(night ? n.key || "#c3b8ff" : L.key[0]); W.key.intensity = L.key[1] * (night ? n.k ?? .21 : 1); if (L.hemi){ W.hemi.intensity = L.hemi[2] * (night ? n.h ?? .24 : 1); W.hemi.color.set(night ? "#8088e0" : L.hemi[0]); W.hemi.groundColor.set(night ? "#8a5a78" : L.hemi[1]); }
    W.S.environmentIntensity = (L.env || 0) * (night ? .22 : 1); W.side.forEach(([l, q]) => { l.intensity = q[1] * (night ? .2 : 1); }); if (st.night && W.isNight !== night) st.night(night); W.isNight = night;
    const lamps = (b.lamps || []); W.pts.forEach((p, i) => { const q = lamps[i]; if (!q || (q.on && !q.on(o))){ p.intensity = 0; return; } p.position.set(q.x, q.y, q.z); p.color.set(q.c || "#ffd08a"); p.intensity = night ? (n.lamp ?? 5200) * (q.k || 1) : (q.day || 0); }); }

  /* ---------- 房間：第一次走進去才建，記住最近幾間 ---------- */
  const get = (cur, rid) => getRoom(idOf(cur, rid), roomDef(cur, rid), cur.hooks.opt ? cur.hooks.opt() : {});
  function getRoom(id, RR, o){ const d = reg[id], key = id + "|" + (d.key ? d.key(o) : ""); let b = built.get(key); if (b){ built.delete(key); built.set(key, b); return b; }
    b = d.build(st, o); b.id = id; b.R = RR; b.anchor = new Map(); b.hits = []; b.group.traverse(q => { if (q.isMesh && !/^(outline|glow|glass|blob|noline|shine|sheen)$/.test(q.name)) b.hits.push(q); });
    b.group.updateMatrixWorld(true); world(b.art); built.set(key, b); while (built.size > KEEP){ const [k, v] = built.entries().next().value; if (v === W.b) break; built.delete(k); free(v); } return b; }
  function show(b){ if (W.b === b) return; if (W.b) W.S.remove(W.b.group); W.glow.forEach(g => W.S.remove(g)); W.b = b; W.S.add(b.group); W.snap = true; R.shadowMap.needsUpdate = true;
    W.glow = (b.glow || []).map(q => { const m = new T.Sprite(new T.SpriteMaterial({ map: K.glowTex(), color: q.c || "#ffe0a0", opacity: q.a ?? .3, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.position.set(q.x, q.y, q.z); m.scale.setScalar(q.s || 60); m.userData = q; W.S.add(m); return m; }); }

  // 房間物件 → 登記的名字（C.world 每個地點的 top.rooms；過場自己的場景用 R.id3）
  const ids = new WeakMap();
  function idOfRoom(R){ if (!R) return ""; if (R.id3) return R.id3; if (!ids.has(R) && typeof C !== "undefined" && C && C.world) for (const [l, w] of Object.entries(C.world)) if (w && w.top && w.top.rooms) for (const [k, q] of Object.entries(w.top.rooms)) if (q && !ids.has(q)) ids.set(q, `${C.id}:${l}:${k}`); return ids.get(R) || ""; }
  const sceneOn = R => !!(st && !bad && R && reg[idOfRoom(R)]);

  /* ---------- 人：同一個人同一套造型只做一次 ---------- */
  const whoIs = (cur, q) => { if (q.kind === "you") return { id: "_you" }; const s = typeof C !== "undefined" && C && (C.suspects || []).find(o => o.id === q.id); return { id: q.id, name: cur && cur.hooks.nameOf ? cur.hooks.nameOf(q.id) : s ? s.name.replace(/（.*）/, "") : "", av: s && s.av }; };
  function person(cur, q, tag){ const L3 = LOOK3.of(q.L, whoIs(cur, q)), key = (tag || "") + (q.id || "?") + L3.key; let p = pool.get(key); if (!p){ p = new RIG.Person(st, { id: q.id, ...LOOK3.forStyle(L3, st.id) }); p.fresh = true; pool.set(key, p); if (pool.size > 40){ const k = pool.keys().next().value; if (k !== key){ const o = pool.get(k); W.S.remove(o.g); pool.delete(k); } } } return p; }
  const lies = a => { const A = RIG.ACTS[a]; return !!(A && Math.abs(A.k[A.k.length - 1].rot || 0) > 40); };          // 躺下、跌倒：身體要剛好橫著
  const HEAD = q => lies(q.act) ? (q.face || 1) * 90 : q.dir === "up" ? 180 : q.dir === "down" ? 0 : (q.face || 1) > 0 ? 62 : -62;      // 側面：轉 62 度就好，看得到臉
  function sync(cur, list, dt, b, tag){ const wall = b.R.wall || 0, live = new Set();
    list = list.filter(q => !(q.L && q.L.kind === "dog")); list.forEach(q => { const p = q.p3 = person(cur, q, tag); live.add(p); if (!p.g.parent) W.S.add(p.g); const x = q.x; let z = q.y - wall, up = 0; if (q.act === "lie"){ const a = spotIn(b, q.x - (q.face || 1) * 16, q.y - 2); if (a[1] > 3 && a[1] < 26){ up = a[1]; z = a[2]; } }   // 睡在床上：床有多高就多高
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), far = p.fresh || p.room !== b.id || d > 30; let head = HEAD(q); if (q.moving && d > .05 && !far) head = Math.atan2(dx, dz) / D; else if (q.moving && !far) head = p.goal; p.up = st.flat ? 0 : 9; p.room = b.id;
      p.drive({ x, z, head, moving: q.moving, dist: far ? 0 : d, act: q.moving ? "idle" : q.act || "idle", rate: q.rate, u: q.u, snap: far }, dt); p.g.position.y = up; p.fresh = false; });
    pool.forEach(p => { if (!live.has(p) && p.g.parent) W.S.remove(p.g); }); W.ppl = list.map(q => [q, q.p3]); }

  /* ---------- 鏡頭：橫向看到 250 格左右，跟著主角，不會照到房間外面太多 ---------- */
  const PITCH = 38, FOV = 27;
  function aim(x, z, ty, h, asp, pitch, fov){ const p = pitch * D, dist = h / 2 / Math.tan(fov / 2 * D); cam.fov = fov; cam.aspect = asp; cam.near = 5; cam.far = 1800; cam.position.set(x, ty + Math.sin(p) * dist, z + Math.cos(p) * dist); cam.lookAt(x, ty, z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
  // 影子的範圍跟著鏡頭（一次搬 8 格，影子邊緣才不會抖）
  function sun(x, z, rd){ const sx = Math.round(x / 8) * 8, sz = Math.round(Math.min(z + 14, rd / 2 + 20) / 8) * 8; if (W.key.target.position.x !== sx || W.key.target.position.z !== sz){ W.key.target.position.set(sx, 0, sz); R.shadowMap.needsUpdate = true; } W.key.position.set(sx + W.L.key[2][0], W.L.key[2][1], sz + W.L.key[2][2]); W.side.forEach(([l, q]) => l.position.set(sx + q[2][0], q[2][1], sz + q[2][2])); W.key.target.updateMatrixWorld(); }
  function camera(b, s, asp, dt){ const wall = b.R.wall || 0, rw = b.R.w, rd = b.R.h - wall; let v = b.view || 250, h = v / asp; if (h < 150){ h = 150; v = h * asp; } if (h > 206){ h = 206; v = h * asp; } const hw = v / 2, m = 14, x = hw - m > rw - hw + m ? rw / 2 : K.clamp(s.px, hw - m, rw - hw + m), z0 = Math.min(rd / 2, 50), z = K.clamp(46 + (s.py - wall - 30) * .36, z0, Math.max(z0, rd - 56)), k = W.snap ? 1 : 1 - Math.exp(-dt * 5); W.snap = false;
    W.cx = W.cx + (x - W.cx) * k; W.cz = (W.cz ?? z) + (z - (W.cz ?? z)) * k; aim(W.cx, W.cz, 20, h, asp, PITCH, FOV); sun(W.cx, W.cz, rd); }

  /* ---------- 畫一格 ---------- */
  function draw(cur, list, dt){ const c = cur.canvas, w = c.clientWidth, h = c.clientHeight; if (!boot() || !w || !h) return false; if (queue.size){ const q = [...queue.values()]; queue.clear(); q.forEach(paint); } walkAt = performance.now(); const b = get(cur); show(b); if (b.near) b.near.visible = true; const o = cur.hooks.opt ? cur.hooks.opt() : {}, wrap = c.parentNode; if (cv.parentNode !== wrap) wrap.insertBefore(cv, c);
    if (W.w !== w || W.h !== h || W.r !== ratio){ W.w = w; W.h = h; W.r = ratio; R.setPixelRatio(ratio); R.setSize(w, h, false); if (st.dot) st.dot.value = 3.4 * ratio; W.snap = true; }
    light(b, o); sync(cur, list, dt, b); (b.doors || []).forEach(q => { q.g.rotation.y = TOPW.doorAmt(cur.s.room, q.to) * (q.open ?? -95) * D; }); if (b.tick) b.tick(cur.s.t, o); W.glow.forEach(g => { const q = g.userData, ok = !q.on || q.on(o); g.visible = ok; g.scale.setScalar((q.s || 60) * (W.isNight ? 1.5 : 1)); }); camera(b, cur.s, w / h, dt); if (++odd % 2) R.shadowMap.needsUpdate = true; R.render(W.S, cam);
    const now = performance.now(), gap = now - last; last = now; if (gap < 400){ frames++; slow += gap; if (frames >= 45 || (slow > 1600 && frames > 4)){ const a = slow / frames; frames = slow = 0; if (a > 36 && ratio > 1) ratio = Math.max(1, ratio * .8); } } return true; }
  const hide = () => { if (cv && cv.parentNode) cv.remove(); walkAt = -1e9; };

  /* ---------- 過場、真相重現、人物大頭：同一個房間、同一班人，畫到任何一張 2D 畫布 ----------
     q = { cv 2D 畫布, R 房間物件, list 人 [{ id, L, x, y, act, dir, face, u, moving }], view { x, y 看哪裡（舊座標）, w 看多闊, pitch }, asp 長寬比, t, dt, o, over(g, w, h) 畫完再疊上去的字和箭頭 }
     走動畫面同時在畫的話先排隊，等它畫之前才一齊畫（兩邊共用同一個 3D 畫布，才不會互相蓋掉） */
  const queue = new Map(); let walkAt = -1e9, uid = 0;
  function scene(q){ if (!boot()) return false; q.tag = q.cv.dataset.e3 || (q.cv.dataset.e3 = "s" + ++uid + ":"); if (performance.now() - walkAt < 250) queue.set(q.cv, q); else paint(q); return true; }
  function paint(q){ const c = q.cv, asp = q.asp || 16 / 9, px = Math.min(2, window.devicePixelRatio || 1), full = Math.max(320, Math.round((c.clientWidth || 640) * px)), alive = performance.now() - walkAt < 250; let pw = full, ph = Math.round(full / asp);
    if (cv.width < pw || cv.height < ph){ if (alive){ const k = Math.min(cv.width / pw, cv.height / ph); pw = Math.floor(pw * k); ph = Math.floor(ph * k); } else { R.setPixelRatio(1); R.setSize(Math.max(cv.width, pw), Math.max(cv.height, ph), false); if (W) W.w = 0; } }
    const o = q.o || {}, b = getRoom(idOfRoom(q.R), q.R, o); show(b); if (st.dot) st.dot.value = 3.4 * pw / (c.clientWidth || 640); light(b, o); sync(null, q.list, q.dt, b, q.tag); if (b.tick) b.tick(q.t, o); W.glow.forEach(g => { const u = g.userData; g.visible = !u.on || u.on(o); g.scale.setScalar((u.s || 60) * (W.isNight ? 1.5 : 1)); });
    const wall = q.R.wall || 0, rd = q.R.h - wall, v = q.view || {}, vw = v.w || 220, x = v.x ?? q.R.w / 2, z = (v.y ?? q.R.h / 2) - wall; const go = zz => aim(x, zz, v.up ?? 18, vw / asp, asp, v.pitch ?? 30, v.fov || 27); go(z); const low = floorAt(0, -1), over = low - (b.edge ?? rd + 9); if (over > 0) go(z - over);      // 畫面下緣不要超過房間前面的牆
    if (b.near) b.near.visible = !q.list.some(k => k.p3 && k.p3.z < rd - 12); sun(x, z, rd); W.snap = true;
    const pr = R.getPixelRatio(); R.setScissorTest(true); R.setViewport(0, 0, pw / pr, ph / pr); R.setScissor(0, 0, pw / pr, ph / pr); R.shadowMap.needsUpdate = true; R.render(W.S, cam); R.setScissorTest(false); R.setViewport(0, 0, cv.width / pr, cv.height / pr);
    if (c.width !== full || c.height !== Math.round(full / asp)){ c.width = full; c.height = Math.round(full / asp); c.style.imageRendering = "auto"; } const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, 0, cv.height - ph, pw, ph, 0, 0, c.width, c.height); if (q.over) q.over(g, c.width, c.height, scr); return true; }

  /* ---------- 3D 位置 → 畫布上的比例（0～1）；舊座標 → 3D 位置 ---------- */
  const v = new T.Vector3(), ray = new T.Raycaster();
  const floorAt = (nx, ny) => { ray.setFromCamera(new T.Vector2(nx, ny), cam); const o = ray.ray, t = -o.origin.y / o.direction.y; return t > 0 ? o.origin.z + o.direction.z * t : -1e9; };          // 畫面上某一點的地面在哪裡
  const scr = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
  // 房間可以報到：b.marks = { 證物或小細節 id: [x, y, z] }（kit 的 S.mark(id) 會自動記）。有報到的就用真正的位置，沒有的照舊座標去找
  const markOf = (cur, q) => { const m = get(cur).marks; if (!m) return null; for (const id of q.ids || [q.id]) if (m[id]) return m[id]; return null; };
  // 舊畫面的一點 (x, y) 是房間裡哪一件東西：沿著舊畫面看出去的方向（45 度向下）射一條線，碰到什麼就是什麼
  const spot = (cur, x, y, rid) => spotIn(get(cur, rid), x, y);
  function spotIn(b, x, y){ const key = Math.round(x) + "," + Math.round(y); let a = b.anchor.get(key); if (a) return a; const wall = b.R.wall || 0; ray.set(v.set(x, 300, y - wall + 300).clone(), new T.Vector3(0, -Math.SQRT1_2, -Math.SQRT1_2)); ray.near = 0; ray.far = 1e4; const h = ray.intersectObjects(b.hits, false)[0];
    a = h ? [h.point.x, Math.max(0, h.point.y), h.point.z] : y < wall ? [x, wall - y, 1] : [x, 0, y - wall]; b.anchor.set(key, a); return a; }
  const spotAt = (cur, x, y) => scr(...spot(cur, x, y)), markAt = (cur, q) => { const m = markOf(cur, q); return m && scr(...m); };
  const personAt = (cur, x, y, up) => scr(x, up || 0, y - (roomDef(cur).wall || 0));
  // 出口的牌子放哪裡：後牆的門、樓梯＝那件東西中間；左右牆的門＝門的半高；下面的出口＝地上
  function exitAt(cur, e, r){ const RR = roomDef(cur), wall = RR.wall || 0, mx = r[0] + r[2] / 2, my = r[1] + r[3] / 2; if (r[0] <= 8 && r[3] > r[2]) return scr(3, 26, my - wall); if (r[0] + r[2] >= RR.w - 8 && r[3] > r[2]) return scr(RR.w - 3, 26, my - wall); if (r[1] + r[3] >= RR.h - 8) return scr(mx, 4, RR.h - wall - 4); return spotAt(cur, mx, my); }

  /* ---------- 點畫面：換回舊座標，之後照原本的規則判斷點到什麼 ---------- */
  function pick(cur, cx, cy){ const r = cur.canvas.getBoundingClientRect(), nx = (cx - r.left) / r.width * 2 - 1, ny = 1 - (cy - r.top) / r.height * 2, b = get(cur), RR = b.R, wall = RR.wall || 0; if (!cam) return [RR.w / 2, RR.h / 2];
    // 先看是不是點到人（主角自己不算，才可以點他腳邊的東西）
    let best = null, bd = 1; (W.ppl || []).forEach(([q, p]) => { if (q.kind === "you") return; const s = p.look.size || 1, hi = scr(p.x, (q.act && /^sit/.test(q.act) ? 36 : 44) * s, p.z), lo = scr(p.x, 0, p.z), h = (lo[1] - hi[1]) * r.height, dx = Math.abs(((nx + 1) / 2 - lo[0]) * r.width) / (h * .3), y = (1 - ny) / 2 * r.height, k = (lo[1] * r.height - y) / h; if (dx < 1 && k > -.04 && k < 1.04 && (dx < bd || !best)){ best = [p.x, p.z + wall - K.clamp(k * 38, 2, 38)]; bd = dx; } }); if (best) return best;
    // 再看有報到位置的東西：手指離它夠近就算點到
    let hit = null, hd = 1; cur.hooks.spots().forEach(q => { if (q.room && q.room !== cur.s.room) return; const m = markOf(cur, q); if (!m) return; const a = scr(...m), d = Math.hypot(((nx + 1) / 2 - a[0]) * r.width, ((1 - ny) / 2 - a[1]) * r.height) / (q.fresh ? 26 : 20); if (d < hd){ hd = d; hit = q; } }); if (hit) return [hit.r[0] + hit.r[2] / 2, hit.r[1] + hit.r[3] / 2];
    ray.setFromCamera(v.set(nx, ny, 0), cam); const h = ray.intersectObjects(b.hits, false)[0]; let P; if (h) P = h.point; else { const o = ray.ray, t = -o.origin.y / o.direction.y; P = t > 0 ? new T.Vector3().copy(o.origin).addScaledVector(o.direction, t) : new T.Vector3(RR.w / 2, 0, RR.h / 2); }
    if (P.x < 3 || P.x > RR.w - 3) return [K.clamp(P.x, 2, RR.w - 2), K.clamp(P.z + wall, wall + 2, RR.h - 2)];        // 左右牆：看它在地上的哪一段
    return [K.clamp(P.x, 0, RR.w), K.clamp(wall + P.z - P.y, 0, RR.h)]; }

  return { room, use, on, sceneOn, scene, draw, hide, pick, scr, spotAt, markAt, personAt, exitAt, get style(){ return st && st.id; }, get canvas(){ return cv; }, _: { reg, built, pool, get W(){ return W; }, get R(){ return R; }, get cam(){ return cam; }, spot } };
})();
