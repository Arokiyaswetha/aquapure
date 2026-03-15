/**
 * NutriLoop Smart Flow - API Service
 * Connects React frontend to Flask ML backend
 * Falls back to simulated data if backend is offline
 */

const API_BASE = "http://localhost:5000/api";

// ── Sensor defaults (used as fallback & for simulation) ──────────────────────
export const DEFAULT_SENSOR = {
  ph: 7.2,
  Hardness: 180,
  Solids: 450,
  Chloramines: 1.8,
  Sulfate: 120,
  Conductivity: 380,
  Organic_carbon: 3.5,
  Trihalomethanes: 35,
  Turbidity: 0.8,
};

// ── Safe fetch wrapper ────────────────────────────────────────────────────────
async function apiFetch(endpoint: string, options?: RequestInit) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return null; // backend offline → callers use fallback
  }
}

// ── Analyze sensor data via ML model ─────────────────────────────────────────
export async function analyzeSensor(sensor = DEFAULT_SENSOR, sourceId = "PLANT_001") {
  const result = await apiFetch("/analyze", {
    method: "POST",
    body: JSON.stringify({ sensor_data: sensor, source_id: sourceId }),
  });
  return result ?? simulateAnalysis(sensor);
}

// ── Predict water quality ─────────────────────────────────────────────────────
export async function predictQuality(sensor = DEFAULT_SENSOR) {
  const result = await apiFetch("/predict", {
    method: "POST",
    body: JSON.stringify(sensor),
  });
  return result ?? { quality: simulateQuality(sensor), anomaly: { is_anomaly: false } };
}

// ── Digital twin simulation ───────────────────────────────────────────────────
export async function runSimulation(sensor = DEFAULT_SENSOR, strategy: Record<string, unknown>) {
  const result = await apiFetch("/simulate", {
    method: "POST",
    body: JSON.stringify({ sensor_data: sensor, strategy }),
  });
  return result ?? simulateDigitalTwin(sensor, strategy);
}

// ── Create batch ──────────────────────────────────────────────────────────────
export async function createBatch(sensor = DEFAULT_SENSOR, metadata: Record<string, unknown>) {
  return await apiFetch("/batch/create", {
    method: "POST",
    body: JSON.stringify({ sensor_data: sensor, metadata }),
  });
}

// ── Get dataset statistics ────────────────────────────────────────────────────
export async function getDatasetStats() {
  return await apiFetch("/dataset/stats");
}

// ── Get audit log ─────────────────────────────────────────────────────────────
export async function getAuditLog() {
  return await apiFetch("/audit");
}

// ── Get blockchain ledger ─────────────────────────────────────────────────────
export async function getBlockchain() {
  return await apiFetch("/blockchain");
}

// ── Health check ──────────────────────────────────────────────────────────────
export async function checkBackendHealth() {
  const result = await apiFetch("/health");
  return result?.status === "ok";
}

// ── Fallback simulation (when Flask offline) ──────────────────────────────────
function simulateQuality(sensor: typeof DEFAULT_SENSOR) {
  const score =
    -0.5 * Math.abs(sensor.ph - 7.0)
    - 0.001 * (sensor.Solids - 15000)
    + 0.3 * sensor.Chloramines
    - 0.01 * sensor.Trihalomethanes
    - 0.5 * sensor.Turbidity;
  const normalized = 1 / (1 + Math.exp(-score));
  return {
    quality_score: +normalized.toFixed(4),
    quality_class: normalized >= 0.5 ? "Potable" : "Non-Potable",
    confidence: +(Math.abs(normalized - 0.5) * 2).toFixed(4),
    risk_level: normalized >= 0.8 ? "LOW" : normalized >= 0.5 ? "MEDIUM" : "HIGH",
  };
}

function simulateAnalysis(sensor: typeof DEFAULT_SENSOR) {
  const quality = simulateQuality(sensor);
  const healthScore = quality.quality_class === "Potable" ? 85 + Math.random() * 15 : 40 + Math.random() * 20;
  return {
    system_state: quality.quality_class === "Potable" ? "OPTIMAL" : "ALERT",
    quality_assessment: quality,
    anomaly_detection: { is_anomaly: false, severity: "LOW", status: "NORMAL" },
    system_health: {
      health_score: +healthScore.toFixed(1),
      status: healthScore > 90 ? "EXCELLENT" : healthScore > 75 ? "GOOD" : "FAIR",
    },
    recommendations: quality.quality_class === "Non-Potable"
      ? [{ urgency: "IMMEDIATE", description: "Increase treatment intensity", type: "QUALITY_ALERT" }]
      : [],
    agent_confidence: 0.85,
    blockchain_hash: "0x" + Math.abs(Math.random() * 1e16 | 0).toString(16).padStart(16, "0"),
  };
}

function simulateDigitalTwin(sensor: typeof DEFAULT_SENSOR, strategy: Record<string, unknown>) {
  const current = simulateQuality(sensor);
  const improvement = strategy.type === "FILTRATION_ENHANCE" ? 0.08 : 0.04;
  return {
    status: "SUCCESS",
    strategy_applied: strategy,
    current_quality: current.quality_score,
    predicted_quality: +(current.quality_score + improvement).toFixed(4),
    improvement: improvement,
    recommendation: improvement > 0.05 ? "IMPLEMENT" : "REJECT",
    risk_assessment: "LOW",
  };
}
