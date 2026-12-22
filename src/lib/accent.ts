/**
 * Ambil warna dominan (hue OKLCH) dari thumbnail lagu dan pasang ke
 * `--theme-hue` supaya seluruh warna UI (primary, accent, ring) mengikuti artwork.
 *
 * Hue adalah sudut pada lingkaran warna, jadi tidak boleh dirata-rata biasa
 * (350° dan 10° rata-ratanya 0°, bukan 180°). Yang dipakai: rata-rata sirkular
 * berbobot chroma — vektor hue dijumlahkan, lalu diambil arahnya dengan atan2.
 */

export const DEFAULT_HUE = 285;

/** Di bawah ini artwork dianggap terlalu netral/bercampur, warna UI tidak diubah. */
const MIN_CONFIDENCE = 0.25;

let activeId: string | null = null;
let request = 0;

function setHue(hue: number) {
	document.documentElement.style.setProperty('--theme-hue', hue.toFixed(1));
}

/** sRGB 8-bit (0–255) → linier. */
function toLinear(channel: number): number {
	const c = channel / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** sRGB linier → OKLab → hue (derajat, 0–360) + chroma. */
function toOklch(r: number, g: number, b: number): { hue: number; chroma: number; light: number } {
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

	const light = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

	const chroma = Math.hypot(a, bAxis);
	let hue = (Math.atan2(bAxis, a) * 180) / Math.PI;
	if (hue < 0) hue += 360;
	return { hue, chroma, light };
}

type Accent = { hue: number; confidence: number };

/** Rata-rata sirkular hue OKLCH, dibobot chroma. */
function extractAccent(img: HTMLImageElement): Accent | null {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 32;
	const context = canvas.getContext('2d', { willReadFrequently: true });
	if (!context) return null;
	context.drawImage(img, 0, 0, 32, 32);
	const pixels = context.getImageData(0, 0, 32, 32).data;

	let x = 0;
	let y = 0;
	let total = 0;
	for (let i = 0; i < pixels.length; i += 4) {
		const { hue, chroma, light } = toOklch(
			toLinear(pixels[i]),
			toLinear(pixels[i + 1]),
			toLinear(pixels[i + 2])
		);
		// Lewati piksel yang hampir abu-abu, terlalu gelap, atau nyaris putih.
		if (chroma < 0.02 || light < 0.12 || light > 0.98) continue;
		const angle = (hue * Math.PI) / 180;
		// Bobot chroma, diredam sedikit di ujung kecerahan agar bayangan/kilau tak menang.
		const weight = chroma * (1 - Math.abs(light - 0.55) * 0.6);
		if (weight <= 0) continue;
		x += Math.cos(angle) * weight;
		y += Math.sin(angle) * weight;
		total += weight;
	}

	if (total <= 0) return null;
	const confidence = Math.hypot(x, y) / total;
	let hue = (Math.atan2(y, x) * 180) / Math.PI;
	if (hue < 0) hue += 360;
	return { hue, confidence };
}

/** Kembalikan UI ke warna bawaan saat tidak ada lagu aktif. */
export function resetAccent() {
	if (typeof document === 'undefined') return;
	activeId = null;
	request += 1;
	setHue(DEFAULT_HUE);
}

/** Set warna UI dari thumbnail lagu (aman dipanggil berulang untuk id yang sama). */
export function applyThumbnailAccent(id: string) {
	if (typeof document === 'undefined' || id === activeId) return;
	activeId = id;
	const ticket = ++request;

	const img = new Image();
	img.crossOrigin = 'anonymous';
	img.decoding = 'async';
	const sources = [
		`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
		`https://i.ytimg.com/vi/${id}/hqdefault.jpg`
	];
	let attempt = 0;

	img.onload = () => {
		if (ticket !== request) return;
		try {
			const accent = extractAccent(img);
			if (accent && accent.confidence >= MIN_CONFIDENCE) setHue(accent.hue);
		} catch {
			// Thumbnail tanpa izin canvas (CORS): biarkan warna sebelumnya.
		}
	};
	img.onerror = () => {
		attempt += 1;
		if (attempt < sources.length) img.src = sources[attempt];
	};
	img.src = sources[0];
}
