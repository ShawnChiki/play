/* SHELF: a big crooked cabinet, a little place in every box. Scroll climbs it, and something small climbs with you. */
OPT.push((()=>{
  let G,toys,tv,L,cells,nc=0,nr,CW=4.7,CH=4.5,D=3.4,tvc;const order=['playgrounds','skateparks','parkour','sculptures','tv','inflatables','installations','tools','games','movies','teaching','about'],cols=['sky','white','green','pink','black','blue','yellow','red','lime','orange','violet','sky'];
  const X0=()=>-(nc-1)*CW/2, skew=y=>sin(y*.37)*.22;
  function lay(){nc=innerWidth/innerHeight<.8?2:3;nr=12/nc;L=[];cells=[];const w=nc*CW,h=nr*CH;
    order.forEach((id,i)=>{const r=floor(i/nc),c=i%nc,x=X0()+c*CW+skew(r*CH),y=r*CH+.75;cells.push({id,x,y,c:C[cols[i]]});if(id==='tv')tvc=[x,y,-.35];else{const t=toys.find(t=>t.p.id===id);t.pos=[x,y,.15]}
      L.push([flat(CW-.05,CH-.05,.1),xf([x,y+CH/2-.1,-D/2]),C[cols[i]],0]);
      /* a pattern in every other box */
      if(i%3===1)for(let k=0;k<9;k++)L.push(fl(.24,CH-.2,.03,x-CW/2+.5+k*.47,y+CH/2-.1,-D/2+.07,C[cols[i]]===C.black?C.white:C.black));if(i%3===2)for(let k=0;k<20;k++)L.push([S.ball,xf([x-CW/2+.65+(k%5)*.85,y+.6+(k/5|0)*.98,-D/2+.06],Q0,[.3,.3,.06]),C[['white','black','yellow'][i%2]],0])});
    for(let r=0;r<=nr;r++)L.push(bx(w+.9,.3,D+.1,skew(r*CH-.5),r*CH+.55,0,C.white,qaxis(0,0,1,((r*7)%3-1)*.012),0,.08));for(let r=0;r<nr;r++)for(let c=0;c<=nc;c++)L.push(bx(.26,CH-.1,D,X0()-CW/2+c*CW+skew(r*CH),r*CH+CH/2+.6,0,C.white,qaxis(0,0,1,((c+r)%2?1:-1)*.012),0,.06));
    /* odd feet, things on top, a ladder */
    [[-1,'yellow'],[1,'blue']].forEach(([s,c])=>L.push([S.ball,xf([s*(w/2-.4),.2,1],Q0,[1.3,1,1.3]),C[c],.3],[S.ball,xf([s*(w/2-.4),.2,-1],Q0,[1.3,1,1.3]),C[c],.3]));const T=h+.75;L.push(...lamp(-w/2+1.4,T,0,1.3,C.yellow),...books(w/2-2.6,T,0,7,1.5),orb([.2,T+.8,.2],.8,C.blue,.4),[S.arch,xf([.2-2.1,T+.6,0],yawOf(.4),[1.6,1.2,1]),C.green,0]);
    const lx=w/2+1.15;for(const s of[-.45,.45])L.push(rod([lx+s+.6,0,D/2+1.6],[lx+s-.25,T+1.2,D/2+.3],.1,C.black));for(let k=0;k<T/.62;k++){const y=.6+k*.62,u=y/(T+1.2);L.push(rod([lx-.45+.6-.85*u,y,D/2+1.6-1.3*u],[lx+.45+.6-.85*u,y,D/2+1.6-1.3*u],.075,C.white))}
    o.lx=lx;o.T=T;for(const t of toys)t.s0=nc===2?1.7:1.75}
  const stops=()=>{const s=[{name:'The whole shelf',p:[-4,nr*CH*.5+1,33],t:[.6,nr*CH*.5-.6,0],w:nc*CW+4.6,f:.75}],ph=nc===2;for(let r=0;r<nr;r++)s.push({name:cells.slice(r*nc,r*nc+nc).map(c=>c.id==='tv'?'TV':cat(c.id).title).join(', '),p:[(r%2?-1:1)*2.6,r*CH+CH*.62+.9,11.5],t:[skew(r*CH),r*CH+CH*.5+.6,0],w:nc*CW+1.2,f:.75});return s.map((x,i)=>({...x,name:i?(ph?x.name:'Shelf '+i):x.name}))};
  const o={id:'shelf',name:'Shelf',bg:'#ff2a1a',font:'N2',shadow:14,tint:[.62,.52,.66],sun:norm([.22,.42,1]),
    init(){tv=telly();this.tv=tv.T;toys=order.filter(i=>i!=='tv').map(id=>toy(id,[0,0,0],0,1.75,{fit:4.02}));lay();G=o.G=rig({stops,toys,box:[[-16,.8,-1.2],[16,26,34]],tap(r){const h=tv.hit(r);if(h&&h.item){open(h.item);return true}},pick(r){const h=tv.hit(r);return h&&h.item}});scene(o,G)},
    enter(){lay();this.y=0},
    step(dt,t){if(this.iw!==innerWidth){this.iw=innerWidth;if((innerWidth/innerHeight<.8?2:3)!==nc)lay()}const h=G.hot||G.inn;tv.set(h?h.p.id:'all',h?ITEMS.filter(i=>i.cat===h.p):ITEMS.filter((_,i)=>i%5===3));tv.step(dt,t);const want=G.inn?G.inn.pos[1]+1:G.u<.5?.9+1.2*sin(t*.6):(G.u-1)*CH+1.9;this.v=clamp((want-(this.y||0))*3,-7,7);this.y=clamp((this.y||0)+this.v*dt,.2,o.T+.3)},
    draw(){tv.film(this);this.shadowAt=[0,clamp(this.eye.t[1],2,nr*CH),0];put(S.ground,xf([0,-.32,0]),this.bgc);for(let i=-6;i<7;i++)for(let j=0;j<5;j++)if((i+j)%2)put(flat(2,.02,2),xf([i*2,-.3,3+j*2]),j%2?C.white:C.black);drawAll(L);tv.draw(tvc,yawOf(.08),2.15,C.yellow);toys.forEach(drawToy);
      /* the climber: a blob that keeps up with your scroll */
      const u=this.y/(o.T+1.2),m=abs(this.v||0),w=sin(this.y*10.1),s=.95,p=[o.lx+.6-.85*u+w*.06*min(1,m),this.y+.4,D/2+2-1.3*u],q=qmul(yawOf(PI*.0-.55),qaxis(0,0,1,w*.12*min(1,m)));put(S.ball,xf(p,q,[s*.95,s*(1.1+.08*w*min(1,m)),s*.9]),C.lime,.5);for(const e of[-1,1]){const a=add(p,qrot(q,[e*.2,.16,.38]));put(S.ball,xf(a,q,.34),C.white,.6);put(S.ball,xf(add(a,qrot(q,[0,this.v>.5?.07:0,.12])),q,.17),C.black,.6);put(S.ball,xf(add(p,[e*.45,.18+e*w*.22*min(1,m),-.18]),Q0,.27),C.lime,.5)}}};
  return o})());
