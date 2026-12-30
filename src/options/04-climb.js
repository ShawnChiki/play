/* 4 CLIMB: a tower you scroll up. Every floor is made of its own category's stuff. About is the basement, Teaching the top. */
OPT.push((()=>{
  const GAP=3.7,TURN=1.95,R=2.9;let L=[],N,s=1,to=1,idle=0,steps=[],sv=0,shown=-1;const ang=i=>i*TURN,led=i=>[sin(ang(i))*R,.55+i*GAP,cos(ang(i))*R];
  const name=i=>L[i]?L[i].title:'';
  return{id:'climb',n:'4',name:'Climb',bg:'#ff2a1a',font:'N6',fs:.8,hint:'Scroll, drag or use the arrow keys to climb. Click a floor to open it.',touchHint:'Drag up and down to climb. Tap a floor to open it.',cam:{pitch:.24,dist:16.5,need:9.5,tgt:[0,1.5,0]},shadow:10,orbit:false,cursor:'ns-resize',tint:[.52,.40,.55],
    tools:[{label:()=>shown<N-1?'\u25B2 '+name(shown+1):'',do(){to=min(N-1,round(to)+1);idle=9}},{label:()=>shown>0?'\u25BC '+name(shown-1):'',do(){to=max(0,round(to)-1);idle=9}}],
    init(){L=['about','parkour','skateparks','games','tools','playgrounds','movies','installations','inflatables','sculptures','teaching'].map(id=>PROJ.find(p=>p.id===id));N=L.length;
      const M=(N-1)*26;for(let i=0;i<=M;i++){const t=i/26,f=t%1;if(f<.13||f>.87)continue;const a=ang(t);steps.push([xf([sin(a)*2.75,.75+t*GAP,cos(a)*2.75],qaxis(0,1,0,a),[.46,.15,.9]),i%2?C.white:C.black])}},
    wheel(d){to=clamp(to+d*-.0034,-.2,N-.8);idle=0},down(){return true},drag(r,dx,dy){to=clamp(to+dy*.0075,-.2,N-.8);sv+=dx*.0009;idle=0},
    step(dt){idle+=dt;if(idle>.5&&!ptr.down)to=mix(to,clamp(round(to),0,N-1),min(1,dt*5));s=mix(s,to,1-exp(-dt*6));sv*=1-min(1,dt*3);cam.yaw=ang(s)+.34-sv*3;cam.tgt=[0,1.55+s*GAP,0];this.sun=qrot(qaxis(0,1,0,cam.yaw-.15),norm([.45,1,.75]));const k=clamp(round(s),0,N-1);if(k!==shown){shown=k;relabel()}},
    draw(){put(S.ground,xf([0,-.6,0]),this.bgc);for(const t of steps)put(S.cube,...t);const f=[C.yellow,C.white,C.blue,C.black,C.sky];
      L.forEach((p,i)=>{if(abs(i-s)>3.6)return;const y=i*GAP,l=led(i),q=qaxis(0,1,0,ang(i)),c=colorOn(p,C.red),near=max(0,1-abs(s-i)*2);
        put(S.drum,xf([0,y+.45,0],Q0,[4,.34,4]),f[i%5]);put(S.cyl,xf([0,y-1.1,0],Q0,[.3,3,.3]),C.black);putThing(p.id,[0,y+.62,0],qaxis(0,1,0,ang(i)+.12+(calm?0:sin(time*.7+i)*.12*near)),2.75);
        put(box(3.6,p.word.includes('|')?1.25:.95,1.2,.07),xf(l,q),c);printOn(p.word,l,q,'front',[0,0,.61],3.25,p.word.includes('|')?1.12:.76,inkOn(c))});
      const i=floor(clamp(s,0,N-1.001)),fr=clamp(s-i),e=smooth(.08,.92,fr),a=mix(ang(i),ang(i+1),e)+.42/R*(1-abs(e*2-1)*0),hop=sin(e*PI),B=R+.1+hop*1.3,sq=hop<.02?1+.06*sin(time*4):1;put(S.ball,xf([sin(a+.12)*B,1.42+(i+e)*GAP+hop*1.9,cos(a+.12)*B],Q0,[.7,.7*sq,.7]),C.yellow,.5)},
    pick(r){let b=null;L.forEach((p,i)=>{if(abs(i-s)>2)return;const q=qaxis(0,1,0,ang(i)),a=hitBox(r,led(i),q,[1.8,.55,.6]),c=hitBox(r,[0,i*GAP+1.9,0],q,[1.4,1.35,1.2]);for(const t of[a,c])if(t&&(!b||t.t<b.t))b={t:t.t,p}});return b&&b.p}}
})());
