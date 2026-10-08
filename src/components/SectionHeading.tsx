export default function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-semibold leading-tight tracking-[-0.48px]">{title}</h2>
      {sub && <p className="mt-1 text-xl text-mute">{sub}</p>}
    </div>
  );
}
