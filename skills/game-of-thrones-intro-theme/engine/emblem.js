// Bihar's emblem as a sculpted object: Bodhi tree, two strings of prayer beads, inscribed brick base (own drawing after the state emblem, without the two side symbols).
// emblem({gold, green, bead, brick, word, urdu}) returns a Group: base stands on y=0, total height about 2.45, faces +z.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function emblem({gold,green,bead,brick,word,urdu}){
 const u=.0105,P=(x,y,z=0)=>new THREE.Vector3(x*u,(y+50)*u,z),g=new THREE.Group(),G=[],F=[],K=[];
 const L=(s,k)=>{s.moveTo(0,0);s.bezierCurveTo(.30*k,.02,.44*k,.30,.34*k,.55);s.bezierCurveTo(.26*k,.74,.09*k,.82,0,1.06-(1-k)*.5);s.bezierCurveTo(-.09*k,.82,-.26*k,.74,-.34*k,.55);s.bezierCurveTo(-.44*k,.30,-.30*k,.02,0,0);return s};
 const ex=(s,d,b)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:10});
 const out=L(new THREE.Shape(),1);{const h=new THREE.Path();const q=L(new THREE.Path(),.74).getPoints(12).reverse();q.forEach((p,i)=>{const y=p.y*.8+.09;i?h.lineTo(p.x,y):h.moveTo(p.x,y)});out.holes.push(h)}
 const rib=new THREE.CylinderGeometry(.014,.03,.86,6).translate(0,.45,.04),vn=[];for(const s of [-1,1])for(let i=0;i<3;i++)vn.push(new THREE.CylinderGeometry(.008,.014,.27-.05*i,5).translate(0,.13-.02*i,0).rotateZ(-s*.95).translate(0,.2+i*.18,.035));
 const strip=o=>{const r=o.index?o.toNonIndexed():o;for(const k in r.attributes)if(!['position','normal','uv'].includes(k))r.deleteAttribute(k);r.clearGroups();return r};
 const lg=mergeGeometries([ex(out,.05,.022),rib,...vn].map(strip)),lf=strip(new THREE.ShapeGeometry(L(new THREE.Shape(),.92),12).translate(0,.02,.02));
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),seen=[];
 const leaf=(x,y,a,s,z=0)=>{const cx=x+Math.sin(a)*s*.5,cy=y+Math.cos(a)*s*.5;if(seen.some(p=>Math.hypot(p[0]-cx,p[1]-cy)<s*.66))return;seen.push([cx,cy]);Q.setFromEuler(new THREE.Euler(.16*Math.sin(x*.4+y),.3*Math.sin(x+y*.7),-a,'ZYX'));M.compose(P(x,y,z+.03*Math.sin(x*1.3)),Q,new THREE.Vector3(1,1,1).multiplyScalar(s*u));G.push(lg.clone().applyMatrix4(M));F.push(lf.clone().applyMatrix4(M))};
 const br=(pts,r0,r1,lv)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>P(p[0],p[1],p[2]||0)));const n=28,t=new THREE.TubeGeometry(c,n,1,8),A=t.attributes.position,q=new THREE.Vector3(),o=new THREE.Vector3();for(let i=0;i<A.count;i++){const k=Math.floor(i/9)/n;c.getPointAt(k,o);q.fromBufferAttribute(A,i).sub(o).multiplyScalar((r0+(r1-r0)*k)*u).add(o);A.setXYZ(i,q.x,q.y,q.z)}t.computeVertexNormals();G.push(strip(t));
  for(const [k,sd,s] of lv){const p=c.getPointAt(k),d=c.getTangentAt(k),a=Math.atan2(d.x,d.y)+sd;const b=6*(sd?1:0);const x=p.x/u,y=p.y/u-50;if(sd){const e=[x+Math.sin(a)*b,y+Math.cos(a)*b];G.push(strip(new THREE.TubeGeometry(new THREE.LineCurve3(p,P(e[0],e[1],p.z)),1,.8*u,5)));leaf(e[0],e[1],a,s,p.z)}else leaf(x,y,a,s,p.z)}};
 const S=25;
 br([[0,-2],[-3,30],[1,70],[0,152]],5.4,1.4,[[1,0,S],[.84,.75,S],[.84,-.75,S],[.7,-.8,S],[.7,.8,S]]);
 br([[4,-2],[5,28],[4,48]],3.4,2,[]);
 for(const s of [-1,1]){const j=s>0?1.03:.97,w=(...l)=>l.map(([k,d,z])=>[k,d*s,z||S]);
  br([[0,48],[s*14,82,.04],[s*25,118,.05],[s*28,136,.05]],2.9,1.2,w([1,0],[.72,.85],[.6,-.7]));
  br([[0,34],[s*24,68,-.04],[s*46,98,-.05],[s*58*j,120,-.05]],2.8,1.2,w([1,0],[.8,.9],[.68,-.75]));
  br([[s*1,22],[s*30,48,.05],[s*56,70,.07],[s*72*j,82,.07]],2.7,1.2,w([1,.1],[.8,.9],[.66,-.7],[.5,.9,22]));
  br([[s*1,14],[s*20,34,.09],[s*36,42,.1],[s*50,43,.1]],2.4,1.2,w([1,.25,22]))
  // prayer beads: a long loop hanging from the lowest branch
  const n=20,cx=s*25,cy=8;for(let i=0;i<n;i++){const a=i/n*2*Math.PI;K.push(new THREE.SphereGeometry((i==5||i==15?2.5:2.15)*u,14,10).translate(...P(cx+Math.sin(a)*8.4,cy+Math.cos(a)*21+(1-Math.abs(Math.sin(a)))*0,.13).toArray()))}
  K.push(new THREE.CylinderGeometry(.7*u,2*u,8*u,8).translate(...P(cx,cy-27,.13).toArray()))}
 const add=(l,m)=>{const o=new THREE.Mesh(mergeGeometries(l.map(strip)),m);o.castShadow=o.receiveShadow=true;g.add(o)};add(G,gold);add(F,green);add(K,bead);
 // brick base with nested frames and the word Bihar in Urdu
 const bx=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w*u,h*u,d),m);o.position.copy(P(x,y,z));o.castShadow=o.receiveShadow=true;g.add(o)};
 bx(84,48,.34,brick,0,-26,0);for(const [w,h,t] of [[84,48,3.4],[72,37,2]]){for(const s of [-1,1]){bx(w,t,.06,gold,0,-26+s*(h/2-t/2),.17);bx(t,h,.06,gold,s*(w/2-t/2),-26,.17)}}
 const t=word(urdu,38*u,.07,gold,0,.03);const b=new THREE.Box3().setFromObject(t),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),k=Math.min(66*u/z.x,34*u/z.y);t.scale.setScalar(k);t.position.copy(P(0,-26,.17)).sub(c.multiplyScalar(k)).setZ(.175);g.add(t);
 return g}
// a neutral emblem for regions that have none of their own: brass compass rose in a gear
export function compass({gold,green,brick,word,urdu,gear}){const g=new THREE.Group(),c=new THREE.Group(),r=gear(1,36,.12,brick,0,.8);r.position.z=-.1;c.add(r);
 for(let i=0;i<16;i++){const l=[.98,.5,.72,.5][i%4],w=i%4?.09:.16,s=new THREE.Shape();s.moveTo(0,l);s.lineTo(w,.16);s.lineTo(0,0);s.lineTo(-w,.16);s.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.03,bevelSegments:1}),i%4?green:gold);m.rotation.z=-i*Math.PI/8;m.position.z=i%4?0:.05;c.add(m)}
 const b=new THREE.Mesh(new THREE.SphereGeometry(.15,24,16),gold);b.position.z=.1;c.add(b);c.traverse(o=>{o.castShadow=o.receiveShadow=true});c.position.y=1.24;g.add(c);return g}
