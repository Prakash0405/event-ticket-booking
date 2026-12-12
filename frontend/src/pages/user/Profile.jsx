
import { useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import AccountSidebar from "../../components/user/AccountSidebar";
import DefaultImage from "../../components/common/DefaultImage";
import api from "../../services/api";

function Profile() {
  const { user, login, accessToken } = useAuth();
  const fileInputRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
    setError("");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("profile_image", selectedFile);

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.post("auth/profile/image/", formData);

      const updatedUser = {
        ...user,
        profile_image: response.data.profile_image,
      };

      login(updatedUser, accessToken);
      setPreview(null);
      setSelectedFile(null);
      fileInputRef.current.value = "";
      setMessage("Profile picture updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to upload profile picture."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      await api.delete("auth/profile/image/");

      const updatedUser = {
        ...user,
        profile_image: null,
      };

      login(updatedUser, accessToken);
      setPreview(null);
      setSelectedFile(null);
      fileInputRef.current.value = "";
      setMessage("Profile picture removed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to remove profile picture."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-[340px_1fr] gap-6">
        <AccountSidebar />

        <main className="bg-white border border-gray-200 rounded-xl p-6 md:p-10">
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-10">
            <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-gray-200">
              <DefaultImage
                src={preview || user?.profile_image}
                type="avatar"
                alt="Profile picture"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-3xl font-bold text-gray-900">
                {user?.username || "Guest"}
              </h2>
              <p className="text-gray-500 mt-2">Eventify Member</p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />

              <div className="flex flex-wrap justify-center sm:justify-start gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  Choose Image
                </button>

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={!selectedFile || loading}
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-black disabled:opacity-50"
                >
                  {loading ? "Please wait..." : "Save Image"}
                </button>

                {user?.profile_image && (
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={loading}
                    className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                  >
                    Remove Image
                  </button>
                )}
              </div>
            </div>
          </div>

          {message && (
            <p className="mb-5 text-green-600">{message}</p>
          )}

          {error && (
            <p className="mb-5 text-red-600">{error}</p>
          )}

          <h3 className="text-2xl font-semibold mb-6">
            Account Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-600 mb-2">Username</label>
              <div className="border border-gray-200 rounded-lg px-4 py-4 bg-gray-50">
                {user?.username || "Not available"}
              </div>
            </div>

            <div>
              <label className="block text-gray-600 mb-2">Email Address</label>
              <div className="border border-gray-200 rounded-lg px-4 py-4 bg-gray-50">
                {user?.email || "Not available"}
              </div>
            </div>
          </div>

          <div className="mt-10 p-5 bg-purple-50 rounded-lg">
            <h3 className="font-semibold text-purple-800">
              Your Eventify Account
            </h3>

            <p className="text-sm text-purple-700 mt-2">
              Explore events, book tickets and manage your bookings from your
              account.
            </p>

            <a
              href="/events"
              className="inline-block mt-4 text-purple-700 font-semibold hover:underline"
            >
              Explore Events →
            </a>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profile;
