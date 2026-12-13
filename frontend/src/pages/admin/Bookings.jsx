import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Search, TicketCheck, XCircle } from "lucide-react";
import api from "../../services/api";
import Badge from "../../components/ui/Badge";
import { Skeleton, TableSkeleton } from "../../components/ui/Skeleton";

const ITEMS_PER_PAGE = 5;

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    const fetchBookings = async () => {
      try {
        const response = await api.get("bookings/admin/", {
          signal: controller.signal,
        });

        setBookings(
          Array.isArray(response.data)
            ? response.data
            : response.data.results || []
        );
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError("Unable to load bookings. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => controller.abort();
  }, []);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        booking.username?.toLowerCase().includes(searchText) ||
        booking.email?.toLowerCase().includes(searchText) ||
        booking.event_name?.toLowerCase().includes(searchText) ||
        booking.ticket_type_name?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  ).length;

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentBookings = filteredBookings.slice(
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

  const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <TableSkeleton rows={5} cols={6} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-7xl mx-auto bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Manage Bookings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View and monitor all customer bookings.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <StatCard
            title="Total Bookings"
            value={bookings.length}
            icon={TicketCheck}
            accent="bg-slate-100 text-slate-600"
            color="text-slate-900"
          />

          <StatCard
            title="Confirmed Bookings"
            value={confirmedBookings}
            icon={CheckCircle2}
            accent="bg-emerald-50 text-emerald-600"
            color="text-emerald-600"
          />

          <StatCard
            title="Cancelled Bookings"
            value={cancelledBookings}
            icon={XCircle}
            accent="bg-red-50 text-red-600"
            color="text-red-600"
          />
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 mb-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, email, event or ticket..."
                className="w-full border border-slate-200 bg-slate-50/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="sm:w-48 border border-slate-200 bg-slate-50/50 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            >
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">
              All Bookings
            </h2>

            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              {filteredBookings.length} results
            </span>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="text-center py-14 px-4">
              <p className="text-slate-500 text-sm">No bookings found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Customer
                    </th>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Event
                    </th>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Ticket
                    </th>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Quantity
                    </th>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Total Price
                    </th>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Booking Date
                    </th>
                    <th className="px-5 py-3.5 font-semibold whitespace-nowrap">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {currentBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900 whitespace-nowrap">
                          {booking.username}
                        </p>
                        <p className="text-slate-500 text-xs mt-0.5">
                          {booking.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 min-w-[190px]">
                        <p className="font-medium text-slate-900">
                          {booking.event_name}
                        </p>
                        <p className="text-slate-500 text-xs mt-0.5">
                          {formatDate(booking.event_date)}
                        </p>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-slate-700 font-medium">
                        {booking.ticket_type_name}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {booking.quantity}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                        ₹{formatPrice(booking.total_price)}
                      </td>

                      <td className="px-5 py-4 text-slate-500 whitespace-nowrap text-xs">
                        {formatDate(booking.booked_at)}
                      </td>

                      <td className="px-5 py-4">
                        <Badge
                          variant={
                            booking.status === "CONFIRMED"
                              ? "success"
                              : "danger"
                          }
                          className="whitespace-nowrap"
                        >
                          {booking.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-500">
              Showing {filteredBookings.length === 0 ? 0 : startIndex + 1} to{" "}
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredBookings.length)}{" "}
              of {filteredBookings.length} bookings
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

function StatCard({ title, value, icon: Icon, accent, color }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          {title}
        </p>
        <h2 className={`text-2xl font-bold mt-1.5 ${color}`}>{value}</h2>
      </div>
      {Icon && (
        <span
          className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      )}
    </div>
  );
}

export default AdminBookings;
