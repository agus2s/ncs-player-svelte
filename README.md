# Pemutar 40 Lagu NCS (Svelte)

Versi statis tanpa backend dari pemutar lagu NCS. Semua video ID sudah
di-resolve sebelumnya ke `src/lib/songs.json`, jadi aplikasi hanya butuh
SvelteKit + YouTube IFrame API dan bisa di-host di hosting statis mana pun.

## Fitur

- Svelte 5 + SvelteKit (TypeScript), adapter statis (`npm run build` -> `build/`)
- Ikon [Lucide](https://lucide.dev) lewat `@lucide/svelte`
- Thumbnail YouTube di daftar lagu dengan fallback ikon
- Pencarian judul/artis, tombol sebelumnya/putar-jeda/berikutnya/acak
- State pemutar terpusat di `src/lib/player.svelte.ts` (Svelte runes)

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
src/lib/songs.json              # 40 lagu (artist, title, id)
src/lib/songs.ts                # tipe + ekspor daftar lagu
src/lib/youtube.ts              # pemuat YouTube IFrame API
src/lib/player.svelte.ts        # state & aksi pemutar
src/lib/components/
  Player.svelte                 # video, info, kontrol
  SongList.svelte               # pencarian + daftar
  SongItem.svelte               # satu baris lagu
  Artwork.svelte                # thumbnail + fallback
```
