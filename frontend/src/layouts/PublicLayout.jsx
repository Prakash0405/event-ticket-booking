import Navbar from "../components/common/Navbar";

function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-gray-900 text-white text-center py-4">
        <p>© 2026 Eventify. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default PublicLayout;