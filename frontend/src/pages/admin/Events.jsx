
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const ITEMS_PER_PAGE = 10;

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      try {
        setError("");

        const response = await api.get("events/", {
          signal: controller.signal,
        });

        // Supports both normal arrays and DRF paginated responses.
        const data = response.data;
        setEvents(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError("Unable to load events. Please try again.");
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

  const totalPages = Math.ceil(events.length / ITEMS_PER_PAGE);

  const currentEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    return events.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [events, currentPage]);

  const handleDelete = async (eventId, eventName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${eventName}"?`
    );

    if (!confirmed) return;

    setDeleteLoading(eventId);
    setError("");

    try {
      await api.delete(`events/${eventId}/delete/`);

      const updatedEvents = events.filter(
        (event) => event.id !== eventId
      );

      setEvents(updatedEvents);

      const updatedTotalPages = Math.ceil(
        updatedEvents.length / ITEMS_PER_PAGE
      );

      if (currentPage > updatedTotalPages) {
        setCurrentPage(Math.max(1, updatedTotalPages));
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to delete event. Please try again."
      );
    } finally {
      setDeleteLoading(null);
    }
  };

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600">
        Loading events...
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Manage Events
          </h1>
          <p className="text-gray-500 mt-2">
            View, create, edit and manage your events.
          </p>
        </div>

        <Link
          to="/admin/events/create"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 transition text-center"
        >
          + Create Event
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Event List */}
      {events.length === 0 ? (
        <div className="bg-white border rounded-xl p-10 text-center">
          <h2 className="text-xl font-semibold text-gray-700">
            No events found
          </h2>
          <p className="text-gray-500 mt-2">
            Create your first event to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {currentEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition"
              >
                <span className="text-sm font-semibold text-blue-600">
                  {event.category}
                </span>

                <h2 className="text-xl font-bold text-gray-800 mt-2 mb-3">
                  {event.name}
                </h2>

                <p className="text-gray-600 mb-2">
                  <span className="font-medium">Venue:</span>{" "}
                  {event.venue}
                </p>

                <p className="text-gray-600 mb-5">
                  <span className="font-medium">Date:</span>{" "}
                  {new Date(event.date).toLocaleString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/admin/events/${event.id}`}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    View
                  </Link>

                  <Link
                    to={`/admin/events/${event.id}/edit`}
                    className="bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 transition"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(event.id, event.name)}
                    disabled={deleteLoading === event.id}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition"
                  >
                    {deleteLoading === event.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-600">
                Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
                {Math.min(currentPage * ITEMS_PER_PAGE, events.length)} of{" "}
                {events.length} events
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 border rounded-lg disabled:opacity-40 hover:bg-gray-100"
                >
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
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
  );
}

export default Events;
