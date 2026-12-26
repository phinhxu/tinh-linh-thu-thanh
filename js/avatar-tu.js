// Trang Tủ đồ và màn dựng avatar lần đầu. Sân khấu 3D bên trái (kéo để xoay), món đồ bên phải; ảnh nhỏ chụp thẳng từ mô hình 3D nên thêm món mới vào js/avatar-do.js là tự có ảnh.
import * as THREE from 'three';
import { dungAvatar, boAvatar, dangDung, chuan, ngauNhien } from './avatar.js';
import { phongVuon, hoaBay } from './avatar-vuon.js';
import { NGAN, DO, DA, giaMon } from './avatar-do.js';
import { boDo, luuDo, coMon, themMon } from './avatar-kho.js';
const GOC = Math.tan(10 * Math.PI / 180); let vi = { co: () => 0, tru: () => false }, thu = {}, ngan = 'mat', S = null, C = null, hop = null, lanDau = false; const giam = matchMedia('(prefers-reduced-motion:reduce)');
const den = s => { s.add(new THREE.HemisphereLight('#fff', '#cdbfd2', 2.2)); const a = new THREE.DirectionalLight('#fff3e4', 1.9), b = new THREE.DirectionalLight('#ffe6f0', 1.1); a.position.set(4, 7, 8); b.position.set(-6, 4, -6); s.add(a, b); };
const ngam = (cam, tam, cao) => { const D = cao / 2 / GOC; cam.position.set(0, tam + D * .1, D); cam.lookAt(0, tam, 0); cam.updateProjectionMatrix(); };
/* ---------- chụp ảnh nhỏ: một khung vẽ dùng chung, mỗi khung hình chụp một tấm cho khỏi giật ---------- */
const ANH = new Map(), DOI = []; let dangChup = false, henTat = 0;
const khoa = (o, k) => `${k}|${JSON.stringify(o)}`;
function chup() {
  const q = DOI.shift(); if (!q) { dangChup = false; clearTimeout(henTat); henTat = setTimeout(() => { if (C && !DOI.length) { C.r.dispose(); C.r.forceContextLoss(); C = null; } }, 15000); return; }
  if (!ANH.has(q.k)) try {
    if (!C) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, stencil: true }); r.setSize(144, 144, false); C = { r, s: new THREE.Scene(), cam: new THREE.PerspectiveCamera(20, 1, .1, 100) }; den(C.s); }
    const { root, J } = dungAvatar(q.o), [tam, cao, goc] = q.khung; dangDung(J, 1); J.head.rotation.set(0, 0, 0); root.rotation.y = goc; C.s.add(root); ngam(C.cam, tam, cao); C.r.render(C.s, C.cam); ANH.set(q.k, C.r.domElement.toDataURL('image/webp', .9)); C.s.remove(root); boAvatar(root); if (ANH.size > 260) ANH.delete(ANH.keys().next().value);
  } catch (e) { console.warn('Không chụp được avatar', e); DOI.length = 0; dangChup = false; return; }
  document.querySelectorAll('img[data-ch]').forEach(m => { if (m.dataset.ch === q.k) { m.src = ANH.get(q.k); m.classList.add('co'); } }); requestAnimationFrame(chup);
}
const TRONG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E', escA = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
function anh(o, khung, k, alt = '') { const m = khoa(o, k); if (!ANH.has(m) && !DOI.some(q => q.k === m)) { DOI.push({ o, khung, k: m }); if (!dangChup) { dangChup = true; clearTimeout(henTat); requestAnimationFrame(chup); } } return `<img data-ch="${escA(m)}" class="${ANH.has(m) ? 'co' : ''}" src="${ANH.get(m) || escA(TRONG)}" alt="${alt}">`; }
export const matAvatar = o => anh(chuan(o), [2.78, 1.62, -.32], 'hoso');      // ảnh khuôn mặt cho hồ sơ và phòng chờ
/* ---------- trang ---------- */
// ví vàng do js/main.js đưa vào; thu: món đang mặc thử, chưa mua thì không lưu
export const datVi = v => { vi = v; };
const mac = () => ({ ...boDo(), ...thu }), so = v => v.toLocaleString('vi-VN');
const muaDo = () => { const L = Object.entries(thu).map(([n, [ma]]) => [n, DO[n].find(q => q.ma === ma)]); return L.length ? `<div class="muado">${L.map(([n, q]) => { const g = giaMon(n, q), thieu = g - vi.co(); return `<div><span><b>${q.ten}</b><small>${thieu > 0 ? `Đang thử, còn thiếu ${so(thieu)} vàng` : 'Đang thử'}</small></span><button class="ghost" data-bothu="${n}">Bỏ</button><button class="cta" data-muado="${n}" ${thieu > 0 ? 'disabled' : ''}>Mua ${so(g)} vàng</button></div>`; }).join('')}</div>` : ''; };
const luoi = () => {
  const o = mac(), N = NGAN[ngan], c = o[ngan]?.[1] ?? 0, the = q => `<button data-mac="${q.ma}" aria-pressed="${o[ngan]?.[0] === q.ma}">${anh({ ...o, ...(ngan === 'do' || ngan === 'phukien' ? { toc: ['gocnam', o.toc[1]], phukien: null } : { phukien: null }), [ngan]: [q.ma, o[ngan]?.[0] === q.ma ? c : q.m ?? c] }, N.khung, ngan)}<b>${q.ten}</b>${coMon(ngan, q) ? '' : `<em>${so(giaMon(ngan, q))} vàng</em>`}</button>`;
  const L = DO[ngan], chung = L.map(the).join('');
  const than = `<div class="luoido">${N.trong ? `<button data-mac="" aria-pressed="${!o[ngan]}"><span class="trongdo"></span><b>Không đeo</b></button>` : ''}${chung}</div>`;
  return `${ngan === 'mat' ? oMau('da', DA, o.da, 'Màu da') : ''}${N.mau ? oMau(ngan, N.mau, o[ngan] ? c : -1, N.chuMau) : ''}${than}`;
};
const oMau = (n, L, chon, ten) => `<div class="omau" role="group" aria-label="${ten}"><b>${ten}</b><div>${L.map((c, i) => `<button data-to="${n}" data-i="${i}" style="--c:${c}" aria-label="${ten} ${i + 1}" aria-pressed="${i === chon}"></button>`).join('')}</div></div>`;
export function trangTu(o, moi = false) {
  hop = o; lanDau = moi; thu = {}; o.innerHTML = `<div class="tudo ${moi ? 'moi' : ''}"><section class="sando"><canvas aria-label="Avatar của bạn, kéo để xoay"></canvas><div class="khaymua"></div><button class="ghost" data-ngaunhien>Phối ngẫu nhiên</button></section>
    <section class="khodo">${moi ? '<div class="dautu"><div><h1>Tạo avatar của bạn</h1><p>Đây là người bạn điều khiển trong trận. Sau này đổi lại lúc nào cũng được ở Tủ đồ.</p></div><button class="cta hot" data-xongava>Xong, vào chơi</button></div>' : ''}<div class="ngando" role="tablist">${Object.entries(NGAN).map(([k, n]) => `<button role="tab" data-ngan="${k}" aria-selected="${k === ngan}">${n.ten}</button>`).join('')}</div><div class="odo">${luoi()}</div></section></div>`; const c = o.querySelector('canvas'), v = phongVuon(); v.className = 'vuon'; v.setAttribute('aria-hidden', 'true'); c.before(v); dungSan(c);
}
function lamMoi(giuCuon) { if (!hop?.isConnected) return; const k = hop.querySelector('.odo'), y = k.scrollTop; k.innerHTML = luoi(); k.scrollTop = giuCuon ? y : 0; hop.querySelectorAll('[data-ngan]').forEach(b => b.setAttribute('aria-selected', b.dataset.ngan === ngan)); hop.querySelector('.khaymua').innerHTML = muaDo(); thayDo(); }
// trả về true nếu nút thuộc tủ đồ, 'xong' khi dựng xong lần đầu
export function bamTu(D) {
  if (!hop?.isConnected) return false; const o = structuredClone(boDo());
  if (D.ngan) { ngan = D.ngan; lamMoi(); hop.querySelector(`[data-ngan="${ngan}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; }
  if ('mac' in D) { const q = DO[ngan].find(q => q.ma === D.mac), m = q && [q.ma, q.m ?? (thu[ngan] || o[ngan])?.[1] ?? 0]; if (q && !coMon(ngan, q)) thu[ngan] = m; else { delete thu[ngan]; o[ngan] = m || null; luuDo(o); } lamMoi(1); if (S) S.nhun = 1; return true; }
  if (D.to) { const i = +D.i; if (D.to === 'da') o.da = i; else { o[D.to] = [o[D.to]?.[0] || DO[D.to][0].ma, i]; if (thu[D.to]) thu[D.to][1] = i; } luuDo(o); lamMoi(1); return true; }
  if (D.bothu) { delete thu[D.bothu]; lamMoi(1); return true; }
  if (D.muado) { const n = D.muado, q = thu[n] && DO[n].find(q => q.ma === thu[n][0]); if (!q || coMon(n, q)) return true; if (!vi.tru(giaMon(n, q), q.ten)) { lamMoi(1); return true; } o[n] = thu[n]; delete thu[n]; themMon(n, q.ma, o); lamMoi(1); if (S) S.nhun = 1; return true; }
  if ('ngaunhien' in D) { thu = {}; luuDo(ngauNhien(coMon)); lamMoi(1); if (S) S.nhun = 1; return true; } if ('xongava' in D) { luuDo(o); return 'xong'; } return false;
}
/* ---------- sân khấu ---------- */
function thayDo() { if (!S) return; if (S.root) { S.s.remove(S.root); boAvatar(S.root); } const { root, J } = dungAvatar(mac()); S.root = root; S.J = J; S.s.add(root); S.can = 1; }
function dungSan(canvas) {
  boSan(); try { const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); S = { r, canvas, s: new THREE.Scene(), cam: new THREE.PerspectiveCamera(20, 1, .1, 100), goc: -.35, da: 0, nhun: 0, last: performance.now(), t: 0 }; } catch (e) { console.warn('Không dựng được sân khấu tủ đồ', e); S = null; return; }
  den(S.s); const bong = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ gl_FragColor = vec4(.13,.2,.08,.55*pow(max(0.,1. - length(u)),1.3)); }' })); S.s.add(bong); S.hoa = hoaBay(); S.s.add(S.hoa); thayDo();
  let x0 = null; canvas.onpointerdown = e => { x0 = e.clientX; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (x0 == null || !S) return; S.goc += (e.clientX - x0) * .012; x0 = e.clientX; S.can = 1; }; canvas.onpointerup = canvas.onpointercancel = () => { x0 = null; };
  const minh = S, vong = now => { if (S !== minh) return; if (!canvas.isConnected) return boSan(); requestAnimationFrame(vong); if (document.hidden || !canvas.offsetParent) { S.last = now; return; } const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; if (w !== S.w || h !== S.h) { S.w = w; S.h = h; S.r.setSize(w, h, false); S.cam.aspect = w / h; ngam(S.cam, 1.86, Math.max(4.9, 2.6 / (w / h))); S.can = 1; } if (giam.matches && !S.can) return; S.can = 0;
    const dt = Math.min(.05, (now - S.last) / 1000); S.last = now; S.t += dt; S.nhun = Math.max(0, S.nhun - dt * 2.6); dangDung(S.J, giam.matches ? 1 : S.t); S.hoa.userData.bay(S.t); const n = giam.matches ? 0 : Math.sin(S.nhun * Math.PI); S.root.position.y = n * .22; S.root.rotation.y = S.goc; S.r.render(S.s, S.cam); }; requestAnimationFrame(vong);
}
export function boSan() { if (!S) return; const { r, root, hoa } = S; S = null; hoa?.geometry.dispose(); hoa?.material.dispose(); hoa?.dispose(); if (root) boAvatar(root); r.dispose(); r.forceContextLoss(); }
