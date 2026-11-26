# Tasks — Frontend Cashflow Mobile

Acuan: Spesifikasi backend `/home/aldim/Projects/cashflow/be/docs/`, tema Glassmorphism + Minimalism (Hitam & Putih), React Native Expo dengan Expo Router Native Tabs.

## Aturan Status
- `[ ]` = Belum selesai
- `[/]` = Sedang dikerjakan
- `[x]` = Selesai dan teruji (lint, typecheck, verifikasi)

Setiap checkpoint yang selesai dicatat dengan tanggal dan status verifikasi.

---

## Checkpoint 1 — Fondasi, Tema & Autentikasi (Phase 1)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-01** Penataan Palet Warna Minimalist Glassmorphism (Hitam sebagai warna utama, Putih sebagai warna sekunder) di `src/shared/constants/theme.ts`. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-02** Integrasi API Client Auth (`/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`) di `src/shared/api/client.ts`. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-03** Manajemen Sesi Aman dengan `expo-secure-store` di `src/shared/session/storage.ts`. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-04** Layar Login (`src/app/(auth)/login.tsx`) dengan kartu glassmorphism, input responsif, dan motion transisi fade & slide. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-05** Layar Register (`src/app/(auth)/register.tsx`) dengan validasi input, styling monochrome glassmorphism, dan transisi halus. (Selesai: 24 Nov 2026, Typecheck: PASS)
- [x] **FE-06** Auth Guard & Router State di Root Layout (`src/app/_layout.tsx`) dengan redirection otomatis. (Selesai: 24 Nov 2026, Typecheck: PASS)

## Checkpoint 2 — Navigasi Utama & Dashboard (Phase 1)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-10** Konfigurasi AppTabs dengan tema monochrome glassmorphism (Beranda, Transaksi, Kategori, Profil). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-11** Layar Dashboard / Ringkasan Keuangan (`/transactions/summary`) dengan kartu saldo net, income, expense, ringkasan kategori, dan list transaksi terbaru. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-12** Komponen Glassmorphic Card, Badge, dan Skeleton Loader untuk dashboard. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

## Checkpoint 3 — Modul Kategori (Phase 1)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-20** API Client Kategori (`GET`, `POST`, `PATCH`, `DELETE /categories`). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-21** Layar Daftar Kategori (Sistem & Custom User) dengan filter `income` / `expense`. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-22** Modal / Form Tambah & Ubah Kategori dengan pilihan icon, warna, dan flag `is_essential`. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

## Checkpoint 4 — Modul Transaksi (Phase 1)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-30** API Client Transaksi (`GET`, `POST`, `PATCH`, `DELETE /transactions`). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-31** Layar Riwayat Transaksi dengan filter tipe, kategori, rentang tanggal, dan pagination. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-32** Form Tambah / Edit Transaksi (Pemasukan / Pengeluaran, kategori, nominal rupiah integer, tanggal `occurred_at`). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

## Checkpoint 5 — Profil & Pengaturan (Phase 1)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-40** Layar Profil (`GET`, `PATCH /users/me`, ganti password `PUT /users/me/password`, dan Logout). (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

## Checkpoint 5b — Finishing (Phase 1)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-41** Edit kode menjadi lebih modular best practices. Mencegah kode yang panjang dan boiler plate. Perhatikan juga struktur foldernya untuk mempermudah maintan dan membacanya. (Selesai: 25 Nov 2026, Typecheck & ESLint: PASS)

---

## Checkpoint 6 — Refactor Struktur Folder (Feature-Based)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-42** Refactor `src/` dari struktur layer-based (api/, hooks/, components/, utils/, session/, constants/) menjadi feature-based (`features/*/` untuk kode spesifik fitur, `shared/*/` untuk kode bersama semua fitur). `src/app/` hanya berisi route dan layout Expo Router. (Selesai: 26 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-43** Pisahkan layout per fitur di `src/app/` dengan `_layout.tsx` masing-masing folder (auth, main, dan sub-fitur Phase 2 nanti). (Selesai: 26 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-44** Update semua impor di seluruh file sesuai struktur baru (`@/features/*` dan `@/shared/*`). (Selesai: 26 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-45** Verifikasi typecheck `tsc --noEmit` PASS dan lint `expo lint` PASS setelah refactor. (Selesai: 26 Nov 2026, Typecheck & ESLint: PASS)

---

## Checkpoint 7 — Phase 2: API Client Budgets (FR-16)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-50** API Client Budgets di `src/features/budget/api.ts`: `GET /budgets` (query `month`, `category_id`), `POST /budgets`, `PATCH /budgets/:id`, `DELETE /budgets/:id`. Body: `category_id` (optional), `period_month` (`YYYY-MM` atau `YYYY-MM-DD`), `amount` (integer rupiah). Response mencakup `spent_amount`, `remaining_amount`, `percentage_used`, `is_overbudget`. (Selesai: 26 Nov 2026, Typecheck & ESLint: PASS)

## Checkpoint 8 — Phase 2: Layar Budget (FR-16)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [x] **FE-51** Layar Daftar Budget (`src/app/(main)/budgets/index.tsx`): daftar budget per bulan, filter `month` (`YYYY-MM`) dan `category_id`, tampilkan `spent_amount`, `remaining_amount`, `percentage_used`, `is_overbudget` dengan indikator overbudget. (Selesai: 26 Nov 2026, Typecheck & ESLint: PASS)
- [x] **FE-52** Form Buat / Edit Budget (`src/app/(main)/budgets/create.tsx`, `edit.tsx`): pilihan `category_id` (opsional, nullable = total bulanan), `period_month`, `amount`. Validasi unique per `(user_id, category_id, period_month)` → tangani `409 CONFLICT`. (Selesai: 26 Nov 2026, Typecheck & ESLint: PASS)

## Checkpoint 9 — Phase 2: API Client Recurring Transactions (FR-17, FR-18)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-53** API Client Recurring di `src/features/recurring/api.ts`: `GET /recurring-transactions` (query `is_active`, `type`), `POST /recurring-transactions`, `PATCH /recurring-transactions/:id`, `DELETE /recurring-transactions/:id`, `POST /recurring-transactions/:id/pause`, `POST /recurring-transactions/:id/resume`, `GET /recurring-transactions/upcoming` (query `days`, default 30, max 90). Body: `category_id`, `type`, `amount`, `frequency` (`daily|weekly|monthly|yearly`), `interval_count` (1–365), `start_date`, `end_date` (optional), `description`, `merchant`, `payment_method`, `auto_create`.

## Checkpoint 10 — Phase 2: Layar Recurring Transactions (FR-17, FR-18)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-54** Layar Daftar Template Recurring (`src/app/(main)/recurring/index.tsx`): daftar template dengan filter `is_active` dan `type`, tampilkan frequency, interval, next_run_at, status aktif/pause.
- [ ] **FE-55** Form Buat / Edit Template Recurring (`src/app/(main)/recurring/create.tsx`, `edit.tsx`): input `category_id`, `type`, `amount`, `frequency`, `interval_count`, `start_date`, `end_date`, `description`, `merchant`, `payment_method`, `auto_create`. Validasi `end_date >= start_date`, tipe kategori harus sama dengan tipe recurring.
- [ ] **FE-56** Aksi Pause / Resume (`POST /pause`, `POST /resume`): toggle `is_active` pada template, feedback visual status.
- [ ] **FE-57** Layar Upcoming / Tagihan Mendatang (`src/app/(main)/recurring/upcoming.tsx`): `GET /recurring-transactions/upcoming` dengan query `days` (default 30, max 90), daftar tagihan yang akan datang.

## Checkpoint 11 — Phase 2: API Client Analytics (FR-19, FR-20, FR-21, FR-22)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-58** API Client Analytics di `src/features/analytics/api.ts`: `GET /analytics/monthly-chart` (query `year`, `months` 1–24 default 6, `breakdown_month`), `GET /analytics/prediction`, `GET /analytics/suggestions` (query `month` default current), `GET /analytics/dashboard` (query `month` default current).

## Checkpoint 12 — Phase 2: Layar Analytics — Monthly Chart (FR-19)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-59** Layar Monthly Chart (`src/app/(main)/analytics/chart.tsx`): `year` dan `months` (1–24), chart total income, expense, net per bulan. Breakdown per kategori untuk bulan tertentu (`breakdown_month`). Gunakan komponen chart yang kompatibel Expo (reanimated / @expo/ui), tidak memuat semua baris ke memori.

## Checkpoint 13 — Phase 2: Layar Analytics — Prediksi Pengeluaran (FR-20)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-60** Layar Prediksi Pengeluaran (`src/app/(main)/analytics/prediction.tsx`): tampilkan nilai prediksi bulan depan, `confidence` (high/medium/low), `method` (WMA / regression / seasonality), `based_on_months`. Cold start (0–2 bulan) tetap menampilkan hasil dengan confidence rendah.

## Checkpoint 14 — Phase 2: Layar Analytics — Rekomendasi Pengeluaran (FR-21)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-61** Layar Rekomendasi Pengeluaran (`src/app/(main)/analytics/suggestions.tsx`): `month` (`YYYY-MM`, default bulan sekarang). Setiap item: `category_id`, `category_name`, `reason`, `severity` (high/medium/low), `potential_saving`, `evidence` (`current`, `previous`). Aturan: overbudget, non-esensial >25% income, kenaikan MoM >120%, langganan duplikat, latte factor, dominasi kategori >35%. Saran bukan aksi otomatis.

## Checkpoint 15 — Phase 2: Layar Dashboard Agregat (FR-22)
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-62** Layar Dashboard Agregat (`src/app/(main)/analytics/dashboard.tsx`): `month` (`YYYY-MM`, default bulan sekarang). Ringkasan gabungan budget, recurring upcoming, chart ringkasan, dan prediksi dalam satu layar.

## Checkpoint 16 — Phase 2: Navigasi & Integrasi (FR-22) dan Finishing
**Jalankan:** `npx tsc --noEmit && npx expo lint`
- [ ] **FE-63** Integrasi navigasi Phase 2 ke AppTabs / navigasi utama: tambahkan entri Budget, Recurring, dan Analytics (chart/prediction/suggestions/dashboard) pada `src/app/(main)/_layout.tsx` atau nested tabs, konsisten tema monochrome glassmorphism.
- [ ] **FE-64** Refactor modular, typecheck `tsc --noEmit` PASS, lint `expo lint` PASS, verifikasi semua endpoint Phase 2 terhubung ke backend yang sudah diimplementasikan.

---

Catatan dependensi:
- Saat ini project menggunakan Expo SDK 58 + `@expo/ui` + `react-native-reanimated`. Untuk chart bulanan, verifikasi terlebih dahulu apakah `@expo/ui` atau reanimated cukup, atau perlu menambahkan library chart melalui `npx expo install <package>` (jangan install sembarangan, ikuti aturan AGENTS.md).
- Semua layar di `src/app/`, komponen non-route di luar `src/app/` (`features/*/` untuk kode spesifik fitur, `shared/*/` untuk kode bersama semua fitur).
- Jangan mengubah file `ios/` / `android/` secara manual — konfigurasikan via `app.json` dan config plugins.