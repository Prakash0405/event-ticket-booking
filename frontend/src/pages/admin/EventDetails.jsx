import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, PenSquare } from "lucide-react";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";
import Badge from "../../components/ui/Badge";
import { Skeleton } from "../../components/ui/Skeleton";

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
    return (
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-[520px] w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="bg-white border border-red-200 rounded-2xl p-6">
          <p className="text-red-600 text-sm font-medium mb-4">
            {error || "Event not found."}
          </p>

          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const statusVariants = {
    DRAFT: "warning",
    PUBLISHED: "success",
    CANCELLED: "danger",
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Event Details
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            View event information and ticket inventory
          </p>
        </div>

        <Link
          to="/admin/events"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs p-6 md:p-8">
        {/* Event Header */}
        <div className="flex flex-wrap justify-between items-start gap-4 pb-6 border-b border-slate-100">
          <div>
            <Badge variant="primary">{event.category}</Badge>

            <h2 className="text-2xl font-bold text-slate-900 mt-3 tracking-tight">
              {event.name}
            </h2>
          </div>

          <Badge variant={statusVariants[event.status] || "default"}>
            {event.status}
          </Badge>
        </div>

        {/* Poster and Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              Event Poster
            </h3>

            <div className="aspect-[3/4] max-w-xs bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
              <DefaultImage
                src={event.poster_image}
                type="poster"
                alt={`${event.name} poster`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              Event Banner
            </h3>

            <div className="aspect-video bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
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
        <div className="mt-8 border-t border-slate-100 pt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">
            Event Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-medium text-slate-500">Event ID</p>
              <p className="font-semibold text-slate-900 mt-1">#{event.id}</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-medium text-slate-500">Venue</p>
              <p className="font-semibold text-slate-900 mt-1">{event.venue}</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-medium text-slate-500">
                Date and Time
              </p>
              <p className="font-semibold text-slate-900 mt-1">
                {new Date(event.date).toLocaleString()}
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-medium text-slate-500">Category</p>
              <p className="font-semibold text-slate-900 mt-1">
                {event.category}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Description
            </p>
            <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-4 border border-slate-100 whitespace-pre-line leading-relaxed">
              {event.description || "No description available."}
            </p>
          </div>
        </div>

        {/* Artists */}
        <div className="mt-8 border-t border-slate-100 pt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Artists</h3>

          {event.artists?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {event.artists.map((artist) => (
                <div
                  key={artist.id}
                  className="border border-slate-200 rounded-xl p-3.5 flex items-center gap-3.5 bg-slate-50/50"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border border-slate-200">
                    <DefaultImage
                      src={artist.image}
                      type="artist"
                      alt={artist.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <h4 className="font-semibold text-sm text-slate-900 truncate">
                    {artist.name}
                  </h4>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No artists have been added to this event.
            </p>
          )}
        </div>

        {/* Gallery */}
        <div className="mt-8 border-t border-slate-100 pt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">
            Event Gallery
          </h3>

          {event.gallery_images?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {event.gallery_images.map((image) => (
                <div
                  key={image.id}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50"
                >
                  <div className="aspect-[4/3] bg-slate-100">
                    <DefaultImage
                      src={image.image}
                      type="banner"
                      alt={image.caption || "Event gallery image"}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-3 bg-white border-t border-slate-100">
                    <p className="text-xs text-slate-600">
                      {image.caption || "No caption"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No gallery images have been uploaded yet.
            </p>
          )}
        </div>

        {/* Tickets */}
        <div className="mt-8 border-t border-slate-100 pt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">
            Ticket Types
          </h3>

          {event.ticket_types?.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                    <th className="px-4 py-3 font-semibold">Ticket</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Total Quantity</th>
                    <th className="px-4 py-3 font-semibold">Available</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {event.ticket_types.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {ticket.name}
                      </td>

                      <td className="px-4 py-3 text-slate-700">
                        ₹{ticket.price}
                      </td>

                      <td className="px-4 py-3 text-slate-700">
                        {ticket.total_quantity}
                      </td>

                      <td className="px-4 py-3 font-medium text-emerald-600">
                        {ticket.available_quantity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No ticket types available.
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-8 border-t border-slate-100 pt-6">
          {event.status !== "CANCELLED" && (
            <Link
              to={`/admin/events/${event.id}/edit`}
              className="inline-flex items-center gap-2 bg-amber-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors shadow-xs"
            >
              <PenSquare className="h-4 w-4" />
              <span>Edit Event</span>
            </Link>
          )}

          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors"
          >
            Back to Events
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminEventDetails;
