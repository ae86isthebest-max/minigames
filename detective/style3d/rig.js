/* =========================================================
   人物骨架＋動作（五種畫風共用；每種畫風只負責「長什麼樣子」）
   - 動作的角度跟 sprite2.js 的 ACTS 同一套寫法（hF 大腿、kF 膝、sF 肩、eF 手肘、lean 前傾、rot 整個人轉），
     所以遊戲裡已經有的全部動作（包括真相動畫）可以直接搬過來
   - F＝右手右腳（拿東西那隻手），B＝左手左腳
   - 3D 多了：oF/oB 手向外張、tF/tB 手臂向內轉、hx/hy/hz 頭、seat 坐多高
   ========================================================= */
const RIG = (() => {
  const T = THREE, D = Math.PI / 180;
  const STAND = { lean: 0, hF: 3, kF: 2, hB: -3, kB: 2, sF: 4, eF: 12, sB: 2, eB: 12, oF: 0, oB: 0, tF: 0, tB: 0, hx: 0, hy: 0, hz: 0, rot: 0, roll: 0, seat: 0, bob: 0, tw: 0, ro: 0, hop: 0, iF: 0, iB: 0, es: 0, mo: 0 };   // roll 側躺（90＝轉向自己的左邊）；iF/iB：手去到指定位置（耳邊、下巴……）的比重，身材不同也一定拿得到；es 閉眼、mo 張嘴
  // [每格秒數, 格…]；hand＝拿什麼
  const SIT = { hF: 86, kF: 86, hB: 86, kB: 86, seat: 1 };
  const ACTS = {
    idle: { t: 1.1, k: [{ hx: 0, bob: 0 }, { hx: 1.5, bob: -.25, sF: 6, sB: 4 }] },
    look: { t: .9, hand: "lens", k: [{ lean: 12, hF: 12, kF: 10, hB: -8, kB: 6, sF: 62, eF: 38, tF: 10, hx: 10, hz: 3 }, { lean: 16, hF: 14, kF: 14, hB: -8, kB: 8, sF: 70, eF: 30, tF: 18, hx: 12, hz: -4 }] },
    kneel: { t: .9, hand: "lens", k: [{ lean: 20, hF: 84, kF: 84, hB: -8, kB: 98, sF: 46, eF: 26, sB: 14, eB: 40, hx: 16 }, { lean: 26, hF: 84, kF: 84, hB: -8, kB: 98, sF: 40, eF: 16, sB: 14, eB: 40, hx: 18, hz: 5 }] },
    write: { t: .28, hand: "note", k: [{ sF: 34, eF: 84, tF: 34, sB: 30, eB: 84, tB: 30, hx: 18, lean: 3 }, { sF: 36, eF: 88, tF: 26, sB: 30, eB: 84, tB: 30, hx: 18, lean: 3 }, { sF: 33, eF: 90, tF: 38, sB: 30, eB: 84, tB: 30, hx: 16, lean: 3 }] },
    phone: { t: .7, hand: "phone", ik: { F: "ear" }, k: [{ iF: 1, hz: -5, hy: 6, sB: 8, eB: 30 }, { iF: 1, hz: -5, hy: -8, sB: 34, eB: 58, oB: 10 }, { iF: 1, hz: -3, hy: 0, sB: 20, eB: 40 }] },
    talk: { t: .55, k: [{ sF: 34, eF: 62, oF: 10, hx: -2, hz: 3 }, { sF: 46, eF: 44, oF: 18, hx: 3, hz: -2 }, { sF: 30, eF: 72, sB: 26, eB: 58, oB: 10, hx: 0 }, { sF: 24, eF: 50, sB: 40, eB: 44, oB: 16, hx: 3, hz: 3 }] },
    point: { t: 1, k: [{ sF: 92, eF: 0, hx: 0, tw: 8 }, { sF: 88, eF: 4, tw: 6 }] },
    wave: { t: .26, k: [{ sF: 150, eF: 26, oF: -62, hz: 4 }, { sF: 156, eF: 10, oF: -34, hz: -3 }] },
    cross: { t: 1.4, k: [{ sF: 34, eF: 96, tF: 62, sB: 30, eB: 92, tB: 62, lean: -2 }, { sF: 35, eF: 98, tF: 62, sB: 31, eB: 94, tB: 62, lean: -2, bob: -.2 }] },
    clasp: { t: 1.3, k: [{ sF: 20, eF: 62, tF: 48, sB: 20, eB: 62, tB: 48 }, { sF: 20, eF: 64, tF: 48, sB: 20, eB: 64, tB: 48, bob: -.25, hx: 2 }] },
    sit: { t: 1.4, k: [{ ...SIT, sF: 22, eF: 58, tF: 20, sB: 22, eB: 58, tB: 20 }, { ...SIT, sF: 22, eF: 60, tF: 20, sB: 22, eB: 60, tB: 20, hx: 3, bob: -.15 }] },
    think: { t: 1.2, ik: { F: "chin", B: "elbow" }, k: [{ iF: 1, iB: 1, hx: 5, hz: 4 }, { iF: 1, iB: 1, hx: 1, hz: 7, hy: 8 }] },
    cheer: { t: .24, k: [{ sF: 150, eF: 20, oF: -48, sB: 150, eB: 20, oB: -48, hop: 0, kF: 24, hF: 14, kB: 24, hB: 10, hx: -8 }, { sF: 168, eF: 6, oF: -34, sB: 168, eB: 6, oB: -34, hop: 3.4, hx: -10 }] }
  };
  // 遊戲原本的動作表（sprite2.js 的 SP.ACTS，角度一樣）：沒有另外寫過的動作直接拿來用
  const ONCE = /^(openDoor|drawer|switch|pickup|reach|give|knock|point|drinkFall|fall\w*|slump)$/;
  function learn(tbl){ if (typeof HAND3 !== "undefined") for (const n in HAND3.TUNE) if (!ACTS[n]) ACTS[n] = { ...HAND3.TUNE[n], k: HAND3.TUNE[n].k }; for (const n in tbl){ if (ACTS[n]) continue; const fr = tbl[n](4); ACTS[n] = { t: .5, once: ONCE.test(n), hand: (fr.find(q => q.hand) || {}).hand || "", k: fr.map(q => ({ ...STAND, lean: q.lean || 0, hF: q.hF ?? 0, kF: q.kF ?? 2, hB: q.hB ?? 0, kB: q.kB ?? 2, sF: q.sF ?? 6, eF: q.eF ?? 10, sB: q.sB ?? 4, eB: q.eB ?? 10, tF: q.eF > 50 ? 16 : 0, tB: q.eB > 50 ? 16 : 0, seat: q.sitting ? 1 : 0, rot: q.rot || 0, hop: q.air || 0, bob: q.breathe ? -.25 : 0, hx: q.eyes === "shut" ? 8 : 0, es: q.eyes === "shut" ? 1 : 0 })) }; } }
  /* ---------- 表情（遊戲的 mood）：in／out＝眉頭、眉尾抬高多少（1＝很明顯），m＝嘴的形狀，eye＝眼睛張多大，bag＝黑眼圈 ---------- */
  const MOOD = {
    plain: { in: 0, out: 0, m: "plain" }, sad: { in: 1, out: -.8, m: "frown", eye: .92 }, cry: { in: 1.1, out: -1, m: "frown", eye: .78, tear: 1 }, worried: { in: .85, out: -.35, m: "wave" }, scared: { in: 1.1, out: .1, m: "wave", eye: 1.1, sweat: 1 }, shock: { in: .95, out: .95, m: "o", eye: 1.15 },
    tired: { in: .1, out: -.6, m: "flat", eye: .62, bag: 1 }, angry: { in: -1, out: .7, m: "frown", eye: .9 }, smile: { in: .25, out: .1, m: "grin" }, smug: { in: -.4, out: .75, m: "smirk", eye: .8 } };
  const CALM = { in: 0, out: 0, m: "" };
  // 嘴的線條（左 → 右）：每種畫風用自己的粗細、顏色畫在臉上；"o" 是張開的嘴
  const MOUTH = { plain: [[-1, .05], [-.5, -.07], [0, -.1], [.5, -.07], [1, .05]], "": [[-1.15, .34], [-.6, -.18], [0, -.36], [.6, -.18], [1.15, .34]], grin: [[-1.65, .62], [-.9, -.2], [0, -.52], [.9, -.2], [1.65, .62]], frown: [[-1.1, -.46], [-.55, .02], [0, .16], [.55, .02], [1.1, -.46]], flat: [[-.95, 0], [0, .03], [.95, 0]], wave: [[-1.2, -.22], [-.62, .2], [0, -.14], [.62, .2], [1.2, -.18]], smirk: [[-1.05, -.12], [-.2, -.24], [.6, .02], [1.25, .62]] };
  const ease = k => k * k * (3 - 2 * k), ARMS = ["sF", "eF", "oF", "tF", "iF", "sB", "eB", "oB", "tB", "iB", "lean", "hx"];
  function walk(ph, st){ const s = Math.sin(ph), c = Math.cos(ph), A = st.stride ?? 30, ar = st.swing ?? 30, kn = 46 * (st.knee ?? 1);
    return { lean: st.walkLean ?? 3, hF: A * s, kF: c > 0 ? 6 : 6 + kn * -c, hB: -A * s, kB: c < 0 ? 6 : 6 + kn * c, sF: -ar * s, eF: 18 - 8 * s, sB: ar * s, eB: 18 + 8 * s,
      bob: Math.abs(c) * (st.bounce ?? .7), tw: s * (st.twist ?? 5), ro: c * (st.waddle ?? 0), hy: -s * (st.twist ?? 5) * .7, hx: 1 }; }

  class Person {
    // st：畫風；look：造型（跟遊戲的 look 一樣）；build(P, look)：畫風自己把形狀掛到關節上
    constructor(st, look){ const d = this.d = { th: 7, sh: 7, an: 2, hx: 2.4, tH: 11, sy: 9.6, sx: 5, sz: 0, ua: 5.4, fa: 5, ny: 0, out: 6, ...st.dims, ...(look.dims || {}) };
      if (look.hood && d.hood) d.ik = { ...d.ik, ear: d.ik.ear.map((v, i) => v + d.hood[i]) };      // 戴著帽兜講電話：手機往前移到臉頰，不然會藏在帽兜裡
      { const H = /^moto(full|chip)$/.test(look.hat3 || look.hat || "") && { toy: [-3, -4.4, 3], film: [-2, -3, 2], comic: [-2.5, -3, 2], block: [-1.2, -2.6, 2] }[st.id]; if (H && d.ik && d.ik.ear) d.ik = { ...d.ik, ear: d.ik.ear.map((v, i) => v + H[i]) }; }      // 戴著全罩式安全帽講電話：貼在安全帽的外面
      this.st = st; this.look = look; const G = () => new T.Group(), j = this.j = {};
      this.g = G(); this.s = G(); this.g.add(this.s); this.s.scale.setScalar(look.size || 1);
      const add = (n, p, x = 0, y = 0, z = 0) => { const g = j[n] = G(); g.position.set(x, y, z); p.add(g); return g; };
      add("body", this.s); add("hips", j.body); add("torso", j.hips); add("neck", j.torso, 0, d.tH, 0); add("head", j.neck, 0, d.ny, 0); add("eyes", j.head); add("brow", j.head); add("mouthA", j.head); add("mouthB", j.head);
      [["F", -1], ["B", 1]].forEach(([k, s]) => { const a = add("sh" + k, j.torso, s * d.sx, d.sy, d.sz + s * (d.szd || 0)); a.rotation.order = "ZXY"; add("el" + k, a, 0, -d.ua, 0); add("ha" + k, j["el" + k], 0, -d.fa, 0);
        add("hp" + k, j.hips, s * d.hx, 0, s * (d.hz || 0)); add("kn" + k, j["hp" + k], 0, -d.th, 0); add("ft" + k, j["kn" + k], 0, -d.sh, 0); add("sk" + k, j.hips); });
      this.q = { ...STAND }; this.act = "idle"; this.t = Math.random() * 5; this.ph = 0; this.head = 0; this.goal = 0; this.walking = false; this.blink = 2 + Math.random() * 3; this.path = []; this.x = 0; this.z = 0; this.props = {};
      if (look.splay) [["F", -1], ["B", 1]].forEach(([k, s]) => { j["hp" + k].rotation.y = s * look.splay * (st.flat ? .6 : 1) * D; });      // 外八：腳尖往外開幾度
      if (typeof HAND3 !== "undefined") HAND3.setup(this); st.person(this, look); this.mood(look.mood, look.tear, look.sweat); if (this.lids) this.lids.forEach(h => { h.rotation.x = h.userData.open * D; }); if (this.j.mouthB) this.j.mouthB.visible = false;
      this.g.traverse(o => { if (o.isMesh && o.name !== "outline"){ if (o.name !== "glow" && o.name !== "glass" && o.name !== "blob") o.castShadow = true; } });
      if (st.blob !== false){ const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: K.blobTex(), transparent: true, depthWrite: false, opacity: st.blobA ?? .38, color: st.blobC || "#000" })); m.rotation.x = -Math.PI / 2; const w = (d.blob || 17) * (look.size || 1); m.scale.set(w, w * .82, 1); m.position.y = .12; m.renderOrder = 1; this.g.add(m); this.shadow = m; }
      this.apply(this.q); }
    set(act){ if (this.act === act) return; this.act = act; this.t = 0; }
    place(x, z, head){ this.x = x; this.z = z; this.path = []; if (head !== undefined) this.head = this.goal = head; this.g.position.set(x, 0, z); if (this.st.flat){ this.flip(0); this.yaw = this.fx * (this.st.face ?? 82); this.flip(0); } else this.g.rotation.y = this.head * D; }
    // 紙片人永遠把正面對著鏡頭（cam＝鏡頭轉了幾度），只分左右；轉身＝翻紙
    flip(dt){ const cam = this.cam || 0, a = (this.goal - cam) * D, s = Math.sin(a), z = this.look.size || 1, f = this.st.face ?? 82; if (Math.abs(s) > .25 || !this.fx) this.fx = s >= -.01 ? 1 : -1; this.back = !!this.look.back || Math.cos(a) < -.8 && !this.seatFlat; const y = this.yaw ?? this.fx * f; this.yaw = y + (this.fx * f - y) * Math.min(1, dt * 13); this.s.scale.set(this.yaw >= 0 ? z : -z, z, z); this.s.rotation.set(-(this.st.tilt || 0) * D, (this.yaw + cam) * D, 0);
      (this.read || []).forEach(g => { g.scale.z = this.yaw >= 0 ? 1 : -1; });      // 翻面以後字不要反過來
      (this.frontG || []).forEach(g => { g.visible = !this.back; }); (this.backG || []).forEach(g => { g.visible = this.back; }); }
    target(dt){ const st = this.st;
      const both = this.load || this.hold2 ? { iF: 1, iB: 1 } : {};
      if (this.walking){ const A = ACTS[this.act], h = {}; if (A && A.arms) for (const k of ARMS) if (A.k[0][k] !== undefined) h[k] = A.k[0][k]; return { ...STAND, ...walk(this.ph, st), ...(this.look.gait || {}), ...h, ...both }; }
      const A = ACTS[this.act] || ACTS.idle, n = A.k.length, u = this.u !== undefined ? this.u : this.t / A.t, w = Math.floor(u), i = A.once ? Math.min(w, n - 1) : w % n, j = A.once ? Math.min(w + 1, n - 1) : (w + 1) % n, f = ease(u - w), a = { ...STAND, ...(this.look.gait || {}), ...A.k[i] }, b = { ...STAND, ...(this.look.gait || {}), ...A.k[j] }, q = {};
      for (const k in STAND) q[k] = a[k] + (b[k] - a[k]) * f; return Object.assign(q, both); }
    // 換表情：第一次用到才畫，之後只是開關。看不到臉的人（look.back）沒有表情
    mood(name, tear, sweat){ const st = this.st, m = MOOD[name] ? name : "", M = MOOD[m] || CALM, F = this.faces || (this.faces = {}), dr = this.drops || (this.drops = {}); if (this.look.back || this.look.shade || !st.express) return;
      if (this.md !== m){ if (!F[m]) F[m] = st.express(this, this.look, M); for (const k in F) F[k].forEach(g => { g.visible = k === m; }); this.md = m; this.eyeK = M.eye || 1; }
      [["tear", tear || M.tear], ["sweat", sweat || M.sweat]].forEach(([k, on]) => { if (on && !dr[k]) dr[k] = WEAR.drop(this, k); if (dr[k]) dr[k].visible = !!on; }); }
    // 遊戲裡用：位置、方向、走了多遠、動作都由外面給（u＝動作做到第幾格，不給就自己計時）
    drive(o, dt){ if (this.act !== o.act){ this.act = o.act; this.t = 0; } this.u = o.u; if (o.mood !== undefined || o.tear || o.sweat || this.md !== (this.look.mood || "")) this.mood(o.mood || this.look.mood, o.tear || this.look.tear, o.sweat || this.look.sweat); this.load = o.load || ""; this.swap = o.swap; this.say = o.say; if (o.items || this.items) CLIP3.take(this, o.items || {}); this.path.length = 0; this.march = !!o.moving; this.gone = o.dist || 0; this.x = o.x; this.z = o.z; this.goal = o.head; if (o.snap){ this.place(o.x, o.z, o.head); this.tn = this.turn || 0; const q = this.target(0); for (const k in q) this.q[k] = q[k]; this.force = true; } this.update(dt); this.force = false; this.gone = undefined; }
    // 現在手上拿什麼（沒有做過的先做）。load＝一直捧著的東西；swap＝這間房裡把某樣東西換成另一樣（例如杯子換成威士忌杯）
    hold(){ if (this.load && typeof HAND3 !== "undefined") HAND3.need(this, this.load); const A = ACTS[this.act] || {}; let h = this.walking && !A.arms ? "" : A.hand || ""; if (h && A.hands){ const n = A.hands.length, u = Math.round(this.u !== undefined ? this.u : this.t / A.t); h = A.hands[A.once ? Math.min(n - 1, u) : u % n]; } h = (this.swap && this.swap[h]) || h; if (typeof HAND3 !== "undefined"){ if (h) HAND3.need(this, h); if (A.also) HAND3.need(this, A.also); } return h; }
    update(dt){ this.t += dt; this.tn = (this.tn || 0) + ((this.turn || 0) - (this.tn || 0)) * Math.min(1, dt * 6); const sp = this.speed || 58, st = this.st;
      if (this.path.length){ const [tx, tz] = this.path[0], dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz), s = sp * dt; this.walking = true; this.goal = Math.atan2(dx, dz) / D;
        if (d <= s){ this.x = tx; this.z = tz; this.path.shift(); if (!this.path.length){ this.walking = false; const f = this.then; this.then = null; if (f) f(); } } else { this.x += dx / d * s; this.z += dz / d * s; }
        this.ph += dt * sp / ((this.d.th + this.d.sh) * (look => look || 1)(this.look.size) * (st.step ?? 1.05)) * 1.55; }
      else if (this.march){ this.walking = true; this.ph += this.gone === undefined ? dt * 5.4 : this.gone / ((this.d.th + this.d.sh) * (this.look.size || 1) * (st.step ?? 1.05)) * 1.55; } else this.walking = false;
      this.hold(); let da = ((this.goal - this.head) % 360 + 540) % 360 - 180; this.head += da * Math.min(1, dt * (st.turn ?? 11));
      const q = this.target(dt), r = this.walking ? Math.min(1, dt * 22) : Math.min(1, dt * 11); for (const k in q) this.q[k] += (q[k] - this.q[k]) * r;
      // 逐格感（黏土、紙雕：一秒只動 12 格）
      this.acc = (this.acc || 0) + dt; if (st.fps && this.acc < 1 / st.fps && !this.force){ this.g.position.set(this.x, 0, this.z); if (st.flat) this.flip(dt); return; } this.acc = 0;
      this.g.position.set(this.x, 0, this.z); if (st.flat) this.flip(dt); else this.g.rotation.y = this.head * D; this.apply(this.q);
      if (this.look.shake) this.s.position.x = Math.sin(this.t * 46) * .28;      // 在發抖
      // 眨眼、說話
      this.blink -= dt; if (this.blink < -.12) this.blink = 2.2 + Math.random() * 3.5; const e = this.j.eyes; const cl = this.blink < 0 || this.q.es > .5 || this.look.blink, ek = this.eyeK || 1; if (this.lids) this.lids.forEach(h => { const u = h.userData; h.rotation.x = (cl ? u.shut + (this.look.blink ? 38 : 0) : u.open + (u.shut - u.open) * K.clamp((1 - ek) * .9, -.12, 1)) * D; }); else if (e) e.scale.set(ek > 1 ? ek : 1, cl ? .12 : ek, 1);
      const talk = this.say || this.act === "talk" || this.act === "phone"; if (this.j.mouthB && this.j.mouthB.children.length){ const op = this.q.mo > .5 || talk && Math.sin(this.t * 13) > -.1; this.j.mouthB.visible = op; this.j.mouthA.visible = !op; }
      const hand = this.hold(), also = (ACTS[this.act] || {}).also; for (const k in this.props) this.props[k].visible = k === hand || k === this.load || k === also; if (this.items) CLIP3.level(this); const lit = hand && this.props[hand] && this.props[hand].tip; if (lit || this.wisps) HAND3.wisp(this, lit ? { g: this.props[hand], at: lit } : null); }
    apply(q){ if (this.st.flat) q = { ...q, sF: K.lerp(q.sF, -142, K.clamp((q.sF - 95) / 30, 0, 1)), lean: q.lean * .8, hx: q.hx * .7 + q.hz * .8, hz: 0, hy: 0, tw: 0, ro: 0, roll: 0, tF: 0, tB: 0, oF: -this.d.out, oB: -this.d.out }; const j = this.j, d = this.d, legs = (h, k) => Math.cos(h * D) * d.th + Math.cos((h - k) * D) * d.sh;
      const y = q.seat > .02 ? K.lerp(Math.max(legs(q.hF, q.kF), legs(q.hB, q.kB)) + d.an, (this.seatY || 11) / (this.look.size || 1), Math.min(1, q.seat)) : Math.max(legs(q.hF, q.kF), legs(q.hB, q.kB)) + d.an;
      j.body.rotation.x = q.rot * D; j.body.rotation.y = q.roll * D; j.body.position.y = q.hop + (q.rot ? Math.abs(Math.sin(q.rot * D)) * (d.lie || 5.4) : 0); j.hips.position.y = y + q.bob; j.hips.rotation.z = q.ro * D; j.torso.rotation.set(q.lean * D, q.tw * D, 0);
      j.head.rotation.set((q.hx - q.lean * .55 + (this.st.chin ?? 0) - (this.up || 0) * (.5 + .5 * Math.cos(this.head * D)) + (this.nod || 0)) * D, (q.hy + (this.st.flat ? 0 : this.tn || 0)) * D, q.hz * D);
      const lo = this.hold2 || this.load && typeof HAND3 !== "undefined" && HAND3.LOAD[this.load], IK = lo ? { F: lo, B: lo } : (ACTS[this.act] || {}).ik || {};
      [["F", -1], ["B", 1]].forEach(([k, s]) => { const o = q["o" + k] + d.out - K.clamp((q["s" + k] - 90) / 50, 0, 1) * (this.st.raise ?? 0); j["sh" + k].rotation.set(-q["s" + k] * D, -s * q["t" + k] * D, s * o * D); j["el" + k].rotation.x = -q["e" + k] * D; const iw = q["i" + k]; if (iw > .01 && (IK[k] || this["ikl" + k])){ this["ikl" + k] = IK[k] || this["ikl" + k]; this.ik(k, s, this["ikl" + k], iw); }
        const h = q["h" + k], kn = q["k" + k]; j["hp" + k].rotation.x = -h * D; j["kn" + k].rotation.x = kn * D; j["sk" + k].rotation.x = -(h > 90 && this.slit ? K.lerp(81, 54, Math.min(1, (h - 90) / 42)) : h > 40 ? h * .9 : h * .62) * D; j["ft" + k].rotation.x = (h - kn) * D * (h - kn < -20 ? .45 : 1); }); }
    // 兩節手臂伸到指定位置（肩膀座標在上身裡），w＝比重
    ik(k, s, name, w){ const d = this.d, A = { ear: [-d.sx * .98, d.tH + (d.earY || 5), 1.2], chin: [-1.2, d.tH + (d.chinY || .6), (d.chinZ || 5)], elbow: [-d.sx * .7, d.sy - d.ua * .95, d.sx * .9] }, t = (d.ik && d.ik[name]) || A[name] || A.chin, S = K.V(s * d.sx, d.sy, d.sz + s * (d.szd || 0)), v = K.V(s < 0 ? t[0] : name === "elbow" ? t[0] : -t[0], t[1], t[2]).sub(S);
      const L = Math.min(v.length(), (d.ua + d.fa) * .985), e = Math.acos(K.clamp((L * L - d.ua * d.ua - d.fa * d.fa) / (2 * d.ua * d.fa), -1, 1)); const h = K.V(0, -d.ua - d.fa * Math.cos(e), d.fa * Math.sin(e)).normalize(), el = K.V(0, -1, 0), pl = el.clone().addScaledVector(h, -el.dot(h)).normalize();
      const aw = v.normalize(), po = d.pole || [.75, -1, -.15], pole = K.V(s * po[0], po[1], po[2]), pw = pole.addScaledVector(aw, -pole.dot(aw)).normalize(); const B = (a, b) => new T.Matrix4().makeBasis(a, b, new T.Vector3().crossVectors(a, b)); const q = new T.Quaternion().setFromRotationMatrix(B(aw, pw).multiply(B(h, pl).invert()));
      const j = this.j["sh" + k]; j.quaternion.slerp(q, w); this.j["el" + k].rotation.x = K.lerp(this.j["el" + k].rotation.x, -e, w); }
    // 把一堆形狀掛到關節
    put(joint, f, o){ const S = new K.Soup({ r: this.st.r ?? 1, seg: this.st.seg ?? 3, ...(o || {}) }); f(S); const g = S.build(this.st.mats); this.j[joint].add(g); return g; }
    // 手機貼著臉：由耳朵斜向嘴邊，正面看得到機背
    handset(f, o, name){ o = o || {}; this.hs = o; const d = this.d, e = (d.ik && d.ik.ear) || [-d.sx * .98, d.tH + (d.earY || 5), 1.2]; return this.prop(name || "phone", "head", S => { S.push(e[0] + (o.x || 0), e[1] - d.tH - d.ny + (o.y || 0), e[2] + (o.z || 0), o.ry ?? 38, o.rx ?? -22, o.rz ?? 0); f(S); S.pop(); }); }
    prop(name, joint, f){ const g = this.put(joint, f); g.visible = false; this.props[name] = g; return g; }
  }

  /* ---------- 頭髮：沿著髮線長出來的一頂「帽」，髮線可以任意形狀 ----------
     o.R 頭的半徑 [x,y,z]；o.el(az) 髮線有多低（度，az 0＝正面、±180＝後腦）；o.t 厚度（數字或 (az, k)＝>）；o.drop(az) 直髮再往下垂多少 */
  function hairCap(S, c, o){ const [rx, ry, rz] = o.R, na = Math.max(36, Math.round((o.na || 72) * K.Q.k / 2) * 2), nk = Math.max(8, Math.round((o.nk || 14) * K.Q.k)), rows = [], tf = typeof o.t === "function" ? o.t : () => o.t, drop = o.drop || (() => 0), P = [], I = [], U = [];
    const pt = (az, el, t) => { const ce = Math.cos(el * D), se = Math.sin(el * D); return [Math.sin(az * D) * ce * (rx + t), se * (ry + t), Math.cos(az * D) * ce * (rz + t)]; };
    const nd = o.drop ? 8 : 0, total = nk + nd + 3;
    for (let i = 0; i <= na; i++){ const az = -180 + 360 * (i % na) / na, e1 = o.el(az), dr = drop(az); let last = null;
      for (let k = 0; k <= nk; k++){ const f = k / nk, el = 90 + (e1 - 90) * f, t = tf(az, f); last = pt(az, el, t); P.push(...last); }
      for (let k = 1; k <= nd; k++){ const f = k / nd, fl = (o.flare || 0) * f * f - (o.tuck || 0) * f * f * f; P.push(last[0] * (1 + fl), last[1] - dr * f, last[2] * (1 + fl)); }
      const e = P.slice(-3), th = o.lip ?? tf(az, 1), s1 = Math.max(.3, 1 - th * .4 / rx), s2 = Math.max(.2, 1 - th * 1.1 / rx); P.push(e[0] * s1, e[1] - th * .28, e[2] * s1); P.push(e[0] * s2, e[1] + th * .05, e[2] * s2); P.push(e[0] * s2 * .97, e[1] + th * .8 + dr * .5, e[2] * s2 * .97); }
    const n = total + 1; for (let i = 0; i < na; i++) for (let k = 0; k < total; k++){ const a = i * n + k, b = a + n; I.push(a, a + 1, b + 1, a, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); K.smoothNormals(g); return S.add(g, c, o); }

  // 在頭（橢圓球）表面放東西：az 左右、el 上下、lift 離表面多高；f 裡面 z＝向外
  function onHead(S, R, az, el, lift, f, roll){ const ce = Math.cos(el * D), x = Math.sin(az * D) * ce * R[0], y = Math.sin(el * D) * R[1], z = Math.cos(az * D) * ce * R[2]; const n = new T.Vector3(x / R[0] ** 2, y / R[1] ** 2, z / R[2] ** 2).normalize();
    const ry = Math.atan2(n.x, n.z) / D, rxx = -Math.asin(n.y) / D; S.push(x + n.x * lift, y + n.y * lift, z + n.z * lift, ry, rxx, roll || 0); f(S); S.pop(); }

  // 身體表面：prof＝[半徑, 高]…（車床）、sx/sz 壓扁；回傳 (az, y, lift) → 點
  function bodySurf(prof, sx, sz){ const P = prof.filter(p => p[0] > .01).sort((a, b) => a[1] - b[1]);
    const r = y => { if (y <= P[0][1]) return P[0][0]; for (let i = 1; i < P.length; i++) if (y <= P[i][1]){ const a = P[i - 1], b = P[i], k = (y - a[1]) / (b[1] - a[1] || 1); return a[0] + (b[0] - a[0]) * k; } return P[P.length - 1][0]; };
    return (az, y, lift = 0) => { const q = r(y) + lift, s = (r(y + .05) - r(y - .05)) / .1; return [Math.sin(az * D) * q * sx, y - lift * s * .5, Math.cos(az * D) * q * sz]; }; }
  // 貼在身體表面的一塊布（領子、領帶、口袋、圍裙）：rows＝[[y, az0, az1]…]，t 厚度，lift 離開身體多少
  function patch(S, surf, rows, c, o){ o = o || {}; const nu = o.nu || 8, m = o.nv || 4, t = o.t ?? .4, lift = o.lift ?? .1, R = [];
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < m; k++){ const f = k / m, a = rows[i], b = rows[i + 1]; R.push(a.map((v, q) => v + (b[q] - v) * f)); } R.push(rows[rows.length - 1]);
    const P = [], I = [], W = nu + 3, H = R.length;
    const row = (r, edge) => { const [y, a0, a1] = r; P.push(...surf(a0, y, lift - .25)); for (let i = 0; i <= nu; i++) P.push(...surf(a0 + (a1 - a0) * i / nu, y, edge ? lift - .25 : lift + t)); P.push(...surf(a1, y, lift - .25)); };
    row(R[0], true); R.forEach(r => row(r)); row(R[H - 1], true);
    const flip = R[0][0] > R[H - 1][0];
    for (let j = 0; j < H + 1; j++) for (let i = 0; i < W - 1; i++){ const a = j * W + i, b = a + 1, d = a + W, e = d + 1; if (flip) I.push(a, d, e, a, e, b); else I.push(a, e, d, a, b, e); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); 
    // 硬邊：正面跟側邊各有自己的法線
    const h = g.toNonIndexed(); h.computeVertexNormals(); crease(h, 50); return S.add(h, c, o); }
  // 頭的表面：(az 左右, el 上下, lift 離表面多高) → 點；shape＝這個畫風對圓球做的變形（下巴收窄……）
  const headSurf = (R, shape) => (az, el, lift = 0) => { const ce = Math.cos(el * D), v = new T.Vector3(Math.sin(az * D) * ce, Math.sin(el * D), Math.cos(az * D) * ce); if (shape) shape(v); const n = new T.Vector3(v.x / R[0], v.y / R[1], v.z / R[2]).normalize(); return [v.x * R[0] + n.x * lift, v.y * R[1] + n.y * lift, v.z * R[2] + n.z * lift]; };
  // 一片有厚度的布（口罩、帽兜、鬍子）：f(u, v, h) 給位置，u 左→右、v 上→下（都是 0～1），h 1＝外面那一面、0＝裡面
  function sheet(S, f, c, o){ o = o || {}; const nu = o.nu || 18, nv = o.nv || 8, W = nu + 1, N = W * (nv + 1), P = [], I = [], quad = (a, b, c, d) => I.push(a, b, c, a, c, d); [1, 0].forEach(h => { for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv, h)); });
    const at = (i, j) => j * W + i; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++){ const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1); quad(a, d, e, b); quad(N + a, N + b, N + e, N + d); }
    for (let i = 0; i < nu; i++){ const a = at(i, 0), b = at(i + 1, 0), d = at(i, nv), e = at(i + 1, nv); quad(a, b, N + b, N + a); quad(e, d, N + d, N + e); } for (let j = 0; j < nv; j++){ const a = at(0, j), b = at(0, j + 1), d = at(nu, j), e = at(nu, j + 1); quad(b, a, N + a, N + b); quad(d, e, N + e, N + d); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const h = g.toNonIndexed(); h.computeVertexNormals(); crease(h, o.crease || 50); return S.add(h, c, o); }
  // 夾角小過 deg 的面才平滑
  function crease(g, deg){ const P = g.attributes.position, n = P.count, cs = Math.cos(deg * D), fn = [], m = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    for (let i = 0; i < n; i += 3){ a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); const v = b.clone().sub(a).cross(c.clone().sub(a)); fn.push(v); }
    const key = i => Math.round(P.getX(i) * 400) + "," + Math.round(P.getY(i) * 400) + "," + Math.round(P.getZ(i) * 400); for (let i = 0; i < n; i++){ const k = key(i); if (!m.has(k)) m.set(k, []); m.get(k).push(i / 3 | 0); }
    const N = new Float32Array(n * 3), u = new T.Vector3(), w = new T.Vector3(); for (let i = 0; i < n; i++){ const f = fn[i / 3 | 0]; w.copy(f).normalize(); u.set(0, 0, 0); m.get(key(i)).forEach(q => { const v = fn[q]; if (v.lengthSq() > 1e-12 && v.clone().normalize().dot(w) > cs) u.add(v); }); u.normalize(); N[i * 3] = u.x; N[i * 3 + 1] = u.y; N[i * 3 + 2] = u.z; }
    g.setAttribute("normal", new T.BufferAttribute(N, 3)); return g; }

  return { Person, ACTS, STAND, MOOD, MOUTH, learn, hairCap, onHead, headSurf, bodySurf, patch, sheet, crease };
})();
