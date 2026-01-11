import * as fs from 'fs';

export interface IMobiInfo {

}

interface IMobiOffset {
	offset: number;
}

interface IMobiPdb {
	name: string;
	attributes: number;
	version: number;
	creationDate: number;
	modificationDate: number;
	lastBackupDate: number;
	modificationNumber: number;
	appInfoId: number;
	sortInfoId: number;
	type: string;
	creator: string;
	uniqueIdSeed: number;
	nextRecordListId: number;
	numberOfRecords: number;
}

interface IMobiRecordInfo {
	offset: number;
	attributes: number;
	uniqueId: number;
}

class MobiReader {
	constructor() {
	}

	public async process(filePath: string): Promise<IMobiInfo> {
		console.log(new Date().toISOString(), 'MobiReader.process(): start');
		
		const buffer: Buffer = await fs.promises.readFile(filePath);
		const mobiOffset: IMobiOffset = { offset: 0 };
		//console.log(new Date().toISOString(), `MobiReader.process(): mobiOffset=[${mobiOffset.offset}]`);
		const mobiPdb: IMobiPdb = this.readPdb(buffer, mobiOffset);
		//console.log(new Date().toISOString(), `MobiReader.process(): mobiOffset=[${mobiOffset.offset}]`);
		const mobiRecordsInfo: IMobiRecordInfo[] = this.readRecordsInfo(buffer, mobiPdb, mobiOffset);
		//console.log(new Date().toISOString(), `MobiReader.process(): mobiOffset=[${mobiOffset.offset}]`);

		console.log(`mobiPdb=\r\n${JSON.stringify(mobiPdb, null, 4)}`);
		console.log(`mobiRecordsInfo[0]=\r\n${JSON.stringify(mobiRecordsInfo[0], null, 4)}`);
		// TODO: >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

		console.log(new Date().toISOString(), 'MobiReader.process(): end');

		return {
		};
	}

	private readPdb(buffer: Buffer, mobiOffset: IMobiOffset): IMobiPdb {
		console.log(new Date().toISOString(), 'MobiReader.readPdb(): start');

		const mobiPdb: IMobiPdb = {
			name:               this.getString(buffer, mobiOffset, 32).replace(/\u0000/g, ''),
			attributes:         this.getUint16(buffer, mobiOffset),
			version:            this.getUint16(buffer, mobiOffset),
			creationDate:       this.getUint32(buffer, mobiOffset),
			modificationDate:   this.getUint32(buffer, mobiOffset),
			lastBackupDate:     this.getUint32(buffer, mobiOffset),
			modificationNumber: this.getUint32(buffer, mobiOffset),
			appInfoId:          this.getUint32(buffer, mobiOffset),
			sortInfoId:         this.getUint32(buffer, mobiOffset),
			type:               this.getString(buffer, mobiOffset, 4),
			creator:            this.getString(buffer, mobiOffset, 4),
			uniqueIdSeed:       this.getUint32(buffer, mobiOffset),
			nextRecordListId:   this.getUint32(buffer, mobiOffset),
			numberOfRecords:    this.getUint16(buffer, mobiOffset)
		};

		console.log(new Date().toISOString(), 'MobiReader.readPdb(): end');

		return mobiPdb;
	}

	private readRecordsInfo(buffer: Buffer, mobiPdb: IMobiPdb, mobiOffset: IMobiOffset): IMobiRecordInfo[] {
		console.log(new Date().toISOString(), 'MobiReader.readRecordsInfo(): start');

		const lst: IMobiRecordInfo[] = [];
		for (let i = 0; i < mobiPdb.numberOfRecords; i++) {
			const recordInfo: IMobiRecordInfo = {
				offset:     this.getUint32(buffer, mobiOffset),
				attributes: this.getUint8(buffer, mobiOffset),
				uniqueId:   this.getUint32Subarray(buffer, mobiOffset, 3) // trzy bajty uzupełnione do czterech bajtów
			};
			lst.push(recordInfo);
		}
	
		console.log(new Date().toISOString(), 'MobiReader.readRecordsInfo(): end');

		return lst;
	}

	private getString(buffer: Buffer, mobiOffset: IMobiOffset, length: number): string {
		const res: string = buffer.subarray(mobiOffset.offset, mobiOffset.offset + length).toString('utf-8');

		mobiOffset.offset = mobiOffset.offset + length;

		return res;
	}

	private getUint8(buffer: Buffer, mobiOffset: IMobiOffset): number {
		const b1: number = buffer.readUInt8(mobiOffset.offset + 0);

		mobiOffset.offset = mobiOffset.offset + 1;

		return b1;
	}

	private getUint16(buffer: Buffer, mobiOffset: IMobiOffset): number {
		const b1: number = buffer.readUInt8(mobiOffset.offset + 0);
		const b2: number = buffer.readUInt8(mobiOffset.offset + 1);

		mobiOffset.offset = mobiOffset.offset + 2;

		return (b1 << 8 | b2);
	}

	private getUint32(buffer: Buffer, mobiOffset: IMobiOffset): number {
		const b1: number = buffer.readUInt8(mobiOffset.offset + 0);
		const b2: number = buffer.readUInt8(mobiOffset.offset + 1);
		const b3: number = buffer.readUInt8(mobiOffset.offset + 2);
		const b4: number = buffer.readUInt8(mobiOffset.offset + 3);

		mobiOffset.offset = mobiOffset.offset + 4;

		return (b1 << 24 | b2 << 16 | b3 << 8 | b4);
	}

	private getUint32Subarray(buffer: Buffer, mobiOffset: IMobiOffset, length: number) {
		const subarray: Buffer = buffer.subarray(mobiOffset.offset, mobiOffset.offset + length);
		const b1: number = 0;
		const b2: number = subarray.readUInt8(0);
		const b3: number = subarray.readUInt8(1);
		const b4: number = subarray.readUInt8(2);

		mobiOffset.offset = mobiOffset.offset + length;

		return (b1 << 24 | b2 << 16 | b3 << 8 | b4);
	}
}

export const mobiReader = new MobiReader();
