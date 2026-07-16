import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, PlusCircle } from "lucide-react";
import Button from "../../components/ui/Button";
import eventService from "../../services/eventService";

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const MyEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await eventService.getMyEvents();
        setEvents(data);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-ink">My Events</h1>
        <Link to="/organizer/events/new">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Event
          </Button>
        </Link>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-2xl border border-border bg-white" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center text-slate-500">
            You haven&apos;t created any events yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <Link
                key={event._id}
                to={`/organizer/events/${event._id}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-soft transition-shadow hover:shadow-card"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-surface">
                  {event.image ? (
                    <img src={event.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <CalendarDays className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="line-clamp-1 font-semibold text-ink">{event.title}</h3>
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {formatDate(event.date)} · {event.time}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="line-clamp-1">{event.venue}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEventsPage;
