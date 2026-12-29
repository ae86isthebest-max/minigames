/* =========================================================
   第 19 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case19_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 暗房、智慧家庭、公司大廳的東西在 style3d/home3.js
   ========================================================= */
(() => {
  const EP19 = typeof CASES !== "undefined" && CASES.find(c => c.id === "smarthome");
  if (!EP19 || !EP19.world || !EP19.world.ge || !EP19.world.ge.top || typeof E3 === "undefined") return;
  const { sh, mix } = K, { R, RR, T, O, L, P, V: grad, bust } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, pinned, sticky, rows, scrib, got, tag } = NOTE3, room = NOTE3.room("smarthome");
  const T19 = TOPEP("smarthome"), has = id => T19.has(id);
  const lookOf = id => EP19.suspects.find(q => q.id === id).look, W = EP19.looks;

  /* ---------- 人物：女婿深藍色的短外套（片段裡有一件連帽雨衣）；警衛穿制服；許振業的外套就是椅背上那一件 ---------- */
  const NAVY = "=#33436e", SLICK = "=#24366e", COAT19 = "=#64755f";
  [lookOf("lifan"), W.lfC].forEach(q => { q.d3 = { cut: "open", coat: NAVY }; });
  lookOf("guard").d3 = { uniform: 1, top: "=#465d8c", bottom: "=#2b3450" }; lookOf("guard").capColor = "=#2f4168";
  lookOf("xuzy").d3 = { top: "=#85776a" }; W.xzC.d3 = { top: "=#85776a", coat: COAT19, cut: "zip" };
  [W.rcBack, W.rcMan].forEach(q => { q.d3 = { mask: null, cut: "rain", coat: SLICK, hood: SLICK, top: SLICK, bottom: "=#2a3042", shoes: "=#20222a" }; }); W.rcMan.d3.shade = 1;
})();
