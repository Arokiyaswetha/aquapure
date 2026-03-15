import numpy as np
from datetime import datetime
import json
from typing import Dict, List, Any
from ml_model import WaterQualityMLModel

class WaterTreatmentAgent:
    """
    Agentic AI Engine for intelligent water treatment optimization
    Acts as a virtual plant operator with context awareness and adaptive behavior
    """
    
    def __init__(self, ml_model: WaterQualityMLModel):
        self.ml_model = ml_model
        self.context_memory = []  # Stores recent operational context
        self.alert_history = []   # Tracks all alerts
        self.optimization_history = []  # Tracks optimization recommendations
        self.system_state = "INITIALIZING"
        self.learning_rate = 0.1
        
        # Operational thresholds
        self.thresholds = {
            'ph': {'min': 6.5, 'max': 8.5, 'optimal': (7.0, 7.5)},
            'Hardness': {'min': 50, 'max': 300, 'optimal': (80, 150)},
            'Solids': {'min': 0, 'max': 1000, 'optimal': (100, 500)},
            'Chloramines': {'min': 0, 'max': 4, 'optimal': (0.5, 2.0)},
            'Sulfate': {'min': 0, 'max': 400, 'optimal': (50, 200)},
            'Conductivity': {'min': 0, 'max': 800, 'optimal': (200, 600)},
            'Organic_carbon': {'min': 0, 'max': 20, 'optimal': (1, 5)},
            'Trihalomethanes': {'min': 0, 'max': 80, 'optimal': (0, 40)},
            'Turbidity': {'min': 0, 'max': 5, 'optimal': (0, 1)}
        }
        
        print("🤖 Agentic AI Engine Initialized")
    
    def analyze_real_time(self, sensor_data: Dict[str, float]) -> Dict[str, Any]:
        """
        Real-time analysis of incoming sensor data
        Core function that coordinates all AI capabilities
        """
        timestamp = datetime.now().isoformat()
        
        # Step 1: Predict water quality
        quality_result = self.ml_model.predict_quality(sensor_data)
        
        # Step 2: Detect anomalies
        anomaly_result = self.ml_model.detect_anomaly(sensor_data)
        
        # Step 3: Evaluate against thresholds
        threshold_analysis = self._evaluate_thresholds(sensor_data)
        
        # Step 4: Understand operational context
        context = self._build_context(sensor_data, quality_result, anomaly_result)
        
        # Step 5: Generate intelligent recommendations
        recommendations = self._generate_recommendations(
            sensor_data, quality_result, anomaly_result, threshold_analysis
        )
        
        # Step 6: Assess system health
        system_health = self._assess_system_health(
            quality_result, anomaly_result, threshold_analysis
        )
        
        # Step 7: Update agent state
        self._update_state(context, recommendations)
        
        # Compile comprehensive analysis
        analysis = {
            "timestamp": timestamp,
            "system_state": self.system_state,
            "sensor_readings": sensor_data,
            "quality_assessment": quality_result,
            "anomaly_detection": anomaly_result,
            "threshold_analysis": threshold_analysis,
            "system_health": system_health,
            "recommendations": recommendations,
            "context": context,
            "agent_confidence": self._calculate_confidence(quality_result, anomaly_result)
        }
        
        return analysis
    
    def _evaluate_thresholds(self, sensor_data: Dict[str, float]) -> Dict[str, Any]:
        """Evaluate sensor readings against operational thresholds"""
        violations = []
        warnings = []
        status = {}
        
        for param, value in sensor_data.items():
            if param not in self.thresholds:
                continue
            
            thresh = self.thresholds[param]
            param_status = "NORMAL"
            
            # Check critical violations
            if value < thresh['min'] or value > thresh['max']:
                violations.append({
                    "parameter": param,
                    "value": value,
                    "min_threshold": thresh['min'],
                    "max_threshold": thresh['max'],
                    "severity": "CRITICAL"
                })
                param_status = "CRITICAL"
            
            # Check optimal range warnings
            elif value < thresh['optimal'][0] or value > thresh['optimal'][1]:
                warnings.append({
                    "parameter": param,
                    "value": value,
                    "optimal_range": thresh['optimal'],
                    "severity": "WARNING"
                })
                param_status = "WARNING"
            
            status[param] = param_status
        
        return {
            "violations": violations,
            "warnings": warnings,
            "parameter_status": status,
            "overall_status": "CRITICAL" if violations else ("WARNING" if warnings else "NORMAL")
        }
    
    def _build_context(self, sensor_data, quality_result, anomaly_result) -> Dict[str, Any]:
        """Build operational context understanding"""
        context = {
            "operational_mode": self._determine_operational_mode(sensor_data),
            "quality_trend": quality_result.get("quality_class", "Unknown"),
            "risk_level": quality_result.get("risk_level", "Unknown"),
            "anomaly_detected": anomaly_result.get("is_anomaly", False),
            "timestamp": datetime.now().isoformat()
        }
        
        # Add to memory (keep last 100 contexts)
        self.context_memory.append(context)
        if len(self.context_memory) > 100:
            self.context_memory.pop(0)
        
        return context
    
    def _determine_operational_mode(self, sensor_data: Dict[str, float]) -> str:
        """Determine current operational mode based on sensor patterns"""
        # Simple heuristic based on key parameters
        ph = sensor_data.get('ph', 7.0)
        turbidity = sensor_data.get('Turbidity', 0)
        solids = sensor_data.get('Solids', 0)
        
        if turbidity > 3 or solids > 800:
            return "HIGH_LOAD"
        elif ph < 6.5 or ph > 8.5:
            return "PH_CORRECTION"
        elif turbidity < 1 and 6.5 <= ph <= 8.5:
            return "OPTIMAL"
        else:
            return "NORMAL"
    
    def _generate_recommendations(self, sensor_data, quality_result, 
                                  anomaly_result, threshold_analysis) -> List[Dict[str, Any]]:
        """
        Generate intelligent, context-aware optimization recommendations
        This is where the agent's intelligence shines
        """
        recommendations = []
        priority = 1
        
        # Critical: Handle quality issues
        if quality_result.get("quality_class") == "Non-Potable":
            recommendations.append({
                "priority": priority,
                "type": "QUALITY_ALERT",
                "action": "INCREASE_TREATMENT_INTENSITY",
                "description": "Water quality below potable standards",
                "details": f"Quality score: {quality_result.get('quality_score', 0):.3f}",
                "recommended_actions": [
                    "Increase chloramine dosing",
                    "Check filtration membrane integrity",
                    "Verify UV lamp functionality"
                ],
                "urgency": "IMMEDIATE"
            })
            priority += 1
        
        # Critical: Handle anomalies
        if anomaly_result.get("is_anomaly"):
            recommendations.append({
                "priority": priority,
                "type": "ANOMALY_ALERT",
                "action": "INVESTIGATE_ANOMALY",
                "description": "Abnormal sensor pattern detected",
                "details": f"Severity: {anomaly_result.get('severity', 'Unknown')}",
                "recommended_actions": [
                    "Verify sensor calibration",
                    "Check for contamination spike",
                    "Review source water quality"
                ],
                "urgency": "HIGH"
            })
            priority += 1
        
        # Critical: Handle threshold violations
        for violation in threshold_analysis.get("violations", []):
            param = violation["parameter"]
            value = violation["value"]
            
            recommendations.append({
                "priority": priority,
                "type": "THRESHOLD_VIOLATION",
                "action": f"CORRECT_{param.upper()}",
                "description": f"{param} outside safe limits",
                "details": f"Current: {value:.2f}, Range: {violation['min_threshold']}-{violation['max_threshold']}",
                "recommended_actions": self._get_parameter_corrections(param, value),
                "urgency": "IMMEDIATE"
            })
            priority += 1
        
        # Optimization: Handle warnings
        for warning in threshold_analysis.get("warnings", []):
            param = warning["parameter"]
            recommendations.append({
                "priority": priority,
                "type": "OPTIMIZATION",
                "action": f"OPTIMIZE_{param.upper()}",
                "description": f"{param} outside optimal range",
                "details": f"Optimal range: {warning['optimal_range']}",
                "recommended_actions": self._get_optimization_suggestions(param),
                "urgency": "MEDIUM"
            })
            priority += 1
        
        # Predictive maintenance
        maintenance_rec = self._predict_maintenance_needs(sensor_data)
        if maintenance_rec:
            recommendations.append(maintenance_rec)
        
        # Store in history
        self.optimization_history.extend(recommendations)
        
        return recommendations
    
    def _get_parameter_corrections(self, param: str, value: float) -> List[str]:
        """Get specific correction actions for parameter violations"""
        corrections = {
            'ph': [
                "Adjust acid/base dosing system",
                "Check chemical feeders",
                "Verify pH probe calibration"
            ] if value < 6.5 else [
                "Reduce base addition",
                "Increase acid dosing",
                "Check for alkaline contamination"
            ],
            'Turbidity': [
                "Backwash filters immediately",
                "Check coagulation process",
                "Verify filter media condition"
            ],
            'Chloramines': [
                "Reduce chlorine dosing",
                "Check ammonia levels",
                "Verify disinfection contact time"
            ] if value > 4 else [
                "Increase chlorine feed",
                "Check disinfection system"
            ]
        }
        return corrections.get(param, ["Review parameter and adjust treatment accordingly"])
    
    def _get_optimization_suggestions(self, param: str) -> List[str]:
        """Get optimization suggestions for parameters outside optimal range"""
        suggestions = {
            'Hardness': [
                "Consider softening process adjustment",
                "Monitor calcium/magnesium levels",
                "Evaluate ion exchange resin performance"
            ],
            'Conductivity': [
                "Check TDS removal efficiency",
                "Verify RO membrane performance",
                "Consider deionization optimization"
            ],
            'Organic_carbon': [
                "Enhance activated carbon filtration",
                "Check carbon bed saturation",
                "Consider advanced oxidation"
            ]
        }
        return suggestions.get(param, ["Monitor parameter and optimize as needed"])
    
    def _predict_maintenance_needs(self, sensor_data: Dict[str, float]) -> Dict[str, Any]:
        """Predict maintenance requirements based on sensor trends"""
        # Simple predictive logic
        turbidity = sensor_data.get('Turbidity', 0)
        conductivity = sensor_data.get('Conductivity', 0)
        
        if turbidity > 2 or conductivity > 700:
            return {
                "priority": 99,
                "type": "PREDICTIVE_MAINTENANCE",
                "action": "SCHEDULE_MAINTENANCE",
                "description": "Equipment showing signs of degradation",
                "recommended_actions": [
                    "Schedule filter backwash",
                    "Inspect membrane fouling",
                    "Check pump performance"
                ],
                "urgency": "LOW",
                "estimated_time": "Within 48 hours"
            }
        return None
    
    def _assess_system_health(self, quality_result, anomaly_result, threshold_analysis) -> Dict[str, Any]:
        """Comprehensive system health assessment"""
        health_score = 100.0
        
        # Deduct for quality issues
        if quality_result.get("quality_class") == "Non-Potable":
            health_score -= 30
        
        # Deduct for anomalies
        if anomaly_result.get("is_anomaly"):
            severity = anomaly_result.get("severity", "LOW")
            health_score -= 20 if severity == "HIGH" else 10
        
        # Deduct for violations
        violations = len(threshold_analysis.get("violations", []))
        health_score -= violations * 15
        
        # Deduct for warnings
        warnings = len(threshold_analysis.get("warnings", []))
        health_score -= warnings * 5
        
        health_score = max(0, health_score)
        
        # Determine status
        if health_score >= 90:
            status = "EXCELLENT"
        elif health_score >= 75:
            status = "GOOD"
        elif health_score >= 60:
            status = "FAIR"
        elif health_score >= 40:
            status = "POOR"
        else:
            status = "CRITICAL"
        
        return {
            "health_score": health_score,
            "status": status,
            "operational_efficiency": f"{health_score:.1f}%",
            "requires_intervention": health_score < 75
        }
    
    def _calculate_confidence(self, quality_result, anomaly_result) -> float:
        """Calculate agent's confidence in its analysis"""
        confidence = 1.0
        
        # Reduce confidence for edge cases
        quality_score = quality_result.get("quality_score", 0.5)
        if 0.4 < quality_score < 0.6:  # Near decision boundary
            confidence -= 0.2
        
        # Reduce confidence for anomalies
        if anomaly_result.get("is_anomaly"):
            confidence -= 0.15
        
        return max(0.0, min(1.0, confidence))
    
    def _update_state(self, context, recommendations):
        """Update agent's internal state based on analysis"""
        # Determine new state
        if any(r.get("urgency") == "IMMEDIATE" for r in recommendations):
            self.system_state = "ALERT"
        elif any(r.get("urgency") == "HIGH" for r in recommendations):
            self.system_state = "WARNING"
        elif len(recommendations) > 0:
            self.system_state = "MONITORING"
        else:
            self.system_state = "OPTIMAL"
    
    def simulate_optimization(self, sensor_data: Dict[str, float], 
                            optimization_strategy: Dict[str, Any]) -> Dict[str, Any]:
        """
        Digital Twin Simulation: Test optimization strategy before real implementation
        """
        print("\n🔬 Digital Twin Simulation Started...")
        
        # Create simulated environment
        simulated_data = sensor_data.copy()
        
        # Apply optimization strategy
        strategy_type = optimization_strategy.get("type", "")
        
        if strategy_type == "PH_ADJUSTMENT":
            adjustment = optimization_strategy.get("adjustment", 0)
            simulated_data['ph'] = sensor_data.get('ph', 7.0) + adjustment
        
        elif strategy_type == "CHLORAMINE_BOOST":
            boost = optimization_strategy.get("boost", 0)
            simulated_data['Chloramines'] = sensor_data.get('Chloramines', 1.0) + boost
        
        elif strategy_type == "FILTRATION_ENHANCE":
            # Simulate improved filtration
            simulated_data['Turbidity'] = sensor_data.get('Turbidity', 1.0) * 0.7
            simulated_data['Solids'] = sensor_data.get('Solids', 500) * 0.8
        
        # Predict outcome
        predicted_quality = self.ml_model.predict_quality(simulated_data)
        
        # Compare with current
        current_quality = self.ml_model.predict_quality(sensor_data)
        
        improvement = predicted_quality.get("quality_score", 0) - current_quality.get("quality_score", 0)
        
        simulation_result = {
            "status": "SUCCESS",
            "strategy_applied": optimization_strategy,
            "current_quality": current_quality.get("quality_score"),
            "predicted_quality": predicted_quality.get("quality_score"),
            "improvement": improvement,
            "recommendation": "IMPLEMENT" if improvement > 0.05 else "REJECT",
            "risk_assessment": "LOW" if improvement > 0 else "MEDIUM",
            "simulated_readings": simulated_data
        }
        
        print(f"✓ Simulation Complete: {simulation_result['recommendation']}")
        
        return simulation_result
    
    def get_agent_status(self) -> Dict[str, Any]:
        """Get current agent operational status"""
        return {
            "agent_state": self.system_state,
            "context_memory_size": len(self.context_memory),
            "total_alerts": len(self.alert_history),
            "total_optimizations": len(self.optimization_history),
            "learning_enabled": True,
            "capabilities": [
                "Real-time monitoring",
                "Quality prediction",
                "Anomaly detection",
                "Optimization recommendations",
                "Digital twin simulation",
                "Predictive maintenance"
            ]
        }


if __name__ == "__main__":
    # Example usage
    print("🤖 Initializing Water Treatment Agent...")
    
    # Initialize ML model
    ml_model = WaterQualityMLModel()
    ml_model.load_models()
    
    # Create agent
    agent = WaterTreatmentAgent(ml_model)
    
    # Test with sample sensor data
    sample_data = {
        'ph': 7.2,
        'Hardness': 180,
        'Solids': 450,
        'Chloramines': 1.8,
        'Sulfate': 120,
        'Conductivity': 380,
        'Organic_carbon': 3.5,
        'Trihalomethanes': 35,
        'Turbidity': 0.8
    }
    
    print("\n📊 Analyzing water sample...")
    analysis = agent.analyze_real_time(sample_data)
    
    print(f"\nSystem State: {analysis['system_state']}")
    print(f"Quality: {analysis['quality_assessment']['quality_class']}")
    print(f"Health Score: {analysis['system_health']['health_score']}")
    print(f"Recommendations: {len(analysis['recommendations'])}")
