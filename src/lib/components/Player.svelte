<script lang="ts">
	import { onMount } from 'svelte';
	import {
		ExternalLink,
		Maximize2,
		Minimize2,
		Music2,
		Pause,
		Play,
		SkipBack,
		SkipForward,
		Shuffle
	} from '@lucide/svelte';
	import { player, mountPlayer, seek, toggle, toggleShuffle, step } from '#lib/player.svelte.ts';
	import { songs } from '#lib/songs.ts';
	import { cn } from '#lib/utils.ts';
	import ModeToggle from './mode-toggle.svelte';
	import Button from './ui/button.svelte';
	import Card from './ui/card.svelte';

	let { expanded = $bindable(false) }: { expanded?: boolean } = $props();

	let ytEl: HTMLDivElement;

	const current = $derived(player.current >= 0 ? (songs[player.current] ?? null) : null);

	function fmt(seconds: number): string {
		const total = Math.max(0, Math.floor(seconds));
		const m = Math.floor(total / 60);
		const s = total % 60;
		return `${m}:${s.toString().padStart(2, '0')}`;
	}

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

<section class={cn('flex flex-col gap-4', expanded && 'min-h-0 flex-1')}>
	{#if !expanded}
		<div class="flex shrink-0 items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
			<div
				class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-2 ring-ring/70"
			>
				<Music2 class="size-5" aria-hidden="true" />
			</div>
			<div class="min-w-0 flex-1">
				<h1 class="text-xl font-semibold tracking-tight sm:text-2xl">40 lagu NCS</h1>
				<p class="text-sm text-muted-foreground">Lagu NCS & unggahan artis</p>
			</div>
			<ModeToggle />
		</div>
	{/if}

	<Card class={cn('gap-0 overflow-hidden py-0', expanded && 'min-h-0 flex-1')}>
		<div class={cn('relative w-full bg-black', expanded ? 'min-h-0 flex-1' : 'aspect-video')}>
			<div id="yt" bind:this={ytEl} class="absolute inset-0 size-full"></div>
		</div>

		<div
			class={cn(
				'flex shrink-0 flex-col',
				expanded ? 'gap-2 px-3 py-2.5 sm:px-4 sm:py-3' : 'gap-4 p-4 sm:p-5'
			)}
		>
			<div
				class={cn(
					expanded ? 'order-1 flex items-center gap-2.5' : 'order-2 flex flex-col gap-1.5'
				)}
			>
				{#if expanded}
					<span class="font-mono text-[11px] tabular-nums text-muted-foreground">
						{fmt(player.time)}
					</span>
				{/if}
				<input
					type="range"
					min="0"
					max={player.duration > 0 ? player.duration : 1}
					step="0.5"
					value={player.time}
					disabled={!current || player.duration <= 0}
					aria-label="Posisi lagu"
					aria-valuetext="{fmt(player.time)} dari {fmt(player.duration)}"
					class="w-full min-w-0 flex-1 cursor-pointer accent-primary disabled:cursor-default"
					oninput={(event) => seek(Number(event.currentTarget.value))}
				/>
				{#if expanded}
					<span class="font-mono text-[11px] tabular-nums text-muted-foreground">
						{fmt(player.duration)}
					</span>
				{:else}
					<div
						class="flex justify-between font-mono text-[11px] tabular-nums text-muted-foreground"
					>
						<span>{fmt(player.time)}</span>
						<span>{fmt(player.duration)}</span>
					</div>
				{/if}
			</div>

			{#if player.message}
				<p
					id="now"
					class={cn(
						'min-w-0 truncate text-muted-foreground',
						expanded ? 'order-2 text-xs' : 'order-3 text-sm'
					)}
					aria-live="polite"
				>
					{player.message}
				</p>
			{/if}

			<div
				class={cn(
					expanded
						? 'order-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4'
						: 'contents'
				)}
			>
				<div
					class={cn(
						'flex min-w-0 justify-between gap-3',
						expanded ? 'flex-1 items-center' : 'order-1 items-start'
					)}
				>
					<div class="flex min-w-0 flex-1 items-start gap-2.5">
						<span class="relative mt-1.5 flex size-2 shrink-0" aria-hidden="true">
							{#if player.playing}
								<span
									class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60"
								></span>
							{/if}
							<span
								class={cn(
									'relative inline-flex size-2 rounded-full',
									player.status === 'error'
										? 'bg-destructive'
										: player.playing
											? 'bg-emerald-500'
											: player.status === 'loading'
												? 'animate-pulse bg-muted-foreground'
												: 'bg-muted-foreground'
								)}
							></span>
						</span>
						<div class="min-w-0 flex-1">
							<h2
								class={cn(
									'truncate font-semibold tracking-tight',
									expanded ? 'text-sm sm:text-base' : 'text-base'
								)}
							>
								{current ? current.title : 'Belum ada lagu dipilih'}
							</h2>
							<p
								class={cn(
									'flex min-w-0 items-center gap-1.5 text-muted-foreground',
									expanded ? 'text-xs sm:text-sm' : 'text-sm'
								)}
							>
								<span class="truncate">
									{current ? current.artist : 'Pilih lagu dari daftar di samping'}
								</span>
								{#if current?.source === 'artist'}
									<span
										class="shrink-0 rounded border px-1 py-px text-[10px] leading-none font-medium"
										title="Rilis NCS yang diunggah di channel artis (upload resmi NCS sudah tidak tersedia)"
									>
										Artis
									</span>
								{/if}
							</p>
						</div>
					</div>

					{#if !expanded}
						<div class="flex shrink-0 items-center gap-2">
							<span class="font-mono text-xs tabular-nums text-muted-foreground">
								{current ? player.current + 1 : '–'} / {songs.length}
							</span>
							{#if current}
								<a
									href="https://youtu.be/{current.id}"
									target="_blank"
									rel="noopener noreferrer"
									aria-label="Buka di YouTube"
									title="Buka di YouTube"
									class="inline-flex size-8 items-center justify-center rounded-md border border-input bg-card text-muted-foreground shadow-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
								>
									<ExternalLink class="size-4" aria-hidden="true" />
								</a>
							{/if}
						</div>
					{/if}
				</div>

				<div class={cn('flex shrink-0 items-center gap-2', !expanded && 'order-4')}>
					{#if expanded}
						<span class="font-mono text-xs tabular-nums text-muted-foreground">
							{current ? player.current + 1 : '–'} / {songs.length}
						</span>
						{#if current}
							<a
								href="https://youtu.be/{current.id}"
								target="_blank"
								rel="noopener noreferrer"
								aria-label="Buka di YouTube"
								title="Buka di YouTube"
								class="inline-flex size-9 items-center justify-center rounded-md border border-input bg-card text-muted-foreground shadow-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
							>
								<ExternalLink class="size-4" aria-hidden="true" />
							</a>
						{/if}
						<div class="mx-0.5 h-5 w-px bg-border" aria-hidden="true"></div>
					{/if}
					<Button
						variant="outline"
						size="icon"
						class={expanded ? 'size-9' : 'size-10'}
						aria-label="Lagu sebelumnya"
						title="Sebelumnya"
						onclick={() => step(-1)}
					>
						<SkipBack class="size-4" aria-hidden="true" />
					</Button>
					<Button
						id="toggle"
						size="icon"
						class={expanded ? 'size-9' : 'size-10'}
						aria-label={player.playing ? 'Jeda' : 'Putar'}
						title={player.playing ? 'Jeda' : 'Putar'}
						onclick={toggle}
					>
						{#if player.playing}
							<Pause class="size-4" aria-hidden="true" />
						{:else}
							<Play class="size-4 translate-x-px" aria-hidden="true" />
						{/if}
					</Button>
					<Button
						variant="outline"
						size="icon"
						class={expanded ? 'size-9' : 'size-10'}
						aria-label="Lagu berikutnya"
						title="Berikutnya"
						onclick={() => step(1)}
					>
						<SkipForward class="size-4" aria-hidden="true" />
					</Button>
					<div class="mx-0.5 h-5 w-px bg-border sm:mx-1 sm:h-6" aria-hidden="true"></div>
					<Button
						variant={player.shuffle ? 'default' : 'outline'}
						size="icon"
						class={expanded ? 'size-9' : 'size-10'}
						aria-label="Acak"
						aria-pressed={player.shuffle}
						title="Acak"
						onclick={toggleShuffle}
					>
						<Shuffle class="size-4" aria-hidden="true" />
					</Button>
					<Button
						variant={expanded ? 'default' : 'outline'}
						size="icon"
						class={cn('ml-auto', expanded ? 'size-9 sm:ml-0' : 'size-10')}
						aria-label={expanded
							? 'Tampilkan daftar lagu'
							: 'Perbesar video dan sembunyikan daftar lagu'}
						aria-pressed={expanded}
						title={expanded ? 'Tampilkan daftar lagu' : 'Perbesar video'}
						onclick={() => (expanded = !expanded)}
					>
						{#if expanded}
							<Minimize2 class="size-4" aria-hidden="true" />
						{:else}
							<Maximize2 class="size-4" aria-hidden="true" />
						{/if}
					</Button>
				</div>
			</div>
		</div>
	</Card>
</section>
