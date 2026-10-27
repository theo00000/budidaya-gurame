import type { ReactNode } from "react";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f6f8f4] text-[#173e35]">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <header className="border-b border-[#e2e8df] bg-white/80">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#758579]">
                Ruang pengelolaan
              </p>

              <p className="mt-1 text-sm font-medium text-[#244c3e]">
                Usaha budidaya gurame
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#dde8d9] bg-[#eef5ea] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#56865b]" />
              <span className="text-xs font-medium text-[#52704d]">
                Catatan usaha
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-5 pt-7 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-8 lg:px-10 lg:py-9">
          {children}

          <footer className="mt-10 border-t border-[#e2e8df] pt-5 text-xs leading-relaxed text-[#79867c]">
            Gurame · Tumbuh baik, tercatat rapi.
          </footer>
        </main>
      </div>
    </div>
  );
}
