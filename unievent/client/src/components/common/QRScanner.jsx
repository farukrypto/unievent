import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

const SCANNER_ELEMENT_ID = "unievent-qr-reader";

/**
 * Wraps html5-qrcode's Html5QrcodeScanner (the full end-to-end scanner UI,
 * including its own camera picker and permission handling) as a React
 * component. Renders into a fixed-id container div.
 *
 * Important lifecycle detail: Html5QrcodeScanner keeps a live camera
 * stream open. We MUST call .clear() on unmount or the camera stays on
 * and the browser keeps the "in use" indicator lit.
 *
 * onScanSuccess(decodedText) is called every time a code is decoded -
 * the parent is responsible for debouncing/pausing if needed (see
 * ScanTicketPage, which pauses scanning while showing a result).
 */
const QRScanner = ({ onScanSuccess, onScanError, isPaused }) => {
  const scannerRef = useRef(null);

  useEffect(() => {
    // Don't (re)initialize the camera while a result is being shown -
    // avoids double-firing scans of the same ticket while paused.
    if (isPaused) return;

    const scanner = new Html5QrcodeScanner(
      SCANNER_ELEMENT_ID,
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
      },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => onScanSuccess(decodedText),
      (errorMessage) => {
        // Fired continuously while no code is in view - not a real error,
        // so only forward it if the caller explicitly wants it.
        if (onScanError) onScanError(errorMessage);
      }
    );

    scannerRef.current = scanner;

    return () => {
      // clear() returns a promise; swallow rejection since it just means
      // the scanner was already stopped/never fully started.
      scannerRef.current?.clear().catch(() => {});
      scannerRef.current = null;
    };
  }, [isPaused, onScanSuccess, onScanError]);

  return <div id={SCANNER_ELEMENT_ID} className="mx-auto w-full max-w-md" />;
};

export default QRScanner;
