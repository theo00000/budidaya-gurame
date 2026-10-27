import type { ReactNode } from "react";

export default function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-[#e2e8df] bg-white p-5 shadow-[0_3px_16px_-10px_rgba(20,60,40,0.15)] sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}
