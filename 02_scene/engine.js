/* ENGINE: a small WebGL2 renderer written for this site, so there is no library to download.
   Shapes are built from code, everything of one shape is drawn in one call, one soft sun shadow. */
const {sin,cos,PI,min,max,abs,sqrt,hypot,floor,random,atan2,exp,sign,round,pow}=Math, TAU=PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?random()*a:a+random()*(b-a), pick=a=>a[floor(random()*a.length)];
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const seeded=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};

/* vectors, quaternions, matrices */
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>hypot(a[0],a[1],a[2]), norm=a=>mul(a,1/(len(a)||1)), lerp3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const Q0=[0,0,0,1], qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qaxis=(x,y,z,a)=>{const s=sin(a/2);return[x*s,y*s,z*s,cos(a/2)]}, qeul=(x,y,z)=>qmul(qaxis(0,1,0,y),qmul(qaxis(1,0,0,x),qaxis(0,0,1,z)));
const qnorm=q=>{const l=1/(hypot(...q)||1);return q.map(v=>v*l)}, qinv=q=>[-q[0],-q[1],-q[2],q[3]];
const qrot=(q,v)=>{const u=[q[0],q[1],q[2]],t=mul(cross(u,v),2);return add(add(v,t,q[3]),cross(u,t))};
const qto=(a,b)=>{const d=dot(a,b);if(d<-.9999)return[1,0,0,0];const c=cross(a,b);return qnorm([c[0],c[1],c[2],1+d])};
const xf=(p,q=Q0,s=1)=>{const[x,y,z,w]=q,a=s.length?s[0]:s,b=s.length?s[1]:s,c=s.length?s[2]:s;
  return[(1-2*(y*y+z*z))*a,2*(x*y+z*w)*a,2*(x*z-y*w)*a,0, 2*(x*y-z*w)*b,(1-2*(x*x+z*z))*b,2*(y*z+x*w)*b,0, 2*(x*z+y*w)*c,2*(y*z-x*w)*c,(1-2*(x*x+y*y))*c,0, p[0],p[1],p[2],1]};
const basis=(x,y,z,p)=>[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1];
/* stretches a unit upright cylinder so that it runs from a to b */
const seg=(a,b,r)=>{const d=sub(b,a),l=len(d);return xf(lerp3(a,b,.5),qto([0,1,0],mul(d,1/(l||1))),[r*2,l,r*2])};
const mmul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const look=(e,t,u)=>{const z=norm(sub(e,t)),x=norm(cross(u,z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

/* the playground palette */
const C=Object.fromEntries(Object.entries({red:'#ff2a1a',blue:'#1746ff',yellow:'#ffd000',green:'#00b050',orange:'#ff7a00',pink:'#ff2f87',sky:'#00aeff',violet:'#7a2bff',white:'#ffffff',black:'#0a0a0a',lime:'#9be000',wood:'#d8954a',bark:'#8a4f22',sand:'#efbb52',steel:'#9aa7b8'}).map(([k,v])=>[k,hex(v)]));

/* ---------- canvas ---------- */
const canvas=document.getElementById('stage');
const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
let W=1,H=1,DPR=min(window.devicePixelRatio||1,2),quality=1;
const railOf=()=>0, liftOf=()=>innerWidth>700?.05:.1;

function program(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}}

const VS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in mat4 aM;layout(location=7)in vec4 aI;
uniform mat4 uVP,uLVP;uniform vec4 uBend;out vec3 vN,vW;out vec4 vC,vL;
void main(){vec4 w=aM*vec4(aP,1.);vW=w.xyz;vec3 s=vec3(dot(aM[0].xyz,aM[0].xyz),dot(aM[1].xyz,aM[1].xyz),dot(aM[2].xyz,aM[2].xyz));
vN=mat3(aM)*(aN/max(s,1e-6));vC=vec4(aC*aI.rgb,aI.a);vL=uLVP*w;/* the world is a little round: far things sink below the horizon */float fr=max(0.,distance(w.xz,uBend.xz)-70.);w.y-=uBend.w*fr*fr;gl_Position=uVP*w;}`;
const FS=`in vec3 vN,vW;in vec4 vC,vL;uniform vec3 uBg,uTint,uSun,uEye,uLcol,uAmb,uWinC;uniform vec3 uOut;uniform vec4 uLamp,uLdir,uWa,uWb,uWin;uniform vec4 uClip,uCap;uniform vec3 uFog;uniform float uSand;uniform int uNP;uniform vec4 uPA[40],uPB[40];uniform sampler2DShadow uSh;uniform sampler2D uPt,uGt;uniform int uPic;uniform vec4 uGob;uniform vec2 uPeg;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float shade(vec3 n,vec3 l){vec3 c=vL.xyz/vL.w*.5+.5;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return 1.;c.z-=(.0012+.0022*(1.-max(dot(n,l),0.)))*(uLamp.w>0.?36./(vL.w*vL.w):1.);float s=0.,t=1./2048.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(uSh,vec3(c.xy+vec2(x,y)*t*1.4,c.z));return s/9.;}
void main(){bool free=abs(vC.a-.77)<.004;/* .77 marks things the cut never touches */if(!free&&uClip.w<900.&&dot(vW,uClip.xyz)>uClip.w)discard;
if(vC.a<-.5){int me=int(-vC.a-.5);/* a room or tunnel wall: gone wherever another one opens into it */
for(int i=0;i<uNP;i++){if(i==me)continue;vec4 A=uPA[i],B=uPB[i];vec3 p=vW-A.xyz;if(B.w<.5){vec3 q=abs(p)/A.w;q.y/=B.x;if(pow(q.x,4.4)+pow(q.y,4.4)+pow(q.z,4.4)<.985)discard;}else{vec3 b=B.xyz-A.xyz;float t=dot(p,b)/dot(b,b);if(t>0.&&t<1.&&length(p-b*t)<A.w*.985)discard;}}}
if(!gl_FrontFacing&&uCap.a>0.&&vC.a<.005){o=vec4(uCap.rgb,1.);return;}
vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 b=vC.rgb;float ga=vC.a;if(uPic>0){vec4 tx=texture(uPt,vC.rg);b=tx.rgb;if(abs(ga-.55)<.004){/* cut out to its own outline, like clothes */if(tx.a<.5)discard;ga=.012;}if(ga<.01)b*=b*.94;if(vC.b>.002){/* painted ply: blue holds which of 216 colours */float k=floor(vC.b*216.),l=dot(b,vec3(.33));vec3 q=vec3(floor(k/36.),mod(floor(k/6.),6.),mod(k,6.))/5.;b=q*(.62+.5*l);}}/* a picture: its colours carry where to look */
if(abs(ga-.66)<.004){/* pegboard: rows of holes, worked out from where on the wall this is */ga=0.;vec2 p=vec2(dot(vW,abs(dot(n,uWa.xyz))>.7?uWb.xyz:uWa.xyz),vW.y)/.62;
if(uPeg.x>0.){/* birch ply: each sheet is one peeled veneer, so the grain runs up it in long wandering lines that close into flames */vec2 sh=floor(p/vec2(16.,12.)),g=p*.62+sh*vec2(41.,17.);g.x+=.25*vn(g*vec2(.7,.35));float a=vn(g*vec2(.46,.075))+.42*vn(g*vec2(1.3,.17)+7.),r=a*15.,s=fract(r),fw=fwidth(r),ln=smoothstep(.35,.93,s)*(1.-smoothstep(.93,1.,s))*(1.-smoothstep(.25,.7,fw));
float st=vn(vec2(g.x*30.,g.y*.9))-.5,fl=vn(vec2(g.x*85.,g.y*3.5));fl=smoothstep(.72,.95,fl)*(1.-smoothstep(.3,.9,fwidth(g.x*85.)));b*=mix(vec3(1.),vec3(.965,.94,.90)+.10*(hash(sh)-.35),uPeg.x);b*=1.-uPeg.x*(vec3(.17,.27,.38)*ln+vec3(.06,.09,.12)*st+vec3(.13,.18,.22)*fl+vec3(.05,.07,.1)*(a-.7));}
vec2 q=fract(p)-.5;float w=max(max(fwidth(p.x),fwidth(p.y)),.001),h=1.-smoothstep(.12-w,.12+w,length(q)),e=smoothstep(.12-w,.12+w,length(q-vec2(.0,.035)));b*=mix(1.,mix(1.-.78*h+.5*h*e,.95,smoothstep(.3,.7,w)),uPeg.y);vec2 z=abs(fract(p/vec2(16.,12.))-.5)*vec2(16.,12.);b*=1.-.3*smoothstep(w+.03,.01,min(8.-z.x,6.-z.y));}
if(vC.a>1.5){vec2 k=floor(vW.xz*26.);b*=.90+.2*hash(k)-.12*step(.93,hash(k+7.));b*=mix(vec3(.66,.60,.58),vec3(1.),smoothstep(-1.1,-.15,vW.y));}
vec3 c;if(uLamp.w>0.&&dot(vW,uWa.xyz)>uWa.w&&dot(vW,uWb.xyz)>uWb.w){/* in the room: the lamp, light from the window, and a little of everything */
vec3 L=uLamp.xyz-vW;float r=length(L);vec3 l=L/r;vec3 gob=vec3(1.);if(uGob.z>0.){/* a projector: the light carries a picture, and lands on whatever is in the way */vec2 g=(vL.xy/vL.w-uGob.xy)/uGob.zw;float e=max(abs(g.x),abs(g.y));gob=vL.w>0.&&e<1.?texture(uGt,g*.5+.5).rgb*1.15:vec3(.035*smoothstep(1.5,1.,e));float f=smoothstep(.0,.25,dot(n,l))*shade(n,l)*uLamp.w;gob*=f;}float sp=smoothstep(uLdir.w,uLdir.w+.3,dot(-l,uLdir.xyz)),d=clamp(dot(n,l)*1.35+.08,0.,1.)*shade(n,l)*sp*uLamp.w/(1.+r*r/150.);vec3 q=uWin.xyz-vW;float w=max(dot(n,normalize(q))*.75+.25,0.)*uWin.w/(1.+dot(q,q)/40.);
vec3 li=uAmb*(.92+.16*n.y+.08*n.x)+(uGob.z>0.?gob:uLcol*d)+uWinC*w;c=b*(uPic>0?min(li,vec3(1.02)):li);if(ga>.98&&ga<1.)c=uPic>0?b:b*(.86+.16*n.y+.08*n.z);else if(ga>.01&&ga<.98){vec3 v=normalize(uEye-vW),e=reflect(-v,n);c+=ga*(smoothstep(.95,.975,dot(e,l))*.8*d+.22*pow(1.-max(dot(n,v),0.),3.));}o=vec4(c,1.);return;}
float d=clamp(dot(n,uSun)/uSun.y,0.,1.1)*(uLamp.w>0.?1.:shade(n,uSun));
vec3 dark=b*uTint*(.88+.22*n.y+.10*n.x);c=mix(dark,b,d);if(uLamp.w>0.)c*=uOut;
float g=vC.a>1.5||vC.a<0.?0.:free?.35:vC.a;if(g>.01){vec3 v=normalize(uEye-vW);vec3 r=reflect(-v,n);c+=g*(smoothstep(.955,.975,dot(r,uSun))*.9+.35*pow(1.-max(dot(n,v),0.),3.));}
float f=uFog.y>0.?smoothstep(uFog.x,uFog.y,distance(vW,uEye)):0.;o=vec4(mix(c,uBg,f),1.);}`;
const VSS=`layout(location=0)in vec3 aP;layout(location=3)in mat4 aM;uniform mat4 uLVP;out vec3 vW;void main(){vec4 w=aM*vec4(aP,1.);vW=w.xyz;gl_Position=uLVP*w;}`;
const FSS=`in vec3 vW;uniform vec4 uClip;void main(){if(uClip.w<900.&&dot(vW,uClip.xyz)>uClip.w)discard;}`;
const VSD=`layout(location=0)in vec3 aP;layout(location=3)in mat4 aM;layout(location=7)in vec4 aI;layout(location=8)in vec4 aU;uniform mat4 uVP;out vec2 vT;out vec4 vC;out vec3 vW;
void main(){vec4 w=aM*vec4(aP,1.);vW=w.xyz;vT=vec2(mix(aU.x,aU.z,aP.x+.5),mix(aU.w,aU.y,aP.y+.5));vC=aI;gl_Position=uVP*w;gl_Position.z-=.00002*gl_Position.w;}`;
const FSD=`in vec2 vT;in vec4 vC;in vec3 vW;uniform sampler2D uT;uniform vec4 uClip;out vec4 o;void main(){if(uClip.w<900.&&dot(vW,uClip.xyz)>uClip.w)discard;float a=texture(uT,vT).a*vC.a;if(a<.02)discard;o=vec4(vC.rgb*a,a);}`;

/* coloured glass: multiplies what is behind it, so overlaps mix like ink */
const FSG=`in vec3 vN,vW;in vec4 vC,vL;uniform vec3 uEye;out vec4 o;void main(){vec3 n=normalize(vN),v=normalize(uEye-vW);float f=1.-abs(dot(n,v));o=vec4(mix(vec3(1.),vC.rgb,clamp(vC.a*(.55+.45*f*f)+.35*pow(f,6.),0.,1.)),1.);}`;
/* an old television playing a tape: wobbling lines, bleeding colours, a tear that drifts down, snow between channels */
const FSV=`in vec3 vP;uniform sampler2D uT;uniform float uTime,uG;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float Y(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 u=vP.xy*.985+.5;float t=uTime,ln=floor(u.y*220.),f=floor(t*24.),r=h(vec2(ln,f))-.5,tr=smoothstep(.07,0.,abs(u.y-(1.3-fract(t*.06)*1.7)));
u.x+=r*.004+sin(u.y*5.+t*1.7)*.002+tr*r*.1+step(u.y,.04)*(.05+.08*h(vec2(ln,t)))+uG*(h(vec2(floor(u.y*26.),floor(t*13.)))-.5)*.6;u.y+=uG*.2*sin(t*30.);
vec3 a=texture(uT,u).rgb,c=(texture(uT,u+vec2(-.014,0.)).rgb+texture(uT,u+vec2(-.004,.003)).rgb+texture(uT,u+vec2(.007,0.)).rgb+texture(uT,u+vec2(.017,0.)).rgb)*.25;vec3 k=mix(Y(a),Y(c),.25)+(c-Y(c))*1.45;
float n=h(floor(vP.xy*vec2(260.,190.))+floor(t*30.)*.37);k=mix(k,vec3(n),clamp(.05+tr*.4+uG*.95+step(u.y,.04)*.5,0.,1.));k=k*.93+vec3(.035,.03,.06);k*=.9+.1*sin(vP.y*760.);vec2 e=abs(vP.xy)*2.;k*=1.-.6*pow(max(e.x,e.y),9.);k+=.07*smoothstep(.2,0.,length((vP.xy-vec2(-.28,.31))*vec2(1.,1.8)));o=vec4(k*1.1,1.);}`;
const VSV=`layout(location=0)in vec3 aP;uniform mat4 uM;out vec3 vP;void main(){vP=aP;gl_Position=uM*vec4(aP,1.);}`;
/* light that adds itself to what is behind it: lamps, beams */
const FSW=`in vec3 vN,vW;in vec4 vC,vL;uniform vec3 uEye;out vec4 o;void main(){float f=abs(dot(normalize(vN),normalize(uEye-vW)));o=vec4(vC.rgb*vC.a*f*f,0.);}`;
const glows=[],glow=(m,mat,c,a=.5)=>glows.push([m,WM?mmul(WM,mat):mat,c,a]);
const glass=[],putGlass=(m,mat,c,a=.8)=>glass.push([m,mat,c,a]);
let P1,P2,P3,P4,P5,P6,shTex,shFbo,atlasTex;const SH=2048;

/* ---------- shapes ---------- */
const meshes=[],twins=[];
class Mesh{constructor(p,n,c,i,dyn){this.n=i.length;this.data=[];this.count=0;meshes.push(this);/* no 3D here: the page shows the plain list instead */if(!gl)return;this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
    const buf=(a,loc)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);return b};
    this.pb=buf(p,0);this.nb=buf(n,1);if(c)this.cb=buf(c,2);
    const e=this.eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(i),gl.STATIC_DRAW);
    this.inst()}
  inst(){this.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);this.cap=0;
    for(let k=0;k<5;k++){gl.enableVertexAttribArray(3+k);gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,k*16);gl.vertexAttribDivisor(3+k,1)}gl.bindVertexArray(null)}
  /* the same shape with its own list of copies, for the little world inside a screen */
  twin(){if(this.tw)return this.tw;const t=this.tw=Object.create(Mesh.prototype);t.n=this.n;t.data=[];t.count=0;t.still=this.still;twins.push(t);t.vao=gl.createVertexArray();gl.bindVertexArray(t.vao);[this.pb,this.nb,this.cb].forEach((b,i)=>{if(!b)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.eb);t.inst();return t}
  free(){for(const b of[this.pb,this.nb,this.cb,this.eb,this.ib])b&&gl.deleteBuffer(b);gl.deleteVertexArray(this.vao);const i=meshes.indexOf(this);if(i>=0)meshes.splice(i,1)}
  /* send only vertices a to b of a surface that moves */
  part(p,n,a,b){for(const[k,d]of[[this.pb,p],[this.nb,n]]){gl.bindBuffer(gl.ARRAY_BUFFER,k);gl.bufferSubData(gl.ARRAY_BUFFER,a*12,d.subarray(a*3,b*3))}}
  update(p,n){gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,p);gl.bindBuffer(gl.ARRAY_BUFFER,this.nb);gl.bufferSubData(gl.ARRAY_BUFFER,0,n)}
  /* fix = copies that stay put, kept at the front of the buffer and sent only when they change */
  upload(){const F=this.fix?this.fix.length:0,n=F+this.data.length;this.count=n/20;if(!n)return;gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);if(n>this.cap){this.cap=F+(this.data.length*1.5|0)+20;gl.bufferData(gl.ARRAY_BUFFER,this.cap*4,gl.DYNAMIC_DRAW);this.fixed=0}if(F&&!this.fixed){gl.bufferSubData(gl.ARRAY_BUFFER,0,this.fix);this.fixed=1}if(this.data.length)gl.bufferSubData(gl.ARRAY_BUFFER,F*4,new Float32Array(this.data));this.data.length=0}
  draw(){if(!this.count)return;gl.bindVertexArray(this.vao);gl.vertexAttrib3f(2,1,1,1);gl.drawElementsInstanced(gl.TRIANGLES,this.n,gl.UNSIGNED_INT,0,this.count)}}
/* draw one: mesh, matrix, colour, gloss 0-0.9 (add 2 to take its colour from the height bands) */
/* WM: when set, everything put or printed is moved by it first, for scenes inside scenes */
let WM=null;const fixAll=L=>{const M=new Map;for(const[m,mat,c,g]of L){M.has(m)||M.set(m,[]);M.get(m).push(...mat,c[0],c[1],c[2],g||0)}for(const m of meshes){m.fix=M.has(m)?new Float32Array(M.get(m)):null;m.fixed=0}};
let INSIDE=false;/* true while filling the world inside a screen */
const put=(m,mat,c,g=0)=>{if(WM)mat=mmul(WM,mat);if(INSIDE)m=m.twin();m.data.push(...mat,c[0],c[1],c[2],g)};

function builder(){const p=[],n=[],i=[];return{p,n,i,
  quad(a,b,c,d,na,nb=na,nc=na,nd=na){const k=p.length/3;p.push(...a,...b,...c,...d);n.push(...na,...nb,...nc,...nd);i.push(k,k+1,k+2,k,k+2,k+3)},
  mesh(){return new Mesh(p,n,null,i)}}}
/* a flat outline pushed into a solid with softened edges */
function triangulate(P){const V=P.map((_,i)=>i),T=[],cr=(a,b,c)=>(P[b][0]-P[a][0])*(P[c][1]-P[a][1])-(P[b][1]-P[a][1])*(P[c][0]-P[a][0]);let g=0;
  while(V.length>2&&g++<999){for(let k=0;k<V.length;k++){const a=V[(k+V.length-1)%V.length],b=V[k],c=V[(k+1)%V.length];if(cr(a,b,c)<=1e-9)continue;if(V.some(v=>v!==a&&v!==b&&v!==c&&cr(a,b,v)>=0&&cr(b,c,v)>=0&&cr(c,a,v)>=0))continue;T.push(a,b,c);V.splice(k,1);break}}return T}
function extrude(P,d,b=.05){const N=P.length,B=builder(),en=P.map((p,i)=>{const q=P[(i+1)%N],l=hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/l,-(q[0]-p[0])/l]}),h=d/2;
  const inn=P.map((p,i)=>{const a=en[(i+N-1)%N],c=en[i],k=b/max(.35,1+a[0]*c[0]+a[1]*c[1]);return[p[0]-(a[0]+c[0])*k,p[1]-(a[1]+c[1])*k]});
  const T=triangulate(inn);for(const s of[1,-1]){const k=B.p.length/3;for(const q of inn){B.p.push(q[0],q[1],h*s);B.n.push(0,0,s)}for(let t=0;t<T.length;t+=3)s>0?B.i.push(k+T[t],k+T[t+1],k+T[t+2]):B.i.push(k+T[t],k+T[t+2],k+T[t+1])}
  const sm=(i,j)=>{const a=en[i],c=en[j];if(a[0]*c[0]+a[1]*c[1]<.8)return a;const l=hypot(a[0]+c[0],a[1]+c[1]);return[(a[0]+c[0])/l,(a[1]+c[1])/l]};
  for(let i=0;i<N;i++){const j=(i+1)%N,p=P[i],q=P[j],u=inn[i],v=inn[j],na=sm(i,(i+N-1)%N),nb=sm(i,j),z=h-b,k=.7071;
    B.quad([...p,-z],[...q,-z],[...q,z],[...p,z],[...na,0],[...nb,0],[...nb,0],[...na,0]);
    B.quad([...p,z],[...q,z],[...v,h],[...u,h],[na[0]*k,na[1]*k,k],[nb[0]*k,nb[1]*k,k],[nb[0]*k,nb[1]*k,k],[na[0]*k,na[1]*k,k]);
    B.quad([...u,-h],[...v,-h],[...q,-z],[...p,-z],[na[0]*k,na[1]*k,-k],[nb[0]*k,nb[1]*k,-k],[nb[0]*k,nb[1]*k,-k],[na[0]*k,na[1]*k,-k])}
  const m=B.mesh();m.poly=P;return m}
const rect=(w,h,x=0,y=0)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const memo={};const box=(w=1,h=1,d=1,b=.05)=>memo[[w,h,d,b]]||(memo[[w,h,d,b]]=extrude(rect(w,h),d,b));
/* a profile [radius,height] spun around */
function lathe(pr,S=28){const B=builder(),M=pr.length-1,en=[];for(let i=0;i<M;i++){const dx=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=hypot(dx,dy)||1;en.push([dy/l,-dx/l])}
  const sm=(i,j)=>{const a=en[i],c=en[j];if(!c||a[0]*c[0]+a[1]*c[1]<.75)return a;const l=hypot(a[0]+c[0],a[1]+c[1]);return[(a[0]+c[0])/l,(a[1]+c[1])/l]};
  for(let i=0;i<M;i++){const na=sm(i,i-1),nb=sm(i,i+1),[r0,y0]=pr[i],[r1,y1]=pr[i+1];for(let s=0;s<S;s++){const a=s/S*TAU,b=(s+1)/S*TAU,f=(r,y,t)=>[r*cos(t),y,-r*sin(t)],g=(n,t)=>[n[0]*cos(t),n[1],-n[0]*sin(t)];
    B.quad(f(r0,y0,a),f(r0,y0,b),f(r1,y1,b),f(r1,y1,a),g(na,a),g(na,b),g(nb,b),g(nb,a))}}return B.mesh()}
/* any surface from a function (u,v) to a point; normals worked out numerically */
function param(f,U,V,col,flip){const p=[],n=[],c=[],ix=[],e=1e-3;for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const u=i/U,v=j/V,q=f(u,v);p.push(...q);
    let a=sub(f(u+e,v),f(u-e,v)),b=sub(f(u,v+e),f(u,v-e)),m=cross(a,b);if(len(m)<1e-10){const w=v<.5?v+.004:v-.004;m=cross(sub(f(u+e,w),f(u-e,w)),sub(f(u,w+e),f(u,w-e)))}m=norm(m);if(flip)m=mul(m,-1);n.push(...m);if(col)c.push(...col(u,v))}
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j,b=a+V+1;flip?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}return new Mesh(p,n,col?c:null,ix)}
/* a surface from a grid of points, each worked out once; wrapU/wrapV join the edges */
function gridMesh(f,U,V,col,wrapU,wrapV){const N=V+1,p=new Array((U+1)*N),n=[],c=[],ix=[],P=[];for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){p[i*N+j]=f(i/U,j/V)}const at=(i,j)=>p[(wrapU?(i+U)%U:clamp(i,0,U))*N+(wrapV?(j+V)%V:clamp(j,0,V))];
  for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){P.push(...p[i*N+j]);let m=cross(sub(at(i+1,j),at(i-1,j)),sub(at(i,j+1),at(i,j-1)));if(len(m)<1e-9){const a=at(i<U/2?i+1:i-1,j);let q=[0,0,0];for(let k=0;k<V;k++)q=add(q,at(i<U/2?i+2:i-2,k),1/V);m=sub(p[i*N+j],q)}n.push(...norm(m));c.push(...col(i/U,j/V,i,j))}
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*N+j,b=a+N;ix.push(a,b,a+1,b,b+1,a+1)}return new Mesh(P,n,c,ix)}
/* a smooth skin over f(p)<0, found on a grid of step s between corners a and b */
function skin(f,a,b,s,rise){const N=a.map((v,i)=>Math.ceil((b[i]-v)/s)+1),g=new Float32Array(N[0]*N[1]*N[2]),at=(i,j,k)=>i+N[0]*(j+N[1]*k),id=new Int32Array(g.length).fill(-1),p=[],n=[],ix=[];for(let k=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++)g[at(i,j,k)]=f([a[0]+i*s,a[1]+j*s,a[2]+k*s]);
  for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){let c=0,q=[0,0,0];for(let e=0;e<12;e++){const x=e>>2,o=[0,0,0];o[(x+1)%3]=e&1;o[(x+2)%3]=e>>1&1;const h=o.slice();h[x]=1;const u=g[at(i+o[0],j+o[1],k+o[2])],v=g[at(i+h[0],j+h[1],k+h[2])];if((u<0)!==(v<0)){const t=u/(u-v);c++;q=add(q,lerp3(o,h,t))}}if(!c)continue;id[at(i,j,k)]=p.length/3;const w=[a[0]+(i+q[0]/c)*s,a[1]+(j+q[1]/c)*s,a[2]+(k+q[2]/c)*s],e=s*.4;p.push(...w);n.push(...norm([0,1,2].map(m=>{const o=[0,0,0];o[m]=e;return f(add(w,o))-f(sub(w,o))})))}
  for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){const u=g[at(i,j,k)];for(let x=0;x<3;x++){const h=[i,j,k];h[x]++;if((u<0)===(g[at(...h)]<0))continue;const y=(x+1)%3,z=(x+2)%3,c=(dy,dz)=>{const o=[i,j,k];o[y]-=dy;o[z]-=dz;return id[at(...o)]},q=[c(0,0),c(1,0),c(1,1),c(0,1)];if(q.some(v=>v<0))continue;u<0?ix.push(q[0],q[1],q[2],q[0],q[2],q[3]):ix.push(q[0],q[2],q[1],q[0],q[3],q[2])}}if(rise){const T=[];for(let i=0;i<ix.length;i+=3)T.push([max(p[ix[i]*3+1],p[ix[i+1]*3+1],p[ix[i+2]*3+1]),ix[i],ix[i+1],ix[i+2]]);T.sort((x,y)=>x[0]-y[0]);const m=new Mesh(p,n,null,T.flatMap(t=>t.slice(1)));m.upTo=y=>{let a=0,b=T.length;while(a<b){const c=(a+b)>>1;T[c][0]<y?a=c+1:b=c}return a};return m}return new Mesh(p,n,null,ix)}
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},/* written out long: this runs millions of times while things are being made */capD=(p,a,b,r,q=r)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=p[0]-a[0],v=p[1]-a[1],w=p[2]-a[2];let t=(u*x+v*y+w*z)/(x*x+y*y+z*z);t=t<0?0:t>1?1:t;const i=u-x*t,j=v-y*t,k=w-z*t;return Math.sqrt(i*i+j*j+k*k)-r-(q-r)*t};
/* CLAY: sculptures Shawn made in VR, packed small in sculpts.bin. They arrive after the page is already showing */
const CLAY={};function loadClay(done){const go=b=>{const v=new DataView(b),h=v.getUint32(0,true),I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),B=4+h;for(const k in I){const m=I[k],o=B+m.o;if(k==='sdf'){CLAY.sdf={...m,g:new Int8Array(b,o,m.n**3)};continue}
    const q=new Uint16Array(b.slice(o,o+m.v*6)),f=new Uint16Array(b.slice(o+m.v*6,o+m.v*6+m.f*6)),c=new Uint8Array(b,o+m.v*6+m.f*6,m.v*3),p=[],n=new Array(m.v*3).fill(0),col=[],ix=[];for(let i=0;i<m.v;i++)for(let a=0;a<3;a++){p.push(m.a[a]+q[a*m.v+i]/65535*(m.b[a]-m.a[a]));col.push(c[a*m.v+i]/255)}
    for(let i=0;i<m.f;i++){const t=[f[i],f[m.f+i],f[2*m.f+i]];ix.push(...t);const P=j=>[p[j*3],p[j*3+1],p[j*3+2]],A=P(t[0]),w=cross(sub(P(t[1]),A),sub(P(t[2]),A));for(const j of t)for(let a=0;a<3;a++)n[j*3+a]+=w[a]}for(let i=0;i<m.v;i++){const l=hypot(n[i*3],n[i*3+1],n[i*3+2])||1;for(let a=0;a<3;a++)n[i*3+a]/=l}CLAY[k]=new Mesh(p,n,col,ix);CLAY[k].box=[m.a,m.b]}done()};
  const e=window.CLAY64;if(e)go(Uint8Array.from(atob(e),c=>c.charCodeAt(0)).buffer);else fetch((document.documentElement.dataset.old?'../../':'')+'sculpts.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(go).catch(()=>{})}
const sph=(u,v)=>[sin(v*PI)*cos(u*TAU),-cos(v*PI),-sin(v*PI)*sin(u*TAU)];
const arc=(cx,cy,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=mix(a,b,i/n);return[cx+r*cos(t),cy+r*sin(t)]});
let S={};
function makeShapes(){
  S={tri:new Mesh([0,0,0,1,0,0,0,1,0],[0,0,1,0,0,1,0,0,1],null,[0,1,2]),ball:param((u,v)=>mul(sph(u,v),.5),28,16),dot:param((u,v)=>mul(sph(u,v),.5),12,8),
    cyl:lathe([[0,-.5],[.5,-.5],[.5,.5],[0,.5]],18),
    drum:lathe([[0,-.5],[.45,-.5],[.5,-.45],[.5,.45],[.45,.5],[0,.5]],36),
    cone:lathe([[0,-.5],[.5,-.5],[.5,-.44],[.06,.5],[0,.5]],32),
    ring:param((u,v)=>{const a=u*TAU,b=v*TAU,r=.5+.12*cos(b);return[r*cos(a),r*sin(a),.12*sin(b)]},40,12),
    cube:box(),
    wedge:extrude([[-.5,-.5],[.5,-.5],[.5,-.38],[-.38,.5],[-.5,.5]],1,.04),
    stair:extrude([[-.5,-.5],[.5,-.5],[.5,-.167],[.167,-.167],[.167,.167],[-.167,.167],[-.167,.5],[-.5,.5]],1,.035),
    arch:extrude([[-.5,-.5],[-.3,-.5],...arc(0,-.1,.3,PI,0,12),[.3,-.5],[.5,-.5],[.5,.5],[-.5,.5]],1,.035),
    quarter:extrude([[.5,-.5],[.5,-.42],...arc(.46,.46,.88,-PI/2,-PI,12).slice(1),[-.5,.5],[-.5,-.5]],1,.03),
    cross:extrude([[-.18,-.5],[.18,-.5],[.18,-.18],[.5,-.18],[.5,.18],[.18,.18],[.18,.5],[-.18,.5],[-.18,.18],[-.5,.18],[-.5,-.18],[-.18,-.18]],1,.04),
    quad:new Mesh([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],[0,0,1,0,0,1,0,0,1,0,0,1],null,[0,1,2,0,2,3]),
    ground:new Mesh([-90,0,90,90,0,90,90,0,-90,-90,0,-90],[0,1,0,0,1,0,0,1,0,0,1,0],null,[0,1,2,0,2,3])};
}

/* ---------- words printed on things, in Shawn's own font ---------- */
const words={},ATW=2048;let shX=0,shY=0,shH=0,wctx,decals=[],dvao,dbuf,dcap=0;
/* px = lettering size: big for categories, small for the many project names. A | starts a second line */
function word(t,px=78){const o=words[t+px];if(o)return o;const L=t.split('|'),lh=px*1.02;/* a leading ~ means plain small print */const pl=t[0]==='~';if(pl)L[0]=L[0].slice(1);wctx.font=pl?`600 ${px}px system-ui,Helvetica,Arial,sans-serif`:`900 ${px}px Chiki`;const w=min(ATW,Math.ceil(max(...L.map(l=>wctx.measureText(l).width))+px*.24)),h=Math.ceil(lh*L.length+px*.24);
  if(shX+w>ATW){shX=0;shY+=shH+2;shH=0}if(shY+h>ATW){/* the sheet is full: wipe it and letter again only what is being looked at */for(const k in words)delete words[k];wctx.clearRect(0,0,ATW,ATW);shX=shY=shH=0;decals.length=0}wctx.textAlign='center';L.forEach((l,i)=>wctx.fillText(l,shX+w/2,shY+px*.92+i*lh));const r=words[t+px]={u0:shX/ATW,v0:shY/ATW,u1:(shX+w)/ATW,v1:(shY+h)/ATW,a:w/h};shX+=w+2;shH=max(shH,h);words.dirty=true;return r}
/* print t on a surface: centre, orientation (faces its +z), widest and tallest it may be */
function print(t,p,q,w,h,c=C.black,a=1,px){const o=word(t,px),k=min(w/o.a,h);let M=xf(p,q,[k*o.a,k,1]);if(WM)M=mmul(WM,M);decals.push(...M,c[0],c[1],c[2],a,o.u0,o.v0,o.u1,o.v1)}
const FACES={front:Q0,back:qaxis(0,1,0,PI),left:qaxis(0,1,0,-PI/2),right:qaxis(0,1,0,PI/2),top:qaxis(1,0,0,-PI/2)};
/* print on a face of a turned object: off = middle of that face in the object's own space */
const printOn=(t,p,q,face,off,w,h,c,a)=>print(t,add(p,qrot(q,off)),qmul(q,FACES[face]),w,h,c,a);

function initGL(){if(!gl)return false;P1=program(VS,FS);P2=program(VSS,FSS);P3=program(VSD,FSD);P4=program(VS,FSG);P5=program(VSV,FSV);P6=program(VS,FSW);
  shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SH,SH);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  shFbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  makeShapes();
  const cv=document.createElement('canvas');cv.width=ATW;cv.height=ATW;wctx=cv.getContext('2d');atlasTex=gl.createTexture();
  dvao=gl.createVertexArray();gl.bindVertexArray(dvao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  dbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,dbuf);for(let k=0;k<6;k++){gl.enableVertexAttribArray(3+k);gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,96,k*16);gl.vertexAttribDivisor(3+k,1)}gl.bindVertexArray(null);
  return true}

/* ---------- camera ---------- */
const cam={yaw:0,pitch:.5,dist:16,fov:.6,tgt:[0,0,0],need:12,eye:[0,0,0],VP:null,view:null};
function camera(o){const a=W/H;cam.VP=null;const f=1/Math.tan(cam.fov/2),n=o.near||(o.eye?.12:.6),F=o.far||260;
  const halfW=Math.tan(cam.fov/2)*a, d=o.eye?0:max(cam.dist,cam.need/2/halfW*(innerWidth>700?1.08:1));
  if(o.eye){cam.eye=o.eye.p;cam.view=look(o.eye.p,o.eye.t,o.eye.u)}
  else{const cp=cos(cam.pitch);cam.eye=add(cam.tgt,[sin(cam.yaw)*cp*d,sin(cam.pitch)*d,cos(cam.yaw)*cp*d]);cam.view=look(cam.eye,cam.tgt,[0,1,0])}
  cam.d=d;const P=[f/a,0,0,0,0,f,0,0,-railOf(),-liftOf(),(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0];cam.P=P;cam.VP=mmul(P,cam.view)}
const project=p=>{const m=cam.VP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*innerWidth,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*innerHeight,w]};
function rayAt(x,y){const nx=x/innerWidth*2-1,ny=1-y/innerHeight*2,v=cam.view,P=cam.P,d=[(nx-railOf())/P[0],(ny-liftOf())/P[5],-1];return{o:cam.eye.slice(),d:norm([v[0]*d[0]+v[1]*d[1]+v[2]*d[2],v[4]*d[0]+v[5]*d[1]+v[6]*d[2],v[8]*d[0]+v[9]*d[1]+v[10]*d[2]]),x,y}}
/* ray against a turned box: half sizes h. Gives distance and face normal */
function hitBox(r,p,q,h){const iq=qinv(q),o=qrot(iq,sub(r.o,p)),d=qrot(iq,r.d);let a=-1e9,b=1e9,ax=0,sg=1;for(let i=0;i<3;i++){const k=1/(d[i]||1e-9);let t0=(-h[i]-o[i])*k,t1=(h[i]-o[i])*k,s=-1;if(t0>t1){[t0,t1]=[t1,t0];s=1}if(t0>a){a=t0;ax=i;sg=s}b=min(b,t1)}if(a>b||b<0)return null;const n=[0,0,0];n[ax]=sg;return{t:max(a,0),n:qrot(q,n),l:n}}
function hitBall(r,p,R){const m=sub(r.o,p),b=dot(m,r.d),c=dot(m,m)-R*R,k=b*b-c;if(k<0)return null;const t=-b-sqrt(k);return t>0?{t}:null}
const onPlane=(r,p,n)=>{const k=dot(r.d,n);if(abs(k)<1e-5)return null;const t=dot(sub(p,r.o),n)/k;return t>0?add(r.o,r.d,t):null};

/* ---------- pictures: real images on flat things. image(file) starts loading it the first time it is drawn ---------- */
let pics=[],picQuad;const IMGS={},image=f=>IMGS[f]||(IMGS[f]={f,ok:false});
const fileURL=f=>window.FILES?.[f]||(document.documentElement.dataset.old?'../../':'')+f;
function wake(t){if(t.im||!t.f)return;t.im=new Image;t.im.onload=()=>{t.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,t.im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);sharp();gl.activeTexture(gl.TEXTURE0);t.ok=true};t.im.src=fileURL(t.f)}
function sharp(){gl.generateMipmap(gl.TEXTURE_2D);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
/* big pictures come in two sizes: name-s.webp, tiny, straight away, then name.webp once the page has settled. They come one at a time, and on a
   slow or metered connection the big one waits until you are right in front of it (near) */
const NET={t0:0,busy:null,slow(){const c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return true;const R=performance.getEntriesByType?performance.getEntriesByType('resource').filter(e=>e.transferSize>15000&&e.duration>0):[];if(!R.length)return false;return R.reduce((s,e)=>s+e.transferSize/e.duration,0)/R.length<120}};
function best(f,near){const lo=image(f.replace('.webp','-s.webp')),hi=image(f);if(hi.ok){if(NET.busy===hi)NET.busy=null;return hi}wake(lo);if(NET.busy&&NET.busy.ok)NET.busy=null;if(!hi.im&&(near||!NET.busy&&time>2&&!NET.slow())){wake(hi);NET.busy=hi}return lo}
/* put a picture one unit square, facing +z. gloss .99 = it glows, like a screen */
const pic=(t,mat,g=0,m)=>{wake(t);if(t.ok)pics.push([t,WM?mmul(WM,mat):mat,g,m])};
/* a repeating pattern, painted once in code */
const pattern=(n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t={ok:true,tex:gl.createTexture()};gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);sharp();gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.activeTexture(gl.TEXTURE0);return t};
/* a short silent clip: loads and plays only while it is being shown */
function clip(f){const t={ok:false};let v,at=0;t.show=on=>{if(on&&!v){v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.src=fileURL(f);v.play().catch(()=>{})}if(!v)return;if(!on){v.pause();return}if(v.paused)v.play().catch(()=>{});if(v.readyState<2||performance.now()-at<40)return;at=performance.now();gl.activeTexture(gl.TEXTURE3);const n=!t.tex;if(n)t.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);if(n){for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)}gl.activeTexture(gl.TEXTURE0);t.ok=true};return t}
/* a screen with its own live 3D world, w by h pixels */
function screen(w,h){const t={w,h,ok:true,tex:gl.createTexture(),fbo:gl.createFramebuffer(),out:gl.createFramebuffer()};gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);sharp();gl.bindFramebuffer(gl.FRAMEBUFFER,t.out);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo);for(const[f,a]of[[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,b)}gl.bindFramebuffer(gl.FRAMEBUFFER,null);return t}

/* ---------- what is under the finger: draws just three by three pixels there and reads how far away they are. ask: {x,y} on the page, gets p (the place) and n (which way it faces) ---------- */
let P7,askFbo;function askDepth(A,live,VP){if(!P7){P7=program(VS,`in vec3 vN,vW;in vec4 vC,vL;out vec4 o;void main(){if(abs(vC.a-.77)<.004)discard;vec3 f=fract(gl_FragCoord.z*vec3(1.,255.,65025.));o=vec4(f.x-f.y/255.,f.y-f.z/255.,f.z,1.);}`);askFbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,askFbo);for(const[f,a]of[[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorage(gl.RENDERBUFFER,f,3,3);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,b)}}
  const e=5/innerHeight,ex=5/innerWidth,cx=A.x/innerWidth*2-1,cy=1-A.y/innerHeight*2,M=mmul([1/ex,0,0,0,0,1/e,0,0,0,0,1,0,-cx/ex,-cy/e,0,1],VP);gl.bindFramebuffer(gl.FRAMEBUFFER,askFbo);gl.viewport(0,0,3,3);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(P7.p);gl.uniformMatrix4fv(P7.u.uVP,false,M);live.forEach(m=>m.draw());
  const d=new Uint8Array(36);gl.readPixels(0,0,3,3,gl.RGBA,gl.UNSIGNED_BYTE,d);const N=.12,F=cam.far||260,at=(i,j)=>{const k=(j*3+i)*4,z=d[k]/255+d[k+1]/65025+d[k+2]/16581375;if(z>.9999)return null;const E=2*F*N/((F+N)-(z*2-1)*(F-N)),r=rayAt(A.x+(i-1)*5*2/3/2,A.y-(j-1)*5*2/3/2);return add(r.o,r.d,E/dot(r.d,[-cam.view[2],-cam.view[6],-cam.view[10]]))},m=at(1,1),a=at(2,1),b=at(1,2),q=at(0,1),s=at(1,0);A.p=m;A.n=null;if(m){const u=a&&len(sub(a,m))<(q?len(sub(q,m)):9)?sub(a,m):q&&sub(m,q),v=b&&len(sub(b,m))<(s?len(sub(s,m)):9)?sub(b,m):s&&sub(m,s);if(u&&v){let n=norm(cross(u,v));const c=sub(cam.eye,m);if(dot(n,c)<0)n=mul(n,-1);A.n=n}}}

/* ---------- one frame ---------- */
const SUN=norm([.45,1,.5]),NOCLIP=[0,0,0,999];
function render(o){const X=o.into;let w,h;if(X){w=X.w;h=X.h}else{
  w=max(1,round(innerWidth*DPR*quality));h=max(1,round(innerHeight*DPR*quality));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}W=w;H=h}
  const live=(X?twins:meshes).filter(m=>m.data.length||m.fix),EY=X?o.eyeAt:cam.eye,VP=X?o.VP:cam.VP;live.forEach(m=>m.upload());const wrapped=X?[]:pics.filter(p=>p[3]);for(const p of wrapped){p[3].data.push(...p[1],1,1,1,p[2]);p[3].upload()}
  const R=o.shadow||12,c=o.shadowAt||cam.tgt,sun=o.sun||SUN,LV=look(add(c,sun,60),c,[0,0,-1]),LP=[1/R,0,0,0,0,1/R,0,0,0,0,-1/60,0,0,0,-1,1],la=o.lamp,lk=la&&1/Math.tan(la.fov/2),LVP=la?mmul([lk,0,0,0,0,lk,0,0,0,0,-(40+1)/39,-1,0,0,-80/39,0],look(la.p,la.t,la.up||[.01,0,-1])):mmul(LP,LV),clip=o.clip||NOCLIP;
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,shFbo);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P2.p);gl.uniformMatrix4fv(P2.u.uLVP,false,LVP);gl.uniform4fv(P2.u.uClip,o.shadowClip||clip);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);live.forEach(m=>m!==S.ground&&!m.still&&m.draw());wrapped.forEach(p=>p[2]!==.55&&p[3].draw());gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,X?X.fbo:null);gl.viewport(0,0,w,h);gl.clearColor(...o.bgc,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(o.ask&&!X){askDepth(o.ask,live,VP);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)}
  const u=P1.u;gl.useProgram(P1.p);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uLVP,false,LVP);gl.uniform1i(u.uPt,3);gl.uniform1i(u.uPic,0);gl.uniform3fv(u.uBg,o.bgc);gl.uniform3fv(u.uTint,o.tint||[.50,.44,.62]);gl.uniform3fv(u.uSun,sun);gl.uniform3fv(u.uEye,EY);gl.uniform4fv(u.uClip,clip);gl.uniform4fv(u.uCap,o.cap||[0,0,0,0]);gl.uniform3fv(u.uFog,o.fog||[0,0,0]);gl.uniform2fv(u.uPeg,o.peg||[1,1]);gl.uniform4fv(u.uBend,[...EY,o.round||0]);
  if(la){gl.uniform4fv(u.uLamp,[...la.p,la.on]);gl.uniform4fv(u.uLdir,[...norm(sub(la.t,la.p)),cos(la.fov/2)]);gl.uniform3fv(u.uLcol,la.col);gl.uniform3fv(u.uAmb,la.amb);gl.uniform4fv(u.uWin,la.win);gl.uniform3fv(u.uWinC,la.winC);gl.uniform3fv(u.uOut,la.out);gl.uniform4fv(u.uWa,la.wa);gl.uniform4fv(u.uWb,la.wb);gl.uniform4fv(u.uGob,la.gob?la.gob.r:[0,0,0,0]);gl.uniform1i(u.uGt,4);if(la.gob){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,la.gob.t.tex);gl.activeTexture(gl.TEXTURE0)}}else gl.uniform4fv(u.uLamp,[0,0,0,0]);
  const pr=o.prims;gl.uniform1i(u.uNP,pr?pr.n:0);if(pr){gl.uniform4fv(u.uPA,pr.A);gl.uniform4fv(u.uPB,pr.B)}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.uniform1i(u.uSh,0);live.forEach(m=>m.draw());
  if(X){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,X.fbo);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,X.out);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,X.tex);gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);return}
  if(pics.length){picQuad=picQuad||meshes.splice(meshes.indexOf(new Mesh([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],[0,0,1,0,0,1,0,0,1,0,0,1],[0,0,0,1,0,0,1,1,0,0,1,0],[0,1,2,0,2,3])),1)[0];gl.uniform1i(u.uPic,1);gl.activeTexture(gl.TEXTURE3);for(const[t,m,g,own]of pics){gl.bindTexture(gl.TEXTURE_2D,t.tex);if(own){own.draw();continue}picQuad.data.push(...m,1,1,1,g);picQuad.upload();picQuad.draw()}gl.uniform1i(u.uPic,0);gl.activeTexture(gl.TEXTURE0);pics=[]}
  for(const t of o.tv||[]){if(!t.src.ok)continue;gl.useProgram(P5.p);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t.src.tex);gl.uniform1i(P5.u.uT,2);gl.uniform1f(P5.u.uTime,t.time%600);gl.uniform1f(P5.u.uG,t.glitch);gl.uniformMatrix4fv(P5.u.uM,false,mmul(cam.VP,t.mat));gl.bindVertexArray(t.mesh.vao);gl.drawElements(gl.TRIANGLES,t.mesh.n,gl.UNSIGNED_INT,0);gl.activeTexture(gl.TEXTURE0)}
  if(glass.length){gl.useProgram(P4.p);gl.uniformMatrix4fv(P4.u.uVP,false,cam.VP);gl.uniform3fv(P4.u.uEye,cam.eye);gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.depthMask(false);gl.enable(gl.CULL_FACE);const ms=new Set(glass.map(g=>g[0]));for(const g of glass)put(...g);glass.length=0;for(const m of ms){m.upload();m.draw()}gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true)}
  if(glows.length&&!X){gl.useProgram(P6.p);gl.uniformMatrix4fv(P6.u.uVP,false,cam.VP);gl.uniform3fv(P6.u.uEye,cam.eye);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.enable(gl.CULL_FACE);const ms=new Set(glows.map(g=>g[0]));for(const[m,M,c,a]of glows)m.data.push(...M,c[0],c[1],c[2],a);glows.length=0;for(const m of ms){const f=m.fix;m.fix=null;m.upload();m.draw();m.fix=f;m.fixed=0}gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true)}
  if(decals.length){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,atlasTex);if(words.dirty){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,wctx.canvas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);words.dirty=false}
    const a=new Float32Array(decals),n=a.length/24;decals=[];gl.bindBuffer(gl.ARRAY_BUFFER,dbuf);if(a.length>dcap){dcap=a.length*2;gl.bufferData(gl.ARRAY_BUFFER,dcap*4,gl.DYNAMIC_DRAW)}gl.bufferSubData(gl.ARRAY_BUFFER,0,a);
    gl.useProgram(P3.p);gl.uniformMatrix4fv(P3.u.uVP,false,cam.VP);gl.uniform4fv(P3.u.uClip,clip);gl.uniform1i(P3.u.uT,1);if(o.wordsOnTop)gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(dvao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.depthMask(true)}
  gl.bindVertexArray(null)}
/* photograph one thing on a plain colour: returns nothing, draws it into a 2D canvas */
function snap(id,turnBy,bg,ctx,x,y,w,h){const keep={...cam};Object.assign(cam,{yaw:0,pitch:.28,dist:6.4,fov:.6,tgt:[0,.5,0],need:0});const o={bgc:bg,shadow:2.2,tint:[.6,.55,.72]};camera(o);put(S.ground,xf([0,0,0]),bg);putThing(id,[0,0,0],qaxis(0,1,0,turnBy));render(o);
  const ch=H*.37,cw=ch*w/h;ctx.drawImage(canvas,(.5+railOf()/2)*W-cw/2,(.5-liftOf()/2)*H-ch*.56,cw,ch,x,y,w,h);Object.assign(cam,keep)}
