import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Clock, QrCode } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import Footer from "../../components/layouts/Footer";
import registrationService from "../../services/registrationService";

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const STATUS_STYLES = {
  registered: "bg-primary-50 text-primary-700",
  "checked-in": "bg-accent-50 text-accent-700",
};

const TicketRow = ({ registration }) => {
  const { event, status, _id } = registration;

  return (
    <Link
      to={`/tickets/${_id}`}
      className="flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-soft transition-shadow hover:shadow-card"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <QrCode className="h-6 w-6" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-1 font-semibold text-ink">{event?.title}</h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" /> {event?.date && formatDate(event.date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {event?.time}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {event?.venue}
          </span>
        </div>
      </div>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
      >
        {status === "checked-in" ? "Checked In" : "Registered"}
      </span>
    </Link>
  );
};

const TicketsPage = () => {
  const [tickets, setTickets] = useState({ upcoming: [], past: [] });
  const [activeTab, setActiveTab] = useState("upcoming");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await registrationService.getMyTickets();
        setTickets(data);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const activeList = tickets[activeTab];

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <h1 className="text-2xl font-bold text-ink">My Tickets</h1>

          {/* Tabs */}
          <div className="mt-6 inline-flex rounded-xl border border-border bg-white p-1">
            {["upcoming", "past"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? "bg-primary-600 text-white"
                    : "text-slate-600 hover:text-ink"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-white" />
              ))
            ) : activeList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border py-16 text-center text-slate-500">
                No {activeTab} tickets yet.
              </div>
            ) : (
              activeList.map((registration) => (
                <TicketRow key={registration._id} registration={registration} />
              ))
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TicketsPage;
