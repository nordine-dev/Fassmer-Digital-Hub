export default function PageHeader({ title, intro, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {intro && <p className="mt-1 text-sm text-navy-600">{intro}</p>}
      </div>
      {children}
    </div>
  );
}
