import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const ITEMS_PER_PAGE = 10;

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch events
  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      try {
        setError("");

        const response = await api.get("events/admin/", {
            signal: controller.signal,
        });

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

  // Search and status filtering
  const filteredEvents = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return events.filter((event) => {
      const matchesSearch =
        event.name?.toLowerCase().includes(searchText) ||
        event.venue?.toLowerCase().includes(searchText) ||
        event.category?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" || event.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [events, search, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredEvents.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentEvents = filteredEvents.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }

    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Cancel published event
  const handleCancel = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${event.name}"?`
    );

    if (!confirmed) return;

    setActionLoading(event.id);
    setError("");

    try {
      await api.post(`events/${event.id}/cancel/`);

      setEvents((previousEvents) =>
        previousEvents.map((item) =>
          item.id === event.id
            ? { ...item, status: "CANCELLED" }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to cancel event. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Delete event
  const handleDelete = async (eventId, eventName) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${eventName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setActionLoading(eventId);
    setError("");

    try {
      await api.delete(`events/${eventId}/delete/`);

      setEvents((previousEvents) =>
        previousEvents.filter((event) => event.id !== eventId)
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to delete event. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Format event date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Status badge styling
  const getStatusClass = (status) => {
    switch (status) {
      case "PUBLISHED":
        return "bg-green-100 text-green-700";

      case "DRAFT":
        return "bg-amber-100 text-amber-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "PUBLISHED":
        return "Published";

      case "DRAFT":
        return "Draft";

      case "CANCELLED":
        return "Cancelled";

      default:
        return status || "Unknown";
    }
  };

  // Statistics
  const totalPublished = events.filter(
    (event) => event.status === "PUBLISHED"
  ).length;

  const totalDraft = events.filter(
    (event) => event.status === "DRAFT"
  ).length;

  const totalCancelled = events.filter(
    (event) => event.status === "CANCELLED"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-6">
        <div className="max-w-7xl mx-auto text-gray-500">
          Loading events...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Manage Events
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              View, create, edit and manage your events.
            </p>
          </div>

          <Link
            to="/admin/events/create"
            className="inline-flex justify-center items-center bg-blue-600 text-white px-5 py-3 rounded-lg text-sm font-semibold hover:bg-blue-700 transition shadow-sm"
          >
            + Create Event
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-5 text-sm">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-sm text-gray-500">Total Events</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-2">
              {events.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-sm text-gray-500">Published</p>
            <h2 className="text-2xl font-bold text-green-600 mt-2">
              {totalPublished}
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-sm text-gray-500">Drafts</p>
            <h2 className="text-2xl font-bold text-amber-600 mt-2">
              {totalDraft}
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-sm text-gray-500">Cancelled</p>
            <h2 className="text-2xl font-bold text-red-600 mt-2">
              {totalCancelled}
            </h2>
          </div>

        </div>

        {/* Search and Status Filter */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event name, venue or category..."
              className="w-full md:col-span-2 border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

          </div>
        </div>

        {/* Events Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

          <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-base font-semibold text-gray-800">
              All Events
            </h2>

            <span className="text-xs text-gray-500">
              {filteredEvents.length} results
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500 text-sm">
                {events.length === 0
                  ? "No events found. Create your first event."
                  : "No events match your search or selected status."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-4 font-semibold">Event</th>
                    <th className="px-4 py-4 font-semibold">Category</th>
                    <th className="px-4 py-4 font-semibold">Venue</th>
                    <th className="px-4 py-4 font-semibold whitespace-nowrap">
                      Event Date
                    </th>
                    <th className="px-4 py-4 font-semibold text-center">
                      Status
                    </th>
                    <th className="px-4 py-4 font-semibold text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {currentEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="hover:bg-gray-50 transition"
                    >

                      <td className="px-4 py-4 min-w-[190px]">
                        <p className="font-semibold text-gray-800">
                          {event.name}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap">
                          {event.category}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-gray-600 min-w-[150px]">
                        {event.venue}
                      </td>

                      <td className="px-4 py-4 text-gray-600 whitespace-nowrap text-xs">
                        {formatDate(event.date)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusClass(
                            event.status
                          )}`}
                        >
                          {getStatusLabel(event.status)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2 min-w-[350px] flex-wrap">

                          {/* View */}
                          <Link
                            to={`/admin/events/${event.id}`}
                            className="inline-flex items-center justify-center min-w-[65px] px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition shadow-sm"
                          >
                            View
                          </Link>

                          {/* Continue for drafts, Edit for other events */}
                          {event.status !== "CANCELLED" && (
                            <Link
                              to={
                                event.status === "DRAFT"
                                  ? `/admin/events/create?draft=${event.id}`
                                  : `/admin/events/${event.id}/edit`
                              }
                              className="inline-flex items-center justify-center min-w-[75px] px-3 py-2 bg-amber-500 text-white rounded-lg text-xs font-semibold hover:bg-amber-600 transition shadow-sm"
                            >
                              {event.status === "DRAFT" ? "Continue" : "Edit"}
                            </Link>
                          )}

                          {/* Cancel only for published events */}
                          {event.status === "PUBLISHED" && (
                            <button
                              type="button"
                              onClick={() => handleCancel(event)}
                              disabled={actionLoading === event.id}
                              className="inline-flex items-center justify-center min-w-[75px] px-3 py-2 bg-orange-600 text-white rounded-lg text-xs font-semibold hover:bg-orange-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {actionLoading === event.id
                                ? "Please wait..."
                                : "Cancel"}
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(event.id, event.name)
                            }
                            disabled={actionLoading === event.id}
                            className="inline-flex items-center justify-center min-w-[75px] px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {actionLoading === event.id
                              ? "Please wait..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="px-5 py-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">

            <p className="text-xs text-gray-500">
              Showing {filteredEvents.length === 0 ? 0 : startIndex + 1}
              {" "}to{" "}
              {Math.min(
                startIndex + ITEMS_PER_PAGE,
                filteredEvents.length
              )}
              {" "}of {filteredEvents.length} events
            </p>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2">

                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => goToPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium ${
                      currentPage === page
                        ? "bg-blue-600 text-white border border-blue-600"
                        : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>

              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default Events;
