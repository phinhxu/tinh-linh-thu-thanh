// Model Lôi Quyền (id 11): võ sĩ điện. Tóc đen pha xanh, áo võ không tay, một bên giáp vai bạc, hai giáp tay dẫn điện, đai vàng.
// Khớp: "la" "ra" bắp tay, "lb" "rb" cẳng tay và nắm đấm, "el" "er" tia điện quanh cẳng tay, "eu" "ev" quanh bắp tay, "et" quanh thân.
import * as THREE from 'three';
import { NHIP11 } from './ult.js';
// giây từ lúc ra đòn: nắm đấm điện rời tay, và chạm quái (khớp với wind trong js/data.js)
export const PHONG = .19, TRUNG = .32;
export const PIVOT11 = { body: [0, 0, 0], head: [0, 2.36, .02], la: [-.8, 2.06, 0], ra: [.8, 2.06, 0], lb: [0, -.46, 0, 'la'], rb: [0, -.46, 0, 'ra'], ll: [-.29, 1.02, 0], rl: [.29, 1.02, 0], el: [0, -.24, 0, 'lb'], er: [0, -.24, 0, 'rb'], eu: [0, -.2, 0, 'la'], ev: [0, -.2, 0, 'ra'], et: [0, 1.5, 0] };
const DEN = '#171b28', DEN2 = '#222838', NAVY = '#1d3563', NAVY2 = '#2a4a86', BAC = '#6d7789', BAC2 = '#98a3b5', BAC3 = '#474f5f', VANG = '#e6b13c', VANG2 = '#b07f22', DA = '#e2a980', DA2 = '#cf9268', DA3 = '#efbb94', CY = '#2fdcff', DI = '#2a7dff', TR = '#eafcff', T1 = '#141a2a', T2 = '#1e3158', T3 = '#2a4c8c', PI = Math.PI;
const flat = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
export const VOLTS = {
  set: flat([[.1, .5], [-.3, -.06], [-.02, -.06], [-.16, -.5], [.3, .1], [.02, .1], [.26, .5]]),
  // tia điện nhọn hai đầu, giữa phình, có một nhánh con
  tiaN: flat([[0, 0], [.19, .24], [.0, .38], [.12, .52], [.42, .66], [.13, .62], [.2, .74], [0, 1], [.05, .76], [-.03, .56], [-.2, .42], [.03, .27]]),
  vai: flat([[-.5, -.42], [-.56, .12], [-.2, .46], [.24, .42], [.52, .02], [.44, -.42]]),
};
export function loiQuyen(f) {
  f.joint = PIVOT11; const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w];
  const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r), G = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.g(j, 'box', c, [x, y, z], [w, h, d], r);
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };

  /* ---- thân: vai rộng, ngực nở, áo võ không tay xanh navy và đen ---- */
  B('body', NAVY, 0, 1.9, 0, 1.22, .6, .62); B('body', NAVY, 0, 1.52, 0, 1.0, .3, .54); for (const k of [-1, 1]) { B('body', NAVY2, k * .29, 1.95, .3, .52, .4, .14, [0, k * .1, 0]); B('body', DEN, k * .53, 1.74, 0, .18, .72, .64, [0, 0, -k * .16]); B('body', DEN, k * .2, 2.15, .3, .13, .34, .12, [0, 0, k * .52]); B('body', CY, k * .148, 2.14, .345, .022, .34, .05, [0, 0, k * .52]); B('body', DEN, k * .4, 2.17, -.02, .34, .1, .6); }
  B('body', DA, 0, 2.2, .24, .3, .16, .14); B('body', DA2, 0, 2.1, .29, .1, .12, .08); B('body', DA, 0, 2.28, .02, .46, .26, .44); for (const k of [-1, 1]) B('body', DA2, k * .22, 2.26, .02, .14, .2, .36, [0, 0, k * .5]);
  for (const [x, y] of [[-.13, 1.64], [.13, 1.64], [-.13, 1.5], [.13, 1.5]]) B('body', NAVY2, x, y, .275, .22, .115, .06); B('body', DEN, 0, 1.6, .29, .025, .34, .05);
  B('body', DEN, 0, 1.86, -.32, .74, .5, .06); f.g('body', 'set', CY, [0, 1.88, -.37], [.42, .52, .04]);
  /* ---- đai vàng kim thắt nút ---- */
  B('body', VANG, 0, 1.32, 0, 1.06, .17, .62); B('body', VANG2, 0, 1.25, 0, 1.07, .03, .63); B('body', VANG, .02, 1.32, .33, .24, .22, .1); f.p('body', 'set', DEN, [.02, 1.32, .39], [.13, .16, .03]); B('body', VANG, -.12, 1.06, .37, .13, .44, .05, [-.1, 0, -.16]); B('body', VANG2, .13, 1.1, .37, .13, .36, .05, [-.1, 0, .2]); B('body', DEN, -.155, .87, .395, .135, .05, .055, [-.1, 0, -.16]); B('body', DEN, .17, .94, .385, .135, .05, .055, [-.1, 0, .2]);
  B('body', DEN2, 0, 1.12, 0, .98, .26, .58); for (const k of [-1, 1]) { B('body', NAVY, k * .33, 1.02, .28, .32, .4, .06, [-.14, 0, k * .06]); B('body', NAVY, k * .3, 1.02, -.29, .4, .42, .06, [.14, 0, k * .06]); B('body', VANG2, k * .33, .83, .305, .32, .03, .07, [-.14, 0, k * .06]); }

  /* ---- hai chân: quần võ rộng túm ống, giày chiến đấu cổ cao ---- */
  f.both((k, a, l) => {
    B(l, DEN2, 0, -.2, 0, .5, .44, .54); B(l, DEN2, k * .02, -.45, .02, .56, .22, .6); B(l, NAVY, k * .27, -.28, 0, .05, .5, .3); B(l, CY, k * .3, -.28, 0, .012, .44, .04); B(l, DEN, 0, -.58, .01, .46, .08, .5);
    B(l, DEN, 0, -.74, .02, .42, .34, .48); B(l, BAC3, 0, -.72, .25, .3, .32, .07); B(l, BAC2, 0, -.66, .29, .2, .14, .05); f.g(l, 'set', CY, [0, -.68, .325], [.1, .14, .02]); for (const y of [-.62, -.82]) B(l, VANG2, 0, y, .02, .44, .04, .5); B(l, DEN, 0, -.92, .12, .42, .16, .66); B(l, BAC, 0, -.92, .42, .38, .12, .14); B(l, NAVY2, 0, -.85, .24, .24, .05, .3);
  });

  /* ---- hai tay trần cơ bắp, giáp tay võ thuật dẫn điện ---- */
  for (const [k, a, b, e, u] of [[-1, 'la', 'lb', 'el', 'eu'], [1, 'ra', 'rb', 'er', 'ev']]) {
    B(a, DA, 0, .0, 0, .46, .32, .5, [0, 0, -k * .12]); B(a, DA3, k * .05, .05, .05, .36, .2, .42, [0, 0, -k * .16]); B(a, DA, 0, -.28, 0, .36, .38, .42); B(a, DA3, 0, -.25, .15, .28, .28, .18); B(a, DA2, 0, -.3, -.17, .28, .26, .14); B(a, DEN, 0, -.41, 0, .385, .06, .44);
    // cẳng tay
    B(b, DA2, 0, -.02, 0, .33, .12, .37); B(b, NAVY, 0, -.24, 0, .42, .36, .46); B(b, BAC, 0, -.23, .2, .34, .38, .12); B(b, BAC3, k * .19, -.23, 0, .1, .34, .38); B(b, BAC2, 0, -.13, .25, .26, .1, .06); spike(b, BAC2, [0, -.05, .25], [0, .8, .6], .22, .2, .5); B(b, VANG, 0, -.06, 0, .45, .05, .49); B(b, VANG, 0, -.42, 0, .44, .05, .48);
    for (const x of [-.09, .09]) G(b, CY, x, -.27, .268, .028, .24, .02); G(b, CY, 0, -.16, .272, .2, .028, .02); f.g(b, 'octa', TR, [0, -.27, .27], [.09, .13, .06]); G(b, DI, k * .245, -.23, .08, .02, .26, .03); G(b, DI, k * .245, -.23, -.08, .02, .26, .03); G(b, CY, k * .247, -.23, 0, .02, .03, .2);
    // nắm đấm quấn băng đen, mu bàn tay kim loại phát sáng
    B(b, DA, 0, -.6, .0, .36, .28, .4); B(b, DEN, 0, -.52, 0, .38, .07, .42); B(b, DEN, 0, -.7, .02, .385, .14, .43); for (let i = 0; i < 4; i++) B(b, i % 2 ? DEN2 : DEN, -.14 + i * .093, -.735, .17, .085, .12, .13); B(b, DEN2, -k * .19, -.62, .12, .1, .2, .2); B(b, BAC3, 0, -.6, .215, .28, .19, .05); B(b, BAC, k * .195, -.6, 0, .04, .2, .28); f.g(b, 'set', CY, [0, -.6, .245], [.15, .17, .02]); for (let i = 0; i < 4; i++) f.g(b, 'octa', i % 3 ? TR : CY, [-.14 + i * .093, -.795, .15], [.06, .06, .06]);
    // tia điện quanh giáp tay và bắp tay
    [[.4, .3, 0], [1.7, .27, 1], [3.0, .3, 2], [4.2, .28, 0], [5.3, .29, 1]].forEach(([q, r, c], i) => { const x = Math.sin(q) * r, z = Math.cos(q) * r, h = .42 + i % 3 * .1; f.g(e, 'tiaN', [CY, TR, DI][c], [x, -.42 + i % 2 * .12, z], [.26 * (i % 2 ? 1 : -1), h, .02], [0, q, (i % 2 ? .5 : -.5)]); }); for (const [q, c] of [[.7, CY], [2.4, TR], [4.6, CY]]) f.g(e, 'tiaN', c, [Math.sin(q) * .12, -.52, Math.cos(q) * .12], [.2, .4, .02], [PI + Math.cos(q) * -.9, 0, Math.sin(q) * -.9]);
    [[.9, 0], [2.9, 1], [4.8, 0]].forEach(([q, c], i) => f.g(u, 'tiaN', c ? TR : CY, [Math.sin(q) * .28, -.26 + i * .06, Math.cos(q) * .3], [.18, .44, .018], [0, q, i % 2 ? .35 : -.35]));
  }
  /* ---- giáp vai bạc tối một bên, khắc tia sét ---- */
  B('ra', BAC3, .08, .12, 0, .56, .3, .62, [0, 0, -.24]); f.p('ra', 'vai', BAC, [.12, .2, 0], [.68, .46, .7], [0, 0, -.24]); B('ra', BAC3, .24, -.06, 0, .3, .1, .6, [0, 0, -.5]); B('ra', BAC2, .1, .37, 0, .34, .05, .6, [0, 0, -.24]); B('ra', VANG, .06, -.02, 0, .6, .04, .66, [0, 0, -.24]); f.g('ra', 'set', CY, [.15, .17, .36], [.24, .32, .02], [0, 0, -.24]).g('ra', 'set', CY, [.15, .17, -.36], [.24, .32, .02], [0, 0, -.24]); spike('ra', BAC2, [.32, .28, 0], [1, .85, 0], .24, .22); B('body', DEN, .1, 2.02, .33, .1, .74, .03, [0, 0, -.9]); 

  /* ---- tia điện nhỏ quanh thân, mức vừa phải ---- */
  [[.5, .1], [2.2, -.5], [3.8, .2], [5.4, -.3]].forEach(([q, y], i) => f.g('et', 'tiaN', i % 2 ? TR : CY, [Math.sin(q) * .78, y - .3, Math.cos(q) * .56], [.26 * (i % 2 ? 1 : -1), .6, .02], [0, q, i % 2 ? .3 : -.3]));

  /* ---- đầu: quai hàm vuông, mắt cyan, cười nửa miệng ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78); B('head', DA2, 0, .035, .37, .26, .05, .06); for (const k of [-1, 1]) { B('head', DA2, k * .37, .16, .3, .06, .22, .19); B('head', DA2, k * .43, .4, -.02, .08, .2, .18); B('head', '#f2fbff', k * .2, .405, .395, .22, .115, .02, [0, 0, k * .1]); B('head', DI, k * .185, .4, .405, .13, .115, .02); G('head', CY, k * .185, .4, .412, .09, .1, .015); B('head', '#0a1a33', k * .185, .4, .42, .04, .07, .012); G('head', TR, k * .185 + .03, .43, .426, .03, .03, .01); B('head', T1, k * .205, .468, .41, .25, .035, .03, [0, 0, k * .16]); B('head', T1, k * .215, .55, .41, .27, .07, .04, [0, 0, k * .24]); B('head', DA2, k * .19, .32, .393, .18, .015, .01, [0, 0, -k * .1]); }
  B('head', DA2, 0, .32, .4, .07, .16, .04); B('head', DA3, 0, .275, .415, .085, .06, .04); B('head', '#7a352c', .01, .15, .397, .26, .05, .02, [0, 0, .12]); B('head', '#7a352c', .145, .185, .397, .05, .045, .02, [0, 0, .5]); B('head', '#ffffff', .03, .156, .406, .19, .024, .012, [0, 0, .12]); B('head', DA2, .19, .2, .394, .018, .09, .01, [0, 0, -.3]); B('head', DA3, -.29, .5, .4, .025, .16, .02, [0, 0, .25]);   // vết sẹo cắt mày
  /* ---- tóc ngắn dựng rối, đen pha xanh đậm ---- */
  B('head', T1, 0, .82, -.05, .9, .16, .84); B('head', T1, 0, .56, -.38, .88, .56, .16); for (const k of [-1, 1]) { B('head', T1, k * .42, .62, -.14, .07, .36, .54); B('head', T2, k * .425, .42, .1, .05, .2, .12); }
  [[-.34, .84, .3, -.7, .75, .55, .42, 0], [-.18, .88, .36, -.4, .9, .7, .5, 1], [0, .88, .37, .15, 1, .75, .56, 0], [.17, .88, .35, .45, .9, .7, .5, 2], [.34, .84, .28, .8, .7, .5, .42, 0], [-.38, .84, .04, -.95, .7, .1, .44, 1], [-.2, .92, .1, -.4, 1, .15, .52, 0], [.02, .94, .08, .1, 1, .1, .58, 2], [.22, .92, .08, .5, 1, .1, .5, 1], [.38, .84, .02, 1, .65, .05, .44, 0], [-.3, .86, -.24, -.7, .8, -.5, .46, 0], [-.08, .9, -.26, -.2, 1, -.5, .52, 1], [.16, .9, -.26, .35, 1, -.5, .5, 0], [.34, .84, -.26, .8, .7, -.5, .44, 2], [-.2, .72, -.42, -.3, .3, -1, .34, 1], [.08, .74, -.42, .1, .35, -1, .36, 0], [.28, .66, -.42, .5, .1, -1, .32, 1], [-.1, .5, -.44, -.2, -.3, -1, .26, 0]].forEach(([x, y, z, dx, dy, dz, l, c]) => spike('head', [T1, T2, T3][c], [x, y, z], [dx, dy, dz], l, .3));
  for (const [x, dx, l, c] of [[-.24, -.35, .26, T2], [-.05, .3, .22, T1], [.13, .5, .24, T2]]) spike('head', c, [x, .84, .4], [dx, -1, .3], l, .2);
}
let TEX; const glow = () => TEX ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(235,252,255,.95)'); g.addColorStop(.3, 'rgba(60,214,255,.5)'); g.addColorStop(1, 'rgba(30,120,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
export function sang11(J) { J.sg = []; for (const [j, p, s, o, m] of [['lb', [0, -.66, .1], .95, .5, 1], ['rb', [0, -.66, .1], .95, .5, 1], ['head', [-.185, .4, .46], .36, .35, 2], ['head', [.185, .4, .46], .36, .35, 2]]) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), transparent: true, opacity: o, depthWrite: false })); q.position.set(...p); q.scale.setScalar(s); q.raycast = () => {}; J[j].add(q); J.sg.push([q, s, o, m]); } }
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// một cú đấm theo thời gian q: thu tay về sau, bung thẳng ra trước, rồi thu lại. Trả về [thu, bung]
const cuDam = (q, t0, giu, ve) => { const thu = em(q / (t0 * .75)) * (q < t0 * .8 ? 1 : 1 - em((q - t0 * .8) / (t0 * .25))), bung = em((q - t0 * .8) / (t0 * .25)) * (1 - em((q - t0 - giu) / ve)); return [thu, bung]; };
const tiaTay = (J, t, p, a) => { const z = Math.floor(t * 13), hien = (j, n, x) => { const v = Math.sin((z + n) * 12.9898) * 43758.5453, r = v - Math.floor(v); J[j].visible = r < x; J[j].rotation.y = r * 6.283; }; hien('el', 1, p); hien('er', 2, p); hien('eu', 3, p - .4); hien('ev', 4, p - .4); hien('et', 5, p - .5); if (J.sg) for (const [m, sc, o, loai] of J.sg) { m.material.opacity = Math.min(1, o * (.8 + .2 * Math.sin(t * 9)) + a * .55); m.scale.setScalar(sc * (1 + a * (loai === 1 ? .7 : .4))); } };
// đứng thủ nhún nhẹ; ra đòn: thu tay, xoay hông, tung cú đấm thẳng, hai tay thay nhau. J.at: giây từ lúc ra đòn
export function dang11(J, t, a, side) {
  const s = Math.sin(t * 3.2), k = side < 0 ? -1 : 1, q = J.at ?? 9, [thu, b] = q < 1 ? cuDam(q, PHONG, .14, .26) : [0, 0], m = Math.max(thu, b);
  J.body.position.set(0, Math.abs(s) * .035 * (1 - m) - thu * .1 - b * .12, b * .32 - thu * .1); J.body.rotation.set(.05 - thu * .06 + b * .2, k * (b * .62 - thu * .55) - .12 * (1 - m), 0); J.head.rotation.set(-b * .14, k * (thu * .5 - b * .56) + .1 * (1 - m) + Math.sin(t * .6) * .07 * (1 - m), 0);
  for (const [A, B, e, g] of [['la', 'lb', -1, 0], ['ra', 'rb', 1, .35]]) { const h = e === k, T = h ? thu : 0, P = h ? b : 0, thuKia = h ? 0 : m; J[A].rotation.set((-.12 - g * .3 + s * .03) * (1 - T) * (1 - P) + T * .75 - P * 1.62 - thuKia * .35, 0, e * (.3 - P * .26 - T * .1)); J[B].rotation.set((-.5 - g * 1.9 - s * .04) * (1 - T) * (1 - P) - T * 1.75 - P * .03 - thuKia * .9, 0, -e * (.12 + g * .4) * (1 - P)); }
  J.ll.rotation.set(-.16 - (k > 0 ? b * .4 : -b * .3) - thu * .1, 0, -.09); J.rl.rotation.set(.2 - (k > 0 ? -b * .25 : b * .5) + thu * .1, 0, .1); tiaTay(J, t, .8 + m, m);
}
// tuyệt chiêu: hạ tấn gom điện, bảy cú đấm liên hoàn, thu hai tay, tung cú kết liễu. t: giây từ lúc bấm
export function ult11(J, t) {
  const N = NHIP11; if (t > N.het) return false; const tan = em(t / .22) * (1 - em((t - N.het + .35) / .35)), i = Math.floor((t - N.dam + N.gian * .45) / N.gian), lien = t > N.dam - N.gian * .45 && i < N.n, p = ((t - N.dam + N.gian * .45) % N.gian) / N.gian, k = i % 2 ? 1 : -1, bung = lien ? (p < .45 ? em(p / .4) : 1 - em((p - .5) / .5) * .75) : 0, thu = em((t - N.thu + .05) / .25) * (1 - em((t - N.ket + .06) / .07)), ket = em((t - N.ket + .06) / .07) * (1 - em((t - N.ket - .5) / .3)), rung = thu * Math.sin(t * 70) * .012;
  J.body.position.set(rung, -tan * .14 - thu * .1 - ket * .08, lien ? .2 : -thu * .22 + ket * .75); J.body.rotation.set(.12 * tan + (lien ? .12 : 0) - thu * .14 + ket * .26, lien ? k * bung * .5 : -thu * .5 + ket * .7, 0); J.head.rotation.set(-.1 * tan, lien ? -k * bung * .42 : thu * .45 - ket * .62, 0);
  for (const [A, B, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { const P = lien && e === k ? bung : 0, g = Math.max(0, tan - thu - ket), K = e > 0 ? ket : 0, H = e < 0 ? ket : 0; J[A].rotation.set(-1.05 * g * (1 - P) - P * 1.62 + thu * .85 - K * 1.72 + H * .4, 0, e * (.16 - P * .12 + thu * .12 - K * .1)); J[B].rotation.set(-.75 * g * (1 - P) - P * .02 - thu * 1.8 - H * 1.7 - (1 - tan) * .5, 0, -e * .1 * (1 - P - K)); }
  J.ll.rotation.set(-.34 * tan - ket * .3, 0, -.16 * tan); J.rl.rotation.set(.36 * tan + ket * .25, 0, .16 * tan); tiaTay(J, t, 1.6 * tan, Math.min(1.5, tan + thu * .8 + ket * .5)); return true;
}
