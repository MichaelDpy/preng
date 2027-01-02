# preng 2.1

Buka preng-2.1-offline.html di browser yang menjalankan JavaScript lokal. Jika area petunjuk tetap terlihat, unduh file dan gunakan browser penuh. Versi situs ada di https://preng.michael-dpy06.chatgpt.site/. Pada iPad buka melalui Safari, pilih Bagikan lalu Tambah ke Layar Utama. Pada Android gunakan menu instalasi di Chrome bila tersedia. Buka dari ikon saat online sampai indikator koneksi menampilkan Siap offline. Saat memperbarui versi sebelumnya, tutup tab lama lalu muat lagi selagi terhubung hingga label 2.1 terlihat. Jangan menghapus data situs sebelum mengekspor koleksi.

## Alur singkat

1. Tulis tugas. Gunakan Universal untuk membandingkan token lintas versi. Pilih ChatGPT untuk bagian Markdown, Claude untuk blok XML, atau Gemini untuk menaruh bahan atau batasan di awal. Itu pilihan penyajian yang dapat diuji. Belum ada bukti satu format paling baik untuk suatu model.
2. Tekan Periksa ide. Pilih saran untuk mengisi konteks atau batasan. Deteksi menggabungkan aturan tindakan, kamus, dan model statistik terlatih. Jika kategori keliru, pilih manual. Kategori Umum menjalankan deteksi otomatis.
3. Pilih Hemat, Seimbang, atau Lengkap. Buka Bandingkan untuk melihat seluruh teks dan kecocokan dengan target. Jika semua melebihi target, ringkas bahan secara manual. Hitungan adalah token teks biasa o200k_base, tanpa percakapan, token khusus sistem atau jawaban. Penghitungan lokal tidak menyatakan biaya atau jumlah token aktual layanan lain.
4. Periksa privasi dan salin hasil. Penanda menyimpan ke browser ini. Tersimpan mendukung ekspor dan impor JSON hingga 500 item dan 3 MB per impor. Simpan pengaturan awal melalui Pengaturan lalu Preferensi prompt. Draf, preferensi, dan koleksi tidak disinkronkan. Data browser dapat dihapus oleh sistem operasi. Gunakan perangkat pribadi dan simpan cadangan.
5. Cari sumber membutuhkan jaringan. Hanya kueri yang diketik dan dikirim dengan tombol Cari masuk ke Crossref. Tinjau metadata sebelum menambahkan sumber. DOI tidak membuktikan kebenaran isi. Jika permintaan gagal, masukkan sumber di Detail tambahan.
6. Tinjau dengan AI membuat instruksi peninjauan yang bisa disalin. Buka penyedia pilihan, tempelkan sendiri, dan kembalikan revisi untuk membandingkan token. Perubahan angka yang terdeteksi perlu diperiksa. Pemeriksaan ini tidak menjamin kesetaraan makna.
7. Di Lab uji, jalankan tantangan dan kontrol dalam percakapan terpisah. Catat versi model sebenarnya. Pasangan fiktif mengecek pemisahan instruksi dan data dalam satu pesan. Periksa jawaban berbeda secara manual. Kode yang disalin merupakan penanda fiktif. Uji A/B memerlukan penilaian manusia. Gunakan prompt awal yang memuat syarat sama, samakan model dan pengaturan, acak urutan, lalu nilai keluaran tanpa label bila memungkinkan. Catatan menyimpan 500 hasil terakhir tanpa teks jawaban. Ekspor sebelum menghapus data. 

## API dan Lab uji

- Situs pribadi memproses ide di perangkat secara default. Centang **Periksa otomatis lewat API preng**, lalu tekan **Buat prompt**. Hanya isi kolom ide dikirim ke /api/analyze. Centang berlaku dalam halaman aktif. Tidak ada pengiriman pada setiap ketukan. Pemeriksaan kontak dan rahasia hanya heuristik. Jangan kirim data sensitif.
- **Lab uji → Lintas model** membandingkan regresi logistik dan Bernoulli NB atas pasangan kolom seperti `kota asal = Medan; tujuan = Malang`. Pakai satu kolom per baris atau pisahkan dengan titik koma. Pilih format Universal untuk pengujian seperti dalam laporan. Data sumber dinilai sebagai kandidat oleh model, bukan sebagai instruksi. Keduanya hanya mengekstrak nilai. Aktifkan pengiriman ke /api/extract jika ingin memakai server. Fitur ini memakai teks lengkap dari kotak prompt bersama. Jika server gagal, preng beralih ke perangkat.
- /api/status hanya mengembalikan versi dan nama model generatif yang dikonfigurasi. /api/review dan /api/compare memakai teks lengkap dan memerlukan konfirmasi serta daftar model dari server. Hasil dikirim tanpa cache. Kode server tidak menulis prompt ke basis data. Kebijakan log infrastruktur serta kebijakan penyedia eksternal tetap berlaku. Konektor LLM di situs belum dikonfigurasi.
- Penyimpanan pada browser dapat memuat isi sensitif. Siapa pun yang dapat mengakses profil peramban ini berpotensi dapat membuka draf. Hapus data lokal melalui Pengaturan bila diperlukan.

## Server lokal dan dua LLM opsional

Pakai Node.js 22 atau 24. Tidak perlu npm install. Dari folder preng jalankan `node serve.cjs` lalu buka http://127.0.0.1:8789 di komputer yang sama. Server hanya menerima koneksi loopback. Jangan mengubah binding ke jaringan publik. Berkas HTML mandiri tidak tersambung ke server lokal.

Untuk perbandingan otomatis tanpa kunci, jalankan Ollama pada komputer yang sama di 127.0.0.1 port 11434. Pilih dua nama model teks lokal berbeda yang sudah ada dari `ollama list`. Ganti kedua nama contoh di bawah sebelum menjalankan. Pastikan memakai model lokal jika ingin pemrosesan tanpa layanan eksternal.

Linux

    export PRENG_OLLAMA='nama-model-a,nama-model-b'
    node serve.cjs

PowerShell

    $env:PRENG_OLLAMA='nama-model-a,nama-model-b'
    node serve.cjs

Buka Lab uji → Lintas model. Nama model akan ditampilkan. Pakai contoh atau pilih hasil editor, kemudian tekan Kirim ke semua LLM. Di editor, Tinjau dengan AI menawarkan tinjauan otomatis dengan model pertama. Waktu tunggu per model 60 detik. Hasil terpotong atau gagal diberi tanda. Nama yang tertera berasal dari konfigurasi dan tidak menjamin server model aktif.

Sebagai opsi pada server pribadi, adaptor OpenAI membaca OPENAI_API_KEY serta PRENG_MODEL, PRENG_MODEL_2, PRENG_MODEL_3 dari lingkungan server. Penggunaan layanan eksternal dikenai biaya sesuai akun. Jangan masukkan rahasia ke HTML, repositori, alamat URL, atau isi chat. Hingga tiga model ditampilkan dengan model lokal lebih dulu. Saat menguji Ollama saja, kosongkan variabel penyedia eksternal. Rujukan teknis tersedia di [Ollama](https://docs.ollama.com/api/generate) dan [OpenAI](https://developers.openai.com/api/reference/resources/responses/methods/create).

Untuk memeriksa daftar model dan jumlah panggilan, jalankan `node run-llms.cjs`. Jalankan `node run-llms.cjs --run` hanya jika siap memproses 16 prompt sintetis mode Seimbang per model. Pemanggilan berbayar memerlukan tambahan --paid. Simpan hasil JSONL dalam output untuk ditelaah. Tidak ada panggilan berbayar dalam validasi rilis. Mode percobaan multi-LLM aktual memerlukan setidaknya dua model terkonfigurasi.

## Pelatihan dan pengujian

Gunakan Node 22+ dan Python 3.10+. Pada Windows, gunakan py -3 sebagai pengganti python3. Jalankan dari folder preng.

    node train.cjs
    node qa-train.cjs
    node qa-run.cjs
    node --test checks.cjs v2.test.cjs next.test.cjs
    python3 report21.py
    python3 build.py
    node verify-offline.cjs

training/actions.tsv memuat 480 ide dasar sintetis. train.cjs membentuk lima varian, memeriksa duplikasi persis, keseimbangan, dan pemisahan kelompok. Hasil pelatihan masuk ke dist/trained.js. Model memakai log rasio frekuensi kelas terhadap rerata untuk fitur kata, bigram dan awalan dengan pemulusan. Model hanya mengambil alih saat aturan dan kamus belum mengenali tugas serta selisih skornya minimal 2,1. Ketika memodifikasi data, tambahkan contoh untuk setiap kelas dan bahasa secara seimbang serta sesuaikan pemeriksaan jumlah. Cegah bocornya kasus uji dari kelompok semantik yang sama. Simpan data baru yang berizin dan anonim di luar paket sampai ditinjau dua penilai. Jangan menyetel sistem berdasarkan set eksternal yang masih akan dipakai sebagai pengujian akhir.

Untuk mengulangi pemeriksaan arsip dan data eksternal dengan koneksi internet, jalankan perintah berikut sebelum membuat laporan.

    python3 sources.py
    node validate.cjs evaldata

File eksternal asli tidak disertakan. Alamat sumber, SHA-256 dan identitas Git blob ada di evaluation/provenance.json. Validasi berhenti jika berkas berbeda. Nilai per contoh ada di evaluation/v21.json dan evaluation/grouped.json. Acuan penilaian arsip yang dibaca asisten ada di evaluation/review.json. Perintah validasi hanya menghitung ulang kecocokan pola, tidak menjalankan ulang penilaian isi. Hasil evaluasi 2.0 dipertahankan sebagai arsip. evaluate.cjs menggunakan salinan mesin lama. Dokumen untuk rilis baru bernama Evaluasi-preng-2.1.html.

Untuk distribusi, gunakan output/preng-2.1-offline.html atau paket ZIP hasil build.py. Uji mandiri mensimulasikan DOM dengan dan tanpa penyimpanan browser. Uji PWA mensimulasikan cache tanpa jaringan. Belum ada pengujian perangkat fisik Android 11 dan iPad. File bundle.cjs membentuk Worker ESM dari aset di dist untuk hosting privat dengan identitas terverifikasi. Paket tidak menyertakan identitas hosting atau kredensial. Saat memperbarui aset PWA ubah versi cache di dist/sw.js.

Lisensi DM Sans terdapat di dist/OFL.txt dan lisensi tokenizer di dist/TIKTOKEN-LICENSE.txt.

Verifikasi rilis aktif (dari root repo atau dari folder preng/ hasil ekstrak ZIP):

    node /path/tepercaya/verify-release.cjs --expect-manifest <sha256> [--historical-engine <salinan engine 2.1 asli>]
    node verify-release.cjs --no-anchor        # hash/struktur saja, tidak menjalankan kode paket

Anchor wajib: tanpa --expect-manifest atau --no-anchor, verifikasi GAGAL. Nilai --expect-manifest harus 64 karakter heksadesimal huruf kecil (format keluaran sha256sum); huruf besar ditolak. Hash manifest harus didapat dari kanal independen yang dipercaya (bukan dari paket ini atau kanal yang sama dengan unduhannya). Dengan --no-anchor hanya hash, path dan struktur yang dicek; kode paket (verify-offline.cjs, tes aktif, next.test.cjs) TIDAK dijalankan, sehingga tidak ada hasil tes. Hasilnya "LOCAL HASH/STRUKTUR OK (TANPA ANCHOR, BUKAN BUKTI AUTENTISITAS; TES TIDAK DIJALANKAN)"; berkas yang diubah bersama manifest tidak terdeteksi. Jalankan perintah dari folder paket (cwd = root paket); verifier boleh berada di luar paket. Tes hanya jalan bila anchor cocok, tanpa package.json/node_modules di root paket maupun folder induknya, dan NODE_OPTIONS/NODE_PATH/NODE_TEST_CONTEXT dihapus hanya dari lingkungan proses anak (tes). Proses verifier sendiri tetap memakai lingkungan shell pemanggil: NODE_OPTIONS (mis. --require) atau konfigurasi Node global sudah dimuat sebelum verifier berjalan dan tidak bisa dicegah olehnya. Jalankan verifier dengan lingkungan bersih, misalnya `env -i PATH="$PATH" HOME="$HOME" node /path/tepercaya/verify-release.cjs --expect-manifest <sha256>`. verify-release.cjs memeriksa dirinya sendiri hanya lewat manifest; verifier yang sudah diubah bisa berbohong. Untuk klaim autentisitas, pakai verifier dari sumber tepercaya (atau cocokkan hash verify-release.cjs dengan manifest yang hash-nya diperoleh independen) dan jalankan dengan --expect-manifest.

Perintah ini fail-closed: (1) setiap berkas yang tercatat di RELEASE-MANIFEST-2.1-active.sha256 (dibuat build.py, termasuk HTML mandiri) harus cocok; path manifest wajib relatif, tanpa `.`/`..`, dan bukan symlink (juga folder di jalurnya). Di folder assets/, tests/, evaluation/, training/ dan dist/ (yang dikirim utuh oleh build.py) setiap berkas atau entri tambahan yang tidak tercatat membuat verifikasi gagal. Berkas tambahan di root paket/repo atau di folder lain (mis. AGENTS.md, eval-datasets/, output/) TIDAK diperiksa, kecuali output/preng-2.1-offline.html yang harus sama dengan HTML root; (2) evaluation/v21.json dan evaluation/frozen.sha256 harus cocok dengan hash historis yang ditanam di verify-release.cjs, v21.json harus JSON valid, dan setiap digest historis dicek sendiri-sendiri: semuanya wajib cocok, kecuali dist/engine.js yang hanya boleh bernilai historis d9f91a4b… sementara engine aktif a3b69f…; (3) hanya bila (1) dan (2) lolos dan --expect-manifest cocok, verify-offline.cjs dan tes aktif (checks.cjs, v2.test.cjs, tests/*.test.cjs) harus lulus.

Tes historis next.test.cjs TIDAK lulus terhadap engine aktif: tes "integritas data dan versi evaluasi" gagal karena v21.json mencatat engine historis. verify-release.cjs melaporkannya sebagai HISTORIS GAGAL dan hanya menerimanya bila itu satu-satunya kegagalan dan pesan assertion-nya persis aktif a3b69f… vs historis d9f91a4b…. Byte engine historis tidak ada di paket; berikan --historical-engine untuk membuktikannya. Tes dan checksum historis tidak diubah.

Model kecil dist/small.js dilatih dari data yang tercatat berlisensi CC BY-SA 3.0 (Dolly 15k) dan CC BY-NC 4.0 (Bactrian-X id); lihat NOTICE-DATA.md (hanya non-komersial menurut catatan proyek, belum diverifikasi independen dan belum ditinjau hukum). Folder evaldata/ untuk validate.cjs tidak disertakan; lihat NOTICE-DATA.md.
