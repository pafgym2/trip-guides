/* 몽팸 그림 찾기 — 그림 그리기 모음 (v1, 2026-12-24)
   외부 그림·사진 없이 전부 코드로 그려요. 물건 하나는 가운데(0,0) 기준 ±50 칸 안에 그려요.
   SpotArt.draw(ctx, obj) / SpotArt.bg(ctx, scene) / SpotArt.T(종류 표) / SpotArt.TH(그림 주제 표) */
(function(){
'use strict';
const TAU=Math.PI*2,INK='#3b2a1c';
let g=null,LW=2.4;
function RNG(seed){let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
  f.r=(x,y)=>x+f()*(y-x);f.i=(x,y)=>Math.floor(x+f()*(y-x+1));f.p=arr=>arr[Math.floor(f()*arr.length)];
  f.sh=arr=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(f()*(i+1));const t=arr[i];arr[i]=arr[j];arr[j]=t;}return arr;};return f;}
function hx(c){c=String(c).replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255];}
function toHex(a){return'#'+a.map(v=>('0'+Math.max(0,Math.min(255,Math.round(v))).toString(16)).slice(-2)).join('');}
function sh(c,k){const a=hx(c),t=k>0?255:0,m=Math.abs(k);return toHex(a.map(v=>v+(t-v)*m));}
function mix(a,b,t){const x=hx(a),y=hx(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t));}
/* ---------- 붓 ---------- */
function st(m){g.lineWidth=LW*(m||1);g.strokeStyle=INK;g.lineJoin='round';g.lineCap='round';g.stroke();}
function fl(f){if(f){g.fillStyle=f;g.fill();}}
function C(x,y,r,f,m){g.beginPath();g.arc(x,y,r,0,TAU);fl(f);if(m!==0)st(m);}
function E(x,y,rx,ry,f,a,m){g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,TAU);fl(f);if(m!==0)st(m);}
function rrp(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function R(x,y,w,h,r,f,m){rrp(x,y,w,h,r);fl(f);if(m!==0)st(m);}
function P(p,f,m,open){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);if(!open)g.closePath();fl(f);if(m!==0)st(m);}
function L(p,w,col){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.lineWidth=w==null?LW:w;g.strokeStyle=col||INK;g.lineCap='round';g.lineJoin='round';g.stroke();}
function Q(p,w,col){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length-2;i+=2){g.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);}g.lineTo(p[p.length-2],p[p.length-1]);g.lineWidth=w;g.strokeStyle=col||INK;g.lineCap='round';g.lineJoin='round';g.stroke();}
function TQ(p,w,col){Q(p,w+LW*2,INK);Q(p,w,col);}
function TL(p,w,col){L(p,w+LW*2,INK);L(p,w,col);}
function D(x,y,r,f){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=f;g.fill();}
function DE(x,y,rx,ry,f,a){g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,TAU);g.fillStyle=f;g.fill();}
function blob(cs,f){for(const c of cs){g.beginPath();g.ellipse(c[0],c[1],c[2],c[3]||c[2],c[4]||0,0,TAU);g.lineWidth=LW*2;g.strokeStyle=INK;g.stroke();}
  for(const c of cs){g.beginPath();g.ellipse(c[0],c[1],c[2],c[3]||c[2],c[4]||0,0,TAU);g.fillStyle=f;g.fill();}}
function star(x,y,R1,r1,n,f,m,rot){g.beginPath();for(let i=0;i<n*2;i++){const a=(rot==null?-Math.PI/2:rot)+i*Math.PI/n,rr=i%2?r1:R1;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();fl(f);if(m!==0)st(m);}
function eye(x,y,r){D(x,y,r,INK);D(x+r*.35,y-r*.35,r*.38,'#fff');}
function smile(x,y,r){g.beginPath();g.arc(x,y,r,.2*Math.PI,.8*Math.PI);g.lineWidth=LW;g.strokeStyle=INK;g.lineCap='round';g.stroke();}
function clipE(x,y,rx,ry,fn){g.save();g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.clip();fn();g.restore();}
function arcVia(cx,cy,r,s,e,m){const n=a=>((a%TAU)+TAU)%TAU;const cw=n(m-s)<n(e-s);g.arc(cx,cy,r,s,e,!cw);}
function crescent(R1,x2,y2,R2,f){const d=Math.hypot(x2,y2),a=(R1*R1-R2*R2+d*d)/(2*d),h=Math.sqrt(Math.max(0,R1*R1-a*a)),ux=x2/d,uy=y2/d;
  const p1=[a*ux-h*uy,a*uy+h*ux],p2=[a*ux+h*uy,a*uy-h*ux],away=Math.atan2(-uy,-ux);
  g.beginPath();arcVia(0,0,R1,Math.atan2(p1[1],p1[0]),Math.atan2(p2[1],p2[0]),away);
  arcVia(x2,y2,R2,Math.atan2(p2[1]-y2,p2[0]-x2),Math.atan2(p1[1]-y2,p1[0]-x2),away);g.closePath();fl(f);st();}
const SKIN='#ffd9b5';
/* ---------- 물건들 (c=주 색, v=모양 번호) ---------- */
const T={};
function def(id,o){o.id=id;o.cols=o.cols||[];o.vars=o.vars||1;T[id]=o;}
/* 공통·하늘 */
def('sun',{one:1,r:[22,30],cols:['#ffcf2e','#ffa53c','#ff8fa3'],vars:2,draw(c,v){for(let i=0;i<10;i++){const a=i*TAU/10;TL([Math.cos(a)*36,Math.sin(a)*36,Math.cos(a)*47,Math.sin(a)*47],5,c);}
  C(0,0,30,c);if(v===1){R(-20,-10,17,10,4,'#3b3b4a');R(3,-10,17,10,4,'#3b3b4a');L([-3,-6,3,-6]);}else{eye(-10,-4,3.6);eye(10,-4,3.6);}smile(0,2,11);DE(-17,8,5,3,'#ff9db5');DE(17,8,5,3,'#ff9db5');}});
def('cloud',{r:[22,34],draw(){blob([[-22,6,18],[0,-6,23],[23,6,17],[0,10,21]],'#ffffff');DE(-6,-10,8,4,'rgba(255,255,255,.9)');}});
def('bird',{r:[13,18],flip:1,cols:['#4fa8ff','#ff6b6b','#ffcf2e','#7bd36b'],draw(c){P([-20,-2,-42,-14,-38,6],c);E(0,2,25,18,c);E(-4,0,13,8,sh(c,-.18),-.4);C(19,-12,13,c);P([29,-15,43,-10,29,-6],'#ffb02e');eye(22,-14,2.8);}});
def('balloon',{r:[16,24],cols:['#ff4f6d','#4fa8ff','#ffcf2e','#8f6bff','#3fcf8e'],draw(c){Q([0,30,-6,38,4,44,-2,50],LW*.8,INK);E(0,-6,25,31,c);P([-4,24,4,24,0,31],c);DE(-9,-17,5,10,'rgba(255,255,255,.55)',-.3);}});
def('kite',{r:[18,24],flip:1,cols:['#ff4f6d','#4fa8ff','#ffcf2e','#3fcf8e'],draw(c){Q([0,28,10,36,-6,42,6,50],LW*.8,INK);P([0,-42,26,-8,0,28,-22,-8],c);P([0,-42,26,-8,0,-8],sh(c,.35),0);P([0,-42,26,-8,0,28,-22,-8],null);L([0,-42,0,28]);L([-22,-8,26,-8]);
  P([4,36,12,32,12,40],'#ffcf2e',.7);P([-2,44,-10,40,-10,48],'#ffcf2e',.7);}});
def('butterfly',{r:[12,16],cols:['#ff8fd0','#ffcf2e','#6bc4ff','#b07cf0'],vars:2,draw(c,v){E(-15,-8,15,17,c,-.3);E(15,-8,15,17,c,.3);E(-12,12,10,11,sh(c,-.15),.4);E(12,12,10,11,sh(c,-.15),-.4);
  if(v===1){D(-16,-10,4,'#fff');D(16,-10,4,'#fff');D(-12,13,3,'#fff');D(12,13,3,'#fff');}E(0,2,4,20,INK,0,0);L([-2,-16,-10,-30]);L([2,-16,10,-30]);D(-10,-30,2.5,INK);D(10,-30,2.5,INK);}});
/* 공원·꽃 */
def('tree',{r:[30,44],cols:['#5dbb4a','#3f9a3a','#8ccf4d','#f0a030'],vars:2,stand:1,draw(c,v){R(-7,6,14,44,4,'#9b6a3c');blob([[0,-16,28],[-22,0,20],[22,0,20],[0,6,22]],c);DE(-9,-24,8,6,sh(c,.25));
  if(v===1)[[-12,-4],[10,-18],[15,6],[-2,10],[-20,-12]].forEach(p=>C(p[0],p[1],4.6,'#e5484d',.7));}});
def('bush',{r:[18,26],cols:['#5dbb4a','#3f9a3a','#8ccf4d'],vars:2,stand:1,draw(c,v){blob([[-22,14,18],[0,4,24],[22,14,18],[0,22,26,16]],c);DE(-6,-6,8,5,sh(c,.25));if(v===1)[[-18,8],[6,-2],[20,14],[-2,20]].forEach(p=>C(p[0],p[1],4,'#ff8fb8',.7));}});
def('flower',{r:[12,18],cols:['#ff6b8b','#ff9a3c','#b07cf0','#4fa8ff','#ff4f4f','#ffffff'],stand:1,draw(c){L([0,50,0,-2],5,'#3f9a3a');E(9,26,11,5,'#5dbb4a',-.5);
  const ps=[];for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;ps.push([Math.cos(a)*15,-14+Math.sin(a)*15,11]);}blob(ps,c);C(0,-14,8,'#ffd23f');}});
def('tulip',{r:[12,18],cols:['#ff4f6d','#ffcf2e','#ff8fd0','#b07cf0','#ff9a3c'],stand:1,draw(c){L([0,50,0,-6],5,'#3f9a3a');E(-9,26,5,15,'#5dbb4a',.5);E(9,30,5,13,'#5dbb4a',-.5);
  P([-15,-30,-15,-10,0,2,15,-10,15,-30,7,-18,0,-32,-7,-18],c);L([0,-32,0,-12],LW*.7,sh(c,-.3));}});
def('sunflower',{r:[18,26],cols:['#ffcf2e','#ff9a3c'],stand:1,draw(c){TL([0,50,0,0],5,'#4f9a3a');E(-11,24,12,6,'#5dbb4a',.5);E(11,32,12,6,'#5dbb4a',-.5);star(0,-14,30,15,12,c);C(0,-14,13,'#7a4a1f');
  for(let i=0;i<6;i++){const a=i*TAU/6;D(Math.cos(a)*6,-14+Math.sin(a)*6,1.8,'#3d240f');}}});
def('bee',{r:[11,15],flip:1,draw(){E(-2,-16,10,13,'rgba(220,240,255,.9)',-.4);E(8,-16,10,13,'rgba(220,240,255,.9)',.4);
  clipE(0,0,24,16,()=>{g.fillStyle='#ffcf2e';g.fillRect(-30,-20,60,40);g.fillStyle=INK;g.fillRect(-12,-20,7,40);g.fillRect(2,-20,7,40);});E(0,0,24,16,null);P([-24,-2,-34,0,-24,3],INK,0);C(18,-2,9,'#3b3b4a');eye(21,-4,2.4);}});
def('ladybug',{r:[11,15],cols:['#ff3b3b','#ff9a3c','#ffcf2e'],vars:2,draw(c,v){C(0,-20,11,INK);E(0,4,26,22,c);L([0,-18,0,26]);
  const sp=v===1?[[-12,-4],[12,-4],[-14,12],[14,12],[-6,20],[6,20]]:[[-12,0],[12,0],[-9,14],[9,14]];sp.forEach(p=>D(p[0],p[1],4.4,INK));D(-4,-23,2.5,'#fff');D(4,-23,2.5,'#fff');}});
def('snail',{r:[13,18],flip:1,cols:['#f0a030','#e86fa0','#8f6bff'],stand:1,draw(c){R(-36,14,66,14,7,'#d8e6a6');TL([22,16,26,-6],3,'#d8e6a6');TL([28,16,36,-4],3,'#d8e6a6');D(26,-6,3,INK);D(36,-4,3,INK);
  C(-6,0,22,c);Q([-6,0,-6,-10,4,-6,4,6,-8,10,-18,0,-14,-14,0,-18],LW,sh(c,-.4));}});
def('rabbit',{r:[15,20],flip:1,cols:['#ffffff','#d9b48a','#c9c9c9'],stand:1,draw(c){E(-6,-34,6,17,c,-.15);E(7,-34,6,17,c,.15);DE(7,-34,3,12,'#ffb3c6',.15);E(2,20,21,22,c);C(-18,26,7,'#fff');C(4,-10,16,c);eye(10,-13,2.6);D(19,-8,2.5,'#ff8fa3');}});
def('mushroom',{r:[12,18],cols:['#ff4f4f','#4fa8ff','#ff9a3c','#b07cf0'],vars:2,stand:1,draw(c,v){R(-10,-4,20,36,8,'#fff4e0');g.beginPath();g.ellipse(0,-2,32,26,0,Math.PI,0);g.closePath();fl(c);st();
  if(v===0){D(-14,-12,5,'#fff');D(4,-20,5,'#fff');D(16,-8,4,'#fff');}}});
def('ball',{r:[11,16],cols:['#ff4f6d','#4fa8ff','#ffcf2e','#3fcf8e'],vars:2,draw(c,v){C(0,0,24,'#fff');clipE(0,0,24,24,()=>{g.fillStyle=c;g.fillRect(-30,-8,60,16);if(v===1){g.fillRect(-8,-30,16,60);}});C(0,0,24,null);DE(-8,-10,6,4,'rgba(255,255,255,.8)');}});
def('dog',{r:[18,24],flip:1,cols:['#d9a066','#f3e2bd','#8a5a3a','#ffffff'],vars:2,stand:1,draw(c,v){TQ([-26,0,-38,-12,-34,-22],5,c);R(-22,18,9,22,4,c);R(10,18,9,22,4,c);E(-2,8,30,18,c);
  if(v===0)DE(-10,2,10,7,sh(c,-.28));else{R(12,-2,10,14,3,'#e5484d');}C(24,-12,16,c);E(16,-18,7,13,sh(c,-.3),.4);E(36,-8,9,7,sh(c,.3));D(43,-10,3.6,INK);eye(27,-17,2.6);}});
def('bench',{r:[26,34],cols:['#d9813b','#4fa8ff','#5dbb4a','#e5484d'],stand:1,draw(c){R(-38,6,6,34,2,'#5a5a66');R(32,6,6,34,2,'#5a5a66');R(-38,-28,5,36,2,'#5a5a66');R(33,-28,5,36,2,'#5a5a66');
  R(-46,-26,92,9,3,c);R(-46,-12,92,9,3,c);R(-46,2,92,10,3,sh(c,-.12));}});
def('house',{one:1,r:[38,50],flip:1,cols:['#e5484d','#4f7cff','#3fae5a','#8f5bd6'],vars:2,stand:1,draw(c,v){R(22,-44,11,24,2,'#b85c3c');R(-40,-12,80,62,4,'#fff1d6');P([-50,-10,0,-50,50,-10],c);
  R(-30,14,20,36,3,'#9b6a3c');D(-14,32,2.2,'#ffd23f');R(8,4,22,18,2,'#bfe8ff');L([19,4,19,22]);L([8,13,30,13]);if(v===1){R(6,22,26,7,2,'#9b6a3c');D(11,20,4,'#ff6b8b');D(19,19,4,'#ffcf2e');D(27,20,4,'#ff6b8b');}}});
def('car',{r:[24,32],flip:1,cols:['#e5484d','#4f7cff','#ffcf2e','#3fae5a','#ffffff'],vars:2,stand:1,draw(c,v){P([-28,-4,-16,-26,16,-26,30,-4],sh(c,.1));R(-14,-22,12,15,3,'#bfe8ff');R(2,-22,13,15,3,'#bfe8ff');
  R(-46,-6,92,26,10,c);if(v===1)R(-10,-34,20,6,2,'#5a5a66');C(-26,22,10,'#33333d');C(26,22,10,'#33333d');D(-26,22,4,'#bbb');D(26,22,4,'#bbb');DE(42,2,4,5,'#ffe066');DE(-44,2,3,4,'#ff6b6b');}});
def('kid',{r:[14,20],flip:1,cols:['#ff4f6d','#4fa8ff','#3fcf8e','#ffcf2e','#b07cf0','#ff9a3c','#ffffff','#5a5a66'],vars:4,stand:1,draw(c,v,o){kid(c,v,o.p||{});}});
def('bike',{r:[22,28],flip:1,cols:['#e5484d','#4f7cff','#3fae5a'],stand:1,draw(c){C(-26,22,16,null,1.6);C(26,22,16,null,1.6);D(-26,22,3,INK);D(26,22,3,INK);TL([-26,22,-4,22,12,-6,-14,-6,-4,22],4,c);TL([12,-6,26,22],4,c);TL([12,-6,8,-18,18,-20],3,c);R(-22,-12,16,6,3,'#33333d');}});
/* 아파트 창문 (v: 0 빈창 1 커튼 2 화분 3 고양이 4 사람 5 꽃상자 6 불켜진 등) */
def('win',{r:[14,24],cols:['#ff6b8b','#4fa8ff','#ffcf2e','#3fcf8e','#b07cf0','#ff9a3c'],vars:7,nogone:1,nosize:1,nomove:1,draw(c,v){R(-40,-46,80,92,5,'#ffffff');
  const lit=v===6||v===4;R(-32,-38,64,72,3,lit?'#fff3b8':'#9fd3f2');if(!lit){P([-32,-38,0,-38,-32,-6],'rgba(255,255,255,.55)',0);}
  if(v===1){P([-32,-38,-6,-38,-14,34,-32,34],c);P([32,-38,6,-38,14,34,32,34],c);}
  else if(v===2){R(-12,14,24,20,3,'#c86a3a');blob([[-8,2,10],[8,0,10],[0,-10,11]],'#5dbb4a');}
  else if(v===3){E(0,22,16,12,c);C(0,4,11,c);P([-10,-2,-8,-14,-2,-5],c);P([10,-2,8,-14,2,-5],c);eye(-4,4,1.8);eye(4,4,1.8);}
  else if(v===4){R(-14,12,28,24,8,c);C(0,0,12,SKIN);g.beginPath();g.arc(0,-2,12.5,Math.PI,0);g.closePath();fl('#5a3a22');st();eye(-4,2,1.8);eye(4,2,1.8);TL([12,14,24,-6],4,SKIN);}
  else if(v===5){R(-34,22,68,14,3,'#9b6a3c');[-22,-8,6,20].forEach((x,i)=>{L([x,22,x,12],3,'#3f9a3a');C(x,8,6,i%2?c:'#ffcf2e',.8);});}
  else if(v===6){L([0,-38,0,-16]);P([-14,-4,-8,-18,8,-18,14,-4],c);D(0,0,5,'#fff');}
  L([0,-38,0,34],LW*.8);R(-40,34,80,10,3,'#e8e2d6');}});
/* 바닷속 */
def('fish',{r:[13,20],flip:1,cols:['#ff9a3c','#ffcf2e','#4fa8ff','#ff6b8b','#3fcf8e','#b07cf0'],vars:2,draw(c,v){P([-26,0,-46,-17,-46,17],sh(c,-.15));E(0,0,31,21,c);P([-4,-19,8,-32,15,-17],sh(c,-.15));
  if(v===1)clipE(0,0,31,21,()=>{g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-8,-30,8,60);g.fillRect(-22,-30,6,60);});E(0,0,31,21,null);C(16,-5,6.5,'#fff');D(18,-5,3.2,INK);smile(24,4,4);}});
def('crab',{r:[16,22],cols:['#ff5a3c','#ff9a3c','#e5484d'],draw(c){for(let i=0;i<3;i++){L([-20,8+i*6,-40,18+i*8],LW*1.6,c===null?INK:sh(c,-.2));L([20,8+i*6,40,18+i*8],LW*1.6,sh(c,-.2));}
  TL([-22,-2,-34,-16],4,c);TL([22,-2,34,-16],4,c);C(-36,-24,11,c);C(36,-24,11,c);P([-36,-24,-44,-34,-28,-34],'#bfe8ff',0);P([36,-24,44,-34,28,-34],'#bfe8ff',0);
  E(0,4,30,20,c);L([-8,-14,-10,-28]);L([8,-14,10,-28]);C(-10,-30,5,'#fff');C(10,-30,5,'#fff');D(-10,-30,2.4,INK);D(10,-30,2.4,INK);smile(0,6,7);}});
def('shell',{r:[11,15],cols:['#ffb3c6','#ffe0a3','#e8d5ff','#ffffff'],draw(c){g.beginPath();g.moveTo(0,26);g.arc(0,26,46,-Math.PI*.78,-Math.PI*.22);g.closePath();fl(c);st();
  for(let i=-2;i<=2;i++){const a=-Math.PI/2+i*.24;L([0,26,Math.cos(a)*42,26+Math.sin(a)*42],LW*.7);}R(-9,22,18,9,3,sh(c,-.12));}});
def('starfish',{r:[12,17],cols:['#ff9a3c','#ff6b8b','#ffcf2e','#b07cf0'],draw(c){g.lineJoin='round';star(0,2,42,18,5,c,1.2);[[0,-14],[12,0],[-12,0],[7,14],[-7,14]].forEach(p=>D(p[0],p[1],2.5,sh(c,.45)));}});
def('seaweed',{r:[20,30],flip:1,cols:['#3fae5a','#6bcf5a','#2f8f6a'],stand:1,draw(c){TQ([-14,50,-22,20,-8,0,-20,-24,-10,-46],7,c);TQ([2,50,10,24,-2,4,10,-18,2,-36],7,sh(c,.15));TQ([16,50,24,30,14,12,24,-4],6,c);}});
def('coral',{r:[18,26],cols:['#ff7aa8','#ff9a3c','#b07cf0','#ff5a5a'],stand:1,draw(c){const b=[[0,50,0,10],[0,10,-18,-14],[-18,-14,-24,-36],[-18,-14,-4,-30],[0,10,18,-10],[18,-10,14,-40],[18,-10,32,-24]];
  b.forEach(s=>L(s,10+LW*2,INK));b.forEach(s=>L(s,10,c));[[-24,-36],[-4,-30],[14,-40],[32,-24]].forEach(p=>D(p[0],p[1],3,sh(c,.4)));}});
def('turtle',{r:[18,24],flip:1,cols:['#3fae5a','#8ccf4d','#2f8f6a'],draw(c){E(-24,14,10,6,'#a8d88a',.5);E(18,16,10,6,'#a8d88a',-.5);E(-22,-10,10,6,'#a8d88a',-.5);C(34,-2,11,'#a8d88a');eye(38,-5,2.4);
  g.beginPath();g.ellipse(0,4,32,26,0,Math.PI,0);g.closePath();fl(c);st();P([-12,-16,0,-22,12,-16,12,-4,0,0,-12,-4],sh(c,.2),.8);L([-32,4,32,4]);}});
def('octopus',{r:[16,22],cols:['#b07cf0','#ff6b8b','#ff9a3c'],draw(c){[[-20,10,-34,30,-22,44],[-8,14,-12,36,-2,46],[8,14,12,36,2,46],[20,10,34,30,22,44]].forEach(p=>TQ(p,9,c));E(0,-10,26,28,c);eye(-9,-8,4);eye(9,-8,4);smile(0,0,6);DE(-16,2,4,2.5,'#ff9db5');DE(16,2,4,2.5,'#ff9db5');}});
def('jelly',{r:[14,20],cols:['#ffb3e6','#b3d9ff','#d9b3ff'],draw(c){for(let i=-2;i<=2;i++)Q([i*8,0,i*8+6,16,i*8-4,30,i*8+4,46],LW*1.1,sh(c,-.3));g.beginPath();g.ellipse(0,0,28,26,0,Math.PI,0);g.closePath();g.globalAlpha=.88;fl(c);g.globalAlpha=1;st();
  DE(-10,-12,6,8,'rgba(255,255,255,.6)');eye(-7,-6,2.4);eye(7,-6,2.4);}});
def('chest',{one:1,r:[20,26],cols:['#9b6a3c','#7a4a2a'],vars:2,stand:1,draw(c,v){R(-38,-6,76,44,4,c);if(v===1){[[-18,-12],[-4,-18],[10,-12],[22,-16]].forEach(p=>C(p[0],p[1],7,'#ffcf2e',.8));}
  g.beginPath();g.moveTo(-38,-6);g.quadraticCurveTo(0,v===1?-50:-36,38,-6);g.closePath();fl(sh(c,.1));st();R(-6,-4,12,14,2,'#ffcf2e');L([-38,14,38,14],LW,'#ffcf2e');}});
def('bubbles',{r:[10,15],draw(){[[0,10,14],[-12,-16,9],[10,-28,6]].forEach(b=>{C(b[0],b[1],b[2],'rgba(255,255,255,.28)',.6);DE(b[0]-b[2]*.35,b[1]-b[2]*.35,b[2]*.25,b[2]*.18,'#fff');});}});
/* 옛날이야기 */
def('hut',{one:1,r:[34,44],flip:1,cols:['#9b6a3c','#6b4a2a','#c85a3a'],vars:2,stand:1,draw(c,v){R(-38,-4,76,48,3,'#f3e2bd');g.beginPath();g.moveTo(-52,0);g.quadraticCurveTo(-46,-42,0,-44);g.quadraticCurveTo(46,-42,52,0);g.closePath();fl('#d9b25c');st();
  for(let i=-3;i<=3;i++)Q([i*12,-40,i*14,-20,i*16,-2],LW*.6,'#a88438');R(-26,10,18,34,2,c);R(10,8,18,16,2,'#fff8e0');L([19,8,19,24],LW*.7);L([10,16,28,16],LW*.7);
  if(v===1){Q([30,-38,24,-50,34,-60,28,-72],5,'rgba(255,255,255,.75)');}}});
def('tiger',{r:[22,30],flip:1,cols:['#f29a2e','#f1ede4'],vars:2,stand:1,draw(c,v){TQ([-30,2,-44,-8,-40,-26],6,c);R(-24,14,10,24,4,c);R(14,14,10,24,4,c);E(-2,6,32,18,c);
  const n=v===1?5:3;for(let i=0;i<n;i++){const x=-20+i*(36/(n-1||1));L([x,-10,x+4,4],LW*1.4,'#3b2a1c');}C(28,-12,17,c);P([16,-24,18,-34,26,-27],c);P([32,-27,40,-34,40,-22],c);DE(32,-4,11,7,'#fff');
  eye(24,-16,2.6);eye(35,-16,2.6);D(34,-8,3,INK);L([20,-24,24,-20],LW*1.2);L([36,-26,34,-21],LW*1.2);}});
def('pine',{r:[30,42],flip:1,cols:['#3f7a4a','#2f6a3a','#5a8a4a'],stand:1,draw(c){TQ([0,50,4,28,-6,8,6,-16,0,-36],8,'#8a5a3a');blob([[-2,-38,24,9],[-18,-16,26,10],[16,-4,28,10]],c);
  [[-2,-40],[-18,-18],[16,-6]].forEach(p=>DE(p[0]-6,p[1]-3,8,3,sh(c,.22)));}});
def('jar',{r:[14,20],cols:['#7a4a2a','#5c3a22','#9a6a3a'],vars:2,stand:1,draw(c,v){E(0,10,28,34,c);DE(-10,0,6,16,'rgba(255,255,255,.18)');if(v===0){E(0,-22,20,7,sh(c,-.2));C(0,-27,4,sh(c,-.2),.8);}else{E(0,-22,16,6,'#2a1a10');}}});
def('magpie',{r:[13,17],flip:1,draw(){P([-18,0,-46,-6,-44,4],'#1d2b4a');E(0,2,23,15,'#22252e');DE(2,8,14,8,'#ffffff');E(-4,-2,12,7,'#ffffff',-.3,.8);C(18,-10,11,'#22252e');P([27,-12,40,-9,27,-6],'#3b3b4a');D(21,-12,2.4,'#fff');L([-4,16,-6,26]);L([4,16,4,26]);}});
def('persim',{r:[30,40],vars:2,stand:1,draw(c,v){TQ([0,50,-2,20,-12,0],7,'#6b4a2a');TQ([-2,20,14,-6],5,'#6b4a2a');TQ([-12,0,-26,-14],4,'#6b4a2a');blob([[-18,-18,18,12],[8,-24,22,14],[24,-6,14,10]],'#6aa84f');
  const f=v===1?[[-20,-10],[-6,-26],[10,-16],[24,-2],[16,-30],[-26,-24]]:[[-20,-10],[10,-16],[24,-2],[-6,-26]];f.forEach(p=>{C(p[0],p[1],5.5,'#ff8a2e',.8);D(p[0],p[1]-5,1.8,'#3f7a2a');});}});
def('toad',{r:[12,16],flip:1,cols:['#9c8a4a','#7a9a4a','#a8a050'],stand:1,draw(c){E(0,12,30,20,c);C(-12,-6,8,c);C(12,-6,8,c);eye(-12,-7,3.4);eye(12,-7,3.4);smile(0,8,8);[[-14,16],[10,20],[2,6],[18,10]].forEach(p=>D(p[0],p[1],3,sh(c,-.25)));
  E(-26,26,8,5,c);E(26,26,8,5,c);}});
def('ricecake',{r:[13,18],cols:['#ff9db5','#9bd47a','#f6e27a'],stand:1,draw(c){E(0,24,36,10,'#ffffff');R(-24,4,48,12,4,'#fff8ee');R(-24,-8,48,12,4,c);R(-24,-20,48,12,4,sh(c,.4));D(-10,-14,2,'#c86a3a');D(8,-14,2,'#c86a3a');}});
def('moonfull',{one:1,r:[20,28],vars:2,draw(c,v){D(0,0,42,'rgba(255,245,190,.25)');C(0,0,28,'#fff3b8');if(v===1){DE(-6,2,8,10,'#e6d68a');DE(0,-10,3,8,'#e6d68a',-.3);DE(6,-11,3,8,'#e6d68a',.3);DE(4,8,5,3,'#e6d68a');}else{D(-9,-6,5,'#efe1a0');D(8,8,6,'#efe1a0');D(10,-10,3,'#efe1a0');}}});
/* 명화 별밤 느낌 */
def('swirl',{r:[14,24],cols:['#ffe26b','#fff7c2','#ffb84d'],vars:2,draw(c,v){D(0,0,46,'rgba(255,236,140,.22)');D(0,0,34,'rgba(255,236,140,.28)');
  g.beginPath();g.arc(0,0,26,0,TAU);g.lineWidth=5;g.strokeStyle=sh(c,.3);g.stroke();if(v===1){g.beginPath();g.arc(0,0,36,.3,TAU-.6);g.lineWidth=4;g.strokeStyle=sh(c,.1);g.stroke();}C(0,0,15,c,.6);}});
def('crescent',{one:1,r:[22,30],cols:['#ffd84d','#ffe9a0'],draw(c){D(0,0,48,'rgba(255,230,120,.25)');g.beginPath();g.arc(0,0,40,0,TAU);g.lineWidth=5;g.strokeStyle='rgba(255,230,120,.6)';g.stroke();crescent(30,14,-10,26,c);}});
def('cypress',{r:[36,48],flip:1,cols:['#1f4d3a','#2a5c2e','#193d48'],stand:1,draw(c){P([2,-50,14,-24,18,6,12,50,-12,50,-18,10,-14,-20],c);for(let i=0;i<5;i++)Q([-8+i*4,46,-12+i*5,10,-4+i*3,-20,2,-44],2.4,sh(c,.25));}});
def('vhouse',{r:[14,20],flip:1,cols:['#e8d9a8','#c9d6e3','#e3b98a'],vars:2,stand:1,draw(c,v){R(-30,-6,60,46,2,c);P([-36,-4,-10,-34,36,-34,36,-4],'#3c5a8a');R(-16,6,14,14,1,v===1?'#ffd84d':'#26344f');R(8,6,14,14,1,'#ffd84d');}});
def('church',{one:1,r:[28,36],flip:1,stand:1,draw(){R(-26,0,52,50,2,'#d8d0b8');P([-30,2,0,-18,30,2],'#3c5a8a');R(-10,-30,20,32,1,'#d8d0b8');P([-12,-28,0,-58,12,-28],'#3c5a8a');R(-5,20,10,30,4,'#26344f');D(-14,18,4,'#ffd84d');D(14,18,4,'#ffd84d');}});
def('owl',{r:[12,16],cols:['#9b6a3c','#c9a36a','#6b5a8a'],stand:1,draw(c){E(0,6,24,30,c);P([-18,-20,-14,-34,-6,-24],c);P([18,-20,14,-34,6,-24],c);C(-10,-6,9,'#fff8e0');C(10,-6,9,'#fff8e0');eye(-10,-6,4);eye(10,-6,4);P([-4,4,4,4,0,10],'#ffb02e');DE(0,22,12,12,sh(c,.25));}});
/* 명화 수련 연못 느낌 */
def('lilypad',{r:[18,28],cols:['#5aa86a','#7cc06a','#3f8f5a'],vars:2,draw(c,v){g.beginPath();g.moveTo(0,0);g.ellipse(0,0,46,22,0,.25,TAU-.1);g.closePath();fl(c);st();L([0,0,-30,-8],LW*.6,sh(c,-.25));L([0,0,-26,10],LW*.6,sh(c,-.25));L([0,0,20,14],LW*.6,sh(c,-.25));
  if(v===1){blob([[-6,-10,9,6,-.5],[6,-10,9,6,.5],[0,-16,6,10]],'#ffb3d1');D(0,-10,3.5,'#ffd84d');}}});
def('lotus',{r:[14,20],cols:['#ff9ec7','#ffffff','#d6a8ff','#ffd18a'],draw(c){E(0,24,30,9,'#5aa86a');blob([[-18,4,10,18,-.7],[18,4,10,18,.7],[-8,-4,10,22,-.25],[8,-4,10,22,.25],[0,-8,10,24]],c);D(0,8,5,'#ffd84d');}});
def('frog',{r:[12,17],flip:1,cols:['#6bcf5a','#3fae5a','#a8d84a'],stand:1,draw(c){E(-20,26,12,6,c);E(20,26,12,6,c);E(0,12,28,20,c);C(-12,-8,9,c);C(12,-8,9,c);C(-12,-9,6,'#fff',.6);C(12,-9,6,'#fff',.6);D(-11,-9,3,INK);D(13,-9,3,INK);smile(0,8,10);DE(-18,10,4,2.5,'#ff9db5');DE(18,10,4,2.5,'#ff9db5');}});
def('duck',{r:[14,20],flip:1,cols:['#ffe14d','#ffffff','#c9a36a'],draw(c){E(-2,14,30,16,c);P([-30,10,-42,0,-30,0],c);C(18,-10,13,c);P([28,-10,42,-6,28,-2],'#ff9a2e');eye(22,-13,2.6);E(-6,10,14,7,sh(c,-.12),-.2);Q([-36,30,-20,26,0,32,20,26,36,30],LW*.8,'rgba(255,255,255,.8)');}});
def('dragonfly',{r:[13,18],flip:1,cols:['#4fd0ff','#ff6b8b','#7bd36b','#b07cf0'],draw(c){E(-6,-12,18,6,'rgba(220,240,255,.85)',-.4);E(-6,12,18,6,'rgba(220,240,255,.85)',.4);E(6,-10,16,5,'rgba(220,240,255,.85)',-.6);E(6,10,16,5,'rgba(220,240,255,.85)',.6);
  TL([-44,0,10,0],5,c);C(16,0,8,c);D(19,-3,2.4,INK);D(19,3,2.4,INK);}});
def('koi',{r:[14,20],flip:1,cols:['#ff7a3c','#ffffff','#ffcf2e'],vars:2,draw(c,v){P([-28,0,-46,-14,-42,0,-46,14],sh(c,-.1));E(0,0,32,14,c);clipE(0,0,32,14,()=>{g.fillStyle=v===1?'#ff3b2e':'#ffffff';[[-10,-6,8],[6,4,7],[18,-6,5]].forEach(p=>{g.beginPath();g.arc(p[0],p[1],p[2],0,TAU);g.fill();});});E(0,0,32,14,null);D(22,-4,2.4,INK);}});
def('reed',{r:[24,34],stand:1,draw(){[[-12,50,-14,-10],[0,50,2,-30],[12,50,14,-4]].forEach((s,i)=>{L(s,4+LW*2,INK);L(s,4,'#6a8a3a');R(s[2]-5,s[3]-22,10,22,5,'#8a5a3a');});E(-24,40,14,4,'#6a8a3a',-.6);}});
/* 겨울 */
def('snowman',{r:[22,30],flip:1,cols:['#e5484d','#4fa8ff','#3fae5a','#ffcf2e'],stand:1,draw(c){C(0,24,24,'#ffffff');C(0,-12,17,'#ffffff');R(-14,-40,28,8,2,'#33333d');R(-9,-58,18,20,2,'#33333d');R(-16,-2,32,8,4,c);R(6,2,8,16,3,c);eye(-6,-16,2.4);eye(6,-16,2.4);P([0,-11,16,-8,0,-6],'#ff8a2e');D(0,16,2.5,INK);D(0,28,2.5,INK);}});
/* 숨은그림 물건 */
def('key',{r:[12,12],hid:'열쇠',cols:['#ffcf2e'],draw(c){C(-24,0,14,c);D(-24,0,5,'rgba(0,0,0,0)');C(-24,0,5,null,.8);R(-12,-5,44,10,3,c);R(20,4,6,12,1,c);R(30,4,6,9,1,c);}});
def('umbrella',{r:[12,12],hid:'우산',cols:['#ff4f6d'],draw(c){g.beginPath();g.moveTo(-42,0);g.quadraticCurveTo(0,-62,42,0);g.quadraticCurveTo(28,-8,14,0);g.quadraticCurveTo(0,-8,-14,0);g.quadraticCurveTo(-28,-8,-42,0);g.closePath();fl(c);st();
  L([0,0,0,36],LW*1.4);g.beginPath();g.arc(-8,36,8,0,Math.PI);g.lineWidth=LW*1.4;g.strokeStyle=INK;g.stroke();}});
def('hat',{r:[12,12],hid:'모자',cols:['#4f7cff'],draw(c){E(0,16,44,10,c);g.beginPath();g.moveTo(-24,16);g.quadraticCurveTo(-26,-28,0,-28);g.quadraticCurveTo(26,-28,24,16);g.closePath();fl(c);st();R(-24,2,48,10,2,'#ffcf2e');}});
def('sock',{r:[12,12],hid:'양말',cols:['#ff8fd0'],draw(c){P([-14,-40,14,-40,14,10,32,22,30,38,-6,38,-14,24],c);R(-16,-44,32,12,3,'#ffffff');D(18,30,4,sh(c,-.2));}});
def('spoon',{r:[12,12],hid:'숟가락',cols:['#c9d3dd'],draw(c){E(-26,0,16,12,c);R(-12,-4,52,8,4,c);DE(-30,-3,5,3,'#fff');}});
def('heart',{r:[12,12],hid:'하트',cols:['#ff3b5c'],draw(c){g.beginPath();g.moveTo(0,36);g.bezierCurveTo(-56,0,-28,-46,0,-18);g.bezierCurveTo(28,-46,56,0,0,36);g.closePath();fl(c);st();DE(-16,-12,6,4,'rgba(255,255,255,.6)',-.5);}});
def('bell',{r:[12,12],hid:'종',cols:['#ffcf2e'],draw(c){g.beginPath();g.moveTo(-32,24);g.quadraticCurveTo(-26,20,-24,0);g.quadraticCurveTo(-22,-34,0,-34);g.quadraticCurveTo(22,-34,24,0);g.quadraticCurveTo(26,20,32,24);g.closePath();fl(c);st();C(0,30,7,sh(c,-.2));C(0,-40,6,null);}});
def('carrot',{r:[12,12],hid:'당근',cols:['#ff8a2e'],draw(c){P([-10,-24,10,-24,0,44],c);[[-14,-14],[-12,0],[10,10]].forEach(p=>L([p[0],p[1],p[0]+8,p[1]+3],LW*.8));TL([0,-24,-10,-44],4,'#3fae5a');TL([0,-24,0,-46],4,'#3fae5a');TL([0,-24,10,-44],4,'#3fae5a');}});
def('cup',{r:[12,12],hid:'컵',cols:['#3fcf8e'],draw(c){g.beginPath();g.arc(26,0,12,-Math.PI/2,Math.PI/2);g.lineWidth=7+LW*2;g.strokeStyle=INK;g.stroke();g.lineWidth=7;g.strokeStyle=c;g.stroke();R(-26,-24,46,52,8,c);Q([-12,-30,-16,-38,-10,-46],LW,INK);Q([4,-30,0,-38,6,-46],LW,INK);}});
def('boot',{r:[12,12],hid:'장화',cols:['#ffcf2e'],draw(c){P([-18,-40,10,-40,10,14,36,20,36,38,-18,38],c);R(-22,-44,36,10,3,sh(c,-.15));L([-18,30,36,30]);}});
def('pencil',{r:[12,12],hid:'연필',cols:['#ffcf2e'],draw(c){g.save();g.rotate(-.6);R(-34,-8,56,16,2,c);P([22,-8,42,0,22,8],'#ffe0b3');P([36,-3,42,0,36,3],INK,0);R(-42,-8,10,16,3,'#ff8fb3');g.restore();}});
def('glasses',{r:[12,12],hid:'안경',cols:['#4f7cff'],draw(c){C(-22,0,16,'rgba(200,230,255,.6)');C(22,0,16,'rgba(200,230,255,.6)');g.beginPath();g.arc(-22,0,16,0,TAU);g.lineWidth=6;g.strokeStyle=c;g.stroke();g.beginPath();g.arc(22,0,16,0,TAU);g.stroke();
  L([-6,-2,6,-2],5,c);L([-38,-4,-46,-12],4,c);L([38,-4,46,-12],4,c);}});
def('banana',{r:[12,12],hid:'바나나',cols:['#ffe14d'],draw(c){g.beginPath();g.moveTo(-40,-20);g.quadraticCurveTo(-30,34,40,14);g.quadraticCurveTo(-10,18,-30,-24);g.closePath();fl(c);st();R(-44,-28,10,8,2,'#7a5a2a');}});
def('star5',{r:[12,12],hid:'별',cols:['#ffcf2e'],draw(c){star(0,3,44,19,5,c,1.1);eye(-8,2,2.6);eye(8,2,2.6);}});
/* 몽이 찾기용 */
def('pup',{r:[12,12],hid:'강아지 뭉치',flip:1,draw(c,v,o){T.dog.draw('#f3e2bd',1,o);R(10,-4,12,14,3,'#ffcf2e');}});
function kid(c,hat,p){const pants=p.pants||'#3b6fd6',hair=p.hair||'#3b2a1c',skin=p.skin||SKIN,boots=p.boots||'#4a4a55';
  R(-12,18,10,26,4,pants);R(2,18,10,26,4,pants);R(-14,40,13,8,3,boots);R(1,40,13,8,3,boots);
  if(p.acc===2)R(-24,-10,12,26,5,p.bag||'#3fae5a');
  if(hat===3){g.beginPath();g.arc(0,-28,19,Math.PI*.95,Math.PI*2.05);g.closePath();fl(c);st();}
  R(-18,-14,36,36,10,c);TQ([14,-8,22,8,20,18],6,c);TQ([-14,-8,-20,8,-18,18],6,c);if(p.coat)L([0,-12,0,20],LW*.8,sh(c,-.3));
  C(0,-28,14,skin);
  if(hat===0){g.beginPath();g.arc(0,-30,14.5,Math.PI*1.02,Math.PI*1.98);g.closePath();fl(hair);st();}
  else if(hat===1){g.beginPath();g.arc(0,-31,14.5,Math.PI,0);g.closePath();fl(p.hatc||'#e5484d');st();R(0,-34,22,5,2,p.hatc||'#e5484d');}
  else if(hat===2){g.beginPath();g.arc(0,-31,15,Math.PI,0);g.closePath();fl(p.hatc||'#3fae5a');st();C(0,-47,5,'#ffffff');R(-15,-34,30,6,2,'#ffffff');}
  else if(hat===3){g.beginPath();g.arc(0,-28,15,Math.PI*1.05,Math.PI*1.95);g.lineWidth=5;g.strokeStyle=sh(c,-.15);g.stroke();}
  eye(-5,-27,1.9);eye(5,-27,1.9);smile(0,-24,4);
  if(p.acc===1){L([20,18,26,-30],LW*.7);E(26,-40,9,11,p.bal||'#ff4f6d');}}
/* ---------- 물건 하나 그리기 ---------- */
function draw(ctx,o,alpha){const t=T[o.t];if(!t)return;g=ctx;const s=o.r/50;LW=Math.max(.5,(o.lw||2.3)/s);g.save();g.translate(o.x,o.y);if(o.rot)g.rotate(o.rot);g.scale(o.f?-s:s,s);if(alpha!=null)g.globalAlpha=alpha;
  try{t.draw(o.c,o.v|0,o);}catch(e){}g.restore();}
/* ---------- 배경 ---------- */
function grad(y0,y1,stops){const gr=g.createLinearGradient(0,y0,0,y1);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr;}
function hills(W,y,amp,col,r,n){g.beginPath();g.moveTo(0,y+40);let x=0;g.lineTo(0,y);const k=n||3;for(let i=0;i<k;i++){const w=W/k;g.quadraticCurveTo(x+w*.5,y-amp*(.6+r()*.6),x+w,y+r.r(-6,6));x+=w;}g.lineTo(W,y+4000);g.lineTo(0,y+4000);g.closePath();g.fillStyle=col;g.fill();}
const BG={
 apt(S,r){const W=S.W,H=S.H,gy=S.gy;g.fillStyle=grad(0,gy,['#8fd3ff','#d8f1ff']);g.fillRect(0,0,W,gy+2);
  for(let i=0;i<7;i++){const w=r.r(30,60),h=r.r(H*.15,H*.35),x=r.r(-10,W-20);g.fillStyle='rgba(150,180,210,.45)';g.fillRect(x,gy-h,w,h);}
  const b=S.bld;if(b){R(b.x-6,b.y-10,b.w+12,14,3,sh(b.c,-.2));R(b.x,b.y,b.w,b.h,2,b.c);for(let i=1;i<b.rows;i++){L([b.x+4,b.y+i*b.ch+b.pad,b.x+b.w-4,b.y+i*b.ch+b.pad],LW*.5,'rgba(0,0,0,.12)');}
   R(b.x+b.w/2-16,b.y+b.h-30,32,30,3,'#8a6a4a');R(b.x+b.w/2-24,b.y+b.h-36,48,8,2,sh(b.c,-.25));g.fillStyle='#3b2a1c';g.font='700 '+Math.round(b.w*.05)+'px sans-serif';g.textAlign='center';g.fillText('몽팸 아파트',b.x+b.w/2,b.y-0);}
  g.fillStyle='#8ed46b';g.fillRect(0,gy,W,H-gy);g.fillStyle='#d9d3c6';g.fillRect(0,gy+(H-gy)*.12,W,(H-gy)*.12);for(let i=0;i<40;i++){const x=r()*W,y=gy+(H-gy)*.3+r()*(H-gy)*.7;L([x,y,x-2,y-5],1.2,'#5fae4a');L([x,y,x+2,y-5],1.2,'#5fae4a');}},
 flower(S,r){const W=S.W,H=S.H,gy=S.gy;g.fillStyle=grad(0,gy,['#9fdcff','#e4f6ff']);g.fillRect(0,0,W,gy+2);hills(W,gy+2,H*.1,'#b6e39a',r,3);hills(W,gy+H*.05,H*.06,'#9ad67e',r,4);
  g.fillStyle=grad(gy,H,['#8fd36e','#6fbf55']);g.fillRect(0,gy+H*.07,W,H);const fy=gy+H*.06;for(let x=4;x<W;x+=16){R(x,fy-18,9,26,3,'#ffffff',.6);}R(0,fy-12,W,4,1,'#ffffff',.5);
  for(let i=0;i<70;i++){const x=r()*W,y=fy+14+r()*(H-fy-14);D(x,y,1.8,r.p(['#ffffff','#ffe14d','#ff9db5','#c7a6ff']));}},
 tale(S,r){const W=S.W,H=S.H,gy=S.gy;g.fillStyle=grad(0,gy,['#ffd9a8','#ffeccc','#d8eef0']);g.fillRect(0,0,W,gy+2);hills(W,gy-H*.06,H*.2,'#b9cdbf',r,3);hills(W,gy-H*.02,H*.14,'#93b3a2',r,4);hills(W,gy+2,H*.08,'#6f9a82',r,5);
  g.fillStyle=grad(gy,H,['#e2cf96','#d1b97a']);g.fillRect(0,gy+H*.03,W,H);for(let i=0;i<30;i++){const x=r()*W,y=gy+H*.06+r()*(H-gy);L([x,y,x+r.r(6,14),y],1.4,'rgba(150,120,60,.35)');}},
 starry(S,r){const W=S.W,H=S.H,gy=S.gy;g.fillStyle=grad(0,gy,['#16306a','#244f9e','#3a6cb8']);g.fillRect(0,0,W,gy+4);
  for(let i=0;i<Math.round(W*H/700);i++){const x=r()*W,y=r()*gy,rr=r.r(6,22),a=r()*TAU;g.beginPath();g.arc(x,y,rr,a,a+r.r(1,2.4));g.lineWidth=r.r(2,4.5);g.strokeStyle=r.p(['#5d8fd6','#8fb8ef','#3e6db8','#c7d9f0','#f3e6a0','#7aa6e0']);g.globalAlpha=.75;g.stroke();g.globalAlpha=1;}
  g.beginPath();let cx=W*.5,cy=gy*.45;for(let a=0;a<14;a+=.12){const rr=4+a*3.2;g.lineTo(cx+Math.cos(a)*rr*1.6,cy+Math.sin(a)*rr*.7);}g.lineWidth=5;g.strokeStyle='rgba(220,235,255,.6)';g.stroke();
  hills(W,gy,H*.1,'#1d3b5e',r,3);g.fillStyle=grad(gy,H,['#24405a','#2f4a3a']);g.fillRect(0,gy+H*.04,W,H);for(let i=0;i<Math.round(W*H/900);i++){const x=r()*W,y=gy+r()*(H-gy);L([x,y,x+r.r(6,16),y+r.r(-3,3)],r.r(2,3.5),r.p(['#3f6a5a','#2c5070','#4a7a4a','#5a7aa0']));}},
 pond(S,r){const W=S.W,H=S.H;g.fillStyle=grad(0,H,['#7fb8b8','#4f8fa6','#2f6a8a']);g.fillRect(0,0,W,H);
  for(let i=0;i<Math.round(W*H/220);i++){const x=r()*W,y=r()*H,w=r.r(6,18);L([x,y,x+w,y+r.r(-1,1)],r.r(2,5),r.p(['#9fd0c9','#5f9fb8','#b8dcc8','#d9ead2','#33688a','#c9b0dc','#7ab0a0']));}
  g.globalAlpha=.9;g.beginPath();g.moveTo(-10,H*.2);g.quadraticCurveTo(W/2,-H*.06,W+10,H*.2);g.lineWidth=Math.max(8,H*.03);g.strokeStyle='#4f8a4b';g.stroke();for(let i=0;i<=12;i++){const x=W*i/12,y=H*.2-Math.sin(Math.PI*i/12)*H*.13;L([x,y,x,y+H*.06],3,'#5f9a5a');}g.globalAlpha=1;
  for(let i=0;i<18;i++){const x=r()*W;Q([x,0,x+r.r(-6,6),H*.08,x+r.r(-10,10),H*r.r(.12,.2)],r.r(2,4),'rgba(90,140,70,.7)');}},
 sea(S,r){const W=S.W,H=S.H;g.fillStyle=grad(0,H,['#6fd0f5','#2f8fd0','#1d5fa0']);g.fillRect(0,0,W,H);
  for(let i=0;i<5;i++){const x=r()*W;g.fillStyle='rgba(255,255,255,.08)';P([x,0,x+30,0,x+90,H*.8,x+40,H*.8],'rgba(255,255,255,.08)',0);}
  const sy=H*.8;g.beginPath();g.moveTo(0,sy);for(let x=0;x<=W;x+=20)g.lineTo(x,sy+Math.sin(x*.05)*4);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fillStyle='#f3dca0';g.fill();
  for(let i=0;i<40;i++)D(r()*W,sy+8+r()*(H-sy),r.r(1,2.4),'rgba(180,140,80,.5)');}
};
/* 그림 주제: zones = [y시작, y끝] 비율, types = 놓을 물건, ex = 틀린그림에서 "생긴" 물건 후보 */
const TH={
 apt:{nm:'아파트',bg:'apt',base:['#c9e8ff','#8ed46b'],gyF:.8,sky:['sun','cloud','bird','balloon','kite'],gnd:['tree','car','bench','kid','dog','ball','flower','bike','bush'],ex:['ball','flower','bird','balloon','butterfly'],crowd:1},
 flower:{nm:'꽃밭',bg:'flower',base:['#d0eeff','#8fd36e'],gyF:.42,sky:['sun','cloud','bird','butterfly','balloon','kite'],gnd:['flower','tulip','sunflower','bee','ladybug','snail','rabbit','mushroom','butterfly','bush','tree'],ex:['ladybug','bee','butterfly','flower','mushroom'],crowd:1},
 tale:{nm:'옛날이야기',bg:'tale',base:['#ffe2b8','#dcc58a'],gyF:.45,sky:['moonfull','cloud','magpie','sun'],gnd:['hut','tiger','rabbit','pine','jar','magpie','persim','toad','ricecake'],ex:['toad','ricecake','jar','rabbit','magpie'],crowd:1},
 starry:{nm:'명화 · 별밤',bg:'starry',base:['#2a56a0','#2a4a48'],gyF:.62,sky:['swirl','swirl','crescent','swirl'],gnd:['cypress','vhouse','vhouse','church','tree','owl'],ex:['swirl','owl','vhouse'],crowd:0},
 pond:{nm:'명화 · 수련 연못',bg:'pond',base:['#7ab0b0','#3f7a96'],gyF:.32,sky:['dragonfly','dragonfly'],gnd:['lilypad','lilypad','lotus','frog','duck','koi','reed','dragonfly'],ex:['frog','lotus','dragonfly','koi'],crowd:0},
 sea:{nm:'바닷속',bg:'sea',base:['#3f9fd8','#f3dca0'],gyF:.55,sky:['fish','fish','jelly','bubbles','turtle','octopus'],gnd:['crab','shell','starfish','seaweed','coral','chest','octopus','fish'],ex:['shell','starfish','bubbles','fish','crab'],crowd:0}
};
const HID=['key','umbrella','hat','sock','spoon','heart','bell','carrot','cup','boot','pencil','glasses','banana','star5'];
function bg(ctx,S){g=ctx;LW=2;const r=RNG(S.bseed);try{BG[TH[S.th].bg](S,r);}catch(e){}}
window.SpotArt={T,TH,HID,BG,RNG,draw,bg,sh,mix,hx,kid};
})();
