
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    search: "",
    category: "",
    min_price: "",
    max_price: "",
  });

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      setLoading(true);
      setError("");

      try {
        const params = Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value !== "")
        );

        const response = await api.get("events/", {
          params,
          signal: controller.signal,
        });

        setEvents(response.data);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError("Unable to load events. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => {
      controller.abort();
    };
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-8">Upcoming Events</h1>

      {/* Search and Filters */}
      <div className="bg-white border rounded-xl p-5 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          type="text"
          name="search"
          placeholder="Search event or venue..."
          value={filters.search}
          onChange={handleChange}
          className="border rounded-lg p-3"
        />

        <select
          name="category"
          value={filters.category}
          onChange={handleChange}
          className="border rounded-lg p-3"
        >
          <option value="">All Categories</option>
          <option value="MUSIC">Music</option>
          <option value="SPORTS">Sports</option>
          <option value="WORKSHOP">Workshop</option>
          <option value="CONFERENCE">Conference</option>
          <option value="OTHER">Other</option>
        </select>

        <input
          type="number"
          name="min_price"
          placeholder="Minimum price"
          min="0"
          value={filters.min_price}
          onChange={handleChange}
          className="border rounded-lg p-3"
        />

        <input
          type="number"
          name="max_price"
          placeholder="Maximum price"
          min="0"
          value={filters.max_price}
          onChange={handleChange}
          className="border rounded-lg p-3"
        />
      </div>

      {loading && (
        <p className="text-center py-10">Loading events...</p>
      )}

      {error && (
        <p className="text-center text-red-600 py-10">{error}</p>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="text-center py-10 text-gray-600">
          No events found.
        </p>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition"
            >
              <span className="text-sm text-blue-600 font-semibold">
                {event.category}
              </span>

              <h2 className="text-xl font-bold mt-2 mb-3">
                {event.name}
              </h2>

              <p className="text-gray-600 mb-2">
                Venue: {event.venue}
              </p>

              <p className="text-gray-600 mb-4">
                Date: {new Date(event.date).toLocaleString()}
              </p>

              <Link
                to={`/events/${event.id}`}
                className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Events;
