<script lang="ts">
	import { applyThumbnailAccent, resetAccent } from '#lib/accent.ts';
	import Player from '#lib/components/Player.svelte';
	import SongList from '#lib/components/SongList.svelte';
	import { player } from '#lib/player.svelte.ts';
	import { songs } from '#lib/songs.ts';

	$effect(() => {
		const index = player.current;
		const song = index >= 0 ? songs[index] : undefined;
		if (song) applyThumbnailAccent(song.id);
		else resetAccent();
	});
</script>

<svelte:head>
	<title>Pemutar 40 Lagu NCS</title>
	<meta name="description" content="Pemutar 40 lagu NCS dengan YouTube." />
</svelte:head>

<main class="mx-auto w-full max-w-5xl px-4 py-6 lg:py-10">
	<div class="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
		<Player />
		<SongList />
	</div>
</main>
