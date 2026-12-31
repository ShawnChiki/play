/* PINUP: how the pegboard is dressed. Two big prints stay put. A few small ones, cut to different shapes, turn over to show the projects of whatever
   you are looking at. Also the big cutting mat and the scissors. */
const CUTS=(()=>{const c=(n,f)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,r=f(a,i);return[cos(a)*r,sin(a)*r]});return{
  circle:c(36,()=>.5),blob:c(44,a=>.44+.05*sin(a*3+.6)+.022*sin(a*5)),hex:c(6,()=>.52),star:c(24,(a,i)=>i%2?.41:.52),
  arch:[[-.42,-.5],[.42,-.5],[.42,.1],...c(24,()=>.42).filter(p=>p[1]>.01).map(([x,y])=>[x,y+.08]),[-.42,.1]],
  house:[[-.44,-.5],[.44,-.5],[.44,.14],[0,.52],[-.44,.14]],torn:[[-.5,-.46],[-.2,-.5],[.15,-.47],[.5,-.5],[.48,-.1],[.5,.2],[.47,.5],[.1,.46],[-.2,.5],[-.49,.47],[-.46,.1]]}})();
const cutCard=k=>memo['cut'+k]||(memo['cut'+k]=extrude(CUTS[k],1,.0));
/* spots: [middle x, middle y, size, tilt, shape]. z0: the wall */
function pinUp(o,spots,z0){const slots=spots.map(([x,y,h,a,cut],i)=>{const pol=cut==='polaroid',rc=cut==='rect',w=pol?h*.84:h,P=rc||pol?rect(1,1):CUTS[cut],k=pol?w-.16:rc?h-.14:h*.94,oy=pol?(h-k)/2-.09:0,p=[0,oy,.013],n=[0,0,1],c=[.5,.5,0],ix=[];for(const[u,v]of P){p.push(u*k,v*k+oy,.013);n.push(0,0,1);c.push(.5+clamp(u,-.495,.495),.5+clamp(v,-.495,.495),0)}for(let j=0;j<P.length;j++)ix.push(0,1+j,1+(j+1)%P.length);const m=new Mesh(p,n,c,ix);meshes.splice(meshes.indexOf(m),1);
      /* what holds it up stays on the wall while the picture turns */const Q=qaxis(0,0,1,a),at=(u,v,d)=>add([x,y,z0+.05],qrot(Q,[u,v,d])),T=C[['yellow','pink','sky','lime','orange','violet','red'][i%7]];if(i%3===0)o.push([S.cube,xf(at(0,h/2,.05),qmul(Q,qaxis(0,0,1,.12)),[.72,.21,.012]),T,0]);else o.push([S.dot,xf(at(0,h/2-.13,.1),Q0,.17),T,.5]);
      return{x,y,w,h,a,Q,cut,m,flat:rc||pol,it:null,next:null,k:1,wait:0}});
  return{slots,free(){for(const s of slots)s.m.free()},draw(L,z){slots.forEach((s,i)=>{const want=L[i];if(want&&s.k>=1)s.next=want;if(!s.it)s.it=s.next;if(s.next)wake(image(s.next.img));
      /* over it goes, one after another, once the new picture has arrived */if(s.next!==s.it&&s.k>=1&&image(s.next.img).ok&&s.wait++>i*5){s.k=0;s.wait=0;s.sw=0}if(s.k<1){s.k=min(1,s.k+1/34);if(s.k>=.5&&!s.sw){s.it=s.next;s.sw=1}}
      const e=s.k<1?s.k*s.k*(3-2*s.k):1,t=s.k<1?(e<.5?e*PI:(e-1)*PI):0,q=qmul(s.Q,yawOf(t)),p=[s.x,s.y,z+.06+abs(sin(t))*s.w*.5],white=hex('#fbfaf6');if(s.flat)put(S.cube,xf(p,q,[s.w,s.h,.02]),white);else put(cutCard(s.cut),xf(p,q,[s.w*1.05,s.h*1.05,.02]),white);if(s.it)pic(image(s.it.img),xf(p,q),.006,s.m)})}}}

/* ---------- the big cutting mat ---------- */
function bigMat(w,d){return pattern(2048,(x,n)=>{const X=u=>u/w*n,Y=v=>v/d*n,g='#0d6b45',L='rgba(214,246,222,';x.translate(0,n);x.scale(1,-1);x.fillStyle=g;x.fillRect(0,0,n,n);const m=.55,W=floor(w-2*m),D=floor(d-2*m),ox=(w-W)/2,oy=(d-D)/2,line=(a,b,c,e,t,al)=>{x.strokeStyle=L+al+')';x.beginPath();x.moveTo(X(a),Y(b));x.lineTo(X(c),Y(e));x.lineWidth=t;x.stroke()};
    for(let i=0;i<=W*4;i++)line(ox+i/4,oy,ox+i/4,oy+D,i%4?1.3:3.2,i%4?(i%2?.1:.2):.55);for(let i=0;i<=D*4;i++)line(ox,oy+i/4,ox+W,oy+i/4,i%4?1.3:3.2,i%4?(i%2?.1:.2):.55);
    /* the angles printed across it */for(const[a,b,c,e]of[[0,D,D,0],[W,D,W-D,0],[0,D,W,D-W*Math.tan(PI/6)]])line(ox+a,oy+b,ox+c,oy+max(0,e),3,.5);x.strokeStyle=L+'.5)';x.lineWidth=3;x.beginPath();x.ellipse(X(ox+W-4),Y(oy+4),X(3),Y(3),0,0,TAU);x.stroke();x.lineWidth=9;x.strokeStyle=L+'.8)';x.strokeRect(X(ox),Y(oy),X(W),Y(D));
    x.fillStyle=L+'.9)';x.textAlign='center';x.textBaseline='middle';const num=(s,u,v)=>{x.save();x.translate(X(u),Y(v));x.scale(n/w/100,n/d/100);x.font='700 30px system-ui,Arial,sans-serif';x.fillText(s,0,0);x.restore()};for(let i=0;i<=W;i++){num(i,ox+i,oy+D+.27);num(i,ox+i,oy-.24)}for(let i=1;i<D;i++){num(D-i,ox-.28,oy+i);num(D-i,ox+W+.28,oy+i)}
    /* old knife marks */const r=seeded(9);for(let i=0;i<90;i++){const a=r()*w,b=r()*d,t=r()*TAU,l=.3+r()*1.8;x.strokeStyle=r()<.5?'rgba(4,44,28,.35)':'rgba(190,235,205,.22)';x.lineWidth=1.4;x.beginPath();x.moveTo(X(a),Y(b));x.lineTo(X(a+cos(t)*l),Y(b+sin(t)*l));x.stroke()}})}

/* ---------- scissors, lying flat. e: how far open. snip them by tapping ---------- */
function scissors(at,e){const st=hex('#d5dae2'),M=memo.blade||(memo.blade=extrude([[-.11,-.2],[.1,-.2],[.12,.3],[.02,1.95],[-.07,1.95],[-.12,.4]],.035,.012)),H=memo.grip||(memo.grip=gridMesh((u,v)=>{const a=u*TAU,b=v*TAU,r=.085;return[(.31+r*cos(b))*cos(a),(.44+r*cos(b))*sin(a),.8*r*sin(b)]},40,10,()=>[1,1,1],true,true));
  for(const s of[-1,1]){const B=mmul(at,xf([0,0,s*.02],qaxis(0,0,1,s*e))),q=(m,p,Q,k,c,g)=>put(m,mmul(B,xf(p,Q,k)),c,g);q(M,[s*.02,0,0],s>0?Q0:qaxis(0,1,0,PI),1,st,.75);q(S.cube,[-s*.12,-.42,0],qaxis(0,0,1,-s*.32),[.17,.6,.12],C.orange,.35);q(H,[-s*.36,-1.02,.0],qaxis(0,0,1,-s*.2),1,C.orange,.35)}put(S.drum,mmul(at,xf([0,0,.05],qaxis(1,0,0,PI/2),[.17,.06,.17])),hex('#8b919b'),.7)}
