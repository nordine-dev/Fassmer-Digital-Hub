export default function Card({ className = '', children }) {
  return <section className={`rounded-xl border border-navy-100 bg-white p-6 shadow-sm ${className}`}>{children}</section>;
}
