import type { ClientInit } from '@sveltejs/kit/hooks';
import { registerSW } from 'virtual:pwa-register';

export const init: ClientInit = () => {
	registerSW({
		immediate: true,
		onRegisteredSW(swUrl, registration) {
			if (!registration) return;
			// Cek pembaruan service worker secara berkala selama aplikasi terbuka.
			setInterval(
				async () => {
					if (!navigator.onLine || registration.installing) return;
					try {
						const resp = await fetch(swUrl, {
							cache: 'no-store',
							headers: { cache: 'no-store', 'cache-control': 'no-cache' }
						});
						if (resp.status === 200) await registration.update();
					} catch {
						// Offline atau jaringan gagal: coba lagi di interval berikutnya.
					}
				},
				60 * 60 * 1000
			);
		}
	});
};
