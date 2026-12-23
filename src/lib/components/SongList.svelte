<script lang="ts">
	import { asset } from '$app/paths';
	import { Download, Search } from '@lucide/svelte';
	import { player, play } from '#lib/player.svelte.ts';
	import { artistUploadCount, songs } from '#lib/songs.ts';
	import Badge from './ui/badge.svelte';
	import Card from './ui/card.svelte';
	import CardContent from './ui/card-content.svelte';
	import CardDescription from './ui/card-description.svelte';
	import CardHeader from './ui/card-header.svelte';
	import CardTitle from './ui/card-title.svelte';
	import Input from './ui/input.svelte';
	import SongItem from './SongItem.svelte';

	let query = $state('');
	let searchInput = $state<HTMLInputElement | null>(null);

	function isTyping(target: EventTarget | null): boolean {
		if (!(target instanceof HTMLElement)) return false;
		return (
			target.tagName === 'INPUT' ||
			target.tagName === 'TEXTAREA' ||
			target.tagName === 'SELECT' ||
			target.isContentEditable
		);
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
		if (isTyping(event.target)) return;
		event.preventDefault();
		searchInput?.focus();
		searchInput?.select();
	}
	const indexed = songs.map((song, index) => ({ song, index }));
	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return indexed;
		return indexed.filter(({ song }) =>
			`${song.title} ${song.artist}`.toLowerCase().includes(q)
		);
	});
</script>

<svelte:window onkeydown={onKeydown} />

<Card class="gap-4 py-4 lg:h-0 lg:min-h-full">
	<CardHeader class="px-4">
		<div class="flex items-center justify-between gap-3">
			<div class="flex flex-col gap-1.5">
				<CardTitle class="text-base">Daftar lagu</CardTitle>
				<CardDescription>
					{filtered.length} dari {songs.length} lagu{artistUploadCount > 0
						? ` · ${artistUploadCount} unggahan artis`
						: ''}
				</CardDescription>
			</div>
			<div class="flex items-center gap-2">
				<a
					href={asset('playlist.m3u')}
					download="ncs-playlist.m3u"
					title="Unduh playlist M3U (tautan YouTube)"
					class="inline-flex h-7 items-center gap-1.5 rounded-md border border-input bg-card px-2.5 text-xs font-medium text-foreground shadow-xs outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					<Download class="size-3.5" aria-hidden="true" />
					<span>M3U</span>
				</a>
				<Badge variant="secondary">YouTube</Badge>
			</div>
		</div>
	</CardHeader>

	<CardContent class="flex min-h-0 flex-1 flex-col gap-3 px-4">
		<div class="relative">
			<Search
				class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				aria-hidden="true"
			/>
			<Input
				bind:value={query}
				type="search"
				placeholder="Cari judul atau artis"
				aria-label="Cari lagu"
				bind:ref={searchInput}
				class="pr-9 pl-9"
			/>
			{#if !query}
				<kbd
					class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground"
					aria-hidden="true"
				>
					/
				</kbd>
			{/if}
		</div>

		{#if filtered.length}
			<ol
				id="list"
				class="thin-scrollbar -mx-1 -my-1 flex max-h-[55vh] min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-1 py-1 lg:max-h-none"
			>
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
			<div
				class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center"
			>
				<Search class="size-6 text-muted-foreground" aria-hidden="true" />
				<p class="text-sm text-muted-foreground">Tidak ada lagu yang cocok.</p>
			</div>
		{/if}
	</CardContent>
</Card>
