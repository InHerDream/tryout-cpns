import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { tukarKodeDariUrl } from './google';
import { supabase } from './supabase';

interface Profil { id: string; nama: string | null; peran: 'peserta' | 'admin' }
interface NilaiSesi { sesi: Session | null; profil: Profil | null; memuat: boolean; muatUlangProfil: () => Promise<void>; galatGoogle?: string }

const KonteksSesi = createContext<NilaiSesi>({ sesi: null, profil: null, memuat: true, muatUlangProfil: async () => {} });

export function PenyediaSesi({ children }: { children: ReactNode }) {
  const [sesi, setSesi] = useState<Session | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galatGoogle, setGalatGoogle] = useState<string>();

  async function muatProfil(s: Session | null) {
    if (!s) { setProfil(null); return; }
    const { data } = await supabase.from('profil').select('id,nama,peran').eq('id', s.user.id).maybeSingle();
    setProfil((data as Profil) ?? null);
  }

  useEffect(() => {
    let aktif = true;
    tukarKodeDariUrl().then((g) => { if (g && aktif) setGalatGoogle(g); }).catch(() => {})
      .then(() => supabase.auth.getSession()).then(async ({ data }) => {
      if (!aktif) return;
      setSesi(data.session);
      await muatProfil(data.session);
      setMemuat(false);
    }).catch(() => setMemuat(false));
    const { data: langganan } = supabase.auth.onAuthStateChange((_e, s) => {
      setSesi(s);
      setTimeout(() => muatProfil(s), 0);
    });
    return () => { aktif = false; langganan.subscription.unsubscribe(); };
  }, []);

  return (
    <KonteksSesi.Provider value={{ sesi, profil, memuat, muatUlangProfil: () => muatProfil(sesi), galatGoogle }}>
      {children}
    </KonteksSesi.Provider>
  );
}

export const useSesi = () => useContext(KonteksSesi);
