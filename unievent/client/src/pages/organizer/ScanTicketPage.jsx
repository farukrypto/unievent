import { useCallback, useState } from "react";
import { CheckCircle2, XCircle, TriangleAlert, ScanLine } from "lucide-react";
import QRScanner from "../../components/common/QRScanner";
import Button from "../../components/ui/Button";
import registrationService from "../../services/registrationService";

const RESULT_CONFIG = {
  valid: {
    icon: CheckCircle2,
    iconClass: "text-accent-600 bg-accent-50",
    heading: "Check-In Successful",
    headingClass: "text-accent-700",
  },
  "already-checked-in": {
    icon: TriangleAlert,
    iconClass: "text-amber-600 bg-amber-50",
    heading: "Already Checked In",
    headingClass: "text-amber-700",
  },
  invalid: {
    icon: XCircle,
    iconClass: "text-red-600 bg-red-50",
    heading: "Invalid Ticket",
    headingClass: "text-red-700",
  },
};

/**
 * Organizer's QR check-in screen. Uses the phone's browser camera
 * (via QRScanner / html5-qrcode) rather than a separate native app,
 * per the confirmed flow decision.
 */
const ScanTicketPage = () => {
  const [result, setResult] = useState(null); // { result, message, data } from the API
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScanSuccess = useCallback(
    async (decodedText) => {
      // Ignore scans while we're already processing one or showing a result -
      // the camera keeps firing onScanSuccess repeatedly for the same code
      // until the scanner is torn down.
      if (isProcessing || result) return;

      setIsProcessing(true);
      try {
        const response = await registrationService.scanTicket(decodedText);
        setResult(response);
      } catch (err) {
        setResult({ result: "invalid", message: err.message });
      } finally {
        setIsProcessing(false);
      }
    },
    [isProcessing, result]
  );

  const handleScanNext = () => {
    setResult(null);
  };

  const config = result ? RESULT_CONFIG[result.result] : null;

  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:px-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-ink">Scan Tickets</h1>
        <p className="mt-1 text-slate-600">
          Point the camera at an attendee&apos;s QR ticket to check them in.
        </p>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-soft">
        {!result ? (
          <>
            <QRScanner onScanSuccess={handleScanSuccess} isPaused={isProcessing} />
            {isProcessing && (
              <p className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-500">
                <ScanLine className="h-4 w-4 animate-pulse" aria-hidden="true" />
                Verifying ticket…
              </p>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <span
              className={`flex h-16 w-16 items-center justify-center rounded-full ${config.iconClass}`}
            >
              <config.icon className="h-8 w-8" aria-hidden="true" />
            </span>
            <h2 className={`text-xl font-bold ${config.headingClass}`}>{config.heading}</h2>
            <p className="text-sm text-slate-600">{result.message}</p>

            {result.data && (
              <div className="mt-2 w-full rounded-xl bg-surface px-4 py-3 text-sm text-slate-700">
                <p className="font-semibold text-ink">{result.data.attendeeName}</p>
                <p>{result.data.eventTitle}</p>
              </div>
            )}

            <Button className="mt-4 w-full" onClick={handleScanNext}>
              Scan Next Ticket
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScanTicketPage;
