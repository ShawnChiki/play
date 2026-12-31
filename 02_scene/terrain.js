/* TERRAIN: the land outside. One plain green meadow with long, slow rises in it, and a level place for each playground. */
const N2=(()=>{const h=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};return(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(h(i,j),h(i+1,j),a),mix(h(i,j+1),h(i+1,j+1),a),b)*2-1}})();
const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*N2(x*f+i*17.3,y*f-i*9.1);f*=2.03;a*=.5}return s};
/* TR: where the playgrounds are (see trail in the scene). house: [x0,x1,z0,z1,floor] stays clear of the land */
function makeLand(TR,house,grass){const P=TR.map(h=>h.c),n=P.length,G=hex(grass);
  /* how high the trail is beside a point, and how far off it the point is */
  const near=(x,z)=>{let d=1e9,y=0;for(let i=-1;i<n;i++){const a=i<0?[P[0][0]+60,P[0][1]-3,P[0][2]]:P[i],b=i<n-1?P[i+1]:add(P[n-1],TR[n-1].go,80),v=[b[0]-a[0],b[2]-a[2]],t=clamp(((x-a[0])*v[0]+(z-a[2])*v[1])/(v[0]*v[0]+v[1]*v[1])),q=hypot(x-a[0]-v[0]*t,z-a[2]-v[1]*t);if(q<d){d=q;y=mix(a[1],b[1],t)}}return[d,y]};
  const H=(x,z)=>{const[d,ty]=near(x,z);let y=ty-3.2+2.6*N2(x*.019+5,z*.019)+smooth(26,100,d)*(7+7*N2(x*.012-4,z*.012+9));
    for(let i=0;i<n;i++){const p=P[i],q=hypot(x-p[0],z-p[2]);if(q<44)y=mix(y,p[1]-.08,1-smooth(13,44,q))}
    /* clear of the house */const[a,b,c,e,f]=house,m=max(a-x,x-b,c-z,z-e);if(m<22)y=mix(min(y,f-.7),y,smooth(1,22,m));return y};
  const x0=P[n-1][0]-110,x1=house[1]+90,z0=min(...P.map(p=>p[2]))-105,z1=max(...P.map(p=>p[2]))+105,U=Math.ceil((x1-x0)/4),V=Math.ceil((z1-z0)/4);
  const mesh=gridMesh((u,v)=>{const x=mix(x0,x1,u),z=mix(z1,z0,v);return[x,H(x,z),z]},U,V,(u,v)=>mul(G,.98+.05*N2(mix(x0,x1,u)*.03,mix(z1,z0,v)*.03)));mesh.still=true;
  return{H,mesh,norm:(x,z)=>norm([H(x-.8,z)-H(x+.8,z),1.6,H(x,z-.8)-H(x,z+.8)])}}
