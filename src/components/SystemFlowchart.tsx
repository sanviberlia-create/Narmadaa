import { useMemo, useState } from 'react';
import {
  Download,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import {
  FLOWCHART_EDGES,
  FLOWCHART_NODES,
  FlowchartLens,
  FlowchartNode,
  HealthState,
  SCENARIOS,
  ScenarioId,
} from '../data/narmadaArchitecture';

interface SystemFlowchartProps {
  scenarioId: ScenarioId;
  onScenarioChange: (id: ScenarioId) => void;
}

const LENS_OPTIONS: { id: FlowchartLens; label: string }[] = [
  { id: 'all', label: 'Full Architecture' },
  { id: 'monitoring', label: '01. Monitor' },
  { id: 'identification', label: '02. Identify' },
  { id: 'citizen', label: 'Citizen Loop' },
  { id: 'reduction', label: '03–04. Reduce & Enforce' },
];

const STAGE_LABELS: Record<number, string> = {
  0: 'All Stages Active',
  1: 'Stage 1: Capture Multi-Source Signals',
  2: 'Stage 2: Denoise & Attribute Pollution Source',
  3: 'Stage 3: Evaluate Threshold & Mobilize Response',
  4: 'Stage 4: Remediate, Publish Ledger & Calibrate',
};

function stateTextClass(state: HealthState) {
  if (state === 'critical') return 'text-rose-700';
  if (state === 'elevated') return 'text-amber-700';
  return 'text-emerald-700';
}

function stateBorderBg(state: HealthState, isSelected: boolean, isDimmed: boolean) {
  if (isDimmed) {
    return 'bg-white/60 border-slate-200/70 opacity-35';
  }
  if (isSelected) {
    if (state === 'critical') return 'bg-rose-50/70 border-rose-500 ring-2 ring-rose-500/20';
    if (state === 'elevated') return 'bg-amber-50/70 border-amber-500 ring-2 ring-amber-500/20';
    return 'bg-sky-50/70 border-sky-600 ring-2 ring-sky-600/20';
  }
  if (state === 'critical') return 'bg-white border-rose-300 hover:border-rose-500';
  if (state === 'elevated') return 'bg-white border-amber-300 hover:border-amber-500';
  return 'bg-white border-slate-200 hover:border-sky-400';
}

export function SystemFlowchart({ scenarioId, onScenarioChange }: SystemFlowchartProps) {
  const [lens, setLens] = useState<FlowchartLens>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('ai_attribution');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [stageStep, setStageStep] = useState<number>(0); // 0 = all stages, 1..4 = step-through
  const [exportedNote, setExportedNote] = useState<string>('');

  const activeScenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId]
  );

  const selectedNode: FlowchartNode = useMemo(
    () => FLOWCHART_NODES.find((n) => n.id === selectedNodeId) ?? FLOWCHART_NODES[0],
    [selectedNodeId]
  );

  const selectedPayload = selectedNode.scenarioPayloads[scenarioId];

  const isNodeHighlighted = (node: FlowchartNode) => {
    const matchesLens = lens === 'all' || node.lenses.includes(lens);
    const matchesStage = stageStep === 0 || node.tier <= stageStep;
    const matchesScenario = activeScenario.activeNodes.includes(node.id);
    return matchesLens && matchesStage && matchesScenario;
  };

  const handleStepForward = () => {
    setStageStep((prev) => (prev >= 4 ? 0 : prev + 1));
  };

  const handleResetView = () => {
    setLens('all');
    setStageStep(0);
    setIsPlaying(true);
    onScenarioChange('normal_flow');
  };

  const handleExportBlueprint = () => {
    const lines = [
      '# NarmadaWatch — Technology-Driven River Conservation Flowchart Specification',
      `Active Scenario: ${activeScenario.name} (${activeScenario.location})`,
      `Trigger Condition: ${activeScenario.triggerCondition}`,
      '',
      '## System Architecture Nodes',
      ...FLOWCHART_NODES.map(
        (n) =>
          `### ${n.tierLabel}: ${n.title}\n- Role: ${n.roleSummary}\n- Stack: ${n.techStack.join(', ')}\n- Citizen Touchpoint: ${n.citizenTouchpoint}`
      ),
      '',
      '## Data Flow & Feedback Edges',
      ...FLOWCHART_EDGES.map((e) => `- ${e.from} -> ${e.to} [${e.label}]`),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NarmadaWatch-Flowchart-Blueprint.md';
    a.click();
    URL.revokeObjectURL(url);
    setExportedNote('Blueprint downloaded');
    window.setTimeout(() => setExportedNote(''), 3000);
  };

  return (
    <section id="flowchart" className="py-12 border-b border-slate-200 bg-white">
      <div className="max-w-[1400px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-sky-700 tracking-wide uppercase mb-2">
              01. Closed-Loop System Architecture
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
              End-to-End Pollution Monitoring, Identification &amp; Reduction Flowchart
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              Trace how continuous IoT buoys, multispectral satellites, and citizen geo-reports fuse inside the AI
              attribution engine to trigger automated STP diversions, enforcement SLAs, and community cleanups.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {exportedNote && (
              <span className="text-xs font-mono text-emerald-700">{exportedNote}</span>
            )}
            <button
              type="button"
              onClick={handleExportBlueprint}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Spec
            </button>
          </div>
        </div>

        {/* Interactive Flowchart Toolbar */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-6 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Pathway Lens Filter */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Architecture layer filter">
            <span className="text-xs font-medium text-slate-500 mr-1.5 inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Focus Path:
            </span>
            {LENS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLens(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lens === opt.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Scenario & Playback Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="scenario-select" className="text-xs font-medium text-slate-500">
              Scenario:
            </label>
            <select
              id="scenario-select"
              value={scenarioId}
              onChange={(e) => onScenarioChange(e.target.value as ScenarioId)}
              className="text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 focus-visible:outline-2 focus-visible:outline-sky-600 cursor-pointer"
            >
              {SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>

            <div className="h-5 w-px bg-slate-200 mx-1 hidden sm:block" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause Flow
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Animate Flow
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStepForward}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              {stageStep === 0 ? 'Step Stages' : `Stage ${stageStep}/4`}
            </button>

            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Reset flowchart view"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* Active Scenario Brief Strip */}
        <div className="border border-slate-200 rounded-lg px-4 py-3 mb-6 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
            <span className={`text-xs font-mono font-semibold shrink-0 ${stateTextClass(activeScenario.status)}`}>
              {activeScenario.statusLabel}
            </span>
            <span className="text-sm font-semibold text-slate-900 shrink-0">{activeScenario.name}</span>
            <span className="text-xs text-slate-500 truncate">{activeScenario.summary}</span>
          </div>
          <div className="flex items-center gap-5 text-xs font-mono text-slate-700 shrink-0">
            <span>DO: {activeScenario.metrics.doMgL}</span>
            <span>BOD: {activeScenario.metrics.bodMgL}</span>
            <span>Turbidity: {activeScenario.metrics.turbidityNtu}</span>
            <span className="text-slate-500">{STAGE_LABELS[stageStep]}</span>
          </div>
        </div>

        {/* Main Flowchart Workspace: 70% Visual Canvas + 30% Node Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Center Stage: Interactive SVG + Node Flowchart */}
          <div className="lg:col-span-8 xl:col-span-9 border border-slate-200 rounded-lg bg-slate-50/70 overflow-hidden">
            {/* Tier Header Bar */}
            <div className="overflow-x-auto">
              <div className="min-w-[960px]">
                <div className="grid grid-cols-4 border-b border-slate-200 bg-white text-xs font-mono text-slate-600">
                  <div className="px-4 py-2.5 border-r border-slate-200">
                    Tier 1 · Multi-Source Monitoring
                  </div>
                  <div className="px-4 py-2.5 border-r border-slate-200">
                    Tier 2 · Ingestion &amp; Identification
                  </div>
                  <div className="px-4 py-2.5 border-r border-slate-200">
                    Tier 3 · Decision &amp; Citizen Dispatch
                  </div>
                  <div className="px-4 py-2.5">
                    Tier 4 · Reduction &amp; Conservation
                  </div>
                </div>

                {/* Coordinate Canvas (1120 x 650 aspect ratio) */}
                <div className="relative w-full aspect-[1120/650] engineering-grid select-none">
                  {/* SVG Layer for Tier Bands, Decision Shape & Edge Paths */}
                  <svg
                    viewBox="0 0 1120 650"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <marker
                        id="arrow-active"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0284C7" />
                      </marker>
                      <marker
                        id="arrow-critical"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#DC2626" />
                      </marker>
                      <marker
                        id="arrow-elevated"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#D97706" />
                      </marker>
                      <marker
                        id="arrow-feedback"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#059669" />
                      </marker>
                      <marker
                        id="arrow-muted"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#CBD5E1" />
                      </marker>
                    </defs>

                    {/* Subtle vertical column dividers */}
                    <line x1="280" y1="16" x2="280" y2="510" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                    <line x1="572" y1="16" x2="572" y2="510" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                    <line x1="850" y1="16" x2="850" y2="510" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />

                    {/* Edges */}
                    {FLOWCHART_EDGES.map((edge) => {
                      const matchesLens = lens === 'all' || edge.lenses.includes(lens);
                      const matchesStage = stageStep === 0 || edge.stepStage <= stageStep;
                      const matchesScenario = edge.activeScenarios.includes(scenarioId);
                      const isActive = matchesLens && matchesStage && matchesScenario;

                      let stroke = '#CBD5E1';
                      let markerEnd = 'url(#arrow-muted)';
                      if (isActive) {
                        if (edge.isFeedback) {
                          stroke = '#059669';
                          markerEnd = 'url(#arrow-feedback)';
                        } else if (activeScenario.status === 'critical' && edge.stepStage >= 2) {
                          stroke = '#DC2626';
                          markerEnd = 'url(#arrow-critical)';
                        } else if (activeScenario.status === 'elevated' && edge.stepStage >= 2) {
                          stroke = '#D97706';
                          markerEnd = 'url(#arrow-elevated)';
                        } else {
                          stroke = '#0284C7';
                          markerEnd = 'url(#arrow-active)';
                        }
                      }

                      return (
                        <g key={edge.id}>
                          {/* Base static path */}
                          <path
                            d={edge.path}
                            fill="none"
                            stroke={stroke}
                            strokeWidth={isActive ? 2.2 : 1.25}
                            strokeOpacity={isActive ? 0.85 : 0.45}
                            strokeDasharray={edge.isFeedback ? '5 4' : undefined}
                            markerEnd={markerEnd}
                          />

                          {/* Animated flow pulse overlay */}
                          {isActive && isPlaying && (
                            <path
                              d={edge.path}
                              fill="none"
                              stroke={stroke}
                              strokeWidth={2.5}
                              strokeDasharray="6 22"
                              strokeLinecap="round"
                              className="animate-flow-dash"
                            />
                          )}

                          {/* Edge label */}
                          <g transform={`translate(${edge.labelX}, ${edge.labelY})`}>
                            <rect
                              x={-edge.label.length * 3.1 - 6}
                              y={-9}
                              width={edge.label.length * 6.2 + 12}
                              height={17}
                              rx={3}
                              fill="#FFFFFF"
                              fillOpacity={isActive ? 0.94 : 0.7}
                              stroke={isActive ? '#E2E8F0' : 'transparent'}
                              strokeWidth={0.8}
                            />
                            <text
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fontSize="9.5"
                              fontFamily="IBM Plex Mono, monospace"
                              fontWeight={isActive ? 600 : 400}
                              fill={isActive ? '#334155' : '#94A3B8'}
                            >
                              {edge.label}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Interactive Flowchart Nodes Layer */}
                  {FLOWCHART_NODES.map((node) => {
                    const payload = node.scenarioPayloads[scenarioId];
                    const active = isNodeHighlighted(node);
                    const isSelected = node.id === selectedNodeId;
                    const isDecision = node.kind === 'decision';

                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        style={{
                          left: `${(node.x / 1120) * 100}%`,
                          top: `${(node.y / 650) * 100}%`,
                          width: `${(node.w / 1120) * 100}%`,
                          height: `${(node.h / 650) * 100}%`,
                        }}
                        className={`absolute text-left p-3 transition-all duration-150 cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-sky-600 ${
                          isDecision ? 'rounded-xl border-2 border-dashed' : 'rounded-lg border'
                        } ${stateBorderBg(payload.state, isSelected, !active)}`}
                        aria-pressed={isSelected}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-mono text-slate-500 truncate">
                              {node.tierLabel}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-semibold whitespace-nowrap shrink-0 ${stateTextClass(
                                payload.state
                              )}`}
                            >
                              {payload.stateLabel}
                            </span>
                          </div>
                          <div className="font-display text-[13px] font-semibold text-slate-900 leading-snug truncate">
                            {node.title}
                          </div>
                          <div className="text-[11px] text-slate-500 leading-tight mt-0.5 line-clamp-2">
                            {node.shortSubtitle}
                          </div>
                        </div>

                        <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] font-mono">
                          <span className="text-slate-500 truncate">{payload.metricLabel}</span>
                          <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
                            {payload.metricValue}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Flowchart Legend Bar */}
            <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 h-0.5 bg-sky-600 inline-block" aria-hidden="true" />
                  Telemetry &amp; Control Flow
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 h-0.5 bg-rose-600 inline-block" aria-hidden="true" />
                  Breach / Enforcement Route
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-5 h-0.5 border-t-2 border-dashed border-emerald-600 inline-block"
                    aria-hidden="true"
                  />
                  Closed-Loop Citizen &amp; AI Calibration
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                Click any node to inspect payload &amp; conservation role
              </span>
            </div>
          </div>

          {/* Right Panel: Selected Node Inspector */}
          <aside
            aria-label="Flowchart node specification"
            className="lg:col-span-4 xl:col-span-3 border border-slate-200 rounded-lg bg-white p-5 space-y-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-mono mb-1.5">
                <span className="text-slate-500">{selectedNode.tierLabel}</span>
                <span className={`font-semibold ${stateTextClass(selectedPayload.state)}`}>
                  {selectedPayload.stateLabel}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {selectedNode.title}
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {selectedNode.roleSummary}
              </p>
            </div>

            {/* Live Simulated Packet */}
            <div className="border-t border-slate-200 pt-4">
              <div className="text-xs font-mono text-slate-500 mb-2">
                Simulated Data Packet ({activeScenario.name})
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 font-mono text-xs space-y-1.5">
                {Object.entries(selectedPayload.packet).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{key}</span>
                    <span className="text-slate-900 font-medium text-right">{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Technology Stack */}
            <div className="border-t border-slate-200 pt-4">
              <div className="text-xs font-mono text-slate-500 mb-2">Technology Components</div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {selectedNode.techStack.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-sky-600 font-mono mt-0.5" aria-hidden="true">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Inputs & Outputs */}
            <div className="border-t border-slate-200 pt-4 grid grid-cols-1 gap-3 text-xs">
              <div>
                <span className="font-mono text-slate-500 block mb-1">Inputs</span>
                <p className="text-slate-700">{selectedNode.inputs.join(' · ')}</p>
              </div>
              <div>
                <span className="font-mono text-slate-500 block mb-1">Outputs</span>
                <p className="text-slate-700">{selectedNode.outputs.join(' · ')}</p>
              </div>
            </div>

            {/* Citizen Participation Link */}
            <div className="border-t border-slate-200 pt-4">
              <div className="text-xs font-mono text-emerald-700 mb-1">Citizen Participation Link</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedNode.citizenTouchpoint}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
