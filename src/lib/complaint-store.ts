import { createRecord, expired, isComplaintRecord, type ComplaintRecord, type ComplaintSnapshot, type Mode } from "./complaint-history";

const storeName = "complaints";
const databaseName = "civicvoice-history";

export class StaleComplaint extends Error {}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    let blocked = false;
    request.onupgradeneeded = () => { request.result.createObjectStore(storeName, { keyPath: "id" }); };
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Local history upgrade is blocked"));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
  });
}

async function write<T>(operation: (store: IDBObjectStore, result: (value: T) => void, fail: (error: Error) => void) => void) {
  const db = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      let value: T;
      let failure: Error | undefined;
      const fail = (error: Error) => { failure = error; transaction.abort(); };
      transaction.oncomplete = () => resolve(value);
      transaction.onabort = () => reject(failure ?? transaction.error ?? new Error("Local history write aborted"));
      try { operation(transaction.objectStore(storeName), result => { value = result; }, fail); }
      catch (error) { fail(error instanceof Error ? error : new Error("Local history operation failed")); }
    });
  } finally {
    db.close();
  }
}

export function listComplaints(mode: Mode) {
  const now = Date.now();
  return write<ComplaintRecord[]>((store, result) => {
    const request = store.getAll();
    request.onsuccess = () => {
      const visible: ComplaintRecord[] = [];
      for (const record of request.result) {
        // Older schemas can still contain personal details past the retention limit.
        if (expired(record, now)) store.delete(record.id);
        else if (isComplaintRecord(record) && record.mode === mode) visible.push(record);
      }
      result(visible.sort((first, second) => second.updatedAt - first.updatedAt));
    };
  });
}

export async function saveNewComplaint(snapshot: ComplaintSnapshot, approved: boolean) {
  const record = createRecord(crypto.randomUUID(), snapshot, approved, Date.now());
  if (!isComplaintRecord(record) || (approved && record.status !== "ready")) throw new Error("Invalid local complaint");
  await write<void>((store, result) => { store.add(record); result(undefined); });
  return record;
}

export function changeSavedComplaint(previous: ComplaintRecord, next?: ComplaintRecord) {
  if (next && (!isComplaintRecord(next) || next.id !== previous.id || next.mode !== previous.mode ||
    next.revision !== previous.revision + 1)) return Promise.reject(new Error("Invalid local complaint revision"));
  return write<void>((store, result, fail) => {
    const request = store.get(previous.id);
    request.onsuccess = () => {
      const current: unknown = request.result;
      if (!isComplaintRecord(current) || current.revision !== previous.revision || current.mode !== previous.mode ||
        expired(current, Date.now())) {
        fail(new StaleComplaint());
        return;
      }
      if (next) store.put(next);
      else store.delete(previous.id);
      result(undefined);
    };
  });
}
