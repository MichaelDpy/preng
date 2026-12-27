# Riwayat keputusan preng

Dokumen ini merangkum percakapan yang memengaruhi produk. Untuk angka per kasus, gunakan laporan dalam folder `evaluation/`.

## Versi awal

Pemilik proyek ingin mengubah ide singkat menjadi prompt jelas dengan biaya token rendah. Dukungan Android 11, iPad dan penggunaan tanpa internet menjadi pertimbangan utama. Implementasi menggunakan PWA ringan dan HTML yang bisa diunduh. Ketika pengguna membuka pratinjau HTML dalam ChatGPT, desain muncul tetapi tombol tidak berfungsi. Jalur pemulihan berupa petunjuk statis dan template siap salin dipertahankan di versi mandiri.

## Versi 2.0

Pengguna menanyakan dasar pembuatan prompt, bukti kualitas, dan perbedaan offline dengan online. Editor mengembangkan tiga tingkat kepadatan, perbandingan token, audit lokal dan format untuk beberapa layanan. Lab uji menyediakan simulasi ketahanan terhadap instruksi pengganggu menggunakan data fiktif serta penilaian A/B. Pencarian sumber memanfaatkan Crossref. Kondisi awal mencatat 49 tes perangkat lunak dan 44 prediksi benar dari 50 kasus klasifikasi terpisah.

## Versi 2.1

Pengguna meminta 50/50, peningkatan kualitas data, validasi independen, API otomatis serta pengujian jawaban lintas model.

- Enam kesalahan pada siaran pers, blog tentang riset, rujukan ilmiah, tes pengetahuan, kuartil dan permintaan intisari menjadi dasar perbaikan. Set tersebut sekarang dipakai untuk regresi.
- Sistem menggunakan aturan tindakan, leksikon dan model statistik ringan. Data sintetis disusun seimbang untuk dua bahasa dan sepuluh kategori.
- Pengujian eksternal menggunakan dua kategori MT-Bench. Hasil belajar dan evaluasi lama dipertahankan agar perubahan dapat direproduksi.
- Dua model ekstraksi kecil menjawab prompt hasil preng secara langsung. Evaluasi tiga LLM besar memakai jawaban arsip. Jalur Ollama lokal tersedia untuk eksperimen baru tanpa plugin.
- Situs diterbitkan dengan akses privat. Alur login produksi belum diuji sampai ke panggilan API. Tidak ada kunci model generatif yang ditambahkan.
- Pengujian dari arsip rilis bersih menghasilkan 65 tes lulus. Hasil HTML, laporan dan pelatihan dapat dibuat ulang pada lingkungan uji.

## Serah terima CLI

Pemilik proyek ingin meneruskan pekerjaan dari terminal. Paket ini menambah enam dokumen Markdown dan mempertahankan seluruh berkas rilis 2.1. Permintaan serah terima tidak mengubah versi produk atau memublikasikan situs baru. Pilihan rencana setelah serah terima ada di ROADMAP.md.
