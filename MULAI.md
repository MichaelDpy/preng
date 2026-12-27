# Mulai di Codex CLI

Buka terminal di folder yang memuat AGENTS.md, README.md dan dist/. Jalankan `codex`, lalu tempel salah satu permintaan berikut. Untuk pemeriksaan lokal gunakan Node.js 22+ dan Python 3.10+.

## Memahami proyek dan mengecek kondisi awal

> Baca AGENTS.md, PROJECT_CONTEXT.md, KNOWN_ISSUES.md dan ROADMAP.md. Periksa README.md dan riwayat jika diperlukan. Jalankan tes lokal dan pemeriksaan offline. Periksa konfigurasi LLM dengan node run-llms.cjs tanpa argumen. Ringkas kondisi aktual, hasil yang bisa direproduksi, keterbatasan dan satu langkah berikutnya dalam bahasa Indonesia. Pertahankan kode sumber dan laporan lama. Jangan memanggil API berbayar atau menerbitkan perubahan.

## Langsung mulai pengembangan

> Lanjutkan preng 2.1 dari konteks di folder ini. Kerjakan prioritas pertama ROADMAP.md. Buat skema data uji Indonesia untuk sepuluh kelas, validator pemisahan data, perhitungan metrik per kelas dan macro-F1 serta tes otomatis. Pisahkan output baru dari hasil 2.1. Gunakan contoh sintetis hanya untuk menguji program dan laporkan status data independen secara jujur. Jalankan tes yang relevan dan jelaskan hasilnya dalam bahasa Indonesia. Kerjakan secara lokal.

## Menjalankan situs secara lokal

```sh
node serve.cjs
```

Buka [preng lokal](http://127.0.0.1:8789) pada komputer yang sama. Tutup server dengan Ctrl+C. Gunakan terminal kedua jika ingin membuka Codex CLI bersamaan. Tidak perlu membuka situs privat untuk mulai membaca kode.
