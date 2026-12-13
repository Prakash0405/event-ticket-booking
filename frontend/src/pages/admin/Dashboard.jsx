import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Eye,
  Plus,
  Settings2,
  Ticket,
  TicketCheck,
} from "lucide-react";
import api from "../../services/api";
import Badge from "../../components/ui/Badge";
import { Skeleton, TableSkeleton } from "../../components/ui/Skeleton";
import { gsap, prefersReducedMotion } from "../../utils/gsap";

const ITEMS_PER_PAGE = 5;

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const containerRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      try {
        const response = await api.get("events/", {
          signal: controller.signal,
        });

        const data = response.data;
        setEvents(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError("Unable to load dashboard information.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (loading || prefersReducedMotion() || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".dash-reveal", {
        y: 14,
        opacity: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, containerRef);

    return () => ctx.revert();
  }, [loading]);

  const upcomingEvents = useMemo(() => {
    return events
      .filter((event) => new Date(event.date) > new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [events]);

  const totalTickets = events.reduce((total, event) => {
    return (
      total +
      (event.ticket_types || []).reduce(
        (sum, ticket) => sum + Number(ticket.total_quantity || 0),
        0
      )
    );
  }, 0);

  const availableTickets = events.reduce((total, event) => {
    return (
      total +
      (event.ticket_types || []).reduce(
        (sum, ticket) => sum + Number(ticket.available_quantity || 0),
        0
      )
    );
  }, 0);

  const soldTickets = Math.max(0, totalTickets - availableTickets);
  const availabilityPercent =
    totalTickets > 0 ? Math.round((availableTickets / totalTickets) * 100) : 0;

  const totalPages = Math.ceil(upcomingEvents.length / ITEMS_PER_PAGE);

  const currentEvents = upcomingEvents.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <TableSkeleton rows={5} cols={5} />
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="dash-reveal flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your events and monitor ticket availability.
          </p>
        </div>

        <Link
          to="/admin/events/create"
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>Create Event</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Dashboard Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard
          title="Total Events"
          value={events.length}
          icon={CalendarDays}
          accent="bg-indigo-50 text-indigo-600"
          valueColor="text-slate-900"
        />
        <StatCard
          title="Upcoming Events"
          value={upcomingEvents.length}
          icon={Clock}
          accent="bg-emerald-50 text-emerald-600"
          valueColor="text-emerald-600"
        />
        <StatCard
          title="Total Tickets"
          value={totalTickets.toLocaleString("en-IN")}
          icon={Ticket}
          accent="bg-violet-50 text-violet-600"
          valueColor="text-slate-900"
        />
        <StatCard
          title="Available Tickets"
          value={availableTickets.toLocaleString("en-IN")}
          icon={TicketCheck}
          accent="bg-amber-50 text-amber-600"
          valueColor="text-amber-600"
        />
      </div>

      {/* Real-Data Ticket Capacity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="dash-reveal lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Ticket Inventory Overview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live availability across all published events
              </p>
            </div>
            <Badge variant="primary">{availabilityPercent}% Available</Badge>
          </div>

          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${availabilityPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-slate-100 text-xs">
            <div>
              <p className="text-slate-500">Total Capacity</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                {totalTickets.toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Booked / Reserved</p>
              <p className="text-sm font-bold text-indigo-600 mt-0.5">
                {soldTickets.toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Remaining</p>
              <p className="text-sm font-bold text-emerald-600 mt-0.5">
                {availableTickets.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dash-reveal bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-5">
              Jump directly to common workflows
            </p>
          </div>

          <div className="space-y-2.5">
            <Link
              to="/admin/events/create"
              className="flex items-center justify-between w-full bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-2xs"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Event
              </span>
              <ArrowRight className="h-4 w-4 opacity-80" />
            </Link>

            <Link
              to="/admin/events"
              className="flex items-center justify-between w-full bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Manage Events
              </span>
              <ArrowRight className="h-4 w-4 opacity-80" />
            </Link>
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="dash-reveal bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Upcoming Events
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chronological schedule of upcoming events
            </p>
          </div>

          <Link
            to="/admin/events"
            className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 text-xs font-semibold"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No upcoming events found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                    <th className="px-6 py-3.5 font-semibold">Event</th>
                    <th className="px-6 py-3.5 font-semibold">Category</th>
                    <th className="px-6 py-3.5 font-semibold">Venue</th>
                    <th className="px-6 py-3.5 font-semibold">Date</th>
                    <th className="px-6 py-3.5 font-semibold text-right">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {currentEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {event.name}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="primary">{event.category}</Badge>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{event.venue}</td>
                      <td className="px-6 py-4 text-slate-600 whitespace-nowrap text-xs">
                        {new Date(event.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/admin/events/${event.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100/70 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-xs text-slate-500">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
                  {Math.min(
                    currentPage * ITEMS_PER_PAGE,
                    upcomingEvents.length
                  )}{" "}
                  of {upcomingEvents.length} events
                </p>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50"
                  >
                    Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                        currentPage === page
                          ? "bg-indigo-600 text-white"
                          : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, accent, valueColor }) {
  return (
    <div className="dash-reveal bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          {title}
        </p>
        <h2 className={`text-2xl sm:text-3xl font-bold mt-2 tracking-tight ${valueColor}`}>
          {value}
        </h2>
      </div>
      {Icon && (
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      )}
    </div>
  );
}

export default Dashboard;
