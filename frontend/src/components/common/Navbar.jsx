import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DefaultImage from "./DefaultImage";

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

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

  return (
    <>
      <nav className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              Eventify
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-gray-700 hover:text-blue-600">
                Home
              </Link>

              <Link
                to="/events"
                className="text-gray-700 hover:text-blue-600"
              >
                Events
              </Link>

              <button
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2"
              >
                <DefaultImage
                  src={showAsGuest ? null : user?.profile_image}
                  alt="Profile"
                  className="w-9 h-9 rounded-full object-cover"
                />
                <span className="text-gray-700">
                  {showAsGuest ? "Guest" : user?.username}
                </span>
              </button>
            </div>

            <button
              onClick={() => setDrawerOpen(true)}
              className="md:hidden text-gray-700 text-2xl"
              aria-label="Open menu"
            >
              ☰
            </button>
          </div>
        </div>
      </nav>

      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeDrawer}
          />

          <div className="absolute right-0 top-0 h-full w-80 max-w-[85%] bg-white shadow-xl p-6">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold">Menu</h2>

              <button
                onClick={closeDrawer}
                className="text-2xl text-gray-500"
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <div className="flex items-center gap-3 mb-8">
              <DefaultImage
                src={showAsGuest ? null : user?.profile_image}
                alt="Profile"
                className="w-12 h-12 rounded-full object-cover"
              />

              <div>
                <p className="font-semibold text-gray-800">
                  {showAsGuest ? "Guest" : user?.username}
                </p>

                <p className="text-sm text-gray-500">
                  {showAsGuest ? "Welcome to Eventify" : user?.email}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <Link
                to="/"
                onClick={closeDrawer}
                className="text-gray-700 hover:text-blue-600"
              >
                Home
              </Link>

              <Link
                to="/events"
                onClick={closeDrawer}
                className="text-gray-700 hover:text-blue-600"
              >
                Events
              </Link>

              {!showAsGuest ? (
                <>
                  <Link
                    to="/profile"
                    onClick={closeDrawer}
                    className="text-gray-700 hover:text-blue-600"
                  >
                    My Profile
                  </Link>

                  <Link
                    to="/my-bookings"
                    onClick={closeDrawer}
                    className="text-gray-700 hover:text-blue-600"
                  >
                    My Bookings
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-left text-red-600 hover:text-red-700"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to={isAdmin ? "/admin" : "/login"}
                    onClick={closeDrawer}
                    className="block text-center bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
                  >
                    {isAdmin ? "Back to Admin Dashboard" : "Login"}
                  </Link>

                  {!isAdmin && (
                    <Link
                      to="/register"
                      onClick={closeDrawer}
                      className="block text-center border border-blue-600 text-blue-600 py-3 rounded-lg hover:bg-blue-50"
                    >
                      Register
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
