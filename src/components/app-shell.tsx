import { Link } from "@tanstack/react-router";
import {
  CalendarCheck2,
  CalendarDays,
  Car,
  IdCard,
  LayoutDashboard,
  Plus,
  Sparkles,
  Tags,
  Users,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { NewAppointmentDialog } from "@/components/new-appointment-dialog";
import { Button } from "@/components/ui/button";
import { TERMS, type Mode } from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";
import { cn } from "@/lib/utils";

const MODES: { value: Mode; icon: typeof Sparkles; short: string }[] = [
  { value: "beauty", icon: Sparkles, short: "Salon Beauty" },
  { value: "auto", icon: Wrench, short: "Warsztat Samochodowy" },
];

function ModeSwitcher({ className }: { className?: string }) {
  const { mode, setMode } = useBookflow();
  return (
    <div
      role="group"
      aria-label="Tryb branżowy"
      className={cn("grid grid-cols-2 gap-1 rounded-xl border bg-muted p-1", className)}
    >
      {MODES.map((m) => {
        const active = mode === m.value;
        return (
          <button
            key={m.value}
            type="button"
            aria-pressed={active}
            onClick={() => setMode(m.value)}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold whitespace-nowrap outline-hidden transition-all focus-visible:ring-3 focus-visible:ring-ring/40",
              active
                ? "bg-primary text-primary-foreground shadow-pop"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <m.icon className="size-4 shrink-0" />
            {TERMS[m.value].modeLabel}
          </button>
        );
      })}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, mode, terms, openNewAppointment } = useBookflow();

  const nav = [
    { to: "/", label: "Pulpit", short: "Pulpit", icon: LayoutDashboard },
    { to: "/kalendarz", label: "Kalendarz", short: "Kalendarz", icon: CalendarDays },
    { to: "/klienci", label: "Klienci", short: "Klienci", icon: Users },
    {
      to: "/karty",
      label: terms.recordsNav,
      short: terms.recordsShort,
      icon: mode === "auto" ? Car : IdCard,
    },
    { to: "/uslugi", label: "Usługi i Cennik", short: "Usługi", icon: Tags },
  ] as const;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur-sm">
        <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-pop">
              <CalendarCheck2 className="size-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              BookFlow <span className="text-primary">Pro</span>
            </span>
          </Link>
          <div className="hidden flex-1 justify-center md:flex">
            <ModeSwitcher />
          </div>
          <Button
            onClick={() => openNewAppointment()}
            className="ml-auto h-11 shrink-0 rounded-xl px-4 font-semibold shadow-pop md:ml-0"
          >
            <Plus className="size-4" /> Nowa wizyta
          </Button>
        </div>
        <div className="px-4 pb-3 md:hidden">
          <ModeSwitcher className="[&_button]:px-1.5 [&_button]:text-xs" />
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 flex-col border-r bg-sidebar p-3 md:flex">
          <nav aria-label="Nawigacja główna" className="flex flex-col gap-1">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:bg-accent data-[status=active]:font-semibold data-[status=active]:text-accent-foreground"
              >
                <item.icon className="size-4.5 shrink-0" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto rounded-xl border bg-muted/60 p-3 text-xs text-muted-foreground">
            <div className="font-semibold text-foreground">Tryb: {terms.modeLabel}</div>
            Dane przykładowe — zmiany nie są jeszcze zapisywane na stałe.
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 pt-5 pb-24 md:pb-8 lg:px-8 lg:pt-7">
          <div className="mx-auto max-w-6xl">
            {ready ? (
              children
            ) : (
              <div className="grid gap-4" aria-busy="true" aria-label="Ładowanie">
                <div className="h-10 w-56 animate-pulse rounded-lg bg-muted" />
                <div className="h-28 animate-pulse rounded-xl bg-muted" />
                <div className="h-72 animate-pulse rounded-xl bg-muted" />
              </div>
            )}
          </div>
        </main>
      </div>

      <nav
        aria-label="Nawigacja dolna"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {nav.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className="flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground data-[status=active]:font-semibold data-[status=active]:text-primary"
          >
            <item.icon className="size-5" />
            <span className="max-w-full truncate px-1">{item.short}</span>
          </Link>
        ))}
      </nav>

      <NewAppointmentDialog />
    </div>
  );
}
