import * as fs from 'fs';
import JSZip, { JSZipObject } from 'jszip';
import { Parser } from 'xml2js';
import * as cheerio from 'cheerio';
import { CheerioAPI } from 'cheerio';
import { AnyNode } from 'domhandler';
import { isTag } from 'domutils';

import { IOpfPackage_2_0, IOpfMetadata_2_0, IOpfMetadataMeta_2_0, IOpfMetadataIdentifier_2_0,
	IOpfManifest_2_0, IOpfManifestItem_2_0, IOpfSpine_2_0, IOpfSpineItemref_2_0 } from './epub-reader-opftypes-2-0';
import { INcxPackage_2_0 } from './epub-reader-ncxtypes-2-0';
import { IOpfPackage_3_0, IOpfMetadata_3_0, IOpfMetadataMeta_3_0, IOpfMetadataIdentifier_3_0,
	IOpfManifest_3_0, IOpfManifestItem_3_0, IOpfSpine_3_0, IOpfSpineItemref_3_0 } from './epub-reader-opftypes-3-0';

export interface IEpubInfo {
	filePath: string;
	opfPath: string;
	opfPackage: IOpfPackage_2_0 | IOpfPackage_3_0;
	ncxPackage: INcxPackage_2_0;
}

class EpubReader {

	constructor() {
	}

	public async process(filePath: string): Promise<IEpubInfo> {
		//console.log(new Date().toISOString(), 'EpubReader.process(): start');

		const xmlParser: Parser = new Parser({
			explicitRoot: false,
			explicitArray: false,
			ignoreAttrs: false
		});

		const zipBuffer: Buffer = await fs.promises.readFile(filePath);
		const zip: JSZip = await JSZip.loadAsync(zipBuffer);

		await this.parseMimetype(zip);
		const opfPath: string = await this.parseContainerXml(zip, xmlParser);
		const opfPackage: IOpfPackage_2_0 | IOpfPackage_3_0 = await this.parseOpf(zip, xmlParser, opfPath);
		const ncxPath: string = this.getNcxFilePath(opfPackage, opfPath);
		const ncxPackage: INcxPackage_2_0 = await this.parseNcx(zip, xmlParser, ncxPath);

		//console.log(new Date().toISOString(), 'EpubReader.process(): end');

		return {
			filePath,
			opfPath,
			opfPackage,
			ncxPackage
		};
	}

	public async getChapterById(epubInfo: IEpubInfo, id: string): Promise<string> {
		//console.log(new Date().toISOString(), 'EpubReader.getChapterById(): start');

		const zipBuffer: Buffer = await fs.promises.readFile(epubInfo.filePath);
		const zip: JSZip = await JSZip.loadAsync(zipBuffer);

		const itemref: IOpfSpineItemref_2_0 | undefined = epubInfo.opfPackage.spine.itemrefs.find((itemref: IOpfSpineItemref_2_0): boolean => itemref.idref === id);
		if (!itemref) {
			throw new Error('Nie odnaleziono definicji dla rozdziału o podanym identyfikatorze (idref=[' + id + ']).');
		}
		const item: IOpfManifestItem_2_0 | undefined = epubInfo.opfPackage.manifest.items.find((item: IOpfManifestItem_2_0): boolean => item.id === itemref.idref);
		if (!item) {
			throw new Error('Nie odnaleziono definicji dla rozdziału o podanym identyfikatorze (id=[' + id + ']).');
		}

		const dirOpf: string = this.getZipDir(epubInfo.opfPath); // względem tej ściezki będą ustalane ścieżki dla poszczególnych rozdziałów, separatorem jest "/" niezależnie od platformy
		const fileName: string = this.zipPathJoin(dirOpf, item.href);
		const entry: JSZipObject | null = zip.file(fileName);
		if (!entry) {
			throw new Error('Nie można odczytać treści rozdziału "' + id + '" (ścieżka [' + fileName + '], ścieżka względna [' + item.href + ']).');
		}
		let html: string = await entry.async('string');
		html = await this.cleanupHtml(epubInfo, zip, fileName, html);

		//console.log(new Date().toISOString(), 'EpubReader.getChapterById(): end');

		return html;
	}

	private async cleanupHtml(epubInfo: IEpubInfo, zip: JSZip, fileName: string, html: string): Promise<string> {
		//console.log(new Date().toISOString(), 'EpubReader.cleanupHtml(): start');

		//console.log(new Date().toISOString(), 'EpubReader.cleanupHtml(): html=[' + html + ']');

		const opfDir: string = this.getZipDir(epubInfo.opfPath);

		const $: CheerioAPI = cheerio.load(html, { xmlMode: true });
		$('head link').remove();
		$('script').remove();

		// przejdź przez wszystkie elementy
		$('*').each((_: number, el: AnyNode): void => {
			if (!isTag(el)) {
				return;
			}
			const attribs = el.attribs;
			if (!attribs) {
				return;
			}

			// usuń atrybut class
			const attrClass: string = $(el).attr('class') ?? '';
			if (attrClass !== '') {
				$(el).removeAttr(attrClass);
			}

			// usuń atrybuty definiujące zdarzenia (onclick, onmouseover, itp.)
			for (const attrName of Object.keys(attribs)) {
				if (attrName.toLowerCase().startsWith('on')) {
					$(el).removeAttr(attrName);
				}
			}
		});

		// przejdź przez wszystkie elementy <img> które mają atrybut src (za pomocą for ze względu na użycie await)
		const elementsImg: AnyNode[] = $('img').toArray();
		for (const el of elementsImg) {
			if (!isTag(el)) {
				continue;
			}

			const src: string = $(el).attr('src') ?? '';
			if (src !== '') {
				// podmienienie wartości atrybutu src

				// ścieżka w atrybucie src jest względem lokalizacji pliku HTML
				// więc by odnaleźć faktyczną ścieżkę należy przejść na ścieżkę względem
				// lokalizacji pliku OPF bo elementy manifest/items mają ścieżki określone
				// względem lokalizacji pliku OPF
				let pathRelativToHtml: string = this.zipPathJoin(this.getZipDir(fileName), src);
				let pathRelativToOpf: string = pathRelativToHtml.startsWith(opfDir) ? pathRelativToHtml.slice(opfDir.length) : pathRelativToHtml;

				let newSrc: string = '';
				// czy ścieżka z atrybutu src znajduje się wśród elementów /manifest/item
				const item: IOpfManifestItem_2_0 | undefined = epubInfo.opfPackage.manifest.items.find((item: IOpfManifestItem_2_0): boolean => item.href === pathRelativToOpf);
				if (item) {
					// podmiana ścieżki do grafiiki z atrybutu src na Base64 z danymi grafiki
					const imagePath: string = this.zipPathJoin(this.getZipDir(fileName), src);
					const imageExt: string | undefined= imagePath.split('.').pop()?.toLowerCase();
					const entry: JSZipObject | null = zip.file(imagePath);
					if (!entry) {
						throw new Error('Nie można odczytać zasobu (ścieżka pliku [' + fileName + '], ścieżka do zasobu [' + imagePath + ']).');
					}
					const buffer: Buffer = await entry.async('nodebuffer');

					newSrc = 'data:image/' + imageExt + ';base64,' + buffer.toString('base64');
				} else {
					// ścieżki nie znaleziono wśród elementów /manifest/item więc ją czyścimy
					newSrc = 'data:,';
				}
				$(el).attr('src', newSrc);
			}
		}

		// przejdź przez wszystkie elementy które mają atrybut href (za pomocą for ze względu na użycie await)
		const elements: AnyNode[] = $('*').toArray();
		for (const el of elements) {
			if (!isTag(el)) {
				continue;
			}

			const href: string = $(el).attr('href') ?? '';
			if (href !== '') {
				// podmienienie wartości atrybutu href

				// TODO: analiza linku, sprawdzenie czy dotyczy ściezki w ramach archiwum czy prowadzi na zewnętrznych zasobów (http/mail itp.)

				let newHref: string = href;

				$(el).attr('data-link', newHref);
				$(el).removeAttr('href');
			}
		}

		// zostanie zwrócona tylko zawartość tagu <body> (bez tego tagu)
		const res: string = $('body').html() ?? '';

		//console.log(new Date().toISOString(), 'EpubReader.cleanupHtml(): end');

		return res;
	}

	private async parseMimetype(zip: JSZip): Promise<void> {
		//console.log(new Date().toISOString(), 'EpubReader.checkMimetype(): start');

		const fileName: string = 'mimetype';

		const entry: JSZipObject | null = zip.file(fileName);
		if (!entry) {
			throw new Error('Plik nie jest poprawnym plikiem w formacie EPUB (brak ' + fileName + ').');
		}
		const content: string = await entry.async('string');
		if (content.trim() !== 'application/epub+zip') {
			throw new Error('Plik nie jest poprawnym plikiem w formacie EPUB (brak ' + fileName + ').');
		}

		//console.log(new Date().toISOString(), 'EpubReader.checkMimetype(): end');
	}

	private async parseContainerXml(zip: JSZip, xmlParser: Parser): Promise<string> {
		//console.log(new Date().toISOString(), 'EpubReader.parseContainerXml(): start');

		const fileName: string = 'META-INF/container.xml';

		const entry: JSZipObject | null = zip.file(fileName);
		if (!entry) {
			throw new Error('Plik nie jest poprawnym plikiem w formacie EPUB (brak ' + fileName + ').');
		}
		const content: string = await entry.async('string');
		const raw: any = await xmlParser.parseStringPromise(content);
		const opfPath: string = raw.rootfiles?.rootfile?.$?.['full-path'] ?? '';
		if (opfPath === '') {
			throw new Error('Plik nie jest poprawnym plikiem w formacie EPUB (nie udało się ustalić lokalizacji OPF).');
		}

		//console.log(new Date().toISOString(), 'EpubReader.parseContainerXml(): end');

		return opfPath;
	}

	private async parseOpf(zip: JSZip, xmlParser: Parser, opfPath: string): Promise<IOpfPackage_2_0 | IOpfPackage_3_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseOpf(): start');

		let res: IOpfPackage_2_0 | IOpfPackage_3_0 | null = null;

		const entry: JSZipObject | null = zip.file(opfPath);
		if (!entry) {
			throw new Error('Plik nie jest poprawnym plikiem w formacie EPUB (brak ' + opfPath + ').');
		}
		const content: string = await entry.async('string');
		const raw: any = await xmlParser.parseStringPromise(content);

		const version: string = raw.$.version;
		if (version === '2.0') {
			const metadata: IOpfMetadata_2_0 = await this.parseOpfMetadata_2_0(opfPath, raw);
			const manifest: IOpfManifest_2_0 = await this.parseOpfManifest_2_0(raw);
			const spine: IOpfSpine_2_0 = await this.parseOpfSpine_2_0(raw);

			res = {
				version,
				metadata: metadata!,
				manifest: manifest!,
				spine: spine!
			};
		} else if (version === '3.0') {
			const metadata: IOpfMetadata_3_0 = await this.parseOpfMetadata_3_0(opfPath, raw);
			const manifest: IOpfManifest_3_0 = await this.parseOpfManifest_3_0(raw);
			const spine: IOpfSpine_3_0 = await this.parseOpfSpine_3_0(raw);

			res = {
				version,
				metadata: metadata!,
				manifest: manifest!,
				spine: spine!
			};
		} else {
			throw new Error('Brak obsługi dla OPF w tej wersji (wersja ' + raw.$.version + ').');
		}

		//console.log(new Date().toISOString(), 'EpubReader.parseOpf(): end');

		return res;
	}

	private getNcxFilePath(opfPackage: IOpfPackage_2_0 | IOpfPackage_3_0, opfPath: string): string {
		let ncxPath: string | undefined = opfPackage.manifest.items.find(item => item.id === opfPackage.spine.toc)?.href;
		if (ncxPath === undefined || ncxPath === '') {
			ncxPath = '';
		} else {
			ncxPath = this.zipPathJoin(this.getZipDir(opfPath), ncxPath);
		}

		return ncxPath;
	}

	private async parseNcx(zip: JSZip, xmlParser: Parser, ncxPath: string): Promise<INcxPackage_2_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseNcx(): start');

		const entry: JSZipObject | null = zip.file(ncxPath);
		if (!entry) {
			throw new Error('Plik nie jest poprawnym plikiem w formacie EPUB (brak ' + ncxPath + ').');
		}
		const content: string = await entry.async('string');
		const raw: any = await xmlParser.parseStringPromise(content);

		const version: string = raw.$.version;
		const docTitleText: string = raw.docTitle.text;
		const navMapPoints = raw.navMap?.navPoint.map((item: any) => {
			return {
				id: item.$.id,
				playOrder: item.$.playOrder,
				navLabel: {
					text: item.navLabel.text,
					src: item.content.$.src
				}
			}
		});

		//console.log(new Date().toISOString(), 'EpubReader.parseNcx(): end');

		return {
			version,
			docTitle: {
				text: docTitleText
			},
			navMap: {
				navPoints: navMapPoints
			}
		};
	}

	private async parseOpfManifest_2_0(raw: any): Promise<IOpfManifest_2_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseOpfManifest(): start');

		const items: IOpfManifestItem_2_0[] = (raw.manifest?.item ?? []).map((item: any): IOpfManifestItem_2_0 => {
			return {
				id: item.$.id,
				href: item.$.href,
				mediaType: item.$['media-type']
			};
		});

		//console.log(new Date().toISOString(), 'EpubReader.parseOpfManifest(): end');

		return {
			items
		};
	}

	private async parseOpfManifest_3_0(raw: any): Promise<IOpfManifest_3_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseOpfManifest(): start');

		const items: IOpfManifestItem_3_0[] = (raw.manifest?.item ?? []).map((item: any): IOpfManifestItem_3_0 => {
			return {
				id: item.$.id,
				href: item.$.href,
				mediaType: item.$['media-type'],
				properties: item.$.properties ?? ''
			};
		});

		//console.log(new Date().toISOString(), 'EpubReader.parseOpfManifest(): end');

		return {
			items
		};
	}

	private async parseOpfSpine_2_0(raw: any): Promise<IOpfSpine_2_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseOpfSpine(): start');

		const toc: string = raw.spine?.$.toc ?? '';
		const itemrefs: IOpfSpineItemref_2_0[] = (raw.spine?.itemref ?? []).map((itemref: any): IOpfSpineItemref_2_0 => {
			return {
				idref: itemref.$.idref
			};
		});

		//console.log(new Date().toISOString(), 'EpubReader.parseOpfSpine(): end');

		return {
			toc,
			itemrefs
		};
	}

	private async parseOpfSpine_3_0(raw: any): Promise<IOpfSpine_3_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseOpfSpine(): start');

		const toc: string = raw.spine?.$.toc ?? '';
		const itemrefs: IOpfSpineItemref_3_0[] = (raw.spine?.itemref ?? []).map((itemref: any): IOpfSpineItemref_3_0 => {
			return {
				idref: itemref.$.idref,
				linear: itemref.$.linear ?? ''
			};
		});

		//console.log(new Date().toISOString(), 'EpubReader.parseOpfSpine(): end');

		return {
			toc,
			itemrefs
		};
	}

	private async parseOpfMetadata_2_0(opfPath: string, raw: any): Promise<IOpfMetadata_2_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseOpfMetadata(): start');

		const creator: string = raw.metadata?.['dc:creator']?._ ?? '';
		const publisher: string = raw.metadata?.['dc:publisher'] ?? '';
		const date: string = raw.metadata?.['dc:date']?._ ?? '';
		const language: string = raw.metadata?.['dc:language'] ?? '';
		const format: string = raw.metadata?.['dc:format'] ?? '';
		const title: string = raw.metadata?.['dc:title'] ?? '';
		const subject: string = raw.metadata?.['dc:subject'] ?? '';
		const description: string = raw.metadata?.['dc:description'] ?? '';
		const identifier: IOpfMetadataIdentifier_2_0 = {
			id: raw.metadata?.['dc:identifier']?.$?.id ?? '',
			value: raw.metadata?.['dc:identifier']?._ ?? '',
			scheme: raw.metadata?.['dc:identifier']?.$?.['opf:scheme'] ?? ''
		};
		const rights: string[] = raw.metadata?.['dc:rights'] ?? [];
		const meta: IOpfMetadataMeta_2_0[] = raw.metadata?.meta.map((item: any): IOpfMetadataMeta_2_0 => {
			return {
				name: item.$.name,
				content: item.$.content
			};
		});

		//console.log(new Date().toISOString(), 'EpubReader.parseOpfMetadata(): end');

		return {
			creator,
			publisher,
			date,
			language,
			format,
			title,
			subject,
			description,
			identifier,
			rights,
			meta
		};
	}

	private async parseOpfMetadata_3_0(opfPath: string, raw: any): Promise<IOpfMetadata_3_0> {
		//console.log(new Date().toISOString(), 'EpubReader.parseOpfMetadata(): start');

		const creator: string = raw.metadata?.['dc:creator']?._ ?? '';
		const publisher: string = raw.metadata?.['dc:publisher'] ?? '';
		const language: string = raw.metadata?.['dc:language'] ?? '';
		const title: string = raw.metadata?.['dc:title'] ?? '';
		const identifier: IOpfMetadataIdentifier_3_0 = {
			id: raw.metadata?.['dc:identifier']?.$?.id ?? '',
			value: raw.metadata?.['dc:identifier']?._ ?? '',
			scheme: raw.metadata?.['dc:identifier']?.$?.['opf:scheme'] ?? ''
		};
		const rights: string[] = raw.metadata?.['dc:rights'] ?? [];
		const meta: IOpfMetadataMeta_3_0[] = raw.metadata?.meta.map((item: any): IOpfMetadataMeta_3_0 => {
			return {
				name: item.$.name ?? '',
				property: item.$.property ?? '',
				content: item.$.content ?? '',
				value: item._ ?? ''
			};
		});

		//console.log(new Date().toISOString(), 'EpubReader.parseOpfMetadata(): end');

		return {
			creator,
			publisher,
			language,
			title,
			identifier,
			rights,
			meta
		};
	}

	private getZipDir(path: string): string {
		let res = '';
		const pos: number = path.lastIndexOf('/');
		if (pos >= 0) {
			res = path.substring(0, pos + 1);
		}

		return res;
	}

	private zipPathJoin(...args: string[]): string {
		return this.zipPathNormalize(args.join('/'));
	}

	private zipPathNormalize(path: string): string {
		const parts: string[] = path.split('/');
		const stack: string[] = [];

		for (const part of parts) {
			if (part === '' || part === '.') {
				continue;
			} else if (part === '..') {
				stack.pop();
			} else {
				stack.push(part);
			}
		}

		return stack.join('/');
	}
}

export const epubReader = new EpubReader();
