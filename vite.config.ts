import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { withPwa } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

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
				adapter: adapter()
			},
			{
				strategies: 'generateSW',
				registerType: 'autoUpdate',
				injectRegister: false,
				scope: '/',
				base: '/',
				manifest: {
					id: '/',
					name: 'Pemutar 40 Lagu NCS',
					short_name: 'NCS Player',
					description: 'Pemutar 40 lagu NCS dengan YouTube.',
					lang: 'id',
					start_url: '/',
					scope: '/',
					display: 'standalone',
					theme_color: '#0a0a0a',
					background_color: '#0a0a0a',
					categories: ['music', 'entertainment'],
					icons: [
						{
							src: '/icons/icon-192.png',
							sizes: '192x192',
							type: 'image/png',
							purpose: 'any'
						},
						{
							src: '/icons/icon-512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'any'
						},
						{
							src: '/icons/icon-maskable-512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable'
						}
					]
				},
				generateSW: {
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
