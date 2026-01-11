import { IUiView } from '../types/ui-view';
import { IAppData } from '../types/app-data';
import { AppConfig } from '../types/app-config';
import { attacheEventsMainTabsBar, renderMainTabsBar } from './ui-fragments-view';
import { translation } from '../types/translations';

export class HomepageView implements IUiView {
	static viewId: string = 'Homepage';

	private appConfig: AppConfig;
	private appData: IAppData;

	constructor(appConfig: AppConfig, appData: IAppData) {
		this.appConfig = appConfig;
		this.appData = appData;
	}

	public getViewId(): string {
		return HomepageView.viewId;
	}

	public renderView(): string {
		const html: string = `
			<div class="navbar-top">
				<button id="btnLibrary" type="button" disabled>button 1</button>
				<button id="btnReadBook" type="button" disabled>button 2</button>
			</div>
			<div id="content">
				<h1>${translation.get('100001', this.appConfig.ui.language)}</h1>
				<p>${translation.get('100002', this.appConfig.ui.language)}</p>
			</div>
			<div class="navbar-bottom">
				${renderMainTabsBar(this.appConfig)}
			</div>
		`;

		return html.trim();
	}

	public attacheEvents(): void {
		//document.querySelector('#btnLibrary')?.addEventListener('click', async (event: Event): Promise<void> => {
		//	this.appData.uiViewManager!.pushView(new LibraryView(this.appConfig, this.appData, 'library'));
		//	await this.appData.switchViewEmitter!.emit('view-change', this.appData.uiViewManager!.getView()!.getViewId());
		//});

		//document.querySelector('#btnReadBook')?.addEventListener('click', async (event: Event): Promise<void> => {
		//	this.appData.uiViewManager!.pushView(new ReadbookView(this.appConfig, this.appData, 'readbook'));
		//	await this.appData.switchViewEmitter!.emit('view-change', this.appData.uiViewManager!.getView()!.getViewId());
		//});

		attacheEventsMainTabsBar(this.appConfig, this.appData);
	}

	public onShow(): void {
		
	}
}
