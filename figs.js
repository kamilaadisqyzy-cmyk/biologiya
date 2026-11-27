/* Hand-drawn SVG illustrations, "Think!" and "Remember" boxes, section intros */
(function(){
const T=(x,y,s,o)=>`<text x="${x}" y="${y}" font-family="Noto Sans,sans-serif" font-size="${(o&&o.fs)||13}" font-weight="${(o&&o.fw)||700}" fill="${(o&&o.c)||'#14203d'}" text-anchor="${(o&&o.a)||'middle'}" stroke="${(o&&o.c)==='#fff'?'none':'#fff'}" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
const L=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#14203d" stroke-width="1.2" stroke-dasharray="3 2"/>`;
const svg=(body,h)=>`<svg viewBox="0 0 400 ${h||230}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
const rbc=(x,y,r,c)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.92}" fill="${c||'#e8283c'}"/><ellipse cx="${x}" cy="${y}" rx="${r*.45}" ry="${r*.4}" fill="#b5172a" opacity=".55"/>`;

window.PHOTOS=['1.1','1.2','2.1','2.2','3.1','3.2','4.1','4.2','4.3','5.1','5.2','6.1','6.2','6.3'];
window.FIGS={
'1.1':{cap:'Жануар жасушасының құрылысы',svg:svg(`
 <ellipse cx="200" cy="118" rx="160" ry="98" fill="#dff3ff" stroke="#3fb6ff" stroke-width="5"/>
 <circle cx="175" cy="112" r="40" fill="#b89cff" stroke="#7a4dff" stroke-width="3"/><circle cx="184" cy="104" r="13" fill="#5b2bc4"/>
 <g fill="#ff9a4a" stroke="#e0701e" stroke-width="2"><ellipse cx="290" cy="80" rx="26" ry="12" transform="rotate(-20 290 80)"/><ellipse cx="95" cy="160" rx="24" ry="11" transform="rotate(15 95 160)"/><ellipse cx="250" cy="175" rx="22" ry="10"/></g>
 <g stroke="#e0701e" stroke-width="1.5" fill="none"><path d="M272 84q6-10 12 0t12 0"/><path d="M80 162q6-9 12 0t12 0"/></g>
 <g fill="none" stroke="#4f8cff" stroke-width="4" stroke-linecap="round"><path d="M110 70q20-14 40 0t40 0"/><path d="M105 88q18-12 36 0"/></g>
 <g fill="#3550c8"><circle cx="118" cy="66" r="3"/><circle cx="138" cy="62" r="3"/><circle cx="158" cy="72" r="3"/><circle cx="230" cy="140" r="3"/><circle cx="214" cy="160" r="3"/><circle cx="300" cy="135" r="3"/></g>
 <g fill="none" stroke="#f0b400" stroke-width="5" stroke-linecap="round"><path d="M250 120q25-14 50 0"/><path d="M254 132q21-12 42 0"/><path d="M258 144q17-10 34 0"/></g>
 <circle cx="120" cy="130" r="10" fill="#46e08a" stroke="#22a55e" stroke-width="2"/>
 ${T(175,117,'Ядро',{c:'#fff',fs:12})}${T(290,40,'Митохондрия')}${L(290,44,290,68)}${T(330,190,'Гольджи кешені')}${L(305,182,282,148)}
 ${T(110,32,'ЭПТ')}${L(112,36,125,62)}${T(55,118,'Лизосома',{a:'middle'})}${L(78,121,110,129)}${T(352,118,'Мембрана',{a:'middle'})}${L(352,124,358,122)}${T(240,212,'Рибосомалар (нүктелер)',{fs:12,fw:500})}
`)},
'1.2':{cap:'Митоз фазалары',svg:svg(`
 ${[0,1,2,3].map(i=>{const x=52+i*99;const c=['#ffe5ef','#e6f5ff','#fff4d6','#e8fbe9'][i];return `<rect x="${x-46}" y="30" width="92" height="140" rx="16" fill="${c}"/>`;}).join('')}
 <circle cx="52" cy="100" r="36" fill="none" stroke="#a77bff" stroke-width="2.5" stroke-dasharray="5 4"/>
 <g stroke-width="7" stroke-linecap="round"><path d="M38 86l10 22M48 86l-10 22" stroke="#ff5d8f"/><path d="M58 96l12 14M70 96l-12 14" stroke="#4fd1ff"/></g>
 <g stroke="#9fe3ff" stroke-width="1.2"><path d="M110 100L151 70M110 100L151 130M110 100L151 100M192 100L151 70M192 100L151 130M192 100L151 100"/></g>
 <g stroke-width="7" stroke-linecap="round"><path d="M145 62l12 16M157 62l-12 16" stroke="#ff5d8f"/><path d="M145 92l12 16M157 92l-12 16" stroke="#4fd1ff"/><path d="M145 122l12 16M157 122l-12 16" stroke="#ffd24a"/></g>
 <g stroke-width="7" stroke-linecap="round"><path d="M222 70l12 10M222 100l12 0M222 130l12-10" stroke="#ff5d8f"/><path d="M278 70l-12 10M278 100l-12 0M278 130l-12-10" stroke="#4fd1ff"/></g>
 <path d="M310 100a40 46 0 1 0 0.1 0" fill="none"/><ellipse cx="327" cy="70" rx="34" ry="28" fill="#fff" stroke="#3fb6ff" stroke-width="3"/><ellipse cx="327" cy="132" rx="34" ry="28" fill="#fff" stroke="#3fb6ff" stroke-width="3"/>
 <circle cx="327" cy="70" r="15" fill="#c6b3ff"/><circle cx="327" cy="132" r="15" fill="#c6b3ff"/>
 ${['Профаза','Метафаза','Анафаза','Телофаза'].map((n,i)=>T(52+i*99,194,n)).join('')}
 ${T(200,220,'2n → 2n : хромосома саны сақталады',{fs:12,fw:500,c:'#55627e'})}
`)},
'2.1':{cap:'ДНҚ қос спиралі және комплементар жұптар',svg:svg(`
 ${Array.from({length:13},(_, i)=>{const x=30+i*26;const a=i*.62;const y1=115+55*Math.sin(a),y2=115-55*Math.sin(a);const c=['#ff5a6e','#4fc3ff','#7ce38b','#ffd34d'][i%4];const c2={'#ff5a6e':'#4fc3ff','#4fc3ff':'#ff5a6e','#7ce38b':'#ffd34d','#ffd34d':'#7ce38b'}[c];const m=(y1+y2)/2;return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${m}" stroke="${c}" stroke-width="8"/><line x1="${x}" y1="${m}" x2="${x}" y2="${y2}" stroke="${c2}" stroke-width="8"/>`;}).join('')}
 <path d="${Array.from({length:61},(_, i)=>{const x=30+i*5.2;return (i?'L':'M')+x.toFixed(1)+' '+(115+55*Math.sin(i*.124)).toFixed(1);}).join('')}" fill="none" stroke="#5b8cff" stroke-width="7" stroke-linecap="round"/>
 <path d="${Array.from({length:61},(_, i)=>{const x=30+i*5.2;return (i?'L':'M')+x.toFixed(1)+' '+(115-55*Math.sin(i*.124)).toFixed(1);}).join('')}" fill="none" stroke="#a77bff" stroke-width="7" stroke-linecap="round"/>
 <rect x="18" y="186" width="364" height="34" rx="10" fill="#f4f1ff"/>
 <rect x="30" y="196" width="14" height="14" rx="3" fill="#ff5a6e"/>${T(70,208,'А = Т',{fs:13})}<rect x="96" y="196" width="14" height="14" rx="3" fill="#4fc3ff"/>
 <rect x="150" y="196" width="14" height="14" rx="3" fill="#7ce38b"/>${T(190,208,'Г ≡ Ц',{fs:13})}<rect x="216" y="196" width="14" height="14" rx="3" fill="#ffd34d"/>
 ${T(310,208,'қант-фосфат қаңқасы',{fs:11,fw:500})}
`)},
'2.2':{cap:'Ақуыз биосинтезі: ДНҚ → иРНҚ → ақуыз',svg:svg(`
 <rect x="10" y="40" width="110" height="120" rx="18" fill="#efe9ff"/>${T(65,30,'Ядро',{c:'#7a4dff'})}
 <path d="M25 80h80M25 100h80" stroke="#5b8cff" stroke-width="6"/>${[0,1,2,3,4,5].map(i=>`<line x1="${32+i*14}" y1="80" x2="${32+i*14}" y2="100" stroke="#ffd34d" stroke-width="4"/>`).join('')}
 ${T(65,130,'ДНҚ',{fs:14})}
 <path d="M125 100h48" stroke="#14203d" stroke-width="2.5" marker-end="url(#ar)"/>${T(150,90,'транскрипция',{fs:10,fw:600})}
 <path d="M180 110h120" stroke="#ff9bd2" stroke-width="7" stroke-linecap="round"/>${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${184+i*14}" y="113" width="9" height="12" rx="2" fill="${['#ff5a6e','#ff9bd2','#7ce38b','#ffd34d'][i%4]}"/>`).join('')}
 ${T(240,150,'иРНҚ',{fs:14})}
 <ellipse cx="250" cy="96" rx="34" ry="22" fill="#6ec3ff" opacity=".85"/><ellipse cx="250" cy="122" rx="26" ry="11" fill="#4d7bff" opacity=".7"/>${T(250,100,'рибосома',{fs:10,c:'#fff'})}
 <path d="M300 110h28" stroke="#14203d" stroke-width="2.5" marker-end="url(#ar)"/>${T(312,98,'трансляция',{fs:10,fw:600})}
 ${[0,1,2,3,4,5].map(i=>`<circle cx="${345+(i%2)*14}" cy="${70+i*16}" r="8" fill="${['#ffd34d','#7cf29a','#ff7aa8','#8fd3ff'][i%4]}"/>`).join('')}${T(355,185,'ақуыз',{fs:14})}
 <defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#14203d"/></marker></defs>
`)},
'3.1':{cap:'Ас қорыту жүйесінің мүшелері',svg:svg(`
 <path d="M200 8c30 0 46 22 46 46 0 14-8 22-8 30h52c26 0 40 18 40 40v100H70V124c0-22 14-40 40-40h52c0-8-8-16-8-30 0-24 16-46 46-46z" fill="#fde9dc"/>
 <path d="M200 50v70" stroke="#ff9aa8" stroke-width="9" stroke-linecap="round"/>
 <path d="M205 118c40-14 60 6 50 28-8 18-36 20-52 12" fill="#ff8fa3" stroke="#e0607a" stroke-width="2"/>
 <path d="M130 112c30-10 64-6 74 6-4 18-40 26-74 18z" fill="#b5453a"/><circle cx="182" cy="140" r="7" fill="#5fd28d"/>
 <path d="M220 160c20-2 34 2 40 6" stroke="#ffd27a" stroke-width="9" stroke-linecap="round"/>
 <path d="M150 168h100v14H150zM150 182h100" fill="none"/>
 <path d="M160 176q20 10 40 0t40 0M160 190q20 10 40 0t40 0M160 204q20 10 40 0t40 0" fill="none" stroke="#ff9fb0" stroke-width="7" stroke-linecap="round"/>
 <path d="M140 222V160h120v62" fill="none" stroke="#d99a6c" stroke-width="12" stroke-linecap="round"/>
 ${T(270,40,'Өңеш')}${L(250,44,204,70)}${T(330,124,'Асқазан')}${L(300,128,258,134)}${T(70,100,'Бауыр')}${L(92,104,140,118)}${T(70,150,'Өт қабы',{fs:12})}${L(98,148,175,141)}
 ${T(330,166,'Ұйқы безі',{fs:12})}${L(298,166,262,166)}${T(330,196,'Аш ішек',{fs:12})}${L(306,194,242,196)}${T(56,214,'Тоқ ішек',{fs:12})}${L(84,212,134,212)}
`)},
'3.2':{cap:'Аш ішек бүрлері: сіңіру беті',svg:svg(`
 <rect x="10" y="170" width="380" height="50" rx="10" fill="#ff8fa3"/>
 ${[0,1,2,3,4,5].map(i=>{const x=45+i*62;return `<path d="M${x-20} 172V80a20 20 0 0 1 40 0v92" fill="#ffc2cf" stroke="#ff7a96" stroke-width="2.5"/><path d="M${x-10} 168V90q10-14 20 0v78" fill="none" stroke="#ff3045" stroke-width="2.5"/><path d="M${x} 168V86" stroke="#ffe066" stroke-width="5" stroke-linecap="round"/>`;}).join('')}
 ${[[40,30,'#5cff8a'],[90,46,'#4fb8ff'],[150,24,'#ffd84a'],[210,40,'#5cff8a'],[260,22,'#4fb8ff'],[330,40,'#ffd84a']].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${p[2]}" stroke="#14203d" stroke-width="1"/>`).join('')}
 <rect x="230" y="186" width="150" height="26" rx="8" fill="#fff"/><circle cx="244" cy="199" r="5" fill="#5cff8a"/>${T(262,203,'глюкоза',{fs:10,a:'start'})}<circle cx="314" cy="199" r="5" fill="#4fb8ff"/>${T(322,203,'амин қ.',{fs:10,a:'start'})}
 ${T(90,200,'қан капилляры',{fs:11,c:'#fff'})}${T(90,214,'сары — лимфа тамыры',{fs:11,c:'#fff'})}
`)},
'4.1':{cap:'Қанның құрамы: плазма және пішінді элементтер',svg:svg(`
 <rect x="40" y="20" width="70" height="190" rx="12" fill="#fff" stroke="#c9d6ea" stroke-width="4"/>
 <rect x="46" y="26" width="58" height="100" rx="8" fill="#ffe28a"/><rect x="46" y="126" width="58" height="6" fill="#fff"/><rect x="46" y="132" width="58" height="72" rx="8" fill="#d61f3c"/>
 ${T(160,74,'Плазма ≈55%',{a:'start'})}${T(160,92,'су, ақуыз, тұздар',{a:'start',fs:11,fw:500})}${L(108,76,155,72)}
 ${T(160,166,'Пішінді элементтер ≈45%',{a:'start'})}${L(108,168,155,163)}
 ${rbc(190,206,16)}${T(225,210,'эритроцит',{a:'start',fs:11,fw:500})}
 <circle cx="305" cy="120" r="20" fill="#efe9ff" stroke="#8a6bff" stroke-width="2"/><path d="M296 114q8-8 16 0t-4 12q-8 4-12-12" fill="#8a6bff"/>${T(340,124,'лейкоцит',{a:'start',fs:11,fw:500})}
 <g fill="#ffd36b"><ellipse cx="300" cy="40" rx="8" ry="4"/><ellipse cx="318" cy="48" rx="7" ry="3.5"/><ellipse cx="306" cy="56" rx="6" ry="3"/></g>${T(332,52,'тромбоцит',{a:'start',fs:11,fw:500})}
`)},
'4.2':{cap:'АВ0 жүйесі бойынша қан топтары',svg:svg(`
 ${[['I (0)',[],'α, β'],['II (A)',['A'],'β'],['III (B)',['B'],'α'],['IV (AB)',['A','B'],'—']].map((g,i)=>{const x=55+i*97;let ag='';for(let k=0;k<8;k++){const a=k/8*6.283;const px=x+38*Math.cos(a),py=95+38*Math.sin(a);const tp=g[1].length===2?(k%2?'B':'A'):g[1][0];if(tp==='A')ag+=`<path d="M${px} ${py-7}l6 11h-12z" fill="#3d8bff"/>`;else if(tp==='B')ag+=`<rect x="${px-5}" y="${py-5}" width="10" height="10" fill="#ff9b3d"/>`;}
  return `${rbc(x,95,32)}${ag}${T(x,160,g[0],{fs:14})}${T(x,180,'плазмада: '+g[2],{fs:11,fw:500,c:'#55627e'})}`;}).join('')}
 <rect x="40" y="196" width="320" height="26" rx="8" fill="#f4f7ff"/><path d="M60 214l6-11 6 11z" fill="#3d8bff"/>${T(80,214,'А антигені',{a:'start',fs:11})}<rect x="190" y="203" width="11" height="11" fill="#ff9b3d"/>${T(208,214,'В антигені',{a:'start',fs:11})}
`)},
'4.3':{cap:'Тыныс алу мүшелері және көкет',svg:svg(`
 <rect x="190" y="10" width="20" height="70" rx="8" fill="#9fe3ff"/>${[0,1,2,3,4].map(i=>`<rect x="188" y="${16+i*12}" width="24" height="4" rx="2" fill="#fff"/>`).join('')}
 <path d="M200 80l-40 30M200 80l40 30" stroke="#7cc6ff" stroke-width="10" stroke-linecap="round"/>
 <path d="M150 90c-50 0-80 50-80 90 0 14 10 20 24 18l66-8z" fill="#ff9fc0" stroke="#e86a96" stroke-width="2.5"/>
 <path d="M250 90c50 0 80 50 80 90 0 14-10 20-24 18l-66-8z" fill="#ff9fc0" stroke="#e86a96" stroke-width="2.5"/>
 <g stroke="#e86a96" stroke-width="2" fill="none"><path d="M160 110l-30 30M160 110l-10 50M240 110l30 30M240 110l10 50"/></g>
 <path d="M60 212q140-46 280 0" fill="none" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round"/>
 <path d="M200 226v-20" stroke="#14203d" stroke-width="2.5" marker-end="url(#ar2)"/><defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#14203d"/></marker></defs>
 <circle cx="352" cy="58" r="10" fill="#ffc2d6" stroke="#e86a96"/><circle cx="368" cy="66" r="10" fill="#ffc2d6" stroke="#e86a96"/><circle cx="356" cy="76" r="10" fill="#ffc2d6" stroke="#e86a96"/>
 ${T(260,30,'Кеңірдек',{a:'start'})}${T(40,120,'Оң өкпе',{a:'start'})}${T(336,128,'Сол өкпе',{a:'start',fs:12})}${T(362,40,'Альвеола',{fs:11})}${T(70,232,'Көкет',{a:'start'})}${T(260,232,'дем алғанда төмен түседі',{fs:11,fw:500})}
`,240)},
'5.1':{cap:'Бүйрек кесіндісі',svg:svg(`
 <path d="M200 20c70 0 110 50 110 96s-40 96-110 96c-50 0-60-40-40-70 10-14 10-38 0-52-20-30-10-70 40-70z" fill="#c4473f"/>
 <path d="M200 44c54 0 84 38 84 72s-30 72-84 72c-30 0-36-24-24-42 10-16 10-44 0-60-12-18-8-42 24-42z" fill="#e88a7e"/>
 ${[[245,60,-30],[270,100,-8],[270,140,10],[245,175,32]].map(p=>`<path d="M${p[0]} ${p[1]}l-14 22 32 6z" transform="rotate(${p[2]} ${p[0]} ${p[1]})" fill="#7a1f2a"/>`).join('')}
 <path d="M160 100c20-6 36 2 46 16-10 14-26 22-46 16" fill="#ffe39a"/>
 <path d="M160 118c-30 0-40 30-46 100" fill="none" stroke="#ffd166" stroke-width="10" stroke-linecap="round"/>
 ${T(340,40,'Қыртысты қабат',{fs:12})}${L(320,46,292,70)}${T(350,130,'Милы қабат',{fs:12})}${L(322,128,282,120)}${T(70,80,'Бүйрек түбегі',{fs:12})}${L(100,86,168,110)}${T(60,200,'Несепағар',{fs:12})}${L(88,196,116,196)}
`)},
'5.2':{cap:'Тері құрылысы',svg:svg(`
 <rect x="20" y="40" width="360" height="22" fill="#f1c19a"/><rect x="20" y="58" width="360" height="5" fill="#7a4a2c"/>
 <rect x="20" y="63" width="360" height="92" fill="#f7b3b3"/><rect x="20" y="155" width="360" height="60" fill="#ffe08a"/>
 ${[50,90,130,170,210,250,290,330,365].map((x,i)=>`<circle cx="${x}" cy="${185+(i%2)*10}" r="15" fill="#ffd34d" stroke="#f0b400"/>`).join('')}
 <path d="M110 140L132 10" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/><ellipse cx="110" cy="142" rx="10" ry="12" fill="#c0705a"/>
 <circle cx="134" cy="100" r="9" fill="#fff0a0" stroke="#e0c040"/><circle cx="142" cy="110" r="7" fill="#fff0a0" stroke="#e0c040"/>
 <path d="M260 150c-16-4-16-14 0-16s16-12 0-14" fill="none" stroke="#4fb8ff" stroke-width="4"/><path d="M262 120V40" stroke="#4fb8ff" stroke-width="3"/><circle cx="262" cy="34" r="5" fill="#bfefff"/>
 <path d="M20 128q40-12 80 0t80 0 80 0 80 0 40 0" fill="none" stroke="#ff3045" stroke-width="4"/>
 ${T(390,55,'Эпидермис',{a:'end',fs:11})}${T(390,100,'Дерма',{a:'end',fs:11})}${T(390,206,'Май шелі',{a:'end',fs:11})}${T(60,26,'Шаш',{fs:12})}${L(72,28,122,40)}${T(180,26,'Май безі',{fs:12})}${L(176,30,142,96)}${T(300,26,'Тер безі',{fs:12})}${L(290,30,266,40)}
`,225)},
'6.1':{cap:'Адам қаңқасы және омыртқа жотасының бөлімдері',svg:svg(`
 ${Array.from({length:22},(_, i)=>{const y=14+i*9.4;const x=200+18*Math.sin((y-20)/200*Math.PI*2);const c=i<4?'#9fd8ff':i<11?'#ffcf8a':i<16?'#b8f0b0':i<19?'#ffb3c7':'#d9c6ff';return `<rect x="${x-18}" y="${y}" width="36" height="7.5" rx="3.5" fill="${c}" stroke="#a39376" stroke-width="1"/>`;}).join('')}
 ${T(40,40,'Мойын — 7',{a:'start'})}${T(40,96,'Кеуде — 12',{a:'start'})}${T(40,152,'Бел — 5',{a:'start'})}${T(40,184,'Сегізкөз — 5',{a:'start'})}${T(40,214,'Құйымшақ — 4–5',{a:'start'})}
 ${T(300,60,'4 иілім',{a:'start',fs:14})}${T(300,80,'соққыны',{a:'start',fs:12,fw:500})}${T(300,96,'жұмсартады',{a:'start',fs:12,fw:500})}
`)},
'6.2':{cap:'Бұлшық еттің құрылымдық деңгейлері',svg:svg(`
 <path d="M20 115c40-60 120-60 160 0-40 60-120 60-160 0z" fill="#e04a5a"/><path d="M0 115h22M178 115h22" stroke="#efe6cf" stroke-width="10" stroke-linecap="round"/>
 <circle cx="250" cy="70" r="30" fill="#f7b0b8" stroke="#e04a5a" stroke-width="3"/>${[[240,62],[258,60],[250,78],[236,80],[264,78]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#e04a5a"/>`).join('')}
 <rect x="300" y="60" width="80" height="22" rx="11" fill="#ff9aa8"/>${[0,1,2,3,4,5,6].map(i=>`<rect x="${306+i*11}" y="60" width="5" height="22" fill="#a8263c"/>`).join('')}
 <rect x="230" y="150" width="150" height="10" rx="5" fill="#ff9bd2"/><rect x="230" y="166" width="150" height="10" rx="5" fill="#ff9bd2"/>${[0,1,2,3,4,5,6,7,8,9].map(i=>`<rect x="${236+i*14}" y="150" width="5" height="26" fill="#7a4dff" opacity=".7"/>`).join('')}
 ${T(100,190,'Бұлшық ет')}${T(250,122,'Шоқтар',{fs:12})}${T(340,104,'Талшық',{fs:12})}${T(305,200,'Миофибриллалар (актин, миозин)',{fs:11})}
 <path d="M180 108l40-30M280 70h18M340 84l-20 62" stroke="#14203d" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>
`)},
'6.3':{cap:'Буынның құрылысы',svg:svg(`
 <rect x="170" y="0" width="60" height="80" fill="#efe6cf" stroke="#c8b98e" stroke-width="2"/><ellipse cx="200" cy="92" rx="50" ry="34" fill="#efe6cf" stroke="#c8b98e" stroke-width="2"/>
 <path d="M152 100a50 34 0 0 0 96 0" fill="none" stroke="#7fd0ff" stroke-width="7"/>
 <path d="M142 128q58 26 116 0" fill="#9fdcff" opacity=".6"/>
 <path d="M140 134q60 30 120 0v14q-60 26-120 0z" fill="#efe6cf" stroke="#c8b98e" stroke-width="2"/><path d="M146 136q54 24 108 0" fill="none" stroke="#7fd0ff" stroke-width="6"/>
 <rect x="172" y="152" width="56" height="78" fill="#efe6cf" stroke="#c8b98e" stroke-width="2"/>
 <path d="M140 60q-30 60 0 120M260 60q30 60 0 120" fill="none" stroke="#5fa8ff" stroke-width="5" stroke-dasharray="1 0" opacity=".55"/>
 <path d="M150 58l-8 120M250 58l8 120" stroke="#e8dcc0" stroke-width="7" stroke-linecap="round"/>
 ${T(300,40,'Буын басы',{a:'start'})}${L(296,36,244,80)}${T(300,92,'Буын шеміршегі',{a:'start',fs:12})}${L(296,90,248,104)}${T(300,124,'Синовиальды',{a:'start',fs:12})}${T(300,139,'сұйықтық',{a:'start',fs:12})}${L(296,128,240,132)}
 ${T(14,96,'Буын қапшығы',{a:'start',fs:12})}${L(100,100,128,110)}${T(14,160,'Байлам',{a:'start',fs:12})}${L(62,156,140,150)}${T(300,190,'Буын ойығы',{a:'start'})}${L(296,186,250,150)}
`)}
};

window.EXTRA={
'1.1':{think:'Неге бұлшық ет жасушаларында митохондрия басқа жасушаларға қарағанда көп болады?',mem:['Жасуша — тірінің ең кіші бірлігі.','Ядро — «басқару орталығы», митохондрия — «энергия станциясы».','Өсімдік жасушасында жасуша қабырғасы мен хлоропласт бар.']},
'1.2':{think:'Терің кесіліп қалса, жара митоздың арқасында қалай бітеді?',mem:['Митоз нәтижесінде 2 бірдей жасуша түзіледі.','Фазалар реті: профаза → метафаза → анафаза → телофаза.','Хромосома саны өзгермейді (46 → 46).']},
'2.1':{think:'Егер ДНҚ-ның бір тізбегі А-Т-Г болса, екінші тізбегі қандай болады?',mem:['А тек Т-мен, Г тек Ц-мен жұптасады.','РНҚ-да тиминнің орнына урацил болады.','Чаргафф ережесі: А = Т, Г = Ц.']},
'2.2':{think:'Неге ақуыз синтезі ядрода емес, цитоплазмада жүреді?',mem:['Транскрипция — ядрода, трансляция — рибосомада.','Бір кодон = 3 нуклеотид = 1 амин қышқылы.','тРНҚ амин қышқылын «таксидей» жеткізеді.']},
'3.1':{think:'Нанды ұзақ шайнасаң, неге тәтті дәм сезіледі?',mem:['Крахмал ыдырауы ауызда басталады (амилаза).','Асқазанда ақуыздар ыдырайды (пепсин, тұз қышқылы).','Өт майды ұсақ тамшыларға бөледі.']},
'3.2':{think:'Бүрлер болмаса, аш ішек неге әлдеқайда ұзын болуы керек еді?',mem:['Бүрлер сіңіру бетін жүздеген есе арттырады.','Глюкоза мен амин қышқылдары — қанға сіңеді.','Майдың ыдырау өнімдері — лимфаға өтеді.']},
'4.1':{think:'Таулы жерде тұратын адамдардың қанында эритроцит неге көбірек болады?',mem:['Қан = плазма (55%) + пішінді элементтер (45%).','Эритроцит — оттек, лейкоцит — қорғаныс, тромбоцит — қан ұюы.','Гемоглобин қанға қызыл түс береді.']},
'4.2':{think:'Неге қан құяр алдында донор мен науқастың қан тобы міндетті түрде тексеріледі?',mem:['Топты эритроциттегі А, В антигендері анықтайды.','Аттас антиген + антидене = агглютинация.','Rh+ — D антигені бар, Rh− — жоқ.']},
'4.3':{think:'Жүгіргеннен кейін неге жиі әрі терең дем аламыз?',mem:['Ауаның жолы: мұрын → көмей → кеңірдек → бронх → альвеола.','Дем алғанда көкет жиырылып, төмен түседі.','Газ алмасу альвеолада диффузия арқылы жүреді.']},
'5.1':{think:'Ыстық күні неге несеп аз әрі қою болады?',mem:['Нефрон — бүйректің жұмыс бірлігі.','Бірінші несеп 150–180 л, соңғы несеп ≈1,5 л.','Несептің жолы: бүйрек → несепағар → қуық → өзек.']},
'5.2':{think:'Неге суықта тері бозарып, ал ыстықта қызарады?',mem:['Тері 3 қабат: эпидермис, дерма, май шелі.','Тер безі денені салқындатады.','Меланин теріні УК сәулесінен қорғайды.']},
'6.1':{think:'Неге балалардың сүйектері сынғаннан гөрі майысқақ келеді?',mem:['Қаңқада ≈206 сүйек бар.','Омыртқа: 7 + 12 + 5 + 5 + 4–5.','Органикалық зат — серпімділік, минерал — қаттылық.']},
'6.2':{think:'Қолды бүккенде қай бұлшық ет жиырылып, қайсысы босаңсиды?',mem:['Бұлшық ет → шоқ → талшық → миофибрилла.','Актин мен миозин жиырылуды қамтамасыз етеді.','Бұлшық ет сүйекке сіңір арқылы бекиді.']},
'6.3':{think:'Есікке ұқсас буын қайсы, ал шар тәрізді буын қайсы? Өз денеңнен мысал тап.',mem:['Буын: басы + ойығы + шеміршек + қапшық + сұйықтық.','Синовиальды сұйықтық — «табиғи май».','Шыққан буынды өзің салма — дәрігерге бар!']}
};

window.SECINTRO={
1:{icon:'cell',intro:'Барлық тірі ағза жасушалардан тұрады. Бұл бөлімде жасушаның ішіне «саяхат» жасап, оның қалай бөлінетінін көресің.',goals:['Жасуша органоидтарын және олардың қызметін ата','Митоз фазаларын ретімен сипатта','3D модельден органоидтарды тап']},
2:{icon:'dna',intro:'Тұқым қуалау ақпараты ДНҚ молекуласында жазылған. Сол ақпараттан ақуыз қалай «құрастырылатынын» білесің.',goals:['ДНҚ мен РНҚ-ны салыстыр','Комплементарлық қағидасын қолдан','Транскрипция мен трансляцияны түсіндір']},
3:{icon:'digest',intro:'Біз жеген тағам денеге қалай айналады? Ас қорыту жолымен бірге «жүріп» шық.',goals:['Ас қорыту мүшелерін ретімен ата','Ферменттердің қызметін түсіндір','Аш ішекте сіңірудің маңызын біл']},
4:{icon:'blood',intro:'Қан — денедегі «көлік жүйесі», ал өкпе — оттек «зауыты». Қан топтары мен тыныс алудың құпиясын ашасың.',goals:['Қан құрамы мен қызметін сипатта','Қан тобы мен резус-факторды анықта','Тыныс алу механизмін түсіндір']},
5:{icon:'kidney',intro:'Денені «тазалайтын» мүшелер — бүйрек пен тері. Олар қалай жұмыс істейтінін көресің.',goals:['Бүйрек құрылысын сипатта','Несептің түзілу кезеңдерін ата','Терінің қабаттары мен қызметін біл']},
6:{icon:'bone',intro:'Сүйектер мен бұлшық еттер — дененің «қаңқасы мен моторы». Олардың бірлесіп қалай жұмыс істейтінін зертте.',goals:['Қаңқа бөлімдерін ата','Бұлшық ет құрылысын сипатта','Буын түрлерін ажырат']}
};
})();
