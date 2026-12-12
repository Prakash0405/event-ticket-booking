import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";

const categories = [
  { value: "MUSIC", label: "Music" },
  { value: "SPORTS", label: "Sports" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "OTHER", label: "Other" },
];

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    venue: "",
    category: "MUSIC",
    description: "",
    date: "",
  });

  const [ticketTypes, setTicketTypes] = useState([]);

  const [currentPoster, setCurrentPoster] = useState(null);
  const [currentBanner, setCurrentBanner] = useState(null);

  const [poster, setPoster] = useState(null);
  const [banner, setBanner] = useState(null);

  const [posterPreview, setPosterPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);

  const [removePoster, setRemovePoster] = useState(false);
  const [removeBanner, setRemoveBanner] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`events/${id}/`, {
          signal: controller.signal,
        });

        const event = response.data;

        const localDate = new Date(event.date);
        const timezoneOffset = localDate.getTimezoneOffset() * 60000;

        const formattedDate = new Date(
          localDate.getTime() - timezoneOffset
        )
          .toISOString()
          .slice(0, 16);

        setFormData({
          name: event.name || "",
          venue: event.venue || "",
          category: event.category || "MUSIC",
          description: event.description || "",
          date: formattedDate,
        });

        setCurrentPoster(event.poster_image || null);
        setCurrentBanner(event.banner_image || null);

        setTicketTypes(
          (event.ticket_types || []).map((ticket) => ({
            id: ticket.id,
            name: ticket.name,
            price: ticket.price,
            total_quantity: ticket.total_quantity,
            available_quantity: ticket.available_quantity,
          }))
        );
      } catch (err) {
        if (
          err.name !== "CanceledError" &&
          err.code !== "ERR_CANCELED"
        ) {
          setError(
            err.response?.data?.detail ||
              "Unable to load event details."
          );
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleTicketChange = (index, field, value) => {
    setTicketTypes((previous) =>
      previous.map((ticket, i) =>
        i === index
          ? { ...ticket, [field]: value }
          : ticket
      )
    );
  };

  const handleImageChange = (e, type) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setError("");

    const previewUrl = URL.createObjectURL(file);

    if (type === "poster") {
      if (posterPreview) URL.revokeObjectURL(posterPreview);

      setPoster(file);
      setPosterPreview(previewUrl);
      setRemovePoster(false);
    } else {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);

      setBanner(file);
      setBannerPreview(previewUrl);
      setRemoveBanner(false);
    }
  };

  const handleRemoveImage = (type) => {
    if (type === "poster") {
      if (posterPreview) URL.revokeObjectURL(posterPreview);

      setPoster(null);
      setPosterPreview(null);
      setRemovePoster(true);
    } else {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);

      setBanner(null);
      setBannerPreview(null);
      setRemoveBanner(true);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Event name is required.";
    }

    if (!formData.venue.trim()) {
      errors.venue = "Venue is required.";
    }

    if (!formData.date) {
      errors.date = "Event date and time are required.";
    } else if (new Date(formData.date) <= new Date()) {
      errors.date = "Event date must be in the future.";
    }

    if (ticketTypes.length === 0) {
      errors.ticket_types = "At least one ticket type is required.";
    }

    ticketTypes.forEach((ticket, index) => {
      const price = Number(ticket.price);
      const total = Number(ticket.total_quantity);

      if (!Number.isFinite(price) || price <= 0) {
        errors[`ticket_price_${index}`] =
          `${ticket.name} price must be greater than zero.`;
      }

      if (!Number.isInteger(total) || total <= 0) {
        errors[`ticket_quantity_${index}`] =
          `${ticket.name} quantity must be a positive integer.`;
      }
    });

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const getErrorMessage = (data) => {
    if (!data) return "Unable to update event.";

    if (typeof data === "string") return data;

    if (data.detail) return data.detail;
    if (data.error) return data.error;

    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(" ")
          : typeof messages === "object"
            ? JSON.stringify(messages)
            : String(messages);

        return `${field}: ${message}`;
      })
      .join(" | ");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setFieldErrors({});

    if (!validateForm()) return;

    const payload = new FormData();

    payload.append("name", formData.name.trim());
    payload.append("venue", formData.venue.trim());
    payload.append("category", formData.category);
    payload.append("description", formData.description.trim());
    payload.append("date", new Date(formData.date).toISOString());

    payload.append(
      "ticket_types",
      JSON.stringify(
        ticketTypes.map((ticket) => ({
          name: ticket.name,
          price: Number(ticket.price),
          total_quantity: Number(ticket.total_quantity),
        }))
      )
    );

    if (poster) {
      payload.append("poster_image", poster);
    } else if (removePoster) {
      payload.append("poster_image", "");
    }

    if (banner) {
      payload.append("banner_image", banner);
    } else if (removeBanner) {
      payload.append("banner_image", "");
    }

    try {
      setSaving(true);

      await api.patch(`events/${id}/update/`, payload);

      alert("Event updated successfully!");
      navigate(`/admin/events/${id}`);
    } catch (err) {
      setError(getErrorMessage(err.response?.data));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16 text-gray-500">
        Loading event details...
      </div>
    );
  }

  if (error && !formData.name) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm">
        <p className="text-red-600 mb-5">{error}</p>

        <Link
          to="/admin/events"
          className="text-blue-600 hover:underline"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Edit Event
          </h1>

          <p className="text-gray-500 mt-2">
            Update event information, images, ticket prices and quantities.
          </p>
        </div>

        <Link
          to={`/admin/events/${id}`}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
        >
          Back to Event
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8"
      >
        {/* Event Information */}
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Event Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Event Name *
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              maxLength={200}
              className="w-full border border-gray-300 rounded-lg px-4 py-3"
            />

            {fieldErrors.name && (
              <p className="text-red-600 text-sm mt-1">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Venue *
            </label>

            <input
              type="text"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              required
              maxLength={255}
              className="w-full border border-gray-300 rounded-lg px-4 py-3"
            />

            {fieldErrors.venue && (
              <p className="text-red-600 text-sm mt-1">
                {fieldErrors.venue}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white"
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Event Date and Time *
            </label>

            <input
              type="datetime-local"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3"
            />

            {fieldErrors.date && (
              <p className="text-red-600 text-sm mt-1">
                {fieldErrors.date}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={5}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 resize-y"
          />
        </div>

        {/* Event Images */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Event Images
          </h2>

          <p className="text-sm text-gray-500 mb-6">
            Replace or remove the existing poster and banner.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Poster */}
            <div>
              <h3 className="font-medium text-gray-800 mb-3">
                Event Poster
              </h3>

              <div className="w-48 h-64 mx-auto rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <DefaultImage
                  src={
                    removePoster
                      ? null
                      : posterPreview || currentPoster
                  }
                  type="poster"
                  alt="Event poster"
                  className="w-full h-full object-cover"
                />
              </div>

              <label className="block text-sm font-medium text-gray-700 mt-4 mb-2">
                Choose New Poster
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageChange(e, "poster")}
                className="w-full text-sm"
              />

              {(currentPoster || poster) && !removePoster && (
                <button
                  type="button"
                  onClick={() => handleRemoveImage("poster")}
                  className="mt-3 text-sm text-red-600 hover:underline"
                >
                  Remove Poster
                </button>
              )}

              {removePoster && (
                <button
                  type="button"
                  onClick={() => setRemovePoster(false)}
                  className="mt-3 text-sm text-blue-600 hover:underline"
                >
                  Undo Remove
                </button>
              )}
            </div>

            {/* Banner */}
            <div>
              <h3 className="font-medium text-gray-800 mb-3">
                Event Banner
              </h3>

              <div className="w-full aspect-[16/9] rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <DefaultImage
                  src={
                    removeBanner
                      ? null
                      : bannerPreview || currentBanner
                  }
                  type="banner"
                  alt="Event banner"
                  className="w-full h-full object-cover"
                />
              </div>

              <label className="block text-sm font-medium text-gray-700 mt-4 mb-2">
                Choose New Banner
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageChange(e, "banner")}
                className="w-full text-sm"
              />

              {(currentBanner || banner) && !removeBanner && (
                <button
                  type="button"
                  onClick={() => handleRemoveImage("banner")}
                  className="mt-3 text-sm text-red-600 hover:underline"
                >
                  Remove Banner
                </button>
              )}

              {removeBanner && (
                <button
                  type="button"
                  onClick={() => setRemoveBanner(false)}
                  className="mt-3 text-sm text-blue-600 hover:underline"
                >
                  Undo Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Ticket Types */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Ticket Types and Pricing
          </h2>

          {fieldErrors.ticket_types && (
            <p className="text-red-600 text-sm mb-4">
              {fieldErrors.ticket_types}
            </p>
          )}

          <div className="space-y-5">
            {ticketTypes.map((ticket, index) => (
              <div
                key={ticket.id || ticket.name}
                className="border border-gray-200 rounded-lg p-5"
              >
                <h3 className="font-semibold text-gray-800 mb-4">
                  {ticket.name}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price
                    </label>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={ticket.price}
                      onChange={(e) =>
                        handleTicketChange(index, "price", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-3"
                    />

                    {fieldErrors[`ticket_price_${index}`] && (
                      <p className="text-red-600 text-sm mt-1">
                        {fieldErrors[`ticket_price_${index}`]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Total Quantity
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={ticket.total_quantity}
                      onChange={(e) =>
                        handleTicketChange(
                          index,
                          "total_quantity",
                          e.target.value
                        )
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-3"
                    />

                    {fieldErrors[`ticket_quantity_${index}`] && (
                      <p className="text-red-600 text-sm mt-1">
                        {fieldErrors[`ticket_quantity_${index}`]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currently Available
                    </label>

                    <input
                      type="number"
                      value={ticket.available_quantity}
                      readOnly
                      className="w-full border border-gray-200 bg-gray-100 rounded-lg px-4 py-3"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Available ticket quantities are recalculated by the backend.
            Existing confirmed bookings are preserved.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3 mt-8">
          <Link
            to={`/admin/events/${id}`}
            className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-lg bg-blue-700 text-white font-medium hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditEvent;
