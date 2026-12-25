// Chiêu của Tí Hon (id 17). tienQuang: đánh thường Tiên Quang, mốc giây ở QUANG. bocPha: tuyệt chiêu Tinh Linh Bộc Phá, mốc giây ở NHIP17 trong js/ult.js.
// Hạng R nên gọn: một viên đạn sáng, một quả cầu, vài hạt bụi tiên. Mỗi đám hạt chỉ một lần vẽ.
import * as THREE from 'three';
import { NHIP17 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, soft, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
import { mau, CS } from './vfx-ac-mong.js';
export const QUANG = { hien: .03, bay: .2, trung: .35 };   // hạt sáng hiện trong lòng bàn tay, rời tay, trúng đích (bằng wind trong js/data.js)
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, cao = new THREE.Vector2();

/* ---- hạt lấp lánh bốn cánh. d = (cỡ, độ rõ, màu 0 lá non .5 vàng kim 1 trắng ngà) ---- */
const chat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { H: { value: 700 } }, vertexShader: 'attribute vec3 d; uniform float H; varying float a, c; void main(){ a = d.y; c = d.z; vec4 q = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*q; gl_PointSize = d.x*projectionMatrix[1][1]*H/gl_Position.w; }',
  fragmentShader: `varying float a, c; void main(){ vec2 q = abs(gl_PointCoord - .5)*2.; float r = length(q); if (r > 1. || a <= 0.) discard; float s = smoothstep(1.,.55,pow(q.x + .001,.55) + pow(q.y + .001,.55)), g = smoothstep(1.,0.,r); vec3 k = c < .25 ? ${mau('#9be84a')} : c < .75 ? ${mau('#ffd23e')} : ${mau('#fff6d6')}; gl_FragColor = vec4(mix(k, vec3(1.,1.,.93), s*.6), a*clamp(s + g*g*.6,0.,1.));${CS}}` });
const dam = n => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('d', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const m = new THREE.Points(g, chat()); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 7; m.onBeforeRender = r => { r.getDrawingBufferSize(cao); m.material.uniforms.H.value = cao.y; }; return m; };
const MAU = [0, .5, 0, .5, 1];
// n hạt sống trong T giây. f(i, t, o): đặt o.x o.y o.z, o.s cỡ, o.a độ rõ
const hat = (F, n, T, f) => { const m = dam(n), P = m.geometry.attributes.position, D = m.geometry.attributes.d, o = {}; F.own(m, T, (q, k) => { for (let i = 0; i < n; i++) { o.x = o.y = o.z = 0; o.s = .3; o.a = 0; f(i, k * T, o); P.setXYZ(i, o.x, o.y, o.z); D.setXYZ(i, o.s, clamp(o.a), MAU[i % 5]); } P.needsUpdate = D.needsUpdate = true; }); };

const VANG = '#ffc928', CHANH = '#d8f04a', NON = '#8fdc4a', NGA = '#fffbe6';
// đích bám theo quái, lấy giữa thân
const nham = (F, uid, b) => { const p = b.clone(); return () => { const e = uid != null && F.quai?.(uid); return e ? p.set(e.g.position.x, e.g.position.y + .6 * e.g.scale.x, e.g.position.z) : p; }; };
// bụi tiên bung ra rồi tan
const bung = (F, p, r, n, T, s) => { const L = Array.from({ length: n }, (_, i) => { const y = 1 - (i + .5) / n * 2, a = i * 2.4, q = Math.sqrt(1 - y * y); return { x: Math.cos(a) * q, y, z: Math.sin(a) * q, v: rnd(.6, 1.1), s: s * rnd(.7, 1.25), t: rnd(.7, 1) }; }); hat(F, n, T, (i, t, o) => { const l = L[i], k = clamp(t / T / l.t), d = r * l.v * ease(k); o.x = p.x + l.x * d; o.y = Math.max(.15, p.y + l.y * d + .25 * k - k * k * .6); o.z = p.z + l.z * d; o.a = 1 - k * k; o.s = l.s * (1 - k * .5); }); };
/* ---- quả cầu sáng: lõi trắng ngà, vỏ vàng kim có viền xanh non, bên trong xoáy nhẹ ---- */
const CAU = new THREE.SphereGeometry(1, 20, 14), cau = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec3 n, p; void main(){ n = normalize(normalMatrix*normal); p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t, a; varying vec3 n, p; void main(){ float d = abs(n.z), s = .5 + .5*sin(atan(p.z,p.x)*3. + p.y*7. - t*9.); vec3 c = mix(${mau('#a9e24e')}, ${mau(VANG)}, smoothstep(.1,.5,d)); c = mix(c, ${mau(NGA)}, smoothstep(.55,.95,d + s*.16)); gl_FragColor = vec4(c, a*smoothstep(0.,.3,d));${CS}}` });

/* ========== ĐÁNH THƯỜNG: TIÊN QUANG ========== */
export function tienQuang(F, a, b, u, to) {
  const J = F.noi?.(u.uid), S = a.clone(), tay = () => J?.rb ? (J.rb.updateWorldMatrix(true, false), J.rb.localToWorld(S.set(0, -.44, .06))) : S, dich = nham(F, to.uid, b), Q = QUANG, T = Q.trung - Q.hien, P = V(0, 0, 0), cho = t => { if (t < Q.bay) return P.copy(tay()); const k = (t - Q.bay) / (Q.trung - Q.bay); return P.lerpVectors(S, dich(), k); };
  F.wait(Q.hien, () => { const f = (o, k) => { const t = Q.hien + k * T; o.position.copy(cho(t)); return em((t - Q.hien) / .15); }; const m = new THREE.Mesh(CAU.clone(), cau()); m.raycast = () => {}; m.renderOrder = 8; F.own(m, T, (o, k) => { o.scale.setScalar(.05 + .19 * f(o, k)); o.material.uniforms.t.value = k * T; }); puff(F, S, soft, VANG, T, 7, (o, k) => [1.5 * f(o, k), .8]); });
  F.wait(Q.bay, () => { const s = tay().clone(), T2 = Q.trung - Q.bay; F.ribbon(T2, .36, CHANH, .15, k => s.clone().lerp(dich(), k), .6, 10); F.ribbon(T2, .15, NGA, .12, k => s.clone().lerp(dich(), k), 1, 10); hat(F, 9, .5, (i, t, o) => { const k = (i + .5) / 9, g = clamp((t - k * T2) / .32); if (t < k * T2) return; const d = p.copy(s).lerp(dich(), k); o.x = d.x + Math.sin(i * 5) * .14; o.y = d.y + Math.cos(i * 3) * .14 - g * .25; o.z = d.z; o.a = 1 - g; o.s = .3; }); });
  const p = V(0, 0, 0); F.wait(Q.trung, () => { const c = dich().clone(); puff(F, c, soft, NGA, .16, 8, (o, k) => [1.5 + .9 * k, .95 * (1 - k)]); puff(F, c, soft, CHANH, .26, 6, (o, k) => [2.1 + .8 * k, .5 * (1 - k)]); bung(F, c, 1.25, 14, .5, .42); });
}

/* ========== TUYỆT CHIÊU: TINH LINH BỘC PHÁ ========== */
const sao5 = (x, h, r, q) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, l = h * (i % 2 ? r * q : r); x.lineTo(h + Math.cos(a) * l, h + Math.sin(a) * l); } x.closePath(); };
// ánh nổ hình ngôi sao: viền xanh non, thân vàng kim, lõi trắng ngà
const NO = paint(512, (x, h) => { x.lineJoin = 'round'; x.shadowColor = '#ffd23e'; x.shadowBlur = 46; x.fillStyle = 'rgba(160,226,84,.75)'; sao5(x, h, .84, .46); x.fill(); x.shadowBlur = 20; const g = x.createRadialGradient(h, h, 0, h, h, h * .76); g.addColorStop(0, '#fffdf0'); g.addColorStop(.42, '#fff0a0'); g.addColorStop(1, '#ffc21e'); x.fillStyle = g; sao5(x, h, .74, .45); x.fill(); x.shadowBlur = 0; x.fillStyle = 'rgba(255,253,240,.95)'; sao5(x, h, .42, .46); x.fill(); });
export const SAO = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, l = i % 2 ? .45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * l, Math.sin(a) * l); } return new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }).translate(0, 0, -.11); })();
export function bocPha(F, { u, c: at, uid }) {
  const N = NHIP17, J = F.noi?.(u.uid), S = V(u.x, 2, u.z), nguc = () => J?.body ? (J.body.updateWorldMatrix(true, false), J.body.localToWorld(S.set(0, 1.52, .78))) : S, dich = nham(F, uid, V(at.x, 1.2, at.z)), P = V(0, 0, 0), R = t => .5 * em((t - N.tu) / (N.phong - N.tu)) + .06, cho = t => t < N.phong ? P.copy(nguc()) : P.lerpVectors(S, dich(), ((t - N.phong) / (N.no - N.phong)) ** 1.2);
  F.wait(N.tu, () => { const T = N.no - N.tu, m = new THREE.Mesh(CAU.clone(), cau()); m.raycast = () => {}; m.renderOrder = 8; F.own(m, T, (o, k) => { const t = N.tu + k * T; o.position.copy(cho(t)); o.scale.setScalar(R(t) * (1 + .05 * Math.sin(t * 34))); o.material.uniforms.t.value = t; }); puff(F, S, soft, VANG, T, 7, (o, k) => { const t = N.tu + k * T; o.position.copy(cho(t)); return [R(t) * 5.4, .7]; });
    // bụi tiên bị hút vào cầu, vài ngôi sao nhỏ xoay quanh
    const T1 = N.phong - N.tu; hat(F, 20, T1, (i, t, o) => { const q = (i / 20 + t * 1.5) % 1, a = i * 2.4 + t * 3, r = 1.35 * (1 - q) + .1, p = nguc(); o.x = p.x + Math.cos(a) * r; o.y = p.y + Math.sin(a * 1.3 + i) * r * .7; o.z = p.z + Math.sin(a) * r; o.a = Math.sin(q * PI) * Math.min(1, t * 5, (T1 - t) * 9); o.s = .34; });
    dan(F, SAO, 4, N.no - N.tu, (i, t, o) => { const s = N.tu + t, k = em((s - .45) / .25) * (s > N.phong ? 1 - em((s - N.phong) / .2) : 1), a = i / 4 * TAU + s * 5.5, r = R(s) + .34; o.position.copy(cho(s)).add(V(Math.cos(a) * r, Math.sin(a * 1 + i) * r * .45, Math.sin(a) * r)); o.rotation.set(0, s * 4 + i, .3); o.scale.setScalar(.13 * k); }, new THREE.MeshBasicMaterial({ color: '#ffe05a' })); });
  F.wait(N.phong, () => { const s = nguc().clone(), T = N.no - N.phong; puff(F, s, soft, NGA, .2, 8, (o, k) => [1.6 + k, .8 * (1 - k)]); F.ribbon(T, .85, NON, .24, k => s.clone().lerp(dich(), k ** 1.2), .5, 14); F.ribbon(T, .42, '#ffe98a', .2, k => s.clone().lerp(dich(), k ** 1.2), .95, 14); });
  // nổ hình ngôi sao, chỉ gọn quanh một mục tiêu
  F.wait(N.no, () => { const p = dich().clone(); puff(F, p, soft, NGA, .22, 9, (o, k) => [3.2 + 1.4 * k, .95 * (1 - k)]); puff(F, p, NO, '#ffffff', .52, 10, (o, k) => { o.material.depthTest = false; o.material.rotation = -.25 + .35 * ease(k); return [1.5 + 4.6 * ease(clamp(k * 1.8)), Math.min(1, (1 - k) * 2.2)]; }); puff(F, p, soft, CHANH, .5, 6, (o, k) => [4.4 + k, .4 * (1 - k)]); bung(F, p, 2.3, 26, .8, .5); });
}
