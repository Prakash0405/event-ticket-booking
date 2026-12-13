import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ChevronRight,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Ticket,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import DefaultImage from "./DefaultImage";
import { gsap, prefersReducedMotion } from "../../utils/gsap";

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const drawerPanelRef = useRef(null);
  const backdropRef = useRef(null);

  const isAdmin =
    isAuthenticated && (user?.is_staff || user?.is_superuser);

  // Admins should appear as guests on the public website.
  const showAsGuest = !isAuthenticated || isAdmin;

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate("/");
  };

  const closeDrawer = () => setDrawerOpen(false);

  const isNavActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  useEffect(() => {
    if (!drawerOpen || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.2, ease: "power2.out" }
        );
      }
      if (drawerPanelRef.current) {
        gsap.fromTo(
          drawerPanelRef.current,
          { x: 32, opacity: 0.9 },
          { x: 0, opacity: 1, duration: 0.25, ease: "power3.out" }
        );
      }
    });

    return () => ctx.revert();
  }, [drawerOpen]);

  return (
    <>
      <nav className="glass-surface border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link
              to="/"
              className="flex items-center gap-2.5 group focus-visible:outline-none"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 group-hover:bg-indigo-700 transition-colors">
                <Ticket className="h-5 w-5" strokeWidth={2} />
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Eventify
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isNavActive("/")
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                Home
              </Link>

              <Link
                to="/events"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isNavActive("/events")
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                Events
              </Link>

              <div className="h-5 w-px bg-slate-200 mx-2" />

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full border border-slate-200/90 bg-white/90 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-2xs"
              >
                <DefaultImage
                  src={showAsGuest ? null : user?.profile_image}
                  type="avatar"
                  alt="Profile"
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
                />
                <span className="text-sm font-medium text-slate-700">
                  {showAsGuest ? "Guest" : user?.username}
                </span>
                <Menu className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </nav>

      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            ref={backdropRef}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={closeDrawer}
          />

          <div
            ref={drawerPanelRef}
            className="absolute right-0 top-0 h-full w-80 max-w-[85%] bg-white border-l border-slate-200 shadow-2xl flex flex-col"
          >
            <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Ticket className="h-4 w-4" />
                </span>
                <h2 className="text-base font-semibold text-slate-900">Menu</h2>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 mb-6">
                <DefaultImage
                  src={showAsGuest ? null : user?.profile_image}
                  type="avatar"
                  alt="Profile"
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-xs"
                />

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {showAsGuest ? "Guest" : user?.username}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {showAsGuest ? "Welcome to Eventify" : user?.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Link
                  to="/"
                  onClick={closeDrawer}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isNavActive("/")
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Home className="h-4 w-4" />
                  <span>Home</span>
                  <ChevronRight className="h-4 w-4 ml-auto opacity-40" />
                </Link>

                <Link
                  to="/events"
                  onClick={closeDrawer}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isNavActive("/events")
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <CalendarDays className="h-4 w-4" />
                  <span>Events</span>
                  <ChevronRight className="h-4 w-4 ml-auto opacity-40" />
                </Link>

                {!showAsGuest ? (
                  <>
                    <div className="my-2 border-t border-slate-100" />
                    <Link
                      to="/profile"
                      onClick={closeDrawer}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isNavActive("/profile")
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <User className="h-4 w-4" />
                      <span>My Profile</span>
                      <ChevronRight className="h-4 w-4 ml-auto opacity-40" />
                    </Link>

                    <Link
                      to="/my-bookings"
                      onClick={closeDrawer}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isNavActive("/my-bookings")
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Ticket className="h-4 w-4" />
                      <span>My Bookings</span>
                      <ChevronRight className="h-4 w-4 ml-auto opacity-40" />
                    </Link>

                    <div className="my-2 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                    <Link
                      to={isAdmin ? "/admin" : "/login"}
                      onClick={closeDrawer}
                      className="flex items-center justify-center gap-2 w-full bg-indigo-600 text-white py-2.5 px-4 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
                    >
                      {isAdmin ? (
                        <>
                          <LayoutDashboard className="h-4 w-4" />
                          <span>Back to Admin Dashboard</span>
                        </>
                      ) : (
                        <>
                          <LogIn className="h-4 w-4" />
                          <span>Login</span>
                        </>
                      )}
                    </Link>

                    {!isAdmin && (
                      <Link
                        to="/register"
                        onClick={closeDrawer}
                        className="flex items-center justify-center gap-2 w-full border border-slate-200 bg-white text-slate-700 py-2.5 px-4 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>Register</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
