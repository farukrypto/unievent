import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import authService from "../../services/authService";

const STATUS = {
  LOADING: "loading",
  SUCCESS: "success",
  ERROR: "error",
};

const VerifyEmailPage = () => {
  const { token } = useParams();
  const [status, setStatus] = useState(STATUS.LOADING);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const verify = async () => {
      try {
        const result = await authService.verifyEmail(token);
        if (!isMounted) return;
        setStatus(STATUS.SUCCESS);
        setMessage(result.message);
      } catch (error) {
        if (!isMounted) return;
        setStatus(STATUS.ERROR);
        setMessage(error.message);
      }
    };

    verify();
    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <Card className="w-full max-w-md text-center">
        {status === STATUS.LOADING && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary-600" />
            <h1 className="mt-4 text-xl font-bold text-ink">Verifying your email…</h1>
          </>
        )}

        {status === STATUS.SUCCESS && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-50">
              <CheckCircle2 className="h-7 w-7 text-accent-600" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-ink">Email verified</h1>
            <p className="mt-2 text-sm text-slate-600">{message}</p>
            <Link to="/login" className="mt-6 block">
              <Button className="w-full">Sign In</Button>
            </Link>
          </>
        )}

        {status === STATUS.ERROR && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <XCircle className="h-7 w-7 text-red-600" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-ink">Verification failed</h1>
            <p className="mt-2 text-sm text-slate-600">{message}</p>
            <Link to="/login" className="mt-6 block">
              <Button variant="outline" className="w-full">
                Back to sign in
              </Button>
            </Link>
          </>
        )}
      </Card>
    </div>
  );
};

export default VerifyEmailPage;
