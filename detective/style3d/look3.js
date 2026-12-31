/* =========================================================
   遊戲裡的人物造型（畫像素用的那一份）→ 3D 造型
   - LOOK3.of(look, { id, name, av })：補上 3D 需要的細節（睫毛、白袍、制服…）、把顏色調亮調鮮
   - 固定夥伴（LOCK）：不管哪一集，衣服永遠同一套顏色。原本造型上的狀態（濕了、包紮、戴口罩…）照樣加上去
   - hat3：只有 3D 才換的帽子（像素版分不出工地帽、機車安全帽，都寫 cap）；""＝不戴；motocam＝機車安全帽右邊夾著攝影機、motobase＝只剩底座
   - 只有 3D 才有的特徵：splay 外八（腳尖往外開幾度）、band 反光條（"arm" 袖口、"both" 袖口和褲腳）、print 背後印的字、rolled 袖子捲到手肘（"F" 右手、"B" 左手、"both"）、flip 拖鞋（顏色；"-"＝光腳）、mud 褲腳和鞋子上的泥巴（顏色）
   - d3：{…} 只有 3D 才換的幾樣（像素版照舊），蓋過原本的；顏色寫 "=#hex"＝照這個顏色，不調亮（深藍色的外套才不會變成許知夏的藍）
   - gala:1 夥伴去喝喜酒：顏色照舊，許知夏、陳葵換成同色的洋裝，小吳換成白西裝；gown:1 新娘禮服的長裙、veil 頭紗（顏色）、corsage 胸花（花的顏色，或 [花, 緞帶]）、bow 領結（顏色）、cuff 右手袖口沾到的一塊（顏色）、neckcam 掛在胸前的相機（背帶的顏色）、pass 掛在脖子上的證件（帶子的顏色）、robe 法庭上穿的黑色法袍（滾邊的顏色：法官藍、檢察官紫、律師白、公設辯護人綠、書記官黑）、tote 掛在左肩的托特包（袋子的顏色）、wrap 裹在肩膀上的毯子（顏色）、puff:1 羽絨外套（拉鍊外套再加一圈一圈鼓起來的車縫；白色的也不會變成白袍）、hat3:"chef" 廚師帽
   - belly:1 懷孕的肚子；ring:1 右手戴一隻粗的金方戒；hat3:"motofull" 全罩式安全帽（面罩放下來，看不到臉）、"motochip" 面罩缺了一角
   - hat3:"knit" 毛線帽（顏色＝capColor）；boots:1 長筒雨鞋（顏色＝shoes）
   - 光著上身：top 跟 skin 寫同一個顏色（bare 會自動補上，沒寫 shoes 就光腳）；towel＝腰上圍一條毛巾（顏色）
   - nohat:1（夥伴用）把帽子拿下來，size 可以寫真正的高矮（比身高的畫面）；nocoat:1（夥伴用）外套脫下來了（拿在手上）
   - bareh:"F"｜"B" 戴手套的人，右手｜左手的手套脫掉了；inkarm:"F"｜"B" 前臂一整片黑色的刺青（袖子要捲起來 rolled），claw:1 上面橫著三道抓痕
   - shade:1 帽子拉得很低，臉整個在影子裡（跟 back 不一樣，他還是會轉過來）；cut:"rain" 雨衣：長到膝蓋、按扣、配 hood
   - cut 外套的剪裁（像素版一律畫成大衣）：不寫就自動判斷，見 cutOf；猜錯的在 caseN_3d.js 用 LOOK3.tailor 指定
   - 某個畫風還沒有畫到的髮型或帽子，先用最接近的代替（LOOK3.miss 會列出來，選定畫風以後要補到沒有）
   ========================================================= */
const LOOK3 = (() => {
  const T = K.T, hsl = c0 => { const c = c0[0] === "=" ? c0.slice(1) : c0, o = {}; K.C(c); new T.Color(c).getHSL(o, T.SRGBColorSpace); return o; }, out = (h, s, l) => "#" + new T.Color().setHSL(h, K.clamp(s, 0, 1), K.clamp(l, 0, 1), T.SRGBColorSpace).getHexString();
  // 衣服：灰的還是灰，有顏色的更鮮；太暗的提亮，才看得到衣服的形狀
  const cloth = c => { if (!c || typeof c !== "string") return c; if (c[0] === "=") return c.slice(1); const { h, s, l } = hsl(c); return s < .1 ? out(h, s, .13 + l * .87) : out(h, Math.min(.86, s * 1.35 + .1), l < .5 ? .15 + l * .84 : .57 + (l - .5) * .84); };
  const skin = c => { if (c[0] === "=") return c.slice(1); const { h, s, l } = hsl(c); return out(h + .004, Math.min(1, s * 1.5 + .12), Math.min(.87, l * .72 + .27)); };
  const hair = c => { if (c[0] === "=") return c.slice(1); const { h, s, l } = hsl(c); return out(h, s * 1.05, l < .3 ? .1 + l * .75 : l * .92 + .08); };

  /* ---------- 固定夥伴：每一集都是同一套 ---------- */
  const LOCK = {
    you: { skin: "#ffcfa6", hair: "#4a2c20", hairStyle: "short", hat: "fedora", hatColor: "#a0602f", coat: "#e39a45", top: "#fffaf0", tie: "#d6362f", bottom: "#5a3d30", shoes: "#6a3b24" },
    wu: { skin: "#ffd2ac", hair: "#33323c", hairStyle: "short", glasses: true, coat: "#ffffff", lab: true, top: "#2f9bf0", bottom: "#33518c", shoes: "#3f7de0" },
    xu: { skin: "#ffd6b4", hair: "#2f2a38", hairStyle: "bob", lash: true, top: "#2f7de6", bottom: "#2f5fb0", shoes: "#24407f" },
    kui: { skin: "#ffd6b0", hair: "#7a4a30", hairStyle: "bob", lash: true, top: "#f6c21c", bottom: "#4a6fae", shoes: "#ffffff" }
  };
  // 去喝喜酒（look.gala）：同一個顏色，換正式一點的款式
  const GALA = { wu: { lab: false, cut: "suit", tie: "#d6362f" }, xu: { skirt: true, bottom: "#2f7de6", legs: "#ffe3d2" }, kui: { skirt: true, bottom: "#f6c21c", legs: "#ffe3d2" } };
  const WHO = { _you: "you", 沈岳: "you", _wu: "wu", 吳子豪: "wu", 小吳: "wu", 許知夏: "xu", 陳葵: "kui" };
  // 常出場的其他人：平常那件衣服調亮以後會跟夥伴撞色，3D 照這裡的顏色（"="＝不調亮）。戴警帽、穿制服的時候照原本的
  const DYE = { zhao: { "#3a5a8a": "=#33477a", "#2a3a5a": "=#2a3658" } };
  const KEEP = ["wet", "bandage", "bruise", "mask", "hood", "gloves", "handMark", "tattoo", "pack", "shake", "blink", "prop", "case", "back", "blush", "corsage", "soot", "mud", "pass", "wrap"];     // 夥伴身上照樣保留的狀態

  const FEM = /[\u{1F469}\u{1F475}\u{1F467}\u{1F470}\u{1F930}]|♀/u;
  const woman = (L, q) => L.gender === "f" || (L.gender ? false : FEM.test(q.av || "") || /^(bob|pony|bun|long)$/.test(L.hairStyle || "") || !!L.skirt);

  // 外套的剪裁（look.cut）："suit" 西裝、"open" 沒扣的短外套、"zip" 拉鍊外套、"long" 長大衣、"rain" 雨衣。沒寫的：打領帶、或者跟褲子（裙子）同色＝西裝，其他＝長大衣；醫生袍一直是長的
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), near = (a, b) => /^#\w{6}$/.test(a || "") && /^#\w{6}$/.test(b || "") && Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) < 40;
  const cutOf = L => L.puff ? "zip" : L.cut === "long" ? undefined : L.cut || (L.tie || near(L.coat, L.bottom) ? "suit" : undefined);

  // 指定某一集幾個人的剪裁：{ 人物或 looks 的代號:"open" }；只有某一天要換：{ lin:{ 3:"open" } }
  const tailor = (C, o) => Object.entries(o).forEach(([id, c]) => [(C.suspects.find(s => s.id === id) || {}).look, (C.looks || {})[id]].forEach(L => { if (!L) return; if (typeof c === "string") L.cut = c; else { L.byPhase = { ...L.byPhase }; for (const d in c) L.byPhase[d] = { ...L.byPhase[d], cut: c[d] }; } }));

  // 走的人不一定是沈岳（第 37、45 集是許知夏，第 38 集是小吳）：看造型就知道是誰
  const asYou = L => L.hairStyle === "bob" ? "xu" : L.glasses ? "wu" : "you";
  const memo = new Map();
  // mood、tear、sweat、talk 隨時會變，不算在造型裡（同一個人不用因為換了表情就重做一次），由 E3 每一格交給人物
  function of(look, q){ q = q || {}; const { mood, tear, sweat, talk, hat3, d3, ...L } = look || {}; if (d3) Object.assign(L, d3); if (hat3 !== undefined) L.hat = hat3 || null; const dye = !L.hat && DYE[q.id]; if (dye) ["top", "bottom"].forEach(k => { L[k] = dye[L[k]] || L[k]; }); const who = q.id === "_you" ? asYou(L) : WHO[q.id] || WHO[q.name], key = (who || "") + (q.av || "") + JSON.stringify(L); let r = memo.get(key); if (r) return r;
    if (L.kind === "dog") r = { ...L };
    else if (who){ r = { ...LOCK[who], ...(L.gala ? GALA[who] : null) }; KEEP.forEach(k => { if (L[k]) r[k] = L[k]; }); if (L.nohat){ r.hat = null; r.size = L.size || r.size; } if (L.nocoat) r.coat = null; }
    else { const f = woman(L, q), old = L.age === "old", white = L.coat && L.cut !== "suit" && !L.puff && hsl(L.coat).l > .9 && hsl(L.coat).s < .5; r = { ...L, skin: skin(L.skin || "#e8c09a"), hair: hair(L.hair || "#2a2420"), top: cloth(L.top || "#8a8f98"), coat: L.coat ? cloth(L.coat) : undefined, bottom: cloth(L.bottom || "#3a4050"), tie: L.tie ? cloth(L.tie) : undefined, shoes: L.shoes ? cloth(L.shoes) : f ? "#5a3a40" : "#4a3428", lash: f && !old, old, fem: f, lab: white, cut: L.coat && !white ? cutOf(L) : undefined };
      if (old && hsl(r.hair).l > .6) r.brow = K.mix(r.hair, "#8a7c90", .4); if (/^(cap|helmet|knit|moto\w*)$/.test(L.hat)) r.hatColor = cloth(L.capColor || "#3a5a8a"); if (L.hat === "police"){ r.uniform = true; r.hatColor = cloth(L.hatColor || L.top); } ["apron", "vest", "vestTrim", "gloves", "hood", "sleeve", "collar", "veil", "bow", "cuff", "neckcam", "tote", "watch", "wband", "wrap", "brace", "pass", "robe", "lips"].forEach(k => { if (typeof L[k] === "string") r[k] = cloth(L[k]); });
      if (L.skirt) r.legs = f && !old ? "#ffe3d2" : "#e9d8cc"; if (!L.coat && !L.sleeve && L.top && L.top === L.skin){ r.bare = true; r.top = r.skin; r.legs = r.skin; if (L.towel){ r.skirt = true; r.bottom = cloth(L.towel); } if (!L.shoes && !L.flip) r.flip = "-"; }
      if (L.tall) r.size = 1.06; else if (L.age === "young") r.size = .93; }
    if (r.robe){ ["coat", "cut", "tie", "apron", "vest", "skirt", "legs", "uniform"].forEach(k => delete r[k]); r.lab = false; r.top = "#272834"; r.bottom = "#1f2029"; }      // 法袍底下穿什麼都看不到
    if (r.corsage) r.corsage = [].concat(r.corsage).map(cloth);
    if (r.cut === "suit" && hsl(r.coat).l > .9) r.lapel = "#dce5f1";      // 白西裝：領子深一點才看得到
    if (r.hood && r.hat){ r.hoodDown = r.hood; delete r.hood; }      // 戴著帽子：帽兜放下來，堆在脖子後面
    r.key = key; memo.set(key, r); return r; }

  /* ---------- 這個畫風畫不畫得到？畫不到先換最接近的 ---------- */
  const ALL = "short bob bun pony twin long spiky slick balding bald", HAIRS = { toy: ALL, film: ALL, comic: ALL, block: ALL, paper: ALL }, CAPS = "fedora police cap helmet moto motobase motocam motofull motochip nurse douli chef knit", HATS = { toy: CAPS, film: CAPS, comic: CAPS, block: CAPS, paper: CAPS };
  const NEAR = { bob: "pony", long: "pony", spiky: "short", slick: "short", balding: "short", bald: "short" }, NEARHAT = { cap: "police" };
  const fit = new Map();
  function forStyle(r, id){ if (r.kind === "dog") return null; const k = id + r.key; let o = fit.get(k); if (o) return o; o = { ...r }; delete o.key; const hs = (HAIRS[id] || HAIRS.toy).split(" "); if (!hs.includes(o.hairStyle)) o.hairStyle = NEAR[o.hairStyle] || "short"; if (o.hood && /^(long|pony|twin|bun)$/.test(o.hairStyle)) o.hairStyle = "bob";      // 戴著帽兜，長髮收在裡面
     if (o.hat && !(HATS[id] || HATS.film).split(" ").includes(o.hat)) o.hat = NEARHAT[o.hat] || null; fit.set(k, o); return o; }
  function miss(r, id){ const m = []; if (!(HAIRS[id] || "").split(" ").includes(r.hairStyle)) m.push("hair:" + r.hairStyle); if (r.hat && !(HATS[id] || "").split(" ").includes(r.hat)) m.push("hat:" + r.hat); ["mask", "hood", "apron", "beard", "sunglasses", "chain", "stetho", "cane", "bandage", "bruise", "prop", "blush"].forEach(k => { if (r[k]) m.push(k); }); return m; }
  return { of, forStyle, miss, tailor, cloth, skin, hair, LOCK, WHO };
})();
