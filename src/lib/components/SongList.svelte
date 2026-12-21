<script lang="ts">
	import { Search } from '@lucide/svelte';
	import { player, play } from '#lib/player.svelte.ts';
	import { songs } from '#lib/songs.ts';
	import SongItem from './SongItem.svelte';

	let query = $state('');
	const indexed = songs.map((song, index) => ({ song, index }));
	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return indexed;
		return indexed.filter(({ song }) =>
			`${song.title} ${song.artist}`.toLowerCase().includes(q)
		);
	});
</script>

<section>
	<div class="search">
		<Search size={18} aria-hidden="true" />
		<input
			bind:value={query}
			type="search"
			placeholder="Cari judul atau artis"
			aria-label="Cari lagu"
		/>
	</div>
	{#if filtered.length}
		<ol id="list">
			{#each filtered as item (item.index)}
				<SongItem
					song={item.song}
					index={item.index}
					active={player.current === item.index}
					onselect={play}
				/>
			{/each}
		</ol>
	{:else}
		<p class="empty">Tidak ada lagu yang cocok.</p>
	{/if}
</section>
