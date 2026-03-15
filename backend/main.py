import json
import hashlib
import os
from datetime import datetime
from typing import Dict, Any

from ml_model import WaterQualityMLModel, train_pipeline
from agent import WaterTreatmentAgent


class NutriloopSmartFlow:
    """
    Main orchestration system for Nutriloop Smart Flow
    Integrates ML models, Agentic AI, and backend APIs
    """

    def __init__(self, train_models=False, data_path="data/Drinking_water.csv"):
        print("=" * 70)
        print(" " * 15 + "NUTRILOOP SMART FLOW")
        print(" " * 10 + "AI-Driven Water Treatment Platform")
        print("=" * 70)

        # Ensure models directory exists
        os.makedirs("models", exist_ok=True)

        # Initialize ML Model
        self.ml_model = WaterQualityMLModel()

        if train_models:
            print("\n📚 Training ML models from scratch...")
            self.ml_model = train_pipeline(data_path)
        else:
            print("\n📚 Loading pre-trained models...")
            if not self.ml_model.load_models():
                print("⚠️  No models found. Training new models...")
                self.ml_model = train_pipeline(data_path)

        # Initialize Agentic AI
        print("\n🤖 Initializing Agentic AI Engine...")
        self.agent = WaterTreatmentAgent(self.ml_model)

        # System components
        self.batch_registry = []
        self.blockchain_ledger = []
        self.audit_log = []

        print("\n✓ System Ready")
        print("=" * 70)

    # ================= REAL-TIME SENSOR PIPELINE =================

    def process_sensor_data(self, sensor_data: Dict[str, float],
                            source_id: str = "PLANT_001") -> Dict[str, Any]:

        print(f"\n{'=' * 70}")
        print(f"🔄 Processing Sensor Data from {source_id}")
        print(f"{'=' * 70}")

        analysis = self.agent.analyze_real_time(sensor_data)

        blockchain_record = self._create_blockchain_record(
            sensor_data, analysis, source_id
        )

        self._log_to_audit_trail(sensor_data, analysis, blockchain_record)

        self._print_analysis_summary(analysis)

        return {
            "timestamp": analysis["timestamp"],
            "source_id": source_id,
            "system_state": analysis["system_state"],
            "analysis": analysis,
            "blockchain_hash": blockchain_record["hash"],
            "agent_confidence": analysis["agent_confidence"]
        }

    # ================= BATCH WORKFLOW =================

    def create_batch(self, sensor_data: Dict[str, float],
                     batch_metadata: Dict[str, Any]) -> Dict[str, Any]:

        print(f"\n{'=' * 70}")
        print("📦 Creating Water Quality Batch")
        print(f"{'=' * 70}")

        analysis = self.agent.analyze_real_time(sensor_data)

        batch_id = f"BATCH_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

        batch = {
            "batch_id": batch_id,
            "timestamp": datetime.now().isoformat(),
            "source": batch_metadata.get("source", "Unknown"),
            "volume": batch_metadata.get("volume", 0),
            "sensor_data": sensor_data,
            "quality_assessment": analysis["quality_assessment"],
            "system_health": analysis["system_health"],
            "verified": False,
            "certified": False
        }

        self.batch_registry.append(batch)

        block = self._create_blockchain_record(sensor_data, analysis, batch_id)
        batch["blockchain_hash"] = block["hash"]

        print(f"\n✓ Batch Created: {batch_id}")
        print(f"  Quality: {batch['quality_assessment']['quality_class']}")
        print(f"  Health Score: {batch['system_health']['health_score']}")

        return batch

    def verify_batch(self, batch_id: str, verifier_id: str) -> Dict[str, Any]:
        batch = self._find_batch(batch_id)
        if not batch:
            return {"error": "Batch not found"}

        batch["verified"] = True
        batch["verifier_id"] = verifier_id
        batch["verification_time"] = datetime.now().isoformat()

        print(f"\n✓ Batch Verified: {batch_id}")
        return batch

    def certify_batch(self, batch_id: str, certifier_id: str) -> Dict[str, Any]:
        batch = self._find_batch(batch_id)
        if not batch or not batch.get("verified"):
            return {"error": "Batch not verified"}

        batch["certified"] = True
        batch["certifier_id"] = certifier_id
        batch["certificate_id"] = f"CERT_{batch_id}"

        print(f"\n✓ Batch Certified: {batch['certificate_id']}")
        return batch

    # ================= UTILITIES =================

    def _create_blockchain_record(self, sensor_data, analysis, source_id):
        record = {
            "source_id": source_id,
            "timestamp": datetime.now().isoformat(),
            "quality": analysis["quality_assessment"]["quality_class"]
        }

        record_hash = self._hash_data(record)

        block = {
            "hash": record_hash,
            "data": record
        }

        self.blockchain_ledger.append(block)
        return block

    def _hash_data(self, data):
        return hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()

    def _log_to_audit_trail(self, sensor_data, analysis, blockchain_record):
        self.audit_log.append({
            "time": datetime.now().isoformat(),
            "quality": analysis["quality_assessment"]["quality_class"],
            "hash": blockchain_record["hash"]
        })

    def _find_batch(self, batch_id):
        for b in self.batch_registry:
            if b["batch_id"] == batch_id:
                return b
        return None

    
    def _print_analysis_summary(self, analysis):
        """Print formatted analysis summary"""
        print(f"\n📊 Analysis Summary")
        print(f"  System State: {analysis['system_state']}")
        print(
            f"  Quality: {analysis['quality_assessment']['quality_class']} "
            f"(Score: {analysis['quality_assessment']['quality_score']:.3f})"
        )
        print(f"  Risk Level: {analysis['quality_assessment']['risk_level']}")
        print(
            f"  Anomaly: {'⚠️ DETECTED' if analysis['anomaly_detection']['is_anomaly'] else '✓ Normal'}"
        )
        print(f"  Health Score: {analysis['system_health']['health_score']:.1f}/100")
        print(f"  Recommendations: {len(analysis['recommendations'])}")

        if analysis['recommendations']:
            print(f"\n  🔍 Top Recommendations:")
            for i, rec in enumerate(analysis['recommendations'][:3], 1):
                print(f"    {i}. [{rec['urgency']}] {rec['description']}")



# ================= MAIN =================

def main():
    system = NutriloopSmartFlow(train_models=False)

    sensor_reading = {
        "ph": 7.2,
        "Hardness": 180,
        "Solids": 450,
        "Chloramines": 1.8,
        "Sulfate": 120,
        "Conductivity": 380,
        "Organic_carbon": 3.5,
        "Trihalomethanes": 35,
        "Turbidity": 0.8
    }

    system.process_sensor_data(sensor_reading)

    batch = system.create_batch(sensor_reading, {
        "source": "Groundwater Well A",
        "volume": 50000
    })

    system.verify_batch(batch["batch_id"], "VERIFIER_001")
    system.certify_batch(batch["batch_id"], "CERTIFIER_001")

    with open("audit_report.json", "w") as f:
        json.dump(system.audit_log, f, indent=2)

    print("\n✓ DEMONSTRATION COMPLETE")


if __name__ == "__main__":
    main()
