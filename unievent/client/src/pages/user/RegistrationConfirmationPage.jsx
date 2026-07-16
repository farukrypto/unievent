import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Clock, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../../components/layouts/Navbar";
import Footer from "../../components/layouts/Footer";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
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

const RegistrationConfirmationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const { data } = await eventService.getEventById(id);
        if (isMounted) setEvent(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      const result = await registrationService.registerForEvent(id);
      toast.success("Registration confirmed!");
      // Navigate straight to the newly created ticket's QR screen
      navigate(`/tickets/${result.data._id}`, { replace: true });
    } catch (err) {
      toast.error(err.message);
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <h1 className="text-xl font-bold text-ink">Something went wrong</h1>
          <p className="text-slate-600">{error || "Event not found."}</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          <h1 className="text-xl font-bold text-ink">Confirm your registration</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review the event details below before generating your QR ticket.
          </p>

          <div className="mt-5 rounded-xl border border-border bg-surface p-4">
            <h2 className="font-semibold text-ink">{event.title}</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 shrink-0 text-primary-600" />
                {formatDate(event.date)}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-primary-600" />
                {event.time}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-primary-600" />
                {event.venue}
              </div>
            </div>
          </div>

          <Button
            className="mt-6 w-full"
            onClick={handleConfirm}
            isLoading={isSubmitting}
          >
            Confirm Registration
          </Button>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default RegistrationConfirmationPage;
