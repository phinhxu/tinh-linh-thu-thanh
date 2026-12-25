// Model Đom Đóm (id 13). Tạo hình gốc: @roly_wwc (2026), dùng trong game khi đã được họa sĩ cho phép.
import * as THREE from 'three';

// CỠ ĐẦU CHUẨN: khối đầu của Cung Thủ (rộng, cao, sâu). Nhân vật mới đều dùng số này.
export const DAU_CHUAN = [.82, .8, .78];
const HEAD = 1.16, BODY = .92, at = (x, y) => [x * BODY, y * BODY, 0];
export const PIVOT13 = { body: [0, 0, 0], head: at(0, 4.04), la: at(-.86, 3.42), ra: at(.86, 3.42), ll: at(-.36, 1.5), rl: at(.36, 1.5), den: [.26 * BODY, -1.72 * BODY, .04 * BODY, 'ra'], nap: [-.19 * BODY, -.3 * BODY, 0, 'den'] };   // den: lồng đèn, nap: nắp đèn (bản lề bên trái)
const GOLD = '#eab02c', DEEP = '#c98a1c', LITE = '#ffd04e', BLUE = '#3f74c4', NAVY = '#2c559c', AQUA = '#8fd6d8', CREAM = '#e9dfcb', SHADE = '#cfc2aa', SKIN = '#f7d9c4', BROWN = '#8a6a50', STAR = '#6fb4f4', PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z), m = new THREE.Matrix4(), q = new THREE.Quaternion();

// nếp bèo liền mạch: vành từ bán kính r0 tới r1, lượn sóng w nhịp
export function frill(w, r0, r1, y0, y1, amp, out) {
  const P = [], N = w * 8, R = 4, pt = (i, j) => { const a = i / N * 2 * PI, k = j / R, s = Math.sin(a * w), r = r0 + (r1 - r0) * k + s * out * k; return [Math.sin(a) * r, y0 + (y1 - y0) * k * k + Math.cos(a * w) * amp * k, Math.cos(a) * r]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1); P.push(...a, ...c, ...b, ...b, ...c, ...d); const lo = v => [v[0], v[1] - .035, v[2]]; P.push(...lo(a), ...lo(b), ...lo(c), ...lo(b), ...lo(d), ...lo(c)); }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
}
export const FRILLS = { hat: frill(9, .72, 1.34, .06, -.16, .15, .07), cape: frill(12, .5, 1.3, .3, -.3, .09, .09), neck: frill(9, .36, .86, .2, -.04, .07, .05), hem: frill(11, 1.1, 1.5, .3, -.1, .07, .07) };

export function domDom(f) {
  f.joint = PIVOT13; f.scale = .543;
  // dải ruy băng uốn theo đường cong, mặt phẳng hướng ra ngoài
  const band = (j, color, pts, w, t = .05, n = 10) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))).getSpacedPoints(n); for (let i = 0; i < n; i++) { const a = c[i], b = c[i + 1], y = b.clone().sub(a), l = y.length(); y.normalize(); const mid = a.clone().add(b).multiplyScalar(.5), out = V(mid.x, 0, mid.z).addScaledVector(y, -V(mid.x, 0, mid.z).dot(y)); if (out.lengthSq() < 1e-4) out.set(0, 0, 1); out.normalize(); m.makeBasis(y.clone().cross(out), y, out); q.setFromRotationMatrix(m); f.p(j, 'box', color, mid.toArray(), [typeof w === 'function' ? w(i / n) : w, l * 1.12, t], [q.x, q.y, q.z, q.w]); } };
  const star = (j, x, y, z, s, color, ry = 0) => { f.g(j, 'octa', color, [x, y, z], [s * .34, s * 1.3, s * .3], [0, ry, 0]).g(j, 'octa', color, [x, y, z], [s * 1.3, s * .34, s * .3], [0, ry, 0]).g(j, 'octa', '#ffffff', [x, y, z], [s * .3, s * .3, s * .36], [0, ry, 0]); };
  const around = (n, fn, o = 0) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * 2 * PI; fn(Math.sin(a), Math.cos(a), a, i); } };

  /* ---- áo dài xòe vàng, vạt xanh viền ngọc ---- */
  f.p('body', 'bell', GOLD, [0, 2.12, 0], [3, 1.75, 2.7]).p('body', 'bell', GOLD, [0, 3.18, 0], [1.72, .9, 1.4]).p('body', 'cyl', BLUE, [0, 1.42, 0], [2.86, .1, 2.58]).p('body', 'cyl', DEEP, [0, 1.25, 0], [2.96, .1, 2.68]);
  f.p('body', 'hem', GOLD, [0, 1.3, 0], [1.02, 1, .92]).p('body', 'hem', DEEP, [0, 1.22, 0], [.99, 1, .89], [0, .28, 0]);
  f.p('body', 'box', AQUA, [0, 2.2, 1.11], [.98, 2.1, .1], [-.27, 0, 0]).p('body', 'box', BLUE, [0, 2.26, 1.13], [.76, 2, .12], [-.27, 0, 0]).p('body', 'box', NAVY, [0, 2.3, 1.16], [.3, 1.86, .12], [-.27, 0, 0]);
  f.p('body', 'box', AQUA, [0, 1.18, 1.42], [.7, .7, .1], [-.27, 0, PI / 4]).p('body', 'box', BLUE, [0, 1.25, 1.43], [.54, .54, .12], [-.27, 0, PI / 4]).p('body', 'box', CREAM, [0, 2.72, 1.08], [.05, .46, .06], [-.27, 0, 0]).g('body', 'octa', '#c8fbff', [0, 2.42, 1.2], [.2, .34, .12]);

  /* ---- cổ cao, áo choàng xếp bèo ---- */
  f.p('body', 'cyl', CREAM, [0, 3.98, 0], [.78, .5, .74]).p('body', 'cyl', SHADE, [0, 4.2, 0], [.82, .08, .78]); for (const y of [3.88, 4.08]) f.p('body', 'ball', LITE, [0, y, .39], .1);
  f.p('body', 'cape', CREAM, [0, 3.52, 0], [1, 1, .92]).p('body', 'cape', SHADE, [0, 3.42, 0], [1.04, 1.05, .95], [0, .26, 0]).p('body', 'neck', CREAM, [0, 3.78, 0], 1).p('body', 'neck', SHADE, [0, 3.72, 0], [1.05, 1, 1.05], [0, .35, 0]);

  /* ---- ruy băng vàng và xanh rủ quanh váy, đầu mỗi dải là một ngôi sao ---- */
  around(14, (s, c, a, i) => { if (Math.abs(s) < .2 && c > 0) return; const gold = i % 7 !== 3 && i % 7 !== 4, L = gold ? 1.02 : 1.5, r = 1.16, k = gold ? 0 : .28;
    band('body', gold ? (i % 2 ? LITE : '#f6c13a') : BLUE, [[s * r, 3.3, c * r * .9], [s * (r + .34 + k), 2.6, c * (r + .3 + k)], [s * (r + .46 + k), 1.95, c * (r + .4 + k)], [s * (r + .62 * L + k), 1.3 + k, c * (r + .5 * L + k)]], t => .24 * (1 - t * .55), .05, 8); star('body', s * (r + .66 * L + k), 1.14 + k, c * (r + .54 * L + k), .3, STAR, a); }, .5);

  /* ---- tay phồng kẻ sọc, găng dài ---- */
  f.both((k, a, l) => {
    f.p(a, 'ball', BLUE, [k * .14, -.18, 0], [.92, .86, .92]); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; f.p(a, 'ball', GOLD, [k * .14 + Math.cos(t) * .3, -.18, Math.sin(t) * .3], [.2, .84, .36], [0, -t, 0]); }
    f.p(a, 'cyl', DEEP, [k * .2, -.62, 0], [.5, .12, .5]).p(a, 'cyl', BROWN, [k * .22, -1.02, 0], [.38, .78, .38], [0, 0, k * .06]).p(a, 'cyl', SHADE, [k * .24, -1.4, 0], [.42, .1, .42]).p(a, 'ball', SHADE, [k * .25, -1.6, .02], [.4, .44, .36]).p(a, 'ball', SHADE, [k * .1, -1.54, .14], [.14, .26, .14]);
    // quần bồng, ủng trắng khuy vàng, giày mũi nhọn
    f.p(l, 'ball', CREAM, [0, -.42, 0], [.86, .74, .84]).p(l, 'cyl', SHADE, [0, -.74, 0], [.64, .14, .64]).p(l, 'cyl', '#f4f0e8', [0, -.94, 0], [.42, .62, .42]); for (const y of [-.78, -.96, -1.14]) f.p(l, 'ball', LITE, [k * .06, y, .21], .09);
    f.p(l, 'ball', BROWN, [0, -1.3, .1], [.48, .36, .72]).p(l, 'cone', BROWN, [0, -1.33, .56], [.34, .5, .26], [PI / 2, 0, 0]);
  });

  /* ---- đầu: chỉ thấy miệng cười dưới tấm mạng xanh ---- */
  // đầu khối vuông cùng cỡ với Phù Thủy Mưa, mạng che gồm các nếp vải phẳng
  f.p('head', 'box', SKIN, [0, .66, 0], DAU_CHUAN.map(v => v / HEAD / f.scale)).p('head', 'box', '#c4604e', [0, .3, .628], [.26, .06, .03]).p('head', 'box', '#c4604e', [.15, .335, .628], [.06, .06, .03]).p('head', 'box', '#c4604e', [-.15, .335, .628], [.06, .06, .03]).p('head', 'box', '#f5a89a', [.44, .4, .628], [.2, .12, .03]).p('head', 'box', '#f5a89a', [-.44, .4, .628], [.2, .12, .03]);
  f.p('head', 'box', NAVY, [0, 1.12, 0], [1.4, .34, 1.32]); const fold = (x, z, h, ry, i) => f.p('head', 'box', i % 2 ? '#4b82d2' : BLUE, [x, 1.26 - h / 2, z], [.26, h, i % 2 ? .12 : .08], [0, ry, 0]);
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .222; fold(x, .67, i === 0 || i === 5 ? .74 : .62 + (i % 2) * .05, 0, i); fold(x, -.64, 1.16 + (i % 2) * .07, 0, i); } for (const k of [-1, 1]) for (let i = 0; i < 5; i++) fold(k * .69, (i - 2) * .24, 1.1 + (i % 2) * .07, PI / 2, i);
  // mũ chóp vàng, vành bèo lượn sóng
  f.p('head', 'hat', GOLD, [0, 1.3, 0], [1.06, 1, 1.02]).p('head', 'hat', DEEP, [0, 1.23, 0], [1.03, 1, .99], [0, .2, 0]).p('head', 'cyl', DEEP, [0, 1.27, 0], [1.46, .1, 1.42]);
  f.p('head', 'cone2', GOLD, [0, 2, -.02], [1.5, 1.66, 1.46], [-.06, 0, .05]).p('head', 'cyl', BLUE, [0, 1.42, 0], [1.42, .15, 1.38]); for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 1.62 + i * .042, r = .76 * (1 - (y - 1.17) / 1.66); f.p('head', 'box', LITE, [Math.sin(a) * r, y, Math.cos(a) * r - .02], [.17 - i * .003, .035, .035], [-.42, a, i % 2 ? .6 : -.5]); }
  // râu ruy băng cuộn vòng, đầu treo sao vàng
  band('head', BLUE, [[.02, 2.72, 0], [.5, 3.22, .06], [1.24, 3.14, .04], [1.52, 2.5, .02], [1.12, 2.02, .16], [.86, 2.3, .3]], .1, .07, 16); band('head', BLUE, [[-.02, 2.72, 0], [-.54, 3.14, .08], [-1.2, 3.04, .14], [-1.6, 2.5, .2], [-1.62, 2.02, .26]], .1, .07, 13); star('head', -1.62, 1.82, .28, .46, LITE); star('head', .86, 2.42, .34, .4, LITE);

  /* ---- lồng đèn vàng nhỏ cầm tay phải ---- */
  // đèn là khớp riêng, models.js xoay ngược theo tay để đèn luôn treo thẳng
  const hang = (shape, color, y, size, glow) => f.p('den', shape, color, [0, y, 0], size, [0, 0, 0], glow);
  hang('arc', BROWN, -.3, [.46, .56, .8]); f.p('nap', 'cyl', DEEP, [.19, 0, 0], [.42, .09, .42]).p('nap', 'cyl', LITE, [.19, .06, 0], [.2, .06, .2]); hang('ball', '#ffd23e', -.62, [.76, .64, .76], true); hang('ball', '#fff6c4', -.62, [.78, .24, .78], true); hang('cyl', DEEP, -.94, [.38, .09, .38]); hang('box', BLUE, -1.14, [.07, .34, .07]);

  // tỉ lệ theo Phù Thủy Mưa: đầu to, thân ngắn
  for (const k in f.parts) { const n = k.startsWith('head') ? HEAD : BODY; for (const o of f.parts[k]) { o[2] = o[2].map(v => v * n); o[3] = o[3].map(v => v * n); } }
}
