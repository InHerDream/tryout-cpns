alter table public.pembelian drop constraint pembelian_metode_check;
alter table public.pembelian add constraint pembelian_metode_check check (metode in ('midtrans','transfer','appstore','playstore','doku'));
drop trigger pembelian_bundel_lengkap on public.pembelian;
create trigger pembelian_bundel_lengkap before insert on public.pembelian for each row when (new.metode in ('midtrans','transfer','doku')) execute function public.tolak_bundel_sudah_lengkap();
CREATE OR REPLACE FUNCTION public.buat_pembelian(p_paket text, p_metode text)
 RETURNS pembelian
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_paket paket%rowtype;
  v_harga int;
  v_baris pembelian%rowtype;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.' using errcode = '28000'; end if;
  if p_metode not in ('midtrans', 'transfer', 'doku') then raise exception 'Metode pembayaran tidak dikenal.' using errcode = '22023'; end if;
  select * into v_paket from paket where id = p_paket and terbit;
  if not found then raise exception 'Paket tidak ditemukan.' using errcode = 'P0002'; end if;
  if not v_paket.dijual then raise exception 'Paket ini tidak dijual lagi.' using errcode = '22023'; end if;
  if v_paket.harga = 0 then raise exception 'Paket ini gratis.' using errcode = '22023'; end if;
  -- Intensif boleh dibeli lagi untuk memperpanjang masa member.
  if v_paket.jenis <> 'intensif' and exists (select 1 from akses_paket where user_id = v_uid and paket_id = p_paket) then
    raise exception 'Anda sudah memiliki paket ini.' using errcode = '23505';
  end if;
  select o.harga into v_harga from public.penawaran(v_uid) o where o.paket_id = p_paket;
  -- Serialize DOKU invoice creation for each user/package and reuse recent pending invoices.
  if p_metode = 'doku' then
    perform pg_advisory_xact_lock(hashtextextended(v_uid::text || ':' || p_paket, 0));
    select * into v_baris from pembelian
      where user_id=v_uid and paket_id=p_paket and metode='doku' and status='menunggu'
        and dibuat > now() - interval '60 minutes'
      order by dibuat desc limit 1;
    if found then return v_baris; end if;
  end if;
  -- Pakai ulang pembelian transfer yang belum selesai agar tidak menumpuk. Harga dihitung ulang
  -- karena belum dibayar. Tagihan online yang sudah dibuat tetap memakai harga saat dibuat.
  select * into v_baris from pembelian
    where user_id = v_uid and paket_id = p_paket and metode = p_metode and status in ('menunggu', 'ditolak')
    order by dibuat desc limit 1;
  if found and p_metode = 'transfer' then
    update pembelian set status = 'menunggu', jumlah = v_harga, diubah = now() where id = v_baris.id returning * into v_baris;
    return v_baris;
  end if;
  insert into pembelian (user_id, paket_id, jumlah, metode, order_id)
    values (v_uid, p_paket, v_harga, p_metode,
            case when p_metode='doku' then 'DK'||upper(left(replace(gen_random_uuid()::text,'-',''),26)) else 'TO-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)) end)
    returning * into v_baris;
  return v_baris;
end $function$
;
create function public.lunasi_doku(invoice text, nominal numeric) returns text
language plpgsql security definer set search_path=public as $$
declare v pembelian%rowtype;
begin
 select * into v from pembelian where order_id=invoice and metode='doku' for update;
 if not found or v.jumlah is distinct from nominal then raise exception 'Invoice tidak cocok'; end if;
 if v.status='lunas' then return 'duplicate'; end if;
 if v.status<>'menunggu' then raise exception 'Periksa status invoice'; end if;
 perform public.lunasi(v.id,'doku');
 return 'lunas';
end $$;
revoke all on function public.lunasi_doku(text,numeric) from public,anon,authenticated;
grant execute on function public.lunasi_doku(text,numeric) to service_role;
