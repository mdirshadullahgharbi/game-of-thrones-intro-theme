// The camera's journey, in beats of the theme (1.0615 s). Cuts only inside a stop, on whole beats; flights are never cut.
import {PI,D,cl,E,mix} from './util.js';
export function makeRoute(WJ,short){
// v2: Gold Souk left out, its time given to the others; every landmark stands whole in the picture while it builds, then is held finished
const TB=77,LN=[10,11],MAP=[0,-3,420,78,46],ORD=['baa','palm','motf','frame','mosque','mall','bk'],A=[13,24,36,44,51,58,64],LEN=[[4,3],[3,4],[3,2],[2,2],[2,2],[2,2],[4,2,4]],IN={baa:'baa',palm:'palm',motf:'motf',frame:'frame',mosque:'mosque',mall:'dt',bk:'dt'};
const NAME={baa:['BURJ AL ARAB','برج العرب'],palm:['PALM JUMEIRAH','نخلة جميرا'],motf:['MUSEUM OF THE FUTURE','متحف المستقبل'],frame:['DUBAI FRAME','برواز دبي'],mosque:['JUMEIRAH MOSQUE','مسجد جميرا'],mall:['DUBAI MALL','دبي مول'],bk:['BURJ KHALIFA','برج خليفة']};
const ST=ORD.map((k,i)=>({k,a:A[i],x:WJ.stops[k][0],z:WJ.stops[k][1],n:NAME[k],L:LEN[i],e:A[i]+LEN[i].reduce((p,q)=>p+q,0)})),PS=ST;
// pose = [x, z, y, distance, pitch, yaw, sun azimuth relative to yaw, sun height, field of view]; ps: look at c, with the subject s units right of the middle
const ps=(c,y,d,p,w,s=0,sa=62,el=34,fov=34)=>[c[0]-Math.cos(w*D)*s,c[1]+Math.sin(w*D)*s,y,d,p,w,sa,el,fov];
const cB=[-25.02,42.72],cP=[-75.5,72.5],cA=[-93.4,54.9],cM=[72.12,-43.3],cF=[91.05,-61.45],cJ=[55.95,-59.72],cK=[64.64,-19.07];
const V={
 baa:{in:[-24.98,42.78,.9,8.5,22,-34,62,34],sh:[[ps(cB,1.62,8.0,5,12,.8,60),ps(cB,1.62,7.2,4,-14,.8,60)],[ps(cB,1.65,6.9,5,66,.8,-50),ps(cB,1.62,7.9,8,44,.8,-44)]],lv:ps(cB,1.4,12.5,15,30,.8,-20),lt:1.9},
 palm:{in:ps(cP,0,104,50,54,0),sh:[[ps(cP,0,104,50,54,0),ps(cP,0,90,47,42,0)],[ps(cA,.5,8.0,10,64,.5),ps(cA,.55,5.9,7,36,.5)]],lv:ps(cA,.4,12,15,24,.5),lt:1.6},
 motf:{in:[72.1,-43.1,.3,6.6,24,-30,-62,34],sh:[[ps(cM,.95,1.70,7,-130,.12,-70,30,62),ps(cM,.47,1.62,1,-112,.10,-70,30,47)],[ps(cM,.40,1.85,5,72,.10,60),ps(cM,.39,2.25,8,80,.12,55)]],lv:ps(cM,.4,4.2,18,88,.1),lt:1},
 frame:{in:[91.04,-61.5,.5,7,22,112,60,34],sh:[[ps(cF,.74,3.7,5,130,.4,60),ps(cF,.74,3.3,4,148,.4,60)],[ps(cF,.74,3.2,3,176,.4,-60),ps(cF,.74,3.6,6,162,.4,-60)]],lv:[90.2,-61.4,.7,5.6,13,142,62,34],lt:.9},
 mosque:{in:[55.95,-59.75,.12,3.6,26,48,62,32],sh:[[ps(cJ,.17,1.22,11,33,.13,58,32),ps(cJ,.17,1.10,6,17,.13,58,32)],[ps(cJ,.18,1.05,5,-16,.13,60,32),ps(cJ,.17,1.24,10,6,.13,60,32)]],lv:[56.2,-60.0,.2,3.0,17,26,62,32],lt:.9},
 mall:{in:[68.4,-18.7,.2,9,30,120,62,18],sh:[[[69,-18.6,.064,.50,5,18,62,18],[69,-18.6,.059,.37,3,5,62,18]],[[68.1,-18.2,.2,6.6,19,-54,62,18],[67.8,-18.3,.2,7.8,23,-36,62,18]]],lv:[67.0,-18.3,.6,9.5,20,-8,130,15],lt:.8},
 bk:{in:[65.2,-18.1,1.2,6.5,11,18,186,12],sh:[[ps(cK,3.95,17.6,3,10,1.4,191,8.5),ps(cK,3.95,18.6,2.5,24,1.4,192,2.2)],[ps(cK,3.9,9.6,-19,18,.6,196,1.5,58),ps(cK,3.95,10.2,-17,30,.6,192,0,58)],[ps(cK,4.8,19.5,4.5,20,-4.0,190,0),ps(cK,4.7,25,7,30,-4.6,186,0)]],lv:ps(cK,3.4,46,15,36,-3.2,186,0),lt:.95}};
for(const k in V)V[k].out=V[k].sh[V[k].sh.length-1][1];
const mood=b=>{const K=[[0,0],[48,0],[52,.3],[56,.5],[60,.75],[64,.90],[68,1.10],[70,1.6],[72.5,2],[90,2]];for(let i=1;i<K.length;i++)if(b<K[i][0])return mix(K[i-1][1],K[i][1],E((b-K[i-1][0])/(K[i][0]-K[i-1][0])));return 2};
const un=(y,r)=>{while(y-r>180)y-=360;while(y-r<-180)y+=360;return y};
// flights: extra poses on the way  [share of the way in time, x, z, y, d, pitch, yaw, sun, height]
const FL=[[[.50,-44,54,0,48,33,38,62,34]],[[.30,-76,64,0,34,24,8,62,34],[.56,10,24,0,46,27,-22,62,34],[.78,66.6,-35.2,.14,3.6,11,-31,-62,34]],[[.50,80.5,-52,0,11,24,92,62,34]],[[.55,74.5,-61.5,0,15,24,98,62,33]],[[.52,62,-40,0,15,25,72,62,26]],[[.50,66.2,-18.2,.8,9,14,6,160,14]]],NP=PS.length;
// a smooth curve through poses in time; distance on a logarithmic scale, world sun azimuth
const prep=(b,p,ref)=>{const y=un(p[5],ref??p[5]);return[b,p[0],p[1],p[2],Math.log(p[3]),p[4],y,y+(p[6]??62),p[7]??34,p[8]??34]};
const segs=[];const mkSeg=ks=>{for(let i=1;i<ks.length;i++){ks[i][6]=un(ks[i][6],ks[i-1][6]);ks[i][7]=un(ks[i][7],ks[i-1][7])}const n=ks.length,m=ks.map((k,i)=>k.map((_,c)=>{if(!c)return 0;if(i==0)return(ks[1][c]-k[c])/(ks[1][0]-k[0])*.55;if(i==n-1)return(k[c]-ks[n-2][c])/(k[0]-ks[n-2][0])*.35;const h0=k[0]-ks[i-1][0],h1=ks[i+1][0]-k[0],d0=(k[c]-ks[i-1][c])/h0,d1=(ks[i+1][c]-k[c])/h1;if(d0*d1<=0)return 0;const w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/d0+w2/d1)}));segs.push({b0:ks[0][0],b1:ks[n-1][0],at:b=>{let i=0;while(i<n-2&&b>ks[i+1][0])i++;const A=ks[i],B=ks[i+1],h=B[0]-A[0],t=cl((b-A[0])/h),t2=t*t,t3=t2*t;return A.map((a,c)=>c?(2*t3-3*t2+1)*a+(t3-2*t2+t)*h*m[i][c]+(-2*t3+3*t2)*B[c]+(t3-t2)*h*m[i+1][c]:b)}})};
{const s=V.baa.in;mkSeg([prep(10.55,[-21,36,0,72,72,30,62,34]),prep(11.7,[-24,41,0,24,46,-8,62,34],30),prep(12.4,[s[0],s[1],s[2],s[3]*1.13,s[4]+1.5,s[5]+2.5,62,34],-8),prep(13,s,-8)])}
for(let i=0;i<NP;i++){const s=PS[i],b0=s.e,o=V[s.k],ks=[prep(b0,o.out)];const lv=b0+o.lt;ks.push(prep(lv,o.lv,o.out[5]));if(i<NP-1){const e=PS[i+1].a,I=V[PS[i+1].k].in,I0=[...I],near=I[3]>60;for(const f of FL[i])ks.push(prep(mix(lv,e-.6,f[0]),f.slice(1),ks[ks.length-1][6]));if(!near){I0[3]*=1.13;I0[4]+=1.5;I0[5]-=2.5;ks.push(prep(e-.6,I0,ks[ks.length-1][6]))}ks.push(prep(e,I,ks[ks.length-1][6]))}else{ks.push(prep(TB-1.05,[42,-14,0,138,46,43,188,6],o.lv[5]));ks.push(prep(TB+.05,[MAP[0],MAP[1],0,MAP[2],MAP[3],MAP[4],150,14],44))}mkSeg(ks)}
const out=(q,b,o)=>({b,x:q[1],z:q[2],y:q[3],d:Math.exp(q[4]),p:q[5],w:q[6],wa:q[7],sa:0,el:q[8],fov:q[9],m:mood(b),...o});
const PATH=(b,seg)=>{let i=0;while(i<NP-1&&b>=PS[i+1].a)i++;const ins=[IN[PS[i].k],IN[PS[Math.min(NP-1,i+1)].k]];
 if(b<12&&seg===0||b<LN[0]&&seg===undefined){const k=(b-8.2)/4;return{b,x:MAP[0],z:MAP[1],y:0,d:MAP[2]*(1-.2*E((b-8)/3.4)),p:MAP[3],w:MAP[4],sa:62,el:34,m:0,ins,map:1}}
 if(b<12&&seg===1||b<LN[1]&&seg===undefined){const k=(b-9.7)/1.6;return{b,x:mix(-20,-23,k),z:mix(30,36,k),y:0,d:mix(150,118,k),p:mix(76,72,k),w:mix(42,34,k),sa:62,el:34,m:0,ins,map:1}}
 for(const s of PS)if(b>=s.a&&b<s.e){let n=0,b1=s.a;while(b>=b1+s.L[n]-1e-6&&n<s.L.length-1)b1+=s.L[n++];const k=(b-b1)/s.L[n],[P,Q]=V[s.k].sh[n],a=prep(b,P),c=prep(b,Q,P[5]);c[7]=un(c[7],a[7]);const e=k*.8+.2*E(k),q=a.map((x,j)=>j?mix(x,c[j],e):b);const o={ins,cut:1,ap:s.k=='bk'?(n?.15:1):P[3]>2?2.2:4,roll:s.k=='palm'&&n==0?0:(n%2?-.02:.018)*(1-k)};if(s.k=='baa'||s.k=='bk')o.mir=1;if(s.k=='mall'&&n==0)o.aq=cl((b-s.a+.25)/1.3,.01,1);return out(q,b,o)}
 for(const s of segs)if(b>=s.b0-1.2&&b<=s.b1+1e-6){const o={ins};if(b>=74)o.ap=.15;if(b>=20&&b<21.9)o.mir=1-E((b-20.2)/1.7);if(b>=74&&b<75.2)o.mir=1-E((b-74.1)/1.1);const q=s.at(b);
  // leaving the frame and the mall: the lens opens from the place setting to the flight setting over .6 beat, not in one picture
  for(const p of PS)if((p.k=='frame'||p.k=='mall')&&b>=p.e&&b<p.e+.6)o.ap=mix(2.2,mix(7,0,E((Math.exp(q[4])-20)/40)),E((b-p.e)/.6));return out(q,b,o)}
 return out(segs[segs.length-1].at(TB),b,{ins})};
// ---- when each building rises: when the camera's circle of attention first reaches it; around a stop, ring by ring
const FR=[];for(let b=11;b<TB-.4;b+=.2){const q=PATH(b);if(q.aq)continue;FR.push([b,q.x,q.z,Math.min(q.d,75)])}
const PA=ST[1].a,palmB=b=>b<12.2?1:cl((b-PA+.75)/3.5);
const buildAt=(x,z,h,r,pt)=>{if(pt>=0)return PA-.75+3.5*(pt/1.12)+.32+.25*r;let t=TB-3.6+1.5*r;const H=h/100;for(const [b,fx,fz,d] of FR){const R=6+d*.95+H*22+3*r;if((x-fx)**2+(z-fz)**2<R*R){t=b-.4+.6*r;break}}for(const s of ST){const q=Math.hypot(x-s.x,z-s.z);if(q<5&&t>s.a-3.2&&s.k!='palm')t=Math.max(t,Math.min(s.a+1.6,s.a-.7+.36*q+.5*r))}{const X=x-cJ[0],Z=z-cJ[1],q=Math.hypot(X,Z),w=Math.atan2(X,Z)/D;if(q>.62&&q<2.4&&w>2&&w<52)t=Math.max(t,55.95+.3*r)}return t};
return{ST,TB,LN,MAP,PATH,buildAt,palmB,V}}
