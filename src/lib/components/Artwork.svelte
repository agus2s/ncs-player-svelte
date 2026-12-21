<script lang="ts">
	import { Music } from '@lucide/svelte';

	let { id }: { id: string } = $props();
	let failed = $state(false);

	$effect(() => {
		void id;
		failed = false;
	});
</script>

<span
	class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-muted-foreground"
	aria-hidden="true"
>
	{#if failed}
		<Music class="size-5" />
	{:else}
		<img
			src="https://i.ytimg.com/vi/{id}/mqdefault.jpg"
			alt=""
			width="48"
			height="48"
			loading="lazy"
			class="size-full object-cover"
			onerror={() => (failed = true)}
		/>
	{/if}
</span>
