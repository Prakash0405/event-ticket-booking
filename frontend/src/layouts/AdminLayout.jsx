
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navItems = [
    { label: "Dashboard", path: "/admin", exact: true },
    { label: "Manage Events", path: "/admin/events" },
    { label: "Create Event", path: "/admin/events/create", exact: true },
    { label: "Manage Bookings", path: "/admin/bookings" },
    { label: "View Website", path: "/", exact: true },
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

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Sidebar */}
      <aside className="
        w-full bg-white border-b border-gray-200
        flex flex-col
        md:fixed md:inset-y-0 md:left-0
        md:w-[260px] md:border-b-0 md:border-r
        md:h-screen md:overflow-y-auto
        md:z-40
      ">

        {/* Logo and User */}
        <div className="p-5 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-blue-600">
            Eventify
          </h1>

          <p className="text-xs text-gray-500 mt-1">
            Administration Panel
          </p>

          <div className="mt-5 bg-slate-50 rounded-lg p-3">
            <p className="text-xs text-gray-500">
              Welcome back,
            </p>

            <p className="text-sm font-semibold text-gray-800 mt-1">
              {user?.username || "Admin"}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-3">
            Menu
          </p>

          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`block px-4 py-3 rounded-lg text-sm font-medium transition ${
                isActive(item)
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-200">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full bg-red-50 text-red-600 hover:bg-red-100 px-4 py-3 rounded-lg text-sm font-semibold transition"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="
        min-w-0
        md:ml-[260px]
        overflow-x-auto
      ">
        {children}
      </main>

    </div>
  );
}

export default AdminLayout;
