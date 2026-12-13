import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Users,
  X,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import DefaultImage from "../../components/common/DefaultImage";
import Badge from "../../components/ui/Badge";
import { Skeleton } from "../../components/ui/Skeleton";
import { gsap, prefersReducedMotion } from "../../utils/gsap";

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const isAdmin =
    isAuthenticated && (user?.is_staff || user?.is_superuser);

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTicket, setSelectedTicket] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const pageRef = useRef(null);
  const modalRef = useRef(null);

  const eventStatus = event?.status?.toUpperCase();

  const isCancelled = eventStatus === "CANCELLED";
  const canBook = eventStatus === "PUBLISHED" && !isAdmin;

  // Fetch event details.
  useEffect(() => {
    const controller = new AbortController();

    const fetchEvent = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`events/${id}/`, {
          signal: controller.signal,
        });

        setEvent(response.data);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError("Unable to load event details.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (loading || !event || prefersReducedMotion() || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".event-detail-reveal", {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [loading, event]);

  useEffect(() => {
    if (!showConfirmation || prefersReducedMotion() || !modalRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalRef.current,
        { scale: 0.96, opacity: 0, y: 10 },
        { scale: 1, opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }
      );
    });

    return () => ctx.revert();
  }, [showConfirmation]);

  const selectedTicketData = event?.ticket_types?.find(
    (ticket) => String(ticket.id) === selectedTicket
  );

  const totalAmount = selectedTicketData
    ? Number(selectedTicketData.price) * Number(quantity || 0)
    : 0;

  // Handle ticket selection.
  const handleTicketChange = (ticketId) => {
    if (!canBook) return;

    setSelectedTicket(String(ticketId));
    setQuantity(1);
    setBookingMessage("");
    setShowConfirmation(false);
  };

  // Open confirmation summary.
  const handleReviewBooking = () => {
    if (isAdmin) {
      setBookingMessage("Admins cannot book tickets.");
      return;
    }

    if (isCancelled) {
      setBookingMessage("This event has been cancelled.");
      return;
    }

    if (!canBook) {
      setBookingMessage("This event is not available for booking.");
      return;
    }

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!selectedTicketData) {
      setBookingMessage("Please select a ticket type.");
      return;
    }

    const requestedQuantity = Number(quantity);

    if (
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1 ||
      requestedQuantity > selectedTicketData.available_quantity
    ) {
      setBookingMessage("Please enter a valid ticket quantity.");
      return;
    }

    setBookingMessage("");
    setShowConfirmation(true);
  };

  // Confirm and submit booking.
  const handleBooking = async () => {
    if (!canBook || !isAuthenticated || !selectedTicketData) {
      setShowConfirmation(false);
      setBookingMessage("You are not allowed to book this event.");
      return;
    }

    setBookingLoading(true);
    setBookingMessage("");

    try {
      await api.post("bookings/", {
        ticket_type: Number(selectedTicket),
        quantity: Number(quantity),
      });

      setBookingMessage("Booking successful!");
      setShowConfirmation(false);

      // Refresh inventory.
      const response = await api.get(`events/${id}/`);
      setEvent(response.data);

      setSelectedTicket("");
      setQuantity(1);
    } catch (err) {
      setBookingMessage(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          "Booking failed. Please try again."
      );
      setShowConfirmation(false);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="w-full h-64 sm:h-80 md:h-[430px] rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-52 w-full rounded-2xl" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full shadow-xs">
          <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
          <p className="text-slate-900 font-semibold mb-1">
            {error || "Event not found."}
          </p>
          <p className="text-sm text-slate-500 mb-5">
            The event you are looking for may have been removed or is unavailable.
          </p>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="bg-slate-50 min-h-screen pb-16">
      {/* Back Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>
      </div>

      {/* Event Banner */}
      <section className="event-detail-reveal max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
        <div className="relative w-full h-64 sm:h-80 md:h-[430px] rounded-2xl overflow-hidden bg-slate-900 shadow-md border border-slate-200/50">
          <DefaultImage
            src={event.banner_image}
            type="banner"
            alt={`${event.name} banner`}
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 text-white">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="glass-dark border border-white/20 text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                {event.category}
              </span>

              {isCancelled && (
                <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                  EVENT CANCELLED
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-3">
              {event.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-200 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-indigo-300" />
                {event.venue}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-indigo-300" />
                {new Date(event.date).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Overview */}
            <section className="event-detail-reveal bg-white rounded-2xl border border-slate-200/90 p-5 md:p-7 shadow-xs">
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="w-full sm:w-40 flex-shrink-0">
                  <div className="aspect-[3/4] rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70">
                    <DefaultImage
                      src={event.poster_image}
                      type="poster"
                      alt={`${event.name} poster`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">{event.category}</Badge>
                    <Badge variant={isCancelled ? "danger" : "success"}>
                      {event.status}
                    </Badge>
                  </div>

                  <h2 className="text-2xl font-bold text-slate-900 mt-3 tracking-tight">
                    {event.name}
                  </h2>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-xs font-medium text-slate-500 mb-0.5">
                        Venue
                      </p>
                      <p className="font-medium text-slate-900">{event.venue}</p>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-xs font-medium text-slate-500 mb-0.5">
                        Date &amp; Time
                      </p>
                      <p className="font-medium text-slate-900">
                        {new Date(event.date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* About Event */}
            <section className="event-detail-reveal bg-white rounded-2xl border border-slate-200/90 p-5 md:p-7 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-3">
                About the Event
              </h2>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {event.description || "Event description coming soon."}
              </p>
            </section>

            {/* Artists */}
            <section className="event-detail-reveal bg-white rounded-2xl border border-slate-200/90 p-5 md:p-7 shadow-xs">
              <div className="flex items-center gap-2 mb-1">
                <Users className="h-5 w-5 text-indigo-600" />
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  Artists
                </h2>
              </div>

              <p className="text-slate-500 text-sm mb-6">
                Meet the artists performing at this event.
              </p>

              {event.artists?.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                  {event.artists.map((artist) => (
                    <div
                      key={artist.id}
                      className="group text-center p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-xs transition-all"
                    >
                      <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-full overflow-hidden bg-slate-100 ring-2 ring-white shadow-xs">
                        <DefaultImage
                          src={artist.image}
                          type="artist"
                          alt={artist.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <h3 className="font-semibold text-sm text-slate-900 mt-3 truncate">
                        {artist.name}
                      </h3>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4 border border-slate-100">
                  Artist information will be announced soon.
                </p>
              )}
            </section>

            {/* Event Gallery */}
            <section className="event-detail-reveal bg-white rounded-2xl border border-slate-200/90 p-5 md:p-7 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-1">
                Event Gallery
              </h2>

              <p className="text-slate-500 text-sm mb-6">
                Photos from the event.
              </p>

              {event.gallery_images?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {event.gallery_images.map((image) => (
                    <div
                      key={image.id}
                      className="group rounded-xl overflow-hidden bg-slate-50 border border-slate-200/80"
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <DefaultImage
                          src={image.image}
                          type="banner"
                          alt={image.caption || "Event photo"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      {image.caption && (
                        <p className="px-3.5 py-2.5 text-xs font-medium text-slate-600 bg-white border-t border-slate-100">
                          {image.caption}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4 border border-slate-100">
                  Event photos will be available soon.
                </p>
              )}
            </section>
          </div>

          {/* Ticket Booking Panel */}
          <aside className="event-detail-reveal">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 md:p-6 lg:sticky lg:top-24">
              {isCancelled ? (
                <div className="text-center py-6">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <h2 className="text-lg font-bold text-red-600 mb-2">
                    Event Cancelled
                  </h2>
                  <p className="text-sm text-slate-600">
                    This event has been cancelled. Ticket booking is no longer
                    available.
                  </p>
                </div>
              ) : eventStatus !== "PUBLISHED" ? (
                <div className="text-center py-6">
                  <h2 className="text-lg font-bold text-slate-900 mb-2">
                    Booking Unavailable
                  </h2>
                  <p className="text-sm text-slate-600">
                    Tickets are not available for this event.
                  </p>
                </div>
              ) : isAdmin ? (
                <div className="text-center py-6">
                  <h2 className="text-lg font-bold text-slate-900 mb-2">
                    Guest View
                  </h2>
                  <p className="text-sm text-slate-600">
                    You are viewing the website as a guest. Admin accounts
                    cannot book tickets.
                  </p>
                  <Link
                    to="/admin"
                    className="inline-flex items-center justify-center mt-5 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
                  >
                    Back to Admin Dashboard
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <Ticket className="h-5 w-5 text-indigo-600" />
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                      Book Tickets
                    </h2>
                  </div>

                  <p className="text-sm text-slate-500 mb-5">
                    Choose your preferred ticket type.
                  </p>

                  <div className="space-y-3">
                    {event.ticket_types?.map((ticket) => {
                      const isSelected = selectedTicket === String(ticket.id);
                      const isSoldOut = ticket.available_quantity === 0;

                      return (
                        <div
                          key={ticket.id}
                          onClick={() => {
                            if (!isSoldOut && !bookingLoading) {
                              handleTicketChange(ticket.id);
                            }
                          }}
                          className={`border rounded-xl p-4 transition-all ${
                            isSoldOut
                              ? "border-slate-200 bg-slate-50/70 opacity-70"
                              : isSelected
                                ? "border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600 cursor-pointer"
                                : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50/50 cursor-pointer"
                          }`}
                        >
                          <div className="flex justify-between items-center gap-3">
                            <h3 className="font-semibold text-slate-900">
                              {ticket.name}
                            </h3>

                            <span className="text-lg font-bold text-indigo-700">
                              ₹{ticket.price}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 mt-1.5">
                            {ticket.available_quantity > 0
                              ? `${ticket.available_quantity} tickets available`
                              : "Sold Out"}
                          </p>

                          <button
                            type="button"
                            disabled={isSoldOut || bookingLoading}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTicketChange(ticket.id);
                            }}
                            className={`w-full py-2 rounded-lg mt-3 text-xs font-semibold transition-colors ${
                              isSelected
                                ? "bg-indigo-600 text-white"
                                : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                            } disabled:opacity-50`}
                          >
                            {isSoldOut
                              ? "Sold Out"
                              : isSelected
                                ? "Selected"
                                : "Select Ticket"}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {selectedTicketData && (
                    <div className="border-t border-slate-100 mt-6 pt-5">
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Ticket Quantity
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={bookingLoading || Number(quantity) <= 1}
                          onClick={() =>
                            setQuantity((q) => Math.max(1, Number(q) - 1))
                          }
                          className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </button>

                        <input
                          type="number"
                          min="1"
                          max={selectedTicketData.available_quantity}
                          value={quantity}
                          disabled={bookingLoading}
                          onChange={(e) => setQuantity(e.target.value)}
                          className="border border-slate-200 rounded-lg px-3 py-2 text-center text-sm font-semibold w-full outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        />

                        <button
                          type="button"
                          disabled={
                            bookingLoading ||
                            Number(quantity) >=
                              selectedTicketData.available_quantity
                          }
                          onClick={() =>
                            setQuantity((q) =>
                              Math.min(
                                selectedTicketData.available_quantity,
                                Number(q) + 1
                              )
                            )
                          }
                          className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 mt-5 space-y-2.5">
                        <h3 className="text-sm font-semibold text-slate-900">
                          Order Summary
                        </h3>

                        <div className="flex justify-between text-xs text-slate-600">
                          <span>Ticket Type</span>
                          <span className="font-medium text-slate-900">
                            {selectedTicketData.name}
                          </span>
                        </div>

                        <div className="flex justify-between text-xs text-slate-600">
                          <span>Price per ticket</span>
                          <span className="text-slate-900">
                            ₹{Number(selectedTicketData.price).toFixed(2)}
                          </span>
                        </div>

                        <div className="flex justify-between text-xs text-slate-600">
                          <span>Quantity</span>
                          <span className="text-slate-900">{quantity || 0}</span>
                        </div>

                        <div className="border-t border-slate-200 pt-2.5 flex justify-between items-center">
                          <span className="text-sm font-semibold text-slate-900">
                            Total Amount
                          </span>

                          <strong className="text-lg font-bold text-indigo-600">
                            ₹{totalAmount.toFixed(2)}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleReviewBooking}
                        disabled={bookingLoading}
                        className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl mt-5 hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20 disabled:opacity-50"
                      >
                        Review Booking
                      </button>
                    </div>
                  )}

                  {bookingMessage && (
                    <div
                      className={`mt-4 p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                        bookingMessage.includes("successful")
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                      }`}
                    >
                      {bookingMessage.includes("successful") ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0" />
                      )}
                      <span>{bookingMessage}</span>
                    </div>
                  )}

                  {!isAuthenticated && (
                    <p className="text-xs text-slate-500 mt-4 text-center">
                      Please{" "}
                      <Link
                        to="/login"
                        className="text-indigo-600 font-semibold hover:underline"
                      >
                        log in
                      </Link>{" "}
                      to book tickets.
                    </p>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      {showConfirmation && canBook && selectedTicketData && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            ref={modalRef}
            className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Confirm Your Booking
                  </h2>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Review your booking details before confirming.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={bookingLoading}
                onClick={() => setShowConfirmation(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 mt-5 space-y-3">
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Event
                </p>
                <p className="font-semibold text-sm text-slate-900 mt-0.5">
                  {event.name}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Ticket Type
                </p>
                <p className="font-semibold text-sm text-slate-900 mt-0.5">
                  {selectedTicketData.name}
                </p>
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>Price per ticket</span>
                <span className="font-medium text-slate-900">
                  ₹{Number(selectedTicketData.price).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>Quantity</span>
                <span className="font-medium text-slate-900">{quantity}</span>
              </div>

              <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                <span className="text-sm font-bold text-slate-900">
                  Total Amount
                </span>
                <span className="text-xl font-bold text-indigo-600">
                  ₹{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                disabled={bookingLoading}
                onClick={() => setShowConfirmation(false)}
                className="flex-1 border border-slate-200 bg-white rounded-xl py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Go Back
              </button>

              <button
                type="button"
                disabled={bookingLoading}
                onClick={handleBooking}
                className="flex-1 bg-indigo-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20 disabled:opacity-50"
              >
                {bookingLoading ? "Booking..." : "Confirm & Book"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;
