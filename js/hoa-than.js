// Model Hỏa Thần (id 37, bậc SSR): thần lửa khoanh tay lơ lửng. Tóc vàng nhạt rẽ giữa có chỏm vểnh, băng trán đỏ mặt trời vàng, tai nhọn dài, thân trần, từ eo trở xuống là lửa, đôi cánh lớn vàng cam.
// Thiết kế riêng theo bảng màu của chủ game. Vành lửa sau đầu và khối lửa dưới chân nằm ở js/vfx-hoa-than.js.
// Khớp riêng: "cl" "cr" cánh, "chom" chỏm tóc vểnh.
import * as THREE from 'three';
import { nhip37 } from './ult.js';
import { NanUnit, V, PI, TAU, em, mix, dau, matThan, pha } from './nan-unit.js';
export const PIVOT37 = { body: [0, 0, 0], head: [0, 2.6, 0], la: [-.31, 2.27, 0], ra: [.31, 2.27, 0], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], ll: [0, 1, 0], rl: [0, 1, 0], cl: [-.14, 2.12, -.17], cr: [.14, 2.12, -.17], vay: [0, 1.62, 0], chom: [0, .86, .12, 'head'] };
const DA = '#f7e6e1', DA2 = '#ecd3ce', VANG = '#ffc61c', VANG2 = '#f2a50c', VANG3 = '#ffe06a', TOC = ['#c79f55', '#efd8a2', '#fff2cf'], DO = '#d8321c', DO2 = '#a81d12';
const G = PI / 180;
export const NGON37 = { cl: [], cr: [] };      // đầu các lông dài: [gốc, hướng], để js/vfx-hoa-than.js gắn ngọn lửa
export function hoaThan(f) {
  f.joint = PIVOT37; const n = new NanUnit(), S = dau([.41, .39, .02, .8]);
  /* ---- thân trần, vai rộng, eo thon; từ eo trở xuống là lửa (js/vfx-hoa-than.js) ---- */
  const co = y => { const k = Math.max(0, Math.min(1, (y - 1.5) / .92)); return [.2 + .125 * Math.sin(Math.min(1, k * 1.12) * PI * .55) ** 1.5, .15 + .062 * Math.sin(k * PI * .62)]; }; n.bo('body', 1.42, 2.42, co, DA, .07, { n: 2.6, seg: 40 }); n.bo('body', 2.34, 2.66, () => [.115, .11], DA, .02, { n: 2.6 });
  /* ---- tay trần, bàn tay nhỏ ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { n.tien(a, [[-.46, .088, .09, DA], [-.22, .092, .096, DA], [0, .1, .11, DA], [.08, .078, .09, DA], [.12, .01, .01, DA]], { n: 2.3, seg: 22 }); n.cau(b, DA, [0, 0, 0], .092, 1);
    n.mat(b, 16, 30, (u, v) => { const q = v * TAU, r = mix(.09, .066, u); return [V(-Math.sin(q) * r, -.45 * u, -Math.cos(q) * r), DA]; }, 1); n.bo(b, -.6, -.42, () => [.052, .075], DA, .035, { n: 2.8 }); for (let i = 0; i < 4; i++) n.hop(b, DA, [e * .012, -.655 + (i === 0 || i === 3 ? .018 : 0), -.054 + i * .036], [.036, .16, .032], [0, 0, e * .1], .015, 3); }
  /* ---- mặt, băng trán đỏ hình khiên, mặt trời vàng, tai nhọn dài ---- */
  n.hop('head', DA, [0, .4, 0], [.8, .78, .76], 0, .14, 4.2); matThan(n, { tren: '#ffc3a0', duoi: '#e4552c', vien: '#8f3320', mi: '#4a2018', may: '#a9783a', mui: '#c98f80', moi: '#9c5448' });
  // băng trán: ôm sát khối đầu, mép dưới nhọn chữ V có gờ sẫm, mép trên luồn hẳn vào trong tóc; mặt trời vàng có viền nổi
  const DAI = (q, y, o) => { const s = Math.sin(q), c = Math.cos(q), r = 1 / ((Math.abs(s) / (.4 + o)) ** 4.2 + (Math.abs(c) / (.38 + o)) ** 4.2) ** (1 / 4.2), lui = 1 - .16 * Math.max(0, y - .7); return V(s * r * lui, y, c * r * lui); }, day = q => .565 - .09 * Math.max(0, 1 - Math.abs(Math.sin(q) * .4) / .14) ** 1.15;
  n.mat('head', 10, 84, (u, v) => { const q = mix(-1.5, 1.5, v); return [DAI(q, mix(day(q), .875 - .15 * Math.sin(q) ** 4, u), .022), pha(DO, DO2, .7 * Math.sin(q) ** 2 + .35 * Math.max(0, u - .55))]; });
  n.mat('head', 84, 10, (u, v) => { const q = mix(1.5, -1.5, u), g = v * TAU, p = DAI(q, day(q) + Math.cos(g) * .011, .02 + Math.sin(g) * .014); return [p, pha('#8c150c', '#c42a18', .5 + .5 * Math.sin(g))]; }, 1);
  n.mat('head', 12, 40, (u, v) => { const q = v * TAU, t = u * TAU, R = .076 + .013 * Math.cos(t); return [V(Math.sin(q) * R, .632 + Math.cos(q) * R, .402 + .017 * Math.sin(t)), pha('#c97a08', '#ffe27a', .5 + .5 * Math.sin(t - .4))]; }, 1);
  n.mat('head', 10, 36, (u, v) => { const q = v * TAU, t = u * PI / 2; return [V(-Math.sin(q) * Math.sin(t) * .07, .632 + Math.cos(q) * Math.sin(t) * .07, .4 + Math.cos(t) * .036), pha('#ffb810', '#ffe45e', Math.cos(t) ** .7)]; }, 1);
  for (const e of [-1, 1]) { n.phien('head', [[e * .36, .38, -.03], [e * .6, .44, -.06], [e * .84, .53, -.1], [e * 1.04, .62, -.14]], .2, [DA, '#fff7f4', DA], { ra: V(e * .1, .05, 1), nhon: 1.25, goc: .85, vong: -.22, n: 14, dinh: .15, day: .045 }); n.phien('head', [[e * .42, .395, .012], [e * .62, .45, -.015], [e * .84, .53, -.065]], .09, ['#e9b9ae', '#f6d8d0'], { ra: V(e * .1, .05, 1), nhon: 1.3, goc: .8, vong: -.2, n: 10, dinh: .2, day: 0 }); }
  /* ---- tóc: mảng lớn liền mặt. Chỏm phồng, gáy hai lớp mép nhọn đều, mái rẽ giữa mỗi bên ba lọn to thuôn về một ngọn ---- */
  n.mat('head', 16, 96, (u, v) => { const q = v * TAU, t = u * PI * .53, st = Math.sin(t), sq = Math.sin(q), cq = Math.cos(q), k = Math.abs(Math.cos(q * 5)) ** .6, r = 1 + .03 * (k - .5) * st; return [V(st * sq * .455 * r, .64 + .4 * Math.cos(t) + .27 * Math.max(0, cq) ** 1.1 * u ** 2, -.03 + st * cq * .4 * r), pha(TOC[1], TOC[2], .25 + .55 * k * Math.sin(Math.min(1, u * 1.3) * PI) ** .5)]; }, 1); n.bo('head', .16, .7, y => [.4, .32, 0, -.075], TOC[0], .13, { n: 4 });
  // gáy: ba lớp lọn to bản chồng mái ngói, mặt trơn, ngọn nhọn hơi hất ra
  [[.98, .36, 7, .42, .3, 96], [.74, .14, 8, .455, .28, 106], [.46, -.1, 9, .47, .25, 112]].forEach(([y0, y1, so, r, w, mo], h) => { for (let i = 0; i < so; i++) { const a = 180 + (i / (so - 1) - .5) * 2 * mo, q = a * G, sq = Math.sin(q), c = Math.cos(q), l = .045 * Math.sin(i * 2.3 + h), P = (k, y) => [sq * k, y, c * k * .95 - .03]; n.phien('head', [P(h ? r * .84 : .16, y0), P(r + .01, mix(y0, y1, .36)), P(r + .035, mix(y0, y1, .72) + l * .5), P(r + .075 + .02 * h, y1 + l)], w, [pha(TOC[0], TOC[1], .72), TOC[2]], { ra: V(sq, .12, c), nhon: 1.45, goc: .75, vong: .42, n: 14, dinh: .38, day: .035 }); } });
  // một lọn mái: chân nằm trên đường ngôi từ v0 tới v1, ngọn thu về một điểm T
  const lon = (e, v0, v1, T, o, sau) => { for (const tr of [0, 1]) n.mat('head', 34, 20, (u, a0) => { const a = tr === (e > 0 ? 1 : 0) ? 1 - a0 : a0, nh = Math.max(0, (u - .38) / .62), v = mix(mix(v0, v1, a), (v0 + v1) / 2, nh ** 1.5 * .97), go = Math.sin(a * PI) ** .55, D = [[-.008, .73 + .29 * v, .465 - .29 * v ** 1.3], [mix(.07, .12, v), .8 + .24 * v, .51 - .3 * v], [mix(.17, .29, v), .795 + .185 * v, .515 - .3 * v], [mix(.27, .45, v), .7 + .13 * v, .485 - .29 * v], [mix(T[0], mix(.3, .48, v), .45), mix(T[1], .66, .42), mix(T[2], .47 - .27 * v, .5)], T].map(([x, y, z]) => V(e * x, y, z)), p = new THREE.CatmullRomCurve3(D).getPoint(u), ra = V(e * mix(.15, .85, v) * Math.min(1, u * 1.6 + .2), .6 * (1 - Math.min(1, u * 1.8)), 1 - .45 * v).normalize(), day = (tr ? -.008 : .012 + .045 * go * (1 - nh * .35)) * Math.min(1, u * 6 + .3) * (1 - nh ** 4 * .9) + o;
    return [p.addScaledVector(ra, day), tr ? TOC[0] : pha(pha(TOC[0], TOC[1], .45 + .55 * go), TOC[2], go * (.3 + .55 * Math.exp(-(((u - .24) / .14) ** 2)) + .3 * u))]; }); };
  for (const e of [-1, 1]) { lon(e, .62, 1, [.56, -.06, .16], 0); lon(e, .3, .7, [.475, .06, .36], .006); lon(e, 0, .36, [.335, .33, .47], .014); }
  for (const [x, y, z, w] of [[-.3, .3, .1, .034], [-.46, .1, .12, .032], [.4, .14, .1, .032]]) n.soi('chom', [[0, -.06, -.02], [x * .12, y * .7 + .08, z * .3], [x * .5, y + .1, z * .7], [x, y - .02, z]], w, TOC, { sac: .15, S: 18, tu: .1, dep: .7, goc: .9, tam: [0, -.3, 0] });
  /* ---- đôi cánh: xương cánh cong vươn lên, ba lớp lông: phủ ngắn vàng sáng, giữa vàng, lông dài cam ---- */
  for (const [j, e] of [['cl', -1], ['cr', 1]]) {
    const X = new THREE.CatmullRomCurve3([[0, -.05, 0], [.22, -.08, -.05], [.45, .06, -.1], [.62, .36, -.15], [.7, .76, -.18], [.78, .98, -.19], [.86, .98, -.2]].map(([x, y, z]) => V(e * x, y, z)));
    n.mat(j, 40, 18, (u, v) => { const p = X.getPoint(u), t = X.getTangent(u), q = v * TAU * e, x = V(0, 0, 0).crossVectors(t, V(0, 0, 1)).normalize(), r = mix(.075, .085, u) * (u < .04 || u > .97 ? .25 : 1); return [p.addScaledVector(x, Math.sin(q) * r).addScaledVector(V(0, 0, 1), Math.cos(q) * r * .8), pha(VANG, VANG3, .4 + .5 * Math.cos(v * TAU))]; }, 1);
    NGON37[j].length = 0; const long = (so, z, g0, g1, mu, dai, w, M, lua) => { for (let i = 0; i < so; i++) { const s = i / (so - 1), p = X.getPoint(mix(.06, 1, s ** .85)), g = mix(g0, g1, s ** mu) * G, L = dai(s), ox = e * Math.sin(g), oy = -Math.cos(g), cong = .1 * L * (.4 + s); if (lua && i > 1) NGON37[j].push([[p.x + ox * L * .8, p.y + oy * L * .84, p.z + z], [ox * .5, oy, 0], w(s)]); n.phien(j, [[p.x - ox * .06, p.y - oy * .06, p.z + z], [p.x + ox * L * .38 + e * cong * .8, p.y + oy * L * .36, p.z + z + .02], [p.x + ox * L * .72 + e * cong * .9, p.y + oy * L * .7, p.z + z], [p.x + ox * L * .92, p.y + oy * L - .04 * L, p.z + z - .03]], w(s), M, { ra: V(e * -.12, 0, 1), nhon: 1.3, goc: .42, vong: .16, n: 12, dinh: .52, day: .03, be: .08 }); } };
    long(9, -.1, 2, 15, 1.4, s => .7 + 2.05 * Math.sin(Math.min(1, s * 1.12) * PI / 2) ** 1.7 - .25 * Math.max(0, s - .85) / .15, s => .22 + .12 * s, ['#ff9a12', '#e85a00', '#ffb23a'], 1);
    long(9, -.03, 3, 30, 1.5, s => .5 + 1.45 * s ** 1.1, s => .21 + .12 * s, ['#ffc21c', '#ff9d08', '#ffdb62']);
    long(8, .05, 5, 50, 1.5, s => .32 + .82 * s, s => .19 + .1 * s, ['#ffd02c', '#ffbe16', '#ffe680']);
  }
  f.mem = n.xong();
  // uốn đôi cánh cong ra phía trước: càng xa thân càng đưa tới, đầu lông dưới hơi khum vào
  const uon = (x, y) => .86 * Math.abs(x) ** 1.75 + .2 * Math.max(0, -y) ** 1.5 * Math.min(1, Math.abs(x) * 2);
  for (const { j, g } of f.mem) if (j === 'cl' || j === 'cr') { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), d = 1.5 * Math.abs(x) ** .75 * Math.sign(x), c = 1 / Math.hypot(1, d); P.setZ(i, P.getZ(i) + uon(x, y)); const a = N.getX(i), b = N.getZ(i); N.setXYZ(i, (a - b * d) * c, N.getY(i), (b + a * d) * c); } }
  for (const j of ['cl', 'cr']) for (const [p] of NGON37[j]) p[2] += uon(p[0], p[1]);
}
const DUOI = V(0, -1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), tay = (J, e, U, L, w = 1) => { const A = J[e < 0 ? 'la' : 'ra'], B = J[e < 0 ? 'lb' : 'rb']; qa.setFromUnitVectors(DUOI, U.normalize()); qb.setFromUnitVectors(DUOI, L.normalize()); qb.premultiply(qa.clone().invert()); if (w >= 1) { A.quaternion.copy(qa); B.quaternion.copy(qb); } else { A.quaternion.slerp(qa, w); B.quaternion.slerp(qb, w); } };
// cánh: mo từ 0 (thường) tới 1 (dang rộng hết cỡ), vo: nhịp vỗ
const canh = (J, mo, vo) => { J.cl.rotation.set(-.12 * mo, mix(-.06, -.34, mo) + vo * .16, mix(-.13, -.52, mo) + vo * mix(.09, .16, mo)); J.cr.rotation.set(-.12 * mo, mix(.06, .34, mo) - vo * .16, mix(.13, .52, mo) - vo * mix(.09, .16, mo)); const s = mix(1.24, 1.55, mo); J.cl.scale.setScalar(s); J.cr.scale.setScalar(s); };
/* ---- dáng: khoanh tay lơ lửng, cánh vỗ chậm. Đánh thường: đưa một tay về phía mục tiêu tụ lửa, thu nhẹ rồi vung ra phóng mũi lao ---- */
export function dang37(J, t) {
  const n = Math.sin(t * 1.5), h = Math.sin(t * 1.5 - .9), m = Math.sin(t * .8), q = J.at ?? 9, w = q < 1.2 ? em(q / .13) * (1 - em((q - .72) / .4)) : 0, thu = q < 1.2 ? em((q - .2) / .14) * (1 - em((q - .38) / .06)) : 0, vung = q < 1.2 ? em((q - .38) / .07) * (1 - em((q - .6) / .3)) : 0; J.nong37 = w * .35 + vung * .3;
  J.body.position.set(0, .5 + n * .07, vung * .16); J.body.rotation.set(vung * .12 - thu * .05, w * (-.22 * thu + .28 * vung), m * .012); J.head.rotation.set(-.09 + n * .02, m * .08 * (1 - w), .035 + m * .015); J.chom.rotation.set(h * .06 + vung * .2, 0, m * .05); canh(J, .16 * w + .22 * vung, h);
  tay(J, -1, V(-.2, -.95, .2), V(.88, .22 + n * .01, .34)); tay(J, 1, V(.2, -.93, .3), V(-.86, .3 + n * .01, .4)); if (w > 0) tay(J, 1, V(.34 + .25 * thu, -.28 + .1 * vung, .8 - .75 * thu + .2 * vung), V(-.08, .12 - .05 * vung, 1), w);
}
// tuyệt chiêu. Cấp 1 tới 4: bay lên, dang cánh, hai tay mở gọi lông vũ rồi vung về phía trước, giữ tay cho tới hết mưa lửa, khép cánh hạ xuống.
// Cấp 5: bay cao hơn, cánh mở hết cỡ, hai tay nâng lên gọi phượng hoàng, đưa ra trước điều khiển, đẩy xuống lúc chim lao
export function ult37(J, t, lv) {
  const N = nhip37({ level: lv }); if (t >= N.het) { J.nong37 = 0; return false; } const c5 = N.kieu === 2, len = em(t / (c5 ? .7 : .5)), ve = 1 - em((t - N.khep) / (N.het - N.khep)), w = len * ve, n = Math.sin(t * 5.5), goi = c5 ? N.hinh : N.gom, truoc = em((t - goi) / .28), day = c5 ? em((t - N.lao - .12) / .18) : em((t - N.phong + .1) / .15), rung = Math.sin(t * 21) * .012 * day * ve;
  J.nong37 = w * (.5 + .5 * day); J.body.position.set(0, mix(J.body.position.y, (c5 ? 2.5 : 1.75) + n * .07, w), 0); J.body.rotation.set(w * mix(-.12, .16, truoc) + rung, 0, 0); J.head.rotation.set(mix(-.16, .1, truoc) * w, 0, .035 * (1 - w)); J.chom.rotation.x = -.15 * w; canh(J, w * (c5 ? 1.12 : .85) + .12 * day * ve, n * .75);
  for (const e of [-1, 1]) { tay(J, e, V(e * .95, mix(.0, .3, c5 ? 1 : .4), .2), V(e * .55, .8, .3), w); tay(J, e, V(e * mix(.42, .3, day), mix(-.05, -.18, day), .95), V(e * -.1, mix(.2, -.28, day), 1), truoc * w); } return true;
}
