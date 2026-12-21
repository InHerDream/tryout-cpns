-- Fungsi tryout: mulai, ambil soal tanpa kunci, simpan jawaban, nilai, pembahasan.

-- Ambang resmi (KepmenPANRB 674/2026) dan nilai maksimal resmi per subtes.
create function public.ambang_mini(p_subtes text, p_maks int) returns int
language sql immutable as $$
  select ceil(
    (case p_subtes when 'TWK' then 65 when 'TIU' then 80 else 166 end)::numeric * p_maks
    / (case p_subtes when 'TWK' then 150 when 'TIU' then 175 else 225 end)
  )::int;
$$;

create function public.punya_akses(p_paket text, p_user uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from paket where id = p_paket and terbit and harga = 0)
      or exists (select 1 from akses_paket where paket_id = p_paket and user_id = p_user)
      or public.is_admin();
$$;

create function public.mulai_percobaan(p_paket text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_durasi int;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.' using errcode = '28000'; end if;
  select durasi_detik into v_durasi from paket where id = p_paket and (terbit or public.is_admin());
  if not found then raise exception 'Paket tidak ditemukan.' using errcode = 'P0002'; end if;
  if not public.punya_akses(p_paket, v_uid) then
    raise exception 'Paket ini belum Anda miliki.' using errcode = '42501';
  end if;
  -- Lanjutkan percobaan yang masih berjalan dan belum lewat batas.
  select id into v_id from percobaan
    where user_id = v_uid and paket_id = p_paket and status = 'berjalan' and batas > now();
  if found then return v_id; end if;
  -- Percobaan lama yang sudah lewat batas dinilai dulu.
  perform public.selesaikan_percobaan(id) from percobaan
    where user_id = v_uid and paket_id = p_paket and status = 'berjalan';
  insert into percobaan (user_id, paket_id, batas)
    values (v_uid, p_paket, now() + make_interval(secs => v_durasi))
    returning id into v_id;
  return v_id;
end $$;

create function public.soal_percobaan(p_percobaan uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v percobaan%rowtype;
begin
  select * into v from percobaan where id = p_percobaan and user_id = auth.uid();
  if not found then raise exception 'Percobaan tidak ditemukan.' using errcode = 'P0002'; end if;
  return jsonb_build_object(
    'percobaan', jsonb_build_object(
      'id', v.id, 'paket_id', v.paket_id, 'status', v.status, 'mulai', v.mulai, 'batas', v.batas,
      'sekarang', now(), 'jawaban', v.jawaban, 'ragu', v.ragu, 'waktu', v.waktu),
    'paket', (select jsonb_build_object('id', p.id, 'judul', p.judul, 'catatan', p.catatan, 'durasi_detik', p.durasi_detik)
              from paket p where p.id = v.paket_id),
    'soal', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.kode, 'subtes', s.subtes, 'aspek', s.aspek, 'teks', s.teks,
        'deskripsi', s.deskripsi, 'gambar', s.gambar,
        'opsi', (select jsonb_agg(jsonb_build_object('huruf', o.huruf, 'teks', o.teks, 'gambar', o.gambar) order by o.huruf)
                 from opsi o where o.soal_id = s.id)
      ) order by s.urutan)
      from soal s where s.paket_id = v.paket_id), '[]'::jsonb)
  );
end $$;

create function public.simpan_jawaban(p_percobaan uuid, p_kode text, p_huruf text, p_ragu boolean default false, p_detik numeric default 0)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v percobaan%rowtype;
begin
  select * into v from percobaan where id = p_percobaan and user_id = auth.uid() for update;
  if not found then raise exception 'Percobaan tidak ditemukan.' using errcode = 'P0002'; end if;
  if v.status <> 'berjalan' then raise exception 'Percobaan sudah selesai.' using errcode = '55000'; end if;
  -- Toleransi 30 detik untuk jaringan lambat.
  if now() > v.batas + interval '30 seconds' then raise exception 'Waktu pengerjaan sudah habis.' using errcode = '55000'; end if;
  if not exists (select 1 from soal where paket_id = v.paket_id and kode = p_kode) then
    raise exception 'Soal tidak ada di paket ini.' using errcode = '22023';
  end if;
  if p_huruf is not null and not exists (
    select 1 from opsi o join soal s on s.id = o.soal_id where s.paket_id = v.paket_id and s.kode = p_kode and o.huruf = p_huruf
  ) then raise exception 'Pilihan jawaban tidak valid.' using errcode = '22023'; end if;

  update percobaan set
    jawaban = case when p_huruf is null then jawaban - p_kode else jsonb_set(jawaban, array[p_kode], to_jsonb(p_huruf)) end,
    ragu = case when coalesce(p_ragu, false) then jsonb_set(ragu, array[p_kode], 'true'::jsonb) else ragu - p_kode end,
    waktu = jsonb_set(waktu, array[p_kode], to_jsonb(greatest(0, least(coalesce(p_detik, 0), 14400))))
  where id = p_percobaan;
end $$;

-- Menilai percobaan. Bentuk hasil sama dengan hitungSkor() di packages/inti.
create function public.nilai_percobaan(p_percobaan uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with v as (select * from percobaan where id = p_percobaan),
  butir as (
    select s.kode, s.subtes, s.urutan, s.kunci,
           v.jawaban ->> s.kode as dipilih,
           case
             when v.jawaban ->> s.kode is null then 0
             when s.subtes = 'TKP' then coalesce((select o.skor from opsi o where o.soal_id = s.id and o.huruf = v.jawaban ->> s.kode), 0)
             when v.jawaban ->> s.kode = s.kunci then 5 else 0
           end as nilai,
           (select o.huruf from opsi o where o.soal_id = s.id and o.skor = 5 limit 1) as terbaik
    from soal s, v where s.paket_id = v.paket_id
  ),
  per as (
    select t.subtes, coalesce(sum(b.nilai), 0)::int as skor, (count(b.kode) * 5)::int as maks
    from (values ('TWK'), ('TIU'), ('TKP')) t(subtes) left join butir b on b.subtes = t.subtes
    group by t.subtes
  ),
  per2 as (select *, public.ambang_mini(subtes, maks) as ambang from per)
  select jsonb_object_agg(subtes, jsonb_build_object(
           'skor', skor, 'maks', maks, 'ambang', ambang, 'lolos', skor >= ambang, 'kurang', greatest(0, ambang - skor)))
         || jsonb_build_object(
           'total', (select sum(skor) from per2), 'maksTotal', (select sum(maks) from per2),
           'lolosSemua', bool_and(skor >= ambang),
           'salah', coalesce((select jsonb_agg(
               case when b.subtes = 'TKP'
                 then jsonb_build_object('id', b.kode, 'subtes', b.subtes, 'dipilih', b.dipilih, 'skorDidapat', b.nilai, 'terbaik', b.terbaik)
                 else jsonb_build_object('id', b.kode, 'subtes', b.subtes, 'dipilih', b.dipilih, 'kunci', b.kunci) end
               order by b.urutan) from butir b where b.nilai <> 5), '[]'::jsonb))
  from per2;
$$;
revoke execute on function public.nilai_percobaan(uuid) from public, anon, authenticated;

create function public.selesaikan_percobaan(p_percobaan uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v percobaan%rowtype;
  v_hasil jsonb;
begin
  select * into v from percobaan where id = p_percobaan for update;
  if not found or (v.user_id <> auth.uid() and auth.uid() is not null) then
    raise exception 'Percobaan tidak ditemukan.' using errcode = 'P0002';
  end if;
  if v.status = 'selesai' then return v.hasil; end if;
  v_hasil := public.nilai_percobaan(p_percobaan);
  update percobaan set status = 'selesai', selesai = least(now(), batas + interval '30 seconds'), hasil = v_hasil
    where id = p_percobaan;
  return v_hasil;
end $$;

-- Soal lengkap dengan kunci dan pembahasan, hanya setelah percobaan selesai.
-- Bentuknya mengikuti data prototipe sehingga diagnosis() di packages/inti bisa langsung dipakai.
create function public.pembahasan_percobaan(p_percobaan uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v percobaan%rowtype;
begin
  select * into v from percobaan where id = p_percobaan and (user_id = auth.uid() or public.is_admin());
  if not found then raise exception 'Percobaan tidak ditemukan.' using errcode = 'P0002'; end if;
  if v.status <> 'selesai' then raise exception 'Pembahasan terbuka setelah tryout selesai.' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', s.kode, 'subtes', s.subtes, 'aspek', s.aspek, 'subaspek', s.subaspek, 'dilema', s.dilema,
      'teks', s.teks, 'deskripsi', s.deskripsi, 'gambar', s.gambar, 'targetDetik', s.target_detik,
      'kunci', s.kunci, 'pembahasan', s.pembahasan,
      'opsi', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
                 'huruf', o.huruf, 'teks', o.teks, 'gambar', o.gambar, 'skor', o.skor, 'jebakan', o.jebakan, 'alasan', o.alasan))
               order by o.huruf) from opsi o where o.soal_id = s.id)
    )) order by s.urutan)
    from soal s where s.paket_id = v.paket_id), '[]'::jsonb);
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_admin(), public.punya_akses(text, uuid) to anon, authenticated;
grant execute on function public.mulai_percobaan(text), public.soal_percobaan(uuid),
  public.simpan_jawaban(uuid, text, text, boolean, numeric), public.selesaikan_percobaan(uuid),
  public.pembahasan_percobaan(uuid) to authenticated;
