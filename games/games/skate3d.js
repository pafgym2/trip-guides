/* 아이스 대시 3D 화면: 경기장·얼음 반사·관절 선수. 규칙은 skate.html이 맡고 여기는 그리기만 한다.
   좌표: 게임 (x,y) → 3D (x, 높이, -y). 선수 몸은 x=앞, y=위, z=오른쪽 */
(function(){
'use strict';
var T,rd,scene,cam,cam2,rt,env,sun,ice,iceU={},arena,crowd,led,V=[],BODY,geo={},mats={},stars,blocks,ring,spray,trail,guideM=[],flashes=[],W=1,H=1,pr=1,q=2,ft=16,ftN=0,lastT=0,ok=false,cv,tmp,O={};
var R=8,LS=28.85,HX=30,HY=15,RC=8.5,PI=Math.PI;
function clamp(x,a,b){return x<a?a:x>b?b:x;}function lerp(a,b,t){return a+(b-a)*t;}function sm(t){t=clamp(t,0,1);return t*t*(3-2*t);}
function dec(s,A){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer);}
function mkc(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;}
function rnd(a,b){return a+Math.random()*(b-a);}
/* ---------- 몸 ---------- */
function baseGeo(d){var p=dec(d.p,Int16Array),f=new Float32Array(p.length);for(var i=0;i<p.length;i++)f[i]=p[i]/16000;var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f,3));g.setIndex(new T.BufferAttribute(dec(d.i,Uint16Array),1));
  if(d.c)g.setAttribute('color',new T.BufferAttribute(Float32Array.from(dec(d.c,Uint8Array),function(v){return Math.pow(v/255,2.2);}),3));g.computeVertexNormals();return g;}
function bodyGeo(d){ // 앞·뒤 그림이 따로 붙도록 옆 경계에서 점을 나눔
  var g=baseGeo(d),p=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index.array,si=dec(d.si,Uint8Array),sw=dec(d.sw,Uint8Array),map={},P=[],N=[],U=[],SI=[],SW=[],I=[];
  for(var i=0;i<ix.length;i+=3){var s=n[ix[i]*3]+n[ix[i+1]*3]+n[ix[i+2]*3]>0?1:0;for(var k=0;k<3;k++){var v=ix[i+k],key=v*2+s;if(map[key]===undefined){map[key]=P.length/3;var a=v*3;P.push(p[a],p[a+1],p[a+2]);N.push(n[a],n[a+1],n[a+2]);U.push(s?.25-p[a+2]*.38:.75+p[a+2]*.38,(p[a+1]-.1)/1.42);for(var j=0;j<4;j++){SI.push(si[v*4+j]);SW.push(sw[v*4+j]/255);}}I.push(map[key]);}}
  var o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));o.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));o.setIndex(I);return o;}
function mirZ(g){var o=g.clone(),p=o.attributes.position.array,ix=o.index.array;for(var i=2;i<p.length;i+=3)p[i]*=-1;for(i=0;i<ix.length;i+=3){var t=ix[i];ix[i]=ix[i+1];ix[i+1]=t;}o.computeVertexNormals();return o;}
function shade(h,k){var c=new T.Color(h);c.offsetHSL(0,0,k);return '#'+c.getHexString();}
function suitTex(s,no){return mkc(1024,1024,function(c){
  var main=s.suit,lum=new T.Color(main).getHSL({}).l,dk='#0c1018',wh='#f3f6fa',ac=lum<.2?'#ffcf3a':shade(main,.17);
  for(var f=0;f<2;f++){c.save();c.beginPath();c.rect(f*512,0,512,1024);c.clip();c.translate(f?768:256,1024);c.scale(.38*1024*(f?1:-1),-1024/1.42);c.translate(0,-.1);
    var poly=function(col,a){c.fillStyle=col;c.beginPath();for(var i=0;i<a.length;i+=2)c[i?'lineTo':'moveTo'](a[i],a[i+1]);c.closePath();c.fill();};
    c.fillStyle=main;c.fillRect(-.7,0,1.4,1.7);
    for(var m=-1;m<=1;m+=2){ // 다리: 바깥쪽은 팀 색, 안쪽은 검정 + 흰 띠
      poly(dk,[0,.60,m*.2,.60,m*.2,.05,0,.05]);poly(wh,[0,.625,m*.2,.625,m*.2,.60,0,.60]);poly(ac,[m*.03,.345,m*.2,.345,m*.2,.325,m*.03,.325]);
      // 팔: 아래팔 검정, 흰 띠
      poly(dk,[m*.345,1.30,m*.70,1.30,m*.70,.80,m*.345,1.06]);poly(wh,[m*.318,1.30,m*.345,1.30,m*.345,1.0,m*.318,1.0]);poly(ac,[m*.300,1.30,m*.312,1.30,m*.312,1.0,m*.300,1.0]);}
    if(f){poly(wh,[-.2,1.055,.2,1.055,.2,1.035,-.2,1.035]);}
    else{poly(wh,[-.2,1.30,.2,1.30,.2,1.16,-.2,1.16]);poly(ac,[-.2,1.145,.2,1.145,.2,1.125,-.2,1.125]);poly(wh,[-.2,1.055,.2,1.055,.2,1.035,-.2,1.035]);}
    poly(dk,[-.07,1.44,.07,1.44,.07,1.7,-.07,1.7]);
    c.restore();
    var X=function(z){return (f?768:256)+z*.38*1024*(f?1:-1);},Y=function(y){return 1024-(y-.1)/1.42*1024;};
    c.textAlign='center';c.textBaseline='middle';
    var tx=function(t,x,y,sz,col,mw){c.save();c.translate(X(x),Y(y));c.scale(.54*1,1);c.font='900 '+sz+'px "Black Han Sans","Jua","Apple SD Gothic Neo",sans-serif';var w=c.measureText(t).width;if(w>mw)c.scale(mw/w,1);c.fillStyle=col;c.fillText(t,0,0);c.restore();};
    if(f){tx(s.name,0,1.235,82,lum>.72?'#12203a':wh,160);tx(String(no),0,1.125,70,lum>.72?'#12203a':wh,120);}else tx(s.name+' '+no,0,1.23,56,'#14202e',128);
    
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(X(0)-1,Y(1.42),2,f?0:Y(1.30)-Y(1.42));
  }});}
function mk(g,m,par,sh){var o=new T.Mesh(g,m);o.castShadow=sh!==false;par.add(o);return o;}
function skaterView(){
  var v={g:new T.Group(),b:{},key:'',pr:{up:1,cf:0,pw:0,gl:0,k:0,set:0,fall:0,win:0,lean:0}},B=BODY.bones;scene.add(v.g);v.j={};
  var bones=[],inv=[];B.forEach(function(n,i){var b=new T.Bone();v.g.add(b);v.b[n]=b;bones.push(b);var j=BODY.j[i];v.j[n]=new T.Vector3(j[0],j[1],j[2]);inv.push(new T.Matrix4().makeTranslation(-j[0],-j[1],-j[2]));b.position.copy(v.j[n]);});
  v.suit=new T.MeshPhysicalMaterial({color:0xd2d2d2,roughness:.46,metalness:.0,clearcoat:.8,clearcoatRoughness:.22,envMapIntensity:.55,skinning:true});
  v.body=new T.SkinnedMesh(geo.body,v.suit);v.body.castShadow=true;v.body.frustumCulled=false;v.g.add(v.body);v.body.bind(new T.Skeleton(bones,inv),new T.Matrix4());
  v.helm=new T.MeshPhysicalMaterial({roughness:.25,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide});
  var at=function(n,g,m){var o=mk(g,m,v.b[n]),j=v.j[n];o.position.set(-j.x,-j.y,-j.z);return o;};
  at('head',geo.head,mats.skin);at('head',geo.helmet,v.helm);at('head',geo.goggle,mats.visor);v.pony=at('head',geo.hair,mats.hair);
  at('handR',geo.gloveR,mats.glove);at('handL',geo.gloveL,mats.glove);
  ['R','L'].forEach(function(s){at('foot'+s,geo['boot'+s],mats.boot);var j=v.j['foot'+s],b=mk(geo.blade,mats.blade,v.b['foot'+s]);b.position.set(-j.x+.03,-j.y,0);var c=mk(geo.cup,mats.cup,v.b['foot'+s]);c.position.set(-j.x+.03,-j.y,0);});
  v.b.head.scale.setScalar(1.17);v.b.handR.scale.setScalar(.92);v.b.handL.scale.setScalar(.92);return v;}
/* ---------- 자세 ---------- */
var P={},Q,mA,mB,X,Y,Z;
function basis(d,h,out){Y.copy(d).normalize();Z.crossVectors(h,Y);if(Z.lengthSq()<1e-6)Z.set(0,0,1);Z.normalize();X.crossVectors(Y,Z);mA.makeBasis(X,Y,Z);return out.setFromRotationMatrix(mA);}
var rest={};
function restQ(n,d){if(!rest[n])rest[n]=basis(d,new T.Vector3(1,0,0),new T.Quaternion()).invert();return rest[n];}
function limb(v,a,b,c,A,tgt,pole,bend){ // 두 마디 뼈가 목표에 닿게
  var ja=v.j[a],jb=v.j[b],jc=v.j[c],l1=ja.distanceTo(jb),l2=jb.distanceTo(jc),d=P.d.subVectors(tgt,A),L=clamp(d.length(),.08,(l1+l2)*.998);d.normalize();
  var ca=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),sa=Math.sqrt(1-ca*ca),pp=P.p.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
  var K=P.k.copy(A).addScaledVector(d,l1*ca).addScaledVector(pp,l1*sa),E=P.e.copy(A).addScaledVector(d,L),h=P.h.copy(pp).multiplyScalar(bend);
  var qa=v.b[a].quaternion,qb=v.b[b].quaternion;v.b[a].position.copy(A);v.b[b].position.copy(K);v.b[c].position.copy(E);
  // 앞쪽(h) 기준: 허벅지는 무릎 쪽이 앞, 위팔은 팔꿈치 반대쪽이 앞
  basis(P.t.subVectors(K,A),h,qa).multiply(restQ(a,P.r.subVectors(jb,ja)));basis(P.t.subVectors(E,K),P.h.copy(pp).multiplyScalar(bend),qb).multiply(restQ(b,P.r.subVectors(jc,jb)));}
function eul(o,p,y,r){return o.setFromEuler(P.eu.set(r,y,-p,'YZX'));}
function off(v,a,b,q0){return P.o.subVectors(v.j[b],v.j[a]).applyQuaternion(q0);}
var F={x:0,y:0,z:0,w:0};
function footS(t,s,out){ // 직선: 받치기 → 옆으로 밀기 → 들어서 돌아오기
  if(t<.5){var a=t/.5;out.x=.05-.05*a;out.y=0;out.z=lerp(.02,.12,sm(a));out.w=.06;}
  else if(t<.74){a=sm((t-.5)/.24);out.x=lerp(0,-.24,a);out.y=0;out.z=lerp(.12,.66,a);out.w=lerp(.06,.42,a);}
  else{a=(t-.74)/.26;out.x=lerp(-.24,.05,a)-.20*Math.sin(a*PI);out.y=.13*Math.sin(a*PI);out.z=lerp(.66,.02,sm(a));out.w=lerp(.42,.06,a);}out.z*=s;out.w*=s;return out;}
function footC(t,s,out){ // 코너: 오른발이 왼발 앞을 넘어감
  var a;if(s>0){if(t<.5){a=t/.5;out.x=lerp(.20,.02,a);out.y=0;out.z=lerp(-.20,.16,sm(a));out.w=0;}else if(t<.72){a=sm((t-.5)/.22);out.x=lerp(.02,-.16,a);out.y=0;out.z=lerp(.16,.52,a);out.w=.25*a;}else{a=(t-.72)/.28;out.x=lerp(-.16,.20,a);out.y=.16*Math.sin(a*PI);out.z=lerp(.52,-.20,sm(a));out.w=.25*(1-a);}}
  else{if(t<.5){a=t/.5;out.x=lerp(.08,0,a);out.y=0;out.z=lerp(-.16,.02,a);out.w=0;}else if(t<.74){a=sm((t-.5)/.24);out.x=lerp(0,-.30,a);out.y=0;out.z=lerp(.02,.36,a);out.w=.12*a;}else{a=(t-.74)/.26;out.x=lerp(-.30,.08,a);out.y=.11*Math.sin(a*PI);out.z=lerp(.36,-.16,sm(a));out.w=.12*(1-a);}}return out;}
var f1={},f2={};
function mixF(o,b,k){o.x=lerp(o.x,b.x,k);o.y=lerp(o.y,b.y,k);o.z=lerp(o.z,b.z,k);o.w=lerp(o.w,b.w,k);}
function pose(v,s,dt,t){
  var p=v.pr,k=function(n,x,r){p[n]+=(x-p[n])*(1-Math.exp(-dt*r));return p[n];};
  var moving=s.v>.6,corner=s.c&&s.v>3&&!s.fin;
  var up=k('up',s.stand?1:s.fin?.62:0,s.stand?6:5),cf=k('cf',corner?1:0,7),pw=k('pw',moving&&!s.fin?(s.eff===2?1:s.eff===1?.72:0):0,6),se=k('set',s.set?1:0,11),K=k('k',s.kick?1:0,16),win=k('win',s.win?1:0,4),fall=k('fall',s.fall>0?1:0,s.fall>0?9:3.5);
  var lt=corner?clamp(Math.atan(s.v*s.v/(9.81*(R+s.d+.6)))*.92,0,.86):0,lean=k('lean',lt,6);
  if(K>.02)pw*=1-K;var th=s.ph/(2*PI),tR=((th%1)+1)%1,tL=(tR+.5)%1,sw=Math.sin(tR*2*PI),bz=Math.sin((tR-.02)*2*PI);
  // 골반
  var py=lerp(lerp(.545,.505,pw),.485,cf);py=lerp(py,.885,up);py=lerp(py,.60,se);py=lerp(py,.47,K);var br=Math.sin(t*2.1+v.i)*.006*up;
  var ph=P.ph.set(lerp(-.13,-.02,up)-.05*K,py+br,bz*.095*pw*(1-cf*.6));
  var pit=lerp(lerp(.92,1.02,pw),1.08,cf);pit=lerp(pit,.06,up);pit=lerp(pit,.72,se);pit=lerp(pit,1.12,K);
  var rl=-.20*cf,qh=eul(v.b.hips.quaternion,pit*.62,-sw*.10*pw,bz*.10*pw+rl*.3),qs=eul(v.b.spine.quaternion,pit*.86,sw*.05*pw,bz*.04*pw+rl*.7),qc=eul(v.b.chest.quaternion,pit*1.10,sw*.20*pw*(1-cf)+.12*cf,-bz*.05*pw+rl);
  v.b.hips.position.copy(ph);var sp=P.a.copy(ph).add(off(v,'hips','spine',qh));v.b.spine.position.copy(sp);var ch=P.b.copy(sp).add(off(v,'spine','chest',qs));v.b.chest.position.copy(ch);
  var nk=P.c.copy(ch).add(off(v,'chest','neck',qc)),hp=pit*.36;v.b.neck.position.copy(nk);eul(v.b.neck.quaternion,pit*.74,0,0);var hd=P.f.copy(nk).add(off(v,'neck','head',v.b.neck.quaternion));v.b.head.position.copy(hd);eul(v.b.head.quaternion,hp*.55-.02,.10*cf-(s.look||0),-lean*.45);
  // 다리
  for(var i=0;i<2;i++){var S=i?-1:1,n=i?'L':'R',tt=i?tL:tR;footS(tt,S,f1);footC(tt,S,f2);mixF(f1,f2,cf);
    f2.x=S>0?.02:-.03;f2.y=0;f2.z=.115*S;f2.w=.05*S;mixF(f1,f2,1-pw);                     // 활주
    f2.x=.0;f2.z=.10*S;f2.w=.14*S;mixF(f1,f2,up*(s.fin?.6:1));f2.x=S<0?.26:-.30;f2.z=S<0?-.14:.17;f2.w=S<0?-.15:.75;mixF(f1,f2,se);f2.x=S<0?.62:-.42;f2.z=.10*S;f2.w=0;mixF(f1,f2,K);
    var A=P.A.copy(ph).add(off(v,'hips','thigh'+n,qh)),tg=P.g.set(f1.x-.015,.095+f1.y,f1.z),cl=Math.cos(lean),sl=Math.sin(lean);
    // 다리가 안 닿으면 발을 당김
    for(var it=0;it<4;it++){tg.y=.095+(f1.y-tg.z*sl)/cl;var dx=tg.x-A.x,dz=tg.z-A.z,dy=tg.y-A.y,m=.775,hh=Math.sqrt(Math.max(.01,m*m-dy*dy)),hl=Math.hypot(dx,dz);if(hl>hh){tg.x=A.x+dx*hh/hl;tg.z=A.z+dz*hh/hl;}else break;}tg.y=.095+(f1.y-tg.z*sl)/cl;
    limb(v,'thigh'+n,'shin'+n,'foot'+n,A,tg,P.q.set(1,.12,S*.16+f1.w*.35),1);eul(v.b['foot'+n].quaternion,f1.y*2.2,-f1.w,0);}
  // 팔
  for(i=0;i<2;i++){S=i?-1:1;n=i?'L':'R';A=P.A.copy(ch).add(off(v,'chest','uarm'+n,qc));var a=sw*S,g=P.g; // a>0: 이쪽 발이 받치는 중 → 이쪽 팔은 뒤로
    var fr=sm(.5-a*.5);g.set(lerp(-.38,.52,fr),lerp(.93,.50,fr)+.05*Math.sin(fr*PI),S*lerp(.30,-.02,fr));
    var bk=P.t2.set(-.10,.80+.02*S,S*.035);g.lerp(bk,clamp(1-pw*(s.eff===1&&i?0.25:1.15),0,1));
    if(cf>.01){if(i){bk.set(.36,.11/Math.cos(lean)+Math.tan(lean)*.44,-.44);/* 왼손이 얼음 바로 위에 */g.lerp(bk,cf*clamp(lean*2.4,0,1));}
      else{bk.set(lerp(-.30,.40,fr),lerp(.95,.60,fr),lerp(.42,.16,fr));g.lerp(bk,cf*.9);}}
    bk.set(.03+.02*Math.sin(t+S),.80,S*.235);g.lerp(bk,up*(s.fin?.4:1));
    if(se>.01){if(i)bk.set(-.12,.86,-.38);else bk.set(.46,.70,.10);g.lerp(bk,se);}
    if(K>.01){bk.set(i?-.45:-.30,.86,S*.42);g.lerp(bk,K);}
    if(win>.01){bk.set(.10,1.72+.05*Math.sin(t*7),S*.40);g.lerp(bk,win);}
    limb(v,'uarm'+n,'farm'+n,'hand'+n,A,g,P.q.set(-.75,-.1+.5*(1-up),S*(.55+.5*cf)),-1);v.b['hand'+n].quaternion.copy(v.b['farm'+n].quaternion);}
  // 전체 위치·기울기
  var off2=Math.sin(lean)*.30;v.g.position.set(s.x+s.rx*off2,0,s.z+s.rz*off2);P.qy.setFromAxisAngle(P.up,s.h);P.qx.setFromAxisAngle(P.fx,-lean);
  if(fall>.01){var fy=(v.fy||0)+(s.fall>0?dt*(1.2+s.v*.22):0);v.fy=fy;P.qf.setFromAxisAngle(P.up,fy*fall);P.qy.multiply(P.qf);P.qx.setFromAxisAngle(P.fx,-lean*(1-fall)+1.32*fall);v.g.position.y=.17*fall;}else v.fy=0;
  v.g.quaternion.copy(P.qy).multiply(P.qx);}
/* ---------- 경기장 ---------- */
function perim(off2,n){var o=[],hx=HX+off2,hy=HY+off2,r=RC+off2,L=[[hx-r,hy-r,0],[-(hx-r),hy-r,1],[-(hx-r),-(hy-r),2],[hx-r,-(hy-r),3]];
  for(var c=0;c<4;c++){for(var i=0;i<=n;i++){var a=(c+i/n)*PI/2;o.push([L[c][0]+Math.cos(a)*r,-(L[c][1]+Math.sin(a)*r)]);}var N=L[(c+1)%4],A=o[o.length-1],aa=(c+1)*PI/2,b=[N[0]+Math.cos(aa)*r,-(N[1]+Math.sin(aa)*r)],m=Math.round(Math.hypot(b[0]-A[0],b[1]-A[1])/3);for(i=1;i<m;i++)o.push([lerp(A[0],b[0],i/m),lerp(A[1],b[1],i/m)]);}
  o.push(o[0].slice());return o;}
function wall(o0,y0,o1,y1,tile,m){var a=perim(o0,10),b=perim(o1,10),p=[],u=[],ix=[],L=0;for(var i=0;i<a.length;i++){if(i)L+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);p.push(a[i][0],y0,a[i][1],b[i][0],y1,b[i][1]);u.push(L,0,L,1);if(i){var k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1);}}
  var n=Math.max(1,Math.round(L/tile));for(i=0;i<u.length;i+=2)u[i]=-u[i]/L*n;var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();var o=new T.Mesh(g,m);arena.add(o);return o;}
function iceTex(){return mkc(2048,1024,function(c,w,h){var S=w/60,X=function(x){return (x+30)*S;},Y=function(y){return (15-y)*S;};
  var g=c.createRadialGradient(w/2,h/2,80,w/2,h/2,w*.6);g.addColorStop(0,'#dcebf6');g.addColorStop(1,'#cfe2f0');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(var i=0;i<1400;i++){c.fillStyle=Math.random()<.5?'rgba(255,255,255,.05)':'rgba(120,165,205,.045)';c.beginPath();c.arc(Math.random()*w,Math.random()*h,rnd(8,60),0,7);c.fill();}
  // 안쪽은 파란 얼음
  var oval=function(r){c.beginPath();c.arc(X(LS/2),Y(0),r*S,-PI/2,PI/2);c.arc(X(-LS/2),Y(0),r*S,PI/2,PI*1.5);c.closePath();};
  oval(R-.35);var ig=c.createLinearGradient(0,Y(8),0,Y(-8));ig.addColorStop(0,'#5d9fdb');ig.addColorStop(.5,'#86bdea');ig.addColorStop(1,'#5d9fdb');c.fillStyle=ig;c.fill();c.lineWidth=.14*S;c.strokeStyle='#1d5fb4';c.stroke();
  c.save();c.translate(X(0),Y(0));c.fillStyle='rgba(255,255,255,.92)';c.font='900 '+3.4*S+'px "Black Han Sans","Jua",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ICE DASH',0,-1.3*S);c.font='900 '+1.7*S+'px "Black Han Sans","Jua",sans-serif';c.fillText('몽팸 쇼트트랙',0,1.9*S);c.rotate(0);c.restore();
  // 날 자국(트랙을 따라)
  for(i=0;i<900;i++){var r=R+Math.pow(Math.random(),1.5)*6.5+.2,a=Math.random()*PI*2,l=rnd(.05,.5);c.lineWidth=rnd(.6,1.6);c.strokeStyle=Math.random()<.6?'rgba(255,255,255,'+rnd(.15,.5)+')':'rgba(90,140,190,'+rnd(.06,.2)+')';c.beginPath();var sx=Math.cos(a)>0?1:-1;if(Math.random()<.55)c.arc(X(sx*LS/2),Y(0),r*S,sx>0?-PI/2+rnd(0,2.6):PI/2+rnd(0,2.6),sx>0?-PI/2+rnd(.3,3.1):PI/2+rnd(.3,3.1));else{var x0=rnd(-LS/2,LS/2),yy=(Math.random()<.5?1:-1)*r;c.moveTo(X(x0),Y(yy));c.lineTo(X(x0+rnd(2,9)),Y(yy+rnd(-.5,.5)));}c.stroke();}
  // 결승선(검정 줄 + 체크), 출발선
  var fx=-LS/2+O.UF,sx0=-LS/2+O.SX;c.fillStyle='#11151c';c.fillRect(X(fx)-.05*S,Y(-R+.35),.1*S,7.1*S);for(i=0;i<8;i++)for(var j=0;j<2;j++){c.fillStyle=(i+j)%2?'#11151c':'#fff';c.fillRect(X(fx+.05+j*.22),Y(-R-i*.88+.35),.22*S,.88*S);}
});}
var SP=[['KOALA VOLT','#0a7a76','#fff'],['ICE DASH','#101f3d','#fff'],['TURBO MANDU','#d9480f','#fff'],['몽팸게임방','#f4f7fa','#12203a'],['ROCKET RAMEN','#8f1022','#fff'],['DINO GRIP','#f3bb1c','#14202e'],['MONG PENG','#1746b0','#fff'],['COMET FUEL','#14202e','#ffd23f']];
function build(){
  arena=new T.Group();scene.add(arena);scene.background=new T.Color(0x04070d);scene.fog=new T.Fog(0x070c16,45,120);
  // 반사용 환경(천장 조명)
  var es=new T.Scene();es.background=new T.Color(0x0b1322);var em=function(c,k){return new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide});};
  for(var i=-2;i<=2;i++){var e=new T.Mesh(new T.BoxGeometry(1.1,.1,9),em(0xfff6e6,9));e.position.set(i*4,7,0);es.add(e);}
  e=new T.Mesh(new T.PlaneGeometry(40,40),em(0xaecbe6,.62));e.rotation.x=-PI/2;e.position.y=-3;es.add(e);[[0,-12,0x3f6fd0],[0,12,0xd05a3a]].forEach(function(a){e=new T.Mesh(new T.BoxGeometry(24,1.2,.2),em(a[2],2.4));e.position.set(0,2.6,a[1]);es.add(e);});
  var pm=new T.PMREMGenerator(rd);env=pm.fromScene(es,.02).texture;scene.environment=env;
  scene.add(new T.HemisphereLight(0xdfeaff,0x9fb8d0,.36));sun=new T.DirectionalLight(0xfff3e2,1.35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);var sc=sun.shadow.camera;sc.left=-9;sc.right=9;sc.top=9;sc.bottom=-9;sc.near=1;sc.far=40;sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=3;scene.add(sun,sun.target);
  var rim=new T.DirectionalLight(0x8fb8ff,.55);rim.position.set(-6,8,10);scene.add(rim);
  // 얼음
  var m=new T.MeshStandardMaterial({map:iceTex(),color:0xdfe9f2,roughness:.30,metalness:0,envMapIntensity:.12});
  m.onBeforeCompile=function(s){s.uniforms.rT=iceU.t;s.uniforms.rR=iceU.r;s.uniforms.rK=iceU.k;s.fragmentShader='uniform sampler2D rT;uniform vec2 rR;uniform float rK;\nfloat hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',
    'vec2 ru=vec2(gl_FragCoord.x/rR.x,1.-gl_FragCoord.y/rR.y);float cs=clamp(dot(normalize(vViewPosition),normal),0.,1.);float fr=.32+.55*pow(1.-cs,2.4);vec3 rc=vec3(0.);float jt=hs(gl_FragCoord.xy)-.5;for(int i=0;i<5;i++){float o=(float(i)-2.+jt)*.0055;rc+=texture2D(rT,ru+vec2(o*.28,o),.8).rgb;}rc/=5.;gl_FragColor.rgb=mix(gl_FragColor.rgb,rc,fr*rK);\n#include <tonemapping_fragment>');};
  ice=new T.Mesh(new T.PlaneGeometry(60,30),m);ice.rotation.x=-PI/2;ice.receiveShadow=true;scene.add(ice);
  // 펜스
  var ad=mkc(4096,128,function(c,w,h){var n=SP.length,k=w/n;SP.forEach(function(s,i){c.fillStyle=s[1];c.fillRect(i*k,0,k,h);c.fillStyle=s[2];c.font='900 62px "Black Han Sans","Jua",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s[0],i*k+k/2,h*.52);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(i*k,0,4,h);});c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,h-12,w,12);});ad.wrapS=T.RepeatWrapping;
  wall(0,0,0,1.02,34,new T.MeshStandardMaterial({map:ad,roughness:.55,side:T.DoubleSide,envMapIntensity:.4}));wall(-.05,1.0,.32,1.09,4,new T.MeshStandardMaterial({color:0xeef3f8,roughness:.4,side:T.DoubleSide}));wall(-.02,0,-.02,.10,4,new T.MeshStandardMaterial({color:0xf0b51d,roughness:.5,side:T.DoubleSide}));
  // 관중석
  var st=new T.MeshStandardMaterial({color:0x131b29,roughness:.95,side:T.DoubleSide,envMapIntensity:.15}),ROW=11,seats=[];
  wall(.32,1.09,1.5,1.0,4,st);for(i=0;i<ROW;i++){var o0=1.5+i*.92,y=1.0+i*.5;wall(o0,y,o0+.92,y,4,st);wall(o0+.92,y,o0+.92,y+.5,4,st);var pp=perim(o0+.45,14),acc=0;for(var j=1;j<pp.length;j++){var a=pp[j-1],b=pp[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<L;acc+=.66){if(Math.random()<.13)continue;var t=acc/L;seats.push([lerp(a[0],b[0],t),y,lerp(a[1],b[1],t)]);}acc-=L;}}
  var top=1.5+ROW*.92,ty=1.0+ROW*.5;
  led=mkc(4096,96,function(c,w,h){c.fillStyle='#05070c';c.fillRect(0,0,w,h);var A=[['ICE DASH','#ff5a3c'],['다윤 파이팅!','#ffffff'],['111.12 M','#62c8ff'],['마지막 한 바퀴','#ffd23f'],['MONGFAM','#7dffcf'],['날 내밀기!','#ff8fb3'],['KOALA VOLT','#62c8ff'],['시헌 응원석','#ffffff']],k=w/A.length;A.forEach(function(s,i){c.fillStyle=s[1];c.font='900 60px "Black Han Sans","Jua",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s[0],i*k+k/2,h*.53);});});led.wrapS=T.RepeatWrapping;
  wall(top,ty,top,ty+1.05,30,new T.MeshBasicMaterial({map:led,side:T.DoubleSide,fog:false}));wall(top,ty+1.05,top+9,ty+7,4,new T.MeshBasicMaterial({side:T.DoubleSide,map:(function(){var x=mkc(512,256,function(c,w,h){c.fillStyle='#070b13';c.fillRect(0,0,w,h);for(var r=0;r<14;r++)for(var i=0;i<34;i++){if(Math.random()<.2)continue;var x=i*15+(r%2)*7,y=r*18+10,co=['#2b3142','#3a2a30','#23364a','#4a3f2a','#39424f'][Math.random()*5|0];c.fillStyle=co;c.fillRect(x-5,y,10,10);c.fillStyle='#4a3a34';c.beginPath();c.arc(x,y-3,3.4,0,7);c.fill();}});x.wrapS=T.RepeatWrapping;return x;})()}));
  wall(top+9,ty+7,top+9,ty+14,4,new T.MeshBasicMaterial({color:0x04070d,side:T.DoubleSide}));
  // 관중
  var mkP=function(only){var b=new T.CylinderGeometry(.215,.17,.42,8,1);b.scale(1,1,.68);var sh=new T.SphereGeometry(.215,8,4,0,PI*2,0,PI/2);sh.scale(1,.55,.68);var h=new T.IcosahedronGeometry(.118,1),am=new T.CylinderGeometry(.055,.05,.36,5);am.rotateZ(.25);var am2=am.clone();am2.rotateZ(-.5);var lg=new T.BoxGeometry(.32,.16,.34),P0=[],N0=[],C0=[];[[b,.36,0],[sh,.57,0],[am,.38,0,-.0,.25],[am2,.38,0,0,-.25],[lg,.09,2],[h,.82,1]].filter(function(z){return (z[2]===1)===only;}).forEach(function(z){var g=z[0].toNonIndexed(),p=g.attributes.position.array,n=g.attributes.normal.array;for(var i=0;i<p.length;i+=3){P0.push(p[i]+(z[4]||0),p[i+1]+z[1],p[i+2]);N0.push(n[i],n[i+1],n[i+2]);if(z[2]){var hr=p[i+1]>.03||p[i+2]<-.05?1:0;C0.push(hr?.06:1.5,hr?.05:.95,hr?.045:.66);}else if(z[2]===2)C0.push(.25,.27,.33);else C0.push(1,1,1);}});var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P0,3));g.setAttribute('normal',new T.Float32BufferAttribute(N0,3));g.setAttribute('color',new T.Float32BufferAttribute(C0,3));return g;},cg=mkP(false);
  crowd=new T.InstancedMesh(cg,new T.MeshLambertMaterial({vertexColors:true}),seats.length);var M=new T.Matrix4(),CC=[0x7a2323,0x26406e,0x8a8f98,0x9b7a22,0x23282f,0x355b46,0x55306e,0xa9adb5,0x2d2f38,0x6b3a22];crowd.userData.s=seats;var heads=new T.InstancedMesh(mkP(true),new T.MeshLambertMaterial({vertexColors:true}),seats.length);crowd.add(heads);
  seats.forEach(function(s,i){var k=rnd(.88,1.12);M.makeRotationY(Math.atan2(-s[0]*.35,-s[2])+rnd(-.5,.5));M.scale(new T.Vector3(k,k,k));M.setPosition(s[0]+rnd(-.08,.08),s[1],s[2]+rnd(-.08,.08));crowd.setMatrixAt(i,M);heads.setMatrixAt(i,M);heads.setColorAt(i,new T.Color(1,1,1).multiplyScalar(rnd(.28,.6)));crowd.setColorAt(i,new T.Color(CC[Math.random()*CC.length|0]).convertSRGBToLinear().multiplyScalar(rnd(.35,.9)));});arena.add(crowd);
  // 천장 조명
  var lm=new T.MeshBasicMaterial({color:new T.Color(1,.96,.88).multiplyScalar(2.2),fog:false}),tr=new T.MeshBasicMaterial({color:0x111a28});for(i=-4;i<=4;i++){[-8.5,8.5].forEach(function(z){var l=new T.Mesh(new T.BoxGeometry(2.6,.12,.7),lm);l.position.set(i*7,13,z);arena.add(l);});}
  [-8.5,0,8.5].forEach(function(z){var b=new T.Mesh(new T.BoxGeometry(76,.18,.18),tr);b.position.set(0,13.4,z);arena.add(b);});for(i=-5;i<=5;i++){var b2=new T.Mesh(new T.BoxGeometry(.18,.18,40),tr);b2.position.set(i*7,13.6,0);arena.add(b2);}
  // 전광판
  var sb=mkc(512,256,function(){});O.sbc=sb.image.getContext('2d');O.sbt=sb;var box=new T.Mesh(new T.BoxGeometry(6,3,6),[0,1,2,3,4,5].map(function(i){return i===2||i===3?tr:new T.MeshBasicMaterial({map:sb,fog:false});}));box.position.set(0,10.2,0);arena.add(box);
  // 블록·별·고리
  var bk=new T.Group();blocks=[];for(var cx=1;cx>=-1;cx-=2)for(var k=0;k<7;k++){var th=k*PI/6,g=new T.Group();g.userData.o=[cx*(LS/2+R*Math.sin(th)),-(-cx*R*Math.cos(th))];mk(geo.puck,mats.black,g);var c2=mk(geo.puck2,mats.yel,g);c2.position.y=.055;g.position.set(g.userData.o[0],.025,g.userData.o[1]);bk.add(g);blocks.push(g);}scene.add(bk);
  stars=[];var sh=new T.Shape();for(i=0;i<10;i++){var ra=i%2?.13:.30,an=i*PI/5+PI/2;sh[i?'lineTo':'moveTo'](Math.cos(an)*ra,Math.sin(an)*ra);}var sg=new T.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2});sg.center();var sm2=new T.MeshStandardMaterial({color:0xffc21a,metalness:.75,roughness:.25,emissive:0x7a4a00,envMapIntensity:1.6});for(i=0;i<10;i++){var s1=mk(sg,sm2,scene);s1.visible=false;stars.push(s1);}
  ring=new T.Mesh(new T.RingGeometry(.62,.70,48),new T.MeshBasicMaterial({color:0xffb020,transparent:true,opacity:.5,depthWrite:false,fog:false}));ring.rotation.x=-PI/2;ring.position.y=.012;scene.add(ring);
  // 얼음 가루
  var N=700,g3=new T.BufferGeometry();spray={n:N,i:0,p:new Float32Array(N*3).fill(-9),v:new Float32Array(N*3),t:new Float32Array(N)};g3.setAttribute('position',new T.BufferAttribute(spray.p,3));spray.m=new T.Points(g3,new T.PointsMaterial({size:.055,map:mkc(32,32,function(c){var g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,32,32);}),transparent:true,depthWrite:false,opacity:.9,fog:false}));spray.m.frustumCulled=false;scene.add(spray.m);
  // 날 자국·안내 선
  var strip=function(n,m){var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*4),4));var o=new T.Mesh(g,m);o.frustumCulled=false;scene.add(o);o.renderOrder=1;return o;};
  trail=strip(6*46*6,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));
  for(i=0;i<2;i++)guideM.push(strip(60*6,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false})));
  var fm=new T.SpriteMaterial({map:mkc(64,64,function(c){var g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(230,240,255,.8)');g.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
  for(i=0;i<9;i++){var f=new T.Sprite(fm);f.visible=false;f.userData.t=rnd(0,2);scene.add(f);flashes.push(f);}
  [-1,1].forEach(function(z){for(var i=-4;i<=4;i++){var g=new T.Sprite(fm.clone());g.material.opacity=.5;g.scale.set(5,2.6,1);g.position.set(i*7,12.9,z*8.5);arena.add(g);}});
}
function init(canvas,opt){if(ok)return true;T=window.THREE;BODY=window.SKATE_BODY;if(!T||!BODY)return false;O=opt;cv=canvas;
  try{rd=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){return false;}
  rd.outputEncoding=T.sRGBEncoding;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.0;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.physicallyCorrectLights=false;
  scene=new T.Scene();cam=new T.PerspectiveCamera(50,1,.12,160);cam2=new T.PerspectiveCamera();cam2.matrixAutoUpdate=false;
  ['d','p','k','e','h','t','r','o','ph','a','b','c','f','A','g','q','t2','up','fx'].forEach(function(n){P[n]=new T.Vector3();});P.up.set(0,1,0);P.fx.set(1,0,0);P.eu=new T.Euler();P.qy=new T.Quaternion();P.qx=new T.Quaternion();P.qf=new T.Quaternion();Q=new T.Quaternion();mA=new T.Matrix4();mB=new T.Matrix4();X=new T.Vector3();Y=new T.Vector3();Z=new T.Vector3();
  rt=new T.WebGLRenderTarget(256,256,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,type:T.HalfFloatType});iceU={t:{value:rt.texture},r:{value:new T.Vector2(1,1)},k:{value:1}};
  geo.body=bodyGeo(BODY.body);['head','helmet','goggle','hair'].forEach(function(n){geo[n]=baseGeo(BODY[n]);});geo.gloveR=baseGeo(BODY.glove);geo.gloveL=mirZ(geo.gloveR);geo.bootR=baseGeo(BODY.boot);geo.bootL=mirZ(geo.bootR);
  geo.blade=new T.BoxGeometry(.40,.022,.0035);geo.blade.translate(0,.011,0);geo.cup=new T.BoxGeometry(.30,.028,.013);geo.cup.translate(0,.035,0);geo.puck=new T.CylinderGeometry(.17,.19,.06,20);geo.puck2=new T.CylinderGeometry(.13,.16,.05,20);
  mats.skin=new T.MeshPhysicalMaterial({color:0xfff1e4,vertexColors:true,roughness:.55,envMapIntensity:.45});mats.visor=new T.MeshPhysicalMaterial({color:0x1a0d06,roughness:.06,metalness:.7,clearcoat:1,envMapIntensity:2.2});mats.hair=new T.MeshStandardMaterial({color:0x17100e,roughness:.5});mats.glove=new T.MeshStandardMaterial({color:0x12151b,roughness:.55});mats.boot=new T.MeshPhysicalMaterial({color:0x0e1116,roughness:.35,clearcoat:.7,clearcoatRoughness:.2});mats.blade=new T.MeshStandardMaterial({color:0xe6eef6,metalness:1,roughness:.18});mats.cup=new T.MeshStandardMaterial({color:0x30353d,metalness:.6,roughness:.4});mats.black=new T.MeshStandardMaterial({color:0x0c0e12,roughness:.5});mats.yel=new T.MeshStandardMaterial({color:0xf5c21b,roughness:.45});
  build();var seen=new Set();scene.traverse(function(o){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(m&&m.color&&!seen.has(m)){seen.add(m);m.color.convertSRGBToLinear();if(m.emissive)m.emissive.convertSRGBToLinear();}});});['skin','visor','hair','glove','boot','blade','cup'].forEach(function(k){if(!seen.has(mats[k]))mats[k].color.convertSRGBToLinear();});ok=true;resize();return true;}
function resize(){if(!ok)return;W=innerWidth;H=innerHeight;pr=Math.min(window.devicePixelRatio||1,[1,1.35,2][q]);rd.setPixelRatio(pr);rd.setSize(W,H,false);var k=q===2?.5:.38;rt.setSize(Math.max(64,W*pr*k|0),Math.max(64,H*pr*k|0));iceU.r.value.set(W*pr,H*pr);cam.aspect=W/H;}
function puff(x,y,z,vx,vy,vz,t){var s=spray,i=s.i=(s.i+1)%s.n;s.p[i*3]=x;s.p[i*3+1]=y;s.p[i*3+2]=z;s.v[i*3]=vx;s.v[i*3+1]=vy;s.v[i*3+2]=vz;s.t[i]=t;}
function quad(a,c,i,A,B,w,col,al){var dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,q2=[A[0]+nx,A[1]+nz,A[0]-nx,A[1]-nz,B[0]+nx,B[1]+nz,B[0]+nx,B[1]+nz,A[0]-nx,A[1]-nz,B[0]-nx,B[1]-nz];for(var k=0;k<6;k++){a[(i+k)*3]=q2[k*2];a[(i+k)*3+1]=.008;a[(i+k)*3+2]=q2[k*2+1];c[(i+k)*4]=col[0];c[(i+k)*4+1]=col[1];c[(i+k)*4+2]=col[2];c[(i+k)*4+3]=al;}return i+6;}
function done(o,n){o.geometry.setDrawRange(0,n);o.geometry.attributes.position.needsUpdate=true;o.geometry.attributes.color.needsUpdate=true;}
/* d: {t,dt,paused,cam:{p:[x,y,z],l:[x,y,z],fov},sk:[…],stars:[[x,z]…],knocks,guides:[{p:[[x,z]…],c}],clock,flash} */
function draw(d){if(!ok)return;var now=performance.now(),dt=d.paused?0:clamp(d.dt,0,.05);
  if(lastT&&!document.hidden){var f=now-lastT;if(f<200){ft+=(f-ft)*.04;if(++ftN>110&&ft>25&&q>0&&!O.fixq){q--;ftN=0;ft=16;if(q===0){rd.shadowMap.autoUpdate=true;}resize();}}}lastT=now;
  if(innerWidth!==W||innerHeight!==H)resize();
  d.sk.forEach(function(s,i){var v=V[i]||(V[i]=skaterView());v.i=i;v.g.visible=true;var key=s.name+s.suit+s.helm+i;if(v.key!==key){v.key=key;if(v.suit.map)v.suit.map.dispose();v.suit.map=suitTex(s,i+1);v.suit.needsUpdate=true;v.helm.color.set(s.helm).convertSRGBToLinear();v.pr.up=s.stand?1:0;}
    pose(v,s,dt,d.t);if(d.near&&!s.me){var cx=s.x-d.cam.p[0],cz=s.z-d.cam.p[2],lx=d.cam.l[0]-d.cam.p[0],lz=d.cam.l[2]-d.cam.p[2],dz=(cx*lx+cz*lz)/Math.hypot(lx,lz);v.g.visible=dz>d.near;}
    if(dt&&s.v>2&&s.fall<=0&&!s.fin){['R','L'].forEach(function(n){var b=v.b['foot'+n];P.t.copy(b.position).applyQuaternion(v.g.quaternion).add(v.g.position);var hard=s.slide||(s.eff===2);if(P.t.y<.17&&Math.random()<(hard?.75:.22)){var c=Math.cos(s.h),sn=-Math.sin(s.h),k=s.slide?2:1,sd=n==='R'?1:-1;for(var z=0;z<(s.slide?4:2);z++)puff(P.t.x-c*.15,.03,P.t.z-sn*.15,c*s.v*.45+s.rx*sd*rnd(.2,1.3)*k,rnd(.4,1.7)*k,sn*s.v*.45+s.rz*sd*rnd(.2,1.3)*k,rnd(.2,.45));}});}
    if(dt&&s.fall>0)for(var z=0;z<5;z++)puff(s.x+rnd(-.5,.5),.05,s.z+rnd(-.5,.5),rnd(-1,1)+Math.cos(s.h)*s.v*.5,rnd(.5,2.4),rnd(-1,1)-Math.sin(s.h)*s.v*.5,rnd(.3,.6));
    if(s.me){ring.position.x=v.g.position.x;ring.position.z=v.g.position.z;ring.visible=!d.noring;}});
  for(var i=d.sk.length;i<V.length;i++)V[i].g.visible=false;
  for(i=0;i<spray.n;i++){if(spray.t[i]>0){spray.t[i]-=dt;var a=i*3;spray.v[a+1]-=7*dt;spray.p[a]+=spray.v[a]*dt;spray.p[a+1]=Math.max(.01,spray.p[a+1]+spray.v[a+1]*dt);spray.p[a+2]+=spray.v[a+2]*dt;if(spray.t[i]<=0)spray.p[a+1]=-9;}}spray.m.geometry.attributes.position.needsUpdate=true;
  var n=0,ta=trail.geometry.attributes.position.array,tc=trail.geometry.attributes.color.array;d.sk.forEach(function(s){var tr=s.tr||[];for(var i=1;i<tr.length&&n<ta.length/3-6;i++){var a=tr[i-1],b=tr[i];if(Math.hypot(a.x-b.x,a.y-b.y)<3)n=quad(ta,tc,n,[a.x,-a.y],[b.x,-b.y],.014,[.42,.58,.74],.55*i/tr.length);}});done(trail,n);
  for(i=0;i<2;i++){var g=d.guides&&d.guides[i];n=0;if(g){var ga=guideM[i].geometry.attributes.position.array,gc=guideM[i].geometry.attributes.color.array;for(var j=1;j<g.p.length&&j<60;j++)n=quad(ga,gc,n,g.p[j-1],g.p[j],.15,g.c,.62*clamp((g.p.length-j)/14,0,1));}done(guideM[i],n);}
  stars.forEach(function(o,i){var s=d.stars[i];o.visible=!!s;if(s){o.position.set(s[0],.5+.07*Math.sin(d.t*4+i),s[1]);o.rotation.y=d.t*2.4+i;}});
  blocks.forEach(function(b){var x=b.userData.o[0],z=b.userData.o[1],ox=0,oz=0;(d.knocks||[]).forEach(function(k){if(Math.hypot(k.x-x,-k.y-z)<1.2){ox+=(x-k.x)*.4*k.t;oz+=(z+k.y)*.4*k.t;}});b.position.x=x+ox;b.position.z=z+oz;});
  led.offset.x=(d.t*.012)%1;crowd.position.y=d.cheer?Math.abs(Math.sin(d.t*6))*.05:0;
  flashes.forEach(function(f){f.userData.t-=dt;if(f.userData.t<0){f.userData.t=d.cheer?rnd(.1,.7):rnd(.5,3);var s=crowd.userData.s[Math.random()*crowd.userData.s.length|0];f.position.set(s[0],s[1]+.7,s[2]);f.visible=true;f.userData.o=.09;}if(f.visible){f.userData.o-=dt;f.scale.setScalar(1.5*clamp(f.userData.o/.09,.1,1));if(f.userData.o<=0)f.visible=false;}});
  if(O.sbs!==d.clock){O.sbs=d.clock;var c=O.sbc;c.fillStyle='#071222';c.fillRect(0,0,512,256);c.fillStyle='#ffd23f';c.font='900 40px "Black Han Sans","Jua",sans-serif';c.textAlign='center';c.fillText('ICE DASH',256,54);c.fillStyle='#fff';c.font='900 118px "Chakra Petch",sans-serif';c.fillText(d.clock,256,172);c.fillStyle='#ff5a3c';c.font='900 38px "Black Han Sans","Jua",sans-serif';c.fillText(d.sub||'',256,228);O.sbt.needsUpdate=true;}
  var C=d.cam;cam.position.set(C.p[0],C.p[1],C.p[2]);cam.up.set(0,1,0);cam.lookAt(C.l[0],C.l[1],C.l[2]);if(C.roll)cam.rotateZ(C.roll);cam.fov=C.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  var fx=C.f?C.f[0]:C.l[0],fz=C.f?C.f[1]:C.l[2];sun.target.position.set(fx,0,fz);sun.position.set(fx+4.5,13,fz-5.5);
  // 얼음에 비친 모습
  ice.visible=false;trail.visible=ring.visible=false;guideM[0].visible=guideM[1].visible=false;var vr=ring.userData;crowd.visible=q===2;
  mB.copy(cam.matrixWorld);var e=mB.elements;e[1]*=-1;e[5]*=-1;e[9]*=-1;e[13]*=-1;e[4]*=-1;e[5]*=-1;e[6]*=-1;cam2.matrixWorld.copy(mB);cam2.matrix.copy(mB);cam2.matrixWorldInverse.copy(mB).invert();cam2.projectionMatrix.copy(cam.projectionMatrix);cam2.projectionMatrixInverse.copy(cam.projectionMatrixInverse);mB.decompose(cam2.position,cam2.quaternion,cam2.scale);
  iceU.k.value=q?1:0;if(q){var tm=rd.toneMapping;rd.toneMapping=T.NoToneMapping;rd.setRenderTarget(rt);rd.clear();rd.render(scene,cam2);rd.setRenderTarget(null);rd.toneMapping=tm;}
  ice.visible=true;trail.visible=true;ring.visible=!d.noring;guideM[0].visible=guideM[1].visible=true;crowd.visible=true;rd.render(scene,cam);}
function proj(x,y,z){tmp=tmp||new T.Vector3();tmp.set(x,y,z).project(cam);return tmp.z<1?{x:(tmp.x+1)/2*W,y:(1-tmp.y)/2*H}:null;}
function head(i){var v=V[i];if(!v)return null;P.t.copy(v.b.head.position).applyQuaternion(v.g.quaternion).add(v.g.position);return [P.t.x,P.t.y,P.t.z];}
window.Skate3D={init:init,draw:draw,proj:proj,head:head,get ok(){return ok;},get q(){return q;},set q(x){q=x;resize();},V:V};
})();
