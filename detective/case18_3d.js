/* =========================================================
   第 18 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case18_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 喜宴、花店、當舖、便利商店的東西在 style3d/feast3.js
   ========================================================= */
(() => {
  const EP18 = typeof CASES !== "undefined" && CASES.find(c => c.id === "wedding");
  if (!EP18 || !EP18.world || !EP18.world.venue || !EP18.world.venue.top || typeof E3 === "undefined") return;
  const lookOf = id => EP18.suspects.find(q => q.id === id).look, W = EP18.looks;

  /* ---------- 人物：新娘白紗、頭紗；新郎白西裝，胸前一朵白玫瑰；收禮台的長輩別紅花；服務生背心領結；夥伴穿正式一點（顏色照舊） ---------- */
  const GOLD = "=#f0b43a", RED = ["=#e23a56", GOLD];
  lookOf("yaqi").d3 = { gown: 1, veil: "=#ffffff", sleeve: "=" + LOOK3.skin("#f4d8c0") }; W.yaqiC = { ...lookOf("yaqi") };
  W.groomC.d3 = { cut: "suit", corsage: ["=#ffffff", GOLD] };
  [lookOf("zhiwei"), W.zwC].forEach(q => { q.d3 = { corsage: RED }; }); lookOf("zhiwei").d3.cuff = "=#e0352c";
  [lookOf("guoming"), lookOf("shufen"), W.gmC, W.sfC].forEach(q => { q.d3 = { corsage: RED }; });
  W.staffC.d3 = { coat: null, vest: "=#a8283c", vestTrim: GOLD, bow: "=#23262f" };
  [lookOf("cook"), W.cookC].forEach(q => { q.hat3 = "chef"; q.d3 = { collar: "=#d8453a" }; });
  ["wu", "xu", "kui"].forEach(id => { lookOf(id).gala = 1; });
})();
