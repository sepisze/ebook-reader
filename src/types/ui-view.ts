export interface IUiView {
	getViewId(): string;
	renderView(): string;
	attacheEvents(): void;
	onShow(): void;
}
