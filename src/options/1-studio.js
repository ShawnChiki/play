/* STUDIO: a desk with models on it, shelves, frames, a television and a window. Scroll travels round the room and out into the playground. */
OPT.push((()=>{
  let still,tv,kn,rank=[],toys,frames,G;const W=-6.2,TY=1.05,TP=[-10.3,2.3,4],tq=yawOf(TY),tl=(x,y,z)=>add(TP,qrot(tq,[x,y,z])),names=['Built','Physical','Virtual','Sound','Climbable','AI','Glitch','Together'],cs=['yellow','blue','white','orange','green','black','sky','red'];
  const PAPER=[1.9,3.02,-.75],PQ=qmul(qaxis(0,1,0,.22),FACES.top);
  const stops=[{name:'The room',p:[-1.6,7,18],t:[-2.2,4.7,-3],w:28.5,f:.8},{name:'TV',p:tl(1.2,3,8),t:tl(0,.55,0),w:8.8},{name:'Desk',p:[-3.1,6.6,5.2],t:[-3,3.7,-2.6],w:12.6},{name:'Shelves',p:[-5.6,8.2,3],t:[-6.6,8.2,-5.6],w:8.6},{name:'Frames',p:[1,7.9,2.4],t:[.9,7.7,-6],w:7},{name:'Window',p:[6.7,6.2,1.6],t:[7.3,5.4,-14],w:0},{name:'Playground',p:[8,5.2,-17],t:[8.2,4.6,-40],w:22,pw:14}];
  /* the first inside things are kept apart, so they can step aside when you go into something outdoors */
  let ins;function build(){const wall=C.yellow,L=[fl(27,.3,22,0,-.16,4,C.blue),fl(17.6,13,.4,-4.4,6.3,W,wall),fl(2.6,13,.4,11.7,6.3,W,wall),fl(6.1,3.9,.4,7.4,1.75,W,wall),fl(6.1,3.6,.4,7.4,11,W,wall),fl(.4,13,18,-13.2,6.3,3,C.pink)];
    /* checked floor by the desk, stripes low on the wall */
    for(let i=0;i<12;i++)for(let j=0;j<7;j++)if((i+j)%2)L.push(fl(1.5,.02,1.5,-9.5+i*1.5,.005,-3.5+j*1.5,i<9?C.white:C.black));
    for(let i=0;i<22;i++)L.push(fl(.42,1.7,.05,-12.6+i*.8,.9,W+.24,i%2?C.black:C.white));
    /* a window that never met a set square */
    const w=[[4.3,3.75],[10.6,3.5],[10.2,9.2],[4.7,9.6]];w.forEach((a,i)=>{const b=w[(i+1)%4];L.push(rod([...a,W+.2],[...b,W+.2],.24,C.red),orb([...a,W+.2],.42,C.white))});L.push(rod([7.4,3.6,W+.2],[7.6,9.4,W+.2],.1,C.red),rod([4.5,6.4,W+.2],[10.4,6.7,W+.2],.1,C.red),bx(6.9,.3,1.5,7.45,3.42,W+.7,C.white,qaxis(0,0,1,-.03)));
    /* desk: four legs that all disagree */
    L.push(bx(12.6,.36,5,-2.4,2.82,-2.6,C.white,Q0,0,.1));[[-8,-4.4,'red'],[-8,-.8,'sky'],[3.2,-4.4,'green'],[3.2,-.8,'orange']].forEach(([x,z,c],i)=>{const q=[x+(i%2?.5:-.35),0,z+(i>1?.3:-.2)];i===1?[.35,1,1.65,2.3].forEach((y,k)=>L.push(orb([x+(q[0]-x)*(1-y/2.6),y,z],.42-k*.03,k%2?C.black:C.white,.3))):L.push(rod([x,2.7,z],q,.2+i*.05,C[cs[i+3]]||C[c]));});
    L.push(...mug(3.1,3,-4.1,.95),...lamp(-8.1,3,-4,1.05,C.green),bx(2.5,.34,1.9,3,3.17,-1.9+.0,C.orange,qaxis(0,1,0,-.12)),bx(2.2,.08,1.6,3,3.33,-1.9,C.sand,qaxis(0,1,0,-.12),0,.03));
    for(let i=0;i<5;i++)L.push([S.ball,xf([2.3+i*.36,3.32,-2.1+((i*7)%4)*.16],Q0,[.6,.3+((i*3)%3)*.12,.5]),C.sand,0]);
    /* shelves, slightly drunk */
    L.push(bx(8.6,.24,1.7,-7.2,6.35,W+1,C.red,qaxis(0,0,1,.022)),bx(7.4,.24,1.6,-7.4,9.45,W+1,C.blue,qaxis(0,0,1,-.028)),...[-10.6,-3.9].flatMap(x=>[rod([x,6.2,W+1.5],[x,5.3,W+.2],.08,C.black)]),...[-10.4,-4.5].map(x=>rod([x,9.3,W+1.5],[x,8.4,W+.2],.08,C.black)),...books(-5,9.5,W+.9,6,1.25),bx(.9,.9,.9,-10.4,6.9,W+1,C.sky,qaxis(0,1,0,.5)),[S.arch,xf([-10.4,7.65,W+1],qaxis(0,1,0,.3),[.9,.6,.5]),C.yellow,0]);
    /* tv table */
    L.push([box(8,.3,2.4,.08),xf(add(TP,[0,-.15,0]),tq),C.white,0],...[-3.5,0,3.5].flatMap(x=>[-.9,.9].map(z=>rod(tl(x,-.2,z),tl(x*1.03,-2.3,z),.12,C.yellow))));
    ins=L.length;/* outside: hills, trees, a skyline */
    L.push([S.ball,xf([-16,-3,-60],Q0,[40,16,20]),C.lime,0],[S.ball,xf([28,-4,-64],Q0,[52,20,22]),C.lime,0]);[[-3,-20,1.1],[18,-19,1.4],[25,-42,1.9],[-10,-40,1.7]].forEach(([x,z,s])=>L.push(rod([x,0,z],[x+.3,3*s,z],.24*s,C.bark,0),orb([x+.3,3.7*s,z],1.5*s,C.green,.1),orb([x+1.3*s,3*s,z+.3],.9*s,C.green,.1)));
    [['violet',-4,14],['red',1,21],['white',5,12],['orange',9.5,26],['blue',14,17],['yellow',19,23],['white',23,14],['pink',28,19]].forEach(([c,x,h],i)=>{L.push(bx(4.6,h*1.4,4.6,x*1.3-4,h*.7,-92,C[c],Q0,0,.1));if(i%2)L.push([S.cone,xf([x*1.3-4,h*1.4+2,-92],Q0,[4.4,4.4,4.4]),C.white,0]);});
    return L}
  /* the knobs under the screen: turn some up and matching toys jump */
  const kAt=i=>tl(-3.05+i*.87,-.62,1.22),mix8=()=>{const w=kn.map(k=>+k.on),n=w.reduce((a,b)=>a+b,0);rank=n?ITEMS.map((t,i)=>[t.q.reduce((s,q,j)=>s+q*w[j],0)/n-t.q.reduce((a,b)=>a+b,0)*.02+(i*7%11)*.001,t]).filter(a=>a[0]>.35).sort((a,b)=>b[0]-a[0]).map(a=>a[1]):[];const top=new Set(rank.slice(0,12).map(t=>t.cat));for(const t of toys)t.cheer=false;if(n)toys.forEach(t=>{if(top.has(t.p))t.hv=4.6})};
  const pic=['Modular Parkour Park','SLURP, LA River fingerboard park','The Living Wall','Interactive Womp Womp','Hallucinated Climbables','Wasp Habitat'];
  const onPaper=r=>{const p=onPlane(r,PAPER,[0,1,0]);return p&&abs(p[0]-PAPER[0])<.75&&abs(p[2]-PAPER[2])<1&&p[2]>-1.8&&hypot(...sub(r.o,p))<30};
  const special=r=>{const s=G&&G.see(r),b=s?s.t:1e9;for(const f of frames){const h=hitBox(r,f.p,f.r,[f.w/2,f.h/2,.15]);if(h&&h.t<b&&f.t)return{item:f.t}}for(const k of kn)if(hitBall(r,k.p,.4))return{knob:k};const h=tv.hit(r);if(h&&h.item&&h.t<b)return{item:h.item};if(!s&&onPaper(r))return{item:cat('about'),paper:1};return null};
  const o={id:'studio',name:'Studio',bg:'#00aeff',font:'Chiki',shadow:17,far:420,tint:[.66,.58,.72],sun:norm([.42,.7,.95]),
    init(){tv=telly();this.tv=tv.T;kn=names.map((n,i)=>({n,c:C[cs[i]],on:false,a:0,p:kAt(i),title:n}));
      toys=[toy('movies',tl(-3,0,.1),TY,1),toy('games',tl(3.1,0,.1),TY,1),toy('parkour',[-6.9,3,-2.3],.12,1.35),toy('skateparks',[-3.9,3,-2.5],0,1.35),toy('tools',[-.9,3,-2.3],-.1,1.35),toy('installations',[-8.3,6.5,W+1.05],.05,1.05),toy('inflatables',[-5.6,6.5,W+1.05],-.05,1.05),toy('teaching',[-8,9.52,W+1.05],.06,1.05),toy('about',[8.9,3.55,W+.95],-.25,.95),toy('playgrounds',[1.6,0,-39],.2,4.4),toy('sculptures',[14.6,0,-42],-.2,4.4)];
      frames=[[-1.2,8.9,1.9,1.5,'black',.05],[1.2,9.3,1.7,2.1,'white',-.04],[3.1,8.4,1.5,1.5,'red',.07],[-1.35,6.7,1.6,1.9,'blue',-.06],[.8,6.5,2.1,1.5,'black',.03],[3,6.3,1.5,1.9,'green',-.05]].map(([x,y,w,h,c,a],i)=>({p:[x,y,W+.34],w,h,c:C[c],r:qaxis(0,0,1,a),t:ITEMS.find(t=>t.title===pic[i])}));
      still=build();G=o.G=rig({stops:()=>innerWidth/innerHeight<.8?stops.map(s=>s.pw?{...s,w:s.pw}:s):stops,toys,order:[0,1,2,3,4,5,6,7,8,9,10].map(i=>toys[i]),box:[[-12.5,1,-60],[34,16,24]],tap(r){const x=special(r);if(!x)return false;if(x.knob){x.knob.on=!x.knob.on;mix8()}else open(x.item);return true},pick(r){const x=special(r);return x?x.knob||(x.paper?{title:'CV'}:x.item):null}});scene(o,G)},
    step(dt,t){const h=G.hot||G.inn;h?tv.set(h.p.id,ITEMS.filter(i=>i.cat===h.p)):rank.length?tv.set('k'+kn.map(k=>+k.on),rank):tv.set('all',ITEMS.filter((_,i)=>i%5===2));tv.step(dt,t);for(const k of kn)k.a=mix(k.a,+k.on,1-exp(-dt*14))},
    draw(){tv.film(this);const e=this.eye.p;this.shadowAt=G.inn?G.inn.pos:e[2]<-7?[8,0,-39]:[-1,0,-1];this.shadow=G.inn?max(6,7*G.inn.s0*.8):e[2]<-7?26:17;put(S.ground,xf([0,-.05,0]),C.green);const out=G.inn&&G.inn.pos[2]<-20&&G.k>.42;drawAll(out?still.slice(ins):still);if(out){toys.forEach(t=>t.pos[2]<-20&&drawToy(t));return}
      for(const f of frames){const q=f.r;put(box(f.w,f.h,.16,.05),xf(f.p,q),f.c);put(S.cube,xf(add(f.p,[0,0,.07]),q,[f.w-.26,f.h-.26,.06]),f.t&&inkOn(f.t.c)===C.black?C.black:C.white);if(f.t){const s=min(f.w,f.h)*.62;putThing2(f.t.cat.id,add(f.p,qrot(q,[0,-f.h*.16,.12])),qmul(q,yawOf(.35)),[s,s,s*.3]);print(f.t.lab,add(f.p,qrot(q,[0,-f.h/2+.3,.115])),q,f.w-.4,f.t.lab.includes('|')?.3:.19,inkOn(f.t&&inkOn(f.t.c)===C.black?C.black:C.white),1,40)}}
      tv.draw(tl(-.3,0,-.1),tq,1.95,C.orange);for(const k of kn){const q=qmul(tq,qmul(qaxis(1,0,0,PI/2),qaxis(0,1,0,-2*k.a+1)));put(S.drum,xf(k.p,q,[.62,.34,.62]),k.c,.4);put(S.cube,xf(add(k.p,qrot(tq,[0,0,.2])),q,[.1,.1,.5]),inkOn(k.c));print(k.n,add(k.p,qrot(tq,[0,-.5,0])),tq,.84,.2,C.black,1,40)}
      /* the printout */
      put(S.cube,xf(add(PAPER,[.05,-.012,.04]),qmul(PQ,qaxis(0,0,1,.09)),[1.4,1.9,.02]),C.white);put(S.cube,xf(PAPER,PQ,[1.4,1.9,.02]),C.white);const at=(x,y)=>add(PAPER,qrot(PQ,[x,y,.014]));print('Shawn Chiki',at(0,.72),PQ,1.15,.26,C.black);print('CV',at(-.5,.45),PQ,.3,.2,C.red);for(let i=0;i<9;i++)put(S.cube,xf(at(((i*37)%5)*-.02-.03,.24-i*.12),PQ,[1.05-((i*5)%4)*.12,.035,.004]),i%4?C.steel:C.black);
      toys.forEach(drawToy)}};
  return o})());
