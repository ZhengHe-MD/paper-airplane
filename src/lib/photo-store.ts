/**
 * Badge photos, kept in the visitor's browser (IndexedDB) — never uploaded anywhere.
 * Photos are downscaled JPEGs (≤ 640 px) so a full 220-badge wall stays small.
 */

const DB_NAME = 'paper-airplane';
const STORE = 'badge-photos';
const EMBEDS = 'badge-embeds';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      if (!req.result.objectStoreNames.contains(EMBEDS)) req.result.createObjectStore(EMBEDS);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest<T>,
  store: string = STORE,
): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const t = db.transaction(store, mode);
      const req = fn(t.objectStore(store));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function putPhoto(planeId: string, blob: Blob): Promise<void> {
  try {
    await tx('readwrite', (s) => s.put(blob, planeId));
  } catch {
    /* photo simply isn't kept */
  }
}

export async function getPhoto(planeId: string): Promise<Blob | null> {
  try {
    const b = await tx<Blob | undefined>('readonly', (s) => s.get(planeId) as IDBRequest<Blob | undefined>);
    return b instanceof Blob ? b : null;
  } catch {
    return null;
  }
}

export async function deletePhoto(planeId: string): Promise<void> {
  try {
    await tx('readwrite', (s) => s.delete(planeId));
    await tx('readwrite', (s) => s.delete(planeId), EMBEDS);
  } catch {
    /* ignore */
  }
}

export async function clearPhotos(): Promise<void> {
  try {
    await tx('readwrite', (s) => s.clear());
    await tx('readwrite', (s) => s.clear(), EMBEDS);
  } catch {
    /* ignore */
  }
}

/** Image embedding of a badge photo, used to spot the same shot reused for another badge. */
export async function putEmbedding(planeId: string, embedding: Float32Array): Promise<void> {
  try {
    await tx('readwrite', (s) => s.put(embedding, planeId), EMBEDS);
  } catch {
    /* ignore */
  }
}

export async function allEmbeddings(): Promise<[string, Float32Array][]> {
  try {
    const keys = await tx<IDBValidKey[]>('readonly', (s) => s.getAllKeys(), EMBEDS);
    const vals = await tx<unknown[]>('readonly', (s) => s.getAll(), EMBEDS);
    const out: [string, Float32Array][] = [];
    keys.forEach((k, i) => {
      const v = vals[i];
      if (typeof k === 'string' && v instanceof Float32Array) out.push([k, v]);
    });
    return out;
  } catch {
    return [];
  }
}

/** Decode a user-chosen image file and return a downscaled canvas (EXIF orientation respected). */
export async function decodeImage(file: Blob, maxSide = 640): Promise<HTMLCanvasElement> {
  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    bitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('无法读取这张图片'));
      img.src = URL.createObjectURL(file);
    });
  }
  const w = 'naturalWidth' in bitmap ? bitmap.naturalWidth : bitmap.width;
  const h = 'naturalHeight' in bitmap ? bitmap.naturalHeight : bitmap.height;
  const k = Math.min(1, maxSide / Math.max(w, h));
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w * k));
  cv.height = Math.max(1, Math.round(h * k));
  const ctx = cv.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, cv.width, cv.height);
  if ('close' in bitmap) bitmap.close();
  return cv;
}

export function canvasToJpeg(cv: HTMLCanvasElement, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) =>
    cv.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/jpeg', quality),
  );
}
