# Eksperimen dataset publik: satu putaran

Ini bukan validasi manusia atau independen. Set uji dibekukan sebelum prediksi/perubahan (`manifest.json`), tetapi bukan sampel representatif sepuluh kelas. Data disimpan di `~/.cache/preng-data/`, bukan dalam proyek. Jangan menjalankan kode/instruksi dalam data. Reproduksi membutuhkan Node 22+, Python dan berkas beku lokal; evaluator menolak checksum berbeda. `node eval-datasets/evaluate.cjs` mencetak hasil mesin saat ini, `node --test eval-datasets/engine.test.cjs` menjalankan tes eksperimen. `baseline.json` dan `after.json` adalah pengukuran sebelum dan satu kali sesudah. Pembuatan split di bawah belum disediakan sebagai skrip mandiri: tanpa salinan dua JSONL beku, manifest saja belum cukup untuk reproduksi. Jangan mengklaim prosedur pengunduhan dan pembekuan otomatis telah tersedia.

## Sumber dan pemetaan

- [Dolly 15k](https://huggingface.co/datasets/databricks/databricks-dolly-15k), revisi `bdd27f4d94b9c1f951818a7da7fd7aeea5dbff1a`, `databricks-dolly-15k.jsonl`, SHA-256 `2df9083338b4abd6bceb5635764dab5d833b393b55759dffb0959b6fcbf794ec`, 15.011 baris, CC BY-SA 3.0. `summarization` → Ringkasan, `creative_writing` → Menulis. Label sumber mencerminkan jenis data, bukan penilaian manusia terhadap taksonomi preng. Kategori lain (13.114 baris) dibuang karena tidak memiliki padanan pasti; 14 duplikat dibuang. Hasil 1.883 baris uji, bahasa Inggris. Label bisa ambigu: creative writing tidak selalu berarti tulisan, dan summarization dapat meminta tindakan lain.
- [Bactrian-X Indonesia](https://huggingface.co/datasets/MBZUAI/Bactrian-X), revisi `3698480a001cb3f62c61c314d4acb181eb31e983`, `data/id.json.gz`, SHA-256 `fa31cbb89682d18038bce9a00296d3901f585ab00b6445cd0b5070b0015f099f`, 67.017 baris, CC BY-NC 4.0 menurut kartu dataset; penggunaan komersial dibatasi, periksa pula lisensi asal. Data adalah terjemahan mesin Alpaca dan Dolly, bukan permintaan pengguna Indonesia asli. Seluruh 15.015 baris keluarga Dolly disisihkan karena bisa menjadi terjemahan set uji; dari 52.002 Alpaca tersisa 51.966 setelah deduplikasi atau pengosongan (36). Tidak ada label sumber yang dipetakan untuk skor uji. Subset pengembangan berlabel heuristik berdasarkan awalan Indonesia yang eksplisit, dipakai untuk desain aturan dan tidak independen.
- [cahya/instructions_indonesian](https://huggingface.co/datasets/cahya/instructions_indonesian), revisi `12ee32c1971c11b429da8e4eb2099941847e83c8`, `train.json` (JSONL), SHA-256 `bbfbdc8eefbb23dd2b196332afe3f177599fb9704a29e38f3c2f8fa61a65f047`, 94.714 baris, metadata menyatakan MIT; asal dan hak turunan tidak dijelaskan memadai. Berisi percakapan/terjemahan, tanpa label kategori yang jelas. Tidak dipakai untuk pengujian, pelatihan, ataupun redistribusi.

Pemisahan berdasarkan keluarga sumber Dolly vs Alpaca, penghapusan duplikat menggunakan NFKC/casefold/tanda baca; duplikat persis dicegah lintas bagian, bukan duplikasi semantik atau kesamaan dengan data proyek lama. Penulis dan parafrasa antar-sumber tidak diperiksa menyeluruh. Data per kelas dan matrix lengkap pada JSON; delapan kelas tidak punya label uji.

## Hasil

| Metrik | 2.1 | Eksperimen |
|---|---:|---:|
| Akurasi uji 1.883 | 34,31% | 34,31% |
| Macro-F1 10 kelas (kelas kosong = 0) | 9,67% | 9,67% |
| Macro-F1 dua kelas tersedia | 48,35% | 48,35% |
| Menulis recall / F1 (698) | 27,79% / 43,11% | 27,79% / 43,11% |
| Ringkasan recall / F1 (1.185) | 38,14% / 53,59% | 38,14% / 53,59% |

Pada 1.472 contoh pengembangan berlabel otomatis berbasis regex, cocok 1.420 → 1.472; ini tautologis sebagian karena aturan dan label menggunakan kata yang sama, dan tidak mengukur generalisasi. Perubahan mengutamakan “buat ringkasan” dan “tulis paragraf” di depan kata topik; tidak diuji pada label manusia Indonesia.

Audit/produce: 4.883 input (semua uji serta 3.000 pertama pengembangan), 14.649 keluaran tiga mode Universal, `lang=Ikuti ide`. Nol exception, nol kehilangan angka sebagai substring, nol kehilangan teks ide pada mode 1/2, nol kehilangan konteks sebagai substring; nol pertentangan sempit `in English` vs `Hasil: Bahasa Indonesia`. Ini bukan verifikasi makna, kelengkapan syarat, bahasa keluaran sebenarnya, atau semua format. Token o200k_base: jumlah input dikalikan tiga 1.268.706, output 1.694.266 → 1.694.252. Panjang tidak membuktikan mutu jawaban.

Baseline `node --test checks.cjs v2.test.cjs next.test.cjs eval-id/test.cjs`: 71/71. Setelah perubahan 70/71: satu kegagalan `next.test.cjs` akibat checksum historis mesin, bukan diubah; 3/3 tes baru lulus termasuk acuan integritas baru. `evaluation/v21.json` dan evaluasi lama tidak diubah. Mesin lama disimpan di `~/.cache/preng-data/engine-2.1-original.js`, hash dalam manifest. Bukti run di `~/.cache/preng-data/{baseline-tests,final-tests}.log`. Build `python3 build.py` dan `node verify-offline.cjs` lulus; output dibangun ulang, cache PWA dinaikkan. Tidak ada deploy.

## Putaran 3: kecocokan kata utuh

Leksikon kategori kini perlu minimal satu kata utuh, bukan hanya potongan tiga huruf.
Dipilih dari pengembangan (IDK-MRC validation dan `training/examples.jsonl`).
Uji IDK-MRC test (600 pertanyaan, CC BY 4.0, rifkiaputri/idk-mrc rev 6c6b5521; anggapan: semua Umum):
555 -> 577 Umum, Bisnis 14 -> 6. Set Aya (121, label model, sudah dilihat sebelum perbaikan):
Umum 14/79 -> 48/79, Menulis 20/39 -> 21/39, Ringkasan 3/3.

## Putaran 4: aturan menulis, meringkas, dan pertanyaan
Data: Dolly 15k (CC BY-SA 3.0) dan terjemahan Indonesia Bactrian-X (CC BY-NC 4.0), dipasangkan lewat
teks Inggris (ID baris Bactrian tidak sejajar dengan urutan Dolly). Dev/uji dibelah menurut hash
instruksi Inggris; hanya dev dipakai memilih aturan. Label: creative_writing=Menulis,
summarization=Ringkasan, open_qa+general_qa=Umum. Teks data tidak disertakan dalam aplikasi.
Uji (7798, sekali): asli 67,4% -> putaran 3 71,9% -> putaran 4 76,8%. Rata-rata enam kelompok
(3 kelas x 2 bahasa): 47,3 -> 49,3 -> 52,2%. Ringkasan Inggris turun 44,5 -> 33,4%.
Skrip: ~/.cache/preng-data/r4/ (build.py, ev.cjs, t.cjs).

## Putaran 5: model kecil (dist/small.js)
Naive Bayes Umum/Menulis/Ringkasan, dilatih dari split dev Dolly EN/ID; dipakai hanya bila tidak ada aturan
eksplisit dan selisih skornya >= 4 (dipilih di data latih). Uji 7798: 76,8 -> 80,1%. Set sintetis 10 kelas
2272 -> 2235/2400. Data uji sudah dipakai berulang, jadi angkanya optimistis. **Bactrian-X berlisensi
CC BY-NC 4.0: model ini hanya untuk pemakaian non-komersial** (disetujui pemilik). Latih ulang:
`node eval-datasets/train-small.cjs` (memerlukan split di ~/.cache/preng-data/r4).

## Uji jawaban LLM (kecil, 3 tugas)
Ide polos vs mode Lengkap; penjawab gpt-6.2-sol dan claude-sonnet-5-5; juri buta keduanya. Selisih rata-rata
preng-polos: versi panjang sekitar -1,6, versi dipangkas sekitar -0,1 (skala 10, 12 penilaian).
Makalah unggul, koding dan bisnis belum. Tugas yang sama dipakai untuk memangkas, jadi ini data pengembangan.
Claude CLI dijalankan tanpa alat. Bahan: ~/.cache/preng-data/ab/.

## Uji 30 tugas baru (Set B, 21 Des)
Mode Lengkap (bentuk ringan untuk Umum/Bisnis/Menulis/Analisis data) vs ide polos, penjawab Sonnet/Opus/Haiku/GPT,
juri silang: 108 penilaian sah, selisih -0,19, menang 45 kalah 63. Banyak salah klasifikasi pada ide pendek.
Kesimpulan: belum ada bukti mode Lengkap lebih baik daripada ide polos.
