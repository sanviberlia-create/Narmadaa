export type HealthState = 'nominal' | 'elevated' | 'critical';

export type FlowchartLens = 'all' | 'monitoring' | 'identification' | 'citizen' | 'reduction';

export type ScenarioId =
  | 'normal_flow'
  | 'industrial_discharge'
  | 'ghat_solid_waste'
  | 'agri_runoff';

export interface FlowchartNode {
  id: string;
  tier: 1 | 2 | 3 | 4;
  tierLabel: string;
  title: string;
  shortSubtitle: string;
  kind: 'source' | 'process' | 'decision' | 'action' | 'ledger';
  lenses: FlowchartLens[];
  x: number;
  y: number;
  w: number;
  h: number;
  roleSummary: string;
  techStack: string[];
  inputs: string[];
  outputs: string[];
  citizenTouchpoint: string;
  scenarioPayloads: Record<
    ScenarioId,
    {
      state: HealthState;
      stateLabel: string;
      metricLabel: string;
      metricValue: string;
      packet: Record<string, string | number>;
    }
  >;
}

export interface FlowchartEdge {
  id: string;
  from: string;
  to: string;
  path: string;
  label: string;
  labelX: number;
  labelY: number;
  lenses: FlowchartLens[];
  isFeedback?: boolean;
  activeScenarios: ScenarioId[];
  stepStage: 1 | 2 | 3 | 4;
}

export interface ScenarioSpec {
  id: ScenarioId;
  name: string;
  location: string;
  summary: string;
  triggerCondition: string;
  status: HealthState;
  statusLabel: string;
  activeNodes: string[];
  metrics: {
    doMgL: string;
    bodMgL: string;
    turbidityNtu: string;
    activeAlerts: number;
  };
}

export interface RiverStation {
  id: string;
  name: string;
  reachKm: number;
  district: string;
  elevationM: number;
  status: HealthState;
  statusLabel: string;
  doMgL: number;
  bodMgL: number;
  ph: number;
  turbidityNtu: number;
  nitrateMgL: number;
  coliformMpn: number;
  wqi: number;
  primaryPressure: string;
  attribution: {
    domesticSewage: number;
    industrialEffluent: number;
    agriculturalRunoff: number;
    ghatSolidWaste: number;
  };
  hourlyTrend: { hour: string; do: number; bod: number }[];
}

export interface CitizenReport {
  id: string;
  stationId: string;
  ghatName: string;
  category: 'Industrial Foam / Dye' | 'Untreated Sewage Nallah' | 'Solid & Ritual Waste' | 'Algal Bloom / Runoff';
  severity: HealthState;
  description: string;
  stewardName: string;
  timestamp: string;
  status: 'Needs Verification' | 'Dispatched' | 'Resolved';
  verifications: number;
  aiConfidence: number;
  assignedAction: string;
}

export const SCENARIOS: ScenarioSpec[] = [
  {
    id: 'normal_flow',
    name: 'Baseline Monsoon Flow',
    location: 'Basin-Wide · 48 Stations',
    summary:
      'Dissolved oxygen remains healthy across upper and middle reaches; routine telemetry logs to the open basin ledger while citizens conduct scheduled ghat checks.',
    triggerCondition: 'BOD < 3.0 mg/L · Turbidity < 18 NTU · DO > 6.8 mg/L',
    status: 'nominal',
    statusLabel: '● Nominal',
    activeNodes: [
      'iot_buoys',
      'satellite_uav',
      'citizen_app',
      'stream_gateway',
      'ai_attribution',
      'threshold_gate',
      'basin_ledger',
    ],
    metrics: {
      doMgL: '7.4 mg/L',
      bodMgL: '2.1 mg/L',
      turbidityNtu: '12.4 NTU',
      activeAlerts: 0,
    },
  },
  {
    id: 'industrial_discharge',
    name: 'Industrial Dye Effluent Spike',
    location: 'Mandideep–Bhopal Tributary -> Narmadapuram',
    summary:
      'Sudden conductivity and COD anomaly detected downstream of an industrial nallah. Plume fingerprinting isolates chemical signature and triggers STP bypass valve & MPPCB inspection.',
    triggerCondition: 'COD > 85 mg/L · pH Shift 9.1 · Spectral Plume Match 94%',
    status: 'critical',
    statusLabel: '✖ Critical',
    activeNodes: [
      'iot_buoys',
      'satellite_uav',
      'stream_gateway',
      'ai_attribution',
      'threshold_gate',
      'stp_remediation',
      'authority_dispatch',
      'citizen_verify',
      'basin_ledger',
    ],
    metrics: {
      doMgL: '4.1 mg/L',
      bodMgL: '14.8 mg/L',
      turbidityNtu: '68.0 NTU',
      activeAlerts: 3,
    },
  },
  {
    id: 'ghat_solid_waste',
    name: 'Festival Ghat Waste Surge',
    location: 'Omkareshwar & Maheshwar Ghats',
    summary:
      'Geo-tagged citizen uploads and floating-debris vision cameras detect floral/plastic accumulation at ghats. Nearby Narmada Mitra squads receive micro-cleanup dispatches.',
    triggerCondition: 'Citizen Reports >= 5 / hr · Floating Plastic Index > 0.62',
    status: 'elevated',
    statusLabel: '▲ Elevated',
    activeNodes: [
      'citizen_app',
      'satellite_uav',
      'stream_gateway',
      'ai_attribution',
      'threshold_gate',
      'citizen_verify',
      'authority_dispatch',
      'basin_ledger',
    ],
    metrics: {
      doMgL: '6.2 mg/L',
      bodMgL: '4.9 mg/L',
      turbidityNtu: '31.5 NTU',
      activeAlerts: 2,
    },
  },
  {
    id: 'agri_runoff',
    name: 'Post-Rain Agricultural Nitrate Runoff',
    location: 'Hoshangabad–Hardah Floodplain',
    summary:
      'Satellite chlorophyll-a anomalies paired with buoy nitrate sensors flag fertilizer leaching along unbuffered riverbanks, prioritizing vegetative buffer restoration.',
    triggerCondition: 'Nitrates > 18 mg/L · Chlorophyll-a > 24 ug/L',
    status: 'elevated',
    statusLabel: '▲ Elevated',
    activeNodes: [
      'iot_buoys',
      'satellite_uav',
      'stream_gateway',
      'ai_attribution',
      'threshold_gate',
      'citizen_verify',
      'basin_ledger',
    ],
    metrics: {
      doMgL: '5.8 mg/L',
      bodMgL: '4.3 mg/L',
      turbidityNtu: '42.0 NTU',
      activeAlerts: 1,
    },
  },
];

export const FLOWCHART_NODES: FlowchartNode[] = [
  {
    id: 'iot_buoys',
    tier: 1,
    tierLabel: '01 · Monitor',
    title: 'IoT River Sensor Buoys',
    shortSubtitle: 'DO, pH, BOD, TDS, Heavy Metals · LoRaWAN',
    kind: 'source',
    lenses: ['all', 'monitoring'],
    x: 30,
    y: 40,
    w: 215,
    h: 112,
    roleSummary:
      'Solar-powered autonomous buoys anchored every 25–30 km along the main stem and major tributaries stream continuous physicochemical telemetry every 15 minutes.',
    techStack: ['Optical DO & UV-Vis BOD Probes', 'LoRaWAN + NB-IoT Dual Backhaul', 'Solar MPPT + Self-Cleaning Wiper'],
    inputs: ['In-situ river water column samples', 'Nallah outfall flow-meter pulses'],
    outputs: ['Calibrated 15-min MQTT telemetry frames', 'Sensor tamper / drift diagnostics'],
    citizenTouchpoint: 'QR plaques on riverbank solar gateways let visitors view real-time ghat water safety scores.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Nominal',
        metricLabel: 'DO / BOD',
        metricValue: '7.4 / 2.1 mg/L',
        packet: { station: 'NRB-JBP-04', DO_mgL: 7.42, BOD_mgL: 2.1, pH: 7.6, LoRa_SNR: '+9.2 dB' },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Critical',
        metricLabel: 'pH / Conductivity',
        metricValue: '9.1 / 1,840 uS',
        packet: { station: 'NRB-NDM-11', DO_mgL: 4.1, COD_mgL: 92.4, pH: 9.1, conductivity_uS: 1840 },
      },
      ghat_solid_waste: {
        state: 'elevated',
        stateLabel: '▲ Elevated',
        metricLabel: 'Turbidity',
        metricValue: '31.5 NTU',
        packet: { station: 'NRB-OMK-16', DO_mgL: 6.2, BOD_mgL: 4.9, turbidity_NTU: 31.5, pH: 7.9 },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Elevated',
        metricLabel: 'Nitrates',
        metricValue: '21.4 mg/L',
        packet: { station: 'NRB-HRD-14', NO3_mgL: 21.4, PO4_mgL: 2.8, turbidity_NTU: 42.0, DO_mgL: 5.8 },
      },
    },
  },
  {
    id: 'satellite_uav',
    tier: 1,
    tierLabel: '01 · Monitor',
    title: 'Satellite & UAV Imaging',
    shortSubtitle: 'Sentinel-2 Multispectral + Thermal Drones',
    kind: 'source',
    lenses: ['all', 'monitoring'],
    x: 30,
    y: 196,
    w: 215,
    h: 112,
    roleSummary:
      'Combines 5-day Sentinel-2 multispectral passes with on-demand thermal/RGB drone patrols to detect hidden effluent plumes, algal blooms, and sand-mining silt corridors.',
    techStack: ['Sentinel-2 MSI (Bands B3/B4/B8)', 'Thermal IR UAV Outfall Mapper', 'NDCI Algal & CDOM Indices'],
    inputs: ['ESA Copernicus L2A tiles', 'District drone corridor sweeps'],
    outputs: ['GeoTIFF plume polygons', 'Thermal outfall delta coordinates'],
    citizenTouchpoint: 'Trained college drone clubs map inaccessible tributary confluences quarterly.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Nominal',
        metricLabel: 'NDCI Algal Index',
        metricValue: '0.08 (Clear)',
        packet: { pass: 'S2B-44QKG', CDOM_index: 0.11, thermal_delta_C: '+0.3', cloud_pct: 4 },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Critical',
        metricLabel: 'Thermal Plume',
        metricValue: '+4.8 °C Delta',
        packet: { uav_sortie: 'UAV-BPL-07', thermal_delta_C: '+4.8', plume_length_m: 640, dye_band_peak: '620 nm' },
      },
      ghat_solid_waste: {
        state: 'elevated',
        stateLabel: '▲ Elevated',
        metricLabel: 'Debris Cluster',
        metricValue: '142 m² Raft',
        packet: { uav_sortie: 'UAV-OMK-02', floating_area_m2: 142, density_score: 0.68, ghat_sector: 'Koti-Tirth' },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Elevated',
        metricLabel: 'Chlorophyll-a',
        metricValue: '26.8 ug/L',
        packet: { pass: 'S2A-43QFU', chl_a_ugL: 26.8, silt_plume_km: 4.2, buffer_gap_pct: 38 },
      },
    },
  },
  {
    id: 'citizen_app',
    tier: 1,
    tierLabel: '01 · Citizen Input',
    title: 'Citizen App & WhatsApp Bot',
    shortSubtitle: 'Geo-tagged Photos, Test Strips & Ghat Logs',
    kind: 'source',
    lenses: ['all', 'monitoring', 'citizen'],
    x: 30,
    y: 352,
    w: 215,
    h: 112,
    roleSummary:
      'Low-friction Hindi/English mobile web & WhatsApp interface enabling pilgrims, boatmen, farmers, and students to upload geo-tagged pollution sightings and paper-strip test readings.',
    techStack: ['Offline-First PWA + WhatsApp Cloud API', 'EXIF Geo-Lock & Strip Colorimetry', 'Voice-to-Report in Hindi & Bundeli'],
    inputs: ['Citizen smartphone photos & audio', 'Low-cost nitrate/pH strip scans'],
    outputs: ['Structured citizen incident tickets', 'Crowd-verified ghat cleanliness scores'],
    citizenTouchpoint: 'Every verified report earns Steward Credits redeemable at municipal green drives.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Nominal',
        metricLabel: '24h Check-ins',
        metricValue: '148 Clean Logs',
        packet: { channel: 'WhatsApp-Bot', reports_24h: 148, flagged_incidents: 0, active_ghats: 29 },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Critical',
        metricLabel: 'Odor/Foam Alerts',
        metricValue: '9 Geo-Reports',
        packet: { channel: 'PWA + Boatmen', category: 'Chemical Foam', reports_1h: 9, cluster_radius_m: 350 },
      },
      ghat_solid_waste: {
        state: 'critical',
        stateLabel: '✖ Critical',
        metricLabel: 'Ghat Surge Reports',
        metricValue: '17 Uploads / hr',
        packet: { channel: 'QR Ghat Scan', category: 'Plastic & Floral', reports_1h: 17, ghat: 'Omkareshwar Main' },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Elevated',
        metricLabel: 'Strip Scans',
        metricValue: '12 High-Nitrate',
        packet: { channel: 'School Eco-Club', strip_NO3_mgL: 20, turbidity_tube_cm: 18, ward: 'Pipariya-East' },
      },
    },
  },
  {
    id: 'stream_gateway',
    tier: 2,
    tierLabel: '02 · Ingestion',
    title: 'Telemetry & Denoising Hub',
    shortSubtitle: 'Time-Series Validation & Geo-Alignment',
    kind: 'process',
    lenses: ['all', 'monitoring', 'identification'],
    x: 315,
    y: 118,
    w: 225,
    h: 118,
    roleSummary:
      'Normalizes asynchronous IoT frames, satellite rasters, and citizen uploads onto a unified river-kilometer coordinate mesh while filtering bio-fouling spikes and duplicate photos.',
    techStack: ['MQTT Broker + TimescaleDB', 'Kalman Drift Denoising', 'Image Deduplication & EXIF Validation'],
    inputs: ['Raw buoy MQTT streams', 'Satellite GeoTIFF masks', 'Citizen media payloads'],
    outputs: ['Time-aligned river-km state vectors', 'Validated anomaly candidate events'],
    citizenTouchpoint: 'Instant acknowledgment sent back to citizen phone within 8 seconds of upload.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Nominal',
        metricLabel: 'Ingest Throughput',
        metricValue: '1,920 msg/hr',
        packet: { valid_rate_pct: 99.4, drift_corrected: 2, mesh_latency_ms: 140 },
      },
      industrial_discharge: {
        state: 'elevated',
        stateLabel: '▲ Correlating',
        metricLabel: 'Multi-Signal Sync',
        metricValue: '3 Streams Matched',
        packet: { buoy_lag_s: 12, uav_overlap_pct: 91, citizen_cluster_conf: 0.96 },
      },
      ghat_solid_waste: {
        state: 'elevated',
        stateLabel: '▲ Correlating',
        metricLabel: 'Photo Dedupe',
        metricValue: '17 -> 3 Clusters',
        packet: { raw_uploads: 17, unique_hotspots: 3, exif_verified_pct: 100 },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Correlating',
        metricLabel: 'Watershed Sync',
        metricValue: '14 Sub-basins',
        packet: { rainfall_mm_24h: 64, runoff_lag_h: 5.5, aligned_stations: 14 },
      },
    },
  },
  {
    id: 'ai_attribution',
    tier: 2,
    tierLabel: '02 · Identify',
    title: 'AI Source Attribution Engine',
    shortSubtitle: 'Plume Fingerprinting & Outfall Tracing',
    kind: 'process',
    lenses: ['all', 'identification'],
    x: 315,
    y: 294,
    w: 225,
    h: 124,
    roleSummary:
      'Correlates multi-parameter chemical ratios (DO/BOD/Conductivity/Nitrates) with upstream hydrodynamic flow vectors and CV image classification to pinpoint the exact pollution source.',
    techStack: ['Hydrodynamic Back-Tracing Graph', 'Chemical Signature Classifier', 'Vision Waste & Foam Detector'],
    inputs: ['Denoised state vectors', 'Nallah & industrial outfall GIS registry', 'Citizen ground-truth labels'],
    outputs: ['Source class & confidence %', 'Estimated upstream origin kilometer'],
    citizenTouchpoint: 'Visual explanation card shows citizens why an alert was classified as sewage vs. industrial dye.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Nominal',
        metricLabel: 'Anomaly Score',
        metricValue: '0.07 (Baseline)',
        packet: { primary_class: 'None', confidence: 0.98, dispersion_model: 'Steady' },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Critical',
        metricLabel: 'Source Identified',
        metricValue: 'Textile/Dye (94%)',
        packet: { source_class: 'Industrial Effluent', origin_km: 542.4, confidence: 0.94, suspected_nallah: 'Kolar-Outfall-3' },
      },
      ghat_solid_waste: {
        state: 'elevated',
        stateLabel: '▲ Elevated',
        metricLabel: 'Source Identified',
        metricValue: 'Ghat Ritual/Plastic (91%)',
        packet: { source_class: 'Solid & Floral Waste', hotspot_km: 786.0, confidence: 0.91, est_mass_kg: 480 },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Elevated',
        metricLabel: 'Source Identified',
        metricValue: 'Non-Point Runoff (89%)',
        packet: { source_class: 'Agricultural Nitrate', stretch_km: '560-615', confidence: 0.89, buffer_deficit_m: 18 },
      },
    },
  },
  {
    id: 'threshold_gate',
    tier: 3,
    tierLabel: '03 · Decision',
    title: 'Threshold Exceeded?',
    shortSubtitle: 'CPCB Class-B & Bio-Risk Gate',
    kind: 'decision',
    lenses: ['all', 'identification', 'reduction'],
    x: 605,
    y: 148,
    w: 215,
    h: 128,
    roleSummary:
      'Evaluates attribution confidence and CPCB Class-B bathing/aquatic thresholds. Nominal readings archive cleanly; breaches split simultaneously into enforcement, engineering diversion, and citizen verification.',
    techStack: ['Rule + Risk Matrix Engine', 'CPCB Class-B Standard Evaluator', 'SLA Escalation Timer'],
    inputs: ['Attributed pollution event', 'Downstream drinking-water intake proximity'],
    outputs: ['YES -> Multi-agency & citizen dispatch', 'NO -> Public baseline archive'],
    citizenTouchpoint: 'Transparent rule logic ensures citizens see why alerts escalate to authorities.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Pass (No Breach)',
        metricLabel: 'Route Taken',
        metricValue: 'Archive to Ledger',
        packet: { branch: 'NO_BREACH', cpcb_class: 'A/B Compliant', escalation: 'None' },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Breach (Severity 1)',
        metricLabel: 'Route Taken',
        metricValue: 'Bypass + Enforcement',
        packet: { branch: 'CRITICAL_BREACH', sla_minutes: 30, targets: 'STP + MPPCB + Mitras' },
      },
      ghat_solid_waste: {
        state: 'elevated',
        stateLabel: '▲ Breach (Severity 2)',
        metricLabel: 'Route Taken',
        metricValue: 'Mitra + Municipal',
        packet: { branch: 'LOCAL_SURGE', sla_minutes: 90, targets: 'Narmada Mitras + ULB' },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Breach (Advisory)',
        metricLabel: 'Route Taken',
        metricValue: 'Verify + Buffer Plan',
        packet: { branch: 'NON_POINT_ADVISORY', sla_hours: 12, targets: 'Eco-Clubs + Agri Dept' },
      },
    },
  },
  {
    id: 'citizen_verify',
    tier: 3,
    tierLabel: '03 · Mobilize',
    title: 'Citizen Verification & Squads',
    shortSubtitle: 'Narmada Mitra Ground-Truthing & Cleanups',
    kind: 'action',
    lenses: ['all', 'citizen', 'reduction'],
    x: 605,
    y: 344,
    w: 215,
    h: 116,
    roleSummary:
      'Dispatches geo-fenced micro-tasks to nearby verified Narmada Mitras to confirm field conditions, log photo evidence, or mobilize rapid ghat cleanup drives.',
    techStack: ['Geo-Fenced Push & WhatsApp Alerts', '2-Peer Ground-Truth Consensus', 'Civic Micro-Grant Ledger'],
    inputs: ['Escalated hotspot coordinates', 'Nearby registered volunteer availability'],
    outputs: ['Verified field confirmation', 'Before/after cleanup proof -> Model feedback'],
    citizenTouchpoint: 'Turns passive observers into verified river stewards with measurable local impact.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Standby',
        metricLabel: 'Active Stewards',
        metricValue: '312 Online',
        packet: { pending_tasks: 0, scheduled_audits: 14, avg_response_min: 18 },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Dispatched',
        metricLabel: 'Ground-Truth Check',
        metricValue: '4 Mitras En Route',
        packet: { task: 'Sample Nallah #3', accepted_by: 4, eta_min: 11, safety_advisory: 'No water contact' },
      },
      ghat_solid_waste: {
        state: 'elevated',
        stateLabel: '▲ Mobilized',
        metricLabel: 'Cleanup Drive',
        metricValue: '28 Volunteers Joined',
        packet: { task: 'Omkareshwar Ghat Sweep', volunteers: 28, bags_target: 45, ulb_truck_synced: 'Yes' },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Sampling',
        metricLabel: 'Strip Verification',
        metricValue: '6 Eco-Clubs Active',
        packet: { task: 'Tributary Nitrate Check', samples_logged: 6, farmer_advisory_sent: 'Yes' },
      },
    },
  },
  {
    id: 'stp_remediation',
    tier: 4,
    tierLabel: '04 · Reduce',
    title: 'Smart STP & Valve Diversion',
    shortSubtitle: 'Automated Outfall Load Balancing',
    kind: 'action',
    lenses: ['all', 'reduction'],
    x: 880,
    y: 40,
    w: 210,
    h: 116,
    roleSummary:
      'Interfaces with municipal Sewage Treatment Plant (STP) SCADA actuators and smart nallah sluice gates to divert shock loads into retention lagoons before hitting the main river.',
    techStack: ['SCADA Modbus/OPC-UA Bridge', 'Retention Basin Sluice Control', 'Floating Aerator Trigger'],
    inputs: ['Critical chemical/sewage breach signal', 'STP live capacity headroom'],
    outputs: ['Diverted effluent volume (MLD)', 'Downstream recovery confirmation'],
    citizenTouchpoint: 'Live public counter shows millions of liters intercepted before reaching ghats.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Optimal',
        metricLabel: 'STP Utilization',
        metricValue: '68% Capacity',
        packet: { stp_load_mld: 142, effluent_bod_mgL: 8.4, sluice_state: 'Nominal' },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Diverting',
        metricLabel: 'Retention Gate',
        metricValue: 'Closed · 18 MLD Held',
        packet: { action: 'HOLD_LAGOON_B', diverted_mld: 18.4, aerators_boost_pct: 100 },
      },
      ghat_solid_waste: {
        state: 'nominal',
        stateLabel: '● Standby',
        metricLabel: 'Trash Boom',
        metricValue: 'Deployed Upstream',
        packet: { boom_capture_kg: 210, stp_load_mld: 151, bypass_risk: 'Low' },
      },
      agri_runoff: {
        state: 'nominal',
        stateLabel: '● Monitoring',
        metricLabel: 'Wetland Weir',
        metricValue: 'Active Bio-Filter',
        packet: { constructed_wetland_flow_mld: 24, nitrate_drop_pct: 31 },
      },
    },
  },
  {
    id: 'authority_dispatch',
    tier: 4,
    tierLabel: '04 · Enforce',
    title: 'MPPCB & Municipal Dispatch',
    shortSubtitle: 'Automated Compliance Tickets & SLA',
    kind: 'action',
    lenses: ['all', 'reduction'],
    x: 880,
    y: 204,
    w: 210,
    h: 116,
    roleSummary:
      'Routes tamper-proof sensor + satellite + citizen evidence bundles directly to State Pollution Control Boards and Urban Local Bodies with strict resolution SLAs.',
    techStack: ['Signed Evidence Bundle (SHA-256)', 'CPCB / MPPCB Webhook API', 'Municipal Sanitation Dispatch'],
    inputs: ['AI source attribution + verified photos', 'Outfall permit registry'],
    outputs: ['Tracked enforcement action', 'Cleanup truck / inspection log'],
    citizenTouchpoint: 'Citizens can track ticket status from Filed -> Inspected -> Resolved publicly.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Clear',
        metricLabel: 'Open Tickets',
        metricValue: '0 Active',
        packet: { open_inspections: 0, compliance_rate_pct: 96.2 },
      },
      industrial_discharge: {
        state: 'critical',
        stateLabel: '✖ Issued',
        metricLabel: 'Show-Cause Ticket',
        metricValue: 'MPPCB-4492 · 30m SLA',
        packet: { ticket_id: 'MPPCB-4492', inspector_assigned: 'Zone-4 Team', evidence_hash: '8f3a..c91' },
      },
      ghat_solid_waste: {
        state: 'elevated',
        stateLabel: '▲ Routed',
        metricLabel: 'ULB Compactor',
        metricValue: 'ULB-OMK-19 Dispatched',
        packet: { ticket_id: 'ULB-OMK-19', vehicle: 'Tipper-04', collection_eta_min: 22 },
      },
      agri_runoff: {
        state: 'elevated',
        stateLabel: '▲ Advisory',
        metricLabel: 'Watershed Memo',
        metricValue: 'Buffer Grant Queued',
        packet: { department: 'MP Agro-Forestry', priority_stretch: 'Hardah-Narmadapuram' },
      },
    },
  },
  {
    id: 'basin_ledger',
    tier: 4,
    tierLabel: '04 · Conserve',
    title: 'Open Basin Ledger & Policy',
    shortSubtitle: 'Data-Driven Conservation & Citizen Rewards',
    kind: 'ledger',
    lenses: ['all', 'citizen', 'reduction'],
    x: 880,
    y: 372,
    w: 210,
    h: 120,
    roleSummary:
      'Publishes real-time ghat water grades, tracks long-term BOD reduction, targets riparian tree-buffer investments, and issues verified credits back to participating citizens.',
    techStack: ['Open Data API & Public Scorecard', 'Riparian Buffer GIS Prioritizer', 'Citizen Credit & Panchayat Grants'],
    inputs: ['Remediation completion logs', '24h water quality trendlines'],
    outputs: ['Public Narmada Health Scorecard', 'Targeted conservation funding & steward credits'],
    citizenTouchpoint: 'Closes the loop: citizens see the direct water-quality gain from their actions.',
    scenarioPayloads: {
      normal_flow: {
        state: 'nominal',
        stateLabel: '● Published',
        metricLabel: 'Basin WQI',
        metricValue: '84 / 100 (Good)',
        packet: { wqi_score: 84, riparian_trees_ytd: 48200, steward_credits_issued: 12480 },
      },
      industrial_discharge: {
        state: 'elevated',
        stateLabel: '▲ Updating',
        metricLabel: 'Recovery Watch',
        metricValue: 'BOD -42% Post-Hold',
        packet: { incident_logged: 'INC-882', public_advisory: 'Active at Downstream Ghat', recovery_eta_h: 6 },
      },
      ghat_solid_waste: {
        state: 'nominal',
        stateLabel: '● Credited',
        metricLabel: 'Waste Diverted',
        metricValue: '+480 kg Logged',
        packet: { compost_kg: 310, plastic_recycled_kg: 170, credits_awarded: '+420' },
      },
      agri_runoff: {
        state: 'nominal',
        stateLabel: '● Planned',
        metricLabel: 'Buffer Priority',
        metricValue: '12 km Vetiver Belt',
        packet: { target_panchayats: 7, projected_nitrate_drop_pct: 34, subsidy_unlocked: 'Yes' },
      },
    },
  },
];

export const FLOWCHART_EDGES: FlowchartEdge[] = [
  {
    id: 'e_buoy_gateway',
    from: 'iot_buoys',
    to: 'stream_gateway',
    path: 'M 245 96 C 280 96, 280 154, 315 154',
    label: 'LoRaWAN Telemetry',
    labelX: 280,
    labelY: 112,
    lenses: ['all', 'monitoring'],
    activeScenarios: ['normal_flow', 'industrial_discharge', 'agri_runoff'],
    stepStage: 1,
  },
  {
    id: 'e_sat_gateway',
    from: 'satellite_uav',
    to: 'stream_gateway',
    path: 'M 245 252 C 280 252, 280 198, 315 198',
    label: 'Plume Rasters',
    labelX: 280,
    labelY: 238,
    lenses: ['all', 'monitoring', 'identification'],
    activeScenarios: ['normal_flow', 'industrial_discharge', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 1,
  },
  {
    id: 'e_citizen_gateway',
    from: 'citizen_app',
    to: 'stream_gateway',
    path: 'M 245 388 C 285 388, 282 222, 315 222',
    label: 'Geo-Reports',
    labelX: 266,
    labelY: 325,
    lenses: ['all', 'monitoring', 'citizen'],
    activeScenarios: ['normal_flow', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 1,
  },
  {
    id: 'e_citizen_ai',
    from: 'citizen_app',
    to: 'ai_attribution',
    path: 'M 245 418 C 280 418, 280 374, 315 374',
    label: 'Photos & Strips',
    labelX: 280,
    labelY: 412,
    lenses: ['all', 'identification', 'citizen'],
    activeScenarios: ['industrial_discharge', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 2,
  },
  {
    id: 'e_gateway_ai',
    from: 'stream_gateway',
    to: 'ai_attribution',
    path: 'M 427.5 236 L 427.5 294',
    label: 'State Mesh',
    labelX: 468,
    labelY: 268,
    lenses: ['all', 'identification'],
    activeScenarios: ['normal_flow', 'industrial_discharge', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 2,
  },
  {
    id: 'e_ai_threshold',
    from: 'ai_attribution',
    to: 'threshold_gate',
    path: 'M 540 340 C 578 340, 568 212, 605 212',
    label: 'Source Score',
    labelX: 568,
    labelY: 294,
    lenses: ['all', 'identification', 'reduction'],
    activeScenarios: ['normal_flow', 'industrial_discharge', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 2,
  },
  {
    id: 'e_gate_stp',
    from: 'threshold_gate',
    to: 'stp_remediation',
    path: 'M 712.5 148 C 712.5 98, 820 98, 880 98',
    label: 'YES · Critical Load',
    labelX: 794,
    labelY: 86,
    lenses: ['all', 'reduction'],
    activeScenarios: ['industrial_discharge'],
    stepStage: 3,
  },
  {
    id: 'e_gate_authority',
    from: 'threshold_gate',
    to: 'authority_dispatch',
    path: 'M 820 212 C 852 212, 848 250, 880 250',
    label: 'YES · Enforce',
    labelX: 848,
    labelY: 198,
    lenses: ['all', 'reduction'],
    activeScenarios: ['industrial_discharge', 'ghat_solid_waste'],
    stepStage: 3,
  },
  {
    id: 'e_gate_citizen_verify',
    from: 'threshold_gate',
    to: 'citizen_verify',
    path: 'M 712.5 276 L 712.5 344',
    label: 'YES · Verify',
    labelX: 752,
    labelY: 312,
    lenses: ['all', 'citizen', 'reduction'],
    activeScenarios: ['industrial_discharge', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 3,
  },
  {
    id: 'e_gate_ledger_nominal',
    from: 'threshold_gate',
    to: 'basin_ledger',
    path: 'M 785 245 C 836 270, 836 392, 880 392',
    label: 'NO · Baseline Log',
    labelX: 836,
    labelY: 334,
    lenses: ['all', 'monitoring', 'reduction'],
    activeScenarios: ['normal_flow'],
    stepStage: 3,
  },
  {
    id: 'e_stp_authority',
    from: 'stp_remediation',
    to: 'authority_dispatch',
    path: 'M 985 156 L 985 204',
    label: 'Hold Log',
    labelX: 1020,
    labelY: 184,
    lenses: ['all', 'reduction'],
    activeScenarios: ['industrial_discharge'],
    stepStage: 4,
  },
  {
    id: 'e_authority_ledger',
    from: 'authority_dispatch',
    to: 'basin_ledger',
    path: 'M 985 320 L 985 372',
    label: 'SLA Outcome',
    labelX: 1026,
    labelY: 349,
    lenses: ['all', 'reduction'],
    activeScenarios: ['industrial_discharge', 'ghat_solid_waste'],
    stepStage: 4,
  },
  {
    id: 'e_citizen_ledger',
    from: 'citizen_verify',
    to: 'basin_ledger',
    path: 'M 820 420 L 880 420',
    label: 'Cleanup Proof',
    labelX: 850,
    labelY: 408,
    lenses: ['all', 'citizen', 'reduction'],
    activeScenarios: ['ghat_solid_waste', 'agri_runoff', 'industrial_discharge'],
    stepStage: 4,
  },
  {
    id: 'e_feedback_model',
    from: 'citizen_verify',
    to: 'ai_attribution',
    path: 'M 712.5 460 L 712.5 538 Q 712.5 554 696.5 554 L 443.5 554 Q 427.5 554 427.5 538 L 427.5 418',
    label: 'Feedback Loop · Ground-Truth Label Calibration',
    labelX: 570,
    labelY: 544,
    lenses: ['all', 'identification', 'citizen'],
    isFeedback: true,
    activeScenarios: ['industrial_discharge', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 4,
  },
  {
    id: 'e_feedback_citizens',
    from: 'basin_ledger',
    to: 'citizen_app',
    path: 'M 985 492 L 985 594 Q 985 612 967 612 L 155.5 612 Q 137.5 612 137.5 594 L 137.5 464',
    label: 'Conservation Loop · Public Scorecard & Citizen Steward Credits',
    labelX: 562,
    labelY: 602,
    lenses: ['all', 'citizen', 'reduction'],
    isFeedback: true,
    activeScenarios: ['normal_flow', 'industrial_discharge', 'ghat_solid_waste', 'agri_runoff'],
    stepStage: 4,
  },
];

export const RIVER_STATIONS: RiverStation[] = [
  {
    id: 'amarkantak',
    name: 'Amarkantak',
    reachKm: 0,
    district: 'Anuppur, MP',
    elevationM: 1048,
    status: 'nominal',
    statusLabel: '● Nominal',
    doMgL: 8.4,
    bodMgL: 1.1,
    ph: 7.4,
    turbidityNtu: 4.2,
    nitrateMgL: 1.8,
    coliformMpn: 42,
    wqi: 94,
    primaryPressure: 'Seasonal pilgrim footfall near Kund',
    attribution: { domesticSewage: 22, industrialEffluent: 0, agriculturalRunoff: 14, ghatSolidWaste: 64 },
    hourlyTrend: [
      { hour: '00:00', do: 8.2, bod: 1.1 },
      { hour: '04:00', do: 8.1, bod: 1.0 },
      { hour: '08:00', do: 8.3, bod: 1.2 },
      { hour: '12:00', do: 8.6, bod: 1.2 },
      { hour: '16:00', do: 8.5, bod: 1.1 },
      { hour: '20:00', do: 8.4, bod: 1.1 },
    ],
  },
  {
    id: 'mandla',
    name: 'Mandla',
    reachKm: 195,
    district: 'Mandla, MP',
    elevationM: 445,
    status: 'nominal',
    statusLabel: '● Nominal',
    doMgL: 7.9,
    bodMgL: 1.6,
    ph: 7.6,
    turbidityNtu: 8.5,
    nitrateMgL: 4.1,
    coliformMpn: 120,
    wqi: 89,
    primaryPressure: 'Small municipal storm drains',
    attribution: { domesticSewage: 48, industrialEffluent: 4, agriculturalRunoff: 30, ghatSolidWaste: 18 },
    hourlyTrend: [
      { hour: '00:00', do: 7.7, bod: 1.6 },
      { hour: '04:00', do: 7.6, bod: 1.5 },
      { hour: '08:00', do: 7.8, bod: 1.7 },
      { hour: '12:00', do: 8.1, bod: 1.6 },
      { hour: '16:00', do: 8.0, bod: 1.6 },
      { hour: '20:00', do: 7.9, bod: 1.6 },
    ],
  },
  {
    id: 'jabalpur',
    name: 'Jabalpur (Gwarighat)',
    reachKm: 342,
    district: 'Jabalpur, MP',
    elevationM: 386,
    status: 'elevated',
    statusLabel: '▲ Elevated',
    doMgL: 6.4,
    bodMgL: 3.8,
    ph: 7.9,
    turbidityNtu: 22.4,
    nitrateMgL: 8.9,
    coliformMpn: 680,
    wqi: 72,
    primaryPressure: 'Urban nallah inflows & ghat ritual waste',
    attribution: { domesticSewage: 58, industrialEffluent: 12, agriculturalRunoff: 11, ghatSolidWaste: 19 },
    hourlyTrend: [
      { hour: '00:00', do: 6.1, bod: 4.1 },
      { hour: '04:00', do: 6.0, bod: 3.9 },
      { hour: '08:00', do: 6.3, bod: 4.0 },
      { hour: '12:00', do: 6.7, bod: 3.6 },
      { hour: '16:00', do: 6.6, bod: 3.7 },
      { hour: '20:00', do: 6.4, bod: 3.8 },
    ],
  },
  {
    id: 'narmadapuram',
    name: 'Narmadapuram',
    reachKm: 548,
    district: 'Narmadapuram, MP',
    elevationM: 298,
    status: 'critical',
    statusLabel: '✖ Critical',
    doMgL: 4.9,
    bodMgL: 7.4,
    ph: 8.4,
    turbidityNtu: 46.8,
    nitrateMgL: 16.5,
    coliformMpn: 1420,
    wqi: 54,
    primaryPressure: 'Tributary industrial effluent & irrigated farmland runoff',
    attribution: { domesticSewage: 29, industrialEffluent: 41, agriculturalRunoff: 24, ghatSolidWaste: 6 },
    hourlyTrend: [
      { hour: '00:00', do: 4.5, bod: 8.1 },
      { hour: '04:00', do: 4.4, bod: 8.3 },
      { hour: '08:00', do: 4.8, bod: 7.8 },
      { hour: '12:00', do: 5.2, bod: 7.0 },
      { hour: '16:00', do: 5.1, bod: 7.2 },
      { hour: '20:00', do: 4.9, bod: 7.4 },
    ],
  },
  {
    id: 'omkareshwar',
    name: 'Omkareshwar',
    reachKm: 786,
    district: 'Khandwa, MP',
    elevationM: 184,
    status: 'elevated',
    statusLabel: '▲ Elevated',
    doMgL: 6.8,
    bodMgL: 3.4,
    ph: 7.8,
    turbidityNtu: 19.6,
    nitrateMgL: 9.2,
    coliformMpn: 540,
    wqi: 76,
    primaryPressure: 'High pilgrim density & floating floral/plastic waste',
    attribution: { domesticSewage: 34, industrialEffluent: 6, agriculturalRunoff: 16, ghatSolidWaste: 44 },
    hourlyTrend: [
      { hour: '00:00', do: 6.6, bod: 3.2 },
      { hour: '04:00', do: 6.5, bod: 3.1 },
      { hour: '08:00', do: 6.7, bod: 3.7 },
      { hour: '12:00', do: 7.0, bod: 3.5 },
      { hour: '16:00', do: 6.9, bod: 3.4 },
      { hour: '20:00', do: 6.8, bod: 3.4 },
    ],
  },
  {
    id: 'maheshwar',
    name: 'Maheshwar',
    reachKm: 842,
    district: 'Khargone, MP',
    elevationM: 155,
    status: 'nominal',
    statusLabel: '● Nominal',
    doMgL: 7.3,
    bodMgL: 2.3,
    ph: 7.7,
    turbidityNtu: 13.2,
    nitrateMgL: 7.4,
    coliformMpn: 290,
    wqi: 83,
    primaryPressure: 'Handloom dye wash & seasonal ghat tourism',
    attribution: { domesticSewage: 38, industrialEffluent: 24, agriculturalRunoff: 18, ghatSolidWaste: 20 },
    hourlyTrend: [
      { hour: '00:00', do: 7.1, bod: 2.4 },
      { hour: '04:00', do: 7.1, bod: 2.2 },
      { hour: '08:00', do: 7.2, bod: 2.4 },
      { hour: '12:00', do: 7.5, bod: 2.3 },
      { hour: '16:00', do: 7.4, bod: 2.2 },
      { hour: '20:00', do: 7.3, bod: 2.3 },
    ],
  },
  {
    id: 'bharuch',
    name: 'Bharuch Estuary',
    reachKm: 1288,
    district: 'Bharuch, GJ',
    elevationM: 12,
    status: 'critical',
    statusLabel: '✖ Critical',
    doMgL: 4.6,
    bodMgL: 8.2,
    ph: 8.3,
    turbidityNtu: 58.4,
    nitrateMgL: 14.8,
    coliformMpn: 1180,
    wqi: 51,
    primaryPressure: 'Estuarine industrial estate & tidal sediment load',
    attribution: { domesticSewage: 24, industrialEffluent: 54, agriculturalRunoff: 15, ghatSolidWaste: 7 },
    hourlyTrend: [
      { hour: '00:00', do: 4.3, bod: 8.7 },
      { hour: '04:00', do: 4.2, bod: 8.8 },
      { hour: '08:00', do: 4.5, bod: 8.4 },
      { hour: '12:00', do: 4.8, bod: 7.9 },
      { hour: '16:00', do: 4.7, bod: 8.0 },
      { hour: '20:00', do: 4.6, bod: 8.2 },
    ],
  },
];

export const INITIAL_CITIZEN_REPORTS: CitizenReport[] = [
  {
    id: 'REP-2094',
    stationId: 'narmadapuram',
    ghatName: 'Sethani Ghat Downstream Nallah',
    category: 'Industrial Foam / Dye',
    severity: 'critical',
    description: 'Dark bluish foam line emerging from tributary culvert near eastern bank; sharp solvent odor noted by boatmen.',
    stewardName: 'Raghavendra Patel',
    timestamp: '18 min ago',
    status: 'Dispatched',
    verifications: 4,
    aiConfidence: 94,
    assignedAction: 'MPPCB Field Team + STP Retention Gate Closed',
  },
  {
    id: 'REP-2093',
    stationId: 'omkareshwar',
    ghatName: 'Koti Tirth Ghat Steps',
    category: 'Solid & Ritual Waste',
    severity: 'elevated',
    description: 'Post-aarti floral garlands and single-use polythene bags accumulating along stone steps before barrier boom.',
    stewardName: 'Ananya Verma',
    timestamp: '1 hr ago',
    status: 'Needs Verification',
    verifications: 2,
    aiConfidence: 91,
    assignedAction: 'Awaiting 1 more peer verification for Municipal Compactor',
  },
  {
    id: 'REP-2091',
    stationId: 'jabalpur',
    ghatName: 'Tilwara Ghat Stormwater Outfall',
    category: 'Untreated Sewage Nallah',
    severity: 'elevated',
    description: 'Dry-weather greywater flow bypassing interceptor screen after morning municipal pumping peak.',
    stewardName: 'Dr. Meenakshi Tiwari',
    timestamp: '3 hr ago',
    status: 'Resolved',
    verifications: 6,
    aiConfidence: 88,
    assignedAction: 'Interceptor screen cleared; BOD normalized to 3.4 mg/L',
  },
];
