// Sân khấu triệu hồi: UR của Pool đứng trong đền, dựng 3D thật với đúng hào quang trên thân như trong trận.
// Cả game chỉ dùng một khung vẽ, trang nào có ô [data-san] thì gắn vào đó. Máy không có WebGL thì giữ ảnh tĩnh.
import * as THREE from 'three';
import { makeFigure, pose } from './models.js';
import { nhe, chon, diemAnh } from './lod.js';
const PHONG = { 31: 1.16, 32: 1.3, 35: 1.12, 36: 1.26 };      // vương miện và hào quang cao làm người trông nhỏ, phóng lên cho năm UR bằng nhau, chân vẫn chạm cùng một chỗ
let S = null, hong = false, hen = 0; const giam = matchMedia('(prefers-reduced-motion:reduce)'), GOC = Math.tan(10 * Math.PI / 180);
function tao() {
  const canvas = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true }), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 200); canvas.className = 'sanve'; canvas.setAttribute('aria-hidden', 'true');
  r.setPixelRatio(Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, devicePixelRatio));
  s.add(new THREE.HemisphereLight('#fff', '#9a8fc0', 2.15)); const a = new THREE.DirectionalLight('#fff3dc', 2.4), b = new THREE.DirectionalLight('#b8a0ff', 1.6); a.position.set(4, 7, 8); b.position.set(-6, 4, -6); s.add(a, b);
  const nen = new THREE.TextureLoader().load('assets/den.webp', t => { t.colorSpace = THREE.SRGBColorSpace; s.background = t; s.backgroundIntensity = .72; if (S) S.kich = ''; });
  canvas.addEventListener('webglcontextlost', () => { canvas.parentElement?.classList.remove('song'); canvas.remove(); S = null; });
  return { canvas, r, s, cam, nen, id: 0, t: 0, last: 0, kich: '' };
}
function datNguoi(id) {
  if (S.id === id) return; if (S.root) S.s.remove(S.root); const { root, J } = makeFigure(id); J.at = 9; S.id = id; S.root = root; S.J = J; S.s.add(root); S.lod = null; S.san = false; S.t = 0; for (let i = 0; i < 24; i++) pose(J, id, S.t += 1 / 24, 0, 1); root.updateMatrixWorld(true);
  const h = new THREE.Box3(); (J.body || root).traverse(m => { if (!m.isMesh || !m.visible || m.material.transparent || m.material.blending !== THREE.NormalBlending) return; m.geometry.computeBoundingBox(); h.union(new THREE.Box3().copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); });
  const c = h.max.y - h.min.y; S.cao = Math.max(c, (h.max.x - h.min.x) * .8) / (PHONG[id] || 1); S.giua = h.min.y + S.cao / 2; S.kich = '';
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
  if (!canh(o)) return; if (!S.san) { if (!S.dich) { const A = S, i = S.id; A.dich = true; const xong = () => { A.dich = false; if (A.id === i) A.san = true; }; A.r.compileAsync(A.s, A.cam).then(xong, xong); } S.last = now; return; } S.t += Math.min(.05, (now - S.last) / 1000); S.last = now; S.ve = S.kich; pose(S.J, S.id, S.t, 0, 1); S.root.rotation.y = -.08 + .1 * Math.sin(S.t * .55); S.lod ||= nhe(S.root); chon(S.lod, diemAnh(S.cam, S.canvas.height, 0, S.giua, 0)); S.r.render(S.s, S.cam); if (S.s.background) o.classList.add('song');
}
export function ganSan() {
  const o = document.querySelector('[data-san]'); if (!o || hong) return; if (!S && !hen) { hen = 1; return void setTimeout(() => { hen = 2; ganSan(); }, 180); } if (hen === 1) return; if (S && S.id !== +o.dataset.san && hen !== 3) { o.classList.remove('song'); clearTimeout(S.doiT); S.doiT = setTimeout(() => { if (S) { hen = 3; ganSan(); } }, 160); return; } hen = 0;      // trang hiện xong với ảnh tĩnh rồi mới dựng 3D, để bấm chuyển trang không khựng
  try { S ||= tao(); if (S.id && S.id !== +o.dataset.san) o.classList.remove('song'); datNguoi(+o.dataset.san); } catch (e) { console.warn('Không dựng được sân khấu 3D, dùng ảnh tĩnh', e); hong = true; S = null; return; }
  o.prepend(S.canvas); if (S.ve && S.san) o.classList.add('song'); if (!S.chay) { S.chay = true; S.last = performance.now(); requestAnimationFrame(vong); }
}
export function tatSan() { if (!S) return; const { r, canvas } = S; S = null; canvas.remove(); r.dispose(); r.forceContextLoss(); }      // vào trận thì trả bộ nhớ đồ họa
