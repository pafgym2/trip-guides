/* 안전 지킴이 3D 공용 틀 (2026-12-19). 엘리베이터·불 3D 판이 함께 씀. (지진 판 quake3d.html은 따로 들어 있음)
   게임 쪽에서 S3.run(GAME) 을 부르면: 화면(HUD·말풍선·조이스틱·버튼·카드) 만들기, three.js 준비, 아이 만들기, 이동·충돌·카메라, 하트·시간·티켓·별 저장까지 해 줌.
   GAME = {id, title, icon, badge, bn, startDesc, how:[[아이콘,글]x3], note, learn:[...], build(S3), start(S3), update(dt,S3), camera?(S3), bounds:{zone:[x0,x1,z0,z1]}, camOff:{zone:[x,y,z]}} */
(function(){
'use strict';
const S3=window.S3={};
const $=id=>document.getElementById(id);
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
Object.assign(S3,{$,PI,rnd,clamp});

const CSS=`:root{--ink:#22263f;--red:#ef4b3f;--orange:#ff8a3c;--green:#2fbf71;--f-disp:"Jua","Apple SD Gothic Neo",system-ui,sans-serif;--f-body:"IBM Plex Sans KR","Apple SD Gothic Neo",system-ui,sans-serif}
*,*::before,*::after{box-sizing:border-box}[hidden]{display:none!important}
html,body{margin:0;height:100%;overflow:hidden;background:#1d2033;color:var(--ink);font-family:var(--f-body);-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;touch-action:none}
button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
#wrap{position:fixed;top:0;bottom:0;left:50%;transform:translateX(-50%);width:min(100vw,520px);overflow:hidden;background:#f6e7cf}
#gl{position:absolute;inset:0;width:100%;height:100%;display:block}
#hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 0;z-index:3;pointer-events:none}#hud>*{pointer-events:auto}
.x{border:0;background:#fff;border-radius:50%;width:38px;height:38px;font-size:16px;box-shadow:0 2px 0 rgba(0,0,0,.2);flex:none}
#hTitle{flex:1;min-width:0;font-family:var(--f-disp);font-size:17px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hMode{font-size:11px;font-weight:700;background:var(--green);color:#fff;border-radius:999px;padding:3px 9px}
#hHearts{font-size:21px;letter-spacing:1px;filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}
#say{position:absolute;left:10px;right:10px;top:calc(54px + env(safe-area-inset-top,0px));z-index:3;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
#say .who{font-size:30px;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.2))}
#sayTx{margin:0;flex:1;background:rgba(255,255,255,.95);border-radius:16px;padding:9px 12px;font-size:16px;line-height:1.45;font-weight:700;box-shadow:0 3px 0 rgba(0,0,0,.15)}
#sayTx.warn{background:#ffe3df;color:#b3261e}
#tbar{position:absolute;left:14px;right:14px;top:calc(46px + env(safe-area-inset-top,0px));height:7px;border-radius:4px;background:rgba(255,255,255,.5);overflow:hidden;z-index:3}
#tbar b{display:block;height:100%;width:100%;background:var(--green)}
#pad{position:absolute;left:0;right:0;bottom:0;top:0;z-index:2}
#joy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.22);border:3px solid rgba(255,255,255,.75);pointer-events:none;z-index:3}
#knob{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:#fff;box-shadow:0 3px 0 rgba(0,0,0,.25)}
#hint{position:absolute;left:0;right:0;bottom:calc(22px + env(safe-area-inset-bottom,0px));text-align:center;font-family:var(--f-disp);font-size:17px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.45);z-index:3;pointer-events:none;animation:bob 1.2s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-6px)}}
#act{position:absolute;right:14px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:4;border:0;border-radius:26px;padding:0 18px;min-width:150px;max-width:62%;height:92px;font-family:var(--f-disp);font-size:22px;line-height:1.2;color:#fff;background:#2f86e0;box-shadow:0 6px 0 #1d5ea8;touch-action:none}
#act.on{transform:translateY(4px);box-shadow:0 2px 0 #1d5ea8;background:#1d5ea8}
#act.wide{left:14px;right:14px;max-width:none;min-width:0}
#act.glow{animation:aglow .9s ease-in-out infinite alternate}
@keyframes aglow{to{box-shadow:0 6px 0 #1d5ea8,0 0 0 6px rgba(255,210,63,.9)}}
#meter{position:absolute;left:14px;right:14px;bottom:calc(126px + env(safe-area-inset-bottom,0px));height:22px;border-radius:999px;background:rgba(255,255,255,.6);overflow:hidden;z-index:4;box-shadow:0 2px 0 rgba(0,0,0,.15)}
#meter b{display:block;height:100%;width:0;background:linear-gradient(90deg,#5fd18e,#2fbf71)}
#meter.bad b{background:linear-gradient(90deg,#ffb23f,#ef4b3f)}
#choices{position:absolute;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:5;display:flex;flex-direction:column;gap:8px}
#choices button{display:flex;align-items:center;gap:10px;border:3px solid rgba(34,38,63,.12);background:#fff;border-radius:18px;padding:11px 12px;text-align:left;font-size:16px;font-weight:700;line-height:1.35;box-shadow:0 4px 0 rgba(34,38,63,.18)}
#choices button.glow{animation:cglow 1s ease-in-out infinite alternate}
@keyframes cglow{to{box-shadow:0 0 0 4px #fff,0 0 18px 8px rgba(255,210,63,1)}}
#choices button.done{opacity:.4;border-color:var(--green)}
#breath{position:absolute;left:50%;bottom:calc(40px + env(safe-area-inset-bottom,0px));width:150px;height:150px;margin-left:-75px;border-radius:50%;border:0;z-index:5;background:radial-gradient(circle at 40% 35%,#bfe9ff,#58b7f0);box-shadow:0 0 0 6px #fff,0 6px 0 6px rgba(0,0,0,.12);font-family:var(--f-disp);font-size:24px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.25)}
#toast{position:absolute;left:50%;top:38%;transform:translateX(-50%);font-family:var(--f-disp);font-size:34px;color:#fff;white-space:nowrap;text-shadow:0 3px 0 rgba(0,0,0,.35),0 0 16px rgba(47,191,113,.9);opacity:0;pointer-events:none;z-index:5}
#toast.bad{text-shadow:0 3px 0 rgba(0,0,0,.35),0 0 16px rgba(239,75,63,.95)}
#toast.show{animation:pop 1.1s ease-out forwards}
@keyframes pop{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}20%{opacity:1;transform:translate(-50%,0) scale(1.12)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-30px)}}
#flash{position:absolute;inset:0;background:rgba(255,60,40,.35);opacity:0;pointer-events:none;z-index:4;transition:opacity .3s}
#fade{position:absolute;inset:0;background:#fff8ec;opacity:0;pointer-events:none;z-index:6;transition:opacity .45s}
.ov{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;justify-content:flex-end;padding:14px 12px calc(16px + env(safe-area-inset-bottom,0px));background:rgba(20,22,40,.5)}
.card{background:#fff;border-radius:24px;padding:18px 16px;display:flex;flex-direction:column;gap:10px;animation:up .25s ease-out;max-height:100%;overflow:auto}
@keyframes up{from{transform:translateY(40px);opacity:0}}
.card h2,.card h3{margin:0;font-family:var(--f-disp);font-weight:400}.card h2{font-size:30px;text-align:center}.card h3{font-size:26px}
.card p{margin:0;font-size:16px;line-height:1.55;font-weight:700}
.card.bad h3{color:var(--red)}.card.good h3{color:var(--green)}
.big{border:0;border-radius:20px;padding:15px;font-family:var(--f-disp);font-size:23px;color:#fff;background:var(--orange);box-shadow:0 5px 0 #c55f1c}
.big:active{transform:translateY(3px);box-shadow:0 2px 0 #c55f1c}
.ghost{border:3px solid rgba(34,38,63,.14);background:#fff;border-radius:16px;padding:11px;font-family:var(--f-disp);font-size:18px}
.seg{display:flex;gap:8px}.seg button{flex:1;border:3px solid rgba(34,38,63,.12);background:#fff;border-radius:16px;padding:8px 6px;font-family:var(--f-disp);font-size:19px}
.seg button small{display:block;font-family:var(--f-body);font-size:11px;color:#7a7f96;font-weight:500}
.seg button[aria-pressed="true"]{border-color:var(--orange);background:#fff1e2;box-shadow:0 3px 0 var(--orange)}
.how{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;text-align:center;font-size:12.5px;font-weight:700;line-height:1.3}
.how span{background:#fff4e3;border-radius:14px;padding:8px 4px}.how i{display:block;font-style:normal;font-size:26px}
.note{font-size:11.5px;color:#7a7f96;text-align:center;line-height:1.5;margin:0}
#eStars{font-size:44px;text-align:center;letter-spacing:4px}
#eLearn{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
#eLearn li{font-size:14px;line-height:1.45;padding-left:22px;position:relative;font-weight:700}
#eLearn li::before{content:"✅";position:absolute;left:0;font-size:13px}
#vig{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at center,rgba(255,40,20,0) 45%,rgba(255,40,20,.55) 80%,rgba(200,0,0,.85) 100%)}
#choices button .n{flex:none;width:28px;height:28px;border-radius:50%;background:#2f86e0;color:#fff;font-family:var(--f-disp);font-size:17px;display:flex;align-items:center;justify-content:center}
#nogl{position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#fff8ec;font-weight:700}`;

function html(g){return `<canvas id="gl"></canvas>
<div id="hud"><button class="x" id="bQuit" aria-label="그만하기">✕</button><span id="hTitle">${g.icon} ${g.title}</span><span id="hMode" hidden>연습</span><span id="hHearts"></span></div>
<div id="tbar" hidden><b id="tb"></b></div>
<div id="say" hidden><span class="who" id="sayWho">${g.who||'👩‍🚒'}</span><p id="sayTx"></p></div>
<div id="pad"></div><div id="joy" hidden><div id="knob"></div></div>
<div id="hint" hidden>👆 화면을 끌어서 움직여요</div>
<div id="meter" hidden><b id="mb"></b></div>
<button id="act" hidden></button><div id="choices" hidden></div><button id="breath" hidden>후~</button>
<div id="vig"></div><div id="toast"></div><div id="flash"></div><div id="fade"></div>
<div class="ov" id="ovStart"><div class="card"><h2>${g.icon} ${g.title}</h2><p style="text-align:center">${g.startDesc}</p>
  <div class="how">${g.how.map(h=>`<span><i>${h[0]}</i>${h[1]}</span>`).join('')}</div>
  <div class="seg" id="segMode"><button data-v="go">🏆 도전<small>하트 3개 · 시간 제한</small></button><button data-v="prac">📘 연습<small>화살표 안내 · 하트 없음</small></button></div>
  <button class="big" id="bStart">훈련 시작!</button><button class="ghost" id="bMenu">← 훈련 목록</button><p class="note">${g.note}</p></div></div>
<div class="ov" id="ovCard" hidden><div class="card" id="cCard"><h3 id="cH"></h3><p id="cP"></p><button class="big" id="cB">계속</button><button class="ghost" id="cB2" hidden></button></div></div>
<div class="ov" id="ovEnd" hidden><div class="card"><h2 id="eTitle"></h2><div id="eStars"></div><p id="eMsg" style="text-align:center"></p><ul id="eLearn"></ul>
  <button class="big" id="eAgain">다시 하기</button><button class="ghost" id="eMenu">훈련 목록으로</button></div></div>
<div id="nogl" hidden>이 기기에서는 3D 화면을 열 수 없어요.<br><a href="safety.html">훈련 목록으로 돌아가기</a></div>`;}

/* 저장 */
const KEY='mongfam_safety_v1',Q=new URLSearchParams(location.search);
const SAVE=(()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY));}catch(e){}return Object.assign({who:'b',mode:'go',sound:true,stars:{},plays:0},s||{});})();
S3.SAVE=SAVE;S3.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SAVE));}catch(e){}};
S3.WHO=(Q.get('who')||SAVE.who)==='g'?'g':'b';
S3.MODE=(Q.get('mode')||SAVE.mode)==='prac'?'prac':'go';
S3.prac=()=>S3.MODE==='prac';
const toMenu=()=>{location.href='safety.html';};

/* 소리 */
let AC=null;
function ac(){if(!SAVE.sound)return null;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();}catch(e){AC=null;}return AC;}
function tone(f,d,type='sine',v=.14,at=0){const a=ac();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05);}
const zz=n=>{if(SAVE.sound&&window.MongFx&&MongFx.sfx){MongFx.sfx(n);return true;}return false;};
S3.tone=tone;S3.ac=ac;
S3.S={good(){zz('coin')||(tone(880,.12,'triangle'),tone(1320,.18,'triangle',.14,.1));},bad(){zz('deny')||tone(200,.35,'square',.08);},
  thud(){tone(rnd(140,220),.12,'triangle',.12);tone(70,.18,'sine',.16);},win(){zz('win')||[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.14,i*.13));},
  bell(){tone(1480,.5,'triangle',.14);tone(1480,.5,'triangle',.12,.35);},knock(){tone(160,.08,'square',.12);tone(120,.1,'sine',.2,.02);},
  alarm(){for(let i=0;i<3;i++){tone(1250,.13,'square',.05,i*.3);tone(950,.13,'square',.05,i*.3+.15);}},
  splash(){for(let i=0;i<6;i++)tone(rnd(900,1800),.06,'sine',.04,i*.04);},tick(){tone(1000,.04,'square',.04);}};

/* three.js 도우미 */
let R,scene,cam,hemi,sun;const MC={},GC={};
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
function mat(c,o={}){const k=c+JSON.stringify(o);if(MC[k])return MC[k];const oo=Object.assign({},o);delete oo.emissive;const m=new THREE.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.72,metalness:0},oo));if(o.emissive)m.emissive=lin(o.emissive);return MC[k]=m;}
function add(geo,m,x=0,y=0,z=0,par,o={}){par=par||scene;const me=new THREE.Mesh(geo,typeof m==='string'?mat(m):m);me.position.set(x,y,z);if(o.rx)me.rotation.x=o.rx;if(o.ry)me.rotation.y=o.ry;if(o.rz)me.rotation.z=o.rz;if(o.s)Array.isArray(o.s)?me.scale.set(...o.s):me.scale.setScalar(o.s);me.castShadow=o.cast!==false;me.receiveShadow=true;par.add(me);return me;}
function rbox(w,h,d,r=.04){const k=[w,h,d,r].join();if(GC[k])return GC[k];const b=Math.max(.001,Math.min(r,d/2,w/2,h/2)*.98);const w2=w-2*b,h2=h-2*b;const rr=Math.max(.0005,Math.min(r-b,w2/2,h2/2)*.98);
  const x=w2/2,y=h2/2,s=new THREE.Shape();s.moveTo(-x+rr,-y);s.lineTo(x-rr,-y);s.absarc(x-rr,-y+rr,rr,-PI/2,0);s.lineTo(x,y-rr);s.absarc(x-rr,y-rr,rr,0,PI/2);s.lineTo(-x+rr,y);s.absarc(-x+rr,y-rr,rr,PI/2,PI);s.lineTo(-x,-y+rr);s.absarc(-x+rr,-y+rr,rr,PI,PI*1.5);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:5});g.translate(0,0,-Math.max(.0005,d-2*b)/2);g.computeVertexNormals();return GC[k]=g;}
const box=(w,h,d)=>GC['b'+[w,h,d]]||(GC['b'+[w,h,d]]=new THREE.BoxGeometry(w,h,d));
const cyl=(a,b,h,n=20)=>GC['c'+[a,b,h,n]]||(GC['c'+[a,b,h,n]]=new THREE.CylinderGeometry(a,b,h,n));
const sph=(r,w=24,h=16)=>GC['s'+[r,w,h]]||(GC['s'+[r,w,h]]=new THREE.SphereGeometry(r,w,h));
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
const texMat=(t,o={})=>new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.8},o));
function signTex(text,bg,fg,w=256,h=96,size=50){return canvasTex(w,h,(c)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='bold '+size+'px "Jua",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h/2+3);});}
Object.assign(S3,{lin,mat,add,rbox,box,cyl,sph,canvasTex,texMat,signTex});

/* 아이(사람) 만들기 */
function makeKid(o){const root=new THREE.Group(),inner=new THREE.Group();root.add(inner);
  const skin=mat('#ffd9c0',{roughness:.6}),shirt=mat(o.shirt,{roughness:.8}),pants=mat(o.pants||'#3b4a6b'),hairM=mat(o.hair||'#3a2a22',{roughness:.55});
  const legs=[],arms=[];
  for(const s of[-1,1]){const lg=new THREE.Group();lg.position.set(s*.085,.42,0);inner.add(lg);add(cyl(.065,.06,.36,12),pants,0,-.18,0,lg);add(rbox(.12,.08,.2,.035),o.shoe||'#ffffff',0,-.38,.035,lg);legs.push(lg);}
  add(cyl(.17,.19,.16,18),pants,0,.47,0,inner);
  const body=add(sph(.2,24,16),shirt,0,.64,0,inner,{s:[1.05,1.15,.9]});
  for(const s of[-1,1]){const ag=new THREE.Group();ag.position.set(s*.22,.76,0);inner.add(ag);add(cyl(.055,.05,.3,10),shirt,0,-.13,0,ag);add(sph(.058,12,10),skin,0,-.3,0,ag);ag.rotation.z=s*.12;arms.push(ag);}
  const head=new THREE.Group();head.position.set(0,1.02,0);inner.add(head);
  add(sph(.27,32,24),skin,0,0,0,head);
  if(o.helmet){add(new THREE.SphereGeometry(.3,32,20,0,PI*2,0,PI*.5),mat(o.helmet,{roughness:.35}),0,.03,0,head,{rx:-.1});add(cyl(.36,.36,.03,28),mat(o.helmet,{roughness:.35}),0,.03,.03,head,{rx:-.1});}
  else add(new THREE.SphereGeometry(.285,32,20,0,PI*2,0,PI*.52),hairM,0,.02,-.02,head,{rx:-.28});
  if(o.girl&&!o.helmet){for(const s of[-1,1]){add(sph(.1,16,12),hairM,s*.27,-.04,-.08,head);add(sph(.045,10,8),mat('#ff5d8f'),s*.24,.06,-.04,head);}}
  else if(!o.helmet)add(sph(.07,12,10),hairM,.06,.27,.08,head);
  const eyeM=mat('#17182b',{roughness:.3}),whiteM=new THREE.MeshBasicMaterial({color:0xffffff});
  for(const s of[-1,1]){add(sph(.034,12,10),eyeM,s*.095,.01,.25,head,{s:[1,1.25,.6],cast:false});add(sph(.011,6,6),whiteM,s*.095+.012,.03,.276,head,{cast:false});add(sph(.045,12,8),mat('#ff9aa2',{roughness:.9}),s*.155,-.07,.215,head,{s:[1,.6,.4],cast:false});}
  add(new THREE.TorusGeometry(.035,.009,6,12,PI),mat('#8a3030'),0,-.08,.255,head,{rz:PI,cast:false});
  const towel=add(rbox(.34,.14,.12,.04),mat('#dff2ff',{roughness:.9}),0,-.08,.25,head,{cast:false});towel.visible=false;
  if(o.stripe)add(cyl(.215,.215,.05,20),mat(o.stripe,{emissive:o.stripe,emissiveIntensity:.3}),0,.6,0,inner,{s:[1.05,1,.9]});
  const kid={root,inner,legs,arms,head,body,towel,walk:0,crouch:0,sit:0,lie:0,armUp:0,
    pose(dt,speed){if(this.lie){inner.rotation.set(this.roll||0,0,PI/2);inner.position.set(0,.2,0);legs.forEach(l=>l.rotation.x=0);arms.forEach((a,i)=>{a.rotation.x=-2.9;a.rotation.z=(i?1:-1)*.25;});head.rotation.x=0;return;}
      inner.rotation.z=0;inner.position.x=0;inner.position.z=0;this.walk+=speed*dt*9;const sw=Math.sin(this.walk)*Math.min(1,speed*.6);const c=this.crouch,st=this.sit;
      inner.position.y=-.4*c-.22*st+Math.abs(Math.sin(this.walk))*.03*Math.min(1,speed);inner.rotation.x=.35*c;
      legs.forEach((l,i)=>{l.rotation.x=(i?sw:-sw)*(1-c)*(1-st)-1.25*c-1.45*st;});
      arms.forEach((a,i)=>{a.rotation.x=this.armUp&&i===1?-2.7:((i?-sw:sw)*.9*(1-c)-2.2*c-.5*st);a.rotation.z=(i?1:-1)*(.12+.35*c);});
      head.rotation.x=-.25*c;}};
  root.scale.setScalar(o.scale||.78);return kid;}
S3.makeKid=makeKid;

/* 상태 */
let GAME=null;const Z={};const solids={};
Object.assign(S3,{phase:'ready',hearts:3,T:0,tPhase:0,zone:'',paused:true,invul:0,holdOn:false,canMove:false,speedMul:1,danger:0,warned:{},Z,solids});
S3.addZone=function(name){const g=new THREE.Group();scene.add(g);Z[name]=g;solids[name]=[];g.visible=false;return g;};
S3.solid=function(z,x,zz,hw,hd,extra){const s=Object.assign({x,z:zz,hw,hd},extra||{});solids[z].push(s);return s;};
S3.setZone=function(z,o={}){S3.zone=z;for(const k in Z)Z[k].visible=k===z;scene.background=lin(o.bg||'#f3e3c8');scene.fog=o.fog?new THREE.Fog(lin(o.fog[0]),o.fog[1],o.fog[2]):null;hemi.intensity=o.hemi||.85;sun.intensity=o.sun||.95;hemi.color.copy(lin('#fff7ea'));};
S3.setPhase=function(p){S3.phase=p;S3.tPhase=0;};
S3.hud=function(){$('hHearts').textContent=S3.prac()?'':'❤️'.repeat(Math.max(0,S3.hearts))+'🤍'.repeat(3-Math.max(0,S3.hearts));$('hMode').hidden=!S3.prac();};
let lastSay='';S3.say=function(t,warn){if(t===lastSay&&!!warn===$('sayTx').classList.contains('warn'))return;lastSay=t;(window.MongVoice||{speak(){},queue(){},unlock(){},mount(){}}).speak(t);$('say').hidden=false;$('sayTx').textContent=t;$('sayTx').classList.toggle('warn',!!warn);};
S3.sayWho=function(e){$('sayWho').textContent=e;};
S3.toast=function(t,bad){const e=$('toast');e.textContent=t;e.className=bad?'bad':'';void e.offsetWidth;e.className=(bad?'bad ':'')+'show';};
S3.flash=function(){const f=$('flash');f.style.opacity=1;setTimeout(()=>f.style.opacity=0,180);};
S3.card=function(k,h,p,btn,cb,btn2,cb2){S3.paused=true;S3.holdOn=false;$('act').classList.remove('on');$('cCard').className='card '+(k||'');$('cH').textContent=h;$('cP').textContent=p;$('cB').textContent=btn;$('ovCard').hidden=false;(window.MongVoice||{speak(){},queue(){},unlock(){},mount(){}}).speak(h+'. '+p,{force:true});
  $('cB').onclick=()=>{$('ovCard').hidden=true;S3.paused=false;last=performance.now();const bf=lastSay;cb&&cb();if(lastSay&&lastSay===bf&&S3.phase!=='end')(window.MongVoice&&MongVoice.speak(lastSay,{force:true}));};
  $('cB2').hidden=!btn2;if(btn2){$('cB2').textContent=btn2;$('cB2').onclick=()=>{$('ovCard').hidden=true;S3.paused=false;cb2&&cb2();};}};
S3.fadeTo=function(fn){const f=$('fade');S3.paused=true;f.style.opacity=1;setTimeout(()=>{fn();snapCam();f.style.opacity=0;setTimeout(()=>{S3.paused=false;last=performance.now();},250);},480);};
let actCfg={};S3.actBtn=function(label,o={}){const b=$('act');actCfg=o;S3.holdOn=false;b.classList.remove('on');if(!label){b.hidden=true;return;}if(o.speak!==false&&b.textContent!==label)(window.MongVoice||{speak(){},queue(){},unlock(){},mount(){}}).queue('파란 버튼, '+label);b.hidden=false;b.textContent=label;b.classList.toggle('wide',!!o.wide);b.classList.toggle('glow',!!o.glow);};
S3.meter=function(v,bad){const m=$('meter');if(v===null){m.hidden=true;return;}m.hidden=false;m.classList.toggle('bad',!!bad);$('mb').style.width=clamp(v,0,1)*100+'%';};
S3.choices=function(list,o={}){const c=$('choices');if(!list){c.hidden=true;c.innerHTML='';return;}c.hidden=false;c.innerHTML='';
  const NUM=['첫 번째','두 번째','세 번째','네 번째'];(o.noShuffle?list:list.slice().sort(()=>Math.random()-.5)).forEach((it,i)=>{const b=document.createElement('button');b.innerHTML='<span class="n">'+(i+1)+'</span><span>'+it.t+'</span>';(window.MongVoice||{speak(){},queue(){},unlock(){},mount(){}}).queue(NUM[i]+', '+it.t);if(S3.prac()&&it.glow)b.classList.add('glow');b.onclick=()=>{if(S3.paused)return;it.cb(b);};c.appendChild(b);it.el=b;});};
let tMax=0,tLeft=0,tOut=null;
S3.startTimer=function(sec,onOut){if(S3.prac()){S3.stopTimer();return;}tMax=tLeft=sec;tOut=onOut;$('tbar').hidden=false;};
S3.stopTimer=function(){tMax=0;$('tbar').hidden=true;};
S3.resetTimer=function(){tLeft=tMax;};
let breathCfg=null,vigL=0,vigP=1;S3.vig=function(l,pulse){vigL=l;vigP=pulse===undefined?1:pulse;if(!l)$('vig').style.opacity=0;};
S3.breath=function(n,done){const b=$('breath');if(!n){b.hidden=true;breathCfg=null;return;}breathCfg={n,c:0,done,t:0};b.hidden=false;};
function breathK(){return .5+.5*Math.sin(breathCfg.t*PI*2/3.2-PI/2);}

/* 실수·끝 */
S3.wrong=function(why,after){S3.S.bad();S3.flash();if(S3.prac()){S3.card('bad','앗! 위험해요',why,'다시 해 보기',after);return;}
  S3.hearts--;S3.hud();if(S3.hearts<=0){S3.lose(why);return;}S3.card('bad','앗! 위험해요',why,'다시 해 보기',after);};
S3.lose=function(why){S3.hearts=0;S3.hud();S3.card('bad','하트가 다 없어졌어요',why+' 연습 모드로 먼저 해 보면 쉬워요!','다시 도전',()=>begin(),'📘 연습 모드로',()=>{S3.MODE='prac';SAVE.mode='prac';S3.save();renderSeg();begin();});};
S3.finish=function(){S3.setPhase('end');S3.paused=true;S3.actBtn(null);S3.choices(null);S3.breath(0);S3.meter(null);$('hint').hidden=true;S3.stopTimer();
  const n=S3.prac()?0:Math.max(1,S3.hearts);
  if(!S3.prac()){SAVE.plays=(SAVE.plays|0)+1;if(n>(SAVE.stars[GAME.id]|0))SAVE.stars[GAME.id]=n;S3.save();}
  S3.S.win();try{window.MongFx&&MongFx.confetti&&MongFx.confetti(n===3?240:140);}catch(e){}
  $('eTitle').textContent=S3.prac()?'연습 끝! 👏':'구조 성공! 🎉';
  $('eStars').innerHTML=S3.prac()?'📘':'⭐'.repeat(n)+'<span style="opacity:.25">'+'⭐'.repeat(3-n)+'</span>';
  $('eMsg').textContent=S3.prac()?'이제 🏆 도전 모드로 해 봐요!':(n===3?GAME.badge+' '+GAME.bn+'! 하나도 안 틀리고 완벽해요!':GAME.badge+' '+GAME.bn+' 배지를 받았어요!');
  $('eLearn').innerHTML=GAME.learn.map(t=>`<li>${t}</li>`).join('');$('ovEnd').hidden=false;S3.vig(0);(window.MongVoice||{speak(){},queue(){},unlock(){},mount(){}}).speak($('eTitle').textContent+' '+$('eMsg').textContent+' 오늘 배운 것. '+GAME.learn.join('. '),{force:true});};

/* 안내 화살표 */
let arrow;S3.arrowAt=function(x,y,z){if(x===null){arrow.visible=false;return;}arrow.visible=true;arrow.position.set(x,y+Math.sin(S3.T*5)*.12,z);};

/* 조작 */
const joy={on:false,id:null,ox:0,oy:0,dx:0,dy:0};const keys={};S3.joy=joy;
const raycaster=new (window.THREE?THREE.Raycaster:Object)();
S3.pick=function(e,objs){const r=$('wrap').getBoundingClientRect();const v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));raycaster.setFromCamera(v,cam);const h=raycaster.intersectObjects(objs,true);return h.length?h[0].object:null;};

/* 충돌 */
const P=new THREE.Vector3();S3.P=P;
function collide(r){for(const s of solids[S3.zone]||[]){if(s.off)continue;const cx=clamp(P.x,s.x-s.hw,s.x+s.hw),cz=clamp(P.z,s.z-s.hd,s.z+s.hd);let dx=P.x-cx,dz=P.z-cz;const d=Math.hypot(dx,dz);
    if(d<r){if(s.onTouch&&s.onTouch())continue;if(d<1e-4){P.z=s.z+s.hd+r;continue;}P.x=cx+dx/d*r;P.z=cz+dz/d*r;}}}

/* 카메라 */
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();
function camTarget(){const c=GAME.camera&&GAME.camera(S3);if(c){camPos.set(...c.pos);camLook.set(...c.look);return;}
  const o=GAME.camOff[S3.zone]||[0,7,7];camPos.set(P.x+o[0],o[1],P.z+o[2]);camLook.set(P.x,.5,P.z-1);if(GAME.camClamp){GAME.camClamp(camPos,camLook,S3);}}
function snapCam(){camTarget();cam.position.copy(camPos);cam.lookAt(camLook);}
S3.snapCam=snapCam;S3.shake=0;

/* 진행 */
let last=performance.now();
function begin(){S3.vig(0);lastSay='';S3.hearts=3;S3.warned={};S3.danger=0;S3.invul=0;S3.speedMul=1;S3.actBtn(null);S3.choices(null);S3.breath(0);S3.meter(null);S3.stopTimer();
  $('ovStart').hidden=true;$('ovEnd').hidden=true;$('hint').hidden=false;S3.hud();GAME.start(S3);snapCam();S3.paused=false;last=performance.now();}
S3.begin=begin;
function update(dt){S3.T+=dt;S3.tPhase+=dt;if(S3.invul>0)S3.invul-=dt;
  let mx=joy.dx,mz=joy.dy;if(keys.ArrowLeft||keys.a)mx=-1;if(keys.ArrowRight||keys.d)mx=1;if(keys.ArrowUp||keys.w)mz=-1;if(keys.ArrowDown||keys.s)mz=1;
  let sp=0;const kid=S3.kid;
  if(S3.canMove&&(mx||mz)){const m=Math.min(1,Math.hypot(mx,mz)),L=Math.hypot(mx,mz)||1;const ux=mx/L,uz=mz/L,sMax=2.6*S3.speedMul;
    P.x+=ux*m*sMax*dt;P.z+=uz*m*sMax*dt;sp=m*sMax;let dyw=Math.atan2(ux,uz)-kid.root.rotation.y;dyw=Math.atan2(Math.sin(dyw),Math.cos(dyw));kid.root.rotation.y+=dyw*Math.min(1,dt*12);}
  S3.moving=sp>.2;
  if(S3.canMove){const b=GAME.bounds[S3.zone];if(b){P.x=clamp(P.x,b[0],b[1]);P.z=clamp(P.z,b[2],b[3]);}collide(.3);}
  kid.pose(dt,sp);
  if(tMax){tLeft-=dt;$('tb').style.width=Math.max(0,tLeft/tMax*100)+'%';$('tb').style.background=tLeft<tMax*.3?'#ef4b3f':tLeft<tMax*.6?'#ffb23f':'#2fbf71';if(tLeft<=0){tLeft=tMax;tOut&&tOut();}}
  if(breathCfg){breathCfg.t+=dt;const k=breathK(),b=$('breath');b.style.transform='scale('+(.65+.35*k)+')';b.textContent=k>.75?'지금!':'후~';}
  if(vigL>0)$('vig').style.opacity=Math.min(1,vigL*1.3*(1-vigP*.28+vigP*.28*Math.sin(S3.T*7))).toFixed(3);
  GAME.update(dt,S3);}
function render(dt){camTarget();cam.position.lerp(camPos,Math.min(1,dt*4));const look=camLook.clone();
  if(S3.shake>.01){const a=S3.shake,t=S3.T;cam.position.x+=(Math.sin(t*31)*.09+Math.sin(t*13)*.06)*a;cam.position.y+=Math.sin(t*27)*.07*a;cam.position.z+=Math.sin(t*23)*.05*a;look.x+=Math.sin(t*19)*.05*a;}
  cam.lookAt(look);if(S3.shake>.01)cam.rotateZ(Math.sin(S3.T*17)*.035*S3.shake);sun.position.set(P.x+4,11,P.z+6);sun.target.position.set(P.x,0,P.z);R.render(scene,cam);}
function resize(){const w=$('wrap').clientWidth,h=$('wrap').clientHeight;R.setPixelRatio(Math.min(1.75,devicePixelRatio||1));R.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<.6?54:46;cam.updateProjectionMatrix();}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!S3.paused)update(dt);render(dt);requestAnimationFrame(frame);}
function renderSeg(){document.querySelectorAll('#segMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S3.MODE));S3.hud();}

S3.run=function(game){GAME=game;
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const wrap=$('wrap');wrap.innerHTML=html(game);
  try{R=window.THREE&&new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});}catch(e){R=null;}
  if(!R){$('nogl').hidden=false;$('ovStart').hidden=true;return;}
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();S3.scene=scene;cam=new THREE.PerspectiveCamera(52,1,.05,160);S3.cam=cam;
  hemi=new THREE.HemisphereLight(lin('#fff7ea'),lin('#a9835a'),.85);scene.add(hemi);
  sun=new THREE.DirectionalLight(lin('#fff0d4'),.95);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);S3.hemi=hemi;S3.sun=sun;
  const arT=canvasTex(128,160,(c)=>{c.fillStyle='#ffd23f';c.strokeStyle='#c27a00';c.lineWidth=8;c.beginPath();c.moveTo(40,10);c.lineTo(88,10);c.lineTo(88,80);c.lineTo(118,80);c.lineTo(64,150);c.lineTo(10,80);c.lineTo(40,80);c.closePath();c.fill();c.stroke();});
  arrow=new THREE.Sprite(new THREE.SpriteMaterial({map:arT,depthTest:false,transparent:true}));arrow.scale.set(.5,.62,1);arrow.renderOrder=9;arrow.visible=false;scene.add(arrow);
  S3.kid=makeKid({shirt:S3.WHO==='g'?'#ff6fa3':'#2f86e0',girl:S3.WHO==='g'});scene.add(S3.kid.root);Object.defineProperty(S3.kid.root,'position',{value:P});
  game.build(S3);
  /* 조작 연결 */
  const pad=$('pad');
  pad.addEventListener('pointerdown',e=>{if(S3.paused)return;ac();if(game.onTap&&game.onTap(e,S3))return;if(!S3.canMove)return;joy.on=true;joy.id=e.pointerId;const r=wrap.getBoundingClientRect();joy.ox=e.clientX-r.left;joy.oy=e.clientY-r.top;joy.dx=joy.dy=0;const j=$('joy');j.hidden=false;j.style.left=joy.ox+'px';j.style.top=joy.oy+'px';$('knob').style.transform='';try{pad.setPointerCapture(e.pointerId);}catch(_){}$('hint').hidden=true;});
  pad.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;const r=wrap.getBoundingClientRect();let dx=e.clientX-r.left-joy.ox,dy=e.clientY-r.top-joy.oy;const m=Math.hypot(dx,dy),M=52;if(m>M){dx*=M/m;dy*=M/m;}joy.dx=dx/M;joy.dy=dy/M;$('knob').style.transform=`translate(${dx}px,${dy}px)`;});
  const joyEnd=e=>{if(e.pointerId!==joy.id)return;joy.on=false;joy.dx=joy.dy=0;$('joy').hidden=true;};pad.addEventListener('pointerup',joyEnd);pad.addEventListener('pointercancel',joyEnd);
  addEventListener('keydown',e=>{keys[e.key]=1;if(e.key===' '&&actCfg.hold)S3.holdOn=true;});addEventListener('keyup',e=>{keys[e.key]=0;if(e.key===' ')S3.holdOn=false;});
  const act=$('act');
  act.addEventListener('pointerdown',e=>{e.preventDefault();ac();if(S3.paused)return;if(actCfg.hold){S3.holdOn=true;act.classList.add('on');try{act.setPointerCapture(e.pointerId);}catch(_){}}else if(actCfg.toggle){actCfg.toggle();}else if(actCfg.onPress){act.classList.add('on');setTimeout(()=>act.classList.remove('on'),120);actCfg.onPress();}});
  const actOff=()=>{if(actCfg.hold){S3.holdOn=false;act.classList.remove('on');}};act.addEventListener('pointerup',actOff);act.addEventListener('pointercancel',actOff);act.addEventListener('lostpointercapture',actOff);
  $('breath').addEventListener('click',()=>{if(!breathCfg||S3.paused)return;if(breathK()>.75){breathCfg.c++;S3.S.good();S3.toast('숨 크게~ 후!');if(breathCfg.c>=breathCfg.n){const d=breathCfg.done;S3.breath(0);setTimeout(d,400);}}else{S3.S.tick();S3.say('천천히~ 원이 커질 때 눌러요. ('+breathCfg.c+'/'+breathCfg.n+')');}});
  $('segMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;S3.MODE=b.dataset.v;SAVE.mode=S3.MODE;S3.save();renderSeg();};renderSeg();
  (window.MongVoice||{speak(){},queue(){},unlock(){},mount(){}}).mount($('hud'),$('hHearts'));
  $('bStart').onclick=()=>{ac();(window.MongVoice||{speak(){},queue(){},unlock(){},mount(){}}).unlock();if(!S3.prac()&&window.MongGate&&!MongGate.pass){MongGate.play(()=>{MongGate.pass=1;try{begin();}finally{MongGate.pass=0;}});return;}begin();};
  $('bMenu').onclick=toMenu;$('bQuit').onclick=toMenu;$('eMenu').onclick=toMenu;$('eAgain').onclick=()=>{$('ovEnd').hidden=true;$('ovStart').hidden=false;};
  addEventListener('resize',resize);resize();
  if(game.preview)game.preview(S3);snapCam();requestAnimationFrame(frame);
  window.__s={S3,update,render(){snapCam();render(.016);},setJoy(x,y){joy.dx=x;joy.dy=y;},closeCard(){if(!$('ovCard').hidden)$('cB').click();},
    act(){const b=$('act');if(b.hidden)return false;if(actCfg.hold){S3.holdOn=true;return 'hold';}if(actCfg.toggle){actCfg.toggle();return 'toggle';}actCfg.onPress&&actCfg.onPress();return true;},
    choose(i){const bs=[...document.querySelectorAll('#choices button')];bs[i]&&bs[i].click();return bs.map(b=>b.textContent);},
    breathe(){if(!breathCfg)return;breathCfg.t=Math.ceil(breathCfg.t/3.2)*3.2+1.6;$('breath').click();}};
};
})();
