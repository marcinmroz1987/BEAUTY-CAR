import { createFileRoute } from "@tanstack/react-router";
import { Clock, Pencil, Plus } from "lucide-react";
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
import { formatPLN, type Service } from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";

export const Route = createFileRoute("/uslugi")({
  head: () => ({
    meta: [
      { title: "Usługi i Cennik — BookFlow Pro" },
      { name: "description", content: "Lista usług z czasem trwania i cenami w PLN." },
      { property: "og:title", content: "Usługi i Cennik — BookFlow Pro" },
      { property: "og:description", content: "Lista usług z czasem trwania i cenami w PLN." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ServicesPage,
});

const EMPTY = { name: "", category: "", duration: "60", price: "" };

function ServicesPage() {
  const { services, terms, addService, updateService } = useBookflow();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setError("");
    setOpen(true);
  };
  const startEdit = (s: Service) => {
    setEditingId(s.id);
    setForm({
      name: s.name,
      category: s.category,
      duration: String(s.duration),
      price: String(s.price),
    });
    setError("");
    setOpen(true);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const duration = Number(form.duration);
    const price = Number(form.price.replace(",", "."));
    if (!form.name.trim()) return setError("Podaj nazwę usługi.");
    if (!Number.isFinite(duration) || duration <= 0)
      return setError("Czas trwania musi być większy od 0 minut.");
    if (form.price.trim() === "" || !Number.isFinite(price) || price < 0)
      return setError("Podaj poprawną cenę w PLN.");
    const input = {
      name: form.name.trim(),
      category: form.category.trim() || "Inne",
      duration: Math.round(duration),
      price,
    };
    if (editingId) {
      updateService(editingId, input);
      toast.success("Zapisano zmiany w usłudze");
    } else {
      addService(input);
      toast.success("Dodano usługę do cennika");
    }
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Usługi i Cennik"
        subtitle={`${terms.service} · ${services.length} pozycji`}
      >
        <Button variant="outline" className="h-11" onClick={startAdd}>
          <Plus className="size-4" /> Dodaj usługę
        </Button>
      </PageHeader>

      <Panel>
        {services.length === 0 ? (
          <EmptyState>Brak usług w cenniku.</EmptyState>
        ) : (
          <ul className="divide-y">
            {services.map((s) => (
              <li
                key={s.id}
                data-testid="service-row"
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold">{s.name}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
                      {s.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3.5" /> {s.duration} min
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-base font-bold tabular-nums">{formatPLN(s.price)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-10"
                    aria-label={`Edytuj: ${s.name}`}
                    onClick={() => startEdit(s)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edytuj usługę" : "Dodaj usługę"}</DialogTitle>
            <DialogDescription>Czas trwania w minutach, cena w PLN.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4" noValidate>
            <div className="grid gap-2">
              <Label htmlFor="s-name">Nazwa usługi</Label>
              <Input
                id="s-name"
                className="h-11"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="s-cat">Kategoria</Label>
              <Input
                id="s-cat"
                className="h-11"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="s-dur">Czas trwania (min)</Label>
                <Input
                  id="s-dur"
                  inputMode="numeric"
                  className="h-11"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="s-price">Cena (PLN)</Label>
                <Input
                  id="s-price"
                  inputMode="decimal"
                  className="h-11"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/25 bg-destructive-soft px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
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
