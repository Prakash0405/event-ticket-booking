import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, LogOut, Ticket, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import DefaultImage from "../common/DefaultImage";

function AccountSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { label: "Profile", path: "/profile", icon: User },
    { label: "My Bookings", path: "/my-bookings", icon: Ticket },
  ];

  return (
    <aside className="bg-white border border-slate-200/90 rounded-2xl p-5 h-fit shadow-xs">
      <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100">
        <DefaultImage
          src={user?.profile_image}
          type="avatar"
          alt={user?.username || "User"}
          className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-100"
        />
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">My Account</p>
          <h2 className="text-base font-bold text-slate-900 truncate">
            {user?.username || "User"}
          </h2>
        </div>
      </div>

      <nav className="space-y-1.5 mt-4">
        {menuItems.map((item) => {
          const active = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  active ? "text-indigo-600" : "text-slate-400"
                }`}
              />
              <span>{item.label}</span>
              {active && <ChevronRight className="h-4 w-4 ml-auto text-indigo-500" />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 mt-5 pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

export default AccountSidebar;
