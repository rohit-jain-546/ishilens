import { BarChart3, Camera } from 'lucide-react';
import { HarvestDashboardScreen } from './components/HarvestDashboardScreen';
import { PortalHeader } from './components/PortalHeader';
import { ScannerPortalScreen } from './components/ScannerPortalScreen';
import { TRANSLATIONS } from './constants/translations';
import { useBackendHealth } from './hooks/useBackendHealth';
import { releaseCameraStream } from './hooks/useCameraStream';
import { useIshiStore } from './store/useIshiStore';

export default function App() {
  const screen = useIshiStore((s) => s.screen);
  const demoSandbox = useIshiStore((s) => s.demoSandbox);
  const language = useIshiStore((s) => s.language);
  const batchCount = useIshiStore((s) => s.batchHistory.length);
  const setScreen = useIshiStore((s) => s.setScreen);
  const setCameraActive = useIshiStore((s) => s.setCameraActive);

  useBackendHealth(!demoSandbox);
  const t = TRANSLATIONS[language];

  const handleMobileNav = (target: 'scanner' | 'dashboard') => {
    if (target === 'dashboard') {
      releaseCameraStream();
      setCameraActive(false);
    }
    setScreen(target);
  };

  return (
    <div className="min-h-screen flex flex-col agri-field-backdrop text-[#111C17] pb-20 md:pb-0">
      <PortalHeader />

      <div className="flex-1">
        {screen === 'scanner' ? <ScannerPortalScreen /> : <HarvestDashboardScreen />}
      </div>

      <footer className="bg-[#FDFCF8]/90 backdrop-blur-xs border-t border-[#D6D3C4] py-3.5 px-4 text-center text-xs text-[#516159]">
        IshiLens — Accessible Crop &amp; Tomato Ripeness Inspection Portal · Pattern-Coded Grading
        (Ripe: Criss-Cross Grid | Near Ripe: Slanting Lines | Unripe: Polka Dots)
      </footer>

      {/* Mobile App Bottom Thumb Navigation Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FDFCF8]/95 backdrop-blur-md border-t border-[#D6D3C4] px-3 pt-1.5 pb-safe-nav shadow-[0_-8px_24px_-8px_rgba(18,78,59,0.16)]"
      >
        <div className="max-w-md mx-auto grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleMobileNav('scanner')}
            aria-current={screen === 'scanner' ? 'page' : undefined}
            className={`hover-lift-surface min-h-12 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer press-tactile ${
              screen === 'scanner'
                ? 'bg-[#124E3B] text-white shadow-xs'
                : 'bg-[#EFECE2] text-[#2E3D36] hover:text-[#111C17]'
            }`}
          >
            <Camera className="w-4 h-4 shrink-0 hover-lift-target" aria-hidden="true" />
            <span className="truncate">{t.nav.scan}</span>
          </button>

          <button
            type="button"
            onClick={() => handleMobileNav('dashboard')}
            aria-current={screen === 'dashboard' ? 'page' : undefined}
            className={`hover-lift-surface min-h-12 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer press-tactile ${
              screen === 'dashboard'
                ? 'bg-[#124E3B] text-white shadow-xs'
                : 'bg-[#EFECE2] text-[#2E3D36] hover:text-[#111C17]'
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0 hover-lift-target" aria-hidden="true" />
            <span className="truncate">{t.nav.dashboard}</span>
            {batchCount > 0 && (
              <span
                className={`px-1.5 py-0.5 text-[11px] rounded-full font-numeric ${
                  screen === 'dashboard'
                    ? 'bg-white text-[#124E3B]'
                    : 'bg-[#124E3B] text-white'
                }`}
              >
                {batchCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </div>
  );
}
