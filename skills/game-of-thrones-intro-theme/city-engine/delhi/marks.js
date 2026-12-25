// Delhi landmarks, shaped after the photos listed in SOURCES.md. Lengths in metres, x east, z south.
import * as THREE from 'three';
import {PI,D,V3,cl,E,mix,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm,canvas,tex,gearShape} from './kit.js';
import {M,facade,worn} from './mats.js';
import {FLOOD} from './kit.js';
import {makeShow,TS} from './show.js';
export async function makeMarks({Wd,WJ,U,ST,C,noMarks}){
const S={},X=[],mk=(k,f)=>{const s=ST.find(s=>s.k==k);if(s)S[k]=f(s)};if(noMarks)return{upd(){},S};
for(const f of ['qutub','lotus','humayun','aksh','red','jama','gate']){if(!(await fetch(f+'.js',{method:'HEAD'})).ok)continue;const m=await import(`./${f}.js`);await m.default({mk,Wd,WJ,U,ST,C})}
if((await fetch('extras.js',{method:'HEAD'})).ok)await(await import('./extras.js')).default({Wd,X});
// clockwork: a toothed brass ring around each plot and spoked gears that mesh beside it; they turn while the place rises, then sink into the ground
const GR={qutub:[.125,48],lotus:[.90,120],humayun:[.80,110],aksh:[1.66,190],jama:[.70,96],gate:[.43,64]},GD=new THREE.MeshStandardMaterial({color:'#8f6a3a',metalness:.82,roughness:.34,envMapIntensity:2.6}),GB=new THREE.MeshStandardMaterial({color:'#b98a48',metalness:.82,roughness:.30,envMapIntensity:2.6});
for(const s of ST){const o=S[s.k];if(!o)continue;const G=new THREE.Group(),L=[];G.position.copy(o.K.g.position);const [r,t]=GR[s.k]||[0,0];if(r){const g=new THREE.Mesh(gearShape(r,t,.014+.010*r,0,r*.93),GB);G.add(g);L.push([g,1])}
 s.sat.forEach(([x,z,q],i)=>{const n=Math.round(q*(r?t/r:150)),h=.016+.05*q,g=new THREE.Group(),a=new THREE.Mesh(gearShape(q,n,h,6),i%2?GB:GD),b=new THREE.Mesh(gearShape(q*.42,18,h*.8,5,0),i%2?GD:GB),c=new THREE.Mesh(new THREE.CylinderGeometry(q*.10,q*.12,h*3.2,24),GB);b.position.y=h*1.25;c.position.y=h*1.2;g.add(a,b,c);g.position.set(x,0,z);G.add(g);L.push([g,r?-r/q:(i%2?-1.6:1.6)])});
 G.traverse(m=>{m.castShadow=m.receiveShadow=true});Wd.add(G);o.gear=[G,L]}
// each place: how long before the arrival it starts to rise, and how long it takes, in beats
const PL={red:[.8,4.4],jama:[.9,4.5],qutub:[.2,4.2],lotus:[.8,4.3],humayun:[.9,3.7],aksh:[.9,3.7],gate:[.9,4.5]};
const lit=[];for(const k in S)S[k].K?.ms?.forEach(m=>{if(m.material.userData.lit)lit.push(m.material)});
const SHOW=S.gate&&makeShow({Wd,at:[S.gate.K.g.position.x,S.gate.K.g.position.z],yaw:-92});for(const [k,h] of [['qutub',72],['lotus',34],['humayun',44],['aksh',46],['red',34],['jama',40],['gate',42]])if(S[k])S[k].K.F.uFh.value=h;
return{S,X,upd(b,t,v,cam){U.uFd.value=1;FLOOD.value=1.25*E(((v.m||0)-.92)/.50);if(SHOW){const q=TS.at+(b-75)*1.557;SHOW.upd(q,t,v);S.gate.K.F.uFt.value=E((q-TS.at+.15)/.5)}for(const e of X){const g=e.K.g;g.visible=!v.hide&&Math.hypot(cam.position.x-g.position.x,cam.position.z-g.position.z)<e.r+cam.position.y;g.visible&&e.upd&&e.upd(t)}const n=U.uNight.value;for(const m of lit)m.emissiveIntensity=Math.max(m.userData.base||0,n*(m.userData.li||.8));
 for(const s of ST){const o=S[s.k];if(!o||!o.K)continue;const bb=v.bb??b,k=v.k??cl((bb-(s.a-PL[s.k][0]))/PL[s.k][1],-1,1);o.K.uK.value=k;o.K.g.visible=k>0&&!v.hide&&v.d<120&&Math.hypot(cam.position.x-s.x,cam.position.z-s.z)<(s.k=='qutub'?26:34)+cam.position.y*1.5;
  if(o.gear){const kg=(bb-s.a+PL[s.k][0]+.9)/PL[s.k][1],e=E(kg/.12)*(1-E((kg-.90)/.16));o.gear[0].visible=e>0&&v.d<60&&!v.hide;o.gear[0].position.y=.004-.09*(1-e);for(const [g,w] of o.gear[1])g.rotation.y=kg*1.6*w}
  o.upd&&o.upd(k,b,t,v,cam)}}}}
