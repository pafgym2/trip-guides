/* 기차 운전 — 진짜 같은 3D 세상 (2027-01-02)
   모형·그림은 모두 직접 만든 것(Blender + 코드, 외부 모형 없음). train.html 의 함수를 바꿔 끼운다.
   그림을 못 불러오거나 ?old=1 이면 예전 화면이 그대로 나온다.
   새로 생긴 것: 밖에서 보기(카메라), 문 열기, 비와 와이퍼, 맞은편 기차, 강가 불꽃놀이 */
(function(){
if(/old=1/.test(location.search)||!R.capabilities.isWebGL2)return;
const T3=THREE,BASE='art/train/',PI=Math.PI,cl=clamp,rnd=Math.random;
const lin=v=>Math.pow(v,2.2),LC={},lc=h=>LC[h]||(LC[h]=rgbv(h).map(lin)),W1=[1,1,1];
const old={build:buildWorld,dispose:disposeWorld,update:update,say:say};
let A=null;const ORG={hT:hT,mkChunk:mkChunk,mat:mat,mkPerson:mkPerson,mkAnimal:mkAnimal,label:label,mkLoco:mkLoco,mkExt:mkExt,mkSky:mkSky,buildWorld:buildWorld,view:view,fit:fit,update:update,engSet:engSet,cutStep:cutStep,start:start};
/* 화질: 기기가 힘들어하면 스스로 낮춘다 */
const Q={lv:2,avg:16,n:0};

/* ───────── 하늘빛 ───────── (화면색 그대로 적음) */
const LOOKS={
 forest:{zen:0x2f6cb8,mid:0x77aede,hor:0xd6e2e0,glow:0xffe9bd,cl0:0xaebfd2,cl1:0xffffff,cov:.50,sun:[.55,.62,-.56],sc:0xffe7c0,si:2.9,hs:0xbcd8ff,hg:0x56623a,hi:.26,env:.50,exp:.74,fog:.0019,strip:'hill',s0:0x7f9fb4,s1:0xb9cdd6,lit:0,star:0,wat:0x1c4a55},
 city:{zen:0x322f5c,mid:0x7c6696,hor:0xd3a3a4,glow:0xffc79c,cl0:0x51486f,cl1:0xe8a3a6,cov:.62,sun:[-.62,.16,-.77],sc:0xffb384,si:2.1,hs:0x9aa3c8,hg:0x4a4648,hi:.50,env:.58,exp:1.02,fog:.0017,strip:'city',s0:0x35324f,s1:0x80708f,lit:1.0,star:.0,wat:0x1a1c38},
 night:{zen:0x0b0f2a,mid:0x1f2453,hor:0x5d4774,glow:0xb98ab0,cl0:0x171a3a,cl1:0x54487c,cov:.45,sun:[-.5,.55,-.67],sc:0x9fb4ff,si:.75,hs:0x6a78c0,hg:0x2c2a3a,hi:.42,env:.62,exp:1.12,fog:.0016,strip:'city',s0:0x12142c,s1:0x383259,lit:1.25,star:1,wat:0x070a1c},
 coast:{zen:0x1b6fc4,mid:0x5fb0e8,hor:0xdff0f4,glow:0xfff2cf,cl0:0xb9d0e4,cl1:0xffffff,cov:.42,sun:[-.50,.55,-.67],sc:0xfff0d2,si:3.0,hs:0xbfe0ff,hg:0x8d8764,hi:.36,env:.66,exp:.74,fog:.0016,strip:'sea',s0:0x7fb0cc,s1:0xbcdbe8,lit:0,star:0,wat:0x0c6a86},
 snow:{zen:0x6f95c4,mid:0xa9c2dd,hor:0xe6edf4,glow:0xfff2dc,cl0:0xb6c4d6,cl1:0xf8fbff,cov:.70,sun:[.50,.42,-.60],sc:0xffeed6,si:2.2,hs:0xc8dcff,hg:0xaab8cc,hi:.42,env:.66,exp:.72,fog:.0030,strip:'alp',s0:0x8fa6c2,s1:0xcbd8e6,lit:0,star:0,wat:0x2d5c78}
};
function prep(){
TH.night=Object.assign({},TH.city);
Object.assign(TH.forest,{g0:0x6f8a44,g1:0x54743a,hill:0x4a6838,rock:0x86837a,sand:0xa39a78,amp:8,mtn:42});
for(const k of['city','night'])Object.assign(TH[k],{g0:0x7c8a58,g1:0x66764a,hill:0x6a7a50,rock:0x8a8a8a,sand:0x8f8a80,amp:1.0,sea:1});
Object.assign(TH.coast,{g0:0xb9b27a,g1:0x8f9a58,hill:0x66864a,rock:0x9a8a76,sand:0xe2d2a4});
Object.assign(TH.snow,{g0:0xeef3f9,g1:0xdbe5f0,hill:0xe9f0f7,rock:0x6d7280,sand:0xd6e0ea});
LINES[1].th=['city','night'];LINES[1].name='노을 강변 지하철';LINES[1].ds='해 질 녘 강가를 달려요 · 비 · 불꽃놀이 · 역 6개';
LINES[0].ds='숲속 증기기관차 · 역 5개';
}
const lkOf=t=>{for(const k in TH)if(TH[k]===t)return LOOKS[k];};

/* ───────── 불러오기 ───────── */
function bin(buf){const n=new DataView(buf).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,G={};
 for(const k in j){const e=j[k],g=new T3.BufferGeometry(),c=e.n,q=new Uint16Array(buf,o+e.P,c*3),p=new Float32Array(c*3),nn=new Int8Array(buf,o+e.N,c*3),cc=new Uint8Array(buf,o+e.C,c*3),N=new Float32Array(c*3),C=new Float32Array(c*3);
  for(let i=0;i<c*3;i++){p[i]=q[i]*e.sc+e.lo[i%3];N[i]=nn[i]/127;C[i]=lin(cc[i]/255);}
  g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(N,3));g.setAttribute('color',new T3.BufferAttribute(C,3));g.setIndex(new T3.BufferAttribute(new Uint16Array(buf.slice(o+e.F,o+e.F+e.f*6)),1));g.computeBoundingSphere();g.userData.keep=1;G[k]=g;}return G;}
const img=(n,srgb,rep)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new T3.Texture(i);if(srgb)t.encoding=T3.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=rep?8:2;t.needsUpdate=true;ok(t);};i.onerror=no;i.src=BASE+n+'.webp';});
const ctex=(w,h,f,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T3.CanvasTexture(c);if(srgb!==false)t.encoding=T3.sRGBEncoding;t.anisotropy=8;return t;};

/* ───────── 하늘: 구름·해·먼 풍경(띠 그림)까지 한 번에. 물과 반사도 같은 하늘을 쓴다 ───────── */
const SU={};for(const k of['uZen','uMid','uHor','uGlow','uCl0','uCl1','uS0','uS1','uWat'])SU[k]={value:new C3()};
Object.assign(SU,{uSun:{value:new V3(0,1,0)},uCov:{value:.5},uLit:{value:0},uStar:{value:0},uT:{value:0},uSm:{value:0},tCl:{value:null},tSA:{value:null},tSB:{value:null},uDim:{value:0},uDimC:{value:new C3()}});
const SKYG=`uniform vec3 uZen,uMid,uHor,uGlow,uCl0,uCl1,uS0,uS1,uSun,uDimC,uWat;uniform float uCov,uLit,uStar,uT,uSm,uDim;uniform sampler2D tCl,tSA,tSB;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 skyBase(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.26,y));c=mix(c,uZen,smoothstep(.16,.85,y));vec2 a=normalize(d.xz+1e-5),b=normalize(uSun.xz);float s=max(dot(d,uSun),0.),az=max(dot(a,b),0.);
c=mix(c,uGlow,pow(az,3.)*exp(-y*6.5)*.62);c+=uGlow*(pow(s,9.)*.20+pow(s,90.)*.30);return c;}
vec3 skyCol(vec3 d,float blur){vec3 c=skyBase(d);float s=max(dot(d,uSun),0.);
if(d.y>.005){vec2 p=d.xz/(d.y+.16);float n1=texture2D(tCl,p*.085+uT*.0011).r,n2=texture2D(tCl,p*.26+vec2(uT*.0018,.3)).g,n3=texture2D(tCl,p*.9+.6).r;float n=n1*.62+n2*.27+n3*.13;float q=smoothstep(1.02-uCov,1.24-uCov,n+.14);float up=texture2D(tCl,(p+uSun.xz*.35)*.085+uT*.0011).r;float lt=clamp(.55+(n1-up)*3.2+pow(s,5.)*.5,0.,1.);
c=mix(c,mix(uCl0,uCl1,lt),q*smoothstep(.0,.16,d.y)*.92);if(uStar>.01){vec2 g=vec2(atan(d.x,d.z)*90.,d.y*120.);vec2 f=fract(g)-.5;float h=h21(floor(g));c+=step(.965,h)*smoothstep(.16,.0,length(f))*uStar*(1.-q)*(.5+.5*sin(uT*2.+h*90.))*.8;}}
c+=uGlow*smoothstep(.9996,.99985,dot(d,uSun))*1.4*(1.-blur);
float u=atan(d.x,-d.z)/6.2831853*2.,v=(d.y/length(d.xz)+.012)/.30;if(v<1.){vec4 t=mix(textureLod(tSA,vec2(u,max(v,.0)),blur*4.),textureLod(tSB,vec2(u,max(v,.0)),blur*4.),uSm);float az=max(dot(normalize(d.xz),normalize(uSun.xz)),0.);
vec3 b=mix(uS1,uS0,t.g);b=mix(b,uHor,(1.-smoothstep(0.,.42,v))*.5);b+=uGlow*pow(az,4.)*.10;b+=vec3(1.,.74,.42)*t.b*uLit;c=mix(c,b,t.a);}
return mix(c,uDimC,uDim);}`;
function domeMat(lin_){return new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,depthTest:!lin_?true:false,fog:false,uniforms:SU,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position='+(lin_?'p':'p.xyww')+';}',
 fragmentShader:SKYG+'varying vec3 vD;void main(){vec3 d=normalize(vD);'+(lin_?'vec3 c=d.y>-.02?skyCol(d,.3):mix(uHor,uWat,.72)*.55;c=pow(max(c,0.),vec3(2.2));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.62);gl_FragColor=vec4(c*1.5,1.);\n#include <encodings_fragment>\n':'gl_FragColor=vec4(skyCol(d,0.),1.);')+'}'});}
/* 먼 풍경 띠: 산 / 도시. 알파=윤곽, 초록=가까움, 파랑=불 켜진 창 */
function strip(kind){return ctex(4096,256,(x,w,h)=>{x.clearRect(0,0,w,h);const lay=(g,f)=>{x.fillStyle='rgba(0,'+g+',0,1)';f();},wr=(px,f)=>{f(px);if(px>w-260)f(px-w);};
 const ridge=(g,base,amp,se,fr)=>lay(g,()=>{x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=4){const a=i/w*2*PI;let v=0,am=1;for(let k=0;k<6;k++){v+=am*(1-Math.abs(Math.sin(a*Math.round(fr*Math.pow(1.9,k))+se*(k+1)*1.7)));am*=.5;}x.lineTo(i,h-(base+amp*(v/1.5))*h);}x.lineTo(w,h);x.fill();});
 if(kind!=='city'){const alp=kind==='alp',sea=kind==='sea';ridge(50,.06,alp?.62:sea?.12:.34,1.3,alp?5:4);if(alp){/* 눈 덮인 봉우리 */const im=x.getImageData(0,0,w,h),d=im.data;for(let i=0;i<w;i++){let t=-1;for(let y=0;y<h;y++){const o=(y*w+i)*4;if(d[o+3]>200){if(t<0)t=y;const s=y-t,k=s<70+30*Math.sin(i*.07)+18*Math.sin(i*.31)?1:0;if(k){d[o+2]=Math.round(120*(.6+.4*Math.sin(i*.05+y*.06)));}}}}x.putImageData(im,0,0);}
  ridge(120,.03,alp?.34:sea?.08:.24,2.6,7);ridge(210,.01,alp?.16:sea?.045:.13,4.1,11);return;}
 const R_=(a=>()=>{a=(a*16807)%2147483647;return a/2147483647;})(91);
 ridge(20,.05,.20,2.2,5);
 for(let L=0;L<3;L++){let px=0;while(px<w){const cl_=.35+.65*Math.pow(.5+.5*Math.sin(px/w*2*PI*5+L*2.1),2),bw=14+R_()*30*(1-L*.1),bh=(.10+R_()*.34*cl_+(R_()>.95?.30:0))*h*(1-L*.16),g=70+L*70+R_()*40|0,sty=R_(),b2=R_();
  lay(g,()=>{x.fillRect(px,h-bh,bw,bh);if(sty>.72)x.fillRect(px+bw*.2,h-bh-7-R_()*10,bw*.6,20);if(sty>.9)x.fillRect(px+bw*.48,h-bh-30,1.6,32);});
  const on=.16+b2*.42;for(let yy=h-bh+5;yy<h-4;yy+=5)for(let xx=px+2;xx<px+bw-3;xx+=4)if(R_()<on){x.fillStyle='rgba(0,'+g+','+(90+R_()*165|0)+',1)';x.fillRect(xx,yy,2.2,2.4);}
  if(sty>.9&&bh>h*.4){x.fillStyle='rgba(0,'+g+',255,1)';x.fillRect(px+bw*.48-1,h-bh-30,3.4,3.4);}px+=bw+(R_()>.8?R_()*40:1);}}},false);}
const mkStrip=k=>{const t=strip(k);t.wrapS=T3.RepeatWrapping;t.wrapT=T3.ClampToEdgeWrapping;t.minFilter=T3.LinearMipmapLinearFilter;return STR[k]=t;},STR={},stripOf=k=>STR[k]||mkStrip(k);

/* ───────── 재질 ───────── */
let MT={},ALL=[];const WU={uT:SU.uT,uWet:{value:0},uBlur:{value:0},uNight:{value:0},uSnow:{value:0},uTun:{value:0}};
function std(p,o){o=o||{};const m=new T3.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.8,metalness:0},p));m.userData.ei=o.env===undefined?1:o.env;if(o.sh){m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU,o.u||{});o.sh(s);};const k='tr'+(ALL.length);m.customProgramCacheKey=()=>k;}ALL.push(m);return m;}
const WPV=s=>{s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;}');s.fragmentShader='varying vec3 vWP;\n'+s.fragmentShader;};
const TRI='vec3 tri(sampler2D t,vec3 p,vec3 n){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;return texture2D(t,p.zy).rgb*b.x+texture2D(t,p.xz).rgb*b.y+texture2D(t,p.xy).rgb*b.z;}';
function materials(a){
 const rk={tRk:{value:a.rock},tGr:{value:a.grass}};
 MT.terr=std({roughness:.96},{env:.7,u:rk,sh:s=>{WPV(s);s.fragmentShader='uniform sampler2D tRk,tGr;uniform float uSnow,uWet;'+TRI+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);float d=length(vWP-cameraPosition);vec3 g1=texture2D(tGr,vWP.xz*.42).rgb,g2=texture2D(tGr,vWP.zx*.071+.37).rgb,g3=texture2D(tGr,vWP.xz*.013+.1).rgb;float near=exp(-d*.018);
 float gm=mix(1.,.45+1.15*g1.r,near*(1.-uSnow*.8));vec3 c=diffuseColor.rgb*gm*(.70+.60*g2.g)*(.72+.56*g3.b);c*=mix(vec3(1.),mix(vec3(1.18,1.0,.72),vec3(.82,1.04,.80),g3.g),.75*(1.-uSnow));
 vec3 r=tri(tRk,vWP*.11,n);float st=smoothstep(.80,.62,n.y+(r.r-.5)*.25);c=mix(c,mix(vec3(.20,.185,.165),vec3(.17,.18,.21),uSnow)*(.35+1.3*r.r)*(.8+.4*r.g),st);diffuseColor.rgb=c*(1.-.25*uWet);}`);}});
 const bed=(t,n)=>std({map:t,normalMap:n,roughness:.86,vertexColors:true},{env:.8,sh:s=>{WPV(s);s.fragmentShader='uniform float uWet,uBlur,uSnow;\n'+s.fragmentShader.replace('#include <map_fragment>',`float bd=length(vWP-cameraPosition),bk=clamp(uBlur*(1.3-bd*.045),0.,1.);vec4 t0=texture2D(map,vUv);if(bk>.02){vec4 s0=vec4(0.);for(int i=0;i<7;i++)s0+=texture2D(map,vUv+vec2(0.,(float(i)-3.)*.021*bk),1.);t0=mix(t0,s0/7.,smoothstep(.02,.25,bk));}
 diffuseColor*=mapTexelToLinear(t0);float wm=uWet*smoothstep(.35,.0,diffuseColor.r)*.9+uWet*.25;diffuseColor.rgb*=1.-.42*uWet;{float e=abs(vUv.x-.5)*6.6;float sn=uSnow*smoothstep(.95,1.9,e+t0.r*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.92),sn);}`)
  .replace('#include <normal_fragment_maps>','vec3 kN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,kN,clamp(bk*.9+smoothstep(20.,90.,bd)*.7+uWet*.35,0.,1.)));')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.90,.16,wm);');}});
 MT.bedC=bed(a.bed_con,a.bedn_con);MT.bedW=bed(a.bed_wood,a.bedn_wood);
 MT.rail=std({metalness:.92,roughness:.30},{env:1.1});
 MT.pl=std({roughness:.78},{u:rk,sh:s=>{WPV(s);s.fragmentShader='uniform sampler2D tRk;uniform float uWet;'+TRI+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 rr;{vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);rr=mix(tri(tRk,vWP*.33,n),tri(tRk,vWP*1.9,n),.6);diffuseColor.rgb*=.80+.40*rr.g*rr.r*2.;}').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness+.25*(rr.r-.5),.28,uWet*.55);');}});   // 콘크리트·페인트
 MT.met=std({metalness:.55,roughness:.42});MT.body=std({roughness:.34,metalness:.12});MT.cab=std({roughness:.5,metalness:.05},{sh:s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.16;');}});MT.glass=std({roughness:.06,metalness:.25});
 MT.fur=std({roughness:.9},{env:.8});MT.glow=new T3.MeshBasicMaterial({vertexColors:true});MT.glow.toneMapped=false;
 const sway=s=>{s.vertexShader='uniform float uT;attribute float aSw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;\n#endif\ntransformed.x+=sin(uT*1.4+ph+position.y)*.055*aSw;transformed.z+=cos(uT*1.1+ph*1.3)*.045*aSw;}');};
 MT.leaf=std({color:0xc4c8bc,map:a.leaf,alphaTest:.40,side:T3.DoubleSide,roughness:.75},{env:.75,sh:s=>{sway(s);s.fragmentShader='uniform float uSnow;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.9,1.,.45)*.045*directionalLights[0].color*(1.-uSnow);');}});
 MT.leafD=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,map:a.leaf,alphaTest:.4});
 /* 건물: 창문을 계산으로 그린다(불 켜짐은 집집마다 다름) */
 MT.bld=std({roughness:.7},{u:rk,sh:s=>{s.vertexShader='varying vec3 vBP,vBN;varying vec2 vBS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vBP=position*sc;vBN=normal;vBS=vec2(fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071),sc.y);}\n#endif');
  s.fragmentShader='varying vec3 vBP,vBN;varying vec2 vBS;uniform float uNight;uniform sampler2D tRk;float hb(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float gw=0.;
vec3 gl=vec3(0.);
{float sd=vBS.x;
vec2 cs=sd<.35?vec2(3.1,3.3):sd<.7?vec2(1.7,3.5):vec2(4.6,3.0);
if(abs(vBN.y)<.5){vec2 uv=vec2(abs(vBN.x)>.5?vBP.z:vBP.x,vBP.y)/cs;
vec2 id=floor(uv),f=fract(uv);
float fwd=max(fwidth(uv.x),fwidth(uv.y));
vec2 mA=vec2(.08,.42);
vec2 mB=vec2(.92,.92);
if(sd<.35){mA=vec2(.16,.24);
mB=vec2(.84,.84);
}else if(sd<.7){mA=vec2(.06,.16);
mB=vec2(.94,.92);
}

  vec2 fv=vec2(fwd);
vec2 a=smoothstep(mA-fv,mA+fv,f)*(vec2(1.)-smoothstep(mB-fv,mB+fv,f));
gw=a.x*a.y*smoothstep(1.2,.5,fwd);
gw=mix(gw,.5,smoothstep(.5,1.4,fwd));
gw*=step(1.,uv.y);
float h=hb(vec3(id,floor(sd*999.)+vBN.x*3.+vBN.z*7.));
float on=step(1.-.30*uNight-.06,h)*uNight;
vec3 w=mix(vec3(1.,.72,.38),vec3(.85,.92,1.),step(.8,fract(h*57.)));
gl=w*on*gw*(.35+.9*fract(h*31.))*(.7+.3*f.y);

  float stn=texture2D(tRk,vBP.xy*.05+vBP.zy*.05).r;
diffuseColor.rgb*=.72+.5*stn;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.05,.065),gw);
if(uv.y<1.){diffuseColor.rgb*=.5;
gl+=vec3(1.,.8,.55)*uNight*.5*step(.3,fract(uv.x*.5));
}}else diffuseColor.rgb*=.45;
}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.82,.08,gw);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gl*.62;');}});
 MT.cone=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,uniforms:{uK:{value:1}},vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 vU;varying vec3 vN,vV;uniform float uK;void main(){float f=pow(abs(dot(normalize(vN),vV)),2.2);float a=f*pow(vU.y,2.4)*uK;gl_FragColor=vec4(vec3(1.,.95,.82)*a,a);}'});
 a.soft=ctex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);},false);
 MT.halo=c=>{const m=new T3.SpriteMaterial({map:a.soft,color:c,blending:T3.AdditiveBlending,depthWrite:false,transparent:true,fog:false});m.toneMapped=false;return m;};
 /* 등불 빛무리를 한꺼번에 */
 MT.pts=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:{tS:{value:a.soft},uN:WU.uNight,uH:{value:800}},vertexShader:'attribute vec4 aC;uniform float uN,uH;varying vec3 vC;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vC=aC.rgb*(.25+.75*uN);gl_Position=projectionMatrix*p;gl_PointSize=min(aC.a*uH/max(1.,-p.z),260.);}',fragmentShader:'uniform sampler2D tS;varying vec3 vC;void main(){float a=texture2D(tS,gl_PointCoord).a;gl_FragColor=vec4(vC*a,a);}'});
 MT.water=new T3.ShaderMaterial({uniforms:Object.assign({tW:{value:a.wave},uFogD:{value:.0018},uFogC:{value:new C3()}},SU),vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:SKYG+`uniform sampler2D tW;uniform float uFogD;uniform vec3 uFogC;varying vec3 vP;void main(){vec3 v=vP-cameraPosition;float d=length(v);v/=d;vec2 p=vP.xz;vec3 a=texture2D(tW,p*.045+vec2(uT*.012,uT*.008)).xyz-.5,b=texture2D(tW,p.yx*.13-vec2(uT*.02,-uT*.014)).xyz-.5,c=texture2D(tW,p*.011+uT*.003).xyz-.5;float k=mix(1.,.30,smoothstep(20.,400.,d));vec2 s=(a.xy*.55+b.xy*.45*k+c.xy*.5)*.34;
  vec3 n=normalize(vec3(s.x*.55,1.,s.y*.55));vec3 r=reflect(v,n);r.y=abs(r.y);r.y*=mix(.55,1.,smoothstep(0.,.5,r.y));float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);vec3 sk=skyCol(normalize(r),.45);vec3 deep=uWat*(.75+.6*(s.x+s.y))+uWat*.5*max(0.,dot(n,uSun));vec3 o=mix(deep,sk,clamp(f*1.05+.10,0.,1.));
  float g=pow(max(dot(normalize(r),uSun),0.),220.);o+=uGlow*g*1.6;float m=texture2D(tW,p*.6+uT*.04).z;o+=uGlow*pow(max(dot(normalize(r),uSun),0.),24.)*.25*m;
  float fg=1.-exp(-d*d*uFogD*uFogD*.5);gl_FragColor=vec4(mix(o,uFogC,fg),1.);}`});
}
/* 안개는 제곱으로 짙어지게(멀리 자연스럽게 묻힘) */

/* ───────── 작은 모형(숲·역에서 되풀이해 심는 것) ───────── */
const G={};
const CY=gp(new T3.CylinderGeometry(.5,.5,1,20)),SP=gp(new T3.SphereGeometry(.5,20,14)),CYo=gp(new T3.CylinderGeometry(.5,.5,1,20,1,true));
/* 모서리를 깎은 상자 */
const BV=(function(){const s=.5,b=.06,P=[],N=[],I=[],C=[];const V=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])V.push([x,y,z]);
 const face=(pts,n)=>{const o=P.length/3;pts.forEach(p=>{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);C.push(1,1,1);});const a=pts[0],b_=pts[1],c=pts[2],ux=b_[0]-a[0],uy=b_[1]-a[1],uz=b_[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],cr=(uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2];for(let k=2;k<pts.length;k++)cr>0?I.push(o,o+k-1,o+k):I.push(o,o+k,o+k-1);};
 const q=s-b,pt=(ax,sg,u,v)=>{const r=[0,0,0];r[ax]=sg*s;r[(ax+1)%3]=u*q;r[(ax+2)%3]=v*q;return r;};
 for(let a=0;a<3;a++)for(const g of[-1,1]){const n=[0,0,0];n[a]=g;face([pt(a,g,-1,-1),pt(a,g,1,-1),pt(a,g,1,1),pt(a,g,-1,1)],n);}
 for(let a=0;a<3;a++){const u=(a+1)%3,v=(a+2)%3;for(const su of[-1,1])for(const sv of[-1,1]){const mk=(t,f)=>{const r=[0,0,0];r[a]=t*q;r[u]=su*(f?s:q);r[v]=sv*(f?q:s);return r;};const n=[0,0,0];n[u]=su*.707;n[v]=sv*.707;face([mk(-1,1),mk(1,1),mk(1,0),mk(-1,0)],n);}}
 return{p:new Float32Array(P),n:new Float32Array(N),c:new Float32Array(C),i:I};})();
GB.prototype.b=function(x,y,z,sx,sy,sz,c,rx,ry,rz){return this.add(BV,MX(x,y,z,sx,sy,sz,rx,ry,rz),lc(c));};
GB.prototype.cy=function(x,y,z,d,h,c,rx,ry,rz){return this.add(CY,MX(x,y,z,d,h,d,rx,ry,rz),lc(c));};
/* 잎 카드 묶음: 법선은 바깥쪽(둥글게 빛을 받음) */
class LG{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.s=[];this.i=[];}
 card(c,rt,up,nc,cell,col,sw,nn){const o=this.p.length/3,cu=(cell%2)*.5,cv=cell<2?.5:0;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=c[0]+rt[0]*a+up[0]*b,y=c[1]+rt[1]*a+up[1]*b,z=c[2]+rt[2]*a+up[2]*b;this.p.push(x,y,z);let n=nn||[x-nc[0],y-nc[1],z-nc[2]],l=Math.hypot(n[0],n[1],n[2])||1;this.n.push(n[0]/l,n[1]/l,n[2]/l);this.u.push(cu+.004+(a+1)*.246,cv+.004+(b+1)*.246);this.c.push(col[0],col[1],col[2]);this.s.push(sw*(b>0?1:cell===3?0:.7));}this.i.push(o,o+1,o+2,o,o+2,o+3);}
 geo(){const g=new T3.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T3.Float32BufferAttribute(a,k));f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('color',this.c,3);f('aSw',this.s,1);g.setIndex(this.i);return g;}}
const proto=(k,parts)=>{parts.forEach(p=>p[0].userData.keep=1);G[k]=parts;};
function protos(){const h=n=>hs(n*3.7+1.3);
 const branch=(b,x0,y0,z0,x1,y1,z1,r0,r1,c)=>{const a=new V3(x0,y0,z0),d=new V3(x1-x0,y1-y0,z1-z0),l=d.length();_q.setFromUnitVectors(UP,d.normalize());b.add(CY,_m.compose(a.addScaledVector(d,l/2),_q,_s.set((r0+r1),l,(r0+r1))),lc(c));};
 for(let v=0;v<3;v++){const b=new GB(),L=new LG(),H=[5.6,7,4.6][v],cr=[2.1,2.4,1.9][v],cy=H-cr*.55;branch(b,0,-.4,0,.1,H*.45,.05,.20,.15,0x5b4a3a);branch(b,.1,H*.42,.05,0,H*.85,0,.15,.06,0x5b4a3a);for(let k=0;k<5;k++){const a=k*1.26+v,rr=cr*.75;branch(b,.05,H*(.36+k*.05),.03,Math.cos(a)*rr,H*(.58+k*.05),Math.sin(a)*rr,.07,.03,0x5b4a3a);}
  for(let k=0;k<46;k++){const a=k*2.4,t=(k+.5)/46,yy=1-1.75*t,rr=Math.sqrt(Math.max(0,1-yy*yy*.9)),q=.62+.38*h(k+v*50),x=Math.cos(a)*rr*cr*q,z=Math.sin(a)*rr*cr*q,y=cy+yy*cr*.86*q,sz=.80+.45*h(k*2+v),ya=h(k+7)*6.28,ti=(h(k+3)-.5)*1.6,sh=.50+.55*sm((yy+1)/1.8)*(.6+.4*q);
   L.card([x,y,z],[Math.cos(ya)*sz,0,Math.sin(ya)*sz],[-Math.sin(ya)*Math.sin(ti)*sz,Math.cos(ti)*sz,Math.cos(ya)*Math.sin(ti)*sz],[0,cy-cr*.5,0],0,[sh*(.95+.25*h(v+9)),sh,sh*.85],.6);}
  proto('tree'+v,[[b.geo(),'pl'],[L.geo(),'leaf']]);}
 for(let v=0;v<2;v++)for(const sn of[0,1]){const b=new GB(),L=new LG(),H=[8.4,6.2][v];branch(b,0,-.4,0,0,H*.9,0,.16,.05,0x54443a);const rows=8;for(let r=0;r<rows;r++){const t=r/(rows-1),y=H*(.14+.80*t),len=lerp(2.0,.42,Math.pow(t,.85))*(v?.9:1),n=r>6?4:6;for(let k=0;k<n;k++){const a=k/n*6.283+r*1.1+h(r*9+k)*.5,l=len*(.8+.35*h(r*5+k)),dr=-.36+.5*t,cx=Math.cos(a),cz=Math.sin(a),w=l*.52,sh=(.62+.5*t)*(.85+.3*h(k+r*3)),c=sn?[.75+1.9*sh,.9+2.0*sh,1.2+2.3*sh]:[sh*.95,sh*1.05,sh];
    L.card([cx*l*.5,y+dr*l*.5,cz*l*.5],[-cz*w,0,cx*w],[cx*l*.5,dr*l*.5,cz*l*.5],[0,y-.6,0],1,c,.3);if(sn)L.card([cx*l*.46,y+dr*l*.46+.05,cz*l*.46],[-cz*w*.7,0,cx*w*.7],[cx*l*.42,dr*l*.42,cz*l*.42],[0,y-1.6,0],1,[4.2,4.5,4.9],.3);}}
   for(let k=0;k<4;k++){const a=k*.785+v,w=H*.27,q=sn?[1.6,1.8,2.2]:[.72,.80,.74];L.card([0,H*.55,0],[Math.cos(a)*w,0,Math.sin(a)*w],[0,H*.47,0],[0,H*.2,0],1,q,.35);}
   for(let k=0;k<2;k++)L.card([0,H*.95,0],[k?0:.42,0,k?.42:0],[0,.55,0],[0,H*.7,0],1,sn?[3,3.2,3.5]:[1,1.1,1],.3);proto((sn?'spine':'pine')+v,[[b.geo(),'pl'],[L.geo(),'leaf']]);}
 {const b=new GB(),L=new LG();let px=0,py=-.3;for(let k=0;k<8;k++){const nx=px+.05+k*.022,ny=py+.82;branch(b,px,py,0,nx,ny,0,.17-k*.007,.155-k*.007,k%2?0x8a7660:0x76644f);px=nx;py=ny;}for(let k=0;k<13;k++){const a=k*2.4,up=.55-.95*(k/13),c=Math.cos(a),z=Math.sin(a);let ox=px,oy=py,oz=0;for(let j=0;j<1;j++){const l=2.5,w=.62,sh=.75+.4*h(k);L.card([ox+c*l*.5,oy+up*l*.38,oz+z*l*.5],[c*l*.5,up*l*.38-.1,z*l*.5],[-z*w,.1,c*w],[px,py-2,0],2,[sh,sh*1.05,sh*.8],1);}}proto('palm',[[b.geo(),'pl'],[L.geo(),'leaf']]);}
 {const L=new LG();for(let k=0;k<12;k++){const a=k*2.4,r=.5*h(k),s=.42+.2*h(k+3),y=.28+.32*h(k+5),sh=.6+.5*h(k+8);L.card([Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(a)*s,0,Math.sin(a)*s],[0,s*.9,0],[0,-.3,0],0,[sh,sh,sh*.85],.3);}proto('bush',[[L.geo(),'leaf']]);}
 {const L=new LG();for(let k=0;k<3;k++){const a=k*1.05+.2;L.card([Math.cos(a+1.5)*.1,.20,Math.sin(a+1.5)*.1],[Math.cos(a)*.30,0,Math.sin(a)*.30],[0,.21,0],[0,-1,0],3,[1,1,.95],.55,[0,1,0]);}proto('tuft',[[L.geo(),'leaf']]);}
 {const g=new T3.IcosahedronGeometry(.9,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.75+.5*vn(x*1.7+5,y*1.7+z*1.3+5)+.12*Math.round(2*vn(x*3+1,z*3+y));p.setXYZ(i,x*k*1.2,y*k*.72+.2,z*k);}g.computeVertexNormals();const c=new Float32Array(p.count*3).fill(1);g.setAttribute('color',new T3.BufferAttribute(c,3));proto('rock',[[g,'pl']]);}
 {const b=new GB();b.b(0,1.5,0,6,3.4,4.6,0xe9e1d2);b.add(BV,MX(0,.1,0,6.2,.7,4.8),lc(0x85807a));b.add(PO,MX(0,3.95,0,7.2,5.8,2.9,-PI/2),lc(0x6e3f34));b.b(0,1.15,2.32,1.05,2.2,.1,0x54392a);for(const x of[-1.9,1.9]){b.b(x,1.85,2.31,1.25,1.25,.08,0xf4f1ea);b.b(x,1.85,2.34,1.05,1.05,.08,0x24303a);}b.b(1.7,4.9,-.7,.65,1.5,.65,0x8a5a4a);for(const z of[-1,1])b.b(3.02,1.85,z,.08,1.1,.9,0x24303a);for(const z of[-1,1])b.b(-3.02,1.85,z,.08,1.1,.9,0x24303a);const e=new GB();for(const x of[-1.9,1.9])e.add(PB,MX(x,1.85,2.39,.95,.95,.02),[1,.66,.3]);proto('house',[[b.geo(),'pl'],[e.geo(),'win']]);}
 {const b=new GB();b.b(0,.5,0,1,1,1,0xffffff);const bx=new T3.BoxGeometry(1,1,1);bx.translate(0,.5,0);const q=new GB();q.add(gp(bx),new M4(),W1);proto('bldg',[[q.geo(),'bld']]);const q2=new GB();q2.add(gp(bx),MX(0,0,0,1,.72,1),W1);q2.add(gp(bx),MX(0,.72,0,.72,.28,.72),W1);proto('bldg2',[[q2.geo(),'bld']]);}
 {const b=new GB(),e=new GB();b.cy(0,2.9,0,.14,5.9,0x50555c);b.b(-.75,5.85,0,1.6,.10,.14,0x50555c);e.add(PB,MX(-1.2,5.78,0,.62,.05,.16),[2.4,2.0,1.4]);proto('lamp',[[b.geo(),'met'],[e.geo(),'glow']]);}
 {const b=new GB();b.add(SP,MX(0,.55,0,1.35),W1);b.add(SP,MX(0,1.45,0,1),W1);b.add(SP,MX(0,2.15,0,.74),W1);b.add(gp(new T3.ConeGeometry(.5,1,10)),MX(0,2.15,.48,.13,.5,.13,PI/2),lc(0xe0701c));for(const s of[-1,1])b.add(SP,MX(s*.14,2.27,.33,.085),lc(0x15151a));for(let k=0;k<3;k++)b.add(SP,MX(0,1.2+k*.22,.49-.02*k,.09),lc(0x15151a));b.cy(0,2.56,0,.85,.06,0x22222a);b.cy(0,2.75,0,.56,.38,0x22222a);b.cy(0,1.86,0,.80,.15,0xb0302a);b.b(.3,1.55,.42,.16,.62,.07,0xb0302a);for(const s of[-1,1])branch(b,s*.45,1.5,0,s*1.05,1.95,.1,.025,.015,0x4a3626);proto('snowman',[[b.geo(),'pl']]);}
 {const b=new GB();b.b(0,.4,0,2.1,.8,6,0xf2f2ee);b.b(0,.72,.2,2.2,.12,6.2,0x274a78);b.b(0,1.25,-.6,1.5,.9,2.2,0xf4f4f0);b.b(0,1.4,-.6,1.54,.42,1.9,0x1d2a36);b.cy(0,3.6,.6,.10,5.4,0xbfc4c8);const s=new T3.BufferGeometry();s.setAttribute('position',new T3.Float32BufferAttribute([0,1.5,.5,0,6.1,.6,0,1.5,-2.3, 0,1.4,.8,0,5.6,.7,0,1.2,3],3));s.setAttribute('normal',new T3.Float32BufferAttribute([1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0],3));s.setIndex([0,1,2,0,2,1,3,4,5,3,5,4]);b.add(gp(s),new M4(),W1);proto('boat',[[b.geo(),'pl']]);}
 {const b=new GB(),e=new GB();for(let k=0;k<6;k++)b.add(CY,MX(0,1.4+k*2.8,0,4-k*.34,2.8,4-k*.34),lc(k%2?0xb8332c:0xf1efe8));b.cy(0,17.2,0,3.2,.3,0x33363c);b.cy(0,18.3,0,1.9,1.9,0x9fb4bd);b.add(gp(new T3.ConeGeometry(.5,1,20)),MX(0,19.9,0,2.8,1.4,2.8),lc(0xb8332c));e.add(SP,MX(0,18.3,0,1.1),[2.5,2.2,1.4]);proto('light',[[b.geo(),'pl'],[e.geo(),'glow']]);}
 /* 자동차 */
 {const b=new GB(),w=new GB(),e=new GB();const pr=[[-2.1,.42],[-2.12,.78],[-1.95,.95],[-1.25,1.0],[-.72,1.44],[.55,1.47],[1.25,1.02],[2.0,.86],[2.14,.62],[2.1,.36]];const sh=(hw,c,gbx,P,ins)=>{for(let k=0;k<P.length-1;k++){const a=P[k],d=P[k+1],ia=a[1]>1.1?ins:0,ib=d[1]>1.1?ins:0;gbx.quad(new V3(-hw+ia,a[1],a[0]),new V3(-hw+ib,d[1],d[0]),new V3(hw-ib,d[1],d[0]),new V3(hw-ia,a[1],a[0]),c);}const ctr=.7;for(const s of[-1,1])for(let k=0;k<P.length-1;k++){const a=P[k],d=P[k+1],ia=a[1]>1.1?ins:0,ib=d[1]>1.1?ins:0,p0=new V3(s*hw,ctr,0),p1=new V3(s*(hw-ia),a[1],a[0]),p2=new V3(s*(hw-ib),d[1],d[0]);s>0?gbx.tri(p0,p1,p2,c):gbx.tri(p0,p2,p1,c);}};sh(.90,W1,b,pr,.16);
  const g=[.02,.03,.04];for(const s of[-1,1])w.quad(new V3(s*.815,1.02,-1.05),new V3(s*.75,1.40,-.66),new V3(s*.75,1.42,.5),new V3(s*.815,1.04,1.1),g);w.quad(new V3(-.72,1.06,1.22),new V3(-.68,1.44,.62),new V3(.68,1.44,.62),new V3(.72,1.06,1.22),g);w.quad(new V3(.72,1.04,-1.25),new V3(.66,1.42,-.78),new V3(-.66,1.42,-.78),new V3(-.72,1.04,-1.25),g);
  for(const s of[-1,1])for(const z of[-1.32,1.34]){w.cy(s*.80,.34,z,.68,.24,0x121214,0,0,PI/2);w.cy(s*.86,.34,z,.42,.16,0x9a9ea4,0,0,PI/2);}for(const s of[-1,1]){e.add(SP,MX(s*.62,.72,2.08,.34,.16,.1),[2.2,2.1,1.8]);e.add(SP,MX(s*.66,.78,-2.08,.3,.14,.1),[1.6,.08,.05]);}proto('car',[[b.geo(),'body'],[w.geo(),'glass1'],[e.geo(),'glow']]);}
 {const b=new GB();b.add(gp(new T3.ConeGeometry(.5,1,16)),MX(0,.42,0,.46,.84,.46),lc(0xe0541a));b.cy(0,.46,0,.30,.12,0xf4f4f0);b.b(0,.03,0,.56,.06,.56,0x2a2a2c);proto('cone',[[b.geo(),'pl']]);}
 {const b=new GB();b.b(0,.45,0,1.6,.06,.46,0x7a5a3c);b.b(0,.80,-.24,1.6,.34,.05,0x7a5a3c);for(const s of[-1,1]){b.b(s*.66,.22,0,.06,.44,.42,0x33363c);}proto('bench',[[b.geo(),'pl']]);}
 {const b=new GB(),e=new GB();b.b(0,.95,0,1.0,1.9,.75,0x274f9c);e.add(PB,MX(-.1,1.25,.385,.70,.95,.02),[.75,.9,1.05]);for(let r=0;r<3;r++)for(let k=0;k<5;k++)e.add(CY,MX(-.37+k*.135,1.0+r*.28,.40,.075,.17,.03),lc([0xe04030,0xf0c030,0x30a060,0x3070d0,0xf08030][(k+r)%5]));proto('vend',[[b.geo(),'body'],[e.geo(),'glow']]);}
}
const mtOf=k=>k==='glass1'?MT.glass:k==='win'?MT.glow:MT[k];
/* 조각마다 모아서 한꺼번에 심기(GPU 인스턴싱) */
class INS{constructor(){this.m={};}
 add(k,s,u,y,ry,sx,sy,sz,t){(this.m[k]||(this.m[k]=[])).push(WM(s,u,y,ry,sx,sy,sz).clone(),t||W1);}
 flush(par,shadow){for(const k in this.m){const L=this.m[k],n=L.length/2;for(const[g0,mk]of G[k]){if(mk==='win'&&!WU.uNight.value&&WD.LN.id!=='city')continue;const g=new T3.BufferGeometry();g.index=g0.index;for(const a in g0.attributes)g.attributes[a]=g0.attributes[a];const im=new T3.InstancedMesh(g,mtOf(mk),n),bb=new T3.Box3();if(!g0.boundingSphere)g0.computeBoundingSphere();const c=new V3();let rm=0;
   for(let i=0;i<n;i++){im.setMatrixAt(i,L[i*2]);const t=L[i*2+1];im.setColorAt(i,_cc.setRGB(t[0],t[1],t[2]));c.copy(g0.boundingSphere.center).applyMatrix4(L[i*2]);bb.expandByPoint(c);rm=Math.max(rm,g0.boundingSphere.radius*L[i*2].getMaxScaleOnAxis());}
   g.boundingSphere=new T3.Sphere();bb.getBoundingSphere(g.boundingSphere);g.boundingSphere.radius+=rm;g.userData.inst=1;if(mk==='leaf')im.customDepthMaterial=MT.leafD;im.castShadow=shadow!==false&&k!=='tuft'&&mk!=='glow'&&mk!=='win';im.receiveShadow=mk!=='glow'&&mk!=='win';if(k==='tuft')im.userData.near=1;par.add(im);}}}}
const _cc=new C3();
/* ───────── 선로·터널·다리·역 ───────── */
const dbl=()=>WD.LN.id==='city',UL=-4.3;   // 강변선은 선로가 두 줄
const UC2=[-230,-160,-110,-78,-54,-38,-26,-18,-13,-10,-7.8,-4.6,0,4.6,7.8,10,13,18,26,38,54,78,110,160,230];
hT=(function(){return function(s,u){const W=WD,y=YA(s),au=Math.abs(u),m=mixAt(s),amp=lerp(W.A.amp,W.B.amp,m),mt=lerp(W.A.mtn,W.B.mtn,m),fl=dbl()&&u<0?4.3:0;
 let k=sm((au-9-fl)/50);const fm=flatMask(s);if(fm>0)k*=1-fm*(1-sm((au-34)/40));
 let h=y-.7+k*((vn(s*.012+3,u*.02+7)-.35)*amp*1.6+vn(s*.05,u*.07+4)*amp*.3)+sm((au-70)/150)*mt*(.3+vn(s*.006+9,u*.004+(u>0?5:0)));
 const sea=lerp(W.A.sea,W.B.sea,m);if(sea>0&&u<-14)h=lerp(h,W.waterY-3,sea*sm((-u-14-fl)/(dbl()?16:45)));
 const T=W.L.tun;for(let i=0;i<T.length;i++){const t=T[i];if(s>t.x0-45&&s<t.x1+45){const ins=s>=t.x0&&s<=t.x1,ap=ins?1:sm(1-(s<t.x0?t.x0-s:s-t.x1)/45);
  if(t.kind==='m'){const hh=(14+9*vn(s*.02+1,u*.03+2))*(1-sm((au-30)/80));h=Math.max(h,y+hh*(ins?1:ap*sm((au-5.5)/9)));}
  else{const hh=8.6*(1-sm((au-(u<0?20:50))/(u<0?14:30)));h=Math.max(h,y-.7+hh*(ins?1:ap*sm((au-(u>0?11.5:9.6))/5)));}}}
 const b=brMask(s);if(b>0)h=lerp(h,W.waterY-2.5,b);return h;};})();
function terrain(s0,s1){const sp=5,rows=Math.round((s1-s0)/sp)+1,nc=UC2.length,pos=new Float32Array(rows*nc*3),col=new Float32Array(rows*nc*3),idx=[],c=[0,0,0],L=WD.L;
 for(let r=0;r<rows;r++){const s=s0+r*sp,y=YA(s);for(let j=0;j<nc;j++){const u=UC2[j],h=hT(s,u),k=(r*nc+j)*3;P(s,u,0,_p);pos[k]=_p.x;pos[k+1]=h;pos[k+2]=_p.z;tcol(s,u,h,y,c);col[k]=lin(c[0]);col[k+1]=lin(c[1]);col[k+2]=lin(c[2]);}}
 for(let r=0;r<rows-1;r++){const sa=s0+r*sp,sb=sa+sp;let gap=0;for(const t of L.tun)if(sb>=t.x0-1&&sa<=t.x1+1)gap=t.kind==='m'?1:2;
  for(let j=0;j<nc-1;j++){const a0=UC2[j],b0=UC2[j+1];if(gap===1&&a0>=-4.7&&b0<=4.7)continue;if(gap===2&&a0>=-10.1&&b0<=13.1)continue;const a=r*nc+j,b=a+1,d=a+nc,e=d+1;idx.push(a,b,e,a,e,d);}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(pos,3));g.setAttribute('color',new T3.BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new T3.Mesh(g,MT.terr);m.receiveShadow=true;return m;}
/* 선로를 따라 이어지는 면(무늬 좌표 포함) */
function ribbon(s0,s1,step,prof,du,vf,colf){const n=Math.round((s1-s0)/step),m=prof.length,p=new Float32Array((n+1)*m*3),uv=new Float32Array((n+1)*m*2),c=new Float32Array((n+1)*m*3),ix=[];
 for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;for(let j=0;j<m;j++){const k=i*m+j;P(s,prof[j][0]+du,prof[j][1],_p);p[k*3]=_p.x;p[k*3+1]=_p.y;p[k*3+2]=_p.z;uv[k*2]=prof[j][2]===undefined?(prof[j][0]/6.6+.5):prof[j][2];uv[k*2+1]=s/vf;const q=colf?colf(s,j):W1;c[k*3]=q[0];c[k*3+1]=q[1];c[k*3+2]=q[2];if(i<n&&j<m-1)ix.push(k,k+1,k+m+1,k,k+m+1,k+m);}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('uv',new T3.BufferAttribute(uv,2));g.setAttribute('color',new T3.BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g;}
const BEDP=[[-3.3,-.78],[-2.0,.02],[2.0,.02],[3.3,-.78]],RL=x=>[[x-.075,.04],[x-.02,.06],[x-.02,.16],[x-.036,.175],[x-.036,.20],[x+.036,.20],[x+.036,.175],[x+.02,.16],[x+.02,.06],[x+.075,.04]];
const TM=[[4.4,-.3]];for(let k=0;k<=16;k++)TM.push([4.4*Math.cos(k/16*PI),2.5+3.7*Math.sin(k/16*PI)]);TM.push([-4.4,-.3]);
const onB=s=>{for(const b of WD.L.br)if(s>b.x0&&s<b.x1)return b;return null;};
function tunLight(s,t,st){const k=Math.abs(((s/8)%1+1)%1-.5)*2;return (st?.95:.28)+(st?.15:.62)*Math.pow(k,3);}
function trk(Gp,gb,gm,gl,pt,s0,s1){const W=WD,LN=W.LN,us=dbl()?[0,UL]:[0],wood=LN.train==='steam',shade=s=>{const t=tunAt(s);if(!t)return W1;const k=tunLight(s,t,W.L.st.some(q=>q.under&&Math.abs(s-q.x+6)<56))*.9;return[k,k*.95,k*.86];};
 for(const u of us){const bd=new T3.Mesh(ribbon(s0,s1,3,BEDP,u,4.8,shade),wood?MT.bedW:MT.bedC);bd.receiveShadow=true;Gp.add(bd);
  for(const x of[-.75,.75]){const r=new T3.Mesh(ribbon(s0,s1,6,RL(x),u,1,(s,j)=>j>=3&&j<=6?[.62,.63,.66]:[.16,.09,.06]),MT.rail);r.receiveShadow=true;Gp.add(r);}}
 const uL=dbl()?UL-3.3:-3.3,wl=dbl()?-8.7:-4.5;
 for(let s=s0;s<s1-.01;s+=4){const e=Math.min(s+4,s1),br=onB(s+2),t=tunAt(s+2);
  if(br){ribSeg(gb,s,e,[[uL-.9,-1.5],[uL-.9,.55],[uL-.62,.55],[uL-.62,-.05],[3.92,-.05],[3.92,.55],[4.2,.55],[4.2,-1.5]],lc(LN.train==='steam'?0x6a6560:0xa7a8a6));ribSeg(gb,s,e,[[4.2,-1.5],[uL-.9,-1.5]],lc(0x55565a));}
  if(t){const st=W.L.st.some(q=>q.under&&Math.abs(s-q.x+6)<52),f=tunLight(s+2,t,st),kk=Math.round(s/4)&1,w=(c,k)=>lc(c).map(v=>v*f*(k||1));
   ribSeg(gb,s,e,t.kind==='m'?[[-4.5,-.8],[4.5,-.8]]:[[wl,-.8],[11.3,-.8]],w(0x4a4844));
   if(t.kind==='m'){ribSeg(gb,s,e,TM,TM.slice(1).map((q,j)=>w(kk?0x9a958a:0x928d82,j>6&&j<11?.7:1)));}
   else{const wc=st?w(0xdedfdc):w(kk?0x9b9a96:0x918f8b);ribSeg(gb,s,e,[[11.2,-.3],[11.2,6.6],[wl,6.6],[wl,-.3]],[wc,w(st?0xc9cccd:0x6a6a6c),wc]);if(st){ribSeg(gb,s,e,[[11.12,2.2],[11.12,2.75]],w(LN.roof,1.1));ribSeg(gb,s,e,[[wl+.08,2.75],[wl+.08,2.2]],w(LN.roof,1.1));}
    if(!st)for(const u of[-2.15,4.7])box(gb,s+2,u,2.9,.34,7.4,.34,w(0x8d8b86));}
   if(!st&&Math.round(s/4)%2===0){const ul=(t.kind==='m'?-4.25:wl+.1),ur=t.kind==='m'?4.25:11.1;for(const u of[ul,ur])box(gl,s+2,u,3.1,.1,.14,1.5,[2.6,2.1,1.35]);}
   for(const hh of[1.2,1.45,1.7])ribSeg(gb,s,e,[[wl+.10,hh+.06],[wl+.10,hh]],w(0x2a2a2c));
   if(st&&Math.round(s/4)%1===0)for(const u of[5.5,8.2])box(gl,s+2,u,4.72,.16,.06,3.0,[2.3,2.35,2.4]);}
  /* 전차선 */
  if(LN.train!=='steam')for(const u of us){const wb=[.05,.05,.055];ribSeg(gm,s,e,[[u-.012,5.46],[u+.012,5.46]],wb);ribSeg(gm,s,e,[[u+.012,5.46],[u-.012,5.46]],wb);if(!t){const sg=q=>{const k=((q/48)%1+1)%1;return 6.55-.62*4*k*(1-k);};P(s,u,sg(s),_b1);P(e,u,sg(e),_b2);beam(gm,_b1.clone(),_b2.clone(),.028,wb);P(s+2,u,5.46,_b1);P(s+2,u,sg(s+2),_b2);beam(gm,_b1.clone(),_b2.clone(),.014,wb);}}}
 /* 터널 위 흙 */
 W.L.tun.forEach(t=>{const a=Math.max(s0,t.x0+.4),b=Math.min(s1,t.x1-.4);if(b<=a)return;const ur=t.kind==='m'?4.8:13.1,ul=t.kind==='m'?-4.8:-10.1,gg=new GB(),c=[0,0,0];for(let s=a;s<b-.01;s+=5){const e=Math.min(s+5,b);P(s,ul,0,_a);_a.y=hT(s,ul);P(s,ur,0,_b);_b.y=hT(s,ur);P(e,ur,0,_c);_c.y=hT(e,ur);P(e,ul,0,_d);_d.y=hT(e,ul);gg.quad(_a,_b,_c,_d,tcol(s,0,_a.y,YA(s),c).map(lin));}Gp.add(gg.mesh(MT.terr));});
 /* 전봇대·전차선 기둥 */
 const stp=LN.train==='steam'?36:48;for(let s=Math.ceil(s0/stp)*stp;s<s1;s+=stp){if(tunAt(s))continue;const atS=W.L.st.some(q=>s-q.x>-64&&s-q.x<46);
  if(LN.train==='steam'){if(!atS&&brMask(s)<.03){cyl(gb,s,-6.6,2.6,.11,7,lc(0x5d4a3a));box(gb,s,-6.6,5.6,1.9,.13,.13,lc(0x5d4a3a));for(const x of[-.8,-.3,.3,.8])box(gb,s,-6.6+x,5.75,.08,.16,.08,lc(0xd8d8d0));}}
  else{const pc=lc(0x8b9096),pu=dbl()?UL-3.0:-3.1;box(gm,s,pu,3.0,.24,7.4,.26,pc);if(dbl()){if(!atS){box(gm,s,3.3,3.0,.24,7.4,.26,pc);}box(gm,s,(pu+(atS?1.2:3.3))/2,6.72,(atS?1.2:3.3)-pu,.26,.2,pc);}for(const u of us){if(!dbl()){P(s,pu,6.5,_b1);P(s,u+.2,6.62,_b2);beam(gm,_b1.clone(),_b2.clone(),.07,pc);P(s,pu,5.3,_b1);P(s,u+.1,6.5,_b2);beam(gm,_b1.clone(),_b2.clone(),.06,pc);}box(gm,s,u+.25,5.62,.9,.045,.045,pc);box(gm,s,u+.3,6.1,.05,1.0,.05,lc(0x6a3a2a));}}}
}
function portal3(gb,gl,pt,t,s,dir){const W=WD,ci=dbl(),st=lc(t.kind==='m'?0x8d8778:0xa3a4a2),st2=lc(t.kind==='m'?0xa8a192:0xbdbebb),th=1.4,sc=s-dir*th/2;
 if(t.kind==='m'){box(gb,sc,-14.5,7.2,20,16.6,th,st);box(gb,sc,14.5,7.2,20,16.6,th,st);box(gb,sc,0,11,9,9,th,st);box(gb,sc,0,15.9,49.6,.8,th+.6,st2);
  for(let k=0;k<TM.length-1;k++){const a=TM[k],b=TM[k+1],um=(a[0]+b[0])/2,hm=Math.min(a[1],b[1]);if(Math.abs(a[0]-b[0])>.01)for(const q of[0,1]){const z=s-dir*th*q,F=(u,h)=>P(z,u,h,new V3());if((q===0)===(dir>0))gb.quad(F(a[0],a[1]),F(a[0],6.7),F(b[0],6.7),F(b[0],b[1]),st);else gb.quad(F(b[0],b[1]),F(b[0],6.7),F(a[0],6.7),F(a[0],a[1]),st);}P(s-dir*(th+.15),a[0],a[1],_b1);P(s-dir*(th+.15),b[0],b[1],_b2);beam(gb,_b1.clone(),_b2.clone(),.6,st2);}
  for(let r=0;r<9;r++)for(const sd of[-1,1])box(gb,s-dir*(th+.02),sd*(5.2+((r&1)?.35:0)),.3+r*1.15,1.3,.9,.12,st2);}
 else{box(gb,sc,-17.7,4.4,18,10.8,th,st);box(gb,sc,20.2,4.4,18,10.8,th,st);box(gb,sc,1.2,8.2,20,3.2,th,st);box(gb,sc,1.2,9.9,56,.7,th+.6,st2);box(gb,s-dir*(th+.1),1.2,6.95,20,.34,.3,lc(W.LN.roof));for(let u=-7;u<=10;u+=3.4){box(gl,s-dir*(th+.2),u,7.5,1.2,.1,.1,[2.4,2,1.4]);}}}
function bridge3(gb,gm,gl,pt,b,s0,s1){const W=WD,ci=dbl(),col=lc(W.LN.train==='bullet'?0xe9edf0:ci?0x4b6f8c:0x8c3a2c),u0=ci?UL-3.95:-4.0,u1=4.0,len=b.x1-b.x0,n=Math.max(4,Math.round(len/8)),ds=len/n,H=ci?10:8.2,ha=t=>1.0+H*Math.sin(PI*cl(t,0,1)),pa=new V3(),pb=new V3();
 for(let i=0;i<=n;i++){const s=b.x0+i*ds;if(s<s0||s>=s1)continue;const h=ha(i/n);for(const u of[u0,u1]){P(s,u,-.6,pa);P(s,u,h,pb);beam(gm,pa,pb,.24,col);if(i<n){const h2=ha((i+1)/n);for(let q=0;q<3;q++){P(s+ds*q/3,u,ha((i+q/3)/n),pa);P(s+ds*(q+1)/3,u,ha((i+(q+1)/3)/n),pb);beam(gm,pa,pb,.48,col);}if(i%2===0){P(s,u,0,pa);P(s+ds,u,h2,pb);}else{P(s,u,h,pa);P(s+ds,u,0,pb);}beam(gm,pa,pb,.15,col);}
   box(gl,s,u+(u<0?.3:-.3),1.1,.12,.12,.3,[2.5,1.9,1.1]);if(ci){P(s,u,h+.35,pa);pt.push(pa.x,pa.y,pa.z,1,.72,.40,2.6);box(gl,s,u,h+.3,.14,.14,.3,[2.6,2,1.2]);}}
  if(h>7.6){P(s,u0,h,pa);P(s,u1,h,pb);beam(gm,pa,pb,.26,col);if(i<n&&ha((i+1)/n)>7.6){P(s+ds,u1,ha((i+1)/n),pb);beam(gm,pa,pb,.12,col);}}
  if(i%3===0){const mu=(u0+u1)/2;box(gb,s,mu,-1.9,u1-u0+1.4,1.0,2.6,lc(0xa3a29d));P(s,mu,0,pa);const d=YA(s)-W.waterY+4;box(gb,s,mu,-2-d/2,ci?6.5:3.4,d,1.9,lc(0x95948f));}}}
function sign(t,w,h,o){o=o||{};const k=96,x0=ctex(Math.round(w*k),Math.round(h*k),(x,W_,H)=>{x.fillStyle=o.bg||'#f7f7f4';x.fillRect(0,0,W_,H);if(o.bar){x.fillStyle=o.bar;x.fillRect(0,H*.80,W_,H*.20);x.fillStyle='#fff';x.beginPath();x.arc(W_/2,H*.9,H*.075,0,7);x.fill();}x.fillStyle=o.fg||'#1b1d22';x.textAlign='center';x.textBaseline='middle';[].concat(t).forEach((q,i,a)=>{const fs=(o.bar?.50:.66)*H/a.length;x.font='700 '+fs+'px "IBM Plex Sans KR","Apple SD Gothic Neo",sans-serif';x.fillText(q,W_/2,(o.bar?H*.42:H*(i+.5)/a.length)+fs*.04,W_*.9);});});
 const m=new T3.MeshBasicMaterial({map:x0});m.toneMapped=false;m.userData.own=1;const q=new T3.Mesh(GPLANE,m);q.scale.set(w,h,1);return q;}
function station3(Gp,gb,gm,gl,ins,pt,st,idx){const W=WD,LN=W.LN,x=st.x,a=x-62,b=x+44,last=idx===W.L.st.length-1,rc=lc(LN.roof),un=st.under,pr=un?11.1:10.2,f=un?.95:1,w=c=>lc(c).map(v=>v*f),wd=LN.train==='steam';
 for(let s=a;s<b-.01;s+=2){const e=Math.min(s+2,b),near=Math.abs((s+e)/2-x-12)<2.1,k=(Math.round(s/2)&1)?1:.93;ribSeg(gb,s,e,[[1.78,-.7],[1.78,.80],[1.66,.82],[1.66,.95],[2.02,.95]],[w(0x6e6d6a),w(0x6e6d6a),w(0xd8d8d4),near?w(0xc0392b):w(0xe9e9e4)]);ribSeg(gb,s,e,[[2.02,.95],[2.42,.95]],w(0xe0b020));ribSeg(gb,s,e,[[2.42,.95],[4.6,.95],[6.8,.95],[9,.95],[pr,.95],[pr,-.7]],[1,.95,1.02,.96,.7].map(q=>w(wd?0xb5a58c:0xb9b9b4).map(v=>v*k*q)));
  if(!un&&((s/2)|0)%2===0)for(let q=0;q<1;q++)box(gb,s+1,2.22,.956,.30,.02,1.7,w(0xc99a14));}
 const cs=LN.id==='bullet'?10:9;
 if(!un){for(let s=x-44;s<x+40;s+=cs){const c1=wd?lc(0x5e4331):lc(0x8f959b);box(gm,s,6.2,2.7,.28,3.6,.28,c1);box(gm,s,6.2,4.52,7.4,.2,.2,c1);if(wd)for(const q of[-1,1]){P(s,6.2,3.5,_b1);P(s,6.2+q*1.5,4.45,_b2);beam(gm,_b1.clone(),_b2.clone(),.12,c1);}
   for(const u of[4,8.2]){box(gl,s+cs/2,u,4.40,.16,.07,2.6,wd?[2.2,1.6,.9]:[2.0,2.1,2.2]);P(s+cs/2,u,4.3,_p);pt.push(_p.x,_p.y,_p.z,wd?1:.85,wd?.7:.9,wd?.4:1,2.2);}}
  for(let s=x-47;s<x+41-.01;s+=4){const e=Math.min(s+4,x+41);ribSeg(gb,s,e,wd?[[2.1,4.4],[6.2,5.7],[10.3,4.4]]:[[2.1,4.86],[6.2,4.70],[10.3,4.86]],wd?lc(0x6b3a30):lc(0xd5d9dc));ribSeg(gb,s,e,wd?[[10.3,4.3],[6.2,5.6],[2.1,4.3]]:[[10.3,4.72],[6.2,4.56],[2.1,4.72]],wd?lc(0xc2a684):lc(0xe6e6e2));ribSeg(gb,s,e,wd?[[2.1,4.3],[2.1,4.4]]:[[2.08,4.60],[2.08,4.88]],rc);}
  const bs=x+12;box(gb,bs,15.4,2.6,9,6.4,22,wd?lc(0xd9c8a8):lc(0xe8e8e4));box(gb,bs,15.4,.1,9.3,1.6,22.3,lc(0x7d776e));if(wd)gb.add(PO,WM(bs,15.4,6.95,0,1,1,1).multiply(_m2.makeRotationX(-PI/2)).multiply(_m2.makeScale(11.4,23.4,4)),lc(0x6b3a30));else box(gb,bs,15.4,6,10,.5,23,rc);
  for(let o=-8;o<=8;o+=4){box(gm,bs+o,10.86,2.5,.1,2.0,1.9,lc(0x3a2f28));box(gl,bs+o,10.82,2.5,.06,1.8,1.7,[1.3,.95,.55]);box(gm,bs+o,10.78,2.5,.05,1.8,.08,lc(0x3a2f28));}
  for(let s=x-58;s<x+42;s+=6.5)if(!wd||s<x)ins.add('bush',s,pr-.5,.85,s,.9,.8,.9,[.9,1,.9]);}
 else{for(let s=a+6;s<b;s+=9){cyl(gb,s,6.6,2.9,.32,4,w(0xd6d7d5));cyl(gb,s,6.6,1.5,.335,.5,rc);}ribSeg(gb,a,b,[[11.1,4.85],[2.2,4.85]],w(0xcfd2d3));}
 for(let s=x-38;s<x+36;s+=18){ins.add('bench',s,8.6,.95,-PI/2,1,1,1);ins.add('bench',s+4,5.3,.95,PI/2,1,1,1);}ins.add('vend',x-8,9.7,.95,-PI/2,1,1,1);ins.add('vend',x-9.1,9.7,.95,-PI/2,1,1,1);
 if(!un&&!dbl()){for(let s=a;s<b;s+=2.2)box(gm,s,-4.4,.35,.07,1.2,.07,lc(0x6d7277));for(const h of[.35,.9])ribSeg(gm,a,b-.1,[[-4.4,h],[-4.4,h+.06]],lc(0x6d7277));}
 if(last){const us=dbl()?[0,UL]:[0];for(const u of us){box(gm,x+62,u,1.1,2.9,.5,.5,lc(0xb8332c));for(const q of[-1,1]){box(gm,x+62.6,u+q*1.1,.5,.3,1.6,.3,lc(0x3a3d42));box(gm,x+61.5,u+q*.85,1.1,.44,.44,.7,lc(0x2a2c30));}}}}
function cross3(Gp,gb,gm,gl,ins,c){const x=c.x,pa=new V3(),pb=new V3(),pc=new V3(),pd=new V3(),uL=dbl()?UL-3.4:-3.4,rd=lc(0x45464a);
 const q=(a,b,h,col,w)=>{P(x-w,a,h,pa);P(x-w,b,h,pb);P(x+w,b,h,pc);P(x+w,a,h,pd);gb.quad(pa,pb,pc,pd,col);};q(3.3,64,-.52,rd,3.8);if(!dbl())q(-64,uL,-.52,rd,3.8);else q(-16,uL,-.52,rd,3.8);q(uL,3.4,.21,lc(0x55504a),3.8);
 for(let u=8;u<60;u+=5)q(u,u+2.4,-.50,lc(0xd8d8d0),.07);
 for(const sd of[-1,1]){const u=sd>0?5.0:uL-1.7,sg=x-sd*4.6;cyl(gm,sg,u,1.5,.08,4.4,lc(0xc9ccd0));box(gm,sg,u,.45,.6,1.1,.7,lc(0xd8a520));for(let k=0;k<9;k++)box(gm,sg+sd*(.8+k*.85),u,.95,.09,.13,.85,k%2?[.86,.86,.84]:lc(0xc22a22));for(const r of[PI/4,-PI/4])gm.add(BV,WM(sg,u,3.3,r,1.6,.2,.06),[.86,.86,.84]);
  if(sd<0&&dbl())continue;const cols=[0xb02a24,0xe6e6e2,0x2a4f8a,0x3a3d42,0x9fa6ac];for(let k=0;k<3;k++)ins.add('car',x+(sd>0?-1.9:1.9),sd*(10+k*6.5),-.5,sd>0?-PI/2:PI/2,1.05,1.05,1.05,lc(cols[(Math.round(x)+k+(sd>0?2:0))%5]));}}
function decor(Gp,gb,gm,gl,ins,pt,s0,s1){const W=WD,L=W.L,LN=W.LN,ci=dbl();
 const okAt=(s,u)=>{if(brMask(s)>.03)return false;for(const q of L.st){const d=s-q.x;if(d>-68&&d<52&&u>-10&&u<28)return false;}for(const q of L.crs)if(Math.abs(s-q.x)<8&&Math.abs(u)<66)return false;return true;};
 for(let s=Math.ceil(s0/5)*5;s<s1;s+=5){const m=mixAt(s),tn=tunAt(s);
  for(let sd=-1;sd<=1;sd+=2)for(let k=0;k<4;k++){const sdn=s*13.7+sd*3.1+k*7.9,r=hs(sdn),r2=hs(sdn+.37),r3=hs(sdn+.71),T=(m>0&&r3<m)?W.B:W.A,ss=s+(r2-.5)*5;let u=sd*((ci&&sd<0?16:12.5)+Math.pow(r,1.45)*175);if(tn&&Math.abs(u)<15)continue;if(!okAt(ss,u))continue;const h=hT(ss,u);
   if(h<W.waterY+.5){if((T===TH.coast||ci)&&u<-60&&u>-190&&r2<.03)ins.add('boat',ss,u,W.waterY-YA(ss)-.1,r3*6,1.3,1.3,1.3,W1);continue;}
   const gy=h-YA(ss),sc=.85+r2*.75,au=Math.abs(u),ti=[.78+r3*.45,.86+r2*.3,.75+r3*.3],ry=r2*6.28;
   if(T===TH.forest){const nz=vn(ss*.011+2,u*.02+9);if(r3<(nz>.5?.78:.18))ins.add('pine'+(r2>.5?1:0),ss,u,gy,ry,sc*1.25,sc*1.3,sc*1.25,ti);else if(r3<.84)ins.add('tree'+(r2*3|0),ss,u,gy,ry,sc*1.1,sc*1.1,sc*1.1,ti);else if(r3<.93)ins.add('bush',ss,u,gy,ry,sc*1.4,sc*1.2,sc*1.4,ti);else if(r3<.965)ins.add('rock',ss,u,gy,ry,sc,sc,sc,[.22,.21,.19]);else if(au>24&&au<80)ins.add('house',ss,u,gy-.2,sd>0?-PI/2:PI/2,1.3,1.3,1.3,W1);}
   else if(ci){if(sd<0){if(r3<.45)ins.add('bush',ss,u,gy,ry,sc*1.2,sc,sc*1.2,ti);}else if(au<30&&r3<.5)ins.add('tree'+(r2*3|0),ss,Math.max(u,15),gy,ry,sc*.9,sc*.9,sc*.9,ti);}
   else if(T===TH.coast){if(r3<.34)ins.add('palm',ss,u,gy,ry,sc*1.25,sc*1.25,sc*1.25,ti);else if(r3<.5)ins.add('bush',ss,u,gy,ry,sc*1.5,sc*1.1,sc*1.5,ti);else if(r3<.56)ins.add('tree'+(r2*3|0),ss,u,gy,ry,sc,sc,sc,ti);else if(r3<.64)ins.add('rock',ss,u,gy,ry,sc*1.2,sc,sc*1.2,[.34,.28,.21]);else if(r3<.68&&au>24&&au<90)ins.add('house',ss,u,gy-.2,sd>0?-PI/2:PI/2,1.3,1.3,1.3,[1,1,1]);else if(r3>.988&&sd<0)ins.add('light',ss,-27,hT(ss,-27)-YA(ss),0,1,1,1);}
   else{if(r3<.66)ins.add('spine'+(r2>.5?1:0),ss,u,gy,ry,sc*1.3,sc*1.3,sc*1.3,[.95,.97,1]);else if(r3<.71)ins.add('rock',ss,u,gy,ry,sc*1.6,sc*1.4,sc*1.6,[.20,.22,.26]);else if(r3<.735&&au<32)ins.add('snowman',ss,u,gy,sd>0?-1.2:1.2,1.3,1.3,1.3,[.88,.92,.97]);else if(r3<.77&&au>24&&au<80)ins.add('house',ss,u,gy-.2,sd>0?-PI/2:PI/2,1.3,1.3,1.3,[.75,.6,.48]);}}
  /* 선로 옆 풀 */
  if(!tn)for(let k=0;k<(W.A===TH.snow?2:ci?6:16);k++){const r=hs(s*5.1+k*3.3),sd=k&1?1:-1,u=sd*((ci&&sd<0?8.3:3.7)+r*r*9),ss=s+hs(s+k*7.7)*5,T=mixAt(ss)>.5?W.B:W.A;if(T===TH.snow||!okAt(ss,u))continue;const h=hT(ss,u);if(h<W.waterY+.5)continue;const z=.8+hs(s*3+k)*1.3,co=T===TH.coast?[1.5,1.35,.8]:[1,1,.9];ins.add('tuft',ss,u,h-YA(ss)-.03,r*6,z,z*(.7+r*.6),z,co.map(v=>v*(.75+.5*hs(k+s*2))));}
  /* 도시: 큰길·가로등·건물 숲 */
  if(ci&&!tn&&okAt(s,16)){if(Math.round(s/5)%5===0){const gy=hT(s,11.6)-YA(s);ins.add('lamp',s,11.6,gy,PI,1,1,1);P(s,12.8,gy+5.7,_p);pt.push(_p.x,_p.y,_p.z,1,.76,.46,5);}if(Math.round(s/5)%7===0)box(gm,s,UL-5,hT(s,UL-5)-YA(s)+.5,.08,1.2,.08,lc(0x777c82));}
  if(ci&&Math.round(s/5)%3===0){for(const sd of[1]){let u=34;for(let k=0;k<6;k++){const r=hs(s*.77+sd*5+k*3.3),r2=hs(s*1.3+k*9.1),w=13+r*9;if(okAt(s,sd*Math.min(u,65))||u>66){if(r>.10){const hh=(12+r2*r2*46+k*9)*(.6+hs(s+k)*.8);ins.add(r2>.6?'bldg2':'bldg',s,sd*(u+w/2),hT(s,sd*(u+w/2))-YA(s)-1,0,w,hh,12.5,lc([0xb9a78f,0x9aa4ac,0xc9c2b4,0xa58a78,0x8f9a98,0xd2cec6][Math.floor(r*60)%6]));}}u+=w+7+r*8;}}}
 }
 if(ci)for(let s=s0;s<s1-.01;s+=4){if(tunAt(s+2)||brMask(s+2)>.03)continue;const u=UL-5,h0=hT(s,u)-YA(s),h1=hT(s+4,u)-YA(s+4);for(const q of[.55,1.05]){P(s,u,h0+q,_b1);P(s+4,u,h1+q,_b2);beam(gm,_b1.clone(),_b2.clone(),.05,lc(0x777c82));}}
 L.lim.forEach(z=>{for(let s=Math.ceil(Math.max(s0,z.x0)/5)*5;s<Math.min(s1,z.x1);s+=5)for(const u of[-2.6,2.6])ins.add('cone',s,u,-.34,0,1,1,1);});}
const CHX={};
mkChunk=function(c){const W=WD,L=W.L,s0=c*CL,s1=Math.min(s0+CL,L.len),Gp=new T3.Group(),gb=new GB(),gm=new GB(),gl=new GB(),ins=new INS(),pt=[];
 Gp.add(terrain(s0,s1));trk(Gp,gb,gm,gl,pt,s0,s1);decor(Gp,gb,gm,gl,ins,pt,s0,s1);
 L.tun.forEach(t=>{if(t.x0>=s0&&t.x0<s1)portal3(gb,gl,pt,t,t.x0,1);if(t.x1>=s0&&t.x1<s1&&t.x1<L.len-5)portal3(gb,gl,pt,t,t.x1,-1);});
 L.br.forEach(b=>bridge3(gb,gm,gl,pt,b,s0,s1));L.st.forEach((st,i)=>{if(st.x>=s0&&st.x<s1)station3(Gp,gb,gm,gl,ins,pt,st,i);});L.crs.forEach(x=>{if(x.x>=s0&&x.x<s1)cross3(Gp,gb,gm,gl,ins,x);});
 const ad=(g,m,sh)=>{if(!g.v)return;const q=g.mesh(m);q.castShadow=q.receiveShadow=sh;Gp.add(q);};ad(gb,MT.pl,true);ad(gm,MT.met,true);ad(gl,MT.glow,false);ins.flush(Gp);
 if(pt.length){const n=pt.length/7,p=new Float32Array(n*3),q=new Float32Array(n*4);for(let i=0;i<n;i++){p.set(pt.slice(i*7,i*7+3),i*3);q.set(pt.slice(i*7+3,i*7+7),i*4);}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('aC',new T3.BufferAttribute(q,4));const m=new T3.Points(g,MT.pts);m.userData.pts=1;Gp.add(m);}
 scene.add(Gp);return Gp;};
/* ───────── 기차 세 대 ───────── */
const SPEC={city:{n:4,len:20,nose:12,eye:[10.3,2.72],door:[9.5,4.6,-.4,-5.3],plat:74,bs:0},bullet:{n:4,len:25,nose:12,eye:[6.2,2.75],door:[-4.2,-20.5],plat:94,bs:-12},forest:{n:3,len:16,nose:12,eye:[.2,5.15],door:[-17.8,-31.2],plat:74,bs:-26}};
const noiseLine=(x,w,h,a)=>{for(let i=0;i<w;i+=2){x.fillStyle='rgba('+(rnd()>.5?'255,255,255,':'0,0,0,')+a*rnd()+')';x.fillRect(i,0,1+rnd()*2,h);}};
/* 그림 세 장(색·빛·질감)을 같은 좌표로 그린다 */
function tri3(w,h,f){const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');},a=[mk(),mk(),mk()];f(a[0],a[1],a[2],w,h);return a.map((x,i)=>{const t=new T3.CanvasTexture(x.canvas);if(i<2)t.encoding=T3.sRGBEncoding;t.anisotropy=8;return t;});}
const ORM=(r,m)=>'rgb(0,'+Math.round(r*255)+','+Math.round(m*255)+')';
const rr=(x,X,Y,w,h,r)=>{x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();};
function seatsIn(e,x0,y0,w,h,day,i){const g=e.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'#fff2d8');g.addColorStop(.16,'#f4dfba');g.addColorStop(.6,'#8d7c66');g.addColorStop(1,'#3c3630');e.fillStyle=g;e.fillRect(x0,y0,w,h);e.fillStyle='#fffdf4';e.fillRect(x0,y0+h*.07,w,h*.05);e.save();e.beginPath();e.rect(x0,y0,w,h);e.clip();for(let k=0;k<w/34;k++){if(hs(k*3+i*7.7)>.5){const cx=x0+18+k*34,s=.8+.3*hs(k+i);e.fillStyle=['#3a3f55','#6a3a36','#2f4a44','#4a4238'][(k+i)&3];e.beginPath();e.ellipse(cx,y0+h,15*s,h*.42,0,0,7);e.fill();e.fillStyle='#2a201a';e.beginPath();e.arc(cx,y0+h*.50,9*s,0,7);e.fill();}}e.restore();}
/* 옆면: 높이 .70~4.42m, 길이 len */
function sideTex(kind,len){const Hm=3.72,Wp=2048,Hp=512,px=Wp/len,py=Hp/Hm,Y=y=>Hp-(y-.70)*py;
 return tri3(Wp,Hp,(c,e,o)=>{e.fillStyle='#000';e.fillRect(0,0,Wp,Hp);const pnt=(col,y0,y1,r,m)=>{c.fillStyle=col;c.fillRect(0,Y(y1),Wp,(y1-y0)*py);o.fillStyle=ORM(r,m);o.fillRect(0,Y(y1),Wp,(y1-y0)*py);};
  const win=(z,w,y0,y1,r,i,frame)=>{const X=(z-w/2)*px,W_=w*px,T=Y(y1),h=(y1-y0)*py;c.fillStyle=frame||'#15181b';rr(c,X-4,T-4,W_+8,h+8,r+3);o.fillStyle=ORM(.5,.1);rr(o,X-4,T-4,W_+8,h+8,r+3);c.fillStyle='#0b1014';rr(c,X,T,W_,h,r);o.fillStyle=ORM(.05,.1);rr(o,X,T,W_,h,r);e.save();e.beginPath();e.roundRect(X,T,W_,h,r);e.clip();seatsIn(e,X,T,W_,h,0,i);e.restore();c.globalAlpha=.34;c.drawImage(e.canvas,X,T,W_,h,X,T,W_,h);c.globalAlpha=1;};
  if(kind==='city'){pnt('#d3d8da',.70,4.42,.36,.42);noiseLine(c,Wp,Hp,.05);for(const y of[1.5,1.62,3.55,3.66,3.78]){c.fillStyle='rgba(0,0,0,.16)';c.fillRect(0,Y(y),Wp,2);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,Y(y)+2,Wp,2);}
   pnt('#16934f',1.02,1.40,.30,.05);pnt('#0c6a38',1.40,1.44,.3,.05);pnt('#16934f',3.30,3.46,.30,.05);pnt('#5d6266',.70,.80,.7,.2);pnt('#9aa0a4',4.05,4.42,.6,.3);
   const dz=[2.6,7.5,12.5,17.4];for(let i=0;i<3;i++){const a=dz[i]+.85,b=dz[i+1]-.85;win((a+b)/2,b-a-.25,1.92,2.98,10,i);}win(.95,1.2,1.92,2.98,10,5);win(19.05,1.2,1.92,2.98,10,6);
   dz.forEach((z,i)=>{const X=(z-.68)*px,W_=1.36*px;c.fillStyle='#4b5054';c.fillRect(X-3,Y(3.12),W_+6,(3.12-.95)*py);for(const q of[0,1]){const x=X+q*W_/2;c.fillStyle='#c9ced1';c.fillRect(x+1,Y(3.06),W_/2-2,(3.06-.97)*py);o.fillStyle=ORM(.32,.42);o.fillRect(x+1,Y(3.06),W_/2-2,(3.06-.97)*py);c.fillStyle='#16934f';c.fillRect(x+1,Y(1.40),W_/2-2,.38*py);win(z+(q?.34:-.34),.44,1.72,2.90,9,i*2+q,'#22262a');}c.fillStyle='#111';c.fillRect(X+W_/2-1.5,Y(3.06),3,(3.06-.97)*py);c.fillStyle='#e8c12a';c.fillRect(X,Y(1.0),W_,3);
    e.fillStyle='#ff9a3a';e.fillRect(X-10,Y(2.2),4,10);});c.fillStyle='#16934f';c.font='700 44px sans-serif';c.fillText('5108',px*4.0,Y(3.16)+2);}
  else if(kind==='bullet'){pnt('#eef1f2',.70,4.42,.20,.0);pnt('#1c56a8',1.48,1.86,.18,.0);pnt('#1c56a8',1.36,1.42,.18,.0);pnt('#5f666c',.70,.86,.6,.2);pnt('#d9dddf',3.7,4.42,.35,0);for(let i=0;i<19;i++){const z=3.5+i*1.0;win(z,.62,2.18,2.86,16,i,'#c9ced1');}
   for(const z of[1.8,23.2]){c.strokeStyle='#8a9095';c.lineWidth=4;c.beginPath();c.roundRect((z-.55)*px,Y(3.05),1.1*px,2.0*py,12);c.stroke();win(z,.42,2.2,2.84,12,30,'#aab0b4');}c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=1.5;for(let z=2.8;z<23;z+=4){c.beginPath();c.moveTo(z*px,0);c.lineTo(z*px,Hp);c.stroke();}}
  else{pnt('#7c2a20',.70,4.42,.42,0);for(let i=0;i<Wp;i+=13){c.fillStyle='rgba(0,0,0,.22)';c.fillRect(i,0,1.6,Hp);c.fillStyle='rgba(255,220,180,'+.07*rnd()+')';c.fillRect(i+2,0,10,Hp);}pnt('#e2cf9c',2.02,3.42,.42,0);for(let i=0;i<Wp;i+=13){c.fillStyle='rgba(60,30,0,.14)';c.fillRect(i,Y(3.42),1.6,1.4*py);}
   for(const y of[2.02,3.42]){c.fillStyle='#c99a3a';c.fillRect(0,Y(y)-3,Wp,6);o.fillStyle=ORM(.25,.9);o.fillRect(0,Y(y)-3,Wp,6);}c.fillStyle='#3a2620';c.fillRect(0,Y(.84),Wp,40);
   for(let i=0;i<8;i++)win(2.55+i*1.44,.98,2.20,3.26,8,i,'#5a3322');for(const z of[1.0,14.6]){c.fillStyle='#5a1d16';c.fillRect((z-.5)*px,Y(3.4),1.0*px,2.5*py);win(z,.56,2.2,3.2,8,20,'#3a2018');c.fillStyle='#e0b050';c.fillRect((z+.33)*px,Y(1.95),8,16);}}});}
const PROF={city:[[1.48,.72],[1.55,1.0],[1.56,1.5],[1.56,2.3],[1.55,3.0],[1.50,3.62],[1.42,3.92],[1.24,4.14],[.95,4.28],[.5,4.36],[0,4.38]],bullet:[[1.50,.72],[1.64,1.0],[1.69,1.5],[1.69,2.3],[1.64,2.9],[1.52,3.34],[1.30,3.66],[1.0,3.86],[.62,3.97],[.3,4.0],[0,4.01]],forest:[[1.44,.80],[1.46,1.2],[1.48,2.0],[1.48,2.8],[1.48,3.46],[1.60,3.50],[1.42,3.76],[1.1,3.96],[.75,4.07],[.35,4.12],[0,4.13]]};
function carBody(k,L_){const pr=PROF[k],all=pr.concat(pr.slice(0,-1).reverse().map(p=>[-p[0],p[1]])),P=[],U=[],I=[],m=all.length,nz=6;for(let i=0;i<=nz;i++){const z=-L_/2+L_*i/nz;all.forEach(p=>{P.push(p[0],p[1],z);U.push(p[0]>=0?1-i/nz:i/nz,cl((p[1]-.70)/3.72,0,1));});if(i<nz)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,a+1,b,a+1,b+1,b);}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
const hwAt=(pr,y)=>{for(let i=0;i<pr.length-1;i++)if(y<=pr[i+1][1]){const t=(y-pr[i][1])/(pr[i+1][1]-pr[i][1]);return lerp(pr[i][0],pr[i+1][0],cl(t,0,1));}return 0;};
function white(g){const n=g.attributes.position.count;g.setAttribute('color',new T3.BufferAttribute(new Float32Array(n*3).fill(1),3));g.userData.keep=1;return g;}
/* 지하철 앞얼굴 */
function faceGeo(){const pr=PROF.city,n=40,P=[],U=[],I=[];for(let j=0;j<=n;j++){const y=.72+3.66*j/n,hw=hwAt(pr,y);for(let i=0;i<=n;i++){const a=-1+2*i/n,x=a*hw,nx=Math.abs(x)/1.56,ny=Math.abs((y-2.5)/1.88),e=Math.pow(Math.pow(nx,5)+Math.pow(ny,7),1/5.5);const z=lerp(-.95+.34*sm((y-1.7)/2.7)+.16*nx*nx,0,Math.pow(cl((e-.70)/.30,0,1),2.6));P.push(x,y,Math.abs(a)===1||j===n?0:z);U.push(.5-x/3.2,(y-.70)/3.72);if(i<n&&j<n){const k=j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);}}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return white(g);}
function faceTex(){return tri3(1024,1190,(c,e,o,w,h)=>{const X=x=>(x/3.2+.5)*w,Y=y=>h-(y-.70)/3.72*h,S_=w/3.2;e.fillStyle='#000';e.fillRect(0,0,w,h);c.fillStyle='#e9ecec';c.fillRect(0,0,w,h);o.fillStyle=ORM(.25,.05);o.fillRect(0,0,w,h);
  const gr=()=>{c.beginPath();c.moveTo(0,Y(1.02));c.lineTo(X(-1.05),Y(1.0));c.quadraticCurveTo(X(0),Y(.94),X(1.05),Y(1.0));c.lineTo(w,Y(1.02));c.lineTo(w,Y(1.9));c.lineTo(X(1.34),Y(1.62));c.quadraticCurveTo(X(0),Y(1.24),X(-1.34),Y(1.62));c.lineTo(0,Y(1.9));c.fill();};c.fillStyle='#16934f';gr();
  const mask=(x,g)=>{x.beginPath();x.moveTo(X(-1.20),Y(1.68));x.quadraticCurveTo(X(0),Y(1.34),X(1.20),Y(1.68));x.quadraticCurveTo(X(1.38),Y(1.85),X(1.36),Y(2.3));x.lineTo(X(1.22),Y(3.66));x.quadraticCurveTo(X(1.14),Y(4.02),X(.80),Y(4.05));x.lineTo(X(-.80),Y(4.05));x.quadraticCurveTo(X(-1.14),Y(4.02),X(-1.22),Y(3.66));x.lineTo(X(-1.36),Y(2.3));x.quadraticCurveTo(X(-1.38),Y(1.85),X(-1.20),Y(1.68));x.fill();};
  c.fillStyle='#07090b';mask(c);o.fillStyle=ORM(.10,.1);mask(o);
  const ws=x=>{x.beginPath();x.moveTo(X(-1.12),Y(2.12));x.quadraticCurveTo(X(0),Y(1.96),X(1.12),Y(2.12));x.lineTo(X(1.06),Y(3.34));x.quadraticCurveTo(X(0),Y(3.46),X(-1.06),Y(3.34));x.closePath();};c.fillStyle='#11181d';ws(c);c.fill();o.fillStyle=ORM(.03,.15);ws(o);o.fill();
  e.save();ws(e);e.clip();const g=e.createLinearGradient(0,Y(3.4),0,Y(2));g.addColorStop(0,'#5a5140');g.addColorStop(.5,'#2e2a24');g.addColorStop(1,'#0c0b0a');e.fillStyle=g;e.fillRect(0,0,w,h);e.fillStyle='#16140f';e.fillRect(X(-.30),Y(3.3),.6*S_,1.2*S_);e.fillStyle='#0a0a0c';e.beginPath();e.ellipse(X(.52),Y(2.12),90,120,0,0,7);e.fill();e.beginPath();e.arc(X(.52),Y(2.68),40,0,7);e.fill();e.fillStyle='#274a66';e.fillRect(X(.22),Y(2.24),40,24);e.fillStyle='#2f7a4a';e.fillRect(X(.72),Y(2.24),40,24);e.restore();c.globalAlpha=.5;c.save();ws(c);c.clip();c.drawImage(e.canvas,0,0);c.restore();c.globalAlpha=1;
  c.strokeStyle='#050607';c.lineWidth=7;c.beginPath();c.moveTo(X(-.5),Y(2.02));c.lineTo(X(.18),Y(2.92));c.moveTo(X(.9),Y(2.06));c.lineTo(X(.60),Y(2.95));c.stroke();
  e.fillStyle='#120700';rr(e,X(-.62),Y(3.90),1.24*S_,.34*S_,8);e.fillStyle='#ffa02c';e.font='700 84px "Apple SD Gothic Neo",sans-serif';e.textAlign='center';e.textBaseline='middle';e.fillText('노을강변행',X(0),Y(3.73));c.fillStyle='#1a0d02';rr(c,X(-.62),Y(3.90),1.24*S_,.34*S_,8);
  for(const s of[-1,1]){for(let k=0;k<2;k++){const x=X(s*(1.00-k*.20)),y=Y(1.84-k*.05);const q=e.createRadialGradient(x,y,2,x,y,30);q.addColorStop(0,'#fff');q.addColorStop(.6,'#fff6e0');q.addColorStop(1,'rgba(255,230,180,0)');c.fillStyle='#cfd6d8';c.beginPath();c.arc(x,y,27,0,7);c.fill();e.fillStyle=q;e.beginPath();e.arc(x,y,30,0,7);e.fill();}e.fillStyle='#7a0d08';e.fillRect(X(s*.58)-16,Y(1.80),32,18);}
  c.fillStyle='#f4f6f6';c.font='700 62px sans-serif';c.textAlign='center';c.fillText('5108',X(0),Y(1.12));c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=3;c.beginPath();c.moveTo(X(-1.4),Y(.98));c.lineTo(X(1.4),Y(.98));c.stroke();});}
/* 고속열차 코 */
function noseGeo(){const Ln=9.6,nt=56,na=48,pr=PROF.bullet,P=[],U=[],I=[];const sec=a=>{/* 0~1 둘레 → 몸통 단면 점 */const all=noseGeo.all||(noseGeo.all=(()=>{const q=pr.concat(pr.slice(0,-1).reverse().map(p=>[-p[0],p[1]])),L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return{q,L};})());const t=a*all.L[all.L.length-1];let i=0;while(i<all.L.length-2&&all.L[i+1]<t)i++;const f=(t-all.L[i])/(all.L[i+1]-all.L[i]);return[lerp(all.q[i][0],all.q[i+1][0],f),lerp(all.q[i][1],all.q[i+1][1],f)];};
 noseGeo.at=(t,a)=>{const p=sec(a),tip=Math.sqrt(Math.max(0,1-Math.pow(cl((t-.90)/.10,0,1),2))),w=(1-.50*Math.pow(t,2.4))*tip,top=lerp(4.01,1.62,.5*sm((t-.02)/.62)+.5*sm(t/1.02)),base=.72+.16*t,mid=1.28;let y=(p[1]-.72)/3.29;y=Math.pow(y,1-.12*t);return[p[0]*w,lerp(mid,lerp(base,top,y),.0+1.*tip),-t*Ln];};
 for(let i=0;i<=nt;i++)for(let j=0;j<=na;j++){const t=i/nt,p=noseGeo.at(t,j/na);P.push(p[0],p[1],p[2]);U.push(t,j/na);if(i<nt&&j<na){const k=i*(na+1)+j;I.push(k,k+na+1,k+1,k+1,k+na+1,k+na+2);}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return white(g);}
function noseTex(){return tri3(640,640,(c,e,o,w,h)=>{const C=c.createImageData(w,h),E=e.createImageData(w,h),O=o.createImageData(w,h),f=(x,a,b)=>sm((x-a)/(b-a));for(let j=0;j<h;j++)for(let i=0;i<w;i++){const t=(i+.5)/w,p=noseGeo.at(t,1-(j+.5)/h),x=Math.abs(p[0]),y=p[1],k=(j*w+i)*4;let col=[238,241,242],ro=.18,em=[0,0,0];
   const c0=1.67-.35*t*t,bl=f(y,c0-.20,c0-.18)*(1-f(y,c0+.18-.12*t,c0+.20-.12*t));col=mix3(col,[28,86,168],bl,[0,0,0]);const up=f(y,c0+.24,c0+.26)*(1-f(y,c0+.30,c0+.32));col=mix3(col,[28,86,168],up,[0,0,0]);const lo=1-f(y,.98,1.0);col=mix3(col,[70,76,82],lo,[0,0,0]);
   const wx=Math.hypot((t-.335)/.135,Math.max(0,x-.25)/.78),gw=(1-f(wx,.96,1.0))*f(y,2.25,2.32);col=mix3(col,[10,14,18],gw,[0,0,0]);ro=lerp(ro,.04,gw);const hx=Math.hypot((t-.72)/.055,(x-.78)/.16,(y-1.62)/.40),hl=1-f(hx,.85,1.);col=mix3(col,[30,34,38],hl,[0,0,0]);const hc=1-f(hx,.35,.7);em=[255*hc,246*hc,226*hc];
   for(let q=0;q<3;q++){C.data[k+q]=col[q];E.data[k+q]=em[q];}O.data[k+1]=ro*255;O.data[k+2]=12;C.data[k+3]=E.data[k+3]=O.data[k+3]=255;}c.putImageData(C,0,0);e.putImageData(E,0,0);o.putImageData(O,0,0);});}
function under(b,L_,hi,fz){const dk=0x24272a,md=0x3c4146;for(const z0 of[-L_/2+(fz||3.3),L_/2-3.3]){for(const s of[-1,1]){b.b(s*1.0,.62,z0,.16,.30,2.9,dk);b.cy(s*1.02,.86,z0,.34,.26,md);for(const z of[-1.1,1.1]){b.cy(s*.77,.62,z0+z,.86,.13,0x6c7074,0,0,PI/2);b.cy(s*.70,.62,z0+z,.94,.04,0x8c9094,0,0,PI/2);b.b(s*1.02,.62,z0+z,.24,.34,.36,dk);}}for(const z of[-1.1,1.1])b.cy(0,.62,z0+z,.16,1.5,dk,0,0,PI/2);b.b(0,.66,z0,1.7,.22,.5,dk);}
 if(hi)for(let k=0;k<4;k++){const z=-L_/2+6.6+k*(L_-13.2)/3;b.b(0,.52,z,2.5,.50,1.9,[md,dk,md,0x50565b][k]);for(let q=0;q<5;q++)b.b(1.26,.52,z-.7+q*.35,.03,.34,.20,0x1a1c1e);}}
const mats=(t,o)=>std(Object.assign({map:t[0],emissiveMap:t[1],emissive:new C3(1,1,1),roughnessMap:t[2],metalnessMap:t[2],roughness:1,metalness:1},o),{env:1.15});
const TRK={};
function mkTrainKit(id){if(TRK[id])return TRK[id];const sp=SPEC[id],K={id:id,lead:[],mid:[],em:[]},L_=sp.len-.45;
 const add=(a,g,m,sh)=>{g.userData.keep=1;a.push([g,m,sh!==false]);};
 if(id!=='forest'){const st=sideTex(id,sp.len),mb=mats(st);K.em.push(mb);const und=(hi,lead)=>{const b=new GB();under(b,L_,id==='city',lead&&id==='bullet'?6.6:0);for(const s of(lead?[1]:[-1,1]))b.b(0,2.3,s*(L_/2+.1),2.3,3.0,.3,0x1b1d20);if(id==='city'){for(const z of[-5,5])b.b(0,4.5,z,1.9,.34,3.2,0x8f969b);}else for(const z of(lead?[9]:[-9,9]))b.b(0,4.02,z,1.3,.12,3,0xb9bec2);return b;};
  const pant=b=>{const bm=(a,c,t)=>beam(b,new V3(a[0],a[1],a[2]),new V3(c[0],c[1],c[2]),t,lc(0x3a3e42));for(const s of[-1,1]){bm([s*.45,4.42,.8],[s*.30,4.95,-.7],.05);bm([s*.30,4.95,-.7],[s*.42,5.42,.15],.04);}bm([-.85,5.43,.15],[.85,5.43,.15],.06);bm([-.85,5.43,.45],[.85,5.43,.45],.06);b.b(0,4.42,.4,1.3,.12,1.6,0x50565b);};
  const body=white(carBody(id,L_));
  /* 문짝(옆으로 열림) */
  const dz=id==='city'?[2.6,7.5,12.5,17.4]:[1.8,23.2],P=[],U=[],D=[],I=[],P2=[],U2=[],I2=[],hw=id==='city'?.68:.5,x0=id==='city'?1.565:1.695;
  for(const s of[-1,1])dz.forEach(z=>{const zc=z-sp.len/2;for(const q of[-1,1]){const o=P.length/3,a=zc+(q<0?-hw:0),b=zc+(q<0?0:hw),Y=[.97,1.5,2.3,2.7,3.04];Y.forEach((y,i)=>{for(const zz of[a,b]){P.push(s*(hwAt(PROF[id],y)+.022),y,zz);const f=(zz+sp.len/2)/sp.len;U.push(s>0?1-f:f,(y-.70)/3.72);D.push(q*hw*.94);}if(i){const k=o+i*2;s>0?I.push(k-2,k,k-1,k-1,k,k+1):I.push(k-2,k-1,k,k-1,k+1,k);}});}
   const o=P2.length/3;[.97,1.5,2.3,2.7,3.04].forEach((y,i)=>{for(const zz of[zc-hw,zc+hw]){P2.push(s*(hwAt(PROF[id],y)+.010),y,zz);U2.push((zz-zc)/hw*.5+.5,(y-.97)/2.07);}if(i){const k=o+i*2;s>0?I2.push(k-2,k,k-1,k-1,k,k+1):I2.push(k-2,k-1,k,k-1,k+1,k);}});});
  const dg=new T3.BufferGeometry();dg.setAttribute('position',new T3.Float32BufferAttribute(P,3));dg.setAttribute('uv',new T3.Float32BufferAttribute(U,2));dg.setAttribute('aD',new T3.Float32BufferAttribute(D,1));dg.setIndex(I);dg.computeVertexNormals();white(dg);
  const ig=new T3.BufferGeometry();ig.setAttribute('position',new T3.Float32BufferAttribute(P2,3));ig.setAttribute('uv',new T3.Float32BufferAttribute(U2,2));ig.setIndex(I2);ig.computeVertexNormals();white(ig);
  K.uD={value:0};const md=std({map:st[0],emissiveMap:st[1],emissive:new C3(1,1,1),roughnessMap:st[2],metalnessMap:st[2],roughness:1,metalness:1,side:T3.DoubleSide},{env:1.15,u:{uD:K.uD},sh:s=>{s.vertexShader='uniform float uD;attribute float aD;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nif(position.x*instanceMatrix[0].x>0.)transformed.z+=aD*uD;\n#endif');}});K.em.push(md);
  const it=new T3.MeshBasicMaterial({map:ctex(128,200,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff6e2');g.addColorStop(.3,'#d8c8a8');g.addColorStop(1,'#6b6258');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#3f6f58';x.fillRect(0,h*.66,w,h*.16);x.fillStyle='#2c3a44';x.fillRect(w*.1,h*.28,w*.8,h*.26);x.fillStyle='#c9ced0';x.fillRect(w*.47,0,4,h);})});it.toneMapped=false;
  const mk=(list,lead)=>{add(list,body,mb);add(list,dg,md);add(list,ig,it,false);const b=und(0,lead);if(!lead||id==='city')pant(b);if(lead&&id==='city'){b.b(0,.62,-L_/2-.62,.34,.34,.9,0x2a2d30);b.cy(0,.62,-L_/2-1.05,.42,.18,0x4a4f54,PI/2,0,0);for(const s of[-1,1]){b.b(s*.95,.48,-L_/2-.45,.7,.34,.14,0x2a2d30,0,s*.35,0);b.b(s*.5,.55,-L_/2-.7,.07,.5,.07,0x1a1c1e);}}add(list,b.geo(),MT.met);};mk(K.mid,0);mk(K.lead,1);
  if(id==='city'){const fm=mats(faceTex());K.em.push(fm);const fg=faceGeo();fg.translate(0,0,-L_/2);K.lead.push([fg,fm,true]);}
  else{/* 머리차: 몸통을 줄이고 긴 코를 붙인다 */K.lead.shift();const sh=white(carBody(id,L_-9.4)),uv=sh.attributes.uv;for(let i=0;i<uv.count;i++){const p=sh.attributes.position;const f=(p.getZ(i)+4.7+L_/2)/L_;uv.setX(i,p.getX(i)>=0?1-f:f);}sh.translate(0,0,4.7);add(K.lead,sh,mb);const ng=noseGeo(),nm=mats(noseTex());K.em.push(nm);ng.translate(0,0,-L_/2+9.42);add(K.lead,ng,nm);
   const keep=dg.clone(),ix=[];/* 코 쪽 문은 없앤다 */const src=dg.index.array;for(let i=0;i<src.length;i+=3)if(dg.attributes.position.getZ(src[i])>-4)ix.push(src[i],src[i+1],src[i+2]);keep.setIndex(ix);keep.userData.keep=1;K.lead.find(q=>q[0]===dg)[0]=keep;const k2=ig.clone(),i2=[],s2=ig.index.array;for(let i=0;i<s2.length;i+=3)if(ig.attributes.position.getZ(s2[i])>-4)i2.push(s2[i],s2[i+1],s2[i+2]);k2.setIndex(i2);k2.userData.keep=1;K.lead.find(q=>q[0]===ig)[0]=k2;}
 }else{/* 증기기관차 + 탄수차 + 나무 객차 */
  const st=sideTex('forest',sp.len),mb=mats(st);K.em.push(mb);add(K.mid,white(carBody('forest',L_)),mb);{const b=new GB();under(b,L_,0);for(const s of[-1,1]){const g=new GB();b.b(0,2.3,s*(L_/2-.02),2.9,2.9,.06,0x6a241b);b.b(0,2.2,s*(L_/2+.01),.8,2.1,.06,0x3a2018);b.b(0,1.0,s*(L_/2+.35),.3,.2,.7,0x1b1d20);for(const q of[-1,1]){b.cy(q*.85,1.05,s*(L_/2+.28),.36,.10,0x2a2d30,PI/2,0,0);b.b(q*1.25,1.1,s*(L_/2+.18),.06,1.3,.06,0xc99a3a);}}b.b(0,4.12,0,.9,.18,L_-1,0x3a2c26);for(let z=-6;z<=6;z+=3)b.cy(0,4.28,z,.34,.22,0x50463e);add(K.mid,b.geo(),MT.met);}
  const gr=0x1d4a33,bk=0x17181a,br=0xc0913a,rd=0x8e2a22,X=PI/2,front=new GB(),cab=new GB(),paint=new GB(),Z=PI/2;const ring=(b,z,d,w,c)=>b.cy(0,2.15,z,d,w,c,X,0,0);
  ring(paint,-6.2,2.04,8.4,gr);ring(front,-10.9,2.14,1.5,bk);ring(front,-11.68,1.9,.10,0x2c2e31);ring(front,-11.75,1.3,.10,0x26282b);front.cy(0,2.15,-11.86,.16,.16,br,X,0,0);front.b(0,2.15,-11.83,1.1,.06,.05,br);front.b(0,2.15,-11.84,.06,.9,.05,br);for(let k=0;k<14;k++){const a=k/14*6.283;front.cy(Math.cos(a)*.86,2.15+Math.sin(a)*.86,-11.72,.07,.08,0x55595e,X,0,0);}
  for(const z of[-2.4,-4.2,-6,-7.9,-9.9])ring(front,z,2.10,.09,br);
  const lathe=(pts,z,c,b)=>{const g=new T3.LatheGeometry(pts.map(p=>new T3.Vector2(p[0],p[1])),28);b.add(gp(g),MX(0,0,z,1,1,1),lc(c));};
  lathe([[.44,3.05],[.34,3.3],[.30,3.9],[.42,4.12],[.46,4.22],[.36,4.24],[.30,4.1]],-10.7,bk,front);lathe([[.47,4.14],[.48,4.2],[.44,4.22]],-10.7,br,front);lathe([[.62,2.95],[.50,3.12],[.48,3.42],[.38,3.60],[.18,3.70],[0,3.72]],-7.2,br,front);lathe([[.60,2.95],[.46,3.10],[.44,3.34],[.30,3.5],[0,3.55]],-5,gr,paint);front.cy(.32,3.28,-3.2,.10,.5,br);front.add(SP,MX(.32,3.56,-3.2,.2),lc(br));front.cy(-.3,3.2,-3.4,.16,.3,br);
  for(const s of[-1,1]){front.b(s*1.30,1.62,-6.6,.72,.07,10.0,bk);front.b(s*1.64,1.60,-6.6,.05,.12,10.0,rd);front.add(CY,MX(s*.98,2.72,-6.4,.045,8.2,.045,X,0,0),lc(br));paint.b(s*1.25,2.0,-3.6,.5,.75,2.2,gr);front.b(s*1.30,.98,-10.2,.62,.78,1.5,bk);front.cy(s*1.30,1.02,-9.38,.62,.10,br,X,0,0);front.cy(s*1.30,1.02,-11.0,.62,.10,br,X,0,0);front.b(s*1.25,1.3,-11.6,.1,.6,.1,bk);}
  front.b(0,1.15,-11.9,2.9,.46,.24,rd);for(const s of[-1,1]){front.cy(s*.95,1.15,-12.15,.20,.4,bk,X,0,0);front.cy(s*.95,1.15,-12.38,.46,.07,0x55595e,X,0,0);}front.b(0,1.1,-12.2,.16,.24,.4,0x55595e);for(let k=-3;k<=3;k++)front.b(k*.30,.50,-12.05+Math.abs(k)*.12,.07,.80,.07,rd,-.35);
  front.cy(0,3.35,-11.5,.62,.44,bk,X,0,0);front.b(0,3.02,-11.5,.3,.2,.3,bk);front.b(0,.95,-5.6,1.1,.7,12,bk);
  /* 운전실(밖에서 볼 때만) */
  paint.v&&0;const cabP=new GB();for(const s of[-1,1]){cabP.b(s*1.52,2.35,.9,.08,1.7,3.2,gr);cabP.b(s*1.52,4.55,.9,.08,.5,3.2,gr);for(const z of[-.64,.9,2.44])cabP.b(s*1.52,3.7,z,.08,1.4,.16,gr);cab.b(s*1.57,2.35,.9,.02,1.3,2.7,br);cabP.b(s*1.58,2.35,.9,.02,1.22,2.62,gr);}cabP.b(0,3.6,-.72,3.0,2.5,.08,gr);for(const s of[-1,1])cab.b(s*1.0,4.05,-.77,.7,.8,.03,0x1c262c);cab.b(0,1.5,.9,3.0,.2,3.3,bk);{const g=new T3.CylinderGeometry(2.3,2.3,4.0,24,1,false,-.74,1.48);cab.add(gp(g),MX(0,2.95,.85,1,1,1,X,PI,0),lc(bk));}
  const T=new GB();T.b(0,2.1,6.2,2.8,1.9,5.6,gr);T.b(0,3.0,6.2,2.9,.1,5.7,br);T.b(0,1.05,6.2,2.5,.3,5.6,bk);const coal=new GB();for(let k=0;k<90;k++){const x=(hs(k)-.5)*2.2,z=4+hs(k+9)*4.2;coal.add(BV,MX(x,3.02+.45*(1-Math.abs(x)/1.3)*hs(k+3),z,.42,.34,.38,hs(k+1)*3,hs(k+2)*3,0),lc(0x121214));}{const b=new GB();under(b,6.4,0);const g=b.geo();g.translate(0,0,6.2);g.userData.keep=1;K.tb=g;}
  K.loco=[[front.geo(),MT.met],[paint.geo(),std({roughness:.26,metalness:.05},{env:1.2})]];K.cab=[[cab.geo(),MT.met],[cabP.geo(),K.loco[1][1]],[T.geo(),K.loco[1][1]],[coal.geo(),MT.pl],[K.tb,MT.met]];
  /* 동륜 */
  const wh=new GB();const tor=(R_,r,c)=>wh.add(gp(new T3.TorusGeometry(R_,r,10,36)),MX(0,0,0,1,1,1,0,PI/2,0),lc(c));tor(.74,.075,0x8c9094);tor(.66,.05,rd);wh.cy(0,0,0,.34,.22,rd,0,0,Z);for(let k=0;k<12;k++){const a=k/12*6.283;wh.b(0,Math.cos(a)*.40,Math.sin(a)*.40,.06,.58,.07,rd,a);}wh.b(0,-.48,0,.10,.34,.62,rd);wh.cy(.1,.36,0,.15,.22,0xb0b4b8,0,0,Z);K.wheel=wh.geo();K.wheel.userData.keep=1;const rod=new GB();rod.b(0,0,0,.07,.13,3.9,0xb0b4b8);for(const z of[-1.75,0,1.75])rod.cy(0,0,z,.26,.10,0x8c9094,0,0,Z);K.rod=rod.geo();K.rod.userData.keep=1;const mr=new GB();mr.b(0,0,0,.07,.12,4.0,0xc4c8cc);K.mrod=mr.geo();K.mrod.userData.keep=1;[...K.loco,...K.cab].forEach(q=>q[0].userData.keep=1);}
 return TRK[id]=K;}
/* 전조등 빛줄기 */
let coneG=null;function beams(par,x,y,z,len){const g=new T3.Group();if(!coneG){coneG=new T3.CylinderGeometry(.16,2.7,26,28,1,true);coneG.translate(0,-13,0);coneG.rotateX(PI/2);coneG.rotateY(PI);coneG.userData.keep=1;}const c=[],mt=MT.cone.clone();mt.uniforms={uK:{value:.2}};for(const s of[-1,1]){const q=new T3.Mesh(coneG,mt);q.position.set(s*x,y,z);q.rotation.x=-.035;q.rotation.y=-s*.02;q.renderOrder=5;g.add(q);const h=new T3.Sprite(MT.halo(0xfff0cf));h.position.set(s*x,y,z-.12);h.scale.setScalar(2.2);h.renderOrder=6;g.add(h);c.push(h);}par.add(g);return{g:g,m:mt,h:c};}
class Train{constructor(id,n){const sp=this.sp=SPEC[id],K=this.K=mkTrainKit(id);this.id=id;this.n=n||sp.n;const G0=this.g=new T3.Group();scene.add(G0);this.im=[];
  const inst=(list,cnt,kind)=>list.forEach(([g,m,sh])=>{const q=new T3.InstancedMesh(g,m,cnt);for(let c=0;c<cnt;c++)q.setColorAt(c,_cc.setRGB(1,1,1));q.frustumCulled=false;q.castShadow=sh;q.receiveShadow=sh;q.userData.k=kind;G0.add(q);this.im.push(q);});
  if(id==='forest'){inst(K.mid,this.n,'mid');const L=this.loco=new T3.Group();G0.add(L);const mk=(l,p)=>l.forEach(([g,m])=>{const q=new T3.Mesh(g,m);q.castShadow=q.receiveShadow=true;p.add(q);});mk(K.loco,L);const C=this.cab=new T3.Group();L.add(C);mk(K.cab,C);this.wh=[];this.rods=[];for(const s of[-1,1]){for(const z of[-3.4,-5.15,-6.9]){const w=new T3.Mesh(K.wheel,MT.met);w.position.set(s*.92,.98,z);w.scale.x=s;w.castShadow=true;L.add(w);this.wh.push(w);}for(const z of[-8.7,-10.6]){const w=new T3.Mesh(K.wheel,MT.met);w.position.set(s*.80,.60,z);w.scale.set(s*.8,.52,.52);L.add(w);this.wh.push(w);}const r=new T3.Mesh(K.rod,MT.met),r2=new T3.Mesh(K.mrod,MT.met);L.add(r,r2);this.rods.push([r,r2,s]);}this.bm=beams(L,.0,3.35,-11.8);this.bm.g.children[2].visible=this.bm.g.children[3].visible=false;}
  else{inst(K.lead,2,'lead');inst(K.mid,this.n-2,'mid');const H=this.head=new T3.Group();G0.add(H);this.bm=id==='city'?beams(H,.95,1.83,-.95):beams(H,.70,1.62,-2.3);}
 }
 /* s = 맨 앞(코끝) 위치 */
 put(s,u,dir,hideLead){const sp=this.sp,L_=sp.len;let a=0,b=0;const mt=(c,flip)=>{return WM(c,u,0,flip?PI:0);};
  if(this.id==='forest'){const c=s-12;P(c-2,u,0,this.loco.position);this.loco.rotation.set(0,-TA(c-3),0);for(let i=0;i<this.n;i++){const m=mt(c-10.2-L_/2-i*L_,0);for(const q of this.im)q.setMatrixAt(i,m);}this.loco.position.copy(P(c,u,0,_p));const r=c/.80;this.wh.forEach((w,i)=>w.rotation.x=-r*(w.scale.y<.9?1.9:1)*1);this.rods.forEach(([q,q2,sd])=>{const an=-r,y=.98+Math.cos(an)*.36,z=Math.sin(an)*.36;q.position.set(sd*1.10,y,-5.15+z);const z2=-9.1+Math.sin(an)*.36,y2=1.02;q2.position.set(sd*1.18,(y+y2)/2,(-5.15+z+z2)/2);q2.rotation.x=Math.atan2(y-y2,(-5.15+z)-z2)*-1;});}
  else{for(let i=0;i<this.n;i++){const c=s-dir*(L_/2+(this.id==='city'?.75:0)+i*L_),lead=i===0||i===this.n-1,m=mt(c,(dir<0)!==(i===this.n-1&&i>0));if(lead){if(i===0&&hideLead)m.makeScale(0,0,0);for(const q of this.im)if(q.userData.k==='lead')q.setMatrixAt(a,m);a++;}else{for(const q of this.im)if(q.userData.k==='mid')q.setMatrixAt(b,m);b++;}}
   P(s-dir*(this.id==='city'?.95:0),u,0,this.head.position);this.head.rotation.y=-TA(s)+(dir<0?PI:0);}
  for(const q of this.im)q.instanceMatrix.needsUpdate=true;}
 light(k,day){this.bm.m.uniforms.uK.value=.05+.30*k;this.bm.h.forEach(h=>{h.material.opacity=.35+.65*k;h.scale.setScalar(1.2+2.0*k);});this.bm.g.visible=true;}
 kill(){scene.remove(this.g);this.im.forEach(q=>q.dispose());}}

/* ───────── 운전실 안 ───────── */
let CAB=null,GLASS=null,WIP=null;
function mkCab(id){if(CAB)CAB.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();});if(CAB)rig.remove(CAB);const C=CAB=new T3.Group(),g=new T3.Group(),b=new GB(),m=new GB(),e=new GB(),sd=new GB(),tp=new GB();
 if(id==='forest'){const wd=0x4a2f20,br=0xc0913a,bk=0x1b1c1e;sd.b(.05,0,-1.05,.08,5,.08,wd);sd.b(.55,0,-.9,.1,5,.5,0x1d4a33);tp.b(0,.14,-1.05,5,.30,.08,wd);b.b(0,-.40,-1.10,3.4,.80,.10,0x1d4a33);b.b(0,0,-1.05,3.4,.05,.22,wd);
   for(const[x,r]of[[-.52,.15],[-.17,.19],[.22,.15],[.54,.12]]){m.cy(x,-.20,-1.0,r*2,.10,br,PI/2);e.add(CY,MX(x,-.20,-.942,r*1.74,.02,r*1.74,PI/2),[.80,.77,.68]);b.b(x+r*.25,-.20+r*.2,-.925,.018,r*1.1,.01,0x8e1a14,0,0,-.8);for(let k=0;k<9;k++){const a=-2.2+k*.55;b.b(x+Math.sin(a)*r*.72,-.20+Math.cos(a)*r*.72,-.928,.01,r*.18,.008,0x15161a,0,0,-a);}}
   for(const x of[-.85,-.34,.03,.40,.70])m.add(CY,MX(x,-.62,-.97,.045,.6,.045),lc(br));m.add(CY,MX(0,-.40,-.96,.05,2.2,.05,0,0,PI/2),lc(br));m.cy(.72,-.16,-.98,.20,.03,0x8e2a22,PI/2);}
 else{const ct=id==='city',bd=ct?0x2b3034:0x30363d,fr=ct?0xb9bfc2:0xdfe3e6,w=ct?.70:.76;sd.b(.035,0,-1.10,.05,5,.06,0x2b3035);sd.b(.24,0,-1.06,.36,5,.08,fr);tp.b(0,.18,-1.04,5,.30,.1,fr);tp.b(0,.02,-1.08,5,.04,.08,0x2b3035);
   b.b(0,-.01,-1.20,3.4,.03,.34,ct?0x59616a:0x6a727b);b.b(0,-.30,-1.06,3.4,.56,.06,ct?0x4b535b:0xa9b0b7,-.18);b.b(0,-.085,-1.03,1.10,.17,.05,0x16191c,-.18);for(const q of[-1,1])for(let n=0;n<4;n++)e.b(q*(.64+n*.075),-.07,-1.02,.045,.045,.03,[0xd03a2c,0xe0b020,0x2f9a55,0xe8e8e4][n]);const scr=ctex(1024,256,(x,W_,H)=>{x.fillStyle='#05080a';x.fillRect(0,0,W_,H);const bx=(X,c,t)=>{x.fillStyle='#0c151b';x.fillRect(X,14,300,228);x.strokeStyle=c;x.lineWidth=5;x.strokeRect(X,14,300,228);x.fillStyle=c;x.font='700 34px "Apple SD Gothic Neo",sans-serif';x.textAlign='center';x.fillText(t,X+150,58);};bx(20,'#43d68a',ct?'차량 정상':'열차 정상');for(let k=0;k<4;k++){x.fillStyle='#43d68a';x.fillRect(46+k*62,96,52,40);x.fillRect(46+k*62,160,52,16);}bx(362,'#ffb648','노선');x.strokeStyle='#ffb648';x.lineWidth=8;x.beginPath();x.moveTo(390,150);x.lineTo(634,150);x.stroke();for(let k=0;k<5;k++){x.fillStyle=k<2?'#ffb648':'#fff';x.beginPath();x.arc(392+k*60,150,12,0,7);x.fill();}bx(704,'#5ab8ff','전압');x.lineWidth=14;x.strokeStyle='#1c4460';x.beginPath();x.arc(854,190,84,PI,2*PI);x.stroke();x.strokeStyle='#5ab8ff';x.beginPath();x.arc(854,190,84,PI,1.7*PI);x.stroke();}),sm_=new T3.MeshBasicMaterial({map:scr});sm_.toneMapped=false;const q=new T3.Mesh(GPLANE,sm_);q.scale.set(1.04,.145,1);q.position.set(0,-.085,-1.0);q.rotation.x=-.18;g.add(q);
   const cv_=new T3.PlaneGeometry(1,1,1,1);GLASS=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:SU.uT,uK:{value:0},uV:{value:0},uC:SU.uHor,uA:{value:1}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 vU;uniform float uT,uK,uV,uA;uniform vec3 uC;float h(vec2 p){p=fract(p*vec2(123.3,456.2));p+=dot(p,p+45.3);return fract(p.x*p.y);}
    vec2 lay(vec2 p,float n,float sd){vec2 a=vec2(0.);vec2 q=p*n;vec2 i=floor(q),f=fract(q)-.5;float r=h(i+sd),t=fract(uT*(.10+.12*r)+r*7.);vec2 o=vec2(h(i+sd+3.)-.5,h(i+sd+5.)-.5)*.5;o.y+=(t*t*.35)*(.4+uV);vec2 d=f-o;d.y*=.8;float s=(.10+.20*h(i+sd+9.))*smoothstep(0.,.08,t)*smoothstep(1.,.75,t);float e=smoothstep(s,s*.55,length(d))*step(1.-uK,r+.12);return vec2(e,e*dot(d/max(s,.01),vec2(-.35,-.9)));}
    void main(){vec2 v=vU*vec2(uA,1.);vec2 a=lay(v,9.,1.)+lay(v+.37,15.,4.)+lay(v+.71,27.,8.)*.8;float e=clamp(a.x,0.,1.);vec3 c=uC*(.55+.9*max(0.,a.y))+vec3(.9)*smoothstep(.55,1.,a.y)*.6;gl_FragColor=vec4(c,e*.52+uK*.05);}`});const gl=new T3.Mesh(cv_,GLASS);gl.position.set(0,.02,-1.10);gl.renderOrder=20;C.add(gl);CAB.glass=gl;
   WIP=new T3.Group();const wp=new GB();wp.b(0,.5,0,.022,1.0,.02,0x0c0d0e);wp.b(.02,.72,.0,.03,.66,.03,0x141618);WIP.add(wp.mesh(MT.pl));C.add(WIP);}
 const ad=(q,mt)=>{if(q.v)g.add(q.mesh(mt));};ad(b,MT.cab);ad(m,MT.met);ad(e,MT.glow);if(id==='forest'){GLASS=null;WIP=null;}C.add(g);C.dash=g;C.sd=[-1,1].map(k=>{const o=new T3.Group();o.add(sd.mesh(MT.cab));if(k<0)o.rotation.y=0;o.userData.k=k;C.add(o);return o;});C.tp=tp.mesh(MT.cab);C.add(C.tp);C.kind=id;rig.add(C);C.visible=false;C.traverse(o=>{o.frustumCulled=false;});}
function layCab(pt){const C=CAB;C.position.y=SPEC[C.kind].eye[1];const d=1.05,hv=cam.fov*PI/360,hh=Math.tan(hv)*cam.aspect*d,top=d*Math.tan(pt+hv),bot=d*Math.tan(pt-hv),H=top-bot,k=cl(hh/.66,.60,1.35),y=bot+H*(C.kind==='forest'?.25:.18);C.dash.scale.setScalar(k);C.dash.position.set(0,y,-1.05+1.05*k);C.sd.forEach(o=>{const q=o.userData.k;o.scale.x=q;o.position.set(q*(hh-.02),0,0);});C.tp.position.y=top-.02;if(C.glass){C.glass.scale.set(hh*2.9,H*1.35,1);C.glass.position.set(0,(top+bot)/2*1.24,-1.30);WIP.position.set(0,y*1.2-.05,-1.27);WIP.scale.setScalar(H*.62);GLASS.uniforms.uA.value=hh/(H*.5);}}


/* ───────── 사람·동물 ───────── */
const mc={};mat=function(c){return mc[c]||(mc[c]=new T3.MeshStandardMaterial({color:new C3().fromArray(lc(c)),roughness:.55,metalness:.1}));};
let pN=0;mkPerson=function(c,hgt,hair){const kid=hgt<1.8,k=pN++,n=kid?(hs(k*1.7)>.5?'girl':'boy'):['man1','wom1','man2','wom2'][(k*3+(hs(k)*4|0))&3],I=A.info[n],g=new T3.Group(),M=x=>new T3.Mesh(A.g[x],MT.fur);g.add(M(n));const lg=[-1,1].map(s=>{const l=M(n+'L');l.position.set(s*I.hip[0],I.hip[1],0);g.add(l);return l;}),arm=new T3.Group(),am=M(n+'A');arm.position.set(I.arm[0],I.arm[1],0);am.rotation.z=PI;arm.add(am);arm.rotation.z=PI;g.add(arm);g.scale.setScalar(kid?1.12:1.06);g.userData={arm:arm,legs:lg,per:1};return g;};
const ASC={deer:1.45,rabbit:4.4,cow:1.35,duck:3,sheep:1.6,pig:1.75,fox:2.6,cat:3.6,dog:2.5,bear:1.3,turtle:3.4,crab:3.1,chicken:3.1,penguin:2.1};
mkAnimal=function(t){const g=new T3.Group(),U=g.userData={legs:[],sc:ASC[t]},M=x=>new T3.Mesh(A.g[x],MT.fur);
 const mk=(n,par,x,z,k)=>{const B=new T3.Group(),I=A.info[n].leg;B.add(M(n));B.position.set(x||0,0,z||0);B.scale.setScalar(k||1);if(A.g[n+'F']){const four=I[2]!==0,bk=A.g[n+'B']?n+'B':n+'F';for(const s of[-1,1])for(const f of(four?[1,0]:[1])){const l=M(f?n+'F':bk);l.position.set(s*I[0],I[1],f?I[2]:I[3]);B.add(l);U.legs.push(l);}}par.add(B);return B;};
 mk(t,g);if(t==='duck'){U.kids=[];for(let k=0;k<4;k++)U.kids.push(mk('chick',g,-.30-k*.26+(k&1)*.1,-.35-k*.10,.44));U.wad=1;}if(t==='penguin'){U.kids=[mk('penguin',g,.42,-.18,.62)];U.wad=1;}if(t==='chicken'){U.kids=[mk('chick',g,.3,-.2,.5),mk('chick',g,.42,.1,.45)];U.wad=1;}
 if(t==='rabbit'){U.hop=1;U.kids=[mk('rabbit',g,.26,-.12,.72)];}if(t==='crab')U.crab=0;if(t==='turtle')U.slow=1;if(t==='crab'||t==='sheep'||t==='deer')U.kids=(U.kids||[]).concat(t==='sheep'?[mk('sheep',g,-.75,-.35,.6)]:t==='deer'?[]:[mk('crab',g,.75,-.3,.55)]);
 g.scale.setScalar(U.sc);return g;};
label=(function(ol){return function(t,w,h,bg,fg,o){o=o||{};const name=o.edge&&typeof t==='string';if(name)return sign(t,w*.74,h*.74,{bar:o.edge});const m=ol(t,w,h,bg,fg,o);m.material.map.encoding=T3.sRGBEncoding;m.material.map.anisotropy=4;m.material.toneMapped=false;return m;};})(label);
mkLoco=function(){return new T3.Group();};mkExt=function(){return new T3.Group();};
let DOME=null;mkSky=function(){const g=new T3.Group(),m=new T3.Mesh(new T3.SphereGeometry(3000,40,24),DOME);m.frustumCulled=false;m.renderOrder=-5;g.add(m);return g;};
/* 예전 방식으로 적힌 색(화면색)을 그대로 보이게 */
function flatCol(m){if(m.userData.fc)return;m.userData.fc=1;m.toneMapped=false;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=pow(diffuseColor.rgb,vec3(2.2));\n#include <map_fragment>');};m.customProgramCacheKey=()=>'fc';m.needsUpdate=true;}

/* ───────── 비·눈·불꽃 ───────── */
let SNOW=null,RAIN=null,FIRE=null;
function weather(){const n=1500,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=rnd();let g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));
 const wr='uniform vec3 uO;uniform float uT,uH,uK;',bx='vec3 B=vec3(34.,20.,34.);';
 SNOW=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uO:{value:new V3()},uT:SU.uT,uH:{value:800},uK:{value:0},tS:{value:A.soft}},vertexShader:wr+'varying float vA;void main(){'+bx+'vec3 q=position*B+vec3(sin(uT*.7+position.x*40.)*.8+uT*.6,-uT*2.1,cos(uT*.6+position.z*40.)*.8);q=mod(q-uO,B)-B*.5+uO;vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(uH*.10/max(.6,-m.z),26.);vA=step(position.y,uK)*smoothstep(17.,9.,length(q-uO))*smoothstep(.8,2.2,-m.z);}',fragmentShader:'uniform sampler2D tS;varying float vA;void main(){float a=texture2D(tS,gl_PointCoord).a;gl_FragColor=vec4(1.,1.,1.,min(1.,a*1.6)*vA*.9);}'}));
 const r=900,a=new Float32Array(r*6),e=new Float32Array(r*2);for(let i=0;i<r;i++){const x=rnd(),y=rnd(),z=rnd();a.set([x,y,z,x,y,z],i*6);e[i*2+1]=1;}g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(a,3));g.setAttribute('aE',new T3.BufferAttribute(e,1));
 RAIN=new T3.LineSegments(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uO:{value:new V3()},uVl:{value:new V3()},uT:SU.uT,uK:{value:0},uC:SU.uHor},vertexShader:'attribute float aE;uniform vec3 uO,uVl;uniform float uT,uK;varying float vA;void main(){vec3 B=vec3(22.,14.,22.);vec3 q=position*B+vec3(0.,-uT*15.,0.);q=mod(q-uO,B)-B*.5+uO;vec3 v=(vec3(0.,-15.,0.)-uVl)*.022;q-=v*aE;vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;vA=step(position.x,uK)*(1.-aE*.8)*smoothstep(1.4,3.,-m.z);}',fragmentShader:'varying float vA;uniform vec3 uC;void main(){gl_FragColor=vec4(mix(uC,vec3(1.),.5),vA*.42);}'}));
 const fn=6*110;g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(fn*3),3));g.setAttribute('color',new T3.BufferAttribute(new Float32Array(fn*3),3));FIRE=new T3.Points(g,new T3.PointsMaterial({size:17,map:A.soft,vertexColors:true,blending:T3.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));FIRE.material.toneMapped=false;FIRE.b=[];
 for(const q of[SNOW,RAIN,FIRE]){q.frustumCulled=false;q.visible=false;scene.add(q);}}
function fire(dt,on){if(!on&&!FIRE.b.length){FIRE.visible=false;return;}FIRE.visible=true;FIRE.nx=(FIRE.nx||0)-dt;if(on&&FIRE.nx<=0&&FIRE.b.length<6){FIRE.nx=.5+rnd()*.7;const f=WP_dir(-.15-rnd()*.75),d=300+rnd()*140,b={c:new V3(cam_w.x+f.x*d,WD.waterY+95+rnd()*80,cam_w.z+f.z*d),t:0,v:[],col:new C3().setHSL(rnd(),.9,.55),s:42+rnd()*26};for(let i=0;i<110;i++){const a=rnd()*6.283,z=rnd()*2-1,r=Math.sqrt(1-z*z)*(i%5?1:.5);b.v.push(Math.cos(a)*r,z*(i%5?1:.5),Math.sin(a)*r);}FIRE.b.push(b);if(mode==='play')nz(.7,.06,160);}
 const p=FIRE.geometry.attributes.position.array,c=FIRE.geometry.attributes.color.array;c.fill(0);FIRE.b.forEach((b,k)=>{b.t+=dt;const e=1-Math.exp(-b.t*2.4),fa=Math.max(0,1-b.t/2.4);for(let i=0;i<110;i++){const o=(k*110+i)*3;p[o]=b.c.x+b.v[i*3]*b.s*e;p[o+1]=b.c.y+b.v[i*3+1]*b.s*e-b.t*b.t*4.5;p[o+2]=b.c.z+b.v[i*3+2]*b.s*e;const q=fa*(.7+.5*Math.sin(b.t*30+i));c[o]=b.col.r*q+.25*fa*fa;c[o+1]=b.col.g*q+.25*fa*fa;c[o+2]=b.col.b*q+.25*fa*fa;}});FIRE.b=FIRE.b.filter(b=>b.t<2.4);FIRE.geometry.attributes.position.needsUpdate=FIRE.geometry.attributes.color.needsUpdate=true;}
const cam_w=new V3(),_f=new V3();function WP_dir(a){const t=TA(WD.pos)+a;return _f.set(Math.sin(t),0,-Math.cos(t));}

/* ───────── 세상 만들기 ───────── */
let TRN=null,ONC=null,PM=null,envS=null,envRT=null,envM=-9,VM=0,spot=null,vwet=0,drop=0,wipe=false,CAMK='',first=true;
buildWorld=function(i){pN=0;const W=old.build(i),L=W.L,sp=SPEC[W.LN.id];W.sp=sp;scene.remove(W.water);W.water.material.dispose();W.water.material=MT.water;W.water.visible=true;scene.add(W.water);W.water.position.y=W.waterY;
 if(!TRN||TRN.id!==W.LN.id){if(TRN)TRN.kill();TRN=new Train(W.LN.id);mkCab(W.LN.id);}if(ONC&&W.LN.id!=='city'){ONC.kill();ONC=null;}if(!ONC&&W.LN.id==='city')ONC=new Train('city',6);W.onc={s:-1e6,t:4};
 L.st.forEach((st,si)=>st.ppl.forEach((p,j)=>{const d=sp.door[j%sp.door.length];p.s=st.x+d+(hs(si*3+j)-.5)*3.4;p.u=3.6+hs(si*9+j)*3.4;p.d=st.x+d;p.g.userData.p=p;}));
 W.dy.forEach(o=>o.g.traverse(q=>{if(q.isMesh&&q.material.isMeshStandardMaterial){q.castShadow=true;q.receiveShadow=true;}if(q.material&&((q.material.isMeshBasicMaterial&&!q.material.map)||(q.isSprite&&q.material.map===TEX.soft)))flatCol(q.material);}));
 if(W.LN.id==='city'){L.maxStamps++;W.rain=[L.st[1].x+120,L.st[3].x-40];}envM=-9;CAMK='';FIRE.b=[];FIRE.nx=0;vwet=W.LN.id==='city'?.45:0;drop=0;wipe=false;
 SU.tSA.value=stripOf(lkOf(W.A).strip);SU.tSB.value=stripOf(lkOf(W.B).strip);return W;};
const _ca=new C3(),_cb=new C3(),hexL=(t,h,lin_)=>{t.setHex(h);if(lin_)t.convertSRGBToLinear();return t;},mixC=(o,a,b,m,l)=>{hexL(o,a,l);if(m>0)o.lerp(hexL(_cb,b,l),m);return o;};
function applyLook(m,tf,ug,dt){const a=lkOf(WD.A),b=lkOf(WD.B),f=k=>lerp(a[k],b[k],m);for(const[u,k]of[['uZen','zen'],['uMid','mid'],['uHor','hor'],['uGlow','glow'],['uCl0','cl0'],['uCl1','cl1'],['uS0','s0'],['uS1','s1'],['uWat','wat']])mixC(SU[u].value,a[k],b[k],m);
 SU.uSun.value.set(lerp(a.sun[0],b.sun[0],m),lerp(a.sun[1],b.sun[1],m),lerp(a.sun[2],b.sun[2],m)).normalize();SU.uCov.value=f('cov');SU.uLit.value=f('lit');SU.uStar.value=f('star');SU.uSm.value=m;SU.uT.value=TT;
 if(Math.abs(m-envM)>.19||(envM!==m&&(m===0||m===1))){envM=m;if(!PM){PM=new T3.PMREMGenerator(R);envS=new T3.Scene();envS.add(new T3.Mesh(new T3.SphereGeometry(50,32,20),domeMat(true)));}const d=SU.uDim.value;SU.uDim.value=0;const rt=PM.fromScene(envS,0,.1,200);SU.uDim.value=d;if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture;}
 const city=WD.LN.id==='city',nt=city?lerp(.55,1,m):WD.LN.id==='forest'?.12:.0;WU.uNight.value=Math.max(nt,tf);WU.uSnow.value=WD.LN.id==='bullet'?m:0;WU.uWet.value=vwet*(1-tf*.6);WU.uTun.value=tf;
 R.toneMappingExposure=lerp(f('exp'),1.05,tf);const ei=f('env')*(1-tf*.90);for(const q of ALL)q.envMapIntensity=ei*q.userData.ei;
 sunL.intensity=f('si')*(1-tf);mixC(sunL.color,a.sc,b.sc,m,1);mixC(hemi.color,a.hs,b.hs,m,1);mixC(hemi.groundColor,a.hg,b.hg,m,1);hemi.intensity=lerp(f('hi'),.55+.55*ug,tf);if(tf>0){hemi.color.lerp(_cb.setRGB(1,.86,.68),tf);hemi.groundColor.lerp(_cb.setRGB(.5,.42,.34),tf);}
 const em=lerp(city?.75:.10,city?1.25:.16,m);if(TRN)for(const q of TRN.K.em)q.emissiveIntensity=Math.max(em,tf*1.1);
 WD.dayFog.copy(SU.uHor.value);_ca.setRGB(.085,.08,.085).lerp(_cb.setRGB(.24,.25,.26),ug);scene.fog.color.copy(WD.dayFog).lerp(_ca,tf);scene.fog.density=lerp(f('fog')*(1+.7*rainK()),.0048,tf);SU.uDim.value=tf;SU.uDimC.value.copy(_ca);MT.water.uniforms.uFogD.value=f('fog');MT.water.uniforms.uFogC.value.copy(WD.dayFog);return nt;}
function rainK(){const r=WD&&WD.rain;if(!r)return 0;const s=WD.pos;return sm((s-r[0])/80)*sm((r[1]-s)/80);}

/* ───────── 카메라와 그리기 ───────── */
const vE=new V3(),vG=new V3(),tE=new V3(),tG=new V3(),prevC=new V3(),vel=new V3();
function shot(k,pos,snap,rate,dt){/* tE,tG 가 정해진 뒤 부름 */if(CAMK!==k||snap){CAMK=k;vE.copy(tE);vG.copy(tG);}else{const a=1-Math.exp(-dt*rate);vE.lerp(tE,a);vG.lerp(tG,a);}rig.position.set(0,0,0);rig.rotation.set(0,0,0);cam.position.copy(vE);cam.up.copy(UP);rig.updateMatrixWorld(true);cam.lookAt(vG);}
const IN_T=7.4,ARR=4.3;
view=function(pos,dt,sr){const W=WD,L=W.L,sp=W.sp,nose=sp.nose;if(Math.abs(pos-(W.lp===undefined?pos:W.lp))>25)CAMK='';W.lp=pos;W.pos=pos;const cut=(S&&S.cut&&mode==='play')?S.cut:null;let tp=pos,t=tunAt(pos+sp.eye[0]),inCab=false;
 if(cut&&cut.k==='in'&&cut.t<ARR){const q=(ARR-.5-Math.min(cut.t,ARR-.5));tp=pos-q*q*4.6;}
 const nearTun=L.tun.some(q=>pos>q.x0-58&&pos<q.x1+60);let vm=mode==='play'?VM:mode==='menu'?3:1;const bd=mode==='play'&&S&&S.st==='board'&&!cut;if(vm&&nearTun&&mode!=='over')vm=0;if(bd)vm=5;if(cut)vm=cut.k==='in'?(cut.t>IN_T-.95?0:6):7;if(mode==='over')vm=7;
 const sh=S?S.shake:0,wy=s=>YA(s);
 if(vm===0){inCab=true;const s=pos+sp.eye[0];CAMK='cab';P(s,0,0,rig.position);rig.rotation.set(Math.atan2(YA(s+5)-YA(s-5),10),-TA(s-2),Math.sin(TT*6.3)*.0028*sr);LOOK+=((mode==='play'?LOOKT:0)-LOOK)*Math.min(1,dt*9);
  cam.position.set(sh>0?(rnd()-.5)*.10*sh:0,sp.eye[1]+Math.sin(TT*12)*.010*sr+(sh>0?(rnd()-.5)*.08*sh:0),0);const pt=PITCH*(W.LN.id==='forest'?1.0:.72);cam.rotation.set(pt,LOOK,0);layCab(pt);}
 else if(vm===1){const s=pos+nose;const bk=sm(brMask(s+13.5)*1.6);P(s+13.5,lerp(5.4,2.7,bk),lerp(2.1,2.7,bk),tE);tE.y=Math.max(tE.y,hT(s+13.5,5.4)+1.1);P(s-7,lerp(-.4,-.6,bk),2.1,tG);shot('hero',pos,false,7,dt);}
 else if(vm===2){let k=0;L.st.forEach(q=>{if(!q.under)k=Math.max(k,sm((pos+nose-q.x+110)/36)*sm((q.x+70-pos)/30));});P(pos-20,lerp(7.5,-7.5,k),lerp(7.4,8.6,k),tE);P(pos+34,0,1.5,tG);shot('chase',pos,false,3.2,dt);}
 else if(vm===3){const s=pos+nose,a=TT*.16;P(s+11+4*Math.sin(a),5.2+.8*Math.cos(a),1.9+.5*Math.sin(a*1.3),tE);tE.y=Math.max(tE.y,hT(s+11,5.5)+1);P(s-6,-.2,2.3,tG);if(tunAt(s+12)||tunAt(s-10)){P(s+14,2.2,2.6,tE);}shot('menu',pos,false,6,dt);}
 else if(vm===5){const s=pos+sp.bs,e=S.bT;P(s+15.5-e*.5,6.6,2.55,tE);P(s-3,1.7,1.95,tG);shot('board',pos,false,2.2,dt);}
 else if(vm===6){const c=cut.t;if(c<ARR){P(pos+nose+7.5-c*.5,4.0,2.15,tE);P(lerp(tp+nose-4,pos+nose-10,.35),.1,2.2,tG);shot('arr',pos,false,9,dt);}
  else{const k=sm((c-ARR)/(IN_T-.95-ARR)),b=Math.abs(Math.sin(c*8.6))*.05,d=pos+(W.LN.id==='forest'?1.6:sp.door[0]);P(lerp(d-9,d+.0,k),lerp(4.6,2.15,k),2.55+b,tE);P(lerp(d+7,d+.5,k),lerp(1.6,-.6,k),lerp(2.3,2.5,k),tG);shot('walk',pos,false,14,dt);}}
 else{const c=cut?cut.t:4.2,a=sm(c/3.4),s=pos+nose;P(s+lerp(4,11,a),lerp(3.2,4.1,a),lerp(2.5,2.45,a),tE);P(s-6,.3,2.2,tG);shot('out',pos,false,4,dt);}
 if(cut!==lastCut){lastCut=cut;}$('frame').hidden=true;document.body.classList.toggle('cabv',inCab&&mode==='play');
 if(sh>0&&!inCab){cam.position.x+=(rnd()-.5)*.1*sh;cam.position.y+=(rnd()-.5)*.1*sh;}
 rig.updateMatrixWorld(true);cam.getWorldPosition(cam_w);if(dt>0){vel.subVectors(cam_w,prevC).divideScalar(dt);if(vel.length()>120)vel.set(0,0,0);}prevC.copy(cam_w);
 /* 조각 준비 */
 const c0=Math.max(0,Math.floor((pos-115)/CL)),c1=Math.min(W.nc-1,Math.floor((pos+640)/CL));let built=0;for(let c=c0;c<=c1;c++)if(!W.ch[c]&&built<(W.fresh?99:1)){W.ch[c]=mkChunk(c);built++;}
 W.fresh=false;for(const k in W.ch){const n=+k,g=W.ch[k];if(n<c0-1||n>c1+2){killGroup(g);delete W.ch[k];}else{g.visible=n>=c0&&n<=c1;const nr=Math.abs((n+.5)*CL-pos-40)<200;for(const o of g.children)if(o.userData.near)o.visible=nr;}}
 for(const o of W.dy){const d=o.s-pos,v=!o.gone&&d>-(o.far||110)&&d<520;o.g.visible=v;if(v&&o.upd)o.upd(dt,d);}
 /* 타는 손님: 가까운 문으로 걸어 들어감 */
 for(const st of L.st)for(const p of st.ppl){if(Math.abs(st.x-pos)>140)continue;const u=p.g.userData;if(p.go>0&&p.go<1){const k=sm(p.go),k2=sm(p.go*1.0);P(lerp(p.s,p.d,sm(p.go*1.5)),lerp(p.u,1.15,k2),.95+Math.abs(Math.sin(TT*10))*.03,p.g.position);p.g.rotation.y=-TA(p.s)-PI/2+ (p.d>p.s?.5:-.5)*(1-k);u.arm.rotation.z=PI;u.legs.forEach((l,i)=>l.rotation.x=Math.sin(TT*10+i*PI)*.55);}else if(u.legs){u.legs[0].rotation.x=u.legs[1].rotation.x=0;if(p.go<=0)p.g.rotation.y=-TA(p.s)+((st.under||1)&&Math.abs(pos-st.x)>60?-.5:-1.1);}}
 /* 기차 */
 const near=!inCab;TRN.g.visible=near||W.LN.id==='forest';TRN.put(tp+nose,0,1,false);if(TRN.cab){TRN.cab.visible=near;TRN.loco.scale.set(1,near?1:.92,near?1:.52);}if(TRN.loco){TRN.im.forEach(q=>q.visible=near);}TRN.bm.g.visible=near;CAB.visible=inCab;
 const m=mixAt(pos);let tf=0,ug=0;const cs=inCab?pos+sp.eye[0]:pos+nose*.6;t=tunAt(cs);if(t){tf=Math.min(sm((cs-t.x0+4)/16),t.x1>L.len-5?1:sm((t.x1-cs+4)/22));L.st.forEach(q=>{if(q.under)ug=Math.max(ug,1-sm((Math.abs(pos-q.x+6)-50)/50));});}
 const rk=rainK()*(1-tf);if(W.rain)vwet+=((rk>.1?1:.45)-vwet)*Math.min(1,dt*.35);const nt=applyLook(m,tf,ug,dt);
 TRN.light(Math.max(nt,tf)*(1-.3*ug));WU.uBlur.value=cl((sr*W.LN.vmax-3)/20,0,1)*(inCab||vm===1||vm===2?1:.6);
 if(!spot){spot=new T3.SpotLight(0xfff0d0,0,90,.42,.75,1.2);spot.target=new T3.Object3D();scene.add(spot,spot.target);}P(tp+nose+.6,0,2.0,spot.position);P(tp+nose+24,0,.2,spot.target.position);spot.intensity=3.4*Math.max(tf*(1-ug*.6),nt*.75);
 /* 맞은편 기차 */
 if(ONC){const o=W.onc;ONC.g.visible=false;if(mode!=='over'){o.t-=dt;if(o.s<-1e5&&o.t<=0&&pos<L.end-500&&pos>L.st[0].x-1)o.s=pos+620;if(o.s>-1e5){const d0=o.s-pos;o.s-=dt*17;const d=o.s-pos;if(d<14&&!o.w){o.w=1;if(mode==='play'){nz(1.5,.16,700);nz(.9,.10,300,.5);}}if(d<-170){o.s=-1e6;o.w=0;o.t=9+rnd()*12;}else{ONC.g.visible=true;ONC.put(o.s,UL,-1);ONC.light(Math.max(nt,tf));}}}}
 /* 햇빛 그림자는 보는 곳을 따라다님 */
 const fz=inCab?pos+sp.eye[0]+24:pos+4;P(fz,0,0,sunL.target.position);if(!sunL.target.parent)scene.add(sunL.target);const sd=SU.uSun.value;sunL.position.copy(sunL.target.position).addScaledVector(sd,90);sunL.position.y=Math.max(sunL.position.y,sunL.target.position.y+26);sunL.castShadow=Q.lv>0&&tf<.98;
 sky.position.copy(cam_w);W.water.position.x=cam_w.x;W.water.position.z=cam_w.z;MT.pts.uniforms.uH.value=VH*R.getPixelRatio()*.9;
 SNOW.visible=W.LN.id==='bullet'&&m>.35&&tf<.5;if(SNOW.visible){SNOW.material.uniforms.uO.value.copy(cam_w);SNOW.material.uniforms.uK.value=sm((m-.35)/.5);SNOW.material.uniforms.uH.value=VH*R.getPixelRatio();}
 RAIN.visible=rk>.02&&!(bd||vm===6&&0);if(RAIN.visible){RAIN.material.uniforms.uO.value.copy(cam_w);RAIN.material.uniforms.uK.value=rk;RAIN.material.uniforms.uVl.value.copy(vel);}
 drop+=((rk>.1?(wipe?.16:.85):0)-drop)*Math.min(1,dt*(wipe?1.8:.5));if(GLASS){GLASS.uniforms.uK.value=drop;GLASS.uniforms.uV.value=sr;CAB.glass.visible=drop>.01;const on=wipe&&rk>.05;WIP.rotation.z+=((on?Math.sin(TT*3.6)*.85-.05:-1.42)-WIP.rotation.z)*Math.min(1,dt*(on?22:4));}
 fire(dt,W.LN.id==='city'&&m>.9&&tf<.1&&L.end-pos<1300);if(tf>.5)FIRE.visible=false;
 ui(rk);ptUpdate(dt);if(dt>0)perf(dt);};
function perf(dt){if(mode!=='play'||document.hidden)return;Q.avg+=(dt*1000-Q.avg)*.02;Q.n++;if(Q.n>240&&Q.avg>27&&Q.lv>0){Q.lv--;Q.n=0;Q.avg=16;fit();}}
fit=(function(o){return function(){o();const d=Math.min(2,window.devicePixelRatio||1);R.setPixelRatio(Q.lv===2?d:Q.lv===1?Math.min(d,1.4):Math.min(d,1.1));R.setSize(VW,VH,false);cam.fov=clamp(2*Math.atan(Math.tan(31*PI/180)/cam.aspect)*180/PI,50,80);cam.near=.12;cam.far=6400;cam.updateProjectionMatrix();};})(fit);

/* ───────── 놀이: 문 열기 · 와이퍼 · 카메라 ───────── */
const css=document.createElement('style');css.textContent='.t3b{position:fixed;right:calc(14px + env(safe-area-inset-right));display:flex;flex-direction:column;gap:10px;align-items:flex-end;bottom:calc(var(--ph) + 16px);pointer-events:none}.t3b button{pointer-events:auto;font-family:var(--f-disp);font-size:15px;color:var(--ink);background:var(--paper);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);padding:7px 12px;min-height:46px}.t3b button.hot{background:var(--sun);animation:hint .4s infinite alternate}#doorB{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--ph) + 22px);font-family:var(--f-disp);font-size:24px;color:var(--ink);background:var(--sun);border:4px solid var(--ink);border-radius:22px;box-shadow:0 7px 0 var(--ink);padding:13px 26px;animation:t3p .5s infinite alternate}@keyframes t3p{to{transform:translateX(-50%) scale(1.07)}}@media (orientation:landscape){.t3b{bottom:auto;top:calc(84px + env(safe-area-inset-top));}#doorB{bottom:24px}}#vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 58%,rgba(8,6,20,.34) 100%)}';document.head.appendChild(css);
const bxE=document.createElement('div');bxE.className='t3b';bxE.hidden=true;bxE.innerHTML='<button id="wipB" hidden>🌧 와이퍼</button><button id="camB">📷 밖에서 보기</button>';document.body.insertBefore(bxE,$('menu'));const dB=document.createElement('button');dB.id='doorB';dB.hidden=true;dB.textContent='🚪 문 열기';document.body.insertBefore(dB,$('menu'));const vg=document.createElement('div');vg.id='vig';$('view').appendChild(vg);
const CN=['📷 밖에서 보기','📷 위에서 보기','📷 운전석 보기'];let uiK='';
function ui(rk){const pl=mode==='play'&&S&&!S.cut,k=(pl?1:0)+'|'+VM+'|'+(rk>.1?1:0)+'|'+(wipe?1:0)+'|'+(pl&&S.st==='board'&&!S.dOpen&&!auto?1:0);if(k===uiK)return;uiK=k;bxE.hidden=!pl;$('camB').textContent=CN[VM];const w=$('wipB');w.hidden=!(rk>.1);w.classList.toggle('hot',!wipe);w.textContent=wipe?'🌧 와이퍼 켬':'🌧 와이퍼!';dB.hidden=!(pl&&S.st==='board'&&!S.dOpen&&!auto);}
$('camB').onclick=()=>{VM=(VM+1)%3;tone(880,.08,'sine',.06);if(VM&&WD.L.tun.some(q=>WD.pos>q.x0-58&&WD.pos<q.x1+60))say('터널을 나가면 밖에서 보여요',1.8);};
$('wipB').onclick=()=>{wipe=!wipe;nz(.12,.06,900);if(wipe&&S&&!S.wst){S.wst=1;stamp('와이퍼로 앞이 잘 보여요');}};
const openDoor=()=>{if(!S||S.dOpen)return;S.dOpen=true;tone(1046,.18,'sine',.09);tone(1318,.18,'sine',.09,0,.16);tone(1568,.28,'sine',.09,0,.32);nz(.5,.07,500,.1);};dB.onclick=openDoor;
addEventListener('keydown',e=>{if(mode!=='play'||!S)return;if(e.key==='d'||(e.key==='Enter'&&S.st==='board'))openDoor();else if(e.key==='c')$('camB').click();});
$('view').addEventListener('pointerdown',()=>{if(S&&S.cut&&S.cut.k==='in')S.cut.t=Math.max(S.cut.t,IN_T-.9);});
update=function(dt){const was=S.st;if(S.st==='board'&&!S.dOpen){S.dW=(S.dW||0)+dt;if(!S.dS){S.dS=1;if(!auto)say('문을 열어 주세요 🚪',2);}S.bT=-dt;if(auto||S.dW>6)openDoor();}
 old.update(dt);if(!S)return;if(was==='board'&&S.st!=='board'){S.dOpen=false;S.dW=0;S.dS=0;tone(1318,.16,'sine',.08);tone(1046,.24,'sine',.08,0,.16);nz(.4,.07,420,.2);}
 const u=TRN.K.uD;if(u){const g=S.st==='board'&&S.dOpen?1:0;u.value+=cl(g-u.value,-dt*1.5,dt*1.3);}whine(S.v/S.LN.vmax,S.acc);};
/* 전동기 소리(속도에 따라 음이 계단처럼 올라감) */
let WO=null;function whine(r,a){if(!SAVE.sound||!AC||S.LN.train==='steam')return;try{if(!WO){const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='square';f.type='bandpass';f.Q.value=1.2;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(AC.destination);o.start();o2.start();WO={o,o2,f,g};}
 const st=r<.10?0:r<.22?1:r<.38?2:3,hz=st<3?[262,330,440][st]+r*200:300+r*620;const t=AC.currentTime;WO.o.frequency.setTargetAtTime(hz,t,.04);WO.o2.frequency.setTargetAtTime(hz*2.01,t,.04);WO.f.frequency.setTargetAtTime(hz*2.2,t,.05);WO.g.gain.setTargetAtTime(r>.01&&Math.abs(a)>.1?.018+.010*(1-r):r>.01?.004:0,t,.08);}catch(e){}}
engSet=(function(o){return function(r,t){o(r,t);if(WO&&mode!=='play')try{WO.g.gain.setTargetAtTime(0,AC.currentTime,.05);}catch(e){}};})(engSet);
cutStep=function(dt){const c=S.cut;c.t+=dt;if(c.k==='in'){if(!c.a){c.a=1;nz(3.2,.13,420);if(S.LN.train==='steam')horn();}if(c.t>ARR-.9&&!c.b){c.b=1;nz(1.1,.07,2600);}const dr=TRN.K.uD;if(dr)dr.value+=cl((c.t>ARR-.3&&c.t<IN_T-.7?1:0)-dr.value,-dt*1.5,dt*1.5);
  if(c.t>ARR){S.step-=dt;if(S.step<=0&&c.t<IN_T-1){S.step=.36;nz(.05,.09,320);}if(!c.d){c.d=1;tone(1046,.18,'sine',.09);tone(1318,.25,'sine',.09,0,.16);}}if(c.t>=IN_T){if(dr)dr.value=0;S.cut=null;say('왼쪽 속도 레버를 위로 올려요!',3);tone(1046,.2,'triangle',.1);}}
 else{if(!c.d){c.d=1;nz(.12,.1,500);}if(c.t>1.6&&!c.f){c.f=1;fx('win');for(let j=0;j<16;j++){P(S.pos+10+rnd()*6,(rnd()-.5)*6+2,2.5+rnd()*3,_p);puff(j%2?TEX.star:TEX.heart,_p.x,_p.y,_p.z,{l:1.8,vy:1.5+rnd()*2,s0:.35,s1:.9});}}if(c.t>=4.2&&mode==='play')finish();}};
start=(function(o){return function(i){VM=0;o(i);if(S.cut)say('기차가 들어와요! 🚆',2.6);CAMK='';};})(start);

/* ───────── 켜기 ───────── */
const load=()=>Promise.all([fetch(BASE+'actors.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}),fetch(BASE+'actors.json').then(r=>{if(!r.ok)throw 0;return r.json();}),...[['bed_con',1,1],['bedn_con',0,1],['bed_wood',1,1],['bedn_wood',0,1],['grass',0,1],['rock',0,1],['wave',0,1],['cloud',0,1],['leaf',1,0]].map(a=>img(...a))]);
/* 그림을 다 받은 뒤에만 새 화면으로 바꾼다. 못 받으면 예전 화면 그대로 */
const NEW={hT,mkChunk,mat,mkPerson,mkAnimal,label,mkLoco,mkExt,mkSky,buildWorld,view,fit,update,engSet,cutStep,start};
const swap=o=>{hT=o.hT;mkChunk=o.mkChunk;mat=o.mat;mkPerson=o.mkPerson;mkAnimal=o.mkAnimal;label=o.label;mkLoco=o.mkLoco;mkExt=o.mkExt;mkSky=o.mkSky;buildWorld=o.buildWorld;view=o.view;fit=o.fit;update=o.update;engSet=o.engSet;cutStep=o.cutStep;start=o.start;};swap(ORG);
function install(r){const [ab,info,bc,bnc,bw,bnw,gr,rk,wv,cl_,lf]=r;A={g:bin(ab),info:info,bed_con:bc,bedn_con:bnc,bed_wood:bw,bedn_wood:bnw,grass:gr,rock:rk,wave:wv,cloud:cl_,leaf:lf};
 disposeWorld();prep();SU.tCl.value=A.cloud;R.outputEncoding=T3.sRGBEncoding;R.toneMapping=T3.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;scene.fog=new T3.FogExp2(0xffffff,.002);
 sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);const c=sunL.shadow.camera;c.left=c.bottom=-44;c.right=c.top=44;c.near=5;c.far=210;c.updateProjectionMatrix();sunL.shadow.bias=-.0007;sunL.shadow.normalBias=.05;
 materials(A);protos();DOME=domeMat(false);weather();TEX.soft=ctex(128,128,(x)=>{for(let k=0;k<26;k++){const a=k*2.4,r=34*Math.sqrt(k/26),X=64+Math.cos(a)*r,Y=64+Math.sin(a)*r,g=x.createRadialGradient(X,Y,0,X,Y,26);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}});for(const k in TEX)if(k!=='soft'){TEX[k].encoding=T3.sRGBEncoding;TEX[k].needsUpdate=true;}
 thumb=(c,i)=>{const im=new Image();im.onload=()=>{c.width=336;c.height=198;c.getContext('2d').drawImage(im,0,0);};im.src=BASE+'th'+i+'.webp';};swap(NEW);buildWorld(0);demo=WD.L.st[0].x-4;fit();renderMenu();}
load().then(r=>{const go=()=>{if(mode!=='menu'){setTimeout(go,500);return;}try{install(r);}catch(e){console.error('train3d',e);}};go();}).catch(e=>console.warn('train3d 그림을 못 받음',e));
Object.assign(window.__train,{dbg:{get TRN(){return TRN;},get ONC(){return ONC;},SU,WU,Q,MT,G,setVM:v=>{VM=v;},ready:()=>!!A,rain:()=>rainK()}});
})();
