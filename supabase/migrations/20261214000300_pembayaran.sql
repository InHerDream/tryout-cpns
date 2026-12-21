-- Pembelian paket: Midtrans (otomatis lewat notifikasi) dan transfer manual (dikonfirmasi admin).

create function public.buat_pembelian(p_paket text, p_metode text) returns public.pembelian
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_harga int;
  v_baris pembelian%rowtype;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.' using errcode = '28000'; end if;
  if p_metode not in ('midtrans', 'transfer') then raise exception 'Metode pembayaran tidak dikenal.' using errcode = '22023'; end if;
  select harga into v_harga from paket where id = p_paket and terbit;
  if not found then raise exception 'Paket tidak ditemukan.' using errcode = 'P0002'; end if;
  if v_harga = 0 then raise exception 'Paket ini gratis.' using errcode = '22023'; end if;
  if exists (select 1 from akses_paket where user_id = v_uid and paket_id = p_paket) then
    raise exception 'Anda sudah memiliki paket ini.' using errcode = '23505';
  end if;
  -- Pakai ulang pembelian transfer yang belum selesai agar tidak menumpuk.
  select * into v_baris from pembelian
    where user_id = v_uid and paket_id = p_paket and metode = p_metode and status in ('menunggu', 'ditolak')
    order by dibuat desc limit 1;
  if found and p_metode = 'transfer' then
    update pembelian set status = 'menunggu', jumlah = v_harga, diubah = now() where id = v_baris.id returning * into v_baris;
    return v_baris;
  end if;
  insert into pembelian (user_id, paket_id, jumlah, metode, order_id)
    values (v_uid, p_paket, v_harga, p_metode,
            'TO-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)))
    returning * into v_baris;
  return v_baris;
end $$;

create function public.kirim_bukti_transfer(p_pembelian uuid, p_path text) returns public.pembelian
language plpgsql security definer set search_path = public as $$
declare
  v_baris pembelian%rowtype;
begin
  if p_path is null or split_part(p_path, '/', 1) <> auth.uid()::text then
    raise exception 'Lokasi bukti transfer tidak valid.' using errcode = '22023';
  end if;
  update pembelian set bukti_path = p_path, status = 'menunggu_konfirmasi', diubah = now()
    where id = p_pembelian and user_id = auth.uid() and metode = 'transfer' and status in ('menunggu', 'ditolak')
    returning * into v_baris;
  if not found then raise exception 'Pembelian tidak ditemukan atau sudah diproses.' using errcode = 'P0002'; end if;
  return v_baris;
end $$;

-- Membuka akses paket untuk pembelian yang lunas (dipakai dua jalur di bawah).
create function public.lunasi(p_pembelian uuid, p_sumber text) returns void
language plpgsql security definer set search_path = public as $$
declare
  v pembelian%rowtype;
begin
  update pembelian set status = 'lunas', diubah = now() where id = p_pembelian returning * into v;
  insert into akses_paket (user_id, paket_id, sumber) values (v.user_id, v.paket_id, p_sumber)
    on conflict (user_id, paket_id) do nothing;
end $$;
revoke execute on function public.lunasi(uuid, text) from public, anon, authenticated;

create function public.konfirmasi_pembelian(p_pembelian uuid, p_setuju boolean, p_catatan text default null)
returns public.pembelian
language plpgsql security definer set search_path = public as $$
declare
  v pembelian%rowtype;
begin
  if not public.is_admin() then raise exception 'Hanya admin.' using errcode = '42501'; end if;
  select * into v from pembelian where id = p_pembelian for update;
  if not found then raise exception 'Pembelian tidak ditemukan.' using errcode = 'P0002'; end if;
  if v.status not in ('menunggu', 'menunggu_konfirmasi') then
    raise exception 'Pembelian ini sudah berstatus %.', v.status using errcode = '55000';
  end if;
  if p_setuju then
    perform public.lunasi(p_pembelian, 'transfer');
    update pembelian set catatan_admin = p_catatan where id = p_pembelian;
  else
    update pembelian set status = 'ditolak', catatan_admin = coalesce(p_catatan, 'Bukti transfer belum sesuai.'), diubah = now()
      where id = p_pembelian;
  end if;
  select * into v from pembelian where id = p_pembelian;
  return v;
end $$;

-- Dipanggil Edge Function notifikasi Midtrans (service role) setelah tanda tangan diverifikasi.
-- Status Midtrans: capture/settlement = lunas (capture hanya jika fraud_status accept),
-- expire = kedaluwarsa, deny/cancel/failure = gagal, pending = tetap menunggu.
create function public.tandai_pembayaran_midtrans(p_order_id text, p_status text, p_fraud text, p_jumlah numeric, p_data jsonb)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v pembelian%rowtype;
begin
  select * into v from pembelian where order_id = p_order_id and metode = 'midtrans' for update;
  if not found then return 'tidak-ditemukan'; end if;
  update pembelian set data_gateway = p_data, diubah = now() where id = v.id;
  if v.status = 'lunas' then return 'sudah-lunas'; end if;
  if p_jumlah is distinct from v.jumlah::numeric then
    update pembelian set status = 'gagal', catatan_admin = 'Jumlah dari gateway tidak cocok.' where id = v.id;
    return 'jumlah-tidak-cocok';
  end if;
  if p_status = 'settlement' or (p_status = 'capture' and coalesce(p_fraud, 'accept') = 'accept') then
    perform public.lunasi(v.id, 'midtrans');
    return 'lunas';
  elsif p_status = 'expire' then
    update pembelian set status = 'kedaluwarsa' where id = v.id;
  elsif p_status in ('deny', 'cancel', 'failure') then
    update pembelian set status = 'gagal' where id = v.id;
  end if;
  return p_status;
end $$;
revoke execute on function public.tandai_pembayaran_midtrans(text, text, text, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.tandai_pembayaran_midtrans(text, text, text, numeric, jsonb) to service_role;

grant execute on function public.buat_pembelian(text, text), public.kirim_bukti_transfer(uuid, text),
  public.konfirmasi_pembelian(uuid, boolean, text) to authenticated;

-- Penyimpanan bukti transfer: privat, setiap peserta hanya menulis di foldernya sendiri.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bukti-transfer', 'bukti-transfer', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy bukti_unggah on storage.objects for insert to authenticated
  with check (bucket_id = 'bukti-transfer' and (storage.foldername(name))[1] = auth.uid()::text);
create policy bukti_baca on storage.objects for select to authenticated
  using (bucket_id = 'bukti-transfer' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- Pengaturan toko (rekening tujuan transfer) yang bisa diubah admin tanpa rilis.
create table public.pengaturan (
  kunci text primary key,
  nilai jsonb not null,
  diubah timestamptz not null default now()
);
alter table public.pengaturan enable row level security;
create policy pengaturan_baca on public.pengaturan for select using (true);
create policy pengaturan_admin on public.pengaturan for all using (public.is_admin()) with check (public.is_admin());
insert into public.pengaturan (kunci, nilai) values
  ('rekening_transfer', '{"bank": "[NAMA BANK]", "nomor": "[NOMOR REKENING]", "atas_nama": "[NAMA PEMILIK]"}');

-- Admin: ganti seluruh soal satu paket dari JSON (format data prototipe).
create function public.admin_impor_soal(p_paket text, p_soal jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare
  q jsonb;
  o jsonb;
  i int := 0;
  v_id uuid;
begin
  if not public.is_admin() then raise exception 'Hanya admin.' using errcode = '42501'; end if;
  if not exists (select 1 from paket where id = p_paket) then raise exception 'Paket tidak ditemukan.' using errcode = 'P0002'; end if;
  if jsonb_typeof(p_soal) <> 'array' or jsonb_array_length(p_soal) = 0 then
    raise exception 'Data soal harus berupa daftar yang tidak kosong.' using errcode = '22023';
  end if;
  if exists (select 1 from percobaan where paket_id = p_paket) then
    raise exception 'Paket ini sudah pernah dikerjakan peserta. Buat paket baru agar riwayat nilai tetap benar.' using errcode = '55000';
  end if;
  delete from soal where paket_id = p_paket;
  for q in select * from jsonb_array_elements(p_soal) loop
    i := i + 1;
    insert into soal (paket_id, kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan)
    values (p_paket, q ->> 'id', i, q ->> 'subtes', coalesce(q ->> 'aspek', ''), q ->> 'subaspek', q ->> 'dilema',
            q ->> 'teks', q ->> 'deskripsi', q -> 'gambar', (q ->> 'targetDetik')::int,
            case when q ->> 'subtes' = 'TKP' then null else q ->> 'kunci' end, coalesce(q -> 'pembahasan', '{}'::jsonb))
    returning id into v_id;
    for o in select * from jsonb_array_elements(q -> 'opsi') loop
      insert into opsi (soal_id, huruf, teks, gambar, skor, jebakan, alasan)
      values (v_id, o ->> 'huruf', o ->> 'teks', o -> 'gambar', (o ->> 'skor')::int, o ->> 'jebakan', o ->> 'alasan');
    end loop;
    if (select count(*) from opsi where soal_id = v_id) <> 5 then
      raise exception 'Soal % harus punya tepat 5 opsi.', q ->> 'id' using errcode = '22023';
    end if;
    if q ->> 'subtes' = 'TKP' and (select count(distinct skor) from opsi where soal_id = v_id) <> 5 then
      raise exception 'Soal TKP % harus memakai skor 1 sampai 5 masing-masing sekali.', q ->> 'id' using errcode = '22023';
    end if;
  end loop;
  update paket set diubah = now() where id = p_paket;
  return i;
end $$;
grant execute on function public.admin_impor_soal(text, jsonb) to authenticated;

-- Hapus akun oleh pemiliknya sendiri (wajib di App Store dan Google Play).
-- Riwayat pembelian ikut terhapus karena relasi on delete cascade.
create function public.hapus_akun_saya() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Silakan masuk terlebih dahulu.' using errcode = '28000'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.hapus_akun_saya() from public, anon;
grant execute on function public.hapus_akun_saya() to authenticated;
