/* 3D virtual lab scenes: blood typing, salivary amylase, Donders bell-jar model */
(function(){
'use strict';
const T=window.THREE;
if(!T){ window.LAB3D={ok:false}; return; }
const lin=c=>new T.Color(c).convertSRGBToLinear();
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.45,metalness:0},o||{}));
const GLASS=(c,op)=>new T.MeshPhysicalMaterial({color:lin(c||'#e8f6ff'),transparent:true,opacity:op==null?.22:op,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.04,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.4});
const LIQ=(c,op)=>new T.MeshPhysicalMaterial({color:lin(c),transparent:true,opacity:op==null?.88:op,roughness:.12,metalness:0,clearcoat:.8,clearcoatRoughness:.1});
const mesh=(g,m,cast=true)=>{ const o=new T.Mesh(g,m); o.castShadow=cast; o.receiveShadow=true; return o; };
const at=(o,x,y,z)=>{ o.position.set(x,y,z); return o; };
const ease=x=>x<0?0:x>1?1:x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const lerp=(a,b,u)=>a+(b-a)*u;
let seed=1; const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };

function label(text,o){ o=o||{}; const c=document.createElement('canvas'); const fs=56; const ctx=c.getContext('2d'); ctx.font=`900 ${fs}px Nunito, sans-serif`;
 const w=Math.ceil(ctx.measureText(text).width)+70, h=fs+44; c.width=w; c.height=h; const g=c.getContext('2d');
 g.fillStyle=o.bg||'rgba(255,255,255,.96)';  const r=h/2; g.beginPath(); g.moveTo(r,0); g.arcTo(w,0,w,h,r); g.arcTo(w,h,0,h,r); g.arcTo(0,h,0,0,r); g.arcTo(0,0,w,0,r); g.fill();
 if(o.dot){ g.fillStyle=o.dot; g.beginPath(); g.arc(r,h/2,13,0,7); g.fill(); }
 g.strokeStyle='rgba(167,139,250,.8)'; g.lineWidth=4; g.stroke(); g.fillStyle=o.color||'#1e1b4b'; g.font=`900 ${fs}px Nunito, sans-serif`; g.textBaseline='middle'; g.textAlign='center'; g.fillText(text,w/2+(o.dot?14:0),h/2+3);
 const tx=new T.CanvasTexture(c); tx.encoding=T.sRGBEncoding; tx.anisotropy=4;
 const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false})); const H=o.h||.42; s.scale.set(H*w/h,H,1); s.renderOrder=10; return s; }
function setLabel(s,text,o){ const n=label(text,o); s.material.map.dispose(); s.material.map=n.material.map; s.scale.copy(n.scale); s.material.needsUpdate=true; }

function makeEnv(renderer){ const pm=new T.PMREMGenerator(renderer); const s=new T.Scene();
 const g=new T.SphereGeometry(40,32,16); const cols=[]; const pos=g.attributes.position; const c=new T.Color();
 for(let i=0;i<pos.count;i++){ const y=pos.getY(i)/40; y>0? c.set('#eef2ff').lerp(new T.Color('#bfdbfe'),y) : c.set('#c7d2fe').lerp(new T.Color('#6366f1'),-y); c.convertSRGBToLinear(); cols.push(c.r,c.g,c.b); }
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3)); s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 [[0,25,0,22,2.4],[20,10,12,12,1.8],[-18,8,-12,10,1.2]].forEach(([x,y,z,w,k])=>{ const p=new T.Mesh(new T.PlaneGeometry(w,w*.7),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide})); p.position.set(x,y,z); p.lookAt(0,0,0); s.add(p); });
 const rt=pm.fromScene(s,.03); pm.dispose(); return rt.texture; }

/* ---------- engine ---------- */
const E={};
function init(){ if(E.r) return true; try{
 const r=E.r=new T.WebGLRenderer({antialias:true,alpha:true}); r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)); r.outputEncoding=T.sRGBEncoding; r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.0;
 r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap; E.env=makeEnv(r); E.cam=new T.PerspectiveCamera(36,1,.1,100); E.clock=new T.Clock();
 const c=r.domElement; c.style.cssText='display:block;width:100%;height:100%;touch-action:none;cursor:grab';
 let down=false,lx=0,ly=0,sx=0,sy=0; const rc=new T.Raycaster(), mv=new T.Vector2();
 const hit=e=>{ if(!E.picks||!E.picks.length) return null; const b=c.getBoundingClientRect(); mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1); rc.setFromCamera(mv,E.cam); const h=rc.intersectObjects(E.picks.map(p=>p.o),true)[0]; if(!h) return null; let o=h.object; while(o){ const p=E.picks.find(p=>p.o===o); if(p) return p; o=o.parent; } return null; };
 c.addEventListener('pointerdown',e=>{ lx=sx=e.clientX; ly=sy=e.clientY; E.idle=0; const p=hit(e); if(p&&p.drag){ E.dragging=p; return; } down=true; });
 addEventListener('pointermove',e=>{ if(!E.dragging) return; const dy=(e.clientY-ly)/Math.max(200,c.clientHeight); ly=e.clientY; if(window.LAB3D.onDrag) window.LAB3D.onDrag(E.dragging.id,dy); });
 addEventListener('pointerup',()=>{ E.dragging=null; });
 c.addEventListener('pointerup',e=>{ if(Math.hypot(e.clientX-sx,e.clientY-sy)<6){ const p=hit(e); if(p&&window.LAB3D.onPick) window.LAB3D.onPick(p.id); } });
 c.addEventListener('mousemove',e=>{ if(down) return; const p=E.dragging||hit(e); c.style.cursor=p?(p.drag?'ns-resize':'pointer'):'grab'; });
 c.addEventListener('pointermove',e=>{ if(!down||!E.root) return; E.rotY+= (e.clientX-lx)*.01; E.tilt=Math.max(-.25,Math.min(.35,E.tilt+(e.clientY-ly)*.004)); lx=e.clientX; ly=e.clientY; });
 addEventListener('pointerup',()=>down=false);
 c.addEventListener('wheel',e=>{ e.preventDefault(); E.zoom=Math.max(.65,Math.min(1.4,E.zoom*(1+e.deltaY*.001))); },{passive:false});
 E.ro=new ResizeObserver(resize); loop(); return true; }catch(e){ console.warn(e); return false; } }
function resize(){ if(!E.el) return; const w=E.el.clientWidth,h=E.el.clientHeight; if(!w||!h) return; E.r.setSize(w,h,false); E.cam.aspect=w/h; E.cam.updateProjectionMatrix(); }
function dispose(){ if(!E.scene) return; E.scene.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ [].concat(o.material).forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); }); } }); E.scene=null; E.root=null; E.tick=null; }
function base(kind){ dispose(); const S=E.scene=new T.Scene(); S.environment=E.env; const R=E.root=new T.Group(); S.add(R); E.rotY=0; E.tilt=0; E.zoom=1; E.kind=kind; E.picks=[];
 S.add(new T.HemisphereLight(lin('#ffffff'),lin('#a5b4fc'),.9));
 const p1=new T.PointLight(lin('#f0abfc'),.45,22); p1.position.set(-6,5,3); S.add(p1); const p2=new T.PointLight(lin('#a5f3fc'),.45,22); p2.position.set(6,4,4); S.add(p2);
 const d=new T.DirectionalLight(lin('#fff6ea'),1.35); d.position.set(4,9,6); d.castShadow=true; d.shadow.mapSize.set(1024,1024); Object.assign(d.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30}); d.shadow.camera.updateProjectionMatrix(); d.shadow.bias=-.0005; d.shadow.radius=5; S.add(d);
 const f=new T.DirectionalLight(lin('#cfe9ff'),.45); f.position.set(-6,4,-2); S.add(f);
 // lab bench
 const top=mesh(new T.BoxGeometry(16,.4,8.5),M('#0f9f8f',{roughness:.3,metalness:.1})); top.position.y=-.2; R.add(top);
 const edge=mesh(new T.BoxGeometry(16,.12,.12),new T.MeshStandardMaterial({color:lin('#5eead4'),emissive:lin('#2dd4bf'),emissiveIntensity:.6})); edge.position.set(0,-.06,4.25); R.add(edge);
 return {S,R}; }
function loop(){ requestAnimationFrame(loop); if(!E.scene||!E.el||!E.r.domElement.isConnected) return;
 const dt=Math.min(E.clock.getDelta(),.1), t=E.clock.elapsedTime; E.idle=(E.idle||0)+dt;
 if(E.tick) E.tick(t,dt);
 E.root.rotation.y=E.rotY+Math.sin(t*.3)*.06*Math.min(1,E.idle/3);
 const v=E.view; const d=v.d*E.zoom; E.cam.position.set(Math.sin(E.tilt*.3)*0,v.y+E.tilt*4*E.zoom,d); E.cam.lookAt(0,v.ly,0);
 E.r.render(E.scene,E.cam); }
function mountEl(el,view){ if(!init()) return false; E.el=el; el.appendChild(E.r.domElement); E.ro.disconnect(); E.ro.observe(el); E.view=view; resize(); return true; }

/* ---------- reusable lab objects ---------- */
function testTube(h,r,liqC,liqH){ const g=new T.Group(); const gl=GLASS('#eaf6ff',.28);
 g.add(at(mesh(new T.CylinderGeometry(r,r,h,32,1,true),gl,false),0,h/2+r,0));
 const btm=mesh(new T.SphereGeometry(r,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),gl,false); btm.position.y=r; g.add(btm);
 const lip=mesh(new T.TorusGeometry(r*1.04,.03,8,32),gl,false); lip.rotation.x=Math.PI/2; lip.position.y=h+r; g.add(lip);
 const lm=LIQ(liqC); const lb=mesh(new T.SphereGeometry(r*.9,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),lm,false); lb.position.y=r; g.add(lb);
 const lc=mesh(new T.CylinderGeometry(r*.9,r*.9,liqH,32),lm,false); lc.position.y=r+liqH/2; g.add(lc);
 const surf=new T.Mesh(new T.CircleGeometry(r*.9,32),LIQ('#ffffff',.25)); surf.rotation.x=-Math.PI/2; surf.position.y=r+liqH+.001; g.add(surf);
 g.userData={liq:lm,col:lc,r,h,lb,surf,liqH}; return g; }
function setLevel(tt,f){ const u=tt.userData; f=Math.max(0,f); u.lb.visible=u.surf.visible=f>.01; u.col.visible=f>.01; u.col.scale.y=Math.max(.001,f); u.col.position.y=u.r+u.liqH*f/2; u.surf.position.y=u.r+u.liqH*f+.001; }
function beaker(r,h,liqC,liqH){ const g=new T.Group(); const pts=[[0,0],[r,0],[r,h],[r*1.08,h+.05]].map(p=>new T.Vector2(p[0],p[1]));
 g.add(mesh(new T.LatheGeometry(pts,40),GLASS('#eaf6ff',.25),false));
 const l=mesh(new T.CylinderGeometry(r*.94,r*.94,liqH,40),LIQ(liqC,.8),false); l.position.y=liqH/2+.02; g.add(l);
 [.25,.45,.65].forEach(f=>{ const m=new T.Mesh(new T.TorusGeometry(r*1.005,.006,4,40,.8),M('#7aa6c8')); m.rotation.x=Math.PI/2; m.position.y=h*f; m.rotation.z=2.2; g.add(m); });
 return g; }
function bottle(c,cap){ const g=new T.Group(); const pts=[[0,0],[.42,0],[.45,.08],[.45,.95],[.3,1.18],[.16,1.25],[.16,1.4]].map(p=>new T.Vector2(p[0],p[1]));
 g.add(mesh(new T.LatheGeometry(pts,36),GLASS(c,.45),false)); const l=mesh(new T.CylinderGeometry(.4,.4,.8,32),LIQ(c,.85),false); l.position.y=.45; g.add(l);
 g.add(at(mesh(new T.CylinderGeometry(.2,.2,.28,24),M(cap,{roughness:.35})),0,1.5,0)); g.add(at(mesh(new T.ConeGeometry(.12,.3,20),M(cap,{roughness:.35})),0,1.78,0)); return g; }
function pipette(c){ const g=new T.Group(); const gl=GLASS('#eaf6ff',.35);
 g.add(at(mesh(new T.CylinderGeometry(.07,.07,1.5,20,1,true),gl,false),0,.95,0)); const tip=at(mesh(new T.ConeGeometry(.07,.3,20,1,true),gl,false),0,.05,0); tip.rotation.x=Math.PI; g.add(tip);
 const bulb=mesh(new T.SphereGeometry(.17,24,16),M('#e2374d',{roughness:.5})); bulb.scale.set(1,1.5,1); bulb.position.y=1.9; g.add(bulb);
 const liq=mesh(new T.CylinderGeometry(.055,.055,.6,16),LIQ(c,.9),false); liq.position.y=.55; g.add(liq); g.userData={liq,bulb}; return g; }
function drop(c,s){ return mesh(new T.SphereGeometry(s||.09,16,12),LIQ(c,.95),false); }

/* ---------- 1. Blood typing ---------- */
const SER=[['Анти-А','#1d4ed8'],['Анти-В','#facc15'],['Анти-D','#67e8f9']];
function blood(el){ const {S,R}=base('blood'); if(!mountEl(el,{d:10.4,y:5.6,ly:.55})) return;
 const tile=mesh(new T.BoxGeometry(7,.32,2.8),M('#f8fafc',{roughness:.15,metalness:.05})); tile.position.set(-.6,.16,.3); R.add(tile);
 const wells=[], rings=[];
 SER.forEach(([name,c],j)=>{ const x=-2.85+j*2.25; const w=new T.Group(); w.position.set(x,.32,.3); R.add(w);
  const dish=mesh(new T.CylinderGeometry(.86,.8,.06,48),M('#e7edf5',{roughness:.25})); dish.position.y=-.02; w.add(dish);
  const rim=new T.Mesh(new T.TorusGeometry(.88,.045,10,48),M('#cfd8e6',{roughness:.3})); rim.rotation.x=Math.PI/2; rim.position.y=.02; w.add(rim);
  const serM=LIQ(c,.75); const ser=mesh(new T.CylinderGeometry(.74,.74,.05,48),serM,false); ser.position.y=.03; w.add(ser);
  const lb=label(name,{dot:c,h:.38}); lb.position.set(x,.5,1.95); R.add(lb);
  const b=bottle(c,['#2563eb','#e0a800','#64748b'][j]); b.scale.setScalar(.62); b.position.set(x,0,-1.7); R.add(b);
  const cells=new T.InstancedMesh(new T.CylinderGeometry(.05,.05,.022,10),M('#e00f35',{roughness:.3,emissive:lin('#7a0016'),emissiveIntensity:.4}),110); cells.visible=false; cells.position.y=.065; w.add(cells);
  seed=7+j*13; const uni=[],clu=[]; const centers=Array.from({length:7},(_,k)=>{ const a=k/7*6.283+rnd(), d=.18+rnd()*.38; return [Math.cos(a)*d,Math.sin(a)*d]; });
  for(let i=0;i<110;i++){ const a=rnd()*6.283, d=Math.sqrt(rnd())*.66; uni.push([Math.cos(a)*d,Math.sin(a)*d]); const cc=centers[i%7]; const a2=rnd()*6.283, d2=Math.sqrt(rnd())*.09; clu.push([cc[0]+Math.cos(a2)*d2,cc[1]+Math.sin(a2)*d2]); }
  const ring=mesh(new T.TorusGeometry(.93,.035,10,64),new T.MeshBasicMaterial({color:lin('#22d3ee'),transparent:true,opacity:.8}),false); ring.rotation.x=Math.PI/2; ring.position.y=.04; w.add(ring); rings.push(ring);
  E.picks.push({o:w,id:j});
  wells.push({w,x,ser,serM,serC:new T.Color().copy(serM.color),cells,uni,clu,state:0,mix:0,clump:false,rot:uni.map(()=>rnd()*3)}); });
 // blood sample tube in a stand
 const stand=new T.Group(); stand.position.set(4.6,0,.3); R.add(stand);
 stand.add(at(mesh(new T.BoxGeometry(1.1,.12,1.1),M('#7c3aed',{roughness:.3,metalness:.3})),0,.06,0)); stand.add(at(mesh(new T.BoxGeometry(1.1,.08,1.1),M('#7c3aed',{roughness:.3,metalness:.3})),0,1.0,0));
 [[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]].forEach(p=>stand.add(at(mesh(new T.CylinderGeometry(.04,.04,1,10),M('#c8d3e6',{metalness:.6,roughness:.3})),p[0],.55,p[1])));
 const tube=testTube(2.2,.22,'#dc0f2f',1.3); tube.position.y=.12; stand.add(tube);
 const tl=label('Науқастың қаны',{dot:'#c4122f',h:.32}); tl.position.set(4.6,.3,1.5); R.add(tl);
 const pip=pipette('#b3122b'); const REST=new T.Vector3(4.6,1.95,.3), HOLD=new T.Vector3(4.6,3.2,.3); pip.position.copy(REST); R.add(pip); pip.userData.liq.visible=false; let full=false;
 const pring=mesh(new T.TorusGeometry(.45,.04,10,48),new T.MeshBasicMaterial({color:lin('#f43f5e'),transparent:true,opacity:.8}),false); pring.rotation.x=Math.PI/2; pring.position.set(4.6,2.6,.3); R.add(pring);
 E.picks.push({o:stand,id:'pip'},{o:pip,id:'pip'});
 const dr=drop('#b3122b',.1); dr.visible=false; R.add(dr);
 let queue=[], cur=null;
 E.tick=(t,dt)=>{ pring.visible=!full&&!cur&&!queue.length&&wells.some(W=>W.state===0); pring.material.opacity=.45+.4*Math.sin(t*4);
  rings.forEach((r,j)=>{ r.visible=full&&!cur&&wells[j].state===0; r.material.opacity=.45+.4*Math.sin(t*4); const s=1+.04*Math.sin(t*4); r.scale.set(s,s,s); });
  wells.forEach(W=>{ if(W.state===2&&W.mix<1){ W.mix=Math.min(1,W.mix+dt/1.6); }
   if(W.state===2){ W.cells.visible=true; const u=ease(W.mix), m=new T.Object3D();
    for(let i=0;i<110;i++){ const a=W.uni[i], b=W.clump?W.clu[i]:W.uni[i]; const sp=W.clump?0:.012*Math.sin(t*2+i); m.position.set(lerp(a[0],b[0],u)+sp,(W.clump?.015*(i%3):0),lerp(a[1],b[1],u)); m.rotation.set(W.rot[i]*.3,W.rot[i],0); m.scale.setScalar(Math.min(1,W.mix*3)); m.updateMatrix(); W.cells.setMatrixAt(i,m.matrix); }
    W.cells.instanceMatrix.needsUpdate=true; const target=W.clump?W.serC:new T.Color().copy(lin('#e11d48')); W.serM.color.copy(W.serC).lerp(target,u*(W.clump?0:.85)); } });
  if(!cur&&queue.length){ cur={j:queue.shift(),t:0,from:pip.position.clone()}; }
  if(cur&&cur.j==='fill'){ cur.t+=dt; const k=cur.t; const fr=cur.from;
   if(k<.5){ pip.position.lerpVectors(fr,REST,ease(k/.5)); }
   else if(k<1.0){ pip.position.copy(REST); const q=Math.sin((k-.5)/.5*Math.PI); pip.userData.bulb.scale.set(1+.25*q,1.5-.3*q,1); }
   else if(k<1.05){ pip.userData.liq.visible=true; full=true; }
   else if(k<1.6){ pip.position.lerpVectors(REST,HOLD,ease((k-1.05)/.55)); }
   else { pip.position.copy(HOLD); cur=null; } }
  else if(cur){ cur.t+=dt; const W=wells[cur.j]; const above=new T.Vector3(W.x,1.75,.3); const k=cur.t;
   if(k<.7){ pip.position.lerpVectors(cur.from,above,ease(k/.7)); pip.position.y+=Math.sin(ease(k/.7)*Math.PI)*.5; }
   else if(k<1.2){ pip.position.copy(above); pip.userData.bulb.scale.set(1+.25*Math.sin((k-.7)/.5*Math.PI),1.5-.3*Math.sin((k-.7)/.5*Math.PI),1); if(!dr.visible){ dr.visible=true; dr.position.set(W.x,1.72,.3); } dr.position.y=lerp(1.72,.42,ease((k-.7)/.5)); }
   else if(k<1.25){ pip.userData.liq.visible=false; full=false; if(dr.visible){ dr.visible=false; W.state=2; W.mix=0; } }
   else if(k<2.0){ pip.position.lerpVectors(above,REST,ease((k-1.25)/.75)); }
   else { pip.position.copy(REST); cur=null; } }
 };
 E.api={ set(st){ if(st.fill){ queue.push('fill'); return; } st.w.forEach((v,j)=>{ const W=wells[j]; W.clump=!!st.clump[j]; if(v>=1&&W.state===0){ W.state=1; queue.push(j); } }); }, busy:()=>!!cur||queue.length>0 };
}

/* ---------- 2. Salivary amylase ---------- */
function amyl(el){ const {S,R}=base('amyl'); if(!mountEl(el,{d:10.6,y:4.6,ly:1.2})) return;
 // water bath
 const bath=new T.Group(); bath.position.set(-2.1,0,.2); R.add(bath);
 const W=3.4,H=1.9,D=2.6; const glass=GLASS('#dff2ff',.24);
 const box=mesh(new T.BoxGeometry(W,H,D),glass,false); box.position.y=H/2; bath.add(box);
 const frame=M('#94a3b8',{metalness:.7,roughness:.3}); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>bath.add(at(mesh(new T.BoxGeometry(.06,H,.06),frame),sx*W/2,H/2,sz*D/2)));
 bath.add(at(mesh(new T.BoxGeometry(W+.1,.1,D+.1),M('#475569',{metalness:.5,roughness:.35})),0,.05,0));
 const waterM=LIQ('#06b6d4',.45); const water=mesh(new T.BoxGeometry(W-.08,1.35,D-.08),waterM,false); water.position.y=.1+.68; bath.add(water);
 const ctrl=mesh(new T.BoxGeometry(1.1,.75,.28),M('#1f2937',{roughness:.4})); ctrl.position.set(0,.38,D/2+.16); bath.add(ctrl);
 const knob=mesh(new T.CylinderGeometry(.13,.13,.1,20),M('#f97316',{roughness:.3})); knob.rotation.x=Math.PI/2; knob.position.set(.33,.38,D/2+.33); bath.add(knob);
 const disp=label('37 °C',{bg:'#020617',color:'#7CFF9B',h:.32}); disp.position.set(-2.25,.45,1.75); R.add(disp);
 E.picks.push({o:ctrl,id:'bath'},{o:knob,id:'bath'});
 // thermometer
 const th=new T.Group(); th.position.set(1.15,0,-.7); bath.add(th); th.rotation.z=-.08;
 th.add(at(mesh(new T.CylinderGeometry(.06,.06,2.6,16,1,true),GLASS('#ffffff',.4),false),0,1.6,0)); th.add(at(mesh(new T.SphereGeometry(.11,16,12),M('#e11d48',{roughness:.2})),0,.3,0));
 const merc=mesh(new T.CylinderGeometry(.03,.03,1,10),M('#e11d48',{roughness:.2})); th.add(merc);
 // ice + steam + bubbles
 const ices=[]; for(let i=0;i<5;i++){ const ic=mesh(new T.BoxGeometry(.32,.26,.32),GLASS('#ffffff',.6),false); ic.position.set(-1.2+i*.5,1.43,(i%2?.6:-.7)); ic.rotation.y=i; bath.add(ic); ices.push(ic); }
 const steams=[]; const sc=document.createElement('canvas'); sc.width=sc.height=64; { const g=sc.getContext('2d'); const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,.9)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); } const sm=new T.SpriteMaterial({map:new T.CanvasTexture(sc),color:0xffffff,transparent:true,opacity:0,depthWrite:false}); for(let i=0;i<10;i++){ const s=new T.Sprite(sm.clone()); s.position.set(-2.1+(i%5-2)*.55,1.6,.2+(i%2-.5)); s.userData.o=i*.37; R.add(s); steams.push(s); }
 // test tube in bath
 const TX=-.4; const tt=testTube(2.6,.27,'#f2f2ea',1.25); tt.position.set(TX,.1,0); bath.add(tt); setLevel(tt,0);
 const holder=mesh(new T.TorusGeometry(.32,.04,8,24),frame); holder.rotation.x=Math.PI/2; holder.position.set(TX,2.4,0); bath.add(holder); bath.add(at(mesh(new T.BoxGeometry(1.4,.05,.08),frame),TX+.7,2.4,0));
 const tl=label('Бос пробирка',{h:.32}); tl.position.set(-2.5,3.55,.2); R.add(tl);
 // reagents
 const RG={starch:['Крахмал','#f5f0dc',1.0,1.3],water:['Су','#7dd3fc',1.6,-.6],sal:['Сілекей','#86efac',2.3,1.3],boil:['Қайнатылған сілекей','#fdba74',3.0,-.6]};
 const SRC={};
 Object.entries(RG).forEach(([id,[name,c,x,z]])=>{ const b=beaker(.42,1.0,c,.6); b.position.set(x,0,z); R.add(b); const lb=label(name,{h:.26}); lb.position.set(x,1.35+(z<0?.25:0),z); R.add(lb); E.picks.push({o:b,id}); SRC[id]={pos:new T.Vector3(x,1.9,z),c}; });
 const io=bottle('#b45309','#7c2d12'); io.scale.setScalar(.72); io.position.set(3.55,0,1.3); R.add(io); const l3=label('Йод',{dot:'#8a4b16',h:.26}); l3.position.set(3.55,1.75,1.3); R.add(l3); E.picks.push({o:io,id:'iod'});
 SRC.iod={pos:new T.Vector3(3.55,2.1,1.3),c:'#8a4b16'};
 const pip=pipette('#8a4b16'); const REST=new T.Vector3(4.3,1.1,.2); pip.position.copy(REST); pip.rotation.z=.5; R.add(pip); pip.userData.liq.visible=false;
 const dr=drop('#7a3e10',.08); dr.visible=false; R.add(dr);
 const timer=label('⏱ 10 мин',{bg:'#fff7d6',h:.4}); timer.position.set(-2.1,4.2,.2); timer.visible=false; R.add(timer);
 const bubbles=[]; for(let i=0;i<14;i++){ const b=mesh(new T.SphereGeometry(.035,8,6),GLASS('#ffffff',.6),false); b.userData.o=i*.29; b.position.set(-2.1+(i%7-3)*.38,.3,.2+((i*37)%5-2)*.3); R.add(b); bubbles.push(b); }
 const hl=mesh(new T.TorusGeometry(.55,.035,10,48),new T.MeshBasicMaterial({color:lin('#f43f5e'),transparent:true,opacity:.8}),false); hl.rotation.x=Math.PI/2; hl.visible=false; R.add(hl);
 const ST={T:37,from:new T.Color(lin('#f2f2ea')),to:new T.Color(lin('#f2f2ea')),u:1,wait:0,lv:0,lvTo:0,hint:null};
 const TOP=new T.Vector3(-2.1+TX,3.35,.2);
 let queue=[], cur=null;
 const liqCol=tt.userData.liq.color;
 E.tick=(t,dt)=>{ const Tm=ST.T; merc.scale.y=.25+Tm/70*1.9; merc.position.y=.3+merc.scale.y/2;
  waterM.color.copy(lin(Tm===0?'#38bdf8':Tm===37?'#06b6d4':'#f97316'));
  ices.forEach((ic,i)=>{ ic.visible=Tm===0; ic.position.y=1.43+Math.sin(t*1.5+i)*.02; });
  steams.forEach(s=>{ const k=((t*.35+s.userData.o)%1); s.material.opacity=Tm===70?(1-k)*.5:0; s.position.y=1.7+k*2.2; const sc=.5+k*1.2; s.scale.set(sc,sc,1); });
  bubbles.forEach(b=>{ const k=((t*(Tm===70?.9:.25)+b.userData.o)%1); b.visible=Tm!==0&&(ST.wait>0||Tm===70); b.position.y=.25+k*1.2; });
  if(ST.wait>0){ ST.wait-=dt; timer.visible=true; timer.material.rotation=Math.sin(t*6)*.05; } else timer.visible=false;
  if(ST.u<1){ ST.u=Math.min(1,ST.u+dt/1.6); liqCol.copy(ST.from).lerp(ST.to,ease(ST.u)); }
  if(Math.abs(ST.lv-ST.lvTo)>.001){ ST.lv+=(ST.lvTo-ST.lv)*Math.min(1,dt*3); setLevel(tt,ST.lv); }
  const hs=ST.hint&&SRC[ST.hint]; hl.visible=!!hs&&!cur&&!queue.length; if(hl.visible){ hl.position.set(hs.pos.x,.05,hs.pos.z); hl.material.opacity=.45+.4*Math.sin(t*4); }
  if(!cur&&queue.length){ cur=Object.assign(queue.shift(),{t:0}); dr.material.color.copy(lin(cur.c)); pip.userData.liq.material.color.copy(lin(cur.c)); }
  if(cur){ cur.t+=dt; const k=cur.t, A=cur.src;
   if(k<.6){ pip.rotation.z=lerp(.5,0,ease(k/.6)); pip.position.lerpVectors(REST,A,ease(k/.6)); pip.position.y+=Math.sin(ease(k/.6)*Math.PI)*.5; }
   else if(k<1.0){ pip.position.copy(A); pip.position.y-=Math.sin((k-.6)/.4*Math.PI)*.5; const q=Math.sin((k-.6)/.4*Math.PI); pip.userData.bulb.scale.set(1+.2*q,1.5-.25*q,1); if(k>.8) pip.userData.liq.visible=true; }
   else if(k<1.7){ pip.position.lerpVectors(A,TOP,ease((k-1)/.7)); pip.position.y+=Math.sin(ease((k-1)/.7)*Math.PI)*.8; }
   else if(k<2.2){ pip.position.copy(TOP); const q=Math.sin((k-1.7)/.5*Math.PI); pip.userData.bulb.scale.set(1+.22*q,1.5-.3*q,1); if(!dr.visible&&!cur.dropped){ dr.visible=true; dr.position.set(TOP.x,TOP.y-.1,TOP.z); } if(dr.visible) dr.position.y=lerp(TOP.y-.1,1.3,ease((k-1.7)/.5)); }
   else if(k<2.25){ if(!cur.dropped){ cur.dropped=true; dr.visible=false; pip.userData.liq.visible=false; cur.after&&cur.after(); } }
   else if(k<2.9){ pip.position.lerpVectors(TOP,REST,ease((k-2.25)/.65)); pip.rotation.z=lerp(0,.5,ease((k-2.25)/.65)); }
   else { pip.position.copy(REST); pip.rotation.z=.5; cur=null; } } };
 const tint=(c,a)=>{ ST.from.copy(liqCol); ST.to.copy(lin(c)); ST.u=0; };
 const CN={water:'Крахмал + су',sal:'Крахмал + сілекей',boil:'Крахмал + қайнатылған сілекей'};
 const setT=T=>{ ST.T=T; setLabel(disp,T+' °C',{bg:'#0b1220',color:T===37?'#7CFF9B':T===0?'#8fd3ff':'#ffb347',h:.32}); };
 E.api={ set(o){ if(o.T!=null&&o.T!==ST.T) setT(o.T);
   if('hint' in o) ST.hint=o.hint;
   if(o.act==='starch') queue.push({src:SRC.starch.pos,c:SRC.starch.c,after(){ liqCol.copy(lin('#f2f2ea')); ST.lvTo=.6; setLabel(tl,'Крахмал',{dot:'#f5f0dc',h:.32}); }});
   if(o.act==='add') queue.push({src:SRC[o.c].pos,c:SRC[o.c].c,after(){ ST.lvTo=1; tint(o.c==='water'?'#eef6f4':'#eef7e4'); setLabel(tl,CN[o.c],{dot:SRC[o.c].c,h:.32}); }});
   if(o.phase==='reset'){ queue=[]; cur=null; dr.visible=false; pip.position.copy(REST); pip.rotation.z=.5; pip.userData.liq.visible=false; liqCol.copy(lin('#f2f2ea')); ST.u=1; ST.wait=0; ST.lv=ST.lvTo=0; setLevel(tt,0); setLabel(tl,'Бос пробирка',{h:.32}); }
   if(o.phase==='wait') ST.wait=2.4;
   if(o.phase==='iodine'){ const col=o.color; queue.push({src:SRC.iod.pos,c:SRC.iod.c,after(){ tint(col); }}); } },
  busy:()=>!!cur||queue.length>0 };
}

/* ---------- 3. Donders bell-jar model ---------- */
function breath(el){ const {S,R}=base('breath'); if(!mountEl(el,{d:10.8,y:4.8,ly:2.7}));
 // stand
 const wood=M('#4c1d95',{roughness:.35,metalness:.3}); R.add(at(mesh(new T.CylinderGeometry(2.4,2.5,.18,48),wood),0,.09,0));
 const ring=mesh(new T.TorusGeometry(1.72,.07,12,64),M('#94a3b8',{metalness:.7,roughness:.3})); ring.rotation.x=Math.PI/2; ring.position.y=1.3; R.add(ring);
 [0,1,2].forEach(i=>{ const a=i/3*6.283+.5; R.add(at(mesh(new T.CylinderGeometry(.06,.06,1.25,12),M('#94a3b8',{metalness:.7,roughness:.3})),Math.cos(a)*1.72,.68,Math.sin(a)*1.72)); });
 // bell jar
 const prof=[[1.62,0],[1.62,2.5],[1.55,2.85],[1.3,3.25],[.9,3.55],[.4,3.72],[.3,3.8],[.3,4.05]].map(p=>new T.Vector2(p[0],p[1]));
 const jar=mesh(new T.LatheGeometry(prof,64),GLASS('#bfe3ff',.32),false); jar.position.y=1.3; R.add(jar); const jar2=mesh(new T.LatheGeometry(prof.map(p=>new T.Vector2(p.x+.03,p.y)),64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.1,side:T.BackSide,depthWrite:false}),false); jar2.position.y=1.3; R.add(jar2); const rim=mesh(new T.TorusGeometry(1.62,.035,8,64),GLASS('#e0f2fe',.7),false); rim.rotation.x=Math.PI/2; rim.position.y=1.32; R.add(rim);
 const stop=mesh(new T.CylinderGeometry(.36,.3,.4,24),M('#1f2937',{roughness:.6})); stop.position.y=1.3+4.15; R.add(stop);
 // Y-tube
 const gl=GLASS('#e0f2fe',.6); const tube=(a,b,r)=>{ const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A); const m=mesh(new T.CylinderGeometry(r,r,d.length(),16,1,true),gl,false); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()); return m; };
 R.add(tube([0,6.0,0],[0,3.9,0],.1)); R.add(tube([0,3.9,0],[-.62,3.2,0],.09)); R.add(tube([0,3.9,0],[.62,3.2,0],.09));
 // balloons (lungs)
 const bm=new T.MeshPhysicalMaterial({color:lin('#ff2d75'),roughness:.3,clearcoat:.8,clearcoatRoughness:.2,transparent:true,opacity:.92});
 const balls=[-1,1].map(s=>{ const g=new T.Group(); g.position.set(s*.62,3.2,0); const b=mesh(new T.SphereGeometry(.5,32,24),bm); b.scale.set(.6,.75,.6); b.position.y=-.4; g.add(b); const nk=mesh(new T.CylinderGeometry(.1,.14,.16,16),bm); nk.position.y=-.02; g.add(nk); R.add(g); return b; });
 // rubber membrane
 const segs=48, rings=12, Rm=1.62; const mg=new T.BufferGeometry(); const pos=[],idx=[];
 for(let i=0;i<=rings;i++) for(let j=0;j<=segs;j++){ const r=Rm*i/rings, a=j/segs*6.283; pos.push(Math.cos(a)*r,0,Math.sin(a)*r); }
 for(let i=0;i<rings;i++) for(let j=0;j<segs;j++){ const a=i*(segs+1)+j, b=a+segs+1; idx.push(a,b,a+1,b,b+1,a+1); }
 mg.setIndex(idx); mg.setAttribute('position',new T.Float32BufferAttribute(pos,3)); mg.computeVertexNormals();
 const mem=mesh(mg,new T.MeshStandardMaterial({color:lin('#f43f5e'),roughness:.45,side:T.DoubleSide,emissive:lin('#4c0519'),emissiveIntensity:.4})); mem.position.y=1.3; R.add(mem);
 const knob=new T.Group(); knob.add(at(mesh(new T.CylinderGeometry(.03,.03,.5,8),M('#f6c344')),0,-.25,0)); knob.add(at(mesh(new T.SphereGeometry(.13,16,12),M('#f6c344',{roughness:.3})),0,-.55,0)); knob.add(at(new T.Mesh(new T.SphereGeometry(.5,12,8),new T.MeshBasicMaterial({visible:false})),0,-.5,0)); R.add(knob); E.picks.push({o:knob,id:'mem',drag:true},{o:mem,id:'mem',drag:true});
 const pull=label('✋ Тартып көр ⬇',{bg:'#fff7d6',h:.3}); R.add(pull);
 // air arrow
 const arrow=new T.Group(); const am=M('#38bdf8',{emissive:lin('#38bdf8'),emissiveIntensity:.5}); arrow.add(at(mesh(new T.CylinderGeometry(.05,.05,.5,10),am),0,.25,0)); arrow.add(at(mesh(new T.ConeGeometry(.13,.25,16),am),0,-.12,0)); arrow.children[1].rotation.x=Math.PI; arrow.position.set(0,6.4,0); R.add(arrow);
 const L1=label('Кеңірдек',{h:.3}); L1.position.set(1.35,5.25,0); R.add(L1);
 const L2=label('Өкпе',{dot:'#ff7aa2',h:.3}); L2.position.set(-1.25,2.55,.8); R.add(L2);
 const L3=label('Көкет',{dot:'#ff6b6b',h:.3}); L3.position.set(2.05,.75,1.2); R.add(L3);
 const L4=label('Кеуде қуысы',{h:.3}); L4.position.set(1.95,4.2,.4); R.add(L4);
 let v=0, vs=0, prev=0;
 E.tick=(t,dt)=>{ vs+=(v-vs)*Math.min(1,dt*8); const p=mg.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const r=Math.min(1,Math.hypot(x,z)/Rm); p.setY(i,-vs*1.0*(1-r*r)); } p.needsUpdate=true; mg.computeVertexNormals();
  knob.position.y=1.3-vs*1.0; pull.visible=vs<.08; pull.position.set(-1.35,.55-vs+Math.sin(t*4)*.06,1.4); balls.forEach(b=>{ const s=.6+vs*.38; b.scale.set(s,.75+vs*.4,s); b.position.y=-.4-vs*.18; });
  const dv=vs-prev; prev=vs; arrow.visible=Math.abs(dv)>.0008; arrow.rotation.z=dv>0?0:Math.PI; arrow.position.y=6.35+((t*1.5)%1)*(dv>0?-.4:.4); };
 E.api={ set(o){ v=o.v; } };
}

window.LAB3D={ ok:true,
 kinds:{}, kit:{T,lin,M,GLASS,LIQ,mesh,at,ease,lerp,label,setLabel,base,mountEl,testTube,setLevel,beaker,bottle,pipette,drop,E},
 mount(el,kind){ try{ E.api=null; if(kind==='blood') blood(el); else if(kind==='amyl') amyl(el); else if(kind==='breath') breath(el); else if(this.kinds[kind]) this.kinds[kind](el); else return false; return !!E.scene; }catch(e){ console.warn(e); return false; } },
 set(o){ if(E.api) try{ E.api.set(o); }catch(e){ console.warn(e); } },
 busy(){ return E.api&&E.api.busy?E.api.busy():false; },
 stop(){ dispose(); E.api=null; if(E.r&&E.r.domElement.parentNode) E.r.domElement.parentNode.removeChild(E.r.domElement); E.el=null; } };
})();
