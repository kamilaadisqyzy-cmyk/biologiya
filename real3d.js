/* Realistic anatomy models (Z-Anatomy / BodyParts3D, CC BY-SA 4.0) — loaded from m3d/*.bin */
(function(){
const T=()=>window.THREE;
const NAMES=['kidney','lungs','digest','skeleton','muscle','joint'];
const DATA={}, PROM={}, FAIL={};
function parse(buf){ const THREE=T(); const dv=new DataView(buf); const hl=dv.getUint32(0,true);
 const head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))); const base=4+hl;
 head.parts.forEach(p=>{ const q=new Int16Array(buf,base+p.pos,p.v*3), pos=new Float32Array(p.v*3); for(let i=0;i<pos.length;i++) pos[i]=q[i]/32767*2;
  const nq=new Int8Array(buf,base+p.nrm,p.v*4), nrm=new Float32Array(p.v*3); for(let i=0;i<p.v;i++){ nrm[i*3]=nq[i*4]/127; nrm[i*3+1]=nq[i*4+1]/127; nrm[i*3+2]=nq[i*4+2]/127; }
  const idx=p.i32?new Uint32Array(buf.slice(base+p.idx,base+p.idx+p.i*4)):new Uint16Array(buf.slice(base+p.idx,base+p.idx+p.i*2));
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nrm,3)); g.setIndex(new THREE.BufferAttribute(idx,1));
  g.computeBoundingBox(); g.computeBoundingSphere(); p.geo=g; });
 return head; }
const WAIT={};
window.__M3D=(n,b64)=>{ try{ const bin=atob(b64), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); DATA[n]=parse(u.buffer); }catch(e){ FAIL[n]=1; console.warn('m3d',n,e); } if(WAIT[n]) WAIT[n](); };
function load(n){ if(DATA[n]) return Promise.resolve(DATA[n]); if(!PROM[n]) PROM[n]=new Promise(res=>{ WAIT[n]=res; const s=document.createElement('script'); s.src='m3d/'+n+'.js'; s.async=true; s.onerror=()=>{ FAIL[n]=1; res(); }; document.head.appendChild(s); setTimeout(()=>{ if(!DATA[n]){ FAIL[n]=1; res(); } },45000); }); return PROM[n]; }

/* ---------- helpers ---------- */
const BONE=new Set(['bone','sk','sp','rib','st','cl','sca','hum','fa','hand','pel','fem','pat','tib','foot','ub','lb','fib','teeth','lar']);
function mat(p){ const THREE=T(); const bone=BONE.has(p.key);
 const m=new THREE.MeshPhysicalMaterial({color:new THREE.Color(p.color),roughness:p.rough!=null?p.rough:bone?.62:.38,metalness:0,clearcoat:bone?.08:.55,clearcoatRoughness:bone?.6:.28,
  emissive:new THREE.Color(p.color),emissiveIntensity:.06,vertexColors:!!p.vc});
 if(p.opacity!=null){ m.transparent=true; m.opacity=p.opacity; m.depthWrite=false; m.side=THREE.DoubleSide; }
 if(p.clip) m.side=THREE.DoubleSide;
 return m; }
/* subtle colour variation + whitish tendons at the ends of muscles */
function paint(geo,hex,opt){ const THREE=T(); const c=new THREE.Color(hex), tc=new THREE.Color('#efe7da'), P=geo.attributes.position, n=P.count, col=new Float32Array(n*3);
 const bb=geo.boundingBox, y0=bb.min.y, h=bb.max.y-bb.min.y||1; const k=new THREE.Color();
 for(let i=0;i<n;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i); const nz=.93+.07*Math.sin(x*41+y*17)*Math.sin(z*37-y*23);
  k.copy(c).multiplyScalar(nz);
  if(opt&&opt.tendon){ const u=(y-y0)/h; const e=Math.max(0,Math.max(.1-u,u-.9))/.1; if(e>0) k.lerp(tc,Math.min(1,e*1.6)); }
  if(opt&&opt.fibers){ k.multiplyScalar(.94+.06*Math.sin((x*7+z*5)*60)); }
  k.convertSRGBToLinear(); col[i*3]=k.r; col[i*3+1]=k.g; col[i*3+2]=k.b; }
 geo.setAttribute('color',new THREE.BufferAttribute(col,3)); }
function sprite(text,o){ const THREE=T(); o=o||{}; const c=document.createElement('canvas'), x=c.getContext('2d'); const fs=44, pad=26;
 x.font=`800 ${fs}px Nunito, sans-serif`; const lines=String(text).split('\n'); const w=Math.ceil(Math.max(...lines.map(l=>x.measureText(l).width)))+pad*2, h=lines.length*(fs+10)+pad*1.4;
 c.width=w; c.height=h; x.fillStyle=o.bg||'rgba(255,255,255,.95)'; const r=22; x.beginPath(); x.moveTo(r,0); x.arcTo(w,0,w,h,r); x.arcTo(w,h,0,h,r); x.arcTo(0,h,0,0,r); x.arcTo(0,0,w,0,r); x.fill();
 x.strokeStyle=o.border||'#7c3aed'; x.lineWidth=5; x.stroke(); x.fillStyle=o.color||'#1e1b4b'; x.font=`800 ${fs}px Nunito, sans-serif`; x.textBaseline='top';
 lines.forEach((l,i)=>{ if(i===0&&o.title){ x.fillStyle=o.title; } else x.fillStyle=o.color||'#1e1b4b'; x.fillText(l,pad,pad*.7+i*(fs+10)); });
 const tx=new THREE.CanvasTexture(c); tx.encoding=THREE.sRGBEncoding; tx.anisotropy=4;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,depthWrite:false,transparent:true,sizeAttenuation:!o.screen})); const H=(o.h||.26)*lines.length; s.scale.set(H*w/h,H,1); s.renderOrder=20; s.userData.noPick=1; return s; }
function box(m){ m.updateMatrixWorld(true); return new (T().Box3)().setFromObject(m); }
function ctrBtns(items){ return items.map(([k,label,on])=>`<button data-k="${k}" class="${on?'on':''}">${label}</button>`).join(''); }

function assemble(n){ const THREE=T(); const D=DATA[n]; const g=new THREE.Group(); const M={};
 D.parts.forEach(p=>{ const geo=p.geo.clone(); const opt={tendon:p.tendon,fibers:p.tendon};
  paint(geo,p.color,opt); const m=new THREE.Mesh(geo,mat(Object.assign({},p,{vc:1}))); m.material.color.set('#ffffff'); m.material.emissive.set(p.color);
  m.name=p.key; m.castShadow=!p.opacity; m.receiveShadow=true; if(p.opacity!=null) m.renderOrder=5; g.add(m); M[p.key]=m; });
 return {g,M}; }


function stripes(c1,c2,n){ const THREE=T(); const c=document.createElement('canvas'); c.width=8; c.height=64; const x=c.getContext('2d'); x.fillStyle=c1; x.fillRect(0,0,8,64); x.fillStyle=c2; for(let i=0;i<4;i++) x.fillRect(0,i*16,8,6);
 const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,n); t.encoding=THREE.sRGBEncoding; return t; }
function makeInset(){ const THREE=T(); const g=new THREE.Group(); g.updateMatrix();
 const red=(n)=>new THREE.MeshPhysicalMaterial({color:new THREE.Color('#ffffff'),map:stripes('#c23b3b','#8e2230',n),roughness:.4,clearcoat:.4});
 const cyl=(r,y0,y1,m,seg=24)=>{ const h=y1-y0; const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg,1,false),m); o.position.y=(y0+y1)/2; return o; };
 // level 1: piece of muscle wrapped in fascia, bundles inside
 const fas=cyl(.46,-.1,.9,new THREE.MeshPhysicalMaterial({color:new THREE.Color('#f5ece4'),transparent:true,opacity:.32,roughness:.3,depthWrite:false,side:THREE.DoubleSide}),40); g.add(fas);
 const peri=new THREE.MeshStandardMaterial({color:new THREE.Color('#f3e3dc'),roughness:.6});
 const P=[[0,0]]; for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; P.push([Math.cos(a)*.27,Math.sin(a)*.27]); }
 P.forEach(([x,z],i)=>{ if(i===0) return; const b=cyl(.13,-.08,.88,red(6)); b.position.x=x; b.position.z=z; g.add(b); const sh=cyl(.135,-.08,.88,new THREE.MeshStandardMaterial({color:new THREE.Color('#f6e7e0'),transparent:true,opacity:.25,depthWrite:false})); sh.position.x=x; sh.position.z=z; g.add(sh); });
 // level 2: central bundle pulled out
 const bun=cyl(.13,-.65,.88,red(8)); g.add(bun);
 // level 3: fibres of the bundle
 const fibs=new THREE.Group(); g.add(fibs); let fib=null;
 [[0,0],[.075,0],[-.075,0],[.037,.065],[-.037,.065],[.037,-.065],[-.037,-.065]].forEach(([x,z],i)=>{ const f=cyl(.034,i?-.85:-1.25,-.6,red(i?5:9),14); f.position.x=x; f.position.z=z; fibs.add(f); if(!i) fib=f; });
 // level 4: myofibrils of one fibre
 const myo=new THREE.Group(); g.add(myo); const mm=new THREE.MeshStandardMaterial({color:new THREE.Color('#ffffff'),map:stripes('#ef8a8a','#5b1220',14),roughness:.45});
 [[0,0],[.014,.008],[-.014,.008],[0,-.015],[.014,-.01],[-.014,-.01]].forEach(([x,z])=>{ const m=cyl(.0085,-1.7,-1.2,mm,8); m.position.x=x; m.position.z=z; myo.add(m); });
 g.rotation.z=.5; g.scale.setScalar(1.15); g.updateMatrix();
 return {g,labels:[{k:'bun',obj:bun},{k:'fib',obj:fib},{k:'myo',obj:myo.children[0]}]}; }

const B={};
B.kidney=()=>{ const THREE=T(); const {g,M}=assemble('kidney');
 // frontal cut through the left kidney
 const cb=box(M.cor||M.cap_l); const zc=(cb.min.z+cb.max.z)/2; const local=new THREE.Plane(new THREE.Vector3(0,0,-1),zc); const world=new THREE.Plane();
 ['cap_l','cor','med'].forEach(k=>{ if(M[k]) M[k].material.clippingPlanes=[world]; });
 let cut=true; const set=()=>{ ['cap_l','cor','med'].forEach(k=>{ if(M[k]) M[k].material.clippingPlanes=cut?[world]:[]; }); if(M.cap_l){ M.cap_l.material.opacity=cut?.35:1; M.cap_l.material.transparent=cut; M.cap_l.material.depthWrite=!cut; } };
 const drops=[]; const ure=M.ure;
 return { g, rot:[.05,0], labels:['kid','cor','med','pel','ure','bla','uret','art','vein','adr'].filter(k=>M[k]).map(k=>({k,obj:M[k]})),
  controls:{ html:ctrBtns([['cut','✂️ Кесінді',1],['whole','🫘 Тұтас бүйрек',0]]), bind(r){ r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; r.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); cut=b.dataset.k==='cut'; set(); }); } },
  update(){ const ref=M.cor||M.cap_l; if(ref){ ref.updateMatrixWorld(); world.copy(local).applyMatrix4(ref.matrixWorld); } } }; };

B.lungs=()=>{ const THREE=T(); const {g,M}=assemble('lungs');
 // magnified alveoli cluster at the tip of a bronchiole
 const rb=box(M.rl); const al=new THREE.Group(); const am=new THREE.MeshPhysicalMaterial({color:new THREE.Color('#f29a9a'),roughness:.35,clearcoat:.6,emissive:new THREE.Color('#7a1f2a'),emissiveIntensity:.1});
 const cap=new THREE.MeshStandardMaterial({color:new THREE.Color('#d33a3a'),roughness:.5});
 for(let i=0;i<14;i++){ const a=i*2.4, r=.16+.05*(i%3); const s=new THREE.Mesh(new THREE.SphereGeometry(.1+.02*(i%2),20,14),am); s.position.set(Math.cos(a)*r,(i/14-.5)*.34,Math.sin(a)*r); al.add(s); }
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.4,10),new THREE.MeshStandardMaterial({color:new THREE.Color('#f3e6d4')})); stem.position.set(0,.33,0); al.add(stem);
 const net=new THREE.Mesh(new THREE.TorusKnotGeometry(.22,.008,120,6,3,5),cap); al.add(net);
 al.position.set(rb.min.x-.55,rb.min.y+.55,(rb.min.z+rb.max.z)/2); g.add(al);
 let breathe=true, clear=false;
 const lungsOp=()=>{ ['rl','ll'].forEach(k=>{ M[k].material.opacity=clear?.28:.62; }); };
 return { g, rot:[.04,0], labels:[...['lar','tra','bro','rl','ll','heart','dia'].filter(k=>M[k]).map(k=>({k,obj:M[k]})),{k:'alv',obj:al.children[0]}],
  controls:{ html:ctrBtns([['br','🫁 Тыныс алу',1],['clr','🌳 Бронх ағашы',0]]), bind(r){ r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; b.classList.toggle('on'); if(b.dataset.k==='br') breathe=b.classList.contains('on'); else { clear=b.classList.contains('on'); lungsOp(); } }); } },
  update(t){ const s=breathe?1+.035*Math.sin(t*1.6):1; ['rl','ll'].forEach(k=>{ M[k].scale.set(s,1+(s-1)*.6,s); }); if(M.dia) M.dia.position.y=breathe?-(s-1)*1.4:0; al.rotation.y=t*.4; } }; };

B.digest=()=>{ const THREE=T(); const {g,M}=assemble('digest');
 const EZ=[['sal','Сілекей: амилаза','крахмал → мальтоза',-1],['sto','Асқазан: пепсин, HCl','ақуыз → пептидтер',1],['liv','Бауыр: өт','майды эмульсиялайды',-1],['pan','Ұйқы безі: трипсин,','амилаза, липаза',1],['small','Аш ішек: ішек сөлі','сіңіру → қанға',-1],['large','Тоқ ішек','су сіңіріледі',1]];
 const tags=new THREE.Group(); g.add(tags); const lines=[];
 EZ.forEach(([k,txt,sub,side],i)=>{ const m=M[k]; if(!m) return; const b=box(m); const c=b.getCenter(new THREE.Vector3());
  const s=sprite(txt+'\n'+sub,{h:.021,screen:1,border:['#f59e0b','#ef4444','#16a34a','#eab308','#ec4899','#8b5cf6'][i],title:'#7c2d12'}); const hw=0; const x=side>0?b.max.x+.3:b.min.x-.3; s.center.set(side>0?0:1,.5); s.position.set(x,c.y+({sto:.18,pan:-.25,small:-.1}[k]||0),c.z+.2); tags.add(s);
  const lg=new THREE.BufferGeometry().setFromPoints([c.clone().setX(side>0?b.max.x:b.min.x),s.position.clone().setX(x-side*hw)]); const ln=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0x7c3aed})); ln.userData.noPick=1; tags.add(ln); });
 // food bolus travelling oesophagus → stomach
 return { g, rot:[.03,0], labels:['mouth','teeth','sal','phar','eso','sto','liv','gall','pan','duo','small','large','rect'].filter(k=>M[k]).map(k=>({k,obj:M[k]})),
  controls:{ html:ctrBtns([['ez','🧪 Ферменттер',1]]), bind(r){ r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; b.classList.toggle('on'); tags.visible=b.classList.contains('on'); }); } },
  update(){} }; };

B.skeleton=()=>{ const THREE=T(); const {g,M}=assemble('skeleton'); const HUE={sk:'#f59e0b',sp:'#ef4444',rib:'#3b82f6',st:'#06b6d4',cl:'#a855f7',sca:'#8b5cf6',hum:'#22c55e',fa:'#14b8a6',hand:'#84cc16',pel:'#ec4899',fem:'#f97316',pat:'#eab308',tib:'#0ea5e9',foot:'#6366f1'};
 const base={}; Object.keys(M).forEach(k=>base[k]=M[k].material.emissive.getHex());
 return { g, rot:[.02,0], labels:Object.keys(HUE).filter(k=>M[k]).map(k=>({k,obj:M[k]})),
  controls:{ html:ctrBtns([['col','🎨 Бөлімдерді бояу',0]]), bind(r){ r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; b.classList.toggle('on'); const on=b.classList.contains('on');
   Object.keys(M).forEach(k=>{ const m=M[k].material; if(on&&HUE[k]){ m.emissive.set(HUE[k]).convertSRGBToLinear(); m.emissiveIntensity=.45; } else { m.emissive.setHex(base[k]); m.emissiveIntensity=.06; } }); }); } },
  update(){} }; };

B.muscle=()=>{ const THREE=T(); const {g,M}=assemble('muscle');
 // magnified structure of a muscle (bundle → fibre → myofibril) next to the arm
 let inset=null, ins=[]; try{ const r=makeInset(); inset=r.g; ins=r.labels; const ab=box(g); inset.position.set(ab.max.x+.9,ab.min.y+ (ab.max.y-ab.min.y)*.55,0); g.add(inset);
  const zl=sprite('🔍 Ұлғайтылған құрылысы',{h:.024,screen:1}); zl.position.set(inset.position.x,inset.position.y+1.0,0); g.add(zl);
  ins.forEach(l=>{ if(l.p){ const v=new THREE.Vector3(...l.p).applyMatrix4(inset.matrix); l.p=v.toArray(); } }); }catch(e){ console.warn(e); }
 const bb=box(M.bic); const ten={k:'ten',p:[(bb.min.x+bb.max.x)/2,bb.min.y+.08,bb.max.z]};
 let showF=true, showB=true;
 return { g, rot:[.02,.35], labels:[...['bic','tri','del','bra','brr','bone','fas'].filter(k=>M[k]).map(k=>({k,obj:M[k]})),ten,...ins],
  controls:{ html:ctrBtns([['f','🧥 Фасция',1],['b','🦴 Сүйектер',1]]), bind(r){ r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; b.classList.toggle('on'); const on=b.classList.contains('on'); if(b.dataset.k==='f'&&M.fas) M.fas.visible=on; if(b.dataset.k==='b'&&M.bone) M.bone.visible=on; }); } },
  update(t,dt){ if(inset&&inset.userData.upd) inset.userData.upd(t,dt); } }; };

B.joint=()=>{ const THREE=T(); const {g,M}=assemble('joint');
 const fb=box(M.ub), tb=box(M.lb); const cx=(fb.min.x+fb.max.x)/2, cz=(fb.min.z+fb.max.z)/2, gap=(fb.min.y+tb.max.y)/2;
 // synovial fluid: translucent lens in the joint gap
 const syn=new THREE.Mesh(new THREE.SphereGeometry(.42,32,16),new THREE.MeshPhysicalMaterial({color:new THREE.Color('#7dd3fc'),transparent:true,opacity:.35,roughness:.1,clearcoat:1,depthWrite:false}));
 if(M.cap) M.cap.visible=false; syn.scale.set(1.25,.28,.9); syn.position.set(cx,gap,cz); g.add(syn);
 return { g, rot:[.05,.5], labels:[...['ub','lb','fib','pat','car','lig','cap','fat'].filter(k=>M[k]).map(k=>({k,obj:M[k]})),{k:'head',p:[cx,fb.min.y+.18,fb.max.z-.1]},{k:'fos',p:[cx,tb.max.y-.12,tb.max.z-.05]},{k:'syn',obj:syn}],
  controls:{ html:ctrBtns([['cap','🫧 Буын қапшығы',0],['lig','🎗 Байламдар',1]]), bind(r){ r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; b.classList.toggle('on'); const on=b.classList.contains('on'); if(b.dataset.k==='cap'&&M.cap) M.cap.visible=on; if(b.dataset.k==='lig'&&M.lig) M.lig.visible=on; }); } },
  update(t){ syn.material.opacity=.28+.1*Math.sin(t*2); } }; };

/* hook into BIO3D: real model when loaded, procedural fallback otherwise */
function install(){ const P=window.BIO3D; if(!P) return; window.BIO3D_PROC=window.BIO3D_PROC||Object.assign({},P);
 NAMES.forEach(n=>{ P[n]=()=>{ if(DATA[n]) try{ return B[n](); }catch(e){ console.warn('real3d',n,e); } return window.BIO3D_PROC[n](); }; }); }
install();
window.REAL3D={ names:NAMES, handles:n=>NAMES.includes(n)&&!FAIL[n], has:n=>!!DATA[n], load, loadAll:()=>Promise.all(NAMES.map(load)) };
})();
