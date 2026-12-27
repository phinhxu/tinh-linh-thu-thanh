// Giảm tải mà không đổi hình: khối nào nhiều tam giác tới mức mỗi tam giác nhỏ hơn một điểm ảnh thì vẽ bản ít tam giác hơn, sai lệch dưới một điểm ảnh ở khoảng cách đang nhìn.
// Bản nhẹ dùng chung đỉnh với khối gốc, làm một lần cho mỗi khối ở luồng riêng (js/lod-tho.js). Máy không hỗ trợ thì vẽ khối gốc như cũ.
import * as THREE from 'three';
const SAI = [.0024, .006, .012], NGUONG = [125, 62], TOI_THIEU = 300;      // sai lệch (đơn vị thế giới) của từng mức, số điểm ảnh mỗi đơn vị để xuống mức sau
const kho = new WeakMap(), hang = [], cho = new Map(); let tho, hong = false, so = 0, ban = 0, doi = 0; const _v = new THREE.Vector3(), _m = new THREE.Matrix4();
export const phienBan = () => doi;
function gui() {
  if (hong || ban >= 2 || !hang.length) return;
  try { if (!tho) { tho = new Worker(new URL('./lod-tho.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }); tho.onmessage = nhan; tho.onerror = () => { hong = true; hang.length = 0; cho.clear(); }; } } catch { hong = true; return; }
  const v = hang.shift(), G = v.o.G, P = G.attributes.position, n = P.count, lay = a => { if (a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) return a.array.slice(0, n * a.itemSize); const m = new Float32Array(n * a.itemSize); for (let i = 0; i < n; i++) for (let c = 0; c < a.itemSize; c++) m[i * a.itemSize + c] = a.getComponent(i, c); return m; };
  const L = []; let w = 0; for (const k in G.attributes) { const a = G.attributes[k]; if (k === 'position' || a.isInstancedBufferAttribute || w + a.itemSize > 16) continue; L.push({ ten: k, c: a.itemSize, m: lay(a) }); w += a.itemSize; }
  const I = G.index ? new Uint32Array(G.index.array) : null, p = lay(P), id = ++so; ban++; cho.set(id, v); tho.postMessage({ id, n, P: p, I, L, E: SAI[v.k] / v.o.ti }, [p.buffer, ...(I ? [I.buffer] : []), ...L.map(a => a.m.buffer)]); if (ban < 2) setTimeout(gui, 30);
}
function nhan({ data: { id, K, loi } }) {
  const v = cho.get(id); cho.delete(id); ban--; if (v) { const { o, k } = v, G = o.G; if (loi) console.warn('Không giảm được khối hình:', loi);
    if (K && K.length && K.length < o.tg * 3 * .85) { const B = new THREE.BufferGeometry(); for (const t in G.attributes) B.setAttribute(t, G.attributes[t]); B.setIndex(new THREE.BufferAttribute(G.attributes.position.count < 65536 ? new Uint16Array(K) : K, 1)); if (!G.boundingSphere) G.computeBoundingSphere(); B.boundingSphere = G.boundingSphere.clone(); if (G.boundingBox) B.boundingBox = G.boundingBox.clone(); B.userData = G.userData; o.L[k] = B; }
    else o.L[k] = o.L[k - 1] && o.L[k - 1] !== 1 ? o.L[k - 1] : G; doi++; for (const m of o.ban || []) m.geometry = o.L[k]; o.ban = null; }
  setTimeout(gui, 0);
}
const muc = (o, k) => { if (o.L[k] === undefined) { o.L[k] = 1; hang.push({ o, k }); gui(); } for (let i = k; i >= 0; i--) if (o.L[i] && o.L[i] !== 1) return o.L[i]; return o.G; };
const hop = m => { const G = m.geometry; if (!m.isMesh || m.isSkinnedMesh || m.geometry.userData.giu || !G?.attributes.position || G.groups.length || G.drawRange.count !== Infinity || G.morphAttributes.position || m.morphTargetInfluences?.length) return 0; const t = (G.index ? G.index.count : G.attributes.position.count) / 3; return t >= TOI_THIEU ? t : 0; };
const the = (G, tg, ti) => { let o = kho.get(G); if (!o) kho.set(G, o = { G, tg, ti: Math.max(1e-4, ti), L: [] }); return o; };
// nhân vật hoặc quái: gom các khối đáng giảm, trả về bộ để gọi chon() mỗi khung
export function nhe(goc) { if (hong) return null; const D = []; goc.updateWorldMatrix(true, true); goc.traverse(m => { const t = m.isInstancedMesh ? 0 : hop(m); if (!t) return; m.getWorldScale(_v); D.push([m, the(m.geometry, t, Math.max(_v.x, _v.y, _v.z))]); }); return D.length ? { D, k: -1, v: -1 } : null; }
export function chon(b, diem) {        // diem: số điểm ảnh của một đơn vị thế giới tại chỗ đó
  if (!b || hong) return; let k = diem < NGUONG[1] ? 2 : diem < NGUONG[0] ? 1 : 0; if (b.k >= 0 && k > b.k && diem > NGUONG[k - 1] * .9) k = b.k; if (k === b.k && b.v === doi) return; b.k = k; b.v = doi; for (const [m, o] of b.D) m.geometry = muc(o, k);
}
export const diemAnh = (cam, cao, x, y, z) => cao / (2 * Math.max(.5, Math.hypot(cam.position.x - x, cam.position.y - y, cam.position.z - z)) * Math.tan(cam.fov * Math.PI / 360));
// bản đồ: mọi khối lặp lại dùng một mức, nhìn sát nhất vẫn lệch dưới một điểm ảnh
export function nheBanDo(goc) {
  if (hong) return; goc.updateMatrixWorld(true); goc.traverse(m => { const t = hop(m); if (!t) return; let s = 0; if (m.isInstancedMesh) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, _m); s = Math.max(s, _m.getMaxScaleOnAxis()); } else s = 1; const o = the(m.geometry, t, s * m.matrixWorld.getMaxScaleOnAxis()); if (o.L[1] && o.L[1] !== 1) m.geometry = o.L[1]; else { (o.ban ||= []).push(m); muc(o, 1); } });
}
