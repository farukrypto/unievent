import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import LandingPage from "./pages/landing/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterUserPage from "./pages/auth/RegisterUserPage";
import RegisterOrganizerPage from "./pages/auth/RegisterOrganizerPage";
import CheckEmailPage from "./pages/auth/CheckEmailPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";
import UserDashboardPage from "./pages/user/UserDashboardPage";
import EventDetailsPage from "./pages/user/EventDetailsPage";
import RegistrationConfirmationPage from "./pages/user/RegistrationConfirmationPage";
import TicketPage from "./pages/user/TicketPage";
import TicketsPage from "./pages/user/TicketsPage";
import ProfilePage from "./pages/user/ProfilePage";
import OrganizerLayout from "./components/layouts/OrganizerLayout";
import OrganizerDashboardPage from "./pages/organizer/OrganizerDashboardPage";
import CreateEventPage from "./pages/organizer/CreateEventPage";
import EditEventPage from "./pages/organizer/EditEventPage";
import MyEventsPage from "./pages/organizer/MyEventsPage";
import OrganizerEventDashboardPage from "./pages/organizer/OrganizerEventDashboardPage";
import ScanTicketPage from "./pages/organizer/ScanTicketPage";
import NotFoundPage from "./pages/errors/NotFoundPage";
import UnauthorizedPage from "./pages/errors/UnauthorizedPage";

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterUserPage />} />
        <Route path="/organizer/register" element={<RegisterOrganizerPage />} />
        <Route path="/check-email" element={<CheckEmailPage />} />
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />

        {/* User-only routes */}
        <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
          <Route path="/dashboard" element={<UserDashboardPage />} />
          <Route path="/events/:id/register" element={<RegistrationConfirmationPage />} />
          <Route path="/tickets" element={<TicketsPage />} />
          <Route path="/tickets/:registrationId" element={<TicketPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* Organizer-only routes, wrapped in the persistent sidebar layout */}
        <Route element={<ProtectedRoute allowedRoles={["organizer"]} />}>
          <Route element={<OrganizerLayout />}>
            <Route path="/organizer/dashboard" element={<OrganizerDashboardPage />} />
            <Route path="/organizer/events/new" element={<CreateEventPage />} />
            <Route path="/organizer/events" element={<MyEventsPage />} />
            <Route path="/organizer/events/:id" element={<OrganizerEventDashboardPage />} />
            <Route path="/organizer/events/:id/edit" element={<EditEventPage />} />
            <Route path="/organizer/scan" element={<ScanTicketPage />} />
            <Route path="/organizer/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
