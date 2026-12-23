// Surface finishes for the craft scenes: every material gets wear, grain, weave or pores worked out from its own position, and is lit by the set's lamps.
import * as THREE from 'three';
const NZ=`float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.29+n3(p*4.3+3.)*.16;}
uniform vec4 uL[20];uniform float uLa,uMM;varying vec3 vP,vS,vSn;
vec3 lampS(){vec3 n=normalize(vSn),s=vec3(0.);for(int i=0;i<20;i++){vec3 d=uL[i].xyz-vS;float r=dot(d,d);s+=uL[i].w*(max(0.,dot(n,d)/sqrt(r+1e-5))*.75+.25)/(1.+r*110.)*smoothstep(.36,0.,r);}return s*vec3(1.,.47,.16)*uLa;}
vec3 bmp(vec3 n,float h){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-g);}
float fade(float f){float px=length(fwidth(vP))*f;return 1.-smoothstep(.35,1.1,px);}`;
// each kind: H = relief in millimetres, then colour and roughness changes. A = long axis of the grain
const K={
skin:`float a=f3(vP*22.),b=n3(vP*95.),c=n3(vP*640.);H=.5*b*fade(95.)+.22*c*fade(640.)+.9*f3(vP*vec3(60.,130.,60.))*fade(130.);C*=.80+.34*a;C*=mix(vec3(1.),vec3(1.10,.93,.88),smoothstep(.45,.75,n3(vP*31.+4.)));C*=.94+.12*c;rg=.10*(b-.5);`,
cloth:`vec3 w=vP+.035*vec3(n3(vP*9.),n3(vP*8.+5.),n3(vP*9.+9.));float r=1.-abs(2.*n3(w*vec3(16.,7.,16.))-1.),r2=1.-abs(2.*n3(w*vec3(34.,15.,34.)+3.)-1.),t=n3(vP*vec3(900.,260.,900.))*.5+n3(vP*vec3(260.,900.,260.))*.5;H=6.5*r*r+2.2*r2*r2+.35*t*fade(700.);C*=.60+.38*r+.14*r2;C*=.86+.28*t*fade(700.)+.14*(1.-fade(700.));C=mix(C,vec3(dot(C,vec3(.34))),.16*f3(vP*5.));rg=.1;`,
silk:`vec3 w=vP+.03*vec3(n3(vP*9.),n3(vP*8.+5.),n3(vP*9.+9.));float r=1.-abs(2.*n3(w*vec3(18.,6.,18.))-1.),r2=1.-abs(2.*n3(w*vec3(40.,13.,40.)+3.)-1.);H=5.5*r*r+1.8*r2*r2;C*=.62+.42*r+.12*r2;`,
wood:`vec3 g=vP*mix(vec3(1.),vec3(.05),A);float a=f3(g*70.),b=n3(g*260.),k=f3(vP*6.);H=.9*a+.5*b*fade(260.);C*=.50+.62*a+.18*b;C*=.72+.5*k;C=mix(C,C*vec3(.5,.46,.42),smoothstep(.62,.8,n3(g*24.+2.)));rg=.15*(a-.5);`,
clay:`float a=f3(vP*13.),b=n3(vP*210.),l=.5+.5*sin(vP.y*520.+3.*n3(vP*7.));H=.35*l*fade(180.)+.5*b*fade(210.);C*=.62+.55*a;C*=.9+.14*l+.08*b;C=mix(C,vec3(.05,.035,.028),smoothstep(.6,.86,n3(vP*5.+8.))*.55);`,
metal:`float a=f3(vP*14.),b=n3(vP*vec3(340.,40.,340.));H=.12*b*fade(340.);C*=.55+.6*a;C=mix(C,vec3(.16,.10,.055),smoothstep(.6,.9,a)*.22);rg=.18*a+.12*b;`,
plaster:`float a=f3(vP*3.2),b=f3(vP*28.),c=n3(vP*240.),cr=1.-smoothstep(0.,.012,abs(f3(vP*vec3(6.,7.,6.)+3.)-.5));H=3.*b*fade(28.)+.6*c*fade(240.)-2.*cr;C*=.58+.62*a;C*=.82+.26*b+.12*c;C*=1.-.22*cr*step(.62,n3(vP*2.));C=mix(C,C*vec3(.36,.32,.28),smoothstep(.5,.78,n3(vP*vec3(9.,1.1,9.))*.7+n3(vP*vec3(26.,3.,26.))*.3)*.7);`,
earth:`float a=f3(vP*4.),b=f3(vP*34.),c=n3(vP*300.);H=5.*b*fade(34.)+1.2*c*fade(300.);C*=.55+.5*a+.35*b;C*=.85+.3*c;`,
straw:`vec3 g=vP*mix(vec3(1.),vec3(.06),A);float a=n3(g*420.),b=f3(vP*8.);H=1.4*a*fade(420.);C*=.45+.75*a;C*=.7+.5*b;`,
weave:`float a=n3(vP*300.),b=f3(vP*16.);H=.7*a*fade(300.);C*=.62+.5*b+.2*a;`,
food:`float a=n3(vP*150.),b=n3(vP*420.),c=f3(vP*30.);H=.8*a*fade(150.)+.35*b*fade(420.);C*=.72+.34*c+.2*a;`,
flake:`float l=.5+.5*sin(vP.z*620.+9.*n3(vP*70.)),a=n3(vP*260.),c=f3(vP*22.);H=.7*l*fade(110.)+.4*a*fade(260.);C*=.58+.42*l*fade(110.)+.2*(1.-fade(110.))+.35*c;C=mix(C,C*vec3(.55,.38,.24),smoothstep(.55,.85,n3(vP*48.))*.6);`,
fruit:`vec3 q=vP*230.,ip=floor(q),fp=fract(q);float d1=9.,id=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),o=vec3(h3(ip+g),h3(ip+g+17.),h3(ip+g+31.));float d=length(g+o-fp);if(d<d1){d1=d;id=h3(ip+g+5.);}}float k=fade(230.),t=1.-smoothstep(.05,.75,d1);H=2.0*t*k;C*=mix(.80,.48+.62*t,k);C=mix(C,vec3(.62,.36,.16),smoothstep(.55,.95,t)*.55*k*(.4+id));C=mix(C,vec3(.50,.36,.12),smoothstep(.66,.9,n3(vP*30.+5.))*.35);`,
leaf:`float a=f3(vP*18.),v=n3(vP*160.);H=.35*v*fade(160.);C*=.58+.7*a;C=mix(C,C*vec3(1.5,1.25,.7),smoothstep(.6,.85,n3(vP*9.+3.))*.4);`,
paint:`float a=n3(vP*420.),b=f3(vP*7.);H=.25*a*fade(420.);C*=.74+.42*b;C*=.95+.1*a;`,
hair:`float a=n3(vP*vec3(520.,60.,520.));H=.6*a*fade(520.);C*=.45+1.1*a;`,
stone:`float a=f3(vP*11.),b=n3(vP*190.);H=1.6*a+.7*b*fade(190.);C*=.55+.55*a+.25*b;`};
export function finisher(U){
 const f=(kind,color,rough=.75,o={},ax=[0,1,0],k=1)=>{const m=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:0,...o});m.userData.kind=kind;m.onBeforeCompile=s=>{s.uniforms.uL=U.uL;s.uniforms.uLa=U.uLa;s.uniforms.uSI=U.uSI;s.uniforms.uMM=U.uMM;o.patch&&o.patch(s);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uSI;varying vec3 vP,vS,vSn;').replace('#include <project_vertex>',`#include <project_vertex>
{vP=position*${k.toFixed(3)};vec4 q=vec4(transformed,1.);vec3 qn=objectNormal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;qn=mat3(instanceMatrix)*qn;vP+=instanceMatrix[3].xyz*3.7;
#endif
mat4 L=uSI*modelMatrix;vS=(L*q).xyz;vSn=mat3(L)*qn;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+NZ+'\nfloat gH,gR;').replace('#include <color_fragment>',`#include <color_fragment>
{vec3 C=diffuseColor.rgb,A=vec3(${ax.map(v=>v.toFixed(1))});float H=0.,rg=0.;${K[kind]}diffuseColor.rgb=C;gH=H*uMM;gR=rg;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+gR,.08,1.);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=bmp(normal,gH);')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*lampS()*3.4;${kind=='skin'?'{float r=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.5);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.30,.12,.06)*r+diffuseColor.rgb*.075;}':''}`)};
  m.customProgramCacheKey=()=>'fin'+kind+ax+k+(o.pk||'');delete m.patch;delete m.pk;return m};return f}
