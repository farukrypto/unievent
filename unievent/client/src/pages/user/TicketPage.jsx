import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import Footer from "../../components/layouts/Footer";
import QRTicket from "../../components/common/QRTicket";
import Button from "../../components/ui/Button";
import registrationService from "../../services/registrationService";

const TicketPage = () => {
  const { registrationId } = useParams();
  const navigate = useNavigate();

  const [registration, setRegistration] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const { data } = await registrationService.getTicketById(registrationId);
        if (isMounted) setRegistration(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [registrationId]);

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />

      <main className="flex flex-1 flex-col items-center px-4 py-12">
        <div className="w-full max-w-sm">
          <button
            type="button"
            onClick={() => navigate("/tickets")}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            My Tickets
          </button>

          {isLoading && (
            <div className="flex justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-border bg-white p-6 text-center">
              <p className="text-slate-600">{error}</p>
              <Button variant="outline" className="mt-4" onClick={() => navigate("/tickets")}>
                Back to My Tickets
              </Button>
            </div>
          )}

          {registration && (
            <>
              <h1 className="mb-4 text-center text-xl font-bold text-ink">
                Your QR Ticket
              </h1>
              <QRTicket registration={registration} />
              <p className="mt-4 text-center text-xs text-slate-500">
                Show this QR code at the entrance to check in.
              </p>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TicketPage;
