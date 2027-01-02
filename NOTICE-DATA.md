# Pemberitahuan data & lisensi — preng 2.1 (DRAFT, belum ditinjau ahli hukum)

Dokumen ini hanya mencatat apa yang tercantum di sumber lokal proyek. Ini **bukan** pendapat hukum
dan **belum diverifikasi independen** terhadap halaman lisensi resmi masing-masing dataset.

## dist/small.js (model Naive Bayes kecil, 3 kelas)
- Berisi hitungan fitur hasil latih, tanpa teks data (menurut eval-datasets/train-small.cjs).
- Data latih, menurut header dist/small.js dan eval-datasets/README.md:
  - Dolly 15k (databricks/databricks-dolly-15k, rev bdd27f4d…), tercatat CC BY-SA 3.0.
  - Bactrian-X Indonesia (MBZUAI/Bactrian-X, rev 3698480a…, data/id.json.gz), tercatat CC BY-NC 4.0.
- Catatan proyek (eval-datasets/README.md): karena Bactrian-X tercatat CC BY-NC 4.0, model ini
  **hanya untuk pemakaian non-komersial** (disetujui pemilik).
- Apakah hitungan fitur termasuk karya turunan, dan kewajiban atribusi/ShareAlike yang berlaku,
  **belum dipastikan**. Tinjau sebelum distribusi publik atau komersial.

## Komponen lain
- Font DM Sans: dist/OFL.txt (SIL OFL 1.1).
- Tabel tokenizer o200k_base: dist/TIKTOKEN-LICENSE.txt (MIT).

## Validator data
- `node validate.cjs evaldata` memerlukan folder `evaldata/` berisi berkas eksternal asli.
  Folder ini **tidak disertakan** dalam paket; ambil ulang dengan `python3 sources.py`
  (perlu internet). SHA-256 acuan ada di evaluation/provenance.json; validasi berhenti bila berbeda.
- Tanpa `evaldata/`, validate.cjs tidak bisa dijalankan dari paket ZIP saja.
- Skrip pelatihan/audit small.js (eval-datasets/, ~/.cache/preng-data/r4) tidak termasuk paket.

## Integritas
- Checksum engine aktif ada di RELEASE-MANIFEST-2.1-active.sha256 (terpisah).
- evaluation/frozen.sha256, evaluation/v21.json dan eval-datasets/integrity.json tetap catatan
  historis dan sengaja tidak diubah; nilainya untuk engine berbeda dari engine aktif.

## dist/small10.js (model 10 kelas)
- Hitungan fitur dilatih dari data sintetis yang dibuat GPT melalui akun owner serta `training/examples.jsonl` proyek. Filter pola menghapus email, URL, dan nomor panjang/telepon sebelum tokenisasi; bukan jaminan seluruh data pribadi hilang.
- Penggunaan dibatasi untuk pribadi/non-komersial; ketentuan penyedia LLM tetap berlaku. Hak dan kewajiban distribusi belum ditinjau ahli hukum.
