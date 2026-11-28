import { CvdSvgFilters } from './components/CvdSvgFilters';
import { HarvestDashboardScreen } from './components/HarvestDashboardScreen';
import { PortalHeader } from './components/PortalHeader';
import { ScannerPortalScreen } from './components/ScannerPortalScreen';
import { useBackendHealth } from './hooks/useBackendHealth';
import { useIshiStore } from './store/useIshiStore';

export default function App() {
  const screen = useIshiStore((s) => s.screen);
  const demoSandbox = useIshiStore((s) => s.demoSandbox);

  useBackendHealth(!demoSandbox);

  return (
    <div className="min-h-screen flex flex-col agri-field-backdrop text-[#111C17]">
      <CvdSvgFilters />
      <PortalHeader />

      <div className="flex-1">
        {screen === 'scanner' ? <ScannerPortalScreen /> : <HarvestDashboardScreen />}
      </div>

      <footer className="bg-[#FDFCF8]/90 backdrop-blur-xs border-t border-[#D6D3C4] py-3.5 px-4 text-center text-xs text-[#516159]">
        IshiLens — Accessible Crop &amp; Tomato Ripeness Inspection Portal · Pattern-Coded Grading
        (Ripe: Criss-Cross Grid | Near Ripe: Slanting Lines | Unripe: Polka Dots)
      </footer>
    </div>
  );
}
