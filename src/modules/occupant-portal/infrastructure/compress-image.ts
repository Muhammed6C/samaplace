/**
 * Allège une photo côté client avant l'envoi.
 * Réutilise le Web Worker existant ; bascule sur un canvas classique si les workers module manquent.
 */
export async function compressImageFile(file: File, maxWidth = 1024, quality = 0.7): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('NOT_AN_IMAGE');
  }
  try {
    const viaWorker = await compressWithWorker(file, maxWidth, quality);
    if (viaWorker.size > 0) return viaWorker;
  } catch {
    // Certains WebViews mobiles ne chargent pas les workers module : on continue sur le fil principal.
  }
  return compressOnMainThread(file, maxWidth, quality);
}

function compressWithWorker(file: Blob, maxWidth: number, quality: number): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('../../../shared/workers/image-compressor.worker.ts', import.meta.url), {
        type: 'module',
      });
    } catch (error) {
      reject(error);
      return;
    }

    const timer = window.setTimeout(() => {
      worker.terminate();
      reject(new Error('WORKER_TIMEOUT'));
    }, 8000);

    worker.onmessage = (event: MessageEvent<{ ok: boolean; blob?: Blob; error?: string }>) => {
      window.clearTimeout(timer);
      worker.terminate();
      if (event.data.ok && event.data.blob) resolve(event.data.blob);
      else reject(new Error(event.data.error ?? 'COMPRESSION_ERROR'));
    };
    worker.onerror = () => {
      window.clearTimeout(timer);
      worker.terminate();
      reject(new Error('WORKER_ERROR'));
    };
    worker.postMessage({ file, maxWidth, quality });
  });
}

async function compressOnMainThread(file: Blob, maxWidth: number, quality: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxWidth / bitmap.width);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('CANVAS_UNAVAILABLE');
    context.drawImage(bitmap, 0, 0, width, height);
    const compressed = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', quality);
    });
    if (!compressed) throw new Error('COMPRESSION_ERROR');
    return compressed;
  } finally {
    bitmap.close();
  }
}
