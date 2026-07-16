import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Ticket } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Button from "../ui/Button";

const Navbar = () => {
  const { isAuthenticated, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const dashboardPath = role === "organizer" ? "/organizer/dashboard" : "/dashboard";

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  const navLinks = isAuthenticated
    ? [
      { label: "Events", to: "/#events" },
      ...(role === "user" ? [{ label: "My Tickets", to: "/tickets" }] : []),
    ]
    : [
      { label: "Home", to: "/" },
      { label: "Events", to: "/#events" },
    ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white">
            <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          UniEvent
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.to}
              href={link.to}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-ink">
                Sign In
              </Link>
              <Link to="/organizer/register">
                <Button size="sm">Create Event</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="rounded-lg p-2 text-ink md:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu panel */}
      {isMenuOpen && (
        <div className="border-t border-border bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.to}
                href={link.to}
                className="py-1.5 text-sm font-medium text-slate-600"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="py-1.5 text-sm font-medium text-slate-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="py-1.5 text-sm font-medium text-slate-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="py-1.5 text-sm font-medium text-slate-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Register
                </Link>
                <Link to="/organizer/register" onClick={() => setIsMenuOpen(false)}>
                  <Button size="sm" className="w-full">
                    Create Event
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
