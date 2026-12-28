/* 하늘 수비대 3D 화면 (20261228)
   게임 규칙·좌표는 shooter.html 그대로 쓰고, 여기서는 그리기만 3D로 해요.
   카메라가 놀이판(y=0)을 똑바로 내려다봐서 놀이판 위의 물체는 2D 좌표와 화면 위치가 정확히 같아요.
   바다·섬·구름·별·행성은 놀이판보다 아래 깊이에 있어서 깊이에 따라 다른 속도로 흘러가요(원근). */
(()=>{
const TAU=Math.PI*2,FOV=45,R=(a,b)=>a+Math.random()*(b-a);
let A,TH,rn,sc,cam,H=700,frameN=0,world=null,worldI=-1,lastScroll=0,bgCv,bgTex,bgKey='',pl=null,plKey='',buds=[],budKey='';
const EM=new Map(),PROTO={},ebPool=[],coinPool=[],GEO={},MT={};
const phong=(c,o)=>new TH.MeshPhongMaterial(Object.assign({color:c,shininess:45,specular:0x444444},o||{}));
const lam=(c,o)=>new TH.MeshLambertMaterial(Object.assign({color:c},o||{}));
const glowM=(c,o)=>new TH.MeshBasicMaterial(Object.assign({color:c},o||{}));
const sphG=()=>GEO.s||(GEO.s=new TH.SphereGeometry(1,16,12)),boxG=()=>GEO.b||(GEO.b=new TH.BoxGeometry(1,1,1));
function sp(par,m,x,y,z,sx,sy,sz){const o=new TH.Mesh(sphG(),m);o.position.set(x,y,z);o.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);par.add(o);return o;}
function box(par,m,x,y,z,sx,sy,sz){const o=new TH.Mesh(boxG(),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);par.add(o);return o;}
/* 원뿔·원기둥: 축이 z(화면 아래쪽)를 향하게 눕혀서 만들어요 */
function coneZ(par,m,r,h,x,y,z,seg){const g=new TH.ConeGeometry(r,h,seg||14);g.rotateX(Math.PI/2);const o=new TH.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o;}
function cylZ(par,m,r1,r2,h,x,y,z,seg){const g=new TH.CylinderGeometry(r1,r2,h,seg||14);g.rotateX(Math.PI/2);const o=new TH.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o;}
function coneY(par,m,r,h,x,y,z,seg){const o=new TH.Mesh(new TH.ConeGeometry(r,h,seg||12),m);o.position.set(x,y,z);par.add(o);return o;}
function flat(pts,m,th,bev){const s=new TH.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new TH.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:bev||.4,bevelSize:bev||.4,bevelSegments:1}),o=new TH.Mesh(g,m);o.rotation.x=Math.PI/2;o.position.y=th/2;return o;}
function fm(){return MT.f||(MT.f={ink:lam(0x3a3358),pink:lam(0xff8fa8,{transparent:true,opacity:.85}),white:lam(0xffffff)});}
/* 얼굴: 위에서 내려다보이도록 몸 위쪽에 붙여요 (2D 그림의 x,y → 3D의 x,z) */
function face(par,s,mood,y,z){const f=fm(),g=new TH.Group();g.position.set(0,y,z);par.add(g);
  for(const d of[-1,1]){sp(g,f.ink,d*5*s,0,0,1.9*s,.9*s,1.9*s);sp(g,f.white,d*5*s-.6*s,.7*s,-.6*s,.65*s,.4*s,.65*s);sp(g,f.pink,d*8.5*s,-.6*s,3.6*s,2.8*s,.5*s,1.7*s);
    if(mood==='grr'){const b=box(g,f.ink,d*5.2*s,.7*s,-3.7*s,5*s,.9*s,1.3*s);b.rotation.y=d*.34;}}
  if(mood==='o')sp(g,f.ink,0,0,4.6*s,1.8*s,.8*s,1.8*s);else if(mood==='grr')sp(g,f.ink,0,0,4.8*s,2.8*s,.7*s,1.1*s);else sp(g,f.ink,0,0,3.9*s,2.6*s,.7*s,1.2*s);return g;}
function crown(par){const m=MT.gold||(MT.gold=phong(0xffd84d,{shininess:90,specular:0xffffff,emissive:0x5a3a00})),g=new TH.Group();g.position.set(0,7,-17);par.add(g);
  const c=new TH.Mesh(new TH.CylinderGeometry(8,8,3,18,1,true),m);c.material.side=TH.DoubleSide;g.add(c);for(let i=0;i<6;i++){const a=i/6*TAU;coneY(g,m,2.2,6,Math.cos(a)*7.5,4,Math.sin(a)*7.5,6);}sp(g,MT.ruby||(MT.ruby=phong(0xff5d7d,{shininess:120,specular:0xffffff})),0,1,8,1.8);return g;}

/* ---------- 상대 모델 ---------- */
function mkEnemy(k,boss){const g=new TH.Group(),mood=boss?'grr':'';
  if(k==='bee'){const y=phong(0xffd84d),br=lam(0x7a5230),w=phong(0xffffff,{transparent:true,opacity:.7,shininess:120});sp(g,y,0,0,0,14,11,15);
    for(const z of[6,11.5]){const q=Math.sqrt(1-(z/15)*(z/15)),t=new TH.Mesh(GEO.t||(GEO.t=new TH.TorusGeometry(1,.13,8,28)),br);t.position.z=z;t.scale.set(14.1*q,11.1*q,13);g.add(t);}
    coneZ(g,br,2.2,6,0,0,17,8);for(const d of[-1,1]){const p=new TH.Group();p.position.set(d*8,7,-6);p.name=d<0?'wl':'wr';g.add(p);sp(p,w,d*8,0,-2,9,.8,5).rotation.y=-d*.5;}
    for(const d of[-1,1]){const a=cylZ(g,br,.5,.5,7,d*4,9,-13,6);a.rotation.x=-.5;sp(g,br,d*4,11,-16,1.3);}face(g,.95,mood,10.6,-3);}
  else if(k==='balloon'){const m=phong(0xff8fb1,{shininess:110,specular:0xffffff});sp(g,m,0,0,0,14,13,16).name='body';coneZ(g,m,3,4,0,0,17,8).name='body2';cylZ(g,lam(0xffffff),.45,.45,12,0,-2,24,5);face(g,.9,'o',12.6,1);}
  else if(k==='ghost'){const m=phong(0xffffff,{shininess:20});sp(g,m,0,0,-2,15,11,14);sp(g,m,0,-1,6,14.5,9,10);for(const x of[-10,0,10])sp(g,m,x,-2,14,5,6,5.5).name='tl'+x;face(g,1,boss?'grr':'o',10.5,-2);sp(g,lam(0xff8fb1),0,9.6,6,2.6,1,3.4);}
  else if(k==='bird'){const b=phong(0x7f95b8),d=lam(0x5b6f8f);sp(g,b,0,0,0,12,7,7.5);sp(g,b,8,3,0,5.5,5,5.5);coneZ(g,lam(0xffb02e),2.4,7,0,0,0,8).rotation.y=Math.PI/2;g.children[g.children.length-1].position.set(15.5,3,0);
    const t=flat([[-9,-2.5],[-19,-5.5],[-18,5.5],[-9,2.5]],d,1);g.add(t);for(const s of[-1,1]){const p=new TH.Group();p.position.set(-1,3,s*5);p.name=s<0?'wl':'wr';g.add(p);sp(p,d,-1,0,s*8,6,1,9);sp(g,fm().ink,9.5,6.6,s*2.6,1.4,1,1.4);}sp(g,lam(0xffffff),1,-3,0,8,4,5);}
  else if(k==='dart'){const r=phong(0xff6b5d,{shininess:90}),dk=lam(0xe24a4a);coneZ(g,r,11,31,0,0,2,18);sp(g,r,0,0,-13,10.6,10.6,3);for(const d of[-1,1]){const f=flat([[d*9,-9],[d*19,-16],[d*9,0]],dk,1.4);g.add(f);}
    const fin=new TH.Mesh(new TH.ConeGeometry(6,9,4).rotateY(Math.PI/4),dk);fin.scale.x=.22;fin.position.set(0,11,-9);g.add(fin);coneZ(g,phong(0xffd84d,{emissive:0x664400}),2.6,6,0,0,19.5,10);
    const fl=coneZ(g,glowM(0xffb347,{transparent:true,opacity:.9}),4.5,14,0,0,-22,10);fl.rotation.x=Math.PI;fl.name='flame';face(g,.85,'grr',9.2,-4);}
  else if(k==='cloud'){const m=phong(0x8f8bb8,{shininess:10}),l=phong(0xa9a5cf,{shininess:10});sp(g,m,-12,0,3,11,8,11);sp(g,m,10,0,4,12,8.5,12);sp(g,m,0,2,-6,13,9.5,13);sp(g,m,-18,-1,9,7,5.5,7);sp(g,m,18,-1,9,7,5.5,7);sp(g,l,-3,6,-8,8,5,8);
    const b=flat([[-2,15],[4,15],[0,21],[5,21],[-4,31],[-1,23],[-6,23]],phong(0xffe066,{emissive:0x8a6a00}),1.6);b.position.y=1;b.name='bolt';g.add(b);face(g,1.05,'grr',11.5,1);}
  else if(k==='ufo'||k==='star'){const c1=k==='star'?0xffb347:0xc9a8ff,c2=k==='star'?0xff7f6b:0x8d7bd8,spin=new TH.Group();spin.name='spin';g.add(spin);
    sp(spin,phong(c2,{shininess:70}),0,-2.5,0,23,4,23);sp(spin,phong(c1,{shininess:100,specular:0xffffff}),0,0,0,21,4.5,21);
    for(let i=0;i<8;i++){const a=i/8*TAU;sp(spin,glowM(i%2?0xfff3b0:0xff8fb1),Math.cos(a)*17,2.6,Math.sin(a)*17,2.2).name='lt'+(i%2);}
    sp(g,lam(0xffd0a8),0,5,0,8,7,8);for(const d of[-1,1])coneY(g,lam(0xffd0a8),3,6,d*5.5,10,-3,6).rotation.z=-d*.4;face(g,.72,mood,11.6,1.5);
    sp(g,phong(0xdff6ff,{transparent:true,opacity:.22,shininess:60,specular:0x666666,depthWrite:false}),0,5,0,13,11,13);}
  else if(k==='sun'){sp(g,phong(0xffd84d,{emissive:0x7a4a00,shininess:30}),0,0,0,16,11,16);const rays=new TH.Group();rays.name='rays';g.add(rays);const rm=phong(0xffb02e,{emissive:0x7a3a00});
    for(let i=0;i<12;i++){const a=i/12*TAU,c=new TH.Mesh(GEO.ray||(GEO.ray=new TH.ConeGeometry(4.4,11,8).rotateX(Math.PI/2)),rm);c.position.set(Math.sin(a)*20,0,Math.cos(a)*20);c.rotation.y=a;rays.add(c);}face(g,1.05,'grr',11.2,-1);}
  if(boss)crown(g);return g;}
function enemyMesh(e){const key=e.k+(e.boss?'|b':''),p=PROTO[key]||(PROTO[key]=mkEnemy(e.k,e.boss)),m=p.clone(true),parts={};m.traverse(o=>{if(o.name)parts[o.name]=parts[o.name]||[],parts[o.name].push(o);});m.userData.parts=parts;
  if(e.k==='balloon'&&e.col){const mt=parts.body[0].material.clone();mt.color.set(e.col);parts.body[0].material=mt;parts.body2[0].material=mt;}
  if(e.boss)m.scale.setScalar(2.7);sc.add(m);return m;}
function syncEnemies(){const FW=A.FW,FH=A.FH,T=A.T;frameN++;
  for(const e of A.en){let m=EM.get(e);if(!m){m=enemyMesh(e);EM.set(e,m);}m.userData.f=frameN;const p=m.userData.parts,t=e.t,ph=e.ph||0,k=e.k,s=(e.boss?2.7:1)*(e.hit>0?1.07:1);
    m.position.set(e.x-FW/2,e.boss?Math.sin(t*2)*4:0,e.y-FH/2);m.scale.setScalar(s);m.rotation.set(0,0,0);
    if(k==='bee'){const f=Math.sin(t*38)*.55;if(p.wl){p.wl[0].rotation.z=-.2+f;p.wr[0].rotation.z=.2-f;}m.rotation.z=-Math.cos(t*3+ph)*.3;m.rotation.x=.12;}
    else if(k==='balloon'){m.rotation.z=Math.sin(t*1.7+ph)*.22;m.rotation.x=Math.sin(t*2.3+ph)*.12;}
    else if(k==='ghost'){m.rotation.z=-(e.dir||0)*.25+Math.sin(t*2.2)*.12;m.rotation.x=Math.sin(t*3)*.08;['tl-10','tl0','tl10'].forEach((n,i)=>{if(p[n])p[n][0].position.z=14+Math.sin(t*6+i*1.4)*1.6;});}
    else if(k==='bird'){m.scale.set(s*(e.dir||1),s,s);const f=Math.sin(t*14)*.75;if(p.wl){p.wl[0].rotation.x=f;p.wr[0].rotation.x=-f;}m.rotation.z=Math.sin(t*3+ph)*.12;}
    else if(k==='dart'){const a=e.go?Math.atan2(e.vy,e.vx)-Math.PI/2:0;m.rotation.y=-a;if(p.flame){p.flame[0].visible=!!e.go;p.flame[0].scale.z=.8+Math.sin(t*40)*.25;}if(!e.go)m.rotation.z=Math.sin(t*30)*.06;}
    else if(k==='cloud'){m.rotation.y=Math.sin(t*.9+ph)*.1;m.rotation.x=Math.sin(t*1.3)*.06;if(p.bolt)p.bolt[0].visible=e.boss||Math.sin(t*9)>-.5;}
    else if(k==='ufo'||k==='star'){m.rotation.x=Math.sin(t*2+ph)*.16;m.rotation.z=Math.cos(t*1.7+ph)*.16;if(p.spin)p.spin[0].rotation.y=t*1.6;const on=Math.floor(t*4)%2;if(p.lt0){p.lt0.forEach(o=>o.scale.setScalar(on?2.4:1.6));p.lt1.forEach(o=>o.scale.setScalar(on?1.6:2.4));}}
    else if(k==='sun'){if(p.rays)p.rays[0].rotation.y=t*.6;m.rotation.x=Math.sin(t*1.5)*.08;}
    if(e.frz>0)m.rotation.set(0,m.rotation.y,0);}
  for(const [e,m] of EM)if(m.userData.f!==frameN){sc.remove(m);EM.delete(e);}}

/* ---------- 비행기 (2D 모양표 PSH를 그대로 입체로) ---------- */
function mkPlane(c){const S=A.PSH[c.k||0],k=c.k||0,real=!!S.real,g=new TH.Group(),DS=TH.DoubleSide,
    bm=phong(c.b,{shininess:real?110:70,specular:0xffffff,side:DS}),wm=phong(c.w,{shininess:60,side:DS}),om=phong(c.o,{shininess:30,side:DS}),am=phong(c.a||c.o,{shininess:80,specular:0xffffff}),dk=phong(0x2c3350,{shininess:60});
  const pts=S.b.map(p=>new TH.Vector2(Math.max(.02,p[0]),p[1]));pts.push(new TH.Vector2(.02,S.b[S.b.length-1][1]+1.2));
  const body=new TH.Mesh(new TH.LatheGeometry(pts,24),bm);body.rotation.x=Math.PI/2;body.scale.z=real?.7:.86;g.add(body);
  const both=(P,m,th,y)=>{for(const d of[-1,1]){const o=flat(P.map(p=>[d*p[0],p[1]]),m,th);o.position.y+=y;g.add(o);}};
  if(S.tl)both(S.tl,wm,1.2,1.2);both(S.w,wm,1.7,real?.4:-.6);if(S.cn)both(S.cn,wm,1,.5);
  const tip=S.w.reduce((a,p)=>p[0]>a[0]?p:a,S.w[0]),ny=S.b[0][1];
  /* 날개 무늬 띠 + 날개 끝 불 */
  for(const d of[-1,1]){if(!real){const st=box(g,am,d*(tip[0]-7),(real?.4:-.6)+1.1,tip[1]-4,2,.5,9);st.rotation.y=-d*.5;}sp(g,glowM(d<0?0xff5d7d:0x5fe08a),d*(tip[0]-1.2),1,tip[1]-1.5,1.6).name='nav';}
  /* 세로 꼬리 */
  const finG=GEO.fin||(GEO.fin=new TH.ConeGeometry(6,9,4).rotateY(Math.PI/4));
  const fin=(x,z,h,m,tz)=>{const f=new TH.Mesh(finG,m);f.scale.set(.2,h/9,1);f.position.set(x,h/2+1,z);f.rotation.z=tz||0;g.add(f);};
  if(k===1){fin(-6.5,19,10,bm,.3);fin(6.5,19,10,bm,-.3);}else if(k===5){fin(-13.8,14,9,wm,.25);fin(13.8,14,9,wm,-.25);}else fin(0,18,9,am);
  /* 엔진 통 + 불꽃 */
  const fo=glowM(0xffa23c,{transparent:true,opacity:.85}),fi=glowM(0xbff0ff,{transparent:true,opacity:.95});g.userData.fl=[];
  for(const e of S.en){const r=e[2];if(Math.abs(e[0])<=12||k===5)cylZ(g,dk,r+.6,r+.9,7,e[0],0,e[1]-3,12);const L=S.prop?7:15,a=coneZ(g,fo,r*.95,L,e[0],0,e[1]+L/2,10),b=coneZ(g,fi,r*.5,L*.6,e[0],0,e[1]+L*.3,8);g.userData.fl.push(a,b);}
  if(k===5)for(const d of[-1,1]){cylZ(g,wm,3,3,25,d*13.8,.5,8,12);const n=coneZ(g,om,3,7,d*13.8,.5,-8,12);n.rotation.x=Math.PI;}
  if(S.pod)for(const d of[-1,1]){cylZ(g,om,2.6,2.6,13,d*24.5,0,9,10);sp(g,bm,d*24.5,0,2.5,2.6);}
  if(k===1)for(const d of[-1,1]){cylZ(g,phong(0xeef2f8),1.1,1.1,14,d*31,0,11,8);sp(g,phong(0xd84a4a),d*31,0,4,1.2);}
  /* 조종석 유리 */
  const cy=S.cp[0],rx=S.cp[1],ry=S.cp[2],gl=phong(real?0x16203f:0x6fb6ee,{shininess:160,specular:0xffffff,transparent:true,opacity:real?.92:.8});
  sp(g,gl,0,(real?3:4.2),cy,rx,real?2.6:4,ry);if(k===5)sp(g,gl,0,3,cy+7.5,rx,2.2,ry*.8);
  if(!real){sp(g,lam(0xfff7ee),0,4.4,cy+ry*.2,rx*.6,2.6,rx*.6);for(const d of[-1,1])sp(g,lam(c.p||0xffffff),d*rx*.5,5.6,cy-rx*.3,rx*.28);}
  /* 코: 프로펠러 또는 뾰족 침 */
  if(S.prop){const pr=new TH.Group();pr.position.set(0,0,ny+.5);pr.name='prop';g.add(pr);box(pr,phong(0xffffff),0,0,0,32,2.2,.8);box(pr,phong(0xffffff),0,0,0,2.2,32,.8);sp(g,am,0,0,ny,2.4);g.userData.prop=pr;}
  else cylZ(g,dk,.5,.5,5,0,0,ny-1.5,6);
  if(!real){const band=new TH.Mesh(GEO.t||(GEO.t=new TH.TorusGeometry(1,.13,8,28)),am);const bw=S.b[2][0];band.position.z=S.b[2][1];band.scale.set(bw*1.02,bw*.88,6);g.add(band);}
  return g;}
function syncPlayer(){const P=A.P,st=A.state,FW=A.FW,FH=A.FH,T=A.T,key=A.planeKey();
  if(key!==plKey){if(pl)sc.remove(pl);pl=mkPlane(A.plane());sc.add(pl);plKey=key;}
  const show=st!=='menu'&&(st!=='over'||P.hp>0);pl.visible=show&&(P.inv<=0||Math.floor(T*14)%2===1);
  pl.position.set(P.x-FW/2,6,P.y-FH/2);pl.rotation.set(Math.sin(T*2.2)*.03,-P.tilt*.14,-P.tilt*.75);
  const fk=1+Math.sin(T*40)*.22;pl.userData.fl.forEach((f,i)=>f.scale.set(1,1,fk*(i%2?1:1.1)));if(pl.userData.prop)pl.userData.prop.rotation.z=T*34;
  if(!buds.length){for(let i=0;i<2;i++){const b=mkPlane(A.WING);b.scale.setScalar(.52);sc.add(b);buds.push(b);}}
  buds.forEach((b,i)=>{b.visible=show&&i<P.wing;b.position.set(P.x+(i?46:-46)-FW/2,4,P.y+6+Math.sin(T*5+i)*2-FH/2);b.rotation.set(0,-P.tilt*.14,-P.tilt*.75);b.userData.fl.forEach(f=>f.scale.set(1,1,fk));});}
/* 상대 총알(빛나는 구슬)·별(돌아가는 금별) */
function syncShots(){const FW=A.FW,FH=A.FH,eb=A.eb,T=A.T;
  for(let i=0;i<eb.length;i++){let m=ebPool[i];if(!m){m=new TH.Group();sp(m,MT.eb1||(MT.eb1=phong(0xff7fa8,{emissive:0xb0305a,shininess:120,specular:0xffffff})),0,0,0,1);sp(m,MT.eb2||(MT.eb2=glowM(0xffffff,{transparent:true,opacity:.35,depthWrite:false})),0,0,0,1.45);sc.add(m);ebPool[i]=m;}
    const b=eb[i];if(!b){m.visible=false;continue;}m.visible=true;m.position.set(b.x-FW/2,2,b.y-FH/2);m.scale.setScalar(b.r*(1+Math.sin(b.t*14)*.08));}
  for(let i=eb.length;i<ebPool.length;i++)ebPool[i].visible=false;
  let n=0;for(const p of A.pk){if(p.k!=='coin')continue;let m=coinPool[n];if(!m){if(!GEO.star){const s=new TH.Shape();for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,q=j%2?4.4:9.5;j?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q);}GEO.star=new TH.ExtrudeGeometry(s,{depth:2.6,bevelEnabled:true,bevelThickness:1,bevelSize:1,bevelSegments:2});GEO.star.translate(0,0,-1.3);GEO.star.rotateX(Math.PI/2);}
      m=new TH.Mesh(GEO.star,MT.coin||(MT.coin=phong(0xffd84d,{emissive:0x7a5200,shininess:120,specular:0xffffff})));sc.add(m);coinPool[n]=m;}
    m.visible=true;m.position.set(p.x-FW/2,3,p.y+Math.sin(p.t*6)*2-FH/2);m.rotation.set(Math.sin(p.t*4)*.9,p.t*2.4,0);n++;}
  for(let i=n;i<coinPool.length;i++)coinPool[i].visible=false;}

/* ---------- 배경 세계 5종 ---------- */
function cvTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new TH.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=TH.RepeatWrapping;t.repeat.set(rep,rep);}return t;}
function seaTex(base,lite,dark){return cvTex(256,256,(x)=>{x.fillStyle=base;x.fillRect(0,0,256,256);for(let i=0;i<9;i++){const px=R(50,206),py=R(50,206),r=R(26,46),q=x.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,dark);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(px-r,py-r,r*2,r*2);}
    x.strokeStyle=lite;x.lineCap='round';for(let i=0;i<34;i++){const px=R(22,234),py=R(12,244),w=R(8,20);x.lineWidth=R(1,2);x.globalAlpha=R(.2,.6);x.beginPath();x.moveTo(px-w,py);x.quadraticCurveTo(px-w/2,py-4,px,py);x.quadraticCurveTo(px+w/2,py+4,px+w,py);x.stroke();}x.globalAlpha=1;},9);}
function glowTex(rgb){return cvTex(128,128,(x)=>{const q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba('+rgb+',1)');q.addColorStop(.35,'rgba('+rgb+',.45)');q.addColorStop(1,'rgba('+rgb+',0)');x.fillStyle=q;x.fillRect(0,0,128,128);});}
function mkCloud(m,r){const g=new TH.Group(),n=5+Math.floor(R(0,3));for(let i=0;i<n;i++){const u=i/(n-1)*2-1,q=r*R(.36,.56)*(1-Math.abs(u)*.3);sp(g,m,u*r*.8,R(-.04,.1)*r,R(-.22,.22)*r,q,q*.55,q*.8);}sp(g,m,0,r*.12,0,r*.5,r*.34,r*.46);return g;}
function mkIsle(r){const g=new TH.Group(),ring=new TH.Mesh(new TH.CircleGeometry(r*1.22,36),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=1;ring.scale.y=.86;g.add(ring);
  const sh=new TH.Mesh(new TH.CircleGeometry(r*1.5,36),new TH.MeshBasicMaterial({color:0xaaf5ff,transparent:true,opacity:.28,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.5;g.add(sh);
  sp(g,lam(0xffe9b0),0,0,0,r,r*.1,r*.84);sp(g,lam(0x6fcf78),-r*.05,r*.05,-r*.04,r*.64,r*.26,r*.5);sp(g,lam(0x4fb565),r*.2,r*.1,r*.08,r*.34,r*.3,r*.3);
  const tr=lam(0x8d6e4a),lf=lam(0x2f9e55),lf2=lam(0x46bd6c),np=2+Math.floor(R(0,2));for(let i=0;i<np;i++){const a=R(0,TAU),d=R(.1,.5)*r,px=Math.cos(a)*d,pz=Math.sin(a)*d*.8,h=r*R(.42,.6),p=new TH.Group();p.position.set(px,r*.18,pz);g.add(p);
    const t=new TH.Mesh(new TH.CylinderGeometry(r*.02,r*.035,h,6),tr);t.position.y=h/2;p.add(t);for(let l=0;l<5;l++){const la=l/5*TAU,lv=sp(p,l%2?lf:lf2,Math.cos(la)*r*.14,h-r*.03,Math.sin(la)*r*.14,r*.17,r*.025,r*.06);lv.rotation.y=-la;lv.rotation.z=-.5;}}
  for(let i=0;i<3;i++){const a=R(0,TAU);sp(g,lam(0x9aa3b5),Math.cos(a)*r*.86,r*.04,Math.sin(a)*r*.7,r*.07,r*.05,r*.06);}return g;}
function mkPlanet(r,i){const C=[['#ff9fc6','#d9649a','#ffd0e4'],['#ffd27a','#e09a3c','#fff0c0'],['#8fe3d0','#3fa890','#d6fff4'],['#b9a2ff','#7557d0','#e6dcff']][i%4],g=new TH.Group(),
  t=cvTex(256,128,(x)=>{x.fillStyle=C[0];x.fillRect(0,0,256,128);for(let j=0;j<7;j++){x.fillStyle=j%2?C[1]:C[2];x.globalAlpha=R(.35,.7);x.fillRect(0,j*18+R(0,8),256,R(5,12));}x.globalAlpha=.3;x.fillStyle=C[1];for(let j=0;j<12;j++){x.beginPath();x.arc(R(0,256),R(20,108),R(3,9),0,TAU);x.fill();}x.globalAlpha=1;});
  const b=new TH.Mesh(sphG(),new TH.MeshLambertMaterial({map:t}));b.scale.setScalar(r);b.name='ball';g.add(b);
  if(i%2){const ring=new TH.Mesh(new TH.RingGeometry(r*1.3,r*1.95,48),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,side:TH.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2+.45;ring.rotation.y=.3;g.add(ring);}g.rotation.z=R(-.4,.4);return g;}
function buildWorld(i){const th=A.THEMES[i],kind=th.deco,W={g:new TH.Group(),items:[],stars:null,sea:null,spin:[]};sc.add(W.g);
  const add=(o,Y,v,rad)=>{W.g.add(o);const it={o,Y,v,rad};W.items.push(it);place(it,true);return it;};
  if(kind==='isle'){const sun=i!==0,tex=sun?seaTex('#f08a6a','rgba(255,236,190,.95)','rgba(190,70,90,.35)'):seaTex('#3aa2e6','rgba(255,255,255,.95)','rgba(20,90,180,.4)');
    const sea=new TH.Mesh(new TH.PlaneGeometry(3600,3600),new TH.MeshLambertMaterial({map:tex}));sea.rotation.x=-Math.PI/2;sea.position.y=-460;W.g.add(sea);W.sea=tex;
    for(let j=0;j<4;j++)add(mkIsle(R(50,85)),-459,150,130);
    const cm=lam(sun?0xffe6d6:0xffffff,{emissive:sun?0x4a2a2a:0x1c2a40}),cm2=lam(sun?0xffe6d6:0xffffff,{emissive:sun?0x4a2a2a:0x1c2a40,transparent:true,opacity:.72,depthWrite:false});
    for(let j=0;j<5;j++)add(mkCloud(cm,R(60,95)),-250,185,110);for(let j=0;j<3;j++)add(mkCloud(cm2,R(40,60)),-95,225,70);}
  else if(kind==='cloud'){const c1=lam(0xffc4dc,{emissive:0x3a1c2c}),c2=lam(0xffe0ec,{emissive:0x30182a}),c3=lam(0xffffff,{emissive:0x201018,transparent:true,opacity:.5,depthWrite:false});
    for(let j=0;j<7;j++)add(mkCloud(c1,R(110,170)),-620,120,200);for(let j=0;j<4;j++)add(mkCloud(c2,R(70,105)),-300,180,130);for(let j=0;j<2;j++)add(mkCloud(c3,R(40,58)),-100,235,75);}
  else{const N=280,pos=new Float32Array(N*3),spd=new Float32Array(N);for(let j=0;j<N;j++){pos[j*3]=R(-900,900);pos[j*3+1]=R(-1100,-220);pos[j*3+2]=R(-1000,1000);spd[j]=R(.25,1);}
    const geo=new TH.BufferGeometry();geo.setAttribute('position',new TH.BufferAttribute(pos,3));W.stars=new TH.Points(geo,new TH.PointsMaterial({size:30,map:glowTex('255,255,255'),transparent:true,depthWrite:false,blending:TH.AdditiveBlending,sizeAttenuation:true}));W.stars.userData.spd=spd;W.g.add(W.stars);
    const nc=kind==='star'?['90,120,255','200,110,255','80,200,255']:['255,110,200','150,110,255','90,220,230'];
    for(let j=0;j<3;j++){const s=new TH.Sprite(new TH.SpriteMaterial({map:glowTex(nc[j]),transparent:true,opacity:.42,depthWrite:false,blending:TH.AdditiveBlending}));s.scale.set(900,900,1);add(s,-1150,26,450);}
    if(kind==='star'){const mt=cvTex(128,64,(x)=>{x.fillStyle='#fff6d8';x.fillRect(0,0,128,64);x.fillStyle='rgba(206,188,140,.7)';for(let j=0;j<16;j++){x.beginPath();x.arc(R(0,128),R(6,58),R(2,7),0,TAU);x.fill();}}),
        moon=new TH.Mesh(sphG(),new TH.MeshLambertMaterial({map:mt,emissive:0x3a3628}));moon.scale.setScalar(62);moon.position.set(190,-560,-330);W.g.add(moon);W.spin.push(moon);
      const dm=lam(0x5560b8,{emissive:0x1a1c50,transparent:true,opacity:.5,depthWrite:false});for(let j=0;j<4;j++)add(mkCloud(dm,R(70,110)),-240,170,130);}
    else for(let j=0;j<5;j++){const p=mkPlanet(R(32,64),j);W.spin.push(p.getObjectByName('ball'));add(p,R(-640,-300),R(55,95),260);}}
  return W;}
function place(it,first){const k=(H-it.Y)/H,xr=A.FW/2*k,zr=A.FH/2*k+it.rad;it.zr=zr;it.o.position.set(R(-xr,xr),it.Y,first?R(-zr,zr):-zr-R(0,160));}
function killWorld(W){sc.remove(W.g);W.g.traverse(o=>{if(o.geometry&&o.geometry!==GEO.s&&o.geometry!==GEO.b)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});}
function syncWorld(){const i=A.thK>=.5?A.thB:A.thA;if(i!==worldI){if(world)killWorld(world);world=buildWorld(i);worldI=i;}
  let dS=A.scroll-lastScroll;lastScroll=A.scroll;if(dS<0||dS>60)dS=0;const W=world,q=dS/95;
  for(const it of W.items){it.o.position.z+=it.v*q;if(it.o.position.z>it.zr)place(it,false);}
  if(W.sea)W.sea.offset.y+=150*q/400;
  if(W.stars){const p=W.stars.geometry.attributes.position,a=p.array,s=W.stars.userData.spd;for(let j=0;j<s.length;j++){a[j*3+2]+=70*q*s[j]+.02;if(a[j*3+2]>1000)a[j*3+2]-=2000;}p.needsUpdate=true;}
  for(const o of W.spin)o.rotation.y+=.0025;
  const Aq=A.THEMES[A.thA],Bq=A.THEMES[A.thB],key=A.thA+'|'+A.thB+'|'+Math.round(A.thK*24);
  if(key!==bgKey){bgKey=key;const x=bgCv.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,mix(Aq.top,Bq.top,A.thK));gr.addColorStop(1,mix(Aq.bot,Bq.bot,A.thK));x.fillStyle=gr;x.fillRect(0,0,4,256);bgTex.needsUpdate=true;}}
function mix(a,b,k){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*k)).join(',')+')';}

window.Sky3D={ok:false,
  init(api){try{if(!window.THREE)return false;TH=THREE;A=api;rn=new TH.WebGLRenderer({canvas:api.cv,antialias:true,alpha:false,powerPreference:'high-performance'});
      sc=new TH.Scene();cam=new TH.PerspectiveCamera(FOV,1,10,4000);cam.up.set(0,0,-1);
      sc.add(new TH.HemisphereLight(0xffffff,0x7f8fb8,.52));const dl=new TH.DirectionalLight(0xfff3dc,.52);dl.position.set(-320,700,-260);sc.add(dl);const rim=new TH.DirectionalLight(0xbfd8ff,.15);rim.position.set(400,300,500);sc.add(rim);
      bgCv=document.createElement('canvas');bgCv.width=4;bgCv.height=256;bgTex=new TH.CanvasTexture(bgCv);sc.background=bgTex;
      api.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ok=false;if(api.onLost)api.onLost();});
      this.ok=true;return true;}catch(e){window.__sky3dErr=String(e);this.ok=false;return false;}},
  resize(w,h){if(!this.ok)return;rn.setPixelRatio(Math.min(2,devicePixelRatio||1));rn.setSize(w,h,false);cam.aspect=w/h;H=A.FH/(2*Math.tan(FOV*Math.PI/360));cam.far=H+2600;cam.updateProjectionMatrix();cam.position.set(0,H,0);cam.lookAt(0,0,0);
    if(world)for(const it of world.items)it.zr=A.FH/2*(H-it.Y)/H+it.rad;},
  frame(shx,shy){if(!this.ok)return;try{syncWorld();syncEnemies();syncPlayer();syncShots();cam.position.set(-shx,H,-shy);rn.render(sc,cam);}catch(e){window.__sky3dErr=String(e&&e.stack||e);this.ok=false;if(A.onLost)A.onLost();}},
  get info(){return {enemies:EM.size,world:worldI,calls:rn?rn.info.render.calls:0,tris:rn?rn.info.render.triangles:0,err:window.__sky3dErr||''};}};
})();
