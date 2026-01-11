import { IUiView } from '../types/ui-view';
import { IAppData } from '../types/app-data';
import { AppConfig } from '../types/app-config';
import { attacheEventsMainTabsBar, renderMainTabsBar } from './ui-fragments-view';
import { translation } from '../types/translations';

export class LibraryView implements IUiView {
	static viewId: string = 'Librarypage';

	private appConfig: AppConfig;
	private appData: IAppData;

	constructor(appConfig: AppConfig, appData: IAppData) {
		this.appConfig = appConfig;
		this.appData = appData;
	}

	public getViewId(): string {
		return LibraryView.viewId;
	}

	public renderView(): string {
		const html: string = `
			<div class="Tnavbar-top">
				<button id="btnNew" type="button" disabled>button 1</button>
				<button id="btnNewFromFiles" type="button" disabled>button 2</button>
			</div>
			<div id="content"><h1>${translation.get('200001', this.appConfig.ui.language)}</h1></div>
			<div class="navbar-bottom">
				${renderMainTabsBar(this.appConfig)}
			</div>
		`;

		return html;
	}

	public attacheEvents(): void {
		//document.querySelector('#btnBack')?.addEventListener('click', async (event: Event): Promise<void> => {
		//	this.appData.uiViewManager!.popView();
		//	await this.appData.switchViewEmitter!.emit('view-change', this.appData.uiViewManager!.getView()!.getViewId);
		//});

		attacheEventsMainTabsBar(this.appConfig, this.appData);
	}

	public onShow(): void {
		
	}
}
