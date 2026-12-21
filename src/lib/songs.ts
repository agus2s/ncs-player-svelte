import data from './songs.json';

export interface Song {
	artist: string;
	title: string;
	id: string;
}

export const songs: Song[] = data;
