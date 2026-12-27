// Phần sống của Mộng Linh (id 15): quầng sáng quanh trăng đầu gậy, bụi sao rơi từ trăng. haoQuang15(J) gắn vào model, song15(J, t) chạy mỗi khung hình. Hình khối nằm ở js/ru-ngu.js.
import * as THREE from 'three';
import { paint, soft, PI } from './vfx-dia-chan.js';
const SAO = paint(64, (x, h) => { x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 6; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? .16 : .85; x[i ? 'lineTo' : 'moveTo'](h + Math.sin(a) * h * r, h - Math.cos(a) * h * r); } x.fill(); });
export function haoQuang15(J) {
  const spr = (cha, map, mau, blend = THREE.NormalBlending) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: mau, transparent: true, depthWrite: false, opacity: 0, blending: blend })); m.renderOrder = 4; m.raycast = () => {}; cha.add(m); return m; };
  J.q15 = spr(J.gay, soft(), '#9fd4ff', THREE.AdditiveBlending); J.q15.position.set(0, 1.03, -.12); J.s15 = Array.from({ length: 6 }, (_, i) => spr(J.gay, SAO(), ['#ffe27a', '#bfe2ff', '#ffffff'][i % 3]));
}
export function song15(J, t) {
  if (!J.q15) return; J.q15.scale.setScalar(.95 + .06 * Math.sin(t * 2.3)); J.q15.material.opacity = .26 + .07 * Math.sin(t * 2.3);
  J.s15.forEach((m, i) => { const k = (t * .3 + i / 6) % 1, a = i * 2.4 + t * .5; m.position.set(Math.cos(a) * (.16 + k * .16), 1.05 - k * .95, Math.sin(a) * (.16 + k * .16)); m.scale.setScalar(.1 * (1 - k * .5)); m.material.opacity = Math.sin(k * PI) * .95; });
}
