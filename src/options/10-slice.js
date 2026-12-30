/* 10 SLICE: a solid lump with rooms hidden inside. Drag the cut through it like an architect's section. */
OPT.push((()=>{
  let lump,rooms=[],z=3.6,to=.9,held=false;
  const L=[[-3.75,1.8,.35,1.12],[-1.15,1.4,.2,1.08],[1.5,1.6,1,1.18],[4.1,1.85,0,1.05],[-3.2,4.1,-.6,1.1],[-.45,3.95,.5,1.12],[2.35,4.15,-.4,1.15],[-1.75,6.25,-.1,.95],[.85,6.35,.3,1.05],[4.5,4.1,.6,.82]];
  return{id:'slice',name:'Slice',bg:'#00b050',font:'N9',hint:'Drag left and right to move the cut. Click a room to open it.',touchHint:'Drag left and right to move the cut. Tap a room to open it.',cam:{pitch:.16,dist:23,need:17,yaw:.3,tgt:[0,3.6,0]},shadow:13,sun:norm([.45,.85,.95]),orbit:false,cursor:'ew-resize',cap:[...C.black,1],tint:[.50,.46,.66],
    init(){const nz=(a,b)=>.16*sin(a*3+b*2)+.12*sin(b*5-a)+.09*cos(a*7+b*3);
      lump=param((u,v)=>{const s=sph(u,v),k=1+nz(s[0]*1.6,s[1]*1.9+s[2])*.26,e=pow(abs(s[0])**2.6+abs(s[1])**2.6+abs(s[2])**2.6,-1/2.6);return[s[0]*e*k*6.5,max(-.02,3.9+s[1]*e*k*4.5),s[2]*e*k*3.2]},90,54);
      /* room walls face inwards, so the solid between them shows black when it is cut */
      const pw=(x,e)=>sign(x)*pow(abs(x),e),sq=(e,h)=>param((u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[pw(cos(b),e)*pw(cos(a),e),pw(sin(b),e)*h,-pw(cos(b),e)*pw(sin(a),e)]},36,20,null,true);const Q=[sq(.45,.82),sq(1,.95),sq(.3,.7),sq(.7,.9)];
      rooms=PROJ.map((p,i)=>({p,c:[L[i][0]*1.02,L[i][1]*1.04+.16,L[i][2]],r:L[i][3]*1.12,m:Q[i%4],h:[.82,.95,.7,.9][i%4],col:p.c===C.white?C.yellow:p.c}))},
    enter(){z=3.6;to=.75},down(){return true},drag(r,dx){to=clamp(to+dx*.0085,-2.6,3.7)},wheel(d){to=clamp(to-d*.004,-2.6,3.7)},
    step(dt,t){z=mix(z,to,1-exp(-dt*(ptr.down?16:3)));this.clip=[0,0,1,z];cam.yaw=.3+(ptr.over&&!ptr.touch?(ptr.x/innerWidth-.5)*-.35:0)*1;cam.yaw=this.y=mix(this.y??.3,cam.yaw,dt*3)},
    draw(){put(S.ground,xf([0,0,0]),this.bgc);put(lump,xf([0,0,0]),C.yellow);
      rooms.forEach((o,i)=>{const[x,y,q]=o.c,R=o.r,H=R*o.h,f=y-H;put(o.m,xf(o.c,Q0,R),o.col);const c=o.col===C.yellow?C.blue:C.yellow,w=i%2?C.white:c,k=R*.5;
        /* one thing to play on in every room */
        if(i%5===0)put(S.arch,xf([x-k*.9,f+k*.62,q-.1],Q0,[k,k*1.15,k*.8]),w,.02);if(i%5===1)put(S.stair,xf([x+k*.75,f+k*.6,q-.1],Q0,[k*1.1,k,k]),w,.02);if(i%5===2){put(S.quarter,xf([x-k*.95,f+k*.5,q-.1],Q0,[k*1.1,k,k]),w,.02)}if(i%5===3)put(S.cone,xf([x+k*.8,f+k*.62,q-.1],Q0,[k,k*1.2,k]),w,.3);if(i%5===4)put(S.wedge,xf([x-k*.9,f+k*.5,q-.1],Q0,[k*1.1,k,k]),w,.02);
        const b=calm?.0:abs(sin(time*2.2+i*1.7));put(S.ball,xf([x+(i%5===1||i%5===3?-1:1)*k*.7,f+.24+b*H*.75,q],Q0,.4),C.white,.5);
        print(o.p.word,[x,y+H*.38,q-R*.72],Q0,R*1.42,R*.46,inkOn(o.col))});
      /* the frame that carries the cut */
      const e=[[-7.6,.05],[7.6,.05],[7.6,8.9],[-7.6,8.9]];e.forEach((a,i)=>{const b=e[(i+1)%4];put(S.cyl,seg([a[0],a[1],z-.07],[b[0],b[1],z-.07],.06),C.white)})},
    pick(r){const p=onPlane(r,[0,0,z],[0,0,1]);if(!p)return null;let b=null;for(const o of rooms){if(o.c[2]-o.r*.75>z||o.c[2]+o.r<z)continue;const d=hypot((p[0]-o.c[0])/o.r,(p[1]-o.c[1])/(o.r*o.h));if(d<1.02&&(!b||d<b.d))b={d,p:o.p}}return b&&b.p}}
})());
