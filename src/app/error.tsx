"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="shell py-20">
      <h1 className="text-3xl font-bold tracking-tight">This page could not be loaded</h1>
      <p className="mt-2 text-muted">The clinic system did not respond. Please try again.</p>
      <button type="button" className="btn-primary mt-6" onClick={reset}>Try again</button>
    </div>
  );
}
