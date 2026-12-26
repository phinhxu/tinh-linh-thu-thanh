/**
 * Máy chủ tài khoản của Tinh Linh Thủ Thành, chạy trên Google Apps Script, dữ liệu nằm trong Google Sheet của bạn.
 * Mỗi tài khoản một dòng ở trang "TaiKhoan". Mã số không lưu nguyên văn, chỉ lưu bản băm nên không ai đọc ngược lại được.
 * Cách cài: xem file HUONG-DAN.md.
 */
var TRANG = 'TaiKhoan', COT = ['id', 'muoi', 'ma', 'the', 'luu', 'luc_luu', 'luc_tao', 'so_lan_sai', 'khoa_toi'];
var SAI_TOI_DA = 5, KHOA_PHUT = 15, LUU_TOI_DA = 45000, TAO_MOI_GIO = 200;

function doGet() { return tra_({ ok: true, ten: 'Tinh Linh Thu Thanh' }); }
function doPost(e) {
  var khoa = LockService.getScriptLock();
  try {
    var q = JSON.parse(e.postData.contents), lam = { tao: tao_, vao: vao_, tai: tai_, luu: luu_, ra: ra_ }[q.viec];
    if (!lam) return tra_({ loi: 'viec-la' });
    if (!khoa.tryLock(15000)) return tra_({ loi: 'ban' });
    return tra_(lam(q));
  } catch (x) { console.error(x); return tra_({ loi: 'may-chu' }); } finally { try { khoa.releaseLock(); } catch (x) { } }
}
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function trang_() {
  var b = SpreadsheetApp.getActiveSpreadsheet(), t = b.getSheetByName(TRANG);
  if (!t) { t = b.insertSheet(TRANG); t.getRange(1, 1, t.getMaxRows(), COT.length).setNumberFormat('@'); t.getRange(1, 1, 1, COT.length).setValues([COT]); t.setFrozenRows(1); }
  return t;
}
function chuan_(id) { id = String(id || '').trim().toLowerCase(); return /^[a-z0-9_]{3,16}$/.test(id) ? id : ''; }
function maDung_(ma) { return /^[0-9]{6,12}$/.test(String(ma || '')); }
function tim_(t, id) {
  var n = t.getLastRow() - 1; if (n < 1) return null; var A = t.getRange(2, 1, n, 1).getValues();
  for (var i = 0; i < n; i++) if (String(A[i][0]) === id) { var v = t.getRange(i + 2, 1, 1, COT.length).getValues()[0], o = { dong: i + 2 }; COT.forEach(function (c, k) { o[c] = String(v[k]); }); return o; }
  return null;
}
function ghi_(t, dong, o) { for (var c in o) t.getRange(dong, COT.indexOf(c) + 1).setValue(String(o[c])); }
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function tieu_() { var p = PropertiesService.getScriptProperties(), k = p.getProperty('TIEU'); if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('TIEU', k); } return k; }
function bam_(ma, muoi) { var k = tieu_(), h = muoi + ma; for (var i = 0; i < 300; i++) h = hex_(Utilities.computeHmacSha256Signature(h + muoi, k)); return h; }
function bamThe_(the) { return hex_(Utilities.computeHmacSha256Signature(String(the), tieu_())); }
function theMoi_() { return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); }
function luuDung_(s) { return typeof s === 'string' && s.length > 1 && s.length <= LUU_TOI_DA && s.charAt(0) === '{'; }

function tao_(q) {
  var id = chuan_(q.id); if (!id) return { loi: 'id-sai' }; if (!maDung_(q.ma)) return { loi: 'ma-sai-dang' };
  var t = trang_(); if (tim_(t, id)) return { loi: 'trung-id' };
  var c = CacheService.getScriptCache(), so = +(c.get('tao') || 0); if (so >= TAO_MOI_GIO) return { loi: 'ban' }; c.put('tao', String(so + 1), 3600);
  var muoi = Utilities.getUuid(), the = theMoi_(), luc = Date.now(); if (!luuDung_(q.luu)) return { loi: 'luu-sai' };
  var dong = t.getLastRow() + 1; t.getRange(dong, 1, 1, COT.length).setNumberFormat('@').setValues([[id, muoi, bam_(q.ma, muoi), bamThe_(the), q.luu, String(luc), String(luc), '0', '0']]);
  return { ok: true, id: id, the: the, luc: luc };
}
function vao_(q) {
  var id = chuan_(q.id), t = trang_(), o = id && tim_(t, id), nay = Date.now(); if (!o || !maDung_(q.ma)) return { loi: 'sai' };
  if (+o.khoa_toi > nay) return { loi: 'khoa', phut: Math.ceil((+o.khoa_toi - nay) / 60000) };
  if (bam_(q.ma, o.muoi) !== o.ma) { var s = (+o.so_lan_sai || 0) + 1, k = s >= SAI_TOI_DA; ghi_(t, o.dong, { so_lan_sai: k ? 0 : s, khoa_toi: k ? nay + KHOA_PHUT * 60000 : 0 }); return k ? { loi: 'khoa', phut: KHOA_PHUT } : { loi: 'sai' }; }
  var the = theMoi_(); ghi_(t, o.dong, { the: bamThe_(the), so_lan_sai: 0, khoa_toi: 0 });           // vào ở máy mới thì máy cũ tự thoát, nên không có hai bản chơi song song
  return { ok: true, id: id, the: the, luu: o.luu, luc: +o.luc_luu };
}
function chu_(q) { var t = trang_(), o = tim_(t, chuan_(q.id)); return o && q.the && o.the === bamThe_(q.the) ? { t: t, o: o } : null; }
function tai_(q) { var c = chu_(q); return c ? { ok: true, luu: c.o.luu, luc: +c.o.luc_luu } : { loi: 'het-phien' }; }
function luu_(q) { var c = chu_(q); if (!c) return { loi: 'het-phien' }; if (!luuDung_(q.luu)) return { loi: 'luu-sai' }; var luc = Date.now(); ghi_(c.t, c.o.dong, { luu: q.luu, luc_luu: luc }); return { ok: true, luc: luc }; }
function ra_(q) { var c = chu_(q); if (c) ghi_(c.t, c.o.dong, { the: '' }); return { ok: true }; }

/* Người chơi quên mã số: điền ID và mã mới vào hai dòng dưới, chọn hàm datLaiMa ở thanh trên rồi bấm Chạy. Xong nhớ xóa mã vừa điền. */
function datLaiMa() {
  var ID = '', MA_MOI = '';
  var id = chuan_(ID); if (!id || !maDung_(MA_MOI)) throw new Error('Điền ID và mã mới từ 6 tới 12 số'); var t = trang_(), o = tim_(t, id); if (!o) throw new Error('Không có ID này');
  var muoi = Utilities.getUuid(); ghi_(t, o.dong, { muoi: muoi, ma: bam_(MA_MOI, muoi), the: '', so_lan_sai: 0, khoa_toi: 0 }); console.log('Đã đổi mã cho ' + id);
}
