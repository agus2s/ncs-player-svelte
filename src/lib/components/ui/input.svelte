<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.ts';

	let {
		class: className = '',
		value = $bindable(''),
		ref = $bindable(null),
		...rest
	}: Omit<HTMLInputAttributes, 'value'> & {
		class?: string;
		value?: string;
		ref?: HTMLInputElement | null;
	} = $props();
</script>

<input
	bind:this={ref}
	bind:value
	class={cn(
		'flex h-9 w-full min-w-0 rounded-lg border border-input bg-(--glass-control) px-3 py-1 text-base shadow-xs outline-none backdrop-blur-md transition-[color,box-shadow] selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
		'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
		'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
		className
	)}
	{...rest}
/>
