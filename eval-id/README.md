# Alat evaluasi Indonesia terpisah

Node 22+, tanpa dependensi dan tanpa jaringan. Tidak mengubah 2.1. Set JSONL (satu objek per baris) mengikuti `skema.json`; gunakan `bagian` pengembangan atau uji. ID penulis dan kelompok adalah pseudonim stabil, bukan nama. Jangan simpan identitas pemberi contoh atau peta identitas dalam dataset, sumber, izin, ide, laporan atau manifest; pemeriksaan identitas/izin perlu manusia. `sumber` dan `izin` adalah rujukan anonim yang bisa diaudit di luar set. Label A dan B dari penilai independen, label akhir dari adjudikasi. Pisahkan penulis dan seluruh parafrasa per bagian. Pastikan set uji belum dipakai untuk pengembangan; alat tidak dapat membuktikannya.

Dari akar proyek:

```
node eval-id/tool.cjs validate /path/data.jsonl
node eval-id/tool.cjs freeze /path/data.jsonl /path/manifest.json
node eval-id/tool.cjs evaluate /path/data.jsonl /path/manifest.json > /path/hasil.json
node --test eval-id/test.cjs
```

Manifest dibuat sekali (`wx`, tidak menimpa), sebelum prediksi, dan diverifikasi pada setiap evaluasi. Simpan di lokasi yang dilindungi lalu catat waktu dan persetujuan pembekuan secara terpisah; checksum sendiri tidak membuktikan waktu atau independensi. Prediksi hanya untuk bagian `uji`, tetapi checksum mencakup seluruh berkas. Makro-F1 mencakup seluruh 10 kelas; kelas tanpa contoh ditandai, dan F1 kelas tanpa TP/FP/FN ditetapkan 0. Set kosong menghasilkan metrik null dan status TERTUNDA.

Validasi memblokir duplikat setelah normalisasi NFKC/huruf kecil/tanda baca, serta kemiripan Jaccard token >= 0,8 antar bagian atau dengan actions.tsv, varian training, benchmark, separate, grouped dan tests/check-separate. Parafrasa mirip dalam kelompok dan bagian yang sama diperbolehkan; kemiripan antar kelompok berbeda dalam bagian yang sama dilaporkan sebagai peringatan yang tidak memblokir. Tinjau peringatan dan pastikan pengelompokan benar sebelum pembekuan; peringatan dicetak ke stderr, bukan disimpan dalam manifest. Kemiripan adalah heuristik leksikal, bukan detektor parafrasa semantik; sumber eksternal yang tidak tersedia dalam proyek tidak diperiksa. Pastikan sumber/izin sah dan identitas tidak bocor secara manual. Jangan menjalankan validate.cjs lama: ia menimpa laporan lama.
