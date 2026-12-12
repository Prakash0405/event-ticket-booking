
import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBookings = async () => {
      try {
        const response = await api.get("bookings/admin/", {
          signal: controller.signal,
        });

        setBookings(
          Array.isArray(response.data) ? response.data : response.data.results || []
        );
      } catch (err) {
        if (err.name !== "CanceledError") {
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
      const searchText = search.toLowerCase();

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

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString();
  };

  if (loading) {
    return <p className="text-center py-12 text-gray-500">Loading bookings...</p>;
  }

  if (error) {
    return <p className="text-center py-12 text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Manage Bookings</h1>
        <p className="text-gray-500 mt-2">
          View and monitor all customer bookings.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-gray-500 text-sm">Total Bookings</p>
          <h2 className="text-3xl font-bold mt-2">{bookings.length}</h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-gray-500 text-sm">Confirmed Bookings</p>
          <h2 className="text-3xl font-bold text-green-600 mt-2">
            {bookings.filter((b) => b.status === "CONFIRMED").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-gray-500 text-sm">Cancelled Bookings</p>
          <h2 className="text-3xl font-bold text-red-600 mt-2">
            {bookings.filter((b) => b.status === "CANCELLED").length}
          </h2>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, email, event or ticket..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-3"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredBookings.length === 0 ? (
          <p className="text-center py-12 text-gray-500">
            No bookings found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Event</th>
                  <th className="px-5 py-4">Ticket</th>
                  <th className="px-5 py-4">Quantity</th>
                  <th className="px-5 py-4">Total Price</th>
                  <th className="px-5 py-4">Booking Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {booking.username}
                      </p>
                      <p className="text-gray-500 text-xs">{booking.email}</p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">{booking.event_name}</p>
                      <p className="text-gray-500 text-xs">
                        {formatDate(booking.event_date)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {booking.ticket_type_name}
                    </td>

                    <td className="px-5 py-4">{booking.quantity}</td>

                    <td className="px-5 py-4 font-semibold">
                      ₹{Number(booking.total_price).toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      {formatDate(booking.booked_at)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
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
      </div>

      <p className="text-sm text-gray-500 mt-4">
        Showing {filteredBookings.length} of {bookings.length} bookings
      </p>
    </div>
  );
}

export default AdminBookings;
