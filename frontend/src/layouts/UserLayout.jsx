
import { Link } from "react-router-dom";

function UserLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            Eventify
          </Link>

          <div className="flex items-center gap-6">
            <Link to="/events">Events</Link>
            <Link to="/my-bookings">My Bookings</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {children}
      </main>
    </div>
  );
}

export default UserLayout;
