/* =========================================================
   每一集的房間檔都會用到的小工具（第 10 集起從這裡拿，不用每一集再寫一次）
   const { room, ceil, C3, sheet, pinned, sticky, … } = NOTE3; const at = room("案件 id");
   - room(案件 id)(地點, 房間, build(k, 第幾天), 多的 key)：登記一個 3D 房間；第幾天、是不是監視器片段、哪一種樣子（set）已經算在 key 裡
   - got(證物 id)：這樣證物看過了沒有（房間的樣子會因此改變時，要寫進多的 key）
   - ceil 看不到燈具的天花板燈 · C3(軟膠, 紙雕, 其他, 漫畫) 每種畫風自己的顏色（漫畫風的灰色會偏紫，要米色、灰綠就另外給一個）· sheet 平放的紙 · pinned 釘在牆上的紙 · sticky 便條
   - setroom(案件 id)(名字, 寬, 高, 牆高, build(k), key)：只有監視器片段、真相重現才看得到的場景（遊戲裡走不進去），回傳的東西直接放進 CLIP3 的 room
   - rows 左邊對齊的幾行字 · scrib 看不清楚的幾行小字 · doormat 地墊 · woodsign 木頭招牌 · lightsign 會亮的招牌 · tag 證物牌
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
  return { room, setroom, got, ceil, C3, sheet, pinned, sticky, rows, scrib, doormat, woodsign, lightsign, tag };
})();
