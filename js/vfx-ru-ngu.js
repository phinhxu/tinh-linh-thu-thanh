// Phần sống của Mộng Linh (id 15): quầng sáng viên ngọc trên gậy, bụi sao rơi từ ngọc, chữ Z trôi lên. haoQuang15(J) gắn vào model, song15(J, t) chạy mỗi khung hình. Hình khối nằm ở js/ru-ngu.js.
import * as THREE from 'three';
import { paint, soft, PI } from './vfx-dia-chan.js';
const Z = paint(128, (x, h) => { x.shadowColor = '#c98ad8'; x.shadowBlur = 8; x.strokeStyle = '#fff3e6'; x.lineWidth = 15; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(h * .55, h * .55); x.lineTo(h * 1.45, h * .55); x.lineTo(h * .55, h * 1.45); x.lineTo(h * 1.45, h * 1.45); x.stroke(); });
const SAO = paint(64, (x, h) => { x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 6; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? .16 : .85; x[i ? 'lineTo' : 'moveTo'](h + Math.sin(a) * h * r, h - Math.cos(a) * h * r); } x.fill(); });
export function haoQuang15(J) {
  const spr = (cha, map, mau, blend = THREE.NormalBlending) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: mau, transparent: true, depthWrite: false, opacity: 0, blending: blend })); m.renderOrder = 4; m.raycast = () => {}; cha.add(m); return m; };
  J.q15 = spr(J.gay, soft(), '#b98aff', THREE.AdditiveBlending); J.q15.position.set(0, 1, 0); J.s15 = Array.from({ length: 6 }, (_, i) => spr(J.gay, SAO(), ['#ffe3a0', '#e6ccff', '#ffffff'][i % 3])); J.z15 = spr(J.body, Z(), '#ffffff');
}
export function song15(J, t) {
  if (!J.q15) return; J.q15.scale.setScalar(.72 + .06 * Math.sin(t * 2.3)); J.q15.material.opacity = .5 + .1 * Math.sin(t * 2.3);
  J.s15.forEach((m, i) => { const k = (t * .3 + i / 6) % 1, a = i * 2.4 + t * .5; m.position.set(Math.cos(a) * (.16 + k * .16), 1.05 - k * .95, Math.sin(a) * (.16 + k * .16)); m.scale.setScalar(.1 * (1 - k * .5)); m.material.opacity = Math.sin(k * PI) * .95; });
  const k = t * .28 % 1; J.z15.position.set(.55 + k * .22 + .05 * Math.sin(k * 9), 2.6 + k * .7, .3); J.z15.scale.setScalar(.13 + k * .18); J.z15.material.opacity = Math.sin(k * PI) * .85; J.z15.material.rotation = .2 * Math.sin(k * 6);
}
