-- Kode promo: satu kode = satu kali tukar untuk seluruh pengguna, lalu hangus.
-- Penukaran membuka satu paket atau bundel (misalnya bundel-01-05 = Paket 1–5) lewat akses_paket,
-- sehingga isi bundel ikut terbuka otomatis oleh trigger akses_paket_bundel.
--
-- Keamanan:
-- - Tabel kode_promo dan percobaan_promo tidak bisa dibaca atau diubah dari aplikasi (RLS tanpa policy,
--   hak tabel dicabut). Satu-satunya jalan masuk adalah fungsi tukar_kode_promo.
-- - Penandaan kode sebagai terpakai memakai satu UPDATE bersyarat (dipakai_pada is null), jadi dua
--   penukaran bersamaan untuk kode yang sama tidak mungkin sama-sama berhasil.
-- - Kode tidak hangus bila pengguna sudah memiliki semua paket di dalamnya.
-- - Maksimal 10 percobaan gagal per pengguna per jam untuk mencegah tebak-tebakan kode.
-- Daftar kode dimasukkan terpisah (tidak di repo) lewat SQL Editor.

-- Bundel Paket 1–5 (tidak dijual lagi) menjadi hadiah kode promo pertama. Di produksi baris ini sudah ada;
-- baris di bawah hanya untuk database baru agar sama.
insert into public.paket (id, judul, deskripsi, durasi_detik, harga, terbit, dijual, urutan, produk_toko, jenis, isi)
values ('bundel-01-05', 'Bundel Paket 1–5',
        'Lima paket tryout lengkap (Paket 1 sampai 5), masing-masing 110 soal dengan pembahasan dan diagnosis.',
        6000, 87250, true, false, 101, 'pastiasn.bundel01_05', 'bundel',
        array['paket-01','paket-02','paket-03','paket-04','paket-05'])
on conflict (id) do nothing;

create table if not exists public.kode_promo (
  kode text primary key check (kode ~ '^[A-Z0-9]{6,32}$'),
  paket_id text not null references public.paket (id),
  kampanye text,
  berlaku_sampai timestamptz,
  dibuat timestamptz not null default now(),
  dipakai_oleh uuid references auth.users (id) on delete set null,
  dipakai_pada timestamptz,
  check (dipakai_oleh is null or dipakai_pada is not null)
);
comment on table public.kode_promo is
  'Kode promo sekali pakai. kode disimpan tanpa tanda hubung, huruf besar. dipakai_pada terisi = sudah hangus.';
create index if not exists kode_promo_dipakai_oleh on public.kode_promo (dipakai_oleh);

create table if not exists public.percobaan_promo (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  berhasil boolean not null,
  dibuat timestamptz not null default now()
);
create index if not exists percobaan_promo_user on public.percobaan_promo (user_id, dibuat desc);

alter table public.kode_promo enable row level security;
alter table public.percobaan_promo enable row level security;
revoke all on public.kode_promo, public.percobaan_promo from anon, authenticated;

-- Hasil: jsonb { status, pesan, paket_id? }. Kegagalan biasa tidak dilempar sebagai galat agar catatan
-- percobaan gagal tetap tersimpan (galat akan membatalkan seluruh transaksi).
-- status: berhasil | tidak_valid | sudah_dipakai | kedaluwarsa | sudah_punya | terlalu_banyak
create or replace function public.tukar_kode_promo(p_kode text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_kode text := upper(regexp_replace(coalesce(p_kode, ''), '[^A-Za-z0-9]', '', 'g'));
  v_baris kode_promo%rowtype;
  v_paket paket%rowtype;
  v_status text;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.' using errcode = '28000'; end if;

  -- Satu pengguna diproses berurutan agar batas percobaan tidak bisa diakali dengan permintaan paralel.
  perform pg_advisory_xact_lock(hashtextextended('kode_promo:' || v_uid::text, 0));

  if (select count(*) from percobaan_promo
      where user_id = v_uid and not berhasil and dibuat > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('status', 'terlalu_banyak',
      'pesan', 'Terlalu banyak percobaan kode yang salah. Coba lagi dalam 1 jam.');
  end if;

  -- Kode boleh diketik tanpa awalan PASTI.
  if length(v_kode) = 8 then v_kode := 'PASTI' || v_kode; end if;

  select * into v_baris from kode_promo where kode = v_kode;
  if not found then
    v_status := 'tidak_valid';
  elsif v_baris.dipakai_pada is not null then
    v_status := case when v_baris.dipakai_oleh = v_uid then 'sudah_punya' else 'sudah_dipakai' end;
  elsif v_baris.berlaku_sampai is not null and v_baris.berlaku_sampai <= now() then
    v_status := 'kedaluwarsa';
  end if;

  if v_status is null then
    select * into v_paket from paket where id = v_baris.paket_id;
    -- Sudah memiliki paket/bundel ini, atau semua isinya: kode tidak dihanguskan.
    if exists (select 1 from akses_paket where user_id = v_uid and paket_id = v_paket.id)
       or (cardinality(v_paket.isi) > 0 and not exists (
             select 1 from unnest(v_paket.isi) i
             where not exists (select 1 from akses_paket a where a.user_id = v_uid and a.paket_id = i))) then
      return jsonb_build_object('status', 'sudah_punya', 'paket_id', v_paket.id,
        'pesan', 'Anda sudah memiliki semua paket dari kode ini. Simpan kodenya untuk orang lain.');
    end if;

    update kode_promo set dipakai_oleh = v_uid, dipakai_pada = now()
      where kode = v_kode and dipakai_pada is null;
    if not found then
      v_status := 'sudah_dipakai';  -- kalah cepat dengan penukaran lain pada saat yang sama
    else
      insert into akses_paket (user_id, paket_id, sumber) values (v_uid, v_paket.id, 'promo:' || v_kode)
        on conflict (user_id, paket_id) do nothing;
      insert into percobaan_promo (user_id, berhasil) values (v_uid, true);
      return jsonb_build_object('status', 'berhasil', 'paket_id', v_paket.id,
        'pesan', 'Kode berhasil ditukar. ' || v_paket.judul || ' sudah terbuka di akun Anda.');
    end if;
  end if;

  if v_status = 'sudah_punya' then
    return jsonb_build_object('status', v_status, 'paket_id', v_baris.paket_id,
      'pesan', 'Kode ini sudah Anda tukarkan sebelumnya. Paketnya sudah ada di akun Anda.');
  end if;

  insert into percobaan_promo (user_id, berhasil) values (v_uid, false);
  return jsonb_build_object('status', v_status, 'pesan', case v_status
    when 'tidak_valid' then 'Kode promo tidak ditemukan. Periksa kembali penulisannya.'
    when 'sudah_dipakai' then 'Kode promo ini sudah dipakai dan tidak berlaku lagi.'
    when 'kedaluwarsa' then 'Masa berlaku kode promo ini sudah habis.'
  end);
end $$;

revoke execute on function public.tukar_kode_promo(text) from public, anon;
grant execute on function public.tukar_kode_promo(text) to authenticated;
