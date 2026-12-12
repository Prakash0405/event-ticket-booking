import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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

const steps = ["Event Details", "Artists", "Gallery", "Tickets", "Review"];

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function toDateInput(value) {
  if (!value) return "";

  const date = new Date(value);
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
}

function getImageUrl(image) {
  if (!image) return null;

  if (typeof image === "string") {
    return image;
  }

  return image.url || null;
}

function CreateEvent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const draftId = searchParams.get("draft");

  const [eventId, setEventId] = useState(draftId ? Number(draftId) : null);
  const [currentStep, setCurrentStep] = useState(0);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(Boolean(draftId));
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [publishChoice, setPublishChoice] = useState("DRAFT");

  const [formData, setFormData] = useState({
    name: "",
    venue: "",
    category: "MUSIC",
    description: "",
    date: "",
  });

  const [poster, setPoster] = useState(null);
  const [banner, setBanner] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);

  const [artists, setArtists] = useState([]);
  const [artistName, setArtistName] = useState("");
  const [artistImage, setArtistImage] = useState(null);
  const [artistPreview, setArtistPreview] = useState(null);

  const [gallery, setGallery] = useState([]);
  const [tickets, setTickets] = useState(initialTickets);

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

  // Load an existing draft when Continue is clicked.
  useEffect(() => {
    if (!draftId) {
      setInitialLoading(false);
      return;
    }

    const loadDraft = async () => {
      try {
        setError("");

        const response = await api.get(`events/admin/${draftId}/`);
        const event = response.data;

        if (event.status !== "DRAFT") {
          setError("Only draft events can be continued.");
          return;
        }

        setEventId(event.id);

        setFormData({
          name: event.name || "",
          venue: event.venue || "",
          category: event.category || "MUSIC",
          description: event.description || "",
          date: toDateInput(event.date),
        });

        setPosterPreview(getImageUrl(event.poster_image));
        setBannerPreview(getImageUrl(event.banner_image));

        setCurrentStep(
          Math.min(Math.max(Number(event.wizard_step) || 0, 0), 4)
        );

        if (Array.isArray(event.ticket_types) && event.ticket_types.length) {
          setTickets(
            initialTickets.map((initial) => {
              const saved = event.ticket_types.find(
                (ticket) => ticket.name === initial.name
              );

              return saved
                ? {
                    name: saved.name,
                    price: String(saved.price),
                    total_quantity: String(saved.total_quantity),
                  }
                : initial;
            })
          );
        }

        setArtists(
          (event.artists || []).map((artist) => ({
            id: artist.id,
            name: artist.name,
            image: null,
            preview: getImageUrl(artist.image),
            saved: true,
          }))
        );

        setGallery(
          (event.gallery_images || []).map((image) => ({
            id: image.id,
            file: null,
            caption: image.caption || "",
            preview: getImageUrl(image.image),
            saved: true,
          }))
        );
      } catch (err) {
        setError(
          getErrorMessage(err.response?.data) ||
            "Unable to load this draft."
        );
      } finally {
        setInitialLoading(false);
      }
    };

    loadDraft();
  }, [draftId]);

  // Release only locally-created preview URLs.
  useEffect(() => {
    return () => {
      if (posterPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(posterPreview);
      }

      if (bannerPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(bannerPreview);
      }

      if (artistPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(artistPreview);
      }

      gallery.forEach((item) => {
        if (item.preview?.startsWith("blob:")) {
          URL.revokeObjectURL(item.preview);
        }
      });

      artists.forEach((item) => {
        if (item.preview?.startsWith("blob:")) {
          URL.revokeObjectURL(item.preview);
        }
      });
    };
  }, []);

  const handleEventChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleMainImage = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setError("");

    const preview = URL.createObjectURL(file);

    if (type === "poster") {
      setPoster(file);
      setPosterPreview(preview);
    } else {
      setBanner(file);
      setBannerPreview(preview);
    }

    e.target.value = "";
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

  const handleArtistImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid artist image.");
      e.target.value = "";
      return;
    }

    setArtistImage(file);
    setArtistPreview(URL.createObjectURL(file));
    setError("");
    e.target.value = "";
  };

  const addArtist = () => {
    if (!artistName.trim()) {
      setError("Please enter the artist name.");
      return;
    }

    setArtists((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        name: artistName.trim(),
        image: artistImage,
        preview: artistPreview,
        saved: false,
      },
    ]);

    setArtistName("");
    setArtistImage(null);
    setArtistPreview(null);
    setError("");
  };

  const removeArtist = async (artist) => {
    try {
      if (artist.saved && eventId) {
        await api.delete(`events/${eventId}/artists/${artist.id}/`);
      }

      setArtists((previous) =>
        previous.filter((item) => item.id !== artist.id)
      );
    } catch (err) {
      setError(getErrorMessage(err.response?.data));
    }
  };

  const addGalleryImages = (e) => {
    const files = Array.from(e.target.files || []);

    const validFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length !== files.length) {
      setError("Only image files can be added to the gallery.");
    } else {
      setError("");
    }

    const newImages = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      caption: "",
      preview: URL.createObjectURL(file),
      saved: false,
    }));

    setGallery((previous) => [...previous, ...newImages]);

    e.target.value = "";
  };

  const removeGalleryImage = async (item) => {
    try {
      if (item.saved && eventId) {
        await api.delete(`events/${eventId}/gallery/${item.id}/`);
      }

      setGallery((previous) =>
        previous.filter((image) => image.id !== item.id)
      );
    } catch (err) {
      setError(getErrorMessage(err.response?.data));
    }
  };

  const updateGalleryCaption = (id, caption) => {
    setGallery((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, caption } : item
      )
    );
  };

  const validateEvent = () => {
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

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const validateTickets = () => {
    const errors = {};

    tickets.forEach((ticket, index) => {
      const price = Number(ticket.price);
      const quantity = Number(ticket.total_quantity);

      if (
        ticket.price === "" ||
        !Number.isFinite(price) ||
        price <= 0
      ) {
        errors[`ticket_${index}_price`] =
          `${ticket.name} price must be greater than zero.`;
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

  // Create the draft once, then update the same event on later saves.
  const saveEventDetails = async (stepToSave) => {
    const payload = {
      name: formData.name.trim(),
      venue: formData.venue.trim(),
      category: formData.category,
      description: formData.description.trim(),
      date: new Date(formData.date).toISOString(),
      status: "DRAFT",
      wizard_step: stepToSave,
    };

    let response;

    if (!eventId) {
      response = await api.post("events/create/", payload);
      setEventId(response.data.id);
      return response.data.id;
    }

    await api.patch(`events/${eventId}/update/`, payload);

    return eventId;
  };

  const saveMainImages = async (id) => {
    if (!poster && !banner) return;

    const payload = new FormData();

    if (poster) payload.append("poster_image", poster);
    if (banner) payload.append("banner_image", banner);

    await api.patch(`events/${id}/update/`, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    setPoster(null);
    setBanner(null);
  };

  const saveArtists = async (id) => {
    for (const artist of artists) {
      if (artist.saved) continue;

      const payload = new FormData();
      payload.append("name", artist.name);

      if (artist.image) {
        payload.append("image", artist.image);
      }

      const response = await api.post(
        `events/${id}/artists/`,
        payload,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const savedArtistId = response.data?.id;

      setArtists((previous) =>
        previous.map((item) =>
          item.id === artist.id
            ? {
                ...item,
                id: savedArtistId || item.id,
                image: null,
                saved: true,
              }
            : item
        )
      );

      // If the API does not return an ID, reload the event to
      // obtain the saved artist IDs before another save.
      if (!savedArtistId) {
        const refreshed = await api.get(`events/${id}/`);
        setArtists(
          (refreshed.data.artists || []).map((item) => ({
            id: item.id,
            name: item.name,
            image: null,
            preview: getImageUrl(item.image),
            saved: true,
          }))
        );
        break;
      }
    }
  };

  const saveGallery = async (id) => {
    for (const item of gallery) {
      if (item.saved || !item.file) continue;

      const payload = new FormData();
      payload.append("image", item.file);
      payload.append("caption", item.caption);

      const response = await api.post(
        `events/${id}/gallery/`,
        payload,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const savedImageId = response.data?.id;

      setGallery((previous) =>
        previous.map((image) =>
          image.id === item.id
            ? {
                ...image,
                id: savedImageId || image.id,
                file: null,
                saved: true,
              }
            : image
        )
      );

      if (!savedImageId) {
        const refreshed = await api.get(`events/${id}/`);
        setGallery(
          (refreshed.data.gallery_images || []).map((image) => ({
            id: image.id,
            file: null,
            caption: image.caption || "",
            preview: getImageUrl(image.image),
            saved: true,
          }))
        );
        break;
      }
    }
  };

  const saveTickets = async (id) => {
    const payload = {
      ticket_types: tickets.map((ticket) => ({
        name: ticket.name,
        price: Number(ticket.price),
        total_quantity: Number(ticket.total_quantity),
      })),
    };

    await api.patch(`events/${id}/update/`, payload);
  };

  const saveProgress = async (stepToSave) => {
    if (!validateEvent()) {
      setCurrentStep(0);
      return false;
    }

    setLoading(true);
    setError("");

    try {
      const id = await saveEventDetails(stepToSave);

      await saveMainImages(id);

      if (stepToSave >= 2) {
        await saveArtists(id);
      }

      if (stepToSave >= 3) {
        await saveGallery(id);
      }

      if (stepToSave >= 4) {
        if (!validateTickets()) {
          setCurrentStep(3);
          return false;
        }

        await saveTickets(id);
      }

      return true;
    } catch (err) {
      setError(getErrorMessage(err.response?.data));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const nextStep = async () => {
    setError("");

    if (currentStep === 0 && !validateEvent()) return;

    if (currentStep === 3 && !validateTickets()) return;

    const next = Math.min(currentStep + 1, 4);
    const saved = await saveProgress(next);

    if (saved) {
      setFieldErrors({});
      setCurrentStep(next);
    }
  };

  const previousStep = async () => {
    if (currentStep === 0 || loading) return;

    const previous = Math.max(currentStep - 1, 0);
    const saved = await saveProgress(previous);

    if (saved) {
      setError("");
      setFieldErrors({});
      setCurrentStep(previous);
    }
  };

  const handleSubmit = async () => {
    if (!validateEvent()) {
      setCurrentStep(0);
      return;
    }

    if (!validateTickets()) {
      setCurrentStep(3);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const id = await saveEventDetails(4);

      await saveMainImages(id);
      await saveArtists(id);
      await saveGallery(id);
      await saveTickets(id);

      if (publishChoice === "PUBLISHED") {
        await api.patch(`events/${id}/update/`, {
          status: "PUBLISHED",
          wizard_step: 4,
        });
      }

      alert(
        publishChoice === "PUBLISHED"
          ? "Event published successfully!"
          : "Event saved as draft successfully!"
      );

      navigate("/admin/events");
    } catch (err) {
      setError(getErrorMessage(err.response?.data));
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "Not selected";
    return new Date(value).toLocaleString();
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 text-gray-600">
        Loading event draft...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-7">
      <div className="mx-auto max-w-5xl">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {eventId ? "Continue Event" : "Create Event"}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Follow the steps to create and publish your event.
            </p>
          </div>

          <Link
            to="/admin/events"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            ← Back to Events
          </Link>
        </div>

        {eventId && (
          <p className="mb-4 text-xs font-medium text-gray-500">
            Draft Event ID: #{eventId}
          </p>
        )}

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-gray-700">
              Step {currentStep + 1} of 5
            </p>
            <p className="text-sm font-medium text-blue-700">
              {steps[currentStep]}
            </p>
          </div>

          <div className="mb-4 flex gap-1.5">
            {steps.map((step, index) => (
              <div
                key={step}
                className={`h-2 flex-1 rounded-full ${
                  index <= currentStep ? "bg-blue-700" : "bg-gray-200"
                }`}
              />
            ))}
          </div>

          <div className="hidden grid-cols-5 gap-2 md:grid">
            {steps.map((step, index) => (
              <div
                key={step}
                className={`text-center text-xs font-semibold ${
                  index === currentStep
                    ? "text-blue-700"
                    : index < currentStep
                      ? "text-green-700"
                      : "text-gray-400"
                }`}
              >
                {index + 1}. {step}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {currentStep === 0 && (
          <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-800">
                Event Details
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Enter the basic information and main event images.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Event Name *
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleEventChange}
                  placeholder="Enter event name"
                  className={inputClass}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Venue *
                </label>
                <input
                  name="venue"
                  value={formData.venue}
                  onChange={handleEventChange}
                  placeholder="Enter event venue"
                  className={inputClass}
                />
                {fieldErrors.venue && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.venue}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleEventChange}
                  className={inputClass}
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Event Date and Time *
                </label>
                <input
                  type="datetime-local"
                  name="date"
                  value={formData.date}
                  onChange={handleEventChange}
                  className={inputClass}
                />
                {fieldErrors.date && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.date}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleEventChange}
                  rows={4}
                  placeholder="Describe your event..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-7 border-t border-gray-100 pt-5 md:grid-cols-2">
              <div>
                <h3 className="mb-3 text-sm font-bold text-gray-700">
                  Event Poster
                </h3>
                <div className="mx-auto h-56 w-40 overflow-hidden rounded-lg border bg-gray-50">
                  <DefaultImage
                    src={posterPreview}
                    type="poster"
                    alt="Poster preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleMainImage(e, "poster")}
                  className="mt-4 w-full text-sm text-gray-600"
                />
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-gray-700">
                  Event Banner
                </h3>
                <div className="aspect-video w-full overflow-hidden rounded-lg border bg-gray-50">
                  <DefaultImage
                    src={bannerPreview}
                    type="banner"
                    alt="Banner preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleMainImage(e, "banner")}
                  className="mt-4 w-full text-sm text-gray-600"
                />
              </div>
            </div>
          </section>
        )}

        {currentStep === 1 && (
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-800">Artists</h2>
              <p className="mt-1 text-xs text-gray-500">
                Add performers or artists participating in this event.
                This step is optional.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg bg-gray-50 p-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Artist Name
                </label>
                <input
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  placeholder="Enter artist name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Artist Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleArtistImage}
                  className="w-full text-sm text-gray-600"
                />
              </div>

              {artistPreview && (
                <div className="flex items-center gap-3 md:col-span-2">
                  <img
                    src={artistPreview}
                    alt="Artist preview"
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <span className="text-xs text-gray-500">
                    Artist image preview
                  </span>
                </div>
              )}

              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={addArtist}
                  className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  + Add Artist
                </button>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="mb-3 text-sm font-bold text-gray-700">
                Added Artists ({artists.length})
              </h3>

              {artists.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                  No artists added. You can skip this step.
                </p>
              ) : (
                <div className="space-y-3">
                  {artists.map((artist) => (
                    <div
                      key={artist.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {artist.preview ? (
                          <img
                            src={artist.preview}
                            alt={artist.name}
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-xl font-bold text-gray-500">
                            {artist.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {artist.name}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeArtist(artist)}
                        className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {currentStep === 2 && (
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-800">
                Event Gallery
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Upload multiple photos to showcase your event.
                This step is optional.
              </p>
            </div>

            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
              <p className="mb-3 text-sm font-semibold text-gray-700">
                Select Gallery Images
              </p>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={addGalleryImages}
                className="mx-auto block w-full max-w-sm text-sm text-gray-600"
              />
              <p className="mt-2 text-xs text-gray-400">
                You can select multiple images at once.
              </p>
            </div>

            <div className="mt-5">
              <h3 className="mb-3 text-sm font-bold text-gray-700">
                Gallery Images ({gallery.length})
              </h3>

              {gallery.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                  No gallery images added. You can skip this step.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {gallery.map((item) => (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-lg border border-gray-200"
                    >
                      <img
                        src={item.preview}
                        alt="Gallery preview"
                        className="h-36 w-full object-cover"
                      />
                      <div className="space-y-2 p-3">
                        <input
                          value={item.caption}
                          onChange={(e) =>
                            updateGalleryCaption(item.id, e.target.value)
                          }
                          placeholder="Image caption (optional)"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(item)}
                          className="w-full rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          Remove Image
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {currentStep === 3 && (
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-800">
                Ticket Configuration
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Configure the price and available quantity for each ticket type.
              </p>
            </div>

            <div className="space-y-4">
              {tickets.map((ticket, index) => (
                <div
                  key={ticket.name}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <h3 className="mb-3 text-sm font-bold text-gray-800">
                    {ticket.name.charAt(0) +
                      ticket.name.slice(1).toLowerCase()} Tickets
                  </h3>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                        Ticket Price *
                      </label>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={ticket.price}
                        onChange={(e) =>
                          handleTicketChange(index, "price", e.target.value)
                        }
                        placeholder="Enter price"
                        className={inputClass}
                      />
                      {fieldErrors[`ticket_${index}_price`] && (
                        <p className="mt-1 text-xs text-red-600">
                          {fieldErrors[`ticket_${index}_price`]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                        Total Quantity *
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
                        placeholder="Enter quantity"
                        className={inputClass}
                      />
                      {fieldErrors[`ticket_${index}_quantity`] && (
                        <p className="mt-1 text-xs text-red-600">
                          {fieldErrors[`ticket_${index}_quantity`]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {currentStep === 4 && (
          <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-800">
                Review Your Event
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Check all information before saving or publishing.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              {posterPreview && (
                <img
                  src={posterPreview}
                  alt="Event poster"
                  className="h-40 w-28 rounded-lg object-cover"
                />
              )}
              {bannerPreview && (
                <img
                  src={bannerPreview}
                  alt="Event banner"
                  className="h-40 max-w-sm rounded-lg object-cover"
                />
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["Event Name", formData.name],
                ["Venue", formData.venue],
                [
                  "Category",
                  categories.find(
                    (item) => item.value === formData.category
                  )?.label,
                ],
                ["Date and Time", formatDate(formData.date)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-gray-50 p-3">
                  <p className="text-xs font-medium text-gray-500">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {value || "Not provided"}
                  </p>
                </div>
              ))}
            </div>

            {formData.description && (
              <div>
                <h3 className="mb-2 text-sm font-bold text-gray-700">
                  Description
                </h3>
                <p className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                  {formData.description}
                </p>
              </div>
            )}

            <div>
              <h3 className="mb-3 text-sm font-bold text-gray-700">
                Artists ({artists.length})
              </h3>

              {artists.length === 0 ? (
                <p className="text-sm text-gray-500">No artists added.</p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {artists.map((artist) => (
                    <div
                      key={artist.id}
                      className="flex items-center gap-2 rounded-lg bg-gray-50 p-2"
                    >
                      {artist.preview && (
                        <img
                          src={artist.preview}
                          alt={artist.name}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      )}
                      <span className="text-sm font-medium text-gray-800">
                        {artist.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-gray-700">
                Gallery ({gallery.length})
              </h3>

              {gallery.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No gallery images added.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {gallery.map((item) => (
                    <img
                      key={item.id}
                      src={item.preview}
                      alt={item.caption || "Gallery image"}
                      className="h-20 w-24 rounded-lg object-cover"
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-gray-700">
                Ticket Summary
              </h3>

              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-600">
                    <tr>
                      <th className="p-3">Ticket</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((ticket) => (
                      <tr key={ticket.name} className="border-t">
                        <td className="p-3 font-semibold text-gray-800">
                          {ticket.name}
                        </td>
                        <td className="p-3 text-gray-700">
                          {ticket.price}
                        </td>
                        <td className="p-3 text-gray-700">
                          {ticket.total_quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h3 className="mb-3 text-sm font-bold text-gray-800">
                Choose what to do
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPublishChoice("DRAFT")}
                  className={`rounded-lg border p-4 text-left transition ${
                    publishChoice === "DRAFT"
                      ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-sm font-bold text-gray-800">
                    Save as Draft
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">
                    Keep this event private and publish it later.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPublishChoice("PUBLISHED")}
                  className={`rounded-lg border p-4 text-left transition ${
                    publishChoice === "PUBLISHED"
                      ? "border-green-600 bg-green-50 ring-1 ring-green-600"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-sm font-bold text-gray-800">
                    Publish Event
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">
                    Make this event visible and available for booking.
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pb-6">
          <button
            type="button"
            onClick={previousStep}
            disabled={currentStep === 0 || loading}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous
          </button>

          <div className="flex flex-wrap gap-3">
            {currentStep < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={loading}
                className="rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {loading
                  ? "Saving Progress..."
                  : currentStep === 1 || currentStep === 2
                    ? "Continue / Skip →"
                    : "Next →"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="min-w-44 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Saving Event..."
                  : publishChoice === "PUBLISHED"
                    ? "Publish Event"
                    : "Save as Draft"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateEvent;
