// Model 3D dạng khối của 37 nhân vật. Mỗi nhân vật được ghép từ các khối đơn giản, gộp theo 6 khớp để nhẹ máy.
import * as THREE from 'three';
import { treo13, haoQuang13, song13 } from './vfx-den.js';
import { dang4 } from './vfx-mua.js';
import { vuThuat } from './vu-thuat.js';
import { phongLinh, dang1 } from './phong-linh.js';
import { haoQuang1, song1 } from './vfx-phong-linh.js';
import { xoaSo, haoQuang12, dang12, song12 } from './xoa-so.js';
import { vangVong, haoQuang27, dang27, song27 } from './vang-vong.js';
import { hoiQuy, haoQuang19, dang19, song19 } from './hoi-quy.js';
import { laoThoiGian, haoQuang8, dang8, song8 } from './lao-thoi-gian.js';
import { xuyenThau, haoQuang23, dang23, song23 } from './xuyen-thau.js';
import { thuyTrieu, haoQuang3, dang3, song3 } from './thuy-trieu.js';
import { langThinh, haoQuang6, dang6, song6 } from './lang-thinh.js';
import { bachHoa, dang7 } from './bach-hoa.js';
import { haoQuang7, song7 } from './vfx-bach-hoa.js';
import { daDiep, dang20 } from './da-diep.js';
import { haoQuang20, song20 } from './vfx-da-diep.js';
import { tuyetSon, dang26 } from './tuyet-son.js';
import { haoQuang26, song26 } from './vfx-tuyet-son.js';
import { baoCat, dang30 } from './bao-cat.js';
import { haoQuang30, song30 } from './vfx-bao-cat.js';
import { dauThan, dang14 } from './dau-than.js';
import { haoQuang14, song14 } from './vfx-dau-than.js';
import { bongBong, dang25 } from './bong-bong.js';
import { haoQuang25, song25 } from './vfx-bong-bong.js';
import { ruNgu, dang15 } from './ru-ngu.js';
import { haoQuang15, song15 } from './vfx-ru-ngu.js';
import { tiHon, dang17 } from './ti-hon.js';
import { hoaThan, dang37 } from './hoa-than.js';
import { haoQuang37, song37 } from './vfx-hoa-than.js';
import { suongMu, dang10 } from './suong-mu.js';
import { haoQuang10, song10 } from './vfx-suong-mu.js';
import { coMoc, MOC, dang5 } from './co-moc.js';
import { haoQuang5, song5 } from './vfx-co-moc.js';
import { luuLy, dang18 } from './luu-ly.js';
import { haoQuang18, song18 } from './vfx-luu-ly.js';
import { mongDu, MO, dang29 } from './mong-du.js';
import { haoQuang29, song29 } from './vfx-mong-du.js';
import { huyenAm, dang16 } from './huyen-am.js';
import { haoQuang16, song16 } from './vfx-huyen-am.js';
import { lucSi, dang9 } from './luc-si.js';
import { loiQuyen, VOLTS, sang11, dang11 } from './loi-quyen.js';
import { khongLo, dang22 } from './khong-lo.js';
import { haoQuang22, song22 } from './vfx-khong-lo.js';
import { songXa, SNAKES, haoQuang33, dang33 } from './song-xa.js';
import { xaKich, CLOUDS, dang28 } from './xa-kich.js';
import { cungThu, dang24 } from './cung-thu.js';
import { thanAnh, NIGHT, haoQuang2, dang2 } from './than-anh.js';
import { diaChan, CLOTHS, haoQuang34, bay34 } from './dia-chan.js';
import { daNguyet, thaiDuong, haoQuang31, haoQuang32, dangNN, songNN } from './nhat-nguyet.js';
import { huKhong, hiVong, haoQuang35, haoQuang36, dangSS, songSS } from './song-sinh.js';
import { keoNgot, dang21 } from './keo-ngot.js';
import { domDom, dang13 } from './dom-dom.js';

const SRC = {
  box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.IcosahedronGeometry(.5, 1), cyl: new THREE.CylinderGeometry(.5, .5, 1, 10), cone: new THREE.ConeGeometry(.5, 1, 10),
  pyr: new THREE.ConeGeometry(.6, 1, 4).rotateY(Math.PI / 4), octa: new THREE.OctahedronGeometry(.5), ring: new THREE.TorusGeometry(.5, .07, 6, 18), arc: new THREE.TorusGeometry(.5, .07, 6, 14, Math.PI),
};
Object.assign(SRC, CLOTHS, NIGHT, CLOUDS, SNAKES, VOLTS, MO, MOC); SRC.bell = new THREE.CylinderGeometry(.27, .5, 1, 16); SRC.cone2 = new THREE.ConeGeometry(.5, 1, 14); SRC.ball2 = new THREE.SphereGeometry(.5, 14, 10);
SRC.cylx = new THREE.CylinderGeometry(.5, .5, 1, 14).rotateZ(-Math.PI / 2);
for (const k in SRC) if (SRC[k].index) SRC[k] = SRC[k].toNonIndexed();
export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
// Thân nhân vật và quái đánh dấu chỗ mình chiếm trên màn hình, vòng sát đất (DUOI) thấy dấu thì không vẽ đè lên
const dau = m => Object.assign(m.clone(), { stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
export const THAN = dau(MAT), THANG = dau(GLOW), MEM = Object.assign(THAN.clone(), { flatShading: false, side: THREE.DoubleSide });   // MEM: phần nặn mềm (tóc, cánh, váy)
// vị trí khớp: thân, đầu, tay trái/phải, chân trái/phải. Mặt nhân vật hướng về +z
const JOINT = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.78, 2.1, 0], ra: [.78, 2.1, 0], ll: [-.29, 1.02, 0], rl: [.29, 1.02, 0] };
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), col = new THREE.Color();

export class Fig {
  constructor() { this.parts = {}; this.scale = 1; }
  p(j, shape, color, pos, size, rot = [0, 0, 0], glow = false) { (this.parts[j + (glow ? '*' : '')] ||= []).push([shape, color, pos, typeof size === 'number' ? [size, size, size] : size, rot]); return this; }
  g(j, shape, color, pos, size, rot) { return this.p(j, shape, color, pos, size, rot, true); }
  both(fn) { fn(-1, 'la', 'll'); fn(1, 'ra', 'rl'); return this; }
  build() {
    const out = [];
    for (const key in this.parts) {
      const P = [], C = [];
      for (const [shape, color, pos, size, rot] of this.parts[key]) {
        const g = SRC[shape].clone(); g.applyMatrix4(m4.compose(new THREE.Vector3(...pos), rot.length === 4 ? q4.set(...rot) : q4.setFromEuler(eu.set(...rot)), new THREE.Vector3(...size))); const a = g.attributes.position.array; col.set(color);
        for (let i = 0; i < a.length; i += 3) { P.push(a[i], a[i + 1], a[i + 2]); C.push(col.r, col.g, col.b); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
      out.push({ j: key.replace('*', ''), g, glow: key.endsWith('*') });
    }
    return out;
  }
}
/* ---- phần cơ thể dùng chung ---- */
function base(f, { skin = '#f2c39a', top, sleeve = top, hand = skin, pants = '#2f3a63', shoe = '#4a3426', belt, wide = 1 }) {
  f.p('body', 'box', top, [0, 1.6, 0], [1.1 * wide, 1.15, .62]); if (belt) f.p('body', 'box', belt, [0, 1.1, 0], [1.15 * wide, .17, .67]);
  return f.both((k, a, l) => { f.p(a, 'box', sleeve, [0, -.3, 0], [.42, .74, .5]).p(a, 'box', hand, [0, -.85, 0], [.4, .4, .46]).p(l, 'box', pants, [0, -.34, 0], [.5, .72, .56]).p(l, 'box', shoe, [0, -.85, .05], [.52, .34, .68]); });
}
function head(f, { skin = '#f2c39a', eye = '#241a2e', brow, mouth = '#b8604a', blush, angry = 0, w = .86 } = {}) {
  f.p('head', 'box', skin, [0, .42, 0], [w, .82, .8]);
  for (const k of [-1, 1]) { f.p('head', 'box', eye, [k * .2, .42, .4], [.15, .24, .03]).p('head', 'box', '#ffffff', [k * .2 + .03, .48, .42], [.05, .07, .02]); if (brow) f.p('head', 'box', brow, [k * .2, .62, .41], [.24, .06, .04], [0, 0, k * Math.abs(angry)]); if (blush) f.p('head', 'box', blush, [k * .32, .26, .4], [.14, .07, .02]); }
  if (mouth) f.p('head', 'box', mouth, [0, .18, .4], [.18, .05, .03]); return f;
}
const cap = (f, c, back = .66, side = .5) => { f.p('head', 'box', c, [0, .86, -.02], [.98, .26, .94]).p('head', 'box', c, [0, .52, -.4], [.98, back, .18]); for (const k of [-1, 1]) f.p('head', 'box', c, [k * .46, .6, -.08], [.11, side, .7]); return f; };
const bangs = (f, c) => { for (const [x, h, r] of [[-.3, .24, .15], [0, .3, 0], [.28, .2, -.15]]) f.p('head', 'box', c, [x, .76, .43], [.3, h, .1], [0, 0, r]); return f; };
const spikes = (f, c, n = 7, h = .5) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; f.p('head', 'pyr', c, [Math.cos(a) * .32, 1.05, Math.sin(a) * .3 - .05], [.36, h, .36], [Math.sin(a) * .6, 0, -Math.cos(a) * .6]); } return f.p('head', 'pyr', c, [0, 1.16, -.05], [.42, h * 1.1, .42]); };
const cape = (f, c, c2 = c, h = 1.9, w = 1.35) => f.p('body', 'box', c, [0, 2.15 - h / 2, -.42], [w, h, .09], [.1, 0, 0]).p('body', 'box', c2, [0, 2.17 - h, -.53], [w + .02, .12, .1], [.1, 0, 0]);
const skirt = (f, c, c2, h = .75) => f.p('body', 'box', c, [0, 1.02 - h / 2 + .1, 0], [1.24, h, .84]).p('body', 'box', c2, [0, 1.08 - h, 0], [1.28, .1, .88]);
const PI = Math.PI;

/* ---- 37 nhân vật ---- */
const MODEL = {
  1: phongLinh,
  2: thanAnh,
  3: thuyTrieu,
  4: vuThuat,
  5: coMoc,
  6: langThinh,
  7: bachHoa,
  8: laoThoiGian,
  9: lucSi,
  10: suongMu,
  11: loiQuyen,
  12: xoaSo,
  13: domDom,
  14: dauThan,
  15: ruNgu,
  16: huyenAm,
  17: tiHon,
  18: luuLy,
  19: hoiQuy,
  20: daDiep,
  21: keoNgot,
  22: khongLo,
  23: xuyenThau,
  24: cungThu,
  25: bongBong,
  26: tuyetSon,
  27: vangVong,
  28: xaKich,
  29: mongDu,
  30: baoCat,
  31: daNguyet,
  32: thaiDuong,
  33: songXa,
  34: diaChan,
  35: huKhong,
  36: hiVong,
  37: hoaThan,
};

const cache = new Map();
export function makeFigure(id, ghost) {
  if (!cache.has(id)) { const f = new Fig(); MODEL[id](f); cache.set(id, { parts: [...f.build(), ...(f.mem || []).map(p => ({ ...p, mem: 1 }))], scale: f.scale, joint: f.joint || JOINT }); }
  const { parts, scale, joint } = cache.get(id), root = new THREE.Group(), J = {}; root.scale.setScalar(scale * 1.12);
  for (const k in joint) { const [x, y, z, up = 'body'] = joint[k]; J[k] = new THREE.Group(); J[k].position.set(x, y, z); (k === 'body' ? root : J[up]).add(J[k]); }
  for (const p of parts) { const m = new THREE.Mesh(p.g, ghost || (p.glow ? THANG : p.mem ? MEM : THAN)); m.castShadow = !ghost; J[p.j].add(m); }
  if (id === 8 && !ghost) haoQuang8(J); if (id === 35 && !ghost) haoQuang35(J); if (id === 36 && !ghost) haoQuang36(J); if (id === 31 && !ghost) haoQuang31(J); if (id === 32 && !ghost) haoQuang32(J); if (id === 12 && !ghost) haoQuang12(J); if (id === 27 && !ghost) haoQuang27(J); if (id === 19 && !ghost) haoQuang19(J); if (id === 23 && !ghost) haoQuang23(J); if (id === 1 && !ghost) haoQuang1(J); if (id === 34 && !ghost) haoQuang34(J); if (id === 3 && !ghost) haoQuang3(J); if (id === 6 && !ghost) haoQuang6(J); if (id === 2 && !ghost) haoQuang2(J); if (id === 33 && !ghost) haoQuang33(J); if (id === 22 && !ghost) haoQuang22(J); if (id === 11 && !ghost) sang11(J);  if (id === 13 && !ghost) haoQuang13(J); if (id === 16 && !ghost) haoQuang16(J); if (id === 29 && !ghost) haoQuang29(J); if (id === 18 && !ghost) haoQuang18(J); if (id === 5 && !ghost) haoQuang5(J); if (id === 10 && !ghost) haoQuang10(J);  if (id === 15 && !ghost) haoQuang15(J); if (id === 25 && !ghost) haoQuang25(J); if (id === 14 && !ghost) haoQuang14(J); if (id === 30 && !ghost) haoQuang30(J); if (id === 26 && !ghost) haoQuang26(J); if (id === 20 && !ghost) haoQuang20(J); if (id === 7 && !ghost) haoQuang7(J); if (id === 37 && !ghost) haoQuang37(J);
  return { root, J };
}
// dáng đứng và động tác ra chiêu. a: 0..1 cường độ đòn, side: tay đang đánh
const PUNCH = new Set(), AIM = new Set([23, 25, 30]);
export function pose(J, id, t, a, side) {
  const s = Math.sin(t * 2.2 + id); J.body.position.y = s * .025; J.body.rotation.set(-a * .08, 0, 0); J.head.rotation.set(s * .03, Math.sin(t * .7 + id) * .12 * (1 - a), 0);
  let l = -s * .05, r = s * .05; if (PUNCH.has(id)) { l = side < 0 ? -a * 1.7 : -.35; r = side > 0 ? -a * 1.7 : -.35; J.body.rotation.y = -side * a * .35; } else if (id === 4) { l = -s * .04; r = s * .04; } else if (AIM.has(id)) { r = -.25 - a * 1.35; l -= a * .3; } else if (id === 24) { l = -a * 1.5; r = -a * 1.1; } else if (id === 5 || id === 10 || id === 32) { r = -a * 1.2; l = -a * 2.2; } else { l -= a * 2.3; r -= a * .9; }
  if (id === 34) { l = .06 + s * .03 - a * .5; r = -.95 - s * .04 - a * 1.1; J.halo.rotation.z = Math.sin(t * .5) * .12; J.rocks.position.y = Math.sin(t * 1.3) * .07 + a * .25; J.rocks.rotation.y = Math.sin(t * .6) * .07; bay34(J, t, a); J.cape.rotation.set(.06 + Math.sin(t * 1.4) * .04 + a * .12, 0, Math.sin(t * 1.1) * .03); } if (id === 2) { r = -1.0 - s * .04 - a * .3; l = .12 + s * .04 - a * 2.3; dang2(J, t, a); } if (id === 21) { r = -.35 - a * 1.5; l = .1 - a * 1.2; } if (id === 13) { r = -.7 - a * .8; l = -.1 - a * 2.2; }
  J.la.rotation.set(l, 0, -.05 - a * .12); J.ra.rotation.set(r, 0, .05 + a * .12); if (id === 13) { dang13(J, t, a); treo13(J); song13(J, t); } if (id === 16) { dang16(J, t, a); song16(J, t, a); } if (id === 8) { dang8(J, t); song8(J, t); } if (id === 31 || id === 32) { dangNN(J, t, id - 31); songNN(J, t, id - 31); } if (id === 35 || id === 36) { dangSS(J, t, id - 35); songSS(J, t, id - 35); } if (id === 20) { dang20(J, t); song20(J, t); } if (id === 7) { dang7(J, t); song7(J, t); } if (id === 3) { dang3(J, t); song3(J, t); } if (id === 6) { dang6(J, t); song6(J, t); } if (id === 26) { dang26(J, t); song26(J, t); } if (id === 30) { dang30(J, t); song30(J, t); } if (id === 14) { dang14(J, t); song14(t); } if (id === 25) { dang25(J, t); song25(J, t); } if (id === 15) { dang15(J, t); song15(J, t); } if (id === 17) dang17(J, t); if (id === 37) { dang37(J, t); song37(J, t); } if (id === 10) { dang10(J, t, a); song10(J, t, a); } if (id === 5) { dang5(J, t, a); song5(J, t, a); } if (id === 18) { dang18(J, t, a); song18(J, t, a); } if (id === 29) { dang29(J, t, a); song29(J, t, a); } if (id === 23) { dang23(J, t); song23(J, t); } if (id === 19) { dang19(J, t); song19(J, t); } if (id === 27) { dang27(J, t, a); song27(J, t); } if (id === 12) { dang12(J, t); song12(J, t); } if (id === 1) { dang1(J, t); song1(J, t); } if (id === 4) dang4(J, t); if (id === 9) dang9(J, t); if (id === 11) dang11(J, t, a, side); if (id === 22) { dang22(J, t); song22(J, t); } if (id === 33) dang33(J, t, a, side); if (id === 28) dang28(J, t); if (id === 24) { const g = Math.min(1, a * 1.6); J.la.rotation.set(-.22 + s * .03 - g * 1.3, 0, -.2 + g * .16); J.ra.rotation.set(-.05 - s * .04 - g * 1.25, 0, .1 - g * .75); J.bow.rotation.set(-J.la.rotation.x, .95 * (1 - g), .16 * (1 - g)); J.bow.position.y = -.92 + .24 * (1 - g); dang24(J, t, g); } if (id === 2) { J.ra.rotation.z = .6; J.la.rotation.z = -.32 + a * .5; J.sword.rotation.x = .72 - a * .5; } if (id === 34) { J.ra.rotation.z = .62; J.la.rotation.z = -.2 - a * .2; } if (id === 21) { dang21(J, t, a); J.ra.rotation.z = .42; J.la.rotation.z = -.5 - a * .5; J.spoon.rotation.set(-r + a * .9, 0, -.8); J.bl.rotation.set(Math.sin(t * 1.6) * .03, 0, Math.sin(t * 1.9) * .035 - a * .1); J.br.rotation.set(Math.sin(t * 1.6 + 1) * .03, 0, Math.sin(t * 1.9 + .8) * .035 + a * .1); } 
}
