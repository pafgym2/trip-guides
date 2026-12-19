/* 음성 안내 (2026-12-19) — 안전 지킴이 3D 판 공용. 브라우저 내장 한국어 음성(speechSynthesis)으로 읽어 줌.
   MongVoice.speak(글) : 이전 말을 끊고 새로 읽기 / MongVoice.queue(글) : 이어서 읽기
   MongVoice.unlock() : 첫 터치(훈련 시작) 때 불러서 iOS 소리 깨우기 / MongVoice.mount(hud, 앞에둘요소) : 🔊·🔁 버튼 넣기
   켜기/끄기는 localStorage 'mongfam_voice_v1' ('0'이면 끔). */
(function(){
'use strict';
const SS=window.speechSynthesis,KEY='mongfam_voice_v1';
let on=true;try{on=localStorage.getItem(KEY)!=='0';}catch(e){}
let voice=null,last='',lastAt=0,unlocked=false,btnOn=null,log=[];
function pickVoice(){if(!SS)return;const vs=SS.getVoices()||[];const ko=vs.filter(v=>/^ko/i.test(v.lang));
  voice=ko.find(v=>/yuna|유나|sora|google/i.test(v.name))||ko[0]||null;}
if(SS){pickVoice();try{SS.addEventListener('voiceschanged',pickVoice);}catch(e){SS.onvoiceschanged=pickVoice;}}
function clean(t){return String(t||'')
  .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu,'')
  .replace(/[→↩️↩]/g,', ').replace(/["“”'‘’()]/g,' ').replace(/(\d)\s*~\s*(\d)/g,'$1에서 $2').replace(/~/g,'').replace(/…/g,'. ').replace(/\s+/g,' ').trim();}
function utter(t){const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';if(voice)u.voice=voice;u.rate=.98;u.pitch=1.12;u.volume=1;return u;}
const V=window.MongVoice={
  get on(){return on;},log,
  speak(t,o={}){const c=clean(t);if(!c)return;const now=Date.now();
    if(!o.force&&c===last&&now-lastAt<4000)return;last=c;lastAt=now;log.push(c);if(log.length>40)log.shift();
    if(!on||!SS)return;try{SS.cancel();SS.resume();}catch(e){}
    setTimeout(()=>{try{SS.speak(utter(c));}catch(e){}},40);},
  queue(t){const c=clean(t);if(!c)return;log.push('+'+c);if(log.length>40)log.shift();last=last+' '+c;
    if(!on||!SS)return;setTimeout(()=>{try{SS.speak(utter(c));}catch(e){}},60);},
  stop(){try{SS&&SS.cancel();}catch(e){}},
  replay(){const t=last;lastAt=0;last='';V.speak(t,{force:true});},
  unlock(){if(unlocked||!SS)return;unlocked=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='ko-KR';SS.speak(u);SS.resume();}catch(e){}},
  set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0');}catch(e){}if(!on)V.stop();if(btnOn){btnOn.textContent=on?'🔊':'🔇';btnOn.setAttribute('aria-label',on?'음성 끄기':'음성 켜기');}},
  mount(hud,before){if(!hud)return;const st=document.createElement('style');st.textContent='.vbtn{border:0;background:#fff;border-radius:50%;width:38px;height:38px;font-size:17px;box-shadow:0 2px 0 rgba(0,0,0,.2);flex:none;pointer-events:auto}';document.head.appendChild(st);
    btnOn=document.createElement('button');btnOn.className='vbtn';btnOn.id='bVoice';btnOn.onclick=e=>{e.stopPropagation();V.unlock();V.set(!on);if(on)V.speak('음성 안내를 켰어요',{force:true});};
    const r=document.createElement('button');r.className='vbtn';r.id='bReplay';r.textContent='🔁';r.setAttribute('aria-label','다시 듣기');r.onclick=e=>{e.stopPropagation();V.unlock();V.replay();};
    hud.insertBefore(r,before||null);hud.insertBefore(btnOn,r);V.set(on);}
};
})();
