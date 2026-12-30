/* 3 SKATE: ride a fingerboard around a park. Every box, ramp, rail and lip can be ground on. */
OPT.push((()=>{
  let mesh,obs=[],rails=[],p,v,fwd,up,air,jumped,gr=null,flip=0,flipv=0,trail=[],cyaw=0,cope=null,sparks=[],still=0,look3=null,touchTo=null;
  /* ---------- ground: a three-lobed bowl, two kickers, a bank all the way round ---------- */
  const blobs=[[-3.3,.4,3.1],[2.6,-1.1,3],[1.3,3.4,2.1]],BK=1.35;
  const sd=(x,z)=>{x/=BK;z/=BK;let s=0;for(const[a,b,r]of blobs)s+=exp(-1.5*(hypot(x-a,z-b)-r));return -Math.log(s)/1.5*BK};
  const h=(x,z)=>{const s=-sd(x,z);let y=0;if(s>0){const k=clamp(s/2.7);y=-(2+.5*smooth(1,-4,x))*pow(1-(1-k)*(1-k),.72)}const r=hypot(x,z);if(r>22)y+=3.4*smooth(22,27.5,r);return y};
  const nrm=(x,z,e=.08)=>norm([h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)]);
  /* ---------- obstacles: a footprint and a top that follows x ---------- */
  const TOP={flat:o=>()=>o.H,ramp:o=>x=>o.H*clamp(x/o.w+.5),roof:o=>x=>o.H*clamp((.5-abs(x)/o.w)*3.2),quarter:o=>x=>{const t=clamp(x/o.w+.5)*.97;return o.H*(1-sqrt(1-t*t))/.757}};
  const loc=(o,x,z)=>{const dx=x-o.x,dz=z-o.z;return[dx*o.c-dz*o.s,dx*o.s+dz*o.c]},wld=(o,x,z)=>[o.x+x*o.c+z*o.s,o.z-x*o.s+z*o.c];
  function add1(id,x,z,yaw,kind,w,d,H){const o={p:PROJ.find(q=>q.id===id),x,z,yaw,c:cos(yaw),s:sin(yaw),w,d,H,kind,q:qaxis(0,1,0,yaw)};o.top=TOP[kind](o);o.col=colorOn(o.p,C.green);const n=kind==='flat'?1:16,out=[];for(let i=0;i<=n;i++){const u=(i/n-.5)*w;out.push([u,max(.02,o.top(u))])}
    o.mesh=extrude([[-w/2,0],[w/2,0],...out.reverse()],d,.03);obs.push(o);
    for(const e of[-1,1])if(kind!=='quarter'){const pts=out.map(([u,y])=>{const[a,b]=wld(o,u,e*d/2);return[a,y,b]});rails.push({pts,o})}if(kind==='quarter'||kind==='ramp'){const pts=[-1,1].map(e=>{const[a,b]=wld(o,w/2,e*d/2);return[a,H,b]});rails.push({pts,o,pipe:1})}
    /* its thing stands behind it on a low plinth that can be ground on too */
    const[tx,tz]=wld(o,kind==='quarter'?w/2+1.9:0,kind==='quarter'?0:-(d/2+2.1));const t={x:tx,z:tz,yaw,c:o.c,s:o.s,w:2.6,d:2.2,H:.4,q:o.q,p:o.p,col:C.white,thing:1};t.top=()=>.4;t.mesh=box(2.6,.4,2.2,.04);obs.push(t);const cr=[[-1.3,-1.1],[1.3,-1.1],[1.3,1.1],[-1.3,1.1],[-1.3,-1.1]].map(([a,b])=>{const[m,n]=wld(t,a,b);return[m,.4,n]});rails.push({pts:cr,loop:1,o:t});return o}
  const rail=(id,pts,loop)=>rails.push({pts,loop,pipe:1,bar:1,o:{p:PROJ.find(q=>q.id===id)}});
  const prep=r=>{r.L=[0];for(let i=1;i<r.pts.length;i++)r.L.push(r.L[i-1]+len(sub(r.pts[i],r.pts[i-1])));r.len=r.L[r.L.length-1]};
  const on=(r,s)=>{if(r.loop)s=((s%r.len)+r.len)%r.len;let i=1;while(i<r.L.length-1&&r.L[i]<s)i++;const a=r.pts[i-1],b=r.pts[i],k=(s-r.L[i-1])/(r.L[i]-r.L[i-1]||1);return{p:lerp3(a,b,k),t:norm(sub(b,a))}};
  function under(x,z,y){let b={y:h(x,z)};for(const o of obs){const[a,c]=loc(o,x,z);if(abs(a)<=o.w/2&&abs(c)<=o.d/2){const t=o.top(a);if(y>=t-.34&&t>b.y)b={y:t,o,a}}}if(b.o){const e=.05,g=(b.o.top(min(b.o.w/2,b.a+e))-b.o.top(max(-b.o.w/2,b.a-e)))/(2*e);b.n=norm([-g*b.o.c,1,g*b.o.s])}else b.n=nrm(x,z);return b}
  const reset=()=>{p=[-1.5,.05,17];v=[0,0,-6];fwd=[0,0,-1];up=[0,1,0];air=false;gr=null;trail=[];cyaw=0;flip=flipv=0};
  function jump(){if(gr){const t=mul(on(gr.r,gr.s).t,gr.dir),side=cross([0,1,0],t),k=(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)-(keys.has('KeyD')||keys.has('ArrowRight')?1:0);v=add(add(mul(t,gr.v),[0,5.6,0]),side,k*2.4);p=add(p,[0,.06,0]);gr=null;air=jumped=true;still=.35;return}
    if(!air){v=add(add(v,up,2.6),[0,3.9,0]);p=add(p,up,.04);air=jumped=true;still=.12;return}if(!flipv){flipv=TAU*1.9}}
  function phys(e){
    let turn=(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)-(keys.has('KeyD')||keys.has('ArrowRight')?1:0),go=+(keys.has('KeyW')||keys.has('ArrowUp')),stop=+(keys.has('KeyS')||keys.has('ArrowDown'));
    if(touchTo){const want=atan2(-touchTo[0],-touchTo[1])+cyaw,have=atan2(-fwd[0],-fwd[2]);let d=want-have;d=atan2(sin(d),cos(d));turn=clamp(d*2.2,-1,1);go=1}
    still=max(0,still-e);
    if(gr){gr.s+=gr.dir*gr.v*e;gr.v=max(2.5,gr.v-.5*e+go*2*e);const o=on(gr.r,gr.s);if(!gr.r.loop&&(gr.s<=0||gr.s>=gr.r.len)){v=add(mul(o.t,gr.dir*gr.v),[0,1.4,0]);p=add(p,[0,.05,0]);gr=null;air=true;jumped=false;still=.3;return}
      p=add(o.p,[0,.1,0]);fwd=mul(o.t,gr.dir);up=norm(lerp3(up,norm(cross(cross(fwd,[0,1,0]),fwd)),min(1,e*16)));v=mul(fwd,gr.v);if(rnd()<e*70)sparks.push({p:add(p,[rnd(-.1,.1),-.05,rnd(-.1,.1)]),v:[v[0]*.3+rnd(-1.5,1.5),rnd(1,3.4),v[2]*.3+rnd(-1.5,1.5)],l:.45});return}
    v[1]-=16*e;const a=turn*(air?3.4:2.7*min(1,.35+len(v)/5))*e;fwd=add(mul(fwd,cos(a)),cross(up,fwd),sin(a));
    p=add(p,v,e);const g=under(p[0],p[2],p[1]);
    /* bump into the side of something too tall to roll onto */
    for(const o of obs){const[x,z]=loc(o,p[0],p[2]),R=.22,t=o.top(clamp(x,-o.w/2,o.w/2)),H=o.thing&&abs(x)<.9&&abs(z)<.8?2.6:t;if(abs(x)<o.w/2+R&&abs(z)<o.d/2+R&&p[1]<H-.34){const ox=o.w/2+R-abs(x),oz=o.d/2+R-abs(z),[nx,nz,m]=ox<oz?[sign(x),0,ox]:[0,sign(z),oz],w=[nx*o.c+nz*o.s,0,-nx*o.s+nz*o.c];p=add(p,w,m);const k=dot(v,w);if(k<0)v=add(v,w,-k*1.35)}}
    if(p[1]<=g.y+.02&&still<=0||p[1]<g.y){const hard=dot(v,g.n);p[1]=max(p[1],g.y);if(p[1]>g.y)p[1]=g.y;if(hard<0||!air)v=add(v,g.n,-hard);if(air){flip=0;flipv=0}air=false;jumped=false;up=norm(add(up,g.n,e*26));fwd=norm(sub(fwd,mul(up,dot(fwd,up))));let f=dot(v,fwd);if(f<-.4){fwd=mul(fwd,-1);f=-f}
      const s=sub(v,mul(fwd,f)),k=exp(-9*e);v=add(mul(fwd,f+(go&&f<11.5?10*e:0)-(stop?min(f,13*e):0)-f*.22*e),s,k)}
    else if(p[1]>g.y+.12){air=true;up=norm(add(up,[0,1,0],e*2.2));fwd=norm(sub(fwd,mul(up,dot(fwd,up))))}else if(!air){v[1]-=10*e}
    if(flipv){flip+=flipv*e;if(flip>=TAU){flip=0;flipv=0}}
    /* lock on to the nearest edge while coming down from a jump */
    if(air&&jumped&&still<=0&&v[1]<2.2)for(const r of rails)for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],d=sub(b,a),l2=dot(d,d),t=dot(sub(p,a),d)/l2;if(t<0||t>1)continue;const q=add(a,d,t),dy=p[1]-q[1];if(dy>-.35&&dy<.5&&hypot(p[0]-q[0],p[2]-q[2])<.5){const n=norm(d),k=dot(v,n);gr={r,s:r.L[i-1]+t*sqrt(l2),dir:(abs(k)>.4?k:dot(fwd,n))<0?-1:1,v:clamp(hypot(v[0],v[2]),4,11)};air=false;jumped=false;flip=flipv=0;return}}
    const far=hypot(p[0],p[2]);if(far>26){v[0]-=p[0]/far*40*e;v[2]-=p[2]/far*40*e}if(far>32||p[1]<-9||!isFinite(p[0]))reset()}
  return{id:'skate',n:'3',name:'Skate',bg:'#00b050',font:'N5',keys:true,hint:'Skate with WASD or the arrows. Space jumps, land on any edge to grind it. Space again in the air flips.',touchHint:'Hold where you want to go. Tap to jump, land on any edge to grind it.',cam:{fov:.95},shadow:15,orbit:false,cursor:'default',tint:[.44,.44,.62],fog:[36,75],
    tools:[{label:'Back to the start',do:reset}],
    init(){const O=[-.3,.8],lip=[];for(let a=0;a<360;a++){const t=a/360*TAU;let lo=0,hi=12;for(let k=0;k<22;k++){const m=(lo+hi)/2;sd(O[0]+cos(t)*m,O[1]+sin(t)*m)<0?lo=m:hi=m}lip.push(lo)}
      const at=u=>{const a=(((u%1)+1)%1)*360,k=a|0;return mix(lip[k%360],lip[(k+1)%360],a-k)};
      mesh=param((u,w)=>{const L=at(u),t=u*TAU,s=(w-.5)*2,r=w<.5?L*(1-s*s):s<.94?L+s/.94*(29-L):29+(s-.94)*900,x=O[0]+cos(t)*r,z=O[1]+sin(t)*r;return[x,h(x,z),z]},200,120,(u,w)=>w<=.5?[1,1,1]:C.green);
      cope={pts:lip.concat(lip[0]).map((r,a)=>{const t=a/360*TAU;return[O[0]+cos(t)*r,.04,O[1]+sin(t)*r]}).filter((_,i)=>i%4===0),loop:1,o:null};rails.push(cope);
      add1('parkour',-10.5,10.5,.5,'roof',7.5,2.6,1.25);add1('skateparks',12.5,-10.5,.75,'quarter',3.4,6,2.1);add1('games',10.5,9.5,-.35,'flat',6.5,1.3,.62);add1('tools',0,-14.8,0,'flat',7,1.4,.8);add1('playgrounds',-15.5,-1,1.35,'ramp',4.6,3,1.15);add1('movies',16.2,-.6,-1.35,'flat',6,1.5,.95);
      add1('installations',-9.5,-11.5,-.6,'flat',7,1.2,.7);add1('inflatables',5.5,16,-.1,'roof',6.5,3,1.5);add1('sculptures',-16.5,7.2,1.1,'flat',7.5,1.4,.9);add1('about',-6.2,17.6,.15,'flat',3.6,1.2,.55);add1('teaching',15.6,5.6,-1.15,'flat',5,1.6,.75);
      rail('installations',Array.from({length:15},(_,i)=>{const a=2.35+i/14*1.25;return[cos(a)*18.6,.75,-sin(a)*18.6]}));rail('games',[[5.6,.7,11.6],[8.2,.7,13.4]]);rail('about',[[-2.6,.62,12.6],[-2.6,.62,9.4]]);rail('tools',[[4.8,.7,-11],[8.6,.7,-13.6]]);
      rails.forEach(prep);reset()},
    enter(){keys.clear()},
    key(c){if(c==='Space')jump()},
    down(){touchTo=null;return true},
    drag(r){if(moved||ptr.touch){const c=project(p),d=[r.x-c[0],r.y-c[1]+40];if(hypot(...d)>24)touchTo=d}},
    up(){touchTo=null},tap(r,q){if(q)return false;jump();return true},
    step(dt){if(ptr.down&&!touchTo&&performance.now()-st>170)this.drag({x:ptr.x,y:ptr.y});for(let i=0;i<4;i++)phys(dt/4);
      const l=trail[trail.length-1],q=add(p,up,.05);if(!l||len(sub(l.p,q))>.25){trail.push({p:q,g:!!gr});if(trail.length>130)trail.shift()}
      for(const s of sparks){s.v[1]-=9*dt;s.p=add(s.p,s.v,dt);s.l-=dt}sparks=sparks.filter(s=>s.l>0);
      const sp=hypot(v[0],v[2]);if(sp>.8){const y=atan2(-v[0],-v[2]);let d=y-cyaw;d=atan2(sin(d),cos(d));cyaw+=d*min(1,dt*(air?1.4:2.6))}
      const b=[sin(cyaw),0,cos(cyaw)];let e=add(add(p,b,5.4),[0,2.7,0]);e[1]=max(e[1],h(e[0],e[2])+.8);const t=add(add(p,b,-2.2),[0,.55,0]);if(!look3||len(sub(look3.p,e))>9)look3={p:e,t};const k=1-exp(-dt*9);look3={p:lerp3(look3.p,e,k),t:lerp3(look3.t,t,1-exp(-dt*14)),u:[0,1,0]};this.eye=look3;this.shadowAt=add(p,b,-5);
      let nb=null,nd=3.1;if(gr&&gr.r.o)nb=gr.r.o.p;else for(const o of obs){const[x,z]=loc(o,p[0],p[2]),d=hypot(max(0,abs(x)-o.w/2),max(0,abs(z)-o.d/2));if(d<nd){nd=d;nb=o.p}}near(nb,nb&&nb.title+(ptr.touch?'':' (E)'))},
    draw(){put(mesh,xf([0,0,0]),C.white);const P=cope.pts;for(let i=1;i<P.length;i++)put(S.cyl,seg(P[i-1],P[i],.09),C.red,.4);
      for(const o of obs){if(o.thing){put(o.mesh,xf([o.x,.2,o.z],o.q),o.col);putThing(o.p.id,[o.x,.4,o.z],o.q,2.7);continue}
        put(o.mesh,xf([o.x,0,o.z],o.q),o.col);const c=inkOn(o.col),H=o.kind==='flat'?o.H:o.H*.8,w=o.kind==='flat'?o.w*.92:o.w*.5,cx=o.kind==='ramp'?o.w*.2:0;
        if(o.kind==='quarter'){const y=.62;for(const e of[0])print(o.p.word,(()=>{const u=-.15,s=.02,[a,b]=wld(o,u,0),yy=o.top(u)+.03;return[a,yy,b]})(),qmul(o.q,qmul(qaxis(0,1,0,-PI/2),qaxis(1,0,0,-PI/2+atan2(o.top(.1)-o.top(-.4),.5)))),o.d*.9,1.1,c);continue}
        for(const f of['front','back']){const e=f==='front'?1:-1;printOn(o.p.word,[o.x,0,o.z],o.q,f,[cx,H*.5,e*(o.d/2+.012)],w,H*.86,c)}}
      for(const r of rails)if(r.bar||r.pipe){for(let i=1;i<r.pts.length;i++)put(S.cyl,seg(r.pts[i-1],r.pts[i],.06),r.bar?C.yellow:C.black,.5);if(r.bar)for(let i=0;i<r.pts.length;i+=max(1,(r.pts.length-1)>>2)){const a=r.pts[i];put(S.cyl,seg([a[0],h(a[0],a[2]),a[2]],a,.045),C.black)}}
      for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i];if(len(sub(a.p,b.p))<1.2)put(S.cyl,seg(a.p,b.p,.008+.03*i/trail.length),b.g?C.yellow:C.pink)}for(const s of sparks)put(S.ball,xf(s.p,Q0,.13*s.l/.45),pick([C.yellow,C.white,C.orange]),.4);
      const side0=cross(up,fwd),ca=cos(flip),sa=sin(flip),side=add(mul(side0,ca),up,sa),u2=add(mul(up,ca),side0,-sa),o0=add(p,up,.2),M=(s,o)=>basis(mul(side,s[0]),mul(u2,s[1]),mul(fwd,s[2]),add(add(add(o0,u2,o[1]),fwd,o[2]),side,o[0]));
      put(S.cube,M([.44,.05,1.1],[0,0,0]),C.black);for(const s of[1,-1]){const k=norm(add(fwd,u2,s*.6)),c=add(add(o0,u2,.075),fwd,s*.67);put(S.cube,basis(mul(side,.44),mul(cross(k,side),.05),mul(k,.34),c),C.red);for(const t of[1,-1])put(S.ball,M([.15,.15,.15],[t*.17,-.12,s*.38]),C.white)}},
    pick(r){let b=null;for(const o of obs){const H=o.thing?2.9:o.H,t=hitBox(r,[o.x,H/2,o.z],o.q,[o.w/2,H/2,o.d/2]);if(t&&(!b||t.t<b.t))b={t:t.t,p:o.p}}return b&&b.p}}
})());
