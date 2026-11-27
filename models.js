window.BIO3D = (function(){
'use strict';
const T = () => window.THREE;
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const V = (x,y,z) => new (T().Vector3)(x,y,z);

function M(color, o){ const THREE=T(); return new THREE.MeshStandardMaterial(Object.assign({color, roughness:.5, metalness:.05, emissive:new THREE.Color(color), emissiveIntensity:.14}, o||{})); }
function G(color, op){ const THREE=T(); return M(color,{transparent:true, opacity:op, depthWrite:false, side:THREE.DoubleSide, roughness:.25, emissiveIntensity:.25}); }
function sph(r, mat, x=0,y=0,z=0, sx=1,sy=1,sz=1, seg=28){ const THREE=T(); const m=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.round(seg*.7)),mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); return m; }
function cyl(a,b,r,mat,rTop,seg=14){ const THREE=T(); const A=V(...a),B=V(...b); const d=B.clone().sub(A); const L=d.length();
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rTop==null?r:rTop, r, L, seg), mat);
  m.position.copy(A).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); return m; }
function setCyl(m,A,B){ const d=B.clone().sub(A); const L=d.length(); m.position.copy(A).addScaledVector(d,.5); m.scale.set(1,L,1); m.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); }
function tube(pts, r, mat, seg=80){ const THREE=T(); const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p))); const m=new THREE.Mesh(new THREE.TubeGeometry(c,seg,r,10,false),mat); m.userData.curve=c; return m; }
function grp(){ return new (T().Group)(); }
const sm = x => x<=0?0:x>=1?1:x*x*(3-2*x);
const lerp=(a,b,u)=>a+(b-a)*u;

/* ---------- CELL ---------- */
function cell(){ const THREE=T(); const g=grp(); seed=11;
  const memb=new THREE.Mesh(new THREE.SphereGeometry(2.2,64,48,Math.PI,Math.PI*1.5), M('#3fb6ff',{transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,emissiveIntensity:.3}));
  g.add(memb);
  g.add(sph(2.1,G('#1c5fa8',.12)));
  const nuc=new THREE.Mesh(new THREE.SphereGeometry(.8,48,36,Math.PI,Math.PI*1.5), M('#8a4dff',{side:THREE.DoubleSide,emissiveIntensity:.35})); nuc.position.set(-.15,.1,-.1); g.add(nuc);
  const nucl=sph(.3,M('#3b1680',{emissiveIntensity:.4}),0,.2,.05); g.add(nucl);
  const mitos=[]; [[1.25,-.55,.85,.5],[.45,.95,1.25,1.2],[-1.3,-.8,.75,2],[1.35,.65,-.6,.3],[-.6,-1.45,-.8,1],[.2,-.4,1.6,2.5]].forEach(p=>{
    const mt=grp(); mt.position.set(p[0],p[1],p[2]); mt.rotation.set(p[3],p[3]*1.3,p[3]*.7);
    mt.add(sph(.24,M('#ff8a3d'),0,0,0,1.9,.75,.75)); mt.add(sph(.2,M('#ffd08a',{emissiveIntensity:.3}),0,0,0,1.7,.4,.62)); g.add(mt); mitos.push(mt); });
  const ers=[]; for(let i=0;i<6;i++){ const R=1.05+i*.11; const tor=new THREE.Mesh(new THREE.TorusGeometry(R,.045,8,70,Math.PI*(.7+rnd()*.4)), M('#4f8cff',{emissiveIntensity:.3}));
    tor.position.copy(nuc.position); tor.rotation.set(rnd()*3,rnd()*3,rnd()*3); g.add(tor); ers.push(tor);
    if(i>2){ for(let k=0;k<14;k++){ const a=k*.17; const b=sph(.045,M('#d6c8ff'),R*Math.cos(a),R*Math.sin(a),.05,1,1,1,8); tor.add(b);} } }
  const gol=grp(); gol.position.set(1.15,-.3,.55); gol.rotation.set(.3,.9,.4);
  for(let j=0;j<5;j++){ const t=new THREE.Mesh(new THREE.TorusGeometry(.55-.06*j,.055,8,40,Math.PI*.75), M('#ffc94a',{emissiveIntensity:.3})); t.position.z=j*.13; t.rotation.z=.6; gol.add(t); }
  for(let j=0;j<5;j++) gol.add(sph(.06,M('#ffe08a'),.75*Math.cos(j),.75*Math.sin(j)*.5,.3+j*.05,1,1,1,10));
  g.add(gol);
  const lys=[]; [[.3,-1.25,1.15],[-1.4,.7,.95],[.95,1.5,.25]].forEach(p=>{ const l=sph(.17,M('#46e08a',{emissiveIntensity:.3}),...p); g.add(l); lys.push(l); });
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,6,6), M('#c9b6ff'), 180); const dm=new THREE.Object3D();
  for(let i=0;i<180;i++){ const r=1.05+rnd()*.95, th=rnd()*Math.PI*2, ph=Math.acos(2*rnd()-1); dm.position.set(r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph), r*Math.sin(ph)*Math.sin(th)); dm.updateMatrix(); im.setMatrixAt(i,dm.matrix); } g.add(im);
  const cen=grp(); cen.position.set(-.9,1.25,.45); cen.add(cyl([0,-.15,0],[0,.15,0],.06,M('#7ff0ff'))); const c2=cyl([-.15,0,0],[.15,0,0],.06,M('#7ff0ff')); c2.position.x=.18; cen.add(c2); g.add(cen);
  const firstBead=ers[3].children[3];
  return { g, dist:7.2, rot:[.25,-.75],
    labels:[{k:'memb',p:[-1.2,1.3,1.3]},{k:'nuc',p:[-.15,.9,-.1]},{k:'nucl',obj:nucl},{k:'mito',obj:mitos[0]},{k:'er',obj:ers[1],off:[1.16,0,0]},{k:'gol',obj:gol},{k:'rib',obj:firstBead},{k:'lys',obj:lys[0]},{k:'cent',obj:cen}],
    update(t){ mitos.forEach((m,i)=>{ m.position.y += Math.sin(t*1.2+i)*.0015; }); lys.forEach((l,i)=>l.scale.setScalar(1+.08*Math.sin(t*2+i))); } };
}

/* ---------- MITOSIS ---------- */
function mitosis(){ const THREE=T(); const g=grp(); seed=5;
  const cols=['#ff5d8f','#4fd1ff','#ffd24a','#7cf29a'], lens=[1.15,.95,.8,.65];
  const membA=sph(2.3,G('#3fb6ff',.14),0,0,0,.95,1,1,40), membB=sph(2.3,G('#3fb6ff',.14),0,0,0,.95,1,1,40); g.add(membA,membB);
  const env=sph(1.05,G('#a77bff',.22)); g.add(env);
  const envL=sph(.75,G('#a77bff',.0)), envR=sph(.75,G('#a77bff',.0)); envL.position.x=-1.75; envR.position.x=1.75; g.add(envL,envR);
  const poles=[-2.05,2.05].map(x=>{ const p=grp(); p.position.x=x; p.add(cyl([0,-.13,0],[0,.13,0],.06,M('#7ff0ff'))); const q=cyl([0,0,-.13],[0,0,.13],.06,M('#7ff0ff')); p.add(q); g.add(p); return p; });
  const chs=[]; const K=[];
  for(let k=0;k<4;k++){ const p0=[(rnd()-.5)*1.1,(rnd()-.5)*1.1,(rnd()-.5)*.9], r0=rnd()*3; const yk=[-.8,-.27,.27,.8][k], zk=(rnd()-.5)*.4;
    for(const s of [-1,1]){ const m=sph(.11,M(cols[k],{emissiveIntensity:.3}),0,0,0,1,lens[k]*4.3,1,16); g.add(m); chs.push(m);
      K.push([ {p:[p0[0]+s*.1,p0[1],p0[2]],r:r0+s*.3}, {p:[s*.11,yk,zk],r:s*.28}, {p:[s*1.35,yk*.75,zk],r:s*1.25}, {p:[s*1.75,yk*.42,zk*.6],r:s*.4+r0*.2} ]); } }
  const lg=new THREE.BufferGeometry(); const lp=new Float32Array(16*3*2); lg.setAttribute('position',new THREE.BufferAttribute(lp,3));
  const lmat=new THREE.LineBasicMaterial({color:'#9ff3ff',transparent:true,opacity:.0}); const lines=new THREE.LineSegments(lg,lmat); g.add(lines);
  let f=0, auto=true; const names=['Профаза','Метафаза','Анафаза','Телофаза'];
  const desc=['хромосомалар спиральданады, ядро қабықшасы ыдырайды','хромосомалар экватор жазықтығына тізіледі','хроматидалар полюстерге ажырайды','екі ядро түзіліп, жасуша бөлінеді'];
  function apply(){ const i=Math.floor(f)%4, loc=f-Math.floor(f); const u=i===3?0:sm((loc-.55)/.45); const j=(i+1)%4;
    chs.forEach((m,n)=>{ const a=K[n][i], b=K[n][j]; m.position.set(lerp(a.p[0],b.p[0],u),lerp(a.p[1],b.p[1],u),lerp(a.p[2],b.p[2],u)); m.rotation.z=lerp(a.r,b.r,u); });
    const ph=i+u; env.material.opacity = .22*(1-sm(ph/0.9)); env.visible=env.material.opacity>.01;
    const tel=i===3?1:(i===2?u:0); envL.material.opacity=envR.material.opacity=.25*tel;
    const sep=i===3?.85:(i===2?u*.85:0); membA.position.x=-sep; membB.position.x=sep; const sc=1-.22*(sep/.85); membA.scale.set(.95*sc,sc,sc); membB.scale.set(.95*sc,sc,sc);
    const spin = ph<0.6?0: ph<3.2? Math.min(1,(ph-.6)/.4): Math.max(0,1-(ph-3.2)/.5); lmat.opacity=.55*spin;
    chs.forEach((m,n)=>{ const s=n%2===0?-1:1; const P=poles[s<0?0:1].position; lp.set([P.x,P.y,P.z,m.position.x,m.position.y,m.position.z],n*6); });
    for(let n=0;n<8;n++){ const s=n<4?0:1, a=n*.8; const P=poles[s].position; lp.set([P.x,P.y,P.z,P.x*.55,Math.sin(a)*1.2,Math.cos(a)*1.0],(8+n)*6);}
    lg.attributes.position.needsUpdate=true; }
  apply();
  let statusEl=null;
  return { g, dist:7.4, rot:[.15,-.2],
    labels:[{k:'chr',obj:chs[0],off:[0,.12,0]},{k:'spin',obj:lines,off:[1.0,.62,0]},{k:'pole',obj:poles[1]},{k:'env',obj:env,off:[0,1.0,0]},{k:'cm',obj:membB,off:[0,2.3,0]}],
    controls:{ html: names.map((n,i)=>`<button data-ph="${i}">${n}</button>`).join('')+'<button data-ph="auto" class="on">▶ Авто</button>',
      bind(root){ root.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; root.querySelectorAll('button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); if(b.dataset.ph==='auto'){auto=true;} else {auto=false; f=+b.dataset.ph+.01; apply();} }); } },
    status(){ const i=Math.floor(f)%4; return names[i]+': '+desc[i]; },
    update(t,dt){ if(auto){ f+=dt/3.2; if(f>=4) f=0; apply(); } } };
}

/* ---------- DNA ---------- */
function dna(){ const THREE=T(); const g=grp(); const inner=grp(); g.add(inner);
  const seq='АТГЦГАТТЦГАЦТГАТЦГГАТЦ', pair={'А':'Т','Т':'А','Г':'Ц','Ц':'Г'}, col={'А':'#ff5a6e','Т':'#4fc3ff','Г':'#7ce38b','Ц':'#ffd34d'};
  const N=seq.length, rise=.34, R=1.15, tw=2*Math.PI/10, off=Math.PI*.78;
  const s1=[],s2=[]; for(let i=0;i<=N*4;i++){ const u=i/4, y=(u-N/2)*rise, a=u*tw; s1.push([R*Math.cos(a),y,R*Math.sin(a)]); s2.push([R*Math.cos(a+off),y,R*Math.sin(a+off)]); }
  inner.add(tube(s1,.1,M('#9ad7ff',{emissiveIntensity:.35}),300)); inner.add(tube(s2,.1,M('#c4a7ff',{emissiveIntensity:.35}),300));
  const L={};
  for(let i=0;i<N;i++){ const y=(i-N/2)*rise, a=i*tw; const p1=[R*Math.cos(a),y,R*Math.sin(a)], p2=[R*Math.cos(a+off),y,R*Math.sin(a+off)]; const mid=[(p1[0]+p2[0])/2,y,(p1[2]+p2[2])/2];
    const b1=seq[i], b2=pair[b1];
    const c1=cyl(p1,mid,.085,M(col[b1],{emissiveIntensity:.3})), c2=cyl(mid,p2,.085,M(col[b2],{emissiveIntensity:.3})); inner.add(c1,c2);
    const bead=sph(.17,M('#e6f6ff'),...p1,1,1,1,14); inner.add(bead); inner.add(sph(.17,M('#efe6ff'),...p2,1,1,1,14));
    const h=sph(.05,M('#ffffff',{emissiveIntensity:.8}),...mid,1,1,1,8); inner.add(h);
    if(i===8) L.bead=bead; if(!L.at && (b1==='А'||b1==='Т') && i>5) L.at=c1; if(!L.gc && (b1==='Г'||b1==='Ц') && i>9) L.gc=c2; if(i===12) L.h=h; }
  g.rotation.z=.25;
  return { g, dist:10, rot:[.1,0],
    labels:[{k:'bb',obj:L.bead,off:[0,.2,0]},{k:'at',obj:L.at},{k:'gc',obj:L.gc},{k:'hb',obj:L.h},{k:'nt',p:[0,3.4,0]}],
    update(t,dt){ inner.rotation.y+=dt*.35; } };
}

/* ---------- PROTEIN SYNTHESIS ---------- */
function protein(){ const THREE=T(); const g=grp();
  const seq='АУГГЦУААААГЦЦУУГГАУГЦЦАЦУ', col={'А':'#ff5a6e','У':'#ff9bd2','Г':'#7ce38b','Ц':'#ffd34d'};
  const boxes=[]; for(let i=0;i<seq.length;i++){ const b=new THREE.Mesh(new THREE.BoxGeometry(.26,.32,.26),M(col[seq[i]],{emissiveIntensity:.3})); b.position.set(-4.4+i*.36+Math.floor(i/3)*.06,-1.05,0); g.add(b); boxes.push(b); }
  g.add(cyl([-4.6,-1.25,0],[4.9,-1.25,0],.04,M('#ffffff')));
  const rib=grp(); const small=sph(.9,G('#6ec3ff',.55),0,-1.35,0,1.25,.45,.8); const large=sph(.9,G('#4d7bff',.5),0,-.05,0,1.45,.85,1); rib.add(small,large); g.add(rib);
  const beads=[]; for(let i=0;i<14;i++){ const b=sph(.16,M(['#ffd34d','#7cf29a','#ff7aa8','#8fd3ff'][i%4],{emissiveIntensity:.35}),0,0,0,1,1,1,14); g.add(b); beads.push(b); }
  const trna=grp(); trna.add(cyl([0,-.4,0],[0,.4,0],.07,M('#c9a2ff'))); trna.add(sph(.12,M('#c9a2ff'),-.18,.2,0)); trna.add(sph(.12,M('#c9a2ff'),.18,.2,0));
  [-.12,0,.12].forEach(x=>trna.add(new THREE.Mesh(new THREE.BoxGeometry(.1,.16,.12),M('#ffffff')))); trna.children.slice(3).forEach((c,i)=>c.position.set(-.12+i*.12,-.48,0));
  const aa=sph(.17,M('#ffd34d',{emissiveIntensity:.4}),0,.62,0,1,1,1,14); trna.add(aa); g.add(trna);
  let n=1;
  return { g, dist:10, rot:[.25,-.35],
    labels:[{k:'mrna',obj:boxes[1],off:[0,-.3,0]},{k:'rib',obj:large,off:[0,.8,0]},{k:'ribs',obj:small,off:[-.6,-.6,0]},{k:'trna',obj:trna,off:[.25,0,0]},{k:'aa',obj:aa},{k:'pep',obj:beads[3]}],
    status(){ return 'Трансляция: рибосома иРНҚ бойымен жылжиды · тізбектегі амин қышқылы: '+n; },
    update(t){ const p=(t/16)%1; const x=-3.7+7.6*p; rib.position.x=x; const steps=p*13; n=Math.min(14,Math.floor(steps)+1);
      beads.forEach((b,i)=>{ b.visible=i<n; const j=n-1-i; b.position.set(x-.05-j*.27, .75+j*.2+.18*Math.sin(j*1.3+t), .15*Math.cos(j)); });
      const q=steps-Math.floor(steps); trna.visible=q<.85; trna.position.set(x+.25, lerp(2.6,-.25,sm(q/.6)), .25);
      aa.visible=q<.6; } };
}

/* ---------- DIGESTIVE ---------- */
function digest(){ const THREE=T(); const g=grp(); g.position.y=-.1;
  g.add(sph(.4,M('#ff7b93'),0,4.15,.3,1,.6,.8));
  const eso=tube([[0,4.0,.25],[0,3.5,0],[.05,2.6,0],[.15,1.8,0],[.4,1.3,0]],.12,M('#ff9aa8'),60); g.add(eso);
  const sto=sph(1,M('#ff8fa3',{emissiveIntensity:.2}),.75,.95,0,.98,.6,.55); sto.rotation.z=.6; g.add(sto);
  const liv=sph(1,M('#b5453a'),-.85,1.5,.15,1.45,.62,.85); liv.rotation.z=.25; g.add(liv);
  const gall=sph(.2,M('#5fd28d'),-.5,.85,.62,1,1.3,1); g.add(gall);
  const pan=sph(1,M('#ffd27a'),.6,.3,-.35,1.0,.2,.22); pan.rotation.z=.15; g.add(pan);
  const duo=tube([[.1,.5,.1],[-.35,.42,.15],[-.6,.05,.15],[-.35,-.3,.15],[.15,-.35,.1],[.45,-.3,.0]],.14,M('#ffb3a0'),50); g.add(duo);
  const sp=[[.45,-.3,0]]; for(let r=0;r<6;r++){ const y=-.65-r*.32; const L=r%2===0?[ .95,-.95]:[-.95,.95]; for(let k=0;k<=6;k++){ const x=lerp(L[0],L[1],k/6); sp.push([x,y+.06*Math.sin(k*2),.25+.18*Math.sin(k*1.7+r)]); } }
  const small=tube(sp,.13,M('#ff9fb0',{emissiveIntensity:.2}),420); g.add(small);
  const large=tube([[-1.45,-2.55,.1],[-1.5,-1.6,.2],[-1.45,-.5,.2],[-.6,-.38,.42],[.4,-.45,.42],[1.45,-.42,.2],[1.55,-1.5,.2],[1.45,-2.45,.2],[.9,-2.85,.2],[.25,-2.9,.1],[.05,-3.3,0],[0,-3.8,0]],.27,M('#d99a6c'),160); g.add(large);
  g.add(tube([[-1.45,-2.55,.1],[-1.3,-2.9,.2],[-1.2,-3.05,.25]],.07,M('#d99a6c'),12));
  const bolus=sph(.17,M('#ffe07a',{emissiveIntensity:.5}),0,0,0,1,1,1,14); g.add(bolus);
  return { g, dist:11.5, rot:[.12,-.2],
    labels:[{k:'mouth',p:[0,4.35,.5]},{k:'eso',p:[.06,2.6,.1]},{k:'sto',p:[1.35,1.25,.35]},{k:'liv',p:[-1.45,1.85,.45]},{k:'gall',obj:gall},{k:'pan',p:[1.05,.38,-.2]},{k:'duo',p:[-.62,.05,.25]},{k:'small',p:[0,-1.3,.5]},{k:'large',p:[-1.55,-1.6,.4]},{k:'rect',p:[0,-3.6,.15]}],
    update(t){ const u=(t*.22)%1; bolus.position.copy(eso.userData.curve.getPointAt(u)); bolus.scale.setScalar(u>.92?1-(u-.92)*10:1); } };
}

/* ---------- VILLI ---------- */
function villi(){ const THREE=T(); const g=grp(); seed=3;
  const base=new THREE.Mesh(new THREE.BoxGeometry(6.4,.5,4),M('#ff8fa3')); base.position.y=-.25; g.add(base);
  const vs=[]; let cap0,lac0;
  for(let i=0;i<4;i++) for(let j=0;j<3;j++){ const v=grp(); v.position.set(-2.4+i*1.6,0,-1.25+j*1.25);
    v.add(cyl([0,0,0],[0,2.0,0],.42,G('#ff9fb3',.45),.36,24)); v.add(sph(.36,G('#ff9fb3',.45),0,2.0,0,1,1,1,24));
    const hp=[]; for(let k=0;k<=40;k++){ const a=k*.55; hp.push([.24*Math.cos(a),.1+k*.05,.24*Math.sin(a)]); }
    const cap=tube(hp,.03,M('#ff3045',{emissiveIntensity:.4}),120); v.add(cap);
    const lac=cyl([0,.05,0],[0,2.05,0],.075,M('#fff2b3',{emissiveIntensity:.4})); v.add(lac); v.add(sph(.075,M('#fff2b3'),0,2.05,0));
    if(!cap0){cap0=cap;lac0=lac;} g.add(v); vs.push(v); }
  const parts=[]; const cols=['#5cff8a','#4fb8ff','#ffd84a'];
  for(let i=0;i<45;i++){ const p=sph(.075,M(cols[i%3],{emissiveIntensity:.6}),(rnd()-.5)*6,1+rnd()*3,(rnd()-.5)*3.6,1,1,1,10); p.userData.v=.4+rnd()*.5; g.add(p); parts.push(p); }
  return { g, dist:9.5, rot:[.38,-.4],
    labels:[{k:'vil',obj:vs[5],off:[0,2.4,0]},{k:'cap',obj:cap0,off:[.25,1.0,0]},{k:'lac',obj:lac0,off:[0,.5,0]},{k:'epi',p:[2.6,-.2,2.0]},{k:'nut',obj:parts[0]}],
    update(t,dt){ parts.forEach(p=>{ p.position.y-=dt*p.userData.v; p.position.x+=Math.sin(t+p.userData.v*9)*dt*.1; if(p.position.y<.4){ p.position.y=3.8; p.position.x=(Math.random()-.5)*6; } }); } };
}

/* ---------- BLOOD ---------- */
function rbcGeo(R){ const THREE=T(); const pts=[]; const N=14;
  for(let i=0;i<=N;i++){ const r=R*i/N, x=r/R; const h=R*(.13+.36*x*x)*Math.sqrt(Math.max(0,1-x*x*x*x)); pts.push(new THREE.Vector2(r,h)); }
  for(let i=N;i>=0;i--){ const r=R*i/N, x=r/R; const h=R*(.13+.36*x*x)*Math.sqrt(Math.max(0,1-x*x*x*x)); pts.push(new THREE.Vector2(r,-h)); }
  return new THREE.LatheGeometry(pts,36); }
function blood(){ const THREE=T(); const g=grp(); seed=9;
  const ves=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.75,10,48,1,true),G('#ff4d5e',.14)); ves.rotation.z=Math.PI/2; g.add(ves);
  const geo=rbcGeo(.42), rm=M('#e8283c',{emissiveIntensity:.25,roughness:.4});
  const cells=[];
  function add(m,sp){ const r=Math.sqrt(rnd())*1.3, a=rnd()*6.28; m.position.set((rnd()-.5)*10, r*Math.cos(a), r*Math.sin(a)); m.rotation.set(rnd()*3,rnd()*3,rnd()*3); m.userData={sp, w:[(rnd()-.5)*1.5,(rnd()-.5)*1.5]}; g.add(m); cells.push(m); return m; }
  const rbcs=[]; for(let i=0;i<46;i++) rbcs.push(add(new THREE.Mesh(geo,rm),.8+rnd()*.5));
  const wg=new THREE.IcosahedronGeometry(.5,3); const pa=wg.attributes.position; for(let i=0;i<pa.count;i++){ const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i); const k=1+.09*Math.sin(9*x)*Math.sin(9*y)*Math.sin(9*z); pa.setXYZ(i,x*k,y*k,z*k);} wg.computeVertexNormals();
  const wbcs=[]; for(let i=0;i<3;i++) wbcs.push(add(new THREE.Mesh(wg,M('#e9e0ff',{emissive:new THREE.Color('#8a6bff'),emissiveIntensity:.25})),.35));
  const plts=[]; for(let i=0;i<20;i++) plts.push(add(sph(.1,M('#ffd36b',{emissiveIntensity:.4}),0,0,0,1,.4,1,12),1.1+rnd()*.4));
  return { g, dist:8.2, rot:[.25,-.5],
    labels:[{k:'rbc',obj:rbcs[3]},{k:'wbc',obj:wbcs[0]},{k:'plt',obj:plts[2]},{k:'pls',p:[0,.35,1.2]},{k:'wall',p:[1.5,1.2,1.2]}],
    update(t,dt){ cells.forEach(c=>{ c.position.x+=dt*c.userData.sp; if(c.position.x>5) c.position.x=-5; c.rotation.x+=dt*c.userData.w[0]; c.rotation.y+=dt*c.userData.w[1]; }); } };
}

/* ---------- BLOOD GROUP ---------- */
function bloodgroup(){ const THREE=T(); const g=grp(); seed=21;
  const R=1.9; const cellM=new THREE.Mesh(rbcGeo(R),M('#e8283c',{emissiveIntensity:.25,roughness:.45})); const disc=grp(); disc.add(cellM); disc.rotation.x=1.05; g.add(disc);
  const h=r=>{ const x=r/R; return R*(.13+.36*x*x)*Math.sqrt(Math.max(0,1-x*x*x*x)); };
  const ags={A:[],B:[],D:[]}; const types=['A','B','D'];
  const geoA=new THREE.ConeGeometry(.11,.3,10), geoB=new THREE.BoxGeometry(.2,.2,.2), geoD=new THREE.SphereGeometry(.11,12,10);
  const mA=M('#3d8bff',{emissiveIntensity:.5}), mB=M('#ff9b3d',{emissiveIntensity:.5}), mD=M('#3fe07a',{emissiveIntensity:.5});
  let idx=0;
  [[R*.92,20],[R*.6,12],[R*.3,6]].forEach(([r,n])=>{ for(let k=0;k<n;k++){ const a=k/n*6.283+r; for(const side of [1,-1]){ const tp=types[idx++%3];
     const m=new THREE.Mesh(tp==='A'?geoA:tp==='B'?geoB:geoD, tp==='A'?mA:tp==='B'?mB:mD);
     const y=side*(h(r)+.09); m.position.set(r*Math.cos(a), y, r*Math.sin(a)); if(side<0) m.rotation.x=Math.PI; disc.add(m); ags[tp].push(m);} } });
  function Y(color){ const y=grp(); const mm=M(color,{emissiveIntensity:.5}); y.add(cyl([0,-.3,0],[0,0,0],.04,mm)); y.add(cyl([0,0,0],[-.18,.25,0],.04,mm)); y.add(cyl([0,0,0],[.18,.25,0],.04,mm)); return y; }
  const abA=[],abB=[]; for(let i=0;i<16;i++){ const isA=i%2===0; const y=Y(isA?'#22d3ee':'#f472b6'); const r=2.7+rnd()*.7, a=rnd()*6.28, e=(rnd()-.5)*2.2; y.position.set(r*Math.cos(a),e,r*Math.sin(a)); y.userData={r,a,e,s:.15+rnd()*.2}; y.rotation.set(rnd()*3,rnd()*3,rnd()*3); g.add(y); (isA?abA:abB).push(y); }
  const st={g:'A',rh:true};
  const info={ '0':['I (0)','антиген жоқ','α және β'], A:['II (A)','A','β'], B:['III (B)','B','α'], AB:['IV (AB)','A, B','жоқ'] };
  function apply(){ const has=st.g; ags.A.forEach(m=>m.visible=has==='A'||has==='AB'); ags.B.forEach(m=>m.visible=has==='B'||has==='AB'); ags.D.forEach(m=>m.visible=st.rh);
    abA.forEach(m=>m.visible=has==='0'||has==='B'); abB.forEach(m=>m.visible=has==='0'||has==='A'); }
  apply();
  return { g, dist:8.5, rot:[.2,0],
    labels:[{k:'rbc',obj:disc,off:[R*.75,.5,0]},{k:'agA',obj:ags.A[0]},{k:'agB',obj:ags.B[0]},{k:'agD',obj:ags.D[0]},{k:'abA',obj:abA[0]},{k:'abB',obj:abB[0]}],
    controls:{ html:'<span class="lbl">Қан тобы:</span>'+['0','A','B','AB'].map(k=>`<button data-g="${k}" class="${k==='A'?'on':''}">${info[k][0]}</button>`).join('')+'<button data-rh="1" class="on">Rh+</button><button data-rh="0">Rh−</button>',
      bind(root){ root.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
        if(b.dataset.g){ st.g=b.dataset.g; root.querySelectorAll('[data-g]').forEach(x=>x.classList.toggle('on',x===b)); }
        if(b.dataset.rh){ st.rh=b.dataset.rh==='1'; root.querySelectorAll('[data-rh]').forEach(x=>x.classList.toggle('on',x===b)); }
        apply(); }); } },
    status(){ const i=info[st.g]; return i[0]+' Rh'+(st.rh?'+':'−')+' · эритроцитте: '+i[1]+(st.rh?' + D':'')+' · плазмада: '+i[2]; },
    update(t,dt){ disc.rotation.y+=dt*.25; [...abA,...abB].forEach(y=>{ y.userData.a+=dt*y.userData.s; const u=y.userData; y.position.set(u.r*Math.cos(u.a),u.e+.15*Math.sin(t+u.r),u.r*Math.sin(u.a)); y.rotation.y+=dt*.6; }); } };
}

/* ---------- LUNGS ---------- */
function lungs(){ const THREE=T(); const g=grp(); g.position.y=-.2; seed=4;
  const lar=cyl([0,3.25,0],[0,3.85,0],.32,M('#7cc6ff',{emissiveIntensity:.3}),.28); g.add(lar);
  const tra=cyl([0,1.3,0],[0,3.3,0],.22,G('#9fe3ff',.6)); g.add(tra);
  for(let y=1.45;y<3.2;y+=.2){ const r=new THREE.Mesh(new THREE.TorusGeometry(.23,.035,6,24,Math.PI*1.6),M('#ffffff',{emissiveIntensity:.4})); r.rotation.set(Math.PI/2,0,Math.PI*.7); r.position.y=y; g.add(r); }
  const bm=M('#b9ecff',{emissiveIntensity:.35}); let firstB=null;
  function br(p,d,len,r,depth){ const e=p.clone().addScaledVector(d,len); const c=cyl(p.toArray(),e.toArray(),r,bm,r*.8,8); g.add(c); if(!firstB) firstB=c;
    if(depth<=0) return; for(const s of [-1,1]){ const nd=d.clone().applyAxisAngle(V(0,0,1),s*(.35+rnd()*.3)).applyAxisAngle(V(0,1,0),(rnd()-.5)*1.5).normalize(); br(e,nd,len*.74,r*.72,depth-1); } }
  br(V(0,1.3,0),V(-.78,-.62,0).normalize(),.9,.14,4); br(V(0,1.3,0),V(.78,-.62,0).normalize(),.85,.13,4);
  const rl=sph(1,G('#ff8fb1',.3),-1.3,-.15,0,1.18,1.95,.98,40), ll=sph(1,G('#ff8fb1',.3),1.3,-.2,0,1.06,1.82,.92,40); g.add(rl,ll);
  const dia=new THREE.Mesh(new THREE.SphereGeometry(2.8,48,20,0,Math.PI*2,0,.62),M('#ff6b6b',{transparent:true,opacity:.85,side:THREE.DoubleSide})); dia.scale.set(1.15,1,.8); g.add(dia);
  const ribs=grp(); for(let i=0;i<7;i++){ const tg=new THREE.TorusGeometry(2.45-Math.abs(i-2.5)*.08,.05,6,40,Math.PI*2-.5); tg.rotateZ(Math.PI/2+.25); tg.rotateX(Math.PI/2); const m=new THREE.Mesh(tg,G('#ffffff',.2)); m.scale.z=.62; m.position.y=1.5-i*.5; m.rotation.x=-.12; ribs.add(m); } g.add(ribs);
  const alv=grp(); alv.position.set(2.95,-1.6,1.1); [[0,0,0],[.25,.1,.1],[-.2,.15,.1],[.05,-.25,.1],[.2,-.15,-.15],[-.18,-.18,-.12],[0,.28,-.08]].forEach(p=>alv.add(sph(.17,G('#ff9fc0',.6),...p,1,1,1,16)));
  const hp=[]; for(let k=0;k<=30;k++){ const a=k*.6; hp.push([.33*Math.cos(a),-.3+k*.02,.33*Math.sin(a)]); } alv.add(tube(hp,.025,M('#ff3045',{emissiveIntensity:.5}),90));
  g.add(alv); g.add(cyl([2.2,-1.0,.6],[2.85,-1.45,1.0],.04,bm));
  let inh=true;
  return { g, dist:11, rot:[.12,-.25],
    labels:[{k:'lar',obj:lar},{k:'tra',p:[.25,2.3,.15]},{k:'bro',obj:firstB},{k:'rl',obj:rl,off:[-.55,.55,.6]},{k:'ll',obj:ll,off:[.55,.55,.6]},{k:'dia',obj:dia,off:[0,2.8,0]},{k:'alv',obj:alv,off:[0,.4,0]}],
    status(){ return inh?'Дем алу ↓ көкет жиырылып төмен түседі, кеуде көлемі артады':'Дем шығару ↑ көкет босаңсып көтеріледі, көлем кемиді'; },
    update(t){ const w=t*2*Math.PI/5; const s=(1-Math.cos(w))/2; inh=Math.sin(w)>0;
      rl.scale.set(1.18*(1+.07*s),1.95*(1+.05*s),.98*(1+.07*s)); ll.scale.set(1.06*(1+.07*s),1.82*(1+.05*s),.92*(1+.07*s));
      dia.position.y=-4.95-.42*s; dia.scale.y=1-.25*s; ribs.scale.set(1+.05*s,1,1+.06*s); alv.scale.setScalar(1+.12*s); } };
}

/* ---------- KIDNEY ---------- */
function beanPts(n){ const pts=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; let x=.72*Math.cos(a), y=1.2*Math.sin(a); if(x<0) x*=1-.5*Math.exp(-y*y/.22); pts.push([x,y]); } return pts; }
function kidney(){ const THREE=T(); const g=grp();
  const sg=new THREE.SphereGeometry(1,48,32); const pa=sg.attributes.position; for(let i=0;i<pa.count;i++){ let x=pa.getX(i)*.72,y=pa.getY(i)*1.2,z=pa.getZ(i)*.48; if(x<0) x*=1-.5*Math.exp(-y*y/.22); pa.setXYZ(i,x,y,z);} sg.computeVertexNormals();
  const kid=new THREE.Mesh(sg,M('#b43a3a',{roughness:.4})); kid.position.set(1.75,.9,0); kid.rotation.z=.15; g.add(kid);
  const sec=grp(); sec.position.set(-1.75,.9,0); sec.scale.x=-1; sec.rotation.z=.15; g.add(sec);
  const sh=new THREE.Shape(); beanPts(80).forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
  const ex=(shape,d,mat,z)=>{ const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}),mat); m.position.z=z; sec.add(m); return m; };
  const DS={side:THREE.DoubleSide};
  const cor=ex(sh,.4,M('#c4473f',DS),-.2);
  const meds=[]; for(let k=0;k<6;k++){ const a=-1.15+k*.46; const cx=.12+.5*Math.cos(a), cy=.95*Math.sin(a); const tx=-.22+.1*Math.cos(a), ty=.3*Math.sin(a); const nx=-Math.sin(a)*.17, ny=Math.cos(a)*.17*1.4;
    const tr=new THREE.Shape(); tr.moveTo(cx+nx,cy+ny); tr.lineTo(cx-nx,cy-ny); tr.lineTo(tx,ty); tr.lineTo(cx+nx,cy+ny); meds.push(ex(tr,.04,M('#7a1f2a',DS),.24)); }
  const pv=new THREE.Shape(); [[-.8,.13],[-.25,.5],[-.05,.32],[-.18,0],[-.05,-.32],[-.25,-.5],[-.8,-.13]].forEach((p,i)=>i?pv.lineTo(p[0],p[1]):pv.moveTo(p[0],p[1]));
  const pel=ex(pv,.04,M('#ffe39a',Object.assign({emissiveIntensity:.3},DS)),.27);
  const bla=sph(.75,G('#ffd166',.7),0,-2.9,.2,1,.85,.85,36); g.add(bla);
  const u1=tube([[1.32,.78,.05],[1.0,-.3,.2],[.7,-1.6,.25],[.45,-2.55,.25]],.07,M('#ffe39a',{emissiveIntensity:.3}),40);
  const u2=tube([[-1.0,.78,.05],[-.85,-.3,.2],[-.65,-1.6,.25],[-.45,-2.55,.25]],.07,M('#ffe39a',{emissiveIntensity:.3}),40); g.add(u1,u2);
  const ure=cyl([0,-3.55,.2],[0,-4.25,.2],.08,M('#ffe39a')); g.add(ure);
  g.add(cyl([.32,3.0,-.25],[.32,-2.0,-.25],.14,M('#ff3b4e'))); g.add(cyl([-.32,3.0,-.3],[-.32,-2.0,-.3],.16,M('#4a7bff')));
  const art=cyl([.32,1.0,-.15],[1.4,.95,-.05],.07,M('#ff3b4e')); g.add(art); g.add(cyl([.32,1.0,-.15],[-1.05,1.0,-.05],.07,M('#ff3b4e')));
  const vein=cyl([-.32,.8,-.3],[-1.05,.8,-.15],.08,M('#4a7bff')); g.add(vein); g.add(cyl([-.32,.8,-.3],[1.4,.78,-.2],.08,M('#4a7bff')));
  const drops=[]; for(let i=0;i<8;i++){ const d=sph(.06,M('#fff27a',{emissiveIntensity:.8}),0,0,0,1,1,1,8); d.userData={c:(i%2?u1:u2).userData.curve,o:i/8}; g.add(d); drops.push(d); }
  return { g, dist:11, rot:[.1,-.15],
    labels:[{k:'kid',obj:kid,off:[.5,.65,.3]},{k:'cor',obj:sec,off:[.55,.75,.25]},{k:'med',obj:meds[2],off:[.4,.25,.3]},{k:'pel',obj:sec,off:[-.45,.1,.35]},{k:'ure',p:[.8,-1.5,.3]},{k:'bla',obj:bla,off:[.7,.3,.3]},{k:'uret',p:[0,-4.1,.25]},{k:'art',obj:art},{k:'vein',obj:vein}],
    update(t){ drops.forEach(d=>{ const u=(t*.18+d.userData.o)%1; d.position.copy(d.userData.c.getPointAt(u)); }); } };
}

/* ---------- SKIN ---------- */
function skin(){ const THREE=T(); const g=grp(); seed=13;
  const box=(w,h,d,y,mat)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.y=y; g.add(m); return m; };
  const epi=box(4,.28,3,1.5,M('#f1c19a',{transparent:true,opacity:.92}));
  const mel=box(4,.05,3,1.34,M('#7a4a2c'));
  const der=box(4,1.5,3,.55,M('#f7a8a8',{transparent:true,opacity:.55,depthWrite:false}));
  const hyp=box(4,1.2,3,-.8,M('#ffe08a',{transparent:true,opacity:.7,depthWrite:false}));
  for(let i=0;i<22;i++) g.add(sph(.2+rnd()*.06,M('#ffd34d',{emissiveIntensity:.2}),-1.8+rnd()*3.6,-1.3+rnd()*.95,1.3+rnd()*.15,1,1,1,14));
  const hairs=[]; let seb0, fol0;
  [-1.1,.85].forEach(x=>{ const z=1.15; const hr=cyl([x,-.2,z],[x+.45,2.7,z],.045,M('#3a2a20')); g.add(hr); hairs.push(hr);
    const f=cyl([x,-.3,z],[x+.2,1.35,z],.13,G('#c97c5d',.55)); g.add(f); if(!fol0) fol0=f; g.add(sph(.18,M('#c0705a'),x,-.3,z));
    const sb=grp(); sb.position.set(x+.32,.75,z); [[0,0,0],[.12,.1,0],[.08,-.12,.05]].forEach(p=>sb.add(sph(.12,M('#fff0a0',{emissiveIntensity:.3}),...p,1,1,1,12))); g.add(sb); if(!seb0) seb0=sb;
    g.add(cyl([x+.12,.25,z],[x+.62,1.2,z],.04,M('#e0505a'))); });
  const hp=[]; for(let k=0;k<=60;k++){ const a=k*.42; hp.push([.22*Math.cos(a), -.55+k*.007, 1.15+.22*Math.sin(a)]); }
  const sw=tube(hp,.05,M('#7fd4ff',{emissiveIntensity:.4}),200); g.add(sw);
  const duct=tube([[.22,-.13,1.15],[.15,.3,1.2],[.25,.8,1.15],[.1,1.25,1.2],[.18,1.65,1.2]],.04,M('#7fd4ff',{emissiveIntensity:.4}),40); g.add(duct);
  const drop=sph(.1,G('#bfefff',.8),.18,1.7,1.2); g.add(drop);
  const art=tube([[-2,.05,1.32],[-1,.15,1.35],[0,-.02,1.35],[1,.12,1.35],[2,0,1.32]],.06,M('#ff3045'),40); g.add(art);
  g.add(tube([[-2,-.12,1.2],[-1,-.05,1.22],[0,-.18,1.22],[1,-.06,1.22],[2,-.15,1.2]],.06,M('#4a7bff'),40));
  [-.55,1.45].forEach(x=>g.add(tube([[x,.1,1.33],[x,1.2,1.33],[x+.15,1.25,1.33],[x+.2,.0,1.25]],.025,M('#ff5a6a'),24)));
  const rec=grp(); rec.position.set(1.45,-.9,1.2); [.22,.16,.1].forEach((r,i)=>rec.add(sph(r,G(['#e9f6ff','#c6e6ff','#9ed0ff'][i],.55),0,0,0,1,1.5,1,18))); g.add(rec);
  g.add(tube([[1.45,-.55,1.2],[1.3,.2,1.25],[1.15,1.15,1.25]],.03,M('#ffe14a',{emissiveIntensity:.4}),20));
  return { g, dist:8.5, rot:[.3,-.45],
    labels:[{k:'epi',p:[-1.6,1.66,1.5]},{k:'mel',p:[1.85,1.34,1.5]},{k:'der',p:[-1.75,.85,1.5]},{k:'hyp',p:[-1.7,-1.05,1.5]},{k:'hair',obj:hairs[0],off:[0,1.0,0]},{k:'seb',obj:seb0},{k:'sweat',obj:sw,off:[.25,-.35,1.15]},{k:'ves',obj:art,off:[-1,.15,1.35]},{k:'rec',obj:rec}],
    update(t){ const u=(t*.4)%1; drop.scale.setScalar(.3+u*1.1); drop.position.y=1.7+u*.05; } };
}

/* ---------- SKELETON ---------- */
function skeleton(){ const THREE=T(); const g=grp(); const bm=M('#efe6cf',{emissive:new THREE.Color('#9fd8ff'),emissiveIntensity:.08,roughness:.6});
  const bone=(a,b,r)=>{ g.add(cyl(a,b,r,bm)); g.add(sph(r*1.45,bm,...a,1,1,1,14)); g.add(sph(r*1.45,bm,...b,1,1,1,14)); };
  const L={};
  L.sk=sph(.47,bm,0,3.5,0,.9,1.05,1.05,36); g.add(L.sk); g.add(sph(.25,bm,0,3.05,.13,1.2,.7,1));
  [-.17,.17].forEach(x=>g.add(sph(.1,M('#1a2740'),x,3.5,.4,1,.8,.6)));
  const verts=[]; for(let i=0;i<26;i++){ const y=2.92-i*.108; const z=-.1+.09*Math.sin((y-.2)*2.1); const v=cyl([0,y-.04,z],[0,y+.04,z],.09,bm); g.add(v); const spn=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.14),bm); spn.position.set(0,y,z-.13); g.add(spn); verts.push(v); }
  L.sp=verts[16];
  const ribs=[]; for(let i=0;i<10;i++){ const y=2.5-i*.14; const R=.38+.3*Math.sin(Math.min(1,(i+1)/6)*Math.PI/2); const tg=new THREE.TorusGeometry(R,.032,6,36,Math.PI*2-.7); tg.rotateZ(Math.PI/2+.35); tg.rotateX(Math.PI/2); const m=new THREE.Mesh(tg,bm); m.scale.z=.72; m.position.set(0,y,.08); m.rotation.x=-.18; g.add(m); ribs.push(m); }
  L.st=new THREE.Mesh(new THREE.BoxGeometry(.14,.95,.06),bm); L.st.position.set(0,1.95,.56); g.add(L.st);
  for(const s of [-1,1]){
    const cl=cyl([s*.1,2.68,.42],[s*.78,2.78,.05],.045,bm); g.add(cl); if(s>0) L.cl=cl;
    const sc=new THREE.Mesh(new THREE.BoxGeometry(.42,.6,.05),bm); sc.position.set(s*.55,2.25,-.38); sc.rotation.z=s*.2; g.add(sc);
    bone([s*.85,2.65,0],[s*1.02,1.22,0],.075); if(s>0) L.hum=g.children[g.children.length-3];
    bone([s*1.02,1.12,.06],[s*1.17,-.12,.17],.042); bone([s*1.06,1.12,-.06],[s*1.22,-.12,0],.048); if(s>0) L.fa=g.children[g.children.length-3];
    const hd=new THREE.Mesh(new THREE.BoxGeometry(.24,.24,.08),bm); hd.position.set(s*1.22,-.33,.08); g.add(hd);
    for(let f=0;f<4;f++) g.add(cyl([s*(1.13+f*.06),-.45,.08],[s*(1.12+f*.07),-.78+Math.abs(f-1.5)*.05,.1],.022,bm));
    const il=sph(1,bm,s*.42,.22,0,.36,.36,.12); il.rotation.z=s*.45; il.rotation.y=s*.4; g.add(il); if(s>0) L.pel=il;
    g.add(sph(.13,bm,s*.32,-.06,.03)); bone([s*.36,-.15,0],[s*.32,-2.15,.05],.085); if(s>0) L.fem=g.children[g.children.length-3];
    const pt=sph(.09,bm,s*.32,-2.22,.16); g.add(pt); if(s>0) L.pat=pt;
    bone([s*.32,-2.32,.05],[s*.32,-3.95,0],.072); if(s>0) L.tib=g.children[g.children.length-3];
    g.add(cyl([s*.45,-2.38,-.03],[s*.45,-3.9,-.03],.032,bm));
    const ft=new THREE.Mesh(new THREE.BoxGeometry(.24,.08,.58),bm); ft.position.set(s*.34,-4.05,.17); g.add(ft); }
  const pr=new THREE.Mesh(new THREE.TorusGeometry(.42,.09,10,40),bm); pr.rotation.x=Math.PI/2-.3; pr.scale.set(1.05,.7,1); pr.position.set(0,.05,0); g.add(pr);
  g.add(sph(.18,bm,0,.15,-.2,1,1.5,.6));
  return { g, dist:12.5, rot:[.05,-.35],
    labels:[{k:'sk',obj:L.sk,off:[.3,.45,.2]},{k:'sp',obj:L.sp},{k:'rib',obj:ribs[4],off:[.6,0,0]},{k:'st',obj:L.st},{k:'cl',obj:L.cl},{k:'hum',obj:L.hum},{k:'fa',obj:L.fa},{k:'pel',obj:L.pel},{k:'fem',obj:L.fem},{k:'pat',obj:L.pat},{k:'tib',obj:L.tib}],
    update(){} };
}

/* ---------- MUSCLE ---------- */
function stripeTex(n){ const THREE=T(); const c=document.createElement('canvas'); c.width=4; c.height=32; const x=c.getContext('2d'); x.fillStyle='#ff9aa8'; x.fillRect(0,0,4,32); x.fillStyle='#a8263c'; x.fillRect(0,0,4,12); x.fillStyle='#d24a5e'; x.fillRect(0,14,4,4);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,n); return t; }
function muscle(){ const THREE=T(); const g=grp(); g.rotation.z=.55; g.position.set(.3,.2,0); const body=grp(); g.add(body);
  const prof=[]; for(let i=0;i<=30;i++){ const y=-.4+i*(3.8/30); const r=1.25*Math.pow(Math.max(0,1-Math.pow((y-.3)/3.2,2)),.6)+.1; prof.push(new THREE.Vector2(r,y)); }
  const fas=new THREE.Mesh(new THREE.LatheGeometry(prof,48),G('#ffb0b0',.38)); body.add(fas);
  const ten=cyl([0,3.35,0],[0,4.9,0],.13,M('#f3efe6',{emissiveIntensity:.1}),.1); g.add(ten);
  const bm=M('#d83c50',{emissiveIntensity:.18}); const buns=[]; const pos=[[0,0]]; for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+Math.PI/2; pos.push([.62*Math.cos(a),.62*Math.sin(a)]); }
  pos.forEach((p,i)=>{ const yb=i===1?-1.6:-.9-((i*37)%5)*.12; const b=cyl([p[0],yb,p[1]],[p[0],2.6,p[1]],.31,bm,.2,20); body.add(b); buns.push(b); const cap=new THREE.Mesh(new THREE.CircleGeometry(.31,20),M('#b8243a',{side:THREE.DoubleSide})); cap.position.set(p[0],yb-.002,p[1]); cap.rotation.x=Math.PI/2; body.add(cap); });
  const ft=stripeTex(14), fm=M('#ffffff',{map:ft,emissive:new THREE.Color('#ff6070'),emissiveIntensity:.12}); const fibs=[]; const ex=pos[1];
  for(let k=0;k<7;k++){ const a=k/7*Math.PI*2; const r=k===0?0:.18; const x=ex[0]+r*Math.cos(a), z=ex[1]+r*Math.sin(a); const yb=k===0?-3.2:-2.2-(k%3)*.2; const f=cyl([x,yb,z],[x,-1.6,z],.085,fm,.085,14); body.add(f); fibs.push(f); }
  const mt=stripeTex(9), mm=M('#ffffff',{map:mt,emissive:new THREE.Color('#ff9bd2'),emissiveIntensity:.15}); const myos=[];
  for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; const x=ex[0]+.05*Math.cos(a), z=ex[1]+.05*Math.sin(a); const m=cyl([x,-3.95+(k%2)*.12,z],[x,-3.2,z],.026,mm,.026,8); body.add(m); myos.push(m); }
  return { g, dist:11, rot:[.2,-.5],
    labels:[{k:'ten',obj:ten,off:[0,.4,0]},{k:'fas',p:[.9,1.2,.9]},{k:'bun',obj:buns[3],off:[0,-.6,0]},{k:'fib',obj:fibs[2],off:[0,-.1,0]},{k:'myo',obj:myos[0],off:[0,-.1,0]}],
    status(){ return 'Бұлшық ет жиырылғанда қысқарып, жуандайды'; },
    update(t){ const s=(1-Math.cos(t*2*Math.PI/3))/2; body.scale.set(1+.07*s,1-.05*s,1+.07*s); } };
}

/* ---------- JOINT ---------- */
function joint(){ const THREE=T(); const g=grp(); const bm=M('#efe6cf',{emissive:new THREE.Color('#9fd8ff'),emissiveIntensity:.08,roughness:.55});
  const ub=cyl([0,.3,0],[0,3.6,0],.32,bm,.36,28); g.add(ub); const head=sph(.72,bm,0,0,0,1,1,1,40); g.add(head);
  const car=new THREE.Mesh(new THREE.SphereGeometry(.765,48,24,0,Math.PI*2,Math.PI*.42,Math.PI*.58),G('#bfe9ff',.85)); g.add(car);
  const low=grp(); g.add(low);
  const bowl=new THREE.Mesh(new THREE.SphereGeometry(.9,48,24,0,Math.PI*2,Math.PI*.58,Math.PI*.42),M('#efe6cf',{side:THREE.DoubleSide,roughness:.55})); low.add(bowl);
  const icar=new THREE.Mesh(new THREE.SphereGeometry(.855,48,24,0,Math.PI*2,Math.PI*.58,Math.PI*.42),G('#9fdcff',.9)); low.add(icar);
  low.add(sph(.6,bm,0,-1.0,0,1,.8,1)); const lb=cyl([0,-.9,0],[0,-3.6,0],.3,bm,.3,28); low.add(lb);
  const syn=sph(.82,G('#5ee7ff',.2),0,0,0,1,1,1,40); g.add(syn);
  const prof=[]; for(let i=0;i<=20;i++){ const y=-1.1+i*.11; prof.push(new THREE.Vector2(.98+.16*Math.cos(y*Math.PI/2.2),y)); }
  const cap=new THREE.Mesh(new THREE.LatheGeometry(prof,48),G('#9fd8ff',.2)); g.add(cap);
  const lm=M('#f5f0dc',{emissiveIntensity:.15}); const ligs=[]; for(const z of [-1.02,1.02]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1,10),lm); g.add(l); ligs.push({m:l,z}); }
  let ang=0;
  return { g, dist:9.5, rot:[.2,-.55],
    labels:[{k:'head',obj:head,off:[.55,.45,.2]},{k:'fos',obj:bowl,off:[.6,-.6,.2]},{k:'car',obj:car,off:[-.55,-.3,.4]},{k:'cap',obj:cap,off:[-.95,.6,.3]},{k:'syn',obj:syn,off:[.0,-.1,.82]},{k:'lig',obj:ligs[1].m},{k:'ub',obj:ub,off:[0,.4,0]},{k:'lb',obj:lb,off:[0,-.5,0]}],
    status(){ return 'Буын бүгіледі және жазылады: бұрыш '+Math.round(ang*57.3)+'°'; },
    update(t){ ang=1.0*(1-Math.cos(t*2*Math.PI/4))/2; low.rotation.z=ang;
      ligs.forEach(o=>{ const A=V(0,1.05,o.z); const B=V(0,-1.05,o.z).applyAxisAngle(V(0,0,1),ang); setCyl(o.m,A,B); }); } };
}

return { cell, mitosis, dna, protein, digest, villi, blood, bloodgroup, lungs, kidney, skin, skeleton, muscle, joint };
})();
