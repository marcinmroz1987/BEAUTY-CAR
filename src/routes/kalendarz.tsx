import { createFileRoute } from "@tanstack/react-router";
import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { pl } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AppointmentRow } from "@/components/appointment-row";
import { EmptyState, PageHeader, Panel } from "@/components/page-header";
import { StatusBadge } from "@/components/status-control";
import { Button } from "@/components/ui/button";
import { sortByDateTime, toDateKey } from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/kalendarz")({
  validateSearch: (search: Record<string, unknown>): { widok?: string; data?: string } => {
    const widok = search["widok"];
    const data = search["data"];
    return {
      ...(typeof widok === "string" ? { widok } : {}),
      ...(typeof data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data) ? { data } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Kalendarz — BookFlow Pro" },
      { name: "description", content: "Dzienny i tygodniowy plan wizyt ze statusami." },
      { property: "og:title", content: "Kalendarz — BookFlow Pro" },
      { property: "og:description", content: "Dzienny i tygodniowy plan wizyt ze statusami." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CalendarPage,
});

const HOURS = Array.from({ length: 11 }, (_, i) => i + 8);

function CalendarPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { appointments, today, getClient, getService, openNewAppointment } = useBookflow();

  const view = search.widok === "tydzien" ? "tydzien" : "dzien";
  const dateKey = search.data ?? today;
  const date = parseISO(dateKey);
  const weekStart = startOfWeek(date, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => toDateKey(addDays(weekStart, i)));

  const go = (data: string) => navigate({ to: ".", search: (prev) => ({ ...prev, data }) });
  const step = (dir: number) => go(toDateKey(addDays(date, dir * (view === "tydzien" ? 7 : 1))));
  const setView = (widok: string) => navigate({ to: ".", search: (prev) => ({ ...prev, widok }) });

  const dayAppointments = sortByDateTime(appointments.filter((a) => a.date === dateKey));
  const rangeLabel =
    view === "dzien"
      ? format(date, "EEEE, d MMMM yyyy", { locale: pl })
      : `${format(weekStart, "d MMM", { locale: pl })} – ${format(addDays(weekStart, 6), "d MMM yyyy", { locale: pl })}`;

  return (
    <>
      <PageHeader title="Kalendarz" subtitle="Plan wizyt — zmień status jednym kliknięciem.">
        <div
          role="group"
          aria-label="Widok kalendarza"
          className="grid grid-cols-2 rounded-lg border bg-muted p-1"
        >
          {(["dzien", "tydzien"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "h-9 rounded-md px-4 text-sm font-semibold",
                view === v ? "bg-card text-foreground shadow-card" : "text-muted-foreground",
              )}
            >
              {v === "dzien" ? "Dzień" : "Tydzień"}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="size-10"
          aria-label="Poprzedni"
          onClick={() => step(-1)}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-10"
          aria-label="Następny"
          onClick={() => step(1)}
        >
          <ChevronRight className="size-4" />
        </Button>
        <Button variant="outline" className="h-10" onClick={() => go(today)}>
          Dziś
        </Button>
        <h2 className="ml-1 text-base font-semibold first-letter:uppercase">{rangeLabel}</h2>
        <Button
          variant="ghost"
          className="ml-auto h-10 text-primary"
          onClick={() => openNewAppointment({ date: dateKey })}
        >
          <Plus className="size-4" /> Dodaj w tym dniu
        </Button>
      </div>

      {view === "dzien" ? (
        <Panel>
          {dayAppointments.length === 0 && <EmptyState>Brak wizyt w tym dniu.</EmptyState>}
          <ol>
            {HOURS.map((h) => {
              const prefix = `${String(h).padStart(2, "0")}:`;
              const items = dayAppointments.filter((a) => a.time.startsWith(prefix));
              return (
                <li
                  key={h}
                  className="grid grid-cols-[3.25rem_minmax(0,1fr)] border-b last:border-b-0"
                >
                  <div className="border-r px-2 py-3 text-right text-xs font-medium text-muted-foreground tabular-nums">
                    {prefix}00
                  </div>
                  {items.length > 0 ? (
                    <ul className="divide-y">
                      {items.map((a) => (
                        <AppointmentRow key={a.id} appointment={a} />
                      ))}
                    </ul>
                  ) : (
                    <div className="min-h-11" />
                  )}
                </li>
              );
            })}
          </ol>
        </Panel>
      ) : (
        <div className="grid gap-3 lg:grid-cols-7">
          {weekDays.map((key) => {
            const items = sortByDateTime(appointments.filter((a) => a.date === key));
            return (
              <Panel
                key={key}
                className={cn(
                  "min-w-0",
                  key === today && "border-primary/50 ring-3 ring-primary/10",
                )}
              >
                <button
                  type="button"
                  onClick={() => navigate({ to: ".", search: { widok: "dzien", data: key } })}
                  className="flex w-full items-baseline justify-between gap-2 border-b px-3 py-2.5 text-left lg:flex-col lg:gap-0"
                >
                  <span className="text-xs font-semibold text-muted-foreground uppercase">
                    {format(parseISO(key), "EEEE", { locale: pl })}
                  </span>
                  <span className={cn("text-sm font-bold", key === today && "text-primary")}>
                    {format(parseISO(key), "d MMM", { locale: pl })}
                  </span>
                </button>
                {items.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-muted-foreground">Brak wizyt</p>
                ) : (
                  <ul className="grid gap-2 p-2">
                    {items.map((a) => (
                      <li key={a.id} className="rounded-lg border bg-background p-2 text-xs">
                        <div className="flex items-center justify-between gap-2 lg:flex-col lg:items-start">
                          <span className="font-bold tabular-nums">{a.time}</span>
                          <StatusBadge appointment={a} />
                        </div>
                        <div className="mt-1.5 truncate text-sm font-semibold">
                          {getClient(a.clientId)?.name}
                        </div>
                        <div className="truncate text-muted-foreground">
                          {getService(a.serviceId)?.name}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            );
          })}
        </div>
      )}
    </>
  );
}
