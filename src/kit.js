/* KIT: what the scenes share. Toys that open into a stack of their projects, a camera that follows a scroll tour
   and can leave it to roam, a glitchy television, and furniture. */
const FLAT={};
/* a big flat piece (wall, floor) that catches shadows but never casts one */
const flat=(w,h,d)=>FLAT[[w,h,d]]||(FLAT[[w,h,d]]=Object.assign(extrude(rect(w,h),d,.01),{still:true}));
const bx=(w,h,d,x,y,z,c,q=Q0,g=0,b=.06)=>[box(w,h,d,b),xf([x,y,z],q),c,g], fl=(w,h,d,x,y,z,c,q=Q0)=>[flat(w,h,d),xf([x,y,z],q),c,0];
const rod=(a,b,r,c,g=.2)=>[S.cyl,seg(a,b,r),c,g], orb=(p,r,c,g=.4)=>[S.ball,xf(p,Q0,r*2),c,g];
const drawAll=L=>{for(const a of L)put(...a)};
const cat=id=>PROJ.find(p=>p.id===id), yawOf=a=>qaxis(0,1,0,a);

/* ---------- a toy: a category's model on a block with its name. Go in and its projects push up underneath it ---------- */
const RH=.36,TH=.36,SW=2.6,PAL=['yellow','blue','white','red','sky','black','orange','green','pink','lime','violet'];
function rowsOf(p){if(p.rows)return p.rows;const out=[];let row=[],x=0;ITEMS.filter(t=>t.cat===p).forEach(t=>{const o=word(t.lab,40),w=max(.5,(t.lab.includes('|')?.29:.19)*o.a+.1);if(x+w>SW&&row.length){out.push(row);row=[];x=0}row.push({t,w});x+=w});if(row.length)out.push(row);
  let n=p.i*3;out.forEach((r,j)=>{const W=r.reduce((s,b)=>s+b.w,0),k=min(SW/W,1.45);let X=-W*k/2;for(const b of r){b.w*=k;b.x=X+b.w/2;X+=b.w;b.c=C[PAL[n%11]];n+=4;b.z=((n*7)%5-2)*.018}n+=2});return p.rows=out}
const highOf=p=>rowsOf(p).length*RH+TH+1.25, tall=t=>t.h?rowsOf(t.p).length*RH*t.s0+t.h:0;
const toy=(id,pos,yaw=0,s=1,o)=>({p:cat(id),pos,yaw,q:yawOf(yaw),s0:s,up:0,hop:0,hv:0,...o});
const sizeOf=t=>(t.fit?mix(t.s0,min(t.s0,t.fit/highOf(t.p)),t.up):t.s0)*(1-.99*(t.shy||0));
const liftUp=t=>{let y=0;const R=rowsOf(t.p);R.forEach((_,j)=>y+=RH*smooth(0,1,t.up*(R.length+.6)-j));return y};
function drawRows(t){const s=sizeOf(t),R=rowsOf(t.p);let y=0;R.forEach((r,j)=>{const f=smooth(0,1,t.up*(R.length+.6)-j);if(f<.01)return;for(const b of r){const w=b===t.hot?.1:0,at=v=>add(t.pos,qrot(t.q,mul(v,s)));put(S.cube,xf(at([b.x,y+RH*f/2,b.z+w]),t.q,[(b.w-.015)*s,RH*f*s,.7*s]),b.c);if(f>.7)print(b.t.lab,at([b.x,y+RH*f/2,b.z+w+.353]),t.q,(b.w-.07)*s,(b.t.lab.includes('|')?.3:.2)*s,inkOn(b.c),1,40)}y+=RH*f});return y}
function drawTop(t,p,q,s){put(S.cube,xf(add(p,qrot(q,[0,TH/2*s,0])),q,[1.7*s,TH*s,.86*s]),t.p.c);for(const f of['front','back'])printOn(t.p.word.replace('|',' '),p,q,f,[0,TH/2*s,(f==='front'?.433:-.433)*s],1.56*s,.27*s,inkOn(t.p.c));
  const k=clamp(t.hop,-.3,.6);putThing2(t.p.id,add(p,qrot(q,[0,(TH+max(0,k)*.5)*s,0])),q,[1.15*s*(1-k*.18),1.15*s*(1+k*.3),1.15*s*(1-k*.18)])}
const drawToy=t=>{const y=drawRows(t);drawTop(t,add(t.pos,[0,y*sizeOf(t),0]),t.q,sizeOf(t))};
const stepToy=(t,dt,hot)=>{if(hot&&!t.was)t.hv=calm?0:3.4;t.was=hot;t.hv+=(-t.hop*150-t.hv*8)*dt;t.hop+=t.hv*dt};
/* what a ray touches first on a toy: one of its project blocks, or the toy itself */
function hitToy(t,r){const s=sizeOf(t),y=liftUp(t),B=(x,yy,z,h)=>hitBox(r,add(t.pos,qrot(t.q,mul([x,yy,z],s))),t.q,mul(h,s));let b=B(0,y+.76,0,[.85,.76,.43]);if(b)b={t:b.t,toy:t};if(t.up>.6)rowsOf(t.p).forEach((R,j)=>R.forEach(k=>{const h=B(k.x,(j+.5)*RH,0,[k.w/2,RH/2,.36]);if(h&&(!b||h.t<b.t))b={t:h.t,toy:t,block:k}}));return b}

/* ---------- the camera: a tour you scroll through, toys you can go into, and free roaming ---------- */
const turned=(d,y,p)=>{const Y=atan2(d[0],d[2])+y,q=clamp(Math.asin(clamp(d[1],-1,1))+p,-1.45,1.45);return[sin(Y)*cos(q),sin(q),cos(Y)*cos(q)]};
const crom=(a,b,c,d,t)=>a.map((_,i)=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t));
function rig(o){/* o: stops() [{p,t,f,w,name}], toys, box [min,max] to roam in, loop (a pose moved L worlds in), order */
  const G={u:0,to:0,inn:null,roam:null,ly:0,lp:0,oy:0,op:.06,idle:9,k:1,T:1,from:null,hot:null,o};let vel=[0,0,0],axis=0,acc=0,stopN=-1;
  const wide=()=>innerWidth/innerHeight, fit=s=>{const f=s.f||.8,d=sub(s.p,s.t),l=len(d);return{p:add(s.t,mul(d,1/l),max(l,(s.w||0)/2/(Math.tan(f/2)*wide()),(s.v||0)/2/Math.tan(f/2))),t:s.t,f}};
  const P=j=>{const n=o.stops().length;if(o.loop){const L=floor(j/n);return o.loop(fit(o.stops()[j-L*n]),L)}return fit(o.stops()[clamp(j,0,n-1)])};
  const path=u=>{const i=floor(u),x=u-i,e=mix(x,x*x*(3-2*x),.75),a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);return{p:crom(a.p,b.p,c.p,d.p,e),t:crom(a.t,b.t,c.t,d.t,e),f:mix(b.f,c.f,e)}};
  const inside=t=>{const f=t.f||.8,s=t.fit?min(t.s0,t.fit/highOf(t.p)):t.s0,H=tall(t)||highOf(t.p)*s,h=Math.tan(f/2),d=max(H/2/h*1.38,max(SW*s,t.w||0)/2/(h*wide())*1.16)+.4*s,c=add(t.pos,[0,H*.47,0]);return{p:add(c,turned(qrot(t.face||t.q,[0,0,1]),G.oy,G.op),d),t:c,f}};
  const aim=()=>G.inn?inside(G.inn):G.roam||path(G.u);
  const cut=(T=1.25)=>{G.from=G.now&&{p:G.now.p.slice(),t:G.now.t.slice(),f:G.now.f};G.k=calm?1:0;G.T=T};
  G.jump=pose=>{G.from=pose;G.now=pose};
  G.enter=t=>{if(!t||t===G.inn)return;shut();cut(G.inn?1.5:1.3);G.inn=t;G.oy=0;G.op=t.op||.06;G.ly=G.lp=0;o.onEnter&&o.onEnter(t);relabel()};
  G.leave=()=>{if(!G.inn)return;shut();cut(1.1);G.inn=null;G.ly=G.lp=0;relabel()};
  G.free=on=>{shut();if(on){const n=G.now,d=norm(sub(n.t,n.p));G.inn=null;G.roam={p:n.p.slice(),t:add(n.p,d),f:.9};vel=[0,0,0];G.k=1}else{cut(1.2);G.roam=null}relabel()};
  const go1=d=>{if(o.loop)G.to+=d;else G.to=clamp(G.to+d,0,o.stops().length-1);G.idle=0};
  const tourList=()=>o.order||o.toys, near1=d=>{const L=tourList(),i=L.indexOf(G.inn);return L[(i+d+L.length)%L.length]};
  G.next=()=>G.inn?G.enter(near1(1)):(G.to=o.loop?round(G.to)+1:round(G.to)>=o.stops().length-1?0:round(G.to)+1,G.idle=0,G.push=1);
  G.at=()=>{const n=o.stops().length,i=round(G.to);return o.loop?((i%n)+n)%n:clamp(i,0,n-1)};
  G.nextName=()=>{const n=o.stops().length,i=G.at();return i===n-1&&!o.loop?'Back to the start':'Next: '+o.stops()[(i+1)%n].name};
  G.see=r=>{let b=null;for(const t of o.toys){const h=(o.hit||hitToy)(t,r);if(h&&(!b||h.t<b.t))b=h}return b};
  G.wheel=d=>{if(G.roam){const f=norm(sub(G.roam.t,G.roam.p));vel=add(vel,f,-d*.035);return}if(o.steps||G.inn){acc=sign(acc)===sign(d)?acc+d:d;if(abs(acc)<90||G.k<.55&&!calm)return;const s=sign(acc);acc=0;if(!G.inn)return s>0?G.enter(tourList()[0]):0;if(!o.steps)return s>0?G.next():G.leave();const L=tourList(),i=L.indexOf(G.inn)+s;return i<0||i>=L.length?G.leave():G.enter(L[i])}go1(d*.0032)};
  G.pinch=d=>{if(G.roam)G.wheel(d);else if(G.inn){if(d>14)G.leave()}else if(o.steps)G.wheel(-d*4);else go1(-d*.006)};
  G.down=()=>{axis=0;return true};
  G.drag=(r,dx,dy)=>{if(G.inn){G.oy=clamp(G.oy-dx*.006,-1.25,1.25);G.op=clamp(G.op+dy*.004,-.05,1.1);return}if(G.roam){const d=turned(norm(sub(G.roam.t,G.roam.p)),dx*.0045,dy*.004);G.roam.t=add(G.roam.p,d);return}
    if(ptr.touch){if(!axis&&hypot(dx,dy)>1)axis=abs(dy)>abs(dx)?2:1;if(axis===2)return o.steps?G.wheel(-dy*4):go1(-dy*.0058)}
    G.ly=clamp(G.ly+dx*.0042,-1.5,1.5);if(axis!==1)G.lp=clamp(G.lp+dy*.0036,-.8,.8)};
  G.tap=r=>{if(o.tap&&o.tap(r))return true;const h=G.see(r);if(!h)return true;if(h.toy!==G.inn)G.enter(h.toy);else open(h.block?h.block.t:h.toy.p);return true};
  G.pick=r=>{const x=o.pick&&o.pick(r);if(x){G.hot=null;return x}const h=G.see(r);G.hot=h&&h.toy;for(const t of o.toys)t.hot=h&&h.toy===t?h.block:null;return h&&(h.block?h.block.t:h.toy.p)};
  G.step=dt=>{if(ptr.touch||!ptr.over)G.hot=null;for(const t of o.toys){stepToy(t,dt,t===G.hot||t.cheer);t.up=calm?+(t===G.inn):clamp(t.up+(t===G.inn?dt/.95*(G.k>.35?1:0):-dt/.5))}
    /* anything standing between you and the toy you went into ducks out of the way */
    const E=G.inn&&G.now&&G.now.p;for(const t of o.toys){let w=0;if(E&&t!==G.inn){const a=sub(G.inn.pos,E),b=sub(t.pos,E),k=(a[0]*b[0]+a[2]*b[2])/(a[0]*a[0]+a[2]*a[2]);w=k>-.1&&k<.93&&abs(t.pos[1]-G.inn.pos[1])<2*t.s0+.2&&hypot(b[0]-a[0]*k,b[2]-a[2]*k)<.95*t.s0+1.5*G.inn.s0*max(.25,k)?1:0}t.shy=calm?w:clamp((t.shy||0)+(w&&G.k>.2?dt/.3:-dt/.4))}
    G.idle+=dt;if(G.idle>.5&&!ptr.down&&!o.auto?.())G.to=mix(G.to,round(G.to),1-exp(-dt*3));const w=G.u;G.u=mix(G.u,G.to,1-exp(-dt*(G.push?3.2:7)));if(G.idle>1)G.push=0;if(abs(G.u-w)>.0015){const q=exp(-dt*5);G.ly*=q;G.lp*=q}
    const n=G.at();if(n!==stopN){stopN=n;relabel()}
    if(G.roam){const f=norm(sub(G.roam.t,G.roam.p)),s=norm(cross(f,[0,1,0])),K=(a,b)=>keys.has(a)||keys.has(b)?1:0,m=add(mul(f,K('KeyW','ArrowUp')-K('KeyS','ArrowDown')),s,K('KeyD','ArrowRight')-K('KeyA','ArrowLeft'));vel=mul(add(vel,m,dt*(o.speed||60)),exp(-dt*5));const[a,b]=o.box,p=add(G.roam.p,vel,dt).map((v,i)=>clamp(v,a[i],b[i]));G.roam.p=p;G.roam.t=add(p,f)}
    G.k=min(1,G.k+dt/G.T);let q=aim();if(!G.inn&&!G.roam&&(G.ly||G.lp))q={p:q.p,t:add(q.p,turned(norm(sub(q.t,q.p)),G.ly,G.lp),len(sub(q.t,q.p))),f:q.f};
    if(G.from&&G.k<1){const e=G.k*G.k*(3-2*G.k),a=G.from,A=norm(sub(a.t,a.p)),B=norm(sub(q.t,q.p)),p=lerp3(a.p,q.p,e);q={p,t:add(p,norm(lerp3(A,B,e)),mix(len(sub(a.t,a.p)),len(sub(q.t,q.p)),e)),f:mix(a.f,q.f,e)}}G.now=q};
  return G}
/* joins a scene and its camera into one option for the tabs */
function scene(o,G){o.tools=[{label:()=>G.inn?'Back':G.roam?'Back to the tour':G.o.steps?'Next: '+(G.o.order||G.o.toys)[0].p.title:G.nextName(),do(){G.inn?G.leave():G.roam?G.free(false):G.o.steps?G.enter((G.o.order||G.o.toys)[0]):G.next()}},{label:()=>{if(!G.inn)return'';const L=G.o.order||G.o.toys;return'Next: '+L[(L.indexOf(G.inn)+1)%L.length].p.title},do(){G.next()}},{label:()=>G.inn||G.roam?'':'Roam',do(){G.free(true)}},...(o.more||[])];
  Object.defineProperties(o,{keys:{get:()=>!!G.roam},say:{get:()=>{const t=matchMedia('(pointer:coarse)').matches,c=t?'Tap':'Click';return G.inn?(rowsOf(G.inn.p).length?c+' a block to open that project. Drag to look around it.':c+' it to read more.'):G.roam?(t?'Drag to look, pinch to move. ':'W A S D to move, drag to look. ')+c+' a toy to go in.':o.intro?o.intro(t,c):(t?'Swipe up to move along, sideways to look. ':'Scroll to move along, drag to look around. ')+c+' a toy to go in.'}}});
  for(const k of['wheel','pinch','down','drag','tap','pick'])o[k]=o[k]||G[k];const s=o.step;o.orbit=false;o.step=function(dt,t){G.step(dt);const n=G.now;this.eye={p:n.p,t:n.t,u:[0,1,0]};cam.fov=n.f;cam.tgt=n.t;s&&s.call(this,dt,t)};
  const e=o.enter;o.enter=function(){G.inn=G.roam=null;G.k=1;G.u=G.to=0;G.ly=G.lp=0;for(const t of G.o.toys)t.up=0;e&&e.call(this)};return o}

/* ---------- a glitchy television: four projects at a time ---------- */
function telly(){const PW=200,PH=150,ANG=8,cv=document.createElement('canvas');cv.width=640;cv.height=480;const cx=cv.getContext('2d'),shots={},pics={},show=[null,null,null,null],stat=[1,1,1,1];let key=null,list=[],off=0,tm=0,tick=0,noise=1,M=null;
  const scr=param((u,v)=>{const x=u*2-1,y=v*2-1,m=max(abs(x),abs(y))||1,f=m/pow(pow(abs(x),7)+pow(abs(y),7),1/7)||1;return[x*f*.5,y*f*.5,.05*(1-x*x)*(1-y*y)]},24,18),T={canvas:cv,mesh:scr,mat:null,stat,glitch:.2,time:0};
  const load=()=>{for(let i=0;i<4;i++){const n=list[off+i]||null;if(n!==show[i]){show[i]=n;stat[i]=1}}};
  const shotOf=p=>shots[p.id]||(shots[p.id]=(()=>{const c=document.createElement('canvas');c.width=PW;c.height=PH*ANG;return{c,x:c.getContext('2d'),n:0}})());
  function paint(){for(let i=0;i<4;i++){const t=show[i],x=i%2*320,y=(i>>1)*240;if(!t){cx.fillStyle='#223';cx.fillRect(x,y,320,240);continue}const p=t.img&&(pics[t.img]||(pics[t.img]=Object.assign(new Image,{src:t.img})));cx.imageSmoothingEnabled=false;
      if(p&&p.complete&&p.naturalWidth){const s=max(320/p.naturalWidth,240/p.naturalHeight),w=320/s,h=240/s;cx.drawImage(p,(p.naturalWidth-w)/2,(p.naturalHeight-h)/2,w,h,x,y,320,240)}
      else{const s=shotOf(t.cat);if(s.n)cx.drawImage(s.c,0,(floor(time*3+i*2.7)%s.n)*PH,PW,PH,x,y,320,240);else{cx.fillStyle=css(t.c);cx.fillRect(x,y,320,240)}}
      const l=t.lab.split('|');cx.font='900 27px Chiki';cx.textAlign='left';l.forEach((s,j)=>{const w=cx.measureText(s).width,Y=y+(i>1?208:228)-(l.length-1-j)*34,X=x+(i%2?14:26);cx.fillStyle='#000';cx.fillRect(X,Y-27,min(284,w+16),34);cx.fillStyle='#fff';cx.fillText(s,X+8,Y,268)})}cx.fillStyle='#000';cx.fillRect(317,0,6,480);cx.fillRect(0,237,640,6)}
  return{T,show,set(k,l){if(k===key)return;key=k;list=l;off=0;tm=0;noise=1;load()},
    step(dt,t){if((tm+=dt)>5&&list.length>4){off=off+4>=list.length?0:off+4;tm=0;noise=.8;load()}noise=max(0,noise-dt*1.4);T.glitch=mix(T.glitch,calm?.05:.09+noise*.5+(sin(t*.9)*sin(t*2.3)>.88?.3:0),.25);T.time=t;for(let i=0;i<4;i++)stat[i]=show[i]?max(0,stat[i]-dt*2.4):.6;if((tick-=dt)<0){tick=.09;paint();T.fresh=true}},
    /* films the little models one frame at a time; call it first in draw() */
    film(o){const t=show.find(t=>t&&!t.img&&shotOf(t.cat).n<ANG);if(!t)return;const s=shotOf(t.cat);snap(t.cat.id,s.n/ANG*TAU,inkOn(t.c)===C.black?C.blue:C.yellow,s.x,0,s.n*PH,PW,PH);s.n++;camera(o)},
    /* stands on pos, one unit = one unit of screen height x s */
    draw(pos,q,s,c=C.wood){const at=(x,y,z)=>add(pos,qrot(q,mul([x,y,z],s))),B=(w,h,d,x,y,z,c,g=0)=>put(box(w,h,d,.05),xf(at(x,y,z),q,s),c,g);T.mat=xf(M=at(0,.72,.06),q,[1.33*s,s,1.2*s]);B(2.05,1.3,.7,.25,.72,-.37,c);B(1.46,1.12,.08,0,.72,0,C.black,.3);B(.4,1.06,.06,.98,.72,.04,C.sand);
      const f=qmul(q,qaxis(1,0,0,PI/2));put(S.drum,xf(at(.98,1.02,.1),f,[.26*s,.08*s,.26*s]),C.black,.4);put(S.drum,xf(at(.98,.7,.1),f,[.16*s,.08*s,.16*s]),C.red,.4);for(let i=0;i<4;i++)B(.28,.03,.03,.98,.34+i*.07,.08,C.bark);for(const x of[-.55,1.05])put(S.cyl,seg(at(x,.1,-.3),at(x+(x<0?-.08:.08),0,-.3),.04*s),C.bark);
      const w=calm?0:sin(time*17)*T.glitch*.03;for(const e of[-1,1]){const b=at(.25+e*(.5+w),1.95,-.3);put(S.cyl,seg(at(.25,1.36,-.3),b,.014*s),C.steel,.6);put(S.ball,xf(b,q,.07*s),C.red,.5)}this.q=q;this.s=s},
    hit(r){if(!M)return null;const n=qrot(this.q,[0,0,1]),p=onPlane(r,M,n);if(!p)return null;const d=qrot(qinv(this.q),sub(p,M)),u=d[0]/(1.33*this.s),v=d[1]/this.s;return abs(u)<.5&&abs(v)<.5?{t:len(sub(p,r.o)),item:show[(u<0?0:1)+(v>0?0:2)]}:null}}}
/* the loose bits every desk has */
const mug=(x,y,z,s=1)=>[[memo.mug||(memo.mug=lathe([[0,0],[.3,0],[.32,.7],[.27,.7],[.25,.08],[0,.08]],24)),xf([x,y,z],Q0,s),C.red,.4],...[['yellow',.1,.2],['sky',-.12,.1],['lime',.02,-.16],['black',-.05,.05]].flatMap(([c,a,b])=>{const p=[x+a*s*.6,y+.1*s,z+b*s*.6],q=[x+a*s*2.2,y+1.35*s,z+b*s*2];return[rod(p,q,.045*s,C[c],.2),[S.cone,xf(q,qto([0,1,0],norm(sub(q,p))),[.1*s,.16*s,.1*s]),C.wood]]})];
const lamp=(x,y,z,s,c)=>[[S.drum,xf([x,y+.06*s,z],Q0,[.9*s,.12*s,.9*s]),c,.3],rod([x,y,z],[x-.3*s,y+1.5*s,z],.05*s,C.black),rod([x-.3*s,y+1.5*s,z],[x+.7*s,y+2.5*s,z+.1*s],.05*s,C.black),orb([x-.3*s,y+1.5*s,z],.09*s,C.yellow),[memo.shade||(memo.shade=lathe([[.16,.3],[.5,-.3],[.46,-.3],[.12,.3]],24)),xf([x+.85*s,y+2.4*s,z+.1*s],qaxis(0,0,1,.5),s),c,.3],orb([x+.95*s,y+2.2*s,z+.1*s],.16*s,C.white,.9)];
const books=(x,y,z,n,s=1,h0=1)=>Array.from({length:n},(_,i)=>{const h=(1.05+((i*7)%4)*.11)*s*h0,w=(.18+((i*5)%3)*.06)*s;const b=bx(w,h,.8*s,x+w/2,y+h/2,z,C[PAL[(i*3+n)%11]],Q0,0,.02);x+=w+.015;return b});
