
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-gray-100">

      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">

        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-blue-400">
            Eventify Admin
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            Welcome, {user?.username}
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link
            to="/admin"
            className="block px-4 py-3 rounded-lg hover:bg-gray-700"
          >
            Dashboard
          </Link>

          <Link
            to="/admin/events"
            className="block px-4 py-3 rounded-lg hover:bg-gray-700"
          >
            Manage Events
          </Link>

          <Link
            to="/admin/events/create"
            className="block px-4 py-3 rounded-lg hover:bg-gray-700"
          >
            Create Event
          </Link>

           
         <Link
            to="/admin/bookings"
            className="block px-4 py-3 rounded-lg hover:bg-gray-700"
          >
            Manage Bookings
          </Link>

          <Link
            to="/"
            className="block px-4 py-3 rounded-lg hover:bg-gray-700"
          >
            View Website
          </Link>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg transition"
          >
            Logout
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-x-auto">
        {children}
      </main>

    </div>
  );
}

export default AdminLayout;
