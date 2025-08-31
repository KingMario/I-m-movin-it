// Minimal IndexedDB helper to persist image base64 strings.
// Stores base64-encoded image data under a key in an object store named 'files'.
export async function saveFile(key: string, base64: string | null) {
  return new Promise<void>((resolve, reject) => {
    const req = indexedDB.open('mv_files', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files');
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('files', 'readwrite');
      const store = tx.objectStore('files');
      const op = base64 === null ? store.delete(key) : store.put(base64, key);
      op.onsuccess = () => {
        db.close();
        resolve();
      };
      op.onerror = (e) => {
        db.close();
        reject(e);
      };
    };
    req.onerror = (e) => reject(e);
  });
}

export async function getFile(key: string) {
  return new Promise<string | null>((resolve, reject) => {
    const req = indexedDB.open('mv_files', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files');
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('files', 'readonly');
      const store = tx.objectStore('files');
      const getReq = store.get(key);
      getReq.onsuccess = () => {
        db.close();
        resolve(getReq.result ?? null);
      };
      getReq.onerror = (e) => {
        db.close();
        reject(e);
      };
    };
    req.onerror = (e) => reject(e);
  });
}
