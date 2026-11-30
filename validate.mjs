import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const hashPattern = /^sha256:[0-9a-fA-F]{64}$/
const skipFiles = new Set(["package.json"])

const files = fs
  .readdirSync(root)
  .filter((name) => name.endsWith(".json") && !name.startsWith("_"))
  .filter((name) => !skipFiles.has(name))
  .sort()

const errors = []

function periksaSumber(file, label, sumber) {
  if (
    typeof sumber?.url !== "string" ||
    !/^https?:\/\//i.test(sumber.url.trim())
  ) {
    errors.push(`${file} (${label}): "url" wajib berupa URL http/https`)
  }

  if (typeof sumber?.hash !== "string" || !hashPattern.test(sumber.hash)) {
    errors.push(
      `${file} (${label}): "hash" harus "sha256:<64 karakter hex>"`,
    )
  }
}

for (const file of files) {
  let manifest

  try {
    manifest = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"))
  } catch (error) {
    errors.push(`${file}: JSON tidak valid (${error.message})`)
    continue
  }

  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    errors.push(`${file}: isi file harus berupa objek JSON`)
    continue
  }

  if (typeof manifest.version !== "string" || !manifest.version.trim()) {
    errors.push(`${file}: field "version" wajib diisi`)
  }

  const punyaSumberTopLevel =
    manifest.url !== undefined || manifest.hash !== undefined
  const arsitektur =
    manifest.architecture && typeof manifest.architecture === "object"
      ? manifest.architecture
      : {}

  const daftarArsitektur = Object.entries(arsitektur).filter(
    ([, nilai]) => nilai && typeof nilai === "object",
  )

  if (!punyaSumberTopLevel && daftarArsitektur.length === 0) {
    errors.push(`${file}: tidak ada sumber unduhan (url/hash) ditemukan`)
  }

  if (punyaSumberTopLevel) {
    periksaSumber(file, "url/hash", manifest)
  }

  for (const [nama, nilai] of daftarArsitektur) {
    periksaSumber(file, `architecture.${nama}`, nilai)
  }

  const hasBin = manifest.bin !== undefined && manifest.bin !== null
  const hasShortcuts =
    Array.isArray(manifest.shortcuts) && manifest.shortcuts.length > 0
  if (!hasBin && !hasShortcuts) {
    errors.push(`${file}: harus punya "bin" atau "shortcuts"`)
  }
}

if (errors.length > 0) {
  console.error(`Validasi gagal (${errors.length} masalah):`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}

if (files.length === 0) {
  console.log("Belum ada manifest. Salin _template.json.example menjadi <nama>.json.")
} else {
  console.log(`Validasi lolos: ${files.length} manifest.`)
}
