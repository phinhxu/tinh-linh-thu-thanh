// Hình ngôi sao năm cánh có khối, dùng chung cho nhiều chiêu.
import * as THREE from 'three';
const PI = Math.PI;
export const SAO = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, l = i % 2 ? .45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * l, Math.sin(a) * l); } return new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }).translate(0, 0, -.11); })();
