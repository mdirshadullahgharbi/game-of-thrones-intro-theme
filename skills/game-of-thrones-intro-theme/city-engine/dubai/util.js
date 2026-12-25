import * as THREE from 'three';
export const PI=Math.PI,D=PI/180,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),E=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
export const RN=s=>()=>(s=(s*16807)%2147483647)/2147483647;
export const NOISE=`float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*91.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
