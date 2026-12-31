/* =========================================================
   每一集的房間檔都會用到的小工具（第 10 集起從這裡拿，不用每一集再寫一次）
   const { room, ceil, C3, sheet, pinned, sticky, … } = NOTE3; const at = room("案件 id");
   - room(案件 id)(地點, 房間, build(k, 第幾天), 多的 key)：登記一個 3D 房間；第幾天、是不是監視器片段、哪一種樣子（set）已經算在 key 裡
   - got(證物 id)：這樣證物看過了沒有（房間的樣子會因此改變時，要寫進多的 key）
   - ceil 看不到燈具的天花板燈 · C3(軟膠, 紙雕, 其他, 漫畫) 每種畫風自己的顏色（漫畫風的灰色會偏紫，要米色、灰綠就另外給一個）· sheet 平放的紙 · pinned 釘在牆上的紙 · sticky 便條
   - setroom(案件 id)(名字, 寬, 高, 牆高, build(k), key)：只有監視器片段、真相重現才看得到的場景（遊戲裡走不進去），回傳的東西直接放進 CLIP3 的 room
   - rows 左邊對齊的幾行字 · scrib 看不清楚的幾行小字 · doormat 地墊 · woodsign 木頭招牌 · lightsign 會亮的招牌 · tag 證物牌 · handlamp 跟著主角走的手電筒光 · stairwell 後牆洞裡往樓下的樓梯
   - cut 透明底的圖 · cast 過場裡有沒有這個人 · TITLE 是不是分段的大圖 · actor(W) 另外加的人 · doing／opened 看它的時候打開 · pale 漫畫風的淺色側牆 · rig 會移動的一組 · frameway 門框 · around 三面的遠景 · Y1 桌面高度 · sitz 紙雕坐姿
   ========================================================= */
const NOTE3 = (() => {
  const { R, RR, T } = ART2D, F = FURN;
  const room = cid => (loc, id, build, more) => E3.room(`${cid}:${loc}:${id}`, { key: o => (o.phase || 0) + (o.clip ? "c" : "") + (o.set || "") + (more ? more(o) : ""), build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o); return k.done(build(k, o.phase || 0) || {}); } });
  const setroom = cid => (name, w, h, wall, build, key) => { const S3 = { id3: `${cid}:set:${name}`, w, h, wall, exits: [] }; E3.room(S3.id3, { key: key || (() => ""), build(st, o, RR3){ const k = new FORM.Kit(st, RR3, o); return k.done({ edge: 1e4, ...build(k) }); } }); return S3; };
  const got = id => typeof S !== "undefined" && !!S && !!S.ev && S.ev[id] !== undefined;
  const ceil = (k, x, z, q, c) => k.light(x, 60, z, { s: 0, k: q || 1, dz: 0, c });
  const C3 = (toy, paper, _, comic) => ({ toy: "=" + toy, paper: "=" + paper, _, ...(comic ? { comic: "=" + comic } : {}) });
  const sheet = (k, x, y, z, ry, w, d, draw, c) => k.at(x, y, z, ry, () => { k.use("plain"); k.box(0, 0, 0, w, .24, d, c || "#fffdf6", { r: .05, seg: 1 }); if (draw) k.pic(0, .27, 0, w - .4, d - .4, draw, { lay: 1 }); });
  const pinned = (k, x, y, w, h, draw, rz, z) => k.tilt(x, y, z || .5, 0, 0, rz || 0, () => { k.use("plain"); k.box(0, 0, 0, w, h, .4, "#fffdf6", { r: .1, seg: 1 }); k.pic(0, .5, .26, w - 1, h - 1, draw); k.ball(0, h - 1, .5, .7, .7, .5, k.c("#e0503f"), { a: 9, b: 7 }); });
  const sticky = (k, x, y, z, w, h, t, c, rz, ry) => k.tilt(x, y, z, ry || 0, 0, rz || 0, () => { k.use("plain"); k.box(0, 0, 0, w, h, .3, k.c(c || "#ffe98a"), { r: .1, seg: 1 }); k.pic(0, .2, .18, w - .4, h - .4, ART2D.memo(t, c || "#ffe98a"), { k: 18 }); });
  const rows = (g, L0, x, y, dy, u, c) => L0.forEach((t, i) => T(g, t, x, y + i * dy, u, Array.isArray(c) ? c[i] : c, { a: "left" }));
  const scrib = (g, x, y, w, n, dy, c) => { for (let i = 0; i < n; i++) R(g, x, y + i * dy, w * (1 - (i * 37 % 10) * .045), dy * .34, c || "#9aa4b8"); };
  const doormat = (k, x, z, w, d, c) => { k.use("rug"); k.box(x, 0, z, w, .7, d, k.c(c), { r: .3, seg: 1 }); k.box(x, .7, z, w - 3, .12, d - 3, k.c(c, .22), { r: .1, seg: 1 }); };
  const woodsign = (k, x, y, z, w, h, t, o = {}) => k.at(x, y, z, 0, () => { k.use("wood"); k.box(0, 0, .9, w, h, 1.8, k.c(o.c || "#6d4128"), { r: k.v(1.2, .5) }); if (o.edge !== 0) k.box(0, .9, 1.2, w - 2.4, h - 1.8, 1.4, k.c(o.c || "#6d4128", .12), { r: k.v(.8, .3) }); k.pic(0, 1.2, 1.96, w - 3, h - 2.4, (g, a, b) => { g.clearRect(0, 0, a, b); T(g, t, a / 2, b * .54, Math.min(b * .92, a * .96 / [...t].length), o.tc || "#f7e0a4", { b: 900 }); }, { cut: 1, k: 12 }); });
  const lightsign = (k, x, y, z, w, h, t, o = {}) => k.at(x, y, z, 0, () => { k.use("plain"); k.box(0, 0, .9, w, h, 1.8, k.c(o.frame || "#2f3446"), { r: k.v(1.1, .4) }); k.pic(0, .7, 1.86, w - 1.4, h - 1.4, (g, a, b) => { RR(g, 0, 0, a, b, b * .16, o.c || "#c8302a"); T(g, t, a / 2, b * .54, Math.min(b * .74, a * .92 / [...t].length), o.tc || "#ffffff", { b: 900 }); }, { lit: 1, k: 12 }); });
  const tag = (k, x, y, z, n, s) => k.at(x, y, z, 0, () => F.marker(k, { n }), s || .8);
  // 手電筒：走動畫面裡跟著主角走，照在他前面（一盞真的燈、地上一圈光、手上射出去的光柱）；過場、片段裡停在 at。r＝光圈多大、ahead＝照多遠、beam:0＝沒有光柱
  const handlamp = (k, o) => { const { at = [k.w / 2, k.d / 2], k: pow = .5, c = "#fff0cc", r = 34, ahead = 26, beam = 1, on = () => 1 } = o || {}; k.light(at[0], 26, at[1], { s: 0, k: pow, dz: 0, c, on }); const L = k.lamps[k.lamps.length - 1], rad = Math.PI / 180;
    const pool = k.part(0, 0, 0, () => k.pic(0, 0, 0, r * 2, r * 1.5, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.scale(1, h / w); const q = g.createRadialGradient(w / 2, w / 2, 1, w / 2, w / 2, w / 2); [[0, .46], [.45, .34], [.72, .14], [1, 0]].forEach(([u, a]) => q.addColorStop(u, `rgba(255,244,208,${a})`)); g.fillStyle = q; g.fillRect(0, 0, w, w); g.restore(); }, { lay: 1, cut: 1, air: 1, lit: 1, k: 2 })), B = beam ? k.beam({ from: [at[0], 22, at[1]], to: [at[0], 1, at[1] + 1], r0: 1, r1: r * .46, c, a: .4 }) : null; let p = null;
    k.tick((t, q) => { const u = !!on(q), m = q.me, a = m ? m.head * rad : 0; let y = 1; if (m){ const X = m.x + Math.sin(a) * ahead, Z = m.z + Math.cos(a) * ahead, far = !p || Math.hypot(p[0] - X, p[1] - Z) > 90; p = far ? [X, Z] : [p[0] + (X - p[0]) * .16, p[1] + (Z - p[1]) * .16]; } else p = null; const z = p ? Math.max(3, p[1]) : at[1], x = p ? p[0] : at[0]; if (p && p[1] < 3) y = Math.min(24, 1 + (3 - p[1]) * 1.1); L.x = x; L.z = z; L.y = 24 + y * .3; pool.position.set(x, .34, z); pool.visible = u; if (B){ B.a(u && m && !(typeof E3 !== "undefined" && E3.closer && E3.closer()) ? 1 : 0); if (m) B.set([m.x + Math.sin(a - .7) * 6.5, 21, m.z + Math.cos(a - .7) * 6.5], [x, y, z]); } }); };
  /* 往樓下的樓梯：開在後牆的洞裡（x0～x1），一階一階往下，看得到下面轉彎的平台。
     牆頂跟著鏡頭往後斜下去，平常才不會從前面那道牆的上面露出來；過場畫面的鏡頭低，再補上面那一截 */
  const stairwell = (k, x0, x1, { wall, step, riser, land, edge, rail, steel, n = 6, dz = 8, dy = 4.4 }) => { const w = x1 - x0, m = (x0 + x1) / 2, end = k.c(wall, -.12), flat = { r: 0, seg: 1 }, sides = f => [x0 - 1, x1 + 1].forEach((x, i) => f(x, k.c(wall, i ? -.05 : -.13)));
    k.use("floorB"); k.box(m, -1, -4, w, 1.4, 9, k.c(land), flat); for (let i = 0; i < n; i++){ const y = -(i + 1) * dy, z = -8 - (i + .5) * dz; k.box(m, y - 6, z, w, 6, dz, k.c(step), flat); k.box(m, y + .1, z + dz / 2 - .9, w, .3, 1.4, k.c(edge, -.2), flat); k.box(m, y - 2, z - dz / 2 + .2, w, 2.2, .4, k.c(riser), flat); }
    k.box(m, -n * dy - 7, -8 - n * dz - 10, w, 6, 22, k.c(land, -.06), flat);
    k.use("wall"); sides((x, q) => k.at(x, 0, 0, 90, () => k.plate(0, 0, -1, [[0, -40], [73, -40], [73, 4], [10, 45], [0, 45]], 2, q, { bev: 0 }))); k.box(m, -40, -74, w + 4, 44, 2, end, flat); k.tall(() => { k.use("wall"); sides((x, q) => k.box(x, 3, -40, 2, 47, 66, q, flat)); k.box(m, 3, -74, w + 4, 47, 2, end, flat); });
    k.use(steel ? "metal" : "wood"); k.rod([x1 - 2.6, 17, -6], [x1 - 2.6, 17 - n * dy, -8 - n * dz], 1.2, k.c(rail)); };
  /* ---------- 每一集檔案開頭都會用到的（第 27 集起從這裡拿） ---------- */
  const cut = f => (g, w, h) => { g.clearRect(0, 0, w, h); f(g, w, h); }, Y1 = 17.5, sitz = k => k.id === "paper" ? 7 : 0;      // 桌面多高；紙雕的人坐著要往前一點
  const cast = (o, id) => !o.walk && !o.clip && (o.cast || o.people || []).some(c => c.id === id);                             // 過場裡有沒有這個人
  const TITLE = o => !o.walk && !o.clip && !o.cast;                                                                            // 分段的大圖：不是走動、不是片段，也沒有人說話
  const actor = W => (id, x, y, more, pose) => { const L = W[id] || looksFor(id); return { id, L, x, y, dir: "down", face: 1, ...more, ...(pose ? CLIP3.pose(pose, L) : {}) }; };      // people 裡另外加的人（姿勢用片段的寫法）
  // 你正在看某一樣東西的時候慢慢打開；opened：看過以後就一直開著（id）
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const opened = (k, id, act, x, y, d) => { const f = doing(k, act, x, y, d); let v = got(id) ? 1 : 0, last = 0; return t => { const u = f(t); if (got(id)) v += (1 - v) * Math.min(1, Math.max(0, t - last) * 5); last = t; return Math.max(u, v); }; };
  // 漫畫風的左右牆在暗的那一面會變成一片深藍：換淺一點、暖一點的顏色
  const pale = (k, c, low, dado) => k.comic ? { side: { c: "=" + c, ...(dado ? { dado: { ...dado, c: "=" + low } } : {}) } } : {};
  // 隨狀態移動的一整組東西；get(o, t) 回 null＝不見了，不然是 { x, y, z, ry, rx, rz }
  const rig = (k, f, get) => { const D = Math.PI / 180, g = k.part(0, 0, 0, f); k.tick((t, o) => { const a = get(o, t); g.visible = !!a; if (a){ g.position.set(a.x || 0, a.y || 0, a.z || 0); g.rotation.set((a.rx || 0) * D, (a.ry || 0) * D, (a.rz || 0) * D, "YXZ"); } }); return g; };
  // 開著的通道、樓梯口的門框
  const frameway = (k, x0, x1, H, c) => { k.use("wood"); [x0, x1].forEach((x, i) => k.box(x + (i ? .8 : -.8), 0, .5, 3, H + 2, 3, c, { r: k.v(1, .5) })); k.box((x0 + x1) / 2, H - .4, .6, x1 - x0 + 4.6, 3, 3.2, c, { r: k.v(1, .5) }); };
  // 片段的鏡頭會左右看的時候：後面、左邊、右邊都要有遠景（地平線約在眼睛的高度）
  const around = (k, kind, land, x = 200, y = -70, h = 480) => { const p = SKY3.far(kind, land); k.pic(x, y, -420, 1900, h, p, { far: true, k: 1 }); k.pic(x - 800, y, 100, 1500, h, p, { far: true, ry: 90, k: 1 }); k.pic(x + 800, y, 100, 1500, h, p, { far: true, ry: -90, k: 1 }); };
  return { room, setroom, got, ceil, C3, sheet, pinned, sticky, rows, scrib, doormat, woodsign, lightsign, tag, handlamp, stairwell, cut, Y1, sitz, cast, TITLE, actor, doing, opened, pale, rig, frameway, around };
})();
