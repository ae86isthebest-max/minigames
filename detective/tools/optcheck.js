// 推理題的選項寫得平不平均：node optcheck.js [集數…]（不寫就全部）。要先開 http://localhost:8765
// 只看字面，不看對錯的內容。每一集印一行；太偏的那一集會列出是哪幾題，最後印 OPT CHECK PASS 或 FAIL
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto("http://localhost:8765/index.html"); await p.waitForFunction(() => typeof CASES !== "undefined");
  const want = process.argv.slice(2).map(Number);
  const rows = await p.evaluate(() => {
    const len = s => [...s.replace(/<[^>]+>/g, "")].reduce((n, c) => n + (c.charCodeAt(0) < 0x2000 ? 0.55 : 1), 0);
    const NO = /^(沒|不(?!知道)|很難|站不住|做不到|進不|打不)/;
    return CASES.map((c, k) => {
      const list = { long: [], much: [], comma: [], no: [], n: 0 };
      c.reasoning.forEach((q, i) => {
        const free = q.options.map((t, j) => [t, j]).filter(([t]) => !OPT_LAST.test(t)); if (free.length < 2) return;
        list.n++;
        const mine = q.options[q.answer], rest = free.filter(([, j]) => j !== q.answer).map(([t]) => t);
        const L = len(mine), M = Math.max(...rest.map(len)), only = f => f(mine) && !rest.some(f);
        if (L > M) list.long.push(i + 1);
        if (L > M * 1.5 && L > M + 4) list.much.push(i + 1);                    // 比別的選項長很多
        if (only(t => /[，,：:；;]/.test(t))) list.comma.push(i + 1);             // 只有它有標點
        if (only(t => NO.test(t))) list.no.push(i + 1);                          // 只有它是否定的
        if (q.ans && q.ans === mine) list.much.push(i + 1);                      // ans 要寫完整的那一句，不是照抄選項
      });
      return { ep: k + 1, ...list };
    });
  });
  let bad = 0; const sum = { n: 0, long: 0, comma: 0, no: 0 };
  for (const r of rows.filter(r => !want.length || want.includes(r.ep))) {
    for (const k in sum) sum[k] += k === "n" ? r.n : r[k].length;
    const over = (a, lim) => a.length > Math.max(2, r.n * lim), why = [];
    if (over(r.long, 0.45)) why.push("最長的 " + r.long);
    if (r.much.length) why.push("長太多 " + r.much);
    if (over(r.comma, 0.3)) why.push("只有它有標點 " + r.comma);
    if (over(r.no, 0.3)) why.push("只有它是否定的 " + r.no);
    if (why.length) bad++;
    console.log(`第 ${r.ep} 集 ${r.n} 題：最長 ${r.long.length}、標點 ${r.comma.length}、否定 ${r.no.length}${why.length ? "　← 改第 " + why.join("；") + " 題" : ""}`);
  }
  console.log(`合計 ${sum.n} 題：最長 ${sum.long}、標點 ${sum.comma}、否定 ${sum.no}`);
  console.log(bad ? `OPT CHECK FAIL ${bad} 集` : "OPT CHECK PASS");
  await b.close(); process.exit(bad ? 1 : 0);
})();
