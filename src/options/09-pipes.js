/* 9 PIPES: a field of springy pipes. Sweep through to strum them; with sound on, each one sings. */
OPT.push((()=>{
  const NX=17,NZ=9;let G=[],on=false,ac=null,out,prev=null,wave=0;
  /* 19 notes to the octave: a scale that sits between the piano keys */
  const deg=[0,3,6,11,14],hz=i=>110*pow(2,(deg[i%5]+19*floor(i/5))/19);
  function ring(g,a){if(!on||!ac||ac.currentTime-g.last<.09)return;g.last=ac.currentTime;const t=ac.currentTime,o=ac.createOscillator(),m=ac.createOscillator(),d=ac.createGain(),k=ac.createGain(),f=hz(g.note);o.frequency.value=f;m.frequency.value=f*2.76;d.gain.setValueAtTime(f*1.6*a,t);d.gain.exponentialRampToValueAtTime(.5,t+.25);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(.16*a,t+.004);k.gain.exponentialRampToValueAtTime(.0004,t+1.5);m.connect(d).connect(o.frequency);o.connect(k).connect(out);o.start(t);m.start(t);o.stop(t+1.6);m.stop(t+1.6)}
  function sound(){on=!on;if(on&&!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor(),e=ac.createDelay(1),f=ac.createGain();e.delayTime.value=.27;f.gain.value=.28;out=ac.createGain();out.connect(c);out.connect(e);e.connect(f).connect(e);f.connect(c);c.connect(ac.destination)}ac.resume()}
  const seat={'2,6':0,'5,6':1,'8,7':2,'11,6':3,'14,6':4,'3,3':5,'6,2':6,'9,3':7,'12,2':8,'15,3':9};
  function strum(r,dx,dy){if(hypot(dx,dy)<1)return;const push=min(1,hypot(dx,dy)/40),rt=[cos(cam.yaw),0,-sin(cam.yaw)],fw=[sin(cam.yaw),0,cos(cam.yaw)],d=norm(add(mul(rt,dx),fw,dy));
    for(const g of G){const top=[g.x,g.h,g.z],a=project(top),b=project([g.x,g.h*.25,g.z]);/* did the pointer cross this pipe on screen? */
      const x0=r.x-dx,y0=r.y-dy,t=clamp(((r.y-a[1])/(b[1]-a[1]||1)));if(r.y<a[1]-12||r.y>b[1]+20)continue;const px=mix(a[0],b[0],t),w=14*20/a[2];if((x0-px)*(r.x-px)<=0||abs(r.x-px)<w){g.vx+=d[0]*push*7.5;g.vz+=d[2]*push*7.5;ring(g,.3+.7*push)}}}
  return{id:'pipes',name:'Pipes',bg:'#7a2bff',ink:'#fff',font:'N5L',hint:'Sweep through the pipes. Turn the sound on and play them. Click a word to open it.',touchHint:'Sweep through the pipes. Turn the sound on and play them. Tap a word to open it.',cam:{pitch:.5,dist:19,need:16,yaw:.25,tgt:[0,1.6,.4]},shadow:13,cursor:'crosshair',tint:[.45,.38,.72],orbit:false,
    tools:[{label:()=>on?'Sound is on':'Turn sound on',on:()=>on,do:sound},{label:'Send a wave',do(){wave=.001}}],
    init(){const cs=['yellow','red','white','sky','orange','pink'];for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const p=seat[i+','+j],proj=p===undefined?null:PROJ[p],x=(i-8)*.92+(j%2)*.46,z=(j-4)*.95,h=proj?3+(j<5?1.7:0):1.5+.75*sin(i*.55+j*.5)+.45*cos(j*1.1-i*.2);G.push({x,z,h,proj,c:proj?C.white:C[cs[(i+j*2)%6]],a:0,b:0,vx:0,vz:0,note:floor(clamp((3.4-h)*4.5+2,0,19)),last:0})}this.enter()},
    enter(){if(!calm)wave=.001},
    down(){return true},drag(r,dx,dy){strum(r,dx,dy)},move(r,dx,dy){strum(r,dx,dy)},
    step(dt){if(wave){const w0=wave;wave+=dt*13;for(const g of G){const k=g.x+9;if(k>=w0&&k<wave){g.vx+=6;ring(g,.45)}}if(wave>19)wave=0}
      for(const g of G){const k=g.proj?70:130,d=2.4;g.vx+=(-k*g.a-d*g.vx)*dt;g.vz+=(-k*g.b-d*g.vz)*dt;g.a+=g.vx*dt;g.b+=g.vz*dt;const l=hypot(g.a,g.b);if(l>1.1){g.a*=1.1/l;g.b*=1.1/l}}},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);for(const g of G){const n=5,r=g.proj?.09:.2;let a=[g.x,0,g.z];for(let i=1;i<=n;i++){const u=i/n,b=[g.x+g.a*u*u,g.h*u*(1-.12*u*(g.a*g.a+g.b*g.b)),g.z+g.b*u*u];put(S.cyl,seg(a,b,r),g.c,.35);a=b;if(i<n)put(S.ball,xf(b,Q0,r*2),g.c)}
        if(!g.proj)put(S.ball,xf(a,Q0,r*2.7),g.c,.5);else{const p=g.proj,w=max(1.5,p.word.length*.3),q=qmul(qaxis(0,1,0,cam.yaw),qaxis(0,0,1,-g.a*.5)),t=add(a,[0,.3,0]),c=p.c===C.violet?C.black:p.c;g.t=t;g.q=q;g.w=w;put(box(w,.78,.4,.07),xf(t,q),c);printOn(p.word,t,q,'front',[0,0,.212],w*.9,.6,inkOn(c))}}},
    pick(r){let b=null;for(const g of G)if(g.proj&&g.t){const t=hitBox(r,g.t,g.q,[g.w/2,.4,.2]);if(t&&(!b||t.t<b.t))b={t:t.t,p:g.proj}}return b&&b.p}}
})());
