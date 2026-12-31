/* PENS: markers and pencils you can pick up and throw. Each one is just its two ends, held a fixed distance apart; everything else follows. */
function penBox(){const HOME=[],L=[];let held=null,room,boxes=[];
  const bodyOf=memo.pencil||(memo.pencil=(()=>{const h=Array.from({length:6},(_,i)=>[cos(i/6*TAU)*.5,sin(i/6*TAU)*.5]);return extrude(h,1,.001)})());
  const reset=p=>{const[x,z,a]=p.home,h=p.l/2;p.a=[x-cos(a)*h,p.r,z+sin(a)*h];p.b=[x+cos(a)*h,p.r,z-sin(a)*h];p.pa=p.a.slice();p.pb=p.b.slice();p.rest=1;p.lost=0};
  /* keep two sticks from passing through each other: the nearest points on each, pushed apart */
  const near2=(p,q)=>{const u=sub(p.b,p.a),v=sub(q.b,q.a),w=sub(p.a,q.a),A=dot(u,u),B=dot(u,v),D=dot(v,v),E=dot(u,w),F=dot(v,w),k=A*D-B*B;let s=k>1e-6?clamp((B*F-D*E)/k):.5,t=clamp((B*s+F)/D);s=clamp((B*t-E)/A);return[s,t]};
  function pushOut(p,k){/* k: 0 one end, 1 the other, .5 the middle */const v=lerp3(p.a,p.b,k);let d=null;if(v[1]<p.r&&inDesk(v))d=[0,p.r-v[1],0];if(v[1]<room.fy+p.r)d=[0,room.fy+p.r-v[1],0];
    if(v[1]<1.2&&v[1]>-.4)for(const b of boxes){const c=cos(b.a),s=sin(b.a),x=v[0]-b.x,z=v[2]-b.z,lx=x*c-z*s,lz=x*s+z*c,ox=b.w/2+p.r-abs(lx),oz=b.d/2+p.r-abs(lz);if(ox>0&&oz>0){const m=ox<oz?[sign(lx)*ox,0]:[0,sign(lz)*oz];d=add(d||[0,0,0],[m[0]*c+m[1]*s,0,-m[0]*s+m[1]*c])}}
    for(const[i,lo,hi]of[[0,room.x0+.3,room.x1-.3],[2,room.z0+.3,room.z1-.3]]){if(v[i]<lo){d=d||[0,0,0];d[i]+=lo-v[i]}if(v[i]>hi){d=d||[0,0,0];d[i]+=hi-v[i]}}
    if(!d)return false;const wa=1-k,wb=k,n=wa*wa+wb*wb;p.a=add(p.a,d,wa/n);p.b=add(p.b,d,wb/n);return d[1]>0}
  const inDesk=v=>v[0]>room.dx0&&v[0]<room.dx1&&v[2]<room.dz1&&v[1]>-.6;
  return{L,get held(){return held},
    set(list,r,b){room=r;boxes=b;L.length=0;held=null;for(const[x,z,a,c,kind]of list){const p={home:[x,z,a],c:C[c]||hex(c),kind,l:kind?1.75:1.5,r:kind?.055:.085};reset(p);L.push(p)}},
    /* the pen a ray touches first */
    hit(r,fat=.16){let best=null;for(const p of L){const u=sub(p.b,p.a),w=sub(r.o,p.a),B=dot(u,r.d),A=dot(u,u),D=dot(u,w),E=dot(r.d,w),k=A-B*B;let s=k>1e-6?clamp((D-B*E)/k):.5;const q=add(p.a,u,s),t=dot(sub(q,r.o),r.d);if(t<0)continue;const d=len(sub(add(r.o,r.d,t),q));if(d<p.r+fat*(1+t*.03)&&(!best||t<best.t))best={t,p,s}}return best},
    grab(h){held=h;h.p.rest=0;h.y0=lerp3(h.p.a,h.p.b,h.s)[1];h.at=lerp3(h.p.a,h.p.b,h.s)},
    /* the hand moves on a wall facing you, a little above the desk */
    move(r,eye){if(!held)return;const f=norm([held.at[0]-eye[0],0,held.at[2]-eye[2]]),n=norm(add(mul(f,-1),[0,.55,0])),q=onPlane(r,add(held.at,[0,0,0]),n);if(q&&len(sub(q,eye))<26){held.to=[clamp(q[0],room.x0+1,room.x1-1),max(.35,q[1]),clamp(q[2],room.z0+1,room.z1-1)]}},
    drop(){if(held)held=null},flick(h){const p=h.p;p.rest=0;const k=.14;p.pa=add(p.a,[rnd(-.03,.03),-k*1.25,rnd(-.03,.03)]);p.pb=add(p.b,[rnd(-.03,.03),-k*.7,rnd(-.03,.03)])},
    step(dt){const n=2,h=min(dt,.03)/n;for(let it=0;it<n;it++){for(const p of L){if(p.rest>=1&&!(held&&held.p===p))continue;const hold=held&&held.p===p;let lo=9;for(const[k,o]of[['a','pa'],['b','pb']]){let v=sub(p[k],p[o]);const s=len(v);if(s>.5)v=mul(v,.5/s);p[o]=p[k];p[k]=add(add(p[k],v,hold?.9:.995),[0,-30*h*h,0]);lo=min(lo,s)}
        if(hold&&held.to){const at=lerp3(p.a,p.b,held.s),d=mul(sub(held.to,at),.35),wa=1-held.s,wb=held.s,q=wa*wa+wb*wb;p.a=add(p.a,d,wa/q);p.b=add(p.b,d,wb/q);held.at=held.to}
        for(let j=0;j<3;j++){const v=sub(p.b,p.a),l=len(v)||1e-6,e=(l-p.l)/l/2;p.a=add(p.a,v,e);p.b=add(p.b,v,-e);p.on=0;for(const k of[0,1,.5,.25,.75])if(pushOut(p,k))p.on=1}
        if(p.on&&!hold){/* rubbing: slides a little along itself, rolls easily sideways */const ax=norm(sub(p.b,p.a));for(const[k,o]of[['a','pa'],['b','pb']]){const v=sub(p[k],p[o]),g=dot([v[0],0,v[2]],ax),al=mul(ax,g),si=sub([v[0],0,v[2]],al);p[o]=sub(p[k],add(add(mul(al,.9),mul(si,.978)),[0,v[1]*.55,0]))}}
        const m=max(len(sub(p.a,p.pa)),len(sub(p.b,p.pb)));p.rest=m<.0009&&p.on?p.rest+.02:0;
        /* off the desk: it comes back by itself */if(p.a[1]<-1&&!hold){p.lost+=h;if(p.lost>2.2){reset(p);p.a[1]+=5;p.b[1]+=5.6;p.pa=p.a.slice();p.pb=p.b.slice();p.rest=0}}else p.lost=0}
      for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j];if(p.rest>=1&&q.rest>=1)continue;if(len(sub(lerp3(p.a,p.b,.5),lerp3(q.a,q.b,.5)))>2)continue;const[s,t]=near2(p,q),a=lerp3(p.a,p.b,s),b=lerp3(q.a,q.b,t);let d=sub(a,b),l=len(d);const g=p.r+q.r-l;if(g<=0)continue;if(l<1e-4){d=[0,1,0];l=1}d=mul(d,g*.5/l);p.a=add(p.a,d,1-s);p.b=add(p.b,d,s);q.a=add(q.a,d,-(1-t));q.b=add(q.b,d,-t);p.rest=min(p.rest,.5);q.rest=min(q.rest,.5)}}},
    draw(){for(const p of L){const u=norm(sub(p.b,p.a)),r=p.r,at=k=>add(p.a,u,k*p.l),cy=(a,b,R,c,g=.35)=>put(S.cyl,seg(at(a),at(b),R),c,g);if(p.kind){const q=qto([0,0,1],u);put(bodyOf,xf(at(.42),q,[r*2.1,r*2.1,p.l*.8]),p.c,.3);cy(0,.025,r*.96,C.white);const k=qto([0,1,0],u);put(S.cone,xf(at(.9),k,[r*2,p.l*.17,r*2]),hex('#e3b57a'));put(S.cone,xf(at(.965),k,[r*.8,p.l*.07,r*.8]),p.c)}
      else{cy(0,.02,r*.9,p.c);cy(.02,.6,r*.94,C.white);cy(.1,.5,r*.955,p.c,.3);cy(.6,.98,r*1.05,p.c,.5);cy(.98,1,r*.8,p.c);const s=norm(cross(u,[0,1,.01]));cap(add(at(.66),cross(s,u),r*1.15),add(at(.97),cross(s,u),r*1.15),.018,p.c,.4)}}}}}
