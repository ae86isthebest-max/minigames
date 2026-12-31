/* =========================================================
   3D 卡通畫面（style3d/、caseN_3d.js）的檢查工具，自己開伺服器
     node tools/art3d.js <做什麼> <哪裡> [選項]
   哪裡：第幾集[:地點[:第幾天[:房間,房間]]]，幾個地方用空格隔開
     4                 第 4 集每個地點、每一天
     4:hotel           這個地點的每一天
     4:hotel:0:hsuite  只看一間（第幾天從 0 算；第 1 集沒有地點，寫 1:_:0）
   做什麼：
     plan   舊的像素房間圖，加上每個證物、出口、人的座標（砌新房間之前看）
     rooms  3D 房間整間拍一張。--marks 畫出星星和站的位置，--grid 畫出走不到的地方，--nopeople 不畫人，
            --view=x,y,看多闊,俯角（舊座標），--use=動作,x,y（主角正在做什麼），--ev=事件,事件（發生過）、--ask=問題或證物的 id（問過、看過）
     see    真正的遊戲畫面：走進每間房間拍一張（介面、名字、星星都在）。--at=x,y 站在哪裡（舊座標，不寫＝一進門的地方），--talk=人的 id（真的點他、走過去說話），--size=1366x657,820x1180
     walk   每間房間：站的位置、出口走不走得到，人有沒有站在家具裡、被東西擋住，星星有沒有被擋住
     tap    真的用手指點每一顆星、每一個人、每一個出口。--all 什麼都問過、看過了以後的樣子
     save   每樣東西都看一次，跟像素版的存檔比，一個字都不能差
     clips  監視器片段、真相重現：每一刻拍幾格。--only=片段的 id（重現＝replay），--beats=2,3，--at=.35,.9，--cols=4，--ev=發生過的事件（劇情兩個版本的時候選哪一個），--2d 像素版
     scenes 劇情畫面：每一段的封面、事件和幕間的場面（換場、換動作就多一張）、揭開真相。--only=名字的一部分（或 --only=scene:場景名的一部分），--lines 每一句都畫，--arc=旗標,旗標（主線已經發生過的事），--cols=3，--2d 像素版
     people 這一集的人全部排在一起（換過衣服的每一套都列出來，旁邊的數字＝第幾天），看造型分不分得清楚。--only=人的 id，--cols=12，--act=動作，--turn=面向幾度（180＝看背後）
     props  家具近看：哪裡改成 家具名 或 '家具名:{選項}'。--scale=4，--cols=5
     names  有沒有同名的家具、圖畫、動作（後面的檔案會把前面的蓋掉，舊房間就變了樣）。不用寫哪裡
     serve  開著伺服器、一打開就是 3D 畫面（哪裡改成埠號，例如 serve 8766），給 tools/ 裡其他的檢查用：node tools/marks.js 8766
   共同的選項：--style=toy,film,comic,block,paper（預設 toy；all＝五種），--out=資料夾（預設 /tmp/art3d），
     --size=1180x820（畫面大小），--width=1500（圖片多闊），--jobs=4（同時開幾個瀏覽器），--ends（每個地點只看第一天和最後一天），
     --root=另一份 detective 資料夾（例如 git worktree 出來的舊版本，拿來對照改之前、改之後）
   ========================================================= */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const STYLES = ["toy", "film", "comic", "block", "paper"];

// 載入順序；index.html 寫進去以後，這裡就不會再加一次
const FILES = ["vendor/three.iife", "kit", "rig", "wear3", "cast", "look3", "hand3", "style_toy", "style_film", "style_comic", "style_block", "style_paper",
  "room_hall", "room_styles", "room_block", "room_paper", "form", "art2d", "furn", "shell", "props3", "out3", "sky3", "tw3", "public3", "city3", "hotel3", "town3", "site3", "tower3", "escape3", "inn3", "rail3", "gold3", "sea3", "ktv3", "evid3", "flat3", "cold3", "fest3", "feast3", "home3", "market3", "trail3", "bank3", "cellar3", "care3", "branch3", "road3", "school3", "port3", "live3", "post3", "dawn3", "canal3", "vault3", "police3", "works3", "lane3", "armory3", "condo3", "expo3", "court3", "bday3", "nanao3", "shelter3", "auto3", "jail3", "tuna3", "seaside3", "cafe3", "noodle3", "note3", "base3", "engine3", "clip3", "close3", "stage3"].map(f => `style3d/${f}.js`);

/* ---------- 指令 ---------- */
const words = process.argv.slice(2).filter(a => !a.startsWith("--")), what = words.shift();
const opt = Object.fromEntries(process.argv.filter(a => a.startsWith("--")).map(a => { const [k, ...v] = a.slice(2).split("="); return [k, v.length ? v.join("=") : true]; }));
const SIZES = (opt.size || "1180x820").split(",").map(s => s.split("x").map(Number)), [W, H] = SIZES[0], WIDE = +(opt.width || 1500), OUT = opt.out || "/tmp/art3d";
const root = opt.root || path.join(__dirname, "..");
const styles = !opt.style ? ["toy"] : opt.style === "all" ? STYLES : opt.style.split(",");

/* ---------- names：每載入一個檔案就對一次，哪個名字換了內容就記下來 ---------- */
const WATCH = `<script>window.__same = []; window.__watch = (was => file => {
  const own = { FURN: () => FURN, ART2D: () => ART2D, "ART2D.cam": () => ART2D.cam, "ART2D.view": () => ART2D.view, SKY3: () => SKY3, NOTE3: () => NOTE3, CG3: () => CG3, "RIG.ACTS": () => RIG.ACTS,
    "CLIP3.LEG": () => CLIP3.LEG, "CLIP3.ARM": () => CLIP3.ARM, "CLIP3.ITEM": () => CLIP3.ITEM, "CLIP3.GROUND": () => CLIP3.GROUND };
  for (const [t, get] of Object.entries(own)){ let o; try { o = get() || {}; } catch (e){ continue; }      // 還沒載入
    for (const k of Object.keys(o)){ const id = t + "." + k, w = was[id]; if (w && w.v !== o[k]) __same.push(id + "：" + file + " 蓋掉了 " + w.file); if (!w || w.v !== o[k]) was[id] = { v: o[k], file }; } } })({});</script>`;
const watched = html => html.replace(/<script/, WATCH + "<script").replace(/<script src="(style3d\/[^"]+|case\d+_3d\.js)"><\/script>/g, (m, f) => m + `<script>__watch("${f}")</script>`);
async function names(){
  await new Promise(r => server.listen(0, r)); const b = await chromium.launch(), p = await open(b, { page: "index.html?names" }), same = await p.evaluate(() => __same); await b.close();
  same.forEach(s => console.log("✗ " + s)); console.log(same.length ? `ART3D：${same.length} 個名字撞在一起` : "ART3D NAMES PASS"); return same.length; }

/* ---------- 伺服器：把 3D 的檔案加進頁面（plain＝不加，就是現在的遊戲） ---------- */
const TYPE = { ".js": "text/javascript", ".html": "text/html; charset=utf-8", ".css": "text/css", ".png": "image/png", ".json": "application/json" };
const tag = f => `<script src="${f}"></script>`;
function inject(html){
  if (html.includes(tag("style3d/engine3.js"))) return html;
  return html.replace(tag("topdown.js"), FILES.map(tag).join("") + (what === "serve" ? `<script>E3.use("${styles[0]}")</script>` : "") + tag("topdown.js"))
    .replace(/<script src="case(\d+)_top\.js"><\/script>/g, (m, n) => fs.existsSync(path.join(root, `case${n}_3d.js`)) ? m + tag(`case${n}_3d.js`) : m); }
const server = http.createServer((q, r) => {
  const [name, query = ""] = q.url.split("?"), u = decodeURIComponent(name);
  const send = (d, type) => { r.writeHead(200, { "content-type": type }); r.end(d); };
  if (u === "/props.html") return send(`<!doctype html><body>${["sprite2.js", ...FILES].map(tag).join("")}</body>`, TYPE[".html"]);
  fs.readFile(path.join(root, u), (e, d) => {
    if (e){ r.writeHead(404); return r.end(); }
    send(u === "/index.html" && !/plain/.test(query) ? /names/.test(query) ? watched(inject(d.toString())) : inject(d.toString()) : d, TYPE[path.extname(u)] || "application/octet-stream"); }); });

/* ---------- 瀏覽器：clock＝時鐘由我們一步一步推（走路很快就走完，也不必每一格都畫） ---------- */
async function open(b, { page = "index.html", clock, w = W, h = H }){
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }), errs = p.errs = [];
  p.on("pageerror", e => { if (!/textContent/.test(e.message)) errs.push(e.message + " " + (e.stack || "").split("\n").slice(1, 14).map(l => l.trim().replace(/https?:\/\/localhost:\d+\//, "")).join(" ")); });
  p.on("console", m => { if (m.type() === "error" && !/404|ERR_/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  if (clock) await p.addInitScript(fakeClock);
  await p.goto(`http://localhost:${server.address().port}/${page}`); await p.waitForTimeout(400);
  if (page !== "props.html") await p.evaluate(helpers);
  return p; }
// 一個工作一頁，同時開幾個瀏覽器
async function each(jobs, run){
  const left = jobs.map((j, i) => [j, i]), out = [];
  await Promise.all(Array.from({ length: Math.min(+(opt.jobs || 4), jobs.length) }, async () => {
    const start = () => chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); let b = await start(), n = 0;
    while (left.length){ const [j, i] = left.shift(); if (n++ && n % 6 === 1){ await b.close(); b = await start(); }      // 每 6 個換一個新的瀏覽器，記憶體才不會越用越多
      try { out[i] = await run(j, b); } catch (e){
        if (!j.again && /has been closed|Failed to create browser|crashed/.test(e.message)){ left.push([{ ...j, again: 1 }, i]); await b.close().catch(() => {}); b = await start(); n = 0; continue; }      // 瀏覽器自己當掉：換一個新的，這一個再跑一次
        out[i] = { bad: 1, lines: ["當掉了：" + e.message.split("\n").slice(0, 4).join(" ").replace(/\s+/g, " ").slice(0, 420)] }; } print(j, out[i]); }
    await b.close(); }));
  return out; }
const title = j => [j.style, j.at || [j.ep, j.loc, j.ph].filter(v => v !== undefined).join(":")].join(" ");
function print(j, r){ console.log(`${r.bad ? "✗" : "✓"} ${title(j)}  ${r.sum || ""}`); (r.lines || []).forEach(l => console.log("    " + l)); (r.errs || []).slice(0, 5).forEach(e => console.log("    錯誤：" + e)); }
const save = (name, url) => { const f = path.join(OUT, name + ".jpg"); fs.writeFileSync(f, Buffer.from(url.split(",")[1], "base64")); return f; };

/* ---------- 頁面裡面用的 ---------- */
function fakeClock(){
  let wait = [], n = 0, now = 5000, tick = 0, seed = 7;
  performance.now = () => now; window.requestAnimationFrame = f => { wait.push(f); return ++n; };
  Date.now = () => 1.8e12 + ++tick; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;      // 每次跑都一樣，存檔才比得出來
  window.__fps = 30;
  window.__step = (sec, show) => { for (let i = Math.max(1, Math.round(sec * __fps)); i > 0; i--){
    now += 1000 / __fps; const list = wait; wait = []; const R = typeof E3 !== "undefined" && E3._.R, draw = R && R.render;
    if (R && !show) R.render = () => {}; try { list.forEach(f => f(now)); } finally { if (R) R.render = draw; } } }; }
function helpers(){
  window.uiConfirm = async () => true; window.toast = () => {};
  const T = window.T3 = {};
  // 每一集有哪些地點、哪幾天去得到
  T.list = async ep => { localStorage.clear(); await openCase(ep - 1); if (TOPW.stop) TOPW.stop(); const days = (C.phases || [0]).map((_, i) => i), locs = travel() ? C.locations : [{ id: "_" }];
    return locs.flatMap(l => days.filter(d => C.world[l.id] && C.world[l.id].top && (l.phase || 0) <= d && (l.until === undefined || l.until >= d)).map(d => [l.id, d])); };
  // 走進某一個地點（跳過開場的劇情）
  T.enter = async (style, ep, loc, ph, all) => {
    localStorage.clear(); if (typeof ARC !== "undefined" && ARC.reload) ARC.reload(); if (style !== "none") E3.use(style);
    await openCase(ep - 1); S.phase = ph; if (all){ C.suspects.forEach(s => (s.questions || []).forEach(q => { if (!S.asked.includes(q.id)) S.asked.push(q.id); S.qp[q.id] = 0; })); allItems().forEach(it => { if (!S.seen.includes(it.id)) S.seen.push(it.id); S.sp[it.id] = 0; }); (C.events || []).filter(e => (e.phase || 0) <= ph).forEach(e => { S.ev[e.id] = ph; }); }
    openLoc = loc === "_" ? null : loc; tab = travel() ? "map" : "scene"; render();
    for (let i = 0; i < 60 && TOPW._cur() && (TOPW._cur().s.script || TOPW._cur().s.fade); i++){ if (TOPW.skip) TOPW.skip(); __step(.3); }
    __step(.3); return TOPW._cur(); };
  T.pre = loc => `${C.id}:${loc}:`;
  T.rooms = (top, loc, only) => Object.keys(top.rooms).filter(r => (typeof E3 === "undefined" || E3._.reg[T.pre(loc) + r]) && (!only || only.split(",").includes(r)));
  // 每間房間從哪裡進來
  T.arrive = top => { const a = {}; Object.entries(top.rooms).forEach(([from, R]) => (R.exits || []).forEach(e => { (a[e.to] = a[e.to] || []).push([from, ...(e.at || [])]); })); (a[top.start] = a[top.start] || []).push(["一開始", ...top.spawn]); return a; };
  T.stand = (cur, room, x, y) => { const s = Object.assign(cur.s, { room, broom: room, px: x, py: y, bx: x - 16, by: y + 3, path: [], plan: [], after: null, trail: [], rest: null, script: null, fade: 0, fadeTo: null, lastTap: null });
    if (typeof E3 !== "undefined" && E3.on(cur))[s.bx, s.by] = TOPW._beside(); };      // 3D：拍檔站的位置跟遊戲裡走進來的時候一樣
  // 離 (x, y) 最近、走得到的地方
  T.free = (room, x, y) => { const { gw, gh, block } = TOPW._grid(room); let best = [x, y], bd = 1e9; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (!block[j * gw + i]){ const d = Math.hypot(i * 4 + 2 - x, j * 4 + 2 - y); if (d < bd){ bd = d; best = [i * 4 + 2, j * 4 + 2]; } } return best; };
  // 這一天看得到的東西
  T.today = id => { const it = allItems().find(i => i.id === id) || allDetails().find(d => d.id === id); return !it || (it.phase === undefined || S.phase >= it.phase) && (it.until === undefined || S.phase <= it.until); };
  T.label = (g, s, x, y, c = "#fff") => { g.lineWidth = 3; g.strokeStyle = "#000"; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
  T.dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; }

/* ---------- walk：站得到、走得到、看得到 ---------- */
async function walk({ style, ep, loc, ph, rooms }, b){
  const p = await open(b, { clock: 1 });
  const r = await p.evaluate(async ([style, ep, loc, ph, only]) => {
    const cur = await T3.enter(style, ep, loc, ph), top = cur.def.top, from = T3.arrive(top), all = { ...top.spots, ...top.details }, lines = [], area = {}; let spots = 0, seen = 0;
    const list = T3.rooms(top, loc, only), say = (...a) => lines.push(a.join(" "));
    for (const id of list){
      const R = top.rooms[id], wall = R.wall || 0; T3.stand(cur, id, R.w / 2, R.h - 14); __step(.1); let B = E3._.W.b; if (B.id !== T3.pre(loc) + id){ say(id, "不是 3D"); continue; }
      // 從第一個入口開始漫開，看走得到哪裡（4 一格）
      const { gw, gh, block } = TOPW._grid(id), near = (x, y, ok) => { let best = 0, bd = 1e9; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (ok(j * gw + i)){ const d = Math.hypot(i * 4 + 2 - x, j * 4 + 2 - y); if (d < bd){ bd = d; best = j * gw + i; } } return [best, Math.round(bd)]; };
      const doors = from[id] || [["中間", R.w / 2, R.h - 10]], got = new Uint8Array(gw * gh), [start] = near(doors[0][1], doors[0][2], k => !block[k]), todo = [start]; got[start] = 1;
      while (todo.length){ const k = todo.pop(), i = k % gw, j = (k / gw) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const a = i + dx, c = j + dy, q = c * gw + a; if (a >= 0 && c >= 0 && a < gw && c < gh && !block[q] && !got[q]){ got[q] = 1; todo.push(q); } }); }
      const off = (x, y) => near(x, y, k => got[k])[1]; area[id] = Math.round(100 * got.reduce((a, v) => a + v, 0) / block.reduce((a, v) => a + (v ? 0 : 1), 0));
      doors.forEach(([f, x0, y0]) => { const [x, y] = (E3.gate(cur, f) || {}).at || [x0, y0]; if (off(x, y) > 6) say(id, "從", f, "進來的位置被擋住", x, y, "差", off(x, y)); });
      (R.exits || []).forEach(e => { const r = (E3.gate(cur, e.to) || e).r || e.r, d = off(r[0] + r[2] / 2, r[1] + r[3] / 2); if (d > 12) say(id, "走不到出口", e.to, "差", d); });
      (R.use || []).forEach((u, i) => { if (u.when && !u.when({ phase: ph })) return; const walkTo = u.walk !== undefined, d = walkTo ? off(u.walk, u.wy ?? u.r[1] + u.r[3] + 6) : off(u.r[0] + u.r[2] / 2, u.r[1] + u.r[3] + 6); if (d > (walkTo ? 7 : 26)) say(id, "互動", i, String(typeof u.say === "function" ? u.say() : u.say || "").slice(0, 14), "差", d); });
      for (const s in all){ const q = all[s], [sX, sY] = (B.stand || {})[s] || [q[4], q[5]]; if (q[6] !== id || !T3.today(s)) continue; spots++; const need = ((allItems().find(i => i.id === s) || {}).requires || []).filter(n => !S.ev[n]); if (need.length){ need.forEach(n => { S.ev[n] = ph; }); __step(1); B = E3._.W.b; B.hits.forEach(m => m.updateWorldMatrix(true, false)); }      // 要先看過別的東西才會出現的（門可能因此打開）
        if (off(sX, sY) > 10) say(id, s, "站不到", sX, sY, "差", off(sX, sY)); let m = B.marks[s];
        if (!m){ say(id, s, "沒有 k.mark"); continue; }
        const far = Math.hypot(m[0] - sX, m[2] + wall - sY); if (far > 78) say(id, s, "星星離站的地方太遠", Math.round(far));
        // 站過去，看星星在不在畫面裡、前面有沒有東西
        T3.stand(cur, id, sX, sY); for (let i = 0; i < 2; i++){ E3._.W.snap = true; __step(.05); }
        const [sx, sy] = E3.scr(...m); if (sx < .02 || sx > .98 || sy < .02 || sy > .97) say(id, s, "星星在畫面外", sx.toFixed(2), sy.toFixed(2));
        const eye = E3._.cam.position.clone(), v = new THREE.Vector3(...m).sub(eye), D = v.length(), hit = new THREE.Raycaster(eye, v.normalize(), 0, D - 5).intersectObjects(B.walk, false).find(h => h.object.name !== "pic" || h.distance < D - 12);
        if (hit) say(id, s, "被擋住：", hit.object.name || hit.object.material.name || "?", hit.point.toArray().map(Math.round), "前面", Math.round(D - hit.distance)); else seen++; } }
    // 站著的人腳下不能有家具，也不能被前面的東西擋掉大半
    S.ev = {}; cur.hooks.people().forEach(q => { if (!list.includes(q.room)) return; const R = top.rooms[q.room], pose = () => (E3._.W.b.poses || []).find(o => o.at && Math.hypot(o.at[0] - q.x, o.at[1] - q.y) < 4 && (!o.act || o.act === q.act)) || {}; T3.stand(cur, q.room, q.x, Math.min(R.h - 8, q.y + 34)); for (let i = 0; i < 2; i++){ E3._.W.snap = true; __step(.05); }
      const B = E3._.W.b, eye = E3._.cam.position, wall = R.wall || 0, po = pose(), low = /^sit|^type$|^mend|lie|sleep|dead|slump/.test(po.as || q.act || ""), x = po.x ?? q.x, z = po.z ?? q.y - wall;      // 房間自己指定的位置（櫃檯後面……）和動作
      const open = [8, 16, 24, 32, 38].filter(y => { const v = new THREE.Vector3(x, y, z).sub(eye), D = v.length(); return !new THREE.Raycaster(eye, v.normalize(), 0, D - 5).intersectObjects(B.walk, false).some(h => h.object.name !== "pic" && h.object.material.name !== "glass"); });
      if (!low && (open.length < 3 || !open.includes(38))) say(q.room, "人被擋住：", q.id, q.x, q.y, q.act, "只看得到", open); if (low) return;
      let n = 0; for (let dx = -4; dx <= 4; dx += 2) for (let dy = -3; dy <= 3; dy += 2) if (B.blocked.raw(x + dx, z + wall + dy)) n++; if (n) say(q.room, "人站在家具裡：", q.id, q.x, q.y, q.act); });
    return { lines, bad: lines.length > 0, sum: `${seen}/${spots} 顆星看得到，走得到 ${JSON.stringify(area)}` }; }, [style, ep, loc, ph, rooms]);
  r.errs = p.errs; r.bad = r.bad || p.errs.length > 0; await p.close(); return r; }

/* ---------- tap：真的用手指點 ---------- */
async function tap({ style, ep, loc, ph, rooms }, b){
  const p = await open(b, { clock: 1 }), lines = []; let ok = 0;
  const jobs = await p.evaluate(async ([style, ep, loc, ph, only, all]) => {
    const cur = await T3.enter(style, ep, loc, ph, all), top = cur.def.top, jobs = []; window.__got = []; T3.odd = []; T3.first = Object.fromEntries(Object.entries(T3.arrive(top)).map(([r, a]) => [r, a[a.length - 1].slice(1)]));
    T3.spy = c => ["onSpot", "onTalk", "onPerson"].forEach(k => { const f = c.hooks[k]; if (!f || f.spy) return; c.hooks[k] = a => { __got.push(a && (a.id || (a.ids || []).join("+")) || a); }; c.hooks[k].spy = 1; });
    T3.rooms(top, loc, only).forEach(room => {
      cur.hooks.spots().filter(q => q.room === room).forEach(q => jobs.push([room, "星", TOPW.spotKey(q)])); cur.hooks.people().filter(q => q.room === room).forEach(q => jobs.push([room, "人", q.id]));
      (top.rooms[room].exits || []).forEach((e, i) => { if (!e.when || e.when(cur.hooks.opt ? cur.hooks.opt() : {})) jobs.push([room, "出口", i]); }); });
    return jobs; }, [style, ep, loc, ph, rooms, !!opt.all]);
  const aim = job => p.evaluate(([room, kind, id]) => {
      if (wBuddy || wTalk || wSay || peek){ wBuddy = false; wTalk = wSay = peek = null; render(); }
      const cur = TOPW._cur(), R = cur.def.top.rooms[room]; __got.length = 0; T3.spy(cur); if (cur.s.use) TOPW.endUse(); T3.stand(cur, room, ...(T3.first[room] || [100, 100])); for (let i = 0; i < 2; i++){ E3._.W.snap = true; __step(.2); }
      const spot = () => cur.hooks.spots().find(k => TOPW.spotKey(k) === id), who = () => cur.hooks.people().find(k => k.id === id), exit = () => R.exits[id];
      const look = () => { if (kind === "星"){ const o = spot(); return E3.markAt(cur, o) || E3.spotAt(cur, o.r[0] + o.r[2] / 2, o.r[1] + o.r[3] / 2); } if (kind === "人"){ const o = who(), dog = (o.L || (typeof looksFor === "function" && looksFor(o.id)) || {}).kind === "dog"; return E3.personAt(cur, o.x, o.y, dog ? 5 : 26); } return E3.exitAt(cur, exit(), exit().art || exit().r); };
      let q = look(); if (q[0] < .03 || q[0] > .97 || q[1] < .05 || q[1] > .95){      // 不在畫面裡：先走近一點
        const o = kind === "星" && { ...cur.def.top.spots, ...cur.def.top.details }[id.split("+")[0]], to = o ? (E3._.W.b.stand || {})[id] || [o[4], o[5]] : kind === "人" ? (a => [a[0], a[1] + 24])(E3.placeOf(cur, who())) : (() => { const e = exit(), r = (E3.gate(cur, e.to) || e).r || e.r; return [Math.max(30, Math.min(R.w - 30, r[0] + r[2] / 2)), Math.min(R.h - 10, r[1] + r[3] + 20)]; })();
        T3.stand(cur, room, ...T3.free(room, ...to)); for (let i = 0; i < 2; i++){ E3._.W.snap = true; __step(.1); } q = look(); }
      const c = cur.canvas.getBoundingClientRect(); return [c.left + q[0] * c.width, c.top + q[1] * c.height]; }, job);
  // 門上剛好有星星、門前剛好站著人的時候，點門會先看到星星、先找那個人，要點門的字
  const sign = async ([room, , i]) => { await aim([room, "出口", i]); return p.evaluate(key => { __step(.6); const c = TOPW._cur().lab[key].getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2]; }, room + ":" + i); };
  const touch = async at => { await p.touchscreen.tap(...at);
    return p.evaluate(() => { const s = TOPW._cur().s, tapped = s.lastTap; T3.spy(TOPW._cur());
      for (let n = 0; n < 60 && (s.path.length || s.fade || s.plan.length || !__got.length && (s.use || s.after)); n++){ __step(.25); T3.spy(TOPW._cur()); } __step(.5);
      if (s.broom === s.room){ __step(.5); for (let n = 0; n < 16 && s.bmove; n++) __step(.25); const d = Math.hypot(s.bx - s.px, s.by - s.py); if (d < 20 || d > 64 || s.bmove) T3.odd.push(`${s.room} 拍檔 ${Math.round(s.bx)},${Math.round(s.by)} 主角 ${Math.round(s.px)},${Math.round(s.py)}${s.bmove ? " 停不下來" : ""}`); }      // 停下來以後，拍檔有沒有黏在主角身上、離太遠
      return { tapped, got: __got.map(String), room: s.room }; }); };
  for (const job of jobs){
    const [room, kind, id] = job, same = g => g === id || g.split("+").includes(id) || String(id).split("+").includes(g), good = r => kind === "出口" ? r.room !== room : r.got.some(same) || kind === "人" && r.tapped === "person";
    let r = await touch(await aim(job)); if (kind === "出口" && !good(r) && /^(spot|person)$/.test(r.tapped)) r = await touch(await sign(job)); if (good(r)){ ok++; continue; }
    const at = await aim(job), top = await p.evaluate(([x, y]) => { __step(.04, true); const e = document.elementFromPoint(x, y); return !e ? "在畫面外，" : e.tagName === "CANVAS" ? "" : `上面有「${e.textContent.trim().slice(0, 12)}」，`; }, at), f = path.join(OUT, `tap_ep${ep}_${loc}_${ph}_${room}_${style}_${lines.length}.png`); await p.waitForTimeout(80); await p.screenshot({ path: f });      // 沒點對：把點下去之前的畫面存起來
    lines.push(`${room} ${kind} ${id} 點不到（${at.map(Math.round)}），${top}結果是 ${JSON.stringify(r)}　${f}`); }
  const odd = await p.evaluate(() => [...new Set(T3.odd)]); odd.slice(0, 6).forEach(o => lines.push(o)); await p.close(); return { lines, bad: lines.length > 0 || p.errs.length > 0, sum: `${ok}/${jobs.length} 點對了`, errs: p.errs }; }

/* ---------- save：什麼都看一次，3D 和像素版的存檔要一模一樣 ---------- */
async function examine(b, page, { style, ep, loc, ph }){
  const p = await open(b, { clock: 1, page });
  const r = await p.evaluate(async ([style, ep, loc, ph]) => {
    ["fillRect", "drawImage", "fill", "stroke", "clearRect", "strokeRect", "fillText", "strokeText", "putImageData"].forEach(n => { CanvasRenderingContext2D.prototype[n] = () => {}; }); __fps = 20;      // 不看畫面，不必畫
    await T3.enter(style, ep, loc, ph); const wait = () => new Promise(r => setTimeout(r, 0)), done = new Set(), log = [], rooms = Object.keys(TOPW._cur().def.top.rooms);
    for (let round = 0; round < 2; round++) for (const room of rooms) for (const k of TOPW._cur().hooks.spots().filter(q => (q.room || "") === room).map(q => TOPW.spotKey(q))){
      if (done.has(k)) continue; done.add(k); if (!TOPW.goSpot(k)){ log.push("走不到 " + k); continue; }
      for (let n = 0, still = 0; still < 4 && n < 240; n++){ __step(.25); await wait(); still = TOPW.walking() || (TOPW._cur().s.plan || []).length ? 0 : still + 1; } await wait();
      const go = [...document.querySelectorAll("button,.opt,.row,div")].filter(e => /^🔍 調查/.test((e.textContent || "").trim())).pop(); if (go){ go.click(); await wait(); __step(2.5); await wait(); }
      log.push(k + " " + TOPW._cur().s.room); if (typeof closeSheet === "function" && !travel()) closeSheet(); await wait();
      if (wBuddy || wTalk || wSay || peek){ wBuddy = false; wTalk = wSay = peek = null; render(); await wait(); } __step(.1); if (TOPW.skip && TOPW._cur().s.script) TOPW.skip(); }
    save(); return { log, text: Object.keys(localStorage).sort().map(k => k + "=" + localStorage[k]).join("\n") }; }, [style, ep, loc, ph]);
  r.errs = p.errs; await p.close(); return r; }
async function saves(job, b){
  const a = await examine(b, "index.html", job), o = await examine(b, "index.html?plain", { ...job, style: "none" }), A = a.text.split("\n").concat(a.log), O = o.text.split("\n").concat(o.log), lines = [];
  for (let i = 0; i < Math.max(A.length, O.length) && lines.length < 6; i++) if (A[i] !== O[i]) lines.push("3D：" + String(A[i]).slice(0, 160), "像素：" + String(O[i]).slice(0, 160));
  return { lines, bad: lines.length > 0 || a.errs.length > 0, sum: `看了 ${a.log.length} 樣，存檔${lines.length ? "不一樣" : "一模一樣"}`, errs: a.errs }; }

/* ---------- see：走進真正的遊戲拍一張 ---------- */
async function see({ style, ep, loc, ph, rooms }, b){
  const lines = [], errs = [];
  for (const [w, h] of SIZES){
    const p = await open(b, { clock: 1, w, h }), list = await p.evaluate(async ([style, ep, loc, ph, only]) => T3.rooms((await T3.enter(style, ep, loc, ph)).def.top, loc, only), [style, ep, loc, ph, rooms]);
    for (const room of list){
      await p.evaluate(([room, at]) => { const cur = TOPW._cur(); T3.stand(cur, room, ...(at || T3.arrive(cur.def.top)[room][0].slice(1))); for (let i = 0; i < 3; i++){ E3._.W.snap = true; __step(.2); } __step(.04, true); }, [room, opt.at && opt.at.split(",").map(Number)]);
      if (opt.talk){      // 真的點那個人，走過去、開始說話
        const at = await p.evaluate(id => { const cur = TOPW._cur(), q = cur.hooks.people().find(k => k.id === id && k.room === cur.s.room); if (!q) return null; const a = E3.personAt(cur, q.x, q.y, 26), c = cur.canvas.getBoundingClientRect(); return [c.left + a[0] * c.width, c.top + a[1] * c.height]; }, opt.talk);
        if (at){ await p.touchscreen.tap(...at); await p.evaluate(() => { const s = TOPW._cur().s; for (let n = 0; n < 60 && (s.path.length || s.plan.length); n++) __step(.2); __step(1.5); __step(.04, true); }); } }
      const f = path.join(OUT, `see_ep${ep}_${loc}_${ph}_${room}_${style}_${w}x${h}.jpg`); await p.screenshot({ path: f, type: "jpeg", quality: 88 }); lines.push(f); }
    errs.push(...p.errs); await p.close(); }
  return { lines, bad: errs.length > 0, sum: `${lines.length} 張`, errs }; }

/* ---------- rooms：3D 房間整間拍一張 ---------- */
async function shoot({ style, ep, loc, ph, rooms }, b){
  const p = await open(b, { w: WIDE, h: 900 }), o = { marks: !!opt.marks, grid: !!opt.grid, people: !opt.nopeople, view: opt.view && opt.view.split(",").map(Number), use: opt.use && opt.use.split(","), ev: opt.ev ? Object.fromEntries(opt.ev.split(",").map(k => [k, 1])) : null, ask: opt.ask && opt.ask.split(","), wide: WIDE };
  const list = await p.evaluate(async ([style, ep, loc, ph, only, o]) => {
    localStorage.clear(); await openCase(ep - 1); if (TOPW.stop) TOPW.stop(); E3.use(style); S.phase = ph; if (o.ev) S.ev = o.ev; if (o.ask){ S.asked = o.ask; S.seen = o.ask; } if (o.use) TOPW.you = () => ({ use: o.use[0], x: +o.use[1], y: +o.use[2] });
    const top = C.world[loc].top, all = { ...top.spots, ...top.details };
    T3.shoot = room => { const R = top.rooms[room], wall = R.wall || 0, d = R.h - wall, v = o.view, pitch = v && v[3] || 38, wide = v ? v[2] : R.w + 40, tall = d * Math.sin(pitch * Math.PI / 180) + 80 * Math.cos(pitch * Math.PI / 180) + 14;
      document.body.innerHTML = `<canvas style="width:${o.wide}px;display:block"></canvas>`; const cv = document.querySelector("canvas");
      const people = !o.people ? [] : C.suspects.filter(s => !isGone(s) && (!travel() || whereOf(s) === loc)).map(s => { const q = (top.placeFor ? top.placeFor(s, ph) : (top.place || {})[s.id]) || {}; return q.room === room && { id: s.id, L: looksFor(s.id), x: q.x, y: q.y, act: q.act || "idle", dir: q.view || "side", face: q.facing || 1 }; }).filter(Boolean).concat(extrasOf(C.world[loc]).filter(e => e.room === room).map(e => ({ id: e.id, L: e.L, x: e.x, y: e.y, act: e.act || "idle", dir: e.view || "side", face: e.facing || 1 })));
      const over = (g, w, h, scr) => { const B = E3._.W.b, at = (x, y, z) => { const a = scr(x, y, z); return [a[0] * w, a[1] * h]; }; g.font = "12px sans-serif";
        if (o.grid) for (let x = 2; x < R.w; x += 4) for (let y = wall + 2; y < R.h; y += 4) if (B.blocked(x, y)) T3.dot(g, ...at(x, 0, y - wall), 2, "rgba(255,0,60,.6)");
        if (!o.marks) return; for (const id in all){ const a = all[id]; if (a[6] !== room) continue; const m = B.marks[id], q = m ? at(...m) : at(a[0] + a[2] / 2, 0, a[1] + a[3] / 2 - wall), [sX, sY] = (B.stand || {})[id] || [a[4], a[5]], f = at(sX, 0, sY - wall), c = m ? "#ffe000" : "#ff3030"; g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...f); g.lineTo(...q); g.stroke(); T3.dot(g, ...f, 5, "#00d0ff"); T3.dot(g, ...q, 4, c); T3.label(g, id, q[0] + 7, q[1]); } };
      for (let i = 0; i < 3; i++) E3.scene({ cv, R, list: people.map(q => ({ ...q })), o: { phase: ph }, low: true, t: 2 + i * .4, dt: .4, snap: true, asp: v ? 16 / 10 : wide / tall, view: v ? { x: v[0], y: v[1], w: wide, pitch } : { x: R.w / 2, y: wall + d / 2, w: wide, pitch, up: 34 }, over: i === 2 ? over : null });
      return cv.toDataURL("image/jpeg", .9); };
    return T3.rooms(top, loc, only); }, [style, ep, loc, ph, rooms, o]);
  const lines = []; for (const room of list) lines.push(save(`ep${ep}_${loc}_${ph}_${room}_${style}`, await p.evaluate(r => T3.shoot(r), room)));
  await p.close(); return { lines, bad: p.errs.length > 0, sum: `${list.length} 間`, errs: p.errs }; }

/* ---------- plan：舊的像素房間 ＋ 座標 ---------- */
async function plan({ ep, loc, ph, rooms }, b){
  const p = await open(b, {}), list = await p.evaluate(async ([ep, loc, ph, only]) => {
    localStorage.clear(); await openCase(ep - 1); if (TOPW.stop) TOPW.stop(); S.phase = ph; const top = C.world[loc].top, all = { ...top.spots, ...top.details }, K = 3, name = id => { const it = allItems().find(i => i.id === id) || allDetails().find(d => d.id === id) || {}; return it.title || it.name || ""; };
    return Object.entries(top.rooms).filter(([id]) => !only || only.split(",").includes(id)).map(([id, R]) => {
      const c = document.createElement("canvas"), z = document.createElement("canvas"), P = PX.prim, o = { phase: ph }, lines = [`${id}「${R.name || ""}」${R.w}×${R.h} 牆 ${R.wall || 0}`]; c.width = R.w; c.height = R.h; const g = c.getContext("2d"); P.ctx(g);
      R.floor(P, g, 1, o); (R.props || []).slice().sort((a, b) => a.y - b.y).forEach(q => q.draw(P, g, 1, o)); if (R.front) R.front(P, g, 1, o);
      z.width = R.w * K; z.height = R.h * K; const q = z.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, z.width, z.height); q.font = "bold 13px sans-serif";
      const box = (r, s, col) => { q.strokeStyle = col; q.lineWidth = 1.5; q.strokeRect(...r.slice(0, 4).map(v => v * K)); T3.label(q, s, r[0] * K + 2, r[1] * K + 11, col); };
      (R.exits || []).forEach(e => { box(e.r, "→" + e.to, "#7df"); lines.push(`出口 ${e.to} [${e.r}] 到 (${e.at || ""}) ${e.kind || ""}${e.when ? " 有條件" : ""} ${e.label || ""}`); });
      Object.entries(all).filter(([, s]) => s[6] === id).forEach(([i, s], n) => { box(s, String(n + 1), top.spots[i] ? "#ff5" : "#f9f"); T3.dot(q, s[4] * K, s[5] * K, 3, "#f00"); lines.push(`${n + 1}${top.spots[i] ? "*" : ""} ${i} ${name(i)} [${s.slice(0, 4)}] 站 (${s[4]},${s[5]}) ${s[7] && s[7].act || ""}`); });
      (R.use || []).forEach((u, i) => { box(u.r, "u" + i, "#9f9"); lines.push(`互動 ${i} [${u.r}] ${(u.say || "").slice(0, 26)} ${u.act || ""}`); });
      const who = C.suspects.filter(q => !isGone(q) && (!travel() || whereOf(q) === loc)).map(q => [q.id, (top.placeFor ? top.placeFor(q, ph) : (top.place || {})[q.id]) || {}]).concat(extrasOf(C.world[loc]).map(e => [e.id, e])).filter(([, a]) => a.room === id).map(([k, a]) => `${k} (${a.x},${a.y} ${a.act || ""} ${a.view || ""} ${a.facing || ""})`); if (who.length) lines.push("人：" + who.join("、"));
      return { id, lines, url: z.toDataURL("image/jpeg", .85) }; }); }, [ep, loc, ph, rooms]);
  await p.close(); return { sum: `${list.length} 間`, errs: p.errs, lines: list.flatMap(r => [...r.lines, save(`plan_ep${ep}_${loc}_${ph}_${r.id}`, r.url)]) }; }

/* ---------- clips：監視器片段、真相重現 ---------- */
async function clips({ style, ep }, b){
  const p = await open(b, { w: WIDE, h: 900 }), cols = +(opt.cols || 4);
  const r = await p.evaluate(async ([style, ep, only, beats, at, cols, wide, ev]) => {
    localStorage.clear(); await openCase(ep - 1); if (TOPW.stop) TOPW.stop(); if (ev){ S.ev = S.ev || {}; ev.split(",").forEach(e => { S.ev[e] = 0; }); } const old = style === "2d"; if (!old) E3.use(style);
    const list = [...allItems(), ...tests(), ...(C.court && C.court.replay ? [{ id: "replay", anim: C.court.replay }] : [])].filter(i => i.anim && (!only || only.split(",").includes(i.id))), w = Math.floor(wide / cols), h = Math.round(w * 9 / 16), pics = [], lines = [];
    for (const it of list){ if (!old && !CLIP3.on(it.anim.scene)){ lines.push(it.id + " 沒有 3D 場景"); continue; }
      document.body.innerHTML = `<canvas style="width:${w}px;display:block"></canvas>`; const cv = document.querySelector("canvas"), c0 = PX.play(cv, it.anim, looksFor, () => {}, false), times = c0.beatsAt(); c0.stop();
      const frame = async sec => { const c = PX.play(cv, it.anim, looksFor, () => {}, false); c.seek(sec); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); c.stop(); };
      for (const [i, [a, z]] of times.entries()) if (!beats || beats.includes(i + 1)) for (const f of at){ for (const d of [-.24, -.16, -.08, 0]) await frame(Math.max(0, a + (z - a) * f + d)); const im = document.createElement("canvas"); im.width = cv.width; im.height = cv.height; im.getContext("2d").drawImage(cv, 0, 0); pics.push([im, `${it.id} ${i + 1} ${f}`]); } }
    if (!pics.length) return { lines, n: 0 }; const out = document.createElement("canvas"); out.width = w * cols; out.height = Math.ceil(pics.length / cols) * h; const g = out.getContext("2d"); g.font = "600 12px sans-serif";
    pics.forEach(([im, t], i) => { const x = i % cols * w, y = Math.floor(i / cols) * h; g.drawImage(im, x, y, w, h); T3.label(g, t, x + 6, y + h - 8); }); return { lines, n: pics.length, url: out.toDataURL("image/jpeg", .88) };
  }, [style, ep, opt.only, opt.beats && opt.beats.split(",").map(Number), (opt.at || ".35,.9").split(",").map(Number), cols, WIDE, opt.ev]);
  if (r.url) r.lines.push(save(`clips_ep${ep}_${style}${opt.only ? "_" + opt.only.replace(/,/g, "-") : ""}`, r.url)); await p.close(); return { lines: r.lines, bad: p.errs.length > 0, sum: r.n + " 格", errs: p.errs }; }

/* ---------- scenes：劇情畫面（章節、事件、幕間、揭開真相），跟遊戲裡用同一個函式畫 ---------- */
async function scenes({ style, ep }, b){
  const p = await open(b, { w: WIDE, h: 900 }), cols = +(opt.cols || 3);
  const r = await p.evaluate(async ([style, ep, only, cols, wide, every, flags, cry]) => {
    localStorage.clear(); await openCase(ep - 1); if (TOPW.stop) TOPW.stop(); flags.forEach(f => ARC.set(f, C.id, "found")); const old = style === "2d"; if (!old) E3.use(style); const shots = [], seen = new Set();
    const add = (name, phase, scene, o) => { const k = JSON.stringify([phase, scene, o], (n, v) => n === "mark" || n === "line" && !every ? undefined : v); if (!scene || seen.has(k) || only && !(only.startsWith("scene:") ? scene.includes(only.slice(6)) : name.includes(only))) return; seen.add(k); shots.push({ name, phase, scene, o }); };
    // 一段場面：每一句輪到誰、什麼姿勢、有沒有換場（跟 arc.js 的 vInter 一樣）
    const play = (name, phase, L) => { let s = L; (L.lines || []).forEach((l, i) => { if (l.cut) s = { ...L, ...l.cut }; const st = l.say && !l.text ? l.say : l, cast = (s.cast || []).map(c => { const me = c.id === st.who || c.id === "_you" && st.who === "you"; return { y: 100, facing: 1, ...c, pose: me && st.pose ? /^sit/.test(c.pose || "") && !/\+|^sit/.test(st.pose) ? "sit+" + st.pose : st.pose : c.pose || "stand", mark: me }; }); add(name + " " + (i + 1), phase, s.scene, { ...(s.opt || {}), phase, cast, title: s.title || "", line: i }); }); };
    const last = (C.phases || [0]).length - 1; if (C.before && C.before.lines) play("開場", 0, C.before);
    (C.phases || []).forEach((q, i) => add("第 " + (i + 1) + " 段", i, q.scene, { phase: i, ...q.sceneOpt }));
    (C.events || []).filter(e => e.scene).forEach(e => play(e.id, e.phase || 0, e.scene));
    const K = C.court || {}, ids = ((typeof K.who === "function" ? K.who(last) : K.who) || C.suspects.filter(q => !q.witness).map(q => q.id)), n = ids.length, cast = (f, pose) => [{ id: "_you", x: 16, y: 100, pose: f ? "stand" : "point", facing: 1 }, ...ids.map((id, j) => ({ id, x: 44 + (n === 1 ? 70 : j * 134 / (n - 1)), y: 96 + j % 2 * 4, pose: f === id ? pose : "stand", facing: -1, mark: f === id }))];
    if (K.scene) [[null], [ids.includes(cry) ? cry : ids[0], "cry"], [ids[n - 1], "point"]].forEach(([f, q], i) => add("揭開真相 " + (i + 1), last, K.scene, { ...(K.opt || {}), phase: last, cast: cast(f, q) })); if (C.after && C.after.lines) play("收工之後", last, C.after);
    const w = Math.floor(wide / cols), pics = [], lines = [];
    // 有沒有東西擋在人前面：從鏡頭往每個人的臉、身體射線，先碰到房間裡的東西就是擋住了（坐著的人只看上半身）
    const ray = window.THREE && new THREE.Raycaster(), hidden = q => { const { W, cam } = E3._, off = m => { for (let g = m; g; g = g.parent) if (!g.visible) return true; }, M = W.b.hits.filter(m => !off(m)); W.ppl.forEach(([a, P]) => { const top = E3.crownAt(a), y0 = P.g.position.y, rows = (/^sit/.test(a.act || "") ? [] : [.1, .22, .34]).concat([.46, .58, .7, .82]); let n = 0, by = ""; rows.forEach(f => [-7, -3.5, 0, 3.5, 7].forEach(dx => { const v = new THREE.Vector3(P.x + dx, y0 + (top.y - y0) * f, P.z).sub(cam.position), far = v.length() - 9; ray.set(cam.position, v.normalize()); ray.near = 0; ray.far = far; const h = ray.intersectObjects(M, false)[0]; if (h){ n++; by = by || (h.object.name || h.object.material.name || "?") + " " + h.point.toArray().map(Math.round); } }));
      n /= rows.length * 5; if (n > .05) lines.push(`${q.name}　${q.scene}：${a.id} 被擋住 ${Math.round(n * 100)}%（${by}）`); }); };
    for (const q of shots){ S.phase = q.phase; document.body.innerHTML = `<div style="width:${w}px">${sceneHTML(q.scene, q.o)}</div>`; const cv = document.querySelector("canvas"), o = { ...q.o, people: q.o.cast ? q.o.cast.map(c => ({ ...c, L: c.look || looksFor(c.id) })).filter(c => c.L) : (q.o.who || []).map(looksFor).filter(Boolean) };
      const st = !(o.close || o.pic3) && TOPSCENE.resolve(q.scene, o), flat = !old && st && !E3.sceneOn(st.room); if (!TOPSCENE.draw(cv, q.scene, o)) PX.draw(cv, q.scene, o); if (!old && (!st && !(o.close || o.pic3) || flat)) lines.push(q.name + " 還是像素版：" + q.scene); if (!old || st){ for (let i = 0; i < 4; i++) await new Promise(r => setTimeout(() => requestAnimationFrame(r), 60)); if (!old && st && !flat) hidden(q); }
      const im = document.createElement("canvas"); im.width = cv.width; im.height = cv.height; im.getContext("2d").drawImage(cv, 0, 0); pics.push([im, q.name + "　" + q.scene]); }
    if (!pics.length) return { lines, n: 0 }; const h = Math.round(w * 9 / 16), out = document.createElement("canvas"); out.width = w * cols; out.height = Math.ceil(pics.length / cols) * h; const g = out.getContext("2d"); g.font = "600 13px sans-serif";
    pics.forEach(([im, t], i) => { const x = i % cols * w, y = Math.floor(i / cols) * h; g.drawImage(im, x, y, w, h); T3.label(g, t, x + 6, y + h - 8); }); return { lines, n: pics.length, url: out.toDataURL("image/jpeg", .88) };
  }, [style, ep, opt.only, cols, WIDE, !!opt.lines, opt.arc ? opt.arc.split(",") : [], opt.cry]);
  if (r.url) r.lines.push(save(`scenes_ep${ep}_${style}`, r.url)); await p.close(); return { lines: r.lines, bad: p.errs.length > 0, sum: r.n + " 張", errs: p.errs }; }

/* ---------- people：這一集的人物造型 ---------- */
async function people({ style, ep }, b){
  const p = await open(b, { w: WIDE, h: 900 });
  const r = await p.evaluate(async ([style, ep, only, cols, act, wide, turn]) => {
    localStorage.clear(); await openCase(ep - 1); if (TOPW.stop) TOPW.stop(); E3.use(style);
    const all = new Map(), add = (id, t, L) => { if (!L || L.kind === "dog" || only && !only.split(",").includes(id)) return; const k = id + LOOK3.of(L, E3._.who(id)).key; if (!all.has(k)) all.set(k, { id, t, L }); };
    add("_you", "_you", looksFor("_you")); (C.phases || [0]).forEach((_, d) => { S.phase = d; C.suspects.forEach(s => add(s.id, s.id + (d ? " " + d : ""), looksFor(s.id))); }); Object.keys(C.looks || {}).forEach(k => add(k, k, C.looks[k]));
    const list = [...all.values()], CW = 36, CD = 112, w = cols * CW, d = Math.ceil(list.length / cols) * CD, R = { id3: "people:floor", w, h: d, wall: 0, exits: [] }, pitch = 24, tall = d * Math.sin(pitch * Math.PI / 180) + 44, cv = document.createElement("canvas"); cv.style.cssText = `width:${wide}px;display:block`; document.body.appendChild(cv);
    E3.room(R.id3, { build(st, o, R3){ const k = new FORM.Kit(st, R3, o); k.box(w / 2, -4, d / 2, w + 200, 4, d + 200, k.c("#f0dcb8"), { r: 0, seg: 1 }); return k.done({ edge: 1e4 }); } });
    list.forEach((q, i) => Object.assign(q, { x: (i % cols + .5) * CW, y: (Math.floor(i / cols) + .62) * CD, act, head: turn }));
    for (let i = 0; i < 3; i++) E3.scene({ cv, R, list: list.map(q => ({ ...q })), o: { phase: 0 }, t: 2 + i * .4, dt: .4, snap: true, asp: w / tall, view: { x: w / 2, y: d / 2, w, pitch, up: 18, fov: 10 }, over: i < 2 ? null : (g, W, H, scr) => { g.font = "600 13px sans-serif"; g.textAlign = "center"; list.forEach(q => { const a = scr(q.x, 0, q.y + 8); T3.label(g, q.t, a[0] * W, a[1] * H + 8); }); } });
    return { n: list.length, url: cv.toDataURL("image/jpeg", .9) };
  }, [style, ep, opt.only, +(opt.cols || 12), opt.act || "idle", WIDE, +(opt.turn || 14)]);
  await p.close(); return { lines: [save(`people_ep${ep}_${style}`, r.url)], bad: p.errs.length > 0, sum: r.n + " 個造型", errs: p.errs }; }

/* ---------- props：家具近看 ---------- */
async function props({ style, list }, b){
  const p = await open(b, { page: "props.html", w: WIDE, h: 800 });
  const url = await p.evaluate(async ([style, list, scale, cols, wide]) => { E3.use(style); const items = list.map(s => { const i = s.indexOf(":"); return i < 0 ? [s, {}] : [s.slice(0, i), new Function("return (" + s.slice(i + 1) + ")")()]; }), rows = Math.ceil(items.length / cols), w = 150, cw = w / cols;
    CLOSE3.add("props", { w, pitch: 34, y: 0, top: "light", draw(k){ items.forEach(([n, o], i) => k.put(n, (i % cols + .5) * cw - w / 2, (Math.floor(i / cols) - (rows - 1) / 2) * cw * .92 + cw * .2, { s: scale, ...o })); } });
    const c = document.createElement("canvas"); c.style.cssText = `width:${wide}px;display:block`; document.body.appendChild(c); CLOSE3.draw(c, "props"); await new Promise(r => setTimeout(r, 700)); return c.toDataURL("image/jpeg", .9); }, [style, list, +(opt.scale || 4), +(opt.cols || 5), WIDE]);
  await p.close(); return { lines: [save("props_" + style, url)], bad: p.errs.length > 0, errs: p.errs }; }

/* ---------- 開始 ---------- */
(async () => {
  if (what === "serve"){ server.listen(+words[0] || 8766, () => console.log(`http://localhost:${server.address().port}/index.html　${styles[0]}`)); return; }
  if (what === "names") process.exit(await names() ? 1 : 0);
  const RUN = { see, walk, tap, save: saves, rooms: shoot, plan, clips, scenes, people, props }, run = RUN[what]; if (!run || !words.length){ console.log(fs.readFileSync(__filename, "utf8").split("*/")[0]); process.exit(2); }
  fs.mkdirSync(OUT, { recursive: true }); await new Promise(r => server.listen(0, r)); const by = f => (what === "plan" ? [""] : /^(clips|scenes)$/.test(what) && opt["2d"] ? ["2d"] : styles).flatMap(f); let jobs;
  if (what === "props") jobs = by(style => ({ style, list: words, at: "家具" }));
  else if (/^(clips|scenes|people)$/.test(what)) jobs = by(style => words.map(w => ({ style, ep: +w.split(":")[0] })));
  else { const b = await chromium.launch(), p = await open(b, {}), places = [];
    for (const w of words){ const [ep, loc, ph, rooms] = w.split(":"), days = ph && ph.split(",").map(Number); (await p.evaluate(ep => T3.list(ep), +ep)).forEach(([l, d]) => { if ((!loc || loc === l) && (!days || days.includes(d))) places.push({ ep: +ep, loc: l, ph: d, rooms }); }); }
    if (opt.ends) places.splice(0, places.length, ...places.filter((q, i) => [i - 1, i + 1].some(k => !places[k] || places[k].loc !== q.loc || places[k].ep !== q.ep)));
    await b.close(); jobs = by(style => places.map(q => ({ style, ...q }))); }
  const t0 = Date.now(), res = await each(jobs, run), bad = res.filter(r => r.bad).length; server.close();
  console.log(bad ? `ART3D：${jobs.length} 個有 ${bad} 個要看` : `ART3D ${what.toUpperCase()} PASS（${jobs.length} 個，${Math.round((Date.now() - t0) / 1000)} 秒）`); process.exit(bad ? 1 : 0); })();
