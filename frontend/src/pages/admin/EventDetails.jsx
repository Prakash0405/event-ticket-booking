import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";

function AdminEventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Artist states
  const [artistName, setArtistName] = useState("");
  const [artistImage, setArtistImage] = useState(null);
  const [artistPreview, setArtistPreview] = useState(null);
  const [addingArtist, setAddingArtist] = useState(false);
  const [deletingArtist, setDeletingArtist] = useState(null);
  const [artistError, setArtistError] = useState("");
  const [artistSuccess, setArtistSuccess] = useState("");

  // Gallery states
  const [galleryImage, setGalleryImage] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState(null);
  const [galleryCaption, setGalleryCaption] = useState("");
  const [addingGallery, setAddingGallery] = useState(false);
  const [deletingGallery, setDeletingGallery] = useState(null);
  const [galleryError, setGalleryError] = useState("");
  const [gallerySuccess, setGallerySuccess] = useState("");

  const fetchEvent = async (signal) => {
    const response = await api.get(`events/${id}/`, { signal });
    setEvent(response.data);
  };

  useEffect(() => {
    const controller = new AbortController();

    const loadEvent = async () => {
      try {
        await fetchEvent(controller.signal);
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

    loadEvent();

    return () => controller.abort();
  }, [id]);

  // Artist image selection
  const handleArtistImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setArtistError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (artistPreview) URL.revokeObjectURL(artistPreview);

    setArtistImage(file);
    setArtistPreview(URL.createObjectURL(file));
    setArtistError("");
  };

  // Add artist
  const handleAddArtist = async (e) => {
    e.preventDefault();

    setArtistError("");
    setArtistSuccess("");

    if (!artistName.trim()) {
      setArtistError("Artist name is required.");
      return;
    }

    const payload = new FormData();
    payload.append("name", artistName.trim());

    if (artistImage) {
      payload.append("image", artistImage);
    }

    try {
      setAddingArtist(true);

      await api.post(`events/${id}/artists/`, payload);
      await fetchEvent();

      setArtistName("");
      setArtistImage(null);

      if (artistPreview) URL.revokeObjectURL(artistPreview);

      setArtistPreview(null);
      setArtistSuccess("Artist added successfully!");
    } catch (err) {
      const data = err.response?.data;

      setArtistError(
        data?.name?.[0] ||
          data?.image?.[0] ||
          data?.detail ||
          data?.error ||
          "Unable to add artist."
      );
    } finally {
      setAddingArtist(false);
    }
  };

  // Delete artist
  const handleDeleteArtist = async (artistId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this artist?"
    );

    if (!confirmed) return;

    setArtistError("");
    setArtistSuccess("");

    try {
      setDeletingArtist(artistId);

      await api.delete(`events/${id}/artists/${artistId}/`);
      await fetchEvent();

      setArtistSuccess("Artist removed successfully!");
    } catch (err) {
      setArtistError(
        err.response?.data?.detail ||
          "Unable to remove artist."
      );
    } finally {
      setDeletingArtist(null);
    }
  };

  // Gallery image selection
  const handleGalleryImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setGalleryError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (galleryPreview) URL.revokeObjectURL(galleryPreview);

    setGalleryImage(file);
    setGalleryPreview(URL.createObjectURL(file));
    setGalleryError("");
  };

  // Add gallery image
  const handleAddGallery = async (e) => {
    e.preventDefault();

    setGalleryError("");
    setGallerySuccess("");

    if (!galleryImage) {
      setGalleryError("Please select a gallery image.");
      return;
    }

    const payload = new FormData();
    payload.append("image", galleryImage);
    payload.append("caption", galleryCaption.trim());

    try {
      setAddingGallery(true);

      await api.post(`events/${id}/gallery/`, payload);
      await fetchEvent();

      setGalleryImage(null);
      setGalleryCaption("");

      if (galleryPreview) URL.revokeObjectURL(galleryPreview);

      setGalleryPreview(null);
      setGallerySuccess("Gallery image added successfully!");
    } catch (err) {
      const data = err.response?.data;

      setGalleryError(
        data?.image?.[0] ||
          data?.caption?.[0] ||
          data?.detail ||
          data?.error ||
          "Unable to upload gallery image."
      );
    } finally {
      setAddingGallery(false);
    }
  };

  // Delete gallery image
  const handleDeleteGallery = async (imageId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this gallery image?"
    );

    if (!confirmed) return;

    setGalleryError("");
    setGallerySuccess("");

    try {
      setDeletingGallery(imageId);

      await api.delete(`events/${id}/gallery/${imageId}/`);
      await fetchEvent();

      setGallerySuccess("Gallery image removed successfully!");
    } catch (err) {
      setGalleryError(
        err.response?.data?.detail ||
          "Unable to delete gallery image."
      );
    } finally {
      setDeletingGallery(null);
    }
  };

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

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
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

        {/* Artist Management */}
        <div className="mt-10 border-t pt-8">
          <h3 className="text-xl font-bold mb-2">Artists</h3>

          <p className="text-sm text-gray-500 mb-6">
            Manage the artists performing at this event.
          </p>

          {artistError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700">
              {artistError}
            </div>
          )}

          {artistSuccess && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700">
              {artistSuccess}
            </div>
          )}

          {event.artists?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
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

                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-gray-800 truncate">
                      {artist.name}
                    </h4>

                    <button
                      type="button"
                      onClick={() => handleDeleteArtist(artist.id)}
                      disabled={deletingArtist === artist.id}
                      className="text-sm text-red-600 hover:underline mt-2 disabled:opacity-50"
                    >
                      {deletingArtist === artist.id
                        ? "Removing..."
                        : "Remove Artist"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 mb-8">
              No artists have been added to this event yet.
            </p>
          )}

          <form
            onSubmit={handleAddArtist}
            className="bg-gray-50 border rounded-xl p-5"
          >
            <h4 className="font-semibold text-gray-800 mb-5">
              Add New Artist
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Artist Name *
                </label>

                <input
                  type="text"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  placeholder="Enter artist name"
                  required
                  maxLength={200}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Artist Image (Optional)
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleArtistImageChange}
                  className="w-full text-sm"
                />
              </div>
            </div>

            {artistPreview && (
              <div className="mt-5">
                <p className="text-sm text-gray-600 mb-2">
                  Image Preview
                </p>

                <div className="w-24 h-24 rounded-full overflow-hidden border">
                  <DefaultImage
                    src={artistPreview}
                    type="artist"
                    alt="Artist preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(artistPreview);
                    setArtistPreview(null);
                    setArtistImage(null);
                  }}
                  className="text-sm text-red-600 hover:underline mt-2"
                >
                  Remove Selected Image
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={addingArtist}
              className="mt-6 px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-60"
            >
              {addingArtist ? "Adding Artist..." : "Add Artist"}
            </button>
          </form>
        </div>

        {/* Gallery Management */}
        <div className="mt-10 border-t pt-8">
          <h3 className="text-xl font-bold mb-2">
            Event Gallery
          </h3>

          <p className="text-sm text-gray-500 mb-6">
            Upload and manage photos from this event.
          </p>

          {galleryError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700">
              {galleryError}
            </div>
          )}

          {gallerySuccess && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700">
              {gallerySuccess}
            </div>
          )}

          {event.gallery_images?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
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
                    <p className="text-sm text-gray-700 mb-3">
                      {image.caption || "No caption"}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(image.id)}
                      disabled={deletingGallery === image.id}
                      className="text-sm text-red-600 hover:underline disabled:opacity-50"
                    >
                      {deletingGallery === image.id
                        ? "Removing..."
                        : "Remove Image"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 mb-8">
              No gallery images have been uploaded yet.
            </p>
          )}

          {/* Upload Gallery Image */}
          <form
            onSubmit={handleAddGallery}
            className="bg-gray-50 border rounded-xl p-5"
          >
            <h4 className="font-semibold text-gray-800 mb-5">
              Upload New Gallery Image
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Image *
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryImageChange}
                  className="w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image Caption (Optional)
                </label>

                <input
                  type="text"
                  value={galleryCaption}
                  onChange={(e) => setGalleryCaption(e.target.value)}
                  placeholder="Enter image caption"
                  maxLength={255}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white"
                />
              </div>
            </div>

            {galleryPreview && (
              <div className="mt-5">
                <p className="text-sm text-gray-600 mb-2">
                  Image Preview
                </p>

                <div className="w-full max-w-sm aspect-[4/3] rounded-lg overflow-hidden border">
                  <DefaultImage
                    src={galleryPreview}
                    type="banner"
                    alt="Gallery preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(galleryPreview);
                    setGalleryPreview(null);
                    setGalleryImage(null);
                  }}
                  className="text-sm text-red-600 hover:underline mt-2"
                >
                  Remove Selected Image
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={addingGallery}
              className="mt-6 px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-60"
            >
              {addingGallery ? "Uploading..." : "Upload Gallery Image"}
            </button>
          </form>
        </div>

        {/* Ticket Types */}
        <div className="mt-10 border-t pt-8">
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

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-8">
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
