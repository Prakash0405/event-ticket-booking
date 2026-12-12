
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";

function Events() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [filters, setFilters] = useState({
    search: "",
    category: searchParams.get("category") || "",
    min_price: "",
    max_price: "",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Update category when URL query parameter changes.
  useEffect(() => {
    const categoryFromUrl = searchParams.get("category") || "";

    setFilters((previous) => ({
      ...previous,
      category: categoryFromUrl,
    }));
  }, [searchParams]);

  // Wait until the user stops typing for 1.2 seconds.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 1200);

    return () => clearTimeout(timer);
  }, [filters.search]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Keep category selection synchronized with the URL.
    if (name === "category") {
      if (value) {
        setSearchParams({ category: value });
      } else {
        setSearchParams({});
      }
    }
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "",
      min_price: "",
      max_price: "",
    });

    setDebouncedSearch("");
    setSearchParams({});
  };

  // Fetch events when applied filters change.
  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      setIsFetching(true);
      setError("");

      try {
        const params = {
          search: debouncedSearch,
          category: filters.category,
          min_price: filters.min_price,
          max_price: filters.max_price,
        };

        Object.keys(params).forEach((key) => {
          if (params[key] === "") {
            delete params[key];
          }
        });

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
          setIsFetching(false);
        }
      }
    };

    fetchEvents();

    return () => controller.abort();
  }, [
    debouncedSearch,
    filters.category,
    filters.min_price,
    filters.max_price,
    retryCount,
  ]);

  const getStartingPrice = (ticketTypes) => {
    if (!ticketTypes || ticketTypes.length === 0) {
      return null;
    }

    const prices = ticketTypes
      .map((ticket) => Number(ticket.price))
      .filter((price) => Number.isFinite(price));

    return prices.length > 0 ? Math.min(...prices) : null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <p className="text-sm text-gray-500 mb-2">
            Home / Events
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Explore Events
          </h1>

          <p className="text-gray-500 mt-2">
            Discover exciting events and book your tickets.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filter Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-white border rounded-xl p-5 lg:sticky lg:top-24">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Filters
                </h2>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm text-red-600 hover:underline"
                >
                  Clear All
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Search Events
                </label>

                <input
                  type="text"
                  name="search"
                  placeholder="Event name or venue..."
                  value={filters.search}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Category */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category
                </label>

                <select
                  name="category"
                  value={filters.category}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 bg-white outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="">All Categories</option>
                  <option value="MUSIC">Music</option>
                  <option value="SPORTS">Sports</option>
                  <option value="WORKSHOP">Workshop</option>
                  <option value="CONFERENCE">Conference</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              {/* Price Filter */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Ticket Price
                </h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Minimum Price (₹)
                    </label>

                    <input
                      type="number"
                      name="min_price"
                      min="0"
                      placeholder="Minimum"
                      value={filters.min_price}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Maximum Price (₹)
                    </label>

                    <input
                      type="number"
                      name="max_price"
                      min="0"
                      placeholder="Maximum"
                      value={filters.max_price}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Events Section */}
          <main className="lg:col-span-3">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Upcoming Events
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Find your next experience.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {isFetching && !loading && (
                  <span className="text-xs text-gray-400">
                    Updating results...
                  </span>
                )}

                {!loading && !error && (
                  <span className="text-sm text-gray-500">
                    {events.length} event
                    {events.length !== 1 ? "s" : ""} found
                  </span>
                )}
              </div>
            </div>

            {/* Initial Loading */}
            {loading && (
              <div className="bg-white border rounded-xl py-20 text-center">
                <p className="text-gray-500">
                  Loading events...
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-white border rounded-xl py-16 text-center">
                <p className="text-red-600 mb-4">{error}</p>

                <button
                  type="button"
                  onClick={() => setRetryCount((count) => count + 1)}
                  className="text-blue-600 hover:underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* No Events */}
            {!loading && !error && events.length === 0 && (
              <div className="bg-white border rounded-xl py-20 text-center">
                <div className="text-5xl mb-4">🎟️</div>

                <h3 className="text-xl font-bold text-gray-800">
                  No events found
                </h3>

                <p className="text-gray-500 mt-2">
                  Try changing your search or filters.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* Event Cards */}
            {!loading && !error && events.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {events.map((event) => {
                  const startingPrice = getStartingPrice(
                    event.ticket_types
                  );

                  return (
                    <div
                      key={event.id}
                      className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                    >
                      {/* Poster */}
                      <Link
                        to={`/events/${event.id}`}
                        className="block relative bg-gray-100"
                      >
                        <div className="h-48 sm:h-52 w-full flex items-center justify-center overflow-hidden">
                          <DefaultImage
                            src={event.poster_image}
                            type="poster"
                            alt={event.name}
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded">
                          {event.category}
                        </span>
                      </Link>

                      {/* Event Information */}
                      <div className="p-3 flex flex-col flex-1">
                        <Link to={`/events/${event.id}`}>
                          <h3 className="text-base font-bold text-gray-900 line-clamp-2 min-h-12 hover:text-red-600">
                            {event.name}
                          </h3>
                        </Link>

                        <div className="mt-2 space-y-1 text-xs text-gray-500">
                          <p className="truncate">
                            📍 {event.venue}
                          </p>

                          <p className="truncate">
                            📅{" "}
                            {new Date(event.date).toLocaleDateString(
                              "en-IN"
                            )}
                          </p>
                        </div>

                        <div className="border-t mt-auto pt-3 mt-3 flex justify-between items-center gap-2">
                          <div>
                            <p className="text-[10px] text-gray-400">
                              Starts from
                            </p>

                            <p className="text-base font-bold text-gray-900">
                              {startingPrice !== null
                                ? `₹${startingPrice.toFixed(2)}`
                                : "View prices"}
                            </p>
                          </div>

                          <Link
                            to={`/events/${event.id}`}
                            className="bg-red-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-red-700"
                          >
                            Book Now
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default Events;
