# Pemutar 40 Lagu NCS (Svelte)

Versi statis tanpa backend dari pemutar lagu NCS. Semua video ID sudah
di-resolve sebelumnya ke `src/lib/songs.json`, jadi aplikasi hanya butuh
SvelteKit + YouTube IFrame API dan bisa di-host di hosting statis mana pun.

## Fitur

- Svelte 5 + SvelteKit (TypeScript), adapter statis (`npm run build` -> `build/`)
- Tampilan ala [shadcn/ui](https://ui.shadcn.com) (token `oklch`) dengan **Tailwind CSS v4**
- Mode terang/gelap dengan tombol toggle di header; tersimpan di `localStorage` dan mengikuti preferensi sistem saat pertama dibuka
- Komponen UI tiruan shadcn di `src/lib/components/ui/` (Button, Card, Input, Badge) + util `cn()`
- Tipografi **Geist** + **Geist Mono** (self-host subset latin via `@fontsource-variable`, ikut ter-precache PWA)
- Ikon [Lucide](https://lucide.dev) lewat `@lucide/svelte` (default shadcn/ui)
- Thumbnail YouTube di daftar lagu dengan fallback ikon
- Pencarian judul/artis, tombol sebelumnya/putar-jeda/berikutnya/acak
- State pemutar terpusat di `src/lib/player.svelte.ts` (Svelte runes)
- PWA: manifest, ikon, dan service worker (`@vite-pwa/sveltekit` + Workbox) — bisa di-install dan app shell tetap terbuka saat offline

## Menjalankan

```sh
npm install
npm run dev
```

Buka http://localhost:5173 (perlu internet untuk YouTube).

Build statis:

```sh
npm run build
npm run preview   # pratinjau hasil build di folder build/
```

Folder `build/` bisa langsung diunggah ke Netlify, Cloudflare Pages, GitHub
Pages, Vercel, atau server statis lain.

### Deploy ke GitHub Pages

Workflow `.github/workflows/static.yml` menjalankan `npm ci` + `npm run build`
(Node 22) lalu mengunggah folder `build/` ke GitHub Pages setiap push ke `main`.
Workflow ini memakai output `base_path` dari `actions/configure-pages`, lalu
mengirimnya sebagai env `BASE_PATH` saat build:

- Project page (`https://<user>.github.io/ncs-player-svelte/`): `BASE_PATH`
  otomatis `/ncs-player-svelte`, sehingga `paths.base` SvelteKit, manifest,
  ikon, dan scope service worker ikut menyesuaikan.
- Custom domain / user page: `BASE_PATH` kosong dan aplikasi berjalan di root.

Untuk build lokal dengan base path tertentu:

```sh
BASE_PATH=/ncs-player-svelte npm run build   # Git Bash: tambahkan MSYS_NO_PATHCONV=1
```

## PWA

- Build produksi menghasilkan `manifest.webmanifest`, `sw.js`, `workbox-*.js`,
  dan folder `icons/`. Service worker hanya aktif di build produksi
  (`npm run preview` atau hosting), bukan saat `npm run dev`.
- Strategi `generateSW` + `registerType: 'autoUpdate'`: aset app shell
  (`_app/*`, halaman `/`, ikon, manifest) di-precache; thumbnail YouTube
  (`i.ytimg.com`) di-cache terpisah (`yt-thumbnails`, 30 hari, maks 80 entri).
  Request YouTube lain (iframe API, video) sengaja **tidak** di-cache.
- Registrasi service worker ada di `src/hooks.client.ts` lewat
  `virtual:pwa-register`; link manifest disuntikkan di `src/routes/+layout.svelte`
  lewat `virtual:pwa-info`.
- Ikon PNG di `static/icons/` dibuat dari desain favicon dengan
  `python scripts/generate_icons.py` (butuh `pip install pillow`).
- Untuk hosting di subpath (mis. GitHub Pages project page), set env
  `BASE_PATH=/nama-repo` saat build; `vite.config.ts` meneruskannya ke
  `paths.base` SvelteKit dan `base`/`scope` PWA.

## Mengubah daftar lagu

1. Edit daftar `SONGS` di `scripts/resolve_songs.py`.
2. Jalankan (butuh `pip install yt-dlp`):

   ```sh
   python scripts/resolve_songs.py
   ```

   Skrip mencari video di YouTube, memakai ulang ID dari `cache.json`, lalu
   menulis ulang `src/lib/songs.json`. Hapus entri terkait di `cache.json`
   jika ingin mencari ulang ID lagu tersebut.

## Struktur

```
scripts/resolve_songs.py        # resolve video ID -> songs.json
scripts/generate_icons.py       # buat ikon PWA PNG di static/icons/
src/lib/songs.json              # 40 lagu (artist, title, id)
src/lib/songs.ts                # tipe + ekspor daftar lagu
src/lib/youtube.ts              # pemuat YouTube IFrame API
src/lib/player.svelte.ts        # state & aksi pemutar
src/app.css                     # Tailwind v4 + token tema ala shadcn
src/lib/utils.ts                # cn() = clsx + tailwind-merge
src/lib/theme.svelte.ts         # state & persistensi tema light/dark
src/hooks.client.ts             # registrasi service worker (virtual:pwa-register)
src/pwa.d.ts                    # tipe virtual module PWA
static/icons/                   # ikon PWA (192/512/maskable/apple-touch)
src/lib/components/
  Player.svelte                 # video, info, kontrol
  SongList.svelte               # pencarian + daftar
  SongItem.svelte               # satu baris lagu
  Artwork.svelte                # thumbnail + fallback
  mode-toggle.svelte            # tombol ganti mode terang/gelap
  ui/                           # komponen tiruan shadcn
    button.svelte               # variant & size ala shadcn
    card.svelte (+ header/title/description/content/footer)
    input.svelte
    badge.svelte
```
