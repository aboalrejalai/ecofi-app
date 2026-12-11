import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-gold">Not found</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">This site is not monitored by ECOFI</h1>
      <p className="mt-2 text-sm text-muted">The page or site you are looking for does not exist in the demo dataset.</p>
      <Link href="/platform" className="mt-6 rounded-full bg-navy px-8 py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
        Back to the map
      </Link>
    </div>
  );
}
