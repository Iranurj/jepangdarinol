#!/usr/bin/env python3
"""Hasilkan supabase/seed.sql dari data/kurikulum.json (deterministik).

Jalankan: python3 scripts/generate_seed.py
UUID diturunkan dari md5 nama entitas agar seed dapat dijalankan ulang
(idempotent dengan ON CONFLICT DO NOTHING).
"""
import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "data" / "kurikulum.json").read_text(encoding="utf-8"))


def uid(kind: str, key: str) -> str:
    h = hashlib.md5(f"jdn:{kind}:{key}".encode()).hexdigest()
    return f"{h[0:8]}-{h[8:12]}-{h[12:16]}-{h[16:20]}-{h[20:32]}"


def esc(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


out = []
out.append("-- Seed Nihongo Learning Platform — dihasilkan scripts/generate_seed.py")
out.append("-- Aman dijalankan ulang (ON CONFLICT DO NOTHING).")
out.append("")
out.append("-- Peran")
for rid, desc in [
    ("STUDENT", "Siswa/pembelajar"),
    ("INSTRUCTOR", "Pengajar: kelola materi & kuis, lihat progres siswa"),
    ("ADMIN", "Pemilik: kelola seluruh sistem, transaksi, dan laporan"),
]:
    out.append(
        f"insert into public.roles (id, description) values ({esc(rid)}, {esc(desc)}) on conflict (id) do nothing;"
    )
out.append("")
out.append("-- Paket (harga FINAL keputusan pemilik 10 Des 2026, sekali bayar)")
plans = [
    ("GRATIS", "Gratis", 0, "free", ["Fase 0 lengkap", "Fase Karir K01-K03", "Kelas kana interaktif", "Latihan contoh"]),
    ("N5", "Premium N5", 149000, "one_time", ["Seluruh modul N5 (PDF + interaktif)", "Bank soal penuh + pembahasan", "Simulasi tengah & penuh JLPT N5"]),
    ("N4", "Premium N4", 179000, "one_time", ["Seluruh modul N4 (PDF + interaktif)", "Bank soal penuh + pembahasan", "Simulasi penuh JLPT N4"]),
    ("BUNDEL", "Bundel N5 + N4", 249000, "one_time", ["Semua Premium N5 dan N4", "Target JFT-Basic A2 / SSW"]),
]
for code, name, price, billing, feats in plans:
    out.append(
        "insert into public.subscription_plans (id, code, name, price_idr, billing_type, features) values "
        f"('{uid('plan', code)}', {esc(code)}, {esc(name)}, {price}, {esc(billing)}, {esc(json.dumps(feats, ensure_ascii=False))}::jsonb) "
        "on conflict (code) do nothing;"
    )
out.append("")
course_id = uid("course", "jepang-dari-nol")
out.append("-- Kursus utama")
out.append(
    "insert into public.courses (id, slug, title, description, is_published, sort_order) values "
    f"('{course_id}', 'jepang-dari-nol', 'Jepang dari Nol', "
    + esc("Belajar bahasa Jepang dari nol sekali sampai siap kerja ke Jepang: kana, N5, N4, JFT-Basic, jalur SSW.")
    + ", true, 1) on conflict (slug) do nothing;"
)
out.append("")
levels = [
    ("FASE0", "Fase 0 — Dasar Sekali", False, True, 1),
    ("KARIR", "Fase Karir — Peta Jalan ke Jepang", False, True, 2),
    ("N5", "JLPT N5", True, True, 3),
    ("N4", "JLPT N4", True, True, 4),
    ("N3", "JLPT N3 (segera hadir)", True, False, 5),
    ("N2", "JLPT N2 (segera hadir)", True, False, 6),
    ("N1", "JLPT N1 (segera hadir)", True, False, 7),
]
level_ids = {}
for code, title, premium, published, order in levels:
    lid = uid("level", code)
    level_ids[code] = lid
    out.append(
        "insert into public.course_levels (id, course_id, code, title, is_premium, is_published, sort_order) values "
        f"('{lid}', '{course_id}', {esc(code)}, {esc(title)}, {str(premium).lower()}, {str(published).lower()}, {order}) "
        "on conflict (course_id, code) do nothing;"
    )
out.append("")
out.append("-- 57 modul kurikulum resmi")
fase_map = {"Fase 0": "FASE0", "Fase Karir": "KARIR", "Fase N5": "N5", "Fase N4": "N4"}
counters: dict[str, int] = {}
for m in data["modul"]:
    lvl = fase_map[m["fase"]]
    counters[lvl] = counters.get(lvl, 0) + 1
    summary = m["judul"] + (f" — {m['catatan']}" if m.get("catatan") else "")
    out.append(
        "insert into public.modules (id, level_id, code, title, summary, is_free, is_published, sort_order) values "
        f"('{uid('module', m['id'])}', '{level_ids[lvl]}', {esc(m['id'])}, {esc(m['judul'])}, {esc(summary)}, "
        f"{str(m['gratis']).lower()}, true, {counters[lvl]}) on conflict (level_id, code) do nothing;"
    )
out.append("")
out.append("-- Pencapaian awal")
achievements = [
    ("MODUL_PERTAMA", "Langkah Pertama", "Selesaikan modul pertamamu.", 20),
    ("KANA_TUNTAS", "Kana Tuntas", "Selesaikan Fase 0 (kelas kana).", 50),
    ("STREAK_7", "Seminggu Konsisten", "Belajar 7 hari berurutan.", 70),
    ("KUIS_SEMPURNA", "Nilai Sempurna", "Raih skor penuh dalam satu kuis.", 50),
    ("SIMULASI_LULUS", "Simulasi Lulus", "Lulus simulasi JLPT/JFT (mencapai ambang nilai).", 100),
]
for code, name, desc, xp in achievements:
    out.append(
        "insert into public.achievements (id, code, name, description, xp_reward) values "
        f"('{uid('achievement', code)}', {esc(code)}, {esc(name)}, {esc(desc)}, {xp}) on conflict (code) do nothing;"
    )
out.append("")
(ROOT / "supabase" / "seed.sql").write_text("\n".join(out), encoding="utf-8")
print(f"seed.sql ditulis: {len(out)} baris")
