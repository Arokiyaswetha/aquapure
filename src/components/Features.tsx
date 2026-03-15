import { 
  Zap, 
  LineChart, 
  ShieldCheck, 
  Gauge, 
  BrainCircuit,
  Droplets
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI-Powered Analytics",
    description: "Machine learning models that predict equipment failures, optimize purification processes, and reduce operational costs."
  },
  {
    icon: Gauge,
    title: "Real-Time Monitoring",
    description: "Live sensor data visualization with customizable alerts and thresholds for critical water quality parameters."
  },
  {
    icon: LineChart,
    title: "Predictive Insights",
    description: "Forecast water quality levels and system performance before issues arise."
  },
  {
    icon: ShieldCheck,
    title: "Blockchain Traceability",
    description: "Immutable audit trail for regulatory compliance and water quality certification."
  },
  {
    icon: Droplets,
    title: "Water Quality Assurance",
    description: "Transform groundwater into safe drinking water, meeting all regulatory standards."
  },
  {
    icon: Zap,
    title: "Digital Twin Simulation",
    description: "Test scenarios and optimizations in a virtual environment before deployment."
  }
];

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            Features
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Intelligent <span className="gradient-text">Capabilities</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comprehensive tools designed to maximize water purification efficiency 
            and ensure safe drinking water operations.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            
            return (
              <div
                key={feature.title}
                className="group p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-500 hover:-translate-y-1 shadow-card"
              >
                {/* Icon Container */}
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300 glow-primary">
                    <IconComponent className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-16 h-16 rounded-2xl bg-primary/20 blur-xl group-hover:bg-primary/30 transition-colors" />
                </div>

                {/* Content */}
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;