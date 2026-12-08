import { useState } from 'react';
import { Radio } from 'lucide-react';
import { HealthState, RIVER_STATIONS, RiverStation } from '../data/narmadaArchitecture';

function statusColor(status: HealthState) {
  if (status === 'critical') return '#DC2626';
  if (status === 'elevated') return '#D97706';
  return '#059669';
}

function statusTextClass(status: HealthState) {
  if (status === 'critical') return 'text-rose-700';
  if (status === 'elevated') return 'text-amber-700';
  return 'text-emerald-700';
}

export function BasinTelemetry() {
  const [selectedId, setSelectedId] = useState<string>('narmadapuram');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [buoyImgError, setBuoyImgError] = useState<boolean>(false);

  const station: RiverStation =
    RIVER_STATIONS.find((s) => s.id === selectedId) ?? RIVER_STATIONS[0];

  // Radar chart normalization (0..1, higher = healthier)
  const radarAxes = [
    { label: 'DO (mg/L)', value: Math.min(1, station.doMgL / 9.0) },
    { label: 'pH Stability', value: Math.max(0.1, 1 - Math.abs(station.ph - 7.4) / 2.2) },
    { label: 'Clarity', value: Math.max(0.1, 1 - station.turbidityNtu / 70) },
    { label: 'Low BOD', value: Math.max(0.1, 1 - station.bodMgL / 10) },
    { label: 'Low Nitrate', value: Math.max(0.1, 1 - station.nitrateMgL / 22) },
    { label: 'Bio-Safety', value: Math.max(0.1, 1 - station.coliformMpn / 1600) },
  ];

  const radarCx = 120;
  const radarCy = 115;
  const radarR = 76;

  const radarPoints = radarAxes
    .map((axis, idx) => {
      const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
      const r = radarR * axis.value;
      return `${radarCx + r * Math.cos(angle)},${radarCy + r * Math.sin(angle)}`;
    })
    .join(' ');

  // Dual-axis trend chart coordinates (width 420, height 170)
  const trendW = 420;
  const trendH = 170;
  const padL = 34;
  const padR = 34;
  const padT = 18;
  const padB = 28;
  const plotW = trendW - padL - padR;
  const plotH = trendH - padT - padB;

  const doPath = station.hourlyTrend
    .map((pt, i) => {
      const x = padL + (i / (station.hourlyTrend.length - 1)) * plotW;
      const y = padT + plotH - ((pt.do - 3) / 7) * plotH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const bodPath = station.hourlyTrend
    .map((pt, i) => {
      const x = padL + (i / (station.hourlyTrend.length - 1)) * plotW;
      const y = padT + plotH - (Math.min(10, pt.bod) / 10) * plotH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <section id="telemetry" className="py-14 border-b border-slate-200 bg-slate-50">
      <div className="max-w-[1400px] mx-auto px-6">
        {/* Section Header */}
        <div className="max-w-3xl mb-8">
          <p className="text-xs font-mono text-sky-700 tracking-wide uppercase mb-2">
            02. Longitudinal Basin Monitoring &amp; Source Attribution
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
            Narmada River Basin Telemetry Profile (1,312 km)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            Select any monitoring station from Amarkantak to Bharuch to inspect real-time water quality calibration,
            diurnal dissolved oxygen curves, and AI-classified pollution pressures.
          </p>
        </div>

        {/* Longitudinal River Reach SVG Selector */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span className="text-xs font-mono text-slate-500">
              Main-Stem Hydrological Profile · Elevation 1,048m to 12m
            </span>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-emerald-700">● Nominal</span>
              <span className="text-amber-700">▲ Elevated</span>
              <span className="text-rose-700">✖ Critical</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[820px]">
              <svg viewBox="0 0 1000 165" className="w-full h-44" role="img" aria-label="Narmada river longitudinal station selector">
                {/* Elevation slope backdrop */}
                <path
                  d="M 55 38 Q 220 75, 360 90 T 680 112 T 945 128 L 945 148 L 55 148 Z"
                  fill="#F1F5F9"
                />
                {/* River channel line */}
                <path
                  d="M 55 38 Q 220 75, 360 90 T 680 112 T 945 128"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {RIVER_STATIONS.map((st, idx) => {
                  const x = 55 + (st.reachKm / 1288) * 890;
                  const yPositions = [38, 62, 82, 97, 108, 114, 128];
                  const y = yPositions[idx] ?? 95;
                  const isSelected = st.id === station.id;
                  const color = statusColor(st.status);

                  return (
                    <g
                      key={st.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedId(st.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${st.name} station`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(st.id);
                        }
                      }}
                    >
                      {isSelected && (
                        <circle cx={x} cy={y} r={14} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={1.5} />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 7 : 5.5}
                        fill="#FFFFFF"
                        stroke={color}
                        strokeWidth={3}
                      />
                      <text
                        x={x}
                        y={y - 16}
                        textAnchor="middle"
                        fontSize="11"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        fontWeight={isSelected ? 700 : 500}
                        fill={isSelected ? '#0F172A' : '#475569'}
                      >
                        {st.name.split(' ')[0]}
                      </text>
                      <text
                        x={x}
                        y={156}
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="#64748B"
                      >
                        {st.reachKm} km
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Quick Reach Buttons for Keyboard & Mobile Access */}
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
            {RIVER_STATIONS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedId(st.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  st.id === station.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>
        </div>

        {/* Station Detailed Telemetry Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Column 1: Station Readings & Attribution */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-mono mb-1">
                <span className="text-slate-500">
                  {station.district} · km {station.reachKm}
                </span>
                <span className={`font-semibold ${statusTextClass(station.status)}`}>
                  {station.statusLabel}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900">{station.name}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Primary Pressure: {station.primaryPressure}
              </p>

              {/* 6-Metric Tabular Grid */}
              <div className="grid grid-cols-3 gap-4 py-5 my-5 border-y border-slate-100">
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">Dissolved O₂</div>
                  <div className="text-xl font-mono font-semibold text-slate-900 mt-0.5">
                    {station.doMgL.toFixed(1)}
                    <span className="text-[11px] text-slate-400 ml-1">mg/L</span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">BOD (5-day)</div>
                  <div className="text-xl font-mono font-semibold text-slate-900 mt-0.5">
                    {station.bodMgL.toFixed(1)}
                    <span className="text-[11px] text-slate-400 ml-1">mg/L</span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">Basin WQI</div>
                  <div className="text-xl font-mono font-semibold text-slate-900 mt-0.5">
                    {station.wqi}
                    <span className="text-[11px] text-slate-400 ml-1">/100</span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">pH</div>
                  <div className="text-lg font-mono font-semibold text-slate-900 mt-0.5">
                    {station.ph.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">Turbidity</div>
                  <div className="text-lg font-mono font-semibold text-slate-900 mt-0.5">
                    {station.turbidityNtu.toFixed(1)}
                    <span className="text-[11px] text-slate-400 ml-1">NTU</span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">Nitrates</div>
                  <div className="text-lg font-mono font-semibold text-slate-900 mt-0.5">
                    {station.nitrateMgL.toFixed(1)}
                    <span className="text-[11px] text-slate-400 ml-1">mg/L</span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Pollution Source Attribution Breakdown */}
            <div>
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-2">
                <span>AI Source Attribution Breakdown</span>
                <span>100% Classified</span>
              </div>
              <div className="h-3 w-full rounded-sm overflow-hidden flex bg-slate-100 mb-3">
                <div
                  style={{ width: `${station.attribution.domesticSewage}%` }}
                  className="bg-sky-600"
                  title={`Domestic Sewage: ${station.attribution.domesticSewage}%`}
                />
                <div
                  style={{ width: `${station.attribution.industrialEffluent}%` }}
                  className="bg-rose-600"
                  title={`Industrial Effluent: ${station.attribution.industrialEffluent}%`}
                />
                <div
                  style={{ width: `${station.attribution.agriculturalRunoff}%` }}
                  className="bg-amber-500"
                  title={`Agricultural Runoff: ${station.attribution.agriculturalRunoff}%`}
                />
                <div
                  style={{ width: `${station.attribution.ghatSolidWaste}%` }}
                  className="bg-emerald-600"
                  title={`Ghat Solid Waste: ${station.attribution.ghatSolidWaste}%`}
                />
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-xs font-mono text-slate-700">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-sky-600 inline-block" aria-hidden="true" />
                    Sewage
                  </span>
                  <span>{station.attribution.domesticSewage}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-rose-600 inline-block" aria-hidden="true" />
                    Industrial
                  </span>
                  <span>{station.attribution.industrialEffluent}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-amber-500 inline-block" aria-hidden="true" />
                    Agri Runoff
                  </span>
                  <span>{station.attribution.agriculturalRunoff}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-emerald-600 inline-block" aria-hidden="true" />
                    Ghat Waste
                  </span>
                  <span>{station.attribution.ghatSolidWaste}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: 24h Trend + Spider Calibration + Buoy Diagram */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Dual-Axis 24h Trend */}
            <div className="md:col-span-2 bg-white border border-slate-200 rounded-lg p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    24-Hour Dissolved Oxygen vs. BOD Curve
                  </h4>
                  <p className="text-xs text-slate-500">
                    Hover data points to inspect exact hourly telemetry
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="text-sky-700">― DO (mg/L)</span>
                  <span className="text-rose-700">- - BOD (mg/L)</span>
                </div>
              </div>

              <div className="relative">
                <svg
                  viewBox={`0 0 ${trendW} ${trendH}`}
                  className="w-full h-44 cursor-crosshair"
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = padT + frac * plotH;
                    return (
                      <line
                        key={frac}
                        x1={padL}
                        y1={y}
                        x2={trendW - padR}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeWidth={1}
                      />
                    );
                  })}

                  <path d={doPath} fill="none" stroke="#0284C7" strokeWidth={2.5} />
                  <path
                    d={bodPath}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />

                  {station.hourlyTrend.map((pt, i) => {
                    const x = padL + (i / (station.hourlyTrend.length - 1)) * plotW;
                    const yDo = padT + plotH - ((pt.do - 3) / 7) * plotH;
                    const yBod = padT + plotH - (Math.min(10, pt.bod) / 10) * plotH;
                    const isHovered = hoverIdx === i;

                    return (
                      <g key={pt.hour} onMouseEnter={() => setHoverIdx(i)}>
                        {isHovered && (
                          <line
                            x1={x}
                            y1={padT}
                            x2={x}
                            y2={padT + plotH}
                            stroke="#94A3B8"
                            strokeDasharray="3 3"
                          />
                        )}
                        <circle cx={x} cy={yDo} r={isHovered ? 5 : 3.5} fill="#0284C7" />
                        <circle cx={x} cy={yBod} r={isHovered ? 5 : 3.5} fill="#DC2626" />
                        <rect
                          x={x - 24}
                          y={padT}
                          width={48}
                          height={plotH}
                          fill="transparent"
                        />
                        <text
                          x={x}
                          y={trendH - 8}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="IBM Plex Mono, monospace"
                          fill="#64748B"
                        >
                          {pt.hour}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {hoverIdx !== null && (
                  <div className="absolute top-2 right-3 bg-slate-900 text-white px-2.5 py-1.5 rounded text-[11px] font-mono pointer-events-none">
                    {station.hourlyTrend[hoverIdx].hour} · DO{' '}
                    {station.hourlyTrend[hoverIdx].do.toFixed(1)} · BOD{' '}
                    {station.hourlyTrend[hoverIdx].bod.toFixed(1)}
                  </div>
                )}
              </div>
            </div>

            {/* Radar Calibration Chart */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
              <div>
                <h4 className="font-display text-sm font-semibold text-slate-900">
                  6-Parameter Integrity Spider
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Normalized CPCB Class-B compliance</p>
              </div>
              <svg viewBox="0 0 240 230" className="w-full h-48 mx-auto">
                {[0.33, 0.66, 1].map((scale) => {
                  const pts = radarAxes
                    .map((_, idx) => {
                      const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
                      const r = radarR * scale;
                      return `${radarCx + r * Math.cos(angle)},${radarCy + r * Math.sin(angle)}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={scale}
                      points={pts}
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth={1}
                    />
                  );
                })}
                {radarAxes.map((axis, idx) => {
                  const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
                  const x2 = radarCx + radarR * Math.cos(angle);
                  const y2 = radarCy + radarR * Math.sin(angle);
                  const lx = radarCx + (radarR + 22) * Math.cos(angle);
                  const ly = radarCy + (radarR + 18) * Math.sin(angle);
                  return (
                    <g key={axis.label}>
                      <line x1={radarCx} y1={radarCy} x2={x2} y2={y2} stroke="#E2E8F0" />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="9"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="#475569"
                      >
                        {axis.label}
                      </text>
                    </g>
                  );
                })}
                <polygon
                  points={radarPoints}
                  fill="rgba(2, 132, 199, 0.18)"
                  stroke="#0284C7"
                  strokeWidth={2}
                />
              </svg>
            </div>

            {/* Hardware Buoy Cross-Section Card */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
              <div className="mb-3">
                <h4 className="font-display text-sm font-semibold text-slate-900">
                  Edge Sensor Buoy Hardware
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Solar MPPT · LoRaWAN · Optical DO &amp; UV-Vis
                </p>
              </div>
              <div className="aspect-[4/3] w-full rounded-md overflow-hidden border border-slate-100 bg-slate-50 flex items-center justify-center">
                {!buoyImgError ? (
                  <img
                    src="/src/assets/images/iot_sensor_buoy_diagram_1796715783730.jpg"
                    alt="Isometric technical diagram of solar-powered river IoT water quality monitoring buoy"
                    referrerPolicy="no-referrer"
                    onError={() => setBuoyImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center">
                    <Radio className="w-7 h-7 text-sky-600 mx-auto mb-2" aria-hidden="true" />
                    <div className="text-xs font-mono text-slate-600">
                      NRB-Buoy Optical Telemetry Node
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
