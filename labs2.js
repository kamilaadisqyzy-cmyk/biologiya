/* Виртуалды зертхана: 1.1, 1.2, 2.1, 2.2, 3.2, 4.1, 5.1, 5.2, 6.1, 6.2, 6.3 тақырыптарының жұмыстары */
(function(){
'use strict';
const X=window.LABX={};
const K=()=>window.LABKIT;
const rnd=(a,b)=>a+Math.random()*(b-a);
const scene=svg=>`<div class="scene l3 s2" id="l3">${svg}<div class="l3tip" id="l3tip"></div><div class="autobadge" id="autobadge">▶ Автоматты режим</div></div>`;
const FONT='font-family="Nunito, sans-serif" font-weight="800"';
/* common wiring: modes, restart, result box */
function setup(body,key,html,script){ const k=K(), st=k.state(); body.innerHTML=`<div class="lab">${html}</div>`; const root=body.firstElementChild;
 const A=k.autoMode(body,st,script);
 const isAuto=()=>body.classList.contains('auto');
 root.addEventListener('click',e=>{ const m=e.target.closest('[data-mode]'); if(!m) return; e.stopPropagation();
  if(m.dataset.mode==='auto'){ if(st.dirty){ X[key](body,true); } else A.start(); } else A.stop(); },true);
 return {k,st,A,isAuto,root,res:(id,cls,h)=>{ const r=k.$('#'+id); if(r){ r.className='res '+(cls||''); r.innerHTML=h; } }}; }
function use3d(key,overlay){ const L=window.LAB3D; if(!(L&&L.ok&&L.kinds&&L.kinds[key])) return false; const el=document.getElementById('l3'); const svg=el.querySelector('svg');
 if(!L.mount(el,key)) return false; el.classList.add('has3d'); if(svg){ if(overlay){ const d=document.createElement('div'); d.className='mview'; svg.parentNode.insertBefore(d,svg); d.appendChild(svg); } else svg.style.display='none'; } return true; }
const S3=o=>{ if(window.LAB3D&&LAB3D.ok) LAB3D.set(o); };
const btn=(id,label,extra='')=>`<button class="xb" id="${id}" ${extra}>${label}</button>`;
const tbl=(id,head,rows)=>`<table class="obs" id="${id}"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/* ===================== 1.1 Пияз қабықшасының жасушалары ===================== */
X.cell=function(body,auto){
 const PARTS=[['nuc','Ядро'],['wall','Жасуша қабырғасы'],['cyto','Цитоплазма'],['vac','Вакуоль']];
 const svg=`<svg viewBox="0 0 600 440" id="cv"><defs><filter id="blur"><feGaussianBlur id="bl" stdDeviation="6"/></filter>
  <radialGradient id="lens" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#f1e6c8"/></radialGradient>
  <clipPath id="eye"><circle cx="300" cy="215" r="190"/></clipPath></defs><g id="cg"></g></svg>`;
 const W=setup(body,'cell',scene(svg)+K().sheet('Пияз қабықшасы жасушаларын микроскоппен зерттеу',
  'Өсімдік жасушасының құрылысын (қабырға, цитоплазма, ядро, вакуоль) микроскоп арқылы көріп, ажырату.',
  ['🔬 Жарық микроскобы','🧅 Пияз','🪟 Заттық және жабын шыны','💧 Су','🟤 Йод ерітіндісі','🪡 Препарат инесі'],
  [`<b>Препарат дайында:</b> заттық шыныға су тамыз → пияз қабықшасын сал → йодпен боя → жабын шынымен жап.<div class="brow">${btn('c0','💧 Су тамызу')}${btn('c1','🧅 Қабықша салу')}${btn('c2','🟤 Йодпен бояу')}${btn('c3','🪟 Жабын шыны')}</div>`,
   `<b>Микроскопты баптау:</b> объективті таңдап, фокусты анық көрінгенше бұра.<div class="brow">${btn('m10','x10')}${btn('m40','x40')}</div><input type="range" id="cf" min="0" max="100" value="15" aria-label="Фокус">`,
   `<b>Бөліктерді тап:</b> x40 үлкейтуде көрсетілген бөлікті микроскоп көрінісінен бас.<div class="brow" id="ctask"></div>`],
  `<div class="res" id="cres">Препарат дайындаудан баста.</div>${tbl('ctab',['Жасуша бөлігі','Табылды'],PARTS.map(p=>[p[1],`<span id="cp_${p[0]}">—</span>`]))}<div id="ccon"></div>`),
  async w=>{ for(const i of [0,1,2,3]){ prep(i); await w(700); } setMag(40); await w(600); for(let f=15;f<=62;f+=4){ focus(f); await w(60); } focus(62); await w(700);
   for(const p of PARTS){ await w(900); find(p[0]); } });
 const {k,st,isAuto,res}=W; st.prep=0; st.mag=10; st.f=15; st.found={}; const T=62; const D3=use3d('cell',true); if(D3) LAB3D.onPick=id=>{ if(!isAuto()) prep(id); };
 const draw=()=>{ const g=k.$('#cg'); const blur=Math.min(9,Math.abs(st.f-T)/5); let h=D3?'':`<rect width="600" height="440" fill="#1e1b4b" opacity=".06"/>`;
  if(st.prep<4){ // slide preparation
   h+=`<rect x="90" y="190" width="420" height="80" rx="8" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="3"/>`;
   if(st.prep>=1) h+=`<ellipse cx="300" cy="230" rx="${st.prep>=2?70:40}" ry="${st.prep>=2?26:16}" fill="#93c5fd" opacity=".7"/>`;
   if(st.prep>=2) h+=`<path d="M245 222 q55 -14 110 0 q-10 20 -110 16z" fill="${st.prep>=3?'#d9a441':'#f5f0dc'}" stroke="#c8b98a" stroke-width="2" opacity=".95"/>`;
   h+=`<text x="300" y="150" text-anchor="middle" ${FONT} font-size="22" fill="#3730a3">${['Заттық шыны','Су тамызылды','Пияз қабықшасы салынды','Йодпен боялды'][st.prep]}</text>`;
  } else { h+=`<rect x="270" y="210" width="60" height="10" fill="#94a3b8"/><circle cx="300" cy="215" r="196" fill="#0f172a"/><circle cx="300" cy="215" r="190" fill="url(#lens)"/>`;
   const sc=st.mag===40?1:.32; let cells=''; const cw=170*sc, ch=78*sc;
   for(let r=-6;r<=6;r++) for(let c=-6;c<=6;c++){ const x=300+c*cw+(r%2?cw/2:0)-cw/2, y=215+r*ch-ch/2; if(Math.hypot(x+cw/2-300,y+ch/2-215)>230) continue;
    const big=st.mag===40;
    cells+=`<g><rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#e9c98a" stroke="#a16207" stroke-width="${big?5:2}" ${big?'data-hit="wall"':''}/>
     <rect x="${x+5*sc}" y="${y+5*sc}" width="${cw-10*sc}" height="${ch-10*sc}" rx="${6*sc}" fill="#f1d9a6" ${big?'data-hit="cyto"':''}/>
     <rect x="${x+16*sc}" y="${y+14*sc}" width="${cw-32*sc}" height="${ch-28*sc}" rx="${14*sc}" fill="#fbf1d8" ${big?'data-hit="vac"':''}/>
     <ellipse cx="${x+(r%3===0?40:cw/sc-45)*sc}" cy="${y+ch/2}" rx="${15*sc}" ry="${12*sc}" fill="#8a4b16" ${big?'data-hit="nuc"':''}/><circle cx="${x+(r%3===0?44:cw/sc-41)*sc}" cy="${y+ch/2-2*sc}" r="${4*sc}" fill="#3b1d06" pointer-events="none"/></g>`; }
   h+=`<g clip-path="url(#eye)" filter="${blur>.6?'url(#blur)':''}">${cells}</g><circle cx="300" cy="215" r="190" fill="none" stroke="#0f172a" stroke-width="10"/>
    <text x="300" y="430" text-anchor="middle" ${FONT} font-size="17" fill="#3730a3">Үлкейту: x${st.mag*10} (окуляр x10 · объектив x${st.mag})</text>`; }
  if(D3){ S3({prep:st.prep,mag:st.mag,f:st.f}); const mv=k.$('#l3 .mview'); if(mv) mv.classList.toggle('on',st.prep>=4); } g.innerHTML=h; const bl=k.$('#bl'); if(bl) bl.setAttribute('stdDeviation',blur.toFixed(1)); };
 const step=()=>{ const ok=st.prep>=4, sharp=Math.abs(st.f-T)<=6, n=Object.keys(st.found).length; k.stepTo(body,!ok?0:!(sharp&&st.mag===40)?1:n<4?2:3);
  ['c0','c1','c2','c3'].forEach((id,i)=>{ const b=k.$('#'+id); b.disabled=st.prep!==i; b.classList.toggle('on',st.prep>i); });
  const nx=PARTS.find(p=>!st.found[p[0]]); k.$('#ctask').innerHTML=PARTS.map(p=>`<span class="tchip ${st.found[p[0]]?'ok':nx&&nx[0]===p[0]?'cur':''}">${p[1]}</span>`).join('');
  k.tip(!ok?'Препаратты қадам-қадаммен дайында':st.mag!==40?'x40 объективін таңда':!sharp?'Фокусты бұрап, кескінді анықта':nx?`Микроскоптан табу керек: <b>${nx[1]}</b>`:''); };
 const prep=i=>{ if(st.prep!==i) return; st.prep++; st.dirty=1; res('cres','',['Су тамызылды — қабықша кеуіп кетпейді.','Пияз қабықшасы суға жайылып салынды.','Йод ядро мен цитоплазманы бояйды — бөліктер айқын көрінеді.','Жабын шыны ауа көпіршіксіз жабылды. Препарат дайын!'][i]); draw(); step(); };
 const setMag=m=>{ if(st.prep<4) return; st.mag=m; k.$$('#m10,#m40').forEach(b=>b.classList.toggle('on',b.id==='m'+m)); draw(); step(); };
 const focus=f=>{ st.f=f; k.$('#cf').value=f; draw(); step(); if(st.prep>=4&&Math.abs(f-T)<=6) res('cres','ok','Кескін анық! '+(st.mag===40?'Енді бөліктерді тап.':'x40-қа ауыстыр.')); };
 const find=p=>{ const nx=PARTS.find(q=>!st.found[q[0]]); if(!nx) return; if(p!==nx[0]){ res('cres','bad',`Бұл — <b>${PARTS.find(q=>q[0]===p)[1]}</b>. Қазір <b>${nx[1]}</b> табу керек.`); return; }
  st.found[p]=1; k.$('#cp_'+p).textContent='✓'; res('cres','ok',{nuc:'Ядро — йодпен қою қоңыр боялған дөңгелек құрылым; ішінде ядрошық бар.',wall:'Жасуша қабырғасы — целлюлозадан тұратын берік қабық; жасушаға пішін береді.',cyto:'Цитоплазма — қабырғаның ішкі жағындағы жұқа қабат.',vac:'Вакуоль — жасуша шырынына толы ірі қуыс.'}[p]); step();
  if(Object.keys(st.found).length===4) k.$('#ccon').innerHTML=k.concl('Пияз қабықшасы жасушасы — <b>өсімдік жасушасы</b>: целлюлозалы қабырғасы, цитоплазмасы, ядросы және ірі вакуолі бар. Пияз қабықшасы жарық түспейтін жерде өсетіндіктен, хлоропластары жоқ.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(b){ const i=['c0','c1','c2','c3'].indexOf(b.id); if(i>=0) prep(i); if(b.id==='m10') setMag(10); if(b.id==='m40') setMag(40); }
  const h=e.target.closest('[data-hit]'); if(h){ if(Math.abs(st.f-T)>6) { k.tip('Алдымен фокусты анықта'); return; } find(h.dataset.hit); } });
 k.$('#cf').oninput=e=>{ if(!isAuto()) focus(+e.target.value); };
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 1.2 Митоз фазалары ===================== */
X.mitosis=function(body,auto){
 const PH=[['int','Интерфаза'],['pro','Профаза'],['met','Метафаза'],['ana','Анафаза'],['tel','Телофаза']];
 const svg=`<svg viewBox="0 0 600 440"><defs><radialGradient id="lens2" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fdf4ff"/><stop offset="1" stop-color="#f3d9f0"/></radialGradient><clipPath id="eye2"><circle cx="300" cy="215" r="200"/></clipPath></defs><g id="mg"></g></svg>`;
 const W=setup(body,'mitosis',scene(svg)+K().sheet('Пияз тамыршасы ұшындағы митоз фазаларын анықтау',
  'Бөлініп жатқан жасушаларды микроскоппен көріп, митоз фазаларын ажырату және митоздық индексті есептеу.',
  ['🔬 Микроскоп','🧅 Пияз тамыршасының дайын препараты','📝 Бақылау кестесі'],
  [`<b>Жасушаны бас</b>, содан кейін оның фазасын таңда.<div class="brow">${PH.map(p=>`<button class="xb" data-ph="${p[0]}">${p[1]}</button>`).join('')}</div>`,
   `<b>Барлық 16 жасушаны</b> анықтап, кестені толтыр.`,
   `<b>Митоздық индекс</b> = бөлініп жатқан жасушалар / барлық жасушалар × 100%. Есепте:<div class="brow" id="mi"></div>`],
  `<div class="res" id="mres">Микроскоп көрінісіндегі жасушаны бас.</div>${tbl('mtab',['Фаза','Саны'],PH.map(p=>[p[1],`<span id="mc_${p[0]}">0</span>`]))}<div id="mcon"></div>`),
  async w=>{ for(let i=0;i<st.cells.length;i++){ if(st.cells[i].ok) continue; sel(i); await w(450); classify(st.cells[i].ph); await w(350); } await w(700); const r=k.$('#mi [data-ok="1"]'); if(r) pickMI(r); });
 const {k,st,isAuto,res}=W; const D3=use3d('mitosis',true); if(D3) k.$('#l3 .mview').classList.add('on');
 const plan=['int','int','int','int','int','int','int','pro','pro','pro','met','met','ana','ana','tel','int'].sort(()=>Math.random()-.5);
 st.cells=plan.map((ph,i)=>({ph,x:300+((i%4)-1.5)*102+rnd(-8,8),y:215+(Math.floor(i/4)-1.5)*92+rnd(-6,6),ok:0})); st.sel=-1;
 const chrom=(x,y,a,c='#6b21a8')=>`<path d="M${x-8} ${y-3} q4 6 8 0 q4 -6 8 0" transform="rotate(${a} ${x} ${y})" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 const cellSVG=(c,i)=>{ const {x,y,ph}=c; let s=`<g data-hit="${i}"><rect x="${x-46}" y="${y-40}" width="92" height="80" rx="14" fill="#f5d0fe" stroke="${st.sel===i?'#06b6d4':c.ok?'#10b981':'#a21caf'}" stroke-width="${st.sel===i||c.ok?5:2.5}"/>`;
  if(ph==='int') s+=`<circle cx="${x}" cy="${y}" r="17" fill="#c084fc"/><circle cx="${x+4}" cy="${y-3}" r="5" fill="#7e22ce"/>`;
  if(ph==='pro') s+=`<circle cx="${x}" cy="${y}" r="20" fill="#e9d5ff" stroke="#a855f7" stroke-dasharray="4 3"/>`+[0,1,2,3].map(j=>chrom(x+(j%2?8:-8),y+(j<2?-7:7),j*47)).join('');
  if(ph==='met') s+=`<path d="M${x} ${y-34} L${x-30} ${y} L${x} ${y+34} M${x} ${y-34} L${x+30} ${y} L${x} ${y+34}" stroke="#d8b4fe" fill="none"/>`+[-21,-7,7,21].map(d=>chrom(x,y+d,90)).join('');
  if(ph==='ana') s+=`<path d="M${x-38} ${y} L${x+38} ${y}" stroke="#d8b4fe"/>`+[-12,0,12].map(d=>chrom(x-24,y+d,90)+chrom(x+24,y+d,90)).join('');
  if(ph==='tel') s+=`<line x1="${x}" y1="${y-40}" x2="${x}" y2="${y+40}" stroke="#a21caf" stroke-width="3" stroke-dasharray="5 3"/><circle cx="${x-23}" cy="${y}" r="13" fill="#c084fc"/><circle cx="${x+23}" cy="${y}" r="13" fill="#c084fc"/>`;
  if(c.ok) s+=`<text x="${x}" y="${y+36}" text-anchor="middle" ${FONT} font-size="11" fill="#065f46">${PH.find(p=>p[0]===ph)[1]}</text>`;
  return s+'</g>'; };
 const draw=()=>{ k.$('#mg').innerHTML=`<circle cx="300" cy="215" r="206" fill="#0f172a"/><circle cx="300" cy="215" r="200" fill="url(#lens2)"/><g clip-path="url(#eye2)">${st.cells.map(cellSVG).join('')}</g><text x="300" y="432" text-anchor="middle" ${FONT} font-size="16" fill="#6b21a8">Пияз тамыршасы ұшы · x400</text>`; };
 const counts=()=>{ const c={}; PH.forEach(p=>c[p[0]]=0); st.cells.filter(x=>x.ok).forEach(x=>c[x.ph]++); return c; };
 const step=()=>{ const n=st.cells.filter(c=>c.ok).length; k.stepTo(body,st.done?3:n<16?(n?1:0):2); const c=counts(); PH.forEach(p=>k.$('#mc_'+p[0]).textContent=c[p[0]]);
  if(n===16&&!k.$('#mi').innerHTML){ const div=16-c.int, mi=Math.round(div/16*100); const opts=[mi,Math.round(c.int/16*100),div,100-mi+6].filter((v,i,a)=>a.indexOf(v)===i);
   k.$('#mi').innerHTML=opts.sort(()=>Math.random()-.5).map(v=>`<button class="xb" data-mi="${v}" data-ok="${v===mi?1:0}">${v}%</button>`).join(''); }
  k.tip(st.done?'':n<16?(st.sel<0?'Жасушаны бас':'Енді фазасын таңда 👉'):'Митоздық индексті есепте'); };
 const sel=i=>{ if(st.cells[i].ok) return; st.sel=i; draw(); step(); };
 const classify=ph=>{ if(st.sel<0){ k.tip('Алдымен жасушаны бас'); return; } const c=st.cells[st.sel]; st.dirty=1;
  if(c.ph===ph){ c.ok=1; st.sel=-1; res('mres','ok',{int:'Интерфаза: ядро тұтас, хромосомалар көрінбейді — ДНҚ екі еселенеді.',pro:'Профаза: хромосомалар спиральданып көріне бастайды, ядро қабықшасы ыдырайды.',met:'Метафаза: хромосомалар экватор бойына тізілді, ұршық жіпшелері бекіді.',ana:'Анафаза: хроматидтер полюстерге қарай ажырап жатыр.',tel:'Телофаза: екі жаңа ядро түзіліп, жасуша бөлініп жатыр.'}[ph]); }
  else res('mres','bad','Қате фаза. Хромосомалардың орналасуына мұқият қара.'); draw(); step(); };
 const pickMI=b=>{ if(b.dataset.ok==='1'){ st.done=1; b.classList.add('on'); const c=counts(); res('mres','ok',`Дұрыс! ${16-c.int} бөлініп жатқан жасуша / 16 × 100% = ${b.dataset.mi}%.`);
  k.$('#mcon').innerHTML=k.concl('Жасушалардың көбі <b>интерфазада</b> болады — бұл ең ұзақ кезең. Митоздың фазалары: <b>профаза → метафаза → анафаза → телофаза</b>. Тамыршаның ұшында митоздық индекс жоғары, себебі мұнда жасушалар белсенді бөлінеді (өсу аймағы).'); step(); }
  else res('mres','bad','Қате. Интерфазадан басқа фазадағы жасушаларды санап, 16-ға бөл.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const h=e.target.closest('[data-hit]'); if(h) sel(+h.dataset.hit); const p=e.target.closest('[data-ph]'); if(p) classify(p.dataset.ph); const m=e.target.closest('[data-mi]'); if(m) pickMI(m); });
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 2.1 Бананнан ДНҚ бөліп алу ===================== */
X.dna=function(body,auto){
 const ST=[['d0','🥄 Бананды езу','Банан езіліп, жасушалар бір-бірінен ажырады.'],['d1','🧴 Жуғыш зат + ас тұзы','Жуғыш зат жасуша мен ядро мембраналарын (липидтерді) ерітеді; ас тұзы ДНҚ молекулаларының бір-біріне жабысып, жиналуына көмектеседі.'],['d2','🧻 Сүзгіден өткізу','Сүзгіде жасуша қалдықтары қалды, ал ДНҚ ерітіндіде (сүзіндіде) өтті.'],['d3','🧊 Суық спирт құю','Суық спирт ерітіндінің үстіне қабат болып жатты. ДНҚ спиртте ерімейді — шекарада ақ жіпшелер пайда болды!'],['d4','🥢 Таяқшамен орау','Шыны таяқшаға ақ, шырышты ДНҚ жіпшелері оралды.']];
 const svg=`<svg viewBox="0 0 600 440"><g id="dg"></g></svg>`;
 const W=setup(body,'dna',scene(svg)+K().sheet('Банан жасушаларынан ДНҚ бөліп алу',
  'Өсімдік жасушаларынан ДНҚ-ны бөліп алып, оны көзбен көру; әр реагенттің рөлін түсіндіру.',
  ['🍌 Банан','🧴 Ыдыс жуғыш зат','🧂 Ас тұзы','🧻 Сүзгі мен құйғыш','🧊 Суық этил спирті','🧪 Пробирка','🥢 Шыны таяқша'],
  [...ST.map(s=>`${s[1].slice(2)}.<div class="brow">${btn(s[0],s[1])}</div>`),
   `<b>Сұрақ:</b> ДНҚ неге суық спирт қабатында тұнбаға түседі?<div class="brow" id="dq">${[['ДНҚ спиртте ерімейді',1],['Спирт ДНҚ-ны бояйды',0],['Спирт ДНҚ-ны ыдыратады',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div>`],
  `<div class="res" id="dres">Бананды езуден баста.</div>${tbl('dtab',['Реагент / әрекет','Қызметі'],[])}<div id="dcon"></div>`),
  async w=>{ for(let i=0;i<5;i++){ act(i); await w(2200); } await w(500); ans(k.$('#dq [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.s=0; st.t=0; const D3=use3d('dna'); if(D3) LAB3D.onPick=id=>{ if(!isAuto()) act(id); };
 const draw=()=>{ const s=st.s; let h='';
  // mortar
  h+=`<g transform="translate(40,250)"><path d="M0 40 q75 110 150 0 z" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/><ellipse cx="75" cy="40" rx="75" ry="14" fill="${s>=1?'#fde68a':'#e2e8f0'}"/>${s<1?'<path d="M30 20 q45 -40 90 0 q-45 20 -90 0" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>':''}<text x="75" y="125" text-anchor="middle" ${FONT} font-size="15" fill="#334155">Келі</text></g>`;
  // beaker with solution
  h+=`<g transform="translate(230,230)"><rect x="0" y="0" width="110" height="130" rx="10" fill="#e0f2fe" opacity=".6" stroke="#38bdf8" stroke-width="3"/>${s>=2?`<rect x="4" y="50" width="102" height="76" rx="8" fill="#fde68a" opacity=".85"/>`:''}${s>=2?'<text x="55" y="96" text-anchor="middle" font-size="22">🫧</text>':''}<text x="55" y="150" text-anchor="middle" ${FONT} font-size="15" fill="#334155">Ерітінді</text></g>`;
  // funnel + tube
  h+=`<g transform="translate(420,60)"><path d="M0 0 h110 l-45 70 v30 h-20 v-30z" fill="#f1f5f9" stroke="#64748b" stroke-width="3" opacity="${s>=2&&s<3?1:.35}"/>${s===2?'<path d="M10 5 h90 l-40 55z" fill="#fef9c3"/>':''}
   <g transform="translate(30,120)"><rect x="0" y="0" width="50" height="220" rx="25" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/>
   ${s>=3?'<rect x="4" y="120" width="42" height="96" rx="20" fill="#fde68a" opacity=".9"/>':''}${s>=4?'<rect x="4" y="60" width="42" height="62" fill="#e0f2fe" opacity=".9"/>':''}
   ${s>=4?`<g id="dthreads">${[0,1,2,3,4,5].map(j=>`<path d="M${8+j*6} 122 q${rnd(-6,6)} -${20+j*4} ${rnd(-4,4)} -${36+j*3}" stroke="#ffffff" stroke-width="3" fill="none" opacity=".95"/>`).join('')}</g>`:''}
   ${s>=5?'<line x1="25" y1="-60" x2="25" y2="110" stroke="#94a3b8" stroke-width="6"/><ellipse cx="25" cy="40" rx="14" ry="22" fill="#ffffff" opacity=".95"/>':''}</g>
   <text x="55" y="372" text-anchor="middle" ${FONT} font-size="15" fill="#334155">Пробирка</text></g>`;
  if(s>=4) h+=`<text x="300" y="40" text-anchor="middle" ${FONT} font-size="20" fill="#7c3aed">✨ ДНҚ жіпшелері — ақ, шырышты</text>`;
  k.$('#dg').innerHTML=h; S3({s:st.s}); };
 const step=()=>{ k.stepTo(body,st.done?6:st.s); ST.forEach((s,i)=>{ const b=k.$('#'+s[0]); b.disabled=i!==st.s; b.classList.toggle('on',i<st.s); }); k.tip(st.s<5?`Келесі әрекет: <b>${ST[st.s][1]}</b>`:st.done?'':'Сұраққа жауап бер 👉'); };
 const act=i=>{ if(i!==st.s) return; st.s++; st.dirty=1; res('dres','',ST[i][2]); const tr=document.createElement('tr'); tr.innerHTML=`<td>${ST[i][1]}</td><td>${ST[i][2]}</td>`; k.$('#dtab').appendChild(tr); draw(); step(); };
 const ans=b=>{ if(st.s<5||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('dres','ok','Дұрыс! ДНҚ суда ериді, ал спиртте ерімейді, сондықтан тұнбаға түседі.');
   k.$('#dcon').innerHTML=k.concl('ДНҚ — барлық жасушаның ядросында болатын <b>тұқым қуалау молекуласы</b>. Жуғыш зат мембраналарды бұзып, ДНҚ-ны босатты; тұз оның жиналуына көмектесті; спиртте ерімейтін ДНҚ көзге көрінетін ақ жіпшелер түзді. Бір жіпшеде миллиондаған ДНҚ молекуласы бар.'); step(); }
  else res('dres','bad','Қате. Ерігіштікке назар аудар: ДНҚ суда ериді, ал спиртте ше?'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(!b) return; const i=ST.findIndex(s=>s[0]===b.id); if(i>=0) act(i); if(b.dataset.q) ans(b); });
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 2.2 Ақуыз биосинтезі (модель) ===================== */
X.protein=function(body,auto){
 const V=[{d:'ТАЦ ЦЦТ ГГА ТТТ АЦТ',aa:['Мет','Гли','Про','Лиз','СТОП']},{d:'ТАЦ ААА ЦГА ГТТ АТТ',aa:['Мет','Фен','Ала','Глн','СТОП']},{d:'ТАЦ ЦАТ ЦТТ ГАА АТЦ',aa:['Мет','Вал','Глу','Лей','СТОП']}];
 const v=V[Math.floor(Math.random()*V.length)]; const D=v.d.replace(/ /g,'').split(''); const CMP={'А':'У','Т':'А','Г':'Ц','Ц':'Г'}; const R=D.map(x=>CMP[x]);
 const POOL=['Мет','Гли','Про','Лиз','Фен','Ала','Глн','Вал','Глу','Лей','Сер','Тир','СТОП'];
 const svg=`<svg viewBox="0 0 600 440"><g id="pg"></g></svg>`;
 const W=setup(body,'protein',scene(svg)+K().sheet('Ақуыз биосинтезінің моделі',
  'Транскрипция мен трансляцияны модельдеу: ДНҚ бойынша иРНҚ құрастырып, кодондарды аминқышқылдарына аудару.',
  ['🧬 ДНҚ матрицалық тізбегі','🧩 Нуклеотидтер (А, У, Г, Ц)','📖 Генетикалық код кестесі','⚙️ Рибосома моделі'],
  [`<b>Транскрипция:</b> ДНҚ-ға комплементар иРНҚ нуклеотидін таңда (А→У, Т→А, Г→Ц, Ц→Г).<div class="brow">${['А','У','Г','Ц'].map(n=>`<button class="xb" data-n="${n}">${n}</button>`).join('')}</div>`,
   `<b>Трансляция:</b> рибосомадағы кодонға сәйкес аминқышқылын таңда (код кестесінен).<div class="brow" id="paa"></div>
    <div class="ctab">АУГ — Мет · ГГА — Гли · ЦЦУ — Про · ААА — Лиз · УУУ — Фен · ГЦУ — Ала · ЦАА — Глн · ГУА — Вал · ГАА — Глу · ЦУУ — Лей · УАА, УАГ, УГА — СТОП</div>`,
   `<b>Нәтиже:</b> полипептид тізбегі дайын. Ол неше аминқышқылынан тұрады?<div class="brow" id="pq"></div>`],
  `<div class="res" id="pres">ДНҚ-ның бірінші нуклеотидіне комплементар иРНҚ нуклеотидін таңда.</div><div id="pcon"></div>`),
  async w=>{ while(st.i<R.length){ nuc(R[st.i]); await w(260); } await w(600); while(st.c<5){ await w(700); aa(v.aa[st.c]); } await w(800); const q=k.$('#pq [data-ok="1"]'); if(q) final(q); });
 const {k,st,isAuto,res}=W; st.i=0; st.c=0; const D3=use3d('protein'); if(D3) S3({D,R});
 const draw=()=>{ let h=`<text x="20" y="40" ${FONT} font-size="16" fill="#1e3a8a">ДНҚ (матрица)</text>`;
  D.forEach((n,j)=>{ const x=30+j*36; h+=`<rect x="${x}" y="52" width="32" height="40" rx="7" fill="#bfdbfe" stroke="#1d4ed8"/><text x="${x+16}" y="79" text-anchor="middle" ${FONT} font-size="18" fill="#1e3a8a">${n}</text>`; if(j%3===0) h+=`<line x1="${x-2}" y1="48" x2="${x-2}" y2="96" stroke="#94a3b8" stroke-dasharray="3 3"/>`; });
  h+=`<text x="20" y="130" ${FONT} font-size="16" fill="#9d174d">иРНҚ</text>`;
  R.forEach((n,j)=>{ const x=30+j*36; const done=j<st.i; h+=`<rect x="${x}" y="140" width="32" height="40" rx="7" fill="${done?'#fbcfe8':'#fff'}" stroke="${j===st.i&&st.i<R.length?'#06b6d4':'#db2777'}" stroke-width="${j===st.i?3:1.5}" stroke-dasharray="${done?'':'4 3'}"/>${done?`<text x="${x+16}" y="167" text-anchor="middle" ${FONT} font-size="18" fill="#9d174d">${n}</text>`:''}`; });
  if(st.i>=R.length){ const rx=30+st.c*108; if(st.c<5) h+=`<rect x="${rx-6}" y="130" width="120" height="62" rx="26" fill="#a78bfa" opacity=".35" stroke="#7c3aed" stroke-width="3"/><text x="${rx+54}" y="215" text-anchor="middle" ${FONT} font-size="14" fill="#5b21b6">рибосома</text>`;
   h+=`<text x="20" y="270" ${FONT} font-size="16" fill="#065f46">Полипептид</text>`; for(let j=0;j<st.c;j++){ const x=60+j*96; const stop=v.aa[j]==='СТОП'; if(stop) continue; h+=`${j?`<line x1="${x-58}" y1="320" x2="${x-38}" y2="320" stroke="#065f46" stroke-width="4"/>`:''}<circle cx="${x}" cy="320" r="38" fill="${['#34d399','#fbbf24','#60a5fa','#f472b6'][j%4]}" stroke="#065f46" stroke-width="3"/><text x="${x}" y="326" text-anchor="middle" ${FONT} font-size="17" fill="#064e3b">${v.aa[j]}</text>`; }
   if(st.c<5) h+=`<g transform="translate(${30+st.c*108+18},200)"><path d="M18 30 v40 M0 30 h36" stroke="#16a34a" stroke-width="5"/><text x="18" y="22" text-anchor="middle" ${FONT} font-size="13" fill="#166534">тРНҚ</text></g>`; }
  k.$('#pg').innerHTML=h; S3({i:st.i,c:st.c,aa:v.aa}); };
 const step=()=>{ k.stepTo(body,st.done?3:st.i<R.length?0:st.c<5?1:2);
  if(st.i>=R.length&&st.c<5){ const right=v.aa[st.c]; const opts=[right,...POOL.filter(x=>x!==right).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5); k.$('#paa').innerHTML=opts.map(o=>`<button class="xb" data-aa="${o}">${o}</button>`).join(''); } else if(st.c>=5) k.$('#paa').innerHTML='';
  if(st.c>=5&&!k.$('#pq').innerHTML) k.$('#pq').innerHTML=[[4,1],[5,0],[15,0],[3,0]].sort(()=>Math.random()-.5).map(([n,o])=>`<button class="xb" data-pq="${n}" data-ok="${o}">${n}</button>`).join('');
  k.tip(st.done?'':st.i<R.length?`ДНҚ: <b>${D[st.i]}</b> → иРНҚ: ?`:st.c<5?`Кодон: <b>${R.slice(st.c*3,st.c*3+3).join('')}</b> → аминқышқылы?`:'Сұраққа жауап бер 👉'); };
 const nuc=n=>{ if(st.i>=R.length) return; st.dirty=1; if(n===R[st.i]){ st.i++; res('pres','',st.i<R.length?`Дұрыс: ${D[st.i-1]} → ${n}`:'Транскрипция аяқталды! иРНҚ ядродан цитоплазмаға, рибосомаға шығады.'); } else res('pres','bad',`Қате: ${D[st.i]}-ға комплементар — ${R[st.i]}. Ережені еске түсір.`); draw(); step(); };
 const aa=a=>{ if(st.i<R.length||st.c>=5) return; if(a===v.aa[st.c]){ st.c++; res('pres','',a==='СТОП'?'Стоп-кодон: трансляция тоқтады, полипептид рибосомадан босады.':`тРНҚ ${a} аминқышқылын әкелді, пептидтік байланыс түзілді.`); } else res('pres','bad','Қате. Код кестесін қара.'); draw(); step(); };
 const final=b=>{ if(b.dataset.ok==='1'){ st.done=1; b.classList.add('on'); res('pres','ok','Дұрыс! 5 кодонның соңғысы — стоп-кодон, ол аминқышқылын кодтамайды.'); k.$('#pcon').innerHTML=k.concl(`Ақуыз синтезі екі кезеңнен тұрады: <b>транскрипция</b> (ядрода ДНҚ бойынша иРНҚ түзіледі) және <b>трансляция</b> (рибосомада иРНҚ кодондары бойынша аминқышқылдары тізбектеледі). Алынған пептид: <b>${v.aa.slice(0,4).join(' – ')}</b>.`); step(); } else res('pres','bad','Қате. Стоп-кодон аминқышқылын кодтай ма?'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(!b) return; if(b.dataset.n) nuc(b.dataset.n); if(b.dataset.aa) aa(b.dataset.aa); if(b.dataset.pq) final(b); });
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 3.2 Өттің майға әсері ===================== */
X.bile=function(body,auto){
 const svg=`<svg viewBox="0 0 600 440"><g id="bg"></g></svg>`;
 const W=setup(body,'bile',scene(svg)+K().sheet('Өттің майға әсері (эмульсиялану)',
  'Өттің майды ұсақ тамшыларға бөлетінін (эмульсиялайтынын) және бұның ас қорыту мен сіңірудегі маңызын дәлелдеу.',
  ['🧪 Екі пробирка','💧 Су','🫒 Өсімдік майы','🟢 Өт','⏱ Секундомер'],
  [`Екі пробиркаға да <b>су мен май</b> құй.<div class="brow">${btn('b0','💧🫒 Су мен май құю')}</div>`,
   `<b>2-пробиркаға өт</b> қос (1-пробирка — бақылау).<div class="brow">${btn('b1','🟢 Өт қосу')}</div>`,
   `Екі пробирканы да <b>сілку</b>.<div class="brow">${btn('b2','🫨 Сілку')}</div>`,
   `<b>5 минут күтіп</b>, бақыла.<div class="brow">${btn('b3','⏱ 5 минут күту')}</div>`,
   `<b>Сұрақ:</b> май неге 2-пробиркада қабат болып бөлінбеді?<div class="brow" id="bq">${[['Өт майды ұсақ тамшыларға бөлді (эмульсиялады)',1],['Өт майды суға айналдырды',0],['Өт майды глюкозаға ыдыратты',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div>`],
  `<div class="res" id="bres">Пробиркаларға су мен май құюдан баста.</div>${tbl('btab',['Пробирка','Сілкігеннен кейін','5 минуттан кейін'],[['1 — су + май','<span id="b1a">?</span>','<span id="b1b">?</span>'],['2 — су + май + өт','<span id="b2a">?</span>','<span id="b2b">?</span>']])}<div id="bcon"></div>`),
  async w=>{ for(let i=0;i<4;i++){ act(i); await w(i===2?2000:i===3?2600:1100); } ans(k.$('#bq [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.s=0; st.shake=0; const D3=use3d('bile'); if(D3) LAB3D.onPick=id=>{ if(!isAuto()) act(id); };
 const tube=(x,n,bile)=>{ const s=st.s; let h=`<g transform="translate(${x},70) rotate(${st.shake?Math.sin(Date.now()/40)*8:0} 50 150)"><rect x="20" y="0" width="60" height="280" rx="30" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/>`;
  if(s>=1){ const mixed=s>=3, emul=bile&&s>=3, sep=!bile&&s>=4;
   if(!mixed||sep){ h+=`<rect x="24" y="190" width="52" height="86" rx="24" fill="#bae6fd"/><rect x="24" y="150" width="52" height="42" fill="#fde047"/>`; }
   else if(emul){ h+=`<rect x="24" y="150" width="52" height="126" rx="24" fill="#fef9c3"/>${Array.from({length:40},()=>`<circle cx="${rnd(30,70)}" cy="${rnd(160,268)}" r="${rnd(1.5,3)}" fill="#facc15"/>`).join('')}`; }
   else { h+=`<rect x="24" y="150" width="52" height="126" rx="24" fill="#bae6fd"/>${Array.from({length:14},()=>`<circle cx="${rnd(32,68)}" cy="${rnd(160,268)}" r="${rnd(5,9)}" fill="#fde047"/>`).join('')}`; }
   if(bile&&s>=2) h+=`<rect x="24" y="${mixed?140:140}" width="52" height="10" fill="#4d7c0f" opacity="${mixed?0:.8}"/>`; }
  return h+`</g><text x="${x+50}" y="380" text-anchor="middle" ${FONT} font-size="16" fill="#334155">${n}</text>`; };
 const draw=()=>{ k.$('#bg').innerHTML=tube(130,'1 — бақылау',false)+tube(360,'2 — өт қосылған',true)+(st.s>=4?`<text x="300" y="40" text-anchor="middle" ${FONT} font-size="18" fill="#7c3aed">5 минуттан кейін</text>`:''); S3({s:st.shake?3:st.s}); };
 const step=()=>{ k.stepTo(body,st.done?5:st.s); ['b0','b1','b2','b3'].forEach((id,i)=>{ const b=k.$('#'+id); b.disabled=i!==st.s; b.classList.toggle('on',i<st.s); }); k.tip(st.done?'':['Су мен май құй','2-пробиркаға өт қос','Пробиркаларды сілкі','5 минут күт','Сұраққа жауап бер 👉'][st.s]); };
 const act=i=>{ if(i!==st.s) return; st.dirty=1;
  if(i===2){ st.shake=1; const t0=Date.now(); const loop=()=>{ draw(); if(Date.now()-t0<1500) requestAnimationFrame(loop); else { st.shake=0; st.s=3; draw(); step(); k.$('#b1a').textContent='Май тамшыларға бөлінді (ірі)'; k.$('#b2a').textContent='Біртекті сүттей ақшыл'; res('bres','','Екеуі де бұлыңғыр болды. Енді 5 минут күтіп көрейік.'); } }; loop(); return; }
  if(i===3){ st.s=4; k.$('#b1b').textContent='Май қайта жоғары қабат болды'; k.$('#b2b').textContent='Эмульсия сақталды'; res('bres','','1-пробиркада май қайта бөлініп шықты, 2-пробиркада ұсақ тамшылар (эмульсия) сақталды.'); draw(); step(); return; }
  st.s++; res('bres','',i===0?'Май судан жеңіл — жоғарыда қабат түзді.':'Өт қосылды. 1-пробирка — бақылау.'); draw(); step(); };
 const ans=b=>{ if(st.s<4||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('bres','ok','Дұрыс!'); k.$('#bcon').innerHTML=k.concl('<b>Өт</b> майды ұсақ тамшыларға бөледі — <b>эмульсиялайды</b>. Тамшылардың жалпы беті ұлғайып, <b>липаза</b> ферменті майды глицерин мен май қышқылдарына тезірек ыдыратады. Бұл өнімдер аш ішек <b>бүрлерінің лимфа капиллярына</b> сіңеді. Өттің өзінде фермент жоқ.'); step(); } else res('bres','bad','Қате. Өтте фермент жоқ — ол майды тек ұсақтайды.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(!b) return; const i=['b0','b1','b2','b3'].indexOf(b.id); if(i>=0) act(i); if(b.dataset.q) ans(b); });
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 4.1 Адам мен бақа қаны ===================== */
X.smear=function(body,auto){
 const T3=[['rbc','Эритроцит'],['wbc','Лейкоцит'],['plt','Тромбоцит']];
 const svg=`<svg viewBox="0 0 600 440"><defs><radialGradient id="lens3" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff7f7"/><stop offset="1" stop-color="#fde2e2"/></radialGradient><clipPath id="eye3"><circle cx="300" cy="215" r="200"/></clipPath><radialGradient id="rbc"><stop offset="0" stop-color="#fca5a5"/><stop offset=".55" stop-color="#ef4444"/><stop offset="1" stop-color="#b91c1c"/></radialGradient></defs><g id="sg"></g></svg>`;
 const W=setup(body,'smear',scene(svg)+K().sheet('Адам мен бақа қанын микроскоппен салыстыру',
  'Қан жасушаларын (эритроцит, лейкоцит, тромбоцит) ажырату; адам мен бақа эритроциттерінің айырмашылығын анықтау.',
  ['🔬 Микроскоп','🩸 Адам қанының дайын препараты','🐸 Бақа қанының дайын препараты'],
  [`<b>Адам қанын</b> қарап, көрсетілген жасушаны бас.<div class="brow" id="stask"></div>`,
   `<b>Бақа қанына</b> ауыстыр.<div class="brow">${btn('sfrog','🐸 Бақа қаны')}${btn('shum','🧍 Адам қаны')}</div>`,
   `<b>Салыстыр:</b> қай эритроциттерде ядро бар?<div class="brow" id="sq">${[['Бақа эритроциттерінде',1],['Адам эритроциттерінде',0],['Екеуінде де жоқ',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div>`],
  `<div class="res" id="sres">Адам қанының препараты. Эритроцитті тап.</div>${tbl('stab',['Белгі','Адам','Бақа'],[['Эритроцит пішіні','<span id="s1">?</span>','<span id="s2">?</span>'],['Эритроцит ядросы','<span id="s3">?</span>','<span id="s4">?</span>'],['Өлшемі','<span id="s5">?</span>','<span id="s6">?</span>']])}<div id="scon"></div>`),
  async w=>{ for(const t of T3){ await w(900); find(t[0]); } await w(900); setView('frog'); await w(1600); ans(k.$('#sq [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.view='hum'; st.found={}; const D3=use3d('smear',true); if(D3){ k.$('#l3 .mview').classList.add('on'); LAB3D.onPick=id=>{ if(!isAuto()) setView(id); }; }
 const H=Array.from({length:46},()=>[rnd(110,490),rnd(30,400)]), Fr=Array.from({length:20},()=>[rnd(120,480),rnd(40,390),rnd(0,180)]);
 const draw=()=>{ let c='';
  if(st.view==='hum'){ H.forEach(([x,y])=>c+=`<g data-hit="rbc"><circle cx="${x}" cy="${y}" r="19" fill="url(#rbc)"/><circle cx="${x}" cy="${y}" r="7" fill="#fecaca" opacity=".8"/></g>`);
   c+=`<g data-hit="wbc"><circle cx="300" cy="200" r="30" fill="#e9d5ff" stroke="#a855f7" stroke-width="2"/><path d="M285 195 q8 -14 16 0 q8 14 16 0 q-6 18 -16 10 q-10 10 -16 -10" fill="#6d28d9"/></g>
    <g data-hit="wbc"><circle cx="190" cy="320" r="26" fill="#e9d5ff" stroke="#a855f7" stroke-width="2"/><circle cx="190" cy="320" r="17" fill="#7c3aed"/></g>`;
   [[250,120],[360,300],[420,150],[230,260],[330,370]].forEach(([x,y])=>c+=`<g data-hit="plt"><circle cx="${x}" cy="${y}" r="6" fill="#a855f7"/><circle cx="${x+6}" cy="${y+3}" r="4" fill="#c084fc"/></g>`); }
  else Fr.forEach(([x,y,a])=>c+=`<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="34" ry="21" fill="#f87171" stroke="#b91c1c"/><ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="#7f1d1d"/></g>`);
  k.$('#sg').innerHTML=`<circle cx="300" cy="215" r="206" fill="#0f172a"/><circle cx="300" cy="215" r="200" fill="url(#lens3)"/><g clip-path="url(#eye3)">${c}</g><text x="300" y="434" text-anchor="middle" ${FONT} font-size="16" fill="#9f1239">${st.view==='hum'?'🧍 Адам қаны':'🐸 Бақа қаны'} · x400</text>`; S3({view:st.view}); };
 const step=()=>{ const n=Object.keys(st.found).length; k.stepTo(body,st.done?3:n<3?0:!st.frog?1:2); const nx=T3.find(t=>!st.found[t[0]]);
  k.$('#stask').innerHTML=T3.map(t=>`<span class="tchip ${st.found[t[0]]?'ok':nx&&nx[0]===t[0]?'cur':''}">${t[1]}</span>`).join('');
  k.tip(st.done?'':nx?`Тап: <b>${nx[1]}</b>`:!st.frog?'Бақа қанына ауыстыр':'Салыстырып, жауап бер 👉'); };
 const find=t=>{ if(st.view!=='hum') return; const nx=T3.find(x=>!st.found[x[0]]); if(!nx) return; st.dirty=1;
  if(t!==nx[0]){ res('sres','bad',`Бұл — ${T3.find(x=>x[0]===t)[1]}. Қазір ${nx[1]} табу керек.`); return; }
  st.found[t]=1; res('sres','ok',{rbc:'Эритроцит — екі жағы ойыс дөңгелек жасуша, ядросы жоқ; гемоглобин арқылы O₂ тасиды.',wbc:'Лейкоцит — ірі, ядросы бар түссіз жасуша; ағзаны қорғайды (фагоцитоз, антидене).',plt:'Тромбоцит — ұсақ, ядросыз пластинка; қанның ұюына қатысады.'}[t]);
  if(t==='rbc'){ k.$('#s1').textContent='Дөңгелек, екі жағы ойыс'; k.$('#s3').textContent='Жоқ'; k.$('#s5').textContent='≈ 7–8 мкм'; } step(); };
 const setView=v=>{ st.view=v; k.$$('#sfrog,#shum').forEach(b=>b.classList.toggle('on',b.id===(v==='frog'?'sfrog':'shum'))); if(v==='frog'&&Object.keys(st.found).length>=3){ st.frog=1; k.$('#s2').textContent='Сопақша'; k.$('#s4').textContent='Бар'; k.$('#s6').textContent='≈ 20 мкм (ірі)'; res('sres','','Бақа эритроциттері ірі, сопақша және ядролы.'); } draw(); step(); };
 const ans=b=>{ if(!st.frog||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('sres','ok','Дұрыс!'); k.$('#scon').innerHTML=k.concl('Адам эритроциттері <b>ядросыз, ұсақ, екі жағы ойыс</b> — бұл пішін бетті ұлғайтып, көп гемоглобин сыйғызады; сондықтан бір эритроцит көп оттегін тасиды. Бақа эритроциттері ірі әрі ядролы, олардың оттегі тасымалдау тиімділігі төмен.'); step(); } else res('sres','bad','Қате. Препараттағы эритроциттердің ортасына мұқият қара.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const h=e.target.closest('[data-hit]'); if(h) find(h.dataset.hit); const b=e.target.closest('button'); if(!b) return; if(b.id==='sfrog') setView('frog'); if(b.id==='shum') setView('hum'); if(b.dataset.q) ans(b); });
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 5.1 Нефронда несеп түзілуі ===================== */
X.kidney=function(body,auto){
 const P=[['w','💧 Су',1,1],['g','🍬 Глюкоза',1,1],['s','🧂 Тұздар',1,1],['u','⚗️ Мочевина',1,0],['p','🥚 Ақуыз',0,0],['r','🔴 Эритроцит',0,0]]; // [key,name,filtered,reabsorbed]
 const svg=`<svg viewBox="0 0 600 440"><g id="kg"></g></svg>`;
 const W=setup(body,'kidney',scene(svg)+K().sheet('Нефронда несептің түзілуі (модель)',
  'Сүзілу мен кері сіңіру кезінде қандағы заттардың қайсысы несепке өтетінін анықтау.',
  ['🫘 Нефрон моделі','🩸 Қан құрамы','📊 Бақылау кестесі'],
  [`<b>Сүзілу:</b> шумақтан капсулаға (бірінші несепке) өтетін заттарды белгіле.<div class="brow" id="kf">${P.map(p=>`<button class="xb" data-f="${p[0]}">${p[1]}</button>`).join('')}</div><div class="brow">${btn('kfc','✔ Тексеру')}</div>`,
   `<b>Кері сіңіру:</b> ирек өзекшелерден қанға қайта сіңетін заттарды белгіле.<div class="brow" id="kr"></div><div class="brow">${btn('krc','✔ Тексеру')}</div>`,
   `<b>Есепте:</b> тәулігіне 180 л бірінші несептен 1,5 л соңғы несеп түзіледі. Судың қанша пайызы кері сіңді?<div class="brow" id="kq">${[['≈ 99%',1],['≈ 50%',0],['≈ 10%',0],['≈ 1%',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div>`],
  `<div class="res" id="kres">Қаннан бірінші несепке өтетін заттарды таңда.</div>${tbl('ktab',['Зат','Бірінші несепте','Соңғы несепте'],P.map(p=>[p[1],`<span id="k1${p[0]}">?</span>`,`<span id="k2${p[0]}">?</span>`]))}<div id="kcon"></div>`),
  async w=>{ for(const p of P){ if(p[2]){ tog('f',p[0]); await w(350); } } chkF(); await w(1800); for(const p of P){ if(p[2]&&p[3]){ tog('r',p[0]); await w(350); } } chkR(); await w(1800); ans(k.$('#kq [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.ph=0; st.f={}; st.r={}; st.anim=0; const D3=use3d('kidney');
 const draw=()=>{ const t=st.anim; let h=`<path d="M70 120 C 70 60, 170 60, 170 120 C 170 180, 70 180, 70 120" fill="#fecdd3" stroke="#be123c" stroke-width="5"/>
  <circle cx="120" cy="120" r="32" fill="#ef4444" opacity=".85"/><path d="M20 105 h60 M20 135 h60" stroke="#dc2626" stroke-width="10"/><text x="120" y="205" text-anchor="middle" ${FONT} font-size="14" fill="#9f1239">Капсула + шумақ</text>
  <path d="M170 120 C 260 120, 230 60, 300 70 S 380 150, 330 200 S 300 300, 380 330 S 500 300, 520 360 L 520 420" fill="none" stroke="#f59e0b" stroke-width="22" stroke-linecap="round" opacity=".55"/>
  <path d="M190 160 C 260 170, 250 100, 310 110 S 360 190, 300 240 S 290 320, 380 370" fill="none" stroke="#3b82f6" stroke-width="8" opacity=".6"/><text x="300" y="40" text-anchor="middle" ${FONT} font-size="14" fill="#92400e">Ирек өзекшелер</text>
  <text x="520" y="438" text-anchor="middle" ${FONT} font-size="14" fill="#92400e">Соңғы несеп ↓</text><text x="400" y="395" ${FONT} font-size="13" fill="#1d4ed8">қан капиллярлары</text>`;
  const em={w:'💧',g:'🍬',s:'🧂',u:'⚗️',p:'🥚',r:'🔴'};
  if(st.ph===0) P.forEach((p,i)=>h+=`<text x="${40+i*15}" y="${100+(i%2)*40}" font-size="18">${em[p[0]]}</text>`);
  if(st.ph>=1) P.filter(p=>p[2]).forEach((p,i)=>{ const u=Math.min(1,t+i*.05); h+=`<text x="${200+u*(st.ph>=2&&p[3]?120:300)}" y="${110+u*(st.ph>=2&&p[3]?120:240)+i*8}" font-size="18">${em[p[0]]}</text>`; });
  if(st.ph>=1) P.filter(p=>!p[2]).forEach((p,i)=>h+=`<text x="${30+i*22}" y="${148}" font-size="18">${em[p[0]]}</text>`);
  k.$('#kg').innerHTML=h; S3({ph:st.ph}); };
 const animate=()=>{ st.anim=0; const t0=performance.now(); const loop=n=>{ st.anim=Math.min(1,(n-t0)/1400); draw(); if(st.anim<1) requestAnimationFrame(loop); }; requestAnimationFrame(loop); };
 const step=()=>{ k.stepTo(body,st.done?3:st.ph); k.tip(st.done?'':['Бірінші несепке өтетін заттарды белгіле','Қанға қайта сіңетін заттарды белгіле','Есепті шығар 👉'][st.ph]||''); };
 const tog=(g,key)=>{ const o=g==='f'?st.f:st.r; o[key]=!o[key]; st.dirty=1; const b=k.$(`[data-${g}="${key}"]`); if(b) b.classList.toggle('on',!!o[key]); };
 const chkF=()=>{ const bad=P.filter(p=>!!st.f[p[0]]!==!!p[2]); if(bad.length){ res('kres','bad',`Тағы ойлан: ${bad.map(p=>p[1]).join(', ')}. Ірі молекулалар мен жасушалар сүзгіден өтпейді.`); return; }
  st.ph=1; P.forEach(p=>k.$('#k1'+p[0]).textContent=p[2]?'✓ бар':'✗ жоқ'); res('kres','ok','Дұрыс! Шумақ — сүзгі: су мен ұсақ молекулалар өтеді, ақуыз бен қан жасушалары қанда қалады.');
  k.$('#kr').innerHTML=P.filter(p=>p[2]).map(p=>`<button class="xb" data-r="${p[0]}">${p[1]}</button>`).join(''); animate(); step(); };
 const chkR=()=>{ if(st.ph!==1) return; const bad=P.filter(p=>p[2]&&!!st.r[p[0]]!==!!p[3]); if(bad.length){ res('kres','bad',`Тағы ойлан: ${bad.map(p=>p[1]).join(', ')}. Ағзаға керек заттар қайта сіңеді, ал улы қалдықтар шығарылады.`); return; }
  st.ph=2; P.forEach(p=>k.$('#k2'+p[0]).textContent=p[0]==='g'?'✗ жоқ (толық сіңеді)':p[0]==='w'?'✓ аз (≈1%)':p[0]==='s'?'✓ аз':p[0]==='u'?'✓ көп (шоғырланған)':'✗ жоқ'); res('kres','ok','Дұрыс! Глюкоза, судың көп бөлігі, керекті тұздар қанға қайтады; мочевина несеппен шығады.'); animate(); step(); };
 const ans=b=>{ if(st.ph<2||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('kres','ok','Дұрыс! (180 − 1,5) / 180 × 100% ≈ 99%'); k.$('#kcon').innerHTML=k.concl('Несеп нефронда екі кезеңде түзіледі: <b>сүзілу</b> (шумақтан капсулаға — тәулігіне 150–180 л бірінші несеп) және <b>кері сіңіру</b> (ирек өзекшелерден қанға — су, глюкоза, тұздар). Нәтижесінде ≈1,5 л <b>соңғы несеп</b> қалады. Соңғы несепте глюкоза немесе ақуыз болса — бұл аурудың белгісі.'); step(); } else res('kres','bad','Қате. Қанша литр су қайтып сіңгенін есепте.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(!b) return; if(b.dataset.f&&st.ph===0) tog('f',b.dataset.f); if(b.dataset.r&&st.ph===1) tog('r',b.dataset.r); if(b.id==='kfc'&&st.ph===0) chkF(); if(b.id==='krc') chkR(); if(b.dataset.q) ans(b); });
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 5.2 Терінің сезімталдығы ===================== */
X.skin=function(body,auto){
 const Z=[['fing','Саусақ ұшы',3,[118,286]],['palm','Алақан',10,[132,262]],['fore','Білек',35,[150,218]],['arm','Иық',42,[158,150]],['back','Арқа',48,[300,170]]];
 const svg=`<svg viewBox="0 0 600 440"><g id="kg2"></g></svg>`;
 const W=setup(body,'skin',scene(svg)+K().sheet('Терінің тактильді сезімталдығын анықтау (екі нүкте тесті)',
  'Терінің әр аймағындағы сезу рецепторларының тығыздығын салыстыру.',
  ['📐 Циркуль (екі ұшы)','📏 Сызғыш','👁 Көз байлағыш','📝 Кесте'],
  [`<b>Аймақты таңда</b> (сызбадан немесе батырмадан).<div class="brow">${Z.map(z=>`<button class="xb" data-z="${z[0]}">${z[1]}</button>`).join('')}</div>`,
   `<b>Циркуль ұштарының арақашықтығын</b> қойып, теріге тигіз. Екі нүкте сезілетін <b>ең кіші</b> қашықтықты тап.<input type="range" id="kd" min="1" max="60" value="20" aria-label="Қашықтық"><div class="brow"><span class="tchip cur" id="kdv">20 мм</span>${btn('ktouch','👉 Тигізу')}${btn('ksave','💾 Кестеге жазу')}</div>`,
   `<b>Кемінде 3 аймақты</b> өлшеп, кестені толтыр. Содан кейін сұраққа жауап бер:<div class="brow" id="kq2">${[['Саусақ ұшында',1],['Арқада',0],['Иықта',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div><i>Рецепторлар қай жерде ең тығыз?</i>`],
  `<div class="res" id="kres2">Аймақты таңда.</div>${tbl('ktab2',['Аймақ','Ең кіші қашықтық'],Z.map(z=>[z[1],`<span id="kz_${z[0]}">—</span>`]))}<div id="kcon2"></div>`),
  async w=>{ for(const z of Z.slice(0,4)){ pick(z[0]); await w(500); let lo=1,hi=60; while(hi-lo>1){ const m=Math.floor((lo+hi)/2); setD(m); await w(200); touch(); await w(450); if(st.last===2) hi=m; else lo=m; } setD(hi); touch(); await w(400); save(); await w(500); } ans(k.$('#kq2 [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.z=null; st.d=20; st.rec={}; st.last=0; const D3=use3d('skin'); if(D3) LAB3D.onPick=id=>{ if(!isAuto()) pick(id); };
 const draw=()=>{ let h=`<g fill="#fde68a" stroke="#d97706" stroke-width="3"><circle cx="300" cy="70" r="36"/><rect x="250" y="110" width="100" height="160" rx="30"/><path d="M250 125 L170 160 L140 230 L120 290 L135 296 L160 240 L190 180 L250 160z"/><path d="M350 125 L430 160 L460 230 L480 290 L465 296 L440 240 L410 180 L350 160z"/><rect x="258" y="265" width="38" height="150" rx="16"/><rect x="304" y="265" width="38" height="150" rx="16"/></g>`;
  Z.forEach(z=>{ const [x,y]=z[3]; const on=st.z===z[0]; h+=`<g data-hit="${z[0]}"><circle cx="${x}" cy="${y}" r="${on?15:11}" fill="${on?'#06b6d4':st.rec[z[0]]?'#10b981':'#f43f5e'}" stroke="#fff" stroke-width="3"/><text x="${x+(x>300?18:-18)}" y="${y+5}" text-anchor="${x>300?'start':'end'}" ${FONT} font-size="14" fill="#334155">${z[1]}</text></g>`; });
  if(st.z){ const px=st.d*2.2; h+=`<g transform="translate(470,40)"><rect x="-10" y="-10" width="140" height="130" rx="14" fill="#fff" stroke="#c7d2fe"/><path d="M60 0 L${60-px/2} 90 M60 0 L${60+px/2} 90" stroke="#475569" stroke-width="4"/><circle cx="60" cy="0" r="6" fill="#475569"/>
   <circle cx="${60-px/2}" cy="92" r="4" fill="#ef4444"/><circle cx="${60+px/2}" cy="92" r="4" fill="#ef4444"/><text x="60" y="112" text-anchor="middle" ${FONT} font-size="13" fill="#334155">${st.d} мм</text></g>`;
   if(st.last) h+=`<text x="530" y="200" text-anchor="middle" ${FONT} font-size="18" fill="${st.last===2?'#059669':'#e11d48'}">${st.last===2?'«Екі нүкте!»':'«Бір нүкте»'}</text>`; }
  k.$('#kg2').innerHTML=h; S3({z:st.z,d:st.d,rec:Object.assign({},st.rec),...(st.last?{}:{last:0})}); };
 const step=()=>{ const n=Object.keys(st.rec).length; k.stepTo(body,st.done?3:!st.z?0:n<3?1:2); k.tip(st.done?'':!st.z?'Дене аймағын таңда':n<3?'Қашықтықты өзгертіп, тигізіп көр':'Сұраққа жауап бер 👉'); };
 const pick=z=>{ st.z=z; st.last=0; k.$$('[data-z]').forEach(b=>b.classList.toggle('on',b.dataset.z===z)); res('kres2','',`Аймақ: ${Z.find(x=>x[0]===z)[1]}. Қашықтықты қойып, «Тигізу» бас.`); draw(); step(); };
 const setD=d=>{ st.d=d; k.$('#kd').value=d; k.$('#kdv').textContent=d+' мм'; st.last=0; draw(); };
 const touch=()=>{ if(!st.z) return; st.dirty=1; const th=Z.find(x=>x[0]===st.z)[2]; st.last=st.d>=th?2:1; S3({touch:1,last:st.last}); draw(); };
 const save=()=>{ if(!st.z) return; const th=Z.find(x=>x[0]===st.z)[2]; if(st.last!==2){ res('kres2','bad','Алдымен екі нүкте сезілетін қашықтықты тап.'); return; } if(st.d-th>4){ res('kres2','bad',`${st.d} мм-де екі нүкте сезіледі, бірақ бұл ең кіші қашықтық емес. Азайтып көр.`); return; }
  st.rec[st.z]=st.d; k.$('#kz_'+st.z).textContent=st.d+' мм'; res('kres2','ok',`Жазылды: ${Z.find(x=>x[0]===st.z)[1]} — ${st.d} мм.`); draw(); step(); };
 const ans=b=>{ if(Object.keys(st.rec).length<3||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('kres2','ok','Дұрыс!'); k.$('#kcon2').innerHTML=k.concl('Екі нүкте ажыратылатын қашықтық неғұрлым аз болса, сол аймақта <b>сезу рецепторлары</b> соғұрлым тығыз. Саусақ ұшы мен ерінде рецепторлар өте көп (2–3 мм), ал арқа мен иықта аз (40–50 мм). Сондықтан біз заттарды саусақпен сипап танимыз.'); step(); } else res('kres2','bad','Қате. Кестедегі ең кіші санға қара.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const h=e.target.closest('[data-hit]'); if(h) pick(h.dataset.hit); const b=e.target.closest('button'); if(!b) return; if(b.dataset.z) pick(b.dataset.z); if(b.id==='ktouch') touch(); if(b.id==='ksave') save(); if(b.dataset.q) ans(b); });
 k.$('#kd').oninput=e=>{ if(!isAuto()) setD(+e.target.value); };
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 6.1 Сүйектің химиялық құрамы ===================== */
X.bone=function(body,auto){
 const S=[['nat','Табиғи сүйек'],['acid','HCl-дегі сүйек'],['burn','Күйдірілген сүйек']];
 const OUT={nat:{bend:'Иілмейді, берік',hit:'Сынбайды'},acid:{bend:'Оңай иіледі, түйінге байланады',hit:'Сынбайды, серпімді'},burn:{bend:'Иілмейді',hit:'Ұнтақталып үгіледі'}};
 const svg=`<svg viewBox="0 0 600 440"><g id="og"></g></svg>`;
 const W=setup(body,'bone',scene(svg)+K().sheet('Сүйектің химиялық құрамын зерттеу',
  'Сүйектің қаттылығы мен серпімділігі қандай заттарға байланысты екенін анықтау.',
  ['🦴 Үш бірдей сүйек','🧪 10% тұз қышқылы (HCl)','🔥 Спирт шамы','🥢 Пинцет'],
  [`<b>1-сүйекті</b> тұз қышқылына 3 тәулікке сал.<div class="brow">${btn('o0','🧪 HCl-ге салу')}</div>`,
   `<b>2-сүйекті</b> отқа ұстап күйдір.<div class="brow">${btn('o1','🔥 Күйдіру')}</div>`,
   `<b>Әр сүйекті тексер:</b> иіп көр және ұрып көр.<div class="grid8 g3">${S.map(s=>`<button class="xb" data-t="bend:${s[0]}">🤲 ${s[1]}: иу</button><button class="xb" data-t="hit:${s[0]}">🔨 ${s[1]}: ұру</button>`).join('')}</div>`,
   `<b>Сұрақ:</b> HCl-дегі сүйектен қандай заттар жойылды?<div class="brow" id="oq">${[['Минерал тұздар (кальций)',1],['Органикалық зат (оссеин)',0],['Су',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div>`],
  `<div class="res" id="ores">1-сүйекті тұз қышқылына салудан баста.</div>${tbl('otab',['Сүйек','Иу','Ұру'],S.map(s=>[s[1],`<span id="ob_${s[0]}">?</span>`,`<span id="oh_${s[0]}">?</span>`]))}<div id="ocon"></div>`),
  async w=>{ act(0); await w(2400); act(1); await w(2400); for(const s of S){ test('bend',s[0]); await w(900); test('hit',s[0]); await w(900); } await w(400); ans(k.$('#oq [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.s=0; st.t={}; st.fx=null; const D3=use3d('bone'); if(D3) LAB3D.onPick=id=>{ if(isAuto()) return; if(id==='o0') act(0); else if(id==='o1') act(1); else { const [m,b]=id.split(':'); test(m,b); } };
 const boneP=(x,y,col,bend,broken)=>broken?`<g>${[0,1,2,3,4,5,6,7,8].map(i=>`<circle cx="${x+rnd(-40,40)}" cy="${y+40+rnd(-6,10)}" r="${rnd(3,8)}" fill="${col}"/>`).join('')}</g>`:
  `<path d="M${x-50} ${y} Q ${x} ${y+bend} ${x+50} ${y}" stroke="#a8a29e" stroke-width="21" stroke-linecap="round" fill="none"/>${[[-54,-6],[-54,8],[54,-6],[54,8]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="13.5" fill="#a8a29e"/>`).join('')}<path d="M${x-50} ${y} Q ${x} ${y+bend} ${x+50} ${y}" stroke="${col}" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="${x-54}" cy="${y-6}" r="11" fill="${col}"/><circle cx="${x-54}" cy="${y+8}" r="11" fill="${col}"/><circle cx="${x+54}" cy="${y-6}" r="11" fill="${col}"/><circle cx="${x+54}" cy="${y+8}" r="11" fill="${col}"/>`;
 const draw=()=>{ const s=st.s, fx=st.fx; let h='';
  h+=`<g transform="translate(70,60)"><rect x="0" y="40" width="140" height="150" rx="12" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>${s>=1?'<rect x="4" y="80" width="132" height="106" rx="8" fill="#bae6fd"/>':''}${s>=1?Array.from({length:8},()=>`<circle cx="${rnd(20,120)}" cy="${rnd(90,180)}" r="3" fill="#fff"/>`).join(''):''}<text x="70" y="220" text-anchor="middle" ${FONT} font-size="14" fill="#334155">HCl ерітіндісі</text></g>`;
  h+=`<g transform="translate(420,80)"><path d="M30 160 h80 l-10 -40 h-60z" fill="#94a3b8"/><path d="M70 120 q-24 -40 0 -80 q24 40 0 80" fill="${s>=2?'#94a3b8':'#f97316'}" opacity="${s>=2?.3:.9}"/><text x="70" y="200" text-anchor="middle" ${FONT} font-size="14" fill="#334155">Спирт шамы</text></g>`;
  const cols={nat:'#f5efe0',acid:'#fde7c8',burn:'#9ca3af'};
  S.forEach((b,i)=>{ const x=150+i*150, y=330; const tb=fx&&fx.k===b[0]; const bend=tb&&fx.m==='bend'&&b[0]==='acid'?60:0; const broken=(tb&&fx.m==='hit'&&b[0]==='burn')||(st.t['hit:burn']&&b[0]==='burn');
   const avail=b[0]==='nat'||(b[0]==='acid'&&s>=1)||(b[0]==='burn'&&s>=2);
   h+=`<g opacity="${avail?1:.25}">${boneP(x,y,cols[b[0]],bend,broken)}<text x="${x}" y="${y+60}" text-anchor="middle" ${FONT} font-size="13" fill="#334155">${b[1]}</text></g>`; });
  k.$('#og').innerHTML=h; S3({s:st.s}); };
 const done3=()=>S.every(s=>st.t['bend:'+s[0]]&&st.t['hit:'+s[0]]);
 const step=()=>{ k.stepTo(body,st.done?4:st.s<2?st.s:!done3()?2:3); ['o0','o1'].forEach((id,i)=>{ const b=k.$('#'+id); b.disabled=i!==st.s; b.classList.toggle('on',i<st.s); }); k.tip(st.done?'':st.s===0?'Сүйекті HCl-ге сал':st.s===1?'Келесі сүйекті күйдір':!done3()?'Әр сүйекті иіп, ұрып көр':'Сұраққа жауап бер 👉'); };
 const act=i=>{ if(i!==st.s) return; st.dirty=1; st.s++; res('ores','',i===0?'3 тәулік өтті ⏳ Қышқыл сүйектегі кальций тұздарын ерітті.':'Сүйек күйдірілді 🔥 Органикалық зат (оссеин) жанып кетті.'); draw(); step(); };
 const test=(m,b)=>{ if((b==='acid'&&st.s<1)||(b==='burn'&&st.s<2)){ k.tip('Бұл сүйек әлі дайын емес'); return; } st.t[m+':'+b]=1; st.dirty=1; st.fx={m,k:b}; S3({fx:{m,k:b}}); k.$(`#${m==='bend'?'ob':'oh'}_${b}`).textContent=OUT[b][m]; const bb=k.$(`[data-t="${m}:${b}"]`); if(bb) bb.classList.add('on'); draw(); setTimeout(()=>{ st.fx=null; draw(); },800); step(); };
 const ans=b=>{ if(!done3()||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('ores','ok','Дұрыс!'); k.$('#ocon').innerHTML=k.concl('Сүйек <b>органикалық</b> (оссеин ≈ 1/3) және <b>бейорганикалық</b> (кальций тұздары ≈ 2/3) заттардан тұрады. Минерал тұздар сүйекке <b>қаттылық</b>, органикалық зат — <b>серпімділік</b> береді. Екеуі бірге сүйекті әрі берік, әрі серпімді етеді. Балаларда органикалық зат көп (сүйек иілгіш), қарттарда минерал көп (сүйек сынғыш).'); step(); } else res('ores','bad','Қате. HCl-дегі сүйек қатты ма, әлде иілгіш пе?'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(!b) return; if(b.id==='o0') act(0); if(b.id==='o1') act(1); if(b.dataset.t){ const [m,s]=b.dataset.t.split(':'); test(m,s); } if(b.dataset.q) ans(b); });
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 6.2 Бұлшық еттің шаршауы ===================== */
X.fatigue=function(body,auto){
 const svg=`<svg viewBox="0 0 600 440"><g id="fg"></g></svg>`;
 const W=setup(body,'fatigue',scene(svg)+K().sheet('Бұлшық еттің шаршауы және демалыстың әсері',
  'Статикалық емес (динамикалық) жұмыс кезінде бұлшық еттің шаршауын бақылау; белсенді және енжар демалысты салыстыру (И. М. Сеченов тәжірибесі).',
  ['🏋️ Гантель (3 кг)','⏱ Секундомер','📊 Кесте'],
  [`<b>1-раунд (10 с):</b> «Көтеру» батырмасын (немесе бос орын пернесін) мүмкіндігінше жиі бас.<div class="brow">${btn('fs1','▶ 1-раундты бастау')}${btn('flift','💪 Көтеру','disabled')}</div>`,
   `<b>Демалыс (10 с):</b> түрін таңда — енжар (тыныш отыру) немесе белсенді (екінші қолмен жұмыс).<div class="brow">${btn('fpas','🪑 Енжар демалыс')}${btn('fact','🔄 Белсенді демалыс')}</div>`,
   `<b>2-раунд (10 с):</b> қайтадан мүмкіндігінше көп көтер.<div class="brow">${btn('fs2','▶ 2-раундты бастау')}</div>`,
   `<b>Сұрақ:</b> қай демалыстан кейін жұмыс қабілеті жақсырақ қалпына келеді?<div class="brow" id="fq">${[['Белсенді демалыстан кейін',1],['Енжар демалыстан кейін',0],['Айырмашылық жоқ',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div>`],
  `<div class="res" id="fres">1-раундты баста.</div><div class="fbar"><span>Күш (энергия)</span><i id="fen"></i></div>${tbl('ftab',['Раунд','Толық көтеру','Жартылай'],[['1-раунд','<span id="f1a">—</span>','<span id="f1b">—</span>'],['2-раунд','<span id="f2a">—</span>','<span id="f2b">—</span>']])}<div id="fcon"></div>`),
  async w=>{ start(1); for(let i=0;i<55;i++){ await w(180); lift(); } while(st.run) await w(200); await w(500); rest('act'); while(st.resting) await w(200); start(2); for(let i=0;i<55;i++){ await w(180); lift(); } while(st.run) await w(200); await w(600); ans(k.$('#fq [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.E=100; st.ph=0; st.r=0; st.full=[0,0]; st.part=[0,0]; st.h=0; st.run=0; const D3=use3d('fatigue');
 const draw=()=>{ const a=-st.h*1.6; k.$('#fg').innerHTML=`<g transform="translate(230,80)"><rect x="0" y="0" width="70" height="200" rx="30" fill="#fcd34d" stroke="#b45309" stroke-width="3"/>
  <g transform="rotate(${a} 35 190)"><rect x="25" y="180" width="170" height="40" rx="20" fill="#fbbf24" stroke="#b45309" stroke-width="3"/><g transform="translate(200,200)"><rect x="-8" y="-30" width="16" height="60" fill="#334155"/><rect x="-30" y="-40" width="18" height="80" rx="4" fill="#475569"/><rect x="12" y="-40" width="18" height="80" rx="4" fill="#475569"/></g></g>
  <ellipse cx="35" cy="${110-st.h*.2}" rx="${26+st.h*.12}" ry="${55-st.h*.1}" fill="#ef4444" opacity=".8"/><text x="35" y="-14" text-anchor="middle" ${FONT} font-size="14" fill="#9f1239">бицепс</text></g>
  ${st.run?`<text x="480" y="80" text-anchor="middle" ${FONT} font-size="44" fill="#4f46e5">${Math.ceil(st.left)}</text><text x="480" y="110" text-anchor="middle" ${FONT} font-size="14" fill="#4f46e5">секунд</text>`:''}
  ${st.resting?`<text x="480" y="90" text-anchor="middle" ${FONT} font-size="20" fill="#059669">${st.rest==='act'?'🔄 Белсенді':'🪑 Енжар'} демалыс… ${Math.ceil(st.left)}</text>`:''}
  <text x="120" y="420" ${FONT} font-size="16" fill="#334155">Толық көтерулер: ${st.r?st.full[st.r-1]:0}</text>`; S3({h:st.h,E:st.E,left:st.left||10,run:st.run,res:st.resting,rest:st.rest}); k.$('#fen').style.width=st.E+'%'; k.$('#fen').style.background=st.E>50?'#10b981':st.E>25?'#f59e0b':'#ef4444'; };
 const step=()=>{ k.stepTo(body,st.done?4:st.ph); k.$('#fs1').disabled=st.ph!==0||st.run; k.$('#fs2').disabled=st.ph!==2||st.run; k.$('#flift').disabled=!st.run; ['fpas','fact'].forEach(id=>k.$('#'+id).disabled=st.ph!==1||st.resting);
  k.tip(st.run?'💪 Тез-тез «Көтеру»!':st.done?'':['1-раундты баста','Демалыс түрін таңда','2-раундты баста','Сұраққа жауап бер 👉'][st.ph]); };
 const timer=(sec,tick,end)=>{ const t0=performance.now(); let last=t0; const loop=n=>{ if(k.state()!==st) return; const dt=Math.min(.25,(n-last)/1000); last=n; st.left=sec-(n-t0)/1000; tick&&tick(dt); if(st.left<=0){ end(); return; } draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); };
 const start=r=>{ if(st.run) return; st.dirty=1; st.r=r; st.run=1; res('fres','',`${r}-раунд жүріп жатыр!`); step();
  timer(10,dt=>{ st.h=Math.max(0,st.h-dt*180); st.E=Math.min(100,st.E+dt*.5); },()=>{ st.run=0; st.h=0; k.$(`#f${r}a`).textContent=st.full[r-1]; k.$(`#f${r}b`).textContent=st.part[r-1];
   st.ph=r===1?1:3; res('fres','',r===1?`Раунд аяқталды: ${st.full[0]} толық көтеру. Күш азайды — бұлшық ет шаршады.`:`2-раунд: ${st.full[1]} толық көтеру (1-раундта ${st.full[0]}).`); draw(); step(); }); };
 const lift=()=>{ if(!st.run) return; const i=st.r-1; if(st.E>=28){ st.full[i]++; st.h=40; st.E=Math.max(0,st.E-4.2); } else { st.part[i]++; st.h=14; st.E=Math.max(0,st.E-1.5); } draw(); };
 const rest=t=>{ if(st.ph!==1||st.resting) return; st.rest=t; st.resting=1; k.$('#'+(t==='act'?'fact':'fpas')).classList.add('on'); step();
  timer(10,dt=>{ st.E=Math.min(100,st.E+dt*(t==='act'?4.5:2.5)); },()=>{ st.resting=0; st.ph=2; res('fres','',`Демалыс аяқталды. Күш ${Math.round(st.E)}%-ға дейін қалпына келді.`); draw(); step(); }); };
 const ans=b=>{ if(st.ph<3||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('fres','ok','Дұрыс!'); k.$('#fcon').innerHTML=k.concl(`Ұзақ жұмыста бұлшық етте <b>сүт қышқылы</b> жиналып, энергия (АТФ, гликоген) азаяды — <b>шаршау</b> пайда болады. И. М. Сеченов <b>белсенді демалыстың</b> (басқа бұлшық еттердің жұмысы) енжар демалыстан тиімдірек екенін дәлелдеді: қан айналымы күшейіп, қалдықтар тез шығарылады. Сенің нәтижең: ${st.full[0]} → ${st.full[1]} (${st.rest==='act'?'белсенді':'енжар'} демалыс).`); step(); } else res('fres','bad','Қате. И. М. Сеченов тәжірибесін еске түсір.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(!b) return; if(b.id==='fs1') start(1); if(b.id==='fs2') start(2); if(b.id==='flift') lift(); if(b.id==='fpas') rest('pas'); if(b.id==='fact') rest('act'); if(b.dataset.q) ans(b); });
 const key=e=>{ if(k.state()!==st){ removeEventListener('keydown',key); return; } if(e.code==='Space'&&st.run&&!isAuto()){ e.preventDefault(); lift(); } }; addEventListener('keydown',key);
 draw(); step(); if(auto) W.A.start(); };

/* ===================== 6.3 Буындардың қозғалыс көлемі ===================== */
X.joint=function(body,auto){
 const J=[['elb','Шынтақ буыны',145,'Блок тәрізді'],['knee','Тізе буыны',135,'Блок тәрізді (айдаршықты)'],['sh','Иық буыны',180,'Шар тәрізді'],['wr','Білезік буыны',80,'Эллипс тәрізді']];
 const TYPES=['Шар тәрізді','Блок тәрізді','Эллипс тәрізді'];
 const svg=`<svg viewBox="0 0 600 440"><g id="jg"></g></svg>`;
 const W=setup(body,'joint',scene(svg)+K().sheet('Буындардың қозғалыс көлемін өлшеу (гониометрия)',
  'Әр буынның қозғалыс көлемін өлшеп, оны буынның пішінімен (түрімен) байланыстыру.',
  ['📐 Гониометр (бұрыш өлшегіш)','📝 Кесте'],
  [`<b>Буынды таңда.</b><div class="brow">${J.map(j=>`<button class="xb" data-j="${j[0]}">${j[1]}</button>`).join('')}</div>`,
   `<b>Бүк:</b> сырғытпамен буынды барынша бүгіп, гониометрмен өлше, кестеге жаз.<input type="range" id="ja" min="0" max="180" value="0" aria-label="Бұрыш"><div class="brow"><span class="tchip cur" id="jav">0°</span>${btn('jsave','💾 Кестеге жазу')}</div>`,
   `<b>Буын түрін анықта:</b><div class="brow" id="jt">${TYPES.map(t=>`<button class="xb" data-ty="${t}">${t}</button>`).join('')}</div>`,
   `Барлық 4 буынды өлшеп болған соң, сұраққа жауап бер: қай буынның қозғалыс көлемі ең үлкен және неге?<div class="brow" id="jq">${[['Иық — шар тәрізді, көп осьті',1],['Тізе — ең үлкен буын',0],['Білезік — ең кішкентай',0]].sort(()=>Math.random()-.5).map(([t,o])=>`<button class="xb" data-q="${o}">${t}</button>`).join('')}</div>`],
  `<div class="res" id="jres">Буынды таңда.</div>${tbl('jtab',['Буын','Қозғалыс көлемі','Түрі'],J.map(j=>[j[1],`<span id="jm_${j[0]}">—</span>`,`<span id="jy_${j[0]}">—</span>`]))}<div id="jcon"></div>`),
  async w=>{ for(const j of J){ pick(j[0]); await w(500); for(let a=0;a<=j[2];a+=8){ setA(a); await w(40); } setA(j[2]); await w(400); save(); await w(500); type(j[3].split(' (')[0]); await w(700); } ans(k.$('#jq [data-q="1"]')); });
 const {k,st,isAuto,res}=W; st.j=null; st.a=0; st.m={}; st.y={}; const D3=use3d('joint');
 const draw=()=>{ const j=J.find(x=>x[0]===st.j); let h='';
  if(!j) h=`<text x="300" y="220" text-anchor="middle" ${FONT} font-size="22" fill="#6366f1">Буынды таңда 👉</text>`;
  else { const lim=j[2], over=st.a>lim, a=Math.min(st.a,lim); const cx=260, cy=240, L=150;
   const up=st.j==='sh'?`<rect x="${cx-20}" y="${cy-20}" width="60" height="180" rx="24" fill="#fcd34d" stroke="#b45309" stroke-width="3"/>`:`<rect x="${cx-180}" y="${cy-20}" width="180" height="40" rx="20" fill="#fcd34d" stroke="#b45309" stroke-width="3"/>`;
   const base=st.j==='sh'?90:0; const ang=st.j==='sh'?(90+a):a;
   h+=up+`<g transform="rotate(${-ang} ${cx} ${cy})"><rect x="${cx}" y="${cy-18}" width="${L}" height="36" rx="18" fill="#fbbf24" stroke="#b45309" stroke-width="3"/></g><circle cx="${cx}" cy="${cy}" r="24" fill="#e0f2fe" stroke="#0284c7" stroke-width="4"/>`;
   const r=95, x0=cx+r*Math.cos(base*Math.PI/180*(st.j==='sh'?-1:0)), y0=cy;
   const ex=cx+r*Math.cos(-ang*Math.PI/180), ey=cy+r*Math.sin(-ang*Math.PI/180), sx=cx+r*Math.cos(-(st.j==='sh'?90:0)*Math.PI/180)*(st.j==='sh'?1:1), sy=cy+r*Math.sin(-(st.j==='sh'?90:0)*Math.PI/180);
   h+=`<path d="M${sx} ${sy} A ${r} ${r} 0 ${a>180?1:0} 0 ${ex} ${ey}" fill="none" stroke="${over?'#ef4444':'#7c3aed'}" stroke-width="5" stroke-dasharray="6 5"/><text x="${cx+40}" y="${cy-110}" ${FONT} font-size="30" fill="${over?'#ef4444':'#4c1d95'}">${a}°</text>`;
   if(over) h+=`<text x="300" y="420" text-anchor="middle" ${FONT} font-size="18" fill="#ef4444">⛔ Бұдан әрі бүгілмейді — байламдар мен сүйектер шектейді</text>`;
   h+=`<text x="300" y="40" text-anchor="middle" ${FONT} font-size="20" fill="#334155">${j[1]}</text>`; }
  k.$('#jg').innerHTML=h; if(j) S3({j:st.j,jn:j[1],a:st.a,lim:j[2]}); };
 const step=()=>{ const n=Object.keys(st.y).length; const cur=st.j&&!st.m[st.j]?1:st.j&&!st.y[st.j]?2:n<4?0:3; k.stepTo(body,st.done?4:cur); k.tip(st.done?'':['Келесі буынды таңда','Барынша бүгіп, кестеге жаз','Буын түрін таңда','Сұраққа жауап бер 👉'][cur]); };
 const pick=j=>{ st.j=j; st.a=0; k.$('#ja').value=0; k.$('#jav').textContent='0°'; k.$$('[data-j]').forEach(b=>b.classList.toggle('on',b.dataset.j===j)); res('jres','',J.find(x=>x[0]===j)[1]+' таңдалды. Сырғытпаны жылжыт.'); draw(); step(); };
 const setA=a=>{ st.a=a; k.$('#ja').value=a; const lim=st.j?J.find(x=>x[0]===st.j)[2]:180; k.$('#jav').textContent=Math.min(a,lim)+'°'; draw(); };
 const save=()=>{ if(!st.j) return; const lim=J.find(x=>x[0]===st.j)[2]; const a=Math.min(st.a,lim); if(lim-a>10){ res('jres','bad','Буын әлі барынша бүгілген жоқ. Сырғытпаны әрі қарай жылжыт.'); return; } st.dirty=1; st.m[st.j]=lim; k.$('#jm_'+st.j).textContent=lim+'°'; res('jres','ok',`Жазылды: ${lim}°. Енді буынның түрін анықта.`); step(); };
 const type=t=>{ if(!st.j||!st.m[st.j]) { k.tip('Алдымен өлше'); return; } const j=J.find(x=>x[0]===st.j); if(j[3].startsWith(t)){ st.y[st.j]=1; k.$('#jy_'+st.j).textContent=j[3]; res('jres','ok',{elb:'Шынтақ — блок тәрізді: бір осьті, тек бүгу мен жазу.',knee:'Тізе — блок тәрізді (айдаршықты): негізінен бүгу-жазу; менискілер мен айқас байламдары бар.',sh:'Иық — шар тәрізді: үш осьті, барлық бағытта қозғалады, ең үлкен көлем.',wr:'Білезік — эллипс тәрізді: екі осьті (бүгу-жазу, бүйірге әкету).'}[st.j]); } else res('jres','bad','Қате. Буынның қанша осьпен қозғалатынын ойла.'); step(); };
 const ans=b=>{ if(Object.keys(st.y).length<4||!b) return; if(b.dataset.q==='1'){ st.done=1; b.classList.add('on'); res('jres','ok','Дұрыс!'); k.$('#jcon').innerHTML=k.concl('Буынның қозғалыс көлемі оның <b>буын беттерінің пішініне</b> байланысты: <b>шар тәрізді</b> (иық, жамбас-сан) — үш осьті, ең қозғалмалы; <b>эллипс тәрізді</b> (білезік) — екі осьті; <b>блок тәрізді</b> (шынтақ, саусақ, тізе) — бір осьті. Қозғалысты байламдар, буын қапшығы және бұлшық еттер шектейді.'); step(); } else res('jres','bad','Қате. Кестедегі ең үлкен бұрышқа және буын түріне қара.'); };
 W.root.addEventListener('click',e=>{ if(isAuto()) return; const b=e.target.closest('button'); if(!b) return; if(b.dataset.j) pick(b.dataset.j); if(b.id==='jsave') save(); if(b.dataset.ty) type(b.dataset.ty); if(b.dataset.q) ans(b); });
 k.$('#ja').oninput=e=>{ if(!isAuto()) setA(+e.target.value); };
 draw(); step(); if(auto) W.A.start(); };
})();
