// The camera's journey, in drum beats of the title music (1.0615 s each; film time = -.1545 + 1.0615 b; the song starts at its 0:08, its last drum hit is beat 81).
// Cuts only inside a stop, on whole beats; flights are never cut.
import {PI,D,cl,E,mix} from './util.js';
export function makeRoute(WJ,short){
const TB=80,LN=[10,11],MAP=[6,6,390,78,8],ORD=['red','jama','qutub','lotus','humayun','aksh','gate'],A=[13,21,33,45,54,63,71],LEN=[[4,2],[2,2,2],[4,2,2],[2,2,2],[3,2],[3,2],[2,2,3]],IN={qutub:'qutub',lotus:'lotus',humayun:'humayun',aksh:'aksh',red:'old',jama:'old',gate:'gate'};
const NAME={qutub:['QUTUB MINAR','क़ुतुब मीनार'],lotus:['LOTUS TEMPLE','लोटस टेंपल'],humayun:["HUMAYUN'S TOMB",'हुमायूँ का मक़बरा'],aksh:['AKSHARDHAM','अक्षरधाम'],red:['RED FORT','लाल क़िला'],jama:['JAMA MASJID','जामा मस्जिद'],gate:['INDIA GATE','इंडिया गेट']};
const ST=ORD.map((k,i)=>({k,a:A[i],x:WJ.stops[k][0],z:WJ.stops[k][1],n:NAME[k],L:LEN[i],e:A[i]+LEN[i].reduce((p,q)=>p+q,0)})),PS=ST;
// pose = [x, z, y, distance, pitch, yaw, sun azimuth relative to yaw, sun height, field of view]; ps: look at c, with the subject s units right of the middle
const ps=(c,y,d,p,w,s=0,sa=62,el=34,fov=34)=>[c[0]-Math.cos(w*D)*s,c[1]+Math.sin(w*D)*s,y,d,p,w,sa,el,fov];
const c_=k=>{const s=ST.find(s=>s.k==k);return[s.x,s.z]},cQ=c_('qutub'),cL=c_('lotus'),cH=c_('humayun'),cA=c_('aksh'),cR=c_('red'),cJ=c_('jama'),cG=c_('gate');
const gen=(c,y,d,w)=>({in:[c[0],c[1],y,d*1.4,20,w-14,62,30],sh:[[ps(c,y,d*1.1,14,w,0),ps(c,y,d,10,w+14,0)],[ps(c,y,d,9,w+30,0),ps(c,y,d*1.1,12,w+44,0)],[ps(c,y,d,9,w+30,0),ps(c,y,d*1.1,12,w+44,0)]],lv:ps(c,y,d*1.7,18,w+52,0),lt:1.4});
const V={
 red:{sh:[[ps([cR[0]-.36,cR[1]+.34],.04,2.65,27,-44,0,2,29),ps(cR,.17,1.12,10,-68,0,20,28)],[ps(cR,.27,.40,0,-94,0,44,28),ps(cR,.17,1.20,9,-74,0,26,28)]],lv:ps(cR,.12,2.5,18,-50,0,4,30),lt:.6},
 jama:{sh:[[ps(cJ,.13,3.2,26,26,0,8,34),ps(cJ,.16,2.45,14,56,0,-18,34)],[ps([cJ[0]-.27,cJ[1]],.21,.60,1,80,0,-34,34),ps([cJ[0]-.27,cJ[1]],.235,.665,3.4,92,0,-44,34)],[ps(cJ,.15,2.45,12,84,0,-36,34),ps(cJ,.15,2.95,15,74,0,-28,34)]],lv:ps(cJ,.12,4.4,20,62,0,-16,34),lt:.7},
 qutub:{sh:[[ps(cQ,.27,2.35,14,-42,.12,106,30),ps(cQ,.385,1.62,4,-14,.12,82,31)],[ps(cQ,.268,.36,-13,4,.012,68,32),ps(cQ,.272,.30,-16,18,.008,58,32)],[ps(cQ,.37,1.72,6,-28,.12,84,32),ps(cQ,.36,2.3,11,-6,.12,66,33)]],lv:ps(cQ,.25,4.2,17,4,.1,60,33),lt:.8},
 lotus:{sh:[[ps(cL,.12,3.0,33,8,0,64,34),ps(cL,.17,2.25,17,34,0,60,34)],[ps(cL,.215,.95,8,46,.05,56,36),ps(cL,.235,.78,3,60,.05,54,36)],[ps(cL,.15,2.15,9,74,0,-58,34),ps(cL,.13,2.9,14,92,0,-58,34)]],lv:ps(cL,.1,5,20,102,0,-56,34),lt:.8},
 humayun:{sh:[[ps(cH,.17,3.0,24,-38,0,-34,27),ps(cH,.20,2.15,11,-16,0,-54,25)],[ps(cH,.30,.66,-5,6,0,-68,24),ps(cH,.19,1.95,8,20,0,-80,23)]],lv:ps(cH,.15,3.4,15,32,0,-92,22),lt:.8},
 aksh:{sh:[[ps(cA,.16,3.1,21,70,0,-126,8),ps(cA,.19,2.35,10,94,0,-150,7)],[ps([cA[0]+.18,cA[1]-.03],.17,.44,3,86,0,-142,6),ps([cA[0]+.10,cA[1]-.06],.20,1.95,5,116,0,-172,6)]],lv:ps(cA,.15,4.0,18,126,0,-180,6),lt:.7},
 gate:{sh:[[ps(cG,.18,1.75,7,-122,0,30,8),ps(cG,.20,1.18,2,-100,0,8,8)],[ps(cG,.345,.44,-9,-84,0,0,8),ps(cG,.31,.62,-6,-74,0,-10,8)],[ps(cG,.62,2.6,-.5,-92,0,8,8),ps(cG,.70,3.2,2,-88,0,4,8)]],lv:ps(cG,.6,6,14,-84,0,0,8),lt:.6}};
for(const k in V)V[k].out=V[k].sh[V[k].sh.length-1][1];
// 0 day, 1 sunset, 2 night
for(const k in V)V[k].in=V[k].sh[0][0];
const mood=b=>{const K=[[0,0],[12,0],[13.6,.16],[18,.16],[21,.04],[33,0],[50,0],[54,.34],[59,.55],[62.6,1.0],[64,1.12],[68,1.42],[70.6,1.9],[72,2],[90,2]];for(let i=1;i<K.length;i++)if(b<K[i][0])return mix(K[i-1][1],K[i][1],E((b-K[i-1][0])/(K[i][0]-K[i-1][0])));return 2};
const un=(y,r)=>{while(y-r>180)y-=360;while(y-r<-180)y+=360;return y};
// flights: extra poses on the way  [share of the way in time, x, z, y, d, pitch, yaw, sun, height]
const FL=[[],
 [[.09,2,-54,0,8,25,46,0,34],[.27,-19.8,-49.55,.15,1.52,8,27,14,34],[.60,-19.84,-49.6,.16,1.24,8,13,24,34],[.70,-17,-42,0,6.5,29,-8,44,34],[.86,-22,34,0,44,42,-30,100,32]],
 [[.15,-32.5,96.1,.135,1.55,11,2,66,34],[.62,-32.25,95.98,.14,.98,7,24,58,34],[.82,-2,78,0,46,46,24,62,34]],[],
 [[.34,46.0,-1.90,.135,1.5,10,-22,-58,16],[.64,46.45,-2.12,.14,.98,7,0,-78,13]],
 [[.52,34,-17,0,13,24,176,130,6]]],NP=PS.length;
// a smooth curve through poses in time; distance on a logarithmic scale, world sun azimuth
const prep=(b,p,ref)=>{const y=un(p[5],ref??p[5]);return[b,p[0],p[1],p[2],Math.log(p[3]),p[4],y,y+p[6],p[7],p[8]??34]};
const segs=[];const mkSeg=ks=>{for(let i=1;i<ks.length;i++){ks[i][6]=un(ks[i][6],ks[i-1][6]);ks[i][7]=un(ks[i][7],ks[i-1][7])}const n=ks.length,m=ks.map((k,i)=>k.map((_,c)=>{if(!c)return 0;if(i==0)return(ks[1][c]-k[c])/(ks[1][0]-k[0])*.55;if(i==n-1)return(k[c]-ks[n-2][c])/(k[0]-ks[n-2][0])*.35;const h0=k[0]-ks[i-1][0],h1=ks[i+1][0]-k[0],d0=(k[c]-ks[i-1][c])/h0,d1=(ks[i+1][c]-k[c])/h1;if(d0*d1<=0)return 0;const w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/d0+w2/d1)}));segs.push({b0:ks[0][0],b1:ks[n-1][0],at:b=>{let i=0;while(i<n-2&&b>ks[i+1][0])i++;const A=ks[i],B=ks[i+1],h=B[0]-A[0],t=cl((b-A[0])/h),t2=t*t,t3=t2*t;return A.map((a,c)=>c?(2*t3-3*t2+1)*a+(t3-2*t2+t)*h*m[i][c]+(-2*t3+3*t2)*B[c]+(t3-t2)*h*m[i+1][c]:b)}})};
{const s=V.red.in;mkSeg([prep(10.55,[15,-42,0,74,70,16,10,34]),prep(11.7,[17.6,-59,0,13,43,-14,-20,31],16),prep(12.4,[s[0],s[1],s[2],s[3]*1.15,s[4]+2.5,s[5]+3,s[6],s[7]],-14),prep(13,s,-42)])}
for(let i=0;i<NP;i++){const s=PS[i],b0=s.e,o=V[s.k],ks=[prep(b0,o.out)];const lv=b0+o.lt;ks.push(prep(lv,o.lv,o.out[5]));if(i<NP-1){const e=PS[i+1].a,I=V[PS[i+1].k].in,I0=[...I],near=I[3]>60;for(const f of FL[i])ks.push(prep(mix(lv,e-.6,f[0]),f.slice(1),ks[ks.length-1][6]));if(!near){I0[3]*=1.13;I0[4]+=1.5;I0[5]-=2.5;ks.push(prep(e-.6,I0,ks[ks.length-1][6]))}ks.push(prep(e,I,ks[ks.length-1][6]))}else{ks.push(prep(TB-1.1,[0,-20,0,150,48,30,188,6],o.lv[5]));ks.push(prep(TB+.05,[MAP[0],MAP[1],0,MAP[2],MAP[3],MAP[4],150,14],30))}mkSeg(ks)}
const out=(q,b,o)=>({b,x:q[1],z:q[2],y:q[3],d:Math.exp(q[4]),p:q[5],w:q[6],wa:q[7],sa:0,el:q[8],fov:q[9],m:mood(b),...o});
const PATH=(b,seg)=>{let i=0;while(i<NP-1&&b>=PS[i+1].a)i++;const ins=[IN[PS[i].k],IN[PS[Math.min(NP-1,i+1)].k]];
 if(b<12&&seg===0||b<LN[0]&&seg===undefined)return{b,x:mix(MAP[0],12,.5*E((b-8.6)/3)),z:mix(MAP[1],-20,.5*E((b-8.6)/3)),y:0,d:MAP[2]*(1-.3*E((b-8)/3.6)),p:MAP[3],w:MAP[4],sa:62,el:34,m:0,ins,map:1};
 if(b<12&&seg===1||b<LN[1]&&seg===undefined){const k=(b-9.7)/1.6;return{b,x:mix(10,14,k),z:mix(-22,-36,k),y:0,d:mix(170,124,k),p:mix(76,73,k),w:mix(10,13,k),sa:40,el:34,m:0,ins,map:1}}
 for(const s of PS)if(b>=s.a&&b<s.e){let n=0,b1=s.a;while(b>=b1+s.L[n]-1e-6&&n<s.L.length-1)b1+=s.L[n++];const k=(b-b1)/s.L[n],[P,Q]=V[s.k].sh[n],a=prep(b,P),c=prep(b,Q,P[5]);c[7]=un(c[7],a[7]);const e=k*.8+.2*E(k),q=a.map((x,j)=>j?mix(x,c[j],e):b);const o={ins,cut:1,ap:P[3]>1.3?1.2:P[3]>.5?1.8:1.2,roll:n?(n%2?-.02:.018)*(1-k):0};return out(q,b,o)}
 for(const s of segs)if(b>=s.b0-1.2&&b<=s.b1+1e-6){const o={ins};return out(s.at(b),b,o)}
 return out(segs[segs.length-1].at(TB),b,{ins})};
// brass gears that turn beside each place while it rises: [yaw seen from the place, distance, radius]; what stands on them later waits until they have sunk
const SAT={red:[[-16,.99,.24],[-153,.93,.25],[36,.78,.24]],jama:[[118,1.17,.27],[-30,1.16,.24],[-66,.98,.22]],qutub:[[-12,.29,.15],[-92,.24,.11],[130,.26,.14]],lotus:[[62,1.20,.30],[-24,1.16,.26],[-150,1.2,.3]],humayun:[[12,1.08,.28],[-72,1.06,.26],[120,1.08,.28]],aksh:[[136,1.80,.30],[38,1.24,.28],[62,1.27,.22]],gate:[[-62,.62,.20],[-160,.58,.16],[60,.62,.2]]};
for(const s of ST)s.sat=SAT[s.k].map(([w,d,r])=>[d*Math.sin(w*D),d*Math.cos(w*D),r]);
// ---- when each building rises: when the camera's circle of attention first reaches it; around a stop, ring by ring
const FR=[];for(let b=10.6;b<TB-.4;b+=.125){const q=PATH(b);FR.push([b,q.x,q.z,Math.min(q.d,75)])}
const buildAt=(x,z,h,r)=>{let t=TB-5+2*r;const H=h/100;for(const [b,fx,fz,d] of FR){const R=6+d*.95+H*22+3*r;if((x-fx)**2+(z-fz)**2<R*R){t=b-.4+.6*r;break}}for(const [X,Z] of [[-19.86,-49.67],[-10.7,-29.2]])if(Math.hypot(x-X,z-Z)<14)t=Math.min(t,27.4);for(const s of ST){const q=Math.hypot(x-s.x,z-s.z),late=s.k=='qutub'?3.4:0;if(q<5&&t>s.a-3.4)t=Math.max(t,Math.min(s.a+1.7+late,s.a-.8+late+.36*q+.5*r));if(q<2.6)for(const [X,Z,R] of s.sat)if(Math.hypot(x-s.x-X,z-s.z-Z)<R+.12&&t<s.a+3.2)t=s.a+3.2+.5*r;if(s.k=='jama'&&Math.hypot(x-s.x-.68,z-s.z-.76)<.62&&t<s.a+3.2)t=s.a+3.2+.5*r}return t};
return{ST,TB,LN,MAP,PATH,buildAt,V}}
