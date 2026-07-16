import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CalendarDays,
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  Clock3,
  Pencil,
  Trash2,
  ScanLine,
} from "lucide-react";
import StatCard from "../../components/common/StatCard";
import Button from "../../components/ui/Button";
import eventService from "../../services/eventService";
import registrationService from "../../services/registrationService";

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const OrganizerEventDashboardPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      setIsLoading(true);
      try {
        const [eventRes, statsRes, attendeesRes] = await Promise.all([
          eventService.getEventById(id),
          eventService.getEventStats(id),
          registrationService.getEventAttendees(id),
        ]);
        if (!isMounted) return;
        setEvent(eventRes.data);
        setStats(statsRes.data);
        setAttendees(attendeesRes.data);
      } catch (err) {
        if (isMounted) toast.error(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await eventService.deleteEvent(id);
      toast.success("Event deleted.");
      navigate("/organizer/events");
    } catch (err) {
      toast.error(err.message);
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (!event || !stats) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      {/* Event details header */}
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-surface sm:w-64">
          {event.image ? (
            <img src={event.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300">
              <CalendarDays className="h-10 w-10" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex-1">
          <h1 className="text-2xl font-bold text-ink">{event.title}</h1>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {event.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-primary-600" /> {formatDate(event.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary-600" /> {event.time}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-primary-600" /> {event.venue}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link to={`/organizer/events/${id}/edit`}>
              <Button variant="outline" size="sm">
                <Pencil className="h-4 w-4" /> Edit Event
              </Button>
            </Link>
            <Link to="/organizer/scan">
              <Button variant="accent" size="sm">
                <ScanLine className="h-4 w-4" /> Scan Tickets
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Registrations" value={stats.totalRegistrations} icon={Users} tone="primary" />
        <StatCard label="Checked In" value={stats.checkedIn} icon={CheckCircle2} tone="accent" />
        <StatCard label="Pending Check-in" value={stats.pendingCheckIn} icon={Clock3} tone="amber" />
      </div>

      {/* Attendees */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-ink">Attendees</h2>

        {attendees.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border py-16 text-center text-slate-500">
            No one has registered yet.
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendees.map((reg) => (
                  <tr key={reg._id} className="border-b border-border last:border-0">
                    <td className="px-5 py-3 font-medium text-ink">{reg.user?.fullName}</td>
                    <td className="px-5 py-3 text-slate-600">{reg.user?.email}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          reg.status === "checked-in"
                            ? "bg-accent-50 text-accent-700"
                            : "bg-primary-50 text-primary-700"
                        }`}
                      >
                        {reg.status === "checked-in" ? "Checked In" : "Registered"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-card">
            <h3 className="text-lg font-bold text-ink">Delete this event?</h3>
            <p className="mt-2 text-sm text-slate-600">
              This will permanently delete &quot;{event.title}&quot; and all of its registrations.
              This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={handleDelete}
                isLoading={isDeleting}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerEventDashboardPage;
