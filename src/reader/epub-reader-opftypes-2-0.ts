export interface IOpfPackage_2_0 {
	version: string;
	metadata: IOpfMetadata_2_0;
	manifest: IOpfManifest_2_0;
	spine: IOpfSpine_2_0;
}

export interface IOpfMetadata_2_0 {
	creator: string;
	publisher: string;
	date: string;
	language: string;
	format: string;
	title: string;
	subject: string;
	description: string;
	identifier: IOpfMetadataIdentifier_2_0;
	rights: string[];
	meta: IOpfMetadataMeta_2_0[];
}

export interface IOpfMetadataMeta_2_0 {
	name: string;
	content: string;
}

export interface IOpfMetadataIdentifier_2_0 {
	id: string;
	value: string;
	scheme: string;
}

export interface IOpfManifest_2_0 {
	items: IOpfManifestItem_2_0[];
}

export interface IOpfManifestItem_2_0 {
	id: string;
	href: string;
	mediaType: string;
}

export interface IOpfSpine_2_0 {
	toc: string;
	itemrefs: IOpfSpineItemref_2_0[];
}

export interface IOpfSpineItemref_2_0 {
	idref: string;
}
