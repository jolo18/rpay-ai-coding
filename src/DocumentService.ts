import { StorageType, Permission, DocumentMeta, DocumentStoreObject } from "./types";
import { DocumentStore } from "./DocumentStore";

export class DocumentService {
  private readMap: Map<string, string[]> = new Map();
  private editMap: Map<string, string[]> = new Map();
  private documentStore: Map<string, DocumentStoreObject> = new Map();
  private documentMetaStore: Map<string, DocumentMeta> = new Map();
  private store: DocumentStore = new DocumentStore();

  createDocument(body: string, id: string, ownerId: string, storageType: StorageType, path?: string): DocumentMeta {
    const storeObj = this.store.write(id, body, storageType, path);
    this.documentStore.set(id, storeObj);

    const meta: DocumentMeta = { id, body, storageType, path, ownerId };
    this.documentMetaStore.set(id, meta);

    this.readMap.set(id, [ownerId]);
    this.editMap.set(id, [ownerId]);

    return meta;
  }

  readDocument(docId: string, userId: string): string {
    const readers = this.readMap.get(docId);
    if (!readers || !readers.includes(userId)) {
      throw new Error(`User ${userId} does not have read access to document ${docId}`);
    }

    const storeObj = this.documentStore.get(docId);
    if (!storeObj) {
      throw new Error(`Document ${docId} not found`);
    }

    return this.store.read(storeObj);
  }

  editDocument(docId: string, userId: string, newBody: string): DocumentMeta {
    const editors = this.editMap.get(docId);
    if (!editors || !editors.includes(userId)) {
      throw new Error(`User ${userId} does not have edit access to document ${docId}`);
    }

    const meta = this.documentMetaStore.get(docId);
    if (!meta) {
      throw new Error(`Document ${docId} not found`);
    }

    // update the document store directly as we are editing the document
    const oldStoreObj = this.documentStore.get(docId);
    if (oldStoreObj) {
      this.store.delete(oldStoreObj);
    }

    const newStoreObj = this.store.write(docId, newBody, meta.storageType, meta.path);
    this.documentStore.set(docId, newStoreObj);

    meta.body = newBody;
    this.documentMetaStore.set(docId, meta);

    return meta;
  }

  deleteDocument(docId: string, userId: string): void {
    const meta = this.documentMetaStore.get(docId);
    if (!meta) {
      throw new Error(`Document ${docId} not found`);
    }

    if (meta.ownerId !== userId) {
      throw new Error(`User ${userId} is not the owner of document ${docId}`);
    }

    const storeObj = this.documentStore.get(docId);
    if (storeObj) {
      this.store.delete(storeObj);
    }

    this.documentStore.delete(docId);
    this.documentMetaStore.delete(docId);
    this.readMap.delete(docId);
    this.editMap.delete(docId);
  }

  grantAccess(docId: string, ownerId: string, targetUserId: string, permission: Permission): void {
    const meta = this.documentMetaStore.get(docId);
    if (!meta) {
      throw new Error(`Document ${docId} not found`);
    }

    if (meta.ownerId !== ownerId) {
      throw new Error(`User ${ownerId} is not the owner of document ${docId}`);
    }

    const readers = this.readMap.get(docId) || [];
    if (!readers.includes(targetUserId)) {
      readers.push(targetUserId);
      this.readMap.set(docId, readers);
    }

    if (permission === Permission.EDIT) {
      const editors = this.editMap.get(docId) || [];
      if (!editors.includes(targetUserId)) {
        editors.push(targetUserId);
        this.editMap.set(docId, editors);
      }
    }
  }

  moveDocument(docId: string, userId: string, newStorageType: StorageType, newPath?: string): DocumentMeta {
    const editors = this.editMap.get(docId);
    if (!editors || !editors.includes(userId)) {
      throw new Error(`User ${userId} does not have edit access to document ${docId}`);
    }

    const storeObj = this.documentStore.get(docId);
    if (!storeObj) {
      throw new Error(`Document ${docId} not found`);
    }

    const newStoreObj = this.store.move(storeObj, newStorageType, newPath);
    this.documentStore.set(docId, newStoreObj);

    const meta = this.documentMetaStore.get(docId)!;
    meta.storageType = newStorageType;
    meta.path = newPath;

    return meta;
  }

  revokeAccess(docId: string, ownerId: string, targetUserId: string, permission: Permission): void {
    const meta = this.documentMetaStore.get(docId);
    if (!meta) {
      throw new Error(`Document ${docId} not found`);
    }

    if (meta.ownerId !== ownerId) {
      throw new Error(`User ${ownerId} is not the owner of document ${docId}`);
    }

    if (permission === Permission.EDIT) {
      const editors = this.editMap.get(docId) || [];
      this.editMap.set(docId, editors.filter((id) => id !== targetUserId));
    } else {
      const readers = this.readMap.get(docId) || [];
      this.readMap.set(docId, readers.filter((id) => id !== targetUserId));
      // revoking read also revokes edit
      const editors = this.editMap.get(docId) || [];
      this.editMap.set(docId, editors.filter((id) => id !== targetUserId));
    }
  }
}
