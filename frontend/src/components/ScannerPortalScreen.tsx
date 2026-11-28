import {
  AlertCircle,
  BarChart3,
  Camera,
  CameraOff,
  CheckCircle2,
  FlaskConical,
  Loader2,
  RotateCcw,
  Sprout,
  Upload,
  Volume2,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { STATE_THEMES } from '../constants/designTokens';
import { DEMO_SAMPLES } from '../constants/mockSamples';
import { formatSummaryVoiceCue, TRANSLATIONS } from '../constants/translations';
import {
  acquireCameraOnGesture,
  releaseCameraStream,
  useCameraStream,
} from '../hooks/useCameraStream';
import { downscaleImageFileToJpeg } from '../hooks/useDetectionLoop';
import { calculateBatchStats, formatPercentFormula } from '../logic/batchAnalytics';
import { speakCue, triggerHaptic, unlockAudioOnGesture } from '../logic/feedbackEngine';
import { captureVideoFrameToJpeg } from '../logic/imageCapture';
import { drawDetectionsOverlay } from '../logic/patternRenderer';
import { createResultProcessor } from '../logic/resultProcessor';
import { postFrameForDetection } from '../services/apiClient';
import { useIshiStore } from '../store/useIshiStore';
import type { DetectionLabel, ScanBatchRecord } from '../types/detection';
import { PatternIcon } from './PatternIcon';

export function ScannerPortalScreen() {
  const cameraActive = useIshiStore((s) => s.cameraActive);
  const demoSandbox = useIshiStore((s) => s.demoSandbox);
  const activeSampleIndex = useIshiStore((s) => s.activeSampleIndex);
  const language = useIshiStore((s) => s.language);
  const marketGoal = useIshiStore((s) => s.marketGoal);
  const audioEnabled = useIshiStore((s) => s.audioEnabled);
  const latestDetections = useIshiStore((s) => s.latestDetections);
  const summary = useIshiStore((s) => s.summary);
  const activeBatch = useIshiStore((s) => s.activeBatch);

  const setCameraActive = useIshiStore((s) => s.setCameraActive);
  const setDemoSandbox = useIshiStore((s) => s.setDemoSandbox);
  const setActiveSampleIndex = useIshiStore((s) => s.setActiveSampleIndex);
  const setScreen = useIshiStore((s) => s.setScreen);
  const pushFrameResult = useIshiStore((s) => s.pushFrameResult);
  const recordBatchScan = useIshiStore((s) => s.recordBatchScan);

  const [cameraRetryKey, setCameraRetryKey] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [highlightFilter, setHighlightFilter] = useState<DetectionLabel | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<{
    url: string;
    width: number;
    height: number;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const streamActive = cameraActive && !demoSandbox && capturedPhoto === null;
  const { errorCode: cameraErrorCode } = useCameraStream(
    videoRef,
    streamActive,
    cameraRetryKey
  );

  const t = TRANSLATIONS[language];
  const activeSample = DEMO_SAMPLES[activeSampleIndex] ?? DEMO_SAMPLES[0];

  useEffect(() => {
    return () => {
      if (capturedPhoto?.url?.startsWith('blob:')) {
        URL.revokeObjectURL(capturedPhoto.url);
      }
    };
  }, [capturedPhoto]);

  useEffect(() => {
    const paint = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const state = useIshiStore.getState();
      const sample = DEMO_SAMPLES[state.activeSampleIndex] ?? DEMO_SAMPLES[0];

      const mediaW = state.demoSandbox
        ? sample.naturalWidth
        : capturedPhoto
        ? capturedPhoto.width
        : videoRef.current?.videoWidth || 1280;
      const mediaH = state.demoSandbox
        ? sample.naturalHeight
        : capturedPhoto
        ? capturedPhoto.height
        : videoRef.current?.videoHeight || 720;

      drawDetectionsOverlay(
        canvas,
        state.latestDetections,
        mediaW,
        mediaH,
        'contain',
        highlightFilter
      );
    };

    paint();

    const observer =
      typeof ResizeObserver !== 'undefined' && canvasRef.current
        ? new ResizeObserver(() => paint())
        : null;
    if (observer && canvasRef.current) {
      observer.observe(canvasRef.current);
    }

    return () => observer?.disconnect();
  }, [
    latestDetections,
    demoSandbox,
    activeSampleIndex,
    capturedPhoto,
    cameraActive,
    highlightFilter,
  ]);

  const applyDemoSample = (sampleIdx: number) => {
    unlockAudioOnGesture();
    releaseCameraStream();
    setCameraActive(false);
    setCapturedPhoto(null);
    setHighlightFilter(null);
    setNoticeText(null);
    setDemoSandbox(true);
    setActiveSampleIndex(sampleIdx);

    const sample = DEMO_SAMPLES[sampleIdx] ?? DEMO_SAMPLES[0];
    const frame = sample.frames[0];
    const processor = createResultProcessor();
    const processed = processor.processFrame(frame.detections, {
      language,
      marketGoal,
      scanMode: 'both',
    });

    const stats = calculateBatchStats(processed.detections);
    pushFrameResult({
      detections: processed.detections,
      summary: processed.summary,
      inferenceMs: frame.inference_ms,
      lightingWarning: frame.lighting_warning,
      lightingTone: sample.lightingTone,
    });

    const sampleNames = [
      t.scanner.sampleFloorBatch,
      t.scanner.sampleMixed,
      t.scanner.sampleLeaf,
      t.scanner.sampleLowLight,
    ];

    const record: ScanBatchRecord = {
      id: `demo-${sample.id}-${Date.now()}`,
      timestampIso: new Date().toISOString(),
      source: 'demo',
      title: sampleNames[sampleIdx] ?? sample.id,
      imageUrl: sample.imageUrl,
      imageWidth: sample.naturalWidth,
      imageHeight: sample.naturalHeight,
      detections: processed.detections,
      stats,
      inferenceMs: frame.inference_ms,
    };
    recordBatchScan(record);

    const priorityLabel: DetectionLabel =
      stats.ripeCount > 0
        ? 'ripe'
        : stats.nearRipeCount > 0
        ? 'near_ripe'
        : stats.unripeCount > 0
        ? 'unripe'
        : 'uncertain';
    triggerHaptic(priorityLabel, true, true);
    speakCue(
      processed.summary.primary_voice_cue,
      language,
      priorityLabel,
      audioEnabled,
      true
    );
  };

  const runDetectionOnBlob = async (
    blob: Blob,
    previewUrl: string,
    width: number,
    height: number,
    source: 'camera' | 'upload',
    title: string
  ) => {
    setAnalyzing(true);
    setNoticeText(null);
    setHighlightFilter(null);
    setDemoSandbox(false);
    setCapturedPhoto({ url: previewUrl, width, height });

    try {
      const response = await postFrameForDetection(
        blob,
        'both',
        Date.now(),
        width,
        height
      );
      const processor = createResultProcessor();
      const processed = processor.processFrame(response.detections, {
        language,
        marketGoal,
        scanMode: 'both',
      });
      const stats = calculateBatchStats(processed.detections);

      pushFrameResult({
        detections: processed.detections,
        summary: processed.summary,
        inferenceMs: response.inference_ms,
        lightingWarning: response.lighting_warning,
      });

      recordBatchScan({
        id: `${source}-${Date.now()}`,
        timestampIso: new Date().toISOString(),
        source,
        title,
        imageUrl: previewUrl,
        imageWidth: width,
        imageHeight: height,
        detections: processed.detections,
        stats,
        inferenceMs: response.inference_ms,
      });

      const priorityLabel: DetectionLabel =
        stats.ripeCount > 0
          ? 'ripe'
          : stats.nearRipeCount > 0
          ? 'near_ripe'
          : stats.unripeCount > 0
          ? 'unripe'
          : 'uncertain';
      triggerHaptic(priorityLabel, true, true);
      speakCue(
        processed.summary.primary_voice_cue,
        language,
        priorityLabel,
        audioEnabled,
        true
      );
    } catch {
      pushFrameResult({
        detections: [],
        summary: {
          ripe_count: 0,
          near_ripe_count: 0,
          unripe_count: 0,
          uncertain_count: 0,
          leaf_alert_count: 0,
          primary_voice_cue: '',
        },
        inferenceMs: 0,
        lightingWarning: false,
      });
      setNoticeText(t.scanner.backendOfflineNotice);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleOpenCamera = () => {
    unlockAudioOnGesture();
    setNoticeText(null);
    setHighlightFilter(null);
    setDemoSandbox(false);
    setCapturedPhoto(null);
    pushFrameResult({
      detections: [],
      summary: {
        ripe_count: 0,
        near_ripe_count: 0,
        unripe_count: 0,
        uncertain_count: 0,
        leaf_alert_count: 0,
        primary_voice_cue: '',
      },
      inferenceMs: 0,
      lightingWarning: false,
    });
    acquireCameraOnGesture();
    setCameraActive(true);
    setCameraRetryKey((k) => k + 1);
  };

  const handleStopCamera = () => {
    releaseCameraStream();
    setCameraActive(false);
  };

  const handleCapturePhoto = async () => {
    unlockAudioOnGesture();
    const video = videoRef.current;
    if (!video) return;
    const captured = await captureVideoFrameToJpeg(video, 960);
    if (!captured) return;

    releaseCameraStream();
    setCameraActive(false);

    await runDetectionOnBlob(
      captured.blob,
      captured.previewUrl,
      captured.width,
      captured.height,
      'camera',
      `Camera Scan ${new Date().toLocaleTimeString()}`
    );
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    unlockAudioOnGesture();
    releaseCameraStream();
    setCameraActive(false);

    const previewUrl = URL.createObjectURL(file);
    const prepared = await downscaleImageFileToJpeg(file, 960);

    await runDetectionOnBlob(
      prepared.blob,
      previewUrl,
      prepared.width,
      prepared.height,
      'upload',
      file.name
    );
  };

  const handleSpeakResult = () => {
    unlockAudioOnGesture();
    const cue =
      summary.primary_voice_cue ||
      formatSummaryVoiceCue(language, summary, marketGoal);
    const priority: DetectionLabel =
      summary.ripe_count > 0
        ? 'ripe'
        : summary.near_ripe_count > 0
        ? 'near_ripe'
        : summary.unripe_count > 0
        ? 'unripe'
        : 'uncertain';
    speakCue(cue, language, priority, true, true);
  };

  const toggleHighlight = (target: DetectionLabel) => {
    setHighlightFilter((curr) => (curr === target ? null : target));
  };

  const currentStats = calculateBatchStats(latestDetections);
  const hasVisibleMedia = demoSandbox || capturedPhoto !== null || cameraActive;
  const hasScannedResults = latestDetections.length > 0 || activeBatch !== null;

  const dispatchVerdict =
    currentStats.totalTomatoes === 0
      ? ''
      : currentStats.ripePercent >= 50
      ? t.farmerGuide.verdictImmediate
      : currentStats.ripePercent + currentStats.nearRipePercent >= 60
      ? t.farmerGuide.verdictSplit
      : t.farmerGuide.verdictHold;

  const batchRows = [
    {
      key: 'ripe' as const,
      label: t.batch.ripeLabel,
      pattern: 'criss_cross_grid' as const,
      patternName: t.scanner.patternRipeName,
      farmerAction: t.farmerGuide.crateRipeAction,
      count: currentStats.ripeCount,
      pct: currentStats.ripePercent,
      theme: STATE_THEMES.ripe,
    },
    {
      key: 'near_ripe' as const,
      label: t.batch.nearRipeLabel,
      pattern: 'slanting_lines' as const,
      patternName: t.scanner.patternNearName,
      farmerAction: t.farmerGuide.crateNearAction,
      count: currentStats.nearRipeCount,
      pct: currentStats.nearRipePercent,
      theme: STATE_THEMES.near_ripe,
    },
    {
      key: 'unripe' as const,
      label: t.batch.unripeLabel,
      pattern: 'polka_dots' as const,
      patternName: t.scanner.patternUnripeName,
      farmerAction: t.farmerGuide.crateUnripeAction,
      count: currentStats.unripeCount,
      pct: currentStats.unripePercent,
      theme: STATE_THEMES.unripe,
    },
  ];

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Agriculture Field Command Station */}
      <section
        className="relative overflow-hidden rounded-2xl border border-[#D6D3C4] px-5 py-5 sm:px-7 sm:py-6"
        style={{
          background: 'linear-gradient(125deg, #FFFFFF 0%, #FAFBF7 55%, #EBF4EE 100%)',
          boxShadow:
            '0 12px 30px -14px rgba(18, 78, 59, 0.14), 0 2px 6px -1px rgba(18, 78, 59, 0.05)',
        }}
      >
        {/* Botanical Tomato Vine & Field Contour Backdrop Illustration */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 180"
          className="pointer-events-none absolute -right-4 -bottom-4 w-64 h-44 text-[#124E3B] opacity-[0.06]"
          fill="none"
        >
          <path
            d="M20 155 C70 115, 115 110, 165 75 C195 55, 220 35, 248 15"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M85 112 C62 88, 64 58, 92 48 C108 66, 108 94, 85 112 Z"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M150 82 C164 56, 194 52, 208 76 C188 94, 164 96, 150 82 Z"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <circle cx="118" cy="126" r="24" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="M118 98 L112 106 M118 98 L124 106 M118 98 L118 108"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="192"
            cy="122"
            r="19"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="4 3"
          />
        </svg>

        <div className="relative flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
          <div className="min-w-0 space-y-2">
            <h2 className="font-display text-2xl sm:text-[30px] font-extrabold text-[#124E3B] leading-tight">
              {t.scanner.sectionTitle}
            </h2>
            <p className="prose-measure text-sm sm:text-[15px] text-[#2E3D36] leading-relaxed">
              {t.scanner.sectionSubtitle}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#124E3B]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E4F2EB] border border-[#A7D4BE]">
                <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.scanner.unitBadge}</span>
              </span>
            </div>
          </div>

          {/* Tactile 3-Tile Harvest Input Dock */}
          <div className="bg-[#EFECE2]/90 backdrop-blur-xs p-2 rounded-2xl border border-[#D6D3C4] grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0 shadow-xs">
            {!streamActive ? (
              <button
                type="button"
                onClick={handleOpenCamera}
                className="group min-h-14 px-4 py-2.5 rounded-xl bg-[#124E3B] hover:bg-[#0B382A] text-white text-left flex items-center gap-3 shadow-xs cursor-pointer press-tactile"
              >
                <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                  <Camera className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-tight whitespace-nowrap">
                    {capturedPhoto ? t.scanner.retakePhoto : t.scanner.openCamera}
                  </span>
                  <span className="block text-[11px] font-medium text-[#D8EFE4] leading-tight mt-0.5 whitespace-nowrap">
                    {t.scanner.cameraSublabel}
                  </span>
                </span>
              </button>
            ) : (
              <div className="flex items-stretch gap-1.5">
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  className="group flex-1 min-h-14 px-4 py-2.5 rounded-xl bg-[#138808] hover:bg-[#0F6E06] text-white text-left flex items-center gap-2.5 shadow-xs cursor-pointer press-tactile"
                >
                  <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                    <Camera className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight whitespace-nowrap">
                      {t.scanner.capturePhoto}
                    </span>
                    <span className="block text-[11px] font-medium text-white/85 leading-tight mt-0.5 whitespace-nowrap">
                      {t.scanner.captureSublabel}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleStopCamera}
                  aria-label={t.scanner.stopCamera}
                  title={t.scanner.stopCamera}
                  className="min-h-14 px-3 rounded-xl bg-white hover:bg-[#FEE2E2] border border-[#D6D3C4] hover:border-[#DC2626] text-[#2E3D36] hover:text-[#991B1B] flex items-center justify-center cursor-pointer press-tactile"
                >
                  <CameraOff className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="group min-h-14 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FDFCF8] border border-[#D6D3C4] hover:border-[#124E3B] text-[#111C17] text-left flex items-center gap-3 shadow-2xs cursor-pointer press-tactile"
            >
              <span className="w-10 h-10 rounded-xl bg-[#E4F2EB] text-[#124E3B] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                <Upload className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-tight whitespace-nowrap">
                  {t.scanner.uploadPhoto}
                </span>
                <span className="block text-[11px] font-medium text-[#516159] leading-tight mt-0.5 whitespace-nowrap">
                  {t.scanner.uploadSublabel}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => applyDemoSample(0)}
              className="group min-h-14 px-4 py-2.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-left flex items-center gap-3 shadow-xs cursor-pointer press-tactile"
            >
              <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                <FlaskConical className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-tight whitespace-nowrap">
                  {t.scanner.demoButton}
                </span>
                <span className="block text-[11px] font-medium text-[#FEF3C7] leading-tight mt-0.5 whitespace-nowrap">
                  {t.scanner.demoSublabel}
                </span>
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="sr-only"
              aria-label={t.scanner.uploadPhoto}
            />
          </div>
        </div>
      </section>

      {/* Camera / Server Alerts */}
      {cameraErrorCode && (
        <div
          role="alert"
          className="bg-[#FEF3C7] border border-[#D97706] text-[#854D0E] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              {cameraErrorCode === 'insecure_context'
                ? t.scanner.insecureNotice
                : t.scanner.cameraErrorNotice}
            </span>
          </div>
          <button
            type="button"
            onClick={() => applyDemoSample(0)}
            className="min-h-9 px-3.5 rounded-lg bg-[#124E3B] text-white text-xs font-bold cursor-pointer"
          >
            {t.scanner.demoButton}
          </button>
        </div>
      )}

      {noticeText && (
        <div
          role="status"
          className="bg-[#FEF3C7] border border-[#D97706] text-[#854D0E] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{noticeText}</span>
          </div>
          <button
            type="button"
            onClick={() => applyDemoSample(0)}
            className="min-h-9 px-3.5 rounded-lg bg-[#124E3B] text-white text-xs font-bold cursor-pointer"
          >
            {t.scanner.demoButton}
          </button>
        </div>
      )}

      {/* Main Two-Column Field Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inspection Frame + Interactive Pattern Key */}
        <section className="lg:col-span-7 field-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div
            className={`relative w-full h-[340px] sm:h-[420px] rounded-xl overflow-hidden border border-[#D6D3C4] flex items-center justify-center ${
              streamActive ? 'bg-[#0F172A]' : 'bg-[#ECE9DE]'
            }`}
          >
            {!hasVisibleMedia ? (
              <div className="relative w-full h-full flex items-center justify-center p-6">
                {/* Optical Field Viewfinder SVG Reticle */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 280"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] text-[#124E3B]/30"
                  fill="none"
                >
                  <path d="M2 24 V2 H24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M376 2 H398 V24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M2 256 V278 H24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M376 278 H398 V256" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>

                <div className="text-center max-w-md space-y-4">
                  {/* Pattern Trio Preview Medallion */}
                  <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#FDFCF8] border border-[#D6D3C4] shadow-xs">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: STATE_THEMES.ripe.badgeBgHex,
                        color: STATE_THEMES.ripe.badgeInkHex,
                      }}
                    >
                      <PatternIcon pattern="criss_cross_grid" size={20} />
                    </span>
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: STATE_THEMES.near_ripe.badgeBgHex,
                        color: STATE_THEMES.near_ripe.badgeInkHex,
                      }}
                    >
                      <PatternIcon pattern="slanting_lines" size={20} />
                    </span>
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: STATE_THEMES.unripe.badgeBgHex,
                        color: STATE_THEMES.unripe.badgeInkHex,
                      }}
                    >
                      <PatternIcon pattern="polka_dots" size={20} />
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-display text-lg sm:text-xl font-bold text-[#124E3B]">
                      {t.scanner.sectionTitle}
                    </p>
                    <p className="text-xs sm:text-sm text-[#516159] leading-relaxed">
                      {t.scanner.idleHint}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleOpenCamera}
                      className="min-h-10 px-4 rounded-lg bg-[#124E3B] hover:bg-[#0B382A] text-white font-bold text-sm cursor-pointer press-tactile"
                    >
                      {t.scanner.openCamera}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDemoSample(0)}
                      className="min-h-10 px-4 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white font-bold text-sm cursor-pointer press-tactile"
                    >
                      {t.scanner.demoButton}
                    </button>
                  </div>
                </div>
              </div>
            ) : demoSandbox ? (
              <img
                data-testid="scanner-media-layer"
                src={activeSample.imageUrl}
                alt={t.scanner.sampleFloorBatch}
                className="w-full h-full object-contain select-none"
              />
            ) : capturedPhoto ? (
              <img
                data-testid="scanner-media-layer"
                src={capturedPhoto.url}
                alt="Captured tomato inspection photo"
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    setCapturedPhoto((prev) =>
                      prev &&
                      (prev.width !== img.naturalWidth || prev.height !== img.naturalHeight)
                        ? { ...prev, width: img.naturalWidth, height: img.naturalHeight }
                        : prev
                    );
                  }
                }}
                className="w-full h-full object-contain select-none"
              />
            ) : (
              <video
                ref={videoRef}
                data-testid="scanner-media-layer"
                autoPlay
                playsInline
                muted
                className="w-full h-full object-contain select-none"
              />
            )}

            <canvas
              ref={canvasRef}
              data-testid="scanner-overlay-canvas"
              className="absolute inset-0 w-full h-full pointer-events-none select-none"
            />

            {analyzing && (
              <div className="absolute inset-0 bg-[#111C17]/75 flex flex-col items-center justify-center gap-2 text-white">
                <Loader2 className="w-8 h-8 animate-spin" aria-hidden="true" />
                <span className="text-sm font-bold">{t.scanner.analyzingLabel}</span>
              </div>
            )}
          </div>

          {streamActive && (
            <p className="text-xs font-bold text-[#124E3B] bg-[#E4F2EB] border border-[#A7D4BE] rounded-lg px-3.5 py-2">
              {t.scanner.cameraActiveHint}
            </p>
          )}

          {/* Interactive Click-to-Filter Pattern Legend */}
          <div className="bg-[#FAF8F2] border border-[#D6D3C4] rounded-xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#516159]">
                  {t.scanner.patternLegendTitle}
                </p>
                <p className="text-[11px] text-[#516159] mt-0.5">{t.farmerGuide.filterHint}</p>
              </div>
              {highlightFilter && (
                <button
                  type="button"
                  onClick={() => setHighlightFilter(null)}
                  className="px-2.5 py-1 rounded-md bg-[#124E3B] text-white text-xs font-bold cursor-pointer"
                >
                  {t.farmerGuide.showAll}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {batchRows.map((item) => {
                const selected = highlightFilter === item.key;
                const dimmed = highlightFilter !== null && !selected;
                return (
                  <button
                    key={item.pattern}
                    type="button"
                    onClick={() => toggleHighlight(item.key)}
                    aria-pressed={selected}
                    style={{
                      backgroundColor: item.theme.badgeBgHex,
                      borderColor: selected ? '#124E3B' : item.theme.badgeBorderHex,
                      color: item.theme.badgeInkHex,
                    }}
                    className={`border rounded-xl px-3 py-2.5 flex items-start gap-2.5 text-left cursor-pointer press-tactile ${
                      selected ? 'ring-2 ring-[#124E3B] shadow-xs' : ''
                    } ${dimmed ? 'opacity-55' : ''}`}
                  >
                    <PatternIcon pattern={item.pattern} size={24} className="mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold leading-tight">{item.label}</p>
                      <p className="text-[11px] font-semibold opacity-90">{item.patternName}</p>
                      <p className="text-[11px] opacity-80 mt-1 leading-tight">
                        {item.farmerAction}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Floor-Laid Count, Visual Split & Percentage Breakdown */}
        <section className="lg:col-span-5 field-card rounded-2xl p-4 sm:p-5 space-y-4 animate-panel-reveal">
          <div className="flex items-start justify-between gap-2 border-b border-[#E5E2D6] pb-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[#124E3B]">
                {t.batch.title}
              </h3>
              <p className="text-xs text-[#516159] mt-0.5">{t.scanner.resultsHeading}</p>
            </div>
            {hasScannedResults && (
              <button
                type="button"
                onClick={handleSpeakResult}
                className="min-h-9 px-3 rounded-lg border border-[#D6D3C4] bg-[#FAF8F2] hover:bg-[#EFECE2] text-xs font-bold text-[#111C17] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer press-tactile"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.scanner.speakResult}</span>
              </button>
            )}
          </div>

          {/* 4 Click-to-Highlight KPI Tiles */}
          <div className="grid grid-cols-2 gap-3 font-numeric">
            {batchRows.map((item) => {
              const selected = highlightFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleHighlight(item.key)}
                  aria-pressed={selected}
                  style={{
                    backgroundColor: item.theme.badgeBgHex,
                    borderColor: selected ? '#124E3B' : item.theme.badgeBorderHex,
                    color: item.theme.badgeInkHex,
                  }}
                  className={`border rounded-xl p-3.5 text-left cursor-pointer press-tactile ${
                    selected ? 'ring-2 ring-[#124E3B]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold leading-tight">{item.label}</span>
                    <PatternIcon pattern={item.pattern} size={19} />
                  </div>
                  <div className="flex items-baseline justify-between mt-2">
                    <span className="text-3xl font-bold">{item.count}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/85">
                      {item.pct.toFixed(1)}%
                    </span>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setHighlightFilter(null)}
              className="border border-[#A7D4BE] bg-[#E4F2EB] text-[#124E3B] rounded-xl p-3.5 text-left cursor-pointer press-tactile"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold leading-tight">{t.batch.totalLabel}</span>
                <RotateCcw className="w-4 h-4 opacity-75" aria-hidden="true" />
              </div>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-3xl font-bold">{currentStats.totalTomatoes}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/85">
                  {currentStats.totalTomatoes > 0 ? '100.0%' : '0.0%'}
                </span>
              </div>
            </button>
          </div>

          {/* Visual Maturity Proportion Bar + Farmer Readiness Verdict */}
          {currentStats.totalTomatoes > 0 && (
            <div className="space-y-2">
              <div
                className="h-3.5 w-full rounded-full overflow-hidden flex bg-[#EFECE2] border border-[#D6D3C4]"
                aria-label="Maturity percentage distribution bar"
              >
                {currentStats.ripePercent > 0 && (
                  <div
                    style={{
                      width: `${currentStats.ripePercent}%`,
                      backgroundColor: STATE_THEMES.ripe.chartHex,
                    }}
                    title={`${t.batch.ripeLabel}: ${currentStats.ripePercent.toFixed(1)}%`}
                  />
                )}
                {currentStats.nearRipePercent > 0 && (
                  <div
                    style={{
                      width: `${currentStats.nearRipePercent}%`,
                      backgroundColor: STATE_THEMES.near_ripe.chartHex,
                    }}
                    title={`${t.batch.nearRipeLabel}: ${currentStats.nearRipePercent.toFixed(1)}%`}
                  />
                )}
                {currentStats.unripePercent > 0 && (
                  <div
                    style={{
                      width: `${currentStats.unripePercent}%`,
                      backgroundColor: STATE_THEMES.unripe.chartHex,
                    }}
                    title={`${t.batch.unripeLabel}: ${currentStats.unripePercent.toFixed(1)}%`}
                  />
                )}
              </div>

              <div className="rounded-xl bg-[#E4F2EB] border border-[#A7D4BE] px-3.5 py-2.5 flex items-start gap-2 text-xs font-bold text-[#0B382A]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{dispatchVerdict}</span>
              </div>
            </div>
          )}

          {/* Official Calculation Formula Table */}
          <div className="overflow-x-auto border border-[#D6D3C4] rounded-xl">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="bg-[#EFECE2] text-[#111C17] border-b border-[#D6D3C4]">
                  <th className="py-2.5 px-2.5 font-bold">{t.batch.categoryCol}</th>
                  <th className="py-2.5 px-2.5 font-bold">{t.batch.patternCol}</th>
                  <th className="py-2.5 px-2.5 font-bold text-right">{t.batch.countCol}</th>
                  <th className="py-2.5 px-2.5 font-bold">{t.batch.formulaCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2D6]">
                {batchRows.map((row) => (
                  <tr key={row.pattern} className="bg-white">
                    <td className="py-2.5 px-2.5 font-bold text-[#111C17]">{row.label}</td>
                    <td className="py-2.5 px-2.5 text-[#2E3D36]">
                      <span className="inline-flex items-center gap-1.5">
                        <span style={{ color: row.theme.badgeInkHex }}>
                          <PatternIcon pattern={row.pattern} size={15} />
                        </span>
                        <span>{row.patternName}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 font-bold text-right font-numeric">
                      {row.count}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono text-[11px] font-medium text-[#2E3D36]">
                      {formatPercentFormula(row.count, currentStats.totalTomatoes)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#FAF8F2] font-bold text-[#124E3B]">
                  <td className="py-2.5 px-2.5" colSpan={2}>
                    {t.batch.totalLabel}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-numeric">
                    {currentStats.totalTomatoes}
                  </td>
                  <td className="py-2.5 px-2.5 font-mono text-[11px]">
                    {currentStats.totalTomatoes > 0 ? '100.0%' : '0.0%'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {!hasScannedResults && (
            <p className="text-xs text-[#516159] bg-[#FAF8F2] border border-[#E5E2D6] rounded-xl p-3">
              {t.scanner.noScanYet}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              releaseCameraStream();
              setCameraActive(false);
              setScreen('dashboard');
            }}
            className="w-full min-h-12 px-4 rounded-xl bg-[#124E3B] hover:bg-[#0B382A] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer press-tactile shadow-xs"
          >
            <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.scanner.openDashboard}</span>
          </button>
        </section>
      </div>
    </main>
  );
}
