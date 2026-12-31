OPT.forEach((o,i)=>o.n=String((i+1)%10));/* tabs are numbered by their order in scenes/ */
/* MAIN: tabs, pointer, cards and the frame loop. Each option in options/ is one object:
   {id,name,bg,ink,font,hint, init(), step(dt,t), draw(), down/drag/up/tap/move/wheel, pick(ray), tools} */
const $=s=>document.querySelector(s);
const PCOL={parkour:'red',skateparks:'sky',games:'violet',tools:'blue',playgrounds:'green',movies:'black',installations:'orange',prints:'violet',projections:'blue',multispecies:'green',research:'sky',inflatables:'pink',sculptures:'yellow',about:'white',teaching:'lime'};
const PROJ=[...document.querySelectorAll('#list article')].map((e,i)=>({id:e.id,word:e.dataset.word,title:e.querySelector('h2').textContent,el:e,c:C[PCOL[e.id]],i}));
const css=c=>`rgb(${c.map(v=>round(v*255))})`;
/* black or white words, whichever reads better on that colour */
const inkOn=c=>c[0]*.3+c[1]*.59+c[2]*.11>.46?C.black:C.white;
PROJ.forEach(p=>{p.ink=inkOn(p.c);p.el.style.setProperty('--pc',css(p.c.every(v=>v===1)?C.black:p.c))});
/* a category's colour, unless it would vanish into that background */
const colorOn=(p,bg)=>p.c.every((v,i)=>abs(v-bg[i])<.12)?(inkOn(bg)===C.black?C.black:C.white):p.c;
/* every single project, with its qualities */
const QUAL=['built','object','virtual','sound','climb','ai','glitch','together'];
const ITEMS=PROJ.flatMap(p=>[...p.el.querySelectorAll('li')].map(li=>{const n=li.firstElementChild,q=li.dataset.q.split(' ');const t=n.textContent;let a='',b='';if(t.length>15)for(const x of t.split(' '))(a.length+x.length/2<t.length/2&&!b?a+=(a?' ':'')+x:b+=(b?' ':'')+x);return{lab:b?a+'|'+b:t,tags:li.dataset.t.split('; ').filter(Boolean),img:li.dataset.img,more:(li.dataset.more||'').split(' ').filter(Boolean),title:t,meta:li.querySelector('span')?.textContent||'',href:n.getAttribute('href'),cat:p,c:p.c,q:QUAL.map(k=>+q.includes(k))}}));
/* still: the phone or computer asks for less motion. Then the camera stops swaying and swooping, but the little world carries on */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,calm=false;
let cur=null,time=0;

const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
function open(p){if(p.item)p=p.item;$('#card').classList.remove('wide');const c=$('#card'),k=p.cat||p;$('#ctitle').textContent=p.title;
  if(p.cat){const b=el('button',k.title,'btn');b.onclick=()=>open(k);const a=p.href&&el('a','Open it','go');if(a)a.href=p.href;$('#cbody').replaceChildren(...[...(p.more.length?p.more.map(n=>'img/more/'+n+'.webp'):p.img?[p.img]:[]).map(s=>Object.assign(el('img'),{src:fileURL(s),alt:p.title,loading:'lazy'})),p.meta&&el('p',p.meta),a,el('p','Part of','part'),b,p.tags.length&&el('p','Tags','part'),...p.tags.map(t=>{const e=el('button',t,'tag');e.onclick=()=>tagged(t);return e})].filter(Boolean))}
  else $('#cbody').replaceChildren(...[...p.el.children].slice(1).map(n=>n.cloneNode(true)));
  c.style.setProperty('--pc',k.el.style.getPropertyValue('--pc'));c.hidden=false;c.scrollTop=0;tip(null)}
/* every project that shares a tag */
function tagged(t){const b=ITEMS.filter(i=>i.tags.includes(t)).map(i=>{const e=el('button',i.title,'btn');e.onclick=()=>open(i);return e});$('#ctitle').textContent=t;$('#cbody').replaceChildren(el('p',`${b.length} projects`),...b);$('#card').scrollTop=0}
const shut=()=>{$('#card').hidden=true;$('#card').classList.remove('wide');$('#vers').hidden=true;$('#list').classList.remove('open')};
function tip(p,x,y){const t=$('#tip');if(!p){t.classList.remove('on');return}t.textContent=p.title;t.classList.add('on');const w=t.offsetWidth;t.style.transform=`translate(${clamp(x-w/2,8,innerWidth-w-8)}px,${max(8,y-58)}px)`}

function tools(){const o=cur,b=$('#tools');b.replaceChildren(...(o.tools||[]).map(t=>{const e=el('button','','btn');const set=()=>{e.textContent=typeof t.label==='function'?t.label():t.label;e.hidden=!e.textContent;if(t.on)e.setAttribute('aria-pressed',!!t.on())};e.onclick=()=>{t.do();e.blur();relabel()};e.set=set;set();return e}))}
const say=()=>{$('#hint').textContent=cur.say||(matchMedia('(pointer:coarse)').matches&&cur.touchHint)||cur.hint};
const relabel=()=>{document.body.classList.toggle('inside',!!(theRig&&theRig.inn));[...$('#tools').children].forEach(x=>x.set());say()};
function go(id){const o=OPT.find(o=>o.id===id)||OPT[0];if(o===cur)return;cur&&cur.leave&&cur.leave();cur=o;shut();tip(null);
  const r=document.documentElement.style;o.bgc=hex(o.bg);r.setProperty('--bg',o.bg);r.setProperty('--ink',o.ink||'#000');r.setProperty('--name',o.font);r.setProperty('--edge',o.edge||'transparent');r.setProperty('--fs',o.fs||1);$('meta[name=theme-color]').content=o.bg;
  Object.assign(cam,{yaw:0,pitch:.5,dist:16,fov:.6,tgt:[0,0,0],need:12},o.cam);cam.home={yaw:cam.yaw,pitch:cam.pitch};
  if(!o.ready){o.init();o.ready=1}
  cam.zoom=1;o.enter&&o.enter();
  say();near(null);tools();
  if(/versions/.test(location.search)&&!last)$('#vers').hidden=false;
  document.querySelectorAll('#tabs a').forEach(a=>{if(a.hash==='#'+o.id){a.setAttribute('aria-current','page');if(innerWidth<=700)a.scrollIntoView({inline:'center',block:'nearest'})}else a.removeAttribute('aria-current')})}

/* keys held down, and the little sign for what you are next to */
const keys=new Set;let nearP=null;function near(p,say){if(p===nearP)return;nearP=p;const n=$('#near');n.hidden=!p;if(p)n.textContent=say||p.title}
/* pointer: a scene may take the drag, otherwise it turns the view; a short still press is a tap */
const ptr={x:innerWidth/2,y:innerHeight/2,down:false,over:false,t:0};let took=false,sx,sy,st,moved,vyaw=0,active=null;
const zoomBy=(d,x,y)=>{if(cur.wheel)cur.wheel(d,rayAt(x,y));else cam.zoom=clamp((cam.zoom||1)*(1+d*.0012),.4,1.6)};
function bindPointer(){
  /* two fingers pinch to zoom */
  const fing=new Map;let gap=0;const spread=()=>{const[a,b]=[...fing.values()];return hypot(a[0]-b[0],a[1]-b[1])};
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size===2){gap=spread();if(took&&cur.up)cur.up(rayAt(ptr.x,ptr.y));took=false;moved=true}}if(active!==null)return;active=e.pointerId;try{canvas.setPointerCapture(e.pointerId)}catch(_){}ptr.x=sx=e.clientX;ptr.y=sy=e.clientY;st=performance.now();moved=false;ptr.down=true;ptr.over=true;ptr.touch=e.pointerType==='touch';vyaw=0;$('#card').hidden=true;took=e.button!==2&&!!(cur.down&&cur.down(rayAt(ptr.x,ptr.y)))});
  addEventListener('pointermove',e=>{if(fing.has(e.pointerId)){fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size>1){const g=spread(),[a,b]=[...fing.values()];(cur.pinch?d=>cur.pinch(d):zoomBy)((1-g/gap)*620,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=g;return}}if(active!==null&&e.pointerId!==active)return;const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;ptr.x=e.clientX;ptr.y=e.clientY;ptr.over=e.target===canvas;ptr.fresh=true;
    if(ptr.down){if(hypot(ptr.x-sx,ptr.y-sy)>7)moved=true;if(took)cur.drag&&cur.drag(rayAt(ptr.x,ptr.y),dx,dy);else if(moved&&cur.orbit!==false){cam.yaw-=dx*.006;vyaw=-dx*.006;cam.pitch=clamp(cam.pitch+dy*.004,cur.pmin??.12,cur.pmax??1.3)}}
    else if(ptr.over&&cur.move)cur.move(rayAt(ptr.x,ptr.y),dx,dy)});
  const up=e=>{fing.delete(e.pointerId);if(e.pointerId!==active)return;active=null;if(!ptr.down)return;ptr.down=false;const r=rayAt(ptr.x,ptr.y);if(took&&cur.up)cur.up(r);if(!moved&&performance.now()-st<450&&e.type==='pointerup'){const p=cur.pick&&cur.pick(r);if(cur.tap&&cur.tap(r,p))return;if(p)open(p)}took=false;if(ptr.touch){ptr.over=false;tip(null)}};
  addEventListener('pointerup',up);addEventListener('pointercancel',up);canvas.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('mouseleave',()=>{ptr.over=false});
  canvas.addEventListener('wheel',e=>{e.preventDefault();const d=clamp(e.deltaY*(e.deltaMode?30:1),-160,160);zoomBy(d,ptr.x,ptr.y)},{passive:false});
  addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
  addEventListener('keydown',e=>{if(e.key==='Escape')return shut();if(e.metaKey||e.ctrlKey||e.altKey||$('#list').classList.contains('open'))return;const t=OPT.find(o=>o.n===e.key);if(t)location.hash=t.id;if(cur.keys&&/^(Arrow|Space|Key[WASDE]$)/.test(e.code)){e.preventDefault();if(!e.repeat){keys.add(e.code);if(e.code==='KeyE'){if(nearP)open(nearP)}else{shut();cur.key&&cur.key(e.code)}}return}const k={ArrowUp:-120,ArrowDown:120}[e.key];if(k&&cur.wheel)cur.wheel(k,rayAt(innerWidth/2,innerHeight/2));const y={ArrowLeft:-.12,ArrowRight:.12}[e.key];if(y&&cur.orbit!==false)cam.yaw+=y})}

let last=0,slow=0,frames=0;
function frame(now){frames1++;requestAnimationFrame(frame);if(document.hidden||!$('#vers').hidden||$('#list').classList.contains('open')){last=now;return}
  const raw=(now-last)/1000;last=now;const dt=clamp(raw,.001,.034);time+=dt;
  /* if a machine struggles, draw fewer pixels rather than fewer frames */
  if(++frames>20){slow=mix(slow,raw,.05);if(slow>.026&&quality>.62){quality=max(.62,quality-.12);slow=.016;frames=0}}
  if(!ptr.down){cam.yaw+=vyaw;vyaw*=.93}
  const o=cur,d0=cam.dist,n0=cam.need;o.step&&o.step(dt,time);cam.dist*=cam.zoom||1;cam.need*=cam.zoom||1;camera(o);cam.dist=d0;cam.need=n0;o.draw();render(o);
  if(ptr.over&&!ptr.down&&!ptr.touch&&$('#card').hidden){const r=rayAt(ptr.x,ptr.y),p=o.pick&&o.pick(r);tip(p,ptr.x,ptr.y);canvas.style.cursor=p?'pointer':o.cursor||'grab'}else{tip(null);if(ptr.down)canvas.style.cursor=o.cursor||'grabbing'}}

/* letter the words before the first frame so nothing pops in */
const words1=()=>PROJ.forEach(p=>word(p.word.replace('|',' ')));
function start(){
  $('#old').onclick=()=>{const o=document.documentElement.dataset.old;if(o)return location.href='../../?versions';shut();const v=$('#vers');v.hidden=false;v.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});v.querySelector('.close').focus()};if(/versions/.test(location.search))$('#old').click();
  $('#near').onclick=()=>nearP&&open(nearP);$('#all').onclick=()=>{$('#card').hidden=true;$('#list').classList.add('open');$('#list').focus()};document.querySelectorAll('.close').forEach(b=>b.onclick=shut);
  let ok=false;try{ok=initGL()}catch(e){console.error(e)}
  if(!ok){document.documentElement.classList.add('no3d');return}
  $('#tabs').innerHTML=OPT.map(o=>`<a href="#${o.id}" style="--c:${o.bg};--t:${o.ink||'#000'}"><b>${o.n}</b>${o.name}</a>`).join('');
  $('#tabs').hidden=OPT.length<2;bindPointer();addEventListener('hashchange',()=>go(location.hash.slice(1)));
  document.fonts.load('900 78px Chiki','Shawn').finally(()=>{words1();go(location.hash.slice(1));devWindow();requestAnimationFrame(frame)})}
