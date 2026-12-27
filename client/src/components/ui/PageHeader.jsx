export default function PageHeader({ title, intro, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {intro && <p className="mt-1.5 text-sm text-navy-600">{intro}</p>}
      </div>
      {children}
    </div>
  );
}
