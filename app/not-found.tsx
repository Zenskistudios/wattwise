import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-muted">That page does not exist.</p>
      <Link href="/" className="mt-4 inline-block font-semibold text-brand underline">Back to dashboard</Link>
    </div>
  );
}
