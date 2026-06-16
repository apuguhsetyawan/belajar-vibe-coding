# Implementasi Fitur Registrasi User Baru

**Tujuan:** Mengimplementasikan fitur registrasi user baru beserta pembuatan/modifikasi tabel `users` di database. Pekerjaan ini melibatkan pembuatan struktur database, logic bisnis di service, dan endpoint API menggunakan ElysiaJS.

## 1. Spesifikasi Database (Tabel `users`)

Buat atau modifikasi tabel `users` dengan struktur berikut:

| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | Integer | Primary Key, Auto Increment |
| `name` | Varchar(255) | Not Null |
| `email` | Varchar(255) | Not Null, Unique |
| `password` | Varchar(255) | Not Null (Disimpan dalam bentuk hash bcrypt) |
| `created_at` | Timestamp | Default: Current Timestamp |

## 2. Spesifikasi API

Buat endpoint untuk registrasi user baru.

*   **Endpoint:** `POST /api/users`
*   **Request Body (JSON):**
    ```json
    {
        "name" : "Eko",
        "email" : "eko@programmer.com",
        "password" : "rahasia"
    }
    ```
*   **Response Body (Error - Jika email sudah ada):**
    ```json
    {
        "error" : "Email sudah terdaftar"
    }
    ```

## 3. Struktur Folder dan Penamaan File

Pastikan kode diletakkan dan dinamakan sesuai standar berikut di dalam folder `src/`:

*   **`src/routes/`**: Berisi routing API menggunakan ElysiaJS.
    *   Format penamaan file harus menggunakan: `[nama-entitas]-route.ts` (misal: `users-route.ts`)
*   **`src/services/`**: Berisi logic bisnis dari aplikasi.
    *   Format penamaan file harus menggunakan: `[nama-entitas]-service.ts` (misal: `users-service.ts`)

## 4. Tahapan Implementasi (Instruksi Langkah demi Langkah)

Ikuti tahapan berikut secara berurutan untuk menyelesaikan fitur ini. Anggap bahwa proyek sudah ter-setup dengan ElysiaJS dan ORM pilihan.

### Langkah 1: Pembuatan/Pemodifikasian Skema Database
1. Buka file definisi skema database (misal `schema.ts`).
2. Buat tabel `users` yang memiliki kolom `id`, `name`, `email`, `password`, dan `created_at` persis dengan tipe data dan constraint yang didefinisikan pada bagian "Spesifikasi Database".
3. Lakukan proses generate dan push/migrate skema ke database agar struktur tabelnya terbuat di dalam database MySQL/PostgreSQL/SQLite yang digunakan.

### Langkah 2: Pembuatan Layer Service (`src/services/users-service.ts`)
1. Buat direktori `services` di dalam `src` jika belum ada.
2. Buat file baru dengan nama `users-service.ts` di dalam direktori `src/services/`.
3. Di dalam file ini, buat sebuah fungsi `register` (atau `create`) yang menerima parameter `name`, `email`, dan `password`.
4. Implementasikan logic bisnis berikut di dalam fungsi tersebut:
   - **Validasi Ketersediaan Email:** Lakukan query ke tabel `users` menggunakan parameter `email`. Jika sudah ada user dengan email tersebut, lempar sebuah error (throw Error) atau kembalikan status spesifik.
   - **Hashing Password:** Gunakan library `bcrypt` (atau package bawaan Bun jika memakai Bun) untuk melakukan hash pada parameter `password` (misalnya dengan 10 salt rounds).
   - **Simpan Data:** Jika email belum terdaftar dan password sudah di-hash, lakukan eksekusi insert data (`name`, `email`, dan hashed `password`) ke dalam database tabel `users`.
   - **Return Value:** Kembalikan data user yang baru dibuat atau objek sederhana untuk memberitahu pemanggil bahwa proses sukses.

### Langkah 3: Pembuatan Layer Route/Controller (`src/routes/users-route.ts`)
1. Buat direktori `routes` di dalam `src` jika belum ada.
2. Buat file baru dengan nama `users-route.ts` di dalam direktori `src/routes/`.
3. Buat sebuah rute untuk ElysiaJS (buat plugin Elysia) dan definisikan route `POST /api/users`.
4. Definisikan tipe validasi input request body agar Elysia.js memvalidasi secara otomatis (memastikan bahwa payload JSON harus berisi `name`, `email`, dan `password` bertipe string).
5. Pada blok handler route tersebut:
   - Panggil fungsi service `register` yang telah dibuat pada Langkah 2, dengan mengirimkan data payload body.
   - Bungkus pemanggilan fungsi tersebut di dalam blok `try...catch`.
   - Di dalam blok `catch`, cek jenis error yang dilemparkan. Jika itu karena email sudah terdaftar, atur status HTTP response menjadi Bad Request (misal 400) dan return object JSON persis seperti di spesifikasi: `{ "error" : "Email sudah terdaftar" }`.
   - Jika berhasil tanpa error, return status Created (201) dengan data/pesan berhasil.

### Langkah 4: Registrasi Endpoint di App Utama
1. Buka file entry-point ElysiaJS (umumnya `src/index.ts` atau `src/main.ts`).
2. Import `users-route` (plugin) yang sudah dibuat dari direktori `routes`.
3. Daftarkan / gunakan (`.use()`) plugin tersebut ke instance utama ElysiaJS Anda agar endpoint `/api/users` aktif dan bisa diakses.

### Langkah 5: Testing Manual (Validasi)
1. Jalankan aplikasi (development server).
2. Uji endpoint `POST /api/users` menggunakan tool seperti Thunder Client, Postman, cURL, atau ekstensi REST client.
3. Test dengan data baru, pastikan respon sukses dan data masuk ke database, serta password di database bukanlah plain text.
4. Test ulang (hit lagi) dengan email yang sama dengan data pertama. Pastikan menerima response error berupa format JSON persis: `{"error" : "Email sudah terdaftar"}`.
