/* =========================================================
   手上拿的東西（五種畫風共用，用到才做）＋ 3D 專用的動作調整
   - 名字跟 sprite2.js 的 hand 一樣：camera box paper phone2 cup cig cigM broom mop tray cloth bottle bottleT tongs slip；另外有 tumbler（威士忌杯）、bucket（冰桶）、
     plush（小企鵝玩偶）、shirt（小孩的衣服）、snap（照片）、news（報紙）、walkie（無線電）、cuffs（手銬）、
     coat（抱在懷裡的外套）、lotus（紙蓮花）、hardhat（脫下來的安全帽）、dryer（吹風機和小攝影機）、pouch（撕開的小包飲料）、sticks（夾著麵的筷子）
   - 雙手拿的（箱子、文件、托盤、相機、手機）掛在上身前面，手用「伸到指定位置」去扶，身材不同也一定扶得到
   ========================================================= */
const HAND3 = (() => {
  const { mix, sh } = K;
  // 這個身材把東西拿在胸前的位置：zf 離身體多遠、yc 胸口高度、k 大小
  const F = P => { const d = P.d, L = d.ua + d.fa; return { d, L, k: K.clamp(L / 9, .86, 1.1), zf: L * .86, yc: d.sy - 1.2, x: d.sx }; };
  // 雙手扶著的左右兩點（IK 用）：在 x＝±w、高 y、前面 z
  const grip = (P, name, w, y, z) => { P.d.ik = P.d.ik || {}; P.d.ik[name] = [P.st.flat ? 0 : -w, y, z]; };
  const MK = {
    camera(P){ const { k, zf, d } = F(P), y = d.sy + 1.4; grip(P, "cam", 2.5 * k, y - .4, zf); P.prop("camera", "torso", S => { S.push(0, y, zf + 1, 0, 12, 0, k); S.box(0, -2, 0, 6.8, 4.4, 2.6, "#39415a", { r: .6 }); S.box(0, 1.9, 0, 2.6, 1.2, 2, "#2b3147", { r: .3 }); S.lathe(0, .2, 1.2, [[1.9, 0], [1.9, 1.5], [1.6, 1.9], [1.2, 1.7], [0, 1.5]], "#565f7c", { rx: 90, seg: 24 }); S.ball(0, .2, 2.6, 1.15, 1.15, .4, "#8fd4ff", { mat: "gloss" }); S.box(2.2, .9, 1.2, 1.2, .8, .4, "#fff3c4", { r: .1, mat: "glow" }); S.ball(-2.4, 2.5, 0, .5, .35, .5, "#ff5a4a"); S.pop(); }); },
    box(P){ const { k, zf, d } = F(P), y = d.sy - 4.4; grip(P, "crate", 4.3 * k, y + .4, zf + .4); P.prop("box", "torso", S => { S.push(0, y - 2.6 * k, zf + 2.6 * k, 0, 0, 0, k); const c = "#d9a566"; S.box(0, 0, 0, 8.4, 5.6, 6, c, { r: .35 }); S.box(0, 4.4, 0, 8.8, 1.4, 6.4, mix(c, "#ffffff", .14), { r: .3 }); S.box(0, 0, .02, 1.5, 5.75, 6.5, "#f3ddb0", { r: .05, seg: 1 }); S.box(2.4, 1.4, 3.05, 1.8, 1.8, .1, "#ffffff", { r: .05, seg: 1 }); S.pop(); }); },
    paper(P){ const { k, zf, d } = F(P), y = d.sy - 1.2; grip(P, "sheet", 2.9 * k, y - 1, zf - .4); P.prop("paper", "torso", S => { S.push(0, y + .2, zf + .4, 0, -38, 0, k); S.box(0, -3.6, -.12, 6, 7.4, .16, "#e6d3a0", { r: .06, seg: 1 }); S.box(0, -3.4, .06, 5.6, 7, .14, "#fffdf4", { r: .05, seg: 1 }); [2.4, 1.3, .2, -.9, -2].forEach((q, i) => S.box(i === 4 ? -.8 : 0, q, -.2, i === 4 ? 2.8 : 4.4, .34, .06, "#8d9ab8", { r: .02, seg: 1 })); S.pop(); }); },
    phone2(P){ const { k, zf, d } = F(P), y = d.sy - 1; grip(P, "cell", 1.5 * k, y - 1.5, zf - .6); P.prop("phone2", "torso", S => { S.push(0, y, zf, 0, -34, 0, k); S.box(0, -2.4, 0, 2.9, 5, .6, "#2e3a63", { r: .3 }); S.box(0, -2.1, -.32, 2.4, 4.3, .12, "#9ad8ff", { r: .1, seg: 1, mat: "glow" }); S.pop(); }); },
    cup(P){ const { k } = F(P); P.prop("cup", "haF", S => { S.push(0, -1.9, 1.5, 0, 78, 0, k); S.lathe(0, -1.8, 0, [[0, 0], [1.35, 0], [1.6, .4], [1.75, 3.6], [1.5, 3.6], [1.35, .8], [0, .7]], "#ffffff", { seg: 20 }); S.lathe(0, .9, 0, [[1.55, 0], [0, .05]], "#7a4322", { seg: 16 }); S.ring(1.95, .2, 0, 1, .3, "#ffffff", { a: 16 }); S.pop(); }); },
    cig(P){ const { k } = F(P); P.prop("cig", "haF", S => { S.push(-.3, -2.4, 1, 0, 60, 0, k); S.cap([0, 0, 0], [0, 0, 2.6], .27, .27, "#ffffff", { seg: 8 }); S.cap([0, 0, 0], [0, 0, .8], .29, .29, "#e8a55a", { seg: 8 }); S.ball(0, 0, 2.75, .3, .3, .3, "#ff6a2a", { mat: "glow" }); S.pop(); }); },
    cigM(P){ const { k } = F(P); P.prop("cigM", "haF", S => { S.push(-.3, -2.2, 1.4, 0, 110, 0, k); S.cap([0, 0, 0], [0, 0, 2.6], .27, .27, "#ffffff", { seg: 8 }); S.ball(0, 0, 2.8, .4, .4, .4, "#ff7a2a", { mat: "glow" }); S.pop(); }); },
    broom(P){ const { k, d } = F(P), low = (d.sy + d.th + d.sh + d.an - d.ua * .87 - d.fa * .5) * 1.12 - 3.6; P.prop("broom", "haF", S => { S.push(0, -1.5, .4, 0, 27, 0, 1); S.cap([0, 6, 0], [0, -low + 4, 0], .42, .42, "#c98a4a", { seg: 10 }); S.box(0, -low + 2.6, 0, 5.6 * k, 1.6, 1.7, "#ff7a5a", { r: .4 }); S.box(0, -low - .6, 0, 5.8 * k, 3.6, 1.5, "#ffd25a", { r: .3, c2: "#e0a53a" }); S.pop(); }); },
    mop(P){ const { k, d } = F(P), low = (d.sy + d.th + d.sh + d.an - d.ua * .87 - d.fa * .5) * 1.12 - 3.6; P.prop("mop", "haF", S => { S.push(0, -1.5, .4, 0, 27, 0, 1); S.cap([0, 6, 0], [0, -low + 3, 0], .42, .42, "#c98a4a", { seg: 10 }); S.box(0, -low + 2, 0, 3.4 * k, 1.2, 1.7, "#7fbfe6", { r: .4 }); [-1.6, -.5, .6, 1.7].forEach((x, i) => S.cap([x * k * .8, -low + 1.6, 0], [x * k * 1.5, -low - 1.4, i % 2 ? .9 : -.7], .8, .7, "#fffaf0", { seg: 8 })); S.pop(); }); },
    tray(P){ const { k, zf, d } = F(P), y = d.sy - 3.6; grip(P, "tray", 4.2 * k, y - .5, zf + .2); P.prop("tray", "torso", S => { S.push(0, y, zf + 2.4 * k, 0, 0, 0, k); S.box(0, -.3, 0, 9.4, .7, 6.4, "#e08a4a", { r: .3 }); [[0, 3, 9.4, .5], [0, -3, 9.4, .5]].forEach(([x, z, w, q]) => S.box(x, 0, z, w, 1, q, "#c26f34", { r: .2 })); [-4.5, 4.5].forEach(x => S.box(x, 0, 0, .5, 1, 6.4, "#c26f34", { r: .2 })); S.lathe(-1.9, .4, -.2, [[0, 0], [1.1, 0], [1.5, 2.3], [1.25, 2.3], [.9, .5], [0, .5]], "#ffffff", { seg: 18 }); S.lathe(1.9, .4, .3, [[0, 0], [1.1, 0], [1.5, 2.3], [1.25, 2.3], [.9, .5], [0, .5]], "#8fd0ff", { seg: 18 }); S.pop(); }); },
    cloth(P){ const { k } = F(P); P.prop("cloth", "haF", S => { S.push(0, -2.4, .3, 0, 0, 0, k); S.pad(0, -1.1, 0, 5.2, 1.3, 3.4, "#9ad8ff", { e1: .7, e2: .6 }); S.pad(1.2, -1.7, .4, 2.6, 1, 2.6, "#c8ecff", { e1: .7, e2: .6 }); S.pop(); }); },
    bottle(P){ const { k } = F(P); P.prop("bottle", "haF", S => { S.push(0, -1.8, 1.2, 0, 96, 0, k); S.lathe(0, -3.4, 0, [[0, 0], [1.4, 0], [1.6, .3], [1.6, 4.4], [1.1, 5.6], [.6, 6.4], [.6, 8.2], [.75, 8.3], [.75, 8.9], [0, 9]], "#b0632a", { seg: 20 }); S.cyl(0, -2.4, 0, 1.66, 1.66, 2.6, "#fff3d6", { r: .05 }); S.pop(); }); },
    bottleT(P){ const { k } = F(P); P.prop("bottleT", "haF", S => { S.push(0, -1.8, 1.2, 0, 196, 0, k); S.lathe(0, -3.4, 0, [[0, 0], [1.4, 0], [1.6, .3], [1.6, 4.4], [1.1, 5.6], [.6, 6.4], [.6, 8.2], [.75, 8.3], [.75, 8.9], [0, 9]], "#b0632a", { seg: 20 }); S.cyl(0, -2.4, 0, 1.66, 1.66, 2.6, "#fff3d6", { r: .05 }); S.cap([0, 5.6, 0], [0, 10, 1.4], .22, .3, "#e8a35a", { seg: 8, mat: "glass" }); S.pop(); }); },
    tongs(P){ const { k } = F(P); P.prop("tongs", "haF", S => { S.push(0, -1.6, .4, 0, 30, 0, k); [-.5, .5].forEach(x => S.cap([x * .3, 0, 0], [x * 1.5, -5.6, 0], .24, .3, "#dfe6f0", { seg: 8, mat: "gold" })); S.box(0, -7.4, 0, 1.7, 1.7, 1.7, "#dff4ff", { r: .3 }); S.pop(); }); },
    // 家用電話的話筒：跟手機一樣貼著臉
    receiver(P){ const c = "#d8453a"; P.handset(S => { if (P.hs.flat){ S.push(-P.hs.flat, 0, 0, -90); STYLES.paper.cut(S, K.shape([[-1.9, -4.4], [1.5, -4.4], [.9, -2], [.9, 2], [1.5, 4.4], [-1.9, 4.4]], .3), .4, c, { b: .3 }); S.pop(); return; }
      S.cap([0, -3, 0], [0, 2.6, 0], .8, .8, c, { seg: 12 }); [-3.1, 2.7].forEach(y => { S.lathe(.1, y, 0, [[0, 0], [1.3, 0], [1.55, .4], [1.55, 1.2], [0, 1.3]], c, { rz: -90, seg: 20 }); S.lathe(1.3, y, 0, [[1.1, 0], [0, .1]], sh(c, -.35), { rz: -90, seg: 16 }); }); }, P.hs, "receiver"); },
    // 威士忌杯：矮矮的玻璃杯，裡面一點酒
    tumbler(P){ const { k } = F(P); P.prop("tumbler", "haF", S => { S.push(0, -1.7, 1.7, 0, 78, 0, k); S.lathe(0, -1.7, 0, [[0, 0], [1.7, 0], [1.85, .3], [1.9, 2.2], [0, 2.2]], "#e09a3c", { seg: 20 }); S.lathe(0, .4, 0, [[1.9, 0], [2, 1.7], [1.75, 1.7], [1.7, .1]], "#e6f6ff", { seg: 20, mat: "glass" }); S.ring(0, 2.05, 0, 1.88, .16, "#ffffff", { rx: 90, a: 22 }); S.pop(); }); },
    // 冰桶：兩手扶著兩邊
    bucket(P){ const { k, zf, d } = F(P), y = d.sy - 4.4; grip(P, "pail", 4.1 * k, y + .6, zf + .8); P.prop("bucket", "torso", S => { S.push(0, y - 3.6 * k, zf + 3.2 * k, 0, 0, 0, k); S.lathe(0, 0, 0, [[0, 0], [3.1, 0], [3.4, .4], [4.2, 7], [4.6, 7.1], [4.6, 7.9], [3.9, 7.9], [3.7, 6.2], [0, 6.2]], "#b9c4d2", { seg: 26, mat: "gold" }); [[-1.5, .4, 20], [1.3, 1, -15], [.2, -1.6, 40]].forEach(([x, z, r]) => S.box(x, 5.9, z, 2.3, 2.1, 2.3, "#e4f6ff", { r: .4, ry: r })); S.pop(); }); },
    // 皮夾：兩手抓在胸口
    wallet(P){ const { k, d } = F(P); P.prop("wallet", "torso", S => { S.push(0, d.sy - 2.4, (d.ua + d.fa) * .56 + 1.5, 0, -14, 0, k); S.box(0, -1.3, 0, 4.4, 3.2, .8, "#7a4a30", { r: .3 }); S.box(0, 1.5, 0, 4.4, .3, .84, "#5a3420", { r: .1, seg: 1 }); S.box(1.3, -.2, .42, 1.2, 1, .12, "#c9a14e", { r: .1, seg: 1 }); S.pop(); }); },
    slip(P){ const { k } = F(P); P.prop("slip", "haF", S => { S.push(0, -3, .6, 0, 40, 0, k); S.box(0, -4.2, 0, 4, 5.4, .18, "#fffdf4", { r: .06, seg: 1 }); [-1, -2, -3].forEach(y => S.box(0, y, .1, 2.8, .3, .08, "#8d9ab8", { r: .02, seg: 1 })); S.pop(); }); },
    // 小企鵝玩偶：兩手抱在胸口
    plush(P){ const { k, zf, d } = F(P), y = d.sy - 4.2, N = "#2b3d63"; grip(P, "plush", 2.3 * k, y - .6, zf * .92); P.prop("plush", "torso", S => { S.push(0, y, zf * .82, 0, -8, 0, k); S.ball(0, -1.4, 0, 2.6, 3.1, 2.2, N, { a: 18, b: 12 }); S.ball(0, -1.6, .8, 1.95, 2.4, 1.7, "#ffffff", { a: 16, b: 11 }); S.ball(0, 2.3, 0, 2.3, 2.1, 2, N, { a: 18, b: 12 }); [-1, 1].forEach(s => { S.ball(s * .9, 2.3, 1.05, 1, 1.15, 1, "#ffffff", { a: 12, b: 9 }); S.ball(s * .85, 2.5, 2, .32, .42, .2, "#1c2438", { a: 8, b: 6 }); S.ball(s * 1.3, -4.3, 1.3, 1, .6, 1.4, "#f0a030", { a: 10, b: 7 }); }); S.ball(0, 1.7, 2.1, .65, .42, .8, "#f0a030", { a: 10, b: 7 }); S.pop(); }); },
    // 小孩的衣服：摺到一半，捧在手上
    shirt(P){ const { k, zf, d } = F(P), y = d.sy - 5.6, c = "#ff9ab8"; grip(P, "shirt", 3 * k, y - .4, zf * .9); P.prop("shirt", "torso", S => { S.push(0, y, zf + 1.6 * k, 0, 22, 0, k); S.box(0, -.6, 0, 7, 1.3, 5.6, c, { r: .5 }); S.box(-2.2, .6, .4, 2.4, .8, 4.4, mix(c, "#ffffff", .2), { r: .35 }); S.box(1, .6, -1.9, 2.8, .6, 1, "#ffffff", { r: .25, seg: 1 }); S.box(3.6, -1.6, 1, .8, 2.4, 2.6, mix(c, "#ffffff", .1), { r: .3 }); S.pop(); }); },
    // 照片：兩手拿著看
    snap(P){ const { k, zf, d } = F(P), y = d.sy - 1.6; grip(P, "snap", 2.3 * k, y - 1.2, zf - .4); P.prop("snap", "torso", S => { S.push(0, y, zf + .2, 0, -40, 0, k); S.box(0, -2.6, 0, 4.8, 5.4, .18, "#fffdf6", { r: .06, seg: 1 }); S.box(0, -2, -.14, 4.1, 4, .08, "#9fd8ee", { r: .02, seg: 1 }); S.ball(0, .1, -.2, .95, 1, .12, "#ffdcb8", { a: 12, b: 7 }); S.ball(0, .75, -.2, 1.05, .55, .14, "#3a2a20", { a: 12, b: 7 }); S.box(0, -1.9, -.2, 2.1, 1.5, .08, "#ff9ab8", { r: .02, seg: 1 }); S.pop(); }); },
    // 報紙：攤開來，兩手各抓一邊
    news(P){ const { k, zf, d } = F(P), y = d.sy + .4; grip(P, "news", 5 * k, y - 3.2, zf - .3); P.prop("news", "torso", S => { [-1, 1].forEach(s => { S.push(0, y, zf + .8, 0, -20, 0, k); S.push(0, 0, 0, s * 16, 0, 0, 1); S.box(s * 2.8, -5.2, 0, 5.6, 8.4, .16, "#f3efe2", { r: .04, seg: 1 }); [.14, -.14].forEach(z => { S.box(s * 2.8, 1.6, z, 4.6, .9, .04, "#4a5264", { r: .02, seg: 1 }); [0, 1, 2, 3, 4].forEach(i => S.box(s * 2.8 + (i > 2 ? -1.2 : 0), .4 - i * 1.05, z, i > 2 ? 2.2 : 4.6, .32, .04, "#a4abb8", { r: .02, seg: 1 })); S.box(s * 2.8 + 1.2, -3.9, z, 2, 2, .04, "#8d9ab0", { r: .02, seg: 1 }); }); S.pop(); S.pop(); }); }); },
    // 無線電：湊在嘴邊
    walkie(P){ const { k } = F(P); P.prop("walkie", "haF", S => { S.push(0, -1.9, 1.3, 0, 74, 0, k); S.box(0, -2.7, 0, 2.2, 5.4, 1.5, "#262b36", { r: .35 }); S.cap([-.6, 2.4, 0], [-.6, 5.6, 0], .26, .2, "#1b1f28", { seg: 8 }); S.box(0, .7, .8, 1.5, 1.1, .1, "#a8e0c0", { r: .05, seg: 1, mat: "glow" }); [-.4, -1.2, -2].forEach(y => S.box(0, y, .78, 1.4, .3, .1, "#5a6478", { r: .04, seg: 1 })); S.pop(); }); },
    // 手銬：兩手併在腿上
    cuffs(P){ const { k, d } = F(P), y = d.sy - 7, z = (d.ua + d.fa) * .72; grip(P, "lap", 1.3 * k, y, z); P.prop("cuffs", "torso", S => { S.push(0, y, z, 0, 0, 0, k); [-1.3, 1.3].forEach(x => S.ring(x, .6, -.4, 1.35, .32, "#c9d2de", { rx: 62, a: 18, b: 6, mat: "gold" })); S.cap([-.5, .5, .5], [.5, .5, .5], .24, .24, "#aeb8c6", { seg: 7 }); S.pop(); }); },
    // 外套：整件抱在懷裡，兩隻袖子垂下來
    coat(P){ const { k, zf, d } = F(P), f = P.st.flat, y = d.sy - 3.7, c = "#3aa86a"; grip(P, "coat", 3 * k, y - .4, zf * 1.02); P.prop("coat", "torso", S => { S.push(0, y, f ? zf * .8 : zf * .92, f ? -90 : 0, f ? 0 : -8, 0, k); S.pad(0, -4, 0, 8.8, 7.4, f ? 2.4 : 5, c, { e1: .5, e2: .55 }); S.ring(0, 3.1, -.3, 2, .85, sh(c, -.16), { rx: 74, a: 18, b: 6 }); [[-3.9, -1], [4, 1]].forEach(([x, s]) => S.cap([x, 1.4, .8], [x + s * .8, -4.8, 2], 1.4, 1.15, sh(c, -.09), { seg: 12 })); S.box(0, -2.4, f ? 1.1 : 2.36, 7.4, 1, .3, "#dfe8ea", { r: .1, seg: 1 }); S.box(1.9, .5, f ? 1 : 2.2, 2.2, 1.5, .3, "#ffffff", { r: .1, seg: 1 }); S.pop(); }); },
    // 紙蓮花：兩手捧著，花瓣往外翻
    lotus(P){ const { k, zf, d } = F(P), y = d.sy - 3.6; grip(P, "lotus", 2 * k, y - .3, zf * .9); P.prop("lotus", "torso", S => { S.push(0, y, zf + .4, 0, 0, 0, k); [[8, 3.6, 58, 0, "#f0b030"], [7, 3.1, 34, 22, "#f9cf58"], [4, 2.4, 12, 8, "#ffeaa8"]].forEach(([n, l, a, off, c]) => { for (let i = 0; i < n; i++){ S.push(0, 0, 0, i * 360 / n + off, 0, 0, 1); S.push(0, 0, 0, 0, a, 0, 1); S.ball(0, l / 2, .2, 1, l / 2, .34, c, { a: 10, b: 8 }); S.pop(); S.pop(); } }); S.pop(); }); },
    // 工地安全帽：脫下來，兩手拿在肚子前面
    hardhat(P){ const { k, zf, d } = F(P), y = d.sy - 5.4, c = "#f7c52c"; grip(P, "hardhat", 4.1 * k, y + .8, zf * .9); P.prop("hardhat", "torso", S => { S.push(0, y, zf + 2.4 * k, 0, 16, 0, k * .43); S.lathe(0, 0, 0, [[9.8, -1], [11.5, -1.2], [11.9, -.7], [10.8, 0], [10.7, 2.6], [10, 5.4], [8.2, 8], [5, 9.9], [0, 10.5]], c, { seg: 36 }); S.lathe(0, -.6, 1.6, [[8, 0], [12.8, -1], [13.1, -.4], [8, 1.1]], sh(c, -.12), { seg: 22, a0: -56, a1: 56, sx: .9 }); S.cap([0, 10, -5], [0, 8.6, 7.4], 1, 1, mix(c, "#ffffff", .3), { seg: 10 }); S.pop(); }); },
    // 右手拿吹風機，對著左手上的小攝影機吹
    dryer(P){ const { k, zf, d } = F(P), f = P.st.flat, y = d.sy - 2, c = "#f58ab4"; grip(P, "blow", 3.1 * k, y - 1, zf * .9); P.prop("dryer", "torso", S => { S.push(0, y, zf * (f ? 1.25 : .98), f ? -90 : 0, 0, 0, k); S.cap([-3.1, -2.4, 0], [-2.8, 1.4, 0], .9, .95, sh(c, -.1), { seg: 12 }); S.lathe(-4.8, 2.4, 0, [[0, 0], [1.6, 0], [1.9, .5], [1.95, 2], [1.35, 4.4], [1.5, 4.6], [1.5, 5.2], [0, 5]], c, { rz: -90, seg: 22 }); S.box(3.4, .2, 0, 3, 2.3, 1.7, "#2b3140", { r: .35 }); S.lathe(3.7, 1.4, .8, [[0, 0], [.85, 0], [.85, .6], [0, .6]], "#151922", { rx: 90, seg: 16 }); S.ball(3.7, 1.4, 1.45, .5, .5, .16, "#7fc4e8", { a: 10, b: 6 }); S.pop(); }); },
    // 筷子夾著幾條麵
    sticks(P){ const { k } = F(P); P.prop("sticks", "haF", S => { S.push(0, -1.6, 1, 0, 62, 0, k); [-.34, .34].forEach(x => S.cap([x, 2.2, 0], [x * .6, -7.4, 0], .26, .2, "#b8743a", { seg: 7 })); [-.7, 0, .7].forEach((z, i) => S.cap([0, -6.8, z * .5], [.2, -7.4, 3 + i * .7], .3, .22, "#ffd97a", { seg: 6 })); S.pop(); }); },
    // 撕開一角的小包（解酒液）
    pouch(P){ const { k } = F(P), f = P.st.flat; P.prop("pouch", "haF", S => { S.push(0, -1.8, 1.4, 0, 84, 0, k); S.push(0, 0, 0, f ? 90 : 0, 0, 0, 1); S.pad(0, -2.8, 0, 3.7, 5.2, 1.5, "#f0903a", { e1: .6, e2: .5 }); S.box(0, -1.2, 0, 3.4, 1.7, 1.62, "#fff3d8", { r: .5 }); S.box(0, 2.1, 0, 3.3, .7, .5, "#d8742a", { r: .2, seg: 1 }); S.box(.8, 2.7, 0, 1.2, 1.1, .5, "#f0903a", { r: .2, seg: 1 }); S.pop(); S.pop(); }); }
  };
  // 走路的時候也一直捧著的東西 → 兩手扶在哪裡
  const LOAD = { bucket: "pail", box: "crate", tray: "tray" };
  // 需要的時候才做；畫風自己有做的（放大鏡、電話、筆記本）用畫風自己的
  function need(P, name){ if (P.props[name] || !MK[name]) return; MK[name](P); P.props[name].traverse(o => { if (o.isMesh && o.name !== "outline" && !/^(glow|glass|blob)$/.test(o.name)) o.castShadow = true; }); }

  /* ---------- 3D 專用的動作調整（角度跟 sprite2 一樣的寫法；iF/iB＝手伸到 ik 指定的位置） ---------- */
  const SIT = { hF: 86, kF: 86, hB: 86, kB: 86, seat: 1 }, both = (n, more) => ({ ik: { F: n, B: n }, ...more });
  const TUNE = {
    photo: both("cam", { t: .9, hand: "camera", k: [{ iF: 1, iB: 1, hx: 10, lean: 2 }, { iF: 1, iB: 1, hx: 12, lean: 4, bob: -.2 }] }),
    read: both("sheet", { t: 1.6, hand: "paper", k: [{ iF: 1, iB: 1, hx: 15, lean: 3 }, { iF: 1, iB: 1, hx: 18, hz: 3, lean: 3 }] }),
    text: both("cell", { t: .8, hand: "phone2", k: [{ iF: 1, iB: 1, hx: 16, lean: 3 }, { iF: 1, iB: 1, hx: 17, hz: -3, lean: 3 }] }),
    sitText: both("cell", { t: .8, hand: "phone2", k: [{ ...SIT, iF: 1, iB: 1, hx: 15, lean: 3 }, { ...SIT, iF: 1, iB: 1, hx: 17, hz: -3, lean: 3 }] }),
    hold: both("tray", { t: 1.4, hand: "tray", k: [{ iF: 1, iB: 1 }, { iF: 1, iB: 1, bob: -.25, hx: 2 }] }),
    pickup: both("crate", { t: .3, once: true, hand: "box", k: [{ lean: 34, hF: 50, kF: 70, hB: 30, kB: 70, sF: 30, eF: 10, sB: 30, eB: 10, hx: 10 }, { lean: 30, hF: 50, kF: 70, hB: 30, kB: 70, iF: 1, iB: 1, hx: 10 }, { lean: 10, hF: 20, kF: 30, hB: 10, kB: 30, iF: 1, iB: 1 }, { iF: 1, iB: 1, lean: -3 }] }),
    drink: { t: .55, hand: "cup", ik: { F: "mouth" }, k: [{ sF: 34, eF: 74, tF: 10 }, { iF: .8, sF: 50, eF: 100, hx: -2 }, { iF: 1, sF: 56, eF: 108, hx: -10, lean: -3 }, { iF: .8, sF: 50, eF: 100, hx: -2 }] },
    sitDrink: { t: .55, hand: "cup", ik: { F: "mouth" }, k: [{ ...SIT, sF: 46, eF: 56, tF: 10 }, { ...SIT, iF: .8, sF: 50, eF: 100 }, { ...SIT, iF: 1, sF: 56, eF: 108, hx: -9, lean: -3 }, { ...SIT, iF: .8, sF: 50, eF: 100 }] },
    // 坐在桌子後面、面向鏡頭：倒酒、夾冰塊、抓著胸口、伏到桌上
    sitPour: { t: .6, hand: "bottle", hands: ["bottle", "bottleT", "bottleT", "bottle"], k: [{ ...SIT, sF: 62, eF: 30, tF: 18, sB: 40, eB: 30, hx: 8 }, { ...SIT, sF: 84, eF: 14, tF: 24, sB: 46, eB: 24, hx: 12, lean: 5 }, { ...SIT, sF: 86, eF: 12, tF: 24, sB: 46, eB: 24, hx: 13, lean: 6 }, { ...SIT, sF: 66, eF: 28, tF: 18, sB: 40, eB: 30, hx: 9 }] },
    sitIce: { t: .55, hand: "tongs", k: [{ ...SIT, sF: 72, eF: 24, tF: 14, sB: 40, eB: 30, hx: 10 }, { ...SIT, sF: 84, eF: 8, tF: 24, sB: 44, eB: 26, hx: 13, lean: 6 }, { ...SIT, sF: 76, eF: 22, tF: 20, sB: 40, eB: 30, hx: 11, lean: 3 }] },
    sitClutch: { t: .5, ik: { F: "chest", B: "chest" }, k: [{ ...SIT, iF: 1, sB: 60, eB: 20, lean: 6, hx: 4, mo: 1 }, { ...SIT, iF: 1, iB: .7, lean: 12, hx: 12, es: 1, mo: 1, hz: 5 }, { ...SIT, iF: 1, sB: 66, eB: 14, lean: 9, hx: -4, es: 1, mo: 1, hz: -5 }] },
    // 坐著，兩手把一樣小東西緊緊抓在胸口
    sitHug: both("chest", { t: 1.5, hand: "wallet", k: [{ ...SIT, iF: 1, iB: 1, lean: 5, hx: 11 }, { ...SIT, iF: 1, iB: 1, lean: 6, hx: 15, hz: 3, bob: -.2 }] }),
    slump: { t: .25, once: true, k: [{ ...SIT, sF: 40, eF: 40, sB: 36, eB: 40, lean: 6, es: 1 }, { ...SIT, sF: 30, eF: 30, sB: 26, eB: 30, lean: -4, hx: -8, es: 1 }, { ...SIT, sF: 60, eF: 20, sB: 56, eB: 20, lean: 14, hx: 16, es: 1 }, { ...SIT, sF: 100, eF: 10, sB: 96, eB: 14, lean: 32, hx: 40, es: 1 }, { ...SIT, sF: 112, eF: 6, sB: 106, eB: 10, lean: 36, hx: 46, hz: 10, es: 1 }] },
    // 坐著睡著了：頭歪一邊，慢慢點頭
    doze: { t: 2.2, k: [{ ...SIT, sF: 40, eF: 42, sB: 36, eB: 46, lean: -4, hx: 12, hz: 14, es: 1 }, { ...SIT, sF: 40, eF: 42, sB: 36, eB: 46, lean: -2, hx: 20, hz: 17, es: 1, bob: -.3 }] },
    smoke: { t: .7, hand: "cig", hands: ["cig", "cig", "cigM", "cigM", "cig", "cig"], ik: { F: "mouth" }, k: [{ sF: 26, eF: 78, tF: 10 }, { sF: 26, eF: 80, tF: 10, bob: -.2 }, { iF: 1, sF: 50, eF: 100, hx: 3 }, { iF: 1, sF: 50, eF: 102, hx: 5 }, { sF: 32, eF: 80, tF: 10, hx: -8 }, { sF: 26, eF: 78, tF: 10, hx: -6 }] },
    cry: { t: .4, ik: { F: "face", B: "face" }, k: [{ iF: 1, iB: 1, lean: 8, hx: 18, es: 1 }, { iF: 1, iB: 1, lean: 11, hx: 22, es: 1, bob: -.4 }] },
    sitCry: { t: .4, ik: { F: "face", B: "face" }, k: [{ ...SIT, iF: 1, iB: 1, lean: 12, hx: 18, es: 1 }, { ...SIT, iF: 1, iB: 1, lean: 15, hx: 22, es: 1, bob: -.3 }] },
    type: { t: .2, k: [{ ...SIT, lean: 6, sF: 52, eF: 36, tF: 10, sB: 48, eB: 40, tB: 10, hx: 8 }, { ...SIT, lean: 6, sF: 48, eF: 42, tF: 10, sB: 53, eB: 34, tB: 10, hx: 8 }] },
    give: { t: .35, once: true, hand: "slip", k: [{ sF: 40, eF: 40 }, { sF: 74, eF: 10, lean: 3 }, { sF: 80, eF: 6, lean: 4 }] },
    rummage: { t: .4, k: [{ lean: 30, hF: 40, kF: 50, hB: 20, kB: 50, sF: 40, eF: 10, sB: 50, eB: 10, hx: 12 }, { lean: 32, hF: 40, kF: 50, hB: 20, kB: 50, sF: 56, eF: 4, sB: 34, eB: 20, hx: 14, tw: 6 }, { lean: 30, hF: 40, kF: 50, hB: 20, kB: 50, sF: 34, eF: 20, sB: 58, eB: 6, hx: 12, tw: -6 }] },
    // 坐著：抱著玩偶、摺小孩的衣服、看照片、看報紙、上著手銬低著頭
    sitPlush: both("plush", { t: 1.4, hand: "plush", k: [{ ...SIT, iF: 1, iB: 1, lean: 7, hx: 20, es: 1 }, { ...SIT, iF: 1, iB: 1, lean: 9, hx: 24, hz: 4, es: 1, bob: -.3 }] }),
    sitFold: both("shirt", { t: 1.3, hand: "shirt", k: [{ ...SIT, iF: 1, iB: 1, lean: 8, hx: 18 }, { ...SIT, iF: 1, iB: 1, lean: 10, hx: 21, tw: 4, bob: -.2 }] }),
    sitSnap: both("snap", { t: 1.8, hand: "snap", k: [{ ...SIT, iF: 1, iB: 1, lean: 5, hx: 16 }, { ...SIT, iF: 1, iB: 1, lean: 6, hx: 19, hz: 3 }] }),
    sitNews: both("news", { t: 2.2, hand: "news", k: [{ ...SIT, iF: 1, iB: 1, hx: 8 }, { ...SIT, iF: 1, iB: 1, hx: 10, hz: -3 }] }),
    sitCuff: both("lap", { t: 1.7, hand: "cuffs", k: [{ ...SIT, iF: 1, iB: 1, lean: 7, hx: -8 }, { ...SIT, iF: 1, iB: 1, lean: 8, hx: -4, bob: -.2 }] }),
    // 坐著：抱著外套、摺紙蓮花、喝小瓶的、吃麵、寫筆記、兩手放在前面看著自己的手；站著：安全帽拿在手上、用吹風機烘東西、搓手
    sitCoat: both("coat", { t: 1.6, hand: "coat", k: [{ ...SIT, iF: 1, iB: 1, lean: 4, hx: 10 }, { ...SIT, iF: 1, iB: 1, lean: 5, hx: 14, hz: 4, bob: -.2 }] }),
    sitLotus: both("lotus", { t: .8, hand: "lotus", k: [{ ...SIT, iF: 1, iB: 1, lean: 6, hx: 18 }, { ...SIT, iF: 1, iB: .9, lean: 6, hx: 20, tw: 3 }, { ...SIT, iF: .9, iB: 1, lean: 7, hx: 20, tw: -3 }] }),
    sitSip: { t: .6, hand: "pouch", ik: { F: "mouth" }, k: [{ ...SIT, sF: 46, eF: 56, tF: 10, lean: -3, hx: 3 }, { ...SIT, sF: 46, eF: 58, tF: 10, lean: -3, hx: 5 }, { ...SIT, iF: .8, sF: 50, eF: 100, lean: -3 }, { ...SIT, iF: 1, sF: 56, eF: 108, hx: -10, lean: -6 }, { ...SIT, iF: .8, sF: 50, eF: 100, lean: -4 }] },
    sitEat: { t: .7, hand: "sticks", ik: { F: "mouth" }, k: [{ ...SIT, sF: 58, eF: 34, tF: 14, sB: 40, eB: 44, tB: 14, lean: 7, hx: 17 }, { ...SIT, iF: .8, sF: 58, eF: 60, tF: 10, sB: 40, eB: 44, tB: 14, lean: 7, hx: 10 }, { ...SIT, iF: .94, sF: 58, eF: 70, sB: 40, eB: 44, tB: 14, lean: 6, hx: 5, mo: 1 }, { ...SIT, sF: 58, eF: 40, tF: 14, sB: 40, eB: 44, tB: 14, lean: 5, hx: 3 }] },
    sitNote: { t: .3, hand: "note", k: [{ ...SIT, sF: 34, eF: 80, tF: 34, sB: 30, eB: 80, tB: 30, hx: 19, lean: 6 }, { ...SIT, sF: 36, eF: 84, tF: 26, sB: 30, eB: 80, tB: 30, hx: 19, lean: 6 }, { ...SIT, sF: 33, eF: 86, tF: 38, sB: 30, eB: 80, tB: 30, hx: 17, lean: 6 }] },
    sitHands: both("palms", { t: 1.9, k: [{ ...SIT, iF: 1, iB: 1, lean: 7, hx: 19 }, { ...SIT, iF: 1, iB: 1, lean: 8, hx: 23, bob: -.2 }] }),
    holdHat: both("hardhat", { t: 1.7, hand: "hardhat", k: [{ iF: 1, iB: 1, lean: 2, hx: 11 }, { iF: 1, iB: 1, lean: 3, hx: 15, bob: -.25 }] }),
    blow: both("blow", { t: .5, hand: "dryer", k: [{ iF: 1, iB: 1, lean: 3, hx: 13 }, { iF: 1, iB: 1, lean: 4, hx: 14, hy: -6, tw: 3 }, { iF: 1, iB: 1, lean: 3, hx: 13, hy: 4, tw: -2 }] }),
    wring: both("rub", { t: .24, k: [{ iF: 1, iB: .84, lean: 4, hx: 9 }, { iF: .84, iB: 1, lean: 4, hx: 11 }] }),
    // 跌坐在地上哭：膝蓋弓起來，手摀著臉
    sitFloor: { t: .5, ik: { F: "face", B: "face" }, k: [{ hF: 138, kF: 118, hB: 130, kB: 112, iF: 1, iB: 1, lean: 12, hx: 14, es: 1 }, { hF: 138, kF: 118, hB: 130, kB: 112, iF: 1, iB: 1, lean: 15, hx: 19, es: 1, bob: -.3 }] },
    // 拿無線電講話；手放在前面的東西上
    walkie: { t: 1.1, hand: "walkie", ik: { F: "mouth" }, k: [{ iF: 1, sF: 50, eF: 100, hx: 4 }, { iF: 1, sF: 50, eF: 102, hx: 7, bob: -.2 }] },
    handOn: { t: 1.8, k: [{ sF: 44, eF: 18, tF: 8, lean: 5, hx: 12 }, { sF: 44, eF: 18, tF: 8, lean: 6, hx: 15, hz: 3, bob: -.2 }] },
    lie: { t: 1.6, k: [{ rot: -90, sF: 6, eF: 8, sB: 6, eB: 8, hF: 0, kF: 2, hB: 0, kB: 2, es: 1, hx: 8 }, { rot: -90, sF: 8, eF: 8, sB: 8, eB: 8, hF: 0, kF: 2, hB: 0, kB: 2, es: 1, hx: 8, bob: .25 }] }
  };
  // 嘴、眼的位置：照各畫風的下巴位置推
  function setup(P){ const d = P.d, c = (d.ik && d.ik.chin) || [-1.2, d.tH + (d.chinY || .6), d.chinZ || 5]; d.ik = { ...(d.ik || {}) }; d.ik.mouth = d.ik.mouth || [P.st.flat ? 0 : c[0] * .8 - .4, c[1] + 1.6, c[2] + .8]; d.ik.chest = d.ik.chest || [P.st.flat ? 0 : -.6, d.sy - 1.6, (d.ua + d.fa) * .56]; d.ik.face = d.ik.face || [P.st.flat ? 0 : c[0] - 1, c[1] + 3.4, c[2] + .4]; const L = d.ua + d.fa; d.ik.rub = d.ik.rub || [P.st.flat ? 0 : -.6, d.sy - 4.4, L * .74]; d.ik.palms = d.ik.palms || [P.st.flat ? 0 : -2.2, d.sy - 5.4, L * .84]; }
  return { MK, need, TUNE, LOAD, setup };
})();
