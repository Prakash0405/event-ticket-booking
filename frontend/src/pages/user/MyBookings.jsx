import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import AccountSidebar from "../../components/user/AccountSidebar";
import DefaultImage from "../../components/common/DefaultImage";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const bookingsPerPage = 5;
  const totalPages = Math.ceil(bookings.length / bookingsPerPage);
  const startIndex = (currentPage - 1) * bookingsPerPage;

  const currentBookings = bookings.slice(
    startIndex,
    startIndex + bookingsPerPage
  );

  const fetchBookings = useCallback(async (signal) => {
    try {
      setError("");
      const response = await api.get("bookings/my/", { signal });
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
    return () => controller.abort();
  }, [fetchBookings]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }

    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    setCancellingId(bookingId);
    setMessage("");
    setError("");

    try {
      await api.post(`bookings/${bookingId}/cancel/`);
      setMessage("Booking cancelled successfully.");

      const controller = new AbortController();
      await fetchBookings(controller.signal);
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to cancel booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatBookingDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getPosterUrl = (poster) => {
    if (!poster) return null;

    try {
      return new URL(
        poster,
        new URL(api.defaults.baseURL).origin
      ).href;
    } catch {
      return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">

          <AccountSidebar />

          <main className="min-w-0">
            {/* Heading */}
            <div className="mb-5">
              <h1 className="text-2xl font-bold text-gray-900">
                My Bookings
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Your event tickets and booking history.
              </p>
            </div>

            {message && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 mb-4 text-sm">
                {message}
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
                {error}
              </div>
            )}

            {loading ? (
              <div className="bg-white rounded-lg p-10 text-center text-gray-500">
                Loading your bookings...
              </div>
            ) : bookings.length === 0 ? (
              <div className="bg-white rounded-lg p-10 text-center">
                <div className="text-5xl mb-4">🎟️</div>
                <h2 className="text-lg font-semibold text-gray-800">
                  No bookings yet
                </h2>
                <p className="text-sm text-gray-500 mt-2">
                  Your event tickets will appear here.
                </p>
                <Link
                  to="/events"
                  className="inline-block mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Explore Events
                </Link>
              </div>
            ) : (
              <>
                {/* Booking Cards */}
                <div className="space-y-5 max-w-3xl">
                  {currentBookings.map((booking) => {
                    const posterUrl = getPosterUrl(
                      booking.event_poster_image
                    );

                    return (
                      <div key={booking.id}>
                        <div className="bg-white border border-gray-200 rounded-md shadow-sm overflow-hidden">
                          <div className="flex flex-col sm:flex-row">

                            {/* Poster */}
                            <div className="sm:w-[180px] sm:min-w-[180px] p-3 flex justify-center items-start">
                              <div className="w-full max-w-[155px] h-[190px] bg-gray-100 rounded-lg overflow-hidden">
                                {posterUrl ? (
                                  <>
                                    <img
                                      src={posterUrl}
                                      alt={booking.event_name || "Event"}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                        e.currentTarget.nextElementSibling?.classList.remove("hidden");
                                      }}
                                    />
                                    <div className="hidden w-full h-full">
                                      <DefaultImage
                                        type="poster"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  </>
                                ) : (
                                  <DefaultImage
                                    type="poster"
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                            </div>

                            {/* Ticket Divider */}
                            <div className="hidden sm:flex relative w-0 border-l-2 border-dotted border-gray-300 my-4">
                              <span className="absolute -top-4 -left-[13px] w-6 h-6 rounded-full bg-slate-100 border-b-2 border-gray-300" />
                              <span className="absolute -bottom-4 -left-[13px] w-6 h-6 rounded-full bg-slate-100 border-t-2 border-gray-300" />
                            </div>

                            {/* Booking Details */}
                            <div className="flex-1 min-w-0 p-4">

                              {/* Title and Status */}
                              <div className="flex justify-between items-start gap-2 mb-3">
                                <div className="min-w-0">
                                  <h2 className="text-lg font-semibold text-gray-900 break-words">
                                    {booking.event_name || "Event"}
                                  </h2>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {booking.ticket_type_name} Ticket
                                  </p>
                                </div>

                                <span
                                  className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                    booking.status === "CONFIRMED"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {booking.status === "CONFIRMED"
                                    ? "Confirmed"
                                    : "Cancelled"}
                                </span>
                              </div>

                              {/* Event Information */}
                              <div className="space-y-1.5">
                                <p className="text-sm font-medium text-gray-900">
                                  {formatDate(booking.event_date)}
                                </p>

                                <p className="text-sm text-gray-600">
                                  {booking.event_venue || "Venue not available"}
                                </p>

                                <p className="text-xs text-gray-600">
                                  Quantity: {booking.quantity}
                                </p>
                              </div>

                              {/* Price */}
                              <div className="mt-4 space-y-2 text-sm">
                                <div className="flex justify-between items-center gap-3">
                                  <span className="text-gray-600">
                                    Ticket price ({booking.quantity} × ₹
                                    {formatPrice(booking.price_per_ticket)})
                                  </span>

                                  <span className="text-gray-900 whitespace-nowrap">
                                    ₹{formatPrice(booking.total_price)}
                                  </span>
                                </div>
                              </div>

                              {/* Amount Paid */}
                              <div className="border-t border-dashed border-gray-300 mt-3 pt-3 flex justify-between items-center gap-3">
                                <span className="text-sm text-gray-700">
                                  Amount Paid
                                </span>

                                <span className="text-xl font-bold text-gray-900 whitespace-nowrap">
                                  ₹{formatPrice(booking.total_price)}
                                </span>
                              </div>

                              {/* Cancel */}
                              {booking.status === "CONFIRMED" && (
                                <div className="mt-3 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => handleCancel(booking.id)}
                                    disabled={cancellingId === booking.id}
                                    className="border border-red-300 text-red-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-50 disabled:opacity-50"
                                  >
                                    {cancellingId === booking.id
                                      ? "Cancelling..."
                                      : "Cancel Booking"}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Compact Footer */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-1 pt-3 max-w-3xl">
                          <div>
                            <p className="text-[10px] text-gray-500 uppercase">
                              Booking Date
                            </p>
                            <p className="text-xs text-gray-700 mt-1">
                              {formatBookingDate(booking.booked_at)}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] text-gray-500 uppercase">
                              Ticket Type
                            </p>
                            <p className="text-xs text-gray-700 mt-1">
                              {booking.ticket_type_name}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] text-gray-500 uppercase">
                              Booking ID
                            </p>
                            <p className="text-xs text-gray-700 mt-1">
                              #{booking.id}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <p className="text-xs text-gray-500">
                      Showing {startIndex + 1}–
                      {Math.min(
                        startIndex + bookingsPerPage,
                        bookings.length
                      )}{" "}
                      of {bookings.length} bookings
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((page) => page - 1)
                        }
                        disabled={currentPage === 1}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed"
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
                          onClick={() => setCurrentPage(page)}
                          className={`w-8 h-8 rounded-lg text-xs font-medium ${
                            currentPage === page
                              ? "bg-blue-600 text-white"
                              : "border border-gray-300 text-gray-700 hover:bg-white"
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((page) => page + 1)
                        }
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default MyBookings;
