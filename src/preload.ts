import { contextBridge, ipcRenderer } from 'electron';

import { AppConfig } from './types/app-config';
import { IEpubInfo } from './reader/epub-reader';
import { ISelectFileResponse } from './types/support-types';

contextBridge.exposeInMainWorld('electronApi', {
	getAppConfig: async (): Promise<AppConfig> => await ipcRenderer.invoke('get-app-config'),
	selectFile: async (): Promise<ISelectFileResponse> => await ipcRenderer.invoke('select-file'),
	getChapterById: async (epubInfo: IEpubInfo, id: string): Promise<string> => await ipcRenderer.invoke('get-chapter-by-id', epubInfo, id)
});
