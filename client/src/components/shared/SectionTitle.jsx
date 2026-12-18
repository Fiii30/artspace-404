export default function SectionTitle({ children, action }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <h2 className="text-3xl font-extrabold uppercase tracking-tight md:text-4xl">
        {children}
      </h2>

      {action}
    </div>
  );
}
