export interface YTPlayer {
	loadVideoById(id: string): void;
	playVideo(): void;
	pauseVideo(): void;
	getPlayerState(): number;
	getCurrentTime(): number;
	getDuration(): number;
	seekTo(seconds: number, allowSeekAhead: boolean): void;
	setPlaybackQualityRange?(min: string, max: string): void;
	getPlaybackQuality?(): string;
	destroy(): void;
}

export interface YTPlayerEvent {
	data: number;
	target: YTPlayer;
}

interface YTPlayerOptions {
	width?: string;
	height?: string;
	playerVars?: Record<string, string | number>;
	events?: {
		onReady?: () => void;
		onStateChange?: (event: YTPlayerEvent) => void;
		onError?: (event: YTPlayerEvent) => void;
	};
}

interface YTNamespace {
	Player: new (element: HTMLElement | string, options: YTPlayerOptions) => YTPlayer;
}

declare global {
	interface Window {
		YT?: YTNamespace;
		onYouTubeIframeAPIReady?: () => void;
	}
}

let apiPromise: Promise<YTNamespace> | null = null;

export function loadYouTubeApi(): Promise<YTNamespace> {
	if (typeof window === 'undefined') {
		return Promise.reject(new Error('YouTube API hanya tersedia di browser'));
	}
	if (window.YT?.Player) return Promise.resolve(window.YT);
	if (apiPromise) return apiPromise;

	apiPromise = new Promise((resolve, reject) => {
		const previous = window.onYouTubeIframeAPIReady;
		window.onYouTubeIframeAPIReady = () => {
			previous?.();
			resolve(window.YT!);
		};

		let script = document.querySelector<HTMLScriptElement>(
			'script[src="https://www.youtube.com/iframe_api"]'
		);
		if (!script) {
			script = document.createElement('script');
			script.src = 'https://www.youtube.com/iframe_api';
			script.async = true;
			document.head.appendChild(script);
		}
		script.addEventListener('error', () => {
			apiPromise = null;
			reject(new Error('Gagal memuat YouTube IFrame API'));
		});
	});
	return apiPromise;
}
