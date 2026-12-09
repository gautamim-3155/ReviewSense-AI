import Reports from "./pages/Reports";
import Comparison from "./pages/Comparison";
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Reviews from "./pages/Reviews";
import ReviewSubmission from "./pages/ReviewSubmission";
import AspectAnalysis from "./pages/AspectAnalysis";
import BulkAnalysis from "./pages/BulkAnalysis";

function App() {
  const [theme, setTheme] = useState("dark");
  const [activePage, setActivePage] = useState("Dashboard");

  const toggleTheme = () => {
    setTheme((current) =>
      current === "dark" ? "light" : "dark"
    );
  };

  const pageTitles = {
    Dashboard: "Dashboard Overview",
    Reviews: "Customer Reviews",
    "Add Review": "Add New Review",
    "Analyze Reviews": "Aspect Analysis",
    "Bulk Analysis": "Bulk Review Analysis",
    Compare: "Compare Products",
    Reports: "Reports",
    Settings: "Settings",
  };

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;
      case "Reviews":
        return <Reviews />;
      case "Add Review":
        return <ReviewSubmission />;
      case "Analyze Reviews":
        return <AspectAnalysis />;
      case "Bulk Analysis":
        return <BulkAnalysis />;
        case "Compare":
         return <Comparison />;
         case "Reports":
         return <Reports />;
      default:
        return (
          <div className="panel">
            <h2 className="panel-title">{activePage}</h2>
            <p className="stat-note">This section is coming soon!</p>
          </div>
        );
    }
  };

  return (
    <div data-theme={theme} className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          title={pageTitles[activePage]}
        />

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
