// Trang Tủ đồ (chỉ món đã có), Cửa hàng (chỉ món chưa có, chia Ngoại hình và Vật phẩm) và màn dựng avatar lần đầu. Sân khấu 3D bên trái (kéo để xoay), món đồ bên phải; ảnh nhỏ chụp thẳng từ mô hình 3D nên thêm món mới vào js/avatar-do.js là tự có ảnh.
import * as THREE from 'three';
import { dungAvatar, boAvatar, dangDung, chuan, ngauNhien } from './avatar.js';
import { dungVuon } from './avatar-vuon.js';
import { dungDan, doiXong, giu } from './do-hoa.js';
import { NGAN, DO, DA } from './avatar-do.js';
import { hangLuc, demNguoc } from './avatar-gia.js';
import { gioMay } from './tin.js';
import { boDo, luuDo, coMon, themMon } from './avatar-kho.js';
const GOC = Math.tan(10 * Math.PI / 180); let vi = { co: () => 0, tru: () => false }, thu = {}, ngan = 'mat', S = null, C = null, hop = null, lanDau = false, ban = false, quay = 'ngoai'; const giam = matchMedia('(prefers-reduced-motion:reduce)');
const den = s => { s.add(new THREE.HemisphereLight('#fff', '#cdbfd2', 2.2)); const a = new THREE.DirectionalLight('#fff3e4', 1.9), b = new THREE.DirectionalLight('#ffe6f0', 1.1); a.position.set(4, 7, 8); b.position.set(-6, 4, -6); s.add(a, b); };
const ngam = (cam, tam, cao) => { const D = cao / 2 / GOC; cam.position.set(0, tam + D * .1, D); cam.lookAt(0, tam, 0); cam.updateProjectionMatrix(); };
/* ---------- chụp ảnh nhỏ: một khung vẽ dùng chung, mỗi khung hình chụp một tấm cho khỏi giật ---------- */
const ANH = new Map(), DOI = []; let dangChup = false;
// ảnh khuôn mặt nhớ sẵn trong máy, mở game lần sau khỏi phải dựng 3D chỉ để chụp một tấm
const NHO = 'tinh-linh-thu-thanh-mat', BAN = new URL(import.meta.url).search; try { const m = JSON.parse(localStorage.getItem(NHO)); if (m?.ban === BAN) for (const [k, v] of m.L) ANH.set(k, v); } catch { /* chưa có thì chụp */ }
const nhoMat = () => { try { localStorage.setItem(NHO, JSON.stringify({ ban: BAN, L: [...ANH].filter(([k]) => k.startsWith('hoso|')).slice(-4) })); } catch { /* máy đầy thì thôi */ } };
const khoa = (o, k) => `${k}|${JSON.stringify(o)}`;
async function chup() {
  const q = DOI.shift(); if (!q) { dangChup = false; giu(-1); return; }
  if (!ANH.has(q.k)) try {
    if (!C) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, stencil: true }); r.setSize(144, 144, false); C = { r, s: new THREE.Scene(), cam: new THREE.PerspectiveCamera(20, 1, .1, 100) }; den(C.s); }
    const { root, J } = dungAvatar(q.o), [tam, cao, goc] = q.khung; dangDung(J, 1); J.head.rotation.set(0, 0, 0); root.rotation.y = goc; C.s.add(root); ngam(C.cam, tam, cao); const c = C; if (!c.nong) { c.nong = true; await dungDan(c.r, c.s, c.cam, () => C === c, true); } if (C !== c) throw Error('đã vào trận'); C.r.render(C.s, C.cam); await doiXong(c.r); if (C !== c) throw Error('đã vào trận'); ANH.set(q.k, C.r.domElement.toDataURL('image/webp', .9)); if (q.k.startsWith('hoso|')) nhoMat(); C.s.remove(root); boAvatar(root); if (ANH.size > 260) ANH.delete(ANH.keys().next().value);
  } catch (e) { console.warn('Không chụp được avatar', e); DOI.length = 0; dangChup = false; giu(-1); return; }
  document.querySelectorAll('img[data-ch]').forEach(m => { if (m.dataset.ch === q.k) { m.src = ANH.get(q.k); m.classList.add('co'); } }); requestAnimationFrame(chup);
}
const TRONG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E', escA = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
function anh(o, khung, k, alt = '') { const m = khoa(o, k); if (!ANH.has(m) && !DOI.some(q => q.k === m)) { DOI.push({ o, khung, k: m }); if (!dangChup) { dangChup = true; giu(1); requestAnimationFrame(chup); } } return `<img data-ch="${escA(m)}" class="${ANH.has(m) ? 'co' : ''}" src="${ANH.get(m) || escA(TRONG)}" alt="${alt}">`; }
export const matAvatar = o => anh(chuan(o), [2.78, 1.62, -.32], 'hoso');      // ảnh khuôn mặt cho hồ sơ và phòng chờ
/* ---------- trang ---------- */
// ví vàng do js/main.js đưa vào; thu: món đang mặc thử, chưa mua thì không lưu
export const datVi = v => { vi = v; };
const mac = () => ({ ...boDo(), ...thu }), so = v => v.toLocaleString('vi-VN');
const con = t => t - gioMay() / 1000, dem = (t, chu) => `<span class="dem" data-den="${t}">${chu} <i>${demNguoc(con(t))}</i></span>`, gia = h => `${h.cu ? `<s>${so(h.cu)}</s> ` : ''}${so(h.gia)} vàng`;
// Tủ đồ hiện món đã có, Cửa hàng hiện món chưa có và còn bán
const conBan = (n, q) => ban ? !coMon(n, q) && !hangLuc(n, q.ma)?.het : coMon(n, q);
const cacNgan = () => Object.entries(NGAN).filter(([k]) => !ban || DO[k].some(q => hangLuc(k, q.ma)));
const muaDo = () => { const L = Object.entries(thu).map(([n, [ma]]) => [n, DO[n].find(q => q.ma === ma)]); return L.length ? `<div class="muado">${L.map(([n, q]) => { const h = hangLuc(n, q.ma), thieu = h.gia - vi.co(); return `<div><span><b>${q.ten}</b><small>${h.het ? 'Đã hết hạn bán' : thieu > 0 ? `Đang thử, còn thiếu ${so(thieu)} vàng` : 'Đang thử'}</small></span><button class="ghost" data-bothu="${n}">Bỏ</button><button class="cta" data-muado="${n}" ${h.het || thieu > 0 ? 'disabled' : ''}>Mua ${gia(h)}</button></div>`; }).join('')}</div>` : ''; };
// mỗi giây cập nhật đồng hồ, có món vừa hết giảm hoặc hết bán thì vẽ lại
setInterval(() => { if (!hop?.isConnected || document.hidden) return; let het = false; hop.querySelectorAll('[data-den]').forEach(e => { const c = con(+e.dataset.den); if (c <= 0) het = true; else e.querySelector('i').textContent = demNguoc(c); }); if (het) lamMoi(1); }, 1000);
const the2 = q => { if (coMon(ngan, q)) return ''; const h = hangLuc(ngan, q.ma); return `${h.giam || h.den ? `<span class="tags">${h.giam ? `<u class="giam">-${h.giam}%</u>` : ''}${h.den ? '<u class="han">Giới hạn</u>' : ''}</span>` : ''}<em>${gia(h)}</em>${h.hetGiam && (!h.den || h.hetGiam < h.den) ? dem(h.hetGiam, 'Giảm còn') : ''}${h.den ? dem(h.den, 'Bán còn') : ''}`; };
const luoi = () => {
  const o = mac(), N = NGAN[ngan], c = o[ngan]?.[1] ?? 0, the = q => `<button data-mac="${q.ma}" aria-pressed="${o[ngan]?.[0] === q.ma}">${anh({ ...o, ...(ngan === 'do' || ngan === 'phukien' ? { toc: ['gocnam', o.toc[1]], phukien: null } : { phukien: null }), [ngan]: [q.ma, o[ngan]?.[0] === q.ma ? c : q.m ?? c] }, q.khung || N.khung, ngan)}<b>${q.ten}</b>${the2(q)}</button>`;
  const L = DO[ngan], chung = L.filter(q => conBan(ngan, q)).map(the).join('');
  if (ban && quay === 'vat') return '<p class="hetdo"><b>Vật phẩm sắp có</b>Mục này đang được chuẩn bị, chưa mở bán.</p>';
  if (ban && !chung) return `<p class="hetdo"><b>Bạn đã có hết ${N.ten.toLowerCase()} đang bán</b>Các món đã mua nằm trong Tủ đồ.</p>`;
  const than = `<div class="luoido">${N.trong && !ban ? `<button data-mac="" aria-pressed="${!o[ngan]}"><span class="trongdo"></span><b>Không đeo</b></button>` : ''}${chung}</div>`;
  return `${ngan === 'mat' ? oMau('da', DA, o.da, 'Màu da') : ''}${N.mau && (!ban || thu[ngan]) ? oMau(ngan, N.mau, o[ngan] ? c : -1, N.chuMau) : ''}${than}`;
};
const oMau = (n, L, chon, ten) => `<div class="omau" role="group" aria-label="${ten}"><b>${ten}</b><div>${L.map((c, i) => `<button data-to="${n}" data-i="${i}" style="--c:${c}" aria-label="${ten} ${i + 1}" aria-pressed="${i === chon}"></button>`).join('')}</div></div>`;
const nutXoay = (k, ten) => `<button class="ghost nutxoay" data-xoay="${k}" aria-label="${ten}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" ${k > 0 ? 'style="transform:scaleX(-1)"' : ''}><path d="M4 11a8 8 0 1 1 2.6 6.4M4 5v6h6"/></svg></button>`;
export function trangTu(o, moi = false, cuaHang = false) {
  hop = o; lanDau = moi; ban = cuaHang; quay = 'ngoai'; thu = {}; const K = cacNgan(); if (!K.some(([k]) => k === ngan)) ngan = K[0][0];
  o.innerHTML = `<div class="tudo ${moi ? 'moi' : ''} ${ban ? 'cuahang' : ''}"><section class="sando"><canvas aria-label="Avatar của bạn, kéo để xoay"></canvas><div class="khaymua"></div><div class="hangxoay">${nutXoay(-1, "Xoay trái")}${ban ? '<span class="gian"></span>' : '<button class="ghost" data-ngaunhien>Ngẫu nhiên</button>'}${nutXoay(1, "Xoay phải")}</div><button class="ghost xemlung" data-xoay="lung">Xem lưng</button><p class="moixoay">Kéo để xoay</p></section>
    <section class="khodo">${moi ? '<div class="dautu"><div><h1>Tạo avatar của bạn</h1><p>Đây là người bạn điều khiển trong trận. Sau này đổi lại lúc nào cũng được ở Tủ đồ.</p></div><button class="cta hot" data-xongava>Xong, vào chơi</button></div>' : ''}${ban ? `<div class="quayhang" role="tablist">${[['ngoai', 'Ngoại hình'], ['vat', 'Vật phẩm']].map(([k, t]) => `<button role="tab" data-quay="${k}" aria-selected="${k === quay}">${t}</button>`).join('')}</div>` : ''}<div class="ngando" role="tablist" ${ban && quay === 'vat' ? 'hidden' : ''}>${K.map(([k, n]) => `<button role="tab" data-ngan="${k}" aria-selected="${k === ngan}">${n.ten}</button>`).join('')}</div><div class="odo">${luoi()}</div></section></div>`; const cv = o.querySelector('canvas'); if (S) dungSan(cv); else setTimeout(() => { if (cv.isConnected) dungSan(cv); }, 90);      // danh sách đồ hiện trước, vườn dựng sau
}
function lamMoi(giuCuon) { if (!hop?.isConnected) return; const k = hop.querySelector('.odo'), y = k.scrollTop; k.innerHTML = luoi(); k.scrollTop = giuCuon ? y : 0; hop.querySelectorAll('[data-ngan]').forEach(b => b.setAttribute('aria-selected', b.dataset.ngan === ngan)); hop.querySelector('.khaymua').innerHTML = muaDo(); thayDo(); }
// trả về true nếu nút thuộc tủ đồ, 'xong' khi dựng xong lần đầu
export function bamTu(D) {
  if (!hop?.isConnected) return false; const o = structuredClone(boDo());
  if (D.quay) { quay = D.quay; hop.querySelectorAll('[data-quay]').forEach(b => b.setAttribute('aria-selected', b.dataset.quay === quay)); hop.querySelector('.ngando').hidden = quay === 'vat'; lamMoi(); return true; }
  if (D.ngan) { ngan = D.ngan; lamMoi(); hop.querySelector(`[data-ngan="${ngan}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; }
  if ('mac' in D) { const q = DO[ngan].find(q => q.ma === D.mac), m = q && [q.ma, q.m ?? (thu[ngan] || o[ngan])?.[1] ?? 0]; if (ban && thu[ngan]?.[0] === D.mac) delete thu[ngan]; else if (q && !coMon(ngan, q)) thu[ngan] = m; else { delete thu[ngan]; o[ngan] = m || null; luuDo(o); } lamMoi(1); if (S) S.nhun = 1; return true; }
  if (D.to && ban) { if (thu[D.to]) thu[D.to][1] = +D.i; lamMoi(1); return true; }
  if (D.to) { const i = +D.i; if (D.to === 'da') o.da = i; else { o[D.to] = [o[D.to]?.[0] || DO[D.to][0].ma, i]; if (thu[D.to]) thu[D.to][1] = i; } luuDo(o); lamMoi(1); return true; }
  if (D.bothu) { delete thu[D.bothu]; lamMoi(1); return true; }
  if (D.muado) { const n = D.muado, q = thu[n] && DO[n].find(q => q.ma === thu[n][0]); if (!q || coMon(n, q)) return true; const h = hangLuc(n, q.ma); if (h.het || !vi.tru(h.gia, q.ten)) { lamMoi(1); return true; } o[n] = thu[n]; delete thu[n]; themMon(n, q.ma, o); lamMoi(1); if (S) S.nhun = 1; return true; }
  if (D.xoay) { if (S) { if (D.xoay === 'lung') { const lung = Math.cos(S.dich) < 0, v = Math.round(S.dich / (2 * Math.PI)) * 2 * Math.PI; S.dich = lung ? v - .3 : v + Math.PI - .3; } else S.dich += D.xoay * Math.PI / 4; S.da = 0; S.can = 1; daXoay(); } return true; }
  if ('ngaunhien' in D) { thu = {}; luuDo(ngauNhien(coMon)); lamMoi(1); if (S) S.nhun = 1; return true; } if ('xongava' in D) { luuDo(o); return 'xong'; } return false;
}
/* ---------- sân khấu ---------- */
const daXoay = () => hop?.querySelector('.moixoay')?.classList.add('an');
function thayDo() { if (!S) return; if (S.root) { S.s.remove(S.root); boAvatar(S.root); } const { root, J } = dungAvatar(mac()); S.root = root; S.J = J; S.s.add(root); S.can = 1; }
function dungSan(canvas) {
  if (S) { canvas.replaceWith(S.canvas); S.goc = S.dich = -.35; S.da = 0; thayDo(); return S.chay(); }      // đã dựng rồi thì dùng lại, không làm từ đầu
  try { const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); S = { r, canvas, s: new THREE.Scene(), cam: new THREE.PerspectiveCamera(20, 1, .1, 100), goc: -.35, da: 0, nhun: 0, dem: 0, last: performance.now(), t: 0 }; } catch (e) { console.warn('Không dựng được sân khấu tủ đồ', e); S = null; return; }
  den(S.s); // bóng: một nguồn sáng riêng từ phía mặt trời chỉ để đổ bóng thật theo dáng avatar, thêm vệt tối sát đế giày cho chân chạm đất
  S.r.shadowMap.enabled = true; S.r.shadowMap.type = THREE.PCFShadowMap; const nang = new THREE.DirectionalLight('#ffe9cf', .5); nang.position.set(2.1, 5, -2.5); nang.castShadow = true; nang.shadow.mapSize.set(1024, 1024); nang.shadow.radius = 3; nang.shadow.bias = -.0008; Object.assign(nang.shadow.camera, { left: -2.6, right: 2.6, top: 3.4, bottom: -2.2, near: .5, far: 12 }); S.s.add(nang);
  const dat = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#1c2f4a', opacity: .42, depthWrite: false })); dat.position.y = .034; dat.receiveShadow = true; S.s.add(dat);
  const bong = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float k; float o(vec2 p,vec2 b,float m){ vec2 q = abs(p)-b; return 1.-smoothstep(0.,m,length(max(q,0.))); } void main(){ vec2 c = vec2(abs(u.x)-.27,u.y-.06); float a = o(c,vec2(.2,.27),.13)*.62; a = max(a,o(u-vec2(0.,.05),vec2(.38,.22),.5)*.4); gl_FragColor = vec4(.1,.13,.24,a*k); }' })); bong.position.y = .037; bong.renderOrder = 1; S.bong = bong; S.s.add(bong); S.vuon = dungVuon(); S.s.add(S.vuon.G); thayDo();
  let x0 = null; canvas.onpointerdown = e => { x0 = e.clientX; if (S) S.da = 0; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (x0 == null || !S) return; const d = (e.clientX - x0) * .013; S.goc += d; S.dich = S.goc; S.da = d; x0 = e.clientX; S.can = 1; daXoay(); }; canvas.onpointerup = canvas.onpointercancel = () => { x0 = null; };
  const minh = S; S.dich = S.goc; const vong = now => { if (S !== minh) return; if (!canvas.isConnected) { minh.quay = false; minh.w = 0; minh.r.setSize(2, 2, false); return; } requestAnimationFrame(vong); if (document.hidden || !canvas.offsetParent) { S.last = now; return; } const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const che = h - (hop?.querySelector('.khaymua')?.offsetTop ?? h); if (w !== S.w || h !== S.h || che !== S.che || S.cam2 !== !!S.J.cam) { S.cam2 = !!S.J.cam; S.w = w; S.h = h; S.r.setSize(w, h, false); S.cam.aspect = w / h; S.che = che; const con = Math.max(80, h - che); S.cao = Math.max(4.5, (S.cam2 ? 3.55 : 3) / (w / con)) * h / con; S.cam.setViewOffset(w, h, 0, che / 2, w, h); S.cam.updateProjectionMatrix(); S.can = 1; } if (!S.nong) { S.last = now; if (!S.dangDung) { S.dangDung = true; dungDan(S.r, S.s, S.cam, () => S === minh && canvas.isConnected).catch(() => true).then(ok => { minh.dangDung = false; if (ok) { minh.nong = true; minh.can = 1; } }); } return; } if (giam.matches && !S.can) return; S.can = 0;
    const dt = Math.max(0, Math.min(.05, (now - S.last) / 1000)); { const ms = now - S.last; if (ms < 400) { S.tb = (S.tb ?? 16) * .95 + ms * .05; if (++S.dem > 50 && S.tb > 27 && S.r.getPixelRatio() > 1) { S.r.setPixelRatio(Math.max(1, S.r.getPixelRatio() - .5)); S.r.setSize(S.w, S.h, false); S.dem = 0; S.tb = 16; } } } S.last = now; S.t += dt; if (S.nhun === 1) S.vuon.no(S.t); const D = S.cao / 2 / GOC, lac = giam.matches ? 0 : Math.sin(S.t * .3) * .45 + S.goc * .12; S.cam.position.set(lac, 2.15, D); S.cam.lookAt(0, 1.72, 0); S.dc = .5 + Math.atan2(.43, D) / (20 * Math.PI / 180) + S.che / 2 / S.h; S.nhun = Math.max(0, S.nhun - dt * 2.6); dangDung(S.J, giam.matches ? 1 : S.t); if (x0 == null) { S.da *= Math.exp(-dt * 4.5); if (Math.abs(S.da) < .0006) S.da = 0; S.dich += S.da; } const con = S.dich - S.goc; S.goc += giam.matches ? con : con * (1 - Math.exp(-dt * 11)); const cu = S.nut; S.nut = Math.cos(S.dich) < 0; if (cu !== S.nut) { const b = hop?.querySelector('.xemlung'); if (b) b.textContent = S.nut ? 'Xem mặt trước' : 'Xem lưng'; } S.bong.rotation.y = S.goc; S.bong.material.uniforms.k.value = 1 - S.root.position.y * 2.2; S.vuon.bay(S.t, S.w, S.h, S.dc); const n = giam.matches ? 0 : Math.sin(S.nhun * Math.PI); S.root.position.y = n * .22; S.root.rotation.y = S.goc; S.r.render(S.s, S.cam); if (!S.hien) { S.hien = true; canvas.classList.add('co'); } }; S.chay = () => { if (minh.quay) return; minh.quay = true; minh.last = performance.now(); requestAnimationFrame(vong); }; S.chay();
}
// vào trận: trả hết bộ nhớ đồ họa
export function boSan() { if (C) { C.r.dispose(); C.r.forceContextLoss(); C = null; } if (!S) return; const { r, root, vuon } = S; S = null; vuon?.bo(); if (root) boAvatar(root); r.dispose(); r.forceContextLoss(); }
