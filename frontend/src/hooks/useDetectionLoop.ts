import { useEffect, useRef, type RefObject } from 'react';
import { FRAME_BUDGET_MS } from '../constants/designTokens';
import { DEMO_SAMPLES } from '../constants/mockSamples';
import { createResultProcessor } from '../logic/resultProcessor';
import { postFrameForDetection } from '../services/apiClient';
import { useIshiStore } from '../store/useIshiStore';
import type { LightingTone } from '../types/detection';

export function computeDownscaledDimensions(
  srcW: number,
  srcH: number,
  maxEdge = 640
): { width: number; height: number } {
  if (srcW <= 0 || srcH <= 0) return { width: 0, height: 0 };
  const longest = Math.max(srcW, srcH);
  if (longest <= maxEdge) {
    return { width: srcW, height: srcH };
  }
  const scale = maxEdge / longest;
  return {
    width: Math.round(srcW * scale),
    height: Math.round(srcH * scale),
  };
}

function estimateCanvasLuminanceTone(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): LightingTone {
  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    if (!data || data.length < 4) return 'dark';
    const step = Math.max(4, Math.floor(data.length / 64) * 4);
    let totalLuma = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += step) {
      totalLuma += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      count += 1;
    }
    const avg = count > 0 ? totalLuma / count : 0;
    return avg > 185 ? 'bright' : 'dark';
  } catch {
    return 'dark';
  }
}

async function captureCanvasBlob(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement
): Promise<{ blob: Blob; lightingTone: LightingTone } | null> {
  const { width, height } = computeDownscaledDimensions(
    video.videoWidth,
    video.videoHeight,
    640
  );
  if (width === 0 || height === 0) return null;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, width, height);
  const lightingTone = estimateCanvasLuminanceTone(ctx, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.72);
  });
  return blob ? { blob, lightingTone } : null;
}

/**
 * Downscales high-megapixel mobile camera captures before /api/detect upload
 * so 4G rural uploads finish inside the 2500ms budget cleanly.
 */
export async function downscaleImageFileToJpeg(
  file: File,
  maxEdge = 640
): Promise<{ blob: Blob; width: number; height: number; lightingTone: LightingTone }> {
  const probeCanvas = document.createElement('canvas');
  const probeCtx = probeCanvas.getContext('2d');
  if (!probeCtx) {
    return { blob: file, width: 1024, height: 1024, lightingTone: 'dark' };
  }

  try {
    let source: CanvasImageSource;
    let srcW: number;
    let srcH: number;
    let cleanupBitmap: (() => void) | null = null;

    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      source = bitmap;
      srcW = bitmap.width;
      srcH = bitmap.height;
      cleanupBitmap = () => bitmap.close();
    } else {
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Image decode failed'));
          el.src = url;
        });
        source = img;
        srcW = img.naturalWidth;
        srcH = img.naturalHeight;
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    const { width, height } = computeDownscaledDimensions(srcW, srcH, maxEdge);
    if (width <= 0 || height <= 0) {
      cleanupBitmap?.();
      return { blob: file, width: 1024, height: 1024, lightingTone: 'dark' };
    }

    probeCanvas.width = width;
    probeCanvas.height = height;
    probeCtx.drawImage(source, 0, 0, width, height);
    const lightingTone = estimateCanvasLuminanceTone(probeCtx, width, height);
    cleanupBitmap?.();

    const resizedBlob = await new Promise<Blob | null>((resolve) => {
      probeCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.8);
    });
    return {
      blob: resizedBlob ?? file,
      width: srcW,
      height: srcH,
      lightingTone,
    };
  } catch {
    return { blob: file, width: 1024, height: 1024, lightingTone: 'dark' };
  }
}

interface UseDetectionLoopParams {
  videoRef: RefObject<HTMLVideoElement | null>;
  activeSampleIndex: number;
  active: boolean;
}

/**
 * Self-scheduling <=5 FPS capture loop using an in-flight guard and setTimeout
 * (never setInterval) so slow responses drop gracefully to 3-4 FPS with zero backlog,
 * while automatically pausing whenever the mobile browser tab is backgrounded.
 */
export function useDetectionLoop({
  videoRef,
  activeSampleIndex,
  active,
}: UseDetectionLoopParams) {
  const isScanning = useIshiStore((s) => s.isScanning);
  const demoSandbox = useIshiStore((s) => s.demoSandbox);
  const backendOnline = useIshiStore((s) => s.backendOnline);

  const processorRef = useRef(createResultProcessor());
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameIdRef = useRef(1);
  const sampleFrameIdxRef = useRef(0);
  const lastFrameCompletedAtRef = useRef<number | null>(null);

  useEffect(() => {
    processorRef.current.reset();
    sampleFrameIdxRef.current = 0;
    lastFrameCompletedAtRef.current = null;
  }, [activeSampleIndex, demoSandbox]);

  useEffect(() => {
    if (!active || !isScanning) return;
    if (!demoSandbox && !backendOnline) return;

    let cancelled = false;
    let inFlight = false;
    let timerId: number | null = null;
    lastFrameCompletedAtRef.current = null;

    if (!captureCanvasRef.current) {
      captureCanvasRef.current = document.createElement('canvas');
    }

    const isHidden = () =>
      typeof document !== 'undefined' && document.visibilityState === 'hidden';

    const computeCurrentFps = (fallbackIntervalMs: number): number => {
      const now = performance.now();
      const prev = lastFrameCompletedAtRef.current;
      lastFrameCompletedAtRef.current = now;
      const delta = prev !== null ? Math.max(now - prev, FRAME_BUDGET_MS) : fallbackIntervalMs;
      return Number(Math.min(5, 1000 / delta).toFixed(1));
    };

    const scheduleTick = (delayMs: number) => {
      if (cancelled || isHidden()) return;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      timerId = window.setTimeout(tick, delayMs);
    };

    async function tick() {
      if (cancelled || inFlight || isHidden()) return;
      inFlight = true;
      const startedAt = performance.now();

      try {
        const state = useIshiStore.getState();

        if (state.demoSandbox) {
          const sample = DEMO_SAMPLES[activeSampleIndex] ?? DEMO_SAMPLES[0];
          const rawFrame = sample.frames[sampleFrameIdxRef.current % sample.frames.length];
          sampleFrameIdxRef.current += 1;

          const processed = processorRef.current.processFrame(rawFrame.detections, {
            language: state.language,
            marketGoal: state.marketGoal,
            scanMode: state.scanMode,
          });

          if (!cancelled) {
            state.pushFrameResult({
              detections: processed.detections,
              summary: processed.summary,
              inferenceMs: rawFrame.inference_ms,
              lightingWarning: rawFrame.lighting_warning,
              lightingTone: sample.lightingTone,
              liveFps: computeCurrentFps(400),
            });
          }
        } else {
          const video = videoRef.current;
          const canvas = captureCanvasRef.current;
          if (video && canvas && video.readyState >= 2 && video.videoWidth > 0) {
            const captured = await captureCanvasBlob(video, canvas);
            if (captured && !cancelled) {
              const response = await postFrameForDetection(
                captured.blob,
                state.scanMode,
                frameIdRef.current++
              );
              if (!cancelled) {
                const latestState = useIshiStore.getState();
                const processed = processorRef.current.processFrame(response.detections, {
                  language: latestState.language,
                  marketGoal: latestState.marketGoal,
                  scanMode: latestState.scanMode,
                });
                latestState.pushFrameResult({
                  detections: processed.detections,
                  summary: processed.summary,
                  inferenceMs: response.inference_ms,
                  lightingWarning: response.lighting_warning,
                  lightingTone: captured.lightingTone,
                  liveFps: computeCurrentFps(FRAME_BUDGET_MS),
                });
                latestState.setBackendOnline(true);
              }
            }
          }
        }
      } catch {
        if (!cancelled && !useIshiStore.getState().demoSandbox) {
          useIshiStore.getState().setBackendOnline(false);
        }
      } finally {
        inFlight = false;
        if (!cancelled) {
          const elapsedMs = performance.now() - startedAt;
          const delay = demoSandbox ? 400 : Math.max(0, FRAME_BUDGET_MS - elapsedMs);
          scheduleTick(delay);
        }
      }
    }

    const onVisibilityChange = () => {
      if (isHidden()) {
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
      } else {
        scheduleTick(10);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    scheduleTick(10);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [active, isScanning, demoSandbox, backendOnline, activeSampleIndex, videoRef]);
}
