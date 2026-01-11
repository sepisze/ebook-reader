import * as fs from 'fs';
import { app, nativeTheme } from 'electron';

import { Language, isValidLanguage } from './support-types';

export class AppConfig {
	public homeDirName: string;
	public ui: {
		language: Language;
		theme: string;
	};

	constructor() {
		this.homeDirName = 'bookworm'; // TODO: jakaś fajna nazwa aplikacji i jatalogu dodowego, na tę chwilę nic ciekawszego nie przyło mi do głowy
		this.ui = {
			language: 'pl',
			theme: 'light'
		};
	}

	private assign(newAppConfig: Partial<AppConfig>): AppConfig {
		this.ui.language = newAppConfig.ui?.language ?? this.ui.language;
		this.ui.theme = newAppConfig.ui?.theme ?? this.ui.theme;

		return this;
	}

	public initNewAppConfig(): AppConfig {
		let language: Language = 'en';
		let theme: string = '';
	
		// język interfejsu użytkownika
		const locale: string = app.getLocale(); // domyślny język przeglądarki
		language = isValidLanguage(locale) ? locale : 'en';
		// schemat kolorów
		theme = (nativeTheme.shouldUseDarkColors) ? 'dark' : 'light';
	
		const fileConfig : Partial<AppConfig> = {
			ui: {
				language,
				theme
			}
		};

		let newAppConfig = new AppConfig();
		newAppConfig.ui.language = language;
		newAppConfig.ui.theme = theme;

		this.assign(newAppConfig);
	
		return this;
	}

	public async loadFromFile(filePath: string): Promise<AppConfig> {
		const data: string = await fs.promises.readFile(filePath, 'utf8');
		const fileConfig : Partial<AppConfig> = JSON.parse(data);

		this.assign(fileConfig);

		return this;
	}

	public async saveToFile(filePath: string): Promise<AppConfig> {
		// TODO: zmienić metodę zapisu by zapisywać tylko obiekt z wybranymi polami a bez np. homeDirName
		await fs.promises.writeFile(filePath, JSON.stringify(this, null, 4), 'utf8');

		return this;
	}
}
