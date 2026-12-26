// Phụ kiện của avatar theo ảnh mẫu của chủ game. Cánh gắn vào khớp cl, cr sau lưng nên vỗ nhẹ được.
import { toi } from './avatar-nan.js';
const tron = (a, b, k) => a + (b - a) * k;
export const PHU_KIEN = [
  { ma: 'canh', ten: 'Đôi cánh lông vũ', ve(f) { const C = ['#cfd5f3', '#dde2f8', '#eaedfc', '#f8f9ff'];
    // khung xương cánh: gốc lưng, vòng lên khuỷu, tới đỉnh. Mọi tọa độ tính từ gốc cánh, k là bên trái hay phải
    const X = [[0, 0], [.14, .08], [.27, .2], [.31, .44], [.33, .68], [.44, .88]], O = [0, 0, 6], tren = u => { const s = Math.min(X.length - 1.001, u * (X.length - 1)), i = Math.floor(s), g = s - i; return [tron(X[i][0], X[i + 1][0], g), tron(X[i][1], X[i + 1][1], g)]; };
    // đầu mút lông dài nhất, từ sát lưng ra đỉnh cánh
    const M = [[.42, -.34], [.52, -.6], [.7, -.84], [.88, -1.06], [1.06, -1.32], [1.26, -1.56], [1.42, -1.02], [1.42, -.42], [1.28, .08], [1.02, .46]];
    f.hai((k, a) => { const j = k < 0 ? 'cl' : 'cr'; for (const [t, n, dai, w, z, u0] of [[0, 10, 1, .25, 0, .04], [1, 9, .66, .22, -.035, .06], [2, 8, .4, .17, -.06, .1]]) for (let i = 0; i < n; i++) { const g = i / (n - 1), q = g * (M.length - 1), b = Math.min(M.length - 2, Math.floor(q)), T = [tron(M[b][0], M[b + 1][0], q - b), tron(M[b][1], M[b + 1][1], q - b)], [x, y] = tren(tron(u0, .97, g ** .8)), ex = tron(x, T[0], dai), ey = tron(y, T[1], dai), cong = .1 * dai * (1 - g * .4), xa = Math.hypot(ex, ey);
      for (const m of t ? [1, -1] : [0]) f.lon(j, [[k * x, y, -.02 + m * z], [k * (tron(x, ex, .35) + cong * .6), tron(y, ey, .3) + cong * .5, -.05 * xa + m * z], [k * (tron(x, ex, .72) + cong), tron(y, ey, .68) + cong * .3, -.12 * xa + m * z], [k * ex, ey, -.2 * xa + m * z * .5]], w * (t ? 1 : .9 + g * .2), i % 2 ? C[t] : toi(C[t], .97), { day: .16, tam: O, bong: [], dam: .9, dau: .5, nhon: .5, doan: 11 }); }
      f.lon(j, X.map(([x, y], i) => [k * x, y + .02, -.03 - i * .006]), .15, C[3], { day: .75, tam: O, bong: [], dam: .92, dau: .9, nhon: .9, tron: 1, doan: 16 }); f.cau(j, C[3], [k * .02, 0, -.02], .1, .8); f.cau(j, C[3], [k * .45, .89, -.06], .075, .8); }); } },
];
