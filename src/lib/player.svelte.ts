import { songs } from './songs';
import { loadYouTubeApi, type YTPlayer } from './youtube';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export const player = $state({
	ready: false,
	current: -1,
	playing: false,
	shuffle: false,
	status: 'idle' as PlayerStatus,
	message: 'Memuat pemutar YouTube…'
});

let yt: YTPlayer | null = null;
let failures = 0;
// Pemutar ini fokus audio; batasi kualitas video maksimum 480p (small..large).
// Catatan: setPlaybackQualityRange tidak dijamin ada di semua peramban/versi;
// kalau tidak tersedia, YouTube memilih otomatis (biasanya 360p/480p).
const QUALITY_RANGE: [string, string] = ['small', 'large'];

function capQuality(instance: YTPlayer) {
	try {
		instance.setPlaybackQualityRange?.(QUALITY_RANGE[0], QUALITY_RANGE[1]);
	} catch {
		// Diabaikan: kualitas tetap mengikuti pilihan otomatis YouTube.
	}
}
// Lagu yang diminta sebelum pemutar siap; diputar otomatis begitu onReady.
let pending: number | null = null;
let playGuard: ReturnType<typeof setTimeout> | undefined;

function clearPlayGuard() {
	if (playGuard) {
		clearTimeout(playGuard);
		playGuard = undefined;
	}
}

export async function mountPlayer(element: HTMLElement): Promise<() => void> {
	const YT = await loadYouTubeApi();
	const instance = new YT.Player(element, {
		width: '100%',
		height: '100%',
		events: {
			onReady: () => {
				player.ready = true;
				capQuality(instance);
				if (pending !== null) {
					const next = pending;
					pending = null;
					play(next);
				} else if (player.current < 0) {
					player.message = 'Pilih lagu untuk mulai.';
				}
			},
			onStateChange: (event) => {
				if (event.data === 1) {
					failures = 0;
					clearPlayGuard();
					player.playing = true;
					player.status = 'playing';
					const song = songs[player.current];
					if (song) player.message = `Memutar ${song.title} oleh ${song.artist}`;
				} else if (event.data === 2) {
					clearPlayGuard();
					player.playing = false;
					player.status = 'paused';
				} else if (event.data === 0) {
					clearPlayGuard();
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
		pending = null;
		clearPlayGuard();
		player.ready = false;
		player.playing = false;
		player.current = -1;
		instance.destroy();
	};
}

export function play(i: number) {
	if (i < 0 || i >= songs.length) return;

	if (!player.ready || !yt) {
		pending = i;
		player.status = 'loading';
		player.message = `Menyiapkan pemutar… "${songs[i].title}" akan diputar otomatis.`;
		return;
	}

	pending = null;
	const song = songs[i];
	player.current = i;
	player.status = 'loading';
	player.message = `Memutar ${song.title} oleh ${song.artist}`;
	yt.loadVideoById(song.id);
	capQuality(yt);

	// Jika browser memblokir autoplay (mis. lagu dipilih sebelum pemutar siap),
	// beri tahu pengguna untuk menekan tombol Putar.
	clearPlayGuard();
	playGuard = setTimeout(() => {
		if (player.current === i && !player.playing && player.status === 'loading') {
			player.status = 'paused';
			player.message = `Tekan tombol Putar untuk memulai ${song.title}.`;
		}
	}, 3000);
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
	if (yt.getPlayerState() === 1) {
		yt.pauseVideo();
	} else {
		const song = songs[player.current];
		if (song) {
			player.status = 'loading';
			player.message = `Memutar ${song.title} oleh ${song.artist}`;
		}
		yt.playVideo();
	}
}

export function toggleShuffle() {
	player.shuffle = !player.shuffle;
}
