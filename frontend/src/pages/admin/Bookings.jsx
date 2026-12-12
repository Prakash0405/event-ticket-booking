
import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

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
  const totalPages = Math.ceil(
    filteredBookings.length / ITEMS_PER_PAGE
  );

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

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-6">
        <div className="max-w-7xl mx-auto text-gray-500">
          Loading bookings...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-100 p-6">
        <div className="max-w-7xl mx-auto bg-red-50 border border-red-200 text-red-600 rounded-lg p-4">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Manage Bookings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and monitor all customer bookings.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <StatCard
            title="Total Bookings"
            value={bookings.length}
            color="text-gray-900"
          />

          <StatCard
            title="Confirmed Bookings"
            value={confirmedBookings}
            color="text-green-600"
          />

          <StatCard
            title="Cancelled Bookings"
            value={cancelledBookings}
            color="text-red-600"
          />
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, email, event or ticket..."
              className="flex-1 min-w-0 border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="sm:w-48 border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

          <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-base font-semibold text-gray-800">
              All Bookings
            </h2>

            <span className="text-xs text-gray-500">
              {filteredBookings.length} results
            </span>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500 text-sm">
                No bookings found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Customer
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Event
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Ticket
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Quantity
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Total Price
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Booking Date
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {currentBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800 whitespace-nowrap">
                          {booking.username}
                        </p>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {booking.email}
                        </p>
                      </td>

                      <td className="px-4 py-3 min-w-[190px]">
                        <p className="font-medium text-gray-800">
                          {booking.event_name}
                        </p>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {formatDate(booking.event_date)}
                        </p>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                        {booking.ticket_type_name}
                      </td>

                      <td className="px-4 py-3 text-gray-700">
                        {booking.quantity}
                      </td>

                      <td className="px-4 py-3 font-semibold text-gray-800 whitespace-nowrap">
                        ₹{formatPrice(booking.total_price)}
                      </td>

                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap text-xs">
                        {formatDate(booking.booked_at)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                            booking.status === "CONFIRMED"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="px-5 py-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-500">
              Showing{" "}
              {filteredBookings.length === 0 ? 0 : startIndex + 1}
              {" "}to{" "}
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredBookings.length)}
              {" "}of {filteredBookings.length} bookings
            </p>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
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
                  className="px-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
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

function StatCard({ title, value, color }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className={`text-2xl font-bold mt-2 ${color}`}>
        {value}
      </h2>
    </div>
  );
}

export default AdminBookings;
