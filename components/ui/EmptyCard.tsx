export default function EmptyState({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
      {children}
    </p>
  );
}
