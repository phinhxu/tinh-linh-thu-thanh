// Dựng cảnh 3D cho từng thế giới: địa hình, bầu trời, đường đi, cây cối, công trình.
import * as THREE from 'three';
import { HALF_W, HALF_H, PATH_W, random } from './sim.js';
import { buildForest } from './forest.js';
import { Fig, MAT, GLOW } from './models.js';
import { makeMonster } from './monsters.js';

export let WALK_W = 74, WALK_H = 58;         // vùng người chơi đi được, rộng hơn vùng đặt nhân vật
const mats = new Map(), PI = Math.PI;
export const lam = (c, flat) => { const k = c + (flat ? 'f' : ''); if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color: c, flatShading: !!flat })); return mats.get(k); };
export const BOX = new THREE.BoxGeometry(1, 1, 1);

let flat = false, level = false, blocks = [];                              // tiệm bánh nằm trong nhà nên nền phẳng
export function height(x, z) {
  const d = level ? 0 : Math.max(Math.abs(x) - HALF_W - 5, Math.abs(z) - HALF_H - 5, 0); if (!d) return 0;
  const n = .55 + .3 * Math.sin(x * .11 + 1) * Math.cos(z * .13) + .25 * Math.sin(x * .05 - z * .07);
  return Math.min(34, d * d * .012 * n + d * .1 * n);
}
const circle = (n, r, fn, o = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + o; fn(Math.cos(a) * r, Math.sin(a) * r, a, i); } };

/* ---- vật trang trí nhỏ. view, lo, hi: khối che tầm nhìn; r: bán kính chắn đường; w: tần suất ---- */
const PROPS = {
  forest: [
    { w: 5, r: .7, view: 1.8, lo: 1.9, hi: 5.3, make: f => f.p('body', 'box', '#80583c', [0, 1.2, 0], [.55, 2.4, .55]).p('body', 'box', '#3f9560', [0, 3, 0], [2.7, 1.9, 2.7]).p('body', 'box', '#4fa86c', [0, 4.4, 0], [1.7, 1.4, 1.7]) },
    { w: 5, r: .7, view: 1.5, lo: 1.1, hi: 5.6, make: f => { f.p('body', 'cyl', '#6b4729', [0, .8, 0], [.6, 1.7, .6]); [[2, 2.9, 1.7], [3.1, 2.3, 1.6], [4.2, 1.6, 1.6]].forEach(([y, s, h], i) => f.p('body', 'cone', i % 2 ? '#3a8a58' : '#2f7a4c', [0, y, 0], [s, h, s])); } },
    { w: 2, r: .8, view: 1.6, lo: 1.9, hi: 5, make: f => { f.p('body', 'cyl', '#8a5f38', [0, 1.2, 0], [.6, 2.4, .6]); [[0, 3.3, 0, 2.6, '#7fc04a'], [.9, 2.9, .3, 1.7, '#6fb03f'], [-.8, 3, -.3, 1.8, '#8fd05a'], [.1, 4.2, 0, 1.6, '#9ade64']].forEach(([x, y, z, s, c]) => f.p('body', 'ball', c, [x, y, z], s)); [[.7, 3.9, .9], [-.9, 3.4, .7], [1.2, 3, -.5]].forEach(p => f.p('body', 'ball', '#ef5a4a', p, .3)); } },
    { w: 2, r: .6, view: 1.5, lo: 1.2, hi: 2.9, make: f => { f.p('body', 'cyl', '#fff0dc', [0, .9, 0], [.6, 1.8, .6]).p('body', 'ball', '#e8604f', [0, 2, 0], [2.4, 1.4, 2.4]).p('body', 'cyl', '#ffe4cc', [0, 1.72, 0], [2, .14, 2]); circle(6, .8, (x, z) => f.p('body', 'ball', '#ffffff', [x, 2.42, z], .36)); f.p('body', 'cyl', '#fff0dc', [.9, .35, .5], [.24, .7, .24]).p('body', 'ball', '#ffb04a', [.9, .8, .5], [.9, .5, .9]); } },
    { w: 2, rock: 1, r: 1.2, hi: 1.4, make: f => f.p('body', 'ball', '#9aa0a8', [0, .5, 0], [1.8, 1.3, 1.6]).p('body', 'ball', '#b0b6bc', [.6, .3, .5], [.9, .7, .8]).p('body', 'box', '#6fb85e', [-.1, 1.08, 0], [.9, .14, .8]) },
  ],
  ocean: [
    { w: 4, r: .8, view: 1.5, lo: .4, hi: 4.3, make: f => { f.p('body', 'cyl', '#ff6f7a', [0, .9, 0], [.6, 1.8, .6]); circle(5, .75, (x, z, a, i) => f.p('body', 'cyl', '#ff6f7a', [x, 2 + i * .15, z], [.36, 1.6, .36], [Math.sin(a) * .6, 0, -Math.cos(a) * .6]).p('body', 'ball', '#ffb0a8', [x * 1.7, 2.8 + i * .15, z * 1.7], .5)); f.p('body', 'cyl', '#ff8f90', [0, 2.6, 0], [.36, 1.8, .36]).p('body', 'ball', '#ffb0a8', [0, 3.6, 0], .55); } },
    { w: 3, r: .8, view: 1.6, lo: .4, hi: 4, make: f => { f.p('body', 'box', '#a05ad8', [0, .7, 0], [.5, 1.4, .3]); [[0, 2.4, 2.8, 2.2, '#b878ec'], [-.9, 3.4, 1.1, 1, '#c88cf4'], [.9, 3.5, 1.2, 1.1, '#c88cf4'], [0, 3.8, .9, .9, '#d8a4fa']].forEach(([x, y, w, h, c]) => f.p('body', 'box', c, [x, y, 0], [w, h, .28])); } },
    { w: 5, r: .5, view: .9, lo: .2, hi: 5.4, make: f => { [[0, 0, 5, '#2fa06a'], [.5, .3, 3.8, '#46b87c'], [-.45, .25, 4.3, '#268a5a'], [.1, -.5, 3.2, '#5cc88c']].forEach(([x, z, h, c], i) => { for (let j = 0; j < 5; j++) f.p('body', 'box', c, [x + (j % 2 ? .16 : -.16), h * (j + .5) / 5, z], [.42 - j * .05, h / 5 + .1, .14], [0, i, j % 2 ? .22 : -.22]); }); } },
    { w: 2, r: 1, hi: 1.3, rock: 1, make: f => { f.p('body', 'ball', '#ffc4a0', [0, .45, 0], [2, .9, 1.8]).p('body', 'ball', '#ff9f8a', [0, .7, -.35], [2, 1.3, .8], [-.5, 0, 0]).g('body', 'ball', '#fffaf0', [0, .75, .35], .6); } },
    { w: 3, rock: 1, r: 1.2, hi: 1.5, make: f => { f.p('body', 'ball', '#5f7f94', [0, .55, 0], [1.9, 1.5, 1.7]).p('body', 'ball', '#7796a8', [.7, .3, .4], [.9, .7, .9]); for (let i = 0; i < 5; i++) f.p('body', 'pyr', '#ff9a4a', [-.9, .2, .75], [.24, .7, .14], [0, 0, i * 1.257]); } },
  ],
  bakery: [
    { w: 4, r: .6, view: 1.4, lo: 2, hi: 5.2, make: f => { f.p('body', 'cyl', '#fff6ee', [0, 1.6, 0], [.3, 3.2, .3]).p('body', 'cyl', '#ff6f9a', [0, 3.8, 0], [2.7, .5, 2.7], [PI / 2, 0, 0]).p('body', 'box', '#ffd23e', [0, 2.4, 0], [.9, .34, .3]); for (const z of [-.24, .24]) for (const s of [2.1, 1.3, .5]) f.p('body', 'ring', '#ffffff', [0, 3.8, z], [s, s, 1.2]); } },
    { w: 4, r: 1.1, view: 1.5, lo: 0, hi: 3.7, make: f => { f.p('body', 'cyl', '#6fd0e8', [0, .75, 0], [2, 1.5, 2]); circle(12, 1, (x, z) => f.p('body', 'box', '#4fb0c8', [x, .75, z], [.16, 1.5, .16])); f.p('body', 'ball', '#fff0f6', [0, 1.7, 0], [2.6, 1.2, 2.6]).p('body', 'ball', '#ffd0e4', [0, 2.3, 0], [1.9, 1.1, 1.9]).p('body', 'ball', '#fff0f6', [0, 2.9, 0], [1.1, .9, 1.1]).p('body', 'ball', '#ef3f4f', [0, 3.4, 0], .55); circle(7, .95, (x, z, a, i) => f.p('body', 'box', ['#ffd23e', '#6fd8ff', '#8fe0a0'][i % 3], [x, 2.15, z], [.3, .1, .1], [0, a, .4])); } },
    { w: 3, r: 1.1, view: 1.3, lo: 0, hi: 3.9, make: f => f.p('body', 'box', '#ffffff', [0, 1.4, 0], [1.7, 2.8, 1.7]).p('body', 'box', '#6fb0ff', [0, 1, 0], [1.74, .8, 1.74]).p('body', 'box', '#ffffff', [0, 3, .3], [1.7, 1.1, .1], [-.75, 0, 0]).p('body', 'box', '#ffffff', [0, 3, -.3], [1.7, 1.1, .1], [.75, 0, 0]).p('body', 'box', '#6fb0ff', [0, 3.5, 0], [1.7, .5, .16]).p('body', 'box', '#ffffff', [0, 1.9, .87], [.7, .7, .04]) },
    { w: 3, r: 1, view: 1.2, lo: 0, hi: 2.9, make: f => { f.p('body', 'box', '#e8d4b0', [0, 1.1, 0], [1.9, 2.2, 1.4]).p('body', 'box', '#d8c098', [0, 2.35, 0], [1.4, .4, .9]).p('body', 'ball', '#ffffff', [0, 2.6, 0], [1.2, .5, .8]).p('body', 'box', '#c8553c', [0, 1.2, .72], [1, .8, .04]).p('body', 'ball', '#ffffff', [1.2, .15, .6], [1.1, .4, 1]); } },
    { w: 3, rock: 1, r: 1.1, hi: 1.6, make: f => ['#ff9ab8', '#8fe0c0', '#ffd98a'].forEach((c, i) => { f.p('body', 'cyl', c, [i * .1, .24 + i * .55, 0], [1.7, .2, 1.7]).p('body', 'cyl', '#ffffff', [i * .1, .39 + i * .55, 0], [1.5, .14, 1.5]).p('body', 'cyl', c, [i * .1, .53 + i * .55, 0], [1.7, .2, 1.7]); }) },
    { w: 2, rock: 1, r: 1.2, hi: 1.2, make: f => [-.8, -.4, 0, .4, .8].forEach((x, i) => f.p('body', 'ball', i % 2 ? '#d98f3c' : '#e8a850', [x, .5 - Math.abs(x) * .1, Math.abs(x) * .7], [.72, 1.1 - Math.abs(x) * .4, 1.1 - Math.abs(x) * .4])) },
  ],
};
/* ---- công trình lớn quanh sân: [x, z, tỉ lệ, góc, bán kính chắn, cao, hàm dựng] ---- */
const cabin = (roof, wall) => f => { f.p('body', 'box', wall, [0, 2.4, 0], [7, 4.8, 6]); [[8, 5.2, 7], [6, 6.1, 5], [3.6, 7, 3]].forEach(([w, y, d]) => f.p('body', 'box', roof, [0, y, 0], [w, 1, d])); f.p('body', 'box', '#6d4a35', [0, 1.6, 3.05], [1.6, 3, .2]).p('body', 'box', '#8a8f98', [2.2, 7.4, -1], [.9, 2, .9]); for (const k of [-1, 1]) f.g('body', 'box', '#ffe9a0', [k * 2.2, 2.8, 3.05], [1.2, 1.2, .2]); };
const BIG = {
  forest: [[-58, 30, 1, .8, 4.6, 8, cabin('#4f7a3a', '#a87a4c')], [22, -46, 1, -.3, 4.6, 8, cabin('#c8553c', '#c89a68')], [60, 32, 1, -1.6, 4.6, 8, cabin('#4f7a3a', '#a87a4c')],
    [-40, -46, 1, .2, 5, 20, f => { f.p('body', 'cyl', '#7a5232', [0, 6, 0], [7, 12, 7]); circle(6, 3.6, (x, z) => f.p('body', 'box', '#6b4729', [x, 1, z], [2, 2.4, 2])); f.p('body', 'box', '#3a2414', [0, 1.8, 3.4], [2.2, 3.6, .6]).g('body', 'box', '#ffe9a0', [0, 7, 3.4], [1.4, 1.4, .4]); [[0, 14, 0, 14], [5, 12, 2, 9], [-5, 12.5, -1, 10], [0, 12, -5, 9], [1, 18, 0, 9]].forEach(([x, y, z, s], i) => f.p('body', 'ball', i % 2 ? '#4fa04c' : '#3f8f44', [x, y, z], [s, s * .7, s])); }],
    [4, 47, 1, 0, 3, 3, f => { f.p('body', 'cyl', '#7a5232', [0, 1.3, 0], [2.6, 9, 2.6], [0, 0, PI / 2]).p('body', 'cyl', '#d9b07a', [4.55, 1.3, 0], [2.3, .1, 2.3], [0, 0, PI / 2]).p('body', 'box', '#6fb85e', [-1, 2.5, 0], [4, .4, 1.8]); }]],
  ocean: [[-52, 42, 1.3, .7, 9, 12, f => { for (let i = 0; i < 7; i++) f.p('body', 'box', i % 2 ? '#7a5232' : '#6b4526', [0, .7 + i * .7, 0], [5 + i * .5, .72, 12 + i * .7]); f.p('body', 'cyl', '#5b3a20', [0, 9, 1], [.7, 9, .7], [0, 0, .15]).p('body', 'box', '#d8d0b8', [.3, 10, 1], [5, 3.6, .15], [0, 0, .15]).p('body', 'box', '#6b4526', [0, 6, -5.5], [7, 2.4, 3]); for (const z of [-3, 0, 3]) f.p('body', 'cyl', '#20140c', [4.05, 3, z], [1.2, .3, 1.2], [0, 0, PI / 2]); }],
    [54, -46, 1.4, -.5, 6, 14, f => { f.p('body', 'box', '#d8c48c', [0, 3, 0], [7, 6, 6]).p('body', 'cyl', '#e8d8a0', [-3.5, 4.5, 2], [3, 9, 3]).p('body', 'cyl', '#e8d8a0', [3.5, 5, 0], [3, 10, 3]).p('body', 'cone', '#ff8a8a', [-3.5, 10.2, 2], [3.8, 3, 3.8]).p('body', 'cone', '#ff8a8a', [3.5, 11.2, 0], [3.8, 3, 3.8]).p('body', 'box', '#3a5a78', [0, 1.6, 3.05], [2.2, 3.2, .2]); for (const [x, y, z] of [[-3.5, 5.5, 3.5], [3.5, 6, 1.5], [0, 4.6, 3.05]]) f.g('body', 'box', '#a8fff0', [x, y, z], [.8, 1.2, .2]); }],
    [-30, -48, 1.2, .3, 5, 9, f => { f.p('body', 'cyl', '#7a8a94', [0, 1, 0], [6, 2, 6]); circle(6, 2.3, (x, z, a, i) => f.p('body', 'cyl', '#c4ccd0', [x, 2 + (i % 3 + 1) * .9, z], [.8, (i % 3 + 1) * 1.8, .8])); f.p('body', 'box', '#c4ccd0', [-1, 7.2, 1.6], [4, .8, 1.2], [0, .5, 0]); }],
    [62, 36, 1.2, 1, 4, 9, f => { for (let i = 0; i < 9; i++) f.p('body', 'ball', i % 2 ? '#ff8f6a' : '#ff6f8a', [Math.cos(i * 2.4) * i * .4, 1 + i * .8, Math.sin(i * 2.4) * i * .4], 3 - i * .16); }],
    [8, 48, 1, 0, 3, 3, f => { f.p('body', 'box', '#8a5a30', [0, 1.2, 0], [4, 2.2, 2.6]).p('body', 'cyl', '#a06a3a', [0, 2.6, -.9], [2.6, 4, 2.6], [0, 0, PI / 2]).p('body', 'box', '#e0b050', [0, 1.2, 1.32], [.7, .9, .1]).g('body', 'box', '#ffe14d', [0, 2.35, .2], [3.4, .3, 1.8]); }]],
  bakery: [[-50, -56, 2.4, 0, 9, 24, f => { f.p('body', 'box', '#c8553c', [0, 4, 0], [9, 8, 4]).p('body', 'box', '#a8402c', [0, 8.3, 0], [9.6, .8, 4.6]).p('body', 'box', '#8a8f98', [0, 11, -.5], [2.4, 5, 2.4]).p('body', 'box', '#3a2018', [0, 3, 2.05], [6, 4, .1]).g('body', 'box', '#ff9a3c', [0, 2.8, 2.12], [5.2, 3.2, .06]).g('body', 'box', '#ffe08a', [0, 2, 2.17], [4.2, 1.2, .06]).p('body', 'box', '#d0d4d8', [0, 5.6, 2.3], [5.6, .3, .3]); for (const x of [-3, -1, 1, 3]) f.p('body', 'cyl', '#ffd98a', [x, 7, 2.1], [.8, .3, .8], [PI / 2, 0, 0]); }],
    [32, -57, 2, 0, 0, 14, f => { f.p('body', 'box', '#e8b070', [0, 2.4, 0], [26, 4.8, 4]).p('body', 'box', '#fff6ee', [0, 5, .1], [27, .5, 4.8]).p('body', 'box', '#ff9ab8', [0, 2.4, 2.05], [26, 1, .1]); [-10, -5, 0, 5, 10].forEach((x, i) => { f.p('body', 'cyl', '#ffffff', [x, 5.4, 0], [3.4, .2, 3.4]); if (i % 2) f.p('body', 'cyl', '#fff0dc', [x, 6.4, 0], [2.6, 1.8, 2.6]).p('body', 'cyl', ['#ff9ab8', '#a86a40'][(i - 1) / 2], [x, 7.4, 0], [2.7, .4, 2.7]).p('body', 'ball', '#ef3f4f', [x, 7.9, 0], .7); else { for (const [a, b] of [[-.7, 0], [.7, 0], [0, .7]]) f.p('body', 'ball', '#e0a050', [x + a, 6, b], [1.5, 1, 1.5]); f.p('body', 'ball', '#e8b060', [x, 6.9, .2], [1.5, 1, 1.5]); } }); }],
    [-70, 30, 1.5, 1.2, 5, 5, f => f.p('body', 'cyl', '#e8c490', [0, 2, 0], [4, 14, 4], [0, 0, PI / 2]).p('body', 'cyl', '#c8985c', [8.5, 2, 0], [1.4, 3.4, 1.4], [0, 0, PI / 2]).p('body', 'cyl', '#c8985c', [-8.5, 2, 0], [1.4, 3.4, 1.4], [0, 0, PI / 2])],
    [64, 34, 1.6, -.6, 6, 14, f => { [[8, 1.6, '#fff0dc', 3], [8.4, 3.2, '#ff9ab8', .6], [6, 4.6, '#fff0dc', 2.6], [6.4, 6, '#ff9ab8', .6], [4, 7.2, '#fff0dc', 2.2], [4.4, 8.3, '#ff9ab8', .5]].forEach(([w, y, c, h]) => f.p('body', 'cyl', c, [0, y, 0], [w, h, w])); circle(8, 3.3, (x, z) => f.p('body', 'ball', '#ef3f4f', [x, 3.8, z], 1)); circle(5, 1.2, (x, z) => f.p('body', 'cyl', '#8fd8ff', [x, 9.3, z], [.24, 1.6, .24]).g('body', 'octa', '#ffc93d', [x, 10.4, z], [.4, .7, .4])); }],
    [6, 52, 1.5, .3, 5, 6, f => { f.p('body', 'cyl', '#d0dce4', [0, 1.6, 0], [6, 3.2, 6]).p('body', 'cyl', '#ffe9b8', [0, 3.1, 0], [5.4, .4, 5.4]).p('body', 'cyl', '#c8985c', [2, 5, 0], [.5, 7, .5], [0, 0, -.5]).p('body', 'cyl', '#d0dce4', [0, 3.2, 0], [6.4, .2, 6.4]); }]],
};
const geoOf = make => { const f = new Fig(); make(f); return f.build(); };

export function buildWorld(scene, sim) {
  const st = sim.stage, th = st.theme, rnd = random(31 + st.seed), solids = [], anim = [], dummy = new THREE.Object3D(); flat = th === 'bakery'; level = th !== 'ocean'; const big = BIG[th], cliff = th === 'forest'; blocks = []; WALK_W = cliff ? HALF_W + 27 : HALF_W + 28; WALK_H = cliff ? HALF_H + 27 : HALF_H + 26;
  const box = (c, x, y, z, a, b, d, parent = scene) => { const m = new THREE.Mesh(BOX, lam(c)); m.position.set(x, y, z); m.scale.set(a, b, d); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const inst = (geo, mat, list, shadow = true) => {
    if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((o, i) => { dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(0, o.ry || 0, o.rz || 0); dummy.scale.set(o.a, o.b, o.c ?? o.a); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); });
    m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
  };

  // trời, sương, mây
  const clouds = new THREE.Group(); scene.add(clouds);
  scene.background = new THREE.Color(st.sky); scene.fog = new THREE.Fog(st.sky, ...st.fog);
  const sg = new THREE.SphereGeometry(420, 24, 16), top = new THREE.Color(st.zenith), low = new THREE.Color(st.sky), col = [], c = new THREE.Color(), sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { c.copy(low).lerp(top, Math.pow(Math.max(0, sp.getY(i) / 420), .55)); col.push(c.r, c.g, c.b); }
  sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const sky = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(sky);
  if (th === 'forest') {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(17, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: false })); orb.position.set(-190, 190, -230); sky.add(orb);
  }
  if (th === 'ocean') {               // tia nắng xuyên nước và đàn cá bơi vòng
    const m = new THREE.MeshBasicMaterial({ color: '#d8fbff', transparent: true, opacity: .07, side: 2, depthWrite: false, fog: false }), g = new THREE.CylinderGeometry(3, 9, 90, 8, 1, true);
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(g, m); b.position.set((rnd() * 2 - 1) * 80, 40, (rnd() * 2 - 1) * 60); b.rotation.z = .25; clouds.add(b); }
    for (let i = 0; i < 18; i++) { const { root } = makeMonster('fish'), R = 26 + rnd() * 44, h = 11 + rnd() * 16, v = .08 + rnd() * .08, a = Math.floor(i / 6) * 2.1 + rnd() * .5; root.scale.setScalar(1.3 + rnd()); root.traverse(o => { o.castShadow = false; }); clouds.add(root); anim.push(t => { const q = a + t * v; root.position.set(Math.cos(q) * R, h + Math.sin(t + i) * .8, Math.sin(q) * R * .8); root.rotation.y = -q; }); }
  }

  // mặt đất
  if (cliff) blocks = buildForest(scene, sim, { solids, clouds, anim });
  else if (flat) {                         // sàn gạch ca rô và bốn bức tường của tiệm bánh
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#fff4e4'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fbd9d4'; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(17, 14); t.anisotropy = 8; const g = new THREE.Mesh(new THREE.PlaneGeometry(172, 140).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: t })); g.receiveShadow = true; scene.add(g);
    const wc = document.createElement('canvas'); wc.width = 64; wc.height = 128; const w = wc.getContext('2d'); w.fillStyle = '#ffd6d9'; w.fillRect(0, 0, 64, 128); w.fillStyle = '#ffe9e4'; w.fillRect(0, 0, 32, 128); w.fillStyle = '#c98a5c'; w.fillRect(0, 98, 64, 30); w.fillStyle = '#fff6ee'; w.fillRect(0, 94, 64, 5); const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = THREE.RepeatWrapping;
    const wall = (len, px, pz, ry) => { const tt = wt.clone(); tt.repeat.set(len / 9, 1); tt.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 46), new THREE.MeshLambertMaterial({ map: tt })); m.position.set(px, 23, pz); m.rotation.y = ry; scene.add(m); return m; };
    const north = wall(172, 0, -70, 0), south = wall(172, 0, 70, PI), west = wall(140, -86, 0, PI / 2), east = wall(140, 86, 0, -PI / 2);
    const panel = (parent, x, y, w, h, color, z = .3, basic) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ color }) : lam(color)); m.position.set(x, y, z); parent.add(m); return m; };
    for (const [p, xs] of [[west, [-36, 0, 36]], [east, [-36, 0, 36]], [south, [-54, 54]]]) for (const x of xs) { panel(p, x, 5, 22, 20, '#fff6ee', .2); panel(p, x, 5, 19, 17, '#a8e0ff', .3, 1); panel(p, x, 5, 1, 17, '#fff6ee', .4); panel(p, x, 5, 19, 1, '#fff6ee', .4); panel(p, x, 16, 24, 5, '#ff8fa8', .5); }
    for (const y of [2, 12]) { panel(north, 32, y - 2.2, 62, 1.6, '#c98a5c', 1.4); for (let i = 0; i < 11; i++) { const b = new THREE.Mesh(BOX, lam(['#e0a050', '#d98f3c', '#ffb0c4', '#f4cf8a'][i % 4])); b.scale.set(4, 3.4, 2); b.position.set(5 + i * 5.4, y, 1.4); north.add(b); } }
    const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 220; const q = sc.getContext('2d'); q.fillStyle = '#7a4030'; q.fillRect(0, 0, 1024, 220); q.strokeStyle = '#ffd98a'; q.lineWidth = 14; q.strokeRect(12, 12, 1000, 196); q.fillStyle = '#fff3dc'; q.font = '800 130px "Baloo 2", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TIỆM LÀM BÁNH', 512, 118);
    const st2 = new THREE.CanvasTexture(sc); st2.colorSpace = THREE.SRGBColorSpace; const sign = new THREE.Mesh(new THREE.PlaneGeometry(56, 12), new THREE.MeshBasicMaterial({ map: st2 })); sign.position.set(-22, 15, .6); north.add(sign);
  } else {
    const gg = new THREE.PlaneGeometry(440, 400, 110, 100).rotateX(-PI / 2), gp = gg.attributes.position, gc = [], a = new THREE.Color(st.ground), b = new THREE.Color(st.hill);
    for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), y = height(x, z); gp.setY(i, y); c.copy(a).lerp(b, Math.min(1, y / 12)).multiplyScalar(.96 + rnd() * .07); gc.push(c.r, c.g, c.b); }
    gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); gg.computeVertexNormals();
    const ground = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  }

  // đường đi, có viền và mũi tên chỉ hướng quái
  const arrows = [];
  if (!cliff) for (const [w, y, color] of [[PATH_W + .9, .03, st.edge], [PATH_W, .08, st.path]]) for (const s of [...sim.path.segs, ...(sim.path2?.segs || [])]) box(color, s.ax + s.dx * s.l / 2, y, s.az + s.dz * s.l / 2, Math.abs(s.dx) * s.l + w, .08, Math.abs(s.dz) * s.l + w).castShadow = false;
  const nhap = st.pts2 ? st.pts2.findIndex(q => st.pts.some(k => k[0] === q[0] && k[1] === q[1])) : 0, dRieng = st.pts2 ? sim.path2.segs.slice(0, nhap).reduce((a, q) => a + q.l, 0) : 0;   // đường B chỉ vẽ mũi tên ở đoạn đi riêng
  for (const [D, het] of [[sim.path, sim.path.len - 4], [sim.path2, dRieng]]) if (D) for (let d = 5; d < het; d += 9) { const p = D.at(d); for (const k of [-1, 1]) arrows.push({ x: p.x - p.dz * k * .42, y: cliff ? .04 : .13, z: p.z + p.dx * k * .42, ry: Math.atan2(-p.dz, p.dx) + k * .75, a: 1.3, b: .03, c: .3 }); }
  inst(BOX, lam(cliff ? '#ecd6a2' : st.edge), arrows, false);

  // cây, đá và đồ vật nhỏ theo chủ đề
  const kinds = PROPS[th].map(k => ({ ...k, list: [], owner: [] })), pickKind = rock => { const l = kinds.filter(k => !!k.rock === rock); let n = rnd() * l.reduce((a, k) => a + k.w, 0); return l.find(k => (n -= k.w) <= 0) || l[0]; };
  const add = o => {
    const k = pickKind(!!o.rock), s = (k.rock ? 1.25 : 1.5) * o.s, y = height(o.x, o.z); k.list.push({ x: o.x, y: y - .05, z: o.z, ry: rnd() * 6.3, a: s, b: s });
    const e = k.rock ? { x: o.x, z: o.z, r: k.r * s * .85, lo: 0, hi: y + k.hi * s } : { x: o.x, z: o.z, r: k.r * (k.lo ? 1 : s * .85), view: k.view * s, lo: y + k.lo * s, hi: y + k.hi * s, parts: [k, k.list.length - 1] }; solids.push(e);
  };
  if (!cliff) sim.obstacles.forEach(add);
  const far = flat ? 70 : th === 'ocean' ? 200 : 260, ex = flat ? 80 : 125, ez = flat ? 64 : 110;
  if (!cliff) for (let i = 0, n = 0; i < 4000 && n < far; i++) { const x = (rnd() * 2 - 1) * ex, z = (rnd() * 2 - 1) * ez; if (Math.abs(x) < HALF_W + 3 && Math.abs(z) < HALF_H + 3 || sim.path.dist(x, z) < 11 || big.some(b => Math.hypot(b[0] - x, b[1] - z) < (b[4] || 26) * 1 + 5)) continue; n++; add({ x, z, s: .9 + rnd() * (flat ? .7 : 1.1), rock: rnd() < .22 }); }
  for (const k of kinds) k.mesh = geoOf(k.make).map(p => inst(p.g, p.glow ? GLOW : MAT, k.list)).filter(Boolean);
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  const hide = (o, on) => { if (!!o.hidden === on) return; o.hidden = on; if (o.tat) return o.tat(on); const [k, i] = o.parts; if (!o.keep) k.mesh[0].getMatrixAt(i, o.keep = new THREE.Matrix4()); for (const m of k.mesh) { m.setMatrixAt(i, on ? none : o.keep); m.instanceMatrix.needsUpdate = true; } };

  // cỏ, sỏi, cốm đường
  const bits = { forest: [['#6fd650', 900, .16, .5], ['#ff8fb8', 90, .28, .28], ['#ffe14d', 90, .24, .24]], ocean: [['#c8b680', 420, .5, .14], ['#ff8f7a', 90, .32, .3], ['#fff6e4', 140, .3, .16]], bakery: [['#ff6f9a', 150, .16, .16], ['#6fc8ff', 150, .16, .16], ['#ffd23e', 150, .16, .16], ['#8fe0a0', 150, .16, .16]] }[th];
  if (!cliff) for (const [color, n, w, h] of bits) { const l = []; for (let i = 0; i < n; i++) { const x = (rnd() * 2 - 1) * WALK_W, z = (rnd() * 2 - 1) * WALK_H; if (sim.path.dist(x, z) < 3 || blocks.some(o => Math.abs(o.x - x) < o.w / 2 + .6 && Math.abs(o.z - z) < o.d / 2 + .6)) continue; const s = .6 + rnd() * .7; l.push({ x, y: height(x, z) + h * s * .4, z, ry: rnd() * 3, rz: flat ? 0 : (rnd() - .5) * .5, a: flat ? .5 * s : w * s, b: h * s, c: w * s }); } inst(BOX, lam(color), l, false); }

  // công trình lớn
  if (!cliff) for (const [x, z, s, ry, r, hi, make] of big) { const g = new THREE.Group(); for (const p of geoOf(make)) { const m = new THREE.Mesh(p.g, p.glow ? GLOW : MAT); m.castShadow = m.receiveShadow = true; g.add(m); } g.position.set(x, height(x, z) - .3, z); g.scale.setScalar(s); g.rotation.y = ry; scene.add(g); if (r) solids.push({ x, z, r: r * s, lo: 0, hi: height(x, z) + hi * s }); else for (let i = -2; i <= 2; i++) solids.push({ x: x + i * 11, z, r: 6.5, lo: 0, hi: 12 }); }

  // hạt bay quanh người chơi: lá rơi, bong bóng nước, bột đường
  const pc = { forest: ['#9ade64', '#ffd23e', '#ff9a5a'], ocean: ['#e8fbff', '#bff0ff', '#ffffff'], bakery: ['#ffffff', '#ffd0dd', '#fff3dc'] }[th], up = th === 'ocean' ? 1 : -1, N = 80, pm = new THREE.InstancedMesh(th === 'ocean' ? new THREE.IcosahedronGeometry(.5, 1) : BOX, new THREE.MeshBasicMaterial({ transparent: true, opacity: th === 'ocean' ? .5 : .9 }), N), P = [];
  for (let i = 0; i < N; i++) { P.push([rnd() * 70, rnd() * 24, rnd() * 70, .6 + rnd(), .14 + rnd() * .26]); pm.setColorAt(i, c.set(pc[i % 3])); } pm.frustumCulled = false; scene.add(pm);
  anim.push((t, dt, f) => { P.forEach((p, i) => { p[1] = (p[1] + up * p[3] * (up > 0 ? 3 : 1.1) * dt + 24) % 24; const wrap = (v, o) => ((v - o) % 70 + 105) % 70 - 35 + o; dummy.position.set(wrap(p[0] + Math.sin(t * p[3] + i) * 1.2, f.x), p[1], wrap(p[2] + Math.cos(t * p[3] + i), f.z)); dummy.rotation.set(t * p[3], t + i, 0); dummy.scale.set(p[4], up > 0 ? p[4] : p[4] * .4, p[4]); dummy.updateMatrix(); pm.setMatrixAt(i, dummy.matrix); }); pm.instanceMatrix.needsUpdate = true; });

  // cổng quái và vật cần bảo vệ
  const s0 = sim.path.at(0), s1 = sim.path.at(1e9), dark = { forest: '#5b3d22', ocean: '#2f5a78', bakery: '#7a4030' }[th], glow = { forest: '#b04dff', ocean: '#2fe0ff', bakery: '#ff6f9a' }[th];
  const congs = [s0, ...(sim.path2 ? [sim.path2.at(0)] : [])], gates = congs.map(s0 => {
  for (const k of [-3, 3]) box(dark, s0.x, 3.5, s0.z + k, 1.4, 7, 1.4); box(dark, s0.x, 7.4, s0.z, 1.8, 1.4, 8.6);
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 6.8), new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: .7, side: 2 })); gate.position.set(s0.x, 3.4, s0.z); gate.rotation.y = PI / 2; scene.add(gate); solids.push({ x: s0.x, z: s0.z - 3, r: 1 }, { x: s0.x, z: s0.z + 3, r: 1 }); return gate; });
  box('#f4ead2', s1.x, .5, s1.z, 7, 1, 7); box('#e3b04b', s1.x, 1.3, s1.z, 4.6, .7, 4.6); solids.push({ x: s1.x, z: s1.z, r: 3.9, lo: 0, hi: 8.5 });
  const core = new THREE.Group(); scene.add(core);
  if (th === 'forest') { const m = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshLambertMaterial({ color: '#5fe0d0', emissive: '#1b8f86', flatShading: true })); m.scale.set(1.8, 3, 1.8); m.position.y = 5.4; core.add(m); }
  else for (const p of geoOf(th === 'ocean' ? f => { f.p('body', 'ball', '#ff9f8a', [0, 2.6, 0], [6, 1.8, 5.4]).p('body', 'ball', '#ffc4a0', [0, 4.6, -2], [6, 5.4, 1.8], [-.4, 0, 0]).g('body', 'ball', '#fffaf4', [0, 4.2, .4], 2.9).g('body', 'ball', '#ffe0f4', [.5, 4.7, 1.2], .9); } : f => { f.p('body', 'cyl', '#fff0dc', [0, 2.8, 0], [4.2, 2.2, 4.2]).p('body', 'cyl', '#ef7a94', [0, 2.8, 0], [4.26, .4, 4.26]).p('body', 'cyl', '#ffffff', [0, 4, 0], [4.5, .5, 4.5]); circle(6, 1.6, (x, z) => f.p('body', 'cone', '#ef3f4f', [x, 4.7, z], [1, 1.2, 1])); f.p('body', 'cone', '#ef3f4f', [0, 5.6, 0], [1.9, 2.6, 1.9]).p('body', 'ball', '#ffffff', [0, 4.5, 0], [2.4, 1, 2.4]); })) { const m = new THREE.Mesh(p.g, p.glow ? GLOW : MAT); m.castShadow = true; core.add(m); }
  anim.push((t, dt) => { if (th !== 'ocean') core.rotation.y += dt * .6; core.position.set(s1.x, Math.sin(t * 2) * .18 + .1, s1.z); for (const g of gates) g.material.opacity = .6 + Math.sin(t * 4) * .15; }); if (th === 'ocean') core.rotation.y = -PI / 2;

  // ánh sáng
  const L = { forest: ['#ffffff', '#a8c88a', 2.3, '#fff4dc', 2.5], ocean: ['#c4f0ff', '#3a7a9c', 2.1, '#d8f6ff', 1.7], bakery: ['#ffffff', '#ffd8c8', 2.1, '#fff0d8', 1.7] }[th];
  scene.add(new THREE.HemisphereLight(L[0], L[1], L[2])); const sun = new THREE.DirectionalLight(L[3], L[4]); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 170 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .08; scene.add(sun, sun.target);
  const start = { x: Math.max(-HALF_W + 6, s1.x - 25), z: s1.z - 5 }; for (const o of solids) if (Math.hypot(o.x - start.x, o.z - start.z) < o.r + 1) start.x += 6;
  for (let i = 0; i < 40 && blocks.some(o => Math.abs(o.x - start.x) < o.w / 2 + 1.5 && Math.abs(o.z - start.z) < o.d / 2 + 1.5); i++) start.x -= 2;
  return { solids, blocks, clouds, hide, start, update(t, dt, focus) { for (const f of anim) f(t, dt, focus); sky.position.set(focus.x, 0, focus.z); const q = v => Math.round(v / 2) * 2; sun.target.position.set(q(focus.x), 0, q(focus.z)); sun.position.copy(sun.target.position).add({ x: -38, y: 74, z: 34 }); } };
}
