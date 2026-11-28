(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const B=window.BOOK, FIGS=window.FIGS||{}, EXTRA=window.EXTRA||{}, PHOTOS=window.PHOTOS||[];
const SECC={1:['#8b5cf6','#d18bff'],2:['#2f6bff','#4fc3ff'],3:['#ff8a00','#ffc93c'],4:['#ef4444','#ff8a9a'],5:['#e8a200','#ffd84a'],6:['#16b85a','#9ee53c']};
const TOP=[]; B.sections.forEach(s=>s.topics.forEach(t=>{ t.sec=s; TOP.push(t); }));
const LAST=TOP.length+1, TOTAL_PAGES=(LAST+1)*2;
const LET='ABCDEF';
let progress={tasks:{},tests:{}}; try{ const p=JSON.parse(localStorage.getItem('bioar-v3')||'null'); if(p&&p.tasks) progress=p; }catch(e){}
const saveProg=()=>{ try{ localStorage.setItem('bioar-v3',JSON.stringify(progress)); }catch(e){} };
const BT=window.BT||{openTeacher(){},send(){},genQuiz(){},openLab(){},setCurrent(){}};
const rnd=(a,b)=>a+Math.random()*(b-a);
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };

/* =================== 3D helpers =================== */
const T=window.THREE;
const lin=c=>{ const col=new T.Color(c); return col.convertSRGBToLinear(); };
function M(color,o={}){ const p=Object.assign({roughness:.55,metalness:0},o); p.color=lin(color); if(typeof p.emissive==='string') p.emissive=lin(p.emissive); return new T.MeshStandardMaterial(p); }
function mesh(g,m,cast=true){ const o=new T.Mesh(g,m); o.castShadow=cast; o.receiveShadow=true; return o; }
function at(o,x,y,z){ o.position.set(x,y,z); return o; }
let GLOWTEX=null;
function glowTex(){ if(GLOWTEX) return GLOWTEX; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); const gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.25,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,128,128); GLOWTEX=new T.CanvasTexture(c); return GLOWTEX; }
function glow(color,size,op=1){ const s=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin(color),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op})); s.scale.set(size,size,1); return s; }
function makeEnv(renderer){
 const pm=new T.PMREMGenerator(renderer); const s=new T.Scene();
 const g=new T.SphereGeometry(40,32,16); const cols=[]; const pos=g.attributes.position; const c=new T.Color();
 for(let i=0;i<pos.count;i++){ const y=pos.getY(i)/40; y>.05? c.set('#d9f0ff').lerp(new T.Color('#7fbff0'),y) : c.set('#f1e6d0').lerp(new T.Color('#8a7a5a'),-y); c.convertSRGBToLinear(); cols.push(c.r,c.g,c.b); }
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3)); s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 const panel=(x,y,z,w,h,int)=>{ const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(int,int,int),side:T.DoubleSide})); p.position.set(x,y,z); p.lookAt(0,0,0); s.add(p); };
 panel(0,25,0,22,22,2.2); panel(20,10,10,10,8,1.6); panel(-18,8,-12,8,6,1.1);
 const rt=pm.fromScene(s,.035); pm.dispose(); return rt.texture; }
function linearize(root){ root.traverse(o=>{ if(o.isMesh||o.isInstancedMesh){ o.castShadow=true; o.receiveShadow=true; }
  if(o.material) [].concat(o.material).forEach(m=>{ if(m.userData.lin) return; m.userData.lin=1; if(m.color) m.color.convertSRGBToLinear(); if(m.emissive) m.emissive.convertSRGBToLinear(); if('envMapIntensity' in m) m.envMapIntensity=.5; }); }); }
/* normalised model + pickable parts */
function buildModel(t,size){ const m=window.BIO3D[t.model](); linearize(m.g); m.update&&m.update(1,.016);
 const holder=new T.Group(); const spin=new T.Group(); holder.add(spin); spin.add(m.g);
 const box=new T.Box3().setFromObject(spin); const sz=box.getSize(new T.Vector3()), c=box.getCenter(new T.Vector3());
 m.g.position.sub(c); const k=size/Math.max(sz.x,sz.y,sz.z); holder.scale.setScalar(k);
 if(m.rot) spin.rotation.set(m.rot[0]*.5,m.rot[1],0);
 return {m,holder,spin,height:sz.y*k}; }
const PROXY_MAT=()=>new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
function registerParts(t,m,reg){ const used=new Set();
 m.labels.forEach(l=>{ const p=t.parts[l.k]; if(!p) return; let target;
  if(l.obj&&!used.has(l.obj)&&!l.off){ target=l.obj; used.add(l.obj); }
  else { target=new T.Mesh(new T.SphereGeometry(.32,10,8),PROXY_MAT()); if(l.obj){ target.position.set(...(l.off||[0,0,0])); l.obj.add(target); } else { target.position.set(...l.p); m.g.add(target); } }
  reg(target,p[0],p[1],l.k); }); }

/* =================== Stage =================== */
class Stage{
 constructor(opts={}){
  this.opts=opts; const r=this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!opts.keep});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)); r.outputEncoding=T.sRGBEncoding; r.localClippingEnabled=true; r.toneMapping=T.LinearToneMapping; r.toneMappingExposure=1.0;
  r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap;
  this.canvas=r.domElement; this.camera=new T.PerspectiveCamera(34,1,.1,200);
  this.items=[]; this.userRot=0; this.selected=null; this.update=()=>{}; this.auto=false; this.vr=false;
  this.ro=new ResizeObserver(()=>this.resize()); this.bindPointer(); }
 env(){ if(!this._env) this._env=makeEnv(this.renderer); return this._env; }
 mount(el){ el.insertBefore(this.canvas,el.firstChild); this.el=el; this.ro.disconnect(); this.ro.observe(el); this.resize(); }
 resize(){ if(!this.el) return; const w=this.el.clientWidth,h=this.el.clientHeight; if(!w||!h) return;
  this.renderer.setSize(w,h,false); this.canvas.style.width='100%'; this.canvas.style.height='100%'; this.aspect=w/h; this.w=w; this.h=h; this.place(); }
 place(aspect){ const a=aspect||this.aspect||1.4; this.camera.aspect=a; const d=10.4*Math.max(1,1.25/a); this.camera.position.set(0,3.1,d); this.camera.lookAt(0,2.0,0); this.camera.updateProjectionMatrix(); }
 bindPointer(){ const c=this.canvas; let down=false,lx=0,ly=0,moved=0;
  c.addEventListener('pointerdown',e=>{ down=true; lx=e.clientX; ly=e.clientY; moved=0; });
  c.addEventListener('pointermove',e=>{ if(!down) return; const dx=e.clientX-lx, dy=e.clientY-ly; lx=e.clientX; ly=e.clientY; moved+=Math.abs(dx)+Math.abs(dy); this.userRot+=dx*.012; if(this.spin) this.spin.rotation.x=Math.max(-1.1,Math.min(1.1,this.spin.rotation.x+dy*.006)); });
  c.addEventListener('pointerup',e=>{ if(down&&moved<7) this.pick(e); down=false; });
  c.addEventListener('pointercancel',()=>down=false); c.addEventListener('pointerleave',()=>down=false);
  c.addEventListener('wheel',e=>{ if(!this.el||!this.el.classList.contains('full')) return; e.preventDefault(); this.zoom=Math.max(.6,Math.min(1.6,(this.zoom||1)*(1+e.deltaY*.001))); },{passive:false}); }
 pick(e){ const r=this.canvas.getBoundingClientRect(); let x=(e.clientX-r.left)/r.width; if(this.vr) x=(x%.5)*2; const v=new T.Vector2(x*2-1,-((e.clientY-r.top)/r.height)*2+1);
  const rc=new T.Raycaster(); rc.setFromCamera(v,this.camera); const hits=rc.intersectObjects(this.items,true);
  for(const h of hits){ if(h.object.isSprite) continue; let o=h.object; while(o&&!(o.userData&&o.userData.info)) o=o.parent; if(o){ this.select(o); return; } }
  this.select(null); }
 select(o){ const pm=this.selected&&this.selected.material; if(pm&&pm.userData.ei!=null){ pm.emissiveIntensity=pm.userData.ei; delete pm.userData.ei; }
  this.selected=o; const m=o&&o.material; if(m&&m.emissive&&m.opacity>.01&&!Array.isArray(m)){ m.userData.ei=m.emissiveIntensity; } if(this.onSelect) this.onSelect(o); }
 dispose(){ if(!this.scene) return; this.scene.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) [].concat(o.material).forEach(m=>{ if(m.map&&m.map!==GLOWTEX) m.map.dispose(); m.dispose(); }); }); this.scene=null; }
 load(t,color){
  this.dispose(); this.items=[]; this.selected=null; this.userRot=0; this.zoom=1; this.t0=performance.now(); this.last=0;
  const S=this.scene=new T.Scene(); S.environment=this.env(); const R=this.root=new T.Group(); S.add(R);
  S.add(new T.HemisphereLight(lin('#ffffff'),lin('#8a7a5a'),.45));
  const d=new T.DirectionalLight(lin('#fff4e4'),1.25); d.position.set(5,11,7); d.castShadow=true; d.shadow.mapSize.set(1024,1024);
  Object.assign(d.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:40}); d.shadow.camera.updateProjectionMatrix(); d.shadow.bias=-.0006; d.shadow.normalBias=.02; d.shadow.radius=4; S.add(d);
  const fill=new T.DirectionalLight(lin('#bfe6ff'),.35); fill.position.set(-6,4,-3); S.add(fill);
  // pedestal
  const ped=new T.Group(); const top=mesh(new T.CylinderGeometry(2.7,2.85,.28,72),M('#ffffff',{roughness:.25,metalness:.1})); top.position.y=-.14; ped.add(top);
  const band=mesh(new T.CylinderGeometry(2.86,2.86,.08,72),M(color,{roughness:.3,metalness:.4,emissive:color,emissiveIntensity:.35})); band.position.y=-.2; ped.add(band);
  const ring=new T.Mesh(new T.TorusGeometry(2.5,.025,8,96),new T.MeshBasicMaterial({color:lin(color),toneMapped:false})); ring.rotation.x=Math.PI/2; ring.position.y=.005; ped.add(ring);
  const base=mesh(new T.CylinderGeometry(3.0,3.15,.22,72),M('#e8e2f0',{roughness:.6})); base.position.y=-.42; ped.add(base); R.add(ped); this.ring=ring;
  if(!t) { this.update=()=>{}; this.resize(); return; }
  const md=buildModel(t,4.3); md.holder.position.y=md.height/2+.12; R.add(md.holder); this.model=md.m; this.spin=md.spin;
  const reg=(o,name,desc,k)=>{ o.userData.info={name,desc,k}; this.items.push(o); return o; };
  registerParts(t,md.m,reg);
  this.update=(tt,dt)=>{ md.m.update&&md.m.update(tt,dt); md.holder.position.y=md.height/2+.12+Math.sin(tt*1.3)*.05; };
  const mk=new T.Mesh(new T.ConeGeometry(.17,.36,4),new T.MeshStandardMaterial({color:lin('#ffcf33'),emissive:lin('#ffb300'),emissiveIntensity:1}));
  mk.rotation.x=Math.PI; mk.visible=false; S.add(mk); this.marker=mk; mk.add(glow('#ffcc33',.9,.8));
  this.resize(); }
 tick(now){ if(!this.scene||!this.el||!this.canvas.isConnected) return; const t=(now-this.t0)/1000, dt=this.last?Math.min(.05,(now-this.last)/1000):0; this.last=now;
  this.update(t,dt); this.root.rotation.y=this.userRot+(this.auto?t*.35:Math.sin(t*.25)*.12);
  if(this.selected){ const sm=this.selected.material; if(sm&&sm.userData&&sm.userData.ei!=null) sm.emissiveIntensity=sm.userData.ei+.35+.25*Math.sin(t*5); const b=new T.Box3().setFromObject(this.selected); this.marker.visible=true; this.marker.position.set((b.min.x+b.max.x)/2,b.max.y+.34+Math.sin(t*5)*.07,(b.min.z+b.max.z)/2); this.marker.rotation.y=t*2; } else if(this.marker) this.marker.visible=false;
  if(this.ring) this.ring.material.opacity=1;
  const z=this.zoom||1; const r=this.renderer;
  if(this.vr&&this.w){ const hw=Math.floor(this.w/2); this.place(hw/this.h); const base=this.camera.position.clone().multiplyScalar(z); r.setScissorTest(true);
   [[0,-.18],[hw,.18]].forEach(([x,o])=>{ this.camera.position.copy(base).add(new T.Vector3(o,0,0)); this.camera.lookAt(0,2.0,0); r.setViewport(x,0,hw,this.h); r.setScissor(x,0,hw,this.h); r.render(this.scene,this.camera); });
   r.setScissorTest(false); r.setViewport(0,0,this.w,this.h); return; }
  this.place(); if(z!==1){ this.camera.position.multiplyScalar(z); this.camera.lookAt(0,2.0,0); }
  r.render(this.scene,this.camera); }
}

/* =================== icons (rendered once) =================== */
const ICON={};
function trophyModel(){ const g=new T.Group(); const gold=M('#ffc53d',{metalness:1,roughness:.22});
 const pts=[[0,0],[.42,0],[.42,.1],[.18,.16],[.1,.3],[.1,.5],[.2,.6],[.48,.78],[.56,1.2],[.5,1.22],[.4,.86],[0,.8]].map(([x,y])=>new T.Vector2(x,y));
 g.add(mesh(new T.LatheGeometry(pts,40),gold)); [-1,1].forEach(s=>{ const h=mesh(new T.TorusGeometry(.18,.04,10,24,Math.PI),gold); h.rotation.z=s*Math.PI/2; at(h,s*.55,1.0,0); g.add(h); });
 const bx=mesh(new T.BoxGeometry(.7,.18,.5),M('#7c3aed',{roughness:.4})); at(bx,0,-.09,0); g.add(bx);
 const st=new T.Mesh(new T.CylinderGeometry(.12,.12,.04,5),M('#fff7c2',{emissive:'#fff2a0',emissiveIntensity:.4})); st.rotation.x=Math.PI/2; at(st,0,.95,.5); g.add(st); return g; }
function makeIcons(){
 const S=200; const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); r.setSize(S,S,false); r.setPixelRatio(1); r.outputEncoding=T.sRGBEncoding; r.localClippingEnabled=true;
 const env=makeEnv(r);
 const shoot=(obj,key)=>{ const sc=new T.Scene(); sc.environment=env; sc.add(new T.HemisphereLight(0xffffff,0x887766,.6)); const d=new T.DirectionalLight(0xffffff,1.2); d.position.set(3,6,5); sc.add(d);
  const pivot=new T.Group(); pivot.add(obj); sc.add(pivot); const b=new T.Box3().setFromObject(obj); const size=b.getSize(new T.Vector3()), ctr=b.getCenter(new T.Vector3()); obj.position.sub(ctr); pivot.scale.setScalar(2.1/Math.max(size.x,size.y,size.z));
  const cam=new T.PerspectiveCamera(30,1,.1,50); cam.position.set(0,1.0,4.6); cam.lookAt(0,0,0); r.render(sc,cam); ICON[key]=r.domElement.toDataURL('image/png');
  sc.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) [].concat(o.material).forEach(m=>{ if(m.map&&m.map!==GLOWTEX) m.map.dispose(); m.dispose(); }); }); };
 TOP.forEach(t=>{ try{ const md=buildModel(t,2); shoot(md.holder,t.id); }catch(e){} });
 try{ const tr=trophyModel(); tr.rotation.y=-.4; shoot(tr,'trophy'); }catch(e){}
 r.dispose(); if(r.forceContextLoss) r.forceContextLoss(); }

/* =================== book =================== */
let stage; try{ stage=new Stage(); }catch(e){ stage=null; }
const D={items:[],load(){},mount(){},tick(){},select(){}}; if(!stage) stage=D;
let spread=0,busy=false,current=null;
const doneCount=()=>Object.keys(progress.tasks).length;
function updateStat(){ $('stat').innerHTML=`<span>⭐ ${doneCount()}/${TOP.length}</span>`; }
function setTheme(c,c2){ const b=$('book'); b.style.setProperty('--c',c); b.style.setProperty('--c2',c2); }
const EMO=[['мембрана','🫧'],['Ядрошық','🔘'],['Ядро','🟣'],['Митохондрия','⚡'],['тор','🧵'],['Гольджи','📦'],['Рибосома','🔵'],['Лизосома','🟢'],['орталығы','✳️'],['Хромосома','🧬'],['ұршығы','🕸️'],['Полюс','📍'],['қабықшасы','⭕'],['қаңқасы','🔗'],['А–Т','🔴'],['Г–Ц','🟡'],['Сутектік','🤝'],['Нуклеотид','🧩'],['иРНҚ','📜'],['суббірлік','🔷'],['тРНҚ','🚕'],['Амин','🟠'],['Полипептид','📿'],['Ауыз','👄'],['Өңеш','🟥'],['Асқазан','🫃'],['Бауыр','🟤'],['Өт қабы','🟢'],['Ұйқы','🟨'],['Он екі','〰️'],['Аш ішек','🌀'],['Тоқ ішек','🟫'],['Тік ішек','⬇️'],['Бүр','👆'],['капилляр','🩸'],['Лимфа','💛'],['Ішек қабырғасы','🧱'],['Қоректік','🍎'],['Эритроцит','🔴'],['Лейкоцит','🛡️'],['Тромбоцит','🩹'],['Плазма','💧'],['тамыр','🩸'],['А антигені','🔺'],['В антигені','🟧'],['D (резус)','🟩'],['антидене','🅨'],['Көмей','🗣️'],['Кеңірдек','🫁'],['Бронх','🌳'],['өкпе','🫁'],['Көкет','〽️'],['Альвеола','🫧'],['Қыртысты','🟥'],['Милы','🔻'],['түбегі','🟡'],['Несепағар','➰'],['Қуық','💧'],['Несеп шығару','⬇️'],['артериясы','🔴'],['венасы','🔵'],['Бүйрек','🫘'],['Эпидермис','🟫'],['Меланин','🟤'],['Дерма','🩷'],['май шелі','🟨'],['Шаш','💇'],['Май безі','🫧'],['Тер безі','💦'],['Рецептор','📡'],['Бас сүйек','💀'],['Омыртқа','🦴'],['Қабырға','🦴'],['Төс','🛡️'],['Бұғана','🦴'],['Тоқпан','💪'],['Білек','🦾'],['Жамбас','🦴'],['Ортан','🦵'],['Тізе','🔘'],['Асықты','🦵'],['Сіңір','🪢'],['Фасция','🧣'],['шоғы','🎋'],['талшығы','🧶'],['Миофибрилла','🧵'],['басы','⚪'],['ойығы','🥣'],['шеміршегі','🩵'],['қапшығы','🫙'],['Синовиаль','💧'],['Байлам','🪢'],['сүйек','🦴']];
const emoFor=n=>{ for(const [k,e] of EMO) if(n.toLowerCase().includes(k.toLowerCase())) return e; return '🔬'; };
const termFor=(t,name)=>t.terms.find(r=>r[0].toLowerCase()===name.toLowerCase());
const hasPhoto=id=>PHOTOS.includes(id);
const INFOBAR=`<div class="infobar" id="pop"><div class="ie" id="ie">👆</div><div class="itx"><h4 id="ititle">Нысанды таңда — ол туралы біл!</h4><p id="itext">Төмендегі түймені немесе 3D модельдегі бөлікті бас.</p></div><div class="ictl"><button id="iprev" aria-label="Алдыңғы">‹</button><button id="inext" aria-label="Келесі">›</button><button id="iclose" aria-label="Жабу">✕</button></div></div>`;
const STAGE=(hint)=>`<div class="stage" id="stageBox"><div class="mstat" id="mstat"></div><div class="sbtns"><button id="sAuto" title="Айналдыру">⟳</button><button id="sFull" title="Толық экран">⛶</button></div><button class="xfull" id="xFull">✕ Шығу</button><div class="drag-hint">${hint||'↔ Айналдыр · бөлікті бас'}</div></div>`;

function renderSpread(i){
 const pL=$('pL'),pR=$('pR'); const p1=i*2+1,p2=i*2+2; current=null;
 if(i===0){
  setTheme('#7c5cff','#ff5a8a'); const n=doneCount();
  pL.innerHTML=`<div class="ribbon"></div><div class="pin">
   <div class="ch-head"><img class="ch-icon" src="${ICON.trophy||''}" alt=""><div><span class="ch-badge">📖 КІТАП ІШІНДЕ</span><h1 class="ch-title">Мазмұны</h1><div class="ch-sub">6 бөлім · 14 тақырып · ҰБТ тесттер</div></div></div>
   <ul class="toc">${TOP.map((t,k)=>`<li data-go="${k+1}" style="--cc:${SECC[t.sec.n][0]}"><div class="ic" style="background:linear-gradient(135deg,${SECC[t.sec.n][0]}22,${SECC[t.sec.n][1]}33)"><img data-ic="${t.id}" src="${ICON[t.id]||''}" alt=""></div>
    <div class="t"><u>${t.id}</u>${esc(t.title)}<small>${t.sec.n}-бөлім · ${esc(t.sec.title)}</small></div><div class="done">${progress.tasks[t.id]?'⭐':''}</div><div class="pg">${(k+1)*2+1}-бет</div></li>`).join('')}</ul>
   <div class="prog"><h4>🏅 Сенің жетістігің</h4><div class="stars">⭐ ${n} / ${TOP.length} жұлдыз</div><div class="barw"><i style="width:${n/TOP.length*100}%"></i></div>
    <p>${n===TOP.length?'Барлық тапсырма орындалды! Енді ҰБТ тесттерін тапсыр 🏆':'Әр тақырыптың тапсырмасын орындап, жұлдыз жина!'}</p></div></div><div class="pno">${p1}</div>`;
  pR.innerHTML=`<div class="ribbon"></div><div class="pin rp"><div class="rp-fill">${STAGE()}${INFOBAR}<div class="chips" id="chips"></div>
   <div class="howto"><div><span>📘</span>Сол бетте — тақырып мәтіні мен терминдер</div><div><span>🧊</span>Оң бетте — 3D модель, сурет және тапсырма</div><div><span>🎮</span>Әр тақырыпта — ойын-тапсырма, жұлдыз жина</div><div><span>🏆</span>Әр бөлімге — ҰБТ үлгісіндегі тест</div></div>
   <button class="start-btn glow" data-go="1"><span>🚀 Оқуды бастау</span></button></div></div><div class="pno">${p2}</div>`;
  loadStage(TOP[0],'#7c5cff');
 } else if(i===LAST){
  setTheme('#ff5a8a','#ff9f1c');
  pL.innerHTML=`<div class="ribbon"></div><div class="pin"><div class="ch-head"><img class="ch-icon" src="${ICON.trophy||''}" alt=""><div><span class="ch-badge">🏆 ҚОРЫТЫНДЫ</span><h1 class="ch-title">ҰБТ үлгісіндегі тесттер</h1><div class="ch-sub">Әр бөлімге 7 сұрақ: бір және бірнеше дұрыс жауап</div></div></div>
   <div class="secgrid">${B.sections.map(s=>{ const r=progress.tests[s.n]; return `<button class="secbtn glow" data-test="${s.n}" style="background:linear-gradient(135deg,${SECC[s.n][0]},${SECC[s.n][1]});--gc:${SECC[s.n][0]}88"><span>${s.n}. ${esc(s.title)}<small>${r?`Нәтиже: ${r.s}/${r.m}`:'Әлі тапсырылмаған'}</small></span></button>`; }).join('')}</div>
   <div class="prog"><h4>🏅 Жалпы нәтиже</h4><div class="stars">⭐ ${doneCount()} / ${TOP.length} тапсырма · 🏆 ${Object.keys(progress.tests).length} / 6 тест</div><div class="barw"><i style="width:${(doneCount()+Object.keys(progress.tests).length)/(TOP.length+6)*100}%"></i></div><p>Тест соңында BIOteacher қателеріңді түсіндіріп береді.</p></div></div><div class="pno">${p1}</div>`;
  pR.innerHTML=`<div class="ribbon"></div><div class="pin rp"><div class="rp-fill"><div class="endcards">
   <div class="endcard"><span class="e">🧪</span><div><b>Виртуалды зертхана</b><p>Әр тақырыпқа бір-бірден — 14 зертханалық жұмыс: микроскоп, тәжірибе, модель. «Өзім істеймін» немесе «Автоматты» режим.</p><button class="glow" style="background:linear-gradient(135deg,#10b981,#0ea5e9)" data-act="lab"><span>Зертханаға кіру</span></button></div></div>
   <div class="endcard"><span class="e">🤖</span><div><b>BIOteacher — ЖИ ұстаз</b><p>Түсінбегеніңді сұра, жаңа тест құрастырт, қателеріңді талдат.</p><button class="glow" style="background:linear-gradient(135deg,#1aa3e8,#5b5cf6)" data-act="ai"><span>Сұрақ қою</span></button></div></div>
   <div class="endcard"><span class="e">📚</span><div><b>Үш тілді сөздік</b><p>Барлық терминдер: қазақша · русский · English.</p><button class="glow" style="background:linear-gradient(135deg,#f59e0b,#ef4444)" data-act="dict"><span>Сөздікті ашу</span></button></div></div>
  </div><button class="start-btn glow" data-go="0"><span>📖 Мазмұнға оралу</span></button></div></div><div class="pno">${p2}</div>`;
 } else {
  const t=TOP[i-1], sec=t.sec, [c,c2]=SECC[sec.n], X=EXTRA[t.id]||{mem:[]}; current=t; setTheme(c,c2);
  let h=`<div class="ribbon"></div><div class="pin"><div class="ch-head"><img class="ch-icon" data-ic="${t.id}" src="${ICON[t.id]||''}" alt=""><div><span class="ch-badge">${sec.n}-БӨЛІМ · ${t.id}</span><h1 class="ch-title">${esc(t.title)}</h1><div class="ch-sub">${esc(sec.title)}</div></div></div>`;
  const ICONS=['🔬','🧩','⚙️','💡','🧪','📌'];
  t.text.forEach((p,j)=>{ if(p.startsWith('<table')) h+=p; else if(j===0) h+=`<p class="lead">${p}</p>`; else h+=`<div class="pcard"><span class="pn">${ICONS[(j-1)%ICONS.length]}</span><p>${p}</p></div>`; });
  h+=`<div class="duo"><div class="remember"><b>Есте сақта!</b><ul>${X.mem.map(m=>`<li>${esc(m)}</li>`).join('')}</ul></div><div class="fact"><span class="bulb">💡</span><div><b>Білесің бе?</b>${esc(t.fact)}</div></div></div>`;
  h+=`<div class="gloss-h">📚 ${t.terms.length} жаңа термин — «Терминдер» қойындысында</div></div><div class="pno">${p1}</div>`;
  pL.innerHTML=h;
  const F=FIGS[t.id];
  const photo=F?`<div class="photo" id="photo">${hasPhoto(t.id)?`<img src="${(window.__IMG||{})[t.id]||'img/'+t.id+'.jpg'}" width="1200" height="675" alt="${esc(F.cap)}">`:''}<div class="svgw" ${hasPhoto(t.id)?'':'style="display:block"'}>${F.svg}</div>
   <div class="pcap"><span><b>${t.id}-сурет.</b> ${esc(F.cap)}</span>${hasPhoto(t.id)?'<button id="figT">Белгілері бар сызба</button>':''}</div></div>`:'';
  pR.innerHTML=`<div class="ribbon"></div><div class="pin rp">
   <div class="tabs"><button class="tab on" data-t="v">🧊 3D модель</button><button class="tab" data-t="p">🖼 Сурет</button><button class="tab" data-t="g">📚 Терминдер</button><button class="tab" data-t="t">🎮 Тапсырма ${progress.tasks[t.id]?'⭐':''}</button></div>
   <div class="view" id="vView">${STAGE()}${INFOBAR}<div class="mctl" id="mctl"></div><div class="chips" id="chips"></div></div>
   <div class="view" id="pView" hidden>${photo}<div class="think"><div class="q">?</div><div><b>Ойлан!</b>${esc(X.think||'')}<br><button id="thinkBtn">🤖 Жауабымды BIOteacher тексерсін</button></div></div></div>
   <div class="view" id="gView" hidden><div class="gloss-h">🌍 Үш тілде: қазақша · русский · English</div><div class="gloss">${t.terms.map((r,j)=>`<div class="gcard"><b><span class="gn">${j+1}</span>${esc(r[0])}</b><span><i class="fl">RU</i>${esc(r[1])}</span><span><i class="fl en">EN</i>${esc(r[2])}</span></div>`).join('')}</div>
    <button class="check glow" id="termAsk"><span>🤖 BIOteacher терминдерді мысалмен түсіндірсін</span></button></div>
   <div class="view" id="tView" hidden><div class="task" id="task"></div></div></div><div class="pno">${p2}</div>`;
  pR.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{ pR.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b)); $('vView').hidden=b.dataset.t!=='v'; $('pView').hidden=b.dataset.t!=='p'; $('gView').hidden=b.dataset.t!=='g'; $('tView').hidden=b.dataset.t!=='t'; });
  $('termAsk').onclick=()=>{ BT.openTeacher(); BT.send(`«${t.title}» тақырыбының негізгі терминдерін қазақ, орыс, ағылшын тілдерінде атап, әрқайсысын бір сөйлеммен мысал арқылы түсіндірші.`); };
  const ft=$('figT'); if(ft) ft.onclick=()=>{ const alt=$('photo').classList.toggle('alt'); ft.textContent=alt?'Суретті көрсету':'Белгілері бар сызба'; };
  $('thinkBtn').onclick=()=>{ BT.openTeacher(); BT.send(`Ойлану сұрағы: «${X.think}». Маған жауапты бірден айтпа: алдымен бағыттаушы сұрақ қой, мен өз ойымды жазайын, сосын тексер.`); };
  loadStage(t,c); renderTask(t);
 }
 BT.setCurrent(current);
 document.querySelectorAll('#book [data-go]').forEach(el=>el.onclick=()=>go(+el.dataset.go));
 fitPages();
 $('num').innerHTML=`${p1}–${p2} <span>/ ${TOTAL_PAGES}</span>`; $('prev').disabled=i===0; $('next').disabled=i===LAST; $('cPrev').hidden=i===0; $('cNext').hidden=i===LAST;
 try{ history.replaceState(null,'','#bet-'+i); }catch(e){}
}
function fitPages(){
 document.querySelectorAll('#book .page.left .pin, #book .page.right .pin').forEach(pin=>{ if(pin.classList.contains('rp')&&pin.querySelector('.rp-fill')) return;
  let f=pin.querySelector(':scope>.fit'); if(!f){ f=document.createElement('div'); f.className='fit'; while(pin.firstChild) f.appendChild(pin.firstChild); pin.appendChild(f); }
  f.style.zoom=1; if(window.innerWidth<=860||pin.classList.contains('rp')) return; let z=1; while(pin.scrollHeight>pin.clientHeight+1&&z>.55){ z-=.02; f.style.zoom=z; } });
}
window.addEventListener('resize',()=>{ clearTimeout(fitPages._t); fitPages._t=setTimeout(fitPages,120); });
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>fitPages());

let pendingStage=null, deferStage=false;
function loadStage(t,color){ pendingStage={t,color}; const sb=$('stageBox'); if(sb) sb.classList.add('loading'); const ch=$('chips'); if(ch) ch.innerHTML='<span class="chip-sk"></span><span class="chip-sk"></span><span class="chip-sk"></span>'; if(!deferStage) setTimeout(flushStage,40); }
function flushStage(){ if(!pendingStage) return; const {t,color}=pendingStage;
 if(window.REAL3D&&REAL3D.handles(t.model)&&!REAL3D.has(t.model)){ const ps=pendingStage; REAL3D.load(t.model).then(()=>{ if(pendingStage===ps) flushStage(); }); return; }
 pendingStage=null; const sb=$('stageBox'); if(!sb) return;
 try{ stage.load(t,color); stage.mount(sb); }catch(e){ console.warn(e); }
 sb.classList.remove('loading');
 { let cr=sb.querySelector('.credit'); if(!cr){ cr=document.createElement('a'); cr.className='credit'; cr.target='_blank'; cr.rel='noopener'; cr.href='https://github.com/Z-Anatomy/Models-of-human-anatomy'; cr.textContent='3D: Z-Anatomy / BodyParts3D · CC BY-SA 4.0'; sb.appendChild(cr); } cr.style.display=(window.REAL3D&&REAL3D.has(t.model))?'':'none'; }
 const pop=$('pop'), chips=$('chips'), items=stage.items||[];
 if(chips){ chips.innerHTML=''; items.forEach(o=>{ const n=o.userData.info.name; const b=document.createElement('button'); b.className='chip'; b.innerHTML=`<i>${emoFor(n)}</i>${esc(n)}`; b.onclick=()=>stage.select(o); chips.appendChild(b); }); }
 const mc=$('mctl'); if(mc){ mc.innerHTML=''; if(stage.model&&stage.model.controls){ mc.innerHTML=stage.model.controls.html; stage.model.controls.bind(mc); } }
 const step=d=>{ if(!items.length) return; const i=items.indexOf(stage.selected); stage.select(items[(i+d+items.length)%items.length]); };
 $('iprev').onclick=()=>step(-1); $('inext').onclick=()=>step(1); $('iclose').onclick=()=>stage.select(null);
 const tt=t;
 stage.onSelect=o=>{ if(o){ const i=items.indexOf(o), info=o.userData.info; const term=tt&&termFor(tt,info.name); $('ie').textContent=emoFor(info.name); $('ititle').innerHTML=`${esc(info.name)}<small>${i+1}/${items.length}</small>${term?`<em>${esc(term[1])} · ${esc(term[2])}</em>`:''}`; $('itext').textContent=info.desc; pop.classList.add('show'); }
  else { $('ie').textContent='👆'; $('ititle').textContent='Нысанды таңда — ол туралы біл!'; $('itext').textContent='Төмендегі түймені немесе 3D модельдегі бөлікті бас.'; pop.classList.remove('show'); }
  pop.classList.remove('anim'); void pop.offsetWidth; pop.classList.add('anim'); if(chips) [...chips.children].forEach((b,idx)=>b.classList.toggle('on',items[idx]===o)); };
 // stage buttons
 const full=on=>{ sb.classList.toggle('full',on); setTimeout(()=>stage.resize(),60); };
 $('sAuto').classList.toggle('on',stage.auto); $('sAuto').onclick=()=>{ stage.auto=!stage.auto; $('sAuto').classList.toggle('on',stage.auto); };
 $('sFull').onclick=()=>full(!sb.classList.contains('full')); $('xFull').onclick=()=>full(false);
}
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ const sb=document.querySelector('.stage.full'); if(sb){ sb.classList.remove('full','vr'); stage.vr=false; setTimeout(()=>stage.resize(),60); } } });

/* =================== tasks =================== */
function taskShell(t,title,tip){ const el=$('task');
 el.innerHTML=`<div class="task-h"><small>🎮 ${t.id}-тапсырма</small><h3>${esc(title)}</h3>${progress.tasks[t.id]?'<span class="done-badge">⭐ Орындалды</span>':''}</div><div class="task-b"><div class="task-tip">${esc(tip)}</div><div id="tbody"></div><div class="win" id="win"></div></div>`;
 return $('tbody'); }
const WINS=['Керемет! Сен бұл тақырыпты жақсы түсіндің!','Жарайсың! Нағыз биолог сияқтысың!','Тамаша! Тағы бір жұлдыз сенікі!','Бәрекелді! Білімің берік!'];
function winTask(t){ const w=$('win'); w.innerHTML=`<b>🎉 Жарайсың!</b> ${WINS[Math.random()*WINS.length|0]}<br><button class="again glow" id="again"><span>↻ Қайта ойнау</span></button>`; w.classList.add('show');
 $('again').onclick=()=>renderTask(t); confetti();
 if(!progress.tasks[t.id]){ progress.tasks[t.id]=1; saveProg(); updateStat(); toast('⭐ Жұлдыз жинадың!'); const hd=document.querySelector('.task-h'); if(hd&&!hd.querySelector('.done-badge')) hd.insertAdjacentHTML('beforeend','<span class="done-badge">⭐ Орындалды</span>'); } }
function bad(el){ if(!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
const LAMPS=['#ff5a4e','#ffbf1f','#22c55e','#3a7bff','#a855f7','#ec4899'];
const BASEC={'А':'#ff5a6e','Т':'#4fc3ff','Г':'#22c55e','Ц':'#f5b800'};
function renderTask(t){
 const k=t.task;
 if(k.type==='match'){ const b=taskShell(t,k.q,'Алдымен сол жақтағы түймені, содан кейін оған сәйкес жауапты бас.');
  const L=k.items.map((p,i)=>({i,lab:p[0]})), Rr=shuffle(k.items.map((p,i)=>({i,txt:p[1]}))); let sel=null, done=0;
  b.innerHTML=`<div class="match"><div class="mcol">${L.map(x=>`<button class="lampbtn" data-i="${x.i}"><span class="lamp" style="background:radial-gradient(circle at 35% 35%,#fffa,${LAMPS[x.i%6]} 50%);box-shadow:0 0 10px ${LAMPS[x.i%6]}"></span>${esc(x.lab)}</button>`).join('')}</div>
   <div class="mcol">${Rr.map(x=>`<button class="mean" data-i="${x.i}">${esc(x.txt)}</button>`).join('')}</div></div>`;
  b.querySelectorAll('.lampbtn').forEach(e=>e.onclick=()=>{ b.querySelectorAll('.lampbtn').forEach(x=>x.classList.remove('sel')); e.classList.add('sel'); sel=e; });
  b.querySelectorAll('.mean').forEach(e=>e.onclick=()=>{ if(!sel){ bad(e); toast('Алдымен сол жақтағы түймені таңда 👈'); return; }
   const a=+sel.dataset.i, m=+e.dataset.i; if(a===m||k.items[a][1]===k.items[m][1]){ sel.classList.remove('sel'); sel.classList.add('ok','pop-in'); e.classList.add('ok','pop-in'); e.textContent='✅ '+e.textContent; sel=null; if(++done===k.items.length) winTask(t); } else { bad(e); bad(sel); } }); }
 if(k.type==='order'){ const b=taskShell(t,k.q,'Карточкаларды дұрыс ретпен бір-бірлеп бас.');
  const items=shuffle(k.items.map((s,i)=>({s,i}))); let n=0;
  b.innerHTML=`<div class="slots">${k.items.map((_,i)=>`<div class="slot" id="sl${i}"><b>${i+1}</b>…</div>`).join('')}</div><div class="cards">${items.map(x=>`<button class="card" data-i="${x.i}">${esc(x.s)}</button>`).join('')}</div>`;
  b.querySelectorAll('.card').forEach(e=>e.onclick=()=>{ if(+e.dataset.i===n){ const s=$('sl'+n); s.classList.add('filled','pop-in'); s.innerHTML=`<b>${n+1}</b>${esc(e.textContent)}`; e.remove(); n++; if(n===k.items.length) winTask(t); } else { bad(e); toast('Ойлан: қайсысы бірінші? 🤔'); } }); }
 if(k.type==='tf'){ const b=taskShell(t,k.q,'Әр тұжырымды оқып, дұрыс па, бұрыс па екенін таңда.'); let n=0; const res=[];
  const show=()=>{ const it=k.items[n];
   b.innerHTML=`<div class="dots">${k.items.map((_,i)=>`<i class="${res[i]===true?'ok':i===n?'cur':''}"></i>`).join('')}</div><div class="tf-card pop-in">${esc(it[0])}</div>
    <div class="tf-btns"><button class="tf-yes glow" data-v="1"><span>✅ Дұрыс</span></button><button class="tf-no glow" data-v="0"><span>❌ Бұрыс</span></button></div><div class="tf-fb" id="tffb"></div>`;
   b.querySelectorAll('.tf-btns button').forEach(e=>e.onclick=()=>{ const v=e.dataset.v==='1'; if(v===it[1]){ res[n]=true; n++; if(n<k.items.length) show(); else { b.innerHTML=`<div class="dots">${k.items.map(()=>'<i class="ok"></i>').join('')}</div><div class="tf-card pop-in">🏁 Барлық тұжырымды дұрыс бағаладың!</div>`; winTask(t); } }
    else { bad(b.querySelector('.tf-card')); $('tffb').textContent='Қайта ойланып көр 🙂'; $('tffb').style.color='#d6262b'; } }); };
  show(); }
 if(k.type==='complement'){ const b=taskShell(t,k.q,'Жоғарғы тізбектегі әр негізге жұбын таңда: А–Т, Г–Ц.'); const P={'А':'Т','Т':'А','Г':'Ц','Ц':'Г'}; const seq=[...k.seq]; let n=0; const opts=['А','Т','Г','Ц'];
  const show=()=>{ b.innerHTML=`<div class="strand">${seq.map((c,i)=>`<div class="${i===n?'cur':''}"><span style="background:${BASEC[c]}">${c}</span>${i<n?`<span style="background:${BASEC[P[c]]}">${P[c]}</span>`:'<span class="e">?</span>'}</div>`).join('')}</div>
    <div class="mcq-q pop-in">«${seq[n]}» нуклеотидіне қай негіз комплементар?</div><div class="kopts">${opts.map((o,j)=>`<button class="kopt k${j}" data-o="${o}"><span class="sh">${o}</span>${{'А':'Аденин','Т':'Тимин','Г':'Гуанин','Ц':'Цитозин'}[o]}</button>`).join('')}</div>`;
   b.querySelectorAll('.kopt').forEach(e=>e.onclick=()=>{ if(e.dataset.o===P[seq[n]]){ e.classList.add('good'); setTimeout(()=>{ n++; if(n<seq.length) show(); else { b.innerHTML=`<div class="strand">${seq.map(c=>`<div><span style="background:${BASEC[c]}">${c}</span><span style="background:${BASEC[P[c]]}">${P[c]}</span></div>`).join('')}</div><div class="tf-card pop-in">🧬 ДНҚ-ның екінші тізбегі дайын!</div>`; winTask(t); } },450); } else { e.classList.add('dim'); bad(e); } }); };
  show(); }
}

/* =================== page turning =================== */
function snapPage(el){
 const c=el.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
 const cv=el.querySelector('canvas'), cc=c.querySelector('canvas');
 if(cc){ const cp=document.createElement('canvas'); cp.style.cssText='width:100%;height:100%;display:block';
  if(cv&&cv.isConnected){ try{ stage.tick(performance.now()); cp.width=Math.max(1,cv.width>>1); cp.height=Math.max(1,cv.height>>1); cp.getContext('2d').drawImage(cv,0,0,cp.width,cp.height); }catch(e){} }
  cc.replaceWith(cp); }
 return c; }
function face(cls,content){ const f=document.createElement('div'); f.className='face '+cls; if(content) f.appendChild(content); return f; }
function go(i){
 if(busy||i<0||i>LAST||i===spread) return;
 const dir=i>spread?'next':'prev', n=Math.abs(i-spread); busy=true;
 const wrap=document.querySelector('.book-wrap'), wide=window.innerWidth>860;
 if(!wide){ const old=snapPage($('book')); old.classList.add('mflip',dir); old.style.height=$('book').offsetHeight+'px';
  deferStage=true; spread=i; renderSpread(i); wrap.appendChild(old); window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(()=>{ old.remove(); busy=false; deferStage=false; flushStage(); },1150); return; }
 const oldL=snapPage($('pL')), oldR=snapPage($('pR'));
 deferStage=true; spread=i; renderSpread(i);
 const newL=snapPage($('pL')), newR=snapPage($('pR')); const els=[];
 const stat=document.createElement('div'); stat.className='still '+(dir==='next'?'l':'r'); stat.appendChild(dir==='next'?oldL:oldR); wrap.appendChild(stat); els.push(stat);
 const extra=Math.min(n-1,4), step=.18;
 for(let k=0;k<extra;k++){ const lf=document.createElement('div'); lf.className='leaf blank '+dir; lf.style.animationDuration='.8s,.8s'; lf.style.animationDelay=(k*step)+'s'; lf.appendChild(face('front')); lf.appendChild(face('back')); wrap.appendChild(lf); els.push(lf); }
 const leaf=document.createElement('div'); leaf.className='leaf '+dir; const d=extra*step; leaf.style.animationDelay=d+'s';
 leaf.appendChild(face('front',dir==='next'?oldR:oldL)); leaf.appendChild(face('back',dir==='next'?newL:newR)); wrap.appendChild(leaf); els.push(leaf);
 const gut=document.createElement('div'); gut.className='gshade '+dir; gut.style.animationDelay=d+'s'; wrap.appendChild(gut); els.push(gut);
 setTimeout(()=>{ els.forEach(e=>e.remove()); busy=false; deferStage=false; flushStage(); },(d+1.5)*1000+60);
}
function toast(m){ const t=$('toast'); t.textContent=m; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),2000); }

/* =================== confetti =================== */
let conf=[];
function confetti(){ const c=$('confetti'); c.width=innerWidth; c.height=innerHeight; const cols=['#ff5a4e','#ffd23f','#22c55e','#2f6bff','#ff5a8a','#8b5cf6'];
 for(let i=0;i<140;i++) conf.push({x:innerWidth/2+rnd(-60,60),y:innerHeight*.55,vx:rnd(-7,7),vy:rnd(-15,-6),r:rnd(4,8),c:cols[i%6],a:rnd(0,6),va:rnd(-.3,.3),life:1}); }
function confTick(){ if(!conf.length) return; const c=$('confetti'),g=c.getContext('2d'); g.clearRect(0,0,c.width,c.height);
 conf.forEach(p=>{ p.vy+=.35; p.x+=p.vx; p.y+=p.vy; p.a+=p.va; p.life-=.008; g.save(); g.globalAlpha=Math.max(0,p.life); g.translate(p.x,p.y); g.rotate(p.a); g.fillStyle=p.c; g.fillRect(-p.r,-p.r/2,p.r*2,p.r); g.restore(); });
 conf=conf.filter(p=>p.life>0&&p.y<c.height+40); if(!conf.length) g.clearRect(0,0,c.width,c.height); }

/* =================== UBT test & dictionary (modal) =================== */
let TQ=null;
function openModal(){ $('quiz').classList.add('show'); }
function closeQuiz(){ $('quiz').classList.remove('show'); if(spread===0||spread===LAST) renderSpread(spread); }
function qHead(title,sub,grad){ return `<button class="x" aria-label="Жабу">×</button><div class="mhead" ${grad?`style="background:${grad}"`:''}><img src="${ICON.trophy||''}" alt=""><div><h2>${title}</h2><small>${sub}</small></div></div>`; }
function bindX(){ $('quizCard').querySelector('.x').onclick=closeQuiz; }
function openPicker(){ openModal(); $('quizCard').innerHTML=qHead('ҰБТ үлгісіндегі тест','Бөлімді таңда')+`<div class="mbody"><div class="secgrid">${B.sections.map(s=>{ const r=progress.tests[s.n]; return `<button class="secbtn glow" data-test="${s.n}" style="background:linear-gradient(135deg,${SECC[s.n][0]},${SECC[s.n][1]});--gc:${SECC[s.n][0]}88"><span>${s.n}. ${esc(s.title)}<small>${r?`Соңғы нәтиже: ${r.s}/${r.m}`:'7 сұрақ · 9 ұпай'}</small></span></button>`; }).join('')}</div>
 <p style="font-weight:700;color:#5d6580;font-size:14px">Әр бөлімде 30 сұрақ: 1–20 — бір дұрыс жауап (1 ұпай); 21–25 — жағдаяттық тапсырма (1 ұпай); 26–30 — бір немесе бірнеше дұрыс жауап (2 ұпай, бір қате — 1 ұпай). Ең жоғары ұпай — 35.</p></div>`; bindX(); }
function openTest(n){ openModal(); const sec=B.sections.find(s=>s.n===n); const shuf=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }; const prep=q=>{ const ix=shuf(q.o.map((_,i)=>i)); return Object.assign({},q,{o:ix.map(i=>q.o[i]),a:q.a.map(x=>ix.indexOf(x)).sort((x,y)=>x-y)}); };
 TQ={n,sec,Q:B.tests[n].map(prep),i:0,s:0,m:0,wrong:[]}; showQ(); }
function showQ(){ const c=$('quizCard'), q=TQ.Q[TQ.i], shapes=['▲','◆','●','■','★'], [c1,c2]=SECC[TQ.n];
 c.innerHTML=qHead(`${TQ.n}-бөлім · ҰБТ тест`,`${TQ.i+1}-сұрақ / ${TQ.Q.length} · ұпай: ${TQ.s}`,`linear-gradient(120deg,${c1},${c2})`)+`<div class="mbody"><div class="bar"><i style="width:${TQ.i/TQ.Q.length*100}%"></i></div>${q.ctx?`<div class="mctx">📋 ${esc(q.ctx)}</div>`:''}<div class="mq">${esc(q.q)}${q.m?'<em>бірнеше жауап</em>':''}</div>
  ${q.m?`<div class="picks">${q.o.map((o,j)=>`<button class="pk" data-j="${j}"><span class="e">${LET[j]}</span>${esc(o)}</button>`).join('')}</div><button class="check glow" id="qchk"><span>✔ Тексеру</span></button>`
   :`<div class="kopts">${q.o.map((o,j)=>`<button class="kopt k${j}" data-j="${j}"><span class="sh">${shapes[j]}</span>${esc(o)}</button>`).join('')}</div>`}
  <div class="qfb" id="qfb"></div><button class="next-btn glow" id="qnext"><span>${TQ.i<TQ.Q.length-1?'Келесі сұрақ →':'Нәтижені көру 🏆'}</span></button></div>`;
 bindX(); const fb=$('qfb'); const right=q.a.map(j=>LET[j]+') '+q.o[j]).join('; ');
 const finish=(pts,max,sel)=>{ TQ.s+=pts; TQ.m+=max; if(pts<max) TQ.wrong.push({q,sel}); fb.className='qfb show '+(pts===max?'ok':'bad'); fb.innerHTML=(pts===max?'<b>🎉 Дұрыс!</b> ':pts>0?`<b>🙂 Жартылай дұрыс (${pts}/${max}).</b> `:'<b>😕 Қате.</b> ')+'Дұрыс жауап: '+esc(right); $('qnext').style.display='inline-block'; };
 if(q.m){ c.querySelectorAll('.pk').forEach(e=>e.onclick=()=>{ if(e.disabled) return; e.classList.toggle('on'); });
  $('qchk').onclick=()=>{ const sel=[...c.querySelectorAll('.pk.on')].map(e=>+e.dataset.j); c.querySelectorAll('.pk').forEach(e=>{ const j=+e.dataset.j, isA=q.a.includes(j), isS=sel.includes(j); e.disabled=true; e.classList.remove('on'); e.classList.add(isA&&isS?'right':isS?'wrong':isA?'miss':'nx'); });
   const errs=sel.filter(j=>!q.a.includes(j)).length+q.a.filter(j=>!sel.includes(j)).length; $('qchk').style.display='none'; finish(errs===0?2:errs===1?1:0,2,sel); }; }
 else c.querySelectorAll('.kopt').forEach(b=>b.onclick=()=>{ const j=+b.dataset.j, ok=j===q.a[0]; c.querySelectorAll('.kopt').forEach(x=>{ x.disabled=true; if(+x.dataset.j!==q.a[0]) x.classList.add('dim'); });
  c.querySelector(`.kopt[data-j="${q.a[0]}"]`).classList.add('good'); if(!ok){ b.classList.add('badk'); bad(b); } finish(ok?1:0,1,[j]); });
 $('qnext').onclick=()=>{ TQ.i++; TQ.i<TQ.Q.length?showQ():showResult(); }; }
function showResult(){ const p=TQ.s/TQ.m, st=p>=.85?3:p>=.6?2:p>0?1:0; progress.tests[TQ.n]={s:TQ.s,m:TQ.m}; saveProg();
 const msg=st===3?'Керемет! Бөлімді өте жақсы меңгердің! 🏆':st===2?'Жақсы нәтиже! Қателерді қайталап шық.':'Тақырыпты қайта оқып, BIOteacher-ден көмек сұра!';
 $('quizCard').innerHTML=qHead(`${TQ.n}-бөлім · нәтиже`,esc(TQ.sec.title))+`<div class="mbody result"><img src="${ICON.trophy||''}" alt=""><div class="stars">${'⭐'.repeat(st)}${'☆'.repeat(3-st)}</div><div class="score">${TQ.s} / ${TQ.m}</div><p style="font-weight:800">${msg}</p>
  <div class="btns">${TQ.wrong.length?'<button class="glow" style="background:linear-gradient(135deg,#1aa3e8,#5b5cf6);--gc:rgba(91,92,246,.6)" id="rExplain"><span>🤖 Қателерімді түсіндір</span></button>':''}<button class="glow" style="background:linear-gradient(135deg,#ff5a8a,#ff8a3d)" id="rGen"><span>✨ Жаңа тест (ЖИ)</span></button><button class="glow" style="background:linear-gradient(135deg,#ffbf1f,#ff8a00)" id="rAgain"><span>↻ Қайта</span></button><button class="glow" style="background:linear-gradient(135deg,#3a7bff,#7c5cff)" id="rBack"><span>📖 Кітапқа оралу</span></button></div></div>`;
 bindX(); const T0=TQ;
 const ex=$('rExplain'); if(ex) ex.onclick=()=>{ closeQuiz(); if(BT.explainWrong&&BT.explainWrong(T0.wrong,T0.n)) return; BT.openTeacher(); BT.send(`Мен ${T0.n}-бөлімнің ҰБТ тестінде мына сұрақтарда қателестім. Әрқайсысының дұрыс жауабы неге дұрыс екенін қысқа түсіндірші:\n\n`+T0.wrong.map(w=>`Сұрақ: ${w.q.q}\nМенің жауабым: ${w.sel.map(j=>w.q.o[j]).join(', ')||'жауап бермедім'}\nДұрыс жауап: ${w.q.a.map(j=>w.q.o[j]).join(', ')}`).join('\n\n')); };
 $('rGen').onclick=()=>{ closeQuiz(); BT.openTeacher(); BT.genQuiz(T0.n); };
 $('rAgain').onclick=()=>openTest(T0.n); $('rBack').onclick=closeQuiz; if(st>=2) confetti(); }
function openDict(){ openModal(); const all=[]; TOP.forEach((t,k)=>t.terms.forEach(r=>all.push({r,t,k})));
 $('quizCard').innerHTML=qHead('Үш тілді сөздік',`${all.length} термин · қазақша · русский · English`,'linear-gradient(120deg,#f59e0b,#ef4444)')+`<div class="mbody"><input class="dsearch" id="dq" type="search" placeholder="Іздеу: жасуша, клетка, cell…" aria-label="Терминді іздеу"><div class="dres" id="dres"></div></div>`;
 bindX(); const draw=()=>{ const q=$('dq').value.toLowerCase().trim(); const hits=all.filter(x=>!q||x.r.join(' ').toLowerCase().includes(q));
  $('dres').innerHTML=hits.map(x=>`<button data-k="${x.k}"><div><b>${esc(x.r[0])}</b><br><span>${esc(x.r[1])} · ${esc(x.r[2])}</span></div><i style="background:${SECC[x.t.sec.n][0]}">${x.t.id}</i></button>`).join('')||'<p style="font-weight:700;color:#5d6580">Ештеңе табылмады.</p>';
  $('dres').querySelectorAll('button').forEach(b=>b.onclick=()=>{ $('quiz').classList.remove('show'); go(+b.dataset.k+1); }); };
 $('dq').oninput=draw; draw(); setTimeout(()=>$('dq').focus(),100); }
document.addEventListener('click',e=>{ const tb=e.target.closest('[data-test]'); if(tb){ openTest(+tb.dataset.test); return; }
 const a=e.target.closest('[data-act]'); if(a){ const k=a.dataset.act; if(k==='lab') BT.openLab(); if(k==='ai') BT.openTeacher(); if(k==='dict') openDict(); } });

/* =================== start =================== */
let opening=false;
function openBook(to=0){ if(opening) return; opening=true;
 if(to!==spread||!$('pL').innerHTML){ spread=to; try{ renderSpread(to); }catch(e){ console.warn(e); } }
 const app=$('app'), cov=$('cover'); app.classList.add('show','introing'); cov.classList.add('hide'); window.scrollTo(0,0);
 const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finish=()=>{ app.classList.remove('introing'); const ov=$('intro'); if(ov){ ov.classList.add('fade'); setTimeout(()=>ov.remove(),460); } opening=false; setTimeout(()=>{ stage.resize&&stage.resize(); fitPages(); },60); };
 if(reduce){ finish(); return; }
 requestAnimationFrame(()=>{ fitPages(); const R=$('book').getBoundingClientRect(); const one=getComputedStyle($('book')).gridTemplateColumns.split(' ').length<2;
  const W=one?R.width:R.width/2, L=one?R.left:R.left+R.width/2; const ov=document.createElement('div'); ov.id='intro';
  ov.innerHTML=`<div class="ib" style="left:${L}px;top:${R.top}px;width:${W}px;height:${R.height}px"><div class="ib-block"></div><div class="ib-page p3"><div class="bk"></div></div><div class="ib-page p2"><div class="bk"></div></div><div class="ib-page p1"><div class="bk"></div></div><div class="ib-cover"><div class="f"></div><div class="b"></div></div><div class="shade"></div></div>`;
  document.body.appendChild(ov); const ib=ov.firstElementChild;
  const cx=innerWidth/2-(L+W/2), cy=innerHeight/2-(R.top+R.height/2), s=Math.min(.62,innerHeight*.62/R.height);
  ib.style.transition='none'; ib.style.transform=`translate(${cx}px,${cy+40}px) scale(${s*.85}) rotateX(18deg) rotateZ(-6deg)`; ib.style.opacity='0';
  requestAnimationFrame(()=>{ ib.style.transition='transform 1s cubic-bezier(.2,.8,.2,1),opacity .4s'; ib.style.opacity='1'; ib.style.transform=`translate(${cx}px,${cy}px) scale(${s}) rotateX(8deg) rotateZ(-2deg)`;
   setTimeout(()=>{ ib.style.transform='none'; },650);
   setTimeout(()=>ib.classList.add('open'),1300);
   setTimeout(finish,1300+1250+650); });
  ov.onclick=()=>finish(); }); }
$('coverBook').onclick=()=>openBook(0); $('coverBtn').onclick=()=>openBook(0); $('nBook').onclick=()=>openBook(1); $('nToc').onclick=()=>openBook(0);
$('nTest').onclick=()=>{ openBook(LAST); setTimeout(openPicker,1000); }; $('nAi').onclick=()=>BT.openTeacher(); $('nHome').onclick=()=>$('cover').scrollTo({top:0,behavior:'smooth'});
try{ if(T) makeIcons(); }catch(e){ console.warn(e); }
if(T&&window.REAL3D) REAL3D.loadAll().then(()=>{ try{ makeIcons(); document.querySelectorAll('img[data-ic]').forEach(i=>{ const s=ICON[i.dataset.ic]; if(s&&s.length>2000) i.src=s; }); }catch(e){ console.warn(e); } });
['trophy',...TOP.map(t=>t.id)].forEach(k=>{ if(!ICON[k]||ICON[k].length<2000){ const t=TOP.find(x=>x.id===k); const e=k==='trophy'?'🏆':emoFor(t?Object.values(t.parts)[0][0]:''); ICON[k]='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="72" font-size="70" text-anchor="middle">${e}</text></svg>`); } });
$('quizIco').src=ICON.trophy;
$('btnCover').onclick=()=>{ $('coverBook').classList.remove('opening'); $('app').classList.remove('introing'); $('cover').classList.remove('hide'); $('app').classList.remove('show'); };
$('btnToc').onclick=()=>go(0); $('btnQuiz').onclick=openPicker; $('btnLab').onclick=()=>BT.openLab(); $('btnAi').onclick=()=>BT.openTeacher(); $('btnDict').onclick=openDict;
$('prev').onclick=()=>go(spread-1); $('next').onclick=()=>go(spread+1); $('cPrev').onclick=()=>go(spread-1); $('cNext').onclick=()=>go(spread+1);
(()=>{ let sx=0,sy=0,ok=false; const b=$('book');
 b.addEventListener('touchstart',e=>{ ok=!e.target.closest('.stage,.task,.chips,.photo'); sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
 b.addEventListener('touchend',e=>{ if(!ok) return; const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy; if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5) go(spread+(dx<0?1:-1)); }); })();
$('quiz').addEventListener('click',e=>{ if(e.target.id==='quiz') closeQuiz(); });
document.addEventListener('keydown',e=>{ if($('quiz').classList.contains('show')||e.target.matches('input,textarea')) return; if(!$('app').classList.contains('show')) return; if(e.key==='ArrowRight') go(spread+1); if(e.key==='ArrowLeft') go(spread-1); });
updateStat();
const H=location.hash.match(/^#bet-(\d+)$/); const startAt=H?Math.min(+H[1],LAST):0;
try{ spread=startAt; renderSpread(startAt); }catch(e){ console.warn(e); }
if(H){ $('cover').classList.add('hide'); $('app').classList.add('show'); }
function loop(now){ requestAnimationFrame(loop); try{ stage.tick(now); }catch(e){ if(!loop.err){ loop.err=1; console.warn(e); } } confTick(); }
requestAnimationFrame(loop);
})();
