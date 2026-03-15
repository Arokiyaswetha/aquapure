import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  RefreshCw, Play, Sparkles, Beaker, Waves, Filter,
  TrendingUp, AlertTriangle, CheckCircle
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { runSimulation, DEFAULT_SENSOR } from "@/lib/api";

const STRATEGIES = [
  { key: "PH_ADJUSTMENT",     label: "pH Correction",       icon: Beaker,    desc: "Adjust acid/base dosing" },
  { key: "CHLORAMINE_BOOST",  label: "Chloramine Boost",    icon: Waves,     desc: "Increase disinfection" },
  { key: "FILTRATION_ENHANCE",label: "Enhanced Filtration", icon: Filter,    desc: "Improve turbidity removal" },
];

export default function DigitalTwin() {
  const [flowRate,        setFlowRate]        = useState(125);
  const [chlorineDosing,  setChlorineDosing]  = useState(2.5);
  const [filterPressure,  setFilterPressure]  = useState(3.2);
  const [temperature,     setTemperature]     = useState(24.5);
  const [strategy,        setStrategy]        = useState("FILTRATION_ENHANCE");
  const [result,          setResult]          = useState<Record<string, unknown> | null>(null);
  const [simulating,      setSimulating]      = useState(false);
  const [log,             setLog]             = useState<string[]>([]);

  async function handleSimulate() {
    setSimulating(true);
    setLog([]);

    // Build sensor based on sliders
    const sensor = {
      ...DEFAULT_SENSOR,
      Chloramines:  chlorineDosing,
      Turbidity:    Math.max(0.5, 4 - filterPressure),
      Conductivity: 200 + flowRate * 1.5,
      ph:           7.0 + (chlorineDosing - 2.5) * 0.05,
    };

    const steps = [
      "🔬 Digital twin model activated…",
      "📡 Applying simulation parameters…",
      `⚡ Strategy: ${strategy}`,
      "🤖 ML model predicting outcome…",
    ];

    for (const step of steps) {
      await new Promise(r => setTimeout(r, 400));
      setLog(prev => [...prev, step]);
    }

    const res = await runSimulation(sensor, {
      type:       strategy,
      adjustment: strategy === "PH_ADJUSTMENT" ? 0.3 : undefined,
      boost:      strategy === "CHLORAMINE_BOOST" ? 0.5 : undefined,
    });

    setLog(prev => [...prev,
      `✅ Prediction: ${res?.recommendation ?? "IMPLEMENT"} (Δ ${(+(res?.improvement ?? 0) * 100).toFixed(1)}%)`,
    ]);
    setResult(res);
    setSimulating(false);
  }

  const improvement = +(result?.improvement ?? 0);
  const recommend   = result?.recommendation as string;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-6 lg:p-8">

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground">Digital Twin</h1>
          <p className="text-muted-foreground">Simulate treatment strategies before real-world implementation · Powered by ML</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Parameter Controls */}
          <div className="p-6 rounded-2xl gradient-card border border-border/50">
            <h3 className="font-display text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" /> Simulation Parameters
            </h3>
            {[
              { label: "Flow Rate",        value: flowRate,       set: setFlowRate,       min: 80,  max: 200, unit: "L/min" },
              { label: "Chlorine Dosing",  value: chlorineDosing, set: setChlorineDosing, min: 0.5, max: 6,   unit: "mg/L",  step: 0.1 },
              { label: "Filter Pressure",  value: filterPressure, set: setFilterPressure, min: 1,   max: 6,   unit: "bar",   step: 0.1 },
              { label: "Temperature",      value: temperature,    set: setTemperature,    min: 10,  max: 35,  unit: "°C",    step: 0.5 },
            ].map(({ label, value, set, min, max, unit, step }) => (
              <div key={label} className="mb-5">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm font-medium text-foreground">{value} {unit}</span>
                </div>
                <Slider
                  value={[value]}
                  onValueChange={([v]) => set(v)}
                  min={min} max={max} step={step ?? 1}
                  className="w-full"
                />
              </div>
            ))}
          </div>

          {/* Strategy Selection */}
          <div className="p-6 rounded-2xl gradient-card border border-border/50">
            <h3 className="font-display text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" /> Optimization Strategy
            </h3>
            <div className="space-y-3 mb-6">
              {STRATEGIES.map(({ key, label, icon: Icon, desc }) => (
                <div
                  key={key}
                  onClick={() => setStrategy(key)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    strategy === key
                      ? "bg-primary/10 border-primary/30"
                      : "border-border/50 hover:border-primary/20 hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${strategy === key ? "text-primary" : "text-muted-foreground"}`} />
                    <div>
                      <div className="font-medium text-sm text-foreground">{label}</div>
                      <div className="text-xs text-muted-foreground">{desc}</div>
                    </div>
                    {strategy === key && <CheckCircle className="w-4 h-4 text-primary ml-auto" />}
                  </div>
                </div>
              ))}
            </div>
            <Button variant="glow" className="w-full" onClick={handleSimulate} disabled={simulating}>
              {simulating
                ? <><RefreshCw className="w-4 h-4 animate-spin mr-2" /> Simulating…</>
                : <><Play className="w-4 h-4 mr-2" /> Run ML Simulation</>}
            </Button>
          </div>
        </div>

        {/* Simulation Log */}
        {log.length > 0 && (
          <div className="mb-6 p-6 rounded-2xl gradient-card border border-border/50">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4">Simulation Log</h3>
            <div className="bg-muted/20 rounded-xl p-4 font-mono text-sm space-y-1">
              {log.map((l, i) => (
                <div key={i} className="text-foreground">{l}</div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="p-6 rounded-2xl gradient-card border border-border/50">
            <h3 className="font-display text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              {recommend === "IMPLEMENT"
                ? <CheckCircle className="w-5 h-5 text-secondary" />
                : <AlertTriangle className="w-5 h-5 text-destructive" />}
              Simulation Results
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Current Quality",   value: `${(+(result.current_quality ?? 0) * 100).toFixed(1)}%`,   good: true },
                { label: "Predicted Quality", value: `${(+(result.predicted_quality ?? 0) * 100).toFixed(1)}%`, good: improvement > 0 },
                { label: "Improvement",       value: `${improvement > 0 ? "+" : ""}${(improvement * 100).toFixed(1)}%`, good: improvement > 0 },
                { label: "Recommendation",    value: recommend ?? "–",                                          good: recommend === "IMPLEMENT" },
              ].map(({ label, value, good }) => (
                <div key={label} className={`p-4 rounded-xl border ${good ? "bg-secondary/5 border-secondary/20" : "bg-destructive/5 border-destructive/20"}`}>
                  <div className="text-xs text-muted-foreground mb-1">{label}</div>
                  <div className={`font-display text-xl font-bold ${good ? "text-secondary" : "text-destructive"}`}>{value}</div>
                </div>
              ))}
            </div>
            <div className={`mt-4 p-4 rounded-xl border text-sm ${recommend === "IMPLEMENT" ? "bg-secondary/5 border-secondary/20 text-secondary" : "bg-destructive/5 border-destructive/20 text-destructive"}`}>
              {recommend === "IMPLEMENT"
                ? "✅ Strategy recommended for implementation. Expected quality improvement confirmed by ML model."
                : "⚠ Strategy not recommended. Current parameters may already be optimal or strategy has insufficient impact."}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
