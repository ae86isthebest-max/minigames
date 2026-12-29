// 案情頁的章節圖、證物卡的現場圖，要用自己那一天的光和擺設（第二天早上的標題，不可以配第一晚的夜景）。最後要印出 DAY PICTURES TEST PASS。
//   章節圖：第幾天就用第幾天；資料裡 sceneOpt 自己寫了 phase 的照它（列在「自己指定了別天」，只是提醒，要確定是故意的）。
//   證物圖：用這件證物第一天查得到的那一天（文字也是照那一天寫的）；sceneOpt 自己寫了 phase 的照它。
// node tools/daypics.js [port=8765]
const { chromium } = require('playwright');
const URL = `http://localhost:${process.argv[2] || 8765}/index.html`;
(async () => { const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(URL);
  const r = await p.evaluate(async () => { window.uiConfirm = async () => true; window.uiAlert = async () => {}; window.toast = () => {};
    const bad = [], own = [], n = { eps:CASES.length, chapters:0, evidence:0 }, opts = h => { const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('canvas[data-scene]')].map(c => JSON.parse(c.dataset.opt)); };
    for (let i = 0; i < CASES.length; i++){ localStorage.clear(); ARC.reload(); await openCase(i); let g = 0; while (inter && g++ < 300) interOpen(interLine()) ? interPick(0, true) : interNext(0); if (!art()) continue; const ep = '第 ' + (i + 1) + ' 集 ';
      if (multi()) phasesOf(C).forEach((P, k) => { if (!P.scene) return; S.phase = k; n.chapters++; const o = opts(vBrief())[0] || {}, want = P.sceneOpt && P.sceneOpt.phase !== undefined ? P.sceneOpt.phase : k; if (o.phase !== want) bad.push(ep + '章節圖 ' + k + '：用了 ' + o.phase + '，應該是 ' + want); if (want !== k) own.push(ep + '章節 ' + k + ' → ' + want); });
      for (const it of [...allItems(), ...tests()]){ if (!it.scene || it.anim) continue; n.evidence++; const o = opts(itemBody(it, false))[0] || {}, want = it.sceneOpt && it.sceneOpt.phase !== undefined ? it.sceneOpt.phase : it.phase || 0; if (o.phase !== want) bad.push(ep + it.id + '：用了 ' + o.phase + '，應該是 ' + want); } }
    return { bad, own, n }; });
  console.log(`${r.n.eps} 集，${r.n.chapters} 張章節圖，${r.n.evidence} 張證物圖`); if (r.own.length) console.log('自己指定了別天：' + r.own.join('、')); r.bad.slice(0, 40).forEach(x => console.log('✗', x)); if (errs.length) console.log('errors', errs.slice(0, 5));
  console.log(r.bad.length || errs.length ? 'DAY PICTURES TEST FAIL ' + r.bad.length : 'DAY PICTURES TEST PASS'); if (r.bad.length || errs.length) process.exitCode = 1; await b.close(); })();
