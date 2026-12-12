import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";

const initialTickets = [
  { name: "REGULAR", price: "", total_quantity: "" },
  { name: "PREMIUM", price: "", total_quantity: "" },
  { name: "VIP", price: "", total_quantity: "" },
];

const categories = [
  { value: "MUSIC", label: "Music" },
  { value: "SPORTS", label: "Sports" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "OTHER", label: "Other" },
];

function CreateEvent() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    venue: "",
    category: "MUSIC",
    description: "",
    date: "",
  });

  const [tickets, setTickets] = useState(initialTickets);

  const [poster, setPoster] = useState(null);
  const [banner, setBanner] = useState(null);

  const [posterPreview, setPosterPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleEventChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (e, imageType) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setError("");

    const previewUrl = URL.createObjectURL(file);

    if (imageType === "poster") {
      if (posterPreview) URL.revokeObjectURL(posterPreview);

      setPoster(file);
      setPosterPreview(previewUrl);
    } else {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);

      setBanner(file);
      setBannerPreview(previewUrl);
    }
  };

  const handleTicketChange = (index, field, value) => {
    setTickets((previous) =>
      previous.map((ticket, ticketIndex) =>
        ticketIndex === index
          ? { ...ticket, [field]: value }
          : ticket
      )
    );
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

    tickets.forEach((ticket, index) => {
      const price = Number(ticket.price);
      const quantity = Number(ticket.total_quantity);

      if (ticket.price === "" || !Number.isFinite(price) || price <= 0) {
        errors[`ticket_${index}_price`] =
          `${ticket.name} ticket price must be greater than zero.`;
      }

      if (
        ticket.total_quantity === "" ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        errors[`ticket_${index}_quantity`] =
          `${ticket.name} quantity must be a positive whole number.`;
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const getErrorMessage = (data) => {
    if (!data) return "Something went wrong. Please try again.";

    if (typeof data === "string") return data;

    if (data.detail) return data.detail;
    if (data.error) return data.error;

    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(" ")
          : typeof messages === "object"
            ? JSON.stringify(messages)
            : messages;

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
        tickets.map((ticket) => ({
          name: ticket.name,
          price: Number(ticket.price),
          total_quantity: Number(ticket.total_quantity),
          available_quantity: Number(ticket.total_quantity),
        }))
      )
    );

    if (poster) {
      payload.append("poster_image", poster);
    }

    if (banner) {
      payload.append("banner_image", banner);
    }

    try {
      setLoading(true);

      await api.post("events/create/", payload);

      alert("Event created successfully!");
      navigate("/admin/events");
    } catch (err) {
      setError(
        getErrorMessage(err.response?.data) ||
          "Unable to create event. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Create Event
          </h1>
          <p className="text-gray-500 mt-2">
            Add a new event, upload images and configure ticket types.
          </p>
        </div>

        <Link
          to="/admin/events"
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
        >
          Back to Events
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Event Information */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Event Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleEventChange}
                placeholder="Enter event name"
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
                onChange={handleEventChange}
                placeholder="Enter event venue"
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
                onChange={handleEventChange}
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
                onChange={handleEventChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3"
              />
              {fieldErrors.date && (
                <p className="text-red-600 text-sm mt-1">
                  {fieldErrors.date}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleEventChange}
                rows={4}
                placeholder="Describe your event..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3"
              />
            </div>
          </div>
        </section>

        {/* Event Images */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Event Images
          </h2>

          <p className="text-sm text-gray-500 mb-6">
            Upload a poster for event cards and a banner for the event details page.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Poster */}
            <div>
              <h3 className="font-medium text-gray-800 mb-3">
                Event Poster
              </h3>

              <div className="w-48 h-64 mx-auto rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <DefaultImage
                  src={posterPreview}
                  type="poster"
                  alt="Event poster preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <label className="block text-sm font-medium text-gray-700 mt-4 mb-2">
                Upload Portrait Poster
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageChange(e, "poster")}
                className="w-full text-sm"
              />

              <p className="text-xs text-gray-500 mt-2">
                Recommended ratio: 5:7 (portrait).
              </p>
            </div>

            {/* Banner */}
            <div>
              <h3 className="font-medium text-gray-800 mb-3">
                Event Banner
              </h3>

              <div className="w-full aspect-[16/9] rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <DefaultImage
                  src={bannerPreview}
                  type="banner"
                  alt="Event banner preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <label className="block text-sm font-medium text-gray-700 mt-4 mb-2">
                Upload Landscape Banner
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageChange(e, "banner")}
                className="w-full text-sm"
              />

              <p className="text-xs text-gray-500 mt-2">
                Recommended ratio: 16:9 (landscape).
              </p>
            </div>
          </div>
        </section>

        {/* Ticket Information */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Ticket Configuration
          </h2>

          <p className="text-sm text-gray-500 mb-6">
            Set the price and available quantity for each ticket type.
          </p>

          <div className="space-y-5">
            {tickets.map((ticket, index) => (
              <div
                key={ticket.name}
                className="border border-gray-200 rounded-lg p-5"
              >
                <h3 className="font-semibold text-gray-800 mb-4">
                  {ticket.name.charAt(0) +
                    ticket.name.slice(1).toLowerCase()}{" "}
                  Tickets
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price *
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={ticket.price}
                      onChange={(e) =>
                        handleTicketChange(index, "price", e.target.value)
                      }
                      placeholder="Enter ticket price"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3"
                    />
                    {fieldErrors[`ticket_${index}_price`] && (
                      <p className="text-red-600 text-sm mt-1">
                        {fieldErrors[`ticket_${index}_price`]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantity *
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
                      placeholder="Enter ticket quantity"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3"
                    />
                    {fieldErrors[`ticket_${index}_quantity`] && (
                      <p className="text-red-600 text-sm mt-1">
                        {fieldErrors[`ticket_${index}_quantity`]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3">
          <Link
            to="/admin/events"
            className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-lg bg-blue-700 text-white font-medium hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Event..." : "Create Event"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateEvent;
