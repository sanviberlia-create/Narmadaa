interface TopBarProps {
  onSimulateIncident: () => void;
}

export function TopBar({ onSimulateIncident }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 rounded"
        >
          NarmadaWatch
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#flowchart"
            className="hover:text-slate-900 hover:underline underline-offset-4 decoration-sky-600 transition-colors whitespace-nowrap shrink-0"
          >
            System Flowchart
          </a>
          <a
            href="#telemetry"
            className="hover:text-slate-900 hover:underline underline-offset-4 decoration-sky-600 transition-colors whitespace-nowrap shrink-0"
          >
            Basin Telemetry
          </a>
          <a
            href="#citizen-portal"
            className="hover:text-slate-900 hover:underline underline-offset-4 decoration-sky-600 transition-colors whitespace-nowrap shrink-0"
          >
            Citizen Portal
          </a>
          <a
            href="#impact-model"
            className="hover:text-slate-900 hover:underline underline-offset-4 decoration-sky-600 transition-colors whitespace-nowrap shrink-0"
          >
            Impact Model
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onSimulateIncident}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Simulate Incident
          </button>
        </div>
      </div>
    </header>
  );
}
