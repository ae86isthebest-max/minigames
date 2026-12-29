// 資料文字裡的記號（<b> 粗體、<u> 底線、<s> 刪除線）：每一集把線索全部拿到，一個一個打開來看。最後要印出 MARKS TEST PASS。
//   畫面上不可以看到 <b> 這種英文字母（證物卡、文件、監視器、化驗、報告、筆記、口供、對話框）；證物卡的粗體要跟文字排在同一行；
//   表格裡不可以有粗體（會先幫玩家指出要圈哪一行）；記號要成對；每一種用法都只能用上面三種。
// node tools/marks.js [port=8765]　（ONLY=6,45 只看幾集）
const { chromium } = require('playwright');
const URL = `http://localhost:${process.argv[2] || 8765}/index.html`, ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map(Number);
const one = async i => {
  window.uiConfirm = async () => true; window.uiAlert = async () => {}; window.toast = () => {}; localStorage.clear(); ARC.reload();
  await openCase(i); let g = 0; while (inter && g++ < 300) interOpen(interLine()) ? interPick(0, true) : interNext(0);
  const bad = [], n = { texts:0, marks:0 }, TAG = /<\/?[a-zA-Z][^<>]*>/, N = phasesOf(C).length - 1, ep = '第 ' + (i + 1) + ' 集 ';
  S.phase = N; S.scenes = S.scenes || {}; (C.events || []).forEach(e => { S.ev[e.id] = 0; S.scenes['ev:' + e.id] = 1; }); tests().forEach(t => { S.labq[t.id] = 0; });
  C.suspects.forEach(s => s.questions.forEach(q => { S.asked.push(q.id); S.qp[q.id] = 0; })); allItems().forEach(it => { S.seen.push(it.id); S.sp[it.id] = 0; });
  const pairs = s => { const st = []; for (const m of String(s).match(/<\/?[bus]>/g) || []){ if (m[1] !== '/') st.push(m[1]); else if (st.pop() !== m[2]) return false; } return !st.length; };
  const src = (s, w) => { if (s === undefined || s === null) return; n.texts++; const m = String(s).match(/<\/?[bus]>/g); if (m) n.marks++; if (!pairs(s)) bad.push(ep + w + '：記號沒有成對'); };
  const letters = (el, w) => { const t = el.textContent.match(TAG); if (t) bad.push(ep + w + '：看得到 ' + t[0]); el.querySelectorAll('.doc td').forEach(td => { if (td.firstElementChild) bad.push(ep + w + '：表格裡有粗體'); }); };
  const show = (h, w) => { const d = document.createElement('div'); d.innerHTML = h; letters(d, w); d.querySelectorAll('[data-type]').forEach(x => { if (TAG.test(x.dataset.type)) bad.push(ep + w + '：對白看得到記號'); }); };
  const cells = x => ((x.doc || {}).rows || []).forEach(r => (r.c || r).forEach(c => src(c, x.id + ' 表格')));
  for (const it of allItems()){ src(it.text, it.id); cells(it); const l = travel() ? C.locations.find(l => l.id === it.loc) : HOME; if (!l){ show(itemBody(it, false), it.id); continue; }
    if (travel()){ openLoc = l.id; tab = 'map'; } else tab = 'scene'; peek = { kind:'item', id:it.id }; render(); const v = document.getElementById('view'); letters(v, it.id);
    v.querySelectorAll('.look .muted strong, .look .muted b, .look .muted u, .look .muted s').forEach(x => { if (getComputedStyle(x).display !== 'inline') bad.push(ep + it.id + '：粗體自己變成一行'); }); }
  peek = null; tests().forEach(t => { src(t.text, t.id); cells(t); show(testHTML(t), t.id); }); (C.events || []).forEach(e => { src(e.text, e.id); show(reportHTML(e), e.id); });
  for (let ph = 0; ph <= N; ph++){ S.phase = ph; show(vBrief(), '案情 ' + ph); (phasesOf(C)[ph].reports || []).forEach(r => src(r.text, r.id)); } S.phase = N;
  const l = travel() ? C.locations.find(l => locOpen(l) && worldDef(l)) : HOME, def = l && worldDef(l), H = def && worldHooks(l, def), said = w => { const b = H && H.bubble(); if (b && TAG.test(b.text)) bad.push(ep + w + '：對話框看得到記號'); };
  C.suspects.forEach(s => { wTalk = s.id; s.questions.forEach(q => ['base', 'alt'].forEach(v => { if (v === 'alt' && !q.alt) return; const t = v === 'alt' ? q.alt.a : q.a; src(t, q.id); (S.variant = S.variant || {})[q.id] = v; lastSaid = { sid:s.id, qid:q.id }; said(q.id); show(qaHTML(q), q.id); })); }); wTalk = null; lastSaid = null;
  allDetails().forEach(d => { src(d.text, d.id); peek = { kind:'detail', id:d.id }; said(d.id); show(nl(d.text), d.id); }); peek = null;
  ['key', 'time', 'who', 'ev', 'arc'].forEach(v => { noteView = v; show(vNotes(), '筆記 ' + v); }); noteView = 'key'; goHome();
  return { bad:[...new Set(bad)], n };
};
(async () => { const b = await chromium.launch(), errs = [], bad = [], sum = { eps:0, texts:0, marks:0 };
  const total = await (async () => { const p = await b.newPage(); await p.goto(URL); const n = await p.evaluate(() => CASES.length); await p.close(); return n; })();
  const list = Array.from({ length:total }, (_, i) => i).filter(i => !ONLY.length || ONLY.includes(i + 1));
  await Promise.all([0, 1, 2, 3].map(async k => { const p = await b.newPage({ viewport:{ width:1180, height:820 } }); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL);
    for (const i of list.filter((_, j) => j % 4 === k)){ const r = await p.evaluate(one, i); sum.eps++; sum.texts += r.n.texts; sum.marks += r.n.marks; bad.push(...r.bad); } await p.close(); }));
  console.log(`${sum.eps} 集，${sum.texts} 段文字，${sum.marks} 段有記號`); bad.slice(0, 40).forEach(x => console.log('✗', x)); if (errs.length) console.log('errors', errs.slice(0, 5));
  console.log(bad.length || errs.length ? 'MARKS TEST FAIL ' + bad.length : 'MARKS TEST PASS'); if (bad.length || errs.length) process.exitCode = 1; await b.close(); })();
