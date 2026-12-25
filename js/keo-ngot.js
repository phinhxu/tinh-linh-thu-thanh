import * as THREE from 'three';
// Model Tiểu Flan (id 21): cô bé pudding caramel. Váy là chiếc pudding úp trên đĩa sứ, tóc phủ caramel chảy, tay cầm muỗng bạc to.
// Thấp hơn chuẩn Cung Thủ một chút (f.scale = .92). Khớp "bl", "br" là hai bím tóc dài chạm đất.
export const PIVOT21 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.6, 2.06, 0], ra: [.6, 2.06, 0], ll: [-.26, .86, 0], rl: [.26, .86, 0], spoon: [0, -.84, .2, 'ra'], bl: [-.5, .34, -.14, 'head'], br: [.5, .34, -.14, 'head'] };
const EGG = '#ffd766', EGG2 = '#f6c148', PALE = '#ffeaa6', CARA = '#a4521c', CARA2 = '#7d3a12', SHINE = '#e39a4c', CREAM = '#fffaf0', CREAM2 = '#f1e4cf', MINT = '#7fd8bd', MINT2 = '#4fb899', SILVER = '#dfe8f0', SILVER2 = '#aebccb', SKIN = '#ffdfc6', PI = Math.PI;

// dải kem bắt bông liền một vòng: thân xoắn như kem bóp từ túi, mép gợn sóng lên xuống
function piping(R, r, waves, lift) {
  const P = [], N = waves * 10, S = 12, at = (i, j) => { const a = i / N * 2 * PI, q = j / S * 2 * PI, w = Math.cos(a * waves + q), t = r * (1 + .24 * w), x = R + Math.cos(q) * t + Math.sin(a * waves) * r * .16; return [Math.sin(a) * x, Math.sin(q) * t * .92 + Math.cos(a * waves) * lift, Math.cos(a) * x]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); P.push(...a, ...b, ...c, ...b, ...d, ...c); }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
}
export const CREAMS = { creamA: piping(1.03, .17, 14, .035), creamB: piping(1, .085, 14, .03) };

export function keoNgot(f) {
  f.joint = PIVOT21; f.scale = .92; const around = (n, fn, o = 0) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * 2 * PI; fn(Math.sin(a), Math.cos(a), a, i); } };
  /* ---- váy pudding: thân vàng trứng có gân khuôn, caramel phủ trên vai chảy xuống ---- */
  f.p('body', 'bell', EGG, [0, 1.42, 0], [1.96, 1.12, 1.96]); around(12, (s, c, a) => f.p('body', 'box', EGG2, [s * .745, 1.4, c * .745], [.1, 1.14, .06], [-.36 * c, 0, .39 * s]));
  f.p('body', 'cyl', CARA, [0, 2.03, 0], [1.14, .2, 1.06]).p('body', 'ball2', CARA, [0, 2.1, 0], [1.1, .3, 1]).p('body', 'ball2', SHINE, [-.24, 2.12, .38], [.3, .1, .14], [.5, 0, .1]);
  around(11, (s, c, a, i) => { const L = [.34, .16, .5, .24, .4, .14][i % 6], y = 1.98 - L / 2, r = .57 + L * .2; f.p('body', 'cyl', CARA, [s * r, y, c * r * .93], [.19, L, .17], [-.36 * c, 0, .39 * s]).p('body', 'ball2', CARA, [s * (r + L * .19), 1.98 - L, c * (r + L * .19) * .93], [.23, .26, .2]); }, .5);
  // đĩa sứ và vòng kem quanh gấu váy
  f.p('body', 'cyl', '#ffffff', [0, .8, 0], [2.5, .08, 2.5]).p('body', 'cyl', MINT, [0, .845, 0], [2.32, .03, 2.32]).p('body', 'cyl', '#ffffff', [0, .855, 0], [2.18, .03, 2.18]); f.p('body', 'creamA', CREAM, [0, .98, 0], 1).p('body', 'creamB', '#ffffff', [0, 1.13, 0], 1);
  // khăn bạc hà ở cổ và chiếc lá nhỏ
  f.p('body', 'cyl', MINT, [0, 2.24, 0], [.66, .16, .62]); for (const k of [-1, 1]) f.p('body', 'ball2', k < 0 ? MINT : MINT2, [k * .19, 2.17, .36], [.34, .18, .1], [0, 0, k * .5]); f.p('body', 'ball2', CREAM, [0, 2.18, .42], [.13, .13, .1]);
  f.both((k, a, l) => {
    f.p(a, 'ball2', CREAM, [0, -.12, 0], [.52, .48, .54]).p(a, 'cyl', CARA, [0, -.32, 0], [.36, .08, .38]).p(a, 'box', SKIN, [0, -.56, 0], [.27, .46, .3]).p(a, 'cyl', MINT, [0, -.7, 0], [.36, .08, .38]).p(a, 'box', SKIN, [0, -.84, 0], [.27, .24, .3]);
    f.p(l, 'cyl', CREAM, [0, -.24, 0], [.34, .5, .36]).p(l, 'cyl', EGG, [0, -.36, 0], [.36, .08, .38]).p(l, 'cyl', EGG, [0, -.2, 0], [.36, .08, .38]).p(l, 'ball2', CARA, [0, -.68, .08], [.44, .36, .62]).p(l, 'ball2', SHINE, [-.08, -.58, .24], [.12, .07, .14]).p(l, 'cyl', CREAM, [0, -.5, 0], [.42, .1, .44]);
  });
  /* ---- muỗng bạc múc kem và viên kẹo ---- */
  f.p('spoon', 'cyl', SILVER, [0, 0.47, 0.0], [.1, 2.3, .1]).p('spoon', 'ball2', SILVER2, [0, -0.72, 0.0], [.24, .2, .12]).p('spoon', 'cyl', MINT, [0, 0.0, 0.0], [.14, .16, .14]).p('spoon', 'ball2', SILVER, [0, 1.92, 0.0], [.66, .86, .2]).p('spoon', 'ball2', SILVER2, [0, 1.95, 0.07], [.5, .68, .12]).p('spoon', 'ball2', CREAM, [0, 1.84, 0.16], [.46, .4, .3]).p('spoon', 'ball2', CREAM2, [.06, 2.06, 0.18], [.32, .28, .24]).p('spoon', 'ball2', '#ff8fb0', [-.06, 2.12, 0.26], [.2, .2, .18]);

  /* ---- mặt ---- */
  f.p('head', 'box', SKIN, [0, .42, 0], [.82, .8, .78]);
  for (const k of [-1, 1]) f.p('head', 'box', '#ffffff', [k * .2, .37, .395], [.21, .25, .02]).p('head', 'box', '#b0632a', [k * .19, .36, .405], [.16, .21, .02]).p('head', 'box', '#4e260f', [k * .19, .36, .415], [.09, .14, .02]).p('head', 'box', '#ffffff', [k * .19 + .04, .43, .425], [.06, .06, .02]).p('head', 'box', '#f2b04e', [k * .19 - .03, .29, .418], [.05, .035, .02]).p('head', 'box', '#6a3314', [k * .2, .505, .405], [.23, .04, .03]).p('head', 'box', '#6a3314', [k * .325, .53, .4], [.06, .035, .03], [0, 0, k * .6]).p('head', 'box', '#ffa595', [k * .31, .19, .395], [.15, .09, .02]);
  f.p('head', 'box', '#c4504a', [0, .15, .395], [.15, .035, .02]); for (const k of [-1, 1]) f.p('head', 'box', '#c4504a', [k * .09, .175, .395], [.045, .045, .02]);
  /* ---- tóc bob vàng trứng, caramel phủ đỉnh chảy thành mái ---- */
  f.p('head', 'box', EGG, [0, .42, -.3], [1.02, .92, .36]).p('head', 'box', EGG2, [0, .02, -.3], [1.04, .12, .38]); for (const k of [-1, 1]) f.p('head', 'box', EGG, [k * .46, .4, .06], [.14, .84, .68]).p('head', 'ball2', EGG2, [k * .47, .02, .2], [.26, .26, .44]).p('head', 'box', PALE, [k * .535, .46, .16], [.02, .5, .1]);
  f.p('head', 'box', CARA, [0, .88, -.04], [1.06, .24, .96]).p('head', 'ball2', CARA, [0, .98, -.04], [1.06, .34, .96]).p('head', 'ball2', SHINE, [-.28, 1.08, .24], [.34, .1, .22], [.3, 0, .2]);
  [[-.43, .34], [-.29, .2], [-.14, .3], [.02, .15], [.17, .27], [.31, .17], [.44, .38]].forEach(([x, L], i) => f.p('head', 'box', i % 2 ? CARA : '#b05c22', [x, .82 - L / 2, .44], [.155, L, .1]).p('head', 'ball2', i % 2 ? CARA : '#b05c22', [x, .82 - L, .44], [.16, .17, .12]));
  for (const k of [-1, 1]) [[.24, .3], [-.02, .46], [-.3, .26]].forEach(([z, L]) => f.p('head', 'box', CARA, [k * .535, .82 - L / 2, z], [.06, L, .18]).p('head', 'ball2', CARA, [k * .535, .82 - L, z], [.09, .2, .19])); [[-.36, .3], [-.12, .5], [.14, .28], [.36, .44]].forEach(([x, L]) => f.p('head', 'box', CARA, [x, .82 - L / 2, -.5], [.19, L, .06]).p('head', 'ball2', CARA, [x, .82 - L, -.5], [.2, .2, .09]));
  // vương miện nữ hoàng: nhung đỏ, năm chóp nhọn viền vàng gắn tim, đội trên vòng kem tươi
  const RED = '#d8263c', RED2 = '#a8142c', GOLD = '#ffcf4d', GOLD2 = '#d99a26'; around(9, (s, c) => f.p('head', 'ball2', CREAM, [s * .36, 1.13, c * .36 - .02], [.3, .22, .3]));
  f.p('head', 'cyl', RED, [0, 1.3, -.02], [.7, .3, .7]).p('head', 'ball2', RED2, [0, 1.44, -.02], [.6, .2, .6]).p('head', 'cyl', GOLD, [0, 1.19, -.02], [.78, .1, .78]).p('head', 'cyl', GOLD2, [0, 1.25, -.02], [.74, .03, .74]);
  around(5, (s, c, a) => { f.p('head', 'cone', RED, [s * .33, 1.55, c * .33 - .02], [.32, .44, .16], [c * .2, a, -s * .2]).p('head', 'cone', GOLD, [s * .345, 1.52, c * .345 - .02], [.4, .42, .07], [c * .2, a, -s * .2]).p('head', 'ball2', GOLD, [s * .375, 1.79, c * .375 - .02], [.13, .13, .13]); f.g('head', 'octa', '#ff9db4', [s * .43, 1.45, c * .43 - .02], [.13, .19, .1], [0, a, 0]); });
  around(10, (s, c, a, i) => f.p('head', 'ball2', i % 2 ? MINT : '#ffffff', [s * .39, 1.19, c * .39 - .02], [.075, .075, .075]), .5);

  /* ---- hai bím tóc tết dài chạm đất, đuôi nhúng caramel ---- */
  for (const k of [-1, 1]) {
    const j = k < 0 ? 'bl' : 'br', c = new THREE.CatmullRomCurve3([[0, 0, 0], [.34, -.12, -.12], [.72, -.72, -.22], [.86, -1.45, -.2], [.9, -2.1, -.1], [1.02, -2.52, .1], [1.34, -2.57, .3]].map(([x, y, z]) => new THREE.Vector3(k * x, y, z))), N = 17;
    f.p(j, 'ball2', MINT, [k * .06, 0, 0], [.2, .3, .3]).p(j, 'ball2', CREAM, [k * .15, .02, .06], [.16, .16, .16]);
    for (let i = 0; i < N; i++) { const t = (i + 1.2) / (N + 1.2), p = c.getPoint(t), d = c.getTangent(t), rz = Math.atan2(-d.x, d.y), w = t < .8 ? .3 - t * .05 : .26 * (1 - (t - .8) / .2 * .72), tip = i >= N - 4, tie = i === N - 5; if (tie) { f.p(j, 'ball2', MINT, p.toArray(), [.3, .17, .3], [0, 0, rz]); for (const e of [-1, 1]) f.p(j, 'ball2', MINT2, [p.x + e * .16, p.y, p.z + .1], [.22, .15, .08], [0, 0, e * .5]); continue; }
      for (const e of [-1, 1]) f.p(j, 'ball2', tip ? (e > 0 ? CARA : '#b05c22') : (i + (e > 0)) % 2 ? EGG : EGG2, [p.x + Math.cos(rz) * e * w * .3, p.y + Math.sin(rz) * e * w * .3 + e * .025, p.z + (i % 2 ? e : -e) * .05], [w * .78, w * 1.02, w * .86], [0, 0, rz + e * .5]); }
  }
}
