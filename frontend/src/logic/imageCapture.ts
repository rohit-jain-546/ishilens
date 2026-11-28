import { computeDownscaledDimensions } from '../hooks/useDetectionLoop';

export interface CapturedFrameData {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

/**
 * Captures the current `<video>` frame onto an offscreen canvas, downscales it
 * to `maxEdge` for fast upload, and returns both a JPEG Blob and preview URL.
 */
export async function captureVideoFrameToJpeg(
  video: HTMLVideoElement,
  maxEdge = 960
): Promise<CapturedFrameData | null> {
  const srcW = video.videoWidth;
  const srcH = video.videoHeight;
  if (srcW <= 0 || srcH <= 0) return null;

  const { width, height } = computeDownscaledDimensions(srcW, srcH, maxEdge);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.85);
  });
  if (!blob) return null;

  return {
    blob,
    previewUrl: URL.createObjectURL(blob),
    width,
    height,
  };
}
