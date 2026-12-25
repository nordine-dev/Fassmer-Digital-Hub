export default function PageHeader({ title, intro, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <div aria-hidden="true" className="mt-3 h-1 w-12 bg-accent" />
        {intro && <p className="mt-3 text-sm text-navy-600">{intro}</p>}
      </div>
      {children}
    </div>
  );
}
