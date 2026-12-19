-- Pembelian lewat toko aplikasi: In-App Purchase (iOS) dan Google Play Billing (Android).
-- Web tetap memakai Midtrans dan transfer manual.

alter table public.paket add column produk_toko text unique
  check (produk_toko ~ '^[a-z0-9_.]{3,100}$');
comment on column public.paket.produk_toko is
  'ID produk non-consumable yang sama di App Store Connect dan Google Play Console. Kosong = tidak dijual di aplikasi.';

alter table public.pembelian drop constraint pembelian_metode_check;
alter table public.pembelian add constraint pembelian_metode_check
  check (metode in ('midtrans', 'transfer', 'appstore', 'playstore'));

-- Dipanggil Edge Function iap-verifikasi (service role) setelah transaksi dicek langsung ke Apple atau Google.
-- p_order_id: ID transaksi asli dari toko, sehingga satu transaksi tidak bisa dipakai dua akun.
create function public.catat_pembelian_toko(p_user uuid, p_paket text, p_metode text, p_order_id text, p_data jsonb)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v pembelian%rowtype;
  v_harga int;
begin
  if p_metode not in ('appstore', 'playstore') then raise exception 'Metode toko tidak dikenal.' using errcode = '22023'; end if;
  select harga into v_harga from paket where id = p_paket;
  if not found then raise exception 'Paket tidak ditemukan.' using errcode = 'P0002'; end if;
  select * into v from pembelian where order_id = p_order_id;
  if found then
    if v.user_id <> p_user then return 'milik-akun-lain'; end if;
    insert into akses_paket (user_id, paket_id, sumber) values (p_user, v.paket_id, p_metode)
      on conflict (user_id, paket_id) do nothing;
    return 'sudah-tercatat';
  end if;
  insert into pembelian (user_id, paket_id, jumlah, metode, status, order_id, data_gateway)
    values (p_user, p_paket, greatest(v_harga, 1), p_metode, 'lunas', p_order_id, p_data);
  insert into akses_paket (user_id, paket_id, sumber) values (p_user, p_paket, p_metode)
    on conflict (user_id, paket_id) do nothing;
  return 'lunas';
end $$;
revoke execute on function public.catat_pembelian_toko(uuid, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.catat_pembelian_toko(uuid, text, text, text, jsonb) to service_role;
