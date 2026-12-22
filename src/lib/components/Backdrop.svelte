<script lang="ts">
	import { fade } from 'svelte/transition';
	import { player } from '#lib/player.svelte.ts';
	import { songs } from '#lib/songs.ts';

	const current = $derived(player.current >= 0 ? (songs[player.current] ?? null) : null);
	const themeRoot = typeof document === 'undefined' ? null : document.documentElement;

	function updateTheme(event: Event) {
		const img = event.currentTarget as HTMLImageElement;
		try {
			const canvas = document.createElement('canvas');
			canvas.width = canvas.height = 32;
			const context = canvas.getContext('2d', { willReadFrequently: true });
			if (!context) return;
			context.drawImage(img, 0, 0, 32, 32);
			const pixels = context.getImageData(0, 0, 32, 32).data;
			let x = 0;
			let y = 0;
			let count = 0;
			for (let i = 0; i < pixels.length; i += 4) {
				const r = pixels[i] / 255;
				const g = pixels[i + 1] / 255;
				const b = pixels[i + 2] / 255;
				const max = Math.max(r, g, b);
				const min = Math.min(r, g, b);
				const delta = max - min;
				if (delta < 0.12 || max < 0.18 || max > 0.96) continue;
				let hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
				hue *= 60;
				if (hue < 0) hue += 360;
				const weight = delta * (1 - Math.abs(max + min - 1));
				x += Math.cos((hue * Math.PI) / 180) * weight;
				y += Math.sin((hue * Math.PI) / 180) * weight;
				count += weight;
			}
			if (count > 0) {
				const hue = (Math.atan2(y, x) * 180) / Math.PI;
				themeRoot?.style.setProperty('--theme-hue', `${(hue + 360) % 360}`);
			}
		} catch {
			// Thumbnail tanpa izin canvas tetap tampil; tema mempertahankan warna default.
		}
	}

	function useFallback(event: Event, id: string) {
		const img = event.currentTarget as HTMLImageElement;
		if (img.dataset.fallback) return;
		img.dataset.fallback = '1';
		img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
	}
</script>

<!-- Latar dari thumbnail lagu aktif yang diburamkan. -->
<div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-neutral-950" aria-hidden="true">
	{#if current}
		{#key current.id}
			<img
				crossorigin="anonymous"
				src="https://i.ytimg.com/vi/{current.id}/maxresdefault.jpg"
				alt=""
				decoding="async"
				class="absolute inset-0 size-full scale-125 object-cover opacity-85 blur-3xl saturate-125"
				transition:fade={{ duration: 800 }}
				onload={updateTheme}
				onerror={(event) => useFallback(event, current.id)}
			/>
		{/key}
	{:else}
		<div
			class="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_0%,oklch(0.32_0_0)_0%,oklch(0.16_0_0)_55%,oklch(0.09_0_0)_100%)]"
		></div>
	{/if}

	<!-- Gelapkan sedikit agar panel kaca dan teks tetap terbaca. -->
	<div class="absolute inset-0 bg-black/35 dark:bg-black/50"></div>
	<div
		class="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_0%,transparent_40%,oklch(0_0_0/0.45)_100%)]"
	></div>
</div>
