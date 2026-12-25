export default function Card({ className = '', children }) {
  return <section className={`border border-navy-100 bg-white p-6 ${className}`}>{children}</section>;
}
