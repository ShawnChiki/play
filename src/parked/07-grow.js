/* 7 GROW: a small set of parts that click together. Click a part and another one grows from that side. */
OPT.push((()=>{
  let grid=new Map,clear=new Set,parts=[],left=[],ghost=null,queue=0,tick=0;const key=p=>p.join(),kinds=['cube','arch','stair','wedge','drum','quarter','cross','cube'],cols=['red','blue','white','black','yellow','pink','green','sky'];
  const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1],[0,1,0]];
  const X1=[1,0,0],Z1=[0,0,1],ok=g=>g[1]>=0&&g[1]<9&&hypot(g[0],g[2])<5.6&&!grid.has(key(g))&&!clear.has(key(g));
  function place(g,proj){if(!ok(g))return;const c=proj?(proj.c===C.orange?C.black:proj.c):C[pick(cols)],b={g,m:proj?'wide':pick(kinds),q:proj?Q0:qaxis(0,1,0,floor(rnd(4))*PI/2),c,proj,s:0,v:0,at:proj?add(g,[.5,0,0]):g};grid.set(key(g),b);
    if(proj){const h=add(g,X1);grid.set(key(h),b);clear.add(key(add(g,Z1))).add(key(add(h,Z1)))}parts.push(b)}
  /* a project may sit wherever it touches a neighbour and its word can be read */
  function auto(){if(left.length&&parts.length%4===3)for(let k=0;k<90;k++){const g=add(pick(parts).g,pick([Z1,X1,[0,1,0],[0,1,1],[-2,0,0]])),h=add(g,X1);if(ok(g)&&ok(h)&&!grid.has(key(add(g,Z1)))&&!grid.has(key(add(h,Z1)))&&!grid.has(key(add(g,[0,0,2])))){place(g,left.shift());return}}
    for(let k=0;k<40;k++){const g=add(pick(parts.slice(-26)).g,pick(dirs));if(ok(g)){place(g);return}}}
  function begin(){grid=new Map;clear=new Set;parts=[];left=PROJ.slice().sort(()=>rnd()-.5);place([0,0,0]);queue=58;ghost=null}
  const hit=r=>{let b=null;for(const p of parts){const t=hitBox(r,W(p.at),Q0,[p.proj?1:.5,.5,.5]);if(t&&(!b||t.t<b.t))b={...t,p}}return b};
  const W=g=>[g[0]*1.02,g[1]*1.02+.5,g[2]*1.02];
  return{id:'grow',n:'7',name:'Grow',bg:'#ff7a00',font:'NC',hint:'Click any part to grow another from that side. Click a word to open it.',touchHint:'Tap any part to grow another from that side. Tap a word to open it.',cam:{pitch:.42,dist:15,need:10.5,yaw:-.45,tgt:[0,2.5,0]},shadow:11,cursor:'crosshair',tint:[.50,.40,.58],
    tools:[{label:'Grow 20 more',do(){queue+=20}},{label:'Start over',do:begin}],init(){begin()},
    step(dt){if(!calm&&!ptr.down&&!ghost)cam.yaw=.5*sin(time*.18-.9);tick+=dt;while(queue>0&&tick>.045){tick-=.045;queue--;auto()}if(!queue)tick=0;for(const b of parts){b.v+=((1-b.s)*190-b.v*15)*dt;b.s+=b.v*dt}
      const h=max(...parts.map(p=>p.g[1]));cam.tgt[1]=mix(cam.tgt[1],1+h*.42,dt*1.5);cam.dist=mix(cam.dist,14+h*.6,dt)},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);for(const b of parts){const p=W(b.at),s=max(.01,b.s);put(b.proj?box(2.02,1,1,.05):S[b.m],xf(p,b.q,s),b.c);if(b.proj&&s>.5){const i=inkOn(b.c);printOn(b.proj.word,p,Q0,'front',[0,0,.508*s],1.86,.7,i);printOn(b.proj.word,p,Q0,'back',[0,0,-.508*s],1.86,.7,i)}}
      if(ghost){const p=W(ghost),e=.5;for(const[a,b]of[[[-e,-e,-e],[e,-e,-e]],[[-e,e,-e],[e,e,-e]],[[-e,-e,e],[e,-e,e]],[[-e,e,e],[e,e,e]],[[-e,-e,-e],[-e,e,-e]],[[e,-e,-e],[e,e,-e]],[[-e,-e,e],[-e,e,e]],[[e,-e,e],[e,e,e]],[[-e,-e,-e],[-e,-e,e]],[[e,-e,-e],[e,-e,e]],[[-e,e,-e],[-e,e,e]],[[e,e,-e],[e,e,e]]])put(S.cyl,seg(add(p,a),add(p,b),.025),C.black)}},
    move(r){const h=hit(r);ghost=null;if(h&&!h.p.proj){const g=h.p.g.map((v,i)=>v+round(h.n[i]));if(ok(g))ghost=g}},
    pick(r){const h=hit(r);return h&&h.p.proj},
    tap(r,p){if(p)return false;const h=hit(r);if(h){const g=h.p.g.map((v,i)=>v+round(h.n[i]));place(g);ghost=null}return true}}
})());
