import { songs } from './songs';
import { loadYouTubeApi, type YTPlayer } from './youtube';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export const player = $state({
	ready: false,
	current: -1,
	playing: false,
	shuffle: false,
	status: 'idle' as PlayerStatus,
	message: 'Memuat pemutar YouTube…',
	time: 0,
	duration: 0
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
		// Pemutar ini dikendalikan penuh oleh UI aplikasi: sembunyikan kontrol
		// bawaan YouTube, tombol fullscreen, anotasi, dan tanggapi keyboard.
		playerVars: {
			controls: 0,
			disablekb: 1,
			fs: 0,
			modestbranding: 1,
			iv_load_policy: 3,
			rel: 0,
			playsinline: 1
		},
		events: {
			onReady: () => {
				player.ready = true;
				capQuality(instance);
				if (pending !== null) {
					const next = pending;
					pending = null;
					play(next);
				} else if (player.current < 0) {
					player.message = '';
				}
			},
			onStateChange: (event) => {
				if (event.data === 1) {
					failures = 0;
					clearPlayGuard();
					player.playing = true;
					player.status = 'playing';
					player.message = '';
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

	// Perbarui posisi & durasi untuk progress bar (2x per detik).
	const ticker = setInterval(() => {
		if (!yt || player.current < 0) return;
		const time = yt.getCurrentTime();
		const duration = yt.getDuration();
		player.time = Number.isFinite(time) && time > 0 ? time : 0;
		player.duration = Number.isFinite(duration) && duration > 0 ? duration : 0;
	}, 500);

	return () => {
		clearInterval(ticker);
		yt = null;
		pending = null;
		clearPlayGuard();
		player.ready = false;
		player.playing = false;
		player.current = -1;
		player.time = 0;
		player.duration = 0;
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
	player.message = 'Memuat lagu…';
	player.time = 0;
	player.duration = 0;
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

export function seek(seconds: number) {
	if (!yt || player.current < 0) return;
	const max = player.duration || yt.getDuration() || seconds;
	const target = Math.max(0, Math.min(seconds, max));
	yt.seekTo(target, true);
	player.time = target;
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
		player.status = 'loading';
		player.message = 'Memuat lagu…';
		yt.playVideo();
	}
}

export function toggleShuffle() {
	player.shuffle = !player.shuffle;
}
