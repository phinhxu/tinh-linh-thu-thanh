// Chạy ở luồng riêng: bớt tam giác của một khối hình, sai lệch tối đa E đơn vị. Chỉ trả về danh sách tam giác mới, đỉnh giữ nguyên của khối gốc nên màu, vân, chuyển động không đổi.
import { MeshoptSimplifier as M } from '../lib/meshopt_simplifier.js';
const gop = (n, P, L) => { const T = [P, ...L.map(a => a.m)], S = [3, ...L.map(a => a.c)], I = new Uint32Array(n), m = new Map(); for (let i = 0; i < n; i++) { let k = ''; for (let j = 0; j < T.length; j++) for (let c = 0; c < S[j]; c++) k += T[j][i * S[j] + c] + ','; const q = m.get(k); if (q === undefined) m.set(k, I[i] = i); else I[i] = q; } return I; };
onmessage = async e => {
  const { id, n, P, I, L, E } = e.data; try { await M.ready; const w = L.reduce((a, b) => a + b.c, 0), D = new Float32Array(n * Math.max(1, w)), W = []; let o = 0;
    for (const a of L) { let r = 1e-6; for (const v of a.m) r = Math.max(r, Math.abs(v)); const k = (a.ten === 'normal' ? 3 : a.ten === 'color' ? 8 : 30) * E / r; for (let c = 0; c < a.c; c++, o++) { W.push(k); for (let i = 0; i < n; i++) D[i * w + o] = a.m[i * a.c + c]; } }
    const J = I || gop(n, P, L), K = W.length ? M.simplifyWithAttributes(J, P, 3, D, w, W, null, 0, E, ['ErrorAbsolute'])[0] : M.simplify(J, P, 3, 0, E, ['ErrorAbsolute'])[0]; postMessage({ id, K }, [K.buffer]); }
  catch (x) { postMessage({ id, loi: String(x) }); }
};
