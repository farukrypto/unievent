import { User, Mail, Phone, Building2, ShieldCheck } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Card from "../../components/ui/Card";

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 border-b border-border py-3 last:border-0">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="truncate text-sm font-medium text-ink">{value}</p>
    </div>
  </div>
);

/**
 * Read-only profile view. Shared between user and organizer roles -
 * department only renders when present (organizer accounts).
 */
const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-bold text-ink">Profile</h1>
      <p className="mt-1 text-slate-600">Your account information.</p>

      <Card className="mt-6">
        <InfoRow icon={User} label="Full Name" value={user.fullName} />
        <InfoRow icon={Mail} label="Email" value={user.email} />
        <InfoRow icon={Phone} label="Phone" value={user.phone} />
        {user.department && (
          <InfoRow icon={Building2} label="Department" value={user.department} />
        )}
        <InfoRow
          icon={ShieldCheck}
          label="Account Type"
          value={user.role === "organizer" ? "Organizer" : "Attendee"}
        />
      </Card>
    </div>
  );
};

export default ProfilePage;
