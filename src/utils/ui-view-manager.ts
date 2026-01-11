import { IUiView } from "../types/ui-view";

export class UiViewManagerAbstract {
	public getClassName(): string {
		return 'UiViewManagerAbstract';
	}
}

export class UiViewManagerStack extends UiViewManagerAbstract {
	private stackView: IUiView[];

	constructor() {
		super();

		this.stackView = [];
	}

	public getClassName(): string {
		return 'UiViewManagerStack';
	}

	public pushView(uiView: IUiView): IUiView {
		this.stackView.push(uiView);
		return uiView;
	};
	
	public popView(): IUiView | undefined {
		return this.stackView.pop();
	};
	
	public getView(): IUiView | undefined {
		if (this.stackView.length > 0) {
			return this.stackView[this.stackView.length - 1];
		}
		return undefined;
	};
}

export class UiViewManagerPages extends UiViewManagerAbstract {
	private currentPage: IUiView | undefined;

	constructor() {
		super();

		this.currentPage = undefined;
	}

	public getClassName(): string {
		return 'UiViewManagerPages';
	}

	public setView(uiView: IUiView): IUiView {
		this.currentPage = uiView;
		return this.currentPage;
	}

	public getView(): IUiView | undefined {
		return this.currentPage;
	}
}
