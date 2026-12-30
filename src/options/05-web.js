/* WEB: a rhizome of every project, after Shawn's own p5.js sketch. Projects that share a tag pull together, everything
   else pushes apart. Each tag you turn up is a colour; hues step by 43 degrees down the list, so dragging a tag's colour
   square to a new place recolours the web. A project's dot takes the average colour of its threads. */
OPT.push((()=>{
  let N=[],order=[],wt=new Map,hue=new Map,E=[],dirty=true,grab=null,hot=null,jolt=0,show=true,line,built=false;const K=1/46,START=['Glitch Art','Parkour','Teaching','Machine Learning','Music Video','Wood','Multi-Gravity','GameSpaces'];
  const hsl=h=>{const f=n=>{const k=(n+h/30)%12;return .55-.45*max(-1,min(k-3,9-k,1))};return[f(0),f(8),f(4)]};
  const recolour=()=>{order.forEach((t,i)=>hue.set(t,i*43%360));dirty=true};
  /* which threads to draw: the strongest ties of every project, at most four strands each */
  function weave(){dirty=false;const all=[];for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const s=[];let sum=0;for(const t of N[i].t.tags){const w=wt.get(t)||0;if(w>=.05&&N[j].set.has(t)){s.push([t,w]);sum+=w}}if(sum)all.push({i,j,sum,s:s.sort((a,b)=>b[1]-a[1]).slice(0,4)})}
    const deg=new Uint8Array(N.length);E=all;all.sort((a,b)=>b.sum-a.sum);let n=0;for(const e of all){e.on=n<900&&(deg[e.i]<9||deg[e.j]<9);if(e.on){deg[e.i]++;deg[e.j]++;n+=e.s.length}}
    for(const a of N){a.x=a.y=a.w=0}for(const e of all)for(const[t,w]of e.s){const h=hue.get(t)*PI/180;for(const a of[N[e.i],N[e.j]]){a.x+=cos(h)*w;a.y+=sin(h)*w;a.w+=w}}for(const a of N)a.c=a.w?hsl((atan2(a.y,a.x)*180/PI+360)%360):[.55,.55,.55]}
  function phys(){for(const a of N)a.f=[0,0,0];for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],x=b.p[0]-a.p[0],y=b.p[1]-a.p[1],z=b.p[2]-a.p[2],d2=x*x+y*y+z*z+4,k=950/d2/sqrt(d2);a.f[0]-=x*k;a.f[1]-=y*k;a.f[2]-=z*k;b.f[0]+=x*k;b.f[1]+=y*k;b.f[2]+=z*k}
    for(const e of E){const a=N[e.i],b=N[e.j],d=sub(b.p,a.p),l=len(d)||1,t=1-exp(-e.sum*.9),f=.0011*min(e.sum,3)*(l-mix(320,70,t))/l;a.f=add(a.f,d,f*1);b.f=add(b.f,d,-f)}
    for(const a of N){a.f=add(a.f,a.p,-.0022);a.f[1]-=a.p[1]*.0012;a.v=mul(add(a.v,a.f),.92);const l=len(a.v);if(l>11)a.v=mul(a.v,11/l);if(a!==grab)a.p=add(a.p,a.v)}}
  const at=a=>add(mul(a.p,K),[0,4,0]);
  /* ---------- the tag list ---------- */
  function panel(){const P=$('#panel');P.replaceChildren();for(const t of order){const r=el('div','','row'),i=el('i'),b=el('button',t),s=el('input');r.dataset.t=t;s.type='range';s.min=0;s.max=100;s.value=(wt.get(t)||0)*100;s.setAttribute('aria-label',t);i.draggable=true;i.title='Drag to reorder';b.title='Switch on or off';
      const set=()=>{r.classList.toggle('off',!(wt.get(t)>0));s.value=(wt.get(t)||0)*100};s.oninput=()=>{wt.set(t,s.value/100);r.classList.toggle('off',!+s.value);dirty=true};b.onclick=()=>{wt.set(t,wt.get(t)>0?0:1);set();dirty=true};
      i.ondragstart=e=>{e.dataTransfer.setData('text/plain',t);e.dataTransfer.effectAllowed='move'};r.ondragover=e=>e.preventDefault();r.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.getData('text/plain');if(!order.includes(f)||f===t)return;order.splice(order.indexOf(f),1);const q=r.getBoundingClientRect();order.splice(order.indexOf(t)+(e.clientY>q.top+q.height/2),0,f);recolour();const y=P.scrollTop;panel();P.scrollTop=y};
      r.append(i,b,s);r.set=set;r.style.setProperty('--h',`hsl(${hue.get(t)} 100% 50%)`);set();P.append(r)}}
  const refresh=()=>{dirty=true;[...$('#panel').children].forEach(r=>r.set())},vis=()=>{$('#panel').hidden=!show;document.body.classList.toggle('withpanel',show)};
  return{id:'web',name:'Web',bg:'#0a0a0a',ink:'#fff',edge:'#fff',font:'N5L',hint:'Turn tags up to pull projects together. Drag a dot, scroll to zoom, click one to open it.',touchHint:'Turn tags up to pull projects together. Drag a dot, pinch to zoom, tap one to open it.',cam:{pitch:.12,dist:24,need:16,yaw:.3,tgt:[0,3.7,0]},shadow:2,pmin:-1.3,pmax:1.3,tint:[.6,.6,.68],cursor:'grab',
    tools:[{label:()=>show?'Hide tags':'Show tags',do(){show=!show;vis()}},{label:'Jolt',do(){for(const a of N)a.v=add(a.v,norm([rnd(-1,1),rnd(-1,1),rnd(-1,1)]),rnd(20,90))}},{label:'Random',do(){order.forEach(t=>wt.set(t,rnd()<.16?rnd(.3,1):0));refresh()}},{label:'None',do(){order.forEach(t=>wt.set(t,0));refresh()}}],
    init(){line=lathe([[.5,-.5],[.5,.5]],5);const f=new Map;ITEMS.forEach(t=>t.tags.forEach(k=>f.set(k,(f.get(k)||0)+1)));const yr=k=>/^\d{4}$/.test(k);order=[...f.keys()].sort((a,b)=>yr(a)-yr(b)||(yr(a)?b-a:f.get(b)-f.get(a)));order=START.filter(t=>f.has(t)).concat(order.filter(t=>!START.includes(t)));order.forEach(t=>wt.set(t,START.includes(t)?1:0));recolour();
      N=ITEMS.map(t=>({t,set:new Set(t.tags),p:[rnd(-240,240),rnd(-160,160),rnd(-200,200)],v:[0,0,0],m:word(t.lab,40),c:C.white,g:1}));show=innerWidth>700;weave();for(let i=0;i<140;i++)phys()},
    enter(){panel();vis()},leave(){document.body.classList.remove('withpanel')},
    only(t){order.forEach(k=>wt.set(k,+(k===t)));refresh()},
    find(r){let b=null;for(const a of N){const t=hitBall(r,at(a),.42);if(t&&(!b||t.t<b.t))b={t:t.t,a}}return b&&b.a},
    down(r){grab=this.find(r);if(grab){this.n=norm(sub(cam.eye,cam.tgt));this.o=at(grab)}return !!grab},drag(r){if(!grab)return;const q=onPlane(r,this.o,this.n);if(q){const p=mul(sub(q,[0,4,0]),1/K);grab.v=mul(sub(p,grab.p),.35);grab.p=p}},up(){grab=null},
    step(dt){if(dirty)weave();for(let i=0;i<(dt>.024?2:1);i++)phys();if(!ptr.down&&!hot&&!calm&&$('#card').hidden)cam.yaw+=dt*.045;const r=ptr.over&&!ptr.touch&&cam.VP?rayAt(ptr.x,ptr.y):null;hot=grab||(r?this.find(r):null);const near=new Set;if(hot)for(const e of E)if(N[e.i]===hot||N[e.j]===hot)near.add(N[e.i]).add(N[e.j]);for(const a of N){a.near=near.has(a);a.g=mix(a.g,near.size?(a===hot||a.near?1:.3):a.w||a===hot?1:.45,min(1,dt*12))}cam.tgt[0]=show&&innerWidth>700?3*cos(cam.yaw):0;cam.tgt[2]=show&&innerWidth>700?-3*sin(cam.yaw):0},
    draw(){const rt=[cos(cam.yaw),0,-sin(cam.yaw)],q=qmul(qaxis(0,1,0,cam.yaw),qaxis(1,0,0,-cam.pitch));
      for(const e of E){if(!e.on)continue;const A=N[e.i],B=N[e.j],g=min(A.g,B.g)*(hot&&A!==hot&&B!==hot?.3:1),a=at(A),b=at(B),n=e.s.length,d=norm(cross(sub(b,a),sub(cam.eye,a)));e.s.forEach(([t,w],k)=>{const o=(k-(n-1)/2)*.075;put(line,seg(add(a,d,o),add(b,d,o),.007+.021*w),mul(hsl(hue.get(t)),g*(.35+.65*w)))})}
      /* names: the one you point at first, then its neighbours, then the nearest; a name that would land on another waits its turn */
      const M=N.map(a=>({a,q:project(at(a)),z:len(sub(cam.eye,at(a)))})).sort((x,y)=>(y.a===hot)-(x.a===hot)||y.a.near-x.a.near||(x.z-(x.a.lit?1.2:0)-(x.a.w?6:0))-(y.z-(y.a.lit?1.2:0)-(y.a.w?6:0))),took=[],px=innerHeight/2/Math.tan(cam.fov/2);
      for(const{a,q:k,z}of M){const two=a.m.a<3&&a.t.lab.includes('|'),h=(two?.6:.34)*(a===hot?1.35:1)*px/z,b=[k[0],k[1]-h*.55,k[0]+h*a.m.a+10,k[1]+h*.55];a.lit=a===hot||!took.some(t=>b[0]<t[2]&&b[2]>t[0]&&b[1]<t[3]&&b[3]>t[1]);if(a.lit)took.push(b);a.sh=mix(a.sh||0,a.lit?1:0,.18)}
      for(const a of N){const p=at(a),s=a===hot?1.35:1,o=a.m,h=(o.a<3&&a.t.lab.includes('|')?.6:.34)*s;put(S.ball,xf(p,Q0,.36*s),mul(a.c,a.g),.35);if(a.sh<.06)continue;const c=mul([1,1,1],a.g*a.sh);decals.push(...xf(add(add(p,rt,.27*s+h*o.a/2),qrot(q,[0,0,.1])),q,[h*o.a,h,1]),...c,1,o.u0,o.v0,o.u1,o.v1)}},
    pick(r){const a=this.find(r);return a&&a.t}}
})());
