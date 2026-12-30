/* 9 PIPES: 3D pipes that grow through space, like the old Windows screen saver. One pipe per category, with its sign on the line. */
OPT.push((()=>{
  const G=[13,8,9],U=1.25;let full,pipes=[],tick=0,on=false,ac=null,out,fade=1,rest=0,hot=null,dead=0;
  const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],key=p=>p[0]+G[0]*(p[1]+G[1]*p[2]),ok=p=>p.every((v,i)=>v>=0&&v<G[i])&&!full[key(p)],W=p=>p.map((v,i)=>(v-(G[i]-1)/2)*U);
  /* 19 notes to the octave: a scale that sits between the piano keys */
  const deg=[0,3,6,11,14],hz=i=>98*pow(2,(deg[i%5]+19*floor(i/5))/19);
  function note(n,a){if(!on||!ac)return;const t=ac.currentTime,o=ac.createOscillator(),m=ac.createOscillator(),d=ac.createGain(),k=ac.createGain(),f=hz(n);o.frequency.value=f;m.frequency.value=f*2.76;d.gain.setValueAtTime(f*1.6*a,t);d.gain.exponentialRampToValueAtTime(.5,t+.3);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(.13*a,t+.004);k.gain.exponentialRampToValueAtTime(.0004,t+1.7);m.connect(d).connect(o.frequency);o.connect(k).connect(out);o.start(t);m.start(t);o.stop(t+1.8);m.stop(t+1.8)}
  function sound(){on=!on;if(on&&!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor(),e=ac.createDelay(1),f=ac.createGain();e.delayTime.value=.31;f.gain.value=.34;out=ac.createGain();out.connect(c);out.connect(e);e.connect(f).connect(e);f.connect(c);c.connect(ac.destination)}on?ac.resume():ac.suspend()}
  function begin(){full=new Uint8Array(G[0]*G[1]*G[2]);fade=1;rest=0;dead=0;pipes=PROJ.map((p,i)=>{let a;do a=G.map(n=>floor(rnd(n)));while(!ok(a));full[key(a)]=1;return{p,c:p.c===C.black?C.steel:p.c,pts:[a],d:pick(DIR),grow:1,sign:null,done:false,want:4+floor(rnd(7))}})}
  function step1(o){const a=o.pts[o.pts.length-1];let d=o.d;const n=add(a,d);if(!ok(n)||rnd()<.26){const c=DIR.filter(v=>ok(add(a,v)));if(!c.length){o.done=true;return}d=c.includes(d)&&rnd()<.4?d:pick(c);if(d!==o.d)note(2+(a[1]*2+a[0])%16,.5)}
    o.d=d;const q=add(a,d);full[key(q)]=1;o.pts.push(q);o.grow=0;const L=o.pts.length;/* its sign goes where the pipe comes to the outside */
    if(!o.sign&&L>o.want&&(q[2]>=G[2]-2||q[2]<2||q[1]>=G[1]-2||q[0]<2||q[0]>=G[0]-2)&&pipes.every(k=>!k.sign||len(sub(k.sign,q))>2.6)){o.sign=q;note(floor(rnd(5))+10,.9)}}
  const sq=()=>qmul(qaxis(0,1,0,cam.yaw),qaxis(1,0,0,-cam.pitch));
  return{id:'pipes',n:'9',name:'Pipes',bg:'#0a0a0a',ink:'#fff',edge:'#fff',font:'N5L',hint:'Drag to fly around the pipes. Click one to open it. With sound on they write their own tune.',touchHint:'Drag to fly around the pipes. Tap one to open it. With sound on they write their own tune.',cam:{pitch:.22,dist:27,need:19,yaw:.35,tgt:[0,-.1,0]},shadow:12,pmin:-1.2,pmax:1.2,tint:[.42,.42,.52],
    tools:[{label:()=>on?'Sound is on':'Turn sound on',on:()=>on,do:sound},{label:'New pipes',do:begin}],
    init(){this.mk=S.ball;begin();if(calm)for(let i=0;i<40;i++)pipes.forEach(o=>o.done||step1(o))},
    step(dt){if(!ptr.down&&!calm&&$('#card').hidden)cam.yaw+=dt*.08;let live=0;for(const o of pipes){if(o.done)continue;live++;o.grow+=dt*(7.5+o.p.i%3);if(o.grow>=1){step1(o)}}
      const used=pipes.reduce((a,o)=>a+o.pts.length,0);if(!live||used>G[0]*G[1]*G[2]*.34){rest+=dt;pipes.forEach(o=>o.done=true);if(rest>18&&$('#card').hidden){fade-=dt*.8;if(fade<=0)begin()}}},
    draw(){const r=.25*max(0,fade);for(const o of pipes){const h=hot===o.p?1.22:1,g=.85;for(let i=0;i<o.pts.length;i++){const a=W(o.pts[i]);const pr=o.pts[i-1],nx=o.pts[i+1],bend=pr&&nx&&dot(sub(o.pts[i],pr),sub(nx,o.pts[i]))<.5;const lastOne=i===o.pts.length-1&&!o.done,at=lastOne&&pr?lerp3(W(pr),a,min(1,o.grow)):a;
          if(pr)put(S.cyl,seg(W(pr),at,r*h),o.c,g);if(!pr||!nx||bend)put(S.ball,xf(at,Q0,r*h*(i%7===3?3:2.08)),o.c,g)}
        if(o.sign&&fade>.5){const q=sq(),p=add(W(o.sign),qrot(q,[0,0,.75])),two=o.p.word.includes('|'),w=max(1.7,word(o.p.word).a*(two?1.02:.62)),h2=two?1.12:.74;put(box(w,h2,.7,.08),xf(p,q),o.c,.15);printOn(o.p.word,p,q,'front',[0,0,.362],w*.93,h2*.88,inkOn(o.c));o.w=w}}},
    move(r){const p=this.pick(r);if(p!==hot){hot=p;if(p)note(5+p.i,.8)}},
    pick(r){let b=null;for(const o of pipes){if(o.sign){const t=hitBox(r,W(o.sign),sq(),[o.w/2||.9,.5,.4]);if(t&&(!b||t.t<b.t))b={t:t.t,p:o.p}}for(let i=1;i<o.pts.length;i++){const a=W(o.pts[i-1]),c=W(o.pts[i]),m=lerp3(a,c,.5),t=hitBox(r,m,Q0,sub(c,a).map(v=>abs(v)/2+.24));if(t&&(!b||t.t<b.t))b={t:t.t,p:o.p}}}return b&&b.p}}
})());
