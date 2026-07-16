import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

/**
 * Card used to display a single event in a grid - on the landing page,
 * the user dashboard's "Upcoming Events", and search results.
 * linkTo controls where the card navigates (public details vs authed details).
 */
const EventCard = ({ event, linkTo }) => {
  return (
    <Link
      to={linkTo ?? `/events/${event._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border
        bg-white shadow-soft transition-shadow hover:shadow-card"
    >
      <div className="aspect-[16/9] w-full overflow-hidden bg-surface">
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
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
          <span>
            {formatDate(event.date)} · {event.time}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">{event.venue}</span>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
