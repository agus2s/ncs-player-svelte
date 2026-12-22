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
	class={cn(
		'flex flex-col gap-6 rounded-2xl border bg-card py-6 text-card-foreground shadow-sm',
		className
	)}
	{...rest}
>
	{@render children?.()}
</div>
