// Máy tự chơi, để đo độ khó của bản nháp trước khi áp dụng. Không đụng tới đồ họa.
// Hai mức: 'tot' đặt chỗ phủ đường nhiều nhất và tiêu vàng ngay; 'tb' giống người chơi trung bình: đặt chỗ vừa phải, nâng cấp chậm, tung chiêu trễ
import { Sim, HALF_W, HALF_H } from '../js/sim.js';
import { makeStage } from '../js/worlds.js';
import { byId } from '../js/data.js';
export const MUC = {
  tot: { phu: [.97, 1], cho: .4, du: 1, chieu: 1.2 },
  tb:  { phu: [.6, .85], cho: 4, du: 1.25, chieu: .22 },   // phu: chỗ đặt phủ được bấy nhiêu phần so với chỗ tốt nhất; cho: giây giữa hai lần mua; du: phải dư bấy nhiêu lần giá mới mua; chieu: xác suất tung chiêu mỗi giây
};
// các đội dùng để đo, từ mới chơi tới có đội mạnh
export const DOI = [
  { ten: 'Mới chơi', sao: 0, doi: [[17, 24, 4]] },
  { ten: '3 R, 2 SR', sao: 0, doi: [[17, 24, 4, 11, 20], [17, 24, 4, 10, 26], [17, 24, 4, 18, 30]] },
  { ten: '2 SSR, 3 SR', sao: 0, doi: [[2, 3, 11, 20, 10], [19, 12, 18, 26, 30], [33, 23, 10, 11, 26]] },
  { ten: '2 SSR, 3 SR, 3 sao', sao: 3, doi: [[2, 3, 11, 20, 10], [19, 12, 18, 26, 30], [33, 23, 10, 11, 26]] },
];
const hat = s => { s = (s * 48271 + 11) % 2147483647 || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const lan = d => d.kind === 'splash' ? 1 + 1.3 * (d.lan || 1) * Math.min(1.4, (d.r || 3) / 4) : d.phan ? 1 + d.phan * 1.4 : d.khuyet ? 2 : d.kind === 'chain' ? 1 + .55 * (d.n - 1) : d.xuyen ? 1.5 : d.kind === 'line' ? 1.9 : 1;
// các cách tiêu vàng. dan: tính bao nhiêu phần sức đánh cả bầy (phần còn lại là sức đánh một con), dat: ưu tiên đặt thêm quân, nang: ưu tiên nâng cấp
export const CACH = [
  { ten: 'Lo dọn bầy', dan: 1, dat: 1, nang: 1 },
  { ten: 'Lo đánh trùm', dan: 0, dat: 1, nang: 1 },
  { ten: 'Chia đôi', dan: .5, dat: 1, nang: 1 },
  { ten: 'Trải nhiều quân', dan: .5, dat: 1.8, nang: 1 },
  { ten: 'Dồn nâng cấp', dan: .5, dat: 1, nang: 1.8 },
];
// dan = 0 là trùm đứng một mình: đòn lan, nổ, xuyên chỉ tính 1 mục tiêu
const suc = (d, dan = 1) => (d.dmg * (1 + (d.crit || 0)) / d.cd * (1 + (lan(d) - 1) * dan) + ((d.dot || 0) + (d.chay || 0)) * .7) * (d.air ? 1 : .8) * (d.slow ? 1.12 : 1) * (d.stun ? 1.1 : 1);
const NHO = new Map();
function cho(s, d) {   // mọi chỗ đặt được của một loại nhân vật, xếp theo độ phủ đường
  const key = s.stage.w + '-' + s.stage.n + '-' + d.range + d.dung; if (NHO.has(key)) return NHO.get(key);
  const P = [s.path, ...(s.path2 ? [s.path2] : [])], M = P.flatMap(p => { const o = []; for (let k = 1; k < p.len; k += 1.5) { const q = p.at(k); o.push([q.x, q.z, k / p.len]); } return o; }), L = [];
  for (let x = -HALF_W + 1.5; x < HALF_W - 1; x += 1.4) for (let z = -HALF_H + 1.5; z < HALF_H - 1; z += 1.4) { let c = 0; for (const [a, b, k] of M) if ((a - x) ** 2 + (b - z) ** 2 <= d.range ** 2) c += k > .93 ? .5 : 1; if (c) L.push([x, z, c]); }
  L.sort((a, b) => b[2] - a[2]); NHO.set(key, L); return L;
}
export function choi(w, n, doi, sao, muc, seed = 1, moi, buoc, cach = 0) {   // moi: màn đã chỉnh hoặc một trận đang mở, buoc: cách chạy một nhịp khi chơi trong trình duyệt
  const C = CACH[cach], m = MUC[muc], rnd = hat(seed), st = moi?.stage || moi || makeStage(w, n), s = moi?.stage ? moi : new Sim(st, Object.fromEntries(doi.map(i => [i, sao])), hat(seed + 99)), dt = 1 / 30;
  let nghi = 0, t = 0, mat = []; const D = doi.map(i => byId[i]);
  const datDuoc = d => { const L = cho(s, d), top = L[0]?.[2] || 0, [a, b] = m.phu; let k = L.filter(q => q[2] >= top * a && q[2] <= top * b + .01); if (muc === 'tb') { k = [...k]; for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; } } else k = L; for (const q of k) if (!s.spotError(q[0], q[1], d)) return q; if (muc === 'tb') for (const q of L) if (q[2] < top * b && !s.spotError(q[0], q[1], d)) return q; return null; };
  const mua = () => {   // chọn món lời nhất trên mỗi đồng vàng, chưa đủ tiền thì để dành
    const dan = s.enemies.length === 1 && s.enemies[0].k.boss && !s.queue.length ? 0 : C.dan; let hay = null; const xet = (v, gia, f) => { if (!s.units.length && gia > s.money) return; const k = v / gia; if (!hay || k > hay[0]) hay = [k, gia, f]; };
    const bay = s.units.some(u => u.d.air);
    for (const d of D) { if (!d.dmg) continue; const c = s.units.filter(u => u.id === d.id).length; if (c < 4 && s.units.length < s.cap) xet(C.dat * suc(d, dan) * Math.pow(d.range, .8) * (c ? 1 : 1.15) * (!bay && d.air ? 1.5 : 1), d.cost, () => { const q = datDuoc(d); return q && s.place(d.id, q[0], q[1]); }); }
    for (const u of s.units) { const c = s.upCost(u); if (c == null) continue; const a = s.stats(u), b = s.stats(u, u.level + 1); xet(C.nang * suc(u.d, dan) * Math.pow(u.d.range, .8) * (b.dmg / u.d.dmg - a.dmg / u.d.dmg) * 1.05 / (1 + .12 * sao), c, () => s.upgrade(u)); }
    if (!hay || s.money < hay[1] * (s.units.length < 2 ? 1 : m.du)) return false; return hay[2]();
  };
  for (let i = 0; i < 6 && mua(); i++); s.startWave(); let truoc = 20;
  while (!s.over && t < 3000) {
    if (buoc) buoc(dt); else { s.step(dt); s.events.length = 0; } t += dt;
    if ((nghi -= dt) <= 0) { nghi = m.cho; mua(); }
    const con = s.enemies.length; if (con) for (const id of doi) if (id in s.ults && s.ults[id] <= 0 && rnd() < m.chieu * dt * (muc === 'tot' ? 2 : 1) && (muc !== 'tot' || con >= 4 || s.enemies.some(e => e.k.boss || e.d > s.path.len * .75))) s.castUlt(id);
    if (s.lives < truoc) { mat[s.wave - 1] = (mat[s.wave - 1] || 0) + truoc - s.lives; truoc = s.lives; }
  }
  return { thang: s.over === 'win', mang: s.lives, giay: Math.round(t), dot: s.wave, tong: st.waves, mat: mat.map(v => v || 0), vang: s.money };
}

// mỗi đội chơi nháp từng cách mua rồi giữ cách thắng nhiều nhất, hòa thì còn nhiều mạng hơn, vẫn hòa thì đi được xa hơn. Trận nháp dùng hạt khác trận đo
export function cachTot(w, n, doi, sao, muc, lan = 1, man) {
  let hay = null; for (let c = 0; c < CACH.length; c++) { let d = 0; for (let i = 0; i < lan; i++) { const r = choi(w, n, doi, sao, muc, 5003 + i * 31, man?.(), undefined, c); d += (r.thang ? 1000 : 0) + r.mang * 10 + r.dot / r.tong; } if (!hay || d > hay[0]) hay = [d, c]; } return hay[1];
}
