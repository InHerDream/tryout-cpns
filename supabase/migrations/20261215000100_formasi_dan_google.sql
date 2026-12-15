-- Formasi seleksi CASN yang bisa dicari peserta (jabatan, instansi, lokasi, jurusan).
-- Data diisi oleh admin lewat skrip supabase/skrip/impor-formasi.mjs dari berkas resmi
-- (SSCASN BKN atau pengumuman instansi). Semua orang boleh membaca, hanya service role yang menulis.

create extension if not exists pg_trgm with schema extensions;

create table if not exists public.formasi (
  id bigint generated always as identity primary key,
  tahun int not null,
  jenis_pengadaan text not null default 'CPNS',   -- CPNS, PPPK
  jenis_formasi text not null default 'UMUM',      -- UMUM, DISABILITAS, PUTRA/PUTRI PAPUA, CUMLAUDE, ...
  instansi text not null,
  unit_kerja text,
  lokasi text,
  jabatan text not null,
  jenjang text[] not null default '{}',            -- S-3, S-2, S-1, D-IV, D-III, Profesi, SLTA
  jurusan text[] not null default '{}',
  kuota int not null default 1 check (kuota > 0),
  gaji_min int,
  gaji_max int,
  butuh_str boolean not null default false,
  sumber text,                                     -- tautan resmi data ini
  kode_sumber text,                                -- id formasi di sumber, untuk impor ulang tanpa duplikat
  teks_cari text not null default '',
  diperbarui timestamptz not null default now(),
  unique (tahun, kode_sumber)
);

create or replace function public.formasi_isi_teks_cari() returns trigger
language plpgsql set search_path = public as $$
begin
  new.teks_cari := lower(concat_ws(' ', new.jabatan, new.instansi, new.unit_kerja, new.lokasi,
    array_to_string(new.jurusan, ' '), array_to_string(new.jenjang, ' '), new.jenis_formasi));
  new.diperbarui := now();
  return new;
end $$;

drop trigger if exists formasi_teks_cari on public.formasi;
create trigger formasi_teks_cari before insert or update on public.formasi
  for each row execute function public.formasi_isi_teks_cari();

create index if not exists formasi_tahun_idx on public.formasi (tahun, instansi);
create index if not exists formasi_cari_idx on public.formasi using gin (teks_cari extensions.gin_trgm_ops);

alter table public.formasi enable row level security;
drop policy if exists formasi_baca on public.formasi;
create policy formasi_baca on public.formasi for select to anon, authenticated using (true);
revoke insert, update, delete on public.formasi from anon, authenticated;
grant select on public.formasi to anon, authenticated;

-- Pencarian dengan filter dan urutan. Setiap kata di q harus muncul (urutan bebas).
create or replace function public.cari_formasi(
  q text default '',
  p_tahun int default null,
  p_instansi text default null,
  p_jenjang text default null,
  p_jenis text default null,
  p_urut text default 'kuota',
  p_batas int default 24,
  p_mulai int default 0
) returns table (
  id bigint, tahun int, jenis_pengadaan text, jenis_formasi text, instansi text, unit_kerja text,
  lokasi text, jabatan text, jenjang text[], jurusan text[], kuota int, gaji_min int, gaji_max int,
  butuh_str boolean, sumber text, total bigint
)
language sql stable set search_path = public, extensions as $$
  with kata as (
    select array_remove(regexp_split_to_array(lower(trim(coalesce(q, ''))), '\s+'), '') as k
  ), cocok as (
    select f.* from formasi f, kata
    where (p_tahun is null or f.tahun = p_tahun)
      and (p_instansi is null or f.instansi = p_instansi)
      and (p_jenjang is null or p_jenjang = any (f.jenjang))
      and (p_jenis is null or f.jenis_formasi = p_jenis)
      and not exists (select 1 from unnest(kata.k) w where f.teks_cari not like '%' || w || '%')
  )
  select c.id, c.tahun, c.jenis_pengadaan, c.jenis_formasi, c.instansi, c.unit_kerja, c.lokasi,
         c.jabatan, c.jenjang, c.jurusan, c.kuota, c.gaji_min, c.gaji_max, c.butuh_str, c.sumber,
         count(*) over () as total
  from cocok c
  order by
    case when p_urut = 'gaji' then c.gaji_max end desc nulls last,
    case when p_urut = 'jabatan' then c.jabatan end asc,
    c.kuota desc, c.id
  limit least(greatest(p_batas, 1), 100) offset greatest(p_mulai, 0);
$$;

-- Ringkasan untuk kartu angka dan pilihan filter.
create or replace function public.ringkasan_formasi(p_tahun int default null)
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'formasi', count(*),
    'kuota', coalesce(sum(kuota), 0),
    'instansi', (select coalesce(jsonb_agg(jsonb_build_object('nama', i, 'kuota', k) order by k desc), '[]')
                 from (select instansi i, sum(kuota) k from formasi where p_tahun is null or tahun = p_tahun group by 1) s),
    'jenjang', (select coalesce(jsonb_object_agg(j, n), '{}')
                from (select j, count(*) n from formasi, unnest(jenjang) j where p_tahun is null or tahun = p_tahun group by 1) s),
    'jenis', (select coalesce(jsonb_agg(distinct jenis_formasi), '[]') from formasi where p_tahun is null or tahun = p_tahun),
    'diperbarui', max(diperbarui)
  ) from formasi where p_tahun is null or tahun = p_tahun;
$$;

grant execute on function public.cari_formasi(text, int, text, text, text, text, int, int) to anon, authenticated;
grant execute on function public.ringkasan_formasi(int) to anon, authenticated;

-- Login Google: nama profil diambil dari akun Google (full_name atau name) bila tidak ada isian nama.
create or replace function public.buat_profil_baru() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profil (id, nama) values (new.id, coalesce(
    nullif(new.raw_user_meta_data ->> 'nama', ''),
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;
