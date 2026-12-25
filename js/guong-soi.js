// Model Lưu Ly (id 18): thiếu nữ Nhật tóc Hime trắng, kimono furisode xanh ngọc dáng ống thẳng, obi bản to thắt nơ bunko, luôn nâng chiếc gương oval trước ngực bằng hai tay. Cùng cỡ đầu và chiều cao thân với Cung Thủ.
// Khối cứng (mặt, tóc, thân áo, obi, gương, guốc) dựng ở đây. Vạt kimono, tay áo rộng, mặt gương và hiệu ứng vẽ trong js/vfx-guong-soi.js.
// Khớp: "la" "ra" bắp tay, "lb" "rb" cẳng tay, "guong" chiếc gương, "toc" tóc sau lưng, "lt" "lp" hai lọn trước, "ta" "tb" tay áo (tự rủ xuống theo cẳng tay).
import * as THREE from 'three';
import { NHIP18 } from './ult.js';
export const PIVOT18 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.46, 2.0, .02], ra: [.46, 2.0, .02], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], ll: [-.17, .7, .02], rl: [.17, .7, .02], guong: [0, 1.865, .6], toc: [0, .3, -.4, 'head'], lt: [-.405, .62, .27, 'head'], lp: [.405, .62, .27, 'head'], ta: [-.6, 1.6, .2], tb: [.6, 1.6, .2] };
export const NGOC = '#2f9b74', NGOC2 = '#1f7f5d', LUC = '#14614a', MINT = '#a9e6cb', MINT2 = '#cdf2e1', XO = '#b9cfb2', NGA = '#fbf8ee', NGA2 = '#ece7d6', VANG = '#ecd793', VANG2 = '#cdb163';
const DA = '#ffece2', TOC = '#f6f8f7', TOC2 = '#e6ecea', TOC3 = '#c6d3ce', MI = '#4a6459', PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;
const hinh = (p, lo) => { const s = new THREE.Shape(); p.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); if (lo) { const h = new THREE.Path(); lo.forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](x, y)); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
const bau = (r, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return [Math.cos(a) * r, Math.sin(a) * r]; });
const SE = (a, n) => [Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** n, Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** n];
// chụp tóc: vòm bo tròn từ khối đầu vuông
const vom = () => { const P = [], R = [[.64, 1], [.72, 1.01], [.82, 1], [.92, .93], [.99, .76], [1.03, .45], [1.04, 0]], n = 28, at = (i, j) => { const [y, s] = R[i], [x, z] = SE(j / n * 2 * PI, .5); return [x * .475 * s, y, z * .445 * s - .03]; }; for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < n; j++) P.push(...at(i, j), ...at(i, j + 1), ...at(i + 1, j), ...at(i, j + 1), ...at(i + 1, j + 1), ...at(i + 1, j)); return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); };
// nơ obi: một bên quai nơ phồng
const quai = () => { const P = [], n = 12, m = 10, at = (i, j) => { const t = i / n, a = j / m * 2 * PI, w = .16 + .2 * Math.sin(Math.min(1, t * 1.15) * PI * .62), d = .035 + .1 * Math.sin(t * PI); return [t, Math.cos(a) * w * (1 - .1 * t) - .08 * t * t, Math.sin(a) * d]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) P.push(...at(i, j), ...at(i + 1, j), ...at(i, j + 1), ...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j + 1)); for (let j = 0; j < m; j++) P.push(1, -.08, 0, ...at(n, j + 1), ...at(n, j)); return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); };
const quaiT = () => { const g = quai(), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, -p.getX(i)); for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...a); } return g; };
export const GUONG_G = {
  anhDao: hinh(Array.from({ length: 50 }, (_, i) => { const a = i / 50 * 2 * PI, k = (i % 10) / 10, r = .42 + .58 * Math.sin(k * PI) ** .6 - (k > .44 && k < .56 ? .1 : 0); return [Math.sin(a) * r, Math.cos(a) * r]; })), la: hinh(Array.from({ length: 20 }, (_, i) => { const t = i / 20, a = t * 2 * PI; return [Math.sin(a) * .34 * (1 - .25 * Math.cos(a)), Math.cos(a)]; })),
  khung: hinh(bau(1), bau(.84).reverse()), khung2: hinh(bau(.9), bau(.84).reverse()), mocong: hinh(bau(.97)), vomtoc: vom(), quaiP: quai(), quaiT: quaiT(), duoi: hinh([[-.3, 0], [.3, 0], [.5, -1], [-.5, -1]]),
};

for (const k in GUONG_G) GUONG_G[k].computeVertexNormals();

export function guongSoi(f) {
  f.joint = PIVOT18; const Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w], B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r), P = (j, s, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, s, c, [x, y, z], [w, h, d], r);
  const que = (j, c, p, q, w, d = w) => { const e = V(...q).sub(V(...p)), l = e.length(); f.p(j, 'box', c, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [w, l, d], arr(Q().setFromUnitVectors(Y, e.normalize()))); };
  const bong = (j, x, y, z, s, c = NGA, r = [0, 0, 0]) => { P(j, 'anhDao', c, x, y, z, s, s, .03, r); P(j, 'octa', VANG, x, y, z + (r[1] > 2 ? -.02 : .02), s * .5, s * .5, .04, r); };

  /* ---- thân áo: cổ chữ Y ôm sát, lớp cổ trong trắng (haneri), cổ áo cùng màu vải. Vạt trái đè vạt phải ---- */
  B('body', DA, 0, 2.2, .01, .24, .28, .24); B('body', DA, 0, 2.08, .08, .26, .12, .28); B('body', NGOC, 0, 1.8, -.01, .82, .58, .46); B('body', NGOC, 0, 2.06, -.03, .7, .09, .4);
  for (const [e, z] of [[1, .014], [-1, 0]]) for (const [c, o, w, dz] of [['#ffffff', 0, .085, 0], [NGOC2, .075, .1, .016]]) que('body', c, [e * (.14 + o), 2.2, .02], [e * (.15 + o), 2.1, .235 + dz + z], w, .045), que('body', c, [e * (.15 + o), 2.115, .235 + dz + z], [e * (-.13 + o * .85), 1.55, .245 + dz + z], w, .045);
  for (const e of [-1, 1]) que('body', '#ffffff', [e * .14, 2.2, .03], [e * .11, 2.2, -.22], .06, .07); B('body', NGOC2, 0, 2.15, -.235, .36, .13, .06);
  /* ---- obi bản to cứng: nền trắng ngà, họa tiết trám xanh, dây obijime và khăn obiage; nếp gấp ohashori dưới obi ---- */
  B('body', NGOC, 0, 1.175, .004, .85, .1, .57); B('body', NGOC2, .1, 1.128, .285, .5, .012, .012, [0, 0, -.06]); B('body', NGA, 0, 1.38, 0, .86, .34, .56); B('body', MINT, 0, 1.558, .006, .8, .04, .54); B('body', NGOC2, 0, 1.38, 0, .868, .045, .568); P('body', 'octa', NGA, 0, 1.38, .29, .1, .1, .05); P('body', 'octa', NGOC, 0, 1.38, .302, .055, .055, .05);
  for (const y of [1.28, 1.48]) for (let i = 0; i < 9; i++) for (const m of [1, -1]) { P('body', 'octa', i % 2 ? '#7cc4a4' : NGOC, (i - 4) * .098, y, m * .281, .085, .1, .012); P('body', 'octa', NGA, (i - 4) * .098, y, m * .284, .035, .042, .012); }
  for (const y of [1.28, 1.48]) for (let i = 0; i < 5; i++) for (const m of [1, -1]) P('body', 'octa', i % 2 ? '#7cc4a4' : NGOC, m * .431, y, (i - 2) * .1, .012, .1, .085);
  // nơ bunko: hai cánh vải phẳng cứng hơi chúi xuống, nút thắt vuông ở giữa, không có đuôi dài
  for (const e of [-1, 1]) { B('body', NGA, e * .4, 1.41, -.4, .62, .4, .07, [.06, e * .1, -e * .16]); B('body', '#7cc4a4', e * .43, 1.405, -.442, .62, .05, .012, [.06, e * .1, -e * .16]); B('body', NGA2, e * .36, 1.3, -.35, .5, .34, .06, [.06, e * .1, -e * .26]); for (let i = 0; i < 3; i++) for (const y of [.12, -.12]) P('body', 'octa', NGOC, e * (.3 + i * .16), 1.43 + y - i * .026, -.446, .08, .095, .02, [0, 0, -e * .16]); } B('body', NGOC2, 0, 1.4, -.43, .2, .3, .13); B('body', NGA, 0, 1.4, -.498, .205, .04, .012);

  /* ---- tay: bắp tay trong áo, cẳng tay thon, bàn tay ôm mép gương ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) {
    B(a, NGOC, 0, -.02, 0, .36, .24, .42); B(a, NGOC, 0, -.24, 0, .35, .4, .4); bong(a, e * .185, -.1, .02, .1, NGA, [0, e * PI / 2, 0]); bong(a, e * .182, -.32, -.09, .065, MINT2, [0, e * PI / 2, 0]);
    B(b, NGOC, 0, -.1, 0, .29, .3, .3); B(b, NGA, 0, -.2, 0, .23, .24, .24); B(b, DA, 0, -.34, 0, .16, .2, .17); B(b, DA, 0, -.48, .0, .15, .16, .17); for (let i = 0; i < 4; i++) B(b, DA, -e * .04, -.585, -.062 + i * .042, .13, .12, .037, [0, 0, -e * .5]); B(b, DA, e * .02, -.53, .1, .07, .15, .05, [.3, 0, -e * .2]);
  }
  /* ---- tất tabi trắng, guốc geta gỗ sáng hai răng, quai xanh ---- */
  for (const l of ['ll', 'rl']) { B(l, NGA, 0, -.42, 0, .17, .3, .19); B(l, NGA, 0, -.51, .06, .2, .1, .34); B(l, '#d9b98a', 0, -.585, .05, .27, .05, .5); B(l, '#bd976a', 0, -.655, .18, .25, .09, .07); B(l, '#bd976a', 0, -.655, -.08, .25, .09, .07); for (const e of [-1, 1]) que(l, LUC, [0, -.44, .2], [e * .1, -.52, .02], .04, .04); B(l, VANG, 0, -.455, .2, .035, .05, .035); }

  /* ---- gương: khung vàng nhạt, sóng nước hai bên, hoa anh đào dưới, ngọc xanh trên đỉnh ---- */
  const W = .3, H = .355; P('guong', 'mocong', VANG2, 0, 0, -.045, W, H, .05); P('guong', 'mocong', LUC, 0, 0, -.075, W * .84, H * .84, .03); P('guong', 'khung', VANG, 0, 0, 0, W, H, .075); P('guong', 'khung2', '#fff4cd', 0, 0, .025, W, H, .05);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, c = Math.sin(a), d = Math.cos(a); if (Math.abs(d) > .93) continue; P('guong', 'ball2', i % 2 ? '#fff7dc' : VANG2, c * W * .95, d * H * .95, .036, .034, .034, .03); }
  for (const a of [.62, 1.2, 1.94, 2.52]) for (const e of [-1, 1]) bong('guong', e * Math.sin(a) * W * .965, Math.cos(a) * H * .965, .03, .04, NGA);   // hoa anh đào nhỏ chạm quanh khung
  P('guong', 'octa', VANG, 0, H + .035, .01, .2, .2, .1); f.g('guong', 'octa', '#3fd09a', [0, H + .035, .035], [.125, .14, .1]); f.g('guong', 'octa', '#d6ffee', [-.014, H + .055, .07], [.04, .05, .05]); for (const e of [-1, 1]) P('guong', 'la', VANG, e * .115, H + .0, .01, .045, .1, .05, [0, 0, -e * 1.15]);
  bong('guong', 0, -H - .005, .035, .085, NGA); for (const e of [-1, 1]) P('guong', 'la', '#7fd3ae', e * .11, -H + .012, .02, .045, .085, .04, [0, 0, e * 1.9]);
  bong('guong', 0, .08, -.095, .13, VANG, [0, PI, 0]);

  /* ---- mặt: mắt xanh ngọc hiền, môi nhạt ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78); for (const e of [-1, 1]) { B('head', '#ffffff', e * .2, .37, .395, .215, .21, .02); B('head', '#1f8f6b', e * .19, .365, .405, .165, .19, .02); B('head', '#7fe3bb', e * .19, .312, .412, .125, .07, .02); B('head', '#0f4736', e * .19, .378, .418, .075, .12, .02); B('head', '#ffffff', e * .19 + .042, .43, .425, .052, .052, .02); B('head', '#d8fff0', e * .19 - .04, .31, .425, .03, .03, .02); B('head', MI, e * .2, .479, .41, .215, .024, .02); B('head', MI, e * .316, .462, .404, .024, .04, .02, [0, 0, -e * .35]); B('head', '#c3cfca', e * .2, .545, .396, .15, .018, .015, [0, 0, -e * .1]); B('head', '#ffc2bd', e * .31, .215, .393, .14, .065, .02); }
  B('head', '#e9b7a4', 0, .275, .395, .035, .024, .02); B('head', '#d8606c', 0, .162, .396, .08, .028, .02); for (const e of [-1, 1]) B('head', '#d8606c', e * .054, .182, .396, .03, .024, .02);
  /* ---- tóc Hime trắng: mái cắt bằng, hai mảng tóc mai cắt ngang hàm (himekatori), tóc sau dài thẳng tắp. Không phụ kiện ---- */
  P('head', 'vomtoc', TOC, 0, 0, 0, 1, 1, 1); B('head', TOC, 0, .4, -.36, .9, .84, .16); for (const e of [-1, 1]) B('head', TOC, e * .43, .46, -.16, .07, .84, .5);
  for (let i = 0; i < 9; i++) { const x = (i - 4) * .094; B('head', i % 2 ? TOC : TOC2, x, .7, .407 + (i % 2) * .005, .0955, .25, .05); B('head', TOC3, x + .047, .69, .431, .008, .23, .006); }
  for (const [j, e] of [['lt', -1], ['lp', 1]]) { for (let i = 0; i < 3; i++) { B(j, i % 2 ? TOC2 : TOC, e * .012, -.24, .1 - i * .105, .135, .7, .106); B(j, TOC3, e * .081, -.24, .047 - i * .105, .006, .7, .008); } for (const x of [-.026, .03]) B(j, TOC3, e * .012 + x, -.27, .155, .007, .62, .006); }
  for (let i = 0; i < 11; i++) { const x = (i - 5) * .084, c = i % 2; B('toc', c ? TOC2 : TOC, x, -.66, -.05 - c * .012, .086, 1.66, .15); B('toc', TOC3, x + .042, -.68, -.128, .008, 1.6, .006); }
}

/* ---- dáng: hai tay ôm gương trước ngực, tay áo rủ thẳng xuống ---- */
const L1 = .44, L2 = .5, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M = new THREE.Matrix4();
function om(J, e, T, J2) { const A = J[e < 0 ? 'la' : 'ra'], B = J[e < 0 ? 'lb' : 'rb'], S = A.position, d = T.clone().sub(S), L = Math.max(.3, Math.min(L1 + L2 - .01, d.length())); d.normalize(); const h = V(e * 1.15, -1, -.35); h.addScaledVector(d, -h.dot(d)).normalize(); const c = Math.max(-1, Math.min(1, (L1 * L1 + L * L - L2 * L2) / (2 * L1 * L))), k = V(0, 0, 0).addScaledVector(d, L1 * c).addScaledVector(h, L1 * Math.sqrt(1 - c * c)), f = d.clone().multiplyScalar(L).sub(k).normalize();
  q1.setFromUnitVectors(V(0, -1, 0), k.clone().normalize()); A.quaternion.copy(q1);
  // cẳng tay: trục dọc theo f, mặt trước bàn tay luôn hướng ra trước
  const y = f.clone().negate(), z = V(0, 0, 1); z.addScaledVector(y, -z.dot(y)).normalize(); M.makeBasis(y.clone().cross(z), y, z); q2.setFromRotationMatrix(M); B.quaternion.copy(q1.clone().invert().multiply(q2));
  const t = J[e < 0 ? 'ta' : 'tb'], p = k.add(S); f.x -= e * .95; f.normalize(); const n = V(f.z, 0, -f.x).normalize(), u = V(J2 * e, 1, J2 * .6); t.matrixAutoUpdate = false; M.makeBasis(f, u, n); M.setPosition(p.addScaledVector(f, -.2)); t.matrix.copy(M); t.matrixWorldNeedsUpdate = true; }
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// cho hai tay bám theo gương sau khi gương đổi chỗ
const bam = (J, lac) => { const g = J.guong.position; for (const e of [-1, 1]) om(J, e, V(e * .4, g.y - .07, g.z - .04), lac(e)); };
export function dang18(J, t) {
  // đánh thường: ngả gương về phía mục tiêu, đẩy nhẹ ra lúc đạn bay đi. J.loa: độ sáng của mặt gương
  const n = Math.sin(t * 1.5), y = n * .018, q = J.at ?? 9, day = q < 1 ? em(q / .14) * (1 - em((q - .38) / .4)) : 0, bat = q < 1 ? em((q - .12) / .05) * (1 - em((q - .2) / .25)) : 0; J.loa = day; J.body.position.y = 0; J.body.rotation.set(day * .05 - bat * .03, 0, 0); J.guong.position.set(0, 1.865 + y + day * .02, .6 + day * .1 + bat * .1); J.guong.rotation.set(-.1 + n * .02 + day * .26, 0, Math.sin(t * .9) * .02);
  J.head.rotation.set(.07 + n * .02 - day * .07, Math.sin(t * .7) * .07 * (1 - day), Math.sin(t * .7 + .6) * .035); const x = -J.head.rotation.x * .85, z = -J.head.rotation.z; J.toc.rotation.set(x + .05 + n * .012, 0, z + Math.sin(t * 1.1) * .012); J.lt.rotation.set(x, 0, z + Math.sin(t * 1.3) * .018); J.lp.rotation.set(x, 0, z + Math.sin(t * 1.3 + .7) * .018);
  bam(J, e => Math.sin(t * 1.4 + e) * .03 + day * .1);
}
// Vạn Tượng Kính Giới: nâng gương lên trước mặt, đẩy cao ra trước lúc các bóng phóng tia, hạ về trước ngực
export function ult18(J, t) {
  const N = NHIP18; if (t > N.het) return false; const nang = em((t - .05) / .45), cao = em((t - N.tia + .2) / .3), ve = 1 - em((t - N.tan) / (N.het - N.tan)), h = Math.sin(t * 5) * .012, k = nang * ve, c = cao * ve; J.loa = k;
  J.guong.position.set(0, 1.865 + k * .5 + c * .22 + h, .6 + k * .1 + c * .08); J.guong.rotation.set(-.1 + k * .08 - c * .12, 0, 0); J.head.rotation.set(-.04 * k - .08 * c, 0, 0); J.toc.rotation.set(.05 + .05 * k, 0, 0); J.lt.rotation.set(.04 * k, 0, 0); J.lp.rotation.set(.04 * k, 0, 0); J.body.rotation.set(-.03 * c, 0, 0); bam(J, () => .06 * k); return true;
}
