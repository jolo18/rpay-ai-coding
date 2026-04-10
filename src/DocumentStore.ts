import * as fs from "fs";
import { StorageType, DocumentStoreObject } from "./types";

export class DocumentStore {
  private hotStore: Map<string, string> = new Map();

  write(docId: string, body: string, storageType: StorageType, path?: string): DocumentStoreObject {
    if (storageType === StorageType.COLD) {
      if (!path) {
        throw new Error("Path is required for COLD storage");
      }
      fs.writeFileSync(path, body, "utf-8");
      return { docId, storageType, path };
    }

    this.hotStore.set(docId, body);
    return { docId, storageType, data: body };
  }

  read(storeObj: DocumentStoreObject): string {
    if (storeObj.storageType === StorageType.COLD) {
      if (!storeObj.path) {
        throw new Error("Path is missing for COLD storage object");
      }
      return fs.readFileSync(storeObj.path, "utf-8");
    }

    const data = this.hotStore.get(storeObj.docId);
    if (data === undefined) {
      throw new Error(`Document ${storeObj.docId} not found in hot storage`);
    }
    return data;
  }

  // refactor and pass in meta data instead of storeObj
  delete(storeObj: DocumentStoreObject): void {
    if (storeObj.storageType === StorageType.COLD) {
      if (storeObj.path && fs.existsSync(storeObj.path)) {
        fs.unlinkSync(storeObj.path);
      }
      return;
    }

    this.hotStore.delete(storeObj.docId);
  }

  move(storeObj: DocumentStoreObject, newStorageType: StorageType, newPath?: string): DocumentStoreObject {
    const body = this.read(storeObj);
    const newObj = this.write(storeObj.docId, body, newStorageType, newPath);
    this.delete(storeObj);
    return newObj;
  }
}
