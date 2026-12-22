import data from './songs.json';

export interface Song {
	artist: string;
	title: string;
	id: string;
	/** 'ncs' = unggahan channel resmi NoCopyrightSounds, 'artist' = channel artis. */
	source?: 'ncs' | 'artist';
}

export const songs: Song[] = data as Song[];

/** Jumlah lagu yang bukan unggahan channel resmi NCS. */
export const artistUploadCount = songs.filter((song) => song.source === 'artist').length;
