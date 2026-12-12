
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const ITEMS_PER_PAGE = 5;

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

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

  const upcomingEvents = useMemo(() => {
    return events
      .filter((event) => new Date(event.date) > new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [events]);

  const totalTickets = events.reduce((total, event) => {
    return total + (event.ticket_types || []).reduce(
      (sum, ticket) => sum + Number(ticket.total_quantity || 0),
      0
    );
  }, 0);

  const availableTickets = events.reduce((total, event) => {
    return total + (event.ticket_types || []).reduce(
      (sum, ticket) => sum + Number(ticket.available_quantity || 0),
      0
    );
  }, 0);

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
    return <div className="p-8 text-gray-600">Loading dashboard...</div>;
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Admin Dashboard
        </h1>
        <p className="text-gray-500 mt-2">
          Manage your events and monitor ticket availability.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Dashboard Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Events" value={events.length} color="text-blue-600" />
        <StatCard title="Upcoming Events" value={upcomingEvents.length} color="text-green-600" />
        <StatCard title="Total Tickets" value={totalTickets} color="text-purple-600" />
        <StatCard title="Available Tickets" value={availableTickets} color="text-orange-500" />
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-5">
          Quick Actions
        </h2>

        <div className="flex flex-wrap gap-4">
          <Link
            to="/admin/events/create"
            className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
          >
            + Create Event
          </Link>

          <Link
            to="/admin/events"
            className="bg-gray-800 text-white px-5 py-3 rounded-lg hover:bg-gray-900"
          >
            Manage Events
          </Link>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-gray-800">
            Upcoming Events
          </h2>

          <Link to="/admin/events" className="text-blue-600 hover:underline text-sm">
            View All
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <p className="text-gray-500">No upcoming events found.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 text-gray-600">
                    <th className="p-3">Event</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Venue</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentEvents.map((event) => (
                    <tr key={event.id} className="border-t">
                      <td className="p-3 font-medium">{event.name}</td>
                      <td className="p-3">{event.category}</td>
                      <td className="p-3">{event.venue}</td>
                      <td className="p-3">
                        {new Date(event.date).toLocaleDateString()}
                      </td>
                      <td className="p-3">
                        <Link
                          to={`/admin/events/${event.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-sm text-gray-600">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
                  {Math.min(currentPage * ITEMS_PER_PAGE, upcomingEvents.length)} of{" "}
                  {upcomingEvents.length} events
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 border rounded-lg disabled:opacity-40 hover:bg-gray-100"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`px-4 py-2 border rounded-lg ${
                        currentPage === page
                          ? "bg-blue-600 text-white border-blue-600"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 border rounded-lg disabled:opacity-40 hover:bg-gray-100"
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

function StatCard({ title, value, color }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border">
      <p className="text-gray-500 text-sm">{title}</p>
      <h2 className={`text-3xl font-bold mt-2 ${color}`}>
        {value}
      </h2>
    </div>
  );
}

export default Dashboard;
