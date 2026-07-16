import { useState } from "react";
import { Search } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import Footer from "../../components/layouts/Footer";
import EventCard from "../../components/common/EventCard";
import { useAuth } from "../../hooks/useAuth";
import { useEvents } from "../../hooks/useEvents";

const UserDashboardPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const { events, isLoading } = useEvents({ search });

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h1 className="text-2xl font-bold text-ink">
            Welcome, {user?.fullName?.split(" ")[0]}
          </h1>
          <p className="mt-1 text-slate-600">
            Browse upcoming events and register with a single tap.
          </p>

          <div className="relative mt-6 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events by title or venue"
              className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-4 text-sm
                placeholder:text-slate-400"
            />
          </div>

          <div className="mt-8">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-64 animate-pulse rounded-2xl border border-border bg-white"
                  />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border py-16 text-center text-slate-500">
                No events match your search.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event._id} event={event} linkTo={`/events/${event._id}`} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default UserDashboardPage;
