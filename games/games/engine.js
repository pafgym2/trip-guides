/* 배기음·팝콘·타이어 비명 (녹음이나 외부 음원 없이 전부 계산으로 만든 소리)
   실린더가 하나씩 터지는 압력 모양을 시간 순서대로 쌓고 배기관 울림을 입혀 짧은 반복 소리를 만든 뒤, 회전수에 맞춰 빠르기를 바꾼다. */
(function(){
'use strict';
var TYPES={
  v6:{n:'V6 터보',cyl:6,f0:105,f1:400,un:[1,.88,1.06,.92,1.04,.9],jit:.05,res:[[150,1.6,7],[390,2.2,7],[980,2.4,5],[2300,2.5,3]],br:.55,nz:.5,wh:.02,drive:2.2},
  v8:{n:'V8 으르렁',cyl:8,f0:95,f1:430,un:[1.25,.7,1.1,.62,1.2,.78,1.05,.6],jit:.10,res:[[120,1.6,9],[300,2.0,8],[720,2.2,5],[1900,2.4,2]],br:.5,nz:.6,wh:0,drive:2.8},
  v10:{n:'V10 비명',cyl:10,f0:130,f1:640,un:[1,.86,1.05,.9,1.08,.94,1.02,.84,1.04,.92],jit:.03,res:[[210,1.7,6],[560,2.2,7],[1250,2.6,6],[2700,2.6,4]],br:.72,nz:.4,wh:0,drive:2.2},
  v12:{n:'V12 노래',cyl:12,f0:140,f1:720,un:[1,.95,1.03,.97,1.02,.96,1.04,.95,1,.98,1.03,.96],jit:.015,res:[[260,1.7,6],[640,2.6,8],[1500,2.8,5],[3000,2.6,3]],br:.62,nz:.28,wh:0,drive:1.7}};
var ORDER=['v10','v8','v6','v12'],CA={},PC={},SC={};
function peak(x,sr,f,q,db){ // 돌고 도는 소리라서 두 바퀴 돌려 이음매를 없앰
  var A=Math.pow(10,db/40),w=2*Math.PI*Math.min(f,sr*.45)/sr,al=Math.sin(w)/(2*q),c=Math.cos(w),a0=1+al/A,b0=(1+al*A)/a0,b1=-2*c/a0,b2=(1-al*A)/a0,a1=b1,a2=(1-al/A)/a0,x1=0,x2=0,y1=0,y2=0,n=x.length,o=new Float32Array(n);
  for(var p=0;p<2;p++)for(var i=0;i<n;i++){var v=x[i],y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=y;o[i]=y;}return o;}
function low(x,sr,f){var k=1-Math.exp(-2*Math.PI*f/sr),y=0,n=x.length,o=new Float32Array(n);for(var p=0;p<2;p++)for(var i=0;i<n;i++){y+=(x[i]-y)*k;o[i]=y;}return o;}
function high(x,sr,f){var l=low(x,sr,f),o=new Float32Array(x.length);for(var i=0;i<o.length;i++)o[i]=x[i]-l[i];return o;}
function loop(a,t,f,load){ // f: 1초에 터지는 횟수
  var sr=a.sampleRate,cyc=Math.max(6,Math.round(f*.85/t.cyl)),nf=cyc*t.cyl,per=sr/f,L=Math.round(nf*per),x=new Float32Array(L),i,k;per=L/nf;
  for(k=0;k<nf;k++){var c=k%t.cyl,am=t.un[c]*(1+(Math.random()-.5)*(load?.16:.6)),st=(k+(c%2?t.jit:-t.jit)+(Math.random()-.5)*.03+1)*per,ln=per*(load?.95:.75),dk=per*(load?.13:.15),at=Math.max(1.5,per*.025);
    if(!load&&Math.random()<.10)am*=1.9;
    for(i=0;i<ln*1.6;i++){var e=(1-Math.exp(-i/at))*Math.exp(-i/dk),s=e*(1+(Math.random()-.5)*t.nz*2)-.32*Math.exp(-Math.pow((i-per*.55)/(per*.2),2));x[((st+i)|0)%L]+=s*am;}}
  x=high(x,sr,55);t.res.forEach(function(r){x=peak(x,sr,r[0],r[1],r[2]*(load?1:.8));});
  /* 중간음 키우기: 작은 스피커에서도 '웅'이 아니라 '와앙'으로 들리게 */var hi=high(high(x,sr,750),sr,Math.min(1100,f*2.2)),e0=0,e1=0;for(i=0;i<L;i++){e0+=x[i]*x[i];e1+=hi[i]*hi[i];}var hk=Math.sqrt(e0/(e1||1))*(load?.62+.35*t.br:.5);for(i=0;i<L;i++)x[i]=x[i]*.8+hi[i]*hk;
  var m=0;for(i=0;i<L;i++)m+=x[i]*x[i];m=Math.sqrt(m/L)||1;var d=load?t.drive:t.drive*.6;for(i=0;i<L;i++)x[i]=Math.tanh(x[i]/m*.55*d);
  x=low(x,sr,load?2600+5200*t.br:1700);m=0;for(i=0;i<L;i++)m+=x[i]*x[i];m=Math.sqrt(m/L)||1;for(i=0;i<L;i++)x[i]*=.2/m;
  var b=a.createBuffer(1,L,sr);b.getChannelData(0).set(x);return b;}
function bands(a,ty){var K=ty+a.sampleRate;if(CA[K])return CA[K];var t=TYPES[ty],o=[],n=4;for(var i=0;i<n;i++){var f=t.f0*Math.pow(t.f1/t.f0,(i+.35)/(n-.3));o.push({f:f,b:loop(a,t,f,1),load:1});}
  [.12,.62].forEach(function(p){var f=t.f0*Math.pow(t.f1/t.f0,p);o.push({f:f,b:loop(a,t,f,0),load:0});});return CA[K]=o;}
function pops(a){var K=a.sampleRate;if(PC[K])return PC[K];var o=[];for(var j=0;j<6;j++){var L=K*.2|0,x=new Float32Array(L),f1=700+Math.random()*900,dk=.009+Math.random()*.012,ph=0,f=120+Math.random()*50;
    for(var i=0;i<L;i++){var s=i/K;ph+=2*Math.PI*(45+f*Math.exp(-s*26))/K;x[i]=(Math.random()*2-1)*(1.15*Math.exp(-s/dk)+.22*Math.exp(-s/.05))+Math.sin(ph)*.9*Math.exp(-s/.035);}
    x=peak(x,K,f1,1.4,9);x=peak(x,K,260,1.3,6);var m=0;for(i=0;i<L;i++)m=Math.max(m,Math.abs(x[i]));for(i=0;i<L;i++)x[i]=Math.tanh(x[i]/m*2.2)*Math.min(1,i/20)*Math.min(1,(L-i)/400);
    var b=a.createBuffer(1,L,K);b.getChannelData(0).set(x);o.push(b);}return PC[K]=o;}
function noise(a){var K='n'+a.sampleRate;if(SC[K])return SC[K];var b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return SC[K]=b;}
function src(a,b,out,g){var s=a.createBufferSource();s.buffer=b;s.loop=true;s.connect(g);g.connect(out);s.start(0,Math.random()*b.duration*.9);return s;}
/* 엔진 하나. set(회전수 4000~12000, 악셀 0~1) */
function create(a,dest,o){o=o||{};var ty=TYPES[o.type]?o.type:'v10',t=TYPES[ty],vol=o.vol||1,B=bands(a,ty),PB=pops(a),now=function(x){return x==null?a.currentTime:x;};
  var mix=a.createGain(),lp=a.createBiquadFilter(),g=a.createGain(),pn=a.createStereoPanner?a.createStereoPanner():null,out=pn||g;mix.gain.value=1;lp.type='lowpass';lp.Q.value=.6;lp.frequency.value=3000;g.gain.value=0;mix.connect(lp);lp.connect(g);if(pn){g.connect(pn);pn.pan.value=o.pan||0;pn.connect(dest);}else g.connect(dest);
  var L=B.map(function(b){var q=a.createGain();q.gain.value=0;return{b:b,g:q,s:src(a,b.b,mix,q)};});
  var tw=null,tg=null;if(t.wh){tw=a.createOscillator();tg=a.createGain();tg.gain.value=0;tw.type='sine';tw.connect(tg);tg.connect(out===g?dest:pn);tw.start();}
  var E={type:ty,on:false,rpm:4500,thr:0,lv:1,cutU:0,blU:0,onPop:null,
    tgt:function(){return this.on?vol*this.lv*(.5+.5*this.thr)*(.6+.4*clamp((this.rpm-4000)/7000))*1.55:0;},
    f:function(r){return t.f0*Math.pow(t.f1/t.f0,Math.max(-.12,Math.min(1.12,(r-4000)/8000)));},
    set:function(r,th,tm,tc){tm=now(tm);tc=tc||.03;if(tm<this.blU){r=Math.min(12300,r+1500);th=Math.max(th,.75);}this.rpm=r;this.thr=th;var f=this.f(r),lf=Math.log(f),i,w=[0,0,0,0],n=4;
      var ld=clamp(.12+th*1.1);for(i=0;i<n;i++){var c=Math.log(B[i].f);if(lf<=c){if(i===0)w[0]=1;else{var p=Math.log(B[i-1].f),k=(lf-p)/(c-p);w[i]=Math.sqrt(k);w[i-1]=Math.sqrt(1-k);}break;}if(i===n-1)w[n-1]=1;}
      for(i=0;i<n;i++)L[i].g.gain.setTargetAtTime(w[i]*Math.sqrt(ld),tm,.03);var k2=clamp((lf-Math.log(B[4].f))/(Math.log(B[5].f)-Math.log(B[4].f)));L[4].g.gain.setTargetAtTime(Math.sqrt((1-ld)*(1-k2)),tm,.04);L[5].g.gain.setTargetAtTime(Math.sqrt((1-ld)*k2),tm,.04);
      for(i=0;i<L.length;i++)L[i].s.playbackRate.setTargetAtTime(Math.max(.25,Math.min(3.5,f/B[i].f)),tm,tc);
      lp.frequency.setTargetAtTime(1900+r*.2+th*4600*t.br+th*1200,tm,.05);if(!(tm<this.cutU))g.gain.setTargetAtTime(this.tgt(),tm,.045);
      if(tg){tw.frequency.setTargetAtTime(2600+r*.4,tm,.25);tg.gain.setTargetAtTime(this.on?vol*this.lv*t.wh*th*clamp((r-7500)/4500):0,tm,.3);}},
    pan:function(p,tm){if(pn)pn.pan.setTargetAtTime(Math.max(-1,Math.min(1,p)),now(tm),.08);},
    /* 기어 올릴 때: 힘이 툭 끊기고 '퍽' */
    cut:function(tm){tm=now(tm);this.cutU=tm+.055;g.gain.cancelScheduledValues(tm);g.gain.setTargetAtTime(this.tgt()*.06,tm,.005);g.gain.setTargetAtTime(this.tgt(),tm+.055,.014);this.pop(tm+.02,.5);},
    /* 기어 내릴 때: 웅! 하고 한 번 올려 줌 */
    down:function(tm){tm=now(tm);this.blU=tm+.13;if(Math.random()<.7)this.pop(tm+.1+Math.random()*.05,.7);},
    pop:function(tm,k){if(!this.on)return;tm=now(tm);var s=a.createBufferSource(),q=a.createGain();s.buffer=PB[Math.random()*PB.length|0];s.playbackRate.value=.8+Math.random()*.6;q.gain.value=vol*this.lv*(k==null?.8:k)*(.55+Math.random()*.45)*.75;s.connect(q);q.connect(out===g?dest:pn);s.start(tm);if(this.onPop){var self=this,d=Math.max(0,tm-a.currentTime)*1000;setTimeout(function(){self.onPop&&self.onPop();},d);}},
    /* 팝콘: 발을 떼면 따다닥, 따닥… */
    burst:function(k,tm){tm=now(tm);k=k==null?1:k;var n=3+(Math.random()*4+3*k|0),d=.03;for(var i=0;i<n;i++){this.pop(tm+d,(1-.55*i/n)*(.55+.45*k));d+=Math.random()<.45?.035+Math.random()*.035:.09+Math.random()*.16;}},
    stop:function(){try{L.forEach(function(l){l.s.stop();});if(tw)tw.stop();g.disconnect();if(pn)pn.disconnect();}catch(e){}}};
  return E;}
function clamp(x){return x<0?0:x>1?1:x;}
/* 타이어 비명(1,100Hz 근처) + 바람 소리 */
function road(a,dest){var K=a.sampleRate,L=K*1.6|0,x=new Float32Array(L),P=[[1,1],[1.483,.42],[2.02,.3]],i;
  P.forEach(function(p){var ph=0,w=0,cy=Math.round(1120*p[0]*L/K),am=1;for(i=0;i<L;i++){var u=i/L*2*Math.PI;w=Math.sin(u*7+p[0]*9)*.5+Math.sin(u*17+p[0]*3)*.32+Math.sin(u*31+p[0])*.2;am+=((.55+Math.random()*.9)-am)*.01;ph=2*Math.PI*cy*i/L+w*3.2;x[i]+=Math.sin(ph)*p[1]*am;}});
  for(i=0;i<L;i++)x[i]=Math.tanh(x[i]*1.3)*.32+(Math.random()*2-1)*.05;var b=a.createBuffer(1,L,K);b.getChannelData(0).set(x);
  var sg=a.createGain(),sb=a.createBiquadFilter();sg.gain.value=0;sb.type='bandpass';sb.frequency.value=1400;sb.Q.value=.6;sb.connect(dest);var s=src(a,b,sb,sg);
  var ng=a.createGain(),nf=a.createBiquadFilter();ng.gain.value=0;nf.type='bandpass';nf.Q.value=.5;nf.frequency.value=500;nf.connect(dest);var w=src(a,noise(a),nf,ng);
  return{set:function(sk,v,tm){tm=now2(a,tm);sg.gain.setTargetAtTime(sk*.55,tm,sk?.035:.08);s.playbackRate.setTargetAtTime(.77+.20*sk+.10*v,tm,.07);ng.gain.setTargetAtTime(.10*v*v,tm,.2);nf.frequency.setTargetAtTime(300+900*v,tm,.2);},stop:function(){try{s.stop();w.stop();}catch(e){}}};}
function now2(a,t){return t==null?a.currentTime:t;}
/* 소리 출구: 폰 스피커가 찢어지지 않게 눌러 줌 */
function master(a){var h=a.createBiquadFilter(),c=a.createDynamicsCompressor(),l=a.createDynamicsCompressor(),g=a.createGain();h.type='highpass';h.frequency.value=70;c.threshold.value=-14;c.knee.value=10;c.ratio.value=3;c.attack.value=.004;c.release.value=.18;l.threshold.value=-4;l.knee.value=0;l.ratio.value=20;l.attack.value=.001;l.release.value=.06;g.gain.value=.8;h.connect(c);c.connect(l);l.connect(g);g.connect(a.destination);return h;}
/* 메뉴에서 들어 보기: 부릉 → 끝까지 → 발 떼고 팝콘 */
var demoE=null;
function demo(a,dest,ty,t0){if(demoE&&t0==null){demoE.stop();demoE=null;}var E=create(a,dest,{type:ty,vol:.95});if(t0==null)demoE=E;t0=now2(a,t0)+.05;E.on=true;
  var T=[];for(var t=0;t<2.7;t+=.025){var r,th;if(t<.35){r=4400;th=.25;}else if(t<.6){r=4400+(t-.35)/.25*3600;th=1;}else if(t<.85){r=8000-(t-.6)/.25*2500;th=0;}else if(t<1.75){r=5500+Math.pow((t-.85)/.9,.8)*6500;th=1;}else{r=12000-(t-1.75)/.95*7200;th=0;}T.push([t,r,th]);}
  T.forEach(function(p){E.set(p[1],p[2],t0+p[0],.015);});E.burst(1,t0+1.78);E.on=false;g0(E,t0+2.75);return E;
  function g0(E,t){E.set(4500,0,t,.05);if(t0-a.currentTime<1&&a.state!=='closed'&&!a.startRendering)setTimeout(function(){E.stop();if(demoE===E)demoE=null;},3400);}}
/* 메뉴에 있는 동안 조금씩 미리 만들어 둠(출발할 때 멈칫하지 않게) */
var rdy=0;function ready(){if(rdy)return;rdy=1;var O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O)return;var o,q=ORDER.slice();try{o=new O(1,1,48000);}catch(e){return;}
  (function go(){if(!q.length)return;setTimeout(function(){try{var t=q.shift();bands(o,t);if(q.length===2)pops(o);}catch(e){}go();},q.length===4?1800:350);})();}
window.MongEngine={ready:ready,types:TYPES,order:ORDER,create:create,road:road,master:master,demo:demo,warm:function(a,t){bands(a,t);pops(a);},next:function(t){return ORDER[(ORDER.indexOf(t)+1)%ORDER.length];}};
})();
