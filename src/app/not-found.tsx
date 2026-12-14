import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-bg px-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-muted">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">This page isn&apos;t on the track</h1>
        <p className="mt-3 text-muted">The link may be old, or the course moved. Pick up where you left off instead.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/dashboard" className="inline-flex h-11 items-center rounded-xl bg-brand px-4 font-semibold text-brand-ink">
            Go to dashboard
          </Link>
          <Link href="/courses" className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-4 font-semibold">
            Browse courses
          </Link>
        </div>
      </div>
    </main>
  );
}
