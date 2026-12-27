export default function Card({ className = '', children }) {
  return <section className={`rounded-xl border border-navy-100 bg-white p-5 shadow-card sm:p-6 ${className}`}>{children}</section>;
}
