import {
  LayoutDashboard,
  Files,
  Star,
  Plus,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { Brand } from "./Navbar";

export default function DashboardSidebar({
  user,
  activeTab,
  setActiveTab,
  onCreate,
  onLogout,
}) {
  const initials = (user?.name || "User")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  const navigation = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "documents",
      label: "All documents",
      icon: Files,
    },
    {
      id: "favorites",
      label: "Favorites",
      icon: Star,
    },
  ];

  return (
    <aside className="sd-sidebar">
      <div className="sd-sidebar-top">
        <Brand />

        <div className="sd-workspace">
          <div className="sd-avatar">
            {initials}
          </div>

          <div className="sd-workspace-text">
            <strong>My workspace</strong>
            <small>Personal workspace</small>
          </div>

          <ChevronDown size={16} />
        </div>

        <div className="sd-nav-label">
          WORKSPACE
        </div>

        <nav className="sd-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  activeTab === item.id
                    ? "sd-nav-item active"
                    : "sd-nav-item"
                }
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sd-nav-label">
          QUICK ACTIONS
        </div>

        <button
          className="sd-nav-item"
          onClick={onCreate}
        >
          <Plus size={20} />
          New document
        </button>
      </div>

      <div className="sd-profile">
        <div className="sd-avatar">
          {initials}
        </div>

        <div className="sd-profile-text">
          <strong>{user?.name || "User"}</strong>
          <small>Personal account</small>
        </div>

        <button
          className="sd-icon-button"
          title="Log out"
          aria-label="Log out"
          onClick={onLogout}
        >
          <LogOut size={20} />
        </button>
      </div>
    </aside>
  );
}