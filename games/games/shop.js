/* 몽팸게임방 공용: 포인트 상점 (v1, 2026-12-11)
   - 게임마다 MongShop.setup({id, unit, get, set, items}) 로 물건을 알려 주면 상점 화면·저장을 대신 해 줍니다.
   - items: {id, em, nm, ds, pr, kind:'use'|'own', grp} · use=한 번 쓰는 아이템(9개까지), own=한 번 사면 계속(같은 grp 는 하나만 켜짐)
   - MongShop.take() 는 가진 use 아이템을 종류마다 1개씩 쓰고 {id:1} 을 돌려줍니다. MongShop.on(id) 는 own 아이템이 켜져 있는지.
   - 저장은 이 기기 브라우저에만(localStorage 'mongfam_shop_v1'). */
(function(){
'use strict';
if(window.MongShop)return;
var KEY='mongfam_shop_v1',C=null,el=null,btns=[],onClose=null,mem={};
function all(){try{return JSON.parse(localStorage.getItem(KEY))||mem;}catch(e){return mem;}}
function st(){var a=all(),s=a[C.id]||{};s.cons=s.cons||{};s.own=s.own||[];s.on=s.on||{};return s;}
function put(s){var a=all();a[C.id]=s;mem=a;try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}
function css(){if(document.getElementById('mshopCss'))return;var s=document.createElement('style');s.id='mshopCss';s.textContent=
'.mshop{position:fixed;inset:0;z-index:9000;background:rgba(20,30,50,.55);display:flex;align-items:center;justify-content:center;font-family:"Jua","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:#17324d;touch-action:manipulation}'+
'.mshop[hidden]{display:none}'+
'.mshop .mcard{width:min(92vw,420px);max-height:90vh;overflow:auto;background:#fffdf6;border-radius:26px;padding:18px 16px 16px;box-shadow:0 10px 0 rgba(23,50,77,.25),0 20px 50px rgba(23,50,77,.35);text-align:center;-webkit-overflow-scrolling:touch}'+
'.mshop h2{margin:0;font-weight:400;font-size:28px}.mshop h2 b{font-weight:400;color:#ff5a5f}'+
'.mshop .mw{margin:4px 0 6px;font-size:15px;color:#6b7f93}.mshop .mw b{font-weight:400;font-size:21px;color:#17324d}'+
'.mshop .ml{font-size:13.5px;color:#6b7f93;text-align:left;margin:10px 2px 0}'+
'.mshop .mi{display:flex;align-items:center;gap:10px;text-align:left;background:#eef7ff;border-radius:16px;padding:9px 10px;margin:7px 0}'+
'.mshop .mi .e{font-size:27px;width:34px;text-align:center}.mshop .mi .t{flex:1;font-size:13px;color:#6b7f93;font-family:system-ui,"Apple SD Gothic Neo",sans-serif}.mshop .mi .t b{display:block;font-family:"Jua",system-ui,sans-serif;font-weight:400;font-size:17px;color:#17324d}'+
'.mshop button{font-family:inherit;border:0;cursor:pointer;color:#17324d}'+
'.mshop .mb{font-size:16px;border-radius:99px;padding:8px 12px;background:#ffc93c;box-shadow:0 3px 0 rgba(23,50,77,.22);min-width:68px;min-height:42px}'+
'.mshop .mb:disabled{background:#e3e8ee;color:#9aa8b5;box-shadow:none}.mshop .mb.on{background:#bff0d4}.mshop .mb.off{background:#e6eef5}'+
'.mshop .mx{font-size:20px;border-radius:99px;padding:11px 30px;background:#ffc93c;box-shadow:0 4px 0 rgba(23,50,77,.25);margin-top:10px;min-height:50px}'+
'.mshop-btn{display:block;width:100%;box-sizing:border-box;font-family:"Jua","Apple SD Gothic Neo",system-ui,sans-serif;font-size:18px;color:#17324d;border:0;border-radius:16px;padding:10px;margin:8px 0;background:#fff3c9;box-shadow:0 4px 0 rgba(23,50,77,.18);min-height:48px;cursor:pointer;touch-action:manipulation}'+
'.mshop-btn b{font-weight:400;color:#e0483f;margin-left:6px}'+
'.mshop-toast{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:9001;background:rgba(23,50,77,.9);color:#fff;font-family:"Jua",system-ui,sans-serif;font-size:17px;padding:9px 16px;border-radius:99px;max-width:88vw;text-align:center;pointer-events:none;transition:opacity .3s}';
  document.head.appendChild(s);}
function label(){var t='🛒 상점 <b>'+C.unit+' '+C.get()+'</b>';btns.forEach(function(b){b.innerHTML=t;});}
function note(t,ms){css();var d=document.createElement('div');d.className='mshop-toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.style.opacity='0';},ms||1800);setTimeout(function(){d.remove();},(ms||1800)+400);}
function render(){var s=st(),pts=C.get(),h='<div class="mcard"><h2>🛒 <b>상점</b></h2><div class="mw">가진 것 <b>'+C.unit+' '+pts+'</b></div>',grp='';
  C.items.forEach(function(it,i){var g=it.kind==='use'?'한 번 쓰는 아이템 · 다음 판에 저절로 써요':(it.lbl||'꾸미기 · 한 번 사면 계속 써요');if(g!==grp){grp=g;h+='<div class="ml">'+g+'</div>';}
    var n=s.cons[it.id]|0,own=s.own.indexOf(it.id)>=0,on=own&&s.on[it.id]!==false,b;
    if(it.kind==='use')b=n>=9?'<button class="mb" disabled>9개 꽉</button>':'<button class="mb" data-i="'+i+'"'+(pts<it.pr?' disabled':'')+'>'+C.unit+' '+it.pr+'</button>';
    else b=own?'<button class="mb '+(on?'on':'off')+'" data-i="'+i+'">'+(on?'쓰는 중':'쓰기')+'</button>':'<button class="mb" data-i="'+i+'"'+(pts<it.pr?' disabled':'')+'>'+C.unit+' '+it.pr+'</button>';
    h+='<div class="mi"><span class="e">'+it.em+'</span><span class="t"><b>'+it.nm+(it.kind==='use'&&n?' ×'+n:'')+'</b>'+(it.ds||'')+'</span>'+b+'</div>';});
  el.innerHTML=h+'<button class="mx" data-x="1">닫기</button></div>';}
function click(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x){close();return;}if(b.dataset.i==null)return;var it=C.items[+b.dataset.i],s=st(),pts=C.get(),own=s.own.indexOf(it.id)>=0;
  if(it.kind==='use'){if(pts<it.pr||(s.cons[it.id]|0)>=9)return;C.set(pts-it.pr);s.cons[it.id]=(s.cons[it.id]|0)+1;}
  else{if(!own){if(pts<it.pr)return;C.set(pts-it.pr);s.own.push(it.id);s.on[it.id]=true;}else s.on[it.id]=s.on[it.id]===false;
    if(s.on[it.id]!==false&&it.grp)C.items.forEach(function(o){if(o!==it&&o.grp===it.grp)s.on[o.id]=false;});}
  put(s);if(window.MongFx&&MongFx.sfx)try{MongFx.sfx('coin');}catch(e2){}render();label();if(C.onChange)C.onChange();}
function open(cb){if(!C)return;css();onClose=cb||null;if(!el){el=document.createElement('div');el.className='mshop';el.addEventListener('click',click);el.addEventListener('pointerdown',function(e){e.stopPropagation();});document.body.appendChild(el);}render();el.hidden=false;}
function close(){if(el)el.hidden=true;label();var f=onClose;onClose=null;if(f)f();}
window.MongShop={
  setup:function(cfg){C=cfg;css();label();},
  mount:function(parent,before){if(!C||!parent)return null;css();var b=document.createElement('button');b.type='button';b.className='mshop-btn';b.addEventListener('click',function(e){e.stopPropagation();open();});if(before&&before.parentNode===parent)parent.insertBefore(b,before);else parent.appendChild(b);btns.push(b);label();return b;},
  open:open,close:close,refresh:function(){if(C)label();},note:note,
  get isOpen(){return !!(el&&!el.hidden);},
  n:function(id){return C?(st().cons[id]|0):0;},
  on:function(id){if(!C)return false;var s=st();return s.own.indexOf(id)>=0&&s.on[id]!==false;},
  take:function(){var r={};if(!C)return r;var s=st(),u=[];C.items.forEach(function(it){if(it.kind==='use'&&(s.cons[it.id]|0)>0){s.cons[it.id]--;r[it.id]=1;u.push(it.em+' '+it.nm);}});if(u.length){put(s);note('🎁 '+u.join(' · ')+' 사용!',2000);}return r;},
  _state:function(){return C?st():null;},_reset:function(){if(!C)return;var a=all();delete a[C.id];mem=a;try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}
};
})();
