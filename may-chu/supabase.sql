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

create or replace function public.tai_khoan(q jsonb) returns jsonb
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
revoke all on all functions in schema rieng from public, anon, authenticated;
revoke all on function public.tai_khoan(jsonb) from public;
grant execute on function public.tai_khoan(jsonb) to anon, authenticated;

-- Người chơi quên mã số: chép riêng dòng dưới ra một ô mới, bỏ hai gạch đầu dòng, thay ID và mã mới (6 tới 12 số) rồi chạy.
-- update rieng.tai_khoan set ma = extensions.crypt('123456', extensions.gen_salt('bf', 10)), the = '', so_lan_sai = 0, khoa_toi = null where id = 'id_nguoi_choi';

notify pgrst, 'reload schema';
