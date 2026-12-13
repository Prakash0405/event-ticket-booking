import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin, Sparkles, Ticket } from "lucide-react";
import api from "../../services/api";
import DefaultImage from "../../components/common/DefaultImage";
import { EventCardSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import { gsap, prefersReducedMotion } from "../../utils/gsap";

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
  const containerRef = useRef(null);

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

  useEffect(() => {
    if (loading || prefersReducedMotion() || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".home-header-reveal", {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray(".home-category-section").forEach((section) => {
        const cards = section.querySelectorAll(".home-event-card");
        if (!cards.length) return;

        gsap.from(cards, {
          y: 20,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [loading, categoryEvents]);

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
        className="home-event-card group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-lg hover:shadow-slate-200/60 hover:border-indigo-200 hover:-translate-y-1 transition-all duration-200 flex flex-col"
      >
        {/* Poster */}
        <div className="relative h-48 sm:h-52 w-full flex items-center justify-center overflow-hidden bg-slate-100">
          <DefaultImage
            src={event.poster_image}
            type="poster"
            alt={event.name}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute top-2.5 left-2.5 glass-surface border border-white/60 text-indigo-700 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-2xs">
            {event.category}
          </span>
        </div>

        {/* Event Information */}
        <div className="p-3.5 flex flex-col flex-1">
          <h3 className="text-sm sm:text-base font-semibold text-slate-900 line-clamp-2 min-h-10 sm:min-h-12 group-hover:text-indigo-600 transition-colors leading-snug">
            {event.name}
          </h3>

          <div className="mt-2.5 space-y-1.5 text-xs text-slate-500">
            <p className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{event.venue}</span>
            </p>

            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{formatDate(event.date)}</span>
            </p>
          </div>

          <div className="border-t border-slate-100 mt-auto pt-3 mt-3 flex items-center justify-between gap-2">
            {startingPrice !== null ? (
              <p className="text-xs text-slate-500">
                From{" "}
                <span className="text-sm font-bold text-slate-900">
                  ₹{startingPrice.toLocaleString("en-IN")}
                </span>
              </p>
            ) : (
              <p className="text-xs font-medium text-slate-500">
                View ticket prices
              </p>
            )}
            <span className="text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div ref={containerRef} className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Top Section (preserving existing homepage structure) */}
        <div className="mb-10 pb-8 border-b border-slate-200/80">
          <div className="home-header-reveal inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Curated Live Experiences</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="home-header-reveal text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                Discover Events
              </h1>
              <p className="home-header-reveal text-slate-500 mt-2 text-base">
                Find experiences you&apos;ll love.
              </p>
            </div>

            <div className="home-header-reveal flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.value}
                  to={`/events?category=${cat.value}`}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50 transition-all shadow-2xs"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-8 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-12">
            {[1, 2].map((section) => (
              <div key={section}>
                <div className="h-7 w-44 bg-slate-200/70 rounded-lg animate-pulse mb-5" />
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <EventCardSkeleton key={idx} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {categories.map((category) => {
              const events = categoryEvents[category.value] || [];

              if (events.length === 0) {
                return null;
              }

              return (
                <section
                  key={category.value}
                  className="home-category-section"
                >
                  <div className="flex items-end justify-between mb-5 gap-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                        {category.name}
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Upcoming {category.name.toLowerCase()} events
                      </p>
                    </div>

                    <Link
                      to={`/events?category=${category.value}`}
                      className="inline-flex items-center gap-1.5 text-indigo-600 font-semibold text-sm hover:text-indigo-700 transition-colors shrink-0"
                    >
                      <span>View All</span>
                      <ArrowRight className="h-4 w-4" />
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
              <EmptyState
                icon={Ticket}
                title="No upcoming events"
                description="Check back later for exciting events."
                action={
                  <Link
                    to="/events"
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                  >
                    Browse All Events
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                }
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
