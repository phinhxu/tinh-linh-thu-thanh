// Khuôn mặt avatar: một dáng mặt, biểu cảm vẽ bằng nét mềm lên một tấm trong suốt dán trước mặt.
import * as THREE from 'three';
import { toi, sang } from './avatar-nan.js';
const W = 512, H = 448, NHO = new Map(); let chung = null;
function ve(kieu, mau, toc) {
  const o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d'), net = toi(toc, .55), { mat, may, mieng, hong } = kieu; g.lineCap = g.lineJoin = 'round';
  const ov = (x, y, a, b, f) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = f; g.fill(); }, duong = (P, w, c) => { g.beginPath(); g.moveTo(P[0], P[1]); g.quadraticCurveTo(P[2], P[3], P[4], P[5]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  for (const k of [-1, 1]) {
    const X = 256 + k * 122, Y = 218, t = mat === 'nhay' ? (k > 0 ? 'nham' : 'mo') : mat; { const q = g.createRadialGradient(X + k * 26, 312, 4, X + k * 26, 312, 46); q.addColorStop(0, `rgba(240,120,120,${hong ? .55 : .32})`); q.addColorStop(1, 'rgba(240,120,120,0)'); ov(X + k * 26, 312, 50, 34, q); }
    if (t === 'nham') { duong([X - 50, Y + 18, X, Y - 38, X + 50, Y + 18], 13, net); duong([X + k * 46, Y + 12, X + k * 60, Y + 8, X + k * 66, Y - 2], 8, net); }
    else {
      const h = t === 'lim' ? 38 : 62, y = t === 'lim' ? Y + 14 : Y; g.save(); g.beginPath(); g.moveTo(X - 50, y + 2); g.bezierCurveTo(X - 46, y - h * 1.15, X + 46, y - h * 1.15, X + 50, y + 2); g.bezierCurveTo(X + 44, y + h * 1.12, X - 44, y + h * 1.12, X - 50, y + 2); g.fillStyle = '#fff'; g.fill(); g.clip();
      const q = g.createLinearGradient(0, Y - 60, 0, Y + 62); q.addColorStop(0, toi(mau, .32)); q.addColorStop(.5, mau); q.addColorStop(1, sang(mau, .75)); ov(X - k * 4, Y + 2, 38, 58, q); ov(X - k * 4, Y - 2, 17, 28, toi(mau, .22)); g.fillStyle = 'rgba(40,25,50,.22)'; g.fillRect(X - 60, y - h - 12, 120, 30); ov(X - 18, Y - 24, 13, 17, '#fff'); ov(X + 14, Y + 26, 7, 9, 'rgba(255,255,255,.85)'); g.restore();
      const top = y - h * .86; g.beginPath(); g.moveTo(X - 54, y + 2); g.bezierCurveTo(X - 46, top - 12, X + 46, top - 12, X + 54, y + 2); g.bezierCurveTo(X + 42, top + 9, X - 42, top + 9, X - 54, y + 2); g.fillStyle = net; g.fill(); g.lineWidth = 5; g.strokeStyle = net; g.stroke(); duong([X + k * 50, y - 6, X + k * 60, y - 10, X + k * 68, y - 22], 8, net); duong([X - 26, y + h * .84, X, y + h * .93, X + 26, y + h * .84], 4, toi(toc, .8));
    }
    duong([X - k * 42, 118 + may * 26, X, 96, X + k * 46, 114 - may * 22], 9, net);
  }
  const M = '#a8474a'; if (mieng === 'to') { const m = new Path2D('M212 340 Q256 352 300 340 Q292 398 256 398 Q220 398 212 340 Z'); g.fillStyle = '#8e3038'; g.fill(m); g.save(); g.clip(m); ov(256, 396, 30, 20, '#ee8a8a'); g.fillStyle = '#fff'; g.fillRect(222, 340, 68, 14); g.restore(); g.lineWidth = 5; g.strokeStyle = M; g.stroke(m); }
  else if (mieng === 'cuoi') duong([224, 346, 256, 374, 288, 346], 7, M); else if (mieng === 'nhech') duong([232, 360, 268, 368, 292, 342], 7, M); else duong([238, 358, 256, 362, 274, 358], 7, M);
  return o;
}
// tấm mặt ôm theo mặt trước của đầu: hw, hd là nửa rộng, nửa dày của đầu, n là độ vuông
export function tamMat(ma, kieu, mau, toc, hw, hd, n) {
  const k = `${ma}|${mau}|${toc}`; let m = NHO.get(k); if (!m) { const t = new THREE.CanvasTexture(ve(kieu, mau, toc)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m = new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); NHO.set(k, m); if (NHO.size > 40) { const a = NHO.keys().next().value; NHO.get(a).map.dispose(); NHO.get(a).dispose(); NHO.delete(a); } }
  if (!chung) { chung = new THREE.PlaneGeometry(.7, .6125, 16, 1); const p = chung.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x, p.getY(i) + .375, hd * (1 - Math.min(.999, Math.abs(x / hw)) ** n) ** (1 / n) + .003); } chung.computeVertexNormals(); chung.userData.chung = true; }
  return new THREE.Mesh(chung, m);
}
