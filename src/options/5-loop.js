/* LOOP: a playground with a studio in it. On the studio's desk is a model of the playground, with a studio in it. Scroll in for ever.
   One world is built once and drawn three times, each a tenth the size of the last. */
OPT.push((()=>{
  const K=.1,DT=2.05,HZ=-5.6,c0=[0,DT+.8*K,HZ],M=xf(c0,Q0,K),IM=xf(mul(c0,-1/K),Q0,1/K),to=(p,L)=>{for(;L>0;L--)p=add(c0,p,K);for(;L<0;L++)p=mul(sub(p,c0),1/K);return p};let G,toys,L0;
  const ph=()=>innerWidth/innerHeight<.8;
  const stops=()=>[{name:'The playground',p:[0,ph()?15:12.5,24],t:[0,.4,.4],w:ph()?20:29,f:.8},{name:'Down on the ground',p:[-1.2,3.1,15.5],t:[-.4,2.1,2],w:ph()?7:0,f:.85},{name:'The studio',p:[.6,3.7,4.4],t:[0,3.1,-6],f:.95},{name:'The desk',p:[0,3.9,-.7],t:[0,2.5,-5.8],f:.85}];
  function build(){const B=builder(),out=[];for(let i=0;i<72;i++){const a=i/72*TAU,r=13+.55*sin(a*3)+.4*sin(a*5+1);out.push([cos(a)*r,-sin(a)*r])}for(let i=0;i<72;i++){const p=out[i],q=out[(i+1)%72],n=norm([p[0]+q[0],0,p[1]+q[1]]);B.quad([0,0,0],[0,0,0],[p[0],0,p[1]],[q[0],0,q[1]],[0,1,0]);B.quad([p[0],-.8,p[1]],[q[0],-.8,q[1]],[q[0],0,q[1]],[p[0],0,p[1]],n);B.quad([0,-.8,0],[0,-.8,0],[p[0],-.8,p[1]],[q[0],-.8,q[1]],[0,-1,0])}
    const L=[[B.mesh(),xf([0,0,0]),C.green,0]];
    /* paths, trees, a pond */L.push([S.drum,xf([0,.01,5.2],Q0,[4,.06,14]),C.yellow,0],[S.drum,xf([-8.7,.01,-4.4],Q0,[5,.06,4]),C.sky,.7]);[[-10.4,-1,1],[10.8,3.6,.9],[-6.4,-7.4,1.3],[7.4,-8.2,1.2],[-10,7,.8]].forEach(([x,z,s])=>L.push(rod([x,0,z],[x+.2,1.7*s,z],.14*s,C.bark,0),orb([x+.2,2.2*s,z],.95*s,C.lime,.1),orb([x+.9*s,1.8*s,z+.2],.55*s,C.lime,.1)));
    /* the studio, open at the front, nothing square */
    L.push(fl(11.4,.12,9,0,.04,-4.6,C.red),fl(11.4,7,.25,0,3.55,-8.9,C.orange),fl(.25,7,8.6,-5.6,3.55,-4.7,C.yellow),fl(.25,7,8.6,5.6,3.55,-4.7,C.pink));for(let i=0;i<8;i++)for(let j=0;j<5;j++)if((i+j)%2)L.push(fl(1.3,.03,1.3,-4.55+i*1.3,.115,-7+j*1.3,j%2?C.white:C.black));
    L.push(rod([-5.9,7.05,-.4],[5.8,7.6,-.4],.2,C.blue),rod([-5.6,0,-.4],[-5.9,7.05,-.4],.2,C.blue),rod([5.6,0,-.4],[5.8,7.6,-.4],.2,C.blue),orb([-5.9,7.05,-.4],.4,C.white),orb([5.8,7.6,-.4],.4,C.yellow));
    /* the desk that holds the next world */
    L.push(bx(9.4,.24,3.4,0,DT-.12,HZ,C.white,Q0,0,.07));[[-4.2,-1.2,'blue'],[-4.2,1.2,'green'],[4.2,-1.2,'black'],[4.2,1.2,'red']].forEach(([x,z,c],i)=>L.push(rod([x,DT-.2,HZ+z],[x+(i%2?.25:-.2),.1,HZ+z],.15,C[c])));
    L.push(bx(10,.2,1.3,0,4.7,-8.2,C.blue,qaxis(0,0,1,.018)),...mug(2.0,DT,HZ-1.2,.55),...lamp(-1.9,DT,HZ-1.3,.62,C.red),...books(4.0,4.86,-8.2,4,.8));
    /* CV on the desk */L.push(bx(.55,.015,.75,1.75,DT+.012,HZ+1.05,C.white,yawOf(.2),0,.003));return L}
  const draw1=()=>{drawAll(L0);print('Shawn Chiki',[1.75+.07*-.8,DT+.024,HZ+.8],qmul(yawOf(.2),FACES.top),.42,.09,C.black);toys.forEach(drawToy)};
  const paper=r=>{const p=onPlane(r,[0,DT,0],[0,1,0]);return p&&abs(p[0]-1.75)<.32&&abs(p[2]-HZ-1.05)<.4};
  const o={id:'loop',name:'Loop',bg:'#00aeff',font:'N5',near:.02,far:700,tint:[.66,.58,.72],sun:norm([.42,.75,.9]),
    intro:(t,c)=>`${t?'Swipe up':'Scroll'} to go in, and keep going. ${c} a toy to see its projects.`,
    init(){const s=2;toys=[toy('playgrounds',[-7.6,0,1.6],.35,s),toy('parkour',[-4.9,0,7],.2,s),toy('skateparks',[5,0,6.8],-.2,s),toy('sculptures',[8.2,0,1],-.35,s),toy('inflatables',[9.4,0,-4.2],-.5,1.8),toy('tools',[-3.3,DT,HZ+.1],.15,.95),toy('about',[3.35,DT,HZ+.1],-.15,.95),toy('installations',[-3.9,4.76,-8.1],.05,.82),toy('teaching',[-1.7,4.79,-8.1],0,.82),toy('games',[.5,4.82,-8.1],0,.82),toy('movies',[2.7,4.85,-8.1],0,.82)];L0=build();
      const inL=r=>[0,1,-1].map(L=>[L,{o:to(r.o,-L),d:r.d,x:r.x,y:r.y}]);let lev=0;
      G=o.G=rig({stops,toys,loop:(q,L)=>L?{p:to(q.p,L),t:to(q.t,L),f:q.f}:q,box:[[-30,.3,-20],[30,24,34]],speed:42,
        hit(t,r){let b=null;for(const[L,R]of inL(r)){const h=hitToy(t,R);if(h){h.t*=K**L;h.L=L;if(!b||h.t<b.t)b=h}}return b},
        tap(r){const h=G.see(r);if(!h){for(const[,R]of inL(r))if(paper(R)){open(cat('about'));return true}return false}if(h.toy!==G.inn&&h.L){/* every level is the same world, so step into the one you clicked */const n=G.now;G.jump({p:to(n.p,-h.L),t:to(n.t,-h.L),f:n.f});G.u-=h.L*4;G.to-=h.L*4}},
        pick(r){if(!G.see(r))for(const[,R]of inL(r))if(paper(R))return{title:'CV'};return null}});scene(o,G)},
    step(){/* one world further in is the same as one world out */const n=4;if(G.u>=n&&!G.inn&&!G.roam){G.u-=n;G.to-=n;const q=G.now;G.now={p:to(q.p,-1),t:to(q.t,-1),f:q.f};if(G.from)G.from={p:to(G.from.p,-1),t:to(G.from.t,-1),f:G.from.f}}else if(G.u<-.001&&!G.inn&&!G.roam){G.u+=n;G.to+=n;const q=G.now;G.now={p:to(q.p,1),t:to(q.t,1),f:q.f};if(G.from)G.from={p:to(G.from.p,1),t:to(G.from.t,1),f:G.from.f}}
      const q=G.now;this.eye={p:q.p,t:q.t,u:[0,1,0]};const d=clamp(len(sub(q.p,c0)),.6,30),R=clamp(d*.75,.9,17);this.shadow=R;const s=R/900;this.shadowAt=lerp3([0,0,0],c0,1-smooth(1,22,d)).map(v=>round(v/s)*s);cam.tgt=q.t},
    draw(){WM=IM;draw1();WM=null;draw1();WM=M;draw1();WM=mmul(M,M);if(len(sub(this.eye.p,c0))<9)draw1();WM=null}};
  return o})());
