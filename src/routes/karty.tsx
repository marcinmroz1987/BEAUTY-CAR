import { createFileRoute } from "@tanstack/react-router";
import { Car, IdCard, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBookflow } from "@/lib/bookflow-store";

export const Route = createFileRoute("/karty")({
  head: () => ({
    meta: [
      { title: "Pojazdy i Karty Klienta — BookFlow Pro" },
      {
        name: "description",
        content: "Kartoteka pojazdów i kart klienta powiązanych z klientami.",
      },
      { property: "og:title", content: "Pojazdy i Karty Klienta — BookFlow Pro" },
      {
        property: "og:description",
        content: "Kartoteka pojazdów i kart klienta powiązanych z klientami.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecordsPage,
});

const EMPTY = { clientId: "", title: "", identifier: "", a: "", b: "", notes: "" };

function RecordsPage() {
  const { mode, terms, records, clients, appointments, getClient, addRecord } = useBookflow();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const Icon = mode === "auto" ? Car : IdCard;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.clientId || !form.title.trim()) return;
    const details = [
      { label: terms.recordDetailALabel, value: form.a.trim() },
      { label: terms.recordDetailBLabel, value: form.b.trim() },
    ].filter((d) => d.value);
    addRecord({
      clientId: form.clientId,
      title: form.title.trim(),
      identifier: form.identifier.trim() || "—",
      details,
      notes: form.notes.trim(),
    });
    toast.success("Zapisano");
    setAdding(false);
    setForm(EMPTY);
  };

  return (
    <>
      <PageHeader title={terms.recordsTitle} subtitle={terms.recordsSubtitle}>
        <Button variant="outline" className="h-11" onClick={() => setAdding(true)}>
          <Plus className="size-4" /> {terms.addRecord}
        </Button>
      </PageHeader>

      {records.length === 0 ? (
        <Panel>
          <EmptyState>Brak pozycji.</EmptyState>
        </Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {records.map((r) => {
            const client = getClient(r.clientId);
            const visits = appointments.filter((a) => a.recordId === r.id).length;
            return (
              <Panel key={r.id} className="flex flex-col p-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold">{r.title}</h2>
                    <p className="truncate text-sm text-muted-foreground">
                      {client?.name} · {client?.phone}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md border bg-muted px-2 py-1 font-mono text-xs font-semibold">
                    {r.identifier}
                  </span>
                </div>
                <dl className="mt-4 grid gap-2 text-sm">
                  {r.details.map((d) => (
                    <div key={d.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-2">
                      <dt className="text-muted-foreground">{d.label}</dt>
                      <dd className="font-medium break-words">{d.value}</dd>
                    </div>
                  ))}
                </dl>
                {r.notes && <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-sm">{r.notes}</p>}
                <p className="mt-auto pt-3 text-xs text-muted-foreground">
                  Powiązane wizyty: {visits}
                </p>
              </Panel>
            );
          })}
        </div>
      )}

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{terms.addRecord}</DialogTitle>
            <DialogDescription>{terms.record}</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="r-client">{terms.client}</Label>
              <Select
                value={form.clientId}
                onValueChange={(v) => setForm({ ...form, clientId: v })}
              >
                <SelectTrigger id="r-client" className="h-11">
                  <SelectValue placeholder={`Wybierz ${terms.clientAccusative}`} />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="r-title">{terms.recordTitleLabel}</Label>
                <Input
                  id="r-title"
                  required
                  className="h-11"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder={terms.recordTitlePlaceholder}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="r-ident">{terms.recordIdentifierLabel}</Label>
                <Input
                  id="r-ident"
                  className="h-11"
                  value={form.identifier}
                  onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                  placeholder={terms.recordIdentifierPlaceholder}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="r-a">{terms.recordDetailALabel}</Label>
                <Input
                  id="r-a"
                  className="h-11"
                  value={form.a}
                  onChange={(e) => setForm({ ...form, a: e.target.value })}
                  placeholder={terms.recordDetailAPlaceholder}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="r-b">{terms.recordDetailBLabel}</Label>
                <Input
                  id="r-b"
                  className="h-11"
                  value={form.b}
                  onChange={(e) => setForm({ ...form, b: e.target.value })}
                  placeholder={terms.recordDetailBPlaceholder}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="r-notes">Uwagi</Label>
              <Textarea
                id="r-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="submit" className="h-11" disabled={!form.clientId}>
                Zapisz
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
