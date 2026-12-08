import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Send } from 'lucide-react';
import {
  CitizenReport,
  HealthState,
  INITIAL_CITIZEN_REPORTS,
  RIVER_STATIONS,
} from '../data/narmadaArchitecture';

const STORAGE_KEY = 'narmadawatch_citizen_reports_v1';
const CREDITS_KEY = 'narmadawatch_steward_credits_v1';

interface CitizenPortalProps {
  onReportSubmitted?: () => void;
}

function severityLabel(severity: HealthState) {
  if (severity === 'critical') return '✖ Critical';
  if (severity === 'elevated') return '▲ Elevated';
  return '● Low';
}

function severityClass(severity: HealthState) {
  if (severity === 'critical') return 'text-rose-700';
  if (severity === 'elevated') return 'text-amber-700';
  return 'text-emerald-700';
}

export function CitizenPortal({ onReportSubmitted }: CitizenPortalProps) {
  const [reports, setReports] = useState<CitizenReport[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_CITIZEN_REPORTS;
  });

  const [stewardCredits, setStewardCredits] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(CREDITS_KEY);
      if (saved) return Number(saved) || 120;
    } catch {
      // Ignore storage errors
    }
    return 120;
  });

  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [stationId, setStationId] = useState<string>('omkareshwar');
  const [ghatName, setGhatName] = useState<string>('Nagar Ghat Eastern Steps');
  const [category, setCategory] = useState<CitizenReport['category']>('Solid & Ritual Waste');
  const [severity, setSeverity] = useState<HealthState>('elevated');
  const [stewardName, setStewardName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [submitBanner, setSubmitBanner] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // Ignore storage errors
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(CREDITS_KEY, String(stewardCredits));
    } catch {
      // Ignore storage errors
    }
  }, [stewardCredits]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ghatName.trim() || !description.trim()) return;

    const actionMap: Record<CitizenReport['category'], string> = {
      'Industrial Foam / Dye': 'Queued for AI Plume Match + MPPCB Show-Cause Dispatch',
      'Untreated Sewage Nallah': 'Correlating with nearest buoy BOD + Municipal Interceptor Ticket',
      'Solid & Ritual Waste': 'Narmada Mitra Cleanup Squad + Ghat Compactor Alerted',
      'Algal Bloom / Runoff': 'Eco-Club Nitrate Strip Verification + Buffer Advisory',
    };

    const newReport: CitizenReport = {
      id: `REP-${Math.floor(2100 + Math.random() * 800)}`,
      stationId,
      ghatName: ghatName.trim(),
      category,
      severity,
      description: description.trim(),
      stewardName: stewardName.trim() || 'Citizen Steward',
      timestamp: 'Just now',
      status: severity === 'critical' ? 'Dispatched' : 'Needs Verification',
      verifications: 1,
      aiConfidence: severity === 'critical' ? 93 : 87,
      assignedAction: actionMap[category],
    };

    setReports((prev) => [newReport, ...prev]);
    setStewardCredits((c) => c + 20);
    setDescription('');
    setSubmitBanner(`Ticket ${newReport.id} ingested into AI Attribution Queue (+20 Steward Credits).`);
    onReportSubmitted?.();
    window.setTimeout(() => setSubmitBanner(''), 5000);
  };

  const handleVerify = (id: string) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextCount = r.verifications + 1;
        return {
          ...r,
          verifications: nextCount,
          status: nextCount >= 3 && r.status === 'Needs Verification' ? 'Dispatched' : r.status,
        };
      })
    );
    setStewardCredits((c) => c + 15);
  };

  const handleResolve = (id: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'Resolved',
              assignedAction: 'Verified clean by citizen ground-truth & ledger updated',
            }
          : r
      )
    );
    setStewardCredits((c) => c + 25);
  };

  const visibleReports = reports.filter(
    (r) => filterStatus === 'All' || r.status === filterStatus
  );

  return (
    <section id="citizen-portal" className="py-14 border-b border-slate-200 bg-white">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-emerald-700 tracking-wide uppercase mb-2">
              03. Citizen Participation &amp; Ground-Truthing Loop
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
              Narmada Mitra Civic Observation &amp; Verification Desk
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              Citizens act as both early sensors and field verifiers. Submit a geo-tagged observation below or peer-verify
              an open ghat alert to calibrate AI detection and mobilize cleanups.
            </p>
          </div>

          <div className="border border-slate-200 rounded-lg px-5 py-3 bg-slate-50 flex items-center gap-6 shrink-0">
            <div>
              <div className="text-[11px] font-mono text-slate-500">Your Steward Credits</div>
              <div className="text-xl font-mono font-semibold text-emerald-700">{stewardCredits} pts</div>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <div className="text-[11px] font-mono text-slate-500">Open Basin Tickets</div>
              <div className="text-xl font-mono font-semibold text-slate-900">
                {reports.filter((r) => r.status !== 'Resolved').length}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Submit Observation Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 border border-slate-200 rounded-lg p-6 bg-slate-50/70 space-y-4"
          >
            <h3 className="font-display text-base font-semibold text-slate-900">
              Log New River Observation
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="report-station" className="block text-xs font-medium text-slate-700 mb-1">
                  River Reach
                </label>
                <select
                  id="report-station"
                  value={stationId}
                  onChange={(e) => setStationId(e.target.value)}
                  className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  {RIVER_STATIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.reachKm} km)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="report-ghat" className="block text-xs font-medium text-slate-700 mb-1">
                  Specific Ghat or Outfall
                </label>
                <input
                  id="report-ghat"
                  type="text"
                  required
                  value={ghatName}
                  onChange={(e) => setGhatName(e.target.value)}
                  placeholder="e.g., Sethani Ghat Steps"
                  className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="report-category" className="block text-xs font-medium text-slate-700 mb-1">
                  Pollution Category
                </label>
                <select
                  id="report-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CitizenReport['category'])}
                  className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <option value="Industrial Foam / Dye">Industrial Foam / Dye</option>
                  <option value="Untreated Sewage Nallah">Untreated Sewage Nallah</option>
                  <option value="Solid & Ritual Waste">Solid &amp; Ritual Waste</option>
                  <option value="Algal Bloom / Runoff">Algal Bloom / Runoff</option>
                </select>
              </div>

              <div>
                <label htmlFor="report-severity" className="block text-xs font-medium text-slate-700 mb-1">
                  Observed Severity
                </label>
                <select
                  id="report-severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as HealthState)}
                  className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <option value="nominal">Low (Preventive Watch)</option>
                  <option value="elevated">Elevated (Cleanup Needed)</option>
                  <option value="critical">Critical (Active Discharge)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="report-steward" className="block text-xs font-medium text-slate-700 mb-1">
                Steward Name (Optional)
              </label>
              <input
                id="report-steward"
                type="text"
                value={stewardName}
                onChange={(e) => setStewardName(e.target.value)}
                placeholder="e.g., Priya Sharma"
                className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
              />
            </div>

            <div>
              <label htmlFor="report-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Field Observation Details
              </label>
              <textarea
                id="report-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe water color, odor, floating waste density, or nallah flow..."
                className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
              />
            </div>

            {submitBanner && (
              <div className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                {submitBanner}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              Submit Citizen Report
            </button>
          </form>

          {/* Right: Live Verification & Action Queue */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Live Verification &amp; Dispatch Queue
              </h3>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                {['All', 'Needs Verification', 'Dispatched', 'Resolved'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterStatus(tab)}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filterStatus === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {visibleReports.length === 0 ? (
              <div className="border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
                No citizen observations in this status filter.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                {visibleReports.map((rep) => (
                  <article key={rep.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                        <span className="font-semibold text-slate-700">{rep.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className={severityClass(rep.severity)}>
                          {severityLabel(rep.severity)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{rep.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rep.timestamp}</span>
                      </div>

                      <h4 className="font-display text-base font-semibold text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                        <span>{rep.ghatName}</span>
                      </h4>

                      <p className="text-sm text-slate-600 leading-relaxed">{rep.description}</p>

                      <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500">
                        <span>Steward: {rep.stewardName}</span>
                        <span aria-hidden="true">·</span>
                        <span>AI Match: {rep.aiConfidence}%</span>
                        <span aria-hidden="true">·</span>
                        <span>Peer Checks: {rep.verifications}</span>
                      </div>

                      <div className="text-xs text-slate-700 pt-1">
                        <span className="font-medium text-slate-900">System Route: </span>
                        {rep.assignedAction}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-end gap-2 shrink-0">
                      <span className="text-xs font-mono font-semibold text-slate-800 whitespace-nowrap">
                        Status: {rep.status}
                      </span>

                      {rep.status !== 'Resolved' ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerify(rep.id)}
                            className="px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Verify (+15 pts)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolve(rep.id)}
                            className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Resolve (+25 pts)
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Closed Loop
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
