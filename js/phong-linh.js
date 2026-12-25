// Model Phong Linh (id 1): nữ thần gió theo tranh gốc của chủ game. Mái tóc dài vuốt ngược ra sau rồi cuộn quanh người xuống tận đất.
// Khối đầu và chiều cao thân bằng Cung Thủ. Khớp riêng: "coil" suối tóc, "gust" gió xoáy dưới chân.
import * as THREE from 'three';
export const PIVOT1 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.64, 2.06, 0], ra: [.64, 2.06, 0], ll: [-.24, .98, 0], rl: [.24, .98, 0], coil: [0, 0, 0], gust: [0, 0, 0] };
const SKIN = '#c6d59c', SKIN2 = '#aebd84', LIGHT = '#f5f8d2', CREAM = '#e3edb6', BASE = '#cddb9f', MID = '#b0c186', SHADE = '#8c996a', DARK = '#66704a', MINT = '#e4f8bb', FOG = '#bcc8bd', PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// đường đi của suối tóc: từ đỉnh đầu vòng cao ra sau lưng, rồi cuộn ba vòng rộng quanh người
const PATH = (() => {
  const p = [V(-.05, 3.02, .12), V(.12, 3.34, -.35), V(.55, 3.48, -.78), V(1.08, 3.2, -1.05), V(1.46, 2.62, -1.02), V(1.6, 2.02, -.78)], y0 = 1.4, turns = 2.4;
  for (let i = 0; i <= 26; i++) { const k = i / 26, a = 1.72 - k * turns * 2 * PI, r = 1.42 + Math.sin(k * 9) * .13 - k * .16, y = y0 - k * 1.3 + Math.sin(a + 1.2) * .17 * (1 - k * .75); p.push(V(Math.sin(a) * r, Math.max(.08, y), Math.cos(a) * r)); }
  return new THREE.CatmullRomCurve3(p, false, 'centripetal');
})();
// một lọn tóc: ống thon dần chạy song song với đường chính
function strand(ph, spread, thick, from, to, wave) {
  const N = 76, S = 6, rings = [], up = V(0, 1, 0);
  for (let i = 0; i <= N; i++) {
    const k = i / N, t = from + (to - from) * k, c = PATH.getPoint(t), d = PATH.getTangent(t), side = d.clone().cross(up).normalize(), top = side.clone().cross(d).normalize(), body = Math.min(1.2, .75 + t * 5) * (1 - Math.max(0, Math.min(1, (t - .1) / .3)) * .42) * (1 - Math.max(0, t - .5) / .5 * .55), end = Math.min(1, (1 - k) * 7) ** .8 * Math.min(1, .5 + k * 6);
    const a = ph + t * wave, o = c.addScaledVector(top, Math.sin(a) * spread * body).addScaledVector(side, Math.cos(a) * spread * .5 * body), r = thick * body * end + .006, ring = [];
    for (let j = 0; j < S; j++) { const q = j / S * 2 * PI; ring.push(o.clone().addScaledVector(top, Math.sin(q) * r).addScaledVector(side, Math.cos(q) * r * .8)); } ring.forEach(v => { v.y = Math.max(.012, v.y); }); rings.push(ring);
  }
  const P = []; for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = rings[i][j], b = rings[i][(j + 1) % S], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % S]; for (const v of [a, c, b, b, c, d]) P.push(v.x, v.y, v.z); }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
}
export const GUSTS = { hair0: strand(0, 0, .2, 0, .97, 0) }; const TONE = [MID];
[[BASE, .19, .125], [LIGHT, .2, .105], [MID, .2, .12], [CREAM, .19, .115], [SHADE, .2, .085], [LIGHT, .2, .09], [BASE, .19, .12], [MINT, .2, .1]].forEach(([c, s, w], i) => { GUSTS['hair' + (i + 1)] = strand(i * .785, s, w, .005 * i, 1 - (i * 37 % 8) * .012, 7); TONE.push(c); });

export function phongLinh(f) {
  f.joint = PIVOT1;
  // lông tơ: hình chóp dài, chỉ theo hướng cho trước
  const plume = (j, c, p, d, l, w) => { const v = V(...d).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * .55], [q.x, q.y, q.z, q.w]); };
  const curl = (j, c, pts, w, n = 12) => { const p = new THREE.CatmullRomCurve3(pts.map(v => V(...v))).getSpacedPoints(n); for (let i = 0; i < n; i++) { const d = p[i + 1].clone().sub(p[i]), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), s = w(i / n); f.p(j, 'box', c, p[i].clone().add(p[i + 1]).multiplyScalar(.5).toArray(), [s, l * 1.25, s * .8], [q.x, q.y, q.z, q.w]); } };

  TONE.forEach((c, i) => f.p('coil', 'hair' + i, c, [0, 0, 0], 1));
  // vài lọn tách khỏi suối tóc
  curl('coil', SHADE, [[.3, 3.42, -.6], [.9, 3.72, -1], [1.62, 3.3, -1.15], [2.02, 2.5, -1]], t => .12 * (1 - t) + .015); curl('coil', BASE, [[.2, 3.3, -.5], [.5, 3.2, -1.2], [.7, 2.5, -1.5], [.55, 1.9, -1.45]], t => .13 * (1 - t) + .015); curl('coil', LIGHT, [[1.5, 2.2, -.8], [1.86, 1.7, -.85], [1.8, 1.15, -.55]], t => .1 * (1 - t) + .015, 8);

  /* ---- thân, váy quấn ---- */
  f.p('body', 'box', SKIN, [0, 2.06, 0], [.9, .24, .5]).p('body', 'cyl', SKIN2, [0, 2.24, 0], [.34, .24, .34]);
  f.p('body', 'box', CREAM, [0, 1.74, 0], [.96, .56, .58]).p('body', 'box', LIGHT, [-.12, 1.82, .29], [.86, .16, .06], [0, 0, .22]).p('body', 'box', BASE, [.04, 1.66, .3], [.92, .13, .06], [0, 0, .3]).p('body', 'box', MID, [.1, 1.52, .3], [.8, .07, .06], [0, 0, .24]);
  f.p('body', 'box', BASE, [0, 1.4, 0], [.84, .24, .52]).p('body', 'box', MID, [0, 1.3, .02], [.9, .09, .57], [0, 0, -.06]).p('body', 'box', LIGHT, [.3, 1.22, .3], [.36, .3, .08], [0, 0, -.5]);
  f.p('body', 'bell', CREAM, [0, .94, 0], [1.36, .74, 1.14]).p('body', 'cyl', BASE, [0, .56, 0], [1.3, .1, 1.08], [0, 0, .06]); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, s = Math.sin(a), c = Math.cos(a); f.p('body', 'box', i % 3 === 0 ? MID : i % 2 ? LIGHT : MINT, [s * .47, .95, c * .39], [.1, .78, .07], [-c * .22, a * 0, s * .24]); plume('body', i % 2 ? CREAM : MID, [s * .56, .58, c * .46], [s * .5, -1, c * .5], .3 + (i * 5 % 3) * .07, .3); }
  /* ---- chùm lông ở cổ và vai ---- */
  for (const k of [-1, 1]) { plume('body', LIGHT, [k * .3, 2.2, .2], [k * .5, .9, .1], .42, .16); plume('body', CREAM, [k * .22, 2.18, .27], [-k * .15, -1, .35], .42, .15); plume('body', FOG, [k * .34, 2.2, -.12], [k * .9, .6, -.6], .5, .17); }
  f.both((k, a, l) => {
    f.p(a, 'box', SKIN, [0, -.34, 0], [.3, .8, .34]).p(a, 'box', SKIN2, [0, -.6, 0], [.31, .06, .35]).p(a, 'box', SKIN, [0, -.84, 0], [.28, .28, .3]).p(a, 'box', SKIN2, [-k * .17, -.8, .06], [.08, .16, .12]);
    [[LIGHT, .02, .62, .2], [CREAM, -.12, .68, .22], [BASE, -.26, .62, .2], [LIGHT, -.4, .5, .17]].forEach(([c, y, len, w], i) => plume(a, c, [k * .1, y, -.12], [k * .62, -.45 - i * .1, -.85], len, w));
    f.p(l, 'box', SKIN, [0, -.44, 0], [.27, .74, .3]).p(l, 'box', SKIN, [0, -.9, .07], [.29, .14, .46]).p(l, 'box', SKIN2, [0, -.955, .28], [.27, .05, .07]); plume(l, LIGHT, [k * .1, -.72, -.1], [k * .5, .5, -.8], .34, .15); plume(l, CREAM, [k * .1, -.78, -.12], [k * .7, .1, -.8], .3, .13);
  });

  /* ---- đầu: gương mặt trầm tĩnh, tóc vuốt ngược, lọn râu cong trước trán ---- */
  f.p('head', 'box', SKIN, [0, .42, 0], [.82, .8, .78]);
  for (const k of [-1, 1]) f.p('head', 'box', '#f7f9de', [k * .2, .4, .395], [.21, .13, .02]).p('head', 'box', '#6f8a4e', [k * .19, .395, .405], [.12, .13, .02]).p('head', 'box', '#39452a', [k * .19, .39, .415], [.06, .09, .02]).p('head', 'box', '#ffffff', [k * .19 + .03, .43, .425], [.035, .035, .02]).p('head', 'box', DARK, [k * .205, .475, .405], [.25, .045, .03], [0, 0, -k * .08]).p('head', 'box', SKIN2, [k * .2, .52, .395], [.21, .05, .02]).p('head', 'box', DARK, [k * .21, .62, .398], [.2, .03, .02], [0, 0, -k * .08]).p('head', 'box', '#dfe3a6', [k * .3, .24, .394], [.14, .07, .02]);
  f.p('head', 'box', SKIN2, [0, .31, .4], [.07, .05, .04]).p('head', 'box', '#7f8c58', [0, .175, .395], [.15, .035, .02]).p('head', 'box', '#97a56d', [0, .145, .395], [.1, .03, .02]);
  f.p('head', 'box', MID, [0, .84, -.08], [.88, .16, .74]).p('head', 'box', BASE, [0, .5, -.38], [.9, .78, .16]); for (const k of [-1, 1]) f.p('head', 'box', BASE, [k * .42, .6, -.14], [.07, .46, .52]);
  // gáy và đỉnh đầu: từng lọn gom về suối tóc
  [[-.36, .06], [-.22, .02], [-.08, .06], [.06, .02], [.2, .06], [.34, .03]].forEach(([x, y], i) => curl('head', [MID, LIGHT, BASE, SHADE, CREAM, MID][i], [[x, y, -.44], [x * 1.02, .36, -.54], [x * .9 + .06, .74, -.58], [x * .5 + .26, 1.02, -.62], [.5, 1.14, -.74]], t => .19 - t * .03, 9));
  [[-.42, .5, LIGHT], [-.4, .72, SHADE], [-.3, .9, CREAM], [-.12, .94, BASE], [.08, .95, LIGHT], [.26, .92, MID], [.4, .8, CREAM], [.42, .56, BASE]].forEach(([x, y, c]) => curl('head', c, [[x, y, .04], [x * 1.03, y + .06, -.18], [x * .8 + .08, y * .5 + .54, -.44], [.36 + x * .2, 1.08, -.66], [.56, 1.16, -.82]], t => .2 - t * .03, 9));
  // từng lọn vuốt từ chân tóc ra sau
  for (let i = 0; i < 7; i++) { const x = (i - 3) * .125; plume('head', [LIGHT, MID, CREAM, SHADE, CREAM, MID, LIGHT][i], [x, .8, .36], [x * .3, .2, -1], 1.0, .2); }
  for (const k of [-1, 1]) [[CREAM, .7, .5], [MID, .54, .3], [LIGHT, .38, .02], [BASE, .24, -.25]].forEach(([c, y, dy], i) => plume('head', c, [k * .4, y, .2 - i * .06], [k * .1 + .12, dy * .6, -1], .86 - i * .06, .22));
  [[-.24, .4, BASE], [-.12, .56, SHADE], [0, .64, MID], [.12, .52, DARK], [.24, .4, LIGHT]].forEach(([x, h, c]) => curl('head', c, [[x, .84, .22], [x * 1.1, .84 + h * .55, .12], [x * 1.2 + .05, .84 + h * .9, -.14], [x * 1.2 + .16, .84 + h, -.46]], t => .085 * (1 - t) + .012, 9));
  curl('head', SHADE, [[-.04, .84, .36], [-.1, 1.06, .56], [-.12, 1.06, .78], [-.1, .88, .86], [-.08, .78, .8]], t => .085 * (1 - t * .55), 9);

  /* ---- gió xoáy sát đất ---- */
  for (const [r, y, a, c] of [[.75, .05, 0, LIGHT], [1.05, .1, 2.1, MINT], [.9, .17, 4.2, FOG]]) curl('gust', c, [0, .4, .8, 1.2, 1.6, 2].map(t => [Math.sin(a + t) * r * (.7 + t * .2), y + t * .02, Math.cos(a + t) * r * (.7 + t * .2)]), t => .1 * Math.sin((t * .9 + .1) * PI) + .012, 10);
}
