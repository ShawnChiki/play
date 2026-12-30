/* 4 CLIMB: a tower you scroll up. The ball jumps from ledge to ledge, each ledge is a project. */
OPT.push((()=>{
  const GAP=2.7,TURN=1.95,N=10;let s=0,to=0,idle=0,bits=[],steps=[],spinv=0;const ang=i=>i*TURN,led=i=>[sin(ang(i))*2.7,1.3+i*GAP,cos(ang(i))*2.7];
  return{id:'climb',name:'Climb',bg:'#ff2a1a',font:'N6',fs:.8,hint:'Scroll or drag to climb. Click a ledge to open it.',touchHint:'Drag up and down to climb. Tap a ledge to open it.',cam:{pitch:.26,dist:17.5,need:9.5,tgt:[0,1.5,0]},shadow:10,orbit:false,cursor:'ns-resize',tint:[.52,.40,.55],
    tools:[{label:'Up',do(){to=min(N-1,round(to)+1);idle=9}},{label:'Down',do(){to=max(0,round(to)-1);idle=9}}],
    init(){const r=seeded(77),cs=['yellow','blue','white','black','sky','green','orange','pink'],ms=['cube','drum','arch','stair','cross','quarter','wedge','drum'];let y=0,k=0;
      while(y<N*GAP+2){const h=.7+r()*1.1,m=ms[floor(r()*ms.length)],w=1.7+r()*1.5;bits.push([S[m],xf([(r()-.5)*.5,y+h/2,(r()-.5)*.5],qaxis(0,1,0,floor(r()*8)*PI/4+.2),[w,h,w]),C[cs[k++%cs.length]]]);y+=h}
      bits.push([S.cone,xf([0,y+1,0],Q0,[2.2,2.4,2.2]),C.yellow],[S.ball,xf([0,y+2.4,0],Q0,.7),C.white,.5]);
      for(let i=0;i<34;i++){const a=r()*TAU,y=1+r()*N*GAP,d=1.2+r()*.5,c=C[cs[floor(r()*8)]],q=qaxis(0,1,0,a);const near=PROJ.some((_,j)=>abs(y-led(j)[1])<.9&&cos(a-ang(j))>.4);if(near)continue;const e=[sin(a)*(d+1),y,cos(a)*(d+1)];if(i%3===0)bits.push([S.ring,xf(e,q,1.1),c]);else if(i%3===1){bits.push([S.cyl,seg([0,y,0],e,.09),C.white]);bits.push([S.ball,xf(e,Q0,.62),c,.5])}else bits.push([S.cube,xf(e,qeul(.4,a,.5),.6),c])}
      const M=(N-1)*24;for(let i=0;i<=M;i++){const t=i/24,f=t%1;if(f<.14||f>.86)continue;const a=ang(t);steps.push([xf([sin(a)*2.55,1.05+t*GAP,cos(a)*2.55],qaxis(0,1,0,a),[.42,.14,.95]),i%2?C.white:C.black])}},
    wheel(d){to=clamp(to+d*.0034,-.15,N-.85);idle=0},down(){return true},drag(r,dx,dy){to=clamp(to+dy*.0085,-.15,N-.85);spinv+=dx*.0009;idle=0},
    step(dt){idle+=dt;if(idle>.5&&!ptr.down)to=mix(to,clamp(round(to),0,N-1),min(1,dt*5));s=mix(s,to,1-exp(-dt*6));spinv*=1-min(1,dt*3);cam.yaw=ang(s)+.32-spinv*3;cam.tgt=[0,1.7+s*GAP,0];this.sun=qrot(qaxis(0,1,0,cam.yaw-.15),norm([.45,1,.75]))},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);for(const b of bits)put(b[0],b[1],b[2],b[3]||0);for(const t of steps)put(S.cube,...t);
      PROJ.forEach((p,i)=>{const l=led(i),q=qaxis(0,1,0,ang(i)),c=p.id==='parkour'||p.c===C.red?C.white:p.c,k=1+.06*max(0,1-abs(s-i)*2);put(box(3.5,.95,1.3,.07),xf(l,q,k),c);printOn(p.word,l,q,'front',[0,0,.66*k],3.1,.74,inkOn(c));put(S.cyl,seg(add(l,[0,-.3,0]),[0,l[1]-1.3,0],.12),C.black)});
      const i=floor(clamp(s,0,N-1.001)),f=clamp(s-i),e=smooth(.08,.92,f),a=mix(ang(i),ang(i+1),e),hop=sin(e*PI),R=2.75+hop*1.1,sq=hop<.02?1+.06*sin(time*4):1;put(S.ball,xf([sin(a)*R,1.3+.48+.42+(i+e)*GAP+hop*1.7,cos(a)*R],Q0,[.84,.84*sq,.84]),C.yellow,.5)},
    pick(r){let b=null;PROJ.forEach((p,i)=>{const t=hitBox(r,led(i),qaxis(0,1,0,ang(i)),[1.75,.5,.65]);if(t&&(!b||t.t<b.t))b={t:t.t,p}});return b&&b.p}}
})());
