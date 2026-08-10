import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// Components & Layouts
import Navbar from "./components/Navbar";
import UserLayout from "./components/UserLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Venues from "./pages/Venues";
import UserDashboard from "./pages/UserDashboard";
import VendorDashboard from "./pages/VendorDashboard";
import ServiceProviderDashboard from "./pages/ServiceProviderDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";
import MyBooking from "./pages/MyBooking";
import BookingDetails from "./pages/BookingDetails";
import BookNewVenue from "./pages/BookNewVenue";

// Public Layout Wrapper with main Navbar
const PublicLayout = () => (
  <>
    <Navbar />
    <Outlet />
  </>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes — visible to everyone */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/venues" element={<Venues />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        {/* Vendor Portal — roleid 3 only */}
        <Route
          path="/vendor/dashboard"
          element={
            <ProtectedRoute allowedRoles={[3]}>
              <VendorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Service Provider Portal — roleid 4 only */}
        <Route
          path="/serviceprovider/dashboard"
          element={
            <ProtectedRoute allowedRoles={[4]}>
              <ServiceProviderDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Portal — roleid 1 only */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={[1]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Customer Portal — roleid 2 only, with sidebar layout */}
        <Route
          element={
            <ProtectedRoute allowedRoles={[2]}>
              <UserLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/profile" element={<Profile />} />
          <Route path="/user/bookings" element={<MyBooking />} />
          <Route path="/user/booknewvenue" element={<BookNewVenue />} />
          <Route path="/booking/details/:id" element={<BookingDetails />} />
        </Route>

        {/* Fallback — unknown routes go to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
