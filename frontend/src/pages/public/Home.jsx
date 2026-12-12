
import { Link } from "react-router-dom";

function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Discover Events.
            <br />
            Book Your Experience.
          </h1>

          <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Find exciting events, explore new experiences, and
            reserve your tickets with ease.
          </p>

          <Link
            to="/events"
            className="inline-block bg-white text-blue-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100"
          >
            Explore Events
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">
          Explore Categories
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          {["Music", "Sports", "Workshops", "Conferences", "Other"].map(
            (category) => (
              <div
                key={category}
                className="bg-white shadow-sm border rounded-xl p-6 text-center hover:shadow-md transition"
              >
                <h3 className="font-semibold text-gray-800">
                  {category}
                </h3>
              </div>
            )
          )}
        </div>
      </section>

      {/* Featured Events */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Find Your Next Experience
          </h2>

          <p className="text-gray-600 mb-8">
            Browse upcoming events and choose the experience you love.
          </p>

          <Link
            to="/events"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold"
          >
            View All Events
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
