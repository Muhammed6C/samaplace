/**
 * Web Worker de compression photo client (< 150 Ko) pour signalements Android entrée de gamme.
 */
self.onmessage = async (event: MessageEvent<{ file: Blob; maxWidth?: number; quality?: number }>) => {
  const { file, maxWidth = 1024, quality = 0.7 } = event.data;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxWidth / bitmap.width);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      self.postMessage({ ok: false, error: 'CANVAS_UNAVAILABLE' });
      return;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    const compressed = await canvas.convertToBlob({ type: 'image/jpeg', quality });
    bitmap.close();
    self.postMessage({ ok: true, blob: compressed });
  } catch (err) {
    self.postMessage({ ok: false, error: err instanceof Error ? err.message : 'COMPRESSION_ERROR' });
  }
};
