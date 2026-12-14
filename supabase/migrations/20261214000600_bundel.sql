-- Bundel paket: satu baris paket yang berisi beberapa paket lain (kolom isi).
-- Bundel dibeli lewat alur yang sama dengan paket biasa (Midtrans, transfer, App Store, Google Play).
-- Saat akses bundel tercatat, akses ke setiap paket isinya ikut tercatat otomatis.

alter table public.paket add column if not exists isi text[] not null default '{}';

create or replace function public.bundel_buka_isi() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into akses_paket (user_id, paket_id, sumber)
    select new.user_id, i, 'bundel:' || new.paket_id
    from paket b, unnest(b.isi) as i
    where b.id = new.paket_id and exists (select 1 from paket p where p.id = i)
  on conflict (user_id, paket_id) do nothing;
  return new;
end $$;

drop trigger if exists akses_paket_bundel on public.akses_paket;
create trigger akses_paket_bundel after insert on public.akses_paket
  for each row execute function public.bundel_buka_isi();

-- Bundel tidak berisi soal sendiri, jadi tidak bisa dikerjakan langsung.
create or replace function public.tolak_percobaan_bundel() returns trigger
language plpgsql set search_path = public as $$
begin
  if exists (select 1 from paket where id = new.paket_id and cardinality(isi) > 0) then
    raise exception 'Bundel tidak dikerjakan langsung. Buka salah satu paket di dalamnya.' using errcode = '22023';
  end if;
  return new;
end $$;

drop trigger if exists percobaan_bukan_bundel on public.percobaan;
create trigger percobaan_bukan_bundel before insert on public.percobaan
  for each row execute function public.tolak_percobaan_bundel();

-- Tidak perlu membeli bundel bila semua isinya sudah dimiliki.
create or replace function public.tolak_bundel_sudah_lengkap() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from paket b where b.id = new.paket_id and cardinality(b.isi) > 0
      and not exists (select 1 from unnest(b.isi) i
                      where not exists (select 1 from akses_paket a where a.user_id = new.user_id and a.paket_id = i))
  ) then
    raise exception 'Semua paket di bundel ini sudah Anda miliki.' using errcode = '23505';
  end if;
  return new;
end $$;

drop trigger if exists pembelian_bundel_lengkap on public.pembelian;
create trigger pembelian_bundel_lengkap before insert on public.pembelian
  for each row when (new.metode in ('midtrans', 'transfer'))
  execute function public.tolak_bundel_sudah_lengkap();
