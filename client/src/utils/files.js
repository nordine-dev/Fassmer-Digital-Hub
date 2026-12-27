/** The content of a file as Base64, without the "data:" prefix. */
export const readFileBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const PHOTO_SIDE = 1600;
const PHOTO_BYTES = 300 * 1024;

/**
 * Shrinks a photo to a JPEG the server accepts, as Base64. Camera photos are several megabytes large.
 * Drawing it again also removes hidden details such as the place where it was taken.
 */
export async function preparePhoto(file) {
  const picture = await createImageBitmap(file);
  try {
    for (let side = PHOTO_SIDE; side >= 400; side /= 2) {
      const scale = Math.min(1, side / Math.max(picture.width, picture.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(picture.width * scale));
      canvas.height = Math.max(1, Math.round(picture.height * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#fff'; // JPEG has no transparency
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.7, 0.55]) {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
        if (blob && blob.size <= PHOTO_BYTES) return await readFileBase64(blob);
      }
    }
  } finally {
    picture.close();
  }
  throw new Error('The photo cannot be made small enough');
}

export function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
