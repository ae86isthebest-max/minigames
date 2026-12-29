/* =========================================================
   第 19 集（3D 版）
   - 只換畫面：房間、出口、證物、站位都照 case19_top.js（舊座標 x、y → 3D 的 X＝x、Z＝y − 牆高）
   - 暗房、智慧家庭、公司大廳的東西在 style3d/home3.js
   ========================================================= */
(() => {
  const EP19 = typeof CASES !== "undefined" && CASES.find(c => c.id === "smarthome");
  if (!EP19 || !EP19.world || !EP19.world.ge || !EP19.world.ge.top || typeof E3 === "undefined") return;
  const { sh } = K, { R, RR, T, O, L, P, V: grad, bust } = ART2D, LINES = ART2D.lines, F = FURN, S2 = [-1, 1], D = Math.PI / 180;
  const { ceil, C3, sheet, sticky, rows, scrib, got, tag } = NOTE3, room = NOTE3.room("smarthome");
  const T19 = TOPEP("smarthome"), has = id => T19.has(id);
  const lookOf = id => EP19.suspects.find(q => q.id === id).look, W = EP19.looks;

  /* ---------- 人物：女婿深藍色的短外套（片段裡有一件連帽雨衣）；警衛穿制服；許振業的外套就是椅背上那一件 ---------- */
  const NAVY = "=#33436e", SLICK = "=#24366e", COAT19 = "=#64755f";
  [lookOf("lifan"), W.lfC].forEach(q => { q.d3 = { cut: "open", coat: NAVY }; });
  lookOf("guard").d3 = { uniform: 1, top: "=#465d8c", bottom: "=#2b3450" }; lookOf("guard").capColor = "=#2f4168";
  lookOf("xuzy").d3 = { top: "=#85776a" }; W.xzC.d3 = { top: "=#85776a", coat: COAT19, cut: "zip" };
  [W.rcBack, W.rcMan].forEach(q => { q.d3 = { mask: null, cut: "rain", coat: SLICK, hood: SLICK, top: SLICK, bottom: "=#2a3042", shoes: "=#20222a" }; }); W.rcMan.d3.shade = 1;

  /* ---------- 小工具 ---------- */
  const cut = f => (g, w, h) => { g.clearRect(0, 0, w, h); f(g, w, h); };
  const show = (g, f) => k => k.tick((t, o) => { g.visible = !!f(o); });
  // 你正在看某一樣東西：抽屜、車門慢慢打開；看過以後就一直開著（id）
  const doing = (k, act, x, y, d) => { let v = 0, last = 0; return t => { v += ((k.using(act, x, y, d) ? 1 : 0) - v) * Math.min(1, Math.max(0, t - last) * 8); last = t; return v; }; };
  const opened = (k, id, act, x, y, d) => { const f = doing(k, act, x, y, d); let v = got(id) ? 1 : 0, last = 0; return t => { const u = f(t); if (got(id)) v += (1 - v) * Math.min(1, Math.max(0, t - last) * 5); last = t; return Math.max(u, v); }; };

  /* ================= 福安街 12 巷：樓梯間、客廳、浴室、暗房 ================= */
  const PLASTER = C3("#efe5cc", "#ece2ce", "#ddd0b2", "#f2e0b4"), MOSS = C3("#8fb898", "#95b99c", "#75a07f", "#a9cc92"), TERR = C3("#cdd0c4", "#ccd0c6", "#b4b8ab", "#ddd2b6"), STEP = C3("#c3c7ba", "#c4c8be", "#a7ac9f", "#d6caaa"), RISE = C3("#a2a89c", "#a6aba0", "#868c80", "#b8a988"), RUST = C3("#a08a72", "#a38f79", "#86705a"), GATE = C3("#3f8f7a", "#4d8d7c", "#2f7a68");
  const HALL = ph => ph ? SKY3.inside("cloudy") : { night: () => true, nightL: { key: "#ffe6bc", k: .76, sky: "#f3e6d0", land: "#8c8270", h: .78, env: .55 } };
  // 乾掉的水漬：一圈一圈，邊緣一層灰。q＝一單位幾點
  const dry = (g, x, y, r, q) => { g.fillStyle = "rgba(92,88,74,.2)"; g.beginPath(); g.ellipse(x * q, y * q, r * q, r * q * .84, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(74,70,58,.62)"; g.lineWidth = q * .34; g.beginPath(); g.ellipse(x * q, y * q, r * q, r * q * .84, r, 0, 7); g.stroke(); };
  const DRIPS = (seed, n, u) => cut((g, w, h) => { const q = h / u, Q = K.rng(seed), W0 = w / q; for (let i = 0; i < n; i++) dry(g, W0 * (.12 + .76 * (i + Q()) / n), u * (.3 + Q() * .4), .8 + Q() * .9, q); });
  const TRAIL = cut((g, w, h) => { const q = w / 186, Q = K.rng(12); for (let i = 0; i < 34; i++){ const u = (i + Q() * .8) / 34, x = 3 + u * 178, z = 33 - 26 * u * u + Math.sin(u * 7) * 3 + (Q() - .5) * 5; dry(g, x, z, .7 + Q() * 1.1, q); } });
  const POSTER = (g, w, h) => { R(g, 0, 0, w, h, "#fffaf0"); R(g, 0, 0, w, h * .1, "#3f78c8"); T(g, "都更", w * .5, h * .24, h * .2, "#2f5aa0", { b: 900 }); T(g, "說明會", w * .5, h * .42, h * .14, "#2f5aa0", { b: 900 }); [[.12, .3], [.38, .42], [.66, .24]].forEach(([x, u], i) => { R(g, w * x, h * (.86 - u), w * .22, h * u, ["#9fc0e8", "#5f92d0", "#bcd4ee"][i]); }); R(g, 0, h * .86, w, h * .14, "#3f78c8"); T(g, "12 月 6 日", w * .5, h * .935, h * .1, "#ffffff", { b: 900 }); L(g, [[w * .2, h * .13], [w * .8, h * .35]], "#d8342c", w * .045); L(g, [[w * .8, h * .12], [w * .22, h * .36]], "#d8342c", w * .045); };
  const LAMPNOTE = (g, w, h) => { R(g, 0, 0, w, h, "#fff0a8"); ["樓梯燈已修好，", "請勿再", "拍打開關。"].forEach((t, i) => T(g, t, w * (i ? .5 : .53), h * (.24 + i * .27), h * .165, i === 2 ? "#c8342c" : "#3a4256", { b: 900 })); };
  const WEB = cut((g, w, h) => { const c = "rgba(236,240,246,.85)"; for (let i = 0; i < 5; i++){ const a = i * 22 * D; L(g, [[0, 0], [Math.cos(a) * w, Math.sin(a) * h]], c, w * .025); } for (let r = 1; r < 4; r++) L(g, [0, 1, 2, 3, 4].map(i => { const a = i * 22 * D, u = r * .28; return [Math.cos(a) * w * u, Math.sin(a) * h * u]; }), c, w * .025); });
  const METERS = k => { k.use("metal"); k.box(0, 0, .8, 27, 27, 1.6, "=#9fa8a4", { r: .5 }); [[-6.6, 14.4], [6.6, 14.4], [-6.6, 1.6], [6.6, 1.6]].forEach(([x, y], i) => { k.box(x, y, 2.6, 10, 11, 2.6, "=#7f8a8c", { r: .8 }); k.pic(x, y + 1.6, 4, 8, 8, cut((g, w, h) => { O(g, w / 2, h / 2, w * .48, "#e8f0ee"); O(g, w / 2, h / 2, w * .4, "#fffef6"); R(g, w * .28, h * .28, w * .44, h * .16, "#2f3a44"); L(g, [[w * .5, h * .7], [w * (.36 + i * .08), h * .54]], "#d8342c", w * .05); }), { cut: 1, k: 18 }); }); k.use("plain"); [-9, 9].forEach(x => k.rod([x, 27, 1.4], [x, 37, 1.4], .9, "=#8a9492")); };

  // 片段裡：set "cam"＝監視器從大門上面往裡面拍、"cut"＝真相重現；o.wet＝外面正在下雨
  room("ge", "stairs", (k, ph) => {
    const S = k.o.set, LIVE = S === "cam", V = LIVE || S === "cut", day = !V && ph === 1, X0 = 184, X1 = 236;
    k.room({ h: 60, wall: { c: PLASTER, base: sh(k.c(MOSS), -.3), dado: { h: 22, c: MOSS, kind: "paint", rail: sh(k.c(MOSS), -.2) } }, floor: { kind: "terrazzo", c: TERR }, holes: [[X0 - 2, X1 + 2, 0, 57]], ways: [{ side: "L", at: [16, 60], H: 50, kind: "hole" }], lip: V ? 0 : sh(k.c(MOSS), -.3) });
    // 往樓上的磨石子樓梯
    k.stairsUp({ x0: X0 + .6, x1: X1 - .6, z1: -1, n: 6, h: 36, dz: 5, c: STEP, riser: RISE, rail: 0 }); k.use("wall"); [X0 - 1, X1 + 1].forEach((x, i) => [[-5, 55, 8], [-14, 48, 10], [-24, 40, 10]].forEach(([z, h, d]) => { k.box(x, 0, z, 2, 22, d, k.c(MOSS, i ? -.04 : -.12), { r: 0, seg: 1 }); k.box(x, 22, z, 2, h - 22, d, k.c(PLASTER, i ? -.04 : -.12), { r: 0, seg: 1 }); })); k.box((X0 + X1) / 2, 0, -31, X1 - X0 + 4, 38, 3, k.c(PLASTER, -.16), { r: 0, seg: 1 });
    k.tall(() => { k.use("wall"); [X0 - 1, X1 + 1].forEach(x => k.box(x, 0, -16, 2, 78, 30, k.c(PLASTER, -.08), { r: 0, seg: 1 })); k.box((X0 + X1) / 2, 0, -31.4, X1 - X0 + 4, 78, 3, k.c(PLASTER, -.16), { r: 0, seg: 1 }); });
    k.use("paint"); const rail = sh(k.c(GATE), -.1); k.rod([X0 + 3, 17, 2], [X0 + 3, 49, -25], 1.2, "woodD"); [[2, 0], [-4, 6], [-9, 12], [-14, 18], [-19, 24], [-24, 30]].forEach(([z, y]) => k.rod([X0 + 3, y, z], [X0 + 3, y + 17 + (z === 2 ? 0 : 1), z], .5, rail)); k.ball(X0 + 3, 19, 2, 1.9, 1.9, 1.9, "woodD", { a: 16, b: 12 });
    if (!V){ for (let i = 0; i < 6; i++) k.pic(212, (i + 1) * 6 + .14, -3.6 - i * 5, 42, 4.6, DRIPS(31 + i, 7 - (i >> 1), 4.6), { lay: 1, cut: 1, k: 18 }); k.pic(107, .14, 22, 186, 40, TRAIL, { lay: 1, cut: 1, k: 8 }); } k.mark("o19_steps", 206, 9, 2);
    // 老鐵門：要用鑰匙開；門上面的監視器（鏡頭邊有一點蜘蛛網）、一條線接到牆上的小鐵箱
    k.zone("L", () => {
      k.doorway(-60, -16, 50, { kind: "none", frame: sh(k.c(GATE), -.2), beyond: day ? "#b9c4cc" : "#28335c", deep: 30, view: SKY3.win(day ? "cloudy" : k.o.wet ? "rain" : "night", "street") });
      k.doors.push({ to: "gate19", g: k.part(-59.4, 0, -3, () => k.at(21.6, 0, 0, 0, () => F.gateleaf(k, { w: 42.6, h: 49.4, c: GATE }))), open: 84 });
      if (!LIVE){ k.at(-38, 52, 0, 0, () => F.cam(k, { turn: -16 })); k.pic(-48, 50.6, 1, 9, 8, WEB, { cut: 1, k: 18 }); }
      k.use("metal"); k.box(-8.6, 25, 2, 11.4, 15, 4, "=#8f9a9e", { r: .8 }); k.box(-8.6, 26, 4, 9.4, 13, .6, "=#a4afb2", { r: .4, seg: 1 }); k.turn(-5.4, 32, 4.4, [[0, 0], [.9, 0], [.9, .5], [0, .6]], "gold", { rx: 90, seg: 14, mat: "gold" }); k.pic(-9.6, 33, 4.4, 6.4, 4.4, (g, w, h) => { R(g, 0, 0, w, h, "#ffe07a"); T(g, "錄影中", w / 2, h * .54, h * .5, "#2f3646", { b: 900 }); }, { k: 26 }); k.ball(-12.4, 28, 4.5, .55, .55, .3, "#ff5a4a", { a: 8, b: 6, mat: "glow" }); k.use("thin"); k.tube([[-8.6, 40, 1], [-8.6, 54, .8], [-22, 56, .8], [-36, 55, 1.4]], .4, "=#4a5058");
    });
    k.mark("d19_gate", 5, 25, 34); k.mark("d19_cam", 7, 54, 38); k.mark("cctv19_door", 6, 34, 9);
    // 被拍裂的開關、生鏽的信箱（四樓那一格塞滿傳單）、電錶、公告欄
    k.at(20, 25, 0, 0, () => F.tapeswitch(k, {})); k.mark("d19_light", 20, 33, 3); k.put("mailboxes", 60, 0, { y: 21, cols: 4, rows: 2, u: 14.4, v: 15, c: RUST, full: [[7, "#f4ead6"]], tag: n => n % 4 + 1 + "F" }); k.use("paper"); [[-3.4, 30, "#f7efdc"], [-1.4, 22, "#ffd9a0"], [.6, 36, "#f7efdc"], [2.6, 26, "#cfe0f4"]].forEach(([x, a, c], i) => k.tilt(81.8 + x, 31.6 + i * .2, 5, 0, a, (i - 1.5) * 5, () => k.box(0, 0, 0, 5.4, 5.6, .5, k.c(c), { r: 0, seg: 1 }))); k.mark("o19_mail", 86, 30, 9);
    k.at(123, 22, 0, 0, () => F.board(k, { w: 46, h: 30, kind: "cork", papers: [[3.4, 3, 18, 24, POSTER], [24.6, 4, 17.6, 14, LAMPNOTE]] })); k.mark("d19_notice", 112, 38, 2); k.at(163, 21, 0, 0, () => METERS(k));
    // 門口的雨傘桶、靠牆的掃把、鄰居的腳踏車
    k.put("citybike", 212, 66, { c: "#3f9a62" }); k.put("extinguisher", 99, 5); k.put("broom", 250, 5, {});
    ceil(k, 62, 40, day ? .5 : 1, "#ffdca4"); ceil(k, 190, 30, day ? .4 : .9, "#ffdca4");
    return { ...HALL(day ? 1 : 0), view: 250, stand: { d19_light: [40, 73], d19_notice: [154, 74], o19_steps: [168, 90], cctv19_door: [28, 70] }, tags: { living: [210, 56, 2] } };
  }, o => o.wet ? "w" : "");

  /* ---------- 四樓客廳：對著月亮的相機、一直開著的電視、電視旁邊的白色音箱、還沒收的酒菜 ---------- */
  const OAKW = C3("#b9814f", "#b98757", "#8f5f38"), WALNUT = C3("#7a4b30", "#7e523a", "#5c3622"), IVORY = C3("#f6ecd6", "#f3ead8", "#e8dcc0", "#fbe9bf"), SOFAG = C3("#5f9a62", "#66996a", "#44784a");
  const HOME = ph => SKY3.lit(ph ? "cloudy" : "night", "warm");
  const NEWS = (g, w, h) => { grad(g, 0, 0, w, h, [[0, "#3f7fd0"], [1, "#8fc4ee"]]); P(g, [[w * .62, h * .08], [w * .74, h * .12], [w * .72, h * .4], [w * .66, h * .7], [w * .6, h * .5], [w * .56, h * .26]], "#7ad08a"); [[.55, .2], [.63, .12]].forEach(([x, y]) => { [0, .05, .1].forEach((a, i) => O(g, w * (x + a), h * (y + (i % 2) * -.03), h * .07, "#eef4fa")); for (let i = 0; i < 4; i++) L(g, [[w * (x + i * .035), h * (y + .1)], [w * (x + i * .035 - .012), h * (y + .19)]], "#cfe6ff", h * .022); }); bust(g, w * .2, h * .72, h * .2, { skin: "#f6d2b0", hair: "#3a2a26", hs: "bob", top: "#f07a6a" }); R(g, 0, h * .74, w, h * .26, "#1f3f80"); R(g, 0, h * .74, w, h * .03, "#ffcf4a"); T(g, "明天　北部有雨", w * .5, h * .88, h * .15, "#ffffff", { b: 900 }); };
  // 十一月的月曆：27 日鉛筆寫的「阿業」、下個月 1 日用紅筆圈起來
  const NOV = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); R(g, 0, 0, w, h * .2, "#d8443c"); T(g, "11 月", w / 2, h * .1, h * .14, "#ffffff", { b: 900 }); for (let i = 0; i < 35; i++){ const n = i + 1, x = w * (.1 + (i % 7) * .134), y = h * (.29 + Math.floor(i / 7) * .148); T(g, String(n > 30 ? n - 30 : n), x, y, h * .068, n > 30 ? "#b4bac6" : i % 7 === 0 ? "#d8443c" : "#3a4256", { b: 800 }); if (n === 27) T(g, "阿業", x, y + h * .066, h * .062, "#7a8090", { b: 700 }); if (n === 31){ g.strokeStyle = "#e0302a"; g.lineWidth = w * .02; g.beginPath(); g.ellipse(x, y + h * .025, w * .085, h * .072, 0, 0, 7); g.stroke(); T(g, "美君", x + w * .02, y + h * .054, h * .046, "#e0302a", { b: 900 }); T(g, "回診", x + w * .02, y + h * .1, h * .046, "#e0302a", { b: 900 }); } } };
  // 相框裡一張一張輪播：戴著紙帽子的壽星、蛋糕、全家
  const DAD = { skin: "#eec29a", hair: "#d8d4ce", hs: "short", top: "#8a94a4" }, KIDS = [{ skin: "#f4d0ae", hair: "#3a2a26", hs: "long", top: "#e88aa0" }, DAD, { skin: "#eec29a", hair: "#2a2226", hs: "short", top: "#4a68a8" }];
  const paperhat = (g, x, y, u) => { P(g, [[x - u * .62, y], [x + u * .62, y], [x, y - u * 1.5]], "#ffd23a"); P(g, [[x - u * .4, y - u * .5], [x + u * .4, y - u * .5], [x + u * .2, y - u], [x - u * .2, y - u]], "#f0647a"); O(g, x, y - u * 1.5, u * .2, "#ffffff"); }, warm = (g, w, h) => grad(g, 0, 0, w, h, [[0, "#ffe2a8"], [1, "#f6b87a"]]);
  const BDAY = [(g, w, h) => { warm(g, w, h); bust(g, w * .5, h * .66, h * .34, DAD); paperhat(g, w * .5, h * .34, h * .22); }, (g, w, h) => { warm(g, w, h); RR(g, w * .22, h * .52, w * .56, h * .34, h * .05, "#ffffff"); RR(g, w * .22, h * .5, w * .56, h * .12, h * .05, "#f6a8bc"); T(g, "68", w * .5, h * .33, h * .3, "#e0463c", { b: 900 }); [.3, .5, .7].forEach(x => O(g, w * x, h * .5, h * .04, "#e0302a")); }, (g, w, h) => { warm(g, w, h); KIDS.forEach((q, i) => bust(g, w * (.2 + i * .3), h * .72, h * .24, q)); paperhat(g, w * .5, h * .5, h * .15); T(g, "11 / 2", w * .8, h * .12, h * .12, "#8a4a2a", { b: 900 }); }];
  const LUBILL = (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); T(g, "阿城滷味", w / 2, h * .2, h * .17, "#2f3646", { b: 900 }); T(g, "11/27", w / 2, h * .46, h * .2, "#2f3646", { b: 800 }); T(g, "18:41", w / 2, h * .7, h * .24, "#c8342c", { b: 900 }); scrib(g, w * .16, h * .88, w * .68, 1, 0); };
  const BWPIC = i => (g, w, h) => { grad(g, 0, 0, w, h, [[0, "#c9ccd2"], [1, "#8a8e98"]]); if (i){ ART2D.hill(g, w, h * .6, h, h * .12, w / 4, 1, "#5f646e"); O(g, w * .7, h * .28, h * .12, "#f4f4ee"); } else { R(g, w * .1, h * .3, w * .26, h * .7, "#5a5f68"); R(g, w * .64, h * .18, w * .26, h * .82, "#484c56"); L(g, [[w * .36, h * .5], [w * .64, h * .42]], "#e8e8e4", h * .03); L(g, [[w * .5, h * .46], [w * .5, h * .8]], "#33363e", h * .05); } };
  // 真相重現的時候：o.lamp 客廳的燈、o.tv 電視、o.ac 冷氣、o.say 音箱正在說話；平常都開著
  const AIRON = (o, id) => o.set ? !!o[id] : true;
  room("ge", "living", (k, ph) => {
    const V = k.o.set === "cut", day = !V && ph === 1;
    k.room({ h: 60, wall: { c: IVORY, base: WALNUT, crown: OAKW }, floor: { kind: "plank", c: OAKW }, win: [{ x: 37, y: 17, w: 46, h: 36, view: SKY3.win(day ? "cloudy" : k.o.wet ? "rain" : "night", "street"), frame: WALNUT, nx: 2 }], doors: { bath: { kind: "panel", c: C3("#f4f2ea", "#f2f0ea", "#e4e2d8", "#fff4dc"), frame: OAKW, beyond: "#cfe6ea", H: 46 }, study: { kind: "panel", c: WALNUT, frame: OAKW, beyond: "#b8322a", H: 46 } }, lip: V ? 0 : WALNUT });
    // 靠門口的一小塊磁磚、踩腳墊、鞋子
    k.use("tile"); k.box(60, 0, 82.4, 62, .5, 15, C3("#d8dccc", "#d6daca", "#c0c4b2", "#e6dcba"), { r: .1, seg: 1 }); [-20, -4, 12, 28].forEach(x => k.box(52 + x, .52, 82.4, .5, .06, 15, "=#a8ac9c", { r: 0, seg: 1 })); k.put("shoerack", 13, 74, { ry: 90, w: 26, d: 11, h: 13 });
    // 窗邊架著長鏡頭的相機，對著天空
    k.put("tripod", 36, 11, { h: 36, turn: 206 }); k.mark("o19_window", 26, 38, 4);
    // 冷氣、放遙控器的小架子、電視櫃、電視、相框、音箱
    k.at(97, 45, 0, 0, () => { F.acIn(k, { w: 40 }); k.pic(13.4, 3.6, 8.3, 7.4, 4.4, cut((g, w, h) => T(g, "26°", w / 2, h * .54, h * .94, "#3fc86a", { b: 900 })), { cut: 1, lit: 1, k: 24 }); }); k.mark("d19_ac", 90, 47, 10); [0, 1, 2].forEach(i => { const g = k.part(0, 0, 0, () => { k.use("noline"); k.tube([[84 + i * 13, 44, 9], [83 + i * 13, 40.6, 11.4], [84 + i * 13, 37.4, 12.6]], .42, "#cfeeff", { mat: "glow" }); }, { cast: false }); k.tick((t, o) => { g.visible = AIRON(o, "ac") && (t * 1.5 + .5 + i * .33) % 1 < .62; }); });
    k.use("wood"); k.box(80, 34.6, 3, 15, 1.4, 6, OAKW, { r: .4 }); k.at(80, 36, 3.4, 70, () => F.acremote(k, {}));
    k.at(120, 0, 8.4, 0, () => F.cabinet(k, { w: 96, d: 15, h: 16, c: WALNUT, rows: [[1, 4, "d"]] })); k.at(113, 16, 8, 0, () => { F.tv(k, { w: 40, h: 25 }); const g = k.part(0, 0, 0, () => k.pic(0, 5, k.v(2, 1.3) + .16, 36.4, 21.4, NEWS, { lit: 1, k: 14 }), { cast: false }); k.tick((t, o) => { g.visible = AIRON(o, "tv"); }); }); k.mark("d19_tv", 126, 37, 10);
    k.at(85, 16, 8.6, 10, () => F.digiframe(k, { list: BDAY })); k.mark("o19_frame", 84, 24, 10); k.at(142.4, 16, 9, 0, () => F.smartspeaker(k, { on: (t, o) => !!o.say })); k.mark("o19_speaker", 143, 24, 11); k.at(158, 16, 7.4, -8, () => F.photo(k, { w: 11, h: 12, draw: (g, w, h) => { warm(g, w, h); bust(g, w * .5, h * .74, h * .3, KIDS[0]); } }));
    // 牆上的白盒子、月曆、兩張自己拍的黑白照片
    k.at(184, 27, 0, 0, () => F.homehub(k, {})); k.mark("doc19_sched", 184, 34, 3); k.at(219, 14.6, 0, 0, () => F.calendar(k, { w: 25, h: 33, draw: NOV })); k.mark("d19_calendar", 222, 26, 2); [[152, 35, 15, 12, 0], [168, 39, 12, 14, 1]].forEach(([x, y, w, h, i]) => k.at(x, y, 0, 0, () => { k.use("plain"); k.box(0, 0, .6, w, h, 1.2, "=#33363e", { r: .3, seg: 1 }); k.box(0, .9, 1, w - 1.8, h - 1.8, .5, "=#fbfaf4", { r: 0, seg: 1 }); k.pic(0, 2.2, 1.32, w - 4.6, h - 4.4, BWPIC(i), { k: 16 }); }));
    // 茶几上還沒收的酒菜、美君的手機
    k.put("rug", 160, 53, { w: 164, d: 60, c: C3("#d88a5a", "#d49064", "#b8683c"), c2: "#f2dcb0" }); k.put("table", 122, 44, { w: 60, d: 22, h: 13, c: WALNUT, shelf: 1 }); k.at(98, 13, 41, 0, () => F.kaoliang(k, { fill: .22 })); k.at(105.6, 13, 48.6, 0, () => F.nipcup(k, {})); k.at(111.4, 13, 46, 0, () => F.nipcup(k, { fill: 1 })); k.at(126, 13, 44, -4, () => F.lubox(k, { bill: LUBILL })); k.at(109, 13, 38, 0, () => F.peanutbag(k, { a: 14 })); k.at(97.4, 13, 50, 0, () => F.ashtray(k, { c: "#a8c4d8" })); k.mark("o19_table", 97, 26, 44);
    if (!V){ k.at(145.4, 13, 47, 12, () => F.mobile(k, { c: "#e08a9a", on: "#bfe0ff" })); } k.mark("doc19_voice", 146, 15, 48);
    // 扶手磨得發亮的老沙發、女兒小時候做的靠枕
    k.at(217, 0, 52, 0, () => { F.sofa(k, { w: 82, n: 3, c: SOFAG }); S2.forEach(s => k.pad(s * 38.4, k.v(16.4, 15.6), 4, 5.2, .7, 17, k.c(SOFAG, .3), { e1: .4, e2: .4 })); }); k.at(241, 12.4, 53, -8, () => F.stitchpillow(k, {})); k.mark("d19_sofa", 243, 22, 60);
    k.put("plant", 277, 76, { kind: "leaf", pot: "#c9785a", size: .9 });
    ceil(k, 90, 46, day ? .4 : 1, "#ffe2b4"); ceil(k, 214, 44, day ? .4 : 1, "#ffe2b4");
    return { ...(V && !k.o.lamp ? { night: () => true } : HOME(day ? 1 : 0)), view: 252, stand: { o19_table: [82, 118], doc19_voice: [164, 114], doc19_sched: [205, 76], o19_speaker: [167, 87], d19_calendar: [197, 76], o19_window: [60, 78] }, tags: { stairs: [60, 8, 84] }, poses: V ? [] : [{ at: [196, 122], x: 199, z: 61, up: k.v(4.4, 2.4), head: 12 }, { at: [236, 88], x: 239, z: 9 }] };
  }, o => (o.lamp ? "L" : "") + (o.wet ? "w" : ""));

  /* ---------- 浴室：缸底和地板都是乾的、摺得方方正正的毛巾、熱水器的面板、開著一條縫的小窗 ---------- */
  const TILEW = C3("#f3f7f6", "#f0f4f4", "#e2eaea", "#f7f3e4"), TILEB = C3("#9cc4cf", "#a3c5cd", "#83aeba", "#a8cfc4"), GROUT = C3("#b9cdd2", "#bdcfd3", "#a3b8be", "#cfd0ba"), WASH = { key: "#f2f8fa", k: .8, sky: "#eaf4f6", land: "#9fb0b4", h: .8, env: .6 };
  const STAIN = cut((g, w, h) => { [["rgba(104,40,30,.55)", .5, .5, .4], ["rgba(84,30,24,.72)", .46, .52, .26], ["rgba(104,40,30,.5)", .84, .36, .1]].forEach(([c, x, y, r]) => { g.fillStyle = c; g.beginPath(); g.ellipse(w * x, h * y, w * r, h * r * .8, .3, 0, 7); g.fill(); }); });
  // 片段裡 o.fire 熱水器正在燒水、o.slip 拖鞋擺在門口（1 有、0 還沒）、o.tub 有沒有人倒在浴缸旁邊蓋著白布
  room("ge", "bath", (k, ph) => {
    const V = k.o.set === "cut", day = !V && ph === 1;
    k.room({ h: 56, wall: { c: TILEW, pat: "tile", pc: GROUT, base: TILEB, dado: { h: 17, c: TILEB, kind: "tile", rail: sh(k.c(TILEB), -.12) } }, floor: { kind: "check", c: C3("#c3d6da", "#c5d6da", "#a9c0c6", "#d6dcc6"), c2: C3("#aec6cc", "#b2c7cc", "#94aeb6", "#c2ceb6"), size: 13 }, win: [{ x: 157, y: 27, w: 34, h: 22, view: SKY3.win(day ? "cloudy" : k.o.wet ? "rain" : "night", "street"), frame: "=#f4f6f4", nx: 2, open: .22 }], lip: V ? 0 : sh(k.c(TILEB), -.2) });
    // 熱水器的面板、毛巾架、洗手台、鏡子
    k.at(24, 20, 0, 0, () => F.heaterpanel(k, { fire: (t, o) => !!o.fire })); k.mark("o19_heater", 24, 32, 3); k.at(57, 35, 0, 0, () => F.towelrail(k, { w: 29, c: C3("#8fc1ea", "#97c0e2", "#74a6d2") })); k.mark("d19_towel", 57, 26, 7);
    k.at(98, 25, 0, 0, () => F.mirror(k, { w: 27, h: 26, c: "=#e8ecec" })); k.at(98, 0, 9, 0, () => F.basin(k, {})); k.at(90, 21.8, 5, 0, () => { k.use("tile"); k.turn(0, 0, 0, [[0, 0], [1.7, 0], [1.9, 4], [1.5, 4], [0, 3.4]], C3("#f7a072", "#f2a27a", "#e08858"), { seg: 16 }); k.use("plain"); k.rod([.2, 1, 0], [1.4, 8.4, -.4], .4, "=#3f8fd8"); k.box(1.4, 7.6, .3, 1, 2, 1, "=#ffffff", { r: .3, seg: 1 }); }); k.tilt(106.6, 22.6, 7.4, 24, 0, -90, () => { k.use("plain"); k.box(0, 0, 0, 1.6, 6.4, 1.1, "=#ffffff", { r: .5 }); k.box(0, 1.4, .1, 1.66, 2.2, 1.1, "=#4fb0a0", { r: .3, seg: 1 }); k.turn(0, 6.2, 0, [[0, 0], [.8, 0], [.7, 1.4], [0, 1.5]], "=#e0463c", { seg: 12 }); }); k.at(105.6, 21.8, 3.4, 0, () => { k.use("plain"); k.box(0, 0, 0, 3.4, 6, 2, "=#2f7f8f", { r: .7 }); k.turn(0, 5.8, 0, [[0, 0], [.9, 0], [.9, 1.8], [0, 2]], "=#e8edf0", { seg: 12 }); }); k.mark("d19_sink", 106, 28, 9);
    // 洗衣籃：只有兩件前一天的襯衫
    k.put("basket", 71, 16, { w: 21, d: 16, h: 15, c: "tan", cloth: ["#f4f6fa", "#cfe0f2"] }); k.mark("o19_basket", 71, 16, 22);
    // 小窗：開著一條縫，窗台上一盆乾掉的薄荷
    k.at(149, 27, 5.4, 0, () => F.drymint(k, {}), .92); k.mark("d19_win", 158, 38, 5);
    // 浴缸：沒有水
    k.at(163, 0, 18, 0, () => F.bathtub(k, { w: 72, d: 33 }));
    // 排水孔、拖鞋、門口的小地墊
    k.at(141, 0, 54, 0, () => F.floordrain(k, {})); k.mark("o19_floor", 141, 3, 55); { const g = k.part(0, 0, 0, () => k.at(36, 0, 62, 0, () => F.slippers(k, { c: "=#4f8fdc", bow: 0 }), 1.05)); k.tick((t, o) => { g.visible = !V || !!o.slip; }); } k.mark("d19_slip", 36, 5, 62); k.use("rug"); k.box(38, 0, 72, 30, .7, 9, C3("#f0c27a", "#eac284", "#d8a458"), { r: .3, seg: 1 });
    // 浴缸旁邊：蓋著白布（頭靠近浴缸的角）；隔天只剩一小塊乾掉的痕跡和證物牌
    if (!V){ k.pic(133.6, .16, 43, 13, 9, STAIN, { lay: 1, cut: 1, k: 12 }); if (!ph){ k.at(101, 0, 46, 0, () => F.drape(k, { w: 72, d: 34, up: [[25, 9, -3, 7.6, 7.4], [9, 9.4, -1, 14, 9], [-12, 8, 1, 13, 7.4], [-26, 6, 5, 9, 5.4], [6, 6, 8, 9, 5]], base: () => .7 })); } else tag(k, 118, 0, 44, 3, .9); } k.mark("o19_body", 92, 12, 50);
    ceil(k, 60, 40, day ? .4 : 1, "#f4fbff"); ceil(k, 158, 40, day ? .4 : 1, "#f4fbff");
    return { ...(day ? SKY3.inside("cloudy") : { night: () => true, nightL: WASH }), view: 222, stand: { o19_heater: [44, 70], d19_towel: [36, 84], o19_floor: [160, 118], d19_win: [178, 100], d19_sink: [122, 82], o19_body: [84, 126] }, tags: { living: [38, 8, 70] } };
  }, o => o.wet ? "w" : "");

  /* ---------- 書房改的暗房：一整面底片抽屜、晾著的月亮、乾掉的三個盤子、紅燈 ---------- */
  const DARKR = { night: () => true, nightL: { key: "#ff7a60", k: .66, sky: "#ff8c78", land: "#8a322a", h: .78, env: .46 } };
  // 十一月的月亮：第 n 天看起來多圓（9 日新月、24 日滿月）
  const MOON = n => (g, w, h) => { R(g, 0, 0, w, h, "#1c1820"); const x = w / 2, y = h * .46, r = w * .3, a = ((n - 9) / 29.5) * Math.PI * 2, c = Math.cos(a), right = Math.sin(a) > 0; O(g, x, y, r, "#3a343c"); g.fillStyle = "#fff4dc"; g.beginPath(); g.arc(x, y, r, right ? -Math.PI / 2 : Math.PI / 2, right ? Math.PI / 2 : Math.PI * 1.5); g.ellipse(x, y, Math.abs(c) * r, r, 0, right ? Math.PI / 2 : Math.PI * 1.5, right ? -Math.PI / 2 : Math.PI / 2, right ? c > 0 : c > 0); g.fill(); T(g, "11/" + n, w * .5, h * .9, h * .12, "#d8d0c4", { b: 700 }); };
  const DEED = (g, w, h) => { R(g, 0, 0, w, h, "#fffdf6"); T(g, "宏城建設", w / 2, h * .09, h * .08, "#2f5aa0", { b: 900 }); T(g, "權利變換意願書", w / 2, h * .2, h * .085, "#2f3646", { b: 900 }); scrib(g, w * .1, h * .3, w * .8, 5, h * .07); T(g, "2,400 萬元", w / 2, h * .69, h * .08, "#2f3646", { b: 900 }); T(g, "不簽", w * .6, h * .86, h * .2, "#e0241c", { b: 900 }); };
  const ENVB = (g, w, h) => { R(g, 0, 0, w, h, "#f2dcae"); L(g, [[0, 0], [w / 2, h * .34], [w, 0]], "#c9a86a", h * .02); ["美君：", "這間房子是妳媽的。", "爸死了也不准賣。"].forEach((t, i) => T(g, t, w * .08, h * (.46 + i * .2), h * .13, "#2f3646", { b: 800, a: "left" })); };
  room("ge", "study", (k, ph) => {
    const BRICKR = C3("#c25a4c", "#bd5f52", "#a4463a"), RUBBER = C3("#6a3436", "#6c3a3a", "#52282c");
    k.room({ h: 58, wall: { c: BRICKR, base: "#4a1f22", crown: "#7a3230" }, floor: { kind: "tile", c: RUBBER, size: 30, vary: .02 }, doors: { living: { kind: "panel", c: C3("#a8553c", "#a55c46", "#86402c"), frame: "#6a2c26", beyond: "#ffe2b0", H: 46 } }, lip: "#4a1f22" });
    // 底片櫃：2011 那一格會拉開
    k.at(43, 0, 6.6, 0, () => F.filmcab(k, { w: 68, h: 50, d: 12, open: opened(k, "o19_filmbox", "rummage", 50, 28, 22) })); k.mark("o19_filmbox", 22, 15, 14);
    // 放大機（鏡頭蓋上貼著膠帶）、計時器，放在一張小矮櫃上
    k.at(97, 0, 11, 0, () => F.cabinet(k, { w: 28, d: 18, h: 14, c: "#7a4a38", rows: [[1, 1, "l"]] })); k.at(95, 14, 10.4, 0, () => F.enlarger(k, { h: 35, note: "不要碰——葛" })); k.mark("d19_enlarger", 97, 34, 20);
    // 三個乾掉的盤子、上面晾著一排月亮
    k.at(182, 0, 14, 0, () => F.devbench(k, { w: 80, d: 20, h: 18 })); k.mark("o19_tray", 200, 22, 22); k.at(212, 20.4, 7.4, -10, () => F.darktimer(k, {}), .9); k.at(163, 49, 0, 0, () => F.photoline(k, { w: 96, n: 9, u: 9.2, v: 11.4, draw: (g, w, h, i) => MOON([1, 4, 7, 11, 14, 17, 20, 23, 26][i])(g, w, h) })); k.mark("d19_prints", 146, 39, 4);
    k.at(224, 40, 0, 0, () => F.safelight(k, { light: { k: 1, s: 120, a: .5 } })); k.mark("d19_redlight", 224, 47, 8);
    // 書桌：意願書、寫了字的信封、放大鏡；轉過來的椅子
    k.put("desk", 54, 50, { w: 56, d: 23, h: 17.5, c: "#8a4a34", l: "side", r: "drawers" }); sheet(k, 45, 17.6, 50, 6, 13, 17, DEED); sheet(k, 62, 17.6, 52, -8, 17, 11, ENVB, "=#f2dcae"); k.at(75, 17.5, 45, 0, () => { k.use("tile"); k.turn(0, 0, 0, [[0, 0], [2, 0], [2.1, 4.6], [1.7, 4.6], [0, 4]], C3("#e8dcc4", "#e4dac6", "#cfc2a6"), { seg: 16 }); k.use("plain"); [[-.7, -8, "=#e0342c"], [.5, 6, "=#3a4256"], [.9, 14, "=#f0b23a"]].forEach(([x, a, c]) => k.tilt(x, 2, 0, 0, 0, a, () => k.rod([0, 0, 0], [0, 6.4, 0], .36, c))); }); k.mark("o19_letter", 46, 19, 55); k.put("chair", 60, 71, { ry: 168, c: "#8a4a34", seat: "#b84a3a" });
    k.put("stool", 134, 34, { c: "#7a4a38" });
    ceil(k, 60, 50, 1.1, "#ff8a70"); ceil(k, 150, 56, .6, "#ff8a70");
    return { ...DARKR, view: 228, stand: { o19_filmbox: [50, 86], o19_letter: [24, 128], o19_tray: [214, 104], d19_enlarger: [120, 98], d19_redlight: [206, 100] }, tags: { living: [5, 30, 36] } };
  });

  /* ================= 刑大：辦公室、偵訊室、等候區；鑑識中心、法醫室 ================= */
  const Y1 = 17.5, GREEN = C3("#5f9a7c", "#6aa386", "#4f8068"), GREEND = C3("#3f5f52", "#46685a", "#33493f"), sitz = k => k.id === "paper" ? 7 : 0;
  // 白板上的時間線：六個時間，23:00 上面一個大問號
  const TLINE = (g, w, h) => { R(g, 0, 0, w, h, "#fbfcfb"); T(g, "11 / 27", w * .1, h * .15, h * .15, "#2f4a8a", { b: 900 }); L(g, [[w * .04, h * .6], [w * .97, h * .6]], "#2f4a8a", h * .035); P(g, [[w * .99, h * .6], [w * .955, h * .53], [w * .955, h * .67]], "#2f4a8a"); ["19:02", "21:31", "21:36", "21:59", "23:00", "23:48"].forEach((t, i) => { const x = w * (.1 + i * .16), q = i === 4; R(g, x - h * .018, h * .49, h * .036, h * .22, q ? "#d8342c" : "#2f4a8a"); T(g, t, x, h * .83, h * .15, q ? "#d8342c" : "#2b3350", { b: 900 }); if (!q) scrib(g, x - w * .055, h * .3, w * .11, 2, h * .09, "#7f90b8"); }); T(g, "？", w * .74, h * .28, h * .46, "#d8342c", { b: 900 }); };
  const CUPT = t => cut((g, w, h) => { RR(g, w * .04, h * .06, w * .92, h * .88, h * .14, "#fffaf0"); t.forEach((s, i) => T(g, s, w / 2, h * (.5 + (i - (t.length - 1) / 2) * .4), h * (t.length > 1 ? .36 : .33), "#33415e", { b: 900 })); });
  const cup19 = (k, x, z, ry, c, t) => k.at(x, Y1, z, ry, () => { k.use("plain"); k.turn(0, 0, 0, [[2.9, 0], [3.8, 9.4], [4, 9.8], [3.6, 10], [0, 9.6]], c, { seg: 26 }); k.pic(0, 1.6, 3.86, 7.4, 6.6, CUPT(t), { cut: 1, k: 30, rx: -4 }); k.turn(0, 9.6, 0, [[4, 0], [4, .9], [3.1, 1.5], [0, 1.5]], "=#f4f2ea", { seg: 26 }); });
  room("police", "pdesk", (k, ph) => {
    const back = CG3.desk(k, ph, { meet: "interview", sign: "偵訊室",
      mine: q => { q.put("paper", 56, 28, { y: Y1, ry: -8, n: 2, draw: ART2D.doc({ n: 5 }) }); cup19(q, 69, 26, -8, "=#c98a5a", ["學長", "撐住"]); cup19(q, 79, 24, 6, "=#5f9ac8", ["許前輩"]); q.at(69, Y1 + 11, 26, 0, () => F.steam(q, { h: 9, r: 1.2 })); q.mark("d19_coffee", 70, 31, 28); },
      props: q => { if (ph) q.put("board", 159, 3.8, { y: 17.6, w: 69, h: 22, kind: "white", papers: [[1.6, 1.4, 65.6, 18.8, TLINE]] }); q.mark("o19_tline", 180, 32, 6); q.put("bench", 60, 82, { w: 48, back: 1 }); } });
    return { ...back, stand: { ...back.stand, o19_tline: [207, 74] }, poses: [{ at: [104, 70], x: 101, z: 10, head: 22 }] };
  });

  // 偵訊室：大大的單面鏡；最後的推理，鏡子後面的燈亮著，看得到觀察室裡的人
  const COURT = o => !o.clip && (o.people || o.cast || []).length > 4;
  const PHONEAPP = (g, w, h) => { R(g, 0, 0, w, h, "#eaf2fb"); R(g, 0, 0, w, h * .16, "#3f78c8"); T(g, "使用時間", w / 2, h * .085, h * .09, "#ffffff", { b: 900 }); ["21:56", "23:04", "23:52"].forEach((t, i) => { RR(g, w * .08, h * (.23 + i * .24), w * .84, h * .19, h * .03, i === 2 ? "#cfdcec" : "#ffd98a"); T(g, t, w / 2, h * (.33 + i * .24), h * .13, "#2b3350", { b: 900 }); }); };
  room("police", "interview", (k, ph) => {
    const LIT = COURT(k.o), MX = [105, 187], MY = [20.5, 54.5];
    k.room({ h: 58, wall: CG3.askwall(), floor: { kind: "tile", c: C3("#c5cfc8", "#cbd4cd", "#adb8b0", "#c9cfb6"), size: 18 }, gap: [[92, 132]], lip: C3("#6f8a86", "#7b9490", "#5b7572"), ...(LIT ? { holes: [[MX[0] + 1, MX[1] - 1, MY[0] + 1, MY[1] - 1]] } : {}) });
    if (LIT){ const w = MX[1] - MX[0], m = (MX[0] + MX[1]) / 2; k.use("metal"); [[m, MY[0] - 1, w + 4, 3], [m, MY[1] - 1, w + 4, 3]].forEach(([x, y, a, b]) => k.box(x, y, .6, a, b, 3, "#3c4a50", { r: .8 })); MX.forEach(x => k.box(x, MY[0], .6, 3, MY[1] - MY[0], 3, "#3c4a50", { r: .8 })); k.use("wall"); k.box(m, -.2, -34, w + 60, .4, 52, "=#5f6a72", { r: 0, seg: 1 }); k.box(m, 0, -61, w + 60, 78, 2, "=#6f8088", { r: 0, seg: 1 }); S2.forEach(s => k.box(m + s * (w / 2 + 26), 0, -34, 2, 78, 52, "=#66767e", { r: 0, seg: 1 })); k.use("noline"); k.box(m, MY[0], -5, w, MY[1] - MY[0], .4, "#a8c8d4", { r: 0, seg: 1, mat: "glass" }); k.light(m, 54, -30, { s: 0, k: 1.3, dz: 0, c: "#ffe9c4" }); } else CG3.oneway(k, 146, 20.5, 82, 34);
    k.mark("d19_mirror", 124, 38, 4); k.at(28, 49, 0, 0, () => F.cam(k, { turn: 26 })); k.at(70, 45, .6, 0, () => F.wallClock(k, { r: 6.4, c: "#4a5a72" })); CG3.asknotice(k, 38, 26); k.at(205, 38, .6, 0, () => { k.use("plain"); k.box(0, 0, 0, 14, 11, 1.4, "=#e8ece8", { r: .8 }); k.pic(0, 1, .8, 12, 9, LINES("#e8ece8", [["錄影中", 1, "#d8342c"]]), { k: 18 }); });
    // 桌子、兩張椅子、證物袋裡的手機、筆錄、錄音機
    k.put("table", 98, 41, { w: 84, d: 27, h: 17, c: C3("#aeb9bf", "#b4bdc3", "#9ba7ae", "#b9bcab"), m: "metal", legs: "#6f7d86" }); k.put("chair", 84, 21, { c: "#5b6b76", seat: "#3f5a78" }); k.front(() => k.put("chair", 113, 66, { ry: 172, c: "#5b6b76", seat: "#3f5a78" })); if (ph){ k.at(70, 17.2, 41, -6, () => F.evidenceBag(k, { item: q => { q.use("plain"); q.box(0, 0, 0, 4.6, .8, 5.2, "=#2b3040", { r: .4 }); q.pic(0, .86, 0, 4, 4.7, PHONEAPP, { lay: 1, lit: 1, k: 34 }); } }), 1.5); } k.mark("o19_lfphone", 66, 19, 45); sheet(k, 118, 17.2, 43, 8, 11, 14, (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); T(g, "偵訊筆錄", w / 2, h * .12, h * .11, "#2b3040", { b: 900 }); scrib(g, w * .12, h * .24, w * .76, 7, h * .09); }); k.at(97, 17, 33, 0, () => { k.use("plain"); k.box(0, 0, 0, 13, 3.4, 7, "#2f3846", { r: .9 }); k.ball(4.4, 3.4, 1.4, .8, .6, .8, "#ff5a4a", { a: 10, b: 7, mat: "glow" }); [-3.4, .4].forEach(a => k.turn(a, 3.2, 0, [[0, 0], [1.5, 0], [1.5, .5], [0, .5]], "#8a97a6", { seg: 14 })); }); k.put("cup", 132, 37, { y: 17, c: "#fffaf0", hd: 0, fill: "#9fc8d8" });
    ceil(k, 60, 42, .9, "#f4fbff"); ceil(k, 165, 42, .9, "#f4fbff");
    return { ...SKY3.lit("night", "cool"), view: 226, stand: { o19_lfphone: [48, 114], d19_mirror: [150, 74] }, poses: [{ at: [84, 80], x: 84, z: 22 + sitz(k), up: k.v(4.4, 2.4), head: 6, as: "sitHands" }] };
  }, o => COURT(o) ? "W" : "");

  // 等候區：兩排藍色的椅子、只剩下玉米濃湯的販賣機
  const VISIT = (g, w, h) => { R(g, 0, 0, w, h, "#ffffff"); R(g, 0, 0, w, h * .24, "#3f7a62"); T(g, "訪客須知", w / 2, h * .125, h * .16, "#ffffff", { b: 900 }); ["請先向值班員警登記", "請勿大聲喧嘩", "手機請轉靜音"].forEach((t, i) => { O(g, w * .1, h * (.4 + i * .2), h * .03, "#3f7a62"); T(g, t, w * .16, h * (.4 + i * .2), h * .11, "#2f3a48", { b: 700, a: "left" }); }); };
  const FEASTPIC = (g, w, h) => { grad(g, 0, 0, w, h, [[0, "#f8c98a"], [1, "#e89a5a"]]); g.fillStyle = "#fff6e6"; g.beginPath(); g.ellipse(w / 2, h * .66, w * .44, h * .24, 0, 0, 7); g.fill(); ["#e0483e", "#f0b23a", "#7ac070", "#e8703a"].forEach((c, i) => O(g, w * (.26 + i * .16), h * (.66 + (i % 2) * .06), w * .06, c)); for (let i = 0; i < 6; i++) O(g, w * (.1 + i * .16), h * (.34 + Math.abs(i - 2.5) * .03), w * .066, i === 3 ? "#f0967a" : "#f2cfae"); T(g, "22:31", w * .76, h * .92, h * .12, "#ffffff", { b: 900 }); };
  room("police", "wait", (k, ph) => {
    const day = ph === 1, shown = () => has("pg2");
    k.room({ h: 58, wall: { c: "#e9f0e2", base: GREEND, crown: "#d3decd", dado: { h: 24, c: GREEN, kind: "paint", rail: "#8fc0a2" } }, floor: { kind: "tile", c: C3("#cdd6c6", "#d6ddce", "#c0cab8"), size: 17 }, win: [{ x: 38, y: 25, w: 46, h: 27, view: SKY3.win(day ? "cloudy" : "night", "harbor"), frame: "#cdd5cf", nx: 2, blind: .5, blindC: "#f2f1e4" }], doors: { pdesk: { kind: "panel", c: C3("#a8744c", "#ad7a54", "#8a5c3c"), frame: GREEND, beyond: "#dfe8dc", H: 46 } }, lip: GREEN });
    k.at(104, 28, 0, 0, () => { k.use("plain"); k.box(0, 0, .5, 38, 24, 1, "=#8a9aa0", { r: .5, seg: 1 }); k.pic(0, 1, 1.12, 36, 22, VISIT, { k: 14 }); });
    k.put("cooler", 146, 12); k.at(185, 0, 11, 0, () => F.drinkvend(k, { w: 34, d: 20, h: 52, c: "#d8443c", t: "熱飲", rows: [{ hot: 1, sold: 1, c: ["#8a93a4", "#8a93a4", "#8a93a4"] }, { hot: 1, sold: 1, c: ["#8a93a4", "#8a93a4", "#8a93a4"] }, { hot: 1, c: ["#ffcf3a", "#ffcf3a", "#ffcf3a"] }] })); k.mark("d19_vending", 178, 30, 22);
    k.at(55, 0, 25, 0, () => F.waitseats(k, { n: 4, u: 17, c: "#3f7fb8" })); k.at(133, 0, 57, 0, () => F.waitseats(k, { n: 4, u: 17, c: "#3f7fb8" })); k.put("bin", 208, 9, { c: "#7f9a8c", junk: ["#ffffff", "#ffd98a"] }); k.put("plant", 14, 64, { kind: "snake", pot: "#d8c8a8", size: .8 });
    // 彭建志的手機：問過以後，他把它放在旁邊的椅子上，亮著一張圓桌的照片
    if (day){ const g = k.part(0, 0, 0, () => k.at(29.6, 12, 27, 14, () => { F.mobile(k, { c: "#2f3646" }); k.pic(0, .9, 0, 3.7, 7.4, FEASTPIC, { lay: 1, lit: 1, k: 34 }); }, 1.35)); k.tick(() => { g.visible = shown(); }); } k.mark("o19_pengphoto", 26, 15, 34);
    ceil(k, 60, 40, .85, "#f6fff2"); ceil(k, 170, 40, .85, "#f6fff2");
    return { ...SKY3.lit(day ? "cloudy" : "night", "cool"), view: 226, stand: { o19_pengphoto: [58, 64], d19_vending: [152, 98] }, poses: [{ at: [62, 88], x: 63.5, z: 26 + sitz(k), up: k.v(2, .6), head: 10, as: "sitClutch" }, { at: [158, 122], x: 158.5, z: 58 + sitz(k), up: k.v(2, .6), head: -14 }, { at: [36, 64], x: 34, z: 10.4, ...(shown() ? { as: "cross" } : {}) }] };
  }, () => has("pg2") ? "p" : "");

  /* ---------- 鑑識中心：三條一模一樣的波形、纏著紅繩子的耳機 ---------- */
  const WAVE19 = i => (g, w, h) => { R(g, 0, 0, w, h, "#0f2f28"); for (let j = 1; j < 6; j++) R(g, w * j / 6, 0, w * .005, h, "#1f5a4a"); for (let j = 1; j < 4; j++) R(g, 0, h * j / 4, w, h * .008, "#1f5a4a"); const Q = K.rng(19), p = []; for (let j = 0; j <= 60; j++){ const u = j / 60, a = .06 + .24 * Math.abs(Math.sin(u * 5.2)) * (.55 + Q() * .45); p.push([w * (.03 + u * .94), h * (.56 + (j % 2 ? a : -a))]); } L(g, p, "#6ff0a0", h * .022); R(g, 0, 0, w, h * .16, "#1a4a3c"); T(g, ["23:00:00", "23:00:30", "23:01:00"][i], w / 2, h * .085, h * .125, "#d8ffe6", { b: 800 }); };
  room("lab", "lab", (k, ph) => {
    const back = CG3.lab(k, ph, { screens: [0, 1, 2].map(WAVE19), seat: [186, 46, 150], desk: q => { q.at(243, Y1, 25, -14, () => F.stringphones(q, { c: "#3a4358" }), .95); sticky(q, 229, Y1 + .1, 24, 6.4, 6.4, ["錄"], "#ffe98a", 0, 0); } });
    k.mark("o19_wave", 198, 28, 16); k.mark("d19_headset", 247, 19.6, 27);
    return { ...back, stand: { ...back.stand, o19_wave: [170, 94], d19_headset: [246, 116] }, poses: [{ at: [224, 98], x: 213, z: 47, head: 16 }, { at: [60, 124], x: 42, z: 62 }] };
  });

  /* ---------- 法醫室：後腦的片子；推車上的老花眼鏡、鑰匙、舊手機；關掉的收音機 ---------- */
  const LINE19 = (g, w, h) => { R(g, 0, 0, w, h, "#8fb0d8"); R(g, 0, 0, w, h * .14, "#2f4a78"); T(g, "阿業", w / 2, h * .075, h * .085, "#ffffff", { b: 900 }); RR(g, w * .16, h * .5, w * .78, h * .15, w * .06, "#a8e878"); T(g, "到家沒？醉鬼", w * .55, h * .58, h * .068, "#24402a", { b: 900 }); T(g, "21:33", w * .8, h * .7, h * .055, "#eef4ff", { b: 700 }); };
  room("morgue", "mroom", (k, ph) => {
    const back = CG3.morgue(k, ph, {
      tray: q => { q.at(-10.6, .2, -3.6, 12, () => F.glasses(q, { c: "#5a4030" })); q.at(-9, .2, 5.4, 30, () => { q.use("gold"); q.ring(0, .5, 0, 2.2, .32, "gold", { rx: 90, a: 20, b: 6 }); [[-20, "=#d8b45a"], [16, "=#b9c4ce"], [52, "=#c98a5a"]].forEach(([a, c]) => q.at(0, .3, 0, a, () => { q.use("metal"); q.turn(0, 0, 3.4, [[0, 0], [1.4, 0], [1.4, .5], [0, .5]], c, { seg: 14 }); q.box(0, 0, 6.6, .8, .5, 5, c, { r: .15, seg: 1 }); q.box(.6, 0, 8, 1.2, .5, .7, c, { r: .1, seg: 1 }); })); }); q.at(7, .2, 0, -6, () => { q.use("plain"); q.box(0, 0, 0, 8.4, 1.5, 15, "=#30364a", { r: 1 }); q.ball(0, 1.5, 6.3, 1, .24, 1, "=#7d8798", { a: 12, b: 7 }); q.pic(0, 1.56, -.8, 7.2, 11, LINE19, { lay: 1, lit: 1, k: 26 }); }); },
      desk: q => { q.put("paper", 56, 62, { y: Y1, w: 12, d: 15, ry: 5, draw: (g, w, h) => { R(g, 0, 0, w, h, "#fffdf8"); T(g, "解剖報告", w / 2, h * .11, h * .1, "#2b3350", { b: 900 }); scrib(g, w * .1, h * .26, w * .8, 7, h * .088); } }); q.mark("doc19_autopsy", 56, 20, 63); q.put("thermos", 107, 57, { y: Y1, c: "#3f7a9a", s: .95 }).put("pens", 44, 54, { y: Y1, c: "#4a8f94" }); q.at(83, Y1, 61, -5, () => { q.use("plain"); q.box(0, 0, 0, 20, .4, 13, "=#d8342c", { r: .2, seg: 1 }); [-4.8, 4.8].forEach(x => { q.box(x, .4, 0, 8, 1.4, 9, C3("#f3c878", "#eec684", "#e0ac58"), { r: .8 }); q.box(x, 1.7, 0, 3, .3, 5, "=#d8342c", { r: .2, seg: 1 }); }); }); },
      props: q => { q.use("plain"); q.box(186, 27, 4.6, 19, 1.4, 9, "#dfe8ea", { r: .4 }); [-6, 6].forEach(a => q.box(186 + a, 24, 2, 1.2, 3.4, 4, "#9fb0bc", { r: .3, seg: 1 })); q.put("radio", 186, 5, { y: 28.4, c: C3("#b87848", "#b57f54", "#8f5a38") }); } });
    k.mark("o19_effects", 202, 22, 27); k.mark("d19_radio", 184, 34, 9);
    return { ...back, stand: { ...back.stand, d19_radio: [172, 108] }, poses: [{ at: [150, 102], x: 144, z: 47 }] };
  });

  /* ================= 許振業家：披在椅背上的濕外套、映像管電視、窗台上的仙人掌 ================= */
  const OLDPIC = (g, w, h) => { grad(g, 0, 0, w, h, [[0, "#e8dcc0"], [1, "#c9b490"]]); R(g, 0, h * .72, w, h * .28, "#b09a74"); RR(g, w * .1, h * .4, w * .8, h * .3, h * .05, "#f4f0e2"); R(g, w * .1, h * .54, w * .8, h * .07, "#5f7f9a"); RR(g, w * .26, h * .28, w * .42, h * .16, h * .04, "#d8d0bc"); R(g, w * .42, h * .23, w * .12, h * .06, "#a85a4a"); [.26, .74].forEach(x => O(g, w * x, h * .7, h * .075, "#4a443a")); const man = (x, s) => { RR(g, w * x - h * .15, h * .6, h * .3, h * .5, h * .06, "#c9b48a"); RR(g, w * x - h * .12, h * .6, h * .24, h * .5, h * .03, "#7f8f6c"); R(g, w * x - h * .014, h * .6, h * .028, h * .4, "#5a654c"); O(g, w * x, h * .46, h * .13, "#e2bc94"); g.fillStyle = "#33291f"; g.beginPath(); g.arc(w * x, h * .43, h * .14, Math.PI, 0); g.fill(); [-1, 1].forEach(e => O(g, w * x + e * h * .05, h * .47, h * .013, "#33291f")); g.strokeStyle = "#8a4a34"; g.lineWidth = h * .014; g.beginPath(); g.arc(w * x, h * .495, h * .05, .25, Math.PI - .25); g.stroke(); if (s){ L(g, [[w * x - h * .1, h * .6], [w * x, h * .74], [w * x + h * .1, h * .6]], "#33302a", h * .014); RR(g, w * x - h * .08, h * .72, h * .16, h * .11, h * .02, "#33302a"); O(g, w * x, h * .775, h * .036, "#8fa3b0"); } else { RR(g, w * x + h * .1, h * .66, h * .15, h * .2, h * .01, "#fbf8ec"); R(g, w * x + h * .1, h * .66, h * .15, h * .04, "#c8483c"); } }; man(.32, 1); man(.66, 0); T(g, "1989", w * .88, h * .1, h * .1, "#8a6a40", { b: 800 }); };
  const FAMILY = (g, w, h) => { grad(g, 0, 0, w, h, [[0, "#cfe0ea"], [1, "#a8c4d4"]]); bust(g, w * .27, h * .84, h * .3, { skin: "#e2b48c", hair: "#5a4a42", hs: "short", top: "#85776a" }); bust(g, w * .74, h * .84, h * .29, { skin: "#f2d0ae", hair: "#3a2a26", hs: "bob", top: "#c86a7a" }); bust(g, w * .5, h * .98, h * .22, { skin: "#f6d6b6", hair: "#3a2a26", hs: "pony", top: "#ffd24a" }); };
  room("xuhome", "xroom", (k, ph) => {
    const WL = C3("#e8d9b6", "#e5d8bb", "#d5c39a", "#eed69c"), WD = C3("#8f5a38", "#925f42", "#6e4229"), SF = C3("#b87a4a", "#b57f54", "#8f5a34");
    k.room({ h: 58, wall: { c: WL, pat: "stripe", pc: C3("#ddcba2", "#dacba8", "#c8b488", "#e2c888"), base: WD, crown: WD }, floor: { kind: "parquet", c: C3("#b08050", "#b28657", "#8f6640") }, win: [{ x: 201, y: 20, w: 44, h: 32, view: SKY3.win("night", "street"), frame: WD, nx: 2 }], gap: [[110, 150]], lip: WD });
    // 濕外套、牆上的老照片
    k.put("chair", 38, 26, { ry: 24, c: WD, seat: "#c98a5a" }); k.at(38, 0, 26, 24, () => F.coatback(k, { c: COAT19 })); k.mark("o19_receipt", 45, 17, 32); k.at(92, 27, 0, 0, () => { k.use("wood"); k.box(0, 0, .8, 34, 25, 1.6, WD, { r: .8 }); k.pic(0, 1.8, 1.72, 30.6, 21.4, OLDPIC, { k: 20 }); }); k.mark("o19_xphoto", 92, 40, 3);
    // 映像管電視放在矮櫃上，上面一張全家福；窗台上一盆種在底片罐裡的仙人掌
    k.at(141, 0, 11, 0, () => F.cabinet(k, { w: 48, d: 18, h: 13, c: WD, rows: [[1, 2, "d"]] })); k.at(141, 13, 11, 0, () => F.crttv(k, { w: 35, h: 25, d: 18, ears: 0 })); k.at(136, 39.2, 11, 6, () => F.photo(k, { w: 14, h: 11.4, draw: FAMILY })); k.mark("d19_xtv", 150, 32, 21); k.at(193, 20, 5.6, 0, () => F.filmpot(k, {}), 1.15); k.mark("d19_xwin", 208, 36, 4);
    // 茶几：空的高粱瓶、杯子、喝了一半的解酒液；舊沙發、地毯、落地燈
    k.put("rug", 142, 62, { w: 160, d: 50, c: C3("#8a9a6a", "#8f9d73", "#6c7a4f"), c2: "#e8dcb4" }); k.put("table", 104, 44, { w: 62, d: 22, h: 13, c: WD, shelf: 1 }); k.at(88, 13, 41, 0, () => F.kaoliang(k, { fill: 0 })); k.at(103, 13, 46, 0, () => F.nipcup(k, {}), 1.3); k.at(116, 13, 42, 0, () => F.tonic(k, { half: 1 }), 1.2); k.put("paper", 126, 47, { y: 13, w: 9, d: 7, ry: 20, n: 2 }); k.mark("d19_xtable", 112, 23, 49);
    k.at(194, 0, 56, 0, () => F.sofa(k, { w: 78, n: 3, c: SF })); k.put("shelf", 20, 6, { w: 26, h: 48, d: 10, c: WD }); k.put("plant", 240, 12, { kind: "snake", pot: "#8a5a3c", size: .8 });
    ceil(k, 80, 46, 1, "#ffdca8"); ceil(k, 190, 46, 1, "#ffdca8");
    return { ...HOME(0), view: 240, stand: { o19_receipt: [62, 104], o19_xphoto: [66, 72], d19_xtv: [172, 80], d19_xtable: [104, 124], d19_xwin: [226, 72] }, poses: [{ at: [190, 126], x: 190, z: 65, up: k.v(4.4, 2.4), head: -16 }] };
  });

  /* ================= 宏軒智能：一樓大廳、七樓辦公室、B2 停車場 ================= */
  const CORP = C3("#2f4f7a", "#3a5880", "#243f63"), LOBBYW = C3("#eef1f4", "#eceff2", "#d9dee4", "#f3efdd"), MARBLE = C3("#dfe3ea", "#dee2e8", "#c6ccd6", "#ebe4cf");
  const OFFICEL = ph => ph ? SKY3.inside("cloudy") : { night: () => true, nightL: { key: "#f4f8ff", k: .84, sky: "#eaf1fb", land: "#98a2b2", h: .82, env: .6 } };
  // 警衛桌上的四格畫面：大門、電梯、B1、B2（一直有一台灰色的車）
  const QUAD = (g, w, h) => { R(g, 0, 0, w, h, "#10151f"); const cell = (i, t, f) => { const a = w * .47, b = h * .455, x = w * (.02 + (i % 2) * .49), y = h * (.03 + (i >> 1) * .485); g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); g.translate(x, y); grad(g, 0, 0, a, b, [[0, "#5f7a86"], [1, "#3f5662"]]); f(a, b); R(g, 0, 0, a, b * .24, "rgba(14,20,32,.62)"); T(g, t, a / 2, b * .125, b * .2, "#e8f4ff", { b: 800 }); g.restore(); }, car = (a, b, c) => { RR(g, a * .2, b * .58, a * .6, b * .22, b * .06, c); RR(g, a * .32, b * .42, a * .36, b * .2, b * .05, c); [.33, .67].forEach(x => O(g, a * x, b * .82, b * .08, "#20242e")); }; cell(0, "大門", (a, b) => { R(g, a * .3, b * .3, a * .4, b * .6, "#a8c4cf"); R(g, a * .49, b * .3, a * .02, b * .6, "#3f5662"); }); cell(1, "電梯", (a, b) => { R(g, a * .32, b * .3, a * .36, b * .62, "#b4bec8"); R(g, a * .49, b * .3, a * .02, b * .62, "#5f6a78"); }); cell(2, "B1", (a, b) => { [.24, .5, .76].forEach(x => R(g, a * x, b * .5, a * .02, b * .44, "#d8dce0")); }); cell(3, "B2", (a, b) => { [.1, .9].forEach(x => R(g, a * x, b * .5, a * .02, b * .44, "#d8dce0")); car(a, b, "#b9c0c8"); }); };
  const GATELOG = (g, w, h) => { R(g, 0, 0, w, h, "#f4f8fc"); R(g, 0, 0, w, h * .17, "#2f5a94"); T(g, "門禁紀錄　11/27", w / 2, h * .09, h * .11, "#ffffff", { b: 900 }); ["08:52 進", "21:18 出", "22:36 進", "23:38 出"].forEach((t, i) => { if (i === 1 || i === 2) R(g, w * .06, h * (.23 + i * .185), w * .88, h * .165, "#ffe49a"); T(g, t, w / 2, h * (.32 + i * .185), h * .135, "#2b3350", { b: 800 }); }); };
  const lane = i => (t, o) => { const v = Array.isArray(o.gate) ? o.gate[i] : 0; return v || 0; };
  // 片段裡 o.gate＝三個通道各開多少、o.wet＝外面正在下雨
  room("office", "olobby", (k, ph) => {
    const V = k.o.set === "cut", day = !V && ph === 1;
    k.room({ h: 60, wall: { c: LOBBYW, pat: "board", base: CORP, crown: "#ffffff" }, floor: { kind: "tile", c: MARBLE, c2: C3("#cfd6e0", "#cfd5de", "#b4bdca", "#ddd6be"), size: 32, vary: .02 }, doors: { ob2: { kind: "skip" }, ofloor: { kind: "skip" } }, holes: [[200, 230, 0, 48], [244, 274, 0, 46]], lip: V ? 0 : CORP });
    k.doorway(244, 274, 46, { kind: "metal", c: "#8fa0b4", frame: CORP, beyond: "#4a5568", sign: "樓梯 B2", signC: "#2f8a5a", signW: 27 }, "ob2");
    k.at(215, 0, 0, 0, () => F.lift(k, { w: 30, h: 48, deep: 14, c: "#c8d2dc", f: "#8d9aaa", n: "7", to: "ofloor" }));
    k.at(83, 26, 0, 0, () => F.companylogo(k, { w: 100, h: 27, t: "宏軒智能", sub: "讓家聽你的話" })); k.mark("d19_logo", 102, 42, 4); [160, 178].forEach((x, i) => k.at(x, 24, 0, 0, () => { k.use("plain"); k.box(0, 0, .7, 14, 24, 1.4, "=#ffffff", { r: .6, seg: 1 }); k.pic(0, 1, 1.5, 12, 22, (g, w, h) => { grad(g, 0, 0, w, h, i ? [[0, "#ffe0a0"], [1, "#f6b26a"]] : [[0, "#a8d8f8"], [1, "#5fa8e0"]]); RR(g, w * .1, h * .12, w * .8, h * .36, h * .08, "#ffffff"); P(g, [[w * .3, h * .46], [w * .5, h * .46], [w * .34, h * .6]], "#ffffff"); T(g, i ? "吃藥囉" : "開燈！", w / 2, h * .305, w * .23, i ? "#d8703a" : "#2f6fc0", { b: 900 }); O(g, w * .5, h * .84, w * .17, "#ffffff"); O(g, w * .5, h * .81, w * .08, i ? "#f0a04a" : "#4f9ae0"); }, { k: 18 }); }));
    // 刷卡閘門、旁邊貼著的「請勿尾隨進出」
    k.at(103, 0, 30, 0, () => { F.turnstile(k, { n: 4, gap: 17, d: 26, h: 19, open: (t, o) => [0, 1, 2].map(i => lane(i)(t, o)) }); }); k.at(48, 0, 38, 0, () => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [4.6, 0], [4.6, 1], [1, 1.8], [0, 1.8]], "steel", { seg: 20 }); k.rod([0, 1, 0], [0, 20, 0], .7, "steel"); k.tilt(0, 18, 0, 0, -14, 0, () => { k.box(0, 0, 0, 17, 13, 1.2, CORP, { r: .8 }); k.pic(0, 1, .66, 15, 11, LINES("#ffffff", [["請勿尾隨", 1, "#d8342c"], ["進出", 1, "#d8342c"]]), { k: 16 }); }); }); k.mark("d19_gate2", 92, 20, 44);
    // 警衛的桌子：四格監視畫面、門禁電腦、值班簿
    k.at(178, 0, 38, 0, () => { k.use("wood"); k.box(0, 0, 9, 58, 24, 4, CORP, { r: 1.2 }); k.box(0, 23.4, 9.6, 61, 2, 8, "=#f4f6f8", { r: .9 }); S2.forEach(s => k.box(s * 27.4, 0, -4, 3.4, 23, 24, CORP, { r: 1 })); k.box(0, 16, -3, 53, 1.8, 17, "=#e4e9ee", { r: .5 }); k.use("plain"); k.pic(0, 5, 11.1, 34, 13, cut((g, w, h) => T(g, "服務台", w / 2, h * .54, h * .74, "#ffffff", { b: 900 })), { cut: 1, k: 14 }); });
    k.at(160, 25.2, 47, 7, () => F.monitor(k, { w: 25, h: 17.4, draw: QUAD })); k.mark("d19_screens", 153, 40, 50); k.at(199, 25.2, 47.6, -8, () => F.monitor(k, { w: 19, h: 14, draw: GATELOG })); k.mark("doc19_door", 203, 36, 50);
    // 沙發、盆栽、門口的大地墊
    k.at(262, 0, 62, -90, () => F.sofa(k, { w: 46, n: 2, c: C3("#4f86c8", "#5a8cc4", "#3d6fae") })); k.put("table", 236, 66, { w: 18, d: 22, h: 11, c: "#dfe6ee" }); k.put("plant", 16, 12, { kind: "palm", size: .84, pot: "#f4f6f8" }); k.put("plant", 270, 24, { kind: "leaf", size: .8, pot: "#f4f6f8" }); k.use("rug"); k.box(40, 0, 82, 42, .8, 13, C3("#4a5f80", "#53678a", "#384c6a"), { r: .3, seg: 1 });
    ceil(k, 60, 44, day ? .5 : 1, "#f2f7ff"); ceil(k, 165, 44, day ? .5 : 1, "#f2f7ff"); ceil(k, 256, 44, day ? .5 : .9, "#f2f7ff");
    return { ...OFFICEL(day ? 1 : 0), view: 254, stand: { doc19_door: [214, 128], d19_screens: [138, 122], d19_gate2: [92, 122], d19_logo: [32, 82] }, poses: V ? [] : [{ at: [178, 66], x: 180, z: 19, up: 1, head: -4 }] };
  }, o => o.wet ? "w" : "");

  // 七樓：四張桌子排成一排；第三張（螢幕關著、有全家福）是鄭立凡的
  const PLANW = (g, w, h) => { R(g, 0, 0, w, h, "#fcfdfd"); R(g, w * .04, h * .05, w * .92, h * .17, "#e6eefb"); T(g, "v2.3　上線倒數：7 天", w * .5, h * .14, h * .115, "#d8342c", { b: 900 }); T(g, "排程 2.0", w * .06, h * .32, h * .1, "#2f4a8a", { b: 900, a: "left" }); ["自訂音檔", "到時間由音箱播放", "刪除後保留在裝置歷史", "（法規要求）"].forEach((t, i) => { if (i < 3) L(g, [[w * .07, h * (.45 + i * .115)], [w * .095, h * (.48 + i * .115)], [w * .135, h * (.415 + i * .115)]], "#2f9a56", h * .022); T(g, t, w * .17, h * (.45 + i * .115), h * .084, "#2b3350", { b: 700, a: "left" }); }); T(g, "負責人：鄭立凡", w * .07, h * .91, h * .09, "#2b3350", { b: 900, a: "left" }); T(g, "？", w * .84, h * .72, h * .24, "#3f78d8", { b: 900 }); L(g, [[w * .74, h * .82], [w * .95, h * .62]], "#3f78d8", h * .03); L(g, [[w * .75, h * .66], [w * .94, h * .8]], "#3f78d8", h * .03); };
  const CODE = i => (g, w, h) => { R(g, 0, 0, w, h, "#1c2438"); const Q = K.rng(4 + i), c = ["#7fd4ff", "#ffcf6a", "#8ff0b0", "#f0a0c8"]; for (let j = 0; j < 9; j++){ let x = w * (.06 + (Q() * 3 | 0) * .06); for (let q = 0; q < 3; q++){ const a = w * (.08 + Q() * .16); RR(g, x, h * (.08 + j * .1), a, h * .05, h * .02, c[Q() * 4 | 0]); x += a + w * .03; } } };
  // 四扇窗連成一整片夜景（月亮只有一個）
  const CITY4 = (kind, i) => { const f = SKY3.win(kind, "city"), q = (g, w, h) => { g.save(); g.translate(-i * w * 1.04, 0); f(g, w * 4.12, h); g.restore(); }; q.sky = f.sky; return q; };
  room("office", "ofloor", (k, ph) => {
    const day = ph === 1, WHITE = C3("#f0f3f6", "#eef1f4", "#dde2e8", "#f5f0dc"), CARP = C3("#7f95b8", "#879cbc", "#65799a", "#8c9ab0");
    k.room({ h: 58, wall: { c: WHITE, base: CORP, crown: "#ffffff" }, floor: { kind: "carpet", c: CARP, pat: 0 }, win: [121, 171, 221, 271].map((x, i) => ({ x, y: 13, w: 48, h: 42, view: CITY4(day ? "cloudy" : "night", i), frame: "=#7f8da0", nx: 1 })), ways: [{ side: "R", at: [22, 62], H: 48, kind: "hole" }], doors: { olobby: { kind: "skip" } }, lip: CORP });
    k.zone("R", () => k.at(42, 0, 0, 0, () => F.lift(k, { w: 34, h: 48, deep: 14, c: "#c8d2dc", f: "#8d9aaa", n: "7", to: "olobby" })));
    k.at(47, 17, 0, 0, () => F.board(k, { w: 70, h: 39, kind: "white", c: "steel", papers: [[1.8, 1.4, 66.4, 33.6, PLANW]] })); k.mark("o19_board", 68, 36, 3);
    // 四個座位：泡麵碗、能量飲料、便利貼；窗邊那一張只有一杯咖啡、一個相框
    const X = i => 58 + i * 60; [0, 1, 2, 3].forEach(i => { const x = X(i); k.put("desk", x, 34, { w: 54, d: 24, h: Y1, c: "#f4f1e8", l: "side", r: "drawers" }); k.at(x - 4, Y1, 29, 0, () => F.monitor(k, { w: 25, h: 16, draw: i === 2 ? (g, w, h) => { grad(g, 0, 0, w, h, [[0, "#2f3646"], [1, "#1e2432"]]); P(g, [[w * .1, 0], [w * .3, 0], [w * .1, h], [-w * .1, h]], "rgba(255,255,255,.1)"); } : CODE(i) })); k.put("keyboard", x - 4, 39.6, { y: Y1, w: 15, d: 4.8 }).put("mouse", x + 7, 39.6, { y: Y1 }); k.front(() => k.put("office", x + (i % 2 ? 4 : -5), 60, { c: "#39465e", c2: "#4f86c8", ry: 180 + [14, -20, 32, -10][i] })); });
    [[X(0) + 14, 36, 0], [X(0) - 21, 31, 1], [X(1) + 14, 32, 1], [X(3) - 21, 34, 1]].forEach(([x, z, d], i) => k.at(x, Y1, z, i * 40, () => F.ramen(k, { done: d, c: ["#e8503f", "#f0a53a", "#3f8fd0", "#e8503f"][i] }))); [[X(0) + 22, 28, "#2f8a4a"], [X(0) - 21, 42, "#3f6fd8"], [X(1) - 20, 33, "#f0b22a"], [X(1) + 21, 40, "#2f8a4a"], [X(3) + 16, 30, "#3f6fd8"], [X(3) + 21, 34, "#d8403a"]].forEach(([x, z, c]) => k.at(x, Y1, z, 0, () => F.energycan(k, { c }))); k.at(X(1) + 12, Y1, 43, 30, () => F.energycan(k, { c: "#3f6fd8", down: 1 })); sticky(k, X(1) + 5.4, Y1 + 5.6, 31.4, 12, 9.4, ["上線前", "不准請假"], "#ffe26a", -3); k.mark("d19_desks", X(1) + 16, 31, 36);
    k.at(X(2) + 17, Y1, 32, -10, () => F.photo(k, { w: 13, h: 12.6, c: "#c98a4a", draw: (g, w, h) => { warm(g, w, h); bust(g, w * .32, h * .72, h * .27, { skin: "#eec29a", hair: "#2a2226", hs: "short", top: "#4a68a8", glasses: 1 }); bust(g, w * .68, h * .72, h * .27, KIDS[0]); } })); k.at(X(2) - 20, Y1, 36, 0, () => F.papercup(k, { c: "#8a5a3c" }), 1.3); sticky(k, X(2) - 20, Y1 + 1.6, 40.4, 6.6, 5.2, ["22:40", "測試"], "#ffe98a", 4); k.mark("o19_lfdesk", X(2) - 10, 27, 42);
    k.put("cooler", 306, 82, { ry: -90 }); k.put("plant", 14, 78, { kind: "leaf", size: .9, pot: "#f4f6f8" }); k.put("bin", 294, 10, { c: "#7f8ca0", junk: ["#ffffff", "#ffd98a", "#e8705a"] });
    ceil(k, 70, 46, day ? .5 : 1, "#f2f7ff"); ceil(k, 170, 46, day ? .5 : 1, "#f2f7ff"); ceil(k, 266, 46, day ? .5 : 1, "#f2f7ff");
    return { ...OFFICEL(day ? 1 : 0), view: 256, stand: { o19_board: [92, 72], d19_desks: [146, 116], o19_lfdesk: [178, 116] } };
  });

  // B2 停車場：灰色休旅車（看的時候打開後座的門）、菸灰桶、一支一直在閃的燈管、柱子另一邊的監視器
  const GARAGE = { night: () => true, nightL: { key: "#eef4fa", k: .72, sky: "#e2ecf4", land: "#8a92a0", h: .8, env: .55 } };
  const LINES19 = cut((g, w, h) => { [0, .34, .68, 1].forEach(u => R(g, u * (w - w * .012), 0, w * .012, h, "rgba(248,250,246,.92)")); R(g, 0, 0, w, h * .03, "rgba(248,250,246,.92)"); });
  // 片段裡 o.car＝車子的位置 [往左開了多遠, 1＝有亮燈]、o.door＝駕駛座的門、o.coat＝後座有沒有雨衣（0 沒有）
  room("office", "ob2", (k, ph) => {
    const S = k.o.set, V = S === "cut", CON = C3("#b9beb8", "#bbbfba", "#9ca29d", "#c6bfa8"), FL = C3("#9aa19e", "#9ea4a1", "#7f8784", "#aaa592");
    k.room({ h: 56, wall: { c: CON, base: "#3a3f45", dado: { h: 13, c: "#f2c230", kind: "paint", rail: "#2f343a" } }, floor: { kind: "lino", c: FL, vary: .02 }, doors: { olobby: { kind: "skip" } }, holes: [[20, 50, 0, 42]], lip: V ? 0 : "#3a3f45" });
    k.doorway(20, 50, 42, { kind: "metal", c: "#8fa0b4", frame: "#5b6878", beyond: "#cfd8e2", sign: "樓梯 1F", signC: "#2f8a5a", signW: 27 }, "olobby");
    k.use("noline"); for (let i = 0; i < 27; i++) if (i < 1 || i > 4) k.tilt(i * 12 + 4, 0, .8, 0, 0, 28, () => k.box(0, 0, 0, 5, 14.6, .5, "=#2f343a", { r: 0, seg: 1 })); k.pic(140, .14, 48, 236, 62, LINES19, { lay: 1, cut: 1, k: 6 });
    k.at(172, 30, 0, 0, () => { k.use("plain"); k.box(0, 0, .8, 44, 17, 1.6, CORP, { r: 1 }); k.pic(0, 1, 1.7, 42, 15, (g, w, h) => { R(g, 0, 0, w, h, "#2a4a7a"); T(g, "B2", w * .22, h * .54, h * .8, "#ffffff", { b: 900 }); T(g, "宏軒智能", w * .68, h * .34, h * .34, "#ffffff", { b: 800 }); T(g, "員工專用", w * .68, h * .74, h * .3, "#ffd84a", { b: 800 }); }, { k: 14 }); }); k.use("metal"); [48, 52].forEach((y, i) => { const z = 5 + i * 4, c = i ? "=#c8503f" : "=#a8b2ba", r = 1.5 - i * .3, x = 62 + i * 6; k.tube([[x, 62, z], [x, y + 3, z], [x + 3, y, z], [x + 9, y, z]], r, c); k.rod([x + 8, y, z], [k.w, y, z], r, c); });
    // 別人的白色小車、你要找的灰色休旅車
    k.at(48, 0, 62, 0, () => F.car(k, { c: "#f6f8fa", plate: "AXR-3817" }), .9);
    { const open = opened(k, "o19_raincoat", "look", 124, 88, 30), g = k.part(0, 0, 0, () => k.at(150, 0, 48, 180, () => F.opencar(k, { suv: 1, c: C3("#a4adb6", "#a8b0b8", "#868f99", "#7c8794"), inn: "#4a5060", seat: "#b9b2a4", plate: "BKL-5206", open: (t, o) => o.door || 0, rear: t => V ? 0 : open(t), inside: q => { const c = q.part(0, 0, 0, () => { q.at(-11.6, 5.3, -3.4, 90, () => F.slickpile(q, { w: 15, d: 7.4, h: 7.4, c: SLICK })); q.tilt(-13, 5.4, 6.6, 0, 9, -8, () => F.brolly(q, { h: 23, c: "=#262a36" })); }); show(c, o => !V || o.coat !== 0)(q); q.at(1, 10.4, 7.2, 0, () => { q.use("plain"); q.box(0, 0, 0, 9.4, .9, 7, "=#2b3040", { r: .5 }); q.ball(-3.6, .9, 2.2, .7, .3, .7, "=#7f8a9c", { a: 10, b: 6 }); }); } }))); if (V) k.tick((t, o) => { const c = o.car || [0, 0]; g.position.x = -c[0]; }); }
    k.mark("o19_raincoat", 160, 21, 60);
    // 柱子、菸灰桶（最上面四根都只抽了一半）、監視器
    k.at(236, 0, 20, 0, () => F.parkpillar(k, { t: "C7" })); k.at(211, 0, 26, 0, () => { F.cigurn(k, { h: 21, r: 6.4 }); k.use("plain"); [[-2.6, 1, -16], [-.6, 2.4, 10], [1.8, 1.4, -8], [3, -.8, 22]].forEach(([x, z, a]) => k.tilt(x, 21, z, 0, 0, a, () => { k.rod([0, 0, 0], [0, 4.4, 0], .5, "=#ffffff"); k.rod([0, 0, 0], [0, 1.4, 0], .54, "=#e8a24a"); })); }); k.mark("o19_ashtray", 211, 27, 30); k.at(268, 42, 0, 0, () => F.cam(k, { turn: 34 })); k.mark("d19_b2cam", 268, 47, 6);
    // 天花板的燈管：有一支一直在閃
    k.hang(() => { [[70, 0], [180, 0], [286, 1]].forEach(([x, bad]) => { k.use("metal"); k.box(x, 55, 40, 40, 1.4, 4, "=#c8d0d6", { r: .3, seg: 1 }); const on = k.part(x, 53.6, 40, () => k.box(0, 0, 0, 36, 1.4, 2.2, "#f4fbff", { r: .5, seg: 1, mat: "glow" }), { cast: false }); if (bad) k.tick(t => { const u = t % 2.7; on.visible = u < .9 || (u > 1 && u < 1.08) || u > 1.5; }); }); });
    ceil(k, 70, 44, .9, "#f0f7ff"); ceil(k, 180, 44, .9, "#f0f7ff"); ceil(k, 280, 44, .6, "#f0f7ff");
    return { ...GARAGE, view: 256, stand: { o19_raincoat: [124, 144], o19_ashtray: [196, 104], d19_b2cam: [290, 76] }, tags: { olobby: [35, 50, 3] } };
  });
})();
