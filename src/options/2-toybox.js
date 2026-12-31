/* TOY BOX: a toy box shakes itself empty. Throw the toys about; click one and it stands up on a stack of its projects.
   Every toy is a cluster of small balls held in shape. */
OPT.push((()=>{
  const R=.25,CELL=.5,NX=52,NY=44,NZ=44,HX=13,HZ=11,head=new Int32Array(NX*NY*NZ);let X,P,V,nxt,own,n=0,bodies=[],grab=null,lim=[8,4.6],G,toys,t0=0,wob=0,lbox;
  const F={cube:{o:rect(1,1),d:1},plank:{o:rect(3,.5),d:.5},stick:{o:rect(.5,2.5),d:.5},disc:{o:arc(0,0,.75,0,TAU*.955,22),d:.5},small:{o:[[-.5,-.5],[.5,-.5],[.5,-.3],[-.3,.5],[-.5,.5]],d:1},ell:{o:[[-1,-1],[1,-1],[1,-.5],[-.5,-.5],[-.5,1],[-1,1]],d:.5}};
  const inside=(o,x,y)=>{let c=false;for(let i=0,j=o.length-1;i<o.length;j=i++){const a=o[i],b=o[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const pts=f=>{const xs=f.o.map(p=>p[0]),ys=f.o.map(p=>p[1]),r=[];for(let x=min(...xs)+R;x<max(...xs);x+=.5)for(let y=min(...ys)+R;y<max(...ys);y+=.5)for(let z=-f.d/2+R;z<f.d/2;z+=.5)if(inside(f.o,x+1e-4,y+1e-4))r.push([x,y,z]);return r};
  const SC=1.55,HT=2.3;/* a toy's own ball cluster: its base block, then a smaller column for the model */
  const tp=(()=>{const r=[];for(const x of[-1,-.5,0,.5,1])for(const z of[-.38,.38])r.push([x,.25,z]);for(const y of[.8,1.3,1.85])for(const x of[-.48,0,.48])r.push([x,y,0]);return r})();
  function put1(b,i){const p=b.toy?tp:(b.f.m??=extrude(b.f.o,b.f.d,.06),b.f.p??=pts(b.f)),mean=p.reduce((a,c)=>add(a,c),[0,0,0]).map(v=>v/p.length);bodies.push({...b,rest:p.map(q=>sub(q,mean)),mean,q:qeul(rnd(-1,1),rnd(-1,1),rnd(-1,1)),c0:[rnd(-1.1,1.1),13+i*1.5,rnd(-1,1)]})}
  function build(){bodies=[];grab=null;t0=0;const w=innerWidth/innerHeight;lim=w<.8?[3.9,6.6]:[8.4,4.4];const all=toys.map(t=>({toy:t})).concat(['cube','plank','disc','small','cube','ell','stick','cube','disc','small'].map((k,i)=>({f:F[k],c:C[['white','red','black','yellow','orange','white','pink','black','lime','white'][i]]})));all.sort(()=>rnd()-.5);all.forEach(put1);
    n=bodies.reduce((s,b)=>s+b.rest.length,0);X=new Float32Array(n*3);P=new Float32Array(n*3);V=new Float32Array(n*3);nxt=new Int32Array(n);own=new Int32Array(n);let k=0;bodies.forEach((b,bi)=>{b.i0=k;b.rest.forEach(r=>{X.set(add(b.c0,qrot(b.q,r)),k*3);own[k++]=bi});b.c1=b.c0})}
  function match(b){const m=b.rest.length;let cx=0,cy=0,cz=0;for(let k=b.i0;k<b.i0+m;k++){cx+=P[k*3];cy+=P[k*3+1];cz+=P[k*3+2]}cx/=m;cy/=m;cz/=m;let a=[0,0,0],d=[0,0,0],e=[0,0,0];b.rest.forEach((r,j)=>{const k=(b.i0+j)*3,x=P[k]-cx,y=P[k+1]-cy,z=P[k+2]-cz;for(const[v,i]of[[a,0],[d,1],[e,2]]){v[0]+=x*r[i];v[1]+=y*r[i];v[2]+=z*r[i]}});
    for(let it=0;it<3;it++){const M=xf([0,0,0],b.q),u=[M[0],M[1],M[2]],v=[M[4],M[5],M[6]],w=[M[8],M[9],M[10]],o=add(add(cross(u,a),cross(v,d)),cross(w,e)),s=1/(abs(dot(u,a)+dot(v,d)+dot(w,e))+1e-6),l=len(o)*s;if(l<1e-6)break;b.q=qnorm(qmul(qaxis(...norm(o),l),b.q))}
    b.c1=[cx,cy,cz];b.rest.forEach((r,j)=>{const k=(b.i0+j)*3,p=qrot(b.q,r);P[k]=cx+p[0];P[k+1]=cy+p[1];P[k+2]=cz+p[2]})}
  /* pull a body to a place and turn it upright to face yaw */
  function hold(b,to,yaw,g=13){let e=qmul(yawOf(yaw),qinv(b.q));if(e[3]<0)e=e.map(v=>-v);const a=2*Math.acos(min(1,e[3])),w=mul(norm([e[0],e[1],e[2]]),min(a*11,13)),d=mul(sub(to,b.c1),g),l=len(d),v=mul(d,l>26?26/l:1);for(let k=b.i0;k<b.i0+b.rest.length;k++){const s=cross(w,[X[k*3]-b.c1[0],X[k*3+1]-b.c1[1],X[k*3+2]-b.c1[2]]);for(let i=0;i<3;i++)V[k*3+i]=mix(V[k*3+i],v[i]+s[i],.4)}}
  function sub1(h){const inn=G.inn,ib=inn?bodies.findIndex(b=>b.toy===inn):-1,gb=grab?bodies[grab.b]:null,tall=inn?liftUp(inn)*SC:0;
    if(inn)hold(bodies[ib],add(inn.pos,[0,tall+HT*.36,0]),0);if(gb&&grab.b!==ib){if(gb.toy)hold(gb,grab.to,atan2(cam.eye[0]-gb.c1[0],cam.eye[2]-gb.c1[2]));else{const to=mul(sub(grab.to,add(gb.c1,qrot(gb.q,grab.off))),14),l=len(to),c=l>26?26/l:1;for(let k=gb.i0;k<gb.i0+gb.rest.length;k++)for(let a=0;a<3;a++)V[k*3+a]=mix(V[k*3+a],to[a]*c,.3)}}
    for(let i=0;i<n;i++){const k=i*3,f=own[i]===ib||grab&&own[i]===grab.b;V[k+1]-=(f?0:20)*h;for(let a=0;a<3;a++){V[k+a]*=.999;P[k+a]=X[k+a]+V[k+a]*h}}
    const cx=k=>clamp((P[k]+HX)/CELL|0,0,NX-1),cy=k=>clamp(P[k+1]/CELL|0,0,NY-1),cz=k=>clamp((P[k+2]+HZ)/CELL|0,0,NZ-1);
    for(let it=0;it<2;it++){head.fill(-1);for(let i=0;i<n;i++){const k=i*3,c=cx(k)+NX*(cy(k)+NY*cz(k));nxt[i]=head[c];head[c]=i}
      for(let i=0;i<n;i++){const k=i*3,a=cx(k),b=cy(k),c=cz(k);for(let x=max(0,a-1);x<=min(NX-1,a+1);x++)for(let y=max(0,b-1);y<=min(NY-1,b+1);y++)for(let z=max(0,c-1);z<=min(NZ-1,c+1);z++)for(let j=head[x+NX*(y+NY*z)];j>=0;j=nxt[j]){if(j<=i||own[j]===own[i])continue;const l=j*3,dx=P[k]-P[l],dy=P[k+1]-P[l+1],dz=P[k+2]-P[l+2],d2=dx*dx+dy*dy+dz*dz;if(d2>=.25||d2<1e-9)continue;const d=sqrt(d2),pen=.5-d,s=pen*.5/d,ux=dx/d,uy=dy/d,uz=dz/d;
          let tx=(P[k]-X[k])-(P[l]-X[l]),ty=(P[k+1]-X[k+1])-(P[l+1]-X[l+1]),tz=(P[k+2]-X[k+2])-(P[l+2]-X[l+2]);const q=tx*ux+ty*uy+tz*uz;tx-=q*ux;ty-=q*uy;tz-=q*uz;const tl=hypot(tx,ty,tz),f=tl>1e-7?min(.5,pen*.6/tl)*.5:0;P[k]+=dx*s-tx*f;P[k+1]+=dy*s-ty*f;P[k+2]+=dz*s-tz*f;P[l]-=dx*s-tx*f;P[l+1]-=dy*s-ty*f;P[l+2]-=dz*s-tz*f}}
      for(let i=0;i<n;i++){const k=i*3;if(P[k+1]<R){P[k+1]=R;P[k]-=(P[k]-X[k])*.6;P[k+2]-=(P[k+2]-X[k+2])*.6}if(P[k+1]<9)for(const[a,L]of[[0,lim[0]],[2,lim[1]]])if(abs(P[k+a])>L)P[k+a]=mix(P[k+a],sign(P[k+a])*L,.25);
        /* the stack shoulders everything else aside, and so does whatever stands in front of it */
        if(inn&&inn.up>0&&own[i]!==ib){const x=P[k]-inn.pos[0],z=P[k+2]-inn.pos[2],w=SW*SC/2+.35;if(abs(x)<w&&z>-1&&z<5&&P[k+1]<tall+3){if(z<-.2||w-abs(x)>z+1)P[k+2]=mix(P[k+2],inn.pos[2]-1.05,.12);else P[k]=mix(P[k],inn.pos[0]+sign(x||1)*w,.12)}}}
      for(const b of bodies)match(b)}
    for(let k=0;k<n*3;k++){V[k]=clamp((P[k]-X[k])/h,-30,30);if(abs(V[k])<.05)V[k]*=.8;X[k]=P[k]}}
  const org=b=>sub(b.c1,qrot(b.q,b.mean));
  const hit=r=>{let best=null;bodies.forEach((b,i)=>{let t;if(b.toy)t=hitBox(r,add(org(b),qrot(b.q,[0,1.05,0])),b.q,[1.3,1.1,.65]);else{const xs=b.f.o.map(p=>p[0]),ys=b.f.o.map(p=>p[1]);t=hitBox(r,org(b),b.q,[max(...xs),max(...ys),b.f.d/2])}if(t&&(!best||t.t<best.t))best={...t,b:i}});return best};
  const o={id:'toybox',name:'Toy Box',bg:'#1746ff',ink:'#fff',font:'N6',fs:.84,shadow:13,tint:[.55,.5,.75],
    intro:(t,c)=>`Throw the toys around. ${c} one to see its projects, or ${t?'swipe up':'scroll'} to go through them all.`,more:[{label:()=>G.inn||G.roam?'':'Tip it out again',do(){build()}}],
    init(){toys=PROJ.map(p=>toy(p.id,[0,0,0],0,SC));lbox=lathe([[0,0],[2.6,0],[3,.3],[3,5.2],[2.7,5.2],[2.7,.4],[0,.4]],36);
      G=o.G=rig({stops:()=>[{name:'All of them',p:[0,10.5,15],t:[0,1,0],w:innerWidth/innerHeight<.8?10.5:18}],toys,steps:true,box:[[-16,.6,-14],[16,16,20]],hit:(t,r)=>{if(t===G.inn)return hitToy(t,r);const h=hit(r);return h&&bodies[h.b].toy===t?{t:h.t,toy:t}:null},onEnter(t){const b=bodies.find(b=>b.toy===t);t.pos=[clamp(b.c1[0],-lim[0]+2.2,lim[0]-2.2),0,clamp(b.c1[2],-lim[1]+1.2,lim[1]-1.6)]}});scene(o,G);build()},
    down(r){const t=hit(r);if(G.inn||G.roam||!t)return G.down(r);const b=bodies[t.b],p=add(r.o,r.d,t.t),m=norm([r.d[0],-.35,r.d[2]]);grab=b.toy?{b:t.b,mid:sub(b.c1,p),n:m,at:p,to:b.c1.slice()}:{b:t.b,off:qrot(qinv(b.q),sub(p,b.c1)),n:m,at:p,to:p};return true},
    drag(r,dx,dy){if(!grab)return G.drag(r,dx,dy);let p=onPlane(r,grab.at,grab.n);if(p&&grab.mid)p=add(p,grab.mid);if(p)grab.to=[clamp(p[0],-lim[0],lim[0]),clamp(p[1],.4,9),clamp(p[2],-lim[1],lim[1])]},up(){grab=null},
    step(dt){t0+=dt;for(let i=0;i<5;i++)sub1(dt/5);for(const b of bodies)if(b.toy&&b.toy!==G.inn){if(b.toy.up<.02)b.toy.pos=[b.c1[0],0,b.c1[2]]}},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);/* a rug, bitten at the edge */for(let i=0;i<22;i++){const a=i/22*TAU,rx=lim[0]+.9,rz=lim[1]+.9;put(S.drum,xf([cos(a)*rx,.0,sin(a)*rz],Q0,[2.5,.05,2.5]),i%2?C.white:C.black)}put(S.drum,xf([0,.015,0],Q0,[lim[0]*2+2.2,.07,lim[1]*2+2.2]),C.yellow);
      /* the box: hangs upside down, shakes, then drops itself in the corner */
      const e=smooth(3.4,4.5,t0),bn=e<1?0:exp(-(t0-4.5)*4)*abs(sin((t0-4.5)*11))*.7,sh=(1-e)*sin(t0*31)*.12;const p=lerp3([sh,14.8,sh],[-lim[0]*.55,2.9+bn,-lim[1]-3.7],e),q=qmul(yawOf(e*.5),qaxis(1,0,0,PI-e*1.35));put(lbox,xf(p,q),C.red,.2);for(let i=0;i<3;i++)put(S.drum,xf(add(p,qrot(q,[0,1.1+i*1.4,0])),q,[6.12,.34,6.12]),i%2?C.white:C.black);
      for(const b of bodies){const p=org(b);if(!b.toy){put(b.f.m,xf(p,b.q),b.c);continue}if(b.toy.up>.01){b.toy.pos[1]=0;drawRows(b.toy)}drawTop(b.toy,p,b.q,SC)}}};
  return o})());
