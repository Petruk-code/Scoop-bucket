# Prompt Proyek: Scoop Bucket + App Manager

> File ini adalah prompt + spesifikasi untuk dua hal:
> 1. **Repo A** — folder ini (`Scoop-bucket`), murni bucket Scoop.
> 2. **Repo B** — aplikasi UI (nama sementara `Scoop Manager`), dibuat terpisah.
>
> Keduanya proyek **baru**, bukan lanjutan repo Sparkle.
> Salin bagian "Prompt siap pakai" ke agen coding saat mulai.

---

## Keputusan final

| Item | Keputusan |
|---|---|
| Struktur | Folder ini = bucket murni; manifest JSON di root. Aplikasi di repo terpisah. |
| Lisensi | MIT (dua-duanya). |
| Stack aplikasi | Electron + Vite + React + TypeScript. |
| Bahasa UI | Bahasa Indonesia saja (semua teks UI, error, dan docs). |
| Package manager | Scoop satu-satunya. Tidak ada winget / Chocolatey. |
| Admin | Tidak boleh butuh admin/RUAS. Scoop per-user di `~\scoop`. |

---

## Prompt siap pakai — Repo A: bucket (folder ini)

```text
Kamu adalah agen pengembang. Folder ini adalah repo SCOOP BUCKET MURNI.

Ketentuan:
- Root repo berisi file manifest JSON Scoop, misalnya firefox.json, office.json.
  JANGAN taruh manifest di subfolder, karena `scoop bucket add` mencari JSON di root.
- Setiap manifest wajib punya: version, url, hash SHA256 asli, dan bin/shortcuts.
  Dilarang memakai placeholder hash pada manifest yang sudah jadi.
- Fokuskan manifest pada aplikasi yang TIDAK tersedia di bucket main/extras
  (contoh: Office, EA App, beberapa VPN, aplikasi khusus).
- Sebelum menambah manifest, cek dulu apakah app itu sudah ada di bucket resmi.
  Kalau sudah ada, jangan duplikat — cukup pakai dari bucket tersebut.
- Untuk app dengan EULA / pembatasan redistribusi, jangan buat manifest
  tanpa ada sumber unduhan resmi yang diperbolehkan.
- Buat README.md (Bahasa Indonesia) berisi:
    * cara menambah bucket ini: `scoop bucket add <nama> <url-repo>`
    * cara update: `scoop update`
    * daftar aplikasi yang tersedia
    * catatan bahwa bucket ini bersifat per-user dan tidak butuh admin
- Buat LICENSE dengan lisensi MIT.
- Tambahkan validator sederhana (script) untuk mengecek semua file *.json
  punya field wajib dan hash berformat sha256:<64 hex>.
- Jangan simpan secret. Semua *.env masuk .gitignore.
- Jangan taruh kode aplikasi Electron di repo ini.
```

---

## Prompt siap pakai — Repo B: aplikasi UI

```text
Kamu adalah agen pengembang. Bangun aplikasi BARU bernama "Scoop Manager"
di repo terpisah (usulkan folder: C:\Users\samsung\Projek\Tools Windows\Scoop-app).

Ketentuan:
- Tujuan: aplikasi desktop Windows untuk mengelola aplikasi menggunakan
  SCOOP sebagai satu-satunya package manager. TIDAK boleh memakai winget
  atau Chocolatey.
- Jangan menyalin kode dari repo Sparkle (GPL-3.0). Ambil ide/UX-nya saja.
  Lisensi proyek ini MIT, ditulis di file LICENSE.
- UI WAJIB Bahasa Indonesia. Semua label, error, dan dokumentasi memakai ID.
  Tidak perlu switch bahasa / i18n.
- Aplikasi TIDAK boleh meminta admin/RUAS. Scoop bersifat per-user (~\scoop).
  Jika suatu manifest butuh elevasi, tampilkan peringatan, jangan auto-elevate.
- Pakai adapter package manager sejak awal:
    type ManagerId = "scoop"

    interface CommandResult {
      ok: boolean
      stdout?: string
      stderr?: string
      error?: string
    }

    interface PackageManager {
      id: ManagerId
      isAvailable(): Promise<boolean>
      install(appId: string): Promise<CommandResult>
      uninstall(appId: string): Promise<CommandResult>
      list(): Promise<string[]>
      updateAll(): Promise<CommandResult>
    }
  deteksi app terpasang WAJIB memakai `scoop export` (output JSON),
  bukan memparse tabel `scoop list`. `scoop list` hanya untuk tampilan.
- Semua perintah Scoop dipanggil lewat spawn() dengan array argumen,
  shell: false, windowsHide: true. Dilarang menggabungkan string mentah
  ke shell. Perlu fallback `scoop` -> `scoop.cmd` di ~\scoop\shims.
- Validasi ID: ^[a-zA-Z0-9._/-]+$, tolak "..", tolak awalan "/".
  Contoh ID valid: "extras/firefox", "scoop-manager/office".
- Katalog aplikasi di catalog/apps.json dengan field:
    name, scoopId, bucket, category, info, website, icon
  Arahkan bucket ke repo bucket kita untuk app yang tidak ada di main/extras.
- Halaman/fitur yang harus ada:
    1. Dashboard (status Scoop, versi, jumlah app terpasang)
    2. Katalog App (cari + filter kategori, install/uninstall)
    3. Terpasang (status dari `scoop export`)
    4. Update (tombol `scoop update` dan `scoop update *`)
    5. Pengaturan (bucket terdaftar, lokasi ~\scoop, tema)
    6. Panduan Shims & PATH (edukasi bahwa app dipanggil dari ~\scoop\shims)
- Bootstrap Scoop HANYA lewat tombol eksplisit user. Tampilkan perintah asli
  `irm get.scoop.sh | iex` dan sarankan salin manual ke PowerShell.
  Jika execution policy memblokir, tampilkan informasi
  `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`
  sebagai teks, JANGAN dijalankan otomatis.
- Jangan otomatis menambah bucket pihak ketiga tanpa konfirmasi user.
- Tambahkan tests: mock spawn untuk adapter dan validasi ID.
- Tambahkan README.md (Bahasa Indonesia): cara install, cara menambah bucket,
  batasan per-user vs multi-user, cara kerja shims, dan cara update.
- Jangan simpan secret. Semua *.env masuk .gitignore.
- Jangan buat package Chocolatey dulu (hindari antrean moderasi).
- Kerjakan bertahap:
    Phase 0: setup repo + LICENSE + struktur folder
    Phase 1: adapter Scoop + katalog app
    Phase 2: UI Bahasa Indonesia
    Phase 3: update + panduan shims/PATH
    Phase 4: rilis (portable ZIP, tanpa installer admin)
  Berhenti dan laporkan setelah setiap phase.
```

---

## Konteks

Proyek ini lahir dari pengalaman membangun custom Sparkle (`Petruk-code/Sparkle`,
versi 2.26.1) yang memakai winget + Chocolatey. Sparkle itu **GPL-3.0**, jadi
kalau kode/source-nya disalin, proyek baru ini otomatis ikut GPL dan wajib
menyediakan Corresponding Source. Karena ini proyek dari nol dengan lisensi MIT,
kita **tidak menyalin kode Sparkle** — hanya meniru konsep UX-nya.

Hal yang sudah kita pelajari dan tidak boleh terulang:

- API key pernah ikut terpaket di `.nupkg`. Sekarang: `.env` wajib di-ignore
  dan tidak pernah masuk artifact.
- Package ID jangan meniru nama orang lain. Kalau nanti mau ke Chocolatey,
  pakai ID sendiri, nuspec bersih, `packageSourceUrl` ke repo sendiri, dan icon
  lewat CDN pinned tag (bukan raw GitHub).
- Tiap perubahan rilis pakai versi baru. Jangan menimpa versi yang sudah rilis.
- Kalau tetap membawa kode GPL, sertakan arsip source di release publik.

---

## Spesifikasi teknis

### Repo bucket (folder ini)

```text
Scoop-bucket/
├── LICENSE            MIT
├── README.md          Bahasa Indonesia
├── firefox.json       contoh (jika belum ada di bucket resmi)
├── office.json
├── validate.mjs       cek field wajib + format hash
└── .gitignore         *.env, node_modules, dll.
```

Nama bucket untuk `scoop bucket add` belum ditetapkan; usulkan `scoop-manager`.

### Stack aplikasi

- Electron + Vite + React + TypeScript.
- Zustand untuk state (opsional).
- Node `child_process.spawn` untuk memanggil Scoop.
- Tidak memakai PowerShell remediation besar seperti `ensureWingetScript`.

### Perintah Scoop yang dipakai

```text
scoop --version                  → cek ketersediaan
scoop export                     → JSON app terpasang (utama)
scoop list                       → tampilan tabel untuk user
scoop info <app>                 → detail app
scoop install <app>              → install
scoop uninstall <app>            → uninstall
scoop update                     → update scoop + bucket
scoop update *                   → update semua app
scoop bucket list                → bucket terdaftar
scoop bucket add <nama> <url>    → tambah bucket (dengan konfirmasi)
```

Catatan Windows: `scoop` kadang tersedia sebagai `scoop.cmd` di
`~\scoop\shims`. Adapter harus fallback otomatis.

### Contoh manifest bucket

```json
{
  "version": "1.2.3",
  "url": "https://contoh.test/app-1.2.3.zip",
  "hash": "sha256:[[HASH_ASLI_64_HEX]]",
  "extractor": "zip",
  "bin": "app.exe",
  "shortcuts": [["app.exe", "Nama App"]],
  "persist": "config"
}
```

Hash wajib diisi dari artefak asli. Jangan pakai placeholder di manifest
yang sudah jadi.

### Validasi ID

```ts
const SAFE_ID = /^[a-zA-Z0-9._/-]+$/

function isSafeScoopId(id: string): boolean {
  return SAFE_ID.test(id) && !id.includes("..") && !id.startsWith("/")
}
```

---

## Definition of Done

### Repo bucket

- [ ] LICENSE = MIT, README Bahasa Indonesia.
- [ ] Manifest JSON ada di root repo (bukan subfolder).
- [ ] Semua manifest punya `version`, `url`, `hash sha256:...`, `bin`/`shortcuts`.
- [ ] Tidak ada duplikat app yang sudah ada di bucket `main`/`extras`.
- [ ] Validator lolos untuk semua manifest.
- [ ] Bisa ditambahkan dengan `scoop bucket add <nama> <url>`.

### Repo aplikasi

- [ ] Repo terpisah, LICENSE = MIT, tidak ada kode dari Sparkle.
- [ ] Scoop satu-satunya package manager; tidak ada `winget`/`choco`.
- [ ] Bisa dipakai tanpa admin; tidak ada auto-elevate.
- [ ] Deteksi terpasang memakai `scoop export`.
- [ ] `updateAll()` benar-benar memanggil `scoop update *`.
- [ ] Semua teks UI + README berbahasa Indonesia.
- [ ] Ada halaman Panduan Shims & PATH.
- [ ] Tests lulus; tidak ada secret ter-commit.
- [ ] Belum ada package Chocolatey sampai diputuskan terpisah.

---

## Catatan penting

- `~\scoop` = `C:\Users\<user>\scoop`. Jangan hardcode username.
- `scoop bucket add` mengharapkan manifest di **root** repo.
- Jangan menjanjikan dukungan multi-user; nyatakan batasannya di README.
- Kalau nanti mau paket ke Chocolatey, ulangi pelajaran dari Sparkle:
  ID sendiri, nuspec bersih, tanpa `.env`, source publik untuk review.
