type EventListener = (payload: any) => void;

export class EventEmitter {
	private listener: EventListener[];

	constructor() {
		this.listener = [];
	}

	public async emit(event: string, payload: any): Promise<void> {
		for (const listener of this.listener) {
			await listener(payload);
		}
	}

	public on(event: string, listener: EventListener): void {
		this.listener.push(listener);
	}
}
