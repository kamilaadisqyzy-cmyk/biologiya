/* BIOteacher (ЖИ ұстаз) + виртуалды зертхана */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const LET='ABCDEF'; const B=window.BOOK; let current=null;
/* ---------- BIOteacher ---------- */
let sampleFn=null, msgs=[], busyAI=false, ctrl=null;
(async()=>{ for(let i=0;i<30&&!(window.claude&&window.claude.use);i++) await new Promise(r=>setTimeout(r,100));
 try{ if(window.claude&&window.claude.use) sampleFn=await window.claude.use('sample'); }catch(e){ sampleFn=null; } })();

/* ---------- Офлайн BIOteacher (білім қоры + кітап мазмұны) ---------- */
const OFF=(()=>{ const STOP=new Set('деген дегеніміз дегенді жайлы қайда қашан қанша неліктен кім берші көрсет көрсетші болса болады болған ше не неге қандай қалай туралы және мен бен пен бұл осы айтшы айтып түсіндірші түсіндір түсіндіріп маған сен ма ме ба бе па пе қай бар жоқ керек бер шы ші айт неше нешеу ғой да де та те ол олар оның бір екі үшін сол болады болып деп what is the a of что такое это как и в на про о'.split(' '));
 const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/<[^>]+>/g,' ').replace(/[^a-zа-яәіңғүұқөһ0-9\s]/g,' ');
 const SUF=['ларының','лерінің','дарының','деріні','тарының','терінің','ының','інің','ның','нің','дың','дің','тың','тің','дан','ден','тан','тен','нан','нен','лар','лер','дар','дер','тар','тер','ға','ге','қа','ке','да','де','та','те','сы','сі','ы','і'];
 const kstem=w=>{ for(let n=0;n<3;n++){ const s=SUF.find(x=>w.length-x.length>=2&&w.endsWith(x)); if(!s) break; w=w.slice(0,-s.length); } return w; };
 const toks=s=>norm(s).split(/\s+/).filter(w=>w.length>1&&!STOP.has(w)).map(w=>{ w=w.length>3?kstem(w):w; return w.length>6?w.slice(0,6):w; });
 const match=(a,b)=>a===b||(Math.min(a.length,b.length)>=3&&(a.startsWith(b)||b.startsWith(a)));
 let DOCS=null;
 const build=()=>{ DOCS=[]; const add=(t,q,k,a,w)=>DOCS.push({t,q,a,w:w||1,kt:toks(k+' '+q),qt:toks(q),at:toks(a)});
  (window.BIOKB||[]).forEach(e=>add(e.t,e.q,e.k,e.a,1.25));
  B.sections.forEach(s=>s.topics.forEach(t=>{ const x=(window.EXTRA||{})[t.id]||{};
   Object.values(t.parts||{}).forEach(([n,d])=>add(t.id,n,n,`**${n}** — ${d}`,.9));
   (t.terms||[]).forEach(([kk,ru,en])=>{ const p=Object.values(t.parts||{}).find(([n])=>norm(n).includes(norm(kk).trim()));
    add(t.id,kk,kk+' '+ru+' '+en,`**${kk}** (орысша: ${ru}; ағылшынша: ${en}).${p?' '+p[1]:''}`,.8); });
   t.text.forEach(par=>add(t.id,'',t.title,strip(par),.6));
   if(t.fact) add(t.id,'',t.title,'💡 '+strip(t.fact),.4);
   (x.mem||[]).forEach(m=>add(t.id,'',t.title,m,.4)); })); };
 const search=(q,topicBias,secBias)=>{ if(!DOCS) build(); const qt=[...new Set(toks(q))]; if(!qt.length) return [];
  const df=w=>DOCS.reduce((n,d)=>n+((d.kt.some(x=>match(w,x))||d.at.some(x=>match(w,x)))?1:0),0);
  const idf={}; qt.forEach(w=>idf[w]=Math.log(1+DOCS.length/(1+df(w))));
  return DOCS.map(d=>{ let s=0; qt.forEach(w=>{ const k=d.kt.some(x=>match(w,x)), qq=d.qt.some(x=>match(w,x)), a=d.at.some(x=>match(w,x)); s+=idf[w]*((k?3:0)+(qq?1.5:0)+(a?1:0)); });
   s*=d.w; if(topicBias&&d.t===topicBias) s*=1.25; if(secBias&&d.t[0]===String(secBias)) s*=1.15; return {d,s}; }).filter(x=>x.s>0).sort((a,b)=>b.s-a.s); };
 const topicName=id=>{ for(const s of B.sections) for(const t of s.topics) if(t.id===id) return `${t.id} «${t.title}»`; return ''; };
 const answer=q=>{ const r=search(q,current&&current.id,current&&current.sec.n); const best=r[0];
  if(!best||best.s<2.2){ const sug=(window.BIOKB||[]).filter(e=>current?e.t===current.id:e.t==='1.1').slice(0,4).map(e=>e.q);
   return {html:md('Бұл сұраққа кітаптан нақты жауап таппадым 🤔 Сұрақты қысқа, негізгі сөзбен жазып көр (мысалы: «нефрон», «пепсин», «митоз фазалары»).')+`<div class="sugg">${sug.map(s=>`<button type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}; }
  let out=best.d.a; const extra=r.slice(1).find(x=>x.d.t===best.d.t&&x.d.a!==best.d.a&&x.s>best.s*.55&&x.d.a.length<400&&!out.includes(x.d.a.slice(0,40)));
  if(extra) out+='\n\n'+extra.d.a;
  const more=r.slice(1).filter(x=>x.d.q&&x.d.t===best.d.t&&x.d.a!==best.d.a).slice(0,3).map(x=>x.d.q).filter((v,i,a)=>a.indexOf(v)===i);
  return {html:md(out)+(best.d.t!=='*'?`<div class="src">📖 ${esc(topicName(best.d.t))}</div>`:'')+(more.length?`<div class="sugg">${more.map(s=>`<button type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>`:'')}; };
 const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
 const quizHTML=qs=>qs.map((q,j)=>{ const ix=shuffle(q.o.map((_,i)=>i)); const a=ix.indexOf(q.a[0]); return `<div class="aiq" data-a="${a}">${q.ctx?`<div class="actx">${esc(q.ctx)}</div>`:''}<div><b>${j+1}. ${esc(q.q)}</b></div>${ix.map((i,k)=>`<button type="button" class="opt" data-k="${k}"><i>${LET[k]}</i><span>${esc(q.o[i])}</span></button>`).join('')}</div>`; }).join('');
 const pickQ=(secN,n)=>shuffle((B.tests[secN]||[]).filter(q=>!q.m)).slice(0,n);
 const explainTopic=t=>{ const x=(window.EXTRA||{})[t.id]||{}; return md(`**${t.title}**\n\n${strip(t.text[0])}\n\n${t.text.slice(1,3).map(p=>strip(p)).join('\n\n')}${x.mem?'\n\n**Есте сақта:**\n'+x.mem.map(m=>'- '+m).join('\n'):''}${x.think?'\n\n💡 **Ойлан:** '+x.think:''}`); };
 const terms=t=>`<p><b>${esc(t.title)}</b> — негізгі терминдер:</p><table class="tt"><tr><th>Қазақша</th><th>Русский</th><th>English</th></tr>${t.terms.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
 const explainWrong=list=>list.map((w,i)=>{ const right=w.q.a.map(j=>w.q.o[j]).join(', '); const mine=w.sel.map(j=>w.q.o[j]).join(', ')||'жауап берілмеді';
  const r=search(w.q.q+' '+right,null,null)[0]; return `<div class="wexp"><p><b>${i+1}. ${esc(w.q.q)}</b></p><p>❌ Сенің жауабың: ${esc(mine)}<br>✅ Дұрыс жауап: <b>${esc(right)}</b></p>${r&&r.s>2?`<div class="why">${md(r.d.a)}</div>`:''}</div>`; }).join('');
 return {answer,quizHTML,pickQ,explainTopic,terms,explainWrong}; })();
function offline(){ return !sampleFn; }
function updateCtx(){ const c=$('#tctx'); if(c) c.textContent=(current?`Қазіргі тақырып: ${current.id} ${current.title}`:'Тақырып таңдалмаған — кез келген биология сұрағын қоя бер.')+(offline()?' · 📴 Офлайн режим (кітаптың білім қоры)':' · ✨ ЖИ режимі'); }
function sys(){ const t=current; return `Сен — BIOteacher, Қазақстандағы 8-сынып оқушыларына арналған «BIOAR Live Book» интерактивті биология оқулығының мейірімді әрі білікті ЖИ ұстазысың.
Ережелер:
1) Оқушы қай тілде жазса (қазақ, орыс, ағылшын), сол тілде жауап бер. Әдепкі тіл — қазақ тілі.
2) 8-сынып деңгейіне сай қысқа, нақты түсіндір (әдетте 4–8 сөйлем), өмірден мысал келтір, қажет болса қысқа тізім қолдан.
3) Оқушы тапсырманың жауабын бірден сұраса, алдымен бағыттаушы кеңес бер, содан кейін толық түсіндір.
4) Биологиядан тыс сұрақтарға сыпайы түрде сабаққа қайтар. Медициналық диагноз қойма — денсаулыққа қатысты мәселеде дәрігерге жүгінуге кеңес бер.
5) Ғылыми дәл бол; білмесең, «нақты білмеймін» де.
Форматтау: қысқа абзацтар, «- » тізім, маңызды сөзді **қалың** ет.
${t?`Оқушы қазір оқып отырған тақырып: ${t.id} «${t.title}» (${t.sec.n}-бөлім: ${t.sec.title}).
Тақырып мазмұны: ${strip(t.text.join(' '))}
Терминдер: ${t.terms.map(r=>r.join(' / ')).join('; ')}`:''}`; }
function md(s){ let h=esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
 const lines=h.split('\n'); let out='',inL=false; lines.forEach(l=>{ const m=l.match(/^\s*[-•*]\s+(.*)/); if(m){ if(!inL){out+='<ul>';inL=true;} out+=`<li>${m[1]}</li>`; } else { if(inL){out+='</ul>';inL=false;} if(l.trim()) out+=`<p>${l}</p>`; } }); if(inL) out+='</ul>'; return out; }
function addMsg(role,html){ const d=document.createElement('div'); d.className='m '+role; d.innerHTML=html; $('#msgs').appendChild(d); $('#msgs').scrollTop=1e9; return d; }
function openTeacher(){ $('#teacher').classList.add('on'); updateCtx();
 if(!$('#msgs').children.length) addMsg('a',md(`Сәлем! Мен **BIOteacher** — сенің ЖИ ұстазыңмын. ${current?`Қазір «${current.title}» тақырыбын оқып жатырсың.`:''}\nСұрағыңды жаз немесе төмендегі батырмалардың бірін бас.`));
 setTimeout(()=>$('#tin').focus(),300); }
async function send(text){ text=(text||'').trim(); if(!text||busyAI) return;
 addMsg('u',esc(text).replace(/\n/g,'<br>')); msgs.push({role:'user',content:text});
 if(!sampleFn){ const r=OFF.answer(text); addMsg('a',r.html); msgs.push({role:'assistant',content:strip(r.html)}); return; }
 busyAI=true; $('#tsend').disabled=true; const bub=addMsg('a','<p>Ойланып жатырмын…</p>'); ctrl=new AbortController();
 const hist=msgs.slice(-12); while(hist.length&&hist[0].role!=='user') hist.shift();
 const input=hist.map((m,i)=>({role:m.role,content:i===0?sys()+'\n\n---\nОқушының хабарламасы:\n'+m.content:m.content}));
 try{ const r=await sampleFn(input,{cache:false,signal:ctrl.signal,onText:({text})=>{ bub.innerHTML=md(text); $('#msgs').scrollTop=1e9; }});
  bub.innerHTML=md(r.text); msgs.push({role:'assistant',content:r.text}); }
 catch(err){ msgs.pop(); const c=err&&err.code; bub.className='m sys'; bub.textContent=c==='not_granted'?'BIOteacher-ге рұқсат берілмеді. Рұқсат сұралғанда «Рұқсат ету» батырмасын бас.':c==='rate_limited'?'Сұрақтар тым көп болды. Бір минуттан кейін қайта жаз.':'Жауап алу мүмкін болмады. Қайта байқап көр.'; if(!(err&&err.name==='AbortError')){ const r2=OFF.answer(text); addMsg('a','<p class="offn">📴 Офлайн жауап:</p>'+r2.html); } }
 busyAI=false; $('#tsend').disabled=false; }
async function genQuiz(secN){ const sec=secN?B.sections.find(s=>s.n===secN):(current?current.sec:null);
 const topic=current&&(!secN||current.sec.n===secN)?current:null;
 const label=topic?`«${topic.title}» тақырыбы`:sec?`${sec.n}-бөлім «${sec.title}»`:'8-сынып биологиясы';
 addMsg('u',esc(`${label} бойынша жаңа ҰБТ тест құрастыр`));
 if(!sampleFn){ const sn=sec?sec.n:1; addMsg('a','<p><b>Тест дайын!</b> Жауапты басып, бірден тексер. (Офлайн: кітаптың ҰБТ сұрақтар қорынан)</p>'+OFF.quizHTML(OFF.pickQ(sn,5))); return; }
 if(busyAI) return; busyAI=true; const wait=addMsg('a','<p>Тест құрастырып жатырмын…</p>');
 const content=topic?strip(topic.text.join(' ')):sec?sec.topics.map(t=>t.title+': '+strip(t.text.join(' '))).join('\n'):'';
 const prompt=`Сен 8-сынып биология мұғалімісің. ${label} бойынша қазақ тілінде ҰБТ үлгісіндегі 5 тест сұрағын құрастыр: әр сұрақта 4 жауап нұсқасы, тек біреуі дұрыс. Сұрақтар әртүрлі деңгейде болсын (білу, түсіну, қолдану), оқулықтағы сұрақтарды қайталама.
Негізгі мазмұн: ${content}
Тек JSON қайтар: {"questions":[{"q":"сұрақ","options":["...","...","...","..."],"answer":0,"explain":"қысқа түсіндірме"}]}`;
 try{ const v=await sampleFn.json(prompt); const qs=(v&&v.questions||[]).filter(q=>q&&q.q&&Array.isArray(q.options)&&q.options.length>=2).slice(0,6);
  if(!qs.length) throw new Error('empty');
  wait.innerHTML='<p><b>Жаңа тест дайын!</b> Жауапты басып, бірден тексер.</p>'+qs.map((q,j)=>`<div class="aiq" data-a="${+q.answer}"><div><b>${j+1}. ${esc(q.q)}</b></div>${q.options.map((o,k)=>`<button type="button" class="opt" data-k="${k}"><i>${LET[k]}</i><span>${esc(o)}</span></button>`).join('')}<div class="ex">${esc(q.explain||'')}</div></div>`).join('');
 }catch(err){ wait.className='m sys'; wait.textContent=err&&err.code==='rate_limited'?'Сұрақтар тым көп болды. Сәл күтіп, қайта байқа.':'Тест құрастыру мүмкін болмады. Қайта байқап көр.'; }
 busyAI=false; }
$('#msgs').addEventListener('click',e=>{ const sg=e.target.closest('.sugg button'); if(sg){ send(sg.dataset.s); return; } const o=e.target.closest('.aiq .opt'); if(!o) return; const box=o.closest('.aiq'); if(box.classList.contains('done')) return; box.classList.add('done'); const a=+box.dataset.a;
 $$('.opt',box).forEach(b=>{ const k=+b.dataset.k; if(k===a) b.classList.add('ok'); else if(b===o) b.classList.add('bad'); }); });
$('#tclose').onclick=()=>{ $('#teacher').classList.remove('on'); if(ctrl) ctrl.abort(); };
$('#tform').onsubmit=e=>{ e.preventDefault(); const v=$('#tin').value; $('#tin').value=''; send(v); };
$('#tin').addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); $('#tform').requestSubmit(); } });
$('#quick').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const q=b.dataset.q;
 if(offline()&&q!=='gen'){ const t=current||B.sections[0].topics[0]; const lab={explain:'тақырыпты түсіндірші',ask3:'мені 3 сұрақпен тексер',terms:'терминдерді үш тілде көрсет'}[q]; addMsg('u',esc(`«${t.title}» — ${lab}`));
  if(q==='explain') addMsg('a',OFF.explainTopic(t)); if(q==='ask3') addMsg('a','<p>Мына 3 сұраққа жауап бер — басқан сәтте тексеремін:</p>'+OFF.quizHTML(OFF.pickQ(t.sec.n,3))); if(q==='terms') addMsg('a',OFF.terms(t)); return; } const tt=current?`«${current.title}»`:'8-сынып биологиясының бір';
 if(q==='explain') send(`${tt} тақырыбын маған қарапайым тілмен, өмірден мысал келтіріп түсіндірші.`);
 if(q==='ask3') send(`${tt} тақырыбы бойынша менің білімімді тексеретін 3 сұрақ қой. Жауабын бірден айтпа — мен жауап бергеннен кейін тексер.`);
 if(q==='terms') send(`${tt} тақырыбының негізгі терминдерін қазақ, орыс, ағылшын тілдерінде атап, әрқайсысын бір сөйлеммен мысал арқылы түсіндірші.`);
 if(q==='gen') genQuiz(); });

/* ---------- Virtual lab ---------- */
const GROUPS=[['0',false],['0',true],['A',false],['A',true],['B',false],['B',true],['AB',false],['AB',true]];
const GN={'0':'I (0)',A:'II (A)',B:'III (B)',AB:'IV (AB)'};
let labState={};
const LABS=[['1.1','cell','🔬','Жасуша'],['1.2','mitosis','🧬','Митоз'],['2.1','dna','🍌','ДНҚ бөлу'],['2.2','protein','⛓','Ақуыз синтезі'],['3.1','amyl','🍞','Амилаза'],['3.2','bile','🫗','Өт және май'],['4.1','smear','🩸','Қан жасушалары'],['4.2','blood','🅰️','Қан тобы'],['4.3','breath','🫁','Тыныс алу'],['5.1','kidney','💧','Нефрон'],['5.2','skin','✋','Тері сезімі'],['6.1','bone','🦴','Сүйек құрамы'],['6.2','fatigue','💪','Бұлшық ет шаршауы'],['6.3','joint','🦵','Буын қозғалысы']];
function labTabs(){ const lt=$('#labtabs'); if(lt&&!lt.dataset.built){ lt.dataset.built=1; lt.innerHTML=LABS.map(([id,k,e,n])=>`<button data-l="${k}"><small>${id}</small> ${e} ${n}</button>`).join(''); } }
function openLab(k){ labTabs(); $('#lab').classList.add('on'); const byTopic=current&&LABS.find(l=>l[0]===current.id); showLab(typeof k==='string'?k:byTopic?byTopic[1]:'cell'); }
$('#labclose').onclick=()=>{ $('#lab').classList.remove('on'); if(window.LAB3D&&LAB3D.stop) LAB3D.stop(); };
$('#labtabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) showLab(b.dataset.l); });
function showLab(k){ if(window.LAB3D&&LAB3D.stop){ LAB3D.stop(); LAB3D.onPick=null; LAB3D.onDrag=null; } $$('#labtabs button').forEach(b=>b.classList.toggle('on',b.dataset.l===k)); const body=$('#labbody'); body.onclick=null; body.classList.remove('auto'); if(labState.timer){ cancelAnimationFrame(labState.timer); }
 labState={k,no:LABS.findIndex(l=>l[1]===k)+1}; const tb=$(`#labtabs [data-l="${k}"]`); if(tb) tb.scrollIntoView({block:'nearest',inline:'center'});
 if(k==='blood') labBlood(body); else if(k==='amyl') labAmyl(body); else if(k==='breath') labBreath(body); else if(window.LABX&&LABX[k]) LABX[k](body); }
function wellSVG(cx,label,state,clump,color){ let dots='';
 if(state>=2){ let s=cx*7+3; const r=()=>{ s=(s*9301+49297)%233280; return s/233280; };
  if(clump){ for(let c=0;c<7;c++){ const a=c/7*6.28+r(), d=18+r()*26; const x=cx+Math.cos(a)*d, y=120+Math.sin(a)*d; for(let k=0;k<9;k++) dots+=`<circle cx="${(x+(r()-.5)*12).toFixed(1)}" cy="${(y+(r()-.5)*12).toFixed(1)}" r="3.4" fill="#b3122b"/>`; } }
  else for(let k=0;k<70;k++){ const a=r()*6.28, d=Math.sqrt(r())*50; dots+=`<circle cx="${(cx+Math.cos(a)*d).toFixed(1)}" cy="${(120+Math.sin(a)*d).toFixed(1)}" r="2.6" fill="#d61f3c" opacity=".85"/>`; } }
 return `<g><circle cx="${cx}" cy="120" r="62" fill="#fff" stroke="#c8d6ea" stroke-width="3"/>
  ${state>=1?`<circle cx="${cx}" cy="120" r="56" fill="${color}" opacity=".35"/>`:''}
  ${state>=2&&!clump?`<circle cx="${cx}" cy="120" r="56" fill="#ff8a9a" opacity=".45"/>`:''}${dots}
  <text x="${cx}" y="218" text-anchor="middle" fill="#1e1b4b" font-family="Montserrat" font-weight="700" font-size="17">${label}</text></g>`; }
function sheet(no,title,aim,tools,steps,extra){ return `<div class="panel ws">
 <div class="wstop"><div class="wsno">Зертханалық жұмыс №${labState.no||no}</div><div class="mode"><button class="xb on" data-mode="hand">✋ Өзім істеймін</button><button class="xb" data-mode="auto">▶ Автоматты</button></div></div><h3>${title}</h3>
 <div class="wsrow"><b>🎯 Мақсаты:</b> ${aim}</div>
 <div class="wsrow"><b>🧰 Құрал-жабдықтар:</b><div class="tools">${tools.map(t=>`<span>${t}</span>`).join('')}</div></div>
 <div class="wsh">📋 Жұмыс барысы</div>
 <ol class="steps">${steps.map((s,i)=>`<li class="st" data-s="${i}"><div class="sn">${i+1}</div><div class="sb">${s}</div></li>`).join('')}</ol>
 ${extra||''}</div>`; }
function stepTo(body,n){ $$('.st',body).forEach(li=>{ const i=+li.dataset.s; li.classList.toggle('done',i<n); li.classList.toggle('cur',i===n); if(i===n&&li.dataset.on!=='1'){ li.dataset.on='1'; setTimeout(()=>li.scrollIntoView({block:'nearest',behavior:'smooth'}),60); } if(i!==n) li.dataset.on=''; }); }
function concl(html){ return `<div class="concl"><div class="wsh">✅ Қорытынды</div><div>${html}</div></div>`; }
function scene3(id,fallback){ return `<div class="scene l3" id="l3">${fallback}<div class="l3hint">🖱 Айналдыр · заттарды бас</div><div class="l3tip" id="l3tip"></div><div class="autobadge" id="autobadge">▶ Автоматты режим</div></div>`; }
function tip(t){ const e=$('#l3tip'); if(e){ e.innerHTML=t; e.classList.toggle('on',!!t); } }
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* auto-mode runner: script gets wait(ms) that aborts if the user stops/leaves */
function autoMode(body,st,script){
 const setM=m=>{ $$('[data-mode]',body).forEach(b=>b.classList.toggle('on',b.dataset.mode===m)); const ab=$('#autobadge'); if(ab) ab.classList.toggle('on',m==='auto'); body.classList.toggle('auto',m==='auto'); };
 const start=async()=>{ const id=st.autoId=(st.autoId||0)+1; setM('auto'); const alive=()=>labState===st&&st.autoId===id;
  const wait=async ms=>{ await sleep(ms); if(!alive()) throw 'stop'; };
  try{ await script(wait); }catch(e){ if(e!=='stop') console.warn(e); }
  if(alive()){ st.autoId++; setM('hand'); } };
 const stop=()=>{ st.autoId=(st.autoId||0)+1; setM('hand'); };
 return {start,stop,setM};
}
const D3=use3=>use3?1:.4;

function labBlood(body,startAuto){ const st=labState; st.p=GROUPS[Math.floor(Math.random()*8)]; st.w=[0,0,0]; st.seen=[0,0,0]; st.n=(st.n||100)+Math.floor(Math.random()*800); st.hold=false; st.busy=false; st.done=0;
 const WN=['Анти-А','Анти-В','Анти-D'];
 body.innerHTML=`<div class="lab">${scene3('l3',`<svg viewBox="0 0 560 250" id="tile"></svg>`)}
 ${sheet(1,'Адамның қан тобы мен резус-факторын анықтау',
  `Науқас №${st.n} қанының тобын (АВ0 жүйесі) және резус-факторын агглютинация реакциясы арқылы анықтау.`,
  ['🧫 Ақ тақта (3 ұяшық)','💙 Анти-А сарысуы','💛 Анти-В сарысуы','🩵 Анти-D сарысуы','🩸 Қан үлгісі','💉 Пипетка'],
  [`<b>Пипеткаға қан ал:</b> 3D-дағы қан пробиркасын (қызыл шеңбер) бас.<div class="brow"><button class="xb" id="bfill">💉 Пипеткаға қан алу</button></div>`,
   `<b>Қанды тамыз:</b> енді сарысу ұяшығын бас (көгілдір шеңбер). Әр ұяшық үшін пипеткаға қайта қан ал.<div class="brow">${WN.map((n,j)=>`<button class="xb" data-w="${j}">🩸 ${n}</button>`).join('')}</div>`,
   `<b>Бақыла:</b> эритроциттер желімденді ме (агглютинация)? Нәтиже кестеге жазылады.
    <table class="obs"><tr><th>Сарысу</th>${WN.map(n=>`<th>${n}</th>`).join('')}</tr><tr><td>Агглютинация</td>${WN.map((n,j)=>`<td id="ob${j}">?</td>`).join('')}</tr></table>`,
   `<b>Анықта:</b> кестеге қарап, қан тобы мен резус-факторын таңда.<div class="grid8">${GROUPS.map((g,i)=>`<button class="xb" data-g="${i}">${GN[g[0]]} Rh${g[1]?'+':'−'}</button>`).join('')}</div>`],
  `<div class="res" id="bres">💡 Кеңес: агглютинация болса — эритроцитте сол антиген бар.</div><div id="bcon"></div><div class="trow"><button class="xb" id="bnew">🔄 Жаңа науқас</button></div>`)}</div>`;
 const use3=window.LAB3D&&window.LAB3D.ok&&(()=>{ const sv=$('#tile'); const ok=LAB3D.mount($('#l3'),'blood'); if(ok) sv.remove(); return ok; })();
 const k=D3(use3);
 const has=st.p[0]; const cl=[has==='A'||has==='AB',has==='B'||has==='AB',st.p[1]];
 const draw=()=>{ if(use3){ LAB3D.set({w:st.w.slice(),clump:cl}); return; }
  $('#tile').innerHTML=`<rect x="8" y="30" width="544" height="210" rx="22" fill="#e9f0fa" opacity=".12"/>`+wellSVG(100,'Анти-А',st.w[0],cl[0],'#3b82f6')+wellSVG(280,'Анти-В',st.w[1],cl[1],'#facc15')+wellSVG(460,'Анти-D',st.w[2],cl[2],'#67e8f9'); };
 const refresh=()=>{ st.seen.forEach((s,j)=>{ const c=$('#ob'+j); if(!c) return; c.className=s?(cl[j]?'plus':'minus'):''; c.textContent=s?(cl[j]?'+ бар':'− жоқ'):'?'; });
  const allW=st.w.every(Boolean), all=st.seen.every(Boolean);
  stepTo(body,st.done?4:all?3:allW?2:st.hold?1:0);
  $('#bfill').disabled=st.hold||allW; $$('[data-w]',body).forEach(b=>{ const j=+b.dataset.w; b.disabled=!!st.w[j]; b.classList.toggle('on',!!st.w[j]); });
  tip(st.done?'':all?'Кестеге қарап, қан тобын таңда 👉':allW?'Бақылап тұр… эритроциттер не болып жатыр?':st.busy?'':st.hold?'Енді сарысу ұяшығын бас 🩸':'Қан пробиркасын бас — пипеткаға қан ал 💉'); };
 const fill=()=>{ if(st.busy) return; if(st.hold){ tip('Пипеткада қан бар — енді ұяшықты бас 🩸'); return; } if(st.w.every(Boolean)) return;
  st.busy=true; if(use3) LAB3D.set({fill:true}); tip('Пипеткаға қан алынып жатыр…'); setTimeout(()=>{ st.busy=false; st.hold=true; refresh(); },1700*k); };
 const drip=j=>{ if(st.w[j]||st.busy) return; if(!st.hold){ tip('Алдымен пипеткаға қан ал — қан пробиркасын бас 💉'); const b=$('#bfill'); b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),600); return; }
  st.hold=false; st.busy=true; st.w[j]=1; draw(); refresh();
  setTimeout(()=>{ st.busy=false; refresh(); },2100*k);
  setTimeout(()=>{ st.w[j]=2; draw(); setTimeout(()=>{ st.seen[j]=1; refresh(); },1700*k); },1300*k); };
 const choose=i=>{ const res=$('#bres'); if(!st.seen.every(Boolean)){ res.className='res bad'; res.textContent='Алдымен үш ұяшыққа да қан тамызып, нәтижені бақыла.'; return; }
  const pick=GROUPS[i]; const ok=pick[0]===st.p[0]&&pick[1]===st.p[1];
  $$('[data-g]',body).forEach(x=>x.classList.toggle('on',+x.dataset.g===i));
  const why=`Анти-А: ${cl[0]?'агглютинация бар → А антигені бар':'агглютинация жоқ → А антигені жоқ'}; анти-В: ${cl[1]?'бар → В антигені бар':'жоқ → В антигені жоқ'}; анти-D: ${cl[2]?'бар → Rh+':'жоқ → Rh−'}.`;
  res.className='res '+(ok?'ok':'bad'); res.innerHTML=(ok?'<b>Дұрыс!</b> ':`<b>Қате.</b> Дұрыс жауап: ${GN[st.p[0]]} Rh${st.p[1]?'+':'−'}. `)+esc(why);
  if(ok){ st.done=1; refresh(); $('#bcon').innerHTML=concl(`Науқас №${st.n} қаны — <b>${GN[st.p[0]]} топ, резус ${st.p[1]?'оң (Rh+)':'теріс (Rh−)'}</b>. Қан тобы эритроцит бетіндегі А және В антигендеріне, резус-фактор D антигеніне байланысты. Қан құйғанда топ пен резус міндетті түрде сәйкес болуы керек.`); } };
 const A=autoMode(body,st,async wait=>{
  for(let j=0;j<3;j++){ await wait(700); fill(); await wait(1900*k); drip(j); await wait(2300*k); }
  while(!st.seen.every(Boolean)) await wait(300);
  await wait(1200); choose(GROUPS.findIndex(g=>g[0]===st.p[0]&&g[1]===st.p[1])); });
 if(use3) LAB3D.onPick=id=>{ if(body.classList.contains('auto')) return; id==='pip'?fill():drip(id); };
 draw(); refresh();
 body.onclick=e=>{ const m=e.target.closest('[data-mode]'); if(m){ if(m.dataset.mode==='auto'){ if(st.w.some(Boolean)||st.busy) labBlood(body,true); else A.start(); } else A.stop(); return; }
  if(body.classList.contains('auto')) return;
  if(e.target.closest('#bfill')) fill();
  const w=e.target.closest('[data-w]'); if(w) drip(+w.dataset.w);
  const g=e.target.closest('[data-g]'); if(g) choose(+g.dataset.g);
  if(e.target.id==='bnew') labBlood(body); };
 if(startAuto) A.start();
}
function tubeSVG(color,level,label){ return `<svg viewBox="0 0 200 300"><defs><clipPath id="tc"><path d="M70 30h60v200a30 30 0 01-60 0z"/></clipPath></defs>
 <rect x="62" y="22" width="76" height="12" rx="4" fill="#a5b4fc" opacity=".7"/>
 <g clip-path="url(#tc)"><rect x="60" y="${260-level}" width="80" height="${level+10}" fill="${color}" style="transition:all 1.2s"/><rect x="60" y="${260-level}" width="80" height="6" fill="#fff" opacity=".25"/></g>
 <path d="M70 30h60v200a30 30 0 01-60 0z" fill="none" stroke="#6366f1" stroke-width="4" opacity=".85"/><path d="M80 50v170" stroke="#fff" stroke-width="5" opacity=".25" stroke-linecap="round"/>
 <text x="100" y="292" text-anchor="middle" fill="#1e1b4b" font-family="Montserrat" font-weight="700" font-size="16">${label}</text></svg>`; }
function labAmyl(body,startAuto){ const st=labState; st.T=37; st.c=null; st.lvl=0; st.pred=null; st.phase=0; st.busy=false; st.runs=st.runs||{};
 const CN={water:'Крахмал + су',sal:'Крахмал + сілекей',boil:'Крахмал + қайнатылған сілекей'};
 const AN={water:'💧 Су',sal:'🫧 Сілекей',boil:'♨️ Қайнатылған сілекей'};
 body.innerHTML=`<div class="lab">${scene3('l3',`<div id="tube">${tubeSVG('#f2f2ea',0,'Бос пробирка')}</div>`)}
 ${sheet(2,'Сілекей ферментінің (амилазаның) крахмалға әсері',
  'Сілекейдегі амилаза ферментінің крахмалды ыдырататынын және оның белсенділігі температураға тәуелді екенін дәлелдеу.',
  ['🧪 Пробирка','🥣 Крахмал ерітіндісі','💧 Су','🫧 Сілекей','♨️ Қайнатылған сілекей','🌡 Су моншасы','🟤 Йод','💉 Пипетка'],
  [`<b>Пробиркаға крахмал құй:</b> 3D-дағы «Крахмал» стаканын бас.<div class="brow"><button class="xb" id="astarch">🥣 Крахмал құю</button></div>`,
   `<b>Не қосамыз?</b> Стаканды бас: су (бақылау), сілекей немесе қайнатылған сілекей.<div class="brow">${Object.keys(CN).map(c=>`<button class="xb" data-c="${c}">${AN[c]}</button>`).join('')}</div>`,
   `<b>Температура мен болжам:</b> су моншасының батырмасын (қызғылт сары) бас немесе таңда. Йодтан кейін түсі қандай болады?
    <div class="brow">${[0,37,70].map(t=>`<button class="xb ${t===37?'on':''}" data-t="${t}">${t===0?'❄️':t===37?'🌡':'🔥'} ${t} °C</button>`).join('')}</div>
    <div class="brow"><button class="xb" data-p="blue">🔵 Көк-қара болады</button><button class="xb" data-p="yel">🟡 Сарғыш-қоңыр болады</button></div>`,
   `<b>Тәжірибе:</b> 10 минут күт, содан кейін «Йод» құтысын бас.<div class="brow"><button class="xb" id="await">⏱ 10 минут күту</button><button class="xb" id="aiod" disabled>🟤 Йод тамызу</button></div>`],
  `<div class="res" id="ares">Пробирка бос. Крахмал құюдан баста.</div><div class="trow"><button class="xb" id="anew">🔄 Жаңа пробирка</button></div>
   <div class="wsh">📊 Нәтижелер кестесі</div><table class="obs" id="atab"></table><div id="acon"></div>`)}</div>`;
 const use3=window.LAB3D&&window.LAB3D.ok&&(()=>{ const ok=LAB3D.mount($('#l3'),'amyl'); if(ok) $('#tube').remove(); return ok; })();
 const k=D3(use3);
 const tube=(col,lv,lab)=>{ if(use3) return; $('#tube').innerHTML=tubeSVG(col,lv,lab); };
 const res=t=>{ const r=$('#ares'); r.className='res'; r.innerHTML=t; };
 const table=()=>{ const ks=Object.keys(st.runs); $('#atab').innerHTML=`<tr><th>Пробирка</th><th>°C</th><th>Йодпен түсі</th><th>Крахмал</th></tr>`+(ks.length?ks.map(x=>{ const r=st.runs[x]; return `<tr><td>${CN[r.c]}</td><td>${r.T}</td><td class="${r.dig?'minus':'plus'}">${r.dig?'🟡 сарғыш':'🔵 көк-қара'}</td><td>${r.dig?'ыдырады':'ыдырамады'}</td></tr>`; }).join(''):`<tr><td colspan="4" class="muted">Әлі тәжірибе жасалған жоқ</td></tr>`);
  if(ks.length>=3&&!$('#acon').innerHTML) $('#acon').innerHTML=concl('Сілекейдегі <b>амилаза</b> крахмалды мальтозаға дейін ыдыратады. Фермент тек дене температурасында (≈37 °C) белсенді: суықта баяулайды, ал қыздырғанда (70 °C, қайнату) ақуыз ретінде <b>денатурацияланып</b>, қасиетін жоғалтады. Ас қорыту ауыз қуысында басталады.'); };
 const step=()=>{ const n=st.phase===2?4:st.phase>=0.5?3:st.lvl===2?(st.pred?3:2):st.lvl; stepTo(body,n);
  $('#astarch').disabled=st.lvl>0||st.busy; $$('[data-c]',body).forEach(b=>{ b.disabled=st.lvl!==1||st.busy; b.classList.toggle('on',st.c===b.dataset.c); });
  $('#await').disabled=!(st.lvl===2&&st.pred&&st.phase===0)||st.busy; $('#aiod').disabled=st.phase!==1||st.busy;
  const hint=st.busy?null:st.lvl===0?'starch':st.lvl===1?'sal':st.phase===1?'iod':null; if(use3) LAB3D.set({hint});
  tip(st.busy?'':st.lvl===0?'«Крахмал» стаканын бас 🥣':st.lvl===1?'Су, сілекей немесе қайнатылған сілекейді таңда':!st.pred?'Температураны таңда және болжам жаса 👉':st.phase===0?'«10 минут күту» батырмасын бас ⏱':st.phase===1?'«Йод» құтысын бас 🟤':'Басқа шартпен қайталап көр — «Жаңа пробирка» 🔄'); };
 const starch=()=>{ if(st.busy) return; if(st.lvl>0){ tip('Крахмал құйылған. Енді реагент қос.'); return; } st.busy=true; if(use3) LAB3D.set({act:'starch'}); res('Пробиркаға крахмал құйылып жатыр…'); step();
  setTimeout(()=>{ st.busy=false; st.lvl=1; tube('#f2f2ea',90,'Крахмал'); res('Пробиркада крахмал ерітіндісі бар. Енді не қосатыныңды таңда.'); step(); },2900*k); };
 const add=c=>{ if(st.busy) return; if(st.lvl===0){ tip('Алдымен крахмал құй 🥣'); return; } if(st.lvl===2){ tip('Пробиркада ерітінді бар — «Жаңа пробирка» ал 🔄'); return; }
  st.busy=true; st.c=c; if(use3) LAB3D.set({act:'add',c}); res(`${AN[c]} қосылып жатыр…`); step();
  setTimeout(()=>{ st.busy=false; st.lvl=2; tube('#eef6f0',150,CN[c]); res(`Пробиркада: <b>${CN[c]}</b>. Температураны таңдап, болжам жаса.`); step(); },2900*k); };
 const temp=T=>{ if(st.phase>0){ tip('Тәжірибе басталды — температураны өзгертуге болмайды'); return; } st.T=T; $$('[data-t]',body).forEach(x=>x.classList.toggle('on',+x.dataset.t===T)); if(use3) LAB3D.set({T}); };
 const pred=p=>{ st.pred=p; $$('[data-p]',body).forEach(x=>x.classList.toggle('on',x.dataset.p===p)); step(); };
 const wait=()=>{ if(st.lvl<2){ tip('Алдымен пробирканы дайында'); return; } if(!st.pred){ tip('Алдымен болжам жаса'); return; } if(st.phase) return;
  st.phase=.5; st.busy=true; res(`${CN[st.c]}, ${st.T} °C… 10 минут күтіп жатырмыз ⏱`); if(use3) LAB3D.set({phase:'wait'}); step();
  setTimeout(()=>{ st.busy=false; st.phase=1; res('10 минут өтті. Енді йод тамыз.'); step(); },2600*k); };
 const iod=()=>{ if(st.phase!==1||st.busy) { if(st.phase<1) tip('Алдымен 10 минут күт ⏱'); return; } st.busy=true;
  const dig=st.c==='sal'&&st.T===37; const col=dig?'#d9a441':'#1f2a6b'; if(use3) LAB3D.set({phase:'iodine',color:col}); res('Йод тамызылып жатыр…'); step();
  const right=(dig?'yel':'blue')===st.pred;
  const why=dig?'Амилаза 37 °C-та (дене температурасы) белсенді: крахмал мальтозаға дейін ыдырады, йод көк түс бермеді.':st.c==='water'?'Суда фермент жоқ — крахмал ыдырамады, йод көк-қара түс берді (бақылау пробиркасы).':st.c==='boil'?'Қайнатқанда амилаза (ақуыз) денатурацияланып, қасиетін жоғалтты — крахмал ыдырамады.':st.T===0?'Төмен температурада фермент белсенділігі күрт төмендейді — крахмал ыдырамады.':'70 °C-та амилаза денатурацияланады — крахмал ыдырамады.';
  setTimeout(()=>{ st.busy=false; st.phase=2; tube(col,150,CN[st.c]); const r=$('#ares'); r.className='res '+(right?'ok':'bad'); r.innerHTML=(right?'<b>Болжамың дұрыс!</b> ':'<b>Болжам расталмады.</b> ')+esc(why); st.runs[st.c+st.T]={c:st.c,T:st.T,dig}; table(); step(); },3200*k); };
 const fresh=()=>{ st.c=null; st.lvl=0; st.pred=null; st.phase=0; st.busy=false; $$('[data-p]',body).forEach(x=>x.classList.remove('on')); if(use3) LAB3D.set({phase:'reset'}); tube('#f2f2ea',0,'Бос пробирка'); res('Пробирка бос. Крахмал құюдан баста.'); step(); };
 const A=autoMode(body,st,async w=>{
  for(const [c,T,p] of [['sal',37,'yel'],['water',37,'blue'],['sal',70,'blue']]){
   if(st.lvl) { fresh(); await w(900); }
   starch(); await w(3200*k); add(c); await w(3200*k); temp(T); await w(900); pred(p); await w(900); wait(); await w(2900*k); iod(); await w(3600*k+1500); } });
 if(use3) LAB3D.onPick=id=>{ if(body.classList.contains('auto')) return; if(id==='starch') starch(); else if(id==='iod') iod(); else if(id==='bath') temp(st.T===0?37:st.T===37?70:0); else add(id); };
 table(); step();
 body.onclick=e=>{ const m=e.target.closest('[data-mode]'); if(m){ if(m.dataset.mode==='auto'){ if(st.lvl||st.busy) labAmyl(body,true); else A.start(); } else A.stop(); return; }
  if(body.classList.contains('auto')) return;
  const b=e.target.closest('button'); if(!b) return;
  if(b.id==='astarch') starch(); if(b.dataset.c) add(b.dataset.c); if(b.dataset.t) temp(+b.dataset.t); if(b.dataset.p) pred(b.dataset.p);
  if(b.id==='await') wait(); if(b.id==='aiod') iod(); if(b.id==='anew') fresh(); };
 if(startAuto) A.start();
}
function labBreath(body,startAuto){ const st=labState; st.v=0; st.auto=false; st.lo=0; st.hi=0;
 body.innerHTML=`<div class="lab">${scene3('l3',`<svg viewBox="0 0 400 380" id="bj"></svg>`)}
 ${sheet(3,'Тыныс алу механизмі (Дондерс моделі)',
  'Көкет қозғалғанда кеуде қуысының көлемі мен қысымы қалай өзгеретінін және ауаның өкпеге қалай кіретінін модель арқылы түсіндіру.',
  ['🔔 Шыны қалпақ (кеуде қуысы)','🎈 Екі шар (өкпе)','🫁 Y-түтік (кеңірдек, бронхтар)','⭕ Резеңке перде (көкет)'],
  [`Модельдің бөліктерін ағзамен салыстыр: шыны қалпақ — <b>кеуде қуысы</b>, шарлар — <b>өкпе</b>, түтік — <b>кеңірдек</b>, перде — <b>көкет</b>.`,
   `Резеңке пердені <b>төмен тарт</b>: 3D-дағы сары тұтқаны тінтуірмен ұстап, төмен сүйре (немесе сырғытпа).<input type="range" id="bv" min="0" max="100" value="0" aria-label="Көкет">`,
   `Пердені қайта <b>жоғары жібер</b> — шарлар не болады?`,
   `Тыныс алуды бірнеше рет қайтала немесе <b>▶ Автоматты</b> режимді қос.`],
  `<div class="res" id="bres2">Сары тұтқаны төмен тартып көр.</div>
   <table class="obs"><tr><th>Көкет</th><th>Кеуде көлемі</th><th>Қысым</th><th>Ауа</th></tr><tr id="br1"><td>⬇ төмен</td><td>?</td><td>?</td><td>?</td></tr><tr id="br2"><td>⬆ жоғары</td><td>?</td><td>?</td><td>?</td></tr></table><div id="bcon2"></div>`)}</div>`;
 const use3=window.LAB3D&&window.LAB3D.ok&&(()=>{ const ok=LAB3D.mount($('#l3'),'breath'); if(ok) $('#bj').remove(); return ok; })();
 const fill=(id,a)=>{ $('#'+id).innerHTML=a.map(x=>`<td>${x}</td>`).join(''); };
 const prog=()=>{ if(st.v>85&&!st.lo){ st.lo=1; fill('br1',['⬇ төмен','⬆ артады','⬇ азаяды','🎈 кіреді (дем алу)']); }
  if(st.lo&&st.v<15&&!st.hi){ st.hi=1; fill('br2',['⬆ жоғары','⬇ азаяды','⬆ артады','💨 шығады (дем шығару)']);
   $('#bcon2').innerHTML=concl('Дем алғанда көкет жиырылып <b>төмен түседі</b>, кеуде қуысы ұлғаяды, ондағы қысым атмосфералықтан төмендейді — ауа өкпеге өздігінен кіреді. Дем шығарғанда көкет босаңсып <b>көтеріледі</b>, көлем азайып, қысым артады — ауа сыртқа шығады. Өкпенің өзінде бұлшық ет жоқ, ол кеуде қуысымен бірге қозғалады.'); }
  stepTo(body,st.hi?4:st.lo?2:1); tip(st.auto?'':st.hi?'Жарайсың! Тағы қайталап көр':st.lo?'Енді тұтқаны жоғары жібер ⬆':'Сары тұтқаны төмен тарт ⬇'); };
 const draw=()=>{ const v=st.v/100; const dy=v*42, r=34+v*20;
  if(use3) LAB3D.set({v}); else $('#bj').innerHTML=`<path d="M110 300 V110 a90 70 0 0 1 180 0 V300" fill="rgba(143,230,255,.07)" stroke="#6366f1" stroke-width="4"/>
  <rect x="190" y="20" width="20" height="90" fill="#a5b4fc" opacity=".8"/><path d="M200 110 L200 150 M200 150 L160 185 M200 150 L240 185" stroke="#a5b4fc" stroke-width="10" stroke-linecap="round" fill="none"/>
  <ellipse cx="150" cy="${200+r*.6}" rx="${r*.85}" ry="${r}" fill="#ff8fb1" opacity=".85"/><ellipse cx="250" cy="${200+r*.6}" rx="${r*.85}" ry="${r}" fill="#ff8fb1" opacity=".85"/>
  <path d="M108 300 Q200 ${300+dy*2} 292 300" fill="none" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round"/>
  <line x1="200" y1="${300+dy}" x2="200" y2="${330+dy}" stroke="#ffcb57" stroke-width="5"/><circle cx="200" cy="${336+dy}" r="8" fill="#ffcb57"/>
  <text x="300" y="60" fill="#4338ca" font-size="14" font-family="Noto Sans, sans-serif">кеңірдек</text><text x="20" y="250" fill="#db2777" font-size="14" font-family="Noto Sans, sans-serif">өкпе</text><text x="300" y="350" fill="#dc2626" font-size="14" font-family="Noto Sans, sans-serif">көкет</text>`;
  $('#bres2').innerHTML=v>.5?'<b>Дем алу:</b> көкет төмен түсті → қалпақ ішіндегі көлем артып, қысым төмендеді → ауа шарларға (өкпеге) кірді.':v>.05?'Перде төмен түсіп келеді — қысым азайып, шарлар толып жатыр.':'<b>Дем шығару:</b> көкет көтерілді → көлем азайып, қысым артты → ауа шарлардан шықты.';
  prog(); };
 const A=autoMode(body,st,async w=>{ st.auto=true; const t0=performance.now(); for(;;){ st.v=50-50*Math.cos((performance.now()-t0)/4000*2*Math.PI); $('#bv').value=st.v; draw(); await w(30); } });
 const hand=()=>{ if(st.auto){ st.auto=false; A.stop(); } };
 draw(); $('#bv').oninput=e=>{ hand(); st.v=+e.target.value; draw(); };
 if(use3) LAB3D.onDrag=(id,dy)=>{ hand(); st.v=Math.max(0,Math.min(100,st.v+dy*260)); $('#bv').value=st.v; draw(); };
 body.onclick=e=>{ const m=e.target.closest('[data-mode]'); if(m){ if(m.dataset.mode==='auto') A.start(); else { st.auto=false; A.stop(); draw(); } } };
 if(startAuto) A.start();
}

window.LABKIT={sheet:(...a)=>sheet(0,...a),stepTo,concl,tip,autoMode,sleep,$,$$,esc,state:()=>labState,restart:k=>showLab(k)};
window.BT={explainWrong:(list,secN)=>{ openTeacher(); if(offline()){ addMsg('u',esc(`${secN}-бөлім тестіндегі қателерімді түсіндірші`)); addMsg('a','<p>Қателеріңді талдайық 👇</p>'+OFF.explainWrong(list)); return true; } return false; },openTeacher,send,genQuiz,openLab,setCurrent:t=>{ current=t; updateCtx(); }};
})();
