import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  Ticket,
  XCircle,
} from "lucide-react";
import api from "../../services/api";
import AccountSidebar from "../../components/user/AccountSidebar";
import DefaultImage from "../../components/common/DefaultImage";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { Skeleton } from "../../components/ui/Skeleton";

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
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
          <AccountSidebar />

          <main className="min-w-0">
            {/* Heading */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                My Bookings
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Your event tickets and booking history.
              </p>
            </div>

            {message && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-3.5 mb-5 text-sm flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 mb-5 text-sm flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {loading ? (
              <div className="space-y-4 max-w-3xl">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-52 w-full rounded-2xl" />
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <EmptyState
                icon={Ticket}
                title="No bookings yet"
                description="Your event tickets will appear here once you book an event."
                action={
                  <Link
                    to="/events"
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
                  >
                    Explore Events
                  </Link>
                }
              />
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
                        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs hover:shadow-md transition-shadow overflow-hidden">
                          <div className="flex flex-col sm:flex-row">
                            {/* Poster */}
                            <div className="sm:w-[180px] sm:min-w-[180px] p-3.5 flex justify-center items-start bg-slate-50/50">
                              <div className="w-full max-w-[155px] h-[190px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200/70">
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
                            <div className="hidden sm:flex relative w-0 border-l-2 border-dashed border-slate-200 my-4">
                              <span className="absolute -top-4 -left-[13px] w-6 h-6 rounded-full bg-slate-50 border-b border-slate-200" />
                              <span className="absolute -bottom-4 -left-[13px] w-6 h-6 rounded-full bg-slate-50 border-t border-slate-200" />
                            </div>

                            {/* Booking Details */}
                            <div className="flex-1 min-w-0 p-5">
                              {/* Title and Status */}
                              <div className="flex justify-between items-start gap-3 mb-3">
                                <div className="min-w-0">
                                  <h2 className="text-lg font-bold text-slate-900 break-words tracking-tight">
                                    {booking.event_name || "Event"}
                                  </h2>
                                  <p className="text-xs font-medium text-indigo-600 mt-1">
                                    {booking.ticket_type_name} Ticket
                                  </p>
                                </div>

                                <Badge
                                  variant={
                                    booking.status === "CONFIRMED"
                                      ? "success"
                                      : "default"
                                  }
                                >
                                  {booking.status === "CONFIRMED"
                                    ? "Confirmed"
                                    : "Cancelled"}
                                </Badge>
                              </div>

                              {/* Event Information */}
                              <div className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                                <p className="flex items-center gap-1.5 font-medium text-slate-800">
                                  <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  <span>{formatDate(booking.event_date)}</span>
                                </p>

                                <p className="flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  <span>
                                    {booking.event_venue || "Venue not available"}
                                  </span>
                                </p>

                                <p className="text-xs text-slate-500 pt-0.5">
                                  Quantity: <span className="font-semibold text-slate-700">{booking.quantity}</span>
                                </p>
                              </div>

                              {/* Price */}
                              <div className="mt-4 space-y-2 text-xs text-slate-600">
                                <div className="flex justify-between items-center gap-3">
                                  <span>
                                    Ticket price ({booking.quantity} × ₹
                                    {formatPrice(booking.price_per_ticket)})
                                  </span>

                                  <span className="font-medium text-slate-900 whitespace-nowrap">
                                    ₹{formatPrice(booking.total_price)}
                                  </span>
                                </div>
                              </div>

                              {/* Amount Paid */}
                              <div className="border-t border-dashed border-slate-200 mt-3 pt-3 flex justify-between items-center gap-3">
                                <span className="text-sm font-medium text-slate-700">
                                  Amount Paid
                                </span>

                                <span className="text-xl font-bold text-slate-900 whitespace-nowrap">
                                  ₹{formatPrice(booking.total_price)}
                                </span>
                              </div>

                              {/* Cancel */}
                              {booking.status === "CONFIRMED" && (
                                <div className="mt-4 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => handleCancel(booking.id)}
                                    disabled={cancellingId === booking.id}
                                    className="inline-flex items-center gap-1.5 border border-red-200 bg-white text-red-600 px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                    <span>
                                      {cancellingId === booking.id
                                        ? "Cancelling..."
                                        : "Cancel Booking"}
                                    </span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Compact Footer */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-2 pt-2.5 max-w-3xl">
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                              Booking Date
                            </p>
                            <p className="text-xs font-medium text-slate-600 mt-0.5">
                              {formatBookingDate(booking.booked_at)}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                              Ticket Type
                            </p>
                            <p className="text-xs font-medium text-slate-600 mt-0.5">
                              {booking.ticket_type_name}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                              Booking ID
                            </p>
                            <p className="text-xs font-medium text-slate-600 mt-0.5">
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
                  <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-3 max-w-3xl">
                    <p className="text-xs text-slate-500">
                      Showing {startIndex + 1}–
                      {Math.min(
                        startIndex + bookingsPerPage,
                        bookings.length
                      )}{" "}
                      of {bookings.length} bookings
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((page) => page - 1)
                        }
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
                          onClick={() => setCurrentPage(page)}
                          className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                            currentPage === page
                              ? "bg-indigo-600 text-white shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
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
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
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
