/* =========================================================
   把 3D 畫面接上遊戲（topdown.js 的俯視走動）
   - 位置、出口、站位、證物範圍、存檔全部用原本那一份。舊座標（x 向右、y 向下、牆高 wall）→ 3D：X＝x、Z＝y − wall、Y＝離地多高
   - 哪些房間有 3D 版：E3.room("案件:地點:房間", { build(st, o), key(o) })。沒有登記的房間照舊畫像素，所以可以一集一集換
   - 沒有載入這個檔、或者裝置開不到 3D：E3.on() 一直是 false，遊戲完全照舊
   - 畫面分兩層：下面是 3D 畫布（整個遊戲只用一個），上面是原本的 #worldcv（星星、箭頭、黑幕，也負責收點擊）
   ========================================================= */
const E3 = (() => {
  const T = THREE, D = Math.PI / 180, reg = {}, built = new Map(), pool = new Map(), KEEP = 5;
  if (typeof SP !== "undefined" && SP.ACTS) RIG.learn(SP.ACTS);      // 遊戲原本的動作表：沒有 3D 專用版本的動作照用那邊的角度
  let st = null, R = null, cv = null, cam = null, W = null, bad = false, ratio = 1, odd = 0, last = 0, slow = 0, frames = 0;

  /* ---------- 哪些房間、哪一種畫風 ---------- */
  const room = (id, def) => { reg[id] = def; };
  const idOf = (cur, rid) => `${typeof C !== "undefined" && C ? C.id : "?"}:${cur.lid}:${rid || cur.s.room}`;
  const roomDef = (cur, rid) => cur.def.top.rooms[rid || cur.s.room];
  const on = (cur, rid) => !!(st && !bad && cur && reg[idOf(cur, rid)]);
  function use(id){ if (st && st.id === id) return; drop(); pool.clear(); W = null; st = id ? STYLES[id] : null; }
  function drop(){ built.forEach(b => free(b)); built.clear(); }
  const free = b => { if (b.group.parent) b.group.parent.remove(b.group); b.group.traverse(q => { if (!q.isMesh) return; q.geometry.dispose(); (q.userData.own || []).forEach(o => o.dispose()); }); (b.halos || []).forEach(m => m.material.dispose()); };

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
  // 白天／晚上。b.nightL、b.dayL＝這間房間自己的燈光（陰天、黃昏、下雨……，見 sky3.js）
  // b.fog＝霧（{ c 顏色, n, f } 或 o => …）：比鏡頭看的那一點遠 n 格開始變白，遠 f 格就什麼都看不見；一團一團飄的霧是 k.fog
  function light(b, o){ const L = W.L, night = !!(b.night && b.night(o)), n = night ? { key: "#c3b8ff", k: .21, sky: "#8088e0", land: "#8a5a78", h: .24, env: .22, ...(L.night || {}), ...(b.nightL || {}) } : b.dayL || {}; W.haze = (typeof b.fog === "function" ? b.fog(o) : b.fog) || null; if (W.haze){ W.mist = W.mist || new T.Fog("#ffffff", 1, 2); W.mist.color.set(W.haze.c); } W.S.fog = W.haze ? W.mist : null; W.S.background = W.haze ? W.mist.color : night ? W.night : W.day; W.key.color.set(n.key || L.key[0]); W.key.intensity = L.key[1] * (n.k ?? 1); if (L.hemi){ W.hemi.intensity = L.hemi[2] * (n.h ?? 1); W.hemi.color.set(n.sky || L.hemi[0]); W.hemi.groundColor.set(n.land || L.hemi[1]); }
    W.S.environmentIntensity = (L.env || 0) * (n.env ?? 1); W.side.forEach(([l, q]) => { l.intensity = q[1] * (night ? .2 : 1); }); if (st.night && W.isNight !== night) st.night(night); W.isNight = night;
    const lamps = (b.lamps || []); W.pts.forEach((p, i) => { const q = lamps[i]; if (!q || (q.on && !q.on(o))){ p.intensity = 0; return; } p.position.set(q.x, q.y, q.z); p.color.set(q.c || "#ffd08a"); p.intensity = night ? (n.lamp ?? 5200) * (q.k || 1) : (q.day || 0); }); }

  /* ---------- 房間：第一次走進去才建，記住最近幾間 ---------- */
  const get = (cur, rid) => getRoom(idOf(cur, rid), roomDef(cur, rid), cur.hooks.opt ? cur.hooks.opt() : {});
  function getRoom(id, RR, o){ const d = reg[id], key = id + "|" + (d.key ? d.key(o) : ""); let b = built.get(key); if (b){ built.delete(key); built.set(key, b); return b; }
    b = d.build(st, o, RR); b.id = id; b.R = RR; b.anchor = new Map(); b.hits = []; b.group.traverse(q => { if (q.isMesh && !/^(outline|glow|glass|blob|noline|shine|sheen)$/.test(q.name)) b.hits.push(q); }); const up = new Set(); if (b.tall) b.tall.traverse(q => up.add(q)); b.walk = b.hits.filter(q => !up.has(q));
    b.group.updateMatrixWorld(true); b.blocked = blocked(b); world(b.art); built.set(key, b); while (built.size > KEEP){ const [k, v] = built.entries().next().value; if (v === W.b) break; built.delete(k); free(v); } return b; }
  /* ---------- 走得到哪裡：直接看家具真正佔了哪些地方（離地 5～40 之間有東西就走不過去），不用另外寫一份 ----------
     回傳 (x, y) => 舊座標這一點是不是被擋住；吊著的東西、前面的矮牆、玻璃光暈不算。
     看起來沒有東西、可是不能走的地方（海、水溝、躺在地上的人）：房間回傳 block:[[x0, z0, x1, z1]…] */
  const LOW = 5, HIGH = 40, CS = 2, BODY = [6, 4.5];
  function blocked(b, gone){ const wall = b.R.wall || 0, gw = Math.ceil(b.R.w / CS), gh = Math.ceil((b.R.h - wall) / CS), hit = new Uint8Array(gw * gh), P = [v0(), v0(), v0()];
    // 站在台階上的地方，高度從台階那一面算起
    const mark = (x, z) => { const i = Math.floor(x / CS), j = Math.floor(z / CS); if (i >= 0 && j >= 0 && i < gw && j < gh) hit[j * gw + i] = 1; }, step = (x, z) => b.ground ? Math.max(0, b.ground(x, z)) : 0, TOP = HIGH + (b.ground ? 24 : 0), dot = (x, y, z) => { y -= step(x, z); if (y >= LOW && y <= HIGH) mark(x, z); };
    const skip = new Set(); [b.near, ...(b.over || []), gone].forEach(g => g && g.traverse(q => skip.add(q)));
    b.walk.forEach(m => { if (skip.has(m) || m.name === "pic") return; const p = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : p.count; for (let i = 0; i < n; i += 3){ for (let k = 0; k < 3; k++) P[k].fromBufferAttribute(p, I ? I.getX(i + k) : i + k).applyMatrix4(m.matrixWorld);
      const [a, c, d] = P; if (Math.max(a.y, c.y, d.y) < LOW || Math.min(a.y, c.y, d.y) > TOP) continue; const N = Math.ceil(Math.max(a.distanceTo(c), c.distanceTo(d), d.distanceTo(a)) / 1.6); if (N <= 1){ dot(a.x, a.y, a.z); dot(c.x, c.y, c.z); dot(d.x, d.y, d.z); continue; }
      for (let r = 0; r <= N; r++) for (let t = 0; t <= N - r; t++){ const e = r / N, f = t / N, g = 1 - e - f; dot(a.x * g + c.x * e + d.x * f, a.y * g + c.y * e + d.y * f, a.z * g + c.z * e + d.z * f); } } });
    (b.block || []).forEach(([x0, z0, x1, z1]) => { for (let x = x0; x <= x1; x += CS) for (let z = z0; z <= z1; z += CS) mark(x, z); });
    const rx = Math.ceil(BODY[0] / CS), rz = Math.ceil(BODY[1] / CS), out = new Uint8Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (hit[j * gw + i]) for (let q = -rz; q <= rz; q++) for (let k = -rx; k <= rx; k++){ const x = i + k, y = j + q; if (x >= 0 && y >= 0 && x < gw && y < gh && (k * CS / BODY[0]) ** 2 + (q * CS / BODY[1]) ** 2 <= 1.15) out[y * gw + x] = 1; }
    const f = (x, y) => { const i = Math.floor(x / CS), j = Math.floor((y - wall) / CS); return i < 0 || j < 0 || i >= gw || j >= gh ? false : !!out[j * gw + i]; }; f.raw = (x, y) => { const i = Math.floor(x / CS), j = Math.floor((y - wall) / CS); return i >= 0 && j >= 0 && i < gw && j < gh && !!hit[j * gw + i]; }; return f; }
  const v0 = () => new T.Vector3();
  const solid = (cur, rid) => on(cur, rid) && boot() ? get(cur, rid).blocked : null;
  // 過場：這一點站不站得下人（有人的過場會收起來的東西不算）
  const standable = (RR, x, y, o) => { if (!boot()) return true; const b = getRoom(idOfRoom(RR), RR, timed(o || {})); return !(b.filled || (b.filled = blocked(b, b.front)))(x, y); };
  // 光暈是一張正對鏡頭的圖，鏡頭往下看，上半張會插進牆裡被切掉：深度算近一點（畫面上的位置不變）
  const halo = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("gl_Position = projectionMatrix * mvPosition;", "gl_Position = projectionMatrix * mvPosition; vec4 nearer = projectionMatrix * ( mvPosition + vec4( 0., 0., 18., 0. ) ); gl_Position.z = nearer.z / nearer.w * gl_Position.w;"); }; m.customProgramCacheKey = () => "halo"; return m; };
  const sprite = q => { const m = new T.Sprite(halo(new T.SpriteMaterial({ map: K.glowTex(), color: q.c || "#ffe0a0", opacity: q.a ?? .3, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false }))); m.position.set(q.x, q.y, q.z); m.scale.setScalar(q.s || 60); m.userData = q; return m; };
  function show(b){ if (W.b === b) return; if (W.b) W.S.remove(W.b.group); W.glow.forEach(g => W.S.remove(g)); W.b = b; W.S.add(b.group); W.snap = true; R.shadowMap.needsUpdate = true;
    W.glow = b.halos || (b.halos = (b.glow || []).map(sprite)); W.glow.forEach(g => W.S.add(g)); }

  // 房間物件 → 登記的名字（C.world 每個地點的 top.rooms；過場自己的場景用 R.id3）
  const ids = new WeakMap();
  function idOfRoom(R){ if (!R) return ""; if (R.id3) return R.id3; if (!ids.has(R) && typeof C !== "undefined" && C && C.world) for (const [l, w] of Object.entries(C.world)) if (w && w.top && w.top.rooms) for (const [k, q] of Object.entries(w.top.rooms)) if (q && !ids.has(q)) ids.set(q, `${C.id}:${l}:${k}`); return ids.get(R) || ""; }
  const sceneOn = R => !!(st && !bad && R && reg[idOfRoom(R)]);
  // "hall"（只有一棟房子的集）、"farm/tearoom"（地點/房間）→ 房間物件
  const roomAt = p => { const W0 = typeof C !== "undefined" && C && C.world, [l, r] = p.split("/"), w = W0 && W0[r ? l : "_"]; return w && w.top ? w.top.rooms[r || l] : null; };

  /* ---------- 表情：造型、劇本沒有指定的人，看他現在的處境 ----------
     房間裡：剛被質問 → 嚇一跳（遊戲的 moodOf）；沒在說話 → 今天在做什麼（DAILY 的 doing）→ 手上的動作 → 平靜。
     過場、片段裡只看動作。自己和搭檔在房間裡平常帶一點笑。 */
  const FEEL = [
    [/發抖|不敢|縮了一下|縮在.*膝|嚇|抱著自己(?!的)/, "scared"],
    [/哭|眼淚|眼睛.{0,3}(紅|腫)|擦眼睛|靈堂|紙錢|蓮花|遺物|遺照|(先生|太太|丈夫|爸爸|媽媽|父親|母親|女兒|兒子|佛桌上|結婚).{0,3}照|碗筷/, "sad"],
    [/沒睡|睡意|酒還沒醒|太陽穴|下面是黑|打瞌睡/, "tired"],
    [/不耐煩|難看|不高興|叉腰|罵|擋著|擋在/, "angry"],
    [/臉色.{0,4}(差|白)|抖|咬指甲|搓(?!著手取暖)|走來走去|坐不住|擦汗|皺|聲音壓|壓低聲音|聲音很小|偷偷|偷看|撥了又撥|嘆|看手錶|一直看(手機|著(他|她|自己的手|門口))|盯著手機|一直在震|摳|有話想說|緊緊/, "worried"],
    [/發呆|低著頭(?=。|，|$)|沒有動(?!手|過)|一動也不動|什麼都沒做|沒有走進去|不想進去|一口.{0,4}沒/, "sad"],
    [/翹著腳/, "smug"], [/曬太陽|哼著|笑/, "smile"]];
  const byAct = a => /cry/i.test(a) ? "sad" : /phone/i.test(a) ? "worried" : /drink/i.test(a) ? "tired" : "";
  function feel(q, live){ if (live && (q.kind === "you" || q.kind === "buddy")) return {}; const act = q.act || "", tear = /cry/i.test(act), s = live && (C.suspects || []).find(o => o.id === q.id); if (!s) return { mood: byAct(act) || "plain", tear };
    const m = moodOf(s, {}), day = dailyOf(s).doing || "", hit = !m.mood && FEEL.find(([r]) => r.test(day)); return { mood: m.mood || (hit ? hit[1] : byAct(act) || "plain"), sweat: m.sweat, tear: m.tear || tear }; }

  /* ---------- 人：同一個人同一套造型只做一次 ---------- */
  // 片段裡的 xuL、wuC（同一個人在監視器裡的造型）也認得出是誰，夥伴的衣服才會一樣
  // 固定班底在某一集沒有列進人物表的時候（只在咖啡店露面），照主線的名字認人，衣服的顏色才不會變
  const regular = q => { if (/^shen[A-Z]/.test(q.id || "") && q.L && q.L.hairStyle === "short" && !q.L.glasses) return "沈岳"; const id = ((q.id || "").match(/^[a-z]+/) || [""])[0], A = typeof ARC !== "undefined" && ARC.look && ARC.look(id), L = q.L; return A && L && A.hairStyle === L.hairStyle && !A.glasses === !L.glasses ? ARC.name(id) || "" : ""; };
  const whoIs = (cur, q) => { if (q.kind === "you" || /^you[A-Z]/.test(q.id || "") && !(typeof C !== "undefined" && C && (C.suspects || []).some(s => s.id === "you"))) return { id: "_you" }; const all = typeof C !== "undefined" && C && C.suspects || [], s = all.find(o => o.id === q.id) || /^[a-z]+[A-Z_]/.test(q.id || "") && all.find(o => o.id === q.id.match(/^[a-z]+/)[0]); return { id: q.id, name: cur && cur.hooks.nameOf ? cur.hooks.nameOf(q.id) : s ? s.name.replace(/（.*）/, "") : regular(q), av: s && s.av }; };
  function person(cur, q, tag){ const L3 = LOOK3.of(q.L, whoIs(cur, q)), key = (tag || "") + (q.id || "?") + L3.key; let p = pool.get(key); if (!p){ p = new RIG.Person(st, { id: q.id, ...LOOK3.forStyle(L3, st.id) }); p.fresh = true; pool.set(key, p); if (pool.size > 40){ const k = pool.keys().next().value; if (k !== key){ const o = pool.get(k); W.S.remove(o.g); pool.delete(k); } } } return p; }
  // 房間可以指定：站在舊座標某一點做某件事的人，在 3D 裡的位置和姿勢（坐在椅子上、躺在床上）
  // b.poses = [{ at:[x, y], act 只有這個動作才算, x, z, up 離地, head 面向幾度, turn 頭再轉幾度, as 換成哪個動作 }]
  // b.wear(q, o)＝在這間房裡身上多出來的東西（繃帶、灰塵）、b.hold(q, o)＝閒著、走路的時候手上拿的（片段的動作，例如 "stand+shine" 手電筒）、b.gait(q, o)＝走路換成別的走法（"crawl" 用爬的）
  // 走動的畫面才有：o.walk＝1；b.tick 收到的 o.me＝主角在哪裡 { x, z, head }
  const poseOf = (b, q) => q.moving ? null : (b.poses || []).find(r => Math.abs(q.x - r.at[0]) < 4 && Math.abs(q.y - r.at[1]) < 4 && (!r.act || r.act === q.act));
  const lies = a => { const A = RIG.ACTS[a]; return !!(A && Math.abs(A.k[A.k.length - 1].rot || 0) > 40); };          // 躺下、跌倒：身體要剛好橫著
  const HEAD = q => lies(q.act) ? (q.face || 1) * 90 : q.dir === "up" ? 180 : q.dir === "down" ? 0 : (q.face || 1) > 0 ? 62 : -62;      // 側面：轉 62 度就好，看得到臉
  const deg = a => ((a + 180) % 360 + 360) % 360 - 180;
  function sync(cur, list, dt, b, tag, o){ const wall = b.R.wall || 0, live = new Set(), me = list.find(q => q.kind === "you");
    list = list.filter(q => !(q.L && q.L.kind === "dog")); list.forEach(q => { const w = b.wear && b.wear(q, o), p = q.p3 = person(cur, w ? { ...q, L: { ...q.L, ...w } } : q, tag); live.add(p); if (!p.g.parent) W.S.add(p.g); const po = poseOf(b, q); let x = q.x, z = q.y - wall, up = q.up !== undefined ? q.up : b.ground ? b.ground(x, z) : 0; if (po){ const near = !p.fresh && p.room === b.id && Math.hypot((po.x ?? x) - p.x, (po.z ?? z) - p.z) < 30, k = near ? Math.min(1, dt * 7) : 1; x = p.x * (1 - k) + (po.x ?? x) * k; z = p.z * (1 - k) + (po.z ?? z) * k; up = (near ? p.g.position.y : 0) * (1 - k) + (po.up ?? up) * k; } else if (q.act === "lie"){ const a = spotIn(b, q.x - (q.face || 1) * 16, q.y - 2); if (a[1] > 3 && a[1] < 26){ up = a[1]; z = a[2]; } }   // 睡在床上：床有多高就多高
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), far = p.fresh || p.room !== b.id || d > 30; let head = po && po.head !== undefined ? po.head : q.head !== undefined && (q.aim || !lies(q.act)) ? q.head : HEAD(q); if (q.aim) ; else if (q.moving && d > .05 && !far){ head = Math.atan2(dx, dz) / D; if (q.toward) head -= Math.sin(head * D) * q.toward; } else if (q.moving && !far) head = p.goal; let turn = q.turn ? -Math.sign(Math.sin(head * D)) * q.turn : po && po.turn || 0;
      // 正在跟主角說話的人看著主角：閒著站的整個人轉過去，坐著、手上在忙的只轉頭
      if (q.mark && me && !q.moving && !lies(q.act)){ if (!po && /^(idle|talk|cross|clasp|think)?$/.test(q.act || "")) head = me.x > x ? 62 : -62; else turn = K.clamp(deg(Math.atan2(me.x - x, me.y - wall - z) / D - head), -48, 48); }
      p.turn = turn; p.up = st.flat || q.nod ? 0 : 9; p.nod = (p.nod || 0) + ((q.nod || 0) * (st.flat ? .5 : 1) - (p.nod || 0)) * (far ? 1 : Math.min(1, dt * 8)); p.cam = W.yaw || 0; p.room = b.id;
      // 一直拿著公事包、拐杖的人：站著、走路、說話的時候手上都有
      const L = q.L || {}, F = q.mood || L.mood ? {} : feel(q, cur), act = q.moving ? "idle" : po && po.as || q.act || "idle", crawl = b.gait && !(po && po.as) && b.gait(q, o), keep = crawl || !q.items && !q.carry && /^(idle|talk)$/.test(act) && (b.hold && b.hold(q, o) || (p.look.case || p.look.cane) && "stand"), own = keep ? (p.own || (p.own = {}))[keep] || (p.own[keep] = CLIP3.pose(keep, p.look)) : null, hand = own || (q.items ? { act: q.act, items: q.items } : { act }); if (crawl && !far) p.step = (p.step || 0) + d / 9;
      p.drive({ x, z, head, moving: q.moving && !crawl, dist: far ? 0 : d, act: hand.act, items: hand.items, rate: q.rate, u: crawl ? p.step || 0 : q.u, load: q.carry, swap: typeof b.swap === "function" ? b.swap(q) : b.swap, mood: q.mood || po && po.mood || L.mood || F.mood, tear: q.tear || L.tear || F.tear, sweat: q.sweat || L.sweat || F.sweat, say: L.talk || act === "talk" || q.talking, snap: far }, dt); p.g.position.y = up; p.fresh = false; });
    pool.forEach(p => { if (!live.has(p) && p.g.parent) W.S.remove(p.g); }); W.ppl = list.map(q => [q, q.p3]); }

  /* ---------- 鏡頭：橫向看到 250 格左右，跟著主角，不會照到房間外面太多 ---------- */
  const PITCH = 38, FOV = 27;
  function aim(x, z, ty, h, asp, pitch, fov, yaw, roll){ const p = pitch * D, w = (yaw || 0) * D, dist = h / 2 / Math.tan(fov / 2 * D); cam.fov = fov; cam.aspect = asp; cam.near = 5; cam.far = 1800; if (W.haze){ W.mist.near = dist + W.haze.n; W.mist.far = dist + W.haze.f; } cam.position.set(x + Math.sin(w) * Math.cos(p) * dist, ty + Math.sin(p) * dist, z + Math.cos(w) * Math.cos(p) * dist); cam.lookAt(x, ty, z); if (roll) cam.rotateZ(roll * D); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
  // 影子的範圍跟著鏡頭（一次搬 8 格，影子邊緣才不會抖）
  function sun(x, z, rd, back){ const e = back ? -1 : 1, sx = Math.round(x / 8) * 8, sz = Math.round(Math.min(z + 14, rd / 2 + 20) / 8) * 8; if (W.key.target.position.x !== sx || W.key.target.position.z !== sz || (W.sunSide || 1) !== e){ W.key.target.position.set(sx, 0, sz); W.sunSide = e; R.shadowMap.needsUpdate = true; } W.key.position.set(sx + e * W.L.key[2][0], W.L.key[2][1], sz + e * W.L.key[2][2]); W.side.forEach(([l, q]) => l.position.set(sx + e * q[2][0], q[2][1], sz + e * q[2][2])); W.key.target.updateMatrixWorld(); }
  // 畫面上緣大約在後牆頂（b.h）、下緣大約在房間前面（b.edge）：淺的房間就拉近一點，不要露出一大片空白
  const TANT = Math.tan((PITCH - FOV / 2) * D), TANB = Math.tan((PITCH + FOV / 2) * D);
  // 房間回傳 pan: x => 鏡頭的 x（主角走不到的另一邊也要看得到，例如隔板的後面；主角一定留在畫面裡）；wide: 至少看得到這麼寬（直拿的時候鏡頭會退後一點）
  // 望清楚：房間回傳 peeks: { 小細節或證物的 id: { eye: [x, y, z] 鏡頭放在哪裡, pitch 負的＝往上看, yaw, fov, me: 0＝主角、夥伴、站在鏡頭旁邊的人先不要畫, keep: [人物代號] 站得再近也照樣畫, side: 0＝放在正中間（證物的說明卡在寬的畫面右上角，所以本來會往右轉一點，讓東西出現在左邊；小細節沒有說明卡，不用讓） } }
  // 說明卡打開的時候鏡頭慢慢移過去（牆的上半截 k.tall 也一起出現），關掉、或者主角走開，再慢慢回來
  const lookup = (b, s) => { const id = b.peeks && typeof peek !== "undefined" && peek && !(s.path && s.path.length) && peek.id; return id && b.peeks[id] || null; };
  const lookAt = (q, asp, card) => { const t = Math.tan((q.fov || 44) / 2 * D) * Math.max(1, 1.24 / asp), yaw = (q.yaw || 0) - (asp > 1.2 && card && q.side !== 0 ? Math.atan(t * asp * .3) / D : 0), pitch = q.pitch ?? 20, far = 40, c = Math.cos(pitch * D) * far, [x, y, z] = q.eye; return { x: x - Math.sin(yaw * D) * c, z: z - Math.cos(yaw * D) * c, up: y - Math.sin(pitch * D) * far, h: 2 * far * t, pitch, fov: 2 * Math.atan(t) / D, yaw }; };
  function camera(b, s, asp, dt){ const wall = b.R.wall || 0, rw = b.R.w, rd = b.R.h - wall, top = (b.h ?? 74) + 2, edge = b.edge ?? rd + 9, up = b.up ?? 20, low = b.minH || 150; let v = b.view || 250, h = v / asp; if (h < low){ h = low; v = h * asp; } const fit = b.fit || Math.min(206, Math.max(108, rd * .616 + top * .79 + 6)); if (h > fit){ h = fit; v = h * asp; } if (b.wide && v < b.wide){ v = b.wide; h = v / asp; } const hw = v / 2, m = 14, far = Math.max(0, hw * .8 - 13), px = b.pan ? s.px + K.clamp(b.pan(s.px) - s.px, -far, far) : s.px, x = hw - m > rw - hw + m ? rw / 2 : K.clamp(px, hw - m, rw - hw + m);
    const dist = h / 2 / Math.tan(FOV / 2 * D), back = Math.cos(PITCH * D) * dist, high = up + Math.sin(PITCH * D) * dist, z0 = (high - top) / TANT - back, z1 = edge - back + high / TANB, z = z0 > z1 ? (z0 + z1) / 2 : K.clamp(46 + (s.py - wall - 30) * .36, z0, z1), cut = W.snap, k = cut ? 1 : 1 - Math.exp(-dt * 5); W.snap = false;
    W.cx = W.cx + (x - W.cx) * k; W.cz = (W.cz ?? z) + (z - (W.cz ?? z)) * k; const pk = lookup(b, s); if (pk){ W.pk = pk; W.pkC = peek.kind !== "detail"; } if (W.pkB !== b){ W.pkB = b; W.pa = 0; W.pk = pk; } W.pa = (W.pa || 0) + ((pk ? 1 : 0) - (W.pa || 0)) * (cut ? 1 : 1 - Math.exp(-dt * 2.6)); if (W.pa < .004) W.pa = 0;
    if (W.pa && W.pk){ const a = W.pa * W.pa * (3 - 2 * W.pa), q = lookAt(W.pk, asp, W.pkC), mix = (m, n) => m + (n - m) * a; if (b.tall) b.tall.visible = true; if (W.pk.me === 0) W.ppl.forEach(([w, p]) => { if (w.kind === "you" || w.kind === "buddy" || Math.hypot(p.x - W.pk.eye[0], p.z - W.pk.eye[2]) < 38 && !(W.pk.keep || []).includes(w.id)) p.g.visible = a < .3; }); aim(mix(W.cx, q.x), mix(W.cz, q.z), mix(up, q.up), mix(h, q.h), asp, mix(PITCH, q.pitch), mix(FOV, q.fov), q.yaw * a); } else aim(W.cx, W.cz, up, h, asp, PITCH, FOV); sun(W.cx, W.cz, rd); }

  /* ---------- 門：走動時照遊戲的開關（TOPW.doorAmt）；過場、重現、片段＝有人走過去或者正在開門就開，走開就慢慢關 ---------- */
  const swing = (d, a) => { if (d.stay) a = Math.max(a, d.stay); d.amt = a; if (d.slide) d.g.position.x = a * d.slide; else if (d.roll) d.g.scale.y = 1 - a * d.roll; else d.g.rotation.y = a * (d.open ?? -95) * D; };
  const doorAt = (b, d) => { if (!d.at){ const e = (b.R.exits || []).find(e => e.to === d.to), r = e && (((b.gates || {})[e.to] || {}).r || e.r); d.at = r ? [r[0] + r[2] / 2, r[1] + r[3] / 2] : [1e9, 0]; } return d.at; };
  // 門不在舊圖的位置（斜的牆角……）：b.gates = { 去哪裡: { r: [x, y, w, h] 走到哪裡算出去, at: [x, y] 從那邊進來站哪裡, hit: [x, y, w, h] 點哪裡算點到門 } }，都是舊座標；牌子用 b.tags
  const gate = (cur, to, rid) => on(cur, rid) && boot() ? (get(cur, rid).gates || {})[to] || null : null;
  function doors(b, q){ const k = q.snap ? 1 : 1 - Math.exp(-q.dt * 7); (b.doors || []).forEach(d => { const [x, y] = doorAt(b, d), near = q.list.some(p => (p.moving || /door/i.test(p.act || "")) && Math.hypot(p.x - x, p.y - y) < 30), set = q.door && q.door(d.to, near), goal = +(set === undefined || set === null ? near : set), a = d.amt || 0; swing(d, a + (goal - a) * k); }); }

  /* ---------- 畫一格 ---------- */
  // 牆上的鐘走的是遊戲裡的時間；片段、重現自己會給 now；場景寫了幾點（hh、mm）就照它的
  const timed = o => o.now === undefined && o.hh !== undefined ? { ...o, now: o.hh * 60 + (o.mm || 0) } : o.now === undefined && typeof CLK === "function" && typeof C !== "undefined" && C && S && CLK() ? { ...o, now: nowMin() } : o;
  function draw(cur, list, dt){ const c = cur.canvas, w = c.clientWidth, h = c.clientHeight; if (!boot() || !w || !h) return false; if (queue.size){ const q = [...queue.values()]; queue.clear(); q.forEach(paint); } walkAt = performance.now(); const b = get(cur); show(b); if (b.near) b.near.visible = true; if (b.tall) b.tall.visible = false; if (b.front) b.front.visible = true; const o = { ...timed(cur.hooks.opt ? cur.hooks.opt() : {}), walk: 1 }, wrap = c.parentNode; if (cv.parentNode !== wrap) wrap.insertBefore(cv, c);
    if (W.w !== w || W.h !== h || W.r !== ratio){ W.w = w; W.h = h; W.r = ratio; R.setPixelRatio(ratio); R.setSize(w, h, false); if (st.dot) st.dot.value = 3.4 * ratio; W.snap = true; }
    light(b, o); W.yaw = 0; sync(cur, b.people ? list.concat(b.people(o).map(q => ({ ...q, prop: 1 }))) : list, dt, b, "", o); const me = list.find(q => q.kind === "you"); if (me && me.p3) o.me = { x: me.p3.x, z: me.p3.z, head: me.p3.head }; (b.doors || []).forEach(d => swing(d, TOPW.doorAmt(cur.s.room, d.to))); if (b.tick) b.tick(cur.s.t, o); W.glow.forEach(g => { const q = g.userData, ok = !q.on || !!q.on(o); g.visible = ok; g.scale.setScalar((q.s || 60) * (W.isNight ? 1.5 : 1)); }); camera(b, cur.s, w / h, dt); if (++odd % 2) R.shadowMap.needsUpdate = true; R.render(W.S, cam);
    const now = performance.now(), gap = now - last; last = now; if (gap < 400){ frames++; slow += gap; if (frames >= 45 || (slow > 1600 && frames > 4)){ const a = slow / frames; frames = slow = 0; if (a > 36 && ratio > 1) ratio = Math.max(1, ratio * .8); } } return true; }
  const hide = () => { if (cv && cv.parentNode) cv.remove(); walkAt = -1e9; };

  /* ---------- 過場、真相重現、人物大頭：同一個房間、同一班人，畫到任何一張 2D 畫布 ----------
     q = { cv 2D 畫布, R 房間物件, list 人 [{ id, L, x, y, up 離地, act, dir, face, head 面向幾度（aim＝走路、躺著的時候也照這個方向）, toward 橫著走的時候臉往鏡頭轉幾度, turn 只有頭往鏡頭轉幾度, u, moving, items 手上的東西 }], extra 另外加進來的東西（車）, door (去哪裡, 有人在旁邊) => 開多少（不寫＝自動）, snap 時間跳了（門直接到位）, view { x, y 看哪裡（舊座標）, w 看多闊, pitch }, asp 長寬比, t, dt, o, over(g, w, h) 畫完再疊上去的字和箭頭,
         parts 分割畫面：[{ R, list, view, o, door, extra, rect:[左, 上, 寬, 高]（0～1） }]，一格一格畫到同一張畫布上 }
     走動畫面同時在畫的話先排隊，等它畫之前才一齊畫（兩邊共用同一個 3D 畫布，才不會互相蓋掉） */
  const queue = new Map(); let walkAt = -1e9, uid = 0;
  // 每張畫布有自己的一班人；畫布不在畫面上了（下一句台詞會換一張新的畫布），新的那張就接手同一班人，不用重做
  const tags = []; function tagOf(c){ if (c.dataset.e3) return c.dataset.e3; const free = tags.find(q => !q[0].isConnected) || (tags.push([c, "s" + ++uid + ":"]), tags[tags.length - 1]); free[0] = c; return c.dataset.e3 = free[1]; }
  function scene(q){ if (!boot()) return false; q.tag = tagOf(q.cv); if (performance.now() - walkAt < 250) queue.set(q.cv, q); else paint(q); return true; }
  function paint(q){ if (q.parts){ q.parts.forEach((p, i) => paint({ ...q, ...p, parts: null, over: i === q.parts.length - 1 && q.over })); return true; }
    const c = q.cv, whole = q.asp || 16 / 9, [rx, ry, rw, rh] = q.rect || [0, 0, 1, 1], asp = whole * rw / rh, px = Math.min(2, window.devicePixelRatio || 1), full = Math.max(320, Math.round((c.clientWidth || 640) * px)), tall = Math.round(full / whole), alive = performance.now() - walkAt < 250; let pw = Math.round(full * rw), ph = Math.round(tall * rh);
    if (cv.width < pw || cv.height < ph){ if (alive){ const k = Math.min(cv.width / pw, cv.height / ph); pw = Math.floor(pw * k); ph = Math.floor(ph * k); } else { R.setPixelRatio(1); R.setSize(Math.max(cv.width, pw), Math.max(cv.height, ph), false); if (W) W.w = 0; } }
    const o = timed(q.o || {}), b = getRoom(idOfRoom(q.R), q.R, o); show(b); if (st.dot) st.dot.value = 3.4 * pw / rw / (c.clientWidth || 640); light(b, o); if (b.absent) q.list = q.list.filter(p => !b.absent(p, o)); if (b.dress) q.list = q.list.map(p => ({ ...p, ...b.dress(p, o) })); const v = q.view || b.shot && b.shot(q.list.map(p => ({ ...p, x3: (poseOf(b, p) || {}).x })), o) || q.auto || {}; if (b.people) q.list = q.list.concat(b.people(o)); W.yaw = v.yaw || 0; sync(null, q.list, q.dt, b, q.tag, o); doors(b, q); if (b.tick) b.tick(q.t, o); W.glow.forEach(g => { const u = g.userData; g.visible = !u.on || !!u.on(o); g.scale.setScalar((u.s || 60) * (W.isNight ? 1.5 : 1)); });
    const wall = q.R.wall || 0, rd = q.R.h - wall, vw = v.w || 220, x = v.x ?? q.R.w / 2, z = (v.y ?? q.R.h / 2) - wall; const go = zz => aim(x, zz, v.up ?? 18, vw / asp, asp, v.pitch ?? 30, v.fov || 27, v.yaw, v.roll); go(z); const low = floorAt(0, -1), over = low - (b.edge ?? rd + 9); if (over > 0) go(z - over);      // 畫面下緣不要超過房間前面的牆
    if (b.near) b.near.visible = !((o.clip || !q.view) && !q.list.length) && !q.list.some(k => k.p3 && k.p3.z < rd - 12); if (b.tall) b.tall.visible = (!o.clip || !!o.tall) && !q.low; if (b.front) b.front.visible = !!(o.clip || q.view || !q.list.length || q.list.some(k => /^sit/.test(k.act || ""))); sun(x, z, rd, v.sun); W.snap = true;
    const pr = R.getPixelRatio(); R.setScissorTest(true); R.setViewport(0, 0, pw / pr, ph / pr); R.setScissor(0, 0, pw / pr, ph / pr); (q.extra || []).forEach(g => W.S.add(g)); R.shadowMap.needsUpdate = true; R.render(W.S, cam); (q.extra || []).forEach(g => W.S.remove(g)); R.setScissorTest(false); R.setViewport(0, 0, cv.width / pr, cv.height / pr);
    if (c.width !== full || c.height !== tall){ c.width = full; c.height = tall; c.style.imageRendering = "auto"; } const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, 0, cv.height - ph, pw, ph, full * rx, tall * ry, full * rw, tall * rh); if (q.over) q.over(g, c.width, c.height, scr); return true; }

  /* ---------- 3D 位置 → 畫布上的比例（0～1）；舊座標 → 3D 位置 ---------- */
  const v = new T.Vector3(), ray = new T.Raycaster();
  const floorAt = (nx, ny) => { ray.setFromCamera(new T.Vector2(nx, ny), cam); const o = ray.ray, t = -o.origin.y / o.direction.y; return t > 0 ? o.origin.z + o.direction.z * t : -1e9; };          // 畫面上某一點的地面在哪裡
  const scr = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
  // 房間可以報到：b.marks = { 證物或小細節 id: [x, y, z] }（kit 的 S.mark(id) 會自動記）。有報到的就用真正的位置，沒有的照舊座標去找
  const markOf = (cur, q) => { const m = get(cur).marks; if (!m) return null; for (const id of q.ids || [q.id]) if (m[id]) return m[id]; return null; };
  // 3D 的房間把這樣東西擺到別處去了（報到的位置離舊座標的框很遠）：點到舊的框裡，就不是點它
  const moved = (cur, q) => { const m = markOf(cur, q); if (!m) return false; const [x, y, w, h] = q.r, X = m[0], Y = (get(cur).R.wall || 0) + m[2] - m[1]; return Math.hypot(Math.max(x - X, 0, X - x - w), Math.max(y - Y, 0, Y - y - h)) > 16; };
  // 舊畫面的一點 (x, y) 是房間裡哪一件東西：沿著舊畫面看出去的方向（45 度向下）射一條線，碰到什麼就是什麼
  const spot = (cur, x, y, rid) => spotIn(get(cur, rid), x, y);
  function spotIn(b, x, y){ const key = Math.round(x) + "," + Math.round(y); let a = b.anchor.get(key); if (a) return a; const wall = b.R.wall || 0; ray.set(v.set(x, 300, y - wall + 300).clone(), new T.Vector3(0, -Math.SQRT1_2, -Math.SQRT1_2)); ray.near = 0; ray.far = 1e4; const h = ray.intersectObjects(b.walk, false)[0];
    a = h ? [h.point.x, Math.max(0, h.point.y), h.point.z] : y < wall ? [x, wall - y, 1] : [x, 0, y - wall]; b.anchor.set(key, a); return a; }
  const spotAt = (cur, x, y) => scr(...spot(cur, x, y)), markAt = (cur, q) => { const m = markOf(cur, q); return m && scr(...m); };
  // 人真正畫在哪裡：坐到椅子上、躺在床上的人跟舊座標不一樣。[腳邊, 頭頂]（帽子也算進去，每個人只量一次）
  const crown = p => p.crown || (p.crown = (() => { const h = p.j.head, inv = new T.Matrix4(), m4 = new T.Matrix4(), all = new T.Box3(), one = new T.Box3(); p.g.updateMatrixWorld(true); inv.copy(h.matrixWorld).invert();
    h.traverse(m => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); all.union(one.copy(m.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld))); }); return new T.Vector3(0, all.max.y, 0); })());
  const bodyOf = p => [new T.Vector3(p.x, p.g.position.y, p.z), p.j.head.localToWorld(crown(p).clone())];
  const crownAt = q => bodyOf(q.p3)[1];          // 過場裡這個人的頭頂（畫箭頭用）
  const drawnAt = (x, y) => (W && W.ppl || []).find(([q]) => q.x === x && q.y === y);
  // up：0＝腳邊，44＝頭頂，再大＝頭頂上面
  const personAt = (cur, x, y, up) => { const e = drawnAt(x, y), h = up || 0; if (!e) return scr(x, h, y - (roomDef(cur).wall || 0)); const [foot, top] = bodyOf(e[1]); foot.lerp(top, Math.min(1, h / 44)); return scr(foot.x, foot.y + Math.max(0, h - 44), foot.z); };
  // 有人站在舊座標 (x, y) 的話會擋住幾樣東西（還沒看過的算 1，看過的算一半）：鏡頭從前面往下看，前面的人擋住後面的東西
  const covers = (cur, x, y) => { const z = y - (roomDef(cur).wall || 0); return cur.hooks.spots().reduce((n, q) => { if (q.room && q.room !== cur.s.room) return n; const m = boot() && markOf(cur, q), h = m ? m[1] + (z - m[2]) * .78 : -1; return n + (m && z > m[2] && Math.abs(m[0] - x) < 14 && h > 0 && h < 48 ? q.fresh ? 1 : .5 : 0); }, 0); };
  // 要走到誰旁邊的時候用：那個人在 3D 房間裡的舊座標
  const placeOf = (cur, q) => { const po = boot() && poseOf(get(cur), q) || {}; return [po.x ?? q.x, po.z === undefined ? q.y : po.z + (roomDef(cur).wall || 0)]; };
  // 查某樣東西要站哪裡，房間可以自己指定（b.stand = { 證物: [x, y] }，舊座標）：家具擺法跟舊畫面不一樣，原本的位置可能在櫃台裡面、椅子上
  const standOf = (cur, q) => { const own = boot() && get(cur, q.room).stand, id = own && (q.ids || [q.id]).find(i => own[i]); return id ? own[id] : null; };
  // 出口的牌子放哪裡：牆上的門＝門的上緣（站在門口的人不會被牌子遮住臉）；房間中間的樓梯＝那件東西中間；下面的出口＝地上；房間可以自己指定（b.tags = { 去哪裡: [x, y, z] }），免得蓋住證物
  function exitAt(cur, e, r){ const RR = roomDef(cur), wall = RR.wall || 0, mx = r[0] + r[2] / 2, my = r[1] + r[3] / 2, tag = (get(cur).tags || {})[e.to]; if (tag) return scr(...tag);
    const q = e.art || e.r, left = q[0] <= 8, right = q[0] + q[2] >= RR.w - 8; if (q[3] > q[2] && (left || right)) return scr(left ? 3 : RR.w - 3, 44, q[1] + q[3] / 2 - wall); if (r[1] + r[3] >= RR.h - 8) return scr(mx, 4, RR.h - wall - 4); return r[1] + r[3] <= wall + 16 ? scr(mx, 46, 2) : spotAt(cur, mx, my); }

  /* ---------- 點畫面：回傳舊座標 [x, y]，再加上 three:true 和點到了什麼（spot 證物／小細節、who 人、buddy 拍檔）；
     都沒有點到＝點到家具或地面，照原本的規則用 [x, y] 判斷 ---------- */
  function pick(cur, cx, cy){ const r = cur.canvas.getBoundingClientRect(), px = cx - r.left, py = cy - r.top, u = Math.max(1, r.width / 700), b = get(cur), RR = b.R, wall = RR.wall || 0, hit = (x, y, o) => Object.assign([x, y], { three: true }, o); if (!cam) return hit(RR.w / 2, RR.h / 2);
    const spots = cur.hooks.spots().filter(q => !q.room || q.room === cur.s.room), closest = (list, far) => { let best = null; list.forEach(q => { const m = markOf(cur, q); if (!m) return; const a = scr(...m), d = Math.hypot(a[0] * r.width - px, a[1] * r.height - py); if (d < far){ far = d; best = q; } }); return best && hit(best.r[0] + best.r[2] / 2, best.r[1] + best.r[3] / 2, { spot: best }); }, fresh = spots.filter(q => q.fresh);
    // 星星畫在最上面，點在星星上一定是它
    const star = closest(fresh, 15 * u); if (star) return star;
    // 人（主角自己、房間自己加的人（prop，例如躺在地上的）不算，才可以點他腳邊的東西）：從腳到頭頂那一段的附近，頭上有箭頭的話箭頭也算；拍檔常常站在前面，所以跟別人疊在一起的時候讓給別人
    const px2 = P => { const a = scr(P.x, P.y, P.z); return [a[0] * r.width, a[1] * r.height]; }, toLine = (A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], t = K.clamp(((px - A[0]) * dx + (py - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - A[0] - dx * t, py - A[1] - dy * t); };
    let who = null, best = 9; (W.ppl || []).forEach(([q, p]) => { if (q.kind === "you" || q.prop) return; const [foot, top] = bodyOf(p), tall = 44 * (p.look.size || 1), buddy = q.kind === "buddy", wide = .3 * Math.abs(px2(foot)[1] - px2(foot.clone().setY(foot.y + tall))[1]), hi = q.arrow ? top.clone().setY(top.y + 6) : foot.clone().lerp(top, .84), d = toLine(px2(foot.clone().lerp(top, .2)), px2(hi)) / wide, rank = d + (buddy ? .45 : 0);
      if (d < 1 && rank < best){ best = rank; who = hit(q.x, q.y - 20, { who: q.id, buddy }); } });
    // 狗是房間自己擺的（F.dog），不在 W.ppl 裡：照資料的位置找（趴著的沿著身體，坐著的從腳到頭）
    cur.hooks.people().forEach(q => { if (!q.L || q.L.kind !== "dog" || q.room && q.room !== cur.s.room) return; const z = q.y - wall, sit = q.act === "sit", s = sit ? 2 : 10, A = px2({ x: q.x - s, y: 4, z }), B = px2({ x: q.x + s, y: sit ? 21 : 7, z }), d = toLine(A, B) / (9 * Math.abs(px2({ x: q.x + 1, y: 4, z })[0] - px2({ x: q.x, y: 4, z })[0]) || 1); if (d < 1 && d < best){ best = d; who = hit(q.x, q.y - 20, { who: q.id }); } });
    const seen = best > .5 && closest(spots, 9 * u); if (seen) return seen; if (who) return who;      // 看過的東西旁邊有人：正好點在東西上、又不是點在那個人正中間，就算點到東西
    // 手指離位置夠近也算
    const near = closest(fresh, 25 * u) || closest(spots, 18 * u); if (near) return near;
    ray.setFromCamera(v.set(px / r.width * 2 - 1, 1 - py / r.height * 2, 0), cam); ray.near = 0; ray.far = 1e4; const h = ray.intersectObjects(b.walk, false)[0]; let P; if (h) P = h.point; else { const o = ray.ray, t = -o.origin.y / o.direction.y; P = t > 0 ? new T.Vector3().copy(o.origin).addScaledVector(o.direction, t) : new T.Vector3(RR.w / 2, 0, RR.h / 2); }
    if (P.x < 3 || P.x > RR.w - 3) return hit(K.clamp(P.x, 2, RR.w - 2), K.clamp(P.z + wall, wall + 2, RR.h - 2));        // 左右牆：看它在地上的哪一段
    return hit(K.clamp(P.x, 0, RR.w), K.clamp(wall + P.z - P.y, 0, RR.h)); }

  // 過場的時候人站哪一排：房間自己指定的 row（[從 x, 到 x, y]，舊座標），例如站到櫃台前面；沒有寫就照舊
  const rowOf = (RR, o) => boot() ? getRoom(idOfRoom(RR), RR, timed(o || {})).row : null;
  return { room, use, on, sceneOn, folk: () => (W.ppl || []).filter(([, p]) => p && p.g.visible !== false).map(([q, p]) => ({ id: q.id, kind: q.kind, x: p.x, z: p.z, y: p.g.position.y, moving: !!q.moving })), closer: () => !!(W && W.pa > .3), standable, rowOf, roomAt, scene, draw, hide, pick, solid, scr, spotAt, markAt, moved, personAt, crownAt, placeOf, standOf, covers, exitAt, gate, get style(){ return st && st.id; }, get canvas(){ return cv; }, _: { reg, built, pool, get W(){ return W; }, get R(){ return R; }, get cam(){ return cam; }, spot, who: id => whoIs(null, { id }) } };
})();
