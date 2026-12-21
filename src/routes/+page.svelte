<script lang="ts">
	import '../app.css';
	import Player from '#lib/components/Player.svelte';
	import SongList from '#lib/components/SongList.svelte';
</script>

<svelte:head>
	<title>Pemutar 40 Lagu NCS</title>
	<meta name="description" content="Pemutar 40 lagu NCS dengan YouTube." />
</svelte:head>

<main>
	<Player />
	<SongList />
</main>
