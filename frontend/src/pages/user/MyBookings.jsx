
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = useCallback(async (signal) => {
    try {
      setError("");

      const response = await api.get("bookings/my/", {
        signal,
      });

      setBookings(response.data);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setError("Unable to load your bookings.");
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchBookings(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchBookings]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    const controller = new AbortController();

    setCancellingId(bookingId);
    setMessage("");
    setError("");

    try {
      await api.post(
        `bookings/${bookingId}/cancel/`,
        {},
        { signal: controller.signal }
      );

      setMessage("Booking cancelled successfully.");

      await fetchBookings(controller.signal);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setError(
          err.response?.data?.error ||
            "Unable to cancel booking."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setCancellingId(null);
      }
    }
  };

  if (loading) {
    return <p className="text-center py-16">Loading bookings...</p>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-8">My Bookings</h1>

      {message && (
        <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-5">
          {message}
        </p>
      )}

      {error && (
        <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-5">
          {error}
        </p>
      )}

      {bookings.length === 0 ? (
        <div className="bg-white border rounded-xl p-10 text-center">
          <h2 className="text-xl font-semibold mb-3">
            No bookings yet
          </h2>

          <p className="text-gray-600 mb-5">
            Explore upcoming events and book your tickets.
          </p>

          <Link
            to="/events"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg"
          >
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white border rounded-xl p-6 shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">
                    {booking.event_name ||
                      booking.ticket_type_details?.event_name ||
                      `Booking #${booking.id}`}
                  </h2>

                  <p className="text-gray-600 mt-2">
                    Ticket: {booking.ticket_type_name ||
                      booking.ticket_type_details?.name ||
                      "Ticket"}
                  </p>

                  <p className="text-gray-600">
                    Quantity: {booking.quantity}
                  </p>

                  <p className="text-gray-600">
                    Price per ticket: ₹{booking.price_per_ticket}
                  </p>

                  <p className="font-semibold mt-3">
                    Total: ₹{booking.total_price}
                  </p>

                  <p className="text-sm text-gray-500 mt-2">
                    Booked on:{" "}
                    {new Date(booking.booked_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-col items-start md:items-end gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      booking.status === "CONFIRMED"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {booking.status}
                  </span>

                  {booking.status === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => handleCancel(booking.id)}
                      disabled={cancellingId === booking.id}
                      className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                      {cancellingId === booking.id
                        ? "Cancelling..."
                        : "Cancel Booking"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
