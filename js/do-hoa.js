// Dựng cảnh 3D ở sảnh mà không làm đứng màn hình: mỗi lần chỉ bắt máy biên dịch một hiệu ứng, đợi card đồ họa làm xong, nghỉ một nhịp rồi mới tới cái sau.
// Trong lúc đó trang vẫn hiện ảnh tĩnh. Rời trang thì dừng ngay, quay lại thì làm tiếp phần còn thiếu. Hình cuối cùng không khác gì.
import * as THREE from 'three';
import { DT } from './xoay.js';
const LOP = 9, khungHinh = () => new Promise(r => requestAnimationFrame(r)), nghi = ms => new Promise(r => setTimeout(r, ms)); let cham = 0, dangGiu = 0;
addEventListener('pointerdown', () => { cham = performance.now(); }, { capture: true, passive: true });
export const giu = d => { dangGiu += d; };        // việc gấp hơn (chụp ảnh nhỏ đang hiện) thì cho làm trước
export const NHAT_KY = [];                        // [việc, mili giây], xem bằng ?do
// đợi card đồ họa vẽ xong mà không chặn trang
export async function doiXong(r) {
  const gl = r.getContext(); if (gl.isContextLost()) return; const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!f) return; gl.flush();
  for (let i = 0; i < 600; i++) { await khungHinh(); if (gl.isContextLost()) return; if (gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED) break; } gl.deleteSync(f);
}
const DA = new WeakMap();
export async function dungDan(r, canh, cam, con, gap = false) {
  const da = DA.get(r) || DA.set(r, new Set()).get(r), L = [], den = [], thay = new Set();
  canh.traverse(m => { if (m.isLight) den.push(m); if (!m.material || !m.geometry) return; const k = [].concat(m.material).map(x => x.uuid).join() + (m.isInstancedMesh ? 'i' : '') + (m.receiveShadow ? 's' : ''); if (da.has(k) || thay.has(k)) return; thay.add(k); L.push([m, k]); });
  if (!L.length) return true; r.debug.checkShaderErrors = false; if (DT && !gap) await nghi(250);
  for (const [m, k] of L) {
    while (dangGiu > 0 && !gap || performance.now() - cham < 320) { await nghi(60); if (!con()) return false; }      // vừa bấm nút thì nhường cho trang phản hồi trước
    if (!con() || r.getContext().isContextLost()) return false; const t = performance.now();
    try { await r.compileAsync({ traverse: f => f(m), traverseVisible() {} }, cam, canh); } catch { /* vẽ thật sẽ tự biên dịch */ }
    if (!con()) return false;
    // vẽ thử đúng một khối vào góc 4 điểm ảnh, vì có máy tới lúc vẽ mới biên dịch thật
    const lop = cam.layers.mask, nen = canh.background, cat = m.frustumCulled, bong = r.shadowMap.autoUpdate, S = new THREE.Vector4(); r.getScissor(S); const cs = r.getScissorTest();
    try { cam.layers.set(LOP); m.layers.enable(LOP); den.forEach(d => d.layers.enable(LOP)); canh.background = null; m.frustumCulled = false; r.shadowMap.autoUpdate = false; r.setScissor(0, 0, 4, 4); r.setScissorTest(true); r.render(canh, cam); } catch (e) { console.warn('Bỏ qua một khối khi dựng trước', e); }
    finally { cam.layers.mask = lop; m.layers.disable(LOP); den.forEach(d => d.layers.disable(LOP)); canh.background = nen; m.frustumCulled = cat; r.shadowMap.autoUpdate = bong; r.setScissor(S); r.setScissorTest(cs); }
    await doiXong(r); da.add(k); const ms = performance.now() - t; NHAT_KY.push([m.material.type || 'nhiều lớp', Math.round(ms)]); if (NHAT_KY.length > 400) NHAT_KY.shift(); if (ms > 40) await nghi(Math.min(200, ms * .7));
  }
  return con();
}
