export default function ProgressBar({
  value,
  max,
}: {
  value: number;
  max: number;
}) {
  const persen = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-1.5 w-full rounded-full bg-gray-200">
      <div
        className="h-full rounded-full bg-lime-600"
        style={{ width: `${persen}%` }}
      />
    </div>
  );
}
