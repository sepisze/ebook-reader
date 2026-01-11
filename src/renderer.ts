import { AppConfig } from './types/app-config';
import { IAppData } from './types/app-data';
import { EventEmitter } from './utils/event-emitter';
import { HomepageView } from './ui-view/homepage-view';
import { UiViewManagerPages } from './utils/ui-view-manager';

var appConfig: AppConfig | null = null;

const appData: IAppData = {
	uiViewManager: null,
	switchViewEmitter: null,
	epubInfo: null,
	currentPage: 0
};

document.addEventListener('DOMContentLoaded', async (event: Event): Promise<void> => {
//	console.log(new Date().toISOString(), 'oninit(): start');

	// inicjalizacja konfiguracji aplikacji
	appConfig = await window.electronApi.getAppConfig();
	console.log(new Date().toISOString(), 'oninit(): appConfig=', appConfig);

	// uzupełnienie danych w obiekcie addData (utrzymywanie stanu aplikacji)
	appData.uiViewManager = new UiViewManagerPages();
	appData.switchViewEmitter = new EventEmitter();
	appData.switchViewEmitter.on('view-change', async (payload: any) => {
		renderView(document.querySelector('#app')!, appData);
		await wait(100);
		attacheEvents(appData);
		await wait(100);
		onShowView(appData);
	});

	// wyrenderowanie głównego widoku
	(appData.uiViewManager as UiViewManagerPages).setView(new HomepageView(appConfig!, appData));
	await appData.switchViewEmitter.emit('view-change', (appData.uiViewManager as UiViewManagerPages).getView()!.getViewId());
});

const renderView = (appDiv: Element, appData: IAppData): void => {
//	console.log(new Date().toISOString(), 'renderView(): start');

	appDiv.innerHTML = (appData.uiViewManager as UiViewManagerPages).getView()!.renderView();
};

const attacheEvents = (appData: IAppData): void => {
//	console.log(new Date().toISOString(), 'attacheEvents(): start');

	(appData.uiViewManager as UiViewManagerPages).getView()!.attacheEvents();
};

const onShowView = (appData: IAppData): void => {
	//	console.log(new Date().toISOString(), 'onShowView(): start');
	
	(appData.uiViewManager as UiViewManagerPages).getView()!.onShow();
};

const wait = (time: number): Promise<void> => {
	return new Promise<void>(resolve => window.setTimeout(resolve, time));
};
