// Red Fort, Lahori Gate. Plan and wall line from the open map (gate 49.2 x 21.3 m, long side north-south; barbican 75.8 x 49.8 m); levels measured on a straight front photo. Looks west.
import * as THREE from 'three';
import {PI,D,V3,cl,mix,E,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm,canvas,tex} from './kit.js';
import {M,worn} from './mats.js';
import {arch} from './qutub.js';
import {cusp,wall as wall0,parts} from './parts.js';
const RED=['#ab7965','#b3826f','#a26e5b','#bb8c79','#a77360'],LT='#c79d8b',DK='#1a100c',SH='#7a4a3b';
const wall=(w,h,ppm,f,...o)=>wall0(w,h,ppm,P=>{const r0=P.red;P.red=(a=0,b=h,c=RED)=>r0(a,b,c);f(P)},...o);
export default async function({mk,Wd}){
mk('red',s=>{const ry=-2.5*D,K=new Kit(s.x,s.z,ry),L=6,B=x=>x/L,T=10.6,C=20;
 const RS=wall(6,6,80,P=>P.red()),RP=worn({color:'#ad7c69',roughness:.85},.2,.5),SL=worn({color:'#8d8378',roughness:.8},.2,.5),WL=worn({color:'#ddd6c8',roughness:.5},.12,.8),GOLD=worn({color:'#b98a3a',roughness:.3,metalness:1},.1,1),ST_=worn({color:'#b9bcbd',roughness:.3,metalness:.8},.05,1),GR=worn({color:'#7d8250',roughness:.98},.45,.9),AW=worn({color:'#b0aea6',roughness:.6},.12,1);
 const {place,front,quad,pc,chh}=parts(K,RS),up=(a,b,y=0)=>({t:B(a),d:B(b-a),s:0,yo:1,p:[0,y,0]}),dr=(a,b,h)=>({t:B(a),d:B(b-a),from:[0,h,0]}),N=3;
 const quadG=(w,h,uw=w)=>grid((u,v)=>[(u-.5)*w,v*h,0],1,1,(u,v)=>[u*uw,v*h]),T_pw=wall(5.5,2.2,84,P=>{P.red();P.rect(0,2.0,5.5,.12,LT,'#c0c0c0');for(let i=0;i<4;i++)P.rect((i)*5.5/3-.1,.2,.2,1.7,DK,'#101010')}),DM_=wall(3,3,70,P=>{P.red(0,3,['#a4715e','#ad7b68','#9c6856'])});
 // ---- battlements: tall slabs with a cusped head, a slit between neighbours
 const mer=(w,h)=>{const s=new THREE.Shape(cusp(w,h,5).map(a=>new THREE.Vector2(...a)));return uvm(new THREE.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelSize:.04,bevelThickness:.05,bevelSegments:1}).translate(0,0,-.55))};
 const MB=mer(1.70,3.05),MT=mer(1.52,2.1),ML=mer(1.75,2.0);
 // ---- the two half-octagon towers
 const R=6.65,fw=R*2*Math.tan(PI/8),T_t=wall(fw,C,84,P=>{const x=fw/2;P.red();P.rect(0,0,.22,C,LT,'#a8a8a8');P.rect(fw-.22,0,.22,C,LT,'#a8a8a8');
   for(const [y,h] of [[1.0,8.2],[11.4,6.1]]){P.frame(.55,y-.3,fw-1.1,h+.45,.09,LT,'#b0b0b0');P.fillA(x,y,3.35,h-1.0,'#a06f5d','#484848');P.lineA(x,y,3.5,h-.9,.10,LT,'#b8b8b8');P.frame(x-.85,y+.3,1.7,h*.42,.08,LT,'#808080');P.fillA(x,y+.45,.95,h*.3,'#7f5042','#303030');for(const q of [-1,1])P.star(x+q*1.95,y+h-1.0,.2,8,.06,LT)}
   P.rect(0,10.3,fw,.18,LT,'#c0c0c0');P.rect(0,10.75,fw,.10,LT,'#c0c0c0');
   P.rect(0,17.95,fw,.12,LT,'#c0c0c0');P.rect(0,18.15,fw,1.15,'#8b5747','#5c5c5c');for(let i=0;i<9;i++){const q=(i+.5)*fw/9;P.lineP(q,18.25,cusp(.5,.9,5),.07,LT,'#c8c8c8');P.star(q,18.62,.13,6,.05,LT)}P.rect(0,19.38,fw,.10,LT,'#c0c0c0');for(const q of [.25,.5,.75])P.rect(q*fw-.09,18.3,.18,.75,DK,'#101010')},{},.75,2.6);
 const oc=(r,h,y=0)=>poly([...Array(8)].map((_,i)=>{const a=(i+.5)*PI/4;return[r/Math.cos(PI/8)*Math.cos(a),r/Math.cos(PI/8)*Math.sin(a)]}),h,y),PL=(g,x,z,y,m,am)=>K.add(place(g,N,x,z).translate(0,y,0),m,am);
 for(const q of [-1,1]){const X=q*17.95,Z=4,t0=.9+(q>0?.18:0),am=up(t0,t0+1.5),a2=dr(t0+1.5,t0+1.9,7);
  for(let i=0;i<8;i++){const a=i*PI/4;const g=quadG(fw,C).translate(0,0,R).rotateY(a);PL(g,X,Z,0,T_t,am);
   for(let j=0;j<3;j++){const h=MT.clone().translate((j-1)*fw/3,0,R+.12).rotateY(a);PL(h,X,Z,C+2.15,RP,dr(t0+1.55+.02*i,t0+1.95+.02*i,6))}
   const w=quadG(fw*1.01,2.2).translate(0,0,R+.1).rotateY(a);PL(w,X,Z,C,T_pw,a2);for(const u of [-1,1])PL(box(.55,.3,.5,u*fw*.25,0,R+.25,0).rotateY(a),X,Z,C+1.0,RP,a2)}
  PL(oc(R+.38,.30),X,Z,C-.42,SL,a2);PL(oc(R+.62,.22),X,Z,C-.12,SL,a2);PL(oc(R+.2,.25),X,Z,C+.1,RP,a2);PL(oc(R-.05,.4),X,Z,C+1.5,RP,a2);
  // the open pavilion with its broad eave and sandstone dome
  const n=8,y=C+1.9,t=t0+1.9,P=(g,m,h=9,dt=0)=>PL(g,X,Z,y,m,dr(t+dt,t+dt+.45,h));P(oc(3.35,.75),RP);for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,rr=3.05;P(cyl(.17,.22,3.3,8,rr*Math.cos(a),.75,rr*Math.sin(a)),RP);P(box(.55,.3,.55,rr*Math.cos(a),.75,rr*Math.sin(a),-a),RP);P(box(.6,.22,.5,rr*Math.cos(a),3.85,rr*Math.sin(a),-a),RP);
   const s=new THREE.Shape([[-1.17,0],[1.17,0],[1.17,1.75],[-1.17,1.75]].map(v=>new THREE.Vector2(...v)));s.holes.push(new THREE.Path(cusp(1.95,1.35,7).map(v=>new THREE.Vector2(v[0],Math.max(.001,v[1])))));P(uvm(new THREE.ExtrudeGeometry(s,{depth:.25,bevelEnabled:false}).translate(0,3.7,2.72).rotateY(i*PI/4)),RP)}
  P(lathe([[2.9,5.35],[4.45,4.85],[4.45,4.99],[3.0,5.75],[2.95,6.15],[3.1,6.2],[3.1,6.38],[2.9,6.42]],8).rotateY(PI/8),RP,9,.12);P(dome(2.95,3.0,40,0,6.4,0,.06,.02),DM_,10,.22);P(lathe([[1.15,8.98],[1.0,9.22],[.55,9.62],[.28,10.0],[.2,10.2]],16),WL,10,.3);P(lathe([[.1,10.1],[.2,10.35],[.08,10.55],[.13,10.7],[0,11.3]],10),GOLD,10,.3)}
 // ---- the middle: gateway in the court below, three panels and an awning above the terrace
 const mw=22.6,T_m=wall(mw,C,72,P=>{const x=mw/2;P.red();for(const q of [-1,1]){P.rect(x+q*7.9-.85,0,1.7,C,'#9a6250','#a0a0a0');P.frame(x+q*7.9-.7,.3,1.4,9.5,.08,LT);P.frame(x+q*7.9-.7,10.9,1.4,6.8,.08,LT);
    for(const [a,b] of [[5.95,.95],[9.9,.85]]){P.frame(x+q*a-b/2-.14,13.0,b+.28,2.1,.09,LT,'#b0b0b0');P.jali(x+q*a-b/2,13.15,b,1.8,.14,'#8d5a4a',DK)}for(const y of [1.2,5.2]){P.frame(x+q*5.9-1,y,2,3.4,.08,LT);P.fillA(x+q*5.9,y+.2,1.4,2.8,SH,'#404040')}}
   for(let i=-1;i<=1;i++){P.frame(x+i*3.55-1.65,12.3,3.3,4.15,.12,LT,'#b0b0b0');P.rect(x+i*3.55-1.5,12.45,3.0,3.85,'#a56b58','#6c6c6c');for(let a=0;a<3;a++)for(let b=0;b<4;b++)P.rect(x+i*3.55-1.47+a,12.48+b*.96,.94,.92,['#a87261','#a06856','#b07d6b'][(a*3+b*2+i+4)%3],'#747474')}
   P.rect(0,10.3,mw,.18,LT,'#c0c0c0');P.rect(0,10.75,mw,.10,LT,'#c0c0c0');P.rect(0,17.95,mw,.12,LT,'#c0c0c0');P.rect(0,18.15,mw,1.15,'#8b5747','#5c5c5c');for(let i=0;i<37;i++){const q=(i+.5)*mw/37;P.lineP(q,18.25,cusp(.5,.9,5),.07,LT,'#c8c8c8');P.star(q,18.62,.13,6,.05,LT);i%4==2&&P.rect(q-.09,18.3,.18,.75,DK,'#101010')}P.rect(0,19.38,mw,.10,LT,'#c0c0c0');P.lineA(x,0,8.1,9.3,.2,LT,'#c0c0c0')},{},.75,2.4);
 const zf=8.1;{const am=up(.7,2.2);front(mw,C,[[0,arch(7.6,9.0)]],3.2,T_m,0,N,0,zf,0,am);PL(box(8,9.2,.4,0,0,0),0,zf-3.2,0,worn({color:DK,roughness:1},.1,1),am);
  PL(box(mw,C-.2,14,0,0,0),0,zf-10.4,0,RS,am);PL(box(47.5,C-1.5,12.6,0,0,0),0,-4.3,0,RS,am);// body behind the front
  const a2=dr(2.2,2.6,7);PL(box(mw,.30,.8,0,0,0),0,zf,C-.42,SL,a2);PL(box(mw,.22,1.2,0,0,0),0,zf,C-.12,SL,a2);PL(box(mw,.8,.6,0,0,0),0,zf-.2,C+.1,RP,a2);
  for(let i=0;i<11;i++)PL(MB.clone(),(i-5)*1.95,zf+.12,C+.55,RP,dr(2.35+.03*Math.abs(i-5),2.75+.03*Math.abs(i-5),6));
  PL(uvm(new THREE.BoxGeometry(13.2,.09,1.75).rotateX(27*D)),0,zf+.78,17.15,AW,dr(2.3,2.7,3));for(let i=0;i<7;i++)PL(box(.1,.1,1.5,(i-3)*2.1,0,0).rotateX(-20*D),0,zf+.7,16.7,RP,dr(2.3,2.7,3));
  for(let i=0;i<14;i++)for(const q of [-1,1])PL(MT.clone(),q*(1.0+i*1.7),-10.5,C-1.5,RP,a2)}
 // ---- arcade of seven arches under seven white marble domes, between two slim shafts
 {const y=23.3,z=zf-1.6,bw=1.93,t=2.7,T_a=wall(bw,3.3,90,P=>{P.red();P.lineP(bw/2,0,cusp(1.75,2.35,7),.07,LT,'#c0c0c0');P.rect(0,2.65,bw,.08,LT,'#c0c0c0')},{},.6,2);PL(box(7*bw+.8,.28,2.6,0,0,0),0,z-.5,y-.3,RP,dr(t,t+.4,8));PL(box(7*bw,2.8,.5,0,0,0),0,z-1,y-3,RP,dr(t,t+.4,8));
  for(let i=0;i<7;i++){const x=(i-3)*bw,am=dr(t+.05*Math.abs(i-3),t+.45+.05*Math.abs(i-3),9);front(bw,3.3,[[0,cusp(1.62,2.25,7)]],.3,T_a,y,N,x,z+.3,0,am);front(bw,3.3,[[0,cusp(1.62,2.25,7)]],.3,T_a,y,N,x,z-1.2,0,am);PL(lathe([[.62,0],[.80,.18],[.92,.55],[.90,.95],[.72,1.35],[.40,1.68],[.14,1.88],[.10,2.0]],28),x,z-.45,y+3.75,WL,dr(t+.45+.06*i,t+.85+.06*i,7));PL(lathe([[.07,1.95],[.15,2.1],[.05,2.25],[0,2.6]],8),x,z-.45,y+3.75,GOLD,dr(t+.45+.06*i,t+.85+.06*i,7))}
  PL(box(7*bw+.7,.14,2.9,0,0,0),0,z-.45,y+2.72,RP,dr(t+.3,t+.7,9));PL(box(7*bw+.3,.45,2.3,0,0,0),0,z-.45,y+3.3,RP,dr(t+.35,t+.75,9));
  for(const v of [.5,.95])PL(box(7*bw,.05,.05,0,0,0),0,z+.2,y+v,ST_,dr(t+.4,t+.8,9));
  for(const q of [-1,1]){const x=q*7.9,z1=zf-.1,am=up(2.0,2.8,C);PL(box(1.9,1.6,1.9,0,0,0),x,z1,C,RP,am);PL(cyl(.74,.80,8.2,8,0,1.6,0),x,z1,C,RP,am);const a3=dr(2.8,3.25,8);PL(lathe([[.74,0],[.92,.15],[.80,.35],[.95,.55],[.82,.75],[.9,1.0],[1.25,1.75],[1.28,2.0],[0,2.0]],8),x,z1,C+9.7,RP,a3);for(let i=0;i<8;i++){const a=(i+.5)*PI/4;PL(cyl(.07,.08,1.0,6,.62*Math.cos(a),0,.62*Math.sin(a)),x,z1,C+11.7,RP,a3)}PL(lathe([[.7,0],[1.12,-.1],[1.12,-.02],[.72,.18],[.68,.35],[.74,.7],[.62,1.05],[.36,1.35],[.08,1.55]],20),x,z1,C+12.75,WL,a3);PL(lathe([[.05,1.5],[.1,1.65],[0,2.1]],8),x,z1,C+12.75,GOLD,a3)}
  PL(cyl(.06,.10,12.2,10,0,0,0),.3,z-2.6,y-.3,ST_,up(3.0,3.5,y));PL(new THREE.SphereGeometry(.13,12,8),.3,z-2.6,y+11.95,GOLD,up(3.0,3.5,y))}
 // ---- fort walls, following the real line; they run outward from the gate
 const T_w=wall(12.4,13.2,46,P=>{P.red();for(let i=0;i<4;i++){const x=(i+.5)*3.1;P.frame(x-1.35,1.0,2.7,9.6,.10,LT,'#a4a4a4');P.fillA(x,1.5,2.0,8.2,'#a06f5d','#606060')}P.rect(0,11.2,12.4,.22,'#93877b','#d0d0d0');P.rect(0,11.7,12.4,.14,LT,'#c0c0c0');for(let i=0;i<6;i++)P.rect(1+i*2.07,12.1,.16,.75,DK,'#101010')},{},.85,2);
 const loc=(x,z)=>{const c=Math.cos(ry),n=Math.sin(ry);return[x*c-z*n,x*n+z*c]};// map metres to the turned plot
 const run=(pts,t0)=>{let d=0;for(let i=0;i<pts.length-1;i++){const a=loc(...pts[i]),b=loc(...pts[i+1]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/12.4)),w=l/n,an=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
   for(let k=0;k<n;k++){const f=(k+.5)/n,x=mix(a[0],b[0],f),z=mix(a[1],b[1],f),t=t0+(d+l*f)/900*1.8,am=up(t,t+.5);for(const g of [0,PI])K.add(quadG(w+.05,13.2,12.4).translate(0,0,1.5).rotateY(an+g).translate(x,0,z),T_w,am);K.add(box(w+.3,.3,3.0,0,12.9,0).rotateY(an).translate(x,0,z),RP,am);const m=Math.round(w/1.95),near=Math.hypot(x,z)<190;for(let j=0;j<m;j++){const q=(j+.5)*w/m-w/2;for(const g of near?[0,PI]:[0]){K.add((near?ML.clone().translate(0,0,1.5):box(1.6,1.9,.5,0,0,1.2)).rotateY(g).translate(q,13.2,0).rotateY(an).translate(x,0,z),RP,am)}}}
   const hx=b[0],hz=b[1],tt=t0+(d+l)/900*1.8;if(i<pts.length-2){K.add(oc(5.2,14.4).translate(hx,0,hz),RS,up(tt,tt+.5));K.add(oc(5.6,.35,12.2).translate(hx,0,hz),SL,up(tt,tt+.5));K.add(oc(2.2,.4,14.4).translate(hx,0,hz),RP,up(tt,tt+.5));chh(hx,14.6,hz,1.7,2.7,3.0,8,WL,RP,GOLD,dr(tt+.3,tt+.8,6))}d+=l}};
 run([[-5,-24],[10,-333],[103,-412],[152,-513],[235,-521],[420,-390],[504,-303],[495,-28],[483,60]],1.0);run([[-7,24],[-28,321],[45,407],[118,413],[162,415],[375,428],[461,387],[483,60]],1.0);
 // ---- barbican: thick outer wall with loopholes, grass slope and a paved walk with steel rails on top
 {const x0=-64,x1=-13.5,z0=-35,z1=41,h=9.2,T_b=wall(12.4,h,60,P=>{P.red();P.rect(0,8.55,12.4,.2,'#93877b','#e0e0e0');P.rect(0,8.95,12.4,.25,'#93877b','#e0e0e0');P.rect(0,6.9,12.4,.12,LT,'#c0c0c0');for(let i=0;i<9;i++){const x=(i+.5)*12.4/9;P.rect(x-.09,7.2,.18,1.15,DK,'#101010');P.rect(x-.6,7.1,.03,1.35,SH,'#404040')}for(let i=0;i<4;i++){const x=(i+.5)*3.1;P.frame(x-1.3,.8,2.6,5.6,.09,LT,'#a0a0a0')}},{},.85,2),
  cs=[[x1,z0],[x0+7,z0],[x0,z0+7],[x0,z1-7],[x0+7,z1],[x1,z1]],inn=[[x1,z0+11],[x0+14,z0+11],[x0+11,z0+14],[x0+11,z1-14],[x0+14,z1-11],[x1,z1-11]],am=up(.0,1.0);
  for(let i=0;i<5;i++){for(const [A,sg] of [[cs,1],[inn,-1]]){const a=A[i],b=A[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/12.4)),an=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(let k=0;k<n;k++){const f=(k+.5)/n;K.add(quadG(l/n+.02,h,12.4).rotateY(an+PI).translate(mix(a[0],b[0],f),0,mix(a[1],b[1],f)),T_b,up(.05*i,1+.05*i))}
    if(sg>0)K.add(box(l+.5,.35,.9,0,h-.05,0).rotateY(an).translate((a[0]+b[0])/2,0,(a[1]+b[1])/2),SL,am)}
   const a=cs[i],b=cs[i+1],c=inn[i],d=inn[i+1],pr=[[0,h+.25],[.08,h+.4],[.25,h+1.25],[.42,h+1.9],[.52,h+1.95],[.56,h+1.45]],nu=Math.max(4,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.6)),rn=RN(31+i),J=[...Array(nu+1)].map(()=>(rn()-.5)*.35);J[0]=J[nu]=0;
   K.add(uvm(grid((u,v)=>{const q=v*5,j=Math.min(4,q|0),e=q-j,w=mix(pr[j][0],pr[j+1][0],e),y=mix(pr[j][1],pr[j+1][1],e)+J[Math.round(u*nu)]*Math.sin(v*PI);return[mix(mix(a[0],b[0],u),mix(c[0],d[0],u),w),y,mix(mix(a[1],b[1],u),mix(c[1],d[1],u),w)]},nu,10)),GR,up(.5,1.3,h));
   K.add(uvm(grid((u,v)=>{const w=mix(.55,1,v);return[mix(mix(a[0],b[0],u),mix(c[0],d[0],u),w),h+1.45,mix(mix(a[1],b[1],u),mix(c[1],d[1],u),w)]},4,1)),RP,up(.5,1.3,h));
   for(const y of [.55,1.05])K.add(bar([.02,.98].map(u=>[mix(mix(a[0],b[0],u),mix(c[0],d[0],u),.58),h+1.45+y,mix(mix(a[1],b[1],u),mix(c[1],d[1],u),.58)]),.05),ST_,dr(1.3,1.7,2));const np=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.2));for(let k=0;k<=np;k++){const u=.02+.96*k/np;K.add(cyl(.03,.03,1.08,6,mix(mix(a[0],b[0],u),mix(c[0],d[0],u),.58),h+1.45,mix(mix(a[1],b[1],u),mix(c[1],d[1],u),.58)),ST_,dr(1.3,1.7,2))}}}
 // ---- the vaulted market street behind the gate
 {const T_c=wall(6.05,9,60,P=>{P.red();for(const y of [.4,4.7]){P.fillP(3.02,y,cusp(3.4,3.3,7),DK,'#282828');P.lineP(3.02,y,cusp(3.6,3.45,7),.1,LT,'#b0b0b0')}P.rect(0,4.2,6.05,.15,LT,'#b8b8b8');P.rect(0,8.4,6.05,.2,LT,'#c0c0c0')}),am=up(1.2,2.2);for(let i=0;i<16;i++)for(const q of [-1,1])K.add(quadG(6.05,9).translate(0,0,13.5).rotateY(q>0?0:PI).translate(11+(i+.5)*6.05,0,-2),T_c,am);K.add(quadG(27,9,6.05).rotateY(PI/2).translate(107.8,0,-2),T_c,am);K.add(box(97,.5,27.4,59.3,8.8,-2),RP,am);for(const q of [-1,1])K.add(box(97,.9,.4,59.3,9.2,-2+q*13.4),RP,am)}
 K.done(Wd);
 // ---- the national flag, 3:2, saffron, white and green with the navy wheel of 24 spokes; it moves in the wind
 const FC=canvas(768,512,(c,w,h)=>{c.fillStyle='#f08a2c';c.fillRect(0,0,w,h/3+1);c.fillStyle='#f2efe8';c.fillRect(0,h/3,w,h/3+1);c.fillStyle='#17803a';c.fillRect(0,2*h/3,w,h/3+1);c.strokeStyle=c.fillStyle='#14206e';c.translate(w/2,h/2);c.lineWidth=7;c.beginPath();c.arc(0,0,70,0,7);c.stroke();c.beginPath();c.arc(0,0,13,0,7);c.fill();for(let i=0;i<24;i++){c.save();c.rotate(i*PI/12);c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(70,0);c.stroke();c.beginPath();c.arc(66*Math.cos(PI/24),66*Math.sin(PI/24),3,0,7);c.fill();c.restore()}});
 const nx=36,ny=14,FG=grid((u,v)=>[u*3.3,v*2.2,0],nx,ny),FM=new THREE.MeshStandardMaterial({map:tex(FC,1),roughness:.75,side:THREE.DoubleSide}),fl=new THREE.Mesh(FG,FM);fl.castShadow=true;fl.frustumCulled=false;const fg=new THREE.Group();fg.rotation.y=N*PI/2;fg.add(fl);K.g.add(fg);
 const upd=(k,b,t)=>{const e=E((k*L-3.5)/1.2);fl.visible=e>0;if(!e)return;const p=FG.attributes.position;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,x=u*3.3,A=.34*Math.pow(u,.8),ph=x*2.3-t*7.2+v*.55;p.setXYZ(j*(nx+1)+i,x*(.93-.05*Math.sin(t*1.7)),v*2.2-.42*u*u-.05*Math.sin(ph*.8)*u,A*Math.sin(ph)+.09*u*Math.sin(x*5.1-t*11+v*2))}p.needsUpdate=true;FG.computeVertexNormals();fl.position.set(.38,mix(24,32.7,e),zf-4.2)};
 return{K,len:L,pre:1.3,upd}});
}
