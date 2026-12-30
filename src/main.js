/* MAIN: tabs, pointer, cards and the frame loop. Each option in options/ is one object:
   {id,name,bg,ink,font,hint, init(), step(dt,t), draw(), down/drag/up/tap/move/wheel, pick(ray), tools} */
const $=s=>document.querySelector(s);
const PCOL=['red','sky','orange','pink','green','yellow','violet','blue','red','white'];
const PROJ=[...document.querySelectorAll('#list article')].map((e,i)=>({id:e.id,word:e.dataset.word,title:e.querySelector('h2').textContent,el:e,c:C[PCOL[i%10]],i}));
const css=c=>`rgb(${c.map(v=>round(v*255))})`;
/* black or white words, whichever reads better on that colour */
const inkOn=c=>c[0]*.3+c[1]*.59+c[2]*.11>.46?C.black:C.white;
PROJ.forEach(p=>{p.ink=inkOn(p.c);p.el.style.setProperty('--pc',css(p.c.every(v=>v===1)?C.black:p.c))});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur=null,time=0;

function open(p){const c=$('#card');$('#ctitle').textContent=p.title;$('#cbody').replaceChildren(...[...p.el.children].slice(1).map(n=>n.cloneNode(true)));c.style.setProperty('--pc',p.el.style.getPropertyValue('--pc'));c.hidden=false;tip(null)}
const shut=()=>{$('#card').hidden=true;$('#list').classList.remove('open')};
function tip(p,x,y){const t=$('#tip');if(!p){t.classList.remove('on');return}t.textContent=p.title;t.classList.add('on');const w=t.offsetWidth;t.style.transform=`translate(${clamp(x-w/2,8,innerWidth-w-8)}px,${max(8,y-58)}px)`}

function tools(){const o=cur,b=$('#tools');b.replaceChildren(...(o.tools||[]).map(t=>{const e=document.createElement('button');e.className='btn';const set=()=>{e.textContent=typeof t.label==='function'?t.label():t.label;if(t.on)e.setAttribute('aria-pressed',!!t.on())};e.onclick=()=>{t.do();[...b.children].forEach(x=>x.set())};e.set=set;set();return e}))}
function go(id){const o=OPT.find(o=>o.id===id)||OPT[0];if(o===cur)return;cur=o;shut();tip(null);
  const r=document.documentElement.style;o.bgc=hex(o.bg);r.setProperty('--bg',o.bg);r.setProperty('--ink',o.ink||'#000');r.setProperty('--name',o.font);r.setProperty('--fs',o.fs||1);$('meta[name=theme-color]').content=o.bg;
  Object.assign(cam,{yaw:0,pitch:.5,dist:16,fov:.6,tgt:[0,0,0],need:12},o.cam);cam.home={yaw:cam.yaw,pitch:cam.pitch};
  if(!o.ready){o.init();o.ready=1}o.enter&&o.enter();
  $('#hint').textContent=(matchMedia('(pointer:coarse)').matches&&o.touchHint)||o.hint;tools();
  document.querySelectorAll('#tabs a').forEach(a=>{if(a.hash==='#'+o.id){a.setAttribute('aria-current','page');if(innerWidth<=700)a.scrollIntoView({inline:'center',block:'nearest'})}else a.removeAttribute('aria-current')})}

/* pointer: a scene may take the drag, otherwise it turns the view; a short still press is a tap */
const ptr={x:innerWidth/2,y:innerHeight/2,down:false,over:false,t:0};let took=false,sx,sy,st,moved,vyaw=0,active=null;
function bindPointer(){
  canvas.addEventListener('pointerdown',e=>{if(active!==null)return;active=e.pointerId;try{canvas.setPointerCapture(e.pointerId)}catch(_){}ptr.x=sx=e.clientX;ptr.y=sy=e.clientY;st=performance.now();moved=false;ptr.down=true;ptr.over=true;ptr.touch=e.pointerType==='touch';vyaw=0;$('#card').hidden=true;took=e.button!==2&&!!(cur.down&&cur.down(rayAt(ptr.x,ptr.y)))});
  addEventListener('pointermove',e=>{if(active!==null&&e.pointerId!==active)return;const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;ptr.x=e.clientX;ptr.y=e.clientY;ptr.over=e.target===canvas;ptr.fresh=true;
    if(ptr.down){if(hypot(ptr.x-sx,ptr.y-sy)>7)moved=true;if(took)cur.drag&&cur.drag(rayAt(ptr.x,ptr.y),dx,dy);else if(moved&&cur.orbit!==false){cam.yaw-=dx*.006;vyaw=-dx*.006;cam.pitch=clamp(cam.pitch+dy*.004,cur.pmin??.12,cur.pmax??1.3)}}
    else if(ptr.over&&cur.move)cur.move(rayAt(ptr.x,ptr.y),dx,dy)});
  const up=e=>{if(e.pointerId!==active)return;active=null;if(!ptr.down)return;ptr.down=false;const r=rayAt(ptr.x,ptr.y);if(took&&cur.up)cur.up(r);if(!moved&&performance.now()-st<450&&e.type==='pointerup'){const p=cur.pick&&cur.pick(r);if(cur.tap&&cur.tap(r,p))return;if(p)open(p)}took=false;if(ptr.touch){ptr.over=false;tip(null)}};
  addEventListener('pointerup',up);addEventListener('pointercancel',up);canvas.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('mouseleave',()=>{ptr.over=false});
  canvas.addEventListener('wheel',e=>{e.preventDefault();const d=clamp(e.deltaY*(e.deltaMode?30:1),-160,160);if(cur.wheel)cur.wheel(d,rayAt(ptr.x,ptr.y));else cam.zoom=clamp((cam.zoom||1)*(1+d*.0012),.55,1.5)},{passive:false});
  addEventListener('keydown',e=>{if(e.key==='Escape')return shut();if(e.metaKey||e.ctrlKey||e.altKey||$('#list').classList.contains('open'))return;const n='1234567890'.indexOf(e.key);if(n>=0&&OPT[n])location.hash=OPT[n].id;const k={ArrowUp:-120,ArrowDown:120}[e.key];if(k&&cur.wheel)cur.wheel(k,rayAt(innerWidth/2,innerHeight/2));const y={ArrowLeft:-.12,ArrowRight:.12}[e.key];if(y&&cur.orbit!==false)cam.yaw+=y})}

let last=0,slow=0,frames=0;
function frame(now){requestAnimationFrame(frame);if(document.hidden||$('#list').classList.contains('open')){last=now;return}
  const raw=(now-last)/1000;last=now;const dt=clamp(raw,.001,.034);time+=dt;
  /* if a machine struggles, draw fewer pixels rather than fewer frames */
  if(++frames>20){slow=mix(slow,raw,.05);if(slow>.026&&quality>.5){quality=max(.5,quality-.12);slow=.016;frames=0}}
  if(!ptr.down){cam.yaw+=vyaw;vyaw*=.93}
  const o=cur,d0=cam.dist,n0=cam.need;o.step&&o.step(dt,time);cam.dist*=cam.zoom||1;cam.need*=cam.zoom||1;camera(o);cam.dist=d0;cam.need=n0;o.draw();render(o);
  if(ptr.over&&!ptr.down&&!ptr.touch&&$('#card').hidden){const r=rayAt(ptr.x,ptr.y),p=o.pick&&o.pick(r);tip(p,ptr.x,ptr.y);canvas.style.cursor=p?'pointer':o.cursor||'grab'}else{tip(null);if(ptr.down)canvas.style.cursor=o.cursor||'grabbing'}}

function start(){
  $('#all').onclick=()=>{$('#card').hidden=true;$('#list').classList.add('open');$('#list').focus()};document.querySelectorAll('.close').forEach(b=>b.onclick=shut);
  let ok=false;try{ok=initGL()}catch(e){console.error(e)}
  if(!ok){document.documentElement.classList.add('no3d');return}
  $('#tabs').innerHTML=OPT.map((o,i)=>`<a href="#${o.id}" style="--c:${o.bg};--t:${o.ink||'#000'}"><b>${(i+1)%10}</b>${o.name}</a>`).join('');
  bindPointer();addEventListener('hashchange',()=>go(location.hash.slice(1)));
  document.fonts.load('900 78px Chiki','Shawn').finally(()=>{PROJ.forEach(p=>word(p.word));go(location.hash.slice(1));requestAnimationFrame(frame)})}
