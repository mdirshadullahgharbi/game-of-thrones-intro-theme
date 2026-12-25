// Jama Masjid. Outline from the open map (121 m square, turned 3.7 degrees); minarets 40 m, hall and domes measured on a straight front photo. The hall stands on the west side and faces east.
import * as THREE from 'three';
import {PI,D,V3,cl,mix,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm,canvas,tex} from './kit.js';
import {M,worn} from './mats.js';
import {pair,courses,streaks} from './carve.js';
import {arch} from './qutub.js';
import {CR,BUF,cusp,wall as wall0,parts,oct} from './parts.js';
const RED=['#8f5245','#975a4c','#87493d','#9d6354','#8b4f42'];
const wall=(w,h,ppm,f,...o)=>wall0(w,h,ppm,P=>{const r0=P.red;P.red=(a=0,b=h,c=RED)=>r0(a,b,c);f(P)},...o);
export default async function({mk,Wd}){
mk('jama',s=>{const K=new Kit(s.x,s.z,3.7*D),L=8,B=x=>x/L,C=9;
 const RS=wall(6,6,80,P=>P.red()),RP=worn({color:'#8a5144',roughness:.85},.2,.5),WL=worn({color:'#ddd5c4',roughness:.55},.1,.6),PAV=wall(9,9,56,P=>courses(P.g,P.b,0,0,504,504,56,r=>['#96645a','#8d5b50','#a07066','#875449','#a67c70'][r()*5|0],RN(9),[1.4,1.6],[1.6,3])),GOLD=worn({color:'#d9a441',roughness:.25,metalness:1},.1,1),WT=new THREE.MeshStandardMaterial({color:'#2f5058',roughness:.06,metalness:.25,side:THREE.DoubleSide});
 const T=parts(K,RS),{place,front,quad,pc,chh}=T,up=(a,b,o={})=>({t:B(a),d:B(b-a),s:0,yo:1,p:[0,C,0],...o}),dr=(a,b,h)=>({t:B(a),d:B(b-a),from:[0,h,0]});
 const DK='#1c110d',CS=worn({color:'#b89a88',roughness:.8},.2,.8);
 // rows of rounded battlements along a line, pitch about a metre
 const MS=(()=>{const s=new THREE.Shape([[-.40,0],[.40,0],[.44,.62],[.24,.92],[0,1.08],[-.24,.92],[-.44,.62]].map(a=>new THREE.Vector2(...a)));return new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}).translate(0,0,-.3)})();
 const merl=(w,y,n,x,z,a,am,sc=1,mt=RP)=>{const k=Math.max(1,Math.round(w/(.95*sc)));for(let i=0;i<k;i++)K.add(place(MS.clone().scale(w/k/.95,sc,1).translate((i+.5)*w/k-w/2,0,0),n,x,z,a).translate(0,y,0),mt,am)};
 // ---- high platform with blind arches, paved court, washing tank
 const T_pod=wall(6,9,70,P=>{P.red();P.rect(0,8.4,6,.6,'#8f5245','#a8a8a8');for(const x of [1.5,4.5]){P.frame(x-1.3,1.2,2.6,6.4,.07,'#c08a74','#a0a0a0');P.fillA(x,1.6,2.0,5.2,'#743b30','#505050');P.lineA(x,1.6,2.1,5.3,.08,'#c08a74','#a0a0a0')}});
 const H0=60.5;for(let n=0;n<4;n++)for(let i=0;i<20;i++)quad(6.05,9,T_pod,0,n,(i-9.5)*6.05,H0,0,{t:B(-.1+.03*Math.abs(i-9.5)),d:B(.9),s:0,yo:1,p:[0,0,0]});
 K.add(poly(oct(H0+.25,.4),.35,C-.35),RP,dr(.5,1.0,-2));K.add(poly(oct(H0-.1,.4),.12,C-.02),PAV,dr(.5,1.0,-2));
 K.add(box(18,.45,18,12,C,0),WL,up(1,1.4));K.add(box(15,.5,15,12,C,0),WT,up(1,1.4));
 // ---- open arcades on three sides
 const aw=3.95,ah=5.5,CU=cusp(3.15,4.35,7),T_ar=wall(aw,ah,80,P=>{P.red();P.lineP(aw/2,0,cusp(3.35,4.5,7),.08,'#c08a74','#b0b0b0');P.rect(0,4.95,aw,.08,CR,'#a0a0a0');P.rect(0,5.4,aw,.1,CR,'#a0a0a0');for(const x of [0,aw])P.star(x,4.6,.16,8,.04,'#c89a84')}),PO=[[0,CU]];
 for(const n of [0,1,2])for(const sg of [-1,1])for(let i=0;i<12;i++){const x=sg*(12.6+(i+.5)*aw);if(Math.abs(x)>59.5)continue;if(n!=1&&(n==0?x:-x)<-30)continue;const t=1.2+.05*i,am=up(t,t+.6);front(aw,ah,PO,.55,T_ar,C,n,x,H0-.6,0,am);front(aw,ah,PO,.55,T_ar,C,n,x,H0-6,0,am);K.add(place(box(aw+.02,.35,7.4,0,ah,H0-3.6),n,x,0).translate(0,C,0),RP,am);K.add(place(box(aw+.02,.18,1.5,0,ah-.55,H0-7.1),n,x,0).translate(0,C,0),RP,am);merl(aw,C+ah+.35,n,x,H0-.2,0,am,.85)}
 for(const z of [-1,1])chh(H0-3.3,C+ah+.3,z*(H0-3.3),2.0,3.1,3.6,8,WL,RP,GOLD,dr(2.0,2.6,8));for(const z of [-1,1])chh(-24,C+ah+.3,z*(H0-3.3),2.0,3.1,3.6,8,WL,RP,GOLD,dr(2.0,2.6,8));
 // ---- three gates with their stairs
 const gate=(n,w,h,dep,t0,big)=>{const c=big?4:3,fw=w-2*c,am=up(t0,t0+1.2),ap=h*.76,aw_=w*.36,T_g=wall(fw,h,54,P=>{P.red();const x=fw/2;P.frame(x-aw_/2-1.1,0,aw_+2.2,ap+1.5,.12,'#c08a74','#b0b0b0');P.lineA(x,0,aw_+.35,ap+.2,.16,CR,'#b0b0b0');for(const sg of [-1,1])for(let k=0;k<(big?3:2);k++){const y=.9+k*h*(big?.29:.40),q=x+sg*(aw_/2+(fw/2-aw_/2)/2+.35);P.frame(q-1.25,y-.3,2.5,h*.235,.07,'#c08a74','#b0b0b0');P.fillP(q,y,cusp(1.8,h*.185,7),DK,'#202020');P.lineP(q,y,cusp(1.95,h*.192,7),.08,'#c08a74','#b0b0b0')}P.rect(0,h-.5,fw,.12,CR,'#b0b0b0');P.rect(0,h*.9,fw,.1,'#c08a74','#b0b0b0')}),
   T_gc=wall(c*1.414,h,54,P=>{P.red();const x=c*.707;for(let k=0;k<3;k++){const y=.9+k*h*.29;P.fillP(x,y,cusp(1.7,h*.18,7),DK,'#202020');P.lineP(x,y,cusp(1.85,h*.187,7),.08,'#c08a74','#b0b0b0')}P.rect(0,h-.5,c*1.5,.12,CR,'#b0b0b0');P.rect(0,h*.9,c*1.5,.1,'#c08a74','#b0b0b0');P.rect(0,0,.18,h,'#c08a74','#b0b0b0')}),
   T_gb=wall(aw_,ap,54,P=>{P.red(0,ap,['#8f553f','#9a5f49']);P.fillP(aw_/2,0,arch(aw_*.46,ap*.44),DK,'#181818');P.lineA(aw_/2,0,aw_*.5,ap*.46,.14,CR,'#b0b0b0');P.rect(aw_/2-1.5,ap*.55,3,.25,CR,'#d0d0d0');P.fillP(aw_/2,ap*.57,cusp(2.4,2.6,5),DK,'#202020');P.lineP(aw_/2,ap*.57,cusp(2.6,2.75,5),.14,CR,'#c0c0c0')});
  for(const [m,z] of [[n,H0+2],[(n+2)%4,-(H0+2-dep)]]){const f=z>0?1:-1;front(fw,h,[[0,arch(aw_,ap)]],1.8,T_g,C,m,0,z,0,am);quad(aw_,ap,T_gb,C,m,0,z-1.78,0,am);for(const q of [-1,1])quad(c*1.414,h,T_gc,C,m,q*(w/2-c/2),z-c/2,q*PI/4,am)}
  const zc=H0+2-dep/2;K.add(place(poly([[-w/2+c,-dep/2+.05],[w/2-c,-dep/2+.05],[w/2-.05,-dep/2+c],[w/2-.05,dep/2-c],[w/2-c,dep/2-.05],[-w/2+c,dep/2-.05],[-w/2+.05,dep/2-c],[-w/2+.05,-dep/2+c]],h-.6,0),n,0,zc).translate(0,C,0),RS,up(t0+.1,t0+1.2));K.add(place(box(w+1.6,C,dep+1.4,0,0,0),n,0,zc-.3),RS,up(t0-.3,t0+.4,{p:[0,0,0]}));
  const ts=t0+1.2,a2=dr(ts,ts+.5,5);for(const [m,z] of [[n,H0+2],[(n+2)%4,-(H0+2-dep)]])merl(fw,C+h,m,0,z,0,a2,1.2);for(const q of [-1,1])K.add(place(box(.4,1.1,dep-2*c,q*(w/2-.25),0,0),n,0,zc).translate(0,C+h,0),RP,a2);
  // little white domes over the parapet, slim shafts at the corners
  const nd=big?11:7,P2=(g,x,z,y,m,a)=>K.add(place(g,n,x,zc+z).translate(0,C+h+y,0),m,a);P2(box(fw-.4,.3,1.6,0,2.5,0),0,dep/2-1,0,RP,a2);for(let i=0;i<=nd;i++)P2(cyl(.12,.14,2.5,6),(i/nd-.5)*(fw-.8),dep/2-1,0,RP,a2);for(let i=0;i<nd;i++)P2(lathe([[.42,0],[.56,.25],[.5,.6],[.25,.95],[.06,1.2],[.05,1.6],[0,1.7]],12),((i+.5)/nd-.5)*(fw-1),dep/2-1,2.8,WL,dr(ts+.2+.04*i,ts+.7+.04*i,4));
  for(const qx of [-1,1])for(const qz of [-1,1]){const x=qx*(fw/2),z=qz*(dep/2-.2);P2(cyl(.42,.5,h+5.2,8,0,-h,0),x,z,0,RP,am);const pt=new THREE.Vector3(x,0,zc+z).applyAxisAngle(new THREE.Vector3(0,1,0),n*PI/2);chh(pt.x,C+h+5,pt.z,.62,1.0,1.8,6,WL,WL,GOLD,dr(ts+.2,ts+.8,6))}
  // broad stairs down to the street
  const N=18,run=big?17:14,sw=w+(big?10:4);for(let i=0;i<N;i++)K.add(place(box(sw+i*.35,C*(1-(i+1)/(N+1)),run/N+.02,0,0,H0+2.6+(i+.5)*run/N),n,0,0),RP,{t:B(t0-.4+.02*(N-i)),d:B(.7),s:0,yo:1,p:[0,0,0]});for(let i=0;i<N;i++)K.add(place(box(sw+i*.35+.04,.12,.16,0,C*(1-(i+1)/(N+1))-.10,H0+2.6+(i+1)*run/N),n,0,0),CS,{t:B(t0-.4+.02*(N-i)),d:B(.7),s:0,yo:1,p:[0,0,0]})};
 gate(1,25,18,20,1.5,1);gate(0,20,15,15,1.3,0);gate(2,20,15,15,1.3,0);
 // ---- prayer hall: eleven bays, the tall middle one framed in white marble
 const F=-27.5,Q=C+1.1,t1=1.9;K.add(box(27.5,1.12,64,F-13.7,C,0),WL,up(t1-.3,t1+.1));for(let i=0;i<4;i++)K.add(place(box(16,1.1-i*.27,.45,0,0,F+.2+i*.45),1,0,0).translate(0,C,0),RP,up(t1-.3,t1+.1));
 const bw=4.24,T_b=wall(bw,9.6,100,P=>{const x=bw/2;P.red();P.rect(0,5.45,bw,.15,CR,'#a8a8a8');P.rect(0,0,bw,5.45,'#d8d0bf');for(const q of [.55,bw-.55]){P.star(q,4.85,.26,8,.05,'#3a2a26');P.star(q,4.85,.13,8,.04,'#8a3f2c')}P.lineP(x,0,cusp(3.15,4.85,9),.13,'#96503c','#b0b0b0');P.rect(0,0,.10,9.6,CR,'#a8a8a8');P.rect(bw-.10,0,.10,9.6,CR,'#a8a8a8');P.rect(0,7.9,bw,.12,CR,'#a8a8a8');P.rect(.42,5.95,bw-.84,1.6,'#d8d0bf','#707070');P.frame(.42,5.95,bw-.84,1.6,.09,'#7c3f2d','#a0a0a0');P.frame(.62,6.15,bw-1.24,1.2,.04,'#54463e','#606060');
   // the panels carry inscriptions in black marble: shown as an unreadable texture, never imitated
   {const r=RN(5);P.g.strokeStyle='rgba(60,52,48,.55)';P.g.lineWidth=1.3;for(let k=0;k<150;k++){const X=(.72+r()*(bw-1.44))*100,Y=(9.6-6.25-r()*1.0)*100;P.g.beginPath();P.g.arc(X,Y,2+r()*5,r()*6,r()*6+2);P.g.stroke()}}P.rect(0,9.05,bw,.10,CR,'#a8a8a8')}),
  T_in=wall(bw,5,64,P=>{P.red(0,5,['#8a503c','#955a45']);P.frame(.6,.4,bw-1.2,3.9,.1,CR);P.fillP(bw/2,.5,cusp(2.3,3.3,7),'#5e3426','#404040')});
 for(let i=0;i<5;i++)for(const sg of [-1,1]){const x=sg*(9.35+(i+.5)*bw),am=up(t1+.08*i,t1+1.1+.08*i);front(bw,9.6,[[0,cusp(3.0,4.7,9)]],1.0,T_b,Q,1,x,F,0,am,WL);quad(bw,5,T_in,Q,1,x,F-7,0,am);merl(bw,Q+9.6,1,x,F,0,dr(t1+1.1,t1+1.6,4),1.0);K.add(place(box(1.2,.3,.5,0,.95+5.0,.1),1,x+sg*bw/2,F).translate(0,C,0),WL,am)}
 {const am=up(t1,t1+1.2);for(const sg of [-1,1]){K.add(box(27,9.5,.8,F-13.5,Q,sg*30.6),RS,am);for(let j=0;j<6;j++)quad(4.5,9.5,T_b,Q,sg>0?0:2,sg*(F-13.5-11.25+j*4.5),31.05,0,am);merl(27,Q+9.6,sg>0?0:2,sg*(F-13.5),31,0,dr(t1+1.1,t1+1.6,4))}K.add(box(.8,9.5,62,F-26.6,Q,0),RS,am);K.add(box(19,9.4,61,F-17,Q,0),RP,am);K.add(box(20,.5,61,F-16.6,Q+9.1,0),PAV,am);for(const q of [-1,1])K.add(box(26.4,.52,22,F-13.4,Q+9.1,q*19.6),PAV,am)}
 // the great arch
 {const w=16.2,h=18.6,am=up(t1+.3,t1+1.5),T_p=wall(w,h,72,P=>{P.rect(0,0,w,h,'#d8d0bf');courses(P.g,P.b,0,0,w*72,h*72,72,r=>['#d8d0bf','#d2c9b6','#ded7c8','#cbc1ad'][r()*4|0],RN(4),[.7,.9],[1.1,1.9]);const x=w/2;P.frame(.5,-.5,w-1,h+.1,.26,'#8a4836','#a0a0a0');P.frame(1.9,-.5,w-3.8,16.9,.30,'#8a4836','#a0a0a0');P.frame(2.25,-.5,w-4.5,16.55,.06,'#3a2a26','#606060');P.lineP(x,0,cusp(11.5,14.6,13),.30,'#8a4836','#a8a8a8');for(const q of [-1,1])for(const [r,n] of [[.75,8],[.5,8],[.25,8]])P.star(x+q*4.6,14.3,r,n,.05,'#4a3a34')}),
  T_pi=wall(5.5,10.2,72,P=>{P.red(0,10.2,['#8f553f','#9a5f49']);for(let a=0;a<2;a++)for(let b=0;b<9;b++)P.frame(.3+a*2.5,.3+b*1.08,2.3,.92,.06,CR)}),T_pb=wall(8.4,10.2,72,P=>{P.rect(0,0,8.4,10.2,'#d5ccb9');P.frame(.3,-.3,7.8,9.9,.14,'#8a4836');P.fillA(4.2,0,5.0,7.6,'#120b09','#181818');P.lineA(4.2,0,5.4,7.9,.2,'#8a4836','#a8a8a8');for(const x of [.95,7.45])for(let b=0;b<7;b++)P.frame(x-.45,.4+b*1.25,.9,1.0,.05,'#8a4836')});
  front(w,h,[[0,cusp(11.1,14.4,13)]],1.4,T_p,Q-1.1,1,0,F+1.6,0,am,WL);const zz=F+.25;quad(8.4,10.2,T_pb,Q,1,0,zz-4,0,am);for(const q of [-1,1])quad(4.25,10.2,T_pi,Q,1,q*4.9,zz-2,-q*71*D,am);
  // ribbed half dome behind the scalloped edge
  const RB=wall(1,1,64,P=>{P.rect(0,0,1,1,'#96543f');P.rect(.44,0,.12,1,'#c9a18e','#d0d0d0')});K.add(place(grid((u,v)=>{const a=(u-.5)*PI,q=v*PI/2;return[5.9*Math.sin(a)*Math.cos(q),8.6+6.2*Math.sin(q),-4.4*Math.cos(a)*Math.cos(q)]},44,12,(u,v)=>[u*22,v*6]),1,0,zz).translate(0,Q-1.1,0),RB,am);
  K.add(place(box(w,h-.2,1.2,0,0,-6.2),1,0,F+1.6).translate(0,C,0),RP,am);for(const q of [-1,1])K.add(place(box(1.1,h,7.2,q*(w/2-.56),0,-4.4),1,0,F+1.6).translate(0,C,0),RS,am);K.add(place(box(w,.5,7,0,h-.5,-4.3),1,0,F+1.6).translate(0,C,0),RP,am);merl(w,C+h,1,0,F+1.6,0,dr(t1+1.5,t1+1.9,4),1.15);
  for(const q of [-1,1]){const z=q*(w/2+.45),x=F+1.3;K.add(cyl(.62,.72,h+2.3,8,x,C,-z),RP,am);for(const y of [2,9.5,h-.4])K.add(cyl(.85,.85,.35,8,x,C+y,-z),WL,am);K.add(lathe([[.62,0],[.7,.3],[1.05,1.3],[1.25,1.7],[1.15,1.9],[0,1.9]],8,x,C+h+2.2,-z),WL,dr(t1+1.5,t1+2,5));chh(x,C+h+4,-z,.78,1.25,2.5,8,WL,WL,GOLD,dr(t1+1.6,t1+2.1,6))}}
 // ---- three marble domes with black stripes
 const DM=wall(1.8,6,110,P=>{courses(P.g,P.b,0,0,198,660,110,r=>['#d9d2c3','#d1c9b8','#e0dacc','#c9c0ae'][r()*4|0],RN(12),[.55,.75],[.9,1.8]);P.rect(.86,0,.09,6,'#2e2a2a','#606060')},{roughness:.5},.5,1.2),PF=[[.84,0],[.93,.06],[.985,.14],[1,.24],[.985,.34],[.93,.45],[.83,.56],[.69,.665],[.52,.76],[.36,.835],[.23,.90],[.12,.96],[.05,1]];
 const prof=v=>{const x=v*(PF.length-1),i=Math.min(PF.length-2,x|0),f=x-i,a=PF[Math.max(0,i-1)],b=PF[i],c=PF[i+1],d=PF[Math.min(PF.length-1,i+2)];return[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f))};
 for(const [z,r,h,y,t] of [[0,8.0,13.6,Q+12.2,t1+1.4],[-18.6,5.9,9.9,Q+10.2,t1+1.1],[18.6,5.9,9.9,Q+10.2,t1+1.1]]){const x=F-14;K.add(cyl(r*.86,r*.86,y-Q-8,48,x,Q+8.9,z),RP,up(t-.2,t+.4,{p:[0,Q+8,0]}));K.add(lathe([[r*.86,-.1],[r*.95,.1],[r*.95,.45],[r*.86,.6]],48,x,y,z),WL,dr(t,t+.4,4));
  for(let j=0;j<6;j++)K.add(grid((u,v)=>{const a=u*2*PI,[q,e]=prof(mix(j,j+1,v)/6);return[x+r*q*Math.sin(a),y+.5+e*h,z+r*q*Math.cos(a)]},72,5,(u,v)=>[u*24*1.8,mix(j,j+1,v)/6*h*1.25]),DM,dr(t+.15+j*.1,t+.8+j*.1,8+j));
  K.add(lathe([[r*.50,h*.775],[r*.56,h*.765],[r*.55,h*.785],[r*.40,h*.83]],24,x,y+.5,z),worn({color:'#8a857a',roughness:.6},.1,1),dr(t+.7,t+1.3,12));const q=r/8;K.add(lathe([[.42,-.1],[.30,.3],[.72,.8],[.75,1.1],[.35,1.6],[.16,1.8],[.50,2.2],[.5,2.4],[.14,2.8],[.32,3.1],[.1,3.4],[.05,4.6],[0,4.8]].map(([a,b])=>[a*q,b*q+h]),20,x,y+.4,z),GOLD,dr(t+1.2,t+1.6,8))}
 for(const z of [-1,1])chh(F-25,Q+9.6,z*29.3,1.5,2.4,3.2,4,WL,RP,GOLD,dr(4,4.6,7));
 // ---- two striped minarets, 40 m, with three galleries
 {const S=wall(.86,6,110,P=>{courses(P.g,P.b,0,0,95,660,110,r=>RED[r()*5|0],RN(2),[.7,1.1],[.9,1.8]);P.rect(0,0,.09,6,CR,'#a8a8a8');P.rect(.77,0,.09,6,CR,'#a8a8a8')});for(const sg of [-1,1]){const x=F-.6,z=sg*33.2;K.add(cyl(2.75,2.9,2.0,8,x,C,z).rotateY(0),RP,up(t1-.2,t1+.2));
   const TI=[[2.0,10.6,2.25,2.1,.1],[12.6,21.4,1.95,1.82,.9],[23.2,32.2,1.72,1.6,1.6]];TI.forEach(([a,b,r0,r1,t],i)=>{const am=up(t1+t,t1+t+.8,{p:[0,C+a,0]});K.add(grid((u,v)=>{const q=u*2*PI,r=mix(r0,r1,v);return[x+r*Math.sin(q),C+mix(a,b,v),z+r*Math.cos(q)]},16,1,(u,v)=>[u*16*.86,v*(b-a)]),S,am);const g=dr(t1+t+.6,t1+t+1.0,5);K.add(lathe([[r1,b-.05],[r1+.15,b+.1],[r1+.35,b+.7],[r1+.75,b+1.25],[r1+.85,b+1.3],[r1+.85,b+1.45],[r1*.6,b+1.5]],16,x,C,z),RP,g);K.add(lathe([[r1+.74,b+1.4],[r1+.74,b+2.15],[r1+.64,b+2.15],[r1+.64,b+1.4]],16,x,C,z),WL,g);K.add(cyl(r1+.1,r1+.1,.2,16,x,C+b,z),WL,g);i<2&&K.add(cyl(r1*.97,r1*.97,1.9,16,x,C+b,z),RP,am)});
   chh(x,C+33.6,z,1.35,2.25,3.9,8,WL,WL,GOLD,dr(t1+2.6,t1+3.1,8),{base:RP,f:1.5})}}
 K.done(Wd);return{K,len:L,pre:1.3}});
}
