// Things to build the two places with, in three.js. A picture point (x, y in pixels) is a point on the ground: the
// camera looks down at a fixed angle without perspective, so a layout is read straight off the picture.
import * as THREE from 'three';
export { THREE };
export let SIN, COS;
export const view = deg => { SIN = Math.sin((deg * Math.PI) / 180); COS = Math.cos((deg * Math.PI) / 180); };
view(31);
/** loop: seconds until the moving picture starts again; anim: what moves, called with the time from 0 to 1. */
export const S = { W: 1800, H: 1800, scene: null, loop: 6, anim: [] };
export const TAU = Math.PI * 2;
/** Whole turns in one loop for something that happens so many times a second. */
export const turns = perSecond => Math.max(1, Math.round(perSecond * S.loop));
export const move = f => { S.anim.push(f); };
/** How far along the runners are: once in every loop they come in at the left, are in their place at `at`, and leave at the right. */
export const dash = t => (S.dash ? (((t - S.dash.at + 1.5) % 1) - 0.5) * S.dash.span : 0);
const uT = { value: 0 }, uL = { value: 6 }, uK = { value: 1 };
let seed = 7;
export const reseed = n => { seed = n; };
export const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const rnd = (a, b) => a + (b - a) * R();
export const pick = l => l[Math.floor(R() * l.length)];
/** World: x to the right, d away from us, z up. */
export const V = (x, d, z = 0) => new THREE.Vector3(x, z, -d);
export const at = (px, py, z = 0) => V((px - S.W / 2) / 100, (S.H - py) / 100 / SIN, z);
/** How high a thing at ground point py must be to reach picture height top. */
export const rise = (py, top) => (py - top) / 100 / COS;
export const C = h => new THREE.Color(h);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export { lerp, clamp, smooth };

// ---------- noise ----------
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const vnoise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = smooth(x - X), v = smooth(y - Y), w = smooth(z - Z), k = (a, b, c) => hash(X + a, Y + b, Z + c); return lerp(lerp(lerp(k(0, 0, 0), k(1, 0, 0), u), lerp(k(0, 1, 0), k(1, 1, 0), u), v), lerp(lerp(k(0, 0, 1), k(1, 0, 1), u), lerp(k(0, 1, 1), k(1, 1, 1), u), v), w); };
export const fbm = (x, y, z = 0, o = 4) => { let a = 0, k = 0.5; for (let i = 0; i < o; i++) { a += k * (vnoise(x, y, z) * 2 - 1); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 3.3; k *= 0.5; } return a; };
export function spline(p, n = 24) { const out = []; for (let i = 0; i < p.length - 1; i++) { const q = k => p[clamp(k, 0, p.length - 1)], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } out.push(p[p.length - 1]); return out; }

// ---------- materials ----------
const GLSL = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.26+n3(p*4.3+7.)*.15+n3(p*8.7+1.)*.09;}`;
const MATS = {};
/** Film scenes (S.film): what time and weather do to a surface. relief: height in metres at world point p; wear: changes diffuseColor, with wn the way it faces and big a slow noise. */
const laid = (sx, sy, deep) => `vec2 q=vec2(p.x+p.z,p.y)*vec2(${sx},${sy});q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);vec2 c=floor(q);return (h3(vec3(c,1.))*.35-smoothstep(.36,.47,max(f.x*1.04,f.y)))*${deep}+f3(p*34.)*.006;`;
const tinted = (sx, sy) => `{vec2 q=vec2(vW.x+vW.z,vW.y)*vec2(${sx},${sy});q.x+=.5*mod(floor(q.y),2.);float o=h3(vec3(floor(q),3.));diffuseColor.rgb*=.76+.42*o;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.66,.66),step(.88,h3(vec3(floor(q),8.))));}`;
const streaks = k => `{float st=f3(vec3(vW.x*7.,vW.y*.55,vW.z*7.));diffuseColor.rgb*=1.-${k}*smoothstep(.5,.78,st)*(1.-abs(wn.y));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.66,.56),${k}*smoothstep(.45,.75,big));}`;
const FILM = {
  manabrick: { relief: laid('10.', '27.', '.008'), wear: tinted('10.', '27.') + streaks('.45') },
  blackbrick: { relief: laid('7.', '18.', '.012'), wear: tinted('7.', '18.') + streaks('.3') },
  plaster: { relief: 'return f3(p*9.)*.006+f3(p*42.)*.0022;', wear: streaks('.42') + 'diffuseColor.rgb*=.9+.2*f3(vW*22.);' },
  tile: { relief: 'return f3(p*26.)*.012;', wear: 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.42,.4,.42),.8*smoothstep(.42,.72,big));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.1,.045),.5*smoothstep(.56,.76,f3(vW*4.2+9.)));diffuseColor.rgb*=.75+.5*n3(vW*31.);' },
  brick: { relief: laid('7.', '14.', '.008'), wear: tinted('7.', '14.') + streaks('.4') },
  limewash: { relief: laid('2.6', '6.4', '.012') , wear: streaks('.4') + 'diffuseColor.rgb*=.86+.28*f3(vW*9.);' },
  concrete: { relief: 'return f3(p*8.)*.01+f3(p*30.)*.003;', wear: streaks('.6') },
  granite: { relief: 'return f3(p*1.6)*.3+f3(p*vec3(6.,2.,6.))*.07+f3(p*24.)*.012;', wear: streaks('.5') + 'diffuseColor.rgb*=.7+.6*f3(vW*5.);' },
  cliff: { relief: 'return f3(p*1.8)*.26+f3(p*vec3(7.,3.,7.))*.06+f3(p*26.)*.012;', wear: streaks('.55') + 'diffuseColor.rgb*=.66+.6*f3(vW*6.);' },
  boulder: { relief: 'return f3(p*5.)*.06+f3(p*26.)*.012;', wear: 'diffuseColor.rgb*=.7+.6*f3(vW*7.);' },
  oldstone: { relief: laid('3.4', '7.', '.02') , wear: tinted('3.4', '7.') + streaks('.45') + 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.12,.05),.5*smoothstep(.55,.75,f3(vW*3.+2.)));' },
  coping: { relief: 'return f3(p*11.)*.014+f3(p*48.)*.004;', wear: 'diffuseColor.rgb*=.7+.55*f3(vW*7.);' },
  oldred: { relief: 'return f3(p*11.)*.012+f3(p*48.)*.004;', wear: 'diffuseColor.rgb*=.7+.55*f3(vW*7.);' },
  hill: { relief: 'return f3(p*1.3)*.5+f3(p*5.)*.09+f3(p*17.)*.02;', wear: 'diffuseColor.rgb*=.62+.7*f3(vW*2.6);' },
  road2: { wear: 'diffuseColor.rgb*=.7+.55*f3(vW*5.);' }, enamel: { wear: 'diffuseColor.rgb*=.84+.3*f3(vW*vec3(9.,3.,9.));' }, roof: { relief: 'return .012*sin(p.x*70.);', wear: 'diffuseColor.rgb*=.6+.7*f3(vW*5.);' },
  oldstep: { relief: 'return f3(p*11.)*.014+f3(p*48.)*.004;', wear: 'diffuseColor.rgb*=.62+.7*f3(vW*6.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.5,.46),smoothstep(.5,.72,big)*.7);' },
  stone: { relief: 'return f3(p*11.)*.014+f3(p*48.)*.004;', wear: 'diffuseColor.rgb*=.7+.55*f3(vW*7.);' },
  wood: { relief: 'return f3(p*vec3(60.,5.,60.))*.004;', wear: 'diffuseColor.rgb*=.6+.75*f3(vW*vec3(46.,4.,46.));' },
  ground: { relief: 'return f3(p*5.)*.02+f3(p*27.)*.009+f3(p*90.)*.004;', wear: 'diffuseColor.rgb*=.72+.5*f3(vW*2.3);diffuseColor.rgb*=.8+.4*f3(vW*38.);' },
  bark: { relief: 'return f3(p*vec3(38.,9.,38.))*.016;', wear: 'diffuseColor.rgb*=.55+.8*f3(vW*vec3(20.,6.,20.));' },
  leaf: { through: 0.6, wear: 'diffuseColor.rgb*=.78+.4*n3(vW*3.);' }, blade: { through: 0.6, wear: 'diffuseColor.rgb*=.8+.4*n3(vW*2.);' },
};
export function mat(name, { color = '#ffffff', rough = 0.85, metal = 0, bump = 0, scale = 6, vary = 0, stretch = [1, 1, 1], glow, env = 0.25, both = false, round = false, code = '', clear = 1, sway = 0, flow = [0, 0, 0], shape = '' } = {}) {
  if (MATS[name]) return MATS[name];
  const film = S.film && FILM[name];
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, vertexColors: true, envMapIntensity: env, side: both || (film && ['tile', 'bark'].includes(name)) ? THREE.DoubleSide : THREE.FrontSide, shadowSide: THREE.DoubleSide });
  if (glow) { m.emissive = C('#ffffff'); m.emissiveIntensity = glow; } if (clear < 1) { m.transparent = true; m.opacity = clear; m.depthWrite = false; }
  m.onBeforeCompile = s => {
    s.uniforms.uT = uT; s.uniforms.uL = uL; s.uniforms.uK = uK;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vL;uniform float uT,uL,uK;').replace('#include <project_vertex>', `vL=position;${shape}${sway ? `{vec3 ip=vec3(0.);\n#ifdef USE_INSTANCING\nip=instanceMatrix[3].xyz;\n#else\nip=position*vec3(1.,0.,1.);\n#endif\nfloat sw=sin(6.28319*(uT*floor(uL*.34+.5)+ip.x*.09+ip.z*.05))+.4*sin(6.28319*(uT*floor(uL*.8+.5)+ip.x*.31+position.x*.4));sw*=uK;transformed.x+=sw*${sway.toFixed(3)}*(length(position)*.5+max(0.,position.y)*.5);transformed.y+=sw*${(sway * 0.4).toFixed(3)}*position.x;}` : ''}\n#include <project_vertex>\nvec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvW=(modelMatrix*wp).xyz;`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec3 vL;uniform float uT,uL;${GLSL}`);
    const q = `vec3 nq=vW*${scale.toFixed(2)}*vec3(${stretch.map(k => k.toFixed(3)).join()});`;
    f = f.replace('#include <color_fragment>', `#include <color_fragment>\n${q}float nz=f3(nq);${flow.some(Boolean) ? `{vec3 fl=vec3(${flow.map(k => k.toFixed(3)).join()})*uL;float w=1.-abs(2.*uT-1.);vec3 q0=nq;nq=q0-fl*uT;float a0=f3(nq),b0=f3(q0-fl*(uT-1.)+7.3);nz=.5+((a0-.5)*w+(b0-.5)*(1.-w))/sqrt(w*w+(1.-w)*(1.-w));if(w<.5)nq=q0-fl*(uT-1.)+7.3;}` : ''}diffuseColor.rgb*=1.+(nz-.5)*${(vary * 2).toFixed(3)};${code}`);
    if (round) f = f.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;'));
    if (bump) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float e=.08;vec3 g=vec3(f3(nq+vec3(e,0,0))-nz,f3(nq+vec3(0,e,0))-nz,f3(nq+vec3(0,0,e))-nz)/e;g=(viewMatrix*vec4(g,0.)).xyz;normal=normalize(normal-${bump.toFixed(3)}*(g-dot(g,normal)*normal));}`);
    if (glow) f = f.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=diffuseColor.rgb;');
    if (film) {
      f = f.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\nfloat hg(vec3 p){${film.relief ?? 'return 0.;'}}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n{vec3 wn=normalize((vec4(vNormal,0.)*viewMatrix).xyz);float big=f3(vW*.9+4.);${film.wear ?? ''}roughnessFactor=clamp(roughnessFactor*(.8+.4*big),.05,1.);}`);
      if (film.relief) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float e=.004,h=hg(vW);vec3 g=vec3(hg(vW+vec3(e,0,0))-h,hg(vW+vec3(0,e,0))-h,hg(vW+vec3(0,0,e))-h)/e;g=clamp(g,-3.,3.);g=(viewMatrix*vec4(g,0.)).xyz;normal=normalize(normal-.75*(g-dot(g,normal)*normal));}');
      if (film.through) f = f.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(/float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);\s*vec3 irradiance/, `float dn = dot( geometryNormal, directLight.direction ), dotNL = max( saturate( dn ), ${film.through} * saturate( - dn ) );\n\tvec3 irradiance`).replace(/reflectedLight\.directSpecular \+= irradiance/g, 'if ( dot( geometryNormal, directLight.direction ) > 0. ) reflectedLight.directSpecular += irradiance'));
    }
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => name; return (MATS[name] = m);
}

// ---------- shapes gathered by material ----------
export class Build {
  constructor() { this.p = new Map(); }
  g(m) { if (!this.p.has(m)) this.p.set(m, { v: [], n: [], c: [], i: [] }); return this.p.get(m); }
  /** pts are Vector3; one normal for all, or one each. */
  face(m, pts, col, nor) { const g = this.g(m), o = g.v.length / 3; if (!nor) { nor = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])); if (nor.lengthSq() < 1e-12 && pts[3]) nor = pts[2].clone().sub(pts[0]).cross(pts[3].clone().sub(pts[0])); nor.normalize(); } pts.forEach((p, k) => { const q = Array.isArray(nor) ? nor[k] : nor; g.v.push(p.x, p.y, p.z); g.n.push(q.x, q.y, q.z); g.c.push(col.r, col.g, col.b); }); for (let k = 1; k < pts.length - 1; k++) g.i.push(o, o + k, o + k + 1); }
  box(m, x0, x1, d0, d1, z0, z1, col) { col = C(col); const p = (a, b, c) => V(a ? x1 : x0, b ? d1 : d0, c ? z1 : z0); [[[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]], [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]].forEach(f => this.face(m, f.map(q => p(...q)), col)); }
  cyl(m, p, q, r0, r1, col, n = 14, caps = true) {
    col = C(col); const d = q.clone().sub(p).normalize(), a = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), b = d.clone().cross(a), ring = (c, r, k) => c.clone().addScaledVector(a, Math.cos(k) * r).addScaledVector(b, Math.sin(k) * r), nn = k => a.clone().multiplyScalar(Math.cos(k)).addScaledVector(b, Math.sin(k));
    for (let i = 0; i < n; i++) { const s = (i / n) * 6.28319, t = ((i + 1) / n) * 6.28319; this.face(m, [ring(p, r0, s), ring(p, r0, t), ring(q, r1, t), ring(q, r1, s)], col, [nn(s), nn(t), nn(t), nn(s)]); }
    if (caps) { this.face(m, Array.from({ length: n }, (_, i) => ring(q, r1, (i / n) * 6.28319)), col, d); this.face(m, Array.from({ length: n }, (_, i) => ring(p, r0, (-i / n) * 6.28319)), col, d.clone().negate()); }
  }
  ball(m, c, r, col, n = 8, half = false) { const k = Array.isArray(r) ? r : [r, r, r], q = (t, u) => new THREE.Vector3(Math.sin(t) * Math.cos(u), Math.cos(t), Math.sin(t) * Math.sin(u)), P = w => new THREE.Vector3(c.x + w.x * k[0], c.y + w.y * k[2], c.z + w.z * k[1]), N = w => new THREE.Vector3(w.x / k[0], w.y / k[2], w.z / k[1]).normalize(); for (let i = 0; i < (half ? n / 2 : n); i++) for (let j = 0; j < 2 * n; j++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, s = (j / n) * Math.PI, t = ((j + 1) / n) * Math.PI, w = [q(a, t), q(b, t), q(b, s), q(a, s)]; this.face(m, w.map(P), typeof col === 'function' ? col(j, i) : C(col), w.map(N)); } }
  tube(m, pts, r, col, n = 8) { const q = i => (Array.isArray(r) ? r[i] : r); for (let i = 0; i < pts.length - 1; i++) this.cyl(m, pts[i], pts[i + 1], q(i), q(i + 1), col, n, false); for (const i of [0, pts.length - 1]) this.ball(m, pts[i], q(i), col, 5); }
  /** A roof slope: a b along the ridge, d e along the eave, in rows of round tiles. */
  slope(m, a, b, d, e, col) {
    const w = Math.max(a.distanceTo(b), d.distanceTo(e)), nu = Math.max(3, Math.round(w / 0.075)), nv = Math.max(2, Math.round(a.distanceTo(e) / 0.1)), up = (a.distanceTo(b) > 1e-3 ? b.clone().sub(a) : d.clone().sub(e)).cross(e.clone().sub(a)).normalize(); if (up.y < 0) up.negate(); const side = d.clone().sub(e).normalize();
    const P = (u, k, h) => a.clone().lerp(b, u).lerp(e.clone().lerp(d, u), k).addScaledVector(up, h), base = C(col);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const c = base.clone().multiplyScalar(rnd(0.78, 1.16)), H = [0.012, 0.042, 0.012]; for (let h = 0; h < 2; h++) { const u0 = (i + h / 2) / nu, u1 = (i + h / 2 + 0.5) / nu, tilt = h ? 1 : -1, n0 = up.clone().addScaledVector(side, tilt * (h ? 0 : 0.9)).normalize(), n1 = up.clone().addScaledVector(side, tilt * (h ? 0.9 : 0)).normalize(), f = [P(u0, (j + 1.12) / nv, H[h] + 0.024), P(u1, (j + 1.12) / nv, H[h + 1] + 0.024), P(u1, j / nv, H[h + 1]), P(u0, j / nv, H[h])], N = [n0, n1, n1, n0]; if (f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).dot(up) < 0) { f.reverse(); N.reverse(); } this.face(m, f, c, N); } }
    this.face(m, up.dot(b.clone().sub(a).cross(e.clone().sub(a))) > 0 ? [a, b, d, e] : [e, d, b, a], base.clone().multiplyScalar(0.5)); if (a.distanceTo(b) > 0.05) this.cyl(m, a.clone().addScaledVector(up, 0.03), b.clone().addScaledVector(up, 0.03), 0.045, 0.045, base.clone().multiplyScalar(0.8), 8);
  }
  hip(m, x0, x1, d0, d1, z, h, col, over = 0.16, end) { x0 -= over; x1 += over; d0 -= over; d1 += over; const e = end ?? (d1 - d0) / 2, q = (d0 + d1) / 2, A = V(x0 + e, q, z + h), B = V(x1 - e, q, z + h); this.slope(m, A, B, V(x1, d0, z), V(x0, d0, z), col); this.slope(m, B, A, V(x0, d1, z), V(x1, d1, z), col); this.slope(m, A, A, V(x0, d0, z), V(x0, d1, z), col); this.slope(m, B, B, V(x1, d1, z), V(x1, d0, z), col); }
  geo() { return [...this.p].map(([m, g]) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.v, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); b.setIndex(g.i); return [m, b]; }); }
  group() { const o = new THREE.Group(); this.geo().forEach(([m, b]) => o.add(mesh(b, m))); return o; }
  put(p, s = 1, turn = 0) { return place(this.group(), p, s, turn); }
}
export const mesh = (b, m) => { const o = new THREE.Mesh(b, m); o.castShadow = !m.transparent; o.receiveShadow = true; return o; };
export const place = (o, p, s = 1, turn = 0) => { o.position.copy(p); o.scale.setScalar(s); o.rotation.y = turn; S.scene.add(o); return o; };
/** Many of the same: list of [point, scale (number or [x, y, z]), turn, tint]. */
export function many(parts, list) { const out = [], o = new THREE.Object3D(); for (const [m, b] of parts) { const I = new THREE.InstancedMesh(b, m, list.length); list.forEach(([p, s, t = 0, tint], i) => { o.position.copy(p); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.rotation.y = t; o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, tint ?? C('#ffffff')); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; S.scene.add(I); out.push(I); } return out; }

// ---------- living bodies: one smooth skin over many balls ----------
/** parts: [centre, radii (number or [x, d, z]), colour, turn] or [from, to, r0, r1, colour]; points are [x, d, z]. */
const SKINS = new Map();
export function skin(parts, cell = 0.035, soft = 0.06) { const k = JSON.stringify([parts, cell, soft]); if (!SKINS.has(k)) SKINS.set(k, skin0(parts, cell, soft)); return SKINS.get(k); }
function skin0(parts, cell, soft) {
  const P = parts.map(p => (Array.isArray(p[1]) && p.length === 5 ? { a: p[0], b: p[1], r0: p[2], r1: p[3], c: C(p[4]) } : { o: p[0], r: Array.isArray(p[1]) ? p[1] : [p[1], p[1], p[1]], c: C(p[2]), s: Math.sin(-(p[3] || 0)), k: Math.cos(-(p[3] || 0)) }));
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of P) { const pts = p.a ? [[p.a, p.r0], [p.b, p.r1]] : [[p.o, Math.max(...p.r)]]; for (const [q, r] of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - r - 2.5 * cell); hi[i] = Math.max(hi[i], q[i] + r + 2.5 * cell); } }
  const one = (p, x, y, z) => { if (p.a) { const [a, b] = [p.a, p.b], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [x - a[0], y - a[1], z - a[2]], t = clamp((u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2 + 1e-9)); return Math.hypot(w[0] - u[0] * t, w[1] - u[1] * t, w[2] - u[2] * t) - lerp(p.r0, p.r1, t); } let X = x - p.o[0], Y = y - p.o[1]; const Z = z - p.o[2]; [X, Y] = [X * p.k - Y * p.s, X * p.s + Y * p.k]; const k = Math.hypot(X / p.r[0], Y / p.r[1], Z / p.r[2]), g = Math.hypot(X / p.r[0] ** 2, Y / p.r[1] ** 2, Z / p.r[2] ** 2); return k < 1e-5 ? -Math.min(...p.r) : (k * (k - 1)) / g; };
  const sdf = (x, y, z) => { let d = 1e9; for (const p of P) { const e = one(p, x, y, z), h = Math.max(soft - Math.abs(d - e), 0) / soft; d = Math.min(d, e) - h * h * soft * 0.25; } return d; };
  const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1), f = new Float32Array(N[0] * N[1] * N[2]), id = (i, j, k) => i + N[0] * (j + N[1] * k); for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) f[id(i, j, k)] = sdf(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const v = [], n = [], c = [], I = [], idx = new Int32Array(f.length).fill(-1), corner = Array.from({ length: 8 }, (_, q) => [q & 1, (q >> 1) & 1, q >> 2]), edges = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) edges.push([a, b]);
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
    const q = corner.map(([a, b, d]) => f[id(i + a, j + b, k + d)]); let m = 0; q.forEach(e => (m += e < 0)); if (!m || m === 8) continue; const s = [0, 0, 0]; let t = 0; for (const [a, b] of edges) if (q[a] < 0 !== q[b] < 0) { const u = q[a] / (q[a] - q[b]); for (let e = 0; e < 3; e++) s[e] += lerp(corner[a][e], corner[b][e], u); t++; }
    const p = [lo[0] + (i + s[0] / t) * cell, lo[1] + (j + s[1] / t) * cell, lo[2] + (k + s[2] / t) * cell], e = cell * 0.5, g = [sdf(p[0] + e, p[1], p[2]) - sdf(p[0] - e, p[1], p[2]), sdf(p[0], p[1] + e, p[2]) - sdf(p[0], p[1] - e, p[2]), sdf(p[0], p[1], p[2] + e) - sdf(p[0], p[1], p[2] - e)], l = Math.hypot(...g) || 1; let best = 1e9, col = P[0].c; for (const z of P) { const d = one(z, ...p); if (d < best) { best = d; col = z.c; } }
    idx[id(i, j, k)] = v.length / 3; v.push(p[0], p[2], -p[1]); n.push(g[0] / l, g[2] / l, -g[1] / l); c.push(col.r, col.g, col.b);
  }
  for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) { const a = f[id(i, j, k)] < 0; [[f[id(i + 1, j, k)] < 0, [i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]], [f[id(i, j + 1, k)] < 0, [i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]], [f[id(i, j, k + 1)] < 0, [i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]]].forEach(([b, ...q]) => { if (a === b) return; const w = q.map(e => idx[id(...e)]); if (w.some(e => e < 0)) return; a ? I.push(w[0], w[1], w[2], w[0], w[2], w[3]) : I.push(w[0], w[2], w[1], w[0], w[3], w[2]); }); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.setIndex(I); return b;
}

// ---------- plants ----------
const leafMat = () => mat('leaf', { rough: 0.6, both: true, round: true, env: 0.15, sway: 0.022 }), bladeMat = () => mat('blade', { rough: 0.6, both: true, round: true, env: 0.15, shape: 'transformed.x+=max(0.,position.y-.02)*.42*uK*(sin(6.28319*(uT*floor(uL*.5+.5)+position.x*.16+position.z*.07))+.35*sin(6.28319*(uT*floor(uL*1.2+.5)+position.x*.6)));' });
export const barkMat = () => mat('bark', { rough: 0.95, bump: 0.5, scale: 14, vary: 0.4, stretch: [1, 0.5, 1] });
function leaves(pts, size, cols) { const v = [], n = [], c = [], I = [], q = cols.map(C), t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(); pts.forEach(([p, nor, shade], i) => { t.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); u.crossVectors(nor, t).normalize(); w.crossVectors(u, t).normalize(); const s = size * rnd(0.6, 1.3), k = pick(q), j = rnd(0.75, 1.25) * shade; for (const [a, b] of [[-1, 0], [0, 0.5], [1, 0], [0, -0.5]]) { v.push(p.x + (u.x * a + w.x * b) * s, p.y + (u.y * a + w.y * b) * s, p.z + (u.z * a + w.z * b) * s); n.push(nor.x, nor.y, nor.z); c.push(k.r * j, k.g * j, k.b * j); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.setIndex(I); return b; }
const crowns = {};
function crown(kind) { return (crowns[kind] ??= (() => { const cs = [[V(0, 0, 0.6), 0.44]]; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = rnd(0.2, 0.44); cs.push([V(Math.cos(a) * r, Math.sin(a) * r, rnd(0.3, 0.85)), rnd(0.17, 0.3)]); } const pts = []; for (let i = 0; i < (S.film ? S.leaves || 9000 : 3400); i++) { const [o, r] = pick(cs), d = new THREE.Vector3(rnd(-1, 1), rnd(-0.75, 1), rnd(-1, 1)).normalize(), t = r * rnd(0.72, 1.05), p = o.clone().addScaledVector(d, t); pts.push([p, d.clone().addScaledVector(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), 0.35).normalize(), lerp(0.55, 1.15, clamp(p.y))]); } return S.leaves ? leaves(pts, 0.036, ['#3b5a2c', '#4c6d34', '#67833c', '#7f8f46', '#304f2a']) : S.film ? leaves(pts, S.leaves ? 0.036 : 0.03, ['#2c4420', '#3a5527', '#4d6630', '#64733a', '#23371f']) : leaves(pts, 0.042, ['#35592f', '#4a6f37', '#66833f', '#83964c', '#2d4d31']); })()); }
export const forest = { t: [], b: [] };
export function tree(p, s = 1, trunk = 0.35) { forest.t.push([p, s, trunk]); }
export function bush(p, s = 0.4) { forest.b.push([p, s]); }
export function plant() { // all trees and bushes at once
  const tints = ['#ffffff', '#e6ffd8', '#d6f0d0', '#fff3c8', '#c4e6c8']; for (let k = 0; k < 4; k++) { const l = []; forest.t.forEach(([p, s, h], i) => i % 4 === k && l.push([p.clone().add(V(0, 0, h * s)), [s * rnd(0.9, 1.2), s * rnd(0.85, 1.1), s * rnd(0.9, 1.2)], rnd(0, 6.28), C(pick(tints))])); forest.b.forEach(([p, s], i) => i % 4 === k && l.push([p.clone().add(V(0, 0, -0.18 * s)), [s * rnd(1, 1.5), s * rnd(0.7, 0.95), s * rnd(1, 1.3)], rnd(0, 6.28), C(pick(tints))])); if (l.length) many([[leafMat(), crown(k)]], l); }
  if (forest.t.length) { const b = new Build(); b.cyl(barkMat(), V(0, 0, -0.1), V(0, 0, 1), 0.075, 0.05, '#77573f', 9); many(b.geo(), forest.t.map(([p, s, h]) => [p, [s, (h + 0.45) * s, s]])); } forest.t = []; forest.b = [];
}
function strip(b, m, col, a, w, e, nor) { b.face(m, [a.clone().sub(w), a.clone().add(w), e.clone().addScaledVector(w, 0.25), e.clone().addScaledVector(w, -0.25)], col, nor); }
let fronds, fans;
export function coconut(p, h = 4, lean = 0.5, s = 1) {
  fronds ??= (() => { const b = new Build(), m = leafMat(), cols = ['#93a052', '#647f42', '#4c6d3a', '#3e5d36'].map(C); for (let i = 0; i < 21; i++) { const a = i * 2.4, el = lerp(1.25, -0.45, i / 20), L = rnd(1.35, 1.65), d = V(Math.cos(a), Math.sin(a)), side = V(-Math.sin(a), Math.cos(a)), sp = Array.from({ length: 41 }, (_, k) => { const t = k / 40; return d.clone().multiplyScalar(L * (0.25 + 0.75 * Math.cos(el * 0.7)) * t).add(V(0, 0, L * (Math.sin(el) * t - 0.8 * t ** 2.1))); }), col = cols[Math.min(3, Math.floor(i / 5))]; for (let k = 3; k < 40; k++) { const t = k / 40, tg = sp[k + 1].clone().sub(sp[k]).normalize(), g = 0.46 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.8)) + 0.05; for (const q of [-1, 1]) { const e = side.clone().multiplyScalar(q * 0.85).addScaledVector(tg, 0.62).add(V(0, 0, -rnd(0.3, 0.6))).normalize(), up = side.clone().multiplyScalar(q * 0.45).add(V(0, 0, 0.9)).normalize(); strip(b, m, col.clone().multiplyScalar(rnd(0.7, 1.25)), sp[k], tg.clone().multiplyScalar(0.02), sp[k].clone().addScaledVector(e, g * rnd(0.85, 1.1)), up); } } for (let k = 0; k < 40; k += 2) b.cyl(barkMat(), sp[k], sp[Math.min(40, k + 2)], 0.018 * (1.2 - k / 40), 0.018 * (1.15 - k / 40), '#b7b36a', 4, false); } return b.geo(); })();
  const b = new Build(), pts = Array.from({ length: 22 }, (_, i) => { const t = i / 21; return p.clone().add(V(lean * t ** 1.8, 0, h * t)); }); for (let i = 0; i < 21; i++) { const r = lerp(0.1, 0.06, i / 21) * s; b.cyl(barkMat(), pts[i], pts[i + 1], r * 1.12, r * 0.95, C('#a08a72').multiplyScalar(rnd(0.85, 1.1)), 10, false); } const top = pts[21]; for (let i = 0; i < 8; i++) { const a = i * 0.8; b.ball(mat('nut', { rough: 0.45 }), top.clone().add(V(Math.cos(a) * 0.14 * s, Math.sin(a) * 0.14 * s, -0.13 * s)), 0.078 * s, pick(['#d9963a', '#b9a23f', '#cc7f2e']), 6); } S.scene.add(b.group()); many(fronds, [[top, s, rnd(0, 6.28)]]);
}
export function palmyra(p, h = 5, s = 1) {
  fans ??= (() => { const b = new Build(), m = leafMat(), cols = ['#446b43', '#58794a', '#7b9058', '#355a3c'].map(C); for (let i = 0; i < 46; i++) { const z = 1 - (1.5 * (i + 0.5)) / 46, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - z * z)), d = V(r * Math.cos(a), r * Math.sin(a), z), o = d.clone().multiplyScalar(0.45), u = Math.abs(z) > 0.98 ? V(1, 0) : d.clone().cross(V(0, 0, 1)).normalize(), q = u.clone().cross(d).normalize(), tw = Math.sin(i * 1.7) * 0.6, u2 = u.clone().multiplyScalar(Math.cos(tw)).addScaledVector(q, Math.sin(tw)), nn = u2.clone().cross(d).normalize(), F = rnd(0.42, 0.52), D = (t, k, l) => o.clone().addScaledVector(d, Math.cos(t) * k).addScaledVector(u2, Math.sin(t) * k).addScaledVector(nn, l); if (nn.dot(d.clone().add(V(0, 0, 0.6))) < 0) nn.negate(); const nor = nn.clone().multiplyScalar(0.6).add(d).normalize(); for (let k = 0; k < 24; k++) { const t = lerp(-1.75, 1.75, k / 24), t1 = lerp(-1.75, 1.75, (k + 1) / 24); b.face(m, [o, D(t, F * 0.68, 0.02), D((t + t1) / 2, F * rnd(0.95, 1.04), -0.04), D(t1, F * 0.68, 0.02)], cols[i % 4].clone().multiplyScalar((k % 2 ? 1.12 : 0.72) * lerp(0.7, 1.1, clamp(z + 0.6))), nor); } b.cyl(barkMat(), V(0, 0), o, 0.02, 0.014, '#8f8d52', 5, false); } return b.geo(); })();
  const b = new Build(); for (let i = 0; i < 34; i++) { const r = lerp(0.13, 0.092, i / 34) * s; b.cyl(barkMat(), p.clone().add(V(0, 0, (h * i) / 34)), p.clone().add(V(0, 0, (h * (i + 1)) / 34)), r * 1.06, r * 0.97, C('#6a5a55').multiplyScalar(i % 2 ? 0.86 : 1.06), 12, false); } for (let i = 0; i < 12; i++) { const a = i * 0.55; b.cyl(barkMat(), p.clone().add(V(0, 0, h)), p.clone().add(V(Math.cos(a) * 0.19 * s, Math.sin(a) * 0.19 * s, h - rnd(0.35, 0.7) * s)), 0.03 * s, 0.045 * s, '#b0905f', 6); } S.scene.add(b.group()); many(fans, [[p.clone().add(V(0, 0, h + 0.06)), s, rnd(0, 6.28)]]);
}
export function blades(pts, height, cols, lean = 0.35, width = 0.014) { const v = [], n = [], c = [], I = [], q = cols.map(C); pts.forEach((p, i) => { const a = rnd(0, 6.28), h = height * rnd(0.6, 1.3), x = Math.cos(a) * width, z = Math.sin(a) * width, k = pick(q), j = rnd(0.8, 1.25); v.push(p.x - x, p.y, p.z - z, p.x + x, p.y, p.z + z, p.x + rnd(-lean, lean) * h, p.y + h, p.z + rnd(-lean, lean) * h); for (let e = 0; e < 3; e++) { n.push(0, 1, 0.35); const s = j * (e < 2 ? 0.5 : 1.15); c.push(k.r * s, k.g * s, k.b * s); } I.push(i * 3, i * 3 + 1, i * 3 + 2); }); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.setIndex(I); const o = mesh(b, bladeMat()); o.frustumCulled = false; S.scene.add(o); }

// ---------- land and water ----------
export function sheet(nu, nv, fn, m, flip = false) { const b = new THREE.BufferGeometry(), v = [], c = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, k] = fn(i / nu, j / nv); v.push(p.x, p.y, p.z); c.push(k.r, k.g, k.b); if (i < nu && j < nv) { const o = j * (nu + 1) + i, q = o + nu + 1; flip ? I.push(o, q, o + 1, o + 1, q, q + 1) : I.push(o, o + 1, q, o + 1, q + 1, q); } } b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.setIndex(I); b.computeVertexNormals(); const o = mesh(b, m); S.scene.add(o); return o; }
export const waterMat = () => mat('water', { color: '#ffffff', rough: 0.1, bump: 0.09, scale: 3.4, stretch: [1, 1, 2.6], env: 1.25, vary: 0.25, flow: [0.25, 0, 0.5] });
/** Meadow with rivers cut in; over(x, d, fine) may give [strength, colour] to lay on the grass. */
export function ground(rivers, x0, x1, d1, tint, over, step = 0.06) {
  const pts = rivers.flatMap(r => spline(r, 20).map(([x, y, w]) => { const p = at(x, y); return [p.x, -p.z, (w / 100) * 1.1]; })), far = (x, d) => { let m = 9; for (const [a, b, w] of pts) { const e = Math.hypot(x - a, d - b) / w; if (e < m) m = e; } return m; };
  const g = tint.map(C), sand = C('#d8b98a'), nu = Math.round((x1 - x0) / step), nv = Math.round((d1 + 1.5) / step);
  sheet(nu, nv, (u, v) => { const x = lerp(x0, x1, u), d = lerp(-1.5, d1, v), n = fbm(x * 0.4, d * 0.4), f = fbm(x * 2.4, d * 2.4, 5, 3), r = far(x, d) + f * 0.08, cut = smooth((1.12 - r) / 0.3), col = g[0].clone().lerp(g[1], clamp(0.5 + n * 1.2)).multiplyScalar(1 + f * 0.4).lerp(sand, clamp(1 - Math.abs(r - 1.05) / 0.13)); for (const [k, c] of over?.(x, d, f) ?? []) col.lerp(C(c).multiplyScalar(1 + f * 0.35), k); return [V(x, d, n * 0.06 + f * 0.02 - cut * 0.34), col]; }, mat('ground', { rough: 0.95, bump: 0.35, scale: 16, vary: 0.25 }));
  sheet(1, 1, (u, v) => [V(lerp(x0, x1, u), lerp(-1.5, d1, v), -0.12), C('#3c7377')], waterMat()); return (x, d, away = 1.3) => far(x, d) > away;
}
/** Hills whose skyline passes through pts: [world x, height]. */
export function ridge(pts, d, depth, m, col, col2, sd = 0, rough = 1, woods = 0, step = 0.11) {
  const top = x => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [a, b] = [pts[i - 1], pts[i]]; return lerp(a[1], b[1], smooth((x - a[0]) / (b[0] - a[0]))); }, x0 = pts[0][0], x1 = pts[pts.length - 1][0], A = C(col), B = C(col2), z = (x, w) => { const e = Math.cos((w * Math.PI) / 2) ** 0.8, n = fbm(x * 0.5, w * depth * 0.25, sd, 6), g = Math.abs(fbm(x * 1.1, w * depth * 0.12, sd + 3, 5)); return top(x) * e * (1 + n * 0.3 * rough - g * 0.75 * rough * (1 - 0.45 * e)); };
  sheet(Math.round((x1 - x0) / step), Math.round((depth * 0.56) / step), (u, v) => { const x = lerp(x0, x1, u), w = lerp(-1, 0.12, v), n = fbm(x * 0.9, w * depth * 0.5, sd + 9, 5); return [V(x, d + (w * depth) / 2, z(x, w)), A.clone().lerp(B, clamp(0.5 + n * 2))]; }, m);
  for (let i = 0; i < woods; i++) { const x = rnd(x0, x1), w = rnd(-0.96, 0.1), h = z(x, w); if (h > 0.12) bush(V(x, d + (w * depth) / 2, h), rnd(0.26, 0.55)); } return z;
}

// ---------- light and picture ----------
/** Sets the lights and returns frame(time), which gives the finished picture; crop is [x, y, width, height]. */
export function studio({ sun, sky, bounce, fog, passes = 120, scale = 1, exposure = 1, paint, crop, shadow = 4096, eye, film }) {
  const { W, H, scene } = S, box = crop ?? [0, 0, W, H], q = scale, w = Math.round(box[2] * q), h = Math.round(box[3] * q), FW = Math.round(W * q), FH = Math.round(H * q), OX = Math.round(box[0] * q), OY = Math.round(box[1] * q), r = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setClearColor(0, 0);
  const mid = V(0, H / 200 / SIN), cam = new THREE.OrthographicCamera(-W / 200, W / 200, H / 200, -H / 200, 1, 160); cam.position.copy(mid).add(V(0, -COS * 60, SIN * 60)); cam.lookAt(mid); const near = eye && new THREE.PerspectiveCamera(), aim = eye && ((jx, jy) => { const n = 0.3, f = eye.scale * eye.back * q, X0 = eye.x * q + jx, Y0 = eye.y * q + jy; near.projectionMatrix.makePerspective((-X0 * n) / f, ((w - X0) * n) / f, (Y0 * n) / f, (-(h - Y0) * n) / f, n, 90); near.projectionMatrixInverse.copy(near.projectionMatrix).invert(); }); if (eye) { near.position.copy(V(0, -eye.back, eye.height)); near.updateMatrixWorld(); mid.copy(V(0, eye.look ?? 2.5, 1)); } if (film?.haze) THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG\nfloat fd=max(0.,vFogDepth-${film.clear.toFixed(1)}),ff=1.-exp(-fd*${film.haze.toFixed(4)});gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*${film.glow.toFixed(2)},ff);\n#endif`; if (fog) scene.fog = new THREE.Fog(fog[0], fog[1] + (eye ? 0 : 60), fog[2] + (eye ? 0 : 60));
  const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: C(sky[0]) }, b: { value: C(sky[1]) }, g: { value: C(bounce) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,g;void main(){gl_FragColor=vec4(p.y>0.?mix(b,a,pow(p.y,.6)):g,1.);}' }))); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(e).texture;
  const span = eye ? (eye.span ?? 8.5) : Math.max(W / 100, H / 100 / SIN) * 0.62 + 2, lamp = (shadow_ = shadow) => { const l = new THREE.DirectionalLight(); l.castShadow = true; l.shadow.mapSize.set(shadow_, shadow_); const c = l.shadow.camera; c.left = c.bottom = -span; c.right = c.top = span; c.near = 1; c.far = 120; l.shadow.normalBias = 0.02; l.shadow.bias = -0.0004; l.target.position.copy(mid); scene.add(l, l.target); return l; }, L = lamp(), K = lamp(), G = film && lamp(2048); if (G) G.color.set(film.ground); L.color.set(sun.color); L.intensity = sun.power;
  const float = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }), sum = new THREE.WebGLRenderTarget(w, h, { ...float, depthBuffer: false }), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', quad = f => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), f)); return s; };
  const add = quad(new THREE.ShaderMaterial({ uniforms: { t: { value: one.texture }, k: { value: 1 / passes } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(min(c.rgb,vec3(6.)),c.a)*k;}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false }));
  const end = quad(new THREE.ShaderMaterial({ uniforms: { t: { value: sum.texture }, x: { value: exposure } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float x;vec3 aces(vec3 v){return clamp(v*(2.51*v+.03)/(v*(2.43*v+.59)+.14),0.,1.);}void main(){vec4 c=texture2D(t,u);vec3 k=c.rgb/max(c.a,1e-4)*x;k=mix(aces(k*.72),k/(1.+k*.32),.35);k=pow(clamp(k,0.,1.),vec3(1./2.2));float g=dot(k,vec3(.3,.59,.11));k=mix(vec3(g),k,.92);k=mix(k,k*k*(3.-2.*k),.38);gl_FragColor=vec4(k*c.a,c.a);}', depthTest: false, transparent: false }));
  r.autoClear = false; const hemi = (u, v) => { const a = 6.28319 * u, s = Math.sqrt(v); return new THREE.Vector3(Math.cos(a) * s, Math.sqrt(1 - v), Math.sin(a) * s); }, base = V(Math.cos(sun.turn) * Math.cos(sun.high), Math.sin(sun.turn) * Math.cos(sun.high), Math.sin(sun.high)), top = C(sky[0]), low = C(sky[1]);
  const halton = (i, b) => { let f = 1, x = 0; while (i) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; };
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  return time => {
  uT.value = time; uL.value = S.loop; uK.value = S.calm; S.anim.forEach(f => f(time)); r.setRenderTarget(sum); r.clear();
  for (let i = 1; i <= passes; i++) { const a = halton(i, 2), b = halton(i, 3), j = halton(i, 5), k = halton(i, 7), t = 6.28319 * a, s = Math.sqrt(b) * sun.soft; L.position.copy(base).add(new THREE.Vector3(Math.cos(t) * s, Math.sin(t * 1.7) * s * 0.5, Math.sin(t) * s)).normalize().multiplyScalar(60).add(mid); const d = hemi(j, k * 0.94); K.color.copy(low).lerp(top, d.y ** 0.7); K.intensity = sun.sky; K.position.copy(d).multiplyScalar(60).add(mid); if (G) { const u = hemi(halton(i, 17), halton(i, 19) * 0.94); G.intensity = film.back; G.position.set(u.x, -u.y, u.z).multiplyScalar(60).add(mid); } if (G && eye) { const r = (film.lens ?? 0) * Math.sqrt(halton(i, 23)), o = 6.28319 * halton(i, 29), X = r * Math.cos(o), Y = r * Math.sin(o); near.position.copy(V(X, -eye.back, eye.height + Y)); near.updateMatrixWorld(); aim(halton(i, 11) - 0.5 + X * eye.scale * q, halton(i, 13) - 0.5 - Y * eye.scale * q); } else eye ? aim(halton(i, 11) - 0.5, halton(i, 13) - 0.5) : cam.setViewOffset(FW, FH, OX + halton(i, 11) - 0.5, OY + halton(i, 13) - 0.5, w, h); r.setRenderTarget(one); r.clear(); r.render(scene, eye ? near : cam); r.setRenderTarget(sum); r.render(add, flat); }
  if (!film) { r.setRenderTarget(null); r.clear(); r.render(end, flat); } x.clearRect(0, 0, w, h); const dark = film && finish(r, flat, quad, vs, sum, w, h, eye, q, film, base, exposure, time); if (film?.far) { dark.sky(); x.drawImage(r.domElement, 0, 0); } const lay = f => { if (!f) return; x.save(); x.scale(q, q); x.translate(-box[0], -box[1]); f(x, time); x.restore(); }; lay(paint?.back); if (film) dark.print(); x.drawImage(r.domElement, 0, 0); lay(paint?.front); return c;
  };
}

/** The last step of a film scene: a sky with lit clouds behind, light that spills over bright edges, and the colours of a print.
 *  film.open: no sky, the picture stays clear around things. film.far {x, y, focal, sun: [x, y, size]}: a sky for a scene that is seen
 *  without perspective, in pixels of the picture; sky() gives it by itself, so that fireworks and birds can go between. */
function finish(r, flat, quad, vs, sum, w, h, eye, q, film, sun, exposure, time) {
  const used = [], target = (a, b) => { const o = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false }); used.push(o); return o; }, draw = (to, uniforms, fragment) => { const m = new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), vertexShader: vs, fragmentShader: 'varying vec2 u;' + fragment, depthTest: false, depthWrite: false, blending: THREE.NoBlending }); r.setRenderTarget(to); r.clear(); r.render(quad(m), flat); used.push(m); };
  const far = film.far, lens = far ? new THREE.Vector3(far.x * q, far.y * q, far.focal * q) : eye && new THREE.Vector3(eye.x * q, eye.y * q, eye.scale * eye.back * q), glow = far?.sun ? new THREE.Vector3(((far.sun[0] - far.x) * q) / lens.z, ((far.y - far.sun[1]) * q) / lens.z, -1).normalize() : new THREE.Vector3(sun.x, 0.12, -0.55).normalize();
  const PRINT = 'vec3 film(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);c=pow(c,vec3(1./2.2));float g=dot(c,vec3(.3,.59,.11));c+=mix(vec3(-.008,.002,.012),vec3(.012,.004,-.014),smoothstep(.1,.7,g));return clamp(c,0.,1.);}';
  const heaven = () => { const sky = target(w >> 1, h >> 1); draw(sky, { size: new THREE.Vector2(w, h), eye: lens, sun, glow, disc: far?.sun?.[2] ? Math.cos(Math.atan((far.sun[2] * q) / lens.z)) : 2, zen: C(film.zenith), hor: C(film.horizon), lit: C(film.cloud), dim: C(film.shade), cover: film.cover, rise: film.rise ?? 1.7, go: 0.25 * Math.sin(TAU * time), seed: film.seed ?? 0 }, `uniform vec2 size;uniform vec3 eye,sun,glow,zen,hor,lit,dim;uniform float cover,disc,go,seed,rise;${GLSL}
float den(vec3 p){float n=n3(p)*.5+n3(p*2.03+1.7)*.25+n3(p*4.1+3.1)*.125+n3(p*8.3+5.)*.0625+n3(p*16.9+2.)*.032;float e=clamp((p.y-3.)/2.,0.,1.);return clamp((n-cover-.16*abs(e*2.-1.))*5.,0.,1.);}
void main(){vec2 px=vec2(u.x,1.-u.y)*size;vec3 d=normalize(vec3((px.x-eye.x)/eye.z,(eye.y-px.y)/eye.z,-1.));float y=max(d.y,0.);vec3 c=mix(hor,zen,pow(clamp(y*rise,0.,1.),.62));float a=dot(d,glow),s=max(0.,a);c+=hor*pow(s,5.)*.55;if(disc<1.5){c+=hor*(pow(s,60.)*.7+pow(s,600.)*1.4);c=mix(c,vec3(3.2,2.7,1.9),smoothstep(disc,mix(disc,1.,.25),a));}
float T=1.;vec3 L=vec3(0.);if(d.y>.02){float t0=3./(d.y+.05),dt=(2./(d.y+.05))/40.;t0+=dt*h3(vec3(px,1.));for(int i=0;i<40;i++){vec3 p=vec3(d.x,d.y+.05,d.z)*(t0+dt*float(i))*vec3(.62,1.,.62)+vec3(go+seed,0.,seed);float k=den(p);if(k>.01){float o=0.;for(int j=1;j<6;j++)o+=den(p+normalize(vec3(sun.x,.5,.4))*float(j)*.16);float g=exp(-o*.75);float x=exp(-k*dt*1.5);L+=T*(1.-x)*mix(dim,lit,g)*(1.+1.2*pow(s,8.));T*=x;}}}
float v=smoothstep(.02,.22,d.y);c=mix(c,L+c*T,v);gl_FragColor=vec4(c,1.);}`); return sky; };
  return {
    sky() { const s = heaven(); draw(null, { s: s.texture, x: exposure }, `uniform sampler2D s;uniform float x;${PRINT}void main(){gl_FragColor=vec4(film(texture2D(s,u).rgb*x),1.);}`); },
    print() {
      const open = film.open || far, all = target(w, h), a = target(w >> 3, h >> 3), b = target(w >> 3, h >> 3);
      if (open) draw(all, { t: sum.texture }, 'uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}'); else draw(all, { t: sum.texture, s: heaven().texture }, 'uniform sampler2D t,s;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(c.rgb+texture2D(s,u).rgb*(1.-clamp(c.a,0.,1.)),1.);}');
      draw(a, { t: all.texture }, 'uniform sampler2D t;void main(){vec3 c=vec3(0.);for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)c+=min(texture2D(t,u+vec2(i,j)*.0006).rgb,vec3(4.));c/=25.;gl_FragColor=vec4(c*smoothstep(.5,1.6,dot(c,vec3(.33))),1.);}');
      for (let i = 0; i < 4; i++) for (const [from, to, x, y] of [[a, b, 1, 0], [b, a, 0, 1]]) draw(to, { t: from.texture, k: new THREE.Vector2((x * (i + 1)) / (w >> 3), (y * (i + 1)) / (h >> 3)) }, 'uniform sampler2D t;uniform vec2 k;void main(){vec3 c=vec3(0.);float n=0.;for(int i=-6;i<7;i++){float g=exp(-float(i*i)/14.);c+=texture2D(t,u+k*float(i)).rgb*g;n+=g;}gl_FragColor=vec4(c/n,1.);}');
      draw(null, { t: all.texture, b: a.texture, x: exposure }, `uniform sampler2D t,b;uniform float x;${PRINT}void main(){vec4 c=texture2D(t,u);float a=clamp(c.a,0.,1.);gl_FragColor=vec4(film((c.rgb/max(c.a,1e-4)+texture2D(b,u).rgb*.22)*x)*a,a);}`);
      used.forEach(o => o.dispose());
    },
  };
}
