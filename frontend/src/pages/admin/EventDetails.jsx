
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

function AdminEventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvent = async () => {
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

  if (loading) {
    return <p className="p-8">Loading event details...</p>;
  }

  if (error || !event) {
    return (
      <div className="p-8">
        <p className="text-red-600">
          {error || "Event not found."}
        </p>
        <Link to="/admin/events" className="text-blue-600 underline">
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Event Details
          </h1>
          <p className="text-gray-500 mt-2">
            Admin event management
          </p>
        </div>

        <Link
          to="/admin/events"
          className="text-blue-600 hover:underline"
        >
          Back to Events
        </Link>
      </div>

      <div className="bg-white border rounded-xl shadow-sm p-6">
        <span className="text-sm font-semibold text-blue-600">
          {event.category}
        </span>

        <h2 className="text-2xl font-bold mt-2 mb-6">
          {event.name}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-500">Event ID</p>
            <p className="font-semibold">{event.id}</p>
          </div>

          <div>
            <p className="text-gray-500">Venue</p>
            <p className="font-semibold">{event.venue}</p>
          </div>

          <div>
            <p className="text-gray-500">Date and Time</p>
            <p className="font-semibold">
              {new Date(event.date).toLocaleString()}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Category</p>
            <p className="font-semibold">{event.category}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-gray-500 mb-2">Description</p>
          <p className="text-gray-700">
            {event.description || "No description available."}
          </p>
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-bold mb-4">
            Ticket Types
          </h3>

          {event.ticket_types?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 border">Ticket</th>
                    <th className="p-3 border">Price</th>
                    <th className="p-3 border">Total Quantity</th>
                    <th className="p-3 border">Available</th>
                  </tr>
                </thead>

                <tbody>
                  {event.ticket_types.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="p-3 border font-medium">
                        {ticket.name}
                      </td>
                      <td className="p-3 border">
                        ₹{ticket.price}
                      </td>
                      <td className="p-3 border">
                        {ticket.total_quantity}
                      </td>
                      <td className="p-3 border">
                        {ticket.available_quantity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">
              No ticket types available.
            </p>
          )}
        </div>

        <div className="flex gap-3 mt-8">
          <Link
            to={`/admin/events/${event.id}/edit`}
            className="bg-amber-500 text-white px-5 py-2 rounded-lg hover:bg-amber-600"
          >
            Edit Event
          </Link>

          <Link
            to="/admin/events"
            className="bg-gray-200 text-gray-800 px-5 py-2 rounded-lg hover:bg-gray-300"
          >
            Back
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminEventDetails;
