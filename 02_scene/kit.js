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
const RH=1.3,TH=.36,SW=2.6,PAL=['yellow','blue','white','red','sky','black','orange','green','pink','lime','violet'];
/* its projects as square pictures in rows, bottom row first */
function rowsOf(p){const tall=innerWidth<innerHeight,L=ITEMS.filter(t=>t.cat===p),n=L.length,N=tall?(n<3?n:n===4?2:3):n<4?n:n===4?4:n<9?4:n<13?5:6;if(p.rows&&p.rk===N)return p.rows;p.rk=N;const out=[];for(let i=0;i<n;i+=N)out.push(L.slice(i,i+N).map((t,k,a)=>({t,w:1.08,x:(k-(a.length-1)/2)*1.12,c:C[PAL[(p.i*3+(i+k)*4)%11]],z:0})));return p.rows=out.reverse()}
const highOf=p=>rowsOf(p).length*RH+TH+1.25, tall=t=>{const y=rowsOf(t.p).length*RH*t.s0;return!t.h?0:t.rows?max(y,t.h):y+t.h};
const toy=(id,pos,yaw=0,s=1,o)=>({p:cat(id),pos,yaw,q:yawOf(yaw),s0:s,up:0,hop:0,hv:0,...o});
const sizeOf=t=>(t.fit?mix(t.s0,min(t.s0,t.fit/highOf(t.p)),t.up):t.s0)*(1-.99*(t.shy||0));
const liftUp=t=>{let y=0;const R=rowsOf(t.p);R.forEach((_,j)=>y+=RH*smooth(0,1,t.up*(R.length+.6)-j));return y};
/* a title broken into lines, for a card with no picture yet */
const WR={},wrapped=s=>WR[s]||(WR[s]=(()=>{const n=max(9,Math.ceil(Math.sqrt(s.length*2.6))),L=[''];for(const w of s.split(' ')){const e=L.length-1;if(L[e]&&(L[e]+' '+w).length>n)L.push(w);else L[e]+=(L[e]?' ':'')+w}return L.join('|')})());
function drawRows(t){const s=sizeOf(t),R=rowsOf(t.p);let y=0;R.forEach((r,j)=>{const f=smooth(0,1,t.up*(R.length+.6)-(R.length-1-j));if(f>.01)for(const b of r){const h=b===t.hot,k=f*(h?1.07:1),Z=h?.16:0,at=(x,v,z)=>add(t.pos,qrot(t.q,mul([b.x+x*k,y+RH/2+v*k,z+Z],s))),l=b.t.lab,two=l.includes('|');put(S.cube,xf(at(0,0,0),t.q,[1.06*k*s,1.25*k*s,.04*s]),h?C.yellow:C.white,.3);put(S.cube,xf(at(0,.1,.021),t.q,[k*s,k*s,.004*s]),b.c,.99);if(b.t.img)pic(image(b.t.img),xf(at(0,.1,.026),t.q,[k*s,k*s,1]),.99);else if(f>.7){const w=wrapped(b.t.title);print(w,at(0,.1,.03),t.q,.9*s,min(.86,.21*w.split('|').length)*s,inkOn(b.c),1,40)}if(f>.7&&b.t.img)print(l,at(0,-.51,.026),t.q,1.0*s,(two?.2:.13)*s,C.black,1,40)}y+=RH});return y}
function drawTop(t,p,q,s){put(S.cube,xf(add(p,qrot(q,[0,TH/2*s,0])),q,[1.7*s,TH*s,.86*s]),t.p.c);for(const f of['front','back'])printOn(t.p.word.replace('|',' '),p,q,f,[0,TH/2*s,(f==='front'?.433:-.433)*s],1.56*s,.27*s,inkOn(t.p.c));
  const k=clamp(t.hop,-.3,.6);putThing2(t.p.id,add(p,qrot(q,[0,(TH+max(0,k)*.5)*s,0])),q,[1.15*s*(1-k*.18),1.15*s*(1+k*.3),1.15*s*(1-k*.18)])}
const drawToy=t=>{const y=drawRows(t);drawTop(t,add(t.pos,[0,y*sizeOf(t),0]),t.q,sizeOf(t))};
const stepToy=(t,dt,hot)=>{if(hot&&!t.was)t.hv=calm?0:3.4;t.was=hot;t.hv+=(-t.hop*150-t.hv*8)*dt;t.hop+=t.hv*dt};
/* what a ray touches first on a toy: one of its project blocks, or the toy itself */
function hitToy(t,r){const s=sizeOf(t),y=liftUp(t),B=(x,yy,z,h)=>hitBox(r,add(t.pos,qrot(t.q,mul([x,yy,z],s))),t.q,mul(h,s));let b=B(0,y+.76,0,[.85,.76,.43]);if(b)b={t:b.t,toy:t};if(t.up>.6)rowsOf(t.p).forEach((R,j)=>R.forEach(k=>{const h=B(k.x,(j+.5)*RH,0,[k.w/2,RH/2,.36]);if(h&&(!b||h.t<b.t))b={t:h.t,toy:t,block:k}}));return b}

/* ---------- the camera: a tour you scroll through, toys you can go into, and free roaming ---------- */
const turned=(d,y,p)=>{const Y=atan2(d[0],d[2])+y,q=clamp(Math.asin(clamp(d[1],-1,1))+p,-1.45,1.45);return[sin(Y)*cos(q),sin(q),cos(Y)*cos(q)]};
const crom=(a,b,c,d,t)=>a.map((_,i)=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t));
let theRig=null;addEventListener('popstate',()=>{const G=theRig;if(!G||!G.inn)return;if(!$('#card').hidden){$('#card').hidden=true;history.pushState({in:1},'');return}G.leave(1)});
/* from a to b by way of an opening: up to it, square through the middle, then on */
function through(a,v,b,e){const A=len(sub(v.p,a)),B=len(sub(b,v.p)),s=clamp(A/(A+B),.25,.75),hm=(p,T,q,U,k)=>{const k2=k*k,k3=k2*k;return p.map((x,i)=>(2*k3-3*k2+1)*x+(k3-2*k2+k)*T[i]+(3*k2-2*k3)*q[i]+(k3-k2)*U[i])},near=mul(sub(v.p,a),.6),off=mul(sub(b,v.p),.8),K=1.1*min(A/s,B/(1-s));return e<s?hm(a,near,v.p,mul(v.n,K*s),e/s):hm(v.p,mul(v.n,K*(1-s)),b,off,(e-s)/(1-s))}
function rig(o){/* o: stops() [{p,t,f,w,name}], toys, box [min,max] to roam in, loop (a pose moved L worlds in), order */
  const G={u:0,to:0,inn:null,roam:null,ly:0,lp:0,oy:0,op:.06,idle:9,k:1,T:1,from:null,hot:null,o};let vel=[0,0,0],axis=0,acc=0,stopN=-1;
  theRig=G;const wide=()=>innerWidth/innerHeight, fit=s=>{const f=s.f||.8,d=sub(s.p,s.t),l=len(d);return{p:add(s.t,mul(d,1/l),max(l,(s.w||0)/2/(Math.tan(f/2)*wide()),(s.v||0)/2/Math.tan(f/2))),t:s.t,f}};
  const P=j=>{const n=o.stops().length;if(o.loop){const L=floor(j/n);return o.loop(fit(o.stops()[j-L*n]),L)}return fit(o.stops()[clamp(j,0,n-1)])};
  /* where to look is turned the short way round, so the view can swing right about without flipping */const turnTo=(a,b,e,la,lb)=>{const Y=d=>atan2(d[0],d[2]),R=d=>Math.asin(clamp(d[1],-1,1)),y=Y(a);let w=Y(b)-y;w-=round(w/TAU)*TAU;const v=y+w*e,q=mix(R(a),R(b),e);return mul([sin(v)*cos(q),sin(q),cos(v)*cos(q)],mix(la,lb,e))},dirOf=s=>norm(sub(s.t,s.p)),farOf=s=>len(sub(s.t,s.p));
  /* gate: the last stop is a doorway back to the first one, so the way through it is the scene's own */const path=u=>{const i=floor(u),x=u-i,e=mix(x,x*x*(3-2*x),.75),N=o.stops().length,m=((i%N)+N)%N,b=P(i),c=P(i+1);if(o.gate&&m===N-1)return o.gate(x,b,c);const a=o.gate&&m===0?b:P(i-1),d=o.gate&&m===N-2?c:P(i+2),V=o.via&&o.via(b.p,c.p),p=V?through(b.p,V,c.p,e):crom(a.p,b.p,c.p,d.p,e),w=o.sway&&o.sway(m,x,p);if(w)p.forEach((v,j)=>p[j]=v+w[j]);return{p,t:add(p,turnTo(dirOf(b),dirOf(c),e,farOf(b),farOf(c))),f:mix(b.f,c.f,e)}};
  const inside=t=>{if(t.view)return fit(t.view(G.oy+(still?0:.03*sin(time*.6)),G.op-(t.op||.06)));const f=t.out&&wide()<1?1.2:t.f||.8,s=t.fit?min(t.s0,t.fit/highOf(t.p)):t.s0,H=tall(t)||highOf(t.p)*s,h=Math.tan(f/2),cols=max(1,...rowsOf(t.p).map(r=>r.length)),d=max(H/2/h*(t.out?1.7:t.rowUp?1.34:1.5),max(cols*1.14*s,t.rowUp?(t.w||0)*.8:max(SW*s,t.w||0))/2/(h*wide())*1.1)+.4*s,c=add(t.pos,[0,H*.47+(t.rows?min(0,t.rows[1])*.8:0)+(t.rowUp?H*.05:0),0]);return{p:add(c,turned(qrot(t.face||t.q,[0,0,1]),G.oy+(still?0:.035*sin(time*.6)),G.op+(still?0:.012*sin(time*.43))),d),t:c,f}};
  /* keep: the scene can stop a view backing out through a wall. What is lost in distance comes back as a wider lens */const kept=q=>{const p=o.keep&&!G.inn.out?o.keep(q.p):q.p,a=len(sub(q.p,q.t)),b=len(sub(p,q.t));return b>=a-.01?q:{p,t:q.t,f:2*Math.atan(Math.tan(q.f/2)*a/b)}};const aim=()=>G.inn?kept(inside(G.inn)):G.roam||path(G.u);
  const cut=(T=1.25)=>{G.from=G.now&&{p:G.now.p.slice(),t:G.now.t.slice(),f:G.now.f};G.k=calm?1:0;G.T=T};
  G.jump=pose=>{G.from=pose;G.now=pose};
  /* further away takes longer, and it swings out before it comes in */G.enter=t=>{if(!t||t===G.inn)return;shut();tip(null);G.inn=t;G.oy=0;G.op=t.op||.06;cut(G.now?clamp(1.3+len(sub(inside(t).p,G.now.p))*.05,1.6,3.2):1.6);G.oy=0;G.op=t.op||.06;G.ly=G.lp=0;o.onEnter&&o.onEnter(t);relabel();/* the phone's own back button comes out again too */if(!history.state||!history.state.in)history.pushState({in:1},'')};
  G.leave=pop=>{if(!G.inn)return;if(pop!==1&&history.state&&history.state.in)history.back();shut();cut(1.7);G.inn=null;G.ly=G.lp=0;relabel()};
  G.free=on=>{shut();if(on){const n=G.now,d=norm(sub(n.t,n.p));G.inn=null;G.roam={p:n.p.slice(),t:add(n.p,d),f:.9};vel=[0,0,0];G.k=1}else{cut(1.2);G.roam=null}relabel()};
  /* low: you cannot go back past the start until you have been all the way round */G.low=o.low??null;const go1=d=>{if(o.loop)G.to=G.low===null?G.to+d:max(G.low,G.to+d);else G.to=clamp(G.to+d,0,o.stops().length-1);G.idle=0};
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
  G.tap=r=>{if(o.tap&&o.tap(r))return true;const h=G.see(r);/* touching nothing at all is a way back out */if(!h){if(G.inn)G.leave();return true}if(h.toy!==G.inn)G.enter(h.toy);else open(h.block?h.block.t:h.toy.p);return true};
  G.pick=r=>{const x=o.pick&&o.pick(r);if(x){G.hot=null;return x}const h=G.see(r);G.hot=h&&h.toy;for(const t of o.toys)t.hot=h&&h.toy===t?h.block:null;return h&&(h.block?h.block.t:h.toy===G.inn?null:h.toy.p)};
  G.step=dt=>{if(ptr.touch||!ptr.over)G.hot=null;for(const t of o.toys){stepToy(t,dt,t===G.hot||t.cheer);t.up=calm?+(t===G.inn):clamp(t.up+(t===G.inn?dt/.95*(G.k>.35?1:0):-dt/.5))}
    /* anything standing between you and the toy you went into ducks out of the way */
    const E=G.inn&&G.now&&G.now.p;for(const t of o.toys){let w=0;if(E&&t!==G.inn){const a=sub(G.inn.pos,E),b=sub(t.pos,E),k=(a[0]*b[0]+a[2]*b[2])/(a[0]*a[0]+a[2]*a[2]);w=k>-.1&&k<.93&&abs(t.pos[1]-G.inn.pos[1])<2*t.s0+.2&&hypot(b[0]-a[0]*k,b[2]-a[2]*k)<.95*t.s0+1.5*G.inn.s0*max(.25,k)?1:0}t.shy=calm?w:clamp((t.shy||0)+(w&&G.k>.2?dt/.3:-dt/.4))}
    G.idle+=dt;if(G.idle>.5&&!ptr.down&&!o.auto?.())G.to=mix(G.to,round(G.to),1-exp(-dt*3));const w=G.u;G.u=mix(G.u,G.to,1-exp(-dt*(G.push?3.2:7)));if(o.pace){const p=o.pace(w)*dt*(1+max(0,abs(G.to-w)-1.5));G.u=w+clamp(G.u-w,-p,p)}if(G.idle>1)G.push=0;if(abs(G.u-w)>.0015){const q=exp(-dt*5);G.ly*=q;G.lp*=q}
    const n=G.at();if(n!==stopN){stopN=n;relabel()}
    if(G.roam){const f=norm(sub(G.roam.t,G.roam.p)),s=norm(cross(f,[0,1,0])),K=(a,b)=>keys.has(a)||keys.has(b)?1:0,m=add(mul(f,K('KeyW','ArrowUp')-K('KeyS','ArrowDown')),s,K('KeyD','ArrowRight')-K('KeyA','ArrowLeft'));vel=mul(add(vel,m,dt*(o.speed||60)),exp(-dt*5));const[a,b]=o.box,p0=add(G.roam.p,vel,dt).map((v,i)=>clamp(v,a[i],b[i])),p=o.wall?o.wall(G.roam.p,p0):p0;G.roam.p=p;G.roam.t=add(p,f)}
    G.k=min(1,G.k+dt/G.T);let q=aim();if(!G.inn&&!G.roam&&(G.ly||G.lp))q={p:q.p,t:add(q.p,turned(norm(sub(q.t,q.p)),G.ly,G.lp),len(sub(q.t,q.p))),f:q.f};
    if(G.from&&G.k<1){const k=G.k,e=k*k*k*(k*(6*k-15)+10),a=G.from,d=len(sub(q.p,a.p)),V=o.via&&o.via(a.p,q.p),m=V?a.p:add(add(lerp3(a.p,q.p,.5),dirOf(q),-d*.16),[0,1,0],d*.07),c=sub(mul(m,2),lerp3(a.p,q.p,.5)),p=V?through(a.p,V,q.p,e):[0,1,2].map(i=>(1-e)*(1-e)*a.p[i]+2*e*(1-e)*c[i]+e*e*q.p[i]);q={p,t:add(p,turnTo(dirOf(a),dirOf(q),smooth(0,1,min(1,k*1.12)),farOf(a),farOf(q))),f:mix(a.f,q.f,e)+.05*sin(e*PI)}}G.now=q};
  return G}
/* joins a scene and its camera into one option for the tabs */
function scene(o,G){const here=()=>o.station&&o.station();o.tools=[{label:()=>o.hand?'':G.inn?'Back':here()?'Open '+o.G.o.stops()[G.at()].name.replace(/^The /,'the '):G.roam?'Back to the tour':G.o.steps?'Next: '+(G.o.order||G.o.toys)[0].p.title:G.nextName(),do(){G.inn?G.leave():here()?G.enter(here()):G.roam?G.free(false):G.o.steps?G.enter((G.o.order||G.o.toys)[0]):G.next()}},{label:()=>{if(o.hand||G.roam)return'';if(!G.inn)return here()?innerWidth<700?'Next':G.nextName():'';const L=G.o.order||G.o.toys;return innerWidth<700?'Next':'Next: '+L[(L.indexOf(G.inn)+1)%L.length].p.title},do(){G.next()}},{label:()=>G.inn||G.roam||o.hand?'':'Roam',do(){G.free(true)}},...(o.more||[])];
  Object.defineProperties(o,{keys:{get:()=>!!G.roam},say:{get:()=>{const t=matchMedia('(pointer:coarse)').matches,c=t?'Tap':'Click';return G.inn?G.inn.say?G.inn.say(c):(rowsOf(G.inn.p).length?c+' a picture to open that project. Drag to look around it.':c+' it to read more.'):G.roam?(t?'Drag to look, pinch to move. ':'W A S D to move, drag to look. ')+c+' a toy to go in.':o.intro?o.intro(t,c):(t?'Swipe up to move along, sideways to look. ':'Scroll to move along, drag to look around. ')+c+' a toy to go in.'}}});
  for(const k of['wheel','pinch','down','drag','tap','pick'])o[k]=o[k]||G[k];const s=o.step;o.orbit=false;o.step=function(dt,t){G.step(dt);const n=G.now;this.eye={p:n.p,t:n.t,u:[0,1,0]};cam.fov=n.f;cam.tgt=n.t;s&&s.call(this,dt,t)};
  const e=o.enter;o.enter=function(){G.inn=G.roam=null;G.k=1;G.u=G.to=0;G.ly=G.lp=0;for(const t of G.o.toys)t.up=0;e&&e.call(this)};return o}

/* the loose bits every desk has */
const mug=(x,y,z,s=1)=>[[memo.mug||(memo.mug=lathe([[0,0],[.3,0],[.32,.7],[.27,.7],[.25,.08],[0,.08]],24)),xf([x,y,z],Q0,s),C.red,.4],...[['yellow',.1,.2],['sky',-.12,.1],['lime',.02,-.16],['black',-.05,.05]].flatMap(([c,a,b])=>{const p=[x+a*s*.6,y+.1*s,z+b*s*.6],q=[x+a*s*2.2,y+1.35*s,z+b*s*2];return[rod(p,q,.045*s,C[c],.2),[S.cone,xf(q,qto([0,1,0],norm(sub(q,p))),[.1*s,.16*s,.1*s]),C.wood]]})];
const lamp=(x,y,z,s,c)=>[[S.drum,xf([x,y+.06*s,z],Q0,[.9*s,.12*s,.9*s]),c,.3],rod([x,y,z],[x-.3*s,y+1.5*s,z],.05*s,C.black),rod([x-.3*s,y+1.5*s,z],[x+.7*s,y+2.5*s,z+.1*s],.05*s,C.black),orb([x-.3*s,y+1.5*s,z],.09*s,C.yellow),[memo.shade||(memo.shade=lathe([[.16,.3],[.5,-.3],[.46,-.3],[.12,.3]],24)),xf([x+.85*s,y+2.4*s,z+.1*s],qaxis(0,0,1,.5),s),c,.3],orb([x+.95*s,y+2.2*s,z+.1*s],.16*s,C.white,.9)];
const books=(x,y,z,n,s=1,h0=1)=>Array.from({length:n},(_,i)=>{const h=(1.05+((i*7)%4)*.11)*s*h0,w=(.18+((i*5)%3)*.06)*s;const b=bx(w,h,.8*s,x+w/2,y+h/2,z,C[PAL[(i*3+n)%11]],Q0,0,.02);x+=w+.015;return b});
