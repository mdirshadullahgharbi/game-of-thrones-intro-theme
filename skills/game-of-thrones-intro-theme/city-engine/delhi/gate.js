// India Gate. Footprint from the open map (29.7 x 19.3 m, long side north-south, turned 2.3 degrees); 42 m high, 9.1 m arch; levels measured on a straight front photo.
import * as THREE from 'three';
import {PI,D,V3,cl,mix,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm,canvas,tex} from './kit.js';
import {M,worn} from './mats.js';
import {wall,parts} from './parts.js';
export default async function({mk,Wd,U}){
mk('gate',s=>{const K=new Kit(s.x-.01,s.z-.04,-2.3*D+PI/2),L=8,B=x=>x/L;// built facing +z, then turned so that the fronts look east and west
 const SA=['#c9a888','#c2a080','#d0b092','#bc9a7c','#cbaa8e'],SB=['#a8604e','#a0584a','#b06a58'],ST=wall(8,6,90,P=>P.red(0,6,SA),{},.55,1.4),RB=wall(6,2,80,P=>P.red(0,2,SB),{},.6),SM=worn({color:'#c6a688',roughness:.8},.14,.5),DK=worn({color:'#2a2422',roughness:.35},.2,.8),GRN=worn({color:'#3c5226',roughness:.95},.5,1.5),PV=worn({color:'#a89078',roughness:.8},.25,.4);
 const {place,pc}=parts(K,ST),up=(a,b,y=0)=>({t:B(a),d:B(b-a),s:0,yo:1,p:[0,y,0]}),dr=(a,b,h)=>({t:B(a),d:B(b-a),from:[0,h,0]});
 const ra=(w,h)=>{const p=[[-w/2,0]],r=w/2;for(let i=0;i<=24;i++){const a=PI-i/24*PI;p.push([r*Math.cos(a),h-r+r*Math.sin(a)])}p.push([w/2,0]);return p};
 const W=27.4,Dp=17.6,H1=26.3;
 // stone body between two heights, cut by the big arch along z and the small one along x
 const uvw=g=>uvm(g);
 const slabs=(w,d,hole,wh,z)=>{const s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,H1],[-w/2,H1]].map(a=>new THREE.Vector2(...a)));s.holes.push(new THREE.Path(hole.map(a=>new THREE.Vector2(a[0],Math.max(.001,a[1])))));return uvw(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,z-d/2))};
 const cut=(g,a,b)=>{// split a tall piece into courses that land one after another
  K.add(g,ST,up(a,b))};
 cut(slabs(W,4.6,ra(9.1,22.8),0,Dp/2-2.3),.2,2.6);cut(slabs(W,4.6,ra(9.1,22.8),0,-(Dp/2-2.3)),.2,2.6);
 // the two legs between the fronts, with the lower cross arches
 for(const q of [-1,1]){const w=8.6,s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,H1],[-w/2,H1]].map(a=>new THREE.Vector2(...a)));s.holes.push(new THREE.Path(ra(5.2,14.2).map(a=>new THREE.Vector2(a[0],Math.max(.001,a[1])))));K.add(uvw(new THREE.ExtrudeGeometry(s,{depth:W/2-6.1,bevelEnabled:false}).rotateY(PI/2).translate(q>0?6.1:-W/2,0,0)),ST,up(.3,2.6))}
 K.add(uvm(grid((u,v)=>{const a=u*PI;return[-6.1*Math.cos(a),16.7+6.1*Math.sin(a),(v-.5)*8.7]},24,1)),ST,up(.8,2.6));K.add(box(W-.4,H1-22.9,8.7,0,22.9,0),ST,up(1,2.6));
 // red plinth, mouldings, corner piers standing proud, panels and round shields
 K.add(uvm(box(8.9,1.3,Dp+.9,-9.4,0,0)),RB,up(0,.5));K.add(uvm(box(8.9,1.3,Dp+.9,9.4,0,0)),RB,up(0,.5));
 const ring=(y,h,o,t,m=SM)=>{for(const q of [-1,1])if(y>14.2)K.add(box(9.15+o*2,h,Dp+o*2,q*9.12,y,0),m,dr(t,t+.35,3));else for(const f of [-1,1])K.add(box(9.15+o*2,h,(Dp-5.2)/2+o,q*9.12,y,f*((Dp+5.2)/4+o/2)),m,dr(t,t+.35,3))};
 for(const f of [-1,1])for(const q of [-1,1]){const am=up(.4,2.6),z=f*(Dp/2+.18);K.add(uvm(box(5.4,H1-.6,.4,q*10.2,.6,z)),ST,am);K.add(uvm(box(.4,H1-.6,12,q*(W/2+.18),.6,0)),ST,am);
  const ty=2.0,fr=(x,y,w,h)=>{for(const [a,b,c,d] of [[x,y,w,.16],[x,y+h-.16,w,.16],[x-w/2+.08,y,.16,h],[x+w/2-.08,y,.16,h]])K.add(box(c,d,.14,a,b,z+f*.25),SM,dr(ty+.6,ty+1,2))};fr(q*10.2,14.8,4.3,3.0);K.add(box(4.7,2.0,.3,q*10.2,19.0,z+f*.2),SM,dr(ty+.6,ty+1,2));
  K.add(cyl(1.35,1.35,.3,40).rotateX(PI/2).translate(q*10.2,23.4,z+f*.22-.0),SM,dr(ty+.7,ty+1.1,2));K.add(new THREE.TorusGeometry(1.32,.14,8,40).translate(q*10.2,23.4,z+f*.42),SM,dr(ty+.7,ty+1.1,2))}
 ring(13.0,.35,.45,1.6);ring(13.35,.25,.7,1.65);ring(18.0,.3,.35,1.9);ring(18.3,.22,.55,1.95);
 for(const f of [-1,1]){const pts=[];for(let i=0;i<=32;i++){const a=PI-i/32*PI;pts.push([4.98*Math.cos(a),18.25+4.98*Math.sin(a),f*(Dp/2+.08)])}K.add(bar(pts,.75,.34),SM,dr(2.2,2.7,3));K.add(box(.95,2.2,.6,0,22.7,f*(Dp/2+.12)),SM,dr(2.4,2.8,3))}
 // carved frieze and the deep cornice
 const FZ=wall(2.4,2.2,130,P=>{P.red(0,2.2,SA);P.rect(0,.1,2.4,.12,'#d4b496','#c0c0c0');P.rect(0,1.95,2.4,.12,'#d4b496','#c0c0c0');for(const x of [.6,1.8]){for(let k=-3;k<=3;k++)P.line([[x,.55],[x+.42*Math.sin(k*.42),.55+.95*Math.cos(k*.42)]],.09,'#d8b99c','#d0d0d0');P.line([[x-.55,.5],[x+.55,.5]],.08,'#d8b99c','#d0d0d0')}},{},.5,2.4);
 {const z=H1,h=2.2,am=dr(2.5,3.0,6);for(let n=0;n<4;n++){const w=n%2?Dp+.6:W+.6,d=(n%2?W+.6:Dp+.6)/2;K.add(place(grid((u,v)=>[(u-.5)*w,v*h,0],1,1,(u,v)=>[u*w,v*h]),n,0,d).translate(0,z,0),FZ,am)}K.add(box(W+.5,h,Dp+.5,0,z,0),SM,am);
  for(const [o,y,t] of [[.7,28.5,.25],[1.15,28.75,.25],[1.6,29.0,.55],[1.75,29.55,.2]])K.add(box(W+o*2,t,Dp+o*2,0,y,0),SM,dr(2.7,3.1,6));for(let i=0;i<24;i++)for(const f of [-1,1])K.add(box(.55,.42,.9,(i/23-.5)*(W+1.4),28.45,f*(Dp/2+.95)),SM,dr(2.75,3.15,6));for(let i=0;i<15;i++)for(const f of [-1,1])K.add(box(.9,.42,.55,f*(W/2+.95),28.45,(i/14-.5)*(Dp+1.2)),SM,dr(2.75,3.15,6))}
 // stepped attic with the name, shallow bowl on top
 const st=[[27.2,17.0,29.7,2.7],[26.0,15.8,32.4,2.5],[21.5,12.0,34.9,5.4],[11,8.5,40.3,.8]];st.forEach(([w,d,y,h],i)=>K.add(uvm(box(w,h,d,0,y,0)),ST,dr(3.0+i*.16,3.5+i*.16,7+i)));
 K.add(lathe([[3.6,41.1],[3.7,41.35],[3.1,41.65],[2.2,41.9],[0,42]],48),SM,dr(3.7,4.1,9));
 const IN=wall(10.2,3.0,150,P=>{P.red(0,3,SA);P.frame(.1,.1,10,2.8,.12,'#d8b99c','#c8c8c8');for(const [c,k] of [[P.g,'#7c6048'],[P.b,'#1c1c1c']]){c.save();c.fillStyle=k;c.textAlign='center';c.textBaseline='middle';c.font=`${1.35*150}px Cz`;c.letterSpacing='34px';c.fillText('INDIA',5.2*150,1.55*150);c.restore()}},{},.4,2);
 for(const n of [0,2]){K.add(place(grid((u,v)=>[(u-.5)*10.2,v*3,0],1,1,(u,v)=>[u*10.2,v*3]),n,0,6.12).translate(0,36.4,0),IN,dr(3.4,3.9,9));for(const q of [-1,1])K.add(place(new THREE.TorusGeometry(1.35,.13,8,40),n,q*6.7,6.05).translate(0,37.6,0),SM,dr(3.4,3.9,9))}
 // paved court, hedges and the canopy with the statue of Subhas Chandra Bose, 140 m to the east
 K.add(poly([...Array(8)].map((_,i)=>{const a=(i+.5)/8*2*PI;return[46*Math.cos(a),46*Math.sin(a)]}),.12,0),PV,{t:B(-.3),d:B(1),s:0,p:[0,0,0]});for(const q of [-1,1])for(const f of [-1,1])K.add(box(7.6,1.0,1.3,q*9.6,.1,f*(Dp/2+2.2)),GRN,up(.2,.8));
 {const X=0,Z=140,t=2.4,a=up(t,t+1,0),P=(g,m,am=a)=>K.add(g.translate(X,0,Z),m,am);P(box(13,.8,13),RB);P(box(10,1.4,10,0,.8,0),SM);for(const qx of [-1,1])for(const qz of [-1,1]){for(const [o,p] of [[0,0],[1.15,0],[0,1.15]])P(cyl(.42,.48,9.2,12,qx*(3.7-o),2.4,qz*(3.7-p)),SM);P(box(2.4,2.2,2.4,qx*3.3,2.2,qz*3.3),SM)}
  P(box(9.4,1.1,9.4,0,11.6,0),SM,dr(t+.8,t+1.2,5));P(box(10.4,.4,10.4,0,12.7,0),SM,dr(t+.9,t+1.3,5));P(box(8.2,2.0,8.2,0,13.1,0),SM,dr(t+1,t+1.4,5));P(cyl(3.7,3.9,1.6,32,0,15.1,0),SM,dr(t+1.1,t+1.5,5));P(dome(3.8,4.2,40,0,16.6,0,.05,.08),SM,dr(t+1.2,t+1.6,5));P(lathe([[.5,20.6],[.7,21],[.25,21.4],[0,22.2]],12),SM,dr(t+1.2,t+1.6,5));
  P(box(2.4,1.6,2.4,0,2.2,0),SM);const S=(g)=>P(g,DK,dr(t+1.0,t+1.5,2));// standing figure, 8.5 m, seen only from afar
  S(cyl(.42,.5,3.6,12,-.5,3.8,0));S(cyl(.42,.5,3.6,12,.5,3.8,0));S(lathe([[.98,7.0],[1.02,8.2],[1.2,9.6],[1.12,10.3],[.5,10.75],[0,10.8]],20).scale(1,1,.62));S(new THREE.SphereGeometry(.52,20,14).scale(.9,1.15,1).translate(0,11.45,0));S(bar([[1.1,10.2,0],[1.35,8.9,.1],[1.25,7.4,.35]],.42));S(bar([[-1.1,10.2,0],[-1.85,9.7,.3],[-.55,11.5,.5]],.38))}
 K.done(Wd);return{K,len:L,pre:1.3}});
}
