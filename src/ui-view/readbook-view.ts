import { IUiView } from '../types/ui-view';
import { IAppData } from '../types/app-data';
import { IEpubInfo } from '../reader/epub-reader';
import { AppConfig } from '../types/app-config';
import { attacheEventsMainTabsBar, renderMainTabsBar } from './ui-fragments-view';
import { translation } from '../types/translations';
import { ISelectFileResponse } from '../types/support-types';

export class ReadbookView implements IUiView {
	static viewId: string = 'Readpage';

	private appConfig: AppConfig;
	private appData: IAppData;

	constructor(appConfig: AppConfig, appData: IAppData) {
		this.appConfig = appConfig;
		this.appData = appData;
	}

	public getViewId(): string {
		return ReadbookView.viewId;
	}

	public renderView(): string {
		const html: string = `
			<div class="navbar-top">
				<button id="btnLoadBook" type="button">${translation.get('300003', this.appConfig.ui.language)}</button>
				<button id="btnShowMetainfo" type="button" disabled>Metadata</button>
				<button id="btnFirstPage" type="button">|&lt;</button>
				<button id="btnPrevPage" type="button">&lt;</button>
				<button id="btnNextPage" type="button">&gt;</button>
				<button id="btnLastPage" type="button">&gt;|</button>
				<span id="num-of-pages"></span>
			</div>
			<div id="content">
				<h1>${translation.get('300001', this.appConfig.ui.language)}</h1>
				<p>${translation.get('300002', this.appConfig.ui.language)}</p>
			</div>
			<div class="navbar-bottom">
				${renderMainTabsBar(this.appConfig)}
			</div>
			<div class="blocking-layer hidden"></div>
		`;

		return html;
	}

	private alertMessage(): string {
		let html: string = '';

		html = `
			<div class="alert">
				<div>Nieobsługiwany format pliku.</div>
				<button class="btn-close">Zamknij</button>
			</biv>
		`;

		return html;
	}

	public attacheEvents(): void {
		document.querySelector('#btnLoadBook')?.addEventListener('click', async (event: Event): Promise<void> => {
			const response: ISelectFileResponse | null = await window.electronApi.selectFile();
			if (response) {
				if (response.ok) {
					this.appData.epubInfo = response.data!;
					this.appData.currentPage = 0;
		
					await this.renderPageContent();
				} else {
					document.querySelector('.blocking-layer')!.innerHTML = this.alertMessage();
					document.querySelector('.blocking-layer')?.classList.remove('hidden');
					document.querySelector('.blocking-layer .alert .btn-close')?.addEventListener('click', (event: Event): void => {
						document.querySelector('.blocking-layer')?.classList.add('hidden');
						document.querySelector('.blocking-layer')!.innerHTML = '';
					});
				}
			}
		});
	
		document.querySelector('#btnShowMetainfo')?.addEventListener('click', (event: Event): void => {
			// TODO: całkowicie to przebudować, pokazywać w osobnym kontenerze zmiast zastępować treść książki, zrobić jakiś normalny UI
			if (this.appData.epubInfo) {
				console.log(new Date().toISOString(), 'showMetainfoClick(): metadata: ', this.appData.epubInfo.opfPackage.metadata); // DEBUG: >>>>>>>>>>>>
	
				document.querySelector('#content')!.innerHTML = '<pre>' + JSON.stringify(this.appData.epubInfo.opfPackage.metadata, null, 4) + '</pre>'; // DEBUG: >>>>>>>>>>>>>>>>>>>>>>
			}
		});
	
		document.querySelector('#btnFirstPage')?.addEventListener('click', async (event: Event): Promise<void> => {
			if (this.appData.epubInfo) {
				this.appData.currentPage = 0;
	
				await this.renderPageContent();
			}
		});
	
		document.querySelector('#btnNextPage')?.addEventListener('click', async (event: Event): Promise<void> => {
			if (this.appData.epubInfo) {
				if (this.appData.currentPage < this.getPagesCount() - 1) {
					this.appData.currentPage++;
	
					await this.renderPageContent();
				}
			}
		});
	
		document.querySelector('#btnPrevPage')?.addEventListener('click', async (event: Event): Promise<void> => {
			if (this.appData.epubInfo) {
				if (this.appData.currentPage > 0) {
					this.appData.currentPage--;
	
					await this.renderPageContent();
				}
			}
		});
	
		document.querySelector('#btnLastPage')?.addEventListener('click', async (event: Event): Promise<void> => {
			if (this.appData.epubInfo) {
				this.appData.currentPage =  this.getPagesCount() - 1;
	
				await this.renderPageContent();
			}
		});
	
		//document.querySelector('#btnBack')?.addEventListener('click', async (event: Event): Promise<void> => {
		//	//this.appData.uiViewManager!.popView();
		//	//await this.appData.switchViewEmitter!.emit('view-change', this.appData.uiViewManager!.getView()!.getViewId);
		//});

		attacheEventsMainTabsBar(this.appConfig, this.appData);
	}

	public onShow(): void {
		
	}

	private async renderPageContent(): Promise<void> {
		const html: string = await window.electronApi.getChapterById(this.appData.epubInfo, this.getEbookPageByIdx(this.appData.currentPage));
		document.querySelector('#num-of-pages')!.innerHTML = this.getNumOfPagesText();
		document.querySelector('#content')!.innerHTML = html;
		document.querySelector('#content')!.scrollTop = 0; // zresetowanie pionowego scrolla
	
		// podłączenie obsługi zdarzenia onclick dla elementów które mają atrybut data-link (wcześniej miały atrybut href)
		document.querySelectorAll('[data-link]').forEach((el: Element): void => {
			el.addEventListener('click', (): void => {
				// TODO: inteligentne rozwiązanie, sprawdzające typ liku, np. zmiana rozdziału, wywołanie programu pocztowego, zewnętrznej strony itd.
				const href: string = el.getAttribute('data-link') ?? '';
				console.log("Kliknięto element kierujący do: ", href); // DEBUG: >>>>>>>>>>>>>>>>>>>>>>>>>>>>
			});
		});
	};
	
	private getPagesCount(): number {
		return this.appData.epubInfo?.opfPackage.spine.itemrefs.length ?? 0;
	};
	
	private getEbookPageByIdx(idx: number): string {
		return this.appData.epubInfo?.opfPackage.spine.itemrefs[idx].idref ?? '';
	};
	
	private getNumOfPagesText(): string {
		return `${translation.get('300004', this.appConfig.ui.language)}: ${this.appData.currentPage + 1} / ${this.getPagesCount()}`;
	};
	
}
