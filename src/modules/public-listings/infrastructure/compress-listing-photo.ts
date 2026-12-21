export async function compressListingPhoto(file: File, maxSize = 1600, quality = 0.8): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Sélectionnez uniquement des images.');

  const source = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('La photo n’a pas pu être lue.'));
    };
    image.src = url;
  });

  const scale = Math.min(1, maxSize / Math.max(source.naturalWidth, source.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('La compression photo n’est pas disponible dans ce navigateur.');
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}
