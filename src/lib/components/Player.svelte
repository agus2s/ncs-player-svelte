<script lang="ts">
	import { onMount } from 'svelte';
	import { Music2, Play, Pause, SkipBack, SkipForward, Shuffle } from '@lucide/svelte';
	import { player, mountPlayer, toggle, toggleShuffle, step } from '#lib/player.svelte.ts';

	let ytEl: HTMLDivElement;

	onMount(() => {
		let destroyed = false;
		let cleanup: (() => void) | undefined;

		mountPlayer(ytEl)
			.then((fn) => {
				if (destroyed) fn();
				else cleanup = fn;
			})
			.catch(() => {
				player.status = 'error';
				player.message = 'Gagal memuat pemutar YouTube. Periksa koneksi internet.';
			});

		return () => {
			destroyed = true;
			cleanup?.();
		};
	});
</script>

<section class="player">
	<h1><Music2 size={26} aria-hidden="true" />40 lagu NCS</h1>
	<div id="yt" bind:this={ytEl}></div>
	<p id="now" aria-live="polite">{player.message}</p>
	<div class="controls">
		<button type="button" aria-label="Lagu sebelumnya" title="Sebelumnya" onclick={() => step(-1)}>
			<SkipBack size={20} aria-hidden="true" />
		</button>
		<button
			id="toggle"
			type="button"
			class="primary"
			aria-label={player.playing ? 'Jeda' : 'Putar'}
			title={player.playing ? 'Jeda' : 'Putar'}
			onclick={toggle}
		>
			{#if player.playing}
				<Pause size={20} aria-hidden="true" />
			{:else}
				<Play size={20} aria-hidden="true" />
			{/if}
		</button>
		<button type="button" aria-label="Lagu berikutnya" title="Berikutnya" onclick={() => step(1)}>
			<SkipForward size={20} aria-hidden="true" />
		</button>
		<button
			type="button"
			class={{ on: player.shuffle }}
			aria-label="Acak"
			aria-pressed={player.shuffle}
			title="Acak"
			onclick={toggleShuffle}
		>
			<Shuffle size={20} aria-hidden="true" />
		</button>
	</div>
</section>
