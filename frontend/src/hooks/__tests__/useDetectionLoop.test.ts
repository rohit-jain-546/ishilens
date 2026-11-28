import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useIshiStore } from '../../store/useIshiStore';
import { computeDownscaledDimensions, useDetectionLoop } from '../useDetectionLoop';

describe('computeDownscaledDimensions', () => {
  it('scales landscape 1280x720 down to 640x360', () => {
    expect(computeDownscaledDimensions(1280, 720, 640)).toEqual({ width: 640, height: 360 });
  });

  it('scales portrait 720x1280 down to 360x640', () => {
    expect(computeDownscaledDimensions(720, 1280, 640)).toEqual({ width: 360, height: 640 });
  });

  it('does not upscale images smaller than maxEdge', () => {
    expect(computeDownscaledDimensions(480, 320, 640)).toEqual({ width: 480, height: 320 });
  });
});

describe('useDetectionLoop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useIshiStore.getState().resetSession();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('feeds Demo Sandbox frames through Stage 4 processor and computes liveFps + lightingTone without fetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    useIshiStore.getState().setDemoSandbox(true);
    useIshiStore.getState().setScanning(true);

    const videoRef = { current: null };
    renderHook(() =>
      useDetectionLoop({
        videoRef,
        activeSampleIndex: 3, // lowLight sample
        active: true,
      })
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(450);
    });

    const state = useIshiStore.getState();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(state.latestDetections.length).toBeGreaterThanOrEqual(1);
    expect(state.lightingWarning).toBe(true);
    expect(state.lightingTone).toBe('dark');
    expect(state.liveFps).toBeGreaterThan(0);
  });

  it('skips /api/detect uploads while backendOnline is false to prevent console/proxy error spam', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    useIshiStore.getState().setDemoSandbox(false);
    useIshiStore.getState().setBackendOnline(false);
    useIshiStore.getState().setScanning(true);

    const fakeVideo = {
      readyState: 4,
      videoWidth: 1280,
      videoHeight: 720,
    } as unknown as HTMLVideoElement;

    renderHook(() =>
      useDetectionLoop({
        videoRef: { current: fakeVideo },
        activeSampleIndex: 0,
        active: true,
      })
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('pauses detection ticks while mobile tab is hidden and resumes on visibilitychange', async () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(document, 'visibilityState');
    let stateValue: DocumentVisibilityState = 'hidden';
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => stateValue,
    });

    useIshiStore.getState().setDemoSandbox(true);
    useIshiStore.getState().setScanning(true);

    renderHook(() =>
      useDetectionLoop({
        videoRef: { current: null },
        activeSampleIndex: 0,
        active: true,
      })
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(useIshiStore.getState().latestDetections).toHaveLength(0);

    stateValue = 'visible';
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(25);
    });

    expect(useIshiStore.getState().latestDetections.length).toBeGreaterThan(0);

    if (originalDescriptor) {
      Object.defineProperty(document, 'visibilityState', originalDescriptor);
    } else {
      delete (document as unknown as Record<string, unknown>).visibilityState;
    }
  });
});
