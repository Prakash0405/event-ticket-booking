
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DefaultImage from "./DefaultImage";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/events?search=${encodeURIComponent(search)}`);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="text-2xl font-extrabold text-blue-700">
              Eventify
            </Link>

            <form
              onSubmit={handleSearch}
              className="hidden md:flex flex-1 max-w-2xl items-center border border-gray-200 rounded-md px-4 py-2"
            >
              <span className="text-xl text-gray-500 mr-3">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for events, music, sports and activities"
                className="w-full outline-none text-sm"
              />
            </form>

            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-sm text-gray-700">
                Ahmedabad
              </span>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2 border border-gray-200 rounded-full pl-2 pr-3 py-1.5 hover:bg-gray-50"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden">
                  <DefaultImage
                    src={isAuthenticated ? user?.profile_image : null}
                    type="avatar"
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>

                <span className="text-sm">
                  {isAuthenticated ? user?.username : "Guest"}
                </span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSearch} className="md:hidden mt-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full border border-gray-200 rounded-lg px-4 py-2 outline-none"
            />
          </form>
        </div>

        <div className="bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center gap-7 overflow-x-auto whitespace-nowrap text-sm">
            <Link to="/events" className="hover:text-blue-700">All Events</Link>
            <Link to="/events" className="hover:text-blue-700">Music</Link>
            <Link to="/events" className="hover:text-blue-700">Sports</Link>
            <Link to="/events" className="hover:text-blue-700">Workshops</Link>
            <Link to="/events" className="hover:text-blue-700">Conferences</Link>
            <Link to="/events" className="hover:text-blue-700">Activities</Link>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close account menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/50 w-full h-full"
          />

          <aside className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-200">
                  <DefaultImage
                    src={isAuthenticated ? user?.profile_image : null}
                    type="avatar"
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    Hey, {isAuthenticated ? user?.username : "Guest"}!
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {isAuthenticated ? user?.email : "Welcome to Eventify"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="text-2xl text-gray-500 hover:text-black"
              >
                ×
              </button>
            </div>

            {isAuthenticated ? (
              <>
                <nav className="flex-1 py-3">
                  <Link
                    to="/profile"
                    onClick={() => setDrawerOpen(false)}
                    className={`block px-7 py-5 border-b ${
                      isActive("/profile")
                        ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-l-blue-600"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    👤 <span className="ml-3">Profile</span>
                  </Link>

                  <Link
                    to="/my-bookings"
                    onClick={() => setDrawerOpen(false)}
                    className={`block px-7 py-5 border-b ${
                      isActive("/my-bookings")
                        ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-l-blue-600"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    ▤ <span className="ml-3">My Bookings</span>
                  </Link>
                </nav>

                <div className="p-5 border-t">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full border border-red-500 text-red-600 py-3 rounded-lg hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <div className="p-6 space-y-4">
                <p className="text-gray-600">
                  Sign in to manage your profile and bookings.
                </p>

                <Link
                  to="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="block text-center bg-blue-600 text-white py-3 rounded-lg"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={() => setDrawerOpen(false)}
                  className="block text-center border border-blue-600 text-blue-600 py-3 rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

export default Navbar;
