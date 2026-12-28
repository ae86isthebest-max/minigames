// 中途關掉遊戲再打開：推理題答到一半、場面播到一半、結案過程看到一半、結案後的幕間看到一半，都要接得回來；存不到檔要馬上講。
// 「關掉」＝重新載入網頁（只剩 localStorage）。分成幾份同時跑（各用各的瀏覽器存檔）。最後要印出 RESUME TEST PASS。
const {chromium}=require('playwright');
const URL='http://localhost:8765/index.html';
(async()=>{const b=await chromium.launch(); const errs=[], fails=[], ok=(c,m)=>{ if(!c) fails.push(m); }, sum={back:0,scenes:0,picks:0,after:0,afters:0};
const player=async()=>{ const ctx=await b.newContext({viewport:{width:1180,height:820}}); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
  const boot=async()=>{ await p.goto(URL); await p.evaluate(()=>{ window.uiConfirm=async()=>true; window.uiAlert=async()=>{}; }); };
  await boot();
  return { p, boot, wipe:()=>p.evaluate(()=>{ localStorage.clear(); ARC.reload(); }), open:i=>p.evaluate(async i=>{ await openCase(i); },i),
    // 把一集的線索全部拿到、停在最後一天的推理頁
    ready:i=>p.evaluate(async i=>{ await openCase(i); let g=0; while(inter&&g++<200){ if(interOpen(interLine())) interPick(0); else interNext(1); }
      const N=phasesOf(C).length-1; S.phase=N; C.suspects.forEach(s=>s.questions.forEach(q=>{ if(!S.asked.includes(q.id)) S.asked.push(q.id); S.qp[q.id]=N; })); allItems().forEach(it=>{ if(!S.seen.includes(it.id)) S.seen.push(it.id); S.sp[it.id]=N; });
      S.scenes=S.scenes||{}; (C.events||[]).forEach(e=>{ if(S.ev[e.id]===undefined) S.ev[e.id]=N; if(e.scene) S.scenes["ev:"+e.id]=1; }); tests().forEach(t=>{ S.labq[t.id]=0; }); save();
      openSheet('accuse'); pickKind(C.solution.kind); if(whoKind(C.solution.kind)) C.solution.culprits.forEach(toggleCulprit); C.solution.keyEvidence.slice(0,3).forEach(toggleEv); },i) }; };

// 1. 推理題答到一半
const reasoning=async()=>{ const {p,boot,wipe,open,ready}=await player(); const EP=await p.evaluate(()=>CASES.findIndex(c=>c.reasoning.length>6));
  await wipe(); await ready(EP);
  const half=await p.evaluate(async()=>{ await openReasoning(); C.reasoning.slice(0,Math.ceil(C.reasoning.length/2)).forEach((r,i)=>pickReason(i,r.answer)); return JSON.stringify(accusePick); });
  await boot(); await open(EP);
  let r=await p.evaluate(()=>({tab,rq:!!S.rq,tries:S.tries,pick:JSON.stringify(accusePick),q:document.body.innerText.includes(C.reasoning[0].q)}));
  ok(r.tab==='accuse'&&r.rq&&r.tries===1&&r.pick===half&&r.q,'推理題：重開以後接不回來 '+JSON.stringify(r));
  // 按「回到現場」、按 Esc：先問；取消＝什麼都沒變
  r=await p.evaluate(async()=>{ let asked=0; window.uiConfirm=async()=>{ asked++; return false; }; const a=JSON.stringify(accusePick); document.querySelector('.fs-hud .hb').click(); await new Promise(r=>setTimeout(r,30)); const stay=tab==='accuse'&&S.rq&&JSON.stringify(accusePick)===a; dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); await new Promise(r=>setTimeout(r,30)); return {asked,stay,esc:tab==='accuse'&&!!S.rq}; });
  ok(r.asked===2&&r.stay&&r.esc,'推理題：離開之前沒有問，或取消以後變了 '+JSON.stringify(r));
  // 答完提交：還是第一次，拿得到 S
  r=await p.evaluate(async()=>{ window.uiConfirm=async()=>true; C.reasoning.forEach((x,i)=>pickReason(i,x.answer)); await submitAccuse(); return {g:S.result.grade,t:S.tries,d:S.draft===undefined}; });
  ok(r.g==='S'&&r.t===1&&r.d,'推理題：接著答完拿不到 S '+JSON.stringify(r));
  // 真的要離開：蓋起來、答案清掉、機會用掉；選好的人和證據留著
  await wipe(); await ready(EP); await p.evaluate(async()=>{ await openReasoning(); pickReason(0,0); await leaveSheet(); });
  await boot(); await open(EP); r=await p.evaluate(()=>({tab,rq:!!S.rq,tries:S.tries,re:Object.keys(accusePick.reasoning).length,ev:accusePick.evidence.length,kind:!!accusePick.kind}));
  ok(r.tab!=='accuse'&&!r.rq&&r.tries===1&&r.re===0&&r.ev>0&&r.kind,'推理題：離開之後的狀態不對 '+JSON.stringify(r));
  // 舊版留下來的存檔：題目開著、可是沒有存答案 → 同一次機會重新答
  await p.evaluate(()=>{ const s=JSON.parse(localStorage.getItem(KEY)); s.rq=true; delete s.draft; localStorage.setItem(KEY,JSON.stringify(s)); }); await boot(); await open(EP); r=await p.evaluate(()=>({tab,rq:!!S.rq,tries:S.tries})); ok(r.tab==='accuse'&&r.rq&&r.tries===1,'推理題：舊存檔接不回來 '+JSON.stringify(r)); };

// 2. 案件中途的場面：每一段都試。播到第一個選擇題、選了、再關掉（沒有選擇題的就播兩句再關）
const scenes=async list=>{ const {p,boot,wipe,open}=await player();
  for(const e of list){ const n='第 '+(e.i+1)+' 集 '+e.id, k='ev:'+e.id; sum.scenes++;
    await wipe(); await p.evaluate(async e=>{ await openCase(e.i); let g=0; while(inter&&g++<200){ if(interOpen(interLine())) interPick(0); else interNext(1); } S.phase=e.ph; S.asked.push('zz'); (C.events||[]).forEach(x=>{ if(x.id!==e.id){ S.ev[x.id]=S.phase; if(x.scene) (S.scenes=S.scenes||{})["ev:"+x.id]=1; } });
      const ev=C.events.find(x=>x.id===e.id); S.ev[ev.id]=S.phase; save(); interPlay(ev.scene,'ev:'+ev.id); },e);
    const a=await p.evaluate(e=>{ let g=0, say=null; while(inter&&g++<60){ const l=interLine(); if(interOpen(l)){ const j=interChoices(l).filter(c=>interCan(l,c)).map(c=>c.j).pop(); interPick(j===undefined?0:j); say=inter&&inter.pend[0]&&inter.pend[0].text; break; } if(!e.ch&&g>2) break; interNext(0); } return {used:JSON.stringify(S.used||{}),picks:S.scenePicks||{},say,on:!!inter}; },e);
    await boot(); await open(e.i);
    const z=await p.evaluate(()=>{ const o={on:!!inter&&inter.key,first:!!inter&&inter.idx===interNextIdx(0)}, said=[]; let asked=0,g=0; o.used=JSON.stringify(S.used||{}); while(inter&&g++<200){ const l=interLine(); said.push(l.text); if(interOpen(l)){ asked++; const j=interChoices(l).filter(c=>interCan(l,c)).map(c=>c.j)[0]; j===undefined?interPick(0,true):interPick(j); } else { if(!asked) o.used=JSON.stringify(S.used||{}); interNext(0); } } o.said=said; o.picks=S.scenePicks||{}; o.done=Object.keys(S.scenes||{}); return o; });
    ok(a.on,n+' 測試沒有播起來'); ok(z.on===k&&z.first,n+' 重開以後沒有從頭播 '+z.on); ok(z.done.includes(k),n+' 播完沒有記下來'); if(z.on===k) sum.back++;
    if(a.say){ sum.picks++; ok(z.said.includes(a.say),n+' 選過的選項，選完之後那幾句沒有再說'); ok(Object.entries(a.picks).every(([x,j])=>z.picks[x]===j),n+' 選過的選項變了'); ok(z.used===a.used,n+' 時間被扣了兩次 '+a.used+' → '+z.used); }
    await boot(); await open(e.i); ok(await p.evaluate(()=>!inter),n+' 看完了還再播一次'); } };

// 3. 結案過程、結案之後的幕間
const endings=async list=>{ const {p,boot,wipe,open,ready}=await player();
  for(const [i,re] of list){ const n='第 '+(i+1)+' 集 '; sum.afters++; await wipe(); await ready(i); await p.evaluate(async()=>{ C.reasoning.forEach((r,i)=>pickReason(i,r.answer)); await submitAccuse(); courtNext(0); courtNext(0); });
    await boot(); await open(i); let q=await p.evaluate(()=>({tab,court:S.court,box:!!document.querySelector('.court-bubble')})); ok(q.tab==='accuse'&&q.court===2&&q.box,n+'結案過程接不回來 '+JSON.stringify(q));
    await p.evaluate(()=>{ courtNext(1); if(inter&&!interOpen(interLine())) interNext(0); });
    await boot(); await open(i); q=await p.evaluate(()=>{ const o={k:inter&&inter.k,first:!!inter&&inter.idx===interNextIdx(0)}; let g=0; while(inter&&g++<200){ if(interOpen(interLine())) interPick(0); else interNext(0); } o.tab=tab; o.seen=ARC.seen(C.id+':after'); return o; }); ok(q.k==='after'&&q.first&&q.seen&&q.tab==='accuse',n+'結案後的幕間接不回來 '+JSON.stringify(q)); if(q.k==='after') sum.after++;
    await boot(); await open(i); ok(await p.evaluate(()=>!inter&&tab!=='accuse'),n+'看完了還再播一次');
    if(re){ await p.evaluate(()=>{ const s=JSON.parse(localStorage.getItem(KEY)); s.court=0; localStorage.setItem(KEY,JSON.stringify(s)); }); await boot(); await open(i); ok(await p.evaluate(()=>tab!=='accuse'),n+'重看結案過程看到一半關掉，下次不應該自動打開'); } } };

// 4. 存不到檔：馬上講一次、提示一直掛著、進度留在記憶體；存得到了就補存、再講一聲
const full=async()=>{ const {p,wipe}=await player(); await wipe(); const r=await p.evaluate(async()=>{ const o={}, msg=[], ts=[]; window.uiAlert=async m=>{ msg.push(m); }; window.toast=m=>{ ts.push(m); }; await openCase(0); const it=allItems().filter(x=>itemOpen(x)&&unlocked(x)); inspectById(it[0].id); const disk=()=>JSON.parse(localStorage.getItem(KEY)).seen.length; o.before=disk();
    const real=Storage.prototype.setItem; Storage.prototype.setItem=function(){ throw new DOMException('full','QuotaExceededError'); };
    inspectById(it[1].id); o.told=msg.length; o.bar=!!document.getElementById('saveBad'); o.kept=disk()===o.before; inspectById(it[2].id); o.once=msg.length;
    goHome(); await openCase(0); o.same=S.seen.length;                       // 還沒存到，可是沒有關掉遊戲：進度還在
    document.getElementById('saveBad').click(); o.again=msg.length;          // 還是存不到：再講一次
    Storage.prototype.setItem=real; document.getElementById('saveBad').click(); o.gone=!document.getElementById('saveBad'); o.saved=disk(); o.good=ts.filter(x=>x.includes('又可以存檔')).length; return o; });
  ok(r.told===1&&r.bar&&r.kept&&r.once===1&&r.same===r.before+2&&r.again===2&&r.gone&&r.saved===r.before+2&&r.good===1,'存不到檔的提示不對 '+JSON.stringify(r)); };

const {p}=await player();
const [ev,af]=await p.evaluate(()=>[CASES.flatMap((c,i)=>(c.events||[]).filter(e=>e.scene).map(e=>({i,id:e.id,ph:e.phase||0,ch:e.scene.lines.some(l=>l.choices)}))), CASES.map((c,i)=>[c,i]).filter(([c])=>c.after&&c.after.lines).map(([,i],k)=>[i,!k])]);
const cut=(a,n)=>Array.from({length:n},(_,k)=>a.filter((_,i)=>i%n===k));
await Promise.all([reasoning(),full(),...cut(ev,2).map(scenes),...cut(af,3).map(endings)]);
console.log(`場面 ${sum.scenes} 段，重開以後從頭播的 ${sum.back} 段（其中選過選項的 ${sum.picks} 段）；結案後的幕間 ${sum.after}／${sum.afters}`);
fails.slice(0,20).forEach(f=>console.log('✗',f)); console.log(fails.length||errs.length ? 'RESUME TEST FAIL '+fails.length : 'RESUME TEST PASS', errs.slice(0,3)); await b.close();})();
