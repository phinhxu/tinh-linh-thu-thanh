// Dựng avatar của người chơi từ một bộ: { da: số màu da, mat: [mã, số màu], toc: [mã, số màu], do: [mã, 0], phukien: [mã, 0] hoặc null }.
import * as THREE from 'three';
import { THAN } from './models.js';
import { Nan, KHOP } from './avatar-nan.js';
import { tamMat } from './avatar-mat.js';
import { DA, NGAN, DO, giaMon } from './avatar-do.js';
const MEM = THAN.clone(); MEM.flatShading = false; MEM.side = THREE.DoubleSide;
export const MAC_DINH = { da: 1, mat: ['vui', 0], toc: ['gocnam', 0], do: ['gocnam', 0], phukien: null };
const mon = (n, ma) => DO[n].find(q => q.ma === ma);
// nhận bộ đồ từ máy khác hoặc bản lưu: món lạ thì thay bằng mặc định, để gỡ hay đổi món về sau không làm hỏng avatar cũ
export function chuan(o) { const r = { da: Number.isInteger(o?.da) && DA[o.da] ? o.da : MAC_DINH.da }; for (const n in NGAN) { const q = o?.[n], M = NGAN[n].mau?.length || 1, i = Array.isArray(q) && Number.isInteger(q[1]) && q[1] >= 0 && q[1] < M ? q[1] : 0; r[n] = Array.isArray(q) && mon(n, q[0]) ? [String(q[0]), i] : NGAN[n].trong ? null : [(mon(n, MAC_DINH[n][0]) || DO[n][0]).ma, Array.isArray(q) ? i : MAC_DINH[n][1]]; } return r; }
// phối ngẫu nhiên trong những món được phép: duoc(ngăn, món)
export const ngauNhien = (duoc = (n, q) => !giaMon(n, q)) => { const R = L => L[Math.floor(Math.random() * L.length)], o = { da: R([...DA.keys()]) }; for (const n in NGAN) { const L = DO[n].filter(q => duoc(n, q)); o[n] = !L.length || NGAN[n].trong && Math.random() < .35 ? null : [R(L).ma, R([...(NGAN[n].mau || [0]).keys()])]; } return o; };
// thân người trần (màu da) dùng chung cho mọi avatar, đồ và tóc nặn phủ lên trên
export function dungAvatar(o) {
  o = chuan(o); const f = new Nan(), da = DA[o.da], mau = n => NGAN[n].mau?.[o[n][1]], hw = .385, hd = .37, n = 4.2;
  f.bo('head', .03, .81, () => [hw, hd], da, .15, { n }); f.bo('body', 2.24, 2.44, () => [.16, .15], da, .02, { n: 2.4 }); f.boc('body', 1.26, 2.33, 0, da, { r: .07 }); for (const k of [-1, 1]) f.hop('head', da, [k * .4, .37, -.02], [.1, .19, .13], [0, 0, k * .12], .045, 2.6); f.hai((k, a, l) => { f.boc(a, -.94, .22, 0, da, { r: .08 }); f.boc(l, -1.3, .02, 0, da, { r: .05 }); });
  for (const k of ['toc', 'do', 'phukien']) if (o[k]) mon(k, o[k][0]).ve(f, mau(k));
  const root = new THREE.Group(), J = {}; for (const k in KHOP) { const [a, b, c, up = 'body'] = KHOP[k]; J[k] = new THREE.Group(); J[k].position.set(a, b, c); (k === 'body' ? root : J[up]).add(J[k]); }
  for (const p of f.xong()) { const m = new THREE.Mesh(p.g, MEM); m.castShadow = true; J[p.j].add(m); } J.head.add(tamMat(o.mat[0], mon('mat', o.mat[0]).kieu, mau('mat'), mau('toc'), hw, hd, n)); return { root, J };
}
export const boAvatar = root => root.traverse(m => { if (m.geometry && !m.geometry.userData.chung) m.geometry.dispose(); });
// dáng đứng trong tủ đồ
export function dangDung(J, t) { const s = Math.sin(t * 2.2); J.body.position.y = s * .02; J.head.rotation.set(s * .025, Math.sin(t * .7) * .1, 0); J.la.rotation.set(-s * .05, 0, -.06); J.ra.rotation.set(s * .05, 0, .06); J.duoi.rotation.x = .04 + s * .03; J.lung.rotation.x = .1 + Math.sin(t * 1.5) * .04; voCanh(J, t, 0); }
// cánh vỗ nhẹ, manh: 0 đứng yên, 1 chạy hoặc nhảy
export function voCanh(J, t, manh) { const g = .12 + Math.sin(t * (1.8 + manh * 5)) * (.07 + manh * .16); J.cl.rotation.y = -g; J.cr.rotation.y = g; }
