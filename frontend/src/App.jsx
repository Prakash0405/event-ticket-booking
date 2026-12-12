
import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import UserLayout from "./layouts/UserLayout";
import AdminLayout from "./layouts/AdminLayout";

import ProtectedRoute from "./components/common/ProtectedRoute";

import Home from "./pages/public/Home";
import Events from "./pages/public/Events";
import EventDetails from "./pages/public/EventDetails";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Profile from "./pages/user/Profile";
import MyBookings from "./pages/user/MyBookings";

import Dashboard from "./pages/admin/Dashboard";
import ManageEvents from "./pages/admin/Events";
import CreateEvent from "./pages/admin/CreateEvent";
import EditEvent from "./pages/admin/EditEvent";
import AdminEventDetails from "./pages/admin/EventDetails";
import AdminBookings from "./pages/admin/Bookings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <Home />
            </PublicLayout>
          }
        />

        <Route
          path="/events"
          element={
            <PublicLayout>
              <Events />
            </PublicLayout>
          }
        />

        <Route
          path="/events/:id"
          element={
            <PublicLayout>
              <EventDetails />
            </PublicLayout>
          }
        />

        {/* Authentication Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User Pages */}
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <UserLayout>
                <MyBookings />
              </UserLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <UserLayout>
                <Profile />
              </UserLayout>
            </ProtectedRoute>
          }
        />

        {/* Admin Pages */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/events"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout>
                <ManageEvents />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/events/create"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout>
                <CreateEvent />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/events/:id"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout>
                <AdminEventDetails />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/events/:id/edit"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout>
                <EditEvent />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout>
                <AdminBookings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
