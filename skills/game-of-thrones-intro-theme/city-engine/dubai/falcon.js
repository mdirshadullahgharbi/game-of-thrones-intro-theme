// A clockwork falcon taking off from a gear. Own design: side-on and in flight, no shield, flag or banner.
import * as THREE from 'three';
import {PI,D,V3,cl,E,mix,RN} from './util.js';
import {canvas,tex,grid,bar,gearShape} from './kit.js';
const metal=(c,r,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:.92,roughness:r,side:THREE.DoubleSide,...o});
const barb=(a,b,l)=>canvas(256,512,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.lineWidth=2.4;for(let y=-120;y<h+120;y+=9){g.strokeStyle=(y/9|0)%4?b:l;g.beginPath();g.moveTo(w/2,y);g.lineTo(0,y+70);g.moveTo(w/2,y);g.lineTo(w,y+70);g.stroke()}g.fillStyle=l;g.fillRect(w/2-7,0,14,h);g.fillStyle='rgba(30,14,4,.8)';g.fillRect(w/2-10,0,3,h);g.fillRect(w/2+7,0,3,h)});
let MT;const mats=()=>MT||(MT=(()=>{const f=(a,b,l,r,em)=>{const t=tex(barb(a,b,l),1),k=tex(barb('#808080','#303030','#ffffff'));return metal('#ffffff',r,{map:t,bumpMap:k,bumpScale:2.2,emissive:'#7a4312',emissiveIntensity:em,emissiveMap:t})};
 const sc=canvas(1024,1024,(g,w,h)=>{g.fillStyle='#6a4318';g.fillRect(0,0,w,h);for(let j=0;j<=22;j++)for(let i=-1;i<18;i++){const x=(i+(j%2)*.5)*w/17,y=j*h/21,r=w/17*.62,l=g.createLinearGradient(0,y-r,0,y+r*1.3);l.addColorStop(0,'#8a5a22');l.addColorStop(.75,'#efc578');l.addColorStop(1,'#fff0c0');g.fillStyle=l;g.beginPath();g.moveTo(x-r,y-r*.6);g.quadraticCurveTo(x-r,y+r*.7,x,y+r*1.25);g.quadraticCurveTo(x+r,y+r*.7,x+r,y-r*.6);g.fill();g.strokeStyle='#3a1f08';g.lineWidth=3;g.stroke();g.beginPath();g.moveTo(x,y-r*.4);g.lineTo(x,y+r);g.stroke()}});
 return{p:f('#d29a45','#8a5a20','#ffe2a0',.34,.30),s:f('#b97f35','#74481a','#f3cc82',.38,.28),c:f('#eec478','#b07a34','#fff0c4',.32,.34),teal:metal('#0f7a80',.3,{metalness:.45,emissive:'#064048',emissiveIntensity:.6}),body:metal('#fff',.4,{map:tex(sc,1),bumpMap:tex(sc),bumpScale:3,emissive:'#6a3a10',emissiveIntensity:.3}),hood:metal('#5a3417',.36,{emissive:'#2a1406',emissiveIntensity:.5}),gold:metal('#f0c67a',.26,{emissive:'#5a3410',emissiveIntensity:.3}),brass:metal('#a98450',.42),dark:metal('#4a3218',.5),eye:metal('#120a06',.08,{metalness:.2}),beak:metal('#2b2320',.22)}})());
const Me=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
export function falcon(){const M=mats(),G=new THREE.Group(),B=new THREE.Group();G.add(B);
 // ---- body: from the tail root (behind, low) to the crown of the head; faces +x
 const S=new THREE.CatmullRomCurve3([[-.62,.52,0],[-.42,.68,0],[-.12,.90,0],[.16,1.17,0],[.31,1.42,0],[.40,1.60,0],[.50,1.70,0],[.60,1.71,0]].map(a=>V3(...a))),rad=[[0,.05],[.12,.12],[.34,.225],[.52,.262],[.66,.205],[.76,.160],[.86,.172],[.95,.125],[1,.03]],R=u=>{for(let i=1;i<rad.length;i++)if(u<=rad[i][0]){const k=(u-rad[i-1][0])/(rad[i][0]-rad[i-1][0]);return mix(rad[i-1][1],rad[i][1],k*k*(3-2*k)*.5+k*.5)}return .03};
 const at=(u,a,o=0)=>{const p=S.getPoint(cl(u,0,1)),t=S.getTangent(cl(u,0,1)),n=V3(-t.y,t.x,0),r=R(u)+o,q=Math.cos(a),w=Math.sin(a);return[p.x+n.x*q*r*(q<0?1.12:.92),p.y+n.y*q*r*(q<0?1.12:.92),w*r*.92]};
 B.add(Me(grid((u,v)=>at(u*.80,v*2*PI),50,40,(u,v)=>[v*1.5,1-u*2.2]),M.body));B.add(Me(grid((u,v)=>at(mix(.775,1,u),v*2*PI,.012),24,36),M.hood));
 for(const s of [-1,1]){B.add(Me(grid((u,v)=>{const a=s*mix(1.55,2.15,v),q=mix(.93,.775+.02*Math.abs(v-.5),u);return at(q-.05*u*0,a,.022)},10,6),M.gold));// cheek stripe
  const e=at(.90,s*1.18,.0);const ey=Me(new THREE.SphereGeometry(.036,20,14),M.eye,e[0],e[1],e[2]);B.add(ey);const rg=Me(new THREE.TorusGeometry(.043,.011,8,28),M.gold,e[0],e[1],e[2]+s*.004);rg.rotation.y=s*.28;B.add(rg)}
 // hooked beak with its yellow root
 B.add(Me(grid((u,v)=>{const a=v*2*PI,r=.066*Math.pow(1-u,.62)+.004,x=.56+.17*Math.sin(u*1.75),y=1.69-.165*Math.pow(u,2.1)+.015*u;return[x+r*.35*Math.cos(a)*u*1.6,y+r*Math.cos(a)*(1-.45*u),r*.72*Math.sin(a)]},20,18),M.beak));B.add(Me(grid((u,v)=>{const a=v*2*PI,r=.077*(1-.18*u);return[.55+.05*u,1.695-.003*u+r*Math.cos(a),r*.76*Math.sin(a)]},4,20),M.gold));
 B.add(Me(bar([[.57,1.635,0],[.63,1.61,0],[.67,1.607,0]],[.09,.02],[.045,.02]),M.beak));
 // ---- a feather: root at p, along d, width axis w, lifted along n
 const fe=(p,d,w,n,L,W,m,bend=.06,tip=.55)=>grid((u,v)=>{const q=(v-.5)*2,ww=W*(.42+.58*Math.pow(Math.sin(PI*Math.min(.5,u*.9+.06)),.8))*Math.sqrt(Math.max(0,1-Math.pow(cl((u-tip)/(1-tip)),2.4))),h=.022*(1-q*q)+bend*Math.sin(u*PI*.5)*u*L;return[0,1,2].map(i=>p[i]+d[i]*L*u+w[i]*ww*q*(q>0?1:.72)+n[i]*h)},14,6,(u,v)=>[v,1-u]);
 const wing=s=>{const up=V3(s>0?-.16:.26,.64,s*.75).normalize();let ch=V3(s>0?-.55:-.30,-.78,s>0?.06:-.25);ch.addScaledVector(up,-ch.dot(up)).normalize();const nn=up.clone().cross(ch).normalize().multiplyScalar(-s);const O=V3(.14,1.13,s*.16),P=(a,c,h=0)=>{const q=O.clone().addScaledVector(up,a).addScaledVector(ch,c).addScaledVector(nn,h-.10*a*a);return[q.x,q.y,q.z]},dir=an=>up.clone().multiplyScalar(Math.cos(an)).addScaledVector(ch,Math.sin(an)).normalize();
  const F=(a,c,h,an,L,W,m,b=.05)=>{const d=dir(an),w=nn.clone().cross(d).normalize();B.add(Me(fe(P(a,c,h),d.toArray(),w.toArray(),nn.toArray(),L,W,m,b),m))};
  const arm=u=>u<.45?[mix(0,.42,u/.45),mix(.0,.10,u/.45)]:[mix(.42,.98,(u-.45)/.55),mix(.10,-.16,(u-.45)/.55)];
  // tertials and secondaries, then the long hand feathers
  for(let i=0;i<13;i++){const u=i/12,q=arm(u*.92);F(q[0],q[1]+.02,.0-.002*i,mix(2.02,1.30,u),mix(.50,.74,Math.sin(u*PI*.8)),.082,M.s,-.05)}
  for(let i=0;i<10;i++){const u=i/9;F(mix(.93,1.14,u),mix(-.13,-.15,u),.012+.004*i,mix(1.20,.10,Math.pow(u,.85)),mix(.78,1.18,Math.pow(u,.8)),.074-.012*u,M.p,-.07)}
  // two rows of covers, a bright inlaid row, the leading edge
  for(let i=0;i<14;i++){const u=i/13,q=arm(u);F(q[0],q[1],.035,mix(2.0,1.0,u),mix(.30,.42,u),.066,M.c,-.02)}
  for(let i=0;i<5;i++)F(1.0+.035*i,-.15,.05,mix(.95,.18,i/4),.46+.05*i,.05,M.c,-.02);
  for(let i=0;i<15;i++){const u=i/14,q=arm(u);F(q[0],q[1]-.01,.055,mix(1.95,1.05,u),.17,.052,M.teal,0)}
  for(let i=0;i<16;i++){const u=i/15,q=arm(u);F(q[0]-.01,q[1]-.035,.070,mix(1.9,.95,u),.115,.05,M.c,0)}
  {const p=[];for(let i=0;i<=24;i++){const q=arm(i/24);p.push(P(q[0],q[1]-.045,.035))}p.push(P(1.16,-.17,.03));B.add(Me(bar(p,[.10,.05],[.10,.05]),M.gold))}
  // clockwork shoulder and wrist
  const N=nn.clone();for(const [a,c,r,t,h] of [[.04,.03,.155,22,.10],[.97,-.14,.085,16,.085]]){const g=Me(gearShape(r,t,.035,5,r*.16),M.brass,...P(a,c,h));g.quaternion.setFromUnitVectors(V3(0,1,0),N);B.add(g);g.userData.sp=s*(r>.1?1:-1.8);(G.userData.gears||(G.userData.gears=[])).push(g);const h2=Me(new THREE.SphereGeometry(r*.22,16,10),M.gold,...P(a,c,h+.045));B.add(h2)}};
 wing(1);wing(-1);
 // ---- tail fan
 {const O=V3(-.52,.60,0),bk=V3(-.80,-.60,0).normalize(),n=V3(-.60,.80,0);for(let l=0;l<2;l++)for(let i=0;i<9-l;i++){const a=((i-(8-l)/2)/4)*.50,d=bk.clone().multiplyScalar(Math.cos(a)).add(V3(0,0,Math.sin(a))).normalize(),w=n.clone().cross(d).normalize();B.add(Me(fe([O.x,O.y+.03*l,O.z+Math.sin(a)*.10],d.toArray(),w.toArray(),n.toArray(),l?.34:.74,l?.05:.070,l?M.c:M.p,.02,.8),l?M.c:M.p))}}
 // ---- legs and claws on the gear
 for(const s of [-1,1]){B.add(Me(grid((u,v)=>{const a=v*2*PI,r=mix(.125,.04,Math.pow(u,.8));return[mix(-.02,.10,u)+r*Math.cos(a),mix(.90,.44,u),s*mix(.13,.17,u)+r*Math.sin(a)*.9]},14,20,(u,v)=>[v,1-u*.5]),M.body));B.add(Me(bar([[.10,.46,s*.17],[.13,.29,s*.17]],[.06,.05]),M.gold));for(const [a,L] of [[-.5,.20],[0,.23],[.5,.20],[PI,.15]]){const c=Math.cos(a),z=Math.sin(a);B.add(Me(bar([[.13,.30,s*.17],[.13+c*L*.5,.30,s*.17+z*L*.5],[.13+c*L*.9,.245,s*.17+z*L*.9]],[.052,.036]),M.gold));B.add(Me(bar([[.13+c*L*.88,.25,s*.17+z*L*.88],[.13+c*L*1.06,.215,s*.17+z*L*1.06],[.13+c*L*1.08,.15,s*.17+z*L*1.08]],[.034,.008]),M.beak))}}
 const g1=Me(gearShape(.56,30,.09,6,.09),M.brass,.12,.12,0),g2=Me(gearShape(.40,24,.07,0,.08),M.gold,.12,.215,0);g1.userData.sp=.6;g2.userData.sp=-.9;(G.userData.gears).push(g1,g2);G.add(g1,g2);G.add(Me(new THREE.CylinderGeometry(.06,.10,.42,20),M.gold,.12,-.05,0));G.add(Me(new THREE.SphereGeometry(.13,24,16),M.teal,.12,-.24,0));
 B.rotation.z=0;G.userData.turn=t=>G.userData.gears.forEach(g=>{if(g.userData.q0===undefined)g.userData.q0=g.quaternion.clone();g.quaternion.copy(g.userData.q0).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),t*g.userData.sp))});
 G.rotation.y=-64*D;const H=new THREE.Group();H.add(G);H.userData.turn=G.userData.turn;return H}
