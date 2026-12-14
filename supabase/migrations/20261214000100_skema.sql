-- Skema inti aplikasi tryout SKD.
-- Prinsip: peserta tidak pernah bisa membaca kunci, skor opsi TKP, atau pembahasan
-- sebelum percobaannya selesai. Semua akses soal lewat fungsi security definer.

create extension if not exists pgcrypto;

-- ===== Profil dan peran =====
create table public.profil (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text,
  peran text not null default 'peserta' check (peran in ('peserta', 'admin')),
  dibuat timestamptz not null default now()
);

create function public.buat_profil_baru() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profil (id, nama) values (new.id, coalesce(new.raw_user_meta_data ->> 'nama', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger profil_saat_daftar after insert on auth.users
  for each row execute function public.buat_profil_baru();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profil where id = auth.uid() and peran = 'admin');
$$;

-- ===== Paket dan soal =====
create table public.paket (
  id text primary key check (id ~ '^[a-z0-9-]{3,40}$'),
  judul text not null,
  deskripsi text not null default '',
  catatan text not null default 'Soal latihan buatan, bukan soal asli ujian.',
  durasi_detik int not null default 1800 check (durasi_detik between 60 and 14400),
  harga int not null default 0 check (harga >= 0),
  terbit boolean not null default false,
  urutan int not null default 0,
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now()
);

create table public.soal (
  id uuid primary key default gen_random_uuid(),
  paket_id text not null references public.paket (id) on delete cascade,
  kode text not null,
  urutan int not null,
  subtes text not null check (subtes in ('TWK', 'TIU', 'TKP')),
  aspek text not null default '',
  subaspek text,
  dilema text,
  teks text not null,
  deskripsi text,
  gambar jsonb,
  target_detik int,
  kunci text check (kunci in ('A', 'B', 'C', 'D', 'E')),
  pembahasan jsonb not null default '{}'::jsonb,
  unique (paket_id, kode),
  unique (paket_id, urutan),
  -- TWK/TIU wajib punya kunci; TKP dinilai dari skor opsi.
  check ((subtes = 'TKP') = (kunci is null))
);

create table public.opsi (
  soal_id uuid not null references public.soal (id) on delete cascade,
  huruf text not null check (huruf in ('A', 'B', 'C', 'D', 'E')),
  teks text not null,
  gambar jsonb,
  skor int check (skor between 1 and 5),
  jebakan text,
  alasan text,
  primary key (soal_id, huruf)
);

-- ===== Akses dan pembelian =====
create table public.akses_paket (
  user_id uuid not null references auth.users (id) on delete cascade,
  paket_id text not null references public.paket (id) on delete cascade,
  sumber text not null default 'pembelian',
  dibuat timestamptz not null default now(),
  primary key (user_id, paket_id)
);

create table public.pembelian (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  paket_id text not null references public.paket (id),
  jumlah int not null check (jumlah > 0),
  metode text not null check (metode in ('midtrans', 'transfer')),
  status text not null default 'menunggu'
    check (status in ('menunggu', 'menunggu_konfirmasi', 'lunas', 'ditolak', 'kedaluwarsa', 'gagal')),
  order_id text not null unique,
  bukti_path text,
  catatan_admin text,
  data_gateway jsonb,
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now()
);
create index pembelian_status_idx on public.pembelian (status, dibuat desc);

-- ===== Percobaan tryout =====
create table public.percobaan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  paket_id text not null references public.paket (id),
  status text not null default 'berjalan' check (status in ('berjalan', 'selesai')),
  mulai timestamptz not null default now(),
  batas timestamptz not null,
  selesai timestamptz,
  jawaban jsonb not null default '{}'::jsonb,
  ragu jsonb not null default '{}'::jsonb,
  waktu jsonb not null default '{}'::jsonb,
  hasil jsonb
);
create index percobaan_user_idx on public.percobaan (user_id, mulai desc);
create unique index percobaan_satu_berjalan on public.percobaan (user_id, paket_id) where status = 'berjalan';

-- ===== RLS =====
alter table public.profil enable row level security;
alter table public.paket enable row level security;
alter table public.soal enable row level security;
alter table public.opsi enable row level security;
alter table public.akses_paket enable row level security;
alter table public.pembelian enable row level security;
alter table public.percobaan enable row level security;

create policy profil_baca on public.profil for select using (id = auth.uid() or public.is_admin());
create policy profil_ubah_sendiri on public.profil for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profil from authenticated, anon;
grant update (nama) on public.profil to authenticated;

create policy paket_baca on public.paket for select using (terbit or public.is_admin());
create policy paket_admin on public.paket for all using (public.is_admin()) with check (public.is_admin());

create policy soal_admin on public.soal for all using (public.is_admin()) with check (public.is_admin());
create policy opsi_admin on public.opsi for all using (public.is_admin()) with check (public.is_admin());

create policy akses_baca on public.akses_paket for select using (user_id = auth.uid() or public.is_admin());
create policy akses_admin on public.akses_paket for all using (public.is_admin()) with check (public.is_admin());

create policy pembelian_baca on public.pembelian for select using (user_id = auth.uid() or public.is_admin());

create policy percobaan_baca on public.percobaan for select using (user_id = auth.uid() or public.is_admin());

-- Tidak ada policy insert/update untuk peserta pada pembelian dan percobaan: semuanya lewat fungsi.
