import { Language } from './support-types';

interface ITranslations {
	pl: Record<string, string>,
	en: Record<string, string>
}

const translations: ITranslations = {
	pl: {
		// navbar bottom
		'000001': 'główna',
		'000002': 'biblioteka',
		'000003': 'czytaj',
		'000004': 'ustawienia',
		// home page
		'100001': 'Strona główna',
		'100002': 'Obecnie dostępna jest tylko funkcja czytania ebooków w formacie EPUB z wybranej lokalizacji (funkcja "czytaj").',
		// library page
		'200001': 'Biblioteka',
		// read page
		'300001': 'Czytaj',
		'300002': 'Proszę wczytać książkę w formacie epub.',
		'300003': 'Wczytaj',
		'300004': 'Strona',
		// settings page
		'400001': 'Ustawienia',
		'400002': 'Język',
		'400003': 'Schemat kolorów',
		'400004': 'polski',
		'400005': 'angielski',
		'400006': 'jasny',
		'400007': 'ciemny',
	},
	en: {
		// navbar bottom
		'000001': 'home',
		'000002': 'library',
		'000003': 'read',
		'000004': 'settings',
		// home page
		'100001': 'Home page',
		'100002': 'Currently, only the function for reading e-books in EPUB format from a selected location is available (the “Read” function).',
		// library page
		'200001': 'Library page',
		// read page
		'300001': 'Read page',
		'300002': 'Please load the book in EPUB format.',
		'300003': 'Open',
		'300004': 'Pages',
		// settings page
		'400001': 'Settings page',
		'400002': 'Language',
		'400003': 'Theme',
		'400004': 'Polish',
		'400005': 'English',
		'400006': 'Light',
		'400007': 'Dark',
	}
};

export const translation = {
	get(no: string, language: Language): string {
		return translations[language][no];
	}
};
