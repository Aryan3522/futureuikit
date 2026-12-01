export interface ComponentCode {
 next?: string;
 react?: string;
 html?: string;
 css?: string;
}

export interface ComponentItem {
 id: number;
 title: string;
 type: string;
 slug: string;
 category: string;
 isNew?: boolean;
 heroImage?: string;
 previewImage?: string;
 previewVideo?: string;
 description: string;
 details: string[];
 codes: ComponentCode;
 usage: string[];
}

export interface RegistryFile {
 name: string;
 content: string;
 targetPath?: string;
}

export interface RegistryItem {
 name: string;
 type: string;
 description?: string;
 category?: string;
 tags?: string[];
 typeLabel?: string;
 details?: string[];
 usage?: string[];
 codeNext?: string;
 isNew?: boolean;
 dependencies?: string[];
 files: RegistryFile[];
}

export interface Registry {
 [key: string]: RegistryItem;
}

export interface ComponentCategoryItem {
 label: string;
 slug: string;
 component: React.ComponentType;
}

export interface RegistryCategoryCount {
 category: string;
 count: number;
}

export interface RegistryStats {
 registryCount: number;
 totalLibraryCount: number;
 premiumCount: number;
 iconsCount: number;
 colorThemesCount: number;
 categories: RegistryCategoryCount[];
}

export interface RegistryIndexComponent {
 slug: string;
 name: string;
 description?: string;
 category?: string;
 isNew?: boolean;
 dependencies?: string[];
 files: { name: string; targetPath?: string }[];
}

export interface RegistryIndexResponse {
 total: number;
 totalLibrary: number;
 premiumCount: number;
 iconsCount: number;
 colorThemesCount: number;
 categories: RegistryCategoryCount[];
 components: RegistryIndexComponent[];
}
