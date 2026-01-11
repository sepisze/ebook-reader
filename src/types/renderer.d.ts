export {};

declare global {
	interface Window {
		electronApi: {
			getAppConfig: () => Promise<AppConfig>,
			selectFile: () => Promise<ISelectFileResponse | null>,
			getChapterById: (epubInfo: IEpubInfo, id: string) => Promise<string>
		}
	}
}
