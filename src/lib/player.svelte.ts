import { songs } from './songs';
import { loadYouTubeApi, type YTPlayer } from './youtube';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export const player = $state({
	ready: false,
	current: -1,
	playing: false,
	shuffle: false,
	status: 'idle' as PlayerStatus,
	message: 'Pilih lagu untuk mulai.'
});

let yt: YTPlayer | null = null;
let failures = 0;

export async function mountPlayer(element: HTMLElement): Promise<() => void> {
	const YT = await loadYouTubeApi();
	const instance = new YT.Player(element, {
		width: '100%',
		height: '100%',
		events: {
			onReady: () => {
				player.ready = true;
			},
			onStateChange: (event) => {
				if (event.data === 1) {
					failures = 0;
					player.playing = true;
					player.status = 'playing';
				} else if (event.data === 2) {
					player.playing = false;
					player.status = 'paused';
				} else if (event.data === 0) {
					player.playing = false;
					step(1);
				}
			},
			onError: () => {
				if (++failures < 5) {
					step(1);
				} else {
					player.playing = false;
					player.status = 'error';
					player.message = 'Beberapa video gagal diputar. Coba lagu lain.';
				}
			}
		}
	});
	yt = instance;

	return () => {
		yt = null;
		player.ready = false;
		player.playing = false;
		player.current = -1;
		instance.destroy();
	};
}

export function play(i: number) {
	if (!player.ready || !yt) {
		player.message = 'Pemutar belum siap, tunggu sebentar.';
		return;
	}
	if (i < 0 || i >= songs.length) return;

	const song = songs[i];
	player.current = i;
	player.status = 'loading';
	player.message = `Memutar ${song.title} oleh ${song.artist}`;
	yt.loadVideoById(song.id);
}

export function step(n: number) {
	if (player.shuffle) {
		let i: number;
		do {
			i = Math.floor(Math.random() * songs.length);
		} while (i === player.current && songs.length > 1);
		play(i);
	} else {
		play(player.current < 0 ? 0 : (player.current + n + songs.length) % songs.length);
	}
}

export function toggle() {
	if (player.current < 0) {
		play(0);
		return;
	}
	if (!yt) return;
	if (yt.getPlayerState() === 1) yt.pauseVideo();
	else yt.playVideo();
}

export function toggleShuffle() {
	player.shuffle = !player.shuffle;
}
