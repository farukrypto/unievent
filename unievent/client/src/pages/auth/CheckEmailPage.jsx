import { MailCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import authService from "../../services/authService";
import { useState } from "react";
import toast from "react-hot-toast";

const CheckEmailPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || "");
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleResend = async () => {
    if (!email) return;
    setIsResending(true);
    try {
      await authService.resendVerification(email);
      toast.success("Verification code sent again.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsResending(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!email || !code) {
      toast.error("Please enter both email and verification code.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.verifyEmailCode({ email, code });
      toast.success(result.message);
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <Card className="w-full max-w-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50">
          <MailCheck className="h-7 w-7 text-primary-600" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-ink">Enter your verification code</h1>
        <p className="mt-2 text-sm text-slate-600">
          {email ? (
            <>We sent a 6-digit verification code to <span className="font-medium text-ink">{email}</span>.</>
          ) : (
            "Enter your email and the 6-digit code we sent to verify your account."
          )}
        </p>

        <form onSubmit={handleVerify} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              placeholder="you@university.edu"
              required
            />
          </div>

          <div>
            <label htmlFor="code" className="mb-2 block text-sm font-medium text-slate-700">
              Verification code
            </label>
            <input
              id="code"
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              placeholder="123456"
              maxLength={6}
              required
            />
          </div>

          <div className="space-y-3">
            <Button type="submit" isLoading={isLoading} className="w-full">
              Verify account
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleResend}
              isLoading={isResending}
              disabled={!email}
              className="w-full"
            >
              Resend verification code
            </Button>
          </div>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600">
          <Link to="/login" className="font-semibold text-primary-600 hover:underline">
            Back to sign in
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default CheckEmailPage;
