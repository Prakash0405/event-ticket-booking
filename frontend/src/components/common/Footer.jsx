import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200/80 text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Ticket className="h-4 w-4" />
            </span>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight">
                Eventify
              </span>
              <p className="text-xs text-slate-500">
                Discover &amp; book live experiences effortlessly.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm font-medium text-slate-500">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Home
            </Link>
            <Link to="/events" className="hover:text-slate-900 transition-colors">
              Explore Events
            </Link>
            <Link to="/my-bookings" className="hover:text-slate-900 transition-colors">
              My Bookings
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© 2026 Eventify. All rights reserved.</p>
          <p>Modern Event Discovery &amp; Ticketing</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
