-- Bundel Paket 1–8 dan 8–15, harga lanjutan bagi pemilik bundel lain, paket Intensif 3 bulan,
-- dan paket HOTS harian untuk member Intensif.
--
-- Ringkas aturannya (keputusan pemilik, 17 Desember 2026):
-- - Harga yang dibayar selalu dihitung di server (fungsi penawaran), tidak pernah dari perangkat.
-- - Pemilik salah satu bundel membayar harga khusus untuk bundel lainnya (tabel harga_khusus).
-- - Intensif membuka 15 paket selamanya dan mencatat masa member (tabel keanggotaan).
-- - Paket harian punya tanggal terbit. Paket harian yang terbit selama masa member aktif menjadi milik
--   member selamanya, sudah dikerjakan atau belum. Setelah masa habis, yang berhenti hanya paket baru.

-- ===== Jenis paket =====
alter table public.paket
  add column if not exists jenis text not null default 'reguler',
  add column if not exists dijual boolean not null default true,
  add column if not exists masa_bulan int,
  add column if not exists tanggal_terbit date,
  add column if not exists lolos_cek boolean not null default false;

update public.paket set jenis = 'bundel' where cardinality(isi) > 0 and jenis = 'reguler';

alter table public.paket
  add constraint paket_jenis_check check (jenis in ('reguler', 'bundel', 'intensif', 'harian')),
  add constraint paket_masa_check check ((jenis = 'intensif') = (masa_bulan is not null) and coalesce(masa_bulan, 1) between 1 and 24),
  add constraint paket_tanggal_check check ((jenis = 'harian') = (tanggal_terbit is not null)),
  add constraint paket_isi_check check ((jenis in ('bundel', 'intensif')) = (cardinality(isi) > 0));

create unique index if not exists paket_harian_satu_per_hari on public.paket (tanggal_terbit) where jenis = 'harian';

comment on column public.paket.jenis is 'reguler: paket soal biasa; bundel: berisi paket lain; intensif: bundel + masa member; harian: paket HOTS harian member Intensif.';
comment on column public.paket.dijual is 'false = tidak bisa dibeli lagi (misalnya bundel lama atau paket harian), tetapi pemiliknya tetap bisa membuka.';
comment on column public.paket.masa_bulan is 'Khusus intensif: lama masa member per pembelian.';
comment on column public.paket.tanggal_terbit is 'Khusus harian: tanggal terbit (WIB).';
comment on column public.paket.lolos_cek is 'Khusus harian: pasal, tanggal, dan data resmi sudah dicek. Paket yang belum lolos tidak diterbitkan.';

-- Paket gratis hanya paket reguler berharga 0. Paket harian berharga 0 karena tidak dijual,
-- tetapi hanya terbuka lewat akses_paket.
create or replace function public.punya_akses(p_paket text, p_user uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from paket where id = p_paket and terbit and harga = 0 and jenis = 'reguler')
      or exists (select 1 from akses_paket where paket_id = p_paket and user_id = p_user)
      or public.is_admin();
$$;

-- ===== Harga khusus (harga lanjutan) =====
create table if not exists public.harga_khusus (
  paket_id text not null references public.paket (id) on delete cascade,
  syarat_paket_id text not null references public.paket (id) on delete cascade,
  harga int not null check (harga > 0),
  produk_toko text unique check (produk_toko ~ '^[a-z0-9_.]{3,100}$'),
  primary key (paket_id, syarat_paket_id),
  check (paket_id <> syarat_paket_id)
);
comment on table public.harga_khusus is
  'Harga paket_id bagi pengguna yang sudah memiliki syarat_paket_id. produk_toko = produk terpisah di App Store dan Google Play untuk harga ini.';
alter table public.harga_khusus enable row level security;
drop policy if exists harga_khusus_baca on public.harga_khusus;
create policy harga_khusus_baca on public.harga_khusus for select using (true);
drop policy if exists harga_khusus_admin on public.harga_khusus;
create policy harga_khusus_admin on public.harga_khusus for all using (public.is_admin()) with check (public.is_admin());

-- Harga yang berlaku untuk satu pengguna, per paket. Satu-satunya sumber harga untuk pembayaran.
create or replace function public.penawaran(p_user uuid)
returns table (paket_id text, harga int, harga_normal int, syarat_paket_id text, produk_toko text)
language sql stable security definer set search_path = public as $$
  select p.id, coalesce(k.harga, p.harga), p.harga, k.syarat_paket_id, coalesce(k.produk_toko, p.produk_toko)
  from paket p
  left join lateral (
    select h.harga, h.syarat_paket_id, h.produk_toko from harga_khusus h
    where h.paket_id = p.id and h.harga < p.harga and p_user is not null
      and exists (select 1 from akses_paket a where a.user_id = p_user and a.paket_id = h.syarat_paket_id)
    order by h.harga, h.syarat_paket_id limit 1
  ) k on true;
$$;
revoke execute on function public.penawaran(uuid) from public, anon, authenticated;
grant execute on function public.penawaran(uuid) to service_role;

-- Untuk aplikasi: harga yang dilihat pengguna yang sedang masuk (tamu melihat harga normal).
create or replace function public.harga_saya() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(o.paket_id, jsonb_build_object(
           'harga', o.harga, 'normal', o.harga_normal, 'syarat', o.syarat_paket_id, 'produk_toko', o.produk_toko)), '{}'::jsonb)
  from public.penawaran(auth.uid()) o join paket p on p.id = o.paket_id
  where p.terbit and p.dijual and p.harga > 0;
$$;
grant execute on function public.harga_saya() to anon, authenticated;

-- ===== Pembelian =====
create or replace function public.buat_pembelian(p_paket text, p_metode text) returns public.pembelian
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_paket paket%rowtype;
  v_harga int;
  v_baris pembelian%rowtype;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.' using errcode = '28000'; end if;
  if p_metode not in ('midtrans', 'transfer') then raise exception 'Metode pembayaran tidak dikenal.' using errcode = '22023'; end if;
  select * into v_paket from paket where id = p_paket and terbit;
  if not found then raise exception 'Paket tidak ditemukan.' using errcode = 'P0002'; end if;
  if not v_paket.dijual then raise exception 'Paket ini tidak dijual lagi.' using errcode = '22023'; end if;
  if v_paket.harga = 0 then raise exception 'Paket ini gratis.' using errcode = '22023'; end if;
  -- Intensif boleh dibeli lagi untuk memperpanjang masa member.
  if v_paket.jenis <> 'intensif' and exists (select 1 from akses_paket where user_id = v_uid and paket_id = p_paket) then
    raise exception 'Anda sudah memiliki paket ini.' using errcode = '23505';
  end if;
  select o.harga into v_harga from public.penawaran(v_uid) o where o.paket_id = p_paket;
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
            'TO-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)))
    returning * into v_baris;
  return v_baris;
end $$;

-- Bundel yang semua isinya sudah dimiliki tidak perlu dibeli. Intensif dikecualikan karena juga memberi masa member.
create or replace function public.tolak_bundel_sudah_lengkap() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from paket b where b.id = new.paket_id and b.jenis = 'bundel'
      and not exists (select 1 from unnest(b.isi) i
                      where not exists (select 1 from akses_paket a where a.user_id = new.user_id and a.paket_id = i))
  ) then
    raise exception 'Semua paket di bundel ini sudah Anda miliki.' using errcode = '23505';
  end if;
  return new;
end $$;

-- Pembelian lewat toko aplikasi: jumlah yang dicatat mengikuti harga yang berlaku untuk pengguna.
create or replace function public.catat_pembelian_toko(p_user uuid, p_paket text, p_metode text, p_order_id text, p_data jsonb)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v pembelian%rowtype;
  v_harga int;
begin
  if p_metode not in ('appstore', 'playstore') then raise exception 'Metode toko tidak dikenal.' using errcode = '22023'; end if;
  select o.harga into v_harga from public.penawaran(p_user) o where o.paket_id = p_paket;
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

-- Produk toko yang sah untuk pengguna ini dan paket ini (harga normal, dan harga khusus bila memenuhi syarat).
create or replace function public.produk_toko_sah(p_user uuid, p_paket text) returns text[]
language sql stable security definer set search_path = public as $$
  select array_remove(array[
    (select produk_toko from paket where id = p_paket),
    (select o.produk_toko from public.penawaran(p_user) o where o.paket_id = p_paket)
  ], null);
$$;
revoke execute on function public.produk_toko_sah(uuid, text) from public, anon, authenticated;
grant execute on function public.produk_toko_sah(uuid, text) to service_role;

-- ===== Keanggotaan Intensif =====
create table if not exists public.keanggotaan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  paket_id text not null references public.paket (id),
  pembelian_id uuid unique references public.pembelian (id) on delete set null,
  mulai timestamptz not null,
  berakhir timestamptz not null,
  dibuat timestamptz not null default now(),
  check (berakhir > mulai)
);
create index if not exists keanggotaan_user_idx on public.keanggotaan (user_id, berakhir desc);
alter table public.keanggotaan enable row level security;
drop policy if exists keanggotaan_baca on public.keanggotaan;
create policy keanggotaan_baca on public.keanggotaan for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists keanggotaan_admin on public.keanggotaan;
create policy keanggotaan_admin on public.keanggotaan for all using (public.is_admin()) with check (public.is_admin());

-- Tanggal (WIB) sebuah waktu.
create or replace function public.tanggal_wib(t timestamptz) returns date
language sql immutable as $$ select (t at time zone 'Asia/Jakarta')::date $$;

-- Paket harian yang sudah terbit dan jatuh dalam masa member pengguna dicatat sebagai miliknya.
-- Paket hari pertama ikut, walau terbit beberapa jam sebelum pengguna bergabung.
create or replace function public.berikan_harian(p_user uuid) returns int
language plpgsql security definer set search_path = public as $$
declare
  n int;
begin
  insert into akses_paket (user_id, paket_id, sumber)
    select p_user, p.id, 'intensif' from paket p
    where p.jenis = 'harian' and p.terbit and p.tanggal_terbit <= public.tanggal_wib(now())
      and exists (select 1 from keanggotaan k where k.user_id = p_user
                    and p.tanggal_terbit >= public.tanggal_wib(k.mulai)
                    and (p.tanggal_terbit::timestamp at time zone 'Asia/Jakarta') < k.berakhir)
  on conflict (user_id, paket_id) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.berikan_harian(uuid) from public, anon, authenticated;

-- Menambah masa member. Pembelian berikutnya disambung dari tanggal berakhir yang lama.
create or replace function public.tambah_keanggotaan(p_user uuid, p_paket text, p_pembelian uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_masa int;
  v_mulai timestamptz;
  v_id uuid;
begin
  select masa_bulan into v_masa from paket where id = p_paket and jenis = 'intensif';
  if not found then return null; end if;
  perform pg_advisory_xact_lock(hashtext('keanggotaan:' || p_user::text));
  if p_pembelian is not null and exists (select 1 from keanggotaan where pembelian_id = p_pembelian) then return null; end if;
  select greatest(now(), coalesce(max(berakhir), now())) into v_mulai from keanggotaan where user_id = p_user;
  insert into keanggotaan (user_id, paket_id, pembelian_id, mulai, berakhir)
    values (p_user, p_paket, p_pembelian, v_mulai, v_mulai + make_interval(months => v_masa))
    returning id into v_id;
  perform public.berikan_harian(p_user);
  return v_id;
end $$;
revoke execute on function public.tambah_keanggotaan(uuid, text, uuid) from public, anon, authenticated;

create or replace function public.pembelian_intensif_lunas() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'lunas' and (tg_op = 'INSERT' or old.status is distinct from 'lunas')
     and exists (select 1 from paket where id = new.paket_id and jenis = 'intensif') then
    perform public.tambah_keanggotaan(new.user_id, new.paket_id, new.id);
  end if;
  return new;
end $$;
drop trigger if exists pembelian_intensif on public.pembelian;
create trigger pembelian_intensif after insert or update of status on public.pembelian
  for each row execute function public.pembelian_intensif_lunas();

-- ===== Paket HOTS harian =====
-- Dipanggil setiap hari pukul 00.00 WIB (pg_cron atau tugas terjadwal) dengan service role.
-- Aman dipanggil berulang: paket yang sudah terbit tidak berubah, akses yang sudah ada dilewati.
create or replace function public.terbitkan_harian(p_tanggal date default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_tgl date := coalesce(p_tanggal, public.tanggal_wib(now()));
  v paket%rowtype;
  n int;
begin
  if v_tgl > public.tanggal_wib(now()) then
    return jsonb_build_object('status', 'belum-waktunya', 'tanggal', v_tgl);
  end if;
  select * into v from paket where jenis = 'harian' and tanggal_terbit = v_tgl;
  if not found then return jsonb_build_object('status', 'tidak-ada-paket', 'tanggal', v_tgl); end if;
  if not v.lolos_cek then return jsonb_build_object('status', 'belum-lolos-cek', 'tanggal', v_tgl, 'paket', v.id); end if;
  if not exists (select 1 from soal where paket_id = v.id) then
    return jsonb_build_object('status', 'soal-kosong', 'tanggal', v_tgl, 'paket', v.id);
  end if;
  update paket set terbit = true, diubah = now() where id = v.id and not terbit;
  insert into akses_paket (user_id, paket_id, sumber)
    select distinct k.user_id, v.id, 'intensif' from keanggotaan k
    where v_tgl >= public.tanggal_wib(k.mulai) and (v_tgl::timestamp at time zone 'Asia/Jakarta') < k.berakhir
  on conflict (user_id, paket_id) do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('status', 'terbit', 'tanggal', v_tgl, 'paket', v.id, 'akses_baru', n);
end $$;
revoke execute on function public.terbitkan_harian(date) from public, anon, authenticated;
grant execute on function public.terbitkan_harian(date) to service_role;

-- Memasukkan atau mengganti satu paket harian yang belum terbit. Dipakai skrip harian/masukkan.mjs (service role).
-- p: { id, judul, deskripsi, tanggal_terbit, durasi_detik, lolos_cek, soal: [format data prototipe] }
create or replace function public.impor_paket_harian(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_id text := p ->> 'id';
  v_tgl date := (p ->> 'tanggal_terbit')::date;
  q jsonb;
  o jsonb;
  i int := 0;
  v_soal uuid;
begin
  if v_id is null or v_tgl is null then raise exception 'id dan tanggal_terbit wajib diisi.' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'soal') <> 'array' or jsonb_array_length(p -> 'soal') <> 50 then
    raise exception 'Paket harian harus berisi tepat 50 soal.' using errcode = '22023';
  end if;
  if exists (select 1 from paket where id = v_id and (terbit or jenis <> 'harian')) then
    raise exception 'Paket % sudah terbit atau bukan paket harian, jadi tidak bisa diganti.', v_id using errcode = '55000';
  end if;
  if exists (select 1 from paket where jenis = 'harian' and tanggal_terbit = v_tgl and id <> v_id) then
    raise exception 'Sudah ada paket harian lain untuk tanggal %.', v_tgl using errcode = '23505';
  end if;
  insert into paket (id, judul, deskripsi, catatan, durasi_detik, harga, terbit, dijual, urutan, jenis, tanggal_terbit, lolos_cek)
  values (v_id, p ->> 'judul', coalesce(p ->> 'deskripsi', ''), coalesce(p ->> 'catatan', 'Soal latihan buatan, bukan soal asli ujian.'),
          coalesce((p ->> 'durasi_detik')::int, 2700), 0, false, false, 1000, 'harian', v_tgl, coalesce((p ->> 'lolos_cek')::boolean, false))
  on conflict (id) do update set judul = excluded.judul, deskripsi = excluded.deskripsi, catatan = excluded.catatan,
    durasi_detik = excluded.durasi_detik, tanggal_terbit = excluded.tanggal_terbit, lolos_cek = excluded.lolos_cek, diubah = now();
  delete from soal where paket_id = v_id;
  for q in select * from jsonb_array_elements(p -> 'soal') loop
    i := i + 1;
    insert into soal (paket_id, kode, urutan, subtes, aspek, subaspek, dilema, teks, deskripsi, gambar, target_detik, kunci, pembahasan)
    values (v_id, q ->> 'id', i, q ->> 'subtes', coalesce(q ->> 'aspek', ''), q ->> 'subaspek', q ->> 'dilema',
            q ->> 'teks', q ->> 'deskripsi', q -> 'gambar', (q ->> 'targetDetik')::int,
            case when q ->> 'subtes' = 'TKP' then null else q ->> 'kunci' end, coalesce(q -> 'pembahasan', '{}'::jsonb))
    returning id into v_soal;
    for o in select * from jsonb_array_elements(q -> 'opsi') loop
      insert into opsi (soal_id, huruf, teks, gambar, skor, jebakan, alasan)
      values (v_soal, o ->> 'huruf', o ->> 'teks', o -> 'gambar', (o ->> 'skor')::int, o ->> 'jebakan', o ->> 'alasan');
    end loop;
    if (select count(*) from opsi where soal_id = v_soal) <> 5 then
      raise exception 'Soal % harus punya tepat 5 opsi.', q ->> 'id' using errcode = '22023';
    end if;
    if q ->> 'subtes' = 'TKP' and (select count(distinct skor) from opsi where soal_id = v_soal) <> 5 then
      raise exception 'Soal TKP % harus memakai skor 1 sampai 5 masing-masing sekali.', q ->> 'id' using errcode = '22023';
    end if;
  end loop;
  return jsonb_build_object('paket', v_id, 'tanggal_terbit', v_tgl, 'soal', i, 'lolos_cek', coalesce((p ->> 'lolos_cek')::boolean, false));
end $$;
revoke execute on function public.impor_paket_harian(jsonb) from public, anon, authenticated;
grant execute on function public.impor_paket_harian(jsonb) to service_role;

-- Untuk admin: stok paket harian ke depan.
create or replace function public.stok_harian() returns table (tanggal date, paket_id text, soal int, lolos_cek boolean, terbit boolean)
language sql stable security definer set search_path = public as $$
  select p.tanggal_terbit, p.id, (select count(*)::int from soal s where s.paket_id = p.id), p.lolos_cek, p.terbit
  from paket p where p.jenis = 'harian' and public.is_admin() and p.tanggal_terbit >= public.tanggal_wib(now()) - 7
  order by p.tanggal_terbit;
$$;
grant execute on function public.stok_harian() to authenticated;

-- Contoh jadwal (JANGAN dijalankan tanpa persetujuan pemilik), di SQL Editor:
--   select cron.schedule('terbitkan-harian', '0 17 * * *', $$select public.terbitkan_harian()$$);  -- 17.00 UTC = 00.00 WIB
