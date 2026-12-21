export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'ncs-theme';

export const theme = $state({ current: 'light' as Theme });

function metaColor(next: Theme) {
	const meta = document.querySelector('meta[name="theme-color"]');
	if (meta) meta.setAttribute('content', next === 'dark' ? '#0a0a0a' : '#ffffff');
}

/** Sinkronkan state dengan class yang sudah dipasang skrip di app.html. */
export function initTheme() {
	const dark = document.documentElement.classList.contains('dark');
	theme.current = dark ? 'dark' : 'light';
	metaColor(theme.current);
}

export function setTheme(next: Theme) {
	theme.current = next;
	document.documentElement.classList.toggle('dark', next === 'dark');
	metaColor(next);
	try {
		localStorage.setItem(STORAGE_KEY, next);
	} catch {
		// localStorage bisa diblokir; abaikan.
	}
}

export function toggleTheme() {
	setTheme(theme.current === 'dark' ? 'light' : 'dark');
}
