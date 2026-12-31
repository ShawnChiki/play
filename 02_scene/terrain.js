/* TERRAIN: the land outside. One continuous piece of country: a valley that climbs away from the window, with ridges, dips, rocky banks and a level
   shoulder for each playground. No two hills have the same shape. */
const N2=(()=>{const h=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};return(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(h(i,j),h(i+1,j),a),mix(h(i,j+1),h(i+1,j+1),a),b)*2-1}})();
const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*N2(x*f+i*17.3,y*f-i*9.1);f*=2.03;a*=.5}return s};
/* TR: where the playgrounds are (see trail in the scene). house: [x0,x1,z0,z1,floor] stays clear of the land. grass: a colour for each place */
function makeLand(TR,house,grass){const P=TR.map(h=>h.c),n=P.length,G=grass.map(hex);
  /* how high the trail is beside a point, and how far off it the point is */
  const near=(x,z)=>{let d=1e9,y=0;for(let i=-1;i<n;i++){const a=i<0?[P[0][0]+60,P[0][1]-3,P[0][2]]:P[i],b=i<n-1?P[i+1]:add(P[n-1],TR[n-1].go,80),v=[b[0]-a[0],b[2]-a[2]],t=clamp(((x-a[0])*v[0]+(z-a[2])*v[1])/(v[0]*v[0]+v[1]*v[1])),q=hypot(x-a[0]-v[0]*t,z-a[2]-v[1]*t);if(q<d){d=q;y=mix(a[1],b[1],t)}}return[d,y]};
  const H=(x,z)=>{const[d,ty]=near(x,z),wx=x+14*N2(x*.018,z*.018),wz=z+14*N2(x*.018+40,z*.018);/* rolling ground, then long broken ridges further out */
    let y=ty-6.2+7.5*fbm(wx*.022,wz*.022)+1.1*N2(x*.11,z*.11);const rg=1-abs(N2(wx*.013+3,wz*.021-8));y+=smooth(22,95,d)*(6+26*rg*rg+7*N2(x*.03,z*.034));
    /* a level shoulder under each playground, with an uneven edge */for(let i=0;i<n;i++){const p=P[i],dx=x-p[0],dz=z-p[2],q=hypot(dx,dz);if(q>70)continue;const an=atan2(dz,dx),ed=14.5+3.2*N2(cos(an)*1.6+i*7,sin(an)*1.6),out=ed+15+9*N2(cos(an)*1.1-i*5,sin(an)*1.1+2),k=1-smooth(ed,out,q);y=mix(y,p[1]-.12-.05*max(0,q-11)+.25*N2(x*.2,z*.2)*smooth(10,15,q),k)}
    /* clear of the house */const[a,b,c,e,f]=house,m=max(a-x,x-b,c-z,z-e);if(m<26)y=mix(min(y,f-.7),y,smooth(2,26,m));return y};
  const x0=P[n-1][0]-110,x1=house[1]+90,z0=min(...P.map(p=>p[2]))-105,z1=max(...P.map(p=>p[2]))+105,U=Math.ceil((x1-x0)/3.1),V=Math.ceil((z1-z0)/3.1),dirt=hex('#8a7a5c'),dry=hex('#d8c67a');
  const mesh=gridMesh((u,v)=>{const x=mix(x0,x1,u),z=mix(z1,z0,v);return[x,H(x,z),z]},U,V,(u,v)=>{const x=mix(x0,x1,u),z=mix(z1,z0,v);let w=0,c=[0,0,0];for(let i=0;i<n;i++){const k=1/pow(hypot(x-P[i][0],z-P[i][2])+6,4);w+=k;c=add(c,G[i],k)}c=mul(c,1/w);const e=2,st=hypot(H(x+e,z)-H(x-e,z),H(x,z+e)-H(x,z-e))/(2*e),m=N2(x*.06,z*.06),g=N2(x*.31,z*.31);c=mix3(c,dry,clamp(.16+.3*m));c=mix3(c,dirt,smooth(.62,1.15,st+.12*g)*.75);return mul(c,.94+.08*g)});mesh.still=true;
  return{H,mesh,norm:(x,z)=>norm([H(x-.8,z)-H(x+.8,z),1.6,H(x,z-.8)-H(x,z+.8)])}}
