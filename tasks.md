# Tasks — Frontend Cashflow Mobile

Acuan: Spesifikasi backend `/home/aldim/Projects/cashflow/be/docs/`, tema Glassmorphism + Minimalism (Hitam & Putih), React Native Expo dengan Expo Router Native Tabs.

## Aturan Status
- `[ ]` = Belum selesai
- `[/]` = Sedang dikerjakan
- `[x]` = Selesai dan teruji (lint, typecheck, verifikasi)

Setiap checkpoint yang selesai dicatat dengan tanggal dan status verifikasi.

---

## 1. Fondasi, Tema & Autentikasi (Phase 1)
- [x] **FE-01** Penataan Palet Warna Minimalist Glassmorphism (Hitam sebagai warna utama, Putih sebagai warna sekunder) di `src/constants/theme.ts`. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-02** Integrasi API Client Auth (`/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`) di `src/api/client.ts`. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-03** Manajemen Sesi Aman dengan `expo-secure-store` di `src/session/storage.ts`. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-04** Layar Login (`src/app/(auth)/login.tsx`) dengan kartu glassmorphism, input responsif, dan motion transisi fade & slide. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-05** Layar Register (`src/app/(auth)/register.tsx`) dengan validasi input, styling monochrome glassmorphism, dan transisi halus. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-06** Auth Guard & Router State di Root Layout (`src/app/_layout.tsx`) dengan redirection otomatis. (Selesai: 24 Nov 2026, Typecheck: PASS)

## 2. Navigasi Utama & Dashboard (Phase 1)
- [x] **FE-10** Konfigurasi AppTabs dengan tema monochrome glassmorphism (Beranda, Transaksi, Kategori, Profil). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-11** Layar Dashboard / Ringkasan Keuangan (`/transactions/summary`) dengan kartu saldo net, income, expense, ringkasan kategori, dan list transaksi terbaru. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-12** Komponen Glassmorphic Card, Badge, dan Skeleton Loader untuk dashboard. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

## 3. Modul Kategori (Phase 1)
- [x] **FE-20** API Client Kategori (`GET`, `POST`, `PATCH`, `DELETE /categories`). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-21** Layar Daftar Kategori (Sistem & Custom User) dengan filter `income` / `expense`. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-22** Modal / Form Tambah & Ubah Kategori dengan pilihan icon, warna, dan flag `is_essential`. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

## 4. Modul Transaksi (Phase 1)
- [x] **FE-30** API Client Transaksi (`GET`, `POST`, `PATCH`, `DELETE /transactions`). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-31** Layar Riwayat Transaksi dengan filter tipe, kategori, rentang tanggal, dan pagination. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-32** Form Tambah / Edit Transaksi (Pemasukan / Pengeluaran, kategori, nominal rupiah integer, tanggal `occurred_at`). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

## 5. Profil & Pengaturan (Phase 1)
- [x] **FE-40** Layar Profil (`GET`, `PATCH /users/me`, ganti password `PUT /users/me/password`, dan Logout). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)


## 6. Finishing
- [x] **FE-41** Edit kode menjadi lebih modular best practices. Mencegah kode yang panjang dan boiler plate. Perhatikan juga struktur foldernya untuk mempermudah maintan dan membacanya. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)