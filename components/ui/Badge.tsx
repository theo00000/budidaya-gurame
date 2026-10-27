const warna = {
  hijau: "bg-emerald-100 text-emerald-800",
  kuning: "bg-amber-100 text-amber-800",
  abu: "bg-gray-100 text-gray-700",
  biru: "bg-sky-100 text-sky-800",
};

export default function Badge({
  nada = "abu",
  children,
}: {
  nada?: keyof typeof warna;
  children: React.ReactNode;
}) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs ${warna[nada]}`}>
      {children}
    </span>
  );
}
