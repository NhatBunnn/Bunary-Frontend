const DEFAULT_MAX_BYTES_SKIP = 300 * 1024; // 300 KB

function loadHtmlImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else if (mimeType !== "image/jpeg") {
          // Fallback to JPEG if browser cannot encode WebP
          canvas.toBlob(
            (jpgBlob) =>
              jpgBlob
                ? resolve(jpgBlob)
                : reject(new Error("Không thể xử lý ảnh")),
            "image/jpeg",
            quality
          );
        } else {
          reject(new Error("Không thể xử lý ảnh"));
        }
      },
      mimeType,
      quality
    );
  });
}

function replaceExtension(filename, newExt) {
  const base = (filename || "image").replace(/\.[^/.]+$/, "");
  return `${base}.${newExt}`;
}

/**
 * Resizes and optimizes an image file on the client before uploading to the backend.
 * Uses high quality (0.92) so backend's final WebP encoding avoids double-compression artifacts.
 */
export async function processImageForUpload(
  file,
  {
    maxWidth = 1920,
    maxHeight = 1920,
    quality = 0.92,
    mimeType = "image/webp",
  } = {}
) {
  if (!file || !file.type?.startsWith("image/")) return file;
  if (file.type === "image/gif") return file;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;

    if (!srcW || !srcH) return file;

    const withinBounds = srcW <= maxWidth && srcH <= maxHeight;
    if (withinBounds && file.size <= DEFAULT_MAX_BYTES_SKIP) {
      return file;
    }

    const ratio = Math.min(maxWidth / srcW, maxHeight / srcH, 1);
    const targetW = Math.max(1, Math.round(srcW * ratio));
    const targetH = Math.max(1, Math.round(srcH * ratio));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await canvasToBlob(canvas, mimeType, quality);
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    return new File([blob], replaceExtension(file.name, ext), {
      type: blob.type,
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Crops an image source using normalized/pixel crop coordinates and outputs a resized File + dataURL preview.
 */
export async function cropImageToFile(
  imageSrc,
  cropRect,
  {
    outputWidth = 512,
    outputHeight = 512,
    quality = 0.92,
    mimeType = "image/webp",
    fileName = "avatar.webp",
  } = {}
) {
  const img = await loadHtmlImage(imageSrc);

  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.drawImage(
    img,
    cropRect.x,
    cropRect.y,
    cropRect.width,
    cropRect.height,
    0,
    0,
    outputWidth,
    outputHeight
  );

  const blob = await canvasToBlob(canvas, mimeType, quality);
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const file = new File([blob], replaceExtension(fileName, ext), {
    type: blob.type,
    lastModified: Date.now(),
  });
  const previewUrl = canvas.toDataURL(blob.type, quality);

  return { file, previewUrl };
}
