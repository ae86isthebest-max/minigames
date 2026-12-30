/* =========================================================
   第 34 集（3D）：警察局三樓的督察組會議室（第 35、37 集還會來）、一樓值班台、收發室、食堂、B1 證物室前台和 C 區、舊碼頭的路口、冰店、舊碼頭
   先試人物造型，房間在下面
   ========================================================= */
(() => {
  const { sh } = K, { C3, sheet, cut, sitz, cast, opened, around, rig, ceil, pinned, sticky, scrib, doormat } = NOTE3, room = NOTE3.room("three"), got = NOTE3.got, F = FURN, { R, RR, O, P, L, T, V: grad } = ART2D, LINES = ART2D.lines, D = Math.PI / 180, S2 = [-1, 1], Y1 = NOTE3.Y1, PD = CG3.pd14, W34 = EP34.looks;
  LOOK3.tailor(EP34, { cai: "zip", caiC: "zip", caiH: "zip", huang: "zip", huangC: "zip" });
  // 阿霞姨的圍裙：珊瑚色（橘色在五種畫風裡和你的外套太像）；兩頂機車的安全帽
  const lookOf = id => (EP34.suspects.find(q => q.id === id) || {}).look; if (lookOf("xia")) lookOf("xia").d3 = { ...(lookOf("xia").d3 || {}), apron: "=#ef8a74" };
  [lookOf("cai"), W34.caiC, W34.caiH].forEach(q => { if (q) q.d3 = { ...(q.d3 || {}), coat: "=#c8a870" }; });
  if (W34.huangC) Object.assign(W34.huangC, { hat3: "moto" }); if (W34.caiH) Object.assign(W34.caiH, { hat3: "moto" });

  /* =========================================================
     3F 督察組會議室：包著隔音棉的門、快兩分鐘的鐘、拉下來的百葉窗、白板、矮櫃上自己的傳真機、長會議桌、許知夏的電腦桌
     v＝{ board 白板上的圖, blind 百葉窗拉下多少, view 窗外, fax 傳真機上的紙, pc 許知夏螢幕上的圖, table(k, 桌面高) 桌上的東西, desk(k, 桌面高) 電腦桌上別的東西, chairs:0 桌子後面不放椅子, door 門別的樣子（例如 { stay } 開著）, more(k), ids { board clock blinds door fax }（0＝沒有這顆星星）, stand, poses }
     ========================================================= */
  const PD34 = CG3.pd34 = {}, WALLM = { ...C3("#efe9d9", "#ece7da", "#d3d0c3", "#f1ead6"), block: "=#efe8d4" }, SLATE = C3("#7288a6", "#788aa6", "#50647f", "#6a81a4"), SLATED = C3("#465a76", "#4d5f78", "#334256", "#435878"), VIN = C3("#c9d0d9", "#cdd3da", "#aeb6c1", "#d2d5db"), TABLE = C3("#dcb588", "#d9b78f", "#c09a6c", "#e0b98a");
  const MLIGHT = { night: () => false, dayL: { key: "#fff6e6", k: .92, sky: "#eef0f4", land: "#a9a6a4", h: .9, env: .62 } }, TZ = 53;
  PD34.meet = (k, ph, v = {}) => {
    const CLIP = k.o.clip, ID = v.ids || {}, mark = (n, ...q) => { if (ID[n]) k.mark(ID[n], ...q); };
    k.room({ h: 60, wall: { c: WALLM, base: SLATED, dado: { h: 16, c: SLATE, kind: "paint", rail: SLATED } }, floor: { kind: "tile", c: VIN, size: 20, vary: .035 }, gap: [[130, 174]], lip: SLATED, win: [{ x: 171, y: 20, w: 60, h: 33, view: v.view || ART2D.carpark34("day"), frame: "#e3e6ea", nx: 2, blind: v.blind ?? 1, blindC: "#ece8dc" }], ways: [{ side: "T", at: [272, 296], H: 45, kind: "flat", c: SLATE, frame: SLATED, hinge: "r", deep: CLIP ? 26 : 3, beyond: "#d4d8dc", leaf: (z, w, h) => z.at(-1.6, 1.6, -.3, 0, () => F.foam34(z, { w: w - 6.4, h: h - 4 })), ...(CLIP ? { to: "hall" } : {}), ...(v.door || {}) }], ...(CLIP ? { lip: 0 } : {}) }); mark("door", 281, 33, 3);
    // 白板：下面的筆槽放著三支筆和一塊板擦
    k.put("board", 70, 1.6, { y: 18, w: 86, h: 40, kind: "white", c: "#c3ccd3", papers: [] }); k.pic(70, 20, 3.7, 82, 36, v.board || ART2D.grid34(k.o.done), { k: 13 }); k.at(70, 18.6, 5, 0, () => { k.use("plain"); [["#2f4aa8", -20], ["#d8332a", -13], ["#2b2f3c", -6]].forEach(([c, x]) => { k.rod([x, .5, 0], [x + 4.6, .5, 0], .55, "=" + c, { seg: 8 }); k.rod([x + 4.6, .5, 0], [x + 6, .5, 0], .5, "=#f4f4f0", { seg: 8 }); }); k.box(12, 0, 0, 7, 1.7, 2.4, "=#4a5a78", { r: .5 }); }); mark("board", 92, 45, 5);
    // 督察組的鐘：比樓下的快兩分鐘
    k.at(125, 41, 0, 0, () => F.wallClock(k, { r: 6.8, c: SLATED, fast: 2 })); mark("clock", 125, 48, 3); mark("blinds", 163, 38, 3);
    // 矮櫃：自己的傳真機、一疊紙、一盆小小的仙人掌
    k.put("cabinet", 230, 8, { w: 48, d: 14.6, h: 16, rows: [[1, 3, "d"]], c: C3("#c79a6a", "#c99f74", "#a97c50") }); k.at(231, 16, 8, 0, () => F.fax(k, { c: "#ece8dc", draw: v.fax || ART2D.faxback34 })); mark("fax", 231, 27, 9); k.put("paper", 250, 8, { y: 16, w: 9, d: 11, n: 7 }); k.put("plant", 212, 7, { y: 16, size: .3, kind: "cactus", pot: "#e07a5a" });
    // 許知夏的電腦桌：靠著左邊的牆
    k.at(15, 0, 38, 90, () => F.desk(k, { w: 46, d: 23, h: Y1, c: C3("#e8dcc6", "#e6dcc9", "#cbbda4"), l: "drawers", r: "legs" })); k.at(12, Y1, 28, 54, () => F.monitor(k, { w: 27, h: 18, draw: v.pc || ART2D.print34 })); k.at(21, Y1, 39, 96, () => F.keyboard(k, {}), .9); k.at(22, Y1, 48.6, 90, () => F.mouse(k, {})); if (v.desk) v.desk(k, Y1); if (!CLIP) k.at(43, 0, 37, -100, () => F.office(k, { c: "#4a6ea8", c2: "#7f9fce" }));
    // 長會議桌；椅子都在後面那一邊
    k.put("table", 151, TZ, { w: 162, d: 24, h: 17, c: TABLE, inset: 9 }); if (v.chairs !== 0) [106, 146, 186].forEach(x => k.at(x, 0, TZ - 17, (x - 146) * -.12, () => F.confchair(k, { c: C3("#7288a6", "#788aa6", "#50647f") }))); if (v.table) v.table(k, 17);
    // 牆角：衣帽架、鐵櫃、盆栽
    k.put("coatstand", 12, 7, { list: ["#5a677e"], boots: 0 }); [[57, ["調卷", "來文", "歸檔"]], [75, ["風紀", "陳情", "其他"]]].forEach(([z, t]) => k.put("filecab", 294, z, { ry: -90, w: 17, d: 15, h: 31, n: 3, t, c: "#8b9aac" })); k.front(() => k.put("plant", 13, 79, { size: .85, kind: "leaf", pot: "#5f7698", seed: 5 }));
    ceil(k, 76, 44, .9, "#fffaf0"); ceil(k, 224, 44, .9, "#fffaf0");
    k.tall(() => { k.put("acIn", 172, 0, { y: 63, w: 40 }); k.use("plain"); k.box(70, 63, 3, 90, 5, 5.4, "=#e6eaee", { r: 1.4 }); k.box(70, 61.6, 3.2, 84, 1.6, 1.6, "=#4a566a", { r: .5, seg: 1 }); k.box(240, 64, .8, 46, 9.6, 1.4, SLATED, { r: .6 }); k.pic(240, 64.8, 1.6, 43, 8, (g, w, h) => { R(g, 0, 0, w, h, k.c(SLATED)); T(g, "督 察 組", w / 2, h * .54, h * .74, "#f4e2b0", { b: 900 }); }); });
    if (v.more) v.more(k, CLIP);
    return { ...MLIGHT, fit: 118, stand: v.stand || {}, poses: v.poses || [] };
  };

  /* ---------- 第 34 集：白板上三個名字、四件事、十二個空格；桌上照順序攤開的文件；下午多了一個藍色的箱子 ----------
     k.o.pm＝下午、k.o.usb＝隨身碟插在許知夏的電腦上（五則簡訊）、k.o.tel＝電信局傳回來的三頁 */
  const ROAM = o => !o.clip && !o.cast && !o.people, PM = (o, ph) => o.pm ?? ph > 0, USB = o => !!(o.usb ?? (ROAM(o) && got("e34_he"))), TEL = o => !!(o.tel ?? (ROAM(o) ? got("e34_telecom") : o.phase > 0 || o.pm));
  const usbstick = (k, x, y, z, ry) => k.at(x, y, z, ry, () => { k.use("plain"); k.box(0, 0, 0, 5, 1.5, 2.2, "=#3a6ad8", { r: .5 }); k.use("metal"); k.box(3.2, .25, 0, 1.8, 1, 1.5, "steel", { r: .1, seg: 1 }); });
  const meet34 = (k, ph, q = {}) => {
    const pm = PM(k.o, ph), usb = USB(k.o), tel = TEL(k.o) && pm;
    return PD34.meet(k, ph, { board: ART2D.grid34(k.o.done), blind: pm ? .4 : 1, view: pm ? ART2D.carlow34("day") : ART2D.carpark34("rain"), pc: usb ? ART2D.sms34 : ART2D.print34, ids: { board: "o34_board", clock: "d34_clock", blinds: "d34_blinds", door: "d34_door", fax: "o34_fax" }, chairs: k.o.chairs ?? q.chairs, door: q.door, more: q.more,
      desk: (z, Y) => { z.at(20, Y, 56.4, 74, () => F.cup(z, { c: "#8fb8e8", fill: "#c98a4a" })); if (!q.zh) z.at(13, Y, 50, 84, () => { z.use("paper"); z.box(0, 0, 0, 10, .4, 7.4, "=#fffefa", { r: .05, seg: 1 }); z.pic(0, .44, 0, 9.4, 7, ART2D.cardprint34, { lay: 1, k: 26 }); }); if (usb) usbstick(z, 23, Y, 25, -20); z.mark("doc34_sms", 14, Y + 20, 31); },
      table: (z, Y) => {
        if (pm) z.at(85, Y, TZ, 6, () => F.bluebox34(z, {})); z.mark("doc34_post", 85, Y + 15, TZ + 5);
        sheet(z, 107, Y + .1, TZ + 1, -4, 12.4, 16.4, ART2D.report34, "=#fffefa"); z.mark("o34_report", 107, Y + 6, TZ + 2); z.at(125, Y, TZ + 1, 4, () => F.clearfile34(z, {})); z.mark("doc34_slip", 125, Y + 6, TZ + 2);
        z.at(148, Y, TZ + .6, -1, () => F.binder34(z, {})); z.mark("doc34_keys", 148, Y + 7, TZ + 2); z.at(184, Y, TZ + 1, 3, () => F.manila34(z, {})); z.mark("doc34_retire", 184, Y + 6, TZ + 2);
        z.at(206, Y, TZ, -5, () => F.papertray34(z, { draws: tel ? [ART2D.calls34(2), ART2D.calls34(1), ART2D.calls34(0)] : [] })); z.mark("doc34_calls", 206, Y + 9, TZ + 3);
        z.at(223, Y, TZ - 5, 20, () => F.thermos(z, { c: "#3f6fb0" })); [[219, 5], [226, 4], [222.6, 8.6]].forEach(([x, e], i) => z.at(x, Y, TZ + e, i * 40, () => F.papercup(z, { c: "#ffffff", fill: "#a8642e" }), .9));
      },
      stand: { o34_board: [54, 86], doc34_post: [84, 138], o34_report: [107, 138], doc34_slip: [125, 138], doc34_keys: [148, 138], doc34_retire: [182, 138], doc34_calls: [205, 138], doc34_sms: [48, 126], o34_fax: [232, 88], d34_door: [282, 86], d34_clock: [136, 80], d34_blinds: [168, 80] },
      poses: k.o.clip ? [] : [{ at: [104, 70], x: 121, z: 13, head: -46, turn: 14 }, { at: [262, 96], x: 262, z: 38, head: -34 }, { at: [40, 94], x: 43, z: 37, up: k.v(2, .6), head: -100, turn: 40 }, { at: [198, 68], x: 197, z: 13, head: 14 }] });
  };
  // 早上：周振邦推門進來（第一句站在門口，之後走到桌邊，把指紋卡放在桌上；最後黎光耀把卡收進資料夾）
  const ZHOU34 = o => cast(o, "zhou") && !cast(o, "wu"), COURT34 = o => cast(o, "li") && cast(o, "ye") && cast(o, "wu");
  const ZSEAT = n => ({ _you: { x: 95, z: 77, head: 56 }, li: { x: 126, z: 14, head: 34, hold: n > 3 && "stand+hold@book/#e8c98c" }, zhou: n ? { x: 250, z: 48, head: -72, hold: n === 1 && "stand+put" } : { x: 283, z: 13, head: -34 } });
  // 最後推理：黎光耀站在白板旁邊、小吳站在窗前、葉晴在桌子右邊，你在桌子左邊
  const SEATS34 = { li: { x: 128, z: 14, head: -8 }, wu: { x: 180, z: 14, head: -12, mood: "worried" }, ye: { x: 247, z: 44, head: -46, hold: "stand+write@notebook" }, _you: { x: 70, z: 75, head: 42 } };
  const card34 = k => { const g = k.part(0, 0, 0, () => k.at(226, 17, TZ + 5, -12, () => { k.use("plain"); k.box(0, 0, 0, 13, .5, 9.4, "=#fffefa", { r: .05, seg: 1 }); k.pic(0, .56, 0, 12.4, 8.8, ART2D.cardprint34, { lay: 1, k: 28 }); })); k.tick((t, o) => { const n = o.line ?? 0; g.visible = n > 0 && n < 4; }); };
  room("police", "meet", (k, ph) => { const Z = ZHOU34(k.o), V = COURT34(k.o); return { ...meet34(k, ph, Z ? { chairs: 0, zh: 1, door: { to: "hall", stay: .82, deep: 26 }, more: card34 } : V ? { chairs: 0 } : {}),
    dress: (p, o) => { const s = ZHOU34(o) ? ZSEAT(o.line ?? 0)[p.id] : COURT34(o) ? SEATS34[p.id] : null; if (!s) return null; const { z, hold, ...at } = s; return { ...at, y: 60 + z, talking: p.act === "talk", ...(hold && p.act === "idle" ? CLIP3.pose(hold, p.L) : {}) }; },
    shot: (ppl, o) => ZHOU34(o) ? { x: 176, y: 60 + 40, w: 282, pitch: 18, up: 16 } : COURT34(o) ? { x: 150, y: 60 + 42, w: 272, pitch: 17, up: 17 } : NOTE3.TITLE(o) ? { x: 148, y: 60 + 50, w: 290, pitch: 25, up: 9 } : null }; }, o => [o.pm === undefined ? "" : o.pm ? "p" : "a", USB(o) ? "u" : "", TEL(o) ? "t" : "", o.done ? "d" : "", o.chairs === 0 ? "c" : "", ZHOU34(o) ? "z" : COURT34(o) ? "v" : ""].join(""));

  /* =========================================================
     一樓：值班台（和第 14 集同一間）、收發室、食堂
     ========================================================= */
  const OAK = C3("#b98056", "#bb8763", "#96653f"), OAKF = C3("#7a5238", "#80593f", "#5f3f2b"), PAGE = "=#fffefa";
  room("police", "lobby", (k, ph) => {
    const RM = PD.lobby(k, ph, { night: !!k.o.night, chain: 0, lift: "meet", note: 0, chair: 74, bench: k.o.clip ? 0 : [36, 65, 3], plants: k.o.clip ? [188] : undefined, ids: { board: 0, clock: "d34_clock1", cam: 0, sign: "d34_stairs" }, tags: { evoffice: [266, 10, 66] },
      doors: { mail: k.o.clip ? { kind: "skip" } : { kind: "panel", c: OAK, frame: OAKF, H: 43, x: 132, w: 24, sign: "收發室", signC: "#8a5a34", signW: 21, beyond: "#efe4c8" }, canteen: { kind: "panel", c: OAK, frame: OAKF, H: 44, sign: "食堂", signC: "#4f7a4a", signW: 18, beyond: "#e8ecd2" } },
      board: q => { pinned(q, 24.6, 29.4, 16.4, 20.6, ART2D.auditnotice33, -1.5, 3.2); pinned(q, 44, 30.6, 16, 19, ART2D.retsvc34, 1.6, 3.2); pinned(q, 34.4, 21.2, 27, 7.4, ART2D.pork34, -.6, 3.3); q.mark("o34_board1", 44, 44, 4); },
      desk: (q, Y, night) => { if (!q.o.clip) q.at(76, Y, 27, 14, () => F.monitor(q, { w: 27, h: 17, draw: ART2D.lobbycam34 })); q.mark("cctv34_lobby", 78, 34, 36); if (night) q.light(76, 32, 36, { c: "#9ad0ff", k: .25, gc: "#9ad0ff", s: 50, a: .2 }); if (!q.o.clip) q.at(73, Y, 38.4, 8, () => F.keyboard(q, {}), .8);
        q.put("ledger", 114, 33, { y: Y, w: 27, d: 17, c: "#2f4a7a", l: ART2D.nightlog34(0), r: ART2D.nightlog34(1) }); q.mark("doc34_night", 114, 26, 36); q.put("pen", 131, 37, { y: Y, ry: 24, c: "blue" }); q.put("phone", 147, 31, { y: Y, c: "#2f3a52" }); q.at(97, Y, 30, 0, () => F.cup(q, { c: "#8fb8d8", fill: "#8a5a2a" })); q.put("deskplate", 162, 38, { y: Y, w: 13, t: "值班" }); },
      stand: { cctv34_lobby: [84, 116], doc34_night: [112, 116], o34_board1: [54, 82], d34_clock1: [176, 72], d34_stairs: [218, 122], d34_glass: [150, 126] },
      poses: k.o.clip ? [] : [{ at: [116, 66], x: 93, z: 11, up: 7, head: 8 }] });
    // 大門的地墊：早上的雨打濕了；旁邊的傘桶插著兩把傘
    if (!k.o.clip){ k.at(150, 0, 82, 0, () => { k.use("plain"); [[-9, 1, 7.4, 3.4], [5, -1.6, 9, 3.6], [14, 2.6, 3.6, 2]].forEach(([x, z, a, b]) => k.turn(x, 1.5, z, [[0, 0], [1, 0], [.9, .14], [0, .16]], k.c({ toy: "=#3f4c66", paper: "=#46526a", comic: "=#404e70", _: "=#323d54" }), { seg: 28, round: 1, sx: a, sz: b })); k.pic(0, .1, 0, 84, 34, cut((g, w, h) => { [[.2, .3, .1], [.15, .62, .07], [.8, .24, .09], [.86, .55, .06], [.72, .1, .055], [.28, .1, .06], [.5, .08, .07], [.33, .9, .06], [.68, .92, .07]].forEach(([x, y, r]) => { g.save(); g.translate(w * x, h * y); g.scale(1, .55); const G = g.createRadialGradient(0, 0, 0, 0, 0, w * r); G.addColorStop(0, "rgba(86,112,156,.42)"); G.addColorStop(.72, "rgba(86,112,156,.36)"); G.addColorStop(1, "rgba(86,112,156,0)"); g.fillStyle = G; g.beginPath(); g.arc(0, 0, w * r, 0, 7); g.fill(); g.restore(); }); }), { lay: 1, cut: 1, k: 8 }); }); k.mark("d34_glass", 150, 5, 81); k.front(() => k.put("umbrellas", 199, 80, { list: ["#d8564a", "#f0c94a"] })); }
    // 左邊牆角的監視器（對著大門和值班台）；片段：正面的牆，兩扇玻璃的自動門（房間的 o.gate 0～1）、外面的停車場
    if (!k.o.clip) k.put("cam", 9, 1, { y: 47, turn: 38, s: .95 }); else gate34(k);
    return RM;
  }, o => o.night ? "n" : "");
  function gate34(k){
    const FR = C3("#8b98a8", "#939fac", "#6f7d8d");
    k.at(150, 0, k.d, 180, () => {
      k.wallRun({ a: -160, b: 160, h: 88, t: 7, c: C3("#f4ead0", "#f5ecd6", "#e4d8ba"), base: C3("#7a5238", "#80593f", "#5f3f2b"), dado: { h: 20, c: C3("#d6bb92", "#d9c09a", "#bfa276"), kind: "panel", rail: C3("#a87a4c", "#ad8156", "#86603a") }, open: [[-29, 29, 0, 48]] });
      k.use("metal"); S2.forEach(s => k.box(s * 29.4, 0, -3.4, 3.4, 49, 8.6, FR, { r: .5 })); k.box(0, 47, -3.4, 62, 3.4, 8.6, FR, { r: .5 });
      S2.forEach(s => { const g = k.part(0, 0, -3.4, () => { k.box(s * 14, 1.4, 0, 27, 44, .5, "#cfeaf5", { r: .1, seg: 1, mat: "glass" }); k.use("metal"); [1.1, 26.9].forEach(x => k.box(s * x, .6, 0, 1.7, 46, 1.4, FR, { r: .3, seg: 1 })); [.6, 45].forEach(y => k.box(s * 14, y, 0, 27, 1.7, 1.4, FR, { r: .3, seg: 1 })); k.use("plain"); k.box(s * 14, 23, .5, 14, 3, .3, "=#5f93cf", { r: .2, seg: 1 }); }, { cast: false }); k.tick((t, o) => { g.position.x = s * 24 * (o.gate || 0); }); });
      k.at(0, 51.4, .4, 0, () => F.exitlamp(k, { w: 20, h: 7.6, t: "出口" }));
      k.box(0, -.4, -46, 360, .5, 78, "=#a9afb4", { r: 0, seg: 1, mat: "plain" }); [-60, -20, 20, 60].forEach(x => k.box(x, .1, -56, 1.6, .2, 40, "=#eef0ea", { r: 0, seg: 1, mat: "plain" }));
      k.pic(0, -2, -86, 420, 120, SKY3.far("day", "city"), { lit: 1, far: 1, k: 4 });
    });
  }

  /* ---------- 1F 收發室：一整面牆的小鐵櫃（0611 號開著）；左邊是櫃台和分信的格子；右邊牆角兩個包裹、牆上的告示；長椅（下午：翻過來的安全帽、摺好的報紙） ----------
     k.o.helmet＝安全帽在長椅上 */
  const MAILW = { ...C3("#f3ead2", "#f0e8d4", "#d8ccac", "#f5ebcc"), block: "=#f2e8cc" }, MAILD = C3("#b58a62", "#b7916e", "#94704c"), MAILB = C3("#8a5f44", "#8d674e", "#6b4833");
  room("police", "mail", (k, ph) => {
    const CLIP = k.o.clip, HEL = k.o.helmet ?? ph > 0, CB = C3("#c79a6a", "#c99f74", "#a97c50");
    k.room({ h: 58, wall: { c: MAILW, base: MAILB, dado: { h: 14, c: MAILD, kind: "panel", rail: MAILB } }, floor: { kind: "tile", c: C3("#d9c8a8", "#dacbb0", "#c0ae8c", "#ecdcb8"), c2: C3("#cdb994", "#cfbd9e", "#b39f7c", "#dfcda4"), size: 17, vary: .03 }, gap: [[108, 148]], lip: MAILB, ...(CLIP ? { lip: 0 } : {}) });
    k.at(135, 2.6, 0, 0, () => F.mailwall34(k, {})); k.mark("o34_mailbox", 153, 30, 9);
    // 櫃台：領信的簿子（轉過來朝外）、小磅秤、一盤還沒有分的信
    k.put("counter", 38, 31, { w: 72, d: 16, h: 21, cab: CB, c: C3("#e2c08e", "#e0c298", "#c6a270"), faces: 4 }); k.put("ledger", 40, 32, { y: 21, w: 25, d: 14, c: "#8a4a3a", l: ART2D.mailbook34(0), r: ART2D.mailbook34(1) }); k.mark("doc34_mail", 40, 26, 33); k.at(56, 21, 36, 24, () => F.pen(k, { c: "#2b3444" })); k.at(64, 21, 31, 0, () => F.digiscale(k, { w: 12, d: 10, t: "0.0 g" })); const ENV = ["=#fffefa", "=#f3e2bd", "=#dfe8f4", "=#fffefa", "=#f6e9d0"]; k.at(15, 21, 31, 4, () => { k.use("plain"); k.box(0, 0, 0, 17, 1, 12, CB, { r: .3, seg: 1 }); S2.forEach(s => { k.box(s * 8.2, 0, 0, .8, 3, 12, CB, { r: .2, seg: 1 }); k.box(0, 0, s * 5.8, 17, 3, .8, CB, { r: .2, seg: 1 }); }); k.use("paper"); ENV.forEach((c, i) => k.at((i - 2) * .8, 1.2 + i * .7, (i % 3 - 1) * .5, (i - 2) * 5, () => { k.box(0, 0, 0, 12.6, .5, 7.6, c, { r: .05, seg: 1 }); if (i === 4){ k.box(4.4, .5, -2, 2, .16, 2.4, "=#d8564a", { r: .05, seg: 1 }); [0, 1].forEach(j => k.box(-1.4, .5, .4 + j * 1.6, 5.6, .14, .6, "=#6a7488", { r: .05, seg: 1 })); } })); });
    // 櫃台後面：分信的格子（下面一張矮桌）
    k.put("table", 31, 6, { w: 50, d: 11, h: 21, c: CB }); k.at(31, 21, 5.4, 0, () => F.sortrack34(k, { w: 48, h: 28 }));
    // 櫃台邊的垃圾桶：撕開的信封、一本還包著塑膠套的月刊
    k.at(86, 0, 36, 0, () => { F.bin(k, { c: "#7f93a8", h: 14, r: 6, junk: [] }); k.use("paper"); [[-2.4, .6, -14, 24], [2.8, -1.4, 20, -30], [.6, 2.6, 40, 8]].forEach(([x, z, ry, rz], i) => k.tilt(x, 12.4 + i * .5, z, ry, -24, rz, () => { k.box(0, 0, 0, 7.6, 5, .5, ["=#fffefa", "=#f3e2bd", "=#dfe8f4"][i], { r: .05, seg: 1 }); k.box(-1.6, 4.9, 0, 3.2, 1.4, .4, ["=#fffefa", "=#f3e2bd", "=#dfe8f4"][i], { r: .05, seg: 1, rz: 14 }); })); k.tilt(.4, 11.4, -2, 12, -16, -12, () => { k.box(0, 0, 0, 7, 9.4, .7, "=#fffefa", { r: .05, seg: 1 }); k.pic(0, .2, .42, 6.6, 9, ART2D.monthly34, { k: 26 }); k.use("plain"); k.box(0, -.3, 0, 7.9, 10.6, 1.4, "=#e8f4fb", { r: .2, seg: 1, mat: "glass" }); }); }); k.mark("d34_bin", 86, 21, 36);
    // 右邊的牆：信箱的告示；下面兩個沒有人領的包裹
    k.at(231, 27, 0, 0, () => { k.use("wood"); k.box(0, -1, .7, 28, 24, 1.4, MAILB, { r: .5 }); k.pic(0, 0, 1.5, 25.6, 21.6, ART2D.retbox34, { k: 18 }); }); k.mark("d34_notice", 231, 45, 3);
    k.at(230, 0, 10, -3, () => { F.parcel34(k, { w: 32, d: 15, h: 11, i: 1, ground: 1 }); k.at(-2, 11, 0, 7, () => F.parcel34(k, { w: 23, d: 11, h: 7.4, i: 0, string: 1 })); }); k.mark("d34_parcel", 229, 15, 18);
    // 長椅；帆布的郵袋靠在右邊
    k.put("bench", 184, 55, { w: 78, c: C3("#c79a6a", "#c99f74", "#a97c50"), m: "#5a6a80" }); if (HEL){ k.at(158, 11.7, 55, -14, () => F.helmet34(k, {}), .92); k.at(181, 11.7, 55, 6, () => F.oldnews(k, { w: 15, d: 10 })); } k.mark("o34_helmet", 158, 26, 57);
    k.at(241, 0, 74, 0, () => { const c = k.c({ toy: "=#d9c49a", paper: "=#d6c4a2", comic: "=#dcc696", _: "=#bfa87c" }), A = { seg: 22, round: 1 }; k.blob(0, 0, 24, 20); k.use("fabric"); k.turn(0, 0, 0, [[0, 0], [7, 0], [8.8, 3], [8.6, 9], [6.6, 14], [3.4, 17.4], [3.2, 18.4], [0, 18.4]], c, A); k.turn(0, 17.6, 0, [[3.2, 0], [5.6, 3.4], [5, 4], [2.6, 1], [0, 1]], sh(c, .08), A); k.use("plain"); k.ring(0, 17.8, 0, 3.4, .5, "=#c8453a", { rx: 90, a: 22, b: 6 }); k.pic(0, 4, 8.9, 8, 6, cut((g, w, h) => { T(g, "郵", w / 2, h * .54, h * .9, "#3f8a5a", { b: 900 }); }), { cut: 1, k: 18 }); });
    k.front(() => k.put("plant", 13, 76, { size: .8, kind: "snake", pot: "#c9714c", seed: 4 })); ceil(k, 64, 42, .9, "#fff6e2"); ceil(k, 192, 42, .9, "#fff6e2");
    k.tall(() => { k.put("wallClock", 32, 1, { y: 60, r: 6, c: MAILB }); k.put("acIn", 205, 0, { y: 61, w: 40 }); k.use("wood"); k.box(120, 61, .9, 62, 11, 1.6, MAILB, { r: .5 }); k.pic(120, 62, 1.8, 59, 9, (g, w, h) => { R(g, 0, 0, w, h, k.c(MAILB)); T(g, "收 發 室", w / 2, h * .54, h * .74, "#f8e6b8", { b: 900 }); }); });
    return { ...SKY3.inside("day"), fit: 114, stand: { doc34_mail: [42, 110], o34_mailbox: [178, 84], o34_helmet: [150, 126], d34_notice: [204, 84], d34_parcel: [206, 88], d34_bin: [104, 108] }, poses: CLIP ? [] : [{ at: [20, 68], x: 16, z: 16.4, up: 5, head: 16 }, { at: [196, 100], x: 199, z: 41, head: 10 }] };
  }, o => o.helmet === undefined ? "" : o.helmet ? "h" : "n");

  /* ---------- 1F 食堂：後牆開一個大窗口，裡面是廚房；配菜台（玻璃罩，最右邊是洗碗槽）、菜單、熱水桶、對著大門和車棚的窗戶、
       窗邊的那一桌（桌角一圈一圈的茶漬）、鐘和打鐘的電鈴、刷卡機；兩張長桌 ----------
     k.o.pm＝下午（只剩一點湯） */
  const MESS = { ...C3("#f4eedb", "#f1ebdb", "#dad3bd", "#f6eed6"), block: "=#f2ecd8" }, LEAF = C3("#8fb07c", "#95b285", "#6b8c5a", "#88b07a"), LEAFD = C3("#5f8456", "#668a5e", "#47683f"), WTILE = C3("#eef4f2", "#eef2ef", "#d6dfdc", "#f1f6f4"), GREENC = { c: "#7a5a3e", seat: "#84b472" };
  room("police", "canteen", (k, ph) => {
    const CLIP = k.o.clip, pm = PM(k.o, ph), H0 = 53;
    k.room({ h: 60, wall: { c: MESS, base: LEAFD, dado: { h: 17, c: LEAF, kind: "tile", rail: LEAFD } }, floor: { kind: "check", c: C3("#e6dfc9", "#e6dfcc", "#cfc7ae", "#f2ead0"), c2: C3("#d3dcc0", "#d5dcc5", "#b9c4a4", "#dbe6c0"), size: 18, vary: .03 }, holes: [[8, 132, 0, H0]], lip: LEAFD, ...(CLIP ? { lip: 0 } : {}), win: [{ x: 238, y: 20, w: 78, h: 32, view: ART2D.gateview34(pm ? "day" : "rain"), frame: "#f3efe2", nx: 3 }], doors: { lobby: { kind: "panel", c: OAK, frame: OAKF, H: 44, sign: "值班台", signC: "#3f6fb4", signW: 22, beyond: "#efe4c8" } } });
    // 窗口裡面的廚房：白瓷磚、爐台、冰箱
    k.floor({ kind: "tile", c: C3("#c9d3d2", "#ccd4d2", "#aebab8"), size: 12, x0: 2, x1: 138, z0: -46, z1: .2, y: 0, slab: 0 }); k.use("tile"); k.at(70, 0, -44, 0, () => k.wallRun({ a: -72, b: 72, h: 31, c: WTILE, pat: "tile", pc: sh(k.c(WTILE), -.05), base: "#8a9a98", crown: 0 })); [4, 136].forEach(x => { k.box(x, 0, -15, 4, 47, 14, sh(k.c(WTILE), -.05), { r: 0, seg: 1 }); k.box(x, 0, -33, 4, 31, 22, sh(k.c(WTILE), -.05), { r: 0, seg: 1 }); }); NOTE3.frameway(k, 8, 132, H0, LEAFD);
    k.at(52, 0, -32, 0, () => F.range34(k, { steam: !pm })); k.at(116, 0, -33, 0, () => { const c = k.c({ toy: "=#d2dae2", paper: "=#d5dbe2", comic: "=#d6deea", _: "=#b6c0ca" }); k.use("metal"); k.box(0, 0, 0, 28, 39, 19, c, { r: k.v(2, .8) }); k.use("plain"); [-7, 7].forEach(x => { k.box(x, 2, 9.7, 13, 23, .8, sh(c, .1), { r: .6 }); k.box(x, 26.4, 9.7, 13, 11, .8, sh(c, .1), { r: .6 }); k.box(x + (x < 0 ? 4.6 : -4.6), 15, 10.6, 1.2, 8, 1, "steel", { r: .4, seg: 1 }); }); });
    // 配菜台（後面的阿霞姨在擦玻璃）
    k.at(70, 0, 9.4, 0, () => F.servebar34(k, { low: pm })); k.mark("d34_sink", 121, 28, 12);
    // 菜單、熱水桶
    k.at(158, 20, 0, 0, () => { k.use("wood"); k.box(0, -1.4, .8, 38, 34.6, 1.6, "=#9a6a42", { r: .6 }); k.pic(0, 0, 1.7, 35.4, 31.8, ART2D.menu34, { k: 16 }); k.box(0, -2, 3, 30, 1.2, 3, "=#9a6a42", { r: .4 }); [["=#fffefa", -8], ["=#f08a8a", -2], ["=#fff0a0", 4]].forEach(([c, x]) => k.rod([x, -.4, 3.2], [x + 3.4, -.4, 3.2], .5, c, { seg: 7 })); }); k.mark("o34_menu", 166, 44, 4); k.at(188, 0, 8, 0, () => F.urn34(k, {})); k.mark("d34_urn", 188, 36, 14); k.mark("d34_window", 262, 41, 3);
    // 窗邊的那一桌：桌角一圈一圈的茶漬；右邊那張椅子轉過來，正對著洗碗槽
    k.at(227, 0, 25, 0, () => F.mess34(k, { rings: 1 })); k.mark("o34_seat", 248, 21, 31); [[211, 44, 172], [246, 46, -148]].forEach(([x, z, r]) => k.at(x, 0, z, r, () => F.chair(k, GREENC)));
    // 鐘、打鐘的電鈴、刷員工證的機器（旁邊夾著印出來的紀錄）
    k.at(289, 44.6, 0, 0, () => F.wallClock(k, { r: 5.8, c: LEAFD })); k.at(289, 35.4, 0, 0, () => F.bell34(k, {})); k.at(287, 0, 11, -8, () => F.swipe34(k, {})); k.mark("doc34_meal", 287, 31, 16);
    // 兩張長桌、綠色的椅子、筷子筒；左邊牆角：回收餐盤的推車
    [60, 150].forEach((x, i) => { k.at(x, 0, 53, 0, () => F.mess34(k, { w: 64, d: 19 })); k.at(x - 4 + i * 6, 17, 51, i * 30, () => F.caddy(k, {})); [-15, 15].forEach((u, j) => k.at(x + u, 0, 71, 180 + (i + j) % 2 * 9 - 4, () => F.chair(k, GREENC))); }); k.at(14, 0, 47, 90, () => { F.cart(k, { w: 28, d: 15, h: 24, n: 2, c: "#b9c4d0" }); k.use("plain"); for (let i = 0; i < 4; i++) k.box((i % 2) * .5, 24.4 + i * 1.3, 0, 19, 1, 12, i % 2 ? "=#8fc7a0" : "=#a6d6b2", { r: .9 }); }); k.zone("L", () => k.pic(-47, 37, .5, 26, 8, (g, w, h) => { RR(g, 0, 0, w, h, h * .16, "#4f7a4a"); T(g, "餐盤回收處", w / 2, h * .54, h * .6, "#ffffff", { b: 900 }); }));
    ceil(k, 74, 40, .9, "#fffaf0"); ceil(k, 214, 40, .9, "#fffaf0"); k.tall(() => { k.put("acIn", 238, 0, { y: 62, w: 42 }); k.use("wood"); k.box(70, 62, .9, 54, 11, 1.6, LEAFD, { r: .5 }); k.pic(70, 63, 1.8, 51, 9, (g, w, h) => { R(g, 0, 0, w, h, k.c(LEAFD)); T(g, "員 工 食 堂", w / 2, h * .54, h * .72, "#f6f0cf", { b: 900 }); }); });
    return { ...SKY3.inside("day"), fit: 116, stand: { d34_sink: [122, 92], o34_menu: [146, 86], d34_urn: [180, 84], d34_window: [272, 80], o34_seat: [269, 104], doc34_meal: [270, 92] }, poses: CLIP ? [] : [{ at: [44, 90], x: 50, z: -9, head: 10 }] };
  }, o => o.pm === undefined ? "" : o.pm ? "p" : "a");

  /* =========================================================
     B1：證物室前台、C 區（和第 33 集同一間）
     ========================================================= */
  const PINKSLIP = "=#fffefa", REMIT = () => typeof C34T !== "undefined" && C34T && C34T.has("cz6");
  // 桌子的抽屜拉開一點：裡面一個透明的夾鏈袋，一疊郵局的匯款收據
  const remitdrawer = (k, x, z) => k.at(x, 9.4, z, 0, () => { const c = k.c(C3("#b98a5a", "#bd9066", "#93683f")); k.use("wood"); k.box(0, 0, 0, 17, .8, 9, sh(c, -.1), { r: .2, seg: 1 }); S2.forEach(s => k.box(s * 8.1, 0, 0, .9, 4.6, 9, sh(c, -.06), { r: .2, seg: 1 })); k.box(0, -.4, 4.8, 18, 6, 1.4, c, { r: .6 }); k.use("gold"); k.ball(0, 2.6, 6, 1.2, 1, .9, "gold", { a: 14, b: 10, mat: "gold" }); k.tilt(0, 1.2, -.4, 0, 14, 0, () => { k.use("paper"); [2, 1, 0].forEach(i => k.at((i - 1) * 1.1, i * -.36 + .8, (i - 1) * -.8, (i - 1) * 4, () => { k.box(0, 0, 0, 11, .3, 6.6, PINKSLIP, { r: .05, seg: 1 }); if (!i) k.pic(0, .34, 0, 10.8, 6.4, ART2D.remit34(0), { lay: 1, k: 30 }); })); k.use("plain"); k.box(0, 1.4, 0, 13.4, .16, 7.6, "=#dff0fa", { r: .1, seg: 1, mat: "glass" }); k.box(0, 1.5, -3.7, 13.4, .3, .8, "=#3f8fe0", { r: .1, seg: 1 }); }); });
  // 去年十月的前台（重現用）：前台只有他一個人；桌上一張撕下來的紙。o.slip＝紙條（1 攤開、2 摺起來）
  const office34 = k => { const L = PD.evoffice(k, 0, { front: 0, cam: 0, calendar: 0, faded: 1, jacket: 0, side: 0, ids: { cam: 0, calendar: 0, roster: 0, kettle: 0, jacket: 0, books: 0 }, doors: { cshelf: { kind: "metal", c: PD.METALD, frame: PD.B1D, H: 44, sign: "C 區", signC: "#2f62b8", signW: 24, beyond: "#aebdb8" } },
    desk: (q, Y) => { q.at(34, Y, 27, 8, () => F.monitor(q, { w: 24, h: 16, draw: ART2D.desktop(["#3f6fa8", "#9fc4e4"]) })); q.put("book", 93, 31, { y: Y, ry: -8 }); q.at(104, Y, 33, 0, () => F.cup(q, { c: "#8fb8d8", fill: "#6a4a2c" }));
      const open = q.part(0, 0, 0, () => q.pic(63, Y + .12, 32.5, 14, 19, ART2D.slipbase34, { lay: 1, cut: 1, k: 26 })), row = q.part(0, 0, 0, () => [0, 1, 2].forEach(i => q.pic(63, Y + .16, 32.5, 14, 19, ART2D.sliprow34(i), { lay: 1, cut: 1, k: 26 }))), fold = q.part(0, 0, 0, () => { q.use("paper"); q.box(64, Y, 34, 14, .7, 6.4, "=#fdfcf4", { r: .05, seg: 1 }); }); q.tick((t, o) => { open.visible = o.slip === 1; row.visible = o.slip === 1 && !!o.row; fold.visible = o.slip === 2; });
      q.at(78, Y, 35, 14, () => { q.use("plain"); q.box(0, 0, 0, 9.4, 1.7, 6.4, "=#2f3c66", { r: .5 }); q.box(0, 1.5, 0, 7.6, .4, 4.8, "=#1e2648", { r: .3, seg: 1 }); q.tilt(0, 1.6, -3.2, 0, -66, 0, () => q.box(0, 0, 0, 9.4, 6.4, .9, "=#3a4a80", { r: .4 })); }); } }); return { ...L, stand: {}, poses: [] }; };
  room("police", "evoffice", (k, ph) => {
    if (k.o.old) return office34(k);
    const CLIP = k.o.clip, pm = PM(k.o, ph), RE = k.o.remit ?? (ROAM(k.o) && REMIT());
    return PD.evoffice(k, ph, { chair: 49, cam: 0, calendar: 0, faded: 1, jacket: 0, side: 0, roster: ART2D.duty33, ids: { cam: 0, calendar: 0, roster: "doc34_duty", kettle: "d34_kettle", jacket: 0, books: "doc34_visit" }, doors: { cshelf: { kind: "metal", c: PD.METALD, frame: PD.B1D, H: 44, sign: "C 區", signC: "#2f62b8", signW: 24, beyond: "#aebdb8" } },
      desk: (q, Y) => { q.at(32, Y, 29, 14, () => F.monitor(q, { w: 23, h: 15, draw: ART2D.access33 })); q.at(41, Y, 38, 4, () => F.keyboard(q, {}), .74); q.put("ledger", 66.5, 33, { y: Y, w: 22, d: 15, c: "#3f6a4a", l: ART2D.handbook34(0), r: ART2D.handbook34(1) }); q.mark("doc34_handbook", 67, 22, 36); q.at(71, Y + 1.6, 40, 30, () => F.pen(q, { c: "#2f4aa8" }));
        [[80.4, 38.4, 10], [82, 29, -20]].forEach(([x, z, r]) => q.at(x, Y, z, r, () => F.togocup34(q, {}), 1.06)); q.mark("d34_cups", 80.6, 30, 38); q.at(99.4, Y, 33, 0, () => F.zisha34(q, {}), .9); q.mark("o34_teaset", 100, 28, 33); if (RE) remitdrawer(q, 35, 44); q.mark("o34_remit", 35, 16, 47); },
      more: q => {
        // 鑰匙櫃鎖著；下面的領用簿每一行都多了一個督察組的章
        q.at(133, 22, 0, 0, () => F.keycab33(q, { open: 0 })); q.at(133, 7.4, .5, 0, () => { q.use("wood"); q.box(0, 0, .4, 23, 13, .8, "=#b9824e", { r: .3, seg: 1 }); q.pic(0, .5, .86, 21.6, 11.4, ART2D.keylog34, { k: 24 }); q.use("metal"); q.box(0, 11.6, 1, 5, 1.6, .8, "steel", { r: .3, seg: 1 }); }); q.mark("d34_keycab", 133, 41, 6);
        // 三月的排班表底下，壓著二月的那一張（右下角翹起來）
        q.use("paper"); q.box(167.6, 21.6, 1.01, 42, 28, .04, "=#e9f0fb", { r: 0, seg: 1 }); q.at(181.4, 22, 1.24, 0, () => q.pic(0, 0, 0, 12.6, 8.6, ART2D.febpage34, { k: 26 })); q.plate(0, 0, 1.4, [[174.6, 22.6], [187, 31.2], [177.2, 31.8]], .3, "=#fbfaf2", { bev: 0 });
        // 鐵櫃上層：去年第四季的訪客簿，封面朝外
        q.tilt(258, 34, 16, 0, -13, 0, () => { q.use("plain"); q.box(0, 0, 0, 13, 15.6, 1.8, "=#3f6fb4", { r: .4, seg: 1 }); q.pic(0, .7, .96, 11.6, 14, ART2D.visit34, { k: 24 }); });
        // 深藍色的行李箱：把手上掛著講習的名牌
        q.at(150, 0, 45, -14, () => { F.suitcase(q, { c: "=#26365f", h: 22 }); q.use("plain"); q.tube([[2, 25, 1.4], [4, 23, 3.4], [4.6, 20.6, 4.4]], .3, "=#f4f0e4"); q.tilt(4.8, 13.4, 4.7, 0, -6, -7, () => { q.box(0, 0, 0, 10.4, 7.4, .5, "=#fffefa", { r: .5, seg: 1 }); q.pic(0, .3, .3, 9.8, 6.7, ART2D.course34, { k: 34 }); }); }); q.mark("o34_suitcase", 150, 31, 46);
      },
      stand: { doc34_handbook: [62, 114], d34_cups: [80, 114], o34_teaset: [99, 114], o34_remit: [36, 120], o34_suitcase: [168, 116], d34_keycab: [146, 78], doc34_duty: [170, 74], doc34_visit: [256, 92], d34_kettle: [16, 94] },
      poses: CLIP ? [] : [{ at: [60, 66], act: "write", x: 83, z: 9, head: 8 }, { at: [60, 66], act: "type", x: 49, z: 11 + sitz(k), up: k.v(2, .6), head: -4 }, { at: [124, 96], x: 127, z: 34, head: -18 }] });
  }, o => o.old ? "o" : (o.pm === undefined ? "" : o.pm ? "p" : "a") + ((o.remit ?? (ROAM(o) && REMIT())) ? "r" : ""));

  /* ---------- C 區：C-7 底板上兩道督察組的封條、地上黃膠帶貼的長方形；C-8 最下層的箱子積了厚厚的灰 ---------- */
  // 去年十月（重現用）：o.n＝搬出來幾箱、o.lid＝底板（0 還鎖著、1 靠在旁邊）、o.gone＝最左邊那一個盒子是空的
  const closedcase = (k, i) => { const c = k.c({ toy: "=#3e4458", paper: "=#4a5066", _: "=#2f3444" }); k.use("plain"); k.box(0, 0, 0, 25, 4.6, 16, c, { r: k.v(1.2, .6) }); k.box(0, 4.8, 0, 25, 2.6, 16, sh(c, .06), { r: k.v(1, .5) }); k.use("metal"); S2.forEach(s => k.box(s * 7, 3.2, 8.1, 2.8, 3, .7, "steel", { r: .3, seg: 1 })); k.use("plain"); k.tube([[-3, 2.4, 8], [-2.6, 2, 9.8], [2.6, 2, 9.8], [3, 2.4, 8]], .6, sh(c, .2)); };
  const PLATEC = C3("#c6d0db", "#ccd3dc", "#aeb9c5"), screw34 = k => { k.use("metal"); k.turn(0, 0, 0, [[0, 0], [1.7, 0], [1.5, .8], [0, .9]], "=#e6edf4", { seg: 16, round: 1 }); k.box(0, .88, 0, 2.2, .14, .4, "=#5a6674", { r: 0, seg: 1 }); };
  const STACK34 = Array.from({ length: 14 }, (_, i) => i < 12 ? [264 + (i % 3) * 15.4, (i / 6 | 0) * 11, 62 - ((i % 6) / 3 | 0) * 14.4] : [272 + (i - 12) * 15.4, 22, 54]);
  const inside34 = (k, x, z) => {
    k.use("plain"); k.box(x, .1, z, CG3.pd33.RACKW - 2, .4, 15, "=#39404c", { r: .1, seg: 1 }); [-1, 0, 1].forEach(i => { const X = x + i * 22, shut = k.part(0, 0, 0, () => k.at(X, .5, z + .6, 0, () => closedcase(k, i), .8)); if (i) return; const gone = k.part(0, 0, 0, () => k.at(X, .5, z + .6, 0, () => F.guncase(k, {}), .76)); k.tick((t, o) => { shut.visible = !o.gone; gone.visible = !!o.gone; }); });
    // 底板：鎖著的時候四個角各一顆螺絲；打開以後靠在旁邊，螺絲排在一張紙上
    const lid = k.part(0, 0, 0, () => { k.use("paint"); k.box(x, 7.4, z + .4, CG3.pd33.RACKW - 1, 1.2, 16.4, PLATEC, { r: .3, seg: 1 }); S2.forEach(a => S2.forEach(b => k.at(x + a * 28, 8.6, z + .6 + b * 6, 0, () => screw34(k)))); }), off = k.part(0, 0, 0, () => k.tilt(x - 47, .4, 27, 14, -16, 0, () => { k.use("paint"); k.box(0, 0, 0, 30, 15, 1.1, PLATEC, { r: .3, seg: 1 }); k.use("noline"); S2.forEach(a => S2.forEach(b => k.box(a * 12.6, 7 + b * 5.4, .56, 1.7, 1.7, .2, "=#56616e", { r: .6, seg: 1 }))); }));
    const parts = k.part(0, 0, 0, () => k.at(222, 0, 62, -8, () => { k.use("paper"); k.box(0, .05, 0, 19, .2, 12, "=#fffefa", { r: 0, seg: 1 }); [-6.6, -2.4, 1.8, 6].forEach((a, i) => k.at(a, .3, i % 2 - 3, i * 40, () => screw34(k))); k.use("plain"); k.rod([-8, 1.4, 3.4], [-1, 1.4, 3.4], 1.4, "=#f0b428"); k.use("metal"); k.rod([-1, 1.4, 3.4], [7.4, 1.4, 3.4], .5, "steel"); }));
    k.tick((t, o) => { lid.visible = !o.lid; off.visible = parts.visible = !!o.lid; });
    const YR = ["2007 偵字", "2008 偵字", "2009 偵字"]; STACK34.forEach(([a, y, b], i) => { const g = k.part(0, 0, 0, () => k.at(a, y, b, (i * 37 % 9) - 4, () => F.evbox(k, { w: 13.6, d: 12.4, h: 10.8, ground: y ? 0 : 1, c: ["#d6a76c", "#cf9f64", "#ddb27c"][i % 3], t: [YR[i % 3], String(368 + i * 97 % 600).padStart(4, "0")] }))); k.tick((t, o) => { g.visible = i < (o.n ?? 14); }); });
  };
  const SHELFDOOR = { evoffice: { kind: "metal", c: PD.METALD, frame: PD.B1D, H: 47, beyond: "#cfdad4", sign: "前台", signC: "#2f62b8", signW: 22 } };
  room("police", "cshelf", (k, ph) => k.o.old ? CG3.pd33.shelf(k, 0, { sheet: 0, open: 1, inside: inside34, drill: 0, doors: SHELFDOOR, ids: { c5: 0, water: 0, count: 0, toolbox: 0, plate: 0, record: 0, c8: 0 }, stand: {}, poses: [], block: [] }) : CG3.pd33.shelf(k, ph, { sheet: 0, dust: (i, a) => i === 3 && a === 0, doors: SHELFDOOR, ids: { c5: 0, water: "d34_water", count: 0, toolbox: "d34_toolbox", plate: 0, record: 0, c8: 0 },
    more: q => {
      const X = CG3.pd33.CX, Z = CG3.pd33.RACKZ + 8.5; [[-17, -3], [17, 2.4]].forEach(([x, r]) => q.tilt(X[2] + x, 1.7, Z + .1, 0, 0, r, () => { q.use("paper"); q.box(0, 0, 0, 25, 6.8, .3, "=#fffefa", { r: .05, seg: 1 }); q.pic(0, .1, .2, 24.6, 6.6, ART2D.seal34, { k: 20 }); })); q.mark("o34_c7", X[2], 13, Z + 3); q.mark("o34_c7dust", X[3], 17, Z + 2);
      // 黃膠帶：十四箱的大小
      const Y = q.c({ toy: "=#ffd23e", paper: "=#f6d052", comic: "=#ffd63a", _: "=#f0c02c" }); q.use("plain"); [[214, 32.6, 58, 2.6, .5], [214, 62, 59, 2.6, -.6], [186.4, 47.2, 2.6, 31, .4], [241.8, 47.4, 2.6, 30.4, -.5]].forEach(([x, z, w, d, r]) => q.at(x, .06, z, r, () => q.box(0, 0, 0, w, .26, d, Y, { r: .05, seg: 1 }))); q.at(249, 0, 61, 20, () => F.taperoll(q, { c: "=#ffd23e", end: 1 })); q.mark("d34_tape", 214, 4, 61);
    },
    stand: { d34_water: [168, 92], d34_toolbox: [150, 138], o34_c7: [216, 108], o34_c7dust: [296, 100], d34_tape: [214, 138] }, block: [], poses: k.o.clip ? [] : [{ at: [252, 100], x: 256, z: 40, head: -56 }] }), o => o.old ? "o" : "");

  /* =========================================================
     舊碼頭那一帶（下午）：路口（和第 28 集同一排）、阿珠冰店（和第 30 集同一間）、舊碼頭
     ========================================================= */
  // 門口的立牌：看它的時候轉過來，背面用麥克筆寫著午休的時間
  const sign34 = k => { const f = k.o.clip ? null : opened(k, "o34_sign", "read", 98, 104, 1.1), g = k.part(0, 0, 0, () => { F.standsign(k, { w: 20, h: 22, y: 5, draw: ART2D.icesign34 }); k.at(0, 0, 0, 180, () => k.pic(0, 5, .8, 16, 21.6, ART2D.noonsign34, { k: 16 })); }); k.tick((t, o) => { g.rotation.y = -Math.PI * Math.min(1, o.noon ?? (f ? f(t) : 0)); }); };
  const WETW = { toy: "=#cfe2f2", paper: "=#d3e2ee", comic: "=#cfe4f6", _: "=#b4cadc" };
  // 阿珠姨的小貨車：藍色的車頭、白色的冷凍箱；剛洗過，地上一攤水，旁邊一個水桶和海綿
  const truck34 = (k, x, z) => { k.at(x, 0, z, 0, () => F.coldvan31(k, { W: 28, cabc: "=#3f74d0" })); k.pic(x - 4, .12, z + 17, 104, 26, cut((g, w, h) => { [[.2, .5, .17], [.44, .62, .22], [.7, .46, .19], [.88, .6, .1]].forEach(([a, b, r]) => { g.save(); g.translate(w * a, h * b); g.scale(1, .5); const G = g.createRadialGradient(0, 0, 0, 0, 0, w * r); G.addColorStop(0, "rgba(120,158,196,.55)"); G.addColorStop(.8, "rgba(120,158,196,.42)"); G.addColorStop(1, "rgba(120,158,196,0)"); g.fillStyle = G; g.beginPath(); g.arc(0, 0, w * r, 0, 7); g.fill(); g.restore(); }); }), { lay: 1, cut: 1, k: 6 }); k.at(x - 50, 0, z + 9, 0, () => { F.bucket(k, { c: "#4f9fe0", r: 5.4, h: 9 }); k.use("noline"); [[-1.6, .6, 2.2], [1.8, -.6, 2], [.4, 1.8, 1.7], [-.6, -1.8, 1.6]].forEach(([a, b, r]) => k.ball(a, 8.8, b, r, r * .7, r, "=#ffffff", { a: 12, b: 9 })); k.use("plain"); k.tilt(9.4, 0, 3, 24, 0, 0, () => k.box(0, 0, 0, 6, 2.6, 4, "=#ffd65a", { r: .8 })); }); };
  // 去年 12 月 15 號的中午（重現用）：冰店的鐵門拉下來、立牌翻到背面、他的機車停在隔壁的騎樓下
  const noon34 = k => ({ ...CG3.front28(k, { sky: "day", day: 0, goods: 0, fish: 0, truck: 0, puddle: 0, more: q => { q.at(57, 0, -4, 0, () => F.shutter(q, { w: 86, h: 41, down: 1, c: "#c3ccd6" })); q.at(98, 0, 21, 8, () => F.standsign(q, { w: 20, h: 22, y: 5, draw: ART2D.noonsign34 })); q.at(196, 0, 21, 12, () => F.scooter(q, { c: "=#39404e" }), 1.25); } }), stand: {}, poses: [] });
  room("harbour", "front", (k, ph) => {
    if (k.o.old) return noon34(k);
    const RM = CG3.front28(k, { sky: "day", day: 1, sign: sign34, truck: 0, puddle: 0, more: q => truck34(q, 292, 25) }); k.mark("d34_upwin", 24, 58, 2); k.mark("o34_phone", 127, 36, 9); k.mark("o34_sign", 98, 24, 19); k.mark("d34_hailong", 190, 26, 34); k.mark("d34_truck", 282, 28, 42);
    return { ...RM, tags: { oldpier: [331, 26, 52] }, stand: { d34_upwin: [54, 82], o34_phone: [128, 96], o34_sign: [112, 110], d34_hailong: [186, 122], d34_truck: [282, 130] }, poses: k.o.clip ? [] : [{ at: [146, 108], x: 141, z: 40, head: -24 }] };
  }, o => o.old ? "o" : "");

  // 櫃台後面的掛鉤：機車的鑰匙（小冰棒）、新打的小貨車鑰匙（很亮）
  const hooks34 = k => k.at(138, 29, 0, 0, () => { k.use("wood"); k.box(0, 7, .8, 25, 5, 1.6, "=#b9824e", { r: .8 }); [-6.4, 6.4].forEach((x, i) => { k.use("metal"); k.tube([[x, 9, 1.6], [x, 8.4, 3], [x, 7.6, 3.2], [x, 7.4, 2.4]], .34, "steel", { n: 10, seg: 6 }); k.ring(x, 6.4, 2.8, 1.5, .3, "steel", { a: 16, b: 6 }); (i ? [0] : [-.8, .7]).forEach((a, j) => { k.box(x + a, .8 - j * .5, 2.6 + j * .3, i ? 1.3 : 1, 4.6, .4, i ? "=#f4f8fc" : j ? "=#d9b25a" : "=#c9d2d8", { r: .2, seg: 1 }); if (i) k.turn(x + a, 4.4, 2.5, [[0, 0], [1.7, 0], [1.7, .6], [0, .6]], "=#f4f8fc", { rx: 90, seg: 18, round: 1 }); }); k.use("plain"); if (!i){ k.box(x - 2.6, 0, 3.2, 2.8, 4.4, 1.2, "=#ff8fb0", { r: 1 }); k.box(x - 2.6, -1.7, 3.2, .7, 2, .5, "=#e8c898", { r: .2, seg: 1 }); } else k.plate(x + 3.6, 5.4, 3.4, Array.from({ length: 8 }, (_, j) => { const r = j % 2 ? .5 : j % 4 ? 1.5 : 2.3, a = j * 45 * D; return [Math.sin(a) * r, Math.cos(a) * r]; }), .2, "=#fff8d0", { mat: "glow", bev: 0 }); }); });
  room("harbour", "shop", (k, ph) => {
    const C = k.o.clip, dr = C ? null : NOTE3.doing(k, "look", 176, 104, 2.4), RM = CG3.ice30(k, { hooks: hooks34, truck: 1, hm: 13 * 60 + 40, cards: [{ t: "阿德", n: 9 }, { t: "秀蘭", n: 6 }, { hat: 1, n: 10 }, { t: "建安", n: 8 }, { t: "小胖", n: 5 }, { t: "小瑩", n: 10, star: 1 }, { t: "陳媽", n: 9 }], drop: C ? undefined : t => dr(t) });
    k.mark("o34_hooks", 143, 40, 4); k.mark("d34_cards", 34, 40, 4); k.mark("d34_table", 204, 25, 65); k.mark("d34_icer", 177, 46, 25);
    return { ...RM, ...SKY3.inside("day"), stand: { d34_cards: [40, 92], o34_hooks: [154, 112], d34_icer: [176, 104], d34_table: [166, 128] }, poses: C ? [] : [{ at: [112, 102], x: 112, z: 12, up: 5, head: -12 }] };
  });

  room("harbour", "oldpier", (k, ph) => {
    CG3.pier28.draw(k, { sky: "day", night: 0, shut: 0, seal: 1, tracks: 0, boxes: 1 }); [[-40, 280, 66, 20, 15, .2], [80, 460, 58, -30, 20, .6]].forEach(f => k.put("gull", 0, 0, { fly: f })); k.put("gull", 96, 45, { y: 9.4, ry: -24 });
    k.mark("o34_tidecam", 228, 24, 72); k.mark("d34_bollard", 163, 12, 48); k.mark("d34_seal", 265, 28, 6);
    return { ...SKY3.light("day"), view: 262, edge: k.d + 34, ground: (x, z) => x > 246 && x < 284 ? z < 8 ? 0 : -(z - 8) * .31 : 0, tags: { front: [6, 24, 30] }, block: [[-30, 50, 246, 140], [246, 26, 284, 140], [284, 50, 380, 140]], stand: { o34_tidecam: [220, 112], d34_bollard: [146, 106], d34_seal: [262, 84] }, poses: [] };
  });

  /* =========================================================
     片段：大廳的監視器（鏡頭在左邊的牆角：右邊是大門、左邊是值班台、最裡面是往地下室的樓梯；收發室和食堂都在鏡頭這一邊）
     ========================================================= */
  const { within, soft, lerp, glide, vw, pov, say: SAY, fade, either } = CLIP3.kit;
  const LEN = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), go = (pts, u, a, b, more) => ({ at: pts, u: within(u, a, b), ...(more || {}) });
  // 手上的一疊信：最下面是牛皮紙的大信封
  CLIP3.ITEM.letters34 = { way: "up", c: "", two: [7.4, .6, 0], f(k){ k.tilt(0, -1.2, 3.8, 0, 26, 0, () => [["=#f0d9a8", -7, 17, 11, 0], ["=#fffefa", 5, 14, 8.4, 1], ["=#dfe8f4", 14, 13.4, 7.8, 0], ["=#fffefa", -3, 13.4, 7.8, 1]].forEach(([c, a, w, d, st], i) => k.at((i % 2 ? 1 : -1) * .6 * i, i * .72, -i * .5, a, () => { k.use("paper"); k.box(0, 0, 0, w, .56, d, c, { r: .05, seg: 1 }); if (st) k.box(w * .34, .56, -d * .28, 2.2, .14, 2.6, "=#d8564a", { r: .05, seg: 1 }); [0, 1].forEach(j => k.box(-w * .06, .56, d * (.02 + j * .2), w * .46, .12, .7, "=#6a7488", { r: .05, seg: 1 })); }))); } };
  // 兩隻手捧著的紫砂茶壺
  CLIP3.ITEM.zpot34 = { way: "up", c: "", two: [6, 2.6, 1], f(k){ k.at(0, -3.6, 1.6, -28, () => F.teapot(k, { c: C3("#9a4a34", "#95503d", "#7a3a2a", "#a0503a") }), 1.6); } };
  const LOB34 = "police/lobby", EYE34 = [7, 64, 38], LOBV = pov(...EYE34, -97, 19.5, 44, 60), UP34 = () => E3.style === "toy" || E3.style === "block" ? 6.4 : 8.4;
  const GATE34 = [[150, 134], [150, 84]], SIGN34 = [115, 56], STEP34 = [[266, 88, -36], [266, 44, -2], [258, 30], [214, 25], [193, 34], [190, 54]], NEAR34 = [[112, 62], [70, 62], [40, 52], [2, 40]], back = a => a.slice().reverse(), POTW = "stand+hold@zpot34";
  // 走到幾成的那一點（[x, z, 高]）；同一支鏡頭拉近看
  const along = (pts, u) => { const S = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = S.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, u)); for (let i = 0; i < S.length; i++){ if (d <= S[i]) return [0, 1, 2].map(j => lerp(pts[i][j] || 0, pts[i + 1][j] || 0, S[i] ? d / S[i] : 0)); d -= S[i]; } const e = pts[pts.length - 1]; return [e[0], e[1], e[2] || 0]; };
  const RECT34 = [.61, .53, .37, .42], zoomL = ([x, z, h], y, fov) => { const dx = x - EYE34[0], dz = EYE34[2] - z; return pov(...EYE34, -Math.atan2(dx, dz) / D, Math.atan2(EYE34[1] - (h || 0) - y, Math.hypot(dx, dz)) / D, fov, 60, RECT34[2] * 16 / 9 / RECT34[3]); };
  const lob34 = f => q => { const r = f(q.k, q), opt = { phase: 0, set: "cut", tall: 1, gate: r.gate || 0 }, who = { liuC: { at: [[101, 11, UP34()]], pose: "stand+deskwrite@pen", head: 6, ...(r.liu || {}) }, ...r.who }; return { room: LOB34, view: LOBV, opt, door: () => 0, who, split: r.zoom ? [{ room: LOB34, who: Object.keys(who), rect: [0, 0, 1, 1], view: LOBV, opt }, { room: LOB34, who: Object.keys(who), rect: RECT34, name: "放大", view: r.zoom, opt }] : null }; };
  // 第 35 集同一支監視器：gate＝正面的牆和玻璃自動門、shot(f)＝一段的寫法、DOWN＝往地下室的樓梯、OUT＝大門外面到門口
  Object.assign(CG3.pd34, { gate: gate34, lob: { shot: lob34, along, go, zoomL, DOWN: STEP34, OUT: GATE34, UP: UP34 } });
  const LOBCLIP = CLIP3.cuts({
    "10:44:00": lob34(u => ({ gate: within(u, .02, .16) - within(u, .5, .66), who: { huangC: go([...GATE34, SIGN34], u, 0, .82, u > .82 ? { head: 180 } : {}) }, liu: { nod: u > .7 ? -6 : 8 } })),
    "10:44:40": lob34(() => ({ zoom: zoomL([108, 48], 26, 19), who: { huangC: { at: [SIGN34], pose: "stand+deskwrite@pen", head: 180, nod: 16 } }, liu: { pose: "stand+cross", head: 18, nod: 8 } })),
    "10:45:10": lob34(u => ({ who: { huangC: go([SIGN34, ...NEAR34], u, .04, 1) } })),
    // 走到櫃台前面停一下，低頭看手上的信，再出大門
    "11:03:00": lob34(u => { const S = [124, 64], A = [[24, 48], [70, 62], S], B = [S, [148, 82], [150, 92], [150, 134]], p = u < .58, w = p ? within(u, 0, .36) : within(u, .58, 1), stop = p && u > .36; return { gate: within(u, .62, .74) - within(u, .92, 1), zoom: u > .3 && u < .9 ? zoomL(stop ? S : along(p ? A : B, w), 24, 17) : null, who: { huangC: { at: p ? A : B, u: w, pose: "stand+hold@letters34", ...(stop ? { head: -52, nod: 12 } : {}) } } }; }),
    "11:47:00": lob34(u => ({ zoom: zoomL(along(STEP34, u), 25, 13), who: { caiC: go(STEP34, u, 0, 1) } })),
    "11:47:10": lob34(u => ({ gate: within(u, .16, .32) - within(u, .7, .86), who: { caiC: go([STEP34[5], ...back(GATE34)], u, 0, .8) } })),
    "12:02:00": lob34(u => ({ zoom: zoomL(along(STEP34, u), 25, 13), who: { weiC: go(STEP34, u, 0, 1, { pose: POTW }) } })),
    "12:02:10": lob34(u => ({ who: { weiC: go([STEP34[5], ...NEAR34], u, 0, 1, { pose: POTW }) } })),
    "12:43:00": lob34(u => ({ gate: within(u, .02, .16) - within(u, .46, .62), who: { caiC: go([...GATE34, STEP34[5]], u, 0, 1) } })),
    "12:43:15": lob34(u => ({ zoom: zoomL(along(back(STEP34), u), 25, 13), who: { caiC: go(back(STEP34), u, 0, 1) } })),
    "12:57:00": lob34(u => ({ who: { weiC: go([...back(NEAR34), STEP34[5]], u, 0, 1, { pose: POTW }) } })),
    "12:57:10": lob34(u => ({ zoom: zoomL(along(back(STEP34), u), 25, 13), who: { weiC: go(back(STEP34), u, 0, 1, { pose: POTW }) } }))
  }, {});
  CLIP3.stage("three:e_lobby", LOBCLIP);

  /* =========================================================
     經過重現：去年十月的 C 區和前台、十二月中午的公共電話、二月的三樓小會議室、今天的督察組會議室
     ========================================================= */
  const setroom34 = NOTE3.setroom("three"), SZ = () => E3.style === "paper" ? 7 : 0, SEATY = () => E3.style === "toy" || E3.style === "paper" ? 2 : .6;
  // 二月 26 日晚上：門邊多一張椅子
  const POST34 = setroom34("post34", 304, 150, 58, k => { const L = CG3.wu30.post(k, { phase: 1, evid: true, few: 1, door: 1, more: q => q.at(50, 0, 15, 0, () => F.chair(q, { c: "#4a6a5c", seat: "#7fb096" })) }); return { ...L, edge: 1e4, block: [] }; }, () => "");
  // 拿筆的手（原點＝筆尖），別集也用得到：SK 皮膚或手套、COAT 袖子（都是 k.c 過的顏色）、PEN 筆的顏色，或者自己畫手上的東西 tool()
  const PENHAND = CG3.penhand34 = (k, SK, COAT, PEN) => { k.use("plain"); if (typeof PEN === "function") PEN(); else { k.rod([0, .2, 0], [1.3, 3.6, 1.2], .5, "=#c9d2da", { r1: 1.3, seg: 14 }); k.rod([1.3, 3.6, 1.2], [12, 32, 10], 1.6, PEN, { seg: 14 }); } k.tube([[3.4, 8.6, 1.6], [9, 14, 2], [16, 13.6, 7], [22, 10, 14]], 3.2, SK, { n: 24, seg: 10 }); k.tube([[2, 7, 5.6], [6, 9, 11], [13, 8, 16], [20, 7, 19]], 3.3, SK, { n: 24, seg: 10 }); [[[3.6, 3.4, 3.6], [10, 4.6, 4.4], [18, 6, 10]], [[9, 3, 9], [15, 3.6, 8.4], [22, 6, 13]], [[13, 2.8, 14], [19, 3, 13], [25, 5, 17]]].forEach(p => k.tube(p, 3, sh(SK, -.05), { n: 20, seg: 10 })); k.ball(24, 8, 19, 9.6, 6.8, 10.4, SK, { a: 24, b: 16 }); k.rod([28, 8, 24], [60, 12, 56], 7.6, SK, { seg: 24 }); k.use("fabric"); k.rod([44, 9.8, 40], [130, 20, 126], 11, COAT, { seg: 28 }); k.rod([42, 9.6, 38], [47, 10.2, 43], 11.8, sh(COAT, -.08), { seg: 28 }); };
  // 特寫：橫線紙，藍色的字一筆一筆寫上去；摺起來，拇指上的油墨印在角落。o.w＝寫到幾成、o.fold＝摺起來了、o.lift＝手拿開幾成
  const SLIPSET = setroom34("slip34", 200, 200, 60, k => {
    const SK = k.c("=" + (W34.caiC && W34.caiC.skin || "#e8b88f")), NAIL = "=#f6dfca", INKC = "=#28304e", PEN = "=#2f4a9a", COAT = k.c(C3("#c8a870", "#c8ab7a", "#b3935e"));
    k.use("wood"); for (let i = 0; i < 9; i++) k.box(100, -4, 4 + i * 23, 360, 4, 22.6, sh(k.c(C3("#c99a68", "#caa074", "#a67a4c")), (i * 5 % 4 - 1.5) * .025), { r: .4, seg: 1 });
    const open = k.part(0, 0, 0, () => k.pic(92, .2, 80, 88, 119, ART2D.slipbase34, { lay: 1, cut: 1, k: 12 })), ROW = [0, 1, 2].map(i => k.part(0, 0, 0, () => k.pic(92, .3 + i * .05, 80, 88, 119, ART2D.sliprow34(i), { lay: 1, cut: 1, k: 12 })));
    const fold = k.part(0, 0, 0, () => { k.use("paper"); k.box(92, .1, 84, 88, 1, 40, "=#f4f1e4", { r: 0, seg: 1 }); k.tilt(92, 1.1, 104, 0, 2.4, 0, () => k.box(0, 0, -20, 88, .8, 40, "=#fdfcf4", { r: 0, seg: 1 })); k.use("noline"); for (let i = 0; i < 4; i++) k.box(92, 1.92 + (3 - i) * .34, 70 + i * 9.4, 88, .1, .5, "=#cfdcec", { r: 0, seg: 1 }); }), print = k.part(0, 0, 0, () => k.pic(122, 2.5, 95, 14, 17, ART2D.slipprint34, { lay: 1, cut: 1, k: 30 }));
    // 拿筆的手（原點＝筆尖）
    const hand = k.part(0, 0, 0, () => PENHAND(k, SK, COAT, PEN), { cast: false });
    // 壓著紙角的拇指：指腹上一片藍黑色的油墨
    const thumb = k.part(121.4, 6, 93, () => { const A = { seg: 26 }; k.use("plain"); k.tube([[.6, .4, 1], [6.6, 2.4, 10], [17.6, 5, 20], [28.6, 7, 29]], 6.2, SK, { n: 24, seg: 14 }); k.ball(0, 0, 0, 6.4, 5, 7, SK, { a: 24, b: 16 }); k.ball(-.6, -1.8, -.6, 5.8, 4, 6.2, INKC, { a: 22, b: 14 }); k.ball(.2, 4.2, -.6, 3.6, 1.4, 4, NAIL, { a: 16, b: 10 }); k.ball(30.6, 6, 33, 16, 12, 17, SK, { a: 26, b: 18 }); k.rod([36.6, 7, 41], [75, 12, 83], 10, SK, A); k.use("fabric"); k.rod([54.6, 9, 61], [129, 20, 137], 15, COAT, A); }, { cast: false }), AX = new K.T.Vector3(.6, .1, .79).normalize();
    k.tick((t, o) => { const w = o.w || 0, f = !!o.fold, L = o.lift || 0; open.visible = !f; ROW.forEach((g, i) => { g.visible = !f && w > [.3, .72, .96][i]; }); fold.visible = f; print.visible = f && L > .02; hand.visible = !f; thumb.visible = f; const x = w < .3 ? lerp(60, 82, w / .3) : w < .72 ? lerp(90, 122, (w - .3) / .42) : lerp(126, 134, (w - .72) / .28), j = w > .01 && w < .99 ? Math.sin(t * 17) * 1.5 : 0; hand.position.set(x, .4 + Math.max(0, j) * .3, 58.6 + j); thumb.position.set(L * 15, L * 17, L * -4); thumb.quaternion.setFromAxisAngle(AX, L * 2.7); });
    k.light(60, 70, 60, { c: "#fff2dc", k: .3, s: 0, a: 0 });
    return { ...SKY3.inside("day"), edge: 1e4, block: [] };
  }, () => "");

  const scene34 = (room, base) => f => q => { const u = q.k, r = f(u, q), opt = { phase: 0, set: "cut", tall: 1, ...base, ...(r.opt || {}) }, rm = r.room || room, who = r.who || {}; return { room: rm, view: r.view, opt, door: r.door, who, split: r.zoom ? [{ room: rm, who: Object.keys(who), rect: [0, 0, 1, 1], view: r.view, opt }, { room: rm, who: r.zoom.who || [], rect: r.zoom.rect || [.63, .54, .34, .41], name: r.zoom.name || "放大", view: r.zoom.view, opt: { ...opt, ...(r.zoom.opt || {}) } }] : null }; };
  const inShelf = scene34("police/cshelf", { old: 1 }), inOffice = scene34("police/evoffice", { old: 1, now: 14 * 60 + 40 }), inSlip = scene34(SLIPSET, {}), inFront = scene34("harbour/front", { old: 1 }), inPost = scene34(POST34, { now: 21 * 60 + 40 }), inMeet = scene34("police/meet", { phase: 1, chairs: 0, pm: 1, done: 1, tel: 1, usb: 1, now: 16 * 60 + 5 });
  const CASE34 = [[214, 36], [246, 48]], first = q => !q.A || q.A.beats.indexOf(q.beat) === 0;
  const RP34 = {
    "去年 10/19": q => first(q)
      // 一箱一箱搬出來（跳著看），鬆螺絲，打開底板，伸手進去
      ? inShelf(u => { const T = Math.min(2.999, u / .16), i = T | 0, f = T - i, A = u < .48; return A ? { view: vw(236, 40, 136, 22, 24, -16), opt: { n: [3, 8, 13][i] + (f > .52 ? 1 : 0), lid: 0 }, who: { caiC: { at: CASE34, u: f < .5 ? f * 2 : 2 - f * 2, pose: f < .5 ? "stand+hold@box" : "stand", ...(f < .06 ? { head: 180 } : {}) } } } : { view: glide(vw(226, 34, 104, 23, 19, 12), vw(224, 28, 82, 24, 16, 14), within(u, .5, 1)), opt: { n: 14, lid: u > .66 ? 1 : 0, gone: u > .92 }, who: { caiC: { at: [[199, 38]], pose: u < .64 ? "kneel+pry" : "kneel+reach", head: 132, nod: 16, turn: 16 } }, zoom: u > .68 ? { view: vw(222, 62, 25, 50, 0, 0) } : null }; })(q)
      : q.k < .34 ? inOffice(u => ({ view: vw(72, 26, 96, 20, 25, -14), opt: { slip: 1 }, who: { caiC: { at: [[62, 10 + SZ(), SEATY()]], pose: "sit+deskwrite@pen", head: 4, nod: 14 } } }))(q) : inSlip(u => ({ view: glide(vw(98, 72, 124, 52, 2, 0), vw(102, 80, 104, 50, 2, 0), within(u, .72, 1)), opt: { w: within(u, .36, .68), fold: u > .74, lift: within(u, .84, .96) }, who: {} }))(q),
    "12/15 12:11": inFront(u => { const W = [[188, 34], [140, 34], [118, 24]], go2 = u < .16 ? { at: W, u: within(u, 0, .16) } : u < .8 ? { at: [[118, 24]], pose: "stand+landline", head: 10, turn: 6, nod: 6 } : { at: back(W), u: within(u, .84, 1) }; return { view: glide(vw(122, 36, 190, 17, 26, 8), vw(120, 34, 128, 15, 26, 8), soft(within(u, .14, .6))), who: { caiH: { pose: "stand", ...go2 } } }; }),
    "2/26 21:40": inPost(u => ({ view: glide(vw(116, 34, 214, 18, 24, 12), vw(104, 32, 178, 17, 24, 12), within(u, .2, 1)), who: { caiC: { at: [[50, 16 + SZ(), SEATY()]], pose: "sit+clasp33", head: 34, turn: 14 }, zhouC: { at: [[134, 13]], pose: "stand+phone", head: -8, turn: 10 }, xuC: { at: [[176, 14]], pose: "stand+inspect", head: -16, nod: 16, look: { gloves: "#dff0fa" } } }, zoom: u > .4 ? { view: vw(50, 18, 42, 10, 32, 20), who: ["caiC"], rect: [.66, .55, .31, .4] } : null })),
    "3/10 16:05": inMeet(u => { const IN = [[284, -24], [284, 8], [272, 20]]; return { view: glide(vw(176, 32, 250, 18, 24, 8), vw(184, 30, 214, 17, 25, 10), within(u, .3, 1)), door: to => to === "hall" ? within(u, .06, .16) - within(u, .36, .46) : 0, who: { liC: { at: [[128, 13]], pose: "stand+write@notebook", head: -8, nod: 18 }, yeC: { at: [[222, 14]], pose: "stand+cross", head: 20, turn: 8 }, caiC: { at: IN, u: within(u, .1, .36), pose: "stand", ...(u > .36 ? { head: -78, turn: 22 } : {}) } } }; })
  };
  const OVER34 = (g, w, h, q, scr) => { const t = q.beat.t, u = q.k; if (t === "3/10 16:05") SAY(g, w, h, scr(128, E3.style === "toy" ? 48 : 52, 13), "彈頭檢體，明天一早送台北重驗。", fade(u, .46, .98), .17, .04); };
  const REPLAY34 = CLIP3.cuts(RP34, { over: OVER34 });
  ["c34_shelf", "c34_office", "c34_front", "c30_post", "c34_meet"].forEach(n => CLIP3.stage("three:" + n, REPLAY34));
})();
