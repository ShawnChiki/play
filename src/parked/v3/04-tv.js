/* TV: a glitchy old television wired to eight giant knobs. Each knob is a quality in the work;
   the mix decides which four projects come through. A project with data-img shows its picture. */
OPT.push((()=>{
  const names=['Built','Physical','Virtual','Sound','Climbable','AI','Glitch','Together'],cs=['yellow','blue','white','orange','green','black','sky','red'];let kn=[],mesh,held=null,la=0,rank=[],show=[null,null,null,null],stat=[1,1,1,1],off=0,noise=0,tick=0,think=0,cv,cx,shots=[],queue=[],pics={},scr,two=false;
  const A0=-2.3,A1=2.3,ang=v=>mix(A0,A1,v),SW=8.6,SH=6,AT=[-1.05,5.35,-2.2],ANG=10,PW=200,PH=150;
  function lay(){two=innerWidth/innerHeight<.9;kn.forEach((k,i)=>{k.p=two?[(i%4-1.5)*3.1,.5,2.6+(i>>2)*4.3]:[(i-3.5)*2.72+.35,.5,4.2];k.r=two?1:.86});cam.pitch=two?.5:.3;cam.need=two?14:26.5;cam.tgt=two?[0,4,1]:[0,3.2,0];cam.dist=two?27:26}
  const hitK=r=>{const q=onPlane(r,[0,.75,0],[0,1,0]);return q&&kn.find(k=>hypot(q[0]-k.p[0],q[2]-k.p[2])<1.35)};
  const angAt=(k,x,y)=>{const c=project(k.p);return atan2(y-c[1],x-c[0])};
  const quad=r=>{const p=onPlane(r,add(AT,[0,0,.25]),[0,0,1]);if(!p)return -1;const u=(p[0]-AT[0])/SW,v=(p[1]-AT[1])/SH;return abs(u)<.5&&abs(v)<.5?(u<0?0:1)+(v>0?0:2):-1};
  const DIAL=[AT[0]+SW/2+1.25,AT[1]+1.75,AT[2]+.35];
  const next=()=>{off=(off+4)%max(4,rank.length);think=0;noise=1};
  /* which projects sound most like this mix: all the turned-up qualities, and little else */
  function tune(){const w=kn.map(k=>k.v),W=hypot(...w);if(W<.06){rank=[]}else rank=ITEMS.map((t,i)=>{let s=0,n=0;t.q.forEach((q,j)=>{s+=q*w[j];n+=q});return[s/W/sqrt(n*.75+.6)+(i*7%11)*.0008,t]}).filter(a=>a[0]>.2).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
    if(off>=rank.length)off=0;for(let i=0;i<4;i++){const n=rank[off+i]||null;if(n!==show[i]){show[i]=n;stat[i]=1}}}
  function paint(){cx.fillStyle='#111';cx.fillRect(0,0,640,480);for(let i=0;i<4;i++){const t=show[i],x=i%2*320,y=(i>>1)*240;if(!t){cx.fillStyle='#223';cx.fillRect(x,y,320,240);cx.fillStyle='#fff';cx.font='900 30px Chiki';cx.textAlign='center';cx.fillText(kn.some(k=>k.v>.05)?'No signal':'Turn a knob',x+160,y+130);continue}
      const p=t.img&&(pics[t.img]||(pics[t.img]=Object.assign(new Image,{src:t.img})));cx.imageSmoothingEnabled=false;
      if(p&&p.complete&&p.naturalWidth){const s=max(320/p.naturalWidth,240/p.naturalHeight),w=320/s,h=240/s;cx.drawImage(p,(p.naturalWidth-w)/2,(p.naturalHeight-h)/2,w,h,x,y,320,240)}
      else{const s=shots[t.cat.i],k=floor(time*3+i*2.7)%ANG;if(s&&s.n)cx.drawImage(s.c,0,(k%s.n)*PH,PW,PH,x,y,320,240);else{cx.fillStyle=css(t.c);cx.fillRect(x,y,320,240)}}
      const l=t.lab.split('|');cx.font='900 27px Chiki';cx.textAlign='left';l.forEach((s,j)=>{const w=cx.measureText(s).width,Y=y+(i>1?208:228)-(l.length-1-j)*34,X=x+(i%2?14:26);cx.fillStyle='#000';cx.fillRect(X,Y-27,min(284,w+16),34);cx.fillStyle='#fff';cx.fillText(s,X+8,Y,268)})}
    cx.fillStyle='#000';cx.fillRect(317,0,6,480);cx.fillRect(0,237,640,6)}
  return{id:'tv',name:'TV',bg:'#ff2f87',font:'N2',hint:'Mix the knobs and see which four projects come through. Click one on the screen to open it.',touchHint:'Mix the knobs and see which four projects come through. Tap one to open it.',cam:{fov:.6},shadow:16,tint:[.56,.36,.62],orbit:false,
    tools:[{label:'Next four',do:next},{label:'Surprise me',do(){kn.forEach(k=>k.v=0);const a=kn.slice().sort(()=>rnd()-.5);a[0].v=1;a[1].v=rnd(.5,1);if(rnd()<.6)a[2].v=rnd(.3,.9);off=0;noise=1}}],
    init(){mesh=lathe([[0,-.5],[1.25,-.5],[1.25,-.32],[1.04,-.22],[.96,.4],[.88,.48],[0,.48]],40);kn=names.map((n,i)=>({n,c:C[cs[i]],v:[.85,0,0,.75,0,0,0,0][i],s:0}));
      cv=document.createElement('canvas');cv.width=640;cv.height=480;cx=cv.getContext('2d');PROJ.forEach((p,i)=>{const c=document.createElement('canvas');c.width=PW;c.height=PH*ANG;shots[i]={c,x:c.getContext('2d'),n:0}});for(let k=0;k<ANG;k++)PROJ.forEach((p,i)=>queue.push([i,k]));
      /* the bulging glass, with rounded corners */
      scr=param((u,v)=>{const x=u*2-1,y=v*2-1,m=max(abs(x),abs(y))||1,f=m/pow(pow(abs(x),7)+pow(abs(y),7),1/7)||1;return[x*f*.5,y*f*.5,.05*(1-x*x)*(1-y*y)]},24,18);this.tv={canvas:cv,mesh:scr,mat:xf(AT,Q0,[SW,SH,9]),stat,glitch:.2,time:0}},
    enter(){lay()},
    down(r){held=hitK(r);if(held)la=angAt(held,r.x,r.y);return !!held},/* circle round it to turn it, or just pull up and down */
    drag(r,dx,dy){if(!held)return;const a=angAt(held,r.x,r.y);const c=project(held.p),X=r.x-c[0],Y=r.y-c[1];let d=abs(X*dy-Y*dx)>abs(X*dx+Y*dy)&&hypot(X,Y)>18?a-la:(dx-dy)*.026;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;la=a;held.v=clamp(held.v+d/(A1-A0));noise=min(1,noise+abs(d)*.9);off=0},up(){held=null},
    tap(r,p){const k=hitK(r);if(k){k.v=k.v>.5?0:1;noise=1;off=0;return true}if(hitBall(r,DIAL,.95)){next();return true}return !p},
    wheel(d,r){const k=hitK(r);if(k){k.v=clamp(k.v-d*.0012);noise=min(1,noise+.2);off=0}},
    step(dt,t){if(this.iw!==innerWidth){this.iw=innerWidth;lay()}for(const k of kn)k.s=mix(k.s,k.v,1-exp(-dt*16));if((think-=dt)<0){think=.22;tune()}
      noise=max(0,noise-dt*1.3);const g=calm?.05:.10+kn[6].s*.42+noise*.5+(sin(t*.9)*sin(t*2.3)>.86?.35:0);this.tv.glitch=mix(this.tv.glitch,g,.25);this.tv.time=t;for(let i=0;i<4;i++)stat[i]=show[i]?max(0,stat[i]-dt*2.4):.55;
      if((tick-=dt)<0){tick=.085;paint();this.tv.fresh=true}},
    /* the little turntable films of each category are shot one frame at a time, so opening this stays instant */
    draw(){if(queue.length){const q=queue.sort((a,b)=>show.some(s=>s&&s.cat.i===b[0])-show.some(s=>s&&s.cat.i===a[0]))[0];queue.shift();const s=shots[q[0]],bg=PROJ[q[0]].c;snap(PROJ[q[0]].id,q[1]/ANG*TAU,inkOn(bg)===C.black?C.blue:C.yellow,s.x,0,q[1]*PH,PW,PH);s.n=max(s.n,q[1]+1);camera(this)}
      put(S.ground,xf([0,0,0]),this.bgc);const j=calm?0:this.tv.glitch*.05,o=add(AT,[rnd(-j,j),0,0]),P=(x,y,z)=>add(o,[x,y,z]);this.tv.mat=xf(P(0,0,.12),Q0,[SW,SH,9]);
      put(box(SW+4.1,SH+1.5,3.4,.32),xf(P(1.25,0,-1.75)),C.wood);put(box(SW+.7,SH+.7,.4,.12),xf(P(0,0,-.1)),C.black,.3);put(box(2.35,SH+.5,.3,.1),xf(P(SW/2+1.62-.12,0,0)),C.sand);
      const d=[DIAL[0]+o[0]-AT[0]+.25,DIAL[1],DIAL[2]-.1],q=qmul(qaxis(0,0,1,-off/4*.8),FACES.top);const f=qaxis(1,0,0,PI/2);put(S.drum,xf(d,f,[1.7,.4,1.7]),C.black,.4);put(box(.26,1.3,.3,.05),xf(add(d,[0,0,.3]),qaxis(0,0,1,-off/4*.8-.4)),C.white);print('Next',add(d,[0,-1.18,-.02]),Q0,1.7,.55,C.black);
      const e=add(d,[0,-2.1,0]);put(S.drum,xf(e,f,[.9,.4,.9]),C.red,.4);for(let i=0;i<5;i++)put(S.cube,xf(add(e,[0,-.85-i*.27,-.05]),Q0,[1.7,.12,.2]),C.bark);
      for(const s of[-1,1]){for(const z of[-.7,-2.8])put(S.cyl,seg(P(1.25+s*4.6,-SH/2-.6,z),[o[0]+1.25+s*5.3,0,o[2]+z],.17),C.bark);const w=calm?0:sin(time*17)*this.tv.glitch*.08,a=P(1.25,SH/2+.7,-1.9),b=P(1.25+s*(2.6+w),SH/2+3.1,-1.9);put(S.cyl,seg(a,b,.06),C.steel,.6);put(S.ball,xf(b,Q0,.34),C.red,.5)}put(S.ball,xf(P(1.25,SH/2+.7,-1.9),Q0,1.1),C.black,.3);
      for(const k of kn){/* a cable from every knob to the set */const a=add(k.p,[0,-.4,-1]),b=P(1.25+(k.p[0]-1)*.33,-SH/2+.1,-2.2);let l=a;for(let i=1;i<=9;i++){const u=i/9,n=lerp3(a,b,u);n[1]=.09+max(0,u-.72)/.28*(b[1]-.09);put(S.cyl,seg(l,n,.055+k.s*.05),k.s>.04?k.c:C.black,.3);l=n}
        const t=qaxis(0,1,0,-ang(k.s)),y=held===k?.08:0,s=k.r;put(mesh,xf(add(k.p,[0,y,0]),t,s),k.c,.35);const w=add(k.p,[0,.6*s+y,0]);put(box(.3,.28,1.6,.05),xf(add(w,qrot(t,[0,0,-.08*s])),t,s),inkOn(k.c));put(S.cube,xf(add(w,qrot(t,[0,.15*s,-.6*s])),t,[.14,.05,.42]),C.red);
        for(let i=0;i<=10;i++){const a=ang(i/10),on=k.s>i/10-.04&&k.s>.02;put(S.ball,xf([k.p[0]+sin(a)*1.42*s,.09,k.p[2]-cos(a)*1.42*s],Q0,on?.2:.13),on?C.yellow:C.black,on?.5:0)}print(k.n,[k.p[0],.02,k.p[2]+1.72*s],FACES.top,2.5*s,.72*s,C.black)}},
    pick(r){if(hitK(r))return null;const q=quad(r);return q<0?null:show[q]}}
})());
