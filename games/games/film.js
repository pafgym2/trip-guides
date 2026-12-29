/* 레이싱 인트로 영상 틀기(시헌 레이싱·운전석 레이싱 같이 씀). 영상은 Blender로 직접 만든 장면(가로용·세로용).
   MongFilm.play({sub, fail, end}) : 영상을 못 불러오면 fail()을 불러 예전 인트로가 대신 나오게 한다. */
(function(){
  var F=window.MongFilm={on:false,TITLE:9.35,play:play},cache={};
  function get(src,ms){
    if(cache[src])return Promise.resolve(cache[src]);
    // 저장본(서비스 워커)과 아이폰 영상 재생이 부딪히지 않게 통째로 받아서 튼다
    var c=window.AbortController?new AbortController():null,t=setTimeout(function(){c&&c.abort();},ms);
    return fetch(src,c?{signal:c.signal}:{}).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){clearTimeout(t);return cache[src]=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));},function(e){clearTimeout(t);throw e;});
  }
  // 게임이 뒤에서 준비하느라 화면이 멈칫하는 동안에는 기다렸다가 튼다(앞 장면을 놓치지 않게, 최대 6초)
  function calm(){return new Promise(function(ok){var t0=performance.now(),p=t0,n=0;(function f(){setTimeout(function(){var t=performance.now();n=t-p<110?n+1:0;p=t;if(n>=5||t-t0>6000)ok();else f();},50);})();});}
  function play(o){
    o=o||{};if(F.on)return;F.on=true;
    var pt=innerHeight>innerWidth,w=document.createElement('div');w.id='mfilm';
    w.innerHTML='<style>#mfilm{position:fixed;inset:0;z-index:99999;background:#05070c;color:#fff;transition:opacity .45s;overflow:hidden}#mfilm video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}'
      +'#mfilm .ld{position:absolute;inset:0;display:grid;place-items:center;color:#9aa6b8;font:600 15px sans-serif}'
      +'#mfilm .ti{position:absolute;left:0;right:0;top:13%;text-align:center;font:400 clamp(38px,8vmin,64px) "Jua",sans-serif;text-shadow:0 3px 22px rgba(0,0,0,.75);opacity:0;transform:translateY(14px);transition:opacity .6s,transform .6s;pointer-events:none}#mfilm .ti.on{opacity:1;transform:none}'
      +'#mfilm .ti small{display:block;font:700 13px "Chakra Petch",sans-serif;letter-spacing:.3em;margin-bottom:4px}#mfilm .ti span{display:block;font:500 15px "IBM Plex Sans KR",sans-serif;margin-top:6px}'
      +'#mfilm button{position:absolute;bottom:calc(22px + env(safe-area-inset-bottom));border:0;border-radius:999px;background:rgba(10,14,22,.5);color:#fff;font:700 15px "IBM Plex Sans KR",sans-serif;padding:12px 18px;cursor:pointer}#mfilm .sk{right:calc(14px + env(safe-area-inset-right))}#mfilm .sn{left:calc(14px + env(safe-area-inset-left))}#mfilm [hidden]{display:none}</style>'
      +'<div class="ld">🏎️ 불러오는 중…</div><video playsinline webkit-playsinline muted disablepictureinpicture></video><div class="ti"><small>MONGFAM GRAND PRIX</small>몽팸 그랑프리<span></span></div><button type="button" class="sn" hidden>🔊 소리 켜기</button><button type="button" class="sk">건너뛰기 ▶</button>';
    var q=function(s){return w.querySelector(s);},v=q('video'),sn=q('.sn'),done=false,wd=0,tk=0,lt=-1;q('.ti span').textContent=o.sub||'';if(!/Jua/.test(Array.from(document.fonts||[]).map(function(f){return f.family;}).join()))q('.ti').style.fontWeight=700;v.muted=true;
    function close(cb){if(done)return;done=true;clearInterval(tk);clearTimeout(wd);F.on=false;try{v.pause();}catch(e){}w.style.opacity=0;w.style.pointerEvents='none';setTimeout(function(){v.removeAttribute('src');w.remove();},470);cb&&cb();}
    function fail(){if(done)return;w.style.transition='none';close(o.fail||o.end);}
    q('.sk').onclick=function(){close(o.end);};
    function lab(){sn.textContent=v.muted?'🔊 소리 켜기':'🔇 소리 끄기';}
    sn.onclick=function(){v.muted=!v.muted;v.volume=1;lab();if(v.paused)v.play().catch(function(){});};
    v.onended=function(){close(o.end);};v.onerror=function(){fail();};
    v.onplaying=function(){v.style.opacity=1;q('.ld').hidden=true;sn.hidden=false;lab();};
    // 길쭉한 폰은 양옆이 잘리므로, 마지막 정면 장면에서 왼쪽 차 이름까지 보이게 화면을 천천히 옮긴다
    if(pt)v.style.transition='object-position 1.5s ease-in-out';
    v.ontimeupdate=function(){if(v.currentTime>F.TITLE)q('.ti').classList.add('on');if(pt)v.style.objectPosition=v.currentTime>9.7?'0% 50%':'50% 50%';};
    document.body.appendChild(w);
    get('film/race_intro_'+(pt?'tall':'wide')+'.mp4',7000).then(function(u){return calm().then(function(){return u;});}).then(function(u){
      if(done)return;v.src=u;
      v.muted=!o.sound;var p=v.play();
      return p&&p.catch(function(){if(done)return;v.muted=true;return v.play();});
    }).then(function(){ // 재생이 3초 넘게 멈추면 기다리지 않고 게임으로
      if(done)return;var st=0;tk=setInterval(function(){if(document.hidden)return;if(v.currentTime===lt){if(++st>=6){lt>.5?close(o.end):fail();}}else{st=0;lt=v.currentTime;}},500);
    }).catch(fail);
  }
})();
