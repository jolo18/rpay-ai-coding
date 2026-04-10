Problem Statement
Implement a Simple document Service:
- A document has string content.
- All documents are private when created only the user who creates the document has access for reading/editing the document by default.
- Only the owners of documents can grant {read/edit} access to other users. No user should be able to grant access for a document if he is not the creator of the document.
- Only the owner can delete a document.
- The Document can be stored in 2 types of storage: hot and cold storage, hot storage can be in memory and cold can be a file system. 
- The document can be moved between hot and cold storage.

- Entities
    - Documentmeta
        - id
        - body
        - storageType: HOT | COLD
        - path?: string
        - ownerId : string
    - Users
        - id
        - grant(docId, userId, permission)
    - DoucmentService
        - readMap  : <docId | userId>
        - editMap : <docId | userId>
        - documentStore  : <docId | DocumentStoreObject>
        - documentMetaStore  : <docId | DocumentMetaObject>
        - createDocument(body,id,storageType,path?)
        - readDocument(docId,userId)
        - editDocument(docId,userId)
        - deleteDocument(docId,userId)
- where to store docid vs userid
    - storing userids in document?
    - storing docIds in users?
    - having separate tables?
- DocumentStore
    - docId
    - storageType: HOT | COLD
    - data?: string
    - path?: string
 

