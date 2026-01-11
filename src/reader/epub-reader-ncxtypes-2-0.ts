export interface INcxPackage_2_0 {
	version: string;
	docTitle: INcxPackageDocTitle_2_0;
	navMap: INcxPackageNavMap_2_0;
}

export interface INcxPackageDocTitle_2_0 {
	text: string;
}

export interface INcxPackageNavMap_2_0 {
	navPoints: INcxPackageNavPoint_2_0[];
}

export interface INcxPackageNavPoint_2_0 {
	id: string;
	playOrder: string;
	navLabel: INcxPackageNavLabel_2_0;
}

export interface INcxPackageNavLabel_2_0 {
	text: string;
	src: string;
}
