// shared tools for the stone buildings: painted and carved wall pictures, walls with openings, canopies
import * as THREE from 'three';
import {PI,D,V3,cl,mix,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm,canvas,tex} from './kit.js';
import {M,worn} from './mats.js';
import {pair,courses,streaks} from './carve.js';
import {arch} from './qutub.js';
export const RED=['#a5654e','#ad6e57','#9b5c46','#b3775f','#a26a55'],CR='#dcd2bd',BUF='#b48a60';
// Mughal cusped arch outline, like arch() but scalloped
export const cusp=(w,h,n=9)=>{const P=arch(w,h),ys=Math.max(.05,h-w*.72),A=P.filter(p=>p[1]>=ys-.001),L=[0];for(let i=1;i<A.length;i++)L.push(L[i-1]+Math.hypot(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]));const T=L[L.length-1],at=s=>{let i=0;while(i<A.length-2&&s>L[i+1])i++;const k=(s-L[i])/(L[i+1]-L[i]||1);return[mix(A[i][0],A[i+1][0],k),mix(A[i][1],A[i+1][1],k)]},o=[[-w/2,0]];for(let i=0;i<n;i++){const a=at(T*i/n),b=at(T*(i+1)/n),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);for(let j=0;j<=6;j++){const u=j/6,q=Math.sin(u*PI)*l*.30-l*.16;o.push([a[0]+dx*u-dy/l*q,a[1]+dy*u+dx/l*q])}}o.push([w/2,0]);return o};
export const wallH=(w,h,holes,d)=>{const s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(a=>new THREE.Vector2(...a)));for(const [x,P,y=0] of holes)s.holes.push(new THREE.Path(P.map(a=>new THREE.Vector2(a[0]+x,Math.max(a[1]+y,.001)))));return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d)};
export const wall= (w,h,ppm,f,o={},wear=.7,bump=2)=>{const W=Math.round(w*ppm),H=Math.round(h*ppm);const [c,hh]=pair(W,H,ppm,(g,b)=>{const X=x=>x*ppm,Y=y=>H-y*ppm;const P={g,b,ppm,
   two:(col,hi,q)=>{for(const [c,k] of [[g,col],[b,hi]]){c.save();c.fillStyle=c.strokeStyle=k;q(c);c.restore()}},
   red:(y0=0,y1=h,cols=RED)=>courses(g,b,0,Y(y1),W,X(y1-y0),ppm,r=>cols[r()*cols.length|0],RN(w*100+h|0),[.42,.6],[.8,1.7]),
   rect:(x,y,rw,rh,col,hi='#808080')=>P.two(col,hi,c=>c.fillRect(X(x),Y(y+rh),X(rw),X(rh))),
   line:(pts,lw,col=CR,hi='#a8a8a8',close)=>P.two(col,hi,c=>{c.lineWidth=X(lw);c.lineJoin='miter';c.beginPath();for(const p of pts)c.lineTo(X(p[0]),Y(p[1]));close&&c.closePath();c.stroke()}),
   frame:(x,y,rw,rh,lw,col,hi)=>P.line([[x,y],[x+rw,y],[x+rw,y+rh],[x,y+rh]],lw,col,hi,1),
   fillA:(x,y,aw,ah,col,hi)=>P.two(col,hi,c=>{c.beginPath();for(const p of arch(aw,ah))c.lineTo(X(x+p[0]),Y(y+p[1]));c.closePath();c.fill()}),
   fillP:(x,y,Q,col,hi)=>P.two(col,hi,c=>{c.beginPath();for(const p of Q)c.lineTo(X(x+p[0]),Y(y+p[1]));c.closePath();c.fill()}),
   lineP:(x,y,Q,lw,col,hi)=>P.line(Q.map(p=>[x+p[0],y+p[1]]),lw,col,hi),
   lineA:(x,y,aw,ah,lw,col,hi)=>P.line(arch(aw,ah).map(p=>[x+p[0],y+p[1]]),lw,col,hi),
   star:(x,y,r,n=6,lw=.05,col=CR)=>{for(let k=0;k<2;k++)P.line([...Array(n/2)].map((_,i)=>{const a=i/(n/2)*2*PI+PI/2+k*2*PI/n;return[x+r*Math.cos(a),y+r*Math.sin(a)]}),lw,col,'#a8a8a8',1)},
   jali:(x,y,rw,rh,p=.16,col='#9a5a44',bg='#1c120e')=>{P.rect(x,y,rw,rh,bg,'#202020');P.two(col,'#909090',c=>{c.save();c.beginPath();c.rect(X(x),Y(y+rh),X(rw),X(rh));c.clip();c.lineWidth=X(p*.24);for(let j=0;j<=rh/p/.87+1;j++)for(let i=0;i<=rw/p+1;i++){c.beginPath();const cx=x+(i+(j%2)*.5)*p,cy=y+j*p*.87;for(let k=0;k<6;k++)c.lineTo(X(cx+p*.56*Math.sin(k*PI/3)),Y(cy+p*.56*Math.cos(k*PI/3)));c.closePath();c.stroke()}c.restore()})},
   loz:(x,y,rw,rh)=>{P.rect(x,y,rw,rh,'#a2634c','#707070');const n=Math.max(1,Math.round(rw/(rh*.72))),p=rw/n;P.two(CR,'#a0a0a0',c=>{for(let i=0;i<n;i++){const cx=x+(i+.5)*p;c.beginPath();for(const [a,q] of [[-.43,0],[0,.42],[.43,0],[0,-.42]])c.lineTo(X(cx+a*p),Y(y+rh/2+q*rh));c.fill()}})}};
   f(P);streaks(g,W,H,RN(w*31+h|0),Math.round(w*1.2))},wear);
  const m=worn({map:tex(c,1,w,h),bumpMap:tex(hh,0,w,h),bumpScale:bump,roughness:.82,side:THREE.DoubleSide,...o},.10,.14);m.userData.key+='b'+bump;return m};
export const oct=(r,c)=>[[-r+c,-r],[r-c,-r],[r,-r+c],[r,r-c],[r-c,r],[-r+c,r],[-r,r-c],[-r,-r+c]];
export const parts=(K,RS)=>{
 const place=(g,n,x,z,a=0)=>g.rotateY(a).translate(x,0,z).rotateY(n*PI/2);
 const front=(w,h,ho,d,mat,y,n,x,z,a,am,side=RS)=>{const g=wallH(w,h,ho,d),p=g.attributes.position,N=g.attributes.normal;const F={p:[],u:[]},S={p:[]};for(let i=0;i<p.count;i+=3){const f=Math.abs(N.getZ(i))>.9;for(let k=0;k<3;k++){const j=i+k;(f?F:S).p.push(p.getX(j),p.getY(j),p.getZ(j));f&&F.u.push(p.getX(j)+w/2,p.getY(j))}}
  const mg=(P,U)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));U&&q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.computeVertexNormals();return U?q:uvm(q)};K.add(place(mg(F.p,F.u),n,x,z,a).translate(0,y,0),mat,am);K.add(place(mg(S.p),n,x,z,a).translate(0,y,0),side,am)};
 const quad=(w,h,mat,y,n,x,z,a,am)=>K.add(place(grid((u,v)=>[(u-.5)*w,v*h,0],1,1,(u,v)=>[u*w,v*h]),n,x,z,a).translate(0,y,0),mat,am);

 const pc=(g,x,y,z,m,am)=>K.add(g.translate(x,y,z),m,am);
 // domed canopy on n posts; r post circle, re eave, h height to the dome
 const chh=(x,y,z,r,re,h,n,mt,red,fin,am,o={})=>{const rot=n==4?PI/4:PI/n,P=(g,m)=>pc(g,x,y,z,m,am),q=Math.sqrt(r);P(cyl(r*1.25,r*1.3,.45,n).rotateY(rot),o.base||red);for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;P(cyl(.11*q,.14*q,h*.78,6,r*1.02*Math.cos(a),.45,r*1.02*Math.sin(a)),o.post||red);P(box(.5*q,.16,.5*q,r*1.02*Math.cos(a),h*.78,r*1.02*Math.sin(a),-a),o.post||red)}
  P(lathe([[r*1.08,h*.84],[re,h*.80],[re,h*.835],[r*1.05,h*1.0],[r*1.05,h*1.14],[r*1.1,h*1.16]],n).rotateY(rot),o.eave||red);P(dome(r*1.02,r*(o.dh||1.12),32,0,h*1.14,0,.10,.12),mt);const f=o.f||r**.4;P(lathe([[.05,0],[.16,.1],[.05,.25],[.12,.4],[.04,.55],[0,.95]].map(([a,b])=>[a*f,b*f+h*1.14+r*(o.dh||1.12)*1.1]),8),fin)};
 return{place,front,quad,pc,chh}};
