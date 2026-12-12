
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AccountSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { label: "Profile", path: "/profile", icon: "👤" },
    { label: "My Bookings", path: "/my-bookings", icon: "▤" },
  ];

  return (
    <aside className="bg-white border border-gray-200 rounded-xl p-5 h-fit">
      <h2 className="text-2xl font-bold text-gray-800 mb-8">
        My Account
      </h2>

      <div className="text-sm text-gray-500 mb-5">
        Hello, <span className="font-semibold text-gray-800">
          {user?.username || "User"}
        </span>
      </div>

      <nav className="space-y-3">
        {menuItems.map((item) => {
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 px-5 py-5 rounded-xl transition ${
                active
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
              {active && <span className="ml-auto">›</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t mt-8 pt-5">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-5 py-4 rounded-xl text-red-600 hover:bg-red-50"
        >
          <span className="text-xl">↪</span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export default AccountSidebar;
