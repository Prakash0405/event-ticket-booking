import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import DefaultImage from "../../components/common/DefaultImage";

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
      <p className="text-center py-20 text-gray-500">
        Loading event...
      </p>
    );
  }

  if (error || !event) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600 mb-4">
          {error || "Event not found."}
        </p>

        <Link to="/events" className="text-blue-600 hover:underline">
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Back Navigation */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <Link
          to="/events"
          className="text-gray-600 hover:text-blue-700 font-medium"
        >
          ← Back to Events
        </Link>
      </div>

      {/* Event Banner */}
      <section className="max-w-7xl mx-auto px-4 mt-5">
        <div className="relative w-full h-64 sm:h-80 md:h-[430px] rounded-2xl overflow-hidden bg-gray-200">
          <DefaultImage
            src={event.banner_image}
            type="banner"
            alt={`${event.name} banner`}
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 text-white">
            <span className="inline-block bg-red-600 px-3 py-1 rounded-md text-sm font-semibold mb-3">
              {event.category}
            </span>

            <h1 className="text-3xl md:text-5xl font-bold mb-3">
              {event.name}
            </h1>

            <p className="text-gray-200 text-sm md:text-base">
              {event.venue}
            </p>

            <p className="text-gray-200 mt-2 text-sm md:text-base">
              {new Date(event.date).toLocaleString()}
            </p>

            {isCancelled && (
              <span className="inline-block mt-3 bg-red-700 text-white px-4 py-2 rounded-lg font-bold">
                EVENT CANCELLED
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Event Overview */}
            <section className="bg-white rounded-xl border p-5 md:p-7">
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="w-full sm:w-40 flex-shrink-0">
                  <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gray-100">
                    <DefaultImage
                      src={event.poster_image}
                      type="poster"
                      alt={`${event.name} poster`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex-1">
                  <span className="text-sm font-semibold text-blue-700">
                    {event.category}
                  </span>

                  <h2 className="text-2xl font-bold text-gray-900 mt-2">
                    {event.name}
                  </h2>

                  <div className="mt-5 space-y-3 text-gray-600">
                    <p>
                      <strong className="text-gray-800">Venue:</strong>{" "}
                      {event.venue}
                    </p>

                    <p>
                      <strong className="text-gray-800">Date:</strong>{" "}
                      {new Date(event.date).toLocaleString()}
                    </p>

                    <p>
                      <strong className="text-gray-800">Status:</strong>{" "}
                      <span className={
                        isCancelled ? "text-red-600 font-semibold" : "text-green-600 font-semibold"
                      }>
                        {event.status}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* About Event */}
            <section className="bg-white rounded-xl border p-5 md:p-7">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                About the Event
              </h2>

              <p className="text-gray-600 leading-7 whitespace-pre-line">
                {event.description || "Event description coming soon."}
              </p>
            </section>

            {/* Artists */}
            <section className="bg-white rounded-xl border p-5 md:p-7">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Artists
              </h2>

              <p className="text-gray-500 text-sm mb-6">
                Meet the artists performing at this event.
              </p>

              {event.artists?.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                  {event.artists.map((artist) => (
                    <div key={artist.id} className="text-center">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full overflow-hidden bg-gray-100 border">
                        <DefaultImage
                          src={artist.image}
                          type="artist"
                          alt={artist.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <h3 className="font-semibold text-gray-800 mt-3">
                        {artist.name}
                      </h3>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">
                  Artist information will be announced soon.
                </p>
              )}
            </section>

            {/* Event Gallery */}
            <section className="bg-white rounded-xl border p-5 md:p-7">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Event Gallery
              </h2>

              <p className="text-gray-500 text-sm mb-6">
                Photos from the event.
              </p>

              {event.gallery_images?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {event.gallery_images.map((image) => (
                    <div
                      key={image.id}
                      className="rounded-xl overflow-hidden bg-gray-100"
                    >
                      <div className="aspect-[4/3]">
                        <DefaultImage
                          src={image.image}
                          type="banner"
                          alt={image.caption || "Event photo"}
                          className="w-full h-full object-cover hover:scale-105 transition duration-300"
                        />
                      </div>

                      {image.caption && (
                        <p className="p-3 text-sm text-gray-600">
                          {image.caption}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">
                  Event photos will be available soon.
                </p>
              )}
            </section>
          </div>

          {/* Ticket Booking Panel */}
          <aside>
            <div className="bg-white rounded-xl border shadow-sm p-5 md:p-6 lg:sticky lg:top-24">

              {isCancelled ? (
                <div className="text-center py-6">
                  <h2 className="text-2xl font-bold text-red-600 mb-3">
                    Event Cancelled
                  </h2>
                  <p className="text-gray-600">
                    This event has been cancelled. Ticket booking is no longer available.
                  </p>
                </div>
              ) : eventStatus !== "PUBLISHED" ? (
                <div className="text-center py-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-3">
                    Booking Unavailable
                  </h2>
                  <p className="text-gray-600">
                    Tickets are not available for this event.
                  </p>
                </div>
              ) : isAdmin ? (
                <div className="text-center py-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">
                    Guest View
                  </h2>
                  <p className="text-gray-600">
                    You are viewing the website as a guest. Admin accounts cannot book tickets.
                  </p>
                  <Link
                    to="/admin"
                    className="inline-block mt-5 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                  >
                    Back to Admin Dashboard
                  </Link>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Book Tickets
                  </h2>

                  <p className="text-sm text-gray-500 mb-6">
                    Choose your preferred ticket type.
                  </p>

                  <div className="space-y-4">
                    {event.ticket_types?.map((ticket) => (
                      <div
                        key={ticket.id}
                        className={`border rounded-xl p-4 transition ${
                          selectedTicket === String(ticket.id)
                            ? "border-blue-600 bg-blue-50"
                            : "border-gray-200"
                        }`}
                      >
                        <div className="flex justify-between items-center gap-3">
                          <h3 className="font-bold text-gray-900">
                            {ticket.name}
                          </h3>

                          <span className="text-lg font-bold text-blue-700">
                            ₹{ticket.price}
                          </span>
                        </div>

                        <p className="text-sm text-gray-500 mt-2">
                          {ticket.available_quantity > 0
                            ? `${ticket.available_quantity} tickets available`
                            : "Sold Out"}
                        </p>

                        <button
                          type="button"
                          disabled={ticket.available_quantity === 0 || bookingLoading}
                          onClick={() => handleTicketChange(ticket.id)}
                          className={`w-full py-2 rounded-lg mt-4 font-semibold transition ${
                            selectedTicket === String(ticket.id)
                              ? "bg-blue-700 text-white"
                              : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                          } disabled:opacity-50`}
                        >
                          {ticket.available_quantity === 0
                            ? "Sold Out"
                            : selectedTicket === String(ticket.id)
                              ? "Selected"
                              : "Select Ticket"}
                        </button>
                      </div>
                    ))}
                  </div>

                  {selectedTicketData && (
                    <div className="border-t mt-6 pt-6">
                      <label className="block font-semibold text-gray-800 mb-2">
                        Ticket Quantity
                      </label>

                      <input
                        type="number"
                        min="1"
                        max={selectedTicketData.available_quantity}
                        value={quantity}
                        disabled={bookingLoading}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="border border-gray-300 rounded-lg p-3 w-full"
                      />

                      <div className="bg-gray-50 rounded-xl p-4 mt-5 space-y-3">
                        <h3 className="font-bold text-gray-900">
                          Order Summary
                        </h3>

                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Ticket Type</span>
                          <span className="font-medium text-gray-900">
                            {selectedTicketData.name}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Price per ticket</span>
                          <span className="text-gray-900">
                            ₹{Number(selectedTicketData.price).toFixed(2)}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Quantity</span>
                          <span className="text-gray-900">{quantity || 0}</span>
                        </div>

                        <div className="border-t pt-3 flex justify-between items-center">
                          <span className="font-bold text-gray-900">
                            Total Amount
                          </span>

                          <strong className="text-xl text-red-600">
                            ₹{totalAmount.toFixed(2)}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleReviewBooking}
                        disabled={bookingLoading}
                        className="w-full bg-red-600 text-white font-bold py-3 rounded-lg mt-5 hover:bg-red-700 disabled:opacity-50"
                      >
                        Review Booking
                      </button>
                    </div>
                  )}

                  {bookingMessage && (
                    <p className="mt-5 text-sm font-medium text-blue-700">
                      {bookingMessage}
                    </p>
                  )}

                  {!isAuthenticated && (
                    <p className="text-sm text-gray-500 mt-5">
                      Please{" "}
                      <Link
                        to="/login"
                        className="text-blue-700 font-semibold hover:underline"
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
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Confirm Your Booking
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Please review your booking details before confirming.
            </p>

            <div className="bg-gray-50 rounded-xl p-4 mt-6 space-y-3">
              <div>
                <p className="text-xs text-gray-500">Event</p>
                <p className="font-semibold text-gray-900">
                  {event.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Ticket Type</p>
                <p className="font-semibold text-gray-900">
                  {selectedTicketData.name}
                </p>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Price per ticket</span>
                <span>₹{Number(selectedTicketData.price).toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Quantity</span>
                <span>{quantity}</span>
              </div>

              <div className="border-t pt-3 flex justify-between">
                <span className="font-bold">Total Amount</span>
                <span className="text-xl font-bold text-red-600">
                  ₹{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                disabled={bookingLoading}
                onClick={() => setShowConfirmation(false)}
                className="flex-1 border border-gray-300 rounded-lg py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Go Back
              </button>

              <button
                type="button"
                disabled={bookingLoading}
                onClick={handleBooking}
                className="flex-1 bg-red-600 text-white rounded-lg py-3 font-semibold hover:bg-red-700 disabled:opacity-50"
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
