/* 2 CLAY: a slab of layered clay. Drag to pull it up or dig it down; the blocks and balls ride along. */
OPT.push((()=>{
  const N=100,L=13,H=new Float32Array((N+1)**2),D=L/N;let mesh,pos,nor,dig=false,at=null,balls=[],marks=[],dirty=true,BASE=-1.6;
  const h=(x,z)=>{const u=clamp((x+L/2)/D,0,N-.001),v=clamp((z+L/2)/D,0,N-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=i+j*(N+1);return mix(mix(H[k],H[k+1],a),mix(H[k+N+1],H[k+N+2],a),b)};
  const nrm=(x,z)=>norm([h(x-.12,z)-h(x+.12,z),.24,h(x,z-.12)-h(x,z+.12)]);
  function land(){const s=rnd(9);for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=(i/N-.5)*L,z=(j/N-.5)*L,r=hypot(x,z);H[i+j*(N+1)]=.45*sin(x*.9+s)*cos(z*.8-s)+1.7*exp(-((x-1.8)**2+(z+2)**2)/2.6)+1.1*exp(-((x+3)**2+(z+.6)**2)/2)-.9*exp(-((x+.3)**2+(z-2.4)**2)/2.2)}dirty=true}
  function build(){const V=(N+1)**2,sk=4*(N+1)*2;pos=new Float32Array((V+sk)*3);nor=new Float32Array((V+sk)*3);const ix=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=i+j*(N+1),b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}
    for(let s=0;s<4;s++)for(let i=0;i<N;i++){const a=V+s*(N+1)*2+i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}mesh=new Mesh(pos,nor,null,ix,true)}
  const edge=(s,i)=>s===0?[i,N]:s===1?[N,N-i]:s===2?[N-i,0]:[0,i], EN=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]];
  function remesh(){let k=0;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++,k++){const l=H[i?k-1:k],r=H[i<N?k+1:k],u=H[j?k-N-1:k],d=H[j<N?k+N+1:k],m=1/hypot(l-r,2*D,u-d);pos[k*3]=i*D-L/2;pos[k*3+1]=H[k];pos[k*3+2]=j*D-L/2;nor[k*3]=(l-r)*m;nor[k*3+1]=2*D*m;nor[k*3+2]=(u-d)*m}
    for(let s=0;s<4;s++)for(let i=0;i<=N;i++){const[a,b]=edge(s,i);for(const y of[H[a+b*(N+1)],BASE]){pos.set([a*D-L/2,y,b*D-L/2],k*3);nor.set(EN[s],k*3);k++}}mesh.update(pos,nor);dirty=false}
  const cast=r=>{let y0=null;for(let t=4;t<60;t+=.12){const p=add(r.o,r.d,t);if(abs(p[0])<L/2&&abs(p[2])<L/2&&p[1]<h(p[0],p[2]))return p;if(p[1]<BASE)return null}return null};
  const spawn=()=>({p:[rnd(-5,5),rnd(4,9),rnd(-5,5)],v:[0,0,0],r:rnd(.16,.3),c:C[pick(['white','yellow','black','sky','green'])],q:Q0});
  const spots=[[-4.6,3.8],[-1.7,4.6],[1.6,4.4],[4.7,3.6],[-4.9,.8],[-1.2,.7],[4.4,.5],[-3.4,-3.6],[.6,-4.6],[4.6,-3.6]];
  return{id:'clay',name:'Clay',bg:'#1746ff',ink:'#fff',font:'NK',hint:'Drag on the clay to pull up hills. Drag outside it to look around.',cam:{pitch:.72,dist:21,need:16,yaw:.35,tgt:[0,-.3,0]},shadow:12,cursor:'crosshair',
    bands:1.55,bandColors:[C.violet,C.pink,C.red,C.orange,C.yellow,C.white],
    tools:[{label:()=>dig?'Now digging':'Now pulling up',on:()=>dig,do(){dig=!dig}},{label:'New land',do(){land();balls=Array.from({length:16},spawn)}}],
    init(){build();land();balls=Array.from({length:16},spawn);marks=PROJ.map((p,i)=>({p,x:spots[i][0],z:spots[i][1],y:h(...spots[i]),q:Q0,w:max(1.5,p.word.length*.27)}))},
    down(r){at=cast(r);return !!at},drag(r){const p=cast(r);if(p)at=p},up(){at=null},
    step(dt){if(at&&(moved||performance.now()-st>220)){const R=1.25,a=dt*(dig?-4.2:4.2);for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*D-L/2-at[0],z=j*D-L/2-at[2],d=(x*x+z*z)/(R*R);if(d<5){const k=i+j*(N+1);H[k]=clamp(H[k]+a*exp(-d*1.6),-1.35,4.2)}}dirty=true}
      if(dirty)remesh();
      for(const m of marks){const y=h(m.x,m.z);m.y=mix(m.y,y,min(1,dt*14));const n=nrm(m.x,m.z);m.q=qnorm(qmul(qto([0,1,0],norm([n[0]*.7,n[1],n[2]*.7])),qaxis(0,1,0,.35)))}
      for(const b of balls){b.v[1]-=16*dt;b.p=add(b.p,b.v,dt);if(abs(b.p[0])<L/2&&abs(b.p[2])<L/2){const y=h(b.p[0],b.p[2])+b.r;if(b.p[1]<y&&b.p[1]>y-1.2){const n=nrm(b.p[0],b.p[2]);b.p[1]=y;const k=dot(b.v,n);if(k<0)b.v=add(b.v,n,-k*(k<-2?1.45:1));b.v=mul(b.v,1-.35*dt)}
          for(const m of marks){const dx=b.p[0]-m.x,dz=b.p[2]-m.z,d=hypot(dx,dz),R=m.w*.42+b.r;if(d<R&&b.p[1]<m.y+1){b.v[0]+=dx/d*6*dt*10;b.v[2]+=dz/d*6*dt*10}}}
        for(const c of balls)if(c!==b){const d=sub(b.p,c.p),l=len(d),R=b.r+c.r;if(l<R&&l>0){b.p=add(b.p,d,(R-l)*.5/l);b.v=add(b.v,d,1.2*dt/l*10)}}
        if(b.p[1]<-14)Object.assign(b,spawn())}},
    draw(){put(mesh,xf([0,0,0]),C.red,2);for(const b of balls)put(S.ball,xf(b.p,Q0,b.r*2),b.c,.5);
      for(const m of marks){const p=add([m.x,m.y,m.z],qrot(m.q,[0,.36,0]));put(box(m.w,.78,.6,.06),xf(p,m.q),m.p.c);printOn(m.p.word,p,m.q,'front',[0,0,.312],m.w*.9,.56,m.p.ink);printOn(m.p.word,p,m.q,'back',[0,0,-.312],m.w*.9,.56,m.p.ink)}},
    pick(r){let b=null;for(const m of marks){const t=hitBox(r,add([m.x,m.y,m.z],qrot(m.q,[0,.36,0])),m.q,[m.w/2,.39,.3]);if(t&&(!b||t.t<b.t))b={t:t.t,p:m.p}}return b&&b.p}}
})());
