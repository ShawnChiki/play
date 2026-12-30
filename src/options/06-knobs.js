/* 6 KNOBS: four giant knobs on the floor bend one sculpture. The last knob picks the project. */
OPT.push((()=>{
  const N=34,kn=[{n:'Twist',v:.9,c:'red'},{n:'Bulge',v:.8,c:'blue'},{n:'Shuffle',v:.25,c:'green'},{n:'Project',v:0,c:'black',step:TAU/10}];kn.forEach((k,i)=>{k.p=[-5.1+i*3.4,.5,4];k.s=k.v});
  let mesh,held=null,la=0,sl=[],form=['cube','drum','cross','stair','drum','quarter','arch','cube','ring','drum'];const hs=Array.from({length:N},(_,i)=>[rnd(-1,1),rnd(-1,1),floor(rnd(3))]);
  const val=k=>k.step?round(k.v/k.step)*k.step:k.v, proj=()=>PROJ[((round(-kn[3].v/kn[3].step)%10)+10)%10];
  const cols=['red','yellow','blue','black','green','orange','pink','sky'].map(k=>C[k]);
  const angAt=(k,x,y)=>{const c=project(k.p);return atan2(y-c[1],(x-c[0]))};
  const hitK=r=>{const q=onPlane(r,[0,.8,0],[0,1,0]);return q&&kn.find(k=>hypot(q[0]-k.p[0],q[2]-k.p[2])<1.45)};
  return{id:'knobs',name:'Knobs',bg:'#ffffff',font:'N2',hint:'Turn the big knobs to bend the sculpture. Click the sign to open that project.',touchHint:'Turn the big knobs to bend the sculpture. Tap the sign to open that project.',cam:{pitch:.46,dist:26,need:15,tgt:[0,1.9,.8]},shadow:13,tint:[.55,.55,.72],cursor:'grab',pmin:.25,
    tools:[{label:'Surprise me',do(){kn.forEach(k=>k.v+=k.step?k.step*floor(rnd(1,9)):rnd(-3,3))}}],
    init(){mesh=lathe([[0,-.5],[1.3,-.5],[1.3,-.3],[1.08,-.22],[1,.42],[.92,.5],[0,.5]],40);for(let i=0;i<N;i++)sl.push({a:0,w:1,x:0,z:0})},
    down(r){held=hitK(r);if(held)la=angAt(held,r.x,r.y);return !!held},drag(r){if(!held)return;const a=angAt(held,r.x,r.y);let d=a-la;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;la=a;held.v-=d},up(){if(held&&held.step)held.v=val(held);held=null},
    wheel(d,r){const k=hitK(r);if(!k){cam.zoom=clamp((cam.zoom||1)*(1+d*.0012),.6,1.5);return}if(k.step){k.acc=(k.acc||0)+d;if(abs(k.acc)>60){k.v-=sign(k.acc)*k.step;k.acc=0;k.v=val(k)}}else k.v-=d*.004},
    step(dt,t){for(const k of kn)k.s=mix(k.s,held===k?k.v:val(k),1-exp(-dt*16));const[a,b,c]=kn.map(k=>k.s);
      sl.forEach((s,i)=>{const u=i/(N-1),q=1-exp(-dt*(15-9*u)),A=(a*u*2.4)+(calm?0:sin(t*.5)*.05*i/N),w=1+.62*sin(u*PI*2+b*1.6)*sin(b*.9+.6)+.12,sh=sin(c)*1.5;s.a=mix(s.a,A,q);s.w=mix(s.w,w,q);s.x=mix(s.x,hs[i][0]*sh,q);s.z=mix(s.z,hs[i][1]*sh,q)})},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);const p=proj(),m=S[form[p.i]],flat=['cross','stair','quarter','arch','ring'].includes(form[p.i]);
      sl.forEach((s,i)=>{const y=.11+i*.172,w=s.w*2.1,o=qaxis(0,1,0,s.a),pos=[s.x,y,-1.4+s.z],c=i%3===0?(p.c===C.white?C.black:p.c):cols[(i+p.i)%8];flat?put(m,xf(pos,qmul(o,FACES.top),[w*1.15,w*1.15,form[p.i]==='ring'?.62:.172]),c):put(m,xf(pos,o,[w,.172,w]),c)});
      const top=[0,.11+N*.172+.62,-1.4],q=qmul(qaxis(0,1,0,cam.yaw),qaxis(1,0,0,-.12));this.sign=[top,q];put(box(4.4,1.15,.5,.08),xf(top,q),C.black);printOn(p.word,top,q,'front',[0,0,.262],4,.92,C.white);
      for(const k of kn){const o=qaxis(0,1,0,k.s),g=held===k?.09:0;put(mesh,xf(add(k.p,[0,g,0]),o),C[k.c],.35);const w=add(k.p,[0,.62+g,0]);put(box(.34,.3,1.75,.05),xf(add(w,qrot(o,[0,0,-.1])),o),C.white);put(S.cube,xf(add(w,qrot(o,[0,.17,-.62])),o,[.16,.06,.5]),C[k.c==='black'?'red':k.c]);
        print(k.n,[k.p[0],.02,k.p[2]+1.95],FACES.top,2.7,.8,C.black);
        if(k.step)for(let i=0;i<10;i++){const a=i/10*TAU;put(S.drum,xf([k.p[0]+sin(a)*1.5,.04,k.p[2]-cos(a)*1.5],Q0,[.16,.08,.16]),PROJ[i].c===C.white?C.black:PROJ[i].c)}}},
    pick(r){const s=this.sign;if(s&&hitBox(r,s[0],s[1],[2.2,.6,.25]))return proj();const q=hitBox(r,[0,3,-1.4],Q0,[1.6,3,1.6]);return q&&!hitK(r)?proj():null}}
})());
