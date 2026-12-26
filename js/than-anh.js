// Model Thần Ảnh (id 2): thần bóng đêm, áo choàng đen lót tím, giáp bạc, vầng trăng sau lưng, kiếm thập tự bạc.
// Khối đầu và chiều cao thân bằng Cung Thủ. Khớp riêng: "moon" vầng trăng, "cape" áo choàng, "crys" tinh thể trên tay, "orb" kiếm bóng bay quanh, "dust" bụi và vũng bóng.
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { nhip2 } from './ult.js';
export const PIVOT2 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.7, 2.06, 0], ra: [.7, 2.06, 0], ll: [-.25, 1, 0], rl: [.25, 1, 0], moon: [0, 2.35, -.72], cape: [0, 2.16, -.3], crys: [1.4, 2.35, .72], orb: [0, 1.35, 0], dust: [0, 0, 0], sword: [0, -.92, .06, 'la'] };
const INK = '#1d1826', INK2 = '#2b2338', PLUM = '#3b2c57', VIO = '#6b4bb0', LILAC = '#9d7fe0', PALE = '#d9ccf5', WHITE = '#efeaf8', SILVER = '#b9b4c9', SILVER2 = '#7d778f', GLOW = '#a05cff', LIT = '#e3c8ff', SKIN = '#f5dcd4', HAIR = '#211a2c', HAIR2 = '#352a47', HAIR3 = '#54407a', PI = Math.PI;
const flat = (pts, hole) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
const arc = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
export const NIGHT = {
  crescent: flat([...arc(0, 0, 1, -.62, PI * 2 - 1.35, 40), ...arc(.07, -.105, .865, PI * 2 - 1.38, -.59, 40)]),
  tail: flat([[-.3, 0], [.3, 0], [.46, -.6], [.16, -.82], [.1, -1], [-.12, -.8], [-.46, -.66]]),   // vạt áo đuôi xé
  fang: flat([[-.3, 0], [.3, 0], [.38, -.55], [0, -1], [-.38, -.55]]),                             // vạt nhọn như lưỡi dao
};
export function thanAnh(f) {
  f.joint = PIVOT2; const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w];
  const hang = (j, shape, c, a, r, y, w, l, flare, t = .05, twist = 0) => f.p(j, shape, c, [Math.sin(a) * r, y, Math.cos(a) * r * .82], [w, l, t], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -flare)).multiply(Q().setFromAxisAngle(V(0, 0, 1), twist))));
  const gem = (j, x, y, z, s, rz = 0) => f.p(j, 'octa', SILVER, [x, y, z], [s, s * 1.7, s * .5], [0, 0, rz]).g(j, 'octa', GLOW, [x, y, z + s * .08], [s * .6, s * 1.15, s * .46], [0, 0, rz]);
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };
  const m = new THREE.Matrix4(), silk = (j, c, pts, w, n = 14, t = .04) => { const p = new THREE.CatmullRomCurve3(pts.map(v => V(...v))).getSpacedPoints(n); for (let i = 0; i < n; i++) { const a = p[i], y = p[i + 1].clone().sub(a), l = y.length(); y.normalize(); const mid = a.clone().add(p[i + 1]).multiplyScalar(.5), out = V(mid.x * .3, .1, -1); out.addScaledVector(y, -out.dot(y)).normalize(); m.makeBasis(y.clone().cross(out), y, out); f.p(j, 'box', typeof c === 'function' ? c(i / n) : c, mid.toArray(), [w(i / n), l * 1.14, t], arr(Q().setFromRotationMatrix(m))); } };
  const chain = (j, a, b, sag, n = 7) => { for (let i = 0; i <= n; i++) { const k = i / n, p = V(...a).lerp(V(...b), k); p.y -= Math.sin(k * PI) * sag; f.p(j, 'octa', i % 2 ? SILVER : SILVER2, p.toArray(), [.055, .1, .055], [0, i, 0]); } };

  /* ---- thân: áo đen cổ cao cài kín, vạt trắng một bên, đai bạc ---- */
  f.p('body', 'box', INK, [0, 1.76, 0], [1.04, .86, .56]).p('body', 'box', INK2, [0, 1.86, .285], [.4, .66, .03]).p('body', 'box', SILVER2, [0, 1.86, .305], [.025, .66, .02]); for (const y of [2.06, 1.86, 1.66]) f.p('body', 'octa', SILVER, [0, y, .32], [.07, .09, .04]);
  f.p('body', 'box', INK, [0, 2.27, .02], [.62, .3, .6]).p('body', 'box', SILVER, [0, 2.4, .02], [.64, .025, .62]).p('body', 'box', INK2, [0, 2.28, .32], [.1, .26, .03]); gem('body', 0, 2.2, .34, .1);
  f.p('body', 'box', WHITE, [.36, 1.86, .29], [.28, .82, .07], [0, 0, .12]).p('body', 'box', PALE, [.25, 1.84, .32], [.05, .8, .04], [0, 0, .12]).p('body', 'box', PLUM, [-.36, 1.86, .28], [.28, .8, .06], [0, 0, -.12]).p('body', 'box', SILVER, [-.245, 1.84, .315], [.035, .78, .03], [0, 0, -.12]);
  chain('body', [-.42, 2.16, .33], [.2, 1.5, .37], .1); chain('body', [-.34, 2.2, .33], [.38, 2.12, .36], .22);
  f.p('body', 'box', INK2, [0, 1.36, 0], [1.03, .22, .6]).p('body', 'box', SILVER, [0, 1.46, 0], [1.05, .035, .62]).p('body', 'box', SILVER, [0, 1.27, 0], [1.05, .035, .62]).p('body', 'box', WHITE, [-.3, 1.36, .31], [.3, .14, .05], [0, 0, .3]).p('body', 'box', WHITE, [.3, 1.36, .31], [.3, .14, .05], [0, 0, -.3]); gem('body', 0, 1.36, .36, .25); for (const k of [-1, 1]) spike('body', SILVER, [k * .08, 1.38, .36], [k, .35, .1], .3, .1);
  chain('body', [-.46, 1.3, .32], [.1, 1.22, .42], .2); chain('body', [-.1, 1.24, .42], [.48, 1.3, .32], .26);

  /* ---- vạt áo dài nhiều lớp: đen, tím, trắng bạc, mũi nhọn như lưỡi dao ---- */
  for (let i = 0; i < 9; i++) { const a = PI * .3 + i / 8 * PI * 1.4; hang('body', 'tail', i % 2 ? INK : INK2, a, .42, 1.3, .66, 1.14, .24); hang('body', 'fang', i % 2 ? VIO : LILAC, a + .17, .39, 1.28, .5, 1.12, .2); }
  for (const k of [-1, 1]) { hang('body', 'fang', INK, k * .58, .43, 1.3, .52, 1.12, .17); hang('body', 'fang', k > 0 ? WHITE : PALE, k * .3, .455, 1.28, .3, k > 0 ? .98 : .78, .16); hang('body', 'tail', INK, k * 1.05, .47, 1.3, .6, 1.12, .34); hang('body', 'fang', LILAC, k * 1.3, .46, 1.3, .44, 1.16, .36); }
  for (const k of [-1, 1]) { hang('body', 'fang', LILAC, k * .82, .5, 1.3, .46, 1.1, .27); hang('body', 'fang', k > 0 ? VIO : WHITE, k * 1.22, .52, 1.3, .4, 1.14, .42); hang('body', 'fang', VIO, k * 1.62, .5, 1.3, .5, 1.12, .46); }
  hang('body', 'fang', INK2, 0, .47, 1.28, .32, 1.04, .13); hang('body', 'box', SILVER, 0, .56, .98, .03, .5, .12, .02); gem('body', 0, .66, .56, .14); [[.42, .5], [-.44, .62], [.95, .6], [-.95, .56]].forEach(([a, l]) => { const r = .5 + l * .22; f.p('body', 'box', SILVER2, [Math.sin(a) * r, 1.24 - l / 2, Math.cos(a) * r * .9], [.022, l, .022]); gem('body', Math.sin(a) * r, 1.2 - l, Math.cos(a) * r * .9 + .04, .11); });

  /* ---- áo choàng: ngoài đen, lót tím, thêm dải bóng đêm cuộn quanh ---- */
  const cp = PIVOT2.cape, C = (x, y, z) => [x - cp[0], y - cp[1], z - cp[2]]; f.p('body', 'box', INK, [0, 1.94, -.31], [1.18, .64, .1]).p('body', 'box', INK2, [0, 2.24, -.29], [1.0, .16, .24]);
  for (const [a, c, w, l, fl, s] of [[PI, INK, .7, 1.9, .26, 'tail'], [PI - .5, INK2, .62, 1.8, .36, 'tail'], [PI + .5, INK2, .62, 1.84, .36, 'tail'], [PI - 1.02, INK, .58, 1.62, .56, 'fang'], [PI + 1.02, INK, .58, 1.66, .56, 'fang'], [PI - .28, VIO, .5, 1.98, .24, 'fang'], [PI + .28, VIO, .5, 2.0, .24, 'fang'], [PI - 1.2, LILAC, .56, 1.86, .62, 'fang'], [PI + 1.2, LILAC, .56, 1.9, .62, 'fang']]) f.p('cape', s, c, [Math.sin(a) * .4, -.06, Math.cos(a) * .12 + (c === VIO || c === LILAC ? .05 : 0)], [w * 1.25, l, .05], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -fl))));
  // huy hiệu la bàn bạc sau lưng
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, L = i % 2 ? .2 : i % 4 ? .34 : .5; spike('cape', i % 2 ? SILVER2 : SILVER, [0, -.5, -.3], [Math.sin(a), Math.cos(a), -.05], L, .12, .5); } f.g('cape', 'octa', GLOW, [0, -.5, -.36], [.15, .15, .12]);
  const tone = t => t > .75 ? VIO : t > .5 ? PLUM : INK; silk('cape', tone, [C(-.55, 2.1, -.4), C(-1.1, 2.3, -.7), C(-1.5, 2.75, -.75), C(-1.2, 3.25, -.8), C(-1.45, 3.7, -.8)], t => .26 * (1 - t * .96), 16); silk('cape', t => t > .6 ? LILAC : PLUM, [C(.5, 1.8, -.4), C(1.05, 1.6, -.75), C(1.2, 1.1, -.7), C(1.65, .8, -.6), C(1.6, .35, -.45)], t => .28 * (1 - t * .95)); silk('cape', tone, [C(-.45, 1.5, -.35), C(-1.05, 1.25, -.65), C(-1.15, .8, -.55), C(-1.6, .5, -.45), C(-1.75, .15, -.3)], t => .26 * (1 - t * .96)); silk('cape', tone, [C(.5, 2.1, -.45), C(1.0, 2.5, -.8), C(.9, 3.1, -.85), C(1.3, 3.55, -.85)], t => .2 * (1 - t * .96), 13);

  /* ---- vầng trăng khuyết bạc tím ---- */
  f.g('moon', 'crescent', '#b79cf0', [0, 0, 0], [1.5, 1.5, .07], [0, 0, .5]).p('moon', 'crescent', SILVER, [0, 0, -.05], [1.56, 1.56, .05], [0, 0, .5]);
  for (const [a, s] of [[.9, .2], [2.5, .26], [4.4, .18]]) f.p('moon', 'octa', SILVER, [Math.cos(a) * 1.45, Math.sin(a) * 1.45, .05], [s * .4, s * 2, s * .3]).p('moon', 'octa', SILVER, [Math.cos(a) * 1.45, Math.sin(a) * 1.45, .05], [s * 1.3, s * .4, s * .3]).g('moon', 'octa', LIT, [Math.cos(a) * 1.45, Math.sin(a) * 1.45, .1], [s * .35, s * .7, s * .3]);

  /* ---- tay và chân ---- */
  f.both((k, a, l) => {
    f.p(a, 'box', INK, [0, -.26, 0], [.36, .62, .42]).p(a, 'box', INK2, [k * .03, -.36, -.03], [.5, .42, .56]).p(a, 'box', VIO, [k * .04, -.58, -.05], [.6, .1, .66]).p(a, 'box', INK, [k * .05, -.52, -.05], [.64, .06, .7]).p(a, 'box', INK, [0, -.7, 0], [.32, .24, .37]).p(a, 'box', SILVER, [0, -.63, 0], [.34, .035, .39]).p(a, 'box', SILVER, [0, -.8, 0], [.34, .035, .39]).p(a, 'box', SKIN, [0, -.9, 0], [.27, .2, .3]); gem(a, 0, -.71, .2, .11);
    // giáp vai bạc xếp lớp, mũi nhọn chĩa ra ngoài
    f.p(a, 'box', INK, [k * .04, .02, 0], [.52, .22, .58]).p(a, 'box', SILVER2, [k * .08, .12, 0], [.5, .07, .6], [0, 0, -k * .22]).p(a, 'box', SILVER, [k * .1, .05, 0], [.52, .05, .62], [0, 0, -k * .22]); spike(a, SILVER, [k * .24, .06, 0], [k, .42, 0], .44, .24, 1.2); spike(a, SILVER2, [k * .26, -.08, .1], [k, .02, .2], .36, .2); spike(a, INK2, [k * .2, -.18, -.12], [k, -.25, -.3], .4, .22); gem(a, k * .1, 0, .31, .14);
    f.p(l, 'box', INK, [0, -.36, 0], [.34, .66, .38]).p(l, 'box', INK2, [0, -.76, .02], [.37, .36, .44]).p(l, 'box', SILVER, [0, -.6, .02], [.39, .04, .46]).p(l, 'box', INK, [0, -.91, .14], [.34, .16, .56]).p(l, 'box', SILVER, [0, -.89, .34], [.355, .05, .18]); spike(l, SILVER, [0, -.93, .38], [0, -.04, 1], .24, .24); gem(l, 0, -.66, .26, .12);
  });

  /* ---- kiếm bạc: chuôi la bàn, chắn tay tinh thể tím, lưỡi dài ---- */
  const S = (shape, c, p, s, r = [0, 0, 0], g) => (g ? f.g('sword', shape, c, p, s, r) : f.p('sword', shape, c, p, s, r)), R = PI / 2;
  S('box', INK2, [0, 0, 0], [.09, .09, .62]); for (let i = 0; i < 8; i++) { const a = i * PI / 4; spike('sword', SILVER, [0, 0, -.44], [Math.sin(a), 0, Math.cos(a) * -1], i % 2 ? .13 : .24, .07, .6); } S('octa', GLOW, [0, .02, -.44], [.12, .1, .12], [0, 0, 0], 1);
  S('octa', SILVER2, [0, 0, .42], [.62, .14, .3]).p; for (const k of [-1, 1]) { spike('sword', SILVER, [k * .14, 0, .42], [k, 0, .55], .34, .14, .5); spike('sword', SILVER2, [k * .12, 0, .4], [k, 0, -.5], .22, .11, .5); } S('octa', GLOW, [0, 0, .46], [.2, .2, .4], [0, 0, 0], 1);
  S('octa', SILVER, [0, 0, 1.28], [.3, .07, 1.75]).p; S('octa', WHITE, [.04, .012, 1.3], [.16, .07, 1.62]); S('octa', GLOW, [0, .012, .86], [.09, .085, .85], [0, 0, 0], 1);

  /* ---- tinh thể đêm lơ lửng trên tay ---- */
  f.g('crys', 'octa', '#6f35d8', [0, .3, 0], [.24, 1.5, .24]).g('crys', 'octa', '#b57bff', [.03, .34, .04], [.17, 1.15, .22], [0, .6, 0]).g('crys', 'octa', '#f1e2ff', [.02, .42, .07], [.08, .7, .16], [0, .3, 0]).p('crys', 'octa', INK, [0, .2, 0], [.52, .2, .2]).g('crys', 'octa', LIT, [0, .2, .06], [.2, .12, .16]);

  /* ---- đầu ---- */
  f.p('head', 'box', SKIN, [0, .42, 0], [.82, .8, .78]);
  for (const k of [-1, 1]) f.p('head', 'box', '#fbf6ff', [k * .2, .4, .395], [.22, .14, .02]).p('head', 'box', '#7a45d6', [k * .19, .4, .405], [.13, .14, .02]).p('head', 'box', '#2f1660', [k * .19, .395, .415], [.055, .1, .02]).p('head', 'box', '#e2c9ff', [k * .19 + .035, .43, .425], [.035, .035, .02]).p('head', 'box', HAIR, [k * .205, .475, .405], [.25, .045, .03], [0, 0, k * .1]).p('head', 'box', '#c9a0b8', [k * .2, .315, .394], [.17, .02, .01]).p('head', 'box', HAIR, [k * .21, .585, .4], [.22, .035, .02], [0, 0, k * .14]);
  f.p('head', 'box', '#e4bfb8', [0, .29, .4], [.05, .05, .03]).p('head', 'box', '#b5707f', [0, .17, .395], [.14, .028, .02]);
  f.p('head', 'box', HAIR, [0, .82, -.06], [.92, .24, .86]).p('head', 'box', HAIR, [0, .5, -.38], [.92, .7, .2]); for (const k of [-1, 1]) f.p('head', 'box', HAIR, [k * .43, .6, -.12], [.1, .54, .56]);
  [[-.4, .84, .34, -.25, -1, .2, .62, HAIR], [-.26, .87, .39, -.2, -1, .2, .5, HAIR2], [-.1, .88, .42, .12, -1, .18, .6, HAIR], [.06, .88, .42, .3, -1, .18, .44, HAIR3], [.2, .87, .4, .1, -1, .2, .56, HAIR], [.32, .86, .38, .32, -1, .2, .48, HAIR2], [.42, .82, .32, .2, -1, .2, .64, HAIR], [-.45, .62, .2, -.18, -1, .22, .62, HAIR2], [.45, .62, .2, .18, -1, .22, .62, HAIR2]].forEach(([x, y, z, dx, dy, dz, l, c]) => spike('head', c, [x, y, z], [dx, dy, dz], l, .24));
  [[-.38, .86, .05, -1, .12, .15, .34], [.38, .86, .05, 1, .15, .15, .34], [-.24, .94, .12, -.7, .45, .4, .34], [.2, .94, .12, .7, .5, .3, .34], [0, .95, -.05, -.3, .6, -.4, .3], [-.44, .62, -.3, -.8, -.6, -.4, .42], [.44, .62, -.3, .8, -.6, -.4, .42], [-.3, .9, -.38, -.35, -1, -.32, .5], [0, .94, -.4, .06, -1, -.32, .52], [.3, .9, -.38, .35, -1, -.32, .5], [-.38, .55, -.42, -.3, -1, -.28, .56], [-.13, .6, -.46, -.12, -1, -.26, .6], [.14, .58, -.46, .14, -1, -.26, .6], [.38, .55, -.42, .3, -1, -.28, .56], [-.22, .28, -.44, -.2, -1, -.22, .5], [.02, .26, -.46, .03, -1, -.24, .58], [.25, .28, -.44, .22, -1, -.22, .5]].forEach(([x, y, z, dx, dy, dz, l], i) => spike('head', [HAIR, HAIR2, HAIR][i % 3], [x, y, z], [dx, dy, dz], l, .3));
  for (const k of [-1, 1]) { f.p('head', 'ball', SILVER, [k * .46, .24, .16], .07).p('head', 'box', SILVER2, [k * .47, .12, .18], [.02, .16, .02]); gem('head', k * .47, .02, .18, .1); f.g('head', 'octa', LILAC, [k * .47, -.2, .18], [.08, .34, .08]); }

  /* ---- kiếm bóng phát sáng bay quanh người ---- */
  for (const [a, r, y, z] of ORB2) { const x = Math.sin(a) * r, w = Math.cos(a) * r; f.g('orb', 'octa', '#5a25c4', [x, y, w], [z * .8, z * 3.6, z * .8], [0, a, 0]).g('orb', 'octa', '#b684ff', [x, y + z * .1, w], [z * .62, z * 2.9, z * .84], [0, a + .5, 0]).g('orb', 'octa', '#f6ecff', [x, y + z * .25, w], [z * .84, z * 1.7, z * .5], [0, a + .2, 0]).p('orb', 'octa', INK, [x, y + z * .7, w], [z * 1.7, z * .5, z * .6], [0, a, 0]); }
}
const ORB2 = [[0, 1.85, 0, .2], [1.05, 1.95, .55, .16], [2.1, 1.85, -.1, .2], [3.14, 1.95, .6, .16], [4.2, 1.85, .05, .2], [5.25, 1.95, .5, .16]];
let TEX, POOL; const canvas = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n / 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const glow = () => TEX ||= canvas(64, (x, h) => { const g = x.createRadialGradient(h, h, 0, h, h, h); g.addColorStop(0, 'rgba(236,214,255,.95)'); g.addColorStop(.3, 'rgba(160,92,255,.55)'); g.addColorStop(1, 'rgba(110,50,230,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
// vũng bóng đêm dưới chân: mép là những lưỡi bóng xoáy nhọn, viền tím sáng
const pool = () => POOL ||= canvas(512, (x, h) => { for (const [q, c, b] of [[1, 'rgba(160,92,255,.85)', 14], [.955, 'rgba(24,14,42,.92)', 0]]) { x.fillStyle = c; x.shadowColor = '#a05cff'; x.shadowBlur = b; x.beginPath(); const n = 11; for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = 6.283 / n, R0 = h * .56 * q, R1 = h * (.8 + i % 3 * .06) * q, P = (t, r) => [h + Math.cos(t) * r, h + Math.sin(t) * r]; if (!i) x.moveTo(...P(a, R0)); x.quadraticCurveTo(...P(a + d * .7, R0 * 1.12), ...P(a + d * 1.35, R1)); x.quadraticCurveTo(...P(a + d * 1.0, R0 * 1.08), ...P(a + d, R0)); } x.fill(); } x.shadowBlur = 0; const g = x.createRadialGradient(h, h, 0, h, h, h * .5); g.addColorStop(0, 'rgba(178,120,255,.75)'); g.addColorStop(1, 'rgba(90,40,190,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
export function haoQuang2(J) {
  for (const [a, r, y, z] of ORB2) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), transparent: true, opacity: .85, depthWrite: false })); m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); m.scale.set(z * 5, z * 7.5, 1); m.raycast = () => {}; J.orb.add(m); }
  const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), transparent: true, opacity: .9, depthWrite: false })); q.position.y = .3; q.scale.set(1.2, 2.2, 1); q.raycast = () => {}; J.crys.add(q);
  const n = 20, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3)); const d = new THREE.Points(g, new THREE.PointsMaterial({ map: glow(), size: .42, transparent: true, depthWrite: false })); d.frustumCulled = false; d.raycast = () => {}; J.dust.add(d); J.bui = g.attributes.position;
  const e = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: pool(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...DUOI })); e.position.y = .05; e.raycast = () => {}; J.dust.add(e); J.vung = e;
}
export function dang2(J, t, a) {  // chuyển động đứng yên của hào quang, áo choàng, vầng trăng
  J.moon.rotation.z = Math.sin(t * .4) * .1; J.crys.position.y = 2.35 + Math.sin(t * 1.7) * .08; J.crys.rotation.y = t * 1.1; J.orb.rotation.y = -t * .9; J.orb.position.y = 1.35 + Math.sin(t * 1.3) * .08; J.cape.rotation.set(.07 + Math.sin(t * 1.3) * .045 + a * .16, 0, Math.sin(t) * .035);
  if (!J.bui) return; J.vung.rotation.y = -t * .5; for (let i = 0; i < J.bui.count; i++) { const u = (t * (.15 + i % 5 * .025) + i * .381) % 1, b = i * 2.4 - t * .4, r = 1.1 + i % 4 * .2 - u * .2; J.bui.setXYZ(i, Math.sin(b) * r, u * 3.6, Math.cos(b) * r); } J.bui.needsUpdate = true;
}
// dáng tuyệt chiêu: chìm vào bóng, hiện ra giữa bầy quái, chém liên hồi, chìm lại và về chỗ cũ. p: vị trí thân, dx dz: chỗ hiện ra so với chỗ đứng
export function ult2(J, t, p, dx, dz, c5) {
  const c = x => Math.max(0, Math.min(1, x)), e = x => x * x * (3 - 2 * x), N = nhip2(!!c5), D = -5.4, T1 = N.xong + .3, away = t >= N.hien && t < T1 + .28; if (t > T1 + .62) { p.set(0, p.y, 0); return false; }
  const sink = t < N.hien ? e(c(t / N.hien)) : t < T1 ? 1 - e(c((t - N.hien) / .22)) : t < T1 + .28 ? e(c((t - T1) / .28)) : 1 - e(c((t - T1 - .28) / .3)); p.x = away ? dx : 0; p.z = away ? dz : 0; J.body.position.y += D * sink;
  const q = (t - N.chem) / N.gian; if (q > 0 && q < 10) { J.body.rotation.y = -q * PI * .8; J.la.rotation.set(-1.45, 0, -.55 + Math.sin(q * PI) * .35); J.ra.rotation.set(-.5, 0, 1.0); J.cape.rotation.x += .35; } else if (t >= N.xong - .25 && t < T1) { const h = e(c((t - N.xong + .25) / .25)); J.la.rotation.set(-2.9 + h * 2.3, 0, -.2); J.body.rotation.x = .2 * h; }
  // cấp 5: vọt lên trước vầng trăng, giơ kiếm, rồi bổ thẳng xuống đúng nhịp nhát cuối
  if (c5) { const len = e(c((t - N.nhay) / .38)), bo = c((t - N.xong + .13) / .13), h = len * (1 - bo * bo); J.body.position.y += 4.6 * h; if (t >= N.nhay && t < T1) { J.body.rotation.y = TAU2 * len; J.la.rotation.set(-2.95 * len + 2.2 * bo, 0, -.15); J.ra.rotation.set(-.7 * len, 0, .8 * len); J.body.rotation.x = -.18 * len + .42 * bo; J.cape.rotation.x += .75 * h; J.moon.rotation.z = len * 3; } }
  return true;
}
const TAU2 = Math.PI * 2;
