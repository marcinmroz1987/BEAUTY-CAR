import { createFileRoute } from "@tanstack/react-router";
import { CalendarPlus, History, Phone, Search, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AppointmentRow } from "@/components/appointment-row";
import { EmptyState, PageHeader, Panel } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { estimateRevenue, formatPLN, sortByDateTime } from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";

export const Route = createFileRoute("/klienci")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q ? { q } : {};
  },
  head: () => ({
    meta: [
      { title: "Klienci — BookFlow Pro" },
      { name: "description", content: "Baza klientów z telefonami, notatkami i historią wizyt." },
      { property: "og:title", content: "Klienci — BookFlow Pro" },
      {
        property: "og:description",
        content: "Baza klientów z telefonami, notatkami i historią wizyt.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ClientsPage,
});

function ClientsPage() {
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { clients, appointments, services, records, terms, addClient, openNewAppointment } =
    useBookflow();
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });

  const needle = q.trim().toLowerCase();
  const filtered = clients.filter(
    (c) =>
      !needle ||
      c.name.toLowerCase().includes(needle) ||
      c.phone.replace(/\s/g, "").includes(needle.replace(/\s/g, "")) ||
      c.notes.toLowerCase().includes(needle),
  );
  const historyClient = clients.find((c) => c.id === historyId);
  const history = sortByDateTime(appointments.filter((a) => a.clientId === historyId)).reverse();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    addClient({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: "",
      notes: form.notes.trim(),
    });
    toast.success("Dodano do bazy klientów");
    setAdding(false);
    setForm({ name: "", phone: "", notes: "" });
  };

  return (
    <>
      <PageHeader title="Klienci" subtitle={`${clients.length} w bazie · ${terms.modeLabel}`}>
        <Button variant="outline" className="h-11" onClick={() => setAdding(true)}>
          <UserPlus className="size-4" /> {terms.newClient}
        </Button>
      </PageHeader>

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Szukaj klientów"
          placeholder="Szukaj po nazwisku, telefonie lub notatce…"
          className="h-11 bg-card pl-9"
          value={q}
          onChange={(e) =>
            navigate({
              to: ".",
              search: e.target.value ? { q: e.target.value } : {},
              replace: true,
            })
          }
        />
      </div>

      <Panel>
        {filtered.length === 0 ? (
          <EmptyState>Nie znaleziono nikogo dla „{q}”.</EmptyState>
        ) : (
          <ul className="divide-y">
            {filtered.map((c) => {
              const visits = appointments.filter((a) => a.clientId === c.id).length;
              const own = records.filter((r) => r.clientId === c.id);
              return (
                <li
                  key={c.id}
                  data-testid="client-row"
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                      {c.name
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{c.name}</div>
                      <a
                        href={`tel:${c.phone.replace(/\s/g, "")}`}
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
                      >
                        <Phone className="size-3.5" /> {c.phone}
                      </a>
                      <p className="mt-1 text-sm">
                        <span className="font-medium text-muted-foreground">
                          {terms.clientNotes}:{" "}
                        </span>
                        {c.notes || "—"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Wizyt: {visits}
                        {own.length > 0 &&
                          ` · ${own.map((r) => `${r.title} (${r.identifier})`).join(", ")}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 pl-13 sm:pl-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-10"
                      onClick={() => setHistoryId(c.id)}
                    >
                      <History className="size-4" /> Historia wizyt
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 text-primary"
                      aria-label={`Umów wizytę: ${c.name}`}
                      onClick={() => openNewAppointment({ clientId: c.id })}
                    >
                      <CalendarPlus className="size-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Dialog open={historyId !== null} onOpenChange={(o) => !o && setHistoryId(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Historia wizyt — {historyClient?.name}</DialogTitle>
            <DialogDescription>
              {history.length} wizyt · łącznie {formatPLN(estimateRevenue(history, services))} (bez
              anulowanych)
            </DialogDescription>
          </DialogHeader>
          {history.length === 0 ? (
            <EmptyState>Brak wizyt w historii.</EmptyState>
          ) : (
            <ul className="-mx-4 divide-y rounded-lg border sm:mx-0">
              {history.map((a) => (
                <AppointmentRow key={a.id} appointment={a} showDate showClient={false} />
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{terms.newClient}</DialogTitle>
            <DialogDescription>Dodaj osobę do bazy w trybie {terms.modeLabel}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="c-name">Imię i nazwisko</Label>
              <Input
                id="c-name"
                required
                className="h-11"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="c-phone">Telefon</Label>
              <Input
                id="c-phone"
                type="tel"
                required
                className="h-11"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+48 600 000 000"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="c-notes">{terms.clientNotes}</Label>
              <Textarea
                id="c-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={terms.clientNotesPlaceholder}
              />
            </div>
            <DialogFooter>
              <Button type="submit" className="h-11">
                Zapisz
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
