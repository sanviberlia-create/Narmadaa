import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export function ImpactModel() {
  const [sensorDensity, setSensorDensity] = useState<number>(4);
  const [citizenParticipation, setCitizenParticipation] = useState<number>(62);
  const [stpInterception, setStpInterception] = useState<number>(74);
  const [riparianBufferM, setRiparianBufferM] = useState<number>(24);

  const projection = useMemo(() => {
    const startWqi = 68;
    const years = [2026, 2027, 2028, 2029, 2030, 2031];

    // Normalized conservation lift factor (0..1)
    const techScore =
      (sensorDensity / 8) * 0.22 +
      (citizenParticipation / 100) * 0.26 +
      (stpInterception / 100) * 0.36 +
      (riparianBufferM / 50) * 0.16;

    const baselineSeries = years.map((yr, i) => ({
      year: yr,
      wqi: Number(Math.max(46, startWqi - i * 2.1).toFixed(1)),
    }));

    const targetWqiYear5 = Math.min(96, 62 + techScore * 36);
    const interventionSeries = years.map((yr, i) => {
      const progress = i / (years.length - 1);
      const eased = 1 - Math.pow(1 - progress, 1.5);
      const wqi = startWqi + (targetWqiYear5 - startWqi) * eased;
      return { year: yr, wqi: Number(wqi.toFixed(1)) };
    });

    const bodReductionPct = Math.min(68, 12 + techScore * 56);
    const detectionLatencyHrs = Math.max(0.4, 18 - (sensorDensity * 1.4 + citizenParticipation * 0.08));
    const wasteDivertedTonnes = Math.round(420 + citizenParticipation * 16 + stpInterception * 11);

    return {
      years,
      baselineSeries,
      interventionSeries,
      year5Wqi: interventionSeries[interventionSeries.length - 1].wqi,
      bodReductionPct: Number(bodReductionPct.toFixed(1)),
      detectionLatencyHrs: Number(detectionLatencyHrs.toFixed(1)),
      wasteDivertedTonnes,
    };
  }, [sensorDensity, citizenParticipation, stpInterception, riparianBufferM]);

  const handleReset = () => {
    setSensorDensity(4);
    setCitizenParticipation(62);
    setStpInterception(74);
    setRiparianBufferM(24);
  };

  // SVG chart dimensions
  const w = 560;
  const h = 230;
  const padL = 44;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const toX = (idx: number) => padL + (idx / (projection.years.length - 1)) * plotW;
  const toY = (wqi: number) => padT + plotH - ((wqi - 40) / 60) * plotH;

  const baselinePath = projection.baselineSeries
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.wqi).toFixed(1)}`)
    .join(' ');

  const interventionPath = projection.interventionSeries
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.wqi).toFixed(1)}`)
    .join(' ');

  const areaPath = `${interventionPath} L ${toX(projection.years.length - 1).toFixed(1)} ${(
    padT + plotH
  ).toFixed(1)} L ${toX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  return (
    <section id="impact-model" className="py-14 bg-slate-50">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-sky-700 tracking-wide uppercase mb-2">
              04. Data-Driven Conservation Modeling
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
              5-Year Basin Recovery &amp; Pollution Reduction Simulator
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              Adjust technology deployment, citizen steward coverage, and infrastructure interception levers to model
              long-term Water Quality Index (WQI) recovery along the Narmada main stem.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Levers
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: 4 Parameter Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="slider-sensor" className="font-medium text-slate-800">
                    IoT Sensor Buoy Density
                  </label>
                  <span className="font-mono font-semibold text-sky-700">
                    {sensorDensity} stations / 100 km
                  </span>
                </div>
                <input
                  id="slider-sensor"
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={sensorDensity}
                  onChange={(e) => setSensorDensity(Number(e.target.value))}
                  className="w-full accent-sky-700 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                  <span>1 / 100 km</span>
                  <span>8 / 100 km</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="slider-citizen" className="font-medium text-slate-800">
                    Citizen Steward Coverage (Narmada Mitras)
                  </label>
                  <span className="font-mono font-semibold text-emerald-700">
                    {citizenParticipation}% active wards
                  </span>
                </div>
                <input
                  id="slider-citizen"
                  type="range"
                  min={10}
                  max={95}
                  step={1}
                  value={citizenParticipation}
                  onChange={(e) => setCitizenParticipation(Number(e.target.value))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                  <span>10% wards</span>
                  <span>95% wards</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="slider-stp" className="font-medium text-slate-800">
                    Smart STP &amp; Nallah Interception
                  </label>
                  <span className="font-mono font-semibold text-sky-700">
                    {stpInterception}% load treated
                  </span>
                </div>
                <input
                  id="slider-stp"
                  type="range"
                  min={20}
                  max={98}
                  step={1}
                  value={stpInterception}
                  onChange={(e) => setStpInterception(Number(e.target.value))}
                  className="w-full accent-sky-700 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                  <span>20% treated</span>
                  <span>98% treated</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="slider-buffer" className="font-medium text-slate-800">
                    Riparian Vegetative Buffer Width
                  </label>
                  <span className="font-mono font-semibold text-emerald-700">
                    {riparianBufferM} meters
                  </span>
                </div>
                <input
                  id="slider-buffer"
                  type="range"
                  min={5}
                  max={50}
                  step={1}
                  value={riparianBufferM}
                  onChange={(e) => setRiparianBufferM(Number(e.target.value))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                  <span>5 m</span>
                  <span>50 m</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 text-xs text-slate-600 leading-relaxed">
              Combining dense automated sensing with citizen ground-truthing lowers illegal discharge persistence by
              cutting average detection-to-enforcement lag from 18 hours to under 2 hours.
            </div>
          </div>

          {/* Right: Live Projection Chart & Outcomes */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Projected Basin Water Quality Index (2026–2031)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Scale 0–100 (CPCB Class-A/B target threshold: 75+)
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="text-sky-700">― NarmadaWatch Model</span>
                  <span className="text-slate-400">- - Unmanaged Baseline</span>
                </div>
              </div>

              <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56" role="img" aria-label="Projected 5-year WQI recovery chart">
                {/* Horizontal gridlines */}
                {[40, 55, 70, 85, 100].map((val) => {
                  const y = toY(val);
                  return (
                    <g key={val}>
                      <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E2E8F0" strokeWidth={1} />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="#64748B"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Class-B target threshold line at WQI = 75 */}
                <line
                  x1={padL}
                  y1={toY(75)}
                  x2={w - padR}
                  y2={toY(75)}
                  stroke="#059669"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <text
                  x={w - padR}
                  y={toY(75) - 5}
                  textAnchor="end"
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#059669"
                >
                  Target Class-B (75)
                </text>

                {/* Area under intervention */}
                <path d={areaPath} fill="rgba(2, 132, 199, 0.08)" />

                {/* Baseline curve */}
                <path
                  d={baselinePath}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />

                {/* Intervention curve */}
                <path d={interventionPath} fill="none" stroke="#0284C7" strokeWidth={2.8} />

                {/* Points & Year Labels */}
                {projection.interventionSeries.map((pt, i) => (
                  <g key={pt.year}>
                    <circle
                      cx={toX(i)}
                      cy={toY(pt.wqi)}
                      r={4}
                      fill="#FFFFFF"
                      stroke="#0284C7"
                      strokeWidth={2.5}
                    />
                    <text
                      x={toX(i)}
                      y={toY(pt.wqi) - 10}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight={600}
                      fill="#0F172A"
                    >
                      {pt.wqi}
                    </text>
                    <text
                      x={toX(i)}
                      y={h - 10}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#64748B"
                    >
                      {pt.year}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Projected Outcome Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 mt-4 border-t border-slate-100">
              <div>
                <div className="text-[11px] font-mono text-slate-500">Year-5 Basin WQI</div>
                <div className="text-2xl font-mono font-semibold text-slate-900 mt-0.5">
                  {projection.year5Wqi}
                  <span className="text-xs text-slate-400 ml-1">/100</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-slate-500">BOD Load Drop</div>
                <div className="text-2xl font-mono font-semibold text-emerald-700 mt-0.5">
                  -{projection.bodReductionPct}%
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-slate-500">Response Lag</div>
                <div className="text-2xl font-mono font-semibold text-sky-700 mt-0.5">
                  {projection.detectionLatencyHrs}
                  <span className="text-xs text-slate-400 ml-1">hrs</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-slate-500">Waste Diverted</div>
                <div className="text-2xl font-mono font-semibold text-slate-900 mt-0.5">
                  {projection.wasteDivertedTonnes}
                  <span className="text-xs text-slate-400 ml-1">t/yr</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
