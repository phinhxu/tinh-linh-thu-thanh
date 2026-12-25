// Model Mộng Linh (id 15): tiểu tinh linh giấc ngủ lấy cảm hứng từ thần thoại Hy Lạp, thiết kế riêng, nhỏ bằng Tí Hon. Tóc màu rượu nho búi cao, lọn xoắn lò xo hai bên, vòng hoa anh túc,
// váy chiton viền hoa văn chữ triện, dép sandal, ôm bình gốm đựng bụi mơ. Khối cứng ở đây; tóc, váy, khăn, bình là mặt cong tô trong js/vfx-ru-ngu.js.
// Khớp: "lb" "rb" cẳng tay, "lk" "rk" cẳng chân, "toc" mái tóc, "lx" lọn xoắn, "khan" khăn bay, "binh" bình gốm.
import * as THREE from 'three';
import { miMat } from './vfx-ru-ngu.js';
import { NHIP15 } from './ult.js';
import { Mat } from './mong-du.js';
export const PIVOT15 = { body: [0, 0, 0], head: [0, 1.76, 0], la: [-.29, 1.55, 0], ra: [.29, 1.55, 0], lb: [0, -.25, 0, 'la'], rb: [0, -.25, 0, 'ra'], ll: [-.13, .92, 0], rl: [.13, .92, 0], lk: [0, -.3, 0, 'll'], rk: [0, -.3, 0, 'rl'], toc: [0, 0, 0, 'head'], lx: [0, .5, 0, 'head'], khan: [.12, 1.52, -.2], binh: [-.44, 1.02, .36] };
const DA = '#f6cda6', DA2 = '#e6ad84', TOC = '#8a3f68', VANG = '#f2b93c', PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;
const thon = (w, d = .6) => t => w * (t < .14 ? .2 + t * 5.7 : t > d ? Math.max(.03, 1 - ((t - d) / (1 - d)) ** 1.8) : 1);
/* ---- tóc: rẽ ngôi giữa, vuốt sang hai bên rồi túm lên búi cao ---- */
const TOCG = (() => { const M = new Mat(); let q = 0; const lon = (p, w, det = .42, ra = V(0, .15, -1), d = .6) => M.dai(p, thon(w, d), { n: 20, m: 8, det, pha: q++ * 1.31, ra });
  for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * PI * 1.3 + PI, x = Math.sin(a), z = Math.cos(a); lon([[x * .5, .0, z * .47 - .02], [x * .57, .34, z * .54 - .02], [x * .52, .72, z * .5 - .03], [x * .32, 1.02, z * .32 - .06], [x * .1, 1.14, z * .1 - .1]], .16, .5, V(x, .1, z), .8); }
  for (const e of [-1, 1]) { const R = V(e * .3, .5, 1); lon([[e * .02, 1.1, .1], [e * .12, 1.03, .4], [e * .34, .9, .52], [e * .54, .66, .46], [e * .61, .36, .32], [e * .6, .08, .18]], .17, .42, R); lon([[e * .02, 1.1, .02], [e * .22, 1.04, .26], [e * .46, .84, .26], [e * .58, .5, .16], [e * .58, .14, .02]], .19, .45, V(e, .3, .4)); }
  // hai lọn tơ nghịch ngợm trước trán
  lon([[.02, 1.06, .34], [.05, .94, .54], [.14, .82, .58], [.2, .74, .57], [.15, .69, .57]], .06, .5, V(0, .4, 1)); lon([[-.03, 1.06, .34], [-.08, .92, .54], [-.05, .8, .58], [-.12, .75, .57]], .05, .5, V(0, .4, 1));
  // búi tóc cuộn ốc trên đỉnh
  M.dai(Array.from({ length: 49 }, (_, i) => { const t = i / 48, a = t * TAU * 2.1, r = .22 * (1 - t * .8); return [Math.sin(a) * r, 1.2 + t * .3, Math.cos(a) * r - .1]; }), t => .15 * (1 - t * .55), { n: 100, m: 12, det: 1, pha: 40, ra: V(0, 1, 0) }); return M.geo(); })();
// lọn xoắn lò xo: hai bên má và sau gáy
const LX = (() => { const M = new Mat(); [[-.6, .16, .62], [.6, .16, .62], [-.6, -.1, .52], [.6, -.1, .52], [-.36, -.42, .62], [.36, -.42, .62], [0, -.5, .7]].forEach(([x, z, L], k) => { const e = x < 0 ? -1 : 1; M.dai(Array.from({ length: 29 }, (_, i) => { const t = i / 28, a = t * TAU * 3 * e + k, r = .085 * (1 - t * .35) * Math.min(1, t * 6); return [x * (1 + t * .16) + Math.sin(a) * r, -.2 - t * L, z + Math.cos(a) * r]; }), t => .078 * (1 - t * .5) * Math.min(1, .3 + t * 6), { n: 72, m: 6, det: .8, pha: k * 1.7, ra: V(0, 1, .2) }); }); return M.geo(); })();
/* ---- váy chiton: áo phồng trên đai, chân váy ngắn xếp ly. k = (dọc, ngang, 0 áo hoặc 1 chân váy) ---- */
const tron = (M, L, n, m, ly, pha) => { const C = new THREE.CatmullRomCurve3(L.map(([y, r]) => V(r, y, 0))), o = M.n; for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPoint(t); for (let j = 0; j <= m; j++) { const a = j / m * TAU, r = p.x * (1 + ly * t * Math.cos(a * 14)); M.P.push(Math.sin(a) * r, p.y, Math.cos(a) * r * .84); M.K.push(t, j / m, pha); } } M.luoi(o, n, m); };
const VAY = (() => { const M = new Mat(); tron(M, [[1.68, .15], [1.63, .24], [1.52, .275], [1.36, .265], [1.24, .275], [1.17, .24], [1.15, .19]], 16, 48, .025, 0); tron(M, [[1.19, .19], [1.08, .27], [.94, .36], [.8, .45], [.7, .5]], 14, 112, .085, 1); return M.geo(); })();
// khăn vắt vai bay ra sau
const KHAN = (() => { const M = new Mat(), w = t => .17 * (.45 + .55 * Math.sin(Math.min(1, t * 1.5) * PI / 2)) * (t > .86 ? 1 - ((t - .86) / .14) ** 2 * .5 : 1); M.dai([[.06, .06, .22], [.1, .12, .06], [.08, .02, -.12], [.14, -.18, -.4], [.3, -.26, -.72], [.36, -.5, -1.0], [.56, -.52, -1.3]], w, { n: 34, m: 6, det: .07, ra: V(.25, .8, .2) }); M.dai([[.04, .04, .1], [.02, .0, -.1], [-.08, -.2, -.36], [-.06, -.42, -.6], [-.2, -.52, -.86], [-.16, -.76, -1.04]], w, { n: 30, m: 6, det: .07, pha: 2, ra: V(.25, .8, .2) }); return M.geo(); })();
// bình gốm hai quai
const BINH = (() => { const M = new Mat(); tron(M, [[-.36, .11], [-.33, .13], [-.27, .1], [-.16, .22], [.02, .27], [.16, .22], [.24, .12], [.34, .105], [.38, .16], [.4, .15]], 40, 28, 0, 0); return M.geo(); })();
export const NGU = { toc: TOCG, lx: LX, vay: VAY, khan: KHAN, binh: BINH };
export function ruNgu(f) {
  f.joint = PIVOT15; f.scale = .69; const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r), O = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'ball2', c, [x, y, z], [w, h, d], r);
  /* ---- tay ngắn đeo vòng vàng, ghim vai, đai lưng ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { B(a, DA, 0, -.12, 0, .14, .28, .14); B(a, VANG, 0, -.15, 0, .16, .045, .16); B(b, DA, 0, -.1, 0, .125, .22, .125); B(b, VANG, 0, -.175, 0, .145, .035, .145); B(b, DA, 0, -.255, .01, .13, .13, .1); B(b, DA2, -e * .072, -.235, .03, .035, .09, .04, [0, 0, -e * .5]); O('body', VANG, e * .2, 1.63, .12, .11, .11, .07); }
  f.p('body', 'cyl', VANG, [0, 1.17, 0], [.42, .06, .36]); O('body', '#ffd96a', 0, 1.17, .185, .1, .1, .06); B('body', DA2, 0, 1.72, 0, .16, .16, .16);
  /* ---- chân đi sandal, dây quấn lên bắp chân ---- */
  for (const [a, b] of [['ll', 'lk'], ['rl', 'rk']]) { B(a, '#fbe9d0', 0, .02, 0, .2, .16, .2); B(a, DA, 0, -.16, 0, .16, .32, .16); B(b, DA, 0, -.13, 0, .14, .28, .14); B(b, DA, 0, -.27, .05, .14, .08, .23); B(b, '#a8623a', 0, -.325, .05, .17, .04, .27); B(b, '#c47a48', 0, -.262, .09, .155, .035, .05); for (const y of [-.06, -.14, -.21]) B(b, '#c47a48', 0, y, 0, .152, .028, .152, [0, 0, y === -.14 ? .22 : -.22]); }
  /* ---- mặt: một mắt mở to màu mật ong, một mắt nháy, cười toe có răng khểnh ---- */
  B('head', DA, 0, .48, 0, 1.0, .86, .92); for (const e of [-1, 1]) { B('head', DA, e * .53, .4, 0, .09, .2, .16); O('head', VANG, e * .56, .25, .02, .09, .09, .09); O('head', '#f58f74', e * .35, .27, .452, .17, .09, .04); for (const [x, y] of [[-.05, .02], [.03, .03], [0, -.02]]) B('head', '#d9966c', e * .35 + x, .32 + y, .463, .02, .02, .01); }
  { const x = -.22, z = .465; B('head', '#ffffff', x, .44, z, .26, .29, .02); B('head', '#a55a1e', x + .01, .43, z + .01, .2, .26, .02); B('head', '#e89a34', x + .01, .38, z + .017, .175, .15, .02); B('head', '#ffd36e', x + .01, .335, z + .022, .12, .05, .02); B('head', '#4a2412', x + .01, .44, z + .024, .085, .15, .02); B('head', '#ffffff', x + .055, .505, z + .032, .07, .07, .02); B('head', '#ffffff', x - .045, .36, z + .032, .035, .035, .02); B('head', '#4e2238', x, .592, z + .016, .28, .034, .022); B('head', '#4e2238', x - .155, .575, z + .012, .06, .03, .02, [0, 0, -.6]); B('head', TOC, x, .72, z, .18, .034, .015, [0, 0, .16]); }
  for (const k of [-1, 1]) B('head', '#4e2238', .23 + k * .062, .44, .478, .15, .04, .02, [0, 0, -k * .42]); B('head', '#4e2238', .375, .4, .476, .06, .03, .02, [0, 0, .5]); B('head', TOC, .23, .63, .465, .18, .034, .015, [0, 0, -.1]);
  B('head', DA2, 0, .33, .468, .05, .035, .02); B('head', '#9c3440', .01, .19, .466, .2, .085, .02); B('head', '#f08a86', .01, .165, .471, .12, .035, .02); B('head', '#ffffff', .01, .225, .473, .18, .022, .02); B('head', '#ffffff', .07, .2, .474, .03, .035, .02); for (const e of [-1, 1]) B('head', '#9c3440', .01 + e * .115, .225, .466, .05, .035, .02, [0, 0, e * .7]);
  B('toc', TOC, 0, .48, -.42, 1.06, .82, .18); for (const e of [-1, 1]) { B('toc', TOC, e * .455, .84, .37, .12, .24, .2); B('toc', TOC, e * .495, .56, -.16, .07, .72, .56); } O('toc', TOC, 0, .92, -.08, 1.04, .5, .94);
  /* ---- vòng hoa anh túc xen lá ---- */
  const hoa = (x, y, z, s, g) => { const d = V(x, .35, z).normalize(), u = V(0, 1, 0).cross(d).normalize(), v = V(0, 0, 0).crossVectors(d, u), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, d)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + g, p = u.clone().multiplyScalar(Math.cos(a) * .085 * s).addScaledVector(v, Math.sin(a) * .085 * s); f.p('toc', 'ball2', i % 2 ? '#f0563c' : '#ff7355', [x + p.x, y + p.y, z + p.z], [.19 * s, .19 * s, .09 * s], q.toArray()); } const t = d.clone().multiplyScalar(.05 * s); f.p('toc', 'ball2', '#ffd257', [x + t.x, y + t.y, z + t.z], [.09 * s, .09 * s, .07 * s]); };
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .35, x = Math.sin(a), z = Math.cos(a); hoa(x * .61, 1.0, z * .6 - .02, i % 3 === 0 ? 1.25 : 1, i); const b = a + .35; f.p('toc', 'pyr', i % 2 ? '#7fae4a' : '#a5c75a', [Math.sin(b) * .63, .98, Math.cos(b) * .62 - .02], [.1, .22, .05], [.2, b, i % 2 ? 1.1 : -1.1]); }
  /* ---- quai bình ---- */
  for (const e of [-1, 1]) f.p('binh', 'arc', '#a8482a', [e * .15, .2, 0], [.26, .3, .5], [0, 0, -e * PI / 2]);
}
/* ---- dáng: nhún nhảy trên không, một tay ôm bình, một tay vẫy, chân đạp đùa; đánh thường thì lim dim, nghiêng đầu, đưa tay phải ra trước ---- */
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function dang15(J, t) {
  const n = Math.sin(t * 2.6), h = Math.sin(t * 2.6 - .7), m = Math.sin(t * 1.3), v = Math.sin(t * 5.2), q = J.at ?? 9, a = q < 1.2 ? em(q / .15) * (1 - em((q - .5) / .55)) : 0, day = q < 1.2 ? em((q - .18) / .07) * (1 - em((q - .28) / .3)) : 0; J.nham = a * .55; J.body.position.set(0, .62 + Math.abs(n) * .14, a * .05 + day * .1); J.body.rotation.set(.04 + a * .1, m * .12 * (1 - a) - a * .2, m * .1); J.head.rotation.set(-.04 + h * .04 + a * .04, m * .08 + a * .15, -.12 + n * .05 - a * .14); J.toc.rotation.set(0, 0, 0); J.lx.rotation.set(-h * .07 - day * .2, 0, -m * .07); J.khan.rotation.set(h * .08, m * .12, h * .05);
  J.binh.position.set(-.44, 1.02, .36); J.binh.rotation.set(.1, .3, .24 + n * .05); J.la.rotation.set(-.55, 0, -.5); J.lb.rotation.set(-.95, 0, .55); J.ra.rotation.set(-.3 - a * 1.2 - day * .12, 0, (1.78 + v * .1) * (1 - a)); J.rb.rotation.set(-.2 * (1 - a), 0, (.45 + v * .32) * (1 - a));
  J.ll.rotation.set(-.35 + h * .22, 0, -.1); J.lk.rotation.set(.55 - h * .3, 0, 0); J.rl.rotation.set(-.1 - h * .22, 0, .12); J.rk.rotation.set(1.0 + h * .3, 0, 0);
}
// Vĩnh Dạ Miên Ca: nhắm mắt, chụm tay trước ngực, nhẹ nhàng mở rộng hai tay phóng sóng rồi về dáng cũ. Bình gốm tự lơ lửng bên hông
export function ult15(J, t) {
  const N = NHIP15; if (t > N.het) return false; const w = em(t / .25) * (1 - em((t - 1.2) / (N.het - 1.2))), mo = em((t - N.song + .12) / .22); J.nham = w; J.body.rotation.x *= 1 - w; J.body.rotation.y *= 1 - w; J.body.position.y += .18 * mo * w; J.head.rotation.x += (.2 * (1 - mo) - .16 * mo) * w; J.head.rotation.z *= 1 - w; J.lx.rotation.x -= mo * .2 * w; J.binh.position.x -= .3 * w; J.binh.position.y -= .1 * w;
  for (const [A, B, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { const L = (k, x, y, z) => { const r = J[k].rotation; r.set(r.x + (x - r.x) * w, r.y + (y - r.y) * w, r.z + (z - r.z) * w); }; L(A, -.85 * (1 - mo) - .35 * mo, 0, e * (.15 + mo * 1.25)); L(B, -.8 * (1 - mo) - .1 * mo, 0, -e * .7 * (1 - mo) + e * .2 * mo); } miMat(J); return true;
}
