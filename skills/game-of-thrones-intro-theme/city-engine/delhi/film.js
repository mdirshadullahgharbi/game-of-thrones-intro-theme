// Delhi map film: one 3D world, true map, true scale. 1 unit = 100 m, north = -z.
import * as THREE from 'three';
import {makePost} from './post.js';
import {PI,D,V3,cl,E,mix,RN,NOISE} from './util.js';
import {makeCity} from './city.js';
import {makeOpening,loadLion} from './open.js';
import {makeRoute} from './route.js';
const q=new URLSearchParams(location.search),W=+q.get('w')||1280,H=W*9/16;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H);document.body.appendChild(R.domElement);
R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const J=async u=>(await fetch(u)).json(),WJ=await J('map/world.json');
for(const [n,f] of [['Cz','../../engine/fonts/cinzel700.ttf'],['Dv','../../engine/fonts/deva700.ttf']]){const ff=new FontFace(n,`url(${f})`);await ff.load();document.fonts.add(ff)}
const T0=-.1545,BT=1.0615;/* "opening" in city.json: the opening is written for 8 beats; fewer play it faster and everything after it comes earlier */const OPB=+(new URLSearchParams(location.search).get('opening')||8),BEAT=t=>{const b=(t-T0)/BT;return b<OPB?b*8/OPB:b+8-OPB};window.TT=b=>T0+BT*b;
// ---- reflections
const envS=new THREE.Scene();{const c=document.createElement('canvas');c.width=16;c.height=256;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,256);[[0,'#8fa6b4'],[.2,'#8a8f90'],[.4,'#b59a78'],[.49,'#f0c48a'],[.52,'#6a4c30'],[.6,'#3a2a1c'],[1,'#120e0a']].forEach(a=>l.addColorStop(...a));g.fillStyle=l;g.fillRect(0,0,16,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;envS.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,32),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));
const strip=(x,y,z,w,h,i,col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);envS.add(m)};strip(-20,18,22,22,5,6,'#ffe3b8');strip(24,12,-14,6,20,5,'#ffb870');strip(0,34,0,22,22,3,'#ffe6c0');strip(-28,5,-6,4,22,1.6,'#c8c0b0')}
const env=new THREE.PMREMGenerator(R).fromScene(envS,.02).texture;
const Wd=new THREE.Scene();Wd.environment=env;Wd.background=new THREE.Color('#07090a');Wd.fog=new THREE.Fog('#c39a6c',9,40);
const U={uShow:{value:0},uT:{value:0},uFar:{value:0},uNight:{value:0},uPool:{value:1},uB1:{value:1e3},uMk:{value:0},uMM:{value:new THREE.Matrix4()},tMir:{value:null},uGl:{value:new THREE.Vector4()},uGa:{value:new THREE.Vector2(1,0)}};
const RO=makeRoute(WJ,q.get('short')),{ST,PATH,buildAt,TB}=RO;
const C=await makeCity(Wd,WJ,U,buildAt);
// ---- sky: evening gradient, sun glow, thin clouds, stars late
const SKU={uM:{value:0},uSun:{value:V3(0,.2,-1)},uT:U.uT};
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,48,32),new THREE.ShaderMaterial({uniforms:SKU,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vD;uniform float uM,uT;uniform vec3 uSun;${NOISE}
vec3 gr(float h,vec3 a,vec3 b,vec3 c,vec3 d){return h<.10?mix(a,b,smoothstep(0.,.10,h)):h<.34?mix(b,c,smoothstep(.10,.34,h)):mix(c,d,smoothstep(.34,1.,h));}
void main(){vec3 d=normalize(vD);float h=max(d.y,0.),s=max(dot(d,normalize(uSun)),0.);
vec3 A=gr(h,vec3(.70,.67,.61),vec3(.56,.60,.62),vec3(.27,.40,.54),vec3(.10,.20,.36)),B=gr(h,vec3(.86,.38,.13),vec3(.62,.31,.20),vec3(.22,.19,.26),vec3(.05,.07,.13)),K=gr(h,vec3(.20,.115,.12),vec3(.075,.075,.135),vec3(.028,.045,.10),vec3(.010,.018,.045));
vec3 c=uM<1.?mix(A,B,uM):mix(B,K,uM-1.);float az=s*s;c*=mix(.72,1.18,az);
c+=mix(vec3(1.,.72,.40),vec3(1.,.40,.12),min(uM,1.))*(pow(s,8.)*.35+pow(s,220.)*.8+pow(s,900.)*5.)*(1.-.75*max(uM-1.,0.));
if(uM>1.){vec2 z=normalize(d.xz),y=normalize(uSun.xz);float k=max(dot(z,y),0.);c+=(uM-1.)*pow(k,3.)*(vec3(1.,.36,.10)*exp(-h*11.)*.62+vec3(.55,.12,.16)*exp(-h*4.5)*.22);}
vec2 q=d.xz/(h+.16);float cl=vn(q*vec2(1.1,2.6)+uT*.004)*.55+vn(q*vec2(3.,7.))*.3+vn(q*vec2(8.,15.))*.15;cl=smoothstep(.50,.80,cl)*smoothstep(.02,.16,h);c=mix(c,mix(vec3(.86,.68,.50),vec3(1.05,.42,.22),min(uM,1.))*mix(1.,.30,max(uM-1.,0.))*(.55+.7*az),cl*.55);
c*=1.-.45*max(uM-1.,0.);if(uM>1.){vec2 g=floor(d.xz/(d.y+.2)*160.);c+=step(.9965,h1(g))*(uM-1.)*.7*smoothstep(.1,.4,h);}
gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-5;sky.frustumCulled=false;Wd.add(sky);
const sun=new THREE.DirectionalLight('#ffcf94',3);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0005;Wd.add(sun,sun.target);const hemi=new THREE.HemisphereLight('#b8cad8','#4a3a26',.5);Wd.add(hemi);
const cam=new THREE.PerspectiveCamera(34,16/9,.05,1600);
const SS=+(q.get('ss')||1),PW=makePost(R,Wd,cam,W,H,{ssaa:SS});PW.dof.ssao=.85;PW.dof.s=W/1920*1.15;
const C3=(a,b,c)=>{const v=[a,b,c].map(x=>new THREE.Color(x));return m=>m<1?v[0].clone().lerp(v[1],m):v[1].clone().lerp(v[2],m-1)},N3=(a,b,c)=>m=>m<1?mix(a,b,m):mix(b,c,m-1);
const kSun=C3('#ffe6c6','#ff9a56','#7f97c8'),kInt=N3(4.3,3.1,.55),kEl=N3(34,13,24),kEnv=N3(.40,.36,.22),kFog=C3('#c9c1b2','#dd9a62','#4a3c46'),kHem=N3(.75,.6,.62),kHs=C3('#b9d0ea','#c89a90','#4f6690'),kHg=C3('#6a5236','#5a3a26','#1c1a20'),kNt=N3(0,.20,1);
const FAR=new THREE.Color('#0b0806');
// ---- landmarks
const MK=await import('./marks.js').then(m=>m.makeMarks({Wd,WJ,U,ST,R,env,C,noMarks:q.get('nomarks')})).catch(e=>{console.log('error marks',e.message);return{upd(){}}});
const LF=await import('./life.js').then(m=>m.makeLife({Wd,U,PATH,TB})).catch(e=>{console.log('error life',e.message,e.stack);return{upd(){}}});if(LF.link)LF.link(U.uShow);
const OP=await loadLion()||makeOpening(env,await J('glyphs.json'),W),RP=new THREE.Group(),LC=new THREE.PerspectiveCamera(34,16/9,.05,1600);Wd.add(RP);RP.add(OP.R1);{const c=new THREE.PerspectiveCamera(),[x,z,d,p,w]=RO.MAP;c.position.set(x+d*Math.sin(w*D)*Math.cos(p*D),d*Math.sin(p*D),z+d*Math.cos(w*D)*Math.cos(p*D));c.lookAt(x,0,z);c.updateMatrixWorld();RP.quaternion.copy(c.quaternion);RP.position.copy(c.position).sub(V3(9.2,-.3,4.5).applyQuaternion(c.quaternion))}
const PT=makePost(R,OP.Ti,cam,W,H,{ssaa:SS});PT.dof.ssao=.85;PT.dof.s=PW.dof.s;
// mirror of the world in the water, for Burj Al Arab and the Burj Khalifa lake
const mir=(()=>{const rt=new THREE.WebGLRenderTarget(W*.6|0,H*.6|0,{type:THREE.HalfFloatType,samples:4}),vc=new THREE.PerspectiveCamera();const pl=new THREE.Plane(),cp=new THREE.Vector4(),q4=new THREE.Vector4();U.tMir.value=rt.texture;return on=>{U.uMk.value=0;if(!on)return;cam.updateMatrixWorld();const f=cam.getWorldDirection(V3()),u=V3(0,1,0).applyQuaternion(cam.quaternion),mi=v=>V3(v.x,-v.y,v.z);vc.position.copy(mi(cam.position));vc.up.copy(mi(u));vc.lookAt(vc.position.clone().add(mi(f)));vc.projectionMatrix.copy(cam.projectionMatrix);vc.updateMatrixWorld();vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
 U.uMM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
 pl.setFromNormalAndCoplanarPoint(V3(0,1,0),V3(0,.004,0)).applyMatrix4(vc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=vc.projectionMatrix,e=P.elements;q4.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q4));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;vc.projectionMatrixInverse.copy(P).invert();
 C.gp.visible=false;const sa=R.shadowMap.autoUpdate,tm=R.toneMapping,tg=R.getRenderTarget();R.setRenderTarget(rt);R.clear();R.render(Wd,vc);R.setRenderTarget(tg);C.gp.visible=true;U.uMk.value=+on}})();
// v = {x,z,y,d,p,w (look-at point, distance, pitch, yaw), m mood, b beat, sa sun azimuth relative to the camera, el sun height}
const shoot=(v,t)=>{RP.visible=false;PW.vig.uniforms.fade.value=1;U.uPool.value=1;const {x,z,y,d,p,w,b}=v,m=v.m??0;U.uT.value=t;U.uB1.value=v.bb??b;const px=x+d*Math.sin(w*D)*Math.cos(p*D),pz=z+d*Math.cos(w*D)*Math.cos(p*D),py=Math.max(v.cy||0,y+d*Math.sin(p*D),.03);
 cam.position.set(px,py,pz);cam.up.set(0,1,0);cam.lookAt(x,y,z);if(v.roll)cam.rotateZ(v.roll);cam.fov=v.fov||34;cam.near=cl(d*.012,.012,1);cam.far=1600;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const far=E((d-45)/190);U.uFar.value=far;U.uNight.value=kNt(m);const a=(v.wa??w)*D+(v.sa??62)*D,el=(v.el??kEl(m))*D,sd=V3(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el));
 SKU.uM.value=m;SKU.uSun.value.copy(sd).setY(Math.min(sd.y,m<1?.20:.07));sky.position.copy(cam.position);sky.visible=d<240;
 const fz=window.FRZ;if(!fz){const sh=d<70,h=cl(d*(v.sh||1.05),.5,46);sun.castShadow=sh;sun.target.position.set(x,0,z);sun.position.set(x,0,z).addScaledVector(sd,60);Object.assign(sun.shadow.camera,{left:-h,right:h,top:h,bottom:-h,near:1,far:150});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=h/900;sun.shadow.radius=1.6;}R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=!fz;
 sun.color.copy(kSun(m));sun.intensity=kInt(m);Wd.environmentIntensity=kEnv(m);hemi.intensity=kHem(m);hemi.color.copy(kHs(m));hemi.groundColor.copy(kHg(m));
 Wd.fog.near=mix(mix(8,40,E((d-2)/40)),500,far);Wd.fog.far=mix(mix(150,260,E((d-2)/40)),1600,far);Wd.fog.color.copy(kFog(m)).lerp(FAR,E(far*1.6));
 PW.dof.ssao=.85*(1-far);PW.dof.focus=v.f||d;PW.dof.aper=(v.ap??mix(3.2,0,E((d-20)/40)))*(v.f||d);PW.dof.maxCoc=4.5;PW.bloom.strength=mix(.14,.26,U.uNight.value);PW.bloom.threshold=mix(1.4,1.05,U.uNight.value);PW.vig.uniforms.amt.value=.5;PW.vig.uniforms.sat.value=1;
 MK.upd(b,t,v,cam);LF.upd(b,t,v,cam);C.upd(x,z,cam,U.uB1.value,far);mir(v.mir);PW.composer.render()};
// the sphere hangs over the map: the camera slides sideways off it and focus passes down to the map
const OK=1;// how many song beats one step of the opening lasts; 1 = one step per beat
const opening=(b_,t)=>{const b=b_*OK;const flick=1+.05*Math.sin(t*9)+.04*Math.sin(t*15.3),e=E((b-4.3)/3.3),sl=Math.pow(E((b-4.5)/3.5),1.15),a=mix(-24,0,E((b+.6)/5.2))*D,r=mix(3.1,5.6,E((b+.2)/3.8)),y=mix(-.25,.2,E(b/4));
 LC.position.set(Math.sin(a)*r+9.2*sl,y-.5*sl,Math.cos(a)*r-1.1*sl);const dir=V3(0,mix(.28,0,E((b-.4)/2.6)),0).sub(V3(Math.sin(a)*r,y,Math.cos(a)*r)).normalize().lerp(V3(0,0,-1),e).normalize();LC.up.set(0,1,0);LC.lookAt(LC.position.clone().add(dir));LC.rotateZ(mix(.07,0,E(b/4)));LC.updateMatrixWorld();
 cam.fov=34;cam.near=.05;cam.far=1600;cam.quaternion.copy(RP.quaternion).multiply(LC.quaternion);cam.position.copy(LC.position).applyQuaternion(RP.quaternion).add(RP.position);cam.updateProjectionMatrix();cam.updateMatrixWorld();RP.visible=true;OP.rigAt(t,b,LC);
 PW.dof.ssao=.85*(1-E((b-4.4)/1.2));const f=E((b-5.0)/2.5),ds=Math.max(2.4,LC.position.length()-.1),D0=RO.MAP[2];PW.dof.maxCoc=mix(7,30,E((b-2.6)/1.8));PW.dof.focus=1/mix(1/ds,1/D0,f);PW.dof.aper=mix(14,120,E((b-2.6)/1.8));const o=E((b-5.2)/2.2);PW.bloom.strength=mix(.32*flick,.14,o);PW.bloom.threshold=mix(1.1,1.4,o);PW.vig.uniforms.amt.value=.5;PW.vig.uniforms.sat.value=1;PW.vig.uniforms.fade.value=E((b+.4)/.8);
 U.uT.value=t;U.uB1.value=b_;U.uFar.value=1;U.uNight.value=0;U.uMk.value=0;U.uPool.value=mix(0,1,E((b-2.4)/6));sky.visible=false;sun.castShadow=false;sun.position.set(-70,60,30);sun.target.position.set(0,0,0);sun.color.copy(kSun(0));sun.intensity=kInt(0)*mix(.06,1,E((b-3.6)/4));Wd.environmentIntensity=mix(.12,kEnv(0),E((b-4.6)/2.6));hemi.intensity=.6*E((b-4)/3);hemi.color.copy(kHs(0));hemi.groundColor.copy(kHg(0));Wd.fog.near=500;Wd.fog.far=1600;Wd.fog.color.copy(FAR);MK.upd(b,t,{d:999,hide:1},cam);LF.upd(b,t,{d:999,hide:1},cam);C.upd(0,0,cam,b,1);PW.composer.render()};
const title=(b,t)=>{const u=(b-TB)*1.6,e=OP.titleAt(t,u,cam),flick=1+.05*Math.sin(t*9)+.04*Math.sin(t*15.3);PT.dof.focus=mix(3.2,9.3,e);PT.dof.aper=12;PT.dof.maxCoc=7;PT.bloom.strength=.22*flick;PT.bloom.threshold=1.2;PT.vig.uniforms.amt.value=.45;PT.vig.uniforms.sat.value=.95;PT.vig.uniforms.fade.value=1-E((u-6.0)/1.0);PT.composer.render()};
window.op=b=>{b<TB?opening(b,b*BT+T0):title(b,b*BT+T0);return R.domElement.toDataURL('image/jpeg',.92)};
window.view=(v,t=10)=>{shoot(v,t);return R.domElement.toDataURL('image/jpeg',.92)};
window.setIns=C.setIns;
// names on the whole map
const tags=[];{const w=RO.MAP[4]*D,rt=V3(Math.cos(w),0,-Math.sin(w)),dn=V3(Math.sin(w),0,Math.cos(w));const LB={qutub:[-120,86],lotus:[104,84],humayun:[128,44],aksh:[136,8],red:[110,-66],jama:[-96,-84],gate:[-118,-22]};
 for(const s of ST){const [a,b]=LB[s.k],pos=rt.clone().multiplyScalar(a).addScaledVector(dn,b),cv=document.createElement('canvas');cv.width=1024;cv.height=128;const g=cv.getContext('2d');g.textAlign='center';g.textBaseline='middle';if(0){g.font='700 66px Cz';g.letterSpacing='6px';const w_=g.measureText(s.n[0]).width+70;g.filter='blur(9px)';g.fillStyle='rgba(20,10,4,.80)';g.fillRect(512-w_/2,18,w_,92);g.filter='none'}g.fillStyle='#ffe2a8';g.shadowColor='#000';g.letterSpacing='6px';g.font='700 66px Cz';g.shadowColor='rgba(12,6,2,1)';for(const q of [46,46,30,30,14,14,6])g.shadowBlur=q,g.fillText(s.n[0],512,66);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const mt=()=>new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(136,17).rotateX(-PI/2),mt());m.material.map=t;m.position.copy(pos).setY(.5);m.rotation.y=w;m.renderOrder=6;const d=new THREE.Mesh(new THREE.CircleGeometry(2,24).rotateX(-PI/2),mt());d.material.color.set('#ffc36a').multiplyScalar(1.4);d.position.set(s.x,.5,s.z);d.renderOrder=6;
  const e=pos.clone().addScaledVector(dn,b<s.x*Math.sin(w)+s.z*Math.cos(w)?5.6:-5.6),q=V3(s.x,0,s.z),L=e.distanceTo(q),l=new THREE.Mesh(new THREE.PlaneGeometry(.6,L).rotateX(-PI/2),mt());l.material.color.set('#e0a850');l.position.copy(e).lerp(q,.5).setY(.45);l.rotation.y=Math.atan2(q.x-e.x,q.z-e.z);l.renderOrder=5;Wd.add(m,d,l);tags.push(m,d,l);m.visible=d.visible=l.visible=false}}
const tagsAt=b=>{const o=E((b-7.6)/.8)*(1-E((b-9.55)/.35));tags.forEach(m=>{m.visible=o>.01;m.material.opacity=o})};
const LD=.62,LN=RO.LN;
const one=(b,t,seg)=>{tagsAt(b);if(b<8)return opening(b,t);if(b>=TB)return title(b,t);const v=PATH(b,seg);C.setIns(...v.ins);shoot(v,t)};
const CV=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},cA=CV(),cB=CV(),cO=CV(),cT=CV(),gA=cA.getContext('2d',{willReadFrequently:true}),gB=cB.getContext('2d',{willReadFrequently:true}),gO=cO.getContext('2d',{willReadFrequently:true}),gT=cT.getContext('2d');
const CUTS=ST.flatMap(s=>s.L.reduce((p,q)=>(p.push(p[p.length-1]+q),p),[s.a])).concat([TB]);
// how many sub-frames a frame needs, from how far the picture moves while the shutter is open (108 degrees: crisp, with natural blur)
const need=b=>{if(b<4.6)return 2;if(b<5.6)return 3;if(b<8)return 6;if(b>=TB)return b<TB+3?4:2;if(LN.some(l=>Math.abs(b-l)<LD/2+.04))return 8;if(b<LN[0])return 1;const Q=b=>{const v=PATH(b);return[v.x+v.d*Math.sin(v.w*D)*Math.cos(v.p*D),v.y+v.d*Math.sin(v.p*D),v.z+v.d*Math.cos(v.w*D)*Math.cos(v.p*D),v.x,v.y,v.z,v.d]},A=Q(b),Z=Q(b+.3/24/BT),mv=Math.max(Math.hypot(A[0]-Z[0],A[1]-Z[1],A[2]-Z[2]),Math.hypot(A[3]-Z[3],A[4]-Z[4],A[5]-Z[5]))/A[6]*1766;if([[28.8,31],[41.8,44.2],[60,62.4]].some(([p,q])=>b>p&&b<q))return cl(Math.ceil(mv/6),5,14);return PATH(b).cut?(mv>9?cl(Math.ceil(mv/4),3,6):mv>4?2:1):cl(Math.ceil(mv/6),1,14)};
window.need=t=>need(BEAT(t));
window.at=(sc,t,ns)=>{const b0=BEAT(t);let N=ns||(q.get('mb')?need(b0):1);if(b0<8&&N>1)N=Math.ceil(N*8/OPB);if(CUTS.some(c=>c>b0&&c<b0+1/80/BT))N=1;let acc=null;
 for(let i=0;i<N;i++){for(const d of [PW.dof,PT.dof]){d.nG=N>2?Math.max(9,Math.ceil(40/N)):28;d.nA=N>2?Math.max(4,Math.ceil(18/N)):12}window.FRZ=i>0&&LN.every(l=>Math.abs(b0-l)>LD/2+.1);PW.dof.jit=PT.dof.jit=i*1.618;const tt=t+i/N/80,b=BEAT(tt),li=LN.findIndex(l=>Math.abs(b-l)<LD/2);let src=R.domElement;
  if(li>=0){const k=(b-LN[li])/LD+.5;one(b,tt,li);gA.drawImage(R.domElement,0,0);one(b,tt,li+1);gB.drawImage(R.domElement,0,0);const a=gA.getImageData(0,0,W,H).data,d=gB.getImageData(0,0,W,H).data,o=gO.createImageData(W,H),z=o.data,Rr=H*.66,X=li?mix(W+Rr*1.05,-Rr*1.05,k):mix(-Rr*1.05,W+Rr*1.05,k),Y=H*(.5+.1*(k-.5));
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4,dx=x-X,dy=y-Y,r2=Math.sqrt(dx*dx+dy*dy)/Rr;if(r2<1){const m=.62+.30*r2*r2-.25*Math.pow(r2,9);let u=cl(X+dx*m+(W/2-X)*.12|0,0,W-1),v=cl(Y+dy*m|0,0,H-1);const e=(v*W+u)*4,rim=Math.pow(r2,14),hl=Math.max(0,-(dx*.6+dy*.8)/(r2*Rr+1))*rim*1.1,g=1+.22*(1-r2)-.62*Math.pow(r2,34);z[p]=d[e]*g+hl*210;z[p+1]=d[e+1]*g+hl*160;z[p+2]=d[e+2]*g+hl*95}else{const nw=li?x>X:x<X,s_=nw?d:a,sh=1-.55*Math.exp(-(r2-1)*22);z[p]=s_[p]*sh;z[p+1]=s_[p+1]*sh;z[p+2]=s_[p+2]*sh}z[p+3]=255}
   gT.putImageData(o,0,0);src=cT}else one(b,tt);
  window.FRZ=0;if(N==1){gO.drawImage(src,0,0);return cO.toDataURL('image/jpeg',.97)}
  gA.drawImage(src,0,0);const a=gA.getImageData(0,0,W,H).data;acc||(acc=new Float32Array(W*H*3));for(let p=0,k=0;p<a.length;p+=4){acc[k++]+=a[p]*a[p];acc[k++]+=a[p+1]*a[p+1];acc[k++]+=a[p+2]*a[p+2]}}
 const o=gO.createImageData(W,H),z=o.data;for(let p=0,k=0;p<z.length;p+=4){z[p]=Math.sqrt(acc[k++]/N);z[p+1]=Math.sqrt(acc[k++]/N);z[p+2]=Math.sqrt(acc[k++]/N);z[p+3]=255}gO.putImageData(o,0,0);return cO.toDataURL('image/jpeg',.97)};
// four corners in the picture of a name plate lying on the ground: used by the caption step
window.PLATE=(t,PL)=>{const v=PATH(BEAT(t)),px=v.x+v.d*Math.sin(v.w*D)*Math.cos(v.p*D),pz=v.z+v.d*Math.cos(v.w*D)*Math.cos(v.p*D),py=Math.max(.03,v.y+v.d*Math.sin(v.p*D));cam.position.set(px,py,pz);cam.up.set(0,1,0);cam.lookAt(v.x,v.y,v.z);if(v.roll)cam.rotateZ(v.roll);cam.fov=v.fov||34;cam.near=.01;cam.updateProjectionMatrix();cam.updateMatrixWorld();return PL.map(([x,z,yaw,hw,hd,y=.02])=>{const a=yaw*D;return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([u,w])=>{const p=V3(x+u*Math.cos(a)+w*Math.sin(a),y,z-u*Math.sin(a)+w*Math.cos(a)),dd=-p.clone().applyMatrix4(cam.matrixWorldInverse).z;p.project(cam);return[(p.x+1)/2*1920,(1-p.y)/2*1080,dd].map(k=>+k.toFixed(3))})})};
window.prof=(b,n)=>{const v=PATH(b);C.setIns(...v.ins);shoot(v,10);const t0=performance.now(),G=R.getContext(),px=new Uint8Array(4);for(let i=0;i<n;i++){shoot(v,10+i*.02);G.readPixels(0,0,1,1,G.RGBA,G.UNSIGNED_BYTE,px)}return Math.round((performance.now()-t0)/n)};window.dbg={RO,LF,R,PW,U,C,ST,cam,MK,sun};window.ready=1;
