import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Clock, ArrowLeft } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import Footer from "../../components/layouts/Footer";
import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import eventService from "../../services/eventService";

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await eventService.getEventById(id);
        if (isMounted) setEvent(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleGetTicket = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/events/${id}/register` } } });
      return;
    }
    navigate(`/events/${id}/register`);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <h1 className="text-xl font-bold text-ink">Event not found</h1>
          <p className="text-slate-600">{error || "This event may have been removed."}</p>
          <Button variant="outline" onClick={() => navigate("/")}>
            Back to home
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const isPast = new Date(event.date) < new Date();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          <div className="aspect-[16/7] w-full overflow-hidden rounded-2xl bg-surface">
            {event.image ? (
              <img
                src={event.image}
                alt={event.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-300">
                <CalendarDays className="h-12 w-12" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-8 sm:flex-row">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-ink">{event.title}</h1>
              <p className="mt-1 text-sm text-slate-500">
                Organized by {event.organizer?.fullName}
                {event.organizer?.department ? ` · ${event.organizer.department}` : ""}
              </p>

              <p className="mt-6 whitespace-pre-line leading-relaxed text-slate-700">
                {event.description}
              </p>
            </div>

            <aside className="w-full shrink-0 sm:w-72">
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{formatDate(event.date)}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <p className="text-sm text-slate-700">{event.time}</p>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <p className="text-sm text-slate-700">{event.venue}</p>
                </div>

                <div className="mt-5">
                  {isPast ? (
                    <Button disabled className="w-full">
                      Event has ended
                    </Button>
                  ) : role === "organizer" ? (
                    <p className="text-center text-sm text-slate-500">
                      Organizer accounts can&apos;t register for events.
                    </p>
                  ) : (
                    <Button className="w-full" onClick={handleGetTicket}>
                      Get Ticket
                    </Button>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default EventDetailsPage;
