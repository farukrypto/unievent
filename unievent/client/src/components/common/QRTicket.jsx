import QRCode from "react-qr-code";
import { CalendarDays, MapPin, Clock, CheckCircle2 } from "lucide-react";

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/**
 * Ticket stub component. Renders the event info alongside a QR code
 * that encodes only the registration's UUID (registration.qrCode) -
 * no personal data is embedded, matching the backend's QR contract.
 */
const QRTicket = ({ registration }) => {
  const { event, qrCode, status } = registration;
  const isCheckedIn = status === "checked-in";

  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-white shadow-card">
      {/* Event header strip */}
      <div className="bg-primary-600 px-5 py-4 text-white">
        <p className="text-xs font-medium uppercase tracking-wide text-primary-100">
          Event Ticket
        </p>
        <h2 className="mt-0.5 line-clamp-1 text-lg font-bold">{event?.title}</h2>
      </div>

      <div className="space-y-2.5 px-5 py-4 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-primary-600" />
          {event?.date && formatDate(event.date)}
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-primary-600" />
          {event?.time}
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-primary-600" />
          {event?.venue}
        </div>
      </div>

      {/* Perforated divider */}
      <div className="relative h-0 border-t-2 border-dashed border-border">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-surface" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-surface" />
      </div>

      {/* QR section */}
      <div className="flex flex-col items-center gap-3 px-5 py-6">
        <div className="rounded-xl border border-border p-3">
          <QRCode value={qrCode} size={168} />
        </div>
        <p className="break-all text-center font-mono text-[11px] text-slate-400">
          {qrCode}
        </p>

        {isCheckedIn ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Checked In
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
            Registered
          </span>
        )}
      </div>
    </div>
  );
};

export default QRTicket;
