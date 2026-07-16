import { Link } from "react-router-dom";
import { Ticket, Github } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
          <div>
            <Link to="/" className="flex items-center gap-2 font-extrabold text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600 text-white">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              UniEvent
            </Link>
            <p className="mt-2 max-w-xs text-sm text-slate-500">
              Event registration and QR check-in for university events.
            </p>
          </div>

          <div className="flex gap-16">
            <div>
              <h4 className="text-sm font-semibold text-ink">Quick Links</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li><a href="/#events" className="hover:text-ink">Browse Events</a></li>
                <li><a href="/#how-it-works" className="hover:text-ink">How It Works</a></li>
                <li>
                  <a href="mailto:support@unievent.app" className="hover:text-ink">
                    Contact Support
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-ink">Contact</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li>support@unievent.app</li>
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-ink"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" /> GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-10 border-t border-border pt-6 text-xs text-slate-400">
          © {new Date().getFullYear()} UniEvent. Built as a university project.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
