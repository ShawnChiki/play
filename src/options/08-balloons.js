/* 8 BALLOONS: inflatables tied to the ground. Push them about, or hold one to pump it up. */
OPT.push((()=>{
  let B=[],held=null,cur3=null,cv=[0,0,0],M=[];
  const pw=(x,e)=>sign(x)*pow(abs(x),e);
  /* puffy skins: a ball squared off, with seams pulled in */
  const skin=(e,g,k,tall=1)=>param((u,v)=>{const a=u*TAU,b=(v-.5)*PI,s=1-k*pow(abs(cos(a*g/2)),10)*cos(b);return[pw(cos(b),e)*pw(cos(a),e)*s,pw(sin(b),e)*s*tall,-pw(cos(b),e)*pw(sin(a),e)*s]},56,28);
  return{id:'balloons',name:'Balloons',bg:'#ff2f87',font:'N5',hint:'Push them around, or hold one to pump it up. Click one to open it.',touchHint:'Push them around, or hold one to pump it up. Tap one to open it.',cam:{pitch:.2,dist:18,need:13,tgt:[0,3.9,0]},shadow:12,cursor:'grab',tint:[.55,.36,.60],pmin:.05,pmax:.9,
    init(){M=[skin(1,8,.10),skin(.62,4,.05),skin(1,12,.08,1.12),skin(.8,6,.12,.9),skin(.7,8,.07,1.1)];
      B=PROJ.map((p,i)=>{const a=i/10*TAU,r=i%2?2.3:4.6,x=sin(a)*r,z=cos(a)*r*.62,l=[4.6,3.1,5.6,2.6,4,5.4,2.7,4.9,3.4,6][i];return{p,base:[x,0,z],l,p3:[x+rnd(-.3,.3),l*.6,z],v:[0,0,0],r0:p.word.length>8?1.28:1.05,s:.2,sv:0,want:1,m:M[i%5],c:p.c===C.pink?C.black:p.c,yaw:0}})},
    down(r){held=null;let b=null;for(const o of B){const t=hitBall(r,o.p3,o.r0*o.s);if(t&&(!b||t.t<b.t))b={t:t.t,o}}if(b){held=b.o;this.at=add(r.o,r.d,b.t);this.n=norm([r.d[0],0,r.d[2]]);this.to=held.p3;this.off=sub(held.p3,this.at)}return !!held},
    drag(r){const q=held&&onPlane(r,this.at,this.n);if(q)this.to=add(q,this.off)},up(){held=null},
    move(r,dx,dy){const q=onPlane(r,[0,4,1],norm([sin(cam.yaw),0,cos(cam.yaw)]));if(q){const o=cur3||q;cv=mul(sub(q,o),30);cur3=q}for(const b of B){const t=hitBall(r,b.p3,b.r0*b.s*1.1);if(t)b.v=add(b.v,cv,.045)}},
    step(dt,t){for(const b of B){const hold=held===b;if(hold&&performance.now()-st>250&&!moved)b.want=min(1.75,b.want+dt*.7);else b.want=mix(b.want,1,dt*.28);b.sv+=((b.want-b.s)*70-b.sv*7)*dt;b.s+=b.sv*dt;
        b.v[1]+=9*dt;if(!calm){b.v[0]+=sin(t*.7+b.base[0])*.35*dt;b.v[2]+=cos(t*.6+b.base[2])*.35*dt}
        if(hold&&moved)b.v=lerp3(b.v,mul(sub(this.to,b.p3),9),min(1,dt*14));b.v=mul(b.v,1-1.1*dt);b.p3=add(b.p3,b.v,dt)}
      for(let k=0;k<2;k++){for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=B[i],b=B[j],d=sub(a.p3,b.p3),l=len(d)||.01,R=(a.r0*a.s+b.r0*b.s)*.98;if(l<R){const n=mul(d,1/l),q=(R-l)*.32;a.p3=add(a.p3,n,q);b.p3=add(b.p3,n,-q);const w=dot(sub(a.v,b.v),n);if(w<0){a.v=add(a.v,n,-w*.8);b.v=add(b.v,n,w*.8)}}}
        for(const b of B){const R=b.r0*b.s,knot=[0,-R*1.02,0],d=sub(add(b.p3,knot),b.base),l=len(d);if(l>b.l){const n=mul(d,1/l);b.p3=add(b.p3,n,-(l-b.l)*.6);const w=dot(b.v,n);if(w>0)b.v=add(b.v,n,-w)}if(b.p3[1]<R){b.p3[1]=R;b.v[1]=abs(b.v[1])*.4}}}},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);for(const b of B){const R=b.r0*b.s,tilt=qto([0,1,0],norm([b.v[0]*.05,1,b.v[2]*.05])),k=add(b.p3,qrot(tilt,[0,-R*1.02,0]));put(b.m,xf(b.p3,qmul(tilt,qaxis(0,1,0,b.base[0])),R),b.c,.75);put(S.cone,xf(k,tilt,[.3,.3,.3]),b.c);
        const l=len(sub(k,b.base)),sag=max(0,b.l-l)*.55;let a=b.base;for(let i=1;i<=8;i++){const u=i/8,q=lerp3(b.base,k,u);q[0]+=sin(u*PI)*sag*.7;q[1]-=sin(u*PI)*sag*.3;q[1]=max(.03,q[1]);put(S.cyl,seg(a,q,.025),C.black);a=q}put(S.drum,xf(add(b.base,[0,.12,0]),Q0,[.7,.24,.7]),C.black);
        const f=norm(sub(cam.eye,b.p3)),x=norm(cross([0,1,0],f)),y=cross(f,x),o=word(b.p.word),h=min(R*1.66/o.a,R*.62),c=inkOn(b.c);decals.push(...basis(mul(x,h*o.a),mul(y,h),f,add(b.p3,f,R*1.05)),...c,1,o.u0,o.v0,o.u1,o.v1)}},
    pick(r){let b=null;for(const o of B){const t=hitBall(r,o.p3,o.r0*o.s);if(t&&(!b||t.t<b.t))b={t:t.t,p:o.p}}return b&&b.p}}
})());
