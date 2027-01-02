/* 바닷속 다이빙 — 미야코지마 새 바다 (2027-01-02)
   모형은 직접 빚은 것(Blender + 코드, 외부 모형 없음)이고 art/miyako/ 에 있다. dive.html 의 함수를 미야코지마일 때만 바꿔 끼운다.
   그림을 못 불러오면 예전 미야코지마가 그대로 나온다.
   구성: 얕은 바다 → 산호초 → 깊은 바다. 구간마다 찾기 미션을 끝내야 조류가 잠잠해져 다음으로 갈 수 있다. */
(function(){
const BASE='art/miyako/',T3=THREE,MI=LOCS.findIndex(l=>l.id==='miyako');
const qs=location.search;let A=null,fail=/noart/.test(qs),M=null;
const isMi=()=>L&&L.id==='miyako'&&!!A;
const sm=sstep,cl=clamp,hyp=Math.hypot;

/* ───────── 난이도 ───────── */
const MYD=[
 {len:84,scuba:false,maxD:5.4,hz:0,z1:.46,z2:9,nm:'쉬움',zones:[0,1],air:0,cave:.56,mis:[1,1],need:{trash:3,shisa:2,clown:2,octo:1,turtle:6},haz:{lion:1,jelly:0,trig:0,shark:0},vents:0,arrow:0},
 {len:132,scuba:true,maxD:9.2,hz:1,z1:.29,z2:.62,nm:'보통',zones:[0,1,2],air:80,cave:.84,mis:[1,1,1],need:{trash:4,shisa:3,clown:3,octo:2,turtle:9,key:2},haz:{lion:3,jelly:3,trig:1,shark:1},vents:3,arrow:22},
 {len:172,scuba:true,maxD:11.4,hz:3,z1:.24,z2:.58,nm:'어려움',zones:[0,1,2],air:52,cave:1,mis:[2,2,1],need:{trash:5,shisa:3,clown:3,octo:3,turtle:12,key:3},haz:{lion:7,jelly:8,trig:3,shark:3},vents:3,arrow:55}];
const MIS={
 trash:{i:'🧴',z:0,n:'바다 청소',u:'쓰레기',say:'누가 바다에 쓰레기를 버렸어요! 병과 캔을 모두 주워 주세요.',done:'바다가 깨끗해졌어요! 고마워요!'},
 shisa:{i:'🦁',z:0,n:'시사 찾기',u:'시사',say:'오키나와를 지키는 사자상, 시사가 해초 사이에 숨어 있어요. 찾아 주세요!',done:'시사를 모두 찾았어요! 시사가 나쁜 기운을 막아 준대요.'},
 clown:{i:'🐠',z:1,n:'니모 집 찾기',u:'니모 집',cam:1,say:'흰동가리가 사는 말미잘을 찾아서 📷 사진을 찍어요. 빈 말미잘도 있어요!',done:'흰동가리 집을 모두 찾았어요!'},
 octo:{i:'🐙',z:1,n:'숨은 문어 찾기',u:'문어',cam:1,say:'문어가 바위 색으로 변신해서 숨었어요. 잘 보고 📷 사진을 찍어요!',done:'변신한 문어를 다 찾았어요! 눈이 정말 좋아요.'},
 turtle:{i:'🐢',z:1,n:'거북이 구하기',u:'거북이',say:'바다거북이 그물에 걸렸어요! 찾아가서 그물을 잘라 주세요.',done:'거북이가 자유가 됐어요! 고맙다고 손을 흔드네요.'},
 key:{i:'🗝️',z:2,n:'보물 열쇠 찾기',u:'열쇠',say:'깊은 바다에 보물상자 열쇠가 흩어져 있어요. 상어를 조심하면서 찾아요!',done:'열쇠를 다 모았어요! 동굴 안 보물상자로 가요!'}};
MEET.octo={n:'문어',i:'🐙',f:'몸 색깔을 바위처럼 바꿔서 숨어요. 다리가 여덟 개예요.'};
MEET.lion={n:'쏠배감펭',i:'🐡',f:'지느러미 가시에 독이 있어요. 예뻐도 가까이 가면 안 돼요.'};

/* ───────── 불러오기 ───────── */
function bin(buf){const n=new DataView(buf).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,G={};
  for(const k in j){const e=j[k],g=new T3.BufferGeometry(),c=e.n,q=new Uint16Array(buf,o+e.P,c*3),p=new Float32Array(c*3);for(let i=0;i<c*3;i++)p[i]=q[i]*e.sc+e.lo[i%3];
    g.setAttribute('position',new T3.BufferAttribute(p,3));const nn=new Int8Array(buf,o+e.N,c*3),n4=new Int8Array(c*4),cc=new Uint8Array(buf,o+e.C,c*3),col=new Uint16Array(c*4),m=new Uint8Array(buf,o+e.M,c*2),m4=new Uint8Array(c*4);
    for(let i=0;i<c;i++){for(let a=0;a<3;a++){n4[i*4+a]=nn[i*3+a];col[i*4+a]=Math.round(Math.pow(cc[i*3+a]/255,2.2)*65535);}m4[i*4]=m[i*2];m4[i*4+1]=m[i*2+1];}
    const ib=(a,off,sz,nr)=>new T3.InterleavedBufferAttribute(new T3.InterleavedBuffer(a,4),sz,off,nr);
    g.setAttribute('normal',ib(n4,0,3,true));g.setAttribute('color',ib(col,0,3,true));g.setAttribute('aM',ib(m4,0,2,true));
    if(e.UV!=null)g.setAttribute('uv',new T3.BufferAttribute(new Uint16Array(buf.slice(o+e.UV,o+e.UV+c*4)),2,true));
    if(e.SI!=null){g.setAttribute('skinIndex',new T3.BufferAttribute(new Uint8Array(buf.slice(o+e.SI,o+e.SI+c*4)),4));g.setAttribute('skinWeight',new T3.BufferAttribute(new Uint8Array(buf.slice(o+e.SW,o+e.SW+c*4)),4,true));}
    g.setIndex(new T3.BufferAttribute(new Uint16Array(buf.slice(o+e.F,o+e.F+e.f*6)),1));g.computeBoundingSphere();G[k]=g;}
  return G;}
const img=(n,rep,srgb)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new T3.Texture(i);t.flipY=false;if(srgb)t.encoding=T3.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;ok(t);};i.onerror=no;i.src=BASE+n+'.webp';});
const get=n=>fetch(BASE+n).then(r=>{if(!r.ok)throw 0;return n.endsWith('json')?r.json():r.arrayBuffer();});
let loading=null;
function load(){if(loading||fail)return loading||Promise.resolve();
  return loading=Promise.all([get('reef.bin'),get('life.bin'),get('fish.bin'),get('diver.json'),img('fish',0,1),img('t_polyp',1),img('t_rock',1),img('t_sand',1),img('t_caus',1),img('t_wave',1),img('t_fan',0)]).then(r=>{
    const a={g:Object.assign({},bin(r[0]),bin(r[1]),bin(r[2])),bones:r[3],fish:r[4],polyp:r[5],rock:r[6],sand:r[7],caus:r[8],wave:r[9],fan:r[10]};setup(a);A=a;
    if(S.phase==='menu'&&S.loc===MI)menuWorld();}).catch(e=>{console.warn('miyako art',e);fail=true;});}

/* ───────── 물빛 셰이더: 멀수록 물색에 잠기고, 깊을수록 붉은빛부터 사라진다 ───────── */
const W={uTime:U.uTime,uTopC:{value:new T3.Color()},uMidC:{value:new T3.Color()},uDeepC:{value:new T3.Color()},uDens:{value:.04},uAbsM:{value:new T3.Vector3(.060,.014,.008)},tCaus:{value:null},uCk:{value:1},uUnder:{value:1},uSunD:{value:new T3.Vector3(.34,.86,.38).normalize()},tWave:{value:null}};
const WG=`uniform float uTime,uDens,uCk,uUnder;uniform vec3 uTopC,uMidC,uDeepC,uAbsM,uSunD;uniform sampler2D tCaus;
vec3 waterCol(vec3 d){vec3 c=mix(uMidC,uDeepC,smoothstep(.05,-.75,d.y));c=mix(c,uTopC,smoothstep(.0,.85,d.y)*.8);c+=uTopC*pow(max(dot(d,uSunD),0.),7.)*.55;return c;}
vec3 inWater(vec3 col,vec3 wp){vec3 v=wp-cameraPosition;float d=length(v);if(uUnder<.5){return mix(col,vec3(.62,.80,.93),1.-exp(-d*.0035));}col*=exp(-uAbsM*(d+max(0.,-wp.y)*.55));float t=exp(-uDens*max(0.,d-1.5));return mix(waterCol(v/max(d,.001)),col,t);}
float causAt(vec3 wp){vec2 p=(wp.xz-uSunD.xz/uSunD.y*wp.y)*.125;float a=texture2D(tCaus,p+vec2(uTime*.016,uTime*.011)).r,b=texture2D(tCaus,p*.86+vec2(-uTime*.013,uTime*.017)).g;return min(a,b)*1.7+(a+b)*.16;}`;
const setU=sh=>{for(const k in W)sh.uniforms[k]=W[k];};
/* kind: 무늬(tex) world=세상 좌표로 입힘 */
function mat(o){const k=Object.assign({tex:null,sc:1,bump:1,amt:1,obj:0,vert:'',frag:'',light:1},o),p=Object.assign({vertexColors:true,roughness:1,metalness:0},k.p);const m=new T3.MeshStandardMaterial(p);m.fog=false;m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{setU(sh);if(k.tex)sh.uniforms.tDet={value:k.tex};if(k.tex2)sh.uniforms.tDet2={value:k.tex2};if(k.u)Object.assign(sh.uniforms,k.u);
    sh.vertexShader='uniform float uTime;attribute vec2 aM;attribute float aPh;varying vec3 vWP,vOP,vON;varying vec2 vM;\n'+(k.u?Object.keys(k.u).map(q=>'uniform float '+q+';').join(''):'')+'\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vOP=position;vON=normal;\n'+k.vert)
      .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;}');
    const C=k.obj?'vOP':'vWP',N=k.obj?'normalize(vON)':'inverseTransformDirection(normalize(vNormal),viewMatrix)';
    sh.fragmentShader=WG+'varying vec3 vWP,vOP,vON;varying vec2 vM;'+(k.tex?'uniform sampler2D tDet;':'')+(k.tex2?'uniform sampler2D tDet2;':'')+(k.u?Object.keys(k.u).map(q=>'uniform float '+q+';').join(''):'')+`
vec3 tri(sampler2D t,vec3 p,vec3 n){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;return texture2D(t,p.zy).rgb*b.x+texture2D(t,p.xz).rgb*b.y+texture2D(t,p.xy).rgb*b.z;}
vec3 bumpN(vec3 N,vec3 P,float h,float k){vec3 X=dFdx(P),Y=dFdy(P);vec3 a=cross(Y,N),b=cross(N,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-k*g);}
vec3 gDet=vec3(.5,.5,1.);\n`+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(k.tex?`{vec3 tn=${N};`+(k.terr?`vec3 s1=texture2D(tDet2,vWP.xz*.30).rgb,s2=texture2D(tDet2,vWP.zx*.071+.3).rgb;vec3 rk=tri(tDet,vWP*.34,tn),rk2=tri(tDet,vWP*.085,tn);float rm=smoothstep(.32,.62,vM.y+(rk2.r-.5)*.55+(rk.r-.5)*.10);
vec3 sd=diffuseColor.rgb*(.80+.28*s1.b)*(.72+.56*s1.g)*(.86+.28*s2.b);vec3 rc=vec3(.20,.155,.10)*(.45+1.1*rk.g)*mix(1.,rk.b,.9);rc=mix(rc,vec3(.25,.085,.13),smoothstep(.56,.74,rk2.g)*.65);rc=mix(rc,vec3(.13,.15,.055),smoothstep(.52,.72,rk2.b*rk2.r+.1)*.6);diffuseColor.rgb=mix(sd,rc*(.55+.45*vM.x),rm);gDet=vec3(mix(s1.r*.16+s1.g*.003,rk.r*.22+rk2.r*.3,rm),0.,rm);}`
        :`gDet=tri(tDet,${C}*${k.sc.toFixed(2)},tn);diffuseColor.rgb*=mix(1.,(.48+1.02*gDet.g)*mix(1.,gDet.b,.85),${k.amt.toFixed(2)});gDet.x*=.10;}`):'')+k.frag)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(k.tex?`normal=bumpN(normal,-vViewPosition,gDet.x,${(k.bump*.55).toFixed(2)}*exp(-length(vViewPosition)*.05));`:''))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(k.terr?'roughnessFactor=.95;':'roughnessFactor=max(vM.x,.05);'))
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(vWP.y<.15&&uUnder>.5){float ck=uCk*exp(vWP.y*.055);float cc=causAt(vWP);reflectedLight.directDiffuse*=mix(1.,.50+cc*2.7,ck);reflectedLight.directSpecular*=mix(1.,cc*2.,ck);}')
      .replace('#include <tonemapping_fragment>','gl_FragColor.rgb=inWater(gl_FragColor.rgb,vWP);\n#include <tonemapping_fragment>');};
  const key=JSON.stringify([!!k.tex,!!k.tex2,k.sc,k.bump,k.amt,k.obj,k.vert,k.frag,k.terr,k.u&&Object.keys(k.u)]);m.customProgramCacheKey=()=>'mi'+key;return m;}
const SWAY='{float q=aM.y;transformed.x+=sin(uTime*1.5+aPh+position.y*3.)*.075*q;transformed.z+=cos(uTime*1.15+aPh*1.3+position.y*2.)*.05*q;}';
const FISHV='{float q=aM.y;transformed.z+=sin(uTime*uFq+aPh+position.x*5.)*uAm*q;}';
let MT={};
function setup(a){W.tCaus.value=a.caus;W.tWave.value=a.wave;
  MT.coral=mat({tex:a.polyp,sc:2.4,bump:.42,vert:SWAY,p:{side:T3.DoubleSide}});MT.soft=mat({vert:SWAY,p:{side:T3.DoubleSide}});MT.rock=mat({tex:a.rock,sc:.42,bump:1.25,amt:1});
  MT.cave=mat({tex:a.rock,sc:.30,bump:2,amt:1,p:{side:T3.DoubleSide}});MT.terr=mat({tex:a.rock,tex2:a.sand,terr:1,bump:1.7});
  MT.skin=mat({tex:a.polyp,sc:3.5,obj:1,bump:.25,amt:.28});MT.smooth=mat({});MT.octo=mat({tex:a.polyp,sc:2.2,obj:1,bump:.5,amt:.6,u:{uCam:{value:1}},frag:'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.95,.72)+vec3(.012,.018,.008),uCam);',vert:'transformed+=normal*sin(uTime*1.7)*.006*smoothstep(.1,.3,position.y);'});
  MT.shark=mat({tex:a.rock,sc:3.,obj:1,bump:.05,amt:.16,u:{uFq:{value:3.4},uAm:{value:.085}},vert:FISHV});
  MT.diver=mat({p:{skinning:true}});MT.tank=mat({p:{metalness:.25}});MT.gold=mat({p:{metalness:.75,emissive:new T3.Color(.22,.11,.01)}});MT.palm=mat({p:{side:T3.DoubleSide}});
  MT.fish={};a.fish.minFilter=T3.LinearMipmapLinearFilter;
  const fm=(fq,am)=>mat({u:{uFq:{value:fq},uAm:{value:am}},vert:FISHV,p:{map:a.fish,alphaTest:.42,side:T3.DoubleSide}});MT.fish.s=fm(10,.085);MT.fish.m=fm(6,.075);MT.fish.l=fm(3,.06);
  MT.fan=mat({vert:'{float q=position.y*.6;transformed.z+=sin(uTime*1.1+aPh+position.y*1.6)*.13*q*q+(position.x*position.x)*.12;}',p:{alphaMap:a.fan,alphaTest:.38,side:T3.DoubleSide}});
  const fg=new T3.PlaneGeometry(1.7,1.7,6,6);fg.translate(0,.82,0);{const u=fg.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));}flat(fg,[1,1,1],.8);a.g.fan=fg;
  // 해초 한 포기
  {const P=[],N=[],C=[],MM=[],I=[];for(let b=0;b<5;b++){const an=b*1.26+.3,h=.34+.09*(b%3),bx=Math.cos(an)*.05,bz=Math.sin(an)*.05;for(let j=0;j<5;j++){const t=j/4,w=.019*(1-t*.75),l=t*t*.13;const o=P.length/3;P.push(bx+Math.cos(an)*l-Math.sin(an)*w,t*h,bz+Math.sin(an)*l+Math.cos(an)*w,bx+Math.cos(an)*l+Math.sin(an)*w,t*h,bz+Math.sin(an)*l-Math.cos(an)*w);for(let q=0;q<2;q++){N.push(0,1,0);const g=.35+.65*t;C.push(.15*g,.27*g,.055*g);MM.push(.55,t*t*1.);}if(j)I.push(o-2,o-1,o,o-1,o+1,o);}}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('aM',new T3.Float32BufferAttribute(MM,2));g.setIndex(I);a.g.grass=g;}
  a.dot=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
  a.bub=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,12,32,32,30);g.addColorStop(0,'rgba(210,245,255,.06)');g.addColorStop(.72,'rgba(215,248,255,.22)');g.addColorStop(.9,'rgba(240,255,255,.95)');g.addColorStop(1,'rgba(240,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(23,20,6,3.6,-.7,0,7);c.fill();});
  makeMine(a);}
function flat(g,c,r){const n=g.attributes.position.count;g.setAttribute('color',new T3.Float32BufferAttribute(new Float32Array(n*3).map((_,i)=>c[i%3]),3));g.setAttribute('aM',new T3.Float32BufferAttribute(new Float32Array(n*2).map((_,i)=>i%2?0:r),2));return g;}
const mesh=(n,m)=>{const q=new T3.Mesh(A.g[n],m);q.castShadow=true;q.receiveShadow=true;return q;};

/* ───────── 다이버(뼈대로 움직임) ───────── */
let mine=null,md={},oldD=null,oldDv=null;
const PAR={chest:'hips',head:'chest',uaL:'chest',faL:'uaL',uaR:'chest',faR:'uaR',thL:'hips',shL:'thL',ftL:'shL',thR:'hips',shR:'thR',ftR:'shR'};
function makeMine(a){const B={},at=a.bones.at;a.bones.bones.forEach(n=>{const b=new T3.Bone();B[n]=b;const p=PAR[n];b.position.fromArray(at[n]);if(p){b.position.sub(new T3.Vector3().fromArray(at[p]));B[p].add(b);}});
  const m=new T3.SkinnedMesh(a.g.diver,MT.diver);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;const inner=new T3.Group();inner.add(m);m.add(B.hips);m.updateMatrixWorld(true);m.bind(new T3.Skeleton(a.bones.bones.map(n=>B[n])));
  const part=n=>{const q=new T3.Mesh(a.g[n],MT.tank);q.castShadow=true;return q;},tank=part('tank'),snork=part('snorkel');const c=at.chest;tank.position.set(-c[0],-c[1],-c[2]);B.chest.add(tank);snork.position.set(-at.head[0],-at.head[1],-at.head[2]);B.head.add(snork);
  const torch=new T3.SpotLight(0xeaf6ff,0,20,.5,.7,1.1);torch.position.set(.1,1.75,-.25);const tt=new T3.Object3D();tt.position.set(0,10,-2.2);inner.add(torch);inner.add(tt);torch.target=tt;
  const g=new T3.Group();g.add(inner);g.visible=false;scene.add(g);mine=g;md={inner,B,tank,snork,torch,aL:B.uaL,aR:B.uaR,lL:B.thL,lR:B.thR};oldD=diver;oldDv=dv;}
function swapDiver(my){if(!mine)return;const t=my?mine:oldD;if(diver===t)return;diver.visible=false;diver=t;dv=my?md:oldDv;}
const _pose=pose;
pose=function(t,mode,spd=0){if(diver!==mine)return _pose(t,mode,spd);const B=md.B;let w;
  if(mode==='walk'){md.inner.position.y=0;w=Math.sin(t*7);B.thL.rotation.x=w*.5;B.thR.rotation.x=-w*.5;B.shL.rotation.x=-Math.max(0,-w)*.8;B.shR.rotation.x=-Math.max(0,w)*.8;B.ftL.rotation.x=B.ftR.rotation.x=.1;B.uaL.rotation.set(-w*.4,0,0);B.uaR.rotation.set(w*.4,0,0);B.faL.rotation.x=B.faR.rotation.x=.3;B.head.rotation.x=0;B.chest.rotation.set(0,w*.06,0);return;}
  if(mode==='swim'){md.inner.position.y=-.95;const a=.17+.20*Math.min(1,spd/5),f=t*(5+Math.min(4,spd*.6));md.ph=(md.ph||0);const s=Math.sin(f),c=Math.sin(f-.95),d=Math.sin(f-1.75);
    B.thL.rotation.x=s*a+.04;B.thR.rotation.x=-s*a+.04;B.shL.rotation.x=-.16+c*a*.95;B.shR.rotation.x=-.16-c*a*.95;B.ftL.rotation.x=-1.32+d*a*1.5;B.ftR.rotation.x=-1.32-d*a*1.5;
    const k=S.kick>0?Math.sin(Math.min(1,(.7-S.kick)/.7)*PI):0;B.uaL.rotation.set(.22+k*1.3,0,-.22-k*.9);B.uaR.rotation.set(.22+k*1.3,0,.22+k*.9);B.faL.rotation.set(.62-k*.3,0,.30);B.faR.rotation.set(.62-k*.3,0,-.30);B.head.rotation.x=.72;B.chest.rotation.set(.10,Math.sin(f)*.05,0);return;}
  md.inner.position.y=0;['thL','thR','shL','shR'].forEach(k=>B[k].rotation.x=0);B.ftL.rotation.x=B.ftR.rotation.x=-.5;B.uaL.rotation.set(0,0,-.3);B.uaR.rotation.set(0,0,.3);B.faL.rotation.set(0,0,0);B.faR.rotation.set(0,0,0);B.head.rotation.x=0;B.chest.rotation.set(0,0,0);};

/* ───────── 땅 모양: 미리 계산해 두고 꺼내 쓴다 ───────── */
const HX=32,ST=.5;let HM=null,RM=null,HW=0,HL=0,BOM=[];
const _H=H;
H=function(x,z){if(!HM||!isMi()||z>=0)return _H(x,z);const u=cl((x+HX)/ST,0,HW-1.001),v=cl(-z/ST,0,HL-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*HW+i;return (HM[o]*(1-a)+HM[o+1]*a)*(1-b)+(HM[o+HW]*(1-a)+HM[o+HW+1]*a)*b;};
const rock=(x,z)=>{const i=cl(Math.round((x+HX)/ST),0,HW-1),j=cl(Math.round(-z/ST),0,HL-1);return RM[j*HW+i];};
const caveZ=()=>goalZ+2;
function makeH(){HW=HX*2/ST+1;HL=Math.ceil((LEN+46)/ST)+1;HM=new Float32Array(HW*HL);RM=new Float32Array(HW*HL);BOM=[];const a1=zd(1),a2=D.zones.includes(2)?zd(2):1e9,end=LEN-9*D.cave-4;
  const nb=(a,b,n,r0,r1,h0,h1)=>{for(let i=0;i<n;i++){let x,z;for(let k=0;k<12;k++){x=rr(-15,15);z=rr(a,b);if(BOM.every(q=>hyp(q.x-x,q.z-z)>(q.r+2)))break;}BOM.push({x,z,r:rr(r0,r1),h:rr(h0,h1),s:rr(0,99)});}};
  nb(9,a1-3,Math.round(a1/7),1.6,3,.5,1.1);nb(a1+2,Math.min(a2,end)-2,Math.round((Math.min(a2,end)-a1)/2.6),2.6,5,1.1,2.7);if(a2<1e8)nb(a2+4,end-2,Math.round((end-a2)/4),2.8,5.6,1.5,4.2);
  const dep=d=>{const s=D.scuba;return d<1?d*.5:s?lerp(.5,2.9,sm(1,9,d))+sm(a1-6,a1+9,d)*2.5+(a2<1e8?sm(a2-4,a2+16,d)*(D.maxD-5.4):0)+(D.maxD<6?0:0):lerp(.5,2.5,sm(1,10,d))+sm(a1-6,a1+10,d)*1.2+sm(end-12,end,d)*(D.maxD-3.7);};
  for(let j=0;j<HL;j++)for(let i=0;i<HW;i++){const x=i*ST-HX,d=j*ST,cz=LEN-2;let b=-dep(d),rk=0,top=-dep(d);
    b+=(fbm(x*.10+7,d*.10)-.5)*sm(3,12,d)*1.3;
    for(const q of BOM){const dx=x-q.x,dz=d-q.z;if(Math.abs(dx)>q.r*1.5||Math.abs(dz)>q.r*1.5)continue;const t=hyp(dx,dz)/(q.r*(.78+.5*vn(x*.5+q.s,d*.5)));if(t<1.15){const e=sm(1.1,.55,t);b=Math.max(b,top+q.h*e*(.55+.75*vn(x*.75+q.s,d*.75+3)+.25*vn(x*1.7+q.s,d*1.7)));rk=Math.max(rk,sm(1.14,.92,t));}}
    const wx=Math.abs(x)-(15.2+3.2*vn(d*.07+(x>0?9:31),4)),cv=hyp(x,(d-cz)*1.0)/(13*D.cave);
    if(wx>-1&&d>4){const e=sm(-1,4.5,wx);b+=e*(dep(d)-1.1)*(.8+.35*vn(x*.35,d*.35))*sm(4,12,d);rk=Math.max(rk,e*1.3*sm(6,14,d));}
    if(cv<1.25){const e=sm(1.25,.85,cv);b=lerp(b,-dep(cz)+(vn(x*.5,d*.5)-.5)*.35,e);rk=lerp(rk,.05,e);}
    if(d>LEN+14){const e=sm(LEN+11,LEN+21,d);b+=e*(dep(d)-1.4)*(.75+.4*vn(x*.4,d*.4));rk=Math.max(rk,sm(LEN+10,LEN+13,d));}
    b=Math.min(b,d<2?-d*.28-.02:-.75);HM[j*HW+i]=b;RM[j*HW+i]=cl(rk,0,1);}}
function nrm(x,z){const e=.6;return new T3.Vector3(H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)).normalize();}

/* ───────── 바다 만들기 ───────── */
const _bw=buildWorld,_dw=disposeWorld;
disposeWorld=function(){if(world&&world.mi){scene.remove(world.g);world.g.traverse(o=>{if(o.geometry&&o.userData.own)o.geometry.dispose();if(o.isInstancedMesh)o.dispose&&o.dispose();});world=null;return;}_dw();};
buildWorld=function(){if(!(L&&L.id==='miyako'&&A)){document.body.classList.remove('mi','healing');$('say').style.opacity=1;swapDiver(false);sun.castShadow=false;sun.shadow.autoUpdate=false;return _bw();}
  document.body.classList.add('mi');swapDiver(true);D=MYD[S.phase==='menu'?1:S.diff];LEN=D.len;goalZ=-LEN;setMeet();disposeWorld();seed=S.phase==='menu'?7:(1+Math.random()*1e6)|0;L.k=3.3;makeH();
  const g=new T3.Group();scene.add(g);world={mi:true,g,schools:[],movers:[],items:[],rings:[],gems:[],sway:[],hz:null,goal:null,chunks:[],anem:[],dot:A.dot};M=world.m={mis:[],gates:[],pick:[],hz:[],sharks:[],vents:[],t:0,cy:0,idle:0,stung:0,air:100,octo:[],homes:[],done:false};
  terrain(g);water(g);reef(g);cave(g);const z0=S.phase;beach(g);missions(g);life(g);hazards(g);plant();applyQ();};
function own(m){m.userData.own=1;return m;}
function terrain(g){const sc=lin('#f3ead6'),CH=22,z1=-(LEN+40);for(let z=16;z>z1;z-=CH){const nx=100,nz=Math.round(CH/.62),tg=new T3.PlaneGeometry(HX*2-1,CH,nx,nz);tg.rotateX(-PI/2);tg.translate(0,0,z-CH/2);const p=tg.attributes.position,n=p.count,c=new Float32Array(n*3),mm=new Float32Array(n*2),N=tg.attributes.normal;
    for(let i=0;i<n;i++){const x=p.getX(i),zz=p.getZ(i),h=H(x,zz);p.setY(i,h);const e=.45,nn=v3.set(H(x-e,zz)-H(x+e,zz),2*e,H(x,zz-e)-H(x,zz+e)).normalize();N.setXYZ(i,nn.x,nn.y,nn.z);const k=(.86+.2*vn(x*.2+3,zz*.2))*(zz>-.8&&zz<1.6?lerp(.68,1,sm(.4,1.6,zz)):1);c[i*3]=sc.r*k;c[i*3+1]=sc.g*k;c[i*3+2]=sc.b*k;
      const r=zz<0?rock(x,zz):0;let ao=1;if(zz<-2){const av=(H(x-1.4,zz)+H(x+1.4,zz)+H(x,zz-1.4)+H(x,zz+1.4))/4-h;ao=cl(1-av*.75,.35,1);}mm[i*2]=ao;mm[i*2+1]=zz<0?cl(r+(nn.y<.72?.4:0),0,1):0;c[i*3]*=.5+.5*ao;c[i*3+1]*=.5+.5*ao;c[i*3+2]*=.5+.5*ao;}
    tg.setAttribute('color',new T3.BufferAttribute(c,3));tg.setAttribute('aM',new T3.BufferAttribute(mm,2));tg.computeBoundingSphere();const m=own(new T3.Mesh(tg,MT.terr));m.receiveShadow=true;g.add(m);}}
/* 산호 심기: 종류마다 자세한 모형/간단한 모형 두 벌. 0.2초마다 거리를 재서 가까운 것만 자세히, 뒤쪽은 그리지 않는다 */
const _c=new T3.Color(),_q=new T3.Quaternion(),_up=new T3.Vector3(0,1,0);
function chunked(list){const by={};list.forEach(o=>(by[o.n]=by[o.n]||[]).push(o));
  for(const n in by){const L0=by[n],mt=L0[0].mt||MT.coral,cnt=L0.length,MX=new Float32Array(cnt*16),CL=new Float32Array(cnt*3),PH=new Float32Array(cnt),PX=new Float32Array(cnt*4);
    L0.forEach((o,i)=>{_q.setFromUnitVectors(_up,o.nn||_up);tmp.position.set(o.x,o.y,o.z);tmp.quaternion.setFromAxisAngle(_up,o.ry||0).premultiply(_q);tmp.scale.set(o.s,o.s*(o.sy||1),o.s);tmp.updateMatrix();tmp.matrix.toArray(MX,i*16);const c=o.c||_c.setRGB(1,1,1);c.toArray(CL,i*3);PH[i]=R0()*6.3;PX.set([o.x,o.z,o.s*(n.startsWith('rock')?1.1:.8),0],i*4);});
    const mk=(src,cap)=>{const gg=new T3.BufferGeometry();for(const a in src.attributes)gg.setAttribute(a,src.attributes[a]);gg.setIndex(src.index);gg.setAttribute('aPh',new T3.InstancedBufferAttribute(new Float32Array(cap),1).setUsage(T3.DynamicDrawUsage));const m=new T3.InstancedMesh(gg,mt,cap);m.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(T3.DynamicDrawUsage);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;m.receiveShadow=true;m.count=0;world.g.add(m);return m;};
    const lo=A.g[n+'_lo'],a=mk(A.g[n],lo?Math.min(cnt,90):cnt),b=lo?mk(lo,cnt):null;a.castShadow=n!=='grass';world.chunks.push({a,b,MX,CL,PH,PX,cnt,far:n==='grass'?19:n==='anem'?40:60});}}
function put1(m,k,c,i){const M4=m.instanceMatrix.array,C=m.instanceColor.array,s=i*16,d=k*16;for(let j=0;j<16;j++)M4[d+j]=c.MX[s+j];C[k*3]=c.CL[i*3];C[k*3+1]=c.CL[i*3+1];C[k*3+2]=c.CL[i*3+2];m.geometry.attributes.aPh.array[k]=c.PH[i];}
function lod(fx,fz){const x=cam.position.x,z=cam.position.z,low=M.low,hr=low?4.2:7.5,fk=low?.66:1;world.chunks.forEach(c=>{let h=0,l=0;const cap=c.b?c.a.instanceMatrix.count:1e9,far=c.far*fk;for(let i=0;i<c.cnt;i++){const dx=c.PX[i*4]-x,dz=c.PX[i*4+1]-z,r=c.PX[i*4+2],f=dx*fx+dz*fz;if(f<-r-2.5)continue;const sd=Math.abs(dx*fz-dz*fx);if(f>0&&sd>f*M.tan+r+2.5)continue;const d=hyp(dx,dz)-r;if(d>far||(c.b&&d<.9&&f>-.5))continue;if(!c.b||(d<hr&&h<cap))put1(c.a,h++,c,i);else put1(c.b,l++,c,i);}
    [[c.a,h],[c.b,l]].forEach(([m,n])=>{if(!m)return;m.count=n;m.visible=n>0;if(n){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=m.geometry.attributes.aPh.needsUpdate=true;}});});}
const R0=()=>Math.random();
function reef(g){const out=[],end=LEN+16;const tint={stag:['#ffffff','#9fb4ff','#ffe6b0','#c9a6ff','#9fd0ff','#ffd9c4'],finger:['#ffffff','#ffc2d4','#e8d6ff','#ffe0b0'],table:['#ffffff','#e6ffd8','#ffe6c8','#d8e6ff'],brain:['#ffffff','#ffdca0','#d2ffc0'],porites:['#ffffff','#ffeaa8','#dcffd2','#e6d2ff'],cabbage:['#ffffff','#ffe2b8','#c4ffe2','#ffc8e6'],leather:['#ffffff','#fff0c0','#ffe0e0'],sponge:['#ffffff','#ffb070','#ff8a8a','#b0a0ff'],fan:['#d2465a','#e07a2c','#b04ad0','#e0b43c']};
  const put=(n,x,z,s,o={})=>{const nn=nrm(x,z),t=tint[n];out.push(Object.assign({n,x,z,y:H(x,z)-.05*s,s,ry:rr(0,6.28),nn:_up.clone().lerp(nn,o.al==null?.6:o.al).normalize(),c:t?lin(t[R()<.45?0:Math.floor(R()*t.length)]).multiplyScalar(rr(.8,1.15)):null},o));};
  const KIND=[['stag',.24,.7,1.5],['finger',.17,.6,1.2],['table',.13,.7,1.5],['brain',.09,.6,1.5],['porites',.09,.7,1.7],['cabbage',.13,.6,1.3],['leather',.08,.6,1.2],['sponge',.07,.6,1.1]];
  const pickK=()=>{let r=R();for(const k of KIND){r-=k[1];if(r<=0)return k;}return KIND[0];};
  const dens=[1.0,1.0,.62],tot=Math.round((D.len-zd(1)*.5)*11);let n=0;for(let k=0;k<tot*7&&n<tot;k++){const d=rr(8,end),x=rr(-20,20),r=rock(x,-d);if(r<.45||R()>dens[zoneAt(d)]*(Math.abs(x)>15?.55:1))continue;if(hyp(x,d-LEN+2)<10.5*D.cave)continue;const q=pickK();put(q[0],x,-d,rr(q[2],q[3]));n++;}
  for(let k=0;k<Math.round(LEN*.34);k++){const d=rr(zd(1),end);let x=rr(-19,19);if(rock(x,-d)<.5)continue;put('fan',x,-d,rr(.7,1.5),{mt:MT.fan,al:.15});}
  for(let k=0;k<LEN*1.1;k++){const d=rr(7,end),x=rr(-19,19),s=Math.pow(R(),2.2)*1.0+.16;if(hyp(x,d-LEN+2)<9*D.cave&&Math.abs(x)<4.4*D.cave)continue;put('rock'+Math.floor(R()*3),x,-d,s,{mt:MT.rock,al:.3});}
  BOM.forEach(q=>{const n=3+Math.floor(R()*4);for(let k=0;k<n;k++){const a=R()*6.28,e=q.r*rr(.6,1.0);const x=q.x+Math.cos(a)*e,z=-q.z+Math.sin(a)*e;if(hyp(x,z-caveZ())<9.5*D.cave||z>-6)continue;put('rock'+Math.floor(R()*3),x,z,q.r*rr(.18,.42),{mt:MT.rock,al:.5,y:H(x,z)-.1});}});
  // 해초밭
  const gz=zd(1);for(let k=0;k<1500;k++){const d=rr(4,gz+5),x=rr(-16,16);if(rock(x,-d)>.3||vn(x*.22+5,d*.22)<.46)continue;put('grass',x,-d,rr(.7,1.5),{mt:MT.soft,al:.2,sy:rr(.8,1.5)});}
  // 말미잘: 산호초에 7~9곳
  const a=gz+6,b=(D.zones.includes(2)?zd(2):LEN-9*D.cave)-5,na=S.diff===2?9:7;for(let k=0;k<na;k++){let x,z;for(let t=0;t<40;t++){x=rr(-12,12);z=-rr(a,b);if(rock(x,z)>.5&&world.anem.every(q=>hyp(q[0]-x,q[2]-z)>6))break;}world.anem.push([x,H(x,z),z]);put('anem',x,z,rr(1.5,1.9),{mt:MT.soft,al:.3,c:lin(['#ffffff','#d8ffe0','#ffd0ff'][k%3])});}
  M.reef=out;}
/* 찾을 물건·공기 기둥·보물상자 둘레는 비워 둔다 */
function plant(){const k=M.pick.map(q=>[q.x,q.z,.55]).concat(M.octo.map(q=>[q.pos.x,q.pos.z,.7]),M.vents.map(q=>[q.x,q.z,.9]),world.anem.map(q=>[q[0],q[2],.75]),M.net?[[M.net.x,M.net.z,1.9]]:[],M.chest?[[M.chest.x,M.chest.z,1.5]]:[]);chunked(M.reef.filter(o=>o.n==='anem'||!k.some(q=>hyp(q[0]-o.x,q[1]-o.z)<q[2]+(o.n==='grass'?-.25:o.s*(o.n.startsWith('rock')?1.05:o.n==='table'?.95:.6)))));M.reef=null;}
function cave(g){const c=own(mesh('cave',MT.cave));c.userData.own=0;const s=D.cave;c.scale.setScalar(s);const fy=H(0,caveZ());c.position.set(0,fy+2.6*s,caveZ());g.add(c);M.cave={x:0,y:fy,z:caveZ(),s};
  // 지붕 구멍으로 떨어지는 빛기둥
  const mt=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,uniforms:{uTime:U.uTime,uK:{value:1},uC:{value:lin('#a8ecff')}},vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform float uTime,uK;uniform vec3 uC;varying vec2 vU;varying vec3 vN,vV;void main(){float f=pow(abs(dot(normalize(vN),normalize(vV))),2.2);float s=.75+.25*sin(vU.x*50.+uTime*.9)*sin(vU.x*23.-uTime*.6);gl_FragColor=vec4(uC,f*s*smoothstep(0.,.35,vU.y)*smoothstep(1.,.8,vU.y)*.34*uK*exp(-max(0.,length(vV)-9.)*.13));}'});
  [[.6,-3.8,1.0],[-1.2,1.2,1.3],[1.5,5.4,.9]].forEach(q=>{const h=8*s,cy=own(new T3.Mesh(new T3.CylinderGeometry(q[2]*s*.8,q[2]*s*1.35,h,28,1,true),mt));cy.position.set(q[0]*s-.9*s,fy+h/2+.1,caveZ()+q[1]*s-.9*s);cy.rotation.z=-.20;cy.rotation.x=.16;g.add(cy);});
  // 보물상자
  const ch=new T3.Group(),b=mesh('chestB',MT.smooth),t=mesh('chestT',MT.smooth),pv=new T3.Group(),co=mesh('coins',MT.gold);pv.position.set(0,.0,.27);t.position.set(0,0,-.27);pv.add(t);ch.add(b);ch.add(pv);ch.add(co);const cx=.3*s,cz=caveZ()+.8*s;ch.position.set(cx,H(cx,cz)+.42,cz);ch.scale.setScalar(1.5);ch.rotation.y=PI+.25;g.add(ch);const gl=glow('#ffd070',3.4,.0);gl.position.set(cx,ch.position.y+.5,cz);g.add(gl);M.chest={g:ch,lid:pv,gl,open:0,x:cx,z:cz};}
function glow(c,s,o){const q=new T3.Sprite(new T3.SpriteMaterial({map:A.dot,color:lin(c),transparent:true,opacity:o,blending:T3.AdditiveBlending,depthWrite:false,fog:false}));q.scale.setScalar(s);return q;}

/* 물: 하늘·수면·빛줄기·떠다니는 알갱이 */
let mDome,mSurf,mRays,mSnow;
function water(g){
  mDome=own(new T3.Mesh(new T3.SphereGeometry(260,32,20),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,uniforms:Object.assign({},W),vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader:WG+`varying vec3 vD;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 d=normalize(vD),c;if(uUnder>.5)c=waterCol(d);else{float y=max(d.y,0.);c=mix(vec3(.60,.82,.95),vec3(.07,.27,.66),pow(y,.55));vec2 p=d.xz/(y+.14)*1.5+uTime*.008;float f=n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*9.)*.08;c=mix(c,vec3(1.)*(.80+.25*f),smoothstep(.50,.72,f)*smoothstep(.02,.2,y)*.92);c+=vec3(1.,.92,.75)*(pow(max(dot(d,uSunD),0.),600.)*6.+pow(max(dot(d,uSunD),0.),14.)*.22);}gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`})));mDome.frustumCulled=false;mDome.renderOrder=-5;g.add(mDome);
  const sg=new T3.PlaneGeometry(150,LEN+150,50,90);sg.rotateX(-PI/2);sg.translate(0,0,-(LEN+150)/2+10);{const p=sg.attributes.position,a=new Float32Array(p.count);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);a[i]=z>0?-z*.075:Math.abs(x)>20?lerp(3,11,sm(0,60,-z)):-H(x,z);}sg.setAttribute('aD',new T3.BufferAttribute(a,1));}
  mSurf=own(new T3.Mesh(sg,new T3.ShaderMaterial({side:T3.DoubleSide,transparent:true,uniforms:Object.assign({},W),vertexShader:'attribute float aD;varying float vD;varying vec3 vWP;void main(){vD=aD;vWP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}',
    fragmentShader:WG+`uniform sampler2D tWave;varying float vD;varying vec3 vWP;void main(){vec2 p=vWP.xz;vec2 w=(texture2D(tWave,p*.055+uTime*.011).rg-.5)+(texture2D(tWave,p*.13-vec2(uTime*.02,uTime*.013)).rg-.5)*.7+(texture2D(tWave,p*.021+uTime*.004).rg-.5)*1.1;vec3 v=normalize(vWP-cameraPosition);float dist=length(vWP-cameraPosition);vec3 c;float al=1.;
    if(uUnder>.5){vec3 n=normalize(vec3(w.x*.95,-1.,w.y*.95));float ca=dot(-v,n);vec3 r=refract(v,n,1.33);float win=smoothstep(.0,.22,length(r)>.5?max(r.y,0.):0.);vec3 sky=mix(uTopC*1.15,vec3(.80,.97,1.05),smoothstep(.1,.9,r.y));sky+=vec3(1.,.97,.86)*(pow(max(dot(r,uSunD),0.),50.)*3.2+pow(max(dot(r,uSunD),0.),8.)*.55);vec3 re=reflect(v,n);vec3 tir=waterCol(re)*1.12+uTopC*.10*max(0.,w.x+w.y+.2);c=mix(tir,sky,win);c*=exp(-uAbsM*dist*.8);c=mix(waterCol(v),c,exp(-uDens*max(0.,dist-1.5)));}
    else{vec3 n=normalize(vec3(w.x*.55,1.,w.y*.55));float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);vec3 body=mix(vec3(.30,.80,.78),vec3(.02,.42,.62),smoothstep(.2,4.,vD));body=mix(body,vec3(.008,.12,.34),smoothstep(3.5,10.,vD));vec3 re=reflect(v,n);vec3 sk=mix(vec3(.62,.83,.95),vec3(.14,.38,.76),pow(max(re.y,0.),.6));c=mix(body,sk,clamp(f,0.,.9));c+=vec3(1.,.95,.8)*pow(max(dot(re,uSunD),0.),180.)*2.5;float fo=vD+.10*sin(uTime*.9+p.x*.35)+w.x*.35;float foam=smoothstep(.26,.05,fo)*smoothstep(.25,.62,texture2D(tWave,p*.35+uTime*.03).b+.18);c=mix(c,vec3(.95),foam*.9);al=clamp(.28+smoothstep(0.,2.6,vD)*.66+f*.5+foam*.6,0.,1.)*smoothstep(-.10,.02,vD+.10*sin(uTime*.9+p.x*.35));c=mix(c,vec3(.62,.80,.93),1.-exp(-dist*.0035));}
    gl_FragColor=vec4(c,al);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`})));mSurf.renderOrder=3;g.add(mSurf);
  // 빛줄기
  mRays=new T3.Group();const rm=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,uniforms:{uTime:U.uTime,uC:W.uTopC,uK:{value:1}},vertexShader:'attribute float aS;varying vec2 vU;varying float vS,vD;void main(){vU=uv;vS=aS;vec4 m=modelViewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform float uTime,uK;uniform vec3 uC;varying vec2 vU;varying float vS,vD;void main(){float x=vU.x;float a=sin(x*17.+vS*9.+uTime*.35)*sin(x*7.3-uTime*.22+vS*3.)+.55*sin(x*41.+uTime*.5+vS);a=smoothstep(.25,1.35,a+.35);float e=smoothstep(0.,.22,x)*smoothstep(1.,.78,x);gl_FragColor=vec4(mix(uC,vec3(1.),.35),a*e*pow(vU.y,1.1)*smoothstep(1.,.70,vU.y)*.15*uK*smoothstep(2.,8.,vD));}'});
  for(let i=0;i<7;i++){const q=new T3.PlaneGeometry(9,15,1,1);q.translate(0,-7.5,0);q.setAttribute('aS',new T3.Float32BufferAttribute([i,i,i,i],1));const m=own(new T3.Mesh(q,rm));m.userData.x=rnd(-10,10);m.userData.z=-3-i*3.1;m.rotation.z=.0;m.renderOrder=4;m.frustumCulled=false;mRays.add(m);}g.add(mRays);mRays.userData.m=rm;
  const N=900,sn=new Float32Array(N*3),ss=new Float32Array(N);for(let i=0;i<N;i++){sn[i*3]=rnd(0,26);sn[i*3+1]=rnd(0,14);sn[i*3+2]=rnd(0,26);ss[i]=Math.pow(Math.random(),3);}const qg=new T3.BufferGeometry();qg.setAttribute('position',new T3.BufferAttribute(sn,3));qg.setAttribute('aS',new T3.BufferAttribute(ss,1));
  mSnow=own(new T3.Points(qg,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,uP:{value:1},tD:{value:A.dot},uC:W.uTopC},vertexShader:'uniform float uTime,uP;attribute float aS;varying float vA;void main(){vec3 q=position+vec3(sin(uTime*.3+position.z)*.4+uTime*.10,-uTime*.06,cos(uTime*.25+position.x)*.3);q=mod(q-cameraPosition+13.,26.)-13.;q.y=clamp(q.y,-9.,9.);vec3 w=q+cameraPosition;vec4 m=viewMatrix*vec4(w,1.);float d=-m.z;vA=smoothstep(.4,1.5,d)*smoothstep(13.,6.,d)*(w.y<-.1?1.:0.);gl_PointSize=uP*(9.+aS*34.)/max(d,.5);gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform sampler2D tD;uniform vec3 uC;varying float vA;void main(){gl_FragColor=vec4(mix(uC,vec3(1.),.6),texture2D(tD,gl_PointCoord).a*.42*vA);}'})));mSnow.frustumCulled=false;mSnow.renderOrder=5;g.add(mSnow);
  rays=null;snow=null;bubbles=[];for(let i=0;i<46;i++){const b=new T3.Sprite(new T3.SpriteMaterial({map:A.bub,transparent:true,opacity:.85,depthWrite:false,fog:false}));b.visible=false;b.renderOrder=6;g.add(b);bubbles.push({s:b,life:0});}}
/* 공기가 솟는 곳: 들어가면 공기가 찬다 */
function vent(g,x,z){const n=70,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=rnd(-1,1);p[i*3+1]=Math.random();p[i*3+2]=rnd(-1,1);s[i]=Math.random();}const q=new T3.BufferGeometry();q.setAttribute('position',new T3.BufferAttribute(p,3));q.setAttribute('aS',new T3.BufferAttribute(s,1));const y=H(x,z),h=Math.min(-.15-y,6);
  const m=own(new T3.Points(q,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,uP:mSnow.material.uniforms.uP,tD:{value:A.bub},uH:{value:h},uK:{value:1}},vertexShader:'uniform float uTime,uP,uH;attribute float aS;varying float vA;void main(){float t=fract(position.y+uTime*(.16+aS*.12));float r=.12+t*.75;vec3 q=vec3(position.x*r+sin(uTime*2.+aS*20.+t*9.)*.10,t*uH,position.z*r);vec4 m=modelViewMatrix*vec4(q,1.);vA=smoothstep(0.,.06,t)*smoothstep(1.,.85,t);gl_PointSize=uP*(34.+aS*95.)*(.6+t*.7)/max(-m.z,.6);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform sampler2D tD;uniform float uK;varying float vA;void main(){vec4 c=texture2D(tD,gl_PointCoord);gl_FragColor=vec4(c.rgb,c.a*vA*uK);}'})));
  m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=6;g.add(m);const gl=glow('#9ff4ff',3,.35);gl.position.set(x,y+.5,z);g.add(gl);M.vents.push({x,z,m,gl,cd:0});}
const _palm=palm;palm=function(B,x,y,z){if(!(world&&world.mi))return _palm(B,x,y,z);const m=new T3.Mesh(A.g.palm,MT.palm);m.castShadow=true;m.position.set(x,y-.1,z);m.rotation.y=rnd(0,6);m.scale.setScalar(rnd(.8,1.15));B.add(m);};

/* ───────── 물고기·생물 ───────── */
const FS={clown:['s',1.7],damsel:['s',1.9],butter:['s',1.5],sergeant:['s',1.55],goby:['s',1.5],silver:['s',.95],jack:['m',1.05],wrasse:['l',1.2],lion:['l',1],trigger:['m',1]};
const _fi=fishInst;fishInst=function(sp,n){if(!(world&&world.mi)||!(A.g[sp]))return _fi(sp,n);const src=A.g[sp],g=new T3.BufferGeometry();for(const a in src.attributes)g.setAttribute(a,src.attributes[a]);g.setIndex(src.index);g.setAttribute('aPh',new T3.InstancedBufferAttribute(new Float32Array(n).map(()=>Math.random()*6.3),1));
  const m=new T3.InstancedMesh(g,sp==='shark'?MT.shark:MT.fish[(FS[sp]||['m'])[0]],n);m.frustumCulled=false;m.castShadow=n<30;m.instanceMatrix.setUsage(T3.DynamicDrawUsage);return m;};
const _sch=school;school=function(sp,n,ax,az,rad,opt){const s=_sch(sp,n,ax,az,rad,opt);if(world.mi&&FS[sp])for(let i=0;i<n;i++)s.sc[i]*=FS[sp][1];return s;};
const _tu=turtle;turtle=function(){if(!(world&&world.mi))return _tu();const g=new T3.Group();g.add(mesh('turtle',MT.skin));const f=(n,x,z,sx,ry)=>{const pv=new T3.Group(),q=mesh(n,MT.skin);pv.position.set(x,-.03,z);q.scale.x=sx;q.rotation.y=ry;pv.add(q);g.add(pv);return pv;};
  g.userData.fl=[f('flipF',-.27,-.34,-1,0),f('flipF',.27,-.34,1,0),f('flipB',-.20,.40,-1,-.5),f('flipB',.20,.40,1,.5)];g.userData.fl.forEach((p,i)=>{if(i%2===0)p.children[0].material=MT.skinM||(MT.skinM=(()=>{const m=mat({tex:A.polyp,sc:3.5,obj:1,bump:.25,amt:.28,p:{side:T3.DoubleSide}});return m;})());});g.scale.setScalar(1.25);return g;};
const spot=(a,b,o={})=>{let x=0,z=0;for(let t=0;t<80;t++){x=rr(-(o.w||12.5),o.w||12.5);z=-rr(a,b);const r=rock(x,z);if((o.sand&&r>.25)||(o.rock&&r<.55))continue;if(o.list&&!o.list.every(q=>hyp(q.x-x,q.z-z)>(o.gap||6)))continue;if(o.min!=null&&H(x,z)>o.min)continue;break;}if(o.list)o.list.push({x,z});return[x,z];};
const zr=k=>{const a=k===0?7:zd(k)+4,b=(k===2||!D.zones.includes(k+1))?LEN-10*D.cave-3:zd(k+1)-3.5;return[a,b];};
function life(g){D.zones.forEach(zn=>{const[a,b]=zr(zn);(zn===0?['goby','star','sergeant']:zn===1?['turtle','damsel','butter']:['jack']).forEach((id,i,ar)=>{const z=-(a+(b-a)*(i+.5)/ar.length),x=rr(-8,8);if(id==='star'){for(let k=0;k<9;k++){const[sx,sz]=spot(a,b,{sand:1});const s=mesh('star',MT.star||(MT.star=mat({tex:A.polyp,sc:5,obj:1,bump:.5,amt:.5})));s.material=MT['star'+k%3]||(MT['star'+k%3]=(()=>{const m=mat({tex:A.polyp,sc:5,obj:1,bump:.5,amt:.5});m.color=lin(['#2b6dff','#ff7a2c','#e0424c'][k%3]).multiplyScalar(1.6);return m;})());s.position.set(sx,H(sx,sz)+.01,sz);s.rotation.y=R()*6;s.scale.setScalar(rr(.8,1.3));g.add(s);if(k<3)world.items.push({id,pos:s.position,r:3.5});}}
      else if(id==='turtle'){const t=turtle();mover(t,{ax:x,az:z,y:H(x,z)+2.1,r:4,w:.2,kind:'turtle'});world.items.push({id,pos:t.position,r:5});}
      else{school(id,{goby:9,sergeant:22,damsel:30,butter:9,jack:26}[id],x,z,{goby:1.6,jack:5}[id]||3.4,{id,r:id==='jack'?8:5.5,y:id==='goby'?H(x,z)+.35:id==='jack'?Math.min(H(x,z)+3.2,-1.6):undefined,spd:id==='goby'?.35:id==='jack'?1.9:undefined});}});
    const n=zn===1?5:zn===2?4:2;for(let k=0;k<n;k++){const[x,z]=spot(a,b,zn===1?{rock:1}:{});const sp=zn===2?(k%2?'jack':'silver'):zn===1?['damsel','damsel','butter','sergeant','damsel'][k]:['sergeant','silver'][k];const big=sp==='silver'||sp==='jack';school(sp,big?30:sp==='butter'?5:20,x,z,big?5:2.6,{y:big?Math.min(H(x,z)+3,-1.2):H(x,z)+1.0,spd:big?1.6:undefined});}});
  if(D.zones.includes(2))world.items.push({id:'cave',pos:new T3.Vector3(0,H(0,caveZ()),caveZ()+4*D.cave),r:5*D.cave});
  // 희귀한 나폴레옹피시
  S.rareOn=S.phase!=='menu'&&(S.forceRare!=null?S.forceRare:Math.random()<.35);if(S.rareOn||S.phase==='menu'){const[a,b]=zr(1),[x,z]=spot(a,b),m=fishInst('wrasse',1);g.add(m);mover(m,{ax:x,az:z,y:H(x,z)+1.9,r:4,w:.16,kind:'inst',sc:SP.wrasse.len*1.25});world.items.push({id:'wrasse',pos:m.userData.pos=new T3.Vector3(x,-3,z),r:6,rare:true});}}

/* ───────── 미션 ───────── */
function missions(g){if(S.phase==='menu'){world.anem.slice(0,4).forEach(q=>school('clown',5,q[0],q[2],.8,{y:q[1]+.75,spd:.6}));return;}
  const used=[];D.zones.forEach(zn=>{let pool=zn===0?['trash','shisa']:zn===1?['clown','octo','turtle']:['key'];for(let i=pool.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}if(S.forceMis)pool=pool.sort((a,b)=>S.forceMis.includes(b)-S.forceMis.includes(a));pool.slice(0,D.mis[zn]).forEach(k=>M.mis.push({k,z:zn,n:k==='turtle'?1:D.need[k],g:0}));});
  const has=k=>M.mis.find(m=>m.k===k);
  if(has('trash')){const[a,b]=zr(0);for(let i=0;i<D.need.trash;i++){const[x,z]=spot(a,b,{list:used,gap:5});const m=mesh(i%2?'can':'bottle',i%2?MT.gold2||(MT.gold2=mat({p:{metalness:.5}})):MT.smooth);m.scale.setScalar(2.1);m.rotation.set(rr(-.3,.3),R()*6,1.35);pick(g,'trash',m,x,z,.10);}}
  if(has('shisa')){const[a,b]=zr(0);for(let i=0;i<D.need.shisa;i++){const[x,z]=spot(a,b,{list:used,gap:7,sand:1});const m=mesh('shisa',MT.smooth);m.scale.setScalar(1.15);m.rotation.set(rr(-.25,.15),R()*6,rr(-.3,.3));pick(g,'shisa',m,x,z,-.12);}}
  const cl_=has('clown'),homes=world.anem.slice();for(let i=homes.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[homes[i],homes[j]]=[homes[j],homes[i]];}
  homes.slice(0,cl_?cl_.n:3).forEach(q=>{school('clown',5,q[0],q[2],.55,{y:q[1]+.72,spd:.5});const pos=new T3.Vector3(q[0],q[1]+.6,q[2]);world.items.push({id:'clown',pos,r:3.5});M.homes.push({k:'clown',pos,got:!cl_});});
  if(has('octo')){const[a,b]=zr(1);for(let i=0;i<D.need.octo+(S.diff?1:0);i++){const[x,z]=spot(a,b,{list:used,gap:8,rock:1}),mt=mat({tex:A.polyp,sc:2.2,obj:1,bump:.5,amt:.6,u:{uCam:{value:1}},frag:'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.60,.92,.70)+vec3(.012,.018,.008),uCam);',vert:'transformed+=normal*sin(uTime*1.7)*.006*smoothstep(.1,.3,position.y);'});const u={value:1};const _o=mt.onBeforeCompile;mt.onBeforeCompile=sh=>{_o(sh);sh.uniforms.uCam=u;};const m=mesh('octo',mt);m.scale.setScalar(1.25);m.position.set(x,H(x,z)+.02,z);m.quaternion.setFromUnitVectors(_up,nrm(x,z));m.rotateY(R()*6);g.add(m);M.octo.push({k:'octo',pos:new T3.Vector3(x,H(x,z)+.3,z),m,u,got:false});}}
  if(has('turtle')){const[a,b]=zr(1),[x,z]=spot(a+5,b-3,{list:used,gap:5,w:10}),t=turtle();t.position.set(x,H(x,z)+.55,z);t.rotation.set(.1,R()*6,.14);g.add(t);const nt=canvasTex(256,256,(c,w,h)=>{c.strokeStyle='#ffffff';c.lineWidth=3.2;for(let i=-10;i<20;i++){c.beginPath();c.moveTo(i*25.6+rnd(-3,3),0);c.lineTo(i*25.6+256+rnd(-4,4),h);c.stroke();c.beginPath();c.moveTo(i*25.6+rnd(-3,3),0);c.lineTo(i*25.6-256+rnd(-4,4),h);c.stroke();}});const ng=new T3.SphereGeometry(1,28,14,0,PI*2,0,PI*.62);{const p=ng.attributes.position;for(let i=0;i<p.count;i++){const k=1+.13*vn(p.getX(i)*3+9,p.getZ(i)*3+p.getY(i)*2);p.setXYZ(i,p.getX(i)*.78*k,p.getY(i)*.42*k,p.getZ(i)*.98*k);}ng.computeVertexNormals();}flat(ng,[.02,.16,.11],.8);
    const net=own(new T3.Mesh(ng,mat({p:{alphaMap:nt,alphaTest:.3,side:T3.DoubleSide}})));t.add(net);M.net={t,net,x,z,hp:D.need.turtle,max:D.need.turtle,free:0};}
  if(has('key')){const[a,b]=zr(2);for(let i=0;i<D.need.key;i++){const[x,z]=spot(a,b,{list:used,gap:11});const m=mesh('key',MT.gold);m.scale.setScalar(1.5);m.rotation.z=.25;pick(g,'key',m,x,z,.75,1);}}
  // 구간 사이의 거센 조류
  D.zones.forEach(zn=>{if(zn===D.zones.length-1)return;gate(g,zn);});
  // 공기 기둥
  if(D.scuba)D.zones.forEach(zn=>{const[a,b]=zr(zn);for(let i=0;i<D.vents+(zn===1?1:0)+(zn===2?1:0);i++){const[x,z]=spot(a,b,{list:used,gap:6,w:11});vent(g,x,z);}});}
function pick(g,k,m,x,z,up,fl){const y=H(x,z)+up;m.position.set(x,y,z);g.add(m);const gl=glow(k==='key'?'#ffd060':'#dffaff',1.3,0);gl.position.set(x,y+.35,z);g.add(gl);M.pick.push({k,m,gl,x,z,y,fl,got:false,ph:R()*6});}
function gate(g,zn){const z=-zd(zn+1),n=260,q=new T3.PlaneGeometry(1.5,.05),p=new Float32Array(n*4);for(let i=0;i<n;i++){p[i*4]=rnd(-20,20);p[i*4+1]=Math.random();p[i*4+2]=rnd(-1.6,1.6);p[i*4+3]=rnd(.6,1.4);}const gg=new T3.InstancedBufferGeometry();gg.index=q.index;gg.setAttribute('position',q.attributes.position);gg.setAttribute('uv',q.attributes.uv);gg.setAttribute('aO',new T3.InstancedBufferAttribute(p,4));gg.instanceCount=n;const u={uTime:U.uTime,uK:{value:1},uY:{value:H(0,z)-.6},uC:W.uTopC};
  const m=own(new T3.Mesh(gg,new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,uniforms:u,vertexShader:'uniform float uTime,uY;attribute vec4 aO;varying vec2 vU;void main(){vU=uv;float x=mod(aO.x+20.+uTime*9.*aO.w,40.)-20.;vec3 q=vec3(x+position.x*aO.w*1.5,mix(uY,-.2,aO.y)+position.y+sin(x*.5+aO.w*9.+uTime)*.25,aO.z+position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',fragmentShader:'uniform float uK;uniform vec3 uC;varying vec2 vU;void main(){float a=smoothstep(0.,.7,vU.x)*smoothstep(1.,.85,vU.x)*smoothstep(0.,.5,vU.y)*smoothstep(1.,.5,vU.y);gl_FragColor=vec4(mix(uC,vec3(1.),.4),a*.34*uK);}'})));
  m.position.z=z;m.frustumCulled=false;m.renderOrder=5;g.add(m);M.gates.push({z,zn,m,u,open:false,k:1,msg:0});}

/* ───────── 조심할 것들 ───────── */
let jellyM=null;
function jelly(g){const P=[];for(let i=0;i<=14;i++){const t=i/14;P.push(new T3.Vector2(.001+Math.sin(t*1.75)*.55*(1+.04*Math.sin(t*30)),Math.cos(t*1.75)*.42));}for(let i=12;i>=0;i--){const t=i/14;P.push(new T3.Vector2(.001+Math.sin(t*1.7)*.44,Math.cos(t*1.7)*.30-.03));}const bell=new T3.LatheGeometry(P,30);
  if(!jellyM){const vs=`uniform float uTime;varying vec3 vN,vV,vWP;varying vec2 vU;attribute float aT;varying float vT;void main(){vU=uv;vT=aT;vec3 q=position;float k=sin(uTime*2.6);if(aT<0.){float e=smoothstep(.35,-.1,q.y);q.xz*=1.+k*.13*e;q.y*=1.-k*.10;}else{float l=aT;q.x+=sin(uTime*1.9-l*3.+uv.x*40.)*.20*l;q.z+=cos(uTime*1.6-l*2.6+uv.x*31.)*.20*l;q.y+=k*.05;}vec4 w=modelMatrix*vec4(q,1.);vWP=w.xyz;vec4 m=viewMatrix*w;vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}`;
    jellyM=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:Object.assign({},W),vertexShader:vs,fragmentShader:WG+`varying vec3 vN,vV,vWP;varying vec2 vU;varying float vT;void main(){vec3 c;float a;if(vT<0.){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.7);float s=.5+.5*sin(vU.x*6.283*16.);c=mix(vec3(.72,.55,.95),vec3(.95,.90,1.),f)+vec3(.9,.3,.8)*pow(s,6.)*.35;a=.20+.72*f+.12*pow(s,6.);}else{c=vec3(.92,.66,.95);a=.62*(1.-vT*.45);}gl_FragColor=vec4(inWater(c*.95,vWP),a);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`});}
  const mk=(q,t)=>{q.setAttribute('aT',new T3.BufferAttribute(t,1));return own(new T3.Mesh(q,jellyM));};const o=new T3.Group();o.add(mk(bell,new Float32Array(bell.attributes.position.count).fill(-1)));
  const p=[],uv=[],t=[],ix=[];for(let i=0;i<22;i++){const a=i/22*6.283,r=i%3?.46:.16,w=i%3?.011:.05,l=i%3?1.9:1.1;for(let j=0;j<12;j++){const k=j/11,b=p.length/3;for(const s of[-1,1]){p.push(Math.cos(a)*r-Math.sin(a)*w*s*(1-k*.7),-.02-k*l,Math.sin(a)*r+Math.cos(a)*w*s*(1-k*.7));uv.push(i/22,k);t.push(k+.001);}if(j)ix.push(b-2,b-1,b,b-1,b+1,b);}}const q=new T3.BufferGeometry();q.setAttribute('position',new T3.Float32BufferAttribute(p,3));q.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();o.add(mk(q,new Float32Array(t)));o.children.forEach(m=>m.renderOrder=4);g.add(o);return o;}
function hazards(g){if(S.phase==='menu'){for(let i=0;i<3;i++){const o=jelly(g);o.position.set(-5+i*5,-2.4,-58-i*3);}return;}const h=D.haz,li=[];const last=D.zones.length-1;
  for(let i=0;i<h.lion;i++){const zn=last<2?1:i%3===2?2:1,[a,b]=zr(zn),[x,z]=spot(a+2,b-1,{list:li,gap:5});const m=fishInst('lion',1);g.add(m);M.hz.push({k:'lion',m,x,z,hx:x,hz:z,r:.95,ph:R()*6,sc:.95,y:0,yaw:0});}
  for(let i=0;i<h.jelly;i++){const zn=i%3===0?1:2,[a,b]=zr(zn),[x,z]=spot(a+2,b-1,{list:li,gap:5});const o=jelly(g);o.scale.setScalar(rr(.8,1.15));M.hz.push({k:'jelly',o,x,z,hx:x,hz:z,r:1.05,ph:R()*6,y:0,am:rr(2.5,5),w:rr(.22,.38)});}
  for(let i=0;i<h.trig;i++){const[a,b]=zr(1),[x,z]=spot(a+4,b-2,{list:li,gap:9});const m=fishInst('trigger',1);g.add(m);M.hz.push({k:'trig',m,x,z,hx:x,hz:z,r:.85,ph:R()*6,sc:.72,y:0,yaw:0,st:0,vx:0,vz:0,cd:0});}
  for(let i=0;i<h.shark;i++){const[a,b]=zr(2),d=lerp(a+5,b-3,(i+.5)/h.shark),m=fishInst('shark',1);g.add(m);M.sharks.push({m,pos:new T3.Vector3(rr(-9,9),H(0,-d)+2.4,-d),vel:new T3.Vector3(1,0,0),hz:-d,a:R()*6,st:'pat',t:0,cd:3+i*2,ph:0});}}

/* ───────── 화면 글씨·버튼 ───────── */
const css=document.createElement('style');css.textContent=`#miM{position:absolute;left:10px;right:10px;top:calc(102px + env(safe-area-inset-top,0px));z-index:3;display:flex;flex-wrap:wrap;gap:6px;pointer-events:none}#miM span{background:rgba(4,40,66,.66);color:#fff;font:400 16px var(--f-disp);padding:6px 11px;border-radius:14px;border:1.5px solid rgba(255,255,255,.28)}#miM span.ok{background:#1f9a5c}
#miA{position:absolute;left:50%;top:32%;width:54px;height:54px;margin-left:-27px;z-index:3;pointer-events:none;transition:opacity .4s;filter:drop-shadow(0 2px 5px rgba(0,0,0,.4))}#miA svg{width:100%;height:100%}#miA b{position:absolute;left:-30px;right:-30px;top:100%;text-align:center;color:#fff;font:400 15px var(--f-disp);text-shadow:0 1px 4px #01263d}#miL{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(4,40,66,.72);color:#fff;font:400 20px var(--f-disp);z-index:9}
body.mi #say{top:calc(144px + env(safe-area-inset-top,0px));transition:opacity .5s}body.mi #gem{display:none}body.mi #act{bottom:calc(196px + env(safe-area-inset-bottom,0px));left:20%;right:20%;height:64px;font-size:20px}body.mi #meter{bottom:calc(270px + env(safe-area-inset-bottom,0px));left:20%;right:20%}body.mi.healing #act{left:14px;right:14px;height:84px;font-size:24px}@media(orientation:landscape) and (max-height:520px){#miM{top:calc(68px + env(safe-area-inset-top,0px));left:auto;right:12px;justify-content:flex-end}body.mi #say{top:calc(104px + env(safe-area-inset-top,0px));right:38%}#miA{top:30%}body.mi #act{bottom:20px;left:32%;right:36%}body.mi #meter{bottom:92px;left:32%;right:36%}}`;document.head.appendChild(css);
$('wrap').insertAdjacentHTML('beforeend','<div id="miM" hidden></div><div id="miA" hidden><svg viewBox="0 0 54 54"><path d="M27 5 46 45 27 35 8 45Z" fill="#ffd23f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg><b></b></div><div id="miL" hidden>바다를 준비하고 있어요 🌊</div>');
const cur=()=>M.mis.filter(m=>m.z===S.zone);
function misHud(){const l=cur();$('miM').innerHTML=l.map(m=>{const q=MIS[m.k],ok=m.g>=m.n;return `<span class="${ok?'ok':''}">${q.i} ${q.n} ${ok?'✔':m.g+'/'+m.n}</span>`;}).join('')+(D.zones.includes(2)&&S.zone===2&&cur().every(m=>m.g>=m.n)||(!D.zones.includes(2)&&S.zone===1&&cur().every(m=>m.g>=m.n))?'<span>🎁 동굴 보물상자로!</span>':'');}
function got(k,who){const m=M.mis.find(q=>q.k===k);if(!m||m.g>=m.n)return;m.g++;M.idle=0;misHud();const q=MIS[k];
  if(m.g>=m.n){sfx.win&&sfx.win();toast(q.i+' 미션 성공!');const rest=M.mis.filter(x=>x.z===m.z&&x.g<x.n);say(q.done+(rest.length?' 다음은 '+MIS[rest[0].k].n+'!':''),false,q.i);if(!rest.length)M.gates.filter(x=>x.zn===m.z).forEach(x=>{x.open=true;setTimeout(()=>{if(S.phase==='swim')say('거센 조류가 잠잠해졌어요! 이제 '+zname(x.zn+1)+'로 갈 수 있어요.',false,'🌊');},3200);});}
  else{sfx.gem();toast(q.i+' '+m.g+'/'+m.n);say(q.u+josa(q.u)+' 찾았어요! '+(m.n-m.g)+(k==='clown'?'곳':k==='octo'?'마리':'개')+' 남았어요.',false,q.i);}}
function zoneSay(){const l=cur();if(l.length)say(zname(S.zone)+' 미션! '+MIS[l[0].k].say+(l[1]?' 그리고 '+MIS[l[1].k].n+'도 있어요!':''),false,MIS[l[0].k].i);}

/* ───────── 시작·메뉴 ───────── */
const _begin=begin;
begin=function(li,di){if(li!==MI||fail){$('miM').hidden=$('miA').hidden=true;return _begin(li,di);}
  if(!A){$('miL').hidden=false;const t=setTimeout(()=>{fail=true;},12000);const go=()=>{if(A||fail){clearTimeout(t);$('miL').hidden=true;begin(li,di);}else setTimeout(go,150);};load();go();return;}
  _begin(li,di);M.first=0;$('miM').hidden=true;md.inner.position.y=0;md.torch.intensity=0;$('progI').textContent='🤿';
  say('미야코지마 바다에 왔어요! 바다 깊은 곳 동굴에 보물상자가 있대요. 바다로 걸어가요!',false,'🧜');};
const _tm=toMenu;toMenu=function(){$('miM').hidden=$('miA').hidden=true;$('act').hidden=true;_tm();};
const _aq=applyQ;applyQ=function(){_aq();if(!isMi())return;const low=S.q==='low'||S.qAuto==='low';sun.castShadow=!low;rend.shadowMap.autoUpdate=!low;if(mSnow){mSnow.geometry.setDrawRange(0,low?350:900);mSnow.material.uniforms.uP.value=rend.domElement.height/520;}if(mRays)mRays.children.forEach((r,i)=>r.visible=!low||i%2===0);if(M)M.low=low;};
rend.shadowMap.enabled=true;rend.shadowMap.type=T3.PCFSoftShadowMap;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0012;sun.shadow.normalBias=.04;{const c=sun.shadow.camera;c.left=c.bottom=-12;c.right=c.top=12;c.near=1;c.far=46;}

/* ───────── 헤엄 ───────── */
const _up0=update;
update=function(dt){if(!(world&&world.mi))return _up0(dt);M.t+=dt;
  if(S.phase==='swim'){S.phase='my';_up0(dt);S.phase='swim';swim(dt);}else{const was=S.phase;_up0(dt);if(was==='splash'&&S.phase==='swim'){md.B&&0;M.cy=M.first?M.cy:0;if(!M.first){M.first=1;S.zone=0;zoneSay();}else say('다시 출발! 조심조심!',false,'🧜');$('miM').hidden=false;misHud();}
    if(was==='beach')md.inner.position.y=0;}
  extras(dt);const sb=$('say');if($('sayTx').textContent!==M.st){M.st=$('sayTx').textContent;M.sT=M.t;}sb.style.opacity=S.phase==='swim'&&M.t-M.sT>6.5?0:1;document.body.classList.toggle('healing',S.phase==='heal');};
function caveFix(p,pad){const c=M.cave,s=c.s,dz=(p.z-c.z)/s;if(Math.abs(dz)>10.6)return 0;const wob=1.2*Math.sin(dz*.33)*s,hw=(3.9+.5*Math.sin(dz*.7))*s-pad,ox=11*s*Math.sqrt(Math.max(0,1-(dz/10.6)*(dz/10.6)))+.3,dx=p.x-wob;if(Math.abs(dx)<=hw)return Math.abs(dz)<9?1:0;if(Math.abs(p.x)>ox)return 0;if(Math.abs(dx)-hw<ox-Math.abs(p.x)||Math.abs(dz)<7&&Math.abs(dx)<hw+1.6){p.x=wob+Math.sign(dx)*hw;return 1;}p.x=Math.sign(p.x)*ox;return 0;}
/* 아직 동굴 밖이면 입구 위치를 알려 준다 */
function entry(p){const c=M.cave,s=c.s,dz=(p.z-c.z)/s;if(Math.abs(dz)<10.2&&Math.abs(p.x-1.2*Math.sin(dz*.33)*s)<3.6*s)return null;const ez=c.z+11.5*s;if(p.z>ez-.5&&Math.abs(p.x)<2.2*s)return null;if(p.z<ez-1&&Math.abs(p.x)<11.5*s)return{x:Math.sign(p.x||1)*11.8*s,z:ez+1.5};return{x:0,z:ez+.8};}
function swim(dt){const p=diver.position;S.kick-=dt;S.kickCd-=dt;if(S.kickHold&&S.kickCd<=0)kick();let jx_=S.joy.x,jy_=S.joy.y;if(S.kick>0&&hyp(jx_,jy_)<.2)jy_=-1;
  M.cy-=jx_*dt*1.85;const sy=Math.sin(M.cy),cy=Math.cos(M.cy);
  const chase=M.sharks.some(s=>s.st==='charge');let spd=4.9*(S.kick>0?1.9:1)*(S.boost>0?1.5:1)*(M.stung>0?.45:1)*(chase?.75:1);S.boost-=dt;S.inv-=dt;M.stung-=dt;
  const f=-jy_*spd,r=jx_*spd*.72,vx=-sy*f+cy*r,vz=-cy*f-sy*r;S.vel.x=lerp(S.vel.x,vx,cl(dt*4.5,0,1));S.vel.z=lerp(S.vel.z,vz,cl(dt*4.5,0,1));
  p.x=cl(p.x+S.vel.x*dt,-15.5,15.5);p.z=cl(p.z+S.vel.z*dt,-LEN-9*D.cave,-1.5);
  if(p.z>-7)p.z=lerp(p.z,-7.2,cl(dt*1.6,0,1));
  M.gates.forEach(g=>{g.msg-=dt;if(!g.open&&p.z<g.z+2.2){p.z=g.z+2.2;S.vel.z=Math.max(S.vel.z,2.5);p.x+=dt*3;if(g.msg<=0){g.msg=7;const m=cur().find(q=>q.g<q.n);say('조류가 너무 세요! '+(m?MIS[m.k].n+' 미션을 먼저 끝내요.':''),true,'🌊');}}});
  const inC=caveFix(p,.75);M.inC=lerp(M.inC||0,inC,cl(dt*2.5,0,1));
  const ahead=Math.max(H(p.x,p.z),H(p.x+S.vel.x*.35,p.z+S.vel.z*.35)),ty=Math.min(ahead+(D.scuba?1.25:1.0),-.95),oy=p.y;p.y=lerp(p.y,ty+Math.sin(S.t*1.3)*.06,cl(dt*2.6,0,1));p.y=Math.max(p.y,H(p.x,p.z)+.55);
  const hs=hyp(S.vel.x,S.vel.z);if(hs>.25){const yaw=Math.atan2(-S.vel.x,-S.vel.z),c0=diver.rotation.y;let d=yaw-c0;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;const pit=cl((p.y-oy)/Math.max(dt,.001)/5,-.55,.55);M.pit=lerp(M.pit||0,pit,cl(dt*4,0,1));diver.rotation.set(-PI/2+.10+M.pit,c0+d*cl(dt*6,0,1),cl(-d*.5,-.5,.5)*.6+Math.sin(S.t*2)*.03,'YXZ');}
  pose(S.t,'swim',hs);if(D.scuba){M.br=(M.br||0)-dt;if(M.br<=0){M.br=rnd(2.2,3.2);const hx=p.x-Math.sin(diver.rotation.y)*.75,hz=p.z-Math.cos(diver.rotation.y)*.75;for(let i=0;i<3;i++)setTimeout(()=>puff(hx,p.y+.2,hz,3,.1),i*110);sfx.bubble();}}
  // 구간
  const zn=Math.min(zoneAt(-p.z),D.zones[D.zones.length-1]);if(zn>S.zone){S.zone=zn;sfx.zone();toast(ZI[zn]+' '+zname(zn));misHud();zoneSay();M.idle=0;}
  md.torch.intensity=lerp(md.torch.intensity,D.scuba&&(S.zone===2||inC)?2.6:0,cl(dt*2,0,1));
  $('depth').textContent='수심 '+Math.max(1,Math.round(-p.y*1.3))+'m';
  // 공기
  if(D.scuba){S.air=Math.max(0,S.air-dt*100/D.air*(S.kick>0?1.5:1));$('airB').style.width=S.air+'%';$('airChip').classList.toggle('low',S.air<28);if(S.air<28&&!S.airWarn){S.airWarn=1;say('공기가 얼마 없어요! 공기 방울이 솟는 곳으로 가요!',true,'🫧');}if(S.air>45)S.airWarn=0;
    if(S.air<=0){S.air=55;hurt('공기가 다 떨어졌어요! 비상 공기를 썼어요.');}}
  M.vents.forEach(v=>{v.cd-=dt;const on=v.cd<=0;v.gl.material.opacity=on?.30+.1*Math.sin(S.t*3):.0;v.m.material.uniforms.uK.value=lerp(v.m.material.uniforms.uK.value,on?1:.12,cl(dt*2,0,1));if(on&&hyp(p.x-v.x,p.z-v.z)<1.5&&S.air<92){v.cd=S.diff===2?26:16;S.air=100;S.airWarn=0;sfx.ring();toast('🫧 공기 가득!');puff(p.x,p.y,p.z,10,.5);}});
  // 줍기
  let near=1e9,nd=null;M.pick.forEach(q=>{if(q.got)return;const d=hyp(p.x-q.x,p.z-q.z);const act=M.mis.find(m=>m.k===q.k).z===S.zone;if(act&&d<near){near=d;nd=q;}if(d<1.45){q.got=true;q.gl.visible=false;q.fly=.0001;puff(q.x,q.y+.3,q.z,8,.4);got(q.k);}});
  const cm=cur();[...M.homes,...M.octo].forEach(q=>{if(q.got)return;const m=cm.find(x=>x.k===q.k);if(!m||m.g>=m.n)return;const d=hyp(p.x-q.pos.x,p.z-q.pos.z);if(d<near){near=d;nd=q.pos;}if(d<4.5&&!q.hint){q.hint=1;if(q.k==='clown')hintT('니모 집이다! 📷 를 눌러요');}});
  const N=M.net;if(N&&!N.free){const d=hyp(p.x-N.x,p.z-N.z);if(S.zone===1&&d<near){near=d;nd=N;}const b=d<2.3&&S.zone===1;if(b!==!!N.b){N.b=b;$('act').hidden=!b;$('meter').hidden=!b;if(b){$('act').textContent='✂️ 그물 자르기 (톡톡)';$('meterB').style.width=(1-N.hp/N.max)*100+'%';}}}
  // 가까워지면 '띵' 소리가 빨라진다
  M.idle+=dt;M.pg=(M.pg||0)-dt;if(nd&&near<13&&M.pg<=0){M.pg=cl(near/9,.22,1.5);tone(560+(13-near)*62,.07,'sine',.035+.03*(1-near/13));if(near<5&&!nd.w){nd.w=1;toast('아주 가까워요! 👀');}}
  // 화살표: 쉬움은 늘, 보통·어려움은 한참 못 찾았을 때 / 미션이 끝나면 갈 곳
  const dn=cm.every(m=>m.g>=m.n),lastZ=S.zone===D.zones[D.zones.length-1];let tx=null,tz=0,tl='';if(dn){const g=M.gates.find(g=>g.zn===S.zone);if(lastZ){const e=entry(p);tx=e?e.x:M.chest.x;tz=e?e.z:M.chest.z;tl=e?'동굴 입구':'보물상자';}else{tx=0;tz=g?g.z-3:goalZ;tl='다음 바다';}}else if(nd&&M.idle>D.arrow){tx=nd.x;tz=nd.z;tl='여기쯤?';}
  const ar=$('miA');ar.hidden=tx==null||hyp(tx-p.x,tz-p.z)<3;if(!ar.hidden){const a=Math.atan2(-(tx-p.x),-(tz-p.z))-M.cy;ar.firstElementChild.style.transform='rotate('+(-a*180/PI)+'deg)';ar.lastElementChild.textContent=tl+' '+Math.round(hyp(tx-p.x,tz-p.z))+'m';}
  // 만나기
  world.items.forEach(it=>{if(S.met.has(it.id))return;const q=it.school?it.school.ctr||it.pos:it.pos;if(q&&hyp(p.x-q.x,p.z-q.z)<it.r)softMeet(it);});
  danger(dt,p);
  // 보물상자
  const c=M.chest;if(!c.open&&hyp(p.x-c.x,p.z-c.z)<2.3){if(M.mis.every(m=>m.g>=m.n)){c.open=.001;sfx.gem();say('보물상자가 열렸어요! 반짝반짝 금화가 가득해요!',false,'🎁');S.gems=3;meetHud();M.fin=2.6;}else if(!(c.msg>S.t)){c.msg=S.t+6;const m=M.mis.find(m=>m.g<m.n);say('상자가 잠겨 있어요! '+MIS[m.k].n+' 미션을 먼저 끝내요.',true,'🔒');}}
  if(M.fin&&(M.fin-=dt)<=0){M.fin=0;finish(true);}
  const pr=cl(-p.z/LEN,0,1);$('progB').style.width=pr*100+'%';$('progI').style.left=pr*100+'%';}
/* 물고기를 만나도 미션 말이 끊기지 않게 짧게만 */
function softMeet(it){if(it.rare)return meetIt(it);S.met.add(it.id);meetHud();sfx.meet();const q=MEET[it.id];toast(q.i+' '+q.n+'!');if(M.t-(M.sayT||-9)>9){M.sayT=M.t;say(q.n+josa(q.n)+' 만났어요! '+q.f,false,q.i);}}
function hintT(t){hint(t);clearTimeout(hintT.t);hintT.t=setTimeout(()=>{if(S.phase==='swim')hint('');},3200);}

/* ───────── 위험 ───────── */
function hurt(msg,x,z){if(S.inv>0)return;S.hearts--;S.bites++;hearts();sfx.bite();S.shake=.8;S.inv=2.4;M.stung=1.1;$('flash').style.opacity=.8;setTimeout(()=>$('flash').style.opacity=0,260);toast('앗! 💔',true);if(x!=null){const p=diver.position,d=hyp(p.x-x,p.z-z)||1;S.vel.x=(p.x-x)/d*9;S.vel.z=(p.z-z)/d*9;}
  if(S.hearts<=0){out(msg);}else say(msg+' 하트가 '+S.hearts+'개 남았어요!',true);}
function out(msg){say(msg+' 해변에서 푹 쉬어요.',true);S.check.copy(diver.position);S.phase='hurt';['kick','shot','joy','dodge','act','meter','miA'].forEach(i=>$(i).hidden=true);S.kickHold=false;setTimeout(()=>fadeTo(()=>{$('miM').hidden=true;md.inner.position.y=0;toHeal();}),1100);}
const setFish=(h,y,yaw,sc)=>{tmp.position.set(h.x,y,h.z);tmp.rotation.set(0,yaw,0,'YZX');tmp.scale.setScalar(sc);tmp.updateMatrix();h.m.setMatrixAt(0,tmp.matrix);h.m.instanceMatrix.needsUpdate=true;};
function extras(dt){if(!M)return;const p=diver.position,play=S.phase==='swim';
  M.hz.forEach(h=>{h.ph+=dt;const fy=Math.min(H(h.x,h.z)+(h.k==='jelly'?1.55:1.05),-.9);h.y=h.y?lerp(h.y,fy,cl(dt*1.5,0,1)):fy;
    if(h.k==='lion'){const ox=h.x,oz=h.z;h.x=h.hx+Math.sin(h.ph*.33)*1.8;h.z=h.hz+Math.cos(h.ph*.27)*1.8;h.yaw=Math.atan2(-(h.z-oz),h.x-ox);setFish(h,h.y,h.yaw,h.sc);}
    else if(h.k==='jelly'){h.x=h.hx+Math.sin(h.ph*h.w)*h.am;h.z=h.hz+Math.sin(h.ph*h.w*.7+1)*1.2;h.o.position.set(h.x,h.y+Math.sin(h.ph*1.1)*.3,h.z);}
    else{h.cd-=dt;const dx=p.x-h.x,dz=p.z-h.z,d=hyp(dx,dz),hd=hyp(h.x-h.hx,h.z-h.hz),pd=hyp(p.x-h.hx,p.z-h.hz);let tx,tz,sp;if(play&&h.cd<=0&&pd<7.5&&hd<11){if(!h.st){h.st=1;sfx.pulse();say('타이탄 트리거피시가 화났어요! 둥지에서 얼른 멀어져요!',true,'🐟');}tx=dx;tz=dz;sp=4.6;}else{h.st=pd<11?h.st:0;const a=h.ph*.5;tx=h.hx+Math.cos(a)*1.6-h.x;tz=h.hz+Math.sin(a)*1.6-h.z;sp=Math.min(3,hyp(tx,tz)*1.5+.3);}
      const l=hyp(tx,tz)||1;h.vx=lerp(h.vx,tx/l*sp,cl(dt*3,0,1));h.vz=lerp(h.vz,tz/l*sp,cl(dt*3,0,1));h.x+=h.vx*dt;h.z+=h.vz*dt;h.yaw=Math.atan2(-h.vz,h.vx);setFish(h,h.y,h.yaw,h.sc);}});
  M.sharks.forEach(s=>shark(s,dt,p,play));
  M.pick.forEach(q=>{if(q.got){if(q.fly){q.fly+=dt*1.6;q.m.position.y=q.y+q.fly*1.6;q.m.rotation.y+=dt*9;q.m.scale.multiplyScalar(1-dt*1.7);if(q.fly>1){q.fly=0;q.m.visible=false;}}return;}if(q.fl){q.m.position.y=q.y+Math.sin(S.t*1.6+q.ph)*.12;q.m.rotation.y+=dt*1.1;}const tw=Math.pow(Math.max(0,Math.sin(S.t*1.7+q.ph)),10);q.gl.material.opacity=S.diff===0?.35+.5*tw:S.diff===1?.75*tw:.42*tw;});
  M.octo.forEach(o=>{if(o.got)o.u.value=lerp(o.u.value,0,cl(dt*1.6,0,1));});
  const N=M.net;if(N&&N.free){N.free+=dt;N.net.visible=N.free<.5;N.net.scale.setScalar(1+N.free*1.5);const t=N.t,k=Math.sin(M.t*3);t.userData.fl.forEach((f,i)=>f.rotation.z=(i%2?-1:1)*k*(i<2?.5:.2));t.rotation.x=lerp(t.rotation.x,.12,.03);t.rotation.z=lerp(t.rotation.z,0,.03);t.rotation.y+=dt*.25;const ry=t.rotation.y;t.position.x-=Math.sin(ry)*dt*1.3;t.position.z-=Math.cos(ry)*dt*1.3;t.position.y=Math.min(t.position.y+dt*.28,-1);}
  else if(N){const k=Math.sin(M.t*2.4)*.16;N.t.userData.fl.forEach((f,i)=>f.rotation.z=(i%2?-1:1)*k);}
  M.gates.forEach(g=>{g.k=lerp(g.k,g.open?0:1,cl(dt*1.2,0,1));g.u.uK.value=g.k;g.m.visible=g.k>.02;});
  const c=M.chest;if(c){if(c.open){c.open=Math.min(1,c.open+dt*.9);c.lid.rotation.x=sm(0,1,c.open)*1.75;c.gl.material.opacity=c.open*.42;if(Math.random()<dt*14)puff(c.x+rnd(-.5,.5),c.g.position.y+.4,c.z+rnd(-.3,.3),1,.2);}else c.lid.rotation.x=0;}}
function danger(dt,p){if(S.inv>0||M.fin)return;for(const h of M.hz){if(hyp(p.x-h.x,p.z-h.z)<h.r&&Math.abs(p.y-h.y)<1.5){if(h.k==='trig'){h.cd=5;h.st=0;}hurt(h.k==='lion'?'쏠배감펭 가시에 찔렸어요!':h.k==='jelly'?'해파리에 쏘였어요!':'트리거피시에게 물렸어요!',h.x,h.z);return;}}}
/* 상어: 순찰 → 알아챔(빙글) → 돌진. 피하기는 가까이 왔을 때 눌러야 통한다 */
const _v=new T3.Vector3();
function shark(s,dt,p,play){s.t+=dt;s.cd-=dt;const d=s.pos.distanceTo(p),V=s.vel;let sp=2.2;
  if(s.st==='pat'){s.a+=dt*.28;_v.set(Math.cos(s.a)*10-s.pos.x,H(s.pos.x,s.pos.z)+2.3-s.pos.y,s.hz+Math.sin(s.a*1.3)*9-s.pos.z);if(play&&!M.fin&&S.zone===2&&s.cd<=0&&d<(S.diff===2?13:10)&&!(M.inC>.5)&&!M.sharks.some(q=>q!==s&&q.st!=='pat'&&q.st!=='away')){s.st='see';s.t=0;say('상어가 우리를 봤어요! 가까이 오면 피하기를 눌러요!',true,'🦈');sfx.pulse();}}
  else if(s.st==='see'){s.a+=dt*1.0;_v.set(p.x+Math.cos(s.a)*7-s.pos.x,p.y+.6-s.pos.y,p.z+Math.sin(s.a)*7-s.pos.z);sp=5;s.ph-=dt;if(s.ph<=0){s.ph=.7;sfx.pulse();}$('vig').style.opacity=.45;if(s.t>2.4){s.st='charge';s.t=0;s.early=0;$('dodge').hidden=false;$('dodge').innerHTML='🦈<br>피하기!';}}
  else if(s.st==='charge'){_v.set(p.x-s.pos.x,p.y-s.pos.y,p.z-s.pos.z);sp=S.diff===2?8.6:6.8;s.ph-=dt;if(s.ph<=0){s.ph=Math.max(.16,d/22);sfx.pulse();}$('vig').style.opacity=(.55+.4*Math.sin(S.t*11)).toFixed(2);$('dodge').style.filter=d<5.2?'none':'grayscale(.75) brightness(.8)';s.early-=dt;if(d<1.35){leave(s);if(S.inv<=0)hurt('상어에게 물렸어요!',s.pos.x,s.pos.z);}else if(s.t>7)leave(s);}
  else{_v.set(s.out.x,.5,s.out.z).multiplyScalar(10);sp=6;if(s.t>3.2){s.st='pat';s.cd=S.diff===2?rnd(4,8):rnd(9,14);}}
  const l=_v.length()||1;_v.multiplyScalar(sp/l);V.lerp(_v,cl(dt*(s.st==='charge'?3.4:1.8),0,1));s.pos.addScaledVector(V,dt);const fl=H(s.pos.x,s.pos.z)+.8;if(s.pos.y<fl)s.pos.y=fl;if(s.pos.y>-.8)s.pos.y=-.8;s.pos.x=cl(s.pos.x,-15,15);
  const yaw=Math.atan2(-V.z,V.x);let dy=yaw-(s.yaw||0);while(dy>PI)dy-=2*PI;while(dy<-PI)dy+=2*PI;s.yaw=(s.yaw||0)+dy*cl(dt*5,0,1);tmp.position.copy(s.pos);tmp.rotation.set(cl(dy*.6,-.5,.5),s.yaw,Math.asin(cl(V.y/(V.length()+.01),-.6,.6)),'YZX');tmp.scale.setScalar(2.9);tmp.updateMatrix();s.m.setMatrixAt(0,tmp.matrix);s.m.instanceMatrix.needsUpdate=true;}
function leave(s){s.st='away';s.t=0;const a=Math.random()*6.28;s.out={x:Math.cos(a),z:Math.sin(a)};$('dodge').hidden=true;$('vig').style.opacity=0;$('dodge').style.filter='none';}
const _dg=dodge;dodge=function(){if(!(world&&world.mi))return _dg();const s=M.sharks.find(q=>q.st==='charge');if(!s||s.early>0)return;const p=diver.position,d=s.pos.distanceTo(p);if(d>5.2){s.early=.65;toast('아직! 더 가까이 왔을 때!',true);return;}
  S.inv=1.5;S.boost=.9;const side=Math.sign(S.joy.x)||1;S.vel.x+=Math.cos(M.cy)*side*9;S.vel.z-=Math.sin(M.cy)*side*9;leave(s);s.out={x:s.vel.x/9,z:s.vel.z/9};sfx.dodge();toast('휙! 잘 피했어요');say('잘 피했어요! 얼른 찾아요!',false,'🧜');puff(p.x,p.y,p.z,8,.4);};
$('act').addEventListener('click',()=>{if(!(world&&world.mi)||S.phase!=='swim')return;const N=M.net;if(!N||N.free||!N.b)return;N.hp--;sfx.heal();N.t.rotation.z+=rnd(-.05,.05);puff(N.x+rnd(-.5,.5),H(N.x,N.z)+.9,N.z+rnd(-.5,.5),2,.2);$('meterB').style.width=(1-N.hp/N.max)*100+'%';if(N.hp<=0){N.free=.01;$('act').hidden=$('meter').hidden=true;S.met.add('turtle');meetHud();got('turtle');}});

/* 사진: 미션 대상이 화면 안에 있고 가까우면 성공 */
const _sh=shoot;shoot=function(){if(!(world&&world.mi))return _sh();if(S.phase!=='swim')return;const p=diver.position;let best=null,bd_=1e9;[...M.homes,...M.octo].forEach(q=>{const d=q.pos.distanceTo(p);if(d>9)return;const pr=v3.copy(q.pos).project(cam);if(d>3.2&&(pr.z>1||Math.abs(pr.x)>.97||Math.abs(pr.y)>.94))return;if(d<bd_&&!q.got){bd_=d;best=q;}});
  if(best&&best.k==='octo'){world.items.push({id:'octo',pos:best.pos,r:0});}_sh();if(best){const m=M.mis.find(x=>x.k===best.k);if(m&&m.z===S.zone&&m.g<m.n){best.got=true;if(best.k==='octo'){addDex('octo');S.met.add('octo');puff(best.pos.x,best.pos.y+.3,best.pos.z,6,.3);}got(best.k);}}
  else if(cur().some(m=>MIS[m.k].cam&&m.g<m.n))hintT('조금 더 가까이, 화면 가운데로!');};
const _fin=finish;finish=function(ok){if(!(world&&world.mi))return _fin(ok);if(S.phase==='end'||S.phase==='goal')return;$('miA').hidden=true;$('miM').hidden=true;_fin(ok);if(ok){say('보물을 찾았어요! 미야코지마 바다 탐험 성공!',false,'🎁');setTimeout(()=>{$('eGem').textContent='🎯 미션 '+M.mis.filter(m=>m.g>=m.n).length+'개 성공 · 🎁 보물상자 발견'+(S.photos.length?' · 📷 '+S.photos.length+'장':'');},2260);}else $('eGem').textContent='🎯 미션 '+M.mis.filter(m=>m.g>=m.n).length+'/'+M.mis.length+'개까지 했어요';};

/* ───────── 그리기 ───────── */
const _rn=render,tA=new T3.Vector3(),lA=new T3.Vector3();
const COL={top:lin('#8cecff'),mid:lin('#1a9fd6'),deep:lin('#064a86'),dmid:lin('#0a4f8f'),ddeep:lin('#021c3c'),dtop:lin('#3f9fd0')};
render=function(){if(!(world&&world.mi)){if(mine&&diver!==mine)mine.visible=false;return _rn();}const p=diver.position,ph=S.phase;
  if(ph==='menu'){const a=S.t*.05,mz=-(zd(1)+14);tA.set(Math.sin(a)*6,0,mz+5+Math.cos(a)*5);tA.y=Math.min(H(tA.x,tA.z)+2.0,-1);lA.set(Math.sin(a+.5)*3,H(0,mz-8)+1.1,mz-9);}
  else if(ph==='beach'){tA.set(p.x*.6,p.y+2.5,p.z+5.4);lA.set(p.x*.6,p.y+.7,p.z-6);}
  else if(ph==='heal'||ph==='healed'){const w=world.towel;tA.set(w.x-2.3,w.y+2.3,w.z+3);lA.set(w.x,w.y+.3,w.z-.2);}
  else if(ph==='splash'&&!S.fromHeal){tA.set(p.x,lerp(2.4,-.9,sm(.2,1,S.splashT)),p.z+4.6);lA.set(p.x,p.y-.3,p.z-6);}
  else{const cy=M.cy,k=M.inC||0,bk=lerp(4.5,3.3,k),hh=lerp(1.55,1.0,k);let bb=bk;while(bb>1.6&&H(p.x+Math.sin(cy)*bb,p.z+Math.cos(cy)*bb)>-.98)bb-=.2;tA.set(p.x+Math.sin(cy)*bb,p.y+hh,p.z+Math.cos(cy)*bb);tA.y=Math.min(Math.max(tA.y,H(tA.x,tA.z)+.55),-.35);if(k>.3){const q={x:tA.x,z:tA.z};caveFix(q,.5);tA.x=q.x;}lA.set(p.x-Math.sin(cy)*6,p.y+.1,p.z-Math.cos(cy)*6);}
  const hard=ph==='heal'||ph==='healed'||ph==='menu';camPos.lerp(tA,hard?1:.14);camLook.lerp(lA,hard?1:.18);if(S.snap){S.snap=0;camPos.copy(tA);camLook.copy(lA);}
  cam.position.copy(camPos);if(S.shake>0){S.shake=Math.max(0,S.shake-.03);cam.position.x+=Math.sin(S.t*40)*.12*S.shake;cam.position.y+=Math.sin(S.t*33)*.08*S.shake;}cam.lookAt(camLook);
  const under=cam.position.y<-.02,dp=cl((-cam.position.y-2)/9,0,1);W.uUnder.value=under?1:0;W.uTopC.value.copy(COL.top).lerp(COL.dtop,dp);W.uMidC.value.copy(COL.mid).lerp(COL.dmid,dp);W.uDeepC.value.copy(COL.deep).lerp(COL.ddeep,dp);W.uDens.value=.036+.014*dp;W.uCk.value=under?1:0;
  scene.fog.density=.00001;if(under){hemi.color.copy(W.uTopC.value).lerp(_c.setRGB(1,1,1),.35);hemi.groundColor.setRGB(.30,.42,.42);hemi.intensity=.92-dp*.28;sun.color.setRGB(1,.98,.90);sun.intensity=2.25-dp*.8;rend.toneMappingExposure=.84+.16*dp;}
  else{hemi.color.setRGB(.72,.86,1);hemi.groundColor.setRGB(.9,.8,.62);hemi.intensity=.72;sun.color.setRGB(1,.94,.82);sun.intensity=1.75;rend.toneMappingExposure=.92;}
  const sx=ph==='menu'?cam.position.x:p.x,sz=ph==='menu'?cam.position.z-8:p.z-(ph==='swim'?Math.cos(M.cy)*5:3),s2=ph==='swim'?sx-Math.sin(M.cy)*5:sx,sy=under?cl(cam.position.y-1,-12,0):0;sun.target.position.set(Math.round(s2*2)/2,sy,Math.round(sz*2)/2);sun.position.copy(sun.target.position).addScaledVector(W.uSunD.value,24);
  mDome.position.copy(cam.position);mRays.visible=under;mSnow.visible=under;if(under){const f=Math.atan2(cam.position.x-camLook.x,cam.position.z-camLook.z);mRays.position.set(cam.position.x,0,cam.position.z);mRays.rotation.y=f;mRays.children.forEach((r,i)=>{r.position.set(r.userData.x*.55+Math.sin(S.t*.05+i)*2,0,r.userData.z);r.rotation.z=-.22;});mRays.userData.m.uniforms.uK.value=(1-dp*.72)*(1-(M.inC||0)*.9);}
  const fx=camLook.x-cam.position.x,fz=camLook.z-cam.position.z,fl=hyp(fx,fz)||1;M.tan=Math.tan(cam.fov*PI/360)*Math.max(cam.aspect,.6)*1.25;M.lt=(M.lt||0)-1;const turn=Math.abs(fx/fl-(M.fx||0))+Math.abs(fz/fl-(M.fz||0));if(M.lt<=0||turn>.10||S.snap0){M.lt=10;M.fx=fx/fl;M.fz=fz/fl;lod(M.fx,M.fz);}
  if(ph!=='menu')ambSet(under,under?.14:.06);if(mine)mine.visible=ph!=='menu';rend.render(scene,cam);};

/* 도감·메뉴에서 미야코지마를 고르면 미리 불러온다 */
LOCS[MI].info='새로 단장한 바다! 구간마다 숨은 것을 찾는 미션을 끝내고, 깊은 바다 동굴의 보물상자를 열어요. 시사·문어·니모 집·그물에 걸린 거북이가 기다려요.';
const _mw=menuWorld;menuWorld=function(){if(S.loc===MI&&!A&&!fail)load();_mw();};
if(window.__d)Object.assign(window.__d,{begin:(a,b)=>begin(a,b),update:d=>update(d),render:()=>render(),dodge:()=>dodge(),kick:()=>kick(),shoot:()=>shoot(),finish:o=>finish(o)});
window.__m={get M(){return M;},load,MYD,get A(){return A;},H:(x,z)=>H(x,z),setFail:v=>fail=v,swim,MT,W,entry:p=>entry(p)};
if(S.loc===MI){menu();load();}else setTimeout(load,2500);
})();
