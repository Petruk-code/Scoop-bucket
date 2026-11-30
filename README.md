# Scoop Bucket — `scoop-manager`

Bucket Scoop pribadi untuk aplikasi yang **belum tersedia** di bucket resmi
`main` dan `extras`.

Bucket ini bersifat **per-user**: aplikasi dipasang di `~\scoop` dan tidak
membutuhkan hak admin. Karena itu bucket ini ditujukan untuk laptop/pengguna
tunggal, bukan mesin multi-user.

## Status

Tahap **Phase 1**. Manifest: `filebrowser` `2.63.23`, `drawio` `32.7.4`,
`modorganizer2` `2.5.2`, `sparkle-custom` `2.26.1`, dan `scoop-manager` `0.1.3`.
Semuanya memakai URL dan SHA256 dari rilis GitHub resmi/publik.

## Menambah bucket

```powershell
scoop bucket add scoop-manager https://github.com/Petruk-code/Scoop-bucket
```

Scoop menerima URL Git, bukan path folder lokal. Untuk menguji perubahan,
push ke remote lalu jalankan perintah di atas lagi (atau `scoop update scoop-manager`).

Cek bucket yang terdaftar:

```powershell
scoop bucket list
```

## Memakai aplikasi dari bucket

```powershell
scoop search <nama>
scoop install scoop-manager/<nama>
```

Update bucket dan semua aplikasi:

```powershell
scoop update
scoop update *
```

## Menambah manifest

1. Cek dulu apakah aplikasi sudah ada di bucket resmi:

   ```powershell
   scoop search <nama>
   ```

   Kalau sudah ada, **jangan duplikat** — cukup pakai bucket resminya.

2. Salin template:

   ```powershell
   Copy-Item _template.json.example <nama>.json
   ```

3. Isi field wajib:

   | Field | Keterangan |
   |---|---|
   | `version` | Versi aplikasi, mis. `1.2.3` |
   | `url` + `hash` | URL unduhan resmi dan `sha256:` + 64 hex, baik di root maupun di tiap `architecture` |
   | `bin` atau `shortcuts` | Minimal salah satu harus ada |

   Untuk aplikasi dengan beberapa arsitektur, gunakan `architecture` berisi
   `32bit`, `64bit`, dan/atau `arm64`, masing-masing dengan `url` dan `hash`.
   Lihat `filebrowser.json` sebagai contoh.

   Cara cepat menghitung hash:

   ```powershell
   (Get-FileHash .\file.zip -Algorithm SHA256).Hash.ToLower()
   ```

4. validasi:

   ```powershell
   node validate.mjs
   ```

Semua file `.json` di root repo dianggap sebagai manifest. File yang diawali
`_` dan `package.json` diabaikan oleh validator.

## Kebijakan

- Jangan menyalin manifest dari bucket lain tanpa memahami isinya.
- Jangan buat manifest untuk aplikasi yang EULA / lisensinya melarang
  redistribusi, kecuali unduhannya diambil dari sumber resmi yang sah.
- Jangan simpan API key, token, atau secret lain di repo ini. `.env` sudah
  masuk `.gitignore`.
- Lisensi repo: **MIT**. Lihat file `LICENSE`.

## Struktur

```text
Scoop-bucket/
├── LICENSE                  MIT
├── README.md                file ini
├── _template.json.example   template manifest (diabaikan validator)
├── validate.mjs             validator manifest
├── filebrowser.json         manifest File Browser
├── drawio.json              manifest draw.io
├── modorganizer2.json       manifest Mod Organizer 2
├── sparkle-custom.json      manifest Sparkle build kustom
├── scoop-manager.json       manifest Scoop Manager
└── .gitignore
```

Manifests selalu berada di root repo karena `scoop bucket add` membaca JSON
dari direktori tersebut. Satu file untuk satu aplikasi.
