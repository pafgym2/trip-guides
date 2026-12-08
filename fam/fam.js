/* 몽치치 패밀리 라이프·일상 공용 도구 (v1, 2026-11-24)
   저장은 이 기기 브라우저에만(localStorage, 이름이 mf_ 로 시작). 설정·백업 화면에서 파일로 내보내 다른 기기로 옮길 수 있어요. */
(function(){
'use strict';
var MF=window.MF={};
var COLORS=['#a9d4ff','#ffc2b8','#ffe08a','#a8e6c4','#d3c4fb','#ffd0a1'];
MF.esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
MF.load=function(k,def){try{var v=JSON.parse(localStorage.getItem('mf_'+k));return v==null?def:v;}catch(e){return def;}};
MF.save=function(k,v){try{localStorage.setItem('mf_'+k,JSON.stringify(v));return true;}catch(e){MF.toast('저장하지 못했어요');return false;}};
MF.uid=function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);};
MF.ymd=function(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
MF.parse=function(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2]);};
MF.day=function(s,year){var d=MF.parse(s);return (year?d.getFullYear()+'. ':'')+(d.getMonth()+1)+'. '+d.getDate()+' ('+'일월화수목금토'[d.getDay()]+')';};
MF.members=function(){var m=MF.load('members',null);if(!m||!m.length)m=[{id:'dad',name:'아빠'},{id:'mom',name:'엄마'},{id:'k1',name:'다윤',kid:true},{id:'k2',name:'시헌',kid:true}];
  m.forEach(function(x,i){x.color=COLORS[i%COLORS.length];});return m;};
MF.avatar=function(m,sz){sz=sz||22;var st='width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.46)+'px;background:'+(m.color||'#eee');return '<span class="mf-av" style="'+st+'">'+(m.ph?MF.img(m.ph):MF.esc(String(m.name).charAt(0)))+'</span>';};
MF.member=function(id){var m=MF.members();for(var i=0;i<m.length;i++)if(m[i].id===id)return m[i];return{id:id,name:'?',color:'#eee'};};
MF.toast=function(t){var e=document.getElementById('mfToast');if(!e){e=document.createElement('div');e.id='mfToast';document.body.appendChild(e);}e.textContent=t;e.style.opacity='1';clearTimeout(MF._tt);MF._tt=setTimeout(function(){e.style.opacity='0';},1800);};
/* 머리줄: 🏠(첫 화면의 해당 카테고리로) + 제목 */
var EM={'가족 일정표':'🗓️','집안일 · 용돈 보드':'🧹','여행 짐 체크':'🧳','주말 외식 장소':'🍽️','한 줄 일기장':'✏️','스케이트 기록장':'⛸️','키 · 몸무게 기록장':'📏','읽은 책 목록':'📚'};
MF.head=function(title,cat,sub){var m=document.querySelector('main');var h=document.createElement('div');
  h.innerHTML='<div class="mf-hero" style="--c:'+(cat==='life'?'#ffb59e':'#c3b1f5')+'"><a class="mf-home" href="../#'+cat+'" aria-label="몽치치 패밀리로 돌아가기">🏠</a><div class="grow"><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div><span class="mf-em" aria-hidden="true">'+(EM[title]||(cat==='life'?'🏡':'📷'))+'</span></div>';
  m.insertBefore(h,m.firstChild);
  /* 가족 공유가 꺼진 폰에는 켜는 길을 맨 위에 보여 줍니다(켜면 사라져요) */
  if(!cfg()){var t=document.createElement('a');t.href='../fam/';t.className='mf-tip';
    t.innerHTML='<span>지금은 이 폰에서만 보여요</span><span class="go">가족 공유 켜기 ›</span>';h.appendChild(t);}
  var f=document.createElement('p');f.className='mf-foot';f.innerHTML='<span id="mfSync">적은 내용은 이 기기에만 저장돼요.</span> <a href="../fam/">설정 · 공유 · 백업</a>';m.appendChild(f);};
/* 가족 고르기 줄. opt.kids 아이만, opt.all '모두' 버튼 추가. 고른 사람은 기억해 둡니다. */
MF.who=function(el,opt,cb){opt=opt||{};var list=MF.members().filter(function(x){return !opt.kids||x.kid;});if(!list.length)list=MF.members();
  var key='who'+(opt.kids?'_kid':'')+(opt.all?'_all':''),cur=MF.load(key,opt.all?'all':list[0].id);if(cur!=='all'&&!list.some(function(x){return x.id===cur;}))cur=opt.all?'all':list[0].id;
  function draw(){el.className='mf-who';el.innerHTML=(opt.all?'<button data-id="all" aria-pressed="'+(cur==='all')+'">모두</button>':'')+list.map(function(x){return '<button data-id="'+x.id+'" style="--c:'+x.color+'" aria-pressed="'+(cur===x.id)+'">'+MF.avatar(x,24)+MF.esc(x.name)+'</button>';}).join('');}
  el.onclick=function(e){var b=e.target.closest('button');if(!b)return;cur=b.dataset.id;MF.save(key,cur);draw();cb(cur);};draw();cb(cur);return{get:function(){return cur;},list:list};};
/* 입력 창. fields: [{k,label,type:'text|date|time|number|select|opts|stars|textarea|who',opts:[[값,이름]],ph,req,step,kids}] */
function clean(t){return String(t==null?'':t).replace(/,/g,'.').replace(/[^0-9.\-]/g,'');}
function num(t){return parseFloat(clean(t));}
MF.form=function(o){var v=Object.assign({},o.value||{}),orig=Object.assign({},o.value||{}),old=document.getElementById('mfSheet');if(old)old.remove();
  var phF=o.fields.filter(function(f){return f.type==='photo';});
  function phDraw(box){var k=box.getAttribute('data-ph-k'),id=v[k];box.innerHTML=(id?MF.img(id,'phf-im',true):'')+'<div class="phf-b"><button type="button" class="btn sm" data-pha="pick">'+(id?'다른 사진으로':'📷 사진 넣기')+'</button>'+(id?'<button type="button" class="btn sm" data-pha="rm">사진 빼기</button>':'')+'</div>';}
  function phDrop(k){if(v[k]&&v[k]!==orig[k])MF.photoDel(v[k]);}
  function close(){phF.forEach(function(f){phDrop(f.k);});root.remove();}
  var root=document.createElement('div');root.id='mfSheet';
  var h='<div class="sh" role="dialog" aria-modal="true"><h2>'+MF.esc(o.title)+'</h2>';
  o.fields.forEach(function(f){var val=v[f.k]==null?'':v[f.k];h+='<label>'+MF.esc(f.label)+'</label>';
    if(f.type==='textarea')h+='<textarea data-k="'+f.k+'" maxlength="'+(f.max||300)+'" placeholder="'+MF.esc(f.ph||'')+'">'+MF.esc(val)+'</textarea>';
    else if(f.type==='select')h+='<select data-k="'+f.k+'">'+f.opts.map(function(x){return '<option value="'+MF.esc(x[0])+'"'+(String(val)===String(x[0])?' selected':'')+'>'+MF.esc(x[1])+'</option>';}).join('')+'</select>';
    else if(f.type==='opts'||f.type==='stars'||f.type==='who'){var op=f.type==='stars'?[1,2,3,4,5].map(function(n){return[n,'★'.repeat(n)];}):f.type==='who'?MF.members().filter(function(x){return !f.kids||x.kid;}).map(function(x){return[x.id,x.name];}):f.opts;
      h+='<div class="opts" data-k="'+f.k+'">'+op.map(function(x){return '<button type="button" data-v="'+MF.esc(x[0])+'" aria-pressed="'+(String(val)===String(x[0]))+'">'+MF.esc(x[1])+'</button>';}).join('')+'</div>';}
    else if(f.type==='photo')h+='<div class="phf" data-ph-k="'+f.k+'" data-max="'+(f.size||1280)+'"></div>';
    else if(f.type==='step')h+='<div class="stp" data-base="'+(f.base||f.def||0)+'"><div class="stp-in"><input type="text" inputmode="decimal" data-num="1" data-k="'+f.k+'" value="'+MF.esc(val)+'" placeholder="'+MF.esc(f.ph||'0.0')+'" autocomplete="off" enterkeyhint="done" maxlength="6"><span>'+MF.esc(f.unit||'')+'</span></div><div class="stp-b">'+[-1,-0.1,0.1,1].map(function(d){return '<button type="button" data-d="'+d+'">'+(d>0?'+':'−')+Math.abs(d)+'</button>';}).join('')+'</div></div>';
    else h+='<input type="'+(f.type==='number'?'text':(f.type||'text'))+'" data-k="'+f.k+'" value="'+MF.esc(val)+'" placeholder="'+MF.esc(f.ph||'')+'"'+(f.type==='number'?' inputmode="decimal" data-num="1" enterkeyhint="done"':'')+(f.max?' maxlength="'+f.max+'"':'')+' autocomplete="off">';});
  h+='<div class="acts">'+(o.onDelete?'<button class="btn del" data-a="del">지우기</button>':'')+'<button class="btn" data-a="x">취소</button><button class="btn go" data-a="ok">저장</button></div></div>';
  root.innerHTML=h;document.body.appendChild(root);root.querySelectorAll('.phf').forEach(phDraw);
  root.addEventListener('click',function(e){if(e.target===root){close();return;}var b=e.target.closest('button');if(!b)return;
    if(b.dataset.pha){var pb=b.closest('.phf'),pk=pb.getAttribute('data-ph-k');
      if(b.dataset.pha==='rm'){phDrop(pk);v[pk]='';phDraw(pb);}
      else{b.disabled=true;MF.pickPhoto({max:+pb.getAttribute('data-max')}).then(function(id){b.disabled=false;if(!id||!root.isConnected){if(id)MF.photoDel(id);return;}phDrop(pk);v[pk]=id;phDraw(pb);});}return;}
    if(b.dataset.d!==undefined){var bx=b.closest('.stp'),inp=bx.querySelector('input'),cur=num(inp.value);if(isNaN(cur))cur=+bx.dataset.base||0;inp.value=String(Math.max(0,Math.round((cur+ +b.dataset.d)*10)/10));return;}
    if(b.dataset.v!==undefined){var g=b.parentNode;v[g.dataset.k]=b.dataset.v;g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});return;}
    if(b.dataset.a==='x'){close();return;}
    if(b.dataset.a==='del'){if(confirm('지울까요? 되돌릴 수 없어요.')){close();phF.forEach(function(f){if(orig[f.k])MF.photoDel(orig[f.k]);});o.onDelete();}return;}
    if(b.dataset.a==='ok'){root.querySelectorAll('[data-k]').forEach(function(i){if(i.classList.contains('opts'))return;v[i.dataset.k]=i.dataset.num?clean(i.value):i.value.trim();});
      for(var j=0;j<o.fields.length;j++){var f=o.fields[j];if(f.req&&(v[f.k]==null||v[f.k]==='')){MF.toast(f.label+'을(를) 넣어 주세요');return;}}
      if(o.onSave(v)===false)return;phF.forEach(function(f){if(orig[f.k]&&orig[f.k]!==v[f.k])MF.photoDel(orig[f.k]);});root.remove();}});
  /* 숫자 자판에서 '완료/엔터'를 누르면 자판을 내립니다 */
  root.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur();}});
  /* 폰 자판이 올라와도 입력 창과 저장 버튼이 가려지지 않게, 보이는 화면 크기에 맞춥니다 */
  var vv=window.visualViewport;if(vv){var fit=function(){if(!root.isConnected){vv.removeEventListener('resize',fit);vv.removeEventListener('scroll',fit);return;}root.style.top=vv.offsetTop+'px';root.style.bottom='auto';root.style.height=vv.height+'px';};vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);fit();}
  var first=root.querySelector('input[type=text],textarea');if(first&&!o.value)setTimeout(function(){try{first.focus();}catch(e){}},60);};
/* ---------- 가족 공유(폰끼리 같이 보기) ----------
   가족 비밀번호로 이 기기에서 내용을 잠근(AES-GCM) 뒤 공용 저장소에 올립니다. 저장소에는 잠긴 글자만 있고, 방 번호도 비밀번호에서 만들어져서
   비밀번호를 모르면 찾을 수도 읽을 수도 없어요. 두 기기가 따로 고친 내용은 항목 단위로 합칩니다(merge3). */
var SK=['members','schedule','chores','pack','eatout','diary','skate','growth','books','home','trips'];
var API='https://dzmxwsxcwtugnyyfvnja.supabase.co/rest/v1/rpc/',AK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6bXh3c3hjd3R1Z255eWZ2bmphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMzUxNjcsImV4cCI6MjA5NjgxMTE2N30.PkzQD7JJuFdtMGWzm2FC9HFzf1wVW1Wh9wg41SxJKzg';
var LS=function(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;};
MF._rpc=function(fn,body){return fetch(API+fn,{method:'POST',headers:{apikey:AK,Authorization:'Bearer '+AK,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('rpc '+r.status);return r.json();});};
function cfg(){try{return JSON.parse(LS('mfs_cfg'));}catch(e){return null;}}
MF.shared=function(){return !!cfg();};
function b64(buf){var s='',a=new Uint8Array(buf);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s);}
function unb64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
var keyCache=null;
function aes(){var c=cfg();if(keyCache&&keyCache.raw===c.key)return Promise.resolve(keyCache.k);return crypto.subtle.importKey('raw',unb64(c.key),'AES-GCM',false,['encrypt','decrypt']).then(function(k){keyCache={raw:c.key,k:k};return k;});}
function enc(obj){return aes().then(function(k){var iv=crypto.getRandomValues(new Uint8Array(12));return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(JSON.stringify(obj))).then(function(ct){var a=new Uint8Array(12+ct.byteLength);a.set(iv);a.set(new Uint8Array(ct),12);return b64(a);});});}
function dec(s){return aes().then(function(k){var a=unb64(s);return crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12)},k,a.slice(12)).then(function(pt){return JSON.parse(new TextDecoder().decode(pt));});});}
function derive(pass){var e=new TextEncoder();return crypto.subtle.importKey('raw',e.encode(pass),'PBKDF2',false,['deriveBits']).then(function(bk){return crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode('mongfam-share-v1'),iterations:200000,hash:'SHA-256'},bk,512);})
  .then(function(bits){var a=new Uint8Array(bits),room='';for(var i=32;i<52;i++)room+=('0'+a[i].toString(16)).slice(-2);return{room:room,key:b64(a.slice(0,32))};});}
/* ---------- 사진 ----------
   사진은 이 기기(IndexedDB)에 줄여서 저장하고, 가족 공유가 켜져 있으면 가족 열쇠로 잠가서 저장소에 한 장씩 올립니다(다른 폰은 볼 때 내려받아요).
   공개 저장소(GitHub)에는 사진이 올라가지 않아요. 한 장은 약 0.2MB 이하로 줄입니다. */
var PH_MAX=290000,PX='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',phCache={},phWait={},dbp=null;
function db(){if(!dbp)dbp=new Promise(function(res,rej){try{var r=indexedDB.open('mongfam',1);r.onupgradeneeded=function(){r.result.createObjectStore('ph');};r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error);};}catch(e){rej(e);}});return dbp;}
function tx(mode,fn){return db().then(function(d){return new Promise(function(res,rej){var q=fn(d.transaction('ph',mode).objectStore('ph'));q.onsuccess=function(){res(q.result);};q.onerror=function(){rej(q.error);};});});}
function phQ(v){if(v===undefined){try{return JSON.parse(LS('mfs_pq'))||[];}catch(e){return[];}}LS('mfs_pq',JSON.stringify(v));}
function phFlush(){var c=cfg(),q=phQ();if(!c||!q.length||phFlush.on)return;phFlush.on=true;var id=q[0];
  tx('readonly',function(s){return s.get(id);}).then(function(url){if(!url)return 1;return enc(url).then(function(d){return MF._rpc('fam_put',{p_room:c.room,p_k:id,p_data:d,p_ver:0});});})
    .then(function(){phQ(phQ().filter(function(x){return x!==id;}));phFlush.on=false;phFlush();},function(){phFlush.on=false;});}
function shrink(file,max){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();
  im.onload=function(){try{var steps=[[max,.82],[max,.7],[max*.8,.7],[max*.65,.65],[max*.5,.6],[max*.4,.5]],out='';
      for(var i=0;i<steps.length;i++){var k=Math.min(1,steps[i][0]/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*k)),h=Math.max(1,Math.round(im.naturalHeight*k)),c=document.createElement('canvas');c.width=w;c.height=h;
        var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);out=c.toDataURL('image/jpeg',steps[i][1]);if(out.length<=PH_MAX)break;}
      URL.revokeObjectURL(u);if(out.length>PH_MAX||out.length<200)rej(new Error('size'));else res(out);}catch(e){rej(e);}};
  im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('img'));};im.src=u;});}
MF._addPhoto=function(file,max){return shrink(file,max||1280).then(function(url){var id='p'+MF.uid();return tx('readwrite',function(s){return s.put(url,id);}).then(function(){phCache[id]=url;if(cfg()){phQ(phQ().concat([id]));phFlush();}return id;});});};
/* 사진 고르기 → 줄여서 저장 → 사진 번호(id)를 돌려줍니다. 취소하거나 실패하면 null */
MF.pickPhoto=function(opt){opt=opt||{};return new Promise(function(res){var i=document.createElement('input');i.type='file';i.accept='image/*';i.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0';document.body.appendChild(i);
  var done=false,fin=function(x){if(done)return;done=true;i.remove();res(x);};
  if(opt.multi)i.multiple=true;
  i.onchange=function(){var fs=[].slice.call(i.files||[],0,opt.multi?(opt.limit||12):1);if(!fs.length){fin(null);return;}MF.toast('사진을 넣는 중…');
    if(!opt.multi){MF._addPhoto(fs[0],opt.max).then(fin,function(){MF.toast('이 사진은 넣지 못했어요');fin(null);});return;}
    var ids=[],bad=0,next=function(){var f=fs.shift();if(!f){if(bad)MF.toast(bad+'장은 넣지 못했어요');fin(ids);return;}MF._addPhoto(f,opt.max).then(function(id){ids.push(id);},function(){bad++;}).then(next);};next();};
  i.addEventListener('cancel',function(){fin(null);});i.click();});};
MF.photo=function(id){if(!id)return Promise.resolve(null);if(phCache[id])return Promise.resolve(phCache[id]);if(phWait[id])return phWait[id];
  var p=tx('readonly',function(s){return s.get(id);}).catch(function(){return null;}).then(function(url){if(url)return url;var c=cfg();if(!c)return null;
      return MF._rpc('fam_get',{p_room:c.room,p_keys:[id]}).then(function(rows){if(!rows||!rows[0])return null;return dec(rows[0].data).then(function(u){if(typeof u!=='string')return null;tx('readwrite',function(s){return s.put(u,id);}).catch(function(){});return u;});}).catch(function(){return null;});})
    .then(function(u){delete phWait[id];if(u)phCache[id]=u;return u;});
  phWait[id]=p;return p;};
MF.photoDel=function(id){if(!id)return;delete phCache[id];tx('readwrite',function(s){return s.delete(id);}).catch(function(){});phQ(phQ().filter(function(x){return x!==id;}));var c=cfg();if(!c)return;
  MF._rpc('fam_get',{p_room:c.room,p_keys:[id]}).then(function(rows){if(!rows||!rows[0])return;return enc(0).then(function(d){return MF._rpc('fam_put',{p_room:c.room,p_k:id,p_data:d,p_ver:rows[0].ver});});}).catch(function(){});};
/* 사진 태그: 화면에 들어오면 자동으로 채워집니다. zoom=true 면 누르면 크게 보여요. */
MF.img=function(id,cls,zoom){return '<img class="'+(cls||'')+'" src="'+PX+'" data-ph="'+MF.esc(id)+'"'+(zoom?' data-zoom="1"':'')+' alt="" loading="lazy">';};
function phFill(){var l=document.querySelectorAll('img[data-ph]');for(var i=0;i<l.length;i++)(function(im){var id=im.getAttribute('data-ph');if(im._ph===id)return;im._ph=id;
  MF.photo(id).then(function(u){if(im._ph!==id)return;if(u){im.src=u;im.classList.remove('ph-none');}else{im.classList.add('ph-none');setTimeout(function(){if(im._ph===id)im._ph=null;if(im.isConnected)phFill();},15000);}});})(l[i]);}
var phT=0;new MutationObserver(function(){clearTimeout(phT);phT=setTimeout(phFill,30);}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('click',function(e){var z=document.getElementById('mfZoom');if(z){e.preventDefault();e.stopPropagation();z.remove();return;}
  var im=e.target.closest&&e.target.closest('img[data-zoom]');if(!im||im.src===PX||im.classList.contains('ph-none'))return;e.preventDefault();e.stopPropagation();
  var o=document.createElement('div');o.id='mfZoom';o.innerHTML='<img alt=""><button type="button" aria-label="닫기">✕</button>';o.firstChild.src=im.src;document.body.appendChild(o);},true);
/* 사진·입력 창에 필요한 모양(공용 스타일을 안 쓰는 첫 화면에서도 보이게 여기서 넣어요) */
(function(){var st=document.createElement('style');st.textContent='img[data-ph]{background:#e6e0d5;object-fit:cover}img.ph-none{opacity:.45}'+
 '.mf-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;overflow:hidden;font-weight:700;color:rgba(27,29,35,.72);line-height:1;vertical-align:middle}.mf-av img{width:100%;height:100%;display:block}'+
 '#mfZoom{position:fixed;inset:0;z-index:90;background:rgba(20,16,34,.93);display:grid;place-items:center;padding:12px}#mfZoom img{max-width:100%;max-height:100%;border-radius:14px;object-fit:contain;background:none}#mfZoom button{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:14px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:18px}'+
 '#mfSheet .phf-im{display:block;width:100%;height:auto;max-height:240px;border-radius:14px;margin:0 0 8px}#mfSheet .phf-b{display:flex;gap:8px;flex-wrap:wrap}';
 if(!document.querySelector('link[href*="fam.css"]'))st.textContent+='#mfSheet,#mfToast{font-family:var(--f-body)}#mfSheet button,#mfSheet input,#mfSheet select,#mfSheet textarea{font:inherit;color:inherit}#mfSheet .btn{font-weight:600;font-size:15px;color:#1a1916;background:#f0ebe2;border:0;border-radius:12px;padding:10px 15px}#mfSheet .btn.go{background:#2747d6;color:#fff}#mfSheet .btn.sm{font-size:13.5px;padding:7px 12px;border-radius:10px}#mfSheet .btn:disabled{opacity:.4}#mfSheet{position:fixed;inset:0;z-index:60;background:rgba(30,24,14,.45);display:flex;align-items:flex-end;justify-content:center}@keyframes mfUp{from{transform:translateY(22px)}}#mfSheet .sh{animation:mfUp .22s cubic-bezier(.2,.8,.3,1);width:100%;max-width:560px;max-height:92%;overflow:auto;background:#fffdf9;border:0;border-radius:28px 28px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom,0px))}#mfSheet .sh::before{content:"";display:block;width:38px;height:4px;border-radius:2px;background:#ddd5c7;margin:0 auto 14px}#mfSheet h2{font-weight:700;font-size:19px;letter-spacing:-.02em;margin:0 0 8px}#mfSheet label{display:block;font-size:13px;font-weight:600;color:#6f695f;margin:14px 0 6px}#mfSheet input[type=text],#mfSheet input[type=date],#mfSheet input[type=time],#mfSheet input[type=number],#mfSheet select,#mfSheet textarea{width:100%;font-size:16px;padding:11px 13px;background:#f0ebe2;border:1.5px solid transparent;border-radius:12px;min-height:46px;outline:none}#mfSheet input:focus,#mfSheet select:focus,#mfSheet textarea:focus{border-color:#2747d6;background:#fff}#mfSheet input[type=date],#mfSheet input[type=time]{-webkit-appearance:none;appearance:none;display:block;min-width:0;max-width:100%;text-align:left}#mfSheet input[type=date]::-webkit-date-and-time-value,#mfSheet input[type=time]::-webkit-date-and-time-value{text-align:left;min-height:1.4em}#mfSheet textarea{min-height:80px;resize:vertical}#mfSheet .opts{display:flex;flex-wrap:wrap;gap:7px}#mfSheet .opts button{font-size:14.5px;font-weight:500;padding:8px 13px;color:#1a1916;background:#f0ebe2;border:0;border-radius:999px}#mfSheet .opts button[aria-pressed=true]{background:#1a1916;color:#fff}#mfSheet .acts{display:flex;gap:8px;margin-top:20px}#mfSheet .acts .btn{flex:1;padding:13px 14px;font-size:16px;border-radius:14px}#mfSheet .acts .del{flex:none;background:none;color:#e5484d}#mfToast{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:80;background:rgba(26,25,22,.92);color:#fff;border-radius:999px;padding:9px 16px;font-weight:600;font-size:14px;white-space:nowrap;pointer-events:none;transition:opacity .4s;box-shadow:0 6px 20px rgba(20,24,40,.2)}#mfSheet .stp-in{display:flex;align-items:baseline;justify-content:center;gap:6px;background:#f0ebe2;border:0;border-radius:14px;padding:4px 12px}#mfSheet .stp-in input[type=text]{width:5.2em;border:0;background:none;padding:4px 0;min-height:50px;font-weight:700;font-size:30px;text-align:right;outline:none}#mfSheet .stp-in span{font-weight:600;font-size:17px;color:#6f695f;min-width:1.6em}#mfSheet .stp-b{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:7px}#mfSheet .stp-b button{font-weight:600;font-size:16px;min-height:46px;color:#1a1916;background:#fff;border:1px solid #e8e2d7;border-radius:12px}#mfSheet .stp-b button:active{background:#f0ebe2}';
 document.head.appendChild(st);})();
/* 3방향 합치기: b=마지막으로 맞췄을 때, m=이 기기, t=저장소 */
function isObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x);}
function eq(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function idArr(a){return Array.isArray(a)&&a.every(function(x){return isObj(x)&&x.id!=null;});}
function idx(a){var o={};a.forEach(function(x){o[x.id]=x;});return o;}
function merge3(b,m,t,num){
  if(eq(m,t))return m;if(b!==undefined&&eq(m,b))return t;if(b!==undefined&&eq(t,b))return m;
  if(Array.isArray(m)&&Array.isArray(t)){var ba=Array.isArray(b)?b:[],out=[];
    if(idArr(m)&&idArr(t)&&idArr(ba)){var bi=idx(ba),mi=idx(m),seen={};
      t.forEach(function(x){seen[x.id]=1;var inB=bi[x.id],inM=mi[x.id];if(inM)out.push(merge3(inB,inM,x,num));else if(!inB||!eq(inB,x))out.push(x);});
      m.forEach(function(x){if(seen[x.id])return;var inB=bi[x.id];if(!inB||!eq(inB,x))out.push(x);});return out;}
    if(m.concat(t).every(function(x){return typeof x!=='object';})){out=t.filter(function(x){return m.indexOf(x)>=0||ba.indexOf(x)<0;});m.forEach(function(x){if(t.indexOf(x)<0&&ba.indexOf(x)<0)out.push(x);});return out;}
    return m;}
  if(isObj(m)&&isObj(t)){var bo=isObj(b)?b:{},o={},ks={};Object.keys(t).concat(Object.keys(m)).forEach(function(k){ks[k]=1;});
    Object.keys(ks).forEach(function(k){var inM=k in m,inT=k in t,inB=k in bo;
      if(inM&&inT)o[k]=merge3(inB?bo[k]:undefined,m[k],t[k],num||k==='bal');else if(inM){if(!inB||!eq(bo[k],m[k]))o[k]=m[k];}else if(!inB||!eq(bo[k],t[k]))o[k]=t[k];});return o;}
  if(num&&typeof m==='number'&&typeof t==='number')return Math.max(0,t+(m-(typeof b==='number'?b:0)));
  return m;}
MF._merge3=merge3;
var busy={},again={},lives=[],timers={},state='';
function setState(s){state=s;var e=document.getElementById('mfSync');if(e)e.textContent=MF.shared()?'가족 공유 켜짐 · '+s:'적은 내용은 이 기기에만 저장돼요.';}
function parse(s){if(s==null)return undefined;try{return JSON.parse(s);}catch(e){return undefined;}}
function runKey(k,n){var c=cfg();if(!c)return Promise.resolve(false);
  return MF._rpc('fam_get',{p_room:c.room,p_keys:[k]}).then(function(rows){var r=rows&&rows[0]||null,rv=r?r.ver:0,lv=+LS('mfs_v_'+k)||0,raw=LS('mf_'+k),local=parse(raw),dirty=LS('mfs_d_'+k)==='1';
    function done(obj,ver,pushedRaw){LS('mfs_b_'+k,JSON.stringify(obj));LS('mfs_v_'+k,String(ver));if(pushedRaw===undefined||LS('mf_'+k)===pushedRaw)LS('mfs_d_'+k,null);else again[k]=1;}
    function put(obj,expect,changed){var pushedRaw=JSON.stringify(obj);return enc(obj).then(function(d){return MF._rpc('fam_put',{p_room:c.room,p_k:k,p_data:d,p_ver:expect});}).then(function(nv){
        if(nv>0){done(obj,nv,pushedRaw);return changed;}if((n|0)>=3)throw new Error('conflict');return runKey(k,(n|0)+1).then(function(ch){return ch||changed;});});}
    if(r&&rv!==lv)return dec(r.data).then(function(theirs){var merged=local===undefined?theirs:merge3(parse(LS('mfs_b_'+k)),local,theirs),changed=!eq(merged,local);
        if(changed)LS('mf_'+k,JSON.stringify(merged));if(eq(merged,theirs)){done(theirs,rv);return changed;}return put(merged,rv,changed);});
    if(local!==undefined&&(dirty||!r))return put(local,rv,false);
    return false;});}
function syncKey(k){if(!cfg())return Promise.resolve(false);if(busy[k]){again[k]=1;return busy[k];}
  busy[k]=runKey(k,0).then(function(ch){setState('방금 맞췄어요');return ch;},function(e){setState(navigator.onLine===false?'인터넷이 연결되면 맞춰요':'잠시 뒤 다시 맞춰요');return false;})
    .then(function(ch){busy[k]=null;if(ch)lives.forEach(function(l){if(l.keys.indexOf(k)>=0)l.fire();});if(again[k]){again[k]=0;setTimeout(function(){syncKey(k);},300);}return ch;});
  return busy[k];}
MF.syncAll=function(keys){phFlush();return Promise.all((keys||SK).map(syncKey));};
/* 페이지가 쓰는 묶음을 알려 주면: 열 때·돌아올 때·25초마다 맞추고, 다른 폰에서 바뀐 게 오면 cb 로 다시 그립니다(입력 창이 열려 있으면 닫힌 뒤). */
MF.live=function(keys,cb){keys=keys.concat(['members']);var l={keys:keys,pend:false,fire:function(){if(document.getElementById('mfSheet')){l.pend=true;return;}cb();}};lives.push(l);
  setInterval(function(){if(l.pend&&!document.getElementById('mfSheet')){l.pend=false;cb();}},800);
  if(!cfg()){setState('');return;}setState('맞추는 중');MF.syncAll(keys);
  setInterval(function(){if(!document.hidden&&cfg())MF.syncAll(keys);},25000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&cfg())MF.syncAll(keys);});
  addEventListener('online',function(){if(cfg())MF.syncAll(keys);});};
var save0=MF.save;
MF.save=function(k,v){var ok=save0(k,v);if(ok&&SK.indexOf(k)>=0&&cfg()){LS('mfs_d_'+k,'1');clearTimeout(timers[k]);timers[k]=setTimeout(function(){syncKey(k);},700);}return ok;};
/* 설정 화면에서 쓰는 것 */
MF.shareProbe=function(){return MF._rpc('fam_get',{p_room:'0000000000000000000000000000000000000000',p_keys:['x']}).then(function(){return true;},function(){return false;});};
function begin(c){LS('mfs_cfg',JSON.stringify(c));keyCache=null;tx('readonly',function(st){return st.getAllKeys();}).then(function(ks){phQ(ks||[]);phFlush();}).catch(function(){});SK.forEach(function(k){LS('mfs_v_'+k,null);LS('mfs_b_'+k,null);if(LS('mf_'+k)!=null)LS('mfs_d_'+k,'1');});
  return MF._rpc('fam_get',{p_room:c.room,p_keys:SK}).then(function(rows){return Promise.all(SK.map(function(k){return runKey(k,0);})).then(function(){return{existing:rows.length};});}).catch(function(e){MF.shareOff();throw e;});}
MF.shareOn=function(pass){return derive(pass).then(begin);};
/* 초대 링크: 방 번호와 열쇠를 주소의 # 뒤에 담습니다(# 뒤는 서버로 가지 않아요). 링크를 받은 폰은 비밀번호 없이 같은 방에 들어옵니다. */
MF.shareInvite=function(base){var c=cfg();if(!c)return '';return base+'#join='+c.room+'.'+c.key.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
MF.parseInvite=function(t){var m=/join=([0-9a-f]{40})\.([A-Za-z0-9_-]{43})(?![A-Za-z0-9_-])/.exec(String(t||''));if(!m)return null;return{room:m[1],key:m[2].replace(/-/g,'+').replace(/_/g,'/')+'='};};
MF.shareRoom=function(){var c=cfg();return c?c.room:'';};
MF.shareJoin=function(t){var c=MF.parseInvite(t);if(!c)return Promise.reject(new Error('bad invite'));return begin(c);};
MF.shareOff=function(){LS('mfs_cfg',null);SK.forEach(function(k){LS('mfs_v_'+k,null);LS('mfs_b_'+k,null);LS('mfs_d_'+k,null);});keyCache=null;};
MF.markAllDirty=function(){SK.forEach(function(k){if(LS('mf_'+k)!=null)LS('mfs_d_'+k,'1');});};
MF.stars=function(n){n=+n||0;return '<span style="color:#ffb400;letter-spacing:1px">'+'★'.repeat(n)+'</span><span style="color:#e0d9cc;letter-spacing:1px">'+'★'.repeat(5-n)+'</span>';};
})();
