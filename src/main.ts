import * as os from 'os';
import * as path from 'path';
import * as fs from 'fs';
import Electron, { app, BrowserWindow, ipcMain, dialog } from 'electron';

import { AppConfig } from './types/app-config';
import { epubReader, IEpubInfo } from './reader/epub-reader';
import { mobiReader, IMobiInfo } from './reader/mobi-reader';
import { ISelectFileResponse } from './types/support-types';

var appConfig: AppConfig | null = null;

/*
const createAppDirectory = async (appConfig: AppConfig): Promise<void> => {
	const homeDir: string = os.homedir();
	const appDir: string = path.join(homeDir, '.' + appConfig.homeDirName);
	const configDir: string = path.join(appDir, 'config');

	if (!fs.existsSync(appDir)) {
		await fs.promises.mkdir(appDir, { recursive: true });
	}
	if (!fs.existsSync(configDir)) {
		await fs.promises.mkdir(configDir, { recursive: true });
	}

	// obiekt z konfiguracją aplikacji
	const configFile: string = path.join(configDir, appConfig.homeDirName + '.json');
	if (fs.existsSync(configFile)) {
		// wczytanie konfiguracji z pliku
		await appConfig.loadFromFile(configFile);
	} else {
		// pliku z konfiguracją nie ma więc ustalenie domyślnych wartości dla obiektu konfiguracji
		appConfig.initNewAppConfig();
	}
	console.log(new Date().toISOString() + ' createAppDirectory(): appConfig=[' + JSON.stringify(appConfig) + ']');
};
*/
/*
const saveAppConfig = async (appConfig: AppConfig): Promise<void> => {
	console.log(new Date().toISOString() + ' saveAppConfig(): appConfig=[' + JSON.stringify(appConfig) + ']');

	const homeDir: string = os.homedir();
	const appDir: string = path.join(homeDir, '.' + appConfig.homeDirName);
	const configDir: string = path.join(appDir, 'config');
	const configFile: string = path.join(configDir, appConfig.homeDirName + '.json');

	appConfig.saveToFile(configFile);
};
*/

const createWindow = (): void => {
	const win: BrowserWindow = new BrowserWindow({
		width: 800,
		height: 600,
		webPreferences: {
			preload: path.join(__dirname, './preload.js'),
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: false
		}
	});

	win.loadFile(path.join(__dirname, '../public/index.html'));
	win.webContents.openDevTools(); // DEBUG: pokazanie Chrome Dev Tools, docelowo do wywalenia
};

app.whenReady().then(async (): Promise<void> => {
	//console.log(new Date().toISOString(), 'onReady(): start');

	appConfig = new AppConfig();
	//await createAppDirectory(appConfig);

	createWindow();

	//console.log(new Date().toISOString(), 'onReady(): end');
});

app.on('activate', (): void => {
	//console.log(new Date().toISOString(), 'onActive(): start');

	if (BrowserWindow.getAllWindows().length === 0) {
		createWindow();
	}

	//console.log(new Date().toISOString(), 'onActive(): end');
});

app.on('window-all-closed', async (): Promise<void> => {
	//console.log(new Date().toISOString(), 'onWindowAllClosed(): start');

	if (process.platform !== 'darwin') {
		// await saveAppConfig(appConfig!);
		app.quit();
	}

	//console.log(new Date().toISOString(), 'onWindowAllClosed(): end');
});

ipcMain.handle('get-app-config', async (event: Electron.IpcMainInvokeEvent, ...args: any[]): Promise<AppConfig> => {
	//console.log(new Date().toISOString(), 'handleGetAppConfig(): appConfig=[' + JSON.stringify(appConfig) + ']');

	//console.log(new Date().toISOString(), 'handleGetAppConfig(): end');

	return appConfig!;
});

ipcMain.handle('select-file', async (event: Electron.IpcMainInvokeEvent, ...args: any[]): Promise<ISelectFileResponse | null> => {
	//console.log(new Date().toISOString(), 'handleSelectFile(): start');

	let res: ISelectFileResponse | null = null;

	const result: Electron.OpenDialogReturnValue = await dialog.showOpenDialog({
		filters: [
			{ name: 'Ksiązki', extensions: ['epub', 'mobi'] },
			{ name: 'Ksiązki epub', extensions: ['epub'] },
			{ name: 'Ksiązki mobi', extensions: ['mobi'] }
		],
		properties: ['openFile'],
	});

	if (!result.canceled && result.filePaths.length > 0) {
		const filePath: string = result.filePaths[0];
		const fileExt: string | undefined= filePath.split('.').pop()?.toLowerCase();

		if (fileExt === 'epub') {
			const epubInfo: IEpubInfo = await epubReader.process(filePath);
			res = {
				ok: true,
				data: epubInfo
			};
		} else if (fileExt === 'mobi') {
			const mobiInfo: IMobiInfo = await mobiReader.process(filePath);
			res = null; // TODO: >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
		} else {
			res = {
				ok: false,
				error: {
					code: 'WRONG_FILE_FORMAT',
					message: ''
				}
			};
		}
	}

	//console.log(new Date().toISOString(), 'handleSelectFile(): end');

	return res;
});

ipcMain.handle('get-chapter-by-id', async (event: Electron.IpcMainInvokeEvent, epubInfo: IEpubInfo, id: string): Promise<string> => {
	//console.log(new Date().toISOString(), 'handlegetChapterById(): start');

	const html: string = await epubReader.getChapterById(epubInfo, id);

	//console.log(new Date().toISOString(), 'handlegetChapterById(): end');

	return html;
});
