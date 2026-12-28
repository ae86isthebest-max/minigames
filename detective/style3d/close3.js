/* =========================================================
   證物近照：看證物的時候上面那一張圖（文件、手機對話……）
   桌面上擺著那件東西，鏡頭從上往下拍近；五種畫風共用一份
   CLOSE3.add("villa:ev_note", { w 看多闊, pitch 往下看幾度, x, y 看哪裡, top 桌面（名字或函式）, draw(k){ … } })
   - 桌面中央是 (0, 0)，y＝0 是桌面；比房間大 6 倍（木紋、影子才夠細），A4 紙＝32×46，小東西用 k.put("pen", x, z, { s: 6 })
   - 接到遊戲：證物的 sceneOpt.close＝名字（topscene.js 的 draw 會先看這個）；沒有開 3D 就照舊畫原本的圖
   ========================================================= */
const CLOSE3 = (() => {
  const { sh } = K, D = Math.PI / 180, { R, RR, O, L, T } = ART2D, HAND = '"Kaiti TC","BiauKai","DFKai-SB","STKaiti","KaiTi",' + ART2D.FONT, RED = "#d8352c", INK = "#2c3244", PALE = "#9aa3b5";
  const list = {};

  /* ---------- 桌面 ---------- */
  const TOPS = {
    desk: k => { board(k, "#8a4f30", 26); k.use(k.film ? "leather" : "plain"); k.box(0, -.2, 2, 118, .7, 82, "#2f6a58", { r: .5 }); [[0, -37.6, 112, .5], [0, 41.6, 112, .5], [-57.6, 2, .5, 78], [57.6, 2, .5, 78]].forEach(([x, z, w, d]) => k.flat(x, .5, z, w, d, "#e0b85a")); },
    wood: k => board(k, "#c98a52", 20), light: k => board(k, "#e6b884", 18), dark: k => board(k, "#8a5e3a", 22), red: k => board(k, "#8f4a36", 24),
    // 白色的美耐板櫃台
    white: k => { k.use("plain"); k.box(0, -2, 0, 330, 2, 170, "#dfe8ec", { r: .2, seg: 1 }); [-38, 38].forEach(z => k.flat(0, .04, z, 330, .5, "#a9bcc6")); },
    // 水泥地
    stone: k => { const q = K.rng(5), c = k.c("#a9a398"); k.use("rough"); k.box(0, -2, 0, 330, 2, 170, c, { r: .1, seg: 1 }); for (let i = 0; i < 90; i++) k.ball((q() - .5) * 150, 0, (q() - .5) * 96, .3 + q() * .6, .12, .3 + q() * .5, sh(c, (q() - .5) * .36), { a: 7, b: 4 }); k.use("plain"); k.flat(-52, .06, 0, .7, 170, sh(c, -.26)); },
    // 鑑識用的墊子：格線
    mat: k => { board(k, "#c98a52", 20); k.use("plain"); k.box(0, -.2, 0, 122, .7, 84, "#3a7f88", { r: .6 }); for (let x = -54; x <= 54; x += 9) k.flat(x, .5, 0, .24, 78, "#7fc0c6"); for (let z = -36; z <= 36; z += 9) k.flat(0, .5, z, 114, .24, "#7fc0c6"); }
  };
  // 一條條橫的木板，一整條到底（沒有直的接縫：直的接縫正對著鏡頭，會在上面的紙透出一條細線）
  function board(k, c, size){ const R = K.rng(7), q = k.c(c); k.use("wood"); for (let z = -80, i = 0; z < 80; z += size, i++) k.S.box((R() - .5) * 20, -2, z + size / 2, 330, 2, size - k.v(.5, .22, .5), sh(q, (R() - .5) * .12), { r: k.v(.7, .18, .1), seg: k.toy ? 2 : 1, uo: [R() * 300, R() * 300] }); k.use("plain"); k.box(0, -4, 0, 330, 1.4, 170, sh(q, -.4), { r: .1, seg: 1 }); }

  /* ---------- 畫在紙上、螢幕上的東西（單位跟紙一樣） ---------- */
  // 手寫字、紅筆圈、印章
  const hand = (g, s, x, y, size, o) => { o = o || {}; g.save(); g.translate(x, y); g.rotate((o.r ?? -4) * D); T(g, s, 0, 0, size, o.c || RED, { b: 700, f: HAND, a: o.a }); g.restore(); };
  const ring = (g, x, y, a, b, c) => { g.save(); g.strokeStyle = c || RED; g.lineWidth = .5; g.lineCap = "round"; [[0, 0, .2, 6.1], [.5, -.3, 2.6, 7.4]].forEach(([p, q, s, e]) => { g.beginPath(); g.ellipse(x + p, y + q, a, b, -.04, s, e); g.stroke(); }); g.restore(); };
  const stamp = (g, x, y, r, s, o) => { o = o || {}; g.save(); g.translate(x, y); g.rotate((o.r ?? -14) * D); g.globalAlpha = .78; g.strokeStyle = RED; g.lineWidth = r * .1; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = r * .04; g.beginPath(); g.arc(0, 0, r * .84, 0, 7); g.stroke(); const n = [].concat(s); n.forEach((q, i) => T(g, q, 0, (i - (n.length - 1) / 2) * r * .52, r * (n.length > 1 ? .44 : .52), RED, { b: 900 })); g.restore(); };
  // 手寫的幾行字；lh＝行距（字高的幾倍）
  const write = (g, lines, x, y, size, o) => { o = o || {}; lines.forEach((s, i) => s && T(g, s, x, y + i * size * (o.lh || 1.6), size, o.c || "#2b4383", { a: o.a || "left", b: o.b || 600, f: HAND })); };
  // 一行一項的表單：[欄名, 內容, 要不要標黃]；rh＝一行多高、lw＝欄名佔多闊
  const form = (g, x, y, w, rh, lw, rows) => rows.forEach(([a, b, hot], i) => { const t = y + i * rh; if (hot) R(g, x, t, w, rh, "#fff0b8"); R(g, x, t + rh - .1, w, .16, "#c3cad6"); T(g, a, x + .8, t + rh * .54, rh * .42, "#6b7690", { a: "left", b: 700 }); T(g, b, x + lw, t + rh * .54, rh * .5, INK, { a: "left", b: 700 }); });
  // 用鉛筆輕輕塗過的一片：下面的筆壓會留白浮出來（字另外用紙的顏色寫上去）
  const rub = (g, x, y, w, h, seed) => { const q = K.rng(seed || 4), n = 14, E = []; for (let i = 0; i <= n; i++) E.push([x + w * i / n, y + q() * 1.6]); for (let i = 1; i <= n; i++) E.push([x + w - q() * 2, y + h * i / n]); for (let i = 1; i <= n; i++) E.push([x + w - w * i / n, y + h - q() * 1.6]); for (let i = 1; i < n; i++) E.push([x + q() * 2, y + h - h * i / n]);
    g.save(); g.beginPath(); E.forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](a, b)); g.closePath(); g.clip(); g.globalAlpha = .78; R(g, x, y, w, h, "#878d99"); for (let i = -h; i < w + h; i += .55){ g.globalAlpha = .16 + q() * .28; L(g, [[x + i, y + h], [x + i + h * .62, y]], "#4a4f5b", .4 + q() * .3); } g.restore(); };
  // 看不清楚的字：一條灰線
  const bar = (g, x, y, w, h, c) => RR(g, x, y - (h || .8) / 2, w, h || .8, .4, c || "#c3cad6");
  /* 一張印出來的紙：{ org 單位, title, no 編號, table:{ cols:[[欄名, 佔多闊, 對齊]…], rows:[[…]…], hot 第幾行有顏色 }, more(g, w, h, y) 其他 }
     一格寫 "~" ＝看不清楚的字 */
  const page = q => (g, w, h) => { R(g, 0, 0, w, h, q.bg || "#fffdf6"); const m = w * .085; let y = w * .07; if (q.org){ T(g, q.org, m, y, w * .045, "#6b7690", { a: "left", b: 600 }); } if (q.no) T(g, q.no, w - m, y, w * .04, PALE, { a: "right", b: 600 }); if (q.title){ y += w * (q.org ? .092 : .03); T(g, q.title, w / 2, y, w * .078, INK, { b: 900 }); y += w * .058; R(g, m, y, w - m * 2, .22, INK); }
    if (q.table){ const { cols, rows, hot } = q.table, rh = q.table.rh || h * .062, W = w - m * 2, s = cols.reduce((a, c) => a + c[1], 0); y += h * .022; R(g, m, y, W, rh, q.table.c || "#dfe6f2"); const cell = (r, yy, head) => { let x = m; r.forEach((v, i) => { const cw = W * cols[i][1] / s, al = cols[i][2] || "c"; if (v === "~") bar(g, x + cw * .16, yy + rh / 2, cw * .62); else T(g, v, al === "r" ? x + cw - .7 : al === "l" ? x + .7 : x + cw / 2, yy + rh * .54, rh * (head ? .5 : .54), head ? "#4a5670" : INK, { a: al === "r" ? "right" : al === "l" ? "left" : "center", b: head ? 700 : 600 }); x += cw; }); };
      cell(cols.map(c => c[0]), y, true); rows.forEach((r, i) => { const yy = y + rh * (i + 1); if (i === hot) R(g, m, yy, W, rh, "#fff0b8"); cell(r, yy); }); const H = rh * (rows.length + 1); for (let i = 0; i <= rows.length + 1; i++) R(g, m, y + rh * i - .06, W, .12, "#aab4c6"); let x = m; cols.concat([[0, 0]]).forEach(c => { R(g, x - .06, y, .12, H, "#aab4c6"); x += W * c[1] / s; }); y += H; }
    if (q.more) q.more(g, w, h, y); };
  /* 手機裡的對話：{ name 對方, day, msgs:[{ me 自己說的, t 時間, s 一行或幾行, note }] } */
  const chat = q => (g, w, h) => { R(g, 0, 0, w, h, "#a9c3df"); const top = h * .115; R(g, 0, 0, w, top, "#33476b"); T(g, "‹", w * .07, top * .62, w * .13, "#ffffff"); T(g, q.name, w * .5, top * .64, w * .074, "#ffffff", { b: 800 }); T(g, "10:24", w * .1, top * .2, w * .034, "#c7d5ec"); RR(g, w * .84, top * .13, w * .09, top * .13, .3, "#c7d5ec"); let y = top + h * .035; if (q.day){ RR(g, w * .33, y, w * .34, h * .034, 2, "rgba(40,60,96,.28)"); T(g, q.day, w / 2, y + h * .018, w * .038, "#ffffff"); y += h * .06; }
    q.msgs.forEach(m => { const s = [].concat(m.s), z = w * .068, bw = Math.max(...s.map(v => [...v].length)) * z + w * .075, bh = s.length * z * 1.36 + w * .045, x = m.me ? w * .95 - bw : w * .17; if (!m.me){ O(g, w * .09, y + w * .055, w * .055, "#f4d3c0"); O(g, w * .09, y + w * .035, w * .056, "#4a2f28", w * .035); O(g, w * .09, y + w * .062, w * .036, "#f4d3c0"); } RR(g, x, y, bw, bh, 1, m.me ? "#a8e58c" : "#ffffff"); s.forEach((v, i) => T(g, v, x + w * .037, y + w * .024 + z * 1.36 * (i + .5), z, "#263042", { a: "left", b: 600 })); T(g, m.t, m.me ? x - w * .015 : x + bw + w * .015, y + bh - w * .022, w * .036, "#4c6286", { a: m.me ? "right" : "left", b: 600 }); y += bh + h * .012; if (m.note){ T(g, m.note, m.me ? w * .95 : w * .17, y + w * .014, w * .034, "#5a4a8a", { a: m.me ? "right" : "left", b: 700 }); y += w * .05; } y += h * .022; });
    RR(g, w * .05, h * .93, w * .76, h * .048, 2, "#ffffff"); T(g, "輸入訊息", w * .1, h * .955, w * .042, PALE, { a: "left", b: 600 }); O(g, w * .9, h * .954, w * .05, "#4f86d8"); };

  /* ---------- 擺在桌上的東西 ---------- */
  // 一張紙：w、d 多大，draw 印了什麼；under＝下面還有幾張
  const sheet = (k, x, z, ry, w, d, draw, o) => { o = o || {}; const lift = o.y || .5, gap = k.v(.3, .3, .9); k.at(x, lift, z, ry, () => { k.use("plain"); for (let i = 0; i < (o.under || 0); i++) k.at(1.2 * (i + 1), i * gap - .1, .6 * i, 3 + i * 4, () => k.box(0, 0, 0, w, .3, d, "#f3ecda", { r: .05, seg: 1 })); const y = (o.under || 0) * gap; k.box(0, y, 0, w - .24, .34, d - .24, o.c || "#fffdf6", { r: .06, seg: 1 }); k.pic(0, y + .42, 0, w, d, draw, { lay: 1, k: o.k || 14 }); }); };
  // 沖出來的相片：白邊；foot＝下面的白邊多闊
  const print = (k, x, z, ry, w, d, draw, o) => sheet(k, x, z, ry, w, d, (g, a, b) => { const m = 1.2, e = (o && o.foot) || m; R(g, 0, 0, a, b, "#fffdf6"); g.save(); g.translate(m, m); g.beginPath(); g.rect(0, 0, a - m * 2, b - m - e); g.clip(); draw(g, a - m * 2, b - m - e); g.restore(); }, o);
  // 便利貼：手寫的幾行字
  const sticky = (k, x, z, ry, lines, o) => { o = o || {}; const w = o.w || 20, d = o.d || 18; k.at(x, o.y || 1, z, ry, () => { k.use("plain"); k.box(0, 0, 0, w, .22, d, o.c || "#ffe27a", { r: .05, seg: 1 }); k.pic(0, .3, 0, w, d, (g, a, b) => { R(g, 0, 0, a, b, o.c || "#ffe27a"); R(g, 0, 0, a, b * .12, "rgba(160,110,0,.14)"); write(g, lines, a * .07, b * .24, o.size || 1.9, { c: "#3a3f58", lh: 1.62 }); }, { lay: 1, k: 18 }); }); };
  // 迴紋針；板夾；鉛筆
  const clip = (k, x, y, z, ry) => k.at(x, y, z, ry, () => { k.use("metal"); k.tube([[-1.3, 0, 3], [-1.3, 0, -3], [0, 0, -4.2], [1.3, 0, -3], [1.3, 0, 3.4], [.2, 0, 4.4], [-.7, 0, 3.4], [-.7, 0, -1.8], [0, 0, -2.6], [.7, 0, -1.8], [.7, 0, 2.4]], .22, "#9aa8b8", { n: 60, seg: 6 }); });
  const clipboard = (k, x, z, ry, w, d, c) => k.at(x, .2, z, ry, () => { k.use("wood"); k.box(0, 0, 0, w, 1, d, c || "#a8703e", { r: .5 }); k.use("metal"); k.box(0, 1, -d / 2 + 2, w * .42, 1.5, 3.2, "steel", { r: .5 }); k.box(0, 2.2, -d / 2 + .8, w * .2, 1.1, 2.4, "steel", { r: .5 }); });
  const pencil = (k, x, z, ry, c) => k.at(x, 1.4, z, ry, () => { c = k.c(c || "#f2b632"); k.use("plain"); k.turn(0, 0, 0, [[0, 0], [.2, .5], [.24, .6]], "#3a3f4c", { rz: -90, seg: 10 }); k.turn(0, 0, 0, [[.24, .6], [.95, 3]], "#efd0a0", { rz: -90, seg: 6 }); k.turn(0, 0, 0, [[1, 3], [1, 23]], c, { rz: -90, seg: 6 }); k.turn(0, 0, 0, [[1.06, 22.4], [1.06, 24.4]], "#b8c0ca", { rz: -90, seg: 12, mat: "metal" }); k.turn(0, 0, 0, [[1, 24.4], [1, 26], [0, 26.4]], "#f08a94", { rz: -90, seg: 12 }); });
  // 手機（正面朝上），亮著的螢幕
  const phone = (k, x, z, ry, draw, o) => { o = o || {}; const w = o.w || 24, d = w * 2.02; k.at(x, o.y || .5, z, ry, () => { k.use("plain"); k.box(0, 0, 0, w, 2, d, "#2b2f3e", { r: 1, seg: 3 }); k.box(0, 1.5, 0, w - 1.2, .7, d - 1.2, "#171a24", { r: .3, seg: 1 }); k.pic(0, 2.28, 0, w - 2.2, d - 2.6, draw, { lay: 1, lit: true, k: 18 }); }); };
  // 一枝筆：筆尖在 (x, z)，往 ry 的方向躺著
  const pen = (k, x, z, ry, c, o) => k.at(x, 1.5 + ((o && o.y) || 0), z, ry, () => { c = k.c(c || "blue"); k.use("metal"); k.turn(0, 0, 0, [[0, 0], [.22, 0], [.34, 1], [.8, 2.6]], "steel", { rz: -90, seg: 16 }); k.use("plain"); k.turn(0, 0, 0, [[.78, 2.5], [1.15, 3.4], [1.15, 11], [0, 11]], c, { rz: -90, seg: 20 }); k.turn(0, 0, 0, [[0, 11], [1.3, 11], [1.34, 11.3], [1.34, 20.4], [1, 21.2], [0, 21.4]], sh(c, -.12), { rz: -90, seg: 20 }); k.use("gold"); k.turn(0, 0, 0, [[1.38, 10.9], [1.42, 11.1], [1.42, 11.7], [1.38, 11.9]], "gold", { rz: -90, seg: 20 }); k.box(16, 1.3, 0, 7.6, .5, .7, "gold", { r: .2, seg: 1 }); k.ball(12.4, 1.5, 0, .5, .4, .5, "gold", { a: 10, b: 6 }); });
  // 量長度的尺（鑑識拍照用）：黑白相間，一格 1 公分
  const scale = (k, x, z, ry, n) => k.at(x, .5, z, ry, () => { const u = 1.55, w = u * n + 5; k.use("plain"); k.box(0, 0, 0, w - .2, .3, 4, "white", { r: .06, seg: 1 }); k.pic(0, .38, 0, w, 4.2, (g, W, H) => { R(g, 0, 0, W, H, "#ffffff"); for (let i = 0; i < n; i++) R(g, 1.2 + i * u, H * .56, u, H * .3, i % 2 ? "#ffffff" : INK); g.strokeStyle = INK; g.lineWidth = .16; g.strokeRect(1.2, H * .56, u * n, H * .3); for (let i = 0; i <= n; i += 5) T(g, String(i), 1.2 + i * u, H * .3, 1.5, INK); T(g, "公分", W - 2, H * .72, 1.2, INK); }, { lay: 1, k: 16 }); });

  /* ---------- 登記、畫 ---------- */
  function add(id, q){ list[id] = { q, R: { id3: "close:" + id, w: 0, h: 0, wall: 0, exits: [] } }; E3.room("close:" + id, { build(st, o, R0){ const k = new FORM.Kit(st, R0, {}); (typeof q.top === "function" ? q.top : TOPS[q.top || "wood"])(k); q.draw(k); return k.done({ edge: 1e4 }); } }); }
  const on = id => !!list[id] && E3.sceneOn(list[id].R);
  // 靜止的圖：畫好一次就停（走動畫面同時在畫的時候要排隊，所以等到真的畫了才算）
  function draw(cv, id){ const { q, R } = list[id]; let done = false; const go = () => { if (done) return; E3.scene({ cv, R, list: [], view: { x: q.x || 0, y: q.y || 0, w: q.w || 84, pitch: q.pitch || 62, fov: 17, up: 0 }, t: 0, dt: 0, o: {}, asp: 16 / 9, snap: true, over(){ done = true; } }); if (!done) requestAnimationFrame(go); }; go(); return true; }

  return { add, on, draw, TOPS, page, chat, sheet, phone, pen, scale, hand, ring, stamp, bar, write, form, rub, print, sticky, clip, clipboard, pencil, HAND, RED, INK, list };
})();
