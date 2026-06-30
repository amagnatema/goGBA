import type { RomFile, SaveRecord } from "@/types/emulator";

const DB_NAME = "retropixel-local";
const DB_VERSION = 1;

type StoreName = "roms" | "saves" | "states" | "screenshots";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is unavailable in this browser."));
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("roms")) {
        const roms = db.createObjectStore("roms", { keyPath: "id" });
        roms.createIndex("lastPlayedAt", "lastPlayedAt");
      }

      if (!db.objectStoreNames.contains("saves")) {
        const saves = db.createObjectStore("saves", { keyPath: "id" });
        saves.createIndex("romId", "romId");
      }

      if (!db.objectStoreNames.contains("states")) {
        const states = db.createObjectStore("states", { keyPath: "id" });
        states.createIndex("romId", "romId");
        states.createIndex("slot", "slot");
      }

      if (!db.objectStoreNames.contains("screenshots")) {
        db.createObjectStore("screenshots", { keyPath: "id" });
      }
    };

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });

  return dbPromise;
}

async function transaction<T>(
  storeName: StoreName,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const request = run(store);
    let result: T | undefined;

    if (request) {
      request.onsuccess = () => {
        result = request.result;
      };
      request.onerror = () => reject(request.error);
    }

    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function saveRom(rom: RomFile): Promise<void> {
  await transaction("roms", "readwrite", (store) => store.put(rom));
}

export async function deleteRom(romId: string): Promise<void> {
  await transaction("roms", "readwrite", (store) => store.delete(romId));
}

export async function getRecentRoms(limit = 12): Promise<RomFile[]> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("roms", "readonly");
    const index = tx.objectStore("roms").index("lastPlayedAt");
    const request = index.openCursor(null, "prev");
    const roms: RomFile[] = [];

    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor || roms.length >= limit) {
        resolve(roms);
        return;
      }

      roms.push(cursor.value as RomFile);
      cursor.continue();
    };

    request.onerror = () => reject(request.error);
  });
}

export async function saveRecord(record: SaveRecord): Promise<void> {
  const storeName = record.kind === "state" ? "states" : "saves";
  await transaction(storeName, "readwrite", (store) => store.put(record));
}

export async function getSramSave(romId: string): Promise<SaveRecord | undefined> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("saves", "readonly");
    const index = tx.objectStore("saves").index("romId");
    const request = index.get(romId);

    request.onsuccess = () => resolve(request.result as SaveRecord | undefined);
    request.onerror = () => reject(request.error);
  });
}

export async function getStateSlots(romId: string): Promise<SaveRecord[]> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("states", "readonly");
    const index = tx.objectStore("states").index("romId");
    const request = index.getAll(romId);

    request.onsuccess = () => resolve(request.result as SaveRecord[]);
    request.onerror = () => reject(request.error);
  });
}
