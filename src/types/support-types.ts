import { IEpubInfo } from '../reader/epub-reader';

export type Language = 'pl' | 'en';

export const isValidLanguage = (value: string): value is Language => {
	return (value === 'pl' || value === 'en');
};

export interface ISelectFileResponse {
	ok: boolean;
	data?: IEpubInfo;
	error?: {
		code: string,
		message: string
	}
}
