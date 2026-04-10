export enum StorageType {
  HOT = "HOT",
  COLD = "COLD",
}

export enum Permission {
  READ = "READ",
  EDIT = "EDIT",
}

export interface DocumentMeta {
  id: string;
  body: string;
  storageType: StorageType;
  path?: string;
  ownerId: string;
}

export interface DocumentStoreObject {
  docId: string;
  storageType: StorageType;
  data?: string;
  path?: string;
}

export interface User {
  id: string;
}
