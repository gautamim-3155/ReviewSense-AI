
import {
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Brain,
  GitCompareArrows,
  FileBarChart,
  Settings
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Reviews", icon: MessageSquare },
  { name: "Add Review", icon: PlusCircle },
  { name: "Analyze Reviews", icon: Brain },
  { name: "Bulk Analysis", icon: FileBarChart },
  { name: "Compare", icon: GitCompareArrows },
  { name: "Reports", icon: FileBarChart },
  { name: "Settings", icon: Settings }
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <h1 className="brand">
        Review<span>Sense</span>
      </h1>

      <p className="nav-label">MAIN MENU</p>

      <nav className="nav-links">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              type="button"
              className={`nav-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => onNavigate(item.name)}
              style={{
                width: "100%",
                border: "none",
                background:
                  activePage === item.name
                    ? "var(--primary)"
                    : "transparent",
                textAlign: "left"
              }}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        ReviewSense AI · Version 1.0
      </div>
    </aside>
  );
}

export default Sidebar;
