// Model Trấn Nguyên (id 34): thần địa chấn, áo choàng đen nâu kem, vòng hào quang vàng, tinh thể đá bay quanh.
// Khối đầu và chiều cao thân bằng Cung Thủ. Khớp riêng: "halo" hào quang, "cape" áo choàng và dải lụa, "rocks" đá bay.
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { NHIP, NHIP34R } from './ult.js';
export const PIVOT34 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.7, 2.06, 0], ra: [.7, 2.06, 0], ll: [-.25, 1, 0], rl: [.25, 1, 0], halo: [0, .62, -.46, 'head'], cape: [0, 2.16, -.3], rocks: [0, 0, 0], orb1: [0, 1.0, 0], orb2: [0, 2.0, 0], dust: [0, 0, 0] };
// hào quang SSR: hai vòng đá phát sáng bay ngược chiều nhau [góc, bán kính, cao, cỡ]
const ORB = { orb1: [[0, 1.85, 0, .42], [1.26, 1.95, .16, .28], [2.5, 1.82, -.1, .38], [3.8, 1.96, .12, .3], [5.05, 1.86, -.04, .36]], orb2: [[.5, 1.66, .1, .32], [2.6, 1.6, -.08, .25], [4.7, 1.68, .04, .34]] };
const INK = '#2b211f', INK2 = '#3d2e2a', UMBER = '#5d4133', TAN = '#94694a', SAND = '#d9b993', CREAM = '#efe2cd', CREAM2 = '#d8c6ac', GOLD = '#d9a03c', GOLD2 = '#a8702a', LIT = '#ffd778', SKIN = '#f6d9c6', HAIR = '#38251f', HAIR2 = '#5a3b2c', HAIR3 = '#a8743f', PI = Math.PI;
const flat = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
// vạt áo: treo từ mép trên, loe dần, đuôi nhọn (thẳng hoặc chéo)
export const CLOTHS = { panel: flat([[-.34, 0], [.34, 0], [.5, -.78], [0, -1], [-.5, -.78]]), slash: flat([[-.34, 0], [.34, 0], [.5, -1], [-.5, -.7]]) };

export function diaChan(f) {
  f.joint = PIVOT34; const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w];
  const hang = (j, shape, c, a, r, y, w, l, flare, t = .05, twist = 0) => f.p(j, shape, c, [Math.sin(a) * r, y, Math.cos(a) * r * .82], [w, l, t], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -flare)).multiply(Q().setFromAxisAngle(V(0, 0, 1), twist))));
  // tinh thể: đá nâu nhiều mặt, lõi vàng sáng lộ ở các cạnh
  const rock = (j, x, y, z, s, r = 0, tall = 1.7) => f.p(j, 'octa', UMBER, [x, y, z], [s, s * tall, s * .86], [0, r, r * .3]).p(j, 'octa', INK2, [x - s * .1, y + s * .1, z], [s * .86, s * tall * .72, s * .96], [0, r + .7, r * .3]).g(j, 'octa', LIT, [x + s * .1, y - s * .04, z + s * .07], [s * .62, s * tall * .8, s * .84], [0, r + .35, r * .3 + .12]).p(j, 'octa', GOLD, [x + s * .04, y + s * tall * .24, z + s * .1], [s * .6, s * tall * .46, s * .76], [0, r - .2, r * .3]);
  const gem = (j, x, y, z, s, rz = 0) => f.p(j, 'octa', GOLD2, [x, y, z], [s, s * 1.55, s * .5], [0, 0, rz]).g(j, 'octa', LIT, [x, y, z + s * .07], [s * .55, s * .95, s * .45], [0, 0, rz]);
  const spike = (j, c, p, d, l, w) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * .7], arr(Q().setFromUnitVectors(Y, v))); };
  const m = new THREE.Matrix4(), silk = (j, c, pts, w, n = 14, t = .04) => { const p = new THREE.CatmullRomCurve3(pts.map(v => V(...v))).getSpacedPoints(n); for (let i = 0; i < n; i++) { const a = p[i], y = p[i + 1].clone().sub(a), l = y.length(); y.normalize(); const mid = a.clone().add(p[i + 1]).multiplyScalar(.5), out = V(mid.x * .3, .1, -1); out.addScaledVector(y, -out.dot(y)).normalize(); m.makeBasis(y.clone().cross(out), y, out); f.p(j, 'box', typeof c === 'function' ? c(i / n) : c, mid.toArray(), [w(i / n), l * 1.14, t], arr(Q().setFromRotationMatrix(m))); } };

  /* ---- thân: áo đen cổ cao, ngực hở chữ V, đai lớn ---- */
  f.p('body', 'box', INK, [0, 1.76, 0], [1.04, .86, .56]).p('body', 'box', SKIN, [0, 1.95, .27], [.3, .5, .05]).p('body', 'box', '#e8c3ad', [0, 1.9, .3], [.025, .36, .01]); for (const k of [-1, 1]) f.p('body', 'box', INK2, [k * .24, 1.86, .3], [.24, .74, .07], [0, 0, -k * .3]).p('body', 'box', TAN, [k * .155, 1.86, .335], [.05, .72, .04], [0, 0, -k * .3]).p('body', 'box', INK, [k * .2, 2.27, .2], [.2, .3, .16], [0, k * .5, k * .12]);
  f.p('body', 'box', SKIN, [0, 2.26, .04], [.3, .22, .3]).p('body', 'box', INK, [0, 2.26, -.12], [.6, .32, .34]).p('body', 'box', GOLD2, [0, 2.42, -.12], [.62, .03, .36]).p('body', 'box', INK, [0, 2.1, .32], [.12, .025, .03]).p('body', 'octa', INK, [0, 2.04, .33], [.1, .15, .07]);
  f.p('body', 'box', INK2, [0, 1.36, 0], [1.02, .22, .6]).p('body', 'box', CREAM, [0, 1.47, .01], [1.03, .06, .61], [0, 0, .04]).p('body', 'box', GOLD, [0, 1.27, 0], [1.05, .05, .63]).p('body', 'box', GOLD2, [-.24, 1.38, .3], [.3, .05, .06], [0, 0, -.35]).p('body', 'box', GOLD2, [.24, 1.38, .3], [.3, .05, .06], [0, 0, .35]); gem('body', 0, 1.36, .36, .26);
  for (const k of [-1, 1]) spike('body', GOLD, [k * .08, 1.38, .36], [k, .45, .1], .28, .1);

  /* ---- vạt áo dài: lớp đen, nâu, kem ---- */
  for (let i = 0; i < 9; i++) { const a = PI * .32 + i / 8 * PI * 1.36; hang('body', 'panel', i % 2 ? INK : INK2, a, .42, 1.3, .62, 1.16, .2); } hang('body', 'panel', INK, .62, .42, 1.3, .5, 1.12, .16); hang('body', 'panel', INK, -.62, .42, 1.3, .5, 1.12, .16);
  hang('body', 'panel', CREAM, .06, .44, 1.28, .36, 1.02, .13); hang('body', 'panel', CREAM2, .34, .455, 1.28, .3, .74, .18); hang('body', 'panel', SAND, -.36, .455, 1.28, .3, .84, .18);
  [[1.05, TAN, 1.1, .3], [1.6, UMBER, 1.2, .4], [-1.05, UMBER, 1.12, .32], [-1.6, TAN, 1.18, .42]].forEach(([a, c, l, fl], i) => hang('body', i % 2 ? 'slash' : 'panel', c, a, .47, 1.3, .54, l, fl));
  // dây vàng treo tinh thể
  [[.06, .62, .5], [-.3, .5, .47], [.42, .42, .47], [.95, .66, .5], [-.9, .6, .5]].forEach(([a, l, r]) => { hang('body', 'box', GOLD, a, r + l * .1, 1.26 - l / 2, .025, l, .18, .025); gem('body', Math.sin(a) * (r + l * .24), 1.22 - l, Math.cos(a) * (r + l * .24) * .9 + .05, .13); });

  /* ---- áo choàng kem khoác ngoài và các dải lụa bay ---- */
  const cp = PIVOT34.cape, C = (x, y, z) => [x - cp[0], y - cp[1], z - cp[2]];
  for (const k of [-1, 1]) f.p('body', 'box', CREAM, [k * .43, 2.0, .16], [.2, .7, .46], [0, 0, k * .1]).p('body', 'box', GOLD, [k * .345, 1.98, .395], [.045, .72, .03], [0, 0, k * .1]);
  f.p('body', 'box', CREAM, [0, 1.92, -.31], [1.16, .66, .1]).p('body', 'box', CREAM2, [0, 2.24, -.3], [.98, .16, .22]); gem('cape', 0, -.18, -.14, .001);
  for (const [a, c, w, l, fl, s] of [[PI, CREAM, .62, 1.86, .24, 'panel'], [PI - .55, CREAM2, .56, 1.72, .34, 'slash'], [PI + .55, CREAM, .56, 1.78, .34, 'panel'], [PI - 1.05, SAND, .5, 1.5, .5, 'panel'], [PI + 1.05, CREAM2, .5, 1.56, .5, 'slash']]) f.p('cape', s, c, [Math.sin(a) * .4, -.06, Math.cos(a) * .12], [w * 1.25, l, .05], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -fl))));
  // huy hiệu tinh thể sau lưng
  f.p('cape', 'octa', GOLD, [0, -.42, -.27], [.36, .66, .22]).g('cape', 'octa', LIT, [0, -.42, -.35], [.18, .36, .16]); for (const k of [-1, 1]) { spike('cape', GOLD, [k * .08, -.36, -.25], [k, .5, .05], .5, .16); spike('cape', GOLD2, [k * .08, -.46, -.27], [k, .02, 0], .4, .14); spike('cape', GOLD, [k * .06, -.54, -.29], [k, -.7, -.1], .3, .12); }
  const tone = t => t > .72 ? LIT : t > .45 ? SAND : CREAM; silk('cape', tone, [C(-.5, 2.1, -.4), C(-1.0, 2.35, -.7), C(-1.45, 2.05, -.75), C(-1.5, 1.6, -.6), C(-1.85, 1.35, -.7)], t => .24 * (1 - t * .5)); silk('cape', tone, [C(.5, 1.7, -.4), C(1.0, 1.5, -.75), C(1.15, 1.05, -.7), C(1.55, .75, -.65), C(1.6, .35, -.5)], t => .25 * (1 - t * .5)); silk('cape', t => t > .6 ? GOLD : UMBER, [C(-.45, 1.4, -.35), C(-.95, 1.1, -.65), C(-1.05, .7, -.55), C(-1.4, .4, -.45)], t => .2 * (1 - t * .45), 11);
  for (const [x, y, z] of [[1.6, .3, -.5], [-1.42, .36, -.45]]) f.p('cape', 'ball', GOLD, C(x, y, z), .11).p('cape', 'cone', LIT, C(x, y - .17, z), [.14, .28, .14]);

  /* ---- tay: giáp vai tinh thể, tay áo kem rộng, găng đen ---- */
  f.both((k, a, l) => {
    f.p(a, 'box', INK, [0, -.24, 0], [.36, .62, .42]).p(a, 'box', CREAM, [k * .03, -.26, -.03], [.52, .4, .58]).p(a, 'box', CREAM2, [k * .05, -.46, -.05], [.62, .12, .68]).p(a, 'box', GOLD, [k * .05, -.53, -.05], [.64, .03, .7]).p(a, 'box', UMBER, [k * .02, -.6, -.02], [.44, .16, .5]).p(a, 'box', INK, [0, -.7, 0], [.32, .24, .37]).p(a, 'box', GOLD, [0, -.62, 0], [.34, .04, .39]).p(a, 'box', GOLD, [0, -.8, 0], [.34, .04, .39]).p(a, 'box', SKIN, [0, -.9, 0], [.27, .2, .3]); gem(a, 0, -.7, .2, .13);
    f.p(a, 'box', INK2, [k * .05, .03, 0], [.52, .24, .58]).p(a, 'box', GOLD, [k * .05, -.1, 0], [.54, .04, .6]);
    if (k < 0) { [[-.1, .1, .1, -.8, 1, .3, .5, GOLD], [-.18, .04, -.08, -1, .7, -.2, .56, UMBER], [-.02, .12, -.04, -.35, 1, .1, .46, INK2], [-.22, -.04, .12, -1, .25, .4, .46, GOLD2], [-.26, -.24, 0, -1, .5, .1, .44, UMBER], [-.24, -.42, .1, -1, .2, .3, .36, GOLD]].forEach(([x, y, z, dx, dy, dz, len, c]) => spike(a, c, [x, y, z], [dx, dy, dz], len, .24)); f.g(a, 'octa', LIT, [-.2, .02, .24], [.17, .26, .12], [0, -.4, .4]).g(a, 'octa', LIT, [-.28, -.26, .16], [.13, .2, .12], [0, -.6, .5]); }
    else { spike(a, GOLD, [.12, .1, .06], [.8, .9, .2], .34, .2); spike(a, INK2, [.2, .02, -.06], [1, .4, -.2], .36, .2); f.g(a, 'octa', LIT, [.16, .02, .28], [.13, .2, .1], [0, .3, -.3]); }
    // chân: quần đen, ủng cao viền vàng, không đế
    f.p(l, 'box', INK, [0, -.36, 0], [.34, .66, .38]).p(l, 'box', INK2, [0, -.76, .02], [.37, .36, .44]).p(l, 'box', GOLD, [0, -.6, .02], [.39, .045, .46]).p(l, 'box', GOLD, [0, -.84, .03], [.385, .035, .46]).p(l, 'box', INK, [0, -.91, .14], [.34, .16, .56]); spike(l, INK, [0, -.93, .38], [0, -.05, 1], .2, .24); gem(l, 0, -.62, .26, .13);
  });

  /* ---- đầu ---- */
  f.p('head', 'box', SKIN, [0, .42, 0], [.82, .8, .78]);
  for (const k of [-1, 1]) f.p('head', 'box', '#fff8ec', [k * .2, .4, .395], [.22, .14, .02]).p('head', 'box', '#c98a2c', [k * .19, .4, .405], [.13, .14, .02]).p('head', 'box', '#5a3412', [k * .19, .395, .415], [.055, .1, .02]).p('head', 'box', '#ffe6a4', [k * .19 + .035, .43, .425], [.035, .035, .02]).p('head', 'box', HAIR, [k * .205, .475, .405], [.25, .04, .03], [0, 0, k * .06]).p('head', 'box', '#d9a890', [k * .2, .315, .394], [.16, .018, .01]).p('head', 'box', HAIR, [k * .21, .585, .4], [.22, .04, .02], [0, 0, k * .1]);
  f.p('head', 'box', '#e6bda6', [0, .29, .4], [.05, .05, .03]).p('head', 'box', '#c47f72', [0, .17, .395], [.15, .03, .02]).p('head', 'box', '#dba091', [0, .145, .395], [.09, .02, .015]);
  // tóc ngắn rối, vài lọn ánh vàng
  f.p('head', 'box', HAIR, [0, .82, -.06], [.92, .26, .86]).p('head', 'box', HAIR, [0, .5, -.38], [.92, .7, .2]); for (const k of [-1, 1]) f.p('head', 'box', HAIR, [k * .43, .62, -.12], [.1, .5, .56]);
  [[-.38, .8, .36, -.35, -1, .25, .5, HAIR], [-.22, .84, .4, -.12, -1, .22, .44, HAIR2], [-.06, .84, .42, .32, -1, .2, .5, HAIR], [.1, .85, .42, -.1, -1, .2, .34, HAIR3], [.22, .84, .4, .2, -1, .22, .5, HAIR2], [.38, .8, .34, .4, -1, .22, .52, HAIR], [-.44, .62, .2, -.3, -1, .3, .5, HAIR2], [.44, .62, .2, .3, -1, .3, .5, HAIR]].forEach(([x, y, z, dx, dy, dz, l, c]) => spike('head', c, [x, y, z], [dx, dy, dz], l, .24));
  [[-.4, .86, 0, -1, .55, .1, .42], [-.3, .92, .2, -.6, .8, .5, .36], [.4, .86, 0, 1, .5, .1, .42], [.3, .92, .2, .7, .7, .5, .36], [-.12, .94, -.1, -.3, 1, -.2, .34], [.14, .94, -.14, .4, 1, -.3, .36], [-.44, .6, -.3, -1, -.35, -.35, .4], [.44, .6, -.3, 1, -.3, -.35, .4], [-.3, .9, -.38, -.35, -1, -.32, .5], [0, .94, -.4, .06, -1, -.32, .52], [.3, .9, -.38, .35, -1, -.32, .5], [-.38, .55, -.42, -.3, -1, -.28, .5], [-.13, .6, -.46, -.12, -1, -.26, .54], [.14, .58, -.46, .14, -1, -.26, .54], [.38, .55, -.42, .3, -1, -.28, .5], [-.22, .28, -.44, -.2, -1, -.22, .46], [.02, .26, -.46, .03, -1, -.24, .56], [.25, .28, -.44, .22, -1, -.22, .46]].forEach(([x, y, z, dx, dy, dz, l], i) => spike('head', [HAIR, HAIR2, HAIR][i % 3], [x, y, z], [dx, dy, dz], l, .3));
  silk('head', t => t > .5 ? HAIR3 : HAIR2, [[0, .93, .1], [-.02, 1.22, .02], [.14, 1.36, .06], [.27, 1.2, .16]], t => .1 * (1 - t * .6), 8, .07);
  // khuyên tai dài
  for (const k of [-1, 1]) { f.p('head', 'ball', GOLD, [k * .46, .24, .16], .07); gem('head', k * .47, .1, .18, .12); f.p('head', 'box', LIT, [k * .47, -.12, .18], [.03, .26, .03]).p('head', 'box', GOLD, [k * .47 + .035, -.09, .18], [.02, .2, .02]); }

  /* ---- hào quang: vòng vàng gắn tinh thể ---- */
  const R = .92; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI; f.g('halo', 'box', i % 5 ? '#f3c35c' : LIT, [Math.sin(a) * R, Math.cos(a) * R, 0], [.155, .05, .05], [0, 0, -a]); if (i > 3 && i < 37) f.p('halo', 'box', GOLD2, [Math.sin(a) * (R - .07), Math.cos(a) * (R - .07), -.01], [.14, .02, .03], [0, 0, -a]); }
  const star = (a, s) => { const x = Math.sin(a) * R, y = Math.cos(a) * R; f.p('halo', 'octa', GOLD, [x, y, 0], [s * .5, s * 1.7, s * .4], [0, 0, -a]).p('halo', 'octa', GOLD2, [x, y, 0], [s * 1.2, s * .42, s * .36], [0, 0, -a]).g('halo', 'octa', '#fff0b8', [x, y, .04], [s * .34, s * .8, s * .4], [0, 0, -a]); }; star(0, .34); star(PI / 2, .3); star(-PI / 2, .3); star(PI * .73, .22); star(-PI * .73, .22);
  for (const [a, s] of [[.8, .13], [-.8, .13], [1.15, .1], [-1.2, .1], [2, .11], [-1.95, .11]]) f.p('halo', 'octa', UMBER, [Math.sin(a) * R, Math.cos(a) * R, 0], [s, s * 1.5, s], [0, 0, -a]);

  /* ---- đá lơ lửng trên bàn tay ---- */
  rock('rocks', 1.42, 2.62, .74, .34, .3); rock('rocks', 1.42, 1.98, .74, .2, -.4, 1.9);
  /* ---- đá phát sáng bay vòng quanh người ---- */
  for (const j in ORB) for (const [a, r, y, z] of ORB[j]) { const x = Math.sin(a) * r, w = Math.cos(a) * r; f.g(j, 'octa', '#ffab24', [x, y, w], [z, z * 1.7, z], [0, a, .2]).g(j, 'octa', '#ffd65c', [x, y + z * .06, w], [z * 1.02, z * 1.5, z * .8], [0, a + .5, .2]).g(j, 'octa', '#fffbe0', [x, y + z * .1, w], [z * .9, z * 1.1, z * 1.02], [0, a + .25, .2]).p(j, 'octa', UMBER, [x, y - z * .34, w], [z * .9, z * 1.1, z * .9], [0, a + .3, .2]); }
}

/* Lớp sáng mềm: quầng quanh từng viên đá, vệt đuôi, bụi vàng bay lên, vết nứt sáng dưới chân */
let TEX, CRACK;
const canvas = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const glow = () => TEX ||= canvas(64, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(.3, 'rgba(255,200,80,.55)'); g.addColorStop(1, 'rgba(255,170,40,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
const crack = () => CRACK ||= canvas(512, (x, n) => { let q = 41; const R = () => (q = q * 16807 % 2147483647) / 2147483647, h = n / 2; const g = x.createRadialGradient(h, h, 0, h, h, h); g.addColorStop(0, 'rgba(255,190,60,.6)'); g.addColorStop(.55, 'rgba(255,180,50,.28)'); g.addColorStop(1, 'rgba(255,170,40,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); x.lineCap = 'round';
  for (let i = 0; i < 11; i++) { let a = i / 11 * 6.283 + R() * .3, r = 60; const pts = [[h + Math.cos(a) * r, h + Math.sin(a) * r]]; const end = 165 + R() * 75; while (r < end) { r += 22 + R() * 16; a += (R() - .5) * .36; pts.push([h + Math.cos(a) * r, h + Math.sin(a) * r]); } for (const [c, w] of [['#6b3d14', 13], ['#ffb732', 8], ['#fff2b8', 3.5]]) { x.strokeStyle = c; for (let k = 1; k < pts.length; k++) { x.lineWidth = w * (1 - (k - 1) / pts.length); x.beginPath(); x.moveTo(...pts[k - 1]); x.lineTo(...pts[k]); x.stroke(); } } } });
export function haoQuang34(J) {
  const pts = (pos, size, op) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: glow(), size, transparent: true, opacity: op, depthWrite: false })); m.frustumCulled = false; m.raycast = () => {}; return m; };
  for (const j in ORB) {
    for (const [a, r, y, z] of ORB[j]) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), transparent: true, opacity: .95, depthWrite: false })); m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); m.scale.setScalar(z * 3.9); m.raycast = () => {}; J[j].add(m); }
    const dir = j === 'orb1' ? 1 : -1, P = [], C = [], N = 14, L = 1.0; // đuôi sáng kéo sau mỗi viên
    for (const [a, r, y, z] of ORB[j]) for (let i = 0; i < N; i++) { const at = (k, e) => { const b = a - dir * k / N * L, w = z * .5 * (1 - k / N); return [Math.sin(b) * r, y + e * w, Math.cos(b) * r]; }, al = k => .95 * (1 - k / N) ** 1.4; for (const [k, e] of [[i, -1], [i + 1, -1], [i + 1, 1], [i, -1], [i + 1, 1], [i, 1]]) { P.push(...at(k, e)); C.push(1, .5 + .35 * (1 - k / N), .03 + .3 * (1 - k / N), al(k)); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.raycast = () => {}; J[j].add(m);
  }
  const n = 22, d = pts(new Array(n * 3).fill(0), .42, 1); J.dust.add(d); J.bui = d.geometry.attributes.position;
  const e = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: crack(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...DUOI })); e.position.y = .05; e.raycast = () => {}; J.dust.add(e); J.nut = e.material;
}
export function bay34(J, t, a) {
  J.orb1.rotation.set(.1, t * .95, 0, 'XYZ'); J.orb2.rotation.set(-.13, -t * 1.25, .08, 'XYZ'); J.orb1.position.y = 1.0 + Math.sin(t * 1.5) * .08; J.orb2.position.y = 2.0 + Math.sin(t * 1.2 + 1) * .08; const k = 1 + a * .22; J.orb1.scale.set(k, 1, k); J.orb2.scale.set(k, 1, k);
  if (!J.bui) return; J.nut.opacity = .72 + Math.sin(t * 2.4) * .22;
  for (let i = 0; i < J.bui.count; i++) { const u = (t * (.16 + i % 5 * .025) + i * .381) % 1, b = i * 2.4 + t * .5, r = 1.0 + i % 4 * .2 - u * .25; J.bui.setXYZ(i, Math.sin(b) * r, u * 3.5, Math.cos(b) * r); } J.bui.needsUpdate = true;
}
// dáng tuyệt chiêu: giơ tay, bay lên khỏi mặt đất, rồi giáng tay xuống. t: giây từ lúc bấm, trả về false khi xong
export function ult34(J, t, c5) {
  const S = c5 ? NHIP34R.giang : NHIP.giang, c = x => Math.max(0, Math.min(1, x)), e = x => x * x * (3 - 2 * x), up = e(c(t / .55)), hit = c((t - S + .1) / .13), back = e(c((t - S - .55) / .4)), w = (1 - hit) * up, mix = (a, b, k) => a + (b - a) * k;
  if (back >= 1) return false; const down = hit * (1 - back);
  J.ra.rotation.x = mix(J.ra.rotation.x, -3.0 + Math.sin(t * 9) * .05, w) * (1 - down) + -.55 * down; J.ra.rotation.z = mix(J.ra.rotation.z, .18, w); J.la.rotation.x = mix(J.la.rotation.x, -.5, w) * (1 - down) + -.35 * down; J.la.rotation.z = mix(J.la.rotation.z, -.75, Math.max(w, down));
  J.body.position.y += w * 1.5; J.body.rotation.x = -.1 * w + .24 * down; J.head.rotation.x = -.22 * w + .1 * down; for (const j of ['orb1', 'orb2']) J[j].scale.set(1, 1, 1); J.cape.rotation.x += .35 * w; return true;
}
