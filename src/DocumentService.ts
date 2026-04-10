import { StorageType, Permission, DocumentMeta, DocumentStoreObject } from "./types";
import { DocumentStore } from "./DocumentStore";

export class DocumentService {
  private readMap: Map<string, string[]> = new Map();
  private editMap: Map<string, string[]> = new Map();
  private documentStore: Map<string, DocumentStoreObject> = new Map();
  private documentMetaStore: Map<string, DocumentMeta> = new Map();
  private store: DocumentStore = new DocumentStore();

  createDocument(body: string, id: string, ownerId: string, storageType: StorageType, path?: string): DocumentMeta {
    throw new Error("Not implemented");
  }

  readDocument(docId: string, userId: string): string {
    throw new Error("Not implemented");
  }

  editDocument(docId: string, userId: string, newBody: string): DocumentMeta {
    throw new Error("Not implemented");
  }

  deleteDocument(docId: string, userId: string): void {
    throw new Error("Not implemented");
  }

  grantAccess(docId: string, ownerId: string, targetUserId: string, permission: Permission): void {
    throw new Error("Not implemented");
  }

  moveDocument(docId: string, userId: string, newStorageType: StorageType, newPath?: string): DocumentMeta {
    throw new Error("Not implemented");
  }

  revokeAccess(docId: string, ownerId: string, targetUserId: string, permission: Permission): void {
    throw new Error("Not implemented");
  }
}
