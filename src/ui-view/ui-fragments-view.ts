import { AppConfig } from '../types/app-config';
import { IAppData } from '../types/app-data';
import { translation } from '../types/translations';
import { UiViewManagerPages } from '../utils/ui-view-manager';
import { HomepageView } from './homepage-view';
import { LibraryView } from './library-view';
import { ReadbookView } from './readbook-view';
import { SettingspageView } from './settingspage-view';

export const renderMainTabsBar = (appConfig: AppConfig): string => {
	const html: string = `
		<div class="tabs-bar">
			<div class="tab-button" id="btn-home-page">
				<div class="tab-icon">
					<img src='./images/light/home.gif'>
				</div>
				<div class="tab-text">${translation.get('000001', appConfig.ui.language)}</div><!-- home -->
			</div>
			<div class="tab-button" id="btn-library-page">
				<div class="tab-icon">
					<img src='./images/light/library.gif'>
				</div>
				<div class="tab-text">${translation.get('000002', appConfig.ui.language)}</div><!-- library -->
			</div>
			<div class="tab-button" id="btn-read-page">
				<div class="tab-icon">
					<img src='./images/light/read.gif'>
				</div>
				<div class="tab-text">${translation.get('000003', appConfig.ui.language)}</div><!-- reading -->
			</div>
			<div class="tab-button" id="btn-settings-page">
				<div class="tab-icon">
					<img src='./images/light/settings.gif'>
				</div>
				<div class="tab-text">${translation.get('000004', appConfig.ui.language)}</div><!-- settings -->
			</div>
		</div>
	`;

	return html.trim();
};

export const attacheEventsMainTabsBar = (appConfig: AppConfig, appData: IAppData): void => {
	document.querySelector('#btn-home-page')?.addEventListener('click', async (event: Event): Promise<void> => {
		if ((appData.uiViewManager as UiViewManagerPages).getView()!.getViewId() !== HomepageView.viewId) {
			(appData.uiViewManager as UiViewManagerPages).setView(new HomepageView(appConfig, appData));
			await appData.switchViewEmitter!.emit('view-change', (appData.uiViewManager as UiViewManagerPages).getView()!.getViewId());
		}
	});

	document.querySelector('#btn-library-page')?.addEventListener('click', async (event: Event): Promise<void> => {
		if ((appData.uiViewManager as UiViewManagerPages).getView()!.getViewId() !== LibraryView.viewId) {
			(appData.uiViewManager as UiViewManagerPages).setView(new LibraryView(appConfig, appData));
			await appData.switchViewEmitter!.emit('view-change', (appData.uiViewManager as UiViewManagerPages).getView()!.getViewId());
		}
	});

	document.querySelector('#btn-read-page')?.addEventListener('click', async (event: Event): Promise<void> => {
		if ((appData.uiViewManager as UiViewManagerPages).getView()!.getViewId() !== ReadbookView.viewId) {
			(appData.uiViewManager as UiViewManagerPages).setView(new ReadbookView(appConfig, appData));
			await appData.switchViewEmitter!.emit('view-change', (appData.uiViewManager as UiViewManagerPages).getView()!.getViewId());
		}
	});

	document.querySelector('#btn-settings-page')?.addEventListener('click', async (event: Event): Promise<void> => {
		if ((appData.uiViewManager as UiViewManagerPages).getView()!.getViewId() !== SettingspageView.viewId) {
			(appData.uiViewManager as UiViewManagerPages).setView(new SettingspageView(appConfig, appData));
			await appData.switchViewEmitter!.emit('view-change', (appData.uiViewManager as UiViewManagerPages).getView()!.getViewId());
		}
	});
};
