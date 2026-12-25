// Night at India Gate: small show drones take off from the lawn behind the arch, wait there as a low cloud of lights, then climb and hold the national flag.
// The film is time-lapse here (the arch itself is built in seconds), so the climb is faster than in a real show.
import * as THREE from 'three';
import {PI,D,cl,E,mix,RN} from './util.js';
import {canvas,tex} from './kit.js';
export const TS={on:111.2,go:115.6,at:118,off:200};
export function makeShow({Wd,at,yaw}){
 const CW=46,CH=30,WR=.108,GP=[],sp=.0213;for(let v=0;v<CH;v++)for(let u=0;u<CW;u++){const x=(u-(CW-1)/2)*sp,y=(v-(CH-1)/2)*sp;if(Math.hypot(x,y)>WR+.012)GP.push([x,y,v>=20?[2.3,.74,.07]:v>=10?[.95,.95,.98]:[.05,1.0,.20]])}
 // the wheel: a rim of 72, a hub and 24 spokes
 for(let i=0;i<72;i++){const a=i/72*2*PI;GP.push([(WR-.006)*Math.cos(a),(WR-.006)*Math.sin(a),[.06,.12,1.0]])}for(let i=0;i<24;i++)for(let j=0;j<7;j++){const a=i/24*2*PI,r=.036+j*.0092;GP.push([r*Math.cos(a),r*Math.sin(a),[.06,.12,1.0]])}for(let i=0;i<9;i++){const a=i*2.4,r=.004*Math.sqrt(i);GP.push([r*Math.cos(a),r*Math.sin(a),[.06,.12,1.0]])}
 const N=GP.length,p=new Float32Array(N*3),c=new Float32Array(N*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
 const dot=tex(canvas(64,64,q=>{const l=q.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'rgba(255,255,255,1)');l.addColorStop(.30,'rgba(255,255,255,.8)');l.addColorStop(.5,'rgba(255,255,255,.12)');l.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=l;q.fillRect(0,0,64,64)}));
 const o=new THREE.Points(g,new THREE.PointsMaterial({size:.039,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,sizeAttenuation:true}));o.frustumCulled=false;o.renderOrder=6;Wd.add(o);
 const r=RN(91),S=[...Array(N)].map(()=>[r(),r(),r()]),rt=[Math.cos(yaw*D),-Math.sin(yaw*D)],bk=[-Math.sin(yaw*D),-Math.cos(yaw*D)];
 const Q=GP.map(([x,y,col])=>({x,y,col}));
 return{o,upd(b,t,v){const on=b>TS.on&&!v.hide&&v.d<70;o.visible=on;if(!on)return;for(let i=0;i<N;i++){const q=Q[i],s=S[i],u=(q.y+.31)/.62,l=E((b-TS.on-1.5*(1-u)-.5*s[0])/2.2),e=E((b-TS.go-.7*(1-u)-.25*s[0])/(TS.at-TS.go-.95)),
  lx=q.x*1.12+.05*(s[1]-.5),lz=.95+.5*(1-u)+.10*(s[2]-.5),hy=.13+.30*u+.05*(s[0]-.5)+.012*Math.sin(t*.9+q.x*6),fx=q.x,fz=.055*Math.sin(q.x*8.5-t*2.1)*(q.x/.96+.6)+.012*Math.sin(q.y*9+t),fy=1.02+q.y+.020*Math.sin(q.x*7-t*1.9);
  const X=mix(lx,fx,e)+.002*Math.sin(t*2+s[1]*9),Y=mix(.004+hy*l,fy,e)+.002*Math.sin(t*2.3+s[2]*9),Z=mix(lz,.35+fz,e);p[i*3]=at[0]+rt[0]*X+bk[0]*Z;p[i*3+1]=Y;p[i*3+2]=at[1]+rt[1]*X+bk[1]*Z;
  const w=E((b-TS.at+1.1-.5*s[2])/.6),I=E((b-TS.on-1.0*s[1])/.5)*mix(1.5,3.2,e)*(1+.9*w)*(1+.06*Math.sin(t*3+s[1]*40)),W=[1,.72,.42];for(let j=0;j<3;j++)c[i*3+j]=I*mix(W[j],q.col[j]*1.2,w)}
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}}
