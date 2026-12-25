// Khe nứt dung nham trên mặt đất, vẽ hoàn toàn trong shader: mạng khe gãy lởm chởm, thưa dần ra xa, có vách tối, dung nham chảy ở đáy, mép đất vênh lên, hơi nóng hắt quanh khe, rồi nguội dần.
import * as THREE from 'three';
import { DUOI } from './duoi.js';
import { rnd, clamp } from './vfx-dia-chan.js';
const PHANG = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
const FRAG = `uniform float t, mo, nguoi, R, rong, a0; varying vec2 q;
  vec2 bam2(vec2 p){ p = vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3))); return fract(sin(p)*43758.545); } float bam(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.545); }
  float nh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(bam(i), bam(i + vec2(1,0)), f.x), mix(bam(i + vec2(0,1)), bam(i + vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ return nh(p)*.5 + nh(p*2.1 + 7.)*.28 + nh(p*4.3 + 3.)*.15 + nh(p*9.1)*.07; }
  // khoảng cách tới khe gần nhất và độ mạnh riêng của khe đó
  vec3 khe(vec2 p, float o){ vec2 n = floor(p), f = fract(p), g0, r0; float m = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i),float(j)), r = g + .12 + .76*bam2(n + g + o) - f; float d = dot(r,r); if (d < m) { m = d; r0 = r; g0 = g; } } m = 9.; float s = 0.; vec2 a = bam2(n + g0 + o); for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = g0 + vec2(float(i),float(j)), b = bam2(n + g + o), r = g + .12 + .76*b - f; if (dot(r0 - r, r0 - r) > .0001) { float d = dot(.5*(r0 + r), normalize(r - r0)); if (d < m) { m = d; s = fract((a.x + b.x)*7.31 + (a.y + b.y)*3.77); } } } return vec3(m, s, bam(n + g0 + o)); }
  // trả về: khoảng cách tới mép khe (âm là trong lòng khe), nửa bề rộng, sắc riêng từng mảng đất
  // một chùm khe tỏa từ tâm: n nhánh, mỗi nhánh dài ngắn khác nhau, thon dần tới ngọn
  vec2 tia(vec2 u, float n, float o, float r0, float day){ float r = length(u), a = atan(u.y,u.x)/6.28318*n + o, i = mod(floor(a + .5), n), h = bam(vec2(i, o*3.1)), d = abs(fract(a + .5) - .5 + (h - .5)*.0)/n*6.28318*r, L = R*(.55 + .43*h), k = r/L; float wd = day*pow(max(0.,1. - k), .75)*smoothstep(r0*.75, r0*1.5 + .01, r + step(r0,.01)); return vec2(d - wd, wd); }
  // gãy khúc: nhiễu tam giác cho đường nứt thẳng từng đoạn thay vì uốn cong
  vec2 gay(vec2 p){ vec2 a = abs(fract(p*vec2(1.,.83) + vec2(p.y,p.x)*.31) - .5), b = abs(fract(p*2.3 + vec2(p.y,-p.x)*.7 + .37) - .5); return (a - .25)*1.2 + (b - .25)*.5; }
  vec3 nut(vec2 p){ float r = length(p), g = smoothstep(0.,R*.35,r); vec2 w = vec2(fbm(p*.1 + a0), fbm(p*.1 + a0 + 19.)) - .5, z = gay(p*.16 + a0), z2 = gay(p*.55 + a0*2.), z3 = vec2(nh(p*3.4), nh(p*3.4 + 11.)) - .5; float be = .62 + .76*nh(p*.6 + a0);
    vec2 u = p + w*7.*g + z*3.*g + z2*.55 + z3*.16; vec2 A = tia(u, 6., a0, R*.13, rong*be), B = tia(p - w*8.*g + z*4.2*g + z2*.5 + z3*.14, 9., a0*1.7, R*.22, rong*.42*be); vec3 o = vec3(A, 0.); if (B.x < o.x) o.xy = B;
    float lo = 3.7, k = r/R; vec3 C = khe((p + z2*.7 + z3*.2)/lo + a0, a0); float cw = rong*.52*be*smoothstep(.46,.1,k + (fbm(p*.22 + a0*1.3) - .5)*.55); C.x = C.x*lo - cw; if (cw > .03 && C.x < o.x) o.xy = vec2(C.x, cw); o.z = C.z; return o; }
  void main(){ vec2 p = q*R; float r = length(p), song = mo*R*1.12 - r + (fbm(p*.5 + a0) - .5)*4.; if (r > R || song < 0.) discard; float hien = smoothstep(0.,2.2,song);
    vec3 N = nut(p); float w = max(N.y*hien, .001), d = N.x + (N.y - w), nong = 1. - nguoi, xa = 1. - smoothstep(.72,1.,r/R); vec2 e = vec2(.14,0.); vec2 gr = vec2(nut(p + e.xy).x - N.x, nut(p + e.yx).x - N.x)/.14; float sang = dot(normalize(gr + 1e-4), normalize(vec2(-.5,-.8)));
    vec3 c = vec3(0.); float al = 0.; float hat = fbm(p*2.6), min2 = nh(p*13.);
    // đất quanh khe: cháy sậm, mỗi mảng một sắc, mép vênh bắt sáng một bên
    float chay = (1. - smoothstep(.5,1.15,r/(R*.42) + (fbm(p*.45 + a0) - .5)*1.5 + (hat - .5)*.35))*.95; vec3 dat = mix(vec3(.045,.022,.011), vec3(.15,.082,.042), hat*.7 + min2*.3)*(.7 + .6*N.z); c = dat; al = chay*hien;
    float mep = smoothstep(.55 + w*.8, .0, d)*step(.03,N.y)*hien; vec3 dm = dat*(1.25 + 1.5*max(sang,0.) - .75*max(-sang,0.)); c = mix(c, dm, mep); al = max(al, mep*(.55 + .4*min2));
    // hơi nóng hắt lên đất
    float hoi = exp(-max(d,0.)*2.2/(.25 + N.y))*smoothstep(.02,.2,N.y)*hien*nong; c = mix(c, c + vec3(.9,.1,.0), hoi*(.6 + .15*sin(t*7. + r))); al = max(al, hoi*.6);
    // lòng khe: vách tối xuống sâu rồi tới dung nham
    if (d < 0. && N.y > .04) { float s = clamp(-d/w,0.,1.), xaB = .3 - .26*gr.y/(length(gr) + 1e-4), vach = smoothstep(xaB, xaB + .3 + .2*(hat - .5), s); vec2 ch = p*1.2 + vec2(t*.35,-t*.22); float ld = fbm(ch + 2.*fbm(p*.8 - t*.18)), dem = 0.; vec3 lua = mix(vec3(.72,.06,.0), vec3(1.,.27,.008), smoothstep(.22,.42,ld)); lua = mix(lua, vec3(1.,.62,.12), smoothstep(.42,.5,ld)*smoothstep(.5,1.,s)*.8); lua = mix(lua, vec3(.05,.006,.002), smoothstep(.54,.62,ld)*.985); lua = mix(vec3(.11,.012,.003)*(.4 + ld), lua, nong*nong); vec3 vd = dat*(.22 + .35*max(-sang,0.)) + vec3(.7,.06,.0)*nong*smoothstep(.12,.7,s)*.55; c = mix(vd, lua, vach); al = 1.; }
    al *= xa*(1. - smoothstep(.72,1.,nguoi)); if (al < .01) discard; gl_FragColor = vec4(c, al);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// p: tâm, R: bán kính, rong: nửa bề rộng khe ở tâm, mo: giây để nứt lan hết, T: tổng thời gian, giu: tới lúc nào mới bắt đầu nguội
export function kheNut(F, p, { R, rong, mo, T, giu = .35, order = 2 }) {
  if (F.busy) return; const m = new THREE.Mesh(PHANG.clone(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, ...DUOI, uniforms: { t: { value: 0 }, mo: { value: 0 }, nguoi: { value: 0 }, R: { value: R }, rong: { value: rong }, a0: { value: rnd(0, 90) } }, vertexShader: 'varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: FRAG }));
  m.position.set(p.x, .24, p.z); m.scale.set(R, 1, R); m.renderOrder = order; m.raycast = () => {}; m.frustumCulled = false; const U = m.material.uniforms; F.own(m, T, (o, k) => { const t = k * T; U.t.value = t; U.mo.value = 1 - (1 - clamp(t / mo)) ** 2.2; U.nguoi.value = clamp((k - giu) / (1 - giu)); });
}
// chất đá thật cho mảng đất và đá văng (vẽ hàng loạt): sần, sáng theo mặt gãy, phần chân còn ánh nóng
export const daThat = () => new THREE.ShaderMaterial({ side: 2, uniforms: {}, vertexShader: 'varying vec3 p, w; varying float s; void main(){ mat4 M = modelMatrix; #ifdef USE_INSTANCING\n M = modelMatrix*instanceMatrix;\n #endif\n s = fract(M[3].x*3.17 + M[3].z*1.31); p = position; vec4 a = M*vec4(position,1.); w = a.xyz; gl_Position = projectionMatrix*viewMatrix*a; }'.replace('mat4 M = modelMatrix; #ifdef', 'mat4 M = modelMatrix;\n#ifdef'), fragmentShader: `varying vec3 p, w; varying float s; float bam(vec3 q){ return fract(sin(dot(q, vec3(12.99,78.23,37.72)))*43758.5); } float nh(vec3 q){ vec3 i = floor(q), f = fract(q); f = f*f*(3. - 2.*f); vec2 e = vec2(0.,1.); return mix(mix(mix(bam(i), bam(i + e.yxx), f.x), mix(bam(i + e.xyx), bam(i + e.yyx), f.x), f.y), mix(mix(bam(i + e.xxy), bam(i + e.yxy), f.x), mix(bam(i + e.xyy), bam(i + e.yyy), f.x), f.y), f.z); }
  void main(){ vec3 N = normalize(cross(dFdx(w), dFdy(w))), W = normalize(cameraPosition - w); if (dot(N,W) < 0.) N = -N; float n = nh(p*2.4 + s*50.)*.6 + nh(p*7. + s*50.)*.4; vec3 c = mix(vec3(.05,.027,.016), vec3(.21,.12,.065), n)*(.75 + .5*s); c = mix(c, vec3(.33,.2,.1), smoothstep(.6,.95,N.y)*.35); c *= (.45 + .75*max(dot(N, normalize(vec3(-.35,.8,.45))),0.))*1.35; c += vec3(1.,.2,.015)*smoothstep(.9,-.1,w.y)*.38*(.5 + n); gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
  }` });
