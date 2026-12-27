-- Máy chủ tài khoản của Tinh Linh Thủ Thành trên Supabase. Chạy cả file trong SQL Editor; chạy lại lần nữa cũng không mất dữ liệu.
-- Mọi bảng nằm trong ngăn "rieng", trình duyệt không đọc được. Game chỉ gọi được một hàm: public.tai_khoan.
-- Mã số không lưu nguyên văn, chỉ lưu bản băm bcrypt nên không ai đọc ngược lại được.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists rieng;
revoke all on schema rieng from public, anon, authenticated;

create table if not exists rieng.tai_khoan (
  id text primary key check (id ~ '^[a-z0-9_]{3,16}$'),
  ma text not null,                                   -- mã số đã băm
  the text not null default '',                       -- thẻ đăng nhập đã băm, trống là chưa đăng nhập ở đâu
  luu text not null,                                  -- tiến trình game
  luc_luu timestamptz not null default now(),
  luc_tao timestamptz not null default now(),
  luc_vao timestamptz not null default now(),
  so_lan_sai int not null default 0,
  khoa_toi timestamptz                                -- tạm khóa vì nhập sai mã nhiều lần
);
-- các bản lưu cũ để khôi phục khi cần: cách nhau ít nhất 6 giờ, giữ 10 bản gần nhất mỗi người
create table if not exists rieng.ban_luu (
  so bigint generated always as identity primary key,
  id text not null references rieng.tai_khoan(id) on delete cascade,
  luc timestamptz not null default now(),
  luu text not null
);
create index if not exists ban_luu_id on rieng.ban_luu (id, so desc);
-- đếm số lần gọi theo từng khung giờ, chặn phá máy chủ
create table if not exists rieng.han_muc (khoa text, khung timestamptz, so int not null default 0, primary key (khoa, khung));
alter table rieng.tai_khoan enable row level security;
alter table rieng.ban_luu enable row level security;
alter table rieng.han_muc enable row level security;
revoke all on all tables in schema rieng from public, anon, authenticated;

create or replace function rieng.bam_the(t text) returns text language sql immutable set search_path = '' as
$$ select encode(extensions.digest(t, 'sha256'), 'hex') $$;
create or replace function rieng.luu_dung(s text) returns boolean language sql immutable set search_path = '' as
$$ select coalesce(length(s) between 2 and 45000 and left(s, 1) = '{', false) $$;
create or replace function rieng.ms(t timestamptz) returns bigint language sql immutable set search_path = '' as
$$ select floor(extract(epoch from t) * 1000)::bigint $$;
-- địa chỉ mạng của người gọi
create or replace function rieng.noi_goi() returns text language plpgsql stable set search_path = '' as $$
declare h json;
begin
  h := nullif(current_setting('request.headers', true), '')::json;
  return coalesce(h->>'cf-connecting-ip', trim(split_part(h->>'x-forwarded-for', ',', 1)), '');
exception when others then return ''; end $$;
-- true nếu còn trong hạn mức mỗi giờ
create or replace function rieng.con_han(k text, toi_da int) returns boolean language plpgsql set search_path = '' as $$
declare n int; g timestamptz := date_trunc('hour', now());
begin
  insert into rieng.han_muc as h values (k, g, 1) on conflict (khoa, khung) do update set so = h.so + 1 returning so into n;
  if n = 1 then delete from rieng.han_muc where khung < g - interval '2 hours'; end if;
  return n <= toi_da;
end $$;

-- luật tài khoản gốc; cửa cho game gọi là public.tai_khoan ở phần 2
create or replace function rieng.tk_goc(q jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  viec text := q->>'viec'; v_id text := lower(trim(coalesce(q->>'id', ''))); v_ma text := coalesce(q->>'ma', ''); v_the text := coalesce(q->>'the', ''); v_luu text := q->>'luu';
  o rieng.tai_khoan; t text; nay timestamptz := clock_timestamp(); n int; ip text;
begin
  if viec = 'tao' then
    if v_id !~ '^[a-z0-9_]{3,16}$' then return '{"loi":"id-sai"}'; end if;
    if v_ma !~ '^[0-9]{6,12}$' then return '{"loi":"ma-sai-dang"}'; end if;
    if not rieng.luu_dung(v_luu) then return '{"loi":"luu-sai"}'; end if;
    if exists (select 1 from rieng.tai_khoan where id = v_id) then return '{"loi":"trung-id"}'; end if;
    ip := rieng.noi_goi(); if not rieng.con_han('tao', 2000) or ip <> '' and not rieng.con_han('tao ' || ip, 60) then return '{"loi":"ban"}'; end if;
    t := encode(extensions.gen_random_bytes(32), 'hex');
    insert into rieng.tai_khoan (id, ma, the, luu, luc_luu) values (v_id, extensions.crypt(v_ma, extensions.gen_salt('bf', 10)), rieng.bam_the(t), v_luu, nay) on conflict do nothing;
    if not found then return '{"loi":"trung-id"}'; end if;
    return jsonb_build_object('ok', true, 'id', v_id, 'the', t, 'luc', rieng.ms(nay));
  elsif viec = 'vao' then
    if v_ma !~ '^[0-9]{6,12}$' then return '{"loi":"sai"}'; end if;
    ip := rieng.noi_goi(); if ip <> '' and not rieng.con_han('vao ' || ip, 300) then return '{"loi":"ban"}'; end if;
    select * into o from rieng.tai_khoan where id = v_id for update; if not found then return '{"loi":"sai"}'; end if;
    if o.khoa_toi > nay then return jsonb_build_object('loi', 'khoa', 'phut', ceil(extract(epoch from o.khoa_toi - nay) / 60)::int); end if;
    if extensions.crypt(v_ma, o.ma) <> o.ma then                      -- sai 5 lần liền thì khóa 15 phút
      n := o.so_lan_sai + 1; update rieng.tai_khoan set so_lan_sai = case when n >= 5 then 0 else n end, khoa_toi = case when n >= 5 then nay + interval '15 minutes' end where id = v_id;
      return case when n >= 5 then '{"loi":"khoa","phut":15}' else '{"loi":"sai"}' end::jsonb;
    end if;
    t := encode(extensions.gen_random_bytes(32), 'hex');              -- vào ở máy mới thì máy cũ tự thoát, nên không có hai bản chơi song song
    update rieng.tai_khoan set the = rieng.bam_the(t), so_lan_sai = 0, khoa_toi = null, luc_vao = nay where id = v_id;
    return jsonb_build_object('ok', true, 'id', v_id, 'the', t, 'luu', o.luu, 'luc', rieng.ms(o.luc_luu));
  elsif viec in ('tai', 'luu', 'ra') then
    if v_the = '' then return '{"loi":"het-phien"}'; end if;
    if viec = 'tai' then
      select * into o from rieng.tai_khoan where id = v_id and the = rieng.bam_the(v_the); if not found then return '{"loi":"het-phien"}'; end if;
      return jsonb_build_object('ok', true, 'luu', o.luu, 'luc', rieng.ms(o.luc_luu));
    end if;
    select * into o from rieng.tai_khoan where id = v_id and the = rieng.bam_the(v_the) for update;
    if viec = 'ra' then if found then update rieng.tai_khoan set the = '' where id = v_id; end if; return '{"ok":true}'; end if;
    if not found then return '{"loi":"het-phien"}'; end if;
    if not rieng.luu_dung(v_luu) then return '{"loi":"luu-sai"}'; end if;
    if o.luu <> v_luu and not exists (select 1 from rieng.ban_luu where id = v_id and luc > nay - interval '6 hours') then
      insert into rieng.ban_luu (id, luc, luu) values (v_id, nay, o.luu);
      delete from rieng.ban_luu where id = v_id and so not in (select so from rieng.ban_luu where id = v_id order by so desc limit 10);
    end if;
    update rieng.tai_khoan set luu = v_luu, luc_luu = nay where id = v_id;
    return jsonb_build_object('ok', true, 'luc', rieng.ms(nay));
  end if;
  return '{"loi":"viec-la"}';
end $$;
/* ================= PHẦN 2: QUẢN TRỊ ================= */
alter table rieng.tai_khoan add column if not exists cam boolean not null default false, add column if not exists ly_do_cam text not null default '', add column if not exists tom jsonb not null default '{}';
-- tóm tắt tiến trình để tìm và xếp nhanh, tự tính lại mỗi lần lưu
create or replace function rieng.tom_tat(s text) returns jsonb language plpgsql immutable set search_path = '' as $$
declare d jsonb;
begin
  d := (s::jsonb->>'d')::jsonb;
  return jsonb_build_object('ten', left(coalesce(d->>'name', ''), 14), 'ngoc', coalesce((d->>'gems')::numeric, 0), 'unit', (select count(*) from jsonb_object_keys(d->'owned')), 'man', (select count(*) from jsonb_object_keys(d->'cleared')), 'xp', coalesce((d->>'xp')::numeric, 0));
exception when others then return '{}'; end $$;
create or replace function rieng.dat_tom() returns trigger language plpgsql set search_path = '' as $$ begin new.tom := rieng.tom_tat(new.luu); return new; end $$;
drop trigger if exists dat_tom on rieng.tai_khoan;
create trigger dat_tom before insert or update of luu on rieng.tai_khoan for each row execute function rieng.dat_tom();
update rieng.tai_khoan set luu = luu where tom = '{}';

-- người quản trị: chu (toàn quyền), van_hanh (quà, khóa, khôi phục), ho_tro (xem, đặt lại mã số)
create table if not exists rieng.quan_tri (
  uid uuid primary key references auth.users(id) on delete cascade,
  email text not null, vai_tro text not null check (vai_tro in ('chu', 'van_hanh', 'ho_tro')), luc_tao timestamptz not null default now()
);
create table if not exists rieng.thu (
  so bigint generated always as identity primary key,
  ma uuid not null unique,                            -- mã chống gửi trùng khi bấm hai lần hoặc mạng chập chờn
  tieu_de text not null, noi_dung text not null default '', qua jsonb not null, tat_ca boolean not null, luc timestamptz not null default now(), het timestamptz not null,
  email text not null, ly_do text not null, thu_hoi boolean not null default false
);
create table if not exists rieng.thu_toi (thu bigint references rieng.thu(so) on delete cascade, id text references rieng.tai_khoan(id) on delete cascade, luc_nhan timestamptz, primary key (thu, id));
create index if not exists thu_toi_cho on rieng.thu_toi (id) where luc_nhan is null;
create table if not exists rieng.nhat_ky (so bigint generated always as identity primary key, luc timestamptz not null default now(), email text not null, viec text not null, id text, ly_do text not null default '', chi_tiet jsonb not null default '{}');
create index if not exists nhat_ky_id on rieng.nhat_ky (id, so desc);
alter table rieng.quan_tri enable row level security;
alter table rieng.thu enable row level security;
alter table rieng.thu_toi enable row level security;
alter table rieng.nhat_ky enable row level security;

-- cửa duy nhất cho game: luật tài khoản, cộng khóa tài khoản và hộp thư. Quà chỉ được đánh dấu đã nhận khi bản lưu có quà đó về tới máy chủ, nên không mất quà và không nhận hai lần
create or replace function public.tai_khoan(q jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare r jsonb; viec text := q->>'viec'; v_id text := lower(trim(coalesce(q->>'id', ''))); o rieng.tai_khoan; da bigint[];
begin
  if viec = 'thu' then
    if coalesce(q->>'the', '') = '' or not exists (select 1 from rieng.tai_khoan where id = v_id and the = rieng.bam_the(q->>'the')) then return '{"loi":"het-phien"}'; end if;
    return jsonb_build_object('ok', true, 'ds', coalesce((select jsonb_agg(jsonb_build_object('so', t.so, 'tieu_de', t.tieu_de, 'noi_dung', t.noi_dung, 'qua', t.qua, 'luc', rieng.ms(t.luc), 'het', rieng.ms(t.het)) order by t.so desc)
      from rieng.thu_toi g join rieng.thu t on t.so = g.thu where g.id = v_id and g.luc_nhan is null and not t.thu_hoi and t.het > now()), '[]'));
  end if;
  r := rieng.tk_goc(q); if r->>'ok' is distinct from 'true' then return r; end if;
  if viec = 'vao' then
    select * into o from rieng.tai_khoan where id = v_id;
    if o.cam then update rieng.tai_khoan set the = '' where id = v_id; return jsonb_build_object('loi', 'cam', 'ly_do', o.ly_do_cam); end if;
  elsif viec = 'luu' and exists (select 1 from rieng.thu_toi where id = v_id and luc_nhan is null) then
    begin
      select array_agg(x::bigint) into da from jsonb_array_elements_text((((q->>'luu')::jsonb->>'d')::jsonb)->'thu') x;
      update rieng.thu_toi set luc_nhan = now() where id = v_id and luc_nhan is null and thu = any(da);
    exception when others then null; end;
  end if;
  if viec in ('vao', 'tai', 'luu') then r := r || jsonb_build_object('thu', (select count(*) from rieng.thu_toi g join rieng.thu t on t.so = g.thu where g.id = v_id and g.luc_nhan is null and not t.thu_hoi and t.het > now())); end if;
  return r;
end $$;

-- cửa duy nhất cho trang quản trị: phải đăng nhập Supabase Auth và có tên trong rieng.quan_tri
create or replace function public.quan_tri(q jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  toi rieng.quan_tri; viec text := q->>'viec'; v_id text := lower(trim(coalesce(q->>'id', ''))); ly text := left(trim(coalesce(q->>'ly_do', '')), 200);
  o rieng.tai_khoan; t rieng.thu; b rieng.ban_luu; kq jsonb; ma_moi text; n int; tr int := greatest(0, coalesce((q->>'trang')::int, 0)); tim text := lower(trim(coalesce(q->>'tim', '')));
  v_qua jsonb; ngoc int; ids text[]; tc boolean; ngay int;
  TRAN_MOT constant int := 20000;    -- ngọc tối đa trong một thư gửi riêng
  TRAN_TAT constant int := 2000;     -- ngọc tối đa trong một thư gửi tất cả
  LAN_TAT constant int := 3;         -- số thư gửi tất cả trong 24 giờ
begin
  select * into toi from rieng.quan_tri where uid = auth.uid(); if not found then return '{"loi":"khong-quyen"}'; end if;
  if viec = 'toi' then return jsonb_build_object('ok', true, 'email', toi.email, 'vai_tro', toi.vai_tro, 'tran_mot', TRAN_MOT, 'tran_tat', TRAN_TAT); end if;
  if toi.vai_tro = 'ho_tro' and viec not in ('tong', 'ds', 'xem', 'doi_ma', 'thu_ds', 'nhat_ky') or viec = 'sao_luu' and toi.vai_tro <> 'chu' then return '{"loi":"khong-quyen"}'; end if;
  if viec in ('doi_ma', 'khoa', 'mo_khoa', 'khoi_phuc', 'gui', 'thu_hoi') and length(ly) < 3 then return '{"loi":"thieu-ly-do"}'; end if;

  if viec = 'tong' then
    return (select jsonb_build_object('ok', true, 'tong', count(*), 'moi', count(*) filter (where luc_tao > now() - interval '24 hours'), 'ngay', count(*) filter (where luc_luu > now() - interval '24 hours'), 'tuan', count(*) filter (where luc_luu > now() - interval '7 days'), 'cam', count(*) filter (where cam)) from rieng.tai_khoan);
  elsif viec = 'ds' then
    return jsonb_build_object('ok', true,
      'tong', (select count(*) from rieng.tai_khoan where (tim = '' or position(tim in id) > 0 or position(tim in lower(tom->>'ten')) > 0) and (not coalesce((q->>'cam')::boolean, false) or cam)),
      'ds', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'tom', x.tom, 'cam', x.cam, 'tao', rieng.ms(x.luc_tao), 'choi', rieng.ms(x.luc_luu)) order by x.stt) from (
        select *, row_number() over (order by case when q->>'xep' = 'ngoc' then (tom->>'ngoc')::numeric when q->>'xep' = 'man' then (tom->>'man')::numeric when q->>'xep' = 'tao' then extract(epoch from luc_tao) else extract(epoch from luc_luu) end desc nulls last, id) stt
        from rieng.tai_khoan where (tim = '' or position(tim in id) > 0 or position(tim in lower(tom->>'ten')) > 0) and (not coalesce((q->>'cam')::boolean, false) or cam) order by stt limit 50 offset tr * 50) x), '[]'));
  elsif viec = 'nhat_ky' then
    return jsonb_build_object('ok', true, 'ds', coalesce((select jsonb_agg(jsonb_build_object('luc', rieng.ms(x.luc), 'email', x.email, 'viec', x.viec, 'id', x.id, 'ly_do', x.ly_do, 'chi_tiet', x.chi_tiet) order by x.so desc) from (select * from rieng.nhat_ky where v_id = '' or id = v_id order by so desc limit 50 offset tr * 50) x), '[]'));
  elsif viec = 'thu_ds' then
    return jsonb_build_object('ok', true, 'ds', coalesce((select jsonb_agg(jsonb_build_object('so', x.so, 'tieu_de', x.tieu_de, 'noi_dung', x.noi_dung, 'qua', x.qua, 'tat_ca', x.tat_ca, 'luc', rieng.ms(x.luc), 'het', rieng.ms(x.het), 'email', x.email, 'ly_do', x.ly_do, 'thu_hoi', x.thu_hoi,
      'toi', (select count(*) from rieng.thu_toi g where g.thu = x.so), 'nhan', (select count(*) from rieng.thu_toi g where g.thu = x.so and g.luc_nhan is not null), 'ai', (select jsonb_agg(y.id) from (select g.id from rieng.thu_toi g where g.thu = x.so and not x.tat_ca order by g.id limit 5) y)) order by x.so desc) from (select * from rieng.thu order by so desc limit 50 offset tr * 50) x), '[]'));
  elsif viec = 'thu_hoi' then
    update rieng.thu set thu_hoi = true where so = (q->>'so')::bigint and not thu_hoi returning * into t; if not found then return '{"loi":"khong-co"}'; end if;
    insert into rieng.nhat_ky (email, viec, ly_do, chi_tiet) values (toi.email, viec, ly, jsonb_build_object('so', t.so, 'tieu_de', t.tieu_de)); return '{"ok":true}';
  elsif viec = 'gui' then
    if exists (select 1 from rieng.thu where thu.ma = (q->>'ma')::uuid) then return '{"ok":true,"da_gui":true}'; end if;
    tc := coalesce((q->>'tat_ca')::boolean, false); v_qua := q->'qua'; ngoc := coalesce((v_qua->>'ngoc')::int, 0); ngay := least(90, greatest(1, coalesce((q->>'ngay')::int, 30)));
    if length(trim(coalesce(q->>'tieu_de', ''))) < 2 then return '{"loi":"thieu-tieu-de"}'; end if;
    if ngoc < 0 or ngoc > (case when tc then TRAN_TAT else TRAN_MOT end) then return '{"loi":"qua-tran"}'; end if;
    if exists (select 1 from jsonb_each_text(coalesce(v_qua->'manh', '{}')) where key !~ '^[0-9]{1,2}$' or value !~ '^[0-9]{1,3}$' or value::int = 0) or exists (select 1 from jsonb_each_text(coalesce(v_qua->'unit', '{}')) where key !~ '^[0-9]{1,2}$' or value !~ '^[1-9]$') then return '{"loi":"qua-sai"}'; end if;
    v_qua := jsonb_build_object('ngoc', ngoc, 'manh', coalesce(v_qua->'manh', '{}'), 'unit', coalesce(v_qua->'unit', '{}'));
    if ngoc = 0 and v_qua->'manh' = '{}' and v_qua->'unit' = '{}' then return '{"loi":"qua-trong"}'; end if;
    if tc then
      perform pg_advisory_xact_lock(771); if (select count(*) from rieng.thu where tat_ca and luc > now() - interval '24 hours') >= LAN_TAT then return '{"loi":"het-luot-tat-ca"}'; end if;
      select array_agg(id) into ids from rieng.tai_khoan;
    else
      select array_agg(distinct lower(trim(x))) into ids from jsonb_array_elements_text(coalesce(q->'toi', '[]')) x where trim(x) <> '';
      if coalesce(cardinality(ids), 0) not between 1 and 200 then return '{"loi":"thieu-nguoi-nhan"}'; end if;
      select jsonb_agg(x) into kq from unnest(ids) x where not exists (select 1 from rieng.tai_khoan where id = x); if kq is not null then return jsonb_build_object('loi', 'id-khong-co', 'ds', kq); end if;
    end if;
    insert into rieng.thu (ma, tieu_de, noi_dung, qua, tat_ca, het, email, ly_do) values ((q->>'ma')::uuid, left(trim(q->>'tieu_de'), 60), left(trim(coalesce(q->>'noi_dung', '')), 500), v_qua, tc, now() + ngay * interval '1 day', toi.email, ly) on conflict (ma) do nothing returning * into t;
    if not found then return '{"ok":true,"da_gui":true}'; end if;
    insert into rieng.thu_toi (thu, id) select t.so, unnest(ids); get diagnostics n = row_count;
    insert into rieng.nhat_ky (email, viec, id, ly_do, chi_tiet) values (toi.email, viec, case when not tc and n = 1 then ids[1] end, ly, jsonb_build_object('so', t.so, 'tieu_de', t.tieu_de, 'qua', t.qua, 'tat_ca', tc, 'toi', n));
    return jsonb_build_object('ok', true, 'toi', n);
  elsif viec = 'sao_luu' then
    if tr = 0 then insert into rieng.nhat_ky (email, viec) values (toi.email, viec); end if;
    return jsonb_build_object('ok', true, 'ds', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'luu', x.luu, 'luc_tao', x.luc_tao, 'luc_luu', x.luc_luu, 'cam', x.cam) order by x.id) from (select * from rieng.tai_khoan order by id limit 200 offset tr * 200) x), '[]'));
  end if;

  -- các việc trên một người chơi
  select * into o from rieng.tai_khoan where id = v_id for update; if not found then return '{"loi":"khong-co"}'; end if;
  if viec = 'xem' then
    return jsonb_build_object('ok', true, 'id', o.id, 'luu', o.luu, 'cam', o.cam, 'ly_do_cam', o.ly_do_cam, 'tao', rieng.ms(o.luc_tao), 'choi', rieng.ms(o.luc_luu), 'vao', rieng.ms(o.luc_vao), 'dang_vao', o.the <> '', 'khoa_toi', case when o.khoa_toi > now() then rieng.ms(o.khoa_toi) end,
      'ban', coalesce((select jsonb_agg(jsonb_build_object('so', x.so, 'luc', rieng.ms(x.luc), 'tom', rieng.tom_tat(x.luu)) order by x.so desc) from rieng.ban_luu x where x.id = v_id), '[]'),
      'thu', coalesce((select jsonb_agg(jsonb_build_object('so', x.so, 'tieu_de', x.tieu_de, 'qua', x.qua, 'luc', rieng.ms(x.luc), 'nhan', rieng.ms(x.luc_nhan), 'thu_hoi', x.thu_hoi, 'het', rieng.ms(x.het)) order by x.so desc) from (select u.*, g.luc_nhan from rieng.thu_toi g join rieng.thu u on u.so = g.thu where g.id = v_id order by u.so desc limit 20) x), '[]'));
  elsif viec = 'doi_ma' then
    ma_moi := lpad(((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint) % 100000000)::text, 8, '0');
    update rieng.tai_khoan set ma = extensions.crypt(ma_moi, extensions.gen_salt('bf', 10)), the = '', so_lan_sai = 0, khoa_toi = null where id = v_id;
    insert into rieng.nhat_ky (email, viec, id, ly_do) values (toi.email, viec, v_id, ly); return jsonb_build_object('ok', true, 'ma', ma_moi);
  elsif viec in ('khoa', 'mo_khoa') then
    update rieng.tai_khoan set cam = viec = 'khoa', ly_do_cam = case when viec = 'khoa' then ly else '' end, the = case when viec = 'khoa' then '' else the end where id = v_id;
    insert into rieng.nhat_ky (email, viec, id, ly_do) values (toi.email, viec, v_id, ly); return '{"ok":true}';
  elsif viec = 'khoi_phuc' then
    select * into b from rieng.ban_luu where so = (q->>'so')::bigint and id = v_id; if not found then return '{"loi":"khong-co"}'; end if;
    insert into rieng.ban_luu (id, luu) values (v_id, o.luu);      -- giữ lại bản hiện tại phòng khi khôi phục nhầm
    update rieng.tai_khoan set luu = b.luu, luc_luu = now(), the = '' where id = v_id;
    begin update rieng.thu_toi g set luc_nhan = null where g.id = v_id and g.luc_nhan is not null and not coalesce(((b.luu::jsonb->>'d')::jsonb->'thu') @> to_jsonb(g.thu), false); exception when others then null; end;      -- quà đã nhận mà bản cũ chưa có thì cho nhận lại
    insert into rieng.nhat_ky (email, viec, id, ly_do, chi_tiet) values (toi.email, viec, v_id, ly, jsonb_build_object('ban_luc', rieng.ms(b.luc), 'truoc', o.tom, 'sau', rieng.tom_tat(b.luu))); return '{"ok":true}';
  end if;
  return '{"loi":"viec-la"}';
end $$;

/* ================= PHẦN 3: CHỈNH GAME TỪ XA ================= */
-- mỗi lần áp dụng là một bản mới, bản số lớn nhất đang chạy. ch: { khóa: số }, ý nghĩa ở js/chinh.js; game tự bỏ khóa lạ và số ngoài giới hạn
create table if not exists rieng.cau_hinh (so int generated always as identity primary key, luc timestamptz not null default now(), email text not null, ly_do text not null, ch jsonb not null);
alter table rieng.cau_hinh enable row level security;
create or replace function public.cau_hinh() returns jsonb language sql stable security definer set search_path = '' as
$$ select coalesce((select jsonb_build_object('so', so, 'ch', ch) from rieng.cau_hinh order by so desc limit 1), '{"so":0,"ch":{}}') $$;
create or replace function public.quan_tri_chinh(q jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare toi rieng.quan_tri; viec text := q->>'viec'; ly text := left(trim(coalesce(q->>'ly_do', '')), 200); v_ch jsonb := q->'ch'; cu int; moi int;
begin
  select * into toi from rieng.quan_tri where uid = auth.uid(); if not found or toi.vai_tro = 'ho_tro' then return '{"loi":"khong-quyen"}'; end if;
  if viec = 'dang' then return public.cau_hinh() || '{"ok":true}'; end if;
  if viec = 'ds' then return jsonb_build_object('ok', true, 'ds', coalesce((select jsonb_agg(jsonb_build_object('so', x.so, 'luc', rieng.ms(x.luc), 'email', x.email, 'ly_do', x.ly_do, 'ch', x.ch) order by x.so desc) from (select * from rieng.cau_hinh order by so desc limit 30) x), '[]')); end if;
  if viec <> 'ap_dung' then return '{"loi":"viec-la"}'; end if;
  if toi.vai_tro <> 'chu' then return '{"loi":"khong-quyen"}'; end if;
  if length(ly) < 3 then return '{"loi":"thieu-ly-do"}'; end if;
  if v_ch is null or jsonb_typeof(v_ch) <> 'object' or length(v_ch::text) > 60000 or exists (select 1 from jsonb_each(v_ch) e where e.key !~ '^[a-zA-Z0-9.-]{3,40}$' or jsonb_typeof(e.value) <> 'number') then return '{"loi":"ch-sai"}'; end if;
  perform pg_advisory_xact_lock(772); select coalesce(max(so), 0) into cu from rieng.cau_hinh;
  if cu <> coalesce((q->>'nen')::int, -1) then return jsonb_build_object('loi', 'ch-cu', 'so', cu); end if;      -- người khác vừa áp dụng bản khác
  insert into rieng.cau_hinh (email, ly_do, ch) values (toi.email, ly, v_ch) returning so into moi;
  insert into rieng.nhat_ky (email, viec, ly_do, chi_tiet) values (toi.email, 'chinh_game', ly, jsonb_build_object('so', moi, 'doi', coalesce(q->'doi', '[]')));
  return jsonb_build_object('ok', true, 'so', moi);
end $$;

/* ================= PHẦN 4: THÔNG BÁO VÀ BẢO TRÌ ================= */
-- lan: tự mở ra mấy lần cho mỗi người chơi sau khi đăng nhập (0 là không tự mở, chỉ nằm ở dòng tin; -1 là lần nào cũng mở). tu, den: hiện từ lúc nào tới lúc nào (den trống là không hết hạn)
create table if not exists rieng.thong_bao (so int generated always as identity primary key, luc timestamptz not null default now(), email text not null, tieu_de text not null, noi_dung text not null, lan int not null default 0 check (lan between -1 and 5), tu timestamptz not null default now(), den timestamptz, go boolean not null default false);
-- tối đa một dòng: không có dòng nào là game đang mở. den trống là bảo trì tới khi có người mở lại
create table if not exists rieng.bao_tri (id int primary key default 1 check (id = 1), tu timestamptz not null, den timestamptz, loi_nhan text not null, email text not null);
alter table rieng.thong_bao enable row level security; alter table rieng.bao_tri enable row level security;
create or replace function public.tin() returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object('gio', rieng.ms(now()), 'so', coalesce((select max(so) from rieng.cau_hinh), 0),
  'tb', coalesce((select jsonb_agg(jsonb_build_object('so', x.so, 'tieu_de', x.tieu_de, 'noi_dung', x.noi_dung, 'lan', x.lan, 'tu', rieng.ms(x.tu)) order by x.tu desc, x.so desc) from (select * from rieng.thong_bao where not go and tu <= now() and (den is null or den > now()) order by tu desc, so desc limit 8) x), '[]'),
  'bt', (select jsonb_build_object('tu', rieng.ms(tu), 'den', rieng.ms(den), 'loi_nhan', loi_nhan) from rieng.bao_tri where den is null or den > now())) $$;
create or replace function public.quan_tri_tin(q jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare toi rieng.quan_tri; viec text := q->>'viec'; td text := left(trim(coalesce(q->>'tieu_de', '')), 60); nd text := left(trim(coalesce(q->>'noi_dung', '')), 1000); v_tu timestamptz := coalesce(to_timestamp((q->>'tu')::numeric / 1000), now()); v_den timestamptz := to_timestamp((q->>'den')::numeric / 1000); n int; v_lan int := greatest(-1, least(5, coalesce((q->>'lan')::int, 0)));
begin
  select * into toi from rieng.quan_tri where uid = auth.uid(); if not found or toi.vai_tro = 'ho_tro' then return '{"loi":"khong-quyen"}'; end if;
  if viec = 'ds' then return jsonb_build_object('ok', true, 'gio', rieng.ms(now()), 'bt', public.tin()->'bt', 'ds', coalesce((select jsonb_agg(jsonb_build_object('so', x.so, 'tieu_de', x.tieu_de, 'noi_dung', x.noi_dung, 'lan', x.lan, 'tu', rieng.ms(x.tu), 'den', rieng.ms(x.den), 'go', x.go, 'email', x.email) order by x.so desc) from (select * from rieng.thong_bao order by so desc limit 30) x), '[]')); end if;
  if viec in ('dang', 'sua') then
    if length(td) < 2 then return '{"loi":"thieu-tieu-de-tin"}'; end if; if length(nd) < 2 then return '{"loi":"thieu-noi-dung"}'; end if; if v_den is not null and v_den <= greatest(v_tu, now()) then return '{"loi":"gio-sai"}'; end if;
    if viec = 'dang' then insert into rieng.thong_bao (email, tieu_de, noi_dung, lan, tu, den) values (toi.email, td, nd, v_lan, v_tu, v_den) returning so into n;
    else update rieng.thong_bao set tieu_de = td, noi_dung = nd, lan = v_lan where so = (q->>'so')::int and not go returning so into n; if n is null then return '{"loi":"khong-co"}'; end if; end if;
    insert into rieng.nhat_ky (email, viec, ly_do, chi_tiet) values (toi.email, case viec when 'dang' then 'dang_tin' else 'sua_tin' end, '', jsonb_build_object('so', n, 'tieu_de', td)); return jsonb_build_object('ok', true, 'so', n);
  end if;
  if viec = 'go' then update rieng.thong_bao set go = true where so = (q->>'so')::int and not go returning so, tieu_de into n, td; if n is null then return '{"loi":"khong-co"}'; end if; insert into rieng.nhat_ky (email, viec, ly_do, chi_tiet) values (toi.email, 'go_tin', '', jsonb_build_object('so', n, 'tieu_de', td)); return '{"ok":true}'; end if;
  if viec in ('bao_tri', 'gio_mo', 'mo_game') and toi.vai_tro <> 'chu' then return '{"loi":"khong-quyen"}'; end if;
  if viec = 'bao_tri' then
    if v_den is not null and v_den <= greatest(v_tu, now()) then return '{"loi":"gio-sai"}'; end if; if length(nd) < 2 then return '{"loi":"thieu-noi-dung"}'; end if;
    insert into rieng.bao_tri (id, tu, den, loi_nhan, email) values (1, v_tu, v_den, left(nd, 300), toi.email) on conflict (id) do update set tu = excluded.tu, den = excluded.den, loi_nhan = excluded.loi_nhan, email = excluded.email;
    insert into rieng.nhat_ky (email, viec, ly_do, chi_tiet) values (toi.email, 'bao_tri', left(nd, 200), jsonb_build_object('tu', rieng.ms(v_tu), 'den', rieng.ms(v_den))); return '{"ok":true}';
  end if;
  if viec = 'gio_mo' then      -- đổi giờ tự mở lại của lần bảo trì đang chạy hoặc đã hẹn, den trống là vô thời hạn
    if v_den is not null and v_den <= now() then return '{"loi":"gio-sai"}'; end if;
    update rieng.bao_tri set den = v_den where id = 1 and (den is null or den > now()) and (v_den is null or v_den > tu) returning id into n; if n is null then return '{"loi":"gio-sai"}'; end if;
    insert into rieng.nhat_ky (email, viec, ly_do, chi_tiet) values (toi.email, 'gio_mo', '', jsonb_build_object('den', rieng.ms(v_den))); return '{"ok":true}';
  end if;
  if viec = 'mo_game' then delete from rieng.bao_tri where id = 1; insert into rieng.nhat_ky (email, viec, ly_do, chi_tiet) values (toi.email, 'mo_game', '', '{}'); return '{"ok":true}'; end if;
  return '{"loi":"viec-la"}';
end $$;

/* ================= PHẦN 5: DANH SÁCH PHÒNG ĐANG MỞ ================= */
-- chỉ có phòng công khai đang chờ, chủ phòng báo lại mỗi 8 giây. Quá 25 giây không báo thì coi như đã đóng. Vào trận là phòng rời khỏi danh sách
create table if not exists rieng.phong (ma text primary key, id text not null references rieng.tai_khoan(id) on delete cascade, ten text not null, w int not null, n text not null, so int not null, toi int not null default 3, moi timestamptz, luc timestamptz not null default now());
-- lần gần nhất mỗi người mời toàn server, để giữ khoảng cách 3 phút. phong.moi: phòng đang mời từ lúc nào, lời mời hiện trong 45 giây
create table if not exists rieng.loi_moi (id text primary key references rieng.tai_khoan(id) on delete cascade, luc timestamptz not null);
alter table rieng.phong enable row level security; alter table rieng.loi_moi enable row level security;
create or replace function public.phong(q jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare viec text := q->>'viec'; v_id text := lower(trim(coalesce(q->>'id', ''))); v_the text := coalesce(q->>'the', ''); v_ma text := coalesce(q->>'ma', ''); v_n text := coalesce(q->>'n', ''); v_w int; v_so int; v_toi int; v_luc timestamptz;
begin
  if viec = 'ds' then return jsonb_build_object('ok', true, 'ds', coalesce((select jsonb_agg(jsonb_build_object('ma', x.ma, 'ten', x.ten, 'w', x.w, 'n', x.n, 'so', x.so, 'toi', x.toi)) from (select * from rieng.phong where luc > now() - interval '25 seconds' and so < toi order by so desc, luc desc limit 40) x), '[]')); end if;
  if viec = 'loi_moi' then return jsonb_build_object('ok', true, 'ds', coalesce((select jsonb_agg(jsonb_build_object('ma', x.ma, 'ten', x.ten, 'w', x.w, 'n', x.n, 'so', x.so, 'toi', x.toi, 'moi', rieng.ms(x.moi))) from (select * from rieng.phong where moi > now() - interval '45 seconds' and luc > now() - interval '25 seconds' and so < toi order by moi desc limit 5) x), '[]')); end if;
  if v_the = '' or not exists (select 1 from rieng.tai_khoan where id = v_id and the = rieng.bam_the(v_the) and not cam) then return '{"loi":"het-phien"}'; end if;
  if viec = 'bo' then delete from rieng.phong where ma = v_ma and id = v_id; return '{"ok":true}'; end if;
  if viec = 'moi' then
    if not exists (select 1 from rieng.phong where ma = v_ma and id = v_id and so < toi and luc > now() - interval '25 seconds') then return '{"loi":"khong-co"}'; end if;
    insert into rieng.loi_moi as l (id, luc) values (v_id, now()) on conflict (id) do update set luc = now() where l.luc <= now() - interval '3 minutes' returning luc into v_luc;
    if v_luc is null then return jsonb_build_object('loi', 'cho', 'con', (select ceil(extract(epoch from luc + interval '3 minutes' - now()))::int from rieng.loi_moi where id = v_id)); end if;
    update rieng.phong set moi = now() where ma = v_ma; return '{"ok":true,"con":180}';
  end if;
  if viec <> 'giu' then return '{"loi":"viec-la"}'; end if;
  v_w := (q->>'w')::int; v_so := (q->>'so')::int; v_toi := coalesce((q->>'toi')::int, 3); if v_ma !~ '^[A-Z0-9]{5}$' or v_w is null or v_w not between 0 and 3 or v_n !~ '^([0-9]|inf)$' or v_so is null or v_so not between 1 and 3 or v_toi not between 1 and 3 then return '{"loi":"phong-sai"}'; end if;
  if not rieng.con_han('phong ' || v_id, 1500) then return '{"loi":"ban"}'; end if;
  delete from rieng.phong where id = v_id and ma <> v_ma or luc < now() - interval '5 minutes';
  insert into rieng.phong as p (ma, id, ten, w, n, so, toi) values (v_ma, v_id, coalesce(nullif(left(regexp_replace(coalesce(q->>'ten', ''), '[<>&"''`]', '', 'g'), 14), ''), 'Bạn'), v_w, v_n, v_so, v_toi)
    on conflict (ma) do update set id = excluded.id, ten = excluded.ten, w = excluded.w, n = excluded.n, so = excluded.so, toi = excluded.toi, luc = now() where p.id = excluded.id or p.luc < now() - interval '12 seconds';      -- chủ phòng cũ rời thì người thay mới nhận được phòng
  return '{"ok":true}';
end $$;

/* ================= PHẦN 6: AVATAR ================= */
-- avatar của người chơi, tách hẳn với tiến trình và Unit: mỗi tài khoản một dòng, "do" là { chon, bo: [bộ đồ], luc }. Game tự bỏ món lạ khi đọc
create table if not exists rieng.avatar (id text primary key references rieng.tai_khoan(id) on delete cascade, bo_do jsonb not null, luc timestamptz not null default now());
alter table rieng.avatar enable row level security;
create or replace function public.avatar(q jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id text := lower(trim(coalesce(q->>'id', ''))); v_the text := coalesce(q->>'the', ''); v_do jsonb := q->'do';
begin
  if v_the = '' or not exists (select 1 from rieng.tai_khoan where id = v_id and the = rieng.bam_the(v_the) and not cam) then return '{"loi":"het-phien"}'; end if;
  if q->>'viec' = 'lay' then return jsonb_build_object('ok', true, 'do', (select bo_do from rieng.avatar where id = v_id)); end if;
  if q->>'viec' <> 'luu' then return '{"loi":"viec-la"}'; end if;
  if v_do is null or jsonb_typeof(v_do) <> 'object' or jsonb_typeof(v_do->'bo') is distinct from 'array' or length(v_do::text) > 4000 then return '{"loi":"do-sai"}'; end if;
  if not rieng.con_han('avatar ' || v_id, 600) then return '{"loi":"ban"}'; end if;
  insert into rieng.avatar (id, bo_do) values (v_id, v_do) on conflict (id) do update set bo_do = excluded.bo_do, luc = now();
  return '{"ok":true}';
end $$;

/* ================= THỐNG KÊ TRẬN ĐẤU ================= */
-- mỗi trận của một người chơi đã đăng nhập là một dòng. n: 0..9 là màn, 10 là vô tận. kq: 1 thắng, 0 thua, 2 bỏ giữa chừng. ban: số bản chỉnh game lúc chơi. nguoi: số người trong trận
create table if not exists rieng.tran (
  so bigint generated always as identity primary key,
  id text not null references rieng.tai_khoan(id) on delete cascade,
  ma text not null, luc timestamptz not null default now(),
  w smallint not null, n smallint not null, kq smallint not null, mang smallint not null, dot smallint not null, tong smallint not null,
  doi smallint[] not null, sao smallint[] not null, dung smallint[] not null, ban int not null default 0, nguoi smallint not null default 1,
  unique (id, ma)
);
create index if not exists tran_man on rieng.tran (w, n, luc desc);
alter table rieng.tran enable row level security;
create or replace function rieng.day_so(j jsonb, dai int, lon int) returns smallint[] language plpgsql immutable set search_path = '' as $$
declare r smallint[];
begin
  if jsonb_typeof(j) is distinct from 'array' or jsonb_array_length(j) > dai then return null; end if;
  select coalesce(array_agg(v::smallint order by o), '{}') into r from jsonb_array_elements_text(j) with ordinality as t(v, o) where v ~ '^\d{1,3}$' and v::int between 0 and lon;
  return case when cardinality(r) = jsonb_array_length(j) then r end;
end $$;
-- cửa cho game: ghi một trận
create or replace function public.tran(q jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_id text := lower(trim(coalesce(q->>'id', ''))); v_the text := coalesce(q->>'the', ''); k text; a int[]; v_doi smallint[]; v_sao smallint[]; v_dung smallint[];
begin
  if v_the = '' or not exists (select 1 from rieng.tai_khoan where id = v_id and the = rieng.bam_the(v_the) and not cam) then return '{"loi":"het-phien"}'; end if;
  foreach k in array array['w', 'n', 'kq', 'mang', 'dot', 'tong', 'ban', 'nguoi'] loop
    if coalesce(q->>k, '') !~ '^\d{1,6}$' then return '{"loi":"tran-sai"}'; end if; a := a || (q->>k)::int;
  end loop;
  v_doi := rieng.day_so(q->'doi', 5, 999); v_sao := rieng.day_so(q->'sao', 5, 5); v_dung := rieng.day_so(q->'dung', 5, 999);
  if a[1] > 3 or a[2] > 10 or a[3] > 2 or a[4] > 20 or a[5] > 9999 or a[6] > 99 or a[8] not between 1 and 3 or v_doi is null or v_sao is null or v_dung is null or cardinality(v_doi) <> cardinality(v_sao) or coalesce(q->>'ma', '') !~ '^[a-z0-9]{4,16}$' then return '{"loi":"tran-sai"}'; end if;
  if not rieng.con_han('tran ' || v_id, 120) then return '{"loi":"ban"}'; end if;
  insert into rieng.tran (id, ma, w, n, kq, mang, dot, tong, doi, sao, dung, ban, nguoi) values (v_id, q->>'ma', a[1], a[2], a[3], a[4], a[5], a[6], v_doi, v_sao, v_dung, a[7], a[8]) on conflict (id, ma) do nothing;
  return '{"ok":true}';
end $$;
-- cửa cho trang quản trị: 'man' là bảng các màn của một world, 'chi' là chi tiết một màn
create or replace function public.quan_tri_so(q jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare viec text := q->>'viec'; v_w int := coalesce((q->>'w')::int, 0); v_n int := coalesce((q->>'n')::int, 0); v_ngay int := coalesce((q->>'ngay')::int, 0); v_ban int := coalesce((q->>'ban')::int, 0); v_nguoi int := coalesce((q->>'nguoi')::int, 0); tu timestamptz;
begin
  if not exists (select 1 from rieng.quan_tri where uid = auth.uid()) then return '{"loi":"khong-quyen"}'; end if;
  tu := case when v_ngay > 0 then now() - make_interval(days => v_ngay) else '-infinity' end;
  if viec = 'man' then
    return jsonb_build_object('ok', true,
      'ban', coalesce((select jsonb_agg(jsonb_build_object('so', x.so, 'ly_do', x.ly_do) order by x.so desc) from (select so, ly_do from rieng.cau_hinh order by so desc limit 8) x), '[]'),
      'chung', (select jsonb_build_object('tran', count(*), 'nguoi', count(distinct t.id), 'thang', count(*) filter (where t.kq = 1), 'bo', count(*) filter (where t.kq = 2)) from rieng.tran t where t.w = v_w and t.luc >= tu and t.ban >= v_ban and (v_nguoi = 0 or v_nguoi = 1 and t.nguoi = 1 or v_nguoi = 2 and t.nguoi > 1)),
      'ds', coalesce((
        with t as (select x.*, row_number() over (partition by x.id, x.n order by x.luc, x.so) l from rieng.tran x where x.w = v_w and x.luc >= tu and x.ban >= v_ban and (v_nguoi = 0 or v_nguoi = 1 and x.nguoi = 1 or v_nguoi = 2 and x.nguoi > 1)),
             dau as (select t.n, t.id, min(t.l) l from t where t.kq = 1 group by 1, 2),
             d as (select dau.n, avg(dau.l) lan, count(*) qua from dau group by 1),
             m as (select t.n, mode() within group (order by t.dot) dot from t where t.kq = 0 group by 1)
        select jsonb_agg(jsonb_build_object('n', g.n, 'tran', g.tran, 'nguoi', g.nguoi, 'thang', g.thang, 'thua', g.thua, 'bo', g.bo, 'mang', g.mang, 'tong', g.tong, 'lan', round(d.lan, 1), 'qua', coalesce(d.qua, 0), 'dot', m.dot, 'xa', g.xa) order by g.n)
        from (select t.n, count(*) tran, count(distinct t.id) nguoi, count(*) filter (where t.kq = 1) thang, count(*) filter (where t.kq = 0) thua, count(*) filter (where t.kq = 2) bo, round(avg(t.mang) filter (where t.kq = 1), 1) mang, max(t.tong) tong, max(t.dot) xa from t group by 1) g left join d using (n) left join m using (n)), '[]'));
  end if;
  if viec = 'chi' then
    return (with t as (select x.*, row_number() over (partition by x.id order by x.luc, x.so) l from rieng.tran x where x.w = v_w and x.n = v_n and x.luc >= tu and x.ban >= v_ban and (v_nguoi = 0 or v_nguoi = 1 and x.nguoi = 1 or v_nguoi = 2 and x.nguoi > 1))
      select jsonb_build_object('ok', true,
        'unit', coalesce((select jsonb_agg(jsonb_build_object('id', u.i, 'tran', u.tran, 'thang', u.thang, 'nguoi', u.nguoi) order by u.tran desc, u.i) from (select i, count(*) tran, count(*) filter (where t.kq = 1) thang, count(distinct t.id) nguoi from t, unnest(t.dung) i group by 1) u), '[]'),
        'thua', coalesce((select jsonb_agg(jsonb_build_array(z.dot, z.c) order by z.dot) from (select t.dot, count(*) c from t where t.kq = 0 group by 1) z), '[]'),
        'gan', coalesce((select jsonb_agg(jsonb_build_object('id', y.id, 'luc', rieng.ms(y.luc), 'kq', y.kq, 'mang', y.mang, 'dot', y.dot, 'tong', y.tong, 'doi', y.doi, 'sao', y.sao, 'dung', y.dung, 'ban', y.ban, 'nguoi', y.nguoi, 'l', y.l) order by y.luc desc, y.so desc) from (select * from t order by t.luc desc, t.so desc limit 60) y), '[]')));
  end if;
  return '{"loi":"viec-la"}';
end $$;

revoke all on all tables in schema rieng from public, anon, authenticated;
revoke all on all functions in schema rieng from public, anon, authenticated;
revoke all on function public.tai_khoan(jsonb), public.quan_tri(jsonb), public.cau_hinh(), public.quan_tri_chinh(jsonb), public.tin(), public.quan_tri_tin(jsonb), public.phong(jsonb), public.avatar(jsonb), public.tran(jsonb), public.quan_tri_so(jsonb) from public, anon, authenticated;
grant execute on function public.tai_khoan(jsonb), public.cau_hinh(), public.tin(), public.phong(jsonb), public.avatar(jsonb), public.tran(jsonb) to anon, authenticated;
grant execute on function public.quan_tri(jsonb), public.quan_tri_chinh(jsonb), public.quan_tri_tin(jsonb), public.quan_tri_so(jsonb) to authenticated;

-- Người chơi quên mã số: chép riêng dòng dưới ra một ô mới, bỏ hai gạch đầu dòng, thay ID và mã mới (6 tới 12 số) rồi chạy.
-- update rieng.tai_khoan set ma = extensions.crypt('123456', extensions.gen_salt('bf', 10)), the = '', so_lan_sai = 0, khoa_toi = null where id = 'id_nguoi_choi';

-- Thêm người quản trị: tạo người dùng ở Authentication, Users, Add user, rồi chạy dòng dưới với email đó. Vai trò: chu, van_hanh, ho_tro.
-- insert into rieng.quan_tri (uid, email, vai_tro) select id, email, 'chu' from auth.users where email = 'email_quan_tri';

notify pgrst, 'reload schema';
