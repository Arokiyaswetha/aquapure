# 💧 NutriLoop Smart Flow — AI-Driven Water Treatment Platform

Full-stack water quality monitoring system with **Machine Learning**, **Agentic AI**, **Digital Twin simulation**, and **Blockchain certification** — trained on a real 3,276-sample drinking water dataset.

---

## 🗂️ Project Structure

```
nutriloop-smart-flow/
├── backend/
│   ├── data/
│   │   └── Drinking_water.csv   ← 3,276 samples (auto-generated)
│   ├── models/                  ← Saved Random Forest models
│   ├── ml_model.py              ← Random Forest + Isolation Forest
│   ├── agent.py                 ← Agentic AI Engine
│   ├── main.py                  ← Orchestration system
│   ├── api.py                   ← Flask REST API (all endpoints)
│   ├── generate_dataset.py      ← Dataset generator script
│   ├── audit_report.json        ← Blockchain audit log
│   └── requirements.txt
│
└── src/                         ← React TypeScript frontend
    ├── pages/
    │   ├── Dashboard.tsx        ← Live sensors + ML predictions
    │   ├── DigitalTwin.tsx      ← ML simulation engine
    │   ├── Analytics.tsx        ← Historical charts (30 days)
    │   ├── Reports.tsx          ← Batch management + export
    │   ├── Compliance.tsx       ← EPA/WHO/BIS compliance
    │   ├── Alerts.tsx           ← Alert management
    │   └── Groundwater.tsx      ← Groundwater monitoring
    └── lib/
        ├── api.ts               ← Backend connector (+ offline fallback)
        └── utils.ts
```

---

## ⚡ Quick Start

### Step 1 — Backend (Python ML + Flask API)

```bash
cd backend
pip install pandas numpy scikit-learn joblib flask flask-cors

# First-time setup: generate dataset + train models
python3 generate_dataset.py
python3 -c "from ml_model import train_pipeline; train_pipeline('data/Drinking_water.csv')"

# Start API server
python3 api.py
# Running at http://localhost:5000
```

### Step 2 — Frontend (React)

```bash
# From project root
npm install
npm run dev
# Running at http://localhost:8080
```

> **Offline mode**: Frontend works fully without backend using built-in ML simulation.

---

## 🔌 REST API Endpoints

| Method | Endpoint                  | Description                     |
|--------|---------------------------|---------------------------------|
| GET    | /api/health               | Server health check             |
| POST   | /api/analyze              | Full AI analysis of sensor data |
| POST   | /api/predict              | Quick potability prediction     |
| POST   | /api/simulate             | Digital twin simulation         |
| POST   | /api/batch/create         | Create quality batch            |
| POST   | /api/batch/verify/:id     | Verify batch                    |
| POST   | /api/batch/certify/:id    | Certify batch (blockchain)      |
| GET    | /api/batches              | List all batches                |
| GET    | /api/audit                | Blockchain audit log            |
| GET    | /api/blockchain           | Full ledger                     |
| GET    | /api/dataset/stats        | Dataset statistics              |
| GET    | /api/agent/status         | AI agent status                 |

### Sample Request

```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "sensor_data": {
      "ph": 7.2, "Hardness": 180, "Solids": 450,
      "Chloramines": 1.8, "Sulfate": 120,
      "Conductivity": 380, "Organic_carbon": 3.5,
      "Trihalomethanes": 35, "Turbidity": 0.8
    }
  }'
```

---

## 🤖 ML Model Results

| Metric        | Value |
|---------------|-------|
| Training R²   | 0.973 |
| Testing R²    | 0.883 |
| MAE           | 0.052 |
| Dataset rows  | 3,276 |
| Algorithm     | Random Forest (200 trees) |
| Anomaly model | Isolation Forest          |

---

## 🔗 Blockchain Certification

Each water quality event is SHA-256 hashed and stored in `audit_report.json`:

```json
[
  {
    "time": "2026-03-10T08:00:01",
    "quality": "Potable",
    "hash": "3a7f9c2d1e4b8a5f..."
  }
]
```

---

## 📊 Sensor Parameters

| Parameter      | Unit  | Safe Range   |
|----------------|-------|--------------|
| pH             | –     | 6.5 – 8.5    |
| Hardness       | mg/L  | 50 – 300     |
| Solids (TDS)   | mg/L  | 0 – 500      |
| Chloramines    | mg/L  | 0 – 4        |
| Sulfate        | mg/L  | 0 – 400      |
| Conductivity   | µS/cm | 200 – 600    |
| Organic Carbon | mg/L  | 0 – 20       |
| Trihalomethanes| µg/L  | 0 – 80       |
| Turbidity      | NTU   | 0 – 1        |

---

## 🛠️ Tech Stack

**Backend**: Python 3.10 · scikit-learn · Flask · pandas · numpy · joblib  
**Frontend**: React 18 · TypeScript · Tailwind CSS · Recharts · Vite  
**Standards**: BIS IS 10500:2012 · EPA · WHO

---
Built by NutriLoop Smart Flow Team
