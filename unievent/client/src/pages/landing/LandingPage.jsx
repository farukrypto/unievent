import { Link } from "react-router-dom";
import { UserPlus, QrCode, ScanLine } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import Footer from "../../components/layouts/Footer";
import Button from "../../components/ui/Button";
import EventCard from "../../components/common/EventCard";
import { useEvents } from "../../hooks/useEvents";
import { useAuth } from "../../hooks/useAuth";

const HOW_IT_WORKS = [
  {
    icon: UserPlus,
    title: "Register",
    description: "Sign up and pick an event you want to attend.",
  },
  {
    icon: QrCode,
    title: "Receive QR Ticket",
    description: "Confirm your registration and get a unique QR ticket instantly.",
  },
  {
    icon: ScanLine,
    title: "Organizer Scans QR",
    description: "Show your ticket at the door - the organizer scans it to check you in.",
  },
];

const LandingPage = () => {
  const { events, isLoading } = useEvents({});
  const { isAuthenticated, role } = useAuth();
  const upcomingEvents = events.slice(0, 6);
  const dashboardPath = role === "organizer" ? "/organizer/dashboard" : "/dashboard";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-20 text-center sm:px-6">
            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
              Host University Events
              <br />
              Without Paper Tickets
            </h1>
            <p className="max-w-lg text-slate-600">
              Create events, register attendees, and verify entry using QR codes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {isAuthenticated ? (
                <>
                  <Link to={dashboardPath}>
                    <Button size="lg">Go to Dashboard</Button>
                  </Link>
                  <a href="/#events">
                    <Button variant="outline" size="lg">
                      Browse Events
                    </Button>
                  </a>
                </>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="outline" size="lg">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/organizer/register">
                    <Button size="lg">Create Event</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Upcoming Events */}
        <section id="events" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink">Upcoming Events</h2>
              <p className="mt-1 text-slate-600">See what&apos;s happening on campus.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl border border-border bg-surface"
                />
              ))}
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-16 text-center text-slate-500">
              No upcoming events yet. Check back soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((event) => (
                <EventCard key={event._id} event={event} linkTo={`/events/${event._id}`} />
              ))}
            </div>
          )}
        </section>

        {/* How It Works */}
        <section className="border-t border-border bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="text-center text-2xl font-bold text-ink">How It Works</h2>
            <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
              {HOW_IT_WORKS.map((step) => (
                <div key={step.title} className="flex flex-col items-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                    <step.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
