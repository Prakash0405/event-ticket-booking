import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Ticket,
  TicketCheck,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navItems = [
    { label: "Dashboard", path: "/admin", exact: true, icon: LayoutDashboard },
    { label: "Manage Events", path: "/admin/events", icon: CalendarDays },
    {
      label: "Create Event",
      path: "/admin/events/create",
      exact: true,
      icon: PlusCircle,
    },
    { label: "Manage Bookings", path: "/admin/bookings", icon: TicketCheck },
    { label: "View Website", path: "/", exact: true, icon: ExternalLink },
  ];

  const isActive = (item) => {
    const pathname = location.pathname.replace(/\/+$/, "") || "/";

    if (item.path === "/admin/events/create") {
      return pathname === "/admin/events/create";
    }

    if (item.path === "/admin/events") {
      return (
        pathname === "/admin/events" ||
        (pathname.startsWith("/admin/events/") &&
          pathname !== "/admin/events/create")
      );
    }

    if (item.exact) {
      return pathname === item.path;
    }

    return pathname.startsWith(item.path);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo & Admin Profile */}
      <div className="p-5 border-b border-slate-200/80">
        <div className="flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <Ticket className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-none">
                Eventify
              </h1>
              <p className="text-[11px] font-medium text-slate-500 mt-1">
                Admin Console
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 font-semibold text-sm">
            {(user?.username || "A").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500">
              Signed in as
            </p>
            <p className="text-sm font-semibold text-slate-900 truncate">
              {user?.username || "Admin"}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2.5">
          Menu
        </p>

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? "bg-indigo-50 text-indigo-700 shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? "text-indigo-600" : "text-slate-400"
                }`}
              />
              <span>{item.label}</span>
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-200/80">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200/60 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Header */}
      <header className="md:hidden glass-surface border-b border-slate-200/80 sticky top-0 z-30 px-4 h-14 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Ticket className="h-4 w-4" />
          </span>
          <span className="font-bold text-slate-900 tracking-tight">
            Eventify Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[270px] max-w-[85%] h-full bg-white border-r border-slate-200 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:w-[260px] bg-white border-r border-slate-200/90 md:h-screen md:z-40">
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <main className="min-w-0 md:ml-[260px] overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;
