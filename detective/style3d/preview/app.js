/* 畫風樣本頁：一起看／走進去（點地板走路、點人做動作、換動作、換畫風、白天晚上） */
(() => {
  const $ = s => document.querySelector(s), T = THREE;
  const LIST = [
    { id: "toy", n: 1, name: "軟膠公仔", c: "#ff6f80", d: "圓滾滾、亮亮的，像放在桌上的軟膠玩具。五種裡最可愛，最像給小朋友看的。", w: "嚴肅的場面會變得比較輕鬆。" },
    { id: "film", n: 2, name: "動畫電影", c: "#a8432f", d: "像在電影院看的 3D 動畫，木紋、布料和暖暖的燈光都看得到，表情最細。", w: "畫得最細，全部集數換完要花最多時間。" },
    { id: "comic", n: 3, name: "漫畫描邊", c: "#ffd22e", ct: "#17121c", d: "粗黑線加鮮豔的平塗，陰影用網點，像一本會動的彩色漫畫。東西的輪廓最清楚。", w: "線條多，畫面比較熱鬧。" },
    { id: "block", n: 4, name: "積木方塊", c: "#3f8ff0", d: "人和家具都用方塊砌出來，簡單、好認。", w: "動作比較硬，表情比較少。" },
    { id: "paper", n: 5, name: "紙雕繪本", c: "#3f9f58", d: "房間是一本打開的立體書，人是一張張剪紙，轉身就像翻紙。", w: "人是平的，只有左右兩面。" }
  ];
  const ACT = [["idle", "站著"], ["walk", "走路"], ["look", "用放大鏡看"], ["write", "寫筆記"], ["phone", "講電話"], ["talk", "說話"], ["think", "想一想"], ["wave", "揮手"], ["cheer", "歡呼"], ["sit", "坐下"]];
  let night = 0, mode = "room", cur = null, sc = null, R = null, cam = null, act = "idle", raf = 0, last = 0, clock = 0, odd = 0, ratio = 1, slow = 0, frames = 0, moved = false, later = []; const camP = { x: 206, z: 80 }, cache = new Map();

  /* ---------- 一起看 ---------- */
  function cards(){ const g = $("#grid"); g.innerHTML = ""; const add = (o, room, ppl, now) => { const a = document.createElement("article"); a.className = "card" + (now ? " now" : ""); a.innerHTML = `<button class="pics" ${now ? "tabindex=-1" : ""} aria-label="${now ? "現在的畫面" : "走進" + o.name}"><img class="room" alt="${o.name}的客廳" src="${room}"><img class="ppl" alt="${o.name}的人物" src="${ppl}"></button><div class="txt"><h2>${now ? "" : `<span class="num" style="--c:${o.c};--ct:${o.ct || "#fff"}">${o.n}</span>`}${o.name}</h2><p>${o.d}</p><p class="note">${now ? "" : "要留意："}${o.w}</p>${now ? "" : `<button class="go">走進去看</button>`}</div>`; if (!now) a.querySelectorAll("button").forEach(b => b.onclick = () => enter(o.id)); else a.querySelector(".pics").style.cursor = "default"; g.append(a); };
    LIST.forEach(o => add(o, PIC[o.id + (night ? "_night" : "_room")], PIC[o.id + "_ppl"])); add({ name: "現在的畫面", d: "遊戲現在用的像素風，放在這裡給你對照。", w: "上面五種都用一樣的房間和站位來畫。" }, PIC.now_room, PIC.now_ppl, true); }
  const press = (box, f) => box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", f(b) ? "true" : "false"));
  function setNight(n){ night = n; [$("#dn0"), $("#dn")].forEach(b => press(b, q => +q.dataset.n === n)); if (!$("#all").hidden) LIST.forEach((o, i) => { $("#grid").children[i].querySelector(".room").src = PIC[o.id + (n ? "_night" : "_room")]; }); if (sc) sc.setNight(!!n); }
  [$("#dn0"), $("#dn")].forEach(b => b.onclick = e => { const q = e.target.closest("button"); if (q) setNight(+q.dataset.n); });

  /* ---------- 走進去 ---------- */
  const mark = (f, u) => { try { history[f](null, "", u); } catch (e){} }; // 有些檢視器不給改網址，改不到就算
  const SAY = { room: "點地板，主角會走過去；點人物，他會做動作", cast: "點下面的動作，五個人一起做給你看" };
  function tip(t){ const e = $("#tip"); if (t) e.textContent = t; e.style.opacity = t ? 1 : 0; }
  function init(){ try { R = new T.WebGLRenderer({ canvas: $("#cv"), antialias: true, powerPreference: "high-performance" }); } catch (e){ return false; } R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false; cam = new T.PerspectiveCamera(); ratio = Math.min(2, window.devicePixelRatio || 1); K.Q.k = .75; return true; }
  function enter(id){ $("#all").hidden = true; $("#live").hidden = false; document.documentElement.style.overflow = "hidden"; if (location.hash !== "#" + id) mark("pushState", "#" + id); pick(id); }
  function leave(push){ run(false); $("#live").hidden = true; $("#all").hidden = false; document.documentElement.style.overflow = ""; if (push && location.hash) mark("pushState", location.pathname + location.search); setNight(night); }
  $("#back").onclick = () => leave(true);
  window.addEventListener("popstate", () => { const id = location.hash.slice(1); if (LIST.some(o => o.id === id)) enter(id); else if (!$("#live").hidden) leave(false); });
  function pick(id){ const o = LIST.find(q => q.id === id), im = $("#still"); cur = id; $("#name").innerHTML = `<span class="num" style="--c:${o.c};--ct:${o.ct || "#fff"}">${o.n}</span>${o.name}`; press($("#styles"), b => b.dataset.s === id); const chip = $(`#styles [data-s="${id}"]`), row = $("#styles"); row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2; im.src = PIC[id + (mode === "cast" ? "_ppl" : night ? "_night" : "_room")]; im.style.opacity = 1; run(false);
    if (!R && !init()){ tip("這台裝置開不到 3D，先看圖片"); $("#acts").hidden = true; return; } tip("準備中…");
    setTimeout(() => { if (cur !== id) return; let s = cache.get(id); if (!s){ s = SCENE.make(R, id, { shadow: 2048 }); if (cache.size >= 2){ const [k, v] = cache.entries().next().value; v.dispose(); cache.delete(k); } } else cache.delete(id); cache.set(id, s); sc = s; SCENE.tone(R, sc.L); const you = sc.ppl.you; camP.x = you.x; camP.z = 80; size(true); sc.setMode(mode, portrait()); sc.setNight(!!night); setAct(mode === "cast" ? act : "idle", true); later = []; odd = 0; tick(.016); draw(); if (!window.__still) run(true); im.style.opacity = 0; tip(moved && mode === "room" ? "" : SAY[mode]); }, 40); }
  const portrait = () => { const v = $("#view"); return v.clientWidth < v.clientHeight * 1.05; };
  function size(force){ const v = $("#view"), w = v.clientWidth, h = v.clientHeight; if (!w || !h || !R) return; if (!force && size.w === w && size.h === h && size.r === ratio) return; const wasP = size.p; size.w = w; size.h = h; size.r = ratio; size.p = portrait(); R.setPixelRatio(ratio); R.setSize(w, h, false); STYLES.comic.dot.value = 3.4 * ratio; if (sc && mode === "cast" && wasP !== size.p){ sc.setMode("cast", size.p); setAct(act, true); } }
  function camera(dt){ const v = $("#view"), asp = v.clientWidth / v.clientHeight; if (mode === "cast"){ const p = portrait(), W = p ? Math.max(128, 128 * asp) : Math.max(160, 88 * asp); SCENE.aim(cam, asp, 192, 72, { view: W, pitch: p ? 20 : 11, fov: 22, ty: p ? 16 : 19.5, free: true }); return; }
    let W = 250, H = W / asp; if (H < 150){ H = 150; W = H * asp; } if (H > 206){ H = 206; W = H * asp; } const you = sc.ppl.you, k = 1 - Math.exp(-dt * 5), tz = K.clamp(46 + (you.z - 30) * .36, 50, 88); camP.x += (you.x - camP.x) * k; camP.z += (tz - camP.z) * k; SCENE.aim(cam, asp, camP.x, camP.z, { view: W }); }
  function tick(dt){ clock += dt; if (later.length){ const now = later.filter(q => q[0] <= clock); later = later.filter(q => q[0] > clock); now.forEach(q => q[1]()); } sc.room.tick(clock); sc.list.forEach(p => p.update(dt)); camera(dt); }
  function draw(){ size(); if (++odd % 2 === 1) R.shadowMap.needsUpdate = true; R.render(sc.S, cam); } // 影子隔一格才重算
  function frame(t){ raf = requestAnimationFrame(frame); if (!sc || document.hidden){ last = 0; return; } const gap = last ? t - last : 16; last = t; tick(Math.min(.05, gap / 1000)); draw();
    // 跑得慢就自動降低解析度
    if (gap < 400){ frames++; slow += gap; if (frames >= 45 || (slow > 1600 && frames > 4)){ const a = slow / frames; frames = slow = 0; if (a > 36 && ratio > 1) ratio = Math.max(1, ratio * .8); } } }
  const run = on => { cancelAnimationFrame(raf); raf = 0; last = 0; if (on) raf = requestAnimationFrame(frame); };
  function setAct(a, quiet){ act = a; press($("#acts"), b => b.dataset.a === a); $("#acts").querySelector('[data-a="sit"]').hidden = mode === "cast"; if (!sc) return; if (mode === "cast"){ if (a === "sit") a = act = "idle"; sc.list.forEach(p => { p.march = a === "walk"; p.set(a === "walk" ? "idle" : a); }); if (!quiet) tip(""); return; }
    const you = sc.ppl.you; if (a === "walk"){ stand(you); tour(you); } else if (a === "sit"){ stand(you); walkTo(you, 172, 108, () => { you.place(171, 86, -90); you.head = 0; you.goal = -90; you.seated = [172, 108]; you.turn = 46; you.act = "sit"; you.t = 0; }); } else { stand(you); you.path = []; you.loop = 0; you.set(a); if (a !== "idle") you.goal = sc.st.flat ? 30 : a === "look" ? 28 : 0; } if (!quiet) seen(); }
  const stand = p => { if (p.seated){ p.place(p.seated[0], p.seated[1], 0); p.seated = null; } p.loop = 0; if (p.id === "you") p.turn = 0; };
  function walkTo(p, x, z, then){ const P = SCENE.route(p.x, p.z, x, z); p.set("idle"); if (!P.length){ if (then) then(); return; } p.path = P; p.then = then || null; }
  function tour(p){ const pts = [[286, 112], [220, 124], [120, 108], [92, 30], [180, 26], [292, 30]]; let i = p.x > 230 ? 1 : 0; p.loop = 1; const go = () => { if (!p.loop) return; const q = pts[i++ % pts.length]; walkTo(p, q[0], q[1], go); }; go(); }
  function follow(p, x, z){ const w = sc.ppl.wu, spots = [[-26, 5], [26, 5], [-24, -12], [24, -12], [0, 18], [-36, 0], [36, 0]], q = spots.map(([a, b]) => [x + a, z + b]).find(([a, b]) => !SCENE.hit(a, b)); if (q && !p.loop) later = [[clock + .26, () => { if (mode === "room") walkTo(w, q[0], q[1], () => { w.goal = Math.atan2(x - q[0], 60) * 57; }); }]]; }
  const seen = () => { moved = true; tip(""); };
  $("#acts").innerHTML = ACT.map(([a, n]) => `<button data-a="${a}" aria-pressed="false">${n}</button>`).join(""); $("#acts").onclick = e => { const b = e.target.closest("button"); if (b) setAct(b.dataset.a); };
  $("#styles").innerHTML = LIST.map(o => `<button data-s="${o.id}" aria-pressed="false"><span class="num" style="--c:${o.c};--ct:${o.ct || "#fff"}">${o.n}</span>${o.name}</button>`).join(""); $("#styles").onclick = e => { const b = e.target.closest("button"); if (b && b.dataset.s !== cur){ mark("replaceState", "#" + b.dataset.s); pick(b.dataset.s); } };
  $("#mode").onclick = e => { const b = e.target.closest("button"); if (!b || b.dataset.m === mode) return; mode = b.dataset.m; press($("#mode"), q => q.dataset.m === mode); if (!sc) return; sc.setMode(mode, portrait()); camP.x = sc.ppl.you.x; camP.z = 80; setAct("idle", true); tip(SAY[mode]); };
  // 點畫面：先看有沒有點到人，再看地板
  const ray = new T.Raycaster(), v3 = new T.Vector3(); let down = null;
  $("#cv").addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; }); $("#cv").addEventListener("pointerup", e => { if (!down || !sc || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 14) return; const b = $("#cv").getBoundingClientRect(), nx = (e.clientX - b.left) / b.width * 2 - 1, ny = 1 - (e.clientY - b.top) / b.height * 2; let hit = null, hd = 1e9;
    sc.list.forEach(p => { const s = p.look.size || 1; v3.set(p.x, (p.act === "sit" ? 24 : 21) * s, p.z).project(cam); const dx = (v3.x - nx) * b.width / 2, dy = (v3.y - ny) * b.height / 2; const top = v3.set(p.x, 44 * s, p.z).project(cam).y, bot = v3.set(p.x, 0, p.z).project(cam).y, h = (top - bot) * b.height / 2; if (Math.abs(dx) < h * .3 && Math.abs(dy) < h * .55){ const d = Math.hypot(dx, dy); if (d < hd){ hd = d; hit = p; } } });
    seen(); if (hit){ if (!hit.seated){ const seq = ["wave", "talk", "think", "point", "cheer", "idle"]; hit.k = ((hit.k ?? -1) + 1) % seq.length; hit.march = false; if (hit.act === "sit" && mode === "room"){ hit.goal = sc.st.flat ? 60 : 40; return; } hit.path = []; hit.loop = 0; hit.set(seq[hit.k]); if (mode === "room" && hit.id === "you"){ act = hit.act; press($("#acts"), b => b.dataset.a === act); } hit.goal = sc.st.flat ? (hit.x > sc.ppl.you.x ? -30 : 30) : 0; } return; }
    if (mode !== "room") return; ray.setFromCamera(new T.Vector2(nx, ny), cam); const o = ray.ray, t = -o.origin.y / o.direction.y; if (!(t > 0)) return; const x = K.clamp(o.origin.x + o.direction.x * t, 10, HALL.RW - 10), z = K.clamp(o.origin.z + o.direction.z * t, 8, HALL.RD - 6), you = sc.ppl.you; stand(you); press($("#acts"), b => b.dataset.a === "walk"); act = "idle"; walkTo(you, x, z, () => { press($("#acts"), b => b.dataset.a === "idle"); }); const e2 = you.path.length ? you.path[you.path.length - 1] : [you.x, you.z]; follow(you, e2[0], e2[1]); });
  $("#cv").addEventListener("webglcontextlost", e => { e.preventDefault(); run(false); $("#still").style.opacity = 1; }); $("#cv").addEventListener("webglcontextrestored", () => { cache.clear(); SCENE.lost(); if (!$("#live").hidden) pick(cur); }); // iPad 切走再回來，3D 可能被系統收走
  window.addEventListener("resize", () => size());
  cards(); const id0 = location.hash.slice(1); if (LIST.some(o => o.id === id0)) enter(id0);
  window.__pv = { get sc(){ return sc; }, get R(){ return R; }, enter, step(sec){ for (let i = 0; i < Math.round(sec * 30); i++) tick(1 / 30); odd = 0; draw(); } }; // 測試用
})();
