import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileEdit,
  PenSquare,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import api from "../../services/api";
import Badge from "../../components/ui/Badge";
import { Skeleton, TableSkeleton } from "../../components/ui/Skeleton";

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

  const getStatusVariant = (status) => {
    switch (status) {
      case "PUBLISHED":
        return "success";
      case "DRAFT":
        return "warning";
      case "CANCELLED":
        return "danger";
      default:
        return "default";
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
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-9 w-52" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <TableSkeleton rows={6} cols={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Manage Events
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              View, create, edit and manage your events.
            </p>
          </div>

          <Link
            to="/admin/events/create"
            className="inline-flex justify-center items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Create Event</span>
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5 text-sm">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Total Events
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mt-1.5">
                {events.length}
              </h2>
            </div>
            <span className="h-10 w-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <CalendarDays className="h-5 w-5" />
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Published
              </p>
              <h2 className="text-2xl font-bold text-emerald-600 mt-1.5">
                {totalPublished}
              </h2>
            </div>
            <span className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Drafts
              </p>
              <h2 className="text-2xl font-bold text-amber-600 mt-1.5">
                {totalDraft}
              </h2>
            </div>
            <span className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileEdit className="h-5 w-5" />
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Cancelled
              </p>
              <h2 className="text-2xl font-bold text-red-600 mt-1.5">
                {totalCancelled}
              </h2>
            </div>
            <span className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <XCircle className="h-5 w-5" />
            </span>
          </div>
        </div>

        {/* Search and Status Filter */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 mb-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative md:col-span-2">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search event name, venue or category..."
                className="w-full border border-slate-200 bg-slate-50/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-slate-200 bg-slate-50/50 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Events Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">
              All Events
            </h2>

            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              {filteredEvents.length} results
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="text-center py-14 px-4">
              <p className="text-slate-500 text-sm">
                {events.length === 0
                  ? "No events found. Create your first event."
                  : "No events match your search or selected status."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Event</th>
                    <th className="px-5 py-3.5 font-semibold">Category</th>
                    <th className="px-5 py-3.5 font-semibold">Venue</th>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Event Date
                    </th>
                    <th className="px-5 py-3.5 font-semibold text-center">
                      Status
                    </th>
                    <th className="px-5 py-3.5 font-semibold text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {currentEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-4 min-w-[190px]">
                        <p className="font-semibold text-slate-900">
                          {event.name}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <Badge variant="primary" className="whitespace-nowrap">
                          {event.category}
                        </Badge>
                      </td>

                      <td className="px-5 py-4 text-slate-600 min-w-[150px]">
                        {event.venue}
                      </td>

                      <td className="px-5 py-4 text-slate-600 whitespace-nowrap text-xs">
                        {formatDate(event.date)}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 text-center">
                        <Badge
                          variant={getStatusVariant(event.status)}
                          className="whitespace-nowrap"
                        >
                          {getStatusLabel(event.status)}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2 min-w-[330px] flex-wrap">
                          {/* View */}
                          <Link
                            to={`/admin/events/${event.id}`}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-medium transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>

                          {/* Continue for drafts, Edit for other events */}
                          {event.status !== "CANCELLED" && (
                            <Link
                              to={
                                event.status === "DRAFT"
                                  ? `/admin/events/create?draft=${event.id}`
                                  : `/admin/events/${event.id}/edit`
                              }
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg text-xs font-medium transition-colors"
                            >
                              <PenSquare className="h-3.5 w-3.5" />
                              <span>
                                {event.status === "DRAFT" ? "Continue" : "Edit"}
                              </span>
                            </Link>
                          )}

                          {/* Cancel only for published events */}
                          {event.status === "PUBLISHED" && (
                            <button
                              type="button"
                              onClick={() => handleCancel(event)}
                              disabled={actionLoading === event.id}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              <span>
                                {actionLoading === event.id
                                  ? "Please wait..."
                                  : "Cancel"}
                              </span>
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(event.id, event.name)
                            }
                            disabled={actionLoading === event.id}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>
                              {actionLoading === event.id
                                ? "Please wait..."
                                : "Delete"}
                            </span>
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
          <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-500">
              Showing {filteredEvents.length === 0 ? 0 : startIndex + 1} to{" "}
              {Math.min(
                startIndex + ITEMS_PER_PAGE,
                filteredEvents.length
              )}{" "}
              of {filteredEvents.length} events
            </p>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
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
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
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
