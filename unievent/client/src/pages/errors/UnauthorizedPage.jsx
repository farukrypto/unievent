import { Link } from "react-router-dom";
import Button from "../../components/ui/Button";

const UnauthorizedPage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
      <p className="text-sm font-semibold text-red-600">403</p>
      <h1 className="text-3xl font-bold text-ink">You don&apos;t have access</h1>
      <p className="max-w-sm text-slate-600">
        Your account doesn&apos;t have permission to view this page.
      </p>
      <Link to="/">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
};

export default UnauthorizedPage;
