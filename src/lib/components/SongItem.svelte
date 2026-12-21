<script lang="ts">
	import Artwork from './Artwork.svelte';
	import type { Song } from '#lib/songs.ts';

	let {
		song,
		index,
		active,
		onselect
	}: {
		song: Song;
		index: number;
		active: boolean;
		onselect: (index: number) => void;
	} = $props();
</script>

<li>
	<button type="button" class={{ on: active }} onclick={() => onselect(index)}>
		<Artwork id={song.id} />
		<span class="meta">
			<span class="judul">{song.title}</span>
			<small>{song.artist}</small>
		</span>
	</button>
</li>
