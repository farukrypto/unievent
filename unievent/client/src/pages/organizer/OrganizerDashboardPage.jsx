import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarRange, Users, CheckCircle2, Clock3, PlusCircle } from "lucide-react";
import StatCard from "../../components/common/StatCard";
import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import eventService from "../../services/eventService";

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const OrganizerDashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const { data } = await eventService.getOrganizerDashboardSummary();
        if (isMounted) setSummary(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Welcome, {user?.fullName?.split(" ")[0]}</h1>
          <p className="mt-1 text-slate-600">Here's how your events are doing.</p>
        </div>
        <Link to="/organizer/events/new">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Event
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-white" />
          ))}
        </div>
      ) : error ? (
        <p className="mt-8 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Events" value={summary.totalEvents} icon={CalendarRange} tone="primary" />
            <StatCard label="Total Registrations" value={summary.totalRegistrations} icon={Users} tone="slate" />
            <StatCard label="Checked In" value={summary.checkedIn} icon={CheckCircle2} tone="accent" />
            <StatCard label="Pending Check-in" value={summary.pendingCheckIn} icon={Clock3} tone="amber" />
          </div>

          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Recent Events</h2>
              <Link to="/organizer/events" className="text-sm font-medium text-primary-600 hover:underline">
                View all
              </Link>
            </div>

            {summary.recentEvents.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-border py-16 text-center text-slate-500">
                You haven't created any events yet.
              </div>
            ) : (
              <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-white">
                {summary.recentEvents.map((event, i) => (
                  <Link
                    key={event._id}
                    to={`/organizer/events/${event._id}`}
                    className={`flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface ${
                      i !== summary.recentEvents.length - 1 ? "border-b border-border" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{event.title}</p>
                      <p className="text-sm text-slate-500">{event.venue}</p>
                    </div>
                    <span className="shrink-0 text-sm text-slate-500">{formatDate(event.date)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default OrganizerDashboardPage;
