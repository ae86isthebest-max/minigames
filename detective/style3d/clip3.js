/* =========================================================
   舊的片段（監視器錄影、真相重現，PX.play 的格式）換成 3D 畫面
   - 片段本身照用原本的資料：幾點幾分、誰走到哪裡、什麼姿勢、字幕。這裡只換「怎麼畫」
   - 一個場景在哪一間 3D 房間拍，由每一集的 caseN_3d.js 登記：
       CLIP3.stage("villa:vgate", {
         room:"road",                       哪一間（或者直接給一間只有片段才用的房間：R:{ id3, w, h, wall }）；一段一段拍不同地方就寫 q => "road" 或者 q => 那間房間（q＝null：隨便回一間）
         pts:{ "x,y":[X, Y, 離地] },        片段裡每個起點、終點、中途點（192×108，腳的位置）→ 房間的舊座標；兩點之間照新的距離平均走；也可以是 q => ({…})
         at:(x, y) => [X, Y, 離地],          pts 沒有寫到的點（或者整段都用算的）
         gone:(X, Y) => true,               走到這裡就看不到了（門外、樓梯上面）
         door:(to, near, q) => 0～1,         門開多少（不寫＝有人走過去就開）
         view:{ x, y, w, pitch, up, yaw, fov, roll },  鏡頭看哪裡（舊座標）、看多闊；roll＝鏡頭歪幾度；也可以是 (q) => view
         over:(g, w, h, q, scr) => …,       畫好以後在畫面上再疊東西（閃一下、鏡頭上的水滴）；scr(X, Y, Z)＝房間的一點在畫面哪裡
         opt:q => ({…}),                    交給房間的 opt（第幾天、白天晚上）；一定會再加上 clip:場景名（房間用它收起當時還沒有的東西）
         head:(id, p, q) => 幾度,           這個人面向哪裡（躺著、趴著的人＝頭或腳朝哪裡，見 rig.js 的 rot）；拖東西的人不寫＝倒退著走
         rear:(id, p, q) => true,            這個人倒退著走（一邊後退、一邊看著前面的人）；head 不寫＝背對要去的地方
         turn:(id, p, q) => 幾度,            只有頭往鏡頭這邊轉幾度（身體不動；側著站、推車的時候看得到臉）
         mood:(id, p, q) => "angry",         這個人的表情（名字見 rig.js 的 MOOD；不寫＝照動作）
         path:(id, q) => [[X, Y, 離地]…],    這一段這個人要繞過傢俬走（不寫＝照片段的路線）
         pace:(id, q) => 0～1,               這一刻走完路線的幾成（不寫＝平均走）；先停一下再走、走到一半停下來刷卡、快跑出去都用這個
         more:q => ({ 人:{ line:[[X, Y, 離地]…], k, pose, facing } }),   片段資料裡沒有寫、但是字幕有提到的人：站在哪裡（一點）或者走哪條路（房間的舊座標；k＝走了幾成）
         look:(id, look, q) => look,         這段片段裡換個樣子（包了紗布、帽子壓低看不到臉……）；回傳 null＝這時候他不在場；不寫＝照遊戲的造型
         pose:(id, p, q) => "stand+peek",    換成別的姿勢（不寫＝照片段的；走路的時候只換手上的動作和東西）
         nod:(id, p, q) => 幾度,             頭往下低幾度（帽簷遮住臉）；負的＝抬頭
         set:q => {…},                      每一格畫之前（q＝null：畫完了，還原）
         car:(x, q, id) => ({ x, z, ry, up, rz, kind, W, beam, o }),  車在哪裡、哪一種車；rz＝車頭抬高幾度（上坡）；beam＝開著大燈（或者 [離車子中心多遠, 多長, 多寬]）；o＝F.car 的整套選項（要有自己的名字 o.id）；make:k => …＝不是汽車，自己畫（機車；一樣要有 o.id）
         cars:q => ({ id:{ x, c } }),       片段資料裡沒有寫、但是應該停在那裡的車
         web:1,                              這個不是監視器（直播、手機錄影）：不加綠色、不畫掃描線、右上角不寫 REC
         split:q => [{ room, who:[…], view, opt, rect:[左, 上, 寬, 高], name }] })   一個畫面裡有兩支以上的監視器：每一格拍哪一間、有哪些人（座標用那一間的）、放在畫面哪裡（0～1；後面的疊在前面的上面）、角落寫什麼字；cam:1＝這一格是監視器的畫面（泛綠、掃描線、紅點）；room 照樣要寫（隨便其中一間）
     沒有登記的場景照舊畫像素，所以可以一段一段換
   - 姿勢字串（"sit+drink:L@glass"，寫法見 pixel.js）自動變成 3D 人物的動作和手上的東西
   - 某一集自己的東西：手上拿的加在 CLIP3.ITEM，推著走的（餐車、推車）加在 CLIP3.GROUND（原點＝推的人腳下，往 +z 畫）
   ========================================================= */
const CLIP3 = (() => {
  const T = THREE, D = Math.PI / 180, { sh } = K, reg = {};
  const stage = (id, def) => { reg[id] = def; };
  const find = sn => (typeof C !== "undefined" && C && reg[C.id + ":" + sn]) || reg[sn];
  const roomOf = (def, q) => { const r = def.R || (typeof def.room === "function" ? def.room(q || null) : def.room); return typeof r === "string" ? E3.roomAt(r) : r; };
  const on = sn => { const d = typeof E3 !== "undefined" && E3.style && find(sn); return !!d && E3.sceneOn(roomOf(d)); };

  /* ---------- 腿和手各自的動作，合起來就是一個姿勢 ---------- */
  const LEG = {
    stand: {}, back: {}, walk1: {}, walk2: {},
    sit: { hF: 86, kF: 86, hB: 86, kB: 86, seat: 1 },
    floor: { hF: 84, kF: 8, hB: 80, kB: 4 },      // 坐在地上，腿往前伸
    kneel: { hF: 84, kF: 84, hB: -8, kB: 98, lean: 8 },
    fall: { rot: -48, hF: 40, kF: 40, hB: 14, kB: 30, sF: 70, eF: 20, sB: 60, eB: 26, mo: 1 },
    lie: { rot: -90, hF: 2, kF: 8, hB: -2, kB: 3, sF: 10, sB: 8, es: 1 },
    stumble: { rot: 34, hF: 50, kF: 70, hB: -14, kB: 40, sF: 96, eF: 16, sB: 88, eB: 20, mo: 1 },
    prone: { rot: 90, hF: 2, kF: 4, hB: -3, kB: 6, sF: 150, eF: 20, sB: 146, eB: 24, es: 1 },
    kick: { hF: 64, kF: 6, hB: -8, kB: 8, lean: -10, sF: -20, sB: 34 }, kick2: { hF: 24, kF: 60, hB: -4, kB: 6, lean: -2 }
  };
  // k＝幾格（F 是做事的那隻手）；t 一格幾秒；ik 手一定要碰到哪裡；item 沒寫拿什麼時的預設；way 東西怎麼拿（見下面 ITEM）；dir＝一定面向旁邊
  const copy = n => ({ ...RIG.ACTS[n], k: RIG.ACTS[n].k.map(f => { const q = { ...f }; ["hF", "kF", "hB", "kB", "seat"].forEach(z => delete q[z]); return q; }) });
  const ARM = {
    none: { t: 1.1, k: [{}, { bob: -.25, hx: 1.5 }] },
    carry: { t: 1.1, k: [{ sF: 2, eF: 6, oF: 6 }, { sF: 3, eF: 7, oF: 6, bob: -.2 }] },
    cup: { t: 1.2, item: "cup", k: [{ sF: 36, eF: 74, tF: 8 }, { sF: 37, eF: 76, tF: 8, bob: -.2 }] },
    drink: { t: .55, item: "cup", ik: "mouth", tip: -48, k: [{ sF: 36, eF: 74, tF: 8 }, { sF: 50, eF: 100, iF: .8 }, { sF: 56, eF: 108, iF: 1, hx: -9, lean: -3 }, { sF: 50, eF: 100, iF: .8 }] },
    eat: { t: .4, ik: "mouth", k: [{ sF: 34, eF: 70, tF: 10 }, { sF: 50, eF: 104, iF: 1, hx: 4 }, { sF: 50, eF: 104, iF: 1, hx: 9 }] },
    raise: { t: .9, k: [{ sF: 150, eF: 16, oF: -30 }, { sF: 154, eF: 12, oF: -30, bob: -.2 }] },
    cane: { t: 1.2, k: [{ sF: 20, eF: 40, oF: 5 }, { sF: 21, eF: 41, oF: 5, bob: -.2 }] },
    pocket: { t: 1.2, k: [{ sF: 2, eF: 52, tF: 34, hx: 8 }, { sF: 4, eF: 56, tF: 38, hx: 10 }] },
    cig: { t: 1.1, hand: "cig", k: [{ sF: 12, eF: 24, oF: 6 }] },
    broom: { t: .4, hand: "broom", k: [{ lean: 10, sF: 30, eF: 30, sB: 20, eB: 40 }, { lean: 12, sF: 14, eF: 30, sB: 6, eB: 44 }, { lean: 10, sF: 30, eF: 30, sB: 20, eB: 40 }, { lean: 8, sF: 44, eF: 26, sB: 34, eB: 36 }] },
    aim: { t: 1, dir: 1, item: "gun", k: [{ sF: 90, eF: 0, sB: 74, eB: 28, tB: 34, hF: 10, hB: -10 }] },
    give: { t: .9, dir: 1, k: [{ sF: 72, eF: 14, lean: 4 }, { sF: 76, eF: 10, lean: 5 }] },
    handover: { t: 1.3, dir: 1, k: [{ sF: 88, eF: 4, lean: 5, hx: 4 }, { sF: 92, eF: 2, lean: 7, hx: 6 }] },      // 把一杯東西穩穩遞過去
    reach: { t: .8, dir: 1, k: [{ sF: 64, eF: 10, lean: 9, hx: 6 }, { sF: 70, eF: 6, lean: 12, hx: 8 }] },
    strike: { t: .5, dir: 1, way: "rod", k: [{ sF: 60, eF: 4, lean: 15, tw: 10, hF: 16, hB: -12 }] },
    pour: { t: .7, dir: 1, tip: 112, k: [{ sF: 80, eF: 12, hx: 10, lean: 3 }, { sF: 82, eF: 10, hx: 11, lean: 4 }] },
    stretch: { t: 1, dir: 1, k: [{ sF: 104, eF: 0, lean: 16, hF: 20, kF: 16, hB: -14 }] },
    knock: { t: .17, dir: 1, k: [{ sF: 92, eF: 46 }, { sF: 98, eF: 18 }] },
    door: { t: 1, dir: 1, k: [{ sF: 68, eF: 16, lean: 4 }, { sF: 72, eF: 12, lean: 5 }] },
    wipe: { t: .3, dir: 1, item: "cloth", k: [{ sF: 82, eF: 14, tF: 18 }, { sF: 84, eF: 6, tF: -10 }] },
    hold: { t: 1.4, two: 1, k: [{ sF: 40, eF: 56, tF: 16, sB: 40, eB: 56, tB: 16 }, { sF: 40, eF: 56, tF: 16, sB: 40, eB: 56, tB: 16, bob: -.25, hx: 2 }] },
    push: { t: .8, dir: 1, ground: 1, k: [{ sF: 74, eF: 10, sB: 74, eB: 10, lean: 12, hF: 14, hB: -12 }] },
    drag: { t: .8, dir: 1, ground: 1, k: [{ sF: 50, eF: 4, sB: 46, eB: 6, lean: 20, hF: 26, kF: 30, hB: -10, kB: 24, hx: -8 }] },
    handsup: { t: .8, k: [{ sF: 150, eF: 34, oF: -34, sB: 150, eB: 34, oB: -34 }, { sF: 152, eF: 30, oF: -34, sB: 152, eB: 30, oB: -34, bob: -.3 }] },
    lift: { t: 1, over: 1, k: [{ sF: 170, eF: 6, sB: 170, eB: 6, lean: -4 }] },
    climb: { t: .26, back: 1, k: [{ sF: 156, eF: 26, sB: 108, eB: 50, hF: 58, kF: 70, hB: 4, kB: 8 }, { sF: 108, eF: 50, sB: 156, eB: 26, hF: 4, kF: 8, hB: 58, kB: 70 }] },
    tied: { t: .9, k: [{ sF: 20, eF: 68, oF: 12, sB: 20, eB: 68, oB: 12, lean: 4, hx: 4 }, { sF: 20, eF: 68, oF: 12, sB: 20, eB: 68, oB: 12, lean: 8, hx: 12 }] },
    limp: { t: 3, k: [{ sF: 20, eF: 64, oF: 12, sB: 20, eB: 64, oB: 12, lean: 15, hx: 30, es: 1 }] },
    peek: { t: 1.6, back: 1, k: [{ sF: 146, eF: 10, oF: -34, sB: 146, eB: 10, oB: -34, lean: 5, hx: -8 }, { sF: 148, eF: 8, oF: -34, sB: 148, eB: 8, oB: -34, lean: 7, hx: -12, bob: .5 }] },
    clutch: { t: .5, ik2: "chest", k: [{ iF: 1, iB: 1, lean: 10, hx: 6, mo: 1 }, { iF: 1, iB: 1, lean: 16, hx: 14, hz: 5, es: 1, mo: 1 }] },
    clap: { t: .19, k: [{ sF: 44, eF: 72, oF: 8, tF: 6, sB: 44, eB: 72, oB: 8, tB: 6 }, { sF: 46, eF: 70, tF: 34, sB: 46, eB: 70, tB: 34, bob: -.2 }] },
    // 牽手：大人 lead、小孩 led（:L＝用左手牽）；走路的時候也牽著
    lead: { t: 1.3, k: [{ sF: 10, eF: 8, oF: 20 }, { sF: 13, eF: 9, oF: 20, bob: -.15 }] },
    led: { t: 1, k: [{ sF: 16, eF: 14, oF: 58 }, { sF: 24, eF: 12, oF: 56, bob: -.2 }] },
    // 喘氣：一隻手抹額頭的汗，另一隻手撐著推車（"puff&coolcart"）
    puff: { t: .55, dir: 1, k: [{ lean: 9, sF: 122, eF: 104, oF: -6, tF: 26, sB: 66, eB: 14, hx: 6, mo: 1 }, { lean: 13, sF: 118, eF: 108, oF: -6, tF: 38, sB: 64, eB: 18, hx: 10, bob: -.5 }] },
    // 一隻手拿著東西，另一隻手用手電筒照著看
    shine: { t: 1.4, dir: 1, front: 1, item: "torch", k: [{ sF: 64, eF: 44, tF: 10, sB: 44, eB: 72, tB: 22, lean: 3, hx: 12 }, { sF: 60, eF: 50, tF: 16, sB: 44, eB: 72, tB: 22, lean: 4, hx: 14 }] },
    // 一隻手拿著東西，另一隻手拿放大鏡看
    lens: { t: 1.4, dir: 1, front: 1, hand: "lens", k: [{ sF: 60, eF: 42, tF: 24, sB: 42, eB: 72, tB: 26, lean: 6, hx: 12 }, { sF: 62, eF: 40, tF: 27, sB: 42, eB: 72, tB: 26, lean: 7, hx: 14 }] },
    // 雙手往前伸，把東西放進前面的箱子裡
    // 左手拿著舊手機講電話，右手夾著菸
    cigcall: { t: 1, hand: "cig", also: "oldphone", ik: { B: "ear" }, k: [{ iB: 1, sF: 18, eF: 46, oF: 8, tF: 8, hz: 4 }, { iB: 1, sF: 20, eF: 50, oF: 8, tF: 8, hz: 4, hy: 7, mo: 1 }, { iB: 1, sF: 18, eF: 46, oF: 8, tF: 8, hz: 5, hx: 4 }, { iB: 1, sF: 21, eF: 52, oF: 8, tF: 8, hz: 4, hy: -5, mo: 1 }] },
    ride: { t: .5, dir: 1, k: [{ sF: 60, eF: 18, sB: 60, eB: 18, lean: 7, hx: 2 }, { sF: 60, eF: 18, sB: 60, eB: 18, lean: 7, hx: 2, bob: .2 }] },      // 騎機車："sit+ride"
    put: { t: 1, dir: 1, front: 1, k: [{ sF: 82, eF: 16, tF: 8, sB: 74, eB: 22, tB: 8, lean: 10, hx: 16 }, { sF: 78, eF: 14, tF: 8, sB: 70, eB: 20, tB: 8, lean: 14, hx: 18 }] },
    polish: { t: .35, two: 1, k: [{ sF: 40, eF: 60, tF: 16, sB: 44, eB: 60, tB: 20, hx: 12 }, { sF: 40, eF: 60, tF: 16, sB: 50, eB: 50, tB: 8, hx: 12 }] }
  };
  ARM.mop = { ...ARM.broom, hand: "mop" };
  // 被人從背後架著拖走：身體斜斜地離地，只有鞋跟在地上（面向的方向＝腳的那一邊）；拖的人用 drag＋rear
  ARM.hauled = { t: 1, k: [{ rot: -68, hop: -3.4, hF: 3, kF: 4, hB: -2, kB: 3, sF: 74, eF: 40, oF: 22, sB: 70, eB: 44, oB: 22, hx: 26, hz: 8, es: 1 }] };
  // 用爬的（在很矮的地方）：人的位置＝膝蓋後面那一點；走動的時候要寫 still:true，才不會變成站著走
  ARM.crawl = { t: .3, k: [{ rot: 82, hop: 3.4, hF: 106, kF: 100, hB: 74, kB: 80, sF: 66, eF: 24, sB: 94, eB: 14, hx: -46 }, { rot: 82, hop: 3.9, hF: 90, kF: 104, hB: 90, kB: 76, sF: 80, eF: 34, sB: 80, eB: 18, hx: -46 }, { rot: 82, hop: 3.4, hF: 74, kF: 80, hB: 106, kB: 100, sF: 94, eF: 14, sB: 66, eB: 24, hx: -46 }, { rot: 82, hop: 3.9, hF: 90, kF: 76, hB: 90, kB: 104, sF: 80, eF: 18, sB: 80, eB: 34, hx: -46 }] };
  const LIKE = { smoke: "smoke", phone: "phone", read: "read", cross: "cross", cry: "cry", cam: "photo", text: "text", type: "type", type2: "type", write: "write", sign: "write", inspect: "look", point: "point", wave: "wave", wave2: "wave" };      // 直接用 3D 人物原本就有的動作
  const SAME = { knock2: "knock", wipe2: "wipe", brush: "wipe", brush2: "wipe", broom2: "broom", climb2: "climb", polish2: "polish" }, SIDE = /^(point|type2?|write|sign)$/;
  const swap = f => { const q = { ...f }; ["s", "e", "o", "t", "i"].forEach(z => { const a = f[z + "F"], b = f[z + "B"]; delete q[z + "F"]; delete q[z + "B"]; if (a !== undefined) q[z + "B"] = a; if (b !== undefined) q[z + "F"] = b; }); return q; };      // 左撇子
  const bare = n => { const m = n + "_"; if (!ARM[m]){ const A = armOf(n); ARM[m] = { ...A, hand: null, hands: null }; } return m; };      // 同一個動作，手上換成另外指定的東西
  const armOf = n => { n = SAME[n] || n; if (!ARM[n] && LIKE[n]){ ARM[n] = copy(LIKE[n]); if (SIDE.test(n)) ARM[n].dir = 1; } return ARM[n] || ARM.none; };
  // 腿＋手 → 一個動作（用到才做，之後 RIG 直接認得它的名字）
  function actOf(legs, arm, left){ if (/^walk/.test(arm) || arm === "stand") arm = "none"; const n = `~${legs}+${arm}${left ? ":L" : ""}`; if (RIG.ACTS[n]) return n; const L = LEG[legs] || {}, A = armOf(arm), ik = A.ik2 ? { F: A.ik2, B: A.ik2 } : typeof A.ik === "string" ? { [left ? "B" : "F"]: A.ik } : A.ik;
    RIG.ACTS[n] = { t: A.t, hand: A.hand, hands: A.hands, also: A.also, ik, arms: arm !== "none", k: A.k.map(f => { const q = { ...L, ...(left ? swap(f) : f) }; q.lean = (L.lean || 0) + (f.lean || 0); return q; }) }; return n; }

  /* ---------- 手上的東西：用傢俬庫的方法畫，所以跟房間裡的東西同一種畫風 ----------
     way：hang 永遠向下掛著、up 永遠直立、rod 順著前臂伸出去、flat 一張紙那樣平放在手上
     原點＝手。hang 往 −y 畫；up 以 y＝0 為手握的高度；rod、flat 往 +z 畫（y 向上）
     two＝雙手捧在身前：[手離中間多遠, 東西的底要在手下面多少, 東西中心離手多遠] */
  const F = () => FURN, ITEM = {
    bag: { way: "hang", c: "#cdbf9c", two: [4.6, 6.4, 3.4], f(k, c){ k.use("fabric"); k.pad(0, -11.4, 0, 9.4, 8.6, 5.6, c, { e1: .5, e2: .5 }); [-1.3, 1.3].forEach(z => k.tube([[-2.4, -3.6, z], [-1.8, -.6, z * .3], [1.8, -.6, z * .3], [2.4, -3.6, z]], .36, sh(c, -.24))); } },
    medbag: { way: "hang", c: "#f0603a", two: [6.4, 5, 3.4], f(k, c){ k.use("fabric"); k.box(0, -11.6, 0, 14, 8.6, 6, c, { r: 1.4 }); k.box(0, -6.4, 0, 14.2, .8, 6.2, "white", { r: .2, seg: 1 }); [3.1, -3.1].forEach(z => { k.box(0, -10.2, z, 1.4, 4.2, .3, "white", { r: .1, seg: 1 }); k.box(0, -8.8, z, 4.2, 1.4, .3, "white", { r: .1, seg: 1 }); }); k.tube([[-3.4, -3.4, 0], [-2.4, -.3, 0], [2.4, -.3, 0], [3.4, -3.4, 0]], .55, sh(c, -.3)); } },      // 急救箱（布的）
    lunch: { way: "hang", c: "#ffffff", f(k, c){ [-1, 1].forEach(s => k.tube([[0, 0, s * .3], [s * 1.2, -2, s], [s * 2.6, -4.4, s * 1.2]], .3, c, { seg: 6 })); k.use("plain"); k.box(0, -8, 0, 8, 2.6, 5.4, k.c("#e8c48e"), { r: .3 }); k.box(0, -5.5, 0, 7.8, 2.2, 5.2, "white", { r: .3 }); k.box(0, -5.6, 0, 1.1, 2.5, 5.5, k.c("#e84636"), { r: .1, seg: 1 }); k.box(0, -8.4, 0, 9, 5.8, 6.4, c, { r: 1, mat: "glass" }); } },      // 一袋便當
    case: { way: "hang", c: "#5a3a26", two: [5.4, 4.6, 2.4], f(k, c){ k.use(k.film ? "leather" : "plain"); k.box(0, -9.8, 0, 11.6, 8.2, 3.6, c, { r: .9 }); k.box(0, -4.9, 0, 11.8, .8, 3.8, sh(c, .16), { r: .2, seg: 1 }); [-3.4, 3.4].forEach(x => k.box(x, -5.4, 1.9, 1.2, 1.7, .4, "gold", { r: .1, seg: 1, mat: "gold" })); k.tube([[-2.2, -1.8, 0], [-1.8, -.2, 0], [1.8, -.2, 0], [2.2, -1.8, 0]], .5, sh(c, -.2)); } },
    bucket: { way: "hang", c: "steel", two: [4.4, 4.4, 4.2], f(k, c, two){ k.at(0, two ? -8 : -11, 0, 0, () => F().bucket(k, { y: 1, c, r: 4, h: 7.6, ice: 1, hd: two ? 0 : 1, m: "metal" })); } },
    cooler: { way: "hang", c: "#2a6ad8", two: [5, 5, 4], f(k, c){ k.use("plain"); k.box(0, -10, 0, 10.4, 6.6, 7, c, { r: 1 }); k.box(0, -3.6, 0, 10.8, 1.8, 7.4, "white", { r: .7 }); k.tube([[-4, -2, 0], [-3.4, -.2, 0], [3.4, -.2, 0], [4, -2, 0]], .5, "white"); } },
    cane: { way: "hang", floor: 14, c: "#7a4e2c", f(k, c){ k.use("wood"); k.rod([0, -14, 0], [0, 1, 0], .62, c); k.tube([[0, .6, 0], [0, 2.2, .3], [0, 3, 1.7], [0, 2.4, 3.1], [0, 1.2, 3.3]], .66, c); k.box(0, -14, 0, 1.7, 1.2, 1.7, "dark", { r: .3 }); } },
    thing: { way: "up", c: "ivory", two: [4.2, 1.6, 3.4], f(k, c){ k.use("plain"); k.box(0, -1.4, 0, 8, 3.2, 5.4, c, { r: .6 }); } },
    coat: { way: "hang", c: "#5a4a3a", two: [3.6, 2, 2.6], f(k, c){ k.use("fabric"); k.pad(0, -11, 0, 6.4, 11.4, 3, c, { e1: .6, e2: .7 }); k.pad(1.6, -9.4, 1, 3.4, 8.6, 2.4, sh(c, .1), { e1: .7, e2: .7 }); } },
    cup: { way: "up", c: "white", two: [2.4, 2, 1.6], f(k, c){ k.at(0, -1.9, 0, -90, () => F().cup(k, { c })); } },
    papercup: { way: "up", c: "#c98f58", two: [2.2, 2.6, 1.9], f(k, c){ k.at(0, -2.6, 0, 0, () => F().papercup(k, { c })); } },
    glass: { way: "up", c: "", two: [2.4, 2, 1.6], f(k){ k.at(0, -2.4, 0, 0, () => F().glass(k, { fill: "#d8923a", h: 5 })); } },
    bottle: { way: "up", c: "#3f7a4a", two: [2.2, 4, 1.6], f(k, c){ k.at(0, -4, 0, 0, () => F().bottle(k, { c, h: 11 })); } },
    tokkuri: { way: "up", c: "", two: [2.2, 4, 1.6], f(k){ k.at(0, -3.6, 0, 0, () => F().tokkuri(k, {}), .92); } },
    vial: { way: "up", c: "#7a4a2a", f(k, c){ k.at(0, -2.2, 0, 0, () => F().pills(k, { c, h: 5 })); } },
    can: { way: "up", c: "#d8b23a", f(k, c){ k.use("metal"); k.turn(0, -2.2, 0, [[0, 0], [1.3, 0], [1.6, .4], [1.6, 3.9], [1.3, 4.4], [0, 4.4]], c, { seg: 18 }); } },
    pot: { way: "up", c: "red", two: [5.4, 3.4, 5], f(k, c){ k.at(0, -3.4, 0, 0, () => F().pot(k, { c, r: 5 })); } },
    tray: { way: "up", c: "#c08a56", two: [5, .8, 3.6], f(k, c){ k.use("wood"); k.box(0, -.8, 0, 11, .9, 7.4, c, { r: .3 }); k.at(-2.6, .1, .4, 30, () => F().cup(k, {})); k.at(2.6, .1, -.4, -20, () => F().cup(k, { c: "sky" })); } },
    box: { way: "up", c: "#c99a62", two: [5.2, 4.2, 4.6], f(k, c){ k.at(0, -4.2, 0, 0, () => F().carton(k, { y: 1, w: 10.4, h: 7.6, d: 8.4, c })); } },
    fries: { way: "up", c: "#d8302a", f(k, c){ k.use("plain"); k.box(0, -2, 0, 5, 4, 3, c, { r: .4 }); for (let i = 0; i < 7; i++) k.tilt((i - 3) * .7, .4, (i % 2) * .9 - .4, 0, i * 4 - 10, i * 5 - 15, () => k.box(0, 0, 0, .6, 4.4, .6, "#ffd45e", { r: .1, seg: 1 })); } },
    ice: { way: "up", c: "", f(k){ k.box(0, -1, 0, 2.4, 2.2, 2.4, "#dff4fc", { r: .4 }); } },
    pill: { way: "up", c: "white", f(k, c){ k.ball(0, -.4, .6, .8, .5, .8, c, { a: 10, b: 8 }); } },
    umbrella: { way: "rod", c: "#2f4a8a", f(k, c){ k.use("wood"); k.tube([[0, 1.6, -2.4], [0, 0, -3], [0, 0, 0], [0, 0, 4]], .55, "wood"); k.use("fabric"); k.turn(0, 0, 3.4, [[0, 0], [1.7, .8], [1.4, 8], [.5, 14], [0, 14.4]], c, { rx: 90, seg: 12 }); k.rod([0, 0, 17], [0, 0, 19.4], .3, "steel"); } },
    umbrellaUp: { way: "up", c: "#2f4a8a", f(k, c){ k.use("wood"); k.rod([0, -3, 0], [0, 28, 0], .5, "wood"); k.use("fabric"); k.turn(0, 23, 0, [[18, 0], [16, 3.4], [11, 6.4], [5, 8.2], [0, 8.8], [0, 8], [5, 7.4], [10.6, 5.6], [15.4, 2.6], [17.6, 0]], c, { seg: 8 }); k.rod([0, 31.6, 0], [0, 34, 0], .4, "steel"); } },
    chopsticks: { way: "rod", c: "#d8a868", f(k, c){ k.use("thin"); [-.45, .45].forEach(x => k.rod([x, 0, -1.6], [x * .5, -.5, 6], .24, c, { seg: 7 })); } },
    foldknife: { way: "rod", c: "#30343f", f(k, c){ k.use("plain"); k.box(0, -.7, .4, 1.3, 1.5, 6, c, { r: .5 }); k.box(0, .7, 1.6, .7, .4, .8, "steel", { r: .1, seg: 1 }); } },      // 摺起來的折疊刀
    knife: { way: "rod", c: "steel", f(k, c){ k.use("plain"); k.rod([0, 0, -1.6], [0, 0, 2], .62, "dark"); k.box(0, -.8, 4.8, .34, 1.6, 5.6, c, { r: .1, seg: 1, mat: "metal" }); } },
    cleaver: { way: "rod", c: "steel", f(k, c){ k.use("plain"); k.rod([0, 0, -1.8], [0, 0, 2], .7, "#5a3a26"); k.box(0, -2.7, 5.4, .4, 4, 6.8, c, { r: .15, seg: 1, mat: "metal" }); } },
    scissors: { way: "rod", c: "red", f(k, c){ k.use("plain"); [-1, 1].forEach(s => { k.ring(s * .9, 0, .2, .8, .26, c, { rx: 90, a: 14, b: 6 }); k.rod([s * .5, 0, 1], [s * -.35, 0, 5.4], .26, "steel", { mat: "metal" }); }); } },
    wrench: { way: "rod", c: "steel", f(k, c){ k.use("metal"); k.box(0, -.4, 2.6, 1, .8, 7.4, c, { r: .3 }); k.ring(0, 0, 7.2, 1.2, .5, c, { rx: 90, a: 14, b: 6, arc: 270, rz: 45 }); } },
    weight: { way: "rod", c: "#d9a83a", two: [2.2, 1.6, 1.8], f(k, c){ k.use("gold"); k.turn(0, 0, -.6, [[0, 0], [.9, .2], [.9, 1.2], [.6, 1.8], [2.4, 2.4], [2.6, 3], [2.6, 7], [2.3, 7.4], [0, 7.4]], c, { rx: 90, seg: 22 }); } },
    // 機關上拆下來的大鐵塊（兩隻手才拿得動）
    ironhead: { way: "up", c: "#2b2d36", two: [5, 4.4, 4], f(k, c){ k.use("paint"); k.box(0, -4.4, 0, 12.4, 8.4, 8.6, c, { r: k.v(1.6, .6) }); [-3.5, 2].forEach(y => k.box(0, y, 0, 13, 1.4, 9, sh(k.c(c), .16), { r: .5 })); k.use("metal"); k.box(0, 4, 0, 2.6, 3, 3, sh(k.c(c), .1), { r: .4 }); } },
    hammer: { way: "rod", c: "grey", f(k, c){ k.use("wood"); k.rod([0, 0, -1.6], [0, 0, 7.4], .55, "wood"); k.use("metal"); k.box(0, -2.6, 7.4, 1.9, 5, 1.9, c, { r: .35 }); } },
    pipe: { way: "rod", c: "steel", f(k, c){ k.use("metal"); k.rod([0, 0, -2], [0, 0, 13], .75, c); } },
    stick: { way: "rod", c: "#8a6338", f(k, c){ k.use("wood"); k.rod([0, 0, -2], [0, 0, 13], .75, c); } },
    syringe: { way: "rod", c: "#cfe6f2", f(k, c){ k.use("plain"); k.rod([0, 0, 0], [0, 0, 3.6], .7, c); k.rod([0, 0, -1.4], [0, 0, 0], .28, "white"); k.rod([0, 0, 3.6], [0, 0, 5.4], .14, "steel"); } },
    torch: { way: "rod", c: "yellow", f(k, c){ k.at(0, -1.4, 1.4, 0, () => F().torch(k, { c })); } },
    key: { way: "rod", c: "", f(k){ k.at(0, -.4, 2.2, -90, () => F().key(k, {})); } },
    pen: { way: "rod", c: "blue", f(k, c){ k.at(0, -.3, 1.6, -90, () => F().pen(k, { c })); } },
    lighter: { way: "up", c: "red", f(k, c){ k.use("plain"); k.box(0, -1, .8, 1.2, 2.4, .9, c, { r: .3 }); k.ball(0, 2.2, .8, .4, .8, .4, "#ffb84a", { a: 10, b: 8, mat: "glow" }); } },
    brush: { way: "rod", c: "yellow", f(k, c){ k.use("wood"); k.rod([0, 0, -1], [0, 0, 4], .4, "wood"); k.use("fabric"); k.box(0, -.7, 5.2, 2, 1.4, 2.6, c, { r: .4 }); } },
    mop: { way: "rod", c: "white", f(k, c){ k.use("wood"); k.rod([0, 0, -9], [0, 0, 15], .6, "woodL"); k.use("fabric"); [0, 60, 120, 180, 240, 300].forEach(a => k.rod([0, 0, 14.6], [Math.sin(a * D) * 2.4, Math.cos(a * D) * 2.4, 18.4], .8, c)); } },
    rope: { way: "hang", c: "#c9a35a", f(k, c){ k.use("fabric"); [2.6, 3, 3.4].forEach((r, i) => k.ring(0, -r - .4, (i - 1) * .7, r, .5, c, { a: 22, b: 6 })); } },
    magnifier: { way: "rod", c: "gold", f(k, c){ k.use("wood"); k.rod([0, 0, -1.6], [0, 0, 2.8], .5, "wood"); k.ring(0, 0, 5.8, 2.6, .46, c, { rx: 90, mat: "gold" }); k.turn(0, -.1, 5.8, [[2.4, 0], [2.4, .2], [0, .2]], "#cdeeff", { seg: 20, mat: "glass" }); } },
    gun: { way: "rod", c: "dark", f(k, c){ k.use("plain"); k.box(0, .3, 3, 1.3, 1.6, 7, c, { r: .3 }); k.tilt(0, -2.6, .2, 0, 12, 0, () => k.box(0, 0, 0, 1.2, 3.6, 1.8, sh(k.c(c), .1), { r: .4 })); } },
    paper: { way: "flat", c: "paper", two: [3.2, 0, 2.4], f(k, c){ k.at(0, 0, 3.2, 0, () => F().paper(k, { w: 5.4, d: 7, c })); } },
    envelope: { way: "flat", c: "cream", two: [3.4, 0, 2], f(k, c){ k.use("plain"); k.box(0, 0, 3, 7, .5, 4.8, c, { r: .1, seg: 1 }); k.flat(0, .5, 3, .9, .9, "red"); } },
    notebook: { way: "flat", c: "navy", two: [3, 0, 2], f(k, c){ k.at(0, 0, 3, 0, () => F().book(k, { w: 4.6, d: 6, h: .9, c })); } },
    book: { way: "flat", c: "#8a2a2a", two: [3.4, 0, 2.4], f(k, c){ k.at(0, -.4, 3.2, 0, () => F().book(k, { w: 5.4, d: 7, h: 1.5, c })); } },
    card: { way: "flat", c: "#e8903a", f(k, c){ k.use("plain"); k.box(0, 0, 2.4, 2.8, .36, 4, c, { r: .1, seg: 1 }); k.flat(0, .36, 1.6, 2.8, .7, "dark"); } },
    cash: { way: "flat", c: "#6aa85a", two: [3, 0, 2], f(k, c){ k.at(0, 0, 3, 90, () => F().cash(k, { c })); } },
    wallet: { way: "flat", c: "#5a3a26", f(k, c){ k.use(k.film ? "leather" : "plain"); k.box(0, -.4, 2.2, 4, 1.1, 3.2, c, { r: .3 }); } },
    remote: { way: "flat", c: "dark", f(k, c){ k.use("plain"); k.box(0, -.2, 2.6, 1.8, .8, 5, c, { r: .3 }); k.flat(0, .6, 4.2, .7, .7, "red"); } },
    phone: { way: "flat", c: "dark", two: [1.8, 0, 1.6], f(k, c){ k.use("plain"); k.box(0, 0, 2.6, 2.9, .55, 5.2, c, { r: .3 }); k.box(0, .5, 2.6, 2.4, .12, 4.4, "#9ad8ff", { r: .05, seg: 1, mat: "glow" }); } },
    tape: { way: "flat", c: "dark", f(k, c){ k.use("plain"); k.ring(0, .5, 2.2, 1.5, .7, c, { rx: 90, a: 20, b: 6 }); } },
    cloth: { way: "hang", c: "ivory", two: [2.6, 1, 1.8], f(k, c){ k.use("fabric"); k.pad(0, -4, .4, 4.6, 4.4, 2.6, c, { e1: .7, e2: .7 }); k.pad(1.2, -5, .8, 2.6, 4, 2, sh(k.c(c), .06), { e1: .7, e2: .7 }); } },
    towel: { way: "hang", c: "#8fd0ea", two: [3.4, 1, 2], f(k, c){ k.use("fabric"); k.pad(0, -10.4, .2, 7, 11.4, 3, c, { e1: .5, e2: .5 }); [-8.6, -6.6].forEach(y => k.box(0, y, .2, 7.1, .9, 3.1, "#ffffff", { r: .3, seg: 1 })); } }
  };
  // 推著走、拖著走的東西：放在人前面的地上
  const GROUND = {
    gurney(k){ k.at(0, 0, 33, 90, () => F().gurney(k, { blob: 0 })); },      // 救護人員推的擔架床
    cart(k, c){ k.use("metal"); [3, 11].forEach(y => k.box(0, y, 15, 15, 1, 20, "grey", { r: .3 })); [[-6.6, 6], [6.6, 6], [-6.6, 24], [6.6, 24]].forEach(([x, z]) => { k.rod([x, 2.4, z], [x, 13, z], .5, "steel"); k.ball(x, 1.2, z, 1.2, 1.2, 1.2, "black", { a: 12, b: 8 }); }); [-6.6, 6.6].forEach(x => k.rod([x, 12, 6], [x, 19, 5], .5, "steel")); k.rod([-6.6, 19, 5], [6.6, 19, 5], .7, "dark"); k.use("plain"); if (c) k.box(0, 12, 15.6, 12.6, 9, 16, c, { r: .9 }); else [[-4, 10, "white"], [0, 16, "sky"], [4, 12, "white"], [-2, 21, "yellow"]].forEach(([x, z, q]) => k.at(x, 12, z, 0, () => F().cup(k, { c: q }))); }
  };

  /* ---------- 把東西放到手上（做一次，之後只開關） ---------- */
  const metric = P => { const d = P.d, L = d.ua + d.fa; return { d, k: K.clamp(L / 9, .86, 1.1), zf: L * .86 }; };
  function make(P, key, side, it){ const I = ITEM[it.name], k = new FORM.Kit(P.st, {}, {}), g = new T.Group(), mt = metric(P), s = it.scale || mt.k; k.blob = () => k; k.light = () => k; const col = it.col || (I && I.c) || "";
    if (side === "G"){ (GROUND[it.name] || (q => { k.at(0, ITEM[it.name] ? ITEM[it.name].two ? ITEM[it.name].two[1] + 2 : 8 : 0, 13, 0, () => I && I.f(q, k.col(col || "tan"), 1)); }))(k, it.name === "cart" ? it.col && k.c(it.col) : col); (P.st.flat ? P.s : P.g).add(g); }
    else if (side === "T"){ const [w, y, z] = I.two || [3, 1, 2], hy = mt.d.sy - (I.way === "flat" ? 1.4 : 3.6), n = "hold:" + it.name; mt.d.ik[n] = [P.st.flat ? 0 : -w * s, hy, mt.zf + (I.way === "flat" ? -.4 : .4)]; k.at(0, 0, 0, 0, () => I.f(k, k.col(col || "white"), 1)); const lift = I.way === "hang" ? 11.4 - y : 0; g.position.set(P.st.flat && w < 4 ? -7 : 0, hy + lift * s, mt.zf + z * s); if (I.way === "flat"){ g.position.set(0, hy - 1.6 * s, mt.zf + .3); g.rotation.x = -54 * D; } if (I.way === "rod") g.rotation.x = -90 * D; P.j.torso.add(g); }
    else if (side === "O"){ k.at(0, 0, 0, 0, () => I.f(k, k.col(col || "tan"), 1)); g.position.set(0, mt.d.ik.ear[1] + 10 + (I.way === "hang" ? 11 : I.two ? I.two[1] : 0), 1); P.j.torso.add(g); }
    else { k.at(0, 0, 0, I.way === "hang" ? 90 : 0, () => I.f(k, k.col(col || "white"))); g.userData.way = it.way || I.way; g.userData.x = P.st.flat ? side === "F" || it.front ? -8.8 : 3 : 0; P.j["ha" + side].add(g); }      // 紙雕：拿著的東西要在手臂那張紙的前面（後面那隻手＝後面；front＝捧在胸前，還是在前面）
    const r = k.done().group; r.scale.setScalar(side === "G" ? 1 : s); r.traverse(o => { if (o.isMesh && o.name !== "outline" && !/^(glow|glass|blob)$/.test(o.name)) o.castShadow = true; }); g.add(r); return P.items[key] = g; }
  const v0 = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), e0 = new T.Euler(), AX = new T.Vector3(1, 0, 0);
  // 現在拿著什麼：list＝{ F 做事的手, B 另一隻手, T 雙手捧著, O 舉過頭, G 推著／拖著 }，各自是 { name, col, way, tip }
  function take(P, list){ P.items = P.items || {}; P.hold2 = null; for (const k in P.items) P.items[k].visible = false;
    for (const side in list){ const it = list[side]; if (!it || !(ITEM[it.name] || GROUND[it.name])) continue; const key = [side, it.name, it.col || "", it.way || "", it.front || ""].join("|"), g = P.items[key] || make(P, key, side, it); g.visible = true; g.userData.it = it; if (side === "T") P.hold2 = "hold:" + it.name; } }
  // 手動完以後：順著前臂的擺好方向，掛著的、直立的轉回世界的上下方向（tip＝往前倒幾度；by＝跟著手靠近嘴邊的程度）
  function level(P){ let fresh = false; for (const k in P.items){ const g = P.items[k], way = g.userData.way, it = g.userData.it; if (!g.visible || !way) continue; if (way === "rod" || way === "flat"){ g.position.set(g.userData.x, -1.5, .2); g.rotation.set(90 * D, 0, 0); continue; }
      if (!fresh){ P.g.updateWorldMatrix(true, true); fresh = true; } g.position.set(g.userData.x, -1.4, .2); g.parent.getWorldQuaternion(q0).invert(); e0.set(0, P.st.flat ? 0 : P.head * D, 0); g.quaternion.copy(q0.multiply(q1.setFromEuler(e0))); const fl = (ITEM[it.name] || {}).floor; if (fl) g.scale.y = K.clamp((g.getWorldPosition(v0).y - P.g.position.y) / (fl * (P.look.size || 1) * metric(P).k), .4, 2); if (it.tip) g.quaternion.multiply(q1.setFromAxisAngle(AX, it.tip * (it.by ? P.q["i" + it.by] : 1) * D)); } }

  /* ---------- 姿勢字串 → { 動作, 手上的東西, 面向旁邊嗎, 背對嗎 } ---------- */
  function pose(str, L){ const p = PX.parsePose(str), left = (p.hand || (L && L.hand === "left" ? "L" : "R")) === "L"; return build(p.legs, p.arm, left, p.item, p.col, p.item2, p.col2, L); }
  function build(legs, arm, left, item, col, item2, col2, L){
    // 造型裡一直拿著的東西：公事包、拐杖（手空著、站著或走路才看得到）；雙手捧著又沒寫捧什麼＝造型的 prop
    if (L && !item && (arm === "none" || /^walk|^stand$/.test(arm)) && /^(stand|walk\d?)$/.test(legs)){ if (L.case){ arm = "carry"; item = "case"; } else if (L.cane) arm = item = "cane"; }
    if (L && !item && arm === "hold" && L.prop){ if (ITEM[L.prop]) item = L.prop; else { item = "thing"; col = L.prop; } }
    const A = armOf(/^walk|^stand$/.test(arm) ? "none" : arm), main = left ? "B" : "F", other = left ? "F" : "B", list = {}; let act = actOf(legs, arm, left);
    if (!item && A.item) item = A.item === "cloth" && /^brush/.test(arm) ? "brush" : A.item; if (item === "cup" && !col && L && L.cupColor) col = L.cupColor;
    if (item === "umbrella" && /^(raise|cup|hold|phone)$/.test(arm)) item = "umbrellaUp"; if (arm === "phone" && item === "phone") item = null; if (arm === "read" && item === "paper") item = null; if (arm === "inspect" && item === "magnifier") item = null; if (/^broom/.test(arm) && item !== "mop") item = null;
    if (item === "mop" && /^broom/.test(arm)){ item = null; arm = "mop"; act = actOf(legs, arm, left); }
    if (item && /^(read|broom2?|inspect)$/.test(arm)){ arm = bare(arm); act = actOf(legs, arm, left); }
    if (item){ const it = { name: item, col, front: A.front }; if (A.ground) list.G = it; else if (A.over) list.O = it; else if (A.two || arm === "read_" && ITEM[item] && ITEM[item].two) list.T = it; else { if (A.way) it.way = A.way; if (A.tip){ it.tip = A.tip; if (A.ik) it.by = main; } list[main] = it; } }
    if (item2) list[GROUND[item2] ? "G" : other] = { name: item2, col: col2, front: A.front };
    return { act, arm, items: list, side: !!A.dir, back: legs === "back" || !!A.back }; }

  const FACE = { cry: "cry", clutch: "shock" };      // 有些姿勢本身就有表情
  /* ---------- 畫一格片段。q = { A, beat, scene, so, st, cars, sec, gap, hud:{ cam, date, clock, rec }, looks, paused } ---------- */
  let lastSec = 0; const cars = new Map(), minutes = s => { const m = /(\d+):(\d+)/.exec(s || ""); return m ? +m[1] * 60 + +m[2] : undefined; };
  // 片段的一點 → 房間的一點：表裡有就照表；沒有就用 def.at；再沒有就找最近的那一點，照樣偏過去
  function place(def, x, y, p, q){ const t = (typeof def.pts === "function" ? def.pts(q) : def.pts) || {}, hit = t[x + "," + y]; if (hit) return hit; if (def.at) return def.at(x, y, p, q); let best = null, bd = 1e9; for (const k in t){ const [a, b] = k.split(",").map(Number), d = Math.hypot(a - x, b - y); if (d < bd){ bd = d; best = [t[k], x - a, y - b]; } } return best ? [best[0][0] + best[1] * 2, best[0][1] + best[2] * 2, best[0][2]] : [x, y]; }
  function along(def, p, q, id){ const P = p.line || (p.path && def.path && def.path(id, q)) || (p.path || [[p.x, p.y]]).map(([x, y]) => place(def, x, y, p, q)), n = P.length - 1; if (!n || p.k >= 1) return P[n]; const L = P.slice(1).map((b, i) => Math.hypot(b[0] - P[i][0], b[1] - P[i][1], ((b[2] || 0) - (P[i][2] || 0)))); let d = p.k * L.reduce((a, b) => a + b, 0), i = 0; while (i < n - 1 && d > L[i]) d -= L[i++]; const u = L[i] ? Math.min(1, d / L[i]) : 1, r = [0, 1, 2].map(j => (P[i][j] || 0) + ((P[i + 1][j] || 0) - (P[i][j] || 0)) * u); r.dir = Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / D; return r; }
  function draw(cv, q){ const def = find(q.scene), R = roomOf(def, q), dt = K.clamp(q.sec - lastSec, 0, .1), snap = q.sec < lastSec || q.sec - lastSec > .3; lastSec = q.sec; q.def = def; q.web = typeof def.web === "function" ? def.web(q) : def.web; const pos = {}, soon = q.k + .002;
    if (def.pace) for (const id in q.st){ const u = def.pace(id, q); if (u === undefined || u === null) continue; const still = u <= 0 || u >= 1 || u === def.pace(id, { ...q, k: soon }); q.st[id] = { ...q.st[id], k: K.clamp(u, 0, 1), still, go: !still }; }      // 下一刻還在同一點＝停下來了
    if (def.more) for (const [id, p] of Object.entries(def.more(q) || {})) q.st[id] = { pose: "stand", facing: 1, k: 1, ...p, go: p.line.length > 1 && p.k > 0 && p.k < 1 };
    for (const id in q.st) pos[id] = along(def, q.st[id], q, id); q.at = id => pos[id];      // q.at(id)：這個人現在在房間的哪裡（給 opt、door、view 用）
    const list = Object.entries(q.st).map(([id, p]) => { const L0 = q.looks(id), L = L0 && def.look ? def.look(id, L0, q) : L0; if (!L) return null; const [x, y, up] = pos[id]; if (def.gone && def.gone(x, y, p)) return null; const walk = !p.still && (p.go || p.view === "side" || /^walk/.test(String(p.pose))), own = def.pose && def.pose(id, p, q), a = own ? pose(own, L) : p.view === "side" ? build("stand", p.arm, p.near !== p.facing > 0, p.item, p.col, p.item2, p.col2, L) : pose(p.pose, L), f = p.facing || 1;
      const back = L.back || a.back || p.view === "back", want = def.head && def.head(id, p, q), pull = walk && (p.arm === "drag" || !!(def.rear && def.rear(id, p, q))), aim = want !== undefined ? !walk || pull : pull; return { id, L, x, y, up, moving: walk, act: a.act, items: a.items, mood: (def.mood && def.mood(id, p, q)) || FACE[a.arm], nod: def.nod && def.nod(id, p, q), turn: def.turn && def.turn(id, p, q), face: f, dir: "side", aim, toward: a.items.G ? 9 : 18, head: aim ? want ?? pos[id].dir + 180 : walk ? undefined : back ? 180 - f * 24 : f * (a.side ? 78 : 34) }; }).filter(Boolean);
    const extra = Object.entries({ ...(def.cars ? def.cars(q) : {}), ...q.cars }).map(([id, c]) => { const at = def.car && def.car(c.x, q, id); if (!at) return null; const g = carOf(c.c || "#7a8a6a", at); g.position.set(at.x, at.up || 0, at.z); g.rotation.set(0, (at.ry || 0) * D, (at.rz || 0) * D); return g; }).filter(Boolean);
    if (def.set) def.set(q); const v = typeof def.view === "function" ? def.view(q) : def.view, base = { now: minutes(q.hud.clock), ...(def.opt ? def.opt(q) : {}), clip: q.scene }, cells = def.split && def.split(q), parts = cells && cells.map(p => ({ R: roomOf(p, q), list: list.filter(a => p.who.includes(a.id)), view: p.view, o: { ...base, ...p.opt }, rect: p.rect }));
    E3.scene({ cv, R, list, extra, parts, view: v, asp: 16 / 9, t: q.sec, dt, snap, door: def.door && ((to, near) => def.door(to, near, q)), o: base, over: (g, w, h, scr) => { if (cells) frames(g, w, h, cells); if (def.over){ g.save(); def.over(g, w, h, q, scr); g.restore(); } hud(g, w, h, q); } }); if (def.set) def.set(null); }
  // 分割畫面：格與格中間的黑線、每一格左下角的名字
  function frames(g, w, h, cells){ const u = w / 192; g.save(); g.textBaseline = "middle"; g.textAlign = "left"; g.font = `600 ${5 * u}px ui-monospace, Menlo, Consolas, monospace`; cells.forEach(({ rect: [x, y, a, b], name, cam }) => { const X = x * w, Y = y * h, A = a * w, B = b * h; if (cam){ g.fillStyle = "rgba(20,58,52,.22)"; g.fillRect(X, Y, A, B); g.fillStyle = scan(g, Math.max(1, Math.round(u * .5))); g.fillRect(X, Y, A, B); g.fillStyle = "#ff5a48"; g.beginPath(); g.arc(X + A - 4.4 * u, Y + 4.4 * u, 1.7 * u, 0, 7); g.fill(); } g.strokeStyle = "#0b0f16"; g.lineWidth = 1.6 * u; g.strokeRect(X, Y, A, B); if (!name) return; const t = g.measureText(name).width + 4.4 * u; g.fillStyle = "rgba(6,10,18,.62)"; g.fillRect(X + 1.6 * u, Y + B - 9.4 * u, t, 7.8 * u); g.fillStyle = "#f2f8f4"; g.fillText(name, X + 3.8 * u, Y + B - 5.3 * u); }); g.restore(); }
  function carOf(c, at){ const key = [E3.style, c, at.kind || "", at.W || "", at.beam ? 1 : 0, at.o ? at.o.id : ""].join("|"); if (cars.has(key)) return cars.get(key); const k = new FORM.Kit(STYLES[E3.style], {}, {}), [bx, bw, bd] = Array.isArray(at.beam) ? at.beam : [82, 90, 58]; if (at.make) at.make(k); else FURN.car(k, { c: at.kind ? 0 : c, kind: at.kind, W: at.W, siren: at.siren, ...at.o });
    if (at.beam) k.pic(bx, .5, 0, bw, bd, (g, w, h) => { const G = g.createRadialGradient(w * .04, h / 2, h * .05, w * .3, h / 2, w * .62); [[0, .75], [.4, .34], [1, 0]].forEach(([u, a]) => G.addColorStop(u, `rgba(255,240,190,${a})`)); g.fillStyle = G; g.beginPath(); g.moveTo(0, h * .3); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(0, h * .7); g.closePath(); g.fill(); }, { lay: 1, cut: 1, lit: true, k: 4 });
    const g = k.done().group; cars.set(key, g); return g; }

  /* ---------- 剪接的片段（真相重現）：一張表寫完每一個鏡頭 ----------
     CLIP3.stage("lasttrain:cut10", CLIP3.cuts({ "22:04:20": q => ({ room, view, opt, door, place, flash, split, who }) … }, { wear:{ 人:造型 }, over, … }))
     - 座標都用 3D 的：X、Z（後牆＝0，往鏡頭是正的）、離地
     - view { x, z, w, pitch, up, yaw, fov, roll }；who { 人:{ at:[[X, Z, 離地]…], u 走了幾成, pose, head, turn, nod, mood, look, still, rear } }，沒有寫的人不在場
     - door 一個數字（全部的門）或者 去哪裡 => 0～1；place 左上角的地點；flash [k…]＝那一刻閃白、晃一下；split 跟上面的一樣，只是 view 用 z */
  const cuts = (table, common) => { const first = Object.keys(table)[0], start = { k: 0, beat: { t: first } }, memo = new WeakMap(), of = q => { let c = memo.get(q); if (!c) memo.set(q, c = (table[q.beat.t] || table[first])(q)); return c; }, wall = r => roomOf({ room: r }).wall || 0, see = ({ z, ...v }, r) => ({ ...v, y: z + wall(r) }), act = n => (id, p, q) => ((of(q).who || {})[id] || {})[n], { wear = {}, over, ...rest } = common || {};
    const hit = q => (of(q).flash || []).reduce((m, f) => { const u = (q.k - f) * (q.beat.d || 3) / .26; return u >= 0 && u < 1 ? Math.max(m, (1 - u) ** 2) : m; }, 0);
    return { room: q => of(q || start).room, view: q => { const c = of(q || start), v = see(c.view, c.room), s = q ? hit(q) : 0; return s ? { ...v, x: v.x + s * v.w * .012, roll: (v.roll || 0) + s * 1.8 } : v; }, opt: q => ({ set: "cut", ...of(q).opt }), door: (to, near, q) => { const d = of(q).door; return typeof d === "function" ? d(to) : d || 0; },
      split: q => { const c = of(q).split; return c && c.map(p => ({ ...p, view: see(p.view, p.room) })); }, head: act("head"), rear: act("rear"), turn: act("turn"), nod: act("nod"), mood: act("mood"), look: (id, L, q) => { const p = (of(q).who || {})[id]; return p ? { ...L, ...wear[id], ...p.look } : null; },
      more: q => { const c = of(q); return Object.fromEntries(Object.entries(c.who || {}).filter(([, p]) => p).map(([id, p]) => { const cell = c.split && c.split.find(a => a.who.includes(id)), w = wall(cell ? cell.room : c.room); return [id, { line: p.at.map(([x, z, y]) => [x, z + w, y || 0]), k: p.u ?? 1, pose: p.pose || "stand", still: p.still, facing: 1 }]; })); },
      over: (g, w, h, q, scr) => { const s = hit(q), c = of(q); if (s){ g.fillStyle = `rgba(255,255,255,${s * .92})`; g.fillRect(0, 0, w, h); } if (over) over(g, w, h, q, scr); if (c.place) chip(g, w, h, c.place, w * .018, h * .118); }, ...rest }; };
  // 畫面上的小字牌（地點、說明）；a＝0 靠左、.5 置中、1 靠右
  function chip(g, w, h, t, x, y, a){ g.save(); g.font = `700 ${Math.round(h * .046)}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; const m = g.measureText(t).width + h * .05, X = x - m * (a || 0); g.fillStyle = "rgba(28,24,40,.72)"; g.beginPath(); g.roundRect(X, y, m, h * .076, h * .02); g.fill(); g.fillStyle = "#fff8e8"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(t, X + h * .025, y + h * .04); g.restore(); }

  /* ---------- 監視器的字、掃描線；快轉、暫停 ---------- */
  let lines = null; const scan = (g, u) => { if (!lines || lines.u !== u){ const c = document.createElement("canvas"); c.width = 4; c.height = u * 3; const q = c.getContext("2d"); q.fillStyle = "rgba(0,0,0,.13)"; q.fillRect(0, 0, 4, u); lines = { u, p: g.createPattern(c, "repeat") }; } return lines.p; };
  function hud(g, w, h, q){ const u = w / 192, tri = (x, y, s) => { g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 1.5, y); g.lineTo(x, y + s); g.closePath(); g.fill(); }; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (!q.A.clean && !q.web){ g.fillStyle = "rgba(20,58,52,.2)"; g.fillRect(0, 0, w, h); g.fillStyle = scan(g, Math.max(1, Math.round(u * .5))); g.fillRect(0, 0, w, h); const v = g.createRadialGradient(w / 2, h / 2, h * .42, w / 2, h / 2, w * .62); v.addColorStop(0, "rgba(0,10,14,0)"); v.addColorStop(1, "rgba(0,10,14,.42)"); g.fillStyle = v; g.fillRect(0, 0, w, h); }
    if (q.gap){ g.fillStyle = "rgba(6,10,18,.5)"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2f8f4"; tri(w / 2 - 9 * u, h / 2, 7 * u); tri(w / 2 + 2 * u, h / 2, 7 * u); }
    g.fillStyle = "rgba(6,10,18,.62)"; g.fillRect(0, 0, w, 9.6 * u); g.fillStyle = "#f2f8f4"; g.font = `600 ${5.6 * u}px ui-monospace, Menlo, Consolas, monospace`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText([q.hud.cam, q.hud.date, q.hud.clock].filter(Boolean).join("  "), 3.4 * u, 5 * u);
    if (!q.A.clean && !q.web){ g.textAlign = "right"; g.fillText("REC", w - 3.4 * u, 5 * u); if (Math.floor(q.sec * 2) % 2 === 0){ g.fillStyle = "#ff5a48"; g.beginPath(); g.arc(w - 17.5 * u, 4.7 * u, 1.9 * u, 0, 7); g.fill(); } }
    if (q.paused){ g.fillStyle = "rgba(6,10,18,.6)"; g.beginPath(); g.arc(w / 2, h / 2, 14 * u, 0, 7); g.fill(); g.fillStyle = "#ffffff"; tri(w / 2 - 4.4 * u, h / 2, 7 * u); } g.restore(); }

  /* ---------- 每一集寫片段、重現都用得到的小工具：const { at, within, … } = CLIP3.kit ----------
     at(q) 這一段幾點幾分；within(u, a, b) u 在 a～b 之間走了幾成；soft 慢慢起步、慢慢停；span(a, b, u)、glide(鏡頭甲, 鏡頭乙, u) 順順地從一個變成另一個
     vw(x, z, 多闊, pitch, up, yaw) 重現用的鏡頭；pov(x, y, z, yaw, pitch, fov, 牆高, 那一格的寬高比) 監視器的眼睛（yaw 90＝往左看、-90＝往右看、180＝往街上看）
     either(監視器片段, 真相重現)：兩邊的 beat 用同一個場景名的時候
     cast(走位表, 其他選項, { 人:造型 })：走位表＝{ 幾點幾分:{ 人: q => ({ line 走哪條路, k 走了幾成, pose, head, nod, turn, mood, still, look }) } }；沒有寫在表裡的人＝那一段不在場。
       鏡頭看的深度要寫 y（舊座標，＝ z + 牆高）：vw 的 z 只有 cuts 會換算，這裡不會 */
  const at = q => q ? q.beat.t : "", within = (u, a, b) => K.clamp((u - a) / (b - a), 0, 1), soft = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u, span = (a, b, u) => lerp(a, b, soft(u));
  const vw = (x, z, w, pitch, up, yaw) => ({ x, z, w, pitch, up, yaw: yaw || 0 }), glide = (a, b, u) => Object.fromEntries(Object.keys(a).map(n => [n, lerp(a[n], b[n], soft(u))]));
  const pov = (x, y, z, yaw, pitch, fov, wall, asp) => { const d = 40, c = Math.cos(pitch * D) * d, Z = z - Math.cos(yaw * D) * c; return { x: x - Math.sin(yaw * D) * c, y: Z + (wall || 0), z: Z, up: y - Math.sin(pitch * D) * d, yaw, pitch, fov, w: 2 * d * Math.tan(fov / 2 * D) * (asp || 16 / 9) }; };
  const cast = (tab, def, wear = {}) => { const who = (id, q) => { const f = (tab[at(q)] || {})[id]; return typeof f === "function" ? f(q) : f; }, get = n => (id, p, q) => (who(id, q) || {})[n];
    return { more: q => Object.fromEntries(Object.keys(tab[at(q)] || {}).map(id => [id, who(id, q)]).filter(([, p]) => p).map(([id, p]) => [id, { line: p.line, k: p.k ?? 1, pose: p.pose || "stand", still: p.still, facing: 1 }])), look: (id, L, q) => { const p = who(id, q); return p ? { ...L, ...wear[id], ...p.look } : null; }, head: get("head"), turn: get("turn"), mood: get("mood"), nod: (id, p, q) => (who(id, q) || {}).nod || 0, ...def }; };
  // 同一個場景名，監視器片段和真相重現都用到：either(片段的, 重現的)，看這一段是哪一種（重現＝q.A.clean）
  const either = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(n => [n, (...p) => { const q = p.find(v => v && v.beat), f = (q && q.A && q.A.clean ? b : a)[n]; return typeof f === "function" ? f(...p) : f; }]));
  // 畫面上的一句話：白底的對話框，尖角指著說話的人（u＝出來幾成，用 fade 算）；fade(u, a, b)＝從 a 淡入，到 b 淡出
  const say = (g, w, h, [px, py], text, u, dx, dy) => { if (u <= 0) return; const { P, RR, T } = ART2D, s = h * .07, a = s * (text.length * 1.02 + 1.1), b = s * 1.9, X = Math.max(w * .02, Math.min(w * .98 - a, px * w + dx * w - a / 2)), y = Math.max(h * .11, py * h - dy * h - b), m = Math.max(X + b * .5, Math.min(X + a - b * .5, px * w)); g.save(); g.globalAlpha = soft(u); P(g, [[m - s * .5, y + b * .9], [m + s * .5, y + b * .9], [px * w, py * h - h * .015]], "#ffffff"); RR(g, X, y, a, b, b * .42, "#ffffff"); T(g, text, X + a / 2, y + b * .53, s, "#20283c", { b: 900 }); g.restore(); };
  const fade = (u, a, b) => within(u, a, a + .06) - within(u, b - .05, b);
  const kit = { at, within, soft, lerp, span, vw, glide, pov, cast, either, say, fade };

  return { stage, cuts, chip, kit, on, draw, pose, take, level, ITEM, GROUND, ARM, LEG, _: { reg, actOf } };
})();
