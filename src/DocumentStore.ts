import * as fs from "fs";
import { StorageType, DocumentStoreObject } from "./types";

export class DocumentStore {
  private hotStore: Map<string, string> = new Map();

  write(docId: string, body: string, storageType: StorageType, path?: string): DocumentStoreObject {
    throw new Error("Not implemented");
  }

  read(storeObj: DocumentStoreObject): string {
    throw new Error("Not implemented");
  }

  delete(storeObj: DocumentStoreObject): void {
    throw new Error("Not implemented");
  }

  move(storeObj: DocumentStoreObject, newStorageType: StorageType, newPath?: string): DocumentStoreObject {
    throw new Error("Not implemented");
  }
}
