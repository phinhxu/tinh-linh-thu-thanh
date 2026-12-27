// Tự lấy bản mới: mỗi lần mở game hoặc quay lại game thì hỏi phien-ban.json, khác số đang chạy là tải lại trang bằng địa chỉ mới (tránh bản cũ máy còn nhớ).
const NAY = new URL(import.meta.url).searchParams.get('v'), DA = 'tinh-linh-thu-thanh-ban'; let lan = 0, dang = false;
{ const u = new URL(location.href); if (u.searchParams.has('ban')) { u.searchParams.delete('ban'); history.replaceState(history.state, '', u); } }
// ranh(): lúc này tải lại được không. truoc(): việc cần làm xong trước khi tải lại
export async function xemBan(ranh, truoc) {
  if (!NAY || dang || document.hidden || Date.now() - lan < 5000) return; lan = Date.now(); dang = true;
  try {
    const r = await fetch(`phien-ban.json?t=${Date.now()}`, { cache: 'no-store' }), v = r.ok && (await r.json()).v; if (!/^\d{14}$/.test(v) || v <= NAY || !ranh()) return;
    const cu = JSON.parse(sessionStorage.getItem(DA) || '[]'); if (cu[0] === v && Date.now() - cu[1] < 6e4) return;      // vừa thử mà vẫn ra bản cũ thì đợi một phút, không tải lại liên tục
    await truoc(); if (!ranh()) return; sessionStorage.setItem(DA, JSON.stringify([v, Date.now()])); const u = new URL(location.href); u.searchParams.set('ban', v); location.replace(u);
  } catch { /* mất mạng thì chơi tiếp bản đang có */ } finally { dang = false; }
}
