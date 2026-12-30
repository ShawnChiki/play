/* SLICE: a lump full of rooms joined by tunnels, with little creatures living in it. Scroll to zoom, drag to look around, pull the white
   frame to move the cut. Click a room to go inside it, then look around and take the tunnels. */
OPT.push((()=>{
  let lump,rooms=[],tun=[],cr=[],z=3.6,to=.9,hot=null,inn=null,fly=null,ly=0,lp=0,cutting=false,dist=22;const HOME=[0,4,0],F=[[-7.7,.05],[7.7,.05],[7.7,9.35],[-7.7,9.35]];const HR=.84;
  const L={parkour:[-4.15,1.75,.25,1.16],skateparks:[-1.35,1.5,-.2,1.12],games:[1.4,1.6,.35,1.16],tools:[4.2,1.85,-.15,1.1],playgrounds:[-4.6,4.25,-.1,1.08],movies:[-1.95,4.0,.35,1.14],installations:[.75,4.15,-.25,1.14],inflatables:[3.4,4.4,.25,1.12],sculptures:[-3.1,6.55,0,1.04],about:[-.4,6.6,.2,1.04],teaching:[2.2,6.65,-.1,1.04]};
  const T=['parkour skateparks','skateparks games','games tools','parkour playgrounds','skateparks movies','tools inflatables','games installations','movies installations','installations inflatables','playgrounds sculptures','movies about','sculptures about','about teaching','inflatables teaching','playgrounds movies'];
  const TR=.36,floorOf=r=>r.c[1]-r.r*HR+.02;
  /* a creature's stop inside a room, spread along its floor */
  const seat=(r,u)=>[r.c[0]+u*r.r*.55,floorOf(r)+.14,r.c[2]+.05];
  function route(a,b){const prev=new Map([[a,null]]),q=[a];while(q.length){const n=q.shift();if(n===b)break;for(const t of tun){const m=t.a===n?t.b:t.b===n?t.a:null;if(m&&!prev.has(m)){prev.set(m,n);q.push(m)}}}const o=[];for(let n=b;n&&n!==a;n=prev.get(n))o.unshift(n);return o}
  /* walk: along the floor to the tunnel mouth, through, and down to the next floor */
  function leg(c,b){const a=c.room,t=tun.find(t=>t.a===a&&t.b===b||t.b===a&&t.a===b),P=t.a===a?t.pts:t.pts.slice().reverse();const f=q=>[q[0],q[1]-TR+.16,q[2]];c.path=[c.p,f(P[0]),f(P[1]),seat(b,c.u)];c.i=0;c.k=0;c.next=b}
  const eyeOf=r=>add(r.c,[0,r.r*.08,r.r*.86]);
  const gaze=(e,y,p)=>add(e,[-sin(y)*cos(p),sin(p),-cos(y)*cos(p)]);
  /* fly along points; the view turns to follow, then settles */
  function flyTo(pts,room,look1){const a=inn||fly?{p:cur.eye.p,t:cur.eye.t}:{p:cam.eye.slice(),t:cam.tgt.slice()};const P=[a.p,...pts],L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+len(sub(P[i],P[i-1])));fly={P,L,k:0,T:clamp(L[L.length-1]/7,.7,2.2),from:norm(sub(a.t,a.p)),room,via:pts.length>1,look1}}
  const wide=()=>innerWidth<innerHeight?1.8:1.3;
  const enter=r=>{ly=0;lp=0;flyTo([eyeOf(r)],r)};
  function through(t){const a=inn,b=t.a===a?t.b:t.a,P=t.a===a?t.pts:t.pts.slice().reverse();const d=norm(sub(P[1],P[0]));ly=0;lp=0;flyTo([P[0],P[1],eyeOf(b)],b)}
  function leave1(){if(!inn)return;const y=cam.yaw,d=9,e=[inn.c[0]+sin(y)*d,inn.c[1]+1.2,inn.c[2]+cos(y)*d];cam.tgt=inn.c.slice();dist=d;cam.pitch=.13;to=max(to,.1);flyTo([e],null,inn.c)}
  const mouths=()=>inn?tun.filter(t=>t.a===inn||t.b===inn).map(t=>({t,p:t.a===inn?t.pts[0]:t.pts[1],to:t.a===inn?t.b:t.a})):[];
  const edge=r=>{const q=F.map(f=>project([f[0],f[1],z]));let m=1e9;q.forEach((a,i)=>{const b=q[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((r.x-a[0])*dx+(r.y-a[1])*dy)/(dx*dx+dy*dy));m=min(m,hypot(r.x-a[0]-dx*t,r.y-a[1]-dy*t))});return m<(ptr.touch?30:16)};
  return{id:'slice',name:'Slice',bg:'#00b050',font:'N9',hint:'Scroll to zoom, drag to look around. Pull the white frame to cut deeper. Click a room to go in.',touchHint:'Pinch to zoom, drag to look around. Pull the white frame to cut deeper. Tap a room to go in.',cam:{pitch:.14,dist:22,need:16.5,yaw:.3,tgt:[0,4,0]},pmin:-.12,pmax:.95,shadow:13,sun:norm([.45,.85,.95]),cap:[...C.black,1],tint:[.70,.66,.80],
    get orbit(){return !inn&&!fly},get cursor(){return cutting||this.nearEdge?'ew-resize':'grab'},
    get say(){return inn?(ptr.touch?'Drag to look around. Tap a tunnel to go through it.':'Drag to look around. Click a tunnel to go through it. Scroll back to leave.'):null},
    tools:[{label:()=>inn?'Open '+inn.p.title:'',do(){open(inn.p)}},{label:()=>inn?'Back out':'',do(){leave1()}},{label:()=>inn?'':'Cut deeper',do(){to=clamp(to-.7,-2.2,3.4)}},{label:()=>inn?'':'Pull back',do(){to=clamp(to+.7,-2.2,3.4)}}],
    init(){const nz=(a,b)=>.16*sin(a*3+b*2)+.12*sin(b*5-a)+.09*cos(a*7+b*3);
      lump=param((u,v)=>{const s=sph(u,v),k=1+nz(s[0]*1.6,s[1]*1.9+s[2])*.2,e=pow(abs(s[0])**3+abs(s[1])**3+abs(s[2])**3,-1/3);return[s[0]*e*k*6.75,max(-.02,4.1+s[1]*e*k*4.75),s[2]*e*k*2.75]},96,60);
      const pw=(x,e)=>sign(x)*pow(abs(x),e),e=.45;this.shell=param((u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[pw(cos(b),e)*pw(cos(a),e),pw(sin(b),e)*HR,-pw(cos(b),e)*pw(sin(a),e)]},56,32,null,true);this.tube=param((u,v)=>[.5*cos(u*TAU),v-.5,-.5*sin(u*TAU)],24,1,null,true);
      rooms=PROJ.map(p=>{const l=L[p.id];return{p,c:[l[0],l[1],l[2]*.35],r:l[3],col:p.id==='movies'?C.red:p.id==='parkour'?C.orange:p.id==='installations'?C.blue:p.id==='tools'?C.sky:p.id==='skateparks'?C.yellow:p.id==='sculptures'?C.pink:p.id==='playgrounds'?C.sky:p.id==='inflatables'?C.yellow:p.c}});const R=id=>rooms.find(r=>r.p.id===id);
      tun=T.map(s=>{const[a,b]=s.split(' ').map(R),d=norm(sub(b.c,a.c)),fl=abs(d[1])<.6,A=add(a.c,[0,fl?-a.r*HR+TR+.04:0,0]),B=add(b.c,[0,fl?-b.r*HR+TR+.04:0,0]);return{a,b,A,B,pts:[add(A,norm(sub(B,A)),a.r*.8),add(B,norm(sub(A,B)),b.r*.8)]}});
      const pa=new Float32Array(160),pb=new Float32Array(160);rooms.forEach((r,i)=>{pa.set([...r.c,r.r],i*4);pb.set([HR,0,0,0],i*4)});tun.forEach((t,i)=>{const k=(i+rooms.length)*4;pa.set([...t.A,TR],k);pb.set([...t.B,1],k)});this.prims={n:rooms.length+tun.length,A:pa,B:pb};
      const cs=['yellow','pink','sky','lime','orange','white','red'];cr=Array.from({length:15},(_,i)=>{const room=rooms[i%rooms.length],u=((i*.37)%1)*2-1;return{fan:i%3===0,room,u,p:seat(room,u),c:C[cs[i%7]],s:.24+.07*((i*7)%3),wait:rnd(.2,3),t:rnd(9),path:null,face:1,sp:rnd(1.5,2.3)}})},
    enter(){z=3.4;to=.1;inn=fly=null;dist=22;this.eye=null;cam.tgt=HOME.slice()},
    down(r){if(inn||fly)return true;cutting=edge(r);return cutting},
    drag(r,dx,dy){if(inn){ly+=dx*.0045;lp=clamp(lp+dy*.0035,-1.1,1.1)}else if(cutting)to=clamp(to+(dx+dy)*.0085,-2.2,3.4)},up(){cutting=false},
    /* zoom towards whatever is under the pointer; far enough in and you are inside */
    wheel(d,r){if(fly)return;if(inn){if(d>25)leave1();return}const k=clamp(1+d*.0014,.75,1.3),p=onPlane(r,[0,0,z],[0,0,1]),n=clamp(dist*k,3.2,27);if(d<0&&p){cam.tgt=lerp3(cam.tgt,[clamp(p[0],-6.5,6.5),clamp(p[1],.6,8.6),min(z,.3)],1-n/dist);if(n<4.2){const q=this.room(r);if(q){enter(q);dist=n;return}}}else cam.tgt=lerp3(cam.tgt,HOME,clamp((n-dist)/max(1,22-dist),0,1));dist=n},
    move(r){this.nearEdge=!inn&&!fly&&edge(r);if(inn||fly){hot=null;return}hot=this.nearEdge?null:this.room(r)},
    tap(r){if(fly)return true;if(inn){for(const m of mouths())if(hitBall(r,m.p,.62)){through(m.t);relabel();return true}return false}const q=this.room(r);if(q){enter(q);relabel()}return true},
    step(dt){z=mix(z,to,1-exp(-dt*(cutting?16:3)));if(!inn&&!fly){cam.yaw=clamp(cam.yaw,-1.3,1.3)}cam.dist=dist;cam.need=16.5*dist/22;cam.zoom=1;
      if(fly){const f=fly;f.k=min(1,f.k+dt/f.T);const e=f.k*f.k*(3-2*f.k),s=e*f.L[f.L.length-1];let i=1;while(i<f.L.length-1&&f.L[i]<s)i++;const p=lerp3(f.P[i-1],f.P[i],(s-f.L[i-1])/(f.L[i]-f.L[i-1]||1));const ahead=norm(sub(f.P[i],f.P[i-1])),end=f.look1?norm(sub(f.look1,p)):sub(gaze([0,0,0],ly,lp),[0,0,0]);let d=f.via?lerp3(lerp3(f.from,ahead,smooth(0,.22,f.k)),end,smooth(.72,1,f.k)):lerp3(f.from,end,e);d=norm(d);f.d=f.d?norm(lerp3(f.d,d,1-exp(-dt*9))):f.from;this.eye={p,t:add(p,f.d),u:[0,1,0]};const V=wide();cam.fov=f.room?mix(inn?V:.6,V,e):mix(V,.6,e);if(f.k>=1){const w=inn;inn=f.room;fly=null;if(!inn){this.eye=null;cam.fov=.6}if(w!==inn)relabel()}}
      else if(inn){const e=eyeOf(inn);this.eye={p:e,t:gaze(e,ly,lp),u:[0,1,0]};cam.fov=wide()}
      /* once you are inside, the front of the lump is whole again but light still comes through the cut */
      const inside=inn||fly&&fly.room&&fly.k>.8;this.shadowClip=[0,0,1,min(z,inside?.25:z)];this.clip=inside?null:[0,0,1,z];
      for(const c of cr){c.t+=dt;if(c.path){const run=hot&&c.fan?2.1:1;c.k+=dt*c.sp*run/max(.05,len(sub(c.path[c.i+1],c.path[c.i])));if(c.k>=1){c.k=0;c.i++;if(c.i>=c.path.length-1){c.p=c.path[c.path.length-1];c.path=null;c.room=c.next;c.wait=hot?0:rnd(.6,4)}}if(c.path){const a=c.path[c.i],b=c.path[c.i+1];c.p=lerp3(a,b,c.k);if(abs(b[0]-a[0])>.05)c.face=sign(b[0]-a[0])}}
        else if((c.wait-=dt)<0||c.fan&&hot&&c.room!==hot){let n;if(hot&&c.fan){if(c.room===hot){c.wait=.5;continue}n=route(c.room,hot)[0]}else{const o=tun.filter(t=>t.a===c.room||t.b===c.room),t=pick(o);n=t.a===c.room?t.b:t.a}if(n)leg(c,n)}}},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);put(lump,xf([0,0,0]),C.yellow);
      rooms.forEach((o,i)=>{const[x,y,q]=o.c,R=o.r,f=floorOf(o);put(this.shell,xf(o.c,Q0,R),o.col,-(i+1));putThing2(o.p.id,[x,f,q-R*.3],qaxis(0,1,0,.12),R*1.12);print(o.p.word,[x,y+R*HR*.5,q-R*.66],Q0,R*1.36,o.p.word.includes('|')?R*.5:R*.34,inkOn(o.col))});
      tun.forEach((t,i)=>put(this.tube,seg(t.A,t.B,TR),C.white,-(i+1+rooms.length)));
      for(const c of cr){const G=inn||c.p[2]<z+.3?.77:.3,w=c.path?abs(sin(c.t*9)):hot&&c.room===hot?abs(sin(c.t*7)):.12*abs(sin(c.t*2)),s=c.s,p=add(c.p,[0,s*.32+w*.13,0]),q=1+(.5-w)*.22,turn=c.path?c.face*.7:sin(c.t*.6)*.5,o=qaxis(0,1,0,turn);put(S.ball,xf(p,o,[s*1.25,s*1.35*q,s*1.2]),c.c,G);for(const e of[-1,1]){const a=add(p,qrot(o,[e*s*.26,s*.2,s*.5]));put(S.ball,xf(a,o,s*.42),C.white,G);put(S.ball,xf(add(a,qrot(o,[0,0,s*.15])),o,s*.2),C.black,G);put(S.ball,xf(add(p,[e*s*.3,-s*.62*q,.02]),o,[s*.34,s*.22,s*.5]),c.c,G)}}
      if(!inn&&!(fly&&fly.k>.5&&fly.room)){F.forEach((a,i)=>{const b=F[(i+1)%4],g=cutting||this.nearEdge?.11:.065;put(S.cyl,seg([a[0],a[1],z-.12],[b[0],b[1],z-.12],g),C.white,.77);put(S.ball,xf([(a[0]+b[0])/2,max(.3,(a[1]+b[1])/2),z-.12],Q0,cutting||this.nearEdge?.62:.46),C.yellow,.77)})}
      /* inside, every tunnel says where it goes */
      if(inn)for(const m of mouths()){const e=eyeOf(inn),f=norm(sub(e,m.p)),x=norm(cross([0,1,0],f)),y=cross(f,x),t=m.to.p.word,o=word(t),h=t.includes('|')?.25:.15,p=add(add(m.p,y,abs(m.to.c[1]-inn.c[1])>.6&&m.to.c[1]<inn.c[1]?.1:.46),f,.12),w=h*o.a;put(S.cube,basis(mul(x,w+.08),mul(y,h+.03),mul(f,.03),p),C.white,.77);decals.push(...basis(mul(x,w),mul(y,h),f,add(p,f,.02)),0,0,0,1,o.u0,o.v0,o.u1,o.v1)}},
    room(r){const p=onPlane(r,[0,0,min(z,.4)],[0,0,1]);if(!p)return null;let b=null;for(const o of rooms){if(o.c[2]-o.r*.8>z)continue;const d=hypot((p[0]-o.c[0])/o.r,(p[1]-o.c[1])/(o.r*HR));if(d<1.1&&(!b||d<b.d))b={d,o}}return b&&b.o},
    pick(r){if(fly)return null;if(inn){for(const m of mouths())if(hitBall(r,m.p,.62))return m.to.p;return hitBall(r,add(inn.c,[0,0,-inn.r*.3]),inn.r*.62)?inn.p:null}const o=this.room(r);return o&&o.p}}
})());
