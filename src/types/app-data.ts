import { EventEmitter } from '../utils/event-emitter';
import { IEpubInfo } from '../reader/epub-reader';
import { UiViewManagerAbstract } from '../utils/ui-view-manager';

export interface IAppData {
	uiViewManager: UiViewManagerAbstract | null;
	switchViewEmitter: EventEmitter | null;
	epubInfo: IEpubInfo | null;
	currentPage: number;
}
