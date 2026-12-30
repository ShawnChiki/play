/* 10 SLICE: a lump full of rooms joined by tunnels, with little creatures living in it. Drag the cut to see in;
   point at a room and they all run there. */
OPT.push((()=>{
  let lump,rooms=[],tun=[],cr=[],z=3.6,to=.9,hot=null,ym=.3;const HR=.84;
  const L={parkour:[-4.15,1.75,.25,1.16],skateparks:[-1.35,1.5,-.2,1.12],games:[1.4,1.6,.35,1.16],tools:[4.2,1.85,-.15,1.1],playgrounds:[-4.6,4.25,-.1,1.08],movies:[-1.95,4.0,.35,1.14],installations:[.75,4.15,-.25,1.14],inflatables:[3.4,4.4,.25,1.12],sculptures:[-3.1,6.55,0,1.04],about:[-.4,6.6,.2,1.04],teaching:[2.2,6.65,-.1,1.04]};
  const T=['parkour skateparks','skateparks games','games tools','parkour playgrounds','skateparks movies','tools inflatables','games installations','movies installations','installations inflatables','playgrounds sculptures','movies about','sculptures about','about teaching','inflatables teaching','playgrounds movies'];
  const TR=.36,floorOf=r=>r.c[1]-r.r*HR+.02;
  /* a creature's stop inside a room, spread along its floor */
  const seat=(r,u)=>[r.c[0]+u*r.r*.55,floorOf(r)+.14,r.c[2]+.05];
  function route(a,b){const prev=new Map([[a,null]]),q=[a];while(q.length){const n=q.shift();if(n===b)break;for(const t of tun){const m=t.a===n?t.b:t.b===n?t.a:null;if(m&&!prev.has(m)){prev.set(m,n);q.push(m)}}}const o=[];for(let n=b;n&&n!==a;n=prev.get(n))o.unshift(n);return o}
  /* walk: along the floor to the tunnel mouth, through, and down to the next floor */
  function leg(c,b){const a=c.room,t=tun.find(t=>t.a===a&&t.b===b||t.b===a&&t.a===b),P=t.a===a?t.pts:t.pts.slice().reverse();const f=q=>[q[0],q[1]-TR+.16,q[2]];c.path=[c.p,f(P[0]),f(P[1]),seat(b,c.u)];c.i=0;c.k=0;c.next=b}
  return{id:'slice',n:'0',name:'Slice',bg:'#00b050',font:'N9',hint:'Drag left and right to cut. Point at a room and everyone runs there. Click it to open it.',touchHint:'Drag left and right to cut through. Tap a room to open it.',cam:{pitch:.14,dist:22,need:16.5,yaw:.3,tgt:[0,4,0]},shadow:13,sun:norm([.45,.85,.95]),orbit:false,cursor:'ew-resize',cap:[...C.black,1],tint:[.70,.66,.80],
    init(){const nz=(a,b)=>.16*sin(a*3+b*2)+.12*sin(b*5-a)+.09*cos(a*7+b*3);
      lump=param((u,v)=>{const s=sph(u,v),k=1+nz(s[0]*1.6,s[1]*1.9+s[2])*.2,e=pow(abs(s[0])**3+abs(s[1])**3+abs(s[2])**3,-1/3);return[s[0]*e*k*6.75,max(-.02,4.1+s[1]*e*k*4.75),s[2]*e*k*2.75]},96,60);
      const pw=(x,e)=>sign(x)*pow(abs(x),e),e=.45;this.room=param((u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[pw(cos(b),e)*pw(cos(a),e),pw(sin(b),e)*HR,-pw(cos(b),e)*pw(sin(a),e)]},56,32,null,true);this.tube=param((u,v)=>[.5*cos(u*TAU),v-.5,-.5*sin(u*TAU)],24,1,null,true);
      rooms=PROJ.map(p=>{const l=L[p.id];return{p,c:[l[0],l[1],l[2]*.35],r:l[3],col:p.id==='movies'?C.red:p.id==='parkour'?C.orange:p.id==='installations'?C.blue:p.id==='tools'?C.sky:p.id==='skateparks'?C.yellow:p.id==='sculptures'?C.pink:p.id==='playgrounds'?C.sky:p.id==='inflatables'?C.yellow:p.c}});const R=id=>rooms.find(r=>r.p.id===id);
      tun=T.map(s=>{const[a,b]=s.split(' ').map(R),d=norm(sub(b.c,a.c)),fl=abs(d[1])<.6,A=add(a.c,[0,fl?-a.r*HR+TR+.04:0,0]),B=add(b.c,[0,fl?-b.r*HR+TR+.04:0,0]);return{a,b,A,B,pts:[add(A,norm(sub(B,A)),a.r*.8),add(B,norm(sub(A,B)),b.r*.8)]}});
      const pa=new Float32Array(160),pb=new Float32Array(160);rooms.forEach((r,i)=>{pa.set([...r.c,r.r],i*4);pb.set([HR,0,0,0],i*4)});tun.forEach((t,i)=>{const k=(i+rooms.length)*4;pa.set([...t.A,TR],k);pb.set([...t.B,1],k)});this.prims={n:rooms.length+tun.length,A:pa,B:pb};
      const cs=['yellow','pink','sky','lime','orange','white','red'];cr=Array.from({length:15},(_,i)=>{const room=rooms[i%rooms.length],u=((i*.37)%1)*2-1;return{room,u,p:seat(room,u),c:C[cs[i%7]],s:.24+.07*((i*7)%3),wait:rnd(.2,3),t:rnd(9),path:null,face:1,sp:rnd(1.5,2.3)}})},
    enter(){z=3.4;to=.1},down(){return true},drag(r,dx){to=clamp(to+dx*.0075,-2,3.4)},wheel(d){to=clamp(to-d*.0035,-2,3.4)},
    move(r){const p=this.pick(r);hot=p?rooms.find(o=>o.p===p):null},
    step(dt){z=mix(z,to,1-exp(-dt*(ptr.down?16:3)));this.clip=[0,0,1,z];ym=mix(ym,.3+(ptr.over&&!ptr.touch?(ptr.x/innerWidth-.5)*-.4:0),dt*3);cam.yaw=ym;
      for(const c of cr){c.t+=dt;if(c.path){const run=hot?2.1:1;c.k+=dt*c.sp*run/max(.05,len(sub(c.path[c.i+1],c.path[c.i])));if(c.k>=1){c.k=0;c.i++;if(c.i>=c.path.length-1){c.p=c.path[c.path.length-1];c.path=null;c.room=c.next;c.wait=hot?0:rnd(.6,4)}}if(c.path){const a=c.path[c.i],b=c.path[c.i+1];c.p=lerp3(a,b,c.k);if(abs(b[0]-a[0])>.05)c.face=sign(b[0]-a[0])}}
        else if((c.wait-=dt)<0||hot&&c.room!==hot){let n;if(hot){if(c.room===hot){c.wait=.5;continue}n=route(c.room,hot)[0]}else{const o=tun.filter(t=>t.a===c.room||t.b===c.room),t=pick(o);n=t.a===c.room?t.b:t.a}if(n)leg(c,n)}}},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);put(lump,xf([0,0,0]),C.yellow);
      rooms.forEach((o,i)=>{const[x,y,q]=o.c,R=o.r,f=floorOf(o);put(this.room,xf(o.c,Q0,R),o.col,-(i+1));putThing2(o.p.id,[x,f,q-R*.3],qaxis(0,1,0,.12),R*1.12);print(o.p.word,[x,y+R*HR*.5,q-R*.66],Q0,R*1.36,o.p.word.includes('|')?R*.5:R*.34,inkOn(o.col))});
      tun.forEach((t,i)=>put(this.tube,seg(t.A,t.B,TR),C.white,-(i+1+rooms.length)));
      for(const c of cr){const G=c.p[2]<z+.3?.77:.3,w=c.path?abs(sin(c.t*9)):hot&&c.room===hot?abs(sin(c.t*7)):.12*abs(sin(c.t*2)),s=c.s,p=add(c.p,[0,s*.32+w*.13,0]),q=1+(.5-w)*.22,turn=c.path?c.face*.7:sin(c.t*.6)*.5,o=qaxis(0,1,0,turn);put(S.ball,xf(p,o,[s*1.25,s*1.35*q,s*1.2]),c.c,G);for(const e of[-1,1]){const a=add(p,qrot(o,[e*s*.26,s*.2,s*.5]));put(S.ball,xf(a,o,s*.42),C.white,G);put(S.ball,xf(add(a,qrot(o,[0,0,s*.15])),o,s*.2),C.black,G);put(S.ball,xf(add(p,[e*s*.3,-s*.62*q,.02]),o,[s*.34,s*.22,s*.5]),c.c,G)}}
      const e=[[-7.7,.05],[7.7,.05],[7.7,9.35],[-7.7,9.35]];e.forEach((a,i)=>{const b=e[(i+1)%4];put(S.cyl,seg([a[0],a[1],z-.07],[b[0],b[1],z-.07],.06),C.white)})},
    pick(r){const p=onPlane(r,[0,0,z],[0,0,1]);if(!p)return null;let b=null;for(const o of rooms){if(o.c[2]-o.r*.8>z)continue;const d=hypot((p[0]-o.c[0])/o.r,(p[1]-o.c[1])/(o.r*HR));if(d<1.1&&(!b||d<b.d))b={d,p:o.p}}return b&&b.p}}
})());
