import Link from "next/link";
export default function NotFound() {
  return <main className="state-page"><strong>404</strong><h1>Page not found</h1>
    <p>This page may have moved or may no longer be available.</p><Link href="/">Return home</Link></main>;
}
