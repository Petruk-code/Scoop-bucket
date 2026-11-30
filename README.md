# Scoop Bucket — `scoop-manager`

Bucket Scoop pribadi untuk aplikasi yang **belum tersedia** di bucket resmi
`main` dan `extras`.

Bucket ini bersifat **per-user**: aplikasi dipasang di `~\scoop` dan tidak
membutuhkan hak admin. Karena itu bucket ini ditujukan untuk laptop/pengguna
tunggal, bukan mesin multi-user.

## Status

Tahap **Phase 0**. Belum ada manifest yang dipublikasikan.

## Menambah bucket

```powershell
scoop bucket add scoop-manager https://github.com/Petruk-code/Scoop-bucket
```

Untuk pengembangan lokal, arahkan ke folder ini:

```powershell
scoop bucket add scoop-manager "C:\Users\samsung\Projek\Tools Windows\Scoop-bucket"
```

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
   | `url` | URL unduhan resmi (http/https) |
   | `hash` | `sha256:` + 64 karakter hex dari artefak asli |
   | `bin` atau `shortcuts` | Minimal salah satu harus ada |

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
└── .gitignore
```

Nanti setelah manifest ditambahkan, strukturnya menjadi:

```text
Scoop-bucket/
└── <nama-aplikasi>.json     satu file per aplikasi, di root repo
```
