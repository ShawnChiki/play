/* 5 SLIDE: you are going down an endless slide that ties itself in a knot. */
OPT.push((()=>{
  const at=t=>{const a=t*TAU*2,b=t*TAU*3;return[(17+7.5*cos(b))*cos(a),9+6.2*sin(b)+1.2*sin(a),(17+7.5*cos(b))*sin(a)]};
  const M=1200,T=[],R=1.5;let mesh,L=0,pos=0,vel=5,poles=[],hoops=[],bank=0,lx=0,ly=0,cyc=[];
  const fr=t=>{t=((t%1)+1)%1;const p=at(t),q=at(t+.0008),d=norm(sub(q,p)),s=norm(cross(d,[0,1,0])),u=cross(s,d);return{p,d,s,u}};
  /* steady speed: turn a distance along the slide into the curve's own t */
  const tOf=s=>{s=((s%L)+L)%L;let a=0,b=M;while(b-a>1){const m=(a+b)>>1;T[m]<=s?a=m:b=m}return(a+(s-T[a])/(T[b]-T[a]))/M};
  return{id:'slide',n:'5',name:'Slide',bg:'#00aeff',font:'N9',hint:'Hold to go faster, scroll to go back. Click a sign to open it.',touchHint:'Hold to go faster. Tap a sign to open it.',orbit:false,cam:{fov:1.25},fog:[26,90],shadow:16,cursor:'pointer',tint:[.60,.54,.78],
    tools:[{label:()=>abs(vel)<.01?'Go':'Stop',do(){vel=abs(vel)<.01?5:0;this.stop=!this.stop}}],
    init(){T[0]=0;for(let i=1;i<=M;i++)T[i]=T[i-1]+len(sub(at(i/M),at((i-1)/M)));L=T[M];cyc=[C.yellow,C.red,C.white,C.pink,C.orange,C.green];
      mesh=param((u,v)=>{const f=fr(u),a=mix(-PI*1.02,PI*.02,v),r=R;return add(add(f.p,f.s,cos(a)*r),f.u,sin(a)*r)},M,14,u=>cyc[floor(u*60)%6]);
      for(let i=0;i<46;i++){const p=at(i/46),q=p;let ok=p[1]>1;for(let k=0;k<M;k+=6){const c=at(k/M);if(c[1]<p[1]-2&&hypot(c[0]-p[0],c[2]-p[2])<2.4)ok=false}if(ok)poles.push(p)}
      hoops=PROJ.map((p,i)=>({p,s:(i+.55)/10*L}));for(const h of hoops)h.f=fr(tOf(h.s));pos=0},
    enter(){vel=calm?0:5},
    wheel(d){vel=clamp(vel-d*.05,-14,26)},down(){return true},drag(r,dx){lx-=dx*.002},
    step(dt){const go=ptr.down&&performance.now()-st>160;vel=go?mix(vel,24,dt*1.8):vel===0?0:mix(vel,calm?0:5,dt*.9);if(calm&&!go&&abs(vel)<.05)vel=0;pos+=vel*dt;
      const t=tOf(pos),f=fr(t),g=fr(tOf(pos+3.4)),turn=dot(g.d,f.s);bank=mix(bank,turn*.55,dt*4);const mx=ptr.over&&!ptr.touch?ptr.x/innerWidth-.5:0,my=ptr.over&&!ptr.touch?ptr.y/innerHeight-.5:0;lx=mix(lx,mx*.7,dt*3);ly=mix(ly,my*.4,dt*3);
      const e=add(add(f.p,f.u,-.35),f.s,-bank*.6),u=norm(add(f.u,f.s,bank));let d=norm(add(g.p,f.p,-1));d=norm(add(add(d,f.s,lx),f.u,-ly-.03));this.eye={p:e,t:add(e,d),u};this.shadowAt=add(f.p,f.d,9)},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);put(mesh,xf([0,0,0]),C.white,.25);for(const p of poles)put(S.cyl,seg([p[0],0,p[2]],[p[0],p[1]-R-.2,p[2]],.16),C.white);
      for(const h of hoops){const f=h.f,q=basis(f.s,f.u,mul(f.d,-1),f.p);for(let i=0;i<14;i++){const a=i/13*PI,b=(i+1)/13*PI;if(i<13)put(S.cyl,seg(add(add(f.p,f.s,cos(a)*1.72),f.u,sin(a)*1.72),add(add(f.p,f.s,cos(b)*1.72),f.u,sin(b)*1.72),.13),h.p.c,.4)}
        const c=add(f.p,f.u,2.15),z=mul(f.d,-1);put(box(3.7,1.05,.3,.07),basis(f.s,f.u,z,c),h.p.c);h.q=c;const k=min(3.3/word(h.p.word).a,.8),o=word(h.p.word),m=add(c,z,.165),i=h.p.ink;decals.push(...basis(mul(f.s,k*o.a),mul(f.u,k),z,m),...i,1,o.u0,o.v0,o.u1,o.v1);
        const m2=add(c,z,-.165);decals.push(...basis(mul(f.s,-k*o.a),mul(f.u,k),mul(z,-1),m2),...i,1,o.u0,o.v0,o.u1,o.v1)}},
    pick(r){let b=null;for(const h of hoops){const m=h.q&&hitBall(r,h.q,1.7);if(m&&m.t<34&&(!b||m.t<b.t))b={t:m.t,p:h.p}}return b&&b.p}}
})());
