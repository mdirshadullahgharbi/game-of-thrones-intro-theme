// Well-known neighbours that appear beside the seven landmarks, on their real footprints (shapes from photos, see SOURCES.md):
// Jumeirah Beach Hotel, Jumeirah Marsa Al Arab, the Stargate domes in Zabeel Park, The Address Downtown.
import * as THREE from 'three';
import {PI,D,V3,cl,E,mix,RN} from './util.js';
import {Kit,box,cyl,lathe,dome,grid,bar,poly,uvm} from './kit.js';
import {M,facade,worn} from './mats.js';
export async function context({Wd,WJ,U,C,ST,palm,bush}){
const WH=worn({color:'#e6e2d8',roughness:.55,emissive:'#d8cfc0',emissiveIntensity:.13},.06,.1);
const kits=[],R=[],reg=(K,t,len)=>{K.done(Wd);K.g.visible=false;kits.push(K);R.push([K,t,len])};
const at=k=>ST.find(s=>s.k==k)?.a??0,cat=P=>{const c=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],0,p[1])),false,'centripetal');c.arcLengthDivisions=400;return u=>{u=cl(u);const p=c.getPointAt(u),t=c.getTangentAt(u);return[p.x,p.z,-t.z,t.x]}};
// ================= Jumeirah Beach Hotel: a breaking wave, 26 floors, 104 m; rises from the north, tail to the south
{const O=[-19.45,42.58],L=p=>[(p[0]-O[0])*100,(p[1]-O[1])*100],cur=cat([[-18.94,41.27],[-18.945,41.6],[-18.985,41.95],[-19.11,42.25],[-19.33,42.55],[-19.60,42.80],[-19.80,43.08],[-19.95,43.40],[-20.025,43.65],[-20.04,43.86]].map(L)),K=new Kit(O[0],O[1]);
 const fc=facade(256,512,9.6,16,(g,w,h)=>{for(let j=0;j<4;j++){const y=j*128,l=g.createLinearGradient(0,y,0,y+128);l.addColorStop(0,'#4f8f97');l.addColorStop(1,'#2f6a76');g.fillStyle=l;g.fillRect(0,y,w,128);g.fillStyle='#e3e2da';g.fillRect(0,y,w,34);g.fillStyle='#a9b5b3';g.fillRect(0,y+34,w,5);g.fillStyle='#c5d0ce';for(let x=0;x<w;x+=64)g.fillRect(x,y,5,128)}},{},(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const r=RN(14);for(let j=0;j<4;j++)for(let i=0;i<4;i++)if(r()<.45){g.fillStyle='#d79a52';g.fillRect(i*64+8,j*128+44,52,80)}},(g,w,h)=>{g.fillStyle='rgb(0,40,110)';g.fillRect(0,0,w,h);g.fillStyle='rgb(0,140,0)';for(let j=0;j<4;j++)g.fillRect(0,j*128,w,40)});
 const H=104,pk=.455,top=u=>u<pk-.02?Math.max(8,96*Math.pow(Math.sin(cl(u/(pk-.02))*PI/2),.8)):u<pk+.02?96:5+91*Math.pow(1-(u-pk-.02)/(1-pk-.02),2.1),hw=u=>6.2+1.2*Math.sin(u*PI);let Lc=295;
 const N=22;for(let j=0;j<N;j++){const u0=j/N,u1=(j+1)/N,a={t:.04+.5*Math.abs((u0+u1)/2-pk)*1.2,d:.32,from:[0,-top((u0+u1)/2)-6,0]};for(const q of [-1,1])K.add(grid((u,v)=>{const w=mix(u0,u1,u),p=cur(w);return[p[0]+q*p[2]*hw(w),v*top(w),p[1]+q*p[3]*hw(w)]},6,1,(u,v)=>{const w=mix(u0,u1,u);return[w*Lc,v*top(w)]}),fc,a);
  // white rim that follows the wave, and the roof
  K.add(grid((u,v)=>{const w=mix(u0,u1,u),p=cur(w),e=(v-.5)*2;return[p[0]+e*p[2]*(hw(w)+.5),top(w)+.2,p[1]+e*p[3]*(hw(w)+.5)]},6,2),M.wht,a);for(const q of [-1,1])K.add(grid((u,v)=>{const w=mix(u0,u1,u),p=cur(w);return[p[0]+q*p[2]*(hw(w)+.5),top(w)-2.6+v*2.8,p[1]+q*p[3]*(hw(w)+.5)]},6,1),M.wht,a);
  for(const q of [-1,1])K.add(grid((u,v)=>{const w=mix(u0,u1,u),p=cur(w);return[p[0]+q*p[2]*(hw(w)+1.4),v*7,p[1]+q*p[3]*(hw(w)+1.4)]},6,1),M.wht,a)}
 for(const [u,q] of [[0,-1],[1,1]]){const p=cur(u);K.add(cyl(hw(u),hw(u),top(u),20,p[0],0,p[1]),M.wht,{t:.3,d:.3,from:[0,-20,0]})}
 // the straight white lift core at the crest, with the two round shafts on the land side
 {const p=cur(pk),A=Math.atan2(p[2],p[3]),a={t:.04,d:.34,from:[0,-H-8,0]};K.add(uvm(box(7.6,H,17)).rotateY(A).translate(p[0],0,p[1]),M.wht,a);K.add(uvm(box(2.2,H-12,17.6)).rotateY(A).translate(p[0],8,p[1]),M.glass,a);const sg=cur(.5)[2]>0?1:-1;for(const e of [-1,1]){const x=p[0]+p[2]*sg*13+p[3]*e*5.2,z=p[1]+p[3]*sg*13-p[2]*e*5.2;K.add(cyl(4.6,4.6,H-5-e*3,28,x,0,z),fc,a);K.add(cyl(5,5,1.6,28,x,H-5-e*3,z),M.wht,a)}for(const e of [-1,1])K.add(cyl(.14,.2,9,6,p[0]+e*2,H,p[1]),M.wht,a)}
 reg(K,()=>at('baa')-2.1,2.2)}
// ================= Jumeirah Marsa Al Arab: 18 white wavy decks stepping up to an oval roof, 76.5 m
{const O=[-21.05,38.72],L=p=>[(p[0]-O[0])*100,(p[1]-O[1])*100],cur=cat([[-22.17,37.70],[-21.95,37.82],[-21.55,38.15],[-21.1,38.52],[-20.78,38.86],[-20.52,39.32],[-20.32,39.62],[-20.13,39.84]].map(L)),K=new Kit(O[0],O[1]);const NF=18,FH=4.15,u0=f=>.40*Math.pow(f/NF,1.55),u1=f=>1-.42*Math.pow(f/NF,.82),hw=(u,f)=>(4+11.5*Math.pow(Math.sin(PI*cl(.06+u*.9)),.7))*(1-.18*f/NF);
 const gl=facade(256,64,16,3,(g,w,h)=>{g.fillStyle='#6d7f82';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#93a19f':'#7f9294';g.fillRect(i*32+2,4,28,h-6);g.fillStyle='#cfc6b2';g.fillRect(i*32,0,3,h)}},{roughness:.25,metalness:.3},(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const r=RN(3);for(let i=0;i<8;i++)if(r()<.6){g.fillStyle='#e0a45c';g.fillRect(i*32+4,6,26,h-10)}});
 for(let f=0;f<NF;f++){const a0=u0(f),a1=u1(f),y=2+f*FH,n=64,a={t:.02+.034*f,d:.3,from:[0,-84,0]};
  // outline: along one side, round the end, back along the other
  const ol=(o)=>{const P=[];for(let k=0;k<=n;k++){const u=mix(a0,a1,k/n),p=cur(u),e=Math.pow(Math.sin(PI*cl(k/n*.96+.02)),.42),w=(hw(u,f)+.9*Math.sin(u*34+f*.55)*(f?1:0)-o)*e;P.push([p,w])}return[...P.map(([p,w])=>[p[0]+p[2]*w,p[1]+p[3]*w]),...P.reverse().map(([p,w])=>[p[0]-p[2]*w,p[1]-p[3]*w])]};const A=ol(0),B=ol(2.3),m=A.length,wall=(Q,y0,y1,uv)=>grid((u,v)=>{const p=Q[Math.round(u*m)%m];return[p[0],mix(y0,y1,v),p[1]]},m,1,uv);
  K.add(poly(A,.45,y+FH-.45),WH,a);K.add(wall(A,y+FH-1,y+FH+1),WH,a);K.add(wall(B,y,y+FH-.4,(u,v)=>[u*520,v*3]),gl,a)}
 {const p=cur(mix(u0(NF),u1(NF),.5)),A=Math.atan2(p[2],p[3]);K.add(lathe([[1,0],[1,.8],[.8,1.5],[0,2]],40).scale(36,1.6,9).rotateY(A-PI*0).translate(p[0],2+NF*FH,p[1]),WH,{t:.66,d:.28,from:[0,-84,0]})}
 reg(K,()=>at('baa')-2.3,2.4)}
// ================= Stargate, Zabeel Park: five white shallow domes on a round-cornered low deck
{const O=[90.57,-60.22],K=new Kit(O[0],O[1]);const rb=worn({color:'#cfcac0',roughness:.6},.1,.15);
 for(const [x,z,r] of [[90.30,-59.65,18],[91.00,-59.82,20],[89.91,-60.26,23.5],[91.04,-60.53,14],[90.38,-60.80,18]]){const X=(x-O[0])*100,Z=(z-O[1])*100,a={t:.1+.01*r,d:.3,s:0,yo:1,p:[X,0,Z]};K.add(uvm(cyl(r+.4,r+.8,2.2,56,X,0,Z)),M.pale,a);K.add(dome(r,r*.46,56,X,2.2,Z),rb,a);for(let i=0;i<12;i++){const q=i/12*2*PI;K.add(bar(Array.from({length:10},(_,k)=>{const w=k/9*PI/2;return[X+Math.cos(q)*r*1.006*Math.cos(w),2.2+r*.465*Math.sin(w),Z+Math.sin(q)*r*1.006*Math.cos(w)]}),.45,.3),M.white,a)}K.add(cyl(1.6,1.8,1.2,16,X,2+r*.46,Z),M.white,a)}
 {const P=WJ.star||null;K.add(uvm(cyl(26,26,.5,48,4,0,2)),M.pave,{t:.05,d:.2,from:[0,-2,0]});const r=RN(66);for(let i=0;i<70;i++){const q=r()*6.283,d=34+r()*78,x=Math.cos(q)*d,z=Math.sin(q)*d;if(z<-78)continue;if([[ -27,57,23],[43,40,25],[-66,-4,29],[47,-31,19],[-19,-58,23]].some(e=>Math.hypot(x-e[0],z-e[1])<e[2]))continue;i%3?bush(K,x,.2,z,2+1.6*r(),.4,r):palm(K,x,.2,z,8+3*r(),.4,r)}}
 reg(K,()=>at('frame')-1.4,1.8)}
// ================= The Address Downtown, 306 m: a curved slab, pale piers over grey-blue glass, the crown sweeping up to one side
{const O=[69.40,-15.53],K=new Kit(O[0],O[1]),P=[[69.56,-15.93],[69.51,-15.93],[69.45,-15.89],[69.26,-15.69],[69.23,-15.6],[69.17,-15.34],[69.18,-15.27],[69.27,-15.16],[69.35,-15.14],[69.48,-15.18],[69.61,-15.41],[69.64,-15.61]].map(p=>[(p[0]-O[0])*100,(p[1]-O[1])*100]);
 const cu=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],0,p[1])),true,'centripetal'),ring=k=>cu.getSpacedPoints(72).map(p=>[p.x*k,p.z*k]),n=72,G0=ring(1);
 const fc=facade(512,1024,41,57.6,(g,w,h)=>{g.fillStyle='#4f6673';g.fillRect(0,0,w,h);const r=RN(8);for(let j=0;j<16;j++){for(let i=0;i<12;i++){const k=(r()*22-8)|0;g.fillStyle=`rgb(${84+k},${108+k},${122+k})`;g.fillRect(i*42.67+12,j*64+14,31,46)}g.fillStyle='#b9b5aa';g.fillRect(0,j*64,w,10)}for(let i=0;i<12;i++){g.fillStyle='#dedad0';g.fillRect(i*42.67,0,i%3?9:15,h);g.fillStyle='#98948a';g.fillRect(i*42.67+(i%3?9:15),0,2,h)}},{roughness:.5},(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const r=RN(24);for(let j=0;j<16;j++)for(let i=0;i<12;i++)if(r()<.26){g.fillStyle=r()<.6?'#c98a44':'#e8c088';g.fillRect(i*42.67+17,j*64+18,24,38)}});
 const wall=(Q,y0,y1,m,a)=>K.add(grid((u,v)=>{const i=Math.min(n,Math.round(u*n)),p=Q[i%Q.length];const a0=typeof y0=='function'?y0(p):y0,a1=typeof y1=='function'?y1(p):y1;return[p[0],mix(a0,a1,v),p[1]]},n,6,(u,v)=>[u*205,(typeof y1=='function'?mix(y0,y1(Q[Math.min(n,Math.round(u*n))%Q.length]),v):mix(y0,y1,v))]),m,a);
 const a=(t,h)=>({t,d:.34,from:[0,-h-10,0]}),z0=-40,z1=39,tp=p=>{const k=cl((p[1]-z0)/(z1-z0));return 252+34*Math.pow(k,1.6)};
 wall(G0,16,tp,fc,a(.1,290));K.add(grid((u,v)=>{const p=G0[Math.round(u*n)%G0.length];return[p[0]*(1-v),tp(p)*(1-v)+v*262,p[1]*(1-v)]},n,3),M.wht,a(.1,290));wall(ring(1.02),p=>tp(p)-3,p=>tp(p)+1.4,M.wht,a(.1,290));
 // the crown: a white screen wall round the roof that sweeps up along one side to 306 m
 {const hh=p=>{const k=cl((p[1]-z0)/(z1-z0)),w=E((6-p[0])/12);return tp(p)+3+17*w*k*k};for(const q of [1.035,.985])wall(ring(q),p=>tp(p)-4,hh,WH,a(.1,310));const A=ring(1.035),B=ring(.985);K.add(grid((u,v)=>{const i=Math.round(u*n)%A.length,p=A[i],r=B[i];return[mix(p[0],r[0],v),hh(p),mix(p[1],r[1],v)]},n,1),WH,a(.1,310))}
 // pale curved podium with terraces above the lake
 const Q=[[68.38,-16.28],[68.37,-16.16],[68.40,-16.07],[68.55,-15.84],[69.24,-15.12],[69.31,-15.08],[69.49,-15.06],[69.60,-15.13],[69.76,-15.36],[69.81,-15.57],[69.75,-15.86],[69.53,-16.13],[69.32,-16.29],[69.0,-16.42],[68.79,-16.56],[68.52,-16.48]].map(p=>[(p[0]-O[0])*100,(p[1]-O[1])*100]);const c=Q.reduce((s,p)=>[s[0]+p[0]/Q.length,s[1]+p[1]/Q.length],[0,0]);for(let f=0;f<4;f++){const k=1-.05*f,W=Q.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k]),W2=W.map(p=>[c[0]+(p[0]-c[0])*.965,c[1]+(p[1]-c[1])*.965]);K.add(uvm(poly(W2,4,f*5)),M.shop,a(.02+.03*f,22));K.add(uvm(poly(W,1.1,f*5+3.9)),M.wht,a(.02+.03*f,22))}
 reg(K,()=>at('mall')-1.2,2)}
return{kits,upd(b,v){for(const [K,t,len] of R){const k=(b-t())/len;K.uK.value=cl(k,-1,1);K.g.visible=k>0&&!v.hide}}}}
