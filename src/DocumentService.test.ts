import * as fs from "fs";
import * as path from "path";
import { DocumentService } from "./DocumentService";
import { StorageType, Permission } from "./types";

describe("DocumentService", () => {
  let service: DocumentService;
  const coldDir = path.join(__dirname, "../tmp-test-cold");

  beforeEach(() => {
    service = new DocumentService();
    if (!fs.existsSync(coldDir)) {
      fs.mkdirSync(coldDir, { recursive: true });
    }
  });

  afterEach(() => {
    if (fs.existsSync(coldDir)) {
      fs.readdirSync(coldDir).forEach((f) =>
        fs.unlinkSync(path.join(coldDir, f))
      );
      fs.rmdirSync(coldDir);
    }
  });

  describe("createDocument", () => {
    it("should create a HOT document and return its metadata", () => {
      const meta = service.createDocument("hello", "doc-1", "alice", StorageType.HOT);

      expect(meta.id).toBe("doc-1");
      expect(meta.body).toBe("hello");
      expect(meta.storageType).toBe(StorageType.HOT);
      expect(meta.ownerId).toBe("alice");
    });

    it("should create a COLD document with a file path", () => {
      const filePath = path.join(coldDir, "doc-cold.txt");
      const meta = service.createDocument("cold body", "doc-2", "alice", StorageType.COLD, filePath);

      expect(meta.id).toBe("doc-2");
      expect(meta.storageType).toBe(StorageType.COLD);
      expect(meta.path).toBe(filePath);
    });
  });

  describe("readDocument", () => {
    it("should allow the owner to read their document", () => {
      service.createDocument("secret", "doc-1", "alice", StorageType.HOT);
      const body = service.readDocument("doc-1", "alice");
      expect(body).toBe("secret");
    });
  });

  describe("editDocument", () => {
    it("should allow the owner to edit their document", () => {
      service.createDocument("original", "doc-1", "alice", StorageType.HOT);
      const updated = service.editDocument("doc-1", "alice", "edited");

      expect(updated.body).toBe("edited");
      expect(service.readDocument("doc-1", "alice")).toBe("edited");
    });
  });

  describe("deleteDocument", () => {
    it("should allow the owner to delete their document", () => {
      service.createDocument("bye", "doc-1", "alice", StorageType.HOT);
      service.deleteDocument("doc-1", "alice");

      expect(() => service.readDocument("doc-1", "alice")).toThrow();
    });

    it("should reject deletion by a non-owner", () => {
      service.createDocument("bye", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.EDIT);

      expect(() => service.deleteDocument("doc-1", "bob")).toThrow();
      // document should still be readable by owner
      expect(service.readDocument("doc-1", "alice")).toBe("bye");
    });
  });

  describe("grantAccess", () => {
    it("should grant READ access so another user can read", () => {
      service.createDocument("shared", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.READ);

      expect(service.readDocument("doc-1", "bob")).toBe("shared");
    });

    it("should grant EDIT access (which also grants READ)", () => {
      service.createDocument("editable", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.EDIT);

      expect(service.readDocument("doc-1", "bob")).toBe("editable");
      const updated = service.editDocument("doc-1", "bob", "bob was here");
      expect(updated.body).toBe("bob was here");
    });

    it("should reject grant from a non-owner", () => {
      service.createDocument("secret", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.READ);

      // bob is not the owner, so granting to charlie should fail
      expect(() => service.grantAccess("doc-1", "bob", "charlie", Permission.READ)).toThrow();
    });

    it("should allow granting access to multiple users", () => {
      service.createDocument("team doc", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.READ);
      service.grantAccess("doc-1", "alice", "charlie", Permission.EDIT);

      expect(service.readDocument("doc-1", "bob")).toBe("team doc");
      expect(service.readDocument("doc-1", "charlie")).toBe("team doc");
      const updated = service.editDocument("doc-1", "charlie", "charlie edit");
      expect(updated.body).toBe("charlie edit");
    });
  });

  describe("revokeAccess", () => {
    it("should revoke READ access from a user", () => {
      service.createDocument("shared", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.READ);
      expect(service.readDocument("doc-1", "bob")).toBe("shared");

      service.revokeAccess("doc-1", "alice", "bob", Permission.READ);
      expect(() => service.readDocument("doc-1", "bob")).toThrow();
    });

    it("should revoke EDIT access but keep READ if granted separately", () => {
      service.createDocument("shared", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.EDIT);

      service.revokeAccess("doc-1", "alice", "bob", Permission.EDIT);

      // bob should still be able to read (EDIT grant added READ too)
      expect(service.readDocument("doc-1", "bob")).toBe("shared");
      // but editing should fail
      expect(() => service.editDocument("doc-1", "bob", "nope")).toThrow();
    });

    it("should reject revoke from a non-owner", () => {
      service.createDocument("shared", "doc-1", "alice", StorageType.HOT);
      service.grantAccess("doc-1", "alice", "bob", Permission.READ);

      expect(() => service.revokeAccess("doc-1", "bob", "bob", Permission.READ)).toThrow();
    });
  });

  describe("moveDocument", () => {
    it("should move a document from HOT to COLD", () => {
      service.createDocument("moveme", "doc-1", "alice", StorageType.HOT);
      const filePath = path.join(coldDir, "doc-1.txt");
      const moved = service.moveDocument("doc-1", "alice", StorageType.COLD, filePath);

      expect(moved.storageType).toBe(StorageType.COLD);
      expect(moved.path).toBe(filePath);
      expect(service.readDocument("doc-1", "alice")).toBe("moveme");
    });

    it("should move a document from COLD to HOT", () => {
      const filePath = path.join(coldDir, "doc-2.txt");
      service.createDocument("coldstart", "doc-2", "alice", StorageType.COLD, filePath);
      const moved = service.moveDocument("doc-2", "alice", StorageType.HOT);

      expect(moved.storageType).toBe(StorageType.HOT);
      expect(service.readDocument("doc-2", "alice")).toBe("coldstart");
    });
  });
});
