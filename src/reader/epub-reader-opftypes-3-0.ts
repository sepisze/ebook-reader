export interface IOpfPackage_3_0 {
	version: string;
	metadata: IOpfMetadata_3_0;
	manifest: IOpfManifest_3_0;
	spine: IOpfSpine_3_0;
}

export interface IOpfMetadata_3_0 {
	creator: string;
	publisher: string;
	language: string;
	title: string;
	identifier: IOpfMetadataIdentifier_3_0;
	rights: string[];
	meta: IOpfMetadataMeta_3_0[];
}

export interface IOpfMetadataMeta_3_0 {
	name: string;
	property: string;
	content: string;
	value: string;
}

export interface IOpfMetadataIdentifier_3_0 {
	id: string;
	value: string;
	scheme: string;
}

export interface IOpfManifest_3_0 {
	items: IOpfManifestItem_3_0[];
}

export interface IOpfManifestItem_3_0 {
	id: string;
	href: string;
	mediaType: string;
	properties: string;
}

export interface IOpfSpine_3_0 {
	toc: string;
	itemrefs: IOpfSpineItemref_3_0[];
}

export interface IOpfSpineItemref_3_0 {
	idref: string;
	linear: string;
}
