/* ARCADE: the game on the small screen. A simplified Wobble Run: an endless brick playground of walls, arches, stairs, pipes and
   water, two people playing tag through it, and a camera that chases them. It is a real little 3D world, drawn onto the screen. */
/* poses seen from the side, in units of a quarter of a person: pelvis chest head, elbow hand x2, knee foot x2 */
const POSE={reach:[[0,1.7],[.5,2.6],[.8,3.3],[1,2.4],[1.6,2.1],[.95,2.2],[1.5,1.9],[.4,1],[-.1,0],[-.5,1.1],[-1.1,.5]],
  kong:[[-.1,1.95],[.75,1.9],[1.35,2.35],[.95,1.25],[.75,.62],[.9,1.2],[.6,.62],[-.6,1.75],[-1.45,1.95],[-.7,1.5],[-1.6,1.45]],
  land:[[-.2,1],[.3,1.8],[.6,2.5],[.9,1.9],[1.4,1.9],[.8,1.5],[1.2,1.2],[.6,1],[.15,0],[.5,.95],[-.05,0]],
  launch:[[.2,2],[.5,3],[.7,3.7],[.9,3.5],[1.3,4.1],[.8,3.4],[1.1,4],[.1,1],[-.3,0],[.95,1.8],[.6,1]],
  hang:[[-.3,1.1],[-.2,2],[-.1,2.75],[.2,2.6],[.5,3],[.1,2.5],[.5,3],[.3,.9],[.4,.1],[.3,1.35],[.45,.6]],
  mantle:[[-.1,1.9],[.3,2.6],[.6,3.2],[.1,2],[.5,1.4],[0,1.9],[.4,1.4],[.5,1.9],[.6,1.4],[-.2,1],[-.3,.1]],
  tuck:[[0,1.7],[.3,2.6],[.5,3.3],[.9,2.9],[1.5,3.2],[.7,2.8],[1.1,3.4],[.8,1.9],[.45,1.1],[.7,1.8],[.3,1]],
  back:[[-.5,1.9],[-.2,2.8],[.05,3.4],[.1,3.4],[.1,4.2],[.0,3.4],[.1,4.2],[-.9,1.2],[-1.5,.8],[-.8,1.1],[-1.3,.6]],
  fore:[[.5,2.0],[.2,2.8],[.2,3.5],[.05,3.4],[0,4.2],[.0,3.4],[0,4.2],[1.1,2.4],[1.8,2.6],[1.0,2.3],[1.7,2.3]],
  skid:[[-.3,.5],[-.6,1.4],[-.55,2.1],[-1.1,1.0],[-1.3,.3],[.0,1.4],[.5,1.7],[.5,.75],[1.4,.25],[.4,.5],[1.1,.1]]};
function run(ph){const o=[[.1,1.85+.1*abs(cos(ph))],[.35,2.78],[.52,3.5]],arm=s=>{const a=-.95*s,e=[.35+sin(a)*.72,2.72-cos(a)*.72];return[e,[e[0]+sin(a+1.4)*.66,e[1]-cos(a+1.4)*.66]]},leg=(s,c)=>{const a=.8*s+.12,k=[.1+sin(a)*.95,o[0][1]-cos(a)*.95],b=a-.25-1.25*max(0,c);return[k,[k[0]+sin(b)*.95,max(0,k[1]-cos(b)*.95)]]};return[...o,...arm(sin(ph)),...arm(-sin(ph)),...leg(sin(ph),cos(ph)),...leg(-sin(ph),-cos(ph))]}
/* somebody doing parkour: where, which way, between which two poses. U is a quarter of their height */
POSE.flip=POSE.tuck;
function acrobat(p,yaw,a,b,e,ph,U,c,o={}){const sp=o.spin||0,cs=cos(sp),sn=sin(sp),tw=L=>sp?L.map(([u,h])=>[u*cs+(h-2)*sn,(h-2)*cs-u*sn+2]):L,g=k=>tw(k==='run'?run(ph):POSE[k]),A=g(a),B=g(b),f=[cos(yaw),0,sin(yaw)],r=[-sin(yaw),0,cos(yaw)],W=A.map((_,i)=>{const u=mix(A[i][0],B[i][0],e),h=mix(A[i][1],B[i][1],e),side=i<3?0:i<7?(i<5?-1:1)*(i%2?.42:.4):(i<9?-1:1)*.24;return mul(add(add(add(p,f,u),r,side),[0,1,0],h+.02),U)});
  const sh=[-1,1].map(e=>add(W[1],r,e*.36*U)),hp=[-1,1].map(e=>add(W[0],r,e*.2*U)),G=.05,sk=o.skin||c,pt=o.pants||c;cap(W[0],W[1],.36*U,c,G);dot0(W[1],.4*U,c,G);dot0(W[0],.36*U,pt,G);cap(sh[0],sh[1],.2*U,c,G);const hd=add(W[2],[0,.05*U,0]);dot0(hd,.42*U,sk,G);
  [[sh[0],W[3],W[4]],[sh[1],W[5],W[6]]].forEach(([a,e,h])=>{cap(a,e,.17*U,c,G);cap(e,h,.15*U,sk,G);dot0(a,.2*U,c,G);dot0(e,.17*U,sk,G);dot0(h,.2*U,sk,G)});[[hp[0],W[7],W[8]],[hp[1],W[9],W[10]]].forEach(([a,k,q])=>{cap(a,k,.22*U,pt,G);cap(k,q,.18*U,o.shorts?sk:pt,G);dot0(k,.21*U,pt,G);put(S.ball,xf(add(q,f,.12*U),yawOf(-yaw),[.75*U,.32*U,.38*U]),C.white,.1)});
  if(o.cap)put(S.ball,xf(add(add(hd,f,-.08*U),norm(sub(W[2],W[1])),.12*U),Q0,.86*U),o.cap,0);
  /* a head of bouncy curls */if(o.hair)for(let i=0;i<16;i++){const t=i*2.4,l=(i%4)/3,b=.07*sin(ph*2+i)*U;put(S.dot,xf(add(add(add(hd,f,(-.12-.3*l)*U+cos(t)*.24*U),r,sin(t)*.42*U),[0,(.34-.95*l)*U+b,0]),Q0,.4*U),o.hair,0)}}
const at1=(K,t)=>{let i=0;while(i<K.length-2&&K[i+1][0]<=t)i++;const a=K[i],b=K[i+1],z=K[i?i-1:0],c=K[min(i+2,K.length-1)],k=clamp((t-a[0])/(b[0]-a[0])),fly=a[4]==='launch',e=k*k*(3-2*k),p=crom([z[1],0,z[3]],[a[1],0,a[3]],[b[1],0,b[3]],[c[1],0,c[3]],k);p[1]=mix(a[2],b[2],a[4]==='tuck'?k*k:fly?1-(1-k)*(1-k):a[4]==='run'||a[4]==='skid'?k:e);return{p,a:a[4],b:b[4],e}};

function arcade(){const tex=screen(960,540),H=1.7,U=H/3.7,Wd=4.4,SKY=hex('#8fc4ff');
  const col={m:'#c4348c',r:'#d8281e',s:'#9b8697',g:'#8f9198',w:'#e8dcd6',c:'#19b9dc',o:'#f08a1a',v:'#5a3ad8',l:'#9ee01a',y:'#ffd400',p:'#ff4fa0'},I=Object.fromEntries(Object.entries(col).map(([k,v])=>[k,hex(v)]));
  /* a block faced with bricks: pale mortar with darker bricks standing a hair in front of it */
  const wall=memo.wallOf||(memo.wallOf={}),brick=(w,h,d)=>wall[[w,h,d]]||(wall[[w,h,d]]=(()=>{const p=[],n=[],c=[],ix=[],r=seeded(7),Q=(o,u,v,m,k)=>{const b=p.length/3;for(const[x,y]of[[0,0],[1,0],[1,1],[0,1]]){p.push(...add(add(o,u,x),v,y));n.push(...m);c.push(k,k,k)}ix.push(b,b+1,b+2,b,b+2,b+3)};
    const F=(o,u,v,m,W,H,br)=>{Q(o,mul(u,W),mul(v,H),m,br?1.32:1);if(!br)return;const nh=max(1,round(H/.42)),bh=H/nh,bw=.95,g=.035,q=add(o,m,.012);for(let j=0;j<nh;j++)for(let x=-(j%2)*bw/2;x<W-.01;x+=bw){const a=max(0,x)+g,b=min(W,x+bw)-g;if(b-a>.06)Q(add(add(q,u,a),v,j*bh+g),mul(u,b-a),mul(v,bh-2*g),m,.84+r()*.2)}};
    const x=w/2,y=h/2,z=d/2;F([-x,-y,z],[1,0,0],[0,1,0],[0,0,1],w,h,1);F([x,-y,-z],[-1,0,0],[0,1,0],[0,0,-1],w,h,1);F([x,-y,z],[0,0,-1],[0,1,0],[1,0,0],d,h,1);F([-x,-y,-z],[0,0,1],[0,1,0],[-1,0,0],d,h,1);F([-x,y,z],[1,0,0],[0,0,-1],[0,1,0],w,d,0);F([-x,-y,-z],[1,0,0],[0,0,1],[0,-1,0],w,d,0);return new Mesh(p,n,c,ix)})());
  /* the level grows ahead of the runner. L holds pieces to draw, K the runner's line through them */
  let L=[],K,X=0,Y=0,Z=0,T=0,hop=0,hv=0,last='',camP;const add1=(x,m,mat,c,g=0)=>L.push([x,m,mat,c,g]),blk=(x0,x1,top,c,z=0,d=Wd)=>{const n=max(1,round((x1-x0)/3)),w=(x1-x0)/n;for(let i=0;i<n;i++){let y=top;while(y>-3.4){const h=min(2.4,y+3.4);add1(x1,brick(+w.toFixed(1),+h.toFixed(1),d),xf([x0+w*(i+.5),y-h/2,z],Q0,[w/+w.toFixed(1),h/+h.toFixed(1),1]),I[c]);y-=2.4}}};
  const key=(dt,x,y,z,p)=>K.push([K[K.length-1][0]+dt,x,y,z,p]),go=(x,y=Y)=>{const a=K[K.length-1],d=hypot(x-a[1],y-a[2]);if(d>.05)key(d/6.4,x,y,Z,'run')};
  /* pieces of playground. Each starts and ends with someone running */
  const PART={run(){const l=5+rnd(3);blk(X,X+l,Y,pick(['m','r','w']));go(X+l);X+=l},
    vault(){const l=8;blk(X,X+l,Y,'m');const c=X+4;add1(c,brick(.8,1,3),xf([c,Y+.5,Z*.5]),I[pick(['c','o','r'])]);go(c-2);key(.24,c-1.05,Y,Z,'reach');key(.26,c,Y+.72,Z,'kong');key(.24,c+1.3,Y,Z,'land');go(X+l);X+=l},
    wall(){const l=7,h=2.5;blk(X,X+l,Y+h,pick(['r','s']));go(X-1.3);key(.18,X-1.0,Y,Z,'launch');key(.24,X-.36,Y+h-1.45,Z,'hang');key(.2,X-.34,Y+h-1.4,Z,'hang');key(.3,X-.1,Y+h-.65,Z,'mantle');key(.26,X+.7,Y+h,Z,'land');Y+=h;go(X+l);X+=l},
    stairs(){const n=6;for(let i=0;i<n;i++)blk(X+i*.7,X+(i+1)*.7,Y+(i+1)*.36,i%2?'w':'y');go(X-.1);Y+=n*.36;go(X+n*.7,Y);X+=n*.7;blk(X,X+3,Y,'w');go(X+3);X+=3},
    gap(){const g=2.6+rnd(1);go(X-.5);key(.14,X-.25,Y,Z,'launch');key(.32,X+g*.5,Y+.85,Z,'tuck');key(.3,X+g+.5,Y,Z,'land');X+=g;const l=4+rnd(2);blk(X,X+l,Y,pick(['m','s','w']));go(X+l);X+=l},
    drop(){const h=min(Y,2.4);if(h<1)return PART.gap();go(X-.4);key(.14,X-.1,Y,Z,'launch');key(.3,X+1.2,Y+.3,Z,'tuck');Y-=h;key(.36,X+2.5,Y,Z,'land');blk(X,X+7,Y,'m');go(X+7);X+=7},
    slide(){const h=min(Y,2.2);if(h<1)return PART.gap();const l=6;add1(X+l,memo.chute||(memo.chute=extrude([[-.5,-.5],[.5,-.5],[-.5,.5]],1,.01)),xf([X+l/2,Y-h/2,0],Q0,[l,h,Wd]),I.c,.2);for(const e of[-1,1])add1(X+l,S.cyl,seg([X,Y+.25,e*Wd/2],[X+l,Y-h+.25,e*Wd/2],.14),I.y,.2);blk(X,X+l,Y-h-.02,'s');go(X+.1);Y-=h;key(.75,X+l,Y,Z,'skid');X+=l;blk(X,X+3,Y,'w');key(.2,X+1,Y,Z,'land');go(X+3);X+=3},
    bar(){const g=5,c=X+g/2,y=Y+2.55;for(const e of[-1,1]){add1(X+g,S.cyl,seg([c,-3,e*2],[c,y+.6,e*2],.13),I.o,.3)}add1(X+g,S.cyl,seg([c,y,-2.1],[c,y,2.1],.09),I.o,.3);go(X-.5);key(.14,X-.25,Y,Z,'launch');key(.3,c-.35,y-H*1.1,Z,'back');key(.3,c+.35,y-H*1.06,Z,'fore');key(.22,c+1.4,Y+.75,Z,'tuck');key(.24,X+g+.5,Y,Z,'land');X+=g;blk(X,X+5,Y,'r');go(X+5);X+=5}};
  /* what stands around it: brick viaducts, towers, balls, pipes */
  function scene1(x0,x1){for(let x=x0;x<x1;x+=5.2){const k=pick(['arch','arch','tower','wall','pipe']),z=-5.2-rnd(1.4),c=pick(['m','s','r','w']);if(k==='arch'){for(let j=0;j<1+floor(rnd(3));j++)add1(x+4,S.arch,xf([x+2.4,-1+j*4,z],Q0,[4.8,4,2]),I[j?c:'s'],0)}else if(k==='tower'){const h=6+rnd(6);add1(x+4,brick(4,2.4,3),xf([x+2.4,-3+h/2,z],Q0,[1,h/2.4,1]),I[c]);const b=pick(['l','p','o']);add1(x+4,S.ball,xf([x+2.4,h-2,z],Q0,2.6),I[b],.3)}else if(k==='wall'){const h=3+rnd(4);add1(x+5,brick(5,2.4,.8),xf([x+2.5,-3+h/2,z],Q0,[1,h/2.4,1]),I[c])}else{const h=3+rnd(3);let a=[x,-3,z+.6];for(const b of[[x,h,z+.6],[x+3,h,z+.6],[x+3,h-2.5,z+.6],[x+5,h-2.5,z+.6],[x+5,-3,z+.6]]){add1(x+5,S.cyl,seg(a,b,.2),I.o,.3);add1(x+5,S.ball,xf(b,Q0,.4),I.o,.3);a=b}}
      if(rnd()<.55){const h=1+rnd(1.5);add1(x+4,S.arch,xf([x+2.4,-3.2+h,4.4+rnd(1.5)],Q0,[4.2,h*2,1.4]),I[pick(['s','m'])])}if(rnd()<.5)add1(x+4,brick(4,2.4,3),xf([x+rnd(4),2,-12-rnd(8)],Q0,[1.3,4+rnd(4),1.3]),I[pick(['s','m','g'])])}}
  const reset=()=>{L=[];X=-12;Y=0;T=2.4;K=[[0,X,0,0,'run']];blk(X-10,X,0,'m');scene1(-26,X);PART.run();PART.run()};
  const grow=()=>{while(X<at1(K,T).p[0]+34){const x=X;const o=Y>3?['drop','slide','drop','slide','bar']:['wall','stairs','vault','gap','bar','wall',...(Y>1?['slide']:[])].filter(k=>k!==last);last=pick(o);PART[last]();scene1(x,X)}const back=at1(K,T).p[0]-14;L=L.filter(l=>l[0]>back);while(K.length>4&&K[2][0]<T-2)K.shift()};
  reset();
  return{tex,jump(){if(hop<=.01)hv=5.2},
    draw(dt,on,turn){if(!on)return;if(!calm){T+=dt;hv-=15*dt;hop=max(0,hop+hv*dt);if(!hop)hv=0}grow();if(!turn&&!calm&&camP)return;const me=at1(K,T),n=at1(K,T+.35);INSIDE=true;const W0=WM;WM=null;
      for(const[,m,M,c,g]of L)put(m,M,c,g);put(S.cube,xf([me.p[0],-3.3,-4],Q0,[90,.2,50]),I.c);put(S.cube,xf([me.p[0],-3.6,-4],Q0,[120,.2,90]),I.c);
      const who=(t,c,o,h)=>{const s=at1(K,t),b=at1(K,t-.05),d=sub(s.p,b.p),p=add(s.p,[0,h,0]);acrobat(mul(p,1/U),d[0]||d[2]?atan2(d[2],d[0]):0,h>.05?'tuck':s.a,h>.05?'tuck':s.b,s.e,t*11,U,c,o)};
      who(T,I.r,{hair:I.y,skin:hex('#d8301f')},hop);who(T+.95,I.v,{hair:I.l,skin:hex('#7a5ae8')},0);
      const want=add([mix(me.p[0],n.p[0],.5),me.p[1]*.9+hop*.3,0],[1.6,0,0]);camP=camP&&len(sub(camP,want))<9?lerp3(camP,want,1-exp(-max(dt,.03)*7)):want;const eye=add(camP,[-7.2,3.5,6.4]),t=add(camP,[.7,.75,-.4]),a=16/9,f=1/Math.tan(.38),N=.3,F=140;WM=W0;INSIDE=false;
      render({into:tex,eyeAt:eye,VP:mmul([f/a,0,0,0,0,f,0,0,0,0,(F+N)/(N-F),-1,0,0,2*F*N/(N-F),0],look(eye,t,[0,1,0])),bgc:SKY,fog:[26,75,0],shadow:15,shadowAt:add(camP,[4,0,-2]),sun:norm([-.35,.9,.55]),tint:[.55,.5,.72]})}}}
