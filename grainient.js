/**
 * Grainient — WebGL2 animated gradient background with film grain
 * Adapted from React Bits / MotionIQ Studio for vanilla JS usage
 */
(function () {
  'use strict';

  // Skip WebGL on reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // ---- User config ----
  const CONFIG = {
    color1: '#6b6b6b',
    color2: '#424242',
    color3: '#ffc894',
    timeSpeed: 0.25,
    colorBalance: 0.45,
    warpStrength: 0.6,
    warpFrequency: 5,
    warpSpeed: 2,
    warpAmplitude: 50,
    blendAngle: 0,
    blendSoftness: 0.05,
    blendMode: 0, // 0=normal, 1=multiply, 2=screen, 3=overlay
    rotationAmount: 500,
    noiseScale: 2,
    grainAmount: 0.1,
    grainScale: 2,
    grainAnimated: false,
    contrast: 1.5,
    gamma: 1,
    saturation: 1,
    centerX: 0,
    centerY: 0,
    zoom: 0.9
  };

  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    return [r, g, b];
  }

  // ---- Shaders ----
  const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

  const FRAG = `#version 300 es
precision highp float;

uniform vec2 iResolution;
uniform float iTime;
uniform float uTimeSpeed;
uniform float uColorBalance;
uniform float uWarpStrength;
uniform float uWarpFrequency;
uniform float uWarpSpeed;
uniform float uWarpAmplitude;
uniform float uBlendAngle;
uniform float uBlendSoftness;
uniform int uBlendMode;
uniform float uRotationAmount;
uniform float uNoiseScale;
uniform float uGrainAmount;
uniform float uGrainScale;
uniform float uGrainAnimated;
uniform float uContrast;
uniform float uGamma;
uniform float uSaturation;
uniform vec2 uCenterOffset;
uniform float uZoom;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

out vec4 fragColor;

mat2 Rot(float a){
  float s=sin(a),c=cos(a);
  return mat2(c,-s,s,c);
}

vec2 hash(vec2 p){
  p=vec2(dot(p,vec2(2127.1,81.17)),dot(p,vec2(1269.5,283.37)));
  return fract(sin(p)*43758.5453);
}

float noise(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);
  float n=mix(mix(dot(-1.0+2.0*hash(i+vec2(0,0)),f-vec2(0,0)),
                  dot(-1.0+2.0*hash(i+vec2(1,0)),f-vec2(1,0)),u.x),
              mix(dot(-1.0+2.0*hash(i+vec2(0,1)),f-vec2(0,1)),
                  dot(-1.0+2.0*hash(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);
  return 0.5+0.5*n;
}

vec3 blendFn(vec3 base,vec3 blend,int mode){
  if(mode==1) return base*blend;
  if(mode==2) return 1.0-(1.0-base)*(1.0-blend);
  if(mode==3){
    vec3 lt=2.0*base*blend;
    vec3 gt=1.0-2.0*(1.0-base)*(1.0-blend);
    return mix(lt,gt,step(0.5,base));
  }
  return blend;
}

void main(){
  float t=iTime*uTimeSpeed;
  vec2 uv=gl_FragCoord.xy/iResolution.xy;
  float ratio=iResolution.x/iResolution.y;

  vec2 tuv=uv-0.5+uCenterOffset;
  tuv/=max(uZoom,0.001);

  float degree=noise(vec2(t*0.1,tuv.x*tuv.y)*uNoiseScale);
  tuv.y*=1.0/ratio;
  tuv*=Rot(radians((degree-0.5)*uRotationAmount+180.0));
  tuv.y*=ratio;

  float frequency=uWarpFrequency;
  float ws=max(uWarpStrength,0.001);
  float amplitude=uWarpAmplitude/ws;
  float warpTime=t*uWarpSpeed;
  tuv.x+=sin(tuv.y*frequency+warpTime)/amplitude;
  tuv.y+=sin(tuv.x*(frequency*1.5)+warpTime)/(amplitude*0.5);

  float bal=uColorBalance;
  float soft=max(uBlendSoftness,0.0);

  mat2 blendRot=Rot(radians(uBlendAngle));
  float blendCoord=(tuv*blendRot).x;

  float edge0=-0.3-bal-soft;
  float edge1=0.2-bal+soft;
  float v0=0.5-bal+soft;
  float v1=-0.3-bal-soft;

  vec3 layer1=mix(uColor3,uColor2,smoothstep(edge0,edge1,blendCoord));
  vec3 layer2=mix(uColor2,uColor1,smoothstep(edge0,edge1,blendCoord));

  float blendWeight=smoothstep(v0,v1,tuv.y);
  vec3 finalCol=blendFn(layer1,layer2,uBlendMode);
  finalCol=mix(layer1,finalCol,blendWeight);

  vec2 grainUv=uv*max(uGrainScale,0.001);
  if(uGrainAnimated>0.5){
    grainUv+=vec2(iTime*0.05);
  }
  float grainNoise=fract(sin(dot(grainUv,vec2(12.9898,78.233)))*43758.5453);
  finalCol+=(grainNoise-0.5)*uGrainAmount;

  finalCol=(finalCol-0.5)*uContrast+0.5;

  float luma=dot(finalCol,vec3(0.2126,0.7152,0.0722));
  finalCol=mix(vec3(luma),finalCol,uSaturation);

  finalCol=pow(max(finalCol,0.0),vec3(1.0/max(uGamma,0.001)));
  finalCol=clamp(finalCol,0.0,1.0);

  fragColor=vec4(finalCol,1.0);
}`;

  // ---- WebGL2 Setup ----
  const canvas = document.createElement('canvas');
  canvas.id = 'grainient-bg';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;';
  document.body.prepend(canvas);

  // Dark overlay at 50% opacity
  const overlay = document.createElement('div');
  overlay.id = 'grainient-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;background:rgba(0,0,0,0.75);';
  canvas.after(overlay);

  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) {
    console.warn('Grainient: WebGL2 not supported');
    return;
  }

  function compileShader(src, type) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Grainient shader error:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  const vs = compileShader(VERT, gl.VERTEX_SHADER);
  const fs = compileShader(FRAG, gl.FRAGMENT_SHADER);
  if (!vs || !fs) return;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Grainient link error:', gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);

  // Fullscreen quad
  const verts = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  // Uniform locations
  const u = {};
  ['iResolution', 'iTime', 'uTimeSpeed', 'uColorBalance', 'uWarpStrength',
    'uWarpFrequency', 'uWarpSpeed', 'uWarpAmplitude', 'uBlendAngle',
    'uBlendSoftness', 'uBlendMode', 'uRotationAmount', 'uNoiseScale',
    'uGrainAmount', 'uGrainScale', 'uGrainAnimated', 'uContrast', 'uGamma',
    'uSaturation', 'uCenterOffset', 'uZoom', 'uColor1', 'uColor2', 'uColor3'
  ].forEach(name => { u[name] = gl.getUniformLocation(program, name); });

  // Set static uniforms
  const c1 = hexToRgb(CONFIG.color1);
  const c2 = hexToRgb(CONFIG.color2);
  const c3 = hexToRgb(CONFIG.color3);

  gl.uniform3f(u.uColor1, c1[0], c1[1], c1[2]);
  gl.uniform3f(u.uColor2, c2[0], c2[1], c2[2]);
  gl.uniform3f(u.uColor3, c3[0], c3[1], c3[2]);
  gl.uniform1f(u.uTimeSpeed, CONFIG.timeSpeed);
  gl.uniform1f(u.uColorBalance, CONFIG.colorBalance);
  gl.uniform1f(u.uWarpStrength, CONFIG.warpStrength);
  gl.uniform1f(u.uWarpFrequency, CONFIG.warpFrequency);
  gl.uniform1f(u.uWarpSpeed, CONFIG.warpSpeed);
  gl.uniform1f(u.uWarpAmplitude, CONFIG.warpAmplitude);
  gl.uniform1f(u.uBlendAngle, CONFIG.blendAngle);
  gl.uniform1f(u.uBlendSoftness, CONFIG.blendSoftness);
  gl.uniform1i(u.uBlendMode, CONFIG.blendMode);
  gl.uniform1f(u.uRotationAmount, CONFIG.rotationAmount);
  gl.uniform1f(u.uNoiseScale, CONFIG.noiseScale);
  gl.uniform1f(u.uGrainAmount, CONFIG.grainAmount);
  gl.uniform1f(u.uGrainScale, CONFIG.grainScale);
  gl.uniform1f(u.uGrainAnimated, CONFIG.grainAnimated ? 1.0 : 0.0);
  gl.uniform1f(u.uContrast, CONFIG.contrast);
  gl.uniform1f(u.uGamma, CONFIG.gamma);
  gl.uniform1f(u.uSaturation, CONFIG.saturation);
  gl.uniform2f(u.uCenterOffset, CONFIG.centerX, CONFIG.centerY);
  gl.uniform1f(u.uZoom, CONFIG.zoom);

  // ---- Resize ----
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.iResolution, w, h);
    }
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Render loop ----
  let startTime = performance.now();
  let rafId;
  let frameCount = 0;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  function render() {
    frameCount++;
    // On mobile, render every 2nd frame (30fps) to save battery
    if (isMobile && frameCount % 2 !== 0) {
      rafId = requestAnimationFrame(render);
      return;
    }
    const elapsed = (performance.now() - startTime) / 1000;
    gl.uniform1f(u.iTime, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    rafId = requestAnimationFrame(render);
  }

  // Pause when tab hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      startTime = performance.now() - (performance.now() - startTime);
      render();
    }
  });

  render();
})();
