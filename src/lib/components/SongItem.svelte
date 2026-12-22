<script lang="ts">
	import Artwork from './Artwork.svelte';
	import type { Song } from '#lib/songs.ts';
	import { cn } from '#lib/utils.ts';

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
	<button
		type="button"
		aria-current={active ? 'true' : undefined}
		class={cn(
			'group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left outline-none transition-colors',
			'focus-visible:ring-[3px] focus-visible:ring-ring/50',
			active
				? 'bg-accent text-accent-foreground ring-1 ring-primary/25'
				: 'hover:bg-accent/60'
		)}
		onclick={() => onselect(index)}
	>
		<Artwork id={song.id} />
		<span class="flex min-w-0 flex-1 flex-col gap-0.5">
			<span class={cn('truncate text-sm font-medium', active && 'text-primary')}>{song.title}</span>
			<span class="truncate text-xs text-muted-foreground">{song.artist}</span>
		</span>
		<span
			class={cn(
				'w-6 shrink-0 text-right font-mono text-xs tabular-nums',
				active ? 'text-foreground' : 'text-muted-foreground'
			)}
		>
			{index + 1}
		</span>
	</button>
</li>
