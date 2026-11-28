/**
 * IndexedDB persistence with an in-memory fallback.
 *
 * Stores:
 *  - progress: lesson / exercise records, keyed by "kind:id"
 *  - drafts:   saved editor content, keyed by exercise id
 *  - activity: append-only activity log
 *  - kv:       small structured values (last route, schema version)
 */

import { setStorageMode } from "../core/status.js";
import { CURRENT_SCHEMA_VERSION, migrateProgressRecord } from "./migrations.js";

const DB_NAME = "hls";
const DB_VERSION = CURRENT_SCHEMA_VERSION;
const STORES = ["progress", "drafts", "activity", "kv"];

let database = null;
let mode = "idb";
let memoryActivityId = 1;

const memory = {
  progress: new Map(),
  drafts: new Map(),
  activity: [],
  kv: new Map(),
};

function clone(value) {
  if (value === undefined || value === null) return value;
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("progress")) {
        const progress = db.createObjectStore("progress", { keyPath: "key" });
        progress.createIndex("byKind", "kind", { unique: false });
        progress.createIndex("byUpdatedAt", "updatedAt", { unique: false });
      }

      if (!db.objectStoreNames.contains("drafts")) {
        const drafts = db.createObjectStore("drafts", { keyPath: "exerciseId" });
        drafts.createIndex("byUpdatedAt", "updatedAt", { unique: false });
      }

      if (!db.objectStoreNames.contains("activity")) {
        const activity = db.createObjectStore("activity", {
          keyPath: "entryId",
          autoIncrement: true,
        });
        activity.createIndex("byAt", "at", { unique: false });
      } else {
        // v1 used the domain id as the primary key, which prevented multiple
        // events for the same lesson/exercise. Recreate the activity log.
        const existing = request.transaction.objectStore("activity");
        if (existing.keyPath === "id") {
          db.deleteObjectStore("activity");
          const activity = db.createObjectStore("activity", {
            keyPath: "entryId",
            autoIncrement: true,
          });
          activity.createIndex("byAt", "at", { unique: false });
        }
      }

      if (!db.objectStoreNames.contains("kv")) {
        db.createObjectStore("kv", { keyPath: "key" });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        database = null;
      };
      resolve(db);
    };

    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("IndexedDB upgrade blocked"));
  });
}

export async function initDB() {
  if (!("indexedDB" in window)) {
    mode = "memory";
    setStorageMode(mode);
    return mode;
  }

  try {
    database = await openDatabase();
    mode = "idb";
    const schema = await dbGet("kv", "schemaVersion");
    const fromVersion = schema?.value ?? 1;
    if (fromVersion < DB_VERSION) {
      const records = await dbGetAll("progress");
      for (const record of records) {
        await dbPut("progress", migrateProgressRecord(record, fromVersion));
      }
      await dbPut("kv", { key: "schemaVersion", value: DB_VERSION });
    } else if (!schema) {
      await dbPut("kv", { key: "schemaVersion", value: DB_VERSION });
    }
  } catch (error) {
    console.warn("IndexedDB unavailable, falling back to memory:", error);
    database = null;
    mode = "memory";
  }

  setStorageMode(mode);
  return mode;
}

export function getStorageMode() {
  return mode;
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error("Transaction aborted"));
  });
}

export async function dbGet(store, key) {
  if (mode === "memory") return clone(memory[store]?.get(key));

  const read = database.transaction(store, "readonly");
  const result = await requestToPromise(read.objectStore(store).get(key));
  return result;
}

export async function dbGetAll(store) {
  if (mode === "memory") {
    if (store === "activity") return clone(memory.activity);
    return Array.from(memory[store]?.values() ?? [], clone);
  }

  const read = database.transaction(store, "readonly");
  return requestToPromise(read.objectStore(store).getAll());
}

export async function dbPut(store, value) {
  if (mode === "memory") {
    const key = store === "drafts" ? value.exerciseId : value.key;
    memory[store].set(key, clone(value));
    return value;
  }

  const transaction = database.transaction(store, "readwrite");
  transaction.objectStore(store).put(value);
  await transactionDone(transaction);
  return value;
}

export async function dbAdd(store, value) {
  if (mode === "memory") {
    const record = clone(value);
    record.entryId = memoryActivityId++;
    memory.activity.push(record);
    return record.entryId;
  }

  const transaction = database.transaction(store, "readwrite");
  const request = transaction.objectStore(store).add(value);
  const id = await requestToPromise(request);
  await transactionDone(transaction);
  return id;
}

export async function dbDelete(store, key) {
  if (mode === "memory") {
    memory[store]?.delete(key);
    return;
  }

  const transaction = database.transaction(store, "readwrite");
  transaction.objectStore(store).delete(key);
  await transactionDone(transaction);
}

export async function dbClear(store) {
  if (mode === "memory") {
    if (store === "activity") memory.activity = [];
    else memory[store]?.clear();
    return;
  }

  const transaction = database.transaction(store, "readwrite");
  transaction.objectStore(store).clear();
  await transactionDone(transaction);
}

export async function dbCount(store) {
  if (mode === "memory") {
    if (store === "activity") return memory.activity.length;
    return memory[store]?.size ?? 0;
  }

  const read = database.transaction(store, "readonly");
  return requestToPromise(read.objectStore(store).count());
}

export async function clearAllStores() {
  for (const store of STORES) {
    await dbClear(store);
  }

  if (mode === "memory") {
    memory.progress.clear();
    memory.drafts.clear();
    memory.activity = [];
    memory.kv.clear();
  }
}

export async function getKV(key, fallback = null) {
  const record = await dbGet("kv", key);
  return record ? record.value : fallback;
}

export async function setKV(key, value) {
  return dbPut("kv", { key, value });
}

export { STORES };
