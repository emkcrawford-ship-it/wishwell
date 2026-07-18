export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-6 py-12">
      <div className="h-3 w-32 rounded-full bg-navy/10" />
      <div className="mt-3 h-8 w-2/3 rounded-full bg-navy/10" />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-40 rounded-2xl bg-navy/5" />
        ))}
      </div>
    </div>
  );
}
