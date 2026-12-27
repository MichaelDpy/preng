# Rencana lanjutan preng

Urutan berikut merupakan rekomendasi dari kondisi 2.1. Pemilik belum menetapkan target versi, ukuran dataset baru, anggaran API atau jadwal rilis.

## 1. Bangun evaluasi Indonesia yang terpisah

**Tujuan pertama** adalah mengetahui kinerja pada sepuluh kategori dalam bahasa pengguna sebelum menyetel model lagi.

- Siapkan berkas baru untuk ID anonim, bahasa, ID kelompok parafrasa, sumber berizin, ide, label penilai A, label penilai B dan label akhir. Simpan informasi identitas pemberi contoh di luar kumpulan uji.
- Buat rubrik untuk kasus ambigu. Contoh “Tulis email tentang hasil riset” meminta Menulis. “Telusuri literatur tentang email pemasaran” meminta Riset. Kedua contoh ini adalah ilustrasi pengembangan dan jangan dimasukkan ke ujian independen.
- Periksa duplikasi setelah normalisasi, kemiripan tinggi dan kebocoran kelompok sumber. Pisahkan seluruh parafrasa dan contoh dari penulis yang sama ke satu bagian.
- Bekukan versi mesin, aturan, pemetaan label, kumpulan uji dan cara penilaian sebelum membuka prediksi. Laporkan jumlah per kelas, akurasi, macro-F1, confusion matrix dan contoh salah. Tandai kelas tanpa data.
- Jika data berizin belum tersedia, buat skema, validator, tes sintetis dan laporan kosong yang jelas. Jangan menamai contoh buatan sebagai validasi independen. Jangan mengarang hasil tinjauan manusia.

**Kriteria selesai awal** berupa alat evaluasi yang dapat dijalankan ulang tanpa mengubah keluaran 2.1. Status evaluasi independen tetap tertunda sampai data dan penilaian nyata tersedia.

## 2. Uji dampak preng pada jawaban LLM

Pertama, periksa `node run-llms.cjs`. Skrip 2.1 hanya menjalankan mode Seimbang untuk 16 soal sintetis dan dapat membuat 16 panggilan per model bila diaktifkan. Uji tersebut belum membandingkan prompt asli dan hasil preng.

- Bandingkan instruksi asli plus bahan lengkap dengan Hemat, Seimbang dan Lengkap pada model yang sama. Pertahankan tugas, syarat, bahasa dan informasi sumber. Acak urutan dan gunakan sesi baru.
- Catat nama dan versi model, pengaturan inferensi, waktu, hasil akhir, jumlah token input dan output, kegagalan dan biaya bila tersedia. Pisahkan estimasi o200k_base dari metrik penyedia.
- Untuk tugas tertutup, nilai jawaban akhir terhadap acuan. Untuk tugas terbuka, gunakan penilaian tersamar atas ketepatan, kelengkapan, kepatuhan, relevansi dan keringkasan. Hindari penilaian berdasarkan kemunculan kata kunci saja.
- Prioritaskan dua model Ollama lokal jika tersedia. Lihat README sebelum menjalankan model. Jika belum ada model, laporkan keterbatasannya. Gunakan simulasi untuk menguji jalur program secara terpisah.

**Kriteria selesai** berupa hasil per pasangan yang dapat dilacak, termasuk kegagalan. Laporkan perbedaan kualitas dan token menurut tugas serta model. Hindari klaim “terbaik” jika bukti belum memadai.

## 3. Perbaiki kesalahan berdasarkan data pengembangan

Uji benturan tindakan dan topik, sinonim, negasi, angka, kutipan, campuran bahasa dan permintaan dengan lebih dari satu hasil. Bandingkan perubahan dengan 2.1 tanpa mengubah label lama. Pastikan kategori manual tetap dihormati. Bedakan perubahan bobot model dari perubahan aturan.

## 4. Periksa pengalaman pengguna sebelum rilis

Uji pembukaan awal, pemasangan PWA, mode pesawat, pemulihan jaringan, clipboard, draf yang disunting, impor dan ekspor. Catat perangkat, versi OS, browser, waktu muat dan kendala. Dengan akun pemilik, uji API privat dan pastikan formulir lokal tidak mengirim isi saat opsi API dinonaktifkan. Siapkan catatan rilis berdasarkan pemeriksaan nyata.
