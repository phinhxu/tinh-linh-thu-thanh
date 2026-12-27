// Sân khấu triệu hồi: UR của Pool đứng trong đền, dựng 3D thật với đúng hào quang trên thân như trong trận.
// Cả game chỉ dùng một khung vẽ, trang nào có ô [data-san] thì gắn vào đó. Máy không có WebGL thì giữ ảnh tĩnh.
import * as THREE from 'three';
import { makeFigure, pose } from './models.js';
import { nhe, chon, diemAnh } from './lod.js';
import { dungDan } from './do-hoa.js';
import { DT } from './xoay.js';
// Mọi nhân vật dùng chung một tỉ lệ như trong trận: khung cao CAO đơn vị thế giới tính từ mặt đất (y = 0) là điểm đứng. Ảnh tĩnh ở assets/to chụp cùng quy ước này.
const CAO = 6, HA = { 4: 2.4 };      // HA: nhân vật bay cao trong trận thì hạ xuống bấy nhiêu cho đứng ngang hàng với mọi người
// Điện thoại: mặc định dùng ảnh tĩnh chụp từ chính bản 3D, vì Safari biên dịch hiệu ứng làm đứng cả màn hình. Ai muốn thì bật lại trong Cài đặt, nhớ riêng từng máy
const NHO3D = 'tinh-linh-thu-thanh-3d'; let bat3D = !DT; try { const v = localStorage.getItem(NHO3D); if (v) bat3D = v === '1'; } catch { /* máy không cho lưu */ }
export const co3D = () => bat3D;
export function doi3D() { bat3D = !bat3D; try { localStorage.setItem(NHO3D, bat3D ? '1' : '0'); } catch { /* máy không cho lưu */ } if (bat3D) ganSan(); else { document.querySelectorAll('.song').forEach(o => o.classList.remove('song')); tatSan(); } }
let S = null, hong = false, hen = 0; const giam = matchMedia('(prefers-reduced-motion:reduce)'), GOC = Math.tan(10 * Math.PI / 180);
function tao() {
  const canvas = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true }), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 200); canvas.className = 'sanve'; canvas.setAttribute('aria-hidden', 'true');
  r.setPixelRatio(Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, devicePixelRatio));
  s.add(new THREE.HemisphereLight('#fff', '#9a8fc0', 2.15)); const a = new THREE.DirectionalLight('#fff3dc', 2.4), b = new THREE.DirectionalLight('#b8a0ff', 1.6); a.position.set(4, 7, 8); b.position.set(-6, 4, -6); s.add(a, b);
  const nen = new THREE.TextureLoader().load('assets/den.webp', t => { t.colorSpace = THREE.SRGBColorSpace; s.background = t; s.backgroundIntensity = .72; if (S) S.kich = ''; });
  canvas.addEventListener('webglcontextlost', () => { canvas.parentElement?.classList.remove('song'); canvas.remove(); S = null; });
  return { canvas, r, s, cam, nen, nguoi: new Map(), id: 0, t: 0, last: 0, kich: '' };
}
function datNguoi(id) {
  if (S.id === id) return; if (S.root) S.s.remove(S.root); let n = S.nguoi.get(id);      // giữ lại 4 người gần nhất, quay về là có ngay
  if (!n) { const { root, J } = makeFigure(id); J.at = 9; n = { root, J, t: 0, san: false }; for (let i = 0; i < 40; i++) pose(J, id, n.t = i / 24, 0, 1); n.t0 = n.t; root.updateMatrixWorld(true); root.position.y -= HA[id] || 0; }
  S.nguoi.delete(id); S.nguoi.set(id, n); if (S.nguoi.size > 4) { const [k, c] = S.nguoi.entries().next().value; S.nguoi.delete(k); c.root.traverse(m => m.geometry?.dispose()); }
  S.n = n; S.id = id; S.root = n.root; S.J = n.J; S.t = n.t; S.t0 = n.t0; S.san = n.san; S.lod = n.lod || null; S.s.add(n.root); S.cao = CAO; S.giua = CAO / 2; S.kich = '';
}
// Vị trí lấy từ CSS của ô: --sx --sy tâm người, --sh chiều cao người so với khung, --nx --ny chỗ canh ảnh nền
function canh(o) {
  const w = S.canvas.clientWidth, h = S.canvas.clientHeight, cs = getComputedStyle(o), v = k => +cs.getPropertyValue(k), k = [w, h, S.id, v('--sx')].join(); if (!w || !h || k === S.kich) return !!w; S.kich = k;
  const D = S.cao / v('--sh') / 2 / GOC; S.r.setSize(w, h, false); S.cam.aspect = w / h; S.cam.position.set(0, S.giua + S.cao * .08, D); S.cam.lookAt(0, S.giua, 0); S.cam.setViewOffset(w, h, (.5 - v('--sx')) * w, (.5 - v('--sy')) * h, w, h); S.cam.updateProjectionMatrix(); S.cam.updateMatrixWorld();
  const i = S.nen.image; if (i) { const a = w / h, b = i.width / i.height, rx = Math.min(1, a / b), ry = Math.min(1, b / a); S.nen.repeat.set(rx, ry); S.nen.offset.set((1 - rx) * v('--nx'), (1 - ry) * (1 - v('--ny'))); } return true;
}
function vong(now) {
  if (!S) return; const o = S.canvas.parentElement; if (!o?.isConnected || !o.offsetParent) { S.chay = false; return; } requestAnimationFrame(vong);
  const b = o.getBoundingClientRect(); if (document.querySelector('dialog[open]') || b.bottom < 0 || b.top > innerHeight || giam.matches && o.classList.contains('song') && S.ve === S.kich) { S.last = now; return; }
  if (!canh(o)) return; if (!S.san) { if (!S.dich) { const A = S, i = S.id, n = S.n; A.dich = true; dungDan(A.r, A.s, A.cam, () => S === A && A.id === i && !!A.canvas.offsetParent && !document.querySelector('dialog[open]')).catch(() => true).then(ok => { A.dich = false; if (ok) { n.san = true; if (A.id === i) A.san = true; } }); } S.last = now; return; } S.t += Math.min(.05, (now - S.last) / 1000); S.last = now; S.ve = S.kich; pose(S.J, S.id, S.t, 0, 1); S.root.rotation.y = -.12 + .1 * Math.sin((S.t - S.t0) * .55); S.n.t = S.t; S.lod ||= S.n.lod = nhe(S.root); chon(S.lod, diemAnh(S.cam, S.canvas.height, 0, S.giua, 0)); S.r.render(S.s, S.cam); if (S.s.background) o.classList.add('song');
}
export function ganSan() {
  if (!bat3D) return;
  const o = document.querySelector('[data-san]'); if (!o || hong) return; if (!S && !hen) { hen = 1; return void setTimeout(() => { hen = 2; ganSan(); }, 180); } if (hen === 1) return; if (S && S.id !== +o.dataset.san && hen !== 3) { o.classList.remove('song'); clearTimeout(S.doiT); S.doiT = setTimeout(() => { if (S) { hen = 3; ganSan(); } }, 420); return; } hen = 0;      // trang hiện xong với ảnh tĩnh rồi mới dựng 3D, để bấm chuyển trang không khựng
  try { S ||= tao(); if (S.id && S.id !== +o.dataset.san) o.classList.remove('song'); datNguoi(+o.dataset.san); } catch (e) { console.warn('Không dựng được sân khấu 3D, dùng ảnh tĩnh', e); hong = true; S = null; return; }
  o.prepend(S.canvas); if (S.ve && S.san) o.classList.add('song'); if (!S.chay) { S.chay = true; S.last = performance.now(); requestAnimationFrame(vong); }
}
export function tatSan() { if (!S) return; const { r, canvas } = S; S = null; canvas.remove(); r.dispose(); r.forceContextLoss(); }      // vào trận thì trả bộ nhớ đồ họa
