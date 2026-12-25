// Qutub Minar, 72.5 m: five fluted storeys, four carved balconies; mosque screen, iron pillar and Alai Darwaza around it.
import * as THREE from 'three';
import {PI,D,V3,cl,E,mix,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm,canvas,tex} from './kit.js';
import {M,worn} from './mats.js';
import {pair,courses,band,streaks} from './carve.js';
export const arch=(w,h,s=0)=>{// pointed arch outline: width w, springing at h-0.62w, apex at h; returned as points from left foot to right foot
 const p=[[-w/2,0]],ys=Math.max(.05,h-w*.72);for(let i=0;i<=10;i++){const u=i/10;p.push([-w/2*Math.cos(u*PI/2*.92)*(1-.08*u*u),ys+(h-ys)*(Math.sin(u*PI/2*.92)*.88+.12*u*u*u*u)])}p[p.length-1]=[0,h];const q=p.slice(0,-1).reverse().map(a=>[-a[0],a[1]]);return p.concat(q)};
export const archWall=(w,h,ho,d,n=1)=>{const s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(a=>new THREE.Vector2(...a)));for(const [x,aw,ah,y=0] of ho)s.holes.push(new THREE.Path(arch(aw,ah).map(a=>new THREE.Vector2(a[0]+x,Math.max(a[1]+y,.001)))));return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)};
export default async function({mk,Wd,WJ,U,ST,C}){
mk('qutub',s=>{const K=new Kit(s.x,s.z),L=8,B=x=>x/L;// L beats from first stone to the drums; times are given in beats
 const land=(a,b)=>({t:B(a),d:B(b-a)});
 const n24=2*PI/24;
 // materials, one quarter of the circumference per picture
 const RED=['#a05a44','#a7614b','#985440','#ad6a53','#a25c46'],BUF=['#c08d6c','#b98465','#c69675','#bd8a6a','#b47e60'],stone=(q,opt={})=>{const [c,h]=q;return worn({map:tex(c,1,opt.w,opt.h),bumpMap:tex(h,0,opt.w,opt.h),bumpScale:opt.b??4,roughness:.86,side:THREE.DoubleSide},.10,.35)};
 const mkM=(w,h,ppm,f,b)=>{const m=stone(pair(Math.round(w*ppm),Math.round(h*ppm),ppm,f),{w,h,b});m.userData.key+='b'+(b??4);return m};
 // y in metres above the foot of the storey -> canvas rows run downwards
 const lay=(H,ppm)=>(y0,y1)=>[(H-y1)*ppm,(y1-y0)*ppm];
 const ST_=[// foot, top of shaft, r0, r1, profile, amplitude, bands [y0,y1,kind], picture density
  {y:.6,H:24.7,r0:7.05,r1:5.55,p:1,a:.085,w:11.1,ppm:120,bands:[[.05,.75,'lace'],[5.6,5.95,'beads'],[5.95,7.35,'vine'],[7.35,7.7,'beads'],[12.0,12.35,'lace'],[12.35,13.95,'vine'],[13.95,14.3,'lace'],[17.9,18.25,'beads'],[18.25,19.75,'vine'],[19.75,20.05,'lace'],[20.05,20.7,'knot'],[20.7,21.0,'lace'],[21.0,22.5,'vine'],[22.5,22.8,'beads'],[23.4,24.05,'lace'],[24.05,24.65,'knot']],col:(r,q,v)=>r()<.52-.2*v?BUF[r()*5|0]:r()<.7?'#b07054':RED[r()*5|0]},
  {y:29.5,H:12.7,r0:5.02,r1:4.28,p:2,a:.07,w:7.95,ppm:120,bands:[[.05,.5,'lace'],[2.5,2.8,'beads'],[2.8,3.95,'vine'],[3.95,4.25,'beads'],[7.4,7.7,'beads'],[7.7,8.85,'vine'],[8.85,9.15,'lace'],[11.6,12.1,'lace'],[12.1,12.65,'knot']],col:(r,q)=>q<.30?(r()<.8?RED[r()*5|0]:'#b07054'):BUF[r()*5|0]},
  {y:45,H:9.9,r0:3.98,r1:3.30,p:3,a:.095,w:6.25,ppm:120,bands:[[.05,.45,'lace'],[4.1,4.4,'beads'],[4.4,5.3,'vine'],[5.3,5.6,'lace'],[8.9,9.35,'lace'],[9.35,9.85,'knot']],col:(r)=>RED[r()*5|0]},
  {y:57.4,H:6.0,r0:2.86,r1:2.55,p:0,a:0,w:4.4,ppm:110,marble:1,bands:[],col:(r)=>['#e6dcc8','#ddd2bc','#efe6d4','#d6c9b0'][r()*4|0]},
  {y:65.1,H:5.5,r0:2.05,r1:1.72,p:0,a:0,w:3.1,ppm:110,marble:1,bands:[],col:(r)=>r()<.5?'#a95640':'#9c4a33'}];
 const rnd=RN(41);
 ST_.forEach((o,j)=>{o.m=mkM(o.w,o.H,o.ppm,(g,b,w,h)=>{const Y=lay(o.H,o.ppm);courses(g,b,0,0,w,h,o.ppm,o.col,rnd,j>2?[.3,.45]:[.30,.46]);
   for(const [a,e,k] of o.bands){const [y,q]=Y(a,e);band(g,b,0,y,w,q,k,j==2?{bg:'#8a4c38',fg:'#a35c45',hi:'#ad684f'}:{bg:'#9a6850',fg:'#b07a5f',hi:'#ba876a'})}
   if(j==3){for(const [a,e,k,c] of [[.0,.9,'','r'],[2.7,3.0,'lace','m'],[3.0,3.9,'vine','m'],[3.9,4.2,'lace','m'],[4.35,4.85,'knot','r'],[5.2,5.55,'lace','m']]){const [y,q]=Y(a,e);if(k)band(g,b,0,y,w,q,k,c=='r'?{}:{bg:'#a99a80',fg:'#e8dec8',hi:'#f6eedd'});else courses(g,b,0,y,w,q,o.ppm,r=>RED[r()*5|0],rnd)}}
   if(j==4){for(const [a,e,k,c] of [[.9,1.7,'arch','m'],[1.75,2.0,'beads','m'],[2.05,2.35,'lace','r'],[3.0,4.5,'arch','m'],[4.6,4.9,'beads','m'],[5.0,5.4,'knot','r']]){const [y,q]=Y(a,e);if(k!='arch'){band(g,b,0,y,w,q,k,c=='r'?{}:{bg:'#a99a80',fg:'#e8dec8',hi:'#f6eedd'});continue}const n=Math.round(w/(q*.42)),p=w/n;g.fillStyle='#e6dcc8';g.fillRect(0,y,w,q);g.fillStyle='#a04e38';b.fillStyle='#3c3c3c';for(const c_ of [g,b])for(let i=0;i<n;i++){c_.beginPath();c_.moveTo(i*p+p*.16,y+q);c_.lineTo(i*p+p*.16,y+q*.45);c_.quadraticCurveTo(i*p+p*.2,y+q*.16,i*p+p*.5,y+q*.05);c_.quadraticCurveTo(i*p+p*.8,y+q*.16,i*p+p*.84,y+q*.45);c_.lineTo(i*p+p*.84,y+q);c_.fill()}}}
   streaks(g,w,h,rnd,j>2?20:60)},j>2?2.5:4)});
 // the fluted wall: every flute is its own strip, so the valleys stay sharp
 const prof=(p,i,x)=>p==0?0:p==2||(p==1&&i%2==0)?Math.sqrt(Math.max(0,1-x*x)):1-Math.abs(x);
 const relief=(o,h)=>{for(const [a,e,k] of o.bands){if(h>a-.10&&h<e+.10){const q=Math.min(h-a+.10,e+.10-h)/.12;return .10*cl(q)*(k=='vine'?1:.75)}}return 0};
 const shaft=(o,am,part)=>{const rows=[];const hs=new Set([0,o.H]);for(let h=0;h<=o.H;h+=1.2)hs.add(h);for(const [a,e] of o.bands)for(const q of [a-.10,a,e,e+.10])if(q>0&&q<o.H)hs.add(q);const Hs=[...hs].sort((a,b)=>a-b),nv=Hs.length-1;const nf=o.p?24:24;for(let i=0;i<nf;i++){const ang=o.p==3||(o.p==1&&i%2==1),cuts=ang?[[-1,0],[0,1]]:[[-1,1]];for(const [x0,x1] of cuts)K.add(grid((u,v)=>{const h=Hs[Math.round(v*nv)],x=mix(x0,x1,u),th=(i+(x+1)/2)*n24,r=mix(o.r0,o.r1,h/o.H),R=r*(1-o.a+o.a*prof(o.p,i,x))+relief(o,h);return[R*Math.sin(th),o.y+h,R*Math.cos(th)]},ang?1:o.p?10:3,nv,(u,v)=>[(i+(mix(x0,x1,u)+1)/2)/24*o.w*4,Hs[Math.round(v*nv)]]),o.m,am)}};
 const steps=[[0,1.6],[2.4,3.5],[4.2,5],[5.5,6.2],[6.5,7.2]],drop=[24,30,24,20,16];
 ST_.forEach((o,j)=>shaft(o,{...land(...steps[j]),from:[0,-0.01,0],s:0,yo:1,p:[0,o.y,0]}));
 // ---- balconies
 const sand=(cols,sd)=>mkM(4,4,90,(g,b,w,h)=>{courses(g,b,0,0,w,h,90,r=>cols[r()*cols.length|0],RN(sd),[.5,1.0],[1.2,2.4]);streaks(g,w,h,RN(sd+1),26)},2.5);
 const DK=sand(['#8c5440','#935a45','#85503c'],51),RS=sand(['#a2614a','#a96851','#9b5b45'],53),PK=sand(['#b5806a','#bb8872','#ad7862'],55),PIT=worn({color:'#4e2b1e',roughness:1},.3,1.5);
 const NT=mkM(1.2,1.2,160,(g,b,w,h)=>{g.fillStyle='#4a2517';g.fillRect(0,0,w,h);b.fillStyle='#383838';b.fillRect(0,0,w,h);for(let j=-1;j<9;j++)for(let i=-1;i<8;i++){const x=(i+(j%2?.5:0))*w/7,y=j*h/8;for(const [c,f,k] of [[g,'#8a5038',.052],[b,'#c0c0c0',.052],[g,'#54291a',.03],[b,'#303030',.03]]){c.fillStyle=f;c.beginPath();for(let q=0;q<4;q++){const a=q*PI/2;c.lineTo(x+w*k*1.25*Math.cos(a),y+h*k*1.45*Math.sin(a))}c.fill()}}},3);
 const cusp=(w,h)=>{const p=[[-w/2,0],[-w/2,h*.55]];const c=[[-.5,.55],[-.36,.76],[-.17,.9],[0,1]];for(let i=0;i<3;i++){const a=c[i],b=c[i+1];for(let k=1;k<=4;k++){const u=k/4,bx=Math.sin(u*PI)*.055;p.push([(mix(a[0],b[0],u)-bx*.8)*w,(mix(a[1],b[1],u)+bx*.5)*h])}}const q=p.slice(0,-1).reverse().map(a=>[-a[0],a[1]]);return p.concat(q)};
 const ring=(g,i,n,r,y,m,am,off=0)=>K.add(g.clone().translate(0,0,r).rotateY((i+off)/n*2*PI).translate(0,y,0),m,am);
 const lobes=(r,a,x)=>r*(1+a*(Math.sqrt(Math.max(0,1-x*x*.9))-.6));// scalloped outline
 const roll=(r,y,h,a,m,am,pr)=>{for(let i=0;i<24;i++)K.add(grid((u,v)=>{const x=u*2-1,th=(i+u)*n24,q=pr(v),R=lobes(r+q[0],a,x);return[R*Math.sin(th),y+q[1]*h,R*Math.cos(th)]},8,pr.n||6,(u,v)=>[(i+u)/24*2*PI*r,y+v*h]),m,am)};
 const torus=q=>{const f=v=>[q*Math.sin(v*PI),v];f.n=6;return f},cove=(d)=>{const f=v=>[d*v*v,v];f.n=5;return f};
 const balcony=(y,H,r0,r1,[a,b],full=1,par=.95)=>{const T=(u0,u1,o={})=>({t:B(mix(a,b,u0)),d:B((b-a)*(u1-u0)),s:.55,p:[0,y,0],...o});const w=2*PI*r1/24;const base={t:B(a),d:B(b-a),s:0,yo:1,p:[0,y-.05,0]};
  // core that carries it all
  K.add(lathe([[r0*.93,y-1.2],[r0*.985,y+.02],[r0*.97,y+.05],[mix(r0,r1,.25),y+H*.30],[mix(r0,r1,.62),y+H*.62],[r1*.93,y+H*.93],[r1*.90,y+H]],72),PIT,base);
  roll(r0*1.0,y,H*.07,.05,RS,base,torus(.16));roll(r0*1.03,y+H*.08,H*.07,.05,DK,base,torus(.20));
  // two rows of small hanging brackets
  const rows=full?[[.17,.13,.12,.10],[.31,.14,.30,.13]]:[[.18,.24,.15,.13],[.46,.26,.45,.17]];
  for(const [u,hh,k,pr] of rows){const R=mix(r0,r1,k+.10),n=72,bw=2*PI*R/n,h=H*hh;const g=new THREE.BufferGeometry(),W=bw*.47,d=pr*1.7+.10,P=[[-W,h,-.10],[W,h,-.10],[0,h,d],[0,0,-.16],[-W*.55,h*.42,-.12],[W*.55,h*.42,-.12],[0,h*.42,d*.30]];const v=[],t=(...q)=>q.forEach(i=>v.push(...P[i]));t(0,4,6);t(0,6,2);t(2,6,5);t(2,5,1);t(4,3,6);t(6,3,5);t(0,2,1);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();for(let i=0;i<n;i++)ring(g,i,n,R,y+H*u,i%3==1?RS:DK,base,.5);
   roll(R+.04,y+H*(u+hh)-.02,.10*H/3.5+.03,.03,DK,base,torus(.10))}
  if(full){const y2=y+H*.46,h2=H*.42,rn=mix(r0,r1,.80),wn=2*PI*rn/24;// tall cusped niches with honeycomb backs, carved piers between them
   const s=new THREE.Shape([[-wn/2,0],[wn/2,0],[wn/2,h2],[-wn/2,h2]].map(q=>new THREE.Vector2(...q)));s.holes.push(new THREE.Path(cusp(wn*.66,h2*.82).map(q=>new THREE.Vector2(q[0],q[1]+h2*.07))));const fr=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:1,curveSegments:4});
   const bk=grid((u,v)=>{const a=(u-.5)*PI;return[wn*.40*Math.sin(a),v*h2*.92+h2*.02,.10-.46*Math.cos(a)]},8,3,(u,v)=>[u*1.5,v*h2]);
   const pier=[box(.17*wn,h2*.96,.18,0,h2*.05,.17),box(.24*wn,h2*.10,.26,0,h2*.88,.17),box(.24*wn,h2*.08,.26,0,h2*.36,.17),box(.11*wn,h2*.5,.10,0,h2*.38,.30)];const pt=lathe([[0,-h2*.17],[.045*wn,-h2*.13],[.095*wn,-h2*.06],[.06*wn,-h2*.02],[.12*wn,h2*.04]],10).translate(0,0,.17);
   for(let i=0;i<24;i++){ring(fr,i,24,rn+.10,y2,DK,base);ring(bk,i,24,rn+.06,y2,NT,base);pier.forEach((q,k)=>ring(q,i,24,rn+.06,y2,k==3?DK:RS,base,.5));ring(pt,i,24,rn+.06,y2,RS,base,.5)}}
  roll(mix(r0,r1,.90),y+H*.87,H*.06,.045,RS,base,cove(.18));roll(r1,y+H*.93,H*.075,.05,PK,base,torus(.12));
  K.add(lathe([[r1*1.02,y+H*.985],[r1*1.02,y+H+.02],[r0*.6,y+H+.02]],72),PK,base);
  // parapet: low slabs pierced with trefoils, posts with round heads
  if(par){const wp=2*PI*r1/24*.98,sp=new THREE.Shape([[-wp/2,0],[wp/2,0],[wp/2,par*.72],[-wp/2,par*.72]].map(q=>new THREE.Vector2(...q)));for(const [x,z,r] of [[-wp*.2,.34,.10],[wp*.2,.34,.10],[0,.34,.10],[0,.50,.08]]){const h=new THREE.Path();h.absellipse(x*1.1,z*par,wp*r*.75,par*r*1.05,0,2*PI,true);sp.holes.push(h)}const pg=new THREE.ExtrudeGeometry(sp,{depth:.10,bevelEnabled:false,curveSegments:6});const post=[box(.17,par*.92,.17,0,0,.05),dome(.11,.16,10,0,par*.92,.05)];
   for(let i=0;i<24;i++){const am={t:B(mix(a,b,.55)+.012*i),d:B((b-a)*.45),s:0,p:[r1*Math.sin(i*n24),y+H,r1*Math.cos(i*n24)]};ring(pg,i,24,r1*1.0,y+H,PK,am);post.forEach(q=>ring(q,i,24,r1*1.0,y+H,PK,am,.5))}}};
 balcony(25.3,4.2,5.45,6.75,[1.6,2.5]);balcony(42.2,2.8,4.20,5.25,[3.5,4.25]);balcony(54.9,2.5,3.22,4.15,[5,5.5]);balcony(63.4,1.7,2.55,3.25,[6.2,6.55],0,.7);balcony(70.6,1.3,1.70,2.25,[7.2,7.6],0,0);
 {const am={t:B(7.35),d:B(.62),s:0,p:[0,71.9,0],ov:1},IR=M.stoneD;for(let i=0;i<24;i++)K.add(cyl(.025,.025,1.05,5,2.1*Math.sin(i*n24),71.9,2.1*Math.cos(i*n24)),IR,am);for(const h of [72.35,72.95])K.add(new THREE.TorusGeometry(2.1,.035,5,40).rotateX(PI/2).translate(0,h,0),IR,am);K.add(cyl(1.4,1.55,.7,24,0,71.9,0),PK,am);K.add(bar([[0,72.5,0],[0,74.3,0]],.05),M.brass,am)}
 // plinth, steps, slit windows
 const RUB=mkM(8,8,70,(g,b,w,h)=>{courses(g,b,0,0,w,h,70,r=>['#7d6a58','#8a7663','#6f5d4d','#94806c','#7a5a49'][r()*5|0],RN(18),[.14,.34],[.18,.6]);streaks(g,w,h,RN(19),40)},5),OLD=mkM(4,4,100,(g,b,w,h)=>{courses(g,b,0,0,w,h,100,r=>['#85786a','#91836f','#7b6d5e','#8c7a68'][r()*4|0],RN(28),[.3,.5],[.8,1.7]);streaks(g,w,h,RN(29),40)},2);
 K.add(cyl(8.6,8.9,.35,48),OLD,{...land(-.01,.6),from:[0,-2,0]});K.add(cyl(7.7,7.8,.62,48),OLD,{...land(-.01,.6),from:[0,-2,0]});
 for(const [h,a] of [[9,.55],[16,2.65],[33,.6],[38,3.7],[49,.4],[60,.9]]){const o=ST_.find(q=>h>=q.y&&h<q.y+q.H)||ST_[0],r=mix(o.r0,o.r1,(h-o.y)/o.H);K.add(box(.22,1.5,.5,0,0,0).translate(0,h,r-.12).rotateY(a),PIT,{...land(steps[ST_.indexOf(o)][1]-.1,steps[ST_.indexOf(o)][1]+.1),s:0,p:[0,h,0]})}
 {// lawns and stone paths of the monument park
  const GR=worn({color:'#5b6a35',roughness:.95},.45,.35),g=grid((u,v)=>{const a=u*2*PI,r=v*(104+22*Math.sin(3*a+1)+13*Math.sin(5*a+2)+7*Math.sin(9*a));return[r*Math.cos(a)+4,.06,r*Math.sin(a)-10]},96,6),am={t:B(-.2),d:B(2.4),s:0,p:[4,0,-10],from:[0,0,0]};K.add(g,GR,am);const st=[[-31,-37,64,72,.16],[10,20,46,16,.14],[2,44,7,60,.13],[-2,-4,30,30,.15],[34,-10,5,70,.12]];for(const [x,z,w,d,y] of st)K.add(uvm(new THREE.BoxGeometry(w,.08,d).rotateY(7*D)).translate(...(([X,Z])=>[X,y,Z])([x*Math.cos(7*D)+z*Math.sin(7*D),-x*Math.sin(7*D)+z*Math.cos(7*D)])),OLD,am)}
 // ---- around it, from the drums on (k 1 is the drum entry, so these grow just before it)
 const SC=mkM(6,6,90,(g,b,w,h)=>{courses(g,b,0,0,w,h,90,(r)=>r()<.35?BUF[r()*5|0]:['#a5583f','#b06a4e','#96492f'][r()*3|0],RN(8));for(const y of [.6,3.6])band(g,b,0,y*90,w,60,'vine');band(g,b,0,2.1*90,w,30,'lace');streaks(g,w,h,RN(9),50)},3);
 const RT=7*D,pt=(x,z)=>[x*Math.cos(RT)+z*Math.sin(RT),-x*Math.sin(RT)+z*Math.cos(RT)],put=(g,x,z,m,a,ry=0)=>{const [X,Z]=pt(x,z);K.add(uvm(g.rotateY(ry+RT)).translate(X,0,Z),m,{s:0,yo:1,p:[X,0,Z],...a})};
 // colonnade of the mosque court
 const col=(x0,z0,x1,z1,n,t)=>{for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),z=mix(z0,z1,i/n),a=land(t+i*.05,t+i*.05+.5);put(cyl(.28,.34,3.6,8),x,z,OLD,a);put(box(.95,.35,.95,0,3.6,0),x,z,OLD,a)}};
 for(const k of [0,1,2]){col(-55,-64+k*3.6,-6,-64+k*3.6,14,4.5);col(-5-k*3.6,-60,-5-k*3.6,-12,13,4.9);col(-55,-16+k*3.6,-6,-16+k*3.6,14,5.2)}
 for(const [x,z,w,d] of [[-31,-60.4,52,9],[-8.6,-36,9,46],[-31,-12.4,52,9]])put(box(w,.55,d,0,3.95,0),x,z,OLD,land(6,6.7));put(dome(3.2,2.4,56,0,4.5,0),-8.6,-37,OLD,land(6.4,7));
 // the great arched screen
 const scr=(z,h,ho,w,t)=>{const g=archWall(w,h,ho,2.4).rotateY(PI/2);put(g,-58,z,SC,land(t,t+1))};scr(-38,17.5,[[0,6.8,15.6]],11.5,5.4);scr(-48.5,11.5,[[0,3.6,8.4]],7.6,5.8);scr(-27.5,11.5,[[0,3.6,8.4]],7.6,5.8);scr(-57,9.5,[[0,3.4,7.4]],7,6.2);scr(-19,7,[[0,3.4,5.9]],7,6.2);
 K.add(lathe([[.24,0],[.215,2],[.18,5.9],[.24,6.0],[.20,6.15],[.27,6.35],[.2,6.5],[.24,6.7],[.24,7.1],[0,7.1]],20).translate(...(([x,z])=>[x,.6,z])(pt(-48,-38))),worn({color:'#2b2624',roughness:.42,metalness:.75},.2,1),{...land(5.4,6.4),from:[0,-9,0]});{const [x,z]=pt(-48,-38);K.add(box(3,.6,3,x,0,z,RT),OLD,land(5,5.6))}
 // Alai Darwaza: red cube, white inlay, low dome
 const AD=mkM(17,12,80,(g,b,w,h)=>{const p=80;courses(g,b,0,0,w,h,p,r=>RED[r()*5|0],RN(5));const W='#e6d9c2';for(const y of [0,5.4,11.2])band(g,b,0,y*p,w,.7*p,'lace',{bg:'#8a3d28',fg:W,hi:W});for(const s of [0,1])for(let r=0;r<2;r++)for(let i=0;i<2;i++){const x=(s?11.4:.9)*p+i*2.4*p,y=(1.1+r*5.3)*p;g.strokeStyle=W;g.lineWidth=8;g.strokeRect(x,y,2.05*p,3.8*p);g.fillStyle='#5f2818';g.beginPath();g.moveTo(x+.35*p,y+3.5*p);g.lineTo(x+.35*p,y+1.4*p);g.quadraticCurveTo(x+.5*p,y+.6*p,x+1.02*p,y+.35*p);g.quadraticCurveTo(x+1.55*p,y+.6*p,x+1.7*p,y+1.4*p);g.lineTo(x+1.7*p,y+3.5*p);g.fill();g.stroke()}g.strokeStyle=W;g.lineWidth=12;g.strokeRect(5.9*p,1.4*p,5.2*p,10.6*p)},3);
 {const t=land(4.6,5.8);for(let i=0;i<4;i++){const g=archWall(17,12,[[0,3.6,8.6]],1.6).translate(0,0,7.7);const p=g.attributes.position,u=new Float32Array(p.count*2);for(let k=0;k<p.count;k++){u[2*k]=p.getX(k)+8.5;u[2*k+1]=p.getY(k)}g.setAttribute('uv',new THREE.BufferAttribute(u,2));const [X,Z]=pt(23,24);K.add(g.rotateY(i*PI/2+RT).translate(X,.8,Z),AD,{...t,s:0,yo:1,p:[X,0,Z]})}put(box(19,.8,19),23,24,RS,land(4.2,4.8));put(box(16.6,.6,16.6,0,12.8,0),23,24,RS,t);put(cyl(6.9,7.3,1.4,8,0,13.3,0),23,24,RS,land(5.4,6));put(dome(6.7,4.2,96,0,14.6,0,.05),23,24,M.cream,land(5.6,6.4));put(cyl(.25,.5,1.1,8,0,18.8,0),23,24,RS,land(6,6.5))}
 {const t=land(5.4,6.4);put(box(7.4,7,7.4,0,.6,0),42,24,SC,t);put(cyl(3.3,3.5,1.6,8,0,7.6,0),42,24,RS,t);put(dome(3.5,4,72,0,9.1,0,.09,.06),42,24,M.white,t);put(box(8.6,.4,8.6,0,7.3,0),42,24,RS,t)}
 // Alai Minar, the unfinished tower: a fluted rubble stump
 {const [X,Z]=pt(-10,-153);const g=grid((u,v)=>{const a=u*2*PI,r=mix(10.2,8.6,v)*(1-.05*Math.abs(Math.sin(a*12)));return[r*Math.sin(a),v*(24.5+.9*Math.sin(a*3)+.6*Math.sin(a*7)),r*Math.cos(a)]},96,12,(u,v)=>[u*62,v*24]);K.add(g.translate(X,0,Z),RUB,{...land(6,7.4),s:0,yo:1,p:[X,0,Z]});K.add(dome(9,1.2,24,X,23.5,Z),RUB,{...land(6.6,7.4),s:0,yo:1,p:[X,0,Z]})}
 K.done(Wd);return{K,len:L,pre:0}})}
