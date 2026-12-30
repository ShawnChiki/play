/* 2 SANDBOX: a big wooden sandbox. Rake with your finger, stamp castles, pick the toys up and put them down. */
OPT.push((()=>{
  const LX=28,LZ=18,D=.125,NX=LX/D,NZ=LZ/D,W1=NX+1,H=new Float32Array(W1*(NZ+1)),wet=new Uint8Array(H.length);let mesh,pos,nor,tool='dig',at=null,last=null,toys=[],held=null,box0=null,active=0;
  const h=(x,z)=>{const u=clamp((x+LX/2)/D,0,NX-.001),v=clamp((z+LZ/2)/D,0,NZ-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=i+j*W1;return mix(mix(H[k],H[k+1],a),mix(H[k+W1],H[k+W1+1],a),b)};
  const touch=(i0,i1,j0,j1)=>{const b=[max(1,i0),min(NX-1,i1),max(1,j0),min(NZ-1,j1)];box0=box0?[min(box0[0],b[0]),max(box0[1],b[1]),min(box0[2],b[2]),max(box0[3],b[3])]:b;active=1.1};
  const each=(x,z,R,f)=>{const i0=((x-R+LX/2)/D)|0,i1=((x+R+LX/2)/D|0)+1,j0=((z-R+LZ/2)/D)|0,j1=((z+R+LZ/2)/D|0)+1;for(let j=max(0,j0);j<=min(NZ,j1);j++)for(let i=max(0,i0);i<=min(NX,i1);i++){const dx=i*D-LX/2-x,dz=j*D-LZ/2-z;f(i+j*W1,hypot(dx,dz),dx,dz)}touch(i0-3,i1+3,j0-3,j1+3)};
  /* digging pushes the same amount of sand up around the edge */
  const dig=(x,z,a,R=.8)=>{let out=0,ring=0;each(x,z,R*2,(k,d)=>{if(d<R){const t=min(a*(1-(d/R)**2),max(0,H[k]+1.15));H[k]-=t;out+=t;wet[k]=0}else if(d<R*1.9)ring+=1-(d/R-1)/.9});each(x,z,R*2,(k,d)=>{if(d>=R&&d<R*1.9)H[k]+=out/ring*(1-(d/R-1)/.9)})};
  const pour=(x,z,a)=>each(x,z,1.3,(k,d)=>{H[k]=min(3.4,H[k]+a*exp(-d*d*2.4));wet[k]=0});
  const castle=(x,z,s=1)=>{const b=h(x,z);each(x,z,1.05*s,(k,d,dx,dz)=>{const r=d/s,a=atan2(dz,dx),top=r<.62?1.25*s-(r<.44?.2*s:(sin(a*8)>0?0:.26*s)):r<.86?1.25*s*(1-(r-.62)/.24*.98):0;if(top>0&&b+top>H[k]){H[k]=b+top;wet[k]=1}})};
  function land(){wet.fill(0);const a=rnd(9);for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=i*D-LX/2,z=j*D-LZ/2;H[i+j*W1]=.16*sin(x*.55+a)*cos(z*.7-a)+.10*sin(x*1.3-z*.9+a)+.012*sin(x*9+sin(z*3))}
    for(const[x,z]of[[-3.6,-6.1],[-1.9,-6.6],[-.2,-6.1]])castle(x,z);castle(-1.9,-4.9,.7);for(let t=0;t<60;t++){const u=t/59;dig(mix(3,10.5,u),4.9+sin(u*7)*1.1,.32,.55)}for(let t=0;t<40;t++)dig(-10.6+cos(t/40*TAU)*1.6,-4.6+sin(t/40*TAU)*1.3,.25,.5)}
  /* steep dry sand slides until it rests; packed castles hold */
  function slump(){const[a,b,c,d]=box0,T=.78*D;for(let n=0;n<5;n++)for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k=i+j*W1;for(const o of[1,W1]){const l=k+o,e=H[k]-H[l],t=wet[k]||wet[l]?T*7:T;if(e>t){const m=(e-t)*.24;H[k]-=m;H[l]+=m}else if(e<-t){const m=(-e-t)*.24;H[k]+=m;H[l]-=m}}}
    box0=[max(1,a-1),min(NX-1,b+1),max(1,c-1),min(NZ-1,d+1)]}
  function remesh(j0=0,j1=NZ){for(let j=j0;j<=j1;j++)for(let i=0;i<=NX;i++){const k=i+j*W1,l=H[i?k-1:k],r=H[i<NX?k+1:k],u=H[j?k-W1:k],d=H[j<NZ?k+W1:k],m=1/hypot(l-r,2*D,u-d);pos[k*3+1]=H[k];nor[k*3]=(l-r)*m;nor[k*3+1]=2*D*m;nor[k*3+2]=(u-d)*m}mesh.part(pos,nor,j0*W1,(j1+1)*W1)}
  const cast=r=>{for(let t=6;t<70;t+=.12){const p=add(r.o,r.d,t);if(p[1]<4&&abs(p[0])<LX/2-.3&&abs(p[2])<LZ/2-.3&&p[1]<h(p[0],p[2]))return p;if(p[1]<-2)return null}return null};
  const hit=r=>{let b=null;for(const t of toys){const k=t.p?hitBox(r,add(t.at,qrot(t.q,[0,1.4,0])),t.q,[t.w/2,1.4,.8]):hitBall(r,add(t.at,[0,.6,0]),.95);if(k&&(!b||k.t<b.t))b={t:k.t,o:t}}return b};
  const spots={parkour:[-10.3,3.9],skateparks:[-6,5.2],games:[-1.6,4.4],tools:[2.9,2.4],playgrounds:[-9.9,-.4],movies:[-5.2,.7],installations:[.3,-.6],inflatables:[7,.1],sculptures:[3.9,-4.7],about:[7.3,6.6],teaching:[9.6,-4.9]};
  return{id:'sandbox',n:'2',name:'Sandbox',bg:'#1746ff',ink:'#fff',font:'NK',hint:'Dig in the sand. Drag the toys around, click one to open it.',touchHint:'Dig in the sand. Drag the toys around, tap one to open it.',cam:{pitch:.88,dist:34,need:29,yaw:0,tgt:[0,0,.3]},shadow:19,cursor:'crosshair',tint:[.56,.46,.60],pmin:.35,
    tools:[['dig','Dig'],['pour','Pour'],['castle','Castles']].map(([k,l])=>({label:l,on:()=>tool===k,do(){tool=k}})).concat({label:'Smooth it over',do(){land();remesh()}}),
    init(){const V=H.length;pos=new Float32Array(V*3);nor=new Float32Array(V*3);const ix=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const k=i+j*W1;pos[k*3]=i*D-LX/2;pos[k*3+2]=j*D-LZ/2;if(i<NX&&j<NZ)ix.push(k,k+W1,k+1,k+1,k+W1,k+W1+1)}mesh=new Mesh(pos,nor,null,ix,true);land();remesh();
      toys=PROJ.map(p=>{const[x,z]=spots[p.id];return{p,c:colorOn(p,C.sand),at:[x,h(x,z),z],vy:0,q:Q0,yaw:rnd(-.22,.22),w:max(2.2,word(p.word).a*.74),tw:p.word.includes('|')?1.25:.95}}).concat([['bucket',11.6,1.6,.4],['shovel',-7.6,-6.4,.7],['beachball',11.5,6.4,0]].map(([id,x,z,yaw])=>({id,at:[x,h(x,z),z],vy:0,q:Q0,yaw,w:1.4})))},
    down(r){const t=hit(r);if(t){held=t.o;this.pl=[0,t.o.at[1]+.9,0];const p=onPlane(r,add(r.o,r.d,t.t),[0,1,0]);this.off=sub(held.at,p);this.hy=add(r.o,r.d,t.t)[1];return true}at=cast(r);last=null;return !!at},
    drag(r){if(held){if(!moved)return;const p=onPlane(r,[0,this.hy,0],[0,1,0]);if(p){held.lift=1;held.at[0]=clamp(p[0]+this.off[0],-LX/2+1,LX/2-1);held.at[2]=clamp(p[2]+this.off[2],-LZ/2+.8,LZ/2-.8)}}else at=cast(r)||at},
    up(){if(held){held.lift=0;held=null}at=null;last=null},
    tap(r,p){if(p||hit(r))return false;const q=cast(r);if(q){if(tool==='castle')castle(q[0],q[2]);else if(tool==='pour')for(let i=0;i<5;i++)pour(q[0],q[2],.12);else dig(q[0],q[2],.5)}return true},
    step(dt){if(at&&moved){if(tool==='castle'){if(!last||hypot(at[0]-last[0],at[2]-last[2])>1.75){castle(at[0],at[2]);last=at}}else{const a=last||at,n=max(1,Math.ceil(hypot(at[0]-a[0],at[2]-a[2])/.3));for(let i=1;i<=n;i++){const x=mix(a[0],at[0],i/n),z=mix(a[2],at[2],i/n);tool==='dig'?dig(x,z,.17):pour(x,z,.075)}last=at}}
      if(box0){slump();remesh(max(0,box0[2]-1),min(NZ,box0[3]+1));active-=dt;if(active<0)box0=null}
      for(const t of toys){const y=h(t.at[0],t.at[2])-.03;if(t.lift){t.at[1]=mix(t.at[1],y+1.7,min(1,dt*12));t.vy=0;t.fell=1}else if(t.at[1]>y+.02){t.vy-=26*dt;t.at[1]+=t.vy*dt;if(t.at[1]<=y){t.at[1]=y;if(t.fell&&t.vy<-3)dig(t.at[0],t.at[2],.16,1.1);t.fell=0;t.vy=0}}else{t.at[1]=mix(t.at[1],y,min(1,dt*14));t.vy=0}
        const e=.5,n=t.lift?[0,1,0]:norm([(h(t.at[0]-e,t.at[2])-h(t.at[0]+e,t.at[2]))*.6,1,(h(t.at[0],t.at[2]-e)-h(t.at[0],t.at[2]+e))*.6]),q=qmul(qto([0,1,0],n),qaxis(0,1,0,t.lift?cam.yaw:t.yaw));if(t.lift)t.yaw=cam.yaw;const s=q.reduce((a,v,i)=>a+v*t.q[i],0)<0?-1:1;t.q=qnorm(t.q.map((v,i)=>mix(v,q[i]*s,min(1,dt*12))))}},
    draw(){put(mesh,xf([0,0,0]),C.sand,2);const w=.55;for(const s of[1,-1]){put(box(LX+w*2+.5,1.9,w,.06),xf([0,-.25,s*(LZ/2+w/2)]),C.red);put(box(w,1.9,LZ+.1,.06),xf([s*(LX/2+w/2),-.25,0]),C.red);for(const x of[-1,1])put(box(2.3,.22,2.3,.06),xf([x*(LX/2-.1),.82,s*(LZ/2-.1)]),C.yellow)}
      for(const t of toys){if(!t.p){putThing(t.id,add(t.at,[0,-.05,0]),t.q,1.7);continue}const p=add(t.at,qrot(t.q,[0,t.tw/2,0])),i=inkOn(t.c);put(box(t.w,t.tw,1.1,.07),xf(p,t.q),t.c);printOn(t.p.word,p,t.q,'front',[0,0,.562],t.w*.92,t.tw*.86,i);printOn(t.p.word,p,t.q,'back',[0,0,-.562],t.w*.92,t.tw*.86,i);putThing(t.p.id,add(t.at,qrot(t.q,[0,t.tw,0])),t.q,2.05)}},
    pick(r){const t=hit(r);return t&&t.o.p}}
})());
