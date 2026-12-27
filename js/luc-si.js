// Model Lực Sĩ (id 9): tinh linh sức mạnh. Tóc bob hồng búi hai búi tròn, hai đuôi tóc buộc nơ cầu đỏ, tai nhọn, áo quây hồng, váy xếp nếp, quần bí phồng, vòng tay đính ngọc. Đánh tay không. Thiết kế riêng, theo bảng màu của chủ game. Bậc R.
// Khớp riêng: "lb" "rb" cẳng tay và nắm đấm (tâm nắm đấm cách khớp DAM9), "vay" chân váy, "tl" "tr" hai đuôi tóc.
import * as THREE from 'three';
import { NHIP9 } from './ult.js';
import { NanUnit, V, PI, TAU, em, mix, dau, matMo2, pha } from './nan-unit.js';
export const DAP9 = .36;   // giây từ lúc lao tới lúc nắm đấm trúng quái, khớp với wind trong js/data.js
export const PIVOT9 = { body: [0, 0, 0], head: [0, 2.3, 0], la: [-.47, 2.04, 0], ra: [.47, 2.04, 0], lb: [0, -.46, 0, 'la'], rb: [0, -.46, 0, 'ra'], ll: [-.27, 1.06, 0], rl: [.27, 1.06, 0], vay: [0, 1.4, 0], tl: [-.5, .3, -.02, 'head'], tr: [.5, .3, -.02, 'head'] }, DAM9 = [0, -.5, .03];
const DA = '#fdece8', HONG = '#ff7d9f', HONG2 = '#ee5a84', HONG3 = '#ffa9c1', NHAT = '#ffc9da', NHAT2 = '#f7a5bf', DO = '#d62850', DO2 = '#a51840', VANG = '#ffd23f', VANG2 = '#f0a81e', TOC = ['#ec86a8', '#ffc3d6', '#ffe2ec'];
export function lucSi(f) {
  f.joint = PIVOT9; f.scale = .92; const n = new NanUnit(), S = dau([.41, .39, .02, .8]);
  /* ---- thân: vai trần, áo quây hồng, vòng cổ đỏ, sao vàng ở thắt lưng ---- */
  n.bo('body', 1.9, 2.2, () => [.4, .25], DA, .11, { n: 3.2 }); n.bo('body', 2.1, 2.36, () => [.155, .15], DA, .02, { n: 3 }); n.bo('body', 2.235, 2.3, () => [.185, .18], DO, .03, { n: 3 });
  n.bo('body', 1.3, 2.05, y => { const k = Math.abs(y - 1.56) / .5; return [.3 + .115 * Math.min(1, k) ** 1.4, .21 + .055 * Math.min(1, k)]; }, HONG, .05, { n: 3.2 }); n.bo('body', 2.0, 2.065, () => [.428, .276], NHAT, .03, { n: 3.2 }); n.bo('body', 1.4, 1.52, () => [.335, .245], DO, .04, { n: 3.2 }); n.ngoiSao('body', [0, 1.46, .27], .125, [VANG, VANG2], { day: .4 });
  /* ---- chân váy xếp nếp hai tầng, gấu lượn sóng ---- */
  const tang = (r0, r1, h, so, a, b, y0) => n.mat('vay', 8, 128, (u, v) => { const q = v * TAU, w = Math.cos(q * so), k = u ** .9, r = mix(r0, r1, k) * (1 + .1 * w * u), s = Math.sin(q), c = Math.cos(q); return [V(s * r, y0 - h * u ** 1.7 + .035 * w * u + .07 * Math.sin(u * PI), c * r * .9), pha(pha(a, b, u), HONG2, (.5 - .5 * w) * .55 * u)]; }, 1); tang(.3, .8, .4, 9, HONG, HONG3, .05); tang(.3, .66, .5, 10, HONG2, HONG, .02);
  /* ---- quần bí phồng xếp múi, thun ở cổ chân, giày hồng đính cầu đỏ ---- */
  for (const [l, e] of [['ll', -1], ['rl', 1]]) {
    n.mat(l, 18, 72, (u, v) => { const q = v * TAU, t = u * PI, m = Math.abs(Math.cos(q * 5)) ** 2, y = .16 - u * .92, p = Math.sin(Math.min(1, u * 1.04) * PI * .93 + .12) ** .62, r = (.13 + .25 * p) * (1 - .05 * m * Math.sin(t)); return [V(Math.sin(q) * r, y, Math.cos(q) * r * .98), pha(pha(NHAT, '#ffdbe6', Math.max(0, 1 - u * 1.6)), NHAT2, m * .5 * Math.sin(t) + Math.max(0, u - .8) * 2)]; }, 1);
    n.bo(l, -.82, -.75, () => [.16, .165], HONG2, .03, { n: 2.4 }); n.bo(l, -.9, -.76, () => [.115, .12], DA, .03, { n: 3 }); n.bo(l, -1.06, -.84, y => [.18, .25, 0, .07], HONG, .09, { n: 2.8 }); n.bo(l, -1.06, -1.0, () => [.19, .262, 0, .07], HONG2, .025, { n: 2.8 }); n.cau(l, DO, [0, -.86, .27], .085);
  }
  /* ---- tay trần, vòng tay đỏ đính ngọc hồng, nắm đấm ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) {
    n.bo(a, -.48, .11, () => [.115, .125], DA, .08, { n: 3 }); n.bo(b, -.3, .05, () => [.105, .115], DA, .04, { n: 3 }); n.bo(b, -.36, -.2, () => [.155, .162], DO, .04, { n: 3 }); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; n.cau(b, HONG3, [Math.sin(q) * .15, -.28, Math.cos(q) * .155], .045); }
    n.bo(b, -.62, -.34, () => [.135, .155], DA, .07, { n: 3.4 }); for (let i = 0; i < 4; i++) n.hop(b, i % 2 ? '#fde3de' : DA, [-.098 + i * .066, -.55, .13], [.062, .14, .09], 0, .03, 3); n.hop(b, DA, [-e * .1, -.46, .15], [.07, .15, .08], [0, 0, e * .5], .03, 3);
  }
  /* ---- mặt: mắt dài màu đỏ không con ngươi, đốm sáng trắng lớn, miệng cười nhẹ ---- */
  n.hop('head', DA, [0, .4, 0], [.82, .78, .76], 0, .13, 4.4); matMo2(n, { bau: 1, tren: '#b3161c', duoi: '#dc2a26', vien: '#6a0d16', sang: '#ffffff', mi: '#2e1018', may: '#a4566c', moi: '#e07a86' });
  for (const e of [-1, 1]) { n.phien('head', [[e * .38, .32, -.02], [e * .6, .38, -.05], [e * .88, .5, -.1]], .26, [DA, '#fbdcd8'], { ra: V(e * .15, .1, 1), nhon: 1.5, goc: .8, vong: .3, n: 9, dinh: .3, day: .05 }); n.phien('head', [[e * .43, .33, .02], [e * .6, .39, -.015], [e * .76, .46, -.05]], .13, ['#f3bdb8', '#f9d3ce'], { ra: V(e * .15, .1, 1), n: 7, day: 0 }); }
  /* ---- tóc bob: mọi lọn mọc từ đường ngôi trên đỉnh, ôm khối đầu, đuôi cụp vào; mái vuốt sang hai bên ---- */
  n.bo('head', .06, .9, y => [.43 - Math.max(0, y - .72) * .5, .35 - Math.max(0, y - .72) * .5, 0, -.06], '#f3a0bb', .12, { n: 4.4 });
  const loc = (a0, a1, v1, w, o, sac = 0, cong = 0) => { const D = []; for (let i = 0; i <= 8; i++) { const s = i / 8, k = em((s - .1) / .6); D.push(S(mix(a0, a1, k), .02 + (v1 - .02) * s, .035 + o * Math.sin(Math.min(1, s * 1.35) * PI / 2) - (s > .8 ? cong * (s - .8) : 0))); } n.soi('head', D, w, TOC, { sac, S: 14, tu: .6, dep: .5, goc: .5 }); };
  for (let i = 0; i < 15; i++) { const a = 60 + (i + .5) / 15 * 240; loc(a, a, 1.1 + .03 * (i % 2), .11, .08, i % 2 ? .05 : -.04, .5); }
  for (const e of [-1, 1]) [[82, 1.08, .1, .07], [73, 1.07, .1, .078], [64, 1.0, .095, .085], [54, .76, .09, .09], [42, .5, .085, .095], [28, .35, .085, .1], [13, .28, .075, .105]].forEach(([b, v, w, o], i) => loc(e * (4 + b * .3), e * b, v, w, o, i % 2 ? .1 : .02, .3));
  /* hai búi tròn khía múi trên đỉnh, hai quả cầu đỏ buộc hai đuôi tóc xoắn */
  for (const [t, e] of [['tl', -1], ['tr', 1]]) {
    n.mui('head', [e * .4, 1.0, -.12], .31, 8, [DO, HONG2, HONG], { cao: .97, nghieng: -e * .5, sauKhia: .06 }); n.cau(t, DO, [e * .02, 0, 0], .125);
    n.mat(t, 26, 24, (u, v) => { const q = v * TAU, x = u * TAU * 1.5, w = (.05 + .1 * em(u * 1.3)) * (u > .93 ? 1 - (u - .93) * 6 : 1), m = Math.cos(q * 3 + x * 2), r = w * (1 + .16 * m); return [V(e * (.04 + .13 * Math.sin(u * 2)) + Math.sin(q) * r, -.08 - u * .78, Math.cos(q) * r * .8), pha(pha(HONG, HONG3, u), HONG2, .35 - .35 * m)]; }, 1); n.cau(t, HONG3, [e * .16, -.92, 0], .105);
  }
  f.mem = n.xong();
}
/* ---- tay tìm tới một điểm trong hệ thân ---- */
const L1 = .46, L2 = .5, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
function voi(J, e, T, xoay = 0) {
  const S = J[e < 0 ? 'la' : 'ra'].position, d = T.clone().sub(S), D = Math.max(.25, Math.min(L1 + L2 - .004, d.length())), b = PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2)))), h = V(0, -L1 - L2 * Math.cos(b), L2 * Math.sin(b)).normalize(); d.normalize(); q1.setFromUnitVectors(h, d); q2.setFromAxisAngle(d, xoay); J[e < 0 ? 'la' : 'ra'].quaternion.copy(q2).multiply(q1); J[e < 0 ? 'lb' : 'rb'].rotation.set(-b, 0, 0);
}
const NGHI = e => V(e * .12, 1.24, .62), tay = (J, L, R) => { voi(J, -1, L, .75); voi(J, 1, R, -.75); };      // thế nghỉ: hai tay chụm trước váy
const lac = (J, t, k = 0) => { const m = Math.sin(t * 1.7 - .6); J.tl.rotation.set(-k * .7 + m * .04, 0, -.1 - m * .05); J.tr.rotation.set(-k * .7 + m * .04, 0, .1 + m * .05); J.vay.scale.set(1 + k * .06, 1 - k * .1, 1 + k * .06); J.vay.rotation.set(0, m * .03, 0); };
export function dang9(J, t) {
  const q = J.at ?? 9, s = Math.sin(t * 1.7), xa = Math.max(-.4, Math.min(6.6, (J.xa ?? 2.4) - 1.75));
  J.body.position.set(0, s * .014, 0); J.body.rotation.set(0, 0, 0); J.head.rotation.set(.03 + s * .02, Math.sin(t * .5) * .14, Math.sin(t * .8) * .03); J.ll.rotation.set(0, 0, -.05); J.rl.rotation.set(0, 0, .05); lac(J, t); tay(J, NGHI(-1), NGHI(1)); if (q > 1.05) return;
  /* thu nắm đấm phải ra sau, lao tới, đấm thẳng rồi bật về */
  const thu = em(q / .18), dam = q < .22 ? 0 : em((q - .22) / (DAP9 - .22)), ve = em((q - .62) / .38), toi = em((q - .08) / (DAP9 - .08)) * (1 - ve), k = thu * (1 - ve);
  J.body.position.set(0, Math.sin(Math.min(1, q / DAP9) * PI) * .28 * Math.min(1, Math.max(0, xa)) - k * .05 + (q > .62 ? Math.sin(ve * PI) * .16 : 0), xa * toi); J.body.rotation.set((.06 + dam * .16) * k, (-.55 + dam * 1.1) * k, 0); J.head.rotation.set(-.08 * k, (.45 - dam * .9) * k, 0); J.ll.rotation.set((-.25 - dam * .4) * k, 0, -.08); J.rl.rotation.set((.2 + dam * .45) * k, 0, .08);
  tay(J, NGHI(-1).lerp(V(-.42, 1.7, mix(.62, .1, dam)), k), NGHI(1).lerp(V(mix(.72, .2, dam), mix(1.72, 1.92, dam), mix(-.42, .97, dam)), k)); lac(J, t, k * (1 - dam * .4));
}
// tuyệt chiêu Song Quyền Địa Chấn: gồng, nâng hai nắm đấm chụm quá đầu, bật nhảy rồi nện xuống đất phía trước. t: giây từ lúc bấm
export function ult9(J, t) {
  const N = NHIP9; if (t > N.het) return false; const vao = em(t / .25), nang = em((t - .12) / (N.dap - .5)), bo = t < N.dap - .13 ? 0 : Math.min(1, ((t - N.dap + .13) / .13) ** 1.6), ve = em((t - N.het + .55) / .5), k = vao * (1 - ve), nhay = Math.sin(em((t - N.dap + .52) / .52) * PI) * (t < N.dap ? 1 : 0), gong = t < N.dap - .5 ? Math.sin(t * 70) * .008 * nang : 0;
  J.body.position.set(gong, (-.1 * (1 - nang) - bo * .22) * k + nhay * 1.15, (em((t - N.dap + .5) / .5) * 1.5) * k); J.body.rotation.set((.16 * (1 - nang) - nang * .22 * (1 - bo) + bo * .72) * k, 0, 0); J.head.rotation.set((-.25 * nang * (1 - bo) - bo * .45) * k, 0, 0); J.ll.rotation.set((-.1 - bo * .95 + nhay * .5) * k, 0, -.05 - .16 * k); J.rl.rotation.set((.1 - bo * .35 + nhay * .8) * k, 0, .05 + .16 * k);
  const P = e => { const c = V(e * .1, 2.86, .12), d = V(e * .1, 1.16, .78), p = V(e * .3, 1.45, .55).lerp(c, nang).lerp(d, bo); if (bo > 0 && bo < 1) p.z += Math.sin(bo * PI) * .4; return NGHI(e).lerp(p, k); }; tay(J, P(-1), P(1)); lac(J, t, k * (.3 + nhay * .7) * (1 - bo) + bo * k * .4); return true;
}
