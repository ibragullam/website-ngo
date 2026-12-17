"use client";
export default function RouteError({ retry }: { retry: () => void }) {
  return <main className="state-page"><h1>This page couldn’t load</h1>
    <p role="alert">Please check your connection and try again.</p>
    <button onClick={retry}>Try again</button></main>;
}
