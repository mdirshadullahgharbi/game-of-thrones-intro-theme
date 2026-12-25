// Dubai as it is mapped: ground, sea, 76,000 buildings, roads, metro, bridges, trees. 1 unit = 100 m, north = -z.
import * as THREE from 'three';
import {PI,D,V3,cl,E,mix,RN,NOISE} from './util.js';
export async function makeCity(Wd,Wj,U,buildAt){
const {X0,X1,Z0,Z1}=Wj,ld=async(u,m)=>{const t=await new THREE.TextureLoader().loadAsync(u);t.flipY=false;t.anisotropy=8;t.generateMipmaps=m!==0;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
const [M1,M2]=await Promise.all([ld('map/m1.png'),ld('map/m2.png')]),IN={};
await Promise.all(Object.keys(Wj.ins).map(async k=>{const [a,b]=await Promise.all([ld(`map/i1_${k}.png`),ld(`map/i2_${k}.png`)]);IN[k]={a,b,r:Wj.ins[k]}}));
const G=Object.assign(U,{tM1:{value:M1},tM2:{value:M2},tA1:{value:IN.baa.a},tA2:{value:IN.baa.b},uA:{value:new THREE.Vector3(...IN.baa.r)},tB1:{value:IN.palm.a},tB2:{value:IN.palm.b},uB:{value:new THREE.Vector3(...IN.palm.r)}});
const setIns=(p,q)=>{for(const [n,k] of [['A',p],['B',q]]){const i=IN[k];U['t'+n+'1'].value=i.a;U['t'+n+'2'].value=i.b;U['u'+n].value.set(...i.r)}};
// how far along the Palm grows out of the sea: trunk, then fronds, then the crescent. Same formula in GLSL and JS.
const Pt=[-55.4,90.9],Pe=[-93.7,54.8],PL=Math.hypot(Pe[0]-Pt[0],Pe[1]-Pt[1]),pd=[(Pe[0]-Pt[0])/PL,(Pe[1]-Pt[1])/PL];
const palmT=(x,z)=>{const a=x-Pt[0],b=z-Pt[1],s=a*pd[0]+b*pd[1],l=Math.abs(a*pd[1]-b*pd[0]),c=Math.hypot(s-29,l);if(s<1||c>31||s<14&&l>9)return -1;if(c>21.2)return .62+.36*cl(Math.atan2(l,s-29)/2.6);const q=E((l-2.4)/2.4)*E((s-11)/6),t1=.0068*s+.016*l;return t1+(.2+.012*s+.021*l-t1)*q};
const PG=`float palmT(vec2 p){vec2 a=p-vec2(${Pt[0]},${Pt[1]}),d=vec2(${pd[0].toFixed(5)},${pd[1].toFixed(5)});float s=dot(a,d),l=abs(a.x*d.y-a.y*d.x),c=length(vec2(s-29.,l));if(s<1.||c>31.||(s<14.&&l>9.))return -1.;if(c>21.2)return .62+.36*clamp(atan(l,s-29.)/2.6,0.,1.);float q=smoothstep(0.,1.,(l-2.4)/2.4)*smoothstep(0.,1.,(s-11.)/6.);return mix(.0068*s+.016*l,.2+.012*s+.021*l,q);}`;
const GM=new THREE.MeshStandardMaterial({color:'#fff',roughness:.9});GM.onBeforeCompile=s=>{Object.assign(s.uniforms,G);
s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xz;');
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 wP;uniform sampler2D tM1,tM2,tA1,tA2,tB1,tB2,tMir;uniform vec3 uA,uB;uniform float uT,uFar,uNight,uPalm,uPool,uMk;uniform vec4 uGl;uniform vec2 uGa;uniform mat4 uMM;${NOISE}${PG}
float gW,gRo,gPool,gDeep,gPl,gLt;vec3 gN;
float ins(vec2 u){vec2 e=min(u,1.-u);return smoothstep(.0,.05,min(e.x,e.y));}`)
.replace('#include <color_fragment>',`vec2 uv=(wP-vec2(${X0},${Z0}))/vec2(${X1-X0},${Z1-Z0});vec3 a=texture2D(tM1,uv).rgb,b=texture2D(tM2,uv).rgb;
float w=(a.r*255.-128.)/127.*.8,mj=(b.g*255.-128.)/127.*.6,mn=(b.r*255.-128.)/127.*.6,gr=a.g,wd=a.b,ft=b.b;
{vec2 q=(wP-uA.xy)/uA.z;float k=ins(q);vec3 c=texture2D(tA1,q).rgb,d=texture2D(tA2,q).rgb;if(k>0.){w=mix(w,(c.r*255.-128.)/127.*.8,k);mj=mix(mj,(d.g*255.-128.)/127.*.3,k);mn=mix(mn,(d.r*255.-128.)/127.*.3,k);gr=mix(gr,c.g,k);wd=mix(wd,c.b,k);ft=mix(ft,d.b,k);}}
{vec2 q=(wP-uB.xy)/uB.z;float k=ins(q);vec3 c=texture2D(tB1,q).rgb,d=texture2D(tB2,q).rgb;if(k>0.){w=mix(w,(c.r*255.-128.)/127.*.8,k);mj=mix(mj,(d.g*255.-128.)/127.*.3,k);mn=mix(mn,(d.r*255.-128.)/127.*.3,k);gr=mix(gr,c.g,k);wd=mix(wd,c.b,k);ft=mix(ft,d.b,k);}}
float pt=palmT(wP),emg=0.;if(pt>=0.){pt+=(vn(wP*1.7)-.5)*.045+(vn(wP*6.)-.5)*.02;float k=(uPalm*1.12-pt)/.07;w=max(w,.32-clamp(k,0.,1.)*1.4);emg=(1.-smoothstep(0.,1.6,abs(k-.6)))*step(w,.1);}
float aw=max(fwidth(w),.0015);gW=smoothstep(-aw,aw,w);
float n1=vn(wP*.35),n2=vn(wP*2.1),n3=vn(wP*13.),n4=vn(wP*47.);
float inB=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
vec3 sand=mix(vec3(.47,.33,.185),vec3(.58,.43,.26),n1)*(.86+.2*n2+.1*n3);{float du=vn(vec2(wP.x*.9+wP.y*.5,wP.y*.25-wP.x*.12));sand*=.84+.3*du;}
vec3 urb=mix(vec3(.36,.29,.215),vec3(.46,.385,.30),n2)*(.84+.18*n3+.12*n4);
vec3 g=mix(sand,urb,smoothstep(.08,.45,wd));
g=mix(g,vec3(.66,.545,.385)*(.92+.1*n3),smoothstep(-.42,-.1,w)*(1.-smoothstep(.15,.5,wd)*.5));
vec3 grs=mix(vec3(.085,.115,.04),vec3(.15,.17,.065),n2)*(.75+.35*n3+.2*n4);g=mix(g,grs,smoothstep(.3,.6,gr));
float wr=max(fwidth(mn),.004);float rn=smoothstep(-wr,wr,mn);g=mix(g,vec3(.165,.15,.135)*(.88+.16*n4),rn*.92);
float wj=max(fwidth(mj),.004);float rj=smoothstep(-wj,wj,mj);g=mix(g,vec3(.10,.094,.09)*(.9+.15*n4),rj);g=mix(g,vec3(.5,.45,.36),(1.-smoothstep(.006,.012+wj,abs(mj+.012)))*.5*(1.-uFar));
float fo=clamp(ft*255./127.,0.,1.)*step(ft,.51);g=mix(g,mix(vec3(.34,.27,.19),vec3(.52,.44,.33),h1(floor(wP*3.))),smoothstep(.3,.8,fo)*(.35+.45*uFar)*(1.-gr));
gPool=step(.51,ft)*(1.-uFar);g=mix(g,vec3(.02,.36,.42),gPool);
float de=wd*18.;gDeep=smoothstep(.3,10.,de+n1*1.4);vec3 wc=mix(vec3(.035,.33,.34),vec3(.012,.155,.20),smoothstep(.0,2.2,de+n1*.6));wc=mix(wc,vec3(.006,.052,.085),gDeep);wc*=.86+.2*n2*(1.-uFar);
wc=mix(wc,vec3(.40,.43,.36),(1.-smoothstep(0.,.09,w))*.55*(1.-uFar*.6));
wc*=mix(vec3(1.),vec3(.42,.42,.62),uNight);g=mix(g,wc,gW);g=mix(g,vec3(.78,.67,.47),emg*.85);
g*=mix(vec3(.62,.52,.42),vec3(1.),1.-uFar*.25);{vec2 e=min(uv,1.-uv);float m=min(e.x,e.y);g=mix(vec3(.035,.022,.013),g,smoothstep(0.,.05,m+(n1-.5)*.02)*inB);}
{float r=length(wP-vec2(20.,5.))/300.;g*=mix(.10,1.,uPool)*mix(smoothstep(uPool*1.7+.02,uPool*1.1-.25,r),1.,uPool*uPool);}
gPl=0.;if(uGl.z>0.){vec2 e=wP-uGl.xy;e=vec2(e.x*uGa.x+e.y*uGa.y,-e.x*uGa.y+e.y*uGa.x);vec2 k=abs(e)-uGl.zw;gPl=1.-smoothstep(-.004,.004,max(k.x,k.y));vec2 tl=abs(fract(e/.06)-.5);g=mix(g,vec3(.075,.07,.066)*(1.-.35*smoothstep(.46,.49,max(tl.x,tl.y)))*(.85+.3*n4),gPl);}diffuseColor.rgb=g;gLt=(rj*.55+rn*.30+smoothstep(.25,.7,wd)*.16*h1(floor(wP*2.)))*(1.-gW)*uNight*uFar*inB;`)
.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.56,.20)*gLt*1.3;')
.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.93,.62,rj),mix(.13,.42,uFar),max(gW,gPool));roughnessFactor=mix(roughnessFactor,.3,gPl);')
.replace('#include <normal_fragment_maps>',`{vec2 q=wP*3.2;float nk=1.-smoothstep(.15,.9,fwidth(q.x)+fwidth(q.y)*.35);float t=uT*.55;vec2 rp=vec2(vn(q*2.+t)-vn(q*2.+vec2(.5,0.)+t),vn(q*2.-t)-vn(q*2.+vec2(0.,.5)-t))+.6*vec2(vn(q*7.+t*2.)-vn(q*7.+vec2(.5,0.)+t*2.),vn(q*7.-t*2.)-vn(q*7.+vec2(0.,.5)-t*2.));vec2 sw=vec2(vn(wP*.6+t*.3)-vn(wP*.6+vec2(.4,0.)+t*.3),vn(wP*.6)-vn(wP*.6+vec2(0.,.4)))*.35;
vec3 wn=normalize(vec3((rp.x*nk+sw.x)*.20,1.,(rp.y*nk+sw.y)*.20));vec2 gg=vec2(vn(wP*26.)-vn(wP*26.+vec2(.4,0.)),vn(wP*26.+5.)-vn(wP*26.+vec2(0.,.4)+5.));vec3 gn=normalize(vec3(gg.x*.35*(1.-uFar),1.,gg.y*.35*(1.-uFar)));wn=normalize(mix(gn,wn,gW));gN=wn;normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
.replace('#include <opaque_fragment>',`if(uMk>.004&&max(gW,gPl)>.5){vec4 c=uMM*vec4(wP.x+gN.x*1.2,0.,wP.y+gN.z*1.2,1.);vec2 m=c.xy/c.w;vec3 vd=normalize(vViewPosition);float fr=mix(.03,.16,gPl)+.75*pow(1.-max(dot(vd,normal),0.),4.);if(c.w>0.&&m.x>-.2&&m.x<1.2&&m.y>-.2&&m.y<1.2){vec4 rc=texture2D(tMir,clamp(m,vec2(.004),vec2(.996)));outgoingLight+=rc.rgb*rc.a*fr*uMk;}}
#include <opaque_fragment>`)};
const gp=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0+500,Z1-Z0+500,24,24).rotateX(-PI/2),GM);gp.position.set((X0+X1)/2,0,(Z0+Z1)/2);gp.receiveShadow=true;Wd.add(gp);
// ---- buildings
const buf=await(await fetch('map/b.bin')).arrayBuffer(),{nv,ni,tiles,T}=Wj.b;let o=0;const ta=(C,n)=>{const a=new C(buf,o,n);o+=a.byteLength;return a};
const bp=ta(Float32Array,nv*3),bu=ta(Float32Array,nv),bc=ta(Float32Array,nv*2),bs=ta(Uint8Array,nv*4),bi=ta(Uint32Array,ni);
const HID=[[90.571,-60.216,.05],[69.124,-15.831,.05],[-20.95,38.84,.05],[72.919,-41.64,.05],[74.186,-41.68,.05]];// drawn in marks4.js and life.js instead
const LOW=[[73.532,-41.67,.14],[56.171,-59.807,.045]];// low podium and annex: nothing above this height
const bt=new Float32Array(nv);{let px=1e9,pz=1e9,v=0;for(let i=0;i<nv;i++){const x=bc[i*2],z=bc[i*2+1];if(x!==px||z!==pz){let hid=HID.some(h=>Math.hypot(x-h[0],z-h[1])<h[2])?1:0;const lw=LOW.find(h=>Math.hypot(x-h[0],z-h[1])<.03);if(lw)for(let j=i;j<nv&&bc[j*2]===x&&bc[j*2+1]===z;j++)bp[j*3+1]=Math.min(bp[j*3+1],lw[2]);v=hid?1e6:buildAt(x,z,bs[i*4+2]*2,bs[i*4+1]/255,palmT(x,z));px=x;pz=z}bt[i]=v}}
const RISE=`float rk=clamp((uB1-aT)/.95,0.,1.),ry=rk-1.,re=rk<=0.?-.02:1.+2.15*ry*ry*ry+1.15*ry*ry;transformed.y=rk<=0.?-.05:position.y*max(re,.0);`;
const BM=new THREE.MeshStandardMaterial({color:'#fff',side:THREE.DoubleSide,flatShading:true});
BM.onBeforeCompile=s=>{Object.assign(s.uniforms,G);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aU,aT;attribute vec4 aS;uniform float uB1;varying vec3 bW;varying vec4 bS;varying float bU,bY;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+RISE+'bW=transformed;bS=aS;bU=aU;bY=position.y;');
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 bW;varying vec4 bS;varying float bU,bY;uniform float uNight,uT,uB1,uFar;${NOISE}float gR,gM;vec3 gE;`)
.replace('#include <color_fragment>',`vec3 wn=normalize(cross(dFdx(bW),dFdy(bW)));float roof=step(.6,abs(wn.y)),st=floor(bS.x*255.+.5),sd=floor(bS.y*255.+.5)/255.,H=bS.z*510.,y=bY*100.,u=bU*100.;float r1=h1(vec2(sd*255.,3.)),r2=h1(vec2(sd*255.,7.)),r3=h1(vec2(sd*255.,11.));
float fh=st<.5?3.9:3.4,cw=st<.5?mix(1.6,3.2,r2):mix(3.,4.8,r2);vec2 c=vec2(u/cw,y/fh),f=fract(c),id=floor(c),fw=fwidth(c);float k=1.-smoothstep(.35,1.1,max(fw.x*.7,fw.y));
vec3 wal,win;float wx,wy;gE=vec3(0.);
if(st<.5){win=r1<.34?vec3(.05,.14,.20):r1<.55?vec3(.05,.17,.18):r1<.75?vec3(.085,.10,.115):vec3(.10,.125,.13);wal=mix(vec3(.30,.31,.31),vec3(.5,.47,.42),r3);wx=.07;wy=r2<.5?.12:.24;}
else if(st<1.5){win=mix(vec3(.05,.085,.10),vec3(.07,.075,.07),r2);wal=r1<.3?vec3(.60,.55,.47):r1<.6?vec3(.55,.45,.33):r1<.8?vec3(.42,.41,.40):vec3(.50,.36,.25);wx=.2;wy=.36;}
else if(st<2.5){win=vec3(.05,.06,.065);wal=r1<.4?vec3(.62,.54,.42):r1<.7?vec3(.57,.46,.33):r1<.88?vec3(.62,.60,.55):vec3(.45,.33,.24);wx=.27;wy=.3;}
else if(st<3.5){win=vec3(.05,.055,.055);wal=r1<.45?vec3(.62,.545,.43):r1<.75?vec3(.68,.64,.56):vec3(.55,.44,.31);wx=.33;wy=.32;}
else if(st<4.5){win=vec3(.06,.07,.07);wal=vec3(.66,.6,.48);wx=.4;wy=.34;}
else{win=vec3(.05,.05,.05);wal=mix(vec3(.60,.49,.35),vec3(.66,.58,.46),r1);wx=.33;wy=.33;}
float bay=step(.5,fract(u/(cw*(4.+floor(r3*4.)))+r1))*step(.5,st)*step(st,1.5);wy=mix(wy,.16,bay*.7);
vec2 e=smoothstep(vec2(wx)-fw,vec2(wx)+fw,f)*smoothstep(vec2(wx*.6)-fw,vec2(wx*.6)+fw,1.-f);float wm=smoothstep(wx-fw.x,wx+fw.x,f.x)*smoothstep(wy-fw.y,wy+fw.y,f.y);float mw=(1.-wx)*(1.-wy);wm=mix(mw,wm,k);
wm*=smoothstep(0.,1.5,H*1.-y)*mix(1.,step(.03,fract(y/(fh*18.)+r3)),step(60.,H)*k);
float wr=h1(id+sd*91.);win*=mix(1.,.75+.5*wr,k*.8);wal*=(.88+.18*vn(vec2(u*.05,y*.03)+sd*40.));
vec3 col=mix(wal,win,wm);gR=mix(.82,st<.5?.13:.2,wm);gM=mix(0.,st<.5?.35:.12,wm);
col*=mix(.62,1.,smoothstep(0.,mix(6.,22.,step(40.,H)),y));
if(roof>.5){vec2 q=bW.xz*100.;vec2 aq=fract(q/7.)-.5;float ac=step(.86,h1(floor(q/7.)+sd*9.))*step(max(abs(aq.x),abs(aq.y)),.22)*(1.-smoothstep(.3,1.2,fwidth(q.x)/3.2));vec3 rf=st>4.5?mix(vec3(.33,.145,.075),vec3(.40,.21,.12),r2)*(.85+.25*vn(q*.5)):mix(vec3(.44,.38,.30),vec3(.56,.51,.43),r2);col=rf*(.8+.25*vn(q*.14))*(1.-.35*ac);gR=.9;gM=0.;}
else{float lt=step(1.-(.04+.30*uNight*(st<.5?.75:1.)),h1(id*1.37+sd*57.))*wm;float lm=mix(.06+.4*uNight,1.,k);gE=mix(vec3(1.,.50,.17),vec3(1.,.74,.42),h1(id+3.))*(k>.5?lt:lm*mw*.5)*uNight*.85*(.4+.8*wr);}
col=mix(col,vec3(.62,.44,.24),.10);diffuseColor.rgb=col;`)
.replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;').replace('#include <opaque_fragment>','outgoingLight=clamp(outgoingLight,vec3(0.),vec3(1.5));\n#include <opaque_fragment>')};
const DM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});DM.onBeforeCompile=s=>{s.uniforms.uB1=G.uB1;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aT;uniform float uB1;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+RISE)};
const TL=[];for(const [i,j,tall,vo,n,io,m] of tiles){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(bp.subarray(vo*3,(vo+n)*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(0),3));g.deleteAttribute('normal');g.setAttribute('aU',new THREE.BufferAttribute(bu.subarray(vo,vo+n),1));g.setAttribute('aT',new THREE.BufferAttribute(bt.subarray(vo,vo+n),1));g.setAttribute('aS',new THREE.BufferAttribute(bs.subarray(vo*4,(vo+n)*4),4,true));g.setIndex(new THREE.BufferAttribute(bi.subarray(io,io+m),1));g.computeBoundingSphere();let mt=1e9;for(let q=vo;q<vo+n;q++)mt=Math.min(mt,bt[q]);const me=new THREE.Mesh(g,BM);me.customDepthMaterial=DM;me.castShadow=me.receiveShadow=true;Wd.add(me);TL.push({me,tall,mt,x:X0+(i+.5)*T,z:Z0+(j+.5)*T})}
// ---- main roads
const RJ=await(await fetch('map/roads.json')).json();const RT=new Map();
const strip=(P,hw,y,cls,seed)=>{const n=P.length/2,v=[],a=[],id=[];let L=0;for(let i=0;i<n;i++){const x=P[2*i],z=P[2*i+1],p=Math.max(0,i-1),q=Math.min(n-1,i+1);let dx=P[2*q]-P[2*p],dz=P[2*q+1]-P[2*p+1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(i)L+=Math.hypot(x-P[2*i-2],z-P[2*i-1]);v.push(x+dz*hw,y,z-dx*hw,x-dz*hw,y,z+dx*hw);a.push(L*100,-hw*100,cls,seed,L*100,hw*100,cls,seed);if(i<n-1)id.push(2*i,2*i+1,2*i+2,2*i+2,2*i+1,2*i+3)}return{v,a,id}};
const add=(map,key,s)=>{let g=map.get(key);if(!g)map.set(key,g={v:[],a:[],id:[]});const b=g.v.length/3;for(const x of s.v)g.v.push(x);for(const x of s.a)g.a.push(x);for(const x of s.id)g.id.push(x+b)};
const rn=RN(77),HW=[.085,.07,.06,.05];for(const [c,P] of RJ.roads)add(RT,`${Math.floor(P[0]/18)},${Math.floor(P[1]/18)}`,strip(P,HW[c],.006+.0015*(3-c),c,rn()));
const RM=new THREE.MeshStandardMaterial({color:'#fff',roughness:.75,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});RM.onBeforeCompile=s=>{Object.assign(s.uniforms,G);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aR;varying vec4 rA;varying vec2 rP;').replace('#include <begin_vertex>','#include <begin_vertex>\nrA=aR;rP=position.xz;');
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec4 rA;varying vec2 rP;uniform float uT,uNight,uFar;${NOISE}vec3 gE;`).replace('#include <color_fragment>',`float c=floor(rA.z+.5),hw=c<.5?8.5:c<1.5?7.:c<2.5?6.:5.,ln=c<.5?4.:c<2.5?3.:2.;float v=(rA.y+hw)/(2.*hw)*ln,li=floor(v),lf=fract(v),lw=2.*hw/ln;float fv=fwidth(v),fu=fwidth(rA.x);
vec3 col=vec3(.10,.095,.09)*(.85+.2*vn(rP*40.));float da=(1.-smoothstep(.02,.03+fv,min(lf,1.-lf)))*step(.5,v)*step(v,ln-.5)*step(.5,fract(rA.x/9.));col=mix(col,vec3(.55,.5,.42),da*.8*(1.-smoothstep(1.,4.,fu)));col=mix(col,vec3(.5,.45,.33),(1.-smoothstep(.02,.03+fv,min(v,ln-v)))*.6);
gE=vec3(1.,.55,.2)*.07*uNight;diffuseColor.rgb=col;`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')};
const RL=[];for(const g of RT.values()){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.v,3));const n=new Float32Array(g.v.length);for(let i=1;i<n.length;i+=3)n[i]=1;b.setAttribute('normal',new THREE.BufferAttribute(n,3));b.setAttribute('aR',new THREE.Float32BufferAttribute(g.a,4));b.setIndex(g.id.map((_,i)=>g.id[i]));b.computeBoundingSphere();const m=new THREE.Mesh(b,RM);RM.side=THREE.DoubleSide;m.receiveShadow=true;Wd.add(m);RL.push(m)}
// ---- metro viaduct, monorail and bridges as real slabs
const SL=[new THREE.MeshStandardMaterial({color:'#a8977c',roughness:.8}),new THREE.MeshStandardMaterial({color:'#83786a',roughness:.85})];
const slab=(P,hw,y0,y1,out,pil)=>{const n=P.length/2,E_=out;let L=0,nx=.15;const pt=[];for(let i=0;i<n;i++){const x=P[2*i],z=P[2*i+1],p=Math.max(0,i-1),q=Math.min(n-1,i+1);let dx=P[2*q]-P[2*p],dz=P[2*q+1]-P[2*p+1];const l=Math.hypot(dx,dz)||1;pt.push([x,z,dz/l*hw,-dx/l*hw])}
 const qd=(a,b,c,d)=>E_.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<n-1;i++){const [x,z,a,b]=pt[i],[X,Z,A,B]=pt[i+1],ya=typeof y1=='function'?y1(i/(n-1)):y1,yb=typeof y1=='function'?y1((i+1)/(n-1)):y1,t=y1===y0?0:(typeof y1=='function'?.018:y1-y0);
 qd([x+a,ya,z+b],[X+A,yb,Z+B],[X-A,yb,Z-B],[x-a,ya,z-b]);qd([x+a,ya-t,z+b],[X+A,yb-t,Z+B],[X+A,yb,Z+B],[x+a,ya,z+b]);qd([x-a,ya,z-b],[X-A,yb,Z-B],[X-A,yb-t,Z-B],[x-a,ya-t,z-b]);
 if(pil){const l=Math.hypot(X-x,Z-z);while(nx<L+l){const k=(nx-L)/l,px=x+(X-x)*k,pz=z+(Z-z)*k,r=.011;for(let s=0;s<6;s++){const p=s/6*2*PI,q=(s+1)/6*2*PI;qd([px+r*Math.cos(p),0,pz+r*Math.sin(p)],[px+r*Math.cos(q),0,pz+r*Math.sin(q)],[px+r*Math.cos(q),y0,pz+r*Math.sin(q)],[px+r*Math.cos(p),y0,pz+r*Math.sin(p)])}nx+=.3}L+=l}}};
const flatG=(v,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();m.side=THREE.DoubleSide;const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;Wd.add(o);return o};
{const v=[];for(const [c,f,P] of RJ.rail)if((c=='subway'||c=='monorail')&&f.length&&!f.includes('is_tunnel'))slab(P,.045,.10,.125,v,true);flatG(v,SL[0]);const w=[];for(const [r,P] of RJ.bridge)slab(P,(r+2)/200,.035,.05,w,false);flatG(w,SL[1])}
// ---- trees
const tr=new Float32Array(await(await fetch('map/trees.bin')).arrayBuffer()),rt=RN(5);const lf=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,side:THREE.DoubleSide});
const palmG=(()=>{const v=[],c=[],q=(a,b,d,col)=>{v.push(...a,...b,...d);for(let i=0;i<3;i++)c.push(...col)};for(let s=0;s<5;s++){const p=s/5*2*PI,o=(s+1)/5*2*PI,r=.022,w=[.17,.115,.07];const A=[Math.cos(p)*r,0,Math.sin(p)*r],B=[Math.cos(o)*r,0,Math.sin(o)*r],C=[Math.cos(o)*r*.7,.72,Math.sin(o)*r*.7],D_=[Math.cos(p)*r*.7,.72,Math.sin(p)*r*.7];q(A,B,C,w);q(A,C,D_,w)}
 for(let k=0;k<17;k++){const a=k*2.4,up=.32-.036*k,R=.40+.04*Math.sin(k*3);let pr=[0,.72,0];const n=4,sx=-Math.sin(a),sz=Math.cos(a);for(let j=1;j<=n;j++){const u=j/n,y=.72+up*Math.sin(u*2.4)-.34*u*u*(1-.6*up),P=[Math.cos(a)*R*u,y,Math.sin(a)*R*u],w=.062*Math.sin(PI*Math.min(.98,.18+u*.85)),w0=j==1?.02:.062*Math.sin(PI*Math.min(.98,.18+(u-1/n)*.85)),g=[.05+.03*u,.10+.05*u,.025],h=[.035,.075,.02];
 q(pr,[P[0]+sx*w,P[1]-.045,P[2]+sz*w],P,g);q(pr,[pr[0]+sx*w0,pr[1]-.03,pr[2]+sz*w0],[P[0]+sx*w,P[1]-.045,P[2]+sz*w],h);q(pr,[P[0]-sx*w,P[1]-.045,P[2]-sz*w],P,g);q(pr,[pr[0]-sx*w0,pr[1]-.03,pr[2]-sz*w0],[P[0]-sx*w,P[1]-.045,P[2]-sz*w],h);pr=P}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g})();
const bushG=(()=>{const v=[],c=[],r=RN(9);for(let k=0;k<6;k++){const g=new THREE.IcosahedronGeometry(.2+.08*r(),1),p=g.attributes.position,a=k*2.4,R=k?.17:0,y=.42+.16*r();for(let i=0;i<p.count;i++){const n=1+.22*Math.sin(p.getX(i)*31+p.getY(i)*23+k);v.push(p.getX(i)*n+Math.cos(a)*R,p.getY(i)*n*.85+y,p.getZ(i)*n+Math.sin(a)*R);const l=.6+.5*(p.getY(i)/.28*.5+.5);c.push(.055*l,.095*l,.028*l)}}for(let s=0;s<5;s++){const p=s/5*2*PI,q=(s+1)/5*2*PI,o=.03;v.push(Math.cos(p)*o,0,Math.sin(p)*o,Math.cos(q)*o,0,Math.sin(q)*o,0,.5,0);for(let i=0;i<3;i++)c.push(.12,.08,.05)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g})();
const TM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide});const TP=[[],[]];
for(let i=0;i<tr.length;i+=3){const x=tr[i],z=tr[i+1],pal=tr[i+2]<2?rt()<.8:rt()<.38;TP[pal?0:1].push([x,z,(pal?.13:.10)*(.75+.5*rt()),rt()*6.28,buildAt(x,z,0,rt(),palmT(x,z))])}
const addTree=(x,z,pal,s=1)=>TP[pal?0:1].push([x,z,(pal?.13:.10)*(.8+.4*rt())*s,rt()*6.28,buildAt(x,z,0,rt(),palmT(x,z))]);
const MX=7000,IM=[palmG,bushG].map(g=>{const m=new THREE.InstancedMesh(g,TM,MX);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;Wd.add(m);return m}),O=new THREE.Object3D();
const upd=(cx,cz,cam,b,far)=>{const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const px=cam.position.x,pz=cam.position.z,py=cam.position.y;
 for(const t of TL){const d=Math.hypot(t.x-px,t.z-pz);t.me.visible=b>t.mt&&(t.tall?d<260:d<72+py*1.1&&py<95)}
 for(const m of RL){const s=m.geometry.boundingSphere;m.visible=py<60&&Math.hypot(s.center.x-px,s.center.z-pz)<75+s.radius}
 IM.forEach((m,k)=>{let n=0;const R=16+py*1.2;if(py<40)for(const t of TP[k]){const dx=t[0]-px,dz=t[1]-pz;if(dx*dx+dz*dz>R*R||b<t[4]||n>=MX)continue;const e=E((b-t[4])/.8);O.position.set(t[0],0,t[1]);if(!fr.intersectsSphere(new THREE.Sphere(O.position,.3)))continue;O.rotation.y=t[3];O.scale.setScalar(t[2]*Math.max(.01,e));O.updateMatrix();m.setMatrixAt(n++,O.matrix)}m.count=n;m.instanceMatrix.needsUpdate=true})};
return{upd,setIns,palmT,addTree,gp,GM,BM,PG,TL}}
