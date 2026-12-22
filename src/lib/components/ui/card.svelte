<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.ts';

	let {
		class: className = '',
		children,
		...rest
	}: HTMLAttributes<HTMLDivElement> & { class?: string; children?: Snippet } = $props();
</script>

<div
	class={cn('glass-card flex flex-col gap-6 rounded-2xl py-6 text-card-foreground', className)}
	{...rest}
>
	{@render children?.()}
</div>
