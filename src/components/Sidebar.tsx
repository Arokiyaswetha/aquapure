import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Droplets, 
  Activity, 
  Zap,
  TrendingUp,
  Bell,
  Settings,
  LogOut,
  Map,
  Layers,
  ClipboardCheck,
  FileText
} from "lucide-react";

const navItems = [
  { name: "Dashboard", icon: Activity, path: "/dashboard" },
  { name: "Digital Twin", icon: Zap, path: "/digital-twin" },
  { name: "Distribution", icon: Map, path: "/distribution" },
  { name: "Groundwater", icon: Layers, path: "/groundwater" },
  { name: "Compliance", icon: ClipboardCheck, path: "/compliance" },
  { name: "Analytics", icon: TrendingUp, path: "/analytics" },
  { name: "Reports", icon: FileText, path: "/reports" },
  { name: "Alerts", icon: Bell, path: "/alerts" },
  { name: "Settings", icon: Settings, path: "/settings" },
];

interface SidebarProps {
  alertCount?: number;
}

const Sidebar = ({ alertCount = 3 }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border p-6 hidden lg:flex flex-col z-50">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center glow-primary">
          <Droplets className="w-5 h-5 text-primary-foreground" />
        </div>
        <span className="font-display text-xl font-bold text-foreground">
          Aqua<span className="text-primary">Pure</span>
        </span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const showBadge = item.name === "Alerts" && alertCount > 0;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? "bg-primary/10 text-primary border border-primary/20" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
              {showBadge && (
                <span className="ml-auto w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  {alertCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="border-t border-border pt-4 mt-4">
        <button 
          onClick={() => navigate("/")}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
