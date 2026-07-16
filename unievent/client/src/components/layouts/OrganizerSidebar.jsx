import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, PlusCircle, CalendarRange, ScanLine, User, LogOut, Ticket } from "lucide-react";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/organizer/dashboard", icon: LayoutDashboard, end: true },
  { label: "Create Event", to: "/organizer/events/new", icon: PlusCircle },
  { label: "My Events", to: "/organizer/events", icon: CalendarRange },
  { label: "Scan Tickets", to: "/organizer/scan", icon: ScanLine },
  { label: "Profile", to: "/organizer/profile", icon: User },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
    isActive ? "bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-surface hover:text-ink"
  }`;

/**
 * Persistent sidebar for the organizer area, per the spec's
 * Dashboard / Create Event / My Events / Scan Tickets / Profile / Logout list.
 * Collapses to a top bar + slide-down panel on small screens.
 */
const OrganizerSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully.");
    navigate("/");
  };

  const SidebarContent = () => (
    <>
      <div className="px-2">
        <p className="truncate text-sm font-semibold text-ink">{user?.fullName}</p>
        <p className="truncate text-xs text-slate-500">{user?.department || "Organizer"}</p>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={linkClass}
            onClick={() => setIsMobileOpen(false)}
          >
            <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-surface hover:text-red-600"
      >
        <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
        Logout
      </button>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-white p-4 sm:flex">
        <div className="mb-6 flex items-center gap-2 px-2 font-extrabold text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white">
            <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          UniEvent
        </div>
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white px-4 py-3 sm:hidden">
        <div className="flex items-center gap-2 font-extrabold text-ink">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600 text-white">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          UniEvent
        </div>
        <button onClick={() => setIsMobileOpen((v) => !v)} aria-label="Toggle menu">
          {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {isMobileOpen && (
        <div className="flex flex-col gap-1 border-b border-border bg-white p-4 sm:hidden">
          <SidebarContent />
        </div>
      )}
    </>
  );
};

export default OrganizerSidebar;
