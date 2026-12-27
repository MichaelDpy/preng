# Masalah yang diketahui dan cara memeriksanya

## 1. Topik bisa mengalahkan tindakan yang diminta

Pada MT-Bench, item 85 dan 86 berlabel Menulis terprediksi Visual, sedangkan item 89 terprediksi Riset. Lihat `evaluation/v21.json` pada `external.errors`. Periksa urutan prioritas di `dist/engine.js`. Tambahkan kasus pengembangan yang berbeda, misalnya satu topik dipakai untuk beberapa tugas. Pertahankan ketiga item lama sebagai bukti historis dan siapkan ujian baru bila kasus ini memengaruhi aturan berikutnya.

## 2. Nilai 100% hanya pada set yang telah dikenal

Set regresi dan kalibrasi pernah digunakan dalam pengembangan. Validasi silang berkelompok masih memakai data sintetis dari proyek. Nilai 17/20 hanya mengukur dua kelas berbahasa Inggris. Hindari menyimpulkan akurasi umum atau manfaat bagi pengguna Indonesia dari angka tersebut. Audit independen oleh penilai manusia belum terlaksana.

## 3. Ekstraksi rentan pada sinonim dan larangan

Ulangi dengan `node qa-run.cjs` di salinan kerja dan baca `evaluation/qa-results.json`. Kasus 13 memilih Kediri alih-alih Malang saat label kolom berbeda dari frasa pertanyaan. Kasus 16 memilih 68 ketika angka loket yang diminta adalah 3. Kedua model memakai fitur dasar yang sama dan masih dapat menebak ketika bahan ambigu. Pertimbangkan jawaban “tidak cukup bukti” dan ukur juga frekuensi penolakan yang keliru.

## 4. Model generatif dan server produksi

- Daftar model kosong masih memungkinkan klasifikasi dan ekstraksi. Periksa `node run-llms.cjs` tanpa argumen untuk melihat konfigurasi lokal.
- API review dan compare membutuhkan model terkonfigurasi. Perbandingan memerlukan minimal dua model berbeda. Satu layanan yang gagal seharusnya tidak menghilangkan jawaban lain.
- Pada sesi rilis, situs privat menampilkan halaman login. Pengujian Worker dilakukan dalam proses lokal. Uji ulang alur produksi dengan sesi pemilik bila tersedia. Pertahankan akses privat.
- Fitur web dan versi mandiri mempunyai kemampuan berbeda. Bangun ulang dengan `python3 build.py` setelah mengubah kode. Untuk menguji hasil terbaru, buka berkas di `output/`.

## 5. Offline, pembaruan dan privasi

Pratinjau yang tidak menjalankan JavaScript dapat menampilkan petunjuk alih-alih editor. Pada PWA, cek versi yang tampil, status cache dan kemampuan membuka ulang dari layar utama saat mode pesawat. Jangan menghapus data situs sebelum mengekspor koleksi. Pengujian perangkat fisik Android 11 dan iPad masih tertunda. Draf lokal mungkin memuat informasi sensitif. Gunakan data fiktif dalam pengujian.

## 6. Menjaga hasil lama saat bereksperimen

`next.test.cjs` memeriksa checksum mesin, contoh dan tes. Perubahan yang disengaja bisa memicu kegagalan integritas. Simpan bukti versi lama sebelum membuat acuan terpisah. Perintah pelatihan, validasi dan pembuatan laporan dapat menimpa file hasil di folder kerja. Jangan menyalin skor 2.1 ke antarmuka rilis baru tanpa mengulangi evaluasi. Angka yang ditampilkan Lab saat ini tertulis langsung di `dist/connect.js`.

`build.py` membuat arsip distribusi aplikasi dengan daftar file tetap. Enam dokumen CLI disertakan dalam paket serah terima ini saja. Simpan folder proyek beserta dokumennya saat melanjutkan pengembangan.
