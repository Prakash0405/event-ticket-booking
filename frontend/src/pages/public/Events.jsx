import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Calendar,
  ChevronRight,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Ticket,
} from "lucide-react";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";
import { EventCardSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import { gsap, prefersReducedMotion } from "../../utils/gsap";

function Events() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const gridRef = useRef(null);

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

  useEffect(() => {
    if (loading || error || events.length === 0 || prefersReducedMotion() || !gridRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(".events-grid-card", {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.04,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, gridRef);

    return () => ctx.revert();
  }, [loading, error, events]);

  const getStartingPrice = (ticketTypes) => {
    if (!ticketTypes || ticketTypes.length === 0) {
      return null;
    }

    const prices = ticketTypes
      .map((ticket) => Number(ticket.price))
      .filter((price) => Number.isFinite(price));

    return prices.length > 0 ? Math.min(...prices) : null;
  };

  const hasActiveFilters =
    filters.search || filters.category || filters.min_price || filters.max_price;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-3">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-900">Events</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            Explore Events
          </h1>

          <p className="text-slate-500 mt-1.5 text-sm sm:text-base">
            Discover exciting events and book your tickets.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filter Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs lg:sticky lg:top-24">
              <div className="flex justify-between items-center pb-4 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Filters
                  </h2>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Clear All
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="mb-5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Search Events
                </label>

                <div className="relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    name="search"
                    placeholder="Event name or venue..."
                    value={filters.search}
                    onChange={handleChange}
                    className="w-full border border-slate-200 bg-slate-50/50 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Category */}
              <div className="mb-5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Category
                </label>

                <select
                  name="category"
                  value={filters.category}
                  onChange={handleChange}
                  className="w-full border border-slate-200 bg-slate-50/50 rounded-xl px-3 py-2.5 text-sm text-slate-900 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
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
                <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2.5">
                  Ticket Price
                </h3>

                <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">
                      Minimum Price (₹)
                    </label>

                    <input
                      type="number"
                      name="min_price"
                      min="0"
                      placeholder="0"
                      value={filters.min_price}
                      onChange={handleChange}
                      className="w-full border border-slate-200 bg-slate-50/50 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-500 mb-1">
                      Maximum Price (₹)
                    </label>

                    <input
                      type="number"
                      name="max_price"
                      min="0"
                      placeholder="Any"
                      value={filters.max_price}
                      onChange={handleChange}
                      className="w-full border border-slate-200 bg-slate-50/50 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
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
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  Upcoming Events
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Find your next experience.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {isFetching && !loading && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-ping" />
                    Updating results...
                  </span>
                )}

                {!loading && !error && (
                  <span className="text-xs font-medium text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-2xs">
                    {events.length} event{events.length !== 1 ? "s" : ""} found
                  </span>
                )}
              </div>
            </div>

            {/* Initial Loading */}
            {loading && (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <EventCardSkeleton key={idx} />
                ))}
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-white border border-red-200 rounded-2xl py-16 px-6 text-center shadow-xs">
                <p className="text-red-600 text-sm font-medium mb-4">{error}</p>

                <button
                  type="button"
                  onClick={() => setRetryCount((count) => count + 1)}
                  className="inline-flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* No Events */}
            {!loading && !error && events.length === 0 && (
              <EmptyState
                icon={Ticket}
                title="No events found"
                description="Try changing your search or filters to discover more events."
                action={
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Clear Filters
                  </button>
                }
              />
            )}

            {/* Event Cards */}
            {!loading && !error && events.length > 0 && (
              <div
                ref={gridRef}
                className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4"
              >
                {events.map((event) => {
                  const startingPrice = getStartingPrice(event.ticket_types);

                  return (
                    <div
                      key={event.id}
                      className="events-grid-card group bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:shadow-slate-200/60 hover:border-indigo-200 hover:-translate-y-1 transition-all duration-200 flex flex-col"
                    >
                      {/* Poster */}
                      <Link
                        to={`/events/${event.id}`}
                        className="block relative bg-slate-100 overflow-hidden"
                      >
                        <div className="h-48 sm:h-52 w-full flex items-center justify-center overflow-hidden">
                          <DefaultImage
                            src={event.poster_image}
                            type="poster"
                            alt={event.name}
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        <span className="absolute top-2.5 left-2.5 glass-surface border border-white/60 text-indigo-700 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-2xs">
                          {event.category}
                        </span>
                      </Link>

                      {/* Event Information */}
                      <div className="p-3.5 flex flex-col flex-1">
                        <Link to={`/events/${event.id}`}>
                          <h3 className="text-sm sm:text-base font-semibold text-slate-900 line-clamp-2 min-h-10 sm:min-h-12 group-hover:text-indigo-600 transition-colors leading-snug">
                            {event.name}
                          </h3>
                        </Link>

                        <div className="mt-2.5 space-y-1.5 text-xs text-slate-500">
                          <p className="flex items-center gap-1.5 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{event.venue}</span>
                          </p>

                          <p className="flex items-center gap-1.5 truncate">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>
                              {new Date(event.date).toLocaleDateString("en-IN")}
                            </span>
                          </p>
                        </div>

                        <div className="border-t border-slate-100 mt-auto pt-3 mt-3 flex justify-between items-center gap-2">
                          <div>
                            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                              Starts from
                            </p>

                            <p className="text-sm sm:text-base font-bold text-slate-900">
                              {startingPrice !== null
                                ? `₹${startingPrice.toFixed(2)}`
                                : "View prices"}
                            </p>
                          </div>

                          <Link
                            to={`/events/${event.id}`}
                            className="bg-indigo-600 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-2xs shrink-0"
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
