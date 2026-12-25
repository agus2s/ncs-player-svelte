<script lang="ts">
	import { applyThumbnailAccent, resetAccent } from '#lib/accent.ts';
	import Player from '#lib/components/Player.svelte';
	import SongList from '#lib/components/SongList.svelte';
	import { player } from '#lib/player.svelte.ts';
	import { songs } from '#lib/songs.ts';
	import { cn } from '#lib/utils.ts';

	let expanded = $state(false);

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

<main
	class={cn(
		'mx-auto w-full',
		expanded ? 'flex h-dvh max-w-none flex-col p-3 sm:p-4' : 'max-w-5xl px-4 py-6 lg:py-10'
	)}
>
	<div
		class={cn(
			'grid grid-cols-1 items-stretch gap-6 lg:gap-8',
			expanded ? 'min-h-0 flex-1' : 'lg:grid-cols-2'
		)}
	>
		<Player bind:expanded />
		{#if !expanded}
			<SongList />
		{/if}
	</div>
</main>
