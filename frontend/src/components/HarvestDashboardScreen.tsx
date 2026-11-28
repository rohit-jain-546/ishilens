import {
  BarChart3,
  Camera,
  CheckCircle2,
  Download,
  FlaskConical,
  PackageCheck,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { STATE_THEMES } from '../constants/designTokens';
import { DEMO_SAMPLES } from '../constants/mockSamples';
import { TRANSLATIONS } from '../constants/translations';
import { calculateBatchStats, formatPercentFormula } from '../logic/batchAnalytics';
import { createResultProcessor } from '../logic/resultProcessor';
import { useIshiStore } from '../store/useIshiStore';
import type { ScanBatchRecord, ScanSource } from '../types/detection';
import { PatternIcon } from './PatternIcon';

type WaffleTone = 'ripe' | 'near_ripe' | 'unripe';

function buildWaffleCells(ripePct: number, nearPct: number, total: number): WaffleTone[] {
  if (total <= 0) return [];
  const ripeCells = Math.min(100, Math.max(0, Math.round(ripePct)));
  const nearCells = Math.min(100 - ripeCells, Math.max(0, Math.round(nearPct)));
  const unripeCells = Math.max(0, 100 - ripeCells - nearCells);
  return [
    ...Array<WaffleTone>(ripeCells).fill('ripe'),
    ...Array<WaffleTone>(nearCells).fill('near_ripe'),
    ...Array<WaffleTone>(unripeCells).fill('unripe'),
  ];
}

function downloadBatchesCsv(records: ScanBatchRecord[]) {
  if (records.length === 0) return;
  const header = 'Batch Title,Source,Timestamp,Total Tomatoes,Ripe Count,Ripe %,Nearly Ripe Count,Nearly Ripe %,Unripe Count,Unripe %';
  const lines = records.map((b) =>
    [
      `"${b.title.replace(/"/g, '""')}"`,
      b.source,
      b.timestampIso,
      b.stats.totalTomatoes,
      b.stats.ripeCount,
      b.stats.ripePercent.toFixed(1),
      b.stats.nearRipeCount,
      b.stats.nearRipePercent.toFixed(1),
      b.stats.unripeCount,
      b.stats.unripePercent.toFixed(1),
    ].join(',')
  );
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'ishilens-harvest-batches.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}

export function HarvestDashboardScreen() {
  const language = useIshiStore((s) => s.language);
  const marketGoal = useIshiStore((s) => s.marketGoal);
  const activeBatch = useIshiStore((s) => s.activeBatch);
  const batchHistory = useIshiStore((s) => s.batchHistory);

  const setScreen = useIshiStore((s) => s.setScreen);
  const setDemoSandbox = useIshiStore((s) => s.setDemoSandbox);
  const setActiveSampleIndex = useIshiStore((s) => s.setActiveSampleIndex);
  const pushFrameResult = useIshiStore((s) => s.pushFrameResult);
  const recordBatchScan = useIshiStore((s) => s.recordBatchScan);
  const selectBatchFromHistory = useIshiStore((s) => s.selectBatchFromHistory);
  const clearBatchHistory = useIshiStore((s) => s.clearBatchHistory);

  const t = TRANSLATIONS[language];
  const currentBatch = activeBatch ?? batchHistory[0] ?? null;

  const handleLoadFloorDemo = () => {
    const sample = DEMO_SAMPLES[0];
    const frame = sample.frames[0];
    const processor = createResultProcessor();
    const processed = processor.processFrame(frame.detections, {
      language,
      marketGoal,
      scanMode: 'both',
    });
    const stats = calculateBatchStats(processed.detections);

    setDemoSandbox(true);
    setActiveSampleIndex(0);
    pushFrameResult({
      detections: processed.detections,
      summary: processed.summary,
      inferenceMs: frame.inference_ms,
      lightingWarning: frame.lighting_warning,
      lightingTone: sample.lightingTone,
    });

    const record: ScanBatchRecord = {
      id: `demo-floor-${Date.now()}`,
      timestampIso: new Date().toISOString(),
      source: 'demo',
      title: t.scanner.sampleFloorBatch,
      imageUrl: sample.imageUrl,
      imageWidth: sample.naturalWidth,
      imageHeight: sample.naturalHeight,
      detections: processed.detections,
      stats,
      inferenceMs: frame.inference_ms,
    };
    recordBatchScan(record);
  };

  const sourceLabel = (src: ScanSource): string => {
    if (src === 'camera') return t.dashboard.sourceCamera;
    if (src === 'upload') return t.dashboard.sourceUpload;
    return t.dashboard.sourceDemo;
  };

  if (!currentBatch) {
    return (
      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="field-card rounded-2xl p-8 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E4F2EB] text-[#124E3B] flex items-center justify-center border border-[#A7D4BE]">
            <BarChart3 className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#124E3B]">
            {t.dashboard.emptyTitle}
          </h2>
          <p className="text-sm text-[#516159] prose-measure mx-auto">
            {t.dashboard.emptyBody}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setScreen('scanner')}
              className="min-h-11 px-5 rounded-xl bg-[#124E3B] hover:bg-[#0B382A] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer press-tactile"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.goToScanner}</span>
            </button>
            <button
              type="button"
              onClick={handleLoadFloorDemo}
              className="min-h-11 px-5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer press-tactile"
            >
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.runFloorDemo}</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const { stats } = currentBatch;
  const waffleCells = buildWaffleCells(
    stats.ripePercent,
    stats.nearRipePercent,
    stats.totalTomatoes
  );

  const dispatchVerdict =
    stats.totalTomatoes === 0
      ? ''
      : stats.ripePercent >= 50
      ? t.farmerGuide.verdictImmediate
      : stats.ripePercent + stats.nearRipePercent >= 60
      ? t.farmerGuide.verdictSplit
      : t.farmerGuide.verdictHold;

  const pieData = [
    {
      name: t.batch.ripeLabel,
      value: stats.ripePercent,
      count: stats.ripeCount,
      pattern: 'criss_cross_grid' as const,
      patternName: t.scanner.patternRipeName,
      color: STATE_THEMES.ripe.chartHex,
      theme: STATE_THEMES.ripe,
    },
    {
      name: t.batch.nearRipeLabel,
      value: stats.nearRipePercent,
      count: stats.nearRipeCount,
      pattern: 'slanting_lines' as const,
      patternName: t.scanner.patternNearName,
      color: STATE_THEMES.near_ripe.chartHex,
      theme: STATE_THEMES.near_ripe,
    },
    {
      name: t.batch.unripeLabel,
      value: stats.unripePercent,
      count: stats.unripeCount,
      pattern: 'polka_dots' as const,
      patternName: t.scanner.patternUnripeName,
      color: STATE_THEMES.unripe.chartHex,
      theme: STATE_THEMES.unripe,
    },
  ].filter((d) => d.count > 0);

  const barData = [
    {
      category: t.batch.ripeLabel,
      count: stats.ripeCount,
      percent: stats.ripePercent,
      fill: STATE_THEMES.ripe.chartHex,
    },
    {
      category: t.batch.nearRipeLabel,
      count: stats.nearRipeCount,
      percent: stats.nearRipePercent,
      fill: STATE_THEMES.near_ripe.chartHex,
    },
    {
      category: t.batch.unripeLabel,
      count: stats.unripeCount,
      percent: stats.unripePercent,
      fill: STATE_THEMES.unripe.chartHex,
    },
  ];

  const batchCompareData = batchHistory.slice(0, 6).map((b, idx) => ({
    name: `Batch #${batchHistory.length - idx}`,
    ripe: b.stats.ripePercent,
    nearRipe: b.stats.nearRipePercent,
    unripe: b.stats.unripePercent,
  }));

  const crateCards = [
    {
      title: t.farmerGuide.crateRipeTitle,
      action: t.farmerGuide.crateRipeAction,
      count: stats.ripeCount,
      pct: stats.ripePercent,
      pattern: 'criss_cross_grid' as const,
      patternName: t.scanner.patternRipeName,
      theme: STATE_THEMES.ripe,
    },
    {
      title: t.farmerGuide.crateNearTitle,
      action: t.farmerGuide.crateNearAction,
      count: stats.nearRipeCount,
      pct: stats.nearRipePercent,
      pattern: 'slanting_lines' as const,
      patternName: t.scanner.patternNearName,
      theme: STATE_THEMES.near_ripe,
    },
    {
      title: t.farmerGuide.crateUnripeTitle,
      action: t.farmerGuide.crateUnripeAction,
      count: stats.unripeCount,
      pct: stats.unripePercent,
      pattern: 'polka_dots' as const,
      patternName: t.scanner.patternUnripeName,
      theme: STATE_THEMES.unripe,
    },
  ];

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-panel-reveal">
      {/* Header Banner */}
      <section
        className="rounded-2xl border border-[#D6D3C4] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        style={{
          background: 'linear-gradient(125deg, #FFFFFF 0%, #FAFBF7 58%, #EBF4EE 100%)',
          boxShadow:
            '0 10px 28px -12px rgba(18, 78, 59, 0.1), 0 2px 6px -1px rgba(18, 78, 59, 0.04)',
        }}
      >
        <div>
          <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#124E3B]">
            {t.dashboard.title}
          </h2>
          <p className="text-sm text-[#516159] mt-1 prose-measure">{t.dashboard.subtitle}</p>
          <p className="text-xs font-bold text-[#2E3D36] mt-2.5">
            Active Batch: <span className="text-[#124E3B]">{currentBatch.title}</span> (
            {sourceLabel(currentBatch.source)} ·{' '}
            {new Date(currentBatch.timestampIso).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
            )
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setScreen('scanner')}
            className="min-h-11 px-4 rounded-xl bg-[#124E3B] hover:bg-[#0B382A] text-white text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer press-tactile"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>{t.dashboard.goToScanner}</span>
          </button>
          <button
            type="button"
            onClick={handleLoadFloorDemo}
            className="min-h-11 px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer press-tactile"
          >
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
            <span>{t.dashboard.runFloorDemo}</span>
          </button>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-numeric">
        <div className="bg-[#E4F2EB] border border-[#A7D4BE] rounded-2xl p-4 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0B382A]">
            {t.batch.totalLabel}
          </p>
          <p className="text-3xl font-bold text-[#124E3B] mt-1.5">{stats.totalTomatoes}</p>
          <p className="text-xs font-semibold text-[#2E3D36] mt-1">
            {stats.totalTomatoes > 0 ? '100.0% graded batch' : '0 graded'}
          </p>
        </div>

        <div
          style={{
            backgroundColor: STATE_THEMES.ripe.badgeBgHex,
            borderColor: STATE_THEMES.ripe.badgeBorderHex,
            color: STATE_THEMES.ripe.badgeInkHex,
          }}
          className="border rounded-2xl p-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase">{t.batch.ripeLabel}</span>
            <PatternIcon pattern="criss_cross_grid" size={20} />
          </div>
          <p className="text-3xl font-bold mt-1.5">{stats.ripePercent.toFixed(1)}%</p>
          <p className="text-xs font-bold mt-1">
            {stats.ripeCount} / {stats.totalTomatoes} · {t.scanner.patternRipeName}
          </p>
        </div>

        <div
          style={{
            backgroundColor: STATE_THEMES.near_ripe.badgeBgHex,
            borderColor: STATE_THEMES.near_ripe.badgeBorderHex,
            color: STATE_THEMES.near_ripe.badgeInkHex,
          }}
          className="border rounded-2xl p-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase">{t.batch.nearRipeLabel}</span>
            <PatternIcon pattern="slanting_lines" size={20} />
          </div>
          <p className="text-3xl font-bold mt-1.5">{stats.nearRipePercent.toFixed(1)}%</p>
          <p className="text-xs font-bold mt-1">
            {stats.nearRipeCount} / {stats.totalTomatoes} · {t.scanner.patternNearName}
          </p>
        </div>

        <div
          style={{
            backgroundColor: STATE_THEMES.unripe.badgeBgHex,
            borderColor: STATE_THEMES.unripe.badgeBorderHex,
            color: STATE_THEMES.unripe.badgeInkHex,
          }}
          className="border rounded-2xl p-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase">{t.batch.unripeLabel}</span>
            <PatternIcon pattern="polka_dots" size={20} />
          </div>
          <p className="text-3xl font-bold mt-1.5">{stats.unripePercent.toFixed(1)}%</p>
          <p className="text-xs font-bold mt-1">
            {stats.unripeCount} / {stats.totalTomatoes} · {t.scanner.patternUnripeName}
          </p>
        </div>
      </section>

      {/* Farmer Crate Sorting & Dispatch Plan */}
      <section className="field-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#124E3B]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#124E3B]">
              {t.farmerGuide.title}
            </h3>
          </div>
          {dispatchVerdict && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4F2EB] border border-[#A7D4BE] text-xs font-bold text-[#0B382A]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{dispatchVerdict}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {crateCards.map((crate) => (
            <div
              key={crate.pattern}
              style={{
                backgroundColor: crate.theme.badgeBgHex,
                borderColor: crate.theme.badgeBorderHex,
                color: crate.theme.badgeInkHex,
              }}
              className="border rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold leading-snug">{crate.title}</p>
                  <p className="text-xs font-semibold opacity-90 mt-0.5">{crate.patternName}</p>
                </div>
                <PatternIcon pattern={crate.pattern} size={24} />
              </div>
              <div className="flex items-baseline justify-between pt-2 border-t border-black/10 font-numeric">
                <span className="text-2xl font-bold">
                  {crate.count} <span className="text-xs font-semibold">({crate.pct.toFixed(1)}%)</span>
                </span>
                <span className="text-xs font-bold">{crate.action}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Charts Section: Donut + Bar Chart + 100-Unit Accessible Field Waffle Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Donut Chart with Centered Total & Non-Clipping Labels */}
        <div className="field-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
          <h3 className="font-display text-lg font-bold text-[#124E3B]">
            {t.dashboard.pieChartTitle}
          </h3>

          <div className="relative w-full h-64" data-testid="dashboard-pie-chart">
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%" minWidth={220} minHeight={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                      label={({ value }) => `${Number(value).toFixed(1)}%`}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => `${Number(val).toFixed(1)}%`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center font-numeric">
                  <span className="text-2xl font-bold text-[#124E3B] leading-none">
                    {stats.totalTomatoes}
                  </span>
                  <span className="text-[11px] font-bold text-[#516159] mt-0.5">
                    {t.batch.totalLabel}
                  </span>
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#516159]">
                0 tomatoes detected.
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5E2D6] text-[11px] font-bold">
            {pieData.map((entry) => (
              <div
                key={entry.pattern}
                className="flex items-center gap-1.5"
                style={{ color: entry.theme.badgeInkHex }}
              >
                <PatternIcon pattern={entry.pattern} size={14} />
                <span className="truncate">{entry.value.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Bar Chart of Graded Counts with Direct Data Labels */}
        <div className="field-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#124E3B]">
              {t.dashboard.barChartTitle}
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E4F2EB] text-[#124E3B] text-xs font-bold font-numeric">
              {t.batch.totalLabel}: {stats.totalTomatoes}
            </span>
          </div>

          <div className="w-full h-64" data-testid="dashboard-bar-chart">
            <ResponsiveContainer width="100%" height="100%" minWidth={220} minHeight={220}>
              <BarChart data={barData} margin={{ top: 24, right: 16, left: -12, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2D6" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: '#111C17', fontWeight: 600 }}
                  interval={0}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#516159' }}
                />
                <Tooltip />
                <Bar dataKey="count" name={t.batch.countCol} radius={[8, 8, 0, 0]} maxBarSize={56}>
                  <LabelList
                    dataKey="count"
                    position="top"
                    style={{ fill: '#111C17', fontWeight: 700, fontSize: 12 }}
                  />
                  {barData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Accessible 100-Unit Field Waffle Grid (1 Square = 1%) */}
        <div className="field-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#124E3B]">
              {t.dashboard.waffleTitle}
            </h3>
            <p className="text-xs text-[#516159] mt-0.5">{t.dashboard.waffleSubtitle}</p>
          </div>

          <div
            data-testid="dashboard-waffle-grid"
            className="grid grid-cols-10 gap-1.5 p-3 rounded-xl bg-[#FAF8F2] border border-[#D6D3C4]"
            role="img"
            aria-label={`${t.batch.ripeLabel} ${stats.ripePercent.toFixed(1)}%, ${t.batch.nearRipeLabel} ${stats.nearRipePercent.toFixed(1)}%, ${t.batch.unripeLabel} ${stats.unripePercent.toFixed(1)}%`}
          >
            {waffleCells.map((tone, idx) => {
              const bg =
                tone === 'ripe'
                  ? STATE_THEMES.ripe.chartHex
                  : tone === 'near_ripe'
                  ? STATE_THEMES.near_ripe.chartHex
                  : STATE_THEMES.unripe.chartHex;
              const patternCss =
                tone === 'ripe'
                  ? 'repeating-linear-gradient(45deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 5px)'
                  : tone === 'near_ripe'
                  ? 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.34) 0 2px, transparent 2px 5px)'
                  : 'radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px)';
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: bg,
                    backgroundImage: patternCss,
                    backgroundSize: tone === 'unripe' ? '6px 6px' : undefined,
                  }}
                  className="aspect-square rounded-[3px]"
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#2E3D36]">
            <span className="inline-flex items-center gap-1" style={{ color: STATE_THEMES.ripe.badgeInkHex }}>
              <PatternIcon pattern="criss_cross_grid" size={13} />
              {t.batch.ripeLabel}
            </span>
            <span className="inline-flex items-center gap-1" style={{ color: STATE_THEMES.near_ripe.badgeInkHex }}>
              <PatternIcon pattern="slanting_lines" size={13} />
              {t.batch.nearRipeLabel}
            </span>
            <span className="inline-flex items-center gap-1" style={{ color: STATE_THEMES.unripe.badgeInkHex }}>
              <PatternIcon pattern="polka_dots" size={13} />
              {t.batch.unripeLabel}
            </span>
          </div>
        </div>
      </section>

      {/* Multi-Batch Percentage Comparison Chart when >= 2 distinct batches recorded */}
      {batchCompareData.length >= 2 && (
        <section className="field-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-lg font-bold text-[#124E3B]">
            Batch-to-Batch Percentage Comparison (%)
          </h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={240} minHeight={220}>
              <BarChart data={batchCompareData} margin={{ top: 10, right: 16, left: -8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2D6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#111C17' }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 12, fill: '#516159' }} />
                <Tooltip formatter={(val) => `${Number(val).toFixed(1)}%`} />
                <Legend />
                <Bar
                  dataKey="ripe"
                  stackId="a"
                  name={t.batch.ripeLabel}
                  fill={STATE_THEMES.ripe.chartHex}
                  maxBarSize={72}
                />
                <Bar
                  dataKey="nearRipe"
                  stackId="a"
                  name={t.batch.nearRipeLabel}
                  fill={STATE_THEMES.near_ripe.chartHex}
                  maxBarSize={72}
                />
                <Bar
                  dataKey="unripe"
                  stackId="a"
                  name={t.batch.unripeLabel}
                  fill={STATE_THEMES.unripe.chartHex}
                  maxBarSize={72}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Percentage Calculation Table */}
      <section className="field-card rounded-2xl p-5 space-y-3">
        <h3 className="font-display text-lg font-bold text-[#124E3B]">{t.batch.title}</h3>
        <div className="overflow-x-auto border border-[#D6D3C4] rounded-xl">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="bg-[#EFECE2] text-[#111C17] border-b border-[#D6D3C4]">
                <th className="py-2.5 px-3 font-bold">{t.batch.categoryCol}</th>
                <th className="py-2.5 px-3 font-bold">{t.batch.patternCol}</th>
                <th className="py-2.5 px-3 font-bold text-right">{t.batch.countCol}</th>
                <th className="py-2.5 px-3 font-bold">{t.batch.formulaCol}</th>
                <th className="py-2.5 px-3 font-bold text-right">{t.batch.percentCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2D6]">
              <tr className="bg-white">
                <td className="py-2.5 px-3 font-bold">{t.batch.ripeLabel}</td>
                <td className="py-2.5 px-3">
                  <span className="inline-flex items-center gap-2">
                    <span style={{ color: STATE_THEMES.ripe.badgeInkHex }}>
                      <PatternIcon pattern="criss_cross_grid" size={18} />
                    </span>
                    {t.scanner.patternRipeName}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right font-bold font-numeric">{stats.ripeCount}</td>
                <td className="py-2.5 px-3 font-mono text-xs text-[#2E3D36]">
                  {formatPercentFormula(stats.ripeCount, stats.totalTomatoes)}
                </td>
                <td className="py-2.5 px-3 text-right font-bold font-numeric">
                  {stats.ripePercent.toFixed(1)}%
                </td>
              </tr>
              <tr className="bg-white">
                <td className="py-2.5 px-3 font-bold">{t.batch.nearRipeLabel}</td>
                <td className="py-2.5 px-3">
                  <span className="inline-flex items-center gap-2">
                    <span style={{ color: STATE_THEMES.near_ripe.badgeInkHex }}>
                      <PatternIcon pattern="slanting_lines" size={18} />
                    </span>
                    {t.scanner.patternNearName}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right font-bold font-numeric">
                  {stats.nearRipeCount}
                </td>
                <td className="py-2.5 px-3 font-mono text-xs text-[#2E3D36]">
                  {formatPercentFormula(stats.nearRipeCount, stats.totalTomatoes)}
                </td>
                <td className="py-2.5 px-3 text-right font-bold font-numeric">
                  {stats.nearRipePercent.toFixed(1)}%
                </td>
              </tr>
              <tr className="bg-white">
                <td className="py-2.5 px-3 font-bold">{t.batch.unripeLabel}</td>
                <td className="py-2.5 px-3">
                  <span className="inline-flex items-center gap-2">
                    <span style={{ color: STATE_THEMES.unripe.badgeInkHex }}>
                      <PatternIcon pattern="polka_dots" size={18} />
                    </span>
                    {t.scanner.patternUnripeName}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right font-bold font-numeric">
                  {stats.unripeCount}
                </td>
                <td className="py-2.5 px-3 font-mono text-xs text-[#2E3D36]">
                  {formatPercentFormula(stats.unripeCount, stats.totalTomatoes)}
                </td>
                <td className="py-2.5 px-3 text-right font-bold font-numeric">
                  {stats.unripePercent.toFixed(1)}%
                </td>
              </tr>
              <tr className="bg-[#FAF8F2] font-bold text-[#124E3B]">
                <td className="py-2.5 px-3" colSpan={2}>
                  {t.batch.totalLabel}
                </td>
                <td className="py-2.5 px-3 text-right font-numeric">{stats.totalTomatoes}</td>
                <td className="py-2.5 px-3 font-mono text-xs">
                  {stats.totalTomatoes} / {stats.totalTomatoes} × 100
                </td>
                <td className="py-2.5 px-3 text-right font-numeric">
                  {stats.totalTomatoes > 0 ? '100.0%' : '0.0%'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Scanned Batch History Table + CSV Export */}
      <section className="field-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#124E3B]">
            {t.dashboard.historyTitle}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadBatchesCsv(batchHistory)}
              className="min-h-9 px-3 rounded-lg border border-[#A7D4BE] bg-[#E4F2EB] hover:bg-[#D4EBD9] text-xs font-bold text-[#124E3B] inline-flex items-center gap-1.5 cursor-pointer press-tactile"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.dashboard.exportCsv}</span>
            </button>
            <button
              type="button"
              onClick={clearBatchHistory}
              className="min-h-9 px-3 rounded-lg border border-[#D6D3C4] hover:bg-[#FEF2F2] hover:border-[#DC2626] text-xs font-bold text-[#516159] hover:text-[#991B1B] inline-flex items-center gap-1.5 cursor-pointer press-tactile"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.dashboard.clearHistory}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#D6D3C4] rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="bg-[#EFECE2] text-[#111C17] border-b border-[#D6D3C4]">
                <th className="py-2.5 px-3 font-bold">{t.dashboard.batchCol}</th>
                <th className="py-2.5 px-3 font-bold">{t.dashboard.sourceCol}</th>
                <th className="py-2.5 px-3 font-bold text-right">{t.dashboard.totalCol}</th>
                <th className="py-2.5 px-3 font-bold text-right">{t.dashboard.ripeCol}</th>
                <th className="py-2.5 px-3 font-bold text-right">{t.dashboard.nearCol}</th>
                <th className="py-2.5 px-3 font-bold text-right">{t.dashboard.unripeCol}</th>
                <th className="py-2.5 px-3 font-bold text-right">{t.dashboard.actionCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2D6]">
              {batchHistory.map((item) => {
                const isSelected = currentBatch.id === item.id;
                return (
                  <tr key={item.id} className={isSelected ? 'bg-[#E4F2EB]' : 'bg-white'}>
                    <td className="py-2.5 px-3 font-bold text-[#111C17]">{item.title}</td>
                    <td className="py-2.5 px-3 text-[#516159]">{sourceLabel(item.source)}</td>
                    <td className="py-2.5 px-3 text-right font-bold font-numeric">
                      {item.stats.totalTomatoes}
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric">
                      {item.stats.ripeCount} ({item.stats.ripePercent.toFixed(1)}%)
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric">
                      {item.stats.nearRipeCount} ({item.stats.nearRipePercent.toFixed(1)}%)
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric">
                      {item.stats.unripeCount} ({item.stats.unripePercent.toFixed(1)}%)
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => selectBatchFromHistory(item.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer press-tactile ${
                          isSelected
                            ? 'bg-[#124E3B] text-white border-[#124E3B]'
                            : 'bg-white text-[#124E3B] border-[#124E3B] hover:bg-[#E4F2EB]'
                        }`}
                      >
                        {t.dashboard.viewBatch}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
