// Model 3D dạng khối của 36 nhân vật. Mỗi nhân vật được ghép từ các khối đơn giản, gộp theo 6 khớp để nhẹ máy.
import * as THREE from 'three';
import { treo13 } from './vfx-den.js';
import { dang1 } from './vfx-gio.js';
import { dang4 } from './vfx-mua.js';
import { PARTS, PIVOT } from './phu-thuy-mua.js';
import { phongLinh, GUSTS } from './phong-linh.js';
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
import { haoQuang17, song17 } from './vfx-ti-hon.js';
import { suongMu, dang10 } from './suong-mu.js';
import { haoQuang10, song10 } from './vfx-suong-mu.js';
import { coMoc, MOC, dang5 } from './co-moc.js';
import { haoQuang5, song5 } from './vfx-co-moc.js';
import { guongSoi, GUONG_G, dang18 } from './guong-soi.js';
import { haoQuang18, song18 } from './vfx-guong-soi.js';
import { mongDu, MO, dang29 } from './mong-du.js';
import { haoQuang29, song29 } from './vfx-mong-du.js';
import { huyenAm, LUA, dang16 } from './huyen-am.js';
import { haoQuang16, dan16 } from './vfx-huyen-am.js';
import { lucSi, IRONS, dang9 } from './luc-si.js';
import { loiQuyen, VOLTS, sang11, dang11 } from './loi-quyen.js';
import { nguoiDa, STONES, sang22, dang22 } from './nguoi-da.js';
import { songXa, SNAKES, haoQuang33, dang33 } from './song-xa.js';
import { mayBong, CLOUDS } from './may-bong.js';
import { cungThu, LEAVES } from './cung-thu.js';
import { thanAnh, NIGHT, haoQuang2, dang2 } from './than-anh.js';
import { diaChan, CLOTHS, haoQuang34, bay34 } from './dia-chan.js';
import { keoNgot, CREAMS } from './keo-ngot.js';
import { domDom, FRILLS } from './dom-dom.js';

const SRC = {
  box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.IcosahedronGeometry(.5, 1), cyl: new THREE.CylinderGeometry(.5, .5, 1, 10), cone: new THREE.ConeGeometry(.5, 1, 10),
  pyr: new THREE.ConeGeometry(.6, 1, 4).rotateY(Math.PI / 4), octa: new THREE.OctahedronGeometry(.5), ring: new THREE.TorusGeometry(.5, .07, 6, 18), arc: new THREE.TorusGeometry(.5, .07, 6, 14, Math.PI),
};
Object.assign(SRC, FRILLS, GUSTS, CREAMS, CLOTHS, NIGHT, LEAVES, CLOUDS, SNAKES, STONES, VOLTS, IRONS, LUA, MO, GUONG_G, MOC); SRC.bell = new THREE.CylinderGeometry(.27, .5, 1, 16); SRC.cone2 = new THREE.ConeGeometry(.5, 1, 14); SRC.ball2 = new THREE.SphereGeometry(.5, 14, 10);
SRC.cylx = new THREE.CylinderGeometry(.5, .5, 1, 14).rotateZ(-Math.PI / 2);
for (const k in SRC) if (SRC[k].index) SRC[k] = SRC[k].toNonIndexed();
export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
// Thân nhân vật và quái đánh dấu chỗ mình chiếm trên màn hình, vòng sát đất (DUOI) thấy dấu thì không vẽ đè lên
const dau = m => Object.assign(m.clone(), { stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
export const THAN = dau(MAT), THANG = dau(GLOW);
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

/* ---- 36 nhân vật ---- */
const MODEL = {
  1: phongLinh,
  2: thanAnh,
  3: thuyTrieu,
  4: f => { f.joint = PIVOT; f.scale = .82 / 1.56; for (const [j, shape, c, x, y, z, w, h, d, ...q] of PARTS) f.p(j.replace('*', ''), shape, '#' + c, [x, y, z], [w, h, d], q, j.endsWith('*')); },
  5: coMoc,
  6: langThinh,
  7: bachHoa,
  8: f => { // robot đồng hồ cổ
    base(f, { top: '#b8863a', sleeve: '#8f6428', hand: '#e0b050', pants: '#5a4a6a', shoe: '#b8863a', wide: 1.2 }); f.p('body', 'cyl', '#5f3f1a', [0, 1.62, .33], [1, .12, 1], [PI / 2, 0, 0]).p('body', 'cyl', '#fff6e0', [0, 1.62, .37], [.84, .12, .84], [PI / 2, 0, 0]).p('body', 'box', '#24304f', [0, 1.75, .45], [.06, .3, .03]).p('body', 'box', '#24304f', [.1, 1.62, .45], [.24, .06, .03]); for (let i = 0; i < 4; i++) f.p('body', 'box', '#24304f', [Math.cos(i * PI / 2) * .33, 1.62 + Math.sin(i * PI / 2) * .33, .44], .07);
    f.p('head', 'box', '#d9a648', [0, .42, 0], [.95, .8, .8]).p('head', 'box', '#ffffff', [0, .2, .44], [.5, .13, .1]); for (const k of [-1, 1]) f.g('head', 'cyl', '#8fe0ff', [k * .22, .5, .42], [.26, .08, .26], [PI / 2, 0, 0]).p('head', 'box', '#ffffff', [k * .32, .14, .44], [.2, .12, .1], [0, 0, k * .5]).p('head', 'cyl', '#8f6428', [k * .53, .42, 0], [.3, .14, .3], [0, 0, PI / 2]);
    f.p('head', 'cyl', '#3a3050', [0, .9, 0], [1.3, .08, 1.3]).p('head', 'cyl', '#3a3050', [0, 1.2, 0], [.8, .6, .8]).p('head', 'cyl', '#5f8dff', [0, 1, 0], [.84, .14, .84]).p('body', 'cyl', '#e0b050', [0, 1.65, -.48], [1.5, .16, 1.5], [PI / 2, 0, 0]).p('body', 'cyl', '#5f3f1a', [0, 1.65, -.57], [.5, .1, .5], [PI / 2, 0, 0]); for (let i = 0; i < 8; i++) { const a = i * PI / 4; f.p('body', 'box', '#e0b050', [Math.cos(a) * .8, 1.65 + Math.sin(a) * .8, -.48], [.26, .22, .15], [0, 0, a]); } },
  9: lucSi,
  10: suongMu,
  11: loiQuyen,
  12: f => { // cục tẩy sống
    base(f, { top: '#f4f0ff', hand: '#ffffff', pants: '#4a3c78', shoe: '#2f2650', belt: '#b06bff' }); f.p('head', 'box', '#ff8fb0', [0, .95, 0], [1.2, .5, .95]).p('head', 'box', '#5f6fd8', [0, .55, 0], [1.24, .4, .99]).p('head', 'box', '#ffffff', [0, .2, 0], [1.2, .5, .95]).p('head', 'box', '#ffffff', [0, .55, .5], [1.25, .1, .02]); for (const k of [-1, 1]) f.p('head', 'box', '#241a2e', [k * .26, .3, .49], [.15, .24, .03]).p('head', 'box', '#ff9a9a', [k * .44, .12, .49], [.16, .08, .02]); f.p('head', 'box', '#241a2e', [0, .14, .49], [.2, .05, .02]);
    f.p('body', 'box', '#b06bff', [0, 1.95, .34], [.36, .18, .08]).p('body', 'box', '#8a45e0', [0, 1.95, .37], [.12, .2, .08]).p('body', 'cyl', '#ffc94f', [0, 1.8, -.48], [.36, 1.9, .36], [0, 0, .6]).p('body', 'cone', '#f2d3a0', [-.68, 2.78, -.48], [.36, .4, .36], [0, 0, .6]).p('body', 'cyl', '#ff8fb0', [.58, .95, -.48], [.36, .2, .36], [0, 0, .6]); },
  13: domDom,
  14: dauThan,
  15: ruNgu,
  16: huyenAm,
  17: tiHon,
  18: guongSoi,
  19: f => { // người đầu tivi tua ngược
    base(f, { top: '#8a6f4a', sleeve: '#8a6f4a', pants: '#3f3a4a', shoe: '#2a2630', belt: '#5b472c' }); f.p('body', 'box', '#8a6f4a', [0, .78, -.05], [1.2, .7, .72]).p('body', 'box', '#f4f0ff', [0, 1.85, .32], [.36, .56, .02]).p('body', 'box', '#a13d4a', [0, 1.8, .34], [.13, .5, .02]); f.p('head', 'box', '#6a4f8c', [0, .55, 0], [1.4, 1.12, .95]).p('head', 'box', '#2a2040', [-.12, .56, .48], [1, .84, .04]).g('head', 'box', '#b8a0ff', [-.12, .56, .5], [.9, .74, .02]);
    for (const x of [-.32, .02]) f.p('head', 'box', '#ffffff', [x, .66, .52], [.34, .1, .02], [0, 0, .7]).p('head', 'box', '#ffffff', [x, .46, .52], [.34, .1, .02], [0, 0, -.7]); f.p('head', 'cyl', '#ffc94f', [.55, .76, .5], [.18, .1, .18], [PI / 2, 0, 0]).p('head', 'cyl', '#ffc94f', [.55, .48, .5], [.18, .1, .18], [PI / 2, 0, 0]); for (const k of [-1, 1]) f.p('head', 'box', '#c4c0d0', [k * .3, 1.45, 0], [.05, .8, .05], [0, 0, -k * .5]).p('head', 'ball', '#ff6f91', [k * .5, 1.84, 0], .18).p('body', 'cyl', '#2a2630', [k * .3, 1.65, -.42], [.56, .22, .56], [PI / 2, 0, 0]).p('body', 'cyl', '#e8e2ff', [k * .3, 1.65, -.54], [.26, .06, .26], [PI / 2, 0, 0]); },
  20: daDiep,
  21: keoNgot,
  22: nguoiDa,
  23: f => { // xạ thủ không gian
    base(f, { top: '#f4f0fa', sleeve: '#f4f0fa', hand: '#7a4a9c', pants: '#7a4a9c', shoe: '#f4f0fa', belt: '#e07aff' }); f.p('head', 'box', '#f4f0fa', [0, .46, 0], [1.04, .98, .98]).g('head', 'box', '#ff8af0', [0, .5, .46], [.86, .3, .1]).p('head', 'box', '#7a4a9c', [0, 1, 0], [.2, .16, .96]); for (const k of [-1, 1]) f.p('head', 'box', '#7a4a9c', [k * .56, .5, 0], [.12, .4, .4]).g('body', 'box', '#ff8af0', [k * .28, 1.7, .32], [.3, .08, .03], [0, 0, k * .5]).p('body', 'cyl', '#c9bfe0', [k * .28, 1.6, -.5], [.4, .9, .4]).g('body', 'cone', '#ff8af0', [k * .28, 1, -.5], [.3, .4, .3], [PI, 0, 0]);
    f.p('ra', 'box', '#7a4a9c', [0, -.75, .1], [.66, .8, .74]).p('ra', 'cyl', '#c9bfe0', [0, -.85, .8], [.5, 1.2, .5], [PI / 2, 0, 0]).g('ra', 'cyl', '#ffc8ff', [0, -.85, 1.42], [.36, .06, .36], [PI / 2, 0, 0]).g('ra', 'ring', '#ff8af0', [0, -.85, .8], [.62, .62, 1.2]).p('ra', 'cyl', '#7a4a9c', [0, -.85, 1.3], [.6, .16, .6], [PI / 2, 0, 0]); },
  24: cungThu,
  25: bongBong,
  26: tuyetSon,
  27: f => { // rocker mang loa
    base(f, { top: '#2a2a3c', sleeve: '#2a2a3c', pants: '#3f5fa8', shoe: '#1a1a26', belt: '#c4d2e4' }); head(f, { eye: '#24407a', brow: '#3f7fff', angry: -.3 }); f.p('head', 'box', '#2a2a3c', [0, .55, -.38], [.88, .6, .1]); for (let i = 0; i < 6; i++) f.p('head', 'pyr', i % 2 ? '#7ab8ff' : '#3f7fff', [0, 1.12 - Math.max(0, i - 3) * .22, .36 - i * .2], [.26, .75, .3], [.25 - i * .32, 0, 0]); f.p('body', 'box', '#ffffff', [0, 1.65, .32], [.44, 1.05, .02]).g('body', 'box', '#7ab8ff', [0, 1.7, .34], [.2, .34, .02], [0, 0, .6]);
    for (const k of [-1, 1]) { f.p('body', 'box', '#1a1a26', [k * .55, 2.1, -.62], [.95, 1.5, .55]); for (const [y, s] of [[2.45, .44], [1.8, .7]]) for (const z of [-.33, -.91]) f.p('body', 'cyl', '#5a6a8c', [k * .55, y, z], [s, .06, s], [PI / 2, 0, 0]).g('body', 'cyl', '#7ab8ff', [k * .55, y, z + (z > -.5 ? .02 : -.02)], [s * .45, .07, s * .45], [PI / 2, 0, 0]); }
    f.p('ra', 'cyl', '#1a1a26', [0, -.9, .35], [.2, .6, .2], [PI / 2, 0, 0]).p('ra', 'ball', '#c4d2e4', [0, -.9, .75], .38); },
  28: mayBong,
  29: mongDu,
  30: baoCat,
  31: f => { // bá tước bóng đêm
    base(f, { skin: '#d8d0e8', top: '#2a1a44', sleeve: '#1c1030', hand: '#f4f0ff', pants: '#1c1030', shoe: '#0e0818', belt: '#c8a0ff' }); head(f, { skin: '#d8d0e8', eye: '#a01f4a', brow: '#c9c4dc', angry: -.3, mouth: '#7a3a5a' }); cap(f, '#dcd8ec', .9); for (const k of [-1, 1]) f.p('head', 'box', '#dcd8ec', [k * .3, .74, .43], [.34, .3, .1], [0, 0, k * .4]).p('body', 'box', '#5b2a9c', [k * .55, 2.6, -.2], [.16, 1, .8], [0, 0, -k * .25]).p('body', 'box', '#ffffff', [k * .14, 1.95, .34], [.24, .24, .06], [0, 0, k * .6]);
    f.p('body', 'box', '#5b2a9c', [0, 2.6, -.55], [1.3, 1, .12]); cape(f, '#1c1030', '#8a5cff', 2, 1.6); f.p('body', 'box', '#8a5cff', [0, 1.6, .33], [.1, .9, .02]).g('body', 'octa', '#ff5b8a', [0, 1.95, .4], .2); f.p('ra', 'box', '#3a2a5c', [0, -.4, .3], [.12, 2.9, .12]).g('ra', 'arc', '#e4d4ff', [0, 1.5, .3], [1.1, 1.1, 2], [0, 0, PI * .75]).g('ra', 'ball', '#8a5cff', [0, 1.5, .3], .36); },
  32: f => { // chiến binh mặt trời, mũ lông chim Đông Sơn
    base(f, { skin: '#c98a5c', top: '#c98a5c', sleeve: '#c98a5c', hand: '#c98a5c', pants: '#b8402f', shoe: '#e0a030', belt: '#ffd23e' }); head(f, { skin: '#c98a5c', eye: '#5a2a0a', brow: '#241a2e', angry: -.2 }); cap(f, '#241a2e', .7); f.p('head', 'box', '#ffc93d', [0, .84, .02], [1.04, .2, 1]); for (let i = 0; i < 7; i++) { const a = (i - 3) * .32; f.p('head', 'box', i % 2 ? '#ffffff' : '#ff8a3c', [Math.sin(a) * .85, .85 + Math.cos(a) * .75, -.1], [.2, .95, .07], [0, 0, -a]); }
    f.p('body', 'box', '#ffc93d', [0, 1.95, 0], [1.2, .42, .7]).g('body', 'octa', '#ff6a3c', [0, 1.9, .38], .26).p('body', 'box', '#ffc93d', [0, .75, .34], [.46, .7, .06]).p('body', 'box', '#ffc93d', [0, .75, -.34], [.46, .7, .06]).p('body', 'cyl', '#d9962a', [0, 1.75, -.5], [1.9, .12, 1.9], [PI / 2, 0, 0]).g('body', 'cyl', '#ffe88a', [0, 1.75, -.57], [.6, .06, .6], [PI / 2, 0, 0]).p('body', 'ring', '#ffe88a', [0, 1.75, -.57], [1.5, 1.5, .8]); for (let i = 0; i < 10; i++) { const a = i * PI / 5; f.g('body', 'pyr', '#ffc93d', [Math.cos(a) * 1.08, 1.75 + Math.sin(a) * 1.08, -.5], [.3, .42, .12], [0, 0, a - PI / 2]).g('body', 'box', '#ffe88a', [Math.cos(a) * .48, 1.75 + Math.sin(a) * .48, -.57], [.3, .07, .04], [0, 0, a]); }
    f.both((k, a) => f.p(a, 'box', '#ffc93d', [0, -.55, 0], [.48, .2, .56]).p(a, 'box', '#ffc93d', [k * .05, .05, 0], [.56, .22, .62])); f.p('ra', 'box', '#6b4428', [0, -.6, .3], [.11, 2.6, .11]).p('ra', 'octa', '#ffc93d', [0, .95, .3], [.34, .9, .16]); },
  33: songXa,
  34: diaChan,
  35: f => { // phi hành gia hư không
    base(f, { top: '#241238', sleeve: '#1a0c2a', hand: '#a13dff', pants: '#1a0c2a', shoe: '#3a1c5c', belt: '#a13dff' }); f.p('head', 'ball', '#3a1c5c', [0, .52, -.05], [1.4, 1.35, 1.3]).p('head', 'ball', '#07030f', [0, .54, .12], [1.2, 1.15, 1.15]); [[-.25, .75, .6], [.2, .62, .66], [.05, .32, .66], [-.3, .4, .6], [.36, .84, .5], [.38, .36, .55]].forEach((p, i) => f.g('head', 'octa', i % 2 ? '#ffffff' : '#d9a8ff', p, i < 2 ? .16 : .1)); f.g('head', 'ring', '#a13dff', [0, .54, .1], [2, 2, .7], [PI / 2 - .3, .2, 0]).g('head', 'ring', '#e0b0ff', [0, .54, .1], [1.65, 1.65, .5], [PI / 2 - .3, .2, 0]);
    f.g('body', 'cyl', '#a13dff', [0, 1.7, .32], [.56, .06, .56], [PI / 2, 0, 0]).p('body', 'cyl', '#07030f', [0, 1.7, .34], [.4, .08, .4], [PI / 2, 0, 0]).p('body', 'box', '#3a1c5c', [0, 1.65, -.52], [.95, 1.1, .44]); for (const k of [-1, 1]) f.g('body', 'box', '#a13dff', [k * .28, 1.65, -.75], [.1, .8, .03]).g('body', 'box', '#d9a8ff', [k * 1.25, 2.7, -.2], .26, [.6, .6, 0]).g('body', 'box', '#a13dff', [k * 1.35, 1, .3], .18, [.4, .9, 0]); },
  36: f => { // cô gái cầm đèn ông sao
    base(f, { top: '#ff9ac4', sleeve: '#ffb3d3', pants: '#fffdf6', shoe: '#e0709a' }); head(f, { eye: '#6a2f4a', brow: '#3a2430', blush: '#ff8aa8' }); cap(f, '#3a2430', .8); bangs(f, '#3a2430'); f.p('head', 'ring', '#ffd75e', [0, .92, -.02], [1.3, 1.3, 2.6], [PI / 2 - .15, 0, 0]).p('head', 'ring', '#ff7aae', [0, 1.02, -.04], [1.15, 1.15, 2.2], [PI / 2 - .15, 0, 0]).p('body', 'box', '#ff9ac4', [0, .7, .32], [.9, 1, .07]).p('body', 'box', '#ff9ac4', [0, .7, -.34], [.9, 1, .07]).p('body', 'box', '#ffd75e', [0, .24, .32], [.92, .1, .09]).p('body', 'box', '#ffd75e', [0, .24, -.34], [.92, .1, .09]).p('body', 'box', '#ffd75e', [0, 2.2, 0], [.7, .14, .66]);
    [[.25, 1.8], [-.2, 1.5], [.2, .9], [-.15, .55]].forEach(([x, y]) => f.p('body', 'octa', '#fff3c4', [x, y, .37], [.2, .2, .05])); f.p('body', 'box', '#ff7aae', [0, 1.35, -.4], [.8, .34, .1]).p('body', 'box', '#ff7aae', [.2, .9, -.42], [.22, .8, .07], [0, 0, .15]).p('body', 'box', '#ff7aae', [-.2, .9, -.42], [.22, .8, .07], [0, 0, -.15]);
    f.p('ra', 'box', '#a8743a', [0, -.2, .35], [.09, 2, .09]); for (let i = 0; i < 5; i++) { const a = PI / 2 + i * 1.2566; f.g('ra', 'pyr', '#ff4f5e', [Math.cos(a) * .42, 1.3 + Math.sin(a) * .42, .35], [.46, .62, .16], [0, 0, a - PI / 2]); } f.g('ra', 'cyl', '#ffe98a', [0, 1.3, .35], [.56, .2, .56], [PI / 2, 0, 0]).p('ra', 'ring', '#ffd75e', [0, 1.3, .35], [1.7, 1.7, .6]); },
};

const cache = new Map();
export function makeFigure(id, ghost) {
  if (!cache.has(id)) { const f = new Fig(); MODEL[id](f); cache.set(id, { parts: f.build(), scale: f.scale, joint: f.joint || JOINT }); }
  const { parts, scale, joint } = cache.get(id), root = new THREE.Group(), J = {}; root.scale.setScalar(scale * 1.12);
  for (const k in joint) { const [x, y, z, up = 'body'] = joint[k]; J[k] = new THREE.Group(); J[k].position.set(x, y, z); (k === 'body' ? root : J[up]).add(J[k]); }
  for (const p of parts) { const m = new THREE.Mesh(p.g, ghost || (p.glow ? THANG : THAN)); m.castShadow = !ghost; J[p.j].add(m); }
  if (id === 34 && !ghost) haoQuang34(J); if (id === 3 && !ghost) haoQuang3(J); if (id === 6 && !ghost) haoQuang6(J); if (id === 2 && !ghost) haoQuang2(J); if (id === 33 && !ghost) haoQuang33(J); if (id === 22 && !ghost) sang22(J); if (id === 11 && !ghost) sang11(J); if (id === 16 && !ghost) haoQuang16(J); if (id === 29 && !ghost) haoQuang29(J); if (id === 18 && !ghost) haoQuang18(J); if (id === 5 && !ghost) haoQuang5(J); if (id === 10 && !ghost) haoQuang10(J); if (id === 17 && !ghost) haoQuang17(J); if (id === 15 && !ghost) haoQuang15(J); if (id === 25 && !ghost) haoQuang25(J); if (id === 14 && !ghost) haoQuang14(J); if (id === 30 && !ghost) haoQuang30(J); if (id === 26 && !ghost) haoQuang26(J); if (id === 20 && !ghost) haoQuang20(J); if (id === 7 && !ghost) haoQuang7(J);
  return { root, J };
}
// dáng đứng và động tác ra chiêu. a: 0..1 cường độ đòn, side: tay đang đánh
const PUNCH = new Set(), AIM = new Set([23, 25, 30]);
export function pose(J, id, t, a, side) {
  const s = Math.sin(t * 2.2 + id); J.body.position.y = s * .025; J.body.rotation.set(-a * .08, 0, 0); J.head.rotation.set(s * .03, Math.sin(t * .7 + id) * .12 * (1 - a), 0);
  let l = -s * .05, r = s * .05; if (PUNCH.has(id)) { l = side < 0 ? -a * 1.7 : -.35; r = side > 0 ? -a * 1.7 : -.35; J.body.rotation.y = -side * a * .35; } else if (id === 4) { l = -s * .04; r = s * .04; } else if (AIM.has(id)) { r = -.25 - a * 1.35; l -= a * .3; } else if (id === 24) { l = -a * 1.5; r = -a * 1.1; } else if (id === 5 || id === 10 || id === 32) { r = -a * 1.2; l = -a * 2.2; } else { l -= a * 2.3; r -= a * .9; }
  if (id === 34) { l = .06 + s * .03 - a * .5; r = -.95 - s * .04 - a * 1.1; J.halo.rotation.z = Math.sin(t * .5) * .12; J.rocks.position.y = Math.sin(t * 1.3) * .07 + a * .25; J.rocks.rotation.y = Math.sin(t * .6) * .07; bay34(J, t, a); J.cape.rotation.set(.06 + Math.sin(t * 1.4) * .04 + a * .12, 0, Math.sin(t * 1.1) * .03); } if (id === 2) { r = -1.0 - s * .04 - a * .3; l = .12 + s * .04 - a * 2.3; dang2(J, t, a); } if (id === 21) { r = -.35 - a * 1.5; l = .1 - a * 1.2; } if (id === 13) { r = -.7 - a * .8; l = -.1 - a * 2.2; }
  if (id === 1) { J.body.position.y = 1.05 + Math.sin(t * 1.6) * .14; J.body.rotation.x = .05 + a * .1; l = -.62; r = -1.12; J.gust.rotation.y = -t * 4; J.coil.rotation.set(Math.sin(t * 1.2) * .025, Math.sin(t * .9) * .07 + a * .5, Math.sin(t * 1.5) * .025); J.coil.position.y = Math.sin(t * 1.8) * .03; J.ll.rotation.x = .16 + Math.sin(t * 1.1) * .08; J.rl.rotation.x = .42 - Math.sin(t * 1.1) * .08; }
  J.la.rotation.set(l, 0, -.05 - a * .12); J.ra.rotation.set(r, 0, .05 + a * .12); if (id === 13) treo13(J); if (id === 16) { dang16(J, t, a); dan16(J, t, a); } if (id === 20) { dang20(J, t); song20(J, t); } if (id === 7) { dang7(J, t); song7(J, t); } if (id === 3) { dang3(J, t); song3(J, t); } if (id === 6) { dang6(J, t); song6(J, t); } if (id === 26) { dang26(J, t); song26(J, t); } if (id === 30) { dang30(J, t); song30(J, t); } if (id === 14) { dang14(J, t); song14(t); } if (id === 25) { dang25(J, t); song25(J, t); } if (id === 15) { dang15(J, t); song15(J, t); } if (id === 17) { dang17(J, t, a); song17(J, t, a); } if (id === 10) { dang10(J, t, a); song10(J, t, a); } if (id === 5) { dang5(J, t, a); song5(J, t, a); } if (id === 18) { dang18(J, t, a); song18(J, t, a); } if (id === 29) { dang29(J, t, a); song29(J, t, a); } if (id === 1) dang1(J, side); if (id === 4) dang4(J); if (id === 9) dang9(J, t); if (id === 11) dang11(J, t, a, side); if (id === 22) dang22(J, t, a); if (id === 33) dang33(J, t, a, side); if (id === 28) { const z = Math.floor(t * 9), w = (t * .55) % 1, fl = w < .3 ? w / .3 : 0; J.la.rotation.set(-1.0 - s * .03 - a * .2, 0, -.2); J.ra.rotation.set(-.35 - s * .04 - a * 2.0, 0, .32 - a * .3); J.book.position.y = 1.72 + Math.sin(t * 2) * .05 + a * .22; J.book.rotation.set(.5 - a * .2, .18, Math.sin(t * 1.3) * .04); J.pl.rotation.z = -.2 - fl * 2.74; J.pr.rotation.z = .2 + Math.min(.3, a * .3); J.arc.rotation.y = z % 2 * Math.PI; J.arc.rotation.x = -.35; J.arc.scale.y = .8 + z * 7 % 5 * .1 + a * .8; J.spark.rotation.set(z * 1.3, z * 2.1, 0); J.cape.rotation.x = .04 + Math.sin(t * 1.5) * .04 + a * .15; } if (id === 24) { const g = Math.min(1, a * 1.6); J.la.rotation.set(-.22 + s * .03 - g * 1.3, 0, -.2 + g * .16); J.ra.rotation.set(-.05 - s * .04 - g * 1.25, 0, .1 - g * .75); J.bow.rotation.set(-J.la.rotation.x, .95 * (1 - g), .16 * (1 - g)); J.bow.position.y = -.92 + .24 * (1 - g); J.cape.rotation.x = .05 + Math.sin(t * 1.4) * .035 + g * .1; } if (id === 2) { J.ra.rotation.z = .6; J.la.rotation.z = -.32 + a * .5; J.sword.rotation.x = .72 - a * .5; } if (id === 34) { J.ra.rotation.z = .62; J.la.rotation.z = -.2 - a * .2; } if (id === 21) { J.ra.rotation.z = .42; J.la.rotation.z = -.5 - a * .5; J.spoon.rotation.set(-r + a * .9, 0, -.8); J.bl.rotation.set(Math.sin(t * 1.6) * .03, 0, Math.sin(t * 1.9) * .035 - a * .1); J.br.rotation.set(Math.sin(t * 1.6 + 1) * .03, 0, Math.sin(t * 1.9 + .8) * .035 + a * .1); } if (id === 1) { J.ra.rotation.z = -.5 + a * 1.9; J.la.rotation.z = .62 - a * 1.4; } if (id === 13) { J.la.rotation.z = -.55 - a * .4; J.ra.rotation.z = .28 + s * .03; }
}
