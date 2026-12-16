export type CropRotation = 0 | 90 | 180 | 270;

export interface CropGeometry {
  sourceWidth: number;
  sourceHeight: number;
  frameWidth: number;
  frameHeight: number;
  rotation: CropRotation;
  zoom: number;
}

export interface CropPan {
  x: number;
  y: number;
}

/** Size of a rotated image (90/270 swaps width and height). */
export function getRotatedSize(
  width: number,
  height: number,
  rotation: CropRotation
): { width: number; height: number } {
  return rotation === 90 || rotation === 270
    ? { width: height, height: width }
    : { width, height };
}

/** Display pixels per source pixel so the image always covers the crop frame. */
export function getCropDisplayScale(
  geometry: CropGeometry
): number {
  const safeZoom = Math.max(1, Number.isFinite(geometry.zoom) ? geometry.zoom : 1);
  const rotated = getRotatedSize(
    Math.max(1, geometry.sourceWidth),
    Math.max(1, geometry.sourceHeight),
    geometry.rotation
  );
  const cover = Math.max(
    geometry.frameWidth / rotated.width,
    geometry.frameHeight / rotated.height
  );
  return cover * safeZoom;
}

/** Keeps the pan offset inside the space where the image still covers the frame. */
export function clampCropPan(geometry: CropGeometry, pan: CropPan): CropPan {
  const scale = getCropDisplayScale(geometry);
  const rotated = getRotatedSize(geometry.sourceWidth, geometry.sourceHeight, geometry.rotation);
  const maxX = Math.max(0, (rotated.width * scale - geometry.frameWidth) / 2);
  const maxY = Math.max(0, (rotated.height * scale - geometry.frameHeight) / 2);
  const safeX = Number.isFinite(pan.x) ? pan.x : 0;
  const safeY = Number.isFinite(pan.y) ? pan.y : 0;
  const clampedX = Math.min(maxX, Math.max(-maxX, safeX));
  const clampedY = Math.min(maxY, Math.max(-maxY, safeY));
  return {
    x: clampedX === 0 ? 0 : clampedX,
    y: clampedY === 0 ? 0 : clampedY,
  };
}

export function loadImageElement(sourceUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image failed to load'));
    image.src = sourceUrl;
  });
}

/** Draws the cropped frame to a canvas and returns a compact data URL. */
export async function renderCroppedImage(
  sourceUrl: string,
  geometry: CropGeometry,
  pan: CropPan,
  options?: { maxWidth?: number; quality?: number; mimeType?: 'image/webp' | 'image/jpeg' }
): Promise<string> {
  const image = await loadImageElement(sourceUrl);
  const sourceWidth = image.naturalWidth || geometry.sourceWidth;
  const sourceHeight = image.naturalHeight || geometry.sourceHeight;
  const resolved: CropGeometry = { ...geometry, sourceWidth, sourceHeight };

  const outWidth = Math.max(1, Math.round(options?.maxWidth ?? 1600));
  const outHeight = Math.max(
    1,
    Math.round((outWidth * resolved.frameHeight) / Math.max(1, resolved.frameWidth))
  );
  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas is not available');
  }

  const factor = outWidth / resolved.frameWidth;
  const scale = getCropDisplayScale(resolved);
  const safePan = clampCropPan(resolved, pan);
  const drawWidth = sourceWidth * scale * factor;
  const drawHeight = sourceHeight * scale * factor;

  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, outWidth, outHeight);
  ctx.translate(outWidth / 2 + safePan.x * factor, outHeight / 2 + safePan.y * factor);
  ctx.rotate((resolved.rotation * Math.PI) / 180);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

  return canvas.toDataURL(options?.mimeType ?? 'image/webp', options?.quality ?? 0.9);
}
