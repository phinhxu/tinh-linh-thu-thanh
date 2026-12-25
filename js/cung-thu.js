// Model Cung Thủ (id 24): kiểm lâm trẻ, vòng lá, áo choàng ghép lá, cung gỗ sống nảy mầm. Đây là chuẩn kích cỡ cho mọi nhân vật.
// Khớp riêng: "bow" cây cung (luôn dựng đứng), "cape" áo choàng lá.
import * as THREE from 'three';
export const PIVOT24 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.7, 2.06, 0], ra: [.7, 2.06, 0], ll: [-.25, 1, 0], rl: [.25, 1, 0], cape: [0, 2.2, -.26], bow: [0, -.92, .1, 'la'] };
const MOSS = '#4c7a3a', MOSS2 = '#3a6130', FERN = '#74a94a', LIME = '#b6dc6a', CREAM = '#f3e8d0', CREAM2 = '#dccba8', BARK = '#6e4a2e', BARK2 = '#523522', TANH = '#a8733f', GOLD = '#e0ae4a', SKIN = '#f6d3b4', HAIR = '#a35a2c', HAIR2 = '#bf7338', HAIR3 = '#864521', GLOW = '#c9ff7a', PI = Math.PI;
const leaf = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.5, -.12, .56, -.62, 0, -1); s.bezierCurveTo(-.56, -.62, -.5, -.12, 0, 0); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -.5).toNonIndexed(); })();
export const LEAVES = { leaf };
export function cungThu(f) {
  f.joint = PIVOT24; const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), arr = q => [q.x, q.y, q.z, q.w];
  const la = (j, c, a, r, y, w, l, flare, tw = 0, rib = MOSS2, o = [0, 0, 0]) => { const q = Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -flare)).multiply(Q().setFromAxisAngle(Z, tw)), p = V(Math.sin(a) * r + o[0], y + o[1], Math.cos(a) * r * .82 + o[2]); f.p(j, 'leaf', c, p.toArray(), [w, l, .05], arr(q)); const m = V(0, -l * .46, .03).applyQuaternion(q).add(p); f.p(j, 'box', rib, m.toArray(), [.025, l * .8, .02], arr(q)); };
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };
  const bar = (j, c, a, b, w, t = w, g) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(); (g ? f.g : f.p).call(f, j, 'box', c, A.add(B).multiplyScalar(.5).toArray(), [w, l * 1.06, t], arr(Q().setFromUnitVectors(Y, d.normalize()))); };

  /* ---- thân: áo kem, gi lê da, đai và dây đeo chéo ---- */
  f.p('body', 'box', CREAM, [0, 1.76, 0], [1.02, .86, .54]).p('body', 'box', SKIN, [0, 2.24, .02], [.34, .2, .32]).p('body', 'box', CREAM2, [0, 2.1, .275], [.05, .22, .02]);
  for (const k of [-1, 1]) f.p('body', 'box', MOSS, [k * .36, 1.72, 0], [.34, .8, .6]).p('body', 'box', FERN, [k * .2, 1.72, .295], [.035, .8, .03]).p('body', 'box', CREAM, [k * .16, 2.16, .24], [.2, .1, .14], [0, 0, -k * .5]);
  for (const y of [1.98, 1.8, 1.62]) f.p('body', 'box', TANH, [0, y, .285], [.3, .025, .03]);
  bar('body', BARK, [-.46, 2.18, .33], [.44, 1.42, .33], .13, .05); bar('body', BARK, [-.46, 2.18, -.32], [.44, 1.42, -.32], .13, .05); f.p('body', 'box', GOLD, [-.06, 1.84, .37], [.17, .17, .04], [0, 0, .87]).p('body', 'box', BARK, [-.06, 1.84, .39], [.09, .09, .03], [0, 0, .87]);
  f.p('body', 'box', BARK2, [0, 1.36, 0], [1.05, .2, .62]).p('body', 'box', GOLD, [.05, 1.36, .32], [.22, .2, .04]).p('body', 'box', BARK2, [.05, 1.36, .34], [.12, .1, .03]).p('body', 'box', TANH, [-.42, 1.22, .3], [.26, .26, .18]).p('body', 'box', BARK, [-.42, 1.31, .31], [.28, .1, .2]).p('body', 'ball', GOLD, [-.42, 1.26, .42], .05);
  /* ---- vạt áo ghép từ những chiếc lá ---- */
  for (let i = 0; i < 9; i++) la('body', i % 2 ? MOSS2 : MOSS, i / 9 * 2 * PI + .35, .42, 1.3, .62, .82, .3); for (let i = 0; i < 8; i++) la('body', i % 2 ? FERN : MOSS, i / 8 * 2 * PI + .15, .47, 1.29, .46, .56, .42, 0, LIME);

  /* ---- áo choàng lá phủ vai và lưng ---- */
  const cp = PIVOT24.cape; for (const [y, n, r, w, l, fl] of [[-.95, 5, .16, .62, 1.02, .2], [-.5, 5, .2, .66, .86, .26], [-.05, 5, .24, .66, .76, .34]]) for (let i = 0; i < n; i++) { const a = PI + (i - (n - 1) / 2) * .46, x = (i - (n - 1) / 2) * .22; la('cape', (i + Math.round(y * 2)) % 2 ? MOSS2 : MOSS, a, r, y, w, l, fl, 0, FERN, [x, 0, -.08 - (y + .95) * .02 + y * .14]); }
  for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI + .28; if (Math.abs(Math.sin(a / 2)) < .2) continue; la('body', i % 2 ? FERN : MOSS, a, .5, 2.28, .5, .5, .95, 0, LIME); } f.p('body', 'box', MOSS2, [0, 2.27, -.08], [.72, .14, .56]); f.p('body', 'octa', GOLD, [0, 2.2, .37], [.17, .22, .08]).g('body', 'octa', GLOW, [0, 2.2, .4], [.09, .12, .07]);

  /* ---- ống tên sau lưng ---- */
  const q0 = Q().setFromAxisAngle(Z, -.5), at = (x, y, z) => V(x, y, z).applyQuaternion(q0).add(V(.1, 1.82, -.62)).toArray(); f.p('body', 'cyl', BARK, at(0, 0, 0), [.38, 1.05, .38], arr(q0)).p('body', 'cyl', GOLD, at(0, .46, 0), [.42, .07, .42], arr(q0)).p('body', 'cyl', TANH, at(0, -.36, 0), [.41, .1, .41], arr(q0));
  [[-.09, .07], [.09, .06], [0, -.09], [-.1, -.06], [.1, -.08]].forEach(([x, z], i) => { const h = .84 + i % 3 * .07; f.p('body', 'box', CREAM2, at(x, h - .2, z), [.03, .5, .03], arr(q0)).p('body', 'box', i % 2 ? LIME : CREAM, at(x, h, z), [.13, .24, .02], arr(q0)).p('body', 'box', i % 2 ? FERN : LIME, at(x, h, z), [.02, .24, .13], arr(q0)); });

  /* ---- tay chân ---- */
  f.both((k, a, l) => {
    f.p(a, 'box', CREAM, [0, -.26, 0], [.36, .62, .42]).p(a, 'box', CREAM2, [0, -.52, 0], [.39, .08, .45]).p(a, 'box', BARK, [0, -.7, 0], [.34, .3, .4]).p(a, 'box', GOLD, [0, -.57, 0], [.36, .035, .42]).p(a, 'box', TANH, [0, -.7, .2], [.2, .22, .03]).p(a, 'box', SKIN, [0, -.92, 0], [.28, .16, .32]);
    la(a, FERN, k * PI / 2, .16, .16, .46, .44, .7, 0, LIME); la(a, MOSS, k * PI / 2 + .7, .16, .13, .42, .42, .6, 0, LIME); la(a, MOSS, k * PI / 2 - .7, .16, .13, .42, .42, .6, 0, LIME);
    f.p(l, 'box', BARK2, [0, -.34, 0], [.34, .62, .38]).p(l, 'box', TANH, [0, -.76, .02], [.37, .34, .44]).p(l, 'box', BARK, [0, -.6, .02], [.4, .07, .47]).p(l, 'box', BARK, [0, -.91, .1], [.36, .16, .54]).p(l, 'box', GOLD, [0, -.74, .25], [.1, .1, .02]);
  });

  /* ---- cung gỗ sống: hai cánh cong, dây sáng, nảy lá ---- */
  const N = 9, arm = i => { const t = i / N; return [0, .16 + t * .98, .3 * Math.sin(t * PI * .8) - t * t * .34]; }; for (const s of [1, -1]) { for (let i = 0; i < N; i++) { const [, y0, z0] = arm(i), [, y1, z1] = arm(i + 1), w = .15 - i * .009; bar('bow', i % 3 === 1 ? BARK2 : BARK, [0, s * y0, z0], [0, s * y1, z1], w, w); } const [, ty, tz] = arm(N); spike('bow', GOLD, [0, s * ty, tz], [0, s, .9], .16, .12); bar('bow', GLOW, [0, s * ty, tz], [0, 0, -.2], .025, .025, 1); f.p('bow', 'box', GOLD, [0, s * .24, .06], [.18, .07, .2]); for (const [i, k] of [[3, 1], [5, -1], [7, 1]]) { const [, y, z] = arm(i); f.p('bow', 'leaf', i === 5 ? LIME : FERN, [k * .04, s * y, z + .05], [.2, .32, .04], [2.2, k * .7, k * .6]); } }
  f.p('bow', 'box', TANH, [0, 0, .02], [.16, .44, .18]); 

  /* ---- đầu: tóc nâu cam buộc thấp, vòng lá, lông chim ---- */
  f.p('head', 'box', SKIN, [0, .42, 0], [.82, .8, .78]);
  for (const k of [-1, 1]) f.p('head', 'box', '#ffffff', [k * .2, .4, .395], [.2, .17, .02]).p('head', 'box', '#5f9a35', [k * .19, .395, .405], [.13, .16, .02]).p('head', 'box', '#27401a', [k * .19, .39, .415], [.06, .1, .02]).p('head', 'box', '#ffffff', [k * .19 + .035, .435, .425], [.04, .04, .02]).p('head', 'box', HAIR3, [k * .2, .5, .405], [.23, .035, .03]).p('head', 'box', HAIR3, [k * .21, .6, .4], [.2, .045, .02], [0, 0, k * .08]).p('head', 'box', '#f0a58a', [k * .3, .26, .392], [.13, .06, .01]).p('head', 'box', SKIN, [k * .43, .38, -.02], [.08, .18, .16]);
  for (const x of [-.09, 0, .1]) f.p('head', 'box', '#d99a72', [x, .3 + Math.abs(x) * .2, .394], [.022, .022, .01]); f.p('head', 'box', '#b5604a', [0, .17, .395], [.17, .03, .02]).p('head', 'box', '#b5604a', [.095, .185, .395], [.03, .03, .02]);
  f.p('head', 'box', HAIR, [0, .84, -.06], [.92, .2, .86]).p('head', 'box', HAIR, [0, .5, -.38], [.92, .72, .2]); for (const k of [-1, 1]) f.p('head', 'box', HAIR, [k * .43, .64, -.2], [.1, .46, .4]);
  [[-.38, .86, .36, -.3, -1, .2, .42, HAIR], [-.2, .88, .4, -.45, -1, .2, .36, HAIR2], [-.02, .89, .41, -.5, -1, .2, .4, HAIR], [.16, .88, .4, .35, -1, .2, .34, HAIR2], [.32, .87, .38, .3, -1, .2, .44, HAIR], [-.45, .7, .16, -.12, -1, .16, .46, HAIR3], [.45, .7, .16, .12, -1, .16, .46, HAIR3]].forEach(([x, y, z, dx, dy, dz, l, c]) => spike('head', c, [x, y, z], [dx, dy, dz], l, .25));
  [[-.3, .9, .05, -.8, .5, .1, .28], [.3, .9, .02, .8, .55, 0, .28], [0, .92, -.1, .2, 1, -.4, .24], [-.36, .7, -.4, -.7, -.3, -.8, .32], [.36, .7, -.4, .7, -.3, -.8, .32], [0, .72, -.44, 0, -.2, -1, .3]].forEach(([x, y, z, dx, dy, dz, l], i) => spike('head', i % 2 ? HAIR2 : HAIR, [x, y, z], [dx, dy, dz], l, .3));
  f.p('head', 'box', GOLD, [0, .2, -.5], [.2, .1, .14]); [[-.1, -.2], [.1, -.24], [0, -.1]].forEach(([x, y], i) => spike('head', [HAIR, HAIR3, HAIR2][i], [x, .22, -.52], [x * 1.2, -1, -.28], .66 + i * .1, .2));
  // vòng lá trên trán
  f.p('head', 'box', BARK, [0, .76, .02], [.97, .05, .92]); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 2 * PI, sx = Math.max(-.5, Math.min(.5, Math.sin(a) * .66)), sz = Math.max(-.46, Math.min(.48, Math.cos(a) * .64)); f.p('head', 'leaf', [FERN, LIME, MOSS][i % 3], [sx, .72, sz + .01], [.2, .3, .05], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, .35)).multiply(Q().setFromAxisAngle(Z, PI + (i % 2 ? .75 : -.75))))); } f.g('head', 'ball', '#ff7a5c', [-.16, .78, .52], .08).g('head', 'ball', '#ff7a5c', [-.07, .74, .53], .07);
  const fr = Q().setFromAxisAngle(Z, -.5).multiply(Q().setFromAxisAngle(X, -.35)); f.p('head', 'leaf', CREAM, [.72, 1.4, -.22], [.17, .72, .03], arr(fr)).p('head', 'box', TANH, V(0, -.36, .02).applyQuaternion(fr).add(V(.72, 1.4, -.22)).toArray(), [.02, .7, .02], arr(fr)); f.p('head', 'leaf', FERN, [.62, 1.2, -.28], [.14, .5, .03], arr(fr));
}
// dáng tuyệt chiêu: giương cung chếch lên trời, thả tay, rồi hạ cung. t: giây từ lúc bấm
export function ult24(J, t) {
  const e = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, w = e(t / .2) * (1 - e((t - .85) / .4)), pull = e((t - .05) / .22) * (1 - e((t - .3) / .05)); if (t > 1.25) return false; const mix = (a, b) => a + (b - a) * w;
  J.body.rotation.x = -.14 * w; J.head.rotation.x = -.3 * w; J.la.rotation.set(mix(J.la.rotation.x, -2.35), 0, mix(J.la.rotation.z, .1)); J.ra.rotation.set(mix(J.ra.rotation.x, -2.0 + pull * .35), 0, mix(J.ra.rotation.z, -.55 + pull * .5)); J.bow.rotation.set(mix(J.bow.rotation.x, 1.55), mix(J.bow.rotation.y, 0), mix(J.bow.rotation.z, 0)); J.bow.position.y = mix(J.bow.position.y, -.92); return true;
}
