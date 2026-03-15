import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Droplets, Activity, Thermometer, Gauge, Bell,
  AlertTriangle, CheckCircle, Zap, RefreshCw, Wifi, WifiOff,
  Brain, Shield, TrendingUp
} from "lucide-react";
import SensorChart from "@/components/SensorChart";
import Sidebar from "@/components/Sidebar";
import { analyzeSensor, checkBackendHealth, DEFAULT_SENSOR } from "@/lib/api";

function liveReading(base = DEFAULT_SENSOR) {
  const rand = (v: number, p = 0.04) => +(v + (Math.random() - 0.5) * v * p).toFixed(3);
  return {
    ph: rand(base.ph, 0.02),
    Hardness: rand(base.Hardness, 0.04),
    Solids: rand(base.Solids, 0.05),
    Chloramines: rand(base.Chloramines, 0.04),
    Sulfate: rand(base.Sulfate, 0.03),
    Conductivity: rand(base.Conductivity, 0.03),
    Organic_carbon: rand(base.Organic_carbon, 0.05),
    Trihalomethanes: rand(base.Trihalomethanes, 0.04),
    Turbidity: rand(base.Turbidity, 0.06),
  };
}

const SENSOR_CARDS = [
  { key: "ph",           label: "pH Level",    unit: "",      icon: Droplets,    warn: [6.5, 8.5] },
  { key: "Turbidity",    label: "Turbidity",   unit: "NTU",   icon: Activity,    warn: [0, 1.0] },
  { key: "Conductivity", label: "Conductivity",unit: "µS/cm", icon: Gauge,       warn: [200, 600] },
  { key: "Chloramines",  label: "Chloramines", unit: "mg/L",  icon: Thermometer, warn: [0.5, 4.0] },
];

export default function Dashboard() {
  const [sensor, setSensor]     = useState({ ...DEFAULT_SENSOR });
  const [mlResult, setMlResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading]   = useState(false);
  const [online, setOnline]     = useState<boolean | null>(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => { checkBackendHealth().then(setOnline); }, []);

  const fetchAnalysis = useCallback(async (s = sensor) => {
    setLoading(true);
    const result = await analyzeSensor(s);
    setMlResult(result);
    setLastUpdate(new Date());
    setLoading(false);
  }, [sensor]);

  useEffect(() => {
    const id = setInterval(() => {
      const ns = liveReading();
      setSensor(ns);
      fetchAnalysis(ns);
    }, 5000);
    fetchAnalysis();
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const qa   = (mlResult as any)?.quality_assessment ?? {};
  const sh   = (mlResult as any)?.system_health ?? {};
  const recs = (mlResult as any)?.recommendations ?? [];
  const anomaly = (mlResult as any)?.anomaly_detection ?? {};
  const isGood = qa.quality_class === "Potable";
  const healthScore: number = sh.health_score ?? 0;
  const confidence: number = (mlResult as any)?.agent_confidence ?? 0.85;

  const alerts = [
    anomaly.is_anomaly && { type: "critical", message: `Anomaly detected – severity: ${anomaly.severity}`, time: "just now" },
    qa.risk_level === "HIGH" && { type: "warning", message: "Water quality risk is HIGH – increase treatment", time: "just now" },
    isGood && { type: "success", message: `Batch quality score: ${(+(qa.quality_score ?? 0)).toFixed(3)} – Potable`, time: lastUpdate.toLocaleTimeString() },
  ].filter(Boolean) as { type: string; message: string; time: string }[];

  return (
    <div className="min-h-screen bg-background">
      <Sidebar alertCount={alerts.filter(a => a.type !== "success").length} />
      <main className="lg:ml-64 p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Plant Overview</h1>
            <p className="text-muted-foreground">Real-time AI water quality monitoring · Dataset: 3,276 samples</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-muted/30 border border-border/50 text-xs">
              {online === true  ? <><Wifi className="w-3 h-3 text-secondary" /><span className="text-secondary">ML Backend Online</span></> :
               online === false ? <><WifiOff className="w-3 h-3 text-destructive" /><span className="text-destructive">Offline (Simulated)</span></> :
               <span className="text-muted-foreground">Checking…</span>}
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20">
              <div className={`w-2 h-2 rounded-full bg-secondary ${loading ? "" : "animate-pulse"}`} />
              <span className="text-sm text-secondary font-medium">{loading ? "Analyzing…" : "Live"}</span>
            </div>
            <Button variant="glow" size="sm" onClick={() => { const ns = liveReading(); setSensor(ns); fetchAnalysis(ns); }}>
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="glow" size="sm"><Bell className="w-4 h-4" /></Button>
          </div>
        </div>

        {/* ML Status Row */}
        {mlResult && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Quality",      value: qa.quality_class ?? "–",            icon: Droplets,   good: isGood },
              { label: "Risk Level",   value: qa.risk_level ?? "–",               icon: Shield,     good: qa.risk_level === "LOW" },
              { label: "Health Score", value: `${healthScore.toFixed(0)}/100`,    icon: TrendingUp, good: healthScore >= 75 },
              { label: "System State", value: (mlResult as any).system_state ?? "–", icon: Brain,   good: (mlResult as any).system_state === "OPTIMAL" },
            ].map(({ label, value, icon: Icon, good }) => (
              <div key={label} className={`p-4 rounded-xl border ${good ? "bg-secondary/5 border-secondary/20" : "bg-destructive/5 border-destructive/20"}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`w-4 h-4 ${good ? "text-secondary" : "text-destructive"}`} />
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
                <div className={`font-display font-bold text-lg ${good ? "text-secondary" : "text-destructive"}`}>{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Sensor Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {SENSOR_CARDS.map(({ key, label, unit, icon: Icon, warn }) => {
            const val = (sensor as Record<string, number>)[key] ?? 0;
            const ok  = val >= warn[0] && val <= warn[1];
            return (
              <div key={key} className="p-6 rounded-2xl gradient-card border border-border/50 hover:border-primary/30 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${ok ? "bg-primary/10" : "bg-destructive/10"}`}>
                    <Icon className={`w-6 h-6 ${ok ? "text-primary" : "text-destructive"}`} />
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${ok ? "bg-secondary/10 text-secondary" : "bg-destructive/10 text-destructive"}`}>
                    {ok ? "Normal" : "⚠ Alert"}
                  </span>
                </div>
                <div className="font-display text-3xl font-bold text-foreground mb-1">
                  {val}<span className="text-lg text-muted-foreground"> {unit}</span>
                </div>
                <div className="text-sm text-muted-foreground">{label}</div>
                <div className="text-xs text-muted-foreground mt-1">Safe: {warn[0]}–{warn[1]}</div>
              </div>
            );
          })}
        </div>

        {/* Live Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <SensorChart title="pH Level"     dataKey="ph"          color="hsl(var(--primary))"   unit="pH"   minValue={6.0} maxValue={8.5} baseValue={sensor.ph} />
          <SensorChart title="Turbidity"    dataKey="turbidity"   color="hsl(var(--secondary))" unit="NTU"  minValue={0}   maxValue={4}   baseValue={sensor.Turbidity} />
          <SensorChart title="Conductivity" dataKey="conductivity" color="hsl(var(--accent))"   unit="µS"   minValue={180} maxValue={750} baseValue={sensor.Conductivity} />
          <SensorChart title="Chloramines"  dataKey="chloramines" color="hsl(var(--chart-4))"  unit="mg/L" minValue={0}   maxValue={13}  baseValue={sensor.Chloramines} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI Recommendations */}
          <div className="p-6 rounded-2xl gradient-card border border-border/50 lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-5 h-5 text-primary" />
              <h3 className="font-display text-lg font-semibold text-foreground">AI Agent Recommendations</h3>
              <span className="ml-auto text-xs text-muted-foreground">Model R²: 0.883</span>
            </div>
            <div className="space-y-3">
              {recs.length === 0 ? (
                <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/10">
                  <p className="text-sm text-secondary">✓ All parameters within optimal range. No action required.</p>
                </div>
              ) : recs.slice(0, 4).map((rec: Record<string, unknown>, i: number) => (
                <div key={i} className={`p-4 rounded-xl border ${rec.urgency === "IMMEDIATE" ? "bg-destructive/5 border-destructive/20" : "bg-primary/5 border-primary/10"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${rec.urgency === "IMMEDIATE" ? "bg-destructive/20 text-destructive" : "bg-primary/20 text-primary"}`}>
                      {rec.urgency as string}
                    </span>
                    <span className="text-xs text-muted-foreground">{rec.type as string}</span>
                  </div>
                  <p className="text-sm text-foreground">{rec.description as string}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Confidence Gauge */}
          <div className="p-6 rounded-2xl gradient-card border border-border/50 flex flex-col items-center justify-center">
            <div className="text-muted-foreground text-sm mb-3">ML Confidence</div>
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
                <circle cx="50" cy="50" r="40" fill="none"
                  stroke={isGood ? "hsl(var(--secondary))" : "hsl(var(--destructive))"}
                  strokeWidth="8"
                  strokeDasharray={`${(confidence * 251).toFixed(0)} 251`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-foreground">
                  {(confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-2">{isGood ? "Water is Safe ✓" : "Action Required ⚠"}</div>
          </div>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="mt-6 p-6 rounded-2xl gradient-card border border-border/50">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-muted/30">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    alert.type === "critical" ? "bg-destructive/10" : alert.type === "success" ? "bg-secondary/10" : "bg-primary/10"
                  }`}>
                    {alert.type === "critical" ? <AlertTriangle className="w-4 h-4 text-destructive" />
                      : alert.type === "success" ? <CheckCircle className="w-4 h-4 text-secondary" />
                      : <Zap className="w-4 h-4 text-primary" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-4">
          Last updated: {lastUpdate.toLocaleTimeString()} · Auto-refreshes every 5s
        </p>
      </main>
    </div>
  );
}
