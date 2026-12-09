
import { Bell } from "lucide-react";

function Header({ theme, toggleTheme, title }) {
  return (
    <header className="topbar">
      <div>
        <h1 className="page-heading">{title}</h1>

        <p className="page-subtitle">
          Your customer review intelligence workspace.
        </p>
      </div>

      <div className="header-actions">
        <button
          className="icon-button"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>

        <button
          className="theme-button"
          onClick={toggleTheme}
        >
          {theme === "dark" ? "☀ Light Mode" : "☾ Dark Mode"}
        </button>
      </div>
    </header>
  );
}

export default Header;
