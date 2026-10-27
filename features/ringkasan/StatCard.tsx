type StatCardProps = {
  label: string;
  value: string;
  catatan: string;
  unit?: string;
  dark?: boolean;
};

export default function StatCard({
  label,
  value,
  catatan,
  unit,
  dark = false,
}: StatCardProps) {
  return (
    <section
      className={`relative min-w-0 overflow-hidden rounded-2xl border p-5 sm:p-6 ${
        dark ? "border-[#174d3b] bg-[#174d3b]" : "border-[#e2e8df] bg-white"
      }`}
    >
      {dark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border-[20px] border-white/5"
        />
      )}

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`text-xs font-medium leading-relaxed ${
              dark ? "text-emerald-100" : "text-slate-600"
            }`}
          >
            {label}
          </p>

          <span
            aria-hidden="true"
            className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
              dark ? "bg-lime-300" : "bg-[#98b48a]"
            }`}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-baseline gap-1.5">
          <p
            className={`break-words text-2xl font-semibold tracking-tight tabular-nums sm:text-[28px] ${
              dark ? "text-white" : "text-[#173e35]"
            }`}
          >
            {value}
          </p>

          {unit && (
            <span
              className={`text-xs ${
                dark ? "text-emerald-100" : "text-slate-500"
              }`}
            >
              {unit}
            </span>
          )}
        </div>

        <div
          className={`mt-5 border-t pt-3 ${
            dark ? "border-white/15" : "border-[#edf0e9]"
          }`}
        >
          <p
            className={`text-[11px] leading-relaxed ${
              dark ? "text-emerald-100/90" : "text-slate-500"
            }`}
          >
            {catatan}
          </p>
        </div>
      </div>
    </section>
  );
}
