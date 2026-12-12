import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";

const categories = [
  { name: "Music", value: "MUSIC" },
  { name: "Sports", value: "SPORTS" },
  { name: "Workshops", value: "WORKSHOP" },
  { name: "Conferences", value: "CONFERENCE" },
  { name: "Other Activities", value: "OTHER" },
];

function Home() {
  const [categoryEvents, setCategoryEvents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategoryEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const results = await Promise.all(
          categories.map(async (category) => {
            const response = await api.get("events/", {
              params: { category: category.value },
            });

            const events = Array.isArray(response.data)
              ? response.data
              : response.data.results || [];

            return {
              category: category.value,
              events: events.slice(0, 5),
            };
          })
        );

        const groupedEvents = {};

        results.forEach((result) => {
          groupedEvents[result.category] = result.events;
        });

        setCategoryEvents(groupedEvents);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load events. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryEvents();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStartingPrice = (ticketTypes) => {
    if (!ticketTypes || ticketTypes.length === 0) {
      return null;
    }

    const prices = ticketTypes
      .map((ticket) => Number(ticket.price))
      .filter((price) => Number.isFinite(price));

    return prices.length > 0 ? Math.min(...prices) : null;
  };

  const renderEventCard = (event) => {
    const startingPrice = getStartingPrice(event.ticket_types);

    return (
      <Link
        key={event.id}
        to={`/events/${event.id}`}
        className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition flex flex-col"
      >
        {/* Poster */}
        <div className="h-48 sm:h-52 w-full flex items-center justify-center overflow-hidden bg-gray-100">
          <DefaultImage
            src={event.poster_image}
            type="poster"
            alt={event.name}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Event Information */}
        <div className="p-3 flex flex-col flex-1">
          <p className="text-[10px] font-semibold text-blue-600 uppercase mb-1">
            {event.category}
          </p>

          <h3 className="text-base font-bold text-gray-900 line-clamp-2 min-h-12">
            {event.name}
          </h3>

          <p className="text-xs text-gray-500 mt-2 truncate">
            📍 {event.venue}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            📅 {formatDate(event.date)}
          </p>

          <div className="border-t mt-auto pt-3 mt-3">
            {startingPrice !== null ? (
              <p className="text-sm text-gray-600">
                Starting from{" "}
                <span className="font-bold text-gray-900">
                  ₹{startingPrice.toLocaleString("en-IN")}
                </span>
              </p>
            ) : (
              <p className="text-sm text-gray-500">
                View ticket prices
              </p>
            )}
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Discover Events
          </h1>

          <p className="text-gray-500 mt-2">
            Find experiences you'll love.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 text-gray-500">
            Loading events...
          </div>
        ) : (
          <div className="space-y-12">
            {categories.map((category) => {
              const events = categoryEvents[category.value] || [];

              if (events.length === 0) {
                return null;
              }

              return (
                <section key={category.value}>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {category.name}
                      </h2>

                      <p className="text-sm text-gray-500 mt-1">
                        Upcoming {category.name.toLowerCase()} events
                      </p>
                    </div>

                    <Link
                      to={`/events?category=${category.value}`}
                      className="text-blue-600 font-semibold text-sm hover:text-blue-800"
                    >
                      View All →
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {events.map(renderEventCard)}
                  </div>
                </section>
              );
            })}

            {Object.values(categoryEvents).every(
              (events) => events.length === 0
            ) && (
              <div className="text-center py-16 bg-white rounded-xl border">
                <h2 className="text-xl font-bold text-gray-800">
                  No upcoming events
                </h2>

                <p className="text-gray-500 mt-2">
                  Check back later for exciting events.
                </p>

                <Link
                  to="/events"
                  className="inline-block mt-5 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                >
                  Browse All Events
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;