import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTicket, setSelectedTicket] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Fetch event details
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

    return () => {
      controller.abort();
    };
  }, [id]);

  // Handle ticket selection
  const handleTicketChange = (ticketId) => {
    setSelectedTicket(String(ticketId));
    setQuantity(1);
    setBookingMessage("");
  };

  // Handle booking
  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const selectedTicketData = event.ticket_types?.find(
      (ticket) => String(ticket.id) === selectedTicket
    );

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

    const controller = new AbortController();

    setBookingLoading(true);
    setBookingMessage("");

    try {
      await api.post(
        "bookings/",
        {
          ticket_type: Number(selectedTicket),
          quantity: requestedQuantity,
        },
        {
          signal: controller.signal,
        }
      );

      setBookingMessage("Booking successful!");

      // Refresh event inventory after booking
      const response = await api.get(`events/${id}/`, {
        signal: controller.signal,
      });

      setEvent(response.data);
      setSelectedTicket("");
      setQuantity(1);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setBookingMessage(
          err.response?.data?.error ||
            "Booking failed. Please try again."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setBookingLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <p className="text-center py-16">Loading event...</p>
    );
  }

  if (error) {
    return (
      <p className="text-center text-red-600 py-16">
        {error}
      </p>
    );
  }

  if (!event) {
    return (
      <p className="text-center py-16">Event not found.</p>
    );
  }

  const selectedTicketData = event.ticket_types?.find(
    (ticket) => String(ticket.id) === selectedTicket
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <Link
        to="/events"
        className="text-blue-600 hover:underline"
      >
        ← Back to Events
      </Link>

      <div className="bg-white border rounded-xl shadow-sm p-8 mt-6">
        <span className="text-blue-600 font-semibold">
          {event.category}
        </span>

        <h1 className="text-3xl font-bold mt-3 mb-4">
          {event.name}
        </h1>

        <p className="text-gray-600 mb-3">
          <strong>Venue:</strong> {event.venue}
        </p>

        <p className="text-gray-600 mb-3">
          <strong>Date:</strong>{" "}
          {new Date(event.date).toLocaleString()}
        </p>

        <p className="text-gray-700 mb-8">
          {event.description}
        </p>

        <h2 className="text-2xl font-bold mb-5">
          Available Tickets
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {event.ticket_types?.map((ticket) => (
            <div
              key={ticket.id}
              className={`border rounded-lg p-5 ${
                selectedTicket === String(ticket.id)
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200"
              }`}
            >
              <h3 className="font-bold text-lg">
                {ticket.name}
              </h3>

              <p className="text-blue-600 text-xl font-bold mt-2">
                ₹{ticket.price}
              </p>

              <p className="text-gray-500 text-sm mt-2">
                Available: {ticket.available_quantity}
              </p>

              <button
                type="button"
                disabled={
                  ticket.available_quantity === 0 ||
                  bookingLoading
                }
                onClick={() => handleTicketChange(ticket.id)}
                className={`w-full py-2 rounded-lg mt-4 ${
                  selectedTicket === String(ticket.id)
                    ? "bg-blue-700 text-white"
                    : "bg-blue-100 text-blue-700"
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
          <div className="mt-8 border-t pt-6">
            <label className="block font-semibold mb-2">
              Ticket Quantity
            </label>

            <input
              type="number"
              min="1"
              max={selectedTicketData.available_quantity}
              value={quantity}
              disabled={bookingLoading}
              onChange={(e) => setQuantity(e.target.value)}
              className="border rounded-lg p-3 w-full max-w-xs"
            />

            <p className="text-gray-600 mt-3">
              Total Price:{" "}
              <strong>
                ₹
                {(
                  Number(selectedTicketData.price) *
                  Number(quantity || 0)
                ).toFixed(2)}
              </strong>
            </p>

            <button
              type="button"
              onClick={handleBooking}
              disabled={bookingLoading}
              className="block bg-blue-600 text-white px-8 py-3 rounded-lg mt-5 hover:bg-blue-700 disabled:opacity-50"
            >
              {bookingLoading
                ? "Booking..."
                : "Confirm Booking"}
            </button>
          </div>
        )}

        {bookingMessage && (
          <p className="mt-5 text-blue-700 font-medium">
            {bookingMessage}
          </p>
        )}

        {!isAuthenticated && (
          <p className="text-gray-500 mt-5">
            Please log in to book tickets.
          </p>
        )}
      </div>
    </div>
  );
}

export default EventDetails;
