import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Mail,
  Save,
  Trash2,
  User,
} from "lucide-react";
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
        <AccountSidebar />

        <main className="bg-white border border-slate-200/90 rounded-2xl p-6 md:p-8 shadow-xs">
          <div className="pb-6 mb-8 border-b border-slate-100">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Profile Settings
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your Eventify profile picture and account information.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden ring-4 ring-slate-100 border border-slate-200 shrink-0">
              <DefaultImage
                src={preview || user?.profile_image}
                type="avatar"
                alt="Profile picture"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {user?.username || "Guest"}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">Eventify Member</p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />

              <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-2xs disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                  <span>Choose Image</span>
                </button>

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={!selectedFile || loading}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{loading ? "Please wait..." : "Save Image"}</span>
                </button>

                {user?.profile_image && (
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-red-200 bg-white text-red-600 text-sm font-medium rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Remove Image</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {message && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 p-3.5 rounded-xl text-sm flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-sm flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <h3 className="text-lg font-semibold text-slate-900 mb-4 tracking-tight">
            Account Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50/70 text-sm font-medium text-slate-800">
                <User className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{user?.username || "Not available"}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50/70 text-sm font-medium text-slate-800">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{user?.email || "Not available"}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 p-5 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-semibold text-indigo-950 text-sm">
                Your Eventify Account
              </h3>
              <p className="text-xs sm:text-sm text-indigo-700/80 mt-1">
                Explore events, book tickets and manage your bookings from your
                account.
              </p>
            </div>

            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-800 shrink-0"
            >
              <span>Explore Events</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profile;
