/* 3 BOWL: a skate bowl and a fingerboard. Pull back and let go to flick it; it draws its own line. */
OPT.push((()=>{
  let mesh,p,v,fwd=[1,0,0],up=[0,1,0],trail=[],aim=null,cope=[],pads=[],air=false,spin=0,lit=null,cy=0;
  const blobs=[[-3.3,.4,3.1],[2.6,-1.1,3],[1.3,3.4,2.1]];
  const sd=(x,z)=>{let s=0;for(const[a,b,r]of blobs)s+=exp(-1.5*(hypot(x-a,z-b)-r));return -Math.log(s)/1.5};
  const h=(x,z)=>{const s=-sd(x,z),D=2.2+.5*smooth(1,-3,x);let y=0;if(s>0){const k=clamp((s+.05)/1.9);y=-D*pow(1-(1-k)*(1-k),.62)}const r=hypot(x*.8,z*1.1);y+=2.2*smooth(7.8,11.4,r);y+=.95*exp(-((x-7.2)**2+(z-3.2)**2)/1.1)+.85*exp(-((x+7.4)**2+(z+3.4)**2)/1.3);return y};
  const nrm=(x,z,e=.07)=>norm([h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)]);
  const spots=[[-3.4,.3],[2.8,-1.2],[1.2,3.5],[-7,2.4],[-4.4,-4.6],[0,-5.6],[5,-5],[7.4,-.8],[4.9,4.9],[-3.2,5.4]];
  return{id:'bowl',name:'Bowl',bg:'#00b050',font:'N5',hint:'Pull back anywhere and let go to flick the board. Click a word to open it.',touchHint:'Pull back and let go to flick the board. Tap a word to open it.',cam:{pitch:.95,dist:22,need:19,yaw:0,tgt:[0,-.6,.2]},shadow:13,orbit:false,cursor:'crosshair',
    bands:0,tint:[.42,.42,.62],fog:[34,60],
    init(){/* find the lip in every direction, then build the ground in rings around it so the edge is crisp */
      const o=[-.2,.6],lip=[];for(let a=0;a<360;a++){const t=a/360*TAU;let lo=0,hi=9;for(let k=0;k<22;k++){const m=(lo+hi)/2;sd(o[0]+cos(t)*m,o[1]+sin(t)*m)<0?lo=m:hi=m}lip.push(lo);cope.push([o[0]+cos(t)*lo,.03,o[1]+sin(t)*lo])}
      const at=u=>{const a=(((u%1)+1)%1)*360,k=a|0;return mix(lip[k%360],lip[(k+1)%360],a-k)};
      mesh=param((u,w)=>{const L=at(u),t=u*TAU,s=(w-.5)*2,r=w<.5?L*(1-s*s):L+9*s+40*pow(max(0,s),7),x=o[0]+cos(t)*r,z=o[1]+sin(t)*r;return[x,h(x,z),z]},240,96,(u,w)=>w<=.5?[1,1,1]:C.green);
      pads=PROJ.map((q,i)=>{const[x,z]=spots[i],n=nrm(x,z,.4),w=max(1.7,q.word.length*.34);return{q,p:add([x,h(x,z),z],n,.06),n,o:qmul(qto([0,1,0],n),FACES.top),w,g:0}});this.reset()},
    reset(){p=[-5.6,.4,-1.6];v=[7.4,0,2.2];trail=[]},tools:[{label:'Bring the board back',do(){OPT.find(o=>o.id==='bowl').reset()}}],
    down(r){aim={a:onPlane(r,p,[0,1,0])};aim.b=aim.a;return !!aim.a},drag(r){const q=onPlane(r,p,[0,1,0]);if(aim&&q)aim.b=q},up(){if(aim&&moved){const d=sub(aim.a,aim.b);d[1]=0;const l=len(d),s=min(l*4.2,17);if(l>.2){v=add(mul(norm(d),s),[0,air?0:1.2*min(1,l/4),0]);p[1]+=.02}}aim=null},
    step(dt){for(let i=0;i<4;i++){const e=dt/4;v[1]-=13*e;const far=hypot(p[0]*.85,p[2]*1.1);if(far>8.6){v[0]-=p[0]/far*(far-8.6)*22*e;v[2]-=p[2]/far*(far-8.6)*22*e}p=add(p,v,e);const y=h(p[0],p[2]);air=p[1]>y+.09;if(p[1]<=y+.02){const n=nrm(p[0],p[2]);p[1]=y;const k=dot(v,n);if(k<0)v=add(v,n,-k);v=mul(v,1-.17*e);const s=len(v);if(s>.05)fwd=norm(add(fwd,mul(v,1/s),e*14));up=norm(add(up,n,e*22))}else{up=norm(add(up,[0,1,0],e*2.5))}}
      if(hypot(p[0],p[2])>16||p[1]<-6||!isFinite(p[0]))this.reset();fwd=norm(sub(fwd,mul(up,dot(fwd,up))));
      const l=trail[trail.length-1];if(!l||len(sub(l,p))>.16){trail.push(add(p,up,.05));if(trail.length>260)trail.shift()}
      lit=null;for(const a of pads){const on=hypot(p[0]-a.p[0],p[2]-a.p[2])<a.w*.6;a.g=mix(a.g,on?1:0,min(1,dt*(on?18:3)))}
      cam.tgt=[mix(cam.tgt[0],clamp(p[0]*.12,-1,1),dt*2),-.6,.2]},
    draw(){put(mesh,xf([0,0,0]),C.white);for(let i=0;i<cope.length;i+=2)put(S.cyl,seg(cope[i],cope[(i+2)%cope.length],.13),C.red,.4);
      for(let i=1;i<trail.length;i++){const w=.02+.05*i/trail.length;put(S.cyl,seg(trail[i-1],trail[i],w),i%18<9?C.yellow:C.pink)}
      for(const a of pads){const b=add(a.p,a.n,.02+a.g*.45);put(box(a.w,.82,.16,.05),xf(b,a.o),a.q.c,a.g*.4);print(a.q.word,add(b,a.n,.09),a.o,a.w*.9,.6,a.q.ink)}
      const side=cross(up,fwd),M=(s,o)=>{const c=add(add(add(p,up,o[1]),fwd,o[2]),side,o[0]);return basis(mul(side,s[0]),mul(up,s[1]),mul(fwd,s[2]),c)};
      put(S.cube,M([.42,.05,1.05],[0,.2,0]),C.black);for(const s of[1,-1]){const k=norm(add(fwd,up,s*.6));const c=add(add(p,up,.27),fwd,s*.64);put(S.cube,basis(mul(side,.42),mul(cross(k,side),.05),mul(k,.32),c),C.red);for(const t of[1,-1])put(S.cyl,mmul(M([1,1,1],[t*.17,.07,s*.36]),xf([0,0,0],qaxis(0,0,1,PI/2),[.15,.1,.15])),C.white)}
      if(aim&&moved){const d=sub(aim.a,aim.b);d[1]=0;const l=min(len(d),4),f=norm(d);for(let i=1;i<=6;i++)put(S.ball,xf(add(add(p,f,i*l*.32),[0,.35,0]),Q0,.26-.025*i),C.yellow)}},
    pick(r){for(const a of pads)if(hitBox(r,a.p,a.o,[a.w/2,.41,.3]))return a.q;return null}}
})());
