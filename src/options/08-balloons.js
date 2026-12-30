/* 8 BALLOONS: each category is a balloon living in up to eight dimensions, one for every quality in the work.
   You see the 3D slice of it. Turning through a hidden dimension makes balloons swell, shrink and pass through each other.
   The beads are projects, sitting at their own qualities, so a bead inside two balloons belongs with both. */
OPT.push((()=>{
  let D=5,B=[],P=[],R=[],fix=null,spin=[0,0];const N=8,RAD=2.05,SC=2.3;
  const ident=()=>Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>+(i===j)));
  const turn=(a,b,t)=>{const c=cos(t),s=sin(t);for(let j=0;j<N;j++){const x=R[a][j],y=R[b][j];R[a][j]=c*x-s*y;R[b][j]=s*x+c*y}};
  const see=v=>{const o=[];for(let i=0;i<N;i++){let s=0;for(let j=0;j<N;j++)s+=R[i][j]*v[j];o.push(s)}let hid=0;for(let i=3;i<D;i++)hid+=o[i]*o[i];return{p:[o[0],o[1]+3.7,o[2]],hid}};
  return{id:'balloons',n:'8',name:'Balloons',bg:'#ffffff',font:'N5',hint:'Drag to turn the balloons through their hidden dimensions. Click a balloon or a bead to open it.',touchHint:'Drag to turn the balloons through hidden dimensions. Tap one to open it.',cam:{pitch:.12,dist:21,need:13,tgt:[0,3.6,0]},shadow:12,orbit:false,cursor:'move',wordsOnTop:true,
    tools:[{label:'Fewer dimensions',do(){D=max(3,D-1)}},{label:()=>D+' dimensions',do(){D=D===8?3:D+1}},{label:'More dimensions',do(){D=min(8,D+1)}}],
    init(){R=ident();const col={parkour:'red',skateparks:'sky',games:'violet',tools:'blue',playgrounds:'green',movies:'orange',installations:'orange',inflatables:'pink',sculptures:'yellow',about:'sky',teaching:'lime'};
      const mean=Array(N).fill(0);ITEMS.forEach(t=>t.q.forEach((v,i)=>mean[i]+=v/ITEMS.length));const vari=mean.map((m,i)=>[ITEMS.reduce((a,t)=>a+(t.q[i]-m)**2,0),i]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);/* the most telling qualities come first */
      const place=q=>vari.map(i=>(q[i]-mean[i])*SC);const r=seeded(5);
      B=PROJ.map(p=>{const m=ITEMS.filter(t=>t.cat===p),a=p.id==='inflatables'?[0,0,1,0,1,0,0,0]:m.length?QUAL.map((_,i)=>m.reduce((s,t)=>s+t.q[i],0)/m.length):mean;return{p,v:place(a).map(x=>x*2+(r()-.5)*2.2),c:C[col[p.id]],r:0}});
      for(let k=0;k<260;k++)for(const a of B)for(const b of B)if(a!==b){const d=a.v.map((x,i)=>x-b.v[i]),l=hypot(...d)||.01;if(l<3.1){const m=(3.1-l)*.06/l;a.v=a.v.map((x,i)=>x+d[i]*m);b.v=b.v.map((x,i)=>x-d[i]*m)}}
      {const m=B[0].v.map((_,i)=>B.reduce((t,b)=>t+b.v[i],0)/B.length);B.forEach(b=>b.v=b.v.map((x,i)=>x-m[i]))}
      P=ITEMS.map(t=>{const v=place(t.q),h=B.find(b=>b.p===t.cat);return{t,v:v.map((x,i)=>mix(x*1.15,h.v[i],.55)+(r()-.5)*.7),s:0}})},
    down(){return true},drag(r,dx,dy){spin=[dx*.0055,dy*.0055];turn(0,D>3?3:2,spin[0]);turn(1,D>4?4:2,spin[1]);if(D>5)turn(2,5,(dx+dy)*.002)},wheel(d){turn(0,2,d*.0012)},
    step(dt){if(!ptr.down){turn(0,D>3?3:2,spin[0]);turn(1,D>4?4:2,spin[1]);spin=spin.map(v=>v*.94);if(!calm&&$('#card').hidden){turn(0,2,dt*.09);if(D>3)turn(2,3,dt*.11);if(D>4)turn(1,4,dt*.08);if(D>5)turn(0,5,dt*.06);if(D>6)turn(1,6,dt*.07);if(D>7)turn(2,7,dt*.05)}}
      for(const b of B){const s=see(b.v);b.at=s.p;const r=sqrt(max(0,RAD*RAD-s.hid*.42));b.r=mix(b.r,r,1-exp(-dt*12))}for(const p of P){const s=see(p.v);p.at=s.p;p.s=mix(p.s,max(0,1-sqrt(s.hid)/3.2),1-exp(-dt*12))}},
    draw(){for(const b of B){if(b.r<.04)continue;putGlass(S.ball,xf(b.at,Q0,b.r*2),b.c,.66);const k=add(b.at,[0,-b.r*1.03,0]);putGlass(S.cone,xf(k,Q0,b.r*.2),b.c,1);let a=k;for(let i=1;i<=6;i++){const q=add(k,[sin(i*.9+b.p.i+(calm?0:time*1.4))*.05*i*.4,-i*.16*b.r,0]);put(S.cyl,seg(a,q,.012),C.black);a=q}}
      for(const p of P)if(p.s>.03)put(S.ball,xf(p.at,Q0,.36*p.s),p.t.c===C.white?C.black:p.t.c,.6);
      /* biggest first; a name steps aside when a bigger one is already written there */
      const put1=[];for(const b of B.slice().sort((a,b)=>b.r-a.r)){const q=project(b.at),w=b.r;const clash=put1.some(o=>abs(o[0]-q[0])<(o[2]+w)*42*20/q[2]*.8&&abs(o[1]-q[1])<26);const on=b.r>.45&&!clash;if(on)put1.push([q[0],q[1],w]);b.o=mix(b.o||0,+on,.12);if(b.o>.03)print(b.p.word,add(b.at,[0,0,b.r*.2]),qaxis(1,0,0,-cam.pitch),b.r*1.6,b.r*.62,C.black,b.o)}},
    pick(r){let b=null;for(const p of P)if(p.s>.25){const t=hitBall(r,p.at,.17*p.s+.05);if(t&&(!b||t.t<b.t))b={t:t.t,p:p.t}}if(b)return b.p;for(const o of B)if(o.r>.2){const t=hitBall(r,o.at,o.r*.8);if(t&&(!b||t.t<b.t))b={t:t.t,p:o.p}}return b&&b.p}}
})());
