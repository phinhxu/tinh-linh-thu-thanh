// Model Lực Sĩ (id 9): đấu sĩ đấu trường vác tạ chiến thép. Áo giáp đen than không tay, một bên giáp vai thép, băng da, tóc undercut vuốt ngược, râu ngắn, sẹo mày.
// Khớp: "la" "ra" bắp tay, "lb" "rb" cẳng tay và bàn tay, "ta" thanh tạ (trục dọc theo x). Hai tay tự tìm tới chỗ nắm trên thanh tạ bằng hàm nam().
import * as THREE from 'three';
import { NHIP9 } from './ult.js';
export const DAP9 = .36;   // giây từ lúc kéo tạ tới lúc tạ trúng quái, khớp với wind trong js/data.js
export const PIVOT9 = { body: [0, 0, 0], head: [0, 2.36, .04], la: [-.86, 2.06, 0], ra: [.86, 2.06, 0], lb: [0, -.5, 0, 'la'], rb: [0, -.5, 0, 'ra'], ll: [-.33, 1.02, 0], rl: [.33, 1.02, 0], ta: [0, 2, 0] };
const DEN = '#24262b', DEN2 = '#33363d', DEN3 = '#17181c', THEP = '#6a717c', THEP2 = '#8d95a1', THEP3 = '#474d57', DO = '#7a2230', DO2 = '#5a1722', DONG = '#a85a38', DONG2 = '#7d3f28', DAL = '#6b4630', DAL2 = '#4c3122', DA = '#c98a60', DA2 = '#b07450', DA3 = '#dda177', SEO = '#e8bfa0', TOC = '#17151a', TOC2 = '#2b272e', PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const IRONS = { bt: new THREE.CylinderGeometry(.5, .5, 1, 8).rotateY(PI / 8).rotateZ(PI / 2), vaig: (() => { const s = new THREE.Shape(); [[-.52, -.3], [-.44, .2], [-.1, .46], [.36, .34], [.56, -.06], [.46, -.42], [.1, -.3]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); })() };
export function lucSi(f) {
  f.joint = PIVOT9; const Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w], B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r);
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };

  /* ---- thân: ngực dày, lưng xòe, giáp đen than hở bụng ---- */
  B('body', DA, 0, 1.92, 0, 1.34, .6, .66); B('body', DA, 0, 1.52, 0, 1.0, .36, .56); for (const k of [-1, 1]) { B('body', DA3, k * .32, 1.98, .3, .56, .36, .16, [0, k * .12, 0]); B('body', DA2, k * .56, 1.72, -.04, .26, .5, .56, [0, 0, -k * .28]); B('body', DA2, k * .27, 2.27, -.02, .4, .2, .46, [0, 0, -k * .42]); for (const y of [1.66, 1.53, 1.4]) B('body', DA3, k * .135, y, .275, .24, .11, .07); B('body', DA2, k * .38, 1.5, .24, .16, .32, .1, [0, 0, k * .1]); }
  B('body', DA2, 0, 1.53, .28, .025, .4, .05); B('body', DA, 0, 2.3, .03, .5, .26, .46);
  // giáp ngực và giáp lưng, viền thép, hai dây đai da bắt chéo
  B('body', DEN, 0, 2.0, .345, .98, .46, .1); B('body', DEN2, -.27, 2.02, .4, .42, .34, .06, [0, -.1, 0]); B('body', DEN2, .27, 2.02, .4, .42, .34, .06, [0, .1, 0]); B('body', THEP3, 0, 2.23, .37, 1.0, .05, .1); B('body', THEP3, 0, 1.77, .37, .9, .05, .1); B('body', DO, 0, 1.99, .42, .07, .42, .05); for (const k of [-1, 1]) { B('body', DEN, k * .52, 1.92, .1, .14, .62, .56, [0, 0, -k * .12]); B('body', DEN, k * .4, 2.27, .1, .2, .1, .6); }
  B('body', DEN, 0, 1.94, -.34, 1.1, .64, .1); B('body', DO2, 0, 1.94, -.4, .2, .6, .03); B('body', THEP3, 0, 2.2, -.4, .8, .05, .03); for (const s of [1, -1]) B('body', DAL, 0, 1.94, s > 0 ? .44 : -.42, .11, 1.02, .04, [0, 0, s * .95]); f.p('body', 'cyl', THEP, [.02, 1.95, .475], [.24, .06, .24], [PI / 2, 0, 0]).p('body', 'cyl', DO, [.02, 1.95, .5], [.13, .05, .13], [PI / 2, 0, 0]);
  for (const [x, y, l, r] of [[-.36, 2.08, .16, .7], [.3, 1.92, .13, -.5]]) B('body', THEP2, x, y, .435, .014, l, .01, [0, 0, r]); B('body', SEO, -.2, 1.47, .315, .02, .17, .01, [0, 0, .9]); B('body', SEO, .33, 1.62, .3, .018, .12, .01, [0, 0, -.4]);
  /* ---- đai lưng da bản lớn, tà vải đỏ rượu trước sau ---- */
  B('body', DAL2, 0, 1.24, 0, 1.12, .24, .66); B('body', DAL, 0, 1.24, 0, 1.13, .1, .67); B('body', THEP, 0, 1.24, .35, .34, .27, .07); B('body', DEN3, 0, 1.24, .385, .22, .15, .03); B('body', DONG, 0, 1.24, .4, .05, .2, .03); for (const x of [-.4, .4]) f.p('body', 'octa', THEP2, [x, 1.24, .35], [.08, .08, .06]); B('body', DAL2, .5, 1.08, .16, .2, .2, .24); B('body', THEP3, .5, 1.12, .285, .1, .06, .02);
  B('body', DO, 0, .86, .36, .4, .56, .05, [-.1, 0, 0]); B('body', DO2, 0, .57, .39, .4, .05, .055, [-.1, 0, 0]); B('body', DO2, 0, .86, -.35, .46, .56, .05, [.1, 0, 0]); for (const k of [-1, 1]) { B('body', DAL2, k * .36, .95, .33, .22, .36, .05, [-.12, 0, k * .1]); B('body', THEP3, k * .37, .82, .355, .2, .05, .05, [-.12, 0, k * .1]); } B('body', DEN2, 0, 1.07, 0, 1.04, .2, .6);

  /* ---- chân: quần chiến đen xám, giáp gối, bốt cao cổ ---- */
  f.both((k, a, l) => {
    B(l, DEN2, 0, -.2, 0, .54, .46, .58); B(l, DEN, k * .25, -.22, 0, .06, .36, .4); B(l, DEN2, 0, -.46, 0, .5, .12, .54); B(l, THEP, 0, -.48, .26, .36, .24, .12); spike(l, THEP2, [0, -.46, .3], [0, .25, 1], .13, .26); B(l, DAL, 0, -.52, 0, .52, .05, .56);
    B(l, DEN3, 0, -.74, .02, .46, .36, .52); B(l, THEP3, 0, -.74, .27, .3, .32, .05); B(l, DO, 0, -.64, .3, .3, .035, .03); for (const y of [-.64, -.82]) B(l, DAL, 0, y, .02, .48, .055, .54); f.p(l, 'octa', THEP2, [k * .245, -.64, .08], [.05, .08, .08]); B(l, DEN3, 0, -.92, .12, .48, .16, .74); B(l, THEP, 0, -.91, .45, .44, .14, .16); B(l, THEP3, 0, -.84, .3, .3, .05, .26);
  });

  /* ---- tay trần cơ bắp, băng da và giáp cẳng tay ---- */
  for (const [k, a, b] of [[-1, 'la', 'lb'], [1, 'ra', 'rb']]) {
    B(a, DA, k * .02, .02, 0, .54, .38, .58, [0, 0, -k * .14]); B(a, DA3, k * .08, .07, .04, .42, .24, .5, [0, 0, -k * .2]); B(a, DA, 0, -.28, 0, .44, .4, .5); B(a, DA3, 0, -.25, .2, .34, .3, .18); B(a, DA2, 0, -.3, -.21, .34, .3, .16);
    B(b, DA, 0, -.03, 0, .4, .18, .44); B(b, DAL2, 0, -.14, 0, .44, .08, .48); B(b, DAL, 0, -.3, 0, .42, .3, .46); for (const y of [-.22, -.32, -.42]) B(b, DAL2, 0, y, 0, .43, .025, .47, [0, 0, k * .1]); B(b, THEP3, 0, -.27, .2, .34, .32, .12); B(b, THEP, 0, -.27, .255, .24, .26, .05); B(b, DO, 0, -.27, .285, .05, .24, .02); B(b, THEP2, .06, -.24, .285, .012, .12, .01, [0, 0, .6]); B(b, THEP3, k * .22, -.27, 0, .05, .3, .3); B(b, DEN3, 0, -.46, 0, .4, .06, .44);
    B(b, DA2, 0, -.6, 0, .36, .22, .4); for (let i = 0; i < 4; i++) B(b, i % 2 ? DA : DA3, -.135 + i * .09, -.7, .06, .085, .12, .32); B(b, DAL2, 0, -.55, 0, .38, .08, .42); B(b, DA3, -k * .19, -.6, .14, .09, .18, .2);
  }
  B('la', SEO, -.02, -.24, .3, .02, .2, .01, [0, 0, .5]);
  /* ---- giáp vai thép góc cạnh một bên ---- */
  f.p('la', 'vaig', THEP3, [-.08, .15, 0], [-.84, .62, .8], [0, 0, .16]).p('la', 'vaig', THEP, [-.12, .25, 0], [-.7, .46, .66], [0, 0, .16]); B('la', DONG, -.1, -.07, 0, .8, .05, .82, [0, 0, .3]); B('la', DO, -.12, .2, .38, .3, .2, .06, [0, 0, .2]); spike('la', THEP2, [-.34, .3, 0], [-1, .75, 0], .32, .26); spike('la', THEP2, [-.4, .06, 0], [-1, .1, 0], .24, .22); for (const z of [-.22, .22]) f.p('la', 'octa', DONG, [-.12, .45, z], [.1, .08, .1]); B('la', THEP2, .02, .22, .405, .014, .24, .01, [0, 0, -.7]); B('body', DAL2, -.3, 2.1, .43, .1, .62, .03, [0, 0, -.7]);
  B('ra', DAL2, 0, -.44, 0, .47, .07, .53); 

  /* ---- tạ chiến thép: thân đen dày, tay cầm bọc da, bánh tạ tám cạnh viền đỏ đồng ---- */
  const T = (c, x, r, t) => f.p('ta', 'bt', c, [x, 0, 0], [t, r * 2, r * 2]); f.p('ta', 'bt', '#1b1d22', [0, 0, 0], [2.7, .15, .15]); for (const [x, w] of [[-.42, .4], [.42, .4]]) { T(DAL2, x, .1, w); for (let i = 0; i < 5; i++) T(DEN3, x - w * .4 + i * w * .2, .108, .025); } T(THEP3, 0, .1, .12);
  for (const k of [-1, 1]) { T(THEP3, k * .72, .15, .1); T('#2b2f36', k * .92, .62, .24); T(DONG2, k * .79, .635, .045); T(DONG, k * 1.05, .635, .045); T('#3a3f48', k * 1.0, .5, .3); T('#30343c', k * 1.2, .5, .18); T(DONG, k * 1.29, .515, .04); T(THEP3, k * 1.31, .32, .06); T(THEP, k * 1.38, .14, .12); T(DO, k * 1.45, .09, .04);
    for (const [y, z, l, r] of [[.3, .2, .24, .6], [-.22, .3, .18, -.5], [.05, -.36, .2, .2]]) B('ta', THEP2, k * 1.345, y * .7, z * .7, .01, l * .8, .016, [r, 0, 0]); for (const q of [.5, 2.1, 4.0]) B('ta', THEP, k * .92, Math.cos(q) * .575, Math.sin(q) * .575, .16, .04, .05, [q, 0, 0]); }

  /* ---- đầu: quai hàm vuông, râu ngắn, mắt lạnh, tóc undercut vuốt ngược ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78); for (const k of [-1, 1]) { B('head', DA2, k * .43, .4, -.02, .08, .2, .18); B('head', '#f4efe8', k * .2, .41, .395, .2, .085, .02, [0, 0, k * .08]); B('head', '#4a5a6a', k * .185, .408, .405, .1, .09, .02); B('head', '#12161c', k * .185, .408, .414, .045, .065, .012); B('head', '#ffffff', k * .185 + .025, .428, .42, .022, .022, .01); B('head', TOC, k * .205, .462, .41, .25, .035, .03, [0, 0, k * .1]); B('head', TOC, k * .21, .535, .412, .27, .06, .04, [0, 0, k * .18]); B('head', DA2, k * .2, .345, .393, .18, .015, .01); B('head', DA2, k * .33, .27, .393, .1, .05, .01, [0, 0, k * .5]); }
  B('head', SEO, .235, .55, .436, .028, .15, .012, [0, 0, -.35]); B('head', SEO, .215, .345, .396, .02, .07, .01, [0, 0, -.3]);
  B('head', DA2, 0, .33, .4, .09, .18, .05); B('head', DA3, 0, .28, .42, .11, .07, .05); B('head', '#6d3b30', 0, .165, .404, .2, .028, .02, [0, 0, .05]);
  // râu quai nón cắt gọn
  B('head', TOC2, 0, .055, .375, .5, .1, .07); B('head', TOC2, 0, .095, .4, .14, .06, .03); for (const k of [-1, 1]) { B('head', TOC2, k * .3, .1, .35, .22, .14, .12, [0, 0, k * .3]); B('head', TOC2, k * .4, .22, .16, .06, .3, .4); B('head', TOC2, k * .12, .215, .402, .16, .035, .025, [0, 0, -k * .12]); }
  // undercut: hai bên cạo sát, đỉnh vuốt ngược rối
  for (const k of [-1, 1]) B('head', TOC2, k * .415, .62, -.08, .03, .3, .6); B('head', TOC2, 0, .5, -.4, .8, .5, .03); B('head', TOC, 0, .84, -.06, .8, .14, .8); B('head', TOC, 0, .74, -.4, .78, .24, .1);
  [[-.3, .86, .34, -.12, .55, -1, .62, 0], [-.15, .88, .37, .05, .75, -1, .7, 1], [.02, .89, .38, -.05, .85, -1, .74, 0], [.18, .88, .36, .1, .7, -1, .68, 1], [.32, .86, .32, .2, .5, -1, .6, 0], [-.24, .9, .08, -.15, .55, -1, .6, 1], [0, .93, .1, .05, .6, -1, .66, 0], [.24, .9, .06, .15, .5, -1, .6, 0], [-.2, .86, -.24, -.15, .1, -1, .46, 0], [.04, .88, -.26, .05, .15, -1, .5, 1], [.24, .84, -.24, .2, .05, -1, .44, 0], [-.1, .7, -.4, -.1, -.7, -1, .32, 1], [.14, .7, -.4, .1, -.7, -1, .32, 0]].forEach(([x, y, z, dx, dy, dz, l, c]) => spike('head', c ? TOC2 : TOC, [x, y, z], [dx, dy, dz], l, .28));
  spike('head', TOC, [-.2, .86, .4], [-.5, -1, .35], .2, .13); 
}
/* ---- hai tay bám thanh tạ ---- */
const L1 = .5, L2 = .66, X = V(1, 0, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
// đưa bàn tay e (-1 trái, 1 phải) tới điểm T trong hệ thân, khuỷu xoay góc xoay quanh trục tay
function nam(J, e, T, xoay = 0) {
  const S = J[e < 0 ? 'la' : 'ra'].position.clone(), d = T.clone().sub(S), D = Math.max(.3, Math.min(L1 + L2 - .005, d.length())), b = PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2)))), h = V(0, -L1 - L2 * Math.cos(b), L2 * Math.sin(b)).normalize(); d.normalize(); q1.setFromUnitVectors(h, d); q2.setFromAxisAngle(d, xoay); J[e < 0 ? 'la' : 'ra'].quaternion.copy(q2).multiply(q1); J[e < 0 ? 'lb' : 'rb'].rotation.set(-b, 0, 0);
}
const dat = (J, p, d, lan = 0) => { J.ta.position.copy(p); q1.setFromUnitVectors(X, d.clone().normalize()); q2.setFromAxisAngle(X, lan); J.ta.quaternion.copy(q1).multiply(q2); }, diem = (p, d, x) => p.clone().addScaledVector(d.clone().normalize(), x);
// thế nghỉ: tạ gác trên vai phải, tay phải giữ, tay trái buông
const NG = V(.06, -.52, .85).normalize(), NP = V(.92, 2.47, -.08).addScaledVector(NG, -.42);
const goc = (J, t) => { const s = Math.sin(t * 1.7); return { p: NP.clone().add(V(0, s * .02, 0)), d: NG.clone(), g: [null, .72], s }; };
const vai = (J, y) => { J.la.position.set(-.86, 2.06 + y, 0); J.ra.position.set(.86, 2.06 + y, 0); };
export function dang9(J, t) {
  vai(J, 0);
  const n = goc(J, t), q = J.at ?? 9, s = n.s, lao = Math.max(-.4, Math.min(6.6, (J.xa ?? 2.4) - 2.35));
  J.body.position.set(0, s * .012, 0); J.body.rotation.set(0, 0, 0); J.head.rotation.set(-.04 + s * .02, Math.sin(t * .5) * .16, 0); J.ll.rotation.set(0, 0, -.07); J.rl.rotation.set(0, 0, .07);
  if (q > 1.05) { dat(J, n.p, n.d); nam(J, 1, diem(n.p, n.d, .66), -.5); J.la.rotation.set(-.08 + s * .03, 0, -.2); J.lb.rotation.set(-.28, 0, .06); return; }
  /* kéo tạ ra sau, lao tới, xoay cả người vung ngang */
  const keo = em(q / .17), vung = q < .2 ? 0 : Math.min(1, (q - .2) / .3) ** .9, ve = em((q - .64) / .38), toi = em((q - .1) / (DAP9 - .1)) * (1 - ve), y = (.95 * keo - 3.15 * vung) * (1 - ve);
  const P = V(1.0, 1.5 - vung * .1, .86), D = V(1, .1 - vung * .2, .05), k = keo * (1 - ve), p = n.p.clone().lerp(P, k), d = n.d.clone().lerp(D, k); dat(J, p, d);
  J.body.position.set(0, Math.sin(Math.min(1, q / DAP9) * PI) * .3 * Math.min(1, Math.max(0, lao)) - k * .06 + (q > .64 ? Math.sin(ve * PI) * .15 : 0), lao * toi); J.body.rotation.set(.1 * k, y, 0); J.head.rotation.set(0, Math.max(-1, Math.min(1, -y * .55)), 0); J.ll.rotation.set(-.35 * k, 0, -.18 * k); J.rl.rotation.set(.35 * k, 0, .18 * k);
  nam(J, 1, diem(p, d, mix(.66, -.1, k)), mix(-.5, .3, k)); const A = diem(p, d, -.62); if (k > .02) nam(J, -1, V(-.95, 1.05, .2).lerp(A, em(k * 1.4)), -.3); else { J.la.rotation.set(-.08, 0, -.2); J.lb.rotation.set(-.28, 0, .06); }
}
// tuyệt chiêu Tạ Nện Địa Chấn: dang chân, nâng tạ từ từ qua đầu, gồng, bổ thẳng xuống đất phía trước. t: giây từ lúc bấm
export function ult9(J, t) {
  const N = NHIP9, n = goc(J, 0); if (t > N.het) return false; const vao = em(t / .25), nang = em((t - .1) / (N.dap - .34)), giu = em((t - N.dap + .3) / .16), bo = t < N.dap - .12 ? 0 : Math.min(1, ((t - N.dap + .12) / .12) ** 1.8), ve = em((t - N.het + .55) / .5), k = vao * (1 - ve), g = t > N.dap - .5 && t < N.dap - .1 ? Math.sin(t * 80) * .012 : 0;
  const thap = V(0, 1.2, .82), cao = V(0, 3.52 + giu * .04, .3 - giu * .22), duoi = V(0, 1.34, .84), P = thap.lerp(cao, nang).lerp(duoi, bo), D = V(1, 0, 0), p = n.p.clone().lerp(P, k), d = n.d.clone().lerp(D, k); if (bo > 0 && bo < 1) p.z += Math.sin(bo * PI) * .3; dat(J, p, d);
  J.body.position.set(g, (-.1 * (1 - nang) - .05 - bo * .2) * k, (giu * -.12 + bo * 1.35) * k); J.body.rotation.set((.16 * (1 - nang) - giu * .2 * (1 - bo) + bo * .62) * k, 0, 0); J.head.rotation.set((-.2 * nang * (1 - bo) - bo * .4) * k, 0, 0); J.ll.rotation.set((-.1 - bo * .85) * k, 0, -.07 - .2 * k); J.rl.rotation.set((.1 - bo * .2) * k, 0, .07 + .2 * k);
  vai(J, .42 * em((nang - .45) / .55) * (1 - bo) * k); // vai nhô lên khi nâng tạ quá đầu
  nam(J, 1, diem(p, d, mix(.66, .42, k)), mix(-.5, .35, k)); if (k > .02) nam(J, -1, V(-.95, 1.05, .2).lerp(diem(p, d, -.42), em(k * 1.4)), -.35); return true;
}
