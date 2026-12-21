<script lang="ts">
	import { Music } from '@lucide/svelte';

	let { id }: { id: string } = $props();
	let failed = $state(false);

	$effect(() => {
		void id;
		failed = false;
	});
</script>

<span class="art" aria-hidden="true">
	{#if failed}
		<Music size={20} />
	{:else}
		<img
			src="https://i.ytimg.com/vi/{id}/mqdefault.jpg"
			alt=""
			width="48"
			height="48"
			loading="lazy"
			onerror={() => (failed = true)}
		/>
	{/if}
</span>
