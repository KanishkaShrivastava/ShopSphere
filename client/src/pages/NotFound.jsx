import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-[7%] py-24 text-center">
      <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
        404 - Page Not Found
      </h1>
      <p className="mb-7 text-slate-600">
        The page you are looking for doesn&apos;t exist.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default NotFound;
