import { useState } from 'react';
import { ArrowDownRight, Waves } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { SystemFlowchart } from './components/SystemFlowchart';
import { BasinTelemetry } from './components/BasinTelemetry';
import { CitizenPortal } from './components/CitizenPortal';
import { ImpactModel } from './components/ImpactModel';
import { ScenarioId } from './data/narmadaArchitecture';

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('normal_flow');
  const [heroImgError, setHeroImgError] = useState<boolean>(false);

  const handleSimulateIncident = () => {
    setScenarioId((prev) =>
      prev === 'industrial_discharge' ? 'ghat_solid_waste' : 'industrial_discharge'
    );
    const el = document.getElementById('flowchart');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar onSimulateIncident={handleSimulateIncident} />

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-[1400px] mx-auto px-6 py-10 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Hero Copy */}
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <p className="text-xs font-mono text-sky-700 tracking-wide uppercase mb-3">
                    Narmada River Basin · Amarkantak to Bharuch
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 tracking-tight leading-[1.12] text-balance">
                    Monitoring, Identifying &amp; Reducing Narmada River Pollution
                  </h1>
                  <p className="text-base text-slate-600 mt-4 leading-relaxed max-w-xl">
                    An integrated conservation architecture uniting solar IoT river buoys, satellite plume imaging, AI
                    source attribution, and Narmada Mitra citizen verification into one closed-loop workflow.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <a
                    href="#flowchart"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    Inspect System Flowchart
                    <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#citizen-portal"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    Report Ghat Issue
                  </a>
                </div>
              </div>

              {/* Right Hero Media */}
              <div className="lg:col-span-6">
                <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  {!heroImgError ? (
                    <img
                      src="/src/assets/images/hero_narmada_observatory_1796715781808.jpg"
                      alt="Aerial view of Narmada River stone ghats with a moored solar water quality monitoring buoy"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-sky-50 to-slate-100">
                      <Waves className="w-10 h-10 text-sky-700 mb-3" aria-hidden="true" />
                      <div className="font-display font-semibold text-slate-800">
                        Narmada Basin Observatory Network
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-1">
                        Continuous In-Situ Telemetry &amp; Citizen Stewardship
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4">
                    <div className="text-xs font-mono text-white/90">
                      Maheshwar Reach · Solar LoRaWAN Optical Buoy + Ghat Verification Node
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Basin Metrics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-200">
              <div>
                <div className="text-xs font-mono text-slate-500">Monitored River Span</div>
                <div className="text-2xl font-mono font-semibold text-slate-900 mt-1">
                  1,312 <span className="text-xs text-slate-500 font-normal">km</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-slate-500">IoT Buoy Stations</div>
                <div className="text-2xl font-mono font-semibold text-slate-900 mt-1">
                  48 <span className="text-xs text-slate-500 font-normal">nodes</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-slate-500">Narmada Mitra Stewards</div>
                <div className="text-2xl font-mono font-semibold text-emerald-700 mt-1">
                  12,480 <span className="text-xs text-slate-500 font-normal">citizens</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-slate-500">Basin Mean Dissolved O₂</div>
                <div className="text-2xl font-mono font-semibold text-sky-700 mt-1">
                  7.4 <span className="text-xs text-slate-500 font-normal">mg/L</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Interactive End-to-End Flowchart */}
        <SystemFlowchart scenarioId={scenarioId} onScenarioChange={setScenarioId} />

        {/* 2. Basin Longitudinal Telemetry & Source Attribution */}
        <BasinTelemetry />

        {/* 3. Citizen Participation & Verification Desk */}
        <CitizenPortal onReportSubmitted={() => setScenarioId('ghat_solid_waste')} />

        {/* 4. Data-Driven Conservation Impact Simulator */}
        <ImpactModel />
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-[1400px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-display font-semibold text-slate-900">NarmadaWatch</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Technology-Driven River Basin Conservation Architecture</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#flowchart" className="hover:text-slate-900 transition-colors">
              Flowchart
            </a>
            <a href="#telemetry" className="hover:text-slate-900 transition-colors">
              Telemetry
            </a>
            <a href="#citizen-portal" className="hover:text-slate-900 transition-colors">
              Citizen Portal
            </a>
            <a href="#impact-model" className="hover:text-slate-900 transition-colors">
              Impact Model
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
