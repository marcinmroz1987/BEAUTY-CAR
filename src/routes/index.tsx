import { createFileRoute, Link } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { pl } from "date-fns/locale";
import { Banknote, CalendarClock, CircleCheck, Timer } from "lucide-react";
import { AppointmentRow } from "@/components/appointment-row";
import { EmptyState, PageHeader, Panel } from "@/components/page-header";
import { STATUS_DOT } from "@/components/status-control";
import {
  countByStatus,
  estimateRevenue,
  formatPLN,
  sortByDateTime,
  STATUSES,
  STATUS_LABEL,
} from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pulpit — BookFlow Pro" },
      {
        name: "description",
        content: "Dzisiejsze wizyty, szacowany przychód i statusy w BookFlow Pro.",
      },
      { property: "og:title", content: "Pulpit — BookFlow Pro" },
      {
        property: "og:description",
        content: "Dzisiejsze wizyty, szacowany przychód i statusy w BookFlow Pro.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { appointments, services, today, terms } = useBookflow();
  const todays = sortByDateTime(appointments.filter((a) => a.date === today));
  const upcoming = sortByDateTime(appointments.filter((a) => a.date > today)).slice(0, 4);
  const counts = countByStatus(todays);
  const revenue = estimateRevenue(todays, services);
  const active = todays.length - counts.anulowana;

  const stats = [
    {
      label: "Wizyty dziś",
      value: String(todays.length),
      hint: `${counts.zaplanowana} jeszcze przed nami`,
      icon: CalendarClock,
    },
    {
      label: "Szacowany przychód dziś",
      value: formatPLN(revenue),
      hint: "bez wizyt anulowanych",
      icon: Banknote,
    },
    { label: "W trakcie", value: String(counts.w_trakcie), hint: "obsługiwane teraz", icon: Timer },
    {
      label: "Zakończone",
      value: `${counts.zakonczona} / ${active}`,
      hint: "z aktywnych wizyt",
      icon: CircleCheck,
    },
  ];

  return (
    <>
      <PageHeader
        title="Pulpit"
        subtitle={`${terms.modeLabel} · ${today ? format(parseISO(today), "EEEE, d MMMM yyyy", { locale: pl }) : ""}`}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Panel key={s.label} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground sm:text-sm">{s.label}</p>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                <s.icon className="size-4" />
              </span>
            </div>
            <p
              className="mt-2 text-2xl font-bold tracking-tight tabular-nums"
              data-testid={`stat-${s.label}`}
            >
              {s.value}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.hint}</p>
          </Panel>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel>
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">Dzisiejsze wizyty</h2>
            <Link to="/kalendarz" className="text-sm font-semibold text-primary hover:underline">
              Kalendarz
            </Link>
          </div>
          {todays.length === 0 ? (
            <EmptyState>Brak wizyt na dziś.</EmptyState>
          ) : (
            <ul className="divide-y">
              {todays.map((a) => (
                <AppointmentRow key={a.id} appointment={a} />
              ))}
            </ul>
          )}
        </Panel>

        <div className="grid content-start gap-5">
          <Panel className="p-4">
            <h2 className="font-semibold">Statusy na dziś</h2>
            <ul className="mt-3 grid gap-3">
              {STATUSES.map((s) => {
                const pct = todays.length ? Math.round((counts[s] / todays.length) * 100) : 0;
                return (
                  <li key={s}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="inline-flex items-center gap-2">
                        <span className={`size-2 rounded-full ${STATUS_DOT[s]}`} />
                        {STATUS_LABEL[s]}
                      </span>
                      <span className="font-semibold tabular-nums">{counts[s]}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${STATUS_DOT[s]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel>
            <h2 className="border-b px-4 py-3 font-semibold">Najbliższe wizyty</h2>
            {upcoming.length === 0 ? (
              <EmptyState>Brak zaplanowanych wizyt.</EmptyState>
            ) : (
              <ul className="divide-y">
                {upcoming.map((a) => (
                  <UpcomingItem key={a.id} id={a.id} />
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

function UpcomingItem({ id }: { id: string }) {
  const { appointments, getClient, getService } = useBookflow();
  const a = appointments.find((x) => x.id === id);
  if (!a) return null;
  return (
    <li className="flex items-center gap-3 px-4 py-3 text-sm">
      <div className="w-16 shrink-0">
        <div className="text-xs text-muted-foreground">
          {format(parseISO(a.date), "EEE d MMM", { locale: pl })}
        </div>
        <div className="font-semibold tabular-nums">{a.time}</div>
      </div>
      <div className="min-w-0">
        <div className="truncate font-medium">{getClient(a.clientId)?.name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {getService(a.serviceId)?.name}
        </div>
      </div>
    </li>
  );
}
