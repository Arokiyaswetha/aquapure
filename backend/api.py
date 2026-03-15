"""
NutriLoop Smart Flow - Flask API Backend
Connects ML models + Agent AI to the React frontend
"""
import json
import hashlib
import os
from datetime import datetime
from typing import Dict, Any

# Flask imports
try:
    from flask import Flask, request, jsonify
    from flask import make_response
    HAS_FLASK = True
except ImportError:
    HAS_FLASK = False
    print("Flask not installed – run: pip install flask flask-cors")

from ml_model import WaterQualityMLModel, train_pipeline
from agent import WaterTreatmentAgent

# ── App setup ─────────────────────────────────────────────────────────────────
if HAS_FLASK:
    app = Flask(__name__)

    def add_cors(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
        return response

    @app.after_request
    def after_request(response):
        return add_cors(response)

# ── Initialize ML + Agent ─────────────────────────────────────────────────────
os.makedirs("models", exist_ok=True)
ml_model = WaterQualityMLModel()
if not ml_model.load_models():
    print("Training models from scratch …")
    ml_model = train_pipeline("data/Drinking_water.csv")

agent = WaterTreatmentAgent(ml_model)
audit_log = []
batch_registry = []
blockchain_ledger = []

def _hash(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()

# ── Helper ────────────────────────────────────────────────────────────────────
SAMPLE_SENSOR = {
    "ph": 7.2,
    "Hardness": 180,
    "Solids": 450,
    "Chloramines": 1.8,
    "Sulfate": 120,
    "Conductivity": 380,
    "Organic_carbon": 3.5,
    "Trihalomethanes": 35,
    "Turbidity": 0.8,
}

# ── Routes ─────────────────────────────────────────────────────────────────────
if HAS_FLASK:

    @app.route("/api/health", methods=["GET", "OPTIONS"])
    def health():
        return jsonify({"status": "ok", "timestamp": datetime.now().isoformat()})

    # ── Analyze real-time sensor data ──────────────────────────────────────────
    @app.route("/api/analyze", methods=["POST", "OPTIONS"])
    def analyze():
        if request.method == "OPTIONS":
            return jsonify({}), 200
        data = request.get_json(force=True) or SAMPLE_SENSOR
        sensor = data.get("sensor_data", data)
        source_id = data.get("source_id", "PLANT_001")

        analysis = agent.analyze_real_time(sensor)

        record = {
            "source_id": source_id,
            "timestamp": datetime.now().isoformat(),
            "quality": analysis["quality_assessment"]["quality_class"],
        }
        block_hash = _hash(record)
        blockchain_ledger.append({"hash": block_hash, "data": record})

        audit_log.append({
            "time": datetime.now().isoformat(),
            "quality": analysis["quality_assessment"]["quality_class"],
            "hash": block_hash,
        })

        return jsonify({
            "timestamp": analysis["timestamp"],
            "source_id": source_id,
            "system_state": analysis["system_state"],
            "quality_assessment": analysis["quality_assessment"],
            "anomaly_detection": analysis["anomaly_detection"],
            "system_health": analysis["system_health"],
            "recommendations": analysis["recommendations"],
            "threshold_analysis": analysis["threshold_analysis"],
            "agent_confidence": analysis["agent_confidence"],
            "blockchain_hash": block_hash,
        })

    # ── Predict quality only ───────────────────────────────────────────────────
    @app.route("/api/predict", methods=["POST", "OPTIONS"])
    def predict():
        if request.method == "OPTIONS":
            return jsonify({}), 200
        sensor = request.get_json(force=True) or SAMPLE_SENSOR
        result = ml_model.predict_quality(sensor)
        anomaly = ml_model.detect_anomaly(sensor)
        return jsonify({"quality": result, "anomaly": anomaly})

    # ── Batch endpoints ────────────────────────────────────────────────────────
    @app.route("/api/batch/create", methods=["POST", "OPTIONS"])
    def create_batch():
        if request.method == "OPTIONS":
            return jsonify({}), 200
        data = request.get_json(force=True) or {}
        sensor = data.get("sensor_data", SAMPLE_SENSOR)
        meta   = data.get("metadata", {"source": "Groundwater Well A", "volume": 50000})

        analysis = agent.analyze_real_time(sensor)
        batch_id = f"BATCH_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        batch = {
            "batch_id": batch_id,
            "timestamp": datetime.now().isoformat(),
            "source": meta.get("source", "Unknown"),
            "volume": meta.get("volume", 0),
            "sensor_data": sensor,
            "quality_assessment": analysis["quality_assessment"],
            "system_health": analysis["system_health"],
            "verified": False,
            "certified": False,
            "blockchain_hash": _hash({"batch_id": batch_id, "sensor": sensor}),
        }
        batch_registry.append(batch)
        return jsonify(batch)

    @app.route("/api/batch/verify/<batch_id>", methods=["POST", "OPTIONS"])
    def verify_batch(batch_id):
        if request.method == "OPTIONS":
            return jsonify({}), 200
        data = request.get_json(force=True) or {}
        for b in batch_registry:
            if b["batch_id"] == batch_id:
                b["verified"] = True
                b["verifier_id"] = data.get("verifier_id", "VERIFIER_001")
                b["verification_time"] = datetime.now().isoformat()
                return jsonify(b)
        return jsonify({"error": "Batch not found"}), 404

    @app.route("/api/batch/certify/<batch_id>", methods=["POST", "OPTIONS"])
    def certify_batch(batch_id):
        if request.method == "OPTIONS":
            return jsonify({}), 200
        data = request.get_json(force=True) or {}
        for b in batch_registry:
            if b["batch_id"] == batch_id:
                if not b.get("verified"):
                    return jsonify({"error": "Batch must be verified first"}), 400
                b["certified"] = True
                b["certifier_id"] = data.get("certifier_id", "CERTIFIER_001")
                b["certificate_id"] = f"CERT_{batch_id}"
                b["certification_time"] = datetime.now().isoformat()
                return jsonify(b)
        return jsonify({"error": "Batch not found"}), 404

    @app.route("/api/batches", methods=["GET"])
    def list_batches():
        return jsonify(batch_registry)

    # ── Digital Twin simulation ────────────────────────────────────────────────
    @app.route("/api/simulate", methods=["POST", "OPTIONS"])
    def simulate():
        if request.method == "OPTIONS":
            return jsonify({}), 200
        data = request.get_json(force=True) or {}
        sensor   = data.get("sensor_data", SAMPLE_SENSOR)
        strategy = data.get("strategy", {"type": "FILTRATION_ENHANCE"})
        result   = agent.simulate_optimization(sensor, strategy)
        return jsonify(result)

    # ── Audit log ──────────────────────────────────────────────────────────────
    @app.route("/api/audit", methods=["GET"])
    def get_audit():
        return jsonify(audit_log)

    @app.route("/api/audit/save", methods=["POST"])
    def save_audit():
        with open("audit_report.json", "w") as f:
            json.dump(audit_log, f, indent=2)
        return jsonify({"saved": len(audit_log), "file": "audit_report.json"})

    # ── Blockchain ledger ──────────────────────────────────────────────────────
    @app.route("/api/blockchain", methods=["GET"])
    def get_blockchain():
        return jsonify(blockchain_ledger)

    # ── Trend analysis ─────────────────────────────────────────────────────────
    @app.route("/api/trend", methods=["POST", "OPTIONS"])
    def analyze_trend():
        if request.method == "OPTIONS":
            return jsonify({}), 200
        data = request.get_json(force=True) or {}
        historical = data.get("historical_data", [SAMPLE_SENSOR] * 5)
        result = ml_model.analyze_trend(historical)
        return jsonify(result)

    # ── Agent status ───────────────────────────────────────────────────────────
    @app.route("/api/agent/status", methods=["GET"])
    def agent_status():
        return jsonify(agent.get_agent_status())

    # ── Dataset stats ──────────────────────────────────────────────────────────
    @app.route("/api/dataset/stats", methods=["GET"])
    def dataset_stats():
        try:
            import pandas as pd
            df = pd.read_csv("data/Drinking_water.csv")
            # Drop index and empty columns
            if 'Unnamed: 0' in df.columns:
                df = df.drop(columns=['Unnamed: 0'])
            empty_cols = [c for c in df.columns if df[c].isna().mean() > 0.95]
            df = df.drop(columns=empty_cols)

            stats = {}
            for col in df.columns:
                col_clean = df[col].dropna()
                stats[col] = {
                    "count":   int(len(col_clean)),
                    "mean":    round(float(col_clean.mean()), 3),
                    "std":     round(float(col_clean.std()),  3),
                    "min":     round(float(col_clean.min()),  3),
                    "max":     round(float(col_clean.max()),  3),
                    "missing": int(df[col].isna().sum()),
                }
            potability_dist = df["Potability"].value_counts().to_dict()
            return jsonify({
                "rows":              len(df),
                "columns":           len(df.columns),
                "source":            "Real dataset — dataset_for_aqau.csv",
                "potable_count":     int(potability_dist.get(1, 0)),
                "non_potable_count": int(potability_dist.get(0, 0)),
                "potability_rate":   round(potability_dist.get(1, 0) / len(df), 3),
                "features_used":     ml_model.feature_columns,
                "column_stats":      stats,
            })
        except Exception as e:
            return jsonify({"error": str(e)}), 500

# ── Main ───────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    if HAS_FLASK:
        print("\n" + "=" * 60)
        print("  NUTRILOOP SMART FLOW – API SERVER")
        print("  http://localhost:5000")
        print("=" * 60)
        app.run(debug=True, host="0.0.0.0", port=5000)
    else:
        # Fallback: run demo without Flask
        from main import NutriloopSmartFlow
        system = NutriloopSmartFlow(train_models=False)
        system.process_sensor_data(SAMPLE_SENSOR)
