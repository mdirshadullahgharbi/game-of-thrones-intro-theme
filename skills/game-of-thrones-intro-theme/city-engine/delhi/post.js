// Based on core/three/post.js of Lemo-Opuscar, Copyright (c) 2026 SecondFirst Pty Ltd, trading as LemoLab, MIT License
// https://github.com/lemomo-ai/lemo-opuscar . Changed: contact shading, lens blur, fewer samples.
// Post: scene → (MSAA + depth) → [GTAO ambient occlusion] → physical depth of field (CoC∝|1/f−1/z|, spiral sampling) → bloom → grade/vignette → tone mapping
// makePost(renderer, scene, camera, w, h, { ssaa: 2, ao: true }): ssaa is the internal supersampling factor (the canvas is shown at CSS size; the browser scales it down when capturing)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const cocShader = {
  uniforms: { tColor: { value: null }, tDepth: { value: null }, tAO: { value: null }, aoAmt: { value: 0 }, ssao: { value: 0 }, pxk: { value: 1 }, res: { value: new THREE.Vector2() }, aoDebug: { value: 0 }, uJ: { value: 0 }, uA: { value: 12 }, focus: { value: .3 }, aper: { value: 4 }, maxCoc: { value: 18 }, near: { value: .01 }, far: { value: 50 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
    #include <packing>
    varying vec2 vUv; uniform sampler2D tColor, tDepth, tAO; uniform vec2 res; uniform float ssao, pxk, aoAmt, focus, aper, maxCoc, near, far, aoDebug, uJ, uA;
    void main(){
      float d = texture2D(tDepth, vUv).x;
      float z = -perspectiveDepthToViewZ(d, near, far);
      float c = clamp(aper * (1.0/focus - 1.0/z), -maxCoc, maxCoc);   // negative = foreground, positive = background (pixels)
      vec3 col = texture2D(tColor, vUv).rgb; {float q=col.r+col.g+col.b; if(!(q>=0.&&q<1e4)){ vec3 c4=vec3(0.); float w4=0.; for(int i=0;i<12;i++){ float a=float(i)*2.0944/2., r=i<6?2.:5.; vec3 n=texture2D(tColor,vUv+vec2(cos(a),sin(a))*r/res).rgb; float m=n.r+n.g+n.b; if(m>=0.&&m<40.){c4+=n;w4+=1.;} } col=w4>0.?c4/w4:vec3(.5,.48,.44); }} col=max(col,vec3(0.)); col=min(col,vec3(12.));
      { float l=max(col.r,max(col.g,col.b)); if(l>1.6){ float m=0.; for(int i=0;i<8;i++){ float a=float(i)*.7854; vec3 q=texture2D(tColor,vUv+vec2(cos(a),sin(a))*3.2/res).rgb; float k=max(q.r,max(q.g,q.b)); if(k<1e4) m=max(m,k); } if(l>2.5*m) col*=max(m,.05)/l; } }   // lone hot pixels (sun glints on far windows) would blur into white dots
      if (ssao > 0.) { float R = .035*min(z,14.), px = clamp(R/z*pxk, 3., 60.), o = 0.; float j = fract(52.98*fract(dot(gl_FragCoord.xy, vec2(.0671,.00584))))*6.283+uJ;
        for (int i=0;i<12;i++){ if(float(i)>=uA)break; float a=j+float(i)*2.39996, r=px*sqrt((float(i)+.6)/uA); vec2 f=vec2(cos(a),sin(a))*r/res; float z1=-perspectiveDepthToViewZ(texture2D(tDepth,vUv+f).x,near,far), z2=-perspectiveDepthToViewZ(texture2D(tDepth,vUv-f).x,near,far); float e=(z-z1)+(z-z2); o += clamp(e/R-.06,0.,1.)*(1.-smoothstep(R*2.,R*5.,max(z-z1,z-z2))); }
        col *= mix(vec3(1.), vec3(.30,.24,.22), min(1., o/uA*1.5)*ssao); }
      if (aoAmt > 0.) col *= mix(1., pow(texture2D(tAO, vUv).r, 1.6), aoAmt);
      if (aoDebug > .5) col = vec3(pow(texture2D(tAO, vUv).r, 1.6));
      gl_FragColor = vec4(col, c);
    }`
};
const gatherShader = {
  uniforms: { tIn: { value: null }, res: { value: new THREE.Vector2(1920, 1080) }, maxCoc: { value: 18 }, uJ: { value: 0 }, uN: { value: 28 } },
  vertexShader: cocShader.vertexShader,
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D tIn; uniform vec2 res; uniform float maxCoc,uJ,uN;
    void main(){
      vec4 c0 = texture2D(tIn, vUv); float a0 = abs(c0.a);
      if (maxCoc < .5) { gl_FragColor = vec4(c0.rgb, 1.); return; }
      vec3 acc = c0.rgb / (a0*a0 + 1.); float wsum = 1. / (a0*a0 + 1.);
      for (int i = 0; i < 28; i++) {
        if (float(i) >= uN) break;
        float r = maxCoc * sqrt((float(i) + .5) / uN);
        float th = float(i) * 2.39996 + uJ;
        vec2 off = vec2(cos(th), sin(th)) * r / res;
        vec4 s = texture2D(tIn, vUv + off);
        float sa = abs(s.a);
        // samples farther away than the centre spread no wider than the centre's own radius (stops the background blurring over a sharp foreground)
        if (s.a > c0.a) sa = min(sa, max(a0, 0.));
        float w = smoothstep(r - 1.5, r + .5, sa) / (sa*sa + 1.);
        acc += s.rgb * w; wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, 1.);
    }`
};

class DofScenePass extends Pass {
  constructor(scene, camera, w, h, o = {}) {
    super(); this.scene = scene; this.camera = camera; this.needsSwap = true; this.s = o.ssaa || 1;
    this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) });
    this.rtC = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    this.coc = new FullScreenQuad(new THREE.ShaderMaterial(cocShader));
    this.gat = new FullScreenQuad(new THREE.ShaderMaterial(gatherShader));
    this.gat.material.uniforms.res.value.set(w, h);
    this.focus = .3; this.aper = 4; this.maxCoc = 16; this.aoAmt = 0;
    if (o.ao) {
      this.ao = new GTAOPass(scene, camera, w, h);
      this.ao.output = GTAOPass.OUTPUT.Off;
      this.ao.updateGtaoMaterial({ radius: o.aoRadius ?? .25, distanceExponent: 1.2, thickness: o.aoThickness ?? 1, scale: o.aoScale ?? 2.5, distanceFallOff: .6, samples: 16 });
      this.ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6 * this.s, rings: 2, samples: 16 });
      this.aoAmt = o.aoAmt ?? .85;
    }
  }
  render(renderer, writeBuffer) {
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, this.camera);
    if (this.ao && this.aoAmt > 0) this.ao.render(renderer, null, null);
    const u = this.coc.material.uniforms;
    u.uJ.value = this.jit || 0; u.tColor.value = this.rt.texture; u.tDepth.value = this.rt.depthTexture; u.focus.value = this.focus; u.aper.value = this.aper * this.s; u.maxCoc.value = this.maxCoc * this.s;
    u.ssao.value = this.ssao || 0; u.uA.value = this.nA || 12; u.pxk.value = this.rt.height / 2 / Math.tan(this.camera.fov * Math.PI / 360); u.res.value.set(this.rt.width, this.rt.height); u.near.value = this.camera.near; u.far.value = this.camera.far;
    u.tAO.value = this.ao ? this.ao.gtaoMap : null; u.aoDebug.value = this.aoDebug ? 1 : 0; u.aoAmt.value = this.ao ? this.aoAmt : 0;
    renderer.setRenderTarget(this.rtC); this.coc.render(renderer);
    const g = this.gat.material.uniforms; g.tIn.value = this.rtC.texture; g.uN.value = this.nG || 28; g.uJ.value = u.uJ.value = this.jit || 0; g.maxCoc.value = this.maxCoc * this.s;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.gat.render(renderer);
  }
}

const vignetteShader = {
  uniforms: { tDiffuse: { value: null }, amt: { value: .35 }, fade: { value: 1 }, warm: { value: 0 }, contrast: { value: 0 }, sat: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float amt, fade, warm, contrast, sat;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - .5; d.x *= 1.25; float v = 1. - amt * smoothstep(.25, .85, length(d));
      c.rgb *= v * fade; c.rgb *= mix(vec3(1.), vec3(1.06, 1., .9), warm);
      float l = dot(c.rgb, vec3(.2126, .7152, .0722)); c.rgb = mix(vec3(l), c.rgb, sat);
      c.rgb = c.rgb * (1. + contrast) / (1. + contrast * c.rgb / (c.rgb + .6));   // soft contrast in linear space
      gl_FragColor = c; }`
};

export function makePost(renderer, scene, camera, w, h, o = {}) {
  const s = o.ssaa || 1, W = w * s, H = h * s;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
  const dof = new DofScenePass(scene, camera, W, H, o);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .2, .5, 1.6);
  const vig = new ShaderPass(vignetteShader);
  const out = new OutputPass();
  composer.addPass(dof); composer.addPass(bloom); composer.addPass(vig); composer.addPass(out);
  return { composer, dof, bloom, vig };
}
