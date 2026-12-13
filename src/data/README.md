# Panduan Mengubah Database JSON Portfolio

Semua konten website diambil langsung dari file `.json` di folder `src/data/` ini. Kamu cukup edit di VS Code lalu save.

## 1. `works.json` (Halaman Main, Works, dan Project Info)
- **`seriesOptions`**: Daftar kategori `SERIES` di filter tabel Works (`UI/UX`, `FRONTEND`, `FULLSTACK`, `GAME`, `ILLUSTRATION`, `CHARACTER DESIGN`, `MASKOT DESIGN`). Kamu bebas menambah, menghapus, atau mengubah teksnya.
- **`items`**: Daftar project (tabel project). Setiap baris punya:
  - `id` & `slug`: ID unik untuk URL `/work/<slug>` (tanpa spasi, huruf kecil)
  - `no`: Nomor urut (`"01"`, `"02"`, dst.)
  - `title`: Judul project
  - `subtitle`: Subjudul singkat (tampil di caption preview kiri)
  - `fileLabel`: Nama file / keterangan yang muncul saat card di-hover atau diklik di halaman Main
  - `series`: Kategori (samakan dengan salah satu di `seriesOptions`)
  - `role`, `year`, `type`, `team`, `status`, `tools`
  - `shortDescription`: Ringkasan singkat untuk card di halaman Main
  - `description`, `background`, `result`: Detail lengkap untuk halaman Project Info
  - `demoUrl`: Link demo / live URL (kosongkan `""` jika belum ada)
  - `featuredOnHome`: `true` jika ingin muncul di card halaman Main, `false` jika hanya di Works
  - `coverImage`: Lokasi gambar di folder `public/` (contoh: `"/images/works/satria.png"`)
  - `gallery`: Daftar gambar yang tampil di kolom kanan halaman Project Info

## 2. `certificates.json` (Halaman Certificates)
- **`seriesOptions`**: Kategori sertifikat (`COMPETITION`, `COURSE`).
- **`items`**: Setiap baris punya `no`, `title`, `subtitle`, `series`, `issuer`, `year`, `previewImage`, `pdfFile` (taruh file PDF di `public/certificates/`), dan `downloadFileName`.

## 3. `timeline.json` (Halaman About — Education & Experience)
- **`items`**: Setiap item punya `id`, `title`, `type` (`"EDUCATION"` atau `"WORK"`), `skillDescription`, dan `year`.

## 4. `contact.json` (Halaman Contact & CV)
- Ubah `email`, `phoneDisplay`, `whatsappUrl`, dan array `channels` (`LinkedIn`, `Instagram`, `GitHub`).
- **`cv.files`**: Taruh file PDF CV ATS dan CV Creative di `public/cv/`.

## 5. `profile.json`
- Ubah `brandBadge`, `displayName`, `fullName`, `role`, `tagline`, `aboutBio`, dan `location`.
