import { Language, isValidLanguage } from '../types/support-types';
import { IUiView } from '../types/ui-view';
import { IAppData } from '../types/app-data';
import { AppConfig } from '../types/app-config';
import { attacheEventsMainTabsBar, renderMainTabsBar } from './ui-fragments-view';
import { translation } from '../types/translations';
import { UiViewManagerPages } from '../utils/ui-view-manager';

export class SettingspageView implements IUiView {
	static viewId: string = 'Settingspage';

	private appConfig: AppConfig;
	private appData: IAppData;

	constructor(appConfig: AppConfig, appData: IAppData) {
		this.appConfig = appConfig;
		this.appData = appData;
	}

	public getViewId(): string {
		return SettingspageView.viewId;
	}

	public renderView(): string {
		const html: string = `
			<div class="navbar-top">
				<button id="btnButton" type="button" disabled>button 1</button>
			</div>
			<div id="content">
				<h1>${translation.get('400001', this.appConfig.ui.language)}</h1>
				<div>
					<label>${translation.get('400002', this.appConfig.ui.language)}:</label>
					<select id="Language" size="1">
						<option value="pl">${translation.get('400004', this.appConfig.ui.language)}</option>
						<option value="en">${translation.get('400005', this.appConfig.ui.language)}</option>
					</select>
				</div>
				<div>
					<label>${translation.get('400003', this.appConfig.ui.language)}:</label>
					<select id="Theme" size="1">
						<option value="light">${translation.get('400006', this.appConfig.ui.language)}</option>
						<option value="dark">${translation.get('400007', this.appConfig.ui.language)}</option>
					</select>
				</div>
			</div>
			<div class="navbar-bottom">
				${renderMainTabsBar(this.appConfig)}
			</div>
		`;

		return html.trim();
	}

	public attacheEvents(): void {
		//document.querySelector('#btnLibrary')?.addEventListener('click', async (event: Event): Promise<void> => {
		//	//this.appData.uiViewManager!.pushView(new LibraryView(this.appConfig, this.appData, 'library'));
		//	//await this.appData.switchViewEmitter!.emit('view-change', this.appData.uiViewManager!.getView()!.getViewId());
		//});

		document.querySelector('#Language')?.addEventListener('change', async (event: Event): Promise<void> => {
			const locale: string = document.querySelector<HTMLSelectElement>('#Language')!.value;
			this.appConfig.ui.language = isValidLanguage(locale) ? locale : 'en';

			// wyrenderowanie widoku na nowo (można nadać każdemu napisowi id i zmieniać je indywidualnie ale tak jest łatwiej)
			await this.appData.switchViewEmitter!.emit('view-change', (this.appData.uiViewManager as UiViewManagerPages).getView()!.getViewId());
		});

		document.querySelector('#Theme')?.addEventListener('change', async (event: Event): Promise<void> => {
			this.appConfig.ui.theme = document.querySelector<HTMLSelectElement>('#Theme')!.value;

			this.toggleTheme(this.appConfig.ui.theme);
		});

		attacheEventsMainTabsBar(this.appConfig, this.appData);
	}

	public onShow(): void {
		document.querySelector<HTMLSelectElement>('#Language')!.value = this.appConfig.ui.language;
		document.querySelector<HTMLSelectElement>('#Theme')!.value = this.appConfig.ui.theme;
	}

	private toggleTheme(newTheme: string) {
		const root: HTMLElement = document.documentElement;
		//const currentTheme: string | null = root.getAttribute('data-theme');
		//const newTheme: string = (currentTheme === 'dark') ? 'light' : 'dark';

		root.setAttribute('data-theme', newTheme);
	}
}
