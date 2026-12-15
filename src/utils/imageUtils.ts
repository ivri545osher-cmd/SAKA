export interface CompressedImagePayload {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.85;

export async function compressImageFileToBase64(file: File): Promise<CompressedImagePayload> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('UNSUPPORTED_IMAGE_TYPE');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
      el.src = objectUrl;
    });

    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;
    if (!srcWidth || !srcHeight) {
      throw new Error('IMAGE_DECODE_FAILED');
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(srcWidth, srcHeight));
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('CANVAS_UNAVAILABLE');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const previewUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    const commaIdx = previewUrl.indexOf(',');
    const base64 = commaIdx >= 0 ? previewUrl.slice(commaIdx + 1) : previewUrl;

    return {
      base64,
      mimeType: 'image/jpeg',
      previewUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
