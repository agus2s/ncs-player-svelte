<script lang="ts">
	import { onMount } from 'svelte';
	import { Music2, Pause, Play, SkipBack, SkipForward, Shuffle } from '@lucide/svelte';
	import { player, mountPlayer, toggle, toggleShuffle, step } from '#lib/player.svelte.ts';
	import { cn } from '#lib/utils.ts';
	import ModeToggle from './mode-toggle.svelte';
	import Button from './ui/button.svelte';
	import Card from './ui/card.svelte';
	import CardContent from './ui/card-content.svelte';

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

<section class="flex flex-col gap-4 lg:sticky lg:top-8">
	<div class="glass-soft flex items-center gap-3 rounded-2xl p-3 sm:p-4">
		<div
			class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25"
		>
			<Music2 class="size-5" aria-hidden="true" />
		</div>
		<div class="min-w-0 flex-1">
			<h1 class="text-xl font-semibold tracking-tight sm:text-2xl">40 lagu NCS</h1>
			<p class="text-sm text-muted-foreground">Pemutar lagu bebas royalti lewat YouTube</p>
		</div>
		<ModeToggle />
	</div>

	<Card class="gap-0 overflow-hidden py-0">
		<div class="relative aspect-video w-full bg-black">
			<div id="yt" bind:this={ytEl} class="absolute inset-0 size-full"></div>
		</div>

		<div class="flex flex-col gap-4 p-4 sm:p-5">
			<div class="flex items-center gap-2.5">
				<span class="relative flex size-2 shrink-0" aria-hidden="true">
					{#if player.playing}
						<span class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60"></span>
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
				<p id="now" class="min-w-0 truncate text-sm text-muted-foreground" aria-live="polite">
					{player.message}
				</p>
			</div>

			<div class="flex items-center gap-2">
				<Button
					variant="outline"
					size="icon"
					class="size-10"
					aria-label="Lagu sebelumnya"
					title="Sebelumnya"
					onclick={() => step(-1)}
				>
					<SkipBack class="size-4" aria-hidden="true" />
				</Button>
				<Button
					id="toggle"
					size="icon"
					class="size-10"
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
					class="size-10"
					aria-label="Lagu berikutnya"
					title="Berikutnya"
					onclick={() => step(1)}
				>
					<SkipForward class="size-4" aria-hidden="true" />
				</Button>
				<div class="mx-1 h-6 w-px bg-border" aria-hidden="true"></div>
				<Button
					variant={player.shuffle ? 'default' : 'outline'}
					size="icon"
					class="size-10"
					aria-label="Acak"
					aria-pressed={player.shuffle}
					title="Acak"
					onclick={toggleShuffle}
				>
					<Shuffle class="size-4" aria-hidden="true" />
				</Button>
			</div>
		</div>
	</Card>
</section>
