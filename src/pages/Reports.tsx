import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { FileText, Search, CheckCircle, AlertTriangle, Clock, RefreshCw } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { createBatch, DEFAULT_SENSOR } from "@/lib/api";

interface BatchRecord {
  batch_id: string;
  timestamp: string;
  source: string;
  volume: number;
  blockchain_hash: string;
  quality_assessment: { quality_class: string; quality_score: number; risk_level: string };
  system_health: { health_score: number; status: string };
  verified: boolean;
  certified: boolean;
}

// Pre-seeded demo records
const DEMO_BATCHES: BatchRecord[] = [
  { batch_id: "BATCH_20260310_080001", timestamp: "2026-03-10T08:00:01", source: "Groundwater Well A", volume: 50000,
    blockchain_hash: "0x3a7f9c2d1e4b8a5f", quality_assessment: { quality_class: "Potable", quality_score: 0.812, risk_level: "LOW" },
    system_health: { health_score: 92, status: "EXCELLENT" }, verified: true, certified: true },
  { batch_id: "BATCH_20260310_120002", timestamp: "2026-03-10T12:00:02", source: "Borewell B", volume: 35000,
    blockchain_hash: "0xb2e5f1a8d4c9e3f7", quality_assessment: { quality_class: "Potable", quality_score: 0.763, risk_level: "MEDIUM" },
    system_health: { health_score: 78, status: "GOOD" }, verified: true, certified: false },
  { batch_id: "BATCH_20260310_160003", timestamp: "2026-03-10T16:00:03", source: "Surface Water C", volume: 45000,
    blockchain_hash: "0x9d1f5e2c8a7b3e4d", quality_assessment: { quality_class: "Non-Potable", quality_score: 0.312, risk_level: "HIGH" },
    system_health: { health_score: 45, status: "POOR" }, verified: false, certified: false },
];

export default function Reports() {
  const [batches,   setBatches]   = useState<BatchRecord[]>(DEMO_BATCHES);
  const [search,    setSearch]    = useState("");
  const [creating,  setCreating]  = useState(false);

  async function handleCreateBatch() {
    setCreating(true);
    const rand = (v: number, p = 0.05) => +(v + (Math.random() - 0.5) * v * p).toFixed(3);
    const sensor = { ...DEFAULT_SENSOR, ph: rand(DEFAULT_SENSOR.ph), Turbidity: rand(DEFAULT_SENSOR.Turbidity), Solids: rand(DEFAULT_SENSOR.Solids, 0.15) };
    const result = await createBatch(sensor, { source: "Groundwater Well A", volume: 50000 });
    if (result) {
      setBatches(prev => [result as BatchRecord, ...prev]);
    } else {
      // Offline fallback
      const id = `BATCH_${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 15)}`;
      const score = 0.5 + Math.random() * 0.4;
      setBatches(prev => [{
        batch_id: id, timestamp: new Date().toISOString(),
        source: "Groundwater Well A", volume: 50000,
        blockchain_hash: "0x" + Math.abs(Math.random() * 1e16 | 0).toString(16).padStart(16, "0"),
        quality_assessment: { quality_class: score > 0.5 ? "Potable" : "Non-Potable", quality_score: score, risk_level: score > 0.7 ? "LOW" : "MEDIUM" },
        system_health: { health_score: +(score * 100).toFixed(1), status: score > 0.8 ? "EXCELLENT" : "GOOD" },
        verified: false, certified: false,
      }, ...prev]);
    }
    setCreating(false);
  }

  function handleExportCSV() {
    const headers = ["Batch ID", "Timestamp", "Source", "Volume", "Quality", "Score", "Risk", "Health", "Verified", "Certified", "Hash"];
    const rows = batches.map(b => [
      b.batch_id, b.timestamp, b.source, b.volume,
      b.quality_assessment.quality_class,
      b.quality_assessment.quality_score.toFixed(3),
      b.quality_assessment.risk_level,
      b.system_health.health_score,
      b.verified, b.certified,
      b.blockchain_hash,
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `nutriloop-batches-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  const filtered = batches.filter(b =>
    b.batch_id.toLowerCase().includes(search.toLowerCase()) ||
    b.source.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-6 lg:p-8">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Batch Reports</h1>
            <p className="text-muted-foreground">Water treatment batch history · ML-verified quality records</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Button variant="outline" onClick={handleExportCSV}><FileText className="w-4 h-4 mr-2" /> Export CSV</Button>
            <Button variant="glow" onClick={handleCreateBatch} disabled={creating}>
              {creating
                ? <><RefreshCw className="w-4 h-4 animate-spin mr-2" /> Creating…</>
                : "＋ New Batch"}
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Batches",  value: batches.length, icon: FileText },
            { label: "Potable",        value: batches.filter(b => b.quality_assessment.quality_class === "Potable").length, icon: CheckCircle },
            { label: "Certified",      value: batches.filter(b => b.certified).length, icon: CheckCircle },
            { label: "Pending Review", value: batches.filter(b => !b.verified).length, icon: Clock },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="p-4 rounded-xl gradient-card border border-border/50">
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
              <div className="font-display text-2xl font-bold text-foreground">{value}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search batch ID or source…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl gradient-card border border-border/50 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch ID</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Quality</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Blockchain Hash</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(b => (
                <TableRow key={b.batch_id}>
                  <TableCell className="font-mono text-xs">{b.batch_id}</TableCell>
                  <TableCell className="text-sm">{b.source}</TableCell>
                  <TableCell>
                    <Badge variant={b.quality_assessment.quality_class === "Potable" ? "default" : "destructive"}>
                      {b.quality_assessment.quality_class}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{b.quality_assessment.quality_score.toFixed(3)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${b.system_health.health_score}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{b.system_health.health_score}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {b.certified
                      ? <span className="flex items-center gap-1 text-xs text-secondary"><CheckCircle className="w-3 h-3" /> Certified</span>
                      : b.verified
                        ? <span className="flex items-center gap-1 text-xs text-primary"><Clock className="w-3 h-3" /> Verified</span>
                        : <span className="flex items-center gap-1 text-xs text-muted-foreground"><AlertTriangle className="w-3 h-3" /> Pending</span>}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{b.blockchain_hash.slice(0, 18)}…</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{new Date(b.timestamp).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
}
