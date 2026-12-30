/* 1 PILE: foam blocks fall into a heap. Grab one and throw it. Every block is a cluster of small balls held in shape. */
OPT.push((()=>{
  const R=.25,CELL=.5,NX=40,NY=40,NZ=40,head=new Int32Array(NX*NY*NZ);let X,P,V,nxt,own,n=0,bodies=[],grab=null,lim=[6.4,4.4];
  const stairs=[[-1.5,-1],[1.5,-1],[1.5,-.5],[.5,-.5],[.5,0],[-.5,0],[-.5,.5],[-1.5,.5]];
  const F={
    bar:{o:rect(3,1),d:1,txt:[0,0,2.7,.72]}, slab:{o:rect(4,1),d:.5,txt:[0,0,3.6,.76]}, big:{o:rect(2.5,1.5),d:1,txt:[0,0,2.2,.9]},
    arch:{o:[[-1.5,-1],[-1,-1],...arc(0,-.75,.8,PI,0,14),[1,-1],[1.5,-1],[1.5,1],[-1.5,1]],d:1,txt:[0,.52,2.6,.62]},
    stair:{o:stairs,d:1,txt:[0,-.74,2.8,.46]}, wedge:{o:[[-1.5,-1],[1.5,-1],[1.5,-.7],[-1,1],[-1.5,1]],d:1,txt:[-.35,-.6,2.1,.6]},
    cube:{o:rect(1,1),d:1}, plank:{o:rect(3,.5),d:.5}, stick:{o:rect(.5,2.5),d:.5}, disc:{o:arc(0,0,.75,0,TAU*.955,22),d:.5}, small:{o:[[-.5,-.5],[.5,-.5],[.5,-.3],[-.3,.5],[-.5,.5]],d:1}, ell:{o:[[-1,-1],[1,-1],[1,-.5],[-.5,-.5],[-.5,1],[-1,1]],d:.5}};
  const inside=(o,x,y)=>{let c=false;for(let i=0,j=o.length-1;i<o.length;j=i++){const a=o[i],b=o[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const pts=f=>{const xs=f.o.map(p=>p[0]),ys=f.o.map(p=>p[1]),r=[];for(let x=min(...xs)+R;x<max(...xs);x+=.5)for(let y=min(...ys)+R;y<max(...ys);y+=.5)for(let z=-f.d/2+R;z<f.d/2;z+=.5)if(inside(f.o,x+1e-4,y+1e-4))r.push([x,y,z]);return r};
  const kinds={parkour:'arch',skateparks:'slab',games:'bar',tools:'big',playgrounds:'arch',movies:'bar',installations:'slab',inflatables:'big',sculptures:'big',about:'bar',teaching:'bar'};
  function put1(kind,c,proj,i){const f=F[kind];f.m??=extrude(f.o,f.d,.06);f.p??=pts(f);const mean=f.p.reduce((a,b)=>add(a,b),[0,0,0]).map(v=>v/f.p.length);
    bodies.push({f,c,proj,i0:0,rest:f.p.map(p=>sub(p,mean)),mean,q:qeul(rnd(-.4,.4),rnd(-.7,.7),rnd(-.6,.6)),c0:[rnd(-lim[0]*.55,lim[0]*.55),2+i*.95,rnd(-1.8,1.8)]})}
  function build(){bodies=[];grab=null;const w=innerWidth/innerHeight;lim=w<.8?[3.4,4]:[6.4,4.2];
    const cols=['white','blue','red','black','green','orange','pink','white','blue','red','sky','violet','black','white'],ex=['cube','plank','disc','small','cube','ell','stick','cube','disc','small','plank','cube'];
    const all=PROJ.map(p=>[kinds[p.id],colorOn(p,C.yellow),p]).concat(ex.map((k,i)=>[k,C[cols[i]],null]));all.sort((a,b)=>(!!a[2])-(!!b[2])+rnd(-.9,.9));all.forEach((a,i)=>put1(...a,i));
    n=bodies.reduce((s,b)=>s+b.rest.length,0);X=new Float32Array(n*3);P=new Float32Array(n*3);V=new Float32Array(n*3);nxt=new Int32Array(n);own=new Int32Array(n);let k=0;
    bodies.forEach((b,bi)=>{b.i0=k;b.rest.forEach(r=>{const p=add(b.c0,qrot(b.q,r));X.set(p,k*3);own[k++]=bi});b.c1=b.c0})}
  const cellOf=i=>{const a=clamp((P[i*3]+10)/CELL|0,0,NX-1),b=clamp(P[i*3+1]/CELL|0,0,NY-1),c=clamp((P[i*3+2]+10)/CELL|0,0,NZ-1);return a+NX*(b+NY*c)};
  function match(b,h){const m=b.rest.length;let cx=0,cy=0,cz=0;for(let k=b.i0;k<b.i0+m;k++){cx+=P[k*3];cy+=P[k*3+1];cz+=P[k*3+2]}cx/=m;cy/=m;cz/=m;
    let a=[0,0,0],d=[0,0,0],e=[0,0,0];b.rest.forEach((r,j)=>{const k=(b.i0+j)*3,x=P[k]-cx,y=P[k+1]-cy,z=P[k+2]-cz;a[0]+=x*r[0];a[1]+=y*r[0];a[2]+=z*r[0];d[0]+=x*r[1];d[1]+=y*r[1];d[2]+=z*r[1];e[0]+=x*r[2];e[1]+=y*r[2];e[2]+=z*r[2]});
    for(let it=0;it<3;it++){const M=xf([0,0,0],b.q),u=[M[0],M[1],M[2]],v=[M[4],M[5],M[6]],w=[M[8],M[9],M[10]],o=add(add(cross(u,a),cross(v,d)),cross(w,e)),s=1/(abs(dot(u,a)+dot(v,d)+dot(w,e))+1e-6),l=len(o)*s;if(l<1e-6)break;const ax=norm(o);b.q=qnorm(qmul(qaxis(...ax,l),b.q))}
    b.c1=[cx,cy,cz];b.rest.forEach((r,j)=>{const k=(b.i0+j)*3,p=qrot(b.q,r);P[k]=cx+p[0];P[k+1]=cy+p[1];P[k+2]=cz+p[2]})}
  const qofM=m=>{const t=m[0]+m[5]+m[10];if(t>0){const s=sqrt(t+1)*2;return[(m[6]-m[9])/s,(m[8]-m[2])/s,(m[1]-m[4])/s,s/4]}const i=m[0]>m[5]&&m[0]>m[10]?0:m[5]>m[10]?1:2,j=(i+1)%3,k=(i+2)%3,s=sqrt(1+m[i*5]-m[j*5]-m[k*5])*2,q=[0,0,0,0];q[i]=s/4;q[j]=(m[i*4+j]+m[j*4+i])/s;q[k]=(m[i*4+k]+m[k*4+i])/s;q[3]=(m[j*4+k]-m[k*4+j])/s;return q};
  function sub1(h){
    if(grab&&bodies[grab.b].proj){/* a named block floats up to you and turns its word to face you, from whichever side is nearer */
      const b=bodies[grab.b],f=norm(sub(cam.eye,b.c1)),x=norm(cross([0,1,0],f)),y=cross(f,x),M=basis(x,y,f,[0,0,0]);let best=null;for(const flip of[0,PI]){let e=qmul(qmul(qofM(M),qaxis(0,1,0,flip)),qinv(b.q));if(e[3]<0)e=e.map(v=>-v);if(!best||e[3]>best[3])best=e}
      const a=2*Math.acos(min(1,best[3])),ax=norm([best[0],best[1],best[2]]),w=mul(ax,min(a*11,13)),to=mul(sub(grab.to,b.c1),13),l=len(to),v=mul(to,l>26?26/l:1);for(let k=b.i0;k<b.i0+b.rest.length;k++){const r=[X[k*3]-b.c1[0],X[k*3+1]-b.c1[1],X[k*3+2]-b.c1[2]],s=cross(w,r);for(let d=0;d<3;d++)V[k*3+d]=mix(V[k*3+d],v[d]+s[d],.4)}}
    else if(grab){const b=bodies[grab.b],m=b.rest.length,to=mul(sub(grab.to,add(b.c1,qrot(b.q,grab.off))),14);const l=len(to),cap=l>26?26/l:1;for(let k=b.i0;k<b.i0+m;k++)for(let a=0;a<3;a++)V[k*3+a]=mix(V[k*3+a],to[a]*cap,.3)}
    for(let i=0;i<n;i++){const k=i*3;V[k+1]-=(grab&&own[i]===grab.b?0:20)*h;for(let a=0;a<3;a++){V[k+a]*=.999;P[k+a]=X[k+a]+V[k+a]*h}}
    for(let it=0;it<2;it++){head.fill(-1);for(let i=0;i<n;i++){const c=cellOf(i);nxt[i]=head[c];head[c]=i}
      for(let i=0;i<n;i++){const k=i*3,a=clamp((P[k]+10)/CELL|0,0,NX-1),b=clamp(P[k+1]/CELL|0,0,NY-1),c=clamp((P[k+2]+10)/CELL|0,0,NZ-1);
        for(let x=max(0,a-1);x<=min(NX-1,a+1);x++)for(let y=max(0,b-1);y<=min(NY-1,b+1);y++)for(let z=max(0,c-1);z<=min(NZ-1,c+1);z++)for(let j=head[x+NX*(y+NY*z)];j>=0;j=nxt[j]){if(j<=i||own[j]===own[i])continue;const l=j*3,dx=P[k]-P[l],dy=P[k+1]-P[l+1],dz=P[k+2]-P[l+2],d2=dx*dx+dy*dy+dz*dz;if(d2>=.25||d2<1e-9)continue;const d=sqrt(d2),pen=.5-d,s=pen*.5/d,ux=dx/d,uy=dy/d,uz=dz/d;
          let tx=(P[k]-X[k])-(P[l]-X[l]),ty=(P[k+1]-X[k+1])-(P[l+1]-X[l+1]),tz=(P[k+2]-X[k+2])-(P[l+2]-X[l+2]);const q=tx*ux+ty*uy+tz*uz;tx-=q*ux;ty-=q*uy;tz-=q*uz;const tl=hypot(tx,ty,tz),f=tl>1e-7?min(.5,pen*.6/tl)*.5:0;
          P[k]+=dx*s-tx*f;P[k+1]+=dy*s-ty*f;P[k+2]+=dz*s-tz*f;P[l]-=dx*s-tx*f;P[l+1]-=dy*s-ty*f;P[l+2]-=dz*s-tz*f}}
      for(let i=0;i<n;i++){const k=i*3;if(P[k+1]<R){P[k+1]=R;P[k]-=(P[k]-X[k])*.6;P[k+2]-=(P[k+2]-X[k+2])*.6}for(const[a,L]of[[0,lim[0]],[2,lim[1]]])if(abs(P[k+a])>L)if(!(grab&&grab.near&&own[i]===grab.b))P[k+a]=mix(P[k+a],sign(P[k+a])*L,.25)}
      for(const b of bodies)match(b,h)}
    for(let k=0;k<n*3;k++){V[k]=clamp((P[k]-X[k])/h,-30,30);if(abs(V[k])<.05)V[k]*=.8;X[k]=P[k]}}
  const org=b=>sub(b.c1,qrot(b.q,b.mean));
  const hit=r=>{let best=null;bodies.forEach((b,i)=>{const xs=b.f.o.map(p=>p[0]),ys=b.f.o.map(p=>p[1]),h=[max(...xs),max(...ys),b.f.d/2],t=hitBox(r,org(b),b.q,h);if(t&&(!best||t.t<best.t))best={...t,b:i}});return best};
  return{id:'pile',n:'1',name:'Pile',bg:'#ffd000',font:'Chiki',hint:'Grab a block and throw it. Click one with a word to open it.',touchHint:'Grab a block and throw it. Tap one with a word to open it.',
    cam:{pitch:.42,dist:15,need:13.5,tgt:[0,1.6,0]},shadow:11,cursor:'grab',tools:[{label:'Drop them again',do:build}],
    init(){build();this.w=innerWidth},enter(){if(innerWidth/innerHeight<.8)cam.need=8.4},step(dt){for(let i=0;i<5;i++)sub1(dt/5)},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);for(const b of bodies){const p=org(b);put(b.f.m,xf(p,b.q),b.c);if(b.proj){const t=b.f.txt,z=b.f.d/2+.012;printOn(b.proj.word,p,b.q,'front',[t[0],t[1],z],t[2],t[3],inkOn(b.c));printOn(b.proj.word,p,b.q,'back',[t[0],t[1],-z],t[2],t[3],inkOn(b.c))}}},
    pick(r){const t=hit(r);return t&&bodies[t.b].proj},
    down(r){const t=hit(r);if(!t)return false;const b=bodies[t.b],p=add(r.o,r.d,t.t);if(b.proj){grab={b:t.b,near:t.t};this.drag(r);return true}grab={b:t.b,off:qrot(qinv(b.q),sub(p,b.c1)),n:norm([r.d[0],0,r.d[2]]),at:p,to:p};return true},
    drag(r){if(!grab)return;if(grab.near){const p=add(r.o,r.d,min(grab.near,cam.d*.66));grab.to=[clamp(p[0],-lim[0]-2,lim[0]+2),clamp(p[1],.7,9),p[2]];return}const p=onPlane(r,grab.at,grab.n);if(p)grab.to=[clamp(p[0],-lim[0],lim[0]),clamp(p[1],.4,9),clamp(p[2],-lim[1],lim[1])]},
    up(){grab=null}}
})());
