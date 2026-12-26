/** Slim bar at the top of every page: this is an application project, not a Fassmer product. */
export default function DemoNotice() {
  return (
    <p role="note" className="bg-navy-800 px-4 py-1.5 text-center text-xs leading-relaxed text-balance text-navy-200">
      <span className="font-semibold text-white">Independent Demo Project</span> – Eigenständig entwickeltes Bewerbungsprojekt. Keine offizielle Anwendung der Fassmer GmbH.
    </p>
  );
}
