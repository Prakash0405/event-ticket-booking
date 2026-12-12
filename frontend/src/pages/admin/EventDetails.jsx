import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";

function AdminEventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvent = async () => {
      try {
        const response = await api.get(`events/admin/${id}/`, {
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

        <Link
          to="/admin/events"
          className="text-blue-600 underline"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  const statusStyles = {
    DRAFT: "bg-gray-100 text-gray-700",
    PUBLISHED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Event Details
          </h1>

          <p className="text-gray-500 mt-2">
            View event information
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
        {/* Event Header */}
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <span className="text-sm font-semibold text-blue-600">
              {event.category}
            </span>

            <h2 className="text-2xl font-bold mt-2">
              {event.name}
            </h2>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${
              statusStyles[event.status] ||
              "bg-gray-100 text-gray-700"
            }`}
          >
            {event.status}
          </span>
        </div>

        {/* Poster and Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div>
            <h3 className="font-semibold mb-3">Event Poster</h3>

            <div className="aspect-[3/4] max-w-sm bg-gray-100 rounded-xl overflow-hidden">
              <DefaultImage
                src={event.poster_image}
                type="poster"
                alt={`${event.name} poster`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Event Banner</h3>

            <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden">
              <DefaultImage
                src={event.banner_image}
                type="banner"
                alt={`${event.name} banner`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="mt-8 border-t pt-8">
          <h3 className="text-xl font-bold mb-5">
            Event Information
          </h3>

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
            <p className="text-gray-700 whitespace-pre-line">
              {event.description || "No description available."}
            </p>
          </div>
        </div>

        {/* Artists */}
        <div className="mt-10 border-t pt-8">
          <h3 className="text-xl font-bold mb-5">Artists</h3>

          {event.artists?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {event.artists.map((artist) => (
                <div
                  key={artist.id}
                  className="border rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                    <DefaultImage
                      src={artist.image}
                      type="artist"
                      alt={artist.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <h4 className="font-semibold text-gray-800">
                    {artist.name}
                  </h4>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              No artists have been added to this event.
            </p>
          )}
        </div>

        {/* Gallery */}
        <div className="mt-10 border-t pt-8">
          <h3 className="text-xl font-bold mb-5">
            Event Gallery
          </h3>

          {event.gallery_images?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {event.gallery_images.map((image) => (
                <div
                  key={image.id}
                  className="border rounded-xl overflow-hidden"
                >
                  <div className="aspect-[4/3] bg-gray-100">
                    <DefaultImage
                      src={image.image}
                      type="banner"
                      alt={image.caption || "Event gallery image"}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4">
                    <p className="text-sm text-gray-700">
                      {image.caption || "No caption"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              No gallery images have been uploaded yet.
            </p>
          )}
        </div>

        {/* Tickets */}
        <div className="mt-10 border-t pt-8">
          <h3 className="text-xl font-bold mb-5">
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

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-10 border-t pt-6">
          {event.status !== "CANCELLED" && (
            <Link
              to={`/admin/events/${event.id}/edit`}
              className="bg-amber-500 text-white px-5 py-2 rounded-lg hover:bg-amber-600"
            >
              Edit Event
            </Link>
          )}

          <Link
            to="/admin/events"
            className="bg-gray-200 text-gray-800 px-5 py-2 rounded-lg hover:bg-gray-300"
          >
            Back to Events
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminEventDetails;
