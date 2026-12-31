/* THINGS: a small 3D model for every category, made of the engine's basic shapes.
   Each fits a box one unit wide and about one tall, standing on y=0. Use putThing(id, place, turn, size). */
const THING={},made={};
function putThing(id,p,q=Q0,s=1){const M=xf(p,q,s);for(const a of made[id]||(made[id]=THING[id]()))put(a[0],mmul(M,a[1]),a[2],a[3]||0)}
const putThing2=(id,p,q,s)=>{const M=xf(p,q,s);for(const a of made[id]||(made[id]=THING[id]()))put(a[0],mmul(M,a[1]),a[2],max(.02,a[3]||0))};
{
const X=(m,p,s,c,q=Q0,g=0)=>[m,xf(p,q,s),c,g], bar=(a,b,r,c,g=.2)=>[S.cyl,seg(a,b,r),c,g], ball=(p,r,c,g=.4)=>[S.ball,xf(p,Q0,r*2),c,g];
const ply=(o,d)=>extrude(o,d,.012);
/* plywood vault, a leaning slab with holds, a rail */
THING.parkour=()=>{const v=ply([[-.3,0],[.3,0],[.2,.42],[-.2,.42]],.34),k=ply([[0,0],[.3,0],[.12,.86],[0,.78]],.36);return[X(v,[-.2,0,.12],1,C.wood),X(S.cube,[-.2,.45,.12],[.46,.07,.38],C.red),X(k,[.16,0,-.1],1,C.wood),
  ball([.42,.3,-.02],.045,C.blue),ball([.36,.5,-.16],.045,C.yellow),ball([.31,.68,-.04],.045,C.red),bar([-.44,0,-.28],[-.44,.66,-.28],.028,C.black),bar([.12,0,-.32],[.12,.66,-.32],.028,C.black),bar([-.5,.66,-.28],[.18,.66,-.32],.032,C.yellow)]};
/* two quarter pipes and a board mid-air */
THING.skateparks=()=>{const q=qaxis(0,1,0,PI);const b=qeul(0,.3,.42),at=[.02,.62,.06],w=(x,z)=>add(at,qrot(b,[x,-.07,z]));return[X(S.quarter,[-.3,.24,0],[.4,.48,.8],C.steel),X(S.quarter,[.3,.24,0],[.4,.48,.8],C.steel,q),X(S.cube,[0,.015,0],[.9,.03,.8],C.steel),bar([-.49,.49,-.4],[-.49,.49,.4],.025,C.red),bar([.49,.49,-.4],[.49,.49,.4],.025,C.red),
  X(S.cube,at,[.56,.03,.17],C.black,b),X(S.cube,add(at,qrot(b,[.31,.03,0])),[.12,.03,.17],C.black,qmul(b,qaxis(0,0,1,.5))),X(S.cube,add(at,qrot(b,[-.31,.03,0])),[.12,.03,.17],C.black,qmul(b,qaxis(0,0,1,-.5))),...[[.18,.08],[.18,-.08],[-.18,.08],[-.18,-.08]].map(([x,z])=>ball(w(x,z),.045,C.yellow))]};
/* a controller */
THING.games=()=>{const q=qaxis(1,0,0,-.5),P=(x,y,z=0)=>add([0,.48,0],qrot(q,[x,y,z])),f=qmul(q,FACES.top);const d=qmul(q,qaxis(1,0,0,PI/2));return[X(box(.9,.44,.2,.07),P(0,0),1,C.violet,q),X(S.drum,P(-.36,-.16),[.34,.24,.34],C.violet,d),X(S.drum,P(.36,-.16),[.34,.24,.34],C.violet,d),X(S.cross,P(-.27,.07,.12),[.24,.24,.09],C.black,q),ball(P(.32,.13,.11),.055,C.red,.6),ball(P(.21,.03,.11),.055,C.yellow,.6),
  X(S.drum,P(-.1,-.12,.13),[.15,.1,.15],C.black,d),X(S.drum,P(.1,-.12,.13),[.15,.1,.15],C.black,d),X(S.cube,P(0,.08,.105),[.12,.035,.03],C.white,q),bar(P(0,.22),[.1,.95,-.2],.018,C.black)]};
/* a shape being pulled by its handles: arrows and corner points */
THING.tools=()=>{const e=.24,c=[0,.42,0],K=[];for(const x of[-e,e])for(const y of[-e,e])for(const z of[-e,e])K.push([x,y,z]);const R=[];K.forEach((a,i)=>K.forEach((b,j)=>{if(j>i&&abs(len(sub(a,b))-2*e)<.01)R.push(bar(add(c,a),add(c,b),.013,C.black))}));
  return[X(S.ball,c,[.42,.34,.42],C.blue,Q0,.5),...R,...K.map(k=>ball(add(c,k),.04,C.white)),bar(c,[.56,.42,0],.025,C.red),X(S.cone,[.58,.42,0],[.13,.16,.13],C.red,qaxis(0,0,1,-PI/2)),bar(c,[0,.94,0],.025,C.green),X(S.cone,[0,.96,0],[.13,.16,.13],C.green),bar(c,[0,.42,.5],.025,C.yellow),X(S.cone,[0,.42,.52],[.13,.16,.13],C.yellow,qaxis(1,0,0,PI/2))]};
/* a log jam with coloured pucks, and a slide */
THING.playgrounds=()=>{const L=(a,b,r=.055)=>[bar(a,b,r,C.bark,0),X(S.cyl,add(b,mul(norm(sub(b,a)),.002)),[r*1.9,.012,r*1.9],C.wood,qto([0,1,0],norm(sub(b,a))))].flat(0);const P=(p,c)=>ball(p,.066,c);
  return[...[[[-.42,0,-.2],[-.3,.95,-.1]],[[-.05,0,-.34],[-.12,.82,-.02]],[[-.46,0,.3],[-.22,.72,.1]],[[-.48,.5,-.2],[.2,.62,-.16]],[[-.46,.28,.16],[.12,.36,-.32]],[[-.4,.75,.12],[.02,.46,-.38]],[[.14,0,-.2],[.12,.86,-.2]]].flatMap(([a,b])=>L(a,b)),P([-.36,.52,-.16],C.red),P([-.1,.56,-.17],C.yellow),P([.12,.6,-.17],C.blue),P([-.34,.32,.12],C.green),P([.02,.35,-.26],C.pink),
  X(extrude([[-.36,.58],[-.3,.52],[-.12,.26],[.08,.06],[.36,0],[.36,.05],[.11,.12],[-.08,.32],[-.26,.6],[-.36,.64]],.24,.008),[.2,0,.22],[.78,.98,1],C.orange,qaxis(0,1,0,-.5),.4)]};
/* a film camera with two reels */
THING.movies=()=>{const z=qaxis(1,0,0,PI/2);return[X(box(.46,.32,.2,.03),[-.04,.56,0],1,C.black),X(S.drum,[-.17,.84,0],[.28,.1,.28],C.red,z),X(S.drum,[.1,.82,0],[.24,.1,.24],C.yellow,z),X(S.drum,[-.17,.84,0],[.08,.13,.08],C.white,z),X(S.drum,[.1,.82,0],[.07,.13,.07],C.white,z),X(S.cone,[.27,.56,0],[.26,.24,.26],C.steel,qaxis(0,0,1,PI/2),.4),X(S.drum,[.385,.56,0],[.23,.03,.23],C.sky,qaxis(0,0,1,PI/2),.6),
  bar([-.04,.42,0],[-.3,0,.18],.022,C.white),bar([-.04,.42,0],[.22,0,.18],.022,C.white),bar([-.04,.42,0],[-.04,0,-.3],.022,C.white)]};
/* a console with giant knobs, ringed by glowing tubes */
THING.installations=()=>{const cs=[C.pink,C.yellow,C.sky,C.lime,C.red,C.white,C.pink,C.yellow,C.sky],R=cs.map((c,i)=>{const a=-PI*.62+i/8*PI*1.24,h=.7+.2*sin(i*2.1);const p=[sin(a)*.44,0,-cos(a)*.34];return[bar(p,[p[0],h,p[2]],.042,c,.6),ball([p[0],h,p[2]],.055,C.white,.6)]}).flat();
  return[...R,X(S.wedge,[0,.2,.14],[.32,.4,.5],C.orange,qaxis(0,1,0,-PI/2)),...[-.14,.02,.17].map((x,i)=>X(S.drum,[x,.29-.0,.2],[.13,.07,.13],[C.black,C.blue,C.black][i],qaxis(1,0,0,.72),.4))]};
/* a wobbly air monster */
THING.inflatables=()=>{const c=C.pink;return[X(S.ball,[0,.36,0],[.66,.66,.6],c,Q0,.8),X(S.ball,[0,.76,.02],[.42,.4,.4],c,Q0,.8),...[[-.36,.5,.05,C.yellow],[.36,.5,.05,C.yellow]].map(([x,y,z,k])=>X(S.ball,[x,y,z],[.26,.36,.26],k,qaxis(0,0,1,x>0?-.7:.7),.8)),X(S.ball,[-.2,.08,.14],[.3,.2,.36],C.sky,Q0,.8),X(S.ball,[.2,.08,.14],[.3,.2,.36],C.sky,Q0,.8),
  ball([-.09,.82,.19],.075,C.white),ball([.09,.82,.19],.075,C.white),ball([-.09,.82,.25],.034,C.black),ball([.09,.82,.25],.034,C.black),...[-.12,0,.12].map(x=>X(S.cone,[x,.99-abs(x)*.5,0],[.12,.16,.12],C.yellow,qaxis(0,0,1,-x*3),.6)),X(S.ball,[0,.68,.19],[.2,.07,.1],C.red,Q0,.6)]};
/* a lumpy boulder full of holes and holds */
THING.sculptures=()=>{const m=param((u,v)=>{const s=sph(u,v),k=1+.22*sin(s[0]*4+s[1]*3)+.16*sin(s[1]*6-s[2]*4)+.1*sin(s[2]*8+s[0]*5);return[s[0]*k*.32,max(0,.46+s[1]*k*.44),s[2]*k*.28]},44,30);
  return[X(m,[0,0,0],1,C.yellow,Q0,.15),X(S.ring,[-.3,.62,.05],[.42,.42,.6],C.red,qaxis(0,1,0,.7)),X(S.ring,[.3,.3,.12],[.36,.36,.6],C.blue,qaxis(0,1,0,-.8)),X(S.ring,[.08,.95,0],[.3,.3,.5],C.green,qaxis(0,1,0,.3)),...[[-.05,.4,.34,C.pink],[.12,.62,.27,C.blue],[-.12,.7,.22,C.white],[.05,.2,.33,C.green],[.24,.72,.1,C.red]].map(([x,y,z,c])=>ball([x,y,z],.05,c))]};
/* a lunchbox, open, with a board, a pencil and a lump of clay inside */
THING.research=()=>[X(box(.8,.13,.6,.03),[0,.07,0],1,C.blue),X(box(.74,.13,.58,.03),[.02,.2,0],1,C.yellow,yawOf(.2)),X(box(.78,.13,.56,.03),[0,.33,0],1,C.red,yawOf(-.12)),X(S.cube,[-.17,.42,0],[.34,.03,.46],C.white,qaxis(0,0,1,.1)),X(S.cube,[.17,.42,0],[.34,.03,.46],C.white,qaxis(0,0,1,-.1))];
THING.prints=()=>[X(box(.74,.94,.07,.02),[0,.48,0],1,C.black),X(S.cube,[0,.48,.03],[.62,.82,.03],C.white),X(S.cube,[-.12,.62,.05],[.3,.4,.02],C.pink),X(S.cube,[.12,.42,.055],[.3,.16,.02],C.sky),X(S.cube,[-.05,.3,.06],[.42,.1,.02],C.yellow)];
THING.about=()=>{const L=qaxis(1,0,0,-1.05),at=(x,y,z)=>add([0,.42,-.2],qrot(L,[x,y,z]));return[X(box(.92,.4,.42,.05),[0,.2,0],1,C.red),X(S.cube,[0,.405,0],[.82,.02,.33],C.black),X(box(.92,.42,.16,.05),at(0,.21,0),1,C.red,L),X(S.cube,at(0,.21,.085),[.78,.3,.02],C.yellow,L),
  bar([-.2,.36,.225],[-.2,.36,.27],.05,C.steel,.6),bar([.2,.36,.225],[.2,.36,.27],.05,C.steel,.6),bar([-.18,.12,.24],[-.18,.05,.3],.02,C.black),bar([.18,.12,.24],[.18,.05,.3],.02,C.black),bar([-.18,.05,.3],[.18,.05,.3],.03,C.black),
  X(S.cube,[-.24,.53,0],[.1,.42,.05],C.black,qaxis(0,0,1,.25)),ball([-.2,.62,.05],.035,C.yellow),ball([-.27,.42,.05],.035,C.yellow),X(S.ball,[.02,.46,.02],[.26,.24,.24],C.sky),X(S.ball,[.07,.56,.03],[.13,.13,.13],C.sky),bar([.26,.36,0],[.36,.78,.05],.035,C.lime),X(S.cone,[.375,.84,.056],[.07,.12,.07],C.wood,qaxis(0,0,1,-.23))]};
/* a pencil planted in a stack of books */
THING.teaching=()=>{const q=qaxis(0,0,1,-.22),P=y=>add([.04,.36,0],qrot(q,[0,y,0]));return[X(S.cube,[0,.07,0],[.78,.14,.56],C.blue),X(S.cube,[.02,.07,.02],[.76,.09,.56],C.white),X(S.cube,[-.03,.2,0],[.68,.12,.5],C.red,qaxis(0,1,0,.25)),X(S.cube,[.02,.31,0],[.6,.1,.46],C.lime,qaxis(0,1,0,-.2)),bar(P(0),P(.52),.075,C.yellow),X(S.drum,P(.57),[.165,.1,.165],C.pink,q),X(S.drum,P(.5),[.17,.04,.17],C.steel,q),X(S.cone,P(-.02),[.15,.14,.15],C.wood,qmul(q,qaxis(1,0,0,PI)))]};
THING.bucket=()=>[X(lathe([[0,0],[.26,0],[.36,.6],[.4,.6],[.4,.66],[.33,.66],[.24,.06],[0,.06]],28),[0,0,0],1,C.red),...Array.from({length:10},(_,i)=>{const a=i/10*PI,b=(i+1)/10*PI;return bar([cos(a)*.38,.6+sin(a)*.34,0],[cos(b)*.38,.6+sin(b)*.34,0],.022,C.white)})];
THING.shovel=()=>[bar([-.5,.1,0],[.1,.06,0],.04,C.green),X(S.ring,[-.58,.1,0],[.22,.22,.4],C.green,qaxis(1,0,0,PI/2)),X(box(.42,.05,.3,.02),[.28,.05,0],1,C.green),X(S.cone,[.5,.05,0],[.05,.2,.3],C.green,qaxis(0,0,1,-PI/2))];
THING.beachball=()=>[X(param((u,v)=>mul(sph(u,v),.5),42,20,u=>[C.white,C.red,C.white,C.blue,C.white,C.yellow][floor(u*5.999)]),[0,.5,0],1,C.white,qeul(.5,0,.4),.5)];
}
