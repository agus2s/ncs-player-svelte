<script lang="ts">
	import { onMount } from 'svelte';
	import { Moon, Sun } from '@lucide/svelte';
	import { initTheme, theme, toggleTheme } from '#lib/theme.svelte.ts';
	import Button from './ui/button.svelte';

	onMount(initTheme);
</script>

<Button
	variant="outline"
	size="icon"
	aria-label={theme.current === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
	title={theme.current === 'dark' ? 'Mode terang' : 'Mode gelap'}
	onclick={toggleTheme}
>
	{#if theme.current === 'dark'}
		<Sun class="size-4" aria-hidden="true" />
	{:else}
		<Moon class="size-4" aria-hidden="true" />
	{/if}
</Button>
