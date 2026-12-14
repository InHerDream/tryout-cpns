# Memecah tiap paket-XX.sql menjadi 2 bagian kecil untuk SQL Editor Supabase.
# Pakai: python3 bank-soal/pecah.py supabase/bank-soal supabase/bank-soal/per-bagian
import json,sys,os,re
src,dst=sys.argv[1],sys.argv[2]
os.makedirs(dst,exist_ok=True)
for n in range(1,16):
    L=open(f"{src}/paket-{n:02d}.sql",encoding="utf-8").read().split("\n")
    head="\n".join(L[0:8])  # comment, paket upsert, delete
    l9=L[8]
    pre="with data as (select '"; suf="'::jsonb as j),"
    assert l9.startswith(pre) and l9.endswith(suf)
    items=json.loads(l9[len(pre):-len(suf)].replace("''","'"))
    assert len(items)==110
    rest="\n".join(L[9:]).rstrip()+"\n"
    def stmt(part):
        body=",\n".join(json.dumps(x,ensure_ascii=False).replace("'","''") for x in part)
        return pre+"[\n"+body+"\n]"+suf+"\n"+rest
    h=55
    a=head.replace(f"Paket {n:02d}: 110 soal",f"Paket {n:02d} BAGIAN 1 dari 2 (soal 1-55)",1)+"\n"+stmt(items[:h])
    b=f"-- Tryout SKD HOTS Paket {n:02d} BAGIAN 2 dari 2 (soal 56-110). Jalankan SETELAH bagian 1.\n\n"+stmt(items[h:])
    open(f"{dst}/paket-{n:02d}-bagian-1.sql","w",encoding="utf-8").write(a)
    open(f"{dst}/paket-{n:02d}-bagian-2.sql","w",encoding="utf-8").write(b)
