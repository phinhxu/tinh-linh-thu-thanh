// Model Khổng Lồ (id 22): hộ vệ cổ đại bằng đá tự nhiên. Phiến đá xếp chồng, khe nứt sáng xanh ngọc, tim tinh thể ở ngực, rêu và tinh thể mọc trên vai lưng tay.
// Khớp riêng: "la" "ra" vai, "lb" "rb" cẳng tay và nắm đấm, "bay" đá vụn lơ lửng, "tim" tinh thể ngực.
import * as THREE from 'three';
import { NHIP22 } from './ult.js';
export const CHAM = .4;   // giây từ lúc vung tay tới lúc nắm đấm chạm đất, khớp với wind trong js/data.js
export const PIVOT22 = { body: [0, 0, 0], head: [0, 2.72, .2], la: [-1.2, 2.42, 0], ra: [1.2, 2.42, 0], lb: [-.12, -.92, .06, 'la'], rb: [.12, -.92, .06, 'ra'], ll: [-.46, .98, 0], rl: [.46, .98, 0], tim: [0, 2.0, .56], bay: [0, 1.7, 0] };
const D1 = '#4b4e54', D2 = '#5d5c5c', D3 = '#6f675d', D4 = '#3a3d44', D5 = '#827a6e', NG = '#35dcbc', SA = '#c9fff1', NG2 = '#189a86', RE = '#5f8f3c', RE2 = '#7fb04a', RE3 = '#476f30', PI = Math.PI;
// tảng đá thô: khối hộp chia nhỏ, vát góc và xô lệch ngẫu nhiên
const da = (seed, vat = .17, xo = .1) => { let q = seed; const R = () => (q = q * 16807 % 2147483647) / 2147483647 - .5, g = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2), p = g.attributes.position, m = {}; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = [x, y, z].map(v => Math.round(v * 2)).join(); if (!m[k]) { const e = [x, y, z].filter(v => Math.abs(v) > .4).length, s = e === 3 ? 1 - vat : e === 2 ? 1 - vat * .35 : 1.03; m[k] = [x * s + R() * xo, y * s + R() * xo, z * s + R() * xo]; } p.setXYZ(i, ...m[k]); } return g.toNonIndexed(); };
export const STONES = { da1: da(11), da2: da(29), da3: da(53, .24, .14), da4: da(71, .1, .07), reu: da(97, .3, .2) };
export function nguoiDa(f) {
  f.joint = PIVOT22; f.scale = 1.42; const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w]; let dem = 0;
  const K = ['da1', 'da2', 'da3', 'da4'], T = (j, c, x, y, z, w, h, d, r = [0, 0, 0], s) => f.p(j, s || K[dem++ % 4], c, [x, y, z], [w, h, d], r);
  const nut = (j, pts, w = .05) => { for (let i = 1; i < pts.length; i++) { const A = V(...pts[i - 1]), B = V(...pts[i]), d = B.clone().sub(A), l = d.length(), t = (i - .5) / (pts.length - 1), k = w * (.55 + Math.sin(t * PI) * .6); f.g(j, 'box', NG, A.add(B).multiplyScalar(.5).toArray(), [k, l * 1.12, .05], arr(Q().setFromUnitVectors(Y, d.normalize()))); } };
  const tt = (j, x, y, z, d, l, w) => { const v = V(...d).normalize(), q = arr(Q().setFromUnitVectors(Y, v)), c = V(x, y, z).addScaledVector(v, l * .32); f.p(j, 'octa', NG2, c.toArray(), [w, l, w], q).g(j, 'octa', NG, c.clone().add(V(w * .08, 0, w * .14)).toArray(), [w * .74, l * .9, w * .82], q).g(j, 'octa', SA, c.clone().add(V(w * .1, l * .08, w * .24)).toArray(), [w * .3, l * .5, w * .55], q); };
  const reu = (j, x, y, z, w, h, d, r = [0, 0, 0]) => { f.p(j, 'reu', RE, [x, y, z], [w, h, d], r).p(j, 'reu', RE2, [x + w * .12, y + h * .3, z + d * .06], [w * .6, h * .8, d * .62], r); };

  /* ---- lõi năng lượng lộ ra ở các khe giữa phiến đá ---- */
  for (const [y, w, h, d] of [[1.2, .92, .5, .62], [1.55, 1.12, .3, .74], [2.0, 1.5, .5, .84], [2.48, 1.55, .3, .84]]) f.g('body', 'box', NG, [0, y, 0], [w, h, d]);
  /* ---- hông, bụng, ngực: phiến đá xếp chồng ---- */
  T('body', D4, 0, 1.08, 0, 1.18, .34, .86); T('body', D2, -.33, 1.42, .04, .66, .28, .88, [0, .06, .05]); T('body', D1, .34, 1.41, .03, .64, .29, .9, [0, -.08, -.04]); T('body', D3, 0, 1.4, -.12, .7, .32, .8);
  T('body', D1, -.5, 1.76, .06, .84, .34, 1.04, [0, .05, .04]); T('body', D3, .5, 1.75, .05, .86, .33, 1.06, [0, -.06, -.05]);
  T('body', D2, -.62, 2.2, .06, .96, .5, 1.16, [.03, .08, .05]); T('body', D1, .63, 2.2, .06, .96, .5, 1.18, [.02, -.08, -.04]); T('body', D3, 0, 2.27, -.14, .9, .62, .96);
  T('body', D3, -.5, 2.62, -.02, .98, .28, 1.02, [0, .1, .1]); T('body', D5, .5, 2.62, -.03, .98, .28, 1.02, [0, -.1, -.1]); T('body', D4, 0, 2.62, -.16, .78, .34, .84);
  /* ---- lưng gù đá, rêu và tinh thể ---- */
  T('body', D1, -.42, 2.3, -.56, .82, .72, .5, [.12, .1, .1]); T('body', D3, .44, 2.36, -.55, .8, .66, .52, [.1, -.12, -.12]); T('body', D2, 0, 1.82, -.52, .96, .46, .42); T('body', D4, .05, 2.7, -.55, .7, .4, .5, [.3, 0, .1]);
  reu('body', -.4, 2.68, -.5, .74, .14, .56, [.2, .2, .1]); reu('body', .5, 2.02, -.8, .4, .32, .1); reu('body', -.62, 2.79, .1, .5, .1, .56, [0, .3, .08]); for (const [x, y, z, d, l, w] of [[.2, 2.82, -.62, [.1, 1, -.5], .8, .26], [.46, 2.66, -.74, [.5, 1, -.8], .58, .2], [-.06, 2.72, -.76, [-.3, 1, -.9], .5, .18], [-.6, 2.4, -.8, [-.6, .5, -1], .42, .17]]) tt('body', x, y, z, d, l, w);
  nut('body', [[-.96, 2.36, .66], [-.74, 2.24, .68], [-.6, 2.31, .68], [-.36, 2.12, .68]]); nut('body', [[.94, 2.05, .67], [.72, 2.14, .69], [.62, 2.02, .69], [.38, 2.1, .69]]); nut('body', [[-.62, 1.86, .6], [-.5, 1.72, .61], [-.56, 1.62, .6]], .04); nut('body', [[.6, 1.86, .61], [.46, 1.76, .62], [.52, 1.62, .61]], .04); nut('body', [[.1, 2.55, -.82], [-.1, 2.3, -.83], [.06, 2.12, -.8], [-.08, 1.86, -.75]], .06);

  /* ---- tim tinh thể: hốc đá tối, viên lớn nhiều lớp, mảnh nhỏ bao quanh ---- */
  f.p('tim', 'octa', '#17252a', [0, 0, -.02], [.86, 1.02, .34]); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2; T('tim', [D4, D1, D3][i % 3], Math.cos(a) * .42, Math.sin(a) * .5, .02, .3, .24, .32, [0, 0, a]); }
  f.g('tim', 'octa', NG2, [0, 0, .1], [.62, .84, .5]).g('tim', 'octa', NG, [.02, .01, .16], [.5, .7, .5], [0, .4, 0]).g('tim', 'octa', SA, [.03, .05, .24], [.24, .42, .44]); for (const [x, y, r] of [[-.22, .2, .5], [.24, .16, -.6], [-.2, -.22, 2.5], [.2, -.24, -2.5]]) f.g('tim', 'octa', NG, [x, y, .16], [.12, .32, .14], [0, 0, r]);

  /* ---- đầu nhỏ bằng đá thô ---- */
  T('head', D2, 0, .3, 0, .66, .56, .62, [0, 0, 0], 'da4'); T('head', D3, 0, .57, -.04, .6, .2, .58, [0, .1, .04]); T('head', D5, 0, .4, .27, .72, .16, .24, [.14, 0, .02]); T('head', D1, 0, .07, .1, .58, .22, .56, [0, 0, -.02]); T('head', D3, 0, .23, .34, .14, .24, .14); for (const k of [-1, 1]) { T('head', D1, k * .33, .2, .06, .16, .4, .46, [0, 0, k * .08]); f.p('head', 'box', '#14181c', [k * .165, .27, .3], [.21, .13, .06]).g('head', 'box', NG, [k * .165, .268, .325], [.15, .075, .03], [0, 0, k * .16]).g('head', 'box', SA, [k * .165, .268, .336], [.07, .055, .03], [0, 0, k * .16]); }
  f.p('head', 'box', '#1c2024', [0, .1, .375], [.3, .035, .03]); nut('head', [[.2, .66, .24], [.12, .54, .33], [.2, .46, .4]], .035); reu('head', -.16, .68, -.08, .34, .1, .36, [0, .4, .1]); T('head', D4, 0, -.06, -.04, .56, .2, .5);

  /* ---- hai tay khổng lồ, chân ngắn bàn rộng ---- */
  for (const [k, a, b, l] of [[-1, 'la', 'lb', 'll'], [1, 'ra', 'rb', 'rl']]) {
    T(a, k < 0 ? D3 : D2, k * .14, .06, 0, 1.0, .78, 1.02, [0, k * .15, -k * .16]); T(a, k < 0 ? D5 : D3, k * .2, .4, -.04, .74, .26, .78, [0, k * .3, -k * .22]); T(a, D4, k * .5, -.02, .06, .34, .5, .62, [0, 0, -k * .1]); f.g(a, 'box', NG, [k * .06, -.42, .02], [.4, .3, .42]); T(a, D1, k * .06, -.52, .02, .58, .36, .6, [0, .1 * k, .05]); f.g(a, 'box', NG, [k * .08, -.78, .04], [.36, .24, .38]);
    nut(a, [[k * -.1, .3, .52], [k * .12, .16, .53], [k * .04, .02, .53], [k * .28, -.16, .52]]); reu(a, k * .12, .54, .06, .72, .12, .66, [0, k * .3, -k * .2]); if (k > 0) { tt(a, .38, .44, -.12, [.7, 1, -.2], .66, .22); tt(a, .14, .5, -.26, [.1, 1, -.5], .46, .17); } else { tt(a, -.4, .4, -.2, [-.8, 1, -.3], .48, .18); reu(a, -.62, .02, .12, .1, .4, .36); }
    // cẳng tay loe to dần xuống nắm đấm bốn ngón
    T(b, D2, 0, -.1, 0, .72, .38, .76, [0, 0, k * .04]); f.g(b, 'box', NG, [0, -.3, .02], [.52, .2, .56]); T(b, k < 0 ? D1 : D3, k * .04, -.5, .02, .94, .42, .96, [0, k * .12, -k * .03]); T(b, D4, k * .5, -.4, 0, .22, .6, .6, [0, 0, k * .1]); f.g(b, 'box', NG, [0, -.72, .04], [.62, .14, .64]);
    T(b, D2, 0, -.96, .02, .9, .46, .84, [0, 0, 0], 'da4'); for (let i = 0; i < 4; i++) T(b, [D3, D1, D5, D2][i], -.33 + i * .22, -1.0, .44, .21, .42, .26, [.12, 0, 0]); T(b, D3, -k * .46, -.92, .2, .24, .34, .44, [0, 0, k * .2]); nut(b, [[-.24, -.38, .5], [-.06, -.48, .52], [-.14, -.58, .52], [.12, -.7, .5]], .045);
    if (k < 0) { reu(b, -.1, -.26, .3, .56, .12, .4, [.3, 0, 0]); tt(b, -.52, -.34, .14, [-1, .7, .2], .42, .16); } else { tt(b, .56, -.44, -.1, [1, .6, -.2], .5, .18); tt(b, .52, -.24, .16, [.8, 1, .2], .34, .14); reu(b, .3, -.72, .42, .32, .12, .16); }
    T(l, D1, 0, -.22, 0, .64, .4, .68); f.g(l, 'box', NG, [0, -.44, 0], [.46, .16, .5]); T(l, D3, 0, -.6, .03, .74, .3, .78, [0, k * .1, 0]); T(l, D4, k * .04, -.84, .14, .92, .27, 1.08, [0, -k * .08, 0], 'da4'); for (let i = -1; i < 2; i++) T(l, [D2, D5, D2][i + 1], k * .04 + i * .28, -.88, .66, .26, .2, .24); nut(l, [[-.14, -.5, .43], [.02, -.6, .44], [-.06, -.72, .43]], .035);
  } reu('ll', -.2, -.7, .3, .34, .08, .3); reu('rl', .3, -.72, -.16, .3, .1, .4);

  /* ---- đá vụn lơ lửng ---- */
  [[.3, 1.95, .7, .2], [1.35, 2.05, -.5, .15], [2.4, 1.9, 1.0, .17], [3.4, 2.05, .1, .21], [4.4, 1.95, .9, .14], [5.4, 2.0, -.6, .17]].forEach(([a, r, y, s], i) => { const x = Math.sin(a) * r, z = Math.cos(a) * r; T('bay', [D1, D3, D2][i % 3], x, y, z, s, s * 1.3, s, [a, a, 0], 'da3'); f.g('bay', 'octa', NG, [x + s * .1, y - s * .2, z + s * .1], [s * .75, s * 1.1, s * .95], [a, 0, .4]); });
}
let TEX; const glow = () => TEX ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(220,255,246,.95)'); g.addColorStop(.35, 'rgba(60,226,194,.5)'); g.addColorStop(1, 'rgba(30,190,160,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const MAUS = {}, mau = c => (MAUS[c] ||= (() => { const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(e); })());
export function sang22(J) {
  J.quang = []; const them = (j, p, s, o, map, color = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: o, depthWrite: false })); m.position.set(...p); m.scale.setScalar(s); m.raycast = () => {}; J[j].add(m); return m; };
  for (const [j, p, s, o] of [['tim', [0, 0, .45], 1.7, .75], ['head', [-.165, .27, .42], .42, .8], ['head', [.165, .27, .42], .42, .8]]) J.quang.push([them(j, p, s, o, glow()), o]);
  // lớp sáng cam phủ lên tinh thể ngực khi ra đòn
  J.cam = []; for (const [c, w, h, z] of [['#ff8a1e', .66, .88, .12], ['#ffc04a', .52, .72, .18], ['#fff0c4', .26, .44, .27]]) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.5), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0 })); m.position.z = z; m.scale.set(w, h, .5); m.raycast = () => {}; J.tim.add(m); J.cam.push([m, 1]); } J.cam.push([them('tim', [0, 0, .6], 2.6, 0, mau('w'), '#ff9d2e'), .95]);
  // đốm năng lượng chạy từ vai xuống nắm đấm khi tung tuyệt chiêu
  J.chay = []; for (const [a, b] of [['la', 'lb'], ['ra', 'rb']]) [[a, .1, .5], [a, -.42, .42], [a, -.78, .4], [b, -.3, .5], [b, -.55, .56], [b, -.8, .5], [b, -1.1, .4]].forEach(([j, y, z], i) => J.chay.push([them(j, [0, y, z], 1.15, 0, mau('w'), i % 2 ? '#8dffe6' : '#35dcbc'), i / 6]));
}
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// thở nặng nề; ra đòn: tay phải nâng lên, ngực sáng cam, đấm nện xuống chỗ quái. J.at: giây từ lúc ra đòn, J.xa: khoảng cách tới quái
export function dang22(J, t) {
  const s = Math.sin(t * 1.3), q = J.at ?? 9, len = em(q / .27), xuong = q < .3 ? 0 : Math.min(1, ((q - .3) / (CHAM - .3)) ** 2), ve = em((q - .72) / .5), g = len * (1 - xuong), d = xuong * (1 - ve), lao = Math.max(-.7, Math.min(3.6, (J.xa ?? 2.5) - 2.55)), toi = em((q - .08) / (CHAM - .08)) * (1 - ve), nhay = q < CHAM ? Math.sin(Math.max(0, (q - .08) / (CHAM - .08)) * PI) * .45 : Math.sin(ve * PI) * .25;
  J.body.position.set(0, s * .02 - d * .08 + nhay * Math.min(1, Math.max(0, lao)), toi * lao); J.body.rotation.set(.03 - g * .12 + d * .5, g * -.25 + d * .46, 0); J.head.rotation.set(-s * .03 - d * .3, Math.sin(t * .5) * .16 * (1 - Math.max(g, d)), 0);
  J.la.rotation.set(-.12 + s * .03 - g * 2.55 - d * .82, 0, -.1 - g * .12 + d * .16); J.lb.rotation.set(-.32 - g * .55 + d * .22, 0, .08); J.lb.position.set(-.12, -.92 - g * .2, .06 + g * .04); J.la.position.y = 2.42 + g * .14;
  J.ra.rotation.set(-.12 - s * .03 + d * .5 + g * .2, 0, .1 + d * .15); J.rb.rotation.set(-.32 - g * .2, 0, -.08); J.ll.rotation.x = -d * .42; J.rl.rotation.x = -d * .42 + d * .1; J.head.position.z = .2;
  J.bay.rotation.y = t * .35; J.bay.position.y = 1.7 + Math.sin(t * 1.1) * .1 + g * .3; if (!J.quang) return;
  const cam = Math.max(em(q / .2) * (1 - em((q - .55) / .5)), 0); for (const [m, o] of J.quang) m.material.opacity = o * (.78 + .22 * Math.sin(t * 2.6)); for (const [m, o] of J.cam) { m.material.opacity = q < 2 ? cam * o : 0; m.visible = m.material.opacity > .01; } for (const [m] of J.chay) m.visible = false;
}
// tuyệt chiêu: giơ hai tay, cúi người nện cả hai nắm đấm, năng lượng chạy từ ngực xuống tay, giữ tới khi cột cuối trồi lên. t: giây từ lúc bấm
export function ult22(J, t) {
  const N = NHIP22, het = N.cot + 8 * N.gian + N.cuoi + .35; if (t > het + .6) return false; const g = em(t / .28) * (1 - em((t - .3) / (N.dap - .3))), d = (t < .3 ? 0 : Math.min(1, ((t - .3) / (N.dap - .3)) ** 2)) * (1 - em((t - het) / .55)), r = d > .9 ? Math.sin(t * 45) * .012 : 0;
  J.body.position.set(r, -d * .3, d * .1); J.body.rotation.set(-g * .16 + d * .62, 0, 0); J.head.rotation.set(-d * .5, 0, 0);
  for (const [a, b, k] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { J[a].rotation.set(-.12 - g * 2.7 - d * .72, 0, k * (.1 - g * .1 - d * .02)); J[b].rotation.set(-.32 - g * .4 + d * .28, 0, -k * .08); J[b].position.y = -.92 - g * .16; } J.ll.rotation.x = J.rl.rotation.x = -d * .62; J.ll.position.y = J.rl.position.y = .98 + d * .1;
  if (J.quang) { J.quang[0][0].material.opacity = Math.min(1, .75 + d * .5 + Math.sin(t * 18) * .15 * d); J.quang[0][0].scale.setScalar(1.7 + d * 1.5); for (const [m, s] of J.chay) { const p = Math.max(0, Math.min(1, (t - N.dap - s * .28) / .1)); m.material.opacity = p * d * (.7 + .3 * Math.sin(t * 16 - s * 7)); m.visible = m.material.opacity > .01; } }
  if (t > het + .58 && J.quang) { J.quang[0][0].scale.setScalar(1.7); J.ll.position.y = J.rl.position.y = .98; J.ll.rotation.x = J.rl.rotation.x = 0; } return true;
}
