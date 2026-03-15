import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import joblib
import warnings
warnings.filterwarnings('ignore')


class WaterQualityMLModel:
    """
    ML models for water quality prediction and anomaly detection
    Trained on real Drinking Water dataset (3,276 samples)
    Features: ph, Hardness, Solids, Chloramines, Sulfate,
              Conductivity, Organic_carbon, Trihalomethanes, Turbidity
    """

    # Only these 9 core features — matches sensor input
    CORE_FEATURES = [
        'ph', 'Hardness', 'Solids', 'Chloramines', 'Sulfate',
        'Conductivity', 'Organic_carbon', 'Trihalomethanes', 'Turbidity'
    ]

    def __init__(self):
        self.quality_model    = None
        self.anomaly_detector = None
        self.scaler           = StandardScaler()
        self.feature_columns  = self.CORE_FEATURES
        self.target_column    = 'Potability'
        self.dataset_stats    = {}

    # ── Data loading ──────────────────────────────────────────────────────────
    def load_data(self, filepath='data/Drinking_water.csv'):
        try:
            df = pd.read_csv(filepath)

            # Drop index column if present
            if 'Unnamed: 0' in df.columns:
                df = df.drop(columns=['Unnamed: 0'])

            # Drop columns that are entirely empty (Carcinogenics, medical_waste)
            empty_cols = [c for c in df.columns if df[c].isna().mean() > 0.95]
            if empty_cols:
                print(f"  Dropping empty columns: {empty_cols}")
                df = df.drop(columns=empty_cols)

            print(f"✓ Dataset loaded: {df.shape[0]} rows, {df.shape[1]} columns")
            print(f"  Potable: {df['Potability'].mean():.1%}  |  "
                  f"Non-potable: {1 - df['Potability'].mean():.1%}")
            return df

        except Exception as e:
            print(f"✗ Error loading data: {e}")
            return None

    # ── Preprocessing ─────────────────────────────────────────────────────────
    def preprocess_data(self, df):
        # Use only core features
        available = [c for c in self.CORE_FEATURES if c in df.columns]
        self.feature_columns = available

        df_clean = df.copy()

        # Fill missing values with median per feature
        for col in available:
            if df_clean[col].isna().any():
                median = df_clean[col].median()
                df_clean[col] = df_clean[col].fillna(median)
                print(f"  Filled {df[col].isna().sum()} missing values in '{col}' with median {median:.3f}")

        X = df_clean[available].values
        y = df_clean[self.target_column].values

        # Store dataset statistics for API
        self.dataset_stats = {
            col: {
                'mean':    round(float(df_clean[col].mean()), 3),
                'std':     round(float(df_clean[col].std()),  3),
                'min':     round(float(df_clean[col].min()),  3),
                'max':     round(float(df_clean[col].max()),  3),
                'missing': int(df[col].isna().sum()),
            }
            for col in available
        }
        self.dataset_stats['Potability'] = {
            'potable':     int(y.sum()),
            'non_potable': int(len(y) - y.sum()),
            'rate':        round(float(y.mean()), 3),
        }

        X_scaled = self.scaler.fit_transform(X)
        return X_scaled, y, df_clean

    # ── Train quality predictor ───────────────────────────────────────────────
    def train_quality_predictor(self, X, y):
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

        self.quality_model = RandomForestRegressor(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1
        )
        self.quality_model.fit(X_train, y_train)

        y_pred_train = self.quality_model.predict(X_train)
        y_pred_test  = self.quality_model.predict(X_test)

        train_r2  = r2_score(y_train, y_pred_train)
        test_r2   = r2_score(y_test,  y_pred_test)
        test_mae  = mean_absolute_error(y_test, y_pred_test)
        test_rmse = np.sqrt(mean_squared_error(y_test, y_pred_test))

        print("\n=== Quality Prediction Model (Real Dataset) ===")
        print(f"  Training R²  : {train_r2:.4f}")
        print(f"  Testing  R²  : {test_r2:.4f}")
        print(f"  Testing  MAE : {test_mae:.4f}")
        print(f"  Testing  RMSE: {test_rmse:.4f}")

        importance = pd.DataFrame({
            'feature':    self.feature_columns,
            'importance': self.quality_model.feature_importances_
        }).sort_values('importance', ascending=False)

        print("\n  Top 5 Features:")
        for _, row in importance.head(5).iterrows():
            print(f"    {row['feature']:20s} {row['importance']:.4f}")

        return {
            'train_r2': train_r2, 'test_r2': test_r2,
            'mae': test_mae,      'rmse': test_rmse,
            'feature_importance': importance,
        }

    # ── Train anomaly detector ────────────────────────────────────────────────
    def train_anomaly_detector(self, X):
        self.anomaly_detector = IsolationForest(
            contamination=0.1, random_state=42, n_estimators=100
        )
        self.anomaly_detector.fit(X)

        labels = self.anomaly_detector.predict(X)
        anomaly_count = int(np.sum(labels == -1))
        print(f"\n=== Anomaly Detector ===")
        print(f"  Total samples   : {len(X)}")
        print(f"  Anomalies found : {anomaly_count} ({anomaly_count/len(X)*100:.1f}%)")
        return anomaly_count

    # ── Predict quality ───────────────────────────────────────────────────────
    def predict_quality(self, sensor_data: dict) -> dict:
        if self.quality_model is None:
            return {"error": "Model not trained"}

        df = pd.DataFrame([sensor_data])
        for col in self.feature_columns:
            if col not in df.columns:
                df[col] = float(self.dataset_stats.get(col, {}).get('mean', 0))
        df = df[self.feature_columns]

        X_scaled     = self.scaler.transform(df)
        quality_score = float(self.quality_model.predict(X_scaled)[0])
        quality_score = max(0.0, min(1.0, quality_score))

        quality_class = "Potable" if quality_score >= 0.5 else "Non-Potable"
        confidence    = abs(quality_score - 0.5) * 2

        return {
            "quality_score": round(quality_score, 4),
            "quality_class": quality_class,
            "confidence":    round(confidence, 4),
            "risk_level":    self._risk_level(quality_score),
        }

    # ── Detect anomaly ────────────────────────────────────────────────────────
    def detect_anomaly(self, sensor_data: dict) -> dict:
        if self.anomaly_detector is None:
            return {"error": "Anomaly detector not trained"}

        df = pd.DataFrame([sensor_data])
        for col in self.feature_columns:
            if col not in df.columns:
                df[col] = 0
        df = df[self.feature_columns]

        X_scaled     = self.scaler.transform(df)
        prediction   = int(self.anomaly_detector.predict(X_scaled)[0])
        anomaly_score = float(self.anomaly_detector.score_samples(X_scaled)[0])
        is_anomaly   = prediction == -1

        return {
            "is_anomaly":   is_anomaly,
            "anomaly_score": round(anomaly_score, 4),
            "severity":     self._anomaly_severity(anomaly_score),
            "status":       "ALERT" if is_anomaly else "NORMAL",
        }

    # ── Trend analysis ────────────────────────────────────────────────────────
    def analyze_trend(self, historical_data: list) -> dict:
        if len(historical_data) < 2:
            return {"error": "Need at least 2 readings"}

        scores = []
        for reading in historical_data:
            r = self.predict_quality(reading)
            if "quality_score" in r:
                scores.append(r["quality_score"])

        if len(scores) < 2:
            return {"error": "Could not generate predictions"}

        return {
            "current_score":   round(scores[-1], 4),
            "average_score":   round(float(np.mean(scores)), 4),
            "trend_direction": "improving" if scores[-1] > scores[0] else "declining",
            "volatility":      round(float(np.std(scores)), 4),
            "stability":       "stable" if np.std(scores) < 0.1 else "unstable",
            "data_points":     len(scores),
        }

    # ── Save / Load ───────────────────────────────────────────────────────────
    def save_models(self, prefix='models/water_treatment'):
        try:
            joblib.dump(self.quality_model,    f'{prefix}_quality_model.pkl')
            joblib.dump(self.anomaly_detector, f'{prefix}_anomaly_detector.pkl')
            joblib.dump(self.scaler,           f'{prefix}_scaler.pkl')
            joblib.dump(self.feature_columns,  f'{prefix}_features.pkl')
            joblib.dump(self.dataset_stats,    f'{prefix}_stats.pkl')
            print(f"\n✓ Models saved: {prefix}")
        except Exception as e:
            print(f"✗ Error saving: {e}")

    def load_models(self, prefix='models/water_treatment'):
        try:
            self.quality_model    = joblib.load(f'{prefix}_quality_model.pkl')
            self.anomaly_detector = joblib.load(f'{prefix}_anomaly_detector.pkl')
            self.scaler           = joblib.load(f'{prefix}_scaler.pkl')
            self.feature_columns  = joblib.load(f'{prefix}_features.pkl')
            try:
                self.dataset_stats = joblib.load(f'{prefix}_stats.pkl')
            except Exception:
                self.dataset_stats = {}
            print(f"✓ Models loaded: {prefix}")
            return True
        except Exception as e:
            print(f"✗ Error loading: {e}")
            return False

    # ── Helpers ───────────────────────────────────────────────────────────────
    def _risk_level(self, score: float) -> str:
        if score >= 0.75: return "LOW"
        if score >= 0.50: return "MEDIUM"
        return "HIGH"

    def _anomaly_severity(self, score: float) -> str:
        if score > -0.10: return "LOW"
        if score > -0.20: return "MEDIUM"
        return "HIGH"


# ── Training pipeline ─────────────────────────────────────────────────────────
def train_pipeline(data_path='data/Drinking_water.csv'):
    print("=" * 60)
    print("  NUTRILOOP — ML TRAINING (Real Dataset)")
    print("=" * 60)

    model = WaterQualityMLModel()

    df = model.load_data(data_path)
    if df is None:
        return None

    X, y, df_clean = model.preprocess_data(df)

    model.train_quality_predictor(X, y)
    model.train_anomaly_detector(X)
    model.save_models()

    print("\n" + "=" * 60)
    print("✓ TRAINING COMPLETE — Real dataset integrated!")
    print("=" * 60)
    return model


if __name__ == "__main__":
    train_pipeline()
