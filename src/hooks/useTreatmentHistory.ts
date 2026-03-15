// useTreatmentHistory - uses local ML API instead of Supabase
import { useState, useEffect } from "react";
import { getAuditLog } from "@/lib/api";

export interface TreatmentRecord {
  id: string;
  treatment_id: string;
  date: string;
  treatment_type: string;
  source: string;
  volume_treated: number;
  ph_before: number;
  ph_after: number;
  turbidity_before: number;
  turbidity_after: number;
  tds_before: number;
  tds_after: number;
  status: string;
  operator: string;
}

// Demo records shown when API is offline
const DEMO_RECORDS: TreatmentRecord[] = [
  { id:"1", treatment_id:"TRT-2026-001", date:"2026-03-10", treatment_type:"Standard", source:"Borewell A", volume_treated:50000, ph_before:6.9, ph_after:7.2, turbidity_before:3.2, turbidity_after:0.8, tds_before:520, tds_after:285, status:"certified", operator:"Operator 1" },
  { id:"2", treatment_id:"TRT-2026-002", date:"2026-03-10", treatment_type:"Advanced", source:"Borewell B", volume_treated:35000, ph_before:7.5, ph_after:7.3, turbidity_before:4.1, turbidity_after:0.6, tds_before:490, tds_after:260, status:"verified", operator:"Operator 2" },
  { id:"3", treatment_id:"TRT-2026-003", date:"2026-03-09", treatment_type:"Standard", source:"Surface C",  volume_treated:45000, ph_before:6.2, ph_after:7.0, turbidity_before:7.8, turbidity_after:1.2, tds_before:620, tds_after:380, status:"pending",   operator:"Operator 1" },
];

export function useTreatmentHistory() {
  const [data,      setData]      = useState<TreatmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState<Error | null>(null);

  useEffect(() => {
    getAuditLog().then(log => {
      if (log && Array.isArray(log) && log.length > 0) {
        const records: TreatmentRecord[] = log.map((entry: Record<string, unknown>, i: number) => ({
          id: String(i),
          treatment_id: `TRT-${i + 1}`,
          date: String(entry.time ?? "").slice(0, 10),
          treatment_type: "AI-Analyzed",
          source: "Groundwater Well A",
          volume_treated: 50000,
          ph_before: 6.9, ph_after: 7.2,
          turbidity_before: 3.2, turbidity_after: 0.8,
          tds_before: 520, tds_after: 285,
          status: entry.quality === "Potable" ? "certified" : "pending",
          operator: "AI Agent",
        }));
        setData(records);
      } else {
        setData(DEMO_RECORDS);
      }
    }).catch(e => {
      setError(e);
      setData(DEMO_RECORDS);
    }).finally(() => setIsLoading(false));
  }, []);

  return { data, isLoading, error };
}
