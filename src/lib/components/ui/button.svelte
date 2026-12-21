<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.ts';

	type Variant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
	type Size = 'default' | 'sm' | 'lg' | 'icon';

	let {
		class: className = '',
		variant = 'default',
		size = 'default',
		type = 'button',
		children,
		...rest
	}: HTMLButtonAttributes & {
		class?: string;
		variant?: Variant;
		size?: Size;
		children?: Snippet;
	} = $props();

	const base =
		"inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium outline-none transition-all select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

	const variants: Record<Variant, string> = {
		default: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
		destructive:
			'bg-destructive text-white shadow-xs hover:bg-destructive/90 dark:bg-destructive/60',
		outline:
			'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
		secondary: 'bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80',
		ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
		link: 'text-primary underline-offset-4 hover:underline'
	};

	const sizes: Record<Size, string> = {
		default: 'h-9 px-4 py-2 has-[>svg]:px-3',
		sm: 'h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5',
		lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
		icon: 'size-9'
	};
</script>

<button type={type} class={cn(base, variants[variant], sizes[size], className)} {...rest}>
	{@render children?.()}
</button>
