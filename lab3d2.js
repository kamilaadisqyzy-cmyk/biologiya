/* 3D сахналар: қалған 11 зертханалық жұмыс */
(function(){
'use strict';
const L=window.LAB3D; if(!L||!L.ok||!L.kit) return;
const {T,lin,M,GLASS,LIQ,mesh,at,ease,lerp,label,setLabel,base,mountEl,testTube,setLevel,beaker,bottle,pipette,drop,E}=L.kit;
const K=L.kinds;
const SKIN='#d9966c', BONE='#f1e7d0';
const cyl=(r1,r2,h,m,seg=24)=>mesh(new T.CylinderGeometry(r1,r2,h,seg),m);
const box=(w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),m);
const sph=(r,m,s=24)=>mesh(new T.SphereGeometry(r,s,Math.max(8,s*.6|0)),m);
function capsule(r,len,m){ const g=new T.Group(); g.add(at(cyl(r,r,len,m),0,len/2,0)); g.add(at(sph(r,m),0,0,0)); g.add(at(sph(r,m),0,len,0)); return g; } // from y=0 to y=len
const lbl=(R,text,x,y,z,o)=>{ const s=label(text,Object.assign({h:.3},o||{})); s.position.set(x,y,z); R.add(s); return s; };
const pick=(o,id,drag)=>E.picks.push({o,id,drag});
const wob=(o,t,a)=>{ o.rotation.z=Math.sin(t*30)*a; };
/* ---------- microscope ---------- */
function microscope(){ const g=new T.Group(); const W=M('#eef2f7',{roughness:.3,metalness:.25}), D=M('#1f2937',{roughness:.4,metalness:.3}), C=M('#cbd5e1',{metalness:.85,roughness:.2});
 g.add(at(box(2,.3,1.6,W),0,.15,0)); const lamp=mesh(new T.CylinderGeometry(.22,.22,.06,24),new T.MeshStandardMaterial({color:lin('#fff7d6'),emissive:lin('#fde68a'),emissiveIntensity:0})); lamp.position.set(0,.33,.15); g.add(lamp);
 const arm=new T.Group(); g.add(arm); arm.add(at(box(.45,2.6,.5,W),0,1.55,-.6));
 const top=box(.5,.5,1.3,W); top.position.set(0,2.85,-.15); top.rotation.x=.35; arm.add(top);
 const stage=new T.Group(); stage.position.set(0,1.25,.15); g.add(stage); stage.add(box(1.5,.08,1.3,D)); [-.4,.4].forEach(x=>stage.add(at(box(.08,.04,.5,C),x,.06,.2)));
 const rev=new T.Group(); rev.position.set(0,2.45,.15); g.add(rev); rev.add(at(cyl(.32,.36,.18,C),0,0,0));
 const obj=[]; [['#ef4444',.5],['#facc15',.62],['#3b82f6',.76]].forEach(([c,h],i)=>{ const o=new T.Group(); const a=i*2.1; o.position.set(Math.sin(a)*.2,-.1,Math.cos(a)*.2); o.rotation.x=Math.cos(a)*.25; o.rotation.z=-Math.sin(a)*.25; o.add(at(cyl(.1,.08,h,C),0,-h/2,0)); o.add(at(cyl(.105,.105,.05,M(c)),0,-h*.35,0)); rev.add(o); obj.push(o); });
 const tube=new T.Group(); tube.position.set(0,3.1,.15); tube.rotation.x=-.45; g.add(tube); tube.add(at(cyl(.14,.14,1,D),0,.5,0)); tube.add(at(cyl(.17,.17,.25,D),0,1.1,0));
 const knobs=new T.Group(); knobs.position.set(0,1.35,-.6); g.add(knobs); [-.32,.32].forEach(x=>{ const k=cyl(.24,.24,.12,D); k.rotation.z=Math.PI/2; k.position.x=x; knobs.add(k); const k2=cyl(.15,.15,.12,C); k2.rotation.z=Math.PI/2; k2.position.x=x*1.38; knobs.add(k2); });
 g.userData={stage,rev,knobs,lamp}; return g; }
function slide(col){ const g=new T.Group(); g.add(box(1.3,.04,.42,GLASS('#e0f2fe',.55))); if(col){ const s=mesh(new T.CircleGeometry(.16,24),M(col,{transparent:true,opacity:.85})); s.rotation.x=-Math.PI/2; s.position.y=.025; g.add(s); } return g; }
function dropper(c,name){ const b=bottle(c,'#334155'); b.scale.setScalar(.6); return b; }

/* ===== 1.1 Жасуша ===== */
K.cell=function(el){ const {R}=base('cell'); if(!mountEl(el,{d:11,y:5.2,ly:1.6})) return;
 const mic=microscope(); mic.position.set(-3.2,0,-.3); mic.rotation.y=.35; R.add(mic); lbl(R,'Микроскоп',-3.4,4.3,-.3);
 const sl=slide(); const SL0=new T.Vector3(.6,.04,1.4); sl.position.copy(SL0); R.add(sl);
 const water=dropper('#7dd3fc'); water.position.set(1.9,0,-.6); R.add(water); lbl(R,'Су',1.9,1.35,-.6); pick(water,0);
 const onion=new T.Group(); onion.position.set(3.2,0,.6); R.add(onion); const om=M('#c084fc',{roughness:.5}); const oh=mesh(new T.SphereGeometry(.55,32,16,0,Math.PI*2,0,Math.PI/2),om); onion.add(oh); [.45,.35,.25].forEach(r=>{ const ring=mesh(new T.TorusGeometry(r,.025,8,40),M('#f5f0e6')); ring.rotation.x=Math.PI/2; ring.position.y=.01; onion.add(ring); }); const disc=mesh(new T.CircleGeometry(.55,40),M('#fbf5ea')); disc.rotation.x=-Math.PI/2; disc.position.y=.005; onion.add(disc); lbl(R,'Пияз',3.2,.95,.6); pick(onion,1);
 const iod=dropper('#8a4b16'); iod.position.set(4.3,0,-.6); R.add(iod); lbl(R,'Йод',4.3,1.35,-.6); pick(iod,2);
 const cover=box(.42,.015,.42,GLASS('#e0f2fe',.6)); cover.position.set(2.7,.01,2.1); R.add(cover); lbl(R,'Жабын шыны',2.7,.45,2.1,{h:.24}); pick(cover,3);
 const w=mesh(new T.SphereGeometry(.14,20,10),LIQ('#7dd3fc',.7),false); w.scale.y=.3; w.position.y=.03; w.visible=false; sl.add(w);
 const peel=mesh(new T.PlaneGeometry(.34,.22),M('#f5f0dc',{transparent:true,opacity:.9,side:T.DoubleSide})); peel.rotation.x=-Math.PI/2; peel.position.y=.05; peel.visible=false; sl.add(peel);
 const st={prep:0,mag:10,f:15,u:1,from:null}; const COVER0=cover.position.clone(); const U=mic.userData;
 E.tick=(t,dt)=>{ w.visible=st.prep>=1; peel.visible=st.prep>=2; peel.material.color.copy(lin(st.prep>=3?'#c98a3a':'#f5f0dc'));
  if(st.prep>=4){ cover.visible=false; } else cover.visible=true;
  if(st.prep>=4){ st.u=Math.min(1,st.u+dt*.8); const tgt=new T.Vector3(); U.stage.getWorldPosition(tgt); R.worldToLocal(tgt); tgt.y+=.06; sl.position.lerpVectors(SL0,tgt,ease(st.u)); sl.position.y+=Math.sin(ease(st.u)*Math.PI)*.8; sl.rotation.y=lerp(0,.35,ease(st.u)); }
  U.lamp.material.emissiveIntensity=st.prep>=4?2.2:0; U.rev.rotation.y+=((st.mag===40?2.1*2:0)-U.rev.rotation.y)*Math.min(1,dt*5); U.knobs.rotation.x=st.f*.08; };
 const cslip=new T.Mesh(new T.BoxGeometry(.4,.012,.4),GLASS('#e0f2fe',.6)); cslip.position.y=.07; cslip.visible=false; sl.add(cslip);
 E.api={ set(o){ if(o.prep!=null){ if(o.prep>=4&&st.prep<4) st.u=0; st.prep=o.prep; cslip.visible=o.prep>=4; } if(o.mag) st.mag=o.mag; if(o.f!=null) st.f=o.f; } }; };

/* ===== 1.2 Митоз & 4.1 қан жағындысы: микроскоп ===== */
function micScene(kind,el,slides){ const {R}=base(kind); if(!mountEl(el,{d:10,y:4.8,ly:1.7})) return;
 const mic=microscope(); mic.position.set(-2.2,0,0); mic.rotation.y=.45; R.add(mic); mic.userData.lamp.material.emissiveIntensity=2.2; lbl(R,'Микроскоп',-2.4,4.3,0);
 const objs={}; const st={view:slides[0][0],u:1,prev:null};
 slides.forEach(([id,name,col],i)=>{ const s=slide(col); s.position.set(.8+i*1.6,.04,1.6); R.add(s); s.userData.home=s.position.clone(); lbl(R,name,.8+i*1.6,.45,1.6,{h:.24}); pick(s,id); objs[id]=s; });
 const dish=new T.Group(); dish.position.set(1.6,0,-.8); R.add(dish); dish.add(at(cyl(.75,.75,.12,GLASS('#e0f2fe',.4)),0,.06,0));
 E.tick=(t,dt)=>{ st.u=Math.min(1,st.u+dt*.9); const tgt=new T.Vector3(); mic.userData.stage.getWorldPosition(tgt); R.worldToLocal(tgt); tgt.y+=.06;
  Object.entries(objs).forEach(([id,s])=>{ if(id===st.view){ s.position.lerpVectors(s.userData.from||s.userData.home,tgt,ease(st.u)); s.position.y+=Math.sin(ease(st.u)*Math.PI)*.7; s.rotation.y=lerp(0,.45,ease(st.u)); }
   else if(id===st.prev){ s.position.lerpVectors(tgt,s.userData.home,ease(st.u)); s.rotation.y=lerp(.45,0,ease(st.u)); } }); };
 E.api={ set(o){ if(o.view&&o.view!==st.view){ st.prev=st.view; st.view=o.view; st.u=0; } } }; st.u=0; return R; }
K.mitosis=function(el){ const R=micScene('mitosis',el,[['root','Тамырша ұшы','#c026d3']]); };
K.smear=function(el){ const R=micScene('smear',el,[['hum','Адам қаны','#dc2626'],['frog','Бақа қаны','#b91c1c']]); };

/* ===== 2.1 ДНҚ бөлу ===== */
K.dna=function(el){ const {R}=base('dna'); if(!mountEl(el,{d:10.5,y:5,ly:1.4})) return; R.scale.setScalar(.85);
 // mortar
 const mort=new T.Group(); mort.position.set(-4,0,.8); R.add(mort); const mm=M('#e2e8f0',{roughness:.6});
 mort.add(mesh(new T.LatheGeometry([[0,0],[.5,0],[.8,.25],[.9,.6],[.85,.62],[.75,.35],[0,.15]].map(p=>new T.Vector2(p[0],p[1])),40),mm));
 const ban=new T.Group(); ban.position.y=.35; mort.add(ban); for(let i=0;i<5;i++){ const b=capsule(.11,.25,M('#fde047',{roughness:.6})); b.rotation.z=Math.PI/2; b.position.set(-.25+i*.12,.05*(i%2),(i%3-1)*.15); ban.add(b); }
 const mash=mesh(new T.CylinderGeometry(.62,.55,.12,32),M('#fde68a',{roughness:.8})); mash.position.y=.42; mash.visible=false; mort.add(mash);
 const pest=new T.Group(); pest.position.set(.2,.5,0); mort.add(pest); pest.add(at(cyl(.06,.13,1.3,mm),0,.65,0)); pest.add(at(sph(.14,mm),0,0,0)); pest.rotation.z=-.4;
 lbl(R,'Келі + банан',-4,1.75,.8); pick(mort,0);
 // detergent & salt
 const soap=bottle('#22c55e','#166534'); soap.scale.setScalar(.7); soap.position.set(-2.2,0,-1); R.add(soap); lbl(R,'Жуғыш зат',-2.2,1.55,-1,{h:.24});
 const salt=new T.Group(); salt.position.set(-1.3,0,-1.2); R.add(salt); salt.add(at(cyl(.22,.22,.6,M('#f8fafc')),0,.3,0)); salt.add(at(cyl(.23,.23,.12,M('#94a3b8',{metalness:.6})),0,.66,0)); lbl(R,'Ас тұзы',-1.3,1.05,-1.2,{h:.24});
 pick(soap,1); pick(salt,1);
 // beaker with solution
 const bk=beaker(.55,1.1,'#fde68a',.01); bk.position.set(-1.9,0,.9); R.add(bk); const bl=bk.children[1]; bl.visible=false; lbl(R,'Ерітінді',-1.9,1.45,.9,{h:.24});
 // funnel + tube in stand
 const stand=new T.Group(); stand.position.set(.6,0,.4); R.add(stand); stand.add(at(box(.9,.08,.7,M('#7c3aed')),0,.04,0)); stand.add(at(box(.9,.08,.7,M('#7c3aed')),0,1.0,0)); [[-.38,-.28],[.38,-.28],[-.38,.28],[.38,.28]].forEach(([x,z])=>stand.add(at(cyl(.03,.03,1.0,M('#cbd5e1',{metalness:.8})),x,.5,z)));
 const tube=testTube(2.3,.24,'#fde68a',1.2); tube.position.y=.08; stand.add(tube); setLevel(tube,0);
 const fun=new T.Group(); fun.position.y=2.75; stand.add(fun); fun.add(mesh(new T.LatheGeometry([[.05,-.5],[.06,0],[.55,.5],[.58,.52]].map(p=>new T.Vector2(p[0],p[1])),32),GLASS('#eaf6ff',.35),false));
 const filt=mesh(new T.ConeGeometry(.5,.45,32,1,true),M('#fefce8',{side:T.DoubleSide,roughness:.9})); filt.rotation.x=Math.PI; filt.position.y=.28; fun.add(filt); lbl(R,'Сүзгі',.6,3.65,.4,{h:.24}); pick(fun,2); pick(stand,2);
 const alc=bottle('#bfdbfe','#1e3a8a'); alc.scale.setScalar(.72); alc.position.set(2.4,0,-.8); R.add(alc); lbl(R,'Суық спирт',2.4,1.55,-.8,{h:.24}); pick(alc,3);
 const frost=[]; for(let i=0;i<8;i++){ const f=sph(.03,M('#ffffff')); f.position.set(2.4+Math.cos(i)*.33,.3+i*.1,-.8+Math.sin(i)*.33); R.add(f); frost.push(f); }
 const alcL=mesh(new T.CylinderGeometry(.21,.21,.8,24),LIQ('#e0f2fe',.55),false); alcL.position.y=.08+.24+1.2*.6+.4; alcL.visible=false; stand.add(alcL);
 const thr=new T.Group(); thr.position.y=alcL.position.y-.35; thr.visible=false; stand.add(thr); for(let i=0;i<9;i++){ const c=new T.CatmullRomCurve3([0,1,2,3].map(j=>new T.Vector3(Math.sin(i+j)*.09,j*.18,Math.cos(i*1.7+j)*.09))); thr.add(mesh(new T.TubeGeometry(c,16,.012,6),M('#ffffff',{emissive:lin('#ffffff'),emissiveIntensity:.25}),false)); }
 const rod=cyl(.03,.03,2.2,GLASS('#e0f2fe',.7)); rod.position.set(3.4,1.1,.9); rod.rotation.z=.25; R.add(rod); lbl(R,'Шыны таяқша',3.6,2.4,.9,{h:.24}); pick(rod,4);
 const st={s:0,a:0,k:-1};
 E.tick=(t,dt)=>{ st.a+=dt; const a=st.a;
  if(st.k===0&&a<2){ pest.rotation.y=a*9; pest.position.x=.2+Math.sin(a*9)*.1; ban.scale.setScalar(Math.max(.01,1-a/1.5)); }
  if(st.s>=1){ ban.visible=a<1.5||st.k!==0?st.s<1:true; mash.visible=true; if(st.k!==0||a>1.5) ban.visible=false; }
  if(st.k===1&&a<1.8){ const u=Math.sin(Math.min(1,a/1.6)*Math.PI); soap.rotation.z=u*1.1; soap.position.x=-2.2+u*.2; salt.rotation.z=u*1.3; bl.visible=true; bl.scale.y=Math.max(.01,a/1.8); }
  if(st.s>=2){ bl.visible=true; bl.scale.y=Math.max(bl.scale.y,1); bl.position.y=.5; }
  if(st.k===2&&a<2.2){ const u=ease(Math.min(1,a/1.2)); bk.position.set(lerp(-1.9,-.1,u),lerp(0,2.5,u),lerp(.9,.4,u)); bk.rotation.z=-u*1.2; setLevel(tube,Math.min(1,Math.max(0,(a-1)/1.1))*.6); bl.scale.y=Math.max(.05,1-Math.max(0,a-1)); }
  if(st.k===2&&a>=2.2){ bk.position.set(-1.9,0,.9); bk.rotation.z=0; bl.scale.y=.1; }
  if(st.s>=3) setLevel(tube,.6);
  if(st.k===3&&a<2){ const u=Math.sin(Math.min(1,a/1.8)*Math.PI); alc.position.set(lerp(2.4,1.2,u),lerp(0,2.2,u),lerp(-.8,.4,u)); alc.rotation.z=u*1.9; }
  if(st.s>=4){ alcL.visible=true; thr.visible=true; const g=Math.min(1,st.k===3?a/2.5:1); thr.scale.set(1,Math.max(.05,g),1); thr.children.forEach((c,i)=>c.rotation.y=Math.sin(t*.7+i)*.2); }
  if(st.k===4){ const u=ease(Math.min(1,a/1.2)); rod.position.set(lerp(3.4,.6,u),lerp(1.1,2.2,u),lerp(.9,.4,u)); rod.rotation.z=lerp(.25,0,u); if(a>1.2){ rod.rotation.y=a*4; thr.position.y=lerp(alcL.position.y-.35,alcL.position.y+.3,Math.min(1,(a-1.2)/1.5)); thr.scale.x=thr.scale.z=Math.max(.35,1-(a-1.2)*.4); } }
  frost.forEach((f,i)=>f.visible=st.s<4); };
 E.api={ set(o){ if(o.s!=null&&o.s!==st.s){ st.k=o.s-1; st.s=o.s; st.a=0; } } }; };

/* ===== 2.2 Ақуыз биосинтезі ===== */
K.protein=function(el){ const {R}=base('protein'); if(!mountEl(el,{d:12,y:4.2,ly:2.2})) return;
 const G=new T.Group(); G.position.y=.3; R.add(G); const N=15, X=i=>-3.85+i*.55;
 const COL={'А':'#ef4444','Т':'#f59e0b','Г':'#22c55e','Ц':'#3b82f6','У':'#a855f7'};
 G.add(at(box(8.6,.06,.06,M('#64748b')),0,3.78,0)); G.add(at(box(8.6,.06,.06,M('#db2777')),0,2.02,0));
 const dna=[], rna=[]; const st={D:[],R:[],i:0,c:0,aa:[],u:1};
 for(let i=0;i<N;i++){ const d=box(.46,.46,.4,M('#93c5fd')); d.position.set(X(i),3.5,0); G.add(d); const s=label('?',{h:.3}); s.position.set(X(i),3.5,.28); G.add(s); dna.push({m:d,s});
  const r=box(.46,.46,.4,M('#f9a8d4',{transparent:true,opacity:.35})); r.position.set(X(i),2.3,0); G.add(r); const rs=label(' ',{h:.3}); rs.position.set(X(i),2.3,.28); rs.visible=false; G.add(rs); rna.push({m:r,s:rs}); }
 lbl(G,'ДНҚ',-4.6,4.15,0,{h:.28}); lbl(G,'иРНҚ',-4.6,1.65,0,{h:.28});
 const rib=new T.Group(); G.add(rib); const rm=M('#8b5cf6',{transparent:true,opacity:.55,roughness:.3}); const big=sph(.95,rm); big.scale.set(1.35,.8,.9); big.position.y=.75; rib.add(big); const sm=sph(.7,rm); sm.scale.set(1.4,.6,.9); sm.position.y=-.35; rib.add(sm); rib.position.set(X(1),2.25,0); rib.scale.setScalar(.62); rib.visible=false;
 const chain=new T.Group(); G.add(chain); const AAC=['#34d399','#fbbf24','#60a5fa','#f472b6','#a78bfa'];
 const trna=new T.Group(); G.add(trna); trna.add(at(box(.18,.9,.18,M('#16a34a')),0,.45,0)); trna.add(at(box(.7,.18,.18,M('#16a34a')),0,0,0)); const taa=sph(.28,M('#fbbf24')); taa.position.y=1.1; trna.add(taa); trna.visible=false;
 const tl=label('тРНҚ',{h:.26}); tl.position.set(.5,.6,0); trna.add(tl);
 E.tick=(t,dt)=>{ st.u=Math.min(1,st.u+dt*1.6);
  rna.forEach((r,i)=>{ const on=i<st.i; r.m.material.opacity=on?1:.3; r.s.visible=on; if(on&&i===st.i-1){ const k=Math.min(1,st.u*1.5); r.m.scale.setScalar(.4+.6*ease(k)); } });
  const tr=st.i>=N; rib.visible=tr; if(tr){ const cx=X(Math.min(st.c,4)*3+1); rib.position.x+=(cx-rib.position.x)*Math.min(1,dt*4); }
  trna.visible=tr&&st.c<5&&st.u<1; if(trna.visible){ trna.position.set(rib.position.x,lerp(-.6,.9,ease(st.u)),.5); trna.scale.setScalar(.7); }
  chain.children.forEach((c,i)=>{ c.position.x+=(rib.position.x-.1-(chain.children.length-1-i)*.6-c.position.x)*Math.min(1,dt*4); c.position.y=3.0+Math.sin(t*2+i)*.06; }); };
 E.api={ set(o){ if(o.D){ st.D=o.D; dna.forEach((d,i)=>{ setLabel(d.s,o.D[i],{h:.3,color:'#1e3a8a'}); d.m.material.color.copy(lin(COL[o.D[i]])); d.m.material.color.lerp(new T.Color(1,1,1),.45); }); }
  if(o.R) st.R=o.R;
  if(o.i!=null&&o.i!==st.i){ for(let i=st.i;i<o.i;i++){ setLabel(rna[i].s,st.R[i],{h:.3,color:'#831843'}); rna[i].m.material.color.copy(lin(COL[st.R[i]])).lerp(new T.Color(1,1,1),.4); } st.i=o.i; st.u=0; }
  if(o.c!=null&&o.c>st.c){ const name=o.aa[o.c-1]; if(name!=='СТОП'){ const g=new T.Group(); g.add(sph(.26,M(AAC[(o.c-1)%5]))); const s=label(name,{h:.22}); s.position.z=.35; g.add(s); g.position.set(rib.position.x,3.0,.3); chain.add(g); } taa.material.color.copy(lin(AAC[(o.c-1)%5])); st.c=o.c; st.u=0; } } }; };

/* ===== 3.2 Өт пен май ===== */
K.bile=function(el){ const {R}=base('bile'); if(!mountEl(el,{d:10,y:4.6,ly:1.6})) return;
 const rack=new T.Group(); rack.position.set(-.6,0,.4); R.add(rack); rack.add(at(box(2.6,.1,.8,M('#7c3aed')),0,.05,0)); rack.add(at(box(2.6,.1,.8,M('#7c3aed')),0,1.1,0)); [[-1.2,-.35],[1.2,-.35],[-1.2,.35],[1.2,.35]].forEach(([x,z])=>rack.add(at(cyl(.035,.035,1.1,M('#cbd5e1',{metalness:.8})),x,.55,z)));
 const mk=x=>{ const g=new T.Group(); g.position.set(x,.1,0); rack.add(g); const tt=testTube(2.6,.28,'#7dd3fc',1.3); g.add(tt); setLevel(tt,0);
  const oil=mesh(new T.CylinderGeometry(.25,.25,.32,24),LIQ('#facc15',.92),false); oil.visible=false; g.add(oil);
  const drops=new T.Group(); g.add(drops); for(let i=0;i<26;i++){ const d=sph(.035+Math.random()*.06,LIQ('#fde047',.95),10); d.userData.o=[Math.random()*2-1,Math.random(),Math.random()*2-1]; drops.add(d); } drops.visible=false;
  return {g,tt,oil,drops}; };
 const A=mk(-.6), Bt=mk(.6); lbl(R,'1 — бақылау',-1.2,3.3,.4,{h:.26}); lbl(R,'2 — өт қосылған',0,3.3,.4,{h:.26});
 const wb=bottle('#7dd3fc','#0369a1'); wb.scale.setScalar(.6); wb.position.set(2.2,0,-.6); R.add(wb); lbl(R,'Су',2.2,1.3,-.6,{h:.24});
 const ob=bottle('#facc15','#a16207'); ob.scale.setScalar(.6); ob.position.set(3.1,0,-.6); R.add(ob); lbl(R,'Май',3.1,1.3,-.6,{h:.24});
 const bb=bottle('#4d7c0f','#365314'); bb.scale.setScalar(.6); bb.position.set(2.6,0,1.1); R.add(bb); lbl(R,'Өт',2.6,1.3,1.1,{h:.24});
 const clock=new T.Group(); clock.position.set(-3.4,0,1); R.add(clock); clock.add(at(cyl(.5,.5,.18,M('#f8fafc')),0,.5,0)).children; clock.children[0].rotation.x=Math.PI/2; const hand=box(.04,.4,.03,M('#ef4444')); hand.position.set(0,.6,.1); clock.add(hand); clock.add(at(box(.15,.5,.15,M('#334155')),0,.12,0)); lbl(R,'⏱ Таймер',-3.4,1.35,1,{h:.24});
 pick(wb,0); pick(ob,0); pick(bb,1); pick(rack,2); pick(clock,3);
 const st={s:0,k:-1,a:0};
 const fill=(o,lev)=>{ setLevel(o.tt,lev); o.oil.visible=true; o.oil.position.y=.28+1.3*lev+.16; };
 E.tick=(t,dt)=>{ st.a+=dt; const a=st.a;
  if(st.s>=1){ const u=st.k===0?Math.min(1,a/1.2):1; [A,Bt].forEach(o=>{ setLevel(o.tt,.55*u); o.oil.visible=u>.6; o.oil.position.y=.28+1.3*.55*u+.16; }); if(st.k===0){ const p=Math.sin(Math.min(1,a/1.2)*Math.PI); wb.rotation.z=p*.9; ob.rotation.z=p*.9; } }
  if(st.k===1&&a<1.4){ const p=Math.sin(a/1.4*Math.PI); bb.position.set(lerp(2.6,.9,p),lerp(0,2.4,p),lerp(1.1,.4,p)); bb.rotation.z=p*1.8; Bt.tt.userData.liq.color.copy(lin('#7dd3fc')).lerp(lin('#4d7c0f'),Math.min(1,a/1.4)*.3); }
  const shaking=st.k===2&&a<1.6; [A,Bt].forEach((o,j)=>{ o.g.rotation.z=shaking?Math.sin(a*28+j)*.22:0; o.g.position.y=.1+(shaking?Math.abs(Math.sin(a*28))*.08:0); });
  if(st.s>=3){ // A: big drops → separate later; B: emulsion
   const sep=st.s>=4?Math.min(1,st.k===3?a/2:1):0;
   A.oil.visible=sep>.5; A.drops.visible=sep<.95; A.drops.children.forEach((d,i)=>{ const o=d.userData.o; d.scale.setScalar(1.4); d.position.set(o[0]*.16,lerp(.35+o[1]*.6,.95+.15*o[1],sep),o[2]*.16); });
   Bt.oil.visible=false; Bt.drops.visible=true; Bt.drops.children.forEach((d,i)=>{ const o=d.userData.o; d.scale.setScalar(.55); d.position.set(o[0]*.18,.35+o[1]*.75+Math.sin(t+i)*.01,o[2]*.18); }); Bt.tt.userData.liq.color.copy(lin('#fef9c3')); }
  if(st.k===3) hand.rotation.z=-a*3; };
 E.api={ set(o){ if(o.s!=null&&o.s!==st.s){ st.k=o.s-1; st.s=o.s; st.a=0; } } }; };

/* ===== 5.1 Нефрон ===== */
K.kidney=function(el){ const {R}=base('kidney'); if(!mountEl(el,{d:12.5,y:5.6,ly:1.6})) return;
 const G=new T.Group(); G.position.set(.2,.3,0); G.scale.setScalar(.72); R.add(G);
 const cap=mesh(new T.SphereGeometry(1,40,24,0,Math.PI*2,0,Math.PI*.78),new T.MeshPhysicalMaterial({color:lin('#fda4af'),transparent:true,opacity:.35,side:T.DoubleSide,roughness:.2,clearcoat:1,depthWrite:false}),false); cap.rotation.z=Math.PI/2; cap.position.set(-3.5,2.4,0); G.add(cap);
 const glom=new T.Group(); glom.position.copy(cap.position); G.add(glom); for(let i=0;i<5;i++){ const k=mesh(new T.TorusKnotGeometry(.32,.07,90,10,2+i%2,3+i%3),M('#dc2626',{roughness:.35})); k.rotation.set(i,i*2,i*.5); glom.add(k); }
 const art=new T.CatmullRomCurve3([[-6,3.3,0],[-4.6,2.7,0],[-3.6,2.5,0]].map(p=>new T.Vector3(...p))); G.add(mesh(new T.TubeGeometry(art,20,.13,10),M('#ef4444')));
 const eff=new T.CatmullRomCurve3([[-3.6,2.3,0],[-4.6,1.6,.3],[-4,.6,.6],[-1.5,.2,.9],[1,.5,.9],[3,1.4,.9],[4.6,.6,.9],[6,.3,.9]].map(p=>new T.Vector3(...p))); G.add(mesh(new T.TubeGeometry(eff,80,.09,8),M('#2563eb',{transparent:true,opacity:.75})));
 const tub=new T.CatmullRomCurve3([[-2.6,2.4,0],[-1.6,3.3,0],[-.4,2.6,0],[.4,1.2,0],[1.4,.5,0],[2.4,1.6,0],[3.2,3.0,0],[4.2,2.4,0],[4.6,1,0],[4.6,-.3,0]].map(p=>new T.Vector3(...p)));
 G.add(mesh(new T.TubeGeometry(tub,120,.26,14),new T.MeshPhysicalMaterial({color:lin('#fbbf24'),transparent:true,opacity:.4,roughness:.25,clearcoat:.8,depthWrite:false}),false));
 lbl(G,'Капсула + шумақ',-3.5,3.8,0,{h:.28}); lbl(G,'Ирек өзекшелер',.5,3.6,0,{h:.28}); lbl(G,'Қан капиллярлары',2.3,.05,1.3,{h:.26}); lbl(G,'Соңғы несеп ↓',4.6,-.2,.6,{h:.26}); lbl(G,'Қан',-5.8,3.8,0,{h:.24});
 const TYPES=[['w','#38bdf8',1,1],['g','#f472b6',1,1],['s','#f8fafc',1,1],['u','#a3e635',1,0],['p','#f59e0b',0,0],['r','#dc2626',0,0]];
 const parts=[]; TYPES.forEach(([k,c,f,ra],j)=>{ for(let n=0;n<4;n++){ const p=sph(k==='r'?.13:k==='p'?.11:.08,M(c,{emissive:lin(c),emissiveIntensity:.15}),12); p.userData={k,f,ra,o:Math.random(),n}; G.add(p); parts.push(p); } });
 const leg=new T.Group(); leg.position.set(-5.6,-.05,1.6); G.add(leg); [['Су','#38bdf8'],['Глюкоза','#f472b6'],['Тұз','#f8fafc'],['Мочевина','#a3e635'],['Ақуыз','#f59e0b'],['Эритроцит','#dc2626']].forEach(([n,c],i)=>{ const s=label(n,{h:.22,dot:c}); s.position.set((i%3)*1.25,-(i/3|0)*.32,0); leg.add(s); });
 const st={ph:0};
 E.tick=(t)=>{ parts.forEach(p=>{ const u=p.userData; const k=((t*.12+u.o)%1);
  if(st.ph===0||!u.f){ // circulate in blood: afferent → glomerulus → efferent
   if(k<.3){ p.position.copy(art.getPoint(k/.3)); } else if(k<.4){ const a=(k-.3)/.1*6.28; p.position.set(-3.5+Math.cos(a+u.n)*.35,2.4+Math.sin(a+u.n)*.35,Math.sin(a)*.2); } else p.position.copy(eff.getPoint((k-.4)/.6)); }
  else if(st.ph>=2&&u.ra&&!(u.k==='w'&&u.n===0)){ // reabsorbed: along tubule first half, then jump to capillary
   if(k<.45) p.position.copy(tub.getPoint(k*.9)); else { const a=tub.getPoint(.4), b=eff.getPoint(.55+(k-.45)*.8); p.position.lerpVectors(a,b,Math.min(1,(k-.45)*4)); } }
  else p.position.copy(tub.getPoint(k)); p.position.y+=Math.sin(t*3+u.o*9)*.03; }); };
 E.api={ set(o){ if(o.ph!=null) st.ph=o.ph; } }; };

/* ===== 5.2 Тері сезімталдығы ===== */
K.skin=function(el){ const {R}=base('skin'); if(!mountEl(el,{d:12.5,y:5,ly:2.5})) return;
 const sk=M(SKIN,{roughness:.55}); const body=new T.Group(); body.position.set(-1.2,0,0); R.add(body);
 const torso=capsule(.75,1.6,sk); torso.position.y=1.5; torso.scale.set(1,1,.6); body.add(torso); body.add(at(sph(.55,sk),0,4.4,0)); body.add(at(cyl(.2,.25,.4,sk),0,3.75,0));
 [-1,1].forEach(sd=>{ const leg=capsule(.28,1.3,sk); leg.position.set(sd*.38,.15,0); body.add(leg); });
 const armL=new T.Group(); armL.position.set(-.95,3.4,0); body.add(armL); const up=capsule(.22,1.3,sk); up.rotation.z=Math.PI-.35; armL.add(up);
 const fore=new T.Group(); fore.position.set(-.45,-1.22,0); armL.add(fore); const fa=capsule(.19,1.2,sk); fa.rotation.z=Math.PI-.1; fore.add(fa);
 const hand=new T.Group(); hand.position.set(-.12,-1.3,0); fore.add(hand); hand.add(at(box(.42,.5,.16,sk),0,-.25,0)); for(let i=0;i<4;i++){ const f=capsule(.055,.32,sk); f.rotation.z=Math.PI; f.position.set(-.15+i*.1,-.5,0); hand.add(f); } const th=capsule(.06,.25,sk); th.rotation.z=Math.PI*.75; th.position.set(.2,-.2,0); hand.add(th);
 const armR=armL.clone(); armR.position.x=.95; armR.scale.x=-1; body.add(armR);
 body.updateMatrixWorld(true);
 const ZP={fing:[hand,new T.Vector3(-.15,-.85,.08)],palm:[hand,new T.Vector3(0,-.25,.1)],fore:[fore,new T.Vector3(-.06,-.6,.2)],arm:[armL,new T.Vector3(-.2,-.55,.22)],back:[body,new T.Vector3(.35,2.6,-.48)]};
 const marks={}; const zp=id=>{ const [o,v]=ZP[id]; o.updateMatrixWorld(true); const w=v.clone().applyMatrix4(o.matrixWorld); return R.worldToLocal(w); };
 Object.keys(ZP).forEach(id=>{ const m=sph(.11,M('#f43f5e',{emissive:lin('#f43f5e'),emissiveIntensity:.4}),16); m.position.copy(zp(id)); R.add(m); marks[id]=m; pick(m,id); });
 const names={fing:'Саусақ ұшы',palm:'Алақан',fore:'Білек',arm:'Иық',back:'Арқа'}; Object.keys(names).forEach(id=>{ const p=zp(id); lbl(R,names[id],p.x+(id==='back'?.95:-1.05),p.y,p.z,{h:.24}); });
 // caliper
 const cal=new T.Group(); R.add(cal); const cm=M('#475569',{metalness:.7,roughness:.25}); cal.add(at(sph(.08,cm),0,0,0)); const l1=new T.Group(), l2=new T.Group(); cal.add(l1); cal.add(l2); [l1,l2].forEach(l=>{ l.add(at(cyl(.025,.01,1.2,cm),0,-.6,0)); });
 const res=label(' ',{h:.34}); res.visible=false; R.add(res);
 const st={z:null,d:20,last:0,rec:{},u:1};
 E.tick=(t,dt)=>{ st.u=Math.min(1,st.u+dt*1.4); Object.entries(marks).forEach(([id,m])=>{ const on=st.z===id; m.material.color.copy(lin(on?'#06b6d4':st.rec[id]?'#10b981':'#f43f5e')); m.material.emissive.copy(m.material.color); m.scale.setScalar(on?1.3+Math.sin(t*5)*.15:1); });
  const half=Math.atan2(st.d*.012,1.2); l1.rotation.z=half; l2.rotation.z=-half;
  if(st.z){ const p=zp(st.z); const away=p.clone().add(new T.Vector3(2.2,1.2,st.z==='back'?-1:1)); const touch=p.clone().add(new T.Vector3(0,1.22,0)); const k=st.last?Math.sin(Math.min(1,st.u)*Math.PI):0; cal.position.lerpVectors(away,touch,st.last?Math.min(1,st.u*2.5):0); if(st.last&&st.u>.4){ cal.position.copy(touch); } cal.visible=true;
   res.visible=!!st.last&&st.u>.35; if(res.visible) res.position.set(p.x+1.6,p.y+1.6,p.z); } else cal.visible=false; };
 E.api={ set(o){ if('z' in o&&o.z!==st.z){ st.z=o.z; st.last=0; } if(o.d!=null) st.d=o.d; if(o.last===0) st.last=0; if(o.touch){ st.last=o.last; st.u=0; setLabel(res,o.last===2?'«Екі нүкте!»':'«Бір нүкте»',{h:.34,color:o.last===2?'#059669':'#e11d48'}); } if(o.rec) st.rec=o.rec; } }; };

/* ===== 6.1 Сүйек құрамы ===== */
function boneMesh(col){ const g=new T.Group(); const m=M(col,{roughness:.7}); const segs=[]; for(let i=0;i<6;i++){ const s=new T.Group(); const c=cyl(.11,.11,.22,m,16); c.rotation.z=Math.PI/2; c.position.x=.11; s.add(c); segs.push(s); if(i===0) g.add(s); else segs[i-1].add(s); s.position.x=i?.22:-.66; }
 const kn=(p,x)=>{ [-.07,.07].forEach(z=>{ const k=sph(.15,m,16); k.position.set(x,0,z); p.add(k); }); }; kn(segs[0],-.02); kn(segs[5],.24); g.userData={segs,m}; return g; }
K.bone=function(el){ const {R}=base('bone'); if(!mountEl(el,{d:10,y:4.8,ly:1.2})) return;
 const bk=beaker(.85,1.6,'#bbf7d0',1.1); bk.position.set(-3,0,-.3); R.add(bk); lbl(R,'HCl ерітіндісі',-3,2.1,-.3,{h:.26}); pick(bk,'o0');
 const lamp=new T.Group(); lamp.position.set(2.8,0,-.6); R.add(lamp); lamp.add(mesh(new T.LatheGeometry([[0,0],[.45,0],[.5,.2],[.4,.6],[.12,.75],[.12,.85]].map(p=>new T.Vector2(p[0],p[1])),32),GLASS('#dbeafe',.5),false)); lamp.add(at(cyl(.38,.38,.35,LIQ('#bfdbfe',.6)),0,.2,0)); lamp.add(at(cyl(.03,.03,.25,M('#f8fafc')),0,.95,0));
 const flame=mesh(new T.ConeGeometry(.16,.6,20),new T.MeshStandardMaterial({color:lin('#fb923c'),emissive:lin('#f97316'),emissiveIntensity:2,transparent:true,opacity:.85})); flame.position.y=1.38; lamp.add(flame); lbl(R,'Спирт шамы',2.8,2.2,-.6,{h:.26}); pick(lamp,'o1');
 const B={nat:boneMesh(BONE),acid:boneMesh('#fde7c8'),burn:boneMesh('#e5e7eb')}; const home={nat:[-1.6,.2,1.6],acid:[0,.2,1.6],burn:[1.6,.2,1.6]};
 const tray=box(5,.08,1.1,M('#cbd5e1',{metalness:.4})); tray.position.set(0,.04,1.6); R.add(tray);
 Object.entries(B).forEach(([k,b])=>{ b.position.set(...home[k]); R.add(b); pick(b,'bend:'+k); }); lbl(R,'Табиғи',-1.6,.75,1.6,{h:.22}); lbl(R,'HCl-дегі',0,.75,1.6,{h:.22}); lbl(R,'Күйдірілген',1.6,.75,1.6,{h:.22});
 const crumbs=new T.Group(); R.add(crumbs); for(let i=0;i<22;i++){ const c=sph(.04+Math.random()*.05,M('#9ca3af'),8); c.userData.v=new T.Vector3(Math.random()-.5,Math.random()*.8,Math.random()-.5); crumbs.add(c); } crumbs.visible=false;
 const ham=new T.Group(); ham.add(at(cyl(.04,.04,1.1,M('#92400e')),0,.55,0)); ham.add(at(box(.45,.2,.2,M('#475569',{metalness:.7})),0,1.1,0)); ham.visible=false; R.add(ham);
 const st={s:0,k:-1,a:0,fx:null,fa:0,broken:false};
 E.tick=(t,dt)=>{ st.a+=dt; st.fa+=dt; const a=st.a; flame.scale.set(1+Math.sin(t*20)*.08,1+Math.sin(t*13)*.12,1); flame.visible=true;
  // acid: bone sits in beaker
  if(st.s===0){ B.acid.position.set(...home.acid); }
  if(st.k===0&&a<2.5){ const u=ease(Math.min(1,a/1)); B.acid.position.set(lerp(home.acid[0],-3,u),lerp(.2,.6,u)+Math.sin(u*Math.PI)*1.2,lerp(1.6,-.3,u)); if(a>1){ const u2=ease(Math.min(1,(a-1.5)/1)); if(a>1.5) B.acid.position.set(lerp(-3,home.acid[0],u2),lerp(.6,.2,u2)+Math.sin(u2*Math.PI)*1.2,lerp(-.3,1.6,u2)); } }
  if(st.k===1&&a<2.6){ const u=ease(Math.min(1,a/.9)); B.burn.position.set(lerp(home.burn[0],2.8,u),lerp(.2,1.75,u),lerp(1.6,-.6,u)); const c=Math.min(1,a/2); B.burn.userData.m.color.copy(lin('#e5e7eb')).lerp(lin('#6b7280'),c); if(a>1.7){ const u2=ease(Math.min(1,(a-1.7)/.8)); B.burn.position.set(lerp(2.8,home.burn[0],u2),lerp(1.75,.2,u2),lerp(-.6,1.6,u2)); } }
  if(st.s>=2&&!(st.k===1&&a<2.6)) B.burn.userData.m.color.copy(lin('#6b7280'));
  // effects
  const fx=st.fx; const fa=st.fa; ham.visible=false;
  Object.entries(B).forEach(([k,b])=>{ const bend=fx&&fx.m==='bend'&&fx.k===k&&k==='acid'?Math.sin(Math.min(1,fa/1)*Math.PI)*.32:0; b.userData.segs.forEach((s,i)=>{ if(i) s.rotation.z=bend; }); b.rotation.z=fx&&fx.k===k&&fx.m==='bend'&&k!=='acid'?Math.sin(fa*40)*.03:0; });
  if(fx&&fx.m==='hit'&&fa<1){ ham.visible=true; const h=home[fx.k]; ham.position.set(h[0]+.55,.2,h[2]); ham.rotation.z=lerp(.9,-.15,ease(Math.min(1,fa/.35))); if(fx.k==='burn'&&fa>.35&&!st.broken){ st.broken=true; crumbs.visible=true; crumbs.children.forEach(c=>{ c.position.set(h[0]+(Math.random()-.5)*.8,.25,h[2]+(Math.random()-.5)*.2); }); } }
  if(st.broken){ B.burn.visible=false; crumbs.children.forEach(c=>{ if(c.position.y>.1){ c.position.addScaledVector(c.userData.v,dt*1.5); c.userData.v.y-=dt*2; } else c.position.y=.1; }); } };
 E.api={ set(o){ if(o.s!=null&&o.s!==st.s){ st.k=o.s-1; st.s=o.s; st.a=0; } if(o.fx){ st.fx=o.fx; st.fa=0; } } }; };

/* ===== 6.2 Бұлшық ет шаршауы ===== */
K.fatigue=function(el){ const {R}=base('fatigue'); if(!mountEl(el,{d:10.5,y:4.6,ly:2.6})) return;
 const sk=M(SKIN,{roughness:.55}); const sh=new T.Group(); sh.position.set(-1.6,4.3,0); R.add(sh); sh.add(at(sph(.42,sk),0,0,0));
 const up=capsule(.33,2.2,sk); up.rotation.z=Math.PI; sh.add(up);
 const bic=sph(.36,M('#ef4444',{roughness:.4,transparent:true,opacity:.92}),24); bic.position.set(0,-1.15,.22); sh.add(bic); lbl(R,'Бицепс',-.2,3,.8,{h:.26});
 const el2=new T.Group(); el2.position.set(0,-2.2,0); el2.rotation.z=-1.35; sh.add(el2); el2.add(sph(.33,sk)); const fa=capsule(.28,2,sk); fa.rotation.x=-Math.PI/2; fa.rotation.z=0; fa.position.set(0,0,0); fa.rotation.set(0,0,-Math.PI/2); el2.add(fa);
 const db=new T.Group(); db.position.set(2.35,0,0); el2.add(db); db.add(at(cyl(.07,.07,1.1,M('#334155',{metalness:.7})),0,0,0)); db.children[0].rotation.x=Math.PI/2; [-.5,.5].forEach(z=>{ const w=cyl(.32,.32,.22,M('#1f2937',{metalness:.5})); w.rotation.x=Math.PI/2; w.position.z=z; db.add(w); });
 const tl=label('10',{h:.6,color:'#4f46e5'}); tl.position.set(3,4.2,0); R.add(tl); const el3=label('Күш: 100%',{h:.3}); el3.position.set(3,3.4,0); R.add(el3);
 const bar=new T.Group(); bar.position.set(1.9,2.9,0); R.add(bar); bar.add(at(box(2.2,.16,.1,M('#e2e8f0')),1.1,0,0)); const fill=box(2.2,.18,.12,M('#10b981',{emissive:lin('#10b981'),emissiveIntensity:.3})); fill.position.x=1.1; bar.add(fill);
 const st={h:0,E:100,left:10,run:0,res:0,lastE:-1,lastL:-1,txt:''};
 E.tick=(t,dt)=>{ el2.rotation.z+=(-1.35+(st.h/40)*2.2-el2.rotation.z)*Math.min(1,dt*14); const c=(el2.rotation.z+1.35)/2.2; bic.scale.set(1+c*.45,1-c*.2,1+c*.45); bic.position.y=-1.15+c*.25;
  const e=Math.round(st.E); if(e!==st.lastE){ st.lastE=e; setLabel(el3,'Күш: '+e+'%',{h:.3}); fill.scale.x=Math.max(.01,st.E/100); fill.position.x=1.1*fill.scale.x; fill.material.color.copy(lin(st.E>50?'#10b981':st.E>25?'#f59e0b':'#ef4444')); fill.material.emissive.copy(fill.material.color); }
  const txt=st.run?String(Math.max(0,Math.ceil(st.left))):st.res?(st.rest==='act'?'🔄 ':'🪑 ')+Math.max(0,Math.ceil(st.left)):'⏱'; if(txt!==st.txt){ st.txt=txt; setLabel(tl,txt,{h:.6,color:st.res?'#059669':'#4f46e5'}); } };
 E.api={ set(o){ Object.assign(st,o); } }; };

/* ===== 6.3 Буындар ===== */
K.joint=function(el){ const {R}=base('joint'); if(!mountEl(el,{d:9.5,y:4,ly:2})) return;
 const sk=M(SKIN,{roughness:.55,transparent:true,opacity:.55,depthWrite:false}), bn=M(BONE,{roughness:.6}), jm=new T.MeshPhysicalMaterial({color:lin('#38bdf8'),transparent:true,opacity:.55,roughness:.15,clearcoat:1});
 const G=new T.Group(); G.position.set(-.6,2,0); R.add(G); const piv=new T.Group(); G.add(piv);
 const fixed=new T.Group(), mov=new T.Group(); G.add(fixed); piv.add(mov);
 const ball=sph(.32,jm,32); G.add(ball);
 const gon=new T.Group(); G.add(gon); const gm=M('#7c3aed',{metalness:.4,roughness:.3}); const arm1=box(2.4,.06,.06,gm); arm1.position.x=1.2; gon.add(arm1); const g2=new T.Group(); gon.add(g2); const arm2=box(2.4,.06,.06,gm); arm2.position.x=1.2; g2.add(arm2);
 let arc=null; const al=label('0°',{h:.5,color:'#4c1d95'}); R.add(al); const jl=label(' ',{h:.34}); jl.position.set(0,4.6,0); R.add(jl); const warn=label('⛔ Шек: бұдан әрі бүгілмейді',{h:.28,color:'#ef4444'}); warn.position.set(0,.5,1.5); warn.visible=false; R.add(warn);
 const st={j:null,a:0,lim:180,cur:0,built:null};
 const seg=(len,r,dir)=>{ const g=new T.Group(); const b=cyl(r*.45,r*.45,len,bn,16); b.rotation.z=Math.PI/2; b.position.x=dir*len/2; g.add(b); const s=cyl(r,r,len,sk,20); s.rotation.z=Math.PI/2; s.position.x=dir*len/2; g.add(s); return g; };
 const build=j=>{ [fixed,mov].forEach(g=>{ while(g.children.length) g.remove(g.children[0]); });
  if(j==='sh'){ fixed.add(at(box(1.6,2.6,.9,sk),-.95,-1.1,0)); const a=seg(2.4,.3,1); a.rotation.z=-Math.PI/2; mov.add(a); }
  else if(j==='wr'){ fixed.add(seg(2.6,.28,-1)); const h=new T.Group(); h.add(at(box(1,.22,.7,sk),.55,0,0)); h.add(at(box(.6,.1,.5,bn),.4,0,0)); mov.add(h); }
  else { fixed.add(seg(2.6,j==='knee'?.38:.3,-1)); mov.add(seg(2.4,j==='knee'?.33:.26,1)); }
  ball.scale.setScalar(j==='sh'?1.15:j==='knee'?1.2:j==='wr'?.75:.9); };
 E.tick=(t,dt)=>{ if(!st.j){ G.visible=false; return; } G.visible=true; if(st.built!==st.j){ st.built=st.j; build(st.j); }
  const tgt=Math.min(st.a,st.lim); st.cur+=(tgt-st.cur)*Math.min(1,dt*8); const sgn=st.j==='knee'?-1:1; const base=st.j==='sh'?-90:0;
  piv.rotation.z=sgn*st.cur*Math.PI/180; gon.rotation.z=base*Math.PI/180; g2.rotation.z=sgn*st.cur*Math.PI/180;
  if(arc){ gon.remove(arc); arc.geometry.dispose(); } const ang=Math.max(.01,st.cur*Math.PI/180); arc=mesh(new T.TorusGeometry(1.1,.035,8,64,ang),M(st.a>st.lim?'#ef4444':'#a855f7'),false); if(sgn<0) arc.rotation.x=Math.PI; gon.add(arc);
  const mid=(base+sgn*st.cur/2)*Math.PI/180; al.position.set(G.position.x+Math.cos(mid)*1.8,G.position.y+Math.sin(mid)*1.8,.3); setLabelCached(Math.round(tgt)+'°');
  warn.visible=st.a>st.lim+2; };
 let lastTxt=''; const setLabelCached=s=>{ if(s!==lastTxt){ lastTxt=s; setLabel(al,s,{h:.5,color:'#4c1d95'}); } };
 const NAMES={elb:'Шынтақ буыны — блок тәрізді',knee:'Тізе буыны',sh:'Иық буыны — шар тәрізді',wr:'Білезік буыны — эллипс тәрізді'};
 E.api={ set(o){ if(o.j&&o.j!==st.j){ st.j=o.j; st.cur=0; setLabel(jl,(o.jn||o.j),{h:.34}); } if(o.a!=null) st.a=o.a; if(o.lim) st.lim=o.lim; } }; };
})();
