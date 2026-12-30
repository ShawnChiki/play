/* 6 KNOBS: each giant knob is a quality that runs through the work. Turn them and the projects that fit swell up. */
OPT.push((()=>{
  const names=['Built','Physical','Virtual','Sound','Climbable','AI','Glitch','Together'],cs=['yellow','blue','white','orange','green','black','sky','red'];let kn=[],mesh,held=null,la=0,B=[],mx=0;
  const A0=-2.3,A1=2.3,ang=v=>mix(A0,A1,v);
  function lay(){const two=innerWidth/innerHeight<.9;kn.forEach((k,i)=>{k.p=two?[(i%4-1.5)*3.1,.5,2.2+(i>>2)*4.3]:[(i-3.5)*2.72+.35,.5,4.4];k.r=two?1:.86});cam.pitch=two?.72:.42;cam.need=two?14:25;cam.tgt=two?[0,2.6,1.9]:[0,2.7,1];cam.dist=two?24:25}
  const hitK=r=>{const q=onPlane(r,[0,.75,0],[0,1,0]);return q&&kn.find(k=>hypot(q[0]-k.p[0],q[2]-k.p[2])<1.35)};
  const angAt=(k,x,y)=>{const c=project(k.p);return atan2(y-c[1],x-c[0])};
  return{id:'knobs',n:'6',name:'Knobs',bg:'#ff2f87',font:'N2',hint:'Every knob is a quality in the work. Turn some up and see what fits. Click a project to open it.',touchHint:'Turn up a quality and see what fits. Tap a project to open it.',cam:{pitch:.42,dist:23,need:24,tgt:[0,2.7,1]},shadow:16,tint:[.56,.36,.62],orbit:false,
    tools:[{label:'Surprise me',do(){kn.forEach(k=>k.v=0);const a=kn.slice().sort(()=>rnd()-.5);a[0].v=1;a[1].v=rnd(.6,1);if(rnd()<.5)a[2].v=rnd(.4,.9)}},{label:'All to zero',do(){kn.forEach(k=>k.v=0)}}],
    init(){mesh=lathe([[0,-.5],[1.25,-.5],[1.25,-.32],[1.04,-.22],[.96,.4],[.88,.48],[0,.48]],40);kn=names.map((n,i)=>({n,c:C[cs[i]],v:[.75,0,0,0,.9,0,0,0][i],s:0}));
      B=ITEMS.map((t,i)=>{const w=t.title.split(' ');let a='',b='';if(t.title.length>15){const h=t.title.length/2;for(const x of w)(a.length+x.length/2<h&&!b?a+=(a?' ':'')+x:b+=(b?' ':'')+x)}const l=b?a+'|'+b:t.title;return{t,l,m:word(l,40),x:rnd(-7,7),y:rnd(2,8),s:0,g:0,c:colorOn(t,C.pink)}})},
    enter(){lay()},
    down(r){held=hitK(r);if(held)la=angAt(held,r.x,r.y);return !!held},drag(r){if(!held)return;const a=angAt(held,r.x,r.y);let d=a-la;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;la=a;held.v=clamp(held.v+d/(A1-A0))},up(){held=null},
    tap(r){const k=hitK(r);if(!k)return false;k.v=k.v>.5?0:1;return true},
    wheel(d,r){const k=hitK(r);if(k)k.v=clamp(k.v-d*.0012)},
    step(dt){if(this.iw!==innerWidth){this.iw=innerWidth;lay()}for(const k of kn)k.s=mix(k.s,k.v,1-exp(-dt*16));const W=kn.reduce((a,k)=>a+k.s,0);
      /* how well each project fits: the share of what you turned up that it has */
      const two=innerWidth/innerHeight<.9,cx=0,cy=two?6.9:5.7;let area=0;for(const b of B){let g=0;b.t.q.forEach((q,i)=>g+=q*kn[i].s);const f=W>.02?g/W:0;b.f=f*min(1,W*2);b.g=pow(b.f,1.7);area+=b.g*b.g*b.m.a}
      const top=two?1.2:1.3,fit=min(top,sqrt((two?46:92)/max(area,1)*.42));for(const b of B){const s=b.g<.14?0:b.g*fit;b.s=mix(b.s,s,1-exp(-dt*7));b.h=b.s;b.w=b.s*b.m.a*1.04;b.x+=(cx-b.x)*dt*(b.s>.05?.8:.3);b.y+=(cy-b.y)*dt*(b.s>.05?1.3:.4)}
      for(let n=0;n<9;n++)for(let i=0;i<B.length;i++){const a=B[i];if(a.s<.05)continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(b.s<.05)continue;const dx=a.x-b.x,dy=a.y-b.y,ox=(a.w+b.w)/2+.12-abs(dx),oy=(a.h+b.h)/2+.12-abs(dy);if(ox>0&&oy>0){if(ox<oy*1.6){/* the smaller one gives way */const k=b.w*b.h/(a.w*a.h+b.w*b.h),m=(dx<0?-1:1)*ox*.9;a.x+=m*k;b.x-=m*(1-k)}else{const k=b.w*b.h/(a.w*a.h+b.w*b.h),m=(dy<0?-1:1)*oy*.9;a.y+=m*k;b.y-=m*(1-k)}}}}
      const LX=two?6:11.6;for(const b of B){b.x=clamp(b.x,-LX+b.w/2,LX-b.w/2);b.y=max(b.y,1.4+b.h/2)}mx=W},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);for(const b of B){if(b.s<.04)continue;const p=[b.x,b.y,-1.8+b.g*.3];b.at=p;put(S.cube,xf(p,Q0,[b.w,b.h,.35]),b.c);const o=b.m,k=b.h*.92,i=inkOn(b.c);decals.push(...xf(add(p,[0,0,.19]),Q0,[k*o.a,k,1]),...i,1,o.u0,o.v0,o.u1,o.v1)}
      for(const k of kn){const o=qaxis(0,1,0,-ang(k.s)),y=held===k?.08:0,s=k.r;put(mesh,xf(add(k.p,[0,y,0]),o,s),k.c,.35);const w=add(k.p,[0,.6*s+y,0]),d=inkOn(k.c)===C.black?C.black:C.white;put(box(.3,.28,1.6,.05),xf(add(w,qrot(o,[0,0,-.08*s])),o,s),d);put(S.cube,xf(add(w,qrot(o,[0,.15*s,-.6*s])),o,[.14,.05,.42]),C.red);
        for(let i=0;i<=10;i++){const a=ang(i/10),on=k.s>i/10-.04&&k.s>.02;put(S.ball,xf([k.p[0]+sin(a)*1.42*s,.09,k.p[2]-cos(a)*1.42*s],Q0,on?.2:.13),on?C.yellow:C.black,on?.5:0)}
        print(k.n,[k.p[0],.02,k.p[2]+1.68*s],FACES.top,2.5*s,.66*s,C.black)}},
    pick(r){if(hitK(r))return null;let b=null;for(const o of B)if(o.s>.12&&o.at){const t=hitBox(r,o.at,Q0,[o.w/2,o.h/2,.2]);if(t&&(!b||t.t<b.t))b={t:t.t,p:o.t}}return b&&b.p}}
})());
