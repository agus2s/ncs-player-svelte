<script lang="ts">
	import Backdrop from '#lib/components/Backdrop.svelte';
	import Player from '#lib/components/Player.svelte';
	import SongList from '#lib/components/SongList.svelte';
</script>

<svelte:head>
	<title>Pemutar 40 Lagu NCS</title>
	<meta name="description" content="Pemutar 40 lagu NCS dengan YouTube." />
</svelte:head>

<Backdrop />

<main class="relative mx-auto w-full max-w-5xl px-4 py-6 lg:py-10">
	<div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
		<Player />
		<SongList />
	</div>
</main>
