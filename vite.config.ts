import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { withPwa } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

// Diisi oleh GitHub Actions (configure-pages) untuk project page, mis. '/ncs-player-svelte'.
// Kosong untuk root domain / custom domain.
function normalizeBase(raw: string | undefined): '' | `/${string}` {
	let base = (raw ?? '').trim();
	if (!base || base === '/') return '';
	if (!base.startsWith('/')) base = `/${base}`;
	return base.replace(/\/+$/, '') as `/${string}`;
}

const base = normalizeBase(process.env.BASE_PATH);
const pwaBase = `${base}/`;

export default defineConfig({
	plugins: [
		tailwindcss(),
		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter(),
				paths: { base }
			},
			{
				strategies: 'generateSW',
				registerType: 'autoUpdate',
				injectRegister: false,
				base: pwaBase,
				scope: pwaBase,
				manifest: {
					id: pwaBase,
					name: 'Pemutar 40 Lagu NCS',
					short_name: 'NCS Player',
					description: 'Pemutar 40 lagu NCS dengan YouTube.',
					lang: 'id',
					start_url: pwaBase,
					scope: pwaBase,
					display: 'standalone',
					theme_color: '#0a0a0a',
					background_color: '#0a0a0a',
					categories: ['music', 'entertainment'],
					icons: [
						{
							src: `${pwaBase}icons/icon-192.png`,
							sizes: '192x192',
							type: 'image/png',
							purpose: 'any'
						},
						{
							src: `${pwaBase}icons/icon-512.png`,
							sizes: '512x512',
							type: 'image/png',
							purpose: 'any'
						},
						{
							src: `${pwaBase}icons/icon-maskable-512.png`,
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable'
						}
					]
				},
				generateSW: {
					// Sertakan font (woff2) agar ikut ter-precache untuk mode offline.
					globPatterns: [
						'client/**/*.{js,css,ico,png,svg,webp,woff,woff2,webmanifest}',
						'prerendered/**/*.{html,json}'
					],
					runtimeCaching: [
						{
							// Thumbnail YouTube boleh di-cache; API/iframe/video YouTube tidak.
							urlPattern: /^https:\/\/i\.ytimg\.com\/vi\//,
							handler: 'CacheFirst',
							options: {
								cacheName: 'yt-thumbnails',
								expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 },
								cacheableResponse: { statuses: [0, 200] }
							}
						}
					]
				},
				devOptions: { enabled: false },
				kit: { includeVersionFile: true }
			}
		)
	]
});
