// Lotus Temple (Bahai House of Worship), Kalkaji. 27 marble petals: 9 entrance leaves, 9 outer, 9 inner; nine pools. Heights above the hall floor, which stands 6 m above the lawns.
import * as THREE from 'three';
import {PI,D,V3,cl,E,mix,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm,canvas,tex} from './kit.js';
import {M,worn} from './mats.js';
import {pair,courses,streaks} from './carve.js';
// smooth curve through [t, a, b ..] rows
const curve=R=>{const n=R.length,m=R.map((p,i)=>p.map((_,c)=>{if(!c)return 0;if(!i)return(R[1][c]-p[c])/(R[1][0]-p[0]);if(i==n-1)return(p[c]-R[i-1][c])/(p[0]-R[i-1][0]);return .5*((p[c]-R[i-1][c])/(p[0]-R[i-1][0])+(R[i+1][c]-p[c])/(R[i+1][0]-p[0]))}));return t=>{let i=0;while(i<n-2&&t>R[i+1][0])i++;const A=R[i],B=R[i+1],h=B[0]-A[0],k=cl((t-A[0])/h),q=k*k,c=q*k;return A.map((a,j)=>j?(2*c-3*q+1)*a+(c-2*q+k)*h*m[i][j]+(3*q-2*c)*B[j]+(c-q)*h*m[i+1][j]:t)}};
export default async function({mk,Wd,WJ,U,ST,C}){
mk('lotus',s=>{const K=new Kit(s.x,s.z),L=8,B=x=>x/L,Y0=6;
 const mkM=(w,h,ppm,f,b,o={},wear=.35)=>{const [c,H]=pair(Math.round(w*ppm),Math.round(h*ppm),ppm,f,wear);const m=worn({map:tex(c,1,w,h),bumpMap:tex(H,0,w,h),bumpScale:b,roughness:.5,side:THREE.DoubleSide,...o},.07,.12);m.userData.key+='b'+b;return m};
 // white Greek marble in panels with dark open joints
 const panels=(cols,jt,seed)=>(g,b,w,h,p)=>{const r=RN(seed),n=4;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*w/n,y=j*h/n,W=w/n,Hh=h/n;g.fillStyle=cols[r()*cols.length|0];g.fillRect(x,y,W,Hh);const v=126+r()*9|0;b.fillStyle=`rgb(${v},${v},${v})`;b.fillRect(x,y,W,Hh);g.strokeStyle='rgba(120,120,125,.10)';for(let k=0;k<4;k++){g.lineWidth=.6+r()*2;g.beginPath();let X=x+r()*W,Y=y+r()*Hh;g.moveTo(X,Y);for(let q=0;q<5;q++){X+=(r()-.3)*W*.2;Y+=(r()-.5)*Hh*.25;g.lineTo(cl(X,x,x+W),cl(Y,y,y+Hh))}g.stroke()}}
  g.fillStyle=jt;b.fillStyle='#3c3c3c';for(let i=0;i<n;i++)for(const c of [g,b]){c.fillRect(i*w/n-1.2,0,2.6,h);c.fillRect(0,i*h/n-1.2,w,2.6)}};
 const MB=mkM(5.2,5.2,150,panels(['#e4dfd3','#e0dacd','#e8e4d9','#dcd6c8'],'#6f6a60',5),2),SOF=mkM(5.2,5.2,100,panels(['#a59a88','#9d9280','#aca18f'],'#5c5447',6),1.5,{roughness:.8}),RIM=worn({color:'#e9e5da',roughness:.5},.08,.3);
 const RSS=mkM(4,4,110,(g,b,w,h)=>{courses(g,b,0,0,w,h,110,r=>['#a4634b','#aa6a52','#9a5a44','#b0745c'][r()*4|0],RN(7),[.6,.62],[.9,1.0]);streaks(g,w,h,RN(8),14)},2,{roughness:.85},.8),WHT=mkM(4,4,100,(g,b,w,h)=>courses(g,b,0,0,w,h,100,r=>['#d8d2c4','#d2ccbd','#ddd8cb'][r()*3|0],RN(9),[.8,.82],[1.2,1.3]),1.5,{roughness:.6},.5);
 // a shell: outer face, inner face and the pale rim between them. F(u,v) -> [radial, height, lateral], turned to azimuth a
 const place=(a,[r,h,l])=>{const c=Math.cos(a*D),q=Math.sin(a*D);return[r*c-l*q,Y0+h,-(r*q+l*c)]};
 const shell=(a,F,nu,nv,th,am,uv,rims=[1,1,1])=>{const e=1e-3,nr=(u,v)=>{const p=V3(...F(cl(u,e,1-e),v)),A=V3(...F(cl(u,e,1-e)+e*.9,v)).sub(p),b=V3(...F(cl(u,e,1-e),cl(v,e,1-2*e)+e)).sub(V3(...F(cl(u,e,1-e),cl(v,e,1-2*e))));const n=A.cross(b).normalize();if(n.x*1+n.y*.4<0)n.negate();return n};
  const inn=(u,v)=>{const p=F(u,v),n=nr(u,v),t=th;return[p[0]-n.x*t,p[1]-n.y*t,p[2]-n.z*t]};
  // two halves, so that the fold along the middle stays crisp
  for(const [x0,x1] of [[0,.5],[.5,1]]){K.add(grid((u,v)=>place(a,F(mix(x0,x1,u),v)),nu,nv,(u,v)=>uv(mix(x0,x1,u),v)),MB,am);K.add(grid((u,v)=>place(a,inn(mix(x0,x1,u),v)),nu,nv,(u,v)=>uv(mix(x0,x1,u),v)),SOF,am)}
  const strip=(P,Q,n)=>K.add(grid((u,v)=>place(a,[0,1,2].map(i=>mix(P(u)[i],Q(u)[i],v))),n,1,(u,v)=>[u*20,v*th]),RIM,am);
  if(rims[0])strip(q=>F(0,q),q=>inn(0,q),nv);if(rims[1])strip(q=>F(1,q),q=>inn(1,q),nv);if(rims[2])strip(q=>F(q,rims[2]==2?0:1),q=>inn(q,rims[2]==2?0:1),nu*2)};
 // outer petals: [height, ridge radius, edge radius, edge offset]
 const OP=curve([[0,28.5,28.2,1.5],[3,29.5,27.0,4.9],[7,29.8,25.0,7.6],[10.5,28.8,23.4,8.45],[15,25.5,21.4,7.2],[19,21.8,19.4,4.4],[21.4,19.0,18.2,1.7],[22.5,17.5,17.5,.02]]),IP=curve([[5,22.6,20.6,7.4],[10,21.6,19.6,7.1],[14,20,18.0,6.5],[20,16.8,15.0,5.4],[24,14,12.7,4.25],[28,10.7,10.1,2.75],[31,7.8,7.6,1.35],[33.6,4.5,4.5,.02]]);
 const pet=(cv,h0,h1)=>(u,v)=>{const h=mix(h0,h1,v),[,rr,re,w]=cv(h),x=Math.abs(u*2-1),s=u<.5?-1:1;return[mix(rr,re,Math.pow(x,1.35)),h,s*w*Math.sin(x*PI/2*.86)/Math.sin(PI/2*.86)]};
 const auv=(cv,h0,h1)=>(u,v)=>[(u*2-1)*9.1,v*(h1-h0)*1.12];
 for(let k=0;k<9;k++){const a=3+40*k,c=Math.cos(a*D),q=Math.sin(a*D),g=(r,z=.72,tl,t,d)=>({t:B(t+.07*(k*2%9)),d:B(d),s:.16,p:[r*c,Y0-2,-r*q],from:[-r*c*z,0,r*q*z],tilt:tl});
  shell(a,pet(IP,5,33.6),12,34,.55,g(21,.8,.30,.5,4.9),auv(IP,5,33.6),[1,1,0]);shell(a,pet(OP,0,22.5),12,28,.6,g(28.4,.74,.55,.9,5.1),auv(OP,0,22.5),[1,1,0]);
  // entrance leaf: a pointed hood between two outer petals. v=0 is the open rim, v=1 meets the petals behind
  const f=23+40*k,fc=Math.cos(f*D),fq=Math.sin(f*D),Fh=(u,v)=>{const x=u*2-1,ax=Math.abs(x),sx=Math.sign(x)||1;const R=[mix(35,30.2,Math.pow(ax,1.5)),8.1*Math.pow(Math.max(0,1-Math.pow(ax,1.75)),.80),sx*8.6*Math.pow(ax,.92)];const Bk=[mix(22.9,27.6,Math.pow(ax,1.6)),10.8*Math.pow(Math.max(0,1-Math.pow(ax,2.1)),.9),sx*8.3*Math.pow(ax,.95)];const bl=Math.sin(v*PI)*.9*(1-ax*ax);return[mix(R[0],Bk[0],v),mix(R[1],Bk[1],v)+bl,mix(R[2],Bk[2],v)]};
  shell(f,Fh,14,10,.5,{t:B(1.5+.07*(k*4%9)),d:B(4.8),s:.16,p:[31*fc,Y0-2,-31*fq],from:[-31*fc*.7,0,31*fq*.7],tilt:.5},(u,v)=>[(u*2-1)*9,v*12],[0,0,2]);
 }
 const land=(a,b)=>({t:B(a),d:B(b-a)}),up=(a,b)=>({...land(a,b),s:0,yo:1,p:[0,0,0]});
 // hall wall of dark glass, hub and small lantern where the inner petals meet
 K.add(cyl(23.5,23.5,8.5,72,0,Y0,0),M.glassD,up(5.6,6.4));for(let i=0;i<54;i++){const a=i/54*2*PI;K.add(box(.25,8.4,.35,23.6*Math.cos(a),Y0,23.6*Math.sin(a)),M.dark,up(5.6,6.4))}
 K.add(lathe([[7.4,Y0+27.2],[5.6,Y0+29.4],[3.0,Y0+30.6],[0,Y0+31]],36),M.glassD,{...land(5.8,6.6),from:[0,-6,0],s:0,p:[0,Y0+27,0]});
 // terrace, stairs, nine pools, sandstone walk, lawns
 const ped={t:0,d:B(1.6),from:[0,-9,0]};
 K.add(lathe([[0,Y0-.02],[35.6,Y0-.02],[35.8,Y0-.25],[35.8,Y0-1.2],[36.6,2.2]],108),WHT,ped);
 K.add(lathe([[36,2.2],[59.6,2.2],[59.8,3.55],[66.5,3.55],[66.6,3.3]],108),RSS,ped);
 const LW=worn({color:'#55692f',roughness:.95},.35,.35);K.add(grid((u,v)=>{const a=u*2*PI,r=mix(66.4,87,v);return[r*Math.cos(a),mix(3.45,.05,E(v)),r*Math.sin(a)]},108,8,(u,v)=>[u*400,v*22]),LW,ped);
 const WT=new THREE.MeshPhysicalMaterial({color:'#1f8f97',roughness:.06,metalness:.05,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2.2,side:THREE.DoubleSide});WT.userData.key='lw';
 for(let k=0;k<9;k++){const a=3+40*k;const edge=(s,o)=>{const r=mix(37.2-o,58-o*-1,s),w=(14.6*D*r)*Math.pow(Math.sin(PI*cl(s*.93+.05)),.42)+o;return[r,w]};const am={t:B(.3+.05*k),d:B(1.6),s:0,p:[48*Math.cos(a*D),2.6,-48*Math.sin(a*D)]};
  const pt=(r,l,y)=>{const c=Math.cos(a*D),q=Math.sin(a*D);return[r*c-l*q,y,-(r*q+l*c)]};
  K.add(grid((u,v)=>{const [r,w]=edge(v,0);return pt(r,(u*2-1)*w,2.78)},16,30),WT,am);
  for(const s of [-1,1])for(const [o0,y0,o1,y1] of [[0,2.3,0,3.75],[0,3.75,1.0,3.75],[1.0,3.75,1.15,2.2]])K.add(grid((u,v)=>{const [r,w]=edge(u,mix(o0,o1,v));return pt(r,s*w,mix(y0,y1,v))},40,1,(u,v)=>[u*30,v]),WHT,am);
  // the ends of the kerb
  for(const e of [0,1]){for(const [o0,y0,o1,y1] of [[0,2.3,0,3.75],[0,3.75,1.0,3.75],[1.0,3.75,1.15,2.2]])K.add(grid((u,v)=>{const o=mix(o0,o1,v),[r,w]=edge(e,o);return pt(r,(u*2-1)*w,mix(y0,y1,v))},6,1,(u,v)=>[u*12,v]),WHT,am)}
  // white bridge and steps from the walk to each entrance
  const f=23+40*k,bm={t:B(1.2+.05*k),d:B(1.8),from:[0,-6,0]},R=-f*D,brg=(g,m)=>K.add(uvm(g).applyMatrix4(new THREE.Matrix4().makeRotationY(f*D)),m,bm);
  for(let i=0;i<14;i++)brg(new THREE.BoxGeometry(1.0,.18*(14-i)+3.45-.18*0,8.2).translate(36.2+i*.5,(.18*(14-i)+3.45)/2,0),WHT);brg(new THREE.BoxGeometry(23,.5,7.4).translate(53,3.35,0),RSS);for(const s of [-1,1])brg(new THREE.BoxGeometry(24,1.0,.45).translate(52.5,3.8,s*4.0),WHT);
  K.add(grid((u,v)=>{const r=mix(66,88,u),l=(v-.5)*6,c=Math.cos(f*D),q=Math.sin(f*D);return[r*c-l*q,mix(3.45,.05,E((r-66.4)/20.6))+.10,-(r*q+l*c)]},16,2,(u,v)=>[u*22,v*6]),RSS,bm)}
 // the long approach from the main gate, with low hedges
 {const f=23*D,put=(g,m,am)=>K.add(uvm(g).applyMatrix4(new THREE.Matrix4().makeRotationY(f)),m,am);put(new THREE.BoxGeometry(150,.16,11).translate(162,.1,0),RSS,{...land(1.6,3),from:[0,-3,0]});const HG=worn({color:'#3f5426',roughness:.95},.4,2.2);for(const s of [-1,1])put(new THREE.BoxGeometry(148,1.1,1.4).translate(163,.55,s*8.2),HG,{...land(1.8,3.2),from:[0,-3,0]})}
 K.done(Wd);return{K,len:L,pre:0}})}
