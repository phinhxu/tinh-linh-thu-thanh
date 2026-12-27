// Kiểm số quái: chơi mỗi màn hai lần liền trong cùng một phiên, số quái từng đợt phải giống hệt nhau. Chạy: node cong-cu/kiem-quai.mjs
import { Sim } from '../js/sim.js';
import { makeStage, WORLDS, STAGE_COUNT } from '../js/worlds.js';
const choi = (w, n, toi = Infinity, luuO = 0) => {   // diệt sạch từng đợt, trả về số quái ra ở mỗi đợt. luuO: giữa đợt này thì lưu, nạp lại vào trận mới
  let s = new Sim(makeStage(w, n), {}, () => .5), dem = []; const theo = () => { const f = s.spawn; s.spawn = function (t, d, l, g) { if (!g && t !== 'mini' && t !== 'uopS') dem[s.wave] = (dem[s.wave] || 0) + 1; return f.call(s, t, d, l, g); }; }; theo();
  while (!s.over && s.wave < Math.min(toi, s.stage.waves)) {
    s.startWave(); let i = 0;
    while (s.active && i++ < 60 * 400) { for (const e of [...s.enemies]) if (!e.dead) s.kill(e); s.step(1 / 60); if (luuO === s.wave && i === 60 * 5) { const o = JSON.parse(JSON.stringify(s.save())); s = new Sim(makeStage(w, n), {}, () => .5); s.load(o); theo(); } }
  }
  return dem.slice(1).join(',');
};
let xau = 0;
for (let w = 0; w < WORLDS.length; w++) for (let n = 0; n < STAGE_COUNT; n++) {
  const a = choi(w, n), dang = makeStage(w, n), so = Array.from({ length: dang.waves }, (_, i) => dang.list(i + 1).filter(q => q[0] !== 'mini').length).join(','), b = choi(w, n), c = choi(w, n, 3, 2);
  if (a !== b || a !== so || c !== a.split(',').slice(0, 3).join(',')) { xau++; console.log('SAI', `${w + 1}-${n + 1}`, '\n lần 1', a, '\n lần 2', b, '\n lưu rồi chơi tiếp', c); } else if (n % 5 === 0) console.log(`${w + 1}-${n + 1}`, a);
}
for (const w of [0, 1, 2, 3]) if (choi(w, 'inf', 12) !== choi(w, 'inf', 12)) { xau++; console.log('SAI vô tận', w + 1); }
console.log(xau ? `CÒN ${xau} MÀN SAI` : 'Đủ quái ở cả 40 màn và 4 chế độ vô tận, chơi lại và lưu rồi chơi tiếp đều đúng');
