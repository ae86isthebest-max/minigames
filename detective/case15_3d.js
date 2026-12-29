/* =========================================================
   第 15 集（3D 版）——還沒做完，只有五樓走廊
   - 只換畫面：房間、出口、證物、站位都照 case15_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 走廊本身在 style3d/base3.js 的 CG3.hall5（第 12 集收工之後也在這裡）；這裡只放這一集桌上的東西
   ========================================================= */
(() => {
  const EP15 = typeof CASES !== "undefined" && CASES.find(c => c.id === "safehouse");
  if (!EP15 || !EP15.world || !EP15.world.safehouse || !EP15.world.safehouse.top || typeof E3 === "undefined") return;
  const { R, T } = ART2D, F = FURN, { rows } = NOTE3, room = NOTE3.room("safehouse");

  // 看守桌：值勤簿、沒動過的便當、螢幕朝下推到最邊邊的手機
  room("safehouse", "hall5", (k, ph) => ({ ...CG3.hall5(k, { night: ph === 0, tape: ph === 0, to: { flat: "living", lift: "lobby5" }, desk(q){
    q.at(-9, 0, .4, 0, () => F.ledger(q, { w: 17, d: 11, c: "#2f5a86", l: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); T(g, "看守登記", w / 2, h * .1, h * .11, "#3a4a5a", { b: 900 }); rows(g, ["20:00", "20:30", "21:00", "21:30", "22:20", "22:30"], w * .1, h * .24, h * .13, h * .1, "#3a4a5a"); }, r: (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); rows(g, ["23:30", "00:30"], w * .1, h * .24, h * .13, h * .1, "#3a4a5a"); } })); q.mark("doc_guardlog", -9, 1.4, 1);
    q.at(7, 0, -1, 4, () => { q.use("plain"); q.box(0, 0, 0, 9.4, 3, 7, "#fffaf0", { r: .8 }); q.box(0, 2.6, 0, 9.8, .8, 7.4, q.c("#e8b04a"), { r: .4 }); });
    q.at(16.4, 0, 1.4, 12, () => { q.use("plain"); q.box(0, 0, 0, 4.6, .9, 8.4, "#2b3040", { r: .8 }); q.ball(-1.2, .9, -2.8, .6, .2, .6, "#8a97a6", { a: 10, b: 6 }); }); q.mark("o15_lingame", 16.4, 1, 2);
  }, lunch(q){ q.use("plain"); q.box(0, 0, 0, 10, 3.4, 7.4, "#fffaf0", { r: .8 }); q.box(0, 3, 0, 10.4, .8, 7.8, q.c("#e8b04a"), { r: .4 }); q.box(0, 3.7, 0, 1.4, .3, 8, "#d8483e", { r: .1, seg: 1 }); } }), view: 262, stand: { cctv_hall5: [224, 84] } }));
})();
