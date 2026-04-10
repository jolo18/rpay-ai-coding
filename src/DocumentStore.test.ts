import * as fs from "fs";
import * as path from "path";
import { DocumentStore } from "./DocumentStore";
import { StorageType, DocumentStoreObject } from "./types";

describe("DocumentStore", () => {
  let store: DocumentStore;
  const coldDir = path.join(__dirname, "../tmp-test-cold");

  beforeEach(() => {
    store = new DocumentStore();
    if (!fs.existsSync(coldDir)) {
      fs.mkdirSync(coldDir, { recursive: true });
    }
  });

  afterEach(() => {
    // clean up cold storage files
    if (fs.existsSync(coldDir)) {
      fs.readdirSync(coldDir).forEach((f) =>
        fs.unlinkSync(path.join(coldDir, f))
      );
      fs.rmdirSync(coldDir);
    }
  });

  describe("write + read (HOT)", () => {
    it("should write and read a document from hot storage", () => {
      const obj = store.write("doc-1", "hello world", StorageType.HOT);

      expect(obj.docId).toBe("doc-1");
      expect(obj.storageType).toBe(StorageType.HOT);

      const body = store.read(obj);
      expect(body).toBe("hello world");
    });
  });

  describe("write + read (COLD)", () => {
    it("should write and read a document from cold storage", () => {
      const filePath = path.join(coldDir, "doc-1.txt");
      const obj = store.write("doc-1", "cold content", StorageType.COLD, filePath);

      expect(obj.docId).toBe("doc-1");
      expect(obj.storageType).toBe(StorageType.COLD);
      expect(obj.path).toBe(filePath);
      expect(fs.existsSync(filePath)).toBe(true);

      const body = store.read(obj);
      expect(body).toBe("cold content");
    });
  });

  describe("delete (HOT)", () => {
    it("should delete a document from hot storage", () => {
      const obj = store.write("doc-1", "to delete", StorageType.HOT);
      store.delete(obj);

      expect(() => store.read(obj)).toThrow();
    });
  });

  describe("delete (COLD)", () => {
    it("should delete a document from cold storage", () => {
      const filePath = path.join(coldDir, "doc-del.txt");
      const obj = store.write("doc-del", "to delete", StorageType.COLD, filePath);
      store.delete(obj);

      expect(fs.existsSync(filePath)).toBe(false);
    });
  });

  describe("move", () => {
    it("should move a document from HOT to COLD", () => {
      const obj = store.write("doc-m", "moving", StorageType.HOT);
      const filePath = path.join(coldDir, "doc-m.txt");
      const moved = store.move(obj, StorageType.COLD, filePath);

      expect(moved.storageType).toBe(StorageType.COLD);
      expect(moved.path).toBe(filePath);
      expect(store.read(moved)).toBe("moving");

      // old hot entry should be gone
      expect(() => store.read(obj)).toThrow();
    });

    it("should move a document from COLD to HOT", () => {
      const filePath = path.join(coldDir, "doc-m2.txt");
      const obj = store.write("doc-m2", "moving back", StorageType.COLD, filePath);
      const moved = store.move(obj, StorageType.HOT);

      expect(moved.storageType).toBe(StorageType.HOT);
      expect(store.read(moved)).toBe("moving back");

      // old cold file should be gone
      expect(fs.existsSync(filePath)).toBe(false);
    });
  });
});
