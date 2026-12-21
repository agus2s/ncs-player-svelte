<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { pwaInfo } from 'virtual:pwa-info';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const webManifest = pwaInfo?.webManifest.linkTag ?? '';
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
	{@html webManifest}
</svelte:head>

{@render children()}
