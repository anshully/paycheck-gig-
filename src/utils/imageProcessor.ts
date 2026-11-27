/**
 * Client-side Image Processing Utility
 * Automatically resizes uploaded images on an HTML5 canvas to max 1000px width
 * and JPEG quality 0.72, converting to base64 before sending.
 */

export interface ProcessedImageResult {
  base64: string;
  dataUrl: string;
  mimeType: string;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
  fileName: string;
}

export async function processScreenshotImage(file: File): Promise<ProcessedImageResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1000;
          let targetWidth = img.width;
          let targetHeight = img.height;

          if (img.width > maxDim) {
            targetWidth = maxDim;
            targetHeight = Math.round((img.height * maxDim) / img.width);
          }

          const canvas = document.createElement('canvas');
          canvas.width = targetWidth;
          canvas.height = targetHeight;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Failed to obtain 2D canvas context'));
            return;
          }

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Clear & render image
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          // Export as JPEG at quality 0.72
          const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
          const base64Data = dataUrl.split(',')[1] || '';

          // Approximate compressed size in bytes from base64 length
          const compressedSize = Math.round((base64Data.length * 3) / 4);

          resolve({
            base64: base64Data,
            dataUrl,
            mimeType: 'image/jpeg',
            width: targetWidth,
            height: targetHeight,
            originalSize: file.size,
            compressedSize,
            fileName: file.name
          });
        } catch (err) {
          reject(err);
        }
      };

      img.onerror = () => {
        reject(new Error('Failed to load image into memory'));
      };

      if (e.target?.result) {
        img.src = e.target.result as string;
      } else {
        reject(new Error('FileReader returned empty result'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Could not read uploaded image file'));
    };

    reader.readAsDataURL(file);
  });
}
